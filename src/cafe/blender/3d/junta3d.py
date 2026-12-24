import json,os,re
D='/home/claude/biblioteca_html/src/cafe/'
exec(open('parte.py').read().replace('print(','(lambda *a:0)('))
v=open('vista3d.js').read(); c=open('cola.js').read(); h=open('cab.js').read()
fs=sorted(f for f in os.listdir('/home/claude/biblioteca_html/llaveros') if f.endswith('.webp')); sel=[31,32,16,30,65,2,67,57,38,70,11,69,54,40,5]
mu=[fs[sel[r*5+q]][:-5] for r in range(3) for q in range(5) if (r,q) not in((2,0),(1,4))]
v=v.replace("/*__MUESTRA__*/[]",json.dumps(mu,ensure_ascii=False)).replace("/*__MORRAL__*/''",json.dumps(fs[38][:-5],ensure_ascii=False)).replace("y: -.95, th: Math.PI","y: -.5, th: Math.PI")
def r(a,b):
    global c
    assert c.count(a)==1,(c.count(a),a); c=c.replace(a,b)
r("  /*PUNTERO*/\n",open('puntero.js').read())
r("  function usar(id) {\n","""  function libros() {
    var L = []; ls('autodidacta-indice-v1', []).forEach(function (d) { if (d && d.dossier) { var s = ls(d.key, null); L.push({ d: d, u: s && +new Date(s.updated || 0) || 0 }); } }); L.sort(function (a, b) { return b.u - a.u; });
    hoja('<h2>Tus dossiers</h2>' + (L.length ? '<p>Los últimos que has leído van primero.</p>' + L.slice(0, 7).map(function (o) { var b = document.createElement('b'); b.textContent = (o.d.title || 'Dossier').replace(/^Dossier [IVX\\d]+\\s*·\\s*/, ''); return '<button class="pst" data-l="' + encodeURIComponent(o.d.path) + '"><i></i><span>' + b.outerHTML + '</span></button>'; }).join('') : '<p>Todavía no tienes dossiers propios. Cuando armes el primero, aparecerá en este estante.</p>'));
  }
  function usar(id) {
    hojaK = id;
""")
r("var b = e.target.closest('.pst'); if (b) {","var b = e.target.closest('.pst'); if (b && b.dataset.l) { modo = 'salir'; llover(false); try { window.parent.location.hash = '#/dossier/' + b.dataset.l; } catch (x) {} return; } if (b) {")
s=(h+v+c).replace("// ===== Cafetería (prueba en 2D): el lugar es una imagen de la maqueta 3D; el personaje camina encima con la misma perspectiva =====","// ===== Cafetería en 3D: el cuarto se recorre de verdad; la luz viene calculada desde Blender (ver src/cafe/blender/) =====").replace(", DAT = /*__DATOS__*/{}","").replace("var W = 1920, H = 1080, modo","var W = 1920, H = 1080, modo")
open(D+'motor3d.js','w').write(s)
p=open(D+'cafeteria2d.html').read()
i=p.index('<div id="mundo">'); j=p.index('<div id="soplo">'); p=p[:i]+'<canvas id="lienzo" aria-label="Una cafetería con barra, tocadiscos, un librero, un gato dormido y llaveros en la pared"></canvas><div id="borde"></div>\n'+p[j:]
i=p.index('#gato{'); j=p.index('#soplo{'); p=p[:i]+"#lienzo{position:fixed;inset:0;width:100%;height:100%;display:block;cursor:grab;touch-action:none}body.gira #lienzo{cursor:grabbing}#borde{position:fixed;inset:0;pointer-events:none;background:radial-gradient(115% 105% at 50% 48%,transparent 58%,rgba(16,6,3,.5))}\n"+p[j:]
p=p.replace('#mundo,#cerca,#calle{','#calle{').replace('#mundo img,#mundo canvas,#cerca img,#calle img{','#calle img{'); p=re.sub(r"#cerca\{opacity.*\n","",p); p=p.replace('#gato,.luz{animation:none}','')
p=p.replace('<kbd>D</kbd> para caminar</div>','<kbd>D</kbd> para caminar · arrastra para mirar</div>').replace('<script>/*__MOTOR__*/</script>','<script src="cafe/tres.js"></script>\n<script>/*__MOTOR__*/</script>')
open(D+'cafeteria.html','w').write(p); print('cerca' in p, p.count('mundo'), len(s))
