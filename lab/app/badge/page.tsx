"use client";

import demo from "../../../site/demos/badge";
import { DemoVersions } from "../../components/demo-versions";

export default function Page() {
  return <DemoVersions title="Badge" demo={demo as never} versions={[{ title: "Drawn as a chip" }, { title: "With icons", example: "With icons" }]} />;
}
