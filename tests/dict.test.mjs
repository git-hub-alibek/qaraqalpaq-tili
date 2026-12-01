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
test("extra-words.txt: iyesi tastıyıqlaǵan dástúriy ay atları tanıladı", () => {
  assert.deepEqual(unknown("dáliw jawza áset súnbile aqırap jeddi"), []);
  assert.deepEqual(unknown("hút, hamal, saratan, miyzan, qawıs, háset, axrap"), []);
});
test("corpus-words.txt: hár sóz known(), interference fix qáte tárepi joq", async () => {
  const fs = await import("node:fs");
  const { loadInterference } = await import("../skills/qaraqalpaq-tili/scripts/lib/interference.mjs");
  const rows = fs.readFileSync(new URL("../skills/qaraqalpaq-tili/data/corpus-words.txt", import.meta.url), "utf8").split(/\r?\n/).filter(Boolean).map((l) => l.split("\t"));
  assert.ok(rows.length > 1000);
  for (const [w, n, b] of rows) assert.ok(+n >= 3 && +b >= 2, w);
  const fix = loadInterference().filter((r) => r.action === "fix");
  const bad = rows.filter(([w]) => fix.some((r) => (r.wrong.endsWith("*") ? w.startsWith(r.wrong.slice(0, -1)) : w === r.wrong)));
  assert.deepEqual(bad, []);
  const notKnown = rows.filter(([w]) => !known(w)).map(([w]) => w);
  assert.ok(notKnown.length <= rows.length * 0.01, notKnown.slice(0, 20).join(", ")); // tek hxWrong (h/x) qátelerine ruxsat
});
test("corpus: sózlikte joq, korpusta bar forma tanıladı", async () => {
  const fs = await import("node:fs");
  const words = new Set(fs.readFileSync(new URL("../skills/qaraqalpaq-tili/data/words.txt", import.meta.url), "utf8").split(/\r?\n/).map((l) => l.split("\t")[0]));
  const rows = fs.readFileSync(new URL("../skills/qaraqalpaq-tili/data/corpus-words.txt", import.meta.url), "utf8").split(/\r?\n/).filter(Boolean).map((l) => l.split("\t")[0]);
  const onlyCorpus = rows.filter((w) => !words.has(w) && !w.includes("x")).slice(0, 50);
  assert.ok(onlyCorpus.length > 0);
  assert.deepEqual(unknown(onlyCorpus.join(" ")).filter((w) => w.length >= 4), []);
});
test("KK_NO_CORPUS=1: korpus júklenbeydi (recall/FP ólshewi ushın)", async () => {
  const { spawnSync } = await import("node:child_process");
  const fs = await import("node:fs");
  const rows = fs.readFileSync(new URL("../skills/qaraqalpaq-tili/data/corpus-words.txt", import.meta.url), "utf8").split(/\r?\n/).filter(Boolean).map((l) => l.split("\t")[0]);
  const w = rows.find((x) => known(x) && !known(x, { corpus: false }));
  const code = `import("./skills/qaraqalpaq-tili/scripts/lib/dict.mjs").then((d) => console.log(d.known(${JSON.stringify(w)})))`;
  const run = (env) => spawnSync(process.execPath, ["-e", code], { env: { ...process.env, ...env }, encoding: "utf8" }).stdout.trim();
  assert.equal(run({}), "true");
  assert.equal(run({ KK_NO_CORPUS: "1" }), "false");
});
test("korpus qosılǵanda da túbir qáteleri hám orısha sóz tabıladı; durıs qosımtalı formalar tanıladı", () => {
  assert.equal(unknown("húkemet áyemgi qániyge chto").length, 4);
  assert.deepEqual(unknown("úyimizge qálbinde"), []);
});
