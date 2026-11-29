"use client";

import demo from "../../../site/demos/page-bar";
import { DemoVersions } from "../../components/demo-versions";

export default function Page() {
  return <DemoVersions title="Page bar" demo={demo as never} versions={[{ title: "A page in the sidebar", example: "A page in the sidebar" }, { title: "A nested page", example: "A nested page" }]} />;
}
