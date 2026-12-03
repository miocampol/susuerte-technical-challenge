# Ruta A — Consolidado de ventas semanal (n8n)

Automatización en **n8n** (autoalojado). El usuario sube los 5 Excel y recibe un `.zip` con:

- `consolidado_semana47.xlsx`, con tres hojas:
  - `ventas`: tabla limpia con fecha, zona, asesor, punto de venta, producto, línea y valor.
  - `errores`: cada registro descartado con su motivo y la fila original.
  - `resumen`: total vendido, meta y % de cumplimiento. En **rojo** quienes están por debajo del 80 %.
- `correos/`: un `.html` por cada asesor por debajo del 80 %, para el asesor con copia a su coordinador. No se envía nada a `@ejemplo.com`.
- `resumen_ejecucion.txt`: qué se leyó, qué se corrigió y quién recibe correo.

En esta carpeta está la salida **real** que generó el flujo con los archivos de la semana 47.

## Cómo se ejecuta

1. En n8n: **Workflows → Import from file**, elige `n8n/workflow_susuerte_ventas.json` y actívalo.
2. Abre la URL del nodo **"Formulario: subir los Excel"** (`https://<tu-n8n>/form/susuerte-ventas-form`).
3. Sube los 3 archivos de ventas y los 2 maestros, y pulsa **Procesar semana**. El `.zip` se descarga solo.

También hay un **webhook** para lanzarlo sin abrir el navegador, por ejemplo desde otro sistema:

```bash
curl -o resultado.zip \
  -F f1=@ventas_manizales.xlsx -F f2=@ventas_chinchina.xlsx -F f3=@ventas_la_dorada.xlsx \
  -F f4=@maestro_asesores.xlsx -F f5=@catalogo_productos.xlsx \
  https://<tu-n8n>/webhook/susuerte-ventas-semana
```

El nodo de IA es opcional. Sin credencial, o si la IA falla, los correos salen con una plantilla y el flujo no se detiene.

### Cómo está armado

```
Formulario / Webhook → Separar archivos → [bucle: Leer Excel → Etiquetar filas] → Limpiar y consolidar
  → Asesores bajo el 80 % → IA: redactar mensaje → Construir Excel y correos
  → Comprimir Excel (.xlsx) → Juntar resultado → Comprimir resultado (.zip) → Descarga
```

El código de cada nodo Code está en `n8n/code/` (es el mismo que va dentro del JSON) para leerlo cómodo:

| Archivo | Qué hace |
|---|---|
| `01_separar_archivos.js` | Un item por archivo y reconoce cuál es cuál por el nombre. El maestro se lee dos veces: hoja *Asesores* y hoja *Coordinadores*. |
| `02_etiquetar_filas.js` | Marca cada fila con el archivo del que viene. "Extract From File" no lo conserva, por eso se lee un archivo por vuelta. |
| `03_limpiar_consolidar.js` | Toda la limpieza, el cruce con los maestros, los errores y el resumen. |
| `04_asesores_bajo_meta.js` | Prepara el prompt de la IA para cada asesor bajo el 80 %. |
| `05_construir_archivos.js` | Arma el `.xlsx` (Office Open XML, con estilos y resaltado) y los correos `.html`. |
| `06_juntar_resultado.js` | Junta Excel, correos y log para el `.zip` final. |

**Nada está amarrado a la estructura de un archivo:**

- Los encabezados se buscan por palabra clave (`asesor` o `vendedor`, `valor` o `vlr`…) en las primeras filas. Así se salta el título que trae Chinchiná.
- La semana se deduce de las fechas: es la semana ISO con más registros. El mismo flujo sirve el próximo lunes sin tocar nada.

## Errores encontrados y qué se decidió

