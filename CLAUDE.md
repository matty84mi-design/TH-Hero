# TH HERO — regole per Claude Code

Platform 2D per browser (iPhone/iPad in orizzontale e PC). Il protagonista è un PM di Technical Hub che porta in classe A aziende piene di sprechi. Nome del gioco: TH HERO (fino alla v0.9 si chiamava Watt Hero: le chiavi del localStorage `wattHero…` restano così per non perdere i record).
Documento di progetto: `PROGETTO.md`. Prototipo originale (riferimento, non toccare): `prototype/watt-hero.html`.

## Comandi
- `npm install` — dipendenze
- `npm run dev` — server di sviluppo (apri l'URL anche dal telefono, stessa rete)
- `npm run build` — controllo tipi + build in `dist/`
- `npm run build:single` — un unico file HTML in `dist-single/` (da condividere)
- `npm test` — test unitari (Vitest) + controllo dei salti: ogni spreco e la porta di ogni livello devono essere raggiungibili
- `npm run traps` — controllo trappole: da ogni punto raggiungibile si deve poter finire il livello (è anche in `npm test`)
- `npm run balance -- 300` — giocatori simulati (principiante, medio, esperto): 300 partite per livello e bravura, risultati in `report/balance.json`
- `npm run build && npm run pwa` — prova dell'app installabile: manifesto, service worker, gioco che parte offline
- `npm run icons` — rigenera le icone in `public/icons/` (casco da cantiere con saetta)
- `npm run build && npm run smoke` — prova nel browser: gioca i Livelli 1-7 fino alla fine (misuratori, inverter, rampe, tetto, turno delle ricariche, progetti con il sole, accumulo, riunioni con i clienti, finale) e fallisce se ci sono errori in console (richiede Playwright)

## Struttura
- `src/main.ts` avvio, ridimensionamento, game loop · `src/game.ts` ordine di aggiornamento e camera
- `src/input.ts` tastiera + touch · `src/physics.ts` collisioni AABB · `src/economy.ts` bolletta, classe, stelle
- `src/entities/` player, movement (fisica pura del giocatore), bulb, panel, leak, meter (misuratori + lettura del quadro; con `pitch` le riunioni con i clienti del Livello 7), warehouse (componenti, DPI, sbarra, bobine, pacchi), wiring (collegamenti dell'inverter), roof (memoria sul tetto), hazards (vapore, sedie, muletto, carrello, piccioni), garage (turno delle ricariche), solar (progetto con sole e ombre), storage (giornata con l'accumulo, Livello 6), plug (nemico), door, waste (bersaglio e riparazione)
- `src/dev/reachability.ts` esplora un livello con la fisica vera: lo usa il test dei salti · `src/dev/traps.ts` trova i punti senza ritorno
- `src/dev/sim/` giocatori simulati: `nav.ts` mappa dei movimenti, `bot.ts` bot che gioca solo con i tasti · `src/dev/fakeDom.ts` browser finto per far girare la logica in Node
- `src/entities/tutorial.ts` + `src/ui/coach.ts` tutorial del Livello 1 (prima partita; bolletta ferma)
- `src/characters.ts` i 14 colleghi (aspetto, punto di forza, frasi) e il disegno SVG · `src/perks.ts` effetti dei punti di forza · `src/entities/help.ts` chiama un collega · `src/entities/cast.ts` cameo e bottiglie di Tisi · `src/ui/pick.ts` scelta del PM · `src/render/portraits.ts` SVG → immagini per il canvas
- `src/render/` world, sprites, lighting, thermal, warehouse, garage, rooftops, hazards, atmos (luce e profondità), storage, cast, draw · `src/ui/` cover (copertina), hud, island, modals, messages, icons, solar, finale (premiazione e riepilogo) · `src/finale.ts` calcoli del riepilogo
- `public/` manifesto, service worker (`sw.js`, aggiorna `CACHE` se cambi la logica) e icone: solo nella build normale, non nella "single"
- `src/levels/level-N.json` dati del livello (`theme`: factory | office | warehouse | garage | rooftops). Aggiungere un livello = aggiungere un JSON e registrarlo in `src/level.ts`. Livelli senza porta (`noDoor`): `timed` (ricariche) e `storage` (accumulo)
- Dopo ogni modifica a un livello: `npm test` (il controllo dei salti dice cosa non si raggiunge)

## Regole
- Niente personaggi, grafica, nomi o suoni Nintendo. Il genere sì, Mario no.
- Tutti i testi in italiano, tono ironico. I testi stanno in `src/ui/messages.ts`.
- Stile: vettoriale flat iOS (decisione v0.2, sostituisce la pixel art). Niente emoji nell'interfaccia: icone SVG a tratto in `src/ui/icons.ts`.
- Unità di mondo del prototipo (livello alto 270, terreno a 240). Lo zoom mostra almeno 200×120 unità: personaggio grande.
- HUD e tasti stanno nelle bande laterali: niente deve coprire l'area di gioco tranne la Dynamic Island temporanea.
- Bot e test giocano senza personaggio (nessun bonus): i numeri di bilanciamento restano quelli di Fase 2. `playGame(..., char)` prova un collega.
- Fisica: stessi numeri del prototipo (eccezione voluta: `GAME_SPEED = 0.9` in `src/main.ts`). Budget e stelle sono quelli di Fase 2, approvati il 20 nov 2026 dai dati dei bot (`report/`): non cambiarli senza dirlo, e dopo una modifica rifai `npm run balance`.
- Prima di dire "fatto": `npm run build`, `npm test`, `npm run smoke`.
