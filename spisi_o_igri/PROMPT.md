# ZADNJI LET ZA SPLIT: cijeli prompt za izradu igre

Napravi kompletnu 2D pixel art igru "Zadnji let za Split", nastavak igre "Zadnji bus za Split". Svi tekstovi u igri su na hrvatskom.

**Oznake u dokumentu**
- `[FRONTEND]` = radi se u mapi `frontend/`
- `[BACKEND]` = radi se u mapi `backend/`
- `[OBOJE]` = tiče se oba dijela

**Tri najvažnija pravila**
1. Radi korak po korak prema poglavlju 16. Nakon svakog koraka stani, reci mi kako da ga isprobam i čekaj da napišem "dalje".
2. Prva igra je u mapi `zadnji-bus/`. Iz nje se uzima kod, ali se u njoj **ništa ne mijenja i ne briše**. Nova igra ide u novu mapu `zadnji-let/` pokraj nje.
3. Ako se ovaj dokument i stari kod ne slažu, vrijedi ovaj dokument.

Prije početka pročitaj `zadnji-bus/README.md` i sve tri datoteke u `zadnji-bus/spisi_o_igri/`, a zatim pregledaj `zadnji-bus/frontend/src/` i `zadnji-bus/backend/src/`.

---ivanturic2018-source/Zadnji_Let_Za_Split


## 1. TEHNOLOGIJA I PODJELA [OBOJE]

| | FRONTEND | BACKEND |
|---|---|---|
| Mapa | `zadnji-let/frontend/` | `zadnji-let/backend/` |
| Alati | Phaser 3, TypeScript, Vite | Node.js 24+, Express, TypeScript, SQLite, a na internetu Cloudflare Workers i D1 |
| Zadaća | Cijela igra: izbornik, uvod, mjesta, likovi, razgovori, mini igre, vožnje, završeci, grafika, zvuk, kontrole, postavke, spremanje, prikaz ljestvice | Samo ljestvica i komentari: primanje, provjera, računanje bodova, baza |
| Gdje se čuvaju podaci | `localStorage` u pregledniku igrača | baza (SQLite na računalu, D1 na internetu) |
| Kad se radi | Koraci 1-10 | Korak 11 |
| Port na računalu | 5174 | 3002 |

- Portovi su drukčiji nego u prvoj igri (5173 i 3001), da obje mogu raditi u isto vrijeme.
- Igra mora raditi i kad backend nije upaljen. Tada umjesto ljestvice piše "Ljestvica trenutno nije dostupna".
- Adresa backenda je u `.env` datoteci, ne u kodu.

---

## 2. ŠTO SE PREUZIMA IZ PRVE IGRE [OBOJE]

Kopiraj `zadnji-bus/` u `zadnji-let/`, ali **bez** `.git`, `node_modules`, `dist`, `.wrangler`, `.env`, `*.db` i `feedback/komentari.txt`.

**Ostaje isto, ne izmišljaj ponovno**

| Što | Gdje je u prvoj igri |
|---|---|
| Pikselizirani izgled: 320x180, cijelo uvećanje, isti stil crtanja, vlastiti font | `main.ts`, `sustavi/ekran.ts`, `grafika/` |
| Kontrole na računalu i gumbi na mobitelu | `sustavi/kontrole.ts`, `sustavi/dodir.ts`, `sucelje/gumbi.ts` |
| Puni zaslon i poruka da se mobitel okrene | `sucelje/puniZaslon.ts` |
| Glavni izbornik s istim karticama i pauza | `scene/Izbornik.ts`, `scene/Pauza.ts`, `podaci/izbornik.json` |
| Postavke: glazba, zvukovi, brzina teksta, lakše mini igre | `scene/Postavke.ts`, `sustavi/postavke.ts` |
| Ljestvica, pojedinosti putnika, upis nadimka, komentar | `scene/Ljestvica.ts`, `Putnik.ts`, `Upis.ts`, `Komentar.ts` |
| Razgovori, izbori s prikazanom cijenom, traka sa stanjem | `sucelje/`, `sustavi/razgovori.ts` |
| Tijek svake mini igre: upute, "Ajmo", igra, ocjena | `miniigre/MiniIgra.ts` |
| Tijek sitnih poslova | `poslovi/Posao.ts` |
| Spremanje, vitrina, odjeća, zvuk generiran kodom | `sustavi/` |

**Mijenja se:** priča, mjesta, likovi, razgovori, mini igre, sitni poslovi, vožnje, karta, uvod, završeci, melodije, odjeća i tajni level. Stari sadržaj koji nova igra ne koristi obriši iz `zadnji-let/`, zajedno s njegovim crtežima i testovima.

**Pazi na ovo, lako se previdi**
- **Prefiks spremanja.** Obje igre bit će na istoj adresi (`ivanturic2018-source.github.io`), pa dijele `localStorage`. U `sustavi/pohrana.ts` promijeni prefiks `zadnji-bus/` u `zadnji-let/`. Inače bi jedna igra pregazila spremljenu igru druge.
- **Znak £.** Font u `grafika/font.ts` ga nema, pa bi se prikazao kao upitnik. Nacrtaj ga.
- **Znak €** je upisan izravno u `sucelje/ponudi.ts` i `sucelje/TrakaStanja.ts`. Valuta mora ovisiti o mjestu (poglavlje 4).
- **Rok:** poruka o novom roku u `sustavi/vrijeme.ts` vezana je za Rijeku. Ovdje je za Llanfair.
- **Stare adrese i portovi** nalaze se i u `index.html`, `vite.config.js`, `.vscode/`, `.claude/`, `feedback/` i u testovima.
- **Komentari:** `feedback/preuzmi.mts` mora čitati novu bazu, ne staru.

---

## 3. PRIČA [FRONTEND]

Prošlo je pola godine od svadbe. Drugi kulen tete Kate, onaj "za svaki slučaj", poslan je na Svjetsko prvenstvo kobasica u Dublinu i **pobijedio je**. Mate (27) ga je pratio. Kulen sada ima zlatnu medalju, a teta Kata prvi put dolazi u Split na Badnjak i očekuje prvaka nasred stola.

