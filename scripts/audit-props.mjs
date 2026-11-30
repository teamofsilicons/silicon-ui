#!/usr/bin/env node
/**
 * audit:props — tries every control in every component page's props panel and reports the ones that change nothing.
 *
 * For each page it records the live preview, then changes one control at a time (flips a switch, picks another option,
 * types words or a number), records the preview again and resets the panel. A control whose change leaves the preview
 * exactly as it was is reported, as is a page whose preview throws or whose panel is missing.
 *
 *   npm run site:dev                       # in another terminal
 *   npm run audit:props [-- http://localhost:3100] [slug …]
 *
 * CHROME=/path/to/chrome uses a browser that is already downloaded instead of Playwright's own.
 * Some changes only show on interaction (a delay, a hover state, a callback); read each report before fixing it.
 */
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { chromium } from "playwright";

const root = path.dirname(path.dirname(fileURLToPath(import.meta.url)));
const args = process.argv.slice(2);
const base = (args.find(arg => /^https?:/.test(arg)) ?? "http://localhost:3100").replace(/\/$/, "");
const named = args.filter(arg => !/^https?:/.test(arg));
const registry = JSON.parse(fs.readFileSync(path.join(root, "registry.json"), "utf8"));
const slugs = named.length ? named : registry.items.filter(item => item.type !== "registry:item" && item.type !== "registry:style").map(item => item.name);

const browser = await chromium.launch(process.env.CHROME ? { executablePath: process.env.CHROME } : {});
const page = await browser.newPage({ viewport: { width: 1280, height: 900 }, reducedMotion: "reduce" });
page.setDefaultTimeout(5000);
const wait = ms => page.waitForTimeout(ms);

// The preview as markup, without what only a screen reader hears (aria-*, role, title, ids), and with motion's moment-to-moment inline styles left in: a prop that only
// moves an inline style still counts.
const snapshot = () => page.evaluate(() => {
  const stage = document.querySelector("#preview .stage");
  return stage ? stage.innerHTML.replace(/ (aria-[\w-]+|id|for|role|title)="[^"]*"/g, "") : null;
});
const settle = async () => { await wait(450); };

const report = [];
for (const slug of slugs) {
  const errors = [];
  const onError = error => errors.push(String(error.message ?? error).split("\n")[0]);
  page.on("pageerror", onError);
  try {
    await page.goto(`${base}/${slug}`, { waitUntil: "networkidle", timeout: 30000 });
  } catch { report.push({ slug, issue: "page did not load" }); page.off("pageerror", onError); continue; }
  await settle();
  const rows = await page.$$eval(".controls .control", nodes => nodes.map(node => ({ name: node.querySelector(".control-name")?.textContent ?? "", kind: node.getAttribute("data-kind") })));
  const result = { slug, rows: rows.length, dead: [], errors };
  const resetPanel = async () => { const reset = page.locator(".controls-head button", { hasText: "Reset" }); if (await reset.count()) { await reset.click(); await settle(); } };
  // Noise: the same preview twice, untouched. A moving preview cannot be judged by markup alone.
  const a = await snapshot(); await settle(); const b = await snapshot();
  result.noisy = a !== b;
  for (let i = 0; i < rows.length; i++) {
    const row = page.locator(".controls .control").nth(i);
    const before = await snapshot();
    let tried = "";
    try {
      if (rows[i].kind === "boolean") { await row.getByRole("switch").click(); tried = "flip"; }
      else if (rows[i].kind === "enum") {
        const segments = row.locator("button[aria-pressed]");
        if (await segments.count()) {
          const n = await segments.count();
          for (let k = 0; k < n; k++) if ((await segments.nth(k).getAttribute("aria-pressed")) !== "true") { await segments.nth(k).click(); tried = `option ${k}`; break; }
        } else {
          await row.getByRole("combobox").click(); await wait(200);
          const options = page.getByRole("option");
          const n = await options.count();
          for (let k = 0; k < n; k++) if ((await options.nth(k).getAttribute("aria-selected")) !== "true" && (await options.nth(k).getAttribute("data-state")) !== "checked") { await options.nth(k).click(); tried = `option ${k}`; break; }
          if (!tried) await page.keyboard.press("Escape");
        }
      } else if (rows[i].kind === "number") {
        const input = row.locator("input").first();
        const current = Number(await input.inputValue()) || 0;
        await input.fill(String(current + 2)); await input.press("Tab"); tried = `number ${current + 2}`;
      } else if (rows[i].kind === "string") {
        await row.locator("input").first().fill("Changed words"); tried = "words";
      }
    } catch (error) { result.dead.push(`${rows[i].name} (could not change: ${String(error.message).split("\n")[0]})`); continue; }
    await settle();
    const after = await snapshot();
    if (tried && after === before) result.dead.push(`${rows[i].name} [${rows[i].kind}]`);
    await resetPanel();
  }
  page.off("pageerror", onError);
  report.push(result);
  const flag = result.dead.length || errors.length || !rows.length ? "✗" : "✓";
  console.log(`${flag} ${slug}: ${rows.length} controls${result.noisy ? " (moving preview)" : ""}${result.dead.length ? ` — no change: ${result.dead.join(", ")}` : ""}${errors.length ? ` — errors: ${[...new Set(errors)].join(" | ")}` : ""}`);
}
await browser.close();
fs.writeFileSync(process.env.AUDIT_OUT ?? "/dev/null", JSON.stringify(report, null, 2));
const bad = report.filter(r => r.issue || r.dead?.length || r.errors?.length || !r.rows);
console.log(`\naudit:props: ${report.length} pages, ${bad.length} with something to look at.`);
process.exit(bad.length ? 1 : 0);
