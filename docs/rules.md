# Rules for building screens

These rules apply to every screen in every Team of Silicons app, whoever writes it. The guardrails
([guardrails.md](guardrails.md)) check the ones a script can check; the rest are for review.

## 1. Use components, never re-create them

If Silicon UI has it, import it. Never write a raw `<button>`, `<input>`, `<select>`, `<textarea>` or `<dialog>`, and
never rebuild a component's look from scratch or from its CSS.

| You need | Use |
| --- | --- |
| An action | `Button` |
| Navigation that looks like a button | `ButtonLink` |
| A text field | `Input`, `Textarea`, `PasswordField`, `PhoneInput`, `OtpInput`, `SearchField` … |
| A choice | `Select`, `Combobox`, `RadioGroup`, `RadioCards`, `Checkbox`, `Switch`, `SegmentedControl` |
| A layer | `Dialog`, `Drawer`, `BottomSheet`, `Popover`, `Tooltip`, `DropdownMenu` |
| A message | `Alert`, `Toast`, `EmptyState`, `Badge` |
| A number on a dashboard | `MetricCard`, `Sparkline`, `Gauge` |

The full list, with live previews, is at [ui.teamofsilicons.com](https://ui.teamofsilicons.com).

### Icons and words

A control centres its words and any icon beside them, on the middle of its capitals. Give it both as direct
children and add nothing else:

```tsx
<Button variant="secondary"><Plus size={16} aria-hidden="true" /> Add item</Button>
<ButtonLink href="/docs">Docs <ArrowUpRight size={16} aria-hidden="true" /></ButtonLink>
```

Never wrap the words in a span of your own inside a control, never set `line-height` or `display` on what is inside
it, and never nudge an icon with `vertical-align: -2px`, a `margin-top` or a `translate`. `silicon-ui-check` fails a
`vertical-align` by a plain length. If something still sits off, it is the component's bug: report it upstream
(rule 4). Silicon UI holds itself to this with `npm run audit:centring`, which measures every control on the docs
site and fails anything more than half a pixel off.

## 2. Tokens for every value that is part of the design

| Property | Use | Never |
| --- | --- | --- |
| padding, margin, gap, inset | `var(--space-*)` | `14px`, `1.5rem` |
| border-radius | `var(--radius-*)` | `7px` |
| colour (any property) | `var(--foreground)`, `var(--accent)` … | `#1F5CB1`, `rgb()`, `oklch()` |
| font-size | `var(--text-*)` | `17px`, `1.0625rem` |
| z-index (10 and above) | `var(--layer-*)`; app chrome below `--layer-overlay` | `100`, `9999` |
| motion | a spring tier, `motionTokens.spring.fast` / `moderate` / `slow` (exits use the tier's `.exit`), or `var(--duration-*)` and `var(--ease-*)` in CSS; `duration.expressive` only for motion that tells a story (a chart drawing in) | `300ms`, `ease-in-out`, `{ duration: .2 }` |

Allowed: `0`, `auto`, keywords, `em`/`%`/`ch` (relative to the text or the box), `vw`/`vh`/`cq*` for fluid layout,
`calc()` of tokens, and 1px hairlines in `border` widths. Sizes that are not spacing (a column's `max-width`, an
icon's `width`) may use px.

When no token fits, do not invent one in a component. Pick the nearest token, and if the design really needs a new
step, propose it for the library.

## 3. Never edit or copy library code

A component's code lives in `node_modules`. Do not copy it into the app, patch it, or import its CSS module. An app
changes Silicon UI's look only through token values in its theme file ([using-in-an-app.md](using-in-an-app.md#theming)).

## 4. Missing something? Stop and send it upstream

If a screen needs a component, variant or behaviour Silicon UI lacks:

1. Stop. Do not build a workaround in the app.
2. Say what is missing (an AI agent reports it to the person it is working with).
3. Add it to the library ([contributing.md](contributing.md)), release, then use it.

**Exceptions** are allowed only when the library change is planned but not done yet. An exception must be:
marked in the code with a comment that says what it replaces and when it goes away, kept in its own file, and
listed in the app's README. Example: Silicon Accounts' date-of-birth field keeps a local copy of the date picker's
styles until `DatePicker` gets a year view.

## 5. Layout is the screen's job

Components do not know where they sit. A screen owns its grid, columns, page width and the space between sections,
and uses spacing tokens for all of it. Give app-level layout tokens role names (`--page-narrow`, `--gutter`) and
define them once in the theme file.

## 6. The frame holds still

An app's frame is [AppShell](https://ui.teamofsilicons.com/app-shell). From 900px wide the window never scrolls or
bounces. Two things scroll, each on its own:

- **The page box** (AppShell's `children`) is where the page's content goes, and it is the only thing that scrolls
  content. A bar that sticks (Page bar) sticks to the top of the page box.
- **The sidebar's navigation** (the `nav` slot) scrolls between a head (`brand`, `search`) and a foot (`account`,
  `links`) that stay put. A long list belongs in `nav`, never in the head or the foot.

Under 900px the document scrolls under AppShell's top bar, so a phone's address bar can collapse; AppShell handles
that too.

So a screen never sets the page's scrolling itself:

- No `overflow` (`hidden`, `auto`, `clip`) and no `height` in `vh`/`dvh` on `html`, `body`, `:root` or the app's
  root. `min-height: 100dvh` is fine.
- No wrapper of its own around the page with a fixed height and its own scrolling. Put the page straight in AppShell.
- If a part of a page needs its own scroller (a long table, a log), use
  [Scroll area](https://ui.teamofsilicons.com/scroll-area) inside the page box.

If the frame shakes, check that the app is on 0.7.3 or later and that no wrapper above AppShell's page box sets a
height or `overflow`. `silicon-ui-check` flags the `html`/`body` cases in any CSS file, the ignored ones included.

## 7. Accessibility comes with the components

Components handle focus, keyboard, labels and reduced motion. Keep it that way: give every field its `label`, every
icon-only button an `aria-label`, and do not suppress focus outlines.

The keyboard ring must be seen whole. It is drawn 2px outside an element, so anything that clips (a scroller,
`overflow: hidden`, a mask) cuts it off, often entirely. An element that fills a clipping box draws its ring inside
(`--focus-outline-offset: -2px` on `:focus-visible`, an *inset focus ring*); a trigger that fills a control's clipped
shape hands the ring to the shape (`--focus-outline: transparent` on the trigger, an outline on
`.shape:has(.trigger:focus-visible)`). `npm run audit:focus` finds the rest on the docs site.
