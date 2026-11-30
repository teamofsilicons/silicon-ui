"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useMemo, useRef, useState, type ReactNode, type RefObject } from "react";
import { BookOpen, ChevronsUpDown, Component, LayoutTemplate, Palette, SearchX, SwatchBook } from "lucide-react";

import { SiliconProvider } from "@/lib/silicon-provider";
import { AppShell, useAppShell } from "@/registry/components/app-shell/app-shell";
import { Button } from "@/registry/components/button/button";
import { ButtonLink } from "@/registry/components/button-link/button-link";
import {
  DropdownMenuContent, DropdownMenuLabel, DropdownMenuRadioGroup, DropdownMenuRadioItem, DropdownMenuRoot, DropdownMenuSeparator, DropdownMenuTrigger,
} from "@/registry/components/dropdown-menu/dropdown-menu";
import { EmptyState } from "@/registry/components/empty-state/empty-state";
import { NavItem, NavList, NavSection } from "@/registry/components/nav-list/nav-list";
import { SearchField } from "@/registry/components/search-field/search-field";

import type { NavCategory } from "../lib/catalog";
import { useAppearance, accents } from "../lib/appearance";

const ICON = { size: 16, strokeWidth: 2 } as const;
type Doc = { href: string; title: string; icon: ReactNode };
const siteDocs: Doc[] = [
  { href: "/", title: "Introduction", icon: <BookOpen {...ICON} /> },
  { href: "/foundation", title: "Foundation", icon: <SwatchBook {...ICON} /> },
];

/** Silicon UI's glyph, in ink. */
function Glyph() {
  return <svg viewBox="40 40 204 204" fill="currentColor" aria-hidden="true" focusable="false"><rect x="49" y="117.9" width="47.7" height="47.7" /><rect x="70.2" y="70.2" width="47.7" height="47.7" /><rect x="70.2" y="165.6" width="47.7" height="47.7" /><rect x="90.06" y="141.75" width="72.78" height="72.78" transform="rotate(-45 90.06 141.75)" /><rect x="117.9" y="49" width="47.7" height="47.7" /><rect x="117.9" y="186.8" width="47.7" height="47.7" /><rect x="165.6" y="70.2" width="47.7" height="47.7" /><rect x="165.6" y="165.6" width="47.7" height="47.7" /></svg>;
}

/** The wordmark as Accounts and the Apps store draw it: the glyph, then "Team of Silicons" with the product muted. */
const brandOf = (product: string) => <Link href="/" className="brand" aria-label={`Team of Silicons ${product}, home`}>
  <span className="brand-mark"><Glyph /></span>
  <span className="brand-text" aria-hidden="true">Team of Silicons <b>{product}</b></span>
</Link>;

/** The glyph alone, for the sidebar's rail. */
const brandMarkOf = (product: string) => <Link href="/" className="brand" aria-label={`Team of Silicons ${product}, home`}><span className="brand-mark"><Glyph /></span></Link>;

type Entry = { href: string; title: string; keywords: string; icon?: ReactNode };
type Section = { title: string; entries: Entry[] };

/** The sidebar's sections: each component group (Buttons, Text fields, Charts…), then every block in one list. */
function sectionsOf(nav: NavCategory[]): Section[] {
  const entry = (item: NavCategory["groups"][number]["items"][number], ...more: (string | null | undefined)[]) =>
    ({ href: `/${item.name}`, title: item.title, icon: item.icon, keywords: [item.title, item.name, item.description, ...more].filter(Boolean).join(" ").toLowerCase() });
  const components = nav.filter(category => category.kind === "component").flatMap(category => category.groups.map(group => ({
    title: group.title || category.title,
    entries: group.items.map(item => entry(item, group.title, category.title)),
  })));
  const blocks = nav.filter(category => category.kind === "block").flatMap(category => category.groups.flatMap(group => group.items.map(item => entry(item, category.title, "block"))));
  return blocks.length ? [...components, { title: "Blocks", entries: blocks }] : components;
}

/** The search field: filters the list below as you type; Enter opens the first match. "/" or ⌘K focuses it. */
function Search({ query, onQuery, first, field }: { query: string; onQuery: (query: string) => void; first?: string; field: RefObject<HTMLInputElement | null> }) {
  const { place } = useAppShell();
  const router = useRouter();
  return <div className="sidebar-search">
    <SearchField
      ref={place === "sidebar" ? field : undefined}
      id={`${place}-search`}
      label="Search components and blocks"
      hideLabel
      placeholder="Search"
      value={query}
      onValueChange={onQuery}
      autoComplete="off"
      spellCheck={false}
      enterKeyHint="go"
      aria-keyshortcuts="/ Meta+K Control+K"
      onKeyDown={event => {
        if (event.key === "Escape") onQuery("");
        if (event.key === "Enter" && first) { onQuery(""); router.push(first); }
      }}
    />
  </div>;
}

