// Nodo Code "Asesores bajo el 80 %" (Run Once for All Items)
// Un item por asesor que no llegó al 80 %, con el prompt para la IA.
// Control de calidad: la IA SOLO redacta el párrafo motivador y no recibe permiso para poner cifras.
// Las cifras (total, meta, %) las inserta el flujo en la plantilla del correo, así la IA no puede equivocarse en ellas.

const { bajos, semana } = $input.first().json;

return bajos.map((a) => ({
  json: {
    ...a,
    semana: semana.numero,
    prompt: [
      'Eres el área comercial de Susuerte S.A. (Colombia). Escribe UN párrafo corto (2 a 3 frases, máximo 70 palabras),',
      'en español colombiano, cálido, respetuoso y motivador, tuteando al asesor. El correo ya empieza con "Hola, <nombre>:", así que no repitas el nombre al inicio.',
      'Reconoce su esfuerzo, anímalo a cerrar la brecha la próxima semana y sugiere apoyarse en su producto más fuerte.',
      'REGLAS: no escribas números, porcentajes, montos ni fechas; no culpes ni presiones; no inventes datos; sin saludo ni firma.',
      `Datos: asesor ${a.asesor}; punto de venta ${a.punto_venta}; zona ${a.zona}; producto más fuerte: ${a.producto_fuerte || 'no disponible'}.`,
    ].join(' '),
  },
}));
