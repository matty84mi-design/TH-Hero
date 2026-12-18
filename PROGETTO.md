# TH HERO — Documento di progetto

> Dal 3 dic 2026 il gioco si chiama **TH HERO** (prima Watt Hero) e il protagonista è un **PM di Technical Hub**. Le sezioni storiche sotto citano ancora il vecchio nome.

Nov 18, 2026 · @Matty

## Obiettivo e concept

Watt Hero è un platform 2D in pixel art, in stile Mario come genere ma con un personaggio originale: un elettricista che rende efficienti aziende piene di sprechi. Ogni livello è un'azienda; il livello si vince portandola in classe energetica A prima che la bolletta superi il budget.

- **Pubblico**: prima i colleghi, in futuro forse clienti e fiere come strumento di marketing.
- **Tono**: ironico, con battute sugli sprechi aziendali (CFO, Direttore, fantasmi dello stand-by).
- **Piattaforme**: browser su PC (tastiera) e iPhone/iPad (tasti touch sullo schermo, orizzontale).
- **Stile**: mondo in pixel art (risoluzione logica 480×270), interfaccia in vetro stile iOS con Dynamic Island usata come notifica.
- **Vincolo IP**: niente personaggi, grafica o suoni di Nintendo. Il genere sì, Mario no.

## Stato attuale (v0.1)

Esiste un prototipo giocabile del Livello 1 in un solo file HTML (`watt-hero.html`, circa 600 righe, Canvas 2D + JavaScript puro, nessuna libreria). Va messo nel repository come punto di partenza: contiene grafica, fisica e testi già scritti.

| Area | Stato | Note |
| --- | --- | --- |
| Movimento e salto | Fatto | Accelerazione, coyote time, salto variabile, collisioni AABB |
| Livello 1 Spreconi S.p.A. | Fatto | 3.520 px, 2 vasche d'olio, 24 piattaforme |
| Lampadine LED, quadri, perdite d'aria | Fatto | 8 + 3 (+2 esche) + 4 = 15 sprechi |
| Termocamera | Fatto | Vista termica con batteria che si scarica |
| Fantasmi dello stand-by | Fatto | 5 nemici, si eliminano saltandogli sopra |
| Bolletta, budget, classe energetica | Fatto | Budget 30.000 €, classi G→A con colori dell'etichetta UE |
| HUD iOS, Dynamic Island, tasti touch | Fatto | Vetro sfocato, notifiche ironiche |
| Audio | Fatto | Suoni sintetizzati con WebAudio, sibilo delle perdite che cresce avvicinandosi |
| Record personale | Fatto | localStorage, solo sul dispositivo |

**Non verificato**: il livello non è mai stato giocato fino in fondo. Difficoltà, budget e raggiungibilità di ogni salto sono da testare. Testato solo: avvio, movimento e termocamera in Chrome headless, senza errori.

## Game design

Il cuore del gioco è un contatore: la bolletta sale ogni secondo, e sale tanto più veloce quanti più sprechi restano aperti. Ogni riparazione rallenta il contatore e alza la classe energetica.

### Controlli

| Azione | Tastiera | Touch |
| --- | --- | --- |
| Muovi | Frecce o A/D | Tasti sinistra/destra |
| Salta | Spazio, W, freccia su | Tasto grande |
| Ripara (azione) | E, X, Invio | Chiave inglese |
| Termocamera | T, Q | Fotocamera |
| Pausa / audio | P, Esc / M | Tasto pausa |

### Meccaniche del Livello 1

| Meccanica | Come funziona | Regola chiave |
| --- | --- | --- |
| Lampadine LED | Ti avvicini e premi azione | Ogni LED allarga la luce e riduce il buio della scena |
| Quadri elettrici | Si ripara solo con la termocamera accesa | 3 surriscaldati + 2 esche sane: le esche danno un messaggio, nessuna penalità |
| Termocamera | Vista termica (bassa = viola, alta = giallo) | Batteria: −11%/s accesa, +9%/s spenta |
| Perdite d'aria | Sbuffi visibili + sibilo che cresce avvicinandosi | In vista termica appaiono come punti freddi |
| Fantasmi dello stand-by | Pattugliano il pavimento | Salto sopra = eliminato; contatto = +300 € |
| Vasche d'olio | Caduta = respawn sul bordo | +500 € |
| Porta della Direzione | Fine livello | Vittoria solo con 15/15 sprechi risolti |

### Economia

