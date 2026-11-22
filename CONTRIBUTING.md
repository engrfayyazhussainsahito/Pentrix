# Contributing

Thank you for helping. Read `src/content/docs/contributing/chapter-template.mdx` first.

## Ground rules

- **Legal targets only.** Labs use local containers or platforms that invite testing.
- **No weaponized malware, no real credentials or victim data, no payload generators for real-world use.**
- **Cite real sources.** Add anything you rely on to `src/content/docs/reference/sources.md` only after reading it.
- **Pin versions.** Pin container image tags and npm dependencies; bind lab ports to `127.0.0.1`.
- **Every theory page needs a lab.** `npm run check` enforces this.

## Workflow

1. Fork and branch.
2. `npm install`, then `npm run new-chapter -- <folder> <number> "<Title>"` for a new chapter.
3. Run `npm run check`, `npm test`, and `npm run build` before opening a PR.
4. Mark lab status honestly in `ROADMAP.md` (untested labs say so).

Content is CC BY-SA 4.0 and code is MIT. By contributing you agree to those licenses.
