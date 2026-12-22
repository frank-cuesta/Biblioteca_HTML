// ===================================================================================
// ===== Biblioteca autodidacta: almacenamiento en el navegador, creación de dossiers,
// ===== encuesta inicial y guía del home (camino + descubre)
// ===================================================================================

// ----- Sistema de archivos virtual sobre IndexedDB (imita la carpeta de antes) -----
const VDB = () => new Promise((ok, ko) => { const r = indexedDB.open('autodidacta-archivos', 1); r.onupgradeneeded = () => r.result.createObjectStore('f'); r.onsuccess = () => ok(r.result); r.onerror = () => ko(r.error); });
const vreq = (mode, fn) => VDB().then(db => new Promise((ok, ko) => { const tx = db.transaction('f', mode), q = fn(tx.objectStore('f')); tx.oncomplete = () => ok(q ? q.result : undefined); tx.onerror = () => ko(tx.error); tx.onabort = () => ko(tx.error); }));
const vget = p => vreq('readonly', s => s.get(p));
const vput = (p, rec) => vreq('readwrite', s => s.put(rec, p));
const vdel = p => vreq('readwrite', s => s.delete(p));
const vkeys = () => vreq('readonly', s => s.getAllKeys());
function vfile(path) {
  const name = path.split('/').pop();
  return { kind: 'file', name,
    async getFile() { const r = await vget(path); if (!r) throw new DOMException('No existe', 'NotFoundError'); return new File([r.blob], name, { lastModified: r.mod, type: /\.html?$/i.test(name) ? 'text/html' : '' }); },
    async createWritable() { const parts = []; return { write: async d => { parts.push(d); }, close: async () => { await vput(path, { blob: new Blob(parts), mod: Date.now() }); } }; } };
}
function vdir(prefix) {
  const P = prefix ? prefix + '/' : '';
  return { kind: 'directory', name: prefix ? prefix.split('/').pop() : 'Mi biblioteca', virtual: true,
    async *values() { const ks = (await vkeys()).filter(k => k.startsWith(P)), seen = new Set(); for (const k of ks) { const rest = k.slice(P.length), i = rest.indexOf('/'); if (i < 0) yield vfile(k); else { const d = rest.slice(0, i); if (!seen.has(d)) { seen.add(d); yield vdir(P + d); } } } },
    async getDirectoryHandle(n, o) { const p = P + n; if (!(o && o.create)) { const ks = await vkeys(); if (!ks.some(k => k.startsWith(p + '/'))) throw new DOMException('No existe', 'NotFoundError'); } return vdir(p); },
    async getFileHandle(n, o) { const p = P + n; if (!(o && o.create) && !(await vget(p))) throw new DOMException('No existe', 'NotFoundError'); return vfile(p); },
    async removeEntry(n) { await vdel(P + n); },
    async queryPermission() { return 'granted'; }, async requestPermission() { return 'granted'; } };
}
const VROOT = vdir('');

// ----- Estado de la guía y del perfil -----
const GK = 'autodidacta-guia-v1', PK = 'autodidacta-perfil-v1', RK = 'autodidacta-respaldo-v1';
const guia = () => load(GK, {});
function marca(g, k) { const s = guia(); s[g] = s[g] || {}; if (!s[g][k]) { s[g][k] = Date.now(); store(GK, s); } }
const perfil = () => load(PK, null);
const userDs = ds => ds.filter(x => x.dossier && !x.ejemplo);

