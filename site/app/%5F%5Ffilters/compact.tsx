"use client";

/*
 * Compact versions (5 to 8). Every menu here is plain HTML: the chip is a <button popovertarget>, the menu a popover
 * element in the top layer, placed with CSS anchor positioning. Opening, closing, Escape and clicking outside are the
 * browser's; picking a value is a button with popovertargetaction="hide", so the only script is the filter state.
 * Everything is 24px (the xs control) with 12px type, the way Workbench's actions lab settled on 12 medium grey.
 */

import { useId, useState, type CSSProperties, type ReactNode } from "react";
import { Check, ChevronDown, ListFilter, Plus, X } from "lucide-react";

import { Button } from "@/registry/components/button/button";
import { Chip, ChipButton } from "@/registry/components/chip/chip";
import type { FilterChip, FilterField, FilterOption } from "@/registry/components/filter-toolbar/filter-toolbar";
import styles from "./page.module.css";

type Filters = ReturnType<typeof useCompactFilters>;
const optionsOf = (field: FilterField) => field.options.map(entry => typeof entry === "string" ? { value: entry } : entry as FilterOption);

export function useCompactFilters(initial: FilterChip[]) {
  const [filters, setFilters] = useState(initial);
  return {
    filters,
    valueOf: (id: string) => filters.find(entry => entry.id === id)?.value,
    set: (field: FilterField, value: string) => setFilters(list => list.some(entry => entry.id === field.id) ? list.map(entry => entry.id === field.id ? { ...entry, value } : entry) : [...list, { id: field.id, label: field.label, value }]),
    remove: (id: string) => setFilters(list => list.filter(entry => entry.id !== id)),
    clear: () => setFilters([]),
  };
}

/** A popover menu anchored under its trigger: an id for popovertarget and the style that ties the two. */
function useAnchor() {
  const id = `m${useId().replace(/[^a-zA-Z0-9]/g, "")}`;
  return { id, trigger: { popoverTarget: id, style: { anchorName: `--${id}` } as CSSProperties }, menu: { id, popover: "auto" as const, style: { positionAnchor: `--${id}` } as CSSProperties } };
}

/** A field's values as a native menu: each value hides the menu as it picks; the current one has a check. */
function ValueList({ field, f, menuId, any, remove }: { field: FilterField; f: Filters; menuId: string; any?: boolean; remove?: boolean }) {
  const current = f.valueOf(field.id);
  return <>
    <div className={styles.menuHead}>{field.label}</div>
    {any ? <MenuButton menuId={menuId} checked={!current} onClick={() => f.remove(field.id)}>Any {field.label.toLowerCase()}</MenuButton> : null}
    {optionsOf(field).map(option => <MenuButton key={option.value} menuId={menuId} checked={current === option.value} hint={option.hint} onClick={() => f.set(field, option.value)}>{option.label ?? option.value}</MenuButton>)}
    {remove && current ? <><hr className={styles.menuRule} /><MenuButton menuId={menuId} icon={<X />} onClick={() => f.remove(field.id)}>Remove filter</MenuButton></> : null}
  </>;
}

function MenuButton({ menuId, checked, hint, icon, onClick, children }: { menuId: string; checked?: boolean; hint?: ReactNode; icon?: ReactNode; onClick: () => void; children: ReactNode }) {
  return <button type="button" className={styles.menuItem} popoverTarget={menuId} popoverTargetAction="hide" aria-pressed={checked ?? undefined} onClick={onClick}>
    {icon ? <span className={styles.menuIcon} aria-hidden="true">{icon}</span> : null}
    <span className={styles.menuLabel}>{children}</span>
    {hint !== undefined ? <span className={styles.menuHint}>{hint}</span> : null}
    {checked ? <Check className={styles.menuCheck} aria-hidden="true" /> : null}
  </button>;
}

/** Add filter as a native menu: the fields, each opening its values in a second popover beside it. */
function AddFilter({ fields, f, iconOnly, className }: { fields: FilterField[]; f: Filters; iconOnly?: boolean; className?: string }) {
  const a = useAnchor();
  return <>
    <Button size="xs" variant="ghost" className={className} {...a.trigger} aria-label={iconOnly ? "Add filter" : undefined}>
      {iconOnly ? <ListFilter aria-hidden="true" /> : <><Plus aria-hidden="true" /> Filter</>}
    </Button>
    <div {...a.menu} className={styles.menu}>
      {fields.map(field => <FieldRow key={field.id} field={field} f={f} parent={a.id} />)}
    </div>
  </>;
}

function FieldRow({ field, f, parent }: { field: FilterField; f: Filters; parent: string }) {
  const a = useAnchor();
  return <>
    <button type="button" className={styles.menuItem} {...a.trigger}>
      <span className={styles.menuIcon} aria-hidden="true">{field.icon}</span>
      <span className={styles.menuLabel}>{field.label}</span>
      {f.valueOf(field.id) ? <span className={styles.menuHint}>{f.valueOf(field.id)}</span> : null}
    </button>
    <div {...a.menu} className={`${styles.menu} ${styles.menuSide}`} data-parent={parent}>
      <ValueList field={field} f={f} menuId={parent} />
    </div>
  </>;
}

/** Versions 6 to 8 take 5d's line: one baseline, roomier chips, 8px gaps, the fill marker and the weightier chevron. */
const refinedLine = [styles.compact, styles.roomy, styles.refined].join(" ");