23. prosinca u 9:40 iz Dublina kreće izravni let za Split. Mate je ovaj put deset puta provjerio ima li kulen. Ima ga. Problem je drugi: organizator je avionsku kartu kupio pobjedniku, a pobjednik je kulen. Na karti piše **"Putnik: Kulen, g."** Mate nema kartu.

Avion ode bez njih. Idući izravni je u siječnju, a sve ostalo je rasprodano. Službenica uspije prebaciti kartu na zadnji let za Split prije Božića, iz **Londona**, sutra u 15:00. Na njoj piše: "Putnik: Kulen. Pratnja: 1 osoba, 1 pijetao." Mate ima 20 €, slab mobitel i prvaka svijeta kojeg svi žele probati.

**Fore koje se ponavljaju kroz igru**
- **Kulen je slavan.** Ljudi prepoznaju njega, a ne Matu. Traže sliku s njim, pa onda i komad.
- **Mama Nediljka** zove u svakom mjestu osim na aerodromu: "Di si? Jesi jeo? Jel kulen čitav?" U pozadini se svaki put čuje nešto sumnjivo (tablica u poglavlju 6).
- **Mali avion.** U Belfastu, Edinburghu, Cooper's Hillu i Londonu iznad Mate proleti mali avion, a pilot mu veselo mahne. Mate ga ne prepozna.
- **Pijetao Jozo** ima putovnicu. Slika mu je bolja od Matine. I dalje ništa ne govori.
- **Čaj.** Što god se dogodi, netko ponudi čaj. Što je problem veći, šalica je veća.

**Dva obrata na kraju**
1. Pilot leta za Split je Stipe, vozač busa iz prve igre. "Di si, mali! Mahao sam ti nad cijelim otokom!" Prekvalificirao se. "Vozni red je vozni red, samo je sad gore."
2. Na sjedalu do Mate sjedi mama s ručkom u plastičnoj kutiji. Cijelo je vrijeme išla za njim, uvijek jedno mjesto iza, jer nije vjerovala da jede. "Jesi jeo?"

Nova igra mora biti jasna i onome tko prvu nije igrao: uvod u jednoj rečenici kaže odakle drugi kulen.

---

## 4. PRAVILA IGRE [FRONTEND]

**Stanje igrača (uvijek vidljivo na vrhu)**
- **Vrijeme:** počinje 23.12. u 9:40 po britanskom vremenu. Rok je 24.12. u 15:00, točno 1760 minuta kasnije.
- **Novi rok:** u uvodu u Llanfair stiže poruka s aerodroma: "Let kasni dva sata. Pala je pahulja." Od tada je rok 17:00, odnosno 1880 minuta.
- **Novac:** počinje na 20. Ne može ispod 0. U Dublinu se prikazuje kao €, a od Belfasta kao £. Iznos se ne mijenja, jer mijenja "po maminom tečaju".
- **Energija:** 0-100, počinje na 100.
- **Kulen:** 0-100 %, počinje na 100 %.

Vrijeme teče samo kroz radnje, ne dok igrač hoda ili razmišlja. Umjesto "svadba za" u traci piše "let za".

**Svako mjesto ide istim redom kao u prvoj igri:** uvodna scena, hodanje i razgovori, glavni problem na način A, B ili C, mini igra, karta, vožnja.

**Cijena radnji, ista kao u prvoj igri**

| Radnja | Vrijeme | Energija | Novac | Kulen |
|---|---|---|---|---|
| Osnovni zadatak mjesta (uvijek) | 30 min | 0 | 0 | 0 |
| Način A: daš kulen | 10 min | -5 | 0 | -11 % |
| Način B: pomogneš radom | 40 min | -20 | 0 | 0 |
| Način C: platiš | 20 min | -10 | -8 | 0 |
| Razgovor sa sporednim likom | 5 min | 0 | 0 | 0 |
| Javiš se mami | 5 min | 0 | 0 | 0 |
| Sitni posao (uspjeh / neuspjeh) | 20 min | -5 | +10 / +5 | 0 |
| Hrana (jednom po mjestu) | 5 min | +15 | -2 | 0 |
| Traženje suvenira | 0 | 0 | 0 | 0 |

**Mini igra:** Odlično +10 energije, Prolaz +10 min, Loše +25 min i -10 energije. Igrač uvijek ide dalje.

**Ostalo**
- Svaka vožnja daje +10 energije.
- Kad energija padne na 0, Mate zaspi i gubi 180 minuta. Prvi put ga Jozo odmah probudi.
- "Lakše mini igre" mijenjaju brzinu i broj prepreka, a pragovi za ocjenu ostaju isti.

**Doba dana (zima, kratak dan):** noć 17-7 h, zora 7-8:30, dan 8:30-15:30, zalazak 15:30-17. U traci umjesto dana u tjednu piše "23.12.", "24.12." i tako dalje.

---

## 5. RUTA I VOŽNJE [FRONTEND]

Između mjesta prikaži pikseliziranu kartu Irske i Velike Britanije s Matinom rutom, a zatim scenu vožnje: vozilo se kreće, krajolik prolazi, likovi razgovaraju i igrač bira jedan od tri odgovora. Odgovor mijenja energiju, novac ili kulen za najviše 5 i nikad ne mijenja vrijeme.

| # | Od - do | Trajanje | Vozi | Fora vožnje |
|---|---|---|---|---|
| 1 | Dublin - Belfast | 110 min | Poštarica Siobhan, poštanski kombi | Zna što je u svakom paketu po zvuku. Matu je stavila među pakete i zalijepila mu marku. |
| 2 | Belfast - Loch Ness | 90 min | Pilotkinja Maeve, stari hidroavion | "Ovo crveno svjetlo se upali kad je sve u redu." |
| 3 | Loch Ness - Edinburgh | 180 min | Hamish, turistički bus bez krova | Pada snijeg, a on uporno vodi razgled: "Lijevo vidite maglu. Desno je ista ta magla." |
| 4 | Edinburgh - Manchester | 215 min | Klan u noćnom vlaku | Dogovorili su se da će biti tiho. Sviraju tiho. Na četrdeset gajdi. |
| 5 | Manchester - Llanfair | 120 min | Nogometna ekipa "Stare kosti", kombi | Zbroj godina im je 611. Svaka tri kilometra netko mora na zahod. |
| 6 | Llanfair - Cooper's Hill | 210 min | Sirar Gareth, kombi s kolutom sira | Sir je vezan pojasom. Mate nije, jer nema više pojaseva. |
| 7 | Cooper's Hill - Swindon | 45 min | Bolničar Colin, kombi pun zavoja | Zamota Matu "za svaki slučaj". Mate izlazi kao mumija. |
| 8 | Swindon - London | 90 min | **Mate, Mini Moris**, a gospodin Sorry je suvozač | Prvi put Mate vozi. Gospodin Sorry daje upute s "ako vam nije teško" i ispriča se svakoj ovci. |
| 9 | London - aerodrom | 50 min | Kraljica osobno, zlatna kočija | Voze sporom trakom autoceste. Pretekne ih puž. "To je onaj isti", kaže Mate. |

