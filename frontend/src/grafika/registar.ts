import type Phaser from 'phaser';
import slike from 'virtual:slike';
import likovi from '../podaci/likovi.json';
import { odabrana } from '../sustavi/odjeca';
import * as aerodrom from './aerodrom';
import * as belfast from './belfast';
import * as birmingham from './birmingham';
import * as coopers from './coopersHill';
import * as dublin from './dublin';
import * as edinburgh from './edinburgh';
import * as irska from './irska';
import { nacrtajKartu } from './karta';
import * as liverpool from './liverpool';
import * as llanfair from './llanfair';
import * as loch from './loch';
import * as london from './london';
import * as manchester from './manchester';
import {
  BROJ_KADROVA_MATE,
  nacrtajJozu,
  nacrtajKulen,
  nacrtajKulenURuksaku,
  nacrtajMatu,
  nacrtajPortretJoze,
} from './likovi';
import { nacrtajNebo } from './nebo';
import { nacrtajOsobu, nacrtajPortret, type Izgled } from './osobe';
import { nacrtajPortretMate, STILOVI } from './odjeca';
import { KADAR_OKRET, PLOCICA, nacrtajPlocicu, nacrtajPlocu } from './ploca';
import { Platno } from './platno';
import * as podzemlje from './podzemlje';
import * as posta from './posta';
import * as poziv from './poziv';
import * as putem from './putem';
import * as split from './split';
import * as stonehenge from './stonehenge';
import * as swindon from './swindon';
import * as sucelje from './sucelje';
import * as terminal from './terminal';
import * as uvod from './uvod';
import * as vitrina from './vitrina';

interface Slika {
  sirina: number;
  visina: number;
  /** Kadrovi stoje u jednom redu, slijeva nadesno. */
  kadrova?: number;
  crtaj: (p: Platno, kadar: number) => void;
}

export const PLOCA_IZBORNIKA = { sirina: 168, visina: 138, nosac: 6 };
export const PLOCA_PAUZE = { sirina: 128, visina: 67, nosac: 52 };
export const PLOCA_POSTAVKI = { sirina: 216, visina: 118, nosac: 24 };
export const PLOCA_RAZGOVORA = { sirina: 304, visina: 50, nosac: 3 };
export const PLOCA_IZBORA = { sirina: 304, visina: 74, nosac: 3 };
export const PLOCA_KOMENTARA = { sirina: 304, visina: 138, nosac: 3 };
export const PLOCA_KARTE = { sirina: 128, visina: 64, nosac: 3 };
export const PLOCA_SPICE = { sirina: 138, visina: 74, nosac: 12 };

/** Viseća ploča, ista kao u izborniku, u zadanoj veličini. */
function ploca({ sirina, visina, nosac }: { sirina: number; visina: number; nosac: number }): Slika {
  return { sirina, visina: visina + nosac, crtaj: (p) => nacrtajPlocu(p, sirina, visina, nosac) };
}

/** Zgrada ili lampa i zasebna slika njezinih svjetala, koja se pali navečer. */
function saSvjetlima(
  ime: string,
  sirina: number,
  visina: number,
  crtaj: Slika['crtaj'],
  svjetla: Slika['crtaj'],
): Record<string, Slika> {
  return { [ime]: { sirina, visina, crtaj }, [`${ime}-svjetla`]: { sirina, visina, crtaj: svjetla } };
}

/** Dublinska kuća s vratima zadane boje, npr. "kuca-crvena". */
function kucaUNizu(vrata: dublin.Vrata): Record<string, Slika> {
  return saSvjetlima(`kuca-${vrata}`, 60, 92, (p) => dublin.nacrtajKucu(p, vrata), dublin.nacrtajSvjetlaKuce);
}

/**
 * Sve slike u igri. Ključ je ujedno ime PNG datoteke: kad u public/slike postoji
 * npr. "mate.png" istih dimenzija, igra koristi nju umjesto crteža iz koda.
 */
