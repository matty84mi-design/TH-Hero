// Genera la pagina del rapporto notturno (HTML autonomo) dai risultati dei bot.
// Uso: npx tsx scripts/report.ts <file html di uscita> [immagine tutorial jpg]
import { readFileSync, writeFileSync, existsSync } from 'node:fs';

const B = JSON.parse(readFileSync('report/balance.json', 'utf8'));
const P = existsSync('report/proposals.json') ? JSON.parse(readFileSync('report/proposals.json', 'utf8')) : null;
const out = process.argv[2] ?? 'report/index.html';
const tutImg = process.argv[3] && existsSync(process.argv[3]) ? 'data:image/jpeg;base64,' + readFileSync(process.argv[3]).toString('base64') : '';

const SK = ['principiante', 'medio', 'esperto'] as const;
const SKC: Record<string, string> = { principiante: 'var(--s1)', medio: 'var(--s2)', esperto: 'var(--s3)' };
const eur = (v: number) => '€ ' + Math.round(v).toLocaleString('it-IT');
const esc = (s: string) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
const totalGames = Object.values(B.base).reduce((a: number, L: any) => a + SK.reduce((b, s) => b + L.campaign[s].games, 0), 0)
  + B.variants.reduce((a: number, v: any) => a + SK.reduce((b, s) => b + v.result[s].games, 0), 0)
  + (P ? Object.values(P.verify).length * 3 * P.games : 0);

/** Striscia orizzontale: per ogni bravura la bolletta (p10–p90 e mediana) rispetto a budget e soglie delle stelle. */
function billStrip(L: any, stars: { three: number; two: number }, budget: number, label: string) {
  const c = L.campaign, W = 640, H = 150, x0 = 104, x1 = W - 16;
  const max = Math.max(budget * 1.08, ...SK.map((s) => c[s].bill.p90));
  const X = (v: number) => x0 + ((x1 - x0) * v) / max;
  const rows = SK.map((s, i) => {
    const y = 34 + i * 34, b = c[s].bill;
    return `<text x="${x0 - 10}" y="${y + 4}" text-anchor="end" class="lab">${s}</text>
      <line x1="${X(b.p10)}" x2="${X(b.p90)}" y1="${y}" y2="${y}" stroke="${SKC[s]}" stroke-width="10" stroke-linecap="round" opacity=".35"/>
      <circle cx="${X(b.p50)}" cy="${y}" r="7" fill="${SKC[s]}"/>
      <text x="${Math.min(X(b.p90) + 10, x1 - 70)}" y="${y + 4}" class="val">${eur(b.p50)}</text>`;
  }).join('');
  const mark = (v: number, t: string, cls: string) => `<line x1="${X(v)}" x2="${X(v)}" y1="14" y2="${H - 22}" class="${cls}"/><text x="${X(v)}" y="${H - 8}" text-anchor="middle" class="tick">${t}</text>`;
  return `<figure class="chart"><svg viewBox="0 0 ${W} ${H}" role="img" aria-label="${esc(label)}">
    ${mark(stars.three, '3★ ' + Math.round(stars.three / 1000) + 'k', 'thr')}${mark(stars.two, '2★ ' + Math.round(stars.two / 1000) + 'k', 'thr')}${mark(budget, 'budget ' + Math.round(budget / 1000) + 'k', 'bud')}
    ${rows}</svg><figcaption>${esc(label)}. Pallino = bolletta mediana, barra = dal 10° al 90° percentile.</figcaption></figure>`;
}