Zbroj vožnji je 1110 minuta, pa je najbrži mogući put 1510 minuta (1110 + 10 mjesta po 40).

---

## 6. SVIH 10 LEVELA [FRONTEND]

**Mama je uvijek jedno mjesto iza Mate.** U pozadini poziva čuje se prethodno mjesto, a ona to loše objasni. Mate ništa ne posumnja, a igrač smije.

| Mamin poziv u mjestu | Što se čuje | Što mama kaže |
|---|---|---|
| Dublin | avionski motor | "To je usisavač." |
| Belfast | poštanska traka i irski razglas | "To je televizija." |
| Loch Ness | brodska sirena | "Susjed je kupio brod." |
| Edinburgh | nešto ogromno zagrgolji u vodi | "To je perilica." |
| Manchester | gajde | "To je ekspres lonac." |
| Llanfair | kiša i navijanje | "Susjedi gledaju utakmicu." |
| Cooper's Hill | razglas cijelo vrijeme čita isto dugačko ime | "Čitam recept." |
| Swindon | nešto se dugo kotrlja nizbrdo | "Pao mi je poklopac." |
| London | dvadeset automobilskih truba | "Neki svatovi." |

### LEVEL 1: DUBLIN (Irska)
- **Izgled:** rijeka i mostovi, šarena ulazna vrata, crvene ciglene kuće, božićne lampice, jutro.
- **Likovi:** poštarica Siobhan, službenica Aoife sa šaltera, Slavko iz Đakova koji ovdje živi "privremeno, deset godina".
- **Uvod:** avion odlazi pred nosom. Aoife: "Idući izravni je u siječnju."
- **Fora mjesta:** svaki drugi prolaznik je iz Hrvatske. Mate triput pokuša pitati nešto na engleskom i triput mu odgovore na hrvatskom.
- **Problem:** Siobhan vozi u Belfast, ali tek kad razvrsta brdo paketa.
  - **A:** kulen za cijelu smjenu, pa svi uskoče.
  - **B:** utovariš najteže vreće.
  - **C:** platiš hitnu dostavu, i to za sebe.
- **Mini igra "Paketi":** paketi dolaze trakom, igrač ih strelicama šalje lijevo (Slavonija), dolje (Zagreb) ili desno (Dalmacija) prema sličici na paketu. Traka ubrzava, ukupno 24 paketa. Odlično: 21 i više. Prolaz: 14-20. Loše: ispod 14.
- **Sitni posao:** udaraš žig kad paket prođe ispod ruke.
- **Hrana:** juha i kruh. **Suvenir:** mala drvena harfa.
- **Primjer:** Mate: "Excuse me, where is..." Prolaznik: "Lijevo, pa ravno. Odakle si?"

### LEVEL 2: BELFAST (Sjeverna Irska)
- **Izgled:** luka, dvije goleme žute dizalice, tvornički krovovi, more i magla.
- **Likovi:** pilotkinja Maeve, mehaničar Declan, lučka čuvarica Bronagh koja važe sve što se kreće.
- **Problem:** hidroavion je pretežak za jedan ruksak. Bronagh ne popušta ni gram.
  - **A:** kulen postane lakši za 11 %. Problem riješen matematički.
  - **B:** iskrcaš sanduke sa sidrima. "Tko šalje sidra avionom?"
  - **C:** platiš prekomjernu prtljagu za Jozu.
- **Mini igra "Hidroavion":** let udesno, držiš E za penjanje i puštaš za spuštanje. Izbjegavaj oblake s munjama, galebove i dizalice. Traje 50 sekundi. Odlično: 0-1 udarac. Prolaz: 2-4. Loše: 5 i više.
- **Događaj:** prvi put proleti mali avion i pilot maše.
- **Sitni posao:** namataš brodski konop, naizmjence lijevo i desno.
- **Hrana:** pogačice od krumpira. **Suvenir:** mornarski čvor.
- **Primjer:** Mate: "Koliko je star ovaj avion?" Maeve: "Koji dio?"

### LEVEL 3: LOCH NESS (Škotska)
- **Izgled:** tamno jezero, ruševina dvorca, borovi, planine pod snijegom, rani zalazak.
- **Likovi:** Hamish, vodič koji ne vjeruje u čudovište. Doktorica Fiona, koja ga traži 30 godina i uvijek gleda u krivu stranu. Nessie, sramežljiva i pristojna, viri iz vode čim se Fiona okrene.
- **Problem:** Hamish ne vozi dok mu netko ne donese dokaz, jer mu je dosta pitanja turista.
  - **A:** kulen namami Nessie bliže obali.
  - **B:** veslaš Fionin čamac i nosiš opremu.
  - **C:** unajmiš bolji fotoaparat.
- **Mini igra "Nessie":** strelicama pomičeš tražilo po jezeru, E slika. Nessie izviri 8 puta na kratko, a mame te trupac, patka i stara guma. Nakon svake slike fotoaparat se puni jednu sekundu. Traje 45 sekundi. Odlično: 6 i više slika. Prolaz: 3-5. Loše: ispod 3.
- **Sitni posao:** gađaš patke kruhom, da svaka dobije.
- **Hrana:** zobena kaša. **Suvenir:** kamen s uklesanom spiralom (važan za tajni level).
- **Primjer:** Fiona: "Trideset godina i ni jednog dokaza." (iza nje Nessie jede njezin sendvič)

