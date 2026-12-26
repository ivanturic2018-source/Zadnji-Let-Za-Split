/** Boje zajedničke cijeloj igri. */
export const OSNOVNE = {
  obrub: '#2a1a38',
  krema: '#fff1d0',
  zlatna: '#ffc247',
  krov: '#d8432f',
  krovTamni: '#a92c33',
  ploca: '#27407a',
  plocaTamna: '#1b2d5c',
  plocaSvijetla: '#3c5ca6',
  plocaTekst: '#a9bfe8',
} as const;

/** Nebo po dobu dana, od vrha prema obzoru. */
export const NEBA = {
  zalazak: ['#5b4b9e', '#8a5bb0', '#c9669f', '#f27f79', '#ffa55c', '#ffc968', '#ffe39a'],
  noc: ['#1c1a4c', '#25246a', '#343087', '#4a3d9e', '#6a51b0', '#8b6bbd'],
  zora: ['#5f78cc', '#8c93dd', '#c0a5e0', '#f3b3c6', '#ffcaa6', '#ffe6b0'],
  dan: ['#3f9be8', '#5db4f3', '#83ccf8', '#aee0fa', '#d8f2fb'],
  kisa: ['#76839c', '#8490a8', '#929eb4', '#a3aec0', '#b4bfcc'],
} as const;

/** Boja kojom se množe svi predmeti i likovi, da noću ne svijetle kao po danu. */
export const SVJETLO = {
  zalazak: 0xffffff,
  noc: 0x8f8fd8,
  zora: 0xffe2e8,
  dan: 0xffffff,
  kisa: 0xe4eaf4,
} as const;

/** Cesta, trava i oblaci, isti u svim mjestima. */
export const USPUT = {
  sunce: '#fff6c9',
  oblak: '#fff4ec',
  oblakSjena: '#f5b3b0',
  sumaDaleka: '#7c5a92',
  sumaSrednja: '#5f6a86',
  dunav: '#7f7fc4',
  dunavTamni: '#6467ae',
  dunavSjaj: '#ffd98c',
  cigla: '#b8574a',
  ciglaSvijetla: '#db7a58',
  ciglaTamna: '#8b3f4c',
  zito: '#f2b632',
  zitoSvijetlo: '#ffd662',
  zitoTamno: '#cf8a2a',
  trava: '#74b345',
  travaSvijetla: '#9acb50',
  travaTamna: '#4b8a45',
  staza: '#e3b985',
  stazaTamna: '#c4946a',
  asfalt: '#5c5578',
  asfaltTamni: '#4a4467',
  asfaltSvijetli: '#6f688c',
} as const;
