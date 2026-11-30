// Nmap command explainer: explains each option and warns about scope and risky choices. Pure functions.
// It never runs anything. It only reads the command text.

const SIMPLE = {
  '-sS': 'TCP SYN scan ("half-open"). Fast and the default when run as root. Needs raw-socket privileges.',
  '-sT': 'TCP connect scan. Completes the full handshake, needs no special privileges, and is easier for the target to log.',
  '-sU': 'UDP scan. Much slower than TCP because closed ports are rate-limited and open ones are often silent.',
  '-sV': 'Service and version detection: probes open ports to identify the software and version.',
  '-sC': 'Run the default NSE scripts (safe, commonly useful checks).',
  '-sn': 'Ping scan only: discover live hosts, do not scan ports.',
  '-sL': 'List scan: only lists targets (and resolves names). Sends no packets to the targets.',
  '-O': 'OS detection from network fingerprints. Needs root, plus at least one open and one closed port to be reliable.',
  '-A': 'Aggressive: enables -sV, -sC, -O and traceroute together.',
  '-Pn': 'Skip host discovery and treat every target as up. Use when hosts ignore ping, but it is slower on dead addresses.',
  '-n': 'Never resolve DNS names. Faster and quieter.',
  '-F': 'Fast mode: scan the 100 most common ports instead of 1000.',
  '-v': 'More verbose output.', '-vv': 'Even more verbose output.',
  '-d': 'Debug output.',
  '--open': 'Show only ports that are open (or possibly open).',
  '--reason': 'Show why each port is in its state (for example syn-ack or reset).',
  '--packet-trace': 'Print every packet sent and received. Great for learning, noisy for real scans.',
  '--traceroute': 'Trace the network path to each host.',
  '--disable-arp-ping': 'Do not use ARP for local host discovery, so firewall behaviour toward ICMP and TCP probes becomes visible.',
  '-6': 'Scan IPv6 targets.',
  '-PE': 'Host discovery with ICMP echo requests (ping).', '-PP': 'Host discovery with ICMP timestamp requests.',
  '-PR': 'Host discovery with ARP (local network only).',
};
const WITH_VALUE = [
  [/^-p(.*)$/, '-p', (v) => (v === '-' ? 'Scan all 65535 ports.' : `Scan only ports ${v}.`)],
  [/^--top-ports(?:=(.*))?$/, '--top-ports', (v) => `Scan the ${v} most common ports.`],
  [/^-o([NXGA])(?:(.*))?$/, '-o', null],
  [/^-iL(?:(.*))?$/, '-iL', () => 'Read the target list from a file.'],
  [/^--exclude(?:=(.*))?$/, '--exclude', (v) => `Never scan: ${v}.`],
  [/^--excludefile(?:=(.*))?$/, '--excludefile', (v) => `Never scan the addresses listed in ${v}.`],
  [/^--script(?:=(.*))?$/, '--script', (v) => `Run NSE scripts or categories: ${v}.`],
  [/^--max-rate(?:=(.*))?$/, '--max-rate', (v) => `Send at most ${v} packets per second.`],
  [/^--min-rate(?:=(.*))?$/, '--min-rate', (v) => `Send at least ${v} packets per second (can overload fragile networks).`],
  [/^--host-timeout(?:=(.*))?$/, '--host-timeout', (v) => `Give up on a host after ${v}.`],
  [/^--version-intensity(?:=(.*))?$/, '--version-intensity', (v) => `Version-detection thoroughness from 0 (light) to 9 (all probes): ${v}.`],
];
const OUTPUT = { N: 'normal text', X: 'XML (best for parsing)', G: 'grepable', A: 'all three formats (.nmap, .xml, .gnmap)' };
const TIMING = ['paranoid (very slow, IDS evasion)', 'sneaky (very slow)', 'polite (slows down to use less bandwidth)',
  'normal (default)', 'aggressive (fast; fine on reliable networks)', 'insane (very fast; can overwhelm networks and miss results)'];
const TAKES_NEXT = new Set(['-p', '--top-ports', '-oN', '-oX', '-oG', '-oA', '-iL', '--exclude', '--excludefile', '--script', '--max-rate',
  '--min-rate', '--host-timeout', '--version-intensity']);

