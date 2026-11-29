"use client";

import { useState } from "react";
import { Building2, ChevronDown, CircleDot, User, X } from "lucide-react";

import { Button } from "@/registry/components/button/button";
import { ChipButton } from "@/registry/components/chip/chip";
import { DropdownMenuContent, DropdownMenuItem, DropdownMenuRadioGroup, DropdownMenuRadioItem, DropdownMenuRoot, DropdownMenuSeparator, DropdownMenuTrigger } from "@/registry/components/dropdown-menu/dropdown-menu";
import FilterToolbar, { FilterMenu, type FilterChip, type FilterField, type FilterOption } from "@/registry/components/filter-toolbar/filter-toolbar";
import { people } from "@/lib/media";
import styles from "./page.module.css";
import { FieldChips, IconChips, OneButton, QuietLine, useCompactFilters } from "./compact";

/** The docs demo's fields and starting filters, so every version shows the same thing. */
const fields: FilterField[] = [
  { id: "status", label: "Status", icon: <CircleDot size={16} />, options: [{ value: "Open", hint: 42 }, { value: "Escalated", hint: 7 }, { value: "Resolved", hint: 318 }] },
  { id: "department", label: "Department", icon: <Building2 size={16} />, options: ["Customer success", "Finance", "Operations", "Sales"] },
  { id: "assignee", label: "Assignee", icon: <User size={16} />, options: ["Support desk silicon", ...people.slice(0, 4).map(entry => entry.name)] },
];
const initial: FilterChip[] = [
  { id: "status", label: "Status", value: "Escalated" },
  { id: "department", label: "Department", value: "Finance" },
];
const values = (field: FilterField) => field.options.map(entry => typeof entry === "string" ? entry : (entry as FilterOption).label ?? (entry as FilterOption).value);
const fieldOf = (id: string) => fields.find(field => field.id === id)!;

/** State every version shares the shape of: one value per field; a second pick replaces the first. */
function useFilters() {
  const [filters, setFilters] = useState(initial);
  return {
    filters,
    set: (chip: FilterChip) => setFilters(list => list.some(entry => entry.id === chip.id) ? list.map(entry => entry.id === chip.id ? chip : entry) : [...list, chip]),
    remove: (id: string) => setFilters(list => list.filter(entry => entry.id !== id)),
    clear: () => setFilters([]),
    reset: () => setFilters(initial),
  };
}

/** 1 · Today: Silicon UI's FilterToolbar as it ships. */
function Today() {
  const f = useFilters();
  return <FilterToolbar filters={f.filters} onRemove={f.remove} onClearAll={f.clear} addFilter={{ fields, onAdd: f.set }} />;
}

/** The Add filter menu, first in the line. */
function Add({ f }: { f: ReturnType<typeof useFilters> }) {
  return <FilterMenu fields={fields} align="start" active={f.filters} onSelect={f.set} />;
}

function ClearAll({ f }: { f: ReturnType<typeof useFilters> }) {
  return f.filters.length > 1 ? <Button size="sm" variant="ghost" onClick={f.clear}>Clear all</Button> : null;
}

/** 2 · Workbench's line: Add filter first, a tinted chip per filter, pressing a chip removes it. */
function WorkbenchLine() {
  const f = useFilters();
  return <div className={styles.line} role="group" aria-label="Filters">
    <Add f={f} />
    {f.filters.map(chip => <ChipButton key={chip.id} size={32} className={styles.tag} aria-label={`Remove ${chip.label}: ${chip.value}`} onClick={() => f.remove(chip.id)}>
      <span className={styles.field}>{chip.label}</span>{chip.value}<X aria-hidden className={styles.chev} />
    </ChipButton>)}
    <ClearAll f={f} />
  </div>;
}

/** A filter's values as a radio menu, opened from `trigger`; `remove` adds Remove filter at its foot. */
function ValueMenu({ chip, f, trigger, remove }: { chip: FilterChip; f: ReturnType<typeof useFilters>; trigger: React.ReactElement; remove?: boolean }) {
  const field = fieldOf(chip.id);
  return <DropdownMenuRoot>
    <DropdownMenuTrigger asChild>{trigger}</DropdownMenuTrigger>
    <DropdownMenuContent align="start">
      <DropdownMenuRadioGroup value={chip.value} onValueChange={value => f.set({ ...chip, value })}>
        {values(field).map(value => <DropdownMenuRadioItem key={value} value={value}>{value}</DropdownMenuRadioItem>)}
      </DropdownMenuRadioGroup>
      {remove ? <><DropdownMenuSeparator /><DropdownMenuItem destructive icon={<X size={16} />} onSelect={() => f.remove(chip.id)}>Remove filter</DropdownMenuItem></> : null}
    </DropdownMenuContent>
  </DropdownMenuRoot>;
}

/** 3 · Split chip: the value opens its menu to change it in place; the × beside it removes it. */
function SplitChip() {
  const f = useFilters();
  return <div className={styles.line} role="group" aria-label="Filters">
    <Add f={f} />
    {f.filters.map(chip => <span key={chip.id} className={styles.split}>
      <ValueMenu chip={chip} f={f} trigger={<ChipButton size={32} className={styles.splitValue} aria-label={`${chip.label}: ${chip.value}. Change`}>
        <span className={styles.field}>{chip.label}</span>{chip.value}
      </ChipButton>} />
      <ChipButton size={32} className={styles.splitX} icon={<X />} iconOnly onClick={() => f.remove(chip.id)}>{`Remove ${chip.label}`}</ChipButton>
    </span>)}
    <ClearAll f={f} />
  </div>;
}

