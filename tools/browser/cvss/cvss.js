// CVSS v3.1 base score calculator. Pure functions, follows the FIRST.org specification.
const AV = { N: 0.85, A: 0.62, L: 0.55, P: 0.2 };
const AC = { L: 0.77, H: 0.44 };
const PR_U = { N: 0.85, L: 0.62, H: 0.27 };   // privileges required when scope is Unchanged
const PR_C = { N: 0.85, L: 0.68, H: 0.5 };    // ...when scope is Changed
const UI = { N: 0.85, R: 0.62 };
const CIA = { H: 0.56, L: 0.22, N: 0 };

export const METRICS = {
  AV: { name: 'Attack Vector', values: { N: 'Network', A: 'Adjacent', L: 'Local', P: 'Physical' } },
  AC: { name: 'Attack Complexity', values: { L: 'Low', H: 'High' } },
  PR: { name: 'Privileges Required', values: { N: 'None', L: 'Low', H: 'High' } },
  UI: { name: 'User Interaction', values: { N: 'None', R: 'Required' } },
  S: { name: 'Scope', values: { U: 'Unchanged', C: 'Changed' } },
  C: { name: 'Confidentiality', values: { H: 'High', L: 'Low', N: 'None' } },
  I: { name: 'Integrity', values: { H: 'High', L: 'Low', N: 'None' } },
  A: { name: 'Availability', values: { H: 'High', L: 'Low', N: 'None' } },
};

/** Smallest number with one decimal that is >= x, immune to floating-point error (spec appendix A). */
export function roundUp(x) {
  const i = Math.round(x * 100000);
  return i % 10000 === 0 ? i / 100000 : (Math.floor(i / 10000) + 1) / 10;
}

export function parseVector(vector) {
  const parts = vector.trim().replace(/^CVSS:3\.[01]\//, '').split('/');
  const m = {};
  for (const p of parts) {
    const [k, v] = p.split(':');
    if (!METRICS[k] || !(v in METRICS[k].values)) throw new Error(`Invalid metric "${p}"`);
    if (k in m) throw new Error(`Duplicate metric "${k}"`);
    m[k] = v;
  }
  for (const k of Object.keys(METRICS)) if (!(k in m)) throw new Error(`Missing metric "${k}"`);
  return m;
}

export function severity(score) {
  if (score === 0) return 'None';
  if (score < 4) return 'Low';
  if (score < 7) return 'Medium';
  if (score < 9) return 'High';
  return 'Critical';
}

/** @param {string|Record<string,string>} input a vector string or a metrics object */
export function baseScore(input) {
  const m = typeof input === 'string' ? parseVector(input) : input;
  const changed = m.S === 'C';
  const iss = 1 - (1 - CIA[m.C]) * (1 - CIA[m.I]) * (1 - CIA[m.A]);
  const impact = changed ? 7.52 * (iss - 0.029) - 3.25 * (iss - 0.02) ** 15 : 6.42 * iss;
  const exploitability = 8.22 * AV[m.AV] * AC[m.AC] * (changed ? PR_C : PR_U)[m.PR] * UI[m.UI];
  let score = 0;
  if (impact > 0) score = roundUp(Math.min(changed ? 1.08 * (impact + exploitability) : impact + exploitability, 10));
  return {
    score,
    severity: severity(score),
    impact: Math.round(impact * 10) / 10,
    exploitability: Math.round(exploitability * 10) / 10,
    vector: `CVSS:3.1/${Object.keys(METRICS).map((k) => `${k}:${m[k]}`).join('/')}`,
  };
}
