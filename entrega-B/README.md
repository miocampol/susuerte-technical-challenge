# Entrega B — Servicios y puntos de venta · Susuerte

Página de una sola vista hecha con **React + Vite**. Muestra el portafolio de Susuerte, permite buscar puntos de venta por municipio sin recargar y recibe postulaciones de aliados comerciales.

## Cómo abrirla y probarla

Requiere Node 20 o superior.

```bash
cd entrega-B
npm install
npm run dev        # desarrollo → http://localhost:5173
npm test           # pruebas unitarias (horarios y validaciones)
npm run build && npm run preview   # versión de producción → http://localhost:4173 (incluye el modo offline)
```

Los datos se cargan con `fetch` desde `public/data/servicios.json` y `public/data/puntos-de-venta.json`. Mercadeo puede actualizarlos sin volver a compilar.

**Para probar rápido:**
- Elige "Chinchiná" en el hero y pulsa *Encuentra tu punto*.
- Pulsa *¿Dónde lo encuentro?* en la tarjeta de SOAT.
- Escribe "dorada" en el buscador.
- Activa *Solo abiertos ahora*.
- Envía el formulario vacío y luego con datos válidos.

## Qué incluye

- **Encabezado** con menú (hamburguesa accesible en celular), **hero** con el texto del brief y el botón *Encuentra tu punto*, y **pie de página** con el aviso de juego responsable.
- **Servicios**: tarjetas generadas desde el JSON, con filtro por categoría y etiqueta "Nuevo".
- **Puntos de venta**: buscador (tolera tildes: "chinchina" encuentra Chinchiná), selector de municipio, filtro por servicio y lista agrupada por municipio.
- **Formulario "Sé nuestro aliado"** con las reglas del brief. Los errores se muestran junto a cada campo; si todo está bien, aparece una confirmación y el formulario se limpia (no se envía a ningún servidor).

### Valor agregado

1. **Servicio → punto**: cada tarjeta dice en cuántos puntos está el servicio, y *¿Dónde lo encuentro?* abre el buscador ya filtrado.
2. **"Abierto ahora"**: el horario de texto (`"Lun a sáb 8:00 a. m. – 8:00 p. m."`) se interpreta y se compara con la hora de Colombia (`America/Bogota`), aunque el celular tenga otra zona horaria. Cada punto muestra *Abierto*, *Cierra pronto* o *Cerrado · abre mañana a las…*, y el estado se actualiza cada minuto (`src/lib/schedule.js`, con pruebas).
3. **Filtros en la URL**: `?municipio=Chinchiná&servicio=soat` se puede compartir y abre la página ya filtrada.
4. **Cómo llegar y compartir**: un enlace a Google Maps y el botón *Compartir*, que usa el menú nativo del celular o, si no está disponible, WhatsApp.
5. **Funciona sin conexión** (PWA): tras la primera visita, la página y los datos cargan desde caché y se puede instalar en el celular.

## Accesibilidad

- HTML semántico, `lang="es-CO"`, enlace "Saltar al contenido" y orden de tabulación lógico.
- Etiquetas reales en todos los campos. Los errores están ligados con `aria-describedby` y `aria-invalid`, y al enviar el foco va al primer error.
- Los resultados y la confirmación se anuncian con `aria-live`. Al buscar desde el hero, el foco va a los resultados.
- Contraste AA (sobre el amarillo, el texto va en azul oscuro). Los estados nunca dependen solo del color: siempre llevan texto.
- Botones y campos de al menos 44–52 px para dedos y personas mayores. Anillo de foco visible (amarillo sobre azul, azul sobre claro).
- Menú que se cierra con Esc y `prefers-reduced-motion` respetado.

## Carga rápida en conexiones lentas

- Sin librerías de UI: solo React. CSS por componente, sin frameworks.
- La fuente Nunito es variable y está alojada en el proyecto (un archivo por subconjunto, todos los pesos) con `font-display: swap` y precarga.
- Imágenes en WebP con `width`/`height` (sin saltos de diseño) y `loading="lazy"` fuera del primer pantallazo. Íconos en SVG en línea, sin peticiones extra.
- Un service worker precachea la aplicación y sirve los JSON con *stale-while-revalidate*: carga inmediata en visitas repetidas.

## Supuestos

- El estado "abierto" no considera festivos.
- El municipio del formulario permite los 27 municipios de Caldas, no solo donde ya hay puntos: un aliado puede estar donde aún no hay presencia.
- El logo y Lucky se tomaron de susuerte.com, como permite el brief. Los puntos, direcciones y horarios son ficticios y así se indica en la página.

## B2 — La página en WordPress

Está en `wordpress/`:
- `wordpress-playground.zip`: exportación del sitio desde WordPress Playground (menú *Export → Download as .zip*). Para abrirlo, entra a [playground.wordpress.net](https://playground.wordpress.net) → *Playgrounds → Import from .zip*.
- `capturas/desktop.png`: la página en computador.

Qué tiene:
- Tema **Twenty Twenty-Five** (de bloques) y la página **"Servicios"** como página de inicio (*Settings → Reading → A static page*).
- La página está hecha con el editor de bloques:
  - un **Cover** azul `#1D3A8F` con el título, el subtítulo y un botón amarillo `#F5C400` "Encuentra tu punto";
  - un bloque **Columns** con 4 servicios de `servicios.json` (Chance, Giros, Pago de servicios y SOAT);
  - el bloque de **WPForms**.
- Plugin de formularios: **WPForms Lite**.

Pendiente, por falta de tiempo:
- El formulario insertado conserva los campos de la plantilla de contacto de WPForms (*Name*, *Email*, *Comment or Message*). Faltan cédula, municipio, celular, local comercial y la autorización de la Ley 1581. El plan era agregarlos con *Required* y validar cédula y celular con las máscaras de WPForms (`999999[9999]` y `3999999999`). La versión React (B1) sí tiene todas las validaciones del brief.
- Falta la captura en celular.
- Los colores de Susuerte están aplicados en los bloques (hero, botón y títulos). Faltaría ajustar también la paleta global del tema (*Appearance → Editor → Styles → Colors*) y cambiar el nombre del sitio a "Susuerte".

## Qué mejoraría con más tiempo

- Mapa con coordenadas reales y "el punto más cercano a mí" con geolocalización.
- Envío real del formulario (API o Contact Form 7 en WordPress) con protección anti-spam.
- Pruebas de interfaz (Testing Library / Playwright) y medición con Lighthouse en un celular de gama baja.
- Calendario de festivos para el estado "abierto".
