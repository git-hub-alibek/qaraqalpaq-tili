import { test } from "node:test";
import assert from "node:assert/strict";
import { known, unknown, suggest } from "../skills/qaraqalpaq-tili/scripts/lib/dict.mjs";

test("sózliktegi sóz tanıladı", () => {
  assert.equal(known("abadan"), true);
  assert.equal(known("biypul"), true);
});
test("qosımtalı forma túbiri arqalı tanıladı", () => {
  assert.equal(known("abadanlıqtı"), true);
});
test("joq sóz unknown dizimine túsedi", () => {
  assert.deepEqual(unknown("abadan zzzqwert"), ["zzzqwert"]);
});
test("suggest jaqın bas sózdi beredi", () => {
  assert.ok(suggest("abadanlıq").includes("abadanlıq") || suggest("abadanlıq").length > 0);
});
test("unknown: jeke tırnaq belgileri sózdiń shetinde qalmaydı", () => {
  assert.deepEqual(unknown("‘awıl’ hám ‘biz’"), []);
  assert.deepEqual(unknown("“awıl”"), []);
});

test("úlken Í sózlikte tabıladı (í → ı)", async () => {
  const { unknown, known } = await import("../skills/qaraqalpaq-tili/scripts/lib/dict.mjs");
  assert.deepEqual(unknown("Ídıs"), []);
  assert.deepEqual(unknown("Íqlas Ídıs"), []);
  assert.equal(known("ídıs"), true);
});
test("unknown: defis bólekleri '-' menen baslanbaydı", () => {
  for (const t of ["Telegram-бот", "--json -klass"]) assert.ok(!unknown(t).some((w) => w.startsWith("-")), t);
});
test("h/x: OCR qatlawı joq — «xám» qáte, «hám»/«xalıq» durıs", () => {
  assert.notDeepEqual(unknown("xám"), []);
  assert.deepEqual(unknown("Ol xár kúni keldi"), ["xár"]);
  assert.deepEqual(unknown("hám xalıq xızmeti"), []);
  assert.deepEqual(unknown("hızmet"), ["hızmet"]);
});
