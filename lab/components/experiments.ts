import type { NavCategory } from "../../site/lib/catalog";

/** The components iterated on in the lab, as the docs site's sidebar groups them. */
export const experiments = [
  { name: "motion", title: "Motion", group: "Foundation", description: "Today's redesigns, now and with Silicon UI's motion." },
  { name: "filter-toolbar", title: "Filter toolbar", group: "Components", description: "Eleven versions; 7 shipped in 0.9.0." },
  { name: "pagination", title: "Pagination", group: "Components", description: "A quiet window, ends, a range, a page menu." },
  { name: "metric-card", title: "Metric card", group: "Components", description: "Quieter cards, a strip, rows, changes by meaning." },
  { name: "component-page", title: "Component page", group: "Pages", description: "The docs site's component page, low fidelity." },
] as const;

const groups = ["Foundation", "Components", "Pages"] as const;

/** The sidebar's catalogue: only the lab's experiments. */
export const labNav: NavCategory[] = [{
  title: "Lab",
  kind: "component",
  groups: groups.map(title => ({ title, items: experiments.filter(e => e.group === title).map(({ name, title, description }) => ({ name, title, description })) })),
}];
