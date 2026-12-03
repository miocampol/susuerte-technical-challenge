// Nodo Code "Limpiar y consolidar" (Run Once for All Items)
// Recibe todas las filas etiquetadas { archivo, tipo, hoja, fila, row: [...] } y devuelve UN item con:
//   ventas   → tabla limpia: fecha, zona, asesor, punto_venta, producto, linea, valor
//   errores  → registros que no se pudieron corregir, con el motivo
//   resumen  → por asesor: total vendido, meta semanal, % de cumplimiento
//   bajos    → asesores por debajo del 80 % (para los correos)
//   log      → conteo de cada corrección, para el README y la sustentación

const UMBRAL = 0.8;

// ---------- utilidades ----------
const norm = (v) =>
  String(v ?? '')
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '') // quita tildes
    .replace(/&/g, ' y ')
    .replace(/\s+/g, ' ')
    .trim()
    .toLowerCase();

const vacia = (row) => row.every((c) => String(c ?? '').trim() === '');
const pad = (n) => String(n).padStart(2, '0');
const iso = (y, m, d) => `${y}-${pad(m)}-${pad(d)}`;
const MESES = { ene: 1, feb: 2, mar: 3, abr: 4, may: 5, jun: 6, jul: 7, ago: 8, sep: 9, set: 9, oct: 10, nov: 11, dic: 12 };

/** Acepta serial de Excel, dd/mm/aaaa, aaaa/mm/dd, dd-mmm-aaaa. Devuelve 'AAAA-MM-DD' o null. */
function parseFecha(v) {
  if (typeof v === 'number' && v > 20000 && v < 80000) {
    const ms = Date.UTC(1899, 11, 30) + Math.round(v) * 86400000; // época de Excel
    const d = new Date(ms);
    return iso(d.getUTCFullYear(), d.getUTCMonth() + 1, d.getUTCDate());
  }
  const s = String(v ?? '').trim().toLowerCase();
  let m;
  if ((m = s.match(/^(\d{1,2})[\/\-.](\d{1,2})[\/\-.](\d{4})$/))) return valida(+m[3], +m[2], +m[1]);
  if ((m = s.match(/^(\d{4})[\/\-.](\d{1,2})[\/\-.](\d{1,2})$/))) return valida(+m[1], +m[2], +m[3]);
  if ((m = s.match(/^(\d{1,2})[\s\-\/]([a-z]{3})[a-z]*\.?[\s\-\/](\d{4})$/)) && MESES[m[2]]) return valida(+m[3], MESES[m[2]], +m[1]);
  return null;
}
function valida(y, mo, d) {
  const dt = new Date(Date.UTC(y, mo - 1, d));
  return dt.getUTCFullYear() === y && dt.getUTCMonth() === mo - 1 && dt.getUTCDate() === d ? iso(y, mo, d) : null;
}

/** "$ 386.700", "253.600 pesos", 386700 → número. Los puntos son separadores de miles (formato colombiano). */
function parseValor(v) {
  if (typeof v === 'number') return v;
  const s = String(v ?? '').trim();
  if (!s) return null;
  const negativo = /^-|\(.*\)/.test(s);
  const digitos = s.replace(/,\d{1,2}$/, '').replace(/[^\d]/g, '');
  if (!digitos) return null;
  return (negativo ? -1 : 1) * Number(digitos);
}

// ---------- 1. agrupar filas por archivo ----------
const porArchivo = {};
for (const { json } of $input.all()) {
  if (!Array.isArray(json.row)) continue;
  const k = `${json.tipo}::${json.archivo}`;
  (porArchivo[k] ??= { tipo: json.tipo, archivo: json.archivo, filas: [] }).filas.push({ n: json.fila, row: json.row });
}
const grupos = Object.values(porArchivo);
const deTipo = (t) => grupos.filter((g) => g.tipo === t);

/** Encuentra la fila de encabezados (la primera que contiene todas las palabras clave) y devuelve índices por columna. */
function encabezados(filas, columnas) {
  for (let i = 0; i < Math.min(filas.length, 15); i++) {
    const celdas = filas[i].row.map(norm);
    const idx = {};
    for (const [campo, patron] of Object.entries(columnas)) idx[campo] = celdas.findIndex((c) => patron.test(c));
    const requeridas = Object.entries(columnas).filter(([c]) => !c.startsWith('_')).map(([c]) => c);
    if (requeridas.every((c) => idx[c] >= 0)) return { fila: i, idx };
  }
  return null;
}

// ---------- 2. maestros ----------
const catalogo = []; // { nombre, linea, clave }
for (const g of deTipo('catalogo')) {
  const h = encabezados(g.filas, { nombre: /^producto/, linea: /linea/ });
  if (!h) throw new Error(`No encontré los encabezados en ${g.archivo}`);
  for (const { row } of g.filas.slice(h.fila + 1)) {
    if (vacia(row)) continue;
    catalogo.push({ nombre: String(row[h.idx.nombre]).trim(), linea: String(row[h.idx.linea]).trim(), clave: norm(row[h.idx.nombre]) });
  }
}

