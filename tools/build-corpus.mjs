// Kórkem ádebiyat korpusınan sóz jiyiligi: skills/qaraqalpaq-tili/data/corpus-words.txt (sóz<TAB>san<TAB>kitaplar_sanı).
//   node tools/build-corpus.mjs [papka] [--variant a|b|c|d]   (default: .data/corpus/raw, VARIANTS/DEFAULT_VARIANT)
// Kiris (git-ignored): papka hám ishki papkalar; .docx (eski .doc — aldın Word arqalı «<at>.converted.docx»'ke ótkeriledi)
// hám .txt kitaplar, kirill yamasa latın. Birdey kitaplar (atı, mazmun xeshi yamasa uzın tekst bólegi) bir ret alınadı.
// Kitaplardıń teksti repoǵa túspeydi: tek jiyilik dizimi (san ≥ 3 hám keminde 2 kitapta ushırasqan sózler).
// interference.tsv'tegi fix qatarlarınıń qáte tárepi korpustan alınbaydı (kirme sóz «durıs» bolıp ketpewi ushın).
import fs from "node:fs";
import crypto from "node:crypto";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { toLatin } from "../skills/qaraqalpaq-tili/scripts/lib/translit.mjs";
import { docxParagraphs } from "./lib/docx.mjs";

const rate = (t, re, all) => (t.match(re) || []).length / Math.max(all, 1);

/** Tekst tili: kirill/latın hám qaraqalpaqsha ma.
 *  Kirill: ә/ө/ү/ң (orıs hám ózbek kirillde joq) + ў/ҳ/қ/ғ bar, qazaq háripleri і/ұ/һ derlik joq.
 *  Latın: á/ǵ/ı/ń/ó/ú bar, ózbek o‘/g‘ hám túrk ş/ç/ğ/ö/ü derlik joq. */
