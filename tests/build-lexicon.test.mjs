import { test } from "node:test";
import assert from "node:assert/strict";
import zlib from "node:zlib";
import { parseParagraphs, splitArticle, lexiconLine, unzipEntry, dictionaryRange } from "../tools/build-lexicon.mjs";

const r = (t, b) => `<w:r><w:rPr><w:rFonts w:ascii="Times"/>${b ? "<w:b/><w:bCs/>" : ""}<w:sz w:val="20"/></w:rPr><w:t xml:space="preserve">${t}</w:t></w:r>`;
const XML = `<?xml version="1.0"?><w:document><w:body>`
  + `<w:p><w:pPr><w:rPr><w:b/></w:rPr></w:pPr>${r("АБАДАН", true)}${r(" ", true)}${r("кел. Жеткиликли, мол, көп. Дүнья &amp; тыныш (И.Юсупов).", false)}</w:p>`
  + `<w:p w:rsidR="1">${r("АТ", true)}${r(" I", true)}${r(" ат. Үй ҳайўаны.", false)}</w:p>`
  + `<w:p>${r("АБАТ", true)}${r(" қ. абадан.", false)}</w:p>`
  + `<w:p>${r("Мысаллар", false)}<w:r><w:rPr><w:b w:val="0"/></w:rPr><w:t>ҚАЛЫҢ</w:t><w:tab/><w:t>сөз</w:t></w:r></w:p>`
  + `<w:p>${r("ШӘРТЛИ ҚЫСҚАРТЫЎЛАР", true)}</w:p>`
  + `</w:body></w:document>`;

test("parseParagraphs: run'lar, bold, entity, tab", () => {
  const ps = parseParagraphs(XML);
  assert.equal(ps.length, 5);
  assert.deepEqual(ps[0].runs.map((x) => x.bold), [true, true, false]);
  assert.equal(ps[0].runs[2].text, "кел. Жеткиликли, мол, көп. Дүнья & тыныш (И.Юсупов).");
  assert.deepEqual(ps[3].runs, [{ text: "Мысаллар", bold: false }, { text: "ҚАЛЫҢ сөз", bold: false }]);
});
test("splitArticle: bas sóz, rim sanı, maqala emes paragraflar", () => {
  const ps = parseParagraphs(XML);
  assert.deepEqual(splitArticle(ps[0]), { head: "АБАДАН", heads: ["АБАДАН"], roman: "", body: "кел. Жеткиликли, мол, көп. Дүнья & тыныш (И.Юсупов)." });
  assert.deepEqual(splitArticle(ps[1]), { head: "АТ", heads: ["АТ"], roman: "I", body: "ат. Үй ҳайўаны." });
  assert.equal(splitArticle(ps[3]), null); // bold emes
  assert.equal(splitArticle(ps[4]), null); // túsindirme joq
});
test("lexiconLine: qısqartpa latınǵa + birinshi gáp; «қ.» → q.", () => {
  assert.equal(lexiconLine("abadan", "кел. Жеткиликли, мол, көп. Дүнья тыныш."), "abadan\tkel. jetkilikli mol kóp");
  assert.equal(lexiconLine("abat", "қ. абадан."), "abat\tq. abadan");
  assert.equal(lexiconLine("uya", "ат. Қуслардың уясы."), "uya\tat. quslardıń uyası"); // modern: у → u
});
test("unzipEntry: deflate hám stored", () => {
  const data = Buffer.from("<w:document/>");
  const comp = zlib.deflateRawSync(data);
  const name = Buffer.from("word/document.xml");
  const local = Buffer.alloc(30); local.writeUInt32LE(0x04034b50, 0); local.writeUInt16LE(8, 8); local.writeUInt32LE(comp.length, 18); local.writeUInt32LE(data.length, 22); local.writeUInt16LE(name.length, 26);
  const cd = Buffer.alloc(46); cd.writeUInt32LE(0x02014b50, 0); cd.writeUInt16LE(8, 10); cd.writeUInt32LE(comp.length, 20); cd.writeUInt32LE(data.length, 24); cd.writeUInt16LE(name.length, 28); cd.writeUInt32LE(0, 42);
  const cdOff = 30 + name.length + comp.length;
  const eocd = Buffer.alloc(22); eocd.writeUInt32LE(0x06054b50, 0); eocd.writeUInt16LE(1, 8); eocd.writeUInt16LE(1, 10); eocd.writeUInt32LE(46 + name.length, 12); eocd.writeUInt32LE(cdOff, 16);
  const zip = Buffer.concat([local, name, comp, cd, name, eocd]);
  assert.equal(unzipEntry(zip, "word/document.xml").toString(), "<w:document/>");
  assert.throws(() => unzipEntry(zip, "nope.xml"));
});

