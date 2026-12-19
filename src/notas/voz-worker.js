/* Dictado en el propio equipo: Whisper (de OpenAI, convertido por Hugging Face) corre aquí con transformers.js.
   El audio nunca sale del navegador; solo se descarga el modelo la primera vez y queda guardado. */
import { pipeline, env } from 'https://cdn.jsdelivr.net/npm/@huggingface/transformers@4.3.2';
env.allowLocalModels = false;

let asr = null, cargando = null;

async function cargar(d) {
  if (d.host) env.remoteHost = d.host;
  if (asr) return asr;
  if (cargando) return cargando;
  cargando = pipeline('automatic-speech-recognition', d.modelo, {
    device: d.device, dtype: d.dtype,
    progress_callback: p => { if (p && (p.status === 'progress' || p.status === 'done' || p.status === 'initiate')) self.postMessage({ t: 'prog', file: p.file, loaded: p.loaded || 0, total: p.total || 0, status: p.status }); }
  }).then(async a => {
    // Una pasada en silencio para compilar el modelo antes de que hables
    try { await a(new Float32Array(16000), { language: 'spanish', task: 'transcribe' }); } catch (e) {}
    asr = a; return a;
  });
  try { return await cargando; } finally { cargando = null; }
}

self.onmessage = async e => {
  const d = e.data;
  try {
    if (d.t === 'cargar') { await cargar(d); self.postMessage({ t: 'listo' }); }
    else if (d.t === 'oir') {
      const a = await cargar(d);
      const r = await a(d.audio, { language: 'spanish', task: 'transcribe', chunk_length_s: 30 });
      self.postMessage({ t: 'texto', id: d.id, texto: (r && r.text) || '' });
    }
  } catch (err) {
    self.postMessage({ t: 'error', id: d.id, m: String((err && err.message) || err) });
  }
};
