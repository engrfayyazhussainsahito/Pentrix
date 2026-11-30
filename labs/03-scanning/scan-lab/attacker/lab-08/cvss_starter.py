"""Starter: implement the CVSS v3.1 base score. Usage: python3 cvss.py AV:N/AC:L/PR:N/UI:N/S:U/C:H/I:H/A:H
Weights: AV N .85 A .62 L .55 P .2 | AC L .77 H .44 | PR (scope U) N .85 L .62 H .27, (scope C) N .85 L .68 H .5
         UI N .85 R .62 | C/I/A H .56 L .22 N 0"""
import math
import sys

# TODO 1: parse the vector into a dict of metric -> value.
# TODO 2: ISS = 1 - (1-C)(1-I)(1-A). Impact = 6.42*ISS if scope unchanged, else 7.52*(ISS-0.029) - 3.25*(ISS-0.02)**15.
# TODO 3: Exploitability = 8.22 * AV * AC * PR * UI.
# TODO 4: if Impact <= 0 the score is 0. Otherwise score = roundup(min(Impact+Exploitability, 10)),
#         or roundup(min(1.08*(Impact+Exploitability), 10)) when scope is changed.
# TODO 5: roundup(x) = smallest number with one decimal >= x. Use i = round(x*100000); if i % 10000 == 0 return i/100000,
#         else return (floor(i/10000)+1)/10. This avoids floating-point errors.
