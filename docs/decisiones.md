# Decisiones del proyecto

Cada decisión con su fecha y su porqué. Lo más reciente arriba.

## 2026-12-19 · Ajustes al bloc tras la primera revisión (en `pruebas`)
- Frank: el bloc está en «pre-alfa»; cada versión debe acercarse a la final. Pedirá rediseños con bocetos en imagen.
- **Acceso desde el home:** botones flotantes «Notas» y «Cafetería» abajo a la derecha.
- **Música en notas:** sigue la que venía sonando; si no suena nada, arranca la pista del dossier. (Quizá en el futuro tenga música propia.) Bug corregido: `pagehide` suspendía el `AudioContext` compartido y la música se callaba al cambiar de sección; ahora solo se suspende fuera del marco. El botón de música, si «suena» pero el navegador la tiene en pausa, la despierta en vez de apagarla.
- **Notas:** sin menú de tres puntos; vista (lista/cuadrícula) como botón pequeño; «Modo oscuro» como el botón de siempre; estilo de hoja **dentro de la nota** (botón de estilos, la paleta). En el editor, los botones de siempre: audiolibro (lee la nota con la voz del navegador), música, estilos y modo.
- **Barra de formato fija abajo** (como Samsung Notes) en vez de flotante: la flotante era difícil de usar. Atajos Ctrl+B/I/U (configuración inglesa, la que prefiere Frank).
- **Wikimedia descartado**: traía imágenes poco relacionadas. Se quitó del bloc y del dossier.
- **Crear dossier desde notas:** bloque visible arriba, con animación, que dice cuántas notas van en el prompt, con «Ver notas», «+ Agregar más» (vuelve al bloc con esas notas ya elegidas) y «Quitar notas» (revertir).
- **Dictado:** no le funcionó a Frank. Opera (su navegador) no incluye el servicio de voz de la Web Speech API; ahora el bloc muestra la causa del error. Pendiente probar en Chrome/Edge.
- **Panel «Mis notas»:** se abre solo hasta el borde del texto (si hay al menos 300 px libres); en pantallas angostas cubre.

## 2026-12-19 · Bloc completo de una vez (bocetos 2 a 5 + Wikimedia, en `pruebas`)
- Frank pidió ver todo implementado junto para detectar errores y pedir rediseños con imágenes.
- **Editor:** formato con `execCommand` (negrita, cursiva, subrayado, título, listas, 6 colores de resaltado, quitar formato) en una barra flotante que aparece **debajo** de la selección; se guarda `html` + `texto` (el texto plano sirve para buscar, para las vistas y para el panel del dossier). En el dossier: `state.generalHtml` (si el texto se edita en el panel del dossier, se pierde el formato: `generalHtml = null`).
- **Dictado** (Web Speech API, idioma del navegador, no guarda audio) en el editor del bloc y en «Notas generales» del dossier.
- **Convertir en dossier:** botón en el bloc (elegir una o varias notas) y en el editor; guarda `sessionStorage['autodidacta-desde-notas']` y abre «Crear dossier» en la biblioteca con las notas dentro del prompt (sección «MIS NOTAS», `o.misNotas` en `armarPrompt`).
- **Buscar imagen:** botón «Imagen» en la barra flotante del bloc y en la barra de selección del dossier → Wikimedia Commons (búsqueda de imágenes).
- **Panel «Mis notas»:** 520 px; arriba solo «Copiar para Claude» (los demás botones siguen en el código, ocultos); «Notas generales» con dictar y «Abrir en tu bloc» (abre esa nota en el editor del bloc).

## 2026-12-19 · Boceto 2: bloc de notas (en `pruebas`)
- `#/notas` carga `notas.html` (de `src/notas/notas.html`) dentro del marco: la música y el pomodoro siguen.
- Lista agrupada por fechas (esta semana, este mes, por mes) con logo de la colección para las notas de dossier; cuadrícula tipo hoja; botón flotante para nota libre; tres puntos con modo claro/oscuro (comparte `dossier-modo`), vista y estilo de hoja (rayas, cuadriculada, Cornell, en blanco: uno general, en `autodidacta-notas-ajustes-v1`); búsqueda.
- Notas libres en IndexedDB `autodidacta-notas` (store `notas`: `{id, titulo, texto, creada, editada}`).
- La nota general de cada dossier se lee y se escribe en su estado (`localStorage[KEY].general`): es la misma del panel «Mis notas». Cada dossier se registra en `autodidacta-dossiers-idx` (KEY → ruta, título, serie) al abrirse; el logo sale de `autodidacta-reversos-v1`.
- El editor es provisional (texto simple); el editor con la experiencia del dossier es el boceto 3. Administrador: «Crear notas libres de ejemplo» / «Borrar las notas libres».

## 2026-12-19 · Main recibió la base completa
- Frank revisó pruebas y pidió subir todo: `main` = marco, música compartida, telón, pomodoro global y ajustes.

## 2026-12-19 · Ajustes al pomodoro global
- Zoom del indicador al pomodoro (la pastilla crece hasta la pantalla con el título; se levanta sobre el pomodoro ya abierto). A Frank le encantó: **no cambiarlo**.
- **Todo descanso va dentro del modo descanso**: `start('descanso')` sin modo descanso redirige a `zenEntrar`. Se quitó «Ahora no» de la invitación «¿Entramos al modo descanso?».

## 2026-12-19 · Telón y entrega 3: pomodoro global (en `pruebas`)
- **Telón** en vez de View Transitions: el dossier se arma después de cargar (IndexedDB + document.write), así que View Transitions tomaría la foto de la página vacía; además no es seguro dentro del iframe. El telón mantiene la portada desplegada (al abrir) o el color del círculo (al volver) hasta que la página nueva avisa que se dibujó; desvanecido de 0,32 s. View Transitions queda para la fase 2, cuando el dossier se dibuje en la misma página.
- **Pomodoro global:** uno solo para toda la app; sigue al saltar entre dossiers y en el home; indicador abajo al centro (terracota en enfoque, verde en descanso) con campana al terminar; aviso al volver tras cerrar o recargar la pestaña; la cafetería se cierra con pomodoro activo (en foco o en descanso) con botón «Terminar pomodoro y entrar». La sesión se guarda en el dossier donde termina.
- Botón **Fondo** en la barra del modo descanso.

## 2026-12-18 · Base, entrega 2 de 3: marco con secciones (en `pruebas`)
- `index.html` = marco con iframe y direcciones por hash; `app.html` = la biblioteca. La música vive en el marco: no se corta al pasar del home al dossier, entre dossiers o a Notas/Cafetería (si la pista cambia, hay fundido).
- Notas y Cafetería existen como secciones «Próximamente», con botones en el administrador («Secciones nuevas»).
- Sigue la entrega 3: el pomodoro pasa al marco, con su indicador (boceto 1) y el botón de fondos en el modo descanso.

## 2026-12-18 · Entornos: producción en GitHub Pages, pruebas en Cloudflare
- Frank quiere trabajar como los proyectos serios: entorno de producción y entorno de pruebas separados, pensando en los usuarios futuros.
- Otro repositorio en la misma cuenta no separa los datos (mismo origen `frank-cuesta.github.io`); por eso las pruebas van en Cloudflare (otro origen). No se creó una organización de GitHub porque el producto aún no tiene nombre.
- Cloudflare (plan gratis, Workers con archivos estáticos) da vistas previas por rama. Además, GitHub Pages no permite uso comercial en su plan gratis: para la fase 2 (créditos) habrá que mudar producción a algo como Cloudflare.
- El `.zip` pasa a ser opcional; las entregas se revisan en el enlace de pruebas.

## 2026-12-18 · Base, entrega 1 de 3: peso (hecha)
- `index.html` pasó de 12,4 MB a 0,9 MB: lofi (FLAC, 2,6 MB) y las 5 pistas (MP3) van en `musica/`. El lofi se busca primero en IndexedDB (`lofi-flac-v1`, compartido con los dossiers) y si no, se baja.
- Service worker con caché `autodidacta-v1`; `navigator.storage.persist()`; los fondos del pomodoro con `async` para no frenar la apertura del dossier. `TPLV` 22.
- Siguen: entrega 2 (secciones con dirección propia y música global) y entrega 3 (pomodoro global + indicador = boceto 1).