### LEVEL 4: EDINBURGH (Škotska)
- **Izgled:** dvorac na stijeni, strme kamene ulice, večer, snijeg i jak vjetar.
- **Likovi:** Angus, poglavica klana. Kondukterka Agnes. Krojač Murdo, koji sve mjeri okom i promaši.
- **Problem:** u noćnom vlaku ima mjesta samo u vagonu klana, a Mate nije ni u jednom klanu.
  - **A:** Angus proba kulen i odmah osnuje klan MacKulen.
  - **B:** odneseš bubnjeve na vrh dvorca.
  - **C:** unajmiš kilt kod Murda.
- **Mini igra "Kilt na vjetru":** hodaš uzbrdo do kolodvora. Prije udara vjetra zastava se podigne. Tada stani i drži E da kilt ostane na mjestu. Ispod kilta su mamine duge gaće na kockice. Traje najviše 60 sekundi. Odlično: 0-1 podizanje. Prolaz: 2-4. Loše: 5 i više ili istek vremena.
- **Događaj:** mali avion preleti dvorac.
- **Sitni posao:** češljaš čupavu škotsku kravu.
- **Hrana:** keksi s maslacem. **Suvenir:** komadić tartana klana MacKulen.
- **Primjer:** Agnes: "Prezime?" Mate: "MacKulen." Agnes: "Od onih splitskih?"

### LEVEL 5: MANCHESTER (Engleska)
- **Izgled:** crvena cigla, tvornički dimnjaci, reflektori, noćna kiša u dva sloja, lokve s odrazom.
- **Likovi:** baka Doris (78), golmanica kojoj nitko nije zabio od 1987. Kapetan Trevor. Domar Nigel, koji kišu zove "suho s prekidima".
- **Fora mjesta:** čim kaže odakle je, svi misle da je Mate nogometaš. On to dvaput porekne, a treći put odustane.
- **Problem:** ekipa "Stare kosti" ide na utakmicu u Wales, ali joj nedostaje netko za penale. Jedini slobodan termin na igralištu je u pola jedan noću.
  - **A:** kulen ekipi vrati formu iz 1987.
  - **B:** opereš jedanaest blatnih dresova.
  - **C:** platiš termin.
- **Mini igra "Penali":** pet udaraca protiv bake Doris. Strelica se njiše, E bira smjer, a drugi E visinu. Doris se malo nagne na stranu na koju će skočiti. Odlično: 4-5 golova. Prolaz: 2-3. Loše: 0-1.
- **Sitni posao:** crtaš ravnu crtu na igralištu, gore i dolje.
- **Hrana:** topla pita. **Suvenir:** sudačka zviždaljka.
- **Primjer:** Trevor: "Hrvat? Penale pucaš ti." Mate: "Ja u školi nisam smio ni na klupu." Trevor: "Skroman. Svi su takvi."

### LEVEL 6: LLANFAIR (Wales)
- **Izgled:** mali kolodvor noću, lampe, brežuljci, ovce i ploča s imenom mjesta preko gotovo cijelog ekrana. Ime je stvarno: **Llanfairpwllgwyngyllgogerychwyrndrobwllllantysiliogogogoch** (58 slova).
- **Likovi:** šefica kolodvora Gwen, sirar Gareth, slikar natpisa Emrys koji ploču farba od 1994. i upravo je stigao do drugog "g".
- **Uvod:** stiže poruka o novom roku: "Let kasni dva sata. Pala je pahulja."
- **Fora mjesta:** kad razglas najavi vlak, dok izgovori ime mjesta, vlak je već otišao.
- **Problem:** vjetar je odnio slova s ploče, a Gareth ne može naći mjesto u kojem već stoji.
  - **A:** kulen Emrysu, pa ti posudi ljestve i zna napamet redoslijed.
  - **B:** pridržavaš ljestve i loviš ovce koje jedu slova.
  - **C:** kupiš rezervna slova.
- **Mini igra "Ploča":** vjetar nosi slova preko ekrana, a na ploči svijetli mjesto koje treba popuniti. Hodaš lijevo i desno i s E hvataš točno slovo. Krivo slovo oduzme dvije sekunde. Traje 60 sekundi, a nedostaje 15 slova. Odlično: svih 15. Prolaz: 9-14. Loše: ispod 9.
- **Sitni posao:** prodaješ karte i vraćaš točan ostatak.
- **Hrana:** velški kolačići. **Suvenir:** jedno slovo L, bilo je viška.
- **Primjer:** Mate: "Mama, u Llanfair... Čekaj, nazvat ću te kad pročitam."

### LEVEL 7: COOPER'S HILL (Engleska)
- **Izgled:** strmi zeleni brijeg s injem, ograde, zastavice, zora.
- **Likovi:** farmerica Mabel, bolničar Colin koji u podnožju čita novine i čeka, prvak Tom u gipsu, vrlo ponosan.
- **Objašnjenje u igri:** ljudi ovdje stvarno trče nizbrdo za kolutom sira. Danas je "zimski trening".
- **Problem:** Colin vozi u Swindon, ali tek kad trening završi, a nitko ne želi trčati prvi.
  - **A:** kulen umjesto sira. Odjednom svi trče.
  - **B:** pokosiš i pograbljaš stazu.
  - **C:** platiš startninu i kacigu.
- **Mini igra "Kolut sira":** trčiš nizbrdo za sirom koji ubrzava. E je skok preko krtičnjaka i bala, a dolje je kolut ispod ograda. Traje 45 sekundi. Odlično: 0-1 pad. Prolaz: 2-4. Loše: 5 i više.
- **Događaj:** mali avion preleti brijeg, pilot navija.
- **Sitni posao:** motaš zavoj i staneš točno na oznaci.
- **Hrana:** tost sa sirom. **Suvenir:** drveni kolut sira.
- **Primjer:** Mate: "Koja je nagrada?" Mabel: "Sir." Mate: "A u trgovini?" Mabel: "Tamo nema brijega."

### LEVEL 8: SWINDON, KRUŽNI TOK (Engleska) - Mini Moris
- **Izgled:** stvarni "čarobni" kružni tok: pet malih kružnih tokova oko jednog velikog. Benzinska, živice, prometni znakovi koji si proturječe.
- **Likovi:**
  - **Gospodin Archibald Sorry:** visok i tanak kao kišobran, riđi zalisci, polucilindar i žuta kabanica. Vozi kombi za sladoled usred zime. Toliko je pristojan da izaziva zastoje.
  - **Penny:** mehaničarka na benzinskoj.
  - **Prometnik Clive:** u sredini kružnog toka je od ljeta, jer ne zna kako izaći.