const SLIKE: Record<string, Slika> = {
  mate: { sirina: 16, visina: 24, kadrova: BROJ_KADROVA_MATE, crtaj: (p, kadar) => nacrtajMatu(p, kadar, STILOVI[odabrana()]) },
  jozo: { sirina: 16, visina: 16, kadrova: 4, crtaj: nacrtajJozu },
  'portret-jozo': { sirina: 32, visina: 32, crtaj: nacrtajPortretJoze },
  kulen: { sirina: 12, visina: 6, crtaj: nacrtajKulen },
  'kulen-ruksak': { sirina: 4, visina: 9, crtaj: nacrtajKulenURuksaku },

  'nebo-zalazak': { sirina: 320, visina: 180, crtaj: (p) => nacrtajNebo(p, 'zalazak') },
  'nebo-noc': { sirina: 320, visina: 180, crtaj: (p) => nacrtajNebo(p, 'noc') },
  'nebo-zora': { sirina: 320, visina: 180, crtaj: (p) => nacrtajNebo(p, 'zora') },
  'nebo-dan': { sirina: 320, visina: 180, crtaj: (p) => nacrtajNebo(p, 'dan') },
  'nebo-kisa': { sirina: 320, visina: 180, crtaj: (p) => nacrtajNebo(p, 'kisa') },
  oblak: { sirina: 48, visina: 20, kadrova: 2, crtaj: putem.nacrtajOblak },

  avion: { ...aerodrom.AVION, kadrova: 3, crtaj: aerodrom.nacrtajAvion },
  'aerodrom-daleko': { sirina: 320, visina: 180, crtaj: aerodrom.nacrtajDaleko },
  'aerodrom-pista': { sirina: 320, visina: 180, crtaj: aerodrom.nacrtajPistu },
  'snijeg-na-ploci': { sirina: PLOCA_IZBORNIKA.sirina, visina: 11, crtaj: (p) => aerodrom.nacrtajSnijegNaPloci(p, PLOCA_IZBORNIKA.sirina) },
  'kolica-kulen': { sirina: 36, visina: 36, crtaj: aerodrom.nacrtajKolica },

  'dublin-daleko': { sirina: 500, visina: 180, crtaj: (p) => dublin.nacrtajDaleko(p, 500) },
  'dublin-sredina': { sirina: 760, visina: 180, crtaj: (p) => dublin.nacrtajSredinu(p, 760) },
  'dublin-tlo': { sirina: 1200, visina: 180, crtaj: (p) => dublin.nacrtajTlo(p, 1200) },
  ...kucaUNizu('crvena'),
  ...kucaUNizu('zuta'),
  ...kucaUNizu('plava'),
  ...kucaUNizu('zelena'),
  ...kucaUNizu('ljubicasta'),
  'aerodrom-dublin': { sirina: 144, visina: 78, crtaj: dublin.nacrtajAerodrom },
  ...saSvjetlima('juha', 94, 74, dublin.nacrtajJuhu, dublin.nacrtajSvjetlaJuhe),
  ...saSvjetlima('posta', 152, 82, dublin.nacrtajPostu, dublin.nacrtajSvjetlaPoste),
  ...saSvjetlima('lampa-dublin', 30, 66, dublin.nacrtajLampu, dublin.nacrtajSvjetloLampe),
  lampice: { sirina: 96, visina: 16, kadrova: 2, crtaj: dublin.nacrtajLampice },
  jelka: { sirina: 47, visina: 80, kadrova: 2, crtaj: dublin.nacrtajJelku },
  paketi: { sirina: 58, visina: 38, crtaj: dublin.nacrtajPakete },
  sanducic: { sirina: 15, visina: 26, crtaj: dublin.nacrtajSanducic },
  'kombi-posta': { ...dublin.KOMBI_POSTA, crtaj: (p) => dublin.nacrtajKombi(p, false) },
  'kombi-posta-vozi': { ...dublin.KOMBI_POSTA, crtaj: (p) => dublin.nacrtajKombi(p, true) },
  'stol-zig': { sirina: 28, visina: 24, crtaj: posta.nacrtajStolZig },
  'traka-zig': { sirina: 320, visina: 22, crtaj: posta.nacrtajTrakuZig },
  'ruka-zig': { sirina: 30, visina: 32, kadrova: 2, crtaj: posta.nacrtajRukuZig },
  'paket-zig': { sirina: 30, visina: 20, crtaj: posta.nacrtajPaketZaZig },
  otisak: { sirina: 15, visina: 13, crtaj: posta.nacrtajOtisak },
  sortirnica: { sirina: 320, visina: 180, crtaj: posta.nacrtajSortirnicu },
  zavjesa: { sirina: 48, visina: 36, crtaj: posta.nacrtajZavjesu },
  'paket-traka': { sirina: 28, visina: 22, kadrova: 3, crtaj: posta.nacrtajPaket },
  naljepnica: { sirina: 14, visina: 14, kadrova: 3, crtaj: posta.nacrtajNaljepnicu },
  'suvenir-dublin': { sirina: 32, visina: 32, crtaj: posta.nacrtajHarfu },
  'irska-daleko': { sirina: putem.KRUG, visina: 180, crtaj: irska.nacrtajDaleko },
  'irska-sredina': { sirina: putem.KRUG, visina: 180, crtaj: irska.nacrtajSredinu },
  'putokaz-belfast': { sirina: 64, visina: 46, crtaj: (p) => dublin.nacrtajPutokaz(p, 'Belfast', '167 km') },
  'putokaz-edinburgh': { sirina: 64, visina: 46, crtaj: (p) => dublin.nacrtajPutokaz(p, 'Edinburgh', '270 km', 12) },

  'belfast-daleko': { sirina: 500, visina: 180, crtaj: (p) => belfast.nacrtajDaleko(p, 500) },
  'belfast-sredina': { sirina: 760, visina: 180, crtaj: (p) => belfast.nacrtajSredinu(p, 760) },
  'belfast-tlo': { sirina: 1200, visina: 180, crtaj: (p) => belfast.nacrtajTlo(p, 1200) },
  'kontejneri-luka': { sirina: 96, visina: 56, crtaj: belfast.nacrtajKontejnere },
  ...saSvjetlima('lucka-kucica', 96, 66, belfast.nacrtajKucicu, belfast.nacrtajSvjetlaKucice),
  radionica: { sirina: 132, visina: 76, crtaj: belfast.nacrtajRadionicu },
  'skladiste-sidra': { sirina: 120, visina: 70, crtaj: belfast.nacrtajSkladiste },
  'sanduci-sidra': { sirina: 76, visina: 39, crtaj: belfast.nacrtajSanduke },
  pogacice: { sirina: 65, visina: 54, crtaj: belfast.nacrtajPogacice },
  bitva: { sirina: 22, visina: 14, crtaj: belfast.nacrtajBitvu },
  konop: { sirina: 43, visina: 18, crtaj: belfast.nacrtajKonop },
  vaga: { sirina: 64, visina: 52, crtaj: belfast.nacrtajVagu },
  hidroavion: { ...belfast.HIDROAVION, kadrova: 2, crtaj: belfast.nacrtajHidroavion },
  avioncic: { sirina: 52, visina: 28, kadrova: 2, crtaj: belfast.nacrtajAvioncic },
  oluja: { sirina: 54, visina: 46, kadrova: 2, crtaj: belfast.nacrtajOlujniOblak },
  'dizalica-let': { sirina: 44, visina: 140, crtaj: belfast.nacrtajDizalicuLet },
  'more-luka': { sirina: putem.KRUG, visina: 180, crtaj: (p) => belfast.nacrtajLuckoMore(p, putem.KRUG) },
  'mali-avion': { ...belfast.MALI_AVION, kadrova: 2, crtaj: belfast.nacrtajMaliAvion },
  bubanj: { sirina: 136, visina: 108, crtaj: belfast.nacrtajBubanj },
  'suvenir-belfast': { sirina: 32, visina: 32, crtaj: belfast.nacrtajCvor },

  'loch-daleko': { sirina: 500, visina: 180, crtaj: (p) => loch.nacrtajDaleko(p, 500) },
  'loch-sredina': { sirina: 760, visina: 180, crtaj: (p) => loch.nacrtajSredinu(p, 760) },
  'loch-tlo': { sirina: 1200, visina: 180, crtaj: (p) => loch.nacrtajTlo(p, 1200) },
  'skotska-daleko': { sirina: putem.KRUG, visina: 180, crtaj: (p) => loch.nacrtajDaleko(p, putem.KRUG) },
  'skotska-sredina': { sirina: putem.KRUG, visina: 180, crtaj: loch.nacrtajPutSredina },
  'cesta-snijeg': { sirina: putem.KRUG, visina: 180, crtaj: loch.nacrtajCestuSnijeg },
  'let-daleko': { sirina: putem.KRUG, visina: 180, crtaj: loch.nacrtajLetDaleko },
  'let-sredina': { sirina: putem.KRUG, visina: 180, crtaj: loch.nacrtajLetSredina },
  'let-oblaci': { sirina: putem.KRUG, visina: 180, crtaj: loch.nacrtajLetOblake },
  bor: { sirina: 46, visina: 76, crtaj: loch.nacrtajBor },
  kasa: { sirina: 60, visina: 52, crtaj: loch.nacrtajKasu },
  'sator-fiona': { sirina: 84, visina: 50, crtaj: loch.nacrtajSator },
  teleskop: { sirina: 25, visina: 32, crtaj: loch.nacrtajTeleskop },
  camac: { sirina: 64, visina: 21, crtaj: loch.nacrtajCamac },
  'kiosk-razgled': { sirina: 78, visina: 60, crtaj: loch.nacrtajKiosk },
  patke: { sirina: 50, visina: 18, crtaj: loch.nacrtajPatke },
  patka: { sirina: 17, visina: 13, kadrova: 2, crtaj: loch.nacrtajPatku },
  razgled: { ...loch.RAZGLED, crtaj: loch.nacrtajRazgled },
  nessie: { sirina: 44, visina: 40, kadrova: 4, crtaj: loch.nacrtajNessie },
  'portret-nessie': { sirina: 32, visina: 32, crtaj: loch.nacrtajPortretNessie },
  mamac: { sirina: 36, visina: 30, kadrova: 3, crtaj: loch.nacrtajMamac },
  jezero: { sirina: 320, visina: 180, crtaj: loch.nacrtajJezero },
  'suvenir-loch-ness': { sirina: 32, visina: 32, crtaj: loch.nacrtajKamenSpiralu },

  'edinburgh-daleko': { sirina: 500, visina: 180, crtaj: (p) => edinburgh.nacrtajDaleko(p, 500) },
  'edinburgh-sredina': { sirina: 760, visina: 180, crtaj: (p) => edinburgh.nacrtajSredinu(p, 760) },
  'edinburgh-tlo': { sirina: 1200, visina: 180, crtaj: (p) => edinburgh.nacrtajTlo(p, 1200) },
  ...saSvjetlima('kamenica-tamna', 70, 106, (p) => edinburgh.nacrtajKamenicu(p, false), edinburgh.nacrtajSvjetlaKamenice),
  ...saSvjetlima('kamenica-svijetla', 70, 106, (p) => edinburgh.nacrtajKamenicu(p, true), edinburgh.nacrtajSvjetlaKamenice),
  ...saSvjetlima('krojacnica', 104, 84, edinburgh.nacrtajKrojacnicu, edinburgh.nacrtajSvjetlaKrojacnice),
  ...saSvjetlima('kiosk-vlak', 92, 68, edinburgh.nacrtajKiosk, edinburgh.nacrtajSvjetlaKioska),
  keksi: { sirina: 64, visina: 54, crtaj: edinburgh.nacrtajKekse },
  zastava: { sirina: 40, visina: 72, kadrova: 4, crtaj: edinburgh.nacrtajZastavu },
  bubnjevi: { sirina: 64, visina: 46, crtaj: edinburgh.nacrtajBubnjeve },
  krava: { sirina: 78, visina: 50, kadrova: 2, crtaj: edinburgh.nacrtajKravu },
  'krava-velika': { ...edinburgh.VELIKA_KRAVA, kadrova: 2, crtaj: edinburgh.nacrtajVelikuKravu },
  cupa: { sirina: 22, visina: 22, kadrova: 2, crtaj: edinburgh.nacrtajCupu },
  cesalj: { sirina: 34, visina: 15, crtaj: edinburgh.nacrtajCesalj },
  'putokaz-kolodvor': { sirina: 60, visina: 52, crtaj: edinburgh.nacrtajPutokaz },
  'putokaz-engleska': { sirina: 64, visina: 46, crtaj: (p) => dublin.nacrtajPutokaz(p, 'Engleska', 'red počinje', 40) },
  'vlak-klana': { ...edinburgh.VLAK, kadrova: 2, crtaj: edinburgh.nacrtajVlak },
  'pruga-snijeg': { sirina: putem.KRUG, visina: 180, crtaj: edinburgh.nacrtajPrugu },
  ...saSvjetlima('uspon', edinburgh.USPON.sirina, edinburgh.USPON.visina, edinburgh.nacrtajUspon, edinburgh.nacrtajSvjetlaUspona),
  'mate-kilt': { ...edinburgh.MATE_KILT, crtaj: edinburgh.nacrtajMatuUKiltu },
  'suvenir-edinburgh': { sirina: 32, visina: 32, crtaj: edinburgh.nacrtajKomadicTartana },

  'podzemlje-daleko': { sirina: 500, visina: 180, crtaj: (p) => podzemlje.nacrtajDaleko(p, 500) },
  'podzemlje-sredina': { sirina: 740, visina: 180, crtaj: (p) => podzemlje.nacrtajSredinu(p, 740) },
  'podzemlje-tlo': { sirina: 1120, visina: 180, crtaj: (p) => podzemlje.nacrtajTlo(p, 1120) },
  rampa: { sirina: 92, visina: 92, crtaj: podzemlje.nacrtajRampu },
  ...saSvjetlima('stube-podzemlje', 100, 122, podzemlje.nacrtajStube, podzemlje.nacrtajSvjetloStuba),
  ...saSvjetlima('lampa-podzemlje', 20, 31, podzemlje.nacrtajLampu, podzemlje.nacrtajSvjetloLampe),
  perike: { sirina: 96, visina: 100, crtaj: podzemlje.nacrtajPerike },
  slatkisi: { sirina: 68, visina: 54, crtaj: podzemlje.nacrtajSlatkise },
  'hectorov-kut': { sirina: 104, visina: 94, crtaj: podzemlje.nacrtajHectorovKut },
  bacve: { sirina: 46, visina: 49, crtaj: podzemlje.nacrtajBacve },
  'stalak-svijeca': { sirina: 52, visina: 42, crtaj: podzemlje.nacrtajStalak },
  'ploca-izlaz': { sirina: 58, visina: 52, crtaj: podzemlje.nacrtajPloca },
  'kutije-svijeca': { sirina: 60, visina: 51, crtaj: podzemlje.nacrtajKutije },
  'vrata-prolazi': { sirina: 92, visina: 124, crtaj: podzemlje.nacrtajVrata },
  riksa: { ...podzemlje.RIKSA, crtaj: podzemlje.nacrtajRiksu },
  'stari-grad': { sirina: putem.KRUG, visina: 180, crtaj: podzemlje.nacrtajStariGrad },
  'pod-podzemlje': { sirina: 20, visina: 20, kadrova: 3, crtaj: podzemlje.nacrtajPod },
  'zid-podzemlje': { sirina: 20, visina: 20, kadrova: 2, crtaj: podzemlje.nacrtajZid },
  'gajde-dio': { sirina: 16, visina: 16, kadrova: 3, crtaj: podzemlje.nacrtajDio },
  'lampa-gore': { sirina: 12, visina: 14, kadrova: 2, crtaj: podzemlje.nacrtajLampuOdozgo },
  'izlaz-podzemlje': { sirina: 20, visina: 20, crtaj: podzemlje.nacrtajIzlaz },
  'zid-svijece': { sirina: 320, visina: 165, crtaj: podzemlje.nacrtajZidSvijeca },
  'svijeca-red': { sirina: 30, visina: 54, kadrova: 2, crtaj: podzemlje.nacrtajSvijecuReda },
  'suvenir-podzemlje': { sirina: 32, visina: 32, crtaj: podzemlje.nacrtajSvijecnjak },

  'manchester-daleko': { sirina: 500, visina: 180, crtaj: (p) => manchester.nacrtajDaleko(p, 500) },
  'manchester-sredina': { sirina: 760, visina: 180, crtaj: (p) => manchester.nacrtajSredinu(p, 760) },
  'manchester-tlo': { sirina: 1200, visina: 180, crtaj: (p) => manchester.nacrtajTlo(p, 1200) },
  ...saSvjetlima('tvornica', 150, 106, manchester.nacrtajTvornicu, manchester.nacrtajSvjetlaTvornice),
  ...saSvjetlima('niz-kuca', 121, 86, manchester.nacrtajNizKuca, manchester.nacrtajSvjetlaNiza),
  ...saSvjetlima('klub', 132, 76, manchester.nacrtajKlub, manchester.nacrtajSvjetlaKluba),
  ...saSvjetlima('reflektor', 43, 122, manchester.nacrtajReflektor, manchester.nacrtajSvjetloReflektora),
  pite: { sirina: 64, visina: 54, crtaj: manchester.nacrtajPite },
  'ograda-igraliste': { sirina: 110, visina: 48, crtaj: manchester.nacrtajOgradu },
  dresovi: { sirina: 108, visina: 44, crtaj: manchester.nacrtajDresove },
  'kolica-crta': { sirina: 28, visina: 22, crtaj: manchester.nacrtajKolicaZaCrtu },
  'kombi-kosti': { ...manchester.KOMBI_KOSTI, crtaj: (p) => manchester.nacrtajKombi(p, false) },
  'kombi-kosti-vozi': { ...manchester.KOMBI_KOSTI, crtaj: (p) => manchester.nacrtajKombi(p, true) },
  zahod: { sirina: 28, visina: 50, crtaj: manchester.nacrtajZahod },
  'engleska-daleko': { sirina: putem.KRUG, visina: 180, crtaj: manchester.nacrtajEngleskuDaleko },
  'engleska-sredina': { sirina: putem.KRUG, visina: 180, crtaj: manchester.nacrtajEngleskuSredinu },
  stadion: { sirina: 320, visina: 180, crtaj: manchester.nacrtajStadion },
  'doris-gol': { ...manchester.DORIS_NA_GOLU, kadrova: 4, crtaj: manchester.nacrtajDoris },
  lopta: { sirina: 11, visina: 11, kadrova: 3, crtaj: manchester.nacrtajLoptu },
  travnjak: { sirina: 320, visina: 128, crtaj: manchester.nacrtajTravnjak },
  'suvenir-manchester': { sirina: 32, visina: 32, crtaj: manchester.nacrtajZvizdaljku },

  'birmingham-daleko': { sirina: 500, visina: 180, crtaj: (p) => birmingham.nacrtajDaleko(p, 500) },
  'birmingham-sredina': { sirina: 780, visina: 180, crtaj: (p) => birmingham.nacrtajSredinu(p, 780) },
  'birmingham-tlo': { sirina: 1240, visina: 180, crtaj: (p) => birmingham.nacrtajTlo(p, 1240) },
  ...saSvjetlima('skladiste-kanal', 132, 108, birmingham.nacrtajSkladiste, birmingham.nacrtajSvjetlaSkladista),
  ...saSvjetlima('restoran-priya', 126, 98, birmingham.nacrtajRestoran, birmingham.nacrtajSvjetlaRestorana),
  ...saSvjetlima('neon-ulica', 108, 100, birmingham.nacrtajNeon, birmingham.nacrtajSvjetlaNeona),
  zastoj: { sirina: 101, visina: 54, crtaj: birmingham.nacrtajZastoj },
  'stol-praline': { sirina: 64, visina: 54, crtaj: birmingham.nacrtajPraline },
  'most-kanal': { sirina: 140, visina: 70, crtaj: birmingham.nacrtajMost },
  ...saSvjetlima('kucica-ustava', 80, 74, birmingham.nacrtajKucicu, birmingham.nacrtajSvjetlaKucice),
  vitao: { sirina: 100, visina: 46, crtaj: birmingham.nacrtajVitao },
  'uski-brod': { sirina: 150, visina: 24, crtaj: (p) => birmingham.nacrtajBrod(p, 1) },
  'uski-brod-2': { sirina: 150, visina: 24, crtaj: (p) => birmingham.nacrtajBrod(p, 0) },
  'kombi-curry': { ...birmingham.KOMBI_CURRY, crtaj: (p) => birmingham.nacrtajKombi(p, false) },
  'kombi-curry-vozi': { ...birmingham.KOMBI_CURRY, crtaj: (p) => birmingham.nacrtajKombi(p, true) },
  'brod-gore': { sirina: 47, visina: 15, kadrova: 3, crtaj: birmingham.nacrtajBrodOdozgo },
  'patka-gore': { sirina: 13, visina: 12, kadrova: 2, crtaj: birmingham.nacrtajPatku },
  'vrata-ustave': { sirina: 8, visina: 24, crtaj: birmingham.nacrtajVrata },
  'uz-kanal': { sirina: 25, visina: 25, kadrova: 4, crtaj: birmingham.nacrtajUzKanal },
  'kuhinja-praline': { sirina: 320, visina: 165, crtaj: birmingham.nacrtajKuhinju },
  kotao: { sirina: 104, visina: 55, crtaj: birmingham.nacrtajKotao },
  pralinka: { sirina: 26, visina: 35, kadrova: 3, crtaj: birmingham.nacrtajPralinku },
  'suvenir-birmingham': { sirina: 32, visina: 32, crtaj: birmingham.nacrtajKljuc },

  'llanfair-daleko': { sirina: 500, visina: 180, crtaj: (p) => llanfair.nacrtajDaleko(p, 500) },
  'llanfair-sredina': { sirina: 760, visina: 180, crtaj: (p) => llanfair.nacrtajSredinu(p, 760) },
  'llanfair-tlo': { sirina: 1200, visina: 180, crtaj: (p) => llanfair.nacrtajTlo(p, 1200) },
  'wales-daleko': { sirina: putem.KRUG, visina: 180, crtaj: (p) => llanfair.nacrtajDaleko(p, putem.KRUG) },
  'wales-sredina': { sirina: putem.KRUG, visina: 180, crtaj: (p) => llanfair.nacrtajSredinu(p, putem.KRUG) },
  ...saSvjetlima('kucica-wales', 86, 75, llanfair.nacrtajKucicu, llanfair.nacrtajSvjetlaKucice),
  ...saSvjetlima('kolodvor-wales', 144, 82, llanfair.nacrtajKolodvor, llanfair.nacrtajSvjetlaKolodvora),
  'ploca-ime': { ...llanfair.PLOCA_IMENA, crtaj: (p) => llanfair.nacrtajPlocuImena(p, llanfair.RUPE_U_MJESTU) },
  'ploca-cijela': { ...llanfair.PLOCA_IMENA, crtaj: (p) => llanfair.nacrtajPlocuImena(p, []) },
  ljestve: { sirina: 32, visina: 46, crtaj: llanfair.nacrtajLjestve },
  razglas: { sirina: 29, visina: 65, kadrova: 2, crtaj: llanfair.nacrtajRazglas },
  'ovca-slovo': { sirina: 41, visina: 24, kadrova: 2, crtaj: llanfair.nacrtajOvcu },
  kolacici: { sirina: 64, visina: 54, crtaj: llanfair.nacrtajKolacice },
  'vlak-wales': { ...llanfair.LOKALNI_VLAK, crtaj: llanfair.nacrtajLokalniVlak },
  'kombi-sir': { ...llanfair.KOMBI_SIR, crtaj: (p) => llanfair.nacrtajKombiSir(p, false) },
  'kombi-sir-vozi': { ...llanfair.KOMBI_SIR, crtaj: (p) => llanfair.nacrtajKombiSir(p, true) },
  'ploca-igra': { sirina: 320, visina: 160, crtaj: llanfair.nacrtajPlocuIgre },
  'plocica-slovo': { sirina: 19, visina: 23, crtaj: llanfair.nacrtajSlovnuPlocicu },
  'pult-karte': { sirina: 320, visina: 78, crtaj: llanfair.nacrtajPult },
  novcic: { sirina: 13, visina: 13, crtaj: llanfair.nacrtajNovcic },
  'suvenir-llanfair': { sirina: 32, visina: 32, crtaj: llanfair.nacrtajSlovoL },

  'putokaz-coopers': { sirina: 64, visina: 46, crtaj: (p) => dublin.nacrtajPutokaz(p, "Cooper's", 'Hill') },
  'coopers-daleko': { sirina: 500, visina: 180, crtaj: (p) => coopers.nacrtajDaleko(p, 500) },
  'coopers-sredina': { sirina: 760, visina: 180, crtaj: (p) => coopers.nacrtajSredinu(p, 760) },
  'coopers-tlo': { sirina: 1200, visina: 180, crtaj: (p) => coopers.nacrtajTlo(p, 1200) },
  'sela-daleko': { sirina: putem.KRUG, visina: 180, crtaj: (p) => coopers.nacrtajDaleko(p, putem.KRUG) },
  ...saSvjetlima('farma', 114, 84, coopers.nacrtajFarmu, coopers.nacrtajSvjetlaFarme),
  zastavice: { sirina: 112, visina: 74, crtaj: coopers.nacrtajZastavice },
  sirevi: { sirina: 58, visina: 40, crtaj: coopers.nacrtajSireve },
  tost: { sirina: 64, visina: 54, crtaj: coopers.nacrtajTost },
  'klupa-tom': { sirina: 60, visina: 24, crtaj: coopers.nacrtajKlupu },
  'sator-colin': { sirina: 88, visina: 58, crtaj: coopers.nacrtajSator },
  'kosara-zavoji': { sirina: 30, visina: 24, crtaj: coopers.nacrtajKosaru },
  'visoka-trava': { sirina: 78, visina: 40, crtaj: coopers.nacrtajVisokuTravu },
  start: { sirina: 74, visina: 60, crtaj: coopers.nacrtajStart },
  'kombi-zavoji': { ...coopers.KOMBI_ZAVOJI, crtaj: (p) => coopers.nacrtajKombi(p, false) },
  'kombi-zavoji-vozi': { ...coopers.KOMBI_ZAVOJI, crtaj: (p) => coopers.nacrtajKombi(p, true) },
  'mate-zavoj-1': { sirina: 16, visina: 24, kadrova: 2, crtaj: (p, kadar) => coopers.nacrtajUmotanogMatu(p, kadar, 1) },
  'mate-zavoj-2': { sirina: 16, visina: 24, kadrova: 2, crtaj: (p, kadar) => coopers.nacrtajUmotanogMatu(p, kadar, 2) },
  'portret-mumija': { sirina: 32, visina: 32, crtaj: coopers.nacrtajPortretMumije },
  padina: { sirina: 320, visina: 180, crtaj: coopers.nacrtajPadinu },
  'busen-inje': { sirina: 14, visina: 8, kadrova: 3, crtaj: coopers.nacrtajBusen },
  krticnjak: { sirina: 24, visina: 22, kadrova: 2, crtaj: coopers.nacrtajKrticnjak },
  'bala-inje': { sirina: 26, visina: 21, crtaj: coopers.nacrtajBalu },
  'ograda-sir': { sirina: 26, visina: 40, crtaj: coopers.nacrtajOgradu },
  'kolut-sira': { sirina: 25, visina: 25, kadrova: 4, crtaj: coopers.nacrtajKolut },
  'mate-kolut': { sirina: 17, visina: 17, kadrova: 4, crtaj: coopers.nacrtajMatinKolut },
  'stol-zavoj': { sirina: 320, visina: 84, crtaj: coopers.nacrtajStolZavoja },
  smotak: { sirina: 27, visina: 27, kadrova: 2, crtaj: coopers.nacrtajSmotak },
  'suvenir-coopers-hill': { sirina: 32, visina: 32, crtaj: coopers.nacrtajDrveniSir },

  'swindon-daleko': { sirina: 500, visina: 180, crtaj: (p) => swindon.nacrtajDaleko(p, 500) },
  'swindon-sredina': { sirina: 760, visina: 180, crtaj: (p) => swindon.nacrtajSredinu(p, 760) },
  'swindon-tlo': { sirina: 1200, visina: 180, crtaj: (p) => swindon.nacrtajTlo(p, 1200) },
  'znakovi-lijevo': { sirina: 46, visina: 76, crtaj: (p) => swindon.nacrtajZnakove(p, 0) },
  'znakovi-upitno': { sirina: 46, visina: 76, crtaj: (p) => swindon.nacrtajZnakove(p, 1) },
  ...saSvjetlima('benzinska', 150, 85, swindon.nacrtajBenzinsku, swindon.nacrtajSvjetlaBenzinske),
  ...saSvjetlima('radionica-penny', 104, 76, swindon.nacrtajRadionicu, swindon.nacrtajSvjetlaRadionice),
  termosica: { sirina: 62, visina: 44, crtaj: swindon.nacrtajTermosicu },
  'otok-clive': { sirina: 150, visina: 46, crtaj: swindon.nacrtajOtok },
  palica: { sirina: 21, visina: 24, crtaj: swindon.nacrtajPalicu },
  zivica: { sirina: 76, visina: 28, crtaj: swindon.nacrtajZivicu },
  'sorry-kombi': { ...swindon.SORRY_KOMBI, crtaj: swindon.nacrtajSorryKombi },
  moris: { ...swindon.MORIS_VOZILO, crtaj: (p) => swindon.nacrtajMorisa(p, false) },
  'moris-vozi': { ...swindon.MORIS_VOZILO, crtaj: (p) => swindon.nacrtajMorisa(p, true) },
  livada: { sirina: 320, visina: 180, crtaj: swindon.nacrtajLivadu },
  'moris-gore': { sirina: 20, visina: 30, kadrova: 3, crtaj: swindon.nacrtajMorisaOdozgo },
  'auto-gore': { sirina: 20, visina: 30, kadrova: 4, crtaj: swindon.nacrtajAutoUSusret },
  'sorry-gore': { sirina: 24, visina: 36, kadrova: 2, crtaj: swindon.nacrtajKombiOdozgo },
  jez: { sirina: 15, visina: 13, kadrova: 3, crtaj: swindon.nacrtajJeza },
  'rupa-gore': { sirina: 18, visina: 12, crtaj: swindon.nacrtajRupu },
  'lokva-gore': { sirina: 33, visina: 14, crtaj: swindon.nacrtajLokvu },
  'otok-gore': { sirina: 45, visina: 45, crtaj: swindon.nacrtajOtokOdozgo },
  raskrizje: { sirina: 320, visina: 164, crtaj: swindon.nacrtajRaskrizje },
  'autic-red': { sirina: 15, visina: 10, kadrova: 4, crtaj: swindon.nacrtajAuticZaRed },
  'suvenir-swindon': { sirina: 32, visina: 32, crtaj: swindon.nacrtajMozdaLijevo },

  'london-daleko': { sirina: 500, visina: 180, crtaj: (p) => london.nacrtajDaleko(p, 500) },
  'london-sredina': { sirina: 760, visina: 180, crtaj: (p) => london.nacrtajSredinu(p, 760) },
  'london-tlo': { sirina: 1200, visina: 180, crtaj: (p) => london.nacrtajTlo(p, 1200) },
  'zivica-probijena': { sirina: 154, visina: 57, crtaj: london.nacrtajProbijenuZivicu },
  'grm-kokos': { sirina: 46, visina: 60, crtaj: london.nacrtajGrmKokos },
  sendvici: { sirina: 64, visina: 55, crtaj: london.nacrtajSendvice },
  strazarnica: { sirina: 34, visina: 64, crtaj: london.nacrtajStrazarnicu },
  'kokosinjac-dvor': { sirina: 54, visina: 58, crtaj: london.nacrtajKokosinjac },
  henrietta: { sirina: 21, visina: 16, kadrova: 2, crtaj: london.nacrtajHenriettu },
  'portret-henrietta': { sirina: 32, visina: 32, crtaj: london.nacrtajPortretHenriette },
  ...saSvjetlima('palaca-london', 318, 133, london.nacrtajPalacu, london.nacrtajSvjetlaPalace),
  ...saSvjetlima('dvorana', 496, 147, london.nacrtajDvoranu, london.nacrtajSvjetlaDvorane),
  // Na balkonu se vidi samo do ograde.
  'kraljica-balkon': { sirina: 16, visina: 17, crtaj: (p) => nacrtajOsobu(p, likovi.kraljica.izgled as Izgled, 0) },
  'cembalo-dvor': { sirina: 68, visina: 40, crtaj: london.nacrtajCembalo },
  'stol-zlicice': { sirina: 66, visina: 44, crtaj: london.nacrtajStolZlicica },
  prijestolje: { sirina: 58, visina: 64, crtaj: london.nacrtajPrijestolje },
  'dvorana-ples': { sirina: 320, visina: 180, crtaj: london.nacrtajPlesnuDvoranu },
  'strelica-kola': { sirina: 17, visina: 17, kadrova: 5, crtaj: london.nacrtajStrelicuKola },
  'pladanj-zlicice': { sirina: 320, visina: 82, crtaj: london.nacrtajPladanjZlicica },
  'zlicica-red': { sirina: 17, visina: 55, kadrova: 8, crtaj: london.nacrtajZlicicu },
  'kocija-zlatna': { ...london.KOCIJA, kadrova: 2, crtaj: london.nacrtajKociju },
  'london-kotrlja': { sirina: putem.KRUG, visina: 180, crtaj: (p) => london.nacrtajDaleko(p, putem.KRUG) },
  predgradje: { sirina: putem.KRUG, visina: 180, crtaj: london.nacrtajPredgradje },
  autocesta: { sirina: putem.KRUG, visina: 180, crtaj: london.nacrtajAutocestu },
  'suvenir-london': { sirina: 32, visina: 32, crtaj: london.nacrtajKraljevskuZlicicu },

  'stonehenge-daleko': { sirina: 480, visina: 180, crtaj: (p) => stonehenge.nacrtajDaleko(p, 480) },
  'stonehenge-sredina': { sirina: 720, visina: 180, crtaj: (p) => stonehenge.nacrtajSredinu(p, 720) },
  'stonehenge-tlo': { sirina: 1090, visina: 180, crtaj: (p) => stonehenge.nacrtajTlo(p, 1090) },
  'krug-gradnja': { sirina: 202, visina: 98, crtaj: stonehenge.nacrtajKrug },
  'stup-kamen': { ...stonehenge.STUP, crtaj: stonehenge.nacrtajStup },
  'nadvoj-kamen': { sirina: 112, visina: 14, crtaj: stonehenge.nacrtajNadvoj },
  'rupa-stup': { sirina: 26, visina: 14, crtaj: stonehenge.nacrtajRupu },
  krijes: { sirina: 32, visina: 37, kadrova: 3, crtaj: stonehenge.nacrtajKrijes },
  baraka: { sirina: 88, visina: 60, crtaj: stonehenge.nacrtajBaraku },
  valjci: { sirina: 80, visina: 37, crtaj: stonehenge.nacrtajValjke },
  oltar: { sirina: 44, visina: 24, crtaj: stonehenge.nacrtajOltar },
  'pauza-ekipe': { sirina: 108, visina: 39, crtaj: stonehenge.nacrtajPauzu },
  nacrt: { sirina: 34, visina: 38, crtaj: stonehenge.nacrtajNacrt },
  'okvir-spilja': { sirina: 320, visina: 165, crtaj: stonehenge.nacrtajOkvir },
  'jozo-hrast': { sirina: 16, visina: 16, kadrova: 4, crtaj: (p, kadar) => { nacrtajJozu(p, kadar); stonehenge.dodajHrastovuKrunu(p); } },
  'portret-jozo-hrast': { sirina: 32, visina: 32, crtaj: (p) => { nacrtajPortretJoze(p); stonehenge.dodajHrastPortretu(p); } },
  'putokaz-stonehenge': { sirina: 105, visina: 68, crtaj: stonehenge.nacrtajPutokaz },
  magla: { sirina: 640, visina: 128, crtaj: stonehenge.nacrtajMaglu },
  'kamen-otok': { sirina: 22, visina: 31, kadrova: 3, crtaj: stonehenge.nacrtajKamenOtoka },
  'polje-blokovi': { sirina: 320, visina: 180, crtaj: stonehenge.nacrtajPolje },
  'stijena-polje': { sirina: 20, visina: 28, kadrova: 2, crtaj: stonehenge.nacrtajStijenu },
  'blok-kamen': { sirina: 20, visina: 26, kadrova: 2, crtaj: stonehenge.nacrtajBlok },
  'mjesto-blok': { sirina: 20, visina: 20, kadrova: 2, crtaj: stonehenge.nacrtajMjesto },
  'suvenir-stonehenge': { sirina: 32, visina: 32, crtaj: stonehenge.nacrtajZeton },
  razglednica: { ...stonehenge.RAZGLEDNICA, kadrova: 2, crtaj: stonehenge.nacrtajRazglednicu },

  'liverpool-daleko': { sirina: 520, visina: 180, crtaj: (p) => liverpool.nacrtajDaleko(p, 520) },
  'liverpool-sredina': { sirina: 806, visina: 180, crtaj: (p) => liverpool.nacrtajSredinu(p, 806) },
  'liverpool-tlo': { sirina: 1290, visina: 180, crtaj: (p) => liverpool.nacrtajTlo(p, 1290) },
  ...saSvjetlima('skladiste-dok', 132, 108, liverpool.nacrtajSkladiste, liverpool.nacrtajSvjetlaSkladista),
  'red-fanova': { sirina: 138, visina: 38, crtaj: liverpool.nacrtajRed },
  'stol-pite': { sirina: 64, visina: 54, crtaj: liverpool.nacrtajPite },
  'dizalica-dok': { sirina: 104, visina: 121, crtaj: liverpool.nacrtajDizalicu },
  'bus-turneja': { ...liverpool.BUS, crtaj: (p) => liverpool.nacrtajBus(p, false) },
  'bus-turneja-vozi': { ...liverpool.BUS, crtaj: (p) => liverpool.nacrtajBus(p, true) },
  ...saSvjetlima('dvorana-koncert', 520, 147, liverpool.nacrtajDvoranu, liverpool.nacrtajSvjetlaDvorane),
  zvucnik: { sirina: 46, visina: 76, crtaj: liverpool.nacrtajZvucnik },
  'bubnjevi-mags': { sirina: 76, visina: 42, crtaj: liverpool.nacrtajBubnjeve },
  pojacala: { sirina: 50, visina: 40, crtaj: liverpool.nacrtajPojacala },
  'bar-caj': { sirina: 66, visina: 50, crtaj: liverpool.nacrtajBar },
  'stalak-reflektor': { sirina: 30, visina: 47, crtaj: liverpool.nacrtajStalak },
  'gomila-gore': { ...liverpool.GOMILA, kadrova: 2, crtaj: liverpool.nacrtajGomilu },
  'pozornica-gore': { sirina: 50, visina: 140, crtaj: liverpool.nacrtajPozornicuOdozgo },
  'transparent-gore': { sirina: 12, visina: 37, crtaj: liverpool.nacrtajTransparent },
  'maramica-gore': { sirina: 16, visina: 15, crtaj: liverpool.nacrtajMaramicu },
  'pozornica-koncert': { sirina: 320, visina: 180, crtaj: liverpool.nacrtajPozornicu },
  'prvi-red': { sirina: 320, visina: 50, kadrova: 2, crtaj: liverpool.nacrtajPrviRed },
  gitara: { sirina: 24, visina: 11, kadrova: 2, crtaj: liverpool.nacrtajGitaru },
  mikrofon: { sirina: 6, visina: 23, crtaj: liverpool.nacrtajMikrofon },
  'suvenir-liverpool': { sirina: 32, visina: 32, crtaj: liverpool.nacrtajTrzalicu },

  'terminal-daleko': { sirina: 640, visina: 180, crtaj: (p) => terminal.nacrtajDaleko(p, 640) },
  'terminal-sredina': { sirina: 896, visina: 180, crtaj: (p) => terminal.nacrtajSredinu(p, 896) },
  'terminal-tlo': { sirina: 1360, visina: 180, crtaj: (p) => terminal.nacrtajTlo(p, 1360) },
  ...saSvjetlima('terminal', terminal.TERMINAL.sirina, terminal.TERMINAL.visina, terminal.nacrtajTerminal, terminal.nacrtajSvjetlaTerminala),
  'ploca-letova': { ...terminal.PLOCA_LETOVA, crtaj: terminal.nacrtajPlocuLetova },
  'jelka-aerodrom': { sirina: 68, visina: 116, kadrova: 2, crtaj: terminal.nacrtajJelku },
  'red-ljudi': { sirina: 138, visina: 31, crtaj: terminal.nacrtajRed },
  'novine-klupa': { sirina: 46, visina: 30, crtaj: terminal.nacrtajNovine },
  'sendvic-popust': { sirina: 64, visina: 55, crtaj: terminal.nacrtajSendvice },
  'kolica-winston': { sirina: 36, visina: 32, crtaj: terminal.nacrtajWinstonovaKolica },
  'kolica-red': { sirina: 56, visina: 21, crtaj: terminal.nacrtajKolicaURedu },
  izgubljeno: { sirina: 68, visina: 49, crtaj: terminal.nacrtajIzgubljeno },
  kontrola: { ...terminal.KONTROLA, crtaj: terminal.nacrtajKontrolu },
  prvak: { sirina: 34, visina: 20, kadrova: 4, crtaj: terminal.nacrtajPrvaka },
  'zvono-kulen': { sirina: 46, visina: 38, kadrova: 4, crtaj: terminal.nacrtajZvono },
  'traka-gore': { sirina: 32, visina: 32, kadrova: 4, crtaj: terminal.nacrtajTrakuGore },
  'pod-traka': { sirina: 32, visina: 32, crtaj: terminal.nacrtajPodTraka },
  'otvor-sydney': { sirina: 44, visina: 22, crtaj: terminal.nacrtajOtvor },
  'pod-kolica': { sirina: 320, visina: 168, crtaj: terminal.nacrtajPodKolica },
  'kolica-gore': { sirina: 16, visina: 16, kadrova: 2, crtaj: terminal.nacrtajKolicaOdozgo },
  'suvenir-aerodrom': { sirina: 32, visina: 32, crtaj: terminal.nacrtajPrivjesak },
  'izlaz-put': { sirina: terminal.IZLAZ.sirina, visina: 180, crtaj: terminal.nacrtajIzlaz },
  'vrata-99': { sirina: 76, visina: 100, crtaj: terminal.nacrtajVrata99 },
  kabina: { sirina: 320, visina: 180, crtaj: terminal.nacrtajKabinu },
  naslon: { sirina: 30, visina: 40, crtaj: terminal.nacrtajNaslon },
  sjediste: { sirina: 34, visina: 22, crtaj: terminal.nacrtajSjediste },
  novine: { sirina: 26, visina: 19, crtaj: terminal.nacrtajRasireneNovine },
  'izlaz-99': { sirina: 320, visina: 180, crtaj: terminal.nacrtajIzlaz99 },
  'stol-izlaz': { sirina: 236, visina: 42, crtaj: terminal.nacrtajStolNaIzlazu },
  'znak-mokro': { sirina: 16, visina: 22, crtaj: terminal.nacrtajZnakMokro },
  krpa: { sirina: 22, visina: 31, crtaj: terminal.nacrtajKrpu },
  odsjaj: { sirina: 180, visina: 10, crtaj: terminal.nacrtajOdsjaj },
  blagovaonica: { sirina: 320, visina: 180, crtaj: terminal.nacrtajBlagovaonicu },
  'stol-badnjak': { sirina: 268, visina: 44, crtaj: terminal.nacrtajStolZaBadnjak },
  'okvir-spage': { sirina: 30, visina: 24, kadrova: 2, crtaj: terminal.nacrtajOkvirSpage },
  'stol-riva': { sirina: 62, visina: 29, crtaj: terminal.nacrtajStolNaRivi },
  'karta-tokio': { sirina: 160, visina: 76, crtaj: terminal.nacrtajKartuZaTokio },

  'more-daleko': { sirina: putem.KRUG, visina: 180, crtaj: split.nacrtajMore },
  'split-sredina': { sirina: 720, visina: 180, crtaj: (p) => split.nacrtajSredinu(p, 720) },
  'split-tlo': { sirina: 1120, visina: 180, crtaj: (p) => split.nacrtajTlo(p, 1120) },
  palma: { sirina: 53, visina: 75, crtaj: split.nacrtajPalmu },

  cesta: { sirina: putem.KRUG, visina: 180, crtaj: putem.nacrtajCestu },
  klupa: { sirina: 30, visina: 16, crtaj: putem.nacrtajKlupu },
  sjaj: { sirina: 9, visina: 9, kadrova: 3, crtaj: putem.nacrtajSjaj },
  galeb: { sirina: 24, visina: 16, kadrova: 2, crtaj: putem.nacrtajGaleba },
  puz: { sirina: 18, visina: 12, kadrova: 2, crtaj: putem.nacrtajPuza },
  karta: { sirina: 320, visina: 180, crtaj: nacrtajKartu },
  zvjezdica: { sirina: 9, visina: 9, crtaj: sucelje.nacrtajZvjezdicu },

  'uvod-soba': { ...uvod.UVOD_SLIKA, kadrova: 2, crtaj: uvod.nacrtajSobu },
  'uvod-dvorana': { ...uvod.UVOD_SLIKA, crtaj: uvod.nacrtajDvoranu },
  'uvod-pult': { sirina: 96, visina: 40, crtaj: uvod.nacrtajPult },
  'uvod-karta': { ...uvod.UVOD_KARTA, crtaj: uvod.nacrtajKartuZaLet },
  'uvod-pista': { ...uvod.UVOD_SLIKA, crtaj: uvod.nacrtajUvodPistu },

  'kuhinja-kata': { sirina: 320, visina: 180, crtaj: poziv.nacrtajKuhinju },
  'prozor-bura': { sirina: 58, visina: 50, kadrova: 2, crtaj: poziv.nacrtajBuru },
  'ormar-kata': { ...poziv.ORMAR, kadrova: 3, crtaj: poziv.nacrtajOrmar },
  'zraka-ormar': { sirina: 82, visina: 30, crtaj: poziv.nacrtajZraku },
  'stol-kata': { sirina: 144, visina: 46, crtaj: poziv.nacrtajKatinStol },
  'stolica-kata': { sirina: 24, visina: 38, crtaj: poziv.nacrtajKatinuStolicu },
  'kofer-mama': { sirina: 36, visina: 50, kadrova: 4, crtaj: poziv.nacrtajKofer },
  'kofer-na-putu': { sirina: 23, visina: 28, crtaj: poziv.nacrtajKoferNaPutu },
  'ugao-kuce': { sirina: 38, visina: 142, crtaj: poziv.nacrtajUgao },
  'autobus-aerodrom': { ...poziv.AUTOBUS, crtaj: poziv.nacrtajAutobus },
  'camac-stipe': { sirina: 38, visina: 19, kadrova: 2, crtaj: poziv.nacrtajCamacStipe },
  'jozo-za-put': { sirina: 22, visina: 16, crtaj: (p) => poziv.nacrtajJozuZaPut(p) },

  soba: { sirina: 320, visina: 180, crtaj: vitrina.nacrtajSobu },
  polica: { sirina: vitrina.POLICA.sirina, visina: vitrina.POLICA.visina, crtaj: vitrina.nacrtajPolicu },
  'suvenir-nepoznat': { sirina: 32, visina: 32, crtaj: vitrina.nacrtajPraznuPolicu },

  plocica: { ...PLOCICA, kadrova: KADAR_OKRET + 1, crtaj: nacrtajPlocicu },
  'ploca-izbornika': ploca(PLOCA_IZBORNIKA),
  'ploca-pauze': ploca(PLOCA_PAUZE),
  'ploca-postavki': ploca(PLOCA_POSTAVKI),
  'ploca-razgovora': ploca(PLOCA_RAZGOVORA),
  'ploca-izbora': ploca(PLOCA_IZBORA),
  'ploca-komentara': ploca(PLOCA_KOMENTARA),
  'ploca-karte': ploca(PLOCA_KARTE),
  'ploca-spice': ploca(PLOCA_SPICE),

  traka: { ...sucelje.TRAKA, crtaj: sucelje.nacrtajTraku },
  ikone: { sirina: 9, visina: 9, kadrova: 4, crtaj: sucelje.nacrtajIkonu },
  'kulen-mjerac': { ...sucelje.KULEN_DUGI, kadrova: 2, crtaj: sucelje.nacrtajDugiKulen },
  'kulen-rez': { sirina: 4, visina: 9, crtaj: sucelje.nacrtajRez },
  oblacic: { sirina: 13, visina: 13, crtaj: sucelje.nacrtajOblacic },
  'rep-razgovora': { sirina: 11, visina: 6, crtaj: sucelje.nacrtajRep },
  dalje: { sirina: 7, visina: 4, crtaj: sucelje.nacrtajDalje },
};

