"use client";

import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState, useSyncExternalStore } from "react";
import type { CSSProperties, KeyboardEvent, MouseEvent, PointerEvent, ReactNode } from "react";
import { Menu, Search, X } from "lucide-react";
import { SidebarRailContext, useRailTip, useSidebarRail } from "@/lib/sidebar-rail";
import { BottomSheet } from "../bottom-sheet/bottom-sheet";
import { Button } from "../button/button";
import { CommandPalette, type CommandItem } from "../command-palette/command-palette";
import { Dialog, DialogContent } from "../dialog/dialog";
import styles from "./app-shell.module.css";

/** Where a slot is drawn: beside the page (from 900px) or in the phone menu (under 900px). */
export type AppShellPlace = "sidebar" | "menu";

/** What AppShell's onNavigate receives when a link in the shell is followed. */
export interface AppShellNavigation {
  /** The link's address, as written in its href. */
  href: string;
  /** Where the link was: the sidebar beside the page, the phone menu, or the phone's top bar (the brand). */
  place: AppShellPlace | "top";
  /** The click. Call `event.preventDefault()` to stop the browser and navigate yourself (a guard, a page transition). */
  event: MouseEvent<HTMLElement>;
}

export interface AppShellProps {
  /** The product's wordmark, usually a link home. At the sidebar's head from 900px, in the top bar under 900px. */
  brand: ReactNode;
  /** Under the brand, above the navigation: a search field, for an app whose content people search (the Apps store's
   *  apps): usually a SearchField with `hideLabel` in a GET form, so it works without script. Search is not the command
   *  palette: with `commands` too, the field takes this place and ⌘K still opens the palette. Without it, `commands`
   *  draws the shell's own Search row here, which opens the palette. */
  search?: ReactNode;
  /** The sidebar's destinations, usually a NavList (size "md"). */
  nav: ReactNode;
  /** At the sidebar's foot: the signed-in account (a UserMenu or a profile switcher, a link to settings) or a sign-in
   *  button. Pass a function to draw it per place: a menu that opens upward beside the page, and its rows listed in
   *  place in the phone menu, so a phone never opens a second sheet over the first. */
  account?: ReactNode | ((place: AppShellPlace) => ReactNode);
  /** Under the account, over a hairline: links to other sites, usually soft `xs` ButtonLinks. */
  links?: ReactNode;
  /** The page. It is drawn in the page box, the only thing that scrolls from 900px. */
  children: ReactNode;
  /** Called when a link in the brand, search, nav, account or links is followed with a plain click, after the phone
   *  menu starts to close. Call `event.preventDefault()` to run your own guards or transitions instead of the browser's
   *  navigation. Modified clicks (a new tab) don't call it. */
  onNavigate?: (navigation: AppShellNavigation) => void;
  /** The sidebar's widths in px, narrowest first. With more than one, a handle on the page box's edge steps between them
   *  (drag, arrow keys, Home and End; a double-click goes back to `defaultStep`). */
  steps?: number[];
  /** Index into `steps` the sidebar starts at. Defaults to the middle step. */
  defaultStep?: number;
  /** Remembers the chosen width in this browser's localStorage under this key (and whether the rail is on, under
   *  `{storageKey}:rail`). Without it the width resets on reload. */
  storageKey?: string;
  /** Lets the sidebar fold into a rail: its icons alone, the words in a tip beside each. Dragging the handle narrower
   *  than the first step or ⌘B (Ctrl B elsewhere) folds it; the same widen it
   *  back to the last width. In the rail NavList rows are icons (a row without one is left out), a section that
   *  can't be icons (one that opens and closes, holds sections, or has rows without icons) is its icon that opens it in a
   *  flyout (left out when it has no icon), AccountMenu is the photo, `search` is a button that widens the sidebar and goes to the field, and `links`
   *  are hidden. Phones always get the whole sidebar. */
  rail?: boolean;
  /** Starts in the rail (until the person changes it, when `storageKey` remembers their choice). */
  defaultRail?: boolean;
  /** The brand's mark alone, for the rail's head: a square logo, usually the same link home. Without it the rail's head
   *  shows the start of `brand`. */
  brandMark?: ReactNode;
  /** Names the sidebar for screen readers. */
  sidebarLabel?: string;
  /** The phone menu's title and the menu button's name. */
  menuLabel?: string;
  /** Names the `links` navigation for screen readers. */
  linksLabel?: string;
  /** The skip link's words; it moves focus to the page box. */
  skipLabel?: string;
  /** The page box's id, the skip link's target. */
  mainId?: string;
  /** The command palette's commands. With any, ⌘K (Ctrl K elsewhere) opens and closes the palette, in a headerless
   *  dialog near the top of the window, and `useAppShell().openCommands()` opens it from a slot. */
  commands?: CommandItem[];
  /** Called with the chosen command, once the palette has started to close (so focus is back before the command moves it). */
  onCommand?: (item: CommandItem) => void;
  /** Whether the palette is open, to control it (with `onCommandsOpenChange`). */
  commandsOpen?: boolean;
  /** Called when the palette opens or closes: ⌘K, the Search button, Escape, or a choice. */
  onCommandsOpenChange?: (open: boolean) => void;
  /** The palette's name for screen readers, and the Search button's. */
  commandsLabel?: string;
  /** The palette's field placeholder. */
  commandsPlaceholder?: string;
  /** The shell's own Search button's words. */
  searchLabel?: string;
  /** Placement only, on the shell's root. */
  className?: string;
}

