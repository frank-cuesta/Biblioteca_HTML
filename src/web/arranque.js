
/* ===== Arranque web: música por archivos, service worker y almacenamiento persistente ===== */
(function () {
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
