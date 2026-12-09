export type PlatformType = 'crate' | 'shelf' | 'cat' | 'machine' | 'desk' | 'cabinet' | 'bookcase' | 'server' | 'counter' | 'deck' | 'building' | 'chimney' | 'tank';
export type Theme = 'factory' | 'office' | 'warehouse' | 'garage' | 'rooftops';

/** Livello a tempo con ricariche (Livello 4). */
export interface TimedData { duration: number; limit: number; goal: number; target: number; blackout: number; blackoutCost: number; missCost: number; rate: number }
export interface SpotData { x: number; y: number; kw: number }
/** Livello 6: giornata con accumulo. Prezzi €/MWh e carico kW ora per ora (24 valori). */
export interface StorageData {
  duration: number; capacity: number; power: number; efficiency: number; soc0: number; limit: number; tripCost: number; tripCooldown: number;
  /** € in bolletta per ogni € reale di energia (la giornata vale un mese di bollette). */
  scale: number;
  prices: number[]; load: number[];
  charge: { x: number; y: number }; discharge: { x: number; y: number }; container: { x: number; y: number; w: number; h: number };
  furnace?: { x: number; y: number; from: number; to: number };
}
export type BatMode = 'idle' | 'charge' | 'discharge';
/** Stato della giornata: soc in kWh, potenza dalla rete, scatti, campioni ora per ora per il grafico finale. */
export interface Storage { mode: BatMode; soc: number; grid: number; trips: number; tripCd: number; hourly: { price: number; load: number; grid: number; mode: BatMode }[] }
export interface CarData { t: number; battery: number; stay: number; color: string }

/** Rampa inclinata, attraversabile da sotto. `gate` = chiusa finché non hai tutti i DPI. */
/** `jumpOff`: saltando dalla rampa la si lascia e si cade al piano di sotto (Livello 4). */
export interface Ramp { x1: number; y1: number; x2: number; y2: number; gate?: boolean; locked?: boolean; jumpOff?: boolean }
export type DpiKind = 'casco' | 'imbracatura' | 'guanti' | 'scarpe' | 'giacca';
export interface BoxSpawner { x: number; top: number; land: number; every: number; offset: number }
export type CompKind = 'sezionatore' | 'inverter' | 'stringhe' | 'cavoAC';
export interface RoofData { cols: number; rows: number; rounds: number[]; memorize: number }

/** Ostacolo che fa ombra sul tetto da progettare: casella in alto a sinistra (anche fuori dalla griglia), ingombro e altezza in caselle. */
export interface ShadeObstacle { kind: 'camino' | 'antenna' | 'albero' | 'lucernario' | 'vano'; c: number; r: number; w: number; h: number; height: number }
/** Progetto di un impianto (Livello 5): leggio nel mondo + tetto a griglia. Le prime `split` righe sono la falda sud, le altre la falda nord. */
export interface SolarSiteData { x: number; y: number; name: string; cols: number; rows: number; split: number; need: number; obstacles: ShadeObstacle[] }

/** Un circuito mostrato nella lettura del quadro. `waste` = quello da staccare. */
export interface Circuit { name: string; sub: string; kw: number; icon: string; waste?: boolean }
/** `pitch`: riunione con un cliente (Livello 7): le righe sono soluzioni da proporre, senza kW; `limit` = secondi di pazienza. */
export interface MeterData { x: number; y: number; zone: string; time: string; question: string; circuits: Circuit[]; pitch?: boolean; limit?: number; client?: string }

