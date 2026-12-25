import os, sys
S = os.path.dirname(os.path.abspath(__file__))
# por defecto escribe el index.html del repositorio; se puede pasar otra ruta como argumento
SALIDA = sys.argv[1] if len(sys.argv) > 1 else os.path.join(os.path.dirname(S), 'index.html')
import base64, re, html as H
SRC = S + '/biblioteca/biblioteca.html'
OUT = SALIDA
h = open(SRC).read()

def rep(a, b, n=1):
    global h
    c = h.count(a)
    assert c == n, (c, a[:90])
    h = h.replace(a, b)


# el número del volumen se puede escribir también en la biblioteca y su pomodoro
rep("  r.addEventListener('input', function () { set(+r.value); });", open(S + '/auto/volnum_js.txt').read())
rep(".musvol .mv-n{flex:none;width:2.2ch;text-align:right;font-size:11px;font-variant-numeric:tabular-nums;opacity:.7}", open(S + '/auto/volnum_css.txt').read())

# --- plantilla del dossier (con claves propias para no mezclarse con la biblioteca personal) ---
t = open(S + '/auto/plantilla_base.html').read()
A = 'load(); fillAnswers(); renderList(); renderPen(); bmRender(); nbCargar(); nbVolver();'
assert t.count(A) == 1
t = t.replace(A, A + '\n' + open(S + '/auto/cierre.js').read() + '\n// ===== Colección de llaveros (la biblioteca la deja disponible al abrir el dossier) =====\ntry { if (window.Coleccion) window.Coleccion.enDossier({ key: KEY }); } catch (e) {}\n', 1)
t = t.replace('</head>', open(S + '/auto/cierre.css').read() + '</head>', 1)
t = t.replace('</head>', open(S + '/auto/estilo.css').read() + '</head>', 1)
assert t.count('/*__CITAS__*/') == 1; t = t.replace('/*__CITAS__*/', open(S + '/auto/citas.js').read()); t = t.replace('</head>', open(S + '/auto/citas.css').read() + '</head>', 1)
assert t.count('/*__HABLA__*/') == 1; t = t.replace('/*__HABLA__*/', open(S + '/auto/habla.js').read())
assert t.count('/*__GUIADA__*/') == 1; t = t.replace('/*__GUIADA__*/', open(S + '/auto/guiada.js').read()); t = t.replace('</head>', open(S + '/auto/guiada.css').read() + '</head>', 1)
assert t.count('/*__PANEL__*/') == 1; t = t.replace('/*__PANEL__*/', open(S + '/auto/panel.js').read().replace('/*__ESCRITURA__*/', open(S + '/notas/escritura.js').read() + open(S + '/notas/historia.js').read())); t = t.replace('</head>', '<link rel="stylesheet" href="letras/letras.css">\n' + open(S + '/auto/panel.css').read() + '</head>', 1)
t = t.replace('</head>', open(S + '/auto/descanso.css').read() + '</head>', 1)
t = t.replace('/*__DESCANSO__*/', open(S + '/auto/descanso.js').read() + '\n' + open(S + '/auto/cartas.js').read(), 1)
t = t.replace('</head>', open(S + '/auto/cartas.css').read() + '</head>', 1)
i_ = t.rindex('</body>'); t = t[:i_] + open(S + '/auto/estilo.js').read() + t[i_:]
i_ = t.rindex('</body>'); t = t[:i_] + open(S + '/auto/pistas.js').read() + t[i_:]
t = t.replace("'biblioteca-ajustes-v1'", "'autodidacta-ajustes-v1'").replace("'biblioteca-url'", "'autodidacta-url'").replace("'pomodoro-ajustes-v1'", "'autodidacta-pomodoro-v1'")
t = t.replace('Abre la biblioteca una vez para enlazarla con este bot', 'Abre la biblioteca una vez para enlazarla con este bot')
_oldp = "const P = window.__PISTAS[pid], s = atob(P.d), bytes = new Uint8Array(s.length); for (let i = 0; i < s.length; i++) bytes[i] = s.charCodeAt(i);"
assert t.count(_oldp) == 1
t = t.replace(_oldp, "const P = window.__PISTAS[pid], bytes = new Uint8Array(await (window.__pistaBytes ? window.__pistaBytes(pid) : fetch(P.u).then(r => r.arrayBuffer())));")
assert t.count('<script src="pomodoro-fondos.js"></script>') == 1
t = t.replace('<script src="pomodoro-fondos.js"></script>', '<script src="pomodoro-fondos.js" async></script>')  # los fondos (3 MB) no frenan la apertura del dossier

