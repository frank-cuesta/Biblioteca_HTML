  // ---- Fotos como en Word: se arrastran con el mouse, se estiran desde los puntos y el texto las rodea ----
  // La figura guarda --w/--h (tamaño de la imagen), --x (distancia a su lado) y --y (cuánto baja desde su párrafo), en px de la página sin escalar
  var fxM = document.createElement('div'), fxQ = document.createElement('button'), fxFig = null, fxHov = null, FXA = null;
  fxM.className = 'foto-marco'; fxM.innerHTML = ['no', 'n', 'ne', 'e', 'se', 's', 'so', 'o'].map(function (d) { return '<i data-d="' + d + '"></i>'; }).join('');
  fxQ.className = 'foto-q'; fxQ.type = 'button'; fxQ.title = 'Quitar la foto'; fxQ.setAttribute('aria-label', 'Quitar la foto'); fxQ.innerHTML = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="M5 7h14M10 7V5h4v2M7 7l1 12h8l1-12"/></svg>';
  document.body.appendChild(fxM); document.body.appendChild(fxQ);
  var FXB = 16, FXP = 34; // marco blanco: a los lados y arriba + abajo
  function fN(f, k) { return +f.style.getPropertyValue(k) || 0; }
  function fS(f, k, v) { f.style.setProperty(k, Math.round(v * 10) / 10); }
  function fotoId(f) { var i = f && f.querySelector('img[data-foto]'); return i && i.dataset.foto; }
  function fotoPorId(id) { return Array.prototype.filter.call($('libro').querySelectorAll('.pag figure.foto'), function (f) { return fotoId(f) === id; })[0] || null; }
  function hojaBfc(b) { return b && b.matches('ul,ol,blockquote,.rec'); }
  function ponerFoto(f, tx, X, Y) {
    var W = tx.clientWidth - 8, H = tx.clientHeight, w = fN(f, '--w'), h = fN(f, '--h'), z = Math.min(1, (W - FXB) / w, (H - FXP - 18) / h); w *= z; h *= z; fS(f, '--w', w); fS(f, '--h', h);
    var ow = w + FXB, oh = h + FXP; X = Math.max(0, Math.min(W - ow, X)); Y = Math.max(10, Math.min(H - oh - 8, Y));
    f.remove(); normalizar(tx);
    var B = Array.prototype.filter.call(tx.children, function (c) { return c.nodeName !== 'FIGURE' || !fN(c, '--w'); }), i, nuevo = function () { var v = document.createElement('div'); v.innerHTML = '<br>'; tx.appendChild(v); return v; };
    if (!B.length) B.push(nuevo());
    var izq = X, der = W - ow - X, sola = Math.max(izq, der) < 130; for (i = 0; i < B.length - 1; i++) if (B[i].offsetTop + B[i].offsetHeight > Y) break;
    var a = B[i]; if (hojaBfc(a) && Y > a.offsetTop + a.offsetHeight * (sola ? .5 : .85)) { a = B[i + 1] || nuevo(); if (sola) Y = Math.max(Y, a.offsetTop + 6); } else if (hojaBfc(a) && sola) Y = Math.max(10, a.offsetTop);
    Array.prototype.some.call(tx.children, function (c) { if (c === a) return true; if (c.nodeName === 'FIGURE' && fN(c, '--w') && c.offsetTop > Y) { a = c; return true; } });
    f.classList.remove('t-s', 't-m', 't-l'); f.classList.toggle('der', izq > der); f.classList.toggle('sola', sola); fS(f, '--x', izq > der ? der : izq); fS(f, '--y', 0);
    tx.insertBefore(f, a); fS(f, '--y', Math.max(0, Y - f.offsetTop));
  }
  // Las fotos de antes (o recién pegadas) toman el formato nuevo la primera vez que se tocan
  function fijarFoto(f) {
    if (fN(f, '--w')) return; var im = f.querySelector('img'), tx = f.closest('.hj-txt'), w = im.offsetWidth, h = im.offsetHeight; if (!tx || !w || !h) return;
    var X = f.offsetLeft, Y = f.offsetTop; fS(f, '--w', w); fS(f, '--h', h); ponerFoto(f, tx, X, Y);
  }
  // Si el texto de arriba empuja la foto fuera de la hoja, primero sube; si aun así no cabe, pasa a la otra página
  function subirFotos(tx) { tx.querySelectorAll(':scope>figure.foto').forEach(function (f) { var y = fN(f, '--y'), s = f.offsetTop + f.offsetHeight + 8 - tx.clientHeight; if (y && s > 0) fS(f, '--y', Math.max(0, y - s)); }); }
  function fxCaja(f) { var r = f.getBoundingClientRect(), k = ESC || 1; return { w: f.offsetWidth * k, h: f.offsetHeight * k, cx: r.left + r.width / 2, cy: r.top + r.height / 2, t: getComputedStyle(f).transform }; }
  function fxPintar() {
    if (fxFig && !fxFig.isConnected) fxFig = null; if (fxHov && !fxHov.isConnected) fxHov = null;
    fxM.classList.toggle('ver', !!fxFig); if (fxFig) { var c = fxCaja(fxFig); fxM.style.cssText = 'width:' + c.w + 'px;height:' + c.h + 'px;left:' + (c.cx - c.w / 2) + 'px;top:' + (c.cy - c.h / 2) + 'px;transform:' + c.t; }
    var f = !FXA && (fxHov || fxFig); fxQ.classList.toggle('ver', !!f); if (f) { var r = f.getBoundingClientRect(); fxQ.style.left = r.right - 52 + 'px'; fxQ.style.top = r.top + 18 + 'px'; }
  }
  function fxOcultar() { fxFig = fxHov = null; fxPintar(); }
  function fxPoner(f) { fxFig = f; $('hbar').classList.remove('ver'); fxPintar(); }
  // Mientras se mueve o se estira una foto se rehace el libro desde cómo estaba: lo que no cabe se ve en la otra página y, si la foto se va, el texto vuelve
  function fxCopia() { return { ord: P.slice(), est: P.map(function (p) { return { html: p.html, texto: p.texto, editada: p.editada, vac: p._vac }; }) }; }
  function fxVolver(c) { P.length = 0; c.ord.forEach(function (p, i) { var e = c.est[i]; p.html = e.html; p.texto = e.texto; p.editada = e.editada; p._vac = e.vac; delete SUCIAS[p.id]; P.push(p); }); }
  function fxPrender(f) {
    var id = fotoId(f), pid = f.closest('.hj').dataset.pid, i; $('libro').querySelectorAll('.pag figure.foto').forEach(fijarFoto); $('libro').querySelectorAll('.pag .hj').forEach(leerDOM); guardarAhora();
    var o = { id: id, i: P.findIndex(function (p) { return p.id === pid; }), f: f.cloneNode(true), X: f.offsetLeft, Y: f.offsetTop, antes: fxCopia() }; i = o.i;
    var d = document.createElement('div'); d.innerHTML = P[i].html; d.querySelectorAll('figure.foto').forEach(function (x) { if (fotoId(x) === id) x.remove(); }); P[i].html = d.innerHTML; P[i].texto = aTexto(P[i].html); refluir(i); o.sin = fxCopia(); return o;
  }
  function fxEnPagina(i, f, X, Y) { jalar(i); var m = medidor(); m.parentNode.className = 'hj lt-' + letraDe(P[i]); m.innerHTML = P[i].html || ''; ponerFoto(f, m, X, Y); P[i].html = m.innerHTML; P[i].texto = aTexto(m.innerHTML); fluir(i); }
  // Redibuja sin parpadeo: las fotos que ya estaban en pantalla se reutilizan
  function fxDibujar(oculta) {
    var v = {}; $('libro').querySelectorAll('.pag figure.foto').forEach(function (x) { v[fotoId(x)] = x; }); pintarLibro();
    $('libro').querySelectorAll('.pag figure.foto').forEach(function (n) { var x = v[fotoId(n)]; if (x) { x.className = n.className; x.style.cssText = n.style.cssText; n.replaceWith(x); n = x; } if (fotoId(n) === oculta) n.style.visibility = 'hidden'; });
  }
  function fxListo(antes, id) {
    P.forEach(function (p) { var k = antes.ord.indexOf(p); if (k < 0 || antes.est[k].html !== p.html) marcarSucia(p); else { delete SUCIAS[p.id]; p.editada = antes.est[k].editada; } });
    quitarVacias(); reordenar(); fxDibujar(); guardarAhora(); pintarCabecera(); var f = id && fotoPorId(id); if (f) fxPoner(f); else fxOcultar();
  }
  function fxGesto(e, mover, fin) {
    var x0 = e.clientX, y0 = e.clientY, va = false, ult = null, af = 0;
    function mv(ev) { if (!va && Math.abs(ev.clientX - x0) + Math.abs(ev.clientY - y0) < 5) return; va = true; ult = ev; if (!af) af = requestAnimationFrame(function () { af = 0; if (FXA) mover(ult.clientX, ult.clientY, ult.clientX - x0, ult.clientY - y0); }); }
    function so(ev) { document.removeEventListener('pointermove', mv); document.removeEventListener('pointerup', so); document.removeEventListener('pointercancel', so); cancelAnimationFrame(af); if (va && ult && ev !== true && ev.type !== 'pointercancel') mover(ult.clientX, ult.clientY, ult.clientX - x0, ult.clientY - y0); FXA = null; fin(va, ev === true || ev.type === 'pointercancel'); }
    FXA = { cancelar: function () { so(true); } }; document.addEventListener('pointermove', mv); document.addEventListener('pointerup', so); document.addEventListener('pointercancel', so);
  }
  // Mover: la foto va pegada al mouse y el texto se acomoda mientras tanto
  $('libro').addEventListener('pointerdown', function (e) {
    var f = e.target.closest('#libro > .pag figure.foto'); if (!f || e.button || AUD.eligiendo || LUG || GIRO) return; if (e.pointerType === 'touch' && f !== fxFig) return;
    var k = ESC || 1, o = null, vuelo = null, dx = 0, dy = 0, lado = f.closest('#pagD') ? 1 : 0, ult = ''; e.preventDefault();
    fxGesto(e, function (x, y) {
      if (!vuelo) {
        fijarFoto(f); var c = fxCaja(f); dx = e.clientX - (c.cx - c.w / 2); dy = e.clientY - (c.cy - c.h / 2); o = fxPrender(f);
        vuelo = document.createElement('div'); vuelo.className = 'hj-txt foto-vuelo'; vuelo.style.transform = 'scale(' + k + ')'; vuelo.appendChild(o.f.cloneNode(true)); document.body.appendChild(vuelo); fxFig = null; fxPintar(); document.body.classList.add('foto-mueve');
      }
      vuelo.style.left = x - dx + 'px'; vuelo.style.top = y - dy + 'px';
      var el = document.elementFromPoint(x, y), pg = el && el.closest && el.closest('#libro > .pag'); if (pg) lado = pg.id === 'pagD' ? 1 : 0;
      var r = $(lado ? 'pagD' : 'pagI').querySelector('.hj-txt').getBoundingClientRect(), X = Math.round((x - dx - r.left) / k), Y = Math.round((y - dy - r.top) / k), q = [lado, X, Y].join(); if (q === ult) return; ult = q;
      fxVolver(o.sin); while (P.length < S + 2) P.push(nuevaPagina(CU)); fxEnPagina(S + lado, o.f, X, Y); fxDibujar(o.id);
    }, function (va, cancela) {
      if (vuelo) vuelo.remove(); document.body.classList.remove('foto-mueve');
      if (!va) { if (!cancela) fxPoner(f); return; } if (!o) return; if (cancela) { fxVolver(o.antes); fxDibujar(); fxOcultar(); return; } fxListo(o.antes, o.id);
    });
  });
  // Estirar: las esquinas agrandan sin deformar; los puntos de los lados recortan la imagen
  fxM.addEventListener('pointerdown', function (e) {
    var d = e.target.dataset.d, f = fxFig; if (!d || !f || e.button) return; e.preventDefault(); e.stopPropagation(); fijarFoto(f);
    var tx = f.closest('.hj-txt'), k = ESC || 1, W = tx.clientWidth - 8, H = tx.clientHeight, X = f.offsetLeft, Y = f.offsetTop, w = fN(f, '--w'), h = fN(f, '--h'), R = w / h, o = null;
    var O = d === 'o' || d === 'no' || d === 'so', N = d[0] === 'n', esq = d.length === 2, mw = O ? X + w : W - X - FXB, mh = N ? Y - 10 + h : H - 8 - Y - FXP;
    fxGesto(e, function (x, y, dx, dy) {
      var a = (O ? -dx : dx) / k, b = (N ? -dy : dy) / k, w2 = w, h2 = h; if (!o) o = fxPrender(f);
      if (esq) { w2 = Math.max(60, 40 * R, Math.min(mw, mh * R, w + (Math.abs(a) > Math.abs(b * R) ? a : b * R))); h2 = w2 / R; } else if (d === 'e' || d === 'o') w2 = Math.max(60, Math.min(mw, w + a)); else h2 = Math.max(40, Math.min(mh, h + b));
      fS(o.f, '--w', w2); fS(o.f, '--h', h2); fxVolver(o.sin); fxEnPagina(o.i, o.f, O ? X + w - w2 : X, N ? Y + h - h2 : Y); fxDibujar(); fxFig = fotoPorId(o.id); fxPintar();
    }, function (va, cancela) { if (!va || !o) { fxPintar(); return; } if (cancela) { fxVolver(o.antes); fxDibujar(); fxOcultar(); return; } fxListo(o.antes, o.id); });
  });
  $('libro').addEventListener('mousedown', function (e) { if (e.target.closest('.pag figure.foto')) e.preventDefault(); });
  $('libro').addEventListener('dragstart', function (e) { var t = e.target.nodeType === 1 ? e.target : e.target.parentElement; if (t && t.closest('figure.foto')) e.preventDefault(); });
  $('libro').addEventListener('click', function (e) { if (AUD.eligiendo) return; var f = e.target.closest('.pag figure.foto'); if (f) { e.preventDefault(); if (f !== fxFig) fxPoner(f); } });
  $('libro').addEventListener('dblclick', function (e) {
    var f = e.target.closest('.pag figure.foto img'); if (!f) return;
    var v = document.createElement('div'); v.className = 'ver-foto'; v.innerHTML = '<img alt="" src="' + f.src + '"><button>Cerrar</button>'; document.body.appendChild(v);
    v.addEventListener('click', function () { v.remove(); }); fxOcultar();
  });
  document.addEventListener('pointermove', function (e) { if (FXA) return; var t = e.target.closest ? e.target : null; if (!t || t.closest('.foto-q,.foto-marco')) return; var f = !LUG && !GIRO && !AUD.eligiendo && t.closest('#libro > .pag figure.foto') || null; if (f !== fxHov) { fxHov = f; fxPintar(); } });
  document.addEventListener('mousedown', function (e) { if (fxFig && !e.target.closest('.foto-marco,.foto-q,figure.foto')) fxOcultar(); });
  addEventListener('resize', function () { fxPintar(); }); $('libro').addEventListener('input', fxOcultar);
  document.addEventListener('keydown', function (e) {
    if (FXA) { if (e.key === 'Escape') { e.preventDefault(); e.stopImmediatePropagation(); FXA.cancelar(); } return; }
    if (!fxFig) return; if (e.key === 'Escape') { e.preventDefault(); e.stopImmediatePropagation(); fxOcultar(); } else if (e.key === 'Delete' || e.key === 'Backspace') { e.preventDefault(); e.stopImmediatePropagation(); quitarFoto(fxFig); }
  }, true);
  // Al unir dos párrafos con Retroceso o Supr, la foto que cuelga entre ellos no se borra: pasa a colgar del de arriba
  $('libro').addEventListener('beforeinput', function (e) {
    var tx = e.target.closest && e.target.closest('.pag .hj-txt'), s = getSelection(), at = /^delete\w*Backward$/.test(e.inputType), de = /^delete\w*Forward$/.test(e.inputType); if (!tx || !(at || de) || !s.isCollapsed || !s.rangeCount) return;
    var b = s.anchorNode; while (b && b.parentNode !== tx) b = b.parentNode; if (!b || b === tx) return; var r = document.createRange(); r.selectNodeContents(b); if (at) r.setEnd(s.anchorNode, s.anchorOffset); else r.setStart(s.anchorNode, s.anchorOffset); if (r.toString()) return;
    var fs = [], n = at ? b.previousSibling : b.nextSibling; while (n && n.nodeName === 'FIGURE') { if (at) fs.unshift(n); else fs.push(n); n = at ? n.previousSibling : n.nextSibling; } if (!fs.length) return;
    if (!n) { e.preventDefault(); return; } var arriba = at ? n : b; fs.forEach(function (f) { fijarFoto(f); var Y = f.offsetTop; tx.insertBefore(f, arriba); fS(f, '--y', 0); fS(f, '--y', Math.max(0, Y - f.offsetTop)); });
  });
  function quitarFoto(fig) {
    var pid = fig.closest('.hj').dataset.pid, hecho = false, o = fxPrender(fig), id = o.id; fxOcultar(); fxListo(o.antes);
    dictEl.innerHTML = 'Foto quitada <button type="button">Deshacer</button>'; dictEl.classList.add('ver');
    dictEl.querySelector('button').onclick = function () { var i = P.findIndex(function (p) { return p.id === pid; }); if (hecho || i < 0) return; hecho = true; dictEl.classList.remove('ver'); $('libro').querySelectorAll('.pag .hj').forEach(leerDOM); var a = fxCopia(); fxEnPagina(i, o.f, o.X, o.Y); fxListo(a, id); };
    clearTimeout(chip.t); chip.t = setTimeout(function () { dictEl.classList.remove('ver'); if (!hecho && id && !P.some(function (p) { return (p.html || '').indexOf('data-foto="' + id + '"') >= 0; })) { hecho = true; db().then(function (d) { d.transaction('fotos', 'readwrite').objectStore('fotos').delete(id); }); } }, 6000);
  }
  fxQ.addEventListener('mousedown', function (e) { e.preventDefault(); }); fxQ.addEventListener('click', function (e) { e.stopPropagation(); var f = fxHov || fxFig; if (f && f.isConnected) quitarFoto(f); });

