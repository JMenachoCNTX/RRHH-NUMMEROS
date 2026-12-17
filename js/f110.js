/* NUMMEROS RRHH — Formularios F-110 adjuntos en la Planilla del mes (versión 46).
   Clic en el clip de la columna RC-IVA → se elige el F-110 del trabajador (PDF, Excel o foto).
   - PDF con texto: se lee con pdf.js (vendor/pdf.min.js, Mozilla) y se busca el importe total de las facturas.
   - Excel/CSV (planilla de facturas): se suma la columna «Importe».
   - Foto o PDF escaneado: no se puede leer solo → se escribe el importe a mano.
   El importe SIEMPRE se muestra para confirmarlo antes de guardarlo. Se guarda en la fila:
   fila.f110 = [{ nombre, importe, url, fecha, por }] y fila.facturasF110 = suma de los importes (el cálculo del RC-IVA no cambia).
   Si la sesión del Panel lo permite, el archivo se sube al Drive como documento del trabajador (tipo «Formulario F-110»). */
(function (global) {
  'use strict';
  var F = global.F110 = {};
  var esc = function (s) { return U.esc(s == null ? '' : String(s)); };

  /* «1.234,56» o «1,234.56» o «1234.56» → número */
  function aNumero(t) {
    t = String(t).replace(/[^\d.,-]/g, '');
    if (!t) return NaN;
    var c = t.lastIndexOf(','), p = t.lastIndexOf('.');
    if (c > p) t = t.replace(/\./g, '').replace(',', '.'); else t = t.replace(/,/g, '');
    return parseFloat(t);
  }
  F.aNumero = aNumero;

  var cargado = null;
  function pdfjs() {
    if (!cargado) cargado = new Promise(function (ok, mal) {
      if (global.pdfjsLib) return ok(global.pdfjsLib);
      var s = document.createElement('script'); s.src = 'vendor/pdf.min.js';
      s.onload = function () { global.pdfjsLib.GlobalWorkerOptions.workerSrc = 'vendor/pdf.worker.min.js'; ok(global.pdfjsLib); };
      s.onerror = function () { mal(new Error('No se pudo cargar el lector de PDF')); };
      document.head.appendChild(s);
    });
    return cargado;
  }

  /* Texto de un PDF, una línea por renglón */
  function textoPdf(archivo) {
    return Promise.all([pdfjs(), archivo.arrayBuffer()]).then(function (r) {
      return r[0].getDocument({ data: new Uint8Array(r[1]) }).promise;
    }).then(function (doc) {
      var paginas = [];
      for (var n = 1; n <= doc.numPages; n++) paginas.push(n);
      return Promise.all(paginas.map(function (n) {
        return doc.getPage(n).then(function (pg) { return pg.getTextContent(); }).then(function (tc) {
          var filas = {};
          tc.items.forEach(function (it) { var y = Math.round(it.transform[5] / 3); (filas[y] = filas[y] || []).push({ x: it.transform[4], t: it.str }); });
          return Object.keys(filas).sort(function (a, b) { return b - a; }).map(function (y) {
            return filas[y].sort(function (a, b) { return a.x - b.x; }).map(function (k) { return k.t; }).join(' ');
          }).join('\n');
        });
      })).then(function (t) { return t.join('\n'); });
    });
  }

  /* Del texto del F-110, el importe total de las facturas. Devuelve {importe, linea} o null. */
  F.buscarImporte = function (texto) {
    var lineas = String(texto).split('\n'), cand = [];
    var num = /\d{1,3}(?:[.,]\d{3})*[.,]\d{2}\b|\d+[.,]\d{2}\b/g;
    lineas.forEach(function (l, i) {
      var u = l.toUpperCase(), m = l.match(num);
      if (!m) return;
      var puntos = 0;
      if (/IMPORTE/.test(u)) puntos += 2;
      if (/TOTAL/.test(u)) puntos += 2;
      if (/FACTURA|NOTA/.test(u)) puntos += 1;
      if (/13\s*%|CR[EÉ]DITO|IMPUESTO|SALDO/.test(u)) puntos -= 3;
      if (puntos > 0) cand.push({ importe: aNumero(m[m.length - 1]), linea: l.trim(), puntos: puntos, i: i });
    });
    if (!cand.length) return null;
    cand.sort(function (a, b) { return b.puntos - a.puntos || b.importe - a.importe; });
    return cand[0].importe > 0 ? cand[0] : null;
  };

  /* Excel/CSV: suma la columna cuyo título dice «Importe» (prefiere «Importe total» / «Importe de la compra») */
  function importeExcel(archivo) {
    return archivo.arrayBuffer().then(function (buf) {
      var lib = global.XLSX; if (!lib) throw new Error('No se pudo leer el Excel');
      var wb = lib.read(new Uint8Array(buf), { type: 'array' }), mejor = null;
      wb.SheetNames.forEach(function (nh) {
        var filas = lib.utils.sheet_to_json(wb.Sheets[nh], { header: 1, raw: true, defval: '' });
        for (var r = 0; r < Math.min(filas.length, 30); r++) {
          (filas[r] || []).forEach(function (celda, c) {
            var t = String(celda).toUpperCase();
            if (!/IMPORTE/.test(t) || /13\s*%|CR[EÉ]DITO|ICE|EXENT|DESCUENTO/.test(t)) return;
            var suma = 0, n = 0;
            for (var k = r + 1; k < filas.length; k++) {
              var v = (filas[k] || [])[c], fila0 = String((filas[k] || []).join(' ')).toUpperCase();
              if (/TOTAL/.test(fila0)) break;
              var x = typeof v === 'number' ? v : aNumero(v);
              if (isFinite(x) && x > 0) { suma += x; n++; }
            }
            var pref = /TOTAL|COMPRA/.test(t) ? 1 : 0;
            if (n && (!mejor || pref > mejor.pref || (pref === mejor.pref && n > mejor.n))) mejor = { importe: Math.round(suma * 100) / 100, n: n, pref: pref, linea: 'Columna «' + String(celda).trim() + '» (' + n + ' facturas, hoja ' + nh + ')' };
          });
        }
      });
      return mejor;
    });
  }

  /* Lee el archivo y devuelve {importe, linea} o null (no se pudo leer solo) */
  F.leer = function (archivo) {
    var n = archivo.name.toLowerCase();
    if (/\.pdf$/.test(n) || archivo.type === 'application/pdf') return textoPdf(archivo).then(F.buscarImporte);
    if (/\.(xlsx|xls|csv)$/.test(n)) return importeExcel(archivo);
    return Promise.resolve(null);
  };

  /* Ventana de los F-110 de una fila de la planilla */
  F.abrir = function (p, i, alCambiar) {
    var f = p.filas[i], k = D.empleado(f.empleadoId); if (!k) return;
    var cerrada = p.estado === 'cerrada';
    var html = '<p class="suave peq" style="margin-bottom:10px">Adjunta el <b>Formulario 110</b> que presentó la persona (PDF del SIAT, Excel con sus facturas o foto). ' +
      'El sistema lee el <b>importe total de las facturas</b>, tú lo confirmas y pasa a la columna «Facturas F-110»: así se le descuenta el 13 % como crédito fiscal y no se le retiene RC-IVA de más.</p>' +
      '<div id="f110Lista"></div>' +
      (cerrada ? '<p class="suave">La planilla está cerrada: solo se pueden ver los formularios.</p>' :
        '<div class="acciones" style="margin-top:12px"><label class="btn btn-primario" style="cursor:pointer">Adjuntar F-110…<input type="file" id="f110Arch" accept=".pdf,.xlsx,.xls,.csv,image/*" hidden></label>' +
        '<button type="button" class="btn" id="f110Mano">Escribir importe sin archivo</button></div><div id="f110Estado" class="suave peq" style="margin-top:8px"></div>');
    var md = U.modal('Formularios F-110 · ' + U.nombreCompleto(k), html, [{ texto: 'Cerrar', clase: 'btn btn-primario' }], { ancho: true });
    var guardar = function () {
      var l = f.f110 || [];
      if (l.length) f.facturasF110 = Math.round(l.reduce(function (s, x) { return s + Calc.num(x.importe); }, 0) * 100) / 100;
      else delete f.f110;
      D.guardarPlanilla(p); pintar(); if (alCambiar) alCambiar();
    };
    var pintar = function () {
      var l = f.f110 || [], caja = U.$('#f110Lista', md.el);
      caja.innerHTML = l.length ? '<div class="tabla-caja"><table class="tabla" data-sin-filtro data-sin-total><thead><tr><th>Formulario</th><th>Fecha</th><th class="num">Importe facturas (Bs)</th><th class="num">Crédito 13 %</th><th></th></tr></thead><tbody>' +
        l.map(function (x, n) {
          return '<tr><td>' + (x.url ? '<a href="' + esc(x.url) + '" target="_blank" rel="noopener">' + esc(x.nombre) + '</a>' : esc(x.nombre)) + '</td><td>' + U.fecha(String(x.fecha).slice(0, 10)) + '</td>' +
            '<td class="num">' + U.bs(x.importe) + '</td><td class="num">' + U.bs(Calc.num(x.importe) * 0.13) + '</td><td>' + (cerrada ? '' : '<button type="button" class="btn btn-sm btn-fantasma" data-quitar="' + n + '">Quitar</button>') + '</td></tr>';
        }).join('') + '</tbody><tfoot><tr><td colspan="2"><b>TOTAL que va a la planilla</b></td><td class="num"><b>' + U.bs(f.facturasF110) + '</b></td><td class="num"><b>' + U.bs(Calc.num(f.facturasF110) * 0.13) + '</b></td><td></td></tr></tfoot></table></div>'
        : Relieve.vacio('finiquitos', 'Todavía no se adjuntó ningún F-110 de esta persona este mes.');
      if (global.Relieve) Relieve.dibujar(caja);
      U.$$('[data-quitar]', caja).forEach(function (b) {
        b.onclick = function () { f.f110.splice(+b.dataset.quitar, 1); guardar(); U.aviso('Formulario quitado de la planilla (el archivo sigue en Drive)'); };
      });
    };
    pintar();
    if (cerrada) return;
    /* Confirmar el importe leído (o escribirlo) */
    var confirmar = function (nombre, leido, alAceptar) {
      var h = (leido ? '<p>Se leyó del formulario:</p><p class="peq suave" style="background:var(--superficie-2,#f1f7f2);padding:8px;border-radius:8px">' + esc(leido.linea) + '</p>'
        : '<p>No se pudo leer el importe solo (foto o PDF escaneado). Escríbelo mirando el formulario.</p>') +
        '<label class="campo">Importe total de las facturas (Bs)<input type="number" step="0.01" inputmode="decimal" id="f110Imp" value="' + (leido ? leido.importe : '') + '"></label>' +
        '<span class="ayuda">Es el total de las facturas (no el 13 %). Revisa que sea el del mes de esta planilla.</span>';
      var m2 = U.modal('Confirmar importe · ' + nombre, h, [{ texto: 'Cancelar', clase: 'btn btn-fantasma' }, { texto: 'Guardar', clase: 'btn btn-primario', accion: function () {
        var v = Calc.num(U.$('#f110Imp', m2.el).value);
        if (!(v > 0)) { U.aviso('Escribe un importe mayor a 0', 'error'); return false; }
        alAceptar(Math.round(v * 100) / 100);
      } }]);
      setTimeout(function () { var x = U.$('#f110Imp', m2.el); if (x) x.focus(); }, 50);
    };
    var quien = function () { var u = N.usuario && N.usuario(); return u ? (u.displayName || u.email) : ''; };
    var agregar = function (reg) { f.f110 = (f.f110 || []).concat([reg]); guardar(); U.aviso('F-110 guardado: Bs ' + U.bs(reg.importe) + ' en facturas'); };
    U.$('#f110Mano', md.el).onclick = function () {
      confirmar('sin archivo', null, function (v) { agregar({ nombre: 'Escrito a mano', importe: v, fecha: new Date().toISOString(), por: quien() }); });
    };
    U.$('#f110Arch', md.el).onchange = function (ev) {
      var arch = (ev.target.files || [])[0], est = U.$('#f110Estado', md.el); ev.target.value = '';
      if (!arch) return;
      if (arch.size > 20 * 1048576) { U.aviso('El archivo pasa de 20 MB', 'error'); return; }
      est.textContent = 'Leyendo ' + arch.name + '…';
      F.leer(arch).catch(function () { return null; }).then(function (leido) {
        est.textContent = '';
        confirmar(arch.name, leido, function (v) {
          var reg = { nombre: arch.name, importe: v, fecha: new Date().toISOString(), por: quien() };
          if (!(global.Puente && Puente.listo())) { agregar(reg); U.aviso('Se guardó el importe; el archivo no se subió a Drive (entra con tu usuario del Panel para guardarlo)', 'error'); return; }
          est.textContent = 'Guardando el archivo en Drive…';
          var emp = D.empresa(k.empresaId) || D.empresaActiva();
          Puente.aBase64(arch).then(function (b64) {
            return Puente.llamar('subir', { empresa: emp ? emp.razonSocial : 'Empresa', persona: U.nombreCompleto(k) + (k.ci ? ' - CI ' + k.ci : ''),
              nombre: 'Formulario F-110 - ' + Calc.MESES[p.mes - 1] + ' ' + p.anio + ' - ' + arch.name, mime: arch.type || 'application/octet-stream', datos: b64 });
          }).then(function (r) {
            reg.url = r.url;
            var kk = D.empleado(k.id);
            kk.documentos = (kk.documentos || []).concat([{ id: r.id, nombre: r.nombre, tipo: 'Formulario F-110', url: r.url, carpeta: r.carpeta, tam: r.tam, fecha: reg.fecha, por: reg.por }]);
            D.guardarEmpleado(kk);
          }).catch(function (e) { U.aviso('Se guardó el importe, pero el archivo no se subió: ' + e.message, 'error'); })
            .then(function () { est.textContent = ''; agregar(reg); });
        });
      });
    };
  };
})(window);
