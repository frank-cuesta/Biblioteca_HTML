// Cloudflare: casi todo son archivos estáticos. La única ruta con código es /hf/…, que trae el modelo de voz (Cohere Transcribe 2 Nano)
// desde Hugging Face, porque Hugging Face no deja que las páginas *.workers.dev los descarguen directamente (CORS).
const PERMITIDO = /^\/hf\/(?:rjwittams\/cohere-transcribe-2-nano-onnx-q4\/resolve\/main\/[\w./-]+|KittenML\/kitten-tts-2-mini\/resolve\/main\/kitten_tts_2_mini\.onnx)$/;
export default {
  async fetch(req, env) {
    const url = new URL(req.url);
    if (!url.pathname.startsWith('/hf/')) return env.ASSETS.fetch(req);
    if (req.method !== 'GET' && req.method !== 'HEAD') return new Response('Método no permitido', { status: 405 });
    if (!PERMITIDO.test(url.pathname)) return new Response('No permitido', { status: 403 });
    const destino = 'https://huggingface.co/' + url.pathname.slice(4);
    const res = await fetch(destino, { method: req.method, redirect: 'follow', cf: { cacheEverything: true, cacheTtl: 2592000 } });
    const h = new Headers();
    for (const k of ['content-type', 'content-length', 'etag', 'last-modified']) { const v = res.headers.get(k); if (v) h.set(k, v); }
    h.set('cache-control', 'public, max-age=2592000, immutable');
    return new Response(res.body, { status: res.status, headers: h });
  }
};
