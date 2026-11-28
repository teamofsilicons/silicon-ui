import { useState, type CSSProperties } from "react";
import { BookOpen, Home, KeyRound, ShieldCheck, Users } from "lucide-react";

import { AppShell } from "@/registry/components/app-shell/app-shell";
import { Button } from "@/registry/components/button/button";
import { NavItem, NavList } from "@/registry/components/nav-list/nav-list";
import { PageBar, type PageBarProps } from "@/registry/components/page-bar/page-bar";
import { defineDemo } from "../lib/demo";

const ICON = { size: 16, strokeWidth: 2 } as const;
const sections = [
  { id: "home", label: "Home", icon: <Home {...ICON} /> },
  { id: "silicons", label: "Silicons", icon: <Users {...ICON} /> },
  { id: "security", label: "Security", icon: <ShieldCheck {...ICON} /> },
  { id: "keys", label: "API keys", icon: <KeyRound {...ICON} /> },
];

function Brand() {
  return <a href="#home" style={{ display: "inline-flex", alignItems: "center", gap: "var(--space-related)", color: "var(--foreground)", font: "var(--label)", fontSize: "var(--text-base)", textDecoration: "none" }}>
    <BookOpen size={18} aria-hidden="true" /> Northwind <span style={{ color: "var(--text-muted)" }}>Console</span>
  </a>;
}

function Rows() {
  return <div style={{ display: "grid", gap: "var(--space-group)", padding: "var(--space-section) var(--space-inset)" }}>
    {Array.from({ length: 12 }, (_, index) => <div key={index} style={{ height: 56, borderRadius: "var(--radius-container)", background: "var(--surface-muted)" }} />)}
  </div>;
}

/** A page in the sidebar has no parent; opening a silicon goes one level down, and its bar links back up. */
function Frame(props: Partial<PageBarProps>) {
  const [page, setPage] = useState("silicons");
  const [silicon, setSilicon] = useState<string | null>("Support");
  const section = sections.find(item => item.id === page) ?? sections[0]!;
  const nested = page === "silicons" && silicon;
  return <AppShell
    brand={<Brand />}
    nav={<NavList label="Sections">
      {sections.map(item => <NavItem key={item.id} href={`#${item.id}`} icon={item.icon} active={page === item.id}>{item.label}</NavItem>)}
    </NavList>}
    onNavigate={navigation => {
      const id = navigation.href.replace(/^#/, "");
      if (sections.some(item => item.id === id)) { navigation.event.preventDefault(); setPage(id); setSilicon(null); }
    }}
  >
    {nested
      ? <PageBar
          {...props}
          parent={{ label: "Silicons", href: "#silicons" }}
          title={silicon}
          actions={<><Button variant="secondary" size="sm">Pause</Button><Button size="sm">Edit</Button></>}
        />
      : <PageBar
          {...props}
          title={section.label}
          actions={page === "silicons" ? <Button size="sm" onClick={() => setSilicon("Support")}>Open Support</Button> : undefined}
        />}
    <Rows />
  </AppShell>;
}

// Under 900px AppShell lets the document scroll; in this box the box scrolls instead, so the bar still pins under the top bar.
const box = { width: "100%", height: 640, "--app-shell-height": "640px", overflowY: "auto", border: "1px solid var(--border)", borderRadius: "var(--radius-container)" } as CSSProperties;

export default defineDemo<PageBarProps>({
  hideControls: ["parent", "actions", "titleId", "className", "title"],
  Preview: ({ props }) => <div style={box}><Frame {...props} /></div>,
  stage: { layout: "fill", minHeight: 660 },
  examples: [
    {
      title: "A page in the sidebar",
      description: "No parent, so the bar is one line: the title, and the page's actions at its end.",
      render: () => <div style={{ width: "100%" }}><PageBar title="Silicons" actions={<Button size="sm">New silicon</Button>} /></div>,
      stage: { layout: "fill", minHeight: 160 },
    },
    {
      title: "A nested page",
      description: "parent puts a link back up above the title. The title already names the page, so the breadcrumb has no current crumb.",
      render: () => <div style={{ width: "100%" }}><PageBar parent={{ label: "Security", href: "#security" }} title="Passkeys" actions={<Button variant="secondary" size="sm">Add a passkey</Button>} /></div>,
      stage: { layout: "fill", minHeight: 160 },
    },
  ],
  usage: `<AppShell brand={…} nav={…}>
  <PageBar
    parent={{ label: "Silicons", href: "/silicons" }} // nested pages only
    title="Support"                                  // the page's h1
    actions={<Button size="sm">Edit</Button>}
  />
  {page}
</AppShell>`,
});