/** The catalogue as a NavList. Lives inside the shell, so a choice can close the phone menu (Next's Link navigates itself). */
function SiteNav({ sections, query, docs }: { sections: Section[]; query: string; docs: Doc[] }) {
  const pathname = usePathname();
  const active = pathname.replace(/\/$/, "") || "/";
  const { closeMenu, place } = useAppShell();
  const searching = query.length > 0;
  // Keep the open page's row in view when arriving from elsewhere (a related link, a search).
  useEffect(() => {
    if (place === "sidebar" && !searching) document.querySelector(`aside [aria-current="page"]`)?.scrollIntoView({ block: "nearest" });
  }, [active, place, searching]);

  if (searching && !sections.length) {
    return <div className="sidebar-empty"><EmptyState icon={<SearchX size={20} aria-hidden="true" />} title="No matches" description={`Nothing is called “${query}”. Try a shorter word.`} /></div>;
  }
  return <SiliconProvider link={Link}>
    <NavList label="Silicon UI" onNavigate={closeMenu}>
      {!searching && docs.map(doc => <NavItem key={doc.href} href={doc.href} icon={doc.icon} active={active === doc.href}>{doc.title}</NavItem>)}
      {sections.map(section => <NavSection key={section.title} label={section.title}>
        {section.entries.map(entry => <NavItem key={entry.href} href={entry.href} icon={entry.icon} active={active === entry.href}>{entry.title}</NavItem>)}
      </NavSection>)}
    </NavList>
  </SiliconProvider>;
}

/**
 * The index: Docs, then Components and Blocks with their counts, each category and group a collapsible NavSection.
 * A search opens every section that has a match.
 */
function TreeNav({ nav, query, docs, roots = true }: { nav: NavCategory[]; query: string; docs: Doc[]; roots?: boolean }) {
  const pathname = usePathname();
  const active = pathname.replace(/\/$/, "") || "/";
  const { closeMenu, place } = useAppShell();
  const searching = query.length > 0;
  const visible = useMemo(() => nav
    .map(category => ({ ...category, groups: category.groups
      .map(group => ({ ...group, items: group.items.filter(item => !searching || [item.title, item.name, item.description, group.title, category.title].filter(Boolean).join(" ").toLowerCase().includes(query)) }))
      .filter(group => group.items.length) }))
    .filter(category => category.groups.length), [nav, query, searching]);
  useEffect(() => {
    if (place === "sidebar" && !searching) document.querySelector(`aside [aria-current="page"]`)?.scrollIntoView({ block: "nearest" });
  }, [active, place, searching]);

  const count = (categories: NavCategory[]) => categories.reduce((n, c) => n + c.groups.reduce((m, g) => m + g.items.length, 0), 0);
  // While searching every section with a match is open; otherwise each keeps its own state.
  const open = searching ? true : undefined;
  const rows = (items: NavCategory["groups"][number]["items"]) => items.map(item => <NavItem key={item.name} href={`/${item.name}`} icon={item.icon} active={active === `/${item.name}`}>{item.title}</NavItem>);
  const categories = (list: NavCategory[]) => list.map(category => <NavSection key={category.title} label={category.title} trailing={count([category])} collapsible open={open}>
    {category.groups.map(group => group.title
      ? <NavSection key={group.title} label={group.title} trailing={group.items.length} collapsible open={open}>{rows(group.items)}</NavSection>
      : rows(group.items))}
  </NavSection>);

  const components = visible.filter(category => category.kind === "component");
  const blocks = visible.filter(category => category.kind === "block");
  if (searching && !visible.length) {
    return <div className="sidebar-empty"><EmptyState icon={<SearchX size={20} aria-hidden="true" />} title="No matches" description={`Nothing is called “${query}”. Try a shorter word.`} /></div>;
  }
  return <SiliconProvider link={Link}>
    <NavList label="Silicon UI" onNavigate={closeMenu}>
      {!searching && docs.map(doc => <NavItem key={doc.href} href={doc.href} icon={doc.icon} active={active === doc.href}>{doc.title}</NavItem>)}
      {!roots && categories(visible)}
      {roots && components.length > 0 && <NavSection label="Components" icon={<Component {...ICON} />} trailing={count(components)}>{categories(components)}</NavSection>}
      {roots && blocks.length > 0 && <NavSection label="Blocks" icon={<LayoutTemplate {...ICON} />} trailing={count(blocks)}>{categories(blocks)}</NavSection>}
    </NavList>
  </SiliconProvider>;
}

const accentName = (name: string) => name === "tos" ? "TOS blue" : name[0]!.toUpperCase() + name.slice(1);

