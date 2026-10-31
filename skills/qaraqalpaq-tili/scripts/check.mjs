#!/usr/bin/env node
/**
 * Qaraqalpaq tili tekseriwshisi (latın hám kirill). Node 18+, paketsiz.
 *   node check.mjs "tekst" | -f fayl.txt | stdin   — tekseriw
 *   node check.mjs --json "tekst"                   — nátiyje JSON
 *   node check.mjs --soz islew                      — sózlik maqalası
 *   node check.mjs --to-kirill "tekst" | --to-latin "текст"
 */
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { toLatin, toKirill, isKirill } from "./lib/translit.mjs";
import { fix } from "./lib/fix.mjs";
import { detect } from "./lib/interference.mjs";
import { unknown, suggest, article } from "./lib/dict.mjs";

const LANG = { kaz: "qazaqsha", kir: "qırǵızsha", uzb: "ózbekshe", tur: "túrkshe", "?": "basqa álipbe" };
const stripApos = (w) => w.toLowerCase().replace(/[’'‘ʻ]/g, "");

export function checkText(text) {
  const kir = isKirill(text);
  const latin = kir ? toLatin(text) : text;
  const hits = detect(latin);
  const fixedLatin = fix(latin);
  // unknown() apostrofsız, detect() apostroflı — salıstırıw aldınan apostrofsız etiledi
  const hitWords = new Set(hits.map((h) => stripApos(h.word)));
  const unk = unknown(fixedLatin)
    .filter((w) => !hitWords.has(stripApos(w)))
    .map((w) => ({ word: w, suggest: suggest(w) }));
  return { script: kir ? "kirill" : "latin", fixed: kir ? toKirill(fixedLatin) : fixedLatin, hits, unknown: unk };
}

function report(r, original) {
  const out = (s) => (r.script === "kirill" ? toKirill(s) : s);
  const lines = [];
  lines.push(r.fixed !== original ? "=== Dúzetilgen tekst ===\n" + r.fixed + "\n" : "=== Avtomat dúzetiw kerek bolmadı ===\n");
  if (r.hits.length) {
    lines.push(`=== Basqa tilden kelgen sózler: ${r.hits.length} ===`);
    for (const h of r.hits) lines.push(`- ${out(h.word)} (${LANG[h.lang] ?? h.lang}) → ${out(h.right) || "?"}${h.action === "warn" ? " [tekseriń]" : ""}${h.note ? " — " + h.note : ""}`);
  }
  if (r.unknown.length) {
    lines.push(`=== Sózlikte joq (gúmanlı) sózler: ${r.unknown.length} ===`);
    lines.push("(Qosımtalı forma, at yamasa jańa sóz durıs bolıwı múmkin — tek haqıyqıy qátelerdi dúzetiń.)");
    for (const u of r.unknown) lines.push(`- ${out(u.word)} → ${u.suggest.map(out).join(", ") || "uqsas bas sóz joq"}`);
  }
  if (!r.hits.length && !r.unknown.length) lines.push("Qáte tabılmadı ✓");
  return lines.join("\n");
}

const isMain = process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url);
if (isMain) {
  const args = process.argv.slice(2);
  const rest = (i) => args.slice(i).join(" ") || fs.readFileSync(0, "utf8");
  if (args[0] === "--soz") console.log(article(toLatin(args[1] ?? "")));
  else if (args[0] === "--to-kirill") console.log(toKirill(rest(1)));
  else if (args[0] === "--to-latin" || args[0] === "--kirill") console.log(toLatin(rest(1)));
  else {
    const json = args[0] === "--json";
    const a = json ? args.slice(1) : args;
    const text = a[0] === "-f" ? fs.readFileSync(a[1], "utf8") : a.length ? a.join(" ") : fs.readFileSync(0, "utf8");
    const r = checkText(text);
    console.log(json ? JSON.stringify(r, null, 2) : report(r, text));
  }
}