export function detectLang(text) {
  const t = text.toLowerCase();
  const cyr = (t.match(/[а-яёәғқңөүўҳіұһ]/g) || []).length;
  const lat = (t.match(/[a-záǵıńóúíşçğöüä]/g) || []).length;
  if (cyr >= lat) {
    const kaa = rate(t, /[әөүң]/g, cyr) >= 0.01 && rate(t, /[ўҳқғәөүң]/g, cyr) >= 0.03 && rate(t, /[іұ]/g, cyr) < 0.002;
    return { script: "kirill", kaa };
  }
  const kaa = rate(t, /[áǵıńóú]/g, lat) >= 0.03 && rate(t, /[şçğöüä]|[og][‘’'ʻ]/g, lat) < 0.002;
  return { script: "latin", kaa };
}

/** Kitap teksti → latın. ў bar kitap — házirgi jazıw (у bárqulla u); ў joq kirill kitapta eski-у evristikası qaladı. */
export function bookLatin(text) {
  if (detectLang(text).script === "latin") return latinGlyphs(text);
  const t = cyrGlyphs(text);
  return toLatin(t, { modern: /[ўЎ]/.test(t) });
}

// Eski shriftlerdiń hárip variantları: olar translit etilmey qalsa, sózdi bóleklerge bóledi («меӊ» → «me» + «ӊ»).
const CYR_GLYPHS = { "ə": "ә", "ǝ": "ә", "Ə": "Ә", "Ǝ": "Ә", "ѳ": "ө", "Ѳ": "Ө", "ӊ": "ң", "Ӊ": "ң", "ӈ": "ң", "Ӈ": "Ң", "ӱ": "ү", "Ӱ": "Ү", "ӯ": "ў", "Ӯ": "Ў" };
const cyrGlyphs = (t) => t.replace(/[əǝƏƎѳѲӊӉӈӇӱӰӯӮ]/g, (c) => (c === "Ӊ" ? "Ң" : CYR_GLYPHS[c]));
// Latın kitapta: ɪ → ı, ĺ → Í (úlken ı), ģ → ǵ; kirill homoglifleri (а е о р с х) → latın.
const LAT_GLYPHS = { "ɪ": "ı", "ĺ": "Í", "Ĺ": "Í", "ģ": "ǵ", "Ģ": "Ǵ", "а": "a", "е": "e", "о": "o", "р": "p", "с": "c", "х": "x", "А": "A", "Е": "E", "О": "O", "Р": "P", "С": "C", "Х": "X" };
const latinGlyphs = (t) => t.replace(/[ɪĺĹģĢаеорсхАЕОРСХ]/g, (c) => LAT_GLYPHS[c]);

const WORD = /[A-Za-zÁáǴǵÍíıŃńÓóÚú]+(?:-[A-Za-zÁáǴǵÍíıŃńÓóÚú]+)*/g;
const low = (s) => s.toLowerCase().replace(/í/g, "ı");
/** Latın tekst → Map(sóz → san). */
export function countWords(text, into = new Map()) {
  for (const [w] of text.matchAll(WORD)) { const k = low(w); into.set(k, (into.get(k) || 0) + 1); }
  return into;
}

/** interference qatarlarınan: sóz korpustan alınbay ma (tek fix; «x*» — túbir). */
export function excludedWords(rows) {
  const fix = rows.filter((r) => r.action === "fix");
  const exact = new Set(fix.filter((r) => !r.wrong.endsWith("*")).map((r) => r.wrong));
  const prefixes = fix.filter((r) => r.wrong.endsWith("*")).map((r) => r.wrong.slice(0, -1));
  return (w) => exact.has(w) || prefixes.some((p) => w.startsWith(p));
}

// Kitaplarda jiyi terilgen qáteler: diakritika túsip qalǵan (k/q, g/ǵ, a/á …), h/x, w ornına u/ú.
const SWAP = { k: ["q"], q: ["k"], g: ["ǵ"], "ǵ": ["g"], a: ["á"], "á": ["a"], o: ["ó"], "ó": ["o"], u: ["ú", "w"], "ú": ["u", "w"], n: ["ń"], "ń": ["n"], i: ["ı"], "ı": ["i"], h: ["x"], x: ["h"] };
function variants(w, max = 2, from = 0) {
  if (!max) return [];
  const out = [];
  for (let i = from; i < w.length; i++) {
    for (const r of SWAP[w[i]] ?? []) {
      const v = w.slice(0, i) + r + w.slice(i + 1);
      out.push(v, ...variants(v, max - 1, i + 1));
    }
  }
  return out;
}
/** Sóz sózlikte joq (túbir arqalı da), biraq 1–2 hárip almastırıwı menen sózlikte TAP USINDAY bar sózge aylanadı
 *  → kitaptaǵı jazıw qátesi (jok → joq, kanday → qanday). exact — variant ushın: tek words/heads (túbir arqalı emes). */
export function misspelt(w, dictKnown, exact = dictKnown) {
  if (dictKnown(w)) return false;
  return variants(w).some(exact);
}

const ALPHA = [..."abcdefghijklmnopqrstuvwxyzáǵıńóú"];
/** Sóz sózlik sózinen (tap usı formada) Levenshtein 1 qashıqlıqta ma: bir hárip almastırıw, qosıw yamasa túsiriw
 *  (húkemet → húkimet, áyemgi → áyyemgi). Sózdiń ózi sózlikte bolsa — false. */
export function nearDict(w, exact) {
  if (exact(w)) return false;
  for (let i = 0; i <= w.length; i++) {
    if (i < w.length && exact(w.slice(0, i) + w.slice(i + 1))) return true;
    for (const c of ALPHA) {
      if (i < w.length && c !== w[i] && exact(w.slice(0, i) + c + w.slice(i + 1))) return true;
      if (exact(w.slice(0, i) + c + w.slice(i))) return true;
    }
  }
  return false;
}

/** Qısqa (≤ 2 hárip) yamasa orısha/ózbekshe úlgidegi sóz: chto, shch-, -ii, -ovich/-evich, -ovna/-evna, -ogo, -skiy; yi-, yo-. */
export const foreignish = (w) => w.length <= 2 || /^(cht|shch|yi|yo)|ii$|[oe]vich$|[oe]vna$|ogo$|skiy$/.test(w);

/** Korpus variantları (FP / recall salıstırıwı): a — misspelt; b — + minBooks 3; c — + nearDict; d — + foreignish;
 *  e — d, biraq minBooks 2; f — e, biraq Levenshtein 1 tek bas sózlerge (qosımtalı formalar alınıp qalmaydı). */
export const DEFAULT_VARIANT = "f"; // eń jaqsı recall, FP ≤ 22.5 (task-12 esabatı)
export const VARIANTS = {
  a: { minBooks: 2, near: false, foreign: false },
  b: { minBooks: 3, near: false, foreign: false },
  c: { minBooks: 3, near: true, foreign: false },
  d: { minBooks: 3, near: true, foreign: true },
  e: { minBooks: 2, near: true, foreign: true }, // qosımsha: d, biraq minBooks 2
  f: { minBooks: 2, near: "heads", foreign: true }, // qosımsha: Levenshtein 1 tek bas sózge (qosımtalı formalar emes)
};

/** books: Map(kitap → Map(sóz → san)) → { rows: [[sóz, san, kitaplar]] (jiyilik boyınsha), excluded: [sóz] }. */
export function filterCorpus(books, { minCount = 3, minBooks = 2, exclude = () => false } = {}) {
  const total = new Map(), nb = new Map();
  for (const m of books.values()) for (const [w, n] of m) { total.set(w, (total.get(w) || 0) + n); nb.set(w, (nb.get(w) || 0) + 1); }
  const rows = [], excluded = [];
  for (const [w, n] of total) {
    if (n < minCount || nb.get(w) < minBooks) continue;
    if (exclude(w)) { excluded.push(w); continue; }
    rows.push([w, n, nb.get(w)]);
  }
  rows.sort((a, b) => b[1] - a[1] || (a[0] < b[0] ? -1 : a[0] > b[0] ? 1 : 0));
  return { rows, excluded };
}

/** Fayl atı → salıstırıw ushın at: keńeytpe, «.converted», «(1)», «- копия», «Автосохраненный» alınadı; kirill → latın. */
export function normTitle(name) {
  let t = name.replace(/(\.converted)?\.(docx?|txt)$/i, "").toLowerCase();
  t = t.replace(/автосохраненный|-?\s*копия|\(\d+\)/g, " ");
  t = toLatin(t).toLowerCase().replace(/í/g, "ı");
  return t.replace(/[\s_.,;:!?«»"'()\[\]–-]+/g, " ").trim();
}

const SHINGLE = 8;
const wordSeq = (text) => (bookLatin(text).match(WORD) || []).map(low);
function shingles(seq) {
  const out = new Set();
  for (let i = 0; i + SHINGLE <= seq.length; i++) out.add(seq.slice(i, i + SHINGLE).join(" "));
  return out;
}

/** books: [{ name, text }] → { kept, dupes: [{ name, of, reason: "title" | "hash" | "overlap" }] }.
 *  Úlken kitap (sóz sanı boyınsha) aldın alınadı; kishisi — oǵan birdey bolsa — taslanadı.
 *  overlap: kishi kitaptıń 8 sózli bóleklerinıń ≥ 50%'i úlkeninde bar (bir kitaptıń redakciyaları, kóshirmeler). */
export function dedupeBooks(books) {
  const info = books.map((b, idx) => {
    const seq = wordSeq(b.text);
    return { b, idx, n: seq.length, title: normTitle(b.name), hash: crypto.createHash("sha1").update(seq.join(" ")).digest("hex"), sh: shingles(seq) };
  }).sort((x, y) => y.n - x.n || x.idx - y.idx);
  const kept = [], dupes = [];
  for (const x of info) {
    let dup = null;
    for (const k of kept) {
      if (k.title === x.title) { dup = [k, "title"]; break; }
      if (k.hash === x.hash) { dup = [k, "hash"]; break; }
      if (x.sh.size) {
        let c = 0;
        for (const z of x.sh) if (k.sh.has(z)) c++;
        if (c / x.sh.size >= 0.5) { dup = [k, "overlap"]; break; }
      }
    }
    if (dup) dupes.push({ name: x.b.name, of: dup[0].b.name, reason: dup[1] });
    else kept.push(x);
  }
  return { kept: kept.map((k) => k.b), dupes };
}

/* ---------------------------------------------------- iske túsiriw */
const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const { loadInterference } = await import("../skills/qaraqalpaq-tili/scripts/lib/interference.mjs");
  const pos = process.argv.slice(2).filter((a, i, all) => !a.startsWith("--") && all[i - 1] !== "--variant");
  const SRC = path.resolve(pos[0] || path.join(ROOT, ".data", "corpus", "raw"));
  const walk = (d) => fs.readdirSync(d, { withFileTypes: true }).flatMap((e) => (e.isDirectory() ? walk(path.join(d, e.name)) : [path.join(d, e.name)]));
  const files = walk(SRC).sort();
  const report = [], cand = [];
  for (const p of files) {
    const f = path.relative(SRC, p).split(path.sep).join("/");
    const ext = path.extname(p).toLowerCase();
    if (path.basename(p).startsWith("~$")) { report.push("skip  " + f + " — Word bloklaw faylı"); continue; }
    if (ext === ".doc") {
      if (!fs.existsSync(p.replace(/\.doc$/i, ".converted.docx"))) report.push("skip  " + f + " — .doc ótkerilmegen");
      continue; // ótkerilgeni .converted.docx retinde oqıladı
    }
    if (![".docx", ".txt"].includes(ext)) { report.push("skip  " + f + " — format (" + (ext || "?") + ")"); continue; }
    let text;
    try {
      text = ext === ".docx" ? docxParagraphs(fs.readFileSync(p)).join("\n") : fs.readFileSync(p, "utf8");
    } catch (e) { report.push("skip  " + f + " — oqılmadı: " + e.message); continue; }
    const lang = detectLang(text);
    if (!lang.kaa) { report.push("skip  " + f + " — qaraqalpaqsha emes (" + lang.script + ")"); continue; }
    cand.push({ name: f, text, lang });
  }
  const { kept, dupes } = dedupeBooks(cand);
  for (const d of dupes) report.push("dup   " + d.name + " — " + d.reason + " = " + d.of);
  const books = new Map();
  for (const b of kept) {
    const m = countWords(bookLatin(b.text));
    const n = [...m.values()].reduce((a, c) => a + c, 0);
    books.set(b.name, m);
    report.push("ok    " + b.name + " — " + b.lang.script + (b.lang.script === "kirill" ? (/[ўЎ]/.test(b.text) ? ", ў bar (modern)" : ", ў joq (eski-у)") : "") + ", " + n + " sóz, " + m.size + " bólek sóz");
  }
  process.env.KK_NO_CORPUS = "1"; // sózlik tekseriwleri eski corpus-words.txt'ke súyenbesin
  const { known, inDict, isHead } = await import("../skills/qaraqalpaq-tili/scripts/lib/dict.mjs");
  const dictKnown = (w) => known(w);
  const vi = process.argv.indexOf("--variant");
  const vname = vi > 0 ? process.argv[vi + 1] : DEFAULT_VARIANT;
  const V = VARIANTS[vname];
  if (!V) throw new Error("--variant: " + Object.keys(VARIANTS).join(", "));
  const f0 = filterCorpus(books, { minBooks: V.minBooks, exclude: excludedWords(loadInterference()) });
  const excluded = f0.excluded;
  const drop = { misspelt: [], near: [], foreign: [] };
  const rows = f0.rows.filter((r) => {
    const w = r[0];
    if (dictKnown(w)) return true; // sózlik (yamasa túbir arqalı) biledi — filtrler tek korpus-tek sózlerge
    if (misspelt(w, dictKnown, inDict)) { drop.misspelt.push(r); return false; }
    if (V.near && nearDict(w, V.near === "heads" ? isHead : inDict)) { drop.near.push(r); return false; }
    if (V.foreign && foreignish(w)) { drop.foreign.push(r); return false; }
    return true;
  });
  const typos = drop.misspelt;
  const OUT = path.join(ROOT, "skills", "qaraqalpaq-tili", "data", "corpus-words.txt");
  fs.writeFileSync(OUT, rows.map((r) => r.join("\t")).join("\n") + "\n");
  const words = [...books.values()].reduce((a, m) => a + [...m.values()].reduce((x, y) => x + y, 0), 0);
  console.log(report.join("\n"));
  console.log("kitap " + books.size + " (dublikat " + dupes.length + "), sóz " + words + "; corpus-words " + rows.length + " qatar; fix qáte tárepi sebepli alınbadı: " + excluded.length + (excluded.length ? " (" + excluded.join(", ") + ")" : "") + "; jazıw qátesi variantı sebepli alınbadı: " + typos.length + " (eń jiyi: " + typos.slice(0, 40).map((r) => r[0] + " " + r[1]).join(", ") + ")");
  console.log("variant " + vname + " (minBooks " + V.minBooks + (V.near ? ", Levenshtein-1" : "") + (V.foreign ? ", qısqa/orısha/ózbekshe" : "") + "): near " + drop.near.length + " (" + drop.near.slice(0, 30).map((r) => r[0]).join(", ") + "); foreign " + drop.foreign.length + " (" + drop.foreign.slice(0, 30).map((r) => r[0]).join(", ") + ")");
}
