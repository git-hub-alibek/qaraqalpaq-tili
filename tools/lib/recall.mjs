// Recall proxy: belgili qáte formalardıń dizimi (interference.tsv + reference/*.md) hám olardıń qanshası tabıladı.
const low = (s) => s.toLowerCase().replace(/í/g, "ı");
const TOKEN = /^[A-Za-zÀ-ɏ'’ʻ]+(?:-[A-Za-zÀ-ɏ'’ʻ]+)*$/;

/** Bir sózli qáte formalar: interference qatarları (fix hám warn, «*» túbirlersiz), md tekstlerindegi
 *  «Qáte: a, b» (sol qatardaǵı «Durıs:» formasınan tek bas hárip penen ayırılatuǵınlar alınbaydı), «a→b» (qosımta «-…» emes)
 *  hám «(x, y emes)». Kóp sózli formalar (qosıp/bólek jazıw) sóz dárejesinde tabılmaydı — alınbaydı. */
export function wrongForms(rows, mdTexts) {
  const out = new Set();
  const add = (w, right = new Set()) => {
    w = w.replace(/\([^)]*\)/g, "").trim().replace(/[.!?:;]+$/, "");
    if (w.length < 2 || !TOKEN.test(w) || right.has(low(w))) return;
    out.add(low(w));
  };
  for (const r of rows) if (!r.wrong.endsWith("*")) add(r.wrong);
  for (const text of mdTexts) {
    for (const line of text.split(/\r?\n/)) {
      const q = line.indexOf("Qáte:");
      if (q >= 0) {
        const d = line.match(/Durıs[^:]*:([^·]*)/);
        const right = new Set((d?.[1] ?? "").split(/[,;]/).map((x) => low(x.trim())));
        for (const w of line.slice(q + 5).split(/[,;·]/)) add(w.trim(), right);
      }
      for (const [, lhs] of line.matchAll(/([^\s,;:()→]+)→/g)) for (const w of lhs.split("/")) if (!w.startsWith("-")) add(w);
      for (const [, inner] of line.matchAll(/\(([^()]*?) emes\)/g)) for (const w of inner.split(",")) add(w.trim());
    }
  }
  return [...out];
}

/** list → { total, flagged, rate (%), missed } */
export function recall(list, isFlagged) {
  const missed = list.filter((w) => !isFlagged(w));
  const flagged = list.length - missed.length;
  return { total: list.length, flagged, rate: +((100 * flagged) / Math.max(list.length, 1)).toFixed(2), missed };
}