## 2026-12-18 · La app se piensa primero como página web (GitHub Pages)

- **Prioridad: la versión de GitHub Pages**, porque es la que Frank comparte con amigos y otras personas. Abrir con doble clic desde el disco deja de ser requisito.
- En consecuencia: código en **módulos JS** separados por sección; **música como .mp3 reales** (no base64: pesan ~33 % menos y empiezan a sonar antes); **service worker** que guarda la app en el navegador tras la primera visita (siguientes visitas casi instantáneas y uso sin internet); `navigator.storage.persist()` para que el navegador no borre IndexedDB.
- Para probar en local: un `.bat` que levanta `localhost` (se comporta igual que GitHub Pages).
- Ojo: los datos (IndexedDB/localStorage) son **por dirección**: lo guardado en `localhost` no aparece en GitHub Pages y viceversa. Se pasan con el respaldo .json (y luego con Drive).
- Orden: primero la **base** (secciones con dirección interna, carga por partes, pomodoro global), luego el boceto 1 encima.

## 2026-12-18 · Arquitectura, pomodoro global y bloc de notas

### Arquitectura de la app
- **Una sola página con secciones por dirección interna, sin recarga**: `#/home`, `#/dossier/…`, `#/notas`, `#/cafeteria`. Cada sección carga su código la primera vez que se entra.
  - *Por qué*: un amigo ingeniero propuso separar en páginas (href) porque el dossier se sentía sobrecargado. Páginas separadas cortarían la música y el pomodoro al navegar; las direcciones internas dan la separación por carpetas sin ese costo (como Gmail o Spotify web).
- **La lentitud viene del tamaño del archivo (~12 MB)**, porque música, fondos y plantilla van incrustados en base64. Se sacan a archivos aparte que se cargan cuando hacen falta (ver la decisión «primero como página web»).
- **Música**: la pista predeterminada (lofi del home) carga primero; las demás en segundo plano.
- **Almacenamiento**: IndexedDB (base de datos del navegador, cientos de MB) para notas y audios durante esta fase, hasta Google Drive. `localStorage` (~5 MB) no alcanza para audio.
- **Respaldos** (.json, importar): se quedan en el home, como siempre. Se quitan del panel del dossier.
- **Google Drive** exige que la app esté en una dirección web (GitHub Pages); desde el disco no funciona. Para Drive, la versión de GitHub será la principal. Alternativa local: un `.bat` que levante `localhost` (cuenta como dirección segura para micrófono, dictado y OAuth).

### Pomodoro global
- El pomodoro vive en la base de la app y **corre en todas partes**: home, notas, entre dossiers (p. ej., saltar entre dossiers de una colección), también durante el descanso (p. ej., ver estadísticas en el home).
- En el dossier se ve como hoy; en las demás secciones, **un indicador pequeño siempre visible** con tiempo restante y fase (foco/descanso).
- **Cerrar la pestaña**: el navegador muestra «¿Salir del sitio?».
- **Volver tras cerrar** (temporizador o cronómetro, igual): aviso «Saliste cuando el pomodoro iba en X» → «Continuar pomodoro» / «Darlo por terminado».
- **Cafetería**: no se entra con el pomodoro activo (ni en foco ni en descanso: no pertenece a ninguno). Aviso para terminar el pomodoro antes de entrar.

### Bloc de notas (sección `#/notas`)
- **Propósito**: anotar libremente ideas y reflexiones; tomar notas de clases, reuniones y entrevistas por texto o voz; que esas notas se conviertan en resúmenes, ideas y nuevos dossiers (ciclo: notas → resúmenes → ideas → dossier → resaltados → notas).
- **Prioridad absoluta**: botón **«Convertir en dossier»**, desde una nota o desde varias elegidas. En fase 1 arma un prompt (copiar → pegar en Claude/ChatGPT → pegar respuesta en la biblioteca, igual que «Crear dossier»); con API lo hará solo, sin cambiar el diseño.
- **Vistas**: lista agrupada por fechas (esta semana, este mes, mes) con tarjeta = logo del dossier (pequeño) + texto; y cuadrícula como «Todos los dossiers». Inspiración: Samsung Notes.
- **Botón flotante** para crear nota libre. **Tres puntos**: modo claro/oscuro, tipo de vista, estilo de hoja (en móvil; en computador pueden ir a la vista).
- **Estilo de hoja**: uno general para todo el bloc, cambiable: rayas, cuadrícula, Cornell, en blanco.
- **Editor**: no texto simple; mantiene la experiencia del dossier (misma tipografía, barra flotante **debajo** de la selección, negrita, títulos, listas, los 6 colores de resaltado).
- **Nota del dossier**: una sola nota general por dossier, **la misma** en el panel «Mis notas» del dossier y en el bloc (sincronizada). Lleva el título del dossier e indica que es el espacio de notas.
- **Notas libres**: sueltas por ahora (sin asignar a colección/dossier).
- **«Buscar imagen»**: término seleccionado → abre Wikimedia Commons (licencias libres). Fase 1.

### Panel «Mis notas» del dossier
- Más ancho. Arriba solo **«Copiar para Claude»** (se quitan Descargar .md, Respaldo .json, Importar, Borrar todo, Deshacer/Rehacer: ya están en la barra superior o en el home).
- «Notas generales» con **botón de grabar (dictado)** y **botón de expandir** que lleva a esa nota en el bloc.

### Voz
- **Dictado** (todas las notas): pienso → hablo → lo veo escribirse en vivo. Web Speech API de Chrome/Edge (envía audio a Google; no existe en Firefox; se corta con silencios largos, hay que reiniciarlo solo). Idioma = el del navegador, con selector. **No guarda audio.**
- **Grabar clase o entrevista** (función aparte, en notas libres): modelo local en el navegador, sin servidor ni API, tipo **Earshot** (Space de Hugging Face `rjwittams/earshot`: Cohere Transcribe 2 [Apache 2.0] con ONNX Runtime Web + WebGPU, huellas de voz WeSpeaker [CC BY 4.0] para distinguir hablantes, traducción Bergamot [MPL 2.0]). Audio opcional en IndexedDB.
  - Descarga pesada (~272 MB el modelo Nano) **solo al entrar a esa función, preguntando antes** («como descargar un mapa nuevo en un videojuego»).
  - Requiere WebGPU; sin él, respaldo = dictado normal.
  - No copiar código de Earshot sin revisar su licencia; usar las mismas piezas libres.
  - Privacidad: para entrevistas (p. ej., con pacientes o participantes) el modelo local evita mandar audio a terceros.
  - Va **al final de la fase 1**, después del dictado.

### Orden de bocetos (rondas)
1. Indicador del pomodoro fuera del dossier + aviso al volver + aviso de la cafetería.
2. Bloc: lista, cuadrícula, tres puntos.
3. Editor: nota libre y de dossier, estilos de hoja, dictado.
4. Panel «Mis notas» ampliado.
5. «Convertir en dossier»: selección de notas y prompt.

### Prioridad de tokens (acordada con Camilo)
Primero lo más complejo y relevante: **cafetería y bloc de notas**; después, vincular **Google Drive**.

## 2026-12-18 · Llaveros
- Se quitan las etiquetas «Boceto»/«Final» de los llaveros (todas las imágenes ya son finales).

## 2026-12-16 · Cajas de regalo esmaltadas
- Cajas por rareza (plata, bronce, negro pistola, oro) hechas por ChatGPT en piezas (cuerpo, cinta del cuerpo, tapa, dos mitades de la cinta de la tapa, moño); Claude las alinea geométricamente y las anima por capas (temblor, el moño y las cintas salen volando, la tapa se abre, sube el llavero; grieta de luz en la legendaria).
- La tapa de la caja rara se agrandó (10 % más ancha, algo más alta) para que sobresalga del cuerpo como en la ensamblada.
- En el dossier, la caja va **dentro** del cuadro café con borde dorado, al 80 %.