def _compartir(src, desired_expr):
    i = src.index('const MUS = {'); j = src.index('};', i)
    src = src[:i] + 'const MUS = (window.__musCompartida || (o => o))({' + src[i + len('const MUS = {'):j] + '});' + src[j + 2:]
    old = 'MUS.ctx = new (window.AudioContext || window.webkitAudioContext)();'
    assert src.count(old) == 1, src.count(old)
    src = src.replace(old, 'MUS.ctx = new ((window.__AC && window.__AC()) || window.AudioContext || window.webkitAudioContext)();')
    return src
_ADOPTAR = """// Música que viene sonando de la sección anterior (marco de la app): se queda si es la misma pista; si no, cambia con fundido
if (MUS.__adoptada && MUS.on) setTimeout(async () => {
  if (MUS.src && MUS.fuente === (%s)) { musBtn(); musAnim(); return; }
  if (MUS.gain && MUS.ctx) { const g = MUS.gain.gain, t = MUS.ctx.currentTime; g.cancelScheduledValues(t); g.setValueAtTime(g.value, t); g.linearRampToValueAtTime(0, t + .4); await new Promise(r => setTimeout(r, 420)); }
  if (MUS.src) { try { MUS.src.stop(); } catch (e) {} MUS.src = null; }
  MUS.on = false; musPlay();
}, 0);
"""
t = _compartir(t, None)
_idx = """<script>
/* El bloc de notas necesita saber qué dossier es cada nota general: título y dirección de este dossier */
try { (function () { var I = JSON.parse(localStorage.getItem('autodidacta-dossiers-idx') || '{}') || {}, h = document.querySelector('header.cover h1'), sm = document.querySelector('meta[name="serie"]'); var K = window.__KEY; if (!K) return; I[K] = { ruta: window.__RUTA || (I[K] && I[K].ruta) || '', titulo: (h ? h.textContent.replace(/\\s+/g, ' ').trim() : '') || document.title, serie: sm ? sm.content : '', t: Date.now() }; localStorage.setItem('autodidacta-dossiers-idx', JSON.stringify(I)); })(); } catch (e) {}
</script>
"""
_i = t.rindex('</body>'); t = t[:_i] + _idx + open(S + '/web/listo.html').read() + t[_i:]
_ad = '// Al entrar al dossier la música suena sola'
assert t.count(_ad) == 1
t = t.replace(_ad, (_ADOPTAR % 'musFuente()') + _ad)
tpl64 = base64.b64encode(t.encode('utf-8')).decode()
import glob as _g
_LEC = {'1-olvido': 5, '2-subrayar': 3, '3-preguntar': 3, '4-descansar': 2}  # minutos de lectura
mds = [(os.path.basename(f)[2:-3], _LEC[os.path.basename(f)[:-3]], open(f).read()) for f in sorted(_g.glob(S + '/lecturas/*.md'))]
assert not any('</script' in m for _, _, m in mds)

# --- claves de almacenamiento propias ---
for k in ['biblioteca-dossiers-base-v1', 'biblioteca-dossiers-indice-v1', 'biblioteca-dossiers-estados-v1', 'biblioteca-dossiers-fijados-v1', 'biblioteca-ajustes-v1', 'biblioteca-dossiers-series-v1', 'biblioteca-musica-on', 'biblioteca-mig-otros-v1']:
    h = h.replace("'" + k + "'", "'" + k.replace('biblioteca-dossiers-', 'autodidacta-').replace('biblioteca-', 'autodidacta-') + "'")

