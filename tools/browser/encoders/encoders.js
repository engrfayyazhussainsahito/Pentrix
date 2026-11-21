// Pure encoding/decoding functions for the Encoders browser tool. No DOM, no network.
const enc = new TextEncoder();
const dec = new TextDecoder('utf-8', { fatal: true });

const bytesToB64 = (bytes) => btoa(Array.from(bytes, (b) => String.fromCharCode(b)).join(''));
const b64ToBytes = (s) => Uint8Array.from(atob(s), (c) => c.charCodeAt(0));
const HTML_ESC = { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' };

export const codecs = {
  base64: {
    label: 'Base64',
    encode: (t) => bytesToB64(enc.encode(t)),
    decode: (s) => dec.decode(b64ToBytes(s.replace(/\s+/g, ''))),
  },
  base64url: {
    label: 'Base64url',
    encode: (t) => bytesToB64(enc.encode(t)).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, ''),
    decode: (s) => {
      let x = s.trim().replace(/-/g, '+').replace(/_/g, '/');
      while (x.length % 4) x += '=';
      return dec.decode(b64ToBytes(x));
    },
  },
  url: { label: 'URL (percent-encoding)', encode: encodeURIComponent, decode: decodeURIComponent },
  hex: {
    label: 'Hex',
    encode: (t) => Array.from(enc.encode(t), (b) => b.toString(16).padStart(2, '0')).join(''),
    decode: (s) => {
      const h = s.replace(/\s+|0x/gi, '');
      if (!/^([0-9a-f]{2})*$/i.test(h)) throw new Error('Not valid hex (need an even number of 0-9, a-f).');
      return dec.decode(Uint8Array.from(h.match(/../g) ?? [], (x) => parseInt(x, 16)));
    },
  },
  html: {
    label: 'HTML entities',
    encode: (t) => t.replace(/[&<>"']/g, (c) => HTML_ESC[c]),
    decode: (s) =>
      s.replace(/&(amp|lt|gt|quot|#39|#x[0-9a-f]+|#\d+);/gi, (m, e) => {
        const named = { amp: '&', lt: '<', gt: '>', quot: '"', '#39': "'" };
        if (e in named) return named[e];
        const code = e[1].toLowerCase() === 'x' ? parseInt(e.slice(2), 16) : parseInt(e.slice(1), 10);
        return String.fromCodePoint(code);
      }),
  },
};

/** @param {keyof typeof codecs} name @param {'encode'|'decode'} mode @param {string} text */
export function run(name, mode, text) {
  const c = codecs[name];
  if (!c) throw new Error(`Unknown codec: ${name}`);
  try {
    return c[mode](text);
  } catch (e) {
    if (mode === 'decode' && !String(e.message).startsWith('Not valid')) {
      throw new Error(`Could not decode as ${c.label}: input is not valid ${c.label}.`);
    }
    throw new Error(String(e.message));
  }
}
