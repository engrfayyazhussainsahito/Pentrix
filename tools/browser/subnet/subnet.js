// IPv4 subnet calculator. Pure functions, no DOM.
const toInt = (parts) => (((parts[0] << 24) | (parts[1] << 16) | (parts[2] << 8) | parts[3]) >>> 0);
const toIp = (n) => [n >>> 24, (n >>> 16) & 255, (n >>> 8) & 255, n & 255].join('.');

export function parseIPv4(s) {
  const m = /^(\d{1,3})\.(\d{1,3})\.(\d{1,3})\.(\d{1,3})$/.exec(s.trim());
  if (!m) throw new Error('Enter an IPv4 address like 192.168.1.10');
  const p = m.slice(1).map(Number);
  if (p.some((x) => x > 255)) throw new Error('Each octet must be 0-255');
  return toInt(p);
}

function privateRange(n) {
  const in8 = (a) => n >>> 24 === a;
  if (in8(10)) return 'Private (RFC 1918, 10.0.0.0/8)';
  if (n >>> 20 === (172 << 4 | 1)) return 'Private (RFC 1918, 172.16.0.0/12)';
  if (n >>> 16 === (192 << 8 | 168)) return 'Private (RFC 1918, 192.168.0.0/16)';
  if (in8(127)) return 'Loopback (127.0.0.0/8)';
  if (n >>> 16 === (169 << 8 | 254)) return 'Link-local (169.254.0.0/16)';
  return 'Public or special-use';
}

/** @param {string} input "a.b.c.d/len" */
export function calc(input) {
  const [ipPart, lenPart] = input.trim().split('/');
  if (lenPart === undefined || !/^\d{1,2}$/.test(lenPart)) throw new Error('Use CIDR notation like 192.168.1.10/24');
  const len = Number(lenPart);
  if (len > 32) throw new Error('Prefix length must be 0-32');
  const ip = parseIPv4(ipPart);
  const mask = len === 0 ? 0 : (0xffffffff << (32 - len)) >>> 0;
  const network = (ip & mask) >>> 0;
  const broadcast = (network | (~mask >>> 0)) >>> 0;
  const total = 2 ** (32 - len);
  let first, last, hosts;
  if (len === 32) { first = last = network; hosts = 1; }
  else if (len === 31) { first = network; last = broadcast; hosts = 2; } // point-to-point, RFC 3021
  else { first = network + 1; last = broadcast - 1; hosts = total - 2; }
  return {
    address: toIp(ip), prefix: len, netmask: toIp(mask), wildcard: toIp(~mask >>> 0),
    network: toIp(network), broadcast: len >= 31 ? 'n/a' : toIp(broadcast),
    firstHost: toIp(first), lastHost: toIp(last), usableHosts: hosts, totalAddresses: total,
    range: privateRange(ip),
  };
}
