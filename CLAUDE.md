# CLAUDE.md — Biblioteca autodidacta

Contexto para Claude (o Claude Code) al trabajar en este repositorio. Léelo completo antes de tocar código.

## Qué es

Una app web estática (`index.html` de ~0,9 MB más recursos aparte) para estudiar en profundidad con **dossiers** creados por IA. La persona responde una encuesta, copia un prompt hecho a su medida, lo pega en Claude/ChatGPT y pega la respuesta (Markdown) en la biblioteca, que la arma como dossier con resaltador de 6 colores, notas con fecha, pasador, pomodoro, audiolibro, música, flashcards y llaveros coleccionables.

- Repo: `frank-cuesta/Biblioteca_HTML`, publicado en GitHub Pages: https://frank-cuesta.github.io/Biblioteca_HTML
- Dueño: Frank (estudiante de psicología, Cúcuta, Colombia). Habla en español; todo el texto de la app va en español.
- Estado: **fase 1, beta pública** (estática, sin servidor, todo en el navegador). La fase 2 traería API de IA, login y servidor.

## Cómo se arma

`index.html` y `app.html` **no se editan a mano**: se arman con `python3 src/build.py` a partir de las piezas de `src/` (ver `src/README.md`, que describe cada archivo).

**Marco de la app (desde la entrega 2, rama `pruebas`):**
- `index.html` es el **marco** (`src/web/marco.html`): un `<iframe id="vista">` a pantalla completa más el enrutador por hash: `#/home` → `app.html`, `#/dossier/<ruta codificada>` → `app.html?leer=<ruta>`, `#/notas` y `#/cafeteria` → secciones del marco (por ahora «Próximamente»). Los enlaces viejos `index.html?leer=…` se convierten solos. Si el marco termina dentro de sí mismo, se cambia por `app.html`.
- `app.html` es la biblioteca (lo que antes era `index.html`); los dossiers se siguen abriendo dentro de ella con `?leer=`.
- **Música compartida:** el objeto `MUS` de la biblioteca y del dossier vive en el marco (`window.parent.__MUS`, vía `window.__musCompartida` en `src/web/arranque.js`) y el `AudioContext` se crea con el constructor del marco (`window.__AC`), así que sigue sonando al cambiar de página dentro del iframe. Al llegar a una página, si la pista que suena no es la suya, cambia con fundido (`_ADOPTAR` en `build.py`).
- **Telón de transición:** al salir de una página (beforeunload, no pagehide: el dossier se arma con document.write) el marco cubre la pantalla con una foto de la hoja que se desplegó o con el color del círculo de regreso, y lo levanta cuando la página nueva llama a `parent.__telonListo()` (`src/web/listo.html`, inyectado al final de la biblioteca y de la plantilla). Si nadie avisa, se levanta solo (1,5–3 s).
- **Pomodoro global:** un solo pomodoro para toda la app en `localStorage['autodidacta-pomodoro-run']` (`{fase, modo, t0, dur, k, ruta, titulo, cerrado?, fin?}`). El dossier lo maneja como siempre; el marco muestra el indicador `#pomoPill` fuera del dossier (clic → vuelve al dossier y abre el pomodoro vía `sessionStorage['autodidacta-abrir-pomodoro']`), suena una campana al terminar, anota `cerrado` al cerrar/recargar y al volver pregunta «Continuar / Darlo por terminado». Lo terminado fuera del dossier va a `autodidacta-pomodoro-pendientes` y se guarda al abrir ese dossier. La cafetería no abre con un pomodoro activo. Administrador: «Pomodoro global».
- `window.__ir('#/notas')` navega entre secciones desde dentro del iframe. Cloudflare acorta `app.html` a `/app`: el marco compara direcciones sin `.html`.