## 2026-12-14 a 16 · Pomodoro, flashcards, música
- Respiración guiada (variante A: solo «Inhala»/«Exhala» en el orbe), cuenta «Prepárate» arriba que se desvanece (≥ 3 s).
- «Volver a enfocarme» vuelve al pomodoro en reposo, no lo inicia.
- Durante el descanso la lista de pistas queda bloqueada («Modo descanso»); la pista zen solo existe en el pomodoro.
- Flashcards en el descanso: rondas de 3/6, mulligan con X roja solo al inicio, 4 opciones barajadas, al fallar verde/rojo + explicación + «Continuar», estrellas con repetición espaciada (1/3/7/14/30 días), solo partes completadas. El prompt exige `## Tarjetas` (6 por parte: 2 verde, 2 amarillo, 2 rojo).
- Rechazadas: resaltado → carta (las cartas deben ser sorpresa), audiolibro sincronizado, llaveros con gestos, cita APA, carta del día, glosario automático.

## Antes (resumen)
- La IA escribe solo el contenido (Markdown con cabecera); la biblioteca arma el dossier (herramientas, logo, colección).
- Encuesta obligatoria la primera vez (nombre, edad, ocupación, semestre, qué aprender, para qué, cuánto sabe, tiempo).
- Cada dossier cierra con 4 preguntas abiertas y 2 de opción múltiple.
- 72 llaveros (30 comunes, 21 raros, 14 épicos, 7 legendarios); legendario cada 7 dossiers completos; la biblioteca elige el llavero en silencio. El espacio se llama «Tus llaveros».
- Música: home y pomodoro con el lofi original; en el dossier se elige pista; sin efectos de ambiente superpuestos.
- Nombres del producto sin tilde (pensando en angloparlantes). «Folios» = documentos propios que no son dossiers.

## 2026-12-19 — Segunda ronda de ajustes al bloc y transiciones hacia secciones

- **Botón de música del bloc** ahora es el mismo de todas partes: la onda se mueve con la música y, al pasar el ratón, aparece el volumen. Así, el bloc no tiene un control propio.
- **Vista lista/cuadrícula** pasa a ser un interruptor de dos botones pegados, igual al claro/oscuro del panel de estilos del dossier.
- **La paleta abre el mismo «Estilo de lectura» del dossier** (12 temas y claro/oscuro). Por otro lado, el tipo de hoja (rayas, cuadrícula, Cornell, en blanco) tiene su propio botón con un ícono de página.
- **Al seleccionar texto en una nota solo aparecen los 6 colores del resaltador** (y quitar), flotando debajo de la selección como en el dossier. Las negritas y demás quedan en la barra fija de abajo.
- **Transiciones:** el respaldo del telón ya no toma el color del centro de la pantalla (eso daba el verde al abrir Notas); ahora usa el papel de la página que se va. Además, al tocar «Notas» o «Cafetería» en el home, la pantalla crece desde el botón con el color del papel, el ícono y el nombre de la sección (`window.parent.__zoomA`, vía `__ir(ruta, boton, opciones)`). Toda sección nueva que se abra desde un botón debe usar esta transición. El zoom de la pastilla del pomodoro queda igual.

## 2026-12-19 — Tercera ronda de detalles del bloc

- **Volumen escribible:** en el bloc, el número del volumen se puede tocar y escribir (Enter fija, Esc cancela), igual que en el dossier. La rueda del ratón sobre el botón también lo sube o baja.
- **Audiolibro de las notas:** al tocar los audífonos se entra directo a «elegir el fragmento»: la frase bajo el mouse se sombrea y un clic empieza a leer desde ahí, frase por frase y resaltando la que suena. Como las notas no tienen pasador, se omitió la opción «desde el pasador». Usa la voz y la velocidad guardadas del audiolibro del dossier. Si se escribe mientras lee, se detiene.
- **Renglones:** las rayas (y Cornell) del editor se corrieron para que la letra se apoye sobre la línea en vez de quedar atravesada.
- **Dictado:** antes de dictar se pide el micrófono al navegador (Edge a veces no lo pide desde el reconocimiento de voz) y, si el idioma del navegador no se admite, se prueba con es-ES, es-MX y es.

## 2026-12-19 — Dictado en el propio equipo (Whisper), sin depender del navegador

- **Por qué:** el dictado del navegador (Web Speech API) no sirve para Frank. Opera no trae el servicio, y Edge lo tiene roto desde la versión 147 (error de red; Microsoft lo reconoce en su foro). Solo Chrome funcionaba.
- **Qué:** el micrófono del bloc usa ahora Whisper con transformers.js 4.3.2 (desde jsDelivr), dentro de un Web Worker (`voz-worker.js`). La voz nunca sale del computador; solo se descarga el modelo la primera vez, con una ventana que muestra cuánto falta, y queda guardado en el navegador (Cache Storage `transformers-cache`).
- **Modelos:** con tarjeta gráfica compatible (WebGPU con shader-f16) se usa el **preciso**, `onnx-community/whisper-large-v3-turbo` q4f16 (≈566 MB). Sin ella, el **ligero**, `onnx-community/whisper-small` q8 por el procesador (≈252 MB). Si el preciso falla al prepararse (y no es un fallo de red), se pasa solo al ligero.
- **Cómo escucha:** detección de voz propia por energía con un piso de ruido que se adapta. Cada pausa de ~0,85 s (o 25 s seguidos) cierra un trozo, que se transcribe y se escribe en orden donde está el cursor. Se descartan las «alucinaciones» típicas de Whisper en silencio («Gracias por ver», «Subtítulos…»).
- **Precarga:** con el modelo ya descargado, se prepara al abrir una nota, para que el dictado arranque rápido.
- **Hugging Face no acepta páginas `*.workers.dev` (CORS).** Por eso, en Cloudflare los modelos pasan por `/hf/…`, que atiende `worker.js` (el único código del lado de Cloudflare, limitado a los modelos Whisper de onnx-community y al audio de ejemplo). En GitHub Pages y en local se baja directo de Hugging Face. `wrangler.jsonc` ahora tiene `main: worker.js` y `run_worker_first: ["/hf/*"]`.
- **Prueba (navegador integrado, pestaña oculta):** el preciso descargó en ~60 s y transcribió el audio de ejemplo (11 s, en inglés) en ~18 s ya caliente; el ligero tardó ~17 s. Falta medirlo en una pestaña visible en el equipo de Frank.
- **Modo administrador:** modelo automático, forzar preciso o ligero, probar con un audio de ejemplo y borrar el modelo descargado.
- Esta misma base (trabajador + modelo local) servirá para «grabar clase/entrevista».

## 2026-12-19 — Whisper descartado para el dictado

- Frank probó los dos modelos (preciso y ligero) en Opera: ambos funcionan, pero tardan más de un minuto en escribir lo dicho, sin importar cuánto se hable. Whisper procesa siempre bloques de 30 s y está hecho para audio ya grabado, no para tiempo real. Decisión de Frank: **Whisper queda descartado por completo** (tampoco se usará para «grabar clase»).
- Se quitó el código de Whisper (`voz-worker.js`, la ventana de descarga y los botones del administrador). El micrófono del bloc queda oculto hasta elegir el nuevo modelo. Al abrir la app, `arranque.js` borra la caché `transformers-cache` y `autodidacta-voz-v1`, para liberar lo que se haya descargado.
- `worker.js` (el puente `/hf/` en Cloudflare) se mantiene, porque cualquier modelo de Hugging Face lo necesitará desde `*.workers.dev`. Habrá que ampliar su lista de rutas permitidas al nuevo modelo.
- **Siguiente candidato:** el que usa Earshot (rjwittams/earshot), que es Cohere Transcribe 2 nano (Apache 2.0, español, en vivo, por WebGPU), con WeSpeaker para separar hablantes. Otras opciones evaluadas: Moonshine (español, liviano, pero con licencia comunitaria y sin hablantes), el reconocimiento local de Chrome y Edge (`processLocally`, que probablemente no exista en Opera) y Vosk (liviano, menos preciso). Frank va a probar Earshot en Opera antes de decidir.

## 2026-12-19 — Dictado en vivo con el motor de Earshot