const coordinadores = {}; // nombre normalizado → correo
for (const g of deTipo('coordinadores')) {
  const h = encabezados(g.filas, { nombre: /coordinador/, correo: /correo/ });
  if (!h) continue;
  for (const { row } of g.filas.slice(h.fila + 1)) if (!vacia(row)) coordinadores[norm(row[h.idx.nombre])] = String(row[h.idx.correo]).trim();
}

const asesores = []; // del maestro
for (const g of deTipo('maestro')) {
  const h = encabezados(g.filas, { nombre: /asesor/, zona: /zona/, pdv: /punto/, correo: /correo/, meta: /meta/, coordinador: /coordinador/ });
  if (!h) throw new Error(`No encontré los encabezados en ${g.archivo}`);
  for (const { row } of g.filas.slice(h.fila + 1)) {
    if (vacia(row)) continue;
    const coordinador = String(row[h.idx.coordinador]).trim();
    asesores.push({
      asesor: String(row[h.idx.nombre]).trim(),
      clave: norm(row[h.idx.nombre]),
      zona: String(row[h.idx.zona]).trim(),
      punto_venta: String(row[h.idx.pdv]).trim(),
      correo: String(row[h.idx.correo]).trim(),
      meta: parseValor(row[h.idx.meta]),
      coordinador,
      correo_coordinador: coordinadores[norm(coordinador)] ?? '',
    });
  }
}
const asesorPorClave = Object.fromEntries(asesores.map((a) => [a.clave, a]));

// Productos: primero el nombre oficial exacto; si no, reglas por palabra clave (variantes vistas en los archivos).
const REGLAS_PRODUCTO = [
  [/^chance/, 'chance'],
  [/^loteria/, 'loteria'],
  [/^baloto/, 'baloto'],
  [/^raspa/, 'raspa y listo'],
  [/^giro/, 'giros'],
  [/^recarga/, 'recargas y paquetes'],
  [/^(pago|recaudo).*servicio/, 'pago de servicios publicos'],
  [/^soat/, 'soat'],
];
function productoOficial(valor) {
  const k = norm(valor);
  const exacto = catalogo.find((p) => p.clave === k);
  if (exacto) return exacto;
  for (const [patron, clave] of REGLAS_PRODUCTO) if (patron.test(k)) return catalogo.find((p) => p.clave === clave) ?? null;
  return null;
}

const ZONAS = [...new Set(asesores.map((a) => a.zona))];
const zonaDeArchivo = (archivo) => ZONAS.find((z) => norm(archivo).replace(/[_\s]/g, '').includes(norm(z).replace(/\s/g, ''))) ?? '';

// ---------- 3. ventas ----------
// La semana NO está fija: se deduce de las fechas de los archivos (la semana ISO con más registros),
// así el mismo flujo sirve el próximo lunes sin tocar nada.
function semanaISO(fechaIso) {
  const d = new Date(`${fechaIso}T00:00:00Z`);
  const lunes = new Date(d); lunes.setUTCDate(d.getUTCDate() - ((d.getUTCDay() + 6) % 7));
  const jueves = new Date(lunes); jueves.setUTCDate(lunes.getUTCDate() + 3);
  const inicioAnio = new Date(Date.UTC(jueves.getUTCFullYear(), 0, 1));
  const numero = Math.floor((jueves - inicioAnio) / 86400000 / 7) + 1;
  const domingo = new Date(lunes); domingo.setUTCDate(lunes.getUTCDate() + 6);
  const txt = (x) => x.toISOString().slice(0, 10);
  return { numero, desde: txt(lunes), hasta: txt(domingo) };
}
const encabezadosVentas = (g) => encabezados(g.filas, {
  fecha: /fecha/,
  asesor: /asesor|vendedor/,
  pdv: /punto|pdv/,
  producto: /producto|linea/,
  valor: /^(valor|vlr)/, // ojo: "fecha_venta" también contiene "venta"
  _obs: /observ/,
});
const votos = {};
for (const g of deTipo('ventas')) {
  const h = encabezadosVentas(g);
  if (!h) throw new Error(`No encontré los encabezados de ventas en ${g.archivo}`);
  for (const { row } of g.filas.slice(h.fila + 1)) {
    const f = parseFecha(row[h.idx.fecha]);
    if (f) { const k = semanaISO(f).desde; votos[k] = (votos[k] ?? 0) + 1; }
  }
}
const lunesSemana = Object.entries(votos).sort((a, b) => b[1] - a[1])[0]?.[0];
if (!lunesSemana) throw new Error('No encontré ninguna fecha válida en los archivos de ventas');
const SEMANA = semanaISO(lunesSemana);

const ventas = [];
const errores = [];
const log = { filas_leidas: 0, filas_vacias: 0, filas_total: 0, duplicados: 0, fechas_unificadas: 0, nombres_corregidos: 0, productos_corregidos: 0, valores_texto: 0, anulaciones: 0 };
const vistos = new Map();

