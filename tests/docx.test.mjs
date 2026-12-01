import { test } from "node:test";
import assert from "node:assert/strict";
import zlib from "node:zlib";
import { unzipEntry, parseParagraphs, docxParagraphs } from "../tools/lib/docx.mjs";
import * as lexicon from "../tools/build-lexicon.mjs";

/** Bir fayllı zip (deflate). */
function zip1(name, text) {
  const data = Buffer.from(text), comp = zlib.deflateRawSync(data), nm = Buffer.from(name);
  const local = Buffer.alloc(30); local.writeUInt32LE(0x04034b50, 0); local.writeUInt16LE(8, 8); local.writeUInt32LE(comp.length, 18); local.writeUInt32LE(data.length, 22); local.writeUInt16LE(nm.length, 26);
  const cd = Buffer.alloc(46); cd.writeUInt32LE(0x02014b50, 0); cd.writeUInt16LE(8, 10); cd.writeUInt32LE(comp.length, 20); cd.writeUInt32LE(data.length, 24); cd.writeUInt16LE(nm.length, 28);
  const eocd = Buffer.alloc(22); eocd.writeUInt32LE(0x06054b50, 0); eocd.writeUInt16LE(1, 8); eocd.writeUInt16LE(1, 10); eocd.writeUInt32LE(46 + nm.length, 12); eocd.writeUInt32LE(30 + nm.length + comp.length, 16);
  return Buffer.concat([local, nm, comp, cd, nm, eocd]);
}

test("tools/lib/docx.mjs: unzipEntry + parseParagraphs bólek modulda", () => {
  const xml = `<w:document><w:body><w:p><w:r><w:t>Ассалаўма</w:t></w:r><w:r><w:rPr><w:b/></w:rPr><w:t xml:space="preserve"> әлейкум &amp; сәлем</w:t></w:r></w:p></w:body></w:document>`;
  const ps = parseParagraphs(unzipEntry(zip1("word/document.xml", xml), "word/document.xml").toString("utf8"));
  assert.deepEqual(ps, [{ runs: [{ text: "Ассалаўма", bold: false }, { text: " әлейкум & сәлем", bold: true }] }]);
});
test("docxParagraphs: .docx buferinen paragraf tekstleri (bos paragraflar túsip qaladı)", () => {
  const xml = `<w:document><w:body><w:p><w:r><w:t>Бир</w:t></w:r><w:r><w:t>инши</w:t></w:r></w:p><w:p/><w:p><w:r><w:t>Екинши</w:t></w:r><w:r><w:tab/></w:r><w:r><w:t>қатар</w:t></w:r></w:p></w:body></w:document>`;
  assert.deepEqual(docxParagraphs(zip1("word/document.xml", xml)), ["Биринши", "Екинши қатар"]);
});
test("build-lexicon.mjs docx oqıǵıshtı tools/lib/docx.mjs'ten aladı (eki nusqa joq)", () => {
  assert.equal(lexicon.unzipEntry, unzipEntry);
  assert.equal(lexicon.parseParagraphs, parseParagraphs);
});
