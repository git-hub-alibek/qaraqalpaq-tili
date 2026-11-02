---
name: qaraqalpaq-tili
description: Use whenever writing, translating, editing or proofreading Karakalpak (Qaraqalpaq tili, qaraqalpaqsha) in Latin or Cyrillic script. Prevents mixing in Kazakh, Kyrgyz, Uzbek and Turkish words, suffixes and letters; gives orthography and grammar rules from school textbooks and checks words against the 7-volume Karakalpak explanatory dictionary.
---

<!-- Bul fayl tools/build.mjs penen jasaladı (úlgi: tools/SKILL.template.md). Qolda ózgertpeń. -->

# Qaraqalpaq tili

## Tártip
1. Tómendegi eń zárúr qaǵıydalar tiykarǵı bólim. `reference/05-leksika.md` faylın (86 KB) tolıq oqıma: basqa tillerdiń aralasıwın `check.mjs` tutadı (ishinde tolıq interference kestesi bar). Bir sózdi tekseriw ushın faylda sol sózdi izle, mısalı: `grep -n "menen" reference/05-leksika.md`.
2. Tekstti latın álipbesinde (2016) jaz. Paydalanıwshı kirillde jazsa yamasa «kirillshe» dese, juwaptı kirillde qaytar: w háribi hámme jerde «ў» (hesh qashan «у» emes).
3. Tayın tekstti tekser (komandalar skill papkasınan, `skills/qaraqalpaq-tili`, iske túsiriledi): `node scripts/check.mjs "tekst"` (kirill de boladı). Basqa tilden kelgen sózlerdi mindetli dúzet; «sózlikte joq» sózlerdi tek haqıyqıy qáte bolsa dúzet.
4. Kirillge ótkeriw: `node scripts/check.mjs --to-kirill "tekst"`. Sózdiń mánisi: `node scripts/check.mjs --soz <sóz>`.

## Eń zárúr qaǵıydalar
<!-- build: core -->
