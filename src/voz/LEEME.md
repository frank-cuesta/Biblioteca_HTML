# Motor de voz (de Earshot)

Estos archivos son el motor de transcripción en vivo de **Earshot** (https://github.com/rjwittams/earshot, commit 1bbe47eaa50618d6bcc0599a164a4c35a00ba17f), de Rob Wittams, con licencia Apache 2.0 (ver LICENSE). Se copiaron compilados (`app/js`) sin cambios, salvo quitar las líneas `sourceMappingURL` y un cambio en `live.js`: el método `ponerMotor(asr)`, para que el micrófono escuche desde el primer toque mientras el modelo termina de cargar (lo oído espera en la cola y se transcribe al llegar el modelo).

- Modelo: Cohere Transcribe 2 Nano (Apache 2.0), en ONNX q4: `rjwittams/cohere-transcribe-2-nano-onnx-q4` en Hugging Face.
- ONNX Runtime Web 1.31.1 llega desde jsDelivr (`ort.js`, `asr.js`).
- `assets/`: filtros mel, tokenizadores y `bench.wav` (audio de prueba del modo administrador).
- El bloc lo usa con `import('./voz/engine.js')` y `import('./voz/live.js')`: `openModels` → `Speech.load` → `LiveSession`.
