"use client";

import { useId } from "react";
import type { ButtonHTMLAttributes, CSSProperties, MouseEvent, ReactNode } from "react";
import { Check, ChevronsUpDown } from "lucide-react";
import { useRailTip, useSidebarRail } from "@/lib/sidebar-rail";
import styles from "./account-menu.module.css";

export interface AccountMenuProps {
  /** The signed-in account's name, on the row and at the head of the menu. */
  name: string;
  /** The account's photo. Without it the row shows its initials. */
  avatarSrc?: string;
  /** Under the name at the head of the menu, such as "c:anil · Carbon". Without it the head shows the name alone. */
  detail?: string;
  /** The menu's rows: AccountMenuItem, AccountMenuSeparator, AccountMenuLabel, or a form holding an item (a sign-out
   *  that posts). Server-rendered nodes are fine. */
  children: ReactNode;
  /** Shows the photo, name and detail at the head of the menu. Off when the rows already say who is signed in (an
   *  account switcher lists the current account first). */
  showIdentity?: boolean;
  /** `menu` (default): the row opens the rows in a popover above it. `list`: the rows in place, with no row and no
   *  popover, for a phone sheet that already holds the sidebar. */
  presentation?: "menu" | "list";
  /** The row's name for screen readers. Defaults to "Account, {name}". */
  label?: string;
  /** The popover's id. Defaults to a generated one. */
  id?: string;
  /** Placement only, on the row (or on the list). */
  className?: string;
}

export interface AccountMenuItemProps extends Omit<ButtonHTMLAttributes<HTMLButtonElement>, "children"> {
  /** The row's words. */
  children: ReactNode;
  /** At the row's start: a 16px icon, or an account's photo (AccountMenuAvatar). */
  icon?: ReactNode;
  /** A second line under the words, such as an account's id. */
  description?: ReactNode;
  /** At the row's end: a hint such as an arrow for a link that leaves the app. */
  trailing?: ReactNode;
  /** Marks the current choice (the signed-in account in a switcher) with a tick and aria-current. */
  current?: boolean;
  /** Makes the row a link. Without it the row is a button (type="button", or type="submit" inside a form). */
  href?: string;
  /** For a link: where it opens, such as "_blank". */
  target?: string;
  /** For a link: its rel, such as "noopener noreferrer". */
  rel?: string;
}

function initials(name: string) {
  return name.trim().split(/\s+/).slice(0, 2).map(part => part[0]?.toUpperCase()).join("");
}

/** An account's photo at the row's size, for an AccountMenuItem's icon (a switcher's accounts). */
export function AccountMenuAvatar({ name, src, size = "sm" }: { name: string; src?: string; size?: "sm" | "md" }) {
  return (
    <span className={styles.avatar} data-size={size} aria-hidden="true">
      {/* eslint-disable-next-line @next/next/no-img-element -- registry components stay framework agnostic */}
      {src ? <img src={src} alt="" className={styles.photo} /> : <span className={styles.initials}>{initials(name)}</span>}
    </span>
  );
}

/** Closes the menu a row sits in, so an app that changes the page without a load doesn't leave it open. */
function closeMenu(event: MouseEvent<HTMLElement>) {
  const popover = event.currentTarget.closest<HTMLElement>("[popover]");
  if (popover?.matches(":popover-open")) popover.hidePopover();
}

/** One row of the menu: a link with `href`, else a button. */
export function AccountMenuItem({ children, icon, description, trailing, current = false, href, target, rel, className, onClick, type, ...props }: AccountMenuItemProps) {
  const body = <>
    {icon ? <span className={styles.icon} aria-hidden="true">{icon}</span> : null}
    <span className={styles.words}>
      <span className={styles.itemLabel}>{children}</span>
      {description ? <span className={styles.description}>{description}</span> : null}
    </span>
    {current ? <Check className={styles.tick} size={16} strokeWidth={2} aria-hidden="true" /> : trailing ? <span className={styles.trailing} aria-hidden="true">{trailing}</span> : null}
  </>;
  const classes = [styles.item, className].filter(Boolean).join(" ");
  if (href) {
    return <a href={href} target={target} rel={rel} className={classes} aria-current={current || undefined} onClick={event => { onClick?.(event as unknown as MouseEvent<HTMLButtonElement>); closeMenu(event); }}>{body}</a>;
  }
  return <button {...props} type={type ?? "button"} className={classes} aria-current={current || undefined} onClick={event => { onClick?.(event); closeMenu(event); }}>{body}</button>;
}

/** A hairline between groups of rows. */
export function AccountMenuSeparator() {
  return <div className={styles.separator} role="separator" />;
}

/** A small heading over a group of rows, such as "Accounts on this browser". */
export function AccountMenuLabel({ children }: { children: ReactNode }) {
  return <div className={styles.label}>{children}</div>;
}

/**
 * A sidebar's account row and its menu, built on the browser's own popover so it works before script runs and in a
 * server-rendered page: the row (photo, name, up-down chevrons) is a button that opens the menu above it, anchored with
 * CSS anchor positioning where the browser has it (centred otherwise, as a popover is by default). Escape and a press
 * outside close it, focus returns to the row, and Tab moves through the rows. The rows are the app's own: links,
 * buttons, or a form that posts (a sign-out).
 */
export function AccountMenu({ name, avatarSrc, detail, children, showIdentity = true, presentation = "menu", label, id, className }: AccountMenuProps) {
  const generated = useId();
  // In AppShell's rail the row is the photo alone, its name in a tip, and the menu opens beside the rail.
  const rail = useSidebarRail();
  const tip = useRailTip(rail);
  const menuId = id ?? `account-menu${generated.replace(/[^a-zA-Z0-9-]/g, "")}`;

  if (presentation === "list") {
    return <div className={[styles.list, className].filter(Boolean).join(" ")}>{children}</div>;
  }

  const anchor = { "--account-menu-anchor": `--${menuId}` } as CSSProperties;
  return (
    <>
      <button type="button" className={[styles.row, className].filter(Boolean).join(" ")} data-rail={rail || undefined} popoverTarget={menuId} aria-haspopup="dialog" aria-label={label ?? `Account, ${name}`} {...tip.anchor} style={{ ...anchor, ...(rail ? { anchorName: `--${menuId}, ${String((tip.anchor.style as Record<string, string> | undefined)?.anchorName)}` } : null) }}>
        <AccountMenuAvatar name={name} src={avatarSrc} />
        <span className={styles.name}>{name}</span>
        <ChevronsUpDown className={styles.chevrons} size={16} strokeWidth={2} aria-hidden="true" />
      </button>
      {rail ? <span {...tip.tip} className={styles.tip}>{name}</span> : null}
      <div id={menuId} popover="auto" className={styles.menu} data-rail={rail || undefined} role="dialog" aria-label={label ?? `Account, ${name}`} style={anchor}>
        {showIdentity ? (
          <div className={styles.identity}>
            <AccountMenuAvatar name={name} src={avatarSrc} size="md" />
            <span className={styles.words}>
              <span className={styles.identityName}>{name}</span>
              {detail ? <span className={styles.description}>{detail}</span> : null}
            </span>
          </div>
        ) : null}
        {children}
      </div>
    </>
  );
}

export default AccountMenu;
