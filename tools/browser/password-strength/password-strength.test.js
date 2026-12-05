import { test } from 'node:test';
import assert from 'node:assert/strict';
import { checkStrength } from './password-strength.js';

test('empty password', () => {
  const r = checkStrength('');
  assert.equal(r.score, 0);
  assert.equal(r.bits, 0);
});

test('common passwords score 0', () => {
  for (const pw of ['password', 'PASSWORD', 'sunshine']) {
    const r = checkStrength(pw);
    assert.equal(r.score, 0, pw);
    assert.equal(r.bits, 0, pw);
  }
});

// The exact three account passwords used in Chapter 4's Acme Lab Shop.
test('the lab accounts: weak, weak, and genuinely strong', () => {
  const alice = checkStrength('sunshine');       // common password
  const bob = checkStrength('P@ssw0rd!');        // short but mixed classes; still weak
  const admin = checkStrength('correct-horse-battery-staple'); // long passphrase

  assert.equal(alice.score, 0);
  assert.ok(bob.score <= 2, `bob scored ${bob.score}`);
  assert.ok(admin.score >= 3, `admin scored ${admin.score}, bits=${admin.bits}`);
  assert.ok(admin.bits > bob.bits);
});

test('sequences and repeats are penalised', () => {
  const seq = checkStrength('abcdefgh12345678');
  const noSeq = checkStrength('xqrztmvbplwksdyh'); // same length, no sequence
  assert.ok(seq.bits < noSeq.bits, `seq=${seq.bits} noSeq=${noSeq.bits}`);
  assert.ok(seq.feedback.some((f) => /sequence/.test(f)));

  const rep = checkStrength('aaaaaaaaaaaaaaaa');
  assert.ok(rep.feedback.some((f) => /repeated/.test(f)));
  assert.ok(rep.score <= 1, `rep scored ${rep.score}`);
});

test('longer passwords with more character classes score higher, all else equal', () => {
  const short = checkStrength('Ab3$Ab3$');
  const long = checkStrength('Ab3$Ab3$Ab3$Ab3$');
  assert.ok(long.bits > short.bits);
  assert.ok(long.score >= short.score);
});

test('score never decreases as bits increase across real samples', () => {
  const samples = ['a', 'ab12', 'abcd1234', 'Abcd1234', 'Abcd1234!@#$', 'Xk9#mQ2$vL7&nR4@pZ8!'];
  let lastBits = -1, lastScore = -1;
  for (const pw of samples) {
    const r = checkStrength(pw);
    if (r.bits >= lastBits) assert.ok(r.score >= lastScore, `${pw}: score went down as bits went up`);
    lastBits = r.bits; lastScore = r.score;
  }
});

test('feedback is minimal only for genuinely strong passwords', () => {
  const strong = checkStrength('Xk9#mQ2$vL7&nR4@pZ8!');
  assert.equal(strong.score, 4);
  assert.deepEqual(strong.feedback, ['No obvious weaknesses found by this check.']);
});