const P = (...runs) => ({ runs: runs.map(([text, bold]) => ({ text, bold: !!bold })) });
test("splitArticle: bold ishindegi nomer/rim sanı/variantlar; frazeologizm bas sóz emes", () => {
  assert.deepEqual(splitArticle(P(["А.", 1], [" ", 1], ["1.", 1], [" Қарақалпақ әлипбесиниң биринши ҳәриби."])),
    { head: "А", heads: ["А"], roman: "", body: "1. Қарақалпақ әлипбесиниң биринши ҳәриби." });
  assert.deepEqual(splitArticle(P(["АҒЫЛЫЎ. I", 1], [" ф. 1. Изи үзилмеў."])), { head: "АҒЫЛЫЎ", heads: ["АҒЫЛЫЎ"], roman: "I", body: "ф. 1. Изи үзилмеў." });
  assert.deepEqual(splitArticle(P(["АКУШЕР/АКУШЕРКА", 1], [" ат. Медициналық жәрдем."])).heads, ["АКУШЕР", "АКУШЕРКА"]);
  assert.deepEqual(splitArticle(P(["АБАТ ", 1], ["кел. Баршылық."])).body, "кел. Баршылық.");
  assert.equal(splitArticle(P(["А", 1], [" ", 1], ["дегенде", 1], [". Дәслеп, әўел."])), null);
  assert.equal(splitArticle(P(["А,", 1], [" Қудай", 1], [". Аллаға сыйыныў."])), null);
});
test("dictionaryRange: bir háripli bólim basınan «МАЗМУНЫ» ǵa shekem", () => {
  const ps = [P(["Алғы сөз"]), P(["Ъ"]), P(["Сөзликте"]), P(["А"]), P([""]), P(["АБАДАН", 1], [" кел. Мол."]), P(["Ә"]), P(["ӘБЕС", 1], [" кел. Пайдасыз."]), P(["М", 1], [" А 3 М У Н Ы"]), P(["Алғы сөз 3"])];
  assert.deepEqual(dictionaryRange(ps), [3, 8]);
});
test("splitArticle: Word nusqasındaǵı bold variantlar", () => {
  const H = (...runs) => { const a = splitArticle(P(...runs)); return a && { heads: a.heads, roman: a.roman, body: a.body }; };
  assert.deepEqual(H(["АЛМА I ат.", 1], [" Мийўе."]), { heads: ["АЛМА"], roman: "I", body: "ат. Мийўе." });
  assert.deepEqual(H(["БАГАЖНИК ат.", 1], [" (русша) Жүк орны."]), { heads: ["БАГАЖНИК"], roman: "", body: "ат. (русша) Жүк орны." });
  assert.deepEqual(H(["ГҮЙ II:", 1], [" гүй-гүй."]), { heads: ["ГҮЙ"], roman: "II", body: "гүй-гүй." });
  assert.deepEqual(H(["АПОРТ(ЛАР)", 1], [" (лат.) Алма сорты."]).heads, ["АПОРТ", "АПОРТЛАР"]);
  assert.deepEqual(H(["АХИЛЛ (АХИЛЛЕС)", 1], [" Әййемги батыр."]).heads, ["АХИЛЛ", "АХИЛЛЕС"]);
  assert.deepEqual(H(["ӘГАР, ӘГӘРКИ", 1], [" қ. Егер."]).heads, ["ӘГАР", "ӘГӘРКИ"]);
  assert.deepEqual(H(["ҒАЎ / ҒАЎАЛ", 1], [" ат. Шаў."]).heads, ["ҒАЎ", "ҒАЎАЛ"]);
  assert.deepEqual(H(["ЕГЕ//ЕГЭ", 1], [" – бир сөз."]).heads, ["ЕГЕ", "ЕГЭ"]);
  assert.deepEqual(H(["АҚ БИЙДАЙ", 1], [" ат. Бийдай сорты."]).heads, ["АҚ БИЙДАЙ"]);
  assert.equal(H(["ВАКУУМ – АППАРАТ", 1], [" ат. x."]), null);
});
test("lexiconLine: quramalı qısqartpalar («ел.с.», «диал. с.»)", () => {
  assert.equal(lexiconLine("ǵaw", "ел.с. Көп сөйлесиў, әңгиме."), "ǵaw	el.s. kóp sóylesiw áńgime");
  assert.equal(lexiconLine("x", "ат. мед. Ағзаның аўырыўы."), "x	at. med. aǵzanıń awırıwı");
});
test("lexiconLine: etimologiya qawsı hám taraw belgisi túsindirmege kirmeydi", () => {
  assert.equal(lexiconLine("albom", "(фр album...лат. albus-ақ) 1. Сүўрет салынатуғын дәптер."), "albom\tsúwret salınatuǵın dápter");
  assert.equal(lexiconLine("kompressor", "ат. 1. техн. Газларды қысатуғын машина."), "kompressor\tat. gazlardı qısatuǵın mashina");
});
test("splitMerged: bir paragrafqa qosılıp ketken maqalalar bólinedi", async () => {
  const { splitMerged } = await import("../tools/build-lexicon.mjs");
  const p = P(["БЕККЕМ", 1], [" кел. Қатты, берк. Келди (К.Смамутов). "], ["СУЛЫЎ", 1], [" кел. Сүйкимли. ◊ "], ["Қойдай шуўлаў", 1], [" – шуўлаў. "], ["ТАЗА", 1], [" "], ["КЕЛ", 1], [" ат. Таза."]);
  const parts = splitMerged(p).map((x) => splitArticle(x));
  assert.deepEqual(parts.map((a) => a?.head), ["БЕККЕМ", "СУЛЫЎ", "ТАЗА КЕЛ"]);
  assert.equal(parts[1].body, "кел. Сүйкимли. ◊ Қойдай шуўлаў – шуўлаў.");
  // gáp ortasındaǵı bold úlken sóz (gáp tawsılmaǵan) bólinbeydi
  assert.equal(splitMerged(P(["АТ", 1], [" ат. Үй "], ["ҲАЙЎАНЫ", 1], [" болып."])).length, 1);
});
test("restoreHeads: eski OCR bas sózi durıs tekstte ushırasa ǵana qaytadı (x→h da tekseriledi)", async () => {
  const { restoreHeads } = await import("../tools/build-lexicon.mjs");
  const corpus = new Set(["hár", "mazmun", "jurnal", "abadan", "kar", "epigraftı"]);
  const added = restoreHeads(["xár", "mazmun", "jurnal", "aea-ini", "abadan", "kar", "epig"], corpus, new Set(["abadan"]), new Map([["hár", 1397]]));
  // «kar» (3 hárip) — OCR qoqısı bolıwı múmkin, alınbaydı; «epig» — tek qosımtalı formada
  assert.deepEqual(added, ["hár", "mazmun", "jurnal"]);
});
test("lexiconLine: úlken háripli («Р.») hám noqatsız («ф 1.») qısqartpa", () => {
  assert.equal(lexiconLine("tiriley", "Р. Тири түринде, тири ҳалында."), "tiriley\tr. tiri túrinde tiri halında");
  assert.equal(lexiconLine("alıslatıw", "ф 1. Узақлатыў, қашықлатыў. 2. Айырыў."), "alıslatıw\tf. uzaqlatıw qashıqlatıw");
});
test("lexiconLine: bir sózli úlken háripli túsindirme qısqartpa emes", () => {
  assert.equal(lexiconLine("turniri", "Жарыс."), "turniri\tjarıs");
  assert.equal(lexiconLine("axmaq", "сөйл. қ. Ақмақ."), "axmaq\tsóyl. q. aqmaq");
});
