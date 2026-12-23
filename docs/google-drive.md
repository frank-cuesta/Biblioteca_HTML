# Copia en Google Drive: registrar la app en Google Cloud

Lo hace Frank una sola vez, con su cuenta de Google. Toma unos 10 minutos. Los nombres de los menús pueden aparecer en español.

## 1. Proyecto y Drive
1. Entra a https://console.cloud.google.com y crea un proyecto llamado «Biblioteca autodidacta».
2. En el buscador de arriba escribe «Google Drive API», ábrela y toca **Habilitar** (Enable). Sin esto, la app dirá que «la conexión con Google todavía no está lista».

## 2. Pantalla de permiso
1. Menú → **Google Auth Platform → Branding → Get started**.
2. Nombre de la app: `Biblioteca autodidacta`. Correo de asistencia: el tuyo (lo verán quienes se conecten).
3. Audiencia: **External**. Después, tu correo de contacto, y acepta la política de Google.
4. En **Data Access → Add or remove scopes**, agrega solo `https://www.googleapis.com/auth/drive.file`.
5. En **Audience → Test users**, agrega tu correo. Mientras la app esté en «Testing», solo entran las personas de esa lista (hasta 100), y el permiso vence cada siete días.

## 3. Identificador
1. **Clients → Create client → Web application**.
2. En **Authorized JavaScript origins** agrega estas tres, sin nada después:
   - `https://pruebas-biblioteca-html.f-d-cuesta-n.workers.dev`
   - `https://frank-cuesta.github.io`
   - `http://localhost:8080` (y `http://localhost`)
3. Deja vacío «Authorized redirect URIs» y crea.
4. Copia el **Client ID** (termina en `.apps.googleusercontent.com`). El «client secret» **no se usa ni se comparte**.

## 4. Probar
- En pruebas: menú → Modo administrador → Copia en Google Drive → **Probar con mi identificador de Google**, y pégalo.
- Cuando funcione, se escribe en `CLIENTE` (`src/drive/drive.js`) para que lo tenga todo el mundo. Mientras esté vacío, la función no aparece en la página pública.

## 5. Primero, solo amigos (decidido el 2026-12-23)
- La app se queda en **Testing** mientras no haya marca. Se agregan los correos de los amigos en **Audience → Test users**.
- Nombre provisional «Biblioteca autodidacta» y **sin logo**. Nombre, logo y enlaces se pueden cambiar después en **Branding**.
- Cada siete días hay que volver a aceptar el permiso. Las copias no se pierden.
- **No crear otro proyecto ni otro identificador al cambiar la marca:** la app solo ve los archivos creados con el suyo.

## 6. Abrirlo a todos (cuando haya marca)
En **Audience → Publish app**. Para que Google muestre el nombre y el logo hay que verificarlos, y la página principal debe estar en un **dominio propio** (`github.io` y `workers.dev` no lo son). Por eso, marca y dominio van juntos. Al estrenar dominio, se agrega a los «Authorized JavaScript origins». La biblioteca de cada persona vive en la dirección vieja, así que la copia de Drive sirve para pasarla a la nueva.
