# Scripts

Last updated: 2026-12-26

## What this is

The build and check commands for the library. People run them through `npm run`, and GitHub runs the checks on every pull
request and every push to `main` ([ci.yml](../.github/workflows/ci.yml)).

## Build

| Command | Script | Reads | Writes |
| --- | --- | --- | --- |
| `npm run build:registry` | `build-registry.mjs` | `registry.json` and the source | `public/r/<name>.json`, the files the shadcn CLI installs |
| `npm run build:package` | `build-package.mjs` | components, `lib/`, `packaging/` | `dist/package`, ready for npm |
| `npm run build:inventory` | `build-inventory.mjs` | components and `registry.json` | `docs/inventory.md` and `stories/inventory.json` |
| `npm run build:stories` | `build-stories.mjs`, after the inventory | the demos in `site/demos/` | `stories/*.stories.tsx` for Storybook |

`registry-install.mjs` is not a command. It holds the rules for where each file lands in an app and how its imports change;
the registry build and the registry check share it.

## Check

| Command | Script | Fails when | On GitHub |
| --- | --- | --- | --- |
| `npm run check:registry` | `check-registry.mjs` | `public/r/` does not match the source, a listed file is missing, or two items export the same name | yes |
| `npm run check:tokens` | `packaging/check.mjs` | a CSS file uses a raw value where a token exists | yes |
| `npm run check:experimental` | `check-experimental.mjs` | an experimental component breaks the consistency rules | yes |
| `npm test` | `build:package`, then `tests/*.test.mjs` | the npm package does not build, or a test on the built package fails | yes |
| `npm run check:component -- <name>` | `check-component.mjs` | one component breaks them; use it while building | no |

`npm run check` runs the type check, lint, `check:registry` and `check:tokens`.

## Audits

`audit:focus` (focus rings that get cut off), `audit:centring` (words and icons off the middle of a control) and `audit:props`
(controls on a docs page that change nothing) open the docs site in a browser and measure it. Start the site first:

```sh
npm run site:dev -- --port 3100
npm run audit:centring                  # every page
npm run audit:focus -- button dialog    # only these pages
```

## One-off tools

- `node scripts/tokenize-css.mjs [--dry] file.css` turns raw values into tokens. With no file it goes through every component
  and block, so try `--dry` first.
- `bash scripts/setup-github-flow.sh` creates the repository's labels. It needs an admin and is run once.

## Settings and data

| Setting | Used by | What it does |
| --- | --- | --- |
| `CHECK_BASE` | `check:experimental` | The commit to compare with, so a variant is judged on its own changes. GitHub sets it |
| `CHROME` | the audits | Path to an installed Chrome, instead of Playwright's own browser |
| `SCALE` | `audit:centring` | The screen scale to measure at |
| `AUDIT_OUT` | `audit:props` | Where to save the results |

Nothing is stored outside the repository folder.

## Things that surprise people

- **The audits expect port 3100, but `npm run site:dev` uses 3000.** Pass `--port 3100` as above, or give the audit the address.
- **`check:experimental` can fail on your computer and pass on GitHub.** Without a base it judges Button, Copy button and User
  menu in full, older code included. Compare the way GitHub does: `npm run check:experimental -- --base origin/main`.
- **The component checks rewrite `stories/reports/`.** Commit those files only when you changed that component.
