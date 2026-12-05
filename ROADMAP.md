# Roadmap

Legend: Done / In progress / Planned. Each chapter targets 7+ labs. Lab status "untested" means the Compose file passed a syntax check but has not been run by a human yet.

## Infrastructure

| Item | Status |
|---|---|
| Starlight site, search, dark/light, copy buttons | Done |
| GitHub Pages workflow (project, user, custom domain) | Done |
| Chapter template and `npm run check` validator | Done |
| Progress tracking (localStorage), quiz, diagrams | Done |
| Sources page (initial, verified sources only) | Done |
| Remaining source review (PTES, NIST 800-115, ATT&CK, WSTG, others) | Planned |

## Chapters

| # | Chapter | Theory | Labs | Quiz | Tools |
|---|---|---|---|---|---|
| 0 | Legal, ethics, lab safety | Planned | 0/7 | Planned | n/a |
| 1 | Foundations | Done (5 pages) | 8/8 written; 5 verified by running, 3 untested (1, 3, 8) | Done (10 questions) | Done (8 tools) |
| 2 | Recon and OSINT | Done (5 pages) | 8/8 written; 7 verified by running, 1 untested in Docker (5 verified against real nginx) | Done (10 questions) | Done (8 tools) |
| 3 | Scanning and enumeration | Done (5 pages) | 8/8 written; 7 verified against real services and tools, 1 reasoned only (see log) | Done (10 questions) | Done (10 tools) |
| 4 | Web I (OWASP Top 10:2025) | Done (5 pages) | 8/8 written and verified against a real, running instance of the chapter's own app | Done (10 questions) | Done (13 tools) |
| 5 | Web II (APIs, auth) | Planned | 0/7 | Planned | Planned |
| 6 | Network attacks | Planned | 0/7 | Planned | Planned |
| 7 | Exploitation and Metasploit | Planned | 0/7 | Planned | Planned |
| 8 | Password and crypto attacks | Planned | 0/7 | Planned | Planned |
| 9 | Privilege escalation | Planned | 0/7 | Planned | Planned |
| 10 | Active Directory | Planned | 0/7 | Planned | Planned |
| 11 | Wireless | Planned | 0/7 | Planned | Planned |
| 12 | Cloud | Planned | 0/7 | Planned | Planned |
| 13 | Mobile | Planned | 0/7 | Planned | Planned |
| 14 | Reverse engineering and binary exploitation | Planned | 0/7 | Planned | Planned |
| 15 | Malware analysis | Planned | 0/7 | Planned | Planned |
| 16 | Social engineering | Planned | 0/7 | Planned | Planned |
| 17 | Post-exploitation and pivoting | Planned | 0/7 | Planned | Planned |
| 18 | Red team and C2 concepts | Planned | 0/7 | Planned | Planned |
| 19 | Defense, detection, purple teaming | Planned | 0/7 | Planned | Planned |
| 20 | Reporting and methodology | Planned | 0/7 | Planned | Planned |
| 21 | Legal, ethics, career | Planned | 0/7 | Planned | Planned |

## Tools Hub

| Tool | Type | Status |
|---|---|---|
| Encoders and decoders | Browser | Done |
| Hash generator and identifier | Browser | Done |
| Subnet calculator | Browser | Done |
| tcpdump, Wireshark, curl, OpenSSL, PowerShell | Guide | Done |
| HTTP header analyzer, Scope checker | Browser | Done |
| CVSS 3.1 calculator, Nmap command explainer | Browser | Done |
| dig, dnspython, jq, ExifTool | Guide | Done |
| Nmap, gobuster, ffuf, smbclient, snmpwalk, redis-cli | Guide | Done |
| Password strength checker | Browser | Done |
| Burp Suite, OWASP ZAP, sqlmap, hashcat | Guide | Done |
| JWT decoder, cipher playgrounds, recipe builder, regex tester | Browser | Planned |
| Metasploit, John the Ripper, Ghidra and others | Guide | Planned (with their chapters) |

## Decisions