- **Mini Moris:** mali stari auto kojem je ime Moris. Mini je jer je malen. Tamnoplav, krem krov i jedna vrata druge boje. Volan je na desnoj strani, pa Mate prvo sjedne na suvozačko mjesto i čeka. Nacrtaj izvorni auto, bez oznaka marke i logotipa.
- **Problem:** Penny posuđuje Morisa samo onome tko pobijedi gospodina Sorryja u utrci oko kružnog toka. On ne želi utrku, ali ne zna odbiti. Prije toga Moris mora upaliti.
  - **A:** kulen Penny, pa ona popravi motor u dvije minute.
  - **B:** guraš Morisa dok ne upali.
  - **C:** platiš novi akumulator.
- **Mini igra "Mini Moris":** pogled odozgo, cesta dolazi prema tebi.
  - Lijevo i desno skreću, gore je gas, dolje kočnica, a E truba.
  - Vozi se **lijevom** stranom. Tko prijeđe na desnu, tomu dolaze auti u susret.
  - Na stazi je pet kružnih otoka, a obilaze se s lijeve strane. Krivi smjer se broji kao udarac.
  - Gospodin Sorry se utrkuje u kombiju za sladoled. Kad mu zatrubiš, ispriča se i makne se. Truba ima tri punjenja.
  - Na cesti su rupe, ježevi na pješačkom prijelazu i lokve na kojima se kliže.
  - Traje oko 60 sekundi. Odlično: prvi na cilju i najviše 2 udarca. Prolaz: prvi s više udaraca ili najviše 3 sekunde iza. Loše: sve ostalo.
  - Lakše: šira cesta i Sorry propušta svakog ježa.
- **Nakon utrke** Sorryjev kombi se pokvari, pa moli Matu za prijevoz. Tako idu zajedno u London (vožnja 8).
- **Sitni posao:** palicom propuštaš aute s one strane gdje je duži red.
- **Hrana:** čaj iz termosice. **Suvenir:** mali prometni znak "Možda lijevo".
- **Primjer:** Mate: "Dobar dan, ja sam Mate." Sorry: "Sorry." Mate: "Ništa, ništa." Sorry: "Ne, to mi je prezime."

### LEVEL 9: LONDON, BUCKINGHAMSKA PALAČA (Engleska)
- **Izgled:** crveni kat-busevi, toranj sa satom, velika palača s balkonom, vrtovi, a unutra zlatna dvorana s lusterima.
- **Likovi:**
  - **Kraljica Elizabeta III.:** izmišljena kraljica (vidi poglavlje 15). Duhovita, brza na jeziku i umorna od protokola. Najviše voli svoje kokoši.
  - **Batler Percival:** nije se nasmijao od 1974.
  - **Gardist Graham:** ne smije se pomaknuti, pa odgovara samo treptanjem.
  - **Lady Henrietta:** kraljevska kokoš. Jozo se zaljubi na prvi pogled.
- **Uvod:** Moris na silaznici ostane bez kočnica i kroz živicu uleti u kraljičin vrt. Gospodin Sorry se ispriča tako temeljito da ih odvedu na razgovor.
- **Problem:** na dvoru je božićni ples i nitko ne izlazi dok kraljica ne zapleše. Ona neće, jer su svi plesovi dosadni. Percival bez razloga ne pušta nikoga do nje.
  - **A:** kulen prođe kraljevsko kušanje. Kušač zatraži još jedno mišljenje, svoje.
  - **B:** ispolira se 300 srebrnih žličica.
  - **C:** platiš oštećenu živicu.
- **Mini igra "Kolo na dvoru":** Mate nauči kraljicu i cijeli dvor plesati kolo. Ritam igra: četiri strelice dolaze u ritmu, pritisni pravu na crti. Traje 45 sekundi. Odlično: preko 85 % pogodaka. Prolaz: 55-85 %. Loše: ispod 55 %. Lakše: sporije i samo dvije strelice.
- **Nakon plesa** kraljica Jozu proglasi vitezom. Od tada u igri piše **"Sir Jozo"** i na glavi ima mali šljem. Matu nitko ne spominje.
- **Događaj:** mali avion preleti balkon. Kraljica mahne. Pilot mahne. Mate mahne prekasno.
- **Sitni posao:** slažeš žličice po veličini.
- **Hrana:** sendvič s krastavcem, bez korice i bez smisla. **Suvenir:** kraljevska žličica za čaj.
- **Primjer:** Percival: "Imate li pozivnicu?" Mate: "Imam kulen." Percival: (prvi put od 1974. podigne obrvu)

### LEVEL 10: LONDONSKI AERODROM
- **Izgled:** velika staklena dvorana, preklopna ploča s letovima, ogromna jelka, redovi ljudi koji pristojno čekaju iako ne znaju na što.
- **Likovi:** zaštitarka Beverly, spremač Winston koji zna sve prečace, glas s razglasa koji mijenja izlaz svake dvije minute.
- **Problem:** na kontroli Beverly pita je li kulen tekućina. Mate: "Bio bi da je ljeto." Dok oni raspravljaju, kulen ode krivom trakom.
  - **A:** ostaviš uzorak "za laboratorij". Laboratorij žvače.
  - **B:** pomogneš složiti sve plastične ladice.
  - **C:** platiš brzu kontrolu.
- **Mini igra "Pokretne trake":** pogled odozgo na labirint traka za prtljagu. Strelicama trčiš, a trake te guraju. Stigni do kulena prije nego što ga ukrcaju za Sydney. Traje najviše 60 sekundi. Odlično: ispod 35 sekundi. Prolaz: 35-60. Loše: istek vremena, pa ga Jozo izvuče sam.
- **Kraj:** trk od izlaza 1 do izlaza 99, scena bez izazova. Usput se pojave likovi iz svih ranijih mjesta, a gospodin Sorry drži vrata i svima se ispričava.
- **Mama ovdje ne zove.** Mate prvi put sam nazove nju. Mobitel zazvoni negdje blizu.
- **Sitni posao:** spajaš kolica za prtljagu u vlak.
- **Hrana:** sendvič, jedini popust u povijesti aerodroma. **Suvenir:** privjesak za kofer "HITNO, OTPRILIKE".
- **Primjer:** Beverly: "Jeste li sami pakirali torbu?" Mate: "Mama." Beverly: "Onda je sve unutra."

