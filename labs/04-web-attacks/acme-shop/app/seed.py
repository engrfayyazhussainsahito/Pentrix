"""Builds shop.db with FICTIONAL users, products, and orders. Deterministic (fixed seed/IDs)."""
import hashlib
import os
import sqlite3

DB = os.environ.get("SHOP_DB", "shop.db")

conn = sqlite3.connect(DB)
c = conn.cursor()
c.executescript("""
DROP TABLE IF EXISTS users; DROP TABLE IF EXISTS products; DROP TABLE IF EXISTS orders; DROP TABLE IF EXISTS comments;
CREATE TABLE users (id INTEGER PRIMARY KEY, username TEXT UNIQUE, password_md5 TEXT, role TEXT, email TEXT, api_key TEXT);
CREATE TABLE products (id INTEGER PRIMARY KEY, name TEXT, price_cents INTEGER, description TEXT);
CREATE TABLE orders (id INTEGER PRIMARY KEY, user_id INTEGER, product_id INTEGER, note TEXT);
CREATE TABLE comments (id INTEGER PRIMARY KEY, product_id INTEGER, author TEXT, body TEXT);
""")


def md5(s):
    return hashlib.md5(s.encode()).hexdigest()


# FICTIONAL accounts. Passwords are intentionally weak and hashed with unsalted MD5 (A04/A05 teaching material).
users = [
    (1, "alice", md5("sunshine"), "customer", "alice@acme-lab.test", "ak_" + md5("alice-key")[:16]),
    (2, "bob",   md5("P@ssw0rd!"), "customer", "bob@acme-lab.test",   "ak_" + md5("bob-key")[:16]),
    (3, "admin", md5("correct-horse-battery-staple"), "admin", "admin@acme-lab.test", "ak_" + md5("admin-key")[:16]),
]
c.executemany("INSERT INTO users VALUES (?,?,?,?,?,?)", users)

products = [
    (1, "Lab Mug",   1299, "A mug for the lab. Holds coffee and also your pager."),
    (2, "Lab Hoodie", 4999, "Soft, fictional, and slightly oversized."),
    (3, "Lab Sticker Pack", 599, "12 stickers. One is an owl."),
]
c.executemany("INSERT INTO products VALUES (?,?,?,?)", products)

orders = [
    (101, 1, 1, "Ship to Alice's fictional address, 12 Lab Street"),
    (102, 2, 2, "Gift wrap please - Bob"),
    (103, 3, 3, "Internal test order - admin"),
]
c.executemany("INSERT INTO orders VALUES (?,?,?,?)", orders)

comments = [(1, 1, "alice", "Great mug!"), (2, 1, "bob", "Agreed, 10/10.")]
c.executemany("INSERT INTO comments VALUES (?,?,?,?)", comments)

conn.commit()
conn.close()
print("seeded", DB)
