"use client";

import type { CSSProperties } from "react";

import { LabPage } from "../../components/lab-page";

const roles = ["display", "h1", "h2", "h3", "body", "label", "small", "caption", "hint"];
const role = (name: string): CSSProperties => ({ font: `var(--${name})`, letterSpacing: `var(--${name}-tracking)` });

/** Allo at roundness 20, in the nine compact roles. */
function Roles() {
  return <div style={{ display: "grid", gridTemplateColumns: "64px 1fr", alignItems: "baseline", gap: "var(--space-related) var(--space-group)", width: "100%" }}>
    {roles.map(name => <div key={name} style={{ display: "contents" }}>
      <span style={{ ...role("hint"), color: "var(--text-muted)" }}>{name}</span>
      <span style={role(name)}>Silicons that work for you</span>
    </div>)}
  </div>;
}

export default function Page() {
  return <LabPage title="Typography" group="Foundation" versions={[{ n: 1, title: "Allo, nine roles", production: true, layout: "fill", View: Roles }]} />;
}
