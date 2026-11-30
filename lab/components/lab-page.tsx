import type { ReactNode } from "react";

import { Chip } from "@/registry/components/chip/chip";
import { PageBar } from "../../site/components/page-bar";

/** production: the version is the component as it ships today, marked with a chip. */
export type Version = { n: string | number; title: string; View: () => ReactNode; layout?: "center" | "fill"; minHeight?: number; production?: boolean;
  /** bare: the version draws its own stage, so the page shows it without one around it. */
  bare?: boolean };

/** The docs site's stage: the dotted canvas a preview sits on. */
export function Stage({ children, layout = "center", minHeight }: { children: ReactNode; layout?: "center" | "fill"; minHeight?: number }) {
  return <div className="stage" data-layout={layout} data-frame="full" style={minHeight ? { minHeight } : undefined}>
    <div className="stage-canvas"><div className="stage-content">{children}</div></div>
  </div>;
}

/** An experiment as the docs site lays out a component, cut to its examples: one stage per version. */
export function LabPage({ title, group, versions, children }: { title: string; group: string; versions?: Version[]; children?: ReactNode }) {
  return <>
    <PageBar title={title} trail={["Lab", group]} />
    <div className="page">
      <article className="content">
        {versions?.map(({ n, title, View, layout, minHeight, production, bare }) => <div key={n} className="example">
          <h3 className="lab-title">{n} · {title}{production && <Chip size={20} tone="green">In Production</Chip>}</h3>
          {bare ? <View /> : <Stage layout={layout} minHeight={minHeight}><View /></Stage>}
        </div>)}
        {children}
      </article>
    </div>
  </>;
}
