  // ===== Sonido de cada lugar: todo se hace en el momento, sin descargas. La música del salón es la de la app =====
  // salón: la música del tocadiscos · patio: agua, pájaros (de noche, grillos) · juegos: música retro suave · altillo: casi silencio
  var SO = null, SOV = { mus: 1, filt: 18000, agua: 0, aves: 0, retro: 0, aire: 0 }, sigAve = 0, sigGrillo = 0;
  function sonidos() {
    if (SO) return SO; try {
      var m = ctx(), a = m.ctx, sal = a.createGain(); sal.connect(a.destination); SO = { a: a, m: m, sal: sal };
      // la música de la app pasa por un filtro mientras se está en la cafetería: al alejarse se oye detrás de la pared
      SO.fil = a.createBiquadFilter(); SO.fil.type = 'lowpass'; SO.fil.frequency.value = 18000; SO.fil.Q.value = .4; SO.mus = a.createGain(); SO.fil.connect(SO.mus); SO.mus.connect(a.destination); m.gain.disconnect(); m.gain.connect(SO.fil);
      SO.agua = lazo(agua(a), sal); SO.aire = lazo(aire(a), sal); SO.aves = canal(sal); SO.eco = eco(a, 1.6, .35); SO.aves.connect(SO.eco); SO.eco.connect(sal); SO.retro = canal(a.destination); retro(a.sampleRate).then(function (b) { if (!SO) return; var s = a.createBufferSource(); s.buffer = b; s.loop = true; s.connect(SO.retro); s.start(); SO.rs = s; }).catch(function () {});
    } catch (e) { SO = null; } return SO;
    function canal(d) { var g = a.createGain(); g.gain.value = 0; g.connect(d); return g; }
    function lazo(b, d) { var g = canal(d), s = a.createBufferSource(); s.buffer = b; s.loop = true; s.connect(g); s.start(); g.s = s; return g; }
  }
  function callaLugares() { if (!SO) return; var q = SO; SO = null; try { q.m.gain.disconnect(); q.m.gain.connect(q.a.destination); [q.agua, q.aire].forEach(function (g) { g.s.stop(); }); if (q.rs) q.rs.stop(); q.sal.disconnect(); q.retro.disconnect(); q.mus.disconnect(); } catch (e) {} }
  function eco(a, d, v) { var c = a.createConvolver(), n = Math.floor(a.sampleRate * d), b = a.createBuffer(2, n, a.sampleRate); for (var k = 0; k < 2; k++) { var x = b.getChannelData(k); for (var i = 0; i < n; i++) x[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / n, 3) * v; } c.buffer = b; return c; }
  // agua: gotas que caen en la fuente (cada gota es una burbuja que sube de tono) sobre un murmullo muy bajo
  function agua(a) {
    var R = a.sampleRate, n = R * 7, b = a.createBuffer(2, n, R); for (var c = 0; c < 2; c++) {
      var x = b.getChannelData(c), z = 0, y = 0; for (var i = 0; i < n; i++) { var w = Math.random() * 2 - 1; z += (w - z) * .11; y += (z - y) * .025; x[i] = (z - y) * .085 * (1 + .35 * Math.sin(i / n * 6.283 * 3 + c) + .2 * Math.sin(i / n * 6.283 * 11)); }
      for (var k = 0; k < 560; k++) { var t0 = Math.floor(Math.random() * n), f = 420 * Math.pow(2, Math.random() * 2.3), d = .018 + Math.random() * .05, am = .014 + .05 * Math.pow(Math.random(), 3), L = Math.floor(d * 5 * R), ph = 0, su = 1 + Math.random() * 3; for (i = 0; i < L; i++) { var t = i / R; ph += 6.2832 * f * (1 + t * su) / R; x[(t0 + i) % n] += Math.sin(ph) * am * Math.exp(-t / d) * Math.min(1, i / 60); } }
    } return b;
  }
  // el altillo no queda mudo: un aire muy leve, como de cuarto grande
  function aire(a) { var R = a.sampleRate, n = R * 6, b = a.createBuffer(2, n, R); for (var c = 0; c < 2; c++) { var x = b.getChannelData(c), z = 0, F = Math.floor(R * .5), tmp = new Float32Array(n + F); for (var i = 0; i < n + F; i++) { z += ((Math.random() * 2 - 1) - z) * .012; tmp[i] = z; } for (i = 0; i < n; i++) x[i] = i < F ? tmp[i] * (i / F) + tmp[n + i] * (1 - i / F) : tmp[i]; } return b; }
  function silbo(f0, f1, d, v, cu, pan) { var a = SO.a, t = a.currentTime + (cu || 0), o = a.createOscillator(), g = a.createGain(), p = a.createStereoPanner ? a.createStereoPanner() : null; o.frequency.setValueAtTime(f0, t); o.frequency.exponentialRampToValueAtTime(f1, t + d); g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(v, t + d * .25); g.gain.linearRampToValueAtTime(0, t + d); o.connect(g); if (p) { p.pan.value = pan || 0; g.connect(p); p.connect(SO.aves); } else g.connect(SO.aves); o.start(t); o.stop(t + d + .02); }
  function ave() {
    var pan = Math.random() * 1.6 - .8, q = Math.floor(Math.random() * 4), v = .035 + Math.random() * .04, b = 2300 + Math.random() * 1500, i, t = 0;
    if (q === 0) for (i = 0; i < 3 + Math.random() * 3; i++) { silbo(b, b * 1.35, .07, v, t, pan); t += .13; }
    if (q === 1) { silbo(b * 1.3, b, .16, v, 0, pan); silbo(b * .92, b * 1.12, .2, v, .24, pan); }
    if (q === 2) for (i = 0; i < 9; i++) { silbo(b * (1.1 + .12 * (i % 2)), b * (1 + .1 * (i % 2)), .045, v * .7, t, pan); t += .06; }
    if (q === 3) { silbo(b * .7, b * .95, .22, v, 0, pan); silbo(b * .95, b * .72, .26, v, .3, pan); silbo(b * .7, b * .8, .12, v, .64, pan); }
  }
  function grillo() { var pan = Math.random() * 1.4 - .7, f = 4300 + Math.random() * 500; for (var i = 0; i < 4; i++) silbo(f, f * .985, .034, .022, i * .052, pan); }
  // música retro: ocho compases lentos, onda triangular en el bajo, arpegio de pulso suave y una melodía corta
  function retro(R) {
    var bpm = 84, ng = 60 / bpm, dur = 16 * 4 * ng, K = window.OfflineAudioContext || window.webkitOfflineAudioContext, a = new K(2, Math.floor(R * (dur + 2.5)), R), sale = a.createGain(), fi = a.createBiquadFilter(), re = eco(a, 2.2, .22); fi.type = 'lowpass'; fi.frequency.value = 3200; sale.connect(fi); fi.connect(a.destination); fi.connect(re); re.connect(a.destination);
    var pulso = (function () { var n = 24, re_ = new Float32Array(n), im = new Float32Array(n); for (var i = 1; i < n; i++) im[i] = 2 / (i * Math.PI) * Math.sin(i * Math.PI * .25); return a.createPeriodicWave(re_, im); })();
    function hz(m) { return 440 * Math.pow(2, (m - 69) / 12); }
    function no(m, t, d, v, ti, pan, vib) { var o = a.createOscillator(), g = a.createGain(), p = a.createStereoPanner(); if (ti === 'p') o.setPeriodicWave(pulso); else o.type = ti; o.frequency.value = hz(m); if (vib) { var l = a.createOscillator(), lg = a.createGain(); l.frequency.value = 5; lg.gain.setValueAtTime(0, t); lg.gain.linearRampToValueAtTime(hz(m) * .006, t + d * .7); l.connect(lg); lg.connect(o.frequency); l.start(t); l.stop(t + d + .1); } g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(v, t + .012); g.gain.exponentialRampToValueAtTime(v * .45, t + d * .6); g.gain.linearRampToValueAtTime(0, t + d); p.pan.value = pan || 0; o.connect(g); g.connect(p); p.connect(sale); o.start(t); o.stop(t + d + .02); }
    var AC = [[41, [57, 60, 64, 67]], [40, [55, 59, 62, 67]], [38, [53, 57, 60, 64]], [43, [53, 57, 59, 65]], [36, [55, 59, 60, 64]], [45, [55, 60, 64, 67]], [38, [53, 57, 60, 65]], [43, [53, 59, 62, 65]]];
    var ME = [[0, 76, 1.5], [1.5, 79, .5], [2, 77, 1], [3, 72, 1], [4, 74, 1.5], [6, 71, 1.5], [8, 72, 1], [9, 74, .5], [9.5, 76, .5], [10, 77, 1.5], [12, 74, 2.5], [16, 79, 1.5], [17.5, 76, .5], [18, 72, 1.5], [20, 76, 1], [21, 74, 1], [22, 72, 1], [24, 69, 1], [25, 72, 1], [26, 77, 1.5], [28, 76, .5], [28.5, 74, 2.5]];
    for (var v = 0; v < 2; v++) AC.forEach(function (c, i) { var t = (v * 8 + i) * 4 * ng; no(c[0], t, ng * 1.4, .15, 'triangle'); no(c[0], t + ng * 1.5, ng * .5, .1, 'triangle'); no(c[0] + 12, t + ng * 2.5, ng * .9, .09, 'triangle'); for (var k = 0; k < 8; k++) no(c[1][[0, 2, 1, 3, 2, 3, 1, 2][k]], t + k * ng / 2, ng * .45, .024, 'p', k % 2 ? .4 : -.4); });
    ME.forEach(function (q) { no(q[1], q[0] * ng, q[2] * ng * .95, .042, 'p', .08, q[2] > 1); no(q[1] - 12, (32 + q[0]) * ng, q[2] * ng * .95, .05, 'triangle', -.1, q[2] > 1); });
    for (v = 0; v < 64; v++) { var b = a.createBuffer(1, Math.floor(R * .05), R), x = b.getChannelData(0); for (var i = 0; i < x.length; i++) x[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / x.length, 6); var s = a.createBufferSource(), g = a.createGain(), f = a.createBiquadFilter(); f.type = 'highpass'; f.frequency.value = 6000; g.gain.value = v % 2 ? .035 : .014; s.buffer = b; s.connect(f); f.connect(g); g.connect(a.destination); s.start(v * ng + (v % 4 === 3 ? ng / 2 : 0)); }
    return a.startRendering().then(function (b) { // la cola del eco se dobla al principio para que el lazo no se note
      var n = Math.floor(R * dur), q = a.createBuffer(2, n, R); for (var c = 0; c < 2; c++) { var x = b.getChannelData(c), y = q.getChannelData(c); for (var i = 0; i < n; i++) y[i] = x[i] + (i + n < x.length ? x[i + n] : 0); } return q; });
  }
  // cada cuadro: a dónde deben ir los volúmenes según dónde está la persona
  function ambienteSonoro(t) {
    if (modo === 'calle' || modo === 'salir') return; var s = sonidos(); if (!s || t - (s.t || 0) < 120) return; s.t = t;
    var z = P.zona || 's', x = P.x, y = P.y, noche = mezcla[2] > .5, lej = function (px, py) { return Math.hypot(x - px, y - py); }, V = SOV, on = MM().on ? 1 : 0;
    var pat = z === 'p' ? 1 : z === 's' ? Math.max(0, 1 - lej(-3.5, 1.8) / 3.2) * .4 : 0, jue = z === 'j' ? 1 : z === 's' ? Math.max(0, 1 - lej(3.5, 1.9) / 3) * .35 : 0, arr = z === 'a' ? 1 : P.n === 2 ? P.z / ALT : 0; if (P.n === 2) jue = 1 - arr;
    if (/^(arcade|consola)$/.test(modo)) jue = .45; V.agua = pat * (z === 'p' ? .35 + .65 * Math.max(0, 1 - lej(-6.75, 2.55) / 5) : .5) * 1.45; V.aves = pat * (noche ? .8 : 1); V.retro = jue * on * vol() * 4.6; V.aire = arr * .32 + pat * .2;
    V.mus = z === 's' ? 1 - .25 * jue : z === 'a' ? .26 : z === 'p' ? Math.max(.1, .42 - lej(-3.5, 1.8) * .06) : Math.max(0, .3 - lej(3.5, 1.9) * .12); if (P.n === 2) V.mus = .26 * arr; V.filt = z === 's' ? 18000 : z === 'a' ? 2600 : z === 'p' ? 1100 : 600;
    var a = s.a.currentTime; [['agua', V.agua], ['aves', V.aves], ['retro', V.retro], ['aire', V.aire], ['mus', V.mus]].forEach(function (q) { s[q[0]].gain.setTargetAtTime(q[1], a, .55); }); s.fil.frequency.setTargetAtTime(V.filt, a, .4);
    if (V.aves > .05) { if (!noche && t > sigAve) { sigAve = t + 900 + Math.random() * 4200; ave(); } if (noche && t > sigGrillo) { sigGrillo = t + 260 + Math.random() * 500; grillo(); } }
  }
