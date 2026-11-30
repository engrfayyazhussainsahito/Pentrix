"""Starter. Usage: python3 nmapxml.py inventory scan.xml      python3 nmapxml.py diff old.xml new.xml
Standard library only. Parses the output of `nmap -oX`."""
import sys
import xml.etree.ElementTree as ET

# TODO 1: load(path) returns {(ip, port, protocol): (service_name, "product version")} for every OPEN port
#         on every host whose status is "up". Exit with a clear message if the file cannot be read or parsed.
# TODO 2: inventory(path) prints one row per open port and a total.
# TODO 3: diff(old, new) prints "+" for ports that appeared, "-" for ports that disappeared,
#         and "~" for ports whose service or version changed. Print "no changes" if nothing differs.
