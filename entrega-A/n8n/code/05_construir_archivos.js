// Nodo Code "Construir Excel y correos" (Run Once for All Items)
// Entrada: la respuesta de la IA (un item por asesor bajo el 80 %, en el mismo orden).
// Salida: UN item con binarios:
//   x0..xN → las piezas XML del archivo .xlsx (el nodo "Comprimir Excel" las empaqueta en consolidado_semanaNN.xlsx)
//   c0..cN → un correo .html por asesor bajo el 80 %
//   log    → resumen_ejecucion.txt
// El .xlsx se arma a mano (formato Office Open XML) porque el sandbox del nodo Code no permite librerías,
// y así se puede RESALTAR en rojo a quienes están por debajo del 80 %.

const datos = $('Limpiar y consolidar').first().json;
const asesoresBajos = $('Asesores bajo el 80 %').all().map((i) => i.json);
const respuestasIA = $input.all().map((i) => i.json);

// ---------- utilidades ----------
const esc = (s) =>
  String(s ?? '')
    .replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F]/g, '')
    .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const pesos = (n) => '$ ' + Math.round(n).toString().replace(/\B(?=(\d{3})+(?!\d))/g, '.');
const pct = (r) => (r * 100).toFixed(1).replace('.', ',') + ' %';
const slug = (s) => String(s).normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase().replace(/[^a-z0-9]+/g, '_').replace(/^_|_$/g, '');
const primerNombre = (s) => String(s).trim().split(/\s+/)[0];
const binario = (texto, fileName, mimeType) => ({
  data: Buffer.from(texto, 'utf8').toString('base64'),
  mimeType,
  fileName,
  fileExtension: fileName.split('.').pop(),
});

// ---------- 1. XLSX (Office Open XML) ----------
// Estilos (índices de cellXfs): 0 normal, 1 encabezado, 2 pesos, 3 porcentaje, 4 fecha, 5-7 lo mismo resaltado en rojo
const S = { normal: 0, header: 1, pesos: 2, pct: 3, fecha: 4, alerta: 5, alertaPesos: 6, alertaPct: 7 };
const stylesXml = `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<styleSheet xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main">
<numFmts count="3"><numFmt numFmtId="164" formatCode="&quot;$&quot; #,##0"/><numFmt numFmtId="165" formatCode="0.0%"/><numFmt numFmtId="166" formatCode="yyyy-mm-dd"/></numFmts>
<fonts count="3"><font><sz val="11"/><name val="Calibri"/></font><font><b/><sz val="11"/><color rgb="FFFFFFFF"/><name val="Calibri"/></font><font><b/><sz val="11"/><color rgb="FF9C0006"/><name val="Calibri"/></font></fonts>
<fills count="4"><fill><patternFill patternType="none"/></fill><fill><patternFill patternType="gray125"/></fill><fill><patternFill patternType="solid"><fgColor rgb="FF1D3A8F"/><bgColor indexed="64"/></patternFill></fill><fill><patternFill patternType="solid"><fgColor rgb="FFFFC7CE"/><bgColor indexed="64"/></patternFill></fill></fills>
<borders count="1"><border><left/><right/><top/><bottom/><diagonal/></border></borders>
<cellStyleXfs count="1"><xf numFmtId="0" fontId="0" fillId="0" borderId="0"/></cellStyleXfs>
<cellXfs count="8">
<xf numFmtId="0" fontId="0" fillId="0" borderId="0" xfId="0"/>
<xf numFmtId="0" fontId="1" fillId="2" borderId="0" xfId="0" applyFont="1" applyFill="1"/>
<xf numFmtId="164" fontId="0" fillId="0" borderId="0" xfId="0" applyNumberFormat="1"/>
<xf numFmtId="165" fontId="0" fillId="0" borderId="0" xfId="0" applyNumberFormat="1"/>
<xf numFmtId="166" fontId="0" fillId="0" borderId="0" xfId="0" applyNumberFormat="1"/>
<xf numFmtId="0" fontId="2" fillId="3" borderId="0" xfId="0" applyFont="1" applyFill="1"/>
<xf numFmtId="164" fontId="2" fillId="3" borderId="0" xfId="0" applyNumberFormat="1" applyFont="1" applyFill="1"/>
<xf numFmtId="165" fontId="2" fillId="3" borderId="0" xfId="0" applyNumberFormat="1" applyFont="1" applyFill="1"/>
</cellXfs>
<cellStyles count="1"><cellStyle name="Normal" xfId="0" builtinId="0"/></cellStyles>
</styleSheet>`;

