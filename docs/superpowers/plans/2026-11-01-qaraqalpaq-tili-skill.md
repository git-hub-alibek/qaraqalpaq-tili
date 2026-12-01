# Qaraqalpaq tili skill — iske asırıw jobası

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Claude, Codex, Antigravity hám Copilot ushın qaraqalpaq tili skill-repo: qaǵıydalar, latın/kirill tekseriw skripti, basqa túrkiy tillerdiń aralasıwın tabıw, testler hám avtomat adapterler.

**Architecture:** Tiykarǵı bilim `skills/qaraqalpaq-tili/` ishinde (SKILL.md + reference/ + data/ + scripts/). `scripts/check.mjs` — CLI; logika `scripts/lib/` ishindegi kishi modullerde. `tools/build.mjs` reference fayllarındaǵı `<!-- core -->` bóleklerinen `AGENTS.md` hám `.github/copilot-instructions.md` jasaydı. Testler `node:test` penen, sapa esabatı `tests/run.mjs`.

**Tech Stack:** Node.js 18+ (ES modules, paketsiz), `node:test`, GitHub Actions. Jergilikli tekst alıw: `pdftotext` (mingw64), Python `pypdf`.

**Spec:** `docs/superpowers/specs/2026-11-01-qaraqalpaq-tili-skill-design.md`

## Global Constraints

- Node 18+; hesh qanday npm paketi (dependencies bos).
- Álipbe: latın 2016 — `a á b d e f g ǵ h x ı i j k q l m n ń o ó p r s t u ú v w y z sh ch c`.
- Kirillde «w» bárqulla «ў» («аўыл», «жуўап»); eski «у» jazıwı oqıwda qabıl etiledi.
- Kitaplardıń tolıq teksti repoǵa túspeydi; `.data/` hám `*.pdf` `.gitignore`'da.
- Hár qaǵıydanıń ID'i (`Q-NN-NNN`) hám `Derek:` qatarı boladı (kitap, bet).
- `AGENTS.md` hám `.github/copilot-instructions.md` qolda ózgertilmeydi — tek `tools/build.mjs`.
- Paydalanıwshıǵa kórinetuǵın tekstler (README, CLI shıǵıwı) qaraqalpaqsha; texnikalıq terminler inglisshe.
- Til kodları ISO 639-3: `kaz` qazaq, `kir` qırǵız, `uzb` ózbek, `tur` túrk.
- GitHub'qa push — tek iyesi repo atı hám account'tı tastıyıqlaǵannan keyin.

---

## Fayl dúzilisi

| fayl | juwapkerligi |
|---|---|
| `package.json` | `type: module`, `test`, `build`, `eval` scriptleri |
| `skills/qaraqalpaq-tili/scripts/lib/translit.mjs` | `toLatin`, `toKirill`, `isKirill` |
| `skills/qaraqalpaq-tili/scripts/lib/interference.mjs` | `loadInterference`, `detect` |
| `skills/qaraqalpaq-tili/scripts/lib/fix.mjs` | `fix` (háripler + `action=fix` qatarları) |
| `skills/qaraqalpaq-tili/scripts/lib/dict.mjs` | `known`, `unknown`, `suggest`, `article` |
| `skills/qaraqalpaq-tili/scripts/check.mjs` | CLI, `checkText` |
| `skills/qaraqalpaq-tili/data/interference.tsv` | `qate⇥til⇥durıs⇥action⇥izoh` |
| `skills/qaraqalpaq-tili/reference/01…07-*.md` | qaǵıydalar |
| `tests/*.test.mjs` | unit testler |
| `tests/cases.jsonl`, `tests/run.mjs` | sapa esabatı (procent, tilge bólip) |
| `tools/ingest.mjs` | PDF → `.data/books/<at>.txt` (bet belgisi menen) |
| `tools/build.mjs` | adapterler + qaǵıyda formatın tekseriw (`--check`) |

---

### Task 1: Repo tiykarı hám bar skilldi kóshiriw