/** 4 · Chip opens a menu: the whole chip opens its values, with Remove filter at the foot. */
function MenuChip() {
  const f = useFilters();
  return <div className={styles.line} role="group" aria-label="Filters">
    <Add f={f} />
    {f.filters.map(chip => <ValueMenu key={chip.id} chip={chip} f={f} remove trigger={<ChipButton size={32} className={styles.tag} aria-label={`${chip.label}: ${chip.value}`}>
      <span className={styles.field}>{chip.label}</span>{chip.value}<ChevronDown aria-hidden className={styles.chev} />
    </ChipButton>} />)}
    <ClearAll f={f} />
  </div>;
}

/** Each compact version keeps its own filters. */
function compact(View: typeof QuietLine) {
  return function Compact() { const f = useCompactFilters(initial); return <View fields={fields} f={f} />; };
}

const compactVersions = [
  { n: 5, title: "Quiet line", note: "Version 4 at the compact size: 24px tinted chips with 12px type, \"Status Escalated ▾\"; + Filter first and quiet, Clear last. Menus are native HTML popovers.", View: compact(QuietLine) },
  { n: "5b", title: "Quiet line, roomier", note: "5 with its type on one baseline, the chevron centred on the capitals, the plus's own blank space taken out of + Filter's start, and more room: 8px between controls, 10px at a chip's ends, 32px menu rows.", View: compact((props: Parameters<typeof QuietLine>[0]) => <QuietLine {...props} roomy roomyMenu />) },
  { n: "5c", title: "Roomier chips, 5's menus", note: "5b's line (one baseline, the chevron centred on the capitals, + Filter optically centred, 8px between controls, 10px at a chip's ends, 5px between field, value and chevron) with 5's menus: 24px rows.", View: compact((props: Parameters<typeof QuietLine>[0]) => <QuietLine {...props} roomy />) },
  { n: "5d", title: "No tick", note: "5c with the picked value shown by its row's fill and semibold label instead of a tick at the end, so no count moves; the chevron is now the same in every version: the text's size + 2px, as thick as the medium text, centred on the capitals.", View: compact((props: Parameters<typeof QuietLine>[0]) => <QuietLine {...props} roomy refined />) },
  { n: 6, title: "Icons for fields", note: "The densest: hairline chips with the field's icon and the value alone (the field is the chip's name and tooltip). Filter is an icon. With 5d's line, chips and menus.", View: compact(IconChips) },
  { n: 7, title: "Every field, always there", note: "No Add filter: one chip per field, a hairline \"Status ▾\" until it has a value, then tinted \"Status Escalated ▾\". The menu starts with Any status. As Gmail's search chips and Vercel's toolbars. With 5d's line, chips and menus.", View: compact(FieldChips) },
  { n: 8, title: "One button", note: "One soft \"Filter 2\" button; its panel shows every field with its values as chips. For pages where the line has no room. As Notion's and most phone apps' filter panels. With 5d's spacing; the count nests in the button, 2px from its end.", View: compact(OneButton) },
];

const versions = [
  { n: 1, title: "FilterToolbar, as it now ships", note: "This renders Silicon UI's FilterToolbar from source, which is now version 7 below (0.9.0). Before 0.9.0 it was outlined pills in a box with Add filter and Clear all at the end.", View: Today },
  { n: 2, title: "Workbench's line", note: "Add filter first, a tinted chip per filter (Field · Value ×), no box, Clear all from two filters. Pressing a chip removes it.", View: WorkbenchLine },
  { n: 3, title: "Split chip", note: "As 2, but the chip has two parts: the value opens its menu to change it in place, the × removes it.", View: SplitChip },
  { n: 4, title: "Chip opens a menu", note: "As 2, but pressing the chip opens its values, with Remove filter at the foot; a chevron says it opens.", View: MenuChip },
];

/** Filter toolbar lab: every version side by side. Not linked from the site. */
export default function FiltersLab() {
  return <main className={styles.page}>
    <header className={styles.head}>
      <h1>Filter toolbar lab</h1>
      <p>Each version starts with Status · Escalated and Department · Finance, from the docs demo. Try adding, changing and removing filters.</p>
    </header>
    {versions.map(({ n, title, note, View }) => <section key={n} className={styles.version} aria-labelledby={`v${n}`}>
      <h2 id={`v${n}`}><span className={styles.n}>{n}</span>{title}</h2>
      <p>{note}</p>
      <div className={styles.stage}><View /></div>
    </section>)}
    <h2 className={styles.sub}>Compact, with native menus</h2>
    {compactVersions.map(({ n, title, note, View }) => <section key={n} className={styles.version} aria-labelledby={`v${n}`}>
      <h2 id={`v${n}`}><span className={styles.n}>{n}</span>{title}</h2>
      <p>{note}</p>
      <div className={styles.stage}><View /></div>
    </section>)}
  </main>;
}
