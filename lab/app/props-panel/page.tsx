"use client";

/*
 * Props panel lab: the docs site's props panel (site/components/controls.tsx), live on a real Button. Version 1 is the
 * panel as it ships; 2 to 5 are four other ways to try a component's props. Every version reads props as plain words.
 */

import { useState } from "react";
import type { ReactNode } from "react";
import { Check, ChevronDown, Save } from "lucide-react";

import { Button } from "@/registry/components/button/button";
import type { ButtonShape, ButtonSize, ButtonVariant } from "@/registry/components/button/button";
import { DropdownMenuContent, DropdownMenuRadioGroup, DropdownMenuRadioItem, DropdownMenuRoot, DropdownMenuTrigger } from "@/registry/components/dropdown-menu/dropdown-menu";
import { Input } from "@/registry/components/input/input";
import { Switch } from "@/registry/components/switch/switch";
import { CopyButton } from "@/registry/components/copy-button/copy-button";
import { Controls } from "../../../site/components/controls";
import type { PropDoc } from "../../../site/lib/catalog";
import { LabPage } from "../../components/lab-page";
import s from "./page.module.css";

/* ─── One Button, its props, and the words for them ─────────────────────────────────────────────── */

type Values = { children: string; variant: ButtonVariant; size: ButtonSize; shape: ButtonShape; loading: boolean; disabled: boolean; muted: boolean };
const initial: Values = { children: "Save changes", variant: "primary", size: "md", shape: "soft", loading: false, disabled: false, muted: false };
type EnumName = "variant" | "size" | "shape";
type FlagName = "loading" | "disabled" | "muted";

const enums: { name: EnumName; words: string; options: string[] }[] = [
  { name: "variant", words: "Variant", options: ["primary", "secondary", "soft", "ghost", "danger", "link"] },
  { name: "size", words: "Size", options: ["xs", "sm", "md", "lg"] },
  { name: "shape", words: "Shape", options: ["soft", "pill"] },
];
const flags: { name: FlagName; words: string }[] = [
  { name: "loading", words: "Loading" },
  { name: "disabled", words: "Disabled" },
  { name: "muted", words: "Muted" },
];
/** An option in plain words: `primary` reads "Primary"; sizes stay as they are written. */
const optionWords = (name: EnumName, option: string) => name === "size" ? option : option[0]!.toUpperCase() + option.slice(1);

function useButton() {
  const [values, setValues] = useState<Values>(initial);
  const set = <K extends keyof Values>(name: K, value: Values[K]) => setValues(v => ({ ...v, [name]: value }));
  const view = (v: Partial<Values> = {}) => { const p = { ...values, ...v }; return <Button variant={p.variant} size={p.size} shape={p.shape} loading={p.loading} disabled={p.disabled} muted={p.muted}><Save size={16} aria-hidden="true" />{p.children}</Button>; };
  return { values, set, view, reset: () => setValues(initial), changed: JSON.stringify(values) !== JSON.stringify(initial) };
}

/** The dotted stage a preview sits on, as on the docs site. */
const Stage = ({ children, h = 220 }: { children: ReactNode; h?: number | "fill" }) => <div className={s.stage} style={h === "fill" ? undefined : { height: h }}>{children}</div>;

/* ─── 1: as it ships ─────────────────────────────────────────────────────────────────────────────── */

const docs: PropDoc[] = [
  { name: "children", type: "ReactNode", required: false, default: null, description: "The button's words.", control: { kind: "string" } },
  ...enums.map(e => ({ name: e.name, type: "string", required: false, default: null, description: "", control: { kind: "enum" as const, options: e.options } })),
  ...flags.map(f => ({ name: f.name, type: "boolean", required: false, default: null, description: "", control: { kind: "boolean" as const } })),
];

