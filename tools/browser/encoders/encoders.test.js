import { test } from 'node:test';
import assert from 'node:assert/strict';
import { run } from './encoders.js';

test('base64 round trip incl. unicode', () => {
  assert.equal(run('base64', 'encode', 'hello'), 'aGVsbG8=');
  assert.equal(run('base64', 'decode', 'aGVsbG8='), 'hello');
  assert.equal(run('base64', 'decode', run('base64', 'encode', 'héllo ✓')), 'héllo ✓');
});
test('base64url has no padding or +/', () => {
  const e = run('base64url', 'encode', '>>>???');
  assert.ok(!/[+/=]/.test(e));
  assert.equal(run('base64url', 'decode', e), '>>>???');
});
test('hex and url', () => {
  assert.equal(run('hex', 'encode', 'AB'), '4142');
  assert.equal(run('hex', 'decode', '0x41 42'), 'AB');
  assert.equal(run('url', 'encode', 'a b&c'), 'a%20b%26c');
});
test('html entities', () => {
  assert.equal(run('html', 'encode', '<a href="x">&</a>'), '&lt;a href=&quot;x&quot;&gt;&amp;&lt;/a&gt;');
  assert.equal(run('html', 'decode', '&lt;b&gt; &#65; &#x42;'), '<b> A B');
});
test('bad input gives a readable error', () => {
  assert.throws(() => run('hex', 'decode', 'zz'), /valid hex/);
  assert.throws(() => run('base64', 'decode', '***'), /not valid Base64/);
});
