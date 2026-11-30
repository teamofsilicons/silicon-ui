"use client";

import demo from "../../../site/demos/account-menu";
import { DemoVersions } from "../../components/demo-versions";

export default function Page() {
  return <DemoVersions title="Account menu" demo={demo as never} versions={[{ title: "Account row" }, { title: "Switching accounts", example: "Switching accounts" }, { title: "In a phone sheet", example: "In a phone sheet" }]} />;
}
