"use strict";

const assert = require("assert");
const fs = require("fs");
const { JSDOM } = require("jsdom");

const dom = new JSDOM(fs.readFileSync("test.html", "utf8"), { runScripts: "outside-only" });
const window = dom.window;
window.eval(fs.readFileSync(require.resolve("jquery/dist/jquery.js"), "utf8"));
window.eval(fs.readFileSync(require.resolve("bootstrap/dist/js/bootstrap.js"), "utf8"));
window.eval(fs.readFileSync("bootstrap-select.js", "utf8"));

const $ = window.jQuery;
const select = $("#id_select");
select.selectpicker({ liveSearch: true });
assert.deepStrictEqual(Array.from(select.val()), ["Bla", "Ble"]);
assert.strictEqual(select.next(".bootstrap-select").find(".filter-option").text(), "Bla, Ble");
let changes = 0;
select.on("change", function () { changes++; });
select.selectpicker("val", ["bull"]);
assert.deepStrictEqual(Array.from(select.val()), ["bull"]);
assert.strictEqual(select.next(".bootstrap-select").find(".filter-option").text(), "bull");
assert.strictEqual(changes, 1);
select.selectpicker("deselectAll");
assert.deepStrictEqual(Array.from(select.val()), []);
assert.strictEqual(select.next(".bootstrap-select").find(".filter-option").text(), "Nothing selected");
window.close();
