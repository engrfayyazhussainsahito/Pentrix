import { test } from 'node:test';
import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { digest, identify } from './hash.js';

test('known vectors', async () => {
  assert.equal(await digest('MD5', ''), 'd41d8cd98f00b204e9800998ecf8427e');
  assert.equal(await digest('MD5', 'hello'), '5d41402abc4b2a76b9719d911017c592');
  assert.equal(await digest('SHA-1', 'abc'), 'a9993e364706816aba3e25717850c26c9cd0d89d');
  assert.equal(await digest('SHA-256', 'abc'), 'ba7816bf8f01cfea414140de5dae2223b00361a396177a9cb410ff61f20015ad');
});
test('MD5 matches node:crypto across many lengths (padding edge cases)', async () => {
  for (const n of [1, 55, 56, 57, 63, 64, 65, 119, 120, 1000]) {
    const s = 'x'.repeat(n);
    assert.equal(await digest('MD5', s), createHash('md5').update(s).digest('hex'), `length ${n}`);
  }
  assert.equal(await digest('MD5', 'héllo ✓'), createHash('md5').update('héllo ✓').digest('hex'));
});
test('identify by length and prefix', () => {
  assert.ok(identify('5d41402abc4b2a76b9719d911017c592').includes('MD5'));
  assert.ok(identify('a9993e364706816aba3e25717850c26c9cd0d89d').includes('SHA-1'));
  assert.deepEqual(identify('$2b$12$' + 'a'.repeat(53)), ['bcrypt']);
  assert.deepEqual(identify('$6$salt$abc'), ['SHA-512 crypt (Linux)']);
  assert.deepEqual(identify('not a hash'), []);
  assert.deepEqual(identify(''), []);
});
test('unsupported algorithm', async () => {
  await assert.rejects(() => digest('CRC32', 'x'), /Unsupported/);
});
