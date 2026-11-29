import type { Metadata } from "next";
import type { ReactNode } from "react";
import { FlaskConical } from "lucide-react";
import localFont from "next/font/local";

import "../../registry/foundation.css";
import "../../site/app/site.css";
import "./lab.css";
import { SiteShell } from "../../site/components/sidebar";
import { ButtonLink } from "@/registry/components/button-link/button-link";
import { labNav } from "../components/experiments";

const allo = localFont({
  src: [{ path: "../../node_modules/allo-font/fonts/webfonts/AlloVariable.woff2", weight: "100 900", style: "normal" }],
  variable: "--font-allo",
});

export const metadata: Metadata = {
  title: { default: "Silicon UI Lab", template: "%s · Silicon UI Lab" },
  description: "Design experiments for Silicon UI.",
};

// The docs site's appearance, applied before first paint.
const appearance = `try{var s=JSON.parse(localStorage.getItem("site-appearance")||"{}");var d=document.documentElement;d.dataset.theme=s.theme||(matchMedia("(prefers-color-scheme: dark)").matches?"dark":"light");d.dataset.accent=s.accent||"tos";d.dataset.corners=s.corners||"squircle";d.dataset.sidebar=s.sidebar||"sections"}catch(e){}`;

const ICON = { size: 16, strokeWidth: 2 } as const;
const docs = [{ href: "/", title: "Experiments", icon: <FlaskConical {...ICON} /> }];
const links = <>
  <ButtonLink href="https://ui.teamofsilicons.com" variant="soft" size="xs" target="_blank" rel="noreferrer">Docs</ButtonLink>
  <ButtonLink href="https://github.com/teamofsilicons/silicon-ui/tree/main/lab" variant="soft" size="xs" target="_blank" rel="noreferrer">GitHub</ButtonLink>
</>;

export default function RootLayout({ children }: { children: ReactNode }) {
  return <html lang="en" className={allo.variable} data-theme="light" data-accent="tos" data-corners="squircle" suppressHydrationWarning>
    <head><script dangerouslySetInnerHTML={{ __html: appearance }} /></head>
    <body>
      <SiteShell nav={labNav} product="Lab" docs={docs} links={links} storageKey="silicon-ui-lab-sidebar">{children}</SiteShell>
    </body>
  </html>;
}