function classifyTarget(t) {
  const m = /^(\d+)\.(\d+)\.(\d+)\.(\d+)(?:\/(\d+))?$/.exec(t);
  if (m) {
    const [a, b] = [Number(m[1]), Number(m[2])];
    const lab = a === 10 || a === 127 || (a === 172 && b >= 16 && b <= 31) || (a === 192 && b === 168);
    const prefix = m[5] === undefined ? 32 : Number(m[5]);
    const big = prefix < 20 ? ` This covers ${2 ** (32 - prefix)} addresses, so confirm it is in scope and expect a long run.` : '';
    return lab ? { verdict: 'private', reason: `Private or loopback address (lab-safe).${big}` }
               : { verdict: 'public', reason: `Public address. Scan only with written authorization.${big}` };
  }
  if (/\.test$|\.local$|^localhost$/i.test(t)) return { verdict: 'private', reason: 'Reserved or local name (lab-safe).' };
  if (/^[\w.-]+$/.test(t)) return { verdict: 'unknown', reason: 'Hostname. Make sure its address is in your authorized scope.' };
  return { verdict: 'unknown', reason: 'Could not classify this target.' };
}

export function explain(command) {
  const tokens = command.trim().split(/\s+/).filter(Boolean);
  while (tokens[0] === 'sudo') tokens.shift();
  if (tokens[0] === 'nmap') tokens.shift();
  const items = [], targets = [], warnings = [];
  const warn = (w) => { if (!warnings.includes(w)) warnings.push(w); };
  let hasHostFile = false;

  for (let i = 0; i < tokens.length; i++) {
    const t = tokens[i];
    if (!t.startsWith('-')) { targets.push({ target: t, ...classifyTarget(t) }); continue; }
    if (SIMPLE[t]) { items.push({ token: t, meaning: SIMPLE[t] }); continue; }
    const timing = /^-T([0-5])$/.exec(t);
    if (timing) { items.push({ token: t, meaning: `Timing template ${timing[1]}: ${TIMING[+timing[1]]}.` }); if (timing[1] === '5') warn('-T5 can overwhelm networks and miss open ports. Avoid it outside a lab.'); continue; }
    const probe = /^-P([SAU])(.*)$/.exec(t);
    if (probe) { items.push({ token: t, meaning: `Host discovery with TCP ${probe[1] === 'S' ? 'SYN' : probe[1] === 'A' ? 'ACK' : 'UDP'} probes${probe[2] ? ` to ports ${probe[2]}` : ''}.` }); continue; }
    let handled = false;
    for (const [re, base, fn] of WITH_VALUE) {
      const m = re.exec(t);
      if (!m) continue;
      handled = true;
      const attached = base === '-o' ? m[2] : m[1];
      let value = attached;
      const key = base === '-o' ? `-o${m[1]}` : base;
      if (!value && TAKES_NEXT.has(key)) value = tokens[++i] ?? '';
      if (base === '-o') items.push({ token: `${key} ${value}`.trim(), meaning: `Save results as ${OUTPUT[m[1]]}${value ? ` with base name "${value}"` : ''}.` });
      else items.push({ token: `${t}${attached ? '' : ' ' + value}`.trim(), meaning: fn(value) });
      if (base === '-p' && value === '-') warn('-p- scans all 65535 ports. Slower, but it finds services on unusual ports.');
      if (base === '--script' && /(^|[,\s])(vuln|exploit|brute|dos|intrusive|fuzzer)/i.test(value)) warn(`--script ${value} includes intrusive categories that can crash services or lock accounts. Needs explicit authorization.`);
      if (base === '-iL') hasHostFile = true;
      if (base === '--max-rate' && Number(value) > 1000) warn(`--max-rate ${value} is a high packet rate. Check it is acceptable for this network.`);
      break;
    }
    if (!handled) items.push({ token: t, meaning: 'Not recognised by this explainer. Check `nmap --help` or the manual.' });
  }
  if (items.some((x) => x.token === '-A')) warn('-A is noisy (version detection, scripts, OS detection, traceroute). Check the rules of engagement first.');
  if (items.some((x) => x.token === '-sU')) warn('UDP scans are slow. Limit ports, for example --top-ports 20, or scan specific ports with -p.');
  if (targets.some((x) => x.verdict === 'public')) warn('A target is a public address. Scan only systems you own or are explicitly authorized in writing to test.');
  if (!targets.length && !hasHostFile) warn('No target given. Nmap needs at least one host, range, or -iL file.');
  return { items, targets, warnings };
}
