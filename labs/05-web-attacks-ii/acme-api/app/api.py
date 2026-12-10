"""Acme Lab API: a small, FICTIONAL REST + GraphQL API built to teach API security and modern
authentication (Chapter 5). Every vulnerability here is intentional and documented inline. Do not
deploy this code anywhere real: it is training material, not a starting point for a real API.
"""
import base64
import hashlib
import hmac
import json
import os
import sqlite3
import time

import graphene
from cryptography.hazmat.primitives import hashes, serialization
from cryptography.hazmat.primitives.asymmetric import padding
from flask import Flask, g, jsonify, redirect, request

DB = os.environ.get("API_DB", "api.db")
HERE = os.path.dirname(os.path.abspath(__file__))
PRIVATE_KEY = serialization.load_pem_private_key(open(os.path.join(HERE, "jwt_private.pem"), "rb").read(), password=None)
PUBLIC_KEY_PEM = open(os.path.join(HERE, "jwt_public.pem"), "rb").read()

# A single registered OAuth-style client for the Lab 8 walkthrough. The redirect_uri check below
# is intentionally naive (API8:2023 / OAuth misconfiguration): see authorize().
OAUTH_CLIENT = {"client_id": "shop-widget", "redirect_prefix": "https://acme-lab.test"}

app = Flask(__name__)
app.config["DEBUG"] = False  # this chapter's misconfiguration lesson was Chapter 4; keep this one clean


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


def b64u(data: bytes) -> bytes:
    return base64.urlsafe_b64encode(data).rstrip(b"=")


def b64u_decode(s: str) -> bytes:
    s += "=" * (-len(s) % 4)
    return base64.urlsafe_b64decode(s)


def sign_rs256(payload: dict) -> str:
    header = b64u(json.dumps({"alg": "RS256", "typ": "JWT"}).encode())
    body = b64u(json.dumps(payload).encode())
    signing_input = header + b"." + body
    signature = PRIVATE_KEY.sign(signing_input, padding.PKCS1v15(), hashes.SHA256())
    return (signing_input + b"." + b64u(signature)).decode()


def naive_verify(token: str) -> dict:
    """A hand-rolled verifier, written the way many real libraries and in-house implementations
    have been written historically: it reads the algorithm from the token's OWN header and
    dispatches on it. For HS256 it uses the server's known RSA PUBLIC key (published at
    /.well-known/jwks.json so legitimate third parties can verify RS256 tokens) as the HMAC
    secret. Modern, well-maintained libraries such as current PyJWT now refuse to use a
    PEM-shaped value as an HMAC key specifically to prevent this (see Chapter 5's theory page and
    the Lab 7 solution), which is why this lab hand-rolls the vulnerable path to demonstrate it.
    """
    h_b64, p_b64, s_b64 = token.split(".")
    header = json.loads(b64u_decode(h_b64))
    signing_input = (h_b64 + "." + p_b64).encode()
    signature = b64u_decode(s_b64)
    alg = header.get("alg")
    if alg == "HS256":
        expected = hmac.new(PUBLIC_KEY_PEM, signing_input, hashlib.sha256).digest()
        if not hmac.compare_digest(signature, expected):
            raise ValueError("bad HMAC signature")
    elif alg == "RS256":
        PRIVATE_KEY.public_key().verify(signature, signing_input, padding.PKCS1v15(), hashes.SHA256())
    else:
        raise ValueError(f"unsupported alg {alg!r}")
    return json.loads(b64u_decode(p_b64))


def current_user():
    auth = request.headers.get("Authorization", "")
    if not auth.startswith("Bearer "):
        return None
    try:
        return naive_verify(auth[7:])
    except Exception:
        return None


def require_auth():
    user = current_user()
    if not user:
        return None, (jsonify(error="unauthorized"), 401)
    return user, None


# ---------------------------------------------------------------- REST API


@app.route("/api/register", methods=["POST"])
def register():
    # API3:2023 Broken Object Property Level Authorization (the "mass assignment" half): the
    # endpoint accepts whatever fields the client sends and writes them straight into the row,
    # including a client-supplied "role". See Lab 3.
    body = request.get_json(force=True, silent=True) or {}
    username = body.get("username")
    password = body.get("password")
    email = body.get("email", f"{username}@acme-lab.test")
    role = body.get("role", "customer")
    if not username or not password:
        return jsonify(error="username and password required"), 400
    try:
        db().execute(
            "INSERT INTO users (username, password_md5, role, email, internal_notes, ssn_like) VALUES (?,?,?,?,?,?)",
            (username, md5(password), role, email, "", ""),
        )
        db().commit()
    except sqlite3.IntegrityError:
        return jsonify(error="username taken"), 409
    return jsonify(status="created", username=username, role=role), 201


@app.route("/api/login", methods=["POST"])
def login():
    body = request.get_json(force=True, silent=True) or {}
    row = db().execute(
        "SELECT * FROM users WHERE username=? AND password_md5=?", (body.get("username", ""), md5(body.get("password", "")))
    ).fetchone()
    if not row:
        return jsonify(error="invalid credentials"), 401
    token = sign_rs256({"uid": row["id"], "username": row["username"], "role": row["role"]})
    return jsonify(token=token)


@app.route("/api/users/<int:uid>")
def get_user(uid):
    # API1:2023 Broken Object Level Authorization: any authenticated user can request any id,
    # with no check that it matches their own. See Lab 1.
    user, err = require_auth()
    if err:
        return err
    row = db().execute("SELECT * FROM users WHERE id=?", (uid,)).fetchone()
    if not row:
        return jsonify(error="not found"), 404
    # API3:2023 Broken Object Property Level Authorization (the "excessive data exposure" half):
    # the response serialises the whole row, including fields no API consumer should ever see,
    # regardless of whose id was requested. See Lab 4.
    return jsonify(dict(row))


