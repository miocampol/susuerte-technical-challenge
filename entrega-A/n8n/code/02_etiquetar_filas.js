// Nodo Code "Etiquetar filas" (Run Once for All Items), dentro del bucle.
// "Extract From File" devuelve las filas como { row: [...] } pero no recuerda de qué archivo vienen.
// El bucle procesa un archivo por vuelta, así que el archivo actual es el item del nodo "Un archivo a la vez".

const actual = $('Un archivo a la vez').first().json;

return $input
  .all()
  .map((item, i) => ({
    json: {
      archivo: actual.archivo,
      tipo: actual.tipo,
      hoja: actual.hoja,
      fila: i + 1, // número de fila en Excel (para trazabilidad en la hoja "errores")
      row: item.json.row,
    },
  }))
  .filter((item) => Array.isArray(item.json.row)); // una hoja vacía no rompe el bucle