for (const g of deTipo('ventas')) {
  const h = encabezadosVentas(g);
  const zonaArchivo = zonaDeArchivo(g.archivo);

  for (const { n, row } of g.filas.slice(h.fila + 1)) {
    if (vacia(row)) { log.filas_vacias++; continue; }
    if (row.some((c) => /^total(es)?$/.test(norm(c)))) { log.filas_total++; continue; }
    log.filas_leidas++;

    const original = {
      fecha: row[h.idx.fecha], asesor: row[h.idx.asesor], punto_venta: row[h.idx.pdv],
      producto: row[h.idx.producto], valor: row[h.idx.valor], observaciones: h.idx._obs >= 0 ? row[h.idx._obs] : '',
    };
    const motivos = [];

    const fecha = parseFecha(original.fecha);
    if (!fecha) motivos.push('Fecha vacía o en un formato desconocido');
    else if (fecha < SEMANA.desde || fecha > SEMANA.hasta) motivos.push(`Fecha ${fecha} fuera de la semana ${SEMANA.numero}`);
    else if (String(original.fecha) !== fecha) log.fechas_unificadas++;

    const asesor = asesorPorClave[norm(original.asesor)];
    if (!asesor) motivos.push(`Asesor "${String(original.asesor).trim()}" no existe en el maestro`);
    else if (String(original.asesor) !== asesor.asesor) log.nombres_corregidos++;

    const producto = productoOficial(original.producto);
    if (!producto) motivos.push(`Producto "${String(original.producto).trim()}" no está en el catálogo`);
    else if (String(original.producto) !== producto.nombre) log.productos_corregidos++;

    const valor = parseValor(original.valor);
    const obs = norm(original.observaciones);
    if (valor === null) motivos.push(`Valor vacío${obs ? ` (${String(original.observaciones).trim()})` : ''}`);
    else if (valor < 0 && !obs.includes('anul')) motivos.push('Valor negativo sin justificación');
    else if (valor === 0) motivos.push('Valor en cero');
    if (typeof original.valor === 'string' && valor !== null) log.valores_texto++;

    if (asesor && zonaArchivo && asesor.zona !== zonaArchivo) motivos.push(`El asesor pertenece a ${asesor.zona}, no a ${zonaArchivo}`);

    if (motivos.length) {
      errores.push({ zona: zonaArchivo, archivo: g.archivo, fila: n, ...original, motivo: motivos.join('; ') });
      continue;
    }

    const venta = {
      fecha, zona: asesor.zona, asesor: asesor.asesor, punto_venta: asesor.punto_venta,
      producto: producto.nombre, linea: producto.linea, valor,
    };
    const clave = [venta.fecha, venta.asesor, venta.producto, venta.valor].join('|');
    if (vistos.has(clave)) {
      log.duplicados++;
      errores.push({ zona: zonaArchivo, archivo: g.archivo, fila: n, ...original, motivo: `Duplicado de la fila ${vistos.get(clave)} (se conservó la primera)` });
      continue;
    }
    vistos.set(clave, n);
    if (valor < 0) log.anulaciones++;
    ventas.push(venta);
  }
}

ventas.sort((a, b) => a.fecha.localeCompare(b.fecha) || a.zona.localeCompare(b.zona) || a.asesor.localeCompare(b.asesor));

// ---------- 4. resumen y cumplimiento ----------
const resumen = asesores.map((a) => {
  const suyas = ventas.filter((v) => v.asesor === a.asesor);
  const total = suyas.reduce((s, v) => s + v.valor, 0);
  const porProducto = {};
  for (const v of suyas) porProducto[v.producto] = (porProducto[v.producto] ?? 0) + v.valor;
  const ranking = Object.entries(porProducto).sort((x, y) => y[1] - x[1]);
  const cumplimiento = a.meta ? total / a.meta : 0;
  return {
    zona: a.zona,
    asesor: a.asesor,
    punto_venta: a.punto_venta,
    coordinador: a.coordinador,
    total_vendido: total,
    meta_semanal: a.meta,
    cumplimiento: Math.round(cumplimiento * 10000) / 10000,
    estado: cumplimiento >= UMBRAL ? 'Cumple' : 'Por debajo del 80 %',
    // datos de apoyo para el correo
    correo: a.correo,
    correo_coordinador: a.correo_coordinador,
    num_ventas: suyas.length,
    dias_con_ventas: new Set(suyas.map((v) => v.fecha)).size,
    producto_fuerte: ranking[0]?.[0] ?? '',
    faltante_80: Math.max(0, Math.round(a.meta * UMBRAL - total)),
  };
});
resumen.sort((a, b) => a.zona.localeCompare(b.zona) || a.cumplimiento - b.cumplimiento);

const bajos = resumen.filter((r) => r.cumplimiento < UMBRAL);

return [{ json: { semana: SEMANA, umbral: UMBRAL, ventas, errores, resumen, bajos, log } }];
