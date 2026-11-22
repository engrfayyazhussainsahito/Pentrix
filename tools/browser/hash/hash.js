// Hash generator and hash-format identifier. Pure JS, no network. MD5 is implemented here because
// the Web Crypto API deliberately omits it; it is included for learning and legacy-format work only.
const enc = new TextEncoder();

function md5(bytes) {
  const K = Array.from({ length: 64 }, (_, i) => Math.floor(Math.abs(Math.sin(i + 1)) * 2 ** 32) >>> 0);
  const S = [7, 12, 17, 22, 5, 9, 14, 20, 4, 11, 16, 23, 6, 10, 15, 21];
  const len = bytes.length, padded = new Uint8Array(((len + 8) >> 6 << 6) + 64);
  padded.set(bytes); padded[len] = 0x80;
  const dv = new DataView(padded.buffer);
  dv.setUint32(padded.length - 8, (len * 8) >>> 0, true);
  dv.setUint32(padded.length - 4, Math.floor(len / 2 ** 29), true);
  let a0 = 0x67452301, b0 = 0xefcdab89, c0 = 0x98badcfe, d0 = 0x10325476;
  const rotl = (x, c) => ((x << c) | (x >>> (32 - c))) >>> 0;
  for (let off = 0; off < padded.length; off += 64) {
    const M = Array.from({ length: 16 }, (_, i) => dv.getUint32(off + i * 4, true));
    let A = a0, B = b0, C = c0, D = d0;
    for (let i = 0; i < 64; i++) {
      let F, g;
      if (i < 16) { F = (B & C) | (~B & D); g = i; }
      else if (i < 32) { F = (D & B) | (~D & C); g = (5 * i + 1) % 16; }
      else if (i < 48) { F = B ^ C ^ D; g = (3 * i + 5) % 16; }
      else { F = C ^ (B | ~D); g = (7 * i) % 16; }
      F = (F + A + K[i] + M[g]) >>> 0;
      A = D; D = C; C = B;
      B = (B + rotl(F, S[(i >> 4) * 4 + (i % 4)])) >>> 0;
    }
    a0 = (a0 + A) >>> 0; b0 = (b0 + B) >>> 0; c0 = (c0 + C) >>> 0; d0 = (d0 + D) >>> 0;
  }
  const out = new DataView(new ArrayBuffer(16));
  [a0, b0, c0, d0].forEach((v, i) => out.setUint32(i * 4, v, true));
  return new Uint8Array(out.buffer);
}

const hex = (u8) => Array.from(u8, (b) => b.toString(16).padStart(2, '0')).join('');
export const ALGORITHMS = ['MD5', 'SHA-1', 'SHA-256', 'SHA-384', 'SHA-512'];

/** @param {string} algo one of ALGORITHMS @param {string} text */
export async function digest(algo, text) {
  const bytes = enc.encode(text);
  if (algo === 'MD5') return hex(md5(bytes));
  if (!ALGORITHMS.includes(algo)) throw new Error(`Unsupported algorithm: ${algo}`);
  return hex(new Uint8Array(await globalThis.crypto.subtle.digest(algo, bytes)));
}

const BY_LENGTH = {
  32: ['MD5', 'NTLM', 'MD4'],
  40: ['SHA-1', 'RIPEMD-160'],
  56: ['SHA-224', 'SHA3-224'],
  64: ['SHA-256', 'SHA3-256', 'BLAKE2s-256'],
  96: ['SHA-384', 'SHA3-384'],
  128: ['SHA-512', 'SHA3-512', 'Whirlpool'],
};
const PREFIXES = [
  [/^\$2[abxy]\$\d{2}\$[./A-Za-z0-9]{53}$/, 'bcrypt'],
  [/^\$argon2(id|i|d)\$/, 'Argon2'],
  [/^\$y\$/, 'yescrypt'],
  [/^\$6\$/, 'SHA-512 crypt (Linux)'],
  [/^\$5\$/, 'SHA-256 crypt (Linux)'],
  [/^\$1\$/, 'MD5 crypt (legacy Linux)'],
  [/^\$apr1\$/, 'Apache MD5 (apr1)'],
];

/** Returns candidate hash types. This is a guess from format and length, never proof. */
export function identify(input) {
  const s = input.trim();
  if (!s) return [];
  for (const [re, name] of PREFIXES) if (re.test(s)) return [name];
  if (/^[0-9a-f]+$/i.test(s) && BY_LENGTH[s.length]) return BY_LENGTH[s.length];
  return [];
}
