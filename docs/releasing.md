# Releasing

Silicon UI ships two ways from the same source:

- **The shadcn registry** at ui.teamofsilicons.com: rebuilt and redeployed on every merge to `main` (see the README's
  "How releases work"). Blocks are installed this way.
- **The npm package** `@teamofsilicons/silicon-ui`: versioned, published by hand with the steps below. Components
  are installed this way.

## Experimental components

Experimental components ship in every release, so they can be tried in a real app, but `components.json` marks them
and the ESLint guardrail rejects importing one unless the app opts in with `siliconUi({ allowExperimental: ["name"] })`.
Promoting one to stable is a pull request that sets `"status": "stable"` in `registry.json`, then a normal release.
See [new-components.md](new-components.md).

## Versioning

Semantic versioning, while below 1.0:

| Change | Bump |
| --- | --- |
| A fix, a new token with a default that changes nothing, a new component | patch or minor (`0.2.0` → `0.2.1` or `0.3.0`) |
| A removed or renamed component, prop or token; a default that changes how existing screens look | minor (`0.2.x` → `0.3.0`), with a changelog note on what to change |

Apps depend on `^0.x.y`, which accepts patches only below 1.0, so a minor release is a deliberate upgrade in each app.

## Steps

1. Set the version in `packaging/package.json`.
2. Add the changelog entry.
3. Build and look at what will be published:

   ```sh
   npm run check
   npm run build:package
   cd dist/package && npm pack --dry-run
   ```

4. Publish (a member of the `teamofsilicons` npm organization, with two-factor authentication on):

   ```sh
   cd dist/package && npm publish --access public
   ```

   npm opens the browser to confirm with your passkey. It ends with `+ @teamofsilicons/silicon-ui@<version>`.
5. Check it is live by downloading it, not by reading the version list:

   ```sh
   npm pack @teamofsilicons/silicon-ui@<version> --dry-run
   ```

   It lists the files and ends with `total files`. npm lists a new version (and moves `latest` to it) a few minutes
   before its tarball can be downloaded, and an install in that gap fails with a 404; pnpm then removes the version
   the app had. So wait for this to pass before telling anyone to upgrade.
6. Upgrade each app (`pnpm add @teamofsilicons/silicon-ui@^<version>`), run its checks, and look at its screens.

## Things that have tripped us up

| Problem | Cause | Fix |
| --- | --- | --- |
| `403 … Two-factor authentication … required to publish` | 2FA is off on the npm account | Turn it on at npmjs.com → Account → Two-Factor Authentication |
| No passkey prompt, still 403 | The terminal's npm login predates 2FA | `npm login --auth-type=web`, then publish again |
| `E404 … PUT https://registry.npmjs.org/@teamofsilicons%2fsilicon-ui - Not found` on publish | The npm login has expired (npm answers 404, not 401; `npm whoami` fails) | `npm login --auth-type=web`, then publish again |
| npm packs an older version than the release | The terminal is in another checkout's `dist/package` (each worktree has its own) | `cd` to this checkout's `dist/package` and check `grep '"version"' package.json` before publishing |
| `Package name too similar to existing package silicon.ui` | npm blocks lookalike unscoped names | The package is scoped: `@teamofsilicons/silicon-ui` |
| `npm view` shows only `0.0.0-stage` right after publishing | A placeholder npm creates while it processes the upload | Wait a minute and check again |
| An app cannot resolve a new export | The app still has the previous version | Upgrade the app; `npm pack @teamofsilicons/silicon-ui@<version> --dry-run` to confirm what is live |
| An app's install of a new version fails with 404 and the package is gone from `node_modules` | The install ran after npm listed the version but before its tarball could be downloaded (step 5) | Wait for `npm pack … --dry-run` to pass, then install again |
