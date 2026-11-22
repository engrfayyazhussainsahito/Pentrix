"""Chapter 1, Lab 4: generates fictional web and SSH logs. Deterministic, so everyone gets identical files.
All addresses are from the RFC 5737 documentation ranges, which are never assigned to real hosts."""
import random

rng = random.Random(1337)
clients = ["203.0.113.%d" % i for i in range(10, 30)] + ["198.51.100.%d" % i for i in range(10, 20)]
weights = [1] * len(clients)
weights[3] = 14; weights[7] = 9; weights[21] = 20          # a few noisy clients
paths_ok = ["/", "/index.html", "/about", "/products", "/contact", "/static/app.js", "/static/site.css"]
paths_bad = ["/admin", "/wp-login.php", "/backup.zip", "/.env", "/phpmyadmin"]

with open("access.log", "w") as f:
    for i in range(2000):
        ip = rng.choices(clients, weights)[0]
        if ip == clients[21] and rng.random() < 0.8:
            path, status = rng.choice(paths_bad), 404
        else:
            path, status = rng.choice(paths_ok), rng.choices([200, 304, 500], [90, 8, 2])[0]
        f.write(f'{ip} - - [12/Mar/2026:10:{i // 40:02d}:{i % 60:02d} +0000] "GET {path} HTTP/1.1" {status} {rng.randint(200, 9000)}\n')

users = ["root", "admin", "test", "oracle", "ubuntu"]
with open("auth.log", "w") as f:
    for i in range(300):
        ip = "198.51.100.%d" % rng.choice([14, 14, 14, 14, 17, 17, 18])
        u = rng.choice(users)
        f.write(f"Mar 12 11:{i // 5:02d}:{i % 60:02d} labbox sshd[{1000 + i}]: Failed password for invalid user {u} from {ip} port {rng.randint(30000, 60000)} ssh2\n")
    f.write("Mar 12 12:30:01 labbox sshd[4242]: Accepted password for alice from 203.0.113.12 port 40022 ssh2\n")
print("wrote access.log and auth.log")
