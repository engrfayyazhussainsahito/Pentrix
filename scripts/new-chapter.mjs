// Usage: npm run new-chapter -- 02-recon-osint 2 "Recon and OSINT"
import { cpSync, readdirSync, readFileSync, writeFileSync, existsSync, statSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';

const [dir, num, ...title] = process.argv.slice(2);
if (!dir || !num || !title.length) {
  console.error('Usage: npm run new-chapter -- <folder> <number> "<Title>"   e.g. 02-recon-osint 2 "Recon and OSINT"');
  process.exit(1);
}
const root = fileURLToPath(new URL('..', import.meta.url));
const dest = join(root, 'src/content/docs/chapters', dir);
if (existsSync(dest)) { console.error(`${dest} already exists`); process.exit(1); }
cpSync(join(root, 'templates/chapter'), dest, { recursive: true });
for (const f of readdirSync(dest)) {
  const p = join(dest, f);
  if (!statSync(p).isFile()) continue;
  writeFileSync(p, readFileSync(p, 'utf8').replaceAll('{{CHAPTER}}', dir).replaceAll('{{NUM}}', num).replaceAll('{{TITLE}}', title.join(' ')));
}
console.log(`Created src/content/docs/chapters/${dir}. Next: create labs/${dir}/ with docker-compose files, then run "npm run check".`);
