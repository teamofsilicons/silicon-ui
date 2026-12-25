# Docs site

Last updated: 2026-12-26

Live previews and docs for every component and block in this registry. A Next.js app, exported as static HTML.

```bash
npm install
npm run site:dev     # http://localhost:3000
npm run site:build   # static site in site/out, plus the registry JSON at /r/<item>.json
```

## How it works

- `scripts/extract.mjs` builds `generated/catalog.json` before every dev and build run. It takes the sidebar groups
  from the README tables, the item metadata from `registry.json`, and each component's props (types, defaults,
  JSDoc) from its TypeScript source. The API tables, controls and usage snippets all come from this file, so they
  stay in sync with the code.
- `demos/<item>.tsx` holds the demo data for each item. See `demos/README.md`.
- `/check` renders every demo on one page and lists any that throw. It isn't linked from the site.
- The site's styling is built on `registry/foundation.css`, so a token change restyles the components and the docs together.
- `app/[slug]/page.tsx` makes one page per item at build time. `app/foundation/page.tsx` shows the design tokens, read from
  `registry/foundation.css`.
- `scripts/postbuild.mjs` adds what Next.js does not make: the registry at `/r/<item>.json`, a Markdown page per item at
  `/<item>.md`, and `/llms.txt` for AI tools.

## Deploying

Every merge to `main` deploys to [ui.teamofsilicons.com](https://ui.teamofsilicons.com) through Vercel, usually within a few
minutes. `vercel.json` at the repository root holds the build command, the output folder and the headers. The npm package is
separate and published by hand.

## Settings and data

There are no environment variables, no server and no database: the result is static files. A visitor's theme, accent and corner
choices are kept in their own browser, under `site-appearance` in local storage (`lib/appearance.ts`). Demo photos and logos are
in `public/media` and `public/block-logos`.

## Things that surprise people

- **The sidebar comes from the tables in the root `README.md`.** An item missing from those tables shows up under "Other".
- **`generated/` and `out/` are not committed.** If a new prop doesn't show, run `npm run site:extract` again.
- **A merge that only changes text still redeploys the site**, and with it the registry that the shadcn CLI installs from.
