/* NUMMEROS RRHH — conexión con la nube (Firebase, proyecto rrhh-nummeros)
   - Ingreso con el USUARIO DEL PANEL (desde la versión 31): correo y contraseña del Panel (crm-contax). El puente del Panel
     (acción rrhh_sesion de NUMMEROS_CRM/PASARELA.gs) revisa el permiso users/{uid}.sistemas.rrhh y crea la «cuenta espejo» en
     rrhh-nummeros con el permiso { nm: true, rol: 'admin' | 'lectura' }. «lectura» = auditoría: ve y descarga, no guarda nada.
   - Ingreso con cuenta de Google (el anterior): sigue funcionando para los correos de «autorizados» mientras dure la transición.
   - Cada empresa, trabajador y planilla es un documento en Firestore. La configuración va en ajustes/general.
   - Cada documento guarda los datos como texto JSON en el campo «d» (así no hay problemas de formato).
   - Los cambios de otras personas llegan solos (en vivo).
   Los datos de esta configuración NO son secretos: la seguridad la dan las reglas de Firestore. */
(function (global) {
  'use strict';

  var CONFIG = {
    apiKey: 'AIzaSyCenKm6kPTGNyJSgxQ0D4Uj0VpoxvHIUtA',
    authDomain: 'rrhh-nummeros.firebaseapp.com',
    projectId: 'rrhh-nummeros',
    storageBucket: 'rrhh-nummeros.firebasestorage.app',
    messagingSenderId: '509764478026',
    appId: '1:509764478026:web:cd934702c1e3173254f2b3'
  };
  var PANEL = {   // Panel de CONTAX (crm-contax): solo para iniciar sesión con sus usuarios. Datos públicos por diseño.
    apiKey: 'AIzaSyBPUgVMi3IQCow6pJiQwaC-WsH_mMf_arI', authDomain: 'crm-contax.firebaseapp.com', projectId: 'crm-contax',
    storageBucket: 'crm-contax.firebasestorage.app', messagingSenderId: '954647268749', appId: '1:954647268749:web:247ec1c576ddd2a50181c4'
  };
  var PUENTE_PANEL = 'https://script.google.com/macros/s/AKfycbz5vQn78Hmcw_NwIIg0c33WEsmrXrYRgARwlmrJqOjM_h-yz-whXbAeoaqWCdI_3TqK2A/exec';
  var DUENO = 'info@contaxbolivia.com';           // administrador principal (igual que en firestore.rules)
  var COLECCIONES = ['empresas', 'empleados', 'planillas', 'ajustes', 'aguinaldos']; // aguinaldos: cálculos cerrados (versión 40)
  var LIMITE = 900 * 1024;                          // Firestore admite hasta 1 MB por documento

  var db = null, auth = null, usuario = null, esAdmin = false;
  var panelAuth = null, rolPanel = '';   // rolPanel: 'admin' | 'lectura' si entró con el usuario del Panel; '' si entró con Google
  var alCambioRef = null;
  var ultimo = {};        // 'coleccion/id' -> texto JSON tal como está en la nube
  var datos = {};         // coleccion -> lista de objetos recibidos
  var cortes = [];        // para dejar de escuchar al salir
  var pendientes = 0;     // escrituras en curso

  function $(s) { return document.querySelector(s); }
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }

  /* ---------- Indicador «Guardado en la nube» en la barra ---------- */
  function estadoNube(tipo, texto) {
    var el = $('#estadoNube'); if (!el) return;
    el.className = 'estado-nube ' + tipo;
    el.title = texto;
    el.querySelector('span').textContent = texto;
  }
  function actualizarIndicador() {
    if (!navigator.onLine) estadoNube('sin-red', 'Sin internet: se guardará al volver la conexión');
    else if (pendientes > 0) estadoNube('guardando', 'Guardando…');
    else estadoNube('ok', 'Guardado en la nube');
  }
  global.addEventListener('online', actualizarIndicador);
  global.addEventListener('offline', actualizarIndicador);
  global.addEventListener('beforeunload', function (ev) {
    if (pendientes > 0) { ev.preventDefault(); ev.returnValue = 'Todavía se están guardando cambios.'; }
  });

  /* ---------- Pantalla de ingreso ---------- */
  function pantallaAcceso(html) {
    var el = $('#acceso');
    if (!el) { el = document.createElement('div'); el.id = 'acceso'; el.className = 'acceso'; document.body.appendChild(el); }
    el.innerHTML = '<div class="acceso-marca"><img src="assets/logos/nummeros-logotipo-horizontal-blanco.svg" alt="NUMMEROS"><span>Sistema RRHH</span></div>' +
      '<div class="acceso-flota">' + html + '<small class="version-app" data-version></small></div>';
    el.hidden = false;
    document.body.classList.add('sin-sesion');
    if (global.VersionApp) VersionApp.pintar();
    return el;
  }
  function quitarAcceso() {
    var el = $('#acceso'); if (el) el.hidden = true;
    document.body.classList.remove('sin-sesion');
  }
  var G_ICONO = '<svg viewBox="0 0 48 48" width="20" height="20" aria-hidden="true"><path fill="#FFC107" d="M43.6 20.5H42V20H24v8h11.3C33.7 32.7 29.2 36 24 36c-6.6 0-12-5.4-12-12s5.4-12 12-12c3.1 0 5.8 1.2 7.9 3.1l5.7-5.7C34 6.1 29.3 4 24 4 12.9 4 4 12.9 4 24s8.9 20 20 20 20-8.9 20-20c0-1.3-.1-2.4-.4-3.5z"/><path fill="#FF3D00" d="M6.3 14.7l6.6 4.8C14.7 15.1 19 12 24 12c3.1 0 5.8 1.2 7.9 3.1l5.7-5.7C34 6.1 29.3 4 24 4 16.3 4 9.7 8.3 6.3 14.7z"/><path fill="#4CAF50" d="M24 44c5.2 0 9.9-2 13.4-5.2l-6.2-5.2C29.2 35.1 26.7 36 24 36c-5.2 0-9.6-3.3-11.3-7.9l-6.5 5C9.5 39.6 16.2 44 24 44z"/><path fill="#1976D2" d="M43.6 20.5H42V20H24v8h11.3c-.8 2.2-2.2 4.2-4.1 5.6l6.2 5.2C37 39.2 44 34 44 24c0-1.3-.1-2.4-.4-3.5z"/></svg>';

  var OJO = '<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M2 12s3.6-7 10-7 10 7 10 7-3.6 7-10 7S2 12 2 12z"/><circle cx="12" cy="12" r="3"/></svg>';
  var OJO_NO = '<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M3 3l18 18M10.6 5.1A10.5 10.5 0 0 1 12 5c6.4 0 10 7 10 7a17 17 0 0 1-3.2 4.1M6.6 6.6C3.9 8.3 2 12 2 12s3.6 7 10 7a9.7 9.7 0 0 0 5.4-1.6M9.9 9.9a3 3 0 0 0 4.2 4.2"/></svg>';
  function mostrarIngreso(error) {
    var el = pantallaAcceso((error ? '<div class="alerta error"><span>' + esc(error) + '</span></div>' : '') +
      '<form id="fPanel" class="acceso-form" onsubmit="return false">' +
      '<input type="email" id="panCorreo" autocomplete="username" placeholder="Correo del Panel" aria-label="Correo del Panel" required>' +
      '<div class="clave-caja"><input type="password" id="panClave" autocomplete="current-password" placeholder="Contraseña" aria-label="Contraseña" required>' +
      '<button type="button" class="ver-clave" id="verClave" aria-label="Mostrar contraseña" title="Mostrar contraseña">' + OJO + '</button></div>' +
      '<button class="btn btn-primario" id="btnPanel" type="submit">Entrar</button><div id="panAvance" class="suave peq"></div></form>' +
      '<details class="acceso-google"><summary>Entrar con Google (acceso anterior)</summary>' +
      '<button class="btn btn-google" id="btnGoogle">' + G_ICONO + 'Entrar con Google</button></details>');
    el.querySelector('#btnGoogle').onclick = entrar;
    el.querySelector('#verClave').onclick = function () {
      var c = el.querySelector('#panClave'), ver = c.type === 'password';
      c.type = ver ? 'text' : 'password';
      this.innerHTML = ver ? OJO_NO : OJO;
      this.setAttribute('aria-label', ver ? 'Ocultar contraseña' : 'Mostrar contraseña'); this.title = this.getAttribute('aria-label');
      c.focus();
    };
    el.querySelector('#fPanel').onsubmit = function () {
      var c = el.querySelector('#panCorreo').value.trim(), k = el.querySelector('#panClave').value, b = el.querySelector('#btnPanel'), av = el.querySelector('#panAvance');
      if (!c || !k) return false;
      b.disabled = true; av.textContent = 'Revisando tu usuario…';
      entrarPanel(c, k, function (t) { av.textContent = t; }).catch(function (e) { mostrarIngreso(e.message || String(e)); });
      return false;
    };
  }

  /* ---------- Ingreso con el usuario del Panel ---------- */
  function puentePanel(accion, extra) {
    var u = panelAuth && panelAuth.currentUser;
    if (!u) return Promise.reject(new Error('Vuelve a entrar con tu usuario del Panel.'));
    return u.getIdToken().then(function (t) {
      return fetch(PUENTE_PANEL, { method: 'POST', headers: { 'Content-Type': 'text/plain;charset=utf-8' }, body: JSON.stringify(Object.assign({ action: accion, idToken: t }, extra || {})) });
    }).then(function (r) { return r.json(); }).then(function (r) {
      if (!r || !r.ok) throw new Error((r && r.error) || 'El Panel no respondió.');
      return r;
    });
  }
  function errorPanel(e) {
    var c = e && e.code || '';
    if (/wrong-password|invalid-credential|user-not-found|invalid-login/.test(c)) return new Error('Correo o contraseña incorrectos (son los del Panel).');
    if (/too-many-requests/.test(c)) return new Error('Demasiados intentos. Espera unos minutos.');
    if (/network/.test(c)) return new Error('Sin conexión a internet.');
    return e instanceof Error ? e : new Error(String(e));
  }
  function entrarPanel(correo, clave, avance) {
    return panelAuth.signInWithEmailAndPassword(correo, clave).catch(function (e) { throw errorPanel(e); }).then(function () {
      avance('Verificando tu permiso en el Panel…');
      return puentePanel('rrhh_sesion', { reponer: false });
    }).then(function (r) {
      avance('Abriendo RRHH…');
      return auth.signInWithEmailAndPassword(r.correo, r.llave).catch(function () {
        return puentePanel('rrhh_sesion', { reponer: true }).then(function (x) { return auth.signInWithEmailAndPassword(x.correo, x.llave); });
      });
    }).catch(function (e) {
      return panelAuth.signOut().catch(function () { }).then(function () { throw errorPanel(e); });
    });
  }

  function entrar() {
    var prov = new firebase.auth.GoogleAuthProvider();
    prov.setCustomParameters({ prompt: 'select_account' });
    auth.signInWithPopup(prov).catch(function (err) {
      if (err && (err.code === 'auth/popup-blocked' || err.code === 'auth/operation-not-supported-in-this-environment')) {
        return auth.signInWithRedirect(prov);
      }
      if (err && (err.code === 'auth/popup-closed-by-user' || err.code === 'auth/cancelled-popup-request')) return;
      mostrarIngreso('No se pudo entrar: ' + (err && err.message ? err.message : err));
    });
  }

  function mostrarNoAutorizado(correo) {
    var el = pantallaAcceso('<h2>Sin permiso</h2><div class="alerta error"><span>La cuenta <b>' + esc(correo) + '</b> todavía no está autorizada para usar el sistema.</span></div>' +
      '<p class="suave">Pide al administrador que la agregue en <b>Configuración → Personas con acceso</b>.</p>' +
      '<button class="btn" id="btnOtra">Entrar con otra cuenta</button>');
    el.querySelector('#btnOtra').onclick = function () { auth.signOut(); };
  }

  /* ---------- Escuchar los datos de la nube ---------- */
  function escuchar(alListo, alCambioAjeno) {
    var recibidas = {}, listo = false;
    COLECCIONES.forEach(function (col) {
      var corte = db.collection(col).onSnapshot(function (snap) {
        var ajeno = false, lista = [], vistos = {};
        snap.forEach(function (doc) {
          var clave = col + '/' + doc.id, txt = (doc.data() || {}).d;
          if (typeof txt !== 'string') return;
          vistos[clave] = true;
          if (ultimo[clave] !== txt) { ajeno = true; ultimo[clave] = txt; }
          try { var obj = JSON.parse(txt); lista.push(obj); } catch (e) { console.warn('Documento dañado', clave); }
        });
        Object.keys(ultimo).forEach(function (k) {
          if (k.indexOf(col + '/') === 0 && !vistos[k]) { delete ultimo[k]; ajeno = true; }
        });
        datos[col] = lista;
        recibidas[col] = true;
        if (!listo && COLECCIONES.every(function (c) { return recibidas[c]; })) {
          listo = true; quitarAcceso(); actualizarIndicador(); alListo(datos);
        } else if (listo && ajeno) {
          alCambioAjeno(col, lista);
        }
      }, function (err) {
        console.error(err);
        /* Los aguinaldos cerrados son opcionales: si no se pueden leer, el resto del sistema sigue funcionando */
        if (col === 'aguinaldos') {
          datos[col] = []; recibidas[col] = true;
          if (!listo && COLECCIONES.every(function (c) { return recibidas[c]; })) { listo = true; quitarAcceso(); actualizarIndicador(); alListo(datos); }
          return;
        }
        if (err && err.code === 'permission-denied') { detener(); mostrarNoAutorizado(usuario && usuario.email); }
        else estadoNube('error', 'Error de conexión con la nube');
      });
      cortes.push(corte);
    });
  }
  function detener() { cortes.forEach(function (f) { try { f(); } catch (e) { } }); cortes = []; ultimo = {}; datos = {}; }

  /* ---------- Guardar: solo se suben los documentos que cambiaron ---------- */
  function documentosDe(estado) {
    var m = {};
    (estado.empresas || []).forEach(function (x) { if (x && x.id) m['empresas/' + x.id] = x; });
    (estado.empleados || []).forEach(function (x) { if (x && x.id) m['empleados/' + x.id] = x; });
    (estado.planillas || []).forEach(function (x) { if (x && x.id) m['planillas/' + x.id] = x; });
    (estado.aguinaldos || []).forEach(function (x) { if (x && x.id) m['aguinaldos/' + x.id] = x; });
    m['ajustes/general'] = { config: estado.config };
    return m;
  }

  function guardar(estado) {
    if (!db || !usuario) return Promise.resolve(false);
    var deseado = documentosDe(estado), ops = [], grandes = [];
    Object.keys(deseado).forEach(function (k) {
      var txt = JSON.stringify(deseado[k]);
      if (ultimo[k] === txt) return;
      if (txt.length > LIMITE) { grandes.push(k); return; }
      ops.push({ k: k, txt: txt });
    });
    Object.keys(ultimo).forEach(function (k) { if (!(k in deseado)) ops.push({ k: k, borrar: true }); });
    if (ops.length && rolPanel === 'lectura') {
      U.aviso('Tu acceso es de solo lectura: ese cambio no se guardó.', 'error');
      if (alCambioRef) setTimeout(function () { COLECCIONES.forEach(function (c) { if (datos[c]) alCambioRef(c, datos[c]); }); }, 0);
      return Promise.resolve(false);
    }
    if (grandes.length) U.aviso('Un registro es demasiado grande para guardarse en la nube (¿un logo muy pesado?). Usa un logo más liviano.', 'error');
    if (!ops.length) return Promise.resolve(true);

    var lotes = [];
    for (var i = 0; i < ops.length; i += 400) lotes.push(ops.slice(i, i + 400));
    pendientes++; actualizarIndicador();
    var anteriores = {};
    var promesas = lotes.map(function (lote) {
      var b = db.batch();
      lote.forEach(function (op) {
        var p = op.k.split('/'), ref = db.collection(p[0]).doc(p[1]);
        anteriores[op.k] = ultimo[op.k];
        if (op.borrar) { b.delete(ref); delete ultimo[op.k]; }
        else {
          b.set(ref, { d: op.txt, en: firebase.firestore.FieldValue.serverTimestamp(), por: usuario.email });
          ultimo[op.k] = op.txt;
        }
      });
      return b.commit();
    });
    return Promise.all(promesas).then(function () {
      pendientes--; actualizarIndicador(); return true;
    }).catch(function (err) {
      pendientes--;
      console.error(err);
      /* Si falló, se olvida lo «último» para que el próximo guardado lo vuelva a intentar */
      Object.keys(anteriores).forEach(function (k) { if (anteriores[k] === undefined) delete ultimo[k]; else ultimo[k] = '__reintentar__'; });
      estadoNube('error', 'No se pudo guardar en la nube');
      U.aviso('No se pudo guardar en la nube: ' + (err.code === 'permission-denied' ? 'tu cuenta no tiene permiso.' : (err.message || err)), 'error');
      return false;
    });
  }

  /* ---------- Personas con acceso ---------- */
  function listarAutorizados() {
    return db.collection('autorizados').get().then(function (s) {
      var l = []; s.forEach(function (d) { l.push(Object.assign({ correo: d.id }, d.data())); });
      return l.sort(function (a, b) { return a.correo.localeCompare(b.correo); });
    });
  }
  function autorizar(correo, nombre, admin) {
    correo = String(correo || '').trim().toLowerCase();
    if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(correo)) return Promise.reject(new Error('Escribe un correo válido.'));
    return db.collection('autorizados').doc(correo).set({ nombre: nombre || '', admin: !!admin, agregadoPor: usuario.email, en: firebase.firestore.FieldValue.serverTimestamp() });
  }
  function quitarAutorizado(correo) { return db.collection('autorizados').doc(correo).delete(); }

  function revisarAdmin() {
    return usuario.getIdTokenResult().then(function (t) {
      var c = t.claims || {}, conClave = t.signInProvider === 'password';   // si la misma cuenta entra con Google, vale su acceso de Google
      if (!conClave) c = {};
      rolPanel = c.nm === true ? (c.rol || '') : '';
      document.body.classList.toggle('solo-lectura', rolPanel === 'lectura');
      if (c.nm === true) { esAdmin = false; if (!rolPanel) throw { code: 'permission-denied' }; return; }
      return revisarAdminGoogle();
    });
  }
  function revisarAdminGoogle() {
    var correo = (usuario.email || '').toLowerCase();
    if (correo === DUENO) { esAdmin = true; return Promise.resolve(); }
    return db.collection('autorizados').doc(correo).get().then(function (d) {
      esAdmin = !!(d.exists && d.data().admin);
    }).catch(function () { esAdmin = false; });
  }

  /* ---------- Arranque ---------- */
  function iniciar(alListo, alCambioAjeno) {
    if (!global.firebase) {
      pantallaAcceso('<div class="alerta error"><span>No se pudo conectar con la nube. Revisa tu internet y vuelve a cargar la página.</span></div>');
      return;
    }
    firebase.initializeApp(CONFIG);
    auth = firebase.auth();
    panelAuth = firebase.initializeApp(PANEL, 'panel').auth();
    alCambioRef = alCambioAjeno;
    db = firebase.firestore();
    pantallaAcceso('<p class="suave">Conectando…</p>');
    auth.getRedirectResult().catch(function (err) { mostrarIngreso('No se pudo entrar: ' + err.message); });
    auth.onAuthStateChanged(function (u) {
      detener();
      usuario = u;
      if (!u) { mostrarIngreso(); return; }
      pantallaAcceso('<p class="suave">Cargando datos de la nube…</p>');
      revisarAdmin().then(function () { escuchar(alListo, alCambioAjeno); }, function () {
        auth.signOut(); mostrarIngreso('Tu usuario no tiene acceso a RRHH. Pide al administrador que te lo dé en Panel → Usuarios (columna RRHH).');
      });
    });
  }

  global.N = {
    iniciar: iniciar,
    guardar: guardar,
    salir: function () { return Promise.all([auth.signOut(), panelAuth.signOut().catch(function () { })]).then(function () { location.hash = '#/inicio'; }); },
    puentePanel: puentePanel,
    rol: function () { return rolPanel; },                         // 'admin' | 'lectura' | '' (Google)
    soloLectura: function () { return rolPanel === 'lectura'; },
    conPanel: function () { return !!(panelAuth && panelAuth.currentUser); },
    usuario: function () { return usuario; },
    esAdmin: function () { return esAdmin; },
    hayPendientes: function () { return pendientes > 0; },
    listarAutorizados: listarAutorizados,
    autorizar: autorizar,
    quitarAutorizado: quitarAutorizado,
    DUENO: DUENO
  };
})(window);
