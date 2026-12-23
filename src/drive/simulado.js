// ===== Google simulado (solo en pruebas): imita la ventana de permiso y la parte de Drive que usa la app. Guarda en IndexedDB «autodidacta-drive-sim» =====
(function () {
  var F = 'autodidacta-drive-sim-falla';
  function falla() { try { return localStorage.getItem(F) || ''; } catch (e) { return ''; } }
  function db() { return new Promise(function (ok, no) { var r = indexedDB.open('autodidacta-drive-sim', 1); r.onupgradeneeded = function () { r.result.createObjectStore('f', { keyPath: 'id' }); }; r.onsuccess = function () { ok(r.result); }; r.onerror = function () { no(r.error); }; }); }
  async function op(modo, f) { var d = await db(); return new Promise(function (ok, no) { var t = d.transaction('f', modo), q = f(t.objectStore('f')); t.oncomplete = function () { d.close(); ok(q && q.result); }; t.onerror = function () { d.close(); no(t.error); }; }); }
  function resp(x, st, h) { return new Response(x == null ? '' : typeof x === 'object' && !(x instanceof Blob) ? JSON.stringify(x) : x, { status: st || 200, headers: h || {} }); }
  function err(st, raz) { return resp({ error: { code: st, errors: [{ reason: raz }] } }, st); }
  var vivos = {}, SES = {};
  function ventana(ok, no, corta) {
    var v = document.createElement('div'); v.id = 'gsim'; v.style.cssText = 'position:fixed;inset:0;z-index:2147483600;display:grid;place-items:center;background:rgba(0,0,0,.35);font:15px/1.5 system-ui,sans-serif;color:#222';
    v.innerHTML = '<div style="width:min(380px,90vw);background:#fff;border-radius:12px;padding:24px;box-shadow:0 20px 60px rgba(0,0,0,.35)"><b style="font-size:17px">Permiso simulado</b><p style="margin:8px 0 16px">' + (corta ? 'Renovando el permiso… (en la vida real, una ventanita que se cierra sola)' : 'Aquí saldría la ventana real de Google para elegir la cuenta y aceptar.') + '</p>' + (corta ? '' : '<button data-s="1" style="padding:10px 16px;border-radius:99px;border:0;background:#222;color:#fff;font:inherit;cursor:pointer">Aceptar como prueba@ejemplo.com</button> <button data-s="0" style="padding:10px 14px;border:0;background:none;font:inherit;cursor:pointer;color:#222">Cerrar</button>') + '</div>';
    document.body.appendChild(v); if (corta) { setTimeout(function () { v.remove(); ok(); }, 700); return; }
    v.addEventListener('click', function (e) { var b = e.target.closest('[data-s]'); if (!b) return; v.remove(); if (b.dataset.s === '1') ok(); else no(); });
  }
  async function pedido(url, o) {
    o = o || {}; var u = new URL(url), P = u.searchParams, met = o.method || 'GET', id = (u.pathname.match(/\/files\/([^/]+)$/) || [])[1]; await new Promise(function (z) { setTimeout(z, 250); });
    if (falla() === 'red') throw new TypeError('Failed to fetch'); if (!vivos[(o.headers.Authorization || '').slice(7)]) return err(401, 'authError');
    if (/\/about$/.test(u.pathname)) return resp({ user: { emailAddress: 'prueba@ejemplo.com', displayName: 'Prueba' } });
    var cu = o.body, ahora = new Date().toISOString();
    if (/^\/upload\//.test(u.pathname) || P.get('ses')) {
      if (falla() === 'lleno') return err(403, 'storageQuotaExceeded');
      if (P.get('ses')) {
        var S = SES[P.get('ses')], ra = o.headers['Content-Range'], z = /bytes (\d+)-(\d+)\/(\d+)/.exec(ra); if (!S) return err(404, 'notFound');
        if (z) { if (+z[1] !== S.n) return err(400, 'badRange'); S.p.push(cu); S.n += cu.size; if (S.n >= +z[3]) { delete SES[P.get('ses')]; return pone(S.id, S.m, new Blob(S.p)); } }
        return { ok: false, status: 308, headers: new Headers(S.n ? { Range: 'bytes=0-' + (S.n - 1) } : {}) };
      }
      if (P.get('uploadType') === 'resumable') { var k = 's' + Math.random().toString(36).slice(2); SES[k] = { id: id, m: JSON.parse(cu), p: [], n: 0 }; return resp(null, 200, { Location: 'https://www.googleapis.com/upload/drive/v3/files?ses=' + k }); }
      var L = /boundary=(\S+)/.exec(o.headers['Content-Type'])[1], by = new Uint8Array(await cu.arrayBuffer()), tx = new TextDecoder('latin1').decode(by), p1 = tx.indexOf('\r\n\r\n') + 4, f1 = tx.indexOf('\r\n--' + L, p1), p2 = tx.indexOf('\r\n\r\n', f1) + 4, f2 = tx.lastIndexOf('\r\n--' + L + '--');
      return pone(id, JSON.parse(new TextDecoder().decode(by.slice(p1, f1))), new Blob([by.slice(p2, f2)]));
    }
    if (met === 'POST') return pone('', JSON.parse(cu), null);
    if (id) { var f = await op('readonly', function (s) { return s.get(id); }); if (!f) return err(404, 'notFound'); if (met === 'PATCH') return pone(id, JSON.parse(cu), undefined); if (P.get('alt') === 'media') return resp(f.blob); return resp(f.m); }
    var T = await op('readonly', function (s) { return s.getAll(); }), qq = P.get('q') || '', kv = /key='(\w+)' and value='([^']*)'/.exec(qq);
    T = T.filter(function (x) { return !x.m.trashed && (!/mimeType='application\/vnd.google-apps.folder'/.test(qq) || /folder$/.test(x.m.mimeType || '')) && (!kv || (x.m.appProperties || {})[kv[1]] === kv[2]); }).sort(function (a, b) { return a.m.modifiedTime < b.m.modifiedTime ? 1 : -1; });
    return resp({ files: T.map(function (x) { return x.m; }) });
    async function pone(i, m, blob) {
      var a = i ? await op('readonly', function (s) { return s.get(i); }) : null; if (i && !a) return err(404, 'notFound'); if (!a) { a = { id: 'sim' + Math.random().toString(36).slice(2), m: { createdTime: ahora } }; a.m.id = a.id; }
      var ap = Object.assign({}, a.m.appProperties, m.appProperties); Object.assign(a.m, m); a.m.appProperties = ap; if (blob) { a.blob = blob; a.m.size = String(blob.size); } if (blob !== undefined) a.m.modifiedTime = ahora; await op('readwrite', function (s) { return s.put(a); }); return resp({ id: a.id });
    }
  }
  try { var g = JSON.parse(sessionStorage.getItem('autodidacta-drive-pase') || 'null'); if (g && g.c === 'sim') vivos[g.t] = 1; } catch (e) {}
  window.__googleSim = { fetch: pedido, falla: function (x) { try { if (x) localStorage.setItem(F, x); else localStorage.removeItem(F); } catch (e) {} }, borrar: function () { indexedDB.deleteDatabase('autodidacta-drive-sim'); },
    oauth2: { initTokenClient: function (c) { return { requestAccessToken: function (o) { ventana(function () { var t = 'sim-' + Math.random().toString(36).slice(2); vivos[t] = 1; c.callback({ access_token: t, expires_in: 3599, scope: c.scope }); }, function () { c.error_callback({ type: 'popup_closed' }); }, o && o.prompt === ''); } }; }, revoke: function (t, f) { delete vivos[t]; if (f) f({ successful: true }); } } };
})();
