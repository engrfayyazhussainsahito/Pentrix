import { test } from 'node:test';
import assert from 'node:assert/strict';
import { explain } from './nmap.js';

const tok = (r) => r.items.map((i) => i.token);

test('explains a typical lab scan and finds the target', () => {
  const r = explain('nmap -sS -p- -T4 --open 172.30.0.10');
  assert.deepEqual(tok(r), ['-sS', '-p-', '-T4', '--open']);
  assert.match(r.items[1].meaning, /all 65535/);
  assert.match(r.items[2].meaning, /aggressive/);
  assert.equal(r.targets[0].verdict, 'private');
  assert.ok(r.warnings.some((w) => /-p-/.test(w)));
});
test('values can be attached or separate', () => {
  const a = explain('nmap -p 22,80 -oX out.xml --top-ports 20 10.0.0.1');
  assert.deepEqual(tok(a), ['-p 22,80', '-oX out.xml', '--top-ports 20']);
  const b = explain('nmap -p22,80 --top-ports=20 10.0.0.1');
  assert.match(b.items[0].meaning, /22,80/);
  assert.match(b.items[1].meaning, /20 most common/);
  assert.deepEqual(a.targets.map((t) => t.target), ['10.0.0.1']);
});
test('public targets and risky options are warned about', () => {
  const r = explain('sudo nmap -A -T5 --script vuln,brute 8.8.8.8');
  assert.equal(r.targets[0].verdict, 'public');
  const w = r.warnings.join(' | ');
  assert.match(w, /public address/);
  assert.match(w, /-T5/);
  assert.match(w, /-A is noisy/);
  assert.match(w, /intrusive/);
});
test('target classification', () => {
  const r = explain('nmap 127.0.0.1 192.168.1.0/24 172.16.5.5 172.32.0.1 10.0.0.0/8 acme-lab.test example.com');
  const v = Object.fromEntries(r.targets.map((t) => [t.target, t.verdict]));
  assert.deepEqual(v, { '127.0.0.1': 'private', '192.168.1.0/24': 'private', '172.16.5.5': 'private', '172.32.0.1': 'public',
    '10.0.0.0/8': 'private', 'acme-lab.test': 'private', 'example.com': 'unknown' });
  assert.match(r.targets.find((t) => t.target === '10.0.0.0/8').reason, /16777216 addresses/);
});
test('missing target is warned, but -iL counts as a target source', () => {
  assert.ok(explain('nmap -sV').warnings.some((w) => /No target/.test(w)));
  assert.ok(!explain('nmap -sV -iL targets.txt').warnings.some((w) => /No target/.test(w)));
});
test('unknown options are reported honestly and UDP is flagged slow', () => {
  const r = explain('nmap -sU --made-up 10.0.0.1');
  assert.match(r.items[1].meaning, /Not recognised/);
  assert.ok(r.warnings.some((w) => /UDP scans are slow/.test(w)));
});
