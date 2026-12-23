
/* ===== Arranque web: música por archivos, service worker y almacenamiento persistente ===== */
(function () {
  // ¿Esta página vive dentro del marco de la app (index.html)? Entonces la música es del marco: no se corta al cambiar de sección
  var enMarco = false; try { enMarco = window.parent !== window && !!window.parent.__autodidactaMarco; } catch (e) {}
  window.__enMarco = enMarco;
  window.__AC = function () { return enMarco ? (window.parent.AudioContext || window.parent.webkitAudioContext) : null; };
  window.__musCompartida = function (o) {
    if (!enMarco) return o;
    var P = window.parent, m = P.__MUS;
    if (!m) { P.__MUS = o; return o; }
    m.raf = 0; m.loading = false; m.temp = null; m.__adoptada = true;
    Object.keys(o).forEach(function (k) { if (!(k in m)) m[k] = o[k]; });
    return m;
  };
  window.__ir = function (ruta, desde, o) {
    try { if (enMarco) { if (desde && window.parent.__zoomA) { var cs = getComputedStyle(document.body), r = desde.getBoundingClientRect(); o = Object.assign({ papel: cs.backgroundColor, tinta: cs.color }, o || {}); window.parent.__zoomA(ruta, r, o); } else window.parent.location.hash = ruta; return; } } catch (e) {}
    location.href = 'index.html' + ruta;
  };
  // Pistas del reproductor: se bajan una sola vez (y el service worker las guarda); la promesa se comparte
  var P = {};
  window.__pistaBytes = function (id) {
    if (!P[id]) {
      var m = (window.__PISTAS || {})[id]; if (!m) return Promise.reject(new Error('pista'));
      P[id] = fetch(m.u).then(function (r) { if (!r.ok) throw new Error('pista'); return r.arrayBuffer(); })
        .catch(function (e) { delete P[id]; throw e; });
    }
    return P[id].then(function (ab) { return ab.slice(0); });
  };
  if (location.protocol.indexOf('http') !== 0) return; // abierta desde el disco: sin service worker
  if ('serviceWorker' in navigator) {
    addEventListener('load', function () { navigator.serviceWorker.register('sw.js').catch(function () {}); });
  }
  // Que el navegador no borre las notas y los dossiers si se llena el disco
  try { if (navigator.storage && navigator.storage.persist) navigator.storage.persist(); } catch (e) {}
  // Con la página ya abierta y quieta, se bajan en segundo plano el lofi y las demás pistas
  addEventListener('load', function () {
    var go = function () {
      fetch('musica/lofi.flac').catch(function () {});
      Object.keys(window.__PISTAS || {}).forEach(function (id, i) { setTimeout(function () { window.__pistaBytes(id).catch(function () {}); }, 1500 * (i + 1)); });
    };
    setTimeout(function () { (window.requestIdleCallback || setTimeout)(go); }, 4000);
  });
})();
// Limpieza: Whisper se descartó (2026-12-19). Borra el modelo que se haya descargado en este navegador.
try { if (localStorage.getItem('autodidacta-voz-v1') !== null || !localStorage.getItem('autodidacta-whisper-limpio')) { localStorage.removeItem('autodidacta-voz-v1'); if (window.caches) caches.delete('transformers-cache').then(function () { try { localStorage.setItem('autodidacta-whisper-limpio', '1'); } catch (e) {} }); } } catch (e) {}
// Limpieza: las voces descargables del audiolibro se retiraron (2026-12-23). Libera los ~90 MB que ocupaban en los navegadores que las probaron.
try { if (!localStorage.getItem('autodidacta-voces-limpio') && window.caches) caches.delete('voz-lectora-v1').then(function () { return caches.keys(); }).then(function (ks) { return Promise.all(ks.filter(function (k) { return /^autodidacta-/.test(k); }).map(function (k) { return caches.open(k).then(function (c) { return c.keys().then(function (rs) { return Promise.all(rs.filter(function (r) { return /\/voces\//.test(r.url); }).map(function (r) { return c.delete(r); })); }); }); })); }).then(function () { localStorage.removeItem('autodidacta-voces-extra'); localStorage.setItem('autodidacta-voces-limpio', '1'); }).catch(function () {}); } catch (e) {}
