"""Starter. Usage: python3 dirscan.py http://172.30.0.10:8080 paths.txt     (standard library only)"""
import urllib.request

# TODO 1: refuse any host that is not a private or loopback address (scope guard).
# TODO 2: build an opener that does NOT follow redirects, so you can see 301 and 302 responses yourself.
# TODO 3: request three random paths that cannot exist. Learn what "not found" looks like: status and body length.
#         If they all return 200 with the same length, the server has soft 404s.
# TODO 4: for each word in the file, request it. Skip any response that matches the not-found signature.
# TODO 5: for a 301/302, request the Location and report its final status too.
# TODO 6: if the server cannot be reached, stop with an error instead of printing "0 found".