- Si cambias la plantilla de los dossiers (`src/auto/plantilla_base.html`, o lo que se inyecta en ella: `descanso.*`, `cartas.*`, `pistas.js`), **sube `TPLV` en `src/auto/auto.js`** para que los dossiers guardados se actualicen.
- `src/llaveros/motor.js` lleva su CSS dentro de una cadena JS: respeta sus comillas y saltos de línea.
- Imágenes de llaveros: `llaveros/*.webp`; cajas de regalo por capas: `llaveros/cajas/caja_{c|r|e|l}_{cu,cv,ta,h1,h2,lz,icono}.webp` (c común plata, r raro bronce, e épico negro pistola, l legendario oro). Las posiciones de cada capa están en `CAJAS` dentro de `motor.js`.
- `pomodoro-fondos.js` va junto al `index.html` (fondos del pomodoro; el dossier lo carga con `async`).
- **Música en archivos aparte** (desde el 2026-12-18): `build.py` escribe `musica/lofi.flac` (lofi del home, sacado del `<script id="lofiData">` de la base) y `musica/{lluvia,lampara,ciudad,zen,cafe}.mp3` (de `src/musica/pistas_data.js`); en la página solo queda la lista `window.__PISTAS = {id: {l, u}}`. `src/web/arranque.js` define `window.__pistaBytes(id)` y baja todo en segundo plano tras la carga.
- **Service worker** `sw.js` (de `src/web/`): la página se pide primero a internet (siempre la versión nueva) y lo demás sale de lo guardado y se actualiza por detrás. Funciona sin conexión tras la primera visita. Si cambias su lógica, sube `CACHE`.
- **Dictado local** (desde el 2026-12-19): motor de Earshot copiado en `src/voz/` → `voz/` (Cohere Transcribe 2 Nano, ≈313 MB, guardado en OPFS). En Cloudflare el modelo se pide a `/hf/…`, que atiende `src/web/worker.js` → `worker.js` (proxy a Hugging Face, porque Hugging Face bloquea `*.workers.dev`). Estado en `localStorage['autodidacta-dictado-v1']` `{listo, donde}`.
- **Cuaderno como libro** (desde el 2026-12-22): cuatro tipos de hoja (rayas, cuadros, Cornell, libre) con un solo ajuste `autodidacta-notas-ajustes-v1` `{hoja}` que comparten el cuaderno y el panel del dossier; sin estilos de lectura en Notas; en modo oscuro las páginas siguen claras; las preguntas son `span.pregm` (`data-qid`, `data-q`).
- **Letras y formas del cuaderno** (desde el 2026-12-22): `src/notas/escritura.js` se inyecta en `/*__ESCRITURA__*/` de `notas.html` y de `panel.js` (listas, casillas, títulos, letra de cada página). Fuentes y clases `lt-<letra>` en `src/letras/` → `letras/letras.css` (`--lt` familia, `--lf` factor de tamaño; `--lb` tamaño base). Prioridad: `p.letra` → `autodidacta-letras-v1` `{cuadernoId: letra}` → imprenta; el título puede llevar `p.letraT` y una frase `span.lt`. Hay que medir las páginas (`fluir`) después de cargar las fuentes.
- **Inicio** (desde el 2026-12-22): `heroHtml` y `aprendeHtml` en `src/auto/auto.js`; `render()` en `biblioteca.html`. Un solo libro en grande (la cinta mide lo leído), «Tu biblioteca» (una fila de colecciones que filtran, dossiers en su orden) y «Aprender a aprender». Sin dossiers propios muestra el tema de la encuesta y el botón del prompt. Demos del administrador en `sessionStorage['autodidacta-inicio-demo']` (`nuevo`, `listo`).
- **Lecturas «Aprender a aprender»**: `src/lecturas/*.md` (mismo formato que la respuesta de la IA); los minutos van en `_LEC` de `build.py`. Se instalan solas una vez (`guia().lect[id]`), llevan `<meta name="ejemplo">` y no cuentan como dossiers de la persona (`userDs`). Si cambia su texto, sube `TPLV`.
- **«Mis notas» del dossier** (desde el 2026-12-22): `src/auto/panel.{js,css}`, inyectado en la plantilla en `/*__PANEL__*/`. Es la misma página del cuaderno (IndexedDB `autodidacta-notas`) más lo marcado en la parte que se lee. Las «Notas generales» viejas pasan una vez a la página `gen-<KEY>` (marca en `autodidacta-generales-en-cuaderno`; el texto original queda en `state.general`). El respaldo .zip incluye `cuadernos/paginas.json` y `cuadernos/fotos/`.
- **Citas** (desde el 2026-12-22): `src/auto/citas.{js,css}`, inyectado en la plantilla en `/*__CITAS__*/`, antes de `load()`. Reconoce las citas APA del texto, las envuelve en `span.cita` (no cambia el texto, así que los resaltados siguen valiendo) y las enlaza con `#refs`. Lo que se agregue a las referencias debe llevar `nohl`.
- **Lectura guiada** (desde el 2026-12-22): `src/auto/guiada.{js,css}`, inyectado en la plantilla en `/*__GUIADA__*/`, después de las citas. Agrupa el texto en bloques `.lg-u` (el título va con lo que sigue; una tabla más alta que la pantalla, fila por fila) y enciende uno con `.lg-on`. Lo que deba quedar siempre visible lleva `nohl`. `lgVoz(el)` lleva la luz a lo que lee el audiolibro. Estado en `autodidacta-lectura-guiada`; indicación (tres veces) en `autodidacta-lectura-guiada-vista`.
- **Lo que dice el audiolibro** (desde el 2026-12-23): `src/auto/habla.js`, inyectado en la plantilla en `/*__HABLA__*/`. `VozES.decir` salta las citas entre paréntesis y dice cifras, siglos, siglas y abreviaturas; cada palabra recuerda de dónde salió, para resaltarla. Lee con las voces del navegador. **La app no debe pedir más descargas que la del dictado.**
- **Copia en Google Drive** (desde el 2026-12-22, `src/drive/`): `respaldo.js` arma el .zip (`window.__respaldo`, en el marco y en la biblioteca); `drive.js` es el motor y vive en el marco (`window.__drive`), con el permiso `drive.file`; `ventana.{html,js}` es la ventana del menú. El identificador va en `CLIENTE`: vacío, la función no aparece. Estado en `autodidacta-drive-v1`; permiso temporal en `sessionStorage['autodidacta-drive-pase']`. `simulado.js` → `drive-simulado.js` imita a Google (administrador, `autodidacta-drive-sim`). Si se guarda algo nuevo en el navegador, agrégalo a `N` u `OTROS` en `respaldo.js`. Guía: `docs/google-drive.md`.
- **Bloc Estante** (desde el 2026-12-19, `src/notas/notas.html`): cuadernos que nacen solos de los resaltados (uno por colección o por dossier suelto) + «Mis ideas». Páginas y fotos en IndexedDB `autodidacta-notas` v2 (almacenes `notas` y `fotos`; una página de cuaderno lleva `cuaderno` y `cuadernoInfo`). Leyenda en `autodidacta-leyenda-v1`; repaso en `autodidacta-cartas-v1` (`glos:<key>:<id>`). El dossier guarda en cada resaltado `sec` y `p`, y lee `sessionStorage['autodidacta-cuaderno-de']` / `['autodidacta-ir-resaltado']` al llegar desde el cuaderno.
- **Deshacer y rehacer en las notas** (desde el 2026-12-25): `src/notas/historia.js` se inyecta junto con `escritura.js` (en `notas.html` y en `panel.js`). `historial({foto, poner, raiz, listo, u, r})` guarda fotos de todas las páginas; `nota('escribe'|'borra'|'otro'|'sigue')` anota un paso (`sigue` = parte del anterior, para la repaginación). En el cuaderno se anota solo desde `programar()` y `guardarAhora()` (`HI`); en el panel, desde `nbSucia()` (`NBHI`). **Todo cambio nuevo del cuaderno debe pasar por ahí**, y si un campo nuevo se guarda en la página, agrégalo a `foto`, `igual` y `poner`.
- **Cafetería en 3D** (desde el 2026-12-24; grande desde el 2026-12-25; solo en pruebas y en local): `src/cafe/cafeteria.html` + `motor3d.js` + `partes/*.js` (se meten en `motor3d.js` donde dice `/*__NOMBRE__*/`) + `tres.js` (three.js recortado con esbuild) → `cafeteria.html`.
  - **Zonas:** `s` salón y calle, `a` altillo, `j` juegos, `p` patio. Cada una tiene su geometría (`src/cafe/img3d/<z>.dat`), sus mapas de luz (`luz_<z>_a.webp` = la de afuera, `luz_<z>_b.webp` = las lámparas) y su reflejo. `s` y `a` se cargan antes de entrar; `p` y `j`, por detrás.
  - `partes/lugares.js`: muebles que estorban (`CIR`, `REC`; altillo `CIR1`, `REC1`), cámara (`ESP` espacios, `CAJ` cajas), escalera, camino automático y qué zonas se dibujan. **Van a mano y deben coincidir con los muebles de Blender.** Los rincones están en `LUG` y los asientos en `ASI` (`motor3d.js`).
  - `partes/sonido.js` (sonido por lugar, sintetizado), `detalles.js` (reloj, agua, estante, luciérnagas), `cartas.js` (mesa de cartas), `rana.js`, `maquinas.js` (arcades y consola).
  - **Rehacer el lugar:** `src/cafe/blender/cafeteria-grande/` (los archivos esperan estar en `/tmp/caf/v3/`): `hacer3d.py` arma `cafe3d.py` con `lugar.py`, `altillo.py`, `juegos.py`, `patio.py`, `luz.py`, `gente.py` y `horno.py`. `cafe3d.py mira=aefg` saca vistas rápidas; `res=1024 spa=8 sal=<carpeta>` hace un horno de prueba (≈8 min) y `res=2048 spa=40 spv=256` el final (≈2 h); `zona=pj` hornea solo esas zonas; `ya.sh <carpeta>` empaqueta zona por zona (todo junto se queda sin memoria).
  - `__V3D__` pone la versión para que el service worker no mezcle geometría vieja con programa nuevo. Calidad en `CALI`. Sin WebGL abre la versión 2D. Estado en `autodidacta-cafe-v1` (`rana`, `torre`, `granos`, `luces`, `cal`…). Para probar: `window.__cafe`; el administrador puede aparecer en un lugar con `sessionStorage['autodidacta-cafe-demo']`.