const colLetra = (i) => { let s = ''; for (i++; i > 0; i = Math.floor((i - 1) / 26)) s = String.fromCharCode(65 + ((i - 1) % 26)) + s; return s; };
const serialFecha = (isoDate) => { const [y, m, d] = isoDate.split('-').map(Number); return (Date.UTC(y, m - 1, d) - Date.UTC(1899, 11, 30)) / 86400000; };

/** columnas: [{ titulo, campo, tipo: 'texto'|'pesos'|'pct'|'fecha'|'numero', ancho }]; alerta(fila) → resaltar fila */
function hojaXml(columnas, filas, alerta = () => false) {
  const celda = (ref, valor, tipo, rojo) => {
    if (valor === null || valor === undefined || valor === '') return `<c r="${ref}" s="${rojo ? S.alerta : S.normal}"/>`;
    if (tipo === 'fecha' && /^\d{4}-\d{2}-\d{2}$/.test(valor)) return `<c r="${ref}" s="${S.fecha}"><v>${serialFecha(valor)}</v></c>`;
    if (['pesos', 'pct', 'numero'].includes(tipo) && typeof valor === 'number') {
      const s = tipo === 'pesos' ? (rojo ? S.alertaPesos : S.pesos) : tipo === 'pct' ? (rojo ? S.alertaPct : S.pct) : rojo ? S.alerta : S.normal;
      return `<c r="${ref}" s="${s}"><v>${valor}</v></c>`;
    }
    return `<c r="${ref}" t="inlineStr" s="${rojo ? S.alerta : S.normal}"><is><t xml:space="preserve">${esc(valor)}</t></is></c>`;
  };
  const cabecera = `<row r="1">${columnas.map((c, i) => `<c r="${colLetra(i)}1" t="inlineStr" s="${S.header}"><is><t>${esc(c.titulo)}</t></is></c>`).join('')}</row>`;
  const cuerpo = filas.map((f, r) => {
    const rojo = alerta(f);
    return `<row r="${r + 2}">${columnas.map((c, i) => celda(`${colLetra(i)}${r + 2}`, f[c.campo], c.tipo, rojo)).join('')}</row>`;
  }).join('');
  const ultima = `${colLetra(columnas.length - 1)}${filas.length + 1}`;
  return `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<worksheet xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main" xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships">
<sheetViews><sheetView workbookViewId="0"><pane ySplit="1" topLeftCell="A2" activePane="bottomLeft" state="frozen"/></sheetView></sheetViews>
<cols>${columnas.map((c, i) => `<col min="${i + 1}" max="${i + 1}" width="${c.ancho ?? 16}" customWidth="1"/>`).join('')}</cols>
<sheetData>${cabecera}${cuerpo}</sheetData>
<autoFilter ref="A1:${ultima}"/>
</worksheet>`;
}

const hojas = [
  {
    nombre: 'ventas',
    xml: hojaXml(
      [
        { titulo: 'fecha', campo: 'fecha', tipo: 'fecha', ancho: 12 },
        { titulo: 'zona', campo: 'zona', ancho: 12 },
        { titulo: 'asesor', campo: 'asesor', ancho: 20 },
        { titulo: 'punto_venta', campo: 'punto_venta', ancho: 24 },
        { titulo: 'producto', campo: 'producto', ancho: 26 },
        { titulo: 'linea_negocio', campo: 'linea', ancho: 24 },
        { titulo: 'valor', campo: 'valor', tipo: 'pesos', ancho: 14 },
      ],
      datos.ventas,
    ),
  },
  {
    nombre: 'errores',
    xml: hojaXml(
      [
        { titulo: 'zona', campo: 'zona', ancho: 12 },
        { titulo: 'archivo', campo: 'archivo', ancho: 24 },
        { titulo: 'fila', campo: 'fila', tipo: 'numero', ancho: 6 },
        { titulo: 'fecha (original)', campo: 'fecha', ancho: 14 },
        { titulo: 'asesor (original)', campo: 'asesor', ancho: 20 },
        { titulo: 'producto (original)', campo: 'producto', ancho: 22 },
        { titulo: 'valor (original)', campo: 'valor', ancho: 14 },
        { titulo: 'observaciones', campo: 'observaciones', ancho: 24 },
        { titulo: 'motivo', campo: 'motivo', ancho: 52 },
      ],
      datos.errores,
    ),
  },
  {
    nombre: 'resumen',
    xml: hojaXml(
      [
        { titulo: 'zona', campo: 'zona', ancho: 12 },
        { titulo: 'asesor', campo: 'asesor', ancho: 20 },
        { titulo: 'punto_venta', campo: 'punto_venta', ancho: 24 },
        { titulo: 'coordinador', campo: 'coordinador', ancho: 16 },
        { titulo: 'total_vendido', campo: 'total_vendido', tipo: 'pesos', ancho: 15 },
        { titulo: 'meta_semanal', campo: 'meta_semanal', tipo: 'pesos', ancho: 15 },
        { titulo: 'cumplimiento', campo: 'cumplimiento', tipo: 'pct', ancho: 13 },
        { titulo: 'estado', campo: 'estado', ancho: 20 },
      ],
      datos.resumen,
      (f) => f.cumplimiento < datos.umbral,
    ),
  },
];

