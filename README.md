# Invitación de cumpleaños · Armando y Ana María

Página de invitación de una sola pantalla (`index.html`) con formulario de confirmación
que guarda las respuestas en Google Sheets mediante Google Apps Script.

| Archivo | Para qué sirve |
| --- | --- |
| `index.html` | La invitación completa (HTML, CSS y JS en un solo archivo). |
| `og-image.jpg` | Imagen de vista previa al compartir por WhatsApp (1200×630). |
| `apps-script/Code.gs` | Código que recibe las confirmaciones y agrega filas a la hoja. |

## 1. Crear la hoja y el Apps Script

1. Entra a [Google Sheets](https://sheets.google.com) y crea una hoja de cálculo nueva
   (por ejemplo, «Confirmaciones cumpleaños»).
2. En el menú, abre **Extensiones → Apps Script**.
3. Borra el contenido del archivo `Código.gs` y pega todo el contenido de
   [`apps-script/Code.gs`](apps-script/Code.gs). Guarda (ícono del disquete o `Ctrl + S`).
4. Arriba, en el selector de funciones, elige **`probar`** y pulsa **Ejecutar**.
   - Google pedirá permisos: **Revisar permisos → elige tu cuenta**.
   - Si aparece «Google no ha verificado esta aplicación», pulsa **Configuración avanzada →
     Ir a (nombre del proyecto)** y luego **Permitir**. Es normal: el script es tuyo.
   - Vuelve a la hoja: se habrá creado la pestaña **Respuestas** con los encabezados y una
     fila de prueba. Puedes borrar esa fila.

## 2. Publicar como aplicación web

1. En el editor de Apps Script, pulsa **Implementar → Nueva implementación**.
2. En el engranaje de «Seleccionar tipo», elige **Aplicación web**.
3. Configura:
   - **Descripción:** Confirmaciones (opcional)
   - **Ejecutar como:** **Yo** (tu cuenta)
   - **Quién tiene acceso:** **Cualquier persona**
4. Pulsa **Implementar** y copia la **URL de la aplicación web** (termina en `/exec`).
5. Para comprobarla, ábrela en el navegador: debe mostrar `{"ok":true,"estado":"activo"}`.

> Seguridad: el script solo agrega filas. No tiene ninguna función que devuelva o modifique
> las respuestas, y la anotación `@OnlyCurrentDoc` limita su acceso a esta hoja.

## 3. Conectar la invitación

En `index.html`, busca al inicio del bloque `<script>` la constante y pega tu URL:

```js
const SCRIPT_URL = "https://script.google.com/macros/s/XXXXXXXX/exec";
```

Guarda, sube el cambio y prueba enviando una confirmación: aparecerá una fila nueva en
la pestaña **Respuestas** con fecha y hora (hora de Lima), nombre, apellido, teléfono,
asistencia, acompañantes y mensaje.

### Una confirmación por teléfono

Cada invitado escribe su teléfono y el Apps Script rechaza un segundo envío con el mismo
número, aunque se escriba con otro formato (`987 654 321`, `+51 987-654-321`…). Se aceptan
celulares peruanos de 9 dígitos y números internacionales que empiezan con `+`. Si alguien
necesita cambiar su respuesta, borra su fila en la hoja y podrá confirmar de nuevo.

### Si cambias el código del Apps Script

Usa **Implementar → Gestionar implementaciones → ✏️ Editar → Versión: Nueva versión →
Implementar**. Así la URL se mantiene y no tienes que cambiar `SCRIPT_URL`.

## 4. Publicar la página (GitHub Pages)

1. En GitHub, abre el repositorio → **Settings → Pages**.
2. En **Build and deployment**, elige **Deploy from a branch**, rama `main`, carpeta `/ (root)`.
3. Guarda. En uno o dos minutos la invitación estará en
   `https://lauracarranza.github.io/BithDay-Invitation/`.

Las etiquetas Open Graph de `index.html` ya apuntan a esa dirección. Si publicas la página
en otro lugar, cambia `og:url` y `og:image` por la nueva dirección (la imagen debe ser una
URL absoluta para que WhatsApp la muestre).

> WhatsApp guarda en caché la vista previa. Si compartiste el enlace antes de publicar la
> imagen, prueba agregando `?v=2` al final del enlace.

## Fecha límite

Las confirmaciones cierran el **3 de noviembre de 2026 a las 23:59 (hora de Lima, UTC-5)**.
Pasada esa hora, la página reemplaza el botón por «La confirmación ya cerró» y el Apps Script
también rechaza nuevas respuestas. La fecha está en la constante `DEADLINE` de `index.html`
y de `Code.gs`.

## Otros ajustes

- **Dirección del botón «Cómo llegar»:** constante `MAPS_URL` en `index.html`.
