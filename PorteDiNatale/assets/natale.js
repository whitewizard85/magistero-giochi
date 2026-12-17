/* =========================================================
   Le Quattro Porte di Natale — motore condiviso
   Salvataggi in localStorage con prefisso "nt_".
   Porta I: pagine P1_*.html, chiavi "nt_p1_*"
   Porta II: P2_*, Porta III: P3_*, Porta IV: P4_*.
   Le porte sono indipendenti: nessun progresso passa dall'una all'altra.

   TRAPPOLE: chi cade non perde nulla. Va in infermeria
   e poi torna ESATTAMENTE nella stanza in cui si trovava.
   ========================================================= */

const N = (() => {

  /* ---------- le porte (da aggiornare ogni settimana) ---------- */
  const PORTE = {
    p1: { aperta: true,  numero: 'I',   data: 'venerdì 4 dicembre',  pagina: 'P1_Porta.html' },
    p2: { aperta: true,  numero: 'II',  data: 'venerdì 11 dicembre', pagina: 'P2_Inizio.html' },
    p3: { aperta: true,  numero: 'III', data: 'venerdì 18 dicembre', pagina: 'P3_Inizio.html' },
    p4: { aperta: false, numero: 'IV',  data: 'venerdì 25 dicembre', pagina: 'P4_Inizio.html' }
  };
  const VERSIONE = '3';

  /* ---------- stato ---------- */
  const P = 'nt_';
  const S = {
    leggi:  (k) => { try { return localStorage.getItem(P + k); } catch (e) { return null; } },
    scrivi: (k, v) => { try { localStorage.setItem(P + k, String(v)); } catch (e) {} },
    togli:  (k) => { try { localStorage.removeItem(P + k); } catch (e) {} },
    chiavi: () => { try { return Object.keys(localStorage).filter(k => k.startsWith(P)); } catch (e) { return []; } },
    azzera: () => { S.chiavi().forEach(k => { try { localStorage.removeItem(k); } catch (e) {} }); }
  };

  /* ---------- hash (cyrb53) ---------- */
  function hash(str, seed = 0) {
    let h1 = 0xdeadbeef ^ seed, h2 = 0x41c6ce57 ^ seed;
    for (let i = 0; i < str.length; i++) {
      const ch = str.charCodeAt(i);
      h1 = Math.imul(h1 ^ ch, 2654435761);
      h2 = Math.imul(h2 ^ ch, 1597334677);
    }
    h1 = Math.imul(h1 ^ (h1 >>> 16), 2246822507) ^ Math.imul(h2 ^ (h2 >>> 13), 3266489909);
    h2 = Math.imul(h2 ^ (h2 >>> 16), 2246822507) ^ Math.imul(h1 ^ (h1 >>> 13), 3266489909);
    return (4294967296 * (2097151 & h2) + (h1 >>> 0)).toString(36);
  }
  const normalizza = (s) => (s || '').toString().trim().toUpperCase()
      .normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/[^A-Z0-9]/g, '');
  const verifica = (risposta, h) => hash('nt|' + normalizza(risposta)) === h;

  /* ---------- giocatore, codici ---------- */
  const nome = () => (S.leggi('nome') || '').trim() || 'Studente';
  const casa = () => (S.leggi('casa') || '').trim() || '—';
  const ALFA = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  /* in modalità difficilissima i codici cambiano: così la Voce sa quale modalità è stata giocata */
  function codice(gioco) {
    const v = PORTA_DI_GIOCO[gioco];
    const d = v && S.leggi(v + '_modo') === 'difficile' ? '|D' : '';
    const base = hash('natale|' + normalizza(nome()) + '|' + gioco + d, 12);
    let n = parseInt(base.slice(-9), 36), out = '';
    for (let i = 0; i < 8; i++) { out += ALFA[n % 32]; n = Math.floor(n / 32) + i * 7 + 3; }
    return out.slice(0, 4) + '-' + out.slice(4);
  }

  /* ---------- dati delle porte ---------- */
  const DATI = {
    p1: {
      nome: 'Porta I', prima: 'P1_Porta.html', infermeria: 'P1_Infermeria.html',
      giochi: {
        ghirlanda: { nome: 'La ghirlanda spenta',  stanza: 'La Porta Rossa',  lettera: 'N', colore: '#E63946' },
        brocche:   { nome: 'Il latte di Natale',   stanza: 'La Dispensa',     lettera: 'U', colore: '#2A9D8F' },
        impronte:  { nome: 'Le impronte storte',   stanza: 'La Stalla',       lettera: 'L', colore: '#F4A300' },
        albero:    { nome: 'L\'albero in disordine', stanza: 'Il Salone',     lettera: 'E', colore: '#3A86FF' },
        carillon:  { nome: 'Il carillon',          stanza: 'La Soffitta',     lettera: 'I', colore: '#FF5FA2' },
        calze:     { nome: 'La calza col carbone', stanza: 'Il Camino',       lettera: 'C', colore: '#7B2CBF' }
      },
      ordine: ['ghirlanda', 'brocche', 'impronte', 'albero', 'carillon', 'calze'],
      oggetti: { lanterna: 'una lanterna della stalla' },
      ordineOgg: ['lanterna']
    },
    p2: {
      nome: 'Porta II', prima: 'P2_Inizio.html', infermeria: 'P2_Infermeria.html', modi: true,
      giochi: {
        cifrario:  { nome: 'La scritta sulla porta', stanza: 'Il Cortile',         lettera: 'S', colore: '#E63946' },
        lucchetto: { nome: 'Il lucchetto della scala', stanza: 'L\'Atrio',          lettera: 'A', colore: '#2A9D8F' },
        candele:   { nome: 'Le candele rubate',      stanza: 'La Cappella',        lettera: 'T', colore: '#F4A300' },
        bugiardi:  { nome: 'Chi mente?',             stanza: 'La Sala dei Ritratti', lettera: 'L', colore: '#3A86FF' },
        ricetta:   { nome: 'La ricetta segreta',     stanza: 'Il Laboratorio',     lettera: 'L', colore: '#FF5FA2' },
        slitta:    { nome: 'La slitta sui tetti',    stanza: 'L\'Osservatorio',     lettera: 'E', colore: '#7B2CBF' }
      },
      ordine: ['cifrario', 'lucchetto', 'candele', 'bugiardi', 'ricetta', 'slitta'],
      oggetti: {}, ordineOgg: [],
      /* biglietti nascosti: n = modalità normale, d = difficilissima */
      biglietti: {
        neve: { dove: 'Il Cortile',
          n: 'Gluggagægir scrive spostando ogni lettera di <b>3 passi avanti</b> nell\'alfabeto (A→D, B→E… X→A, Y→B, Z→C).',
          d: 'Prove di Gluggagægir: <b>SLITTA → JNDHFM</b>.<br>A=0, B=1 … Z=25 · due lettere alla volta · tutto modulo 26.<br>Una matrice 2×2 fa tutto il lavoro.' },
        stemma: { dove: 'L\'Atrio',
          n: 'Kertasníkir trema quando gli lasci un <b>multiplo di 4</b>.',
          d: 'Le coppie che Kertasníkir teme: (0,0) (1,2) (3,5) (4,7) (6,10) …' },
        cero: { dove: 'La Cappella',
          n: 'La prima cifra è il numero delle porte del calendario.',
          d: 'Contati a settimane, i gradini lasciano <b>4 giorni</b> in più.' },
        cornice: { dove: 'La Sala dei Ritratti',
          n: 'La seconda cifra è la metà della prima.',
          d: 'Undici gradini per rampa: l\'ultima rampa ne ha <b>9</b>.' },
        farina: { dove: 'Il Laboratorio',
          n: 'La terza cifra è la somma delle altre due.',
          d: 'Se i tredici Ragazzi di Yule si spartiscono i gradini, ne avanzano <b>6</b>.' },
        bocca: { dove: 'Il Laboratorio',
          n: 'Il ritratto n. 3 ha detto: «Qui c\'è <b>esattamente un</b> bugiardo.»',
          d: 'Il ritratto n. 6 ha detto: «<b>Almeno 5</b> di noi mentono.»' },
        ricettario: { dove: 'La Sala dei Ritratti',
          n: 'Bjúgnakrækir non usa mai due volte lo stesso ingrediente.',
          d: 'Bjúgnakrækir non usa mai due volte lo stesso ingrediente.' },
        mappa: { dove: 'L\'Osservatorio',
          n: 'Parti da un camino con un numero <b>dispari</b> di tetti.',
          d: 'La slitta ripassa solo dove deve. Accoppia i camini dispari, ma non con i primi che trovi.' }
      },
      ordineBig: ['neve', 'stemma', 'cero', 'cornice', 'farina', 'bocca', 'ricettario', 'mappa']
    },
    p3: {
      nome: 'Porta III', prima: 'P3_Inizio.html', infermeria: 'P3_Infermeria.html', modi: true,
      giochi: {
        rebus:      { nome: 'Il rebus sulla roccia',  stanza: 'L\'Ingresso',        lettera: 'R', colore: '#E63946' },
        cruciverba: { nome: 'Il cruciverba di Grýla', stanza: 'La Dispensa',        lettera: 'E', colore: '#2A9D8F' },
        intarsio:   { nome: 'L\'intarsio del baule',  stanza: 'Il Telaio',          lettera: 'G', colore: '#F4A300' },
        bilancia:   { nome: 'Il regalo col carbone',  stanza: 'La Grotta dei Doni', lettera: 'A', colore: '#3A86FF' },
        differenze: { nome: 'Le due cucine',          stanza: 'La Tana di Grýla',   lettera: 'L', colore: '#FF5FA2' },
        lago:       { nome: 'Il lago gelato',         stanza: 'Il Lago',            lettera: 'O', colore: '#7B2CBF' }
      },
      ordine: ['rebus', 'cruciverba', 'intarsio', 'bilancia', 'differenze', 'lago'],
      oggetti: {}, ordineOgg: [],
      biglietti: {
        ghiacciolo: { dove: 'L\'Ingresso',
          n: 'Ogni figura si legge col suo nome. La prima è una <b>torre</b>.',
          d: 'Si legge da sinistra a destra: prima le lettere scritte su una figura, poi il nome della figura.' },
        coperta: { dove: 'La Grotta dei Doni',
          n: 'Dividi i regali in <b>tre</b> mucchietti uguali.',
          d: 'Tre pesate danno al massimo 27 risposte. I casi possibili sono 24: non sprecarne nessuno.' },
        barattolo: { dove: 'La Dispensa',
          n: 'Le parole del baule: CALZA, RENNA, ABETE, CARTA, LENTE, AMARE.',
          d: 'Nel baule c\'è una <b>BRINA</b>, e si legge da sinistra a destra.' },
        rocchetto: { dove: 'Il Telaio',
          n: 'Nel cruciverba, il nome della madre dei tredici si scrive senza accenti: <b>GRYLA</b>.',
          d: 'Nel cruciverba, il nome della madre dei tredici si scrive senza accenti.' },
        slittino: { dove: 'Il Lago',
          n: 'Una differenza è nel cielo.',
          d: 'Una differenza è negli <b>occhi</b> del gatto.' },
        pipa: { dove: 'La Tana di Grýla',
          n: 'Sul lago, la prima scivolata è verso <b>sinistra</b>.',
          d: 'Sul lago, le prime due scivolate sono <b>sinistra</b> e <b>su</b>.' }
      },
      ordineBig: ['ghiacciolo', 'coperta', 'barattolo', 'rocchetto', 'slittino', 'pipa']
    },
    p4: { nome: 'Porta IV',  prima: 'P4_Inizio.html', infermeria: 'P4_Infermeria.html', giochi: {}, ordine: [], oggetti: {}, ordineOgg: [] }
  };
  const PORTA_DI_GIOCO = {};
  Object.entries(DATI).forEach(([v, d]) => Object.keys(d.giochi).forEach(g => PORTA_DI_GIOCO[g] = v));

  const pagina = () => (location.pathname.split('/').pop() || 'index.html');
  const porta = () => { const m = pagina().match(/^P([1-4])_/); return m ? 'p' + m[1] : 'p1'; };
  const D = () => DATI[porta()];
  const giocoDi = (g) => DATI[PORTA_DI_GIOCO[g]].giochi[g];

  const risolto = (g) => S.leggi(PORTA_DI_GIOCO[g] + '_g_' + g) === '1';
  const ha = (o) => S.leggi(porta() + '_o_' + o) === '1';
  const prendi = (o) => S.scrivi(porta() + '_o_' + o, '1');
  const segna = (k) => S.scrivi(porta() + '_' + k, '1');
  const fatto = (k) => S.leggi(porta() + '_' + k) === '1';
  const modo = () => S.leggi(porta() + '_modo') || '';
  const difficile = () => modo() === 'difficile';
  function azzeraPorta(v) { S.chiavi().filter(k => k.startsWith(P + v + '_')).forEach(k => { try { localStorage.removeItem(k); } catch (e) {} }); }

  /* ---------- suoni (Web Audio) ---------- */
  let ctx = null;
  function nota(f, d = .5, inizio = 0, forma = 'sine', vol = .12) {
    try {
      ctx = ctx || new (window.AudioContext || window.webkitAudioContext)();
      const t = ctx.currentTime, o = ctx.createOscillator(), g = ctx.createGain();
      o.type = forma; o.frequency.setValueAtTime(f, t + inizio);
      g.gain.setValueAtTime(0, t + inizio);
      g.gain.linearRampToValueAtTime(vol, t + inizio + .02);
      g.gain.exponentialRampToValueAtTime(.0001, t + inizio + d);
      o.connect(g).connect(ctx.destination); o.start(t + inizio); o.stop(t + inizio + d + .05);
    } catch (e) {}
  }
  function suono(tipo) {
    if (tipo === 'ok')       { nota(784, .4); nota(988, .4, .1); nota(1175, .5, .2); nota(1568, .9, .3, 'triangle', .08); }
    if (tipo === 'clic')     { nota(1320, .08, 0, 'triangle', .05); }
    if (tipo === 'no')       { nota(200, .25, 0, 'sawtooth', .05); }
    if (tipo === 'trappola') { nota(330, .3, 0, 'square', .06); nota(247, .4, .2, 'square', .06); nota(165, .9, .4, 'sawtooth', .08); }
  }

  const vai = (p) => { location.href = p + '?v=' + VERSIONE + '.' + Date.now().toString(36); };

  /* ---------- popup ---------- */
  function popup(titolo, html, bottoni = [{ testo: 'Continua' }], tipo = '') {
    return new Promise((ok) => {
      const v = document.createElement('div'); v.className = 'velo';
      v.innerHTML = `<div class="finestra ${tipo}" role="dialog" aria-modal="true">
        ${titolo ? `<h3>${titolo}</h3>` : ''}<div>${html}</div><div class="scelte"></div></div>`;
      const sc = v.querySelector('.scelte');
      bottoni.forEach((b, i) => {
        const el = document.createElement('button'); el.textContent = b.testo;
        if (b.classe) el.className = b.classe;
        el.onclick = () => { v.remove(); ok(b.valore !== undefined ? b.valore : i); };
        sc.appendChild(el);
      });
      document.body.appendChild(v);
      sc.querySelector('button').focus();
    });
  }

  /* ---------- immagini ----------
     Ogni stanza mostra images/<NomePagina>.jpg sotto il titolo; ogni trappola images/T_<id>.jpg.
     Se il file manca, lo spazio sparisce. */
  const immagine = (nome, classe = 'scena') =>
    `<figure class="${classe}"><img src="images/${nome}.jpg?v=${VERSIONE}" alt="" loading="lazy" onerror="this.parentNode.remove()"></figure>`;
  function scena() {
    const h = document.querySelector('.titolo');
    if (!h || document.querySelector('figure.scena')) return;
    h.insertAdjacentHTML('afterend', immagine(pagina().replace('.html', '')));
  }

  /* ---------- trappole ---------- */
  function trappola(id, titolo, testo) {
    suono('trappola');
    document.body.classList.add('scossa');
    const v = porta();
    S.scrivi(v + '_ritorno', pagina());
    S.scrivi(v + '_trappola', id);
    S.scrivi(v + '_infermeria', '1');
    S.scrivi(v + '_cadute', (parseInt(S.leggi(v + '_cadute') || '0', 10) || 0) + 1);
    return popup(titolo, immagine('T_' + id) + testo, [{ testo: 'Tutto gira…', classe: 'pericolo' }], 'trappola')
      .then(() => vai(D().infermeria));
  }

  /* ---------- lucine: festone in cima alla pagina ---------- */
  const COLORI = ['#E63946', '#2A9D8F', '#F4A300', '#3A86FF', '#FF5FA2', '#7B2CBF'];
  function festone() {
    if (document.querySelector('.festone')) return;
    const f = document.createElement('div'); f.className = 'festone'; f.setAttribute('aria-hidden', 'true');
    let html = '<svg viewBox="0 0 1000 40" preserveAspectRatio="none"><path d="M0 6 Q 50 30 100 6 T 200 6 T 300 6 T 400 6 T 500 6 T 600 6 T 700 6 T 800 6 T 900 6 T 1000 6" fill="none" stroke="#2F4F3A" stroke-width="2"/></svg>';
    for (let i = 0; i < 20; i++) {
      html += `<span class="lampadina" style="left:${2.5 + i * 5}%;--c:${COLORI[i % COLORI.length]};animation-delay:${(i % 4) * .45}s"></span>`;
    }
    f.innerHTML = html;
    document.body.prepend(f);
  }

  /* ---------- la calza (inventario) ---------- */
  function lucineHtml(soloRisolti = true) {
    const d = D();
    return '<div class="filo">' + d.ordine.map(g => {
      const r = risolto(g), x = d.giochi[g];
      return `<span class="bulbo ${r ? 'acceso' : ''}" style="--c:${x.colore}">${r || !soloRisolti ? x.lettera : ''}</span>`;
    }).join('') + '</div>';
  }
  function calza() {
    const b = document.createElement('button');
    b.className = 'calza-apri'; b.textContent = 'La tua calza';
    b.onclick = () => {
      const d = D();
      const ogg = d.ordineOgg.filter(ha).map(o => `<li>${d.oggetti[o]}</li>`).join('');
      const giochi = d.ordine.map(g => `<li>${risolto(g) ? '<span class="ok">✓</span>' : '<span class="nota">·</span>'} ${d.giochi[g].nome}</li>`).join('');
      let big = '';
      if (d.biglietti) {
        const presi = d.ordineBig.filter(b => ha('b_' + b));
        big = `<p class="nota" style="margin:12px 0 4px">Biglietti trovati: ${presi.length} su ${d.ordineBig.length}</p>`
          + (presi.length ? '<ul class="lista biglietti">' + presi.map(b => `<li><span class="nota">${d.biglietti[b].dove}</span><br>${d.biglietti[b][difficile() ? 'd' : 'n']}</li>`).join('') + '</ul>' : '');
      }
      popup('La tua calza', `<p class="nota">${nome()} · ${casa()}${modo() ? ' · ' + (difficile() ? '❄ difficilissima' : 'normale') : ''}</p>
        ${lucineHtml()}
        ${ogg ? `<ul class="lista">${ogg}</ul>` : ''}
        <ul class="lista">${giochi}</ul>${big}`, [{ testo: 'Chiudi' }]);
    };
    document.body.appendChild(b);
  }

  /* ---------- neve ---------- */
  function neve() {
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const c = document.createElement('div'); c.className = 'neve'; c.setAttribute('aria-hidden', 'true');
    let h = '';
    for (let i = 0; i < 26; i++) {
      const s = 4 + Math.random() * 6;
      h += `<i style="left:${Math.random() * 100}%;width:${s}px;height:${s}px;animation-duration:${9 + Math.random() * 10}s;animation-delay:${-Math.random() * 18}s"></i>`;
    }
    c.innerHTML = h; document.body.prepend(c);
  }

  /* ---------- biglietti nascosti ----------
     Ogni elemento con data-biglietto="id" nasconde un biglietto.
     In modalità normale luccica; in quella difficilissima no. */
  function segreti() {
    const d = D(); if (!d.biglietti) return;
    document.querySelectorAll('[data-biglietto]').forEach(el => {
      const id = el.dataset.biglietto, b = d.biglietti[id]; if (!b) return;
      el.classList.add('segreto');
      if (!difficile() && !ha('b_' + id)) el.classList.add('luccica');
      el.setAttribute('role', 'button'); el.tabIndex = 0;
      const apri = (e) => {
        e.stopPropagation();
        const nuovo = !ha('b_' + id);
        prendi('b_' + id); el.classList.remove('luccica');
        if (nuovo) suono('ok'); else suono('clic');
        popup(nuovo ? 'Un biglietto!' : 'Il biglietto', `<p class="biglietto">${b[difficile() ? 'd' : 'n']}</p><p class="nota" style="text-align:center">Lo metti nella calza.</p>`);
      };
      el.addEventListener('click', apri);
      el.addEventListener('keydown', (e) => { if (e.key === 'Enter') apri(e); });
    });
  }

  /* ---------- ingresso in una stanza ----------
     opzioni: { richiede: () => bool, tipo: 'porta'|'neutra', immagine: bool } */
  function stanza(opz = {}) {
    festone(); neve();
    if (!S.leggi('nome') && pagina() !== 'Benvenuto.html') { vai('Benvenuto.html'); return false; }
    if (opz.tipo !== 'neutra') {
      const v = porta(), d = D();
      if (S.leggi(v + '_infermeria') === '1' && pagina() !== d.infermeria) { vai(d.infermeria); return false; }
      if (opz.richiede && !opz.richiede()) {
        const ultima = S.leggi(v + '_stanza');
        vai(ultima && ultima !== pagina() ? ultima : d.prima); return false;
      }
      if (d.modi && !modo() && pagina() !== d.prima) { vai(d.prima); return false; }
      if (pagina() !== d.infermeria) S.scrivi(v + '_stanza', pagina());
      document.body.classList.add('porta-' + v);
      if (modo()) document.body.classList.add('modo-' + modo());
      calza();
      segreti();
    }
    if (opz.immagine !== false) scena();
    return true;
  }

  /* ---------- gioco risolto ---------- */
  function sigilla(g, contenitore, messaggio = '') {
    const prima = !risolto(g);
    S.scrivi(PORTA_DI_GIOCO[g] + '_g_' + g, '1');
    if (contenitore) {
      contenitore.classList.add('risolto');
      let s = contenitore.querySelector('.sigillo');
      if (!s) { s = document.createElement('div'); s.className = 'sigillo'; contenitore.appendChild(s); }
      const x = giocoDi(g);
      s.innerHTML = `<span class="bulbo acceso" style="--c:${x.colore}">${x.lettera}</span>
        <span>Una lucina si riaccende! ${messaggio}<br>Codice: <strong>${codice(g)}</strong></span>`;
    }
    if (prima) suono('ok');
    return prima;
  }

  return { PORTE, S, hash, normalizza, verifica, nome, casa, codice, DATI, porta, giocoDi,
           get GIOCHI() { return D().giochi; }, get ORDINE() { return D().ordine; },
           risolto, ha, prendi, segna, fatto, suono, nota, vai, popup, trappola, stanza, sigilla,
           pagina, immagine, lucineHtml, modo, difficile, azzeraPorta };
})();
