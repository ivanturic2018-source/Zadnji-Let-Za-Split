# ZADNJI LET ZA SPLIT: level "Liverpool, koncert Rolling Rocksa"

Dodaj ovaj level u igru iz `PROMPT_Zadnji_Let_Za_Split.md` i `Ostali_Leveli.md`. Sve što ovdje nije navedeno ostaje isto. Gdje se dokumenti razlikuju, vrijedi ovaj.

Liverpool je **obavezan** level između Birminghama i Llanfaira. Igra tada ima **13 levela** i Secret Level.

---

## 1. RUTA I VOŽNJE [FRONTEND]

| Od - do | Trajanje | Vozi |
|---|---|---|
| Birmingham - Liverpool | 40 min | Priya, koja nosi večeru bendu |
| Liverpool - Llanfair | 50 min | Rolling Rocks, turnejski autobus |
| Llanfair - Cooper's Hill | 150 min (bilo 180) | Gareth |

Ostale vožnje se ne mijenjaju. Zbroj svih vožnji je 990 minuta, pa najbrži put ostaje **1510 minuta** (990 + 13 mjesta po 40). Rok ostaje isti.

- **Birmingham - Liverpool:** Priya vozi i nabraja začine. Izbor: "Ima li nešto neljuto?" / "Znate li taj bend?" / zatvoriš oči.
- **Liverpool - Llanfair:** bend nakon koncerta ne razbija hotelske sobe, nego slaže križaljku. Izbor: "Odsvirajte nešto." / "Imate li deku?" / "Sedam slova, suha kobasica." Učinak je najviše 5, a vrijeme se ne mijenja.

---

## 2. LEVEL: LIVERPOOL [FRONTEND]

**Uvod:** Priya stane iza dvorane kraj dokova. Rolling Rocks sviraju oproštajnu turneju, trinaestu po redu. Njihov autobus večeras ide u Wales, ali pjevač je ostao bez glasa.

**Izgled:** večer, rijeka i ciglena skladišta na dokovima, dizalice, redovi obožavatelja u kožnim jaknama i s hodalicama. Unutra pozornica s reflektorima, dim i golema zvučna kutija. Paleta: tamnoljubičasta, crvena i električno plava.

**Bend (izmišljen)**
- **Rex Gravel (79):** pjevač, bivši knjižničar. Šapće "Tišina!" pred 3000 ljudi.
- **Duke Slate:** gitarist koji spava stojeći i svira točno.
- **Mags Flint:** bubnjarica koja plete između pjesama.
- **Len Boulder:** basist. U 50 godina rekao je četiri riječi.

**Ostali likovi:** menadžerica Trish i zaštitar Big Kev, koji plače na balade.

**Problem:** bez glasa nema koncerta, a bez koncerta nema autobusa.
- **A:** kulen s paprikom vrati Rexu glas, i to oktavu više.
- **B:** nosiš pojačala na pozornicu.
- **C:** platiš čaj s medom iz bara iza pozornice.

**Mini igra "Kulen u publici"**
- Pogled odozgo. Rex od oduševljenja baci kulen u publiku, a ruke ga nose sve dalje od pozornice.
- Mate surfa po publici strelicama. E je skok prema kulenu. Treba ga uhvatiti i donijeti na pozornicu.
- Izbjegavaj rupe u publici, transparente i Big Kevove maramice. Traje 50 sekundi.
- **Odlično:** kulen na pozornici za manje od 30 sekundi i najviše 1 pad. **Prolaz:** donesen do isteka. **Loše:** istek vremena, pa ga Jozo donese sam.
- **Lakše:** sporije ruke i manje rupa.
- Mini igra ne mijenja postotak kulena.

**Koncert:** nakon mini igre ide kratka scena. Bend svira izvornu pjesmu "Kamen na kamen", publika skače, a Jozo stoji na zvučniku i jednom kukurikne točno na kraju. Scena se može preskočiti.

**Sitni posao:** reflektorom pratiš pjevača po pozornici.
**Hrana:** pita od krumpira i mesa. **Suvenir:** Dukeova trzalica.

**Primjeri razgovora**
- Mate: "Koliko dugo svirate zajedno?" Mags: "Od prije ovih koljena."
- Trish: "Ovo je zadnja turneja." Mate: "A prošla?" Trish: "I ona je bila zadnja."
- Rex: (šapatom) "Imate li propusnicu?" Mate: "Imam kulen." Rex: "To je bolje. Propusnicu imaju svi."

---

## 3. PRAVA I SIGURNOST [FRONTEND]

- Bend, članovi, logotip, odjeća, pjesma i melodija potpuno su izvorni.
- Bez ikakvog podsjećanja na stvarne bendove i glazbenike: bez prepoznatljivih logotipa, lica, poza, naslova pjesama i stihova. To vrijedi i za druge poznate bendove iz Liverpoola.
- Logotip benda je mali kamen koji se kotrlja i ima naočale.
- Ime "Rolling Rocks" drži u jednoj JSON datoteci, da se lako promijeni.

---

## 4. PROMJENE U OSTATKU IGRE

**Mamini pozivi [FRONTEND]**

| Mjesto | Što se čuje | Što mama kaže |
|---|---|---|
| Liverpool | brodsko zvono na kanalu | "Netko zvoni na vrata." |
| Llanfair (mijenja se) | električna gitara i publika | "To je radio." |

**Bodovi [OBOJE]:** kulen 1000, vrijeme 600, suveniri 650, mamini pozivi 300, mini igre 650. **Ukupno 3200.**

**[BACKEND]**
- Granice: suveniri 0-13, mamaPozivi 0-12, odlicneMiniIgre 0-13. Minute ostaju 1510-10000.
- U popis mjesta dodaj `liverpool`. Tablice u bazi se ne mijenjaju.

**[FRONTEND]**
- Legenda sada traži svih 13 suvenira i svih 12 maminih poziva.
- Liverpool i bend dodaj na kartu, u trk na aerodromu i u špicu.
- Spremljene igre koje su već prošle Liverpool preskaču ga.

---

## 5. KORACI

Radi ih nakon 15. koraka iz `Ostali_Leveli.md`.

16. `[FRONTEND]` Liverpool, likovi, mini igra, koncert, glazba i nove vožnje.
17. `[OBOJE]` Bodovi, granice, testovi i prolazak cijele igre. Automatskim igračem provjeri težinu mini igre i je li rok s 13 mjesta ostvariv.

Nakon svakog koraka napiši što je napravljeno, daj naredbe za pokretanje, reci što da isprobam i čekaj "dalje". Na internet šalji tek kad ti dopustim.
