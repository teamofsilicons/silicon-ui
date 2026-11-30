"use client";

import demo from "../../../site/demos/chip";
import { DemoVersions } from "../../components/demo-versions";

export default function Page() {
  return <DemoVersions title="Chip" demo={demo as never} versions={[{ title: "Tones and variants", example: "Tones and variants" }, { title: "Sizes", example: "Sizes" }, { title: "As filters", example: "As filters" }]} />;
}
