import type { CSSProperties, ReactNode } from "react";

import { MotionDemo } from "../../components/motion-demo";
import { OnThisPage } from "../../components/on-this-page";
import { catalog } from "../../lib/catalog";

export const metadata = { title: "Foundation", description: "The design tokens every component reads, live in the current theme and accent." };

/** foundation.css's first :root block, where every token is declared. */
function rootBlock() {
  return catalog.foundation.slice(catalog.foundation.indexOf(":root {"), catalog.foundation.indexOf("}"));
}

/** Every token in the :root block with its declared value, in order (the first declaration wins). */
function tokens() {
  const values = new Map<string, string>();
  for (const [, name, value] of rootBlock().matchAll(/(--[a-z0-9-]+)\s*:\s*([^;]+);/g)) if (!values.has(name!)) values.set(name!, value!.trim());
  return values;
}

/** The text roles, in the order foundation.css declares them, with what each is for. */
const roleUse: Record<string, string> = {
  display: "Greetings, headlines",
  h1: "A page's title",
  h2: "A section",
  h3: "A card or group's title",
  body: "UI text you read",
  label: "Buttons, inputs, row titles",
  small: "Descriptions, meta",
  caption: "Small labels and ids",
  hint: "Field hints and errors",
};

/** Each role's weight, size and line height, read from its `font` shorthand in foundation.css. */
function roles() {
  return [...rootBlock().matchAll(/--([a-z0-9]+): var\(--weight-([a-z]+)\) var\(--text-([a-z0-9]+)\)\/var\(--leading-([a-z]+)\)/g)]
    .map(([, name, weight, size, leading]) => ({ name: name!, weight: weight!, size: size!, leading: leading! }));
}

/** A rem or px value as px, for labels. */
const px = (value = "") => value.endsWith("rem") ? `${parseFloat(value) * 16}px` : value;

const surfaces = [
  { name: "--canvas", use: "Around the page box" },
  { name: "--background", use: "The page" },
  { name: "--surface", use: "Cards and fields" },
  { name: "--surface-raised", use: "Menus and dialogs" },
  { name: "--surface-muted", use: "Soft fills, hover" },
  { name: "--surface-pressed", use: "Pressed fills" },
];
const textColors = [
  { name: "--foreground", use: "Names, titles, headings" },
  { name: "--text-soft", use: "The line under a name" },
  { name: "--text-secondary", use: "Facts and quiet links" },
  { name: "--text-muted", use: "Ids and hints" },
  { name: "--text-faint", use: "Placeholders, disabled" },
];
const lines = [
  { name: "--border-subtle", use: "Between rows" },
  { name: "--border", use: "Around cards and fields" },
  { name: "--border-strong", use: "Hover, emphasis" },
  { name: "--page-line", use: "The page box's edge" },
];
const statuses = ["--success", "--warning", "--danger", "--star"];
const durationUse: Record<string, string> = {
  instant: "A press",
  fast: "Hover",
  standard: "Most transitions",
  considered: "Panels",
  spring: "With --ease-spring",
  expressive: "Story motion only",
};

const easingUse: Record<string, string> = {
  enter: "Things arriving: fast, then settling",
  standard: "Things moving or changing in place",
  exit: "Things leaving: slow start, then gone",
  "in-out": "Back-and-forth, such as a toggle",
  spring: "A slight overshoot, for transforms",
};

/** One chapter: its name, then its groups. */
function Chapter({ id, title, children }: { id: string; title: string; children: ReactNode }) {
  return <section id={id} className="fd-chapter" aria-labelledby={`${id}-title`}>
    <header className="fd-chapter-head">
      <h2 id={`${id}-title`}>{title}</h2>
    </header>
    <div className="fd-groups">{children}</div>
  </section>;
}

/** A group: its label, then what it shows under it. Every group on the page stacks this way. */
function Group({ title, children }: { title: string; children: ReactNode }) {
  return <div className="fd-group">
    <h3>{title}</h3>
    <div className="fd-group-body">{children}</div>
  </div>;
}

/** A token's name over what it is for (or its value): the one caption every element on the page carries. */
function Spec({ name, note }: { name: string; note?: ReactNode }) {
  return <span className="fd-spec"><code>{name}</code>{note ? <span className="fd-use">{note}</span> : null}</span>;
}

