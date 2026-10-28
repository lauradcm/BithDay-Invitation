/**
 * Recibe las confirmaciones de la invitación y las agrega como filas
 * en la hoja "Respuestas". Solo agrega filas: no devuelve, edita ni borra datos.
 * Cada número de teléfono puede confirmar una sola vez.
 *
 * @OnlyCurrentDoc  (limita el permiso a esta hoja de cálculo)
 */

const SHEET_NAME = 'Respuestas';
const TIMEZONE = 'America/Lima';
// 3 de noviembre de 2026, 23:59 hora de Lima (UTC-5)
const DEADLINE = new Date('2026-11-03T23:59:59-05:00');
// Cambia cuando cambia este código; doGet() la muestra para saber qué versión está publicada.
const VERSION = 'acompanante-v3';
// 'Acompañante' va al final para no desordenar las filas que ya existen.
const HEADERS = ['Fecha y hora', 'Nombre', 'Apellido', 'Teléfono', 'Asistencia', 'Mensaje', 'Acompañante'];
const PHONE_COL = 4;

function doPost(e) {
  try {
    if (new Date() > DEADLINE) return json_({ ok: false, error: 'closed' });

    const data = JSON.parse((e && e.postData && e.postData.contents) || '{}');

    // Campo trampa: si un bot lo llenó, respondemos "ok" sin guardar nada.
    if (data.website) return json_({ ok: true });

    const nombre = clean_(data.nombre, 60);
    const apellido = clean_(data.apellido, 60);
    const telefono = normalizePhone_(data.telefono);
    const asistencia = data.asistencia === 'si' ? 'Sí' : data.asistencia === 'no' ? 'No' : '';
    const mensaje = clean_(data.mensaje, 500);
    // Solo se guarda si la persona asistirá.
    const acompanante = asistencia === 'Sí' ? clean_(data.acompanante, 120) : '';

    if (!nombre || !apellido || !telefono || !asistencia) return json_({ ok: false, error: 'invalid' });

    // El lock hace que la revisión de duplicados y el guardado ocurran juntos,
    // así dos envíos simultáneos del mismo teléfono no entran ambos.
    const lock = LockService.getScriptLock();
    lock.waitLock(10000);
    try {
      const sheet = getSheet_();
      if (phoneExists_(sheet, telefono)) return json_({ ok: false, error: 'duplicate' });
      sheet.appendRow([
        Utilities.formatDate(new Date(), TIMEZONE, 'yyyy-MM-dd HH:mm:ss'),
        nombre,
        apellido,
        "'" + telefono, // el apóstrofo lo guarda como texto
        asistencia,
        mensaje,
        acompanante
      ]);
    } finally {
      lock.releaseLock();
    }

    return json_({ ok: true });
  } catch (err) {
    console.error(err);
    return json_({ ok: false, error: 'server' });
  }
}

// Permite comprobar en el navegador que la aplicación web está publicada.
function doGet() {
  return json_({ ok: true, estado: 'activo', version: VERSION });
}

// Ejecuta esta función una vez desde el editor para autorizar el script
// y comprobar que se agrega una fila de prueba (luego puedes borrarla).
function probar() {
  const res = doPost({
    postData: {
      contents: JSON.stringify({
        nombre: 'Prueba', apellido: 'Invitación', telefono: '900 000 000',
        asistencia: 'si', mensaje: 'Fila de prueba', acompanante: 'Acompañante de Prueba'
      })
    }
  });
  console.log(res.getContent());
}

function getSheet_() {
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  const sheet = ss.getSheetByName(SHEET_NAME) || ss.insertSheet(SHEET_NAME);
  const header = sheet.getRange(1, 1, 1, HEADERS.length);
  if (header.getValues()[0].join('|') !== HEADERS.join('|') || sheet.getLastColumn() > HEADERS.length) {
    sheet.getRange(1, 1, 1, sheet.getMaxColumns()).clearContent();
    header.setValues([HEADERS]).setFontWeight('bold');
    sheet.setFrozenRows(1);
  }
  return sheet;
}

function phoneExists_(sheet, telefono) {
  const last = sheet.getLastRow();
  if (last < 2) return false;
  return sheet.getRange(2, PHONE_COL, last - 1, 1).getValues()
    .some((row) => normalizePhone_(row[0]) === telefono);
}

// Celular peruano (9 dígitos que empiezan con 9, con o sin +51) o número
// internacional que empieza con "+". Devuelve "" si no es válido.
// Misma regla que normalizePhone() en index.html.
function normalizePhone_(raw) {
  const s = String(raw == null ? '' : raw).trim();
  if (!/^\+?[\d\s().-]+$/.test(s)) return '';
  const d = s.replace(/\D/g, '');
  if (/^9\d{8}$/.test(d)) return '+51' + d;
  if (/^519\d{8}$/.test(d)) return '+' + d;
  if (s.charAt(0) === '+' && d.length >= 8 && d.length <= 15) return '+' + d;
  return '';
}

// Limpia el texto y evita que se interprete como fórmula en la hoja.
function clean_(value, max) {
  let s = String(value == null ? '' : value).replace(/\r\n?/g, '\n').replace(/[ \t]+/g, ' ').trim().slice(0, max);
  if (/^[=+\-@]/.test(s)) s = "'" + s;
  return s;
}

function json_(obj) {
  return ContentService.createTextOutput(JSON.stringify(obj)).setMimeType(ContentService.MimeType.JSON);
}