/** Barre: percentuale di vittorie per bravura, per più gruppi (livelli o varianti). */
function winBars(groups: { name: string; c: any }[], label: string) {
  const W = 640, gh = 30, H = 24 + groups.length * (gh * 3 + 18), x0 = 170, x1 = W - 56;
  let y = 16, body = '';
  for (const g of groups) {
    body += `<text x="0" y="${y + 12}" class="glab">${esc(g.name)}</text>`;
    SK.forEach((s, i) => {
      const yy = y + 18 + i * gh * 0.8, v = g.c[s].win, w = ((x1 - x0) * v) / 100;
      body += `<text x="${x0 - 8}" y="${yy + 11}" text-anchor="end" class="lab">${s}</text><rect x="${x0}" y="${yy}" width="${x1 - x0}" height="16" rx="4" class="track"/><rect x="${x0}" y="${yy}" width="${Math.max(2, w)}" height="16" rx="4" fill="${SKC[s]}"/><text x="${x0 + w + 8 > x1 - 4 ? x1 + 6 : x0 + w + 8}" y="${yy + 12}" class="val">${v}%</text>`;
    });
    y += gh * 3 + 18;
  }
  return `<figure class="chart"><svg viewBox="0 0 ${W} ${y}" role="img" aria-label="${esc(label)}">${body}</svg><figcaption>${esc(label)}</figcaption></figure>`;
}

/** Stelle: barra impilata 0/1/2/3 per bravura. */
function starBars(stars: Record<string, number[]>, label: string) {
  const W = 640, x0 = 104, x1 = W - 16, cols = ['var(--st0)', 'var(--st1)', 'var(--st2)', 'var(--st3)'];
  const body = SK.map((s, i) => {
    const y = 10 + i * 30, tot = stars[s].reduce((a, b) => a + b, 0) || 1;
    let x = x0;
    const seg = stars[s].map((n, k) => { const w = ((x1 - x0) * n) / tot; const r = n ? `<rect x="${x}" y="${y}" width="${w}" height="18" fill="${cols[k]}"/>${w > 34 ? `<text x="${x + w / 2}" y="${y + 13}" text-anchor="middle" class="inbar">${k ? k + '★' : 'perde'} ${Math.round((n / tot) * 100)}%</text>` : ''}` : ''; x += w; return r; }).join('');
    return `<text x="${x0 - 10}" y="${y + 13}" text-anchor="end" class="lab">${s}</text>${seg}`;
  }).join('');
  return `<figure class="chart"><svg viewBox="0 0 ${W} 100" role="img" aria-label="${esc(label)}">${body}</svg><figcaption>${esc(label)}</figcaption></figure>`;
}

