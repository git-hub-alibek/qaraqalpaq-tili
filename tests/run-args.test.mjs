import { test } from "node:test";
import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";

const run = (...args) => spawnSync("node", ["tests/run.mjs", ...args], { encoding: "utf8" });

test("--min mánisi joq bolsa qáte, exit 2", () => {
  const r = run("--min");
  assert.equal(r.status, 2);
  assert.match(r.stderr, /--min/);
});

test("--min mánisi san bolmasa qáte, exit 2", () => {
  for (const v of ["abc", "", "95%"]) {
    const r = run("--min", v);
    assert.equal(r.status, 2, `--min ${JSON.stringify(v)}`);
    assert.match(r.stderr, /--min/);
  }
});

test("--min san bolsa isleydi", () => {
  assert.equal(run("--min", "0").status, 0);
  assert.equal(run("--min", "101").status, 1);
});