- Frank probó Earshot (rjwittams/earshot) en Opera: transcribió su español bien y en vivo con Cohere Transcribe 2 Nano en la tarjeta gráfica (313 MB, cargado en 12,6 s). Decisión: **prueba 1 = Earshot nano**; si falla en la app, prueba 2 = Moonshine; si también falla, el dictado pasa a la fase 2.
- Se copió el motor compilado de Earshot (Apache 2.0, con su LICENSE y un LEEME con el commit) en `src/voz/` → `voz/`: 18 módulos (~120 KB) y los assets (filtros mel, tokenizadores y `bench.wav` para la prueba del administrador). Solo se descargan al usar el dictado. ONNX Runtime Web 1.31.1 llega desde jsDelivr.
- En el bloc: el primer clic en el micrófono abre la ventana de descarga (≈313 MB, una sola vez; el motor lo guarda en OPFS). Luego, al hablar, lo que se va oyendo aparece en gris donde está el cursor y se fija al terminar cada frase. El gris no se guarda en la nota. Con el modelo ya descargado, se prepara al abrir una nota.
- El puente `/hf/` de `worker.js` ahora solo permite `rjwittams/cohere-transcribe-2-nano-onnx-q4`. El service worker no guarda `/hf/` (para no duplicar el modelo) y subió a `autodidacta-v2`.
- Prueba en el navegador integrado (pestaña oculta), con el audio de ejemplo: descarga y preparación en ~45 s, y luego el texto apareció en vivo, frase por frase, mientras sonaba el audio.
- Administrador: «Probar con un audio de ejemplo» y «Borrar el modelo descargado».

## 2026-12-19 — Earshot aprobado; dictado también en el dossier; borrar notas desde el panel

- Frank quedó satisfecho con el dictado en vivo del bloc (motor de Earshot, Cohere Transcribe 2 Nano). Queda como la solución de dictado de la fase 1; Moonshine ya no hace falta.
- **Notas generales del dossier:** el micrófono usa el mismo motor y el mismo modelo (guardado una sola vez por navegador en OPFS: si ya se bajó en el bloc, no se vuelve a bajar). Como es un cuadro de texto, lo que se va oyendo se muestra en la línea de arriba («… texto») y cada frase terminada se escribe donde está el cursor. Si el modelo no está, la misma línea ofrece «Descargar (≈313 MB) / Ahora no». TPLV 31.
- **Borrar notas:** ya no está dentro de la nota; en el panel del bloc (lista y cuadrícula), cada nota libre muestra un tacho al pasar el mouse, con confirmación. Las notas de dossier no se borran desde el bloc. En el modo de elegir notas el tacho se oculta.


## 2026-12-19 — Funciones de entrevista, para después

- Frank considera que el dictado en vivo le da un gran valor agregado a la app y que el modelo Nano (≈313 MB) pesa menos que el de Whisper. Con eso, la base técnica de la fase 1 queda completa.
- Grabar clases o entrevistas, separar hablantes (WeSpeaker) y transcribir audios largos quedan **pospuestos** hasta después del rediseño. El motor copiado en `voz/` ya trae lo necesario (`speaker.js`, `transcribe` por bloques), así que retomarlo no exige cambiar de modelo.
- Siguiente paso: el rediseño por bocetos en imágenes.

## 2026-12-19 — Competencia de bocetos del bloc: gana A (Estante), con elementos de C (Pluma)

- Se presentaron tres propuestas completas en imágenes (en `docs/bocetos-bloc/`), todas con los mismos requisitos: el Cuaderno como columna vertebral, el Hilo como capa, la captura rápida sin bandeja, el dictado en vivo, los tipos de hoja, los estilos de lectura, la música y «Convertir en dossier».
  - **A · Estante:** estante de cuadernos con llaveros en el lomo, cuaderno a doble página con hoja Cornell, recortes del dossier y «Encuadernar en dossier».
  - **B · Telar:** dossier y cuaderno lado a lado, unidos por hilos visibles; mapa por partes y «Tejer un dossier».
  - **C · Pluma:** el bloc abre escribiendo en la hoja de hoy, con un diario por cuaderno; hilos como etiquetas con «/», preguntas «?» que vuelven como repaso, «Destilar en dossier» y versión para celular.
- **Veredicto de Frank: gana A (Estante).** Además, C tiene elementos que conviene unir a A. Frank traerá sus conclusiones finales, con las imágenes anotadas, para hacer el boceto final o implementar directamente.

## 2026-12-19 — Conclusiones de Frank sobre los bocetos del bloc

- **A1 (estante):** le encanta que el bloc abra así.
- **A2 (cuaderno a doble página):** perfecto en computador. En el celular habrá que repensarlo para que se sienta igual.
- **A3 (el hilo desde el dossier):** difícil de entender a primera vista. Hay que simplificarlo.
- **A4 + C4:** «Encuadernar en dossier» se queda, sumando de Pluma la idea de marcar apuntes como **preguntas** y las opciones del panel (responder mis preguntas, ordenar mis ideas, ir más hondo).
- **Lo que más le entusiasma:** resaltar partes de las páginas del cuaderno, por ejemplo como preguntas.
- Con esto, siente que **la entrada a Notas desde el home pasa a ser una prioridad**.

## 2026-12-19 — Dudas resueltas antes de programar el bloc (Estante)

- **Principio rector:** evitar el ajuste manual de principio a fin, porque quita tiempo, complica la interfaz y le quita vida. Las cosas surgen sobre la marcha.
- **Leyenda de colores:** no se pide. Al inicio, los colores son solo colores y el cuaderno agrupa por color. Al terminar un dossier, la app detecta patrones y sugiere con un toque (por ejemplo, un resaltado corto seguido de uno largo es un término con su definición; una o dos palabras con mayúscula son un autor). Si se acepta, aparecen el glosario y las cartas. En la fase 1 se hace con reglas locales y en la fase 2, con IA. Quien solo resalta en un color no ve nada extra.
- **Barra del dossier (F4):** la barra grande con etiquetas, micrófono y cámara se ve pesada y rompe la promesa de simplicidad. Fuera del bloc, el dossier mantiene su barra de siempre (colores y comentar, debajo de la selección). Las funciones extra solo existen cuando el dossier se abre desde Notas y en los momentos que las necesitan.
- **Dictar y adjuntar foto** son dos botones separados, no uno.
- **Almacenamiento:** ya está resuelto con IndexedDB y `navigator.storage.persist()`. Lo único que crece con fotos y audios es el archivo de respaldo, y eso se atiende con Google Drive o con un respaldo .zip.
- **Dossiers anteriores:** pasar los resaltados viejos a los cuadernos es buena idea, pero se hará cuando termine la fase de pruebas, porque ahora se hace y deshace mucho.
- **Celular:** queda para después (pendiente en `docs/pendientes.md`).

## 2026-12-19 — Primera versión del bloc Estante, en pruebas

- **Respaldo previo:** antes de tocar el código, la versión anterior quedó en la rama `respaldo-bloc-v1`, para comparar diferencias cuando Frank lo pida.
- **Almacenamiento:** Frank aclaró que los audios no ocupan espacio, porque el dictado los vuelve texto (Earshot). Lo único que pesa son las **fotos**, que se guardan comprimidas (WebP de hasta 1600 px) en IndexedDB, en un almacén aparte (`fotos`, base `autodidacta-notas` versión 2).
- **Estante:** el bloc abre en «Tus cuadernos». Hay un cuaderno por colección (o por dossier suelto) y nace solo con el primer resaltado o comentario. «Mis ideas» guarda lo suelto. El llavero ganado en un dossier cuelga de su cuaderno. No hay «Cuaderno nuevo» manual, por el principio de cero ajustes.
- **Vista:** el botón doble cambia entre estante y lista (la cuadrícula se reemplaza por el estante).
- **Cuaderno a doble página:** a la izquierda, lo que marcaste en el orden del dossier, por partes, con comentarios y etiquetas; a la derecha, tus páginas, con pestañas al borde y el pasador como cinta.
- **Etiquetas:** se deducen solas del comentario (con «?» es pregunta; «mapa conceptual», «hazme…» es pedido; «mañana…», «tengo que…» es tarea, etc.). Al comentar llegando desde el cuaderno, el dossier muestra las seis etiquetas y un micrófono; fuera de ese caso, la barra del dossier queda igual.
- **Leyenda de colores:** la app la deduce (pares término → definición seguidos, nombres propios para autores) y la ofrece con un solo toque. Quien no tiene un patrón no ve nada. El glosario y el repaso aparecen solo después de aceptarla.
- **Repaso de términos:** término al frente y cuatro definiciones; usa el mismo sistema de repetición espaciada de las cartas (`autodidacta-cartas-v1`, claves `glos:…`).
- **Encuadernar** reemplaza «Convertir en dossier»: comentarios por etiqueta y páginas, con las opciones responder mis preguntas, profundizar, hacer lo que pedí y ordenar mis ideas. Todo viaja a «Crear dossier».
- Dictar y adjuntar foto son botones separados, tanto en el estante como en la barra de la página. Las fotos también se pegan o se arrastran.

