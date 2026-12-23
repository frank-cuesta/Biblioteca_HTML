// ===== Voces propias de la biblioteca =====
// Vive en el marco de la app (como la música), para no volver a preparar la voz al cambiar de dossier.
// Baja el modelo una sola vez, lo guarda en el navegador y lo corre en el equipo: con la tarjeta gráfica si se puede y, si no, con varios procesos.
(function () {
  if (window.__lector) return;
  var BASE = new URL('.', document.currentScript.src).href, CAJA = 'voz-lectora-v1', LS = 'autodidacta-voz-v1';
  var RUTA = 'KittenML/kitten-tts-2-mini/resolve/main/kitten_tts_2_mini.onnx', TAM = 82711386, SHA = 'fa821c1cdd8f7fbfdbd5d1cae0a767673871d62696b85af7db059a9bd26b42d2';
  var VER = '?v=1'; // súbelo si cambian obrero.js, onda.js, onda.json o antes.onnx
  var HF = /(^|\.)github\.io$|^localhost$|^127\.0\.0\.1$/.test(location.hostname) ? 'https://huggingface.co/' : new URL('/hf/', location.origin).href;
  var CDN = 'https://cdn.jsdelivr.net/npm/onnxruntime-web@1.31.1/dist/', WASM = { gpu: 'ort-wasm-simd-threaded.asyncify.wasm', cpu: 'ort-wasm-simd-threaded.wasm' };
  var VOC = { ';': 1, ':': 2, ',': 3, '.': 4, '!': 5, '?': 6, '—': 9, '…': 10, ' ': 16, A: 24, I: 25, W: 39, a: 43, b: 44, d: 46, e: 47, f: 48, i: 51, j: 52, k: 53, l: 54, m: 55, n: 56, o: 57, p: 58, r: 60, s: 61, t: 62, u: 63, w: 65, x: 66, 'β': 75, 'ð': 81, 'ɛ': 86, 'ɡ': 92, 'ɪ': 102, 'ʝ': 103, 'ŋ': 112, 'ɲ': 114, 'ɾ': 125, 'ʃ': 131, 'ʧ': 133, 'ʊ': 135, 'ɣ': 139, 'ˈ': 156, 'ˌ': 157, 'ː': 158 };
  var HZ = 24000, eq = [], modo = null, abriendo = null, n = 0, cola = [], esp = {}, rtf = 0;
  function guardado() { try { return JSON.parse(localStorage.getItem(LS) || '{}'); } catch (e) { return {}; } }
  function anotar(o) { try { localStorage.setItem(LS, JSON.stringify(Object.assign(guardado(), o))); } catch (e) {} }

  async function traer(url, clave, tam, prog, revisar) {
    var ca = await caches.open(CAJA), k = new URL(clave, BASE).href, hit = await ca.match(k);
    if (hit) { prog && prog(tam); return hit.arrayBuffer(); }
    var r = await fetch(url); if (!r.ok || !r.body) throw new Error('descarga ' + r.status);
    var lec = r.body.getReader(), partes = [], van = 0;
    for (;;) { var x = await lec.read(); if (x.done) break; partes.push(x.value); van += x.value.length; prog && prog(Math.min(van, tam)); }
    var b = new Uint8Array(van), p = 0; partes.forEach(function (z) { b.set(z, p); p += z.length; }); partes = null;
    if (revisar) { var h = Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256', b)), function (z) { return z.toString(16).padStart(2, '0'); }).join(''); if (h !== revisar) throw new Error('descarga incompleta'); }
    try { await ca.put(k, new Response(b, { headers: { 'content-type': 'application/octet-stream' } })); if (navigator.storage && navigator.storage.persist) navigator.storage.persist(); } catch (e) { console.warn('No se pudo guardar la voz', e); }
    return b.buffer;
  }
  async function hayGpu() { try { if (!navigator.gpu) return false; var a = await navigator.gpu.requestAdapter({ powerPreference: 'high-performance' }); return !!a && !(a.info && a.info.isFallbackAdapter); } catch (e) { return false; } }
  function obrero() {
    var w = new Worker(new URL('obrero.js' + VER, BASE), { type: 'module' }), o = { w: w, libre: true };
    w.onmessage = function (e) { var q = esp[e.data.id]; if (!q) return; delete esp[e.data.id]; o.libre = true; if (e.data.err) q.no(new Error(e.data.err)); else q.si(e.data); seguir(); };
    w.onerror = function (e) { Object.keys(esp).forEach(function (k) { if (esp[k].o === o) { esp[k].no(new Error('proceso: ' + (e.message || ''))); delete esp[k]; } }); };
    return o;
  }
  function mandar(o, m, t) { return new Promise(function (si, no) { m.id = ++n; o.libre = false; esp[m.id] = { si: si, no: no, o: o }; o.w.postMessage(m, t || []); }); }
  function seguir() { for (var i = 0; i < eq.length && cola.length; i++) if (eq[i].libre && eq[i].lista) { var c = cola.shift(); if (c.vale && !c.vale()) { c.no(new Error('cancelado')); i--; continue; } mandar(eq[i], c.m).then(c.si, c.no); } }
  function cerrar() { eq.forEach(function (o) { o.w.terminate(); }); eq = []; }
  function ids(ps) { var L = [0]; for (var i = 0; i < ps.length; i++) if (VOC[ps[i]]) L.push(VOC[ps[i]]); L.push(10, 0); return L; }
  var PRUEBA = 'ˈola, kwˈando kjˈeɾas, te lˈeo ˈuna pˈaɾte.';
  async function levantar(gpu, modelo, wasm) {
    var o = obrero(); eq = [o];
    await mandar(o, { a: 'abrir', gpu: gpu, base: BASE, modelo: modelo, wasm: wasm });
    var r = await mandar(o, { a: 'decir', ids: ids(PRUEBA), voz: 'lucia', vel: 1 }), pico = 0;
    if (gpu) r = await mandar(o, { a: 'decir', ids: ids(PRUEBA), voz: 'lucia', vel: 1 }); // con la tarjeta gráfica, la primera vez prepara y la segunda mide
    for (var i = 0; i < r.w.length; i += 7) { var z = Math.abs(r.w[i]); if (!(z <= 4)) { pico = 0; break; } if (z > pico) pico = z; }
    if (pico < .02) throw new Error('la voz salió vacía');
    o.lista = true; rtf = r.ms / 1000 / (r.w.length / HZ); return rtf;
  }
  // -> { modo, rtf }; prog(0..1, etapa)
  function preparar(prog) {
    if (modo) return Promise.resolve({ modo: modo, rtf: rtf }); if (abriendo) { abriendo.oyen.push(prog); return abriendo; }
    var oyen = [prog], dec = function (x, e) { oyen.forEach(function (f) { if (f) try { f(x, e); } catch (er) {} }); };
    abriendo = (async function () {
      var g = guardado(), gpu = !(g.modo === 'cpu' && g.fallo && !/^lenta/.test(g.fallo)) && await hayGpu(), fallo = '', rg = 0;
      if (g.forzar) gpu = g.forzar === 'gpu';
      dec(0, 'bajar');
      var modelo = await traer(HF + RUTA, 'modelo-kitten-2-mini', TAM, function (v) { dec(v / TAM * .92, 'bajar'); }, SHA);
      var motor = function (k, tam) { return traer(CDN + WASM[k], 'motor-' + k + '-1.31.1', tam, function (v) { dec(.92 + v / tam * .08, 'bajar'); }); };
      if (gpu) {
        try { var w = await motor('gpu', 28747738); dec(1, 'preparar'); await levantar(true, modelo, w); if (rtf > 1.1 && !g.forzar) { rg = rtf; throw new Error('lenta ' + rtf.toFixed(2)); } modo = 'gpu'; }
        catch (e) { fallo = e.message; console.warn('Voz con la tarjeta gráfica:', fallo); cerrar(); }
      }
      if (!modo) {
        var wc = await motor('cpu', 14848852); dec(1, 'preparar'); await levantar(false, modelo, wc);
        var nuc = navigator.hardwareConcurrency || 2, mem = navigator.deviceMemory || 4, cu = Math.max(1, Math.min(4, Math.ceil(rtf / .6), Math.floor(nuc / 2), mem >= 8 ? 4 : mem >= 4 ? 2 : 1));
        modo = 'cpu';
        for (var i = 1; i < cu; i++) (function (o) { eq.push(o); mandar(o, { a: 'abrir', gpu: false, base: BASE, modelo: modelo, wasm: wc }).then(function () { o.lista = true; seguir(); }, function () { eq = eq.filter(function (x) { return x !== o; }); o.w.terminate(); }); })(obrero());
        rtf = rtf / cu * (1 + .28 * (cu - 1)); // medido: los procesos se estorban un poco
        if (rg && rg < rtf) { cerrar(); modo = null; await levantar(true, modelo, await motor('gpu', 28747738)); modo = 'gpu'; }
      }
      anotar({ listo: 1, modo: modo, rtf: +rtf.toFixed(2), procesos: modo === 'cpu' ? eq.length : 1, fallo: fallo }); seguir();
      return { modo: modo, rtf: rtf };
    })();
    abriendo.oyen = oyen; abriendo.catch(function () { cerrar(); modo = null; }).then(function () { abriendo = null; });
    return abriendo;
  }
  // ps: sonidos; -> { w: ondas, t: [segundos en que termina cada sonido] } ya sin los silencios de los extremos
  function decir(ps, voz, vel, vale, otra) {
    return decir1(ps, voz, vel, vale).then(function (r) { rtf = rtf * .8 + .2 * r.ms / 1000 / r.s / (modo === 'cpu' ? Math.max(1, eq.length) : 1); return r; }, function (e) {
      // si el sistema reinicia la tarjeta gráfica, se levanta otra vez y se repite la frase
      if (modo !== 'gpu' || otra || !/lost|perdi|device|mapasync|ortrun|gpu/i.test(e.message)) throw e;
      if (!abriendo) { cerrar(); modo = null; } return preparar().then(function () { return decir(ps, voz, vel, vale, true); });
    });
  }
  function decir1(ps, voz, vel, vale) {
    var L = ids(ps);
    return new Promise(function (si, no) { cola.push({ m: { a: 'decir', ids: L, voz: voz, vel: vel }, si: si, no: no, vale: vale }); seguir(); }).then(function (r) {
      var w = r.w, tot = r.d.reduce(function (a, b) { return a + b; }, 0) || 1, f = Math.max(1, Math.round(w.length / tot)), a = Math.max(0, r.d[0] - 1) * f, z = Math.max(0, r.d[r.d.length - 1] - 1) * f;
      if (a + z + f < w.length) w = w.slice(a, w.length - z); else a = 0;
      var fu = Math.min(120, w.length >> 3); for (var i = 0; i < fu; i++) { w[i] *= i / fu; w[w.length - 1 - i] *= i / fu; }
      // tiempo final de cada carácter de «ps» (los que la voz no conoce duran cero)
      var t = [], ac = r.d[0] * f - a, k = 1; for (var c = 0; c < ps.length; c++) { if (VOC[ps[c]]) ac += (r.d[k++] || 0) * f; t.push(ac / HZ); }
      return { w: w, t: t, s: w.length / HZ, ms: r.ms };
    });
  }
  window.__lector = {
    HZ: HZ, base: BASE, preparar: preparar, decir: decir, estado: function () { return { modo: modo, rtf: rtf, abriendo: !!abriendo, procesos: eq.length, cola: cola.length }; }, guardado: guardado, anotar: anotar,
    vaciar: function () { cola.splice(0).forEach(function (c) { c.no(new Error('cancelado')); }); },
    borrar: async function () { cerrar(); modo = null; try { localStorage.removeItem(LS); } catch (e) {} await caches.delete(CAJA); }
  };
})();
