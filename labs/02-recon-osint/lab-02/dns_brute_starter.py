"""Starter. Usage: python3 dns_brute.py wild-lab.test subdomains.txt
Needs dnspython:  pip install dnspython"""
import sys
import dns.resolver

NAMESERVER, PORT = "127.0.0.1", 5353      # the lab DNS server only

# TODO 1: refuse any domain that does not end in ".test" (scope guard).
# TODO 2: build a Resolver(configure=False) that uses only NAMESERVER and PORT, with a short lifetime.
# TODO 3: for each word in the file, resolve f"{word}.{domain}" and print the name and IPs if it exists.
# TODO 4: detect wildcard DNS first (resolve a random name). If it answers, ignore names that return the same address.
# TODO 5: sleep briefly between queries so you never flood the server.
