"""Starter: a tiny search engine over index.json.   Usage: python3 search.py 'site:acme-lab.test filetype:pdf'
Standard library only. Supported operators:
  site:domain   filetype:ext   intitle:word   "exact phrase"   -word (exclude)   plain words (all must match)"""
import json
import shlex
import sys
from urllib.parse import urlparse


def parse(query):
    # TODO 1: split the query with shlex.split so quoted phrases stay together.
    # TODO 2: sort each token into site / filetype / intitle / exclude / phrase / word groups.
    raise NotImplementedError


def matches(doc, q):
    # TODO 3: site matches the host or any subdomain of it; filetype matches the URL's extension;
    #         intitle looks only at the title; words and phrases search title + text (case-insensitive).
    raise NotImplementedError
