// HTTP response header analyzer. Pure function: paste raw headers (for example from `curl -I`), get findings.
/** @typedef {{level:'pass'|'warn'|'fail'|'info', title:string, detail:string}} Finding */

export function parseHeaders(raw) {
  const map = new Map();   // lowercase name -> array of values (headers can repeat, e.g. Set-Cookie)
  for (const line of raw.split(/\r?\n/)) {
    const m = /^([!#$%&'*+.^_`|~0-9A-Za-z-]+):\s*(.*)$/.exec(line.trim());
    if (!m) continue;                      // skips the status line and blanks
    const k = m[1].toLowerCase();
    map.set(k, [...(map.get(k) ?? []), m[2]]);
  }
  return map;
}

/** @returns {Finding[]} */
export function analyze(raw) {
  const h = parseHeaders(raw);
  const out = [];
  const add = (level, title, detail) => out.push({ level, title, detail });
  const first = (k) => h.get(k)?.[0];

  const hsts = first('strict-transport-security');
  if (!hsts) add('fail', 'Strict-Transport-Security missing', 'Without HSTS, browsers may be downgraded to HTTP. Only meaningful over HTTPS.');
  else {
    const age = Number(/max-age=(\d+)/i.exec(hsts)?.[1] ?? 0);
    if (age < 15552000) add('warn', 'HSTS max-age is short', `max-age=${age}. Aim for at least 6 months (15552000 seconds).`);
    else add('pass', 'HSTS present', hsts);
  }

  const csp = first('content-security-policy');
  if (!csp) add('fail', 'Content-Security-Policy missing', 'A CSP limits the damage of XSS by restricting where scripts and other content may load from.');
  else if (/'unsafe-inline'|'unsafe-eval'|(^|[\s;])(default-src|script-src)[^;]*\s\*(\s|;|$)/i.test(csp))
    add('warn', 'Content-Security-Policy is weak', 'It allows unsafe-inline, unsafe-eval, or a wildcard source in a script-related directive.');
  else add('pass', 'Content-Security-Policy present', csp);

  if (!/nosniff/i.test(first('x-content-type-options') ?? '')) add('fail', 'X-Content-Type-Options missing', 'Set to nosniff so browsers do not guess content types.');
  else add('pass', 'X-Content-Type-Options: nosniff', '');

  if (!first('x-frame-options') && !/frame-ancestors/i.test(csp ?? '')) add('fail', 'Clickjacking protection missing', 'Add X-Frame-Options or a CSP frame-ancestors directive.');
  else add('pass', 'Clickjacking protection present', '');

  if (!first('referrer-policy')) add('warn', 'Referrer-Policy missing', 'Controls how much URL information is sent to other sites.');
  else add('pass', 'Referrer-Policy present', first('referrer-policy'));

  if (!first('permissions-policy')) add('info', 'Permissions-Policy missing', 'Optional hardening for powerful browser features (camera, geolocation).');

  const server = first('server');
  if (server && /\d/.test(server)) add('warn', 'Server header reveals a version', server);
  else if (server) add('info', 'Server header present', server);
  for (const k of ['x-powered-by', 'x-aspnet-version', 'x-aspnetmvc-version']) if (first(k)) add('warn', `${k} reveals technology`, first(k));
  for (const k of h.keys()) if (/debug|build|version/.test(k) && !['x-aspnet-version', 'x-aspnetmvc-version'].includes(k)) add('warn', `${k} may leak internal details`, first(k));

  for (const c of h.get('set-cookie') ?? []) {
    const name = c.split('=')[0];
    const missing = [!/;\s*secure/i.test(c) && 'Secure', !/;\s*httponly/i.test(c) && 'HttpOnly', !/;\s*samesite=/i.test(c) && 'SameSite'].filter(Boolean);
    if (missing.length) add('warn', `Cookie "${name}" missing ${missing.join(', ')}`, c);
    else add('pass', `Cookie "${name}" has Secure, HttpOnly, SameSite`, '');
  }
  return out;
}
