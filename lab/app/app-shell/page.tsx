"use client";

import demo from "../../../site/demos/app-shell";
import { DemoVersions } from "../../components/demo-versions";

export default function Page() {
  return <DemoVersions title="App shell" demo={demo as never} versions={[{ title: "Sidebar and page box" }, { title: "Rail", example: "Icons only (rail)" }]} />;
}
