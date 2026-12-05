"""Acme Lab Shop: a small, FICTIONAL e-commerce site built to teach the OWASP Top 10:2025.
Every vulnerability here is intentional and documented in the matching chapter lab. Do not deploy
this code anywhere real: it is training material, not a starting point for a real application.
"""
import hashlib
import os
import sqlite3
import subprocess
import time

import jwt
from flask import Flask, g, redirect, render_template, request, session, url_for

DB = os.environ.get("SHOP_DB", "shop.db")
# A04:2025 Cryptographic Failures: a short, hardcoded JWT secret checked into source control.
JWT_SECRET = "acme2024"
FAILED_LOGINS = []           # A09:2025: collected but never alerted on (see Lab 8)

app = Flask(__name__)
app.config["SECRET_KEY"] = "dev"                 # A02:2025: a well-known development key, left in place
app.config["DEBUG"] = True                       # A02:2025: debug mode exposes the interactive traceback


def db():
    if "db" not in g:
        g.db = sqlite3.connect(DB)
        g.db.row_factory = sqlite3.Row
    return g.db


@app.teardown_appcontext
def close_db(exc):
    d = g.pop("db", None)
    if d is not None:
        d.close()


def md5(s):
    return hashlib.md5(s.encode()).hexdigest()


def make_token(user):
    # A04:2025: tokens are signed with a weak, guessable secret.
    return jwt.encode({"uid": user["id"], "username": user["username"], "role": user["role"]}, JWT_SECRET, algorithm="HS256")


def current_user():
    token = request.cookies.get("token")
    if not token:
        return None
    try:
        header = jwt.get_unverified_header(token)
    except Exception:
        return None
    try:
        if header.get("alg", "").lower() == "none":
            # A04:2025 / A07:2025: an unsigned token is accepted outright. See Lab 7.
            return jwt.decode(token, options={"verify_signature": False})
        return jwt.decode(token, JWT_SECRET, algorithms=["HS256"])
    except Exception:
        return None


@app.route("/")
def home():
    rows = db().execute("SELECT * FROM products").fetchall()
    return render_template("home.html", products=rows, user=current_user())


@app.route("/product/<int:pid>")
def product(pid):
    row = db().execute("SELECT * FROM products WHERE id=?", (pid,)).fetchone()
    comments = db().execute("SELECT * FROM comments WHERE product_id=?", (pid,)).fetchall()
    if not row:
        return "Not found", 404
    return render_template("product.html", p=row, comments=comments, user=current_user())


@app.route("/product/<int:pid>/comment", methods=["POST"])
def add_comment(pid):
    # A05:2025 Injection (stored XSS): the comment body is rendered with the |safe filter in the
    # template, so no HTML escaping happens. See Lab 6.
    author = request.form.get("author", "anon")
    body = request.form.get("body", "")
    db().execute("INSERT INTO comments (product_id, author, body) VALUES (?,?,?)", (pid, author, body))
    db().commit()
    return redirect(url_for("product", pid=pid))


@app.route("/search")
def search():
    # A05:2025 Injection (SQL injection): the query string is concatenated directly into SQL.
    q = request.args.get("q", "")
    sql = f"SELECT * FROM products WHERE name LIKE '%{q}%' OR description LIKE '%{q}%'"
    try:
        rows = db().execute(sql).fetchall()
        error = None
    except sqlite3.Error as e:
        rows = []
        # A10:2025 Mishandling of Exceptional Conditions: the raw database error is shown to the
        # visitor, which both confirms the injection worked and reveals the underlying query.
        error = str(e)
    return render_template("search.html", products=rows, q=q, error=error, user=current_user())


@app.route("/login", methods=["GET", "POST"])
def login():
    error = None
    if request.method == "POST":
        u = request.form.get("username", "")
        p = request.form.get("password", "")
        row = db().execute("SELECT * FROM users WHERE username=? AND password_md5=?", (u, md5(p))).fetchone()
        if row:
            resp = redirect(url_for("account"))
            resp.set_cookie("token", make_token(row))
            return resp
        # A09:2025 Security Logging & Alerting Failures: failures are recorded locally but never
        # alerted on, and there is no rate limiting, so brute force is unrestricted (A07:2025).
        FAILED_LOGINS.append({"username": u, "time": time.time(), "ip": request.remote_addr})
        error = "Invalid username or password."
    return render_template("login.html", error=error)


@app.route("/logout")
def logout():
    resp = redirect(url_for("home"))
    resp.delete_cookie("token")
    return resp


@app.route("/account")
def account():
    user = current_user()
    if not user:
        return redirect(url_for("login"))
    row = db().execute("SELECT * FROM users WHERE id=?", (user["uid"],)).fetchone()
    return render_template("account.html", u=row, user=user)


@app.route("/order/<int:oid>")
def order(oid):
    # A01:2025 Broken Access Control (IDOR): any logged-in user can view any order by guessing
    # its id. There is no check that the order belongs to the requester. See Lab 1.
    user = current_user()
    if not user:
        return redirect(url_for("login"))
    row = db().execute("SELECT * FROM orders WHERE id=?", (oid,)).fetchone()
    if not row:
        return "Not found", 404
    return render_template("order.html", o=row, user=user)


@app.route("/admin")
def admin():
    # A01:2025 Broken Access Control: relies on a client-visible role claim with no server-side
    # re-check against the database, so a forged token is enough. See Labs 1 and 7.
    user = current_user()
    if not user or user.get("role") != "admin":
        return "Forbidden", 403
    users = db().execute("SELECT id, username, role, email FROM users").fetchall()
    return render_template("admin.html", users=users, failed_logins=FAILED_LOGINS, user=user)


@app.route("/fetch-avatar")
def fetch_avatar():
    # A01:2025 Broken Access Control (SSRF, folded into this category in the 2025 list): the
    # server fetches whatever URL it is given, including internal addresses. See Lab 2.
    import urllib.request
    url = request.args.get("url", "")
    if not url:
        return "missing url", 400
    try:
        with urllib.request.urlopen(url, timeout=2) as r:
            return r.read(), 200, {"Content-Type": r.headers.get("Content-Type", "text/plain")}
    except Exception as e:
        return f"fetch failed: {e}", 502


@app.route("/robots.txt")
def robots():
    return "User-agent: *\nDisallow: /internal/\n", 200, {"Content-Type": "text/plain"}


@app.route("/internal/ping")
def internal_ping():
    # A02:2025 Security Misconfiguration: an internal-only diagnostic endpoint left reachable from
    # outside. A05:2025 Injection: the host parameter is concatenated into a shell command, so
    # shell metacharacters (e.g. "; whoami") run as part of it. See Lab 3.
    host = request.args.get("host", "127.0.0.1")
    try:
        result = subprocess.run(f"ping -c 1 {host}", shell=True, capture_output=True, text=True, timeout=5)
        return f"<pre>{result.stdout}{result.stderr}</pre>"
    except subprocess.TimeoutExpired:
        return "<pre>(timed out)</pre>"


@app.route("/.env")
def dotenv():
    # A02:2025 Security Misconfiguration: a leftover environment file served from the web root.
    return (
        "# FICTIONAL training data, not a real credential\n"
        "DATABASE_URL=sqlite:///shop.db\n"
        "JWT_SECRET=acme2024\n"
        "ADMIN_RESET_TOKEN=reset-me-2024\n"
    ), 200, {"Content-Type": "text/plain"}


if __name__ == "__main__":
    app.run(host="0.0.0.0", port=5000)
