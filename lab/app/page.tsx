import Link from "next/link";

import { PageBar } from "@/registry/components/page-bar/page-bar";
import { experiments } from "../components/experiments";

export default function Index() {
  return <>
    <PageBar title="Experiments" />
    <nav className="index" aria-label="Experiments">
      {experiments.map(e => <Link key={e.href} href={e.href}><b>{e.title}</b><span>{e.line}</span></Link>)}
    </nav>
  </>;
}
