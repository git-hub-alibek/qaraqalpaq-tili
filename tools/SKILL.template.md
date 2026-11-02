---
name: qaraqalpaq-tili
description: Use whenever writing, translating, editing or proofreading Karakalpak (Qaraqalpaq tili, qaraqalpaqsha) in Latin or Cyrillic script. Prevents mixing in Kazakh, Kyrgyz, Uzbek and Turkish words, suffixes and letters; gives orthography and grammar rules from school textbooks and checks words against the 7-volume Karakalpak explanatory dictionary.
---

<!-- Bul fayl tools/build.mjs penen jasaladı (úlgi: tools/SKILL.template.md). Qolda ózgertpeń. -->

# Qaraqalpaq tili

## Tártip
1. Jazıwdan aldın `reference/05-leksika.md` faylın oqı (qazaq, qırǵız, ózbek, túrk sózlerin aralastırmaw ushın tiykarǵı qorǵaw), keyin kerekli temanı oqı.
2. Tekstti latın álipbesinde (2016) jaz. Paydalanıwshı kirillde jazsa yamasa «kirillshe» dese, juwaptı kirillde qaytar (w háribi ushın «ў»).
3. Tayın tekstti tekser: `node scripts/check.mjs "tekst"` (kirill de boladı). Basqa tilden kelgen sózlerdi mindetli dúzet; «sózlikte joq» sózlerdi tek haqıyqıy qáte bolsa dúzet.
4. Kirillge ótkeriw: `node scripts/check.mjs --to-kirill "tekst"`. Sózdiń mánisi: `node scripts/check.mjs --soz <sóz>`.

## Eń zárúr qaǵıydalar
<!-- build: core -->