function Clear({ f, min = 2, className }: { f: Filters; min?: number; className?: string }) {
  return f.filters.length >= min ? <Button size="xs" variant="ghost" className={className} onClick={f.clear}>Clear</Button> : null;
}

/**
 * 5 · Quiet line: 24px tinted chips, "Field Value ▾"; + Filter first, Clear last.
 * 5b (`roomy`): the same line with its type on one baseline (every label at the body line height, so the caps sit on
 * the box's middle), the chevron centred on the caps, the plus's own blank space taken out of the button's start, and
 * more room: 8px between controls, 10px at a chip's ends; `roomyMenu` also gives its menus 32px rows.
 * 5c: 5b's line with 5's menus.
 * 5d (`refined`): 5c with the picked value marked by its row's fill instead of a check, and a 14px chevron at 1.25px.
 */
export function QuietLine({ fields, f, roomy, roomyMenu, refined }: { fields: FilterField[]; f: Filters; roomy?: boolean; roomyMenu?: boolean; refined?: boolean }) {
  return <div className={[styles.compact, roomy && styles.roomy, roomyMenu && styles.roomyMenu, refined && styles.refined].filter(Boolean).join(" ")} role="group" aria-label="Filters">
    <AddFilter fields={fields} f={f} className={roomy ? styles.addR : undefined} />
    {f.filters.map(chip => <ChipMenu key={chip.id} field={fields.find(x => x.id === chip.id)!} f={f}>
      {props => <ChipButton size={24} {...props} className={roomy ? styles.chipR : undefined} aria-label={`${chip.label}: ${chip.value}`}>
        <span className={styles.label}>{chip.label}</span>{roomy ? null : " "}{chip.value}<ChevronDown className={styles.chev} aria-hidden="true" />
      </ChipButton>}
    </ChipMenu>)}
    <Clear f={f} className={roomy ? styles.clearR : undefined} />
  </div>;
}

/** A chip and its native value menu; `children` draws the chip with the trigger's props. */
function ChipMenu({ field, f, any, children }: { field: FilterField; f: Filters; any?: boolean; children: (props: ReturnType<typeof useAnchor>["trigger"]) => ReactNode }) {
  const a = useAnchor();
  return <>
    {children(a.trigger)}
    <div {...a.menu} className={styles.menu}><ValueList field={field} f={f} menuId={a.id} any={any} remove={!any} /></div>
  </>;
}

/** 6 · Icons for fields: hairline chips with the field's icon and the value alone, the densest; the field is its name. */
export function IconChips({ fields, f }: { fields: FilterField[]; f: Filters }) {
  return <div className={refinedLine} role="group" aria-label="Filters">
    <AddFilter fields={fields} f={f} iconOnly />
    {f.filters.map(chip => {
      const field = fields.find(x => x.id === chip.id)!;
      return <ChipMenu key={chip.id} field={field} f={f}>
        {props => <ChipButton size={24} variant="ring" icon={field.icon} {...props} className={styles.chipR} aria-label={`${chip.label}: ${chip.value}`} title={chip.label}>{chip.value}</ChipButton>}
      </ChipMenu>;
    })}
    <Clear f={f} className={styles.clearR} />
  </div>;
}

/** 7 · Every field, always there: one chip per field, quiet until it has a value, then tinted with it. No Add filter. */
export function FieldChips({ fields, f }: { fields: FilterField[]; f: Filters }) {
  return <div className={refinedLine} role="group" aria-label="Filters">
    {fields.map(field => {
      const value = f.valueOf(field.id);
      return <ChipMenu key={field.id} field={field} f={f} any>
        {props => <ChipButton size={24} variant={value ? "tint" : "ring"} {...props} className={styles.chipR} aria-label={value ? `${field.label}: ${value}` : `${field.label}: any`}>
          {value ? <><span className={styles.label}>{field.label}</span>{value}</> : field.label}<ChevronDown className={styles.chev} aria-hidden="true" />
        </ChipButton>}
      </ChipMenu>;
    })}
    <Clear f={f} min={1} className={styles.clearR} />
  </div>;
}

/** 8 · One button: "Filter 2" opens a panel with every field and its values as chips; the page keeps one control. */
export function OneButton({ fields, f }: { fields: FilterField[]; f: Filters }) {
  const a = useAnchor();
  const count = f.filters.length;
  return <div className={refinedLine}>
    <Button size="xs" variant="soft" className={count ? `${styles.addR} ${styles.countBtn}` : styles.addR} {...a.trigger}>
      <ListFilter aria-hidden="true" /> Filter{count ? <Chip size={20} tone="blue" shape="pill" className={styles.count}>{String(count)}</Chip> : null}
    </Button>
    <div {...a.menu} className={`${styles.menu} ${styles.panel}`} aria-label="Filters">
      {fields.map(field => <div key={field.id} className={styles.panelField} role="group" aria-label={field.label}>
        <div className={styles.menuHead}>{field.label}</div>
        <div className={styles.panelValues}>
          {optionsOf(field).map(option => {
            const on = f.valueOf(field.id) === option.value;
            return <ChipButton key={option.value} size={24} variant={on ? "tint" : "ring"} tone={on ? "blue" : "neutral"} aria-pressed={on} className={styles.chipR}
              onClick={() => on ? f.remove(field.id) : f.set(field, option.value)}>{option.label ?? option.value}</ChipButton>;
          })}
        </div>
      </div>)}
      {count ? <div className={styles.panelFoot}><Button size="xs" variant="ghost" className={styles.clearR} onClick={f.clear}>Clear all</Button></div> : null}
    </div>
  </div>;
}