- Course content lives in `src/content/docs/`, not `/docs`: Starlight hard-codes that path for sidebar generation, edit links, and last-updated dates (a `/docs` root was tried and produced empty sidebar groups). `/docs` holds maintainer documentation.
- JWT decoder moved from Chapter 1 to Chapter 5, where JWTs are taught.

## Lab verification log (Chapter 1)

| Lab | Status |
|---|---|
| 2 Python sockets | Verified: server and client run, reply matches |
| 4 Log analysis | Verified: every number in the solution comes from running the commands |
| 5 TCP checker | Verified: open/closed/banner output and scope guard exit code |
| 6 Hashing and salting | Verified: cracked and surviving accounts match the solution |
| 7 Encoding vs encryption | Verified: layers decode and the file decrypts with OpenSSL 3.0.13 (a bug in the first draft was found and fixed this way) |
| 3 Linux permissions | setup.sh executed and permissions confirmed as each user; Dockerfile and sudo rule untested (no Docker or sudo in the build sandbox) |
| 1 Packets and handshake | Untested: needs Docker and root packet capture; flag format is illustrative |
| 8 PowerShell and Windows | Untested: needs PowerShell and Windows; image tag unverified |

Browser tools: 14 unit tests pass (`npm test`).

## Lab verification log (Chapter 2)

| Lab | Status |
|---|---|
| 1 Zone transfer | Verified against a real CoreDNS 1.11.1 binary running the lab's own Corefile and zone files: AXFR allowed on acme-lab.test, refused on wild-lab.test, and refused after applying Corefile.hardened. The Docker image, port mapping, and container user are untested (no Docker in the build sandbox) |
| 2 Subdomain brute force | Verified against the same CoreDNS: 9 hosts, wildcard filtering (5 hosts vs 30/30 naive), scope guard, and a stopped server aborting with an error. A first draft reported "0 hosts found" when the server was down; fixed and documented in the lab |
| 3 Certificate transparency | Verified: every answer computed with jq on the bundled data |
| 4 RDAP and scope | Verified: Python output and the browser Scope checker agree |
| 5 Web fingerprinting | Verified against a real nginx 1.24 with the lab's own config and site (the lab image pins 1.27.5, so the `Server` value differs). The Docker Compose file itself is untested |
| 6 File metadata | Verified with both ExifTool and a pure-Python reader, and metadata stripping confirmed |
| 7 Target profile | Verified. The first draft missed the internal `acme-lab.local` domain because of a too-strict regex; fixed |
| 8 Search operators | Verified: 10 queries checked against hand-computed counts. The first draft mishandled `-site:`; fixed |

Browser tools: 24 unit tests pass (`npm test`). Site tests: 54 pages crawled with no broken internal links, and browser end-to-end checks pass at 390px width.

## Lab verification log (Chapter 3)

The scan lab is a Docker network of fictional hosts built from `ubuntu:24.04`. The build sandbox is also Ubuntu 24.04, so I installed the same packages (nginx 1.24.0, OpenSSH 9.6p1, vsftpd 3.0.5, Samba 4.19.5, Redis 7.0.15, Net-SNMP) and ran them with the lab's own configuration templates and content on loopback addresses, then used real Nmap 7.94, smbclient, lftp, snmpwalk, redis-cli, gobuster 3.6.0, and ffuf 2.1.0 against them.

