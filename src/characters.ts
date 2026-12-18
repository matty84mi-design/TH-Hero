// I 15 colleghi di Technical Hub: aspetto, punto di forza, frasi. Nomi e soprannomi con il loro ok (repository pubblico).
// Il disegno (testa di tre quarti e corpo) è SVG: lo usano la scelta del PM, il menu, la premiazione e, convertito in immagine, il gioco.

export type Force = 'termico' | 'velocista' | 'mobilita' | 'memoria' | 'negoziatore' | 'sicurezza' | 'analista' | 'saltatore' | 'capo';
export type Skin = 'chiara' | 'abbronzata' | 'media' | 'scura';
export type Hair = 'short' | 'buzz' | 'bald' | 'curly' | 'curlylong' | 'bob' | 'wavy' | 'long' | 'receding';
export type Beard = 'full' | 'short' | 'stubble' | 'wild' | 'mustache' | 'bigmustache' | 'goatee' | null;

export interface Character {
  id: string; name: string; force: Force; expert: string;
  skin: Skin; hair: Hair; hc: string; beard: Beard; bc?: string; jacket: string;
  /** Divisa bianca da ufficiale di Marina: berretto con visiera, spalline e bottoni d'oro. */
  navy?: boolean;
  woman?: boolean; height?: number; build?: 'muscle' | 'belly' | 'thin'; sleeves?: boolean; baggy?: boolean; elegant?: boolean; glasses?: boolean; fluo?: boolean;
  quote: string; win: string; tip: string;
  /** Frase di battaglia: all'inizio di ogni livello e quando disintegra spine e ostacoli (Luca). */
  cry?: string;
}

export const FORCES: Record<Force, { name: string; desc: string; color: string; icon: string }> = {
  termico: { name: 'Occhio termico', desc: 'La batteria della termocamera dura il doppio', color: '#FF9F45', icon: 'camera' },
  velocista: { name: 'Velocista', desc: 'Corre il 12% più veloce', color: '#34C759', icon: 'right' },
  mobilita: { name: 'Mobilità', desc: 'Le auto si caricano il 15% più in fretta', color: '#0A84FF', icon: 'car' },
  memoria: { name: 'Memoria', desc: 'Punti caldi e ombre restano visibili 3 secondi in più', color: '#BF5AF2', icon: 'panel' },
  negoziatore: { name: 'Negoziatore', desc: 'La bolletta corre il 10% più piano', color: '#FFD23A', icon: 'tag' },
  sicurezza: { name: 'Sicurezza', desc: 'Ogni colpo costa la metà: 150 €', color: '#FF453A', icon: 'helmet' },
  analista: { name: 'Analista', desc: '5 secondi in più per leggere quadri e clienti', color: '#64D2FF', icon: 'gauge' },
  saltatore: { name: 'Saltatore', desc: 'Salta il 10% più in alto', color: '#FF9F0A', icon: 'up' },
  capo: { name: 'Esplosivo', desc: 'Veloce, e spine e ostacoli si disintegrano al contatto', color: '#FFD23A', icon: 'bolt' },
};

