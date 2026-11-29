import { redirect } from "next/navigation";

import { experiments } from "../components/experiments";

// Everything here is an experiment: the lab opens on the first one.
export default function Home() {
  redirect(`/${experiments[0].name}`);
}
