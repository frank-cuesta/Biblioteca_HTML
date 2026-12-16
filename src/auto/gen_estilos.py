import json
# id, nombre, fuente (css), google family, claro (paper, ink, accent), oscuro (paper, ink, accent)
E = [
 ('clasico','Clásico',"'Lora',Georgia,serif",None,('#faf8f4','#1f1d1a','#8a3b2e'),('#1b1916','#e9e3d9','#d4907f')),
 ('sepia','Sepia',"'Lora',Georgia,serif",None,('#f4ecd8','#3a2e21','#8a4b1e'),('#221b13','#eadcc4','#d9a066')),
 ('libro','Libro',"'Literata',Georgia,serif",'Literata:ital,wght@0,400;0,600;1,400',('#fcfbf8','#1e1e1e','#2f4b6e'),('#15181d','#e4e6ea','#8fb3e0')),
 ('moderno','Moderno',"'Inter',system-ui,'Segoe UI',sans-serif",'Inter:wght@400;500;600;700',('#ffffff','#1b1f24','#2f6f62'),('#121416','#e6e9ec','#6fc2ad')),
 ('salvia','Salvia',"'Lora',Georgia,serif",None,('#eef2ea','#222d22','#4f6b3a'),('#161c15','#dfe8d7','#a3c486')),
 ('facil','Lectura fácil',"'Atkinson Hyperlegible',Verdana,sans-serif",'Atkinson+Hyperlegible:ital,wght@0,400;0,700;1,400',('#fffdf6','#111111','#9a3412'),('#121212','#f4f4f0','#ffb37a')),
 ('pizarra','Pizarra',"'Source Serif 4',Georgia,serif",'Source+Serif+4:ital,wght@0,400;0,600;1,400',('#eef1f5','#1d2633','#34507a'),('#151b24','#dde4ee','#8fb0dd')),
 ('lavanda','Lavanda',"'Nunito',system-ui,sans-serif",'Nunito:ital,wght@0,400;0,600;0,700;1,400',('#f4f1fa','#2a2438','#6a4fa3'),('#1a1724','#e6e0f2','#b9a3ea')),
 ('terracota','Terracota',"'Newsreader',Georgia,serif",'Newsreader:ital,wght@0,400;0,600;1,400',('#f8efe8','#3a2620','#a8482f'),('#1f1512','#f0dfd6','#e59a7c')),
 ('arena','Arena',"'IBM Plex Serif',Georgia,serif",'IBM+Plex+Serif:ital,wght@0,400;0,600;1,400',('#f6f1e6','#2e2a22','#8a6d2f'),('#1d1a14','#ece5d4','#d6b46a')),
 ('oceano','Océano',"'Source Sans 3',system-ui,sans-serif",'Source+Sans+3:ital,wght@0,400;0,600;0,700;1,400',('#eef6f8','#12303a','#1f6f87'),('#0f1c21','#d9ecf1','#6cc3da')),
 ('musgo','Musgo',"'Merriweather',Georgia,serif",'Merriweather:ital,wght@0,400;0,700;1,400',('#f0f2ea','#22281c','#5b6b2f'),('#161a12','#e2e8d6','#b5c97a')),
]
def vars_(p,ink,ac,dark):
    return (f"--paper:{p};--ink:{ink};--accent:{ac};--ink-2:color-mix(in srgb,{ink} 80%,{p});--quiet:color-mix(in srgb,{ink} 55%,{p});"
            f"--rule:color-mix(in srgb,{ink} {'24' if dark else '17'}%,{p});--rule-soft:color-mix(in srgb,{ink} {'14' if dark else '9'}%,{p});"
            f"--accent-tint:color-mix(in srgb,{ac} {'20' if dark else '12'}%,{p});--panel:color-mix(in srgb,{ink} {'7' if dark else '5'}%,{p})" + (';color-scheme:dark' if dark else ''))
