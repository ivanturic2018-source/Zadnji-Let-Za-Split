# ZADNJI LET ZA SPLIT: završna scena "Poziv iz Tokija"

Dodaj u **drugu igru** (`zadnji-let/`) kratku cutscenu koja najavljuje nastavak "Zadnji brod za Split". Mijenjaj samo ono što ova scena traži.

---

## 1. KADA SE PRIKAZUJE [FRONTEND]

Redoslijed: završetak → `Obrat` (ako ga ima) → špica (karta puta, zasluge, razglednica) → **postojeće pismo iz Tokija** → **nova scena `Poziv`** → kartica "Kraj".

- Pismo s kartom "Split - Tokio" ostaje točno kakvo je sada. Nova scena nastavlja se na njega.
- Prikazuje se nakon **svakog** od šest završetaka.
- Ne mijenja bodove, stanje, završetak ni ljestvicu.
- Traje oko 50 sekundi. Dalje se ide na E ili dodirom, a cijela se scena preskače na Esc ili "Preskoči".

---

## 2. SCENARIJ [FRONTEND]

**Natpis na crnom:** "Te iste večeri..."

### Kadar 1: kuhinja tete Kate
Snijega više nema, iza prozora bura. Na stolu su avionska karta, omotnica iz Tokija, Katin otvoreni jastučić za pečate i tegle. Na zidu je prazan čavao. Jozo stoji kraj stola, putovnicu drži u kljunu. Mama pere suđe.

- Mate: "Teta, kulen je najsporija stvar na svijetu."
- Kata: "Nisu pitali je li brz. Pitali su hoće li doći."
- Mate: "A koji kulen? Onaj prvak je... na zasluženom odmoru."

### Kadar 2: treći kulen
Kata otvara ormar. Unutra, u zraci svjetla, visi treći kulen. Kratka svečana glazba. Kata mu veže medalju.

- Kata: "Ovo je treći. U Japanu neće znati razliku."
- Mate: "To je prevara."
- Kata: "To je obitelj."

Kulen se u ovoj sceni uvijek prikazuje čitav, koliki god postotak imao igrač.

### Kadar 3: dogovor
Sve troje za stolom, Jozo na stolici.

- Mate: "Dobro. Tamo, natjecanje, natrag. Tri dana."
- Kata: "Tri dana. Kad se vratite, kuham juhu, sarmu i fritule."
- Mama: "Jesi jeo?"
- Mate: "Mama, ti ostaješ doma."
- Mama: "Naravno, sine."

Dok to govori, mama polako, ne gledajući, zatvara kofer koji je već spakiran. Mate to ne vidi.

### Kadar 4: polazak
Jutro na rivi. Mate s ruksakom ide prema autobusu za aerodrom. Jozo ide ispred njega. Iza ugla viri mamin kofer. U dnu slike, na moru, prođe mali čamac i netko s njega veselo maše. Mate ga ne pogleda.

- Mate: "Ovaj put je jednostavno. Avionom tamo, avionom natrag."
- Pripovjedač: "Bila je to lijepa misao."

### Završni natpis
Preklopna ploča iz naslova okrene se iz "ZADNJI LET" u "ZADNJI BROD", uz zvuk brodske sirene. Ispod piše:

> "ZADNJI BROD ZA SPLIT. Nastavit će se..."

Zatim se pojavi postojeća kartica "Kraj", s istim izborima kao dosad.

---

## 3. SITNI DETALJI [FRONTEND]

Ove stvari nacrtaj točno ovako:

- Jozo ima putovnicu u kljunu od prvog trenutka scene.
- Jastučić za pečate na stolu je otvoren.
- Na Jozinoj lijevoj nozi je **jedan jedini piksel** boje tog jastučića, u svim kadrovima ove scene.
- Jozo se u cijeloj sceni ne oglasi i ne napravi nijednu posebnu animaciju.

**Nijedan od ovih detalja ne smije se istaknuti:** bez zumiranja, zvuka, svjetlucanja, komentara likova ili napomene u kodu i tekstovima.

---

## 4. TEHNIKA [FRONTEND]

- Nova scena `scene/Poziv.ts` na temelju `scene/Prica.ts`, kao `Obrat.ts`. Dodaj je u popis scena u `main.ts`.
- `scene/Spica.ts` nakon pisma pokreće `Poziv`. Kartica "Kraj" prikazuje se na kraju te scene. Spremljena igra i dalje se briše kao dosad, a upis na ljestvicu mora raditi kao prije.
- Svi tekstovi i položaji idu u novu datoteku `podaci/poziv.json`.
- Sve se crta kodom, u istom pikseliziranom stilu (320x180).
- Novi zvuk: brodska sirena. Poštuje postavke glasnoće, a tekst postavku brzine.
- Mobitel: sve radi dodirom, bez novih gumba.
- Prečac za isprobavanje u `sustavi/precac.ts`: `?zavrsetak=prvak&od=poziv`. Radi samo u razvoju.
- U `podaci/poziv.json` dodaj polje `nastavakAdresa`, zasad prazno. Kad se nastavak objavi, na kartici "Kraj" pokaže se gumb "Igraj nastavak". Dok je polje prazno, gumba nema.

**[BACKEND]** Nema promjena.

---

## 5. PROVJERA

- `npm.cmd test` i `npm.cmd run provjera` prolaze.
- Dodaj test: svi govornici iz `poziv.json` postoje, a tekstovi stanu u okvir.
- Isprobaj svih šest završetaka i preskakanje scene, na računalu i na mobitelu.
- Gotovu verziju na internet šalji tek kad ti to izričito dopustim.