export const CHARACTERS: Character[] = [
  { id: 'matty', name: 'Matty', force: 'termico', expert: 'LED, termografia, aria compressa', skin: 'chiara', hair: 'bald', hc: '#6B4A2E', beard: 'short', bc: '#8C8782', jacket: '#34557D',
    quote: '«La termocamera non mente.»', win: 'Pelata lucida, azienda pure.', tip: 'Il quadro caldo si vede solo con la termocamera: accendila davanti.' },
  { id: 'sanju', name: 'Sanju', force: 'velocista', expert: 'termografia, aria compressa', skin: 'scura', hair: 'short', hc: '#1B1B1B', beard: null, jacket: '#2E8F57', sleeves: true, build: 'muscle',
    quote: '«Maniche corte. Sempre. Anche a gennaio.»', win: 'Fatto. E non ho neanche sudato.', tip: 'Senti il sibilo? È aria compressa buttata: tappala.' },
  { id: 'gigi', name: 'Gigi', force: 'mobilita', expert: 'mobilità elettrica', skin: 'chiara', hair: 'short', hc: '#7A5230', beard: 'stubble', bc: '#9A948C', jacket: '#0A84FF',
    quote: '«Ogni auto elettrica è un\'amica.»', win: 'Auto cariche, cliente felice, io pure.', tip: 'Stacca le auto già all\'80%: liberi potenza per le altre.' },
  { id: 'pier', name: 'Pier', force: 'memoria', expert: 'fotovoltaico', skin: 'chiara', hair: 'receding', hc: '#1B1B1B', beard: 'wild', bc: '#1B1B1B', jacket: '#5E5CE6', height: 1.12, build: 'thin',
    quote: '«Le ombre me le ricordo tutte.»', win: 'Il sole lavora, io mi riposo.', tip: 'Sul tetto guarda dove passano le ombre del camino.' },
  { id: 'mary', name: 'Mary', force: 'negoziatore', expert: 'fotovoltaico e vendita', skin: 'chiara', hair: 'curlylong', hc: '#5A3A22', beard: null, jacket: '#D7F33A', woman: true, fluo: true,
    quote: '«Così i clienti mi vedono arrivare.»', win: 'Contratto firmato. Bolletta sgonfiata.', tip: 'Ogni secondo costa: ripara prima quello che hai davanti.' },
  { id: 'gio', name: 'Giò', force: 'sicurezza', expert: 'regolazione di tensione, fotovoltaico', skin: 'chiara', hair: 'short', hc: '#5A4030', beard: 'bigmustache', bc: '#5A4030', jacket: '#C0392B',
    quote: '«Prima si seziona. Poi si parla.»', win: 'Tensione in fascia, baffi in ordine.', tip: 'Apri il sezionatore prima di toccare i cavi.' },
  { id: 'raf', name: 'Raf', force: 'analista', expert: 'efficienza e monitoraggio dei consumi', skin: 'chiara', hair: 'short', hc: '#1B1B1B', beard: 'goatee', bc: '#1B1B1B', jacket: '#8E5BD8', build: 'thin', baggy: true,
    quote: '«Il consumo notturno parla. Io ascolto.»', win: 'I dati avevano ragione. Come sempre.', tip: 'Ufficio chiuso: chi consuma ancora così tanto?' },
  { id: 'marco', name: 'Marco', force: 'saltatore', expert: 'logistica e mobilità elettrica', skin: 'abbronzata', hair: 'short', hc: '#3E2A1C', beard: null, jacket: '#FF9F0A', height: 1.2,
    quote: '«Il soppalco l\'ho visto. Dopo.»', win: 'Arrivato in alto. Testa compresa.', tip: 'Le bobine scendono a ritmo: aspetta e salta.' },
  { id: 'marty', name: 'Marty', force: 'mobilita', expert: 'mobilità elettrica', skin: 'chiara', hair: 'bob', hc: '#3A2A20', beard: null, jacket: '#1F2A44', woman: true, height: 0.88, build: 'thin', elegant: true,
    quote: '«Niente battute. Lavoriamo.»', win: 'Classe A. E nessuna battuta.', tip: 'Contatore a 45 kW. Non superarlo.' },
  { id: 'jack', name: 'Jack', force: 'memoria', expert: 'computer e programmazione', skin: 'chiara', hair: 'short', hc: '#9A9AA0', beard: null, jacket: '#3A4150',
    quote: '«64 GB di RAM. Non dimentico niente.»', win: 'Compilato al primo colpo.', tip: 'Memorizza i pannelli caldi: dopo 3 secondi spariscono.' },
  { id: 'tisi', name: 'Tisi', force: 'mobilita', expert: 'vini e diagnosi energetica', skin: 'chiara', hair: 'buzz', hc: '#8A7A6A', beard: null, jacket: '#7A1F3A', height: 0.88, build: 'belly',
    quote: '«Prima la diagnosi. Poi il Barolo.»', win: 'Si brinda. Con moderazione.', tip: 'Prima di spendere, misura. Poi spendi bene.' },
  { id: 'luca', name: 'Luca', force: 'capo', expert: 'energia, squadra e velocità', skin: 'chiara', hair: 'short', hc: '#8E8E94', beard: null, jacket: '#1B2440', build: 'muscle', elegant: true, glasses: true,
    cry: 'Io non dormo mai!', quote: '«Carico a bomba. Andiamo.»', win: 'Esplosivo. Prossima azienda.', tip: 'Velocità, ragazzi. Il cliente aspetta.' },
  { id: 'magliocco', name: 'Com. Magliocco', force: 'memoria', expert: 'efficienza energetica e fotovoltaico', skin: 'chiara', hair: 'short', hc: '#1B1B1B', beard: null, jacket: '#F4F6F8', build: 'thin', navy: true,
    quote: '«Rotta verso la classe A. Avanti tutta.»', win: 'Missione compiuta. Si rientra in porto.', tip: 'Pannelli a sud e niente ombre a poppa: così si naviga.' },
  { id: 'rick', name: 'Rick', force: 'negoziatore', expert: 'energia, batterie e processi', skin: 'chiara', hair: 'wavy', hc: '#141414', beard: null, jacket: '#2C3E50', elegant: true,
    quote: '«Comprare basso, scaricare nei picchi.»', win: 'Processo ottimizzato. Elegantemente.', tip: 'Ogni kWh risparmiato è un kWh che non paghi.' },
  { id: 'tonia', name: 'Tonia', force: 'analista', expert: 'diagnosi energetica', skin: 'chiara', hair: 'long', hc: '#141414', beard: null, jacket: '#0F766E', woman: true,
    quote: '«Audit fatto. Sprechi trovati: tutti.»', win: 'Diagnosi chiusa. Sprechi: zero.', tip: 'Il quadro sano non si smonta: guarda prima.' },
];

