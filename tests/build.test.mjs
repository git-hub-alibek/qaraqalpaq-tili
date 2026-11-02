import { test } from "node:test";
import assert from "node:assert/strict";
import { execFileSync, spawnSync } from "node:child_process";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { fileURLToPath } from "node:url";

const REPO = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const BUILD = path.join(REPO, "tools/build.mjs");
process.chdir(REPO);

test("build --check ótedi (adapterler jańa, qaǵıydalar durıs)", () => {
  execFileSync("node", ["tools/build.mjs", "--check"], { stdio: "pipe" });
});
test("adapterlerde tiykarǵı qaǵıyda hám check komandası bar", () => {
  for (const f of ["AGENTS.md", ".github/copilot-instructions.md", "skills/qaraqalpaq-tili/SKILL.md"]) {
    const s = fs.readFileSync(f, "utf8");
    assert.match(s, /ushın/);
    assert.match(s, /check\.mjs/);
    assert.match(s, /--to-kirill/);
  }
});
test("copilot-instructions.md 8 KB'dan úlken emes", () => {
  assert.ok(fs.statSync(".github/copilot-instructions.md").size <= 8192);
});

function tmpCopy() {
  const root = fs.mkdtempSync(path.join(os.tmpdir(), "kk-build-"));
  fs.cpSync("skills", path.join(root, "skills"), { recursive: true });
  fs.cpSync("tools", path.join(root, "tools"), { recursive: true });
  fs.cpSync(".github", path.join(root, ".github"), { recursive: true });
  fs.copyFileSync("AGENTS.md", path.join(root, "AGENTS.md"));
  return root;
}
function run(root, ...args) {
  return spawnSync("node", [BUILD, ...args], { env: { ...process.env, KK_ROOT: root }, encoding: "utf8" });
}
const REF = (root, f) => path.join(root, "skills/qaraqalpaq-tili/reference", f);

test("--check: taza kopiyada ótedi", () => {
  const root = tmpCopy();
  try { assert.equal(run(root, "--check").status, 0); } finally { fs.rmSync(root, { recursive: true, force: true }); }
});
test("--check: Derek: joq bolsa exit 1", () => {
  const root = tmpCopy();
  try {
    const f = REF(root, "01-alipbe-imla.md");
    fs.writeFileSync(f, fs.readFileSync(f, "utf8").replace(/^Derek: .+$/m, "Derek:"));
    const r = run(root, "--check");
    assert.equal(r.status, 1);
    assert.match(r.stderr, /Derek: joq/);
  } finally { fs.rmSync(root, { recursive: true, force: true }); }
});
test("--check: ID qaytalansa exit 1", () => {
  const root = tmpCopy();
  try {
    const f = REF(root, "01-alipbe-imla.md");
    fs.writeFileSync(f, fs.readFileSync(f, "utf8").replace("### Q-01-002", "### Q-01-001"));
    const r = run(root, "--check");
    assert.equal(r.status, 1);
    assert.match(r.stderr, /qaytalanǵan/);
  } finally { fs.rmSync(root, { recursive: true, force: true }); }
});
test("--check: adapter eskirse exit 1", () => {
  const root = tmpCopy();
  try {
    fs.appendFileSync(path.join(root, "AGENTS.md"), "\nqolda ózgertilgen\n");
    const r = run(root, "--check");
    assert.equal(r.status, 1);
    assert.match(r.stderr, /eskirgen/);
  } finally { fs.rmSync(root, { recursive: true, force: true }); }
});
test("--check cwd-ge baylanıslı emes (cwd = tmpdir)", () => {
  const r = spawnSync("node", [BUILD, "--check"], { cwd: os.tmpdir(), encoding: "utf8" });
  assert.equal(r.status, 0, r.stderr);
});
