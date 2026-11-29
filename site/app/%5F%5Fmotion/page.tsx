"use client";

/*
 * Motion lab: the redesigns from today (Filter toolbar 0.9.0, List row, the pagination and metric card labs) shipped
 * or drawn with no motion. Silicon UI's own history adds and refines motion (Fluid Functionalism's spring tiers,
 * gliding highlights, morphing labels, expressive counters), so each piece here is shown twice: as it is now, and with
 * Silicon UI's motion put back. Everything uses the library's own pieces and tokens:
 *
 * - TextMorph for a value that changes (letters cross over, the width springs);
 * - useFluidHover and FluidHoverHighlight for one highlight that glides between items for the pointer and jumps for
 *   the keyboard, as every Silicon UI menu does;
 * - motionTokens' spring tiers (fast for highlights, moderate for things that move, expressive for counters);
 * - CSS for the native popover's entry (@starting-style), so the menu stays plain HTML.
 *
 * Reduced motion turns it all into plain changes, as in the rest of Silicon UI.
 */

import { useEffect, useId, useLayoutEffect, useRef, useState, type CSSProperties, type ReactNode, type RefObject } from "react";
import { ChevronDown, ChevronLeft, ChevronRight, Paperclip, UserRound } from "lucide-react";
import { AnimatePresence, animate, motion, useMotionValue, useReducedMotion, useTransform } from "motion/react";

import { motionTokens } from "@/lib/motion-tokens";
import { FluidHoverHighlight, rectOf, useFluidHover, type FluidRect } from "@/lib/fluid-hover";
import { Button } from "@/registry/components/button/button";
import { Chip, ChipButton, type ChipTone } from "@/registry/components/chip/chip";
import { FilterToolbar, type FilterChip, type FilterField } from "@/registry/components/filter-toolbar/filter-toolbar";
import { ListRow, ListRowText, SelectableList } from "@/registry/components/list-row/list-row";
import { TextMorph } from "@/registry/components/text-morph/text-morph";
import styles from "./page.module.css";

const cx = (...names: (string | false | undefined)[]) => names.filter(Boolean).join(" ");

/** A motion span over `rect` inside a position: relative box. It appears in place (initial={false}) and springs to each
 *  new rect after that. */
function Fill({ rect, className }: { rect: FluidRect | null; className: string }) {
  const reduced = useReducedMotion() ?? false;
  const glide = !reduced;
  if (!rect) return null;
  return <motion.span aria-hidden="true" className={className} style={{ position: "absolute", top: 0, left: 0, pointerEvents: "none" }}
    initial={false} animate={{ x: rect.left, y: rect.top, width: rect.width, height: rect.height }}
    transition={glide ? motionTokens.spring.moderate : { duration: 0 }} />;
}

/** The rect of the element `selector` picks inside `box`, measured again whenever `key` changes or the box resizes. */
function useRectOf(box: RefObject<HTMLElement | null>, selector: string, key: unknown) {
  const [rect, setRect] = useState<FluidRect | null>(null);
  useLayoutEffect(() => {
    const root = box.current;
    if (!root) return;
    const measure = () => { const item = root.querySelector<HTMLElement>(selector); setRect(item ? rectOf(item, root) : null); };
    measure();
    const observer = new ResizeObserver(measure);
    observer.observe(root);
    return () => observer.disconnect();
  }, [box, selector, key]);
  return rect;
}

// ---------------------------------------------------------------------------------------------------------------------
// Filter toolbar
// ---------------------------------------------------------------------------------------------------------------------

const fields: FilterField[] = [
  { id: "status", label: "Status", options: [{ value: "Open", hint: 42 }, { value: "Escalated", hint: 7 }, { value: "Resolved", hint: 318 }] },
  { id: "department", label: "Department", options: ["Customer success", "Finance", "Operations", "Sales"] },
  { id: "assignee", label: "Assignee", options: ["Support desk silicon", "Emma Collins", "Marcus Johnson", "Jasmine Brooks"] },
];
const startFilters: FilterChip[] = [{ id: "status", label: "Status", value: "Escalated" }, { id: "department", label: "Department", value: "Finance" }];

function useFilters() {
  const [filters, setFilters] = useState(startFilters);
  return {
    filters,
    set: (chip: FilterChip) => setFilters(list => list.some(x => x.id === chip.id) ? list.map(x => x.id === chip.id ? chip : x) : [...list, chip]),
    remove: (id: string) => setFilters(list => list.filter(x => x.id !== id)),
    clear: () => setFilters([]),
  };
}

