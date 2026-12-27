import type { ImeMjesta } from '../sustavi/mjesto';
import type { Okruzenje, Posao } from './Posao';
import { Crta } from './Crta';
import { Karte } from './Karte';
import { Kolica } from './Kolica';
import { Konop } from './Konop';
import { Krava } from './Krava';
import { Patke } from './Patke';
import { Praline } from './Praline';
import { Reflektor } from './Reflektor';
import { Raskrizje } from './Raskrizje';
import { Svijece } from './Svijece';
import { Zavoji } from './Zavoji';
import { Zig } from './Zig';
import { Zlicice } from './Zlicice';

const POSLOVI: Partial<Record<ImeMjesta, new (okruzenje: Okruzenje) => Posao>> = {
  dublin: Zig,
  belfast: Konop,
  'loch-ness': Patke,
  edinburgh: Krava,
  'edinburgh-podzemlje': Svijece,
  manchester: Crta,
  birmingham: Praline,
  liverpool: Reflektor,
  llanfair: Karte,
  'coopers-hill': Zavoji,
  swindon: Raskrizje,
  london: Zlicice,
  aerodrom: Kolica,
};

export function napraviPosao(mjesto: ImeMjesta, okruzenje: Okruzenje): Posao {
  const Vrsta = POSLOVI[mjesto];
  if (!Vrsta) throw new Error(`Mjesto "${mjesto}" nema sitni posao.`);
  return new Vrsta(okruzenje).postavi();
}
