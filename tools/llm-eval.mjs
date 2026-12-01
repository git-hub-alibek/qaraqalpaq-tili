// LLM eval: Claude qaraqalpaqsha jazıwı skill menen hám skillsiz (tek check.mjs tabatuǵın qáteler).
//   npm run llm-eval -- [--run atı] [--only p01,p02] [--model sonnet] [--report-only]
// Hár tapsırma (tests/llm-prompts.json) eki ret `claude -p` arqalı izbe-iz: (1) base — skillsiz; (2) skill — SKILL.md
// system prompt'qa qosıladı (--append-system-prompt). Juwaplar: .data/llm-eval/<run>/<id>-{base,skill}.txt (bar bolsa
// qayta soralmaydı), nátiyje: .data/llm-eval/<run>/report.md. Pul/limit sarıplaydı — CI'ǵa qosılmaǵan.
// Metrika grammatika hám stildi ólshemeydi: tek checker tabatuǵın basqa til sózleri, hárip hám sózlikte joq sózler.
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { spawnSync } from "node:child_process";
import { fileURLToPath } from "node:url";
import { checkText } from "../skills/qaraqalpaq-tili/scripts/check.mjs";
import { toLatin } from "../skills/qaraqalpaq-tili/scripts/lib/translit.mjs";
import { WORD_RE } from "../skills/qaraqalpaq-tili/scripts/lib/dict.mjs";
import { fix as fixText } from "../skills/qaraqalpaq-tili/scripts/lib/fix.mjs";

const KEYS = ["fix", "warn", "foreign", "unknown", "total"];
const r2 = (x) => +x.toFixed(2);

