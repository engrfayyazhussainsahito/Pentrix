import { test } from 'node:test';
import assert from 'node:assert/strict';
import { analyze, parseHeaders } from './headers.js';

// The exact headers served by Chapter 2, Lab 5.
const LAB5 = `HTTP/1.1 200 OK
Server: nginx/1.27.5
Content-Type: text/html
X-Powered-By: PHP/5.6.40
X-Debug-Build: 2024.11-rc3
Set-Cookie: session=lab-demo-123; Path=/`;

const titles = (f, level) => f.filter((x) => x.level === level).map((x) => x.title);

test('parses repeated headers and skips the status line', () => {
  const m = parseHeaders('HTTP/1.1 200 OK\nSet-Cookie: a=1\nSet-Cookie: b=2\nServer: x');
  assert.deepEqual(m.get('set-cookie'), ['a=1', 'b=2']);
  assert.equal(m.has('http/1.1 200 ok'), false);
});
test('lab 5 headers: missing protections and leaks are flagged', () => {
  const f = analyze(LAB5);
  assert.ok(titles(f, 'fail').includes('Content-Security-Policy missing'));
  assert.ok(titles(f, 'fail').includes('X-Content-Type-Options missing'));
  assert.ok(titles(f, 'fail').includes('Clickjacking protection missing'));
  assert.ok(titles(f, 'warn').includes('Server header reveals a version'));
  assert.ok(titles(f, 'warn').includes('x-powered-by reveals technology'));
  assert.ok(titles(f, 'warn').includes('x-debug-build may leak internal details'));
  assert.ok(titles(f, 'warn').includes('Cookie "session" missing Secure, HttpOnly, SameSite'));
});
test('a hardened response passes', () => {
  const f = analyze(`Strict-Transport-Security: max-age=31536000; includeSubDomains
Content-Security-Policy: default-src 'self'; frame-ancestors 'none'
X-Content-Type-Options: nosniff
Referrer-Policy: no-referrer
Permissions-Policy: camera=()
Server: nginx
Set-Cookie: id=1; Secure; HttpOnly; SameSite=Lax`);
  assert.deepEqual(titles(f, 'fail'), []);
  assert.deepEqual(titles(f, 'warn'), []);
});
test('weak CSP and short HSTS are warned', () => {
  const f = analyze("Strict-Transport-Security: max-age=300\nContent-Security-Policy: script-src 'self' 'unsafe-inline'");
  assert.ok(titles(f, 'warn').includes('HSTS max-age is short'));
  assert.ok(titles(f, 'warn').includes('Content-Security-Policy is weak'));
});
test('empty input yields only failures for missing headers', () => {
  assert.ok(analyze('').every((x) => x.level !== 'pass'));
});
