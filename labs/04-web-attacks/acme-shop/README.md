# Acme Lab Shop

A small, intentionally vulnerable, fictional web app for Chapter 4 (OWASP Top 10:2025). Every
vulnerability is documented in `app/app.py` and exercised by a lab in the chapter.

```bash
docker compose up -d --build
curl -I http://127.0.0.1:5001/
docker compose down -v        # resets the database to its seeded state
```

Accounts (fictional, intentionally weak): `alice` / `sunshine`, `bob` / `P@ssw0rd!`, `admin` / `correct-horse-battery-staple`.

Do not deploy this code anywhere reachable by anyone else, and never reuse any part of it as a starting point for a real application.
