/* NUMMEROS RRHH — Documentos de cada trabajador (Google Drive) y envío de boletas / certificados (correo o «Compartir»).
   Usa Puente (js/puente.js). Los archivos quedan en el Drive de info@contaxbolivia.com; en Firestore solo se guarda la lista
   (empleado.documentos = [{id, nombre, tipo, url, tam, fecha, por}]). */
(function (global) {
  'use strict';
  var E = global.Envios = {};
  var esc = function (s) { return U.esc(s); };
  var quien = function () { var u = global.firebase && firebase.auth().currentUser; return u ? u.email : ''; };
  var correoValido = function (c) { return /^[^\s@,;]+@[^\s@,;]+\.[^\s@,;]+$/.test(String(c || '').trim()); };
  var tamTxt = function (b) { return b > 1048576 ? (b / 1048576).toFixed(1).replace('.', ',') + ' MB' : Math.max(1, Math.round(b / 1024)) + ' KB'; };
  var primerNombre = function (k) { var n = String(k.nombres || '').trim().split(/\s+/)[0] || ''; return n ? n.charAt(0).toUpperCase() + n.slice(1).toLowerCase() : ''; };
  var sinPuente = function () {
    if (Puente.listo()) return false;
    U.aviso('Falta conectar el puente con Google. Avísale a Claude para terminar la instalación.', 'error'); return true;
  };

  /* ================= Documentos del trabajador ================= */
  E.TIPOS = ['Finiquito', 'Contrato', 'Carnet de identidad', 'Memorándum', 'Certificado médico', 'Renuncia', 'Otro'];
  E.documentos = function (id) {
    var k = D.empleado(id); if (!k) return;
    var emp = D.empresa(k.empresaId) || D.empresaActiva();
    var lista = function () { return (D.empleado(id).documentos || []).slice().sort(function (a, b) { return String(b.fecha).localeCompare(String(a.fecha)); }); };
    var html = '<div id="docsLista"></div>' +
      '<div class="tarjeta" style="padding:14px;margin-top:12px"><b>Subir archivos</b><p class="suave peq" style="margin:4px 0 10px">PDF, fotos, Word o Excel (hasta 20 MB cada uno). Se guardan en el Google Drive de CONTAX, en una carpeta con el nombre de la persona.</p>' +
      '<div class="acciones"><label class="campo" style="flex-direction:row;align-items:center;gap:8px">Tipo <select id="docTipo" style="width:190px">' + E.TIPOS.map(function (t) { return '<option>' + t + '</option>'; }).join('') + '</select></label>' +
      '<label class="btn btn-primario" style="cursor:pointer">' + 'Elegir archivos…<input type="file" id="docArch" multiple hidden></label></div><div id="docEstado" class="suave peq" style="margin-top:8px"></div></div>';
    var md = U.modal('Documentos · ' + U.nombreCompleto(k), html, [{ texto: 'Cerrar', clase: 'btn btn-primario' }], { ancho: true });
    var pintar = function () {
      var l = lista(), caja = U.$('#docsLista', md.el);
      caja.innerHTML = l.length ? '<div class="tabla-caja"><table class="tabla" data-sin-total><thead><tr><th>Documento</th><th>Tipo</th><th>Fecha</th><th class="num">Tamaño</th><th>Subido por</th><th></th></tr></thead><tbody>' +
        l.map(function (d) {
          return '<tr><td><a href="' + esc(d.url) + '" target="_blank" rel="noopener">' + esc(d.nombre) + '</a></td><td>' + esc(d.tipo || '') + '</td><td>' + U.fecha(String(d.fecha).slice(0, 10)) + '</td><td class="num">' + tamTxt(d.tam || 0) +
            '</td><td class="suave peq">' + esc(d.por || '') + '</td><td><button type="button" class="btn btn-sm btn-fantasma" data-borrar="' + esc(d.id) + '">Quitar</button></td></tr>';
        }).join('') + '</tbody></table></div>' + (l[0] && l[0].carpeta ? '<p class="peq" style="margin-top:8px"><a href="' + esc(l[0].carpeta) + '" target="_blank" rel="noopener">Abrir la carpeta en Google Drive</a></p>' : '')
        : '<p class="suave" style="padding:10px 0">Todavía no hay documentos de esta persona.</p>';
      U.$$('[data-borrar]', caja).forEach(function (b) {
        b.onclick = function () {
          var d = lista().find(function (x) { return x.id === b.dataset.borrar; }); if (!d) return;
          U.confirmar('Quitar documento', 'Se quita «' + d.nombre + '» de la lista y se manda a la papelera de Google Drive (se puede recuperar durante 30 días).', 'Quitar', function () {
            if (sinPuente()) return;
            b.disabled = true;
            Puente.llamar('borrar', { id: d.id }).catch(function (e) { if (!/no es de RRHH|not found|No se encontr/i.test(e.message)) throw e; }).then(function () {
              var kk = D.empleado(id); kk.documentos = (kk.documentos || []).filter(function (x) { return x.id !== d.id; });
              D.guardarEmpleado(kk); pintar(); U.aviso('Documento quitado');
            }).catch(function (e) { b.disabled = false; U.aviso(e.message, 'error'); });
          }, true);
        };
      });
    };
    pintar();
    U.$('#docArch', md.el).onchange = function (ev) {
      if (sinPuente()) return;
      var archivos = Array.prototype.slice.call(ev.target.files || []), tipo = U.$('#docTipo', md.el).value, est = U.$('#docEstado', md.el);
      ev.target.value = '';
      var grandes = archivos.filter(function (f) { return f.size > 20 * 1048576; });
      if (grandes.length) { U.aviso('Muy grande (más de 20 MB): ' + grandes.map(function (f) { return f.name; }).join(', '), 'error'); archivos = archivos.filter(function (f) { return f.size <= 20 * 1048576; }); }
      var n = 0, cadena = Promise.resolve();
      archivos.forEach(function (f) {
        cadena = cadena.then(function () {
          est.textContent = 'Subiendo ' + (++n) + ' de ' + archivos.length + ': ' + f.name + '…';
          return Puente.aBase64(f).then(function (b64) {
            return Puente.llamar('subir', { empresa: emp ? emp.razonSocial : 'Empresa', persona: U.nombreCompleto(k) + (k.ci ? ' - CI ' + k.ci : ''), nombre: (tipo && tipo !== 'Otro' ? tipo + ' - ' : '') + f.name, mime: f.type, datos: b64 });
          }).then(function (r) {
            var kk = D.empleado(id);
            kk.documentos = (kk.documentos || []).concat([{ id: r.id, nombre: r.nombre, tipo: tipo, url: r.url, carpeta: r.carpeta, tam: r.tam, fecha: new Date().toISOString(), por: quien() }]);
            D.guardarEmpleado(kk); pintar();
          });
        });
      });
      cadena.then(function () { if (archivos.length) { est.textContent = ''; U.aviso(archivos.length === 1 ? 'Archivo guardado en Drive' : archivos.length + ' archivos guardados en Drive'); } })
        .catch(function (e) { est.textContent = ''; U.aviso('No se pudo subir: ' + e.message, 'error'); });
    };
  };

  /* ================= Enviar un documento a una persona ================= */
  /* o = {k, empresa, html, horizontal, archivo, asunto, mensaje} */
  E.dialogo = function (o) {
    var k = o.k;
    var html = '<form class="form" id="fEnv" onsubmit="return false">' +
      '<label class="campo ancho">Correo de ' + esc(U.nombreCompleto(k)) + '<input type="email" id="envPara" value="' + esc(k.correo || '') + '" placeholder="correo@ejemplo.com"></label>' +
      (k.correo ? '' : '<label class="campo ancho" style="flex-direction:row;align-items:center;gap:8px"><input type="checkbox" id="envGuardar" checked style="width:auto"> Guardar este correo en sus datos de Personal</label>') +
      '<label class="campo ancho">Asunto<input id="envAsunto" value="' + esc(o.asunto) + '"></label>' +
      '<label class="campo ancho">Mensaje<textarea id="envMsj" rows="7">' + esc(o.mensaje) + '</textarea></label>' +
      '<p class="suave peq ancho">Adjunto: <b>' + esc(o.archivo) + '</b>. El correo sale desde info@contaxbolivia.com. «Compartir» abre el menú del celular o la computadora para mandarlo por Telegram, WhatsApp u otra app (si tu navegador no puede, se descarga el PDF).</p></form>';
    var pdf = null;
    var hacerPdf = function () { if (!pdf) pdf = Puente.pdf(o.html, o.horizontal); return pdf; };
    U.modal('Enviar · ' + o.archivo.replace(/\.pdf$/i, ''), html, [
      { texto: 'Cancelar', clase: 'btn btn-fantasma' },
      { texto: 'Compartir (Telegram, WhatsApp…)', clase: 'btn', accion: function () {
        U.aviso('Preparando el PDF…');
        hacerPdf().then(function (b) { return Puente.compartir(b, o.archivo, o.mensaje); })
          .then(function (r) { if (r === 'descargado') U.aviso('Tu navegador no permite compartir: se descargó el PDF para que lo adjuntes en Telegram o WhatsApp'); })
          .catch(function (e) { U.aviso('No se pudo compartir: ' + e.message, 'error'); });
        return false;
      } },
      { texto: 'Enviar por correo', clase: 'btn btn-primario', accion: function (m) {
        if (sinPuente()) return false;
        var para = U.$('#envPara', m).value.trim();
        if (!correoValido(para)) { U.aviso('Escribe un correo válido', 'error'); return false; }
        var guardar = U.$('#envGuardar', m);
        if (guardar && guardar.checked) { var kk = D.empleado(k.id); if (kk && !kk.correo) { kk.correo = para; D.guardarEmpleado(kk); } }
        var asunto = U.$('#envAsunto', m).value, msj = U.$('#envMsj', m).value;
        U.aviso('Enviando a ' + para + '…');
        hacerPdf().then(function (b) { return Puente.enviarCorreo({ para: para, asunto: asunto, mensaje: msj, archivo: o.archivo, blob: b }); })
          .then(function () { U.aviso('Enviado a ' + para); })
          .catch(function (e) { U.aviso('No se pudo enviar: ' + e.message, 'error'); });
      } }
    ], { ancho: true });
  };

  /* Textos de cada documento */
  E.boleta = function (empresa, p, calc, empleadoId) {
    var x = calc.filas.find(function (f) { return f.fila.empleadoId === empleadoId; }); if (!x) return;
    var per = Calc.MESES[p.mes - 1] + ' ' + p.anio, k = D.empleado(empleadoId) || x.emp;
    E.dialogo({ k: k, empresa: empresa, html: Doc.boletas(empresa, p, calc, [empleadoId]), horizontal: false,
      archivo: 'Boleta de Pago - ' + per + ' - ' + U.nombreCompleto(k) + '.pdf',
      asunto: 'Boleta de pago ' + per + ' - ' + empresa.razonSocial,
      mensaje: E.textoBoleta(k, per, empresa) });
  };
  E.textoBoleta = function (k, per, empresa) {
    return 'Hola' + (primerNombre(k) ? ' ' + primerNombre(k) : '') + ':\n\nTe enviamos adjunta tu boleta de pago de ' + per + ' de ' + empresa.razonSocial + '.\n\nCualquier consulta, responde a este correo.\n\nSaludos,\nCONTAX - Recursos Humanos';
  };
  E.boletasPersona = function (empresa, k, planillas, duplicado) {
    var rango = planillas.length === 1 ? Calc.MESES[planillas[0].mes - 1] + ' ' + planillas[0].anio
      : Calc.MESES[planillas[planillas.length - 1].mes - 1] + ' ' + planillas[planillas.length - 1].anio + ' a ' + Calc.MESES[planillas[0].mes - 1] + ' ' + planillas[0].anio;
    E.dialogo({ k: k, empresa: empresa, html: Doc.boletasPersona(empresa, k.id, planillas, duplicado), horizontal: false,
      archivo: 'Boletas de Pago - ' + rango + ' - ' + U.nombreCompleto(k) + '.pdf',
      asunto: (planillas.length === 1 ? 'Boleta de pago ' : 'Boletas de pago ') + rango + ' - ' + empresa.razonSocial,
      mensaje: 'Hola' + (primerNombre(k) ? ' ' + primerNombre(k) : '') + ':\n\nTe enviamos adjunta' + (planillas.length === 1 ? ' tu boleta' : 's tus boletas') + ' de pago de ' + rango + ' de ' + empresa.razonSocial + '.\n\nCualquier consulta, responde a este correo.\n\nSaludos,\nCONTAX - Recursos Humanos' });
  };
  E.certificado = function (empresa, k, html) {
    E.dialogo({ k: k, empresa: empresa, html: html, horizontal: false,
      archivo: 'Certificado de Trabajo - ' + U.nombreCompleto(k) + '.pdf',
      asunto: 'Certificado de trabajo - ' + empresa.razonSocial,
      mensaje: 'Hola' + (primerNombre(k) ? ' ' + primerNombre(k) : '') + ':\n\nTe enviamos adjunto tu certificado de trabajo de ' + empresa.razonSocial + '.\n\nSaludos,\nCONTAX - Recursos Humanos' });
  };

  /* ================= Boletas del mes: una por correo a cada persona ================= */
  E.masivo = function (empresa, p, calc) {
    if (sinPuente()) return;
    var per = Calc.MESES[p.mes - 1] + ' ' + p.anio;
    var gente = calc.filas.map(function (x) { var k = D.empleado(x.fila.empleadoId) || x.emp; return { x: x, k: k, ok: correoValido(k.correo) }; });
    var con = gente.filter(function (g) { return g.ok; }).length;
    var html = '<p>Se envía a cada persona <b>solo su boleta de ' + per + '</b> (PDF), desde info@contaxbolivia.com. Marca a quiénes.</p>' +
      (con < gente.length ? '<div class="alerta aviso" style="margin:8px 0"><span>' + (gente.length - con) + ' persona(s) no tienen correo en Personal: no se les puede enviar.</span></div>' : '') +
      '<div class="tabla-caja" style="max-height:44vh"><table class="tabla" data-sin-total><thead><tr><th><input type="checkbox" id="envTodos" checked></th><th>Trabajador</th><th>Correo</th><th class="num">Líquido</th><th>Estado</th></tr></thead><tbody>' +
      gente.map(function (g, i) {
        return '<tr><td><input type="checkbox" data-env="' + i + '"' + (g.ok ? ' checked' : ' disabled') + '></td><td>' + esc(U.nombreCompleto(g.k)) + '</td><td>' + (g.ok ? esc(g.k.correo) : '<span class="suave">sin correo</span>') +
          '</td><td class="num">' + U.bs(g.x.r.liquido) + '</td><td data-est="' + i + '" class="suave peq"></td></tr>';
      }).join('') + '</tbody></table></div>' +
      '<label class="campo" style="margin-top:10px">Mensaje (se cambia {nombre} por el nombre de cada persona)<textarea id="envMsjM" rows="6">' +
      esc('Hola {nombre}:\n\nTe enviamos adjunta tu boleta de pago de ' + per + ' de ' + empresa.razonSocial + '.\n\nCualquier consulta, responde a este correo.\n\nSaludos,\nCONTAX - Recursos Humanos') + '</textarea></label>';
    var enviando = false;
    var md = U.modal('Enviar boletas por correo · ' + per, html, [
      { texto: 'Cerrar', clase: 'btn btn-fantasma', accion: function () { if (enviando) { U.aviso('Espera a que termine el envío'); return false; } } },
      { texto: 'Enviar boletas', clase: 'btn btn-primario', accion: function (m) {
        if (enviando) return false;
        var elegidos = U.$$('[data-env]:checked', m).map(function (c) { return +c.dataset.env; });
        if (!elegidos.length) { U.aviso('Marca al menos una persona', 'error'); return false; }
        var plantilla = U.$('#envMsjM', m).value;
        U.confirmar('Enviar boletas', 'Se enviarán ' + elegidos.length + ' correos, uno por persona, con su boleta de ' + per + '. ¿Enviar ahora?', 'Enviar', function () {
          enviando = true; var bien = 0, mal = 0, cadena = Promise.resolve();
          elegidos.forEach(function (i) {
            var g = gente[i], celda = U.$('[data-est="' + i + '"]', m);
            cadena = cadena.then(function () {
              celda.textContent = 'Enviando…';
              return Puente.pdf(Doc.boletas(empresa, p, calc, [g.x.fila.empleadoId]), false).then(function (b) {
                return Puente.enviarCorreo({ para: g.k.correo.trim(), asunto: 'Boleta de pago ' + per + ' - ' + empresa.razonSocial,
                  mensaje: plantilla.replace(/\{nombre\}/g, primerNombre(g.k)).replace('Hola :', 'Hola:'), archivo: 'Boleta de Pago - ' + per + ' - ' + U.nombreCompleto(g.k) + '.pdf', blob: b });
              }).then(function () { bien++; celda.innerHTML = '<b style="color:var(--acento)">✓ Enviado</b>'; var c = U.$('[data-env="' + i + '"]', m); c.checked = false; },
                function (e) { mal++; celda.innerHTML = '<span style="color:var(--error)">✗ ' + esc(e.message) + '</span>'; });
            });
          });
          cadena.then(function () { enviando = false; U.aviso(bien + ' boleta(s) enviada(s)' + (mal ? ', ' + mal + ' con error' : ''), mal ? 'error' : undefined); });
        });
        return false;
      } }
    ], { ancho: true });
    var todos = U.$('#envTodos', md.el);
    todos.onchange = function () { U.$$('[data-env]:not([disabled])', md.el).forEach(function (c) { c.checked = todos.checked; }); };
  };
})(window);