/** Without: Silicon UI's FilterToolbar 0.9.0, as shipped. */
function FilterToday() {
  const f = useFilters();
  return <FilterToolbar label="Ticket filters" filters={f.filters} onRemove={f.remove} onClearAll={f.clear} addFilter={{ fields, onAdd: f.set }} />;
}

/** With: the same line, with the value morphing, the fill easing from ring to tint, a gliding highlight in the menu,
 *  the menu rising in, and Clear springing in and out. */
function FilterMoving() {
  const f = useFilters();
  const reduced = useReducedMotion() ?? false;
  return <div className={styles.line} role="group" aria-label="Ticket filters">
    {fields.map(field => <MovingField key={field.id} field={field} value={f.filters.find(x => x.id === field.id)?.value}
      onPick={value => f.set({ id: field.id, label: field.label, value })} onAny={() => f.remove(field.id)} />)}
    <AnimatePresence initial={false}>
      {f.filters.length ? <motion.span key="clear" className={styles.clearSlot}
        initial={reduced ? { opacity: 0 } : { opacity: 0, scale: .96 }} animate={{ opacity: 1, scale: 1 }}
        exit={{ opacity: 0, scale: reduced ? 1 : .96, transition: motionTokens.spring.moderate.exit }}
        transition={reduced ? { duration: 0 } : motionTokens.spring.moderate}>
        <Button size="xs" variant="ghost" className={styles.clear} onClick={f.clear}>Clear</Button>
      </motion.span> : null}
    </AnimatePresence>
  </div>;
}

function MovingField({ field, value, onPick, onAny }: { field: FilterField; value?: string; onPick: (v: string) => void; onAny: () => void }) {
  const id = `m${useId().replace(/[^a-zA-Z0-9]/g, "")}`;
  const menu = useRef<HTMLDivElement>(null);
  const hover = useFluidHover(menu, { items: "button" });
  const options = field.options.map(o => typeof o === "string" ? { value: o, hint: undefined } : { value: o.value, hint: o.hint });
  return <>
    <ChipButton size={24} variant={value ? "tint" : "ring"} className={styles.chip} popoverTarget={id} style={{ anchorName: `--${id}` } as CSSProperties} aria-label={`${field.label}: ${value ?? "any"}`}>
      {value ? <><span className={styles.name}>{field.label}</span><TextMorph>{value}</TextMorph></> : field.label}
      <ChevronDown className={styles.chev} aria-hidden="true" />
    </ChipButton>
    <div ref={menu} id={id} popover="auto" className={cx(styles.menu, styles.menuMoving)} style={{ positionAnchor: `--${id}` } as CSSProperties} {...hover.handlers}
      onToggle={event => { if ((event as unknown as ToggleEvent).newState === "open") { hover.reset(); event.currentTarget.querySelector<HTMLElement>("[aria-pressed=true]")?.focus(); } }}>
      <FluidHoverHighlight hover={hover} className={styles.glide} />
      <div className={styles.menuHead}>{field.label}</div>
      <MenuRow menu={id} pressed={!value} onClick={onAny}>Any {field.label.toLowerCase()}</MenuRow>
      {options.map(o => <MenuRow key={o.value} menu={id} pressed={value === o.value} hint={o.hint} onClick={() => onPick(o.value)}>{o.value}</MenuRow>)}
    </div>
  </>;
}

function MenuRow({ menu, pressed, hint, onClick, children }: { menu: string; pressed: boolean; hint?: ReactNode; onClick: () => void; children: ReactNode }) {
  return <button type="button" className={styles.row} popoverTarget={menu} popoverTargetAction="hide" aria-pressed={pressed} onClick={onClick}>
    <span className={styles.rowLabel}>{children}</span>{hint !== undefined ? <span className={styles.rowHint}>{hint}</span> : null}
  </button>;
}

// ---------------------------------------------------------------------------------------------------------------------
// List row
// ---------------------------------------------------------------------------------------------------------------------

const reports = [
  { id: "1", app: "Accounts", from: "si:zap", age: "2h", files: 2, message: "The passkey prompt opens twice when I sign in from the Apps store, and the second one never closes." },
  { id: "2", app: "DM", from: "c:anil", age: "5h", files: 0, message: "Let me pin a conversation to the top." },
  { id: "3", app: "Store", from: "Anonymous", age: "1d", files: 0, message: "Screenshots on the app page load slowly on a phone." },
  { id: "4", app: "Accounts", from: "si:kit", age: "3d", files: 1, message: "Show which device each session is on." },
];

