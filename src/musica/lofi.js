function rng(seed) { let s = seed >>> 0; return () => { s = (s * 1664525 + 1013904223) >>> 0; return s / 4294967296; }; }
const mtof = m => 440 * Math.pow(2, (m - 69) / 12);
async function renderLofi() {
  const SR = 24000, BPM = 72, BEAT = 60 / BPM, BAR = BEAT * 4, BARS = 16, L = BAR * BARS, PRE = BAR;
  const oc = new OfflineAudioContext(2, Math.ceil(SR * (L + PRE)), SR), R = rng(7);
  // buses
  const master = oc.createGain(); master.gain.value = .6;
  const comp = oc.createDynamicsCompressor(); comp.threshold.value = -20; comp.ratio.value = 3; comp.attack.value = .01; comp.release.value = .25;
  const tone = oc.createBiquadFilter(); tone.type = 'lowpass'; tone.frequency.value = 7000; tone.Q.value = .3;
  master.connect(tone); tone.connect(comp); comp.connect(oc.destination);
  const ir = oc.createBuffer(2, Math.round(SR * 1.8), SR); for (let c = 0; c < 2; c++) { const d = ir.getChannelData(c), r2 = rng(11 + c); for (let i = 0; i < d.length; i++) d[i] = (r2() * 2 - 1) * Math.pow(1 - i / d.length, 3.2) * .6; }
  const rev = oc.createConvolver(); rev.buffer = ir; const revG = oc.createGain(); revG.gain.value = .32; rev.connect(revG); revG.connect(master);
  const ep = oc.createGain(); ep.gain.value = .55; const epLP = oc.createBiquadFilter(); epLP.type = 'lowpass'; epLP.frequency.value = 1900; epLP.Q.value = .5;
  const trem = oc.createGain(); trem.gain.value = .9; const lfo = oc.createOscillator(); lfo.frequency.value = 4.2; const lfoG = oc.createGain(); lfoG.gain.value = .1; lfo.connect(lfoG); lfoG.connect(trem.gain); lfo.start(0);
  ep.connect(epLP); epLP.connect(trem); trem.connect(master); trem.connect(rev);
  const wow = oc.createOscillator(); wow.frequency.value = .45; const wowG = oc.createGain(); wowG.gain.value = 6; wow.connect(wowG); wow.start(0); // ±6 cents de «cinta»
  const drums = oc.createGain(); drums.gain.value = .5; const dLP = oc.createBiquadFilter(); dLP.type = 'lowpass'; dLP.frequency.value = 5200; drums.connect(dLP); dLP.connect(master);
  const noiseBuf = oc.createBuffer(1, SR, SR); { const d = noiseBuf.getChannelData(0), r3 = rng(3); for (let i = 0; i < d.length; i++) d[i] = r3() * 2 - 1; }
  function epNote(t, m, vel, dur) {
    const f = mtof(m), car = oc.createOscillator(), mod = oc.createOscillator(), mg = oc.createGain(), g = oc.createGain(), p2 = oc.createOscillator(), g2 = oc.createGain();
    car.frequency.value = f; mod.frequency.value = f; p2.frequency.value = f * 2; [car, p2].forEach(o => wowG.connect(o.detune));
    mg.gain.setValueAtTime(f * 1.1 * vel, t); mg.gain.exponentialRampToValueAtTime(f * .05 + 1, t + .9);
    mod.connect(mg); mg.connect(car.frequency);
    g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(.16 * vel, t + .006); g.gain.exponentialRampToValueAtTime(.05 * vel, t + 1.2); g.gain.setTargetAtTime(0, t + dur, .35);
    g2.gain.setValueAtTime(.025 * vel, t); g2.gain.exponentialRampToValueAtTime(.0008, t + .7);
    car.connect(g); p2.connect(g2); g.connect(ep); g2.connect(ep);
    [car, mod, p2].forEach(o => { o.start(t); o.stop(t + dur + 2); });
  }
  function bass(t, m, dur, vel) {
    const o = oc.createOscillator(), o2 = oc.createOscillator(), lp = oc.createBiquadFilter(), g = oc.createGain();
    o.type = 'triangle'; o.frequency.value = mtof(m); o2.frequency.value = mtof(m); lp.type = 'lowpass'; lp.frequency.value = 320;
    g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(.34 * vel, t + .02); g.gain.exponentialRampToValueAtTime(.16 * vel, t + .6); g.gain.setTargetAtTime(0, t + dur, .08);
    o.connect(lp); o2.connect(lp); lp.connect(g); g.connect(master); o.start(t); o2.start(t); o.stop(t + dur + .6); o2.stop(t + dur + .6);
  }
  function kick(t, vel) {
    const o = oc.createOscillator(), g = oc.createGain(); o.frequency.setValueAtTime(115, t); o.frequency.exponentialRampToValueAtTime(42, t + .14);
    g.gain.setValueAtTime(.85 * vel, t); g.gain.exponentialRampToValueAtTime(.001, t + .42); o.connect(g); g.connect(drums); o.start(t); o.stop(t + .45);
  }
  function snare(t, vel) {
    const n = oc.createBufferSource(), bp = oc.createBiquadFilter(), g = oc.createGain(); n.buffer = noiseBuf; bp.type = 'bandpass'; bp.frequency.value = 1700; bp.Q.value = .7;
    g.gain.setValueAtTime(.32 * vel, t); g.gain.exponentialRampToValueAtTime(.001, t + .22); n.connect(bp); bp.connect(g); g.connect(drums); g.connect(rev); n.start(t, R() * .5); n.stop(t + .25);
    const o = oc.createOscillator(), og = oc.createGain(); o.type = 'triangle'; o.frequency.value = 185; og.gain.setValueAtTime(.18 * vel, t); og.gain.exponentialRampToValueAtTime(.001, t + .09); o.connect(og); og.connect(drums); o.start(t); o.stop(t + .1);
  }
  function hat(t, vel, open) {
    const n = oc.createBufferSource(), hp = oc.createBiquadFilter(), g = oc.createGain(); n.buffer = noiseBuf; hp.type = 'highpass'; hp.frequency.value = 7200;
    const d = open ? .24 : .035; g.gain.setValueAtTime(.11 * vel, t); g.gain.exponentialRampToValueAtTime(.001, t + d); n.connect(hp); hp.connect(g); g.connect(drums); n.start(t, R() * .5); n.stop(t + d + .02);
  }
  function bell(t, m, vel) {
    const o = oc.createOscillator(), o3 = oc.createOscillator(), g = oc.createGain(), g3 = oc.createGain(), lp = oc.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = 3200;
    o.frequency.value = mtof(m); o3.frequency.value = mtof(m) * 3.01; wowG.connect(o.detune);
    g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(.07 * vel, t + .01); g.gain.exponentialRampToValueAtTime(.001, t + 2.2);
    g3.gain.setValueAtTime(.012 * vel, t); g3.gain.exponentialRampToValueAtTime(.0005, t + .5);
    o.connect(g); o3.connect(g3); g.connect(lp); g3.connect(lp); lp.connect(master); lp.connect(rev); o.start(t); o3.start(t); o.stop(t + 2.4); o3.stop(t + .6);
  }
  // Armonía: ii–V–I–vi en Do (Dm9, G13, Cmaj9, Am9), dos veces, con la segunda mitad variada
  const CH = [{ r: 38, v: [53, 57, 60, 64] }, { r: 43, v: [53, 59, 64, 69] }, { r: 36, v: [52, 55, 59, 62] }, { r: 45, v: [55, 60, 64, 71] }];
  const MEL = [[0, 74, 1], [1.5, 72, .8], [2.5, 69, .7], [6, 71, .9], [7.5, 67, .6], [12, 76, .8], [13, 74, .7], [14.5, 72, .6], // compases 1–4
    [32, 79, .7], [33.5, 76, .8], [35, 74, .6], [38.5, 71, .7], [40, 72, .8], [44, 69, .7], [45.5, 67, .6], [48, 74, .8], [50.5, 76, .7], [52, 72, .6], [56, 71, .7], [60, 67, .6]];
  function schedule(off, from) {
    for (let bar = from || 0; bar < BARS; bar++) {
      const t0 = off + bar * BAR, c = CH[bar % 4], late = bar >= 8;
      const sw = i => (i % 2 ? .58 : 0) * BEAT; // swing en corcheas
      // piano eléctrico: acorde rasgado en 1 y empuje en el «y» del 2
      c.v.forEach((m, k) => epNote(t0 + k * .018 + R() * .006, m, .8 + R() * .15, BAR * .55));
      c.v.forEach((m, k) => epNote(t0 + BEAT * 1.58 + k * .014, m + (late && k === 3 ? 2 : 0), .45 + R() * .1, BEAT * 1.6));
      if (bar % 2) c.v.slice(1).forEach((m, k) => epNote(t0 + BEAT * 3.58 + k * .012, m, .3, BEAT * .5));
      // bajo
      bass(t0, c.r, BEAT * 1.6, .95); bass(t0 + BEAT * 2.58, c.r + (bar % 2 ? 7 : 12), BEAT * .8, .7); if (bar % 4 === 3) bass(t0 + BEAT * 3.5, c.r + 5, BEAT * .4, .55);
      // batería (entra suave: compás 1 sin caja)
      kick(t0, 1); kick(t0 + BEAT * 1.58, .5); kick(t0 + BEAT * 2, .9);
      if (bar > 0) { snare(t0 + BEAT, .9); snare(t0 + BEAT * 3, 1); }
      for (let i = 0; i < 8; i++) hat(t0 + Math.floor(i / 2) * BEAT + (i % 2) * BEAT * .58, (i % 2 ? .55 : .9) * (.8 + R() * .3), i === 7 && bar % 4 === 3);
    }
    MEL.forEach(([b, m, v]) => { if (b * BEAT >= (from || 0) * BAR) bell(off + b * BEAT, m, v); });
  }
  // el último compás suena antes del bucle para que sus colas ya estén al empezar; luego el bucle completo
  schedule(PRE - L, BARS - 1); schedule(PRE, 0);
  // vinilo: siseo suave y chasquidos, del largo exacto del bucle
  const vb = oc.createBuffer(2, Math.ceil(SR * L), SR); for (let c = 0; c < 2; c++) { const d = vb.getChannelData(c), r4 = rng(99 + c); let lp = 0; for (let i = 0; i < d.length; i++) { lp += (r4() * 2 - 1 - lp) * .08; d[i] = lp * .05 + (r4() < .00012 ? (r4() * 2 - 1) * .5 : 0); } }
  const vs = oc.createBufferSource(); vs.buffer = vb; vs.loop = true; const vg = oc.createGain(); vg.gain.value = .5; vs.connect(vg); vg.connect(oc.destination); vs.start(0);
  const full = await oc.startRendering();
  // nos quedamos con la segunda vuelta: ya trae las colas de la primera, así el empalme es perfecto
  const n = Math.round(SR * L), p0 = Math.round(SR * PRE), out = new AudioBuffer({ numberOfChannels: 2, length: n, sampleRate: SR });
  let pk = 0; for (let c = 0; c < 2; c++) { const d = full.getChannelData(c).subarray(p0, p0 + n); for (let i = 0; i < n; i++) pk = Math.max(pk, Math.abs(d[i])); }
  const k = pk > 0 ? .85 / pk : 1;
  for (let c = 0; c < 2; c++) { const d = full.getChannelData(c).subarray(p0, p0 + n), o = out.getChannelData(c); for (let i = 0; i < n; i++) o[i] = d[i] * k; }
  return out;
}
