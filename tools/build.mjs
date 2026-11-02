// SKILL.md, AGENTS.md hám .github/copilot-instructions.md jasaydı (reference core bloklarınan).
// `--check` — hesh nárse jazbaydı, tek tekseredi. KK_ROOT — ildiz papkanı almastırıw (testler ushın).
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = process.env.KK_ROOT ? path.resolve(process.env.KK_ROOT) : path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const p = (...a) => path.join(ROOT, ...a);
const SKILL = "skills/qaraqalpaq-tili";
const REF = p(SKILL, "reference");
const check = process.argv.includes("--check");
const errors = [];
const ids = new Set();
const cores = [];

for (const f of fs.readdirSync(REF).filter((x) => x.endsWith(".md")).sort()) {
  const s = fs.readFileSync(path.join(REF, f), "utf8").replace(/\r\n/g, "\n");
  for (const block of s.split(/^### /m).slice(1)) {
    if (!block.startsWith("Q-")) continue; // qaǵıyda emes bólim sarlavhası
    const id = block.match(/^(Q-\d\d-\d{3})/)?.[1];
    if (!id) { errors.push(`${f}: ID joq — «${block.slice(0, 40)}»`); continue; }
    if (ids.has(id)) errors.push(`${f}: ${id} qaytalanǵan`);
    ids.add(id);
    if (!/^Derek: .+/m.test(block)) errors.push(`${f}: ${id} — Derek: joq`);
  }
  for (const m of s.matchAll(/<!-- core -->\n([\s\S]*?)<!-- \/core -->/g)) cores.push(m[1].trim());
}
const core = cores.join("\n\n");
const HOW = "Tekseriw: `node skills/qaraqalpaq-tili/scripts/check.mjs \"tekst\"` (latın yamasa kirill). Kirillge: `--to-kirill`.\nBul jol tek proektte `qaraqalpaq-tili` repozitoriyi (yamasa onıń `skills/qaraqalpaq-tili` papkası) bolǵanda bar; bolmasa, tómendegi qaǵıydalarǵa say jaz hám skriptti iske qosıp otırma.";
const template = fs.readFileSync(p("tools", "SKILL.template.md"), "utf8").replace(/\r\n/g, "\n");
const out = {
  [p(SKILL, "SKILL.md")]: template.replace("<!-- build: core -->", () => core) + "\n",
  [p("AGENTS.md")]: `# Qaraqalpaq tili (Codex, Antigravity hám basqa agentler ushın)\n\n<!-- Bul fayl tools/build.mjs penen jasaladı. Qolda ózgertpeń. -->\n\nQaraqalpaqsha jazǵanda tolıq qaǵıydalar: \`skills/qaraqalpaq-tili/SKILL.md\` hám \`reference/\`.\n${HOW}\n\n${core}\n`,
  [p(".github", "copilot-instructions.md")]: `<!-- tools/build.mjs penen jasaladı. Qolda ózgertpeń. -->\n# Qaraqalpaq tili\n\nQaraqalpaqsha jazǵanda qazaq, qırǵız, ózbek, túrk sózlerin, qosımtaların hám háriplerin aralastırma.\n${HOW}\n\n${core}\n`,
};
for (const [f, content] of Object.entries(out)) {
  const rel = path.relative(ROOT, f).split(path.sep).join("/");
  if (check) {
    if (!fs.existsSync(f) || fs.readFileSync(f, "utf8").replace(/\r\n/g, "\n") !== content) errors.push(`${rel} eskirgen — npm run build`);
  } else { fs.mkdirSync(path.dirname(f), { recursive: true }); fs.writeFileSync(f, content); }
}
if (errors.length) { console.error(errors.join("\n")); process.exit(1); }
console.log(check ? "build --check ✓" : `jasaldı: ${Object.keys(out).map((f) => path.relative(ROOT, f).split(path.sep).join("/")).join(", ")} (${ids.size} qaǵıyda)`);
