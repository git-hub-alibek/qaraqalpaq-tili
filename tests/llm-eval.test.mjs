import { test } from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import { metrics, summarize, reportMd } from "../tools/llm-eval.mjs";

test("metrics: fix / warn / foreign / unknown sanaladı, 100 sózge esaplanadı", () => {
  // úshin, osı → fix; lekin → warn; ş → basqa álipbe hárpi; zzzqwert → unknown
  const m = metrics("Men úshin osı jerge keldim, lekin şeher úlken eken. Bul zzzqwert sóz.");
  assert.equal(m.words, 12);
  assert.equal(m.fix, 2);
  assert.equal(m.warn, 1);
  assert.equal(m.foreign, 1);
  assert.equal(m.unknown, 1);
  assert.equal(m.total, 5);
  assert.equal(m.per100.total, +(500 / 12).toFixed(2));
});

test("metrics: kirill tekst latınǵa ótkerilip tekseriledi; qazaq hárpi — foreign", () => {
  const m = metrics("Біз мектепке бардық ҳәм сабақ оқыдық.");
  assert.equal(m.script, "kirill");
  assert.equal(m.words, 6);
  assert.ok(m.foreign >= 1);
  const clean = metrics("Биз мектепке бардық ҳәм сабақ оқыдық.");
  assert.equal(clean.total, 0);
});

test("metrics: taza tekst — 0", () => {
  const m = metrics("Bizler awılǵa bardıq hám ol jerde kóp adam kórdik.");
  assert.deepEqual([m.fix, m.warn, m.foreign, m.unknown, m.total], [0, 0, 0, 0, 0]);
});

test("summarize: base vs skill ortashası — jámi hit / jámi sóz × 100", () => {
  const rows = [
    { id: "a", base: { words: 100, fix: 2, warn: 1, foreign: 0, unknown: 1, total: 4 }, skill: { words: 50, fix: 0, warn: 0, foreign: 0, unknown: 1, total: 1 } },
    { id: "b", base: { words: 100, fix: 0, warn: 1, foreign: 1, unknown: 0, total: 2 }, skill: { words: 150, fix: 0, warn: 1, foreign: 0, unknown: 0, total: 1 } },
  ];
  const s = summarize(rows);
  assert.deepEqual(s.base, { words: 200, fix: 1, warn: 1, foreign: 0.5, unknown: 0.5, total: 3 });
  assert.deepEqual(s.skill, { words: 200, fix: 0, warn: 0.5, foreign: 0, unknown: 0.5, total: 1 });
  const md = reportMd(rows, { model: "sonnet" });
  assert.match(md, /\| a \|/);
  assert.match(md, /ORTASHA/);
});

test("tests/llm-prompts.json: 20 tapsırma, id unikal, 3 kirill", () => {
  const ps = JSON.parse(fs.readFileSync(new URL("./llm-prompts.json", import.meta.url), "utf8"));
  assert.equal(ps.length, 20);
  assert.equal(new Set(ps.map((p) => p.id)).size, 20);
  assert.equal(ps.filter((p) => /[а-яә]/i.test(p.prompt)).length, 3);
  for (const p of ps) assert.match(p.prompt, /80.150/);
});
