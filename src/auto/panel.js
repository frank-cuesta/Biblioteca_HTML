// ===== «Mis notas»: tu cuaderno al lado de la lectura. La página es la misma del bloc (IndexedDB autodidacta-notas) =====
/*__ESCRITURA__*/
var nb = $('drawer'), nbHoja = $('nbHoja'), nbTx = $('nbTx'), nbTit = $('nbTit'), nbCue = $('nbCue'), NBK = 'autodidacta-panel-notas-v1', NBGEN = 'autodidacta-generales-en-cuaderno';
var CUAD = null, PG = [], PI = 0, nbSuc = false, nbTim = 0, nbUlt = null, nbDbP = null, NBCOL = { amarillo: '#f2cd3c', verde: '#82c364', azul: '#649be1', rosa: '#e16e87', naranja: '#f0871e', morado: '#8c5ad2' };
var NBV = { modo: 'aqui', f: 'todo', ab: {}, sec: '' };
function nbEsc(s) { return String(s == null ? '' : s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
function nbLeer(k, d) { try { var v = JSON.parse(localStorage.getItem(k) || 'null'); return v == null ? d : v; } catch (e) { return d; } }
function nbDb() {
  if (!nbDbP) nbDbP = new Promise(function (ok, no) {
    var r = indexedDB.open('autodidacta-notas', 2);
    r.onupgradeneeded = function () { var d = r.result; if (!d.objectStoreNames.contains('notas')) d.createObjectStore('notas', { keyPath: 'id' }); if (!d.objectStoreNames.contains('fotos')) d.createObjectStore('fotos', { keyPath: 'id' }); };
    r.onsuccess = function () { ok(r.result); }; r.onerror = function () { nbDbP = null; no(r.error); };
  });
  return nbDbP;
}
function nbTienda(cual, modo, f) { return nbDb().then(function (d) { return new Promise(function (ok, no) { var t = d.transaction(cual, modo), q = f(t.objectStore(cual)); t.oncomplete = function () { ok(q && q.result); }; t.onerror = t.onabort = function () { no(t.error); }; }); }); }
// El cuaderno de este dossier: el de su colección o, si va suelto, el suyo
function nbCuaderno() {
  var rev = nbLeer('autodidacta-reversos-v1', {}), sid = rev.p && rev.p[window.__RUTA || ''], ser = sid && rev.s && rev.s[sid], h = document.querySelector('header.cover h1');
  return ser ? { id: 's:' + sid, titulo: ser.name, c1: ser.bg || '#563a4c' } : { id: 'd:' + KEY, titulo: (h ? h.textContent.replace(/\s+/g, ' ').trim() : '') || document.title, c1: '#563a4c' };
}
var nbTmp = document.createElement('div');
function nbTexto(h) { nbTmp.innerHTML = (h || '').replace(/<img[^>]*>/g, ''); nbTmp.querySelectorAll('figure').forEach(function (f) { f.remove(); }); marcarListas(nbTmp); nbTmp.querySelectorAll('div,p,h2,h3,li,blockquote').forEach(function (b) { b.insertAdjacentText('afterend', '\n'); }); nbTmp.querySelectorAll('br').forEach(function (b) { b.replaceWith('\n'); }); return nbTmp.textContent.replace(/\n{3,}/g, '\n\n').replace(/\n+$/, ''); }
function nbDeTexto(t) { return nbEsc(t || '').split('\n').map(function (l) { return '<div>' + (l || '<br>') + '</div>'; }).join(''); }
function nbAlgo(p) { return !!(p && ((p.titulo || '').trim() || nbTexto(p.html || '').trim() || nbTexto(p.cue || '').trim() || /data-foto|class="rec/.test(p.html || ''))); }
function nbNueva() { var now = Date.now(); return { id: 'n' + now.toString(36) + Math.random().toString(36).slice(2, 6), titulo: '', texto: '', html: '', cue: '', creada: now, editada: now, orden: PG.reduce(function (m, p) { return Math.max(m, p.orden == null ? -1 : p.orden); }, -1) + 1, cuaderno: CUAD.id, cuadernoInfo: { titulo: CUAD.titulo, c1: CUAD.c1 } }; }
function nbCargar() {
  CUAD = nbCuaderno(); $('nbTapa').style.background = CUAD.c1; $('nbNom').textContent = CUAD.titulo;
  return nbTienda('notas', 'readonly', function (s) { return s.getAll(); }).then(function (L) {
    PG = (L || []).filter(function (n) { return n.cuaderno === CUAD.id; }).sort(function (a, b) { return ((a.orden == null ? 1e9 : a.orden) - (b.orden == null ? 1e9 : b.orden)) || (a.creada - b.creada); });
    PG.forEach(function (p) { p._g = true; if (!p.html && p.texto) p.html = nbDeTexto(p.texto); });
    return nbGenerales();
  }).then(function () {
    PI = 0; PG.forEach(function (p, i) { if ((p.editada || 0) > (PG[PI].editada || 0)) PI = i; });
    if (!PG.length) PG.push(nbNueva());
    nbPintar(); NBHI.reset(); renderList();
  }).catch(function (e) { console.warn(e); if (!PG.length) PG.push(nbNueva()); nbPintar(); NBHI.reset(); });
}
// Las «Notas generales» de antes pasan una sola vez a una página del cuaderno (el texto original queda guardado en el dossier)
function nbGenerales() {
  var g = (state.general || '').trim(), M = nbLeer(NBGEN, {}); if (!g || M[KEY]) return;
  function hecho() { M[KEY] = Date.now(); try { localStorage.setItem(NBGEN, JSON.stringify(M)); } catch (e) {} }
  var id = 'gen-' + KEY; if (PG.some(function (p) { return p.id === id; })) { hecho(); return; }
  var p = nbNueva(), gm = state.generalMeta || {}; p.id = id; p.titulo = 'Notas generales'; p.html = state.generalHtml && nbTexto(state.generalHtml).trim() === g ? state.generalHtml : nbDeTexto(g); p.texto = nbTexto(p.html); p.creada = gm.c || p.creada; p.editada = gm.e || p.editada;
  return nbPoner(p).then(function () { p._g = true; PG.push(p); hecho(); });
}
function nbPoner(p) { var c = {}; Object.keys(p).forEach(function (k) { if (k !== '_g') c[k] = p[k]; }); return nbTienda('notas', 'readwrite', function (s) { return s.put(c); }); }
function nbLimpio() { nbTmp.innerHTML = nbTx.innerHTML; nbTmp.querySelectorAll('img[data-foto]').forEach(function (i) { i.removeAttribute('src'); }); return nbTmp.innerHTML.replace(/^<br>$/, ''); }
function nbSucia(tipo, corta) { nbSuc = true; if (NBHI) NBHI.nota(tipo || 'otro', corta); clearTimeout(nbTim); nbTim = setTimeout(nbGuardar, 400); }
function nbGuardar() {
  clearTimeout(nbTim); var p = PG[PI]; if (!nbSuc || !p) return Promise.resolve(); nbSuc = false;
  p.titulo = nbTit.value.trim(); p.html = nbLimpio(); p.cue = nbCue.innerHTML.replace(/^<br>$/, ''); p.texto = nbTexto(p.html); p.editada = Date.now();
  if (nbAlgo(p)) { p._g = true; nbMeta(); return nbPoner(p).catch(function () { toast('No pude guardar la página en este navegador.'); }); }
  if (p._g) { p._g = false; return nbTienda('notas', 'readwrite', function (s) { return s.delete(p.id); }); }
  return Promise.resolve();
}
function nbMeta() {
  var p = PG[PI]; if (!p) return; var d = new Date(p.editada);
  $('nbMeta').textContent = 'Página ' + (PI + 1) + (nbAlgo(p) ? ' · ' + d.toLocaleDateString('es-CO', { weekday: 'short', day: 'numeric', month: 'short' }) + ' · ' + d.toLocaleTimeString('es-CO', { hour: 'numeric', minute: '2-digit' }) : '');
  $('nbNum').textContent = (PI + 1) + ' de ' + PG.length; $('nbAnt').disabled = PI === 0; $('nbSig').disabled = PI === PG.length - 1 && !nbAlgo(p) && !nbTx.textContent.trim() && !nbTit.value.trim() && !nbTx.querySelector('.rec,figure');
  $('nbLeido').textContent = 'Tu cuaderno' + (state.bookmark ? ' · ' + state.bookmark.pct + ' % leído' : '');
}
function nbPintar(dir) {
  var p = PG[PI]; nbUlt = null; nbQuitarOcultar(); nbHoja.className = 'nb-hoja lt-' + letraDe(p); nbTit.className = 'nb-tit' + (letraOk(p.letraT) ? ' lt-' + p.letraT : ''); nbTit.value = p.titulo || ''; nbCue.innerHTML = p.cue || ''; nbCue.scrollTop = 0; nbTx.innerHTML = p.html || ''; nbTx.scrollTop = 0; nbFotos(); nbMeta();
  nbTx.querySelectorAll('.pregm[data-q]').forEach(function (m) { m.title = m.dataset.q; });
  if (dir) [nbTx, nbTit].forEach(function (x) { x.style.setProperty('--nbx', dir * 14 + 'px'); x.classList.remove('pasa'); void x.offsetWidth; x.classList.add('pasa'); });
}
function nbIr(k, dir) { if (window.__dictPanel) window.__dictPanel(); nbGuardar(); if (k >= PG.length) PG.push(nbNueva()); PI = Math.max(0, k); nbPintar(dir); }
$('nbAnt').addEventListener('click', function () { if (PI > 0) nbIr(PI - 1, -1); });
$('nbSig').addEventListener('click', function () { nbIr(PI + 1, 1); });
nbTit.addEventListener('input', function (e) { nbSucia(NBHI.tipoDe(e)); nbMeta(); });
nbTit.addEventListener('keydown', function (e) { if (e.key === 'Enter') { e.preventDefault(); nbEnfocar(); } });
nbCue.addEventListener('input', function (e) { if (nbCue.innerHTML === '<br>') nbCue.innerHTML = ''; nbSucia(NBHI.tipoDe(e), e.inputType === 'insertParagraph'); if (/^\s$/.test(e.data || '')) NBHI.palabra(); });
nbCue.addEventListener('paste', function (e) { e.preventDefault(); document.execCommand('insertText', false, e.clipboardData.getData('text/plain')); });
// Tipo de hoja: el mismo ajuste del cuaderno
var NBHK = 'autodidacta-notas-ajustes-v1';
function nbHoja_(h, guardar) { if (['rayas', 'cuadricula', 'cornell', 'blanco'].indexOf(h) < 0) h = 'rayas'; nbHoja.dataset.hoja = h; Array.prototype.forEach.call($('nbHjs').children, function (b) { b.classList.toggle('on', b.dataset.hoja === h); }); if (guardar) try { localStorage.setItem(NBHK, JSON.stringify({ hoja: h })); } catch (e) {} }
nbHoja_((nbLeer(NBHK, {}) || {}).hoja);
function nbHjVer(si) { $('nbHjs').classList.toggle('ver', si); $('nbHj').setAttribute('aria-expanded', si); if (si) { var r = nbHoja; $('nbHjs').style.top = Math.max(8, r.offsetTop + r.offsetHeight - 58 - $('nbHjs').offsetHeight) + 'px'; } }
$('nbHj').addEventListener('click', function (e) { e.stopPropagation(); nbHjVer(!$('nbHjs').classList.contains('ver')); });
$('nbHjs').addEventListener('click', function (e) { e.stopPropagation(); var b = e.target.closest('[data-hoja]'); if (b) { nbHoja_(b.dataset.hoja, true); setTimeout(function () { nbHjVer(false); }, 160); } });
document.addEventListener('click', function () { nbHjVer(false); });
nbTx.addEventListener('mousedown', function (e) { if (tocarCasilla(e, nbTx)) { e.preventDefault(); nbSucia(); } });
nbTx.addEventListener('input', function (e) { if (nbTx.innerHTML === '<br>') nbTx.innerHTML = ''; var bl = /^\s$/.test(e.data || ''), pa = e.inputType === 'insertParagraph'; nbSucia(NBHI.tipoDe(e), pa); if (bl) NBHI.palabra(); if (bl || pa) { NBHI.pausa++; var au = alEscribir(e, nbTx); NBHI.pausa--; nbSucia(au ? 'otro' : 'sigue'); } nbMeta(); nbQuitarOcultar(); });
document.addEventListener('selectionchange', function () { var s = getSelection(); if (s.rangeCount && nbTx.contains(s.getRangeAt(0).startContainer)) nbUlt = s.getRangeAt(0).cloneRange(); });
// ---- Deshacer y rehacer: el historial de tu página (el de los resaltados del dossier va aparte) ----
var NBHP = {}, NBHI = historial({
  u: $('nbU'), r: $('nbRe'),
  foto: function () {
    if (!PG.length || NBHI.pausa || nbTx.querySelector('.mueve')) return null; var lim = function (h) { if (/dict-tmp|gen-tmp/.test(h)) { nbTmp.innerHTML = h; nbTmp.querySelectorAll('.dict-tmp,.gen-tmp').forEach(function (x) { x.remove(); }); h = nbTmp.innerHTML; } return h.replace(/ src="blob:[^"]*"/g, '').replace(/^<br>$/, ''); };
    return { p: PG.map(function (p, i) { NBHP[p.id] = p; var v = i === PI; return { id: p.id, titulo: v ? nbTit.value.trim() : p.titulo || '', html: lim(v ? nbTx.innerHTML : p.html || ''), cue: (v ? nbCue.innerHTML : p.cue || '').replace(/^<br>$/, ''), letra: p.letra, letraT: p.letraT }; }) };
  },
  listo: function () { if (window.__dictPanel) window.__dictPanel(); return !nbTx.querySelector('.mueve'); },
  poner: function (e, k) {
    clearTimeout(nbTim); nbSuc = false; $('nbChip').classList.remove('ver'); var van = {}; e.p.forEach(function (x) { van[x.id] = 1; });
    PG.forEach(function (p) { if (van[p.id] || !p._g) return; p._g = false; nbTienda('notas', 'readwrite', function (s) { return s.delete(p.id); }); });
    PG = e.p.map(function (x) {
      var p = NBHP[x.id], igual = p === PG[PI] ? false : (p.html || '') === x.html && (p.titulo || '') === x.titulo && (p.cue || '') === x.cue; if (igual && p._g) return p; p.html = x.html; p.titulo = x.titulo; p.cue = x.cue; p.texto = nbTexto(x.html); p.editada = Date.now();
      if (nbAlgo(p)) { p._g = true; nbPoner(p).catch(function () { toast('No pude guardar la página en este navegador.'); }); } else if (p._g) { p._g = false; nbTienda('notas', 'readwrite', function (s) { return s.delete(p.id); }); } return p;
    }); PI = k; nbPintar(); renderList();
  },
  raiz: function (k, campo) { return k === PI ? { html: nbTx, cue: nbCue, titulo: nbTit }[campo] : null; }
}); NBHI.pausa = 0;
nbHoja.addEventListener('keydown', function (e) { if (/^(Arrow|Home|End|Page)/.test(e.key)) NBHI.corta(); NBHI.tecla(e); });
nbHoja.addEventListener('mousedown', function () { NBHI.corta(); });
nbHoja.addEventListener('beforeinput', NBHI.nativo);
// Devuelve el cursor a la página: donde estaba o, si no, al final
function nbEnfocar() {
  var s = getSelection(); if (document.activeElement === nbTx && s.rangeCount && nbTx.contains(s.getRangeAt(0).startContainer)) return;
  var r = nbUlt && nbUlt.startContainer.isConnected && nbTx.contains(nbUlt.startContainer) ? nbUlt : null; if (!r) { r = document.createRange(); r.selectNodeContents(nbTx); r.collapse(false); }
  nbTx.focus({ preventScroll: true }); s.removeAllRanges(); s.addRange(r);
}
function nbEscribir(t) {
  nbEnfocar(); var s = getSelection(), a = s.getRangeAt(0), r = document.createRange(); r.selectNodeContents(nbTx); r.setEnd(a.startContainer, a.startOffset);
  var antes = r.toString(), ult = antes.replace(/\s+$/, '').slice(-1); if (!ult || /[.!?…]/.test(ult)) t = t.charAt(0).toUpperCase() + t.slice(1);
  document.execCommand('insertText', false, (antes && !/\s$/.test(antes) ? ' ' : '') + t);
}
// Abrir, cerrar y guardar al salir
function nbAbrir(si) { nbHjVer(false); nb.classList.toggle('open', si); if (!si) nbGuardar(); else { NBV.sec = nbSeccion(); renderList(); nbMeta(); } }
$('fab').addEventListener('click', function () { nbAbrir(!nb.classList.contains('open')); });
$('drawerClose').addEventListener('click', function () { nbAbrir(false); });
['beforeunload', 'pagehide'].forEach(function (t) { window.addEventListener(t, nbGuardar); });
document.addEventListener('visibilitychange', function () { if (document.hidden) nbGuardar(); });
$('genBloc').addEventListener('click', function () {
  if (dirty) save(); var y = Math.round(scrollY);
  nbGuardar().then(function () {
    try { sessionStorage.setItem('autodidacta-dossier-de', JSON.stringify({ key: KEY, y: y })); if (nbAlgo(PG[PI])) sessionStorage.setItem('autodidacta-abrir-nota', PG[PI].id); else sessionStorage.setItem('autodidacta-abrir-cuaderno', CUAD.id); } catch (e) {}
    try { if (window.parent !== window && window.parent.__autodidactaMarco) { window.parent.location.hash = '#/notas'; return; } } catch (e) {}
    location.href = 'notas.html';
  });
});
// ---- Tamaño de la página: se arrastra el borde; un toque la abre completa o la devuelve ----
function nbAlto(h, guardar) { nb.style.setProperty('--nbh', h + 'px'); if (guardar) try { localStorage.setItem(NBK, JSON.stringify({ h: h })); } catch (e) {} }
(function () { var h = nbLeer(NBK, {}).h; if (h) nbAlto(Math.max(150, Math.min(h, innerHeight - 170))); })();
function nbModo(m) { nb.classList.toggle('llena', m === 'llena'); nb.classList.toggle('todo', m === 'todo'); NBV.modo = m === 'todo' ? 'todo' : 'aqui'; if (NBV.modo === 'aqui') NBV.sec = nbSeccion(); renderList(); $('list').scrollTop = 0; }
$('nbAsa').addEventListener('pointerdown', function (e) {
  if (e.button) return; e.preventDefault(); var y0 = e.clientY, h0 = nbHoja.offsetHeight, max = nb.clientHeight - nbHoja.offsetTop - 60, va = false, el = this, h = h0; el.setPointerCapture(e.pointerId);
  function mover(ev) {
    if (!va && Math.abs(ev.clientY - y0) < 5) return; if (!va) { va = true; nb.classList.add('moviendo'); if (nb.classList.contains('llena')) { nbAlto(h0); nbModo(''); } }
    h = Math.max(150, Math.min(max, h0 + ev.clientY - y0)); nbAlto(h);
  }
  function soltar() {
    el.removeEventListener('pointermove', mover); el.removeEventListener('pointerup', soltar); el.removeEventListener('pointercancel', soltar); nb.classList.remove('moviendo');
    if (!va) { nbModo(nb.classList.contains('llena') ? '' : 'llena'); return; }
    if (h > max - 70) { nbAlto(Math.round(nb.clientHeight * .46), true); nbModo('llena'); } else nbAlto(h, true);
  }
  el.addEventListener('pointermove', mover); el.addEventListener('pointerup', soltar); el.addEventListener('pointercancel', soltar);
});
$('nbAsa').addEventListener('keydown', function (e) { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); nbModo(nb.classList.contains('llena') ? '' : 'llena'); } });
$('nbTodo').addEventListener('click', function () { nbModo(nb.classList.contains('todo') || nb.classList.contains('llena') ? '' : 'todo'); });
nbHoja.addEventListener('click', function () { if (nb.classList.contains('todo')) nbModo(''); });
// ---- Lo que marcaste: solo lo de la parte que lees, o todo por partes ----
function nbSeccion() { var S = document.querySelectorAll('main section'), y = innerHeight * .4, s = null; for (var i = 0; i < S.length; i++) { if (S[i].getBoundingClientRect().top <= y) s = S[i]; else break; } var b = s && blocks.filter(function (x) { return s.contains(x); })[0]; return b ? sectionOf(b) : 'Portada'; }
var nbScr = 0; addEventListener('scroll', function () { if (nbScr || !nb.classList.contains('open') || NBV.modo !== 'aqui') return; nbScr = requestAnimationFrame(function () { nbScr = 0; var s = nbSeccion(); if (s !== NBV.sec) { NBV.sec = s; renderList(); $('list').scrollTop = 0; } }); }, { passive: true });
function nbEnPagina(id) { for (var i = 0; i < PG.length; i++) if (((i === PI ? nbTx.innerHTML : PG[i].html) || '').indexOf('data-hid="' + id + '"') >= 0) return i + 1; return 0; }
function nbTarjeta(h) {
  var ya = nbEnPagina(h.id), n = (h.n || '').trim(), tg = h.tag && document.querySelector('#popTags [data-tag="' + h.tag + '"]');
  return '<div class="nb-m' + (ya ? '' : ' lleva') + '" style="--c:' + (NBCOL[h.c] || '#c8a24a') + '" data-m="' + nbEsc(h.id) + '" title="' + nbEsc(metaLine(h.ts, h.ed)) + '"><i class="g"></i><div class="t">' + nbEsc(h.t) + (n ? '<div class="cm">' + (tg ? '<em>' + nbEsc(tg.textContent) + '</em>' : '') + nbEsc(n) + '</div>' : '') + '</div>' + (ya ? '<span class="ya">pág. ' + ya + '</span>' : '<button type="button" class="mas" aria-label="Llevar a tu página">+</button>') + '</div>';
}
function renderList() {
  var hs = ordered(), L = $('list'), y = L.scrollTop, todo = NBV.modo === 'todo', sec = function (h) { return h.sec || (blocks[h.segs[0].b] ? sectionOf(blocks[h.segs[0].b]) : 'Sin ubicar'); };
  var aqui = hs.filter(function (h) { return sec(h) === NBV.sec; }), coms = hs.filter(function (h) { return (h.n || '').trim(); });
  $('nbQue').textContent = todo ? 'Todo lo que marcaste' : 'Lo que marcaste aquí'; $('nbSec').textContent = todo ? '' : NBV.sec;
  $('nbTodo').textContent = todo ? 'Volver a la página' : nb.classList.contains('llena') ? 'Mostrar · ' + aqui.length : 'Ver todo · ' + hs.length; $('nbTodo').hidden = !todo && !hs.length;
  $('nbFil').innerHTML = [['todo', 'Todo'], ['com', 'Con comentario · ' + coms.length]].map(function (f) { return '<button type="button" data-f="' + f[0] + '" class="' + (NBV.f === f[0] ? 'on' : '') + '">' + f[1] + '</button>'; }).join('');
  if (!hs.length) L.innerHTML = '<p class="empty">Selecciona cualquier texto del dossier para resaltarlo o comentarlo. Aparecerá aquí, listo para llevarlo a tu página.</p>';
  else if (!todo) L.innerHTML = aqui.length ? aqui.map(nbTarjeta).join('') : '<p class="empty">Aún no marcas nada en esta parte.</p>';
  else if (NBV.f === 'com') L.innerHTML = coms.length ? coms.map(nbTarjeta).join('') : '<p class="empty">Todavía no comentas ningún resaltado.</p>';
  else {
    var por = {}, ps = []; hs.forEach(function (h) { var s = sec(h); if (!por[s]) { por[s] = []; ps.push(s); } por[s].push(h); });
    if (!Object.keys(NBV.ab).length) NBV.ab[por[NBV.sec] ? NBV.sec : ps[0]] = true;
    L.innerHTML = ps.map(function (s) { return '<button type="button" class="nb-p' + (NBV.ab[s] ? ' ab' : '') + '" data-p="' + nbEsc(s) + '" aria-expanded="' + !!NBV.ab[s] + '">' + nbEsc(s) + '<span>' + por[s].length + (NBV.ab[s] ? ' ⌃' : ' ⌄') + '</span></button>' + (NBV.ab[s] ? por[s].map(nbTarjeta).join('') : ''); }).join('');
  }
  L.scrollTop = y; renderCount();
}
$('nbFil').addEventListener('click', function (e) { var b = e.target.closest('[data-f]'); if (b) { NBV.f = b.dataset.f; renderList(); $('list').scrollTop = 0; } });
var nbArr = 0;
$('list').addEventListener('click', function (e) {
  var p = e.target.closest('[data-p]'); if (p) { NBV.ab[p.dataset.p] = !NBV.ab[p.dataset.p]; renderList(); return; }
  var c = e.target.closest('[data-m]'); if (!c || Date.now() - nbArr < 300) return;
  if (e.target.closest('.mas')) { nbColocar(c.dataset.m, { antes: null, vacias: 0 }); return; }
  var all = marks(c.dataset.m); if (!all[0]) return; if (innerWidth < 760) nbAbrir(false);
  all[0].scrollIntoView({ behavior: 'smooth', block: 'center' }); Array.prototype.forEach.call(all, function (x) { x.classList.add('flash'); }); setTimeout(function () { Array.prototype.forEach.call(all, function (x) { x.classList.remove('flash'); }); }, 1400);
});
// ---- Arrastrar un resaltado a la página ----
function nbNormal() { var cur = null; Array.prototype.slice.call(nbTx.childNodes).forEach(function (n) { if (n.nodeType === 1 && /^(DIV|P|H\d|UL|OL|FIGURE|BLOCKQUOTE|TABLE|PRE|HR)$/.test(n.nodeName)) { cur = null; return; } if (n.nodeType === 3 && !n.data.trim() && !cur) { n.remove(); return; } if (!cur) { cur = document.createElement('div'); nbTx.insertBefore(cur, n); } cur.appendChild(n); }); }
function nbVacia() { return !nbTx.textContent.trim() && !nbTx.querySelector('figure,.rec'); }
function nbLugar(x, y) {
  var r = nbHoja.getBoundingClientRect(); if (x < r.left || x > r.right || y < r.top || y > r.bottom) return null;
  var t = nbTx.getBoundingClientRect(), L = 28, H = nbVacia() ? [] : nbTx.children, o = { antes: null, vacias: 0, x: t.left + 20, w: t.width - 34, y: t.top };
  for (var i = 0; i < H.length; i++) { var c = H[i].getBoundingClientRect(); if (y < c.top + c.height / 2) { o.antes = H[i]; o.y = c.top; break; } }
  if (!o.antes) { var fin = H.length ? H[H.length - 1].getBoundingClientRect().bottom : t.top; o.vacias = Math.max(0, Math.min(Math.floor((y - fin) / L), Math.floor((t.bottom - fin) / L) - 2)); o.y = fin + o.vacias * L; }
  o.y = Math.max(t.top, Math.min(t.bottom - 3, o.y)); return o;
}
function nbColocar(id, d) {
  var h = find(id); if (!h || !d) return; nbNormal(); if (nbVacia()) nbTx.innerHTML = '';
  var b = document.createElement('div'); b.className = 'rec'; b.setAttribute('contenteditable', 'false'); b.dataset.hid = h.id; b.dataset.key = KEY;
  b.innerHTML = '<small>Del dossier' + (h.sec ? ' · ' + nbEsc(h.sec) : '') + '</small><span class="c-' + nbEsc(h.c) + '">' + nbEsc(h.t) + '</span>';
  function ren() { var v = document.createElement('div'); v.innerHTML = '<br>'; return v; }
  if (d.antes) nbTx.insertBefore(b, d.antes); else { for (var i = 0; i < d.vacias; i++) nbTx.appendChild(ren()); nbTx.appendChild(b); nbTx.appendChild(ren()); }
  nbSucia(); nbMeta(); renderList(); b.scrollIntoView({ block: 'nearest' }); if (b.animate) b.animate([{ boxShadow: '0 0 0 3px #c8a24a' }, { boxShadow: '0 0 0 3px transparent' }], { duration: 1200 });
}
$('list').addEventListener('pointerdown', function (e) {
  var c = e.target.closest('.nb-m.lleva'); if (!c || e.button || e.pointerType === 'touch' || e.target.closest('button')) return;
  var id = c.dataset.m, x0 = e.clientX, y0 = e.clientY, fan = null, raya = null, d = null;
  function mover(ev) {
    if (!fan) {
      if (Math.abs(ev.clientX - x0) + Math.abs(ev.clientY - y0) < 7) return; var h = find(id); if (!h) return; if (NBV.modo === 'todo') { nb.classList.remove('todo'); nb.classList.add('moviendo'); } nbNormal();
      fan = document.createElement('div'); fan.className = 'nb-fan hl-ui nohl'; fan.innerHTML = '<span class="c-' + nbEsc(h.c) + '">' + nbEsc(h.t.length > 110 ? h.t.slice(0, 108) + '…' : h.t) + '</span>'; document.body.appendChild(fan);
      raya = document.createElement('div'); raya.className = 'nb-raya'; document.body.appendChild(raya); document.body.classList.add('nb-lleva');
    }
    fan.style.left = Math.min(ev.clientX, innerWidth - 290) + 'px'; fan.style.top = ev.clientY + 'px'; d = nbLugar(ev.clientX, ev.clientY);
    raya.style.display = d ? 'block' : 'none'; if (d) { raya.style.left = d.x + 'px'; raya.style.top = d.y - 1 + 'px'; raya.style.width = d.w + 'px'; }
  }
  function fin(ok) {
    document.removeEventListener('pointermove', mover); document.removeEventListener('pointerup', alSoltar); document.removeEventListener('pointercancel', alCancelar); document.removeEventListener('keydown', tecla, true);
    if (!fan) return; nbArr = Date.now(); fan.remove(); raya.remove(); document.body.classList.remove('nb-lleva'); nb.classList.remove('moviendo'); if (NBV.modo === 'todo') nb.classList.add('todo'); if (ok && d) nbColocar(id, d);
  }
  function alSoltar() { fin(true); } function alCancelar() { fin(false); } function tecla(ev) { if (ev.key === 'Escape') { ev.preventDefault(); ev.stopImmediatePropagation(); fin(false); } }
  document.addEventListener('pointermove', mover); document.addEventListener('pointerup', alSoltar); document.addEventListener('pointercancel', alCancelar); document.addEventListener('keydown', tecla, true);
});
// ---- Un resaltado que ya está en la página se arrastra hacia arriba o hacia abajo, y los renglones le abren campo ----
nbTx.addEventListener('mousedown', function (e) { if (e.target.closest('.rec')) e.preventDefault(); });
nbTx.addEventListener('pointerdown', function (e) {
  var b = e.target.closest('.rec'); if (!b || e.button) return; var y0 = e.clientY, va = false, sig = null, dy = 0, ren = [];
  function mover(ev) {
    if (!va) { if (Math.abs(ev.clientY - y0) < 5) return; va = true; nbNormal(); sig = b.nextSibling; dy = y0 - b.getBoundingClientRect().top; nbQuitarOcultar(); b.classList.add('mueve'); document.body.classList.add('nb-lleva'); }
    var t = nbTx.getBoundingClientRect(), y = ev.clientY - dy, a = null, H; ren.forEach(function (r) { r.remove(); }); ren = []; H = Array.prototype.filter.call(nbTx.children, function (c) { return c !== b; }); if (ev.clientY > t.bottom - 24) nbTx.scrollTop += 10; else if (ev.clientY < t.top + 24) nbTx.scrollTop -= 10;
    b.style.transform = ''; for (var i = 0; i < H.length; i++) { var c = H[i].getBoundingClientRect(), bajo = b.compareDocumentPosition(H[i]) & Node.DOCUMENT_POSITION_FOLLOWING; if (bajo ? y + b.offsetHeight < c.top + c.height / 2 : y < c.top + c.height / 2) { a = H[i]; break; } }
    if (a !== b.nextSibling) nbTx.insertBefore(b, a);
    // En el espacio en blanco de abajo, se abren los renglones que hagan falta
    if (!a) { var rg = parseFloat(getComputedStyle(nbTx).lineHeight) || 28, r0 = b.getBoundingClientRect(), n = Math.round((Math.min(y, t.bottom - r0.height) - r0.top) / rg); while (n-- > 0) { var v = document.createElement('div'); v.innerHTML = '<br>'; nbTx.insertBefore(v, b); ren.push(v); } }
    b.style.transform = 'translateY(' + (y - b.getBoundingClientRect().top) + 'px)';
  }
  function fin(ok) {
    document.removeEventListener('pointermove', mover); document.removeEventListener('pointerup', si); document.removeEventListener('pointercancel', no); document.removeEventListener('keydown', tecla, true); if (!va) return;
    b.style.transform = ''; if (!b.getAttribute('style')) b.removeAttribute('style'); b.classList.remove('mueve'); document.body.classList.remove('nb-lleva'); if (!ok) { ren.forEach(function (r) { r.remove(); }); nbTx.insertBefore(b, sig); } if (nbTx.lastElementChild === b) { var v = document.createElement('div'); v.innerHTML = '<br>'; nbTx.appendChild(v); } nbSucia(); nbMeta();
  }
  function si() { fin(true); } function no() { fin(false); } function tecla(ev) { if (ev.key === 'Escape') { ev.preventDefault(); ev.stopImmediatePropagation(); fin(false); } }
  document.addEventListener('pointermove', mover); document.addEventListener('pointerup', si); document.addEventListener('pointercancel', no); document.addEventListener('keydown', tecla, true);
});
// ---- Quitar un recorte o una foto de la página (con «Deshacer») ----
var nbQx = $('nbQx'), nbQel = null, nbChipT = 0;
function nbQuitarOcultar() { nbQx.classList.remove('ver'); nbQel = null; }
function nbQuitarPoner(b) { nbQel = b; var r = b.getBoundingClientRect(), o = nbHoja.getBoundingClientRect(); nbQx.style.left = Math.min(r.right - o.left - 14, o.width - 30) + 'px'; nbQx.style.top = Math.max(4, r.top - o.top - 9) + 'px'; nbQx.classList.add('ver'); }
nbTx.addEventListener('pointerover', function (e) { var b = e.target.closest('.rec,figure.foto'); if (b) nbQuitarPoner(b); });
nbTx.addEventListener('click', function (e) { var b = e.target.closest('.rec,figure.foto'); if (b) nbQuitarPoner(b); });
nbHoja.addEventListener('pointermove', function (e) { if (nbQel && !e.target.closest('.rec,figure.foto,.nb-x')) nbQuitarOcultar(); });
nbHoja.addEventListener('pointerleave', nbQuitarOcultar); nbTx.addEventListener('scroll', nbQuitarOcultar);
nbQx.addEventListener('click', function (e) {
  e.stopPropagation(); var b = nbQel; if (!b) return; var sig = b.nextSibling, pag = PG[PI].id, foto = b.matches('figure'); nbQuitarOcultar(); b.remove(); if (nbVacia()) nbTx.innerHTML = ''; nbSucia(); nbMeta(); renderList();
  var c = $('nbChip'); c.innerHTML = (foto ? 'Foto quitada' : 'Quitado de tu página') + ' <button type="button">Deshacer</button>'; c.classList.add('ver'); clearTimeout(nbChipT); nbChipT = setTimeout(function () { c.classList.remove('ver'); }, 6000);
  c.querySelector('button').onclick = function () { c.classList.remove('ver'); if (PG[PI].id !== pag) { var k = PG.map(function (p) { return p.id; }).indexOf(pag); if (k < 0) return; nbIr(k); } nbTx.insertBefore(b, sig && sig.parentNode === nbTx ? sig : null); nbSucia(); nbMeta(); renderList(); };
});
// ---- Fotos: adjuntar o pegar (comprimidas, en el mismo almacén del bloc) ----
var NBF = {};
function nbFotos() { nbTx.querySelectorAll('img[data-foto]').forEach(function (im) { var id = im.dataset.foto; if (NBF[id]) { im.src = NBF[id]; return; } nbTienda('fotos', 'readonly', function (s) { return s.get(id); }).then(function (r) { if (r) im.src = NBF[id] = URL.createObjectURL(r.blob); }, function () {}); }); }
function nbComprimir(f) { return new Promise(function (ok, no) { var im = new Image(), u = URL.createObjectURL(f); im.onload = function () { var k = Math.min(1, 1600 / Math.max(im.naturalWidth, im.naturalHeight)), w = Math.round(im.naturalWidth * k), h = Math.round(im.naturalHeight * k), cv = document.createElement('canvas'); cv.width = w; cv.height = h; cv.getContext('2d').drawImage(im, 0, 0, w, h); URL.revokeObjectURL(u); cv.toBlob(function (b) { b ? ok({ blob: b, w: w, h: h }) : no(new Error('sin imagen')); }, 'image/webp', .82); }; im.onerror = function () { URL.revokeObjectURL(u); no(new Error('imagen')); }; im.src = u; }); }
function nbFoto(f) {
  if (!f || !/^image\//.test(f.type)) return; var id = 'f' + Date.now().toString(36) + Math.random().toString(36).slice(2, 6), pag = PG[PI].id;
  nbComprimir(f).then(function (o) { return nbTienda('fotos', 'readwrite', function (s) { return s.put({ id: id, blob: o.blob, w: o.w, h: o.h, ts: Date.now() }); }); }).then(function () {
    if (PG[PI].id !== pag) return; nbNormal(); if (nbVacia()) nbTx.innerHTML = '';
    var g = document.createElement('figure'); g.className = 'foto t-m'; g.setAttribute('contenteditable', 'false'); g.innerHTML = '<img data-foto="' + id + '" alt=""><figcaption>Foto · ' + new Date().toLocaleTimeString('es-CO', { hour: 'numeric', minute: '2-digit' }) + '</figcaption>';
    var v = document.createElement('div'), n = nbUlt && nbTx.contains(nbUlt.startContainer) ? nbUlt.startContainer : null; v.innerHTML = '<br>'; while (n && n.parentNode !== nbTx) n = n === nbTx ? null : n.parentNode;
    if (n) n.after(g); else nbTx.appendChild(g); g.after(v); nbFotos(); nbSucia(); nbMeta(); setTimeout(function () { g.scrollIntoView({ block: 'nearest' }); }, 120);
  }).catch(function () { toast('No pude pegar la foto.'); });
}
$('nbCam').addEventListener('click', function () { $('nbFile').click(); });
$('nbFile').addEventListener('change', function () { Array.prototype.forEach.call(this.files || [], nbFoto); this.value = ''; });
nbTx.addEventListener('paste', function (e) { var d = e.clipboardData; if (!d) return; e.preventDefault(); var fs = Array.prototype.filter.call(d.files || [], function (f) { return /^image\//.test(f.type); }); if (fs.length) { fs.forEach(nbFoto); return; } document.execCommand('insertText', false, d.getData('text/plain')); });
nbTx.addEventListener('drop', function (e) { var fs = e.dataTransfer && e.dataTransfer.files; if (fs && fs.length) { e.preventDefault(); Array.prototype.forEach.call(fs, nbFoto); } });
// Al volver del cuaderno: el mismo punto de la lectura y el panel abierto
function nbVolver() {
  var v = null; try { v = JSON.parse(sessionStorage.getItem('autodidacta-dossier-de') || 'null'); sessionStorage.removeItem('autodidacta-dossier-de'); } catch (e) {}
  if (!v || v.key !== KEY) return; try { if (sessionStorage.getItem('autodidacta-ir-resaltado')) return; } catch (e) {}
  var r = document.documentElement, ir = function () { var b = r.style.scrollBehavior; r.style.scrollBehavior = 'auto'; scrollTo(0, v.y || 0); r.style.scrollBehavior = b; };
  ir(); if (document.fonts && document.fonts.ready) document.fonts.ready.then(ir); nbAbrir(true);
}
