import { createElement } from "react";
import { Spline, SwatchBook, Type, type LucideIcon } from "lucide-react";

import type { NavCategory } from "../../site/lib/catalog";

const icon = (Icon: LucideIcon) => createElement(Icon, { size: 16, strokeWidth: 2 });

/** The components iterated on in the lab, as the docs site's sidebar groups them. */
export const experiments = [
  { name: "typography", title: "Typography", group: "Foundation", icon: icon(Type), description: "Allo, nine roles." },
  { name: "colors", title: "Colors", group: "Foundation", icon: icon(SwatchBook), description: "Accounts' colours and the tones." },
  { name: "motion", title: "Motion", group: "Foundation", icon: icon(Spline), description: "Today's redesigns, now and with Silicon UI's motion." },
  { name: "account-menu", title: "Account menu", group: "Components", description: "The sidebar's account row." },
  { name: "app-shell", title: "App shell", group: "Components", description: "Sidebar, page box and rail." },
  { name: "badge", title: "Badge", group: "Components", description: "Drawn as a chip." },
  { name: "button", title: "Button", group: "Components", description: "Soft, muted, link, compact." },
  { name: "chip", title: "Chip", group: "Components", description: "Tones, sizes, filters." },
  { name: "filter-toolbar", title: "Filter toolbar", group: "Components", description: "Eleven versions; 7 shipped in 0.9.0." },
  { name: "list-row", title: "List row", group: "Components", description: "A two-line row." },
  { name: "metric-card", title: "Metric card", group: "Components", description: "Quieter cards, a strip, rows, changes by meaning." },
  { name: "nav-list", title: "Nav list", group: "Components", description: "Links and an index." },
  { name: "page-bar", title: "Page bar", group: "Components", description: "Title, back link, actions." },
  { name: "pagination", title: "Pagination", group: "Components", description: "A quiet window, ends, a range, a page menu." },
  { name: "segmented-control", title: "Segmented control", group: "Components", description: "Tabs' thinner frame." },
  { name: "component-page", title: "Component page", group: "Pages", description: "The docs site's component page, low fidelity." },
] as const;

const groups = ["Foundation", "Components", "Pages"] as const;

/** The sidebar's catalogue: Foundation, Components and Pages, each a top-level section. */
export const labNav: NavCategory[] = groups.map(title => ({
  title,
  kind: "component",
  groups: [{ title: "", items: experiments.filter(e => e.group === title).map(e => ({ name: e.name, title: e.title, description: e.description, icon: "icon" in e ? e.icon : undefined })) }],
}));