---

## 7. TAJNI LEVEL: STONEHENGE U IZGRADNJI [FRONTEND]

**Ideja:** Mate dođe u godinu 2500. prije Krista, dok se Stonehenge još gradi. Majstor radi kao svaki majstor: kasni, ide na pauzu i kaže "to vam je do petka".

**Kako se otključava (sve u istoj igri)**
1. U Loch Nessu uzmi suvenir "kamen s uklesanom spiralom".
2. U Swindonu prije mini igre tri puta pritisni radnju kod kamena usred kružnog toka:
   - "Dobar dan, kamene."
   - "Kamen je topao. U prosincu."
   - "Kamen je zabrujao. Negdje je netko viknuo: Pauza!"
3. Nakon mini igre, a prije vožnje za London, u magli se pojavi putokaz **"STONEHENGE, U IZGRADNJI"**. Igrač bira: "Skreni" ili "Nemam ja vremena za ovo".

Bez kamena sa spiralom drugi kamen kaže samo: "Kamen je kamen. Ti kasniš."

**Posebna pravila:** vrijeme stoji i energija ne pada ispod 1. Ništa odavde ne ulazi u brojače, bodove ni ljestvicu. Igra se sprema kao da je Mate u Swindonu. Tehnički to radi isto kao Varaždin u prvoj igri (`sustavi/tajna.ts`, `sustavi/trag.ts`).

**Izgled:** ravnica, golemi kameni blokovi, skele od drva, krijesovi, zvijezde, tanak okvir od špiljskih crteža oko ekrana. Jozo nosi malu krunu od hrasta i svi mu se klanjaju. Nitko ne objašnjava zašto.

**Likovi:** majstor Grom, šegrt Kamenko koji radi sve, druidica Rosa koja vidi budućnost, ali samo vremensku prognozu ("Kiša." Uvijek je u pravu).

**Mini igra "Blokovi":** pogled odozgo na polje s kvadratićima. Guraš tri kamena bloka na označena mjesta, a E vraća blok na početak. Raspored mora uvijek biti rješiv. Traje 90 sekundi. Odlično: 3 bloka, +20 energije. Prolaz: 2 bloka, +10 energije. Loše: 0-1, bez dodatka.

**Posljedice**
- **Odlično:** Stonehenge je danas čitav. U Londonu svi kažu: "Jesi vidio Stonehenge? Ko nov." U špici je nacrtan dovršen.
- **Inače:** Mate se na kraju nasloni na jedan kamen. On padne, pa drugi, pa treći. Grom: "Ma tako je i bolje. Moderno."
- **Nagrada u svakom slučaju:** "kameni žeton". Jednom u igri, nakon ocjene "Prolaz" ili "Loše", možeš ponoviti mini igru i vrijedi bolji rezultat.
- U svakom završetku uđe majstor Grom s ekipom: "Došli smo dovršiti. Rekli smo do petka."

**Mamin poziv:** Mama: "Di si?" Mate: "Na gradilištu. Prije Krista." Mama: "A jesu ti dali jest?"

U izborniku "Secret Level" radi kao u prvoj igri: vidi se od početka, zaključan je do prvog završetka, a zatim pokazuje ova tri koraka.

---

## 8. ZAVRŠECI [FRONTEND]

Provjeravaj ovim redom i uzmi prvi koji odgovara. "Na vrijeme" znači najviše 1880 minuta nakon zadnje mini igre.

**Glavna fora završetaka:** na Badnjak se posti, pa kulen nitko ne smije probati do ponoći. Cijela obitelj sjedi za bakalarom i gleda u kulen.

| # | Naziv | Uvjet | Što se dogodi |
|---|---|---|---|
| 1 | Legenda (tajni) | Na vrijeme, kulen 80 % i više, svih 10 suvenira, svih 9 maminih poziva | Kraljica i svi likovi s puta dolaze na Rivu. U ponoć cijeli Split odbrojava do prvog reza. |
| 2 | Prvak na stolu | Na vrijeme, kulen 60 % i više | Kulen stoji nasred stola pod staklenim zvonom. Teta Kata plače, a kaže da je to od luka. |
| 3 | Dobar sin | Na vrijeme, kulen 20-59 % | Teta Kata: "Bio je veći." Mate: "Putovanja mijenjaju." |
| 4 | Čuvar medalje | Na vrijeme, kulen ispod 20 % | Mate svečano preda medalju i špagu. Špaga ide u okvir, pokraj one prve. |
| 5 | Badnjak na izlazu 99 | Kasni, kulen 20 % i više | Let je otišao. Mama izvadi stolnjak i aerodrom dobije najbolju ponoćnu večeru u povijesti. |
| 6 | Noćna smjena | Kasni, kulen ispod 20 % | Mate do jutra pere podove s Winstonom, a Sir Jozo pokazuje gdje je ostalo mokro. |

**Redoslijed scena**
- **Tko stigne na vrijeme:** trk do izlaza, zatim avion s oba obrata iz poglavlja 3, pa završetak u Splitu.
- **Tko zakasni:** mama ga nađe na izlazu 99, završetak 5 ili 6, a u zoru Stipe doleti izvanrednim letom. Mate svejedno stigne kući na božićni ručak.
- Ako je igrač propustio tri mamina poziva ili više, mama ima dodatnu rečenicu o tome.
- **Odjavna špica:** karta puta, odluke igrača i bodovi. Na kraju stiže pismo: kulen je pozvan na prvenstvo u Tokiju. Na karti piše "Putnik: Kulen, g."

---

## 9. UVODNA PRIČA [FRONTEND]

Pokreće se nakon "Nova igra", isto kao u prvoj igri: kadrovi s preklopnim satom, dalje na E ili dodirom, preskakanje na Esc ili "Preskoči".

