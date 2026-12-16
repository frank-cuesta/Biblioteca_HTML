/* ===== Canciones de la biblioteca: generadas en el navegador, en bucle sin corte =====
   Cada canción describe su forma (tempo, compases) y su arreglo; el motor hace el empalme perfecto
   (renderiza una vuelta previa para que las colas ya estén sonando al empezar el bucle). */
var CANCIONES = (function () {
  function rng(seed) { var s = seed >>> 0; return function () { s = (s * 1664525 + 1013904223) >>> 0; return s / 4294967296; }; }
  function mtof(m) { return 440 * Math.pow(2, (m - 69) / 12); }

  // ---------- caja de herramientas: instrumentos y ambientes ----------
  function kit(oc, SR, opt) {
    opt = opt || {};
    var K = { oc: oc, SR: SR, R: rng(opt.seed || 5) };
    var master = oc.createGain(); master.gain.value = opt.master || .6;
    var comp = oc.createDynamicsCompressor(); comp.threshold.value = -20; comp.ratio.value = 3; comp.attack.value = .01; comp.release.value = .3;
    var tone = oc.createBiquadFilter(); tone.type = 'lowpass'; tone.frequency.value = opt.tone || 7000; tone.Q.value = .3;
    master.connect(tone); tone.connect(comp); comp.connect(oc.destination);
    var ir = oc.createBuffer(2, Math.round(SR * (opt.revLen || 2.2)), SR);
    for (var c = 0; c < 2; c++) { var d = ir.getChannelData(c), r2 = rng(31 + c); for (var i = 0; i < d.length; i++) d[i] = (r2() * 2 - 1) * Math.pow(1 - i / d.length, opt.revCurve || 3) * .6; }
    var rev = oc.createConvolver(); rev.buffer = ir; var revG = oc.createGain(); revG.gain.value = opt.rev || .35; rev.connect(revG); revG.connect(master);
    var wow = oc.createOscillator(); wow.frequency.value = .4; var wowG = oc.createGain(); wowG.gain.value = opt.wow == null ? 5 : opt.wow; wow.connect(wowG); wow.start(0);
    var noise = oc.createBuffer(1, SR, SR); (function () { var d = noise.getChannelData(0), r3 = rng(3); for (var i = 0; i < d.length; i++) d[i] = r3() * 2 - 1; })();
    K.master = master; K.rev = rev; K.wowG = wowG; K.noise = noise;
    function bus(g, lp) { var b = oc.createGain(); b.gain.value = g; var f = oc.createBiquadFilter(); f.type = 'lowpass'; f.frequency.value = lp || 20000; b.connect(f); f.connect(master); return b; }
    K.bus = bus;
    function env(g, t, a, peak, dec, sus, dur, rel) { g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(peak, t + a); g.gain.setTargetAtTime(peak * sus, t + a, dec); g.gain.setTargetAtTime(0, t + dur, rel); }
    // piano eléctrico (FM suave)
    var epB = bus(.55, 1900), trem = oc.createGain(); trem.gain.value = .9; var lfo = oc.createOscillator(); lfo.frequency.value = 4.2; var lfoG = oc.createGain(); lfoG.gain.value = .1; lfo.connect(lfoG); lfoG.connect(trem.gain); lfo.start(0);
    epB.disconnect(); var epLP = oc.createBiquadFilter(); epLP.type = 'lowpass'; epLP.frequency.value = opt.epLP || 1900; epB.connect(epLP); epLP.connect(trem); trem.connect(master); trem.connect(rev);
    K.ep = function (t, m, vel, dur) {
      var f = mtof(m), car = oc.createOscillator(), mod = oc.createOscillator(), mg = oc.createGain(), g = oc.createGain(), p2 = oc.createOscillator(), g2 = oc.createGain();
      car.frequency.value = f; mod.frequency.value = f; p2.frequency.value = f * 2; wowG.connect(car.detune); wowG.connect(p2.detune);
      mg.gain.setValueAtTime(f * 1.1 * vel, t); mg.gain.exponentialRampToValueAtTime(f * .05 + 1, t + .9); mod.connect(mg); mg.connect(car.frequency);
      g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(.16 * vel, t + .006); g.gain.exponentialRampToValueAtTime(.05 * vel, t + 1.2); g.gain.setTargetAtTime(0, t + dur, .35);
      g2.gain.setValueAtTime(.025 * vel, t); g2.gain.exponentialRampToValueAtTime(.0008, t + .7);
      car.connect(g); p2.connect(g2); g.connect(epB); g2.connect(epB);
      [car, mod, p2].forEach(function (o) { o.start(t); o.stop(t + dur + 2); });
    };
    // bajo cálido
    K.bass = function (t, m, dur, vel, lp) {
      var o = oc.createOscillator(), o2 = oc.createOscillator(), f = oc.createBiquadFilter(), g = oc.createGain();
      o.type = 'triangle'; o.frequency.value = mtof(m); o2.frequency.value = mtof(m); f.type = 'lowpass'; f.frequency.value = lp || 320;
      g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(.34 * vel, t + .02); g.gain.exponentialRampToValueAtTime(.16 * vel, t + .6); g.gain.setTargetAtTime(0, t + dur, .08);
      o.connect(f); o2.connect(f); f.connect(g); g.connect(master); o.start(t); o2.start(t); o.stop(t + dur + .6); o2.stop(t + dur + .6);
    };
    // batería
    var dr = bus(opt.drums || .5, 5200); K.drums = dr;
    K.kick = function (t, vel) { var o = oc.createOscillator(), g = oc.createGain(); o.frequency.setValueAtTime(110, t); o.frequency.exponentialRampToValueAtTime(42, t + .14); g.gain.setValueAtTime(.85 * vel, t); g.gain.exponentialRampToValueAtTime(.001, t + .42); o.connect(g); g.connect(dr); o.start(t); o.stop(t + .45); };
    K.snare = function (t, vel) {
      var n = oc.createBufferSource(), bp = oc.createBiquadFilter(), g = oc.createGain(); n.buffer = noise; bp.type = 'bandpass'; bp.frequency.value = 1700; bp.Q.value = .7;
      g.gain.setValueAtTime(.3 * vel, t); g.gain.exponentialRampToValueAtTime(.001, t + .22); n.connect(bp); bp.connect(g); g.connect(dr); g.connect(rev); n.start(t, K.R() * .5); n.stop(t + .25);
      var o = oc.createOscillator(), og = oc.createGain(); o.type = 'triangle'; o.frequency.value = 185; og.gain.setValueAtTime(.16 * vel, t); og.gain.exponentialRampToValueAtTime(.001, t + .09); o.connect(og); og.connect(dr); o.start(t); o.stop(t + .1);
    };
    K.brush = function (t, vel) { var n = oc.createBufferSource(), bp = oc.createBiquadFilter(), g = oc.createGain(); n.buffer = noise; bp.type = 'bandpass'; bp.frequency.value = 2600; bp.Q.value = .5; g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(.2 * vel, t + .03); g.gain.exponentialRampToValueAtTime(.001, t + .32); n.connect(bp); bp.connect(g); g.connect(dr); g.connect(rev); n.start(t, K.R() * .5); n.stop(t + .35); };
    K.rim = function (t, vel) { var o = oc.createOscillator(), g = oc.createGain(), bp = oc.createBiquadFilter(); o.type = 'square'; o.frequency.value = 1650; bp.type = 'bandpass'; bp.frequency.value = 1900; bp.Q.value = 4; g.gain.setValueAtTime(.12 * vel, t); g.gain.exponentialRampToValueAtTime(.001, t + .05); o.connect(bp); bp.connect(g); g.connect(dr); g.connect(rev); o.start(t); o.stop(t + .06); };
    K.hat = function (t, vel, open) { var n = oc.createBufferSource(), hp = oc.createBiquadFilter(), g = oc.createGain(); n.buffer = noise; hp.type = 'highpass'; hp.frequency.value = 7200; var d = open ? .24 : .035; g.gain.setValueAtTime(.1 * vel, t); g.gain.exponentialRampToValueAtTime(.001, t + d); n.connect(hp); hp.connect(g); g.connect(dr); n.start(t, K.R() * .5); n.stop(t + d + .02); };
    K.shaker = function (t, vel) { var n = oc.createBufferSource(), bp = oc.createBiquadFilter(), g = oc.createGain(); n.buffer = noise; bp.type = 'bandpass'; bp.frequency.value = 6000; bp.Q.value = 1.2; g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(.09 * vel, t + .02); g.gain.exponentialRampToValueAtTime(.001, t + .09); n.connect(bp); bp.connect(g); g.connect(dr); n.start(t, K.R() * .5); n.stop(t + .1); };
    // campana suave
    K.bell = function (t, m, vel, lp) { var o = oc.createOscillator(), o3 = oc.createOscillator(), g = oc.createGain(), g3 = oc.createGain(), f = oc.createBiquadFilter(); f.type = 'lowpass'; f.frequency.value = lp || 3200; o.frequency.value = mtof(m); o3.frequency.value = mtof(m) * 3.01; wowG.connect(o.detune); g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(.07 * vel, t + .01); g.gain.exponentialRampToValueAtTime(.001, t + 2.2); g3.gain.setValueAtTime(.012 * vel, t); g3.gain.exponentialRampToValueAtTime(.0005, t + .5); o.connect(g); o3.connect(g3); g.connect(f); g3.connect(f); f.connect(master); f.connect(rev); o.start(t); o3.start(t); o.stop(t + 2.4); o3.stop(t + .6); };
    // vibráfono (con trémolo propio)
    var vibB = bus(.6, 4200), vtrem = oc.createGain(); vibB.disconnect(); vtrem.gain.value = .85; var vl = oc.createOscillator(); vl.frequency.value = 5.2; var vlg = oc.createGain(); vlg.gain.value = .15; vl.connect(vlg); vlg.connect(vtrem.gain); vl.start(0); var vf = oc.createBiquadFilter(); vf.type = 'lowpass'; vf.frequency.value = 4200; vibB.connect(vf); vf.connect(vtrem); vtrem.connect(master); vtrem.connect(rev);
    K.vib = function (t, m, vel, dur) { var f = mtof(m), o = oc.createOscillator(), o4 = oc.createOscillator(), g = oc.createGain(), g4 = oc.createGain(); o.frequency.value = f; o4.frequency.value = f * 4; g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(.12 * vel, t + .004); g.gain.exponentialRampToValueAtTime(.0008, t + (dur || 2.6)); g4.gain.setValueAtTime(.02 * vel, t); g4.gain.exponentialRampToValueAtTime(.0003, t + .25); o.connect(g); o4.connect(g4); g.connect(vibB); g4.connect(vibB); o.start(t); o4.start(t); o.stop(t + (dur || 2.6) + .1); o4.stop(t + .3); };
    // kalimba
    K.kal = function (t, m, vel) { var f = mtof(m), o = oc.createOscillator(), o2 = oc.createOscillator(), g = oc.createGain(), g2 = oc.createGain(), lp = oc.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = 3800; o.frequency.value = f; o2.frequency.value = f * 5.4; g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(.13 * vel, t + .003); g.gain.exponentialRampToValueAtTime(.0008, t + 1.6); g2.gain.setValueAtTime(.05 * vel, t); g2.gain.exponentialRampToValueAtTime(.0004, t + .12); o.connect(g); o2.connect(g2); g.connect(lp); g2.connect(lp); lp.connect(master); lp.connect(rev); o.start(t); o2.start(t); o.stop(t + 1.7); o2.stop(t + .15); };
    // marimba de madera suave
    K.mar = function (t, m, vel) { var f = mtof(m), o = oc.createOscillator(), o2 = oc.createOscillator(), o3 = oc.createOscillator(), g = oc.createGain(), g2 = oc.createGain(), g3 = oc.createGain(), lp = oc.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = 2600; o.frequency.value = f; o2.frequency.value = f * 3.93; o3.frequency.value = f * 9.2; g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(.15 * vel, t + .004); g.gain.exponentialRampToValueAtTime(.0008, t + 1.25); g2.gain.setValueAtTime(.035 * vel, t); g2.gain.exponentialRampToValueAtTime(.0004, t + .22); g3.gain.setValueAtTime(.012 * vel, t); g3.gain.exponentialRampToValueAtTime(.0003, t + .05); [o, o2, o3].forEach(function (x, i) { x.connect([g, g2, g3][i]); [g, g2, g3][i].connect(lp); x.start(t); x.stop(t + 1.3); }); lp.connect(master); lp.connect(rev); };
    // flauta de aire (seno con aliento y vibrato tardío)
    K.flute = function (t, m, vel, dur) {
      var f = mtof(m), o = oc.createOscillator(), o2 = oc.createOscillator(), g = oc.createGain(), g2 = oc.createGain(), vb = oc.createOscillator(), vbg = oc.createGain();
      o.frequency.value = f; o2.frequency.value = f * 2; vb.frequency.value = 4.8; vbg.gain.setValueAtTime(0, t); vbg.gain.linearRampToValueAtTime(9, t + Math.min(.6, dur * .6)); vb.connect(vbg); vbg.connect(o.detune); vbg.connect(o2.detune);
      g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(.07 * vel, t + .14); g.gain.setTargetAtTime(.055 * vel, t + .14, .4); g.gain.setTargetAtTime(0, t + dur, .22);
      g2.gain.setValueAtTime(0, t); g2.gain.linearRampToValueAtTime(.012 * vel, t + .14); g2.gain.setTargetAtTime(0, t + dur, .2);
      var n = oc.createBufferSource(), bp = oc.createBiquadFilter(), ng = oc.createGain(); n.buffer = noise; n.loop = true; bp.type = 'bandpass'; bp.frequency.value = f * 2; bp.Q.value = 8; ng.gain.setValueAtTime(0, t); ng.gain.linearRampToValueAtTime(.05 * vel, t + .06); ng.gain.setTargetAtTime(.012 * vel, t + .08, .2); ng.gain.setTargetAtTime(0, t + dur, .2);
      o.connect(g); o2.connect(g2); n.connect(bp); bp.connect(ng); [g, g2, ng].forEach(function (x) { x.connect(master); x.connect(rev); });
      [o, o2, vb].forEach(function (x) { x.start(t); x.stop(t + dur + 1.2); }); n.start(t, K.R() * .5); n.stop(t + dur + 1.2);
    };
    // colchón de cuerdas suaves
    K.pad = function (t, notes, dur, vel, lpF) {
      var f = oc.createBiquadFilter(); f.type = 'lowpass'; f.frequency.value = lpF || 1100; var g = oc.createGain();
      g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(.035 * vel, t + Math.min(1.6, dur * .4)); g.gain.setTargetAtTime(0, t + dur, .9);
      f.connect(g); g.connect(master); g.connect(rev);
      notes.forEach(function (m) { [-7, 7].forEach(function (dt) { var o = oc.createOscillator(); o.type = 'sawtooth'; o.frequency.value = mtof(m); o.detune.value = dt; o.connect(f); o.start(t); o.stop(t + dur + 4); }); });
    };
    // guitarra de nailon (Karplus-Strong)
    var ksCache = {};
    K.gtr = function (t, m, vel) {
      if (!ksCache[m]) {
        var f = mtof(m), len = Math.round(SR * 2.4), b = oc.createBuffer(1, len, SR), d = b.getChannelData(0), N = Math.max(2, Math.round(SR / f)), line = new Float32Array(N), r5 = rng(m * 7 + 1);
        for (var i = 0; i < N; i++) line[i] = (r5() * 2 - 1);
        // suaviza la excitación (púlsada con la yema)
        for (var p = 0; p < 3; p++) for (i = 1; i < N; i++) line[i] = (line[i] + line[i - 1]) * .5;
        var idx = 0, damp = .996 - Math.min(.012, f / 60000);
        for (i = 0; i < len; i++) { var nx = (idx + 1) % N, v = line[idx]; d[i] = v; line[idx] = (v + line[nx]) * .5 * damp; idx = nx; }
        var AT = Math.round(SR * .012); for (i = 0; i < AT; i++) d[i] *= i / AT;
        ksCache[m] = b;
      }
      var s = oc.createBufferSource(), g = oc.createGain(), lp = oc.createBiquadFilter(); s.buffer = ksCache[m]; lp.type = 'lowpass'; lp.frequency.value = opt.gtrLP || 3000;
      g.gain.value = .55 * vel; s.connect(lp); lp.connect(g); g.connect(master); g.connect(rev); s.start(t);
    };

    // piano de fieltro (cálido, ataque suave)
    var pnB = bus(opt.piano || .7, opt.pianoLP || 2200); pnB.connect(rev);
    K.piano = function (t, m, vel, dur) {
      var f = mtof(m), parts = [[1, 1], [2, .32], [3, .12], [4, .05]], dk = 2.8 - Math.min(1.8, (m - 48) / 30);
      parts.forEach(function (p, i) { var o = oc.createOscillator(), g = oc.createGain(); o.frequency.value = f * p[0] * (1 + i * .0004); wowG.connect(o.detune);
        g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(.11 * vel * p[1], t + .012 + i * .002); g.gain.exponentialRampToValueAtTime(.0006, t + dk / (1 + i * .6)); g.gain.setTargetAtTime(0, t + dur, .25);
        o.connect(g); g.connect(pnB); o.start(t); o.stop(t + Math.min(dk, dur + 1.2) + .1); });
      var n = oc.createBufferSource(), hp = oc.createBiquadFilter(), ng = oc.createGain(); n.buffer = noise; hp.type = 'bandpass'; hp.frequency.value = 1400; hp.Q.value = 1; ng.gain.setValueAtTime(.006 * vel, t); ng.gain.exponentialRampToValueAtTime(.0002, t + .04); n.connect(hp); hp.connect(ng); ng.connect(pnB); n.start(t, K.R() * .5); n.stop(t + .05);
    };
    // arpa (cuerda pulsada brillante y larga)
    var hpCache = {};
    K.harp = function (t, m, vel) {
      if (!hpCache[m]) {
        var f = mtof(m), len = Math.round(SR * 3.2), b = oc.createBuffer(1, len, SR), d = b.getChannelData(0), N = Math.max(2, Math.round(SR / f)), line = new Float32Array(N), r5 = rng(m * 13 + 5);
        for (var i = 0; i < N; i++) line[i] = (r5() * 2 - 1); for (var p = 0; p < 2; p++) for (i = 1; i < N; i++) line[i] = (line[i] + line[i - 1]) * .5;
        var idx = 0, damp = .9985 - Math.min(.006, f / 120000);
        for (i = 0; i < len; i++) { var nx = (idx + 1) % N, v = line[idx]; d[i] = v; line[idx] = (v + line[nx]) * .5 * damp; idx = nx; }
        var A = Math.round(SR * .004); for (i = 0; i < A; i++) d[i] *= i / A;
        hpCache[m] = b;
      }
      var s = oc.createBufferSource(), g = oc.createGain(), lp = oc.createBiquadFilter(); s.buffer = hpCache[m]; lp.type = 'lowpass'; lp.frequency.value = 3600;
      g.gain.value = .32 * vel; s.connect(lp); lp.connect(g); g.connect(master); g.connect(rev); s.start(t);
    };
    // celesta (brillo muy suave)
    K.cel = function (t, m, vel) { var f = mtof(m), o = oc.createOscillator(), o2 = oc.createOscillator(), g = oc.createGain(), g2 = oc.createGain(); o.frequency.value = f; o2.frequency.value = f * 4.01; g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(.045 * vel, t + .004); g.gain.exponentialRampToValueAtTime(.0004, t + 1.8); g2.gain.setValueAtTime(.01 * vel, t); g2.gain.exponentialRampToValueAtTime(.0002, t + .3); o.connect(g); o2.connect(g2); g.connect(master); g2.connect(master); g.connect(rev); g2.connect(rev); o.start(t); o2.start(t); o.stop(t + 1.9); o2.stop(t + .35); };
    // cuerdas cálidas (entran despacio)
    K.str = function (t, notes, dur, vel, lpF) {
      var f = oc.createBiquadFilter(); f.type = 'lowpass'; f.frequency.value = lpF || 1500; f.Q.value = .4; var g = oc.createGain();
      g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(.028 * vel, t + Math.min(2.4, dur * .5)); g.gain.setTargetAtTime(0, t + dur, 1.1);
      f.connect(g); g.connect(master); g.connect(rev);
      notes.forEach(function (m) { [-9, 0, 9].forEach(function (dt) { var o = oc.createOscillator(); o.type = 'sawtooth'; o.frequency.value = mtof(m); o.detune.value = dt; var vb = oc.createOscillator(), vg = oc.createGain(); vb.frequency.value = 4.6 + dt * .01; vg.gain.value = 5; vb.connect(vg); vg.connect(o.detune); o.connect(f); o.start(t); vb.start(t); o.stop(t + dur + 5); vb.stop(t + dur + 5); }); });
    };


    // campana dulce: entra sin golpe, se apaga despacio
    K.soft = function (t, m, vel, dur) { var f = mtof(m), o = oc.createOscillator(), o2 = oc.createOscillator(), g = oc.createGain(), g2 = oc.createGain(), lp = oc.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = 1900; o.frequency.value = f; o2.frequency.value = f * 2; wowG.connect(o.detune); var d = dur || 3.2; g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(.075 * vel, t + .05); g.gain.exponentialRampToValueAtTime(.0005, t + d); g2.gain.setValueAtTime(0, t); g2.gain.linearRampToValueAtTime(.012 * vel, t + .05); g2.gain.exponentialRampToValueAtTime(.0002, t + d * .5); o.connect(g); o2.connect(g2); g.connect(lp); g2.connect(lp); lp.connect(master); lp.connect(rev); o.start(t); o2.start(t); o.stop(t + d + .1); o2.stop(t + d * .5 + .1); };
    // koto (cuerda pulsada oriental, con un pequeño deslizamiento al entrar)
    var kCache = {};
    K.koto = function (t, m, vel, slide) {
      if (!kCache[m]) {
        var f = mtof(m), len = Math.round(SR * 2.6), b = oc.createBuffer(1, len, SR), d = b.getChannelData(0), N = Math.max(2, Math.round(SR / f)), line = new Float32Array(N), r5 = rng(m * 17 + 3);
        for (var i = 0; i < N; i++) line[i] = (r5() * 2 - 1) * (i < N * .35 ? 1 : .25);
        var idx = 0, damp = .9975;
        for (i = 0; i < len; i++) { var nx = (idx + 1) % N, v = line[idx]; d[i] = v; line[idx] = (v * .4 + line[nx] * .6) * damp; idx = nx; }
        var A = Math.round(SR * .003); for (i = 0; i < A; i++) d[i] *= i / A;
        kCache[m] = b;
      }
      var s = oc.createBufferSource(), g = oc.createGain(), lp = oc.createBiquadFilter(); s.buffer = kCache[m]; lp.type = 'lowpass'; lp.frequency.value = 3000;
      if (slide) { s.playbackRate.setValueAtTime(Math.pow(2, -2 / 12), t); s.playbackRate.linearRampToValueAtTime(1, t + .12); }
      g.gain.value = .3 * vel; s.connect(lp); lp.connect(g); g.connect(master); g.connect(rev); s.start(t);
    };

    // bombo redondo y corto (sin la caída larga que sonaba a gota)
    K.kick2 = function (t, vel) { var o = oc.createOscillator(), g = oc.createGain(), lp = oc.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = 400; o.frequency.setValueAtTime(78, t); o.frequency.exponentialRampToValueAtTime(52, t + .06); g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(.7 * vel, t + .004); g.gain.exponentialRampToValueAtTime(.001, t + .22); o.connect(g); g.connect(lp); lp.connect(K.drums); o.start(t); o.stop(t + .25); };
    // chasquido de dedos suave (aire breve, sin siseo largo)
    K.snap = function (t, vel) { var n = oc.createBufferSource(), bp = oc.createBiquadFilter(), g = oc.createGain(); n.buffer = noise; bp.type = 'bandpass'; bp.frequency.value = 2200; bp.Q.value = 2.2; g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(.22 * vel, t + .002); g.gain.exponentialRampToValueAtTime(.001, t + .06); n.connect(bp); bp.connect(g); g.connect(K.drums); g.connect(rev); n.start(t, K.R() * .5); n.stop(t + .07); };
    // pizzicato (cuerda pellizcada corta)
    K.pizz = function (t, m, vel) { var f = mtof(m), o = oc.createOscillator(), o2 = oc.createOscillator(), g = oc.createGain(), lp = oc.createBiquadFilter(); o.type = 'triangle'; o.frequency.value = f; o2.frequency.value = f * 2; lp.type = 'lowpass'; lp.frequency.setValueAtTime(3200, t); lp.frequency.exponentialRampToValueAtTime(700, t + .25); g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(.1 * vel, t + .004); g.gain.exponentialRampToValueAtTime(.0005, t + .45); var g2 = oc.createGain(); g2.gain.value = .25; o.connect(g); o2.connect(g2); g2.connect(g); g.connect(lp); lp.connect(master); lp.connect(rev); o.start(t); o2.start(t); o.stop(t + .5); o2.stop(t + .5); };
    // golpecito dulce: kalimba apagada en una nota del acorde
    K.tick = function (t, m, vel) { var f = mtof(m), o = oc.createOscillator(), g = oc.createGain(), lp = oc.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = 1600; o.frequency.value = f; g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(.08 * vel, t + .006); g.gain.exponentialRampToValueAtTime(.0005, t + .32); o.connect(g); g.connect(lp); lp.connect(master); lp.connect(rev); o.start(t); o.stop(t + .34); };
    // ambientes del largo exacto del bucle
    K.vinyl = function (L, amt) { var vb = oc.createBuffer(2, Math.ceil(SR * L), SR); for (var c = 0; c < 2; c++) { var d = vb.getChannelData(c), r4 = rng(99 + c), lp = 0; for (var i = 0; i < d.length; i++) { lp += (r4() * 2 - 1 - lp) * .08; d[i] = lp * .05 + (r4() < .00012 ? (r4() * 2 - 1) * .5 : 0); } } var s = oc.createBufferSource(); s.buffer = vb; s.loop = true; var g = oc.createGain(); g.gain.value = amt || .5; s.connect(g); g.connect(oc.destination); s.start(0); };
    K.rain = function (L, amt) {
      var n = Math.ceil(SR * L), vb = oc.createBuffer(2, n, SR);
      for (var c = 0; c < 2; c++) { var d = vb.getChannelData(c), r = rng(201 + c), b0 = 0, b1 = 0, b2 = 0; for (var i = 0; i < n; i++) { var w = r() * 2 - 1; b0 = .99765 * b0 + w * .099; b1 = .963 * b1 + w * .2965; b2 = .57 * b2 + w * 1.0526; d[i] = (b0 + b1 + b2 + w * .1848) * .05; if (r() < .0009) { var a = (r() * .5 + .2) * .25, k = Math.round(SR * (.004 + r() * .01)); for (var j = 0; j < k && i + j < n; j++) d[i + j] += a * Math.sin(j * (2.2 + r())) * Math.exp(-j / (k / 4)); } }
        // fundido circular del principio con el final para que no se note el empalme
        var X = Math.round(SR * .4); for (i = 0; i < X; i++) { var q = i / X; d[i] = d[i] * q + d[n - X + i] * (1 - q); } }
      var s = oc.createBufferSource(); s.buffer = vb; s.loop = true; var lp = oc.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = 3800; var hp = oc.createBiquadFilter(); hp.type = 'highpass'; hp.frequency.value = 350; var g = oc.createGain(); g.gain.value = amt || .6; s.connect(hp); hp.connect(lp); lp.connect(g); g.connect(oc.destination); s.start(0);
    };
    K.waves = function (L, amt, count) {
      var n = Math.ceil(SR * L), vb = oc.createBuffer(2, n, SR), W = count || 6;
      for (var c = 0; c < 2; c++) { var d = vb.getChannelData(c), r = rng(301 + c), lp = 0, lp2 = 0; for (var i = 0; i < n; i++) { var w = r() * 2 - 1; lp += (w - lp) * .06; lp2 += (lp - lp2) * .3; var ph = (i / n) * W + (c ? .08 : 0), sw = Math.pow(Math.sin(Math.PI * (ph % 1)), 2.4) * (1 - .35 * Math.sin(Math.PI * 2 * ph)); d[i] = lp2 * (.25 + 1.6 * sw) * .35; }
        var X = Math.round(SR * .3); for (i = 0; i < X; i++) { var q = i / X; d[i] = d[i] * q + d[n - X + i] * (1 - q); } }
      var s = oc.createBufferSource(); s.buffer = vb; s.loop = true; var g = oc.createGain(); g.gain.value = amt || .6; s.connect(g); g.connect(oc.destination); s.start(0);
    };
    K.chime = function (t, m, vel) { var o = oc.createOscillator(), o2 = oc.createOscillator(), g = oc.createGain(), g2 = oc.createGain(); o.frequency.value = mtof(m); o2.frequency.value = mtof(m) * 2.76; g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(.03 * vel, t + .005); g.gain.exponentialRampToValueAtTime(.0004, t + 3.4); g2.gain.setValueAtTime(.012 * vel, t); g2.gain.exponentialRampToValueAtTime(.0003, t + 1.2); o.connect(g); o2.connect(g2); g.connect(rev); g2.connect(rev); g.connect(master); o.start(t); o2.start(t); o.stop(t + 3.5); o2.stop(t + 1.3); };
    return K;
  }

  // ---------- el motor del bucle ----------
  async function render(def) {
    var SR = def.sr || 24000, BEAT = 60 / def.bpm, BAR = BEAT * (def.beats || 4), L = BAR * def.bars, PRE = BAR * (def.pre || 2);
    var oc = new OfflineAudioContext(2, Math.ceil(SR * (L + PRE)), SR);
    var K = kit(oc, SR, def.kit);
    var song = def.arrange(K, BEAT, BAR);
    var preBars = def.pre || 2;
    song.schedule(PRE - L, def.bars - preBars); song.schedule(PRE, 0);
    (song.beds || []).forEach(function (b) { b(L); });
    var full = await oc.startRendering();
    var n = Math.round(SR * L), p0 = Math.round(SR * PRE), out = new AudioBuffer({ numberOfChannels: 2, length: n, sampleRate: SR }), pk = 0, c, i;
    for (c = 0; c < 2; c++) { var d = full.getChannelData(c).subarray(p0, p0 + n); for (i = 0; i < n; i++) pk = Math.max(pk, Math.abs(d[i])); }
    var k = pk > 0 ? (def.peak || .85) / pk : 1;
    for (c = 0; c < 2; c++) { var dd = full.getChannelData(c).subarray(p0, p0 + n), o = out.getChannelData(c); for (i = 0; i < n; i++) o[i] = dd[i] * k; }
    return out;
  }
  // utilidades de partitura
  function each(from, bars, fn) { for (var b = from; b < bars; b++) fn(b); }

  // ================== 2. Lluvia de tarde ==================
  // Fa mayor, 68 BPM. Rhodes espaciado, escobillas, bajo redondo, vibráfono que canta y lluvia de fondo.
  var lluvia = {
    id: 'lluvia', nombre: 'Lluvia de tarde', bpm: 68, bars: 16, kit: { seed: 21, rev: .4, epLP: 1700, drums: .42 },
    arrange: function (K, B, BAR) {
      var perc = this.perc;
      // Bbmaj9 – Am9 – Gm9 – C13sus
      var CH = [{ r: 34, v: [57, 60, 62, 65] }, { r: 33, v: [55, 59, 60, 64] }, { r: 31, v: [53, 57, 58, 62] }, { r: 36, v: [53, 58, 62, 64] }];
      var MEL = [[1, 72, .8], [2, 69, .6], [3.5, 67, .7], [5, 69, .7], [6, 64, .6], [9, 72, .7], [10.5, 74, .8], [11.5, 72, .6], [13, 70, .7], [14, 67, .6],
        [17, 77, .7], [18.5, 76, .7], [19.5, 72, .6], [21, 74, .7], [22, 69, .6], [25, 72, .7], [26, 74, .6], [27, 76, .7], [29, 72, .8], [30.5, 67, .6],
        [33, 72, .7], [34, 69, .6], [35.5, 67, .7], [37, 69, .7], [38.5, 72, .6], [41, 74, .8], [42.5, 72, .6], [45, 70, .7], [46, 69, .6],
        [49, 77, .7], [50, 76, .6], [51.5, 74, .6], [53, 72, .8], [54.5, 69, .6], [57, 70, .7], [58, 72, .6], [61, 67, .7]];
      return {
        schedule: function (off, from) {
          each(from || 0, 16, function (bar) {
            var t0 = off + bar * BAR, c = CH[bar % 4], R = K.R;
            c.v.forEach(function (m, k) { K.ep(t0 + k * .03 + R() * .01, m, .7 + R() * .1, BAR * .7); });
            if (bar % 2) c.v.slice(1).forEach(function (m, k) { K.ep(t0 + B * 2.5 + k * .02, m, .35, B * 1.2); });
            K.bass(t0, c.r, B * 2.2, .9); K.bass(t0 + B * 2.5, c.r + 7, B * 1.2, .6);
            if (bar > 0 && perc === 'dulce') { K.tick(t0 + B, c.v[1] + 12, .8); K.tick(t0 + B * 3, c.v[2] + 12, .9); }
          });
          MEL.forEach(function (n) { if (n[0] * B >= (from || 0) * BAR) K.vib(off + n[0] * B, n[1], n[2], 2.4); });
        },
        beds: []
      };
    }
  };

  // ================== 3. Lámpara de escritorio ==================
  // Mi bemol mayor, 70 BPM. Piano de fieltro, contrabajo, escobillas y aro muy suaves. Hecha para leer horas.
  var lampara = {
    id: 'lampara', nombre: 'Lámpara de escritorio', bpm: 70, bars: 16, kit: { seed: 71, rev: .36, drums: .36, piano: .75, pianoLP: 2000, wow: 3 },
    arrange: function (K, B, BAR) {
      var perc = this.perc;
      // Abmaj9 – Gm7 – Fm9 – Bb13sus | … – Cm9 – Bb6
      var CH = [{ r: 44, v: [55, 60, 63, 67] }, { r: 43, v: [53, 58, 62, 65] }, { r: 41, v: [51, 56, 60, 63] }, { r: 46, v: [51, 56, 60, 67] }];
      var CH2 = [CH[0], CH[1], { r: 48, v: [51, 55, 58, 62] }, { r: 46, v: [50, 55, 58, 60] }];
      var MEL = [[0.5, 75, .7], [1.5, 74, .6], [2, 70, .7], [4.5, 72, .6], [5, 70, .7], [6, 67, .6], [8.5, 68, .7], [9.5, 67, .6], [10, 63, .7], [12.5, 65, .6], [13, 67, .7], [14, 70, .7],
        [16.5, 75, .7], [17.5, 77, .6], [18, 75, .7], [20.5, 74, .6], [21, 70, .7], [24.5, 72, .6], [25, 75, .7], [26, 72, .6], [28, 70, .8],
        [32.5, 79, .6], [33.5, 77, .6], [34, 75, .7], [36.5, 74, .6], [37, 70, .7], [40.5, 68, .6], [41, 72, .7], [42, 75, .6], [44, 74, .7],
        [48.5, 75, .6], [49.5, 74, .6], [50, 70, .7], [52.5, 72, .6], [53, 70, .6], [56, 67, .7], [57, 70, .6], [58, 74, .6], [60, 75, .8]];
      return {
        schedule: function (off, from) {
          each(from || 0, 16, function (bar) {
            var t0 = off + bar * BAR, c = (bar >= 12 ? CH2 : CH)[bar % 4], R = K.R;
            c.v.forEach(function (m, k) { K.piano(t0 + k * .045 + R() * .01, m, .55 + R() * .1, BAR * .9); });
            c.v.slice(1).forEach(function (m, k) { K.piano(t0 + B * 2.5 + k * .03, m, .3, B * 1.3); });
            K.bass(t0, c.r - 12, B * 2.2, .7, 260); K.bass(t0 + B * 2.5, c.r - 5, B * 1.2, .45, 260);
            K.kick(t0, .6); K.kick(t0 + B * 2.55, .35);
            if (bar > 0 && perc === 'dulce') { K.tick(t0 + B, c.v[1] + 12, .75); K.tick(t0 + B * 3, c.v[2] + 12, .8); }
            if (bar % 2) K.rim(t0 + B * 3.62, .2);
          });
          MEL.forEach(function (n) { if (n[0] * B >= (from || 0) * BAR) K.piano(off + n[0] * B, n[1], n[2] * .9, B * 1.6); });
        },
        beds: []
      };
    }
  };

  // ================== 4. Domingo lento ==================
  // Sol mayor, 74 BPM. Guitarra de nailon cálida, piano eléctrico de fondo, batería suave y vibráfono.
  var domingo = {
    id: 'domingo', nombre: 'Domingo lento', bpm: 74, bars: 16, kit: { seed: 83, rev: .34, drums: .34, epLP: 1300, wow: 4, gtrLP: 2100 },
    arrange: function (K, B, BAR) {
      // Cmaj9 – Bm7 – Am9 – D9sus
      var CH = [{ r: 36, g: [48, 55, 59, 62, 64], e: [52, 55, 59, 62] }, { r: 35, g: [47, 54, 57, 62, 64], e: [50, 54, 57, 62] },
        { r: 33, g: [45, 52, 55, 59, 60], e: [48, 55, 59, 60] }, { r: 38, g: [50, 55, 57, 60, 64], e: [48, 55, 57, 64] }];
      var PAT = [0, 2, 3, 4, 1, 3, 2, 3];
      // melodía pentatónica de Sol (sol la si re mi) en koto, con deslizamientos: [tiempo, nota, fuerza, desliza]
      var MEL = [[8, 74, .8, 1], [9, 76, .6], [9.5, 74, .5], [10, 71, .7], [12, 69, .7, 1], [13, 67, .6], [14, 69, .6],
        [16, 79, .8, 1], [17.5, 76, .6], [18, 74, .7], [20, 76, .7, 1], [21, 74, .6], [22, 71, .6], [24, 76, .7, 1], [25, 74, .6], [26, 67, .7], [28, 69, .7, 1], [30, 67, .6],
        [40, 74, .8, 1], [41, 76, .6], [42, 79, .7], [44, 81, .7, 1], [45, 79, .6], [46, 76, .6],
        [48, 79, .8, 1], [49.5, 76, .6], [50, 74, .7], [52, 71, .7, 1], [53, 69, .6], [54, 67, .6], [56, 69, .7, 1], [57, 71, .6], [58, 74, .7], [60, 67, .8, 1]];
      return {
        schedule: function (off, from) {
          each(from || 0, 16, function (bar) {
            var t0 = off + bar * BAR, c = CH[bar % 4], R = K.R, sw = function (i) { return (i % 2 ? .56 : 0) * B; };
            for (var i = 0; i < 8; i++) K.gtr(t0 + Math.floor(i / 2) * B + sw(i) + R() * .008, c.g[PAT[i]], (i === 0 ? .62 : .55) * (.85 + R() * .2));
            if (bar % 2 === 0) c.e.forEach(function (m, k) { K.ep(t0 + .05 + k * .06, m, .22, BAR * 1.6); });
            K.bass(t0, c.r, B * 1.8, .75, 260); K.bass(t0 + B * 2.56, c.r + 7, B * 1.1, .5, 260);
            K.kick(t0, .7); K.kick(t0 + B * 2.56, .45);
            if (bar > 0) { K.snare(t0 + B, .45); K.snare(t0 + B * 3, .5); }
            for (var h = 0; h < 8; h++) K.hat(t0 + Math.floor(h / 2) * B + sw(h), (h % 2 ? .35 : .6) * (.8 + R() * .3), false);
          });
          MEL.forEach(function (n) { if (n[0] * B >= (from || 0) * BAR) K.koto(off + n[0] * B, n[1], n[2], n[3]); });
        },
        beds: []
      };
    }
  };

  // ================== Zen: El lugar más tranquilo ==================
  // Re mayor, 58 BPM, sin batería. Piano de fieltro, arpa en arpegios, cuerdas que se abren y celesta.
  // La sensación buscada: entrar al lugar más tranquilo del mundo, cálido y luminoso.
  var zen = {
    id: 'zen', nombre: 'El lugar más tranquilo', bpm: 58, bars: 16, pre: 2, kit: { seed: 97, rev: .55, revLen: 3.6, revCurve: 2.4, wow: 1.5, tone: 6500, master: .65, piano: .6, pianoLP: 2400 },
    arrange: function (K, B, BAR) {
      // Gmaj9 – D/F# – Em9 – Asus4→A | Gmaj9 – Bm9 – Em9 – A6
      var CH = [{ r: 43, v: [54, 59, 62, 69], h: [55, 62, 66, 69, 71, 69, 66, 62] }, { r: 42, v: [54, 57, 62, 64], h: [54, 57, 62, 64, 66, 64, 62, 57] },
        { r: 40, v: [55, 59, 62, 66], h: [52, 59, 62, 66, 67, 66, 62, 59] }, { r: 45, v: [55, 57, 62, 64], h: [57, 62, 64, 67, 69, 67, 64, 61] },
        { r: 43, v: [54, 59, 62, 69], h: [55, 62, 66, 69, 71, 69, 66, 62] }, { r: 47, v: [54, 57, 61, 62], h: [59, 62, 66, 69, 73, 69, 66, 62] },
        { r: 40, v: [55, 59, 62, 66], h: [52, 59, 62, 66, 67, 66, 62, 59] }, { r: 45, v: [54, 57, 61, 66], h: [57, 61, 64, 66, 69, 66, 64, 61] }];
      // melodía de piano, larga y respirada: [tiempo absoluto en negras, nota, duración]
      var MEL = [[1, 74, 2], [3, 76, 1], [4, 78, 3], [7, 76, 1], [8, 74, 3], [11, 73, 1], [12, 76, 4],
        [17, 78, 2], [19, 81, 1], [20, 83, 2], [22, 81, 2], [24, 78, 3], [27, 76, 1], [28, 76, 4],
        [33, 74, 2], [35, 76, 1], [36, 78, 3], [39, 81, 1], [40, 79, 3], [43, 78, 1], [44, 76, 4],
        [49, 78, 2], [51, 76, 1], [52, 74, 3], [55, 73, 1], [56, 71, 2], [58, 73, 2], [60, 74, 4]];
      var CEL = [[6, 86], [14, 88], [22, 90], [30, 85], [38, 86], [46, 88], [54, 83], [62, 86]];
      return {
        schedule: function (off, from) {
          each(from || 0, 16, function (bar) {
            var t0 = off + bar * BAR, c = CH[bar % 8], R = K.R;
            for (var i = 0; i < 8; i++) K.harp(t0 + i * B * .5 + R() * .008, c.h[i], (i === 0 ? .85 : .55) * (.85 + R() * .15));
            c.v.forEach(function (m, k) { K.piano(t0 + k * .06, m, .38, BAR * .95); });
            K.bass(t0, c.r, BAR * .95, .22, 200);
            if (bar % 2 === 0) K.str(t0, c.v.concat([c.v[0] + 12]), BAR * 2 - .2, .9, 1400);
          });
          MEL.forEach(function (n) { if (n[0] * B >= (from || 0) * BAR) K.piano(off + n[0] * B, n[1], .75, n[2] * B * .95); });
          CEL.forEach(function (n) { if (n[0] * B >= (from || 0) * BAR) K.cel(off + n[0] * B + B * .5, n[1], .7); });
        },
        beds: []
      };
    }
  };


  // ================== Zen · perspectivas ==================
  // A. Café lleno de vida: guitarra de nailon alegre con aire de bossa, piano y vibráfono. La A mayor, 92 BPM.
  var zenCafe = {
    id: 'zen_cafe', nombre: 'Café lleno de vida', bpm: 92, bars: 16, kit: { seed: 111, rev: .3, gtrLP: 2600, epLP: 1600, wow: 3 },
    arrange: function (K, B, BAR) {
      var sinVib = this.sinVib;
      // Amaj9 – F#m9 – Bm9 – E13
      var CH = [{ r: 33, g: [57, 61, 64, 68, 71], p: [56, 59, 61, 64] }, { r: 30, g: [54, 57, 61, 64, 68], p: [56, 57, 61, 64] },
        { r: 35, g: [54, 57, 61, 62, 66], p: [54, 57, 61, 62] }, { r: 28, g: [52, 56, 61, 62, 66], p: [56, 61, 62, 66] }];
      // bossa: pulgar en 1 y 3, acorde en el «y» del 1 y del 2 y en el 4
      var GP = [[0, 0, .7], [.5, 1, .5], [.5, 3, .45], [1.5, 2, .5], [1.5, 4, .45], [2, 0, .6], [3, 1, .5], [3, 3, .45], [3.5, 2, .4]];
      var MEL = [[16, 76, .7], [17, 78, .6], [18, 80, .7], [19.5, 78, .6], [20, 73, .7], [22, 76, .6], [24, 74, .7], [25, 76, .6], [26, 78, .7], [28, 80, .7], [29.5, 78, .6], [30, 76, .6],
        [48, 81, .7], [49, 80, .6], [50, 78, .7], [51.5, 76, .6], [52, 73, .7], [54, 76, .6], [56, 74, .7], [57, 73, .6], [58, 71, .7], [60, 73, .7], [62, 76, .6]];
      return {
        schedule: function (off, from) {
          each(from || 0, 16, function (bar) {
            var t0 = off + bar * BAR, c = CH[bar % 4], R = K.R;
            GP.forEach(function (g) { K.gtr(t0 + g[0] * B + R() * .008, g[1] === 0 ? c.r + 24 : c.g[g[1]], g[2] * (.9 + R() * .2)); });
            if (bar % 2) c.p.forEach(function (m, k) { K.piano(t0 + B * 2.5 + k * .03, m + 12, .28, B * 1.2); });
            K.bass(t0, c.r, B * 1.4, .55, 260); K.bass(t0 + B * 1.5, c.r + 7, B * .45, .4, 260); K.bass(t0 + B * 2, c.r + 7, B * 1.4, .5, 260);
          });
          if (!sinVib) MEL.forEach(function (n) { if (n[0] * B >= (from || 0) * BAR) K.vib(off + n[0] * B, n[1], n[2], 2.2); });
        },
        beds: []
      };
    }
  };

  // B. Invernadero: kalimba en ostinato, cuerdas y piano de fieltro bajo un techo de vidrio y plantas. Mi mayor, 76 BPM.
  var zenInv = {
    id: 'zen_invernadero', nombre: 'Invernadero', bpm: 76, bars: 16, kit: { seed: 123, rev: .45, revLen: 2.8, wow: 2, piano: .55, pianoLP: 2200 },
    arrange: function (K, B, BAR) {
      // Emaj9 – C#m9 – Amaj9 – B6sus
      var CH = [{ r: 40, k: [64, 68, 71, 75, 78, 75, 71, 68], v: [56, 59, 63, 66] }, { r: 37, k: [61, 64, 68, 71, 75, 71, 68, 64], v: [56, 59, 63, 64] },
        { r: 33, k: [61, 64, 68, 71, 73, 71, 68, 64], v: [56, 59, 61, 64] }, { r: 35, k: [63, 66, 68, 71, 76, 71, 68, 66], v: [56, 59, 64, 66] }];
      var MEL = [[16, 80, 2], [18, 78, 1], [19, 76, 1], [20, 75, 3], [24, 73, 2], [26, 75, 1], [27, 76, 1], [28, 78, 4],
        [48, 83, 2], [50, 80, 1], [51, 78, 1], [52, 76, 3], [56, 75, 2], [58, 73, 1], [59, 71, 1], [60, 76, 4]];
      return {
        schedule: function (off, from) {
          each(from || 0, 16, function (bar) {
            var t0 = off + bar * BAR, c = CH[bar % 4], R = K.R;
            for (var i = 0; i < 8; i++) K.kal(t0 + i * B * .5 + R() * .006, c.k[i], (i % 4 === 0 ? .6 : .38) * (.9 + R() * .15));
            if (bar % 2 === 0) K.str(t0, c.v, BAR * 2 - .2, .8, 1300);
            K.bass(t0, c.r, BAR * .9, .35, 220);
          });
          MEL.forEach(function (n) { if (n[0] * B >= (from || 0) * BAR) K.piano(off + n[0] * B, n[1], .7, n[2] * B * .95); });
        },
        beds: []
      };
    }
  };

  // C. Palacio antiguo: vals lento con arpa, cuerdas y celesta, como un jardín de palacio al mediodía. Re mayor, 3/4, 84 BPM.
  var zenPal = {
    id: 'zen_palacio', nombre: 'Palacio antiguo', bpm: 84, beats: 3, bars: 32, kit: { seed: 137, rev: .5, revLen: 3.2, wow: 1.5, piano: .5 },
    arrange: function (K, B, BAR) {
      // D – Bm7 – Gmaj7 – A7sus→A  | D/F# – G – Em7 – A
      var CH = [{ r: 38, h: [50, 57, 62, 66, 69, 66], v: [57, 62, 66] }, { r: 35, h: [47, 54, 59, 62, 66, 62], v: [57, 62, 66] },
        { r: 43, h: [43, 50, 55, 59, 62, 59], v: [55, 59, 62, 66] }, { r: 33, h: [45, 52, 55, 62, 64, 61], v: [55, 61, 64] },
        { r: 42, h: [42, 50, 54, 57, 62, 57], v: [54, 57, 62] }, { r: 43, h: [43, 50, 55, 59, 62, 59], v: [55, 59, 62] },
        { r: 40, h: [40, 52, 55, 59, 62, 59], v: [55, 59, 62] }, { r: 33, h: [45, 52, 57, 61, 64, 61], v: [57, 61, 64] }];
      // melodía de celesta y piano: [compás, tiempo, nota, duración en tiempos]
      var MEL = [[0, 0, 78, 2], [0, 2, 76, 1], [1, 0, 74, 3], [2, 0, 74, 1], [2, 1, 76, 1], [2, 2, 78, 1], [3, 0, 76, 3], [4, 0, 78, 2], [4, 2, 81, 1], [5, 0, 79, 3], [6, 0, 78, 1], [6, 1, 76, 1], [6, 2, 74, 1], [7, 0, 76, 3],
        [8, 0, 81, 2], [8, 2, 78, 1], [9, 0, 74, 3], [10, 0, 79, 2], [10, 2, 78, 1], [11, 0, 76, 3], [12, 0, 74, 2], [12, 2, 76, 1], [13, 0, 79, 2], [13, 2, 78, 1], [14, 0, 76, 1], [14, 1, 74, 1], [14, 2, 73, 1], [15, 0, 74, 3]];
      return {
        schedule: function (off, from) {
          each(from || 0, 32, function (bar) {
            var t0 = off + bar * BAR, c = CH[bar % 8], R = K.R;
            for (var i = 0; i < 6; i++) K.harp(t0 + i * B * .5 + R() * .006, c.h[i], (i === 0 ? .8 : .5) * (.85 + R() * .15));
            if (bar % 2 === 0) K.str(t0, c.v, BAR * 2 - .2, .85, 1500);
          });
          [0, 16].forEach(function (shift) {
            MEL.forEach(function (n) { var b = n[0] + shift; if (b >= (from || 0)) { var t = off + (b * 3 + n[1]) * B; if (shift) K.cel(t, n[2] + 12, .75); else K.piano(t, n[2], .65, n[3] * B * .95); } });
          });
        },
        beds: []
      };
    }
  };

  // D. Terraza al atardecer: vals de jazz suave con piano eléctrico, vibráfono y contrabajo. Si bemol mayor, 3/4, 104 BPM.
  var zenTer = {
    id: 'zen_terraza', nombre: 'Terraza al atardecer', bpm: 104, beats: 3, bars: 32, kit: { seed: 149, rev: .34, epLP: 1700, wow: 3 },
    arrange: function (K, B, BAR) {
      // Bbmaj9 – Gm9 – Cm9 – F13 (dos compases cada uno)
      var CH = [{ r: 34, v: [57, 60, 62, 65] }, { r: 31, v: [53, 57, 58, 62] }, { r: 36, v: [51, 55, 58, 62] }, { r: 29, v: [51, 55, 57, 62] }];
      var MEL = [[2, 0, 74, 2], [2, 2, 72, 1], [3, 0, 69, 3], [4, 0, 70, 2], [4, 2, 72, 1], [5, 0, 74, 3], [6, 0, 75, 2], [6, 2, 74, 1], [7, 0, 72, 3],
        [10, 0, 77, 2], [10, 2, 74, 1], [11, 0, 72, 3], [12, 0, 70, 2], [12, 2, 72, 1], [13, 0, 74, 3], [14, 0, 72, 1], [14, 1, 70, 1], [14, 2, 69, 1], [15, 0, 70, 3],
        [18, 0, 74, 2], [18, 2, 77, 1], [19, 0, 81, 3], [20, 0, 79, 2], [20, 2, 77, 1], [21, 0, 74, 3], [22, 0, 75, 2], [22, 2, 77, 1], [23, 0, 74, 3],
        [26, 0, 72, 2], [26, 2, 74, 1], [27, 0, 70, 3], [28, 0, 72, 2], [28, 2, 70, 1], [29, 0, 67, 3], [30, 0, 69, 2], [30, 2, 72, 1], [31, 0, 70, 3]];
      return {
        schedule: function (off, from) {
          each(from || 0, 32, function (bar) {
            var t0 = off + bar * BAR, c = CH[Math.floor(bar / 2) % 4], R = K.R;
            if (bar % 2 === 0) c.v.forEach(function (m, k) { K.ep(t0 + k * .025 + R() * .008, m, .55 + R() * .1, BAR * 1.2); });
            else c.v.slice(1).forEach(function (m, k) { K.ep(t0 + B + k * .02, m, .3, B * 1.6); });
            K.bass(t0, c.r, B * .95, .6, 280); K.bass(t0 + B, c.r + (bar % 2 ? 4 : 7), B * .95, .45, 280); K.bass(t0 + B * 2, c.r + (bar % 2 ? 7 : 12), B * .95, .45, 280);
            K.tick(t0 + B, c.v[2] + 12, .35); K.tick(t0 + B * 2, c.v[3] + 12, .35);
          });
          MEL.forEach(function (n) { if (n[0] >= (from || 0)) K.vib(off + (n[0] * 3 + n[1]) * B, n[2], .75, n[3] * B + 1); });
        },
        beds: []
      };
    }
  };


  // ================== Cuarta pista: alternativas alegres ==================
  // A. Mañana soleada: chillhop luminoso, piano eléctrico, kalimba en groove, batería suave. Do mayor, 92 BPM.
  var alegreA = {
    id: 'alegre_manana', nombre: 'Mañana soleada', bpm: 92, bars: 16, kit: { seed: 211, rev: .3, drums: .42, epLP: 2100, wow: 3 },
    arrange: function (K, B, BAR) {
      // Fmaj9 – Em7 – Dm9 – G13
      var CH = [{ r: 41, v: [52, 55, 57, 60, 64], k: [72, 76, 79, 76] }, { r: 40, v: [50, 55, 59, 62], k: [71, 74, 79, 74] },
        { r: 38, v: [53, 57, 60, 64], k: [69, 72, 76, 72] }, { r: 43, v: [53, 59, 64, 69], k: [71, 74, 77, 76] }];
      var MEL = [[16, 79, .7], [17, 81, .6], [17.5, 79, .5], [18, 76, .7], [20, 74, .7], [21, 76, .6], [22, 79, .7], [24, 77, .7], [25, 76, .6], [26, 74, .6], [28, 72, .7], [29.5, 74, .6], [30, 76, .7],
        [48, 84, .7], [49, 83, .6], [50, 81, .7], [51, 79, .6], [52, 76, .7], [54, 79, .6], [56, 77, .7], [57, 76, .6], [58, 74, .7], [60, 79, .7], [61, 76, .6], [62, 72, .7]];
      return {
        schedule: function (off, from) {
          each(from || 0, 16, function (bar) {
            var t0 = off + bar * BAR, c = CH[bar % 4], R = K.R, sw = function (i) { return (i % 2 ? .56 : 0) * B; };
            c.v.forEach(function (m, k) { K.ep(t0 + k * .015, m, .55 + R() * .1, B * 1.4); });
            c.v.slice(1).forEach(function (m, k) { K.ep(t0 + B * 1.56 + k * .012, m, .38, B * .8); });
            c.v.slice(1).forEach(function (m, k) { K.ep(t0 + B * 3.56 + k * .012, m, .3, B * .4); });
            for (var i = 0; i < 8; i++) K.kal(t0 + Math.floor(i / 2) * B + sw(i), c.k[i % 4], (i % 2 ? .4 : .55) * (.9 + R() * .15));
            K.bass(t0, c.r, B * .9, .8, 300); K.bass(t0 + B * 1.56, c.r + 12, B * .4, .5, 300); K.bass(t0 + B * 2, c.r + 7, B * .9, .7, 300); K.bass(t0 + B * 3.56, c.r + 5, B * .4, .5, 300);
            K.kick2(t0, .9); K.kick2(t0 + B * 2, .8); K.kick2(t0 + B * 2.56, .45);
            K.snap(t0 + B, .8); K.snap(t0 + B * 3, .85);
          });
          MEL.forEach(function (n) { if (n[0] * B >= (from || 0) * BAR) K.bell(off + n[0] * B, n[1], n[2], 3800); });
        },
        beds: []
      };
    }
  };

  // B. Bicicleta: guitarras acústicas rasgueadas y un ukelele que canta. Sin batería: el ritmo lo llevan las cuerdas. Re mayor, 100 BPM.
  var alegreB = {
    id: 'alegre_bici', nombre: 'Bicicleta', bpm: 100, bars: 16, kit: { seed: 223, rev: .26, gtrLP: 3200, wow: 2 },
    arrange: function (K, B, BAR) {
      // D – A/C# – Bm7 – Gmaj7 | G – A – D – D
      var CH = [{ r: 38, s: [50, 57, 62, 66, 69] }, { r: 37, s: [49, 57, 61, 64, 69] }, { r: 35, s: [47, 54, 57, 62, 66] }, { r: 31, s: [43, 50, 54, 59, 62] },
        { r: 31, s: [43, 50, 55, 59, 62] }, { r: 33, s: [45, 52, 57, 61, 64] }, { r: 38, s: [50, 57, 62, 66, 69] }, { r: 38, s: [50, 57, 62, 66, 69] }];
      // rasgueo: abajo, abajo-arriba, arriba-abajo-arriba
      var STR = [[0, 1, .9], [1, 1, .6], [1.5, -1, .45], [2.5, -1, .5], [3, 1, .65], [3.5, -1, .45]];
      var MEL = [[0, 78, .7], [.5, 81, .6], [1, 78, .6], [2, 76, .7], [3, 74, .6], [4, 76, .7], [5, 73, .6], [6, 69, .7], [8, 74, .7], [8.5, 76, .6], [9, 78, .7], [10, 81, .7], [12, 79, .7], [13, 78, .6], [14, 76, .7],
        [16, 79, .7], [17, 78, .6], [18, 76, .7], [20, 81, .7], [21, 79, .6], [22, 76, .6], [24, 78, .7], [25, 76, .6], [26, 74, .7], [28, 74, .6], [29, 76, .6], [30, 78, .7]];
      return {
        schedule: function (off, from) {
          each(from || 0, 16, function (bar) {
            var t0 = off + bar * BAR, c = CH[bar % 8], R = K.R;
            STR.forEach(function (st) { var notes = st[1] > 0 ? c.s : c.s.slice().reverse(); notes.forEach(function (m, k) { K.gtr(t0 + st[0] * B + k * .012 + R() * .004, m, st[2] * (k === 0 ? .9 : .7)); }); });
            K.bass(t0, c.r, B * .9, .7, 280); K.bass(t0 + B * 2, c.r + 7, B * .9, .6, 280); K.bass(t0 + B * 3.5, c.r + 12, B * .4, .4, 280);
            K.tick(t0 + B, c.s[3] + 12, .5); K.tick(t0 + B * 3, c.s[4] + 12, .5);
          });
          MEL.forEach(function (n) { [0, 32].forEach(function (sh) { var b = n[0] + sh; if (b * B >= (from || 0) * BAR) K.kal(off + b * B, n[1], n[2] * (sh ? .9 : 1)); }); });
        },
        beds: []
      };
    }
  };

  // C. Ciudad despierta: nu-jazz alegre con piano en contratiempo, contrabajo caminante y vibráfono. Si bemol mayor, 104 BPM.
  var alegreC = {
    id: 'alegre_ciudad', nombre: 'Ciudad despierta', bpm: 104, bars: 32, kit: { seed: 239, rev: .28, drums: .4, piano: .7, pianoLP: 2600, wow: 2 },
    arrange: function (K, B, BAR) {
      // Bbmaj7 – G7 – Cm7 – F7 (vuelta de jazz)
      var CH = [{ r: 34, v: [57, 62, 65, 69], w: [34, 38, 41, 45] }, { r: 31, v: [53, 59, 62, 65], w: [31, 35, 38, 41] }, { r: 36, v: [51, 55, 58, 62], w: [36, 39, 43, 46] }, { r: 29, v: [51, 57, 60, 63], w: [29, 33, 36, 39] }];
      var MEL = [[16, 74, .7], [16.5, 77, .6], [17, 81, .7], [18.5, 79, .6], [20, 77, .7], [20.5, 74, .6], [21, 71, .7], [22, 74, .6], [24, 75, .7], [25, 74, .6], [26, 72, .7], [27, 70, .6], [28, 69, .7], [29, 72, .6], [30, 75, .7],
        [48, 77, .7], [48.5, 81, .6], [49, 84, .7], [50.5, 82, .6], [52, 79, .7], [53, 77, .6], [54, 74, .6], [56, 75, .7], [57, 79, .6], [58, 77, .7], [60, 74, .7], [61, 72, .6], [62, 70, .7],
        // segunda vuelta: la misma idea, más aireada y con otro final
        [80, 74, .65], [81, 81, .6], [82.5, 79, .6], [84, 77, .65], [85, 74, .55], [88, 75, .65], [89, 72, .55], [90, 70, .6], [92, 69, .65], [94, 72, .6],
        [112, 77, .65], [113, 84, .6], [114.5, 82, .6], [116, 79, .65], [117, 77, .55], [120, 79, .65], [121, 77, .6], [122, 75, .6], [124, 74, .7], [126, 70, .65]];
      return {
        schedule: function (off, from) {
          each(from || 0, 32, function (bar) {
            var t0 = off + bar * BAR, c = CH[bar % 4], R = K.R;
            [.5, 1.5, 2.5, 3.5].forEach(function (b, j) { if (j !== 2 || bar % 2) c.v.forEach(function (m, k) { K.piano(t0 + b * B + k * .008, m, .42 + R() * .1, B * .35); }); });
            c.w.forEach(function (m, k) { K.bass(t0 + k * B, m + (k === 3 && bar % 2 ? 1 : 0), B * .85, .75, 320); });
            K.kick2(t0, .8); K.kick2(t0 + B * 2, .65);
            K.snap(t0 + B, .7); K.snap(t0 + B * 3, .75);
            for (var h = 0; h < 4; h++) K.tick(t0 + h * B + B * .66, c.v[3] + 12, .25);
          });
          MEL.forEach(function (n) { if (n[0] * B >= (from || 0) * BAR) K.vib(off + n[0] * B, n[1], n[2], 1.6); });
        },
        beds: []
      };
    }
  };

  // D. Cometa: marimba y pizzicato jugando a dos voces, como una caricatura de los sábados. Fa mayor, 96 BPM, sin batería.
  var alegreD = {
    id: 'alegre_cometa', nombre: 'Cometa', bpm: 96, bars: 16, kit: { seed: 251, rev: .32, wow: 1 },
    arrange: function (K, B, BAR) {
      // F – Dm7 – Bb – C7sus→C
      var CH = [{ r: 41, a: [65, 69, 72, 69], p: [53, 57, 60] }, { r: 38, a: [62, 65, 69, 65], p: [53, 57, 60] }, { r: 34, a: [62, 65, 70, 65], p: [53, 58, 62] }, { r: 36, a: [64, 67, 72, 70], p: [52, 58, 60] }];
      var MEL = [[0, 77, .8], [1, 76, .6], [1.5, 77, .6], [2, 81, .8], [4, 77, .7], [5, 74, .6], [6, 77, .7], [8, 82, .8], [9, 81, .6], [10, 77, .7], [11, 74, .6], [12, 79, .8], [13, 77, .6], [14, 76, .7], [15, 72, .6],
        [16, 77, .8], [17, 79, .6], [18, 81, .8], [19, 84, .7], [20, 81, .7], [21, 77, .6], [22, 74, .7], [24, 74, .7], [25, 77, .6], [26, 82, .8], [27, 81, .6], [28, 79, .7], [29, 76, .6], [30, 77, .8]];
      return {
        schedule: function (off, from) {
          each(from || 0, 16, function (bar) {
            var t0 = off + bar * BAR, c = CH[bar % 4], R = K.R;
            for (var i = 0; i < 8; i++) K.mar(t0 + i * B * .5 + R() * .005, c.a[i % 4] - (i >= 4 ? 12 : 0), (i % 2 ? .45 : .65) * (.9 + R() * .15));
            [0, 1, 2, 3].forEach(function (b) { K.pizz(t0 + b * B, b % 2 ? c.p[1] : c.p[0] - 12, .8); });
            K.pizz(t0 + B * 1.5, c.p[2], .55); K.pizz(t0 + B * 3.5, c.p[2], .5);
            K.bass(t0, c.r - 12, B * .8, .5, 220); K.bass(t0 + B * 2, c.r - 5, B * .8, .4, 220);
          });
          MEL.forEach(function (n) { [0, 32].forEach(function (sh) { var b = n[0] + sh; if (b * B >= (from || 0) * BAR) K.bell(off + b * B, n[1] + (sh ? 0 : 0), n[2] * (sh ? .85 : 1), 4200); }); });
        },
        beds: []
      };
    }
  };

  var V = function (d, extra) { var o = {}; for (var k in d) o[k] = d[k]; for (k in extra) o[k] = extra[k]; return o; };
  return { render: render, lista: [lluvia, lampara, domingo, zen], porId: { lluvia: lluvia, lampara: lampara, domingo: domingo, zen: zen, lluvia_sin: V(lluvia, { id: 'lluvia_sin', perc: 'sin' }), lluvia_dulce: V(lluvia, { id: 'lluvia_dulce', perc: 'dulce' }), lampara_sin: V(lampara, { id: 'lampara_sin', perc: 'sin' }), lampara_dulce: V(lampara, { id: 'lampara_dulce', perc: 'dulce' }), alegre_manana: alegreA, alegre_bici: alegreB, alegre_ciudad: alegreC, alegre_cometa: alegreD, zen_cafe: zenCafe, zen_cafe2: V(zenCafe, { id: 'zen_cafe2', sinVib: true }), zen_invernadero: zenInv, zen_palacio: zenPal, zen_terraza: zenTer } };
})();
