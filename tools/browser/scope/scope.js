// Scope checker: is each address inside the authorized scope? Pure functions, IPv4 only.
import { parseIPv4 } from '../subnet/subnet.js';

const toIp = (n) => [n >>> 24, (n >>> 16) & 255, (n >>> 8) & 255, n & 255].join('.');

/** Parses "10.0.0.0/24", "10.0.0.5" (a single host) into [startInt, endInt]. */
export function parseRange(text) {
  const [ip, len] = text.trim().split('/');
  const base = parseIPv4(ip);
  if (len === undefined) return [base, base];
  if (!/^\d{1,2}$/.test(len) || Number(len) > 32) throw new Error('Prefix length must be 0-32');
  const mask = Number(len) === 0 ? 0 : (0xffffffff << (32 - Number(len))) >>> 0;
  const start = (base & mask) >>> 0;
  return [start, (start | (~mask >>> 0)) >>> 0];
}

function parseList(text) {
  return text.split(/\r?\n/).map((l) => l.replace(/#.*/, '').trim()).filter(Boolean);
}

/**
 * Lines in `scopeText` are CIDRs or IPs; a leading "!" marks an explicit exclusion, which always wins.
 * @returns {{target:string, verdict:'in'|'out'|'excluded'|'invalid', reason:string}[]}
 */
export function check(scopeText, targetText) {
  const include = [], exclude = [];
  for (const line of parseList(scopeText)) {
    const neg = line.startsWith('!');
    try { (neg ? exclude : include).push(parseRange(neg ? line.slice(1) : line)); }
    catch (e) { throw new Error(`Bad scope line "${line}": ${e.message}`); }
  }
  return parseList(targetText).map((t) => {
    let r;
    try { r = parseRange(t); } catch (e) { return { target: t, verdict: 'invalid', reason: e.message }; }
    const covered = (list) => list.some(([s, e]) => r[0] >= s && r[1] <= e);
    const touches = (list) => list.some(([s, e]) => r[0] <= e && r[1] >= s);
    if (touches(exclude)) return { target: t, verdict: 'excluded', reason: 'overlaps an explicit exclusion' };
    if (covered(include)) return { target: t, verdict: 'in', reason: 'inside authorized scope' };
    if (touches(include)) return { target: t, verdict: 'out', reason: 'only partly inside scope, so not authorized as a whole' };
    return { target: t, verdict: 'out', reason: 'not in the authorized scope' };
  });
}
export { toIp };