// Svaki lik iz likovi.json dobije tijelo za mapu i portret za razgovor.
const izgledi = Object.entries(likovi).map(([ime, lik]) => [ime, lik.izgled as Izgled] as const);
for (const [ime, izgled] of izgledi) {
  SLIKE[`portret-${ime}`] = {
    sirina: 32,
    visina: 32,
    kadrova: 2,
    crtaj: (p, kadar) => nacrtajPortret(p, izgled, kadar),
  };
  if (ime !== 'mate') {
    SLIKE[`lik-${ime}`] = {
      sirina: 16,
      visina: 24,
      kadrova: 4,
      crtaj: (p, kadar) => nacrtajOsobu(p, izgled, kadar),
    };
  }
}

// Gospodin Sorry je viši od svih ostalih, i zbog toga mu je žao.
const sorry = likovi.sorry.izgled as Izgled;
SLIKE['lik-sorry'] = { ...swindon.SORRY_LIK, kadrova: 4, crtaj: (p, kadar) => swindon.nacrtajSorryja(p, sorry, kadar) };
SLIKE['portret-sorry']!.crtaj = (p, kadar) => {
  nacrtajPortret(p, sorry, kadar);
  swindon.dodajCilindar(p, sorry);
};

const hector = likovi.hector.izgled as Izgled;
SLIKE['lik-hector']!.crtaj = (p, kadar) => podzemlje.nacrtajHectora(p, hector, kadar);
SLIKE['portret-hector']!.crtaj = (p, kadar) => {
  nacrtajPortret(p, hector, kadar);
  podzemlje.dodajPeriku(p);
};