| Lab | Status |
|---|---|
| 1 Host discovery | Target-list script verified (including the public-range guard and `nmap -sL`). The host-discovery behaviour on the Docker network (ARP vs ICMP vs TCP probes, the host that ignores ping) is **reasoned from how Nmap works and not captured**: loopback cannot reproduce ARP. The `net.ipv4.icmp_echo_ignore_all` container sysctl is untested |
| 2 Port scanning | Verified: SYN and connect scans, all-port scan with reasons, packet traces, output formats, UDP scan. On loopback the UDP scan is fast; real networks rate-limit ICMP, which the lab text says |
| 3 Service detection | Verified: banners by hand, `-sV`, `-sC`, UDP `-sV`; Nmap's Samba version guess (4.6.2) against the real 4.19.5 |
| 4 HTTP content discovery | Verified on a real nginx for both the hard-404 and soft-404 sites: the Python tool, gobuster, ffuf, and the Nmap false positives |
| 5 FTP and SMB | Verified with lftp, smbclient, and Nmap scripts against real vsftpd and Samba. `smb-os-discovery` and `smb-enum-shares` print nothing here, which the lab says |
| 6 SNMP and Redis | Verified with snmpwalk, snmpget, redis-cli and Nmap scripts. Host-specific strings (kernel, process list) are described generally |
| 7 Parse and diff scans | Verified with real XML from two scans before and after a change. The XML parser handles missing and corrupted files |
| 8 Vulnerability triage | Verified: CVSS 3.1 implemented in Python and JavaScript agree on all 2,592 vector combinations and match published examples; both rankings are real output |

Not yet run: the Docker build itself (all three Dockerfiles and the Compose file; YAML and shell syntax are checked), the container ports and addresses, OS detection (`-O`), and `docker compose exec ... pkill vsftpd`. Two sandbox artifacts were filtered when documenting output: the sandbox's own control port 2024, and port 199 (snmpd listens on all addresses on one machine, but only on the infra host in the lab).

Browser tools: 36 unit tests pass (`npm test`).

## Lab verification log (Chapter 4)

Acme Lab Shop is a Flask application built specifically for this course. Unlike the earlier chapters' lab networks, its Docker image was never built in the build sandbox; instead, the exact same app code was run directly with `python3 app.py` (Flask 3.1, PyJWT 2.7) and attacked with real curl, hashcat 6.2.6, and sqlmap 1.8.4, so every output quoted in the labs is genuine, not predicted. A mid-task sandbox reset wiped the first verification pass; everything below is from a second, independent run that reproduced identical results byte-for-byte (same hashes, same forged tokens, same error text), which is itself a useful confirmation that the app's behaviour is deterministic.

| Lab | Status |
|---|---|
| 1 IDOR | Verified: order 101 (own) vs 103 (admin's, read as alice) vs 999 (404) vs /admin (403) |
| 2 SSRF | Verified: `/fetch-avatar` reaching `/internal/ping` and `/.env` through the server itself |
| 3 Security misconfiguration | Verified: `.env` disclosure, a real Werkzeug debugger traceback triggered by a UNION injection that breaks template formatting, and OS command injection on `/internal/ping` returning `uid=0(root)` |
| 4 Cryptographic failures | Verified: all three MD5 password hashes cracked with hashcat in under a minute; a real JWT issued by the app had its HS256 secret (`acme2024`) recovered with hashcat mode 16500 using a targeted mask (`acme????`) in a few seconds; the recovered secret was used to forge a working admin token |
| 5 SQL injection | Verified: boolean-based blind (3 rows true / 0 rows false), a UNION-based dump of `username:password_md5:role`, then sqlmap independently confirming the same injection, fingerprinting SQLite, and dumping the `users` table itself |
| 6 Cross-site scripting | Verified: a stored `<script>` payload posted through the comment form persists and would execute for any later visitor; confirmed that removing the template's `\|safe` filter escapes it instead |
| 7 Authentication failures | Verified: ten wrong passwords in a row all return 200 with no lockout, an eleventh correct attempt still succeeds; a hand-built `alg: none` token with an empty signature is accepted by `/admin` |
| 8 Logging and error handling | Verified: the ten failed-login records from Lab 7 are visible on `/admin` with no alerting of any kind; a single stray quote in `/search` returns a raw SQLite syntax error naming the query shape |

Not yet run: the Dockerfile and docker-compose.yml for Acme Lab Shop (the app itself was verified by running its source directly; the container packaging was only syntax- and YAML-checked).

Browser tools: 43 unit tests pass (`npm test`), including 7 new ones for the password strength checker. Site tests: 99 pages crawled with no broken internal links, and browser end-to-end checks pass at 390px width.
