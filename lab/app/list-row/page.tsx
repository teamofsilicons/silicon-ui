"use client";

import demo from "../../../site/demos/list-row";
import { DemoVersions } from "../../components/demo-versions";

export default function Page() {
  return <DemoVersions title="List row" demo={demo as never} versions={[{ title: "Two-line row" }, { title: "An inbox", example: "An inbox" }]} />;
}