# --- cabeza: lector + estilos ---
import json as _j
_col = '<script>\n' + open(S + '/llaveros/datos.js').read() + '\nvar COL_ESTADO = ' + _j.dumps(_j.load(open(S + '/llaveros/estado.json'))) + ';\n' + open(S + '/llaveros/motor.js').read() + '\n</script>\n'
# ---- La música va en archivos aparte (musica/), no incrustada: la página abre liviana ----
DEST = os.path.dirname(os.path.abspath(OUT)); os.makedirs(DEST + '/musica', exist_ok=True)
_pd = open(S + '/musica/pistas_data.js').read()
_i = _pd.index('window.__PISTAS = ') + len('window.__PISTAS = '); _jj = _pd.index(';\n', _i)
_meta = {}
for _k, _v in _j.loads(_pd[_i:_jj]).items():
    open(DEST + '/musica/' + _k + '.mp3', 'wb').write(base64.b64decode(_v['d']))
    _meta[_k] = {'l': _v['l'], 'u': 'musica/' + _k + '.mp3'}
_pis = '<script>\n' + _pd[:_i] + _j.dumps(_meta) + _pd[_jj:] + open(S + '/web/arranque.js').read() + '\n</script>\n'
_m = re.search(r'<script id="lofiData" type="application/octet-stream">([^<]*)</script>\n?', h)
open(DEST + '/musica/lofi.flac', 'wb').write(base64.b64decode(_m.group(1).strip()))
h = h[:_m.start()] + h[_m.end():]
_ol = """  const el = document.getElementById('lofiData');
  if (el) {
    try {
      const s = atob(el.textContent.trim()), bytes = new Uint8Array(s.length); for (let i = 0; i < s.length; i++) bytes[i] = s.charCodeAt(i);"""
rep("  if (!document.getElementById('lofiData') && document.readyState === 'loading') await new Promise(r => document.addEventListener('DOMContentLoaded', r, { once: true }));\n", '')
rep(_ol, """  let lofiAB = await new Promise(ok => { idb().then(db => { const q = db.transaction('h').objectStore('h').get(LOFI_KEY); q.onsuccess = () => ok(q.result || null); q.onerror = () => ok(null); }).catch(() => ok(null)); });
  if (!lofiAB) { try { const r = await fetch('musica/lofi.flac'); if (r.ok) lofiAB = await r.arrayBuffer(); } catch (e) {} }
  if (lofiAB) {
    try {
      const bytes = new Uint8Array(lofiAB);""")
h = _compartir(h, None)
_i = h.rindex('</body>'); h = h[:_i] + open(S + '/web/listo.html').read() + h[_i:]
rep("if (REG && REG.mus && REG.mus.on) setTimeout(", (_ADOPTAR % 'musCfg().fuente') + "if (REG && REG.mus && REG.mus.on) setTimeout(")
_nt = open(S + '/notas/notas.html').read(); assert _nt.count('/*__ESCRITURA__*/') == 1; _nt = _nt.replace('/*__ESCRITURA__*/', open(S + '/notas/escritura.js').read() + open(S + '/notas/historia.js').read()); assert _nt.count('/*__FOTOS__*/') == 1; _nt = _nt.replace('/*__FOTOS__*/', open(S + '/notas/fotos.js').read()); _i = _nt.rindex('</body>')
open(DEST + '/notas.html', 'w').write(_nt[:_i] + open(S + '/web/listo.html').read() + _nt[_i:])
# --- cafetería: la de 3D (cafeteria.html) y la primera prueba en 2D (cafeteria2d.html), con sus imágenes y su geometría ---
_v3 = __import__('hashlib').md5(b''.join(open(S + '/cafe/img3d/' + f, 'rb').read() for f in sorted(os.listdir(S + '/cafe/img3d')))).hexdigest()[:8]  # versión: geometría, luz y programa deben ir juntos
for _n, _m in (('cafeteria', 'motor3d'), ('cafeteria2d', 'motor2d')):
    _cf = open(S + '/cafe/' + _n + '.html').read(); assert _cf.count('/*__MOTOR__*/') == 1; _mo = open(S + '/cafe/' + _m + '.js').read()
    for _p in ('lugares', 'sonido', 'detalles', 'cartas', 'rana', 'maquinas'): _mo = _mo.replace('/*__' + _p.upper() + '__*/', open(S + '/cafe/partes/' + _p + '.js').read())
    _cf = _cf.replace('/*__MOTOR__*/', _mo.replace('/*__DATOS__*/{}', open(S + '/cafe/datos.json').read()).replace('__V3D__', _v3)); _i = _cf.rindex('</body>')
    open(DEST + '/' + _n + '.html', 'w').write(_cf[:_i] + open(S + '/web/listo.html').read() + _cf[_i:])