@app.route("/api/admin/stats")
def admin_stats():
    # API5:2023 Broken Function Level Authorization: this checks only that SOME valid token was
    # presented, never that its role is actually "admin". See Lab 2.
    user, err = require_auth()
    if err:
        return err
    total_users = db().execute("SELECT COUNT(*) AS n FROM users").fetchone()["n"]
    revenue = db().execute("SELECT SUM(price_cents) AS n FROM products").fetchone()["n"]
    return jsonify(total_users=total_users, catalog_value_cents=revenue, note="internal use only")


@app.route("/api/export")
def export_users():
    # API4:2023 Unrestricted Resource Consumption: "limit" is taken directly from the client with
    # no server-side maximum, and the query runs however large a limit is requested. See Lab 5.
    user, err = require_auth()
    if err:
        return err
    limit = int(request.args.get("limit", 10))
    rows = db().execute("SELECT id, username, email FROM users LIMIT ?", (limit,)).fetchall()
    return jsonify(count=len(rows), users=[dict(r) for r in rows])


@app.route("/api/legacy/v1/users/<int:uid>")
def legacy_user(uid):
    # API9:2023 Improper Inventory Management: an old, unversioned endpoint nobody remembered to
    # retire or protect. It predates the auth checks the current API applies everywhere else.
    row = db().execute("SELECT id, username, email, role FROM users WHERE id=?", (uid,)).fetchone()
    if not row:
        return jsonify(error="not found"), 404
    return jsonify(dict(row))


@app.route("/.well-known/jwks.json")
def jwks():
    # Intended for legitimate third parties to verify RS256 tokens. Publishing a public key is
    # completely normal; the vulnerability is entirely in naive_verify()'s algorithm handling.
    return app.response_class(PUBLIC_KEY_PEM, mimetype="application/x-pem-file")


# ------------------------------------------------------------- OAuth-style endpoint


@app.route("/oauth/authorize")
def oauth_authorize():
    # A simplified stand-in for an OAuth 2.0 / OpenID Connect authorization endpoint. The
    # vulnerability (naive redirect_uri validation) is realistic and well documented, even though
    # this is not a full OAuth implementation. See Lab 8.
    client_id = request.args.get("client_id")
    redirect_uri = request.args.get("redirect_uri", "")
    state = request.args.get("state", "")
    if client_id != OAUTH_CLIENT["client_id"]:
        return jsonify(error="unknown client_id"), 400
    # VULNERABLE: a prefix/substring check instead of an exact match against a registered list.
    if not redirect_uri.startswith(OAUTH_CLIENT["redirect_prefix"]):
        return jsonify(error="redirect_uri not allowed"), 400
    # Issue a short-lived authorization code for the currently "logged in" demo user (admin, for
    # this lab) and redirect the browser to the (attacker-controllable) redirect_uri with it.
    code = b64u(f"authcode:{time.time()}".encode()).decode()
    return redirect(f"{redirect_uri}?code={code}&state={state}")


# ------------------------------------------------------------------ GraphQL


class UserType(graphene.ObjectType):
    id = graphene.Int()
    username = graphene.String()
    email = graphene.String()
    role = graphene.String()
    password_md5 = graphene.String()
    internal_notes = graphene.String()
    ssn_like = graphene.String()


def _row_to_user(row):
    return UserType(**{k: row[k] for k in row.keys()})


class Query(graphene.ObjectType):
    user = graphene.Field(UserType, id=graphene.Int(required=True))
    search_users = graphene.List(UserType, name=graphene.String(required=True))

    def resolve_user(root, info, id):
        # Same object-level and property-level exposure as the REST endpoint (API1/API3:2023),
        # reachable through a completely different interface. See Lab 6.
        row = db().execute("SELECT * FROM users WHERE id=?", (id,)).fetchone()
        return _row_to_user(row) if row else None

    def resolve_search_users(root, info, name):
        # SQL injection, reached through a GraphQL argument instead of a REST query string. The
        # resolver builds SQL by concatenation, exactly like Chapter 4 Lab 5's /search route.
        sql = f"SELECT * FROM users WHERE username LIKE '%{name}%'"
        rows = db().execute(sql).fetchall()
        return [_row_to_user(r) for r in rows]


schema = graphene.Schema(query=Query)


@app.route("/graphql", methods=["GET", "POST"])
def graphql_view():
    # A minimal hand-rolled GraphQL endpoint (graphene's own Flask integration, flask-graphql,
    # does not support current Python). Introspection is enabled by default, which is exactly
    # what Lab 6 explores, and GET with no body returns a short notice rather than an IDE.
    if request.method == "GET" and not request.args.get("query"):
        return "GraphQL endpoint. POST {\"query\": \"...\"} or use ?query=...\n", 200, {"Content-Type": "text/plain"}
    if request.method == "POST":
        body = request.get_json(force=True, silent=True) or {}
        query = body.get("query", "")
        variables = body.get("variables")
    else:
        query = request.args.get("query", "")
        variables = None
    result = schema.execute(query, variables=variables)
    payload = {"data": result.data}
    if result.errors:
        payload["errors"] = [str(e) for e in result.errors]
    return jsonify(payload)


if __name__ == "__main__":
    app.run(host="0.0.0.0", port=5100)