| Sat | Prizor | Tekst (smiješ ga doraditi, najviše dva kratka retka) |
|---|---|---|
| 07:10 | Hotelska soba u Dublinu, kulen s medaljom na jastuku, Mate na podu | "Dublin. Drugi kulen tete Kate, onaj sa svadbe, postao je prvak svijeta. Mate ga prati kući." |
| 08:30 | Mate pakira, Jozo gleda | "Kulen je u ruksaku. Mate je provjerio deset puta. Ovaj put ništa nije zaboravio." |
| 09:20 | Šalter na aerodromu | "Karta je plaćena i mjesto je do prozora. Samo što na karti piše: Putnik, Kulen, g." |
| 09:36 | Avion polijeće, pilot maše | "Idući izravni let je u siječnju. Zadnji let za Split prije Božića kreće iz Londona, sutra u 15:00." |
| 09:39 | "Tvoj cilj" s četiri ikone | u London do roka, sačuvaj kulen, imaš 20 €, čuvaj energiju |

---

## 10. GLAVNI IZBORNIK, POSTAVKE I KONTROLE [FRONTEND]

**Glavni izbornik** ima iste kartice, istim redom: **Nova igra, Nastavi, Secret Level, Ljestvica, Suveniri i završeci, Matina odjeća, Postavke.** Naslov na preklopnoj ploči je "ZADNJI LET / ZA SPLIT". U pozadini je aerodrom u snijegu. Opise ispod kartica napiši nanovo, u istom duhu.

**Postavke** su iste: glazba, zvukovi, brzina teksta, lakše mini igre. Ako ih igrač u novoj igri još nije mijenjao, a postoje spremljene iz prve igre (`zadnji-bus/postavke`), preuzmi njih.

**Kontrole** su iste, na računalu i na mobitelu:

| | Računalo | Mobitel |
|---|---|---|
| Hodanje | strelice ili A i D | gumbi sa strelicama |
| Trčanje | Shift | gumb s dvostrukom strelicom |
| Razgovor i radnja | E, razmaknica ili Enter | gumb E |
| Biranje odgovora | strelice gore i dolje, pa E | gumbi gore i dolje, pa E |
| Pauza | Esc | gumb za pauzu |

- Mini igre koriste samo ove tipke. Svaka mora biti potpuno igriva i gumbima na mobitelu, a upute imaju zasebnu inačicu za dodir (`uputeDodir`).
- Na mobitelu se igra vodoravno. Uspravan mobitel zaustavi igru i pokaže: "Okreni mobitel. Avion za Split leti samo vodoravno."

**Matina odjeća:** osnovni komplet je zimska jakna preko bijele košulje, a svaki završetak otključa jedan novi: Legenda - viteški oklop, Prvak na stolu - svečano odijelo s medaljom, Dobar sin - božićni džemper tete Kate, Čuvar medalje - kilt klana MacKulen, Badnjak na izlazu 99 - pilotska uniforma, Noćna smjena - fluorescentni prsluk.

**Mali dodatak za stare igrače:** ako u `localStorage` postoji `zadnji-bus/zbirka` s bar jednim završetkom, otključaj i komplet "Ljetna košulja" s opisom "Iz onih vremena kad je bilo toplo." Podatke prve igre samo čitaj, nikad ih ne mijenjaj.

---

## 11. IZGLED I GRAFIKA [FRONTEND]

- Isti pikselizirani stil kao u prvoj igri: 320x180, `pixelArt: true`, jake boje, tamni obrubi, tri sloja pozadine koja se pomiču različitom brzinom. Mate i Jozo moraju biti prepoznatljivi.
- Mate: 16x24 piksela, zimska jakna, ruksak iz kojeg viri kulen s malom medaljom. Kulen se i dalje smanjuje kako ga nestaje.
- Palete: Irska smaragdna i ciglena, Škotska ljubičasta, tamnozelena i snježna, Manchester čelična i crvena, Wales zelen i škriljast, engleska sela meko zelena, London crven, zlatan i siv.
- Snijeg u Loch Nessu i Edinburghu, inje u Cooper's Hillu, kiša u Manchesteru i noću.
- Pilot u malom avionu vidi se samo kao obris s kapom koji maše.
- Sve je nacrtano kodom, a PNG istog imena u `public/slike/` i dalje zamijeni crtež.

## 12. ZVUK [FRONTEND]

- Sve je generirano kodom i originalno. Ne koristi postojeće pjesme, himne ni melodije iz filmova i serija.
- Nova melodija za svaki kraj: Irska (frula i brzi ritam), Škotska (gajde), Engleska (vedra koračnica), Wales (harfa), dvor (kolo na čembalu), aerodrom (mirna, sa zvončićima).
- Svaka mini igra ima svoju bržu melodiju, kao u prvoj igri. Novi zvukovi: truba Morisa, gajde koje se ispuhuju, avion, zvono aerodromskog razglasa.
- Zvuk se pali tek nakon prvog pritiska igrača.

## 13. SPREMANJE [FRONTEND]

- Isto kao u prvoj igri: samo se sprema pri dolasku u mjesto, nakon svake radnje i nakon mini igre. "Nastavi" vraća tamo gdje je Mate stao.
- Suveniri, završeci i odjeća ostaju i nakon nove igre.
- Oštećena spremljena igra ponudi novu, a ne sruši se.
- Prefiks u `localStorage` je `zadnji-let/`.

---

## 14. LJESTVICA I BODOVI [OBOJE]

Nova igra ima **svoju** ljestvicu. Rezultati prve igre ostaju gdje jesu i ne miješaju se s novima.

**Bodovi**

| Stavka | Bodovi | Najviše |
|---|---|---|
| Kulen | 10 po postotku | 1000 |
| Dolazak prije roka (17:00) | 2 po minuti, najviše 300 minuta | 600 |
| Suveniri | 50 po komadu | 500 |
| Mamini pozivi | 25 po javljanju | 225 |
| Mini igre "Odlično" | 50 po igri | 500 |
| **Ukupno** | | **2825** |

Tko kasni, dobiva 0 bodova za vrijeme.

### Što radi [FRONTEND]
- Računa bodove samo za prikaz u špici.
- Nakon špice nudi upis nadimka, pa komentar. Oboje se može preskočiti.
- Prikazuje ljestvicu i pojedinosti svakog putnika po mjestima (`api/ljestvica.ts`, `scene/Ljestvica.ts`, `scene/Putnik.ts`).
- Čeka odgovor najviše 5 sekundi. Bez backenda sve ostalo u igri radi.
- Nadimak prikazuje samo kao običan tekst.

### Što radi [BACKEND]

