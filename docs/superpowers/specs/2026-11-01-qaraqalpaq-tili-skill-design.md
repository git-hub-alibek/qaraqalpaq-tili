# Qaraqalpaq tili skill — dizayn (spec)

Sáne: 2026-11-01 · Usıl: A (bir derek + avtomat adapterler + tekseriw skripti)

## Maqset

Qálegen AI (Claude, Codex, Antigravity, GitHub Copilot) usı repo qosılǵanda qaraqalpaq tilinde
(latın, 2016 álipbesi) durıs jazıwı kerek: qazaq, ózbek, túrk formaların aralastırmaw, imla hám
grammatika qaǵıydaların saqlaw. Nátiyje test toplamında sanda ólshenedi («hesh qáteliksiz» —
maqset, kepillik emes).

## Eń tiykarǵı talap: basqa túrkiy tillerdi aralastırmaw

AI qazaq, qırǵız, ózbek, túrk (hám túrkmen, tatar) tilleriniń sózlerin, qosımtaların hám
háriplerin qaraqalpaq tekstine qospawı kerek. Bul skilldiń birinshi wazıypası.

- `reference/05-leksika.md` hár til ushın bólek keste beredi: «qazaqsha → qaraqalpaqsha»,
  «qırǵızsha → …», «ózbekshe → …», «túrkshe → …». Hár qatarda mısal gáp boladı.
- Qosımtalardıń aralasıwı bólek kórsetiledi: qazaqsha -ǵan/-etin, -dıǵın («isleydiǵin»),
  ózbekshe -yapti/-moqda, túrkshe -iyor/-mak hám t.b. Qaraqalpaqsha durısı qasında jazıladı.
- Háripler: qaraqalpaq álipbesinde joq háripler (latında ş ç ğ ö ü ä ý ň o' g', kirillde і ұ һ)
  tabılsa, check.mjs onı qáte dep kórsetedi.
- `check.mjs` hár gúmanlı sózge belgi qoyadı: «qazaqsha boliwı múmkin: úshin → ushın».
  Ol ushın skriptte til-marker dizimi boladı (`data/interference.tsv`: sóz, til, durısı).
- Test toplamında hár til ushın keminde 50 jup boladı. Esabat procentti tilge bólip kórsetedi.

## Kirill jazıwı (jası úlken paydalanıwshılar ushın)

Kóp adamlar kirill jazıwında isleydi. Skill eki jazıwda da isleydi:

- **Jazıw:** paydalanıwshı kirillde jazsa yamasa «kirillshe jaz» dese, AI juwaptı kirillde beredi.
  Ishki tekseriw latın formasında júredi: AI latında oylaydı, check.mjs penen tekseredi, keyin
  `--to-kirill` menen ótkeredi. Sonda bir qaǵıydalar toplamı eki jazıwǵa da isleydi.
- **check.mjs:** kirill tekstti de qabıl etedi (ózi latınǵa ótkerip tekseredi, nátiyjeni kirillde
  qaytaradı). Jańa komandalar: `--to-kirill "tekst"`, `--to-latin "текст"`.
- **Ótkeriw qaǵıydaları** `reference/07-kirill.md` faylında: hárip kestesi (á↔ә, ǵ↔ғ, q↔қ,
  ń↔ң, ó↔ө, ú↔ү, ı↔ы, h↔ҳ, x↔х, sh↔ш, ch↔ч, ya↔я, yu↔ю …) hám qıyın jaǵdaylar: w (ў yamasa у),
  sóz basındaǵı e/э, orıs sózleri (ь, ъ, ц, щ), bas hárip.
- **Kirill README:** `README.kirill.md`. Ornatıw hám paydalanıw kirillde, ápiwayı tilde jazıladı.
- Testler: hár test jupınıń kirill nusqası da tekseriledi (latın → kirill → latın ózgerissiz
  qaytıwı kerek).

## Derekler

| derek | jaǵdayı | repoǵa ne túsedi |
|---|---|---|
| Túsindirme sózligi, 7 tom (2023) | OCR etilgen (`karakalpak-imla-skill.zip`) | tek sóz dizimi: bas sózler, sóz formaları, qısqa túsindirme |
| Ana tili 5-klass (1, 2-bólim), 6, 7, 10-klass | PDF'te tekst bar (~220 mıń sóz) | qaǵıydalar (óz sózimiz benen) + qısqa mısallar + derek (kitap, bet) |
| Qaraqalpaq tili 8, 9-klass | tek súwret, 448 bet | OCR etilgennen keyin, joqarıdaǵıday |

Kitaplardıń tolıq teksti repoǵa túspeydi (avtorlıq huqıq). Olar `D:\kitaplar` hám `.data/` papkasında
jergilikli qaladı, `.data/` `.gitignore`'da.

## Repo dúzilisi

