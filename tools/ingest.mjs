// PDF sabaqlıqlardan tekst alıw (tek tekst qatlamı bar PDF'ler). Nátiyje .data/books/ — repoǵa túspeydi.
import { execFileSync } from "node:child_process";
import fs from "node:fs";
import path from "node:path";

const SRC = process.argv[2];
if (!SRC) { console.error("Qollanıw: node tools/ingest.mjs <kitaplar papkası>"); process.exit(2); }
const OUT = path.join(process.cwd(), ".data", "books");
fs.mkdirSync(OUT, { recursive: true });
const BOOKS = [
  ["5-kl 1-bolim.pdf", "ana-tili-5-1"], ["5kl ana tili 2-bolim 2024.pdf", "ana-tili-5-2"],
  ["Ana tili 6-klass 2022.pdf", "ana-tili-6"], ["7-klass ana tili (2022) @kitapxana_2021.pdf", "ana-tili-7"],
  ["10-klass ana tili (2022) @kitapxana_2021.pdf", "ana-tili-10"],
];
for (const [file, slug] of BOOKS) {
  const txt = execFileSync("pdftotext", ["-enc", "UTF-8", "-layout", path.join(SRC, file), "-"], { maxBuffer: 1 << 28 }).toString("utf8");
  const pages = txt.split("\f").map((p, i) => `=== ${slug} · bet ${i + 1} ===\n${p.trim()}`);
  fs.writeFileSync(path.join(OUT, `${slug}.txt`), pages.join("\n\n"));
  console.log(`${slug}: ${pages.length} bet`);
}
