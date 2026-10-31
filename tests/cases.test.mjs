import { test } from "node:test";
import { execFileSync } from "node:child_process";
test("bas test toplamı 100%", () => {
  execFileSync("node", ["tests/run.mjs", "--min", "100"], { stdio: "pipe" });
});