const DEFAULT_STEPS = [200, 248, 296];
/** The rail's width in px for the handle's snapping: a small control (CSS sets the real width). */
const RAIL = 32;
const NARROW = "(max-width: 899px)";

const noSubscribe = () => () => {};
/** False on the server and while hydrating, true after: the phone menu is a native popover until script runs. */
const useScripted = () => useSyncExternalStore(noSubscribe, () => true, () => false);
const subscribeNarrow = (change: () => void) => {
  const media = window.matchMedia(NARROW);
  media.addEventListener("change", change);
  return () => media.removeEventListener("change", change);
};

// The chosen width lives in localStorage, read as an external store so every shell with the same key agrees.
const stepListeners = new Set<() => void>();
const subscribeStep = (change: () => void) => {
  stepListeners.add(change);
  window.addEventListener("storage", change);
  return () => { stepListeners.delete(change); window.removeEventListener("storage", change); };
};
function readStored(key: string | undefined): number | null {
  if (!key) return null;
  try {
    const stored = window.localStorage.getItem(key);
    return stored === null ? null : Number(stored);
  } catch {
    return null;
  }
}
function readRail(key: string | undefined): boolean | null {
  if (!key) return null;
  try {
    const stored = window.localStorage.getItem(`${key}:rail`);
    return stored === null ? null : stored === "1";
  } catch {
    return null;
  }
}
function writeStored(key: string, step: number | boolean) {
  try {
    if (typeof step === "boolean") window.localStorage.setItem(`${key}:rail`, step ? "1" : "0");
    else window.localStorage.setItem(key, String(step));
  } catch {
    // Storage is off: the width still changes, it just isn't remembered.
  }
  stepListeners.forEach(change => change());
}

/** What `useAppShell()` returns. */
export interface AppShellContext {
  /** Where the calling slot is drawn. */
  place: AppShellPlace;
  /** Closes the phone menu. */
  closeMenu: () => void;
  /** Closes the phone menu and opens the command palette (when the shell has `commands`). */
  openCommands: () => void;
}

const ShellContext = createContext<AppShellContext>({ place: "sidebar", closeMenu: () => {}, openCommands: () => {} });

