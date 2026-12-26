/**
 * A button's label is often several strings (`Connect {name}`). They must share one element: the button lays its parts
 * out with a gap for icons, so words in elements of their own drift apart. Runs on the built package (`npm test`).
 */
import assert from "node:assert/strict";
import { registerHooks } from "node:module";
import test from "node:test";
import { createElement as h, Fragment } from "react";
import { renderToStaticMarkup } from "react-dom/server";

// Node can't import CSS: a module's class is its own name here.
registerHooks({
  load: (url, context, next) => url.endsWith(".css")
    ? { format: "module", source: "export default new Proxy({}, { get: (_, name) => String(name) });", shortCircuit: true }
    : next(url, context),
});
const { Button } = await import("../dist/package/components/button/button.js");
const { ButtonLink } = await import("../dist/package/components/button-link/button-link.js");

const icon = h("svg", { key: "icon" });
const labels = [
  ["text and a value", ["Connect ", "GitHub"], ["Connect GitHub"]],
  ["a number in brackets", ["Show (", 3, ")"], ["Show (3)"]],
  ["two values with a space", ["Ada", " ", "Lovelace"], ["Ada Lovelace"]],
  ["nothing between the words", ["Connect ", false, null, "GitHub"], ["Connect GitHub"]],
  ["words in a fragment", [h(Fragment, { key: "words" }, "Connect ", "GitHub"), " now"], ["Connect GitHub now"]],
  ["an icon before the words", [icon, " Connect ", "GitHub"], [" Connect GitHub"]],
  ["an icon between words", ["From ", icon, " to"], ["From ", " to"]],
  ["an icon alone", [icon, " "], []],
];

for (const [name, element] of [["Button", Button], ["ButtonLink", ButtonLink]]) {
  for (const [what, children, expected] of labels) {
    test(`${name}: ${what}`, () => {
      const html = renderToStaticMarkup(h(element, element === ButtonLink ? { href: "#" } : null, ...children));
      assert.deepEqual([...html.matchAll(/<span class="text">([^<]*)<\/span>/g)].map(match => match[1]), expected, html);
      assert.equal(html.includes("<svg"), children.includes(icon));
    });
  }
}