// Duke spava i dok svira, Mags u pundži drži igle, a Big Kev plače.
const duke = likovi.duke.izgled as Izgled;
SLIKE['lik-duke']!.crtaj = (p, kadar) => nacrtajOsobu(p, duke, Math.max(1, kadar));
SLIKE['portret-duke']!.crtaj = (p, kadar) => {
  nacrtajPortret(p, duke, kadar);
  liverpool.zatvoriOci(p, duke);
};
SLIKE['portret-mags']!.crtaj = (p, kadar) => {
  nacrtajPortret(p, likovi.mags.izgled as Izgled, kadar);
  liverpool.dodajIgle(p);
};
SLIKE['portret-kev']!.crtaj = (p, kadar) => {
  nacrtajPortret(p, likovi.kev.izgled as Izgled, kadar);
  liverpool.dodajSuze(p, kadar);
};

const graham = likovi.graham.izgled as Izgled;
SLIKE['lik-graham'] = { ...london.GRAHAM_LIK, kadrova: 4, crtaj: (p, kadar) => london.nacrtajGrahama(p, graham, kadar) };
SLIKE['portret-graham']!.crtaj = (p, kadar) => {
  // Usta mu miruju i dok "govori".
  nacrtajPortret(p, graham, 0);
  london.dodajMedvjeduKapu(p);
  if (kadar) p.r(11, 13, 3, 3, graham.koza).r(18, 13, 3, 3, graham.koza).r(11, 15, 3, 1, '#2a1a38').r(18, 15, 3, 1, '#2a1a38');
};

