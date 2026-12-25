# Components, blocks and tokens

Last updated: 2026-12-26

## What this is

The source of Silicon UI. Everything people install comes from here and from the shared helpers in [`lib/`](../lib).

| Folder or file | What it holds | How apps get it |
| --- | --- | --- |
| `components/<name>/` | One component: `<name>.tsx` and `<name>.module.css` | npm package, or the shadcn CLI |
| `blocks/<name>/` | A larger section, such as a pricing table, built from the components | shadcn CLI, copied into the app |
| `foundation.css` | The design tokens: colour, space, radius, type and motion, light and dark | `silicon-ui/styles.css` in the package |
| `motion-tokens.ts` | The same motion values for TypeScript. `lib/motion-tokens.ts` re-exports them | with the components that use them |

[`registry.json`](../registry.json) at the repository root lists every item: its title, category, status (`stable` or
`experimental`), npm dependencies, and each file it needs.

## How it works

1. A component imports helpers as `@/lib/…` and other components as `@/registry/components/…`.
2. `npm run build:registry` reads `registry.json` and writes one ready-to-install file per item to `public/r/<name>.json`,
   with the source inside and its imports made relative. The docs site serves these at `/r/<name>.json`.
3. `npm run build:package` compiles `components/` and `lib/` for npm. See [`packaging/DEVELOPING.md`](../packaging/DEVELOPING.md).

Styles are CSS modules that use tokens (`var(--space-related)`), never raw values. Movement uses `motionTokens`, and every
animation respects reduced motion.

## Run and test

```sh
npm install
npm run site:dev         # every component live, at http://localhost:3000
npm run build:registry   # after any change here, in lib/ or in registry.json
npm run check            # types, lint, registry and tokens
npm run check:component -- <name>   # the full check for a new component or variant
```

To add or change one, follow [new-components.md](../docs/new-components.md) and [contributing.md](../docs/contributing.md).

## Settings and data

None. Components read no environment variables, call no server and store nothing. Theme, accent, corners and density are
attributes on `<html>` (`data-theme`, `data-accent`, `data-corners`, `data-density`).

## Things that surprise people

- **`public/r/` is committed.** Run `npm run build:registry` and commit the result, or `check:registry` fails.
- **A new helper import needs a line in `registry.json`.** Every item lists all its files, so a component that starts using
  something from `lib/` must list that file too.
- **Only component folders belong in `components/`.** The package build reads every entry there as a component, so a loose
  file, a README included, breaks it. That is why this README sits one level up.
- **Four items count as blocks but live in `components/`:** Command palette, File upload, Notification center and OTP input.
  They ship in the npm package; the blocks in `blocks/` do not.
- **Don't build a shared `layoutId` or `LayoutGroup` id from `useId`.** motion never forgets an id, so every closed copy can stay in
  memory. Use `useLayoutScope` from `lib/layout-scope.ts`, as Tabs and Segmented control do.