export interface LevelData {
  id: number;
  name: string;
  motto: string;
  theme: Theme;
  /** Testo "prossimo livello" nella schermata di vittoria. */
  next: string;
  width: number;
  ground: number;
  viewHeight: number;
  budget: number;
  stars: { three: number; two: number };
  bill: { base: number; waste: number };
  start: { x: number; y: number };
  grounds: { from: number; to: number }[];
  pits: { x: number; w: number }[];
  /** `gate`: piattaforma che regge solo dopo che la sbarra si è aperta (accesso ai piani alti). */
  platforms: { type: PlatformType; x: number; y: number; w: number; h: number; gate?: boolean }[];
  /** `y` facoltativa: senza, il cartello pende dal soffitto. */
  signs: { x: number; text: string; y?: number }[];
  door: Box;
  bulbs: { x: number; y: number }[];
  panels: { x: number; y: number; hot: boolean }[];
  leaks: { x: number; y: number }[];
  meters: MeterData[];
  /** `hop`: la spina fa un saltello quando ti avvicini. */
  enemies: { type: 'plug'; x: number; y: number; min: number; max: number; hop?: boolean }[];
  /** Ostacoli che si muovono avanti e indietro (non si possono staccare: si saltano). */
  movers?: MoverData[];
  /** Getti di vapore dal pavimento (Livello 1): attivi `on` secondi ogni `every`. */
  vents?: VentData[];
  ramps?: Ramp[];
  dpi?: { kind: DpiKind; x: number; y: number }[];
  /** Bobine di cavo: percorso (punti sulle superfici, dall'alto in basso), ogni quanti secondi ne esce una. */
  reels?: { path: [number, number][]; every: number };
  boxes?: BoxSpawner[];
  /** Componenti dell'impianto inverter da raccogliere; `install` = quadro a parete dove si collegano. Aprono l'armadietto dei DPI. */
  components?: { kind: CompKind; x: number; y: number }[];
  install?: { x: number; y: number };
  locker?: { x: number; y: number };
  /** Tetto: mini-gioco di memoria con la termografia. La porta del livello porta qui. */
  roof?: RoofData;
  timed?: TimedData;
  storage?: StorageData;
  /** Livello 5: tetti da progettare (sole e ombre). */
  solar?: SolarSiteData[];
  /** Colleghi in cameo: posizione e chi preferire (il primo che non è il giocatore). */
  cameos?: { x: number; y: number; ids: string[] }[];
  /** Bottiglia di Tisi nascosta. */
  bottle?: { x: number; y: number };
  spots?: SpotData[];
  cars?: CarData[];
}

export type MoverKind = 'chair' | 'forklift' | 'cart' | 'pigeon';
/** `y` = bordo alto (per il piccione: quota media del volo). */
export interface MoverData { kind: MoverKind; min: number; max: number; y: number; speed: number }
export interface VentData { x: number; every: number; on: number; offset: number }
export interface Mover { data: MoverData; x: number; y: number; dir: 1 | -1; t: number; gone?: boolean }

export interface Box { x: number; y: number; w: number; h: number }
export interface Solid extends Box { t?: PlatformType | 'ground'; oneWay?: boolean; gate?: boolean; off?: boolean }