function Rows({ chosen, choose }: { chosen: string; choose: (id: string) => void }) {
  return <>{reports.map(r => <ListRow key={r.id} selected={r.id === chosen} onSelect={() => choose(r.id)} end={r.age}
    meta={<><Chip size={20} tone="blue">{r.app}</Chip><ListRowText><Chip size={20} variant="quiet" icon={<UserRound />} shrink>{r.from}</Chip></ListRowText>
      {r.files ? <span className={styles.clip}><Paperclip size={14} aria-hidden />{r.files}</span> : null}</>}>{r.message}</ListRow>)}</>;
}

/** Without: List row 0.9.0. Hover and the selected fill appear at once on each row. */
function ListToday() {
  const [chosen, setChosen] = useState("1");
  return <div className={styles.listBox}><SelectableList label="Reports"><Rows chosen={chosen} choose={setChosen} /></SelectableList></div>;
}

/** With: one hover highlight glides under the pointer (fluid hover), and the selected fill springs to the picked row. */
function ListMoving() {
  const [chosen, setChosen] = useState("1");
  const box = useRef<HTMLDivElement>(null);
  const hover = useFluidHover(box, { items: "li > button" });
  const selected = useRectOf(box, "button[aria-current='true']", chosen);
  return <div ref={box} className={cx(styles.listBox, styles.listMoving)} {...hover.handlers}>
    <Fill rect={selected} className={styles.selectedFill} />
    <FluidHoverHighlight hover={hover} className={styles.hoverFill} />
    <SelectableList label="Reports"><Rows chosen={chosen} choose={setChosen} /></SelectableList>
  </div>;
}

// ---------------------------------------------------------------------------------------------------------------------
// Pagination (the quiet window from the pagination lab)
// ---------------------------------------------------------------------------------------------------------------------

const pageCount = 24;

function Pages({ moving }: { moving?: boolean }) {
  const [page, setPage] = useState(3);
  const go = (n: number) => setPage(Math.min(pageCount, Math.max(1, n)));
  const start = Math.max(1, Math.min(pageCount - 4, page - 2));
  const [last, setLast] = useState(start);
  const [shift, setShift] = useState(0);
  if (last !== start) { setShift(Math.sign(start - last)); setLast(start); }
  const nav = useRef<HTMLElement>(null);
  const current = useRectOf(nav, "[aria-current='page']", `${page}`);
  const reduced = useReducedMotion() ?? false;
  const numbers = Array.from({ length: 5 }, (_, i) => start + i);
  return <nav ref={nav} className={cx(styles.pages, moving && styles.pagesMoving)} aria-label="Invoice pages">
    {moving ? <Fill rect={current} className={styles.pageFill} /> : null}
    <button type="button" className={styles.arrow} disabled={page <= 1} onClick={() => go(page - 1)} aria-label="Previous page"><ChevronLeft className={styles.chevSquare} aria-hidden="true" /></button>
    {moving
      ? <AnimatePresence mode="popLayout" initial={false} custom={shift}>
        {numbers.map(n => <motion.button key={n} type="button" className={styles.num} aria-current={n === page ? "page" : undefined} aria-label={`Page ${n}`} onClick={() => go(n)}
          layout={reduced ? false : "position"} custom={shift}
          initial={reduced ? false : { opacity: 0, x: 8 * shift }} animate={{ opacity: 1, x: 0 }}
          exit={reduced ? undefined : { opacity: 0, x: -8 * shift, transition: motionTokens.spring.moderate.exit }}
          transition={reduced ? { duration: 0 } : motionTokens.spring.moderate}>{n}</motion.button>)}
      </AnimatePresence>
      : numbers.map(n => <button key={n} type="button" className={styles.num} aria-current={n === page ? "page" : undefined} aria-label={`Page ${n}`} onClick={() => go(n)}>{n}</button>)}
    <button type="button" className={styles.arrow} disabled={page >= pageCount} onClick={() => go(page + 1)} aria-label="Next page"><ChevronRight className={styles.chevSquare} aria-hidden="true" /></button>
  </nav>;
}

// ---------------------------------------------------------------------------------------------------------------------
// Metric card (the quiet card from the metric card lab)
// ---------------------------------------------------------------------------------------------------------------------