export const charById = (id: string | null | undefined) => CHARACTERS.find((c) => c.id === id) ?? CHARACTERS[0];

const SK: Record<Skin, [string, string]> = { chiara: ['#F3CFAE', '#E2B08A'], abbronzata: ['#E8B98E', '#D09A6E'], media: ['#C68A5E', '#A8714A'], scura: ['#8A5A3A', '#704630'] };
export const skinOf = (c: Character) => SK[c.skin];

/** Testa di tre quarti (guarda a destra), coordinate arte 36×62. `hairOn` = false sotto il casco. */
export function headSvg(c: Character, hairOn = true): string {
  const [sk, sk2] = SK[c.skin], hc = c.hc, h = hairOn ? c.hair : 'helmet', o: string[] = [];
  if (h === 'long') o.push(`<path d="M9.5 9q0-7 8.5-7t8.5 7v14h-17z" fill="${hc}"/>`);
  o.push(`<rect x="15.5" y="15.5" width="6" height="4.5" fill="${sk2}"/><rect x="11" y="4" width="15.5" height="14.5" rx="6" fill="${sk}"/>`);
  o.push(`<ellipse cx="11.6" cy="11.3" rx="1.7" ry="2.2" fill="${sk}"/><ellipse cx="11.8" cy="11.3" rx=".8" ry="1.2" fill="${sk2}"/>`);
  const dots = (pts: number[][], r: number) => pts.map(([x, y]) => `<circle cx="${x}" cy="${y}" r="${r}" fill="${hc}"/>`).join('');
  if (h === 'short') o.push(`<path d="M11 10.5q-.6-7.2 7.7-7.2t7.8 6.2q-3.6-1.4-7.2-1-3.8.4-6.4 2.4z" fill="${hc}"/>`);
  if (h === 'buzz') o.push(`<path d="M11 9.5q0-5.8 7.7-5.8t7.8 5.4q-7-2.2-15.5.4z" fill="${hc}" opacity=".55"/>`);
  if (h === 'bald') o.push('<ellipse cx="20.5" cy="6.4" rx="2.6" ry="1.1" fill="#fff" opacity=".7"/>');
  if (h === 'curlylong') o.push(dots([[11.6, 7], [14.4, 4.6], [17.8, 3.6], [21.4, 3.8], [24.6, 5.2], [26.4, 8], [10.6, 10.4], [10.2, 13.8], [10.8, 17.2], [12.6, 19.6], [26.8, 11.4]], 2.6));
  if (h === 'curly') o.push(dots([[12, 7.4], [14.6, 4.8], [18, 3.8], [21.6, 4], [24.6, 5.6], [26, 8.4], [11, 10.6]], 2.5));
  if (h === 'receding') o.push(`<path d="M11 11q-.6-5 2.4-6.6l1.2 3.6q-2 1.4-3.6 3z" fill="${hc}"/><path d="M14.2 4.6q4-1.6 8-.4" stroke="${hc}" stroke-width="1.1" fill="none"/>`);
  if (h === 'bob') o.push(`<path d="M10 13q-.5-10 8.6-10t8.4 8.6q-4.5-3.6-9.6-1.6-3.4 1.4-5 4.6v4.4h-2.4z" fill="${hc}"/>`);
  if (h === 'wavy') o.push(`<path d="M10.6 11q-.4-8 8.2-8t8 6.6q-2.2 1-3.8-.6-2 1.6-4.2-.1-2.2 1.6-4.4.2-1.8 1.4-3.8 1.9z" fill="${hc}"/>`);
  if (h === 'long') o.push(`<path d="M10.6 11q-.4-8 8.2-8t8 6.8q-4.4-.6-8-3.2-3.2 2.8-8.2 4.4z" fill="${hc}"/>`);
  const bw = c.hair === 'bald' || c.hair === 'buzz' ? c.bc ?? '#5A4030' : hc;
  o.push(`<path d="M16.2 8.9l2.6-.5M21.3 8.4l2.6.4" stroke="${bw}" stroke-width=".85" stroke-linecap="round"/>`);
  o.push('<ellipse cx="17.6" cy="10.9" rx="1.25" ry="1.35" fill="#fff"/><ellipse cx="22.6" cy="10.9" rx="1.1" ry="1.35" fill="#fff"/><circle cx="18" cy="11.1" r=".8" fill="#1B1B1B"/><circle cx="22.9" cy="11.1" r=".75" fill="#1B1B1B"/>');
  if (c.woman) o.push('<path d="M16.3 9.9l-.7-.5M24 9.9l.7-.5" stroke="#1B1B1B" stroke-width=".5" stroke-linecap="round"/>');
  o.push(`<path d="M24.2 11.6q1.6 1.6.2 2.6" stroke="${sk2}" stroke-width=".9" fill="none" stroke-linecap="round"/><ellipse cx="16.4" cy="13.6" rx="1.3" ry=".7" fill="#E8826A" opacity=".25"/>`);
  const b = c.beard, bc = c.bc ?? '#3A2A20';
  if (b === 'full') o.push(`<path d="M11.2 11.5h1.8v2.6q3.6 3.2 9.8 0l.6-1h2.4v2.2q-1 4.6-7.2 4.6t-7.4-4.6z" fill="${bc}"/>`);
  if (b === 'short') o.push(`<path d="M11.6 13.4q7 5.2 14.6 0v1q-1.2 3.6-7.3 3.6t-7.3-3.6z" fill="${bc}" opacity=".85"/>`);
  if (b === 'stubble') o.push(`<path d="M11.8 13.6q7 4.6 14.2 0v.8q-1.2 3.2-7.1 3.2t-7.1-3.2z" fill="${bc}" opacity=".55"/>`);
  if (b === 'wild') o.push(`<path d="M10.8 11.2h2.4v2.4q4.2 2.8 10.4 0v-1.2h2.8v3.2q-1 6.4-8 6.8t-7.6-6.8z" fill="${bc}"/>`);
  if (b === 'bigmustache') o.push(`<path d="M17.2 14.6q1.8-1.8 4-1 2.2-.8 4.2 1 .4 1.4 1.2 2-1.6.4-2.6-.8-1.4.6-2.8.2-1.4.4-2.6-.2-.6 1.4-2 1.4.6-.8.6-2.6z" fill="${bc}"/>`);
  if (b === 'mustache') o.push(`<path d="M18.6 14.4q2.4-1.4 5.4 0q-.4 1.2-2.7.8-2.3.4-2.7-.8z" fill="${bc}"/>`);
  if (b === 'goatee') o.push(`<rect x="19.6" y="16" width="3.6" height="2.6" rx="1.2" fill="${bc}"/><path d="M18.8 14.5q2.4-1 4.8 0" stroke="${bc}" stroke-width="1"/>`);
  if (b === 'full' || b === 'wild') o.push('<path d="M19.4 15q1.6 .9 3.2 0" stroke="#F3CFAE" stroke-opacity=".7" stroke-width=".7" fill="none"/>');
  else if (b !== 'bigmustache') o.push('<path d="M19.4 15.6q1.6 1 3.2 0" stroke="#9A5A4A" stroke-width=".8" fill="none" stroke-linecap="round"/>');
  if (c.glasses) o.push('<rect x="15.9" y="9.3" width="3.6" height="3.2" rx="1.1" fill="none" stroke="#1B1B1B" stroke-width=".7"/><rect x="21" y="9.3" width="3.3" height="3.2" rx="1.1" fill="none" stroke="#1B1B1B" stroke-width=".7"/><path d="M19.5 10.6h1.5M15.9 10.6l-3.6-.6" stroke="#1B1B1B" stroke-width=".6"/>');
  if (c.navy && hairOn) o.push('<g transform="translate(0 -3)"><path d="M10 9.5q1-6.5 8.8-6.5t8.8 6.2z" fill="#F4F6F8" stroke="#C8CFDA" stroke-width=".4"/><rect x="10" y="8.6" width="17.6" height="2.2" rx=".8" fill="#1B2230"/><path d="M20 11q5 .2 8.2 1.4l-.4.9q-3.6-1-7.8-1.1z" fill="#0E1322"/><ellipse cx="20.5" cy="6.6" rx="1.6" ry="1.2" fill="#E2B84A"/><path d="M18.2 6.7q2.3-1.6 4.6 0" stroke="#E2B84A" stroke-width=".5" fill="none"/></g>');
  return o.join('');
}