| Archivo | Problema | Decisión |
|---|---|---|
| Chinchiná | Dos filas de título antes de los encabezados, y columnas con otros nombres (`fecha_venta`, `vendedor`, `pdv`, `linea`, `vlr`) | Detectar la fila de encabezados y mapear las columnas por palabra clave |
| Todos | Fechas en 4 formatos: `16/11/2026`, `16-nov-2026`, `2026/11/16` y número de serie de Excel | Todas a `AAAA-MM-DD`; en el Excel quedan como fecha real |
| Todos | Nombres con mayúsculas, sin tildes, con espacios dobles (`VALENTINA RIOS`, `Andres Gomez`) | Comparar sin tildes, mayúsculas ni espacios extra y escribir el nombre del maestro (164 corregidos) |
| Todos | 22 formas de escribir los productos distintas a la oficial (`Raspa&Listo`, `Chance tradicional`, `Recargas celular`, `LOTERIAS`, `giro`…) | Primero el nombre exacto del catálogo, luego reglas por palabra clave (179 corregidos) |
| Chinchiná, La Dorada | Valores como texto: `"$ 386.700"`, `"253.600 pesos"` | Convertir a número, con el punto como separador de miles (82 valores) |
| Manizales, Chinchiná | Filas idénticas repetidas (5) | Se conserva la primera; la copia va a `errores` con la fila que repite |
| Manizales | 2 filas vacías y 1 fila `TOTAL` | Se descartan; quedan contadas en el log |
| La Dorada | 2 ventas sin valor ("pendiente cuadre de caja") | A `errores`: no se puede inventar el monto |
| La Dorada | Venta negativa (−642.600) marcada "anulación" | Se **resta** del total del asesor. Un negativo *sin* esa observación iría a `errores` |
| La Dorada | "Pedro Zapata" no existe en el maestro | A `errores`: no tiene meta ni correo |
| La Dorada | "Apuestas deportivas" no está en el catálogo | A `errores`: hay que agregarlo al catálogo antes de contarlo |

Validaciones extra que no se dispararon esta semana pero quedan activas:

- Fechas fuera de la semana.
- Valores en cero.
- Asesores reportados en una zona que no es la suya.

**Resultado semana 47:**

- 242 filas leídas → 233 ventas válidas y 9 en `errores`.
- Cada zona suma cerca de $30,8 millones.
- 3 asesores por debajo del 80 %: Sebastián Muñoz (68,7 %), Sofía Valencia (73,1 %) y Andrés Gómez (74,3 %).

## Cómo correría sola todos los lunes

1. Reemplazar el formulario por un **Schedule Trigger**: lunes a las 7:00 a. m., zona `America/Bogota` (el workflow ya la tiene configurada).
2. Que cada zona deje su Excel en una carpeta compartida (Google Drive, OneDrive o SharePoint). El flujo la lee con el nodo de esa plataforma, en lugar de recibir los archivos por formulario. El resto del flujo no cambia.
3. Guardar el consolidado en una carpeta de resultados. Los correos se mandan con el nodo Gmail/Outlook/SMTP, o se dejan como **borradores** para que el área comercial los revise antes de enviarlos.
4. Configurar un **Error Workflow** que avise al área comercial si falta un archivo o algo falla. El flujo ya se detiene con un mensaje claro si falta el maestro, el catálogo o los archivos de ventas.

## Bono: IA que redacta cada correo, y cómo se controla

El nodo **"IA: redactar mensaje"** (OpenAI o un modelo compatible, `gpt-4o-mini`) escribe un párrafo motivador para cada asesor. Usa su punto de venta y su producto más fuerte de la semana.

Para que no se equivoque:

- **Las cifras nunca las escribe la IA.** Total, meta, % y cuánto faltó los pone el flujo en una tabla fija del correo. Así la IA no puede inventar ni redondear mal un número.
- El prompt le prohíbe poner números, montos o fechas, culpar o presionar, e inventar datos.
- **Validación de la respuesta**: si llega vacía, demasiado corta o larga, o trae dígitos, correos o enlaces, se descarta.
- **Respaldo**: si la IA falla o su texto no pasa la validación, se usa una plantilla respetuosa con los mismos datos. El log dice qué correo redactó la IA y cuál la plantilla.
- Los correos quedan como archivos (o borradores), así que una persona los revisa antes de enviarlos.

> En la ejecución incluida, la credencial de IA de mi instancia respondió `Forbidden`. Los 3 correos salieron con la plantilla y el log lo registra. Así se ve el respaldo funcionando: el flujo no se cayó.
