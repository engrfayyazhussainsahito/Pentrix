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
| 3 | Scanning and enumeration | Planned | 0/7 | Planned | Planned |
| 4 | Web I (OWASP Top 10:2025) | Planned | 0/7 | Planned | Planned |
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
| dig, dnspython, jq, ExifTool | Guide | Done |
| JWT decoder, cipher playgrounds, recipe builder, regex tester, CVSS calculator, password strength | Browser | Planned |
| Nmap, Burp, Wireshark, Metasploit, Hashcat, John, Ghidra and others | Guide | Planned (with their chapters) |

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
