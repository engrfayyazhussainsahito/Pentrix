import { test } from 'node:test';
import assert from 'node:assert/strict';
import { check } from './scope.js';

const verdicts = (r) => Object.fromEntries(r.map((x) => [x.target, x.verdict]));

test('matches Chapter 2 Lab 4 results', () => {
  const scope = '203.0.113.0/25\n10.10.0.0/24';
  const targets = '203.0.113.10\n203.0.113.127\n203.0.113.128\n203.0.113.200\n198.51.100.7\n192.0.2.50\n10.10.0.99';
  assert.deepEqual(verdicts(check(scope, targets)), {
    '203.0.113.10': 'in', '203.0.113.127': 'in', '203.0.113.128': 'out', '203.0.113.200': 'out',
    '198.51.100.7': 'out', '192.0.2.50': 'out', '10.10.0.99': 'in',
  });
});
test('explicit exclusions always win', () => {
  const r = verdicts(check('10.0.0.0/24\n!10.0.0.50', '10.0.0.49\n10.0.0.50\n10.0.0.0/24'));
  assert.equal(r['10.0.0.49'], 'in');
  assert.equal(r['10.0.0.50'], 'excluded');
  assert.equal(r['10.0.0.0/24'], 'excluded');   // the block contains an excluded host
});
test('a range only partly in scope is not authorized', () => {
  const r = check('10.0.0.0/25', '10.0.0.0/24')[0];
  assert.equal(r.verdict, 'out');
  assert.match(r.reason, /partly/);
});
test('comments, blanks, single hosts, and invalid input', () => {
  const r = verdicts(check('# client scope\n192.0.2.7   # one host\n\n', '192.0.2.7\n192.0.2.8\nnot-an-ip\n10.0.0.1/40'));
  assert.equal(r['192.0.2.7'], 'in');
  assert.equal(r['192.0.2.8'], 'out');
  assert.equal(r['not-an-ip'], 'invalid');
  assert.equal(r['10.0.0.1/40'], 'invalid');
});
test('a bad scope line throws instead of silently widening or narrowing scope', () => {
  assert.throws(() => check('10.0.0.0/99', '10.0.0.1'), /Bad scope line/);
});
