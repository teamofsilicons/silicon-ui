"use client";

import demo from "../../../site/demos/segmented-control";
import { DemoVersions } from "../../components/demo-versions";

export default function Page() {
  return <DemoVersions title="Segmented control" demo={demo as never} versions={[{ title: "Thinner frame" }, { title: "Compact", example: "Compact (experimental)" }]} />;
}