- Bolletta al secondo = 20 + 230 × (quota di sprechi aperti). Con tutto aperto: 250 €/s; con tutto risolto: 20 €/s.
- Sconfitta a 30.000 € ("il CFO ti licenzia").
- Stelle: 3 sotto 14.000 €, 2 sotto 21.000 €, 1 altrimenti.
- Classe energetica: G→B in proporzione agli sprechi risolti, A solo a 15/15.

## Livelli (consegna v1.2)

| # | Azienda (inventata) | Meccanica |
| --- | --- | --- |
| 1 | Spreconi S.p.A. (fabbrica) | LED, termografia dei quadri, perdite d'aria, tutorial |
| 2 | Open Space Infinito S.p.A. (uffici) | tubi al neon, termografia, lettura dei quadri |
| 3 | Logistica Lumaca S.r.l. (magazzino) | inverter, DPI, rampe, tetto a memoria |
| 4 | Hotel Sciupone (parcheggio) | turno delle ricariche con il contatore |
| 5 | Tetti Ombrosi S.r.l. (quartiere) | progetto fotovoltaico con sole e ombre |
| 6 | Picco & Figli S.r.l. (stabilimento) | giornata con l'accumulo |
| 7 | Consorzio Clienti Difficili (uffici) | trattativa con i clienti |

Dopo il Livello 7: premiazione e riepilogo. Il dettaglio di ogni livello è nelle sezioni datate più sotto.

## Criteri di accettazione

Una fase è chiusa solo quando tutti i criteri della lista sono veri e verificati, non quando il codice è scritto.

- [ ] Il gioco gira a 60 fps su un iPhone degli ultimi 4 anni e su un PC aziendale
- [ ] Nessun errore nella console del browser dall'avvio alla fine del livello
- [ ] Il Livello 1 si completa da tastiera e da touch, senza salti impossibili
- [ ] Un giocatore alla prima partita capisce cosa fare in meno di 30 secondi, senza spiegazioni a voce
- [ ] Dopo la Fase 1 il comportamento è identico al prototipo (stesse posizioni, stessi numeri)
- [ ] Ogni livello nuovo si aggiunge con un file JSON e al massimo una meccanica nuova nel codice
- [ ] Grafica, nomi e suoni sono tutti originali (nessun elemento Nintendo)

## Decisioni prese (v0.2, 18 nov 2026)

| Decisione | Scelta | Conseguenza |
| --- | --- | --- |
| Stile grafico | Vettoriale flat iOS al posto della pixel art | Tutto il codice di disegno è nuovo; la regola "pixel art 480×270" non vale più |
| Scala | Zoom circa 2x: si vedono almeno 200×120 unità di mondo | Personaggio e oggetti grandi; la camera segue anche in verticale |
| Tasti e HUD | Nelle bande laterali, fuori dall'area di gioco | I tasti non coprono mai il personaggio; su PC le bande mostrano i tasti della tastiera |
| Nemico | Spina vampira al posto del fantasma dello stand-by | Testi e riepilogo finale aggiornati ("spine staccate") |
| Protagonista | Tecnico moderno: casco bianco, giacca tecnica, tablet | Il tablet diventa arancione con la termocamera accesa |

Restano identici al prototipo: posizioni del Livello 1, fisica, bolletta, budget, stelle, classi energetiche, audio.
Quindi il criterio "comportamento identico al prototipo" della Fase 1 vale per logica e numeri, non per grafica e testi.

## Livello 2 · Open Space Infinito S.p.A. (v0.3, 18 nov 2026)

Sostituisce il "Caseificio Sprecone" della tabella Livelli. Ambiente ufficio di sera, motto «Le luci restano accese, come le riunioni».

| Meccanica | Come funziona | Regola chiave |
| --- | --- | --- |
| Tubi al neon → LED | Come le lampadine del Livello 1 | 6 tubi |
| Termografia | Come nel Livello 1 | 3 quadri caldi + 2 esche |
| Misuratori (nuova) | Al quadro di zona si apre la lettura: ora, 4 circuiti con i kW. Scegli quello che spreca e lo stacchi | Errore = +200 € e riprovi; 10 secondi, allo scadere +200 € e si chiude; giocatore e nemici fermi, bolletta no |

Numeri da tarare in Fase 2: 12 sprechi, budget 32.000 €, stelle 15.000 / 22.000 €, 6 spine vampire.
Il Livello 2 si sblocca vincendo il Livello 1 (salvato sul dispositivo). Un test automatico verifica che ogni salto sia fattibile.

