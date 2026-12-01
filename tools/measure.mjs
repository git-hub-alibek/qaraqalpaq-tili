// Tekseriwshiniń jalǵan signalların ólshew: .data/books/*.txt (sabaqlıqlar — durıs tekst) boyınsha
// unknown() hám detect() nátiyjeleri. Sabaqlıqtaǵı hár «unknown» yamasa hit — jalǵan signal.
//   node tools/measure.mjs [--json out.json]          — ólshew (házirgi data menen)
//   node tools/measure.mjs --compare before.json after.json — eki ólshewdi salıstırıw
//   node tools/measure.mjs --no-corpus ...                    — corpus-words.txt'siz (KK_NO_CORPUS=1)
// Ekinshi bólim — recall proxy: belgili qáte formalar (interference.tsv + reference/*.md «Qáte:», «a→b», «(x emes)»)
// ishinen check.mjs (detect + unknown) tabatuǵınlarınıń úlesi.
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const args = process.argv.slice(2);
const top = (map, n) => Object.entries(map).sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0])).slice(0, n);
const per1000 = (n, total) => ((n * 1000) / total).toFixed(2);

if (args[0] === "--compare") {
  const [a, b] = args.slice(1, 3).map((f) => JSON.parse(fs.readFileSync(f, "utf8")));
  const row = (k, f) => `| ${k} | ${f(a)} | ${f(b)} |`;
  console.log("| kórsetkish | aldın | keyin |\n|---|---:|---:|");
  for (const [k, f] of [
    ["jámi sóz", (m) => m.words], ["unknown (sóz qollanıwı)", (m) => m.unknownTokens], ["unknown / 1000 sóz", (m) => per1000(m.unknownTokens, m.words)],
    ["unknown (bólek sóz)", (m) => m.unknownTypes], ["detect hit (fix)", (m) => m.fix], ["detect hit (warn)", (m) => m.warn],
    ["sózlik: heads", (m) => m.heads], ["sózlik: words", (m) => m.dictWords],
  ]) console.log(row(k, f));
  const gone = Object.fromEntries(Object.entries(a.unknown).filter(([w]) => !(w in b.unknown)));
  const added = Object.fromEntries(Object.entries(b.unknown).filter(([w]) => !(w in a.unknown)));
  console.log(`\n## Eskide unknown edi, jańada tanıldı (eń jiyi 30; jámi ${Object.keys(gone).length} sóz)\n`);
  console.log(top(gone, 30).map(([w, n]) => `${w} ${n}`).join(", "));
  console.log(`\n## Jańada payda bolǵan unknown (eń jiyi 30; jámi ${Object.keys(added).length} sóz)\n`);
  console.log(top(added, 30).map(([w, n]) => `${w} ${n}`).join(", "));
  const hitDiff = (x, y) => top(Object.fromEntries(Object.entries(x.hits).map(([k, n]) => [k, n - (y.hits[k] || 0)]).filter(([, n]) => n > 0)), 30);
  console.log(`\n## detect hit ózgerisi\naldın>keyin: ${hitDiff(a, b).map(([w, n]) => `${w} −${n}`).join(", ") || "—"}\nkeyin>aldın: ${hitDiff(b, a).map(([w, n]) => `${w} +${n}`).join(", ") || "—"}`);
  process.exit(0);
}

if (args.includes("--no-corpus")) process.env.KK_NO_CORPUS = "1";
const { unknown, known, WORD_RE } = await import("../skills/qaraqalpaq-tili/scripts/lib/dict.mjs");
const { detect, loadInterference } = await import("../skills/qaraqalpaq-tili/scripts/lib/interference.mjs");
const BOOKS = path.join(ROOT, ".data", "books");
const DATA = path.join(ROOT, "skills", "qaraqalpaq-tili", "data");
const lines = (f) => fs.readFileSync(path.join(DATA, f), "utf8").split(/\r?\n/).filter(Boolean).length;

if (args[0] === "--gate") {
  // Interference qaqpaǵı: fix qatarlarınıń qáte tárepi sózlikte bar ma, durıs tárepi joq pa (h/x teń). Hesh nárse ózgertilmeydi.
  const set = (f) => new Set(fs.readFileSync(path.join(DATA, f), "utf8").split(/\r?\n/).filter(Boolean).map((l) => l.split("\t")[0].replace(/h/g, "x")));
  const heads = set("heads.txt"), words = set("words.txt");
  const where = (w) => { const k = w.replace(/h/g, "x"); return [heads.has(k) && "heads", words.has(k) && "words"].filter(Boolean).join("+"); };
  const fix = loadInterference().filter((r) => r.action === "fix");
  const wrongIn = fix.filter((r) => !r.wrong.endsWith("*") && where(r.wrong));
  const rightOut = fix.filter((r) => r.right && r.right.split(/\s+/).some((w) => !where(w)));
  console.log(`fix qatarları: ${fix.length}`);
  console.log(`\n## Qáte tárepi jańa sózlikte BAR (${wrongIn.length})\n`);
  for (const r of wrongIn) console.log(`- ${r.wrong} (${r.lang}) → ${r.right}: ${where(r.wrong)}`);
  console.log(`\n## Durıs tárepi jańa sózlikte (heads/words) JOQ (${rightOut.length}; «known» = túbir arqalı tanıladı)\n`);
  for (const r of rightOut) console.log(`- ${r.wrong} (${r.lang}) → ${r.right}${r.right.split(/\s+/).every((w) => known(w)) ? " — known" : ""}`);
  process.exit(0);
}

