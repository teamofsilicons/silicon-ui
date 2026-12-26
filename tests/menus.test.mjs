/**
 * A click on a menu's heading or dividing line does nothing; it must never start the item next to it. A click in the small
 * gap beside an item still goes to that item. Clicks the built package in Chrome, on a phone's width too (`npm test`).
 */
import assert from "node:assert/strict";
import path from "node:path";
import { after, before, test } from "node:test";
import { chromium } from "@playwright/test";
import { build } from "esbuild";

const page = {
  resolveDir: path.resolve(import.meta.dirname, ".."), loader: "jsx",
  contents: `
    import "./dist/package/styles.css";
    import { createRoot } from "react-dom/client";
    import { flushSync } from "react-dom";
    import * as M from "./dist/package/components/dropdown-menu/dropdown-menu.js";
    import { CommandPalette } from "./dist/package/components/command-palette/command-palette.js";
    import { UserMenu } from "./dist/package/components/user-menu/user-menu.js";
    import { NavItem, NavList, NavSection } from "./dist/package/components/nav-list/nav-list.js";
    const pick = name => () => window.picked.push(name);
    const pages = {
      dropdown: <M.DropdownMenuRoot>
        <M.DropdownMenuTrigger>Open</M.DropdownMenuTrigger>
        <M.DropdownMenuContent align="start" data-testid="menu">
          <M.DropdownMenuItem onSelect={pick("Rename")}>Rename</M.DropdownMenuItem>
          <M.DropdownMenuSeparator data-testid="line" />
          <M.DropdownMenuLabel>Danger zone</M.DropdownMenuLabel>
          <M.DropdownMenuItem onSelect={pick("Delete")}>Delete this whole spreadsheet</M.DropdownMenuItem>
          <M.DropdownMenuSub>
            <M.DropdownMenuSubTrigger>Download as</M.DropdownMenuSubTrigger>
            <M.DropdownMenuSubContent data-testid="submenu">
              <M.DropdownMenuItem onSelect={pick("Excel")}>Microsoft Excel (.xlsx)</M.DropdownMenuItem>
              <M.DropdownMenuItem onSelect={pick("PDF")}>PDF document (.pdf)</M.DropdownMenuItem>
            </M.DropdownMenuSubContent>
          </M.DropdownMenuSub>
        </M.DropdownMenuContent>
      </M.DropdownMenuRoot>,
      palette: <CommandPalette onSelect={item => window.picked.push(item.label)}
        items={[{ id: "a", label: "Rename", group: "Edit" }, { id: "b", label: "Delete", group: "Danger zone" }]} />,
      nav: <div style={{ width: 240 }}><NavList label="Main"><NavItem onSelect={pick("Home")}>Home</NavItem>
        <NavSection label="Danger zone"><NavItem onSelect={pick("Delete")}>Delete</NavItem></NavSection></NavList></div>,
      user: <UserMenu user={{ name: "Ada Lovelace", email: "ada@example.com" }} align="start" showTheme={false} onSignOut={pick("Sign out")} />,
    };
    let mounted;
    window.show = name => {
      mounted?.unmount(); window.picked = [];
      flushSync(() => (mounted = createRoot(document.getElementById("root"))).render(pages[name]));
    };`,
};

let browser, tab;
before(async () => {
  const { outputFiles } = await build({
    stdin: page, bundle: true, write: false, format: "iife", outdir: "out", jsx: "automatic", logLevel: "error",
    define: { "process.env.NODE_ENV": '"production"' }, loader: { ".module.css": "local-css", ".woff2": "dataurl", ".svg": "dataurl" },
  });
  const code = end => outputFiles.find(file => file.path.endsWith(end))?.text ?? "";
  browser = await chromium.launch({ channel: "chrome" });
  tab = await browser.newPage({ reducedMotion: "reduce" });
  await tab.setContent(`<style>${code(".css")}</style><body style="margin: 12px"><div id="root"></div></body>`);
  await tab.addScriptTag({ content: code(".js") });
});
after(() => browser?.close());

