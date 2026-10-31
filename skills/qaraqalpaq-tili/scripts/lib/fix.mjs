import { WORD_RE } from "./dict.mjs";
import { match } from "./interference.mjs";

const LETTERS = [
  [/ý/g, "y"], [/Ý/g, "Y"], [/ş/g, "sh"], [/Ş/g, "Sh"], [/ç/g, "ch"], [/Ç/g, "Ch"], [/ğ/g, "ǵ"], [/Ğ/g, "Ǵ"],
  [/ä/g, "á"], [/Ä/g, "Á"], [/ö/g, "ó"], [/Ö/g, "Ó"], [/ü/g, "ú"], [/Ü/g, "Ú"], [/[ňŋ]/g, "ń"], [/Ň/g, "Ń"],
];
const keepCase = (src, to) =>
  src.length > 1 && src === src.toUpperCase() ? to.toUpperCase() : src[0] !== src[0].toLowerCase() ? to[0].toUpperCase() + to.slice(1) : to;

export function fix(text) {
  // Aldın sózlerdi (túrk/ózbek hárpleri menen) tabamız, keyin qalǵan háriplerdi almastıramız.
  // Túbir qatarları (`raqobat*`) avtomat almastırılmaydı: qosımtanı mexanikalıq qosıw qáte
  // forma beredi («básekilikshı»), sonlıqtan olardı tek detect() eskertedi.
  const s = text.replace(WORD_RE, (w) => {
    const r = match(w.toLowerCase());
    if (!r || r.action !== "fix" || r.wrong.endsWith("*")) return w;
    return keepCase(w, r.right);
  });
  return LETTERS.reduce((acc, [re, to]) => acc.replace(re, to), s);
}
