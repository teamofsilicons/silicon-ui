"use client";

/*
 * Metric card lab: Silicon UI's MetricCard redesigned with the patterns from the changelog and the filter and
 * pagination labs:
 *
 * - Quieter: a hairline at most, no shadow; the number is the loudest thing, everything else steps back.
 * - Compact, not cramped: 16px inside (--space-inset) instead of the section's room, 12px type around the number.
 * - Measured: the number is tabular and its unit sits on the number's baseline; the change is a Chip, so it shares
 *   its tint, measures and corner with every label in Silicon UI.
 * - Calm motion: the number is there when you arrive; no counting up, no blur.
 * - Meaning: a change is coloured by whether it is good, not by its sign. Today "Spend −4%" is red; spending less is
 *   good. (5 adds a `good` direction to say which way is better.)
 *
 * Every version shows the docs demo's four metrics: Hours saved, Active silicons, Spend and Escalations.
 */

import type { ReactNode } from "react";
import { ArrowDownRight, ArrowUpRight } from "lucide-react";

import { Chip, type ChipTone } from "@/registry/components/chip/chip";
import { MetricCard } from "@/registry/components/metric-card/metric-card";
import styles from "./page.module.css";

type Metric = { label: string; value: number; suffix?: string; prefix?: string; context: string; change?: string; good?: "up" | "down" };
const metrics: Metric[] = [
  { label: "Hours saved", value: 3240, suffix: "h", context: "Across 4 departments in September", change: "+18%", good: "up" },
  { label: "Active silicons", value: 14, context: "3 deploying", change: "+2", good: "up" },
  { label: "Spend, USD", value: 18420, context: "Of 25,000 budgeted", change: "-4%", good: "down" },
  { label: "Escalations", value: 39, context: "3.1% of tickets went to a person" },
];

const fmt = (n: number) => n.toLocaleString("en-GB");
const direction = (change: string) => /^[+]/.test(change) ? "up" : /^[-−]/.test(change) ? "down" : undefined;
/** "-4%" reads as "−4%": a real minus, the width of the plus, so a column of changes lines up. */
const signed = (change: string) => change.replace(/^-/, "−");

/** The change as a Chip. By sign (green up, coral down) or, with `good`, by meaning; neutral when it has no sign. */
function Change({ m, byMeaning, size = 20 }: { m: Metric; byMeaning?: boolean; size?: 20 | 24 }) {
  if (!m.change) return null;
  const dir = direction(m.change);
  const better = byMeaning ? dir && m.good ? dir === m.good : undefined : dir === "up" ? true : dir === "down" ? false : undefined;
  const tone: ChipTone = better === undefined ? "neutral" : better ? "green" : "coral";
  const icon = byMeaning && dir ? dir === "up" ? <ArrowUpRight /> : <ArrowDownRight /> : undefined;
  const words = byMeaning && dir ? `${signed(m.change)}, ${better ? "better" : "worse"}` : signed(m.change);
  return <Chip size={size} tone={tone} icon={icon} className={styles.change} aria-label={words}>{signed(m.change)}</Chip>;
}

function Value({ m }: { m: Metric }) {
  return <span className={styles.value}>{m.prefix}{fmt(m.value)}{m.suffix ? <span className={styles.unit}>{m.suffix}</span> : null}</span>;
}

/** 1 · Today: MetricCard as it ships. */
function Today() {
  return <div className={styles.grid}>{metrics.map(m => <MetricCard key={m.label} label={m.label} value={m.value} suffix={m.suffix} context={m.context} change={m.change} />)}</div>;
}

/** A redesigned card: label, then the number with its change beside it, then the context. */
function QuietCard({ m, byMeaning, flat }: { m: Metric; byMeaning?: boolean; flat?: boolean }) {
  return <article className={flat ? styles.cell : styles.card}>
    <span className={styles.label}>{m.label}</span>
    <div className={styles.figure}><Value m={m} /><Change m={m} byMeaning={byMeaning} /></div>
    <p className={styles.context}>{m.context}</p>
  </article>;
}

/** 2 · Quiet card: a hairline, no shadow, 16px inside; the number loudest; the change a Chip by its sign. */
function Quiet() {
  return <div className={styles.grid}>{metrics.map(m => <QuietCard key={m.label} m={m} />)}</div>;
}

/** 3 · One strip: the four metrics share one hairline box, parted by hairlines, as a dashboard's header. */
function Strip() {
  return <div className={styles.strip}>{metrics.map(m => <QuietCard key={m.label} m={m} flat />)}</div>;
}

/** 4 · Rows: a metric per 32px row, label left, number and change right; for a sidebar or a panel. */
function Rows() {
  return <dl className={styles.rows}>{metrics.map(m => <div key={m.label} className={styles.row}>
    <dt className={styles.rowLabel}>{m.label}</dt>
    <dd className={styles.rowFigure}><span className={styles.rowValue}>{m.prefix}{fmt(m.value)}{m.suffix ? <span className={styles.unit}>{m.suffix}</span> : null}</span><Change m={m} /></dd>
  </div>)}</dl>;
}

/** 5 · Change by meaning: as 2, with the change coloured by whether it is better, and an arrow for its direction. */
function ByMeaning() {
  return <div className={styles.grid}>{metrics.map(m => <QuietCard key={m.label} m={m} byMeaning />)}</div>;
}

const versions: { n: number; title: string; note: ReactNode; View: () => ReactNode }[] = [
  { n: 1, title: "Today", note: "MetricCard as it ships: a bordered card with a shadow, large corners and roomy padding; the number counts up when it scrolls into view and the words blur in; the change is a tinted pill, green or red by its sign, so \"Spend −4%\" is red.", View: Today },
  { n: 2, title: "Quiet card", note: "A hairline and no shadow, 16px inside. The label is 12px grey, the number the loudest thing (tabular, its unit on the number's baseline), the change a 20px Chip beside it, the context a muted caption. The number is simply there: no counting, no blur. A real minus sign, so changes line up.", View: Quiet },
  { n: 3, title: "One strip", note: "The same metrics in one hairline box, parted by hairlines: a dashboard's header reads as one thing, not four cards.", View: Strip },
  { n: 4, title: "Rows", note: "The densest: a metric per 32px row, the label left, the number and its change right. The context is left out; for a sidebar or a panel beside a list.", View: Rows },
  { n: 5, title: "Change by meaning", note: "As 2, but the change is coloured by whether it is better: Spend −4% is green because spending less is good, with an arrow for the direction. It needs one new prop, good: \"up\" | \"down\"; a change without it stays neutral. Screen readers hear \"−4%, better\".", View: ByMeaning },
];

/** Metric card lab: every version side by side. Not linked from the site. */
export default function MetricsLab() {
  return <main className={styles.page}>
    <header className={styles.head}>
      <h1>Metric card lab</h1>
      <p>Silicon UI&apos;s MetricCard redesigned with the patterns: quieter, compact but not cramped, measured, calm motion, and changes coloured by meaning. Each version shows the docs demo&apos;s four metrics.</p>
    </header>
    {versions.map(({ n, title, note, View }) => <section key={n} className={styles.version} aria-labelledby={`v${n}`}>
      <h2 id={`v${n}`}><span className={styles.n}>{n}</span>{title}</h2>
      <p>{note}</p>
      <div className={styles.stage}><View /></div>
    </section>)}
  </main>;
}
