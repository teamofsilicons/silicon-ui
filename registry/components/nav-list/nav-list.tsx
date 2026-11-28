"use client";

import { createContext, useCallback, useContext, useEffect, useId, useLayoutEffect, useMemo, useRef, useState } from "react";
import type { CSSProperties, MouseEvent, ReactNode, Ref } from "react";
import { FluidHoverHighlight, useFluidHover } from "@/lib/fluid-hover";
import { MenuHighlight } from "@/lib/menu-highlight";
import { SiliconLink } from "@/lib/silicon-provider";
import { Badge } from "../badge/badge";
import styles from "./nav-list.module.css";

type Box = { top: number; height: number; danger: boolean; glide: boolean };
const ITEM = "[data-nav-item]";
const boxOf = (item: HTMLElement): Omit<Box, "glide"> => ({ top: item.offsetTop, height: item.offsetHeight, danger: false });

/** What NavList's onNavigate receives: the chosen row's href, or none for an action row. */
export interface NavChoice { href?: string }

/** Lets NavItem reach its list without prop drilling: the active marker's position, and reporting a choice. */
const NavContext = createContext<{ activeChanged: () => void; navigate: (choice: NavChoice) => void } | null>(null);

export interface NavListProps {
  /** Names the navigation for screen readers, such as "Main" or "Settings". */
  label: string;
  /** NavItem and NavSection elements, in order. */
  children: ReactNode;
  /** Placement only (width, margins, grid area); the rows' look comes from the component. */
  className?: string;
  /** The `<nav>` element. */
  ref?: Ref<HTMLElement>;
  /**
   * Called when any row is chosen (click, Enter or Space; link and action rows), before it navigates or acts. A notification,
   * such as closing a phone sheet: it cannot cancel. Locked rows and modified clicks (a new tab or window) do not call it.
   */
  onNavigate?: (choice: NavChoice) => void;
}

/**
 * A sidebar's list of destinations: a `<nav>` with a list of NavItem rows, optionally grouped by NavSection. The row nearest
 * the pointer is lit (fluid hover), and the current page's marker glides when the page changes.
 */
export function NavList({ label, children, className, ref, onNavigate }: NavListProps) {
  const root = useRef<HTMLElement | null>(null);
  const [active, setActive] = useState<Box | null>(null);
  // The row nearest the pointer is lit, gaps included, and a click in a gap follows the row (lib/fluid-hover).
  const hover = useFluidHover(root, { items: ITEM });
  // The latest handler, read at choice time, so a new function each render never changes the context.
  const navigateHandler = useRef(onNavigate);
  useEffect(() => { navigateHandler.current = onNavigate; });

  const setRoot = useCallback((node: HTMLElement | null) => {
    root.current = node;
    if (typeof ref === "function") return ref(node);
    if (ref) ref.current = node;
  }, [ref]);

  // The active marker follows the item with aria-current. It glides only when the page changes, never on first paint.
  const measureActive = useCallback(() => {
    const found = root.current?.querySelector<HTMLElement>(`${ITEM}[aria-current="page"]`);
    // A current page inside a closed section has no box: no marker until it shows again.
    const item = found && found.offsetParent ? found : null;
    setActive(current => {
      if (!item) return null;
      const next = boxOf(item);
      return current && current.top === next.top && current.height === next.height ? current : { ...next, glide: current !== null };
    });
  }, []);
  useLayoutEffect(() => {
    measureActive();
    const node = root.current;
    if (!node || typeof ResizeObserver === "undefined") return;
    // A resize (a late font, a collapsing section) moves the marker at once; only a page change glides.
    const observer = new ResizeObserver(() => {
      const found = node.querySelector<HTMLElement>(`${ITEM}[aria-current="page"]`);
      const item = found && found.offsetParent ? found : null;
      setActive(current => {
        if (!item) return null;
        const next = boxOf(item);
        return current && current.top === next.top && current.height === next.height ? current : { ...next, glide: false };
      });
    });
    observer.observe(node);
    return () => observer.disconnect();
  }, [measureActive]);

  const context = useMemo(() => ({ activeChanged: measureActive, navigate: (choice: NavChoice) => navigateHandler.current?.(choice) }), [measureActive]);
  return (
    <NavContext.Provider value={context}>
      <nav ref={setRoot} aria-label={label} className={[styles.list, className].filter(Boolean).join(" ")} {...hover.handlers}>
        {/* The current page's marker paints over the hover fill, so hovering the current row never lightens it. */}
        <FluidHoverHighlight hover={hover} className={styles.highlight} />
        <MenuHighlight state={active} className={styles.active} />
        <ul className={styles.items}>{children}</ul>
      </nav>
    </NavContext.Provider>
  );
}

export interface NavSectionProps {
  /** The section's heading, such as "Workspace". */
  label: string;
  /** The section's NavItem rows, or NavSections nested in it (an index: Components › Actions › Buttons). */
  children: ReactNode;
  /** A 16px icon before the heading. */
  icon?: ReactNode;
  /** Content at the heading's end, such as how many rows it holds. */
  trailing?: ReactNode;
  /**
   * Makes the heading a row that opens and closes the section, with a chevron before it. A section holding the current
   * page keeps its heading lit while closed. Rows in a collapsible section are indented under its heading.
   */
  collapsible?: boolean;
  /** Whether a collapsible section starts open. Defaults to true. */
  defaultOpen?: boolean;
  /** Whether a collapsible section is open, to control it (with `onOpenChange`), such as opening every section while a search filters the rows. */
  open?: boolean;
  /** Called when a collapsible section's heading opens or closes it. */
  onOpenChange?: (open: boolean) => void;
}