## 2026-12-19 — Dictado sin «Preparando el dictado…»

- Frank: tocar el micrófono, hablar y descubrir que aún no empezaba se siente antinatural y frustra.
- **Ahora el micrófono escucha desde el primer toque** y muestra «Te escucho…» con el punto que late con tu voz. Si el modelo todavía se está cargando, lo que dices espera en la cola y se escribe apenas el modelo esté listo; no se pierde nada. Para esto se añadió `ponerMotor(asr)` a `voz/live.js` (anotado en `voz/LEEME.md`).
- Además, con el modelo ya descargado, se prepara antes: al abrir el bloc, y en el dossier al abrir «Mis notas» o al comentar llegando desde el cuaderno.

## 2026-12-19 — Todas las colecciones son cuadernos desde el principio

- Frank: se siente perdido no poder entrar a una colección que todavía no tiene resaltados, sobre todo para quien descubre Notas sin haber tomado apuntes en la app.
- Ahora **cada colección de la biblioteca aparece en el estante como cuaderno**, aunque esté vacía, y se puede abrir y escribir en sus páginas. La página izquierda explica que se llena sola al resaltar o comentar y enlaza los dossiers de esa colección. Los dossiers de la colección que aún no tienen resaltados se listan en una línea al final.
- La biblioteca ahora guarda también el título y la clave de cada dossier en `autodidacta-reversos-v1` (`d: {ruta: {t, k}}`), para que el bloc los conozca sin haberlos abierto. Los dossiers sueltos, fuera de una colección, siguen apareciendo cuando tienen notas.

## 2026-12-19 — Telón de Notas al home, y todo a producción

- La vuelta de Notas al home se sentía brusca. Ahora es el espejo de la entrada: la página de Notas se vuelve una hoja con su ícono y su título, y se encoge hasta el botón «Notas» del home, que da un pequeño rebote (`window.__zoomV` en `src/web/marco.html`).
- Frank aprobó subir a producción (`main`) todos los cambios de `pruebas`: el bloc Estante, el dictado sin espera, quitar fotos, las colecciones como cuadernos y este telón.

## 2026-12-21 — Tus dossiers antiguos, a pruebas

- Para probar el bloc con datos reales, los 10 dossiers de `Documentos/Dossier` pasan a pruebas con un **respaldo .zip** que Frank importa en su navegador (menú → Importar). No se suben al repositorio, porque la dirección de pruebas es pública.
- Siete se pasaron a la plantilla actual (con `revestir`), así que tienen todo lo nuevo: secciones en el cuaderno, ir al resaltado, etiquetas y dictado al comentar. Tres quedan con su archivo original, porque traen herramientas propias que la plantilla no tiene: Instrumentos de pareja (el laboratorio), Profundización de la TBCT (las calculadoras) y Rituales (otra estructura).
- Los resaltados vienen del respaldo del 11 de diciembre, completados con las exportaciones del 19 (un resaltado nuevo en Estrategia). De 303 resaltados, 299 caen exactos en su lugar; los otros 4 cruzan dos bloques y se ven igual.
- **Arreglos que salieron de esto:** importar un respaldo completo (`estado-biblioteca.json`) no estaba conectado al botón Importar; ahora pregunta y restaura. Además, `revestir` perdía la colección de los dossiers cuyo `<meta name="serie">` trae `data-orden`.

## 2026-12-21 — Rediseño del cuaderno: un libro tuyo

- Frank: el cuaderno se sentía como un contenedor de resaltados y cargaba de información; debe ser algo que la persona crea. Bocetos en `docs/bocetos-bloc/rediseno/` (G1–G4 y H1–H3).
- **El cuaderno es un libro de dos páginas tuyas**, de altura fija. Lo que no cabe pasa solo a la página siguiente, como en Word (por ahora no vuelve a subir si borras). Las páginas se pasan tocando o arrastrando las esquinas (la hoja gira), con las flechas de abajo o con ← → del teclado.
- Cada página tiene título, fecha y, en la hoja Cornell (la de inicio), su columna izquierda para preguntas y palabras clave; la línea roja empieza debajo del título.
- **«Del dossier»** (botón arriba) reemplaza a la página izquierda y al botón «Glosario y repaso»: un panel con Lo que marcaste, Glosario y Repaso. Las partes vienen cerradas, con filtros (todo, con comentario, preguntas). Cada recorte tiene «Llevar a la página» e «Ir al dossier».
- **La leyenda de colores es por dossier**: la gente cambia su forma de resaltar con el tiempo.
- **Preguntar**: al seleccionar en tu página aparecen los colores y «? Preguntar»; la pregunta queda en la columna Cornell («Se responde al encuadernar») y viaja a «Encuadernar».
- **Fotos**: al tocarlas aparecen «Mover» (se arrastra entre párrafos de cualquiera de las dos páginas), «Tamaño» (pequeña, mediana, grande) y «Quitar»; doble clic la abre en grande.
- **Barra de formato al costado del libro** (Frank: deja espacio para tipografías y temas en el futuro). Dictar y foto, en los extremos de la barra de páginas de abajo.
- Las páginas se borran desde la vista de lista, no desde el libro.

## 2026-12-22 — El libro manda (ronda de ajustes del cuaderno)

- Frank: el cuaderno se veía muy pequeño. **Se quitaron las barras de arriba y de abajo**: el libro usa todo el alto de la ventana y los botones van en dos rieles delgados a los lados (izquierda: volver, nombre y formato; derecha: Encuadernar, Del dossier, Escuchar, Música, Lectura, Hoja y Modo). La navegación con dictar y foto en los extremos queda sobre el margen inferior del libro, donde no se escribe. Mientras escribes, los botones se atenúan y vuelven al mover el mouse.
- **Preguntas:** el recuadro no se entendía. Ahora «Preguntar» abre una tarjeta pequeña con el fragmento, un campo y la explicación de cuándo se responde. La pregunta queda unida al texto (`span.pregm` con `data-qid` y `data-q`), con subrayado punteado; en la hoja Cornell se lee al margen y al tocarla se cambia o se quita. Las preguntas anteriores se convierten solas al abrir el cuaderno.
- **Encuadernar:** las páginas se muestran como páginas en miniatura, con su contenido, y no como renglones.
- **Modo oscuro del cuaderno:** papel cálido, tapa atenuada, y los resaltados pasan a tonos oscuros con letra clara (antes el texto resaltado no se leía).
- **Se quitó la vista de lista** (reemplaza lo anotado el 21): con los cuadernos perdió sentido. La lista solo aparece como resultado de una búsqueda. Las páginas se quitan desde el libro, con la caneca de la esquina y «Deshacer».

## 2026-12-22 — Menos botones en Notas

- **Modo oscuro del cuaderno** (reemplaza lo de la entrada anterior): oscurece la mesa y los botones, pero **las páginas siguen siendo de papel claro**, un poco más cálido para no deslumbrar. Los resaltados conservan sus colores.
- **Se quitaron «Lectura» y «Hoja»**, dentro del cuaderno y en la entrada a Notas, para simplificar. Todos los cuadernos usan la hoja Cornell. Lo escrito en otra hoja se conserva y se acomoda solo; lo que no cabe pasa a la página siguiente. Los estilos de lectura siguen en los dossiers.
- **Se quitó el botón «+»**: pasar la hoja al final ya crea páginas nuevas.
- **El volumen es vertical** en el riel del cuaderno, para no tapar la página.

## 2026-12-22 — Arrastrar recortes al cuaderno

- **Del dossier → página:** los recortes se arrastran a la página. «Llevar a la página» ya no usa el último lugar del cursor: aparta el panel y pide tocar el lugar; una línea roja muestra dónde va a quedar (entre párrafos o en un renglón libre). Se puede pasar de página mientras se elige, y Esc cancela. Al soltar, el panel vuelve.
- **Esquinas:** la zona que siente el mouse ya no crece con el dibujo; por eso se trababa la animación en el borde.
- **En propuesta (sin aprobar):** rediseño de «Mis notas» del dossier, con la página del cuaderno arriba y lo marcado abajo (`docs/bocetos-bloc/mis-notas/`).

