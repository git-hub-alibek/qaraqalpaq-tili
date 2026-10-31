import { test } from "node:test";
import assert from "node:assert/strict";
import { execFileSync } from "node:child_process";
import { checkText } from "../skills/qaraqalpaq-tili/scripts/check.mjs";

const CLI = "skills/qaraqalpaq-tili/scripts/check.mjs";
test("latın tekst", () => {
  const r = checkText("Bul úshin kerek");
  assert.equal(r.script, "latin");
  assert.equal(r.fixed, "Bul ushın kerek");
  assert.equal(r.hits[0].lang, "kaz");
});
test("kirill tekst kirillde qaytadı", () => {
  const r = checkText("Бул үшин керек");
  assert.equal(r.script, "kirill");
  assert.equal(r.fixed, "Бул ушын керек");
});
test("CLI --to-kirill hám --json", () => {
  assert.equal(execFileSync("node", [CLI, "--to-kirill", "awıl"], { encoding: "utf8" }).trim(), "аўыл");
  const j = JSON.parse(execFileSync("node", [CLI, "--json", "Bul úshin"], { encoding: "utf8" }));
  assert.equal(j.fixed, "Bul ushın");
});
test("hit sóz unknown dizimine qaytadan túspeydi (apostrof)", () => {
  const r = checkText("o‘zbek");
  assert.ok(r.hits.some((h) => h.word === "o‘zbek"));
  assert.ok(!r.unknown.some((u) => u.word === "ozbek"));
});