- **Cafetería en 2D** (primera prueba, congelada): `src/cafe/cafeteria2d.html` + `motor2d.js` + `datos.json`; imágenes en `src/cafe/img/` (la 3D usa de ahí la fachada y la puerta).
- `build.py` también copia a la raíz `Abrir en local.bat` + `servidor-local.ps1` (servidor local en PowerShell, sin instalar nada).
- Abrir `index.html` con doble clic (`file://`) ya no está soportado: la música no carga. Se prueba con el `.bat` o en GitHub Pages.

## Entornos (desde el 2026-12-18)

| Entorno | Rama | Dirección | Para qué |
|---|---|---|---|
| **Producción** | `main` | https://frank-cuesta.github.io/Biblioteca_HTML (GitHub Pages) | Lo aprobado; lo que ven los amigos de Frank |
| **Pruebas** | `pruebas` | https://pruebas-biblioteca-html.f-d-cuesta-n.workers.dev (Cloudflare) | Entregas y bocetos para que Frank los revise, con datos del navegador aparte |
| Copia de `main` en Cloudflare | `main` | https://biblioteca-html.f-d-cuesta-n.workers.dev | Respaldo; servirá para mudar producción en la fase 2 (GitHub Pages no permite uso comercial) |

- Cloudflare Workers Builds (proyecto `biblioteca-html`, cuenta de Frank) publica solo en cada push: `main` con `npx wrangler deploy`, las demás ramas con `npx wrangler preview` (vista previa `<rama>-biblioteca-html.f-d-cuesta-n.workers.dev`).
- `wrangler.jsonc` (con `"previews": {}` obligatorio) y `.assetsignore` (no publica `src/`, `docs/`, `.md`, el `.bat`) están en la raíz.
- Flujo: trabajar en `pruebas` → push (libre) → Frank revisa en el enlace de pruebas → **solo cuando él diga** se une `pruebas` a `main`.
- Se puede verificar el resultado de una publicación con `gh api repos/frank-cuesta/Biblioteca_HTML/commits/<sha>/check-runs`.

