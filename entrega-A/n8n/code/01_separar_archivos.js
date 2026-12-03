// Nodo Code "Separar archivos" (Run Once for All Items)
// El formulario entrega UN item con los 5 Excel como binarios.
// Aquí se convierte en un item por archivo (y por hoja, en el caso del maestro),
// para que "Extract From File" lea cada uno por separado dentro del bucle.

const out = [];

for (const item of $input.all()) {
  for (const [campo, bin] of Object.entries(item.binary ?? {})) {
    const nombre = (bin.fileName || campo).toLowerCase();
    const base = { archivo: bin.fileName || campo, campo };

    if (nombre.includes('maestro')) {
      // El maestro trae dos hojas: asesores (metas) y coordinadores (correos para la copia).
      out.push({ json: { ...base, tipo: 'maestro', hoja: 'Asesores' }, binary: { data: bin } });
      out.push({ json: { ...base, tipo: 'coordinadores', hoja: 'Coordinadores' }, binary: { data: bin } });
    } else if (nombre.includes('catalogo') || nombre.includes('catálogo')) {
      out.push({ json: { ...base, tipo: 'catalogo', hoja: '' }, binary: { data: bin } });
    } else {
      // Hoja vacía = primera hoja del archivo (cada zona nombra la suya distinto).
      out.push({ json: { ...base, tipo: 'ventas', hoja: '' }, binary: { data: bin } });
    }
  }
}

if (!out.some((i) => i.json.tipo === 'maestro')) throw new Error('Falta el archivo maestro_asesores.xlsx');
if (!out.some((i) => i.json.tipo === 'catalogo')) throw new Error('Falta el archivo catalogo_productos.xlsx');
if (!out.some((i) => i.json.tipo === 'ventas')) throw new Error('No se recibió ningún archivo de ventas');

return out;
