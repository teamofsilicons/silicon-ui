import type { Metadata } from "next";
import type { ReactNode } from "react";
import localFont from "next/font/local";

import "../../registry/foundation.css";
import "./lab.css";
import { LabShell } from "../components/shell";

const allo = localFont({
  src: [{ path: "../../node_modules/allo-font/fonts/webfonts/AlloVariable.woff2", weight: "100 900", style: "normal" }],
  variable: "--font-allo",
});

export const metadata: Metadata = {
  title: { default: "Silicon UI Lab", template: "%s · Silicon UI Lab" },
  description: "Design experiments for Silicon UI.",
};

// Follows the system's light or dark before first paint.
const theme = `try{document.documentElement.dataset.theme=matchMedia("(prefers-color-scheme: dark)").matches?"dark":"light"}catch(e){}`;

export default function RootLayout({ children }: { children: ReactNode }) {
  return <html lang="en" className={allo.variable} data-theme="light" data-accent="tos" data-corners="squircle" suppressHydrationWarning>
    <head><script dangerouslySetInnerHTML={{ __html: theme }} /></head>
    <body><LabShell>{children}</LabShell></body>
  </html>;
}