_sh = __import__('shutil'); _sh.copytree(S + '/cafe/img', DEST + '/cafe', dirs_exist_ok=True); _sh.copytree(S + '/cafe/img3d', DEST + '/cafe/3d', dirs_exist_ok=True); _sh.copy(S + '/cafe/tres.js', DEST + '/cafe/tres.js')
open(DEST + '/worker.js', 'w').write(open(S + '/web/worker.js').read())
import shutil as _sh
_sh.copytree(S + '/letras', DEST + '/letras', dirs_exist_ok=True)
_sh.copytree(S + '/voz', DEST + '/voz', dirs_exist_ok=True, ignore=_sh.ignore_patterns('*.md'))
open(DEST + '/drive-simulado.js', 'w').write(open(S + '/drive/simulado.js').read())
for _f in ['sw.js', 'privacidad.html', 'Abrir en local.bat', 'servidor-local.ps1']:
    open(DEST + '/' + _f, 'wb').write(open(S + '/web/' + _f, 'rb').read())
_vw = open(S + '/auto/viewer.html').read()
assert _vw.count("'<script src=\"pomodoro-fondos.js\"><\\/script>'") == 1, _vw.count("'<script src=\"pomodoro-fondos.js\"><\\/script>'")
_vw = _vw.replace("'<script src=\"pomodoro-fondos.js\"><\\/script>'", "'<script src=\"pomodoro-fondos.js\" async><\\/script>'")
rep('<meta charset="utf-8">', '<meta charset="utf-8">\n' + _col + _pis + _vw, 1)
i = h.index('</head>'); h = h[:i] + open(S + '/auto/auto.css').read() + h[i:]
h = re.sub(r'<title>[^<]*</title>', '<title>Biblioteca</title>', h, count=1)

# --- reversos de las cartas: la biblioteca guarda el color y la ilustración de la colección de cada dossier ---
rep("function render() {\n", "function render() {\n  try { guardarReversos(); } catch (e) {}\n")
rep("function art(kind, d, uid) {", "function guardarReversos() { const R = { s: {}, p: {}, d: {} }; items.filter(x => x.dossier).forEach(it => { const d = serOfItem(it); if (!R.s[d.id]) R.s[d.id] = { bg: d.bg, c1: d.c1, name: d.name, svg: art(d.art, d, 'fcr' + d.id.replace(/[^a-z0-9]/gi, '')) }; R.p[it.path] = d.id; R.d[it.path] = { t: it.title, k: it.key }; }); localStorage.setItem('autodidacta-reversos-v1', JSON.stringify(R)); }\nfunction art(kind, d, uid) {")

# --- encabezado del home ---
# botón de guía + menú
rep('  <button class="side-item risk" id="delBtn">', '  <button class="side-item" id="guiaBtn" data-gm="encuesta"><svg width="19" height="19" viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="M4 12a8 8 0 1 1 3 6.2L4 19l.9-2.9A8 8 0 0 1 4 12z"/><path d="M8.5 10.5h7M8.5 13.5h4.5"/></svg><span>Volver a la bienvenida</span></button>\n  <button class="side-item risk" id="delBtn">')

