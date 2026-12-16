// ===== Cierre del dossier: puntos de control por parte, terminar lectura, completar preguntas, ventana de logros y siguiente dossier =====
(function () {
  var main = document.querySelector('main.page'); if (!main) return;
  var qs = document.querySelector('section.questions');
  var RUTA = window.__RUTA || '';
  var LIB = (function () { try { return localStorage.getItem('autodidacta-url') || ''; } catch (e) { return ''; } })();
  var GEN = RUTA && LIB ? LIB + '#crear=' + encodeURIComponent(RUTA) : '';
  var ANIMO = [['1', '😣', 'Me costó mucho'], ['2', '😕', 'Algo pesado'], ['3', '😐', 'Normal'], ['4', '🙂', 'Me gustó'], ['5', '🤩', '¡Me encantó!']];
  function escH(x) { return String(x).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  function F() { state.fin = state.fin || {}; state.fin.partes = state.fin.partes || {}; return state.fin; }
  function cuando(ts) { var d = new Date(ts); return d.toLocaleDateString('es-CO', { weekday: 'long', day: 'numeric', month: 'long' }) + ' · ' + d.toLocaleTimeString('es-CO', { hour: '2-digit', minute: '2-digit' }); }
  function nQ() { return document.querySelectorAll('.questions li').length; }
  function nA() { var n = 0, a = state.answers || {}; Object.keys(a).forEach(function (k) { if (String(a[k] || '').trim()) n++; }); return n; }
  function blkAntesDe(sel) { var j = -1; for (var i = 0; i < Math.min(blocks.length, bmEnd); i++) { if (sel && blocks[i].closest(sel)) break; j = i; } return j; }
  function ponerPasador(bi) { if (bi < 0) return; var off = blockLen(blocks[bi]); state.bookmark = { b: bi, off: off, bt: bkey(bi), ts: Date.now(), pct: bmPctOf(bi, off) }; bmRender(); }
  // puntos de control al final de cada parte
  var secs = Array.prototype.slice.call(document.querySelectorAll('main section[id]')).filter(function (x) { return /^p\d+$/.test(x.id); });
  secs.forEach(function (sec) { var b = document.createElement('button'); b.type = 'button'; b.className = 'chk-pt nohl hl-ui'; b.dataset.sec = sec.id; sec.appendChild(b); });
  var finL = document.createElement('div'); finL.className = 'fin-box nohl hl-ui'; finL.id = 'finLect';
  var finP = document.createElement('div'); finP.className = 'fin-box nohl hl-ui'; finP.id = 'finPreg';
  if (qs) { qs.parentNode.insertBefore(finL, qs); qs.parentNode.insertBefore(finP, qs.nextSibling); } else { var rf = document.getElementById('refs'); if (rf) rf.parentNode.insertBefore(finL, rf); else main.appendChild(finL); }
  var top = document.createElement('a'); top.className = 'fin-top nohl hl-ui'; top.hidden = true; top.textContent = 'Generar el siguiente dossier →'; if (GEN) top.href = GEN;
  var cov = document.querySelector('header.cover'); if (cov) cov.appendChild(top);
  var dlg = document.createElement('dialog'); dlg.className = 'fin-dlg hl-ui nohl'; document.body.appendChild(dlg);
  var oro = '<svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true"><path d="M5 12.5l4.5 4.5L19 7.5" fill="none" stroke="currentColor" stroke-width="2.8" stroke-linecap="round" stroke-linejoin="round"/></svg>';
  var candado = '<svg viewBox="0 0 24 24" width="17" height="17" aria-hidden="true"><rect x="5" y="10.5" width="14" height="10" rx="2.2" fill="currentColor"/><path d="M8.2 10.5V7.8a3.8 3.8 0 0 1 7.6 0v2.7" fill="none" stroke="currentColor" stroke-width="2.2"/></svg>';
  // una parte se puede marcar solo si la anterior ya está marcada
  function bloqueada(i) { return i > 0 && !F().partes[secs[i - 1].id]; }
  function faltan() { var f = F(); return secs.filter(function (s) { return !f.partes[s.id]; }); }
  function listo() { var f = F(); return !!f.lectura && (!qs || !!f.preguntas); }
  function genBtn() { return GEN ? '<a class="fin-gen" href="' + GEN + '">Generar el siguiente dossier <span aria-hidden="true">→</span></a><small class="fin-gs">Abre «Crear dossier» con tus notas de este dossier ya incluidas.</small>' : ''; }
  function pintar() {
    var f = F();
    secs.forEach(function (sec, i) { var b = sec.querySelector('.chk-pt'); var ok = !!f.partes[sec.id], lk = !ok && bloqueada(i); b.classList.toggle('ok', ok); b.classList.toggle('lock', lk); b.title = ok ? 'Toca para desmarcar' : lk ? 'Se desbloquea cuando termines la parte anterior' : ''; b.innerHTML = ok ? oro + 'Parte terminada' : lk ? candado + 'Termina primero la parte anterior' : 'Terminé esta parte'; });
    finL.innerHTML = f.lectura ? '<div class="fin-done"><span class="fin-ic">' + oro + '</span><div><b>Lectura terminada</b><small>' + cuando(f.lectura) + '</small></div><button type="button" class="fin-ver" data-fin="ver">Ver logros</button><button type="button" class="fin-und" data-fin="und-lectura" title="Desmarcar la lectura">Desmarcar</button></div>' + (!qs && listo() ? genBtn() : '')
      : '<button type="button" class="fin-btn" data-fin="lectura">Terminar lectura</button><small>Marca el dossier como leído y mueve tu pasador al final del texto.</small>';
    if (qs) finP.innerHTML = f.preguntas ? '<div class="fin-done"><span class="fin-ic">' + oro + '</span><div><b>Preguntas completadas</b><small>' + nA() + ' de ' + nQ() + ' respondidas · ' + cuando(f.preguntas) + '</small></div><button type="button" class="fin-und" data-fin="und-preguntas" title="Desmarcar las preguntas">Desmarcar</button></div>' + (listo() ? genBtn() : '')
      : '<button type="button" class="fin-btn" data-fin="preguntas">Completar preguntas</button><small>' + nA() + ' de ' + nQ() + ' abiertas respondidas' + (MCQ.length ? ' · ' + mcOk() + ' de ' + MCQ.length + ' de opción múltiple' : '') + '<br>Para completarlas: ' + (MCQ.length ? 'todas las de opción múltiple y ' : '') + 'al menos una abierta.</small>';
    top.hidden = !(listo() && GEN);
  }
  function stats() {
    var f = F(), H = state.highlights || [], P = (state.pomodoro || []).filter(function (s) { return s && s.dur >= 300000; });
    var min = Math.round(P.reduce(function (a, s) { return a + s.dur; }, 0) / 60000), dias = {};
    H.forEach(function (h) { if (h.ts) dias[new Date(h.ts).toDateString()] = 1; }); P.forEach(function (s) { dias[new Date(s.ini).toDateString()] = 1; });
    return [[min ? (min >= 60 ? Math.floor(min / 60) + ' h ' + (min % 60) : min + ' min') : '—', 'de enfoque'], [H.length, H.length === 1 ? 'resaltado' : 'resaltados'], [H.filter(function (h) { return (h.n || '').trim(); }).length, 'comentarios'], [nA() + '/' + nQ(), 'abiertas'], [MCQ.length ? mcOk() + '/' + MCQ.length : '—', 'opción múltiple'], [Math.max(1, Object.keys(dias).length), 'días de estudio']];
  }
  function logros(tipo) {
    var f = F(), t = tipo === 'preguntas' ? '¡Completaste las preguntas!' : '¡Terminaste de leer!';
    dlg.innerHTML = '<div class="fd-c"><div class="fd-medal">' + oro + '</div><p class="fd-k">' + (tipo === 'preguntas' ? 'Preguntas completadas' : 'Lectura terminada') + '</p><h2>' + t + '</h2><p class="fd-t">«' + escH(DOC_TITLE) + '»</p>'
      + '<div class="fd-s">' + stats().map(function (s) { return '<div><b>' + s[0] + '</b><span>' + s[1] + '</span></div>'; }).join('') + '</div>'
      + '<p class="fd-q">¿Cómo te sentiste con este dossier?</p><div class="fd-e">' + ANIMO.map(function (a) { return '<button type="button" data-animo="' + a[0] + '" class="' + (f.animo === a[0] ? 'on' : '') + '" title="' + a[2] + '"><span>' + a[1] + '</span><small>' + a[2] + '</small></button>'; }).join('') + '</div>'
      + '<div class="fd-a"><button type="button" class="fd-x" data-fin="cerrar">Cerrar</button>' + (listo() && GEN ? '<a class="fin-gen" href="' + GEN + '">Generar el siguiente dossier →</a>' : '') + '</div></div>';
    if (!dlg.open) dlg.showModal();
  }
  function aviso(k, h, txt, si, siTxt) {
    dlg.innerHTML = '<div class="fd-c"><p class="fd-k">' + k + '</p><h2>' + h + '</h2><p class="fd-t2">' + txt + '</p><div class="fd-a"><button type="button" class="fd-x" data-fin="cerrar">' + (!si || /^ir-/.test(si) ? 'Entendido' : 'Cancelar') + '</button>' + (si ? '<button type="button" class="fin-btn" data-fin="' + si + '">' + siTxt + '</button>' : '') + '</div></div>';
    if (!dlg.open) dlg.showModal();
  }
  function confirmar(tipo) {
    if (tipo === 'und-lectura') { aviso('Desmarcar', '¿Desmarcar la lectura?', 'El dossier vuelve a quedar sin terminar. Tus resaltados, notas, respuestas y partes marcadas se conservan.', 'si-und-lectura', 'Sí, desmarcar'); return; }
    if (tipo === 'und-preguntas') { aviso('Desmarcar', '¿Desmarcar las preguntas?', 'Vuelven a quedar sin completar. Tus respuestas se conservan.', 'si-und-preguntas', 'Sí, desmarcar'); return; }
    if (tipo === 'preguntas') {
      var mcF = MCQ.length - mcOk(), abF = nA() < 1 && nQ() > 0;
      if (mcF > 0 || abF) {
        var p = []; if (mcF > 0) p.push('responder bien ' + (mcF === 1 ? 'la pregunta de opción múltiple que falta' : 'las ' + mcF + ' preguntas de opción múltiple que faltan'));
        if (abF) p.push('responder al menos una pregunta abierta');
        aviso('Completar preguntas', 'Aún no puedes completarlas', 'Para completar las preguntas te falta ' + p.join(' y ') + '.', 'ir-preguntas', 'Ir a las preguntas'); return;
      }
    }
    if (tipo === 'lectura' && faltan().length) { var fl = faltan(), n1 = secs.indexOf(fl[0]) + 1; aviso('Terminar lectura', 'Aún no puedes finalizar', 'Aún te faltan ' + fl.length + ' de ' + secs.length + ' partes. Termínalas para poder finalizar la lectura.', 'ir-' + fl[0].id, 'Ir a la parte ' + n1); return; }
    var falta = nQ() - nA() + (MCQ.length - mcOk());
    var txt = tipo === 'lectura' ? '¿Terminaste de leer este dossier? Tu pasador se moverá al final del texto y quedará como leído.' : (nQ() - nA() > 0 ? 'Respondiste ' + nA() + ' de ' + nQ() + ' preguntas abiertas. ¿Quieres darlas por completadas así?' : '¿Das por completadas las preguntas?');
    dlg.innerHTML = '<div class="fd-c"><p class="fd-k">' + (tipo === 'lectura' ? 'Terminar lectura' : 'Completar preguntas') + '</p><h2>' + (tipo === 'lectura' ? '¿Terminaste?' : '¿Listas tus respuestas?') + '</h2><p class="fd-t2">' + txt + '</p><div class="fd-a"><button type="button" class="fd-x" data-fin="cerrar">Todavía no</button><button type="button" class="fin-btn" data-fin="si-' + tipo + '">Sí, terminé</button></div></div>';
    if (!dlg.open) dlg.showModal();
  }
  main.addEventListener('click', function (e) {
    var cp = e.target.closest('.chk-pt'); if (cp) { var f = F(), ix = secs.findIndex(function (s) { return s.id === cp.dataset.sec; });
      if (f.partes[cp.dataset.sec]) { var sig = secs.slice(ix + 1).filter(function (s) { return f.partes[s.id]; }).length; aviso('Desmarcar', '¿Desmarcar esta parte?', (sig ? 'También se desmarcarán ' + (sig === 1 ? 'la parte que sigue' : 'las ' + sig + ' partes que siguen') + ', porque van en orden. ' : '') + (f.lectura ? 'La lectura dejará de estar terminada. ' : '') + 'Tus resaltados y notas se conservan.', 'si-und-' + cp.dataset.sec, 'Sí, desmarcar'); return; }
      if (bloqueada(ix)) { toast('Esta parte se desbloquea cuando termines la parte ' + ix + '.'); return; }
      { f.partes[cp.dataset.sec] = Date.now(); var sec = document.getElementById(cp.dataset.sec), j = -1; for (var i = 0; i < blocks.length; i++) if (sec.contains(blocks[i])) j = i; if (j >= 0 && (!state.bookmark || state.bookmark.b < j)) ponerPasador(j); toast('Parte terminada. Tu pasador quedó al final de esta parte.'); } markDirty(); pintar(); return; }
    var b = e.target.closest('[data-fin]'); if (!b) return;
    if (b.dataset.fin === 'ver') { logros(F().preguntas ? 'preguntas' : 'lectura'); return; }
    confirmar(b.dataset.fin);
  });
  dlg.addEventListener('click', function (e) {
    if (e.target === dlg) { dlg.close(); return; }
    var an = e.target.closest('[data-animo]'); if (an) { F().animo = an.dataset.animo; F().animoTs = Date.now(); markDirty(); dlg.querySelectorAll('[data-animo]').forEach(function (x) { x.classList.toggle('on', x === an); }); toast('Gracias. Quedó guardado en tus notas.'); return; }
    var b = e.target.closest('[data-fin]'); if (!b) return; var k = b.dataset.fin, f = F();
    if (k === 'cerrar') { dlg.close(); return; }
    if (k === 'si-und-lectura') { delete f.lectura; markDirty(); pintar(); dlg.close(); toast('Listo: la lectura quedó sin terminar.'); return; }
    if (k === 'si-und-preguntas') { delete f.preguntas; markDirty(); pintar(); dlg.close(); toast('Listo: las preguntas quedaron sin completar.'); return; }
    var mu = k.match(/^si-und-(p\d+)$/); if (mu) { var ix = secs.findIndex(function (s) { return s.id === mu[1]; }); secs.slice(ix).forEach(function (s) { delete f.partes[s.id]; }); delete f.lectura; markDirty(); pintar(); dlg.close(); toast('Parte desmarcada.'); return; }
    if (k === 'ir-preguntas') { dlg.close(); var pend = MCQ.filter(function (q) { var r = (state.mc || {})[q.dataset.mcq]; return !(r && r.ok); })[0] || document.querySelector('.questions textarea'); if (pend) { pend.scrollIntoView({ behavior: 'smooth', block: 'center' }); if (pend.tagName === 'TEXTAREA') setTimeout(function () { pend.focus({ preventScroll: true }); }, 500); } return; }
    var mi = k.match(/^ir-(p\d+)$/); if (mi) { dlg.close(); var c = document.querySelector('#' + mi[1] + ' .chk-pt'); if (c) { c.scrollIntoView({ behavior: 'smooth', block: 'center' }); c.classList.add('pulso'); setTimeout(function () { c.classList.remove('pulso'); }, 2400); } return; }
    if (k === 'si-lectura') { f.lectura = Date.now(); secs.forEach(function (s) { if (!f.partes[s.id]) f.partes[s.id] = f.lectura; }); ponerPasador(blkAntesDe('.questions')); markDirty(); pintar(); logros('lectura'); }
    if (k === 'si-preguntas') { f.preguntas = Date.now(); if (f.lectura) ponerPasador(bmEnd - 1); markDirty(); pintar(); logros('preguntas'); }
  });
  document.addEventListener('input', function (e) { if (e.target.closest && e.target.closest('.questions')) { clearTimeout(pintar.t); pintar.t = setTimeout(pintar, 400); } });
  // preguntas de opción múltiple: si fallas, te dice por qué; puedes intentarlo de nuevo
  var MCQ = Array.prototype.slice.call(document.querySelectorAll('.mcq'));
  function mcOk() { var m = state.mc || {}, n = 0; MCQ.forEach(function (q) { if (m[q.dataset.mcq] && m[q.dataset.mcq].ok) n++; }); return n; }
  function mcPintar() {
    var m = state.mc || {};
    MCQ.forEach(function (q) {
      var r = m[q.dataset.mcq], ops = q.querySelectorAll('.mcq-op'), fb = q.querySelector('.mcq-fb');
      ops.forEach(function (o, j) { o.classList.remove('bien', 'mal', 'off'); o.disabled = false; if (r && r.ok) { o.disabled = true; if (o.dataset.ok === '1') o.classList.add('bien'); else o.classList.add('off'); } else if (r && r.ult === j) o.classList.add('mal'); });
      if (r && r.ok) { var c = q.querySelector('.mcq-op[data-ok="1"]'); fb.hidden = false; fb.className = 'mcq-fb bien'; fb.textContent = (r.intentos === 1 ? '¡Correcto a la primera! ' : '¡Correcto! ') + (c ? c.dataset.fb : ''); }
      else if (r && r.ult !== undefined) { var w = ops[r.ult]; fb.hidden = false; fb.className = 'mcq-fb mal'; fb.textContent = 'No es esa. ' + (w ? w.dataset.fb : '') + ' Inténtalo de nuevo.'; }
      else fb.hidden = true;
    });
  }
  main.addEventListener('click', function (e) {
    var o = e.target.closest('.mcq-op'); if (!o || o.disabled) return;
    var q = o.closest('.mcq'), i = q.dataset.mcq, j = Array.prototype.indexOf.call(q.querySelectorAll('.mcq-op'), o);
    state.mc = state.mc || {}; var r = state.mc[i] || { intentos: 0 }; if (r.ok) return;
    r.intentos++; r.ts = Date.now(); if (o.dataset.ok === '1') { r.ok = true; delete r.ult; } else r.ult = j;
    state.mc[i] = r; markDirty(); mcPintar(); pintar();
  });
  window.__finPintar = pintar;
  setTimeout(mcPintar, 0);
  setTimeout(pintar, 0);
})();
// ===== Insignia del pasador: el mismo ícono de la colección del dossier =====
(function () {
  var I = window.__INSIGNIA; if (!I) return;
  function poner(svg) { if (!svg) return; Array.prototype.slice.call(svg.children).forEach(function (c) { if (!(c.tagName.toLowerCase() === 'g' && c.classList.contains('ib'))) c.remove(); }); svg.insertAdjacentHTML('beforeend', '<svg x="16" y="-2" width="32" height="34" viewBox="0 0 200 200">' + I + '</svg>'); }
  poner(document.querySelector('#bmMark svg')); poner(document.querySelector('.bm-ins svg'));
})();
// ===== Diagramas, mapas y curvas (Mermaid): toman los colores y la letra del estilo de lectura, y se redibujan al cambiar de estilo o de modo =====
(function () {
  var D = document.querySelectorAll('pre.mermaid'); if (!D.length) return;
  var ocultar = function () { Array.prototype.forEach.call(D, function (p) { p.closest('.diagrama').hidden = true; }); };
  Array.prototype.forEach.call(D, function (p) { p.dataset.src = p.textContent; });
  function tema() {
    // Mermaid solo entiende colores simples: cada variable se resuelve (aunque use color-mix) y se pasa como #rrggbb
    var pr = document.createElement('i'); pr.style.display = 'none'; document.body.appendChild(pr);
    var cv = document.createElement('canvas'); cv.width = cv.height = 1; var cx = cv.getContext('2d', { willReadFrequently: true });
    var v = function (n, d) {
      try { pr.style.color = ''; pr.style.color = 'var(' + n + ')'; var c = getComputedStyle(pr).color; if (!c) return d;
        cx.clearRect(0, 0, 1, 1); cx.fillStyle = d; cx.fillStyle = c; cx.fillRect(0, 0, 1, 1); var px = cx.getImageData(0, 0, 1, 1).data;
        return '#' + [px[0], px[1], px[2]].map(function (x) { return ('0' + x.toString(16)).slice(-2); }).join(''); } catch (e) { return d; }
    };
    var tint = v('--accent-tint', '#f1e4dd'), paper = v('--paper', '#fffdf9'), panel = v('--panel', '#f6f1ea'), ink = v('--ink', '#2b2621'), ink2 = v('--ink-2', '#5a524a'), ac = v('--accent', '#8a3b2e'), rule = v('--rule', '#ddd3c6'), quiet = v('--quiet', '#8a8178');
    pr.remove(); var font = (getComputedStyle(document.body).fontFamily || 'Georgia, serif').replace(/"/g, "'");
    return { xyChart: { height: 380, width: 700 }, startOnLoad: false, securityLevel: 'strict', theme: 'base', fontFamily: font,
      themeVariables: { fontFamily: font, fontSize: '15px', background: panel, primaryColor: paper, primaryBorderColor: ac, primaryTextColor: ink, secondaryColor: paper, secondaryBorderColor: ink2, secondaryTextColor: ink, tertiaryColor: panel, tertiaryBorderColor: rule, tertiaryTextColor: ink, lineColor: ink2, textColor: ink, mainBkg: paper, nodeBorder: ac, clusterBkg: panel, clusterBorder: rule, titleColor: ink, edgeLabelBackground: panel, cScale0: tint, cScale1: tint, cScale2: tint, cScale3: tint, cScale4: tint, cScale5: tint, cScale6: tint, cScale7: tint, cScale8: tint, cScale9: tint, cScale10: tint, cScale11: tint, cScaleLabel0: ink, cScaleLabel1: ink, cScaleLabel2: ink, cScaleLabel3: ink, cScaleLabel4: ink, cScaleLabel5: ink, cScaleLabel6: ink, cScaleLabel7: ink, cScaleLabel8: ink, cScaleLabel9: ink, cScaleLabel10: ink, cScaleLabel11: ink,
        xyChart: { backgroundColor: panel, titleColor: ink, xAxisLabelColor: ink2, xAxisTitleColor: ink2, xAxisTickColor: rule, xAxisLineColor: rule, yAxisLabelColor: ink2, yAxisTitleColor: ink2, yAxisTickColor: rule, yAxisLineColor: rule, plotColorPalette: ac + ', ' + quiet + ', ' + ink2 } } };
  }
  var ocupado = false, otraVez = false, vuelta = 0;
  function dibujar() {
    if (ocupado) { otraVez = true; return; }
    ocupado = true; var mia = ++vuelta;
    var fin = function () { if (mia !== vuelta || !ocupado) return; ocupado = false; if (otraVez) { otraVez = false; dibujar(); } };
    setTimeout(fin, 8000); // por si algo se queda colgado, no bloquea los siguientes cambios
    try { window.mermaid.initialize(tema()); } catch (e) { ocultar(); fin(); return; }
    var i = 0;
    (function sig() {
      if (i >= D.length) { fin(); return; }
      var p = D[i++], f = p.closest('.diagrama');
      Promise.resolve().then(function () { return window.mermaid.render('mmd-' + mia + '-' + i, p.dataset.src); })
        .then(function (r) { p.innerHTML = r.svg; p.setAttribute('data-processed', 'true'); f.hidden = false; }, function () { if (!p.querySelector('svg')) f.hidden = true; })
        .then(sig, sig);
    })();
  }
  var s = document.createElement('script'); s.src = 'https://cdn.jsdelivr.net/npm/mermaid@10.9.1/dist/mermaid.min.js';
  s.onload = function () {
    dibujar(); var t = 0;
    new MutationObserver(function () { clearTimeout(t); t = setTimeout(dibujar, 180); }).observe(document.documentElement, { attributes: true, attributeFilter: ['data-mode', 'data-estilo'] });
  };
  s.onerror = ocultar;
  document.head.appendChild(s);
})();
