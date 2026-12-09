import { num } from '../util';
// Tutti i testi ironici del gioco, in italiano.
import type { DpiKind } from '../types';

export const DPI_NAMES: Record<DpiKind, string> = { casco: 'Casco con sottogola', imbracatura: 'Imbracatura anticaduta', guanti: 'Guanti isolanti', scarpe: 'Scarpe antinfortunistiche', giacca: 'Giacca alta visibilità' };

import type { CompKind } from '../types';
export const COMP_NAMES: Record<CompKind, string> = { sezionatore: 'Sezionatore DC', inverter: 'Inverter', stringhe: 'Cavi delle stringhe', cavoAC: 'Cavo AC' };

export const MSG = {
  comp: {
    sezionatore: 'Preso. Serve per lavorare senza tensione.',
    inverter: 'Trasforma la corrente continua dei pannelli in alternata.',
    stringhe: 'Rosso il più, nero il meno. Non è un consiglio di moda.',
    cavoAC: 'Porta l\'energia dall\'inverter al quadro generale.',
  } as Record<CompKind, string>,
  dpi: {
    casco: 'In quota il casco non vola via: c\'è il sottogola.',
    imbracatura: 'Imbracatura allacciata. La gravità non fa sconti.',
    guanti: 'Guanti isolanti: i pannelli producono anche se tu non vuoi.',
    scarpe: 'Puntale rinforzato: i pacchi volanti fanno meno paura.',
    giacca: 'Alta visibilità: ora anche il muletto ti vede.',
  } as Record<DpiKind, string>,
  carOk: ['Il cliente parte felice e lascia cinque stelle.', 'Batteria piena, cliente pieno di complimenti.', 'Ricarica perfetta: arriverà fino al mare.'],
  carReview: ['Recensione: «Hotel bellissimo, auto scarica». 1 stella.', 'Recensione: «La colonnina c\'era, il PM no». 2 stelle.', 'Recensione: «Sono rimasto a piedi in autostrada. Grazie». 1 stella.'],
  roofRound: ['Pannelli sistemati: il tetto torna a produrre.', 'Celle riparate: il sole lavora gratis, finalmente.', 'Hot spot eliminati. L\'inverter ringrazia.'],
  bulb: ['LED montata: −85% di consumo. La vecchia va in pensione.', 'Addio incandescenza: scaldavi più del termosifone.', 'Stessa luce, un decimo della potenza. Magia? No, LED.', 'Una lampadina in meno da cambiare per 15 anni.'],
  panel: ['Morsetto serrato: era a 92 °C. Incendio evitato.', "Punto caldo eliminato. L'assicurazione ringrazia.", 'Connessione allentata trovata e sistemata. Altro che «sembrava normale».'],
  leak: ["Perdita tappata: il compressore smette di pompare aria per il nulla.", "Sssss… silenzio. L'aria compressa è l'energia più cara di tutte.", "Un buco da 3 mm = migliaia di € l'anno. Tappato."],
  tube: ['Pannello LED montato: addio ronzio del neon.', 'Il neon tremolava dal 1998. Ora c\'è luce vera, a metà potenza.', 'Stessa luce, metà dei watt e nessun mal di testa da sfarfallio.'],
  meter: ['Circuito staccato. Ora il quadro consuma solo quello che serve.', 'Misurare per credere: lo spreco era lì, in bella vista sul display.', 'Un kW in meno di notte sono migliaia di € in meno all\'anno.'],
  solar: ['Niente ombre sui pannelli: il cliente risparmia, il camino resta dov\'è.', 'Progetto firmato. Il sole lavora, il geometra applaude.', 'Stringa tutta su una falda: l\'inverter ringrazia.'],
  pitch: ['Firmato. Mary avrebbe chiuso prima, ma va bene così.', 'Il cliente annuisce: è la soluzione giusta e lo sa.', 'Stretta di mano. Il CFO del cliente, per la prima volta, sorride.'],
  stomp: ['Spina vampira staccata! Ora dorme davvero.', 'Niente più succhiotti di corrente notturni.', 'Lucina rossa dello stand-by spenta per sempre.'],
};

export const COVER = {
  claim: 'Aiuta il PM di Technical Hub ad efficientare le aziende dei clienti.',
  tap: 'Tocca per iniziare',
  key: 'Premi un tasto per iniziare',
};

/** Versioni serie dei messaggi, per Marty. */
export const SERIOUS: Partial<Record<string, string>> = {
  bulb: 'Lampadina LED installata.', panel: 'Morsetto serrato.', leak: 'Perdita chiusa.', meter: 'Circuito staccato.', stomp: 'Spina scollegata.',
  tube: 'Pannello LED installato.', roof: 'Pannelli verificati.', sun: 'Progetto approvato.', car: 'Ricarica completata.', bite: 'Colpo: costo in bolletta.',
  oil: 'Caduta: costo in bolletta.', yard: 'Caduta: costo in bolletta.', class: 'Classe energetica aggiornata.', start: 'Al lavoro.',
};