export default function Foundation() {
  const values = tokens();
  const names = [...values.keys()];
  const roleList = roles();
  const neutrals = names.filter(name => name.startsWith("--neutral-"));
  const sizes = names.filter(name => /^--text-(xs|sm|base|lg|\dxl|xl)$/.test(name));
  const weights = names.filter(name => name.startsWith("--weight-"));
  const leadings = names.filter(name => name.startsWith("--leading-"));
  const spaces = names.filter(name => name.startsWith("--space-"));
  const radii = names.filter(name => name.startsWith("--radius-") && name !== "--radius-full");
  const shadows = ["--shadow-resting", "--shadow-raised", "--shadow-floating"];
  const durations = names.filter(name => name.startsWith("--duration-"));
  const easings = names.filter(name => name.startsWith("--ease-"));
  const widest = Math.max(...spaces.map(name => parseFloat(values.get(name) ?? "0")));

  return <div className="page">
    <article className="content fd">
      <header className="fd-intro">
        <h1>Foundation</h1>
        <p className="lede">These are the colours, type styles, spacing, corners and motion that every Silicon UI component uses.</p>
      </header>

      <Chapter id="color" title="Color">
        <Group title="Surfaces">
          <div className="fd-surfaces">{surfaces.map(item => <figure key={item.name} className="fd-surface">
            <span className="fd-surface-box" style={{ background: `var(${item.name})` }} />
            <figcaption><Spec name={item.name.replace("--", "")} note={item.use} /></figcaption>
          </figure>)}</div>
        </Group>
        <Group title="Text">
          <div className="fd-rows">{textColors.map(item => <div key={item.name} className="fd-row">
            <span className="fd-text-sample" style={{ color: `var(${item.name})` }}>A team of AI employees</span>
            <Spec name={item.name.replace("--", "")} note={item.use} />
          </div>)}</div>
        </Group>
        <Group title="Lines">
          <div className="fd-rows fd-lines">{lines.map(item => <div key={item.name} className="fd-row">
            <span className="fd-line" style={{ borderTopColor: `var(${item.name})` }} />
            <Spec name={item.name.replace("--", "")} note={item.use} />
          </div>)}</div>
        </Group>
        <Group title="Accent">
          <div className="fd-chips">
            <span className="fd-chip" style={{ background: "var(--primary)", color: "var(--primary-foreground)" }}>primary</span>
            <span className="fd-chip" style={{ background: "var(--accent)", color: "var(--accent-foreground)" }}>accent</span>
            <span className="fd-chip" style={{ background: "var(--accent-strong)", color: "var(--accent-foreground)" }}>accent-strong</span>
            <span className="fd-chip" style={{ background: "var(--accent-subtle)", color: "var(--accent-ink)" }}>accent-subtle</span>
          </div>
        </Group>
        <Group title="Status">
          <div className="fd-inline">{statuses.map(name => <span key={name} className="fd-status"><span style={{ background: `var(${name})` }} /><code>{name.replace("--", "")}</code></span>)}</div>
        </Group>
        <Group title="Neutrals">
          <div className="fd-scale">{neutrals.map(name => <span key={name} style={{ background: `var(${name})` }} title={name}><code>{name.replace("--neutral-", "")}</code></span>)}</div>
        </Group>
      </Chapter>

      <Chapter id="type" title="Type">
        <Group title="Roles">
          <div className="fd-rows">{roleList.map(role => <div key={role.name} className="fd-row">
            <span className="fd-role-sample" style={{ font: `var(--${role.name})`, letterSpacing: `var(--${role.name}-tracking)` }}>Team of Silicons</span>
            <Spec name={role.name} note={`${px(values.get(`--text-${role.size}`))} ${role.weight} · ${roleUse[role.name]}`} />
          </div>)}</div>
        </Group>
        <Group title="Roundness">
          <div className="fd-inline fd-roundness">{[0, 20, 100].map(value => <span key={value} style={{ "--font-roundness": value } as CSSProperties}>
            <b>Silicons</b><Spec name={String(value)} note={value === 20 ? "Default" : undefined} />
          </span>)}</div>
        </Group>
        <Group title="Sizes"><div className="fd-inline">{sizes.map(name => <Spec key={name} name={name.replace("--text-", "")} note={px(values.get(name))} />)}</div></Group>
        <Group title="Weights"><div className="fd-inline">{weights.map(name => <Spec key={name} name={name.replace("--weight-", "")} note={values.get(name)} />)}</div></Group>
        <Group title="Line heights"><div className="fd-inline">{leadings.map(name => <Spec key={name} name={name.replace("--leading-", "")} note={values.get(name)} />)}</div></Group>
      </Chapter>

      <Chapter id="space" title="Space">
        <Group title="Scale">
          <div className="fd-rows">{spaces.map(name => <div key={name} className="fd-row">
            <span className="fd-bar" style={{ width: `${(parseFloat(values.get(name) ?? "0") / widest) * 100}%` }} />
            <Spec name={name.replace("--space-", "")} note={values.get(name)} />
          </div>)}</div>
        </Group>
      </Chapter>

      <Chapter id="shape" title="Shape">
        <Group title="Radius">
          <div className="fd-tiles">{radii.map(name => <figure key={name} className="fd-tile">
            <span className="fd-radius" style={{ borderRadius: `var(${name})` }} />
            <figcaption><Spec name={name.replace("--radius-", "")} note={values.get(name)} /></figcaption>
          </figure>)}</div>
        </Group>
        <Group title="Corners">
          <div className="fd-tiles">{(["squircle", "round"] as const).map(shape => <figure key={shape} className="fd-tile" data-corners={shape}>
            <span className="fd-corner" />
            <figcaption><Spec name={shape} /></figcaption>
          </figure>)}</div>
        </Group>
        <Group title="Shadow">
          <div className="fd-tiles">{shadows.map(name => <figure key={name} className="fd-tile">
            <span className="fd-shadow" style={{ boxShadow: `var(${name})` }} />
            <figcaption><Spec name={name.replace("--shadow-", "")} /></figcaption>
          </figure>)}</div>
        </Group>
      </Chapter>

      <Chapter id="motion" title="Motion">
        <Group title="Durations">
          <MotionDemo label="durations" items={durations.map(name => ({
            name: name.replace("--duration-", ""),
            note: `${values.get(name)} · ${durationUse[name.replace("--duration-", "")]}`,
            duration: `var(${name})`,
            easing: name === "--duration-spring" ? "var(--ease-spring)" : "var(--ease-standard)",
          }))} />
        </Group>
        <Group title="Easings">
          <MotionDemo label="easings" items={easings.map(name => ({
            name: name.replace("--ease-", ""),
            note: easingUse[name.replace("--ease-", "")],
            // Drawn slower than any real use, so the shape of each curve is easy to see.
            duration: "calc(var(--duration-expressive) * 2)",
            easing: `var(${name})`,
          }))} />
        </Group>
      </Chapter>
    </article>
    <OnThisPage entries={[{ id: "color", title: "Color" }, { id: "type", title: "Type" }, { id: "space", title: "Space" }, { id: "shape", title: "Shape" }, { id: "motion", title: "Motion" }]} />
  </div>;
}
