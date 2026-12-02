# Ózgerisler

Bul faylda hár versiyadaǵı áhmiyetli ózgerisler jazıladı. Versiya nomeri `.claude-plugin/plugin.json` hám
`package.json` fayllarında birdey boladı. Jańalaw jolı: README.md, «Jańalaw» bólimi.

## 0.3.1 — 2026-12-03

### Ózgerdi
- Repozitoriy jańa GitHub akkauntına kóshirildi: `git-hub-alibek/qaraqalpaq-tili`. Plugin marketplace,
  `package.json` hám README degi adresler jańalandı: `/plugin marketplace add git-hub-alibek/qaraqalpaq-tili`.
  Eski adres redirect arqalı isleydi.

## 0.3.0 — 2026-12-02

### Qosıldı
- Ay atları qaǵıydası (Q-06-020, iyesiniń kestesi): rásmiy atlar yanvar…dekabr tiykarǵı; dástúriy atlar
  (dáliw, hút, hamal, sáwir, jawza, saratan, áset, súnbile, miyzan, aqırap, qawıs, jeddi) ádebiy hám tariyxıy
  tekstte. `data/extra-words.txt` — iyesi tastıyıqlaǵan sózler, checker olardı biledi.
- Qazaqsha ay atları: mawsım → iyun, shilde → iyul (Q-05-381, Q-05-382).
- Iyesi 380 qatardı tekserdi: 370 durıs; 10 qatar dúzetildi (orıssha, ásten, kiyatırman, óte/dım; qazaqsha ay atları hám tirkelmegen — eskertiw).
- Kórkem ádebiyat korpusı: `tools/build-corpus.mjs` → `data/corpus-words.txt` (tek sóz jiyiligi, 38 300 sóz;
  63 kitap, 1,28 mln sóz; kitaplardıń teksti repozitoriyde joq). Dublikat kitaplar, kitaplardaǵı jazıw qáteleri
  (jok, kanday, muǵállim), bas sózden 1 hárip ayırılatuǵın sózler (húkemet, áyemgi) hám orısha/ózbekshe úlgiler alınbaydı. `known()` korpus sózlerin de tanıydı.
  Sabaqlıqlarda jalǵan signal: 1000 sózge 24,9 → 21,9; recall proxy (belgili qáte formalar) korpussız degendey: 85,2%.
- `tools/measure.mjs`: recall proxy bólimi hám `--no-corpus` (`KK_NO_CORPUS=1`).
- `npm run llm-eval`: Claude jazıwın skill menen hám skillsiz salıstırıw (20 tapsırma; CI'da joq).
  llm-eval quralı qosıldı; birinshi iske túsiriw kútilmekte (CLI'ge kiriw kerek).
- `tools/doc2docx.vbs`: .doc → .docx (bir Word sessiyası, Word bárqulla jabıladı).
- `tools/lib/docx.mjs`: .docx oqıǵısh bólek modulǵa shıǵarıldı.

### Ózgerdi
- `tirkelgen` endi tek eskertiledi (warn): qaraqalpaqta da bar; social tarmaqta «aǵza bolǵan», «qosılıp qoyıń»
  tábiyiy (iyesiniń sheshimi).

## 0.2.0 — 2026-12-02

### Qosıldı
- 2016-jılǵı rásmiy imla qaǵıydaları («Qaraqalpaq tili imla qaǵıydalarınıń jıynaǵı», Nókis, «Bilim», 2016;
  qagiyda.com). Qaǵıydalar óz sózimiz benen jazıldı, hár blokta § kórsetilgen. Jámi 556 qaǵıyda.
  Jańa fayl: `reference/08-qosip-bolek-defis-bas-harip.md` (qosıp, bólek hám defis penen jazıw, bas hárip; §47–§85).
- 2016 qaǵıydalarınan 91 «taza» mısal. Bul durıs sózler tekseriwde ózgermewi kerek. Mısallar sanı — 1019.
- `tools/build-lexicon.mjs`: sózlik maǵlıwmatın Word faylınan qayta quradı.
- `tools/measure.mjs`: sabaqlıqlar boyınsha jalǵan signallardı ólsheydi.

### Ózgerdi
- Sózlik maǵlıwmatı (`data/heads.txt`, `words.txt`, `lexicon.txt`) endi «Qaraqalpaq tiliniń túsindirme sózligi»niń
  (7 tom, 2023) elektron Word nusqasınan alınadı, avtordıń ruxsatı menen. Burın skanerlengen kitaptıń OCR teksti
  paydalanılǵan edi.
  - Bas sózler 23 315'ten 26 778'ge kóbeydi.
  - Word nusqasında joq ayırım maqalalar (hár, ilimiy, ǵarǵa, tákirar, mehir hám t.b.) eski dizimnen qaytarıldı.
    Tek sabaqlıqlarda ushırasatuǵın sózler alındı.
- Durıs tekstte (5 sabaqlıq, 214 243 sóz) «sózlikte joq» degen jalǵan signallar azaydı:
  1000 sózge 40,1'den 24,9'ǵa túsiw.
- h/x: eski OCR maǵlıwmatı ushın islengen h ↔ x teńlestiriw alıp taslandı. Endi «xám», «xár» sıyaqlı qáteler
  tabıladı.
- `odan → onnan` endi tek eskertiledi (warn). Sózlikte «odan» I.Yusupov qosıǵında ushırasadı.
- `toLatin(text, { modern: true })`: házirgi kirill tekstte у bárqulla u boladı.

### Dúzetildi
- Aralas álipbe: tekst kóbirek qollanılǵan álipbe boyınsha tekseriledi. Ekinshi álipbedegi sózlerde basqa
  tillerdiń sózleri hám háripleri izlenedi, biraq olar ózgertilmeydi.
- Qazaq hám basqa túrkiy tillerdiń háripleri tabıladı. Qazaqtıń і, ұ, һ háripleri ushın eskertiw beriledi;
  ñ, ū, ž, ə háripleri (qazaq, tatar, túrkmen) de tabıladı.
- `unknown()` defis bólekleri hám tırnaqlar menen durıs isleydi.

## 0.1.0 — 2026-11-02

Birinshi versiya.
- Imla, fonetika, morfologiya, sintaksis, leksika, stil hám punktuaciya, kirill jazıwı boyınsha qaǵıydalar
  (`reference/01…07`).
- `scripts/check.mjs`: latın hám kirill tekstin tekseredi. Qazaq, qırǵız, ózbek hám túrk sózlerin tabadı hám
  dúzetedi. Latın ↔ kirill ótkeredi (w = ў, Í = Ы).
- `data/interference.tsv`: basqa túrkiy tillerden kelgen sózler kestesi (380 qatar).
- Claude Code plugin, Claude.ai skill hám Codex, Antigravity, Copilot ushın adapterler.