export interface Player extends Box {
  vx: number; vy: number; onGround: boolean; face: 1 | -1;
  coyote: number; jbuf: number; inv: number; act: number;
  /** Rampa da ignorare dopo esserci saltati giù (finché non si tocca un'altra superficie). */
  drop?: Ramp | null;
  /** Moltiplicatori dei punti di forza (velocità massima, spinta del salto); 1 se assenti. */
  spd?: number; jmp?: number;
  /** Rampa su cui si sta camminando adesso. */
  onRamp?: Ramp | null;
}
export interface Bulb { x: number; y: number; led: boolean; fl: number; seed: number }
export interface Panel { x: number; y: number; hot: boolean; fixed: boolean }
export interface Leak { x: number; y: number; fixed: boolean; t: number }
export interface Meter { x: number; y: number; data: MeterData; fixed: boolean }
export interface Quiz { m: Meter; sel: number; t: number; max: number; wrong: number[] }
export interface Dpi { kind: DpiKind; x: number; y: number; got: boolean }
export interface Reel { d: number; v: number; ang: number }
export interface Spot { x: number; y: number; kw: number; car: number; plugged: boolean }
export interface Car { data: CarData; state: 'wait' | 'in' | 'park' | 'out' | 'gone'; spot: number; battery: number; left: number; anim: number; animT: number; ok: boolean }
export interface Comp { kind: CompKind; x: number; y: number; got: boolean }
/** Collegamenti: conn[cavo] = morsetto collegato (-1 = libero); order = ordine dei morsetti a schermo. */
export interface Wire { sel: number; conn: number[]; order: number[]; iso: boolean }
/** smashed: ciclo in cui Luca ha disintegrato il pacco (non si disegna più fino al prossimo). */
export interface BoxState { s: BoxSpawner; cycle: number; landed: boolean; smashed?: number }
export interface SolarSite { x: number; y: number; data: SolarSiteData; done: boolean }
/** Progetto aperto: 'sun' = il sole attraversa il cielo (t in secondi), 'place' = si posano i pannelli, 'done' = superato. */
export interface Solar { site: SolarSite; phase: 'sun' | 'place' | 'done'; t: number; placed: number[]; tries: number; last: number | null; ghost?: number }
/** ghost: secondi in cui i punti caldi restano visibili in trasparenza (Memoria). */
export interface Roof { round: number; phase: 'ready' | 'ir' | 'tap' | 'next'; t: number; hot: number[]; found: number[]; wrong: number[]; ghost?: number }
/** hy/hv: altezza e velocità del saltello (0 = a terra), hcd: attesa prima del prossimo. */
export interface Enemy { type: 'plug'; x: number; y: number; min: number; max: number; dir: 1 | -1; dead: boolean; hop: boolean; hy: number; hv: number; hcd: number }
export interface Particle { x: number; y: number; vx: number; vy: number; t: number; c: string; g: number; sz: number }
export interface FloatText { x: number; y: number; txt: string; c: string; t: number }

export type GameState = 'menu' | 'play' | 'pause' | 'win' | 'lose';

export interface Game {
  level: LevelData;
  state: GameState;
  time: number;
  bill: number;
  fixed: number;
  total: number;
  stomps: number;
  thermal: boolean;
  batt: number;
  cam: number;
  camY: number;
  doorCd: number;
  solids: Solid[];
  p: Player;
  safe: { x: number; y: number };
  bulbs: Bulb[];
  panels: Panel[];
  leaks: Leak[];
  meters: Meter[];
  /** Lettura del quadro aperta (mini-gioco dei misuratori), altrimenti null. */
  quiz: Quiz | null;
  ramps: Ramp[];
  dpi: Dpi[];
  /** DPI indossati (null = livello senza DPI: look standard con casco). */
  gear: Record<DpiKind, boolean> | null;
  reels: Reel[];
  reelT: number;
  boxes: BoxState[];
  roof: Roof | null;
  sites: SolarSite[];
  /** Personaggio scelto (id in characters.ts), null nei test e nei bot: nessun bonus. */
  char: string | null;
  /** Collega chiamato in aiuto: id e secondi rimasti. */
  help: { id: string; t: number } | null;
  helpUsed: boolean;
  /** Pannello "Chiama un collega" aperto: tutto fermo. */
  helpOpen: boolean;
  /** Bottiglia di Tisi del livello presa in questa partita. */
  bottle: boolean;
  /** Progetto con il sole aperto (Livello 5), altrimenti null. */
  solar: Solar | null;
  /** Livello 6: accumulo, altrimenti null. */
  bat: Storage | null;
  comps: Comp[];
  wire: Wire | null;
  installed: boolean;
  spots: Spot[];
  cars: Car[];
  power: number;
  blackout: number;
  charged: number;
  missed: number;
  roofDone: number;
  hits: number;
  /** Quando mostrare l'avviso "tutto efficiente, vai dal Direttore" (0 = mai). */
  allDoneAt: number;
  /** Tutorial in corso (passo 1-4, 5 = messaggio finale), altrimenti null. */
  tut: { step: number; x0: number; t: number } | null;
  gateCd: number;
  enemies: Enemy[];
  movers: Mover[];
  parts: Particle[];
  floats: FloatText[];
}

/** Area visibile in unità di mondo, calcolata a ogni ridimensionamento. */
export interface Viewport {
  cssW: number; cssH: number; dpr: number;
  /** pixel CSS per unità di mondo */
  scale: number;
  viewW: number; viewH: number;
}
