import { test } from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import { detectLang, bookLatin, countWords, filterCorpus, excludedWords } from "../tools/build-corpus.mjs";

test("detectLang: qaraqalpaq kirill / latın, qazaq, ózbek, orıs", () => {
  assert.deepEqual(detectLang("Бүгин ҳаўа райы жақсы, балалар мектепке барды. Олар сабақ оқыўды жақсы көреди, муғаллим айтты."), { script: "kirill", kaa: true });
  assert.deepEqual(detectLang("Búgin hawa rayı jaqsı, balalar mektepke bardı. Olar sabaq oqıwdı jaqsı kóredi, muǵallim ayttı."), { script: "latin", kaa: true });
  assert.equal(detectLang("Бүгін ауа райы жақсы, балалар мектепке барды. Олар сабақ оқуды жақсы көреді, мұғалім айтты.").kaa, false); // qazaqsha: і, ұ
  assert.equal(detectLang("Бугун ҳаво яхши, болалар мактабга борди. Улар дарс ўқишни яхши кўради, ўқитувчи айтди.").kaa, false); // ózbek kirill
  assert.equal(detectLang("Bugun havo yaxshi, bolalar maktabga bordi. Ular dars o‘qishni yaxshi ko‘radi.").kaa, false); // ózbek latın
  assert.equal(detectLang("Сегодня хорошая погода, дети пошли в школу и читали книги.").kaa, false); // orıs
});

test("bookLatin: ў bar kitap modern (у → u), ў joq kitapta eski-у evristikası", () => {
  assert.equal(bookLatin("Ўақыт. Уйқы келди."), "Waqıt. Uyqı keldi.");
  assert.equal(bookLatin("Ауыл. Уйқы келди."), "Awıl. Uyqı keldi."); // ў joq: dawıslıdan keyingi у → w
  assert.equal(bookLatin("Awıl hám qala."), "Awıl hám qala."); // latın — ózgermeydi
});

test("countWords: kishi hárip, í → ı, defisli sóz bir token, sanlar alınbaydı", () => {
  const m = countWords("Awıl awıl AWÍL. Ídıs, ata-ana 5-klass, 2026");
  assert.equal(m.get("awıl"), 3);
  assert.equal(m.get("ıdıs"), 1);
  assert.equal(m.get("ata-ana"), 1);
  assert.equal(m.get("klass"), 1);
  assert.equal(m.has("2026"), false);
});

test("filterCorpus: san ≥ 3 HÁM ≥ 2 kitap; fix qáte tárepi alınbaydı; jiyilik boyınsha", () => {
  const books = new Map([
    ["a", new Map([["awıl", 5], ["qala", 2], ["jeke", 9], ["úshin", 4], ["raqobatı", 3]])],
    ["b", new Map([["awıl", 1], ["qala", 2], ["úshin", 4], ["raqobatı", 3]])],
    ["c", new Map([["dala", 1]])],
  ]);
  const { rows, excluded } = filterCorpus(books, { exclude: excludedWords([{ wrong: "úshin", action: "fix" }, { wrong: "raqobat*", action: "fix" }, { wrong: "tegin", action: "warn" }]) });
  assert.deepEqual(rows, [["awıl", 6, 2], ["qala", 4, 2]]); // jeke: tek 1 kitap; dala: san 1
  assert.deepEqual(excluded.sort(), ["raqobatı", "úshin"]);
});

test("excludedWords: tek fix qatarları; * — túbir", () => {
  const ex = excludedWords([{ wrong: "osı", action: "fix" }, { wrong: "lekin", action: "warn" }, { wrong: "raqobat*", action: "fix" }]);
  assert.equal(ex("osı"), true);
  assert.equal(ex("lekin"), false);
  assert.equal(ex("raqobatlar"), true);
  assert.equal(ex("awıl"), false);
});

test("normTitle: kóshirme belgileri, (1), Автосохраненный, .converted, kirill/latın birdey", async () => {
  const { normTitle } = await import("../tools/build-corpus.mjs");
  assert.equal(normTitle("Book A(1).doc"), normTitle("Book A.converted.docx"));
  assert.equal(normTitle("Book B_Автосохраненный (2).docx"), normTitle("Book B_Автосохраненный.docx"));
  assert.equal(normTitle("Book C - копия.doc"), normTitle("Book C.docx"));
  assert.equal(normTitle("Китап Д.doc"), normTitle("Kitap D.docx")); // kirill/latın
  assert.notEqual(normTitle("Part1.docx"), normTitle("Part2.docx"));
  assert.notEqual(normTitle("Book E 2.12.doc"), normTitle("Book E 8.11.doc"));
});