/** How many collapsible sections a row sits in: its label steps in that many times. */
const DepthContext = createContext(0);

/** The disclosure chevron: points right while closed, down while open (CSS turns it). */
function Chevron() {
  return <svg className={styles.chevron} width="12" height="12" viewBox="0 0 12 12" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" focusable="false"><path d="M4.5 3 7.5 6l-3 3" /></svg>;
}

/**
 * A labelled group of NavItem rows inside a NavList. Sections nest, and a `collapsible` one opens and closes from its
 * heading, so a long catalogue reads as an index (a category, its groups, their pages).
 */
export function NavSection({ label, children, icon, trailing, collapsible = false, defaultOpen = true, open, onOpenChange }: NavSectionProps) {
  const id = useId();
  const listId = `${id}-rows`;
  const nav = useContext(NavContext);
  const [ownOpen, setOwnOpen] = useState(defaultOpen);
  const isOpen = !collapsible || (open ?? ownOpen);
  // Opening or closing moves the rows below, so the current page's marker follows at once.
  useLayoutEffect(() => { nav?.activeChanged(); }, [isOpen, nav]);
  const toggle = () => { const next = !isOpen; setOwnOpen(next); onOpenChange?.(next); };
  const depth = useContext(DepthContext);
  const inner = collapsible ? depth + 1 : depth;

  const heading = <>
    {collapsible ? <Chevron /> : null}
    {icon ? <span className={styles.icon} aria-hidden="true">{icon}</span> : null}
    <span className={styles.sectionText}>{label}</span>
    {trailing !== undefined && trailing !== null ? <span className={styles.trailing}>{trailing}</span> : null}
  </>;
  return (
    <li className={styles.section} data-collapsible={collapsible || undefined} data-open={collapsible ? String(isOpen) : undefined} style={{ "--nav-depth": depth } as CSSProperties}>
      {collapsible
        ? <button type="button" id={id} className={styles.sectionToggle} data-nav-item="" aria-expanded={isOpen} aria-controls={listId} onClick={toggle}>{heading}</button>
        : <div id={id} className={styles.sectionLabel}>{heading}</div>}
      <ul id={listId} className={styles.items} aria-labelledby={id} hidden={!isOpen} style={{ "--nav-depth": inner } as CSSProperties}>
        <DepthContext.Provider value={inner}>{children}</DepthContext.Provider>
      </ul>
    </li>
  );
}

interface NavItemBase {
  /** The row's label. */
  children: ReactNode;
  /** A 16px icon before the label. */
  icon?: ReactNode;
  /** The current page: sets aria-current="page" and the active marker. */
  active?: boolean;
  /** Turns the row off. It stays focusable (aria-disabled) so keyboard users can reach it and hear why. */
  disabled?: boolean;
  /** Why the row is off, such as "Pro". Shown as a badge and read as the row's description. Only shown when disabled. */
  reason?: string;
  /** Content at the row's end, such as a count or an avatar. Hidden while a reason shows. */
  trailing?: ReactNode;
  /**
   * Called each time the pointer enters the row or it receives focus, before it is chosen: start loading the destination
   * (prefetch). It can fire more than once, so keep it idempotent. Not called while disabled.
   */
  onIntent?: () => void;
  /** Placement only; the row's look comes from the component. */
  className?: string;
}

export type NavItemProps = NavItemBase & (
  | { /** A destination, rendered with the SiliconProvider's link. */ href: string; onSelect?: never }
  | { href?: never; /** An action, such as opening search. */ onSelect: () => void }
);

/** One row of a NavList: a link by `href`, or an action by `onSelect`. */
export function NavItem({ children, icon, active = false, disabled = false, reason, trailing, onIntent, className, href, onSelect }: NavItemProps) {
  const nav = useContext(NavContext);
  const reasonId = useId();
  const showReason = disabled && reason;
  useLayoutEffect(() => { nav?.activeChanged(); }, [active, nav]);

  const content = <>
    {icon ? <span className={styles.icon} aria-hidden="true">{icon}</span> : null}
    <span className={styles.label}>{children}</span>
    {/* Hidden from the name and read once, as the description (aria-describedby reads hidden text). */}
    {showReason ? <Badge id={reasonId} size="sm" className={styles.reason} aria-hidden="true">{reason}</Badge>
      : trailing ? <span className={styles.trailing}>{trailing}</span> : null}
  </>;
  const shared = {
    className: [styles.item, className].filter(Boolean).join(" "),
    "data-nav-item": "",
    "aria-current": active ? "page" as const : undefined,
    "aria-disabled": disabled || undefined,
    "aria-describedby": showReason ? reasonId : undefined,
  };

  if (disabled) {
    // No href and no action: it can be focused and read, but not followed.
    return <li><span {...shared} role={href ? "link" : "button"} tabIndex={0} onClick={(event: MouseEvent<HTMLElement>) => event.preventDefault()}>{content}</span></li>;
  }
  const intent = onIntent ? { onPointerEnter: onIntent, onFocus: onIntent } : {};
  if (href !== undefined) {
    // A modified click opens a new tab or window, so this page stays where it is: no choice to report.
    const onClick = (event: MouseEvent<HTMLAnchorElement>) => { if (event.button === 0 && !event.metaKey && !event.ctrlKey && !event.shiftKey && !event.altKey) nav?.navigate({ href }); };
    return <li><SiliconLink {...shared} {...intent} href={href} onClick={onClick}>{content}</SiliconLink></li>;
  }
  return <li><button {...shared} {...intent} type="button" onClick={() => { nav?.navigate({}); onSelect?.(); }}>{content}</button></li>;
}

export default NavList;