## Livello 3 · Logistica Lumaca S.r.l. (v0.4, 18 nov 2026)

Capannone a 4 piani collegati da rampe a zig-zag (niente scale: si cammina e si salta, nessun tasto in più). Rampe e soppalchi si attraversano da sotto.

| Meccanica | Come funziona | Regola chiave |
| --- | --- | --- |
| Impianto inverter | Il magazzino è senza corrente. Raccogli 4 componenti (sezionatore, inverter, cavi delle stringhe, cavo AC; due su scaffali/casse alte) e collegali al quadro a parete: apri il sezionatore, 4 cavi ai morsetti giusti (ordine dei morsetti casuale), richiudi e accendi | Cavo toccato in tensione o morsetto sbagliato = scintilla, +300 €, riprovi |
| DPI | Tornata la corrente, l'armadietto con serratura elettrica si apre e li indossi tutti: casco, imbracatura, guanti, scarpe, giacca | Sbarra della prima rampa chiusa finché l'impianto non è acceso |
| Bobine di cavo | Escono dal nastro in cima e scendono rotolando lungo tutte le rampe, accelerando in discesa | Si saltano; colpo = +300 € |
| Pacchi | Cadono dagli scaffali a ritmo fisso; un'ombra tratteggiata avvisa 1,2 s prima | Colpo = +300 € |
| Tetto (memoria) | 24 pannelli. La termocamera si accende da sola per 3 s a inizio manche, poi tocchi quelli guasti | 4 manche: 3, 4, 5, 6 guasti scelti a caso; pannello sano = +300 € |

Numeri da tarare in Fase 2: budget 32.000 €, stelle 18.000 / 25.000 €, una bobina ogni 3,4 s.

## Livello 4 · Hotel Sciupone (v0.5, 18 nov 2026)

Livello a tempo nel parcheggio dell'hotel, su due piani (0 e 1) senza buchi, collegati da una sola rampa che parte sospesa sopra la testa del personaggio: ci si passa sotto, si sale saltando sull'estremità bassa, si scende arrivando in fondo e lasciandosi cadere. Le auto del piano 0 entrano da sinistra, quelle del piano 1 dal portone a destra (strada di sopra).

