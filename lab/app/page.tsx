import Link from "next/link";

import { PageBar } from "../../site/components/page-bar";
import { experiments } from "../components/experiments";

export default function Experiments() {
  return <>
    <PageBar title="Experiments" />
    <div className="page"><article className="content">
      <nav className="lab-list" aria-label="Experiments">
        {experiments.map(e => <Link key={e.name} href={`/${e.name}`}><b>{e.title}</b><span>{e.description}</span></Link>)}
      </nav>
    </article></div>
  </>;
}
