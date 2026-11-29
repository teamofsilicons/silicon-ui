"use client";

import demo from "../../../site/demos/nav-list";
import { DemoVersions } from "../../components/demo-versions";

export default function Page() {
  return <DemoVersions title="Nav list" demo={demo as never} versions={[{ title: "Links", example: "Links" }, { title: "An index", example: "An index" }]} />;
}
