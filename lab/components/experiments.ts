import { createElement } from "react";
import { Spline, SwatchBook, Type, type LucideIcon } from "lucide-react";

import type { NavCategory } from "../../site/lib/catalog";

const icon = (Icon: LucideIcon) => createElement(Icon, { size: 16, strokeWidth: 2 });

/** The components iterated on in the lab, as the docs site's sidebar groups them. */
export const experiments = [
  { name: "typography", title: "Typography", group: "Foundation", icon: icon(Type), description: "Allo, nine roles." },
  { name: "colors", title: "Colors", group: "Foundation", icon: icon(SwatchBook), description: "Accounts' colours and the tones." },
  { name: "motion", title: "Motion", group: "Foundation", icon: icon(Spline), description: "Today's redesigns, now and with Silicon UI's motion." },
  { name: "account-menu", type: "Actions", title: "Account menu", group: "Components", description: "The sidebar's account row." },
  { name: "app-shell", type: "Disclosure", title: "App shell", group: "Components", description: "Sidebar, page box and rail." },
  { name: "badge", type: "Data", title: "Badge", group: "Components", description: "Drawn as a chip." },
  { name: "button", type: "Actions", title: "Button", group: "Components", description: "Soft, muted, link, compact." },
  { name: "chip", type: "Other", title: "Chip", group: "Components", description: "Tones, sizes, filters." },
  { name: "filter-toolbar", type: "Data", title: "Filter toolbar", group: "Components", description: "Eleven versions; 7 shipped in 0.9.0." },
  { name: "list-row", type: "Other", title: "List row", group: "Components", description: "A two-line row." },
  { name: "metric-card", type: "Data", title: "Metric card", group: "Components", description: "Quieter cards, a strip, rows, changes by meaning." },
  { name: "nav-list", type: "Other", title: "Nav list", group: "Components", description: "Links and an index." },
  { name: "page-bar", type: "Disclosure", title: "Page bar", group: "Components", description: "Title, back link, actions." },
  { name: "pagination", type: "Disclosure", title: "Pagination", group: "Components", description: "A quiet window, ends, a range, a page menu." },
  { name: "segmented-control", type: "Inputs", title: "Segmented control", group: "Components", description: "Tabs' thinner frame." },
  { name: "component-page", title: "Component page", group: "Pages", description: "The docs site's component page, low fidelity." },
  { name: "props-panel", title: "Props panel", group: "Pages", description: "Five ways to try a component's props, live." },
] as const;

const groups = ["Foundation", "Components", "Pages"] as const;
/** The docs site's component categories, in its order. */
const types = ["Actions", "Inputs", "Disclosure", "Feedback", "Data", "Text", "Special", "Other"];

type Experiment = (typeof experiments)[number];
const entry = (e: Experiment) => ({ name: e.name, title: e.title, description: e.description, icon: "icon" in e ? e.icon : undefined });

/** The sidebar's catalogue: Foundation, Components and Pages at the top; components nested by type, as in the docs. */
export const labNav: NavCategory[] = groups.map(title => {
  const list = experiments.filter(e => e.group === title);
  return {
    title,
    kind: "component",
    groups: title === "Components"
      ? types.map(type => ({ title: type, items: list.filter(e => "type" in e && e.type === type).map(entry) })).filter(group => group.items.length)
      : [{ title: "", items: list.map(entry) }],
  };
});