const weeks = [
  { value: 1284, change: "+12.4%" },
  { value: 1412, change: "+10.0%" },
  { value: 1196, change: "−15.3%" },
];
const fmt = (n: number) => Math.round(n).toLocaleString("en-GB");

/** A number that counts to each new value on Silicon UI's expressive spring (the tier for counters). */
function Counting({ value }: { value: number }) {
  const reduced = useReducedMotion() ?? false;
  const shown = useMotionValue(value);
  const text = useTransform(shown, fmt);
  useEffect(() => {
    if (reduced) { shown.jump(value); return; }
    const controls = animate(shown, value, motionTokens.spring.expressive);
    return () => controls.stop();
  }, [value, reduced, shown]);
  return <motion.span>{text}</motion.span>;
}

function Metric({ week, moving }: { week: typeof weeks[number]; moving?: boolean }) {
  const tone: ChipTone = week.change.startsWith("+") ? "green" : "coral";
  return <article className={styles.card}>
    <span className={styles.metricLabel}>Resolved tickets</span>
    <div className={styles.figure}>
      <span className={styles.value}>{moving ? <Counting value={week.value} /> : fmt(week.value)}</span>
      <Chip size={20} tone={tone} className={styles.change}>{moving ? <TextMorph>{week.change}</TextMorph> : week.change}</Chip>
    </div>
    <p className={styles.context}>Tickets resolved by silicons this week</p>
  </article>;
}

function Metrics() {
  const [index, setIndex] = useState(0);
  const week = weeks[index]!;
  return <div className={styles.metrics}>
    <div className={styles.pair}>
      <div className={styles.side}><span className={styles.sideHead}>Now</span><Metric week={week} /></div>
      <div className={styles.side}><span className={styles.sideHead}>With motion</span><Metric week={week} moving /></div>
    </div>
    <Button size="xs" variant="soft" onClick={() => setIndex(i => (i + 1) % weeks.length)}>Next week</Button>
  </div>;
}

// ---------------------------------------------------------------------------------------------------------------------

function Pair({ without, withMotion }: { without: ReactNode; withMotion: ReactNode }) {
  return <div className={styles.pair}>
    <div className={styles.side}><span className={styles.sideHead}>Now</span><div className={styles.stage}>{without}</div></div>
    <div className={styles.side}><span className={styles.sideHead}>With motion</span><div className={styles.stage}>{withMotion}</div></div>
  </div>;
}

const sections: { title: string; note: string; body: ReactNode }[] = [
  {
    title: "Filter toolbar",
    note: "Pick a value, then pick another. With motion: the value morphs letter by letter as the chip springs to its new width (TextMorph); a hairline chip eases to its tint when it gets a value; the menu rises 4px and fades in (CSS on the native popover); one highlight glides between the menu's rows for the pointer and jumps for the keyboard (fluid hover, as every Silicon UI menu); Clear springs in and out.",
    body: <Pair without={<FilterToday />} withMotion={<FilterMoving />} />,
  },
  {
    title: "List row",
    note: "Move the pointer down the list, then pick rows. With motion: one hover fill glides between rows (fluid hover, the fast tier), and the selected fill springs from the old row to the new one (the moderate tier), instead of each row lighting up on its own.",
    body: <Pair without={<ListToday />} withMotion={<ListMoving />} />,
  },
  {
    title: "Pagination",
    note: "Step through the pages with the arrows. With motion: the current page's fill springs to the new page; when the window of numbers moves, the numbers slide 8px and fade, a calm version of today's belt.",
    body: <Pair without={<Pages />} withMotion={<Pages moving />} />,
  },
  {
    title: "Metric card",
    note: "Press Next week. With motion: the number counts to its new value on the expressive spring (the tier Silicon UI keeps for counters) and the change morphs letter by letter; no blur, and nothing moves when you first arrive.",
    body: <Metrics />,
  },
];

/** Motion lab: each piece now, and with Silicon UI's motion. Not linked from the site. */
export default function MotionLab() {
  return <main className={styles.page}>
    <header className={styles.head}>
      <h1>Motion lab</h1>
      <p>Today&apos;s redesigns shipped or were drawn with no motion. Silicon UI&apos;s history adds and refines motion, so each piece is shown as it is now and with Silicon UI&apos;s motion: its spring tiers, the gliding highlight, morphing text and counters. Reduced motion turns it off, as everywhere.</p>
    </header>
    {sections.map(s => <section key={s.title} className={styles.section}>
      <h2>{s.title}</h2>
      <p>{s.note}</p>
      {s.body}
    </section>)}
  </main>;
}
