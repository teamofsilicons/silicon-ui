import { useState } from "react";
import type { ReactNode } from "react";
import { BarChart3, Bell, Component, CreditCard, FileText, Home, Search, Settings, Users } from "lucide-react";

import { NavItem, NavList, NavSection, type NavListProps } from "@/registry/components/nav-list/nav-list";
import { defineDemo } from "../lib/demo";

const pages = [
  { id: "home", label: "Home", icon: <Home /> },
  { id: "docs", label: "Docs", icon: <FileText /> },
  { id: "people", label: "People", icon: <Users /> },
];

/** The props panel's switches. NavList's own label only names the nav for screen readers, so the panel drives its
 * parts instead: rows' icons, the Docs row's trailing count, the Analytics row's reason, collapsible sections. */
type Look = { icons?: boolean; trailing?: string; reason?: string; collapsible?: boolean };

function Sidebar({ label, icons = true, trailing = "12", reason = "Pro", collapsible = false }: Partial<NavListProps> & Look) {
  const [page, setPage] = useState("home");
  const icon = (node: ReactNode) => icons ? node : undefined;
  return <div style={{ width: 240, padding: "var(--space-related)", borderRadius: "var(--radius-container)", background: "var(--surface)", border: "1px solid var(--border)" }}>
    <NavList label={label ?? "Main"}>
      <NavItem icon={icon(<Search />)} onSelect={() => {}}>Search</NavItem>
      <NavSection label="Workspace" collapsible={collapsible}>
        {pages.map(item => <NavItem key={item.id} icon={icon(item.icon)} trailing={item.id === "docs" ? trailing || undefined : undefined} active={page === item.id} onSelect={() => setPage(item.id)}>{item.label}</NavItem>)}
        <NavItem icon={icon(<BarChart3 />)} disabled reason={reason || undefined} onSelect={() => {}}>Analytics</NavItem>
      </NavSection>
      <NavSection label="Account" collapsible={collapsible}>
        <NavItem icon={icon(<Bell />)} active={page === "notifications"} onSelect={() => setPage("notifications")}>Notifications</NavItem>
        <NavItem icon={icon(<Settings />)} active={page === "settings"} onSelect={() => setPage("settings")}>Settings</NavItem>
      </NavSection>
    </NavList>
  </div>;
}

function IntentExample() {
  const [log, setLog] = useState<string[]>([]);
  const note = (line: string) => setLog(current => [line, ...current].slice(0, 4));
  return <div style={{ display: "grid", gap: "var(--space-group)", width: 240 }}>
    <NavList label="Settings" onNavigate={({ href }) => note(`navigate ${href ?? "(action)"}: close the sheet`)}>
      <NavItem href="#profile" icon={<Users />} onIntent={() => note("intent: prefetch profile")}>Profile</NavItem>
      <NavItem href="#billing" icon={<CreditCard />} onIntent={() => note("intent: prefetch billing")}>Billing</NavItem>
      <NavItem icon={<Search />} onSelect={() => {}}>Search</NavItem>
    </NavList>
    <div aria-live="polite" style={{ minHeight: "5lh", color: "var(--text-secondary)", font: "var(--hint)", letterSpacing: "var(--hint-tracking)", fontFamily: "var(--font-mono)" }}>{log.map((line, index) => <div key={index}>{line}</div>)}</div>
  </div>;
}

/** A catalogue as an index: a section with a count, its categories and their groups collapsible, the current page inside. */
function IndexExample() {
  const [page, setPage] = useState("button");
  const row = (id: string, label: string) => <NavItem key={id} active={page === id} onSelect={() => setPage(id)}>{label}</NavItem>;
  return <div style={{ width: 240 }}>
    <NavList label="Components">
      <NavSection label="Components" icon={<Component />} trailing="9">
        <NavSection label="Actions" trailing="5" collapsible>
          <NavSection label="Buttons" trailing="3" collapsible>
            {row("button", "Button")}
            {row("action-button", "Action button")}
            {row("split-button", "Split button")}
          </NavSection>
          <NavSection label="Menus" trailing="2" collapsible defaultOpen={false}>
            {row("dropdown-menu", "Dropdown menu")}
            {row("context-menu", "Context menu")}
          </NavSection>
        </NavSection>
        <NavSection label="Feedback" trailing="4" collapsible defaultOpen={false}>
          {row("alert", "Alert")}
          {row("toast", "Toast")}
          {row("progress", "Progress")}
          {row("skeleton", "Skeleton")}
        </NavSection>
      </NavSection>
    </NavList>
  </div>;
}

export default defineDemo<NavListProps & Look>({
  props: { icons: true, trailing: "12", reason: "Pro", collapsible: false },
  hideControls: ["label"],
  Preview: ({ props }) => <Sidebar {...props} />,
  examples: [
    {
      title: "Links",
      description: "Rows with an href render through SiliconProvider's link (next/link in a Next app). Mark the current page with active.",
      render: () => <div style={{ width: 240 }}>
        <NavList label="Settings">
          <NavItem href="#profile" icon={<Users />} active>Profile</NavItem>
          <NavItem href="#billing" icon={<CreditCard />}>Billing</NavItem>
          <NavItem href="#notifications" icon={<Bell />} trailing="3">Notifications</NavItem>
        </NavList>
      </div>,
    },
    {
      title: "An index",
      description: "Sections nest, and a collapsible one opens and closes from its heading, with trailing for a count. Rows step in under each collapsible heading; a closed section that holds the current page keeps its heading lit. Pass open to control them, such as opening every section while a search filters the rows.",
      render: () => <IndexExample />,
    },
    {
      title: "Prefetch on intent, close on navigate",
      description: "onIntent on a row fires when the pointer or focus reaches it, to start loading its page. onNavigate on the list fires for any row chosen, to close a phone sheet.",
      render: () => <IntentExample />,
    },
  ],
  usage: `<NavList label="Main" onNavigate={() => setSheetOpen(false)}>
  <NavItem icon={<Search />} onSelect={openSearch}>Search</NavItem>
  <NavSection label="Workspace">
    <NavItem href="/" icon={<Home />} active={pathname === "/"}>Home</NavItem>
    <NavItem href="/docs" icon={<FileText />} trailing="12" onIntent={() => router.prefetch("/docs")}>Docs</NavItem>
    <NavItem href="/analytics" icon={<BarChart3 />} disabled reason="Pro">Analytics</NavItem>
  </NavSection>
</NavList>`,
});
