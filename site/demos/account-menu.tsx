import { useState, type CSSProperties, type ReactNode } from "react";
import { ArrowUpRight, LogOut, UserRoundPlus, UsersRound } from "lucide-react";

import { people } from "@/lib/media";
import { AccountMenu, AccountMenuAvatar, AccountMenuItem, AccountMenuSeparator, type AccountMenuProps } from "@/registry/components/account-menu/account-menu";
import { defineDemo } from "../lib/demo";

const sofia = people.find(person => person.id === "sofia-ramirez")!;
const ICON = { size: 16, strokeWidth: 2 } as const;
const accounts = [
  { id: "sofia", name: sofia.name, handle: "c:sofia", src: sofia.src },
  { id: "sofia-work", name: sofia.name, handle: "c:sofia · Northwind", src: sofia.src },
  { id: "ledger", name: "Ledger", handle: "si:ledger" },
];

/** A sidebar's foot: the canvas grey, the row across its width. */
function Foot({ children }: { children: ReactNode }) {
  const style = { display: "flex", width: "min(100%, 248px)", padding: "var(--space-related)", border: "1px solid var(--border)", borderRadius: "var(--radius-container)", background: "var(--canvas)" } as CSSProperties;
  return <div style={style}>{children}</div>;
}

/** The Apps store's menu: who you are, a link to the account site, and a sign-out that posts a form (no script). */
function StoreRows() {
  return <>
    <AccountMenuItem href="#accounts" target="_blank" rel="noopener noreferrer" trailing={<ArrowUpRight {...ICON} />}>Manage your account</AccountMenuItem>
    <form method="post" action="#sign-out" onSubmit={event => event.preventDefault()} style={{ display: "grid", margin: 0 }}>
      <AccountMenuItem type="submit" trailing={<LogOut {...ICON} />}>Sign out</AccountMenuItem>
    </form>
  </>;
}

/** Silicon Accounts' switcher: every account on this browser, then its lines. */
function SwitcherRows({ current, onSwitch }: { current: string; onSwitch: (id: string) => void }) {
  return <>
    {accounts.map(account => (
      <AccountMenuItem key={account.id} icon={<AccountMenuAvatar name={account.name} src={account.src} />} description={account.handle} current={account.id === current} onClick={() => onSwitch(account.id)}>
        {account.name}
      </AccountMenuItem>
    ))}
    <AccountMenuSeparator />
    <AccountMenuItem icon={<UserRoundPlus {...ICON} />}>Add another account</AccountMenuItem>
    <AccountMenuItem icon={<UsersRound {...ICON} />}>Your accounts</AccountMenuItem>
    <AccountMenuItem icon={<LogOut {...ICON} />}>Sign out</AccountMenuItem>
  </>;
}

function Switcher({ presentation }: { presentation: "menu" | "list" }) {
  const [current, setCurrent] = useState("sofia");
  const account = accounts.find(entry => entry.id === current)!;
  return <Foot>
    <AccountMenu name={account.name} avatarSrc={account.src} showIdentity={false} presentation={presentation}>
      <SwitcherRows current={current} onSwitch={setCurrent} />
    </AccountMenu>
  </Foot>;
}

export default defineDemo<AccountMenuProps>({
  props: { name: sofia.name, avatarSrc: sofia.src, detail: "c:sofia · Carbon", children: null },
  hideControls: ["children", "id", "label"],
  Preview: ({ props }) => <Foot><AccountMenu {...props}><StoreRows /></AccountMenu></Foot>,
  stage: { minHeight: 300 },
  examples: [
    {
      title: "Switching accounts",
      description: "Silicon Accounts' menu: every account signed in on this browser as a row with its photo and id, a tick on the current one, then its lines. showIdentity is off, since the first row already says who is signed in.",
      render: () => <Switcher presentation="menu" />,
      stage: { minHeight: 380 },
    },
    {
      title: "In a phone sheet",
      description: "presentation=\"list\" draws the rows in place, with no row and no popover, for a sheet that already holds the sidebar.",
      render: () => <Switcher presentation="list" />,
    },
  ],
  usage: `<AccountMenu name="Sofia Ramirez" avatarSrc={photo} detail="c:sofia · Carbon">
  <AccountMenuItem href="https://accounts.example.com" target="_blank" rel="noopener noreferrer" trailing={<ArrowUpRight size={16} />}>
    Manage your account
  </AccountMenuItem>
  {/* A sign-out that posts, so it works without script. */}
  <form method="post" action="/sign-out">
    <AccountMenuItem type="submit" trailing={<LogOut size={16} />}>Sign out</AccountMenuItem>
  </form>
</AccountMenu>`,
});
