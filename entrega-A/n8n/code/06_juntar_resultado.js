// Nodo Code "Juntar resultado" (Run Once for All Items)
// "Comprimir Excel" deja solo el .xlsx; aquí se le vuelven a pegar los correos y el log
// para que "Comprimir resultado" arme un único zip descargable.

const excel = $input.first().binary.data;
const anterior = $('Construir Excel y correos').first();
const binary = { excel: { ...excel, fileName: `consolidado_semana${$('Limpiar y consolidar').first().json.semana.numero}.xlsx`, fileExtension: 'xlsx', mimeType: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet' } };

for (const [clave, bin] of Object.entries(anterior.binary)) {
  if (clave.startsWith('c') || clave === 'log') binary[clave] = bin;
}

return [{ json: { archivos: Object.keys(binary).join(',') }, binary }];
