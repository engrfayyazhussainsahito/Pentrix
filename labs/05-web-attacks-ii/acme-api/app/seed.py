"""Builds api.db with FICTIONAL users and products. Deterministic (fixed ids)."""
import hashlib
import os
import sqlite3

DB = os.environ.get("API_DB", "api.db")

conn = sqlite3.connect(DB)
c = conn.cursor()
c.executescript("""
DROP TABLE IF EXISTS users; DROP TABLE IF EXISTS products;
CREATE TABLE users (
    id INTEGER PRIMARY KEY, username TEXT UNIQUE, password_md5 TEXT, role TEXT,
    email TEXT, internal_notes TEXT, ssn_like TEXT
);
CREATE TABLE products (id INTEGER PRIMARY KEY, name TEXT, price_cents INTEGER, cost_cents INTEGER, description TEXT);
""")


def md5(s):
    return hashlib.md5(s.encode()).hexdigest()


# FICTIONAL accounts and internal fields that should never reach an ordinary API response.
users = [
    (1, "alice", md5("sunshine"), "customer", "alice@acme-lab.test",
     "Called twice about a late delivery (fictional).", "000-00-1001"),
    (2, "bob", md5("P@ssw0rd!"), "customer", "bob@acme-lab.test",
     "VIP customer, handle with care (fictional).", "000-00-1002"),
    (3, "admin", md5("correct-horse-battery-staple"), "admin", "admin@acme-lab.test",
     "Primary administrator account (fictional).", "000-00-1003"),
]
c.executemany("INSERT INTO users VALUES (?,?,?,?,?,?,?)", users)

products = [
    (1, "Lab Mug", 1299, 410, "A mug for the lab."),
    (2, "Lab Hoodie", 4999, 1820, "Soft and slightly oversized."),
    (3, "Lab Sticker Pack", 599, 90, "12 stickers."),
]
c.executemany("INSERT INTO products VALUES (?,?,?,?,?)", products)

conn.commit()
conn.close()
print("seeded", DB)
