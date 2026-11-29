# Silicon UI Lab

Silicon UI's design experiments. `npm run lab:dev` (port 3135).

- One experiment per page: `lab/app/<name>/page.tsx`, listed in `lab/components/experiments.ts` (Foundation, Components, Pages). No index: `/` opens the first.
- Keep every version. Number them; a refinement of 5 is 5b.
- Compact by default: Silicon UI's own sizes, 24px controls for dense lines.
- The docs site's frame: its sidebar (only the components iterated on here) and page bar. A page is its versions, each
  an example stage with a number and a short title, and nothing else.
- Components and foundations already in production are shown with the docs demos (`DemoVersions`), each version marked In Production. Photos come from the docs site's `public` (`lab/public` links to it).
- Built from Silicon UI's components and tokens, with motion from its spring tiers.
- A version that wins goes into the component in `registry/`, with a changelog entry.
