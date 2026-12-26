/// <reference types="vite/client" />

interface ImportMetaEnv {
  /** Adresa backenda s ljestvicom, iz .env datoteke. */
  readonly VITE_LJESTVICA?: string;
}

declare module 'virtual:slike' {
  /** Imena PNG datoteka (bez nastavka) koje postoje u public/slike. */
  const slike: string[];
  export default slike;
}
