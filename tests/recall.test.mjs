import { test } from "node:test";
import assert from "node:assert/strict";
import { wrongForms, recall } from "../tools/lib/recall.mjs";

test("wrongForms: interference (fix + warn, * joq), «Qáte:» qatarları, «a→b» hám «(x, y emes)»", () => {
  const rows = [
    { wrong: "úshin", action: "fix" }, { wrong: "tegin", action: "warn" }, { wrong: "raqobat*", action: "fix" },
  ];
  const md = [
    "Durıs: qanday, úy · Qáte: qandaý, üy",
    "Durıs: 5-yanvar, yanvar · Qáte: Yanvar", // tek bas hárip ayırması — durıs forma menen birdey (kishi háripte) → alınbaydı
    "Durıs: kinoteatr · Qáte: video kamera", // kóp sózli → alınbaydı
    "Qaǵıyda: Qazaqsha emes: oqushı→oqıwshı, üchün/úchún→ushın; -dar/-tar→-lar (qosımta alınbaydı).",
    "Sanlar: jigirma, otız (jiyırma, elu emes).",
    "Qáte: Úshin", // qaytalanıw — bir ret
  ].join("\n");
  assert.deepEqual(wrongForms(rows, [md]).sort(), ["elu", "jiyırma", "oqushı", "qandaý", "tegin", "úchún", "üchün", "úshin", "üy"].sort());
});

test("recall: belgilengen / jámi", () => {
  const r = recall(["a", "b", "c", "d"], (w) => w !== "d");
  assert.deepEqual(r, { total: 4, flagged: 3, rate: 75, missed: ["d"] });
});