function Inspector() {
  const b = useButton();
  // The panel's values are only what differs from the start, so Reset shows once something changes.
  const changes = Object.fromEntries(Object.entries(b.values).filter(([k, v]) => initial[k as keyof Values] !== v));
  return <div className={s.frame}>
    <Stage>{b.view()}</Stage>
    <Controls docs={docs} base={initial} values={changes} onChange={v => { b.reset(); for (const [k, x] of Object.entries(v)) if (x !== undefined) b.set(k as keyof Values, x as never); }} events={[]} hasCallbacks={false} onClearEvents={() => {}} />
  </div>;
}

/* ─── 2: a column beside the stage, grouped ──────────────────────────────────────────────────────── */

function Beside() {
  const b = useButton();
  const group = (title: string, children: ReactNode) => <section className={s.group}><h4>{title}</h4>{children}</section>;
  return <div className={s.beside}>
    <Stage h="fill">{b.view()}</Stage>
    <aside className={s.column}>
      {group("Words", <label className={s.field}><span>Label</span><Input label="Label" value={b.values.children} onChange={e => b.set("children", e.target.value)} /></label>)}
      {group("Look", enums.map(e => <div key={e.name} className={s.field}><span>{e.words}</span>
        <div className={s.wrap}>{e.options.map(o => <button key={o} type="button" className={s.option} data-on={b.values[e.name] === o || undefined} onClick={() => b.set(e.name, o as never)}>{optionWords(e.name, o)}</button>)}</div>
      </div>))}
      {group("State", flags.map(f => <label key={f.name} className={s.toggle}><span>{f.words}</span><Switch aria-label={f.words} checked={b.values[f.name]} onCheckedChange={c => b.set(f.name, c)} /></label>))}
    </aside>
  </div>;
}

/* ─── 3: pick by picture ─────────────────────────────────────────────────────────────────────────── */

function Pictures() {
  const b = useButton();
  return <div className={s.frame}>
    <Stage>{b.view()}</Stage>
    <div className={s.pictures}>
      {enums.map(e => <div key={e.name} className={s.pictureRow}>
        <span className={s.rowName}>{e.words}</span>
        <div className={s.tiles} role="radiogroup" aria-label={e.words}>{e.options.map(o => <div key={o} role="radio" tabIndex={0} className={s.tile} aria-checked={b.values[e.name] === o} data-on={b.values[e.name] === o || undefined} onClick={() => b.set(e.name, o as never)} onKeyDown={k => { if (k.key === "Enter" || k.key === " ") { k.preventDefault(); b.set(e.name, o as never); } }} aria-label={`${e.words}: ${optionWords(e.name, o)}`}>
          <span className={s.tileView} inert>{b.view({ [e.name]: o, loading: false, children: "Save" })}</span>
          <span className={s.tileName}>{optionWords(e.name, o)}</span>
        </div>)}</div>
      </div>)}
      <div className={s.pictureRow}>
        <span className={s.rowName}>State</span>
        <div className={s.flagRow}>{flags.map(f => <label key={f.name} className={s.toggle}><span>{f.words}</span><Switch aria-label={f.words} checked={b.values[f.name]} onCheckedChange={c => b.set(f.name, c)} /></label>)}</div>
      </div>
    </div>
  </div>;
}

/* ─── 4: written as code ─────────────────────────────────────────────────────────────────────────── */

/* The usage snippet as the site's code block draws it, where every value is a control: a string opens a menu, a
   boolean flips between false and true, and the words are typed in place. A dotted underline marks what changes. */
function Pick({ name, value, options, onPick }: { name: EnumName; value: string; options: string[]; onPick: (v: string) => void }) {
  return <DropdownMenuRoot>
    <DropdownMenuTrigger asChild><button type="button" className={`${s.value} ${s.string}`}>{`"${value}"`}</button></DropdownMenuTrigger>
    <DropdownMenuContent align="start">
      <DropdownMenuRadioGroup value={value} onValueChange={onPick}>{options.map(o => <DropdownMenuRadioItem key={o} value={o}>{optionWords(name, o)}</DropdownMenuRadioItem>)}</DropdownMenuRadioGroup>
    </DropdownMenuContent>
  </DropdownMenuRoot>;
}

