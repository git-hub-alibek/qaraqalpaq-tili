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
test("aralas álipbe: latın brend kirill tekstte tiyilmeydi", () => {
  const r = checkText("Бул Telegram ботқа");
  assert.equal(r.script, "kirill");
  assert.equal(r.fixed, "Бул Telegram ботқа");
  assert.ok(!r.unknown.some((u) => u.word.toLowerCase() === "telegram"));
  assert.equal(checkText("Instagram арқалы үшин").fixed, "Instagram арқалы ушын");
});
test("kirill tekstte latın 'köp' hits-te, fixed-te ózgermeydi", () => {
  const r = checkText("Бул köp китап");
  assert.ok(r.hits.some((h) => h.word.toLowerCase() === "köp"));
  assert.ok(r.fixed.includes("köp"));
});
test("CLI: joq fayl -> exit 1, stderr 'tabılmadı'", () => {
  assert.throws(
    () => execFileSync("node", [CLI, "-f", "nofile.txt"], { encoding: "utf8", stdio: "pipe" }),
    (e) => e.status === 1 && e.stderr.includes("tabılmadı"),
  );
});
test("CLI: --soz bos -> qollanıw", () => {
  assert.match(execFileSync("node", [CLI, "--soz"], { encoding: "utf8" }), /Qollanıw/);
});
test("qazaq kirill háripleri і, ұ, һ eskertiledi", () => {
  const r = checkText("Біз келдік");
  assert.ok(r.hits.some((h) => h.lang === "kaz" && h.action === "warn" && h.word === "Біз"));
  assert.equal(checkText("Бул ушын керек").hits.length, 0);
});
test("aralas álipbe: kóbirek latın sóz bolsa tekst latın, kirill sóz tiyilmeydi", () => {
  const t = "[Кирилл](x) Men qwertyuz dedim";
  const r = checkText(t);
  assert.equal(r.script, "latin");
  assert.ok(r.unknown.some((u) => u.word === "qwertyuz"));
  assert.equal(r.fixed, t);
});
test("aralas álipbe: latın tekstte tırnaqtaǵı kirill sóz ózgermeydi, biraq tabıladı", () => {
  const t = "Bul sóz «үшін» qazaqsha";
  const r = checkText(t);
  assert.equal(r.fixed, t);
  assert.ok(r.hits.some((h) => h.lang === "kaz"));
});
test("aralas álipbe: latın kópshilik bolsa latın qáte dúzetiledi", () => {
  assert.ok(checkText("Kirill: Мен. Men kerak dedim").fixed.includes("kerek"));
});
test("qazaq/tatar/túrkmen latın háripleri ñ, ū tabıladı", () => {
  const r = checkText("Meniñ ūlım keldi");
  assert.ok(r.hits.length >= 2);
  assert.ok(r.fixed.includes("Meniń"));
});