export const TXT = {
  start: 'Prima lampadina: proprio qui davanti.',
  startOffice: 'Primo tubo al neon: sopra la reception. Il primo quadro è subito dopo.',
  allDone: 'Tutto efficiente! Corri dal Direttore, ufficio in fondo a destra.',
  noTarget: '',
  coldPanel: 'Quadro freddo e sano. Non smontare a caso!',
  decoyNoCam: 'Da fuori sembra a posto… guardalo con la termocamera.',
  hotNoCam: 'Sembra tutto normale… ma la termocamera potrebbe pensarla diversamente.',
  battEmpty: 'Termocamera scarica: aspetta qualche secondo.',
  battOut: 'Batteria della termocamera esaurita. Si ricarica da sola.',
  oil: "Tuffo nella vasca dell'olio. +500 € di fermo macchina.",
  bite: (c: number) => `Una spina vampira ti ha morso: +${c} € in bolletta.`,
  door: (missing: string) => `«Ancora sprechi! Mancano ${missing}.»`,
  classUp: (l: string) => `L'azienda sale in classe ${l}!`,
  wrongCircuit: (name: string) => `«${name}» serve davvero. Hai spento la cosa sbagliata: +200 €.`,
  gateLocked: (n: number) => `Senza tutti i DPI non si sale: ne mancano ${n}. Lo dice il Testo unico sulla sicurezza.`,
  gateLockedInverter: 'Niente DPI, niente rampa. L\'armadietto è senza corrente: monta l\'inverter al quadro sulla parete.',
  installMissing: (n: number) => `Mancano ${n} ${n > 1 ? 'componenti' : 'componente'}: cerca bene, anche sugli scaffali.`,
  compsDone: 'Tutti i componenti! Ora vai al quadro inverter sulla parete.',
  wireLive: 'Prima si seziona, poi si lavora: apri il sezionatore. +300 €.',
  wireWrong: (c: string, t: string) => `«${c}» non va su ${t}. +300 € e un po\' di fumo.`,
  lockerOpen: 'Corrente tornata: l\'armadietto si apre e indossi tutti i DPI. Sbarra alzata.',
  startInverter: 'Il magazzino è senza corrente. Trova i 4 componenti dell\'inverter.',
  carIn: (b: number, stay: number, kw: number, up: boolean) => `${up ? 'Al piano 1' : 'Al piano 0'}: batteria al ${b}%, riparte tra ${stay} s. Colonnina da ${kw} kW.`,
  blackout: (kw: number, lim: number) => `${Math.round(kw)} kW su ${lim}: tutto fermo per 3 secondi. Stacca un'auto.`,
  noThermal: 'Qui la termocamera non serve: guarda i bigliettini delle auto.',
  startGarage: 'Arrivano le auto. Occhio al contatore: se lo superi salta tutto.',
  gateOpen: 'Sbarra alzata. Occhio alle bobine che scendono dal nastro.',
  reelHit: 'Bobina di cavo in pieno: +300 € e un bel livido.',
  boxHit: 'Pacco in testa: +300 €. Per fortuna c\'era il casco.',
  roofEnter: 'La termocamera si accende da sola per 3 secondi: memorizza i pannelli guasti.',
  roofWrong: 'Quello funzionava benissimo.',
  startWarehouse: 'Prima i DPI: sono tutti qui al piano terra.',
  solarOpen: (name: string, n: number) => `${name}: guarda il sole, poi posa ${n} pannelli dove l\'ombra non arriva.`,
  solarLow: (kwh: number, target: number) => `${num(kwh)} kWh su ${num(target)}: troppa ombra. Rivedi il sole e sposta qualche pannello.`,
  yard: 'Volo nel cortile. +300 € e una bella figura col vicinato.',
  startRooftops: 'Tre tetti da progettare. Il primo leggio è sulla villetta, qui davanti.',
  hazard: {
    chair: 'Sedia da ufficio a tutta velocità: qualcuno ha tolto il freno alle ruote. +300 €.',
    forklift: 'Il muletto ha la precedenza. Sempre. +300 €.',
    cart: 'Carrello dei bagagli in pieno: tre valigie e un +300 €.',
    pigeon: 'Piccione in faccia. Il tetto è suo da prima che arrivassi tu. +300 €.',
  } as Record<'chair' | 'forklift' | 'cart' | 'pigeon', string>,
  steam: 'Getto di vapore: il tubo perde da anni, e adesso anche tu. +300 €.',
  helpOn: (n: string, f: string) => `${n} ti dà una mano per 20 secondi: ${f}.`,
  helpOff: (n: string) => `${n} torna alla sua scrivania. Il caffè è dovuto.`,
  helpUsed: 'Il collega l\'hai già chiamato. In questo livello te la cavi da solo.',
  bottle: (n: number) => `Bottiglia di Tisi trovata: ${n} su 5. Tisi approva.`,
  storageTrip: (kw: number, lim: number) => `${kw} kW su ${lim}: il contatore scatta. Scarica le batterie nei picchi.`,
  storageFull: 'Batteria piena. Ora aspetta il momento giusto per scaricarla.',
  storageEmpty: 'Batteria vuota: fino alla prossima carica, paghi tutto dalla rete.',
  storageCharge: 'Batteria in carica: compri energia adesso. Speriamo costi poco.',
  storageDischarge: 'Batteria in scarica: lo stabilimento usa l\'energia accumulata.',
  storageIdle: 'Batteria a riposo. Né carica né scarica.',
  startStorage: 'Una giornata in 2 minuti. Carica quando costa poco, scarica nei picchi.',
  wrongPitch: (s: string) => `«${s}? Non c'entra niente col mio problema.» Il cliente si irrigidisce: +200 €.`,
  pitchTimeout: 'Il cliente guarda l\'orologio e se ne va a un\'altra riunione. +200 €.',
  startPitch: 'Quattro clienti, quattro problemi. Ascolta bene e proponi la soluzione giusta.',
  quizTimeout: 'Tempo scaduto: il quadro si richiude. +200 € di indecisione.',
};
