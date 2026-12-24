// ===== Respaldo completo: arma el .zip con todo lo que hay en este navegador =====
// Va en el marco (copia automática en Google Drive) y en la biblioteca (descarga a mano): lee directo del almacenamiento, así que sirve estando en cualquier página
(function () {
  var N = { ajustes: 'autodidacta-ajustes-v1', colecciones: 'autodidacta-series-v1', estados: 'autodidacta-estados-v1', fijados: 'autodidacta-fijados-v1', guia: 'autodidacta-guia-v1', perfil: 'autodidacta-perfil-v1', ganchos: 'autodidacta-ganchos-v1', letras: 'autodidacta-letras-v1', pomodoro: 'autodidacta-pomodoro-v1', llaveros: 'autodidacta-llaveros-v1', descanso: 'autodidacta-descanso-v1' };
  // Lo que se guarda tal cual; los de JUNTAR se mezclan entrada por entrada al restaurar, los demás solo entran si aquí no hay nada
  var OTROS = ['autodidacta-cafe-v1', 'autodidacta-cartas-v1', 'autodidacta-leyenda-v1', 'autodidacta-generales-en-cuaderno', 'autodidacta-estilo', 'autodidacta-lectura-guiada', 'autodidacta-pista-v1', 'dossier-modo', 'dossier-resaltador-pref'], JUNTAR = OTROS.slice(0, 3);
  function txt(k) { try { return localStorage.getItem(k); } catch (e) { return null; } }
  function json(k, d) { try { var v = JSON.parse(txt(k)); return v == null ? d : v; } catch (e) { return d; } }
  function abrir(n, v, crear) { return new Promise(function (ok, no) { var r = indexedDB.open(n, v); r.onupgradeneeded = function () { crear(r.result); }; r.onsuccess = function () { ok(r.result); }; r.onerror = function () { no(r.error); }; }); }
  function todo(db, n) { return new Promise(function (ok, no) { var L = [], q = db.transaction(n).objectStore(n).openCursor(); q.onsuccess = function () { var c = q.result; if (!c) { ok(L); return; } L.push([c.key, c.value]); c.continue(); }; q.onerror = function () { no(q.error); }; }); }
  async function archivos() { var d = await abrir('autodidacta-archivos', 1, function (x) { x.createObjectStore('f'); }); try { return await todo(d, 'f'); } finally { d.close(); } }
  async function bloc() { var d = await abrir('autodidacta-notas', 2, function (x) { ['notas', 'fotos'].forEach(function (n) { if (!x.objectStoreNames.contains(n)) x.createObjectStore(n, { keyPath: 'id' }); }); }); try { return { notas: (await todo(d, 'notas')).map(function (x) { return x[1]; }), fotos: (await todo(d, 'fotos')).map(function (x) { return x[1]; }) }; } finally { d.close(); } }
  function dossiers() { return json('autodidacta-indice-v1', []).filter(function (x) { return x && x.dossier; }); }

  // Huella: cambia si cambió algo que valga la pena guardar. También cuenta lo que hay, para notar si algo se vació
  async function huella() {
    var h1 = 0x811c9dc5, h2 = 5381; function mete(s) { s = String(s); for (var i = 0; i < s.length; i++) { var c = s.charCodeAt(i); h1 = Math.imul(h1 ^ c, 0x01000193); h2 = (Math.imul(h2, 33) + c) | 0; } }
    var F = await archivos(), B = await bloc(), D = dossiers(), marcas = 0;
    F.forEach(function (x) { mete(x[0] + ':' + x[1].mod + ':' + x[1].blob.size); });
    B.notas.forEach(function (n) { mete(n.id + ':' + (n.editada || 0) + ':' + (n.html || n.texto || '').length); }); B.fotos.forEach(function (f) { mete(f.id); });
    D.forEach(function (d) { var s = txt(d.key); if (!s) return; mete(d.key + s); try { marcas += (JSON.parse(s).highlights || []).length; } catch (e) {} });
    ['ajustes', 'colecciones', 'estados', 'fijados', 'perfil', 'ganchos', 'letras', 'pomodoro', 'llaveros'].forEach(function (k) { mete(k + (txt(N[k]) || '')); }); OTROS.forEach(function (k) { mete(k + (txt(k) || '')); });
    return { h: (h1 >>> 0).toString(36) + (h2 >>> 0).toString(36), dossiers: F.length, marcas: marcas, paginas: B.notas.length };
  }

  var CRC = (function () { var t = new Uint32Array(256); for (var n = 0; n < 256; n++) { var c = n; for (var k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1; t[n] = c >>> 0; } return t; })();
  function crc32(u) { var c = 0xffffffff; for (var i = 0; i < u.length; i++) c = CRC[(c ^ u[i]) & 255] ^ (c >>> 8); return (c ^ 0xffffffff) >>> 0; }
  async function comprimir(u) { return new Uint8Array(await new Response(new Blob([u]).stream().pipeThrough(new CompressionStream('deflate-raw'))).arrayBuffer()); }
  async function zip(files) {
    var te = new TextEncoder(), partes = [], cen = [], off = 0, ctam = 0;
    function cab(n, campos) { var v = new DataView(new ArrayBuffer(n)); campos.forEach(function (c) { if (c[2] === 4) v.setUint32(c[0], c[1], true); else v.setUint16(c[0], c[1], true); }); return v; }
    for (var i = 0; i < files.length; i++) {
      var f = files[i], nom = te.encode(f.name), cr = typeof f.data === 'string' ? te.encode(f.data) : f.data, crc = crc32(cr), m = 0, d = cr;
      if (typeof CompressionStream === 'function' && !/\.(webp|jpg)$/.test(f.name)) { var z = await comprimir(cr); if (z.length < cr.length) { d = z; m = 8; } }
      var t = new Date(f.date || Date.now()), hh = (t.getHours() << 11) | (t.getMinutes() << 5) | (t.getSeconds() >> 1), ff = ((t.getFullYear() - 1980) << 9) | ((t.getMonth() + 1) << 5) | t.getDate();
      partes.push(cab(30, [[0, 0x04034b50, 4], [4, 20, 2], [6, 0x0800, 2], [8, m, 2], [10, hh, 2], [12, ff, 2], [14, crc, 4], [18, d.length, 4], [22, cr.length, 4], [26, nom.length, 2]]), nom, d);
      cen.push(cab(46, [[0, 0x02014b50, 4], [4, 20, 2], [6, 20, 2], [8, 0x0800, 2], [10, m, 2], [12, hh, 2], [14, ff, 2], [16, crc, 4], [20, d.length, 4], [24, cr.length, 4], [28, nom.length, 2], [42, off, 4]]), nom);
      off += 30 + nom.length + d.length; ctam += 46 + nom.length;
    }
    return new Blob(partes.concat(cen, [cab(22, [[0, 0x06054b50, 4], [8, files.length, 2], [10, files.length, 2], [12, ctam, 4], [16, off, 4]])]), { type: 'application/zip' });
  }
  async function armar(o) {
    o = o || {}; var files = [], notas = {}, D = dossiers(), F = await archivos(), B = await bloc(), i;
    for (i = 0; i < F.length; i++) files.push({ name: 'dossiers/' + String(F[i][0]).replace(/^dossiers\//, ''), data: new Uint8Array(await F[i][1].blob.arrayBuffer()), date: F[i][1].mod });
    D.forEach(function (d) { var s = json(d.key, null); if (s) notas[d.key] = s; });
    var est = { app: 'biblioteca-autodidacta', version: 1, fecha: new Date().toISOString(), rutas: D.map(function (x) { return { path: x.path, key: x.key, title: x.title }; }), notas: notas, hoja: (json('autodidacta-notas-ajustes-v1', null) || {}).hoja, otros: {} };
    Object.keys(N).forEach(function (k) { var v = json(N[k], null); if (v != null) est[k] = v; }); OTROS.forEach(function (k) { var v = txt(k); if (v != null) est.otros[k] = v; });
    files.push({ name: 'estado-biblioteca.json', data: JSON.stringify(est) });
    if (B.notas.length) files.push({ name: 'cuadernos/paginas.json', data: JSON.stringify(B.notas) });
    for (i = 0; i < B.fotos.length; i++) files.push({ name: 'cuadernos/fotos/' + B.fotos[i].id + (B.fotos[i].blob.type === 'image/jpeg' ? '.jpg' : '.webp'), data: new Uint8Array(await B.fotos[i].blob.arrayBuffer()) });
    if (o.md) files.push({ name: 'notas/todas-las-notas.md', data: o.md });
    files.push({ name: 'LEEME.txt', data: 'Respaldo de tu Biblioteca autodidacta (' + new Date().toLocaleString('es-CO') + ').\n\nPara restaurarlo: abre la biblioteca, menú → Importar, y elige este archivo .zip tal cual (sin descomprimir).\nSe recuperan tus dossiers, tus cuadernos con sus fotos, tus notas, resaltados y respuestas, tus pasadores, tus colecciones, tu progreso y tus ajustes.\n' + (o.md ? '\nEn notas/todas-las-notas.md tienes además todas tus notas en texto, para leerlas o pasárselas a una IA.\n' : '') });
    return zip(files);
  }
  function restaurarOtros(o) {
    OTROS.forEach(function (k) {
      if (!o || typeof o[k] !== 'string') return; var aqui = txt(k), v = o[k];
      try { if (aqui != null) { if (JUNTAR.indexOf(k) < 0) return; v = JSON.stringify(Object.assign({}, JSON.parse(v), JSON.parse(aqui))); } localStorage.setItem(k, v); } catch (e) {}
    });
  }
  window.__respaldo = { armar: armar, huella: huella, restaurarOtros: restaurarOtros };
})();
