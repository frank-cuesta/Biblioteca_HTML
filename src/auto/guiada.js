// ===== Lectura guiada =====
// Atenúa todo menos lo que se está leyendo. El desplazamiento manda; ↓ y ↑ saltan exactamente al siguiente o al anterior.
var lgVoz = function () {};
(function () {
  var LS = 'autodidacta-lectura-guiada', LSV = 'autodidacta-lectura-guiada-vista';
  var main = document.querySelector('main.page') || document.querySelector('main'); if (!main) return;
  var on = false, U = [], cur = -1, fijo = false, base = 0, anim = 0, raf = 0, tipT = 0;
  var lento = window.matchMedia('(prefers-reduced-motion: reduce)');
  var CAB = /^H[1-6]$/, PARTE = /^(SECTION|ARTICLE|MAIN|HEADER)$/, ENTERO = /^(P|TABLE|FIGURE|PRE|BLOCKQUOTE|LI|SVG|IMG|DL)$/i;

  // ---- los bloques: un párrafo, una lista, una tabla o un diagrama; el título va con lo que sigue ----
  function rotulo(el) { return CAB.test(el.tagName) || el.matches('.eyebrow,.kicker,.qgroup,.tag') ; }
  function bloques() {
    var alto = innerHeight * .62, out = [];
    (function andar(p) {
      Array.prototype.forEach.call(p.children, function (el) {
        if (/^(SCRIPT|STYLE|TEMPLATE|HR|BR)$/.test(el.tagName) || el.closest('.nohl') || !el.offsetHeight) return;
        if (!el.textContent.trim() && !el.querySelector('svg,img,canvas') && !/^(svg|img)$/i.test(el.tagName)) return;
        var partir = PARTE.test(el.tagName) && !el.matches('.cover');
        if (!partir && !ENTERO.test(el.tagName) && !CAB.test(el.tagName) && !el.matches('.cover,.tablewrap,.scroll') && el.children.length > 1) {
          var preguntas = el.tagName === 'OL' && el.querySelector('textarea'), suelto = Array.prototype.some.call(el.childNodes, function (n) { return n.nodeType === 3 && n.data.trim(); });
          partir = preguntas || (!suelto && el.offsetHeight > alto && (/^(UL|OL)$/.test(el.tagName) || el.querySelector(':scope > p')) && !/grid|flex/.test(getComputedStyle(el).display)); // un cuadro con texto adentro se parte; una matriz o un esquema, no
        }
        // una tabla que no cabe en la pantalla se lee fila por fila
        var tb = !partir && (el.tagName === 'TABLE' ? el : el.matches('.tablewrap,.scroll') && el.querySelector('table'));
        if (tb && el.offsetHeight > innerHeight * .8 && !tb.querySelector('[rowspan]')) { if (tb.caption) out.push(tb.caption); Array.prototype.push.apply(out, tb.rows); return; }
        if (partir) andar(el); else out.push(el);
      });
    })(main);
    var gr = [], g = null;
    out.forEach(function (el, i) {
      if (!g) g = [];
      g.push(el);
      var sig = out[i + 1];
      if (sig && rotulo(el)) return;
      if (sig && el.tagName === 'P' && /^(UL|OL)$/.test(sig.tagName) && /:\s*$/.test(blockText(el)) && el.offsetHeight + sig.offsetHeight < alto) return;
      gr.push(g); g = null;
    });
    return gr;
  }
  function armar() {
    var ancla = cur >= 0 && U[cur] ? U[cur][U[cur].length - 1] : null;
    U.forEach(function (g) { g.forEach(function (el) { el.classList.remove('lg-u', 'lg-on'); }); });
    U = bloques(); cur = -1;
    U.forEach(function (g) { g.forEach(function (el) { el.classList.add('lg-u'); }); });
    var k = ancla ? de(ancla) : -1; if (k >= 0 && fijo) poner(k); else { fijo = false; mirar(); }
  }
  function de(n) { for (var i = 0; i < U.length; i++) for (var j = 0; j < U[i].length; j++) if (U[i][j] === n || U[i][j].contains(n) || n.contains(U[i][j])) return i; return -1; }
  function caja(i) { var g = U[i], a = g[0].getBoundingClientRect(), b = g[g.length - 1].getBoundingClientRect(); return { top: a.top, bottom: Math.max(a.bottom, b.bottom) }; }
  function poner(i) {
    if (i === cur || i < 0 || i >= U.length) return;
    if (U[cur]) U[cur].forEach(function (el) { el.classList.remove('lg-on'); });
    cur = i; U[i].forEach(function (el) { el.classList.add('lg-on'); });
  }

  // ---- la zona de lectura: un poco arriba del centro; en los extremos se corre para que lo primero y lo último también se enciendan ----
  function linea() {
    var H = innerHeight, m = document.documentElement.scrollHeight - H, y = scrollY, z = H * .38;
    if (m < H) return m > 0 ? H * Math.min(1, Math.max(0, y / m)) : z;
    if (y < z) return Math.max(y, 90);
    if (m - y < H - z) return H - Math.max(0, m - y);
    return z;
  }
  function quieto() {
    var s = getSelection(), a = document.activeElement;
    if (s && !s.isCollapsed && s.anchorNode && main.contains(s.anchorNode)) return true;
    return placing || pop.classList.contains('show') || (a && a !== document.body && main.contains(a) && (a.tagName === 'TEXTAREA' || a.isContentEditable));
  }
  function mirar() {
    raf = 0; if (!on || !U.length) return;
    if (quieto()) { base = scrollY; return; }
    if (fijo) {
      if (Date.now() < anim) { base = scrollY; return; }
      if (Math.abs(scrollY - base) < 48) return; // un toque suelto de la rueda no mueve la luz
      fijo = false;
    }
    var y = linea(), lo = 0, hi = U.length - 1;
    while (lo < hi) { var m = (lo + hi) >> 1; if (caja(m).bottom < y) lo = m + 1; else hi = m; }
    if (lo > 0 && caja(lo).top - y > y - caja(lo - 1).bottom) lo--;
    poner(lo);
  }
  function pedir() { if (on && !raf) raf = requestAnimationFrame(mirar); }
  function fijar() { fijo = true; base = scrollY; }
  function rodar(y) {
    y = Math.max(0, Math.min(y, document.documentElement.scrollHeight - innerHeight)); fijar();
    if (Math.abs(y - scrollY) < 2) return;
    anim = Date.now() + (lento.matches ? 80 : 900); scrollTo({ top: y, behavior: lento.matches ? 'auto' : 'smooth' });
  }
  function saltar(d) {
    if (cur < 0) mirar();
    if (tip.classList.contains('ver')) { clearTimeout(tipT); tipT = setTimeout(function () { tip.classList.remove('ver'); }, 1500); }
    var H = innerHeight, c = caja(cur);
    // lo que no cabe en la pantalla se termina de leer antes de pasar al siguiente
    if (fijo || (c.top < H && c.bottom > 0)) {
      if (d > 0 && c.bottom > H - 24 && c.top < H * .3) { rodar(scrollY + Math.min(H * .6, c.bottom - H + 90)); return; }
      if (d < 0 && c.top < 0) { rodar(scrollY + Math.max(-H * .6, c.top - 90)); return; }
    }
    var i = Math.max(0, Math.min(U.length - 1, cur + d)); if (i === cur) return;
    poner(i); c = caja(i); var h = c.bottom - c.top;
    rodar(scrollY + c.top - (h > H * .62 ? 76 : Math.max(76, H * .42 - h / 2)));
  }
  lgVoz = function (el) { if (!on || quieto()) return; var i = de(el); if (i >= 0) { poner(i); fijar(); anim = Date.now() + 900; } };

  // ---- botón, teclas y memoria ----
  var bt = document.createElement('button'); bt.type = 'button'; bt.id = 'lgBtn'; bt.className = 'mus'; bt.title = 'Lectura guiada'; bt.setAttribute('aria-label', 'Lectura guiada'); bt.setAttribute('aria-pressed', 'false');
  bt.innerHTML = '<svg viewBox="0 0 24 24" width="19" height="19" fill="none" stroke="currentColor" stroke-linecap="round" aria-hidden="true"><g stroke-width="1.7" opacity=".45"><path d="M5 4.5h14M5 19.5h14"/></g><path stroke-width="2.8" d="M5 9.8h14M5 14.4h9"/></svg>';
  var tr = document.querySelector('.topright'); if (tr) tr.insertBefore(bt, tr.firstChild);
  var tip = document.createElement('div'); tip.className = 'lg-tip hl-ui nohl'; tip.setAttribute('role', 'status'); document.body.appendChild(tip);
  function avisar() {
    var n = 0; try { n = +localStorage.getItem(LSV) || 0; if (n >= 3) return; localStorage.setItem(LSV, n + 1); } catch (e) {}
    tip.innerHTML = '<span class="tec">Baja como siempre, o pasa de párrafo con <kbd>↓</kbd> y <kbd>↑</kbd>. Sales con <kbd>Esc</kbd></span><span class="tac">Baja como siempre. Toca un párrafo para iluminarlo.</span>';
    tip.classList.add('ver'); clearTimeout(tipT); tipT = setTimeout(function () { tip.classList.remove('ver'); }, 7000);
  }
  function modo(si, sinGuardar) {
    on = si; bt.classList.toggle('on', si); bt.setAttribute('aria-pressed', si ? 'true' : 'false'); bt.title = si ? 'Salir de la lectura guiada (Esc)' : 'Lectura guiada';
    fijo = false; if (si) armar(); else tip.classList.remove('ver');
    document.body.classList.toggle('lg', si);
    if (!sinGuardar) { try { if (si) localStorage.setItem(LS, '1'); else localStorage.removeItem(LS); } catch (e) {} if (si) avisar(); }
  }
  bt.addEventListener('click', function () { bt.blur(); modo(!on); });
  addEventListener('scroll', pedir, { passive: true });
  ['wheel', 'touchmove'].forEach(function (n) { addEventListener(n, function () { if (Date.now() < anim) { anim = 0; base = scrollY; } }, { passive: true }); });
  var rz = 0, an = 0; new ResizeObserver(function () { var w = main.clientWidth + 'x' + innerHeight; if (!on || w === an) return; an = w; clearTimeout(rz); rz = setTimeout(function () { if (on) armar(); }, 160); }).observe(main);
  addEventListener('resize', function () { if (!on) return; clearTimeout(rz); rz = setTimeout(function () { if (on) armar(); }, 160); });
  // un clic en algo tenue lo enciende, sin mover la página
  document.addEventListener('click', function (e) { if (!on || placing || !main.contains(e.target) || e.target.closest('.nohl,a,button') || String(getSelection())) return; var i = de(e.target); if (i >= 0 && !U[i].some(function (x) { return x.contains(e.target); })) return; if (i >= 0) { poner(i); fijar(); } });
  main.addEventListener('focusin', function (e) { if (!on || e.target.tagName !== 'TEXTAREA') return; var i = de(e.target); if (i >= 0) { poner(i); fijar(); } });
  function algoAbierto() {
    return placing || AQ.picking || !auMenu.hidden || pop.classList.contains('show') || bar.classList.contains('show') || $('drawer').classList.contains('open') || !$('bmPanel').hidden ||
      !!document.querySelector('.pm-ov.open,.pm-sum.open,#pmSum.open,#pmOv.open,.cl-ov,.est-pop:not([hidden]),.cita.on');
  }
  addEventListener('keydown', function (e) {
    if (!on || e.ctrlKey || e.metaKey || e.altKey || e.shiftKey) return;
    var t = e.target; if (t && t.closest && t.closest('textarea,input,select,[contenteditable=true]')) return;
    if (e.key === 'Escape') { if (!algoAbierto()) modo(false); return; }
    if (e.key !== 'ArrowDown' && e.key !== 'ArrowUp') return;
    if (document.body.classList.contains('pm-open') || document.querySelector('.cl-ov') || (t && t.closest && t.closest('.drawer,.est-pop,.au-pop'))) return;
    e.preventDefault(); if (e.repeat && Date.now() < anim - 720) return;
    var s = getSelection(); if (s && !s.isCollapsed) { s.removeAllRanges(); hideBar(); }
    AQ.userScroll = Date.now(); saltar(e.key === 'ArrowDown' ? 1 : -1);
  }, true);
  var prev = false; try { prev = localStorage.getItem(LS) === '1'; } catch (e) {}
  if (prev) setTimeout(function () { modo(true, true); }, 0);
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(pedir);
  window.__lecturaGuiada = { poner: modo, avisar: function () { try { localStorage.removeItem(LSV); } catch (e) {} avisar(); }, estado: function () { return { on: on, n: U.length, cur: cur, fijo: fijo, texto: U[cur] ? U[cur].map(function (x) { return x.textContent.trim().slice(0, 50); }) : null }; } };
})();
