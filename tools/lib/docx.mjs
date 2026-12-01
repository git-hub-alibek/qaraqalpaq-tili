// .docx oqıǵısh (paketsiz: zip + zlib). tools/build-lexicon.mjs hám tools/build-corpus.mjs paydalanadı.
import zlib from "node:zlib";

/* ---------------------------------------------------- zip */
/** .docx (zip) ishinen bir fayldı oqıydı: central directory → local header → inflateRaw.
 *  ZIP64 (4 GB-tan úlken / 65535-ten kóp fayl) qollanbaydı hám CRC-32 tekserilmeydi — sózlik .docx faylları ushın jetkilikli. */
export function unzipEntry(buf, name) {
  let eocd = -1;
  for (let i = buf.length - 22; i >= Math.max(0, buf.length - 22 - 0xffff); i--) if (buf.readUInt32LE(i) === 0x06054b50) { eocd = i; break; }
  if (eocd < 0) throw new Error("zip: end of central directory tabılmadı");
  const count = buf.readUInt16LE(eocd + 10);
  let p = buf.readUInt32LE(eocd + 16);
  for (let n = 0; n < count; n++) {
    if (buf.readUInt32LE(p) !== 0x02014b50) throw new Error("zip: central directory buzılǵan");
    const method = buf.readUInt16LE(p + 10), size = buf.readUInt32LE(p + 20);
    const nameLen = buf.readUInt16LE(p + 28), extraLen = buf.readUInt16LE(p + 30), commentLen = buf.readUInt16LE(p + 32);
    const local = buf.readUInt32LE(p + 42);
    const entry = buf.toString("utf8", p + 46, p + 46 + nameLen);
    p += 46 + nameLen + extraLen + commentLen;
    if (entry !== name) continue;
    const start = local + 30 + buf.readUInt16LE(local + 26) + buf.readUInt16LE(local + 28);
    const data = buf.subarray(start, start + size);
    if (method === 0) return data;
    if (method === 8) return zlib.inflateRawSync(data);
    throw new Error(`zip: qısıw usılı ${method} qollanbaydı`);
  }
  throw new Error(`zip: ${name} joq`);
}

/* ---------------------------------------------------- document.xml */
const ENT = { amp: "&", lt: "<", gt: ">", quot: '"', apos: "'" };
const unescape = (s) => s.replace(/&(#x[0-9a-f]+|#\d+|\w+);/gi, (m, e) =>
  e[0] === "#" ? String.fromCodePoint(e[1] === "x" || e[1] === "X" ? parseInt(e.slice(2), 16) : +e.slice(1)) : ENT[e] ?? m);

/** document.xml → paragraflar: [{ runs: [{ text, bold }] }]. Bold: run rPr ishindegi <w:b/> (w:val="0/false/off" emes). */
export function parseParagraphs(xml) {
  const out = [];
  for (const [, inner] of xml.matchAll(/<w:p(?:\s[^>]*)?>([\s\S]*?)<\/w:p>/g)) {
    const runs = [];
    for (const [, r] of inner.matchAll(/<w:r(?:\s[^>]*)?>([\s\S]*?)<\/w:r>/g)) {
      const rPr = r.match(/<w:rPr>([\s\S]*?)<\/w:rPr>/)?.[1] ?? "";
      const b = rPr.match(/<w:b(?:\s+w:val="([^"]*)")?\s*\/>/);
      const bold = !!b && !/^(0|false|off)$/i.test(b[1] ?? "");
      let text = "";
      for (const [, tag, t] of r.matchAll(/<w:(t|tab|br|cr)(?:\s[^>]*)?(?:\/>|>([\s\S]*?)<\/w:t>)/g)) text += tag === "t" ? unescape(t ?? "") : " ";
      if (text) runs.push({ text, bold });
    }
    out.push({ runs });
  }
  return out;
}

/** .docx buferi → bos emes paragraf tekstleri (run'lar qosıladı, tab/br — bos orın). */
export function docxParagraphs(buf) {
  return parseParagraphs(unzipEntry(buf, "word/document.xml").toString("utf8"))
    .map((p) => p.runs.map((r) => r.text).join("").replace(/\s+/g, " ").trim())
    .filter(Boolean);
}
