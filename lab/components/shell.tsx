"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import type { ReactNode } from "react";
import { FlaskConical } from "lucide-react";

import { SiliconProvider } from "@/lib/silicon-provider";
import { AppShell, useAppShell } from "@/registry/components/app-shell/app-shell";
import { NavItem, NavList } from "@/registry/components/nav-list/nav-list";
import { experiments } from "./experiments";

const brand = <Link href="/" className="brand" aria-label="Silicon UI Lab, home">
  <span className="brand-mark"><FlaskConical size={16} strokeWidth={2} /></span>
  <span className="brand-text" aria-hidden="true">Silicon UI <b>Lab</b></span>
</Link>;
const brandMark = <Link href="/" className="brand" aria-label="Silicon UI Lab, home"><span className="brand-mark"><FlaskConical size={16} strokeWidth={2} /></span></Link>;

function Nav() {
  const active = usePathname().replace(/\/$/, "") || "/";
  const { closeMenu } = useAppShell();
  return <SiliconProvider link={Link}>
    <NavList label="Experiments" onNavigate={closeMenu}>
      {experiments.map(e => <NavItem key={e.href} href={e.href} active={active === e.href}>{e.title}</NavItem>)}
    </NavList>
  </SiliconProvider>;
}

/** The lab's frame: Silicon UI's AppShell, the experiments in its sidebar. */
export function LabShell({ children }: { children: ReactNode }) {
  return <AppShell brand={brand} brandMark={brandMark} rail nav={<Nav />} sidebarLabel="Silicon UI Lab" storageKey="silicon-ui-lab-sidebar">
    {children}
  </AppShell>;
}