const partes = {
  '[Content_Types].xml': `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types"><Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/><Default Extension="xml" ContentType="application/xml"/><Override PartName="/xl/workbook.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.sheet.main+xml"/><Override PartName="/xl/styles.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.styles+xml"/>${hojas.map((_, i) => `<Override PartName="/xl/worksheets/sheet${i + 1}.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.worksheet+xml"/>`).join('')}</Types>`,
  '_rels/.rels': `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"><Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/officeDocument" Target="xl/workbook.xml"/></Relationships>`,
  'xl/workbook.xml': `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<workbook xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main" xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships"><sheets>${hojas.map((h, i) => `<sheet name="${h.nombre}" sheetId="${i + 1}" r:id="rId${i + 1}"/>`).join('')}</sheets></workbook>`,
  'xl/_rels/workbook.xml.rels': `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">${hojas.map((_, i) => `<Relationship Id="rId${i + 1}" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/worksheet" Target="worksheets/sheet${i + 1}.xml"/>`).join('')}<Relationship Id="rId${hojas.length + 1}" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/styles" Target="styles.xml"/></Relationships>`,
  'xl/styles.xml': stylesXml,
};
hojas.forEach((h, i) => (partes[`xl/worksheets/sheet${i + 1}.xml`] = h.xml));

// ---------- 2. correos ----------
const PLANTILLA = (a) =>
  `Sabemos que esta semana le pusiste empeño en ${a.punto_venta}. ` +
  `Estás más cerca de lo que parece: con constancia y apoyándote en ${a.producto_fuerte || 'tus productos más vendidos'}, ` +
  'que es donde más fuerte estás, puedes cerrar la brecha la próxima semana. ¡Cuentas con todo nuestro apoyo!';

/** Control de la IA: el texto debe existir, tener un largo razonable y NO traer cifras, correos ni enlaces. */
function textoIA(r) {
  const t = String(r?.message?.content ?? r?.choices?.[0]?.message?.content ?? r?.content ?? r?.text ?? r?.output ?? '')
    .trim().replace(/^["“]|["”]$/g, '');
  if (!t || r?.error) return { texto: null, motivo: r?.error ? 'la IA respondió con error' : 'la IA no respondió' };
  if (t.length < 60 || t.length > 600) return { texto: null, motivo: 'largo fuera de rango' };
  if (/\d/.test(t)) return { texto: null, motivo: 'incluía cifras' };
  if (/@|https?:/i.test(t)) return { texto: null, motivo: 'incluía correos o enlaces' };
  return { texto: t, motivo: '' };
}

const correos = [];
const registroCorreos = [];
asesoresBajos.filter((a) => a.asesor).forEach((a, i) => {
  const ia = textoIA(respuestasIA[i]);
  const mensaje = ia.texto ?? PLANTILLA(a);
  const asunto = `Tu resultado de la semana ${a.semana}: vamos por más`;
  const html = `<!doctype html>
<html lang="es-CO"><head><meta charset="utf-8"><title>${esc(asunto)}</title>
<meta name="to" content="${esc(a.correo)}"><meta name="cc" content="${esc(a.correo_coordinador)}"></head>
<body style="margin:0;background:#F4F6FB;font-family:Arial,Helvetica,sans-serif;color:#222">
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background:#F4F6FB;padding:24px 0"><tr><td align="center">
<table role="presentation" width="600" cellpadding="0" cellspacing="0" style="max-width:600px;background:#fff;border-radius:12px;overflow:hidden">
<tr><td style="background:#eef2fb;padding:12px 24px;font-size:13px;color:#47506b">
<b>Para:</b> ${esc(a.asesor)} &lt;${esc(a.correo)}&gt;<br><b>CC:</b> ${esc(a.coordinador)} &lt;${esc(a.correo_coordinador)}&gt;<br><b>Asunto:</b> ${esc(asunto)}
</td></tr>
<tr><td style="background:#1D3A8F;color:#fff;padding:20px 24px;font-size:22px;font-weight:bold">Susuerte <span style="color:#F5C400">★</span></td></tr>
<tr><td style="padding:24px">
<p style="margin:0 0 16px;font-size:16px">Hola, ${esc(primerNombre(a.asesor))}:</p>
<p style="margin:0 0 20px;font-size:16px;line-height:1.55">${esc(mensaje)}</p>
<table role="presentation" width="100%" cellpadding="10" cellspacing="0" style="border-collapse:collapse;font-size:15px">
<tr><td style="border-bottom:1px solid #d9dfee">Total vendido en la semana ${a.semana}</td><td align="right" style="border-bottom:1px solid #d9dfee"><b>${pesos(a.total_vendido)}</b></td></tr>
<tr><td style="border-bottom:1px solid #d9dfee">Meta semanal</td><td align="right" style="border-bottom:1px solid #d9dfee"><b>${pesos(a.meta_semanal)}</b></td></tr>
<tr><td style="border-bottom:1px solid #d9dfee">Cumplimiento</td><td align="right" style="border-bottom:1px solid #d9dfee"><b style="color:#b42318">${pct(a.cumplimiento)}</b></td></tr>
<tr><td>Te faltaron para llegar al 80 %</td><td align="right"><b>${pesos(a.faltante_80)}</b></td></tr>
</table>
<p style="margin:20px 0 0;font-size:15px;line-height:1.55">Tu coordinador, ${esc(a.coordinador)}, está en copia y con gusto te acompaña para planear la próxima semana.</p>
<p style="margin:20px 0 0;font-size:15px">Un abrazo,<br><b>Área Comercial · Susuerte S.A.</b></p>
</td></tr></table></td></tr></table>
</body></html>`;
  const fileName = `correos/${slug(a.zona)}_${slug(a.asesor)}.html`;
  correos.push(binario(html, fileName, 'text/html'));
  registroCorreos.push(`- ${a.asesor} (${pct(a.cumplimiento)}) → ${fileName} · redacción: ${ia.texto ? 'IA' : `plantilla (${ia.motivo})`}`);
});

// ---------- 3. log de ejecución ----------
const L = datos.log;
const log = `Consolidado de ventas · semana ${datos.semana.numero} (${datos.semana.desde} a ${datos.semana.hasta})
Generado: ${new Date().toLocaleString('es-CO', { timeZone: 'America/Bogota', dateStyle: 'long', timeStyle: 'short' })} (hora Colombia)

Filas de venta leídas: ${L.filas_leidas} (descartadas: ${L.filas_vacias} vacías y ${L.filas_total} de totales)
Ventas válidas en el consolidado: ${datos.ventas.length}
Registros en la hoja "errores": ${datos.errores.length} (de ellos ${L.duplicados} duplicados)
Correcciones: ${L.fechas_unificadas} fechas llevadas a AAAA-MM-DD, ${L.nombres_corregidos} nombres de asesor, ${L.productos_corregidos} nombres de producto, ${L.valores_texto} valores escritos como texto, ${L.anulaciones} anulación restada.

Asesores por debajo del 80 %: ${registroCorreos.length}
${registroCorreos.join('\n') || '- ninguno'}
`;

// ---------- salida ----------
const binary = {};
Object.entries(partes).forEach(([ruta, xml], i) => (binary[`x${i}`] = binario(xml, ruta, 'application/xml')));
correos.forEach((c, i) => (binary[`c${i}`] = c));
binary.log = binario(log, 'resumen_ejecucion.txt', 'text/plain');

return [{
  json: {
    partesExcel: Object.keys(partes).map((_, i) => `x${i}`).join(','),
    archivosCorreo: correos.map((_, i) => `c${i}`).join(','),
    correos: correos.length,
  },
  binary,
}];
