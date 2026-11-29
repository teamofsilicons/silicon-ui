#!/usr/bin/env node
/**
 * audit:centring — finds controls whose words, or an icon beside them, sit off the control's middle, on every page of
 * the docs site.
 *
 * A control (a button, a link styled as one, a tab, a segment, a menu row, a chip) should centre its capitals: the
 * middle of a capital letter on the middle of the control, and any icon on that same line. Two things push them off:
 *   - words laid out on a line of text, whose box keeps room for descenders below the baseline (1 to 2px at 12px);
 *   - an icon that sits on the text's baseline (inline) instead of being centred beside it (a flex item).
 * The fixes (docs/new-components.md, "Optical centring"): centre the content with flex, and put the words in their own
 * element with `text-box: trim-both cap alphabetic`.
 *
 * It measures every single-line control with words: the middle of its capitals (a cap-high probe on the words' baseline) against
 * the middle of the control, and the middle of each icon against the middle of the capitals.
 *
 *   npm run site:dev                         # in another terminal
 *   npm run audit:centring [-- http://localhost:3100] [slug …]
 *
 * CHROME=/path/to/chrome uses a browser that is already downloaded instead of Playwright's own.
 * Exits 1 when anything is more than half a pixel off. Open menus, dialogs and sheets are not opened.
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
const TOLERANCE = .5;

async function measure(tolerance) {
  // Measure with the page's own fonts, not a fallback.
  await document.fonts.ready;
  const label = node => {
    const scoped = [...node.classList].find(name => /-module__/.test(name));
    return `${node.tagName.toLowerCase()}${scoped ? `.${scoped.replace(/-module__\w+__/, ":")}` : node.classList[0] ? `.${node.classList[0]}` : ""}`;
  };
  // Not drawn: hidden, transparent, or screen-reader-only (a 1px box, or clipped away).
  const hidden = node => {
    for (let n = node; n; n = n.parentElement) {
      const s = getComputedStyle(n);
      if (s.opacity === "0" || s.visibility === "hidden" || s.display === "none" || /inset\(50%/.test(s.clipPath) || /rect\(0/.test(s.clip)) return true;
      const r = n.getBoundingClientRect();
      if (s.position === "absolute" && (r.width <= 1 || r.height <= 1)) return true;
    }
    return false;
  };
  // Where the capitals' middle is, as laid out: a zero-width, cap-high inline box placed just before the words sits on
  // their baseline, so its middle is the capitals' middle. Words that are a flex or grid item of their own are wrapped
  // in a span for the moment (the same box an anonymous item makes), so the probe joins their line. Then all is undone.
  const capMiddleOf = text => {
    const parent = text.parentElement;
    const display = getComputedStyle(parent).display;
    let wrap = null;
    if (/flex|grid/.test(display)) { wrap = document.createElement("span"); parent.insertBefore(wrap, text); wrap.appendChild(text); }
    const probe = document.createElement("span");
    probe.style.cssText = "display:inline-block;width:0;height:1cap;margin:0;padding:0;border:0;vertical-align:baseline";
    text.parentElement.insertBefore(probe, text);
    const r = probe.getBoundingClientRect();
    probe.remove();
    if (wrap) { parent.insertBefore(text, wrap); wrap.remove(); }
    return r.top + r.height / 2;
  };
  const found = [];
  const controls = document.querySelectorAll('button, a[class*="button"], [role="tab"], [role="menuitem"], [role="menuitemradio"], [role="menuitemcheckbox"], [role="option"], [class*="chip-module__"][class*="__chip"], [class*="badge-module__"]');
  for (const el of controls) {
    const box = el.getBoundingClientRect();
    if (!box.width || box.height < 12 || box.height > 48 || hidden(el)) continue;
    // The first words actually drawn: not screen-reader-only text, not a hidden label kept for measuring.
    const walker = document.createTreeWalker(el, NodeFilter.SHOW_TEXT, { acceptNode: node => {
      const parent = node.parentElement;
      if (!node.textContent.trim() || !parent || hidden(parent)) return NodeFilter.FILTER_SKIP;
      // A count or a dot pinned to a corner (position: absolute) isn't on the control's line.
      for (let n = parent; n && n !== el; n = n.parentElement) if (getComputedStyle(n).position === "absolute") return NodeFilter.FILTER_SKIP;
      const r = parent.getBoundingClientRect();
      return r.width > 2 && r.height > 2 ? NodeFilter.FILTER_ACCEPT : NodeFilter.FILTER_SKIP;
    } });
    const texts = [];
    for (let node = walker.nextNode(); node; node = walker.nextNode()) texts.push(node);
    if (!texts.length) continue;
    // A text-sized button (a link in a sentence) has no room to centre anything in: it is its words.
    if (box.height < parseFloat(getComputedStyle(texts[0].parentElement).fontSize) * 1.6) continue;
    // Words on more than one line (a name over an id, a count on a corner, wrapped words): not a one-line control.
    const middles = texts.map(capMiddleOf);
    if (Math.max(...middles) - Math.min(...middles) > 2) continue;
    const capMiddle = middles[0];
    const range = document.createRange();
    range.selectNodeContents(texts[0]);
    const line = range.getClientRects()[0];
    if (!line) continue;
    // The middle inside the borders: a row with only a top hairline (a footer button) centres below it.
    const middle = box.top + el.clientTop + (el.clientHeight || box.height - el.clientTop * 2) / 2;
    const words = middle - capMiddle;
    const icons = [...el.querySelectorAll("svg")].filter(svg => !hidden(svg)).map(svg => svg.getBoundingClientRect())
      .filter(r => r.width && r.height <= box.height && r.top < line.bottom && r.bottom > line.top)
      .map(r => (r.top + r.height / 2) - capMiddle);
    const icon = icons.reduce((worst, value) => Math.abs(value) > Math.abs(worst) ? value : worst, 0);
    if (Math.abs(words) > tolerance || Math.abs(icon) > tolerance) {
      found.push({ element: label(el), name: (el.getAttribute("aria-label") || el.textContent || "").trim().slice(0, 30), words: +words.toFixed(2), icon: +icon.toFixed(2) });
    }
  }
  return found;
}

// Known and accepted: Shortcut recorder's keys are keycaps, raised 1px over a 2px base on purpose.
const ACCEPTED = [/^\/shortcut-recorder  button\.shortcut-recorder/];

const browser = await chromium.launch(process.env.CHROME ? { executablePath: process.env.CHROME } : {});
// deviceScaleFactor 2: a Retina screen, where text and boxes snap to half pixels; SCALE=1 checks a 1x screen.
const page = await browser.newPage({ viewport: { width: 1440, height: 900 }, deviceScaleFactor: Number(process.env.SCALE ?? 2) });
let total = 0;
for (const slug of slugs) {
  await page.goto(`${base}/${slug}`, { waitUntil: "networkidle", timeout: 60_000 });
  const found = await page.evaluate(measure, TOLERANCE);
  // One line per kind of control on a page: the same component repeated reports once.
  const unique = [...new Map(found.map(item => [`${item.element}|${item.words}|${item.icon}`, item])).values()];
  for (const item of unique) {
    const parts = [Math.abs(item.words) > TOLERANCE ? `words ${item.words > 0 ? "above" : "below"} the middle by ${Math.abs(item.words)}px` : "", Math.abs(item.icon) > TOLERANCE ? `icon ${item.icon > 0 ? "below" : "above"} the words by ${Math.abs(item.icon)}px` : ""].filter(Boolean);
    const line = `/${slug}  ${item.element} (“${item.name}”): ${parts.join("; ")}`;
    if (ACCEPTED.some(pattern => pattern.test(line))) continue;
    console.log(line);
    total++;
  }
}
await browser.close();
console.log(total ? `\naudit:centring: ${total} control${total === 1 ? "" : "s"} off centre.` : `audit:centring: every control centred on ${slugs.length} pages.`);
process.exitCode = total ? 1 : 0;
