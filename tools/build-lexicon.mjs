// Sózlik maǵlıwmatın avtordıń Word (.docx) nusqasınan qurıw (paketsiz: zip + zlib).
//   node tools/build-lexicon.mjs [papka]   (default: .data/sozlik-word)
// Kiris (hámmesi .data/ ishinde, git-ignored):
//   .data/sozlik-word/qq-tusindirme-sozlik-{1..7}-tom.docx — avtordıń Word nusqası (tiykarǵı derek)
//   .data/sozlik-ocr/heads.txt — eski OCR bas sózleri (master b255f3c'taǵı data/heads.txt nusqası); Word nusqasında
//     joq maqalalardı qaytarıw ushın: tek durıs tekstte (.data/books/*.txt) sóz bolıp ushırasatuǵınları alınadı
//   .data/books/*.txt — durıs tekst (sabaqlıqlar)
// Shıǵıw: skills/qaraqalpaq-tili/data/{heads,words,lexicon}.txt hám .data/sozlik-latin/tom{N}.txt
import fs from "node:fs";
import path from "node:path";
import zlib from "node:zlib";
import { fileURLToPath } from "node:url";
import { toLatin } from "../skills/qaraqalpaq-tili/scripts/lib/translit.mjs";

/* ---------------------------------------------------- zip */
/** .docx (zip) ishinen bir fayldı oqıydı: central directory → local header → inflateRaw.
 *  ZIP64 (4 GB-tan úlken / 65535-ten kóp fayl) qollanbaydı hám CRC-32 tekserilmeydi — sózlik .docx faylları ushın jetkilikli. */
export function unzipEntry(buf, name) {
  let eocd = -1;
  for (let i = buf.length - 22; i >= Math.max(0, buf.length - 22 - 0xffff); i--) if (buf.readUInt32LE(i) === 0x06054b50) { eocd = i; break; }
  if (eocd < 0) throw new Error("zip: end of central directory tabılmadı");
  const count = buf.readUInt16LE(eocd + 10);
  let p = buf.readUInt32LE(eocd + 16);
  for (let n = 0; n < count; n++) {
    if (buf.readUInt32LE(p) !== 0x02014b50) throw new Error("zip: central directory buzılǵan");
    const method = buf.readUInt16LE(p + 10), size = buf.readUInt32LE(p + 20);
    const nameLen = buf.readUInt16LE(p + 28), extraLen = buf.readUInt16LE(p + 30), commentLen = buf.readUInt16LE(p + 32);
    const local = buf.readUInt32LE(p + 42);
    const entry = buf.toString("utf8", p + 46, p + 46 + nameLen);
    p += 46 + nameLen + extraLen + commentLen;
    if (entry !== name) continue;
    const start = local + 30 + buf.readUInt16LE(local + 26) + buf.readUInt16LE(local + 28);
    const data = buf.subarray(start, start + size);
    if (method === 0) return data;
    if (method === 8) return zlib.inflateRawSync(data);
    throw new Error(`zip: qısıw usılı ${method} qollanbaydı`);
  }
  throw new Error(`zip: ${name} joq`);
}

