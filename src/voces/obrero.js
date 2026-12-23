// Un proceso aparte que convierte sonidos en voz (Kitten TTS 2 Mini, Apache-2.0). Puede haber varios a la vez.
let ort, sesion, voces = {}, base;
const cfg = { session: { disable_quant_qdq: '1' } };
onmessage = async e => {
  const m = e.data;
  try {
    if (m.a === 'abrir') {
      base = m.base; ort = await import(m.gpu ? './ort-gpu.mjs' : './ort-cpu.mjs');
      ort.env.wasm.numThreads = 1; ort.env.wasm.wasmBinary = m.wasm; ort.env.logLevel = 'error';
      sesion = await ort.InferenceSession.create(new Uint8Array(m.modelo), { executionProviders: m.gpu ? ['webgpu'] : ['wasm'], extra: cfg });
      postMessage({ id: m.id, ok: 1 });
    } else if (m.a === 'decir') {
      const est = voces[m.voz] || (voces[m.voz] = fetch(base + 'voz-' + m.voz + '.bin').then(r => { if (!r.ok) throw new Error('voz'); return r.arrayBuffer(); }).then(b => new Int16Array(b)));
      let pack; try { pack = await est; } catch (x) { delete voces[m.voz]; throw x; }
      // estilo: 510 filas de 256 valores guardados en 16 bits; la primera pareja de números es la escala
      const esc = new Float32Array(pack.buffer, 0, 1)[0], T = m.ids.length, f = Math.min(T - 1, 509), st = new Float32Array(256);
      for (let i = 0; i < 256; i++) st[i] = pack[2 + f * 256 + i] * esc;
      const t = performance.now();
      const r = await sesion.run({ input_ids: new ort.Tensor('int64', BigInt64Array.from(m.ids, BigInt), [1, T]), style: new ort.Tensor('float32', st, [1, 256]), speed: new ort.Tensor('float32', Float32Array.of(m.vel), [1]) });
      const w = new Float32Array(await r.waveform.getData()), d = Array.from(await r.durations.getData(), Number);
      for (const k in r) r[k].dispose && r[k].dispose();
      postMessage({ id: m.id, w, d, ms: performance.now() - t }, [w.buffer]);
    }
  } catch (err) { postMessage({ id: m.id, err: String(err && err.message || err).slice(0, 300) }); }
};
