---
title: Lab setup and isolation
description: Install Docker, build a safe lab network, and tear it down cleanly.
---

## What you need

- A computer with 8 GB RAM or more (16 GB is more comfortable) and 40 GB of free disk.
- [Docker Engine or Docker Desktop](https://docs.docker.com/get-docker/) with the Compose plugin.
- A Linux attacker environment. [Kali Linux](https://www.kali.org/docs/) in a VM is the usual choice. Any Linux with the tools installed works.
- Some containers are built for amd64 only. On Apple Silicon, Docker Desktop can emulate them, but slowly.

## Isolation rules for every lab in this repo

- Compose files publish ports on **127.0.0.1 only**, never `0.0.0.0`.
- Vulnerable services sit on a Docker network with `internal: true` unless a lab explicitly needs outbound access, and that is stated in the lab.
- No `privileged: true` containers unless a lab documents why, and those labs are marked.
- Do not run labs on a work, school, or shared network, and never expose these containers to the internet.

## Daily workflow

```bash
docker compose -f labs/<chapter>/<lab>/docker-compose.yml up -d     # start
docker compose -f labs/<chapter>/<lab>/docker-compose.yml logs -f   # watch
docker compose -f labs/<chapter>/<lab>/docker-compose.yml down -v   # stop and wipe state
```

Always finish with `down -v` so every attempt starts from a clean state.

## Troubleshooting

- **Port already in use.** Change the host port in the compose file's `ports:` mapping.
- **Image will not pull.** Check your network and the image tag in the lab's README.
- **Windows and Active Directory labs.** These use external ranges (such as GOAD, TryHackMe, or HackTheBox), not local Docker. Each such lab links the setup guide.