# --- encuesta, diálogo de crear, plantilla y ejemplo ---
extra = '''<div class="enc" id="enc" hidden><p class="enc-brand">Biblioteca · bienvenida</p><div class="enc-c" id="encBox"></div><button type="button" class="enc-skip" id="encSkip">Omitir por ahora</button></div>
<dialog class="crd" id="crd" aria-labelledby="crdT">
  <div class="crd-h"><div><h2 id="crdT">Crear dossier</h2><p>Describe lo que quieres aprender, copia el prompt y trae la respuesta de tu IA.</p></div><button class="side-x" id="crdX" aria-label="Cerrar"><svg width="16" height="16" viewBox="0 0 24 24" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18" stroke="currentColor" stroke-width="2" stroke-linecap="round"/></svg></button></div>
  <div class="crd-tabs" id="crdTabs"></div>
  <div class="crd-b" id="crdBody"></div>
</dialog>
<script id="tplDossier" data-v="''' + __import__('re').search(r"const TPLV = '(\d+)'", open(S + '/auto/auto.js').read()).group(1) + '''" type="application/octet-stream">''' + tpl64 + '''</script>
''' + ''.join('<script class="lectura-md" type="text/plain" data-id="%s" data-min="%d">%s</script>\n' % x for x in mds) + '''
'''
rep('<div class="toast" id="toast"></div>', extra + '<div class="toast" id="toast"></div>')

# --- motor: series de Frank fuera, nombre vacío ---
h = re.sub(r"const SERIES = \[\n(?:  \{[^\n]*\n)+\];", "const SERIES = [];", h, count=1)
assert 'const SERIES = [];' in h
rep("nombre: 'Frank',", "nombre: '',")

# --- parse: gancho y ejemplo ---
rep("return { v: 8, tipo:", "const gm = doc.querySelector('meta[name=\"gancho\"]'), em = doc.querySelector('meta[name=\"ejemplo\"]');\n  return { v: 9, gancho: gm ? t(gm.getAttribute('content')) : '', ejemplo: !!em, tipo:")
rep("if (old && old.v === 8 &&", "if (old && old.v === 9 &&")

# --- almacenamiento: la carpeta pasa a ser el navegador ---
rep("async function saveHandle(h) {", "async function saveHandle0(h) {")
rep("async function getHandle() {", "async function saveHandle() {}\nasync function getHandle() { return VROOT; }\nasync function getHandle0() {")
rep("async function pick() {", "async function pick() { $('impBtn').click(); }\nasync function pick0() {")
rep("function href(p) {", "function href(p) { return '?leer=' + encodeURIComponent(p); }\nfunction href0(p) {")
rep("$('rescan').hidden = !items.length; $('pick').textContent = items.length ? 'Cambiar carpeta' : 'Elegir carpeta';", "$('rescan').hidden = true; $('pick').textContent = 'Importar'; $('empty').hidden = true;")

# --- aviso: solo el de respaldo ---
rep("function renderBanner() {\n  const bn = $('banner'); let html = '';", "function renderBanner() {\n  const bn = $('banner'); let html = '';\n  if (true) { const ds = withN().filter(x => x.dossier); const dv = drvAviso(); html = dv != null ? dv : respaldoPendiente(ds) ? '<p><strong>Guarda un respaldo de tu biblioteca.</strong> Tus dossiers y tus notas viven en este navegador: si borras sus datos, se pierden. El respaldo es un archivo .zip que puedes volver a importar cuando quieras.</p><div class=\"bk\">' + (DRV && DRV.estado().disponible ? '<button class=\"btn pri\" id=\"bkDr\">Guardar solo en Google Drive</button><button class=\"btn\" id=\"bkGo\">Descargar respaldo</button>' : '<button class=\"btn pri\" id=\"bkGo\">Descargar respaldo</button>') + '<button class=\"btn\" id=\"bkNo\">Hoy no</button></div>' : ''; bn.innerHTML = html; bn.hidden = !html; return; }")

