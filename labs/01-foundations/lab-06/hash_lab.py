"""Chapter 1, Lab 6: creates users.csv with FICTIONAL accounts so you can practise on data you generated yourself."""
import csv, hashlib
accounts = [("alice", "sunshine"), ("bob", "P@ssw0rd!"), ("carol", "correct-horse-battery-staple"),
            ("dave", "letmein"), ("erin", "summer2024"), ("frank", "k9#Vx2!qLm7$")]
salts = {"alice": "a1f3", "bob": "9c0d", "carol": "77be", "dave": "5e21", "erin": "d4a8", "frank": "03cf"}
with open("users.csv", "w", newline="") as f:
    w = csv.writer(f, lineterminator="\n"); w.writerow(["user", "md5_unsalted", "salt", "sha256_salted"])
    for u, p in accounts:
        w.writerow([u, hashlib.md5(p.encode()).hexdigest(), salts[u], hashlib.sha256((salts[u] + p).encode()).hexdigest()])
print("wrote users.csv")
