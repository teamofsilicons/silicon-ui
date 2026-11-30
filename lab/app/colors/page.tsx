"use client";

import { LabPage } from "../../components/lab-page";

const neutrals = ["canvas", "background", "surface", "surface-muted", "border", "border-strong", "text-muted", "text-secondary", "foreground", "accent"];
const tones = ["neutral", "blue", "violet", "green", "amber", "orange", "coral", "rose"];
const grid = { display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(96px, 1fr))", gap: "var(--space-related)", width: "100%" } as const;
const name = { font: "var(--hint)", letterSpacing: "var(--hint-tracking)", color: "var(--text-muted)" } as const;

/** Silicon Accounts' colours, Silicon UI's defaults. */
function Neutrals() {
  return <div style={grid}>{neutrals.map(token => <div key={token} style={{ display: "grid", gap: 6 }}>
    <div style={{ height: 40, borderRadius: "var(--radius-control)", cornerShape: "var(--corner-shape)", background: `var(--${token})`, border: "1px solid var(--border)" } as never} />
    <span style={name}>{token}</span>
  </div>)}</div>;
}

/** The eight tones: ink on tint. */
function Tones() {
  return <div style={grid}>{tones.map(tone => <div key={tone} style={{ display: "grid", gap: 6 }}>
    <div style={{ height: 40, display: "grid", placeItems: "center", borderRadius: "var(--radius-control)", cornerShape: "var(--corner-shape)", background: `var(--tone-${tone}-tint)`, color: `var(--tone-${tone}-ink)`, font: "var(--label)" } as never}>Aa</div>
    <span style={name}>{tone}</span>
  </div>)}</div>;
}

export default function Page() {
  return <LabPage title="Colors" group="Foundation" versions={[
    { n: 1, title: "Accounts' colours", production: true, layout: "fill", View: Neutrals },
    { n: 2, title: "Tones", production: true, layout: "fill", View: Tones },
  ]} />;
}
