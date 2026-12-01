import { test } from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";

const dir = fs.mkdtempSync(path.join(os.tmpdir(), "kk-tom-"));
fs.writeFileSync(path.join(dir, "tom1.txt"), [
  "=== tom 1 ===", "A – B (basıldırıw)", "ALǴÍ SÓZ", "Sózlikte maqalalar...",
  "ABADAN kel. Jetkilikli, mol, kóp.", "2. Bay, dáwletli.",
  "ABADANLIQ at. Molshılıq, toqshılıq.",
  "A 1. Álipbeniń birinshi háribi.", "ALMA I at. Miywe.", "ALMA II f. Almastırıw.", "ǴAW, ǴAWAL I at. Ótirik.",
].join("\n"));
process.env.KK_TOMLAR = dir;
const { article } = await import("../skills/qaraqalpaq-tili/scripts/lib/dict.mjs");

test("article: jańa format — bet nomeri joq, [tom N]; keyingi maqalada toqtaydı", () => {
  const a = article("abadan");
  assert.match(a, /\[tom 1\]\nABADAN kel\. Jetkilikli, mol, kóp\.\n2\. Bay, dáwletli\./);
  assert.ok(!a.includes("ABADANLIQ"));
});
test("article: ı bar bas sóz hám rim sanlı omonimler", () => {
  assert.match(article("abadanlıq"), /\[tom 1\]\nABADANLIQ at\. Molshılıq/);
  const alma = article("alma");
  assert.ok(alma.includes("ALMA I at. Miywe.") && alma.includes("ALMA II f. Almastırıw."));
  const parts = alma.split("\n\n");
  assert.ok(parts.some((x) => x.endsWith("ALMA I at. Miywe.")), "ALMA I keyingi omonimde toqtaydı");
});
test("article: tom basındaǵı qatar maqala emes; variantlı bas sóz", () => {
  const a = article("a");
  assert.ok(a.includes("A 1. Álipbeniń birinshi háribi.") && !a.includes("A – B"));
  assert.match(article("ǵaw"), /ǴAW, ǴAWAL I at\. Ótirik\./);
});