/* ---------------------------------------------------- document.xml */
const ENT = { amp: "&", lt: "<", gt: ">", quot: '"', apos: "'" };
const unescape = (s) => s.replace(/&(#x[0-9a-f]+|#\d+|\w+);/gi, (m, e) =>
  e[0] === "#" ? String.fromCodePoint(e[1] === "x" || e[1] === "X" ? parseInt(e.slice(2), 16) : +e.slice(1)) : ENT[e] ?? m);

/** document.xml → paragraflar: [{ runs: [{ text, bold }] }]. Bold: run rPr ishindegi <w:b/> (w:val="0/false/off" emes). */
export function parseParagraphs(xml) {
  const out = [];
  for (const [, inner] of xml.matchAll(/<w:p(?:\s[^>]*)?>([\s\S]*?)<\/w:p>/g)) {
    const runs = [];
    for (const [, r] of inner.matchAll(/<w:r(?:\s[^>]*)?>([\s\S]*?)<\/w:r>/g)) {
      const rPr = r.match(/<w:rPr>([\s\S]*?)<\/w:rPr>/)?.[1] ?? "";
      const b = rPr.match(/<w:b(?:\s+w:val="([^"]*)")?\s*\/>/);
      const bold = !!b && !/^(0|false|off)$/i.test(b[1] ?? "");
      let text = "";
      for (const [, tag, t] of r.matchAll(/<w:(t|tab|br|cr)(?:\s[^>]*)?(?:\/>|>([\s\S]*?)<\/w:t>)/g)) text += tag === "t" ? unescape(t ?? "") : " ";
      if (text) runs.push({ text, bold });
    }
    out.push({ runs });
  }
  return out;
}

const UP = "А-ЯЁӘҒҚҢӨҮЎҲІ";
const W = `[${UP}][${UP}\\-‑–]*`;
const WORD_TOKEN = new RegExp(`^${W}(?:\\([${UP}]+\\)[${UP}]*)?(?:/${W}(?:\\([${UP}]+\\)[${UP}]*)?)*$`); // АПОРТ(ЛАР), ЕГЕ/ЕГЭ
const PAREN_TOKEN = new RegExp(`^\\((${W})\\)$`); // «АХИЛЛ (АХИЛЛЕС)»
// Bold bólekke túsip qalǵan sóz shaqabı qısqartpası («БАГАЖНИК ат.»).
const BOLD_POS = /^(ат|ф|кел|р|ран|рәў|сан|алм|ал|к|т|м|с|ел|диал|қ)\.(\s|$)/;
/** Paragraf maqala bolsa: { head, heads (variantlar), roman, body }; bolmasa null.
 *  Bas sóz — paragraf basındaǵı bold bólektiń úlken háripli sózleri; olardan keyin bold ishinde rim sanı («I», «II:»),
 *  mánis nomeri («1.») yamasa qısqartpa («ат.») bolıwı múmkin — olar túsindirmege ótedi. */
export function splitArticle(p) {
  let bold = "", i = 0;
  for (; i < p.runs.length; i++) {
    const r = p.runs[i];
    if (r.bold || (!r.text.trim() && bold)) bold += r.text;
    else break;
  }
  const tokens = bold.replace(/\s*\/+\s*/g, "/").replace(/\s+/g, " ").trim().split(" ").filter(Boolean);
  const heads = [];
  let cur = [], roman = "", lead = "", k = 0;
  const flush = () => { if (cur.length) heads.push(cur.join(" ")); cur = []; };
  for (; k < tokens.length; k++) {
    const t = tokens[k].replace(/[,.;:]+$/, "");
    const sep = tokens[k] !== t; // «ӘГАР,» → keyingi sóz bólek variant
    let m;
    if ((m = t.match(PAREN_TOKEN)) && cur.length) { flush(); heads.push(m[1]); continue; }
    if (WORD_TOKEN.test(t) && !roman && !lead) {
      for (const v of t.split("/")) {
        const base = v.replace(/\([^)]*\)/g, ""), full = v.replace(/[()]/g, "");
        if (cur.length && t.includes("/")) flush();
        cur.push(base);
        if (full !== base) { flush(); heads.push(full); }
        if (t.includes("/")) flush();
      }
      if (sep) flush();
      continue;
    }
    if (/^[IVXІ]+$/.test(t) && cur.length + heads.length && !roman) { roman = t.replace(/І/g, "I"); continue; }
    if (/^\d+[.)]?$/.test(tokens[k]) && cur.length + heads.length && !lead) { lead = tokens[k]; k++; break; }
    break;
  }
  flush();
  const boldRest = tokens.slice(k).join(" ");
  if (!heads.length || heads.some((h) => h.split(" ").length > 4)) return null;
  if (boldRest && !roman && !lead && !BOLD_POS.test(boldRest)) return null; // «А дегенде», «ВАКУУМ – АППАРАТ»
  const body = [lead, boldRest, p.runs.slice(i).map((r) => r.text).join("")].join(" ").replace(/\s+/g, " ").trim();
  if (!body) return null;
  const uniq = [...new Set(heads)];
  return { head: uniq[0], heads: uniq, roman, body };
}

/** Word nusqasında geyde bir neshe maqala bir paragrafqa qosılıp ketken («...(Бердақ). СУЛЫЎ кел. ...»):
 *  gáp tawsılǵannan keyin kelgen bold úlken háripli sózden jańa paragraf baslanadı (tek ol maqala bolıp tanılsa). */
export function splitMerged(p) {
  const segs = [[]];
  let text = "", hasPlain = false;
  for (const r of p.runs) {
    const t = r.text.trim();
    if (r.bold && hasPlain && /^[А-ЯЁӘҒҚҢӨҮЎҲІ]{2}/.test(t) && WORD_TOKEN.test(t.replace(/[,.;:]+$/, "")) && /[.!?)»…]$/.test(text.trim())) {
      segs.push([]); text = ""; hasPlain = false;
    }
    segs[segs.length - 1].push(r);
    text += r.text;
    if (!r.bold && t) hasPlain = true;
  }
  const out = [];
  for (const runs of segs) {
    if (out.length && !splitArticle({ runs })) out[out.length - 1].runs.push(...runs);
    else out.push({ runs });
  }
  return out;
}

