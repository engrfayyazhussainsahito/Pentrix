# Chapter 3 scan lab

A small fictional network in Docker. Start it, then work from the attacker container.

```bash
docker compose up -d --build          # first build downloads packages and takes a few minutes
docker compose exec attacker bash     # your workstation; lab files are in /lab
docker compose down -v                # stop and wipe everything
```

| Host | Address | Services |
|---|---|---|
| attacker | 172.30.0.5 | your tools |
| web | 172.30.0.10 | nginx (80, and 8080 with soft 404s), SSH |
| infra | 172.30.0.20 | Redis, SNMP, SSH |
| files | 172.30.0.30 | anonymous FTP, Samba |
| ghost | 172.30.0.40 | SSH; ignores ping |

The network is `internal: true`: nothing is published to your machine and the targets cannot reach the internet. All content is fictional training data.
