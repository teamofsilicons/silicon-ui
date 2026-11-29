import type { ReactNode } from "react";

import { PageBar } from "../../site/components/page-bar";

export type Version = { n: string | number; title: string; View: () => ReactNode; layout?: "center" | "fill" };

/** The docs site's stage: the dotted canvas a preview sits on. */
export function Stage({ children, layout = "center" }: { children: ReactNode; layout?: "center" | "fill" }) {
  return <div className="stage" data-layout={layout} data-frame="full">
    <div className="stage-canvas"><div className="stage-content">{children}</div></div>
  </div>;
}

/** An experiment as the docs site lays out a component, cut to its examples: one stage per version. */
export function LabPage({ title, group, versions, children }: { title: string; group: string; versions?: Version[]; children?: ReactNode }) {
  return <>
    <PageBar title={title} trail={["Lab", group]} />
    <div className="page">
      <article className="content">
        {versions?.map(({ n, title, View, layout }) => <div key={n} className="example">
          <h3>{n} · {title}</h3>
          <Stage layout={layout}><View /></Stage>
        </div>)}
        {children}
      </article>
    </div>
  </>;
}
