"use client";

import type { ReactNode } from "react";
import { Breadcrumb } from "../breadcrumb/breadcrumb";
import styles from "./page-bar.module.css";

export interface PageBarProps {
  /** The page's title, its h1. */
  title: ReactNode;
  /** A link back up, on nested pages: a crumb above the title. A page in the sidebar has none, so the bar is one line shorter. */
  parent?: { label: string; href: string };
  /** The h1's id, for a region or dialog that is named by the title. */
  titleId?: string;
  /** The page's supporting buttons, at the title's end. */
  actions?: ReactNode;
  /** Placement only. */
  className?: string;
}

/**
 * The bar at the top of a page: an optional link to the parent page, the title, and the page's actions at its end. It
 * stays pinned to the top of what scrolls, clear of a top bar (`--top-height`, set by AppShell), with a line under it.
 */
export function PageBar({ title, parent, titleId, actions, className }: PageBarProps) {
  return (
    <div className={[styles.bar, className].filter(Boolean).join(" ")}>
      {parent ? <Breadcrumb items={[parent]} includesCurrent={false} ariaLabel="Parent page" /> : null}
      <div className={styles.row}>
        <h1 id={titleId} className={styles.title}>{title}</h1>
        {actions ? <div className={styles.actions}>{actions}</div> : null}
      </div>
    </div>
  );
}

export default PageBar;