css = ['<style>', '/* ===== Estilos de lectura: 12 estilos, cada uno con su modo claro y su modo oscuro. Mismo margen y mismo tamaño de letra en todos ===== */']
css.append(""".est-btn{position:fixed;top:72px;right:14px;z-index:30;width:46px;height:46px;border-radius:50%;border:1px solid var(--rule);background:var(--paper);color:var(--ink);display:grid;place-items:center;cursor:pointer;box-shadow:0 2px 10px rgba(0,0,0,.06);transition:transform .15s,border-color .2s}
.est-btn:hover,.est-btn.on{border-color:var(--accent);color:var(--accent)}
.est-pop{position:fixed;top:126px;right:14px;z-index:31;width:372px;max-height:calc(100vh - 150px);overflow:auto;background:var(--paper);border:1px solid var(--rule);border-radius:18px;box-shadow:0 18px 50px rgba(0,0,0,.2);padding:14px}
.est-pop[hidden]{display:none}
.est-pop h4{margin:2px 4px 10px;font-size:12px;letter-spacing:.18em;text-transform:uppercase;color:var(--accent);font-weight:600;font-family:system-ui,sans-serif}
.est-g{display:grid;grid-template-columns:repeat(4,1fr);gap:8px}
.est-o{border:1.5px solid color-mix(in srgb,var(--sw-ink) 15%,var(--sw-bg));border-radius:14px;padding:10px 4px 8px;cursor:pointer;text-align:center;background:var(--sw-bg);color:var(--sw-ink);transition:transform .15s,box-shadow .2s}
.est-o:hover{transform:translateY(-2px)}.est-o.on{box-shadow:0 0 0 3px var(--accent)}
.est-o b{display:block;font-size:24px;line-height:1.1;font-weight:500}.est-o span{display:block;font-size:11.5px;margin-top:4px;font-family:system-ui,sans-serif;opacity:.85;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.est-o i{display:block;width:24px;height:4px;border-radius:4px;margin:6px auto 0;background:var(--sw-ac)}
.est-pop p{margin:10px 4px 0;font-size:12.5px;color:var(--quiet);font-family:system-ui,sans-serif}
html[data-estilo=facil] main p,html[data-estilo=facil] main li{text-align:left!important;hyphens:none!important;-webkit-hyphens:none!important}
@media print{.est-btn,.est-pop{display:none!important}}""")
for k,n,f,g,cl,os_ in E:
    if k == 'clasico': continue
    css.append(f"html[data-estilo={k}]{{{vars_(*cl,False)}}}")
    css.append(f"html[data-estilo={k}][data-mode=oscuro]{{{vars_(*os_,True)}}}")
    if 'Lora' not in f: css.append(f"html[data-estilo={k}] body{{font-family:{f}}}")
css.append('</style>')
fonts = {k:g for k,n,f,g,cl,os_ in E if g}
css.append("<script>try { var __e = localStorage.getItem('autodidacta-estilo'); if (__e && __e !== 'clasico') { document.documentElement.setAttribute('data-estilo', __e); var __f = " + json.dumps(fonts) + "[__e]; if (__f) document.write('<link rel=\"stylesheet\" href=\"https://fonts.googleapis.com/css2?family=' + __f + '&display=swap\">'); } } catch (e) {}</script>")
open('/tmp/auto/estilo.css','w').write('\n'.join(css)+'\n')
js = open('/tmp/auto/estilo.js').read()
import re
start = js.index('  var EST = ['); end = js.index('\n', js.index('  var FUENTE = '))
lista = [[k,n,f.replace("'",''),cl[0],cl[1],cl[2],os_[0],os_[1],os_[2]] for k,n,f,g,cl,os_ in E]
js = js[:start] + '  var EST = ' + json.dumps(lista, ensure_ascii=False) + ';\n  var FUENTE = ' + json.dumps(fonts) + ';' + js[end:]
js = js.replace("""pop.innerHTML = '<h4>Estilo de lectura</h4><div class="est-g">' + EST.map(function (e) { return '<button type="button" class="est-o' + (a === e[0] ? ' on' : '') + '" data-est="' + e[0] + '" style="--sw-bg:' + e[3] + ';--sw-ink:' + e[4] + ';--sw-ac:' + e[5] + ';font-family:' + e[2] + '"><b>Aa</b><span>' + e[1] + '</span><i></i></button>'; }).join('') + '</div><p>Se aplica a todos tus dossiers. El modo oscuro sigue funcionando con cualquier estilo.</p>';""",
"""var osc = document.documentElement.getAttribute('data-mode') === 'oscuro';
    pop.innerHTML = '<h4>Estilo de lectura · ' + (osc ? 'modo oscuro' : 'modo claro') + '</h4><div class="est-g">' + EST.map(function (e) { var bg = osc ? e[6] : e[3], ink = osc ? e[7] : e[4], ac = osc ? e[8] : e[5]; return '<button type="button" class="est-o' + (a === e[0] ? ' on' : '') + '" data-est="' + e[0] + '" title="' + e[1] + '" style="--sw-bg:' + bg + ';--sw-ink:' + ink + ';--sw-ac:' + ac + ';font-family:' + e[2] + '"><b>Aa</b><span>' + e[1] + '</span><i></i></button>'; }).join('') + '</div><p>Cada estilo tiene su versión clara y oscura: cambia con el botón de modo oscuro. Se aplica a todos tus dossiers.</p>';""")
js = js.replace("['libro', 'moderno', 'facil'].forEach(cargarFuente);","Object.keys(FUENTE).forEach(cargarFuente);")
# repintar el panel cuando cambie el modo
js = js.replace("  document.addEventListener('keydown', function (e) { if (e.key === 'Escape') pop.hidden = true; });","  document.addEventListener('keydown', function (e) { if (e.key === 'Escape') pop.hidden = true; });\n  new MutationObserver(function () { if (!pop.hidden) pintar(); }).observe(document.documentElement, { attributes: true, attributeFilter: ['data-mode'] });")
open('/tmp/auto/estilo.js','w').write(js)
print(js.count('var EST = '), 'FUENTE' in js, js.count('MutationObserver'))
