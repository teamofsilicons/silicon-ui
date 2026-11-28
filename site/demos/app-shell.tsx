import { useState, type CSSProperties } from "react";
import { BarChart3, BookOpen, Building2, Home, KeyRound, LogOut, Settings, ShieldCheck, Users } from "lucide-react";

import { people } from "@/lib/media";
import { AccountMenu, AccountMenuItem } from "@/registry/components/account-menu/account-menu";
import { AppShell, type AppShellProps } from "@/registry/components/app-shell/app-shell";
import { Button } from "@/registry/components/button/button";
import { ButtonLink } from "@/registry/components/button-link/button-link";
import type { CommandItem } from "@/registry/components/command-palette/command-palette";
import { NavItem, NavList, NavSection } from "@/registry/components/nav-list/nav-list";
import { UserMenu } from "@/registry/components/user-menu/user-menu";
import { defineDemo } from "../lib/demo";

const sofia = people.find(person => person.id === "sofia-ramirez")!;
const user = { name: sofia.name, email: "sofia@northwind.co", avatarSrc: sofia.src };
const ICON = { size: 16, strokeWidth: 2 } as const;
const sections = [
  { id: "home", label: "Home", icon: <Home {...ICON} /> },
  { id: "silicons", label: "Silicons", icon: <Users {...ICON} /> },
  { id: "security", label: "Security", icon: <ShieldCheck {...ICON} /> },
  { id: "keys", label: "API keys", icon: <KeyRound {...ICON} /> },
];
const teams = [
  { id: "finance", label: "Finance", icon: <Building2 {...ICON} /> },
  { id: "support", label: "Support", icon: <Building2 {...ICON} /> },
];
const reports = [
  { group: "Silicons", items: [{ id: "activity", label: "Activity" }, { id: "handoffs", label: "Handoffs" }] },
  { group: "Spend", items: [{ id: "invoices", label: "Invoices" }, { id: "usage", label: "Usage" }] },
];
const all = [...sections, ...teams, ...reports.flatMap(group => group.items.map(item => ({ ...item, icon: <BarChart3 {...ICON} /> })))];
const commands: CommandItem[] = [
  ...sections.map(item => ({ id: item.id, label: item.label, group: "Go to", icon: item.icon })),
  ...teams.map(item => ({ id: item.id, label: item.label, description: "Team", group: "Go to", icon: item.icon })),
  { id: "settings", label: "Settings", group: "Account", icon: <Settings {...ICON} /> },
  { id: "sign-out", label: "Sign out", group: "Account", icon: <LogOut {...ICON} /> },
];

function Brand() {
  return <a href="#home" style={{ display: "inline-flex", alignItems: "center", gap: "var(--space-related)", color: "var(--foreground)", font: "var(--label)", fontSize: "var(--text-base)", textDecoration: "none" }}>
    <BookOpen size={18} aria-hidden="true" /> Northwind <span style={{ color: "var(--text-muted)" }}>Console</span>
  </a>;
}

/** The brand's glyph alone, for the rail. */
function Mark() {
  return <a href="#home" aria-label="Northwind Console, home" style={{ display: "inline-flex", color: "var(--foreground)" }}><BookOpen size={18} aria-hidden="true" /></a>;
}