const picked = () => tab.evaluate(() => window.picked);
async function show(name, width = 1000, height = 700) {
  await tab.setViewportSize({ width, height });
  await tab.evaluate(next => window.show(next), name);
  if (name === "dropdown") { await tab.getByRole("button", { name: "Open" }).click(); await tab.getByTestId("menu").waitFor(); }
  if (name === "user") { await tab.getByRole("button", { name: /Ada/ }).click(); await tab.getByRole("menuitem", { name: "Sign out" }).waitFor(); await tab.waitForTimeout(300); }
}
/** Moves the mouse there as a hand does, and clicks. `at` is a share of the height; `off` is in pixels. */
async function click(target, { at = .5, off = 0 } = {}) {
  const box = await target.boundingBox(), x = box.x + 24, y = box.y + box.height * at + off;
  await tab.mouse.move(x, y - 1); await tab.mouse.move(x, y, { steps: 3 });
  await tab.evaluate(() => new Promise(done => requestAnimationFrame(() => requestAnimationFrame(done))));
  await tab.mouse.click(x, y);
}

for (const width of [1000, 390]) {
  const heading = () => tab.getByText("Danger zone", { exact: true }), line = () => tab.getByTestId("line");
  for (const [what, name, target, where, expected] of [
    ["a dropdown menu's heading", "dropdown", heading, {}, []],
    ["the lower edge of its heading", "dropdown", heading, { at: 1, off: -1 }, []],
    ["its dividing line", "dropdown", line, {}, []],
    ["just above the line", "dropdown", line, { at: 0, off: -2 }, []],
    ["just below the line", "dropdown", line, { at: 1, off: 2 }, []],
    ["the menu's own edge, above its first item", "dropdown", () => tab.getByTestId("menu"), { at: 0, off: 3 }, ["Rename"]],
    ["an item", "dropdown", () => tab.getByRole("menuitem", { name: "Delete" }), {}, ["Delete"]],
    ["a command palette's heading", "palette", heading, {}, []],
    ["a command palette's item", "palette", () => tab.getByRole("option", { name: "Delete" }), {}, ["Delete"]],
    ["the user menu's line above Sign out", "user", () => tab.getByRole("separator").last(), {}, []],
    ["the user menu's Sign out", "user", () => tab.getByRole("menuitem", { name: "Sign out" }), {}, ["Sign out"]],
    ["a side menu's heading", "nav", heading, {}, []],
    ["a side menu's item", "nav", () => tab.getByRole("button", { name: "Delete" }), {}, ["Delete"]],
  ]) test(`${width}px, click on ${what}: ${expected[0] ?? "nothing"}`, async () => {
    await show(name, width);
    await click(target(), where);
    assert.deepEqual(await picked(), expected);
  });
}

for (const [where, height] of [["", 700], [", at the bottom of the screen", 200]]) test(`a submenu on a phone shows its words whole, inside the window, and not over the item that opened it${where}`, async () => {
  await show("dropdown", 390, height);
  const trigger = tab.getByRole("menuitem", { name: "Download as" });
  await trigger.click();
  await tab.getByTestId("submenu").waitFor();
  const box = await tab.getByTestId("submenu").boundingBox(), from = await trigger.boundingBox();
  assert.ok(box.x >= 11.5 && box.x + box.width <= 378.5, JSON.stringify(box));
  assert.ok(box.y >= from.y + from.height - 1 || box.y + box.height <= from.y + 1, JSON.stringify({ from, box }));
  const cut = await tab.getByTestId("submenu").locator("span").evaluateAll(all => all.filter(span => span.scrollWidth > span.clientWidth && span.textContent).map(span => span.textContent));
  assert.deepEqual(cut, []);
  await tab.getByRole("menuitem", { name: "PDF" }).click();
  assert.deepEqual(await picked(), ["PDF"]);
});

test("with room, a submenu opens beside its parent", async () => {
  await show("dropdown");
  await tab.getByRole("menuitem", { name: "Download as" }).click();
  await tab.getByTestId("submenu").waitFor();
  const parent = await tab.getByTestId("menu").boundingBox(), box = await tab.getByTestId("submenu").boundingBox(), from = await tab.getByRole("menuitem", { name: "Download as" }).boundingBox();
  assert.ok(box.x >= parent.x + parent.width - 6, JSON.stringify({ parent, box }));
  assert.ok(Math.abs(box.y - from.y) <= 6, JSON.stringify({ from, box }));
});