h = h.replace("(cfg.mode === 'child' && cfg.root ? cfg.root + '/' : '')", "(cfg.mode === 'child' && cfg.root && !(dirHandle && dirHandle.virtual) ? cfg.root + '/' : '')")
# --- 14 íconos y 4 colores más (32 íconos, 14 colores) ---
rep("['peon', 'Peón'], ['pulso', 'Pulso'], ['lampara', 'Lámpara']];", "['peon', 'Peón'], ['pulso', 'Pulso'], ['lampara', 'Lámpara'], ['corazon', 'Corazón'], ['engranaje', 'Engranaje'], ['planeta', 'Planeta'], ['atomo', 'Átomo'], ['templo', 'Templo'], ['pluma', 'Pluma'], ['nota', 'Nota musical'], ['paleta', 'Paleta'], ['monedas', 'Monedas'], ['grafica', 'Gráfica'], ['codigo', 'Código'], ['globo', 'Globo'], ['adn', 'ADN'], ['reloj', 'Reloj de arena']];")
rep("['Vino', '#6b2737', '#e8a9b3', '#f6dde1'], ['Carbón', '#2e2f33', '#c9c2b6', '#ece7df']];", "['Vino', '#6b2737', '#e8a9b3', '#f6dde1'], ['Carbón', '#2e2f33', '#c9c2b6', '#ece7df'],\n  ['Índigo', '#33386c', '#b9bfee', '#e7e9f8'], ['Cobre', '#87441f', '#f2b07c', '#f9e2cf'], ['Azul noche', '#1d3150', '#9ec2ea', '#e2edf8'], ['Salvia', '#55684f', '#cfe0bd', '#eef3e6']];")
ICONS = open(S + '/auto/iconos.js').read()
rep("    folio: `<path d=\"M56 34h64l30 30v104H56z\"", ICONS + "    folio: `<path d=\"M56 34h64l30 30v104H56z\"")
h = h.replace("'Biblioteca de dossiers' : TITLES[view] + ' · Biblioteca de dossiers'", "'Biblioteca' : TITLES[view] + ' · Biblioteca'")
h = h.replace('Archivo personal · ', '').replace('<p class="eyebrow">Archivo personal</p>', '<p class="eyebrow">Menú</p>')
i = h.index("    mente: `"); j = h.index("`,\n", i) + 3
h = h[:i] + open(S + '/auto/mente.js').read() + h[j:]
# --- leído al terminar la lectura ---
rep("  const n = it.n !== undefined ? it.n : notesOf(it.key), pct = n && n.pct;", "  const stf = it.key ? load(it.key, null) : null; if (stf && stf.fin && stf.fin.lectura) return { s: 'leido', auto: true };\n  const n = it.n !== undefined ? it.n : notesOf(it.key), pct = n && n.pct;")
# --- tarjeta grande «Crear dossier» al inicio de Todos los dossiers ---
rep("  $('grid').innerHTML = list.length ? list.map(it => card(it, numIn[it.path], totIn[it.path])).join('') : (items.length ? '<p class=\"progress\">Nada coincide con la búsqueda.</p>' : '');",
    "  $('grid').innerHTML = (filtro !== 'Todos' || q ? '' : '<button type=\"button\" class=\"card newcard\" data-g=\"crear\"><span class=\"acc-plus\">+</span><b>Crear dossier</b><small>Sobre un tema nuevo, con tu bibliografía o ampliando uno a partir de tus notas.</small></button>') + (list.length ? list.map(it => card(it, numIn[it.path], totIn[it.path])).join('') : (items.length ? '<p class=\"progress\">Nada coincide con la búsqueda.</p>' : ''));")
