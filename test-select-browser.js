"use strict";

const assert = require("assert");
const fs = require("fs");
const { chromium } = require("playwright");

async function test(bootstrapScript, bootstrapCss) {
  const browser = await chromium.launch({ headless: true });
  try {
    const page = await browser.newPage();
    await page.route("**/*", route => route.abort());
    const fixture = fs.readFileSync("test.html", "utf8").replace(/<script\b[^>]*>[\s\S]*?<\/script>/gi, "");
    await page.setContent(fixture);
    await page.addStyleTag({ path: bootstrapCss });
    await page.addStyleTag({ path: "bootstrap-select.css" });
    await page.addScriptTag({ path: require.resolve("jquery/dist/jquery.js") });
    await page.addScriptTag({ path: bootstrapScript });
    await page.addScriptTag({ path: "bootstrap-select.js" });
    await page.evaluate(() => window.jQuery("#id_select").selectpicker({ liveSearch: true }));
    const picker = page.locator(".btn-group.bootstrap-select").first();
    assert.strictEqual(await picker.locator(".filter-option").textContent(), "Bla");
    await picker.locator("button.dropdown-toggle").click();
    await picker.locator("input").fill("bull");
    await picker.locator("li a").filter({ hasText: "bull" }).click();
    assert.deepStrictEqual(await page.locator("#id_select").evaluate(select => Array.from(select.selectedOptions, option => option.value)), ["bull", "Bla"]);
    assert.strictEqual((await picker.locator(".filter-option").textContent()).trim(), "bull, Bla");
  } finally {
    await browser.close();
  }
}

(async () => {
  await test(process.env.BOOTSTRAP2_JS, process.env.BOOTSTRAP2_CSS);
  await test(require.resolve("bootstrap/dist/js/bootstrap.js"), require.resolve("bootstrap/dist/css/bootstrap.css"));
})().catch(error => { console.error(error); process.exitCode = 1; });
