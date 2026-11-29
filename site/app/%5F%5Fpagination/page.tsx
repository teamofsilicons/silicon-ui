"use client";

/*
 * Pagination lab: Silicon UI's Pagination redesigned with what the last two months of changes keep teaching
 * (see the filter lab and the changelog):
 *
 * - Quieter: the current page is a muted fill and a semibold number, the way List row and the filter menus mark the
 *   current thing, not a raised card with a border and a shadow. Arrows are grey until reached.
 * - Compact, not cramped: 24px controls (the xs size the filter line uses), 4px apart so fills never touch.
 * - Measured: numbers are tabular at the body line height, so their capitals sit on the box's middle; chevrons follow
 *   the filter lab's rule (the text's size + 2px, a line as thick as the medium text, 1.25px at 12px).
 * - Calm motion: no belt of sliding numbers; the fill moves with the page.
 * - Native HTML: plain buttons, and a popover for the page menu, as in the new Filter toolbar.
 * - Context: where you are among many pages, which the five-number window never said.
 *
 * Every version shows the docs demo's data: 472 invoices, 20 a page, 24 pages, starting on page 3.
 */

import { useId, useState, type CSSProperties, type ReactNode } from "react";
import { ChevronDown, ChevronLeft, ChevronRight } from "lucide-react";

import { Pagination } from "@/registry/components/pagination/pagination";
import styles from "./page.module.css";

const total = 472, perPage = 20, pageCount = Math.ceil(total / perPage);
const range = (page: number) => [(page - 1) * perPage + 1, Math.min(page * perPage, total)] as const;
const format = (n: number) => n.toLocaleString("en-GB");

function usePage(start = 3) {
  const [page, setPage] = useState(start);
  return { page, go: (next: number) => setPage(Math.min(pageCount, Math.max(1, next))) };
}

function Arrow({ dir, disabled, onClick }: { dir: "prev" | "next"; disabled: boolean; onClick: () => void }) {
  const Icon = dir === "prev" ? ChevronLeft : ChevronRight;
  return <button type="button" className={styles.arrow} disabled={disabled} onClick={onClick} aria-label={dir === "prev" ? "Previous page" : "Next page"}>
    <Icon className={styles.chev} aria-hidden="true" />
  </button>;
}

function Num({ n, page, go }: { n: number; page: number; go: (n: number) => void }) {
  return <button type="button" className={styles.num} aria-current={n === page ? "page" : undefined} aria-label={`Page ${n}`} onClick={() => go(n)}>{n}</button>;
}

/** 1 · Today: Silicon UI's Pagination as it ships, with the demo's "Showing" line. */
function Today() {
  const { page, go } = usePage();
  const [a, b] = range(page);
  return <div className={styles.stack}>
    <Pagination page={page} pageCount={pageCount} onPageChange={go} label="Invoice pages" />
    <span className={styles.note}>Showing invoices {a}–{b} of {total}</span>
  </div>;
}

/** 2 · Quiet window: the same five numbers, quiet and measured. */
function QuietWindow() {
  const { page, go } = usePage();
  const start = Math.max(1, Math.min(pageCount - 4, page - 2));
  return <nav className={styles.line} aria-label="Invoice pages">
    <Arrow dir="prev" disabled={page <= 1} onClick={() => go(page - 1)} />
    {Array.from({ length: 5 }, (_, i) => start + i).map(n => <Num key={n} n={n} page={page} go={go} />)}
    <Arrow dir="next" disabled={page >= pageCount} onClick={() => go(page + 1)} />
  </nav>;
}

/** The pages to show with the first and last always there: 1 … 6 7 [8] 9 10 … 24. Gaps of one page show the page. */
function withEnds(page: number) {
  const lo = Math.max(2, Math.min(pageCount - 5, page - 2)), hi = Math.min(pageCount - 1, Math.max(6, page + 2));
  const list: (number | "gap")[] = [1];
  if (lo > 2) list.push(lo === 3 ? 2 : "gap");
  for (let n = lo; n <= hi; n++) list.push(n);
  if (hi < pageCount - 1) list.push(hi === pageCount - 2 ? pageCount - 1 : "gap");
  list.push(pageCount);
  return list;
}

/** 3 · With ends: the first and last page always there, so you know how far it goes. */
function WithEnds() {
  const { page, go } = usePage(8);
  return <nav className={styles.line} aria-label="Invoice pages">
    <Arrow dir="prev" disabled={page <= 1} onClick={() => go(page - 1)} />
    {withEnds(page).map((n, i) => n === "gap" ? <span key={`gap${i}`} className={styles.gap} aria-hidden="true">…</span> : <Num key={n} n={n} page={page} go={go} />)}
    <Arrow dir="next" disabled={page >= pageCount} onClick={() => go(page + 1)} />
  </nav>;
}

