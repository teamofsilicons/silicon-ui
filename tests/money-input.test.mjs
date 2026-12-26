/**
 * Money input never guesses an amount: text that can be read in two ways stays as it was written, says how to write it and
 * has no value. Types and pastes into the built package in Chrome (`npm test`).
 */
import assert from "node:assert/strict";
import path from "node:path";
import { after, before, test } from "node:test";
import { chromium } from "@playwright/test";
import { build } from "esbuild";

const root = path.resolve(import.meta.dirname, "..");
const page = {
  contents: `
    import { createElement as h, useState } from "react";
    import { createRoot } from "react-dom/client";
    import { flushSync } from "react-dom";
    import { MoneyInput } from "./dist/package/components/money-input/money-input.js";
    function Field(props) {
      const [value, setValue] = useState(props.start ?? null);
      return h("form", { onSubmit: event => { event.preventDefault(); window.sent = value; } },
        h(MoneyInput, { label: "Amount", currencies: [props.currency ?? "USD"], currency: "USD", quickAdd: [10], ...props, value, onValueChange: next => { window.values.push(next); setValue(next); } }),
        h("button", { id: "out" }, "Send"));
    }
    let mounted;
    window.mount = props => {
      mounted?.unmount();
      window.values = []; window.sent = "nothing";
      flushSync(() => (mounted = createRoot(document.getElementById("root"))).render(h(Field, props)));
    };`,
  resolveDir: root,
};

let browser, tab;
before(async () => {
  const { outputFiles } = await build({
    stdin: page, bundle: true, write: false, format: "iife", outdir: "out", logLevel: "error",
    define: { "process.env.NODE_ENV": '"production"' }, loader: { ".module.css": "local-css" },
  });
  const code = end => outputFiles.find(file => file.path.endsWith(end))?.text ?? "";
  browser = await chromium.launch({ channel: "chrome" });
  tab = await browser.newPage({ reducedMotion: "reduce" });
  await tab.setContent(`<style>${code(".css")}</style><div id="root"></div>`);
  await tab.addScriptTag({ content: code(".js") });
});
after(() => browser?.close());

const field = () => tab.getByRole("spinbutton");
const paste = text => field().evaluate((input, value) => {
  const data = new DataTransfer();
  data.setData("text", value);
  input.dispatchEvent(new ClipboardEvent("paste", { clipboardData: data, bubbles: true, cancelable: true }));
}, text);
/** Does the steps in a new field and leaves it by pressing Send. */
async function enter(props, ...steps) {
  await tab.evaluate(next => window.mount(next), props);
  await field().click();
  for (const step of steps) {
    if (step.paste !== undefined) await paste(step.paste);
    else if (step.key) await tab.keyboard.press(step.key);
    else if (step.chip) await tab.getByRole("button", { name: "Add" }).click();
    else await tab.keyboard.type(step);
  }
  await tab.locator("#out").click();
  return {
    text: await field().inputValue(), value: await tab.evaluate(() => window.values.at(-1) ?? null), sent: await tab.evaluate(() => window.sent),
    message: await tab.getByRole("alert").first().textContent({ timeout: 300 }).catch(() => null),
  };
}

const HOW = "This amount can be read in two ways. Write it like 1234.50.";
const refused = [
  ["type a comma as the decimal", {}, ["10,50"], "10,50", HOW],
  ["type a comma as the decimal, one digit", {}, ["10,5"], "10,5", HOW],
  ["type a comma as the decimal of a large amount", {}, ["1234,56"], "1,234,56", HOW],
  ["type a comma first", {}, [",50"], ",50", HOW],
  ["type commas and points the other way round", {}, ["1.234,56"], "1.23,56", HOW],
  ["paste ten or ten thousand", {}, [{ paste: "10.000" }], "10.000", HOW],
  ["paste one or a thousand and five", {}, [{ paste: "1.005" }], "1.005", HOW],
  ["paste a long fraction", {}, [{ paste: "$1.2345" }], "1.2345", HOW],
  ["paste a mixed thousand", {}, [{ paste: "1,234.567" }], "1,234.567", HOW],
  ["quick add does not replace it", {}, ["10,50", { chip: true }], "10,50", HOW],
  ["an arrow key does not replace it", {}, ["10,50", { key: "ArrowUp" }], "10,50", HOW],
  ["a long text is not read either", {}, ["123456789,01.23"], "123,456,789,01.23", HOW],
  ["yen has no decimals", { currency: "JPY" }, ["10.50"], "10.50", "This amount can be read in two ways. Write it like 1234."],
  ["dinar has three decimals", { currency: "KWD" }, [{ paste: "10.500" }], "10.500", "This amount can be read in two ways. Write it like 1234.500."],
  ["a point in a locale that groups with it", { currency: "EUR", locale: "de-DE" }, ["10.50"], "10.50", "This amount can be read in two ways. Write it like 1234,50."],
];
for (const [what, props, steps, text, message] of refused) test(`refused: ${what}`, async () => {
  // It starts with an amount that must not stay behind the new text.
  const result = await enter({ start: 700, ...props }, { key: "ControlOrMeta+A" }, ...steps);
  assert.deepEqual(result, { text, value: null, sent: "nothing", message });
});

const read = [
  ["type a point", {}, ["10.50"], "10.50", 1050],
  ["type groups", {}, ["1,234.56"], "1,234.56", 123456],
  ["type millions in groups", {}, ["1,234,567"], "1,234,567.00", 123456700],
  ["type groups the Indian way", { currency: "INR" }, ["1,00,000"], "100,000.00", 10000000],
  ["leave a comma at the end", {}, ["10,"], "10.00", 1000],
  ["correct a comma to a point", {}, ["10,50", { key: "ArrowLeft" }, { key: "ArrowLeft" }, { key: "Backspace" }, "."], "10.50", 1050],
  ["delete a comma", {}, ["10,5", { key: "Backspace" }, { key: "Backspace" }], "10.00", 1000],
  ["finish the group after a doubt", {}, ["10,50", { key: "Enter" }, "0"], "10,500.00", 1050000],
  ["paste groups", {}, [{ paste: "$1,234" }], "1,234.00", 123400],
  ["paste groups with points twice", {}, [{ paste: "1.234.567" }], "1,234,567.00", 123456700],
  ["paste the other way round", {}, [{ paste: "1.234,56 €" }], "1,234.56", 123456],
  ["paste a clear amount over a doubt", {}, ["10,50", { key: "ControlOrMeta+A" }, { paste: "10.50" }], "10.50", 1050],
  ["yen in groups", { currency: "JPY" }, ["1,234"], "1,234", 1234],
  ["a locale with a comma as its decimal", { currency: "EUR", locale: "de-DE" }, ["1.234,56"], "1.234,56", 123456],
  ["more digits after drawn groups", { start: 123400 }, [{ key: "End" }, { key: "ArrowLeft" }, { key: "ArrowLeft" }, { key: "ArrowLeft" }, "5"], "12,345.00", 1234500],
];
for (const [what, props, steps, text, value] of read) test(`read: ${what}`, async () => {
  assert.deepEqual(await enter(props, ...steps), { text, value, sent: value, message: null });
});