function Frame(props: Partial<AppShellProps>) {
  const [page, setPage] = useState("silicons");
  const current = all.find(item => item.id === page) ?? all[0]!;
  return <AppShell
    {...props}
    brand={<Brand />}
    nav={<NavList label="Sections">
      {sections.map(item => <NavItem key={item.id} href={`#${item.id}`} icon={item.icon} active={page === item.id}>{item.label}</NavItem>)}
      <NavSection label="Teams">
        {teams.map(item => <NavItem key={item.id} href={`#${item.id}`} icon={item.icon} active={page === item.id}>{item.label}</NavItem>)}
      </NavSection>
      {/* A tree: in the rail it is one icon that opens it in a flyout. */}
      {props.rail ? <NavSection label="Reports" icon={<BarChart3 {...ICON} />} collapsible defaultOpen={false}>
        {reports.map(group => <NavSection key={group.group} label={group.group} collapsible>
          {group.items.map(item => <NavItem key={item.id} href={`#${item.id}`} active={page === item.id}>{item.label}</NavItem>)}
        </NavSection>)}
      </NavSection> : null}
    </NavList>}
    // Beside the page a menu that opens upward; in the phone menu its rows are listed in place.
    account={props.rail ? place => <AccountMenu name={user.name} avatarSrc={user.avatarSrc} detail="c:sofia · Northwind" presentation={place === "menu" ? "list" : "menu"}>
      <AccountMenuItem href="#settings" icon={<Settings {...ICON} />}>Settings</AccountMenuItem>
      <AccountMenuItem icon={<LogOut {...ICON} />}>Sign out</AccountMenuItem>
    </AccountMenu> : place => place === "sidebar"
      ? <UserMenu user={user} showName showTheme={false} align="start" onSignOut={() => {}} />
      : <NavList label="Account">
          <NavItem href="#settings" icon={<Settings {...ICON} />}>Settings</NavItem>
          <NavItem onSelect={() => {}} icon={<LogOut {...ICON} />}>Sign out</NavItem>
        </NavList>}
    links={<>
      <ButtonLink href="#developers" variant="soft" size="xs">Developers</ButtonLink>
      <ButtonLink href="#docs" variant="soft" size="xs">Docs</ButtonLink>
    </>}
    commands={commands}
    onCommand={item => {
      if (all.some(entry => entry.id === item.id)) setPage(item.id);
      props.onCommand?.(item);
    }}
    onNavigate={navigation => {
      // The app navigates itself: here, by switching the page in state.
      const id = navigation.href.replace(/^#/, "");
      if (all.some(item => item.id === id)) { navigation.event.preventDefault(); setPage(id); }
      props.onNavigate?.(navigation);
    }}
  >
    <header style={{ position: "sticky", top: "var(--top-height)", zIndex: 1, display: "flex", alignItems: "center", justifyContent: "space-between", gap: "var(--space-related)", padding: "var(--space-related) var(--space-inset)", borderBottom: "1px solid var(--border)", background: "var(--surface)" }}>
      <h1 style={{ margin: 0, font: "var(--h1)", letterSpacing: "var(--h1-tracking)" }}>{current.label}</h1>
      <Button size="sm">New silicon</Button>
    </header>
    <div style={{ display: "grid", gap: "var(--space-group)", padding: "var(--space-section) var(--space-inset)" }}>
      {Array.from({ length: 14 }, (_, index) => <div key={index} style={{ height: 56, borderRadius: "var(--radius-container)", background: "var(--surface-muted)" }} />)}
    </div>
  </AppShell>;
}

const box = { width: "100%", "--app-shell-height": "640px", overflow: "hidden", border: "1px solid var(--border)", borderRadius: "var(--radius-container)" } as CSSProperties;

export default defineDemo<AppShellProps>({
  hideControls: ["brand", "search", "nav", "account", "links", "children", "steps", "mainId", "commands", "commandsOpen"],
  Preview: ({ props }) => <div style={box}><Frame {...props} mainId="shell-demo" /></div>,
  stage: { layout: "fill", minHeight: 660 },
  examples: [
    {
      title: "Icons only (rail)",
      description: "rail lets the sidebar fold to its icons: drag the handle narrower than the first width, press the button at the brand's end, or ⌘B. The words show in a tip beside each icon. A section that can't be icons (Reports, a tree) is one icon that opens it in a flyout. brandMark is the brand's glyph for the rail's head; the account row is its photo. This one starts folded (defaultRail).",
      render: () => <div style={box}><Frame rail defaultRail brandMark={<Mark />} mainId="shell-rail-demo" /></div>,
      stage: { layout: "fill", minHeight: 660 },
    },
  ],
  usage: `<AppShell
  brand={<a href="/">Northwind Console</a>}
  nav={<NavList label="Sections">…</NavList>}
  account={place => place === "sidebar" ? <ProfileMenu /> : <ProfileList />}
  links={<ButtonLink href="https://developers.example.com" variant="soft" size="xs">Developers</ButtonLink>}
  commands={commands}            // ⌘K, and a Search row at the sidebar's head
  onCommand={item => run(item)}
  // An app whose content people search puts a field there instead (⌘K still opens the commands):
  // search={<form action="/" role="search"><SearchField label="Search apps" hideLabel name="q" … /></form>}
  storageKey="console.sidebar-step"
  rail                           // fold to icons: drag narrower, the button, or ⌘B
  brandMark={<a href="/" aria-label="Home"><Logo /></a>}
  onNavigate={({ href, event }) => {
    event.preventDefault();
    void guardedPush(href); // your guards and page transitions
  }}
>
  {page}
</AppShell>`,
});