const ptext = (p) => p.runs.map((r) => r.text).join("").trim();
/** Sózlik bólimi: [bas, aqır) — maqalası usı hárip penen baslanatuǵın bir háripli bólim atınan «МАЗМУНЫ»ǵa shekem. */
export function dictionaryRange(paras) {
  let start = -1, end = paras.length;
  for (let i = 0; i < paras.length && start < 0; i++) {
    const t = ptext(paras[i]);
    if (!new RegExp(`^[${UP}]$`).test(t)) continue;
    let j = i + 1;
    while (j < paras.length && !ptext(paras[j])) j++;
    if (j < paras.length && ptext(paras[j]).startsWith(t) && splitArticle(paras[j])) start = i;
  }
  for (let i = Math.max(start, 0); i < paras.length; i++) if (/^МА[3З]МУНЫ/.test(ptext(paras[i]).replace(/\s+/g, ""))) { end = i; break; }
  return [start, end];
}

/* ---------------------------------------------------- latın shıǵıw */
const lat = (s) => toLatin(s, { modern: true });
const WORD = /[A-Za-zÁáǴǵÍıŃńÓóÚú]+(?:-[A-Za-zÁáǴǵÍıŃńÓóÚú]+)*/g;
const low = (s) => s.toLowerCase().replace(/í/g, "ı");
// Túsindirme basındaǵı kishi háripli qısqartpalar: sóz shaqabı (ат., ф., кел., ел.с.) hám tarawı (мед.). «қ.» = qarańız.
// Derekte úlken hárip («Р.») hám noqatı túsip qalǵan qısqartpa («ф 1.» — tek sońınan mánis nomeri kelse) da bar.
// Úlken háripli túri tek sóz shaqabı qısqartpalarında: «Жарыс.», «Ҳақ.» sıyaqlı bir sózli túsindirmeler qısqartpa emes.
const ABBR = /^(?:[а-яёәғқңөүўҳі]{1,6}\.(?:[а-яёәғқңөүўҳі]{1,6}\.)*(?=\s|$)|(?:Ат|Кел|Ф|Р|Рәў|Сан|Алм|Ал|Т|К|М|С)\.(?=\s)|[а-яёәғқңөүўҳі]{1,6}(?=\s+\d+[.)]))/;

/** Maqala → lexicon.txt qatarı: «bas sóz<TAB>qısqartpalar + birinshi túsindirme gápiniń sózleri (≤ 12)». */
export function lexiconLine(head, body) {
  const see = lat(body).match(/^q\.\s*([^.;,(]+)/i);
  if (see) return `${head}\tq. ${low(see[1]).trim()}`;
  const abbr = [];
  let rest = body, m;
  while ((m = rest.match(ABBR))) { abbr.push(low(lat(m[0].replace(/\s+/g, ""))).replace(/([^.])$/, "$1.")); rest = rest.slice(m[0].length).trimStart(); }
  const pos = abbr.length ? abbr.join(" ") + " " : "";
  // Túsindirmeden aldıńǵı «(лат. ...)» etimologiya, «1.» nomer, «тех.» taraw belgileri túsip qaladı.
  for (let prev; prev !== rest; ) {
    prev = rest;
    rest = rest.replace(/^\([^)]*\)[.,]?\s*/, "").replace(/^\d+[.)]\s*/, "").replace(ABBR, "").trimStart();
  }
  const sentence = lat(rest).split(/[.!?;](?:\s|$)/)[0];
  const words = (sentence.match(WORD) ?? []).map(low).slice(0, 12);
  return `${head}\t${(pos + words.join(" ")).trim()}`;
}

/** Eski OCR bas sózlerinen Word nusqasında joqların qaytaradı — tek durıs tekstte ushırasatuǵınların.
 *  OCR h'tı x dep jazǵan, sonlıqtan «xár» → «hár» variantı da tekseriledi.
 *  ≥ 4 hárip: tekstte tap usı sóz bar bolsa (qosımtalı formalar alınbaydı: «Baskakov» → «baska» sıyaqlı qoqıs kiredi).
 *  ≤ 3 hárip (OCR bólekleri kóp: kar, ni, ew): tekstte tap ózi bolıwı hám Word sózlik tekstinde ≥ 20 ret ushırasıwı kerek. */
export function restoreHeads(oldHeads, corpus, have, dictFreq = new Map()) {
  const ok = (v) => v.length >= 4 ? corpus.has(v) : corpus.has(v) && (dictFreq.get(v) || 0) >= 20;
  const out = [];
  for (const h of oldHeads) {
    const c = [h, h.replace(/x/g, "h")].find(ok);
    if (c && !have.has(c) && !out.includes(c)) out.push(c);
  }
  return out;
}