/** The sidebar's foot: one row, as Accounts' profile row, that opens the appearance menu upward. */
function Appearance() {
  const { theme, accent, corners, sidebar, setTheme, setAccent, setCorners, setSidebar } = useAppearance();
  return <DropdownMenuRoot>
    <DropdownMenuTrigger asChild>
      <Button variant="ghost" size="sm" className="appearance-trigger">
        <Palette size={16} strokeWidth={2} aria-hidden="true" />
        <span className="appearance-name">Appearance</span>
        <ChevronsUpDown size={14} strokeWidth={2} aria-hidden="true" className="appearance-chevron" />
      </Button>
    </DropdownMenuTrigger>
    <DropdownMenuContent side="top" align="start" className="appearance-menu">
      <DropdownMenuLabel>Theme</DropdownMenuLabel>
      <DropdownMenuRadioGroup value={theme} onValueChange={setTheme}>
        <DropdownMenuRadioItem value="light">Light</DropdownMenuRadioItem>
        <DropdownMenuRadioItem value="dark">Dark</DropdownMenuRadioItem>
      </DropdownMenuRadioGroup>
      <DropdownMenuSeparator />
      <DropdownMenuLabel>Accent</DropdownMenuLabel>
      <DropdownMenuRadioGroup value={accent} onValueChange={setAccent}>
        {accents.map(name => <DropdownMenuRadioItem key={name} value={name}>{accentName(name)}</DropdownMenuRadioItem>)}
      </DropdownMenuRadioGroup>
      <DropdownMenuSeparator />
      <DropdownMenuLabel>Corners</DropdownMenuLabel>
      <DropdownMenuRadioGroup value={corners} onValueChange={setCorners}>
        <DropdownMenuRadioItem value="squircle">Squircle</DropdownMenuRadioItem>
        <DropdownMenuRadioItem value="round">Round</DropdownMenuRadioItem>
      </DropdownMenuRadioGroup>
      <DropdownMenuSeparator />
      <DropdownMenuLabel>Sidebar</DropdownMenuLabel>
      <DropdownMenuRadioGroup value={sidebar} onValueChange={setSidebar}>
        <DropdownMenuRadioItem value="tree">Tree</DropdownMenuRadioItem>
        <DropdownMenuRadioItem value="sections">Sections</DropdownMenuRadioItem>
      </DropdownMenuRadioGroup>
    </DropdownMenuContent>
  </DropdownMenuRoot>;
}

/** The site's frame: Silicon UI's AppShell, with a search field that filters the catalogue in its sidebar. */
export function SiteShell({ nav, children, product = "UI", docs = siteDocs, links, storageKey = "silicon-ui-site-sidebar", roots = true }: {
  nav: NavCategory[];
  children: ReactNode;
  /** The product after "Team of Silicons" in the wordmark: "UI" for the docs, "Lab" for Silicon UI Lab. */
  product?: string;
  /** The rows above the catalogue (Introduction, Foundation). */
  docs?: Doc[];
  /** The foot's links; defaults to GitHub, npm and llms.txt. */
  links?: ReactNode;
  storageKey?: string;
  /** The tree's Components and Blocks roots. Off, the categories are the top level (Silicon UI Lab: Foundation, Components, Pages). */
  roots?: boolean;
}) {
  const [query, setQuery] = useState("");
  const { sidebar } = useAppearance();
  const field = useRef<HTMLInputElement>(null);
  const all = useMemo(() => sectionsOf(nav), [nav]);
  const q = query.trim().toLowerCase();
  const sections = useMemo(() => !q ? all : all
    .map(section => ({ ...section, entries: section.entries.filter(entry => entry.keywords.includes(q)) }))
    .filter(section => section.entries.length), [all, q]);

  // "/" (outside a field) or ⌘K / Ctrl K focuses the search field beside the page.
  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      if (event.defaultPrevented) return;
      const typing = event.target instanceof HTMLElement && event.target.closest("input, textarea, select, [contenteditable='true']");
      const shortcut = ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === "k") || (event.key === "/" && !typing);
      if (shortcut && field.current) { event.preventDefault(); field.current.focus(); field.current.select(); }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  return <AppShell
    className="site-shell"
    brand={brandOf(product)}
    brandMark={brandMarkOf(product)}
    rail
    search={<Search query={query} onQuery={setQuery} first={sections[0]?.entries[0]?.href} field={field} />}
    nav={sidebar === "tree" ? <TreeNav nav={nav} query={q} docs={docs} roots={roots} /> : <SiteNav sections={sections} query={q} docs={docs} />}
    account={<Appearance />}
    links={links ?? <>
      <ButtonLink href="https://github.com/teamofsilicons/silicon-ui" variant="soft" size="xs" target="_blank" rel="noreferrer">GitHub</ButtonLink>
      <ButtonLink href="https://www.npmjs.com/package/@teamofsilicons/silicon-ui" variant="soft" size="xs" target="_blank" rel="noreferrer">npm</ButtonLink>
      <ButtonLink href="/llms.txt" variant="soft" size="xs">llms.txt</ButtonLink>
    </>}
    linksLabel="Elsewhere"
    sidebarLabel={`Silicon ${product}`}
    storageKey={storageKey}
  >
    {children}
  </AppShell>;
}
