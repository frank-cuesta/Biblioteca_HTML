s=open('/home/claude/biblioteca_html/src/cafe/motor2d.js').read()
a=s.index("  // ---- Sonido:"); cab=s[:s.index("  // ---- Cámara: la misma")]
b=s[a:]
def r(x,y):
    global b
    assert b.count(x)==1,(b.count(x),x[:80]); b=b.replace(x,y)
r(" $('mundo').style.filter = QUIETO ? '' : 'blur(3px)';","")
r("$('mundo').style.transition = 'filter 1s'; $('mundo').style.filter = 'blur(0)'; ","")
r("$('mundo').style.filter = ''; ","")
r("function cara(e) { document.querySelectorAll('#cerca .ex').forEach(function (x) { x.classList.toggle('ver', x.dataset.e === e); }); }","function cara(e) { gesto = e; }")
i=b.index("  var zc = 0; function zoomCerca"); j=b.index("\n",i); b=b[:i]+b[j+1:]
r("P.f = 8; P.th = Math.PI; $('cerca').classList.add('ver'); ","P.th = Math.PI; ")
r("parpadear(); zoomCerca(performance.now()); ","parpadear(); ")
r("zc++; clearInterval(tEsc)","clearInterval(tEsc)"); r("$('cerca').classList.remove('ver'); ","")
r("function quedarse() { modo = 'quieto'; deriva = 0;","function quedarse(a) { asiento = ASI[a || 'ventana']; modo = 'quieto'; deriva = 0;")
r("if (id === 'sillon') quedarse();","if (id === 'sillon') quedarse('ventana'); if (id === 'sillon2') quedarse('entrada'); if (id === 'libros') libros();")
r("function suelta() { if (modo === 'quieto')","function suelta() { if (modo === 'quieto')")
k=b.index("  $('mundo').addEventListener('pointerdown'"); l=b.index("\n",k); print(b[k:l][:1500]); b=b[:k]+"  /*PUNTERO*/\n"+b[l+1:]
k=b.index("  window.__cafe ="); b=b[:k]+"  window.__cafe = { P: P, cam: cam, ir: function (x, y) { P.x = x; P.y = y; }, usar: usar, modo: function () { return modo; }, libre: libre, e3: function () { return E3; } };\n  pintaMus();\n})();\n"
r("tec[d] = 1; e.preventDefault(); }","tec[d] = 1; e.preventDefault(); } else if (k === 'Shift') tec.corre = 1;")
r("(k === 'e' || k === 'Enter') && cerca && !e.repeat","(k === 'e' || k === 'Enter') && cerca && !e.repeat")
open('/tmp/caf/cab.js','w').write(cab); open('/tmp/caf/cola.js','w').write(b); print(b[-2600:])
