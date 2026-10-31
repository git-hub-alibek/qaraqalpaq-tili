import { test } from "node:test";
import assert from "node:assert/strict";
import { detect } from "../skills/qaraqalpaq-tili/scripts/lib/interference.mjs";
import { fix } from "../skills/qaraqalpaq-tili/scripts/lib/fix.mjs";

test("qazaqsha sóz tabıladı hám tili kórsetiledi", () => {
  const h = detect("Bul úshin kerek");
  assert.equal(h.length, 1);
  assert.deepEqual([h[0].word, h[0].lang, h[0].right], ["úshin", "kaz", "ushın"]);
});
test("túbir qatarı qosımtalı formanı tabadı", () => {
  assert.equal(detect("raqobatshılar kóp")[0].lang, "uzb");
});
test("túrk hárpleri bar sóz tabıladı", () => {
  assert.ok(detect("teşekkürler").length >= 1);
});
test("fix: fix-qatarlar almastırıladı, warn-qatarlar qaladı, hárip úlkenligi saqlanadı", () => {
  assert.equal(fix("Úshin bul qate, lekin"), "Ushın bul qáte, lekin");
});
test("fix: basqa álipbe háripleri", () => {
  assert.equal(fix("qoýma şeker"), "qoyma sheker");
});
test("fix: túbir qatarı avtomat almastırılmaydı", () => {
  assert.equal(fix("raqobatshılar"), "raqobatshılar");
});
