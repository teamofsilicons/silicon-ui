# Silicon UI Lab

Silicon UI's design experiments. `npm run lab:dev` (port 3135).

- One experiment per page: `lab/app/<component>/page.tsx`, listed in `lab/components/experiments.ts`.
- Keep every version. Number them; a refinement of 5 is 5b.
- Compact by default: Silicon UI's own sizes, 24px controls for dense lines.
- Text only where needed: a page bar, a short title and one line per version.
- Built from Silicon UI's components and tokens, with motion from its spring tiers.
- A version that wins goes into the component in `registry/`, with a changelog entry.
