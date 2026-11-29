"use client";

import type { ComponentType } from "react";

import type { Demo } from "../../site/lib/demo";
import { LabPage, type Version } from "./lab-page";

/** One version: the docs demo's preview (no `example`) or one of its examples, by title. */
type Pick = { title: string; example?: string };

/**
 * A component as it is in production, shown with the docs site's own demo: every version is the shipped design, so
 * each carries the In Production chip.
 */
export function DemoVersions({ title, group = "Components", demo, versions }: { title: string; group?: string; demo: Demo<object>; versions: Pick[] }) {
  const list: Version[] = versions.map(({ title, example }, i) => {
    if (example) {
      const found = demo.examples?.find(entry => entry.title === example);
      if (!found) throw new Error(`No example "${example}" in ${title}'s demo`);
      return { n: i + 1, title, production: true, layout: found.stage?.layout, minHeight: found.stage?.minHeight, View: () => <>{found.render()}</> };
    }
    const Preview = demo.Preview, Component = demo.component as ComponentType<object> | undefined;
    return { n: i + 1, title, production: true, layout: demo.stage?.layout, minHeight: demo.stage?.minHeight,
      View: () => Preview ? <Preview props={demo.props ?? {}} /> : Component ? <Component {...demo.props} /> : null };
  });
  return <LabPage title={title} group={group} versions={list} />;
}
