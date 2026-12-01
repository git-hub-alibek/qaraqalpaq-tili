**Latın** · [Кирилл](README.kirill.md) · [English](#english)

# Qaraqalpaq tili — AI ushın skill

Bul skill jasalma intellektke (Claude, Codex, Antigravity, GitHub Copilot) qaraqalpaq tilinde durıs jazıwdı úyretedi:
imla, grammatika, latın hám kirill álipbesi. Eń tiykarǵı maqseti — qaraqalpaq tekstine qazaq, ózbek, túrk hám
qırǵız sózleri, qosımtaları hám háripleri aralaspawı.

## Ne isleydi

- **Qaǵıydalar.** 559 qaǵıyda: álipbe hám imla, fonetika, morfologiya, sintaksis, leksika, stil hám punktuaciya,
  kirill jazıwı, qosıp, bólek, defis penen jazıw hám bas hárip (`skills/qaraqalpaq-tili/reference/01…08`).
- **Basqa tillerdiń aralasıwı.** 382 qatarlı keste: qazaq 113, ózbek 108, túrk 88, qırǵız 73
  (`skills/qaraqalpaq-tili/data/interference.tsv`).
- **Tekseriw skripti.** `check.mjs` tekstti tekseredi, basqa tilden kelgen sózlerdi dúzetedi, sózlikte joq
  sózlerdi kórsetedi hám tekstti latınnan kirillge (yamasa kerisinshe) ótkeredi.
- **Testler.** 1029 mısal menen tekseriledi (`npm run eval`).

## Ornatıw

### Claude Code

Claude Code ishinde (plugin marketplace arqalı):

```
/plugin marketplace add alibekembergenovv-byte/qaraqalpaq-tili
/plugin install qaraqalpaq-tili@qaraqalpaq-tili
```

Terminalda da boladı:

```bash
claude plugin marketplace add alibekembergenovv-byte/qaraqalpaq-tili
claude plugin install qaraqalpaq-tili@qaraqalpaq-tili
```

Repozitoriy kompyuterińizde bolsa, onı marketplace'siz de júklewge boladı: `claude --plugin-dir ./qaraqalpaq-tili`.

### Claude.ai hám Claude Desktop

1. `skills/qaraqalpaq-tili` papkasın tolıǵı menen ZIP etip qısıń (ZIP ishinde `qaraqalpaq-tili/SKILL.md` bolıwı kerek).
2. Settings > Capabilities bóliminde «Code execution and file creation» qosılǵan bolsın.
3. Customize > Skills bólimine ótiń, «+» → «Create skill» → «Upload a skill» basıp, ZIP fayldı júkleń.
4. Skill qosılǵanın (toggle) tekseriń.

Claude Desktop ushın da usı jol isleydi dep kútiledi, biraq Desktop'taǵı menyu atları hújjette tastıyıqlanbadı
**(tekseriledi)**. Skill hár jerge bólek júklenedi: claude.ai'ǵa júklengen skill API'de óz-ózinen payda bolmaydı.

### Codex (OpenAI)

Eki jol bar:

- **AGENTS.md.** Repozitoriydegi `AGENTS.md` faylın proektińizdiń túbir papkasına kóshiriń
  (yamasa barlıq proektler ushın `~/.codex/AGENTS.md` etip saqlań).
- **Skill.** `skills/qaraqalpaq-tili` papkasın proekttegi `.agents/skills/` ishine
  (yamasa barlıq proektler ushın `~/.agents/skills/` ishine) kóshiriń.

### Antigravity (Google)

- **AGENTS.md.** `AGENTS.md` faylın workspace túbirine kóshiriń (yamasa barlıq workspace ushın `~/.gemini/AGENTS.md`).
- **Skill.** `skills/qaraqalpaq-tili` papkasın `.agents/skills/` ishine
  (yamasa barlıq workspace ushın `~/.gemini/config/skills/` ishine) kóshiriń.

### GitHub Copilot

- **Instructions.** `.github/copilot-instructions.md` faylın óz repozitoriyińizdiń `.github/` papkasına kóshiriń.
  Copilot `AGENTS.md` faylın da oqıydı.
- **Skill.** `skills/qaraqalpaq-tili` papkasın repozitoriydegi `.github/skills/` ishine
  (yamasa óz kompyuterińizde `~/.copilot/skills/` ishine) kóshiriń. Skill'lerdi Copilot cloud agent, Copilot CLI
  hám VS Code'taǵı agent mode isletedi.

VS Code'taǵı Copilot Chat `.github/copilot-instructions.md` faylın qashan oqıytuǵını bul jerde bólek tekserilmedi
**(tekseriledi)**.

## Jańalaw

Jańa versiya shıqqanda (ne ózgergeni [CHANGELOG.md](CHANGELOG.md) faylında):

- **Claude Code.** Terminalda (buyrıqlar `claude plugin --help` penen tekserildi):

  ```bash
  claude plugin marketplace update qaraqalpaq-tili
  claude plugin update qaraqalpaq-tili@qaraqalpaq-tili
  ```

  Keyin Claude Code'tı qayta iske túsiriń. Claude Code ishinde: `/plugin marketplace update qaraqalpaq-tili`,
  sońınan `/plugin` menyusınan plaginniń jańalanıwı **(tekseriledi)**.
- **Claude.ai hám Claude Desktop.** Jańa `skills/qaraqalpaq-tili` papkasın ZIP etip, Customize > Skills bóliminde
  eski skill'diń ornına qayta júkleń.
- **Codex, Antigravity, GitHub Copilot.** `AGENTS.md` / `.github/copilot-instructions.md` hám `skills/qaraqalpaq-tili`
  papkasın qaytadan kóshiriń. Repozitoriydi `git clone` penen alǵan bolsańız — `git pull` jetkilikli.

## Tekstti tekseriw

Node.js 18 yamasa onnan jańası kerek. Buyrıqlar repozitoriy túbirinen iske túsiriledi:

```bash
# tekstti tekseriw (latın yamasa kirill)
node skills/qaraqalpaq-tili/scripts/check.mjs "Men kitap oqıyman"

# fayldı tekseriw
node skills/qaraqalpaq-tili/scripts/check.mjs -f maqala.txt

# nátiyje JSON túrinde
node skills/qaraqalpaq-tili/scripts/check.mjs --json "tekst"

# sózdiń mánisi
node skills/qaraqalpaq-tili/scripts/check.mjs --soz kitap

# latınnan kirillge hám kirillden latınǵa
node skills/qaraqalpaq-tili/scripts/check.mjs --to-kirill "Qaraqalpaq tili"
node skills/qaraqalpaq-tili/scripts/check.mjs --to-latin "Қарақалпақ тили"
```

Skript nátiyjeni ekranǵa jazadı: dúzetilgen tekst, basqa tilden kelgen sózler hám sózlikte joq sózler.
Skript tekstti kóbirek qollanılǵan álipbe boyınsha tekseredi; ekinshi álipbedegi sózlerde basqa til sózleri hám háripleri izlenedi, biraq olar ózgertilmeydi.
`--soz` repozitoriyde tek qısqa túsindirmeni beredi; tolıq sózlik maqalaları repozitoriyde joq (jergilikli `.data/sozlik-latin/` bolsa, onnan da alınadı).

Islep shıǵıwshılar ushın:

```bash
npm test                    # barlıq testler
npm run build               # SKILL.md, AGENTS.md, .github/copilot-instructions.md faylların jańalaw
npm run eval -- --min 95    # 1029 mısal boyınsha procent
node tools/build-lexicon.mjs # data/*.txt faylların sózliktiń Word nusqasınan qayta qurıw (.data/sozlik-word/*.docx kerek)
node tools/measure.mjs       # sabaqlıqlar boyınsha jalǵan signallar + recall proxy (.data/books/*.txt kerek; --no-corpus)
node tools/build-corpus.mjs [<kitaplar papkası>] # data/corpus-words.txt — kórkem ádebiyat korpusınan sóz jiyiligi (default: .data/corpus/raw)
npm run llm-eval             # Claude jazıwı skill menen / skillsiz (claude CLI, ~40 shaqırıw; CI'da joq)
```

Korpus: kitaplar (.docx, .txt; ishki papkalar da) bir papkaǵa salınadı. Eski .doc fayllar aldın Word arqalı ótkeriledi
(tek Windows + Microsoft Word; barlıq fayllar bir Word sessiyasında, Word aqırında bárqulla jabıladı):

```bash
cscript //nologo tools\doc2docx.vbs "<kitaplar papkası>"   # hár <at>.doc → <at>.converted.docx
node tools/build-corpus.mjs "<kitaplar papkası>"            # tek qaraqalpaqsha kitaplar; dublikatlar bir ret
```

`npm run llm-eval` hár tapsırmanı (`tests/llm-prompts.json`, 20 dana) `claude -p --model sonnet` arqalı eki ret soraydı:
skillsiz hám SKILL.md system prompt'qa qosılǵan halda. Juwaplar hám `report.md` — `.data/llm-eval/<sáne>/` ishinde.
Metrika tek `check.mjs` tabatuǵın qátelerdi (basqa til sózi, álipbede joq hárip, sózlikte joq sóz) 100 sózge sanaydı;
grammatika hám stil ólshenbeydi. Bul eval Claude limitin/pulın sarıplaydı, sonlıqtan CI'ǵa qosılmaǵan.

## Eskertiwler

- `check.mjs` qátelerdi kemeytedi, biraq tekstte hesh qanday qáte qalmaydı dep kepillik bermeydi.
  Áhmiyetli tekstti adam da oqıp shıqsın.
- Basqa tillerdiń sózleri kestesi (`reference/05-leksika.md`, `data/interference.tsv`) ele qaraqalpaq tilin
  jaqsı biletuǵın qánige tárepinen tekserilgen joq.
- Dúzetiw hám usınıslarıńızdı qabıl etemiz: GitHub'ta issue ashıń. Qáte sózdi, durıs nusqasın hám,
  múmkin bolsa, deregin (sózlik, sabaqlıq) jazıń.

## Derekler hám ruxsat

- «Qaraqalpaq tiliniń túsindirme sózligi», 7 tom, tolıqtırılǵan ekinshi basılımı, Nókis, 2023.
  Bas ilimiy redaktor — Sh. Abdinazimov. Repozitoriyde usı sózlikten alınǵan bas sózler, sóz formaları hám qısqa túsindirmeler bar (`skills/qaraqalpaq-tili/data/*.txt`); sózliktiń tolıq teksti joq.
  Bul maǵlıwmat sózliktiń elektron (Word) nusqasınan, avtordıń ruxsatı menen alındı (burınǵı OCR nusqasınıń ornına). Word nusqasında joq ayırım bas sózler eski OCR diziminen alındı (tek sabaqlıqlarda ushırasatuǵınları).
- «Qaraqalpaq tili imla qaǵıydalarınıń jıynaǵı», Nókis, «Bilim», 2016 — rásmiy imla qaǵıydaları;
  elektron nusqası: [qagiyda.com](https://qagiyda.com) (ShaǵalaLab). Qaǵıydalar óz sózimiz benen qısqa jazıldı,
  2016-dan alınǵan hár blokta § kórsetilgen; jıynaqtıń teksti repozitoriyde joq. 2016 qaǵıydası sabaqlıqqa qayshı kelse, 2016 qaǵıydası alınadı.
- Mektep sabaqlıqları «Ana tili» 5, 6, 7, 10-klass (8, 9-klass «Qaraqalpaq tili» keyin qosıladı). Olardan tek qaǵıydalar alındı hám
  óz sózimiz benen jazıldı. Sabaqlıqlardıń tolıq teksti repozitoriyde joq.
- Kórkem ádebiyat korpusı (63 kitap, 1,28 mln sóz): repozitoriyde tek sóz jiyiligi dizimi bar (`data/corpus-words.txt`,
  keminde 2 kitapta 3 hám onnan kóp ret ushırasqan sózler); kitaplardıń teksti joq.
- Ay atları (rásmiy hám dástúriy) — repozitoriy iyesiniń kestesi (2026-12-02), `data/extra-words.txt`.

**Sózlik maǵlıwmatı haqqında.** `data/*.txt` faylları joqarıdaǵı sózlikten alınǵan. Olardı paydalanǵanda derekti
kórsetiń: «Qaraqalpaq tiliniń túsindirme sózligi», 7 tom, Nókis, 2023, bas ilimiy redaktor Sh. Abdinazimov.
MIT licenziyası bul fayllardaǵı sózlik maǵlıwmatına tiyisli emes.

## Licenziya

Kod — [MIT](LICENSE).

---

## English

**Qaraqalpaq tili** is an AI skill for writing correct Karakalpak (Latin 2016 and Cyrillic). Its main job is to
stop models from mixing Kazakh, Uzbek, Turkish and Kyrgyz words, suffixes and letters into Karakalpak text.

- 559 rules (orthography, phonetics, morphology, syntax, lexicon, style, Cyrillic, compound/hyphen spelling, capitalization) in `skills/qaraqalpaq-tili/reference/`.
- A 382-row interference table (Kazakh 113, Uzbek 108, Turkish 88, Kyrgyz 73).
- `check.mjs`: checks and auto-fixes text, flags words missing from the dictionary, converts Latin ⇄ Cyrillic.
- 1029 evaluation cases (`npm run eval`); `npm run llm-eval` compares Claude's Karakalpak with and without the skill (not in CI).

**Install.**

| Tool | How |
| --- | --- |
| Claude Code | `/plugin marketplace add alibekembergenovv-byte/qaraqalpaq-tili`, then `/plugin install qaraqalpaq-tili@qaraqalpaq-tili` |
| Claude.ai | Zip the `skills/qaraqalpaq-tili` folder, then Customize > Skills > Upload a skill (code execution must be on). Claude Desktop: expected to work the same way, not yet verified |
| Codex | Copy `AGENTS.md` to your project root or `~/.codex/AGENTS.md`; or copy the skill folder to `.agents/skills/` or `~/.agents/skills/` |
| Antigravity | Copy `AGENTS.md` to the workspace root or `~/.gemini/AGENTS.md`; or copy the skill folder to `.agents/skills/` or `~/.gemini/config/skills/` |
| GitHub Copilot | Copy `.github/copilot-instructions.md` into your repo; or copy the skill folder to `.github/skills/` or `~/.copilot/skills/` |

**Updating.** See [CHANGELOG.md](CHANGELOG.md). Claude Code: `claude plugin marketplace update qaraqalpaq-tili`, then
`claude plugin update qaraqalpaq-tili@qaraqalpaq-tili` and restart. Claude.ai: re-upload the zip. Codex/Antigravity/Copilot:
re-copy `AGENTS.md` / `.github/copilot-instructions.md` and the skill folder, or `git pull` if you cloned the repo.

**Limits.** The checker reduces errors but does not guarantee error-free text. The interference table has not yet
been reviewed by a native-speaker expert. Corrections are welcome — please open an issue.

**Sources.** Headwords, word forms and short definitions in `skills/qaraqalpaq-tili/data/*.txt` are derived from «Qaraqalpaq tiliniń túsindirme
sózligi» (7 volumes, 2nd expanded edition, Nukus 2023, chief editor Sh. Abdinazimov), taken from the electronic (Word) edition of the
dictionary with the author's permission; please credit it when you reuse them. Rules from the «Ana tili» school textbooks for grades 5, 6, 7 and 10 (the «Qaraqalpaq tili» textbooks for grades 8 and 9 will be added later) are restated in our own
words, and so are the official orthography rules «Qaraqalpaq tili imla qaǵıydalarınıń jıynaǵı» (Nukus, «Bilim», 2016;
online at [qagiyda.com](https://qagiyda.com) by ShaǵalaLab), cited by §, which take precedence over the textbooks; no full texts of the dictionary, the textbooks or the rule collection are included. Code is MIT licensed.
