import { test } from 'node:test';
import assert from 'node:assert/strict';
import { baseScore, parseVector, roundUp, severity } from './cvss.js';

// Published example scores (FIRST CVSS v3.1) plus the vectors used in Chapter 3, Lab 8.
const CASES = {
  'AV:N/AC:L/PR:N/UI:N/S:U/C:H/I:H/A:H': [9.8, 'Critical'],
  'AV:N/AC:L/PR:N/UI:N/S:C/C:H/I:H/A:H': [10.0, 'Critical'],
  'AV:L/AC:L/PR:L/UI:N/S:U/C:H/I:H/A:H': [7.8, 'High'],
  'AV:N/AC:L/PR:N/UI:R/S:C/C:L/I:L/A:N': [6.1, 'Medium'],
  'AV:N/AC:L/PR:L/UI:N/S:U/C:H/I:N/A:N': [6.5, 'Medium'],
  'AV:N/AC:L/PR:N/UI:N/S:U/C:L/I:N/A:N': [5.3, 'Medium'],
  'AV:N/AC:L/PR:N/UI:N/S:U/C:N/I:N/A:N': [0.0, 'None'],
};
test('published example scores', () => {
  for (const [v, [score, sev]] of Object.entries(CASES)) {
    const r = baseScore(v);
    assert.equal(r.score, score, v);
    assert.equal(r.severity, sev, v);
  }
});
test('accepts a CVSS:3.1 prefix and normalises the vector', () => {
  assert.equal(baseScore('CVSS:3.1/AV:N/AC:L/PR:N/UI:N/S:U/C:H/I:H/A:H').score, 9.8);
  assert.equal(baseScore('AV:N/AC:L/PR:N/UI:N/S:U/C:H/I:H/A:H').vector, 'CVSS:3.1/AV:N/AC:L/PR:N/UI:N/S:U/C:H/I:H/A:H');
});
test('scope change affects privileges-required weighting', () => {
  assert.ok(baseScore('AV:N/AC:L/PR:L/UI:N/S:C/C:H/I:H/A:H').score > baseScore('AV:N/AC:L/PR:L/UI:N/S:U/C:H/I:H/A:H').score);
});
test('roundUp avoids floating-point surprises', () => {
  assert.equal(roundUp(4.02), 4.1);
  assert.equal(roundUp(4.0), 4.0);
  assert.equal(roundUp(7.000000001), 7.0);
});
test('severity boundaries', () => {
  assert.deepEqual([0, 0.1, 3.9, 4, 6.9, 7, 8.9, 9, 10].map(severity),
    ['None', 'Low', 'Low', 'Medium', 'Medium', 'High', 'High', 'Critical', 'Critical']);
});
test('invalid vectors throw clear errors', () => {
  assert.throws(() => parseVector('AV:X/AC:L/PR:N/UI:N/S:U/C:H/I:H/A:H'), /Invalid metric/);
  assert.throws(() => parseVector('AV:N/AC:L/PR:N/UI:N/S:U/C:H/I:H'), /Missing metric "A"/);
  assert.throws(() => parseVector('AV:N/AV:L/AC:L/PR:N/UI:N/S:U/C:H/I:H/A:H'), /Duplicate/);
});
