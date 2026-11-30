import { useState } from "react";
import { CreditCard, Settings, UserRound } from "lucide-react";

import { people } from "@/lib/media";
import { UserMenu, type ThemePreference, type UserMenuAccount, type UserMenuItem, type UserMenuProps, type UserStatus } from "@/registry/components/user-menu/user-menu";
import { defineDemo } from "../lib/demo";

const wait = (ms: number) => new Promise<void>(resolve => setTimeout(resolve, ms));

const sofia = people.find(person => person.id === "sofia-ramirez")!;
const user = { name: sofia.name, email: "sofia@northwind.co", plan: "Team plan", avatarSrc: sofia.src };

const items: UserMenuItem[] = [
  { label: "Profile", icon: <UserRound size={16} />, keys: ["⌘", "P"] },
  { label: "Workspace settings", icon: <Settings size={16} />, keys: ["⌘", ","] },
  { label: "Billing and usage", icon: <CreditCard size={16} /> },
];

const accounts: UserMenuAccount[] = [
  { id: "sofia", name: sofia.name, handle: "c:sofia", avatarSrc: sofia.src },
  { id: "sofia-work", name: sofia.name, handle: "sofia@northwind.co", org: "Northwind", avatarSrc: sofia.src },
  { id: "ledger", name: "Ledger", handle: "si:ledger" },
];

function SwitcherExample({ presentation }: { presentation: "menu" | "list" }) {
  const [current, setCurrent] = useState("sofia");
  const account = accounts.find(entry => entry.id === current)!;
  return <div style={{ width: "min(100%, 264px)", padding: "var(--space-related)", border: "1px solid var(--border)", borderRadius: "var(--radius-container)", background: "var(--surface)" }}>
    <UserMenu user={{ name: account.name, email: account.handle ?? "", avatarSrc: account.avatarSrc }} accounts={accounts} currentAccountId={current} onSwitch={setCurrent}
      onAddAccount={() => {}} onManageAccounts={() => {}} onSignOut={() => wait(900)} presentation={presentation}
      showName fullWidth triggerSize="sm" side="top" align="start" showTheme={false} />
  </div>;
}

function TopBarExample() {
  const [status, setStatus] = useState<UserStatus>("busy");
  return <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: 12, width: "min(100%, 520px)", padding: "8px 8px 8px 16px", border: "1px solid var(--border)", borderRadius: "var(--radius-control)", background: "var(--surface)" }}>
    <strong style={{ fontFamily: "var(--font-display)", fontWeight: "var(--weight-title)" }}>Northwind</strong>
    <UserMenu user={user} items={items} status={status} onStatusChange={setStatus} showName showTheme={false} onSignOut={() => wait(900)} />
  </div>;
}

export default defineDemo<UserMenuProps>({
  props: { user, items, signOutKeys: ["⇧", "⌘", "Q"], onSignOut: () => wait(1200) },
  hideControls: ["status", "defaultStatus", "theme", "defaultTheme", "open", "currentAccountId"],
  Preview: ({ props }) => {
    const [status, setStatus] = useState<UserStatus>("available");
    const [theme, setTheme] = useState<ThemePreference>("system");
    return <UserMenu {...props} status={status} onStatusChange={next => { setStatus(next); props.onStatusChange?.(next); }} theme={theme} onThemeChange={next => { setTheme(next); props.onThemeChange?.(next); }} />;
  },
  examples: [
    {
      title: "In a top bar",
      description: "showName adds the name and a chevron from 640px up. Theme is left out here, so the menu keeps to status and account.",
      render: () => <TopBarExample />,
    },
    {
      title: "Full width in a sidebar (experimental)",
      description: "fullWidth makes the trigger a row across its container with the control corner, the name taking the room and the chevron at the end, at every width. triggerSize=\"sm\" is a 32px row with a 24px photo.",
      render: () => <div style={{ width: "min(100%, 248px)", padding: "var(--space-related)", border: "1px solid var(--border)", borderRadius: "var(--radius-container)", background: "var(--surface)" }}>
        <UserMenu user={user} items={items} showName fullWidth triggerSize="sm" showTheme={false} align="start" onSignOut={() => wait(900)} />
      </div>,
    },
    {
      title: "Several accounts (experimental)",
      description: "accounts lists every account signed in on this browser in place of the identity header, with a tick on currentAccountId; choosing another calls onSwitch. onAddAccount and onManageAccounts add their lines. With fullWidth the chevron points both ways, and side=\"top\" opens the menu upward from a sidebar's foot.",
      render: () => <SwitcherExample presentation="menu" />,
      stage: { minHeight: 380 },
    },
    {
      title: "Accounts in place (experimental)",
      description: "presentation=\"list\" draws the same rows as buttons in place, for a phone sheet that already holds the sidebar, so it never opens a second sheet.",
      render: () => <SwitcherExample presentation="list" />,
    },
  ],
  usage: `const [status, setStatus] = useState<UserStatus>("available");

<UserMenu
  user={{ name: "Sofia Ramirez", email: "sofia@northwind.co", plan: "Team plan", avatarSrc }}
  status={status}
  onStatusChange={setStatus}
  onThemeChange={applyTheme}
  items={[
    { label: "Profile", icon: <UserRound />, keys: ["⌘", "P"] },
    { label: "Workspace settings", icon: <Settings />, keys: ["⌘", ","] },
  ]}
  onSignOut={signOut}
/>`,
});
