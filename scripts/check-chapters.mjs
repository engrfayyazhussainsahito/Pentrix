// Enforces the chapter contract: every theory page maps to labs that exist, every lab follows
// the template, and each chapter has objectives, tools, a quiz and further reading.
import { readdirSync, readFileSync, existsSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import matter from 'gray-matter';

const ROOT = fileURLToPath(new URL('../src/content/docs/chapters/', import.meta.url));
const MIN_LABS = Number(process.env.MIN_LABS ?? 7);
const LAB_HEADINGS = ['Setup', 'Objective', 'Walkthrough', 'Hints', 'Solution', 'Defensive takeaways'];
const errors = [];
const err = (dir, msg) => errors.push(`${dir}: ${msg}`);

if (!existsSync(ROOT)) process.exit(0);
const chapters = readdirSync(ROOT, { withFileTypes: true }).filter((d) => d.isDirectory());

for (const c of chapters) {
  const dir = join(ROOT, c.name);
  const files = readdirSync(dir).filter((f) => /\.mdx?$/.test(f) && !f.startsWith('_'));
  const slug = (f) => f.replace(/\.mdx?$/, '');
  const load = (f) => matter(readFileSync(join(dir, f), 'utf8'));
  const labs = files.filter((f) => /^lab-\d+/.test(f));
  const theory = files.filter((f) => /^theory-/.test(f));

  for (const req of ['index', 'quiz', 'further-reading']) {
    if (!files.some((f) => slug(f) === req)) err(c.name, `missing ${req}.mdx`);
  }
  if (labs.length < MIN_LABS) err(c.name, `needs at least ${MIN_LABS} labs, found ${labs.length}`);
  if (theory.length === 0) err(c.name, 'needs at least one theory page');

  if (files.includes('index.mdx')) {
    const body = load('index.mdx').content;
    for (const h of ['Learning objectives', 'Prerequisites']) {
      if (!new RegExp(`^##\\s+${h}`, 'm').test(body)) err(`${c.name}/index`, `missing "## ${h}"`);
    }
    if (!body.includes('<ToolsUsed')) err(`${c.name}/index`, 'missing <ToolsUsed /> (link tools to the Tools Hub)');
  }
  if (files.includes('quiz.mdx') && !load('quiz.mdx').content.includes('<Quiz')) err(`${c.name}/quiz`, 'missing <Quiz />');

  const labIds = new Set(labs.map(slug));
  const referenced = new Set();
  for (const t of theory) {
    const fm = load(t).data;
    if (!Array.isArray(fm.labs) || fm.labs.length === 0) err(`${c.name}/${slug(t)}`, 'theory page must list matching labs in frontmatter "labs"');
    for (const id of fm.labs ?? []) {
      if (!labIds.has(id)) err(`${c.name}/${slug(t)}`, `references unknown lab "${id}"`);
      referenced.add(id);
    }
  }
  for (const l of labs) {
    const { data, content } = load(l);
    const where = `${c.name}/${slug(l)}`;
    if (data.kind !== 'lab') err(where, 'frontmatter kind must be "lab"');
    for (const h of LAB_HEADINGS) if (!new RegExp(`^##\\s+${h}\\b`, 'm').test(content)) err(where, `missing "## ${h}"`);
    for (const tag of ['<LabMeta', '<LabScope', '<Solution', '<Defensive']) if (!content.includes(tag)) err(where, `missing ${tag}`);
    if (!referenced.has(slug(l))) err(where, 'not referenced by any theory page (every lab must practise a concept)');
  }
}

if (errors.length) {
  console.error(`Chapter check failed (${errors.length}):\n - ` + errors.join('\n - '));
  process.exit(1);
}
console.log(`Chapter check passed (${chapters.length} chapter folder(s)).`);
