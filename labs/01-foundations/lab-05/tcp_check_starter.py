"""Starter: complete the TODOs. Usage: python3 tcp_check.py 127.0.0.1 9001-9005"""
import socket, sys

def check(host, port, timeout=0.5):
    # TODO: try socket.create_connection((host, port), timeout). Return (True, banner) if it connects, else (False, "").
    raise NotImplementedError

# TODO: parse "9001-9005" into a range, refuse any host that is not loopback, and print one line per port.