## 2026-12-22 — «Mis notas» del dossier es tu cuaderno

- Aprobadas las propuestas 1 y 2 (`docs/bocetos-bloc/mis-notas/`). Arriba va la misma página del cuaderno (título, texto, dictado, foto y flechas); abajo, solo lo marcado en la parte que se está leyendo. Los resaltados se arrastran a la página.
- **La página se agranda** arrastrando su borde de abajo; un toque en el borde la abre completa. El tamaño se recuerda.
- **Sin «Repasar» ni «Encuadernar» en el dossier** (Frank: para simplificar); viven en el cuaderno. También salió «Copiar para Claude».
- **Notas generales:** pasan solas, una vez, a una página del cuaderno con ese título. El texto original se conserva en los datos del dossier.
- **Respaldo:** como las notas ahora viven en el cuaderno, el .zip incluye las páginas y las fotos, y al importarlo vuelven.
- **Quitar un recorte** de la página: ✕ al pasar el mouse, con «Deshacer», en el cuaderno y en el panel. El resaltado del dossier no se borra.

- **Vuelve el tipo de hoja** (corrige la entrada «Menos botones en Notas»): rayas, cuadros, Cornell y libre. Frank aclaró que eso no debía borrarse; lo que sobra en Notas es el estilo de lectura. Está en el cuaderno («Hoja») y en la página del panel del dossier, con un solo ajuste para los dos. En Cornell, el panel también muestra la columna de preguntas y palabras clave.

## 2026-12-22 — Del cuaderno al dossier, y rayas de entrada

- **«Volver al dossier»** en la esquina superior derecha del cuaderno. Lleva al dossier desde donde se abrió, en el mismo punto de la lectura y con el panel abierto (`sessionStorage['autodidacta-dossier-de']`). Si se entró desde Notas, dice «Ir al dossier»; si el cuaderno reúne varios, muestra la lista. En «Mis ideas» no aparece.
- **La hoja de rayas es la predeterminada** para todos (cuaderno y panel). Quien ya eligió otra, la conserva.

## 2026-12-22 — Citas con la referencia a la vista

- Bocetos A (superíndice), B (la misma cita) y C (al margen) en `docs/bocetos-citas/`. **Frank eligió la B**: aunque el superíndice se ve más simple, la cita es más fácil de tocar en el celular y al copiar y pegar no deja números sueltos.
- Al tocar la cita sale una tarjeta con la referencia completa; en el celular aparece abajo. «Ver en la bibliografía» lleva a la referencia y «Volver a donde leía» regresa al mismo renglón. Cada referencia tiene ↩ hacia los lugares donde se citó.
- Se reconocen solas, también en los dossiers ya creados. Una cita sin referencia se queda como texto normal. Al copiar, el subrayado no viaja.

- **Ajuste de las citas (22 dic):** sin «Volver a la bibliografía» (Frank: se vuelve más fácil por la propia cita). «Volver a donde leía» tiene una ✕ para quedarse donde uno está, y se conserva si desde la bibliografía se salta a otra cita. Además, no se tocan los textos de los diagramas (SVG): un `span` ahí los hacía desaparecer.
- **En debate:** mostrar el gancho corto en lugar del resumen largo en la portada del home.

## 2026-12-22 — El gancho se queda en la portada

- La tarjeta «Seguir leyendo» muestra siempre el **gancho corto**, también con la lectura avanzada; el resumen largo queda en el detalle de cada dossier. Frank: a la gente nueva le encanta el gancho y se perdía al cambiarlo por el resumen.
- Orden: frase guardada en `autodidacta-ganchos-v1` (`{key: frase}`), gancho del dossier, primera frase del resumen si tiene 90 letras o menos; si no, nada.
- El prompt pide máximo 12 palabras. Las frases viajan en el respaldo, y un .zip solo con frases se importa sin tocar nada más (así llegaron las de los dossiers antiguos de Frank, que no van en el repositorio).

## 2026-12-22 — Los dossiers son portadas

- Frank: las tarjetas de «Todos los dossiers» estaban sobrecargadas (unos doce datos). Entre tres bocetos (portadas, tarjeta limpia y lista) eligió **las portadas**: color de la colección, ícono, título y gancho; barra de avance solo si ya empezó.
- **Al pasar el mouse** aparecen partes, resaltados, avance, última nota, estado y la estrella para fijar. Salieron palabras, fecha de modificación, «Sin pasador» y la línea de «Dossier 1 de 4». El resumen largo sigue en el detalle de la colección.
- **El orden en la colección** es un número grande y tenue detrás del ícono, solo si la colección reúne varios. No sale en «Otros» ni en Lecturas, que no son continuaciones.

- **Ajustes de las portadas (22 dic):** altura fija, con dos renglones de datos como máximo, para que ninguna crezca ni empuje a las vecinas (eso trababa la animación). La zona que siente el mouse no se mueve; se mueve la portada por dentro. **El estado ya no se cambia a mano** en la tarjeta ni en la colección: sale del avance. «Por leer» puesto a mano deja de valer cuando ya hay lectura.
- **Cuaderno, abajo solo «Dictar» y «Foto»:** Frank pasa las hojas con el mouse desde las esquinas y no usaba las flechas. Siguen ← → del teclado.

## 2026-12-22 — Letras a mano y tres botones al lado del cuaderno

- **Tres botones a la izquierda: Letra, Título y Lista** (reemplazan la barra de siete). Cada uno abre sus opciones. Título: título, subtítulo, texto normal y frase destacada. Lista: puntos, números y casillas; también salen al escribir «- », «1. » o «[ ] » al empezar un renglón. Enter después de un título o de una frase destacada vuelve a texto normal.
- **Negrita, cursiva y subrayado** aparecen junto a los colores al seleccionar, que es cuando se usan. «Quitar formato» se fue.
- **Ocho letras** (aprobadas por Frank): Imprenta (Lora), Cuaderno (Caveat), Clara (Patrick Hand), Marcador (Kalam), Plano (Architects Daughter), Diario (Shadows Into Light), Carta (La Belle Aurore) y Máquina (Special Elite). Son libres y viven en `src/letras/` → `letras/` (funcionan sin conexión). Cada una lleva su factor de tamaño para verse pareja y no salirse del renglón.
- **Se aplica a: Selección, Página o Cuaderno.** La selección puede ser del texto o del título. Al elegir Cuaderno, todas las páginas la toman, pero las frases con letra propia la conservan. Al cambiar de letra, el texto se reacomoda entre páginas.
- **En el dossier**, «Mis notas» muestra la misma letra, los títulos y las casillas (se pueden marcar ahí). La letra se cambia solo desde el cuaderno, para no cargar el panel.
- El respaldo guarda la letra de cada cuaderno y el tipo de hoja.

## 2026-12-22 — Las fotos del cuaderno se mueven como en Word

- **Se arrastra la foto misma** (no una copia) a cualquier lugar de las dos páginas y el texto se acomoda alrededor mientras se mueve. Se quitaron «Mover» y «Mediana».
- **Ocho puntos al seleccionarla:** las esquinas agrandan sin deformar y los de los lados recortan. Frank pidió los puntos; que los lados recorten en vez de estirar es para que la foto no quede deformada.
- **La caneca** va arriba a la derecha de la foto y sale al pasar el mouse. También sirve la tecla Supr, y sigue el «Deshacer».
- Si a los lados quedan menos de 130 px, el texto salta por debajo en vez de quedar en una columnita.
- Un párrafo que se parte entre dos páginas se vuelve a unir con su continuación (`data-sigue`); antes cada palabra empujada quedaba en su propio renglón.
- **El texto que la foto empuja se ve de una vez en la página siguiente**, mientras se arrastra, y vuelve si la foto se mueve o se quita (antes quedaba escondido bajo el borde hasta soltarla). Lo que el libro pasa solo a otra página lleva `data-paso`; `jalar` lo devuelve cuando hay espacio, también al borrar texto o cambiar de letra.

## 2026-12-22 — Las opciones de Letra, Título y Lista van en el margen

- Frank eligió la propuesta A: el panel ocupa el lugar de los tres botones y no tapa la página. Si el margen es angosto, el libro se corre lo justo y vuelve al cerrar.
- El panel de Letra **se queda abierto** mientras se seleccionan otros textos y pasa solo a «Selección»; se cierra con la ✕ o Escape. Título y Lista se cierran al elegir.