| Meccanica | Come funziona | Regola chiave |
| --- | --- | --- |
| Turno | 2 minuti, arrivano 10 auto sempre nello stesso ordine (sfida uguale per tutti) | Vinci se almeno 8 partono all'80% |
| Colonnine | 6 posti: 4 da 11 kW e 2 veloci da 22 kW. Tasto spina per attaccare e staccare (bisogna andare all'auto) | Le auto piene smettono di assorbire, ma tengono occupato il posto |
| Contatore | 45 kW (Fase 2). Superato: 3 s di buio, ricariche ferme | +500 € a ogni scatto; se alla ripartenza sei ancora sopra, scatta di nuovo |
| Partenze | Bigliettino con batteria, obiettivo e countdown; rosso lampeggiante negli ultimi 8 s | Partita scarica = +300 € e recensione negativa |

Numeri da tarare in Fase 2: budget 30.000 €, stelle 15.000 / 20.000 €, bolletta 20 + 130 €/s, velocità di ricarica 0,25 %/s per kW.
Un bot che carica prima chi parte prima chiude 10/10: per una persona, che deve correre tra i piani, sarà più difficile.

## App installabile (v0.6, 19 nov 2026)

Dal link di GitHub Pages, su iPhone: Safari → Condividi → Aggiungi alla schermata Home. Si apre a schermo intero con l'icona (casco da cantiere con saetta) e funziona anche senza rete dopo la prima apertura. La pagina claude.ai non può essere installata: il suo contenitore non permette il service worker.

## Notte del 19 nov 2026: tutorial, bot, trappole

- **Tutorial (Fase 2, fatto):** prima partita del Livello 1, 4 passi (muoviti, salta, ripara, termocamera) che avanzano quando li fai; tasto illuminato; bolletta ferma; "Salta tutorial" e "Rivedi il tutorial" nel menu. Il riquadro sta in alto, al posto della Dynamic Island.
- **Giocatori simulati** (`npm run balance`): principiante, medio, esperto giocano solo con i tasti. Limite: sono più bravi delle persone (sanno i comandi e calcolano la strada); le proposte vanno confermate con 3 colleghi.
- **Controllo trappole** (`npm run traps`, anche in `npm test`): da ogni punto raggiungibile si deve poter finire il livello. Ha trovato 3 punti senza ritorno nel Livello 2 e una scorciatoia senza DPI nel Livello 3: corretti.

## Fase 2 applicata (20 nov 2026)

Scelta: gioco più difficile. Numeri presi dalle simulazioni (l'esperto prende 3 stelle, il medio 2, il principiante 1-2).

| Livello | Budget | 3 stelle sotto | 2 stelle sotto | Altro |
| --- | --- | --- | --- | --- |
| 1 Spreconi | 15.000 € | 6.000 € | 8.000 € | |
| 2 Open Space | 21.000 € | 6.500 € | 9.500 € | |
| 3 Logistica | 32.000 € | 16.500 € | 25.000 € | |
| 4 Hotel | 30.000 € | 10 auto cariche | 9 auto cariche | contatore 45 kW; le stelle contano le auto, non la bolletta |

Le persone sono più lente dei bot: se 3 colleghi non prendono mai 3 stelle, si allargano le soglie del 15%.

## Livello 5 · Tetti Ombrosi S.r.l. (v0.7, 20 nov 2026)

Quartiere di tetti piani di giorno: si salta da un palazzo all'altro (cortile = +300 € e ritorno sul bordo), palazzi più alti, camini e serbatoi come gradini, 6 spine vampire, 2 quadri di campo caldi + 1 esca.

| Meccanica | Come funziona | Regola chiave |
| --- | --- | --- |
| Progetto (nuova) | Al leggio premi Ripara: tetto visto dall'alto. Il sole passa in 6 s (8:00 → 18:00) e le ombre di camino, antenna, vano scala e alberi attraversano la griglia | Poi le ombre spariscono: si posa a memoria. "Rivedi il sole" rimostra il passaggio (la bolletta corre) |
| Posa | Tocchi le caselle per posare N pannelli; ritocchi per toglierli | Tutti sulla stessa falda: dopo il primo pannello l'altra falda non si può usare. La nord rende il 60% |
| Conferma | Serve il 90% della produzione migliore possibile | Sotto: +300 € e riprovi. Sopra: progetto approvato, vedi la resa di ogni pannello |

Tre tetti: Villetta Ombretti (6 pannelli, un camino), Condominio Girasole (7, antenna + vano scala + albero a est), Capannone Penombra (8, due lucernari, camino, albero a ovest).
La produzione si vede solo alla conferma: se si vedesse mentre posi, basterebbe spostare pannelli finché il numero sale e la memoria delle ombre non servirebbe.
Numeri dai bot (60 partite per bravura): bolletta mediana esperto 8.500 €, medio 10.200 €, principiante 13.000 €. Budget 18.000 €, 3 stelle sotto 9.000 €, 2 sotto 11.500 €.

## Più difficile: spine e ostacoli (v0.8, 20 nov 2026)

Richiesta: gioco "leggermente più difficile". Soglie delle stelle lasciate uguali (decisione): le stelle diventano più dure da prendere.

| Livello | Spine | Spine che saltano | Ostacoli nuovi |
| --- | --- | --- | --- |
| 1 Spreconi | 5 → 7 | 2 | 3 getti di vapore (attivi ~1 s ogni 3 s, sbuffano prima di partire) |
| 2 Open Space | 6 → 8 | 2 | 2 sedie da ufficio che rotolano |
| 3 Logistica | 0 → 2 (sui soppalchi) | 1 | muletto al piano terra |
| 4 Hotel | 0 → 1 (piano 1) | 0 | carrello dei bagagli al piano 0 |
| 5 Tetti Ombrosi | 6 → 7 | 1 | 2 piccioni in volo (camminando si passa, saltandoci contro no) |

Spina che salta: quando sei a meno di 46 unità fa un saltello di circa 20 unità; pausa 1,3 s. Ostacoli: non si staccano, colpo = +300 €.
Bot, 60 partite per bravura (3 stelle dell'esperto, prima → dopo): L1 60 → 58, L2 59 → 35, L3 43 → 43, L4 60 → 56 (stelle per auto), L5 56 → 30. Il principiante perde qualche partita in più (L3 7 → 15 su 60, L4 0 → 5).

## Grafica v0.8: luce e profondità (20 nov 2026)

Approvata dal mockup (tavola, sezione "Grafica v0.8"). Stesso stile flat, più atmosfera, nessun effetto sulla logica (`src/render/atmos.ts`):
foschia vicino al pavimento che stacca i piani dello sfondo, raggi di luna dai finestroni (fabbrica), dalla vetrata (ufficio), dai lucernari (magazzino) e fasci di sole (tetti), pulviscolo che fluttua, pozze di luce sul pavimento sotto le lampadine (calde se a incandescenza, fredde se LED), ombre di contatto sotto casse e macchinari, ombra sotto le spine, luce di contorno e riflesso sul casco del tecnico, vignettatura ai bordi. Con la termocamera accesa raggi e pozze spariscono.

## Finale (v0.9, 20 nov 2026)

Vinto il Livello 5 non c'è più la scheda di vittoria normale: parte la premiazione (circa 8 s, tasto Salta). Si apre il sipario, si accende il faro, lo striscione mostra il titolo, il tecnico è sul podio con il trofeo, cadono i coriandoli e le 5 aziende diventano classe A una dopo l'altra.
Poi il riepilogo, con i record migliori di ogni livello su questo dispositivo: stelle totali, titolo, bollette totali, risparmio sul budget, spine staccate, stelle e risultato di ogni livello, cosa manca per il titolo successivo, tasto "Rigioca i livelli".

| Stelle totali | Titolo |
| --- | --- |
| 15 | Leggenda dell'efficienza |
| 10-14 | Tecnico dell'anno |
| meno di 10 | Stagista promettente |

Il record di un livello ora conta prima le stelle e, a parità di stelle, la bolletta più bassa (prima contava solo la bolletta: nel Livello 4 una partita con più auto cariche poteva non diventare record). I record salvano anche spine staccate e auto cariche; quelli vecchi non le hanno e nel riepilogo compare "—".

## Copertina (3 dic 2026)

A ogni apertura del gioco: logo TH HERO con saetta, la frase «Aiuta il PM di Technical Hub ad efficientare le aziende dei clienti.», il PM in primo piano che saluta, la città di notte con i luoghi dei livelli (fabbrica, uffici, magazzino con pannelli, hotel), stelle e finestre che si accendono. «Tocca per iniziare» su telefono, «Premi un tasto per iniziare» su PC; il tocco apre il menu dei livelli e attiva l'audio.

## Personaggi: i 14 colleghi (v1.0, 9 dic 2026)

Dopo la copertina, la prima volta si sceglie il PM (si cambia dal menu, tasto accanto a "Inizia il turno"). Nomi e soprannomi nel codice con l'ok dei colleghi (repository pubblico). Disegni di tre quarti generati da `src/characters.ts`.

| Collega | Punto di forza | Effetto |
| --- | --- | --- |
| Matty | Occhio termico | batteria della termocamera doppia |
| Sanju | Velocista | +12% velocità |
| Gigi, Marty, Tisi | Mobilità | auto cariche il 15% più in fretta |
| Pier, Jack, Com. Magliocco | Memoria | punti caldi (tetto) e ombre (progetti) restano visibili 3 s in più, in trasparenza |
| Mary, Rick | Negoziatore | bolletta -10% |
| Giò | Sicurezza | colpi a metà prezzo (150 €) |
| Raf, Tonia | Analista | 15 s per leggere i quadri invece di 10 |
| Marco | Saltatore | salto +10% |
| Luca | Esplosivo | +12% velocità; spine, ostacoli, bobine e pacchi si disintegrano al contatto (non il vapore) |

- **Chiama un collega** (tasto AIUTO, su PC C): una volta per livello, gratis; 3 suggeriti per il livello o tutti; per 20 s presta il suo punto di forza e corre dietro al giocatore. Pannello aperto = gioco fermo.
- **Cameo**: 1-2 colleghi per livello con un consiglio a fumetto (mai il personaggio che gioca).
- **Frasi di vittoria** di ogni collega; con **Marty** i messaggi ironici diventano seri.
- I record salvano con quale collega sono stati fatti.

Bot (medio, 30 partite per livello): Mary e Luca abbassano la bolletta in tutti i livelli (Luca nel Livello 4: 11.036 € invece di 15.536 €). Occhio termico, Analista e Memoria non si vedono nei bot (loro non sono limitati da batteria, tempo di lettura e memoria): il vantaggio è per le persone. Marco nei bot va un po' peggio perché il bot calcola i salti con la spinta normale: non è un difetto del personaggio.

## Livello 6 · Picco & Figli S.r.l. · Accumulo (v1.1, 9 dic 2026)

Una giornata in 2 minuti (1 secondo = 12 minuti) in uno stabilimento con un accumulo da 600 kWh / 150 kW. Leva **CARICA** a sinistra, leva **SCARICA** a destra (circa 770 unità tra le due, con spine, muletto e casse in mezzo); tirare di nuovo la stessa leva mette la batteria a riposo.

| Regola | Numeri |
| --- | --- |
| Prezzo | ora per ora: ~50 €/MWh di notte, 40 a mezzogiorno (sole), 250 alle 18 |
| Carico | 160-460 kW; picchi alle 8 (420) e alle 17-20 (forno: 450-460) |
| Contratto | 400 kW: se la rete lo supera, scatto = +500 € e 3 s di tregua |
| Bolletta | energia presa dalla rete × prezzo dell'ora × 14 (la giornata vale un mese) |
| Classe | si parte in A, ogni scatto fa scendere di una |
| Vittoria | arrivare a mezzanotte sotto il budget; stelle dalla bolletta |

Calibrazione (simulazione e bot, 10-30 partite): senza toccare le leve 15.118 € (si perde), piano perfetto senza spostamenti 9.771 €, esperto ~11.100 €, medio ~12.100 €, principiante ~13.400 €. Budget 15.000 €, 3 stelle sotto 11.400 €, 2 sotto 12.800 €. Il trucco da imparare: dopo aver caricato, andare alla leva SCARICA prima dei picchi.
A fine giornata il riepilogo mostra il grafico: carico senza batteria, potenza presa dalla rete, prezzo, limite e ore di carica/scarica. Il Livello 6 è l'ultimo: dal riepilogo il tasto "Alla premiazione" porta al finale.

## Livelli tutti aperti (fase di prova, 9 dic 2026)

Per i test tutti i 6 livelli si giocano in qualunque ordine: `ALL_OPEN = true` in `src/storage.ts`. Lo sblocco in sequenza continua a essere salvato: rimettendo `false` torna a funzionare come prima.

## Livello 7 · Consorzio Clienti Difficili · Trattativa (v1.2, 9 dic 2026)

Ultimo livello prima della premiazione. Uffici con 4 sale riunioni: a ogni tavolo il cliente fa un'obiezione e si sceglie la soluzione giusta tra 4. Stesso pannello della lettura dei quadri (Livello 2), senza kW, con le spiegazioni sotto ogni proposta.

| Cliente | Obiezione | Soluzione giusta |
| --- | --- | --- |
| Forni Rossi | penali quando parte il forno | accumulo con taglio dei picchi |
| Logistica Nord | tetto a sud, lavorano di giorno | fotovoltaico in autoconsumo |
| Magazzini Bui | luci accese di notte dove non passa nessuno | LED con sensori di presenza |
| Uffici Verdi | ricarica delle auto con il contatore al limite | colonnine con gestione dinamica dei carichi |

Pazienza 20 s (Analista: 25 s); proposta sbagliata o pazienza finita = +200 €. Poi la porta d'uscita. Bot (40 partite): esperto ~4.900 €, medio ~7.000 €, principiante ~9.800 €. Budget 12.000 €, 3 stelle sotto 5.200 €, 2 sotto 7.600 €.
Analista ora vale "+5 secondi" ovunque (quadri 10 → 15, clienti 20 → 25).

## Consegna (17 dic 2026)

Tolto tutto ciò che non era sviluppato: proposte di livelli non fatti (Cantina, Cabina, Sala monitoraggio, Studio Tecnico), rapporto notturno con le idee, script delle proposte, bottiglie di Tisi. Menu iniziale, scelta del PM, fine livello e riepilogo finale ridimensionati per iPhone in orizzontale.

## Personaggi rivisti uno per uno (17 dic 2026)

Matty: frase «La termocamera non mente.» · Tisi: punto di forza Mobilità (non più Occhio termico) · Luca: niente scritta né nome "capo"; punto di forza "Esplosivo" (stessi effetti) e frase di battaglia «Io non dormo mai!» all'inizio di ogni livello e quando disintegra spine e ostacoli. Gli altri 11 confermati così.

## Nuovo personaggio: Com. Magliocco (18 dic 2026)

Ufficiale di Marina in divisa bianca estiva (berretto con visiera e fregio, spalline, bottoni d'oro, pantaloni bianchi), magro, statura normale, capelli neri, niente barba. Esperto in efficienza energetica e fotovoltaico; punto di forza Memoria. Frasi: «Rotta verso la classe A. Avanti tutta.» · vittoria «Missione compiuta. Si rientra in porto.» · cameo «Pannelli a sud e niente ombre a poppa: così si naviga.» I colleghi ora sono 15.
