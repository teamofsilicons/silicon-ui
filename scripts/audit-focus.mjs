#!/usr/bin/env node
/**
 * audit:focus — finds keyboard focus rings that a clipping box cuts off, on every page of the docs site.
 *
 * A ring is drawn 2px outside its element by default (foundation.css, --focus-outline-offset). Inside anything that
 * clips (overflow other than visible, a mask, a clip-path) that ring is cut away, often entirely, so a keyboard user
 * can't see where they are. The fixes (docs/rules.md, "Accessibility"):
 *   - an element that fills a clipping box draws its ring inside: `--focus-outline-offset: -2px` on :focus-visible;
 *   - a trigger that fills a control's clipped shape moves the ring to the shape: the trigger sets
 *     `--focus-outline: transparent`, and `.shape:has(.trigger:focus-visible)` draws the outline.
 *
 * It focuses every focusable element as the keyboard would, then checks whether the ring reaches past a clipping
 * ancestor on a side where the element itself is inside it (an element bigger than its scroller is just scrolled).
 *
 *   npm run site:dev                         # in another terminal
 *   npm run audit:focus [-- http://localhost:3100] [slug …]
 *
 * CHROME=/path/to/chrome uses a browser that is already downloaded instead of Playwright's own.
 * Exits 1 when it finds a clipped ring. Open menus, dialogs and sheets are not opened, so their rows aren't covered.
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
const slugs = named.length ? named : ["", ...registry.items.filter(item => item.type !== "registry:item" && item.type !== "registry:style").map(item => item.name)];

function measure(isHome) {
  const label = node => {
    const scoped = [...node.classList].find(name => /-module__/.test(name));
    return `${node.tagName.toLowerCase()}${scoped ? `.${scoped.replace(/-module__\w+__/, ":")}` : node.classList[0] ? `.${node.classList[0]}` : ""}`;
  };
  const hidden = node => { for (let n = node; n; n = n.parentElement) { const s = getComputedStyle(n); if (s.opacity === "0" || s.visibility === "hidden") return true; } return false; };
  const found = [];
  const focusables = document.querySelectorAll('a[href], button, input, select, textarea, summary, [tabindex]:not([tabindex="-1"]), [contenteditable="true"]');
  for (const el of focusables) {
    if (el.disabled || !el.getClientRects().length || (!isHome && el.closest("aside"))) continue;
    el.focus();
    if (document.activeElement !== el || !el.matches(":focus-visible") || hidden(el)) continue;
    const style = getComputedStyle(el);
    if (style.outlineStyle === "none" || style.outlineColor === "rgba(0, 0, 0, 0)") continue;
    const reach = (parseFloat(style.outlineWidth) || 0) + (parseFloat(style.outlineOffset) || 0);
    if (reach <= 0) continue;
    const box = el.getBoundingClientRect();
    for (let a = el.parentElement; a && a !== document.body; a = a.parentElement) {
      const s = getComputedStyle(a);
      if (s.overflowX === "visible" && s.overflowY === "visible" && (!s.maskImage || s.maskImage === "none") && (!s.clipPath || s.clipPath === "none")) continue;
      const r = a.getBoundingClientRect();
      const clip = { l: r.left + a.clientLeft, t: r.top + a.clientTop, r: r.left + a.clientLeft + a.clientWidth, b: r.top + a.clientTop + a.clientHeight };
      // A side counts only when the element is inside the box there and its ring isn't, and the box can't scroll
      // further that way (then the ring is only scrolled out of view, not cut off).
      const more = { left: a.scrollLeft > .5, top: a.scrollTop > .5, right: a.scrollLeft + a.clientWidth < a.scrollWidth - .5, bottom: a.scrollTop + a.clientHeight < a.scrollHeight - .5 };
      const sides = [
        ["left", box.left >= clip.l - .5 && box.left - reach < clip.l - .5],
        ["top", box.top >= clip.t - .5 && box.top - reach < clip.t - .5],
        ["right", box.right <= clip.r + .5 && box.right + reach > clip.r + .5],
        ["bottom", box.bottom <= clip.b + .5 && box.bottom + reach > clip.b + .5],
      ].map(([side, cut]) => [side, cut && !more[side]]).filter(([, cut]) => cut).map(([side]) => side);
      if (sides.length) { found.push({ element: label(el), name: (el.getAttribute("aria-label") || el.textContent || "").trim().slice(0, 40), clippedBy: label(a), sides }); break; }
    }
  }
  return found;
}

// Known and accepted: the docs' full-bleed frame clips Carousel, whose slides peek past its edges on purpose (its ring
// sits 4px out, and nothing clips it in an app).
const ACCEPTED = [/^\/carousel  div\.carousel:viewport /, /^\/carousel  button\.carousel:control /];

const browser = await chromium.launch(process.env.CHROME ? { executablePath: process.env.CHROME } : {});
const page = await browser.newPage({ viewport: { width: 1440, height: 900 } });
let total = 0;
for (const slug of slugs) {
  await page.goto(`${base}/${slug}`, { waitUntil: "networkidle", timeout: 60_000 });
  await page.keyboard.press("Shift"); // keyboard modality, so focus() matches :focus-visible
  const found = await page.evaluate(measure, slug === "");
  const unique = [...new Map(found.map(item => [`${item.element}|${item.clippedBy}`, item])).values()];
  for (const item of unique) {
    const line = `/${slug}  ${item.element} (“${item.name}”) is cut off on the ${item.sides.join(", ")} by ${item.clippedBy}`;
    if (ACCEPTED.some(pattern => pattern.test(line))) continue;
    console.log(line);
    total++;
  }
}
await browser.close();
console.log(total ? `\naudit:focus: ${total} clipped focus ring${total === 1 ? "" : "s"}.` : `audit:focus: no clipped focus rings on ${slugs.length} pages.`);
process.exitCode = total ? 1 : 0;
