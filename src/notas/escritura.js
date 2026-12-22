  // ---- Escribir con forma: compartido por el cuaderno (notas.html) y el panel del dossier (panel.js) ----
  var LETRAS = [['imprenta', 'Imprenta'], ['cuaderno', 'Cuaderno'], ['clara', 'Clara'], ['marcador', 'Marcador'], ['plano', 'Plano'], ['diario', 'Diario'], ['carta', 'Carta'], ['maquina', 'Máquina']], LETK = 'autodidacta-letras-v1';
  function letraOk(l) { return LETRAS.some(function (x) { return x[0] === l; }) ? l : ''; }
  // la letra de una página: la suya, la de su cuaderno o Imprenta
  function letraCuaderno(id) { try { return letraOk((JSON.parse(localStorage.getItem(LETK) || '{}') || {})[id || 'ideas']) || 'imprenta'; } catch (e) { return 'imprenta'; } }
  function letraDe(p) { return letraOk(p && p.letra) || letraCuaderno(p && p.cuaderno); }
  function letrasListas() { return document.fonts ? Promise.all(["17px Caveat", "700 17px Caveat", "17px 'Patrick Hand'", "17px Kalam", "700 17px Kalam", "17px 'Architects Daughter'", "17px 'Shadows Into Light'", "17px 'La Belle Aurore'", "17px 'Special Elite'", "17px Lora"].map(function (f) { return document.fonts.load(f).catch(function () {}); })) : Promise.resolve(); }
  // Título, subtítulo, normal o destacada, sin mover el cursor (Chrome cambia el nodo de texto y lo corre una letra; tampoco sabe salir de un blockquote)
  function darForma(raiz, tag) {
    var s = getSelection(); if (!s.rangeCount) return; var r = s.getRangeAt(0), fijo = r.collapsed, q = r.startContainer;
    var c = document.createRange(); c.selectNodeContents(r.endContainer); c.setEnd(r.endContainer, r.endOffset); var pos = c.toString().length;
    while (q && q !== raiz && q.nodeName !== 'BLOCKQUOTE') q = q.parentNode;
    if (q && q !== raiz) {
      var k = [r.startContainer, r.startOffset, r.endContainer, r.endOffset], n = document.createElement(tag); while (q.firstChild) n.appendChild(q.firstChild); q.replaceWith(n);
      r = document.createRange(); r.setStart(k[0] === q ? n : k[0], k[1]); r.setEnd(k[2] === q ? n : k[2], k[3]); s.removeAllRanges(); s.addRange(r); return;
    }
    document.execCommand('formatBlock', false, tag); var t = s.anchorNode;
    if (fijo && t && t.nodeType === 3 && s.anchorOffset !== pos && pos <= t.length) s.collapse(t, pos);
  }
  function listaEn(n, raiz) { while (n && n !== raiz) { if (/^(UL|OL)$/.test(n.nodeName)) return n; n = n.parentNode; } return null; }
  function ponerLista(raiz, tipo) {
    var s = getSelection(); if (!s.rangeCount || !raiz.contains(s.anchorNode)) return; var l = listaEn(s.anchorNode, raiz), es = l && (l.nodeName === 'OL' ? 'num' : l.classList.contains('chk') ? 'chk' : 'pun');
    if (l && l.nodeName === 'UL' && tipo !== 'num' && es !== tipo) { l.classList.toggle('chk', tipo === 'chk'); if (tipo !== 'chk') l.querySelectorAll('li').forEach(function (x) { x.classList.remove('si'); }); return; }
    if (l && l.nodeName === 'UL') { l.classList.remove('chk'); l.querySelectorAll('li').forEach(function (x) { x.classList.remove('si'); }); }
    document.execCommand(tipo === 'num' ? 'insertOrderedList' : 'insertUnorderedList');
    if (tipo === 'chk' && es !== 'chk') { l = listaEn(getSelection().anchorNode, raiz); if (l && l.nodeName === 'UL') l.classList.add('chk'); }
    // la lista queda suelta en la página, no metida en un div (así se numera seguida al pasar de página)
    l = listaEn(getSelection().anchorNode, raiz); while (l && l.parentNode !== raiz && l.parentNode.nodeName === 'DIV') { var w = l.parentNode, g = getSelection().getRangeAt(0), k = [g.startContainer, g.startOffset]; w.replaceWith.apply(w, Array.prototype.slice.call(w.childNodes)); if (k[0].isConnected) getSelection().collapse(k[0], k[1]); }
    raiz.querySelectorAll('ul[class=""],li[class=""]').forEach(function (x) { x.removeAttribute('class'); });
  }
  function bloqueDe(n, raiz) { while (n && n !== raiz && !/^(DIV|P|H2|H3|LI|BLOCKQUOTE)$/.test(n.nodeName)) { if (n.parentNode === raiz) return n; n = n.parentNode; } return n === raiz ? null : n; }
  // «- », «1. » y «[ ] » al empezar un renglón se vuelven lista
  function autoLista(e, raiz) {
    if (e.inputType !== 'insertText' || !/^\s$/.test(e.data || '')) return false; var s = getSelection(); if (!s.rangeCount || !s.isCollapsed) return false;
    var n = s.anchorNode, b = bloqueDe(n, raiz); if (!b || listaEn(n, raiz) || /^(H2|H3|BLOCKQUOTE)$/.test(b.nodeName)) return false;
    var r = document.createRange(); r.setStart(b, 0); r.setEnd(s.anchorNode, s.anchorOffset); var t = r.toString().replace(/\u00a0/g, ' '), tipo = /^[-*•] $/.test(t) ? 'pun' : /^1[.)] $/.test(t) ? 'num' : /^\[ ?\] $/.test(t) ? 'chk' : ''; if (!tipo) return false;
    s.removeAllRanges(); s.addRange(r); document.execCommand('delete'); ponerLista(raiz, tipo); return true;
  }
  // Casillas y renglones nuevos: la casilla nueva nace sin marcar; Enter en una frase destacada o título sigue en texto normal
  function alEscribir(e, raiz) {
    if (e.inputType !== 'insertParagraph') return autoLista(e, raiz);
    var n = getSelection().anchorNode, li = n; while (li && li !== raiz && li.nodeName !== 'LI') li = li.parentNode; if (li && li !== raiz && li.classList.contains('si')) li.classList.remove('si');
    var b = n; while (b && b !== raiz && !/^(H2|H3|BLOCKQUOTE)$/.test(b.nodeName)) b = b.parentNode; if (b && b !== raiz && !b.textContent.trim()) darForma(raiz, 'div');
    return false;
  }
  function tocarCasilla(e, raiz) { var li = e.target.closest && e.target.closest('ul.chk>li'); if (!li || !raiz.contains(li)) return false; var r = li.getBoundingClientRect(), k = r.width / li.offsetWidth || 1; if (e.clientX > r.left || e.clientX < r.left - 32 * k) return false; li.classList.toggle('si'); if (!li.className) li.removeAttribute('class'); return true; }
  // al pasar a texto, las listas conservan su marca
  function marcarListas(d) { d.querySelectorAll('li').forEach(function (li) { var l = li.parentNode, i = Array.prototype.indexOf.call(l.children, li); li.insertBefore(document.createTextNode(l.nodeName === 'OL' ? (+l.getAttribute('start') || 1) + i + '. ' : l.classList.contains('chk') ? (li.classList.contains('si') ? '[x] ' : '[ ] ') : '- '), li.firstChild); }); }