```
qaraqalpaq-tili/
  README.md                     qaraqalpaqsha (latın) + inglisshe, ornatıw hár AI ushın
  README.kirill.md              qaraqalpaqsha kirillde
  LICENSE                       kod: MIT; sóz dizimi: derek kórsetiw shárti menen
  skills/qaraqalpaq-tili/       TIYKARǴI DEREK
    SKILL.md                    qısqa: tártip + eń zárúr qaǵıydalar + fayllar
    reference/
      01-alipbe-imla.md         álipbe, ı/i, w/u, q/k, ǵ/g, bas hárip, defis, bólek/qosıp jazıw
      02-fonetika.md            sińarmonizm, sesler úylesimi, assimilyaciya
      03-morfologiya.md         qosımtalar kestesi (seplik, kóplik, tartım, feyil formaları)
      04-sintaksis.md           sóz tártibi, gáp túrleri, baylanıstırıwshılar
      05-leksika.md             qazaq/ózbek/orıs sózleri → qaraqalpaqsha (qáte → durıs kestesi)
      06-stil-punktuaciya.md    tınıs belgileri, rásmiy hám sóylew stili, sanlar, sáneler
      07-kirill.md              latın ↔ kirill ótkeriw qaǵıydaları
    data/heads.txt words.txt lexicon.txt interference.tsv
    scripts/check.mjs           imla tekseriw, --soz, --kirill (Node 18+, paketsiz)
  AGENTS.md                     Codex + Antigravity ushın (build jasaydı)
  .github/copilot-instructions.md  Copilot ushın (build jasaydı)
  .claude-plugin/marketplace.json, plugin.json   Claude Code plugin
  tools/
    build.mjs                   reference/ → adapterler; qaǵıydalardıń «yadro» bólegin jıynaydı
    ingest.mjs                  PDF → .data/books/*.txt (jergilikli)
  tests/
    cases.jsonl                 {qate, durıs, qaǵıyda} jupları
    run.mjs                     check.mjs bul jupları tabıp dúzete me — esabat (%)
```

## Adapterler qalay jasaladı

- Hár reference faylında `<!-- core -->` belgisi menen eń zárúr qaǵıydalar belgilenedi.
- `tools/build.mjs` usı bóleklerdi jıynap `AGENTS.md` hám `copilot-instructions.md` jasaydı
  (Copilot instructions qısqa bolıwı kerek, sonlıqtan tek yadro + check.mjs qalay iske túsiriledi).
- Adapterlerdi qolda ózgertpeymiz; CI (`.github/workflows/check.yml`) build nátiyjesi repo
  menen birdey ekenin hám testler ótetuǵının tekseredi.

## Qaǵıyda formatı (reference ishinde)

```
### Q-03-012 · Kóplik qosımtası: -lar/-ler, -dar/-der, -tar/-ter
Qaǵıyda: … (óz sózimiz benen, 1–3 gáp)
Durıs: balalar, kitaplar, úyler · Qáte: balaler
Derek: Ana tili 6-klass (2022), 54-bet
```
Hár qaǵıydanıń ID'i bar, test jupları usı ID'ge silteme beredi.

## Metodologiyanı islep shıǵıw tártibi

1. `ingest.mjs`: 5 kitaptan tekst alıw → `.data/books/`.
2. Bólim-bólim oqıw (temalar boyınsha: fonetika, morfologiya, …), qaǵıydalardı formatqa jazıw,
   hár qaǵıydaǵa 1–2 test jupı qosıw.
3. 8, 9-klass: betlerdi súwretke aylandırıp OCR (qural keyin tańlanadı: AI vision yamasa
   tesseract), sonnan keyin 2-qádem.
4. Sizdiń dúzetiwleriniz (`agents/KARAKALPAK.md`) `05-leksika.md`'ge kóshiriledi.

## Tekseriw

- `node tests/run.mjs` — check.mjs ushın: qáte jupların neshe procent tabadı.
- LLM eval (keyingi versiya): bir neshe tapsırmanı skill menen hám skillsiz jazdırıp, check.mjs
  menen qátelerdi sanaw.

## Birinshi versiyaǵa kirmeydi

MCP server, veb sayt, morfologiyalıq analizator (sóz túbirin qosımtalardan ajıratıw) — keyin.

## Ashıq sorawlar

- Kirillde «w» qalay jazıladı: hámme jerde «ў» be («аўыл»), yamasa dawıslıdan keyin «у»
  («ауыл»)? 7 tomnıń skanınan tekseriledi hám iyesi tastıyıqlaydı.

- Antigravity skills ushın papka atı (`.agent/skills/` yamasa basqa) — iske asırǵanda házirgi
  hújjetten tekseriledi; birinshi versiyada `AGENTS.md` jetkilikli.
- GitHub repo atı hám account — `qaraqalpaq-tili`, push etiwden aldın soraladı.
