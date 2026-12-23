# Código fuente de Biblioteca autodidacta

El `index.html` de la raíz del repositorio es un solo archivo grande (unos 12 MB) que **se arma** a partir de estas piezas. No conviene editarlo a mano: se edita la pieza que corresponde y se vuelve a armar.

## Cómo armar la app

```bash
python3 src/build.py            # reescribe index.html en la raíz del repositorio
python3 src/build.py otra.html  # o lo escribe en otra ruta
```

Necesita Python 3, sin librerías extra. El resultado es idéntico byte a byte al `index.html` publicado.

## Qué hay en cada carpeta

| Carpeta / archivo | Qué es |
|---|---|
| `build.py` | El script que une todo: toma la biblioteca base, le aplica los cambios de la versión para usuarios nuevos y le incrusta la plantilla de los dossiers, la música y los llaveros. |
| `biblioteca/biblioteca.html` | La biblioteca base (el home original), sobre la que se construye la versión autodidacta. |
| `auto/plantilla_base.html` | La plantilla de cada dossier: resaltado, Mis notas, pasador, modo oscuro, pomodoro, audiolibro y música. |
| `auto/auto.js`, `auto/auto.css` | Lo propio de la versión para usuarios nuevos: encuesta, home de tres estados, «Crear dossier» y el prompt, importar respuestas de la IA, armar dossiers. **Aquí está `TPLV`**: hay que subirle el número cada vez que cambia la plantilla, para que los dossiers guardados se actualicen solos. |
| `auto/viewer.html` | El lector que abre un dossier dentro de la biblioteca (`?leer=…`). |
| `auto/cierre.js`, `auto/cierre.css` | Cierre de cada dossier: partes terminadas, preguntas finales, logros y «Generar el siguiente dossier». |
| `auto/estilo.js`, `auto/estilo.css`, `auto/gen_estilos.py` | Los estilos de lectura (y el script que los generó). |
| `auto/descanso.js`, `auto/descanso.css` | El modo descanso del pomodoro: invitación, anillo que respira, respiración guiada, protector y la tarjeta «¿Volvemos a leer?». |
| `auto/cartas.js`, `auto/cartas.css` | Las flashcards del descanso: reparto, mano, respuesta, barajado y estrellas con repetición espaciada. |
| `auto/pistas.js` | El reproductor de pistas del dossier. |
| `auto/volnum_js.txt`, `auto/volnum_css.txt` | El número de volumen editable a mano. |
| `auto/iconos.js`, `auto/mente.js` | Íconos y la ilustración de la colección del ejemplo. |
| `auto/../lecturas/1-olvido.md` | El dossier de ejemplo («La curva del olvido»), con sus 24 tarjetas. |
| `llaveros/motor.js` | Todo lo de los llaveros: cajas, animación de apertura, cartas, «Tus llaveros» y el modo administrador. |
| `llaveros/datos.js`, `llaveros/estado.json` | Los 72 llaveros (nombre, rareza, historia) y su estado. Las imágenes están en `/llaveros` en la raíz. |
| `musica/pistas_data.js` | Las pistas de música ya codificadas (MP3 en base64), listas para incrustar. |
| `musica/canciones.js`, `musica/lofi.js`, `musica/r.py`, `musica/r*.html` | El generador de las canciones (con Web Audio) y el script para renderizarlas, por si hay que rehacer alguna. |

## Antes de publicar

1. Editar la pieza que corresponde.
2. Si cambió la plantilla de los dossiers, subir `TPLV` en `auto/auto.js`.
3. `python3 src/build.py`
4. Probar `index.html` en el navegador y subir.
- `auto/panel.js` y `auto/panel.css`: el panel «Mis notas» del dossier (tu cuaderno al lado de la lectura).
- `voces/`: voces propias del audiolibro (Kitten TTS 2 Mini). `espanol.js` pasa el texto a lo que se dice y a sonidos; `dossier.{js,css}` van en la plantilla; `lector.js` (motor, vive en el marco) y `obrero.js` (proceso aparte) se publican en `voces/` junto a las voces `voz-*.bin` y los saludos `hola-*.mp3`.
- `auto/guiada.js` y `auto/guiada.css`: lectura guiada (atenúa todo menos lo que se lee).
- `auto/citas.js` y `auto/citas.css`: citas que muestran su referencia, y el viaje de ida y vuelta a la bibliografía.

- `letras/`: fuentes del cuaderno (woff2 libres, con `LICENCIAS.txt`) y `letras.css`; `build.py` las copia a `letras/`.
- `notas/escritura.js`: listas, casillas, títulos y letras; lo comparten el cuaderno y «Mis notas» del dossier.
- `notas/fotos.js`: fotos del cuaderno (arrastrar, puntos para el tamaño, caneca); la posición vive en la figura como `--w --h --x --y`.
- `lecturas/*.md`: las lecturas de «Aprender a aprender».