/**
 * Where the calling slot is drawn, a way to close the phone menu, and one to open the command palette. Without script
 * both copies of the sidebar are in the page, so a slot that needs an id can read `place` to keep them apart.
 */
export function useAppShell() {
  return useContext(ShellContext);
}

/** Follows a plain click on a link inside `place` to onNavigate. */
function linkClick(place: AppShellNavigation["place"], onNavigate: AppShellProps["onNavigate"], closeMenu: () => void) {
  return (event: MouseEvent<HTMLElement>) => {
    if (event.defaultPrevented || event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
    // A link in a slot's portal (a rail flyout) counts too: React carries its click here.
    const link = (event.target as Element).closest?.("a[href]");
    if (!link) return;
    if (link.getAttribute("target") && link.getAttribute("target") !== "_self") return;
    if (link.hasAttribute("download")) return;
    closeMenu();
    onNavigate?.({ href: link.getAttribute("href") ?? "", place, event });
  };
}

/**
 * Marks whether a scroller has more above or below what shows (`data-more-above`, `data-more-below`), so CSS can fade
 * that edge. Measured on scroll and whenever the scroller or its content changes size (a filter, a section opening).
 */
function useScrollEdges() {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const node = ref.current;
    if (!node) return;
    const measure = () => {
      const above = node.scrollTop > 1;
      const below = node.scrollTop + node.clientHeight < node.scrollHeight - 1;
      node.toggleAttribute("data-more-above", above);
      node.toggleAttribute("data-more-below", below);
    };
    measure();
    node.addEventListener("scroll", measure, { passive: true });
    const observer = typeof ResizeObserver === "undefined" ? null : new ResizeObserver(measure);
    observer?.observe(node);
    if (node.firstElementChild) observer?.observe(node.firstElementChild);
    return () => { node.removeEventListener("scroll", measure); observer?.disconnect(); };
  }, []);
  return ref;
}

type SidebarSlots = Pick<AppShellProps, "brand" | "brandMark" | "search" | "nav" | "account" | "links" | "linksLabel">;

/** An icon button of the rail's head (Search, when the app's search is a field), with its words in a tip. */
function HeadButton({ label, icon, onClick, keys }: { label: string; icon: ReactNode; onClick: () => void; keys?: string }) {
  const tip = useRailTip(true);
  return <>
    <button type="button" className={styles.railButton} aria-label={label} aria-keyshortcuts={keys} onClick={event => { tip.anchor.onPointerDown?.(); onClick(); event.currentTarget.blur(); }} {...tip.anchor}>{icon}</button>
    <span {...tip.tip} className={styles.tip}>{label}</span>
  </>;
}

function Sidebar({ place, brand, brandMark, search, railSearch, nav, account, links, linksLabel, rail = false }: { place: AppShellPlace; rail?: boolean; railSearch?: ReactNode } & SidebarSlots) {
  const drawnAccount = typeof account === "function" ? account(place) : account;
  const scroller = useScrollEdges();
  return (
    <SidebarRailContext.Provider value={rail}>
      <div className={styles.sidebar} data-place={place} data-rail={rail || undefined}>
        {/* The phone menu has the top bar's brand above it, so only the sidebar beside the page carries one. */}
        {(place === "sidebar" && brand) || search || (rail && railSearch) ? (
          <div className={styles.head}>
            {place === "sidebar" && brand ? (
              <div className={styles.brandRow}>
                <div className={styles.brand}>{rail && brandMark ? brandMark : brand}</div>
              </div>
            ) : null}
            {rail ? railSearch : search}
          </div>
        ) : null}
        {/* Beside the page only the navigation scrolls, so the head and foot stay in place however long it is. */}
        <div ref={scroller} className={styles.navScroll}><div>{nav}</div></div>
        {drawnAccount || links ? (
          <div className={styles.foot}>
            {drawnAccount ? <div className={styles.account}>{drawnAccount}</div> : null}
            {/* In the rail the links have no icon form: they are hidden but keep their room, so the account stays put. */}
            {links ? <nav className={styles.links} aria-label={linksLabel} data-hidden={rail || undefined} inert={rail || undefined}>{links}</nav> : null}
          </div>
        ) : null}
      </div>
    </SidebarRailContext.Provider>
  );
}

