  // ---- Deshacer y rehacer (Ctrl+Z / Ctrl+Y): compartido por el cuaderno (notas.html) y el panel del dossier (panel.js) ----
  // El navegador pierde su propio historial cada vez que el texto pasa de una página a otra. Por eso se guarda aquí, y vale para
  // todo lo del cuaderno: texto, títulos, formas, letras, recortes, fotos, dictado y páginas quitadas. Se olvida al cerrarlo.
  // o.foto() → { p: [{ id, titulo, html, cue, letra, letraT }] } · o.poner(estado, k) → lo dibuja y deja a la vista la página k
  // o.raiz(k, campo) → el elemento de esa página, o null si no se ve · o.listo() → false si ahora no se puede · o.u, o.r → botones
  var HI_ = document.createElement('div');
  function hiTexto(h) { HI_.innerHTML = String(h || '').replace(/<img[^>]*>/g, ''); return HI_.textContent; }
  function hiPos(raiz, k) { var w = document.createTreeWalker(raiz, NodeFilter.SHOW_TEXT), n, a = 0, u = null; while ((n = w.nextNode())) { u = n; if (a + n.data.length >= k) return [n, k - a]; a += n.data.length; } return u ? [u, u.data.length] : [raiz, 0]; }
  function hiCambio(a, b) { var i = 0, j = 0, m = Math.min(a.length, b.length); while (i < m && a[i] === b[i]) i++; while (j < m - i && a[a.length - 1 - j] === b[b.length - 1 - j]) j++; return [i, b.length - j]; }
  // Qué cambió entre dos estados: en qué página, en qué campo y entre qué letras
  function hiDonde(a, b) {
    var A = a.p, B = b.p, ta = A.map(function (p) { return hiTexto(p.html); }), tb = B.map(function (p) { return hiTexto(p.html); }), ga = ta.join(''), gb = tb.join(''), de = {}, k, ac = 0; A.forEach(function (p) { de[p.id] = p; });
    if (ga !== gb) { var c = hiCambio(ga, gb); for (k = 0; k < B.length - 1; k++) { var f = ac + tb[k].length; if (c[0] < f || c[0] === f && c[1] === f) break; ac = f; } return { k: k, campo: 'html', ini: c[0] - ac, fin: c[1] - ac }; }
    for (k = 0; k < B.length; k++) { var q = de[B[k].id]; if (q && q.html !== B[k].html) {
      var ha = [], hb = [], L; HI_.innerHTML = q.html; ha = Array.prototype.map.call(HI_.childNodes, function (n) { return n.outerHTML || n.data; }); HI_.innerHTML = B[k].html.replace(/<img[^>]*>/g, ''); L = Array.prototype.map.call(HI_.childNodes, function (n) { return n.textContent.length; }); HI_.innerHTML = B[k].html; hb = Array.prototype.map.call(HI_.childNodes, function (n) { return n.outerHTML || n.data; });
      var x = hiCambio(ha, hb), su = function (n) { return L.slice(0, n).reduce(function (s, v) { return s + v; }, 0); }; return { k: k, campo: 'html', ini: su(x[0]), fin: su(x[1]) }; } }
    for (k = 0; k < B.length; k++) { q = de[B[k].id]; if (q && q.cue !== B[k].cue) { x = hiCambio(hiTexto(q.cue), hiTexto(B[k].cue)); return { k: k, campo: 'cue', ini: x[0], fin: x[1] }; } if (q && q.titulo !== B[k].titulo) return { k: k, campo: 'titulo' }; }
    for (k = 0; k < B.length - 1; k++) if (!de[B[k].id] || (B[k].letra || '') !== (de[B[k].id].letra || '') || (B[k].letraT || '') !== (de[B[k].id].letraT || '')) break; return { k: k, campo: 'html', ini: 0, fin: 0, quieto: true };
  }
  // El cursor queda en el cambio, y solo ese pedazo destella un momento
  function hiMostrar(o, d) {
    var caja = document.createElement('div'); caja.className = 'hi-des hl-ui nohl'; caja.setAttribute('aria-hidden', 'true');
    function pinta(r) { if (!r || !r.height) return; var i = document.createElement('i'); i.style.cssText = 'left:' + (r.left - 2) + 'px;top:' + (r.top - 1) + 'px;width:' + Math.max(4, r.width + 4) + 'px;height:' + (r.height + 2) + 'px'; caja.appendChild(i); }
    var el = o.raiz(d.k, d.campo); if (!el) return; el.focus({ preventScroll: true });
    if (d.campo === 'titulo') { el.setSelectionRange(el.value.length, el.value.length); pinta(el.getBoundingClientRect()); }
    else {
      var tot = el.textContent.length, f = Math.max(0, Math.min(tot, d.fin)), i0 = Math.max(0, Math.min(f, d.ini)), s = getSelection(), r = document.createRange(), q = hiPos(el, f), fig = q[0].nodeType === 3 && q[0].parentNode.closest('figure,.rec,[contenteditable="false"]');
      if (fig && el.contains(fig)) r.setStartAfter(fig); else r.setStart(q[0], q[1]); r.collapse(true); s.removeAllRanges(); s.addRange(r);
      if (!d.quieto) {
        var bajar = function (rc) { var c = el.getBoundingClientRect(); if (el.scrollHeight > el.clientHeight + 2 && rc && (rc.top < c.top || rc.bottom > c.bottom)) el.scrollTop += rc.top - c.top - c.height / 3; };
        var trozos = function (raiz, a, b) { // solo las letras que cambiaron, y los recortes o fotos completos
          var w = document.createTreeWalker(raiz, NodeFilter.SHOW_TEXT), n, p = 0, out = [], ya = []; while ((n = w.nextNode())) { var z = p + n.data.length; if (z > a && p < b) { var g = n.parentNode.closest('figure,.rec'); if (g && raiz.contains(g)) { if (ya.indexOf(g) < 0) { ya.push(g); out.push(g.getBoundingClientRect()); } } else { var rg = document.createRange(); rg.setStart(n, Math.max(0, a - p)); rg.setEnd(n, Math.min(n.data.length, b - p)); out = out.concat(Array.prototype.slice.call(rg.getClientRects())); } } p = z; } return out; };
        if (d.fin > d.ini) { bajar(trozos(el, i0, f)[0]); trozos(el, i0, f).forEach(pinta); if (d.fin > tot && d.campo === 'html') { var sg = o.raiz(d.k + 1, 'html'); if (sg) trozos(sg, 0, d.fin - tot).forEach(pinta); } }
        else { var rc = r.getClientRects()[0]; if (!rc) { var n0 = q[0].nodeType === 3 ? q[0].parentNode : q[0], b0 = n0.getBoundingClientRect(); rc = { left: b0.left, top: b0.top, bottom: b0.bottom, width: 0, height: Math.min(30, b0.height) }; } bajar(rc); rc = r.getClientRects()[0] || rc; pinta(rc); }
      }
    }
    if (caja.firstChild) { document.body.appendChild(caja); setTimeout(function () { caja.remove(); }, 1250); }
  }
  function historial(o) {
    var U = [], R = [], cur = null, gr = null, ocupado = 0;
    function hasta(e) { var n = e.p.length; while (n && !e.p[n - 1].titulo && !e.p[n - 1].cue && !e.p[n - 1].html) n--; return n; } // las hojas en blanco del final no cuentan
    function igual(a, b) { var n = hasta(a); if (n !== hasta(b)) return false; for (var i = 0; i < n; i++) { var x = a.p[i], y = b.p[i]; if (x.id !== y.id || x.titulo !== y.titulo || x.html !== y.html || x.cue !== y.cue || (x.letra || '') !== (y.letra || '') || (x.letraT || '') !== (y.letraT || '')) return false; } return true; }
    function pintar() { [[o.u, U], [o.r, R]].forEach(function (x) { if (!x[0]) return; x[0].classList.toggle('off', !x[1].length); x[0].setAttribute('aria-disabled', !x[1].length); }); }
    var h = {
      reset: function () { U = []; R = []; gr = null; cur = o.foto(); pintar(); },
      cerrar: function () { U = []; R = []; gr = cur = null; pintar(); },
      corta: function () { if (gr) gr.corta = true; },
      // Lo que se escribe de corrido es un solo paso; una pausa, un renglón nuevo o mover el cursor empiezan otro
      nota: function (tipo, corta) {
        if (ocupado || !cur) return; var n = o.foto(); if (!n) return; var t = Date.now(); if (igual(n, cur)) { cur = n; if (corta) h.corta(); return; }
        var sigue = tipo === 'sigue' || gr && gr.tipo === tipo && tipo !== 'otro' && !gr.corta && t - gr.t < 1200;
        if (!sigue) { U.push(cur); if (U.length > 300) U.shift(); gr = { tipo: tipo, t0: t }; } R = []; if (gr) { gr.t = t; if (corta) gr.corta = true; } cur = n; pintar();
      },
      // al terminar una palabra, si el paso ya es largo, el siguiente empieza aparte
      palabra: function () { if (gr && Date.now() - gr.t0 > 3500) gr.corta = true; },
      ir: function (atras) {
        if (ocupado || !cur || o.listo && !o.listo()) return; h.nota('otro'); var de = atras ? U : R, a = atras ? R : U; if (!de.length) return;
        var x = de.pop(), v = cur, d = hiDonde(v, x); a.push(v); ocupado++; try { o.poner(x, d.k); cur = o.foto() || x; } finally { ocupado--; } gr = null; pintar(); hiMostrar(o, d);
      },
      des: function () { h.ir(true); }, reh: function () { h.ir(false); },
      tecla: function (e) { if (!(e.ctrlKey || e.metaKey) || e.altKey) return false; var k = (e.key || '').toLowerCase(), z = k === 'z' && !e.shiftKey, y = k === 'y' || k === 'z' && e.shiftKey; if (!z && !y) return false; e.preventDefault(); e.stopPropagation(); h.ir(z); return true; },
      // el menú del clic derecho y los gestos del celular también pasan por aquí
      nativo: function (e) { if (e.inputType === 'historyUndo' || e.inputType === 'historyRedo') { e.preventDefault(); h.ir(e.inputType === 'historyUndo'); } },
      tipoDe: function (e) { var t = e.inputType || ''; return /^insert(Text|CompositionText|Paragraph|LineBreak)$/.test(t) && !(e.data && e.data.length > 24) ? 'escribe' : /^delete(Content|Word|SoftLine|HardLine)/.test(t) ? 'borra' : 'otro'; }
    };
    [[o.u, 'des'], [o.r, 'reh']].forEach(function (x) { if (!x[0]) return; x[0].addEventListener('mousedown', function (e) { e.preventDefault(); }); x[0].addEventListener('click', function (e) { e.stopPropagation(); h[x[1]](); }); });
    pintar(); return h;
  }
  (function () { var s = document.createElement('style'); s.textContent = '.hi-des{position:fixed;inset:0;z-index:2147483000;pointer-events:none;opacity:0;animation:hiDes 1.2s ease-out}.hi-des i{position:absolute;border-radius:4px;background:#e8a21c}@keyframes hiDes{0%{opacity:0}18%{opacity:.5}55%{opacity:.38}100%{opacity:0}}'; document.head.appendChild(s); })();