// ----- Markdown → HTML (lo justo y robusto) -----
function mdInline(s) {
  let h = esc(s);
  h = h.replace(/`([^`]+)`/g, '<code>$1</code>');
  h = h.replace(/\[([^\]]+)\]\((https?:\/\/[^)\s]+)\)/g, '<a href="$2" target="_blank" rel="noopener">$1</a>');
  h = h.replace(/(^|[\s(])(https?:\/\/[^\s<)]+[^\s<).,;:])/g, '$1<a href="$2" target="_blank" rel="noopener">$2</a>');
  h = h.replace(/\*\*([^*]+?)\*\*/g, '<strong>$1</strong>').replace(/__([^_]+?)__/g, '<strong>$1</strong>');
  h = h.replace(/(^|[^*\w])\*(?!\s)([^*]+?)\*(?!\w)/g, '$1<em>$2</em>');
  return h;
}
function mdBlocks(lines) {
  const out = []; let para = [], i = 0;
  const flush = () => { if (para.length) { out.push('<p>' + mdInline(para.join(' ')) + '</p>'); para = []; } };
  const isUl = l => /^\s*[-*+•]\s+/.test(l), isOl = l => /^\s*\d+[.)]\s+/.test(l);
  while (i < lines.length) {
    const l = lines[i];
    if (!l.trim()) { flush(); i++; continue; }
    const fen = l.match(/^\s*(`{3,}|~{3,})\s*([\w-]*)\s*$/);
    if (fen) {
      flush(); const mk = fen[1][0], lang = fen[2].toLowerCase(), code = []; i++;
      while (i < lines.length && !new RegExp('^\\s*\\' + mk + '{3,}\\s*$').test(lines[i])) { code.push(lines[i]); i++; }
      i++;
      let cap = ''; while (i < lines.length && !lines[i].trim()) i++;
      const cm = i < lines.length && lines[i].match(/^\s*(?:\*|_)?(?:Figura|Mapa|Diagrama|Esquema)[^:]*:\s*(.*?)(?:\*|_)?\s*$/i); if (cm) { cap = cm[0].replace(/^[\s*_]+|[\s*_]+$/g, ''); i++; }
      if (lang === 'mermaid') out.push('<figure class="diagrama nohl"><pre class="mermaid">' + esc(code.join('\n')) + '</pre>' + (cap ? '<figcaption>' + mdInline(cap) + '</figcaption>' : '') + '</figure>');
      else out.push('<pre class="codigo"><code>' + esc(code.join('\n')) + '</code></pre>');
      continue;
    }
    let m;
    if ((m = l.match(/^(#{3,6})\s+(.*)$/))) { flush(); out.push((m[1].length === 3 ? '<h3>' : '<h4>') + mdInline(m[2].replace(/#+\s*$/, '')) + (m[1].length === 3 ? '</h3>' : '</h4>')); i++; continue; }
    if (/^\s*(-{3,}|\*{3,}|_{3,})\s*$/.test(l)) { flush(); out.push('<hr>'); i++; continue; }
    if (/^\s*>/.test(l)) { flush(); const q = []; while (i < lines.length && /^\s*>/.test(lines[i])) { q.push(lines[i].replace(/^\s*>\s?/, '')); i++; } out.push('<div class="note">' + mdBlocks(q) + '</div>'); continue; }
    if (isUl(l) || isOl(l)) {
      flush(); const ol = isOl(l), its = [];
      while (i < lines.length && (isUl(lines[i]) || isOl(lines[i]) || (/^\s{2,}\S/.test(lines[i]) && its.length))) {
        if (isUl(lines[i]) || isOl(lines[i])) its.push(lines[i].replace(/^\s*([-*+•]|\d+[.)])\s+/, '')); else its[its.length - 1] += ' ' + lines[i].trim();
        i++;
      }
      out.push((ol ? '<ol>' : '<ul>') + its.map(x => '<li>' + mdInline(x) + '</li>').join('') + (ol ? '</ol>' : '</ul>')); continue;
    }
    if (/^\s*\|.*\|\s*$/.test(l)) {
      flush(); const rows = [];
      while (i < lines.length && /^\s*\|.*\|\s*$/.test(lines[i])) { rows.push(lines[i]); i++; }
      const cells = r => r.trim().replace(/^\||\|$/g, '').split('|').map(c => c.trim());
      const body = rows.filter(r => !/^\s*\|?[\s:|-]+\|?\s*$/.test(r));
      const head = body.shift();
      out.push('<table><thead><tr>' + cells(head).map(c => '<th>' + mdInline(c) + '</th>').join('') + '</tr></thead><tbody>' + body.map(r => '<tr>' + cells(r).map(c => '<td>' + mdInline(c) + '</td>').join('') + '</tr>').join('') + '</tbody></table>');
      continue;
    }
    para.push(l.trim()); i++;
  }
  flush();
  return out.join('\n');
}
const ROMAN = n => { const v = [[10, 'X'], [9, 'IX'], [5, 'V'], [4, 'IV'], [1, 'I']]; let s = ''; for (const [a, r] of v) while (n >= a) { s += r; n -= a; } return s; };
const normK = k => k.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase().replace(/[^a-z]/g, '');

// Lee la respuesta de la IA y la convierte en piezas del dossier. Devuelve errores claros si algo falta.
function leerRespuesta(raw) {
  let t = String(raw || '').replace(/\r\n?/g, '\n').replace(/ /g, ' ').trim();
  const fence = t.match(/^[\s\S]*?```(?:markdown|md)?[ \t]*\n([\s\S]*)\n```[^`]*$/); if (fence && fence[1].length > t.length * 0.6 && /^\s*---/.test(fence[1])) t = fence[1].trim();
  const meta = {}, errs = [], warns = [];
  const fm = t.match(/(^|\n)---[ \t]*\n([\s\S]*?)\n---[ \t]*(\n|$)/);
  let body = t;
  if (fm) { fm[2].split('\n').forEach(l => { const k = l.match(/^\s*([^:]{2,30}?)\s*:\s*(.*)$/); if (k) meta[normK(k[1])] = k[2].trim().replace(/^["'«]|["'»]$/g, ''); }); body = t.slice(fm.index + fm[0].length); }
  const lines = body.split('\n'), secs = []; let intro = [], cur = null;
  lines.forEach(l => {
    const h1 = l.match(/^#\s+(.*)$/), h2 = l.match(/^##\s+(.*)$/);
    if (h1 && !cur) { if (!meta.titulo) meta.titulo = h1[1].trim(); return; }
    if (h2) { cur = { h: h2[1].replace(/#+\s*$/, '').trim(), lines: [] }; secs.push(cur); return; }
    (cur ? cur.lines : intro).push(l);
  });
  const parts = []; let preguntas = null, refs = null, tarjetas = null;
  secs.forEach(s => {
    const h = s.h.replace(/^(parte|cap[ií]tulo)\s+[IVXLC\d]+\s*[:.·—–-]?\s*/i, '').replace(/^\d+[.)]\s*/, '').trim() || s.h;
    if (/^(tarjetas|flashcards|cartas)/i.test(h)) { tarjetas = leerTarjetas(s.lines); return; }
    if (/^(preguntas|para pensar|pr[aá]ctica)/i.test(h)) { preguntas = { h, lines: s.lines }; return; }
    if (/^(referencias|fuentes|bibliograf)/i.test(h)) { refs = { h, lines: s.lines }; return; }
    let resumen = ''; const k = s.lines.findIndex(x => x.trim());
    if (k >= 0) { const m = s.lines[k].match(/^\s*(?:\*\*|_)?resumen(?:\*\*|_)?\s*:\s*(?:\*\*)?\s*(.*)$/i); if (m) { resumen = m[1].replace(/\*\*$/, '').trim(); s.lines.splice(k, 1); } }
    parts.push({ h, resumen, lines: s.lines });
  });
  if (!meta.titulo) errs.push('Falta el título. Arriba, entre las líneas «---», debe ir una línea «titulo: …».');
  if (!parts.length) errs.push('No encontré partes. Cada parte debe empezar con una línea «## Título de la parte».');
  if (parts.some(p => !p.lines.join('').trim())) warns.push('Alguna parte está vacía.');
  if (!preguntas) warns.push('No trae la sección «## Preguntas para ti».');
  if (!refs) warns.push('No trae la sección «## Referencias».');
  if (preguntas && preguntas.lines.some(l => /^\s*(?:[-*+•]\s*)?\[ \]/.test(l)) && !preguntas.lines.some(l => /^\s*(?:[-*+•]\s*)?\[(x|X|✓)\]/.test(l))) warns.push('Las preguntas de opción múltiple no tienen la respuesta correcta marcada con [x].');
  if (!meta.gancho) warns.push('No trae el gancho (la frase que invita a leer).');
  if (!tarjetas || !tarjetas.length) warns.push('No trae la sección «## Tarjetas» (las flashcards del descanso).');
  else if (tarjetas.some(c => c.o.length !== 4 || c.ok < 0)) warns.push('Alguna tarjeta no tiene 4 opciones con una correcta marcada con [x].');
  return { meta, intro, parts, preguntas, refs, tarjetas, errs, warns };
}

// Tarjetas (flashcards): «### 1» = número de la parte; «1. {verde} pregunta», 4 opciones «- [x]/[ ]» y «Por qué: …»
function leerTarjetas(L) {
  const out = []; let p = 1, c = null;
  const DIF = { verde: 'v', facil: 'v', 'fácil': 'v', amarillo: 'a', media: 'a', rojo: 'r', dificil: 'r', 'difícil': 'r' };
  L.forEach(l => {
    const g = l.match(/^#{3,6}\s+(?:parte\s+)?([IVXLC]+|\d+)\b/i); if (g) { p = /^\d+$/.test(g[1]) ? +g[1] : romanoN(g[1]); return; }
    const op = l.match(/^\s*(?:[-*+•]\s*)?\[( |x|X|✓)\]\s*(.+)$/);
    if (op && c) { if (op[1] !== ' ') c.ok = c.o.length; c.o.push(op[2].split(/\s*::\s*/)[0].trim()); return; }
    const pq = l.match(/^\s*(?:por qu[eé]|explicaci[oó]n)\s*:\s*(.+)$/i); if (pq && c) { c.e = pq[1].trim(); return; }
    const q = l.match(/^\s*(?:[-*+•]|\d+[.)])\s+(?:\{([^}]+)\}\s*)?(.+)$/);
    if (q) { c = { p, d: DIF[(q[1] || '').trim().toLowerCase()] || 'a', q: q[2].trim(), o: [], ok: -1, e: '' }; out.push(c); return; }
  });
  return out.filter(x => x.q && x.o.length >= 2);
}
function romanoN(r) { const V = { I: 1, V: 5, X: 10, L: 50, C: 100 }; r = r.toUpperCase(); let n = 0; for (let i = 0; i < r.length; i++) { const a = V[r[i]], b = V[r[i + 1]] || 0; n += a < b ? -a : a; } return n; }

// Arma el HTML completo del dossier: el contenido de la IA + todas las herramientas de la plantilla.
// Versión de la plantilla: al subirla, los dossiers guardados se «revisten» solos con las herramientas nuevas
const TPLV = '39';
function revestir(html, mainNuevo) {
  const m = html.match(/<main class="page">\n?([\s\S]*?)\n?<\/main>/), k = html.match(/var KEY = '([^']+)'/); if (!m || !k) return null;
  const metas = html.match(/<meta name="(?:tipo|resumen|serie|gancho|generado|ejemplo)" content="[^"]*"[^>]*>/g) || [];
  const title = (html.match(/<title>([^<]*)<\/title>/) || [])[1] || '';
  const dt = (html.match(/var DOC_TITLE = ("(?:[^"\\]|\\.)*");/) || [])[1] || JSON.stringify(title).replace(/</g, '\\u003c');
  const sl = (html.match(/'notas-([^']*)-'/) || [])[1] || 'dossier';
  const rep = (s, a, b) => s.split(a).join(b);
  let h = rep(PLANTILLA(), '{{METAS}}', metas.join('\n') + `\n<meta name="plantilla" content="${TPLV}">`);
  h = rep(h, '{{TITLE}}', title); h = rep(h, '{{KEY}}', k[1]); h = rep(h, '{{SLUG}}', sl); h = rep(h, '{{DOCTITLE}}', dt); h = rep(h, '{{MAIN}}', mainNuevo || m[1]);
  return h;
}
async function actualizarPlantillas() {
  let n = 0;
  for (const p of await vkeys()) {
    if (!/\.html?$/i.test(p)) continue;
    const r = await vget(p), html = await r.blob.text();
    if (!/<meta name="generado" content="autodidacta">/.test(html)) continue;
    if (((html.match(/<meta name="plantilla" content="([^"]*)">/) || [])[1] || '1') === TPLV) continue;
    // El dossier de ejemplo también trae su contenido nuevo (figuras, etc.), y conserva sus notas porque guarda la misma clave
    let mn = null;
    if (/<meta name="ejemplo"/.test(html)) { try { const A = armarDossier(leerRespuesta($('mdEjemplo').textContent), { ejemplo: true }); mn = (A.html.match(/<main class="page">\n?([\s\S]*?)\n?<\/main>/) || [])[1] || null; } catch (e) {} }
    const nh = revestir(html, mn); if (!nh) continue;
    await vput(p, { blob: new Blob([nh]), mod: r.mod }); n++;
  }
  return n;
}
const PLANTILLA = () => { if (!PLANTILLA.t) { const b = atob($('tplDossier').textContent.trim()); PLANTILLA.t = new TextDecoder().decode(Uint8Array.from(b, c => c.charCodeAt(0))); } return PLANTILLA.t; };
function armarDossier(R, opts) {
  const m = R.meta, tipo = /folio/i.test(m.tipo || '') ? 'folio' : 'dossier', col = (m.coleccion || '').trim() || 'General';
  const titulo = m.titulo.trim(), sl = slug(titulo).slice(0, 48) || 'dossier';
  const key = 'dossier-' + sl + '-' + Date.now().toString(36);
  const fecha = new Date().toLocaleDateString('es-CO', { month: 'long', year: 'numeric' }).replace(/^\w/, c => c.toUpperCase());
  const quien = (opts && opts.ejemplo) ? 'Dossier de ejemplo' : 'Preparado con IA' + (AJ.nombre ? ' para ' + AJ.nombre : '');
  const toc = R.parts.map((p, i) => `<li><a href="#p${i + 1}">${mdInline(p.h)}</a></li>`).concat(R.preguntas ? ['<li><a href="#preguntas">' + mdInline(R.preguntas.h) + '</a></li>'] : [], R.refs ? ['<li><a href="#refs">Referencias</a></li>'] : []).join('\n');
  let intro = mdBlocks(R.intro); intro = intro.replace(/^<p>/, '<p class="lead">');
  const secs = R.parts.map((p, i) => `<section id="p${i + 1}"${p.resumen ? ` data-resumen="${esc(p.resumen)}"` : ''}>\n<h2><span class="num">Parte ${ROMAN(i + 1)}</span>${mdInline(p.h)}</h2>\n${mdBlocks(p.lines)}\n</section>`).join('\n\n');
  let qs = '';
  if (R.preguntas) {
    const L = R.preguntas.lines, o = []; let grp = [], nmc = 0;
    const flushQ = () => {
      if (!grp.length) return;
      const ab = grp.filter(x => x.ops.length < 2), mc = grp.filter(x => x.ops.length >= 2);
      if (ab.length) o.push('<ol>' + ab.map(x => '<li>' + mdInline(x.t) + '</li>').join('') + '</ol>');
      mc.forEach(x => { const i = nmc++; o.push(`<div class="mcq nohl" data-mcq="${i}"><p class="mcq-q"><span class="mcq-n">${i + 1}</span><span>${mdInline(x.t)}</span></p><div class="mcq-ops">${x.ops.map((op, j) => `<button type="button" class="mcq-op" data-ok="${op.ok ? 1 : 0}" data-fb="${esc(op.fb)}"><span class="mcq-l">${'ABCDEF'[j]}</span><span>${mdInline(op.t)}</span></button>`).join('')}</div><p class="mcq-fb" hidden></p></div>`); });
      grp = [];
    };
    L.forEach(l => {
      const g = l.match(/^#{3,6}\s+(.*)$/); if (g) { flushQ(); o.push('<p class="qgroup">' + mdInline(g[1]) + '</p>'); return; }
      const op = l.match(/^\s*(?:[-*+•]\s*)?\[( |x|X|✓)\]\s*(.+)$/);
      if (op && grp.length) { const [t, fb] = op[2].split(/\s*::\s*/); grp[grp.length - 1].ops.push({ ok: op[1] !== ' ', t: (t || '').trim(), fb: (fb || '').trim() }); return; }
      const q = l.match(/^\s*(?:[-*+•]|\d+[.)])\s+(.*)$/); if (q) { grp.push({ t: q[1], ops: [] }); return; }
      if (l.trim() && grp.length) grp[grp.length - 1].t += ' ' + l.trim(); else if (l.trim()) { flushQ(); o.push('<p>' + mdInline(l.trim()) + '</p>'); }
    });
    flushQ();
    qs = `<section class="questions" id="preguntas">\n<h2><span class="num">Cierre</span>${mdInline(R.preguntas.h)}</h2>\n${o.join('\n')}\n</section>`;
  }
  let rf = '';
  if (R.refs) { const ps = []; R.refs.lines.forEach(l => { const x = l.replace(/^\s*(?:[-*+•]|\d+[.)])\s+/, '').trim(); if (x) ps.push('<p>' + mdInline(x) + '</p>'); }); rf = `<section class="refs" id="refs">\n<h2><span class="num">Fuentes</span>Referencias</h2>\n${ps.join('\n')}\n</section>`; }
  const fc = R.tarjetas && R.tarjetas.length ? `\n<script type="application/json" id="fcData">${JSON.stringify(R.tarjetas.map(c => ({ p: c.p, d: c.d, q: c.q, o: c.o, ok: c.ok, e: c.e }))).replace(/</g, '\\u003c')}<\/script>` : '';
  const main = `<header class="cover">\n<p class="eyebrow">${tipo === 'folio' ? 'Folio' : 'Dossier'} · ${esc(col)}</p>\n<h1>${esc(titulo)}</h1>\n${m.subtitulo ? `<p class="sub">${esc(m.subtitulo)}</p>\n` : ''}<div class="meta"><span>${esc(quien)}</span><span>${esc(fecha)}</span><span>${R.parts.length} partes</span></div>\n</header>\n\n<nav class="toc nohl">\n<h2>Contenido</h2>\n<ol>\n${toc}\n</ol>\n</nav>\n\n${intro}\n\n${secs}\n\n${qs}\n\n${rf}${fc}`;
  const metas = [['tipo', tipo], ['resumen', m.resumen || ''], ['serie', col], ['gancho', m.gancho || ''], ['generado', 'autodidacta'], ['plantilla', TPLV]].concat(opts && opts.ejemplo ? [['ejemplo', '1']] : []).map(([k, v]) => `<meta name="${k}" content="${esc(v)}">`).join('\n');
  const T = PLANTILLA();
  const rep = (s, a, b) => s.split(a).join(b);
  let h = rep(T, '{{METAS}}', metas);
  h = rep(h, '{{TITLE}}', esc(titulo)); h = rep(h, '{{KEY}}', key); h = rep(h, '{{SLUG}}', sl);
  h = rep(h, '{{DOCTITLE}}', JSON.stringify(titulo).replace(/</g, '\\u003c'));
  h = rep(h, '{{MAIN}}', main);
  return { html: h, sl, col, key, titulo, meta: m };
}
// Guarda el dossier en la biblioteca y lo pone en su colección (la crea si no existe).
async function guardarDossier(A, opts) {
  const dir = await VROOT.getDirectoryHandle('dossiers', { create: true });
  let name = A.sl + '.html', k = 2; while (items.some(x => x.path === 'dossiers/' + name)) name = A.sl + '-' + k++ + '.html';
  const w = await (await dir.getFileHandle(name, { create: true })).createWritable(); await w.write(A.html); await w.close();
  const path = 'dossiers/' + name;
  // colección
  let id = sslug(A.col);
  const ex = (serCfg.custom || []).find(c => c.id === id || sslug(c.name) === id), dcol = (A.meta.descripcioncoleccion || A.meta.descripcion || '').trim().slice(0, 140);
  if (ex) { id = ex.id; if (!ex.desc && dcol) ex.desc = dcol; }
  else {
    const h = [...id].reduce((a, ch) => (a * 31 + ch.charCodeAt(0)) >>> 0, 0);
    const pi = PALETAS.findIndex(p => sslug(p[0]) === sslug(A.meta.color || '')), p = PALETAS[pi >= 0 ? pi : h % PALETAS.length];
    const ic = ICONOS.find(x => sslug(x[0]) === sslug(A.meta.icono || '') || sslug(x[1]) === sslug(A.meta.icono || ''));
    serCfg.custom = (serCfg.custom || []).concat({ id, name: A.col, desc: dcol, art: ic ? ic[0] : ICONOS[h % ICONOS.length][0], bg: p[1], c1: p[2], c2: p[3] });
  }
  serCfg.assign[path] = { s: id, o: items.filter(x => serieOf(x) === id).length };
  store(SER, serCfg);
  if (!(opts && opts.ejemplo)) { const g = guia(); g.nuevo = path; g.pasos = g.pasos || {}; g.pasos.pegar = g.pasos.pegar || Date.now(); store(GK, g); }
  try { if (navigator.storage && navigator.storage.persist) navigator.storage.persist(); } catch (e) {}
  await syncNow(true);
  return path;
}
async function instalarEjemplo() {
  const g = guia(); if (g.ejemplo) return; g.ejemplo = Date.now(); store(GK, g);
  try { const R = leerRespuesta($('mdEjemplo').textContent); const A = armarDossier(R, { ejemplo: true }); await guardarDossier(A, { ejemplo: true }); } catch (e) { console.error(e); }
}

// ----- El prompt: todo lo que la IA necesita para no equivocarse -----
const PARA = { examen: 'para preparar un examen o una clase', trabajo: 'para aplicarlo en mi trabajo', curiosidad: 'por curiosidad, para entenderlo a fondo', investigar: 'para investigar el tema' };
const PARA_FOCO = { examen: 'Prioriza los conceptos que suelen evaluarse, con definiciones claras y ejemplos; las preguntas finales deben servir de repaso tipo examen.', trabajo: 'Prioriza la aplicación práctica: casos, situaciones reales y cómo usar cada idea; las preguntas finales deben llevar el tema a situaciones concretas.', curiosidad: 'Prioriza la comprensión profunda y el porqué de las cosas, con historia y contexto; las preguntas finales deben invitar a reflexionar.', investigar: 'Prioriza el estado de la evidencia: autores clave, estudios, debates abiertos y nivel de consenso; las preguntas finales deben abrir líneas de investigación.' };
const NIVEL = { nada: 'No sé nada del tema todavía: explica cada concepto desde cero, sin dar nada por sabido, y define cada término técnico la primera vez que aparezca.', algo: 'Sé algo del tema: puedes partir de lo básico rápido, pero explica con profundidad los conceptos intermedios.', bastante: 'Ya sé bastante del tema: ve a los matices, los debates y los detalles que un libro introductorio omite.' };
// [partes, palabras por parte, ilustraciones mínimo, máximo]: más largo el dossier, más figuras, pero nunca más de una por parte
const EXT = { corto: [3, '350 a 500', 1, 2], medio: [5, '500 a 700', 2, 4], largo: [7, '700 a 900', 3, 6] };
function armarPrompt(o) {
  const ext = EXT[o.extension] || EXT.medio, nombre = AJ.nombre || '';
  const bib = (o.bib || []).length ? `\n\nBIBLIOGRAFÍA DE REFERENCIA\nBasa el dossier principalmente en estos documentos que te comparto. Cítalos en APA cuando los uses y agrégalos a las referencias:\n` + o.bib.map((b, i) => `<<< DOCUMENTO ${i + 1}: ${b.nombre}${b.recortado ? ' (extracto)' : ''}\n${b.texto}\n>>>`).join('\n') : '';
  const misNotas = (o.misNotas || '').trim() ? `\n\nMIS NOTAS (ideas, clases, entrevistas o reflexiones que tomé)\nConvierte estas notas en un dossier: ordénalas, explica a fondo los conceptos que aparecen, corrige lo que esté impreciso, complétalas con las teorías y autores que se relacionan con ellas y responde las preguntas que dejé abiertas.\n<<<\n${o.misNotas.trim()}\n>>>` : '';
  const notas = o.notas ? `\n\nCONTEXTO: MIS NOTAS DE UN DOSSIER ANTERIOR\nQuiero ampliar lo que ya leí. Estas son mis notas (resaltados, comentarios y respuestas). Úsalas para profundizar en lo que me interesó, resolver mis dudas y no repetir lo que ya está claro:\n<<<\n${o.notas}\n>>>` : '';
  const extra = (o.extra || '').trim() ? `\n\nINDICACIONES ADICIONALES (inclúyelas en el dossier):\n<<<\n${o.extra.trim()}\n>>>` : '';
  const pf = perfil() || {}, FORM = { colegio: 'estudiante de colegio', tecnico: 'formación técnica o tecnológica', pregrado: 'estudiante universitario de pregrado', profesional: 'profesional graduado', posgrado: 'formación de posgrado (especialización, maestría o doctorado)' };
  const quien = (pf.ocupacion || pf.situacion || pf.formacion || pf.edad) ? `\nPERFIL DE QUIEN LEE: ${[pf.edad ? pf.edad + ' años' : '', ocupDesc(pf), pf.situacion ? '' : FORM[pf.formacion]].filter(Boolean).join('; ')}. Ajusta los ejemplos, el vocabulario y las fuentes a este perfil (no es lo mismo alguien en primer semestre que alguien a punto de graduarse).` : '';
  return `Eres un divulgador experto y riguroso. Vas a escribir un DOSSIER de estudio en español${nombre ? ' para ' + nombre : ''}.

TEMA: ${o.tema}
PROPÓSITO: lo quiero aprender ${PARA[o.para] || PARA.curiosidad}. ${PARA_FOCO[o.para] || PARA_FOCO.curiosidad}
NIVEL: ${NIVEL[o.nivel] || NIVEL.algo}${quien}
EXTENSIÓN: ${ext[0]} partes, de ${ext[1]} palabras cada una. Cada parte debe poder leerse en una sola sesión de estudio.${o.coleccion ? `\nCOLECCIÓN: ${o.coleccion}` : ''}${extra}${misNotas}${bib}${notas}

CÓMO ESCRIBIR
- Explica cada concepto con profundidad y contexto, no lo resumas en una línea. Usa ejemplos concretos.
- Escribe en prosa clara, con conectores entre las ideas.
- Usa solo fuentes reales y verificables. Cita en el texto en formato APA 7 (Autor, año). Si no estás seguro de una fuente, no la inventes: dilo en el texto.
- Cuando algo no tenga consenso entre los expertos, dilo y explica las posturas.
- No escribas HTML, CSS ni código: solo el texto en el formato de abajo. La biblioteca se encarga del diseño y de las herramientas.

FORMATO OBLIGATORIO (respóndeme SOLO con esto, dentro de un único bloque de código markdown):

---
titulo: (título corto y atractivo)
subtitulo: (una línea que diga de qué trata)
coleccion: ${o.coleccion ? o.coleccion : '(un nombre de una a tres palabras para agrupar dossiers del mismo tema)'}
descripcion_coleccion: (UNA frase corta, de máximo 15 palabras, que diga de qué trata la colección. Ejemplo: «De la doctrina militar a tu estrategia personal: niveles, centro de gravedad y éxito».)
icono: (elige el que mejor represente el tema: mente, corazon, hoja, adn, atomo, matraz, planeta, globo, templo, pluma, libro, libros, nota, paleta, monedas, grafica, codigo, engranaje, balanza, brujula, montana, faro, llave, lampara, reloj, pulso, peon)
color: (elige uno: Oliva, Terracota, Ocre, Verde azulado, Pizarra, Pardo, Ciruela, Musgo, Vino, Carbón, Índigo, Cobre, Azul noche, Salvia)
tipo: dossier
gancho: (UNA frase de máximo 12 palabras que invite a leer y prometa algo concreto que la persona va a entender. Puede ser una pregunta. Sin números, sin minutos, sin cantidad de partes ni de preguntas.)
resumen: (dos o tres frases con la idea general del dossier)
---

(Un párrafo de introducción que enganche y diga qué se va a aprender.)

## (Título de la parte 1)
Resumen: (una frase con la idea central de esta parte)

(Texto de la parte. Puedes usar ### subtítulos, listas con -, tablas con | y recuadros que empiecen con > **Idea clave.**)

(Cuando ayude a entender, agrega un mapa conceptual o un diagrama en Mermaid, con tildes en lugar de comillas invertidas, y una línea «Figura: …» debajo:)
~~~mermaid
flowchart TD
  A[Concepto central] --> B[Idea 1]
  A --> C[Idea 2]
~~~
Figura: (qué muestra el diagrama)

## (Título de la parte 2)
Resumen: (…)

(…y así hasta completar ${ext[0]} partes.)

## Preguntas para ti
### Preguntas abiertas
1. (pregunta que obligue a recordar sin mirar el texto)
2. (otra pregunta para recordar o explicar con sus palabras)
3. (pregunta que conecte el tema con la experiencia de la persona)
4. (pregunta para aplicar o llevar el tema a su vida)
### Opción múltiple
1. (pregunta)
   - [ ] (opción incorrecta) :: (por qué no es correcta, en una frase)
   - [x] (opción correcta) :: (por qué sí es la correcta, en una frase)
   - [ ] (opción incorrecta) :: (por qué no es correcta)
   - [ ] (opción incorrecta) :: (por qué no es correcta)
2. (otra pregunta, también con 4 opciones y una sola correcta)

## Tarjetas
### 1
1. {verde} (pregunta corta sobre la parte 1)
   - [x] (respuesta correcta)
   - [ ] (distractor creíble)
   - [ ] (distractor creíble)
   - [ ] (distractor creíble)
   Por qué: (explicación breve de la respuesta correcta, en una frase)
2. {amarillo} (…)
(…6 tarjetas por parte: 2 {verde}, 2 {amarillo} y 2 {rojo}…)
### 2
(…y así con cada parte, usando su número.)

## Referencias
- (referencia completa en APA 7, una por línea, con DOI o enlace cuando exista)

REGLAS DEL FORMATO
- Cada parte empieza con «## » seguido solo de su título (sin «Parte 1»: la numeración la pone la biblioteca).
- La línea «Resumen:» va justo debajo del título de cada parte.
- Las secciones «## Preguntas para ti», «## Tarjetas» y «## Referencias» van al final, en ese orden y con esos nombres exactos.
- En «Preguntas para ti» van exactamente 4 preguntas abiertas y 2 de opción múltiple, nunca más. Cada pregunta de opción múltiple tiene 4 opciones con una sola correcta marcada con [x] (cambia su posición entre preguntas), y cada opción lleva después de «::» una explicación breve de por qué es o no es correcta.
- En «## Tarjetas» van exactamente 6 tarjetas por parte, agrupadas con «### » y el número de la parte (1, 2, 3…). Cada tarjeta lleva su dificultad entre llaves: 2 {verde} (recordar un dato o una definición), 2 {amarillo} (entender una relación o un porqué) y 2 {rojo} (aplicar la idea a un caso o distinguir conceptos parecidos). Cada una tiene 4 opciones cortas con una sola correcta marcada con [x]; los 3 distractores deben ser creíbles para quien no leyó bien (errores comunes o ideas cercanas), nunca absurdos ni obvios, y de largo parecido a la correcta. Debajo va «Por qué:» con una explicación de una frase. Las tarjetas solo preguntan lo que dice su parte, sin adelantar partes siguientes.
- Incluye entre ${ext[2]} y ${ext[3]} ilustraciones en todo el dossier (nunca más de una por parte), según lo que de verdad necesite el tema (mapas conceptuales, procesos, líneas de tiempo o comparaciones), solo donde de verdad aclaren. Usa flowchart, mindmap o timeline de Mermaid, con textos cortos y sin caracteres especiales como paréntesis o comillas dentro de los nodos. Si el tema tiene datos que cambian (por ejemplo, algo que sube o baja con el tiempo), usa xychart-beta con una sola línea, el eje x entre corchetes con los textos entre comillas, y el eje y con su nombre y su rango. No agregues colores, estilos, classDef ni %%{init}: la biblioteca pone los colores y la letra del estilo de lectura. Encierra cada diagrama entre líneas «~~~mermaid» y «~~~» (con tildes, nunca con comillas invertidas).
- No agregues nada antes de las líneas «---» ni después de las referencias.`;
}
const perfilPrompt = () => { const p = perfil() || {}; return armarPrompt({ tema: p.tema || 'un tema que me interese', para: p.para, nivel: p.nivel, extension: p.tiempo === '15' ? 'corto' : p.tiempo === '45' || p.tiempo === '60' ? 'largo' : 'medio' }); };
async function copiar(t) {
  try { await navigator.clipboard.writeText(t); return true; } catch (e) {
    const ta = document.createElement('textarea'); ta.value = t; ta.style.cssText = 'position:fixed;opacity:0;top:0'; document.body.appendChild(ta); ta.select(); let ok = false; try { ok = document.execCommand('copy'); } catch (er) {} ta.remove(); return ok;
  }
}

// ----- Encuesta inicial (7 preguntas, una por pantalla) -----
// Situación: si pide un número (semestre o grado), aparece una segunda lista
const SIT = [
  ['colegio', 'Estudio en el colegio', 'grado', 11, 'Opcional: tu colegio o la materia que más te gusta'],
  ['tecnico', 'Estudio un técnico o tecnología', 'semestre', 12, 'Tu programa, por ejemplo: Técnico en contabilidad'],
  ['universidad', 'Estudio en la universidad', 'semestre', 12, 'Tu carrera, por ejemplo: Psicología'],
  ['posgrado', 'Estudio un posgrado', 'semestre', 12, 'Tu posgrado, por ejemplo: Maestría en educación'],
  ['estudiotrabajo', 'Estudio y trabajo', 'semestre', 12, 'Qué estudias, por ejemplo: Psicología'],
  ['trabajo', 'Trabajo', '', 0, 'Tu profesión u oficio, por ejemplo: Contadora'],
  ['termine', 'Ya terminé mis estudios', '', 0, 'Qué estudiaste, por ejemplo: Ingeniería de sistemas'],
  ['busco', 'Estoy buscando empleo', '', 0, 'Tu profesión u oficio'],
  ['otro', 'Otra situación', '', 0, 'Cuéntanos a qué te dedicas']
];
const sitDe = k => SIT.find(x => x[0] === k);
const ordinal = n => n + '.º';
// Texto del perfil para el prompt: «Estudio en la universidad: Psicología, 8.º semestre»
function ocupDesc(p) {
  const s = sitDe(p.situacion); if (!s) return p.ocupacion || '';
  const per = s[2] && p.periodo ? ordinal(p.periodo) + ' ' + s[2] : '';
  return s[1] + ([p.ocupacion, per].filter(Boolean).length ? ': ' + [p.ocupacion, per].filter(Boolean).join(', ') : '') + (s[0] === 'estudiotrabajo' && p.trabajo ? '; trabaja como ' + p.trabajo : '');
}
const ENC = { i: 0, r: {} };
const ENC_Q = [
  { k: 'nombre', t: 'Hola. ¿Cómo te llamas?', s: 'Así te saludaremos cada vez que vuelvas.', tipo: 'texto', ph: 'Tu nombre' },
  { k: 'edad', t: n => '¿Cuántos años tienes' + (n ? ', ' + n : '') + '?', s: 'Solo el número. Así el tono y los ejemplos se ajustan a tu edad.', tipo: 'num', ph: 'Tu edad' },
  { k: 'ocupacion', t: n => '¿A qué te dedicas' + (n ? ', ' + n : '') + '?', s: 'Elige tu situación y cuéntanos qué estudias o en qué trabajas. Así los ejemplos y el vocabulario se ajustan a ti.', tipo: 'ocup' },
  { k: 'tema', t: n => '¿Qué quieres aprender' + (n ? ', ' + n : '') + '?', s: 'Con esto preparamos tu primer dossier. Puedes cambiarlo cuando quieras.', tipo: 'texto', ph: 'Por ejemplo: cómo funciona la memoria', chips: ['Historia de Colombia', 'Finanzas personales', 'Cómo funciona el cerebro', 'Estrategia', 'Filosofía estoica', 'Programación desde cero'] },
  { k: 'para', t: '¿Para qué lo quieres aprender?', s: 'Cambia el enfoque del dossier y el tipo de preguntas del final.', tipo: 'opc', op: [['examen', 'Para un examen o una clase'], ['trabajo', 'Para mi trabajo'], ['curiosidad', 'Por curiosidad'], ['investigar', 'Para investigar']] },
  { k: 'nivel', t: '¿Cuánto sabes del tema?', s: 'Así el dossier empieza donde tú estás, ni antes ni después.', tipo: 'opc', op: [['nada', 'Nada todavía'], ['algo', 'Algo'], ['bastante', 'Bastante']] },
  { k: 'tiempo', t: '¿Cuánto tiempo sueles tener para estudiar?', s: 'Ajusta tu pomodoro y lo largo de cada parte.', tipo: 'opc', op: [['15', '15 minutos'], ['25', '25 minutos'], ['45', '45 minutos'], ['60', '1 hora o más']] }
];
function encRender() {
  const q = ENC_Q[ENC.i], n = ENC.r.nombre || '', v = ENC.r[q.k] || '';
  const tt = typeof q.t === 'function' ? q.t(n) : q.t;
  $('encBox').innerHTML = `<div class="enc-p">${ENC_Q.map((_, i) => `<i class="${i <= ENC.i ? 'on' : ''}"></i>`).join('')}</div>
    <p class="enc-k">Pregunta ${ENC.i + 1} de ${ENC_Q.length}</p><h2>${esc(tt)}</h2><p class="enc-s">${esc(q.s)}</p>
    ${q.tipo === 'num' ? `<input class="enc-in enc-num" id="encIn" type="number" inputmode="numeric" min="5" max="110" step="1" placeholder="${esc(q.ph)}" value="${esc(v)}" autocomplete="off">`
      : q.tipo === 'ocup' ? encOcupHtml()
      : q.tipo === 'texto' ? `<input class="enc-in" id="encIn" type="text" maxlength="${q.k === 'nombre' ? 40 : 160}" placeholder="${esc(q.ph)}" value="${esc(v)}" autocomplete="off">${q.chips ? `<div class="enc-chips">${q.chips.map(c => `<button type="button" data-ch="${esc(c)}">${esc(c)}</button>`).join('')}</div>` : ''}`
      : `<div class="enc-ops">${q.op.map(([k, l]) => `<button type="button" class="${v === k ? 'on' : ''}" data-op="${k}">${esc(l)}</button>`).join('')}</div>`}
    <div class="enc-b"><button type="button" class="enc-back" id="encBack"${ENC.i ? '' : ' hidden'}>← Atrás</button><button type="button" class="enc-go" id="encGo">${ENC.i === ENC_Q.length - 1 ? 'Empezar' : 'Continuar'}</button></div>`;
  encValid(); const inp = q.tipo === 'ocup' ? (ENC.r.situacion ? null : $('encSit')) : $('encIn'); if (inp) setTimeout(() => inp.focus(), 60);
}
function encOcupHtml() {
  const r = ENC.r, s = sitDe(r.situacion);
  return `<div class="enc-oc"><select class="enc-in enc-sel" id="encSit"><option value="">Elige tu situación…</option>${SIT.map(x => `<option value="${x[0]}"${r.situacion === x[0] ? ' selected' : ''}>${esc(x[1])}</option>`).join('')}</select>
    <div class="enc-oc2"${s ? '' : ' hidden'}><input class="enc-in" id="encIn" type="text" maxlength="120" placeholder="${esc(s ? s[4] : '')}" value="${esc(r.ocupacion || '')}" autocomplete="off">
    ${s && s[2] ? `<select class="enc-in enc-sel enc-per" id="encPer"><option value="">${s[2] === 'grado' ? 'Grado' : 'Semestre'}…</option>${Array.from({ length: s[3] }, (_, i) => `<option value="${i + 1}"${String(r.periodo) === String(i + 1) ? ' selected' : ''}>${ordinal(i + 1)} ${s[2]}</option>`).join('')}</select>` : ''}</div>
    ${s && s[0] === 'estudiotrabajo' ? `<input class="enc-in enc-tr" id="encTr" type="text" maxlength="120" placeholder="En qué trabajas, por ejemplo: Auxiliar contable" value="${esc(r.trabajo || '')}" autocomplete="off">` : ''}</div>`;
}
function encLeer() {
  const q = ENC_Q[ENC.i];
  if (q.tipo === 'texto') ENC.r[q.k] = $('encIn').value.trim();
  if (q.tipo === 'num') { const n = parseInt($('encIn').value, 10); ENC.r[q.k] = n >= 5 && n <= 110 ? String(n) : ''; }
  if (q.tipo === 'ocup') { ENC.r.situacion = $('encSit').value; ENC.r.ocupacion = $('encIn') ? $('encIn').value.trim() : ''; ENC.r.periodo = $('encPer') ? $('encPer').value : ''; ENC.r.trabajo = $('encTr') ? $('encTr').value.trim() : ''; }
}
function encListo() {
  const q = ENC_Q[ENC.i];
  if (q.tipo === 'num') { const t = $('encIn') ? $('encIn').value.trim() : ''; return /^\d{1,3}$/.test(t) && +t >= 5 && +t <= 110; }
  if (q.tipo === 'ocup') { const s = sitDe($('encSit').value); if (!s) return false; const tx = $('encIn') ? $('encIn').value.trim() : ''; if (s[0] !== 'colegio' && !tx) return false; if (s[2] && !($('encPer') && $('encPer').value)) return false; if (s[0] === 'estudiotrabajo' && !($('encTr') && $('encTr').value.trim())) return false; return true; }
  return !!(q.tipo === 'texto' ? ($('encIn') ? $('encIn').value.trim() : '') : ENC.r[q.k]);
}
function encValid() { $('encGo').disabled = !encListo(); }
async function encFin(epica) {
  const primera = !perfil();
  const r = ENC.r; store(PK, Object.assign({ ts: Date.now() }, r));
  AJ.nombre = (r.nombre || '').trim(); store(AJK, AJ);
  try { const PM = JSON.parse(localStorage.getItem('autodidacta-pomodoro-v1') || '{}'); const m = { 15: [15, 5], 25: [25, 5], 45: [45, 10], 60: [50, 10] }[r.tiempo]; if (m) { PM.dur = m[0]; PM.desc = m[1]; localStorage.setItem('autodidacta-pomodoro-v1', JSON.stringify(PM)); } } catch (e) {}
  if (epica && primera && !matchMedia('(prefers-reduced-motion: reduce)').matches) { await entradaEpica(r.nombre); return; }
  $('enc').classList.add('out'); setTimeout(() => { $('enc').hidden = true; $('enc').classList.remove('out'); }, 450);
  document.documentElement.classList.remove('encuesta');
  await instalarEjemplo(); renderView();
  toast('Listo' + (AJ.nombre ? ', ' + AJ.nombre : '') + '. Tu primer prompt ya está preparado.');
}
function encNext() {
  if (!encListo()) return; encLeer();
  if (ENC.i < ENC_Q.length - 1) { ENC.i++; encRender(); } else encFin(true);
}
// La primera vez que se entra a la biblioteca: un círculo dorado que crece desde «Empezar», una lluvia de chispas,
// el saludo que se arma letra por letra y la biblioteca que aparece por capas. Un clic lo salta.
function entradaEpica(nombre) {
  return new Promise(res => {
    const go = $('encGo'), bx = go ? go.getBoundingClientRect() : { left: innerWidth / 2, top: innerHeight / 2, width: 0, height: 0 };
    const cx = bx.left + bx.width / 2, cy = bx.top + bx.height / 2, R = Math.hypot(Math.max(cx, innerWidth - cx), Math.max(cy, innerHeight - cy)) + 40;
    const ov = document.createElement('div'); ov.className = 'epi'; ov.style.setProperty('--cx', cx + 'px'); ov.style.setProperty('--cy', cy + 'px'); ov.style.setProperty('--r', R + 'px');
    const saludo = nombre ? 'Hola, ' + nombre + '.' : 'Hola.';
    const letras = t => [...t].map((c, i) => `<span style="--i:${i}">${c === ' ' ? '&nbsp;' : esc(c)}</span>`).join('');
    ov.innerHTML = `<div class="epi-c"></div><canvas class="epi-k"></canvas><div class="epi-t"><svg class="epi-ins" viewBox="0 0 64 64" aria-hidden="true"><circle cx="32" cy="32" r="29" fill="none" stroke="currentColor" stroke-width="2.2" pathLength="1"/><path d="M18 22c5-2 10-2 14 1v22c-4-3-9-3-14-1zM46 22c-5-2-10-2-14 1v22c4-3 9-3 14-1z" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linejoin="round" pathLength="1"/></svg><p class="epi-k1">Tu biblioteca está lista</p><h1>${letras(saludo)}</h1><i class="epi-l"></i><p class="epi-s">Empieza el camino de aprender a tu manera.</p></div>`;
    document.body.appendChild(ov);
    if (go) go.classList.add('epi-go');
    // chispas doradas
    const cv = ov.querySelector('canvas'), dpr = Math.min(2, devicePixelRatio || 1); cv.width = innerWidth * dpr; cv.height = innerHeight * dpr; const g = cv.getContext('2d'); g.scale(dpr, dpr);
    const P = [], COL = ['#f6dc8f', '#e2bd63', '#c9963a', '#fff1c7'];
    const lluvia = (x, y, n, v) => { for (let i = 0; i < n; i++) { const a = Math.random() * Math.PI * 2, s = v * (0.35 + Math.random()); P.push({ x, y, vx: Math.cos(a) * s, vy: Math.sin(a) * s - 2, r: 1.2 + Math.random() * 2.6, v: 1, c: COL[i % 4], gir: Math.random() * 6 }); } };
    let t0 = performance.now(), vivo = true;
    (function cuadro(t) {
      if (!vivo) return; g.clearRect(0, 0, innerWidth, innerHeight);
      for (const p of P) { p.vy += 0.09; p.vx *= 0.985; p.vy *= 0.985; p.x += p.vx; p.y += p.vy; p.v -= 0.0085; if (p.v <= 0) continue; g.globalAlpha = Math.min(1, p.v * 1.4); g.fillStyle = p.c; g.beginPath(); g.arc(p.x, p.y, p.r * (0.6 + 0.4 * Math.sin(t / 90 + p.gir)), 0, 7); g.fill(); }
      requestAnimationFrame(cuadro);
    })(t0);
    setTimeout(() => lluvia(cx, cy, 90, 9), 120);
    setTimeout(() => lluvia(innerWidth / 2, innerHeight * 0.42, 160, 13), 900);
    requestAnimationFrame(() => ov.classList.add('on'));
    // por debajo: se prepara la biblioteca
    setTimeout(async () => { $('enc').hidden = true; document.documentElement.classList.remove('encuesta'); if (go) go.classList.remove('epi-go'); await instalarEjemplo(); renderView(); }, 700);
    let hecho = false;
    const fin = () => { if (hecho) return; hecho = true; document.documentElement.classList.add('epi-entra'); ov.classList.add('sale');
      setTimeout(() => { vivo = false; ov.remove(); }, 1100); setTimeout(() => document.documentElement.classList.remove('epi-entra'), 2200);
      setTimeout(() => toast('Listo' + (AJ.nombre ? ', ' + AJ.nombre : '') + '. Tu primer prompt ya está preparado.'), 1300); res(); };
    const tFin = setTimeout(fin, 3900);
    ov.addEventListener('click', () => { if (performance.now() - t0 > 800) { clearTimeout(tFin); fin(); } });
  });
}
// La primera vez la encuesta es obligatoria (así no se pierde la entrada de bienvenida); al volver a abrirla desde «?», se puede cerrar sin cambios
function encAbrir() { ENC.i = 0; ENC.r = Object.assign({}, perfil() || {}); $('encSkip').hidden = !perfil(); $('encSkip').textContent = 'Cerrar sin cambios'; $('enc').hidden = false; document.documentElement.classList.add('encuesta'); encRender(); }
$('enc').addEventListener('click', e => {
  const op = e.target.closest('[data-op]'); if (op) { ENC.r[ENC_Q[ENC.i].k] = op.dataset.op; encRender(); setTimeout(encNext, 180); return; }
  const ch = e.target.closest('[data-ch]'); if (ch) { $('encIn').value = ch.dataset.ch; encValid(); $('encIn').focus(); return; }
  if (e.target.closest('#encGo')) encNext();
  if (e.target.closest('#encBack')) { encLeer(); ENC.i = Math.max(0, ENC.i - 1); encRender(); }
  if (e.target.closest('#encSkip') && perfil()) { $('enc').classList.add('out'); setTimeout(() => { $('enc').hidden = true; $('enc').classList.remove('out'); }, 450); document.documentElement.classList.remove('encuesta'); return; }
  if (e.target.closest('#encSkip')) { ENC.r = Object.assign({ nombre: '', edad: '', situacion: '', periodo: '', trabajo: '', ocupacion: '', formacion: '', tema: '', para: 'curiosidad', nivel: 'algo', tiempo: '25' }, ENC.r); encFin(); }
});
$('enc').addEventListener('input', e => { if (e.target.id === 'encIn' || e.target.id === 'encPer' || e.target.id === 'encTr') encValid(); });
$('enc').addEventListener('change', e => {
  if (e.target.id === 'encSit') { const tx = $('encIn') ? $('encIn').value : ''; if ($('encTr')) ENC.r.trabajo = $('encTr').value; ENC.r.situacion = e.target.value; ENC.r.ocupacion = tx; ENC.r.periodo = ''; encRender(); const i = $('encIn'); if (i && e.target.value) setTimeout(() => i.focus(), 60); }
  if (e.target.id === 'encPer') encValid();
});
$('enc').addEventListener('keydown', e => { if (e.key === 'Enter' && (e.target.id === 'encIn' || e.target.id === 'encTr')) { e.preventDefault(); encNext(); } });

// ----- Diálogo «Crear dossier»: describir → copiar prompt → pegar respuesta -----
const CRD = { paso: 1, o: {} };
const BIB_MAX = 40000, BIB_TOTAL = 90000;
async function textoDocx(f) {
  const E = await unzipEntries(await f.arrayBuffer()), doc = E.find(x => x.name === 'word/document.xml'); if (!doc) throw new Error('docx');
  const xml = new TextDecoder().decode(doc.data);
  return xml.replace(/<w:p[ >][\s\S]*?<\/w:p>/g, p => p.replace(/<w:tab\/>/g, '\t').replace(/<[^>]+>/g, '') + '\n').replace(/<[^>]+>/g, '').replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&quot;/g, '"').replace(/&apos;/g, "'").replace(/&amp;/g, '&').replace(/\n{3,}/g, '\n\n').trim();
}
let PDFJS = null;
function cargarPdfjs() {
  if (PDFJS) return PDFJS;
  PDFJS = new Promise((ok, ko) => { const sc = document.createElement('script'); sc.src = 'https://cdn.jsdelivr.net/npm/pdfjs-dist@3.11.174/build/pdf.min.js'; sc.onload = () => { try { window.pdfjsLib.GlobalWorkerOptions.workerSrc = 'https://cdn.jsdelivr.net/npm/pdfjs-dist@3.11.174/build/pdf.worker.min.js'; ok(window.pdfjsLib); } catch (er) { ko(er); } }; sc.onerror = () => { PDFJS = null; ko(new Error('red')); }; document.head.appendChild(sc); });
  return PDFJS;
}
async function textoPdf(f) {
  const lib = await cargarPdfjs(), pdf = await lib.getDocument({ data: new Uint8Array(await f.arrayBuffer()) }).promise; let t = '';
  for (let i = 1; i <= pdf.numPages && t.length < BIB_MAX * 1.2; i++) { const c = await (await pdf.getPage(i)).getTextContent(); t += c.items.map(x => x.str + (x.hasEOL ? '\n' : ' ')).join('') + '\n\n'; }
  return t.replace(/[ \t]+\n/g, '\n').replace(/\n{3,}/g, '\n\n').trim();
}
async function agregarBib(f) {
  CRD.o.bib = CRD.o.bib || []; CRD.leyendo = true; crdRender();
  try {
    let t = /\.docx$/i.test(f.name) ? await textoDocx(f) : /\.pdf$/i.test(f.name) ? await textoPdf(f) : null;
    if (t === null) { toast('Solo se pueden agregar archivos .pdf o .docx.'); return; }
    if (t.replace(/\s/g, '').length < 200) { toast('No encontré texto en «' + f.name + '». Si es un PDF escaneado, no tiene texto que leer.'); return; }
    const usado = CRD.o.bib.reduce((a, b) => a + b.texto.length, 0), cupo = Math.max(0, Math.min(BIB_MAX, BIB_TOTAL - usado));
    if (cupo < 2000) { toast('Ya hay suficiente bibliografía para un solo prompt. Quita un documento para agregar otro.'); return; }
    CRD.o.bib = CRD.o.bib.filter(b => b.nombre !== f.name).concat({ nombre: f.name, texto: t.slice(0, cupo), recortado: t.length > cupo });
    toast('«' + f.name + '» agregado a la bibliografía.');
  } catch (er) { console.error(er); toast(/\.pdf$/i.test(f.name) ? 'No pude leer el PDF. Revisa tu conexión a internet: el lector de PDF se descarga la primera vez.' : 'No pude leer «' + f.name + '».'); }
  finally { CRD.leyendo = false; }
}
function crdAbrir(paso) {
  const p = perfil() || {};
  CRD.o = Object.assign({ tema: '', para: p.para || 'curiosidad', nivel: p.nivel || 'algo', extension: p.tiempo === '15' ? 'corto' : p.tiempo === '45' || p.tiempo === '60' ? 'largo' : 'medio', coleccion: '', base: '' }, CRD.o.tema || CRD.o.misNotas ? CRD.o : {});
  if (!CRD.o.tema && !userDs(items).length && p.tema) CRD.o.tema = p.tema;
  CRD.o.extra = CRD.o.extra || ''; CRD.o.bib = CRD.o.bib || [];
  CRD.paso = paso || 1; crdRender(); $('crd').showModal();
}
function crdRender() {
  const o = CRD.o, ds = withN().filter(x => x.dossier), cols = seriesList().map(s => s.def.name).filter(n => n !== 'Otros');
  const seg = (k, ops) => `<div class="cr-seg">${ops.map(([v, l]) => `<button type="button" data-k="${k}" data-v="${v}" class="${o[k] === v ? 'on' : ''}">${l}</button>`).join('')}</div>`;
  $('crdTabs').innerHTML = `<button type="button" data-paso="1" class="${CRD.paso === 1 ? 'on' : ''}"><i>1</i>Describe tu dossier</button><button type="button" data-paso="2" class="${CRD.paso === 2 ? 'on' : ''}"><i>2</i>Pega la respuesta de tu IA</button>`;
  $('crdBody').innerHTML = CRD.paso === 1 ? `
    ${o.misNotas ? `<div class="cr-mn${CRD.mnAnim ? ' entra' : ''}" id="crMn"><div class="cr-mn-h"><span class="cr-mn-ic"><svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M4 20h4l10.5-10.5a2.1 2.1 0 0 0-4-4L4 16v4z"/></svg></span><div><b>${o.misNotasN > 1 ? o.misNotasN + ' notas de tu bloc' : 'Una nota de tu bloc'} van en el prompt</b><small>La IA las ordena, las explica a fondo y las amplía con teorías relacionadas.</small></div></div>
      <div class="cr-mn-b"><button type="button" data-mn="ver">${CRD.mnVer ? 'Ocultar' : 'Ver notas'}</button><button type="button" data-mn="mas">+ Agregar más</button><button type="button" data-mn="quitar">Quitar notas</button></div>${CRD.mnVer ? `<pre class="cr-mn-tx">${esc(o.misNotas)}</pre>` : ''}</div>` : ''}
    <label class="cr-f"><span>¿Sobre qué quieres aprender?</span><input id="crTema" type="text" maxlength="200" placeholder="Por ejemplo: la Revolución francesa" value="${esc(o.tema)}"></label>
    <div class="cr-f"><span>¿Para qué?</span>${seg('para', [['examen', 'Examen o clase'], ['trabajo', 'Trabajo'], ['curiosidad', 'Curiosidad'], ['investigar', 'Investigar']])}</div>
    <div class="cr-f"><span>¿Cuánto sabes del tema?</span>${seg('nivel', [['nada', 'Nada todavía'], ['algo', 'Algo'], ['bastante', 'Bastante']])}</div>
    <div class="cr-f"><span>Profundidad</span>${seg('extension', [['corto', 'Breve · 3 partes'], ['medio', 'Media · 5 partes'], ['largo', 'A fondo · 7 partes']])}</div>
    <label class="cr-f"><span>¿Quieres que incluya algo más? <small>(opcional)</small></span><textarea id="crExtra" class="cr-extra" placeholder="Pega aquí ideas, temas, autores o preguntas que quieras que el dossier cubra. También puedes pegar un índice o apuntes de clase.">${esc(o.extra || '')}</textarea></label>
    <div class="cr-f"><span>Bibliografía <small>(opcional · PDF o Word)</small><i class="cr-q" tabindex="0" data-tip="Sube tus lecturas en .pdf o .docx. La biblioteca extrae su texto y lo agrega al prompt para que la IA base el dossier en ellas y las cite. Si un documento es muy largo, se usa un extracto. Los PDF escaneados (fotos de páginas) no tienen texto que leer.">?</i></span>
      <div class="cr-bib">${(o.bib || []).map((b, i) => `<span class="cr-file"><svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true"><path d="M6 2.8h8l4 4v14.4H6z" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linejoin="round"/><path d="M14 2.8v4h4" fill="none" stroke="currentColor" stroke-width="1.7"/></svg><span><b>${esc(b.nombre)}</b><small>${fmtNum(b.texto.length)} caracteres${b.recortado ? ' · se usará un extracto' : ''}</small></span><button type="button" data-bibx="${i}" aria-label="Quitar">✕</button></span>`).join('')}<button type="button" class="cr-add" id="crBibAdd">${CRD.leyendo ? 'Leyendo…' : '+ Agregar PDF o Word'}</button><input type="file" id="crBibFile" accept=".pdf,.docx,application/pdf,application/vnd.openxmlformats-officedocument.wordprocessingml.document" multiple hidden></div></div>
    <div class="cr-2"><label class="cr-f"><span>Colección <small>(opcional)</small><i class="cr-q" tabindex="0" data-tip="Agrupa los dossiers de un mismo tema, como los tomos de una serie. Si escribes una que ya existe, el dossier entra ahí y se lee en orden con los demás. Si la dejas vacía, la IA propone un nombre.">?</i></span><select id="crColSel"><option value="">La IA propone una</option>${cols.map(c => `<option value="${esc(c)}"${o.colSel === c ? ' selected' : ''}>${esc(c)}</option>`).join('')}<option value="__nueva"${o.colSel === '__nueva' ? ' selected' : ''}>Nueva colección…</option></select>${o.colSel === '__nueva' ? `<input id="crCol" class="cr-colnew" type="text" maxlength="40" placeholder="Nombre de la nueva colección" value="${esc(o.colNew || '')}">` : ''}</label>
    <label class="cr-f"><span>Ampliar a partir de mis notas <small>(opcional)</small><i class="cr-q" tabindex="0" data-tip="Le pasa a la IA tus resaltados, comentarios y respuestas de un dossier que ya leíste. Así el nuevo profundiza en lo que te interesó y resuelve tus dudas, en lugar de repetir lo que ya sabes.">?</i></span><select id="crBase"><option value="">No, empezar de cero</option>${ds.filter(x => x.n && (x.n.hl || x.n.ans || x.n.gen)).map(x => `<option value="${esc(x.path)}"${o.base === x.path ? ' selected' : ''}>${esc(x.title)} · ${pl(x.n.hl + x.n.ans + (x.n.gen ? 1 : 0), 'nota', 'notas')}</option>`).join('')}</select></label></div>
    <div class="cr-foot"><p id="crHint">${o.tema.trim() ? 'Listo. Copia el prompt y pégalo en Claude, ChatGPT o la IA que prefieras.' : 'Escribe arriba el tema para continuar.'}</p><button type="button" class="btn pri cr-next" id="crCopy"${o.tema.trim() ? '' : ' disabled'}>Copiar prompt <span aria-hidden="true">→</span></button></div>`
  : `<p class="cr-help">Cuando tu IA termine, copia <b>toda</b> su respuesta y pégala aquí. La biblioteca arma el dossier con todas sus herramientas.</p>
    <textarea id="crPaste" placeholder="Pega aquí la respuesta completa de tu IA…" spellcheck="false"></textarea>
    <div id="crMsg" class="cr-msg" hidden></div>
    <div class="cr-foot"><button type="button" class="btn" id="crBack">← Volver al prompt</button><button type="button" class="btn pri cr-next" id="crMake" disabled>Crear mi dossier <span aria-hidden="true">→</span></button></div>`;
  if (CRD.paso === 1) setTimeout(() => { const t = $('crTema'); if (t && !t.value) t.focus(); }, 60); else setTimeout(() => $('crPaste').focus(), 60);
}
function crdMsg(R) {
  const el = $('crMsg'); if (!R) { el.hidden = true; return; }
  el.hidden = false;
  el.className = 'cr-msg ' + (R.errs.length ? 'err' : 'ok');
  el.innerHTML = R.errs.length ? '<b>Aún no puedo armar el dossier:</b><ul>' + R.errs.map(x => '<li>' + esc(x) + '</li>').join('') + '</ul><p>Asegúrate de copiar la respuesta completa. Si falta algo, pídele a tu IA que respete el formato del prompt.</p>'
    : `<b>«${esc(R.meta.titulo)}»</b> · ${pl(R.parts.length, 'parte', 'partes')}${R.preguntas ? ' · con preguntas' : ''}${R.refs ? ' · con referencias' : ''}${R.warns.length ? '<ul class="w">' + R.warns.map(x => '<li>' + esc(x) + '</li>').join('') + '</ul>' : ''}`;
}
$('crd').addEventListener('click', async e => {
  const mn = e.target.closest('[data-mn]');
  if (mn) {
    const k = mn.dataset.mn;
    if (k === 'ver') { CRD.mnVer = !CRD.mnVer; crdRender(); }
    else if (k === 'quitar') { CRD.o.misNotas = ''; CRD.o.misNotasN = 0; CRD.o.misNotasIds = []; crdRender(); toast('Quité tus notas del prompt.'); }
    else if (k === 'mas') { try { sessionStorage.setItem('autodidacta-notas-elegir', JSON.stringify({ ids: CRD.o.misNotasIds || [], tema: CRD.o.tema || '' })); } catch (er) {} $('crd').close(); if (window.__ir) __ir('#/notas'); }
    return;
  }
  if (e.target === $('crd') || e.target.closest('#crdX')) { $('crd').close(); return; }
  const tb = e.target.closest('[data-paso]'); if (tb) { CRD.paso = +tb.dataset.paso; crdRender(); return; }
  const sg = e.target.closest('[data-k]'); if (sg) { CRD.o[sg.dataset.k] = sg.dataset.v; crdRender(); return; }
  if (e.target.closest('#crCopy')) {
    const o = CRD.o; let notas = '';
    if (o.base) { const it = withN().find(x => x.path === o.base); if (it) notas = oneMd(it); }
    const ok = await copiar(armarPrompt(Object.assign({}, o, { notas })));
    marca('pasos', 'copiar'); toast(ok ? 'Prompt copiado. Pégalo en tu IA y vuelve con su respuesta.' : 'No pude copiar automáticamente. Inténtalo de nuevo.');
    if (ok) { CRD.paso = 2; crdRender(); renderView(); }
    return;
  }
  if (e.target.closest('#crBack')) { CRD.paso = 1; crdRender(); return; }
  if (e.target.closest('#crBibAdd')) { $('crBibFile').click(); return; }
  const bx = e.target.closest('[data-bibx]'); if (bx) { CRD.o.bib.splice(+bx.dataset.bibx, 1); crdRender(); return; }
  if (e.target.closest('#crMake')) {
    const R = leerRespuesta($('crPaste').value); crdMsg(R); if (R.errs.length) return;
    $('crMake').disabled = true; $('crMake').textContent = 'Armando…';
    try { const A = armarDossier(R); await guardarDossier(A); CRD.o = {}; $('crd').close(); renderView(); toast('¡Listo! «' + A.titulo + '» ya está en tu biblioteca.'); const h = $('hero'); if (h) { h.scrollIntoView({ behavior: 'smooth', block: 'center' }); h.classList.add('recien'); setTimeout(() => h.classList.remove('recien'), 2400); } }
    catch (er) { console.error(er); $('crMake').disabled = false; $('crMake').textContent = 'Crear mi dossier'; toast('No pude guardar el dossier. Inténtalo de nuevo.'); }
  }
});
$('crd').addEventListener('input', e => {
  if (e.target.id === 'crTema') { CRD.o.tema = e.target.value; $('crCopy').disabled = !e.target.value.trim(); $('crHint').textContent = e.target.value.trim() ? 'Listo. Copia el prompt y pégalo en Claude, ChatGPT o la IA que prefieras.' : 'Escribe arriba el tema para continuar.'; }
  if (e.target.id === 'crExtra') CRD.o.extra = e.target.value;
  if (e.target.id === 'crCol') { CRD.o.colNew = e.target.value; CRD.o.coleccion = e.target.value.trim(); }
  if (e.target.id === 'crPaste') { clearTimeout(CRD.t); CRD.t = setTimeout(() => { const v = e.target.value.trim(); if (!v) { crdMsg(null); $('crMake').disabled = true; return; } const R = leerRespuesta(v); crdMsg(R); $('crMake').disabled = !!R.errs.length; }, 250); }
});
$('crd').addEventListener('change', async e => {
  if (e.target.id === 'crBase') CRD.o.base = e.target.value;
  if (e.target.id === 'crColSel') { const v = e.target.value; CRD.o.colSel = v; CRD.o.coleccion = v === '__nueva' ? (CRD.o.colNew || '').trim() : v; crdRender(); if (v === '__nueva') setTimeout(() => $('crCol') && $('crCol').focus(), 40); }
  if (e.target.id === 'crBibFile') { const fs = Array.from(e.target.files || []); e.target.value = ''; for (const f of fs) await agregarBib(f); crdRender(); }
});

// ----- El home guiado: bloque grande (3 estados), «Tu camino» y «Descubre tu dossier» -----
const PASOS = [['copiar', 'Prepara tu primer dossier', 'Copia el prompt hecho a tu medida'], ['pegar', 'Pégalo en la biblioteca', 'La respuesta de tu IA se vuelve dossier'], ['entrar', 'Entra y lee', 'Tu dossier ya trae todas las herramientas'], ['resaltar', 'Resalta una idea', 'Selecciona un fragmento que te sirva'], ['pasador', 'Pon tu pasador', 'Marca dónde vas para seguir después']];
const DESC = [['musica', 'Música lofi', 'Un fondo suave mientras lees. Pruébala aquí mismo.', '#55384a'], ['oscuro', 'Modo oscuro', 'Para leer de noche. Pruébalo aquí mismo.', '#2b2722'], ['menu', 'El menú', 'Arriba a la izquierda: colecciones, estadísticas, importar y respaldo.', '#3a4a6b'], ['colecciones', 'Colecciones', 'Tus dossiers agrupados por tema, en orden de lectura.', '#2c5a60'], ['estadisticas', 'Estadísticas', 'Tu tiempo de enfoque, tus colores y tus días de estudio.', '#7b4a2e']];
function pasosHechos(ds) {
  const g = guia(), P = g.pasos || {}, U = userDs(ds), ab = g.abiertos || {};
  return { copiar: !!P.copiar || U.length > 0, pegar: U.length > 0, entrar: !!P.entrar || U.some(x => ab[x.path]), resaltar: ds.some(x => x.n && x.n.hl > 0), pasador: ds.some(x => x.n && x.n.bmTs) };
}
const caminoListo = ds => { const h = pasosHechos(ds); return PASOS.every(p => h[p[0]]); };
const descListo = () => { const d = guia().desc || {}; return DESC.every(x => d[x[0]]); };
const verGuia = () => !!guia().ver;
function caminoHtml(ds) {
  const h = pasosHechos(ds), n = PASOS.filter(p => h[p[0]]).length, now = PASOS.findIndex(p => !h[p[0]]);
  return `<aside class="feed camino"><h3>Tu camino</h3><div class="cm-prog"><div class="pbar2"><i style="width:${n / PASOS.length * 100}%"></i></div><span>${n} de ${PASOS.length}</span></div>
    ${PASOS.map((p, i) => `<button type="button" class="cm-step${h[p[0]] ? ' done' : ''}${i === now ? ' now' : ''}" data-paso-g="${p[0]}"><span class="ck">${h[p[0]] ? '<svg viewBox="0 0 24 24" width="13" height="13"><path d="M5 12.5l4.5 4.5L19 7.5" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/></svg>' : ''}</span><span><b>${p[1]}</b><small>${p[2]}</small></span></button>`).join('')}
    ${n === PASOS.length ? '<p class="cm-fin">¡Completaste el camino! Esta columna vuelve a mostrar tu pasador y tus anotaciones.</p>' : ''}</aside>`;
}
function guiaHero(ds) {
  const U = userDs(ds), g = guia(), p = perfil() || {};
  if (!U.length) {
    const d = { bg: '#3d4a24', c1: '#d2b46f', c2: '#efe6cf' };
    return `<article class="cont gh" style="--bg:${d.bg};--c1:${d.c1};--c2:${d.c2}"><div class="gh-in">
      <p class="k">Tu primer dossier · hecho a tu medida</p><h2>${esc(p.tema ? p.tema.charAt(0).toUpperCase() + p.tema.slice(1) : 'Lo que quieras aprender')}</h2>
      <p class="r">Preparamos un prompt con lo que nos contaste. Solo sigue estos tres pasos y tendrás tu dossier listo para leer.</p>
      <div class="gh3"><div class="gs"><span class="n">1</span><b>Copia el prompt</b><small>Ya incluye todo lo que tu IA necesita.</small><button type="button" class="gbtn gold" data-g="copiar">Copiar prompt</button></div>
      <div class="gs"><span class="n">2</span><b>Pégalo en tu IA</b><small>Claude, ChatGPT o la que prefieras. Luego copia su respuesta completa.</small></div>
      <div class="gs"><span class="n">3</span><b>Pégala aquí</b><small>La biblioteca arma el dossier al instante.</small><button type="button" class="gbtn ghost" data-g="pegar">Pegar mi dossier</button></div></div>
      <button type="button" class="gh-alt" data-g="crear">Prefiero otro tema o ajustar el prompt</button></div><div class="gh-ring"></div></article>`;
  }
  const nuevo = g.nuevo && U.find(x => x.path === g.nuevo);
  if (nuevo && !(g.abiertos || {})[nuevo.path]) {
    const d = serOfItem(nuevo), hr = href(nuevo.path);
    return `<article class="cont gh recienh" style="--bg:${d.bg};--c1:${d.c1};--c2:${d.c2}"><div class="cart">${art(d.art, d, 'ghn')}</div><div class="gh-in">
      <p class="k">¡Listo! Tu dossier está armado · ${esc(d.name)}</p><h2>${esc(nuevo.title)}</h2>
      <p class="r gancho">${esc(nuevo.gancho || nuevo.sub || 'Tu dossier te está esperando.')}</p>
      <a class="go big open" href="${esc(hr)}" data-ok="1">Entrar a mi dossier <span aria-hidden="true">→</span></a></div></article>`;
  }
  return null;
}
function descubreHtml() {
  const d = guia().desc || {}, n = DESC.filter(x => d[x[0]]).length;
  return `<div class="libhead"><h2 class="vsec">Descubre tu biblioteca</h2><span class="mpg">${n} de ${DESC.length}</span><span class="syncinfo">Lo que tiene tu biblioteca · desaparece al completarlo</span></div>
    <div class="desc">${DESC.map((x, i) => `<button type="button" class="dc${d[x[0]] ? ' done' : ''}" data-desc="${x[0]}" style="--bg:${x[3]}"><small>${i + 1} · Función</small><b>${x[1]}</b><span>${x[2]}</span>${d[x[0]] ? '<i class="dck"><svg viewBox="0 0 24 24" width="12" height="12"><path d="M5 12.5l4.5 4.5L19 7.5" fill="none" stroke="currentColor" stroke-width="3.2" stroke-linecap="round" stroke-linejoin="round"/></svg></i>' : ''}</button>`).join('')}</div>`;
}
function accionHtml(ds) {
  const ej = ds.find(x => x.ejemplo), hr = ej ? href(ej.path) : '';
  return `<div class="accrow"><button type="button" class="acc-new" data-g="crear"><span class="acc-plus">+</span><span><b>Crear dossier</b><small>Sobre un tema nuevo, o ampliando uno a partir de tus notas.</small></span></button>
    ${ej ? `<a class="acc-ej open" href="${esc(hr)}" data-ok="1"><span class="acc-ic"></span><span><b>Dossier de ejemplo</b><small>Explora uno ya hecho antes de crear el tuyo: resalta, comenta y prueba el pasador.</small></span><span class="acc-go">Abrir →</span></a>` : ''}</div>`;
}
function abrirDossier(it, tip) { if (!it) return; if (tip) { try { sessionStorage.setItem('autodidacta-tip', tip); } catch (e) {} } location.href = href(it.path); }
document.addEventListener('click', async e => {
  const t = e.target.closest && e.target.closest('[data-g],[data-paso-g],[data-desc],#guiaBtn,#guiaMenu [data-gm]'); if (!t) return;
  const ds = withN().filter(x => x.dossier), U = userDs(ds), ult = U.slice().sort((a, b) => b.mod - a.mod)[0] || ds[0];
  const g = t.dataset.g || t.dataset.pasoG;
  if (g === 'copiar') { const ok = await copiar(perfilPrompt()); marca('pasos', 'copiar'); toast(ok ? 'Prompt copiado. Pégalo en tu IA y vuelve con su respuesta.' : 'No pude copiar. Usa «Prefiero otro tema o ajustar el prompt».'); renderView(); return; }
  if (g === 'pegar') { crdAbrir(2); return; }
  if (g === 'crear') { crdAbrir(1); return; }
  if (g === 'entrar' || g === 'resaltar' || g === 'pasador') { if (!ult) { toast('Primero crea tu dossier.'); return; } abrirDossier(ult); return; }
  const dk = t.dataset.desc;
  if (dk === 'musica') { $('musBtn').click(); return; }
  if (dk === 'oscuro') { $('mode').click(); return; }
  if (dk === 'menu') { $('menuBtn').click(); return; }
  if (dk === 'colecciones' || dk === 'estadisticas') { location.hash = dk; return; }
  if (t.id === 'guiaBtn') { $('guiaMenu').hidden = !$('guiaMenu').hidden; return; }
  const gm = t.dataset.gm;
  if (gm) { $('guiaMenu').hidden = true;
    if (gm === 'ver') { const s = guia(); s.ver = !s.ver; store(GK, s); renderView(); toast(s.ver ? 'La guía se queda visible en el inicio.' : 'La guía se oculta cuando la completes.'); }
    if (gm === 'encuesta') encAbrir();
    if (gm === 'ejemplo') { if (ds.find(x => x.ejemplo)) abrirDossier(ds.find(x => x.ejemplo)); else { const s = guia(); delete s.ejemplo; store(GK, s); await instalarEjemplo(); renderView(); toast('Dossier de ejemplo restaurado.'); } }
  }
});
document.addEventListener('click', e => { if (!$('guiaMenu').hidden && !e.target.closest('#guiaMenu,#guiaBtn')) $('guiaMenu').hidden = true; });
document.addEventListener('click', e => { const a = e.target.closest && e.target.closest('a.open'); if (!a) return; const m = (a.getAttribute('href') || '').match(/[?&]leer=([^&]+)/); if (m) { const s = guia(); s.abiertos = s.abiertos || {}; s.abiertos[decodeURIComponent(m[1])] = Date.now(); store(GK, s); } }, true);
$('musBtn').addEventListener('click', () => { marca('desc', 'musica'); setTimeout(renderView, 60); });
$('mode').addEventListener('click', () => { marca('desc', 'oscuro'); setTimeout(renderView, 60); });
$('menuBtn').addEventListener('click', () => marca('desc', 'menu'));
const marcaVista = () => { const v = (location.hash || '').slice(1).split('/')[0]; if (v === 'colecciones' || v === 'estadisticas') marca('desc', v); };
addEventListener('hashchange', marcaVista); marcaVista();

// ----- Respaldo: aviso una vez al día, solo si hubo cambios desde el último -----
function respaldoPendiente(ds) {
  const U = userDs(ds); if (!U.length) return false;
  const r = load(RK, {}), hoy = new Date().toDateString();
  if (Date.now() - Math.min(...U.map(x => x.mod || Date.now())) < 12 * 36e5) return false; // el primer día no se interrumpe la experiencia
  if (r.snooze === hoy) return false;
  const ult = Math.max(0, ...U.map(x => Math.max(x.mod || 0, (x.n && x.n.last) || 0, (x.n && x.n.bmTs) || 0)));
  return ult > (r.last || 0);
}
document.addEventListener('click', e => {
  if (e.target.closest && e.target.closest('#bkGo')) exportarRespaldo();
  if (e.target.closest && e.target.closest('#bkNo')) { const r = load(RK, {}); r.snooze = new Date().toDateString(); store(RK, r); renderView(); }
});

// ----- Desde un dossier terminado: «Generar el siguiente dossier» abre Crear dossier con sus notas -----
function abrirCrearDesdeRuta() {
  const m = (location.hash || '').match(/^#crear=(.+)$/); if (!m) return;
  const path = decodeURIComponent(m[1]); history.replaceState(null, '', location.pathname + location.search + '#inicio');
  const it = withN().find(x => x.path === path); if (!it) { crdAbrir(1); return; }
  CRD.o = { tema: 'Profundizar en ' + it.title, base: it.path, extra: '', bib: [] };
  crdAbrir(1); toast('Tus notas de «' + it.title + '» ya están incluidas. Ajusta el tema si quieres.');
}
addEventListener('hashchange', abrirCrearDesdeRuta);
// «Convertir en dossier» desde el bloc de notas: abre «Crear dossier» con las notas ya incluidas en el prompt
function abrirCrearDesdeNotas() {
  let d = null; try { d = JSON.parse(sessionStorage.getItem('autodidacta-desde-notas') || 'null'); sessionStorage.removeItem('autodidacta-desde-notas'); } catch (e) {}
  if (!d || !d.texto) return;
  CRD.o = { tema: d.tema || '', extra: '', base: '', bib: [], misNotas: d.texto, misNotasN: d.n || 1, misNotasIds: d.ids || [] };
  CRD.mnAnim = true; CRD.mnVer = false; crdAbrir(1); CRD.mnAnim = false; toast(d.n > 1 ? 'Tus ' + d.n + ' notas ya están incluidas en el prompt. Escribe o ajusta el tema.' : 'Tu nota ya está incluida en el prompt. Escribe o ajusta el tema.');
}

// ----- Insignias: el pasador de cada dossier usa el ícono de su colección -----
function guardarInsignias() {
  const M = {}; items.filter(x => x.dossier).forEach(it => { const d = serOfItem(it); M[it.path] = art(d.art, { c1: d.bg, c2: d.c1, bg: d.bg }, 'ins').replace(/^<svg[^>]*>/, '').replace(/<\/svg>$/, ''); });
  const j = JSON.stringify(M); if (localStorage.getItem('autodidacta-insignias-v1') !== j) store('autodidacta-insignias-v1', M);
}

// ----- Respaldo completo (formato nuevo): dossiers + notas + colecciones + progreso + ajustes -----
const RESP_ID = 'biblioteca-autodidacta';
async function exportarRespaldo() {
  toast('Armando el respaldo…');
  const files = [], notas = {}, ds = items.filter(x => x.dossier);
  for (const k of await vkeys()) { const r = await vget(k); if (!r) continue; files.push({ name: 'dossiers/' + k.replace(/^dossiers\//, ''), data: new Uint8Array(await r.blob.arrayBuffer()), date: r.mod }); }
  ds.forEach(it => { const st = load(it.key, null); if (st) notas[it.key] = st; });
  const estado = { app: RESP_ID, ganchos: load('autodidacta-ganchos-v1', null) || undefined, letras: load('autodidacta-letras-v1', null) || undefined, hoja: (load('autodidacta-notas-ajustes-v1', null) || {}).hoja, version: 1, fecha: new Date().toISOString(), rutas: ds.map(x => ({ path: x.path, key: x.key, title: x.title })), notas, colecciones: serCfg, estados, fijados, guia: guia(), perfil: perfil(), ajustes: AJ, pomodoro: load('autodidacta-pomodoro-v1', null), llaveros: load('autodidacta-llaveros-v1', null), descanso: load('autodidacta-descanso-v1', null) };
  files.push({ name: 'estado-biblioteca.json', data: JSON.stringify(estado) });
  // tus cuadernos: páginas y fotos del bloc (IndexedDB autodidacta-notas)
  const CB = await blocTodo().catch(() => ({ notas: [], fotos: [] }));
  if (CB.notas.length) files.push({ name: 'cuadernos/paginas.json', data: JSON.stringify(CB.notas) });
  for (const f of CB.fotos) files.push({ name: 'cuadernos/fotos/' + f.id + (f.blob.type === 'image/jpeg' ? '.jpg' : '.webp'), data: new Uint8Array(await f.blob.arrayBuffer()) });
  files.push({ name: 'notas/todas-las-notas.md', data: allMd() });
  files.push({ name: 'LEEME.txt', data: 'Respaldo de tu Biblioteca del autodidacta (' + new Date().toLocaleString('es-CO') + ').\n\nPara restaurarlo: abre la biblioteca, menú → Importar, y elige este archivo .zip tal cual (sin descomprimir).\nSe recuperan tus dossiers, tus cuadernos con sus fotos, tus notas, resaltados y respuestas, tus pasadores, tus colecciones, tu progreso y tus ajustes.\n\nEn notas/todas-las-notas.md tienes además todas tus notas en texto, para leerlas o pasárselas a una IA.\n' });
  dl('respaldo-biblioteca-' + stamp() + '.zip', makeZip(files));
  const r = load(RK, {}); r.last = Date.now(); store(RK, r); renderView();
  toast('Respaldo descargado. Guárdalo en un lugar seguro.');
}
function blocDB() { return new Promise((ok, no) => { const r = indexedDB.open('autodidacta-notas', 2); r.onupgradeneeded = () => { const d = r.result; if (!d.objectStoreNames.contains('notas')) d.createObjectStore('notas', { keyPath: 'id' }); if (!d.objectStoreNames.contains('fotos')) d.createObjectStore('fotos', { keyPath: 'id' }); }; r.onsuccess = () => ok(r.result); r.onerror = () => no(r.error); }); }
async function blocTodo() { const d = await blocDB(), T = n => new Promise((ok, no) => { const q = d.transaction(n).objectStore(n).getAll(); q.onsuccess = () => ok(q.result); q.onerror = () => no(q.error); }); const r = { notas: await T('notas'), fotos: await T('fotos') }; d.close(); return r; }
// Las páginas del respaldo entran si no están o si son más nuevas que las de este navegador
async function blocRestaurar(E) {
  const p = E.find(x => /(^|\/)cuadernos\/paginas\.json$/.test(x.name)); if (!p) return;
  const L = JSON.parse(new TextDecoder().decode(p.data)), hay = {}; (await blocTodo()).notas.forEach(n => { hay[n.id] = n.editada || 0; });
  const d = await blocDB(), t = d.transaction(['notas', 'fotos'], 'readwrite');
  L.forEach(n => { if (n && n.id && !(hay[n.id] >= (n.editada || 0))) t.objectStore('notas').put(n); });
  E.forEach(x => { const m = x.name.match(/cuadernos\/fotos\/([\w-]+)\.(webp|jpg)$/); if (m) t.objectStore('fotos').put({ id: m[1], blob: new Blob([x.data], { type: m[2] === 'jpg' ? 'image/jpeg' : 'image/webp' }), ts: Date.now() }); });
  await new Promise((ok, no) => { t.oncomplete = ok; t.onerror = () => no(t.error); }); d.close();
}
let RESTAURAR = null;
async function restaurarRespaldo(E) {
  const td = new TextDecoder(), est = JSON.parse(td.decode(E.find(x => x.name.split('/').pop() === 'estado-biblioteca.json').data));
  let nD = 0, nN = 0;
  for (const x of E) { if (!/^dossiers\//.test(x.name) || x.name.endsWith('/')) continue; await vput(x.name, { blob: new Blob([x.data]), mod: Date.now() }); nD++; }
  Object.entries(est.notas || {}).forEach(([k, v]) => { const cur = load(k, null); if (!cur || (v.updated || '') > (cur.updated || '')) { store(k, v); nN++; } });
  await blocRestaurar(E).catch(e => console.warn(e));
  if (est.colecciones) { const C = est.colecciones; serCfg.custom = (serCfg.custom || []).concat((C.custom || []).filter(c => !(serCfg.custom || []).some(o => o.id === c.id))); serCfg.assign = Object.assign({}, C.assign || {}, serCfg.assign || {}); store(SER, serCfg); }
  if (est.letras) store('autodidacta-letras-v1', Object.assign({}, est.letras, load('autodidacta-letras-v1', {}) || {}));
  if (est.hoja && !load('autodidacta-notas-ajustes-v1', null)) store('autodidacta-notas-ajustes-v1', { hoja: est.hoja });
  if (est.ganchos) store('autodidacta-ganchos-v1', Object.assign({}, load('autodidacta-ganchos-v1', {}) || {}, est.ganchos));
  if (est.estados) { Object.assign(estados, est.estados, estados); store(EST, estados); }
  if (est.fijados) { Object.assign(fijados, est.fijados, fijados); store(FIJ, fijados); }
  if (est.guia) { const g = guia(); ['pasos', 'desc', 'abiertos'].forEach(k => { g[k] = Object.assign({}, (est.guia || {})[k] || {}, g[k] || {}); }); g.ejemplo = g.ejemplo || est.guia.ejemplo; store(GK, g); }
  if (est.perfil && !perfil()) store(PK, est.perfil);
  if (est.ajustes && !AJ.nombre && est.ajustes.nombre) { AJ.nombre = est.ajustes.nombre; store(AJK, AJ); }
  if (est.pomodoro && !load('autodidacta-pomodoro-v1', null)) store('autodidacta-pomodoro-v1', est.pomodoro);
  if (est.descanso && !load('autodidacta-descanso-v1', null)) store('autodidacta-descanso-v1', est.descanso);
  if (est.llaveros) { const L = load('autodidacta-llaveros-v1', null) || {}; ['own', 'cajas', 'comp', 'leg'].forEach(k => { L[k] = Object.assign({}, (est.llaveros || {})[k] || {}, L[k] || {}); }); ['primero', 'globo'].forEach(k => { if (est.llaveros[k] && !L[k]) L[k] = est.llaveros[k]; }); store('autodidacta-llaveros-v1', L); }
  await actualizarPlantillas().catch(() => 0); await syncNow(true); renderView();
  return { nD, nN, fecha: est.fecha, soloG: !nD && !nN && est.ganchos ? Object.keys(est.ganchos).length : 0 };
}

// ----- Colección de llaveros: botones de la vitrina y del modo administrador -----
try { if (window.Coleccion && !window.__LEER) window.Coleccion.enBiblioteca(); } catch (e) {}
