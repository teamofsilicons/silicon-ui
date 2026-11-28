"use client";

import { createContext, useContext, useId, useRef } from "react";
import type { CSSProperties, FocusEvent, KeyboardEvent, RefObject } from "react";

/**
 * Whether a slot is drawn in AppShell's rail: the sidebar at its icon-only width. AppShell provides it; NavList and
 * AccountMenu read it to draw their rows as icons, with the words in a tip beside the rail.
 */
export const SidebarRailContext = createContext(false);

/** True inside AppShell's rail. */
export function useSidebarRail() {
  return useContext(SidebarRailContext);
}

const anchored = () => typeof CSS !== "undefined" && CSS.supports("anchor-name: --a");

/**
 * The words of an icon-only row, shown beside it while the pointer is on it or the keyboard is on it: a manual popover in
 * the top layer (so the rail's clipping never cuts it), anchored to the row's end. It is decoration (aria-hidden); the
 * row keeps its words as its name. Where the browser can't anchor a popover it never shows.
 */
export function useRailTip(enabled: boolean) {
  const id = useId().replace(/[^a-zA-Z0-9-]/g, "");
  const tip = useRef<HTMLSpanElement>(null);
  const name = `--rail-tip-${id}`;
  const show = () => {
    const node = tip.current;
    if (!enabled || !node || !anchored() || node.matches(":popover-open")) return;
    try { node.showPopover(); } catch { /* not connected yet */ }
  };
  const hide = () => {
    const node = tip.current;
    if (node?.matches(":popover-open")) node.hidePopover();
  };
  return {
    anchor: enabled ? {
      style: { anchorName: name } as CSSProperties,
      onPointerEnter: show,
      onPointerLeave: hide,
      onPointerDown: hide,
      onFocus: (event: FocusEvent<HTMLElement>) => { if (event.currentTarget.matches(":focus-visible")) show(); },
      onBlur: hide,
      onKeyDown: (event: KeyboardEvent<HTMLElement>) => { if (event.key === "Escape") hide(); },
    } : {},
    tip: { ref: tip as RefObject<HTMLSpanElement>, popover: "manual" as const, "aria-hidden": true, style: { positionAnchor: name } as CSSProperties },
  };
}