| Ruta | Zadaća |
|---|---|
| `GET /api/zdravlje` | vraća `{ "ok": true }` |
| `POST /api/rezultati` | provjeri podatke, sam izračuna bodove, spremi i vrati bodove i mjesto |
| `GET /api/rezultati?koliko=100` | najbolji po bodovima, kod istih bodova prvi je onaj s manje minuta |
| `POST /api/komentari` | spremi komentar, nitko ga ne može čitati preko interneta |

```json
{
  "nadimak": "Mate",
  "minute": 1790,
  "kulen": 78,
  "suveniri": 1,
  "mamaPozivi": 1,
  "odlicneMiniIgre": 1,
  "put": { "dublin": { "nacin": "B", "ocjena": "odlicno", "suvenir": true, "mama": true } }
}
```

**Provjere prije spremanja**
- nadimak: 2-15 znakova, samo slova, brojke, razmak, crtica i podvlaka
- minute: cijeli broj 1510-10000, kulen: 0-100, suveniri: 0-10, mamaPozivi: 0-9, odlicneMiniIgre: 0-10
- put: samo poznata mjesta (`dublin`, `belfast`, `loch-ness`, `edinburgh`, `manchester`, `llanfair`, `coopers-hill`, `swindon`, `london`, `aerodrom`), a mora se slagati s brojkama
- neispravni podaci vraćaju status 400 i jasnu poruku na hrvatskom

**Baza:** iste tablice kao u prvoj igri, `rezultati` i `komentari`.

**Sigurnost:** upiti samo s parametrima, najviše 10 slanja u minuti s iste adrese, najviše 2 kB po slanju, CORS samo za dopuštene adrese, bez registracije i osobnih podataka.

**Na internetu (Cloudflare)**
- Novi Worker `zadnji-let-ljestvica` i **nova** D1 baza istog imena. U `wrangler.jsonc` ne smije ostati `database_id` prve igre.
- U `ratelimits` stavi novi `namespace_id` (npr. `1002`), da igre ne dijele ograničenje slanja.
- `FRONTEND_ADRESE`: `https://ivanturic2018-source.github.io,http://localhost:5174`
- Prijavu u Cloudflare, stvaranje baze i slanje na internet radim ja ili ti tek kad ti to izričito dopustim. Daj mi točne naredbe.

---

## 15. HUMOR, LIKOVI I KVALITETA KODA [OBOJE]

**Humor**
- Topao i domaći, na račun situacija i navika, u istom duhu kao prva igra. Najbolje fore su kratke i ozbiljno izgovorene.
- Bez politike, religijskih sukoba, rata i vrijeđanja naroda. Izbjegni izlizane stereotipe: nema pijanih Iraca, škrtih Škota ni ruganja naglascima.
- Dublin je u Irskoj, a ne u Ujedinjenom Kraljevstvu. Ako to netko u igri pogriješi, cijela ulica uzdahne u isti glas.
- Stranci govore hrvatski kao da je preveden. Engleske riječi koristi rijetko, i samo one koje svatko razumije.

**Likovi**
- Svi likovi su izmišljeni. Nijedan ne smije izgledom, imenom ni ponašanjem podsjećati na stvarnu osobu ni na lik iz filma, serije ili stripa. To vrijedi i za kraljicu Elizabetu III. i za gospodina Sorryja.
- Vozila, trgovine, klubovi i avioprijevoznici su bez stvarnih marki, grbova i logotipa.
- Svaki glavni lik ima barem 6 rečenica, sporedni barem 3.

**Kod**
- Svi razgovori, mjesta, likovi i brojke su u JSON datotekama, ne u kodu.
- Kod mora proći `npm run provjera` i `npm test` bez grešaka nakon svakog koraka.
- Testovi za: vrijeme i oba roka, valutu po mjestu, odabir završetka, bodove (isti u igri i u backendu), spremanje, novi prefiks i rješivost mini igre "Blokovi".
- Težinu svake mini igre izmjeri automatskim igračem s 0,2 sekunde zakašnjenja i javi mi rezultat. "Odlično" ne smije biti ni nemoguće ni zajamčeno.
- Zadrži prečace za isprobavanje: `?mjesto=london`, `?zavrsetak=legenda`, `?tajna=...`. Rade samo u razvoju i ništa trajno ne spremaju.
- Ako nešto nije jasno, odaberi jednostavnije rješenje i reci mi što si odabrao.

---

## 16. KORACI

**[FRONTEND]**
1. Kopija projekta u `zadnji-let/`, novo ime, portovi i prefiks spremanja, glavni izbornik i Mate koji hoda kroz Dublin.
2. Uvodna priča, nova pravila, rok, valuta i karta. Cijeli Dublin, mini igra "Paketi" i prva vožnja.
3. Belfast i Loch Ness, mini igre "Hidroavion" i "Nessie".
4. Edinburgh i Manchester, mini igre "Kilt na vjetru" i "Penali".
5. Llanfair i Cooper's Hill, mini igre "Ploča" i "Kolut sira", novi rok.
6. Swindon, mini igra "Mini Moris" i zajednička vožnja s gospodinom Sorryjem.
7. London i palača, mini igra "Kolo na dvoru" i vožnja kočijom.
8. Aerodrom, mini igra "Pokretne trake", trk, oba obrata, svih 6 završetaka i špica.
9. Tajni level Stonehenge i mini igra "Blokovi".
10. Melodije i zvukovi, svi sitni poslovi, vitrina, odjeća, provjera na mobitelu i brisanje starog sadržaja.

**[BACKEND]**

11. Nova baza, pravila, provjere i testovi, prvo na računalu.

**[OBOJE]**

12. Spajanje ljestvice s igrom, Cloudflare uz moje dopuštenje, prolazak cijele igre od Dublina do Splita, novi README i BILJESKE. Objava na GitHub Pages tek kad ti kažem, u novi repozitorij, a ne u stari.

Mjesta koja još nisu gotova neka do svog koraka pokažu karticu "Ovdje se još gradi", da se igra ne sruši.

**Nakon svakog koraka**
- napiši što je napravljeno i koje su datoteke nove
- daj mi točne naredbe za pokretanje (na Windowsima, `npm.cmd`)
- reci mi što da isprobam
- stani i čekaj da napišem "dalje"

**Kreni samo s korakom 1.**
