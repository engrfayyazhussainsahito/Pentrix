"""Starter. Usage: python3 triage.py [internal_factor]      (needs your cvss.py in the same folder)"""
import json

# from cvss import base_score, severity

# TODO 1: read findings.json and assets.json.
# TODO 2: check each finding against scan_summary.txt. List the false positives and duplicates and drop them.
# TODO 3: score each remaining finding with CVSS, then compute a priority:
#           priority = CVSS x exposure factor x criticality factor
#           exposure: internet 1.0, internal = a number you choose (try 0.7 and 0.85)
#           criticality: 1 -> 0.8, 2 -> 1.0, 3 -> 1.2
# TODO 4: print a ranked table. Then decide whether you agree with the ranking, and say why.