/** 4 · Range: no page numbers, only what you see and how many there are, as mail and issue trackers do. */
function Range() {
  const { page, go } = usePage();
  const [a, b] = range(page);
  return <nav className={styles.line} aria-label="Invoice pages">
    <span className={styles.range} aria-live="polite"><span className={styles.rangeNow}>{format(a)}–{format(b)}</span> of {format(total)}</span>
    <Arrow dir="prev" disabled={page <= 1} onClick={() => go(page - 1)} />
    <Arrow dir="next" disabled={page >= pageCount} onClick={() => go(page + 1)} />
  </nav>;
}

/** 5 · Page menu: "Page 3 of 24 ▾" opens every page in a native popover (the Filter toolbar's menu), arrows beside. */
function PageMenu() {
  const { page, go } = usePage();
  const id = `p${useId().replace(/[^a-zA-Z0-9]/g, "")}`;
  return <nav className={styles.line} aria-label="Invoice pages">
    <button type="button" className={styles.menuTrigger} popoverTarget={id} style={{ anchorName: `--${id}` } as CSSProperties} aria-label={`Page ${page} of ${pageCount}. Choose a page`}>
      <span className={styles.muted}>Page</span> {page} <span className={styles.muted}>of {pageCount}</span><ChevronDown className={styles.chevInline} aria-hidden="true" />
    </button>
    <div id={id} popover="auto" className={styles.menu} style={{ positionAnchor: `--${id}` } as CSSProperties}
      onToggle={event => { if ((event as unknown as ToggleEvent).newState === "open") event.currentTarget.querySelector<HTMLElement>("[aria-current=page]")?.scrollIntoView({ block: "center" }); }}>
      {Array.from({ length: pageCount }, (_, i) => i + 1).map(n => {
        const [a, b] = range(n);
        return <MenuRow key={n} menu={id} current={n === page} hint={`${a}–${b}`} onClick={() => go(n)}>Page {n}</MenuRow>;
      })}
    </div>
    <Arrow dir="prev" disabled={page <= 1} onClick={() => go(page - 1)} />
    <Arrow dir="next" disabled={page >= pageCount} onClick={() => go(page + 1)} />
  </nav>;
}

function MenuRow({ menu, current, hint, onClick, children }: { menu: string; current: boolean; hint: ReactNode; onClick: () => void; children: ReactNode }) {
  return <button type="button" className={styles.row} popoverTarget={menu} popoverTargetAction="hide" aria-current={current ? "page" : undefined} onClick={onClick}>
    <span className={styles.rowLabel}>{children}</span><span className={styles.rowHint}>{hint}</span>
  </button>;
}

const versions = [
  { n: 1, title: "Today", note: "Pagination as it ships: 32px buttons, the current page a raised card with a border and a shadow that slides between pages, numbers that slide like a belt when the window moves, 16px arrows beside 12px numbers, and no sign of how many pages there are.", View: Today },
  { n: 2, title: "Quiet window", note: "The same five numbers, quiet: 24px, the current page a muted fill and a semibold number, no shadow and no sliding, numbers tabular and centred on their capitals, arrows by the chevron rule and grey until reached.", View: QuietWindow },
  { n: 3, title: "With ends", note: "As 2, with the first and last page always there and … for the pages between, so you see how far it goes: 1 … 6 7 8 9 10 … 24. A gap of one page shows the page instead of …. Starts on page 8.", View: WithEnds },
  { n: 4, title: "Range", note: "No page numbers: what you are looking at and how many there are, then the arrows. The densest, for the foot of a table, as mail and issue trackers do. The range is announced when it changes.", View: Range },
  { n: 5, title: "Page menu", note: "\"Page 3 of 24 ▾\" opens every page in a native popover, each with the invoices it holds, the current one a row fill (the Filter toolbar's menu); the arrows step one page.", View: PageMenu },
];

/** Pagination lab: every version side by side. Not linked from the site. */
export default function PaginationLab() {
  return <main className={styles.page}>
    <header className={styles.head}>
      <h1>Pagination lab</h1>
      <p>Silicon UI&apos;s Pagination redesigned with the patterns from the last two months: quieter, compact but not cramped, measured, calm motion, native HTML, and context. Each version pages through the docs demo&apos;s 472 invoices, 20 a page.</p>
    </header>
    {versions.map(({ n, title, note, View }) => <section key={n} className={styles.version} aria-labelledby={`v${n}`}>
      <h2 id={`v${n}`}><span className={styles.n}>{n}</span>{title}</h2>
      <p>{note}</p>
      <div className={styles.stage}><View /></div>
    </section>)}
  </main>;
}
