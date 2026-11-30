"use client";

import demo from "../../../site/demos/button";
import { DemoVersions } from "../../components/demo-versions";

export default function Page() {
  return <DemoVersions title="Button" demo={demo as never} versions={[{ title: "Soft", example: "Soft, for controls in a bar (experimental)" }, { title: "Muted labels", example: "Muted labels, for a bar beside text (experimental)" }, { title: "Link", example: "Link, for an action among words (experimental)" }, { title: "Compact", example: "Compact, for dense rows (experimental)" }]} />;
}
