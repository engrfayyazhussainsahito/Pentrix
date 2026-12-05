// Password strength estimator. A simplified, from-scratch heuristic (not a zxcvbn clone):
// pool-size-based entropy, minus penalties for common passwords and predictable patterns.
// Pure functions, no network calls, nothing is ever sent anywhere.
import { COMMON_PASSWORDS } from './common-passwords.js';

const SEQUENCES = [
  'abcdefghijklmnopqrstuvwxyz', '0123456789', 'qwertyuiop', 'asdfghjkl', 'zxcvbnm',
];

function poolSize(pw) {
  let pool = 0;
  if (/[a-z]/.test(pw)) pool += 26;
  if (/[A-Z]/.test(pw)) pool += 26;
  if (/[0-9]/.test(pw)) pool += 10;
  if (/[^a-zA-Z0-9]/.test(pw)) pool += 33; // common symbols on a standard keyboard
  return pool;
}

/** Longest run (forward or backward) found in `pw` that matches a slice of a known sequence. */
function longestSequenceRun(pw) {
  const low = pw.toLowerCase();
  let best = 0;
  for (const seq of SEQUENCES) {
    for (const s of [seq, [...seq].reverse().join('')]) {
      for (let i = 0; i < low.length; i++) {
        let j = 0;
        while (j < 10 && i + j < low.length && s.includes(low[i + j]) && (j === 0 || s.indexOf(low[i + j]) === s.indexOf(low[i + j - 1]) + 1)) j++;
        best = Math.max(best, j);
      }
    }
  }
  return best;
}

/** Longest run of one character repeated, e.g. "aaaa" -> 4. */
function longestRepeatRun(pw) {
  let best = 1, cur = 1;
  for (let i = 1; i < pw.length; i++) {
    cur = pw[i] === pw[i - 1] ? cur + 1 : 1;
    best = Math.max(best, cur);
  }
  return pw.length ? best : 0;
}

const LEVELS = ['Very weak', 'Weak', 'Fair', 'Strong', 'Very strong'];

/**
 * @param {string} pw
 * @returns {{score:0|1|2|3|4, label:string, bits:number, feedback:string[]}}
 */
export function checkStrength(pw) {
  const feedback = [];
  if (!pw) return { score: 0, label: LEVELS[0], bits: 0, feedback: ['Enter a password.'] };

  if (COMMON_PASSWORDS.has(pw.toLowerCase())) {
    return { score: 0, label: LEVELS[0], bits: 0, feedback: ['This is one of the most common passwords in use. It would be guessed in the first few attempts.'] };
  }

  const pool = poolSize(pw) || 1;
  let bits = pw.length * Math.log2(pool);

  const seqRun = longestSequenceRun(pw);
  if (seqRun >= 4) { bits -= (seqRun - 3) * 4; feedback.push('Contains a predictable sequence (like "abcd" or "1234").'); }

  const repRun = longestRepeatRun(pw);
  if (repRun >= 3) { bits -= (repRun - 2) * 4; feedback.push('Contains a repeated character run (like "aaa").'); }

  if (pw.length < 8) feedback.push('Shorter than 8 characters: easy to brute-force outright.');
  if (!/[A-Z]/.test(pw) || !/[a-z]/.test(pw)) feedback.push('Mixing uppercase and lowercase increases the character pool.');
  if (!/[0-9]/.test(pw)) feedback.push('Adding digits increases the character pool.');
  if (!/[^a-zA-Z0-9]/.test(pw)) feedback.push('Adding symbols increases the character pool.');

  bits = Math.max(0, bits);
  const score = bits < 28 ? 0 : bits < 36 ? 1 : bits < 60 ? 2 : bits < 80 ? 3 : 4;
  if (score >= 3 && feedback.length === 0) feedback.push('No obvious weaknesses found by this check.');
  return { score, label: LEVELS[score], bits: Math.round(bits * 10) / 10, feedback };
}
