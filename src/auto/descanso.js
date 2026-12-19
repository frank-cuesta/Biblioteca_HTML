// ===== Modo descanso del pomodoro: anillo que respira, menú de actividades, protector, respiración guiada =====
var ZK = 'autodidacta-descanso-v1';
function zenCfg() { try { return JSON.parse(localStorage.getItem(ZK) || '{}') || {}; } catch (e) { return {}; } }
function zenGuardar(o) { var c = zenCfg(); for (var k in o) c[k] = o[k]; try { localStorage.setItem(ZK, JSON.stringify(c)); } catch (e) {} }
function zenPrueba() { return !!zenCfg().prueba30; }
var ZL = false;            // descanso libre (reloj en 00:00, sin cuenta)
var ZON = false;           // la pantalla de descanso está puesta
var ZIDLE = 0, ZINM = '', ZRESP = null;
function zenActivo() { return !!(RUN && RUN.fase === 'descanso' && RUN.zen) || ZL; }
var ZSV = {
  aire: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round"><path d="M3 9h11a3 3 0 1 0-3-3M3 13h15a3 3 0 1 1-3 3M3 17h7"/></svg>',
  gato: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linejoin="round" stroke-linecap="round"><path d="M5 20v-8.5L4 5l4.2 3.2a9 9 0 0 1 7.6 0L20 5l-1 6.5V20"/><path d="M5 20h14"/><circle cx="9.3" cy="13" r=".9" fill="currentColor"/><circle cx="14.7" cy="13" r=".9" fill="currentColor"/><path d="M11 15.6c.6.5 1.4.5 2 0"/></svg>',
  mun: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="5.5" r="2.5"/><path d="M12 8v7M4 10.5l8 1.5 8-1.5M12 15l-4 6M12 15l4 6"/></svg>',
  cartas: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linejoin="round"><rect x="3.5" y="6" width="11" height="14" rx="2"/><path d="M9.5 3.5h9a2 2 0 0 1 2 2V16"/></svg>',
  oir: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round"><path d="M4 14v-2a8 8 0 0 1 16 0v2"/><rect x="3.5" y="13.5" width="4" height="6.5" rx="1.6"/><rect x="16.5" y="13.5" width="4" height="6.5" rx="1.6"/></svg>',
  mas: '<svg viewBox="0 0 24 24" fill="currentColor"><circle cx="5.5" cy="12" r="1.7"/><circle cx="12" cy="12" r="1.7"/><circle cx="18.5" cy="12" r="1.7"/></svg>',
  hoja: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><path d="M5 19c0-8 5-13 15-14-1 10-6 15-14 15"/><path d="M5 19c3-4 6-7 10-9"/></svg>',
  x: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M6 6l12 12M18 6L6 18"/></svg>'
};
var ZACTS = [
  { id: 'respirar', n: 'Respiración guiada', s: 'Inhala y exhala con la música', t: '1 min', ic: 'aire', ok: true },
  { id: 'gato', n: 'Consentir al gato', s: 'Ronronea si lo tratas bien', t: 'libre', ic: 'gato' },
  { id: 'estirar', n: 'Estirar el muñeco', s: 'Suelta la tensión', t: 'libre', ic: 'mun' },
  { id: 'flash', n: 'Flashcards', s: 'Repasa lo que leíste, sin presión', t: '3 cartas', ic: 'cartas', ok: true },
  { id: 'escuchar', n: 'Solo quedarme aquí', s: 'Escuchar y mirar el paisaje', t: '—', ic: 'oir', ok: true }
];
// --- piezas de la interfaz ---
var zr = document.createElement('div'); zr.className = 'zn-ring'; zr.setAttribute('aria-hidden', 'true'); $('pmRing').insertBefore(zr, $('pmRing').firstChild);
var zsub = document.createElement('div'); zsub.className = 'zn-sub'; ov.querySelector('.pm-clock').appendChild(zsub);
var zalt = document.createElement('button'); zalt.type = 'button'; zalt.className = 'zn-alt'; zalt.innerHTML = '⏱ Poner un tiempo'; $('pmGo').insertAdjacentElement('afterend', zalt);
var zbtns = document.createElement('div'); zbtns.className = 'zn-btns'; $('pmGo').parentNode.insertBefore(zbtns, $('pmGo')); zbtns.appendChild($('pmGo')); zbtns.appendChild(zalt);
var zacts = document.createElement('div'); zacts.className = 'zn-acts';
ZSV.fondo = ZSV.fondo || SVGI.fondo;
zacts.innerHTML = [['respirar', 'aire', 'Respirar'], ['flash', 'cartas', 'Cartas'], ['gato', 'gato', 'Gato'], ['escuchar', 'oir', 'Solo escuchar'], ['fondo', 'fondo', 'Fondo'], ['todas', 'mas', 'Ver todas']].map(function (a) {
  var ok = a[0] !== 'gato';
  return '<button type="button" class="zn-a' + (ok ? '' : ' pronto') + '" data-z="' + a[0] + '"><span>' + ZSV[a[1]] + '</span>' + a[2] + (ok ? '' : '<em>pronto</em>') + '</button>';
}).join('');
ov.querySelector('.pm-modes').insertAdjacentElement('afterend', zacts);
var zpill = document.createElement('div'); zpill.className = 'zn-pill'; zpill.innerHTML = '<i></i><div><small>Descanso</small><b>00:00</b></div>'; ov.appendChild(zpill);
var zside = document.createElement('aside'); zside.className = 'zn-side';
zside.innerHTML = '<button type="button" class="zn-cerrar" aria-label="Cerrar">' + ZSV.x + '</button><h2>Tu descanso</h2><p class="zn-l">Elige cómo recargar. Al terminar, vuelves a leer.</p>' +
  ZACTS.map(function (a) { return '<button type="button" class="zn-act' + (a.ok ? '' : ' pronto') + '" data-z="' + a.id + '"><span class="ic">' + ZSV[a.ic] + '</span><span class="tx"><b>' + a.n + '</b><small>' + a.s + '</small></span><em>' + (a.ok ? a.t : 'pronto') + '</em></button>'; }).join('') +
  '<button type="button" class="zn-link" data-z="volver">Volver a enfocarme ahora</button>';
