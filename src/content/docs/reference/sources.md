---
title: Sources and curriculum mapping
description: The courses, frameworks, and standards this curriculum is based on.
---

This page lists only sources that were opened and read while planning the curriculum. Sources still to be reviewed are listed separately and will be added as their chapters are written.

## Reviewed

| Source | What informed the curriculum |
|---|---|
| [MIT 6.5660 Computer Systems Security (2026)](https://css.csail.mit.edu/6.5660/2026/) and its [OCW edition](https://ocw.mit.edu/courses/6-5660-computer-systems-security-spring-2024) | Threat models, privilege separation, OS and language security, web and mobile security, and the build-then-break lab style behind our defensive takeaways. |
| [Stanford CS155 Computer and Network Security (2026)](https://cs155.stanford.edu/syllabus.html) | Ordering from system security to web to network to special topics, including AI systems. Earlier editions cover control hijacking, sandboxing, crypto, HTTPS, DoS, and malware. |
| [OWASP Top 10:2025](https://owasp.org/Top10/2025/0x00_2025-Introduction/), read directly at its official pages (and cross-checked by searching for the full A01-A10 list) for Chapter 4 | The entire Chapter 4 structure: all ten category names and numbers (A01 Broken Access Control through A10 Mishandling of Exceptional Conditions), the merge of SSRF into A01, and the two categories new in 2025 (A03 Software Supply Chain Failures, A10 Mishandling of Exceptional Conditions). |
| [OffSec PEN-200 syllabus](https://manage.offsec.com/app/uploads/2026/03/PEN-200_Syllabus.pdf) and [course page](https://www.offsec.com/pwk-oscp/) | Practical pacing: information gathering, web and client-side attacks, password attacks, AD, and reporting. |

## Pending review (not yet cited as sources)

OWASP WSTG v4.2 primary pages, PTES, NIST SP 800-115, MITRE ATT&CK, CMU 18-487, Georgia Tech, Cambridge, ETH Zurich, SANS, and PNPT outlines. Each will move into the table above only after it has been read.

## Chapter mapping

| Chapter | Primary influences so far |
|---|---|
| Web I and II | OWASP Top 10:2025, MIT 6.5660 web security, Stanford CS155 web part |
| Exploitation, Binary | MIT 6.5660 buffer overflow lab, Stanford CS155 control hijacking |
| Network | Stanford CS155 network part |
| AD, Password attacks, Pivoting, Reporting | OffSec PEN-200 syllabus |
| Malware | Stanford CS155 malware and botnet lectures |
| Chapter 4 (Web Attacks I) | Directly and fully mapped to the reviewed OWASP Top 10:2025 primary source: every theory page and lab corresponds to one or more named categories from it. The MIT 6.5660 and Stanford CS155 web-security material (reviewed for the curriculum overall) also informs the access-control and injection framing. JWT, SQL injection, and CVSS details come from running the tools themselves rather than from a reviewed written source. |
| Chapter 3 (Scanning and Enumeration) | Follows the OffSec PEN-200 progression (information gathering, scanning, service enumeration, vulnerability scanning), which was reviewed; the web and network parts also relate to the reviewed MIT and Stanford network and web security material. Technical detail comes from running the tools themselves and from the Nmap book and CVSS 3.1 specification listed in the chapter's further reading, which have not been opened for this review. Primary review of NIST SP 800-115's technical-assessment sections is pending. |
| Chapter 2 (Recon and OSINT) | Structure follows the common practice of starting with scope and information gathering, which the reviewed practical course (OffSec PEN-200) also does. Technical content relies on the cited RFCs (RDAP 9082/9083, certificate transparency 6962, security.txt 9116), which are listed in the chapter's further reading but have not been opened for this review. Primary-source review of PTES and NIST SP 800-115 intelligence-gathering guidance is pending. |
| Chapter 1 (Foundations) | No single reviewed source maps directly. Scope follows the prerequisites the other reviewed courses assume (networking, OS security, web basics, crypto). To be tightened once PTES, NIST SP 800-115, and the remaining syllabi are reviewed. |

The mapping will be completed per chapter and re-checked whenever a source changes.