SLIKE['portret-razglas']!.crtaj = terminal.nacrtajPortretRazglasa;

london.DVORJANI.forEach((izgled, i) => {
  SLIKE[`dvorjanin-${i}`] = { sirina: 16, visina: 24, kadrova: 4, crtaj: (p, kadar) => nacrtajOsobu(p, izgled, kadar) };
});

stonehenge.GRADITELJI.forEach((izgled, i) => {
  SLIKE[`graditelj-${i}`] = { sirina: 16, visina: 24, crtaj: (p) => nacrtajOsobu(p, izgled, 0) };
});

// Mate u razgovoru nosi isto što i na mapi.
SLIKE['portret-mate']!.crtaj = (p, kadar) => nacrtajPortretMate(p, kadar, odabrana());

for (const [ime, { naStriku }] of Object.entries(STILOVI)) {
  SLIKE[`odjeca-${ime}`] = { sirina: 22, visina: 26, crtaj: naStriku };
}

for (const ime of vitrina.IMENA_SLIKA) {
  const { sirina, visina } = vitrina.OKVIR;
  SLIKE[`slika-${ime}`] = { sirina, visina, crtaj: (p) => vitrina.nacrtajUokvireno(p, ime) };
}

/** Učitava PNG zamjene koje postoje u public/slike. */
export function ucitajZamjene(scena: Phaser.Scene): void {
  for (const ime of slike) {
    const slika = SLIKE[ime];
    if (!slika) {
      console.warn(`Slika "${ime}.png" se ne koristi: igra nema sliku s tim imenom.`);
      continue;
    }
    const putanja = `slike/${ime}.png`;
    if (slika.kadrova) {
      scena.load.spritesheet(ime, putanja, { frameWidth: slika.sirina, frameHeight: slika.visina });
    } else {
      scena.load.image(ime, putanja);
    }
  }
}