## 2026-12-22 — El inicio sin el panel de «Pasador y últimas anotaciones»

- Ni Frank ni sus amigos lo usaban: repetía «Seguir leyendo» y contaba lo ya hecho sin dar nada que hacer. **«Seguir leyendo» ocupa todo el ancho por defecto**, hasta que una función nueva pida ese espacio.
- «Tu camino» (los cinco primeros pasos) sigue saliendo a la derecha para quien empieza y desaparece al completarlo.
- **Rechazada:** «Para recordar» (pregunta con «La sabía» / «Otra vez»); a Frank no le gusta que la persona se califique sola.
- **Se queda la C sola.** De las cuatro ideas en boceto: «Te preguntaste» y «El llavero que viene», descartadas. «Una frase tuya» y «¿Cuánto tiempo tienes?» quedan guardadas (ver «Papelera de reciclaje» en `pendientes.md`).

## 2026-12-22 — Rediseño del inicio: un solo libro

- **Propósitos de Frank:** amigable para quien llega, chévere para quien ya la usa y distinto de los cuadernos de Notas. El inicio venía casi igual desde la prealfa.
- **Arriba, un solo dossier en grande**, con una cinta que baja según lo leído, el capítulo y un solo porcentaje. **Abajo, «Tu biblioteca»:** una fila de colecciones; al tocar una quedan solo sus dossiers, en orden. La lupa abre el buscador. Los dossiers de una colección salen juntos.
- **Se quitó:** el segundo «Crear dossier», «Importar» junto al buscador (sigue en el menú), el cuadro de cifras, la segunda barra de progreso, la tira de colecciones, el menú de orden con menos de 12 dossiers, «Tu camino» y «Descubre tu biblioteca».
- **Quien apenas llega** ve su tema, un solo botón («Copiar mi prompt», y después «Pegar la respuesta»), tres pasos y lecturas para mientras su IA escribe.
- **El dossier de ejemplo pasa a ser «Aprender a aprender»:** cuatro lecturas cortas con fuentes verificadas (olvido, subrayado, preguntas previas y descanso). La gente ya crea su dossier desde la encuesta y el ejemplo casi no se usaba.
- La ayuda («?») y el modo administrador pasan al menú. El administrador se borrará más adelante.
- **Rechazada:** la carpeta o expediente como forma del dossier; a Frank se le hizo extraño que todo se viera así.

## 2026-12-22 — El libro del inicio se abre como un libro

- Al entrar al dossier grande, el libro viene al centro, la tapa gira sobre el lomo y la primera página crece hasta ser el dossier (≈1,6 s). Antes se desplegaba una hoja, que era de cuando el inicio tenía tarjetas. Al pasar el mouse, la tapa se entreabre; al volver, el libro se cierra. Las portadas de «Tu biblioteca» y las lecturas conservan la hoja.
- El saludo, el gancho y el porcentaje del inicio toman el color de la colección del dossier; en gris se veían apagados.

## 2026-12-22 — Lectura guiada: el desplazamiento manda y la flecha acompaña

- **Frank eligió la opción C:** al bajar se enciende lo que pasa por la zona de lectura (un poco arriba del centro), y ↓ / ↑ saltan exactamente al siguiente o al anterior. Se descartaron «solo desplazamiento» y «solo párrafo por párrafo».
- **Qué se enciende junto:** el título con lo que le sigue, una lista con la frase que la presenta, y los diagramas y tablas enteros. Una tabla que no cabe en la pantalla va fila por fila, y un párrafo más largo que la pantalla se termina de leer antes de pasar.
- **La luz se queda quieta** al seleccionar, comentar o responder una pregunta, y después de una flecha un toque suelto de la rueda no la mueve. Un clic en algo tenue lo enciende.
- **Sin ajustes.** Apagada al comienzo; se enciende con el botón de las líneas, arriba a la derecha, sale con Escape y se recuerda para todos los dossiers. La indicación aparece solo las tres primeras veces.
- Con el audiolibro, la luz sigue a la voz. Mientras se coloca el pasador, todo vuelve a verse.
- En pantallas de menos de 1680 px, el botón de modo oscuro queda solo con su dibujo: con un botón más, la fila tapaba el texto.

## 2026-12-22 — Voces propias en el audiolibro (Kitten TTS 2 Mini) — retiradas el 2026-12-23

- **Por qué:** fuera de Edge, las voces del navegador suenan robóticas, y la app debe sentirse dulce. Frank pidió al menos cuatro voces propias, dos de mujer y dos de hombre: **Lucía, Carmen, Javier y Diego**. Las otras nueve del modelo solo se ven desde el modo administrador.
- **Cómo:** se descarga una sola vez (unos 90 MB), habla en el equipo y sirve sin internet. Mientras llega, lee la voz del navegador y el cambio se hace solo. Un equipo que no alcance a hacer la voz a tiempo sigue con la del navegador.
- **Descartadas por ahora:** Supertonic (sus creadores cerraron el proyecto), Pocket TTS (una sola voz pensada para español; queda para «la voz de la casa») y Azure (necesita servidor).
- **La voz no lee las citas** entre paréntesis, dice los siglos y las partes en palabras, deletrea las siglas y hace pausas distintas entre frases, párrafos, títulos y partes. Las citas y las cifras también se arreglan con las voces del navegador.
- Al pausar, sigue desde la misma palabra. La palabra marcada es exacta, porque el modelo dice cuánto dura cada sonido.

## 2026-12-22 — El modo administrador sale de la página pública

- Frank: en GitHub queda eliminado de todos los lugares donde estaba (menú del inicio y barra del dossier) y se queda solo en el entorno de pruebas. Se decide por el nombre del sitio, para que las dos ramas sigan con el mismo código. Además, la página pública apaga los ajustes de prueba que alguien haya dejado encendidos.

## 2026-12-22 — Ajustes después de usar las voces

- **Ronda de cartas:** siempre de a tres, sin elegir cantidad ni dificultad. Solo queda «Repartir».
- **Pomodoro:** el botón de lectura guiada no aparece ahí.
- **Un resaltado pegado en el cuaderno se arrastra** hacia arriba o hacia abajo (también a la página de al lado, y en «Mis notas» del dossier). El texto le abre campo mientras se mueve y Escape lo devuelve.
- Con el cuaderno abierto, el indicador del pomodoro se corre a la izquierda, porque tapaba «Dictar» y «Foto».
- **Modo oscuro del inicio:** a Camilo y a Frank les parece apagado desde que se quitó el naranja. En bocetos.
- **El recorte también baja al espacio en blanco** en «Mis notas» del dossier: se abren los renglones que hagan falta.
- **Un dossier abierto o recargado directamente usa la plantilla actual**, aunque no se haya pasado por el inicio (`alDia` en `viewer.html`). Antes seguía con la versión vieja hasta volver a la biblioteca, que es la que lo guarda actualizado.

## 2026-12-22 — Modo oscuro del inicio: «El color de tu libro»

- Frank eligió el boceto B: la noche del inicio toma los colores de la colección del libro que se está leyendo (`--h-bg/--h-c1/--h-c2`, los pone `__noche()` y se recuerdan en `autodidacta-noche-v1` para que la página abra ya con su color). Por eso, el resto (fondo, tarjetas, botones, ventanas) sale de esos tres colores.
- **El dossier y el cuaderno conservan su oscuro neutro:** para leer largo conviene un fondo sin color. La hoja que se despliega termina en ese tono (`--paper-dossier`).
- **«Lámpara» queda en reciclaje:** solo se enciende desde el modo administrador (Inicio), y la página pública lo apaga. «Medianoche» se descartó.

## 2026-12-22 — Copia automática en Google Drive (en pruebas, falta el identificador)

