// ===== Copia automática en Google Drive (vive en el marco, así sigue en cualquier página) =====
// Solo pide el permiso drive.file: la app ve únicamente los archivos que ella misma creó.
(function () {
  // Identificador público de la app en Google Cloud (no es una contraseña). Vacío = la función no aparece. Ver docs/google-drive.md
  var CLIENTE = '';
  var PERMISO = 'https://www.googleapis.com/auth/drive.file', K = 'autodidacta-drive-v1', TK = 'autodidacta-drive-pase', API = 'https://www.googleapis.com/drive/v3/', SUBE = 'https://www.googleapis.com/upload/drive/v3/files';
  var PRUEBAS = /^pruebas-|^localhost$|^127\.0\.0\.1$/.test(location.hostname), COPIAS = 10, MIN = 60000;
  function ls(k) { try { return localStorage.getItem(k); } catch (e) { return null; } }
  if (PRUEBAS && ls('autodidacta-drive-cliente')) CLIENTE = ls('autodidacta-drive-cliente');
  var SIM = PRUEBAS && ls('autodidacta-drive-sim') === '1', R = window.__respaldo;
  function leer() { try { return JSON.parse(ls(K)) || {}; } catch (e) { return {}; } }
  function poner(o) { var s = Object.assign(leer(), o); try { localStorage.setItem(K, JSON.stringify(s)); } catch (e) {} avisar(); return s; }
  var oyentes = [], fase = '', pase = null, cliente = null, cargando = null, sucia = null, fallos = 0, esperar = 0, ultGesto = 0;
  function avisar() { oyentes = oyentes.filter(function (f) { try { f(estado()); return true; } catch (e) { return false; } }); }
  function disponible() { return !!(CLIENTE || SIM); }
  try { var g0 = JSON.parse(sessionStorage.getItem(TK) || 'null'); if (g0 && g0.c === (SIM ? 'sim' : CLIENTE)) pase = g0; } catch (e) {}
  function hayPase(m) { return !!pase && pase.hasta - Date.now() > (m || 0); }
  function guardarPase(p) { pase = p; try { if (p) sessionStorage.setItem(TK, JSON.stringify(p)); else sessionStorage.removeItem(TK); } catch (e) {} }
  function estado() { var s = leer(); return { disponible: disponible(), simulado: SIM, on: !!s.on, correo: s.correo || '', ultimo: s.ultimo || 0, error: s.error || '', fase: fase, permiso: hayPase(), pendiente: !!sucia, desde: sucia ? sucia.t0 : 0, tam: s.tam || 0, carpeta: CARPETA }; }
  function falla(cod, msg) { var e = new Error(msg || cod); e.cod = cod; return e; }

  // ----- Permiso de Google -----
  function cargar() {
    if (cargando) return cargando;
    cargando = new Promise(function (ok, no) {
      if (!SIM && window.google && google.accounts && google.accounts.oauth2) { ok(); return; }
      var s = document.createElement('script'); s.src = SIM ? 'drive-simulado.js' : 'https://accounts.google.com/gsi/client'; s.async = true; s.onload = function () { ok(); };
      s.onerror = function () { cargando = null; s.remove(); no(falla('red')); }; document.head.appendChild(s);
    }); return cargando;
  }
  function oauth() { return SIM ? window.__googleSim && window.__googleSim.oauth2 : window.google && google.accounts && google.accounts.oauth2; }
  // Hay que llamarlo dentro de un clic: Google abre una ventanita (la primera vez, para elegir la cuenta; después se cierra sola)
  function pedirPase(primera) {
    var O = oauth(); if (!O) { cargar().catch(function () {}); return Promise.reject(falla('cargando')); }
    return new Promise(function (ok, no) {
      cliente = O.initTokenClient({ client_id: CLIENTE || 'simulado', scope: PERMISO, include_granted_scopes: false,
        callback: function (r) {
          if (r.error) { no(falla(r.error === 'access_denied' ? 'negado' : 'permiso', r.error)); return; }
          if ((' ' + (r.scope || '') + ' ').indexOf(' ' + PERMISO + ' ') < 0) { no(falla('negado')); return; }
          guardarPase({ t: r.access_token, hasta: Date.now() + (+r.expires_in || 3600) * 1000 - 30000, c: SIM ? 'sim' : CLIENTE }); ok();
        }, error_callback: function (e) { no(falla(e && e.type === 'popup_failed_to_open' ? 'ventana' : 'cerrada')); } });
      var s = leer(), o = { prompt: primera ? 'select_account' : '' }; if (!primera && s.correo) o.login_hint = s.correo; cliente.requestAccessToken(o);
    });
  }

  // ----- Pedidos a Drive -----
  async function pedir(url, o) {
    if (!hayPase()) throw falla('pase'); o = o || {}; o.headers = Object.assign({ Authorization: 'Bearer ' + pase.t }, o.headers || {});
    var r; try { r = await (SIM ? window.__googleSim.fetch : fetch)(url, o); } catch (e) { throw falla('red'); }
    if (r.ok || r.status === 308) return r;
    var d = {}; try { d = (await r.json()).error || {}; } catch (e) {} var raz = (d.errors && d.errors[0] && d.errors[0].reason) || d.status || '';
    if (r.status === 401) { guardarPase(null); throw falla('pase'); }
    if (/storageQuota/i.test(raz)) throw falla('lleno'); if (r.status === 404) throw falla('falta');
    if (r.status === 403 && /accessNotConfigured|SERVICE_DISABLED/i.test(raz + JSON.stringify(d))) throw falla('config'); if (r.status === 403 && !/rate/i.test(raz)) throw falla('permiso');
    throw falla('servidor', r.status + ' ' + raz);
  }
  async function meta(url, o) { return (await pedir(url, o)).json(); }
  function cuerpo(met, x) { return { method: met, headers: { 'Content-Type': 'application/json; charset=UTF-8' }, body: JSON.stringify(x) }; }
  function q(s) { return encodeURIComponent(s); }
  var CARPETA = 'Biblioteca autodidacta' + (PRUEBAS ? ' (pruebas)' : ''), ENT = PRUEBAS ? 'pruebas' : 'publica';
  function tiene(k, v) { return "appProperties has { key='" + k + "' and value='" + v + "' }"; }
  async function carpeta() {
    var L = (await meta(API + 'files?spaces=drive&fields=files(id)&orderBy=createdTime&q=' + q("mimeType='application/vnd.google-apps.folder' and trashed=false and " + tiene('carpeta', ENT)))).files;
    if (L && L.length) return L[0].id;
    return (await meta(API + 'files?fields=id', cuerpo('POST', { name: CARPETA, mimeType: 'application/vnd.google-apps.folder', appProperties: { carpeta: ENT }, description: 'Copias automáticas de tu biblioteca. Para recuperar una: menú → Copia en Google Drive.' }))).id;
  }
  async function copias() {
    var L = [], pag = ''; do { var r = await meta(API + 'files?spaces=drive&pageSize=100&orderBy=modifiedTime desc&fields=nextPageToken,files(id,name,size,modifiedTime,appProperties)&q=' + q('trashed=false and ' + tiene('copia', ENT)) + (pag ? '&pageToken=' + q(pag) : '')); L = L.concat(r.files || []); pag = r.nextPageToken; } while (pag && L.length < 500);
    return L.map(function (f) { var p = f.appProperties || {}; return { id: f.id, nombre: f.name, tam: +f.size || 0, t: +p.t || Date.parse(f.modifiedTime), equipo: p.equipo || '', disp: p.disp, dia: p.dia, h: p.h, fija: p.fija === '1', dossiers: +p.dossiers || 0, marcas: +p.marcas || 0, paginas: +p.paginas || 0 }; }).sort(function (a, b) { return b.t - a.t; });
  }
  async function subir(id, m, blob, avance) {
    if (blob.size <= 4.5 * 1048576) {
      var L = 'bib' + Math.random().toString(36).slice(2), b = new Blob(['--' + L + '\r\nContent-Type: application/json; charset=UTF-8\r\n\r\n' + JSON.stringify(m) + '\r\n--' + L + '\r\nContent-Type: application/zip\r\n\r\n', blob, '\r\n--' + L + '--']);
      return meta(SUBE + (id ? '/' + id : '') + '?uploadType=multipart&fields=id', { method: id ? 'PATCH' : 'POST', headers: { 'Content-Type': 'multipart/related; boundary=' + L }, body: b });
    }
    // Grande (muchas fotos): por tramos, y si se corta sigue donde iba
    var c = cuerpo(id ? 'PATCH' : 'POST', m); c.headers['X-Upload-Content-Type'] = 'application/zip'; c.headers['X-Upload-Content-Length'] = String(blob.size);
    var ses = (await pedir(SUBE + (id ? '/' + id : '') + '?uploadType=resumable&fields=id', c)).headers.get('Location'), i = 0, TR = 8 * 1048576, mal = 0; if (!ses) throw falla('servidor', 'sin sesión');
    for (;;) {
      var r; try { r = await pedir(ses, { method: 'PUT', headers: { 'Content-Range': 'bytes ' + (i < 0 ? '*' : i + '-' + (Math.min(blob.size, i + TR) - 1)) + '/' + blob.size }, body: i < 0 ? undefined : blob.slice(i, i + TR) }); }
      catch (e) { if ((e.cod !== 'red' && e.cod !== 'servidor') || ++mal > 4) throw e; await new Promise(function (z) { setTimeout(z, 1500 * mal); }); i = -1; continue; }
      if (r.status !== 308) return r.json();
      var ra = /-(\d+)$/.exec(r.headers.get('Range') || ''); i = ra ? +ra[1] + 1 : 0; if (avance) avance(i / blob.size);
    }
  }

  // ----- Guardar -----
  function equipo() { var u = navigator.userAgent, n = /OPR\//.test(u) ? 'Opera' : /Edg\//.test(u) ? 'Edge' : /Firefox\//.test(u) ? 'Firefox' : /Chrome\//.test(u) ? 'Chrome' : 'Navegador', s = /Windows/.test(u) ? 'Windows' : /Android/.test(u) ? 'Android' : /iPhone|iPad/.test(u) ? 'iOS' : /Mac OS/.test(u) ? 'Mac' : /Linux/.test(u) ? 'Linux' : ''; return n + (s ? ' en ' + s : ''); }
  function hoy() { var d = new Date(); return d.getFullYear() + '-' + ('0' + (d.getMonth() + 1)).slice(-2) + '-' + ('0' + d.getDate()).slice(-2); }
  function vacia(antes, x) { return !!antes && ((antes.dossiers > 2 && x.dossiers < antes.dossiers / 2) || (antes.marcas > 9 && x.marcas < antes.marcas / 2) || (antes.paginas > 3 && x.paginas < antes.paginas / 2)); }
  function turno(f) { return navigator.locks ? navigator.locks.request('autodidacta-drive', { ifAvailable: true }, function (l) { return l ? f() : false; }) : f(); }
  var enCurso = null;
  function guardar(forzar) { return enCurso || (enCurso = turno(function () { return guardar_(forzar); }).finally(function () { enCurso = null; })); }
  async function guardar_(forzar) {
    var s = leer(); if (!s.on) return false; fase = 'guardando'; avisar();
    try {
      var x = await R.huella(); if (!forzar && x.h === s.h) { sucia = null; return true; }
      var disp = s.disp || Math.random().toString(36).slice(2, 10), C = (await copias()).filter(function (c) { return c.disp === disp && !c.fija; }), de = C.filter(function (c) { return c.dia === hoy(); })[0], blob = await R.armar();
      // Si de pronto hay mucho menos que en la copia anterior, esa se conserva aparte y no se borra sola
      if (C[0] && vacia(C[0], x)) { await meta(API + 'files/' + C[0].id + '?fields=id', cuerpo('PATCH', { name: C[0].nombre.replace(/\.zip$/, '') + ' (conservada).zip', appProperties: { fija: '1' } })); if (de && de.id === C[0].id) de = null; C.shift(); }
      var m = { name: 'Biblioteca ' + hoy() + ' - ' + equipo() + '.zip', appProperties: { copia: ENT, disp: disp, dia: hoy(), t: String(Date.now()), h: x.h, equipo: equipo(), dossiers: String(x.dossiers), marcas: String(x.marcas), paginas: String(x.paginas) } };
      if (de) await subir(de.id, m, blob); else { m.parents = [await carpeta()]; m.mimeType = 'application/zip'; await subir('', m, blob); }
      var sobran = C.filter(function (c) { return c !== de; }).slice(COPIAS - 1); for (var i = 0; i < sobran.length; i++) await meta(API + 'files/' + sobran[i].id + '?fields=id', cuerpo('PATCH', { trashed: true })).catch(function () {}); // a la papelera de Drive, no se borran
      if (!leer().on) return false; // se desconectó mientras tanto
      poner({ disp: disp, h: x.h, ultimo: Date.now(), tam: blob.size, error: '' }); fallos = 0; esperar = 0; sucia = null;
      try { var rk = JSON.parse(ls('autodidacta-respaldo-v1') || '{}') || {}; rk.last = Date.now(); localStorage.setItem('autodidacta-respaldo-v1', JSON.stringify(rk)); } catch (e) {}
      return true;
    } catch (e) {
      if (!e.cod) console.error(e); fallos++; esperar = Date.now() + Math.min(30, Math.pow(2, fallos)) * MIN; if (!sucia) sucia = { h: '', t0: Date.now(), t: 0 };
      if (leer().on) poner({ error: e.cod === 'pase' ? '' : e.cod || 'otro' }); return false;
    } finally { fase = ''; avisar(); }
  }
  // Cada medio minuto mira si algo cambió; guarda cuando la persona para un momento, o a los cinco minutos si sigue de largo
  var mirando = false, RITMO = { calma: MIN, largo: 5 * MIN, entre: 3 * MIN };
  async function mirar(ya) {
    var s = leer(); if (!s.on || !disponible() || mirando || enCurso) return; mirando = true;
    try {
      var x = await R.huella(), t = Date.now();
      if (x.h === s.h) { if (sucia) { sucia = null; avisar(); } return; }
      if (!sucia) { sucia = { h: x.h, t0: t, t: t }; avisar(); } else if (sucia.h !== x.h) { sucia.h = x.h; sucia.t = t; }
      if (!hayPase() || navigator.onLine === false || t < esperar) return;
      if (ya || !s.ultimo || ((t - sucia.t >= RITMO.calma || t - sucia.t0 >= RITMO.largo) && t - s.ultimo >= RITMO.entre)) await guardar();
    } catch (e) { console.warn(e); } finally { mirando = false; }
  }
  setInterval(function () { if (document.visibilityState === 'visible') mirar(); }, 30000);
  document.addEventListener('visibilitychange', function () { if (document.visibilityState === 'hidden') mirar(true); });
  addEventListener('online', function () { esperar = 0; mirar(); });
  addEventListener('storage', function (e) { if (e.key === K) avisar(); });

  // ----- El permiso dura una hora: se renueva aprovechando un clic normal (abrir un dossier, volver al inicio), nunca a mitad de la lectura -----
  function gesto(e) {
    var s = leer(), t = Date.now(); if (!s.on || !disponible() || hayPase(10 * MIN) || t - ultGesto < 10 * MIN || navigator.onLine === false) return;
    var a = e.target && e.target.closest && e.target.closest('a.open,#homeBtn,#casa,#irNotas'); if (!a && !(sucia && e.target.closest && e.target.closest('.wrap a,.wrap button'))) return; if (e.target.closest('dialog')) return;
    if (!oauth()) { cargar().catch(function () {}); return; } ultGesto = t;
    pedirPase(false).then(function () { esperar = 0; avisar(); mirar(); }, function (er) { if (er.cod === 'negado') poner({ error: 'negado' }); avisar(); });
  }
  var raiz = null; setInterval(function () { try { var d = document.getElementById('vista').contentDocument, r = d && d.documentElement; if (r && r !== raiz && d.readyState !== 'loading') { raiz = r; d.defaultView.addEventListener('click', gesto, true); } } catch (e) {} }, 700);
  if (leer().on && disponible()) { setTimeout(function () { cargar().catch(function () {}); mirar(); }, 4000); }

  window.__drive = {
    estado: estado, alCambiar: function (f) { oyentes.push(f); }, preparar: cargar, copias: copias,
    conectar: async function () {
      var antes = leer(); await pedirPase(!antes.on); fase = 'conectando'; avisar();
      try {
        var u = (await meta(API + 'about?fields=user(emailAddress,displayName)')).user || {}, L = antes.on && antes.correo === u.emailAddress ? [] : await copias();
        poner({ on: true, correo: u.emailAddress || '', disp: antes.disp || Math.random().toString(36).slice(2, 10), h: antes.correo === u.emailAddress ? antes.h : '', error: '' }); fallos = 0; esperar = 0;
        L = L.filter(function (c) { return c.disp !== leer().disp; });
        // La más reciente va primero, salvo que esté casi vacía al lado de otra
        var M = L.slice().sort(function (a, b) { return b.dossiers * 50 + b.marcas + b.paginas - (a.dossiers * 50 + a.marcas + a.paginas); })[0]; if (M && vacia(M, L[0])) { L.splice(L.indexOf(M), 1); L.unshift(M); }
        return L;
      } finally { fase = ''; avisar(); }
    },
    guardar: function () { esperar = 0; return hayPase() ? guardar(true) : pedirPase(false).then(function () { return guardar(true); }); },
    bajar: async function (id) { return (await pedir(API + 'files/' + encodeURIComponent(id) + '?alt=media')).arrayBuffer(); },
    pase: function () { return hayPase() ? Promise.resolve() : pedirPase(false); },
    desconectar: function () { var t = pase && pase.t, O = oauth(), s = leer(); guardarPase(null); sucia = null; try { localStorage.setItem(K, JSON.stringify({ disp: s.disp })); } catch (e) {} try { if (t && O) O.revoke(t, function () {}); } catch (e) {} avisar(); },
    admin: PRUEBAS ? { caducar: function () { guardarPase(null); ultGesto = 0; avisar(); }, mirar: function () { return mirar(true); }, ritmo: RITMO } : null
  };
})();
