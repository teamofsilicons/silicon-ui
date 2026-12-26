/**
 * Code block must not read a web address as a comment: `https://example.com` holds a `//`. A real comment, before or
 * after an address, still is one. Runs on the built package (`npm test`).
 */
import assert from "node:assert/strict";
import { registerHooks } from "node:module";
import test from "node:test";
import { createElement as h } from "react";
import { renderToStaticMarkup } from "react-dom/server";

// Node can't import CSS: a module's class is its own name here.
registerHooks({
  load: (url, context, next) => url.endsWith(".css")
    ? { format: "module", source: "export default new Proxy({}, { get: (_, name) => String(name) });", shortCircuit: true }
    : next(url, context),
});
const { CodeBlock } = await import("../dist/package/components/code-block/code-block.js");

const samples = [
  ["shell", "curl -fsSL https://example.com/install.sh | sh", []],
  ["css", ".a { background: url(https://example.com/a.png) no-repeat; }", []],
  ["yaml", "url: https://example.com/a", []],
  ["ts", "const a = 1; // see https://example.com for why", ["// see https://example.com for why"]],
  ["ts", "open(https://example.com); // then wait", ["// then wait"]],
  ["ts", "switch (n) { case 1:// next", ["// next"]],
  ["ts", "default:// next", ["// next"]],
];

for (const [language, code, comments] of samples) {
  test(`${language}: ${code}`, () => {
    const html = renderToStaticMarkup(h(CodeBlock, { code, language }));
    assert.deepEqual([...html.matchAll(/<span class="comment">([^<]*)<\/span>/g)].map(match => match[1]), comments, html);
  });
}
