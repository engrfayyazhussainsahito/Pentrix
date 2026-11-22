# Architecture notes (for maintainers)

- **Site generator:** Astro Starlight. Course content must live in `src/content/docs/` because Starlight resolves sidebar groups, edit links, and last-updated dates relative to that folder (its source states the path is fixed). A custom `/docs` content root was tried and produced empty sidebar groups.
- **Base path:** `SITE_URL` and `BASE_PATH` environment variables (set by the deploy workflow). A remark plugin prefixes root-relative links in Markdown/MDX with the base path.
- **Progress:** `src/scripts/progress.js` is inlined into every page head. It stores state in `localStorage` under `pb:progress:v1`.
- **Chapter contract:** `scripts/check-chapters.mjs` runs in CI and fails the build if a theory page lacks matching labs, a lab misses a required section, or a chapter has fewer than 7 labs.
- **Browser tools:** pure modules in `tools/browser/<tool>/` with `node:test` tests; Astro wrappers in `src/components/tools/`.