const ev = (c: any, k: string) => Math.round((c.eventsPerGame[k] ?? 0) * 10) / 10;
const lvSections = [1, 2, 3, 4].map((id) => {
  const L = B.base[id], c = L.campaign, prop = P?.proposals.find((p: any) => p.level === id), ver = P?.verify[id];
  const notes: Record<number, () => string[]> = {
    1: () => [`Anche il principiante chiude con circa ${eur(c.principiante.bill.p50)} su ${eur(L.budget)} di budget e prende 3 stelle nel ${Math.round((c.principiante.stars[3] / c.principiante.games) * 100)}% delle partite. Il budget oggi non fa paura a nessuno.`,
      `Morsi delle spine vampire: ${ev(c.principiante, 'Morso!')} a partita per il principiante, ${ev(c.esperto, 'Morso!')} per l'esperto. Cadute nell'olio: ${ev(c.principiante, 'Splash')} a partita.`],
    2: () => [`Errori al quadro (misuratori): ${ev(c.principiante, 'Circuito sbagliato')} a partita per il principiante, con ${ev(c.principiante, 'Tempo scaduto')} letture finite fuori tempo. L'esperto ne sbaglia ${ev(c.esperto, 'Circuito sbagliato')}.`,
      'Nella prima campagna i bot restavano bloccati tra gli armadi della sala server e dietro le librerie: erano trappole vere, corrette stanotte (vedi sopra).'],
    3: () => [`Il tetto è la parte che costa di più: il principiante tocca in media ${ev(c.principiante, 'Pannello sano: +300 €')} pannelli sani a partita (${eur(ev(c.principiante, 'Pannello sano: +300 €') * 300)}), l'esperto ${ev(c.esperto, 'Pannello sano: +300 €')}.`,
      `È l'unico livello in cui il principiante perde spesso: vince il ${c.principiante.win}% delle volte. Scintille all'inverter: ${ev(c.principiante, 'Scintilla!')} a partita.`],
    4: () => [`Auto cariche (mediana): principiante ${c.principiante.garage.charged.p50}/10, medio ${c.medio.garage.charged.p50}/10, esperto ${c.esperto.garage.charged.p50}/10. Il principiante fa saltare il contatore ${Math.round(c.principiante.garage.blackouts * 10) / 10} volte a partita, medio ed esperto mai.`,
      `La bolletta finale è identica per medio ed esperto (${eur(c.medio.bill.p50)}): dipende solo dagli orari delle auto. Per questo le stelle a bolletta non funzionano in questo livello.`],
  };
  const propRows = prop ? Object.keys(prop.proposed).map((k) => `<tr><th scope="row">${esc(k)}</th><td>${typeof prop.current[k] === 'number' ? eur(prop.current[k]) : esc(String(prop.current[k]))}</td><td class="new">${typeof prop.proposed[k] === 'number' ? eur(prop.proposed[k]) : esc(String(prop.proposed[k]))}</td></tr>`).join('') : '';
  const verStars = ver ? Object.fromEntries(SK.map((s) => [s, ver[s].stars])) : null;
  return `<section class="level" id="l${id}">
    <header class="lh"><span class="lnum">${id}</span><div><h3>${esc(L.name)}</h3><p class="muted">${SK.map((s) => `${s} ${c[s].win}%`).join(' · ')} di vittorie · tempo mediano ${SK.map((s) => c[s].time.p50 + ' s').join(' / ')}</p></div></header>
    ${billStrip(L, L.stars, L.budget, `Livello ${id}: bolletta finale per bravura, con budget e soglie attuali`)}
    ${starBars(Object.fromEntries(SK.map((s) => [s, c[s].stars])), `Livello ${id}: stelle prese oggi (300 partite per bravura)`)}
    <ul class="notes">${notes[id]().map((n) => `<li>${esc(n)}</li>`).join('')}</ul>
    ${prop ? `<div class="prop"><h4>Proposta (da approvare: il gioco non è cambiato)</h4>
      <div class="tablewrap"><table><thead><tr><th></th><th>Oggi</th><th>Proposta</th></tr></thead><tbody>${propRows}</tbody></table></div>
      <ul class="why">${prop.why.map((w: string) => `<li>${esc(w)}</li>`).join('')}</ul>
      ${verStars ? starBars(verStars, `Verifica: stelle con i numeri proposti (${P.games} partite per bravura)`) : ''}</div>` : ''}
  </section>`;
}).join('');

const variantGroups = (lv: number) => B.variants.filter((v: any) => v.level === lv).map((v: any) => ({ name: v.label, c: v.result }));
const l4Groups = [{ name: 'Oggi (50 kW)', c: B.base[4].campaign }, ...variantGroups(4)];