# --- exportar: respaldo completo con el formato nuevo ---
i = h.index('<div class="opt"><h3>Toda la biblioteca</h3>'); j = h.index('</div></div>', i) + len('</div></div>')
h = h[:i] + '<div class="opt"><h3>Respaldo completo</h3><p>Tus dossiers, notas, resaltados, respuestas, pasadores, colecciones, progreso y ajustes en un solo .zip. Impórtalo desde «Importar» para recuperar todo, en este navegador o en otro.</p>\n    <div class="acts"><button class="btn pri" data-x="respaldo">Descargar respaldo .zip</button></div></div>' + h[j:]
rep("async function doExport(x) {", "async function doExport(x) {\n  if (x === 'respaldo') return exportarRespaldo();")
rep('<p>Las notas de un solo dossier. El paquete .zip incluye además el dossier y un respaldo que puedes importar desde «Mis notas».</p>', '<p>Las notas de un solo dossier. El paquete .zip incluye además el dossier, que se puede abrir solo, y sus notas para importarlas en otro navegador.</p>')
# --- importar: respaldos nuevos y respuestas de la IA en .md ---
rep('<input type="file" id="impFile" accept=".html,.htm,.zip,.json,.js" multiple hidden>', '<input type="file" id="impFile" accept=".zip,.md,.txt,.html,.htm,.json,.js" multiple hidden>')
rep('<h2 id="impT">Importar dossiers</h2><p>Agrega dossiers a tu carpeta sin abrir el explorador de archivos.</p>', '<h2 id="impT">Importar</h2><p>Recupera un respaldo, o agrega dossiers a tu biblioteca.</p>')
rep('<p>Arrastra aquí tus dossiers <strong>.html</strong> o un paquete <strong>.zip</strong> exportado desde la biblioteca.</p>', '<p>Arrastra aquí un <strong>respaldo .zip</strong> de tu biblioteca, la respuesta de tu IA guardada como <strong>.md</strong> o <strong>.txt</strong>, o dossiers <strong>.html</strong>.</p>')
rep('<small>Si el paquete trae tus notas, se recuperan junto con el dossier.</small>', '<small>Un respaldo recupera todo: dossiers, notas, colecciones y progreso.</small>')
rep("      if (/\\.zip$/i.test(f.name)) { (await unzipEntries(await f.arrayBuffer())).forEach(x => {",
    "      if (/\\.(md|markdown|txt)$/i.test(f.name)) { const R = leerRespuesta(await f.text()); if (R.errs.length) { toast('«' + f.name + '»: ' + R.errs[0]); continue; } const A = armarDossier(R); await guardarDossier(A); mdHechos.push(A.titulo); continue; }\n      if (/\\.zip$/i.test(f.name)) { const EZ = await unzipEntries(await f.arrayBuffer()); if (EZ.some(x => x.name.split('/').pop() === 'estado-biblioteca.json')) { RESTAURAR = { nombre: f.name, E: EZ }; continue; } EZ.forEach(x => {")
rep("  const td = new TextDecoder(), htmls = [], jsons = [];", "  const td = new TextDecoder(), htmls = [], jsons = [], mdHechos = [];")
rep("  if (!htmls.length && jsons.length) toast('Los respaldos .json se importan junto con su dossier, o desde «Mis notas» dentro del dossier.');",
    "  if (!htmls.length && jsons.length) toast('Los respaldos .json se importan junto con su dossier, o desde «Mis notas» dentro del dossier.');\n  if (mdHechos.length) { renderView(); toast(mdHechos.length === 1 ? '«' + mdHechos[0] + '» ya está en tu biblioteca.' : pl(mdHechos.length, 'dossier creado', 'dossiers creados') + ' desde tus archivos .md.'); if (!htmls.length && !RESTAURAR && !impAssets.length) { $('imp').close(); return; } }")
rep("  $('impGo').disabled = !impList.length && !impAssets.length; $('impGo').textContent = impList.length ? 'Importar ' + pl(impList.length, 'dossier', 'dossiers') : 'Importar';",
    "  if (RESTAURAR) { const est = (() => { try { return JSON.parse(new TextDecoder().decode(RESTAURAR.E.find(x => x.name.split('/').pop() === 'estado-biblioteca.json').data)); } catch (e) { return {}; } })(); $('impList').insertAdjacentHTML('afterbegin', `<div class=\"irow resp\"><div><strong>Respaldo completo</strong><small>${esc(RESTAURAR.nombre)}${est.fecha ? ' · del ' + esc(new Date(est.fecha).toLocaleString('es-CO', { dateStyle: 'long', timeStyle: 'short' })) : ''}</small><div class=\"tags\"><span class=\"tag n\">${pl((est.rutas || []).length, 'dossier', 'dossiers')}</span><span class=\"tag n\">${pl(Object.keys(est.notas || {}).length, 'con notas', 'con notas')}</span><span class=\"tag\">colecciones, progreso y ajustes</span></div></div><button class=\"x\" id=\"impRx\" aria-label=\"Quitar\">✕</button></div>`); }\n  $('impGo').disabled = !impList.length && !impAssets.length && !RESTAURAR; $('impGo').textContent = RESTAURAR ? 'Restaurar respaldo' : impList.length ? 'Importar ' + pl(impList.length, 'dossier', 'dossiers') : 'Importar';")