/** Corpo fermo (per la scelta, il menu, la premiazione). */
export function bodySvg(c: Character): string {
  const [sk] = SK[c.skin], j = c.jacket, o: string[] = [];
  const wide = c.build ? { muscle: 2, belly: 1, thin: -1.5 }[c.build] : 0, x0 = 9 - wide / 2, w = 18 + wide, lw = c.baggy ? 7 : 6;
  const pants = c.navy ? '#E8EDF3' : '#3A4150';
  o.push(`<rect x="${c.baggy ? 10 : 11}" y="40" width="${lw}" height="18" rx="2" fill="${pants}"/><rect x="19" y="40" width="${lw}" height="18" rx="2" fill="${pants}"/>`);
  const shoe = c.elegant ? '#14171E' : '#1E2229';
  o.push(`<rect x="9" y="56" width="10" height="6" rx="2" fill="${shoe}"/><rect x="19" y="56" width="11" height="6" rx="2" fill="${shoe}"/>`);
  const arm = c.sleeves ? sk : j;
  o.push(`<rect x="${x0 - 3}" y="21" width="5" height="16" rx="2.5" fill="${arm}"/>`);
  if (c.build === 'belly') o.push(`<ellipse cx="18" cy="35" rx="11" ry="9" fill="${j}"/>`);
  o.push(`<rect x="${x0}" y="19" width="${w}" height="23" rx="5" fill="${j}"/>`);
  if (c.sleeves) o.push(`<rect x="${x0 - 3}" y="20" width="5" height="5" rx="2" fill="${j}"/>`);
  if (c.elegant) o.push('<path d="M15 19l3 7 3-7" fill="#F4F6F8"/><path d="M14 19l4 9M22 19l-4 9" stroke="#000" stroke-opacity=".25" stroke-width="1"/>');
  else if (c.fluo) o.push(`<rect x="${x0}" y="29" width="${w}" height="2" fill="#C8CFDA"/><rect x="${x0}" y="35" width="${w}" height="2" fill="#C8CFDA"/>`);
  else if (c.navy) o.push(`<rect x="${x0 - 1}" y="19.5" width="6" height="2.6" rx="1" fill="#1B2230"/><rect x="${x0 + w - 5}" y="19.5" width="6" height="2.6" rx="1" fill="#1B2230"/><path d="M${x0} 20.8h4M${x0 + w - 4} 20.8h4" stroke="#E2B84A" stroke-width=".7"/>`
    + [24, 29, 34].map((y) => `<circle cx="16" cy="${y}" r=".8" fill="#E2B84A"/><circle cx="20.5" cy="${y}" r=".8" fill="#E2B84A"/>`).join('') + '<path d="M15 19l3 4 3-4" fill="#1B2230"/>');
  else o.push('<rect x="17.5" y="20" width="1" height="21" fill="#000" opacity=".15"/>');
  o.push(`<rect x="${x0 + w - 1}" y="21" width="5" height="14" rx="2.5" fill="${arm}"/><rect x="${x0 + w - 1}" y="30" width="5" height="5" rx="2" fill="${sk}"/>`);
  return o.join('');
}

/** Figura intera in scala (altezza del collega), piedi a y=62. */
export function fullSvg(c: Character): string {
  const s = c.height ?? 1;
  return `<g transform="translate(18 62) scale(1 ${s}) translate(-18 -62)">${bodySvg(c)}</g><g transform="translate(0 ${62 - 62 * s})">${headSvg(c)}</g>`;
}
/** Solo il volto, centrato in (0,0). */
export const faceSvg = (c: Character) => `<g transform="translate(-18.8 -11.5)">${headSvg(c)}</g>`;
