"use client";

/*
 * Component page lab: the docs site's component page (site/components/item-page.tsx), low fidelity. Grey bars are
 * words, dashed boxes are stages, filled boxes are code. Every version keeps the page bar and the sidebar as they are.
 */

import type { CSSProperties, ReactNode } from "react";

import { LabPage } from "../../components/lab-page";
import s from "./page.module.css";

const w = (width: string | number): CSSProperties => ({ width: typeof width === "number" ? `${width}%` : width });
const Line = ({ width = 100 }: { width?: number | string }) => <div className={s.line} style={w(width)} />;
const Heading = () => <div className={s.heading} />;
const Box = ({ h, children }: { h: number; children?: ReactNode }) => <div className={s.box} style={{ height: h }}>{children}</div>;
const Code = ({ lines = 2 }: { lines?: number }) => <div className={s.code}>{Array.from({ length: lines }, (_, i) => <Line key={i} width={[60, 85, 40, 70][i % 4]} />)}</div>;
const Pills = ({ n = 3, on }: { n?: number; on?: number }) => <div className={s.row}>{Array.from({ length: n }, (_, i) => <div key={i} className={s.pill} data-on={i === on || undefined} />)}</div>;
const Table = ({ rows = 3 }: { rows?: number }) => <div className={s.table}>{Array.from({ length: rows }, (_, i) => <div key={i}><Line width={70} /><Line width={90} /><Line width={50} /></div>)}</div>;
const Bar = ({ end }: { end?: ReactNode }) => <div className={`${s.row} ${s.between} ${s.bar}`}>
  <div className={s.row}><div className={s.crumb} /><div className={s.crumb} /><div className={s.title} /></div>{end}
</div>;
const Lede = () => <div className={s.col} style={{ gap: 6 }}><Line width={80} /><Line width={55} /></div>;
const Page = ({ children }: { children: ReactNode }) => <div className={s.page}>{children}</div>;

/** 1: the page as it ships: everything, one section after another. */
function Today() {
  return <Page>
    <Bar />
    <Lede />
    <Pills n={2} />
    <Pills n={2} on={0} />
    <Box h={140}>Preview</Box>
    <Heading /><div className={s.grid}><Box h={56}>Example</Box><Box h={56}>Example</Box></div>
    <Heading /><Line width={40} /><Code lines={1} /><Line width={30} />
    <Heading /><Code lines={3} />
    <Heading /><Table />
    <Heading /><Pills n={3} />
    <Heading /><Pills n={4} />
  </Page>;
}

/** 2: the preview and its props, then install and the API. Examples, usage and dependencies go. */
function PreviewAndProps() {
  return <Page>
    <Bar />
    <Lede />
    <div className={s.split} style={{ gridTemplateColumns: "minmax(0,1fr) 112px", gap: 0 }}>
      <Box h={170}>Preview</Box>
      <div className={s.col} style={{ padding: "0 0 0 12px", gap: 10 }}>{[60, 80, 50, 70, 40].map((x, i) => <div key={i} className={s.col} style={{ gap: 5 }}><Line width={x} /><div className={s.pill} style={{ width: "100%" }} /></div>)}</div>
    </div>
    <Code lines={1} />
    <Heading /><Table rows={4} />
  </Page>;
}

/** 3: examples first, the way the lab shows versions; the API under them. */
function ExamplesFirst() {
  return <Page>
    <Bar />
    <Line width={60} />
    <div className={s.grid}>{["Default", "Sizes", "States", "In a form"].map(t => <div key={t} className={s.col} style={{ gap: 6 }}><Line width={30} /><Box h={70} /></div>)}</div>
    <Heading /><Code lines={1} />
    <Heading /><Table />
  </Page>;
}

/** 4: the page with a rail of its sections, so a long page is one click from any part. */
function WithRail() {
  return <Page>
    <Bar />
    <div className={s.split}>
      <div className={s.col}>
        <Lede />
        <Box h={140}>Preview</Box>
        <Heading /><div className={s.grid}><Box h={56} /><Box h={56} /></div>
        <Heading /><Code lines={2} />
        <Heading /><Table />
      </div>
      <div className={s.rail}>{[50, 70, 40, 80, 60, 45].map((x, i) => <Line key={i} width={x} />)}</div>
    </div>
  </Page>;
}

/** 5: one view at a time: the page bar's tabs pick Preview, Examples, API or Code. */
function Tabbed() {
  return <Page>
    <Bar end={<Pills n={4} on={0} />} />
    <Lede />
    <Box h={200}>Preview</Box>
    <Code lines={1} />
  </Page>;
}

const versions = [
  { n: 1, title: "Every section", production: true, View: Today },
  { n: 2, title: "Preview and props", View: PreviewAndProps },
  { n: 3, title: "Examples first", View: ExamplesFirst },
  { n: 4, title: "With a rail", View: WithRail },
  { n: 5, title: "Tabbed", View: Tabbed },
].map(v => ({ ...v, layout: "fill" as const }));

export default function ComponentPageLab() {
  return <LabPage title="Component page" group="Pages" versions={versions} />;
}