/* ---------------------------------------------------- iske túsiriw */
const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const SRC = path.resolve(process.argv[2] || path.join(ROOT, ".data", "sozlik-word"));
  const DATA = path.join(ROOT, "skills", "qaraqalpaq-tili", "data");
  const OUT = path.join(ROOT, ".data", "sozlik-latin");
  fs.mkdirSync(OUT, { recursive: true });
  const heads = new Set(), lex = new Map(), freq = new Map();
  const count = (text) => { for (const [w] of text.matchAll(WORD)) { const k = low(w); freq.set(k, (freq.get(k) || 0) + 1); } };
  const files = fs.readdirSync(SRC).filter((f) => /-(\d+)-tom\.docx$/.test(f)).sort((a, b) => +a.match(/(\d+)-tom/)[1] - +b.match(/(\d+)-tom/)[1]);
  for (const f of files) {
    const n = +f.match(/(\d+)-tom/)[1];
    const paras = parseParagraphs(unzipEntry(fs.readFileSync(path.join(SRC, f)), "word/document.xml").toString("utf8"));
    const lines = [`=== tom ${n} ===`];
    // Kirisiw bólimi (alǵı sóz, qısqartpalar) hám aqırǵı mazmun — tomda qaladı, biraq sózlikke kirmeydi.
    const [s0, e0] = dictionaryRange(paras);
    if (s0 < 0) throw new Error(`${f}: sózlik bólimi tabılmadı`);
    const body = paras.slice(s0, e0).flatMap(splitMerged);
    const all = [...paras.slice(0, s0), ...body, ...paras.slice(e0)];
    const [start, end] = [s0, s0 + body.length];
    let arts = 0;
    all.forEach((p, idx) => {
      const text = p.runs.map((r) => r.text).join("").replace(/\s+/g, " ").trim();
      if (!text) return;
      const a = idx >= start && idx < end ? splitArticle(p) : null;
      if (idx >= start && idx < end) count(lat(text));
      if (!a) { lines.push(lat(text)); return; }
      // article() bas sózdi `w.toUpperCase()` penen izleydi (ı → I).
      const up = a.heads.map((h) => low(lat(h)).toUpperCase()).join(", ");
      lines.push(`${up}${a.roman ? " " + a.roman : ""} ${lat(a.body)}`);
      for (const h of a.heads) {
        const head = low(lat(h));
        heads.add(head);
        lex.set(lexiconLine(head, a.body), true);
      }
      arts++;
    });
    fs.writeFileSync(path.join(OUT, `tom${n}.txt`), lines.join("\n") + "\n");
    console.log(`tom ${n}: ${paras.length} paragraf, ${arts} maqala`);
  }
  const OCR = path.join(ROOT, ".data", "sozlik-ocr", "heads.txt");
  if (fs.existsSync(OCR)) {
    const corpus = new Set();
    for (const [dir, ext] of [["books", ".txt"]]) { // qagiyda/*.md alınbadı: onda jazıw qáteleri bar («kobinese»)
      const d = path.join(ROOT, ".data", dir);
      for (const f of fs.existsSync(d) ? fs.readdirSync(d).filter((x) => x.endsWith(ext)) : []) {
        for (const [w] of fs.readFileSync(path.join(d, f), "utf8").matchAll(WORD)) corpus.add(low(w));
      }
    }
    const restored = restoreHeads(fs.readFileSync(OCR, "utf8").split(/\r?\n/).filter(Boolean), corpus, heads, freq);
    for (const h of restored) heads.add(h);
    fs.writeFileSync(path.join(OUT, "restored-heads.txt"), restored.join("\n") + "\n");
    console.log(`OCR bas sózlerinen qaytarıldı: ${restored.length} (.data/sozlik-latin/restored-heads.txt)`);
  } else console.warn("eskertiw: .data/sozlik-ocr/heads.txt joq — OCR bas sózleri qaytarılmadı");
  const sorted = [...heads].sort((a, b) => a.localeCompare(b, "kaa"));
  fs.writeFileSync(path.join(DATA, "heads.txt"), sorted.join("\n") + "\n");
  fs.writeFileSync(path.join(DATA, "lexicon.txt"), [...lex.keys()].sort((a, b) => a.split("\t")[0].localeCompare(b.split("\t")[0], "kaa")).join("\n") + "\n");
  const words = [...freq].filter(([, c]) => c >= 2).sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0]));
  fs.writeFileSync(path.join(DATA, "words.txt"), words.map(([w, c]) => `${w}\t${c}`).join("\n") + "\n");
  console.log(`heads ${sorted.length}, lexicon ${lex.size}, words ${words.length}`);
}
