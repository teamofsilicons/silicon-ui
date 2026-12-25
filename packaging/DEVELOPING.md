# How the npm package is made

Last updated: 2026-12-26

## What this is

The parts of `@teamofsilicons/silicon-ui` that are not components. `scripts/build-package.mjs` puts them together with the
compiled components.

| File | What it does |
| --- | --- |
| `package.json` | The published manifest: version, dependencies, and the import paths apps use (`exports`) |
| `README.md` | The package's page on npm. **It ships in the package**, so notes for people working on it go in this file instead |
| `eslint.js` | The ESLint rules apps add, from `@teamofsilicons/silicon-ui/eslint` |
| `check.mjs` | The `silicon-ui-check` command, which fails raw values in an app's CSS |

## How it works

`npm run build:package` clears `dist/` and then:

1. Copies `registry/components/`, `lib/` and `registry/motion-tokens.ts` to a staging folder.
2. Rewrites `@/…` imports to relative paths ending in `.js`.
3. Compiles with TypeScript, keeping `"use client"` at the top of each file.
4. Puts each CSS module next to its component, and `registry/foundation.css` in as `styles.css`.
5. Writes `components.json`, the catalog of every component, its import path and its status. The ESLint rules read it to know
   what is experimental.
6. Adds the four files above and the licence. The result is `dist/package`.

Blocks are not in the package. Apps copy those with the shadcn CLI.

## Run and test

```sh
npm run build:package
cd dist/package && npm pack --dry-run   # lists what would be published
npm run check:tokens                    # from the repository root: runs check.mjs on this library
```

Publishing is done by hand, with a passkey: [releasing.md](../docs/releasing.md). Setting the checks up in an app:
[guardrails.md](../docs/guardrails.md).

## Settings and data

There are no environment variables. An app can set which CSS files `silicon-ui-check` reads, and where its baseline is, under
`siliconUi` in its own `package.json`. The baseline is a JSON file in the app that lists old raw values it still tolerates.

## Things that surprise people

- **Merging to `main` does not publish to npm.** It only updates the docs site and the shadcn registry.
- **The version here is the real one.** The root `package.json` stays at `0.0.0` and is never published.
- **Any change to `README.md`, `eslint.js` or `check.mjs` changes the package**, even with no component touched. The same
  source gives the same package: two builds of 0.10.0 were identical, byte for byte.
- **A published version can't be replaced.** Fix a bad release with a new version number.
