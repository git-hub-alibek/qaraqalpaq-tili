import { test } from "node:test";
import assert from "node:assert/strict";
import { toLatin, toKirill, isKirill } from "../skills/qaraqalpaq-tili/scripts/lib/translit.mjs";

test("latın → kirill, w = ў", () => {
  assert.equal(toKirill("awıl"), "аўыл");
  assert.equal(toKirill("juwap"), "жуўап");
  assert.equal(toKirill("Qaraqalpaqstan"), "Қарақалпақстан");
  assert.equal(toKirill("shańaraq hám ǵárezsizlik"), "шаңарақ ҳәм ғәрезсизлик");
  assert.equal(toKirill("ayaq, yupqa, ushın, chempion"), "аяқ, юпқа, ушын, чемпион");
  assert.equal(toKirill("ÚY"), "ҮЙ");
  assert.equal(toKirill("Shımbay"), "Шымбай");
});
test("sóz basındaǵı e: ádette е, sózlik dizimindegi sózlerde э", () => {
  assert.equal(toKirill("eki"), "еки");
  assert.equal(toKirill("ekonomika"), "экономика");
});
test("kirill → latın: ў hám eski у", () => {
  assert.equal(toLatin("аўыл"), "awıl");
  assert.equal(toLatin("ауыл"), "awıl");      // eski jazıw, tekstte ў joq
  assert.equal(toLatin("аўыл ҳәм аудит"), "awıl hám audit"); // ў bar → у bárqulla u
});
test("latın → kirill → latın ózgerissiz", () => {
  const s = "Búgin azanda awılǵa bardıq, juwap kútip atırmız. Ekonomika hám xızmet.";
  assert.equal(toLatin(toKirill(s)), s);
});
test("isKirill", () => {
  assert.equal(isKirill("Бүгин"), true);
  assert.equal(isKirill("Búgin"), false);
});
test("úlken Í (ı-nıń bas háribi) eki jaqqa da durıs", () => {
  assert.equal(toLatin("Ыдыс"), "Ídıs");
  assert.equal(toLatin("ҚАЛЫҢ"), "QALÍŃ");
  assert.equal(toKirill("Ídıs"), "Ыдыс");
  assert.equal(toKirill("QALÍŃ"), "ҚАЛЫҢ");
  assert.equal(toKirill("İsh"), "Иш");
  const s = "Ídıs QALÍŃ Íshkir";
  assert.equal(toLatin(toKirill(s)), s);
});
test("digraf hám bas háripler", () => {
  assert.equal(toKirill("SHAHAR"), "ШАҲАР");
  assert.equal(toLatin("ШАҲАР"), "SHAHAR");
  assert.equal(toLatin("ЯЗ"), "YAZ");
});
test("toLatin modern: у bárqulla u (ў bolmasa da)", () => {
  assert.equal(toLatin("уя", { modern: true }), "uya");
  assert.equal(toLatin("ауыл", { modern: true }), "auıl");
  assert.equal(toLatin("ауыл"), "awıl"); // ádettegi shaqırıw ózgermeydi
  assert.equal(toLatin("уя"), "wya");
});