rep("  const dest = destFolder(); $('impDest').textContent = dirHandle ? 'Se guardarán en «' + (dest ? (dirHandle.name || '') + '/' + dest : dirHandle.name || 'tu carpeta') + '».' : 'Primero elige la carpeta de tus dossiers en Inicio.';",
    "  $('impDest').textContent = RESTAURAR ? 'Se suman a lo que ya tienes: nada de lo actual se borra, y en cada nota se queda la versión más reciente.' : 'Se guardan en tu biblioteca, dentro de este navegador.';")
rep("async function doImport() {\n  if (!impList.length && !impAssets.length) return;",
    "async function doImport() {\n  if (RESTAURAR) { $('impGo').disabled = true; $('impGo').textContent = 'Restaurando…'; try { const r = await restaurarRespaldo(RESTAURAR.E); RESTAURAR = null; $('imp').close(); toast('Respaldo restaurado: ' + pl(r.nD, 'dossier', 'dossiers') + ' y ' + pl(r.nN, 'dossier con notas', 'dossiers con notas') + '.'); } catch (er) { console.error(er); toast('No pude restaurar el respaldo.'); $('impGo').disabled = false; $('impGo').textContent = 'Restaurar respaldo'; } if (!impList.length) return; }\n  if (!impList.length && !impAssets.length) return;")
rep("$('impBtn').addEventListener('click', () => { openSide(false); impList = []; impAssets = []; renderImp(); $('imp').showModal(); });",
    "$('impBtn').addEventListener('click', () => { openSide(false); impList = []; impAssets = []; RESTAURAR = null; renderImp(); $('imp').showModal(); });")
rep("  if (e.target.closest('#impGo')) doImport();", "  if (e.target.closest('#impGo')) doImport();\n  if (e.target.closest('#impRx')) { RESTAURAR = null; renderImp(); }")
rep('<p class="side-foot">Todo se queda en este computador.</p>', '<p class="side-foot">Todo se queda en este navegador.</p>')
# --- insignias en cada render ---
rep("function render() {", "function render() {\n  try { guardarInsignias(); } catch (e) {}")
# --- arranque ---
rep("if (location.protocol === 'file:') { try { localStorage.setItem('biblioteca-url', location.href.split('#')[0]); } catch (e) {} }",
    "try { localStorage.setItem('autodidacta-url', location.href.split('#')[0].split('?')[0]); } catch (e) {}")
a = h.index("getHandle().then(async h => {"); b = h.index("\n});", a) + 4
h = h[:a] + "dirHandle = VROOT; actualizarPlantillas().catch(() => 0).then(() => syncNow(true)).then(() => { renderView(); abrirCrearDesdeRuta(); abrirCrearDesdeNotas(); if (!perfil()) encAbrir(); else instalarLecturas().then(n => { if (n) renderView(); }); });" + h[b:]

# --- módulo nuevo, dentro del bloque principal ---
# --- copia en Google Drive: botón del menú y ventana ---
rep('  <button class="side-item" id="cfgBtn">', '  <button class="side-item" id="drvBtn" hidden><svg width="19" height="19" viewBox="0 0 24 24" aria-hidden="true"><path d="M7 18.5a4.5 4.5 0 0 1-.6-8.96 6 6 0 0 1 11.5 1.2A3.9 3.9 0 0 1 17.5 18.5M12 20v-7.5M9 15l3-3 3 3" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"/></svg><span>Copia en Google Drive</span><i class="pt" hidden></i></button>\n  <button class="side-item" id="cfgBtn">')
rep('<dialog class="imp" id="imp"', open(S + '/drive/ventana.html').read() + '<dialog class="imp" id="imp"')
rep("renderMode(); route();", open(S + '/auto/auto.js').read().replace('/*__RESPALDO__*/', open(S + '/drive/respaldo.js').read()) + open(S + '/drive/ventana.js').read() + "\nrenderMode(); route();")
open(os.path.join(DEST, 'app.html'), 'w').write(h)
_m = open(S + '/web/marco.html').read(); assert _m.count('/*__DRIVE__*/') == 1
open(OUT, 'w').write(_m.replace('/*__DRIVE__*/', open(S + '/drive/respaldo.js').read() + open(S + '/drive/drive.js').read()))
print('ok', len(h))