- Frank la pidió para hacerla de noche. **Es una copia, no una sincronización:** cada navegador tiene su propio archivo por día y se conservan los últimos diez; los más viejos van a la papelera de Drive.
- **Carpeta visible** «Biblioteca autodidacta» en el Drive de la persona, con el permiso `drive.file`: la app solo ve lo que ella creó. Las copias de pruebas van a otra carpeta.
- **Cuándo guarda:** un minuto después del último cambio, o cada cinco si se sigue de largo, y al salir de la pestaña. Solo sube si algo cambió (huella).
- **El permiso de Google dura una hora** y pide un clic. Se renueva al abrir un dossier, al volver al inicio o al entrar a Notas; nunca a mitad de la lectura. Del todo invisible solo se puede con servidor (fase 2).
- **Si la biblioteca aparece casi vacía** de un momento a otro, la copia anterior se conserva aparte.
- **Recuperar suma, no reemplaza.** Al conectar en otro computador, ofrece traer la copia que haya.
- El respaldo a mano usa ahora el mismo armador: va comprimido e incluye también las cartas, la leyenda de colores y otros ajustes que antes se quedaban por fuera.
- Se agregó `privacidad.html`, que Google pide para publicar. Frank debe leerla antes de pasarla a la página pública.

## 2026-12-23 — Se retiran las voces propias del audiolibro

- Frank las probó y no convencieron: suenan robóticas, no arrancan al instante y hay que esperar al cambiar de voz. Además, otras mejores pesarían más, y **la app ya pide una descarga, la del dictado: no debe pedir otra**.
- El audiolibro vuelve a leer con las voces del navegador, igual que en la página pública. Las voces propias nunca salieron de `pruebas`.
- Parte de la molestia era un error: la limpieza vieja de Whisper (`arranque.js`) borraba `autodidacta-voz-v1` al abrir la biblioteca, que era la misma clave de las voces. Por eso la app olvidaba que ya estaban descargadas. **Antes de estrenar una clave, revisar que nadie más la use o la borre.**
- El código queda en la historia de Git (commit `0ec920b`, `src/voces/`). `arranque.js` borra una vez lo descargado.
- Si se retoma: voces en servidor (fase 2), sin descarga para la persona.
- **Se conserva el arreglo del texto** (`src/auto/habla.js`): con las voces del navegador, el audiolibro salta las citas entre paréntesis y dice bien cifras, siglos, siglas y abreviaturas. No pesa ni descarga nada.
- **Google Drive queda en pausa, en `pruebas`.** Frank quiere consolidar primero la identidad de marca. Orden: marca → Google Drive (primero solo para amigos, en modo de prueba) → arreglos para celular.

## 2026-12-23 — Cafetería: prueba jugable en 2D (solo en `pruebas`)

- Frank escogió el estilo 1 (maqueta cálida) y un **bartender joven**, más cercano al público de la app. El lugar del boceto se queda mientras tanto.
- Antes de invertir en 3D, la idea se prueba en 2D: el cuarto es una imagen y la persona camina sobre ella, con tamaño según la distancia y pasando por detrás de los muebles. La cámara queda fija.
- **Real:** la puerta, caminar, el gato, el piano, sentarse, el tocadiscos (con la música de la app), respirar, recomendar el último dossier y dos cafés que cambian el ambiente. **De muestra:** la ronda de cartas y los llaveros de la pared. No hay monedas ni minijuegos.
- No abre con un pomodoro en curso. En la página pública sigue «Próximamente» (`CAFE` en `src/web/marco.html`).

## 2026-12-23 — Cafetería: primera reacción de Frank a la prueba en 2D

- Le gusta mucho la idea. La prueba queda como **pre-alfa**: sirve para ver el concepto, y habrá que modificar muchas cosas (por definir con él).
- **La barra se siente muy de bar.** Quizás se cambie después para que se lea como cafetería. Se sigue revisando el 2026-12-24.

## 2026-12-24 — Cafetería en 3D: se camina y se mueve la cámara (solo en `pruebas`)

- Frank pidió pasar la prueba a 3D para mover la cámara por el lugar. Se conserva el mismo cuarto; el cambio de bar a cafetería se define después con él.
- La cámara va detrás del personaje: arrastrar la gira y la rueda la acerca, hasta ver en primera persona. No atraviesa muebles ni paredes.
- Se construyó la mitad que en 2D no se veía: la pared de la calle con la puerta, un librero con escalera (abre los dossiers), otra mesa, un perchero.
- **La luz se calcula una vez en Blender y se guarda en dos imágenes**, para que el navegador no la calcule. Todo el cuarto pesa ≈1,7 MB más ≈0,55 MB del motor gráfico.
- La versión 2D queda para comparar (administrador) y como respaldo si el navegador no tiene gráficos 3D.

## 2026-12-25 — Cafetería: de bar a cafetería, y la entrada en un solo recorrido (solo en `pruebas`)

- Frank pasó tres fotos de una cafetería que le agrada, como inspiración: techo de listones color miel, piso de baldosa de arcilla, yute y ramas, repisas negras, vitrina de panes, sillas de mimbre, mesas de listones, girasoles, muro verde y lámparas de jaula. No se usan su nombre ni su logo: el emblema es una taza con una ramita y el letrero dice «café».
- Salen las botellas, los taburetes, el terciopelo y el corbatín. El **bartender pasa a barista**. Quedan el piano, el contrabajo y el tocadiscos (alma de jazz), el gato, el librero y la pared de llaveros, ahora sobre el muro verde.
- **La entrada se sentía extraña en celular** (Frank): la fachada era una foto plana, el personaje ya estaba adentro al abrirse la puerta y afuera era de noche. Ahora la calle y la fachada son parte del mismo mundo 3D: la persona espera afuera, la puerta se abre y la cámara la sigue sin cortes.
- En celular: se toca cualquier parte para entrar y no se muestran las teclas.

## 2026-12-25 — Cafetería grande: altillo, patio, sala de juegos y tres juegos (solo en `pruebas`)

- **Distribución acordada con Frank:** detrás del barista solo hay cocina (puerta que no se abre). A la derecha, entre los discos y el librero, un **arco** da a la sala de juegos. A la izquierda, una puerta de vidrio da al **patio**. La **escalera** está al fondo de la sala de juegos y sube a un **altillo** con baranda abierta sobre el salón. Todo desbloqueado desde el comienzo.
- **Cada minijuego vive en un objeto del lugar**, sin menús: la mesa de cartas (altillo), el juego de rana (patio), dos máquinas de arcade de un minuto («Torre de tazas» y «Lluvia de granos») y la consola del televisor («Cometas», larga y tranquila, para una o dos personas). Son juegos propios, dibujados en píxeles.
- **La mesa de cartas usa las cartas reales** de las partes completadas y el mismo repaso espaciado (`autodidacta-cartas-v1`). Sin partes completadas salen unas «cartas de la casa», que no cuentan.
- **Sonido por espacio**, hecho en el momento y sin descargas: la música del tocadiscos en el salón (detrás de la pared se oye apagada), agua y pájaros en el patio (grillos de noche), música retro suave en los juegos y casi silencio en el altillo. Falta que Frank diga si suena bien.
- **Botón de calidad** con tres niveles (alta, media, ligera); se recuerda. La nitidez sigue bajando sola si el equipo va lento.
- **Decisiones de Claude mientras Frank dormía** (por confirmar): al tocar un sitio lejano la persona encuentra el camino sola, incluso por la escalera; el reloj de pared da la hora de verdad; las lecturas terminadas quedan de frente en un estante del altillo; en la fuente se lanza una moneda; de noche hay luciérnagas; el barista ofrece «¿Qué hay para hacer?» y lleva hasta el lugar.
- Los mejores puntajes se guardan en este navegador (`autodidacta-cafe-v1`). No hay monedas todavía.

## 2026-12-25 — Deshacer y rehacer en las notas (solo en `pruebas`)

- Frank notó que en las notas no servían Ctrl+Z ni Ctrl+Y. El navegador perdía su historial cada vez que el texto pasaba de una página a otra. Ahora el cuaderno y «Mis notas» del dossier llevan **su propio historial** (`src/notas/historia.js`).
- Vale para todo lo del cuaderno: texto, títulos, formas, letras, recortes, fotos, dictado y páginas quitadas. Lo que se escribe de corrido es un solo paso; una pausa o un renglón nuevo empiezan otro.
- Al deshacer o rehacer, el cuaderno va a la página del cambio y **destella solo ese pedazo** (1,2 s), igual que en los dossiers.
- Dos flechas sin texto: arriba a la izquierda en el cuaderno, y arriba en el panel del dossier. En celular o tableta son la única manera de usarlo.
- El historial del panel va aparte del de los resaltados del dossier: manda el lugar donde está el cursor. Se olvida al cerrar el cuaderno.
