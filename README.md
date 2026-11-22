# The Pentesting Bible

A free, open-source penetration testing course from beginner to advanced. Static site (Astro Starlight) deployed to GitHub Pages. Heavy labs run locally in Docker.

> **Legal:** practise only on systems you own or have written permission to test. See `src/content/docs/start-here/disclaimer.md`.

## Run locally

```bash
npm install
npm run dev        # http://localhost:4321/pentesting-bible/
npm run check      # validates chapter structure (theory -> lab mapping)
npm test           # unit tests for browser tools
npm run build      # outputs ./dist
```

## Deploy to GitHub Pages

1. Push this repo to GitHub (any name).
2. **Settings > Pages > Build and deployment > Source: GitHub Actions.**
3. Push to `main`. `.github/workflows/deploy.yml` builds and publishes.

The workflow sets the base path automatically: `/<repo>` for project sites, `/` for `<owner>.github.io` repos. For a custom domain, create a repository variable `CUSTOM_DOMAIN` (for example `pentest.example.com`) and add a `public/CNAME` file. Netlify and Cloudflare Pages: build command `npm run build`, output `dist`, env `BASE_PATH=/` and `SITE_URL=https://your-site`.

## Repo layout

| Path | Contents |
|---|---|
| `src/content/docs/` | Course content (Markdown/MDX). Starlight requires this location |
| `docs/` | Project documentation for maintainers (architecture, decisions) |
| `templates/` | Chapter skeleton used by `npm run new-chapter` |
| `labs/` | Docker Compose lab environments |
| `tools/` | Browser tool source and tool metadata |
| `assets/` | Shared images and diagram sources |
| `src/` | Site components, styles, progress script |
| `scripts/` | Chapter checker and chapter generator |

## Licenses

Code: MIT (`LICENSE`). Content: CC BY-SA 4.0 (`LICENSE-CONTENT.txt`).