function AsCode() {
  const b = useButton();
  const attr = (name: string, value: ReactNode, last = false) => <div key={name} className={s.indent}><span className={s.prop}>{name}</span><span className={s.punct}>=</span>{value}{last && <span className={s.punct}>&gt;</span>}</div>;
  const usage = `<Button ${enums.map(e => `${e.name}="${b.values[e.name]}"`).join(" ")}${flags.filter(f => b.values[f.name]).map(f => ` ${f.name}`).join("")}>${b.values.children}</Button>`;
  return <div className={s.frame}>
    <Stage>{b.view()}</Stage>
    <div className={s.code}>
      <header className={s.codeHead}><span>Click an underlined value to change it</span><CopyButton value={usage} label="Copy code" variant="soft" size="xs" shape="pill" /></header>
      <div className={s.pre} role="group" aria-label="Usage">
        <div><span className={s.punct}>&lt;</span><span className={s.tag}>Button</span></div>
        {enums.map(e => attr(e.name, <Pick name={e.name} value={b.values[e.name]} options={e.options} onPick={v => b.set(e.name, v as never)} />))}
        {flags.map((f, i) => attr(f.name, <><span className={s.punct}>{"{"}</span><button type="button" className={`${s.value} ${s.keyword}`} aria-pressed={b.values[f.name]} aria-label={f.words} onClick={() => b.set(f.name, !b.values[f.name])}>{String(b.values[f.name])}</button><span className={s.punct}>{"}"}</span></>, i === flags.length - 1))}
        <div className={s.indent}><input className={`${s.value} ${s.words}`} aria-label="Label" value={b.values.children} onChange={e => b.set("children", e.target.value)} /></div>
        <div><span className={s.punct}>&lt;/</span><span className={s.tag}>Button</span><span className={s.punct}>&gt;</span></div>
      </div>
    </div>
  </div>;
}

/* ─── 5: one row of pills under the stage ────────────────────────────────────────────────────────── */

function Pills() {
  const b = useButton();
  return <div className={s.frame}>
    <Stage>{b.view()}</Stage>
    <div className={s.pills}>
      {enums.map(e => <DropdownMenuRoot key={e.name}>
        <DropdownMenuTrigger asChild><Button variant="soft" size="xs" shape="pill"><span className={s.pillName}>{e.words}</span>{optionWords(e.name, b.values[e.name])}<ChevronDown size={12} aria-hidden="true" /></Button></DropdownMenuTrigger>
        <DropdownMenuContent align="start">
          <DropdownMenuRadioGroup value={b.values[e.name]} onValueChange={v => b.set(e.name, v as never)}>{e.options.map(o => <DropdownMenuRadioItem key={o} value={o}>{optionWords(e.name, o)}</DropdownMenuRadioItem>)}</DropdownMenuRadioGroup>
        </DropdownMenuContent>
      </DropdownMenuRoot>)}
      <span className={s.pillRule} />
      {flags.map(f => <Button key={f.name} variant={b.values[f.name] ? "secondary" : "soft"} size="xs" shape="pill" aria-pressed={b.values[f.name]} onClick={() => b.set(f.name, !b.values[f.name])}>{b.values[f.name] && <Check size={12} aria-hidden="true" />}{f.words}</Button>)}
      {b.changed && <Button variant="ghost" size="xs" shape="pill" muted onClick={b.reset}>Reset</Button>}
    </div>
  </div>;
}

/* ─── Versions ───────────────────────────────────────────────────────────────────────────────────── */

const versions = [
  { n: 1, title: "Inspector rows", production: true, View: Inspector },
  { n: 2, title: "Beside the stage", View: Beside },
  { n: 3, title: "Pick by picture", View: Pictures },
  { n: 4, title: "Written as code", View: AsCode },
  { n: 5, title: "A row of pills", View: Pills },
].map(v => ({ ...v, bare: true }));

export default function PropsPanelLab() {
  return <LabPage title="Props panel" group="Pages" versions={versions} />;
}
