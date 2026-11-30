import { Fragment, type ReactNode } from "react";
import { ChevronRight } from "lucide-react";

import { Breadcrumb } from "@/registry/components/breadcrumb/breadcrumb";

/**
 * The bar at the top of every page, as Silicon Accounts and the Apps store head theirs: pinned to the top of the page box
 * with a line under it, so the content passes behind. A nested page shows its path as Silicon UI's Breadcrumb, ending on
 * the page itself; a page with no nesting shows just its title. Supporting actions sit on the right.
 * AppShell's notes name a PageBar, but Silicon UI doesn't ship one yet; this is the site's until it does.
 */
export function PageBar({ title, trail = [], heading = true, stacked = false, actions }: {
  /** The page's name. */
  title: string;
  /** The levels above the page, outermost first. With none, the bar shows the title alone. */
  trail?: string[];
  /** Whether the bar carries the page's h1. False on a page whose own content has one (the homepage). */
  heading?: boolean;
  /** Silicon UI's Page bar layout: the levels above as a quiet line, the title under it as the h1. The levels aren't
   *  links: groups and categories have no pages of their own. */
  stacked?: boolean;
  actions?: ReactNode;
}) {
  const Title = heading ? "h1" : "div";
  const items = [...trail.map(label => ({ label })), { label: title }];
  if (stacked) {
    return <div className="page-bar" data-stacked="">
      <div className="page-bar-stack">
        {trail.length > 0 ? <p className="page-bar-path">{trail.map((label, index) => <Fragment key={label}>
          {index ? <ChevronRight size={14} aria-hidden="true" /> : null}<span>{label}</span>
        </Fragment>)}</p> : null}
        <Title className="page-bar-title">{title}</Title>
      </div>
      {actions}
    </div>;
  }
  return <div className="page-bar">
    {trail.length > 0
      // The breadcrumb's last crumb is the page, so the h1 is kept for screen readers only.
      // On phones the middle levels fold into the breadcrumb's "…" menu, so the path stays on one line.
      ? <>
          <div className="page-bar-wide"><Breadcrumb items={items} /></div>
          <div className="page-bar-narrow"><Breadcrumb items={items} maxItems={2} /></div>
          {heading ? <h1 className="page-bar-hidden">{title}</h1> : null}
        </>
      : <Title className="page-bar-title">{title}</Title>}
    {actions}
  </div>;
}