test("dedupeBooks: atı, mazmun xeshi yamasa uzın tekst bólegi birdey bolsa bir kitap qaladı (úlkeni)", async () => {
  const { dedupeBooks } = await import("../tools/build-corpus.mjs");
  const long = Array.from({ length: 300 }, (_, i) => `sóz${i % 97} awıl qala bala ${i}`).join(" ");
  const books = [
    { name: "A.docx", text: long },
    { name: "A(1).doc", text: long + " qosımsha" }, // atı birdey → úlkeni qaladı
    { name: "B.docx", text: "  Bir   eki\nush " },
    { name: "C.docx", text: "bir eki ush" }, // xesh birdey (bos orınlar normallastırılǵan)
    { name: "D.docx", text: "kirisiw sózi. " + long.slice(0, long.length - 20) }, // mazmunı A menen derlik birdey
    { name: "E.docx", text: "pútkilley basqa kitap, onda basqa sózler hám basqa gápler bar." },
  ];
  const { kept, dupes } = dedupeBooks(books);
  assert.deepEqual(kept.map((b) => b.name).sort(), ["A(1).doc", "B.docx", "E.docx"]);
  assert.deepEqual(dupes.map((d) => [d.name, d.of, d.reason]).sort(), [["A.docx", "A(1).doc", "title"], ["C.docx", "B.docx", "hash"], ["D.docx", "A(1).doc", "overlap"]].sort());
});

test("bookLatin: eski shrift variantları (ə/ǝ, ѳ, ӊ, ӱ, ӯ; latında ɪ, ģ, kirill homoglifleri) sózdi bólmeydi", () => {
  assert.equal(bookLatin("Мəмлекет, ѳзи, меӊ, кӱн, ӯақыт."), "Mámleket, ózi, meń, kún, waqıt.");
  assert.equal(bookLatin("Қǝлем ӨЗИ"), "Qálem ÓZI");
  // latın kitap: ɪ → ı, ģ → ǵ, kirill о/е/х/а/р/с → latın
  assert.equal(bookLatin("Bɪz aģash аstında otırdıq, xalıq kеldi, bir kitap okıdıq, awıl úlken hám jaqsı, olar sabaq oqıdı."), "Bız aǵash astında otırdıq, xalıq keldi, bir kitap okıdıq, awıl úlken hám jaqsı, olar sabaq oqıdı.");
});

test("misspelt: sózlikte joq, biraq diakritika/hárip variantı sózlikte bar sóz — korpusqa alınbaydı", async () => {
  const { misspelt } = await import("../tools/build-corpus.mjs");
  const dict = new Set(["joq", "jaqsı", "qanday", "kún", "dúnya", "muǵallim", "táshwish", "atırǵan", "hám"]);
  const k = (w) => dict.has(w);
  for (const w of ["jok", "jaksı", "kanday", "kun", "dunya", "muǵállim", "táshúish", "atırgan", "xám"]) assert.equal(misspelt(w, k), true, w);
  for (const w of ["joq", "beyrek", "oǵuznama", "zzzz"]) assert.equal(misspelt(w, k), false, w);
});
test("dict known(w, { corpus: false }): korpussız tekseriw", async () => {
  const { known } = await import("../skills/qaraqalpaq-tili/scripts/lib/dict.mjs");
  assert.equal(known("awıl", { corpus: false }), true);
  const rows = fs.readFileSync(new URL("../skills/qaraqalpaq-tili/data/corpus-words.txt", import.meta.url), "utf8").split(/\r?\n/).filter(Boolean).map((l) => l.split("\t")[0]);
  assert.ok(rows.some((w) => known(w) && !known(w, { corpus: false })));
});
test("misspelt: variant tek tap usınday sózlik sózi bolsa esaplanadı (túbir arqalı tanılıw jetkiliksiz)", async () => {
  const { misspelt } = await import("../tools/build-corpus.mjs");
  const prefixKnown = (w) => w.startsWith("uyı"); // «uyımızge» túbir arqalı tanıladı, biraq sózlik sózi emes
  assert.equal(misspelt("úyimizge", () => false, (w) => w === "joq"), false);
  assert.equal(misspelt("úyımızge", () => false, prefixKnown), true);
});

test("nearDict: Levenshtein 1 (almastırıw, qosıw, túsiriw) sózlik sózine", async () => {
  const { nearDict } = await import("../tools/build-corpus.mjs");
  const dict = new Set(["húkimet", "áyyemgi", "tábiyiy", "kitap"]);
  const k = (w) => dict.has(w);
  assert.equal(nearDict("húkemet", k), true); // almastırıw
  assert.equal(nearDict("áyemgi", k), true); // túsiriw
  assert.equal(nearDict("tábiyi", k), true); // túsiriw (aqırı)
  assert.equal(nearDict("kitapp", k), true); // qosıw
  assert.equal(nearDict("kitap", k), false); // ózi sózlikte — qashıqlıq 0
  assert.equal(nearDict("beyrek", k), false);
});
test("foreignish: qısqa (≤ 2) hám orısha/ózbekshe úlgiler", async () => {
  const { foreignish } = await import("../tools/build-corpus.mjs");
  for (const w of ["va", "po", "chto", "istorii", "ivanovich", "nikolaevna", "yigit", "yoqtı"]) assert.equal(foreignish(w), true, w);
  for (const w of ["awıl", "beyrek", "yaqın", "qálbim", "kelmey", "bilmey"]) assert.equal(foreignish(w), false, w);
});
