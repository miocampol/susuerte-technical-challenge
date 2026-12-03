# Prueba técnica Susuerte — Rutas A y B

- **Ruta A (automatización):** consolidado de ventas semanal en **n8n**. Limpia los 3 Excel de zona, calcula el cumplimiento y genera los correos para quienes están por debajo del 80 %, con un bono de IA. 👉 [`entrega-A/README.md`](entrega-A/README.md)
- **Ruta B (web):** página de servicios y puntos de venta en **React + Vite** (B1) y en **WordPress** (B2). 👉 [`entrega-B/README.md`](entrega-B/README.md)

## Ruta B — inicio rápido

Requiere Node 20 o superior.

```bash
cd entrega-B
npm install
npm run dev        # http://localhost:5173
npm test
```

## Estructura

- [`entrega-A/`](entrega-A/): el flujo de n8n (`n8n/workflow_susuerte_ventas.json` y el código de cada nodo en `n8n/code/`), el `consolidado_semana47.xlsx`, la carpeta `correos/` y el README.
- [`entrega-B/`](entrega-B/): la página en React (`src/`, `public/`) y su README.
- [`entrega-B/wordpress/`](entrega-B/wordpress/): la exportación de WordPress Playground (`.zip`) y las capturas.

![Página "Servicios" en WordPress, vista de computador](entrega-B/wordpress/capturas/desktop.png)