const m = { words: 0, unknownTokens: 0, unknownTypes: 0, fix: 0, warn: 0, heads: lines("heads.txt"), dictWords: lines("words.txt"), unknown: {}, hits: {}, books: {} };
const cache = new Map();
for (const f of fs.readdirSync(BOOKS).filter((x) => x.endsWith(".txt")).sort()) {
  const text = fs.readFileSync(path.join(BOOKS, f), "utf8").split(/\r?\n/).filter((l) => !l.startsWith("=== ")).join("\n");
  const b = { words: 0, unknown: 0, fix: 0, warn: 0 };
  for (const [raw] of text.matchAll(WORD_RE)) {
    b.words++;
    if (!cache.has(raw)) cache.set(raw, unknown(raw)[0]);
    const u = cache.get(raw);
    if (u) { b.unknown++; m.unknown[u] = (m.unknown[u] || 0) + 1; }
  }
  for (const h of detect(text)) {
    b[h.action === "fix" ? "fix" : "warn"]++;
    const k = `${h.word}(${h.action})`;
    m.hits[k] = (m.hits[k] || 0) + 1;
  }
  m.books[f] = b;
  m.words += b.words; m.unknownTokens += b.unknown; m.fix += b.fix; m.warn += b.warn;
}
m.unknownTypes = Object.keys(m.unknown).length;

// ---- recall proxy
const { wrongForms, recall } = await import("./lib/recall.mjs");
const { checkText } = await import("../skills/qaraqalpaq-tili/scripts/check.mjs");
const REFDIR = path.join(ROOT, "skills", "qaraqalpaq-tili", "reference");
const md = fs.readdirSync(REFDIR).filter((f) => f.endsWith(".md")).map((f) => fs.readFileSync(path.join(REFDIR, f), "utf8"));
const inter = loadInterference();
const wrong = wrongForms(inter, md);
const interSet = new Set(inter.map((r) => r.wrong));
const flagged = (w) => { const r = checkText(w); return r.hits.length > 0 || r.unknown.length > 0; };
const rAll = recall(wrong, flagged);
const rRef = recall(wrong.filter((w) => !interSet.has(w)), flagged); // interference'te joqlar: tek unknown() tabadı
m.recall = { all: { total: rAll.total, flagged: rAll.flagged, rate: rAll.rate }, ref: { total: rRef.total, flagged: rRef.flagged, rate: rRef.rate }, missed: rAll.missed };
const i = args.indexOf("--json");
if (i >= 0) fs.writeFileSync(args[i + 1], JSON.stringify(m));
console.log(`sózlik: heads ${m.heads}, words ${m.dictWords}`);
console.log("| kitap | sóz | unknown | /1000 | fix | warn |\n|---|---:|---:|---:|---:|---:|");
for (const [f, b] of Object.entries(m.books)) console.log(`| ${f} | ${b.words} | ${b.unknown} | ${per1000(b.unknown, b.words)} | ${b.fix} | ${b.warn} |`);
console.log(`| JÁMI | ${m.words} | ${m.unknownTokens} | ${per1000(m.unknownTokens, m.words)} | ${m.fix} | ${m.warn} |`);
console.log(`unknown bólek sóz: ${m.unknownTypes}`);
console.log(`eń jiyi 30 unknown: ${top(m.unknown, 30).map(([w, n]) => `${w} ${n}`).join(", ")}`);
console.log(`eń jiyi 30 hit: ${top(m.hits, 30).map(([w, n]) => `${w} ${n}`).join(", ")}`);
console.log(`\n## Recall proxy${process.env.KK_NO_CORPUS === "1" ? " (korpussız)" : ""}\n| toplam | tabıldı | jámi | % |\n|---|---:|---:|---:|`);
console.log(`| hámme qáte formalar | ${rAll.flagged} | ${rAll.total} | ${rAll.rate} |`);
console.log(`| tek reference (interference'te joq) | ${rRef.flagged} | ${rRef.total} | ${rRef.rate} |`);
console.log(`tabılmaǵan (${rAll.missed.length}): ${rAll.missed.slice(0, 60).join(", ")}`);