## Cómo probar

Con Playwright (Chromium) contra un servidor local (`python3 -m http.server`) que sirva `index.html`, `pomodoro-fondos.js` y `llaveros/`. Revisar siempre consola sin errores y tomar capturas de lo cambiado.

- `localStorage['autodidacta-descanso-demo']` fuerza demos del descanso.
- **El modo administrador solo existe en pruebas y en local** (`PRUEBAS` en `src/llaveros/motor.js`, por el nombre del sitio); en la página pública no hay botón y se apagan sus ajustes. Tiene atajos de prueba: cajas por rareza, descanso de 30 s, protector a los 5 s, cartas de todas las partes, apagar estrellas, desbloquear el descanso, ver la bienvenida y la encuesta, catálogo completo de llaveros.
- Claves de `localStorage`: `autodidacta-perfil-v1` (encuesta), `autodidacta-descanso-v1`, `autodidacta-cartas-v1` (repetición espaciada), `autodidacta-reversos-v1`, `autodidacta-llaveros-v1`.

## Reglas de trabajo con Frank (obligatorias)

1. **Entrega por defecto**: subir a `pruebas` y darle el enlace de pruebas, **con capturas** de lo cambiado. El `.zip` (carpeta `Biblioteca autodidacta/` con `index.html`, `musica/`, `llaveros/`, `pomodoro-fondos.js`, `sw.js`, `Abrir en local.bat`, `servidor-local.ps1`) solo si lo pide.
2. **GitHub**: a la rama `pruebas` se sube libremente (es el entorno de revisión). A `main` (producción) los cambios de la app pasan **solo cuando él lo pide**. Los `.md` de registro (este archivo, `docs/`) se pueden subir a `main` siempre, sin preguntar.
3. Antes de una tarea de más de ~3 minutos, avisar con «tiempo aprox: X».
4. **Todo lo nuevo va también en el modo administrador** (botón para probarlo/forzarlo; ese modo solo se ve en `pruebas`).
5. Dialogar antes de programar cuando él lo pide; hace bocetos por rondas y prefiere ver en la práctica.
6. Siglas con su nombre completo entre paréntesis. Conectores después de los puntos («Sin embargo,», «Además,»…) en los textos.
7. Si él ajusta algo a mano y es coherente, no revertirlo.
8. Mantener la interfaz simple: valora la simplicidad por encima de todo. Las cifras del home reflejan esfuerzo, no volumen.
9. Navegadores objetivo: Chrome, Edge, Opera (no Safari por ahora). **La versión principal es GitHub Pages** (la que ve el público); en local se prueba con `Abrir en local.bat`.

## Registro

- `docs/decisiones.md`: decisiones con fecha y porqué. **Añade ahí toda decisión nueva.**
- `docs/ideas-con-ia.md`: funciones que esperan a la API de IA o a fases posteriores.
- `docs/pendientes.md`: lista viva de la fase 1.
