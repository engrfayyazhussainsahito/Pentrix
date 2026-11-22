import { test } from 'node:test';
import assert from 'node:assert/strict';
import { calc } from './subnet.js';

test('/24', () => {
  const r = calc('192.168.1.10/24');
  assert.deepEqual([r.network, r.broadcast, r.netmask, r.wildcard], ['192.168.1.0', '192.168.1.255', '255.255.255.0', '0.0.0.255']);
  assert.deepEqual([r.firstHost, r.lastHost, r.usableHosts], ['192.168.1.1', '192.168.1.254', 254]);
  assert.match(r.range, /192\.168/);
});
test('/8 and /12 and /20 boundaries', () => {
  assert.equal(calc('10.1.2.3/8').network, '10.0.0.0');
  assert.equal(calc('10.1.2.3/8').usableHosts, 16777214);
  assert.equal(calc('172.20.5.9/12').network, '172.16.0.0');
  assert.match(calc('172.20.5.9/12').range, /172\.16/);
  assert.match(calc('172.32.0.1/16').range, /Public/);
  assert.equal(calc('100.64.7.77/20').network, '100.64.0.0');
});
test('/30 /31 /32 /0', () => {
  assert.equal(calc('192.0.2.5/30').usableHosts, 2);
  assert.equal(calc('192.0.2.5/31').usableHosts, 2);
  assert.equal(calc('192.0.2.5/32').usableHosts, 1);
  assert.equal(calc('1.2.3.4/0').network, '0.0.0.0');
  assert.equal(calc('1.2.3.4/0').totalAddresses, 2 ** 32);
});
test('loopback', () => assert.match(calc('127.0.0.1/8').range, /Loopback/));
test('invalid input', () => {
  assert.throws(() => calc('300.1.1.1/24'), /0-255/);
  assert.throws(() => calc('10.0.0.1'), /CIDR/);
  assert.throws(() => calc('10.0.0.1/33'), /0-32/);
  assert.throws(() => calc('abc/24'), /IPv4/);
});