const detectApple = () => {
  const nav = navigator as Navigator & { userAgentData?: { platform?: string } };
  return /mac|iphone|ipad|ipod/i.test(nav.userAgentData?.platform ?? nav.platform ?? "");
};

/** The shell's own Search button: a soft, full-width row with the label at the start and the shortcut at the end. A plain
 *  button, because Button centres its label and has no way to spread it across the row. */
function SearchButton({ label, apple }: { label: string; apple: boolean }) {
  const shell = useAppShell();
  const rail = useSidebarRail();
  const tip = useRailTip(rail);
  return <>
    <button type="button" className={styles.search} onClick={shell.openCommands} aria-label={rail ? label : undefined} aria-keyshortcuts={apple ? "Meta+K" : "Control+K"} {...tip.anchor}>
      <Search size={16} strokeWidth={2.1} aria-hidden="true" />
      <span className={styles.searchLabel}>{label}</span>
      <kbd className={styles.keys} aria-hidden="true">{apple ? "⌘K" : "Ctrl K"}</kbd>
    </button>
    {rail ? <span {...tip.tip} className={styles.tip}>{label} <kbd className={styles.tipKeys}>{apple ? "⌘K" : "Ctrl K"}</kbd></span> : null}
  </>;
}

/** The handle on the page box's left edge: a grip forms on hover, focus or drag, and the sidebar snaps between steps. */
function SidebarResize({ steps, step, defaultStep, onStep, controls, railed, onRail }: { steps: number[]; step: number; defaultStep: number; onStep: (step: number) => void; controls: string; railed: boolean; onRail?: (rail: boolean) => void }) {
  const [dragging, setDragging] = useState(false);
  /** Where the sidebar starts, in client px, for the drag in progress. */
  const origin = useRef(0);
  const nearest = (width: number) => steps.reduce((best, candidate, index) => Math.abs(candidate - width) < Math.abs(steps[best]! - width) ? index : best, 0);

  const onPointerDown = (event: PointerEvent<HTMLDivElement>) => {
    if (event.button !== 0) return;
    const aside = document.getElementById(controls);
    if (!aside) return;
    event.preventDefault();
    origin.current = aside.getBoundingClientRect().left;
    event.currentTarget.setPointerCapture(event.pointerId);
    setDragging(true);
  };
  const onPointerMove = (event: PointerEvent<HTMLDivElement>) => {
    if (!dragging) return;
    const width = event.clientX - origin.current;
    // With a rail, narrower than halfway to the first step folds the sidebar; wider unfolds it.
    if (onRail) {
      const fold = width < (RAIL + steps[0]!) / 2;
      if (fold !== railed) onRail(fold);
      if (fold) return;
    }
    const next = nearest(width);
    if (next !== step) onStep(next);
  };
  const endDrag = (event: PointerEvent<HTMLDivElement>) => {
    if (!dragging) return;
    event.currentTarget.releasePointerCapture(event.pointerId);
    setDragging(false);
  };
  const onKeyDown = (event: KeyboardEvent<HTMLDivElement>) => {
    const rtl = getComputedStyle(event.currentTarget).direction === "rtl";
    const next = { ArrowLeft: rtl ? step + 1 : step - 1, ArrowRight: rtl ? step - 1 : step + 1, Home: 0, End: steps.length - 1 }[event.key];
    if (next === undefined) return;
    event.preventDefault();
    // With a rail it is the narrowest step: narrower than the first folds, anything wider from the rail unfolds.
    if (onRail) {
      if (railed) { if (event.key === "ArrowRight" && !rtl || event.key === "ArrowLeft" && rtl || event.key === "End") { onRail(false); if (event.key === "End") onStep(next); } return; }
      if (next < 0 || event.key === "Home") { onRail(true); return; }
    }
    onStep(next);
  };

  return (
    <div
      role="separator"
      aria-orientation="vertical"
      aria-label="Sidebar width"
      aria-controls={controls}
      aria-valuemin={onRail ? RAIL : steps[0]}
      aria-valuemax={steps[steps.length - 1]}
      aria-valuenow={railed ? RAIL : steps[step]}
      aria-valuetext={railed ? "Icons only" : `${steps[step]} pixels`}
      tabIndex={0}
      className={styles.resize}
      data-active={dragging ? "" : undefined}
      onPointerDown={onPointerDown}
      onPointerMove={onPointerMove}
      onPointerUp={endDrag}
      onPointerCancel={endDrag}
      onKeyDown={onKeyDown}
      onDoubleClick={() => { onRail?.(false); onStep(defaultStep); }}
    >
      <span className={styles.grip} aria-hidden="true" />
    </div>
  );
}

