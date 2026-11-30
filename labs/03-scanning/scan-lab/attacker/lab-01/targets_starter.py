"""Starter. Usage: python3 targets.py 172.30.0.0/24 --exclude 172.30.0.5
Standard library only."""
import argparse
import ipaddress
import sys

# TODO 1: parse the CIDR and any number of --exclude addresses with argparse.
# TODO 2: refuse any network that is not private or loopback (scope guard).
# TODO 3: list every usable host (network and broadcast addresses removed) except the excluded ones.
# TODO 4: write them to targets.txt, one per line, and print how many addresses will be scanned.