/** Bir juwaptıń metrikası: sanlar hám 100 sózge. foreign — álipbede joq hárip (lang «?») hám qazaq kirill hárpi (і/ұ/һ). */
export function metrics(text) {
  const r = checkText(text);
  const words = (toLatin(text).match(WORD_RE) || []).filter((w) => /[^-'’‘ʻ]/.test(w)).length;
  const m = { script: r.script, words, fix: 0, warn: 0, foreign: 0, unknown: 0 };
  const hitFixed = new Set();
  for (const h of r.hits) {
    hitFixed.add(fixText(h.word).toLowerCase());
    if (h.lang === "?" || h.note.startsWith("qazaq hárpi")) m.foreign++;
    else if (h.action === "fix") m.fix++;
    else m.warn++;
  }
  // «şeher» → hit, onıń dúzetilgen «sheher» forması unknown'da qaytalanbaydı.
  m.unknown = r.unknown.filter((u) => !hitFixed.has(u.word)).length;
  m.total = m.fix + m.warn + m.foreign + m.unknown;
  m.per100 = Object.fromEntries(KEYS.map((k) => [k, r2((100 * m[k]) / Math.max(words, 1))]));
  return m;
}

/** rows: [{ id, base, skill }] → hár tárep ushın jámi sóz hám 100 sózge (jámi hit / jámi sóz × 100). */
export function summarize(rows) {
  const out = {};
  for (const side of ["base", "skill"]) {
    const ms = rows.map((r) => r[side]).filter(Boolean);
    const words = ms.reduce((a, m) => a + m.words, 0);
    out[side] = { words, ...Object.fromEntries(KEYS.map((k) => [k, r2((100 * ms.reduce((a, m) => a + m[k], 0)) / Math.max(words, 1))])) };
  }
  return out;
}

const cell = (m, k) => (m ? (m.words ? r2((100 * m[k]) / m.words) : 0) : "—");
export function reportMd(rows, { model = "", run = "" } = {}) {
  const s = summarize(rows);
  const head = "| tapsırma | sóz (base/skill) | " + KEYS.map((k) => `${k} base | ${k} skill`).join(" | ") + " |";
  const sep = "|---|---:|" + KEYS.map(() => "---:|---:").join("|") + "|";
  const line = (id, b, k, words) => `| ${id} | ${words} | ` + KEYS.map((key) => `${b(key)} | ${k(key)}`).join(" | ") + " |";
  const lines = [
    `# LLM eval${run ? ": " + run : ""}`,
    "",
    `Model: ${model || "?"}; tapsırma: ${rows.length}. Sanlar — 100 sózge (checker tapqan hit). ORTASHA = jámi hit / jámi sóz × 100.`,
    "fix — basqa til sózi (avtomat dúzetiledi), warn — eskertiw, foreign — álipbede joq hárip, unknown — sózlikte joq.",
    "Eskertiw: metrika tek checker tabatuǵın qátelerdi sanaydı; grammatika, stil hám mazmun ólshenbeydi.",
    "",
    head,
    sep,
    ...rows.map((r) => line(r.id, (k) => cell(r.base, k), (k) => cell(r.skill, k), `${r.base?.words ?? "—"}/${r.skill?.words ?? "—"}`)),
    line("**ORTASHA**", (k) => s.base[k], (k) => s.skill[k], `${s.base.words}/${s.skill.words}`),
    "",
  ];
  return lines.join("\n");
}

/* ---------------------------------------------------- iske túsiriw */
const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const args = process.argv.slice(2);
  const opt = (k, d) => { const i = args.indexOf(k); return i >= 0 ? args[i + 1] : d; };
  const model = opt("--model", "sonnet");
  const run = opt("--run", new Date().toISOString().slice(0, 10));
  if (!/^[A-Za-z0-9_-]+$/.test(run ?? "")) { console.error("--run: tek A-Z, a-z, 0-9, _ hám - (papka atı)"); process.exit(2); }
  const only = opt("--only", "")?.split(",").filter(Boolean) ?? [];
  const reportOnly = args.includes("--report-only");
  const OUT = path.join(ROOT, ".data", "llm-eval", run);
  fs.mkdirSync(OUT, { recursive: true });
  const prompts = JSON.parse(fs.readFileSync(path.join(ROOT, "tests", "llm-prompts.json"), "utf8")).filter((p) => !only.length || only.includes(p.id));
  const skill = fs.readFileSync(path.join(ROOT, "skills", "qaraqalpaq-tili", "SKILL.md"), "utf8");
  // Bos papkada iske túsiriledi: repo CLAUDE.md/AGENTS.md, proekt yadı hám skill'ler base juwapqa tiymesin.
  const CWD = fs.mkdtempSync(path.join(os.tmpdir(), "kk-llm-eval-"));
  const ask = (prompt, sys) => {
    const a = ["-p", "--model", model, "--tools", "", "--disable-slash-commands", "--strict-mcp-config", "--no-session-persistence"];
    if (sys) a.push("--append-system-prompt", sys);
    const r = spawnSync("claude", a, { cwd: CWD, input: prompt, encoding: "utf8", maxBuffer: 1 << 24, timeout: 300000, windowsHide: true });
    if (r.status !== 0) throw new Error(`claude: status ${r.status} ${r.error?.message ?? ""} ${((r.stderr || "") + (r.stdout || "")).trim().slice(0, 300)}`);
    return r.stdout.trim();
  };
  const rows = [];
  for (const p of prompts) {
    const row = { id: p.id };
    for (const side of ["base", "skill"]) {
      const f = path.join(OUT, `${p.id}-${side}.txt`);
      if (!fs.existsSync(f)) {
        if (reportOnly) continue;
        const t0 = Date.now();
        try { fs.writeFileSync(f, ask(p.prompt, side === "skill" ? skill : null) + "\n"); }
        catch (e) {
          console.error(`${p.id} ${side}: ${e.message}`);
          if (/authenticat|login/i.test(e.message)) { console.error("claude CLI kirmegen — `claude` → /login, keyin qayta iske túsiriń (bar juwaplar qayta soralmaydı)."); process.exit(1); }
          continue;
        }
        console.log(`${p.id} ${side}: ${((Date.now() - t0) / 1000).toFixed(0)} s`);
      }
      row[side] = metrics(fs.readFileSync(f, "utf8"));
    }
    rows.push(row);
  }
  const md = reportMd(rows, { model, run });
  fs.writeFileSync(path.join(OUT, "report.md"), md);
  const s = summarize(rows);
  console.log(`\n${path.relative(ROOT, path.join(OUT, "report.md"))}`);
  for (const side of ["base", "skill"]) console.log(`${side.padEnd(5)} sóz ${s[side].words}; 100 sózge: ` + KEYS.map((k) => `${k} ${s[side][k]}`).join(", "));
  try { fs.rmSync(CWD, { recursive: true, force: true }); } catch { /* Windows: papka bánt bolsa qaladı (bos) */ }
}
