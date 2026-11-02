import fs from "node:fs";
import { checkText } from "../skills/qaraqalpaq-tili/scripts/check.mjs";
import { toKirill } from "../skills/qaraqalpaq-tili/scripts/lib/translit.mjs";

// --min N: jámi procent N-nen kem bolsa exit 1. Mánisi joq yamasa san emes bolsa — qáte, exit 2.
const mi = process.argv.indexOf("--min");
let min = null;
if (mi > 0) {
  const raw = process.argv[mi + 1];
  min = raw === undefined || raw.trim() === "" ? NaN : Number(raw);
  if (!Number.isFinite(min)) {
    console.error(`Qáte: --min sandı talap etedi (mısalı: --min 95), berilgeni: ${raw === undefined ? "hesh nárse" : JSON.stringify(raw)}`);
    process.exit(2);
  }
}

const cases = fs.readFileSync(new URL("./cases.jsonl", import.meta.url), "utf8").split(/\r?\n/).filter(Boolean).map((l) => JSON.parse(l));
const stat = {};
const fails = [];
for (const c of cases) {
  for (const script of c["jazıw"] ?? ["latin", "kirill"]) {
    const input = script === "kirill" ? toKirill(c.qate) : c.qate;
    const want = script === "kirill" ? toKirill(c["durıs"]) : c["durıs"];
    const r = checkText(input);
    // «taza» — durıs tekst: hesh nárse ózgermewi kerek; tek interference.tsv-tegi «warn» qatarlarınıń
    // belgisi ruxsat (sabaqlıqta bar sózler). Basqa álipbe hárpi hám qazaq kirill hárpi «taza» emes.
    const tazaHit = (h) => h.action === "warn" && h.lang !== "?" && !h.note.startsWith("qazaq hárpi");
    const ok = c.tek_tabıw ? r.hits.length > 0 : c.til === "taza" ? r.fixed === want && r.hits.every(tazaHit) : r.fixed === want;
    const k = `${c.til}/${script}`;
    stat[k] ??= { ok: 0, all: 0 };
    stat[k].all++;
    if (ok) stat[k].ok++;
    else fails.push(`${c["qaǵıyda"]} ${k}: «${input}» → «${r.fixed}» (kerek: «${want}»)`);
  }
}
let total = 0, okAll = 0;
for (const [k, v] of Object.entries(stat).sort()) {
  console.log(`${k.padEnd(12)} ${v.ok}/${v.all}  ${(100 * v.ok / v.all).toFixed(1)}%`);
  total += v.all; okAll += v.ok;
}
const pct = 100 * okAll / total;
console.log(`JÁMI         ${okAll}/${total}  ${pct.toFixed(1)}%`);
if (fails.length) console.log("\nÓtpegenler:\n" + fails.join("\n"));
if (min !== null && pct < min) process.exit(1);
