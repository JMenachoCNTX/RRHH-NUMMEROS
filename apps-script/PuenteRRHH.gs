/* =====================================================================
   PUENTE RRHH NUMMEROS (Apps Script, cuenta info@contaxbolivia.com)
   - Guarda los documentos de cada trabajador (finiquitos, contratos…) en Google Drive:
     «RRHH NUMMEROS - Documentos / <Empresa> / <Trabajador>».
   - Envía por correo las boletas de pago y los certificados de trabajo (PDF adjunto),
     desde info@contaxbolivia.com.
   Seguridad: cada pedido trae el «token» de la sesión de Google del sistema RRHH. Aquí se comprueba con
   Firebase que es real y que el correo está autorizado (el dueño o la colección «autorizados» de Firestore).
   Sin claves secretas en este archivo (el repositorio es público).
   Publicar: Implementar → Nueva implementación → Aplicación web · Ejecutar como: Yo · Acceso: Cualquier usuario.
   ===================================================================== */
var PROYECTO = 'rrhh-nummeros';
var API_KEY = 'AIzaSyCenKm6kPTGNyJSgxQ0D4Uj0VpoxvHIUtA'; // clave pública de la web de Firebase (no es secreta)
var DUENO = 'info@contaxbolivia.com';
var RAIZ = 'RRHH NUMMEROS - Documentos';
var REMITENTE = 'CONTAX - Recursos Humanos';

function doGet() { return json({ ok: true, servicio: 'Puente RRHH NUMMEROS' }); }

function doPost(e) {
  try {
    var q = JSON.parse(e.postData.contents);
    var correo = verificar(q.token);
    var fn = ACCIONES[q.accion];
    if (!fn) throw new Error('Acción desconocida');
    return json(fn(q, correo));
  } catch (err) {
    return json({ ok: false, error: String(err && err.message || err) });
  }
}

function json(o) { return ContentService.createTextOutput(JSON.stringify(o)).setMimeType(ContentService.MimeType.JSON); }

/* ---------- ¿Quién pide? Token de Firebase → correo verificado y autorizado ---------- */
function verificar(token) {
  if (!token) throw new Error('Falta la sesión');
  var cache = CacheService.getScriptCache(), clave = 'tk' + Utilities.base64EncodeWebSafe(Utilities.computeDigest(Utilities.DigestAlgorithm.SHA_256, token)).slice(0, 40);
  var visto = cache.get(clave); if (visto) return visto;
  var r = UrlFetchApp.fetch('https://identitytoolkit.googleapis.com/v1/accounts:lookup?key=' + API_KEY, {
    method: 'post', contentType: 'application/json', payload: JSON.stringify({ idToken: token }), muteHttpExceptions: true
  });
  var d = JSON.parse(r.getContentText() || '{}');
  var u = d.users && d.users[0];
  if (!u || !u.email || !u.emailVerified) throw new Error('Sesión no válida: vuelve a entrar al sistema');
  var correo = String(u.email).toLowerCase();
  if (correo !== DUENO) {
    var f = UrlFetchApp.fetch('https://firestore.googleapis.com/v1/projects/' + PROYECTO + '/databases/(default)/documents/autorizados/' + encodeURIComponent(correo), {
      headers: { Authorization: 'Bearer ' + ScriptApp.getOAuthToken() }, muteHttpExceptions: true
    });
    if (f.getResponseCode() !== 200) throw new Error('Este correo no está autorizado en RRHH');
  }
  cache.put(clave, correo, 600);
  return correo;
}

/* ---------- Carpetas de Drive ---------- */
function carpeta(padre, nombre) {
  var it = padre.getFoldersByName(nombre);
  return it.hasNext() ? it.next() : padre.createFolder(nombre);
}
function raiz() {
  var it = DriveApp.getRootFolder().getFoldersByName(RAIZ);
  return it.hasNext() ? it.next() : DriveApp.getRootFolder().createFolder(RAIZ);
}
function limpio(s) { return String(s || '').replace(/[\\/:*?"<>|]+/g, ' ').replace(/\s+/g, ' ').trim().slice(0, 120) || 'Sin nombre'; }
function dentroDeRaiz(archivo) {
  var idRaiz = raiz().getId(), cola = [], it = archivo.getParents();
  while (it.hasNext()) cola.push(it.next());
  for (var n = 0; n < 6 && cola.length; n++) {
    var sig = [];
    for (var i = 0; i < cola.length; i++) {
      if (cola[i].getId() === idRaiz) return true;
      var p = cola[i].getParents(); while (p.hasNext()) sig.push(p.next());
    }
    cola = sig;
  }
  return false;
}

var ACCIONES = {
  /* Prueba de conexión */
  hola: function (q, correo) { return { ok: true, correo: correo }; },

  /* Subir un archivo: {empresa, persona, nombre, mime, datos (base64)} */
  subir: function (q, correo) {
    if (!q.datos) throw new Error('Archivo vacío');
    var dir = carpeta(carpeta(raiz(), limpio(q.empresa)), limpio(q.persona));
    var blob = Utilities.newBlob(Utilities.base64Decode(q.datos), q.mime || 'application/octet-stream', limpio(q.nombre));
    var a = dir.createFile(blob);
    a.setDescription('Subido desde RRHH NUMMEROS por ' + correo + ' el ' + Utilities.formatDate(new Date(), 'America/La_Paz', 'dd/MM/yyyy HH:mm'));
    return { ok: true, id: a.getId(), url: a.getUrl(), nombre: a.getName(), tam: a.getSize(), carpeta: dir.getUrl() };
  },

  /* Mandar a la papelera de Drive (se puede recuperar 30 días): {id} */
  borrar: function (q) {
    var a = DriveApp.getFileById(q.id);
    if (!dentroDeRaiz(a)) throw new Error('Ese archivo no es de RRHH NUMMEROS');
    a.setTrashed(true);
    return { ok: true };
  },

  /* Enviar correo con adjuntos: {para, asunto, html, texto, adjuntos:[{nombre, mime, datos}]} */
  correo: function (q, correo) {
    var para = String(q.para || '').trim();
    if (!/^[^\s@,;]+@[^\s@,;]+\.[^\s@,;]+$/.test(para)) throw new Error('Correo del destinatario no válido');
    var adj = (q.adjuntos || []).map(function (x) { return Utilities.newBlob(Utilities.base64Decode(x.datos), x.mime || 'application/pdf', limpio(x.nombre)); });
    MailApp.sendEmail({
      to: para, subject: String(q.asunto || 'Documento').slice(0, 200), body: q.texto || '', htmlBody: q.html || '',
      attachments: adj, name: REMITENTE, replyTo: DUENO
    });
    return { ok: true, enviadoA: para, quedan: MailApp.getRemainingDailyQuota() };
  }
};

/* Ejecutar UNA vez desde el editor para dar los permisos (Drive, correo, Firestore). */
function autorizar() {
  raiz();
  Logger.log('Correos que quedan hoy: ' + MailApp.getRemainingDailyQuota());
  UrlFetchApp.fetch('https://firestore.googleapis.com/v1/projects/' + PROYECTO + '/databases/(default)/documents/autorizados?pageSize=1', {
    headers: { Authorization: 'Bearer ' + ScriptApp.getOAuthToken() }, muteHttpExceptions: true
  });
  Logger.log('Listo: permisos dados.');
}
