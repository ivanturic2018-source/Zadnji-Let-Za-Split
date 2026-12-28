# Zadnji let za Split

**Igraj odmah, i na mobitelu:** <https://ivanturic2018-source.github.io/Zadnji-Let-Za-Split/>

2D pixel art igra na hrvatskom, nastavak igre [Zadnji bus za Split](https://ivanturic2018-source.github.io/Zadnji-Bus-Za-Split/). Drugi kulen tete Kate postao je prvak svijeta i ima kartu za zadnji let za Split prije Božića. Mate nema. Od Dublina do aerodroma u Londonu ima trinaest mjesta, jednog pijetla i premalo vremena.

- `frontend/` je cijela igra (Phaser 3, TypeScript, Vite). Radi i sama.
- `backend/` je ljestvica najboljih i primanje komentara (Express, TypeScript, SQLite).
- `feedback/` su komentari igrača; kako ih preuzeti piše u [PROCITAJ.md](feedback/PROCITAJ.md).

## Što treba

[Node.js](https://nodejs.org) 24 ili noviji. Baza je ugrađena u njega, pa se ništa drugo ne instalira.

U PowerShellu se piše `npm.cmd`, jer Windows često blokira samo `npm`. Na Macu i Linuxu piši `npm`, a `copy` zamijeni s `cp`.

## Prvo pokretanje

Naredbe kreću iz ove mape (`zadnji-let`). Datoteke `.env` se namjerno ne dijele s kodom; ako ih već imaš, preskoči naredbe `copy`.

```powershell
cd frontend
npm.cmd install
copy .env.example .env
cd ../backend
npm.cmd install
copy .env.example .env
cd ..
```

## Pokretanje igre

```powershell
cd frontend
npm.cmd run dev
```

Otvori <http://localhost:5174>. Zaustavlja se s `Ctrl+C`. Prva igra radi na portu 5173, pa obje mogu biti upaljene u isto vrijeme. Ljestvica je na internetu, zajednička za računalo i mobitel.

Bez ljestvice sve ostalo u igri radi, a umjesto nje piše "Ljestvica trenutno nije dostupna".

**Iz VS Codea:** otvori mapu `zadnji-let` i pritisni `F5`. Zaustavlja se sa `Shift+F5`.

## Kako se igra

| | Računalo | Mobitel |
|---|---|---|
| Hodanje | strelice ili A i D | gumbi sa strelicama dolje lijevo |
| Trčanje | Shift | gumb s dvostrukom strelicom |
| Razgovor i radnja | E, razmaknica ili Enter | gumb E |
| Biranje odgovora | strelice gore i dolje, pa E | gumbi gore i dolje, pa E |
| Mini igre sa sva četiri smjera | strelice ili W, A, S i D | križ sa strelicama dolje lijevo; palac može kliziti s jedne na drugu |
| Pauza | Esc | gumb za pauzu |

U svakom mjestu treba riješiti glavni problem (na jedan od tri načina), odigrati mini igru i krenuti dalje prije roka. Usput se može zaraditi sitnim poslom, pojesti nešto, naći suvenir i javiti se mami. Tko obiđe baš sve, vjerojatno će zakasniti.

Završetaka je šest, a svaki otključa novu odjeću. Skriven je i jedan tajni level; "Secret Level" u glavnom izborniku pomaže ga pronaći nakon prve prijeđene igre. Na kraju se rezultat može upisati na ljestvicu i ostaviti komentar. Oboje se može preskočiti.

Igra se sprema sama, a "Nastavi" vraća tamo gdje je Mate stao. Tko su mini igre preteške, u postavkama može uključiti lakše.

**Puni zaslon na mobitelu:** na Androidu i iPadu otvori ga prvi dodir. Safari na iPhoneu to ne dopušta stranicama, pa tamo odaberi Podijeli, zatim Dodaj na početni zaslon, i igru otvaraj s te ikone.

**Isprobavanje promjena na mobitelu** (u istoj Wi-Fi mreži): pokreni `npm.cmd run dev -- --host` i na mobitelu otvori adresu ispisanu pod `Network`. Ljestvica tako radi samo ako je pokrenuta na računalu. Dok je igra tako pokrenuta, može je otvoriti svatko u istoj mreži.

## Prečaci za isprobavanje

Rade samo uz `npm.cmd run dev`, a uz njih se ništa trajno ne sprema:

- <http://localhost:5174/?mjesto=dublin> kreće ravno u Dublinu; isto rade `belfast`, `loch-ness`, `edinburgh`, `edinburgh-podzemlje`, `manchester`, `birmingham`, `liverpool`, `llanfair`, `coopers-hill`, `swindon`, `london` i `aerodrom`. Može i `&kulen=30`, `&novac=5`, `&energija=20` ili `&minute=600`.
- <http://localhost:5174/?mjesto=dublin&uvod> kreće od odlaska aviona.
- <http://localhost:5174/?zavrsetak=legenda> kreće od završetka; isto rade `prvak`, `sin`, `medalja`, `badnjak` i `smjena`. Uz `&od=trk`, `&od=obrat`, `&od=spica` ili `&od=poziv` kreće od te scene.
- <http://localhost:5174/?tajna=putokaz> kreće od putokaza za tajni level; isto rade `gradiliste`, `cijel`, `palo` i `povratak`.
- <http://localhost:5174/?mjesto=swindon&spirala> kreće u Swindonu s kamenom koji treba za tajni level.

## Ljestvica na računalu

Treba samo za rad na backendu. U `frontend/.env` upiši `VITE_LJESTVICA=http://localhost:3002`, pa se pokreće sama uz igru. Rezultati su tada u `backend/ljestvica.db`; za praznu ljestvicu zaustavi igru i obriši tu datoteku.

## Ljestvica na internetu

Zajednička ljestvica radi na Cloudflareu, u bazi odvojenoj od prve igre. Za naredbe ispod treba prijava: `npx.cmd wrangler login` u mapi `backend`. Sve se pokreću iz te mape.

Slanje promjena na internet:

```powershell
npm.cmd run internet
```

Svi rezultati s brojevima:

```powershell
npx.cmd wrangler d1 execute zadnji-let-ljestvica --remote --config cloudflare/wrangler.jsonc --command "SELECT id, nadimak, bodovi, vrijeme_unosa FROM rezultati ORDER BY id"
```

Brisanje jednog rezultata, npr. zbog ružnog nadimka (umjesto 0 upiši njegov `id`):

```powershell
npx.cmd wrangler d1 execute zadnji-let-ljestvica --remote --config cloudflare/wrangler.jsonc --command "DELETE FROM rezultati WHERE id = 0"
```

Za vlastitu kopiju na drugom računu napravi bazu s `npx.cmd wrangler d1 create`, upiši njezin `database_id` i adresu svoje stranice u `backend/cloudflare/wrangler.jsonc`, pa pokreni `npx.cmd wrangler d1 migrations apply zadnji-let-ljestvica --remote --config cloudflare/wrangler.jsonc`.

## Postavke

Nakon promjene ponovno pokreni taj dio.

| Datoteka | Varijabla | Značenje |
|---|---|---|
| `frontend/.env` | `VITE_LJESTVICA` | adresa ljestvice |
| `backend/.env` | `PORT` | port backenda |
| `backend/.env` | `FRONTEND_ADRESA` | jedina adresa s koje se smije pristupiti ljestvici |
| `backend/.env` | `BAZA` | datoteka baze |

## Gotova verzija i objava

```powershell
cd frontend
npm.cmd run build
npm.cmd run preview
```

Datoteke su u `frontend/dist/`. Adresa ljestvice ugradi se pri izgradnji. Stranica na internetu je sadržaj te mape na grani `gh-pages`, a kod je na grani `main`.

## Provjere

U svakoj od mapa `frontend` i `backend` (testovi uspoređuju njihova pravila, pa trebaju obje):

```powershell
npm.cmd test
npm.cmd run provjera
```

Težina mini igara, izmjerena automatskim igračima, iz mape `frontend`:

```powershell
$env:VITE_TEZINA=1; npx.cmd vitest run testovi/paketi.test.ts testovi/hidroavion.test.ts testovi/nessie.test.ts testovi/kilt.test.ts testovi/podzemlje.test.ts testovi/penali.test.ts testovi/kanal.test.ts testovi/publika.test.ts testovi/slova.test.ts testovi/sir.test.ts testovi/moris.test.ts testovi/kolo.test.ts testovi/trake.test.ts testovi/blokovi.test.ts --silent=false; Remove-Item Env:VITE_TEZINA
```

## Ako nešto ne radi

- **`npm` nije prepoznat:** instaliraj Node.js i ponovno otvori terminal.
- **Port 5174 ili 3002 je zauzet:** igra ili ljestvica već radi u drugom terminalu.
- **"Ljestvica trenutno nije dostupna":** provjeri internetsku vezu i adresu u `frontend/.env`. Ako koristiš ljestvicu na računalu, na <http://localhost:3002/api/zdravlje> treba pisati `{"ok":true}`.

Puni zahtjevi su u [PROMPT.md](spisi_o_igri/PROMPT.md), [Ostali_Leveli.md](spisi_o_igri/Ostali_Leveli.md) i [Rolling_Rocks_Level.md](spisi_o_igri/Rolling_Rocks_Level.md), a odluke i ograničenja u [BILJESKE.md](spisi_o_igri/BILJESKE.md).
