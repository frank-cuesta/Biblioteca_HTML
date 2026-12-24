// ===== Cafetería (prueba en 2D): el lugar es una imagen de la maqueta 3D; el personaje camina encima con la misma perspectiva =====
(function () {
  var $ = function (i) { return document.getElementById(i); }, B = 'cafe/', DAT = /*__DATOS__*/{}, QUIETO = matchMedia('(prefers-reduced-motion: reduce)').matches;
  var W = 1920, H = 1080, modo = 'calle', T0 = performance.now();
  function ls(k, d) { try { var v = JSON.parse(localStorage.getItem(k)); return v == null ? d : v; } catch (e) { return d; } }
  function pon(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} }
  var KC = 'autodidacta-cafe-v1', M = ls(KC, {}), antes = M.ult || 0; M.tazas = M.tazas || {}; M.visitas = (M.visitas || 0) + 1; M.ult = Date.now(); pon(KC, M);
  var NOMBRE = (ls('autodidacta-perfil-v1', {}).nombre || '').trim().split(/\s+/)[0] || '';

  // ---- Cámara: la misma con que se hizo la imagen ----
  var C = [.12, -1.35, 1.62], TG = [.22, 5, 1.32], LEN = 21.5 / 36;
  function res(a, b) { return [a[0] - b[0], a[1] - b[1], a[2] - b[2]]; } function esc(a, b) { return a[0] * b[0] + a[1] * b[1] + a[2] * b[2]; } function cru(a, b) { return [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]]; } function nor(a) { var l = Math.hypot(a[0], a[1], a[2]); return [a[0] / l, a[1] / l, a[2] / l]; }
  var F = nor(res(TG, C)), R = nor(cru(F, [0, 0, 1])), U = cru(R, F);
  function pro(x, y, z) { var d = res([x, y, z], C), q = esc(d, F); return { x: W * (.5 + esc(d, R) / q * LEN), y: H / 2 - W * esc(d, U) / q * LEN, z: q }; }
  function piso(px, py) { var a = (px / W - .5) / LEN, b = (H / 2 - py) / W / LEN, d = [F[0] + R[0] * a + U[0] * b, F[1] + R[1] * a + U[1] * b, F[2] + R[2] * a + U[2] * b]; if (d[2] > -.02) return null; var t = -C[2] / d[2]; return [C[0] + d[0] * t, C[1] + d[1] * t]; }

  // ---- Carga ----
  var IM = {}, faltan = 0;
  function img(n) { return new Promise(function (ok, no) { var i = new Image(); i.onload = function () { IM[n] = i; ok(i); }; i.onerror = no; i.src = B + n + '.webp'; }); }
  var listo = Promise.all(['fachada', 'hoja'].map(img)).then(function () { $('fach').src = IM.fachada.src; $('hoja').src = IM.hoja.src; return Promise.all(['fondo', 'yo', 'tapa1', 'tapa2', 'tapa3', 'tapa4', 'cerca', 'cerca_habla', 'cerca_parpadeo', 'cerca_sorpresa'].map(img)); }).then(function () {
    $('fondo').src = IM.fondo.src; $('gato').style.backgroundImage = 'url(' + IM.fondo.src + ')'; $('cBase').src = IM.cerca.src;
    document.querySelectorAll('#cerca .ex').forEach(function (e) { var c = DAT.cab; e.src = IM['cerca_' + e.dataset.e].src; e.style.left = c.x0 * W + 'px'; e.style.top = (1 - c.y1) * H + 'px'; e.style.width = (c.x1 - c.x0) * W + 'px'; e.style.height = (c.y1 - c.y0) * H + 'px'; });
    var b = $('entrar'); b.disabled = false; b.lastChild.textContent = 'Entrar'; b.focus({ preventScroll: true });
  });
  listo.catch(function () { $('entrar').lastChild.textContent = 'No se pudo cargar. Revisa tu conexión.'; });
  [[700, 268, 150], [846, 268, 150], [993, 268, 150], [295, 425, 120], [1048, 280, 110]].forEach(function (l, i) { var d = document.createElement('div'), k = W / 1300; d.className = 'luz'; d.style.cssText = 'left:' + (l[0] - l[2]) * k + 'px;top:' + (l[1] - l[2] + 14) * k + 'px;width:' + l[2] * 2 * k + 'px;height:' + l[2] * 2 * k + 'px;animation-delay:-' + i * 1.7 + 's'; $('mundo').appendChild(d); });

  // ---- Encuadre: cubre la pantalla y sigue un poco al personaje ----
  var P = { x: -.05, y: .95, th: Math.PI, f: 8, an: 0, vx: 0, vy: 0 }, ca = { x: .5, y: .5, z: 1.04 }, deriva = 0;
  function encuadre(el, cx, cy, z) { var s = Math.max(innerWidth / W, innerHeight / H) * z, x = innerWidth / 2 - cx * W * s, y = innerHeight / 2 - cy * H * s; x = Math.min(0, Math.max(innerWidth - W * s, x)); y = Math.min(0, Math.max(innerHeight - H * s, y)); el.style.transform = 'translate(' + x + 'px,' + y + 'px) scale(' + s + ')'; return { s: s, x: x, y: y }; }
  var vis = { s: 1, x: 0, y: 0 };

  // ---- Suelo y obstáculos (en metros) ----
  var CIR = [[-2.5, 2.73, .52], [-2.45, 3.75, .5], [-2.4, 4.73, .52], [-.75, 4.95, .36], [-2.35, 5.25, .48]];
  function libre(x, y) {
    if (x < -3.05 || x > 2.72 || y > 5.35) return false; if (y < 1.45 && Math.abs(x) > .7) return false; if (y < .7) return false;
    if (x > -.62 && y > 3.66) return false; if (x < -.62 && x > -1.5 && y > 5.2) return false;
    for (var i = 0; i < CIR.length; i++) if (Math.hypot(x - CIR[i][0], y - CIR[i][1]) < CIR[i][2]) return false; return true;
  }
  var LUG = [
    { id: 'barra', x: 1.5, y: 3.5, r: 1.35, a: [1.72, 5.42, 2.05], t: 'Hablar' }, { id: 'gato', x: -1.85, y: 3.6, r: .72, a: [-2.5, 3.8, 1.15], t: 'Acariciar al gato' }, { id: 'discos', x: 2.55, y: 3.4, r: .62, a: [3.2, 3.35, 1.55], t: 'Cambiar el disco' },
    { id: 'llaveros', x: 2.55, y: 2.35, r: .75, a: [3.4, 2.75, 2.72], t: 'Mirar tus llaveros' }, { id: 'sillon', x: -1.7, y: 4.7, r: .6, a: [-2.35, 4.75, 1.25], t: 'Sentarse un rato' }, { id: 'piano', x: -1.7, y: 5.3, r: .55, a: [-2.35, 6, 1.6], t: 'Tocar el piano' }, { id: 'puerta', x: -.05, y: 1.0, r: .5, a: [-.05, 1.6, 1.0], t: 'Salir' }];
  var cerca = null, tec = {}, meta = null;

  // ---- Dibujo ----
  var cv = $('cv'), g = cv.getContext('2d'), polvo = [], gotas = [];
  for (var i = 0; i < 46; i++) polvo.push([Math.random(), Math.random(), Math.random() * 6.3, .4 + Math.random()]);
  for (i = 0; i < 70; i++) gotas.push([Math.random(), Math.random(), .6 + Math.random() * .7]);
  var VEN = [pro(-3.5, 2.55, 2.75), pro(-3.5, 5.45, 2.75), pro(-3.5, 5.45, .98), pro(-3.5, 2.55, .98)];
  function dibujar(t) {
    g.clearRect(0, 0, W, H); var c = document.body.dataset.clima;
    if (c === 'noche') { g.save(); g.beginPath(); VEN.forEach(function (v, i) { g[i ? 'lineTo' : 'moveTo'](v.x, v.y); }); g.clip(); g.fillStyle = 'rgba(20,24,70,.55)'; g.fillRect(0, 0, 520, 760); g.strokeStyle = 'rgba(210,225,255,.5)'; g.lineWidth = 1.6; g.beginPath(); gotas.forEach(function (d) { var y = ((d[1] + t * .00075 * d[2]) % 1) * 640 + 130, x = d[0] * 380; g.moveTo(x, y); g.lineTo(x - 5, y + 30 * d[2]); }); g.stroke(); g.restore(); }
    if (modo !== 'calle') {
      var p = pro(P.x, P.y, 0), S = DAT.spr, k = S.z / p.z, az = Math.atan2(P.x - C[0], P.y - C[1]), d = ((Math.round((P.th + az) / (Math.PI / 4)) % 8) + 8) % 8, fw = IM.yo.width / 9, fh = IM.yo.height / 8, w = (S.x1 - S.x0) * W * k, h = (S.y1 - S.y0) * H * k, x = p.x - (S.px - S.x0) / (S.x1 - S.x0) * w, y = p.y - (S.y1 - S.py) / (S.y1 - S.y0) * h;
      g.save(); g.translate(p.x + 6 * k, p.y); g.scale(1, .24); var gr = g.createRadialGradient(0, 0, 0, 0, 0, 92 * k); gr.addColorStop(0, 'rgba(20,8,4,.62)'); gr.addColorStop(.6, 'rgba(20,8,4,.3)'); gr.addColorStop(1, 'rgba(20,8,4,0)'); g.fillStyle = gr; g.beginPath(); g.arc(0, 0, 92 * k, 0, 7); g.fill(); g.restore();
      var re = P.f === 8 && !QUIETO ? Math.sin(t / 900) * .0035 : 0; g.drawImage(IM.yo, P.f * fw, d * fh, fw, fh, x, y - h * re, w, h * (1 + re));
      [[1, 2.73], [2, 3.75], [3, 4.73], [4, 4.95]].forEach(function (o) { if (P.y > o[1]) { var q = DAT.tapa[o[0]]; g.drawImage(IM['tapa' + o[0]], q[0], q[1]); } });
    }
    // polvo en la luz de la ventana y vapor
    if (c !== 'noche' && !QUIETO) { g.fillStyle = c === 'dorado' ? 'rgba(255,224,150,.8)' : 'rgba(255,214,150,.5)'; polvo.forEach(function (d) { var u = (d[0] + t * .000008 * d[3]) % 1, v = d[1], x = 200 + u * 900, y = 330 + u * 330 + v * 260 + Math.sin(t / 2600 + d[2]) * 16, a = Math.sin(u * Math.PI) * (.35 + .65 * Math.abs(Math.sin(t / 1900 + d[2]))); g.globalAlpha = a * .7; g.beginPath(); g.arc(x, y, 1.3 + d[3], 0, 7); g.fill(); }); g.globalAlpha = 1; }
    [[1216, 566], [396, 678]].forEach(function (o, j) { g.lineCap = 'round'; for (var s = 0; s < 2; s++) { g.beginPath(); for (var n = 0; n <= 12; n++) { var yy = o[1] - n * 4.2, xx = o[0] + (s * 9 - 4) + Math.sin(n * .55 - t / 520 + s * 2 + j) * n * .55; g[n ? 'lineTo' : 'moveTo'](xx, yy); } g.strokeStyle = 'rgba(255,240,220,.13)'; g.lineWidth = 5; g.stroke(); } });
  }

  // ---- Bucle ----
  var tA = performance.now(), dormido = false;
  function paso(t) {
    requestAnimationFrame(paso); if (document.hidden || modo === 'salir') return; var dt = Math.min(.05, (t - tA) / 1000); tA = t;
    if (modo === 'andar' || modo === 'entrando') {
      var vx = 0, vy = 0;
      if (modo === 'entrando') { vy = 1; if (P.y > 2.15) { modo = 'andar'; if (M.visitas < 4) $('ayuda').classList.add('ver'); } }
      else { vx = (tec.d ? 1 : 0) - (tec.a ? 1 : 0); vy = (tec.w ? 1 : 0) - (tec.s ? 1 : 0); if (vx || vy) { meta = null; $('ayuda').classList.remove('ver'); } else if (meta) { vx = meta[0] - P.x; vy = meta[1] - P.y; if (Math.hypot(vx, vy) < .06) { vx = vy = 0; meta = null; } } }
      var l = Math.hypot(vx, vy), v = 1.75; if (l) { vx = vx / l * v; vy = vy / l * v; }
      P.vx += (vx - P.vx) * Math.min(1, dt * 11); P.vy += (vy - P.vy) * Math.min(1, dt * 11); if (Math.hypot(P.vx, P.vy) < .05) P.vx = P.vy = 0;
      var nx = P.x + P.vx * dt, ny = P.y + P.vy * dt, x0 = P.x, y0 = P.y; if (modo === 'entrando' || libre(nx, ny)) { P.x = nx; P.y = ny; } else if (libre(nx, P.y)) P.x = nx; else if (libre(P.x, ny)) P.y = ny; else meta = null;
      var va = Math.hypot(P.x - x0, P.y - y0) / Math.max(dt, .001);
      if (l) { var q = Math.atan2(vx, -vy), dd = Math.atan2(Math.sin(q - P.th), Math.cos(q - P.th)); P.th += dd * Math.min(1, dt * 13); }
      if (va > .15) { P.an += dt * va / 1.75 * 13; P.f = Math.floor(P.an) % 8; if (P.f % 4 === 1 && P.pf !== P.f) pisada(); P.pf = P.f; } else { P.f = 8; P.pf = -1; if (meta && t - (meta[2] || t) > 500) meta = null; }
      var m = null, bd = 9; if (modo === 'andar') LUG.forEach(function (o) { var e = Math.hypot(P.x - o.x, P.y - o.y); if (e < o.r && e / o.r < bd) { bd = e / o.r; m = o; } }); if (m !== cerca) { cerca = m; $('pis').classList.toggle('ver', !!m); if (m) $('pis').lastChild.textContent = m.t; }
    }
    var s = pro(P.x, P.y, .9), qx = .5 + (s.x / W - .5) * .5, qz = 1.04; if (modo === 'quieto') { deriva += dt; qx = .3 + Math.sin(deriva / 14) * .1; qz = 1.28; } if (modo === 'llaveros') { qx = .95; qz = 1.5; }
    var e = Math.min(1, dt * (modo === 'quieto' ? .7 : 2.6)); ca.x += (qx - ca.x) * e; ca.z += (qz - ca.z) * e; ca.y += ((modo === 'quieto' ? .56 : .5) - ca.y) * e; vis = encuadre($('mundo'), ca.x, ca.y, ca.z);
    if (cerca && modo === 'andar') { var a = pro(cerca.a[0], cerca.a[1], cerca.a[2]), pi = $('pis'), w = pi.offsetWidth, X = Math.min(innerWidth - w - 14, Math.max(14, a.x * vis.s + vis.x - w / 2)), Y = Math.min(innerHeight - 70, Math.max(80, a.y * vis.s + vis.y - 22)); pi.style.transform = 'translate(' + X + 'px,' + Y + 'px)'; }
    if (IM.yo) dibujar(t);
  }
  requestAnimationFrame(paso);

  // ---- Sonido: la música es la de toda la app; los ruiditos se sintetizan ----
  function MM() { try { return window.parent !== window ? window.parent.__MUS || (window.parent.__MUS = {}) : (window.__M = window.__M || {}); } catch (e) { return {}; } }
  function vol() { var v = ls('autodidacta-ajustes-v1', {}).musica; return (v && v.vol != null ? v.vol : 45) / 100 * .9; }
  var teniaMusica = !!(MM().on);
  function ctx() { var m = MM(), Q = window.parent.AudioContext || window.parent.webkitAudioContext; if (!m.ctx) m.ctx = new Q(); if (!m.gain) { m.gain = m.ctx.createGain(); m.gain.gain.value = 0; m.gain.connect(m.ctx.destination); } return m; }
  function rampa(m, a, s) { var q = m.gain.gain, t = m.ctx.currentTime; q.cancelScheduledValues(t); q.setValueAtTime(q.value, t); q.linearRampToValueAtTime(a, t + s); }
  function pista(id, v, s) {
    var m = ctx(); m.ctx.resume(); if (m.on) rampa(m, 0, .5); M.pista = id; pon(KC, M);
    return fetch(id === 'lofi' ? 'musica/lofi.flac' : 'musica/' + id + '.mp3').then(function (r) { return r.arrayBuffer(); }).then(function (a) { return m.ctx.decodeAudioData(a); }).then(function (b) { if (modo === 'salir') return; if (m.src) try { m.src.stop(); } catch (e) {} m.src = m.ctx.createBufferSource(); m.src.buffer = b; m.src.loop = true; m.src.connect(m.gain); m.src.start(); m.buf = b; m.fuente = 'cafe:' + id; m.on = true; m.blocked = false; rampa(m, vol() * (v == null ? 1 : v), s || 1.2); pintaMus(); }).catch(function () {});
  }
  function pintaMus() { var m = MM(); $('bMus').classList.toggle('on', !!m.on); $('bMus').setAttribute('aria-pressed', !!m.on); }
  $('bMus').onclick = function () { var m = ctx(); if (m.on) { rampa(m, 0, .4); m.on = false; } else if (m.src && /^cafe:/.test(m.fuente || '')) { m.ctx.resume(); m.on = true; rampa(m, vol(), .6); } else pista(M.pista || 'cafe'); pintaMus(); this.blur(); };
  function nota(f, d, v, tipo, cu) { try { var m = ctx(), a = m.ctx, t = a.currentTime + (cu || 0), o = a.createOscillator(), q = a.createGain(); o.type = tipo || 'sine'; o.frequency.value = f; q.gain.setValueAtTime(0, t); q.gain.linearRampToValueAtTime(v, t + .008); q.gain.exponentialRampToValueAtTime(.0001, t + d); o.connect(q); q.connect(a.destination); o.start(t); o.stop(t + d + .05); } catch (e) {} }
  function ruido(d, v, fr, cu, q) { try { var a = ctx().ctx, t = a.currentTime + (cu || 0), b = a.createBuffer(1, a.sampleRate * d, a.sampleRate), x = b.getChannelData(0); for (var i = 0; i < x.length; i++) x[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / x.length, 2.2); var s = a.createBufferSource(), f = a.createBiquadFilter(), k = a.createGain(); s.buffer = b; f.type = q ? 'bandpass' : 'lowpass'; f.frequency.value = fr; f.Q.value = q || .7; k.gain.value = v; s.connect(f); f.connect(k); k.connect(a.destination); s.start(t); } catch (e) {} }
  function pisada() { ruido(.09, .05, 260 + Math.random() * 90); }
  function campanita() { [1568, 2093, 2637].forEach(function (f, i) { nota(f, 1.1, .028, 'sine', i * .09); }); }
  function ronroneo() { try { var a = ctx().ctx, t = a.currentTime, o = a.createOscillator(), l = a.createOscillator(), lg = a.createGain(), k = a.createGain(), f = a.createBiquadFilter(); o.type = 'sawtooth'; o.frequency.value = 52; l.frequency.value = 23; lg.gain.value = .05; f.type = 'lowpass'; f.frequency.value = 210; k.gain.setValueAtTime(0, t); k.gain.linearRampToValueAtTime(.09, t + .4); k.gain.setValueAtTime(.09, t + 2.2); k.gain.linearRampToValueAtTime(0, t + 3); l.connect(lg); lg.connect(k.gain); o.connect(f); f.connect(k); k.connect(a.destination); o.start(); l.start(); o.stop(t + 3.1); l.stop(t + 3.1); } catch (e) {} }
  var lluvia = null; function llover(si) { try { if (lluvia) { var L = lluvia; lluvia = null; L.k.gain.linearRampToValueAtTime(0, L.a.currentTime + 1.5); setTimeout(function () { L.s.stop(); }, 1700); } if (!si) return; var a = ctx().ctx, b = a.createBuffer(1, a.sampleRate * 3, a.sampleRate), x = b.getChannelData(0), z = 0; for (var i = 0; i < x.length; i++) { z = z * .96 + (Math.random() * 2 - 1) * .04; x[i] = z * 2 + (Math.random() < .0006 ? (Math.random() - .5) * .7 : 0); } var s = a.createBufferSource(), k = a.createGain(); s.buffer = b; s.loop = true; k.gain.value = 0; k.gain.linearRampToValueAtTime(.32, a.currentTime + 2); s.connect(k); k.connect(a.destination); s.start(); lluvia = { s: s, k: k, a: a }; } catch (e) {} }

  // ---- La puerta ----
  function calle(z, op) { var c = $('calle'), s = Math.max(innerWidth / W, innerHeight / H) * z, x = innerWidth / 2 - .5 * W * s, y = innerHeight / 2 - (z > 1.001 ? .5 + .06 * Math.min(1, (z - 1) / 3) : .5) * H * s; c.style.transform = 'translate(' + x + 'px,' + y + 'px) scale(' + s + ')'; if (op != null) c.style.opacity = op; }
  calle(1);
  function entrar() {
    if (modo !== 'calle' || $('entrar').disabled) return; modo = 'abriendo'; $('entrar').style.opacity = 0; $('entrar').style.pointerEvents = 'none'; $('entrar').blur();
    ruido(.06, .22, 1500, 0, 2); ruido(.5, .03, 420, .12, 5); campanita(); pista(M.pista || 'cafe', .35, 1.5); $('calle').classList.add('abre'); $('mundo').style.filter = QUIETO ? '' : 'blur(3px)';
    setTimeout(function () {
      $('mundo').style.transition = 'filter 1s'; $('mundo').style.filter = 'blur(0)'; modo = 'entrando'; var t0 = performance.now(), D = QUIETO ? 200 : 1500;
      (function z(t) { var k = Math.min(1, (t - t0) / D), e = k * k * (3 - 2 * k); calle(1 + e * 5.2, k > .72 ? 1 - (k - .72) / .28 : 1); if (k < 1) requestAnimationFrame(z); else { $('calle').style.display = 'none'; $('mundo').style.filter = ''; ruido(.22, .3, 190); ruido(.05, .14, 1300, .05, 2); var m = MM(); if (m.on) rampa(m, vol(), 1.6); } })(t0);
    }, QUIETO ? 200 : 760);
  }
  $('entrar').onclick = entrar;
  function salir() {
    if (modo === 'salir') return; modo = 'salir'; campanita(); ruido(.22, .25, 190, .3); llover(false); var m = MM(); if (!teniaMusica && m.on) { rampa(m, 0, .5); m.on = false; try { m.src.stop(m.ctx.currentTime + .55); } catch (e) {} m.src = null; }
    var ic = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M4 9h13v5a5 5 0 0 1-5 5H9a5 5 0 0 1-5-5z"/><path d="M17 10h1.5a2.5 2.5 0 0 1 0 5H17M8 3v2.5M12 3v2.5"/></svg>';
    try { if (window.parent.__zoomV) { window.parent.__zoomV('#/home', { boton: 'irCafe', titulo: 'Cafetería', icono: ic, acento: '#5b6b4a', papel: '#1a100c', tinta: '#fbf1df' }); return; } } catch (e) {} location.href = 'index.html';
  }
  $('bCasa').onclick = salir;

  if (matchMedia('(pointer:coarse)').matches) $('ayuda').textContent = 'Toca el piso para caminar';
  // ---- Bartender ----
  var tEsc = 0, tPar = 0, opA = [], sel = 0, escribiendo = null;
  function cara(e) { document.querySelectorAll('#cerca .ex').forEach(function (x) { x.classList.toggle('ver', x.dataset.e === e); }); }
  function parpadear() { clearTimeout(tPar); tPar = setTimeout(function () { if (!escribiendo && $('charla').classList.contains('ver')) { cara('parpadeo'); setTimeout(function () { if (!escribiendo) cara(''); }, 130); } parpadear(); }, 2200 + Math.random() * 2800); }
  function hablar(txt, ops, gesto) {
    clearInterval(tEsc); $('ops').innerHTML = ''; opA = []; var i = 0, p = $('frase'); p.textContent = ''; if (gesto) cara(gesto);
    function fin() { clearInterval(tEsc); escribiendo = null; p.textContent = txt; cara(''); opciones(ops || [{ t: 'Gracias', f: menu }]); }
    escribiendo = fin; if (QUIETO) { fin(); return; }
    setTimeout(function () { tEsc = setInterval(function () { i++; p.textContent = txt.slice(0, i); var c = txt[i - 1]; if (i % 5 === 1) cara(/[a-záéíóúñ]/i.test(c) ? 'habla' : ''); if (i % 5 === 3) cara(''); if (i % 3 === 1 && /[a-záéíóú]/i.test(c)) nota(190 + Math.random() * 60, .05, .012, 'triangle'); if (i >= txt.length) fin(); }, 24); }, gesto ? 260 : 0);
  }
  function opciones(L) { opA = L; sel = 0; $('ops').innerHTML = L.map(function (o, i) { return '<button style="animation-delay:' + i * 45 + 'ms" data-i="' + i + '"><kbd>' + (i + 1) + '</kbd><span>' + o.t + (o.s ? '<small>' + o.s + '</small>' : '') + '</span></button>'; }).join(''); marca(); }
  function marca() { document.querySelectorAll('#ops button').forEach(function (b, i) { b.classList.toggle('sel', i === sel); }); }
  function elegir(i) { var o = opA[i]; if (!o) return; nota(520, .08, .03); opA = []; o.f(); }
  $('ops').addEventListener('click', function (e) { var b = e.target.closest('button'); if (b) elegir(+b.dataset.i); }); $('ops').addEventListener('mousemove', function (e) { var b = e.target.closest('button'); if (b && +b.dataset.i !== sel) { sel = +b.dataset.i; marca(); } }); $('dice').addEventListener('click', function () { if (escribiendo) escribiendo(); });
  function saludo() {
    var h = new Date().getHours(), n = NOMBRE ? ', ' + NOMBRE : '', dias = antes ? (Date.now() - antes) / 864e5 : 0;
    if (!M.saludo) { M.saludo = 1; pon(KC, M); return 'Bienvenido a la barra' + n + '. Aquí nadie te apura. ¿Qué te sirvo hoy?'; }
    if (dias > 5) return 'Te extrañamos' + n + '. El gato preguntó por ti. ¿Lo de siempre?';
    return [h < 12 ? 'Buenos días' + n + '. ¿Qué te sirvo hoy?' : h < 19 ? 'Buenas tardes' + n + '. Llegas en la mejor hora de luz.' : 'Buenas noches' + n + '. ¿Día largo?', 'Volviste' + n + '. Tu banca sigue tibia.', 'Pasa' + n + '. Acabo de moler café.'][M.visitas % 3];
  }
  function abrirCharla() { modo = 'charla'; cerca = null; $('pis').classList.remove('ver'); $('ayuda').classList.remove('ver'); P.f = 8; P.th = Math.PI; $('cerca').classList.add('ver'); $('charla').classList.add('ver'); $('izq').style.opacity = 0; parpadear(); zoomCerca(performance.now()); hablar(saludo(), MENU); }
  var zc = 0; function zoomCerca(t0) { var id = ++zc; (function z(t) { if (id !== zc) return; var k = Math.min(1, (t - t0) / 1400), e = 1 - Math.pow(1 - k, 3), an = innerWidth / innerHeight < 1.1; encuadre($('cerca'), an ? .33 : .5, .5, 1.1 - .08 * e + (QUIETO ? 0 : Math.sin((t - t0) / 4200) * .004)); requestAnimationFrame(z); })(t0); }
  function cerrarCharla(m) { zc++; clearInterval(tEsc); clearTimeout(tPar); escribiendo = null; opA = []; $('charla').classList.remove('ver'); $('cerca').classList.remove('ver'); $('izq').style.opacity = ''; modo = m || 'andar'; }
  function menu() { hablar(['¿Algo más?', '¿Qué más te provoca?', 'Dime.'][Math.floor(Math.random() * 3)], MENU); }
  var MENU = [
    { t: 'Un tinto cortico', s: 'Una ronda de tres cartas', f: function () { hablar('Sale un tinto. Aquí pondría tres cartas sobre la barra, de lo que ya leíste. En esta prueba todavía no están conectadas.', [{ t: 'Me sirve la idea', f: menu }, { t: 'Volver', f: menu }]); } },
    { t: 'Un café especial', s: 'Cambia el ambiente del lugar', f: cafes },
    { t: 'Algo para despejarme', s: 'Un minuto para respirar', f: respirar },
    { t: '¿Qué me recomiendas?', f: recomendar },
    { t: 'Cuéntame algo', f: contar },
    { t: 'Solo quiero estar aquí', s: 'La música, y nadie te pide nada', f: function () { hablar('Entonces quédate. Yo no digo nada.', [{ t: 'Gracias', f: function () { cerrarCharla(); quedarse(); } }]); } },
    { t: 'Por ahora no, gracias', f: function () { cerrarCharla(); } }];
  var CAF = { noche: ['Café de medianoche', 'Afuera empieza a llover', 'Oscuro, con un toque de cacao. Mira la ventana.'], dorado: ['Capuchino dorado', 'El sol entra más bajo', 'Leche tibia, panela y canela. Se siente como un domingo.'] };
  function cafes() { var L = Object.keys(CAF).map(function (k) { return { t: CAF[k][0], s: CAF[k][1], f: function () { M.tazas[k] = M.tazas[k] || Date.now(); pon(KC, M); clima(k); var n = Object.keys(M.tazas).length; hablar(CAF[k][2] + ' Llevas ' + n + ' de 2 tazas probadas.', [{ t: 'Ver cómo quedó el lugar', f: function () { cerrarCharla(); } }, { t: 'Pedir otra cosa', f: menu }]); } }; }); if (document.body.dataset.clima) L.push({ t: 'Déjalo como estaba', f: function () { clima(''); hablar('Listo. Atardecer otra vez.', MENU); } }); L.push({ t: 'Volver', f: menu }); hablar('Estos no los sirvo en cualquier parte. ¿Cuál?', L); }
  function clima(k) { document.body.dataset.clima = k; llover(k === 'noche'); }
  function respirar() {
    hablar('Mira la luz. Cuando sube, tomas aire. Cuando baja, lo sueltas.', [{ t: 'Empezar', f: function () {
      cerrarCharla('respirar'); document.body.classList.add('quieto'); var n = 0, s = $('soplo'), a = $('ayuda'); a.style.cssText = 'opacity:1!important;font-size:22px;padding:14px 28px';
      (function ciclo() { if (modo !== 'respirar') return; if (n++ >= 6) { finR(); hablarFin(); return; } a.textContent = 'Toma aire'; s.style.transition = 'opacity 4s ease-in-out'; s.style.opacity = 1; tR = setTimeout(function () { if (modo !== 'respirar') return; a.textContent = 'Suelta despacio'; s.style.transition = 'opacity 6s ease-in-out'; s.style.opacity = 0; tR = setTimeout(ciclo, 6000); }, 4000); })();
    } }, { t: 'Mejor otra cosa', f: menu }]);
  }
  var tR = 0; function finR() { clearTimeout(tR); document.body.classList.remove('quieto'); $('soplo').style.transition = 'opacity .8s'; $('soplo').style.opacity = 0; $('ayuda').style.cssText = ''; $('ayuda').classList.remove('ver'); modo = 'andar'; } function hablarFin() { abrirCharla(); hablar('Mejor, ¿no? Ese lo invita la casa.', MENU); }
  function recomendar() {
    var m = null; ls('autodidacta-indice-v1', []).forEach(function (d) { if (!d || !d.dossier) return; var s = ls(d.key, null), u = s && +new Date(s.updated || 0) || 0; if (u && (!m || u > m.u)) m = { u: u, d: d }; });
    if (!m) { hablar('Todavía no te conozco ninguna lectura. Cuando empieces un dossier, vuelve y me cuentas.', [{ t: 'Trato hecho', f: menu }]); return; }
    hablar('La última vez ibas en «' + (m.d.title || 'tu dossier').replace(/^Dossier [IVX\d]+\s*·\s*/, '') + '». Yo descansaría un rato y volvería a ese.', [{ t: 'Volver a leerlo', f: function () { try { modo = 'salir'; llover(false); window.parent.location.hash = '#/dossier/' + encodeURIComponent(m.d.path); } catch (e) {} } }, { t: 'Mejor me quedo un rato', f: menu }]);
  }
  var HIS = ['Dicen que el café lo descubrió un pastor de Etiopía, Kaldi, porque sus cabras no paraban de saltar. Es leyenda, pero las cabras me caen bien.', 'Tratar de recordar algo sin mirar enseña más que volver a leerlo. Por eso mis cartas no traen la respuesta por delante.', 'Aquí pides un tinto y te traigo café. En España te traen vino. No digo cuál es mejor.', 'El gato llegó un martes de lluvia y nunca pagó la cuenta. Ahora técnicamente es el dueño.'];
  function contar() { var i = M.his || 0; M.his = (i + 1) % HIS.length; pon(KC, M); hablar(HIS[i], [{ t: 'Cuéntame otra', f: contar }, { t: 'Volver', f: menu }], i === 3 ? 'sorpresa' : ''); }

  // ---- Los demás rincones ----
  function quedarse() { modo = 'quieto'; deriva = 0; document.body.classList.add('quieto'); $('pis').classList.remove('ver'); cerca = null; }
  function usar(id) {
    if (id === 'barra') abrirCharla(); if (id === 'puerta') salir(); if (id === 'sillon') quedarse();
    if (id === 'gato') { ronroneo(); P.th = -Math.PI / 2; burbuja('Prrr…'); }
    if (id === 'piano') { var E = [262, 294, 330, 392, 440, 523, 587, 659], k = Math.floor(Math.random() * 4); [0, 2, 4, 3, 1].forEach(function (d, i) { var f = E[(k + d) % 8]; nota(f, 1.5, .06, 'triangle', i * .24); nota(f * 2, .7, .014, 'sine', i * .24); }); P.th = Math.PI; }
    if (id === 'discos') hoja('<h2>Tocadiscos</h2><p>Escoge qué suena en la cafetería.</p>' + [['cafe', 'Café lleno de vida', 'Guitarra bossa'], ['ciudad', 'Ciudad despierta', 'Jazz alegre'], ['lluvia', 'Lluvia de tarde', 'Kalimba y calma'], ['lampara', 'Lámpara de escritorio', 'Kalimba suave'], ['lofi', 'Lofi original', 'El de siempre']].map(function (p) { return '<button class="pst' + (MM().on && (M.pista || 'cafe') === p[0] ? ' on' : '') + '" data-p="' + p[0] + '"><i></i><span><b>' + p[1] + '</b><small>' + p[2] + '</small></span></button>'; }).join(''));
    if (id === 'llaveros') { var o = Object.keys(ls('autodidacta-llaveros-v1', {}).own || {}); hoja('<h2>Tus llaveros</h2>' + (o.length ? '<p>Los que te has ganado leyendo.</p><div class="lls">' + o.map(function (i) { return '<img src="llaveros/' + encodeURIComponent(i) + '.webp" alt="" loading="lazy">'; }).join('') + '</div>' : '<p>Esta pared es para lo que te ganes leyendo. Los que ves colgados son de muestra.</p>')); }
  }
  var tB = 0; function burbuja(t) { var a = $('ayuda'); a.textContent = t; a.classList.add('ver'); clearTimeout(tB); tB = setTimeout(function () { a.classList.remove('ver'); }, 2600); }
  function hoja(h) { modo = 'hoja'; $('hojC').innerHTML = h + '<button class="cie">Cerrar</button>'; $('hoj').classList.add('ver'); $('pis').classList.remove('ver'); cerca = null; $('hojC').querySelector('.cie').focus(); }
  function cierraHoja() { $('hoj').classList.remove('ver'); modo = 'andar'; }
  $('hoj').addEventListener('click', function (e) { var b = e.target.closest('.pst'); if (b) { ruido(.5, .05, 2600, 0, 1); pista(b.dataset.p); document.querySelectorAll('.pst').forEach(function (x) { x.classList.toggle('on', x === b); }); return; } if (e.target === $('hoj') || e.target.closest('.cie')) cierraHoja(); });
  $('pis').onclick = function () { if (cerca) usar(cerca.id); this.blur(); };

  // ---- Teclado y mouse ----
  var TK = { w: 'w', a: 'a', s: 's', d: 'd', ArrowUp: 'w', ArrowLeft: 'a', ArrowDown: 's', ArrowRight: 'd' };
  function suelta() { if (modo === 'quieto') { modo = 'andar'; document.body.classList.remove('quieto'); return true; } if (modo === 'respirar') { finR(); return true; } }
  addEventListener('keydown', function (e) {
    if (e.ctrlKey || e.metaKey || e.altKey) return; var k = e.key.length === 1 ? e.key.toLowerCase() : e.key, d = TK[k];
    if (suelta()) { e.preventDefault(); return; }
    if (modo === 'calle') { if (k === 'e' || k === 'Enter' || d === 'w') { e.preventDefault(); entrar(); } return; }
    if (modo === 'hoja') { if (k === 'Escape') cierraHoja(); return; }
    if (modo === 'charla') {
      if (escribiendo && (k === 'Enter' || k === ' ' || k === 'e')) { e.preventDefault(); escribiendo(); return; } if (k === 'Escape') { cerrarCharla(); return; } if (!opA.length) return;
      if (d === 'w' || d === 's') { e.preventDefault(); sel = (sel + (d === 's' ? 1 : opA.length - 1)) % opA.length; marca(); } else if (k === 'Enter' || k === 'e' || k === ' ') { e.preventDefault(); elegir(sel); } else if (/^[1-9]$/.test(k)) elegir(+k - 1); return;
    }
    if (d) { tec[d] = 1; e.preventDefault(); } else if ((k === 'e' || k === 'Enter') && cerca && !e.repeat && !(k === 'Enter' && document.activeElement && document.activeElement.tagName === 'BUTTON' && document.activeElement.id !== 'pis')) { e.preventDefault(); usar(cerca.id); }
  });
  addEventListener('keyup', function (e) { var d = TK[e.key.length === 1 ? e.key.toLowerCase() : e.key]; if (d) tec[d] = 0; }); addEventListener('blur', function () { tec = {}; });
  $('mundo').addEventListener('pointerdown', function (e) { if (suelta() || modo !== 'andar') return; var q = piso((e.clientX - vis.x) / vis.s, (e.clientY - vis.y) / vis.s), x = (e.clientX - vis.x) / vis.s, y = (e.clientY - vis.y) / vis.s; LUG.forEach(function (o) { var a = pro(o.a[0], o.a[1], o.a[2] - .35); if (Math.hypot(a.x - x, a.y - y) < 90) q = [o.x, o.y]; }); if (q) { meta = [Math.max(-3, Math.min(2.7, q[0])), Math.max(1.5, Math.min(5.3, q[1])), performance.now()]; $('ayuda').classList.remove('ver'); } });
  $('calle').addEventListener('click', entrar);
  addEventListener('resize', function () { if (modo === 'calle') calle(1); });
  addEventListener('pagehide', function () { llover(false); });
  window.__cafe = { P: P, ir: function (x, y) { P.x = x; P.y = y; }, usar: usar, modo: function () { return modo; }, libre: libre, pro: pro };
  pintaMus();
})();
