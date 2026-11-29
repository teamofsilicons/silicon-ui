"use client";

import { useState } from "react";
import { Building2, ChevronDown, CircleDot, User, X } from "lucide-react";

import { Button } from "@/registry/components/button/button";
import { ChipButton } from "@/registry/components/chip/chip";
import { DropdownMenuContent, DropdownMenuItem, DropdownMenuRadioGroup, DropdownMenuRadioItem, DropdownMenuRoot, DropdownMenuSeparator, DropdownMenuTrigger } from "@/registry/components/dropdown-menu/dropdown-menu";
import FilterToolbar, { FilterMenu, type FilterChip, type FilterField, type FilterOption } from "@/registry/components/filter-toolbar/filter-toolbar";
import { people } from "@/lib/media";
import { PageBar } from "@/registry/components/page-bar/page-bar";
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
  { n: 5, title: "Quiet line", note: "Version 4 at 24px.", View: compact(QuietLine) },
  { n: "5b", title: "Quiet line, roomier", note: "One baseline, centred chevron, more room, 32px menu rows.", View: compact((props: Parameters<typeof QuietLine>[0]) => <QuietLine {...props} roomy roomyMenu />) },
  { n: "5c", title: "Roomier chips, 5's menus", note: "5b's chips, 5's menus.", View: compact((props: Parameters<typeof QuietLine>[0]) => <QuietLine {...props} roomy />) },
  { n: "5d", title: "No tick", note: "The picked value as a row fill, not a tick.", View: compact((props: Parameters<typeof QuietLine>[0]) => <QuietLine {...props} roomy refined />) },
  { n: 6, title: "Icons for fields", note: "Field icon and value only.", View: compact(IconChips) },
  { n: 7, title: "Every field, always there", note: "Shipped in 0.9.0.", View: compact(FieldChips) },
  { n: 8, title: "One button", note: "One button, a panel of every field.", View: compact(OneButton) },
];

const versions = [
  { n: 1, title: "FilterToolbar, as it now ships", note: "The component from source (version 7).", View: Today },
  { n: 2, title: "Workbench's line", note: "Tinted chips; pressing removes.", View: WorkbenchLine },
  { n: 3, title: "Split chip", note: "Value opens a menu; × removes.", View: SplitChip },
  { n: 4, title: "Chip opens a menu", note: "The chip opens its values.", View: MenuChip },
];

/** Filter toolbar lab: every version side by side. Not linked from the site. */
export default function FiltersLab() {
  return <>
  <PageBar title="Filter toolbar" />
  <main className={styles.page}>
    {versions.map(({ n, title, note, View }) => <section key={n} className={styles.version} aria-labelledby={`v${n}`}>
      <h2 id={`v${n}`}><span className={styles.n}>{n}</span>{title}</h2>
      <p>{note}</p>
      <div className={styles.stage}><View /></div>
    </section>)}
    <h2 className={styles.sub}>Compact</h2>
    {compactVersions.map(({ n, title, note, View }) => <section key={n} className={styles.version} aria-labelledby={`v${n}`}>
      <h2 id={`v${n}`}><span className={styles.n}>{n}</span>{title}</h2>
      <p>{note}</p>
      <div className={styles.stage}><View /></div>
    </section>)}
  </main>
  </>;
}