**Files:**
- Create: `package.json`, `skills/qaraqalpaq-tili/data/{heads,words,lexicon}.txt` (zip'ten), `skills/qaraqalpaq-tili/scripts/lib/dict.mjs`, `tests/dict.test.mjs`
- Modify: `.gitignore`

**Interfaces:**
- Produces: `known(word: string): boolean`, `unknown(text: string): string[]`, `suggest(word: string): string[]`, `article(word: string): string` — `dict.mjs`'ten.

- [ ] **Step 1: Data fayllardı kóshiriw (tomlar kóshirilmeydi)**

```bash
cd /d/Programms/qaraqalpaq-tili
mkdir -p skills/qaraqalpaq-tili/data skills/qaraqalpaq-tili/scripts/lib tests tools .data
unzip -j -o "<kitaplar papkası>/<karakalpak-imla arxivi>.zip" 'karakalpak-imla/data/heads.txt' 'karakalpak-imla/data/words.txt' 'karakalpak-imla/data/lexicon.txt' -d skills/qaraqalpaq-tili/data
unzip -o "<kitaplar papkası>/<karakalpak-imla arxivi>.zip" 'karakalpak-imla/data/tomlar/*' -d .data
printf ".data/\nnode_modules/\n*.pdf\n" > .gitignore
```

- [ ] **Step 2: `package.json`**

```json
{
  "name": "qaraqalpaq-tili",
  "version": "0.1.0",
  "description": "Qaraqalpaq tili skill: imla, grammatika, latın/kirill, basqa túrkiy tillerdi aralastırmaw",
  "type": "module",
  "license": "MIT",
  "engines": { "node": ">=18" },
  "scripts": {
    "test": "node --test tests/",
    "build": "node tools/build.mjs",
    "eval": "node tests/run.mjs"
  }
}
```

- [ ] **Step 3: Failing test `tests/dict.test.mjs`**

```js
import { test } from "node:test";
import assert from "node:assert/strict";
import { known, unknown, suggest } from "../skills/qaraqalpaq-tili/scripts/lib/dict.mjs";

test("sózliktegi sóz tanıladı", () => {
  assert.equal(known("abadan"), true);
  assert.equal(known("biypul"), true);
});
test("qosımtalı forma túbiri arqalı tanıladı", () => {
  assert.equal(known("abadanlıqtı"), true);
});
test("joq sóz unknown dizimine túsedi", () => {
  assert.deepEqual(unknown("abadan zzzqwert"), ["zzzqwert"]);
});
test("suggest jaqın bas sózdi beredi", () => {
  assert.ok(suggest("abadanlıq").includes("abadanlıq") || suggest("abadanlıq").length > 0);
});
```

- [ ] **Step 4: Run** `npm test` — FAIL (`dict.mjs` joq).

- [ ] **Step 5: `dict.mjs` — bar check.mjs'tiń sózlik bólegin kóshiriw**

`"<kitaplar papkası>/<karakalpak-imla arxivi>.zip"` ishindegi `scripts/check.mjs`'ten `load`, `ALLOW`, `known`, `unknown`, `dist`, `suggest`, `article` funkciyaların ózgerissiz kóshir, tek tómendegilerdi ózgert:

```js
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const SKILL = path.join(path.dirname(fileURLToPath(import.meta.url)), "..", "..");
const DATA = path.join(SKILL, "data");
// Tomlardıń tolıq teksti repoda joq; bar bolsa (jergilikli) article() onı da paydalanadı.
const TOMLAR = process.env.KK_TOMLAR || path.join(SKILL, "..", "..", ".data", "karakalpak-imla", "data", "tomlar");
export const WORD_RE = /[A-Za-zÁáǴǵÍıŃńÓóÚúÝýŞşÇçĞğÄäÖöÜüŇň'’-]+/g;
```

`article()` ishinde `path.join(DATA, "tomlar")` ornına `TOMLAR` paydalan hám `if (fs.existsSync(TOMLAR))` menen orap qoy. `known, unknown, suggest, article` export et.

- [ ] **Step 6: Run** `npm test` — PASS.

- [ ] **Step 7: Commit**

```bash
git add -A && git commit -m "feat: sózlik moduli hám data (bas sózler, sóz formaları)"
```

---

### Task 2: Latın ↔ kirill ótkeriw

**Files:**
- Create: `skills/qaraqalpaq-tili/scripts/lib/translit.mjs`, `tests/translit.test.mjs`

**Interfaces:**
- Produces: `toLatin(text: string): string`, `toKirill(text: string): string`, `isKirill(text: string): boolean`.

- [ ] **Step 1: Failing test**

```js
import { test } from "node:test";
import assert from "node:assert/strict";
import { toLatin, toKirill, isKirill } from "../skills/qaraqalpaq-tili/scripts/lib/translit.mjs";

test("latın → kirill, w = ў", () => {
  assert.equal(toKirill("awıl"), "аўыл");
  assert.equal(toKirill("juwap"), "жуўап");
  assert.equal(toKirill("Qaraqalpaqstan"), "Қарақалпақстан");
  assert.equal(toKirill("shańaraq hám ǵárezsizlik"), "шаңарақ ҳәм ғәрезсизлик");
  assert.equal(toKirill("ayaq, yupqa, ushın, chempion"), "аяқ, юпқа, ушын, чемпион");
  assert.equal(toKirill("ÚY"), "ҮЙ");
  assert.equal(toKirill("Shımbay"), "Шымбай");
});
test("sóz basındaǵı e: ádette е, sózlik dizimindegi sózlerde э", () => {
  assert.equal(toKirill("eki"), "еки");
  assert.equal(toKirill("ekonomika"), "экономика");
});
test("kirill → latın: ў hám eski у", () => {
  assert.equal(toLatin("аўыл"), "awıl");
  assert.equal(toLatin("ауыл"), "awıl");      // eski jazıw, tekstte ў joq
  assert.equal(toLatin("аўыл ҳәм аудит"), "awıl hám audit"); // ў bar → у bárqulla u
});
test("latın → kirill → latın ózgerissiz", () => {
  const s = "Búgin azanda awılǵa bardıq, juwap kútip atırmız. Ekonomika hám xızmet.";
  assert.equal(toLatin(toKirill(s)), s);
});
test("isKirill", () => {
  assert.equal(isKirill("Бүгин"), true);
  assert.equal(isKirill("Búgin"), false);
});
```

- [ ] **Step 2: Run** `node --test tests/translit.test.mjs` — FAIL.

- [ ] **Step 3: Implementation**

```js
const K2L = {
  а: "a", ә: "á", б: "b", в: "v", г: "g", ғ: "ǵ", д: "d", е: "e", ё: "yo", ж: "j", з: "z", и: "i", й: "y",
  к: "k", қ: "q", л: "l", м: "m", н: "n", ң: "ń", о: "o", ө: "ó", п: "p", р: "r", с: "s", т: "t", ү: "ú",
  ў: "w", ф: "f", х: "x", ҳ: "h", һ: "h", ц: "c", ч: "ch", ш: "sh", щ: "sh", ъ: "", ы: "ı", ь: "", э: "e",
  ю: "yu", я: "ya", і: "i", ұ: "u",
};
const L2K = {
  a: "а", á: "ә", b: "б", d: "д", e: "е", f: "ф", g: "г", ǵ: "ғ", h: "ҳ", x: "х", ı: "ы", i: "и", j: "ж",
  k: "к", q: "қ", l: "л", m: "м", n: "н", ń: "ң", o: "о", ó: "ө", p: "п", r: "р", s: "с", t: "т", u: "у",
  ú: "ү", v: "в", w: "ў", y: "й", z: "з", c: "ц",
};
const DIGRAPH = { sh: "ш", ch: "ч", ya: "я", yu: "ю", yo: "ё" };
// Sóz basında «э» jazılatuǵın kirme sózler (túbirler).
const E_ROOTS = ["ekonom", "energ", "ekran", "element", "elektr", "effekt", "eksport", "ekspert", "etap", "ekolog", "emocia", "emociya", "era", "etika", "evolyuc", "ekskursiya", "ekzamen", "efir"];
const KIR = /[А-ЯЁӘҒҚҢӨҮЎҲҺІҰа-яёәғқңөүўҳһіұ]/;
const VOWEL_L = /[aáeiıoóuú]$/;
const VOWEL_K = /[аәеёиоөуүыэюяіұ]/;

export const isKirill = (t) => KIR.test(t);

function caseLike(src, out) {
  if (src.length > 1 && src === src.toUpperCase() && src !== src.toLowerCase()) return out.toUpperCase();
  if (src[0] !== src[0].toLowerCase()) return out.charAt(0).toUpperCase() + out.slice(1);
  return out;
}

export function toLatin(text) {
  const modern = text.includes("ў") || text.includes("Ў");
  return text.replace(/[А-ЯЁӘҒҚҢӨҮЎҲҺІҰа-яёәғқңөүўҳһіұ]+/g, (word) => {
    const w = word.toLowerCase();
    let out = "";
    for (let i = 0; i < w.length; i++) {
      const c = w[i];
      if (c === "у" && !modern) out += VOWEL_L.test(out) || (out === "" && VOWEL_K.test(w[i + 1] ?? "")) ? "w" : "u";
      else out += K2L[c] ?? c;
    }
    return caseLike(word, out);
  });
}

export function toKirill(text) {
  return text.replace(/[A-Za-zÁáǴǵÍıŃńÓóÚúİ]+/g, (word) => {
    const w = word.toLowerCase();
    let out = "";
    for (let i = 0; i < w.length; i++) {
      const two = w.slice(i, i + 2);
      if (DIGRAPH[two]) { out += DIGRAPH[two]; i++; continue; }
      if (i === 0 && w[0] === "e" && E_ROOTS.some((r) => w.startsWith(r))) { out += "э"; continue; }
      out += L2K[w[i]] ?? w[i];
    }
    return caseLike(word, out);
  });
}
```

Eskertiw: `toLatin("Шымбай")` → `"Shımbay"` (caseLike birinshi háripti úlken etedi). `ÚY` → `ҮЙ` (hámmesi úlken). `"э"` → `"e"`, sonlıqtan round-trip saqlanadı.

- [ ] **Step 4: Run** `node --test tests/translit.test.mjs` — PASS. Ótpese, tek implementation'dı dúzet, testti emes.

- [ ] **Step 5: Commit** — `git add -A && git commit -m "feat: latın ↔ kirill ótkeriw (w = ў)"`

---

### Task 3: Basqa túrkiy tillerdiń aralasıwın tabıw

**Files:**
- Create: `skills/qaraqalpaq-tili/data/interference.tsv`, `skills/qaraqalpaq-tili/scripts/lib/interference.mjs`, `skills/qaraqalpaq-tili/scripts/lib/fix.mjs`, `tests/interference.test.mjs`

**Interfaces:**
- Consumes: `WORD_RE` (dict.mjs).
- Produces: `loadInterference(): Row[]` (`Row = {wrong, lang, right, action: "fix"|"warn", note}`), `detect(text): Hit[]` (`Hit = {word, lang, right, action, note}`), `fix(text): string`, `FOREIGN_LETTERS: RegExp`.

- [ ] **Step 1: `interference.tsv` (bas nusqa)**

Format: `qate⇥til⇥durıs⇥action⇥izoh`. `#` penen baslanǵan qatar — komment. `fix` — avtomat almastırıladı; `warn` — tek eskertiw (sóz qaraqalpaqsha da bar, biraq iyesi basqa sózdi qálegen yamasa mánisine baylanıslı). `*` menen tamamlanǵan qate — túbir (qosımtalar menen birge tabıladı).

```tsv
# qate	til	durıs	action	izoh
úshin	kaz	ushın	fix
nemese	kaz	yamasa	fix
qazir	kaz	házir	fix
qate	kaz	qáte	fix
kób	kaz	kóp	fix
dúken	kaz	dúkan	fix
qızmet	kaz	xızmet	fix
tegin	kaz	biypul	fix
surap	kaz	sorap	fix
taratıw	kaz	tarqatıw	fix
kezdesiw	kaz	ushırasıw	fix
jaylı	kaz	haqqında	fix
osı	kaz	usı	fix
dúysembi	kaz	dúyshembi	fix
seysenbi	kaz	siyshembi	fix
sársenbi	kaz	sárshembi	fix
beysenbi	kaz	piyshembi	fix
jeksenbi	kaz	ekshembi	fix
senbi	kaz	shembi	fix
russha	kaz	orısha	fix
lekin	kaz	biraq	warn	sózlikte bar, biraq iyesi «biraq» dı qáleydi
ertalab	uzb	azanda	fix
ertalap	uzb	azanda	fix
ertalabki	uzb	azanǵı	fix
uchun	uzb	ushın	fix
bilan	uzb	menen	fix
yaxshi	uzb	jaqsı	fix
kerak	uzb	kerek	fix
faol	uzb	aktiv	fix
faollik	uzb	aktivlik	fix
raqobat*	uzb	básekilik	fix
narx	uzb	baha	fix
xato	uzb	qáte	fix
eslatma	uzb	eske salıw	fix
eslatpa	uzb	eske salıw	fix
için	tur	ushın	fix
değil	tur	emes	fix
şimdi	tur	házir	fix
bugün	tur	búgin	fix
teşekkür*	tur	raxmet	fix
evet	tur	awa	fix
nasıl	tur	qalay	fix
üchün	kir	ushın	fix
bügün	kir	búgin	fix
jakshı	kir	jaqsı	fix
kandai	kir	qanday	fix
bugin	kaz	búgin	fix
```

(Kirill tekst aldın latınǵa ótkeriledi, sonlıqtan «үчүн» → «úchún» bolıp keledi; buǵan da qatar qos: `úchún	kir	ushın	fix`, `búgún	kir	búgin	fix`, `jaqshı	kir	jaqsı	fix`.)

Iyesi bul kesteni kórip shıǵadı (Task 9). Kesteni toltırıw Task 6'da dawam etedi.

- [ ] **Step 2: Failing test**

```js
import { test } from "node:test";
import assert from "node:assert/strict";
import { detect } from "../skills/qaraqalpaq-tili/scripts/lib/interference.mjs";
import { fix } from "../skills/qaraqalpaq-tili/scripts/lib/fix.mjs";

test("qazaqsha sóz tabıladı hám tili kórsetiledi", () => {
  const h = detect("Bul úshin kerek");
  assert.equal(h.length, 1);
  assert.deepEqual([h[0].word, h[0].lang, h[0].right], ["úshin", "kaz", "ushın"]);
});
test("túbir qatarı qosımtalı formanı tabadı", () => {
  assert.equal(detect("raqobatshılar kóp")[0].lang, "uzb");
});
test("túrk hárpleri bar sóz tabıladı", () => {
  assert.ok(detect("teşekkürler").length >= 1);
});
test("fix: fix-qatarlar almastırıladı, warn-qatarlar qaladı, hárip úlkenligi saqlanadı", () => {
  assert.equal(fix("Úshin bul qate, lekin"), "Ushın bul qáte, lekin");
});
test("fix: basqa álipbe háripleri", () => {
  assert.equal(fix("qoýma şeker"), "qoyma sheker");
});
```

- [ ] **Step 3: Run** `node --test tests/interference.test.mjs` — FAIL.

- [ ] **Step 4: `interference.mjs`**

```js
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { WORD_RE } from "./dict.mjs";

const FILE = path.join(path.dirname(fileURLToPath(import.meta.url)), "..", "..", "data", "interference.tsv");
export const FOREIGN_LETTERS = /[ýşçğäöüňŋ]|o'|g'|o‘|g‘/i;
let rows;
export function loadInterference() {
  if (rows) return rows;
  rows = fs.readFileSync(FILE, "utf8").split(/\r?\n/)
    .filter((l) => l && !l.startsWith("#"))
    .map((l) => { const [wrong, lang, right, action = "fix", note = ""] = l.split("\t"); return { wrong, lang, right, action, note }; });
  return rows;
}
function match(low) {
  for (const r of loadInterference()) {
    if (r.wrong.endsWith("*") ? low.startsWith(r.wrong.slice(0, -1)) : low === r.wrong) return r;
  }
  return null;
}
export function detect(text) {
  const out = [];
  for (const [raw] of text.matchAll(WORD_RE)) {
    const low = raw.toLowerCase();
    const r = match(low);
    if (r) out.push({ word: low, lang: r.lang, right: r.right, action: r.action, note: r.note });
    else if (FOREIGN_LETTERS.test(low)) out.push({ word: low, lang: "?", right: "", action: "warn", note: "qaraqalpaq álipbesinde joq hárip" });
  }
  return out;
}
export { match };
```

- [ ] **Step 5: `fix.mjs`**

```js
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
```

Testke qos:

```js
test("fix: túbir qatarı avtomat almastırılmaydı", () => {
  assert.equal(fix("raqobatshılar"), "raqobatshılar");
});
```

- [ ] **Step 6: Run** `npm test` — PASS.

- [ ] **Step 7: Commit** — `git add -A && git commit -m "feat: qazaq/qırǵız/ózbek/túrk aralasıwın tabıw hám dúzetiw"`

---

### Task 4: `check.mjs` CLI (latın hám kirill)

**Files:**
- Create: `skills/qaraqalpaq-tili/scripts/check.mjs`, `tests/check.test.mjs`

**Interfaces:**
- Consumes: `toLatin, toKirill, isKirill`, `fix`, `detect`, `unknown, suggest, article`.
- Produces: `checkText(text: string): { script: "latin"|"kirill", fixed: string, hits: Hit[], unknown: {word, suggest: string[]}[] }`. CLI: `check.mjs "tekst"`, `-f fayl`, stdin, `--soz <sóz>`, `--to-kirill`, `--to-latin`, `--json`.

- [ ] **Step 1: Failing test**

```js
import { test } from "node:test";
import assert from "node:assert/strict";
import { execFileSync } from "node:child_process";
import { checkText } from "../skills/qaraqalpaq-tili/scripts/check.mjs";

const CLI = "skills/qaraqalpaq-tili/scripts/check.mjs";
test("latın tekst", () => {
  const r = checkText("Bul úshin kerek");
  assert.equal(r.script, "latin");
  assert.equal(r.fixed, "Bul ushın kerek");
  assert.equal(r.hits[0].lang, "kaz");
});
test("kirill tekst kirillde qaytadı", () => {
  const r = checkText("Бул үшин керек");
  assert.equal(r.script, "kirill");
  assert.equal(r.fixed, "Бул ушын керек");
});
test("CLI --to-kirill hám --json", () => {
  assert.equal(execFileSync("node", [CLI, "--to-kirill", "awıl"], { encoding: "utf8" }).trim(), "аўыл");
  const j = JSON.parse(execFileSync("node", [CLI, "--json", "Bul úshin"], { encoding: "utf8" }));
  assert.equal(j.fixed, "Bul ushın");
});
```

- [ ] **Step 2: Run** — FAIL.

- [ ] **Step 3: Implementation**

```js
#!/usr/bin/env node
/**
 * Qaraqalpaq tili tekseriwshisi (latın hám kirill). Node 18+, paketsiz.
 *   node check.mjs "tekst" | -f fayl.txt | stdin   — tekseriw
 *   node check.mjs --json "tekst"                   — nátiyje JSON
 *   node check.mjs --soz islew                      — sózlik maqalası
 *   node check.mjs --to-kirill "tekst" | --to-latin "текст"
 */
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { toLatin, toKirill, isKirill } from "./lib/translit.mjs";
import { fix } from "./lib/fix.mjs";
import { detect } from "./lib/interference.mjs";
import { unknown, suggest, article } from "./lib/dict.mjs";

const LANG = { kaz: "qazaqsha", kir: "qırǵızsha", uzb: "ózbekshe", tur: "túrkshe", "?": "basqa álipbe" };

export function checkText(text) {
  const kir = isKirill(text);
  const latin = kir ? toLatin(text) : text;
  const hits = detect(latin);
  const fixedLatin = fix(latin);
  const hitWords = new Set(hits.map((h) => h.word));
  const unk = unknown(fixedLatin).filter((w) => !hitWords.has(w)).map((w) => ({ word: w, suggest: suggest(w) }));
  return { script: kir ? "kirill" : "latin", fixed: kir ? toKirill(fixedLatin) : fixedLatin, hits, unknown: unk };
}

function report(r, original) {
  const out = (s) => (r.script === "kirill" ? toKirill(s) : s);
  const lines = [];
  lines.push(r.fixed !== original ? "=== Dúzetilgen tekst ===\n" + r.fixed + "\n" : "=== Avtomat dúzetiw kerek bolmadı ===\n");
  if (r.hits.length) {
    lines.push(`=== Basqa tilden kelgen sózler: ${r.hits.length} ===`);
    for (const h of r.hits) lines.push(`- ${out(h.word)} (${LANG[h.lang] ?? h.lang}) → ${out(h.right) || "?"}${h.action === "warn" ? " [tekseriń]" : ""}${h.note ? " — " + h.note : ""}`);
  }
  if (r.unknown.length) {
    lines.push(`=== Sózlikte joq (gúmanlı) sózler: ${r.unknown.length} ===`);
    lines.push("(Qosımtalı forma, at yamasa jańa sóz durıs bolıwı múmkin — tek haqıyqıy qátelerdi dúzetiń.)");
    for (const u of r.unknown) lines.push(`- ${out(u.word)} → ${u.suggest.map(out).join(", ") || "uqsas bas sóz joq"}`);
  }
  if (!r.hits.length && !r.unknown.length) lines.push("Qáte tabılmadı ✓");
  return lines.join("\n");
}

const isMain = process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url);
if (isMain) {
  const args = process.argv.slice(2);
  const rest = (i) => args.slice(i).join(" ") || fs.readFileSync(0, "utf8");
  if (args[0] === "--soz") console.log(article(toLatin(args[1] ?? "")));
  else if (args[0] === "--to-kirill") console.log(toKirill(rest(1)));
  else if (args[0] === "--to-latin" || args[0] === "--kirill") console.log(toLatin(rest(1)));
  else {
    const json = args[0] === "--json";
    const a = json ? args.slice(1) : args;
    const text = a[0] === "-f" ? fs.readFileSync(a[1], "utf8") : a.length ? a.join(" ") : fs.readFileSync(0, "utf8");
    const r = checkText(text);
    console.log(json ? JSON.stringify(r, null, 2) : report(r, text));
  }
}
```

- [ ] **Step 4: Run** `npm test` — PASS. Qoldan: `node skills/qaraqalpaq-tili/scripts/check.mjs "Бүгин азанда ауылға бардық"` — kirill nátiyje.

- [ ] **Step 5: Commit** — `git add -A && git commit -m "feat: check.mjs CLI — latın hám kirill"`

---

### Task 5: Sapa esabatı (test toplamı)

**Files:**
- Create: `tests/cases.jsonl`, `tests/run.mjs`, `tests/cases.test.mjs`

**Interfaces:**
- Consumes: `checkText`, `toKirill`.
- Produces: `cases.jsonl` qatarı `{"qate": string, "durıs": string, "til": "kaz"|"kir"|"uzb"|"tur"|"imla", "qaǵıyda": "Q-NN-NNN"}`; `npm run eval` → tilge bólingen procent; `--min 90` bolsa tómen nátiyjede exit 1.

- [ ] **Step 1: `cases.jsonl` bas toplam** — interference.tsv'tegi hár `fix` qatarı ushın bir gáp (Task 3 kestesinen), mısalı:

```jsonl
{"qate":"Bul jumıs úshin kerek.","durıs":"Bul jumıs ushın kerek.","til":"kaz","qaǵıyda":"Q-05-001"}
{"qate":"Ertalab keldim.","durıs":"Azanda keldim.","til":"uzb","qaǵıyda":"Q-05-101"}
{"qate":"Teşekkür ederim.","durıs":"Raxmet.","til":"tur","qaǵıyda":"Q-05-201"}
```

(Túrkshe pútin gáp avtomat dúzelmeydi — bunday jupqa `"tek_tabıw": true` qos; run.mjs ondaǵı sózdiń `hits`'te barın ǵana tekseredi.)

- [ ] **Step 2: `run.mjs`**

```js
import fs from "node:fs";
import { checkText } from "../skills/qaraqalpaq-tili/scripts/check.mjs";
import { toKirill } from "../skills/qaraqalpaq-tili/scripts/lib/translit.mjs";

const cases = fs.readFileSync(new URL("./cases.jsonl", import.meta.url), "utf8").split(/\r?\n/).filter(Boolean).map(JSON.parse);
const stat = {};
const fails = [];
for (const c of cases) {
  for (const script of ["latin", "kirill"]) {
    const input = script === "kirill" ? toKirill(c.qate) : c.qate;
    const want = script === "kirill" ? toKirill(c.durıs) : c.durıs;
    const r = checkText(input);
    const ok = c.tek_tabıw ? r.hits.length > 0 : r.fixed === want;
    const k = `${c.til}/${script}`;
    stat[k] ??= { ok: 0, all: 0 };
    stat[k].all++; if (ok) stat[k].ok++; else fails.push(`${k}: «${input}» → «${r.fixed}» (kerek: «${want}»)`);
  }
}
let total = 0, okAll = 0;
for (const [k, v] of Object.entries(stat).sort()) { console.log(`${k.padEnd(12)} ${v.ok}/${v.all}  ${(100 * v.ok / v.all).toFixed(1)}%`); total += v.all; okAll += v.ok; }
const pct = 100 * okAll / total;
console.log(`JÁMI         ${okAll}/${total}  ${pct.toFixed(1)}%`);
if (fails.length) console.log("\nÓtpegenler:\n" + fails.join("\n"));
const i = process.argv.indexOf("--min");
if (i > 0 && pct < Number(process.argv[i + 1])) process.exit(1);
```

- [ ] **Step 3: `cases.test.mjs`** — `run.mjs --min 100` exit 0 ekenin tekseredi (bas toplam 100% ótiwi kerek):

```js
import { test } from "node:test";
import { execFileSync } from "node:child_process";
test("bas test toplamı 100%", () => { execFileSync("node", ["tests/run.mjs", "--min", "100"], { stdio: "pipe" }); });
```

- [ ] **Step 4: Run** `npm run eval` hám `npm test` — PASS. Ótpegen jup bolsa: qáte check.mjs'te me yamasa jupta ma, anıqla; jup durıs bolsa kodtı dúzet.

- [ ] **Step 5: Commit** — `git add -A && git commit -m "test: sapa esabatı — tilge hám jazıwǵa bólip"`

---

### Task 6: Kitaplardan tekst alıw hám qaǵıydalardı jazıw (metodologiya)

**Files:**
- Create: `tools/ingest.mjs`, `skills/qaraqalpaq-tili/reference/01-alipbe-imla.md` … `07-kirill.md`
- Modify: `data/interference.tsv`, `tests/cases.jsonl`

**Interfaces:**
- Produces: `.data/books/<slug>.txt` (bet belgisi `=== <slug> · bet N ===`); reference fayllarında `### Q-NN-NNN · <at>` bloklari, `Qaǵıyda:`, `Durıs:`, `Qáte:` (ixtiyariy), `Derek:` qatarları; eń zárúr bloklar `<!-- core -->` … `<!-- /core -->` ishinde.

- [ ] **Step 1: `tools/ingest.mjs`**

```js
// PDF sabaqlıqlardan tekst alıw (tek tekst qatlamı bar PDF'ler). Nátiyje .data/books/ — repoǵa túspeydi.
import { execFileSync } from "node:child_process";
import fs from "node:fs";
import path from "node:path";

const SRC = process.argv[2] /* <kitaplar papkası> */;
const OUT = path.join(process.cwd(), ".data", "books");
fs.mkdirSync(OUT, { recursive: true });
const BOOKS = [
  ["5-kl 1-bolim.pdf", "ana-tili-5-1"], ["5kl ana tili 2-bolim 2024.pdf", "ana-tili-5-2"],
  ["Ana tili 6-klass 2022.pdf", "ana-tili-6"], ["7-klass ana tili (2022) @kitapxana_2021.pdf", "ana-tili-7"],
  ["10-klass ana tili (2022) @kitapxana_2021.pdf", "ana-tili-10"],
];
for (const [file, slug] of BOOKS) {
  const txt = execFileSync("pdftotext", ["-enc", "UTF-8", "-layout", path.join(SRC, file), "-"], { maxBuffer: 1 << 28 }).toString("utf8");
  const pages = txt.split("\f").map((p, i) => `=== ${slug} · bet ${i + 1} ===\n${p.trim()}`);
  fs.writeFileSync(path.join(OUT, `${slug}.txt`), pages.join("\n\n"));
  console.log(`${slug}: ${pages.length} bet`);
}
```

Run: `node tools/ingest.mjs` → 5 fayl. Tekseriw: `grep -c "ǵ" .data/books/ana-tili-6.txt` > 0.

- [ ] **Step 2: Temalardı tabıw.** Hár kitaptıń mazmunın (`grep -n -iE "fonetika|morfologiya|seplik|kóplik|tartım|feyil|sintaksis|punktuaciya|imla|orfografiya|sińarmonizm" .data/books/*.txt`) alıp, `.data/topics.md`'ge «tema → kitap, betler» kestesin jaz.

- [ ] **Step 3: Hár reference fayl ushın (01→07, bir-birlep):** sáykes betlerdi oqıp, qaǵıydalardı **óz sózimiz benen** (kitaptan kóshirmesten, mısallar qısqa) formatqa jaz:

```markdown
### Q-03-012 · Kóplik qosımtası
<!-- core -->
Qaǵıyda: Kóplik -lar/-ler, -dar/-der, -tar/-ter. Tańlaw sóńǵı sestiń túrine hám sińarmonizmge baylanıslı.
Durıs: balalar, úyler, kitaplar, qızdar, gúller · Qáte: balaler, úylar
<!-- /core -->
Derek: Ana tili 6-klass (2022), 54-bet
```

Fayllardıń temaları (spec boyınsha): 01 álipbe hám imla; 02 fonetika (sińarmonizm, sesler úylesimi); 03 morfologiya (seplik, kóplik, tartım, feyil formaları kesteleri); 04 sintaksis; 05 leksika (qazaq/qırǵız/ózbek/túrk → qaraqalpaq kesteleri — interference.tsv menen birdey bolıwı kerek); 06 stil hám punktuaciya; 07 kirill (Task 2'degi kesteler hám E_ROOTS).

Hár fayl ushın: `agents/KARAKALPAK.md` (`/d/Programms/texnopos-team/agents/KARAKALPAK.md`) daǵı iyesiniń dúzetiwleri tiyisli faylǵa kirgiziledi (derek: «Iyesiniń dúzetiwi, 2026»).

- [ ] **Step 4: Hár jańa qaǵıyda ushın** `tests/cases.jsonl`'ge keminde 1 jup; leksika qaǵıydaları ushın `interference.tsv`'ge qatar. Maqset: hár til (`kaz`, `kir`, `uzb`, `tur`) ushın ≥ 50 jup.

- [ ] **Step 5: Run** `npm test && npm run eval` — ótiwi kerek; ótpegen jup bolsa kodtı yamasa kesteni dúzet.

- [ ] **Step 6: Commit (hár fayldan keyin)** — `git add -A && git commit -m "docs(reference): 03-morfologiya — kóplik, seplik, tartım"` hám t.b.

---

### Task 7: SKILL.md hám adapterler (build)

**Files:**
- Create: `tools/SKILL.template.md`, `tools/build.mjs`, `skills/qaraqalpaq-tili/SKILL.md` (jasaladı), `tests/build.test.mjs`, `AGENTS.md` (jasaladı), `.github/copilot-instructions.md` (jasaladı)

**Interfaces:**
- Consumes: reference fayllarındaǵı `<!-- core -->` bloklari.
- Produces: `node tools/build.mjs` — adapterlerdi jazadı; `node tools/build.mjs --check` — (1) adapterler eskirgen bolsa, (2) qaǵıyda blogında `Derek:` joq bolsa, (3) ID qaytalansa exit 1.

- [ ] **Step 1: `tools/SKILL.template.md`** (SKILL.md'niń úlgisi; SKILL.md'ni build jasaydı)

```markdown
---
name: qaraqalpaq-tili
description: Use whenever writing, translating, editing or proofreading Karakalpak (Qaraqalpaq tili, qaraqalpaqsha) in Latin or Cyrillic script. Prevents mixing in Kazakh, Kyrgyz, Uzbek and Turkish words, suffixes and letters; gives orthography and grammar rules from school textbooks and checks words against the 7-volume Karakalpak explanatory dictionary.
---

# Qaraqalpaq tili

## Tártip
1. Jazıwdan aldın `reference/05-leksika.md` (basqa tillerdi aralastırmaw) hám kerekli temanı oqı.
2. Tekstti latında jaz. Paydalanıwshı kirillde jazsa yamasa «kirillshe» dese — juwaptı kirillge ótker.
3. Tayın tekstti tekser: `node scripts/check.mjs "tekst"` (kirill de boladı). Basqa tilden kelgen sózlerdi
   mindetli dúzet; «sózlikte joq» sózlerdi tek haqıyqıy qáte bolsa dúzet.
4. Kirillge ótkeriw: `node scripts/check.mjs --to-kirill "tekst"`. Sóz mánisi: `--soz <sóz>`.

## Eń zárúr qaǵıydalar
<!-- build: core -->
```

`<!-- build: core -->` ornına build.mjs barlıq core bloklardı qoyadı.

- [ ] **Step 2: Failing test `tests/build.test.mjs`**

```js
import { test } from "node:test";
import assert from "node:assert/strict";
import { execFileSync } from "node:child_process";
import fs from "node:fs";

test("build --check ótedi (adapterler jańa, qaǵıydalar durıs)", () => {
  execFileSync("node", ["tools/build.mjs", "--check"], { stdio: "pipe" });
});
test("adapterlerde tiykarǵı qaǵıyda hám check komandası bar", () => {
  for (const f of ["AGENTS.md", ".github/copilot-instructions.md", "skills/qaraqalpaq-tili/SKILL.md"]) {
    const s = fs.readFileSync(f, "utf8");
    assert.match(s, /ushın/);
    assert.match(s, /check\.mjs/);
  }
});
```

- [ ] **Step 3: `tools/build.mjs`**

```js
import fs from "node:fs";
import path from "node:path";

const SKILL = "skills/qaraqalpaq-tili";
const REF = path.join(SKILL, "reference");
const check = process.argv.includes("--check");
const errors = [];
const ids = new Set();
const cores = [];

for (const f of fs.readdirSync(REF).filter((x) => x.endsWith(".md")).sort()) {
  const s = fs.readFileSync(path.join(REF, f), "utf8");
  for (const block of s.split(/^### /m).slice(1)) {
    const id = block.match(/^(Q-\d\d-\d{3})/)?.[1];
    if (!id) { errors.push(`${f}: ID joq — «${block.slice(0, 40)}»`); continue; }
    if (ids.has(id)) errors.push(`${f}: ${id} qaytalanǵan`);
    ids.add(id);
    if (!/^Derek: .+/m.test(block)) errors.push(`${f}: ${id} — Derek: joq`);
  }
  for (const m of s.matchAll(/<!-- core -->\n([\s\S]*?)<!-- \/core -->/g)) cores.push(m[1].trim());
}
const core = cores.join("\n\n");
const HOW = "Tekseriw: `node skills/qaraqalpaq-tili/scripts/check.mjs \"tekst\"` (latın yamasa kirill). Kirillge: `--to-kirill`.";
const out = {
  [path.join(SKILL, "SKILL.md")]: fs.readFileSync("tools/SKILL.template.md", "utf8").replace("<!-- build: core -->", core),
  "AGENTS.md": `# Qaraqalpaq tili (Codex, Antigravity hám basqa agentler ushın)\n\n<!-- Bul fayl tools/build.mjs penen jasaladı. Qolda ózgertpeń. -->\n\nQaraqalpaqsha jazǵanda tolıq qaǵıydalar: \`skills/qaraqalpaq-tili/SKILL.md\` hám \`reference/\`.\n${HOW}\n\n${core}\n`,
  ".github/copilot-instructions.md": `<!-- tools/build.mjs penen jasaladı. Qolda ózgertpeń. -->\n# Qaraqalpaq tili\n\nQaraqalpaqsha jazǵanda qazaq, qırǵız, ózbek, túrk sózlerin, qosımtaların hám háriplerin aralastırma.\n${HOW}\n\n${core}\n`,
};
for (const [f, content] of Object.entries(out)) {
  if (check) { if (!fs.existsSync(f) || fs.readFileSync(f, "utf8") !== content) errors.push(`${f} eskirgen — npm run build`); }
  else { fs.mkdirSync(path.dirname(f), { recursive: true }); fs.writeFileSync(f, content); }
}
if (errors.length) { console.error(errors.join("\n")); process.exit(1); }
console.log(check ? "build --check ✓" : `jasaldı: ${Object.keys(out).join(", ")} (${ids.size} qaǵıyda)`);
```

- [ ] **Step 4: Run** `npm run build && npm test` — PASS. `copilot-instructions.md` ólshemin tekser (`wc -c`); 8 KB'dan úlken bolsa, core bloklardı qısqart.

- [ ] **Step 5: Commit** — `git add -A && git commit -m "feat: SKILL.md hám AGENTS.md / copilot adapterleri (build)"`

---

### Task 8: Claude plugin, README (latın + kirill), LICENSE, CI

**Files:**
- Create: `.claude-plugin/marketplace.json`, `.claude-plugin/plugin.json`, `README.md`, `README.kirill.md`, `LICENSE`, `.github/workflows/check.yml`

- [ ] **Step 1: Claude plugin manifestleri** — Claude Code plugin hújjetinen házirgi formattı tekser (claude-code-guide agent yamasa docs), sonnan keyin:

```json
// .claude-plugin/plugin.json
{ "name": "qaraqalpaq-tili", "version": "0.1.0", "description": "Qaraqalpaq tili: imla, grammatika, latın/kirill, basqa túrkiy tillerdi aralastırmaw", "skills": "./skills" }
```
```json
// .claude-plugin/marketplace.json
{ "name": "qaraqalpaq-tili", "owner": { "name": "<GitHub account — Task 9'da>" }, "plugins": [{ "name": "qaraqalpaq-tili", "source": "./" }] }
```

- [ ] **Step 2: README.md** — qaraqalpaqsha (latın), qısqa inglisshe bólimi menen: ne isleydi; ornatıw — Claude Code (`/plugin marketplace add <owner>/qaraqalpaq-tili`), Claude.ai (skills papkasın zip etip júklew), Codex (`AGENTS.md`'ni proektke kóshiriw yamasa `~/.codex/AGENTS.md`), Antigravity (`AGENTS.md` / rules), Copilot (`.github/copilot-instructions.md`'ni kóshiriw); `check.mjs` mısalları; derek hám ruxsat («Qaraqalpaq tiliniń túsindirme sózligi», 7 tom, Nókis 2023, bas redaktor Sh. Abdinazimov; mektep sabaqlıqları — tek qaǵıydalar óz sózimiz benen).
  Hár AI ushın ornatıw jolın házirgi hújjetten tekser (Antigravity hám Copilot skills qollawı ózgeriwi múmkin).

- [ ] **Step 3: README.kirill.md** — README.md'niń qaraqalpaqsha bólimin kirillge ótker: `node skills/qaraqalpaq-tili/scripts/check.mjs --to-kirill "$(cat README.md)" > README.kirill.md`, keyin kod bloklardı, buyrıqlardı, fayl atların hám URL'lerdi qolda latınǵa qaytar. Tekstti ápiwayı, jası úlken adam túsinetuǵın etip qısqart. Joqarısına latın README'ge silteme qoy, README.md'ge de kirill nusqaǵa silteme qos.

- [ ] **Step 4: LICENSE** — kod MIT. Sóz dizimi (`data/*.txt`) ushın README'de bólek eskertiw: derek kórsetiw shárti.

- [ ] **Step 5: CI `.github/workflows/check.yml`**

```yaml
name: check
on: [push, pull_request]
jobs:
  test:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
      - uses: actions/setup-node@v4
        with: { node-version: 20 }
      - run: npm test
      - run: node tools/build.mjs --check
      - run: npm run eval -- --min 95
```

- [ ] **Step 6: Run** `npm test && node tools/build.mjs --check` — PASS. Commit: `git add -A && git commit -m "docs: README (latın+kirill), plugin manifest, CI"`

---

### Task 9: Iyesiniń tekseriwi hám GitHub'qa shıǵarıw

- [ ] **Step 1:** Iyesine kórsetiw: `interference.tsv` kestesi (hár qatar), 05-leksika hám 07-kirill. Iyesi dúzetken qatarlardı kirgiziw, `npm test && npm run eval`.
- [ ] **Step 2:** 8, 9-klass sabaqlıqları (OCR) — bólek tapsırma: qural tańlaw (AI vision yamasa tesseract) iyesi menen kelisiledi, keyin Task 6 Step 3–6 qaytalanadı.
- [ ] **Step 3:** Iyesinen GitHub account hám repo atın soraw (usınıs: `qaraqalpaq-tili`, public). Tastıyıqlaǵannan keyin:

```bash
gh repo create <owner>/qaraqalpaq-tili --public --source . --push
```

- [ ] **Step 4:** Shıǵarılǵannan keyin hár AI'da sınaw: Claude Code'ta plugin ornatıw, Codex/Antigravity'de `AGENTS.md` bar proektte qaraqalpaqsha tekst jazdırıw, nátiyjeni `check.mjs` penen tekseriw. Nátiyjeni README'ge qısqa jazıw.