/** Crta kodom sve slike za koje nije učitan PNG. */
export function nacrtajOstale(scena: Phaser.Scene): void {
  for (const [ime, slika] of Object.entries(SLIKE)) {
    if (scena.textures.exists(ime)) continue;
    const kadrova = slika.kadrova ?? 1;
    const tekstura = scena.textures.createCanvas(ime, slika.sirina * kadrova, slika.visina)!;
    for (let i = 0; slika.kadrova && i < kadrova; i++) tekstura.add(i, 0, i * slika.sirina, 0, slika.sirina, slika.visina);
    nacrtajKadrove(tekstura, slika);
  }
}

function nacrtajKadrove(tekstura: Phaser.Textures.CanvasTexture, slika: Slika): void {
  const platno = new Platno(tekstura.context);
  tekstura.context.clearRect(0, 0, tekstura.width, tekstura.height);
  for (let i = 0; i < (slika.kadrova ?? 1); i++) platno.pomaknuto(i * slika.sirina, 0, (p) => slika.crtaj(p, i));
  tekstura.refresh();
}

/** Nakon viteškog dodira Jozo svugdje nosi mali šljem, a u novoj igri ga opet nema. */
export function presvuciJozu(scena: Phaser.Scene, vitez: boolean): void {
  SLIKE.jozo!.crtaj = (p, kadar) => {
    nacrtajJozu(p, kadar);
    if (vitez) london.dodajSljem(p);
  };
  SLIKE['portret-jozo']!.crtaj = (p) => {
    nacrtajPortretJoze(p);
    if (vitez) london.dodajSljemPortretu(p);
  };
  SLIKE['jozo-za-put']!.crtaj = (p) => poziv.nacrtajJozuZaPut(p, vitez ? london.dodajSljem : undefined);
  for (const ime of ['jozo', 'portret-jozo', 'jozo-za-put']) {
    const tekstura = scena.textures.get(ime);
    if ('context' in tekstura) nacrtajKadrove(tekstura as Phaser.Textures.CanvasTexture, SLIKE[ime]!);
  }
}

/** Nakon presvlačenja: ista slika, pa se Mate promijeni odmah i svugdje. PNG zamjena ostaje kakva jest. */
export function presvuciMatu(scena: Phaser.Scene): void {
  for (const ime of ['mate', 'portret-mate']) {
    const tekstura = scena.textures.get(ime);
    if ('context' in tekstura) nacrtajKadrove(tekstura as Phaser.Textures.CanvasTexture, SLIKE[ime]!);
  }
}
