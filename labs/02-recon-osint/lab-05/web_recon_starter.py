"""Starter. Usage: python3 web_recon.py http://127.0.0.1:8082
Standard library only."""
import sys
import urllib.request

# TODO 1: refuse any host that is not 127.0.0.1 or localhost (scope guard).
# TODO 2: fetch "/" and print the Server, X-Powered-By and X-Debug-Build headers, if present.
# TODO 3: fetch /robots.txt and list every Disallow path; fetch /sitemap.xml and list every <loc>.
# TODO 4: request each discovered path and print its HTTP status.
# TODO 5: print every HTML comment found on "/".
