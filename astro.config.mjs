import { defineConfig } from 'astro/config';
import starlight from '@astrojs/starlight';
import { readFileSync, readdirSync, existsSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import matter from 'gray-matter';
import { unified } from '@astrojs/markdown-remark';
import remarkBaseLinks from './plugins/remark-base-links.mjs';

// Deployment settings come from the environment so the same code works on
// GitHub Pages (project site), a user site, Netlify, or Cloudflare Pages.
//   SITE_URL  e.g. https://alice.github.io   (or https://pentest.example.com)
//   BASE_PATH e.g. /pentesting-bible         (use "/" for user sites/custom domains)
const site = process.env.SITE_URL || 'https://YOUR-USER.github.io';
const rawBase = process.env.BASE_PATH ?? '/pentesting-bible';
const base = rawBase === '/' ? '/' : '/' + rawBase.replace(/^\/+|\/+$/g, '');
const repo = process.env.GITHUB_REPOSITORY || 'YOUR-USER/pentesting-bible';

const progressJs = readFileSync(new URL('./src/scripts/progress.js', import.meta.url), 'utf8')
  .replaceAll('__BASE__', base === '/' ? '' : base);

// One collapsible sidebar group per folder in src/content/docs/chapters, labelled by `chapterTitle` in its index.mdx.
const chaptersDir = fileURLToPath(new URL('./src/content/docs/chapters/', import.meta.url));
const chapterGroups = existsSync(chaptersDir)
  ? readdirSync(chaptersDir, { withFileTypes: true })
      .filter((d) => d.isDirectory() && !d.name.startsWith('_'))
      .map((d) => d.name).sort()
      .map((name) => {
        const idx = `${chaptersDir}${name}/index.mdx`;
        const label = existsSync(idx) ? matter(readFileSync(idx, 'utf8')).data.chapterTitle : undefined;
        return { label: label ?? name, collapsed: true, items: [{ autogenerate: { directory: `chapters/${name}` } }] };
      })
  : [];

export default defineConfig({
  site,
  base,
  trailingSlash: 'always',
  // Mermaid is a large chunk, but it is lazy-loaded only on pages that contain a diagram.
  vite: { build: { chunkSizeWarningLimit: 4000 } },
  markdown: { processor: unified({ remarkPlugins: [[remarkBaseLinks, { base }]] }) },
  integrations: [
    starlight({
      title: 'The Pentesting Bible',
      description:
        'A free, open-source penetration testing course from beginner to advanced, with hands-on labs in isolated environments.',
      favicon: '/favicon.svg',
      social: [{ icon: 'github', label: 'GitHub', href: `https://github.com/${repo}` }],
      editLink: { baseUrl: `https://github.com/${repo}/edit/main/` },
      lastUpdated: true,
      customCss: ['./src/styles/custom.css'],
      components: { Banner: './src/components/overrides/Banner.astro' },
      head: [{ tag: 'script', content: progressJs }],
      sidebar: [
        { label: 'Start here', items: ['start-here/disclaimer', 'start-here/how-to-use', 'start-here/lab-setup'] },
        { label: 'Course', items: [{ label: 'Curriculum and status', slug: 'chapters' }, ...chapterGroups] },
        { label: 'Tools Hub', items: [{ autogenerate: { directory: 'tools-hub' } }] },
        { label: 'Reference', items: ['reference/sources'] },
        { label: 'Contribute', items: ['contributing/chapter-template'] },
      ],
    }),
  ],
});
