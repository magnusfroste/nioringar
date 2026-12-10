/* Nio ringar – jiǔliánhuán 九连环, the Chinese rings puzzle.
   Rule: ring 1 (the rightmost) may always go on or off. Ring k > 1 may go on or off only when
   ring k-1 is on and every ring to the right of it (1 .. k-2) is off. Goal: all rings off.
   The rings read as a binary-reflected Gray code; turned into an ordinary binary number it is
   exactly the number of moves left. Test hook: window.__nr. */
(function () {
  'use strict';
  var V = window.VARLDEN;
  var NS = 'http://www.w3.org/2000/svg';
  window.__errs = [];
  window.addEventListener('error', function (e) { window.__errs.push(String(e.message)); });

  var URSPRUNG = {
    plats: { namn: 'Kina', varldsdel: 'Asien', lat: 34.3, lon: 108.9 },
    tid: [
      { ar: 1510, text: 'nämns i Kina' },
      { ar: 1550, text: 'Cardano skriver om det i Europa' }
    ],
    ord: { sprak: 'kinesiska', skrift: '九连环', lang: 'zh-Hans', latin: 'jiǔliánhuán',
      betyder: '”nio länkade ringar”', uttal: 'djiou-lien-chuan' },
    visste: [
      'Ett leksaksspel med ”nio länkade ringar” nämns i Kina i början av 1500-talet, av författaren Yang Shen.',
      'I Europa skrev matematikern Gerolamo Cardano om pusslet på 1500-talet. Därför kallas det ibland Cardanos ringar.',
      'Med 9 ringar behövs minst 341 drag. Varje ny ring ungefär dubblar antalet.',
      'Mönstret av ringar heter Gray-kod. Samma kod används i dag i vridgivare, till exempel i en ratt som känner hur den vrids.'
    ],
    osaker: 'Det finns berättelser om att pusslet är mycket äldre än så, men de äldsta säkra källorna är från 1500-talet.',
    slakt: 'Klurpussel som löses steg för steg: nio ringar (Kina) · Cardanos ringar (Europa) · Tornet i Hanoi (Frankrike, 1883).'
  };

  /* ---------------- the puzzle ---------------- */
  function gray2bin(g) { var b = g; for (var s = g >> 1; s; s >>= 1) b ^= s; return b; }
  function bin2gray(b) { return b ^ (b >> 1); }
  function on(st, k) { return (st >> (k - 1)) & 1; }
  /* Why ring k cannot move: null when it can. */
  function hinder(st, k) {
    if (k === 1) return null;
    if (!on(st, k - 1)) return 'grannen';
    if (st & ((1 << (k - 2)) - 1)) return 'hoger';
    return null;
  }
  function malBin(n, mal) { return mal === 'pa' ? gray2bin((1 << n) - 1) : 0; }
  function kvar(n, st, mal) { return Math.abs(gray2bin(st) - malBin(n, mal)); }
  function nastaRing(n, st, mal) {
    var b = gray2bin(st), t = malBin(n, mal);
    if (b === t) return 0;
    var b2 = b + (t > b ? 1 : -1), diff = bin2gray(b) ^ bin2gray(b2), k = 1;
    while (diff > 1) { diff >>= 1; k++; }
    return k;
  }

  /* ---------------- state ---------------- */
  var S = { n: 5, st: 31, mal: 'av', drag: 0, minst: 0, klar: false, steg: -1, tips: 0, visaMonster: true, valtN: 5 };

  var TUTORIAL = [
    { n: 1, st: 1, text: 'Det här är ring 1. Den får alltid åka av eller på. Tryck på den!' },
    { n: 2, st: 3, text: 'Ring 2 får bara röra sig när ring 1 sitter på. Ta av ring 2 först, sedan ring 1.' },
    { n: 3, st: 7, text: 'Ring 3 får röra sig när ring 2 sitter på och ring 1 är av. Ta av alla tre! Fastnar du? Tryck på frågetecknet.' }
  ];

  function start(n, mal, st) {
    S.n = n; S.mal = mal || 'av';
    S.st = st != null ? st : (S.mal === 'av' ? (1 << n) - 1 : 0);
    S.drag = 0; S.klar = false; S.tips = 0;
    S.minst = kvar(n, S.st, S.mal);
    document.getElementById('nasta').classList.add('dold');
    document.getElementById('titel').textContent = S.steg >= 0 ? 'Lär dig · steg ' + (S.steg + 1) + ' av 3' :
      n + ' ringar' + (S.mal === 'pa' ? ' · sätt på alla' : '');
    rita();
  }

  function spela(n, mal) {
    S.steg = -1;
    V.visa('spel');
    start(n, mal);
    prata(mal === 'pa' ? 'Nu tvärtom! Sätt på alla ringar igen. Samma regel gäller.' :
      'Ta av alla ' + n + ' ringar. Minst ' + S.minst + ' drag. Lycka till!');
    V.kotte(document.getElementById('spelKotte'));
  }

  function larDig(i) {
    S.steg = i || 0;
    V.visa('spel');
    var t = TUTORIAL[S.steg];
    start(t.n, 'av', t.st);
    prata(t.text);
    V.kotte(document.getElementById('spelKotte'));
  }

  function prata(t) { document.getElementById('prat').textContent = t; }

  /* ---------------- dubbeltryck ----------------
     Ett andra tryck på samma ring (eller samma knapp) inom 450 ms räknas inte – annars åker
     ringen på och genast av igen, och det blir två drag. Ett tryck på en annan ring räknas,
     så den som är snabb kan fortsätta. */
  var SPARR = 450, senastTryck = null, stoppaKlick = false;
  document.addEventListener('pointerdown', function (e) {
    var t = e.target && e.target.closest && e.target.closest('button, .kol');
    if (!t) return;
    var nu = Date.now(), ring = t.getAttribute('data-ring'), f = senastTryck;
    var igen = f && nu - f.t < SPARR && (ring !== null && f.ring !== null ? ring === f.ring :
      Math.abs(e.clientX - f.x) < 40 && Math.abs(e.clientY - f.y) < 40);
    if (igen) {
      stoppaKlick = true;
      e.stopImmediatePropagation(); e.preventDefault();
      return;
    }
    stoppaKlick = false;
    senastTryck = { t: nu, x: e.clientX, y: e.clientY, ring: ring };
  }, true);
  document.addEventListener('click', function (e) {
    var stopp = stoppaKlick;
    stoppaKlick = false;
    if (stopp && e.detail) { e.stopImmediatePropagation(); e.preventDefault(); }
  }, true);

  function tryck(k) {
    if (S.klar || k < 1 || k > S.n) return false;
    var h = hinder(S.st, k);
    if (h) {
      V.sma('pet');
      var g = document.getElementById('ring' + k);
      if (g) { g.classList.add('fel'); setTimeout(function () { g.classList.remove('fel'); }, 500); }
      var kol = document.getElementById('ringar'); kol.classList.remove('skak'); void kol.getBBox; kol.classList.add('skak');
      setTimeout(function () { kol.classList.remove('skak'); }, 400);
      prata(h === 'grannen' ?
        'Ring ' + k + ' sitter fast. Den kan bara röra sig när ring ' + (k - 1) + ' sitter på stången.' :
        'Ring ' + k + ' sitter fast. Ring ' + (k - 1) + ' ska sitta på, och alla ringar till höger om den ska vara av.');
      return false;
    }
    S.st ^= 1 << (k - 1);
    S.drag++;
    S.tips = 0;
    V.sma(on(S.st, k) ? 'plock' : 'plats');
    var left = kvar(S.n, S.st, S.mal);
    if (left === 0) { vinst(); }
    else if (S.steg >= 0) { prata(TUTORIAL[S.steg].text); }
    else { prata(on(S.st, k) ? 'Ring ' + k + ' på.' : 'Ring ' + k + ' av.'); }
    rita();
    return true;
  }

  function vinst() {
    S.klar = true;
    V.sma('stjarna');
    var nasta = document.getElementById('nasta');
    nasta.classList.remove('dold');
    /* på en liten skärm hamnar knappen under kanten – visa den */
    setTimeout(function () { if (nasta.scrollIntoView) nasta.scrollIntoView({ block: 'nearest', behavior: 'smooth' }); }, 50);
    document.getElementById('plan').classList.add('fest');
    setTimeout(function () { document.getElementById('plan').classList.remove('fest'); }, 800);
    if (S.steg >= 0) {
      if (S.steg < TUTORIAL.length - 1) {
        prata('Bra! Nu kommer nästa regel.');
        nasta.textContent = 'Nästa steg';
      } else {
        prata('Du kan reglerna! Siffrorna under ringarna är ett binärt tal. Det talet säger hur många drag som är kvar.');
        nasta.textContent = 'Spela med 4 ringar';
      }
      V.rapport('lektion', S.steg + 1);
      return;
    }
    var extra = S.drag === S.minst ? ' Det är det minsta möjliga!' : ' Det minsta är ' + S.minst + '.';
    prata((S.mal === 'pa' ? 'Alla ringar sitter på! ' : 'Alla ringar är av! ') + 'Du gjorde det på ' + S.drag + ' drag.' + extra);
    nasta.textContent = S.mal === 'av' ? 'Nu tvärtom: sätt på dem' : (S.n < 9 ? 'Prova ' + (S.n + 1) + ' ringar' : 'Börja om med 3');
    V.rapport('runda', { ringar: S.n, drag: S.drag, minst: S.minst });
  }

  function nasta() {
    if (S.steg >= 0) {
      if (S.steg < TUTORIAL.length - 1) return larDig(S.steg + 1);
      S.valtN = 4; markeraAntal(); return spela(4, 'av');
    }
    if (S.mal === 'av') return spela(S.n, 'pa');
    var n = S.n < 9 ? S.n + 1 : 3;
    S.valtN = n; markeraAntal();
    spela(n, 'av');
  }

  function tips() {
    if (S.klar) return 0;
    var k = nastaRing(S.n, S.st, S.mal);
    S.tips = k;
    prata(S.drag === 0 && S.steg < 0 ? 'Kottens tips: börja med ring ' + k + '. Den gröna.' :
      'Kottens tips: tryck på ring ' + k + '. ' + (on(S.st, k) ? 'Ta av den.' : 'Sätt på den.'));
    rita();
    return k;
  }

  /* ---------------- drawing ---------------- */
  var C = 70, L = 40, BASE = 232;
  function el(tag, a, p, t) {
    var e = document.createElementNS(NS, tag);
    for (var k in a) e.setAttribute(k, a[k]);
    if (t != null) e.textContent = t;
    if (p) p.appendChild(e);
    return e;
  }

  function rita() {
    var svg = document.getElementById('ringar'), n = S.n;
    var W = 2 * L + n * C + 30, H = 330;
    svg.setAttribute('viewBox', '0 0 ' + W + ' ' + H);
    svg.style.maxWidth = Math.round(W * 1.4) + 'px';
    svg.innerHTML = '';
    var defs = el('defs', {}, svg);
    var cp = el('clipPath', { id: 'ovanBas' }, defs);
    el('rect', { x: 0, y: 0, width: W, height: BASE + 4 }, cp);
    var xr = L + n * C + 24;   /* the open end of the bar, where rings come off */
    for (var k = n; k >= 1; k--) {
      var i = n - k, x = L + i * C + C / 2, pa = on(S.st, k);
      /* a ring's tap area is its whole column; the outer two reach the edges of the picture */
      var x0 = i === 0 ? 0 : L + i * C, x1 = i === n - 1 ? W : L + (i + 1) * C;
      var kol = el('rect', { x: x0, y: 0, width: x1 - x0, height: H, class: 'kol', tabindex: 0, role: 'button', 'data-ring': k,
        'aria-label': 'Ring ' + k + (pa ? ', på stången' : ', av') }, svg);
      if (S.tips === k) el('rect', { x: L + i * C + 3, y: 4, width: C - 6, height: BASE - 8, rx: 14, class: 'tipsbg' }, svg, null).style.pointerEvents = 'none';
      var g = el('g', { id: 'ring' + k, class: S.tips === k ? 'tips' : '' }, svg);
      g.style.pointerEvents = 'none';
      var y = pa ? 80 : 160;
      var post = el('g', { 'clip-path': 'url(#ovanBas)' }, g);
      el('line', { x1: x, y1: y + 34, x2: x, y2: y + 150, class: 'pinne' }, post);
      /* back half of the ring, the bar, then the front half: the ring goes round the bar */
      el('path', { d: 'M' + (x - 15) + ' ' + y + ' A15 34 0 0 1 ' + (x + 15) + ' ' + y, class: 'ring' }, g);
      if (pa) {
        el('line', { x1: x - C / 2, y1: 80, x2: x + C / 2, y2: 80, class: 'stang' }, g);
      }
      el('path', { d: 'M' + (x + 15) + ' ' + y + ' A15 34 0 0 1 ' + (x - 15) + ' ' + y, class: 'ring' }, g);
      el('path', { d: 'M' + (x + 9) + ' ' + (y + 22) + ' A15 34 0 0 1 ' + (x - 12) + ' ' + (y + 20), class: 'ring ljus' }, g);
      el('text', { x: x, y: BASE + 42, class: 'nr' }, svg, 'ring ' + k);
      el('rect', { x: x - 22, y: BASE + 52, width: 44, height: 40, rx: 9, class: 'bitbox' + (pa ? ' ett' : '') }, svg);
      el('text', { x: x, y: BASE + 82, class: 'bit' }, svg, pa ? '1' : '0');
      (function (kk) {
        kol.addEventListener('click', function () { tryck(kk); });
        kol.addEventListener('keydown', function (e) { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); tryck(kk); } });
      })(k);
    }
    /* the bar (a long loop with a handle on the left, open on the right) */
    var bar = el('g', {}, svg);
    bar.style.pointerEvents = 'none';
    el('path', { d: 'M' + xr + ' 80 L' + (L - 4) + ' 80', class: 'stang' }, bar);
    el('path', { d: 'M' + xr + ' 80 L' + (L - 4) + ' 80', class: 'stang2' }, bar);
    el('path', { d: 'M' + (L - 4) + ' 80 q-26 0 -26 -22 q0 -16 18 -16', class: 'stang' }, bar);
    for (var k2 = n; k2 >= 1; k2--) {
      if (!on(S.st, k2)) continue;
      var x2 = L + (n - k2) * C + C / 2;
      el('path', { d: 'M' + (x2 + 15) + ' 80 A15 34 0 0 1 ' + (x2 - 15) + ' 80', class: 'ring' }, bar);
      el('path', { d: 'M' + (x2 + 9) + ' 102 A15 34 0 0 1 ' + (x2 - 12) + ' 100', class: 'ring ljus' }, bar);
    }
    var bas = el('rect', { x: L - 10, y: BASE, width: n * C + 20, height: 18, rx: 6, class: 'bas' }, svg);
    bas.style.pointerEvents = 'none';

    var g2 = S.st.toString(2), b = gray2bin(S.st).toString(2);
    while (g2.length < n) g2 = '0' + g2;
    while (b.length < n) b = '0' + b;
    document.getElementById('gray').textContent = g2;
    document.getElementById('bin').textContent = b;
    document.getElementById('kvar').textContent = String(kvar(n, S.st, S.mal));
    document.getElementById('kvartext').textContent = S.mal === 'pa' ? 'drag kvar (räknat från ' + gray2bin((1 << n) - 1) + ')' : 'drag kvar';
    document.getElementById('binrad').classList.toggle('dold', S.mal === 'pa');
    document.getElementById('dragrad').textContent = 'Drag: ' + S.drag + ' · minst ' + S.minst;
    document.getElementById('monster').classList.toggle('dold', !S.visaMonster);
    document.getElementById('visaMonster').textContent = S.visaMonster ? 'Göm mönstret' : 'Visa mönstret';
  }

  /* ---------------- menu ---------------- */
  function markeraAntal() {
    var b = document.querySelectorAll('#antal .knapp');
    for (var i = 0; i < b.length; i++) b[i].classList.toggle('vald', +b[i].dataset.n === S.valtN);
  }
  function meny() {
    var a = document.getElementById('antal');
    for (var n = 3; n <= 9; n++) {
      var b = document.createElement('button');
      b.className = 'knapp'; b.textContent = n; b.dataset.n = n;
      b.setAttribute('aria-label', n + ' ringar');
      b.addEventListener('click', function () { S.valtN = +this.dataset.n; markeraAntal(); V.sma('knapp'); });
      a.appendChild(b);
    }
    markeraAntal();
    document.getElementById('larDig').addEventListener('click', function () { larDig(0); });
    document.getElementById('spela').addEventListener('click', function () { spela(S.valtN, 'av'); });
    document.getElementById('hem').addEventListener('click', function () { V.visa('meny'); V.kotte(document.getElementById('menyKotte')); });
    document.getElementById('tipsKnapp').addEventListener('click', tips);
    document.getElementById('omstart').addEventListener('click', function () {
      if (S.steg >= 0) larDig(S.steg); else { start(S.n, S.mal); prata('Från början. Du klarar det!'); }
    });
    document.getElementById('nasta').addEventListener('click', nasta);
    document.getElementById('visaMonster').addEventListener('click', function () { S.visaMonster = !S.visaMonster; rita(); });
    V.ursprung(document.getElementById('ursprung'), URSPRUNG);
    V.kotte(document.getElementById('menyKotte'));
  }
  meny();

  window.__nr = {
    start: function (n, mal) { spela(n || 5, mal || 'av'); return this.state(); },
    larDig: function (i) { larDig(i || 0); return this.state(); },
    tap: function (k) { return tryck(k); },
    hint: function () { return tips(); },
    next: function () { nasta(); return this.state(); },
    /* plays the shortest solution from where it stands; returns the number of moves */
    solve: function () { var m = 0; while (!S.klar && m < 1000) { tryck(nastaRing(S.n, S.st, S.mal)); m++; } return m; },
    state: function () {
      var rings = [];
      for (var k = 1; k <= S.n; k++) rings.push(on(S.st, k));
      return { n: S.n, rings: rings, goal: S.mal, moves: S.drag, min: S.minst, left: kvar(S.n, S.st, S.mal),
        solved: S.klar, lesson: S.steg, hint: S.tips, text: document.getElementById('prat').textContent,
        errs: window.__errs.slice() };
    }
  };
})();