ov.appendChild(zside);
var zinm = document.createElement('div'); zinm.className = 'zn-inm';
zinm.innerHTML = '<div class="zn-frase"><h1>Respira.</h1><p class="zn-cuenta"></p></div>' +
  '<div class="zn-resp"><div class="zn-fase">Inhala</div><div class="zn-guia"><svg class="zn-arco" viewBox="0 0 100 100"><circle cx="50" cy="50" r="49.2" pathLength="100"/></svg><div class="zn-orb"></div><b class="zn-pal"></b></div><div class="zn-dots"></div><p class="zn-ciclo"></p><button type="button" class="zn-link" data-z="terminar">Terminar</button></div>' +
  '<div class="zn-nota"></div><div class="zn-prog"><i></i></div>';
ov.appendChild(zinm);
var zpop = document.createElement('div'); zpop.className = 'zn-cap';
zpop.innerHTML = '<div class="zn-pop"><h4>¿Cuánto quieres descansar?</h4><p>Entras al modo descanso con esta cuenta.</p><div class="zn-chips">' + [3, 5, 10, 15].map(function (m) { return '<button type="button" data-m="' + m + '">' + m + ' min</button>'; }).join('') + '<button type="button" data-m="0">Sin límite</button></div><button type="button" class="zn-pri" data-z="entrar">Entrar al descanso</button><button type="button" class="zn-link" data-z="cancelar">Cancelar</button></div>';
ov.appendChild(zpop);
var zfin = document.createElement('div'); zfin.className = 'zn-cap zn-fin-cap';
zfin.innerHTML = '<div class="zn-fin"><div class="zn-sol"></div><h2>¿Volvemos a leer?</h2><p>Tu descanso terminó. Sin prisa: tú decides.</p><button type="button" class="zn-pri" data-z="leer">Volvemos a leer</button><div class="zn-dos"><button type="button" data-z="mas5">5 minutos más</button><button type="button" data-z="quedarme">Quedarme aquí</button></div></div>';
ov.appendChild(zfin);
// botón «Descanso» en la fila del pomodoro (se desbloquea al entrar al descanso por primera vez)
var zmode = document.createElement('button'); zmode.className = 'pm-mode zn-mode'; zmode.type = 'button'; zmode.innerHTML = '<span class="zn-mic">' + ZSV.hoja + '</span>Descanso';
var mAj = ov.querySelector('.pm-mode[data-d="ajustes"]'); mAj.parentNode.insertBefore(zmode, mAj);
function zenPintarModo() { var c = zenCfg(); zmode.hidden = !c.desbloqueado; zmode.classList.toggle('nuevo', !!c.desbloqueado && !c.vistoBoton); }
zenPintarModo();
zmode.addEventListener('click', function () { zenGuardar({ vistoBoton: true }); zenPintarModo(); zenElegir(); });
// --- estado y dibujo ---
function zenDraw() {
  if (typeof zr === 'undefined' || !zr) return;
  var on = zenActivo();
  if (on !== ZON) { ZON = on; ov.classList.toggle('zen', on); document.body.classList.toggle('pm-zen', on); if (on) zenMovio(); else { zenCerrarTodo(); } }
  ov.classList.toggle('zen-libre', ZL);
  if (!on) return;
  var go = $('pmGo');
  go.className = 'pm-go zn-go' + (ZL ? '' : ' ghost'); go.innerHTML = 'Volver a enfocarme';
  zalt.hidden = !ZL;
  var txt;
  if (ZL) { $('pmTime').textContent = '00:00'; $('pmPhase').textContent = 'Descanso libre'; zsub.textContent = 'Quédate lo que necesites'; txt = '00:00'; }
  else { $('pmPhase').textContent = 'Descanso'; zsub.textContent = 'El anillo respira contigo'; txt = $('pmTime').textContent; }
  zpill.querySelector('b').textContent = txt; zpill.querySelector('small').textContent = ZL ? 'Descanso libre' : 'Descanso';
  var frac = ZL || !RUN ? 0 : Math.min(1, (Date.now() - RUN.t0) / RUN.dur);
  zpill.querySelector('i').style.setProperty('--p', Math.round(frac * 100) + '%');
  zinm.querySelector('.zn-prog i').style.width = (frac * 100) + '%';
  zinm.querySelector('.zn-cuenta').textContent = ZL ? 'Quédate lo que necesites' : 'Vuelves a leer en ' + txt;
  // protector: tras un rato sin tocar nada
  if (!ZINM && !zenPanel() && Date.now() - ZIDLE > (zenCfg().protector5 ? 5000 : 20000)) zenInmersa('protector');
}
function zenPanel() { return (window.__cartas && window.__cartas.activo()) || zside.classList.contains('ver') || zpop.classList.contains('ver') || zfin.classList.contains('ver') || sum.classList.contains('open') || (dlg && dlg.classList.contains('open')); }
function zenMovio() { ZIDLE = Date.now(); if (ZINM === 'protector') zenSalirInm(); }
['pointermove', 'pointerdown', 'keydown', 'wheel', 'touchstart'].forEach(function (n) { ov.addEventListener(n, function (e) {
  if (!ZON) return;
  if (ZINM === 'protector') { zenSalirInm(); return; }
  if (ZINM === 'escuchar') { if (n === 'pointerdown' || (n === 'keydown' && e.key !== 'Escape')) zenSalirInm(); return; }
  if (ZINM === 'respira') return;
  ZIDLE = Date.now();
}, { passive: true, capture: true }); });
// mientras está la pantalla de descanso el dibujo corre aunque no haya cuenta (descanso libre)
setInterval(function () { if (ZON && ov.classList.contains('open')) { if (!RUN) draw(); else zenDraw(); } }, 500);
function zenEntrar(min) {
  zenGuardar({ desbloqueado: true }); zenPintarModo();
  ZL = !min; if (min) start('descanso', true, min); else { if (RUN) { RUN = null; runSave(); } NEXT = 'foco'; loop(); }
  if (!ov.classList.contains('open')) openOv();
  if (window.__dossierMusicaTemporal) window.__dossierMusicaTemporal('zen', true);
  ZIDLE = Date.now(); draw();
}
function zenSalir() {
  ZL = false; zenSalirInm(); zenCerrarTodo(); ov.classList.remove('zen', 'zen-fin', 'zen-libre'); document.body.classList.remove('pm-zen'); ZON = false;
  if (window.__dossierMusicaTemporal) window.__dossierMusicaTemporal(null);
  draw();
}
// «Volver a enfocarme» deja el pomodoro listo, sin arrancar: así la persona puede cambiar el fondo o el tiempo antes de empezar
function zenEnfocar() { if (RUN && RUN.fase === 'descanso') { RUN = null; runSave(); } NEXT = 'foco'; zenSalir(); loop(); draw(); }
function zenCerrarTodo() { zside.classList.remove('ver'); ov.classList.remove('zen-side'); zpop.classList.remove('ver'); zfin.classList.remove('ver'); }
function zenFin() {
  ZL = false; if (!ov.classList.contains('open')) openOv();
  ov.classList.add('zen', 'zen-fin'); zfin.classList.add('ver');
}
function zenElegir() { zpop.classList.add('ver'); var s = zpop.querySelector('.sel'); if (!s) { var d = zpop.querySelector('[data-m="' + (PM.desc || 5) + '"]') || zpop.querySelector('[data-m="5"]'); d.classList.add('sel'); } }
// --- la escena inmersiva: protector, «solo escuchar» y respiración ---
function zenInmersa(modo) { ZINM = modo; ov.classList.add('zen-inm'); document.body.classList.add('pm-zinm'); zinm.className = 'zn-inm ver ' + modo; zinm.querySelector('.zn-nota').textContent = modo === 'protector' ? '♪ El lugar más tranquilo · mueve el mouse para volver' : modo === 'escuchar' ? '♪ El lugar más tranquilo · haz clic para volver' : ''; }
function zenSalirInm() { if (!ZINM) return; ZINM = ''; ov.classList.remove('zen-inm'); document.body.classList.remove('pm-zinm'); zinm.className = 'zn-inm'; if (ZRESP) { cancelAnimationFrame(ZRESP.raf); ZRESP = null; } ZIDLE = Date.now(); }
var ZBAR = 60 / 58 * 4; // un compás de «El lugar más tranquilo»: inhalar un compás, exhalar el siguiente
function zenRespirar() {
  zenInmersa('respira'); var CIC = 6, t0 = performance.now(), dots = zinm.querySelector('.zn-dots');
  dots.innerHTML = new Array(CIC + 1).join('<i></i>');
  var off = 0, mp = window.__dossierMusicaPos && window.__dossierMusicaPos();
  if (mp && mp.fuente === 'p:zen') off = ((mp.pos + .5) % ZBAR); // empieza alineada con el compás de la música
  var orb = zinm.querySelector('.zn-orb'), pal = zinm.querySelector('.zn-pal'), fase = zinm.querySelector('.zn-fase'), ciclo = zinm.querySelector('.zn-ciclo'), arco = zinm.querySelector('.zn-arco circle');
  var V = 'a'; zinm.querySelector('.zn-resp').className = 'zn-resp v' + V;
  var inicio = off > 0 ? (ZBAR - off) : ZBAR; if (inicio < 2.5) inicio += ZBAR; // siempre hay unos segundos para prepararse
  function suave(x) { return Math.max(0, Math.min(1, x)); }
  ZRESP = { raf: 0 };
  (function paso(now) {
    if (!ZRESP) return;
    var t = (now - t0) / 1000 - inicio;
    if (t < 0) {
      orb.style.transform = 'scale(.55)'; arco.style.strokeDashoffset = 100; ciclo.textContent = 'Acomódate y suelta los hombros';
      if (V === 'c') { fase.textContent = 'Prepárate'; var q = -t % 1; pal.textContent = Math.ceil(-t); pal.style.opacity = suave(Math.min(q, 1 - q) / .18).toFixed(2); }
      else { pal.textContent = 'Prepárate'; pal.style.opacity = suave(-t / .35).toFixed(2); fase.textContent = Math.ceil(-t); fase.classList.add('cuenta'); }
      ZRESP.raf = requestAnimationFrame(paso); return;
    }
    var c = Math.floor(t / (2 * ZBAR)); if (c >= CIC) { zenSalirInm(); toast('Bien hecho. Respiraste ' + CIC + ' veces con calma.'); return; }
    var u = t % (2 * ZBAR), inh = u < ZBAR, k = inh ? u / ZBAR : (u - ZBAR) / ZBAR, e = .5 - .5 * Math.cos(Math.PI * k), s = inh ? .55 + .45 * e : 1 - .45 * e;
    orb.style.transform = 'scale(' + s.toFixed(3) + ')';
    if (V === 'c') {
      // cuatro tiempos exactos por compás: 4 · 3 · 2 · 1, cada número entra y sale con un fundido
      var paso4 = Math.min(3, Math.floor(k * 4)), fr = k * 4 - paso4;
      fase.textContent = inh ? 'Inhala' : 'Exhala'; pal.textContent = 4 - paso4; pal.style.opacity = suave(Math.min(fr, 1 - fr) / .16).toFixed(2);
    } else {
      // la palabra se funde al cambiar de fase, sin saltos; el contador de «Prepárate» se va hacia arriba
      fase.classList.remove('cuenta');
      pal.textContent = inh ? 'Inhala' : 'Exhala'; pal.style.opacity = suave(Math.min(k, 1 - k) / .12).toFixed(2);
      if (V === 'b') arco.style.strokeDashoffset = (inh ? 100 - 100 * e : 100 * e).toFixed(2);
    }
    ciclo.textContent = inh ? 'Llena el pecho despacio' : 'Suelta el aire sin prisa';
    Array.prototype.forEach.call(dots.children, function (d, i) { d.classList.toggle('on', i < c || (i === c && !inh)); });
    ZRESP.raf = requestAnimationFrame(paso);
  })(performance.now());
}
// --- acciones ---
function zenAccion(z, b) {
  if (!z) return;
  if (z === 'todas') { zside.classList.add('ver'); ov.classList.add('zen-side'); return; }
  if (b && b.classList.contains('pronto')) { toast('Llega muy pronto.'); return; }
  zside.classList.remove('ver'); ov.classList.remove('zen-side');
  if (z === 'flash') { if (window.__cartas) window.__cartas.abrir(b); return; }
  if (z === 'fondo') { openFondo(); return; }
  if (z === 'respirar') zenRespirar();
  else if (z === 'escuchar') zenInmersa('escuchar');
  else if (z === 'volver') zenEnfocar();
  else if (z === 'terminar') zenSalirInm();
}
ov.addEventListener('click', function (e) {
  if (!ZON && !zfin.classList.contains('ver') && !zpop.classList.contains('ver')) return;
  var t = e.target;
  if (t.closest('#pmGo') && ZON) { e.stopImmediatePropagation(); e.preventDefault(); zenEnfocar(); return; }
  if (t.closest('.zn-alt')) { zenElegir(); return; }
  if (t.closest('.zn-cerrar')) { zside.classList.remove('ver'); ov.classList.remove('zen-side'); return; }
  var b = t.closest('[data-z]'); if (b && (zacts.contains(b) || zside.contains(b) || zinm.contains(b))) { zenAccion(b.dataset.z, b); return; }
}, true);
zpop.addEventListener('click', function (e) {
  var c = e.target.closest('[data-m]'); if (c) { zpop.querySelectorAll('[data-m]').forEach(function (x) { x.classList.toggle('sel', x === c); }); return; }
  var b = e.target.closest('[data-z]'); if (!b) { if (e.target === zpop) zpop.classList.remove('ver'); return; }
  if (b.dataset.z === 'cancelar') { zpop.classList.remove('ver'); return; }
  var s = zpop.querySelector('.sel'), m = s ? +s.dataset.m : (PM.desc || 5); zpop.classList.remove('ver'); zenEntrar(m);
});
zfin.addEventListener('click', function (e) {
  var b = e.target.closest('[data-z]'); if (!b) return; zfin.classList.remove('ver'); ov.classList.remove('zen-fin');
  if (b.dataset.z === 'leer') { zenSalir(); start('foco'); closeOv(); toast('A leer. El pomodoro ya está corriendo.'); }
  else if (b.dataset.z === 'mas5') zenEntrar(5);
  else { ZL = true; draw(); zenElegir(); }
});
// Esc: cierra primero lo que esté encima dentro del descanso
document.addEventListener('keydown', function (e) {
  if (e.key !== 'Escape' || !ov.classList.contains('open')) return;
  if (zpop.classList.contains('ver')) { zpop.classList.remove('ver'); } else if (ZINM) { zenSalirInm(); } else if (zside.classList.contains('ver')) { zside.classList.remove('ver'); ov.classList.remove('zen-side'); } else return;
  e.stopImmediatePropagation(); e.preventDefault();
}, true);
// --- invitación en la tarjeta del final del enfoque ---
function zenInvita() {
  var card = sum.querySelector('.pm-card'); if (!card || card.querySelector('.zi')) return;
  var sk = $('pmSkip'); if (sk) sk.hidden = true;
  var min = zenPrueba() ? 0.5 : (PM.desc || 5);
  card.insertAdjacentHTML('beforeend', '<div class="zi"><div class="zi-ic">' + ZSV.hoja + '</div><div><b>¿Entramos al modo descanso?</b><small>' + (min < 1 ? '30 segundos' : min + ' minutos') + ' para respirar, estirarte o consentir al gato. La música cambia a «El lugar más tranquilo».</small></div></div><div class="zi-btns"><button type="button" class="pm-b pri" data-zi="si">Entrar al descanso</button><button type="button" class="pm-b" data-zi="no">Ahora no</button></div>');
  card.querySelector('.zi-btns').addEventListener('click', function (e) {
    var b = e.target.closest('[data-zi]'); if (!b) return; sum.classList.remove('open');
    if (b.dataset.zi === 'si') { if (RUN && RUN.fase === 'descanso') { RUN = null; runSave(); } zenEntrar(PM.desc || 5); }
    else { if (RUN && RUN.fase === 'descanso') { RUN = null; runSave(); } ZL = true; if (!ov.classList.contains('open')) openOv(); if (window.__dossierMusicaTemporal) window.__dossierMusicaTemporal('zen', true); ZIDLE = Date.now(); draw(); }
  });
}
// al reabrir con un descanso en marcha, vuelve la música del descanso
pmBtn.addEventListener('click', function () { if (zenActivo() && window.__dossierMusicaTemporal) setTimeout(function () { window.__dossierMusicaTemporal('zen', true); }, 50); });
// --- pruebas del modo administrador (desde el dossier, el pomodoro o la biblioteca) ---
var ZDEMO = {
  invitacion: function () { zenSalir(); if (!ov.classList.contains('open')) openOv(); showSum({ id: 'demo', ini: Date.now() - 27 * 60000, fin: Date.now(), dur: 27 * 60000 + 41000, total: 27 * 60000 + 41000, inactivo: 0, completo: true, bmIni: 42, bmFin: 71, emo: null }); },
  entrar: function () { zenEntrar(PM.desc || 5); },
  fin: function () { zenEntrar(PM.desc || 5); setTimeout(function () { if (RUN && RUN.zen) { RUN = null; runSave(); NEXT = 'foco'; loop(); } tone(PM.tonoD); zenFin(); }, 900); },
  protector: function () { zenEntrar(PM.desc || 5); setTimeout(function () { zenInmersa('protector'); }, 900); },
  cartas: function () { zenEntrar(PM.desc || 5); setTimeout(function () { if (window.__cartas) window.__cartas.abrir(); }, 900); },
  respirar: function () { zenEntrar(PM.desc || 5); setTimeout(function () { zenRespirar(); }, 900); },
  repintar: function () { zenPintarModo(); }
};
window.__descansoAdmin = ZDEMO;
(function () {
  var d = null; try { d = JSON.parse(localStorage.getItem('autodidacta-descanso-demo') || 'null'); localStorage.removeItem('autodidacta-descanso-demo'); } catch (e) {}
  if (!d || Date.now() - (d.ts || 0) > 60000) return;
  setTimeout(function () { if (ZDEMO[d.a]) ZDEMO[d.a](); }, 900);
})();