const html = `<title>Rapporto notturno Watt Hero</title>
<meta name="claude:viewport-fit-sides" content="cover">
<link rel="preconnect" href="https://fonts.googleapis.com">
<link href="https://fonts.googleapis.com/css2?family=Fredoka:wght@500;600;700&family=Inter:wght@400;500;600;700&display=swap" rel="stylesheet">
<style>
/* Rapporto in stile "scheda di cantiere": fondo carta tecnica, accento giallo casco, tre colori per le tre bravure. */
:root {
  --bg: #F4F6FA; --card: #FFFFFF; --ink: #14192A; --muted: #5A6478; --line: #DCE2EC; --accent: #B8860B; --accentBg: #FFF6D6;
  --s1: #E07B39; --s2: #2E7FD6; --s3: #2E8F57; --st0: #C9CFDA; --st1: #F2C9A0; --st2: #9CC3EC; --st3: #6FC08F; --good: #2E8F57; --bad: #C0392B;
  --display: Fredoka, "SF Pro Rounded", system-ui, sans-serif; --body: Inter, -apple-system, "Segoe UI", sans-serif;
}
@media (prefers-color-scheme: dark) { :root:not([data-theme="light"]) {
  --bg: #0B0F19; --card: #151C2C; --ink: #F5F7FB; --muted: #9AA6BF; --line: #263048; --accent: #FFD23A; --accentBg: #2A2410;
  --s1: #FF9F5A; --s2: #6FB2FF; --s3: #5FD38F; --st0: #3A4256; --st1: #8A5A30; --st2: #2E5A8A; --st3: #2E7A4F; --good: #5FD38F; --bad: #FF6B5A; color-scheme: dark; } }
:root[data-theme="dark"] {
  --bg: #0B0F19; --card: #151C2C; --ink: #F5F7FB; --muted: #9AA6BF; --line: #263048; --accent: #FFD23A; --accentBg: #2A2410;
  --s1: #FF9F5A; --s2: #6FB2FF; --s3: #5FD38F; --st0: #3A4256; --st1: #8A5A30; --st2: #2E5A8A; --st3: #2E7A4F; --good: #5FD38F; --bad: #FF6B5A; color-scheme: dark; }
body { background: var(--bg); color: var(--ink); font-family: var(--body); font-size: 15px; line-height: 1.55; }
.wrap { max-width: 920px; margin: 0 auto; padding-left: max(16px, env(safe-area-inset-left, 0px)); padding-right: max(16px, env(safe-area-inset-right, 0px)); padding-block: 28px 64px; display: flex; flex-direction: column; gap: 28px; }
h1, h2, h3, h4 { font-family: var(--display); font-weight: 600; margin: 0; text-wrap: balance; line-height: 1.15; }
h1 { font-size: clamp(30px, 5vw, 44px); } h2 { font-size: 26px; } h3 { font-size: 20px; } h4 { font-size: 16px; }
p { margin: 0; } .muted { color: var(--muted); }
.eyebrow { font-size: 12px; font-weight: 700; letter-spacing: .8px; text-transform: uppercase; color: var(--accent); }
.hero { display: flex; flex-direction: column; gap: 10px; }
.kpis { display: grid; grid-template-columns: repeat(auto-fit, minmax(150px, 1fr)); gap: 10px; margin-top: 8px; }
.kpi { background: var(--card); border: 1px solid var(--line); border-radius: 14px; padding: 12px 14px; }
.kpi b { display: block; font-family: var(--display); font-size: 28px; font-variant-numeric: tabular-nums; }
.kpi span { font-size: 12.5px; color: var(--muted); }
section { display: flex; flex-direction: column; gap: 14px; min-width: 0; }
.card { background: var(--card); border: 1px solid var(--line); border-radius: 16px; padding: 18px; display: flex; flex-direction: column; gap: 12px; min-width: 0; }
.brief li, .notes li, .why li { margin: 4px 0; } .brief, .notes, .why { margin: 0; padding-left: 20px; }
.level { background: var(--card); border: 1px solid var(--line); border-radius: 18px; padding: 18px; }
.lh { display: flex; gap: 12px; align-items: center; }
.lnum { width: 40px; height: 40px; border-radius: 12px; background: var(--accentBg); color: var(--accent); font-family: var(--display); font-weight: 700; font-size: 22px; display: flex; align-items: center; justify-content: center; flex: none; }
.chart { margin: 0; } .chart svg { width: 100%; height: auto; display: block; }
.chart figcaption { font-size: 12px; color: var(--muted); margin-top: 2px; }
.lab { font-size: 12px; fill: var(--muted); font-family: var(--body); } .glab { font-size: 13px; font-weight: 600; fill: var(--ink); font-family: var(--body); }
.val { font-size: 12px; fill: var(--ink); font-weight: 600; font-family: var(--body); font-variant-numeric: tabular-nums; }
.tick { font-size: 11px; fill: var(--muted); font-family: var(--body); } .inbar { font-size: 11px; fill: var(--ink); font-weight: 600; font-family: var(--body); }
.thr { stroke: var(--accent); stroke-width: 1.5; stroke-dasharray: 4 4; } .bud { stroke: var(--bad); stroke-width: 2; }
.track { fill: var(--line); }
.prop { border-top: 1px dashed var(--line); padding-top: 12px; display: flex; flex-direction: column; gap: 10px; }
.tablewrap { overflow-x: auto; }
table { border-collapse: collapse; width: 100%; font-size: 14px; font-variant-numeric: tabular-nums; }
th, td { text-align: left; padding: 7px 10px; border-bottom: 1px solid var(--line); }
thead th { font-size: 12px; color: var(--muted); font-weight: 600; }
td.new { color: var(--good); font-weight: 700; }
.fix { display: grid; grid-template-columns: minmax(0, 1fr); gap: 8px; }
.fix div { display: flex; gap: 10px; align-items: flex-start; }
.pill { font-size: 11px; font-weight: 700; padding: 2px 8px; border-radius: 999px; background: var(--accentBg); color: var(--accent); flex: none; margin-top: 2px; }
.pill.bug { background: color-mix(in srgb, var(--bad) 15%, transparent); color: var(--bad); }
.ideas { display: grid; grid-template-columns: repeat(auto-fit, minmax(250px, 1fr)); gap: 12px; }
.idea { background: var(--card); border: 1px solid var(--line); border-radius: 16px; padding: 16px; display: flex; flex-direction: column; gap: 8px; min-width: 0; }
.idea.rec { border: 2px solid var(--accent); }
.idea dl { margin: 0; display: grid; grid-template-columns: auto minmax(0, 1fr); gap: 4px 10px; font-size: 13.5px; }
.idea dt { color: var(--muted); font-weight: 600; } .idea dd { margin: 0; }
.shot { border-radius: 14px; border: 1px solid var(--line); width: 100%; height: auto; }
.qs ol { margin: 0; padding-left: 20px; } .qs li { margin: 6px 0; }
a { color: var(--s2); }
</style>
<div class="wrap">
  <header class="hero">
    <span class="eyebrow">Watt Hero · rapporto della notte</span>
    <h1>I bot hanno giocato ${totalGames.toLocaleString('it-IT')} partite. Ecco cosa hanno trovato.</h1>
    <p class="muted">Giocatori simulati che usano solo i tasti, come una persona: principiante, medio ed esperto. Ho corretto i difetti veri; i numeri del gioco invece non li ho toccati: le proposte sono qui sotto, da approvare.</p>
    <div class="kpis">
      <div class="kpi"><b>${totalGames.toLocaleString('it-IT')}</b><span>partite simulate</span></div>
      <div class="kpi"><b>9</b><span>difetti corretti (4 nei livelli, 5 nel codice)</span></div>
      <div class="kpi"><b>38</b><span>test automatici, tutti verdi</span></div>
      <div class="kpi"><b>1</b><span>tutorial nuovo, da provare</span></div>
    </div>
  </header>

  <section class="card">
    <h2>In breve</h2>
    <ul class="brief">
      <li><b>Il Livello 2 si poteva rovinare senza rimedio.</b> In tre punti si restava bloccati per sempre (tra due armadi della sala server, dietro le due librerie). Corretto con tre armadietti-gradino.</li>
      <li><b>Nel Livello 3 si poteva salire senza DPI</b>, saltando dalle casse alla seconda rampa. Ora rampe e primo soppalco reggono solo a impianto acceso.</li>
      <li><b>I livelli 1, 2 e 4 sono troppo facili</b> per i bot: tutti vincono quasi sempre e quasi sempre con 3 stelle. Il Livello 3 è l'unico con una vera sfida per il principiante.</li>
      <li><b>Nel Livello 4 le stelle non misurano la bravura</b>: la bolletta finale dipende solo dagli orari delle auto. Propongo stelle a numero di auto cariche.</li>
      <li><b>Attenzione:</b> i bot sono più bravi delle persone (conoscono i comandi e calcolano la strada alla perfezione). Le proposte vanno confermate facendo giocare 3 colleghi.</li>
    </ul>
  </section>

  <section class="card">
    <h2>Cosa ho corretto stanotte</h2>
    <div class="fix">
      <div><span class="pill bug">livello</span><p><b>Livello 2, sala server:</b> chi cadeva nel buco tra due armadi alti 90 non usciva più (il salto arriva a 70). Ora c'è un armadietto che fa da gradino.</p></div>
      <div><span class="pill bug">livello</span><p><b>Livello 2, prima libreria:</b> superata la libreria non si tornava indietro: se avevi lasciato un tubo al neon o il primo quadro, il livello diventava impossibile. Gradino aggiunto.</p></div>
      <div><span class="pill bug">livello</span><p><b>Livello 2, libreria della Direzione:</b> stesso problema verso la fine del livello. Gradino aggiunto anche lì.</p></div>
      <div><span class="pill bug">livello</span><p><b>Livello 3:</b> dalle casse si saltava sulla seconda rampa e si arrivava al tetto senza DPI né inverter. Ora tutte le rampe e il primo soppalco si "accendono" con la corrente.</p></div>
      <div><span class="pill">codice</span><p><b>Misuratori:</b> dopo un errore la selezione saltava da sola alla riga dopo; un doppio tocco su "Stacca" faceva pagare un circuito mai scelto.</p></div>
      <div><span class="pill">codice</span><p><b>Messaggio "corri dal Direttore"</b> anche nei livelli senza porta, e a volte nella partita successiva.</p></div>
      <div><span class="pill">codice</span><p><b>Menu:</b> lo sfondo dei livelli 3 e 4 scorreva fuori dal livello (si vedeva il vuoto); "Livello x di 5" con 4 livelli; nel Livello 4 un "prossimo livello in arrivo" che non c'è più.</p></div>
      <div><span class="pill">nuovo</span><p><b>Controllo trappole</b> tra i test automatici: da ogni punto raggiungibile si deve poter finire il livello. È lui che ha trovato i 4 difetti dei livelli, e impedirà che tornino.</p></div>
    </div>
  </section>

  <section>
    <h2>Livello per livello</h2>
    ${winBars([1, 2, 3, 4].map((id) => ({ name: 'Livello ' + id + ' · ' + B.base[id].name, c: B.base[id].campaign })), 'Percentuale di partite vinte, per livello e bravura (300 partite ciascuna, livelli già corretti)')}
    ${lvSections}
  </section>

  <section class="card">
    <h2>Livello 4: quale leva rende il turno una sfida</h2>
    <p class="muted">Ho provato i numeri solo in simulazione. Il contatore è la leva più efficace: separa chi controlla la potenza da chi attacca tutto senza guardare.</p>
    ${winBars(l4Groups, 'Livello 4: vittorie per bravura con varianti dei numeri (' + B.variantGames + ' partite per bravura a variante)')}
  </section>

  <section class="card">
    <h2>Il tutorial (da provare)</h2>
    <p>Solo alla prima partita del Livello 1: quattro passi che avanzano quando li fai davvero (muoviti, salta, ripara la lampadina, accendi la termocamera). Il tasto giusto si illumina, la bolletta resta ferma fino alla fine, c'è "Salta tutorial" e nel menu "Rivedi il tutorial". Il riquadro sta in alto al posto della Dynamic Island, così il pavimento dove cammini resta libero.</p>
    ${tutImg ? `<img class="shot" src="${tutImg}" alt="Tutorial su iPhone: riquadro in alto che dice di mettersi sotto la lampadina e toccare la chiave inglese, con il tasto illuminato in giallo">` : ''}
  </section>

  <section>
    <h2>Tre idee per nuovi livelli: ufficio tecnico e servizi</h2>
    <p class="muted">Ho inteso VAS come servizi a valore aggiunto (fotovoltaico, ricarica, efficienza, consulenza). Aziende inventate, niente marchio: come da documento.</p>
    <div class="ideas">
      <article class="idea rec"><span class="pill">consigliata</span><h3>Wallbox Express</h3><p>Villetta del cliente: si installa una colonnina di ricarica domestica.</p>
        <dl><dt>Novità</dt><dd>Il cavo ti segue: parti dal quadro con la bobina e il cavo si stende dove cammini. Ha una lunghezza massima e ogni metro costa: la strada più corta vince.</dd>
        <dt>Mini-gioco</dt><dd>Collaudo in ordine a tempo: prova del differenziale, misura della terra, prima ricarica.</dd>
        <dt>Riusa</dt><dd>Rampe, schermata collegamenti del Livello 3, contatore del Livello 4.</dd><dt>Lavoro</dt><dd>Medio (la meccanica del cavo è nuova).</dd></dl></article>
      <article class="idea"><h3>Studio Tecnico Righello</h3><p>Sopralluogo da un cliente prima del preventivo, tipico dell'ufficio tecnico.</p>
        <dl><dt>Novità</dt><dd>Rilievo col metro laser: resti fermo qualche secondo davanti a tetto, contatore, quadro e spazio per l'inverter; se ti muovi la misura si azzera.</dd>
        <dt>Mini-gioco</dt><dd>Dimensiona l'impianto: dai consumi del cliente scegli potenza dei pannelli e taglia dell'inverter. Feedback su autoconsumo e risparmio.</dd>
        <dt>Riusa</dt><dd>Schede del Livello 2, platform dei livelli 1-2.</dd><dt>Lavoro</dt><dd>Medio.</dd></dl></article>
      <article class="idea"><h3>Tetti Ombrosi S.r.l.</h3><p>Progettazione di un impianto su un tetto con camino, antenna e un albero.</p>
        <dl><dt>Novità</dt><dd>Posizioni i pannelli sulla griglia del tetto e il sole si muove in 6 secondi: le ombre mostrano quali pannelli renderebbero poco.</dd>
        <dt>Mini-gioco</dt><dd>È il livello: più produzione con meno pannelli, e le stringhe solo sulla stessa falda.</dd>
        <dt>Riusa</dt><dd>Griglia del tetto del Livello 3.</dd><dt>Lavoro</dt><dd>Alto (puzzle nuovo, animazione delle ombre).</dd></dl></article>
    </div>
  </section>

  <section class="card qs">
    <h2>Cosa ti chiedo di decidere</h2>
    <ol>
      <li>Applico i nuovi budget e soglie delle stelle dei livelli 1-3? (Consiglio: sì, ma dopo una prova con 3 colleghi.)</li>
      <li>Livello 4: stelle in base alle auto cariche e contatore a 45 kW?</li>
      <li>Il tutorial ti piace così, o lo vuoi più corto?</li>
      <li>Quale dei tre nuovi livelli sviluppiamo, se ne sviluppiamo uno?</li>
      <li>Per GitHub Pages mi serve ancora il nome del repository.</li>
    </ol>
  </section>

  <footer class="muted" style="font-size:12px">Dati: ${B.gamesPerCombo} partite per livello e bravura, ${B.variantGames} per variante${P ? `, ${P.games} per verifica delle proposte` : ''}. Generato il ${new Date(B.generated).toLocaleString('it-IT')} da <code>npm run balance</code> e <code>scripts/proposals.ts</code>. I numeri sono di gioco, non sono una diagnosi energetica.</footer>
</div>`;
writeFileSync(out, html);
console.log('rapporto scritto in', out, Math.round(html.length / 1024) + ' kB');