/**
 * An app's frame. From 900px: a full-height sidebar inset 8px from the window (the brand and search at its head, the
 * navigation, then the account and other sites at its foot; only the navigation scrolls, its edges fading while more
 * is past them) beside the page box, a surface with a hairline that scrolls the page; the window itself never scrolls;
 * the sidebar's width steps between `steps` with a handle on the page box's edge. Under 900px: a 56px
 * top bar with the brand and a menu button that opens the same sidebar in a sheet from the bottom, over a full-bleed page.
 *
 * Server-rendered pages work without script: the phone menu is a native popover until script runs, then a BottomSheet
 * (drag, detents, focus return). With `commands`, ⌘K opens a command palette and a Search button heads the sidebar. `--top-height` is what sticky things in the page stay clear of (PageBar reads it).
 */
export function AppShell({
  brand, brandMark, search, nav, account, links, children, onNavigate, steps = DEFAULT_STEPS, defaultStep, storageKey,
  rail: railable = false, defaultRail = false,
  sidebarLabel = "Sidebar", menuLabel = "Menu", linksLabel = "Other sites", skipLabel = "Skip to content", mainId = "main",
  commands, onCommand, commandsOpen, onCommandsOpenChange, commandsLabel = "Search pages and actions", commandsPlaceholder = "Search pages and actions",
  searchLabel = "Search", className,
}: AppShellProps) {
  const scripted = useScripted();
  const narrow = useSyncExternalStore(subscribeNarrow, () => window.matchMedia(NARROW).matches, () => false);
  const [menuOpen, setMenuOpen] = useState(false);
  const closeMenu = useCallback(() => setMenuOpen(false), []);
  const sidebarId = `${mainId}-sidebar`;
  const popoverId = `${mainId}-menu`;

  const first = Math.max(0, Math.min(steps.length - 1, defaultStep ?? Math.floor((steps.length - 1) / 2)));
  const stored = useSyncExternalStore(subscribeStep, () => readStored(storageKey), () => null);
  const [memory, setMemory] = useState(first);
  const raw = stored ?? memory;
  const step = Number.isInteger(raw) && raw >= 0 && raw < steps.length ? raw : first;
  const setStep = useCallback((next: number) => {
    const clamped = Math.max(0, Math.min(steps.length - 1, next));
    setMemory(clamped);
    if (storageKey) writeStored(storageKey, clamped);
  }, [steps.length, storageKey]);

  // The rail: remembered beside the width; off on a phone, which always gets the whole sidebar.
  const storedRail = useSyncExternalStore(subscribeStep, () => readRail(storageKey), () => null);
  const [railMemory, setRailMemory] = useState(defaultRail);
  const railed = railable && !(scripted && narrow) && (storedRail ?? railMemory);
  // Folding animates the sidebar's width while its rows stay drawn at the open width, so the moving edge clips the
  // words away over icons that never move; only once the width has settled are the rows drawn as the rail's (a tree
  // becomes its flyout icon). Unfolding draws the open rows at once and the widening edge uncovers them.
  const body = useRef<HTMLDivElement>(null);
  const [settled, setSettled] = useState(false);
  const drawnRail = railed && settled;
  useEffect(() => {
    const node = body.current;
    let cancelled = false;
    // While the width moves, the aside's edge fades the words it is passing over (data-moving).
    node?.setAttribute("data-moving", "");
    requestAnimationFrame(() => {
      const moving = node?.getAnimations?.().filter(animation => (animation as CSSTransition).transitionProperty === "grid-template-columns") ?? [];
      void Promise.all(moving.map(animation => animation.finished.catch(() => undefined))).then(() => {
        if (cancelled) return;
        node?.removeAttribute("data-moving");
        setSettled(railed);
      });
    });
    return () => { cancelled = true; };
  }, [railed]);
  const setRail = useCallback((next: boolean) => {
    setRailMemory(next);
    if (storageKey) writeStored(storageKey, next);
  }, [storageKey]);
  const apple = useSyncExternalStore(noSubscribe, detectApple, () => true);
  useEffect(() => {
    if (!railable) return;
    const onKey = (event: globalThis.KeyboardEvent) => {
      if (event.defaultPrevented || !(event.metaKey || event.ctrlKey) || event.altKey || event.shiftKey || event.key.toLowerCase() !== "b") return;
      // ⌘B means bold while typing, so it only folds the sidebar outside a field.
      if (event.target instanceof HTMLElement && event.target.closest("input, textarea, select, [contenteditable='true']")) return;
      event.preventDefault();
      setRail(!railed);
    };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [railable, railed, setRail]);
  // From the rail, Search widens the sidebar and goes to its field once it is drawn.
  const searchFromRail = useCallback(() => {
    setRail(false);
    requestAnimationFrame(() => document.getElementById(sidebarId)?.querySelector<HTMLElement>("input")?.focus());
  }, [setRail, sidebarId]);


  // The command palette: controlled when commandsOpen is given, else the shell's own.
  const hasCommands = Boolean(commands?.length);
  const [ownCommandsOpen, setOwnCommandsOpen] = useState(false);
  const paletteOpen = commandsOpen ?? ownCommandsOpen;
  const setPaletteOpen = useCallback((open: boolean) => {
    setOwnCommandsOpen(open);
    onCommandsOpenChange?.(open);
  }, [onCommandsOpenChange]);
  const openCommands = useCallback(() => {
    if (!hasCommands) return;
    setMenuOpen(false);
    setPaletteOpen(true);
  }, [hasCommands, setPaletteOpen]);
  useEffect(() => {
    if (!hasCommands) return;
    const onKey = (event: globalThis.KeyboardEvent) => {
      if (event.defaultPrevented || !(event.metaKey || event.ctrlKey) || event.altKey || event.shiftKey || event.key.toLowerCase() !== "k") return;
      event.preventDefault();
      setMenuOpen(false);
      setPaletteOpen(!paletteOpen);
    };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [hasCommands, paletteOpen, setPaletteOpen]);
  const choose = (item: CommandItem) => {
    setPaletteOpen(false);
    // After the dialog starts to close, so focus is back before the command moves it (a navigation, a drawer).
    requestAnimationFrame(() => onCommand?.(item));
  };

  const sidebarContext = useMemo(() => ({ place: "sidebar" as const, closeMenu, openCommands }), [closeMenu, openCommands]);
  const menuContext = useMemo(() => ({ place: "menu" as const, closeMenu, openCommands }), [closeMenu, openCommands]);
  const ownSearch = hasCommands ? <SearchButton label={searchLabel} apple={apple} /> : undefined;
  const slots = { brand, brandMark, search: search ?? ownSearch, nav, account, links, linksLabel };
  const menuBody = (
    <ShellContext.Provider value={menuContext}>
      <div onClick={linkClick("menu", onNavigate, closeMenu)}><Sidebar place="menu" {...slots} /></div>
    </ShellContext.Provider>
  );
  const menuIcon = <Menu size={18} strokeWidth={2} aria-hidden="true" />;

  return (
    <div className={[styles.shell, className].filter(Boolean).join(" ")}>
      <a className={styles.skip} href={`#${mainId}`}>{skipLabel}</a>
      {/* Drawn at every width and hidden from 900px by CSS, so a phone has it before the page knows its width. */}
      <header className={styles.top}>
        <ShellContext.Provider value={menuContext}>
          <div className={styles.topBrand} onClick={linkClick("top", onNavigate, closeMenu)}>{brand}</div>
        </ShellContext.Provider>
        {scripted ? (
          narrow ? (
            <BottomSheet title={menuLabel} open={menuOpen} onOpenChange={setMenuOpen} trigger={<Button variant="ghost" size="sm" aria-label={menuLabel}>{menuIcon}</Button>}>
              {menuBody}
            </BottomSheet>
          ) : null
        ) : (
          <Button variant="ghost" size="sm" popoverTarget={popoverId} aria-label={menuLabel}>{menuIcon}</Button>
        )}
      </header>
      <div ref={body} className={styles.body} data-rail={railed || undefined} style={{ "--sidebar-width": railed ? "var(--app-shell-rail)" : `${steps[step]}px`, "--sidebar-open": `${steps[step]}px` } as CSSProperties}>
        {/* With script, a phone never draws the sidebar beside the page (it is hidden there anyway). */}
        {scripted && narrow ? null : (
          <ShellContext.Provider value={sidebarContext}>
            <aside id={sidebarId} className={styles.aside} aria-label={sidebarLabel} onClick={linkClick("sidebar", onNavigate, closeMenu)}>
              {/* In the rail the shell's own Search button is an icon; an app's search field has no room, so a button widens
                  the sidebar and goes to it. */}
              <Sidebar place="sidebar" {...slots} rail={drawnRail} railSearch={search ? <HeadButton label={searchLabel} onClick={searchFromRail} icon={<Search size={16} strokeWidth={2.1} aria-hidden="true" />} /> : ownSearch} />
            </aside>
          </ShellContext.Provider>
        )}
        {/* A handle does nothing without script, so it appears once script runs. */}
        {scripted && !narrow && (steps.length > 1 || railable) ? <SidebarResize steps={steps} step={step} defaultStep={first} onStep={setStep} controls={sidebarId} railed={railed} onRail={railable ? setRail : undefined} /> : null}
        <main id={mainId} className={styles.main} tabIndex={-1}>{children}</main>
      </div>
      {/* The phone menu without script: a native popover, BottomSheet's place and corners. */}
      {scripted ? null : (
        <div id={popoverId} popover="auto" className={styles.popover} role="dialog" aria-label={menuLabel}>
          <div className={styles.popoverHead}>
            <span className={styles.popoverTitle}>{menuLabel}</span>
            <Button variant="ghost" size="sm" popoverTarget={popoverId} popoverTargetAction="hide" aria-label="Close"><X size={16} strokeWidth={2} aria-hidden="true" /></Button>
          </div>
          {menuBody}
        </div>
      )}
      {hasCommands ? (
        <Dialog open={paletteOpen} onOpenChange={setPaletteOpen}>
          <DialogContent title={commandsLabel} hideHeader placement="top">
            {paletteOpen ? <CommandPalette items={commands!} placeholder={commandsPlaceholder} label={commandsLabel} autoFocus onClose={() => setPaletteOpen(false)} onSelect={choose} /> : null}
          </DialogContent>
        </Dialog>
      ) : null}
    </div>
  );
}

export default AppShell;
