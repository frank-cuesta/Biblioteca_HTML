// ===== Citas APA (Autor, año): se reconocen solas y, al tocarlas, muestran su referencia. De ahí se va a la bibliografía y se vuelve =====
(function () {
  var RP = Array.prototype.slice.call(document.querySelectorAll('#refs p, #refs li')).filter(function (p) { return !p.querySelector('p,li') && /(?:1[5-9]|20)\d\d/.test(p.textContent); }); if (!RP.length) return;
  function nz(s) { return s.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/[’]/g, "'"); }
  function pals(s) { return nz(s).replace(/\bet al\b\.?/g, ' ').split(/[^a-z0-9ñ'-]+/).filter(function (w) { return w && !/^(y|e|and)$/.test(w); }); }
  // cada referencia: apellido del primer autor, todas las palabras de sus autores y sus años
  var REFS = RP.map(function (p) {
    var t = p.textContent.trim(), m = t.match(/\(([^)]*?(?:1[5-9]|20)\d\d[^)]*)\)/), au = m ? t.slice(0, m.index) : t.slice(0, 70);
    var corp = !/,/.test(au); return { p: p, pri: pals(corp ? au : au.split(',')[0]), au: pals(au), y: ((m ? m[1] : t).match(/(?:1[5-9]|20)\d\d[a-z]?/g) || []), usos: [] };
  });
  function buscar(aut, anios) {
    var W = pals(aut);
    for (var k = 0; k < W.length; k++) { // «Según Turner (1969)»: se van soltando las palabras que no son del autor
      var w = W.slice(k), L = REFS.filter(function (r) { return r.pri.indexOf(w[0]) >= 0 && r.au.indexOf(w[w.length - 1]) >= 0; });
      for (var j = anios.length - 1; j >= 0; j--) { var a = anios[j], e = L.filter(function (r) { return r.y.indexOf(a) >= 0; })[0] || L.filter(function (r) { return r.y.some(function (z) { return z.slice(0, 4) === a.slice(0, 4) && (z.length === 4 || a.length === 4); }); })[0]; if (e) return e; }
    }
    return null;
  }
  var Y = '(?:1[5-9]|20)\\d\\d[a-z]?(?:\\/\\d{4})?', AP = "(?:(?:van|von|de|del|der|den|la|di|da|le|ten) ){0,3}[A-ZÁÉÍÓÚÑÖÜ][\\wÁÉÍÓÚÑáéíóúñöüçèà'’-]+";
  var RE = new RegExp('(' + AP + '(?:(?:,? (?:y|e|&|and) |, | )' + AP + ')*(?: et al\\.)?)(,? \\(|, )(' + Y + ')(?![\\d\\w])', 'g'), MAS = new RegExp('^(, | y | e )(' + Y + ')(?![\\d\\w])');
  var T = [], w = document.createTreeWalker(document.querySelector('main') || document.body, NodeFilter.SHOW_TEXT); while (w.nextNode()) { var e0 = w.currentNode.parentElement; if (!e0.closest('#refs,.nohl,.toc,svg,h1,h2,h3,h4,script,style,a,button')) T.push(w.currentNode); }
  T.forEach(function (n) {
    var m, L = [], d = n.data; RE.lastIndex = 0;
    while ((m = RE.exec(d))) {
      var r = buscar(m[1], m[3].split('/')), fin = m.index + m[0].length, narr = /\($/.test(m[2]);
      if (r) {
        // empieza en el apellido, no en las palabras anteriores («Según», «Posteriormente»)
        var ini = m.index, W = m[1].split(/(?<=[ ,]) */), off = 0; for (var i = 0; i < W.length; i++) { if (r.pri.indexOf(pals(W[i])[0]) >= 0) { ini += m[1].indexOf(W[i], off); break; } off += W[i].length; }
        // entre paréntesis, la cita va desde el principio («Department of the Army, 1986»), sin «ver», «véase» o «p. ej.,»
        if (!narr) { var pre = d.slice(Math.max(0, m.index - 110), ini), z = Math.max(pre.lastIndexOf('('), pre.lastIndexOf(';')); if (z >= 0 && pre.indexOf(')', z) < 0 && !/\d/.test(pre.slice(z))) { var t0 = pre.slice(z + 1), qt = t0.match(/^\s*(?:(?:ver|véase|vea|p\. ej\.|por ejemplo|citado en|citada en|cf\.|como en|según|en)[,:]? )*/i)[0].length; if (/^[A-ZÁÉÍÓÚÑ]/.test(t0.slice(qt)) || qt === t0.length) ini -= t0.length - qt; } }
        L.push([ini, fin + (narr && d[fin] === ')' ? 1 : 0), r]);
      }
      // «(1989, 1990)»: los demás años del mismo autor
      var c = fin, x; while ((x = MAS.exec(d.slice(c)))) { var r2 = buscar(m[1], x[2].split('/')); if (r2) L.push([c + x[1].length, c + x[0].length, r2]); c += x[0].length; } RE.lastIndex = Math.max(RE.lastIndex, c);
    }
    for (var q = L.length - 1; q >= 0; q--) { var g = document.createRange(), s = document.createElement('span'); g.setStart(n, L[q][0]); g.setEnd(n, L[q][1]); s.className = 'cita'; s.setAttribute('role', 'button'); s.tabIndex = 0; s.setAttribute('aria-label', g.toString().replace(/[()]/g, '') + ': ver la referencia'); s._r = L[q][2]; s.appendChild(g.extractContents()); g.insertNode(s); }
  });
  document.querySelectorAll('main .cita').forEach(function (c) { c._r.usos.push(c); });
  // en la bibliografía, cada referencia lleva a los lugares donde se citó
  REFS.forEach(function (r) {
    if (!r.usos.length) return; var u = document.createElement('span'); u.className = 'cita-u hl-ui nohl';
    r.usos.forEach(function (c, i) { var b = document.createElement('button'); b.type = 'button'; b.textContent = '↩ ' + (i + 1); b.title = r.usos.length === 1 ? 'Ver dónde se cita' : 'Ver la cita ' + (i + 1) + ' de ' + r.usos.length; b.setAttribute('aria-label', b.title); b.addEventListener('click', function () { ir(c); }); u.appendChild(b); }); r.p.appendChild(u);
  });
  var tar = document.createElement('div'), vol = document.createElement('div'), act = null, ret = null, quita = 0;
  tar.className = 'cita-c hl-ui nohl'; tar.setAttribute('role', 'dialog'); tar.setAttribute('aria-label', 'Referencia'); vol.className = 'cita-v hl-ui nohl'; vol.innerHTML = '<button type="button" class="v"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M9 14L4 9l5-5"/><path d="M4 9h10.5a5.5 5.5 0 0 1 0 11H11"/></svg>Volver a donde leía</button><button type="button" class="x" title="Quedarme aquí" aria-label="Quedarme aquí y quitar este botón"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18"/></svg></button>'; document.body.appendChild(tar); document.body.appendChild(vol);
  function cerrar(foco) { if (!act) return; act.classList.remove('on'); if (foco) act.focus({ preventScroll: true }); act = null; tar.classList.remove('ver'); }
  function abrir(c) {
    if (act === c) { cerrar(); return; } cerrar(); act = c; c.classList.add('on'); var r = c._r, k = r.p.cloneNode(true); k.querySelectorAll('.cita-u').forEach(function (x) { x.remove(); }); k.querySelectorAll('mark').forEach(function (x) { x.replaceWith.apply(x, Array.prototype.slice.call(x.childNodes)); }); k.normalize();
    // las direcciones escritas como texto se vuelven enlaces
    var tw = document.createTreeWalker(k, NodeFilter.SHOW_TEXT), N = [], n; while ((n = tw.nextNode())) if (!n.parentElement.closest('a')) N.push(n);
    N.forEach(function (t) { var m = t.data.match(/https?:\/\/[^\s<>]+/); if (!m) return; var url = m[0].replace(/[.,;)]+$/, ''), b = t.splitText(m.index); b.splitText(url.length); var a = document.createElement('a'); a.href = url; a.textContent = url; b.replaceWith(a); });
    k.querySelectorAll('a').forEach(function (a) { a.target = '_blank'; a.rel = 'noopener'; });
    tar.innerHTML = '<small>Referencia</small><div class="tx"></div><div class="ac"><button type="button">Ver en la bibliografía ↓</button><span>' + (r.usos.length === 1 ? 'Citada 1 vez' : 'Citada ' + r.usos.length + ' veces') + '</span></div>';
    var tx = tar.querySelector('.tx'); while (k.firstChild) tx.appendChild(k.firstChild);
    tar.querySelector('.ac button').addEventListener('click', function () { cerrar(); ir(r.p, c, true); });
    tar.classList.add('ver');
    var R = c.getClientRects(), q = R[R.length - 1], dr = $('drawer'), ancho = document.documentElement.clientWidth - (dr && dr.classList.contains('open') && innerWidth > 760 ? dr.offsetWidth : 0), y = q.bottom + 9;
    if (y + tar.offsetHeight > innerHeight - 10 && R[0].top - tar.offsetHeight - 9 > 6) y = R[0].top - tar.offsetHeight - 9;
    tar.style.left = Math.max(12, Math.min(q.left - 20, ancho - tar.offsetWidth - 12)) + scrollX + 'px'; tar.style.top = y + scrollY + 'px';
  }
  function saltar(el, alto) { var h = document.documentElement, b = h.style.scrollBehavior; h.style.scrollBehavior = 'auto'; scrollTo(0, el.getBoundingClientRect().top + scrollY - innerHeight * alto); h.style.scrollBehavior = b; }
  function destello(el, fija) { document.querySelectorAll('.lle').forEach(function (x) { x.classList.remove('lle', 'fija'); }); void el.offsetWidth; el.classList.add('lle'); if (fija) el.classList.add('fija'); clearTimeout(quita); if (!fija) quita = setTimeout(function () { el.classList.remove('lle'); }, 2700); }
  // Ir a un lugar. Solo al salir de la lectura se recuerda el punto; desde la bibliografía se puede saltar a otra cita sin perderlo
  function ir(a, de, fija) {
    if (innerWidth < 760) $('drawer').classList.remove('open');
    if (de) { ret = { el: de, alto: Math.max(.06, Math.min(.85, de.getBoundingClientRect().top / innerHeight)) }; vol.classList.add('ver'); }
    saltar(a, .36); destello(a, fija);
  }
  function olvidar() { ret = null; vol.classList.remove('ver'); document.querySelectorAll('.lle.fija').forEach(function (x) { x.classList.remove('lle', 'fija'); }); }
  vol.addEventListener('click', function (e) { var o = ret; if (e.target.closest('.x')) { olvidar(); return; } if (!o || !e.target.closest('.v')) return; olvidar(); saltar(o.el, o.alto); destello(o.el); });
  // si la persona vuelve sola hasta donde estaba, el botón ya no hace falta
  // al copiar, la cita va como texto normal: sin subrayado ni fondo
  document.addEventListener('copy', function () { document.documentElement.classList.add('copiando'); setTimeout(function () { document.documentElement.classList.remove('copiando'); }, 0); }, true);
  var esp = 0; addEventListener('scroll', function () { if (!ret || esp) return; esp = setTimeout(function () { esp = 0; if (!ret) return; var r = ret.el.getBoundingClientRect(); if (r.top > 0 && r.bottom < innerHeight) olvidar(); }, 250); }, { passive: true });
  document.addEventListener('click', function (e) {
    if (act && !e.target.closest('.cita-c,.cita')) cerrar();
    var c = e.target.closest('.cita'); if (!c || placing || AQ.picking || getSelection().toString()) return;
    // un resaltado que solo cubre la cita sigue abriendo su comentario
    var m = e.target.closest('mark.hl'); if (m && Array.prototype.every.call(marks(m.getAttribute('data-hid')), function (x) { return x.closest('.cita') === c; })) return;
    e.preventDefault(); e.stopPropagation(); closePop(); abrir(c);
  }, true);
  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape' && act) { e.preventDefault(); e.stopImmediatePropagation(); cerrar(true); return; }
    if ((e.key === 'Enter' || e.key === ' ') && e.target.classList && e.target.classList.contains('cita')) { e.preventDefault(); abrir(e.target); if (act) tar.querySelector('.ac button').focus({ preventScroll: true }); }
  }, true);
})();
