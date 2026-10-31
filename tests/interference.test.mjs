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

test("typografiyalıq apostrof: o‘ g‘ oʻ gʻ o’ g’ tabıladı", () => {
  for (const w of ["bo‘ladi", "oʻzbek", "go’zal", "o'zbek"]) {
    const h = detect(w);
    assert.equal(h.length, 1, w);
    assert.equal(h[0].lang, "?", w);
  }
});
test("fix: túbir qatarındaǵı sóz tolıq tiymey qaladı", () => {
  assert.equal(fix("teşekkürler"), "teşekkürler");
  assert.equal(detect(fix("teşekkürler")).length, 1);
  assert.equal(fix("qoýma şeker"), "qoyma sheker");
});
test("túrk nuqtalı İ", () => {
  assert.equal(fix("Şimdi"), "Házir");
  assert.equal(fix("ŞİMDİ"), "HÁZIR");
  assert.equal(detect("ŞİMDİ")[0].lang, "tur");
});
test("ç avtomat ch-ǵa almastırılmaydı (çay → shay, chay emes), tek eskertiledi", () => {
  assert.equal(fix("çay"), "çay");
  assert.equal(detect("çay")[0].action, "warn");
});
test("Í: detect lower() í emes ı beredi", () => {
  assert.equal(detect("ÚSHIN")[0].lang, "kaz");
  assert.equal(detect("QÍZMET")[0].right, "xızmet");
});
