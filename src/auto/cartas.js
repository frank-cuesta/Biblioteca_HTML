
// ===== Flashcards del descanso: mazo boca abajo, mano, respuesta de 4 opciones y barajado al fallar =====
var FC = (function () {
  var datos = []; try { var el = document.getElementById('fcData'); if (el) datos = JSON.parse(el.textContent) || []; } catch (e) { datos = []; }
  var KS = 'autodidacta-cartas-v1', DIAS = [1, 3, 7, 14, 30];
  var docKey = (typeof KEY !== 'undefined' ? KEY : 'dossier');
  var titulo = (document.querySelector('header.cover h1') || {}).textContent || document.title;
  function sr() { try { return JSON.parse(localStorage.getItem(KS) || '{}') || {}; } catch (e) { return {}; } }
  function srSet(o) { try { localStorage.setItem(KS, JSON.stringify(o)); } catch (e) {} }
  function cfg() { try { return JSON.parse(localStorage.getItem('autodidacta-descanso-v1') || '{}') || {}; } catch (e) { return {}; } }
  function id(i) { return docKey + ':' + i; }
  function estrella(i) { var s = sr()[id(i)]; return !!(s && s.due > Date.now()); }
  function partesHechas() { try { return (state.fin && state.fin.partes) || {}; } catch (e) { return {}; } }
  function disponibles() { var P = partesHechas(), todas = cfg().cartasTodas; return datos.map(function (c, i) { return i; }).filter(function (i) { return todas || P['p' + datos[i].p]; }); }
  function partesTxt(ix) { var ps = {}; ix.forEach(function (i) { ps[datos[i].p] = 1; }); var L = Object.keys(ps).map(Number).sort(function (a, b) { return a - b; }); var R = function (n) { return ['', 'I', 'II', 'III', 'IV', 'V', 'VI', 'VII', 'VIII', 'IX', 'X', 'XI', 'XII'][n] || n; }; return !L.length ? '' : L.length === 1 ? 'Parte ' + R(L[0]) : 'Partes ' + R(L[0]) + ' a ' + R(L[L.length - 1]); }
  // reverso: el diseño de la colección (la biblioteca guarda sus colores y su ilustración)
  var REV = (function () {
    var d = { bg: '#24344f', c1: '#c9a85a', name: (document.querySelector('meta[name="serie"]') || {}).content || 'Biblioteca', svg: '' };
    try { var R = JSON.parse(localStorage.getItem('autodidacta-reversos-v1') || '{}'), sid = R.p && R.p[window.__RUTA || '']; if (sid && R.s[sid]) d = R.s[sid]; } catch (e) {}
    return d;
  })();
  var esc = function (x) { return String(x).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); };
  var ROM = ['', 'I', 'II', 'III', 'IV', 'V', 'VI', 'VII', 'VIII', 'IX', 'X', 'XI', 'XII'];
  var DIFN = { v: 'Fácil', a: 'Media', r: 'Difícil' };
  var SV_EST = '<svg class="fc-est" viewBox="0 0 48 48"><circle cx="24" cy="24" r="22" fill="#e8c66a"/><circle cx="24" cy="24" r="22" fill="none" stroke="#a9832c" stroke-width="2"/><path d="M24 11l3.9 8 8.8 1.2-6.4 6.1 1.6 8.7L24 30.9 16.1 35l1.6-8.7-6.4-6.1 8.8-1.2z" fill="#fff8e3"/></svg>';
  var SV_X = '<svg viewBox="0 0 24 24"><path d="M5 5l14 14M19 5L5 19" stroke="#d93a2c" stroke-width="3.4" stroke-linecap="round"/></svg>';
  function revHTML() { return '<div class="fc-b"><div class="fc-med">' + (REV.svg || '') + '</div><div class="fc-col">' + esc(REV.name) + '</div></div>'; }

  // --- capa ---
  var fc = document.createElement('div'); fc.className = 'fc nohl hl-ui';
  fc.style.setProperty('--rb', REV.bg); fc.style.setProperty('--r1', REV.c1);
  fc.innerHTML = '<div class="fc-velo"></div><div class="fc-gan"><div class="fc-pila"><em></em></div><span>Ganadas · <b>0</b></span></div><div class="fc-prog"></div>' +
    '<button type="button" class="fc-cerrar" aria-label="Salir de las cartas" title="Salir de las cartas"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M6 6l12 12M18 6L6 18"/></svg></button>' +
    '<div class="fc-tit fuera"><small>Cartas · ' + esc(titulo) + '</small><h2></h2><p></p></div>' +
    '<button type="button" class="fc-btn fc-empezar" hidden>Empezar</button><div class="fc-etq fc-etq1" hidden></div>' +
    '<div class="fc-op"><h4>Elige la respuesta</h4><div class="fc-ops"></div><button type="button" class="fc-btn fc-seguir" hidden>Continuar</button></div>' +
    '<div class="fc-fin"></div>';
  ov.appendChild(fc);
  // la capa nunca se desplaza (si no, se asoma el panel lateral del descanso)
  ov.addEventListener('scroll', function () { if (ACT && (ov.scrollTop || ov.scrollLeft)) { ov.scrollTop = 0; ov.scrollLeft = 0; } });
  var Q = function (s) { return fc.querySelector(s); };
  var tit = Q('.fc-tit'), bEmp = Q('.fc-empezar'), etq = Q('.fc-etq1'), op = Q('.fc-op'), fin = Q('.fc-fin'), prog = Q('.fc-prog'), gan = Q('.fc-gan');
  var mazo = null, W = 200, H = 285, ACT = false, R = null, BUSY = false, SAL = false;

  function medidas() {
    W = Math.round(Math.min(230, Math.max(140, Math.min(innerWidth * 0.14, innerHeight * 0.22)))); H = Math.round(W * 1.424);
    fc.style.setProperty('--w', W + 'px'); fc.style.setProperty('--h', H + 'px');
  }
  function posMazo() { return { x: innerWidth - W - Math.max(70, innerWidth * .06), y: innerHeight - H - Math.max(40, innerHeight * .06), r: -14, s: 1 }; }
  function posCentro(i, n) { var g = Math.max(24, W * .2), tot = n * W + (n - 1) * g; return { x: (innerWidth - tot) / 2 + i * (W + g), y: innerHeight * .5 - H * .52, r: 0, s: 1 }; }
  function posMano(i, n) { var paso = Math.min(W * .72, (innerWidth * .5) / Math.max(1, n)), mid = (n - 1) / 2; return { x: innerWidth / 2 - W / 2 + (i - mid) * paso, y: innerHeight - H * .46 + Math.abs(i - mid) * 10, r: (i - mid) * 6, s: 1 }; }
  function escGrande() { return Math.min(1.75, (innerHeight * .74) / H, (innerWidth * .36) / W); }
  function cxGrande() { var s = escGrande(); return Math.max(W * s / 2 + 40, innerWidth * .27); }
  function posGrande() { var s = escGrande(); return { x: cxGrande() - W / 2, y: innerHeight / 2 - H / 2 + 14, r: -2, s: s }; }
  function tf(p) { return 'translate(' + p.x.toFixed(1) + 'px,' + p.y.toFixed(1) + 'px) rotate(' + (p.r || 0) + 'deg) scale(' + (p.s || 1) + ')'; }
  function poner(el, p) { el._p = p; el.style.transform = tf(p); }
  function mover(el, p, ms, ease, via) {
    var a = el._p || p, k = [{ transform: tf(a) }]; if (via) k.push({ transform: tf(via), offset: .5 }); k.push({ transform: tf(p) });
    el._p = p; el.style.transform = tf(p);
    if (!el.animate) return Promise.resolve();
    return el.animate(k, { duration: ms || 520, easing: ease || 'cubic-bezier(.25,.8,.3,1)' }).finished.catch(function () {});
  }
  var dormir = function (ms) { return new Promise(function (r) { setTimeout(r, ms); }); };

  function hacerMazo() {
    if (mazo) mazo.remove();
    mazo = document.createElement('div'); mazo.className = 'fc-mazo';
    var h = ''; for (var i = 0; i < 7; i++) h += revHTML().replace('class="fc-b"', 'class="fc-b" style="left:' + (-i * 1.4) + 'px;top:' + (-i * 2.6) + 'px;filter:brightness(' + (.62 + .38 * i / 6) + ')"');
    mazo.innerHTML = h; fc.appendChild(mazo); poner(mazo, posMazo());
  }
  function hacerCarta(i) {
    var c = datos[i], el = document.createElement('div');
    el.className = 'fc-c abajo ' + c.d + (estrella(i) ? ' gana' : ''); el._i = i;
    el.innerHTML = '<div class="fc-in"><div class="fc-f"><div class="fc-dif"></div><div class="fc-cab"><span>Parte ' + (ROM[c.p] || c.p) + '</span><span class="fc-pill"><i></i>' + DIFN[c.d] + '</span></div><div class="fc-orn">?</div><div class="fc-q' + (c.q.length > 78 ? ' largo' : '') + '">' + esc(c.q) + '</div><div class="fc-exp"><b>La respuesta</b>' + esc(c.e || c.o[c.ok]) + '</div><div class="fc-pie"><span>' + esc(titulo) + '</span><span class="fc-sello"><i></i></span></div>' + SV_EST + '<div class="fc-x"><span>' + SV_X + '</span></div></div>' + revHTML() + '</div>';
    fc.insertBefore(el, mazo); poner(el, posMazo()); return el;
  }
  function textos(h, p) { tit.querySelector('h2').textContent = h; tit.querySelector('p').textContent = p || ''; tit.classList.toggle('fuera', !h); }
  function pintarProg() {
    prog.innerHTML = 'Ronda de ' + R.n + R.res.map(function (x) { return '<i class="' + x + '"></i>'; }).join('') + '<b>· ' + (($('pmTime') || {}).textContent || '') + '</b>';
    var g = R.gv || 0; gan.querySelector('b').textContent = g;
    gan.querySelector('.fc-pila').innerHTML = g ? '<div style="transform:rotate(-7deg)"></div>' + (g > 1 ? '<div style="transform:rotate(4deg)"></div>' : '') + '<div></div>' : '<em></em>';
  }
  setInterval(function () { if (ACT && R) { var b = prog.querySelector('b'); if (b) b.textContent = '· ' + (($('pmTime') || {}).textContent || ''); } }, 1000);

  // --- orden del mazo: primero las que no tienen estrella, al azar ---
  function barajar(a) { for (var i = a.length - 1; i > 0; i--) { var j = Math.floor(Math.random() * (i + 1)), t = a[i]; a[i] = a[j]; a[j] = t; } return a; }
  function armarPila(dif) {
    var ix = disponibles().filter(function (i) { return !dif || dif === 't' || datos[i].d === dif; });
    var sin = barajar(ix.filter(function (i) { return !estrella(i); })), con = barajar(ix.filter(estrella));
    return sin.concat(con);
  }

  // --- elegir ronda ---
  var ELE = { n: 3, d: 't' };
  var ORIG = null;
  function desdeBoton(b) { var r = b && b.getBoundingClientRect && b.getBoundingClientRect(); if (!r || !r.width) return { x: innerWidth / 2 - W / 2, y: innerHeight + 40, r: 8, s: .4 }; var s = Math.min(r.width, r.height) * 1.1 / W; return { x: r.left + r.width / 2 - W / 2, y: r.top + r.height / 2 - H / 2, r: -6, s: s }; }
  function abrir(boton) {
    if (!datos.length) { toast('Este dossier no trae cartas. Los dossiers nuevos ya las traen.'); return; }
    var ix = disponibles(); if (!ix.length) { toast('Termina al menos una parte de este dossier para jugar sus cartas.'); return; }
    var primera = !ACT; if (boton) ORIG = boton;
    entrar(); medidas(); hacerMazo(); fc.querySelectorAll('.fc-c').forEach(function (x) { x.remove(); });
    // entrada: el mazo nace del botón «Cartas», vuela en arco a su esquina y luego aparece la elección
    if (primera) {
      var o = desdeBoton(ORIG), d = posMazo(); poner(mazo, o); mazo.style.opacity = 0;
      if (mazo.animate) mazo.animate([{ opacity: 0 }, { opacity: 1, offset: .25 }, { opacity: 1 }], { duration: 760 });
      mazo.style.opacity = 1;
      mover(mazo, d, 760, 'cubic-bezier(.3,.9,.25,1)', { x: (o.x + d.x) / 2, y: Math.min(o.y, d.y) - H * .55, r: 14, s: 1.1 });
    }
    textos(''); prog.style.opacity = 0; gan.style.opacity = 0; op.classList.remove('ver');
    var cnt = function (d) { return ix.filter(function (i) { return d === 't' || datos[i].d === d; }).length; };
    var nest = ix.filter(estrella).length;
    fin.innerHTML = '<h3>Ronda de cartas</h3><p>Repasa lo que ya leíste. Si fallas, la carta vuelve al mazo para otra ronda.</p>' +
      '<div class="fc-info"><div class="fc-mini">' + revHTML() + '</div><div><b>' + esc(titulo) + '</b><small>' + partesTxt(ix) + ' · ' + ix.length + ' cartas' + (nest ? ' · ' + nest + ' con estrella' : '') + '</small></div></div>' +
      '<div class="fc-fila"><span>Cartas</span>' + [3, 6].map(function (n) { return '<button type="button" class="fc-chip' + (ELE.n === n ? ' on' : '') + '" data-fn="' + n + '">' + n + '</button>'; }).join('') + '</div>' +
      '<div class="fc-fila"><span>Dificultad</span>' + [['t', 'Todas', ''], ['v', 'Fácil', '#5f9b6b'], ['a', 'Media', '#d9a93a'], ['r', 'Difícil', '#c0533f']].map(function (d) { return '<button type="button" class="fc-chip' + (ELE.d === d[0] ? ' on' : '') + '" data-fd="' + d[0] + '"' + (cnt(d[0]) ? '' : ' disabled') + '>' + (d[2] ? '<i style="background:' + d[2] + '"></i>' : '') + d[1] + '</button>'; }).join('') + '</div>' +
      '<button type="button" class="fc-btn" data-fc="repartir">Repartir</button><button type="button" class="fc-btn g" data-fc="salir">Volver al descanso</button>';
    if (!cnt(ELE.d)) ELE.d = 't';
    if (primera) setTimeout(function () { if (ACT && !R) fin.classList.add('ver'); }, 520); else fin.classList.add('ver');
  }
  function entrar() { ACT = true; fc.classList.add('ver'); ov.classList.add('fc-on'); if (typeof zenCerrarTodo === 'function') zenCerrarTodo(); }
  async function salir() {
    if (!ACT || SAL) return; SAL = true;
    // salida: todo se recoge en el mazo y el mazo vuelve a su botón
    fin.classList.remove('ver'); op.classList.remove('ver'); textos(''); prog.style.opacity = 0; gan.style.opacity = 0; bEmp.hidden = true; etq.hidden = true;
    var cs = Array.prototype.slice.call(fc.querySelectorAll('.fc-c'));
    cs.forEach(function (c) { c.classList.add('abajo'); });
    if (mazo) {
      await Promise.all(cs.map(function (c, k) { return dormir(k * 50).then(function () { return mover(c, mazo._p, 420); }); }));
      cs.forEach(function (c) { c.remove(); });
      var o = desdeBoton(ORIG && ORIG.isConnected && ORIG.offsetParent ? ORIG : null);
      fc.classList.add('sale'); ov.classList.remove('fc-on');
      if (mazo.animate) mazo.animate([{ opacity: 1 }, { opacity: 1, offset: .7 }, { opacity: 0 }], { duration: 560 });
      await mover(mazo, o, 560, 'cubic-bezier(.5,0,.3,1)');
      mazo.style.opacity = 0;
    }
    SAL = false; ACT = false; fc.classList.remove('sale');
    R = null; BUSY = false; fin.classList.remove('ver'); op.classList.remove('ver'); fc.classList.remove('ver'); ov.classList.remove('fc-on');
    fc.querySelectorAll('.fc-c,.fc-mitad').forEach(function (x) { x.remove(); }); if (typeof ZIDLE !== 'undefined') ZIDLE = Date.now();
  }

  // --- reparto y cambio de mano (la X solo vale aquí) ---
  async function repartir() {
    var pila = armarPila(ELE.d); if (!pila.length) return;
    fin.classList.remove('ver');
    var n = Math.min(ELE.n, pila.length);
    R = { n: n, pila: pila.slice(n), mano: [], res: [], gan: 0, fase: 'mull' };
    for (var k = 0; k < n; k++) R.res.push('');
    pintarProg(); prog.style.opacity = 1; gan.style.opacity = 1;
    textos('Elige tu mano', 'Toca las cartas que quieras cambiar. Solo puedes hacerlo ahora, antes de empezar.');
    BUSY = true;
    for (var i = 0; i < n; i++) {
      var el = hacerCarta(pila[i]); R.mano.push(el);
      (function (el, i) { var p = posCentro(i, n), m = { x: (posMazo().x + p.x) / 2, y: Math.min(posMazo().y, p.y) - H * .12, r: -6, s: 1.06 };
        mover(el, p, 640, null, m).then(function () { el.classList.remove('abajo'); }); })(el, i);
      await dormir(170);
    }
    await dormir(700);
    R.mano.forEach(function (el) { el.classList.add('toca'); });
    bEmp.hidden = false; poner2(bEmp, innerHeight * .5 + H * .62); etqMull(); BUSY = false;
  }
  function poner2(b, y) { b.style.left = '50%'; b.style.top = y + 'px'; b.style.transform = 'translateX(-50%)'; }
  function etqMull() { var t = R.mano.filter(function (x) { return x.classList.contains('tachada'); }).length; etq.hidden = false; etq.style.left = 0; etq.style.right = 0; etq.style.top = (innerHeight * .5 + H * .62 + 66) + 'px'; etq.textContent = !t ? 'Si una no te convence, tócala para cambiarla por otra al azar' : t === 1 ? '1 carta volverá al mazo y llegará otra al azar' : t + ' cartas volverán al mazo y llegarán otras al azar'; }
  async function empezar() {
    if (BUSY) return; BUSY = true; bEmp.hidden = true; etq.hidden = true;
    var tach = R.mano.filter(function (x) { return x.classList.contains('tachada'); }).filter(function () { return R.pila.length; });
    R.mano.forEach(function (x) { x.classList.remove('toca'); });
    if (tach.length) {
      textos('Cambiando tu mano', 'Las tachadas vuelven al mazo y el mazo te da otras.');
      for (var a = 0; a < tach.length; a++) { var el = tach[a]; el.classList.remove('tachada'); el.classList.add('abajo'); R.pila.push(el._i); }
      await dormir(360);
      await Promise.all(tach.map(function (el, k) { return dormir(k * 110).then(function () { return mover(el, posMazo(), 560); }); }));
      tach.forEach(function (el) { el.remove(); });
      await barajadoCorto();
      R.pila = barajar(R.pila.slice(0, R.pila.length - tach.length)).concat(barajar(R.pila.slice(R.pila.length - tach.length)));
      for (var b = 0; b < R.mano.length; b++) {
        if (R.mano[b].parentNode) continue;
        var nu = hacerCarta(R.pila.shift()); R.mano[b] = nu;
        (function (nu, b) { var p = posCentro(b, R.mano.length); mover(nu, p, 620, null, { x: (posMazo().x + p.x) / 2, y: p.y - H * .1, r: -6, s: 1.05 }).then(function () { nu.classList.remove('abajo'); }); })(nu, b);
        await dormir(180);
      }
      await dormir(900);
    }
    R.fase = 'mano'; await aMano(); BUSY = false;
  }
  async function aMano() {
    textos('Elige una carta', 'Responde en el orden que quieras.');
    var n = R.mano.length;
    await Promise.all(R.mano.map(function (el, i) { el.classList.add('toca'); return dormir(i * 60).then(function () { return mover(el, posMano(i, n), 560); }); }));
  }

  // --- responder ---
  async function elegir(el) {
    if (BUSY) return; BUSY = true;
    R.act = el; R.mano = R.mano.filter(function (x) { return x !== el; }); el.classList.remove('toca');
    textos(''); fc.appendChild(el);
    var n = R.mano.length;
    R.mano.forEach(function (x, i) { mover(x, posMano(i, n), 480); });
    await mover(el, posGrande(), 620, 'cubic-bezier(.2,.9,.25,1)');
    var c = datos[el._i], ords = barajar([0, 1, 2, 3].slice(0, c.o.length));
    var s = escGrande(), gx = cxGrande() + W * s / 2 + Math.max(44, innerWidth * .045);
    op.style.left = gx + 'px'; op.style.top = Math.max(90, innerHeight / 2 - 190) + 'px'; op.style.width = Math.min(560, innerWidth - gx - 50) + 'px';
    op.querySelector('.fc-ops').innerHTML = ords.map(function (o, k) { return '<button type="button" class="fc-o" data-o="' + o + '"><em>' + 'ABCD'[k] + '</em><span>' + esc(c.o[o]) + '</span></button>'; }).join('');
    op.classList.remove('hecho'); Q('.fc-seguir').hidden = true; op.classList.add('ver'); BUSY = false;
  }
  function responder(b) {
    if (BUSY || op.classList.contains('hecho')) return;
    var el = R.act, c = datos[el._i], o = +b.dataset.o, ok = o === c.ok;
    op.classList.add('hecho');
    op.querySelectorAll('.fc-o').forEach(function (x) { var k = +x.dataset.o; if (k === c.ok) { x.classList.add('bien'); x.insertAdjacentHTML('beforeend', '<span class="tag">' + (ok ? '¡Correcta!' : 'Correcta') + '</span>'); } else if (x === b) { x.classList.add('mal'); x.insertAdjacentHTML('beforeend', '<span class="tag">Tu respuesta</span>'); } });
    el.querySelector('.fc-exp b').textContent = ok ? 'Así es' : 'La respuesta';
    el.classList.add('ver');
    var S = sr(), cur = S[id(el._i)] || { lv: 0 };
    if (ok) { cur.lv = Math.min(DIAS.length, (cur.lv || 0) + 1); cur.due = Date.now() + DIAS[cur.lv - 1] * 864e5; cur.ok = Date.now(); el.classList.remove('gana'); void el.offsetWidth; el.classList.add('gana'); }
    else { cur.lv = 0; cur.due = 0; cur.mal = Date.now(); el.classList.remove('gana'); }
    S[id(el._i)] = cur; srSet(S);
    var k = R.res.indexOf(''); R.res[k] = ok ? 'on' : 'mal'; if (ok) R.gan++; R.ultimo = ok;
    pintarProg();
    setTimeout(function () { Q('.fc-seguir').hidden = false; }, 450);
  }
  async function seguir() {
    if (BUSY) return; BUSY = true; Q('.fc-seguir').hidden = true; op.classList.remove('ver');
    var el = R.act; R.act = null; el.classList.remove('ver');
    if (R.ultimo) {
      var g = gan.querySelector('.fc-pila').getBoundingClientRect();
      await mover(el, { x: g.left + g.width / 2 - W / 2, y: g.top + g.height / 2 - H / 2, r: -8, s: g.width / W }, 650, 'cubic-bezier(.5,0,.3,1)');
      el.remove(); R.gv = (R.gv || 0) + 1; pintarProg();
    } else {
      await alMazo(el);
    }
    if (R.mano.length) { await aMano(); BUSY = false; return; }
    BUSY = false; finRonda();
  }
  // --- al fallar: el mazo entra, la carta se mete boca abajo y se baraja ---
  async function alMazo(el) {
    var cen = { x: innerWidth * .58, y: innerHeight * .5 - H * .5, r: -8, s: 1.08 };
    mover(mazo, cen, 620, 'cubic-bezier(.3,.8,.3,1)');
    el.classList.add('abajo');
    await dormir(260);
    await mover(el, { x: cen.x, y: cen.y - H * .55, r: -8, s: 1.08 }, 520, 'cubic-bezier(.3,.8,.3,1)');
    fc.insertBefore(el, mazo); el.style.zIndex = '';
    await mover(el, { x: cen.x - 1, y: cen.y - 4, r: -8, s: 1.08 }, 380, 'cubic-bezier(.5,0,.6,1)');
    el.remove(); R.pila.push(el._i);
    await barajadoLargo(cen);
    R.pila = barajar(R.pila);
    await mover(mazo, posMazo(), 560, 'cubic-bezier(.3,.8,.3,1)');
  }
  function mitad(p) { var m = document.createElement('div'); m.className = 'fc-mitad'; var h = ''; for (var i = 0; i < 4; i++) h += revHTML().replace('class="fc-b"', 'class="fc-b" style="left:' + (-i * 1.4) + 'px;top:' + (-i * 2.6) + 'px;filter:brightness(' + (.65 + .35 * i / 3) + ');transform:none"'); m.innerHTML = h; fc.appendChild(m); poner(m, p); return m; }
  async function barajadoLargo(c) {
    mazo.style.opacity = 0;
    var a = mitad(c), b = mitad(c);
    await Promise.all([mover(a, { x: c.x - W * .62, y: c.y + 10, r: -22, s: 1.08 }, 380), mover(b, { x: c.x + W * .62, y: c.y + 14, r: 14, s: 1.08 }, 380)]);
    for (var k = 0; k < 3; k++) {
      var t = mitad({ x: k % 2 ? c.x + W * .62 : c.x - W * .62, y: c.y, r: k % 2 ? 14 : -22, s: 1.08 });
      mover(t, { x: c.x, y: c.y - 6 - k * 2, r: -8, s: 1.08 }, 260).then((function (t) { return function () { t.remove(); }; })(t));
      await dormir(110);
    }
    await Promise.all([mover(a, c, 360), mover(b, c, 360)]);
    a.remove(); b.remove(); mazo.style.opacity = 1;
  }
  async function barajadoCorto() {
    var c = mazo._p, a = mitad(c), b = mitad(c); mazo.style.opacity = 0;
    await Promise.all([mover(a, { x: c.x - W * .35, y: c.y, r: c.r - 10, s: 1 }, 260), mover(b, { x: c.x + W * .3, y: c.y + 6, r: c.r + 8, s: 1 }, 260)]);
    await Promise.all([mover(a, c, 280), mover(b, c, 280)]);
    a.remove(); b.remove(); mazo.style.opacity = 1;
  }
  function finRonda() {
    textos('');
    var ok = R.gan, n = R.n;
    fin.innerHTML = (ok ? '<svg class="fc-est2" viewBox="0 0 48 48"><circle cx="24" cy="24" r="22" fill="#e8c66a"/><path d="M24 11l3.9 8 8.8 1.2-6.4 6.1 1.6 8.7L24 30.9 16.1 35l1.6-8.7-6.4-6.1 8.8-1.2z" fill="#fff8e3"/></svg>' : '') +
      '<h3>' + (ok === n ? '¡Ronda perfecta!' : 'Ronda terminada') + '</h3><p>Ganaste ' + ok + ' de ' + n + '.' + (ok < n ? ' Las falladas ya están en el mazo y volverán en otra ronda.' : ' Sus estrellas se apagarán con los días para que vuelvas a repasarlas.') + '</p>' +
      '<button type="button" class="fc-btn" data-fc="otra">Otra ronda</button><button type="button" class="fc-btn g" data-fc="salir">Volver al descanso</button>';
    fin.classList.add('ver');
  }

  // --- eventos ---
  fc.addEventListener('click', function (e) {
    var t = e.target;
    if (t.closest('.fc-cerrar')) { salir(); return; }
    var a = t.closest('[data-fc]'); if (a) { var k = a.dataset.fc; if (k === 'repartir') repartir(); else if (k === 'salir') salir(); else if (k === 'otra') { fin.classList.remove('ver'); abrir(); } return; }
    var fn = t.closest('[data-fn]'); if (fn) { ELE.n = +fn.dataset.fn; fin.querySelectorAll('[data-fn]').forEach(function (x) { x.classList.toggle('on', x === fn); }); return; }
    var fd = t.closest('[data-fd]'); if (fd && !fd.disabled) { ELE.d = fd.dataset.fd; fin.querySelectorAll('[data-fd]').forEach(function (x) { x.classList.toggle('on', x === fd); }); return; }
    if (t.closest('.fc-empezar')) { empezar(); return; }
    if (t.closest('.fc-seguir')) { seguir(); return; }
    var o = t.closest('.fc-o'); if (o) { responder(o); return; }
    var c = t.closest('.fc-c'); if (c && R && !BUSY && c.classList.contains('toca')) {
      if (R.fase === 'mull') { c.classList.toggle('tachada'); etqMull(); }
      else if (R.fase === 'mano' && !R.act) elegir(c);
    }
  });
  document.addEventListener('keydown', function (e) { if (!ACT) return; if (e.key === 'Escape') { e.stopImmediatePropagation(); e.preventDefault(); salir(); } }, true);
  window.addEventListener('resize', function () { if (!ACT) return; medidas(); if (mazo) poner(mazo, posMazo()); if (R && R.fase === 'mano' && !BUSY) R.mano.forEach(function (x, i) { poner(x, posMano(i, R.mano.length)); }); });
  function estado() { if (!datos.length) return { ok: false, tip: 'Este dossier no trae cartas. Los dossiers nuevos ya las traen.' }; if (!disponibles().length) return { ok: false, tip: 'Termina al menos una parte de este dossier para jugar sus cartas.' }; return { ok: true }; }
  return { abrir: abrir, salir: salir, activo: function () { return ACT; }, estado: estado };
})();
window.__cartas = FC;
// el botón del dock y el de «Ver todas» se apagan si no hay cartas que jugar
function fcPintarBotones() {
  var e = FC.estado();
  ov.querySelectorAll('[data-z="flash"]').forEach(function (b) { b.classList.toggle('apagada', !e.ok); if (e.ok) b.removeAttribute('data-tip'); else b.setAttribute('data-tip', e.tip); });
}
fcPintarBotones(); setInterval(fcPintarBotones, 3000);
