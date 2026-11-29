# Changelog

Changes ship continuously from `main`. Every item links to its live preview on [ui.teamofsilicons.com](https://ui.teamofsilicons.com).

## Unreleased

### Added

- **[Segmented control](https://ui.teamofsilicons.com/segmented-control)'s options take an `icon` (Anil).** Drawn before the label, 14px at `xs` and 16px at `sm`, in the label's colour, as in the docs site's Preview/Code and Desktop/Phone switches.

### Changed

- **[App shell](https://ui.teamofsilicons.com/app-shell)'s rail leaves out what has no icon (Anil).** A [Nav list](https://ui.teamofsilicons.com/nav-list) row without an icon used to show its initials in the rail, and so did a section without an icon that opens in a flyout; letters like "B" or "FB" stood for nothing. Both are now left out of the rail: give a row or section an `icon` to keep it there. Unfolding the sidebar (or search) still reaches every row, and phones always get the whole sidebar.

### Fixed

- **[Account menu](https://ui.teamofsilicons.com/account-menu)'s list fills its container.** With `presentation="list"` inside a flex box (a sidebar's foot, a sheet laid out in a row), the rows shrank to their longest name and left a gap at the end; the list now takes the container's whole width, so the current row's fill and the separator reach its edge.
- **The rail's tip beside a flyout's icon.** Hovering or focusing a section's icon in [App shell](https://ui.teamofsilicons.com/app-shell)'s rail (Components, Blocks) showed its name in the top-left corner of the window, over the brand: the button named itself as the flyout's anchor, which replaced the tip's. It now carries both names, so the tip sits beside the icon like every other row's.

## 2026-11-29, 0.9.0

### Changed

- **[Filter toolbar](https://ui.teamofsilicons.com/filter-toolbar) is redesigned: every field, always there (Anil).** Chosen in the filter lab from eight versions. Each field is a 24px chip: a hairline "Status ▾" until it has a value, then tinted "Status Escalated ▾", with the field's name muted. Pressing a chip opens its values; the menu starts with "Any status", which removes the filter. There is no Add filter step and no box; Clear comes last once anything is set. Filters with no field in `addFilter` (set elsewhere on the page) show as tinted chips that remove themselves when pressed, and without `addFilter` the line shows only those.
  - **Native menus.** Each chip is a `<button popovertarget>` and its menu a popover in the top layer, placed under the chip with CSS anchor positioning: opening, Escape, clicking outside and flipping up when there is no room are the browser's. Picking a value is a `popovertargetaction="hide"` button. Script is left for the filter state and the arrow keys.
  - **Measured, not eyeballed.** Every label is at the body line height, so chips' and Clear's capitals sit on the box's middle. The chevron is the text's size + 2px with a line as thick as the medium text (1.25px at 12px), centred on the capitals. The current value is its row's fill and a semibold label instead of a check at the end, so no count moves. Chips have 10px at their ends and 8px between them.
  - The props are the same (`filters`, `onRemove`, `onClearAll`, `addFilter`, `label`, `children`); `addFilter.label` and `addFilter.align` no longer do anything here. `FilterMenu`, the two-step Add filter menu, is unchanged.
- **Releasing as 0.9.0, a minor release**, because Filter toolbar looks and works differently. 0.8.1 was prepared but never published; its additions (List row, Button's `muted`) ship here. To upgrade: `pnpm add @teamofsilicons/silicon-ui@^0.9.0` and look at any Filter toolbar (Silicon Accounts' kitchen has one). To try List row, add `"list-row"` to `siliconUi({ allowExperimental })`; Button's `muted` needs `"button"` there, as `soft` and `xs` do.

### Added

- **[List row](https://ui.teamofsilicons.com/list-row) (experimental, Anil).** A two-line row you pick one of, as in a mail inbox, designed in Silicon Workbench's Inbox. `SelectableList` holds the rows, 4px around and between them, and scrolls once its parent gives it a height. Each `ListRow` is one button: a first line (`meta`, any nodes such as chips and a sender, with `end` for the age in muted caption type), then the message, two lines at most. `selected` gives the row the muted fill and `aria-current`; hover is about half that fill. `unread` sets the message, the `ListRowText` and the end in semibold full-strength type and says "Unread." first to screen readers; read rows have their message in secondary text. `ListRowText` is the one item in the first line that takes the room left and ends in "…". The keyboard ring is drawn inside the row. To use it, opt in with `siliconUi({ allowExperimental: ["list-row"] })`.
- **[Button](https://ui.teamofsilicons.com/button)'s `muted` (experimental, Anil).** On a `soft` or `secondary` button, the label rests in secondary text and comes to full strength on hover, press and keyboard focus, as `ghost` labels already do. Size, weight, fill and the disabled look are unchanged, and icons follow the label. For a bar of actions beside text, such as Silicon Workbench's triage bar, where full-strength labels outweighed the report. Like `soft` and `xs`, it needs `"button"` in `siliconUi({ allowExperimental })`.


## 2026-11-28, 0.8.0

### Fixed

- **Keyboard rings are seen whole (inset focus rings).** A ring is drawn 2px outside its element, so inside anything that clips (a scroller, a rounded clip, a fade mask) it was cut off, in about half the cases entirely. Elements that fill a clipping box now draw it inside, on their corner: [Nav list](https://ui.teamofsilicons.com/nav-list) rows, everything in [App shell](https://ui.teamofsilicons.com/app-shell)'s sidebar (an app's own slots too), [Code block](https://ui.teamofsilicons.com/code-block)'s code and expand button, [Button group](https://ui.teamofsilicons.com/button-group) segments, [Comment thread](https://ui.teamofsilicons.com/comment-thread) actions and reactions, [Chat thread](https://ui.teamofsilicons.com/chat-thread) reactions and images, [Donut chart](https://ui.teamofsilicons.com/donut-chart) legend rows, [Sortable data table](https://ui.teamofsilicons.com/sortable-data-table) sort buttons, [Timeline](https://ui.teamofsilicons.com/timeline) rows, [Calendar](https://ui.teamofsilicons.com/calendar) days, [Announcement bar](https://ui.teamofsilicons.com/announcement-bar)'s link, [Scroll area](https://ui.teamofsilicons.com/scroll-area), and the [FAQ section](https://ui.teamofsilicons.com/faq-section), [Changelog feed](https://ui.teamofsilicons.com/changelog-feed), [Blog grid](https://ui.teamofsilicons.com/blog-grid), [Comparison table](https://ui.teamofsilicons.com/comparison-table) and [Page header](https://ui.teamofsilicons.com/page-header) blocks. Triggers that fill a control's clipped shape hand the ring to the shape, so it draws around the control: [Phone input](https://ui.teamofsilicons.com/phone-input)'s country, [Morph select](https://ui.teamofsilicons.com/morph-select), [Confirm morph](https://ui.teamofsilicons.com/confirm-morph), [Expanding search](https://ui.teamofsilicons.com/expanding-search), [Expandable card](https://ui.teamofsilicons.com/expandable-card) and Changelog feed's Subscribe. [Resizable panels](https://ui.teamofsilicons.com/resizable-panels)' 1px handle shows focus with its grip only.

### Added

- **[App shell](https://ui.teamofsilicons.com/app-shell)'s rail: a sidebar of icons (experimental, Anil).** With `rail`, the sidebar folds to its icons: drag the handle narrower than the first width (the rail is the narrowest step), or press ⌘B (Ctrl B elsewhere; not while typing); the same bring the last width back, and `storageKey` remembers it. In the rail each [Nav list](https://ui.teamofsilicons.com/nav-list) row is its icon (its initials when it has none) with its words in a tip beside it, a flat section's heading is a hairline, and a section that can't be icons (one that opens and closes, holds sections, or has rows without icons) is one icon that opens the section in a flyout beside the rail, so a tree keeps its headings and current-page marker there and the group holding the current page stays lit. `brandMark` is the brand's glyph for the rail's head; [Account menu](https://ui.teamofsilicons.com/account-menu) is its photo and opens beside the rail; the shell's Search is an icon, and an app's search field becomes a button that widens the sidebar and goes to it; `links` are hidden (keeping their room). Folding and unfolding animate the width while the open rows stay drawn at the open width, so the moving edge fades the words away (or uncovers them) over icons that never move; the rail's rows take over once it settles. Folding moves nothing but the words: the rail is a small control wide, so every icon stays exactly where it sat, and headings, flyouts and the hidden links keep their room, so every row stays at its height. `defaultRail` starts folded. Phones always get the whole sidebar.
- **[App shell](https://ui.teamofsilicons.com/app-shell)'s page box keeps its own layers** (`isolation: isolate`), so a sticky bar in the page never paints over the resize handle.
- **`npm run audit:focus`.** Opens every page of the docs site, focuses each element as the keyboard would, and lists every ring a clipping box cuts off (a ring that is only scrolled out of view doesn't count). It passes on all 136 pages. The rule is in [rules.md](docs/rules.md), Accessibility.
- **[Chip](https://ui.teamofsilicons.com/chip) (experimental, Anil).** A small tinted label with an icon, designed in Silicon Workbench: four sizes (20, 24, 28, 32px), where everything comes from the height (the icon in a square well at the start, a little more room at the end than the start, a corner a third of the height, squircled where the browser can); eight tones; four looks (`tint`, `outline`, `ring`, `quiet`); `shape="pill"`; `iconOnly` for a square with the words as its name; `shrink` so it can end in "…" in a tight row. `ChipButton` is the same chip as a button, for filters (`aria-pressed`) and pickers. The icon is any node, coloured by the tone; a duotone icon's back layer (Phosphor's duotone weight) shows at 40%, as designed. To use it, opt in with `siliconUi({ allowExperimental: ["chip"] })`.
- **Tone tokens.** `--tone-{neutral, blue, violet, green, amber, orange, coral, rose}`, each with `-ink` (text, AA on its tint in light and dark) and `-tint` (a label's fill): the accent palette as label colours, whatever the app's accent is.
- **The frame holds still, as a rule ([rules.md](docs/rules.md#6-the-frame-holds-still), Anil).** What App shell already does is now written down for people and agents: the window never scrolls, the page box is the one thing that scrolls content, and only the sidebar's navigation scrolls between its head and foot. The AGENTS.md block in [ai-agents.md](docs/ai-agents.md) says the same, so an app's agent puts content in the page box and long lists in `nav`, and never sets `overflow` or a `vh` height on `html`, `body` or `:root`.
- **`silicon-ui-check` flags a page that scrolls itself.** In any CSS file in the project, including ones `ignore` lists (a globals or base file), `overflow` other than `visible` or a `height` in `vh`/`dvh`/`svh`/`lvh` on `html`, `body` or `:root` fails, with a pointer to the rule. `min-height: 100dvh` passes. Silicon Accounts, the Apps store, Workbench and design-tests all pass it today.

### Changed

- **[Badge](https://ui.teamofsilicons.com/badge) is drawn as a [Chip](https://ui.teamofsilicons.com/chip) (Anil).** The old outlined pill gives way to Chip's tint, measures and corner: `sm` is Chip's 20px and `md` its 24px (were 22 and 26), the icon sits in its square well and takes the tone's colour, and the statuses map to Chip's tones (success green, info blue, warning amber, danger coral). `tone` also takes any Chip tone by name (`violet`, `rose`, …). Its props and its label-swap animation are unchanged, so every badge in Silicon UI (Nav list's reasons, the Page header block, the docs' tags) and in apps follows with no code change. This changes how existing badges look: a minor release on npm.
- **Releasing as 0.8.0, a minor release**, because badges look different (above). 0.7.4 was prepared but never published; its changes (the frame rule and the page-scroll check) ship here. To upgrade an app: `pnpm add @teamofsilicons/silicon-ui@^0.8.0`, look at its badges in light and dark, and run `silicon-ui-check` (it now fails a page that scrolls itself). To try the new experimental parts, opt in with `siliconUi({ allowExperimental: ["chip"] })`; the rail is AppShell's `rail` prop (AppShell is already experimental).

## 2026-11-28, 0.7.3

### Fixed

- **[Nav list](https://ui.teamofsilicons.com/nav-list) rows shrink to a narrow sidebar.** The list sized itself to its longest label, so in a 200px sidebar a long, indented label made the list a few pixels wider than its container and it could be scrolled sideways. Rows now shrink and the label ends in an ellipsis; [App shell](https://ui.teamofsilicons.com/app-shell)'s navigation scrolls vertically only.
- **[App shell](https://ui.teamofsilicons.com/app-shell) holds still on a trackpad.** From 900px, scrolling past the end of the sidebar, or over the canvas around the page box, no longer hands the scroll to the window, so the whole frame doesn't rubber-band on macOS. The sidebar contains its own scroll as the page box does, and the window has no overscroll while the shell is on the page.
- **[App shell](https://ui.teamofsilicons.com/app-shell)'s long sidebars: the head and foot stay, the navigation scrolls.** From 900px the whole sidebar used to scroll as one, so with a long navigation the brand and search scrolled away, the account and links sat at the very end of the list, and with classic scrollbars (macOS set to always show them, or a mouse attached) the browser's bar covered the rows' right edge, cutting into the search field and the current row. Now the head (brand, search) and the foot (account, links) keep their place and only the navigation between them scrolls, with no scrollbar: its top or bottom edge fades while more of the list is past it. A window too short for the head, four rows and the foot scrolls the sidebar as a whole. The phone menu is unchanged.

### Added

- **[Nav list](https://ui.teamofsilicons.com/nav-list) as an index (experimental, Anil).** A `NavSection` can now hold `NavSection`s, and `collapsible` makes its heading a row that opens and closes it (a chevron before it; `defaultOpen`, or `open` with `onOpenChange` to control it, such as opening every section while a search filters). `icon` and `trailing` (a count) sit on any heading. Rows step in under each collapsible heading inside the row, so the hover and current-page markers still span the list; a closed section that holds the current page keeps its heading lit. So a long catalogue reads as Components › Actions › Buttons, as the docs site's Tree sidebar does, while the flat sections stay as they were.
- Fixes to App shell and Nav list, and new opt-in Nav list options; nothing else changed: a patch release on npm (**0.7.3**). Apps on `^0.7.0` get it with their next install.

## 2026-11-28, 0.7.2

### Added

- **[Page bar](https://ui.teamofsilicons.com/page-bar) (experimental, Anil).** The bar at the top of a page that Silicon Accounts and the Apps store each keep a copy of (designed 2026-11-07): on a nested page a link back to the parent, the page's title as its h1 on the line below (the `--h1` role), and the page's actions at the title's end. It is pinned to the top of what scrolls, AppShell's page box or the window, clear of AppShell's phone top bar (`--top-height`), on `--surface` with a line under it. `titleId` names a region by the title. A page in the sidebar passes no `parent`, so its bar is one line shorter. It is a component, not a block, and not [Page header](https://ui.teamofsilicons.com/page-header), the project header block that condenses as it scrolls. To use it, opt in with `siliconUi({ allowExperimental: ["page-bar"] })`.
- **[Breadcrumb](https://ui.teamofsilicons.com/breadcrumb) `includesCurrent` (experimental).** `includesCurrent={false}` leaves the current page out: every item links back up and none is marked current, so `items` can be a lone parent link. Page bar uses it; it replaces the `.bar li:last-child { display: none }` both apps use to hide the current crumb. To use it, opt in with `siliconUi({ allowExperimental: ["breadcrumb"] })`.
- A new component and a new opt-in Breadcrumb option; nothing else changed: a patch release on npm (**0.7.2**). Apps on `^0.7.0` get it with their next install.

## 2026-11-28, 0.7.1

### Added

- **[Account menu](https://ui.teamofsilicons.com/account-menu) (experimental, Anil).** A sidebar's account row and its menu, built the way the Apps store builds its own: the row is a button that opens the browser's own popover, so it works before script runs and in a server-rendered page (Escape, a press outside and focus return come from the browser). The row is Silicon Accounts' (the container's width, a small control's height, a rounded-square photo, the name, up-down chevrons); the menu opens above it at exactly its width where the browser anchors popovers, and is centred where it can't. Its rows are the app's: `AccountMenuItem` (a link with `href`, else a button, `type="submit"` inside a form for a sign-out that posts; `icon`, `description`, `trailing`, `current` for a switcher's tick), `AccountMenuAvatar`, `AccountMenuSeparator` and `AccountMenuLabel`. `detail` puts an id under the name at the menu's head; `showIdentity={false}` drops the head for a switcher; `presentation="list"` draws the rows in place, for a phone sheet. For a sidebar it takes the place of `UserMenu fullWidth`, which needs script. To use it, opt in with `siliconUi({ allowExperimental: ["account-menu"] })`.
- A new component and nothing else changed: a patch release on npm (**0.7.1**). Apps on `^0.7.0` get it with their next install.

## 2026-11-28

### Added

- **[App shell](https://ui.teamofsilicons.com/app-shell) (experimental, Anil).** The frame Silicon Accounts and the Apps store each keep a copy of. From 900px a full-height sidebar (brand and search at its head, the navigation, then the account and other sites at its foot) beside a page box that is the only thing that scrolls; its width steps between `steps` (default 200, 248 and 296px) with a handle on the page box's edge (drag, arrow keys, Home and End, double-click for the default) and is remembered under `storageKey`. Under 900px a 56px top bar with the brand and a menu button that opens the same sidebar in a [Bottom sheet](https://ui.teamofsilicons.com/bottom-sheet), or a native popover before script runs. With `commands`, ⌘K (Ctrl K elsewhere) opens a [Command palette](https://ui.teamofsilicons.com/command-palette) in a headerless dialog and a Search row heads the sidebar. Search is a separate slot: an app whose content people search (the Apps store) puts a [Search field](https://ui.teamofsilicons.com/search-field) in `search`, which takes the Search row's place while ⌘K still opens the commands. `account` can be a function of the place, so the phone menu lists the account's rows in place instead of opening a second sheet. A skip link, `onNavigate` for an app's own routing and guards, and `useAppShell()` for slots (`place`, `closeMenu`, `openCommands`). To use it, opt in with `siliconUi({ allowExperimental: ["app-shell"] })`.
- **Frame tokens.** `--canvas` (the grey around the page box; `--background` in dark) and `--page-line` (the page box's hairline, #e5e7eb in light; `--border` in dark).
- **[Search field](https://ui.teamofsilicons.com/search-field) `hideLabel` (experimental).** The label stays for screen readers but isn't shown, for a field whose place says what it searches, such as a sidebar's head. `--search-field-border` sets the resting border (default `--border-strong`); hover and focus still darken it. Both come from the Apps store's sidebar, which reached into the component for them.
- **[User menu](https://ui.teamofsilicons.com/user-menu) as a sidebar's account row (experimental, Anil).** Silicon Accounts' row, so every app's sidebar has the same one: `fullWidth` fills the container with the nav rows' corner, a rounded-square photo (the row's corner less its inset), the name taking the room and up-down chevrons at the end; `triggerSize="sm"` is a small control's height (32px compact) with a 24px photo; `side="top"` opens the menu above (a sidebar's foot). `accounts`, `currentAccountId` and `onSwitch` list every account on this browser as a choice (photo, name, handle in mono and org, a tick on the current one), with `onAddAccount` and `onManageAccounts` for "Add another account" and "Your accounts". `presentation="list"` draws the same rows in place, for a phone sheet that already holds the sidebar. To use them, opt in with `siliconUi({ allowExperimental: ["user-menu"] })`.

### Changed

- **Silicon Accounts' colours are Silicon UI's defaults (Anil).** What Accounts and the Apps store each set in their own `tokens.css` now ships here, so an app looks like them with no colour overrides:
  - **Text ladder**, about 12 lightness steps apart: `--foreground` #1B1B1B, a new `--text-soft` #353535 (the line under a name), `--text-secondary` #505050, `--text-muted` #6B6B6B, and a new `--text-faint` for placeholders and disabled text. Dark adds `--text-soft` and `--text-faint` too.
  - **TOS blue accent:** `--accent` #3460F0, `--accent-strong` #2449C9, `--accent-subtle` #EEF2FE (dark #7D9BFF, #A9BDFF, #1D2440), and a new `--accent-ink` for a link's text (the accent by default). `data-accent="neutral"` brings back the grey accent, and the other `data-accent` values work as before.
  - **Fills and page:** `--background` #FCFCFC with white surfaces; `--surface-muted` and `--surface-pressed` one step stronger (`--neutral-3` and `--neutral-4`), so a soft fill still shows on a grey canvas.
  - **Primary and controls:** `--primary` #181818 with new `--primary-hover` and `--primary-pressed` steps for an app's own filled controls; `--control-on` #1E1E1C.
  - **Status, star and shadows:** `--success` #2B7148, `--warning` #8F560D, `--danger` #B42318 (dark #7FC79A, #E3B55A, #F4968C); a new `--star`; shadows in the warm ink (#1E1E1C) in light and a little deeper in dark.
- The docs site's accent picker starts at **TOS blue**, the new default.
- **Compact is the default (Anil).** Every TOS app is compact, so Silicon UI is too: controls one step shorter, sm 32 (was 36), md 36 (was 44), lg 40 (was 50), and the larger spaces one step down, `--space-comfort` 16 (20), `--space-section` 16 (24), `--space-block` 24 (32), `--space-page` 32 (48). Text stays at its size, and the small spaces (2 to 16) stay, so components keep their insides. `data-density="comfortable"` on `<html>` or any element brings the roomier scale back, with the larger headings it already gave.
- **List and menu rows follow the scale.** The option rows of [Select](https://ui.teamofsilicons.com/select), [Combobox](https://ui.teamofsilicons.com/combobox), [Multi-select](https://ui.teamofsilicons.com/multi-select), [Time picker](https://ui.teamofsilicons.com/time-picker), [Money input](https://ui.teamofsilicons.com/money-input) and [Phone input](https://ui.teamofsilicons.com/phone-input), and the items of [Dropdown menu](https://ui.teamofsilicons.com/dropdown-menu) and [Context menu](https://ui.teamofsilicons.com/context-menu), are `--control-height-sm` high (32 compact, 36 comfortable) instead of a fixed 34, 36 or 38 px, so every list has one row height at either scale.
- These change how every screen looks: a minor release on npm (**0.7.0**). Silicon Accounts and the Apps store already set the colours and the compact scale in their own `tokens.css`, so they look the same after the upgrade (their menus' rows go from 36 to 32 px) and can delete those copies. Any other app turns TOS blue and compact; `data-accent="neutral"` and `data-density="comfortable"` on `<html>` bring back the grey accent and the roomier sizes. To use the new experimental parts, opt in with `siliconUi({ allowExperimental: ["app-shell", "user-menu", "search-field"] })`.

### Fixed

- **Search field's clear button draws its cross at full size.** The button now resets its padding: the browser's own (1px 6px) left the 16px cross 12px of room, so a page with `svg { max-width: 100% }` squeezed it narrow (as in the Apps store).

## 2026-11-18

### Changed

- **Allo is Silicon UI's face (Anil).** [Allo](https://allo.joshpuckett.me) (Josh Puckett, SIL OFL 1.1) replaces Geist for titles and Hanken Grotesk for text: `--font-display` and `--font-body` are both `var(--font-allo, "Allo"), sans-serif`, and Allo's automatic optical size gives titles their display shapes. Its roundness is 20 on every element, set by the new `--font-roundness` token (0 sharp to 100 round). Load it in the app with the `allo-font` package (`import "allo-font/allo.css"`) or self-host its `AlloVariable.woff2` as `--font-allo`. Geist and Hanken are no longer loaded by the docs site or Storybook.
- **[Segmented control](https://ui.teamofsilicons.com/segmented-control) and [Billing toggle](https://ui.teamofsilicons.com/billing-toggle) have Tabs' thinner frame (Anil).** 2px around the options instead of 4px (Billing toggle: was 3px, 4px at `lg`), so a Segmented control is 40px high (was 44px). The keyboard ring is drawn inside the option, and Segmented control's option and hover corners stay concentric. The `xs` Segmented control already had a 2px frame and is unchanged.
- **A reading line height (Anil).** New token `--leading-read: 1.5` for paragraphs of running text at a reading measure (about 70ch); `--leading-body` (1.4) stays for UI text: names, labels, rows, chips and short descriptions. [Accordion](https://ui.teamofsilicons.com/accordion)'s answers use it.
- **Text roles, weights and mono (Anil), from Silicon Accounts and the Apps store.** New tokens: `--font-mono`; `--weight-title` (600), `--weight-medium` (500) and `--weight-regular` (400), which every component now uses in place of the numbers (same values, so nothing moves); and nine roles as `font` shorthands with a `-tracking` token each: `--display` 28, `--h1` 22, `--h2` 18 (600), `--h3` 16, `--label` 14 and `--caption` 12 (500), `--body` 16, `--small` 14 and `--hint` 12 (400). The headings are the compact set; `data-density="comfortable"` on `<html>` or any element steps them up to 36, 28, 22 and 18.
- This changes how every screen looks: a minor release on npm (**0.6.0**). To upgrade, load Allo; an app that keeps its own face sets `--font-body` and `--font-display` as before.

## 2026-11-13

These come from Silicon Accounts, which carried them in a local patch of npm 0.4.0.

### Added

- **[Dialog](https://ui.teamofsilicons.com/dialog) without a visible header (experimental, #31).** `hideHeader` keeps the title and optional description for assistive technology while removing the header, close button and body padding, so a [Command palette](https://ui.teamofsilicons.com/command-palette) can be the dialog's surface. `placement="top"` places the dialog near the top of the viewport; the default stays centered. Both are experimental props.
- **[Button](https://ui.teamofsilicons.com/button) `variant="link"` (experimental, #35).** Underlined text with no box, height or padding (the size keeps its font size), for an action among words such as a switch under a field. `--button-link-underline` sets the resting line (`transparent`: on hover only). Works on [Button link](https://ui.teamofsilicons.com/button-link) too.
- **[Input](https://ui.teamofsilicons.com/input) `prefix` and `suffix` (experimental, #36).** Fixed text or an icon inside the field, before and after the typed text: the prefix at the typed text's size with no gap ("c:anil" reads as one id), the suffix after it. Hover, focus, invalid and disabled stay on the bordered box. `description` now takes markup.
- **Field variables (#33).** `--field-text-size` (default `--text-sm`) sets the typed text and value of Input, Textarea, PhoneInput, Select, Combobox, DatePicker, MultiSelect, TimePicker, PasswordField and TagInput; `--field-hint-size` (default `--text-xs`) and `--field-hint-colour` (default `--text-muted`) set fields' hints and errors. Defaults are unchanged.
- **Dialog variables (#37).** `--dialog-width` (default 440px; 640px with `hideHeader`) and `--dialog-description-colour` (default `--text-secondary`). `description` now takes markup.

### Changed

- **[Dialog](https://ui.teamofsilicons.com/dialog)'s title is a heading (#37):** `--font-display` at 600 with `--tracking-display` (was the body face at 500). **Its close button is quieter (#29):** a borderless ghost icon button at Button's `xs` size, with the hover fill on keyboard focus.
- **[Tabs](https://ui.teamofsilicons.com/tabs) have a thinner frame (#32):** 2px around the tabs instead of 4px (the strip is 38px high, was 42px). The keyboard ring is drawn inside the tab, and the tab, selection and hover corners stay concentric.
- **[Phone input](https://ui.teamofsilicons.com/phone-input)'s calling code reads as part of the number (#33):** the closed country part is at the number's size and weight (400, was 500), the country search follows `--field-text-size`, and each code in the list is its name's size (was 12px).
- These change how existing screens look: a minor release on npm (**0.5.0**). To upgrade, remove any local patch of 0.4.0, and if the app uses `hideHeader`, `placement`, Button's `link` variant or Input's `prefix`/`suffix`, opt in with `siliconUi({ allowExperimental: ["dialog", "button", "button-link", "input"] })`.

### Fixed

- **[Phone input](https://ui.teamofsilicons.com/phone-input)'s chevron no longer covers the calling code (#28).** The hidden copy that sizes the country part has the visible part's gap, and the chevron's room comes from its own size, not `--space-block`.
- **Phone input keeps what was typed (#38).** An international number from a country outside the list stays as typed with a message (status `"unsupported"`, empty value); extra digits stay with the length message instead of being cut. `parsePhoneNumber` returns `null` rather than a shortened number. Unsupported, too-long and (with `validate`) incomplete numbers set the input's native validity, so forms don't submit them. With `countries`, the default country comes from the list; a disabled field doesn't submit its hidden value; the field is described by the message it shows.
- **Phone input's country list in a scrolling dialog (#39).** The open list escapes the dialog's scroll clip and follows the field as it scrolls or the window resizes; its corners use `--radius-control` and `--corner-shape`; keyboard scrolling shows whole rows.
- **[Command palette](https://ui.teamofsilicons.com/command-palette) keyboard access (#30).** The Esc button's name includes its visible word ("Esc, close command palette"); results are reached with the arrow keys, not Tab; quiet text (group headings, descriptions, keys, the placeholder) uses `--text-secondary`.
- **[Select](https://ui.teamofsilicons.com/select)'s option highlight (#40)** measures options in the viewport that draws it, so it no longer sits off its option or clips at the ends.
- **Letter-spacing (#34).** Field labels, hints and errors, Button's label, Dialog's description and Phone input's calling code set `--tracking-body` themselves, instead of inheriting a parent's `em` tracking as pixels.

## 2026-10-28

### Changed

- **Motion runs on Fluid Functionalism's timing (npm 0.4.0).** Existing screens move faster, so this is a minor release; no code changes are needed. Three spring tiers, `motionTokens.spring.fast`, `moderate` and `slow`, reach their target in about 40, 80 and 110ms, and each has a quicker plain `.exit`. The earlier names (`snappy`, `smooth`, `morph`, `responsive`, `gentle`) still work and point at the tiers. `--duration-*` and `motionTokens.duration` follow (60 / 80 / 160 / 240ms), and `--ease-spring` is resampled from the slow tier. About 120 hand-written durations in components moved onto tokens, so dialogs, menus, pickers, toasts and toggles all follow. Opening a dialog now settles in about 170ms (was 470ms), a dropdown in about 260ms (was 600ms). Adapted from [Fluid Functionalism](https://github.com/mickadesign/fluid-functionalism) by Micka Touillaud (MIT).
- **Expressive motion keeps its pace.** New `motionTokens.duration.expressive` (0.48s), `spring.expressive` and `--duration-expressive` for motion that tells a story: charts drawing in, counters, text reveals, success rings and checks, error shakes, slow image zooms.
- **Fluid hover.** New `lib/fluid-hover.tsx` (`useFluidHover`, `FluidHoverHighlight`): the item nearest the pointer is lit, gaps and padding included, a click in a gap picks it, a new pointer entry fades in where it lands, the keyboard moves it without travel, and reduced motion drops the travel. [Dropdown menu](https://ui.teamofsilicons.com/dropdown-menu), [Select](https://ui.teamofsilicons.com/select), [Split button](https://ui.teamofsilicons.com/split-button), [Breadcrumb](https://ui.teamofsilicons.com/breadcrumb)'s collapsed menu, [Nav list](https://ui.teamofsilicons.com/nav-list) and [Context menu](https://ui.teamofsilicons.com/context-menu) use it, and [Tabs](https://ui.teamofsilicons.com/tabs), [Segmented control](https://ui.teamofsilicons.com/segmented-control), [Tree view](https://ui.teamofsilicons.com/tree-view), [Radio group](https://ui.teamofsilicons.com/radio-group), [Calendar](https://ui.teamofsilicons.com/calendar) and [Date range picker](https://ui.teamofsilicons.com/date-range-picker)'s presets gain a hover fill that glides (a calendar's unavailable days light nothing, and tabs keep gap clicks inert because they select on press). Lists that keep their own active option pick it the same way with the new `useNearestItem`: [User menu](https://ui.teamofsilicons.com/user-menu), [Command palette](https://ui.teamofsilicons.com/command-palette), [Combobox](https://ui.teamofsilicons.com/combobox), [Multi-select](https://ui.teamofsilicons.com/multi-select), [Morph select](https://ui.teamofsilicons.com/morph-select), [Time picker](https://ui.teamofsilicons.com/time-picker), [Mention input](https://ui.teamofsilicons.com/mention-input), [Money input](https://ui.teamofsilicons.com/money-input), [Phone input](https://ui.teamofsilicons.com/phone-input) and [Filter toolbar](https://ui.teamofsilicons.com/filter-toolbar).
- `exitFallbackMs(tier)` in `motion-tokens`, for timers that guard an exit animation.
- Retimed by hand (durations that did not read the tokens before): [Animated counter](https://ui.teamofsilicons.com/animated-counter), [Bar chart](https://ui.teamofsilicons.com/bar-chart), [Billing toggle](https://ui.teamofsilicons.com/billing-toggle), [Blog grid](https://ui.teamofsilicons.com/blog-grid), [Bottom sheet](https://ui.teamofsilicons.com/bottom-sheet), [Button group](https://ui.teamofsilicons.com/button-group), [Calendar](https://ui.teamofsilicons.com/calendar), [Card](https://ui.teamofsilicons.com/card), [Card stack](https://ui.teamofsilicons.com/card-stack), [Carousel](https://ui.teamofsilicons.com/carousel), [Changelog feed](https://ui.teamofsilicons.com/changelog-feed), [Chip group](https://ui.teamofsilicons.com/chip-group), [Command palette](https://ui.teamofsilicons.com/command-palette), [Comparison table](https://ui.teamofsilicons.com/comparison-table), [Confirm morph](https://ui.teamofsilicons.com/confirm-morph), [Copy button](https://ui.teamofsilicons.com/copy-button), [CTA section](https://ui.teamofsilicons.com/cta-section), [Date picker](https://ui.teamofsilicons.com/date-picker), [Date range picker](https://ui.teamofsilicons.com/date-range-picker), [Donut chart](https://ui.teamofsilicons.com/donut-chart), [Drawer](https://ui.teamofsilicons.com/drawer), [Elastic slider](https://ui.teamofsilicons.com/elastic-slider), [Empty states](https://ui.teamofsilicons.com/empty-states), [Expandable card](https://ui.teamofsilicons.com/expandable-card), [Expanding button group](https://ui.teamofsilicons.com/expanding-button-group), [Expanding search](https://ui.teamofsilicons.com/expanding-search), [File dropzone](https://ui.teamofsilicons.com/file-dropzone), [Floating button group](https://ui.teamofsilicons.com/floating-button-group), [Gauge](https://ui.teamofsilicons.com/gauge), [Hero section](https://ui.teamofsilicons.com/hero-section), [Hover card](https://ui.teamofsilicons.com/hover-card), [Line chart](https://ui.teamofsilicons.com/line-chart), [Centered login](https://ui.teamofsilicons.com/login-centered), [Money input](https://ui.teamofsilicons.com/money-input), [Morph select](https://ui.teamofsilicons.com/morph-select), [Nav list](https://ui.teamofsilicons.com/nav-list), [Number field](https://ui.teamofsilicons.com/number-field), [Pagination](https://ui.teamofsilicons.com/pagination), [Password field](https://ui.teamofsilicons.com/password-field), [Password strength](https://ui.teamofsilicons.com/password-strength), [Phone input](https://ui.teamofsilicons.com/phone-input), [Radio group](https://ui.teamofsilicons.com/radio-group), [Rich text editor](https://ui.teamofsilicons.com/rich-text-editor), [Shortcut recorder](https://ui.teamofsilicons.com/shortcut-recorder), [Sign in](https://ui.teamofsilicons.com/sign-in), [Sign up form](https://ui.teamofsilicons.com/signup-form), [Site header](https://ui.teamofsilicons.com/site-header), [Skeleton](https://ui.teamofsilicons.com/skeleton), [Slot text](https://ui.teamofsilicons.com/slot-text), [Sparkline](https://ui.teamofsilicons.com/sparkline), [Split button](https://ui.teamofsilicons.com/split-button), [Swipe actions](https://ui.teamofsilicons.com/swipe-actions), [Switch](https://ui.teamofsilicons.com/switch), [Tabs](https://ui.teamofsilicons.com/tabs), [Text reveal](https://ui.teamofsilicons.com/text-reveal), [Timeline](https://ui.teamofsilicons.com/timeline), [Toast](https://ui.teamofsilicons.com/toast), [Toast stack](https://ui.teamofsilicons.com/toast-stack), [Usage meter](https://ui.teamofsilicons.com/usage-meter), [User menu](https://ui.teamofsilicons.com/user-menu).

## 2026-10-17

### Added

- **[Breadcrumb](https://ui.teamofsilicons.com/breadcrumb) collapses long paths (experimental).** Request #12. `maxItems` (at least 2; by default the path never collapses): a longer path shows the first crumb, a "…" button named "Show N more levels", and the last `maxItems - 1` crumbs. The "…" opens a Dropdown menu of the hidden levels, which stay links (or run their `onClick`). For it, `DropdownMenuItem` takes `asChild`, so a link can be the item. `maxItems` is an experimental prop: `"experimentalProps": { "Breadcrumb": { "maxItems": ["*"] } }`, where the new value `"*"` makes the ESLint gate flag the prop whatever its value.

### Changed

- **Body font is Hanken Grotesk.** `--font-body` now reads `--font-hanken-grotesk` (set by `next/font`) and falls back to `"Hanken Grotesk Variable"` (the name `@fontsource-variable/hanken-grotesk` registers), replacing Inter. Headings stay on Geist (`--font-display`). Hanken has a smaller x-height than Inter and sets about 5% narrower, so body text reads a touch smaller and lines fit more; its figures are tabular by default. To upgrade, load Hanken Grotesk in the app, and if it set `--font-inter`, set `--font-hanken-grotesk` instead. An app that keeps Inter sets `--font-body` in its theme file. Changes how existing screens look: a minor release on npm.

## 2026-10-14

### Added

- **[Nav list](https://ui.teamofsilicons.com/nav-list) (experimental).** Request #16. `NavList`, `NavSection` and `NavItem` for app sidebars: a `<nav>` of rows with a 16px icon, a label and an optional trailing count. A row is a link (`href`, through SiliconProvider's link) or an action (`onSelect`). The current page (`active`) sets `aria-current="page"` and its marker glides when the page changes; the hover fill glides between rows. A locked row (`disabled` with a `reason`) stays focusable with `aria-disabled` and shows its reason as a badge, read as its description. `onIntent` on a row fires when the pointer or focus reaches it (prefetch); `onNavigate` on the list fires when any row is chosen (close a phone sheet), request #21. Replaces sidebars built from ghost buttons restyled with `className`.
- **[Button](https://ui.teamofsilicons.com/button) `variant="soft"` (experimental).** Request #14. Filled with `--surface-muted` and borderless, for controls in a bar: a search trigger, toolbar buttons, a switcher. Works at every size, icon-only included, and on [Button link](https://ui.teamofsilicons.com/button-link). Its hover and press use the new **`--surface-pressed`** token, one step stronger than `--surface-muted`. An experimental prop value: the ESLint gate flags it until an app opts in.
- **Layer tokens** (`--layer-raised`, `--layer-sticky`, `--layer-overlay`, `--layer-dialog`, `--layer-popover`, `--layer-dropdown`, `--layer-toast`, `--layer-tooltip`). Request #15. Every layer component now stacks on one ordered set instead of 11 unrelated numbers (30 to 1000), and [using-in-an-app.md](./docs/using-in-an-app.md#stacking-where-your-apps-chrome-goes) gives the rule for an app's own chrome: below `--layer-overlay`. `silicon-ui-check` now fails a raw `z-index` of 10 or more; apps that adopt this release may need `--update-baseline` once.
- **Compact density (experimental).** Request #11. A new control-height step, `--control-height-xs` (24px, the smallest target WCAG 2.5.8 allows), for dense UI such as tree rows and toolbars: [Button](https://ui.teamofsilicons.com/button) `size="xs"` (square when icon-only), [Segmented control](https://ui.teamofsilicons.com/segmented-control) `size="xs"` (`sm` remains the default), and [Avatar](https://ui.teamofsilicons.com/avatar) `size="xs"` (20px). The new sizes are experimental prop values: `meta.experimentalProps` in `registry.json`, and the ESLint gate flags them until an app opts in.

### Changed

- **Stacking order fixed where layers meet.** Menus now always open above popovers (a Dropdown menu inside a [Popover](https://ui.teamofsilicons.com/popover) used to open behind it), toasts sit above open menus, and [Treemap](https://ui.teamofsilicons.com/treemap)'s tooltip sits with the other tooltips. Dims and dialogs keep their values (50 and 51).

## 2026-10-13

### Added

- **[Dropdown menu](https://ui.teamofsilicons.com/dropdown-menu), composable (experimental).** Request #9. Alongside the `label` + `items` shorthand (unchanged, stable), the menu is now built from parts: `DropdownMenuRoot`, `DropdownMenuTrigger` (any trigger with `asChild`, such as an icon-only Button), `DropdownMenuContent` (`side`, `align`), `DropdownMenuItem` (icon, shortcut, destructive), `DropdownMenuCheckboxItem`, `DropdownMenuRadioGroup` and `DropdownMenuRadioItem`, `DropdownMenuLabel`, `DropdownMenuSeparator`, `DropdownMenuGroup` and `DropdownMenuSub` with `DropdownMenuSubTrigger` and `DropdownMenuSubContent`. The shorthand is now built from the same parts. The new parts are experimental: the guardrail gates those named imports until an app opts in.
- **`--stagger-item`** (35ms), the CSS twin of `motionTokens.stagger.item`. Dropdown menu uses it and `--duration-instant` for its close, so it has no raw motion values left.
- **Experimental parts of a stable component.** `meta.experimental` in `registry.json` lists exports still experimental; `components.json`, the inventory, CI and the ESLint gate read it.

## 2026-10-12

### Added

- **Storybook** for every component and block (`npm run storybook`), generated from the docs site's demos, with controls and a toolbar for theme, accent and corner shape.
- **[Tabs](https://ui.teamofsilicons.com/tabs) with icons (npm 0.3.0).** `TabsTrigger` takes an `icon`: it sits before the label at 16px, follows the label's colour (muted, then the active colour when selected) and is hidden from screen readers, so apps no longer wrap the label in their own span. Leave out the label and pass `aria-label` for an icon-only tab, which is square.
- **Guardrails (npm 0.2.0).** `@teamofsilicons/silicon-ui/eslint` makes raw `<button>`, `<input>`, `<select>`, `<textarea>` and `<dialog>`, borrowed component CSS and local component copies lint errors. `silicon-ui-check` fails raw spacing, radius, colour and font-size values in CSS modules, with a baseline so existing apps only fail on new drift, and a `--hook` mode for Claude Code. See [docs/guardrails.md](./docs/guardrails.md).
- **Design system docs** in [`docs/`](./docs/README.md): using Silicon UI in an app, the rules, the guardrails, building with AI agents, changing the library and releasing.
- **npm package.** `npm install @teamofsilicons/silicon-ui`, load `@teamofsilicons/silicon-ui/styles.css` once, and import each component from its own path (`@teamofsilicons/silicon-ui/button`). Components ship compiled with their CSS modules, so apps load only the CSS they use. `@teamofsilicons/silicon-ui/components.json` lists every component and its exports. The shadcn registry stays for blocks and for copying code.
- **[Button link](https://ui.teamofsilicons.com/button-link).** A link that looks exactly like a Button, for actions that go somewhere. It renders on the server as a plain `<a>` (no client code), and `as={Link}` renders a router link instead. Apps had been rebuilding this from Button's CSS.
- **Brand and avatar tokens.** `--primary` and `--primary-foreground` fill primary buttons and action buttons (neutral by default, so nothing changes until an app sets its brand colour). `--avatar-radius` and `--avatar-corner-shape` shape profile pictures in Avatar, Avatar group and User menu (circles by default). Button and Action button expose `data-variant` for app theming.

### Fixed

These come from Silicon Accounts, which had fixed them in its own copy.

- **Focus returns to what opened a layer.** Dialog, Drawer and Bottom sheet put focus back on the element that opened them, also when they open from state rather than a Trigger (WCAG 2.4.3). Shared helper: `lib/return-focus.ts`.
- **Escape closes the innermost thing first.** Inside a Dialog, Drawer, Bottom sheet or Popover, Escape first closes an open Combobox list, DatePicker calendar, InlineEdit or ConfirmMorph question, and only the next Escape closes the layer. Shared helper: `lib/escape.ts`.
- **Combobox follows the WAI-ARIA pattern.** Focus alone no longer opens the list (typing, the arrow keys or a click do), leaving the field closes it, and the list is not a Tab stop.
- **Phone input takes a whole number after "+".** Typing "+1 202 555 0142" into the country search moves it into the number field under its country.
- **Timeline announces only news.** Older rows loaded below ("Show older") join quietly instead of sliding in and being announced.
- **Confirm morph confirms from the keyboard at once.** The short re-arming delay now only guards against the opening pointer press.
- **User menu** names the initials it shows, and hides the initials text from screen readers.
- **Command palette** "No matching actions" is styled again (a broken selector).

## 2026-10-11

### Fixed

- **Action button and split button labels morph like Text morph.** Both had their own copy of the text morph, which started the width spring a frame late, staggered new letters by their position in the whole word, and clipped letters with a hard edge, so the morph felt delayed and shifty. Both now use Text morph, and their registry items depend on `text-morph`.
- **Every menu's highlight glides.** The split button menu and Select now use the same gliding highlight as the dropdown menu: it glides between items for the pointer and jumps instantly for the keyboard. The behaviour lives in one shared helper, `lib/menu-highlight.tsx`.

### Changed

- **Circles stay circles.** Anything round by design keeps a true round shape under squircle corners: spinners, dots, avatars, radio buttons, switch tracks and pills (`50%` and `--radius-full`). Closed morph select and expanding search are round too, and turn squircle as they open. Skeleton text lines are capsules.
- **Squircle radii are compensated.** A squircle reads about half as round as a circular corner at the same radius. Squircle mode therefore uses 4 / 11 / 14 / 21 (`detail` / `control` / `container` / `overlay`), which feel like round 2 / 6 / 8 / 12. Round mode, and browsers without `corner-shape`, keep 2 / 6 / 8 / 12.

## 2026-10-10 (later)

### Changed

- **Spacing tokens by role.** `--space-tight` 4, `-related` 8, `-group` 12, `-inset` 16, `-comfort` 20, `-section` 24, `-block` 32, `-page` 48, `-stage` 64 and `-screen` 80 replace `--space-1` to `--space-24`. Spaces of 40px are now 48px (`page`) and 96px is now 80px (`screen`).
- **Tighter corners by role.** `--radius-detail` 2px, `-control` 6px, `-container` 8px, `-overlay` 12px and `-full` replace `--radius-control` 18px, `-panel` 26px, `-surface` 34px and `-pill`. Every corner in every component now reads one of these tokens, with no fixed pixel corners left.
- **Squircle corners by default.** Every rounded corner uses `corner-shape: squircle` where the browser supports it, and a round corner elsewhere. Set `data-corners="round"` on `<html>`, or on any element, to switch back. The docs sidebar has a switch to compare the two.

## 2026-10-10

Silicon UI is live.

### Added

- **Docs site** at [ui.teamofsilicons.com](https://ui.teamofsilicons.com): a live preview of every component and block, with controls generated from its props, an event log, examples, install steps, usage and the full API reference.
- **The `@silicon-ui` registry.** Install anything with `npx shadcn@latest add @silicon-ui/<id>`, or from `https://ui.teamofsilicons.com/r/<id>.json`.
- **AI-readable docs:** `llms.txt` and a Markdown page per item at `/<id>.md`.
- `npm run build:registry` builds `public/r` from the source in this repository.

### Changed

- Started from [Arc](https://github.com/kuratlielia/arc-library) v1.1.0 by Elia Kuratli (MIT): 108 components and 22 blocks.
- Renamed everything to Silicon UI:
  - Items install into `components/silicon-ui/`.
  - The foundation items are now `silicon-foundation` and `silicon-motion-tokens`.
  - The gradient tokens are now `--silicon-gradient-*`.
  - `ArcProvider` is now `SiliconProvider`, in `lib/silicon-provider.tsx`.
- Demo media now ships with the docs site.
