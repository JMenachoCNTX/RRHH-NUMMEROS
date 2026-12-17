/* NUMMEROS RRHH — trámites del personal: finiquitos (versión 41)
   El finiquito se guarda dentro del trabajador (empleado.finiquito = { datos, guardadoEn, guardadoPor, liquido }),
   así no hace falta una colección nueva en Firestore. */
(function (global) {
  'use strict';
  var e = U.esc, bs = U.bs;
  var H = V._h, ic = V.ic, campo = H.campo, leerForm = H.leerForm;

  var MOTIVOS = [['VOLUNTARIO', 'Retiro voluntario (renuncia)'], ['FORZOSO', 'Retiro forzoso (despido sin causa justificada)'],
    ['ART16', 'Despido justificado (Art. 16 de la LGT)'], ['PLAZO', 'Conclusión de contrato a plazo fijo']];
  /* motivoRetiro de la ficha del trabajador → motivo del finiquito */
  var DE_FICHA = { '1': 'VOLUNTARIO', '2': 'FORZOSO', '3': 'PLAZO' };
  var A_FICHA = { VOLUNTARIO: '1', FORZOSO: '2', PLAZO: '3', ART16: '2' };

  var vacio = function (v) { return v === '' || v === undefined || v === null; };
  function isoDe(d) { return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0'); }

  /* Los 3 meses del promedio: si se retiró el último día del mes, ese mes cuenta; si no, los 3 anteriores */
  function mesesBase(retIso) {
    var ret = Calc.aFecha(retIso) || new Date();
    var ultimo = ret.getDate() >= Calc.ultimoDiaMes(ret.getFullYear(), ret.getMonth() + 1).getDate() || ret.getDate() >= 30;
    var base = new Date(ret.getFullYear(), ret.getMonth() + (ultimo ? 0 : -1), 1), out = [];
    for (var i = 2; i >= 0; i--) { var d = new Date(base.getFullYear(), base.getMonth() - i, 1); out.push({ anio: d.getFullYear(), mes: d.getMonth() + 1 }); }
    return out;
  }
  /* Valores automáticos (los que se ven en gris dentro de las casillas vacías) */
  function automaticos(k, d) {
    var ms = mesesBase(d.fechaRetiro);
    var montos = ms.map(function (q) { return D.totalGanadoMes(k.id, q.anio, q.mes); });
    if (!montos.some(function (v) { return v > 0; })) montos = [Calc.num(k.sueldoBasico), Calc.num(k.sueldoBasico), Calc.num(k.sueldoBasico)];
    var ret = Calc.aFecha(d.fechaRetiro), pend = 0;
    if (ret) {
      var fin = ret.getDate() >= Calc.ultimoDiaMes(ret.getFullYear(), ret.getMonth() + 1).getDate();
      var p = D.planillaDe(k.empresaId, ret.getFullYear(), ret.getMonth() + 1);
      var enPlanilla = p && p.filas.some(function (f) { return f.empleadoId === k.id; });
      if (!enPlanilla) pend = fin ? 30 : Math.min(30, ret.getDate());
    }
    return { meses: ms, nombres: ms.map(function (q) { return Calc.MESES[q.mes - 1] + ' ' + q.anio; }), montos: montos.map(Calc.r2), pendDias: pend };
  }
  /* Datos del formulario → entrada del cálculo */
  function entradaDe(k, d) {
    var au = automaticos(k, d), n = Calc.num;
    var pendDias = vacio(d.pendDias) ? au.pendDias : n(d.pendDias);
    var otrosPagos = [];
    if (pendDias > 0) otrosPagos.push({ concepto: 'Sueldo de ' + pendDias + ' días trabajados del último mes', monto: Calc.r2(n(k.sueldoBasico) / 30 * pendDias), aportes: true });
    if (n(d.otroMonto) > 0) otrosPagos.push({ concepto: d.otroConcepto || 'Otro pago', monto: n(d.otroMonto), aportes: d.otroAportes === '1' });
    return {
      motivo: d.motivo, fechaIngreso: d.fechaIngreso, fechaRetiro: d.fechaRetiro,
      tiempo: { anios: d.tAnios, meses: d.tMeses, dias: d.tDias },
      sueldos: [0, 1, 2].map(function (i) { return vacio(d['m' + i]) ? au.montos[i] : n(d['m' + i]); }),
      otros: [0, 1, 2].map(function (i) { return n(d['o' + i]); }),
      aguinaldoPagado: d.aguinaldoPagado === '1', agMeses: d.agMeses, agDias: d.agDias,
      vacDiasProp: d.vacDiasProp, vacDiasAnt: d.vacDiasAnt, prima: d.prima,
      otrosPagos: otrosPagos,
      deducciones: [{ concepto: d.ded1Concepto || 'Anticipos', monto: d.ded1Monto }, { concepto: d.ded2Concepto || 'Otro descuento', monto: d.ded2Monto }],
      afpPct: Calc.num((D.config() || {}).afpLaboral) || 12.71, _au: au
    };
  }
  function calcular(k, d) {
    var x = entradaDe(k, d), r = Calc.finiquito(x);
    var f = Object.assign({}, d, { mesesNombres: x._au.nombres, afpPct: x.afpPct });
    return { r: r, f: f, au: x._au };
  }
  function datosIniciales(k) {
    if (k.finiquito && k.finiquito.datos) return Object.assign({}, k.finiquito.datos);
    return {
      motivo: DE_FICHA[k.motivoRetiro] || 'VOLUNTARIO', fechaIngreso: k.fechaIngreso || '', fechaRetiro: k.fechaRetiro || U.hoyIso(),
      aguinaldoPagado: '0', formaPago: 'TRANSFERENCIA', pagoBanco: k.banco || '', fechaDoc: U.hoyIso(), lugar: 'Santa Cruz de la Sierra',
      ded1Concepto: 'Anticipos', ded2Concepto: 'RC-IVA', otroAportes: '0', remuneracion: k.sueldoBasico, conCalculo: '1'
    };
  }

  function num(et, nombre, valor, auto, extra) {
    extra = extra || {};
    var ph = auto === undefined || auto === null ? '' : 'Auto: ' + String(auto).replace('.', ',');
    return '<label class="campo' + (extra.ancho ? ' ancho' : '') + '">' + e(et) + '<input name="' + nombre + '" type="number" step="any" inputmode="decimal" value="' + e(vacio(valor) ? '' : valor) + '" placeholder="' + e(ph) + '">' +
      (extra.ayuda ? '<span class="ayuda">' + e(extra.ayuda) + '</span>' : '') + '</label>';
  }

  V.finiquitos = function (cont, idEmp) {
    var emp = D.empresaActiva(); if (!emp) { cont.innerHTML = H.sinEmpresa(); return; }
    var todos = D.empleados().slice().sort(function (a, b) {
      var ra = (a.estado || 'ACTIVO') === 'RETIRADO', rb = (b.estado || 'ACTIVO') === 'RETIRADO';
      return (rb - ra) || U.nombreCompleto(a).localeCompare(U.nombreCompleto(b), 'es');
    });
    var k = (idEmp && D.empleado(idEmp)) || null;
    var guardados = todos.filter(function (x) { return x.finiquito && x.finiquito.datos; });
    var h = '<section class="portada" style="background-image:url(assets/fotos/contrato-euclides-oscuro.jpg);min-height:200px"><div class="txt"><span class="kicker">Retiro del personal</span>' +
      '<h1 style="font-size:clamp(30px,3.6vw,44px)">Finiquitos</h1><p>Calcula los beneficios sociales con el formulario del Ministerio de Trabajo y descárgalo en PDF y Excel.</p></div></section>';
    if (guardados.length) {
      h += '<div class="tarjeta" style="margin-top:18px"><h3>Finiquitos guardados</h3><div class="tabla-envoltura"><table class="tabla" data-sin-total><thead><tr><th>Trabajador</th><th>Fecha de retiro</th><th>Motivo</th><th>Pagar hasta</th><th class="num">Líquido (Bs)</th><th></th></tr></thead><tbody>' +
        guardados.map(function (x) {
          var c = calcular(x, x.finiquito.datos);
          return '<tr><td><b>' + e(U.nombreCompleto(x)) + '</b></td><td>' + U.fecha(c.f.fechaRetiro) + '</td><td>' + e(Doc.MOTIVOS[c.r.motivo] || '') + '</td><td>' + U.fecha(c.r.fechaLimite) +
            '</td><td class="num">' + bs(c.r.liquido) + '</td><td><a class="btn btn-sm" href="#/finiquitos/' + x.id + '">' + ic('editar') + 'Abrir</a></td></tr>';
        }).join('') + '</tbody></table></div></div>';
    }
    var opc = [['', '— Elegir —']].concat(todos.map(function (x) { return [x.id, U.nombreCompleto(x) + ((x.estado || 'ACTIVO') === 'RETIRADO' ? ' (retirado)' : '') + (x.finiquito ? ' ✓ finiquito' : '')]; }));
    h += '<div class="rejilla r2" style="align-items:start;margin-top:18px"><div class="tarjeta"><form class="form" id="fFin" autocomplete="off">' +
      campo('Trabajador', 'emp', k ? k.id : '', 'select', { ancho: true, opciones: opc }) + '<div class="ancho" id="finCampos"></div></form>' +
      '<div class="acciones" style="margin-top:14px" id="finAcc"></div></div><div><div id="finAviso"></div><div class="vista-previa" id="finPrev"></div></div></div>';
    cont.innerHTML = h;
    var fF = U.$('#fFin', cont);
    U.$('select[name=emp]', fF).onchange = function (ev) { location.hash = '#/finiquitos/' + ev.target.value; };
    if (!k) {
      U.$('#finPrev', cont).innerHTML = '<p class="suave" style="padding:20px;text-align:center">Elige a la persona que se retira para calcular su finiquito.</p>';
      return;
    }
    var d = datosIniciales(k);

    var pintarCampos = function () {
      var au = automaticos(k, d), t = Calc.tiempoServicio(d.fechaIngreso, d.fechaRetiro), c = calcular(k, d);
      var html = '<div class="form">' +
        '<fieldset class="ancho"><legend>Retiro</legend><div class="form">' +
        campo('Motivo del retiro', 'motivo', d.motivo, 'select', { ancho: true, opciones: MOTIVOS }) +
        campo('Fecha de ingreso', 'fechaIngreso', d.fechaIngreso, 'date') + campo('Fecha de retiro', 'fechaRetiro', d.fechaRetiro, 'date') +
        num('Años de servicio', 'tAnios', d.tAnios, t.anios) + num('Meses', 'tMeses', d.tMeses, t.meses) + num('Días', 'tDias', d.tDias, t.dias) +
        '</div></fieldset>' +
        '<fieldset class="ancho"><legend>Total ganado de los 3 últimos meses</legend><p class="suave peq" style="margin-bottom:10px">Salen de las planillas. Escribe un monto solo si quieres cambiarlo.</p><div class="form">' +
        au.nombres.map(function (n, i) { return num(n, 'm' + i, d['m' + i], au.montos[i]); }).join('') +
        au.nombres.map(function (n, i) { return num('Otros conceptos ' + n, 'o' + i, d['o' + i], null, { ayuda: i === 0 ? 'B) del formulario: bonos u otros pagos que no estén en el total ganado' : '' }); }).join('') +
        campo('¿Qué son los otros conceptos?', 'otrosConcepto', d.otrosConcepto, 'text', { ancho: true, ph: 'Ej. Bono de producción' }) +
        '</div></fieldset>' +
        '<fieldset class="ancho"><legend>Aguinaldo y vacación</legend><div class="form">' +
        campo('¿Ya se pagó el aguinaldo de esta gestión?', 'aguinaldoPagado', d.aguinaldoPagado, 'select', { opciones: [['0', 'No: va en el finiquito'], ['1', 'Sí: no se incluye']] }) +
        num('Meses de aguinaldo', 'agMeses', d.agMeses, c.r.agMeses) + num('Días de aguinaldo', 'agDias', d.agDias, c.r.agDias) +
        num('Días de vacación de esta gestión', 'vacDiasProp', d.vacDiasProp, c.r.vacPropAuto, { ayuda: c.r.diasAnualVac + ' días por año ÷ 360 × días trabajados desde su último aniversario. Resta los días que ya tomó.' }) +
        num('Días de vacación pendientes de años anteriores', 'vacDiasAnt', d.vacDiasAnt, null) +
        '</div></fieldset>' +
        '<fieldset class="ancho"><legend>Otros pagos y descuentos</legend><div class="form">' +
        num('Días trabajados del último mes que no se pagaron', 'pendDias', d.pendDias, au.pendDias, { ayuda: 'Se pagan con el sueldo básico y llevan el aporte a la Gestora' }) +
        num('Prima (Bs)', 'prima', d.prima, null) + campo('Detalle de la prima', 'primaDetalle', d.primaDetalle, 'text', { ph: 'Ej. Prima gestión 2026' }) +
        campo('Otro pago (concepto)', 'otroConcepto', d.otroConcepto, 'text', { ph: 'Ej. Horas extra pendientes' }) + num('Otro pago (Bs)', 'otroMonto', d.otroMonto, null) +
        campo('¿El otro pago lleva aportes?', 'otroAportes', d.otroAportes, 'select', { opciones: [['0', 'No'], ['1', 'Sí (descuenta Gestora)']] }) +
        campo('Descuento 1 (concepto)', 'ded1Concepto', d.ded1Concepto) + num('Descuento 1 (Bs)', 'ded1Monto', d.ded1Monto, null) +
        campo('Descuento 2 (concepto)', 'ded2Concepto', d.ded2Concepto) + num('Descuento 2 (Bs)', 'ded2Monto', d.ded2Monto, null) +
        '</div></fieldset>' +
        '<fieldset class="ancho"><legend>Datos del formulario</legend><div class="form">' +
        campo('Rama de actividad económica', 'rama', d.rama !== undefined ? d.rama : (emp.actividad || ''), 'text', { ph: 'Ej. Servicios de delivery' }) +
        campo('Estado civil', 'estadoCivil', d.estadoCivil, 'select', { opciones: ['', 'Soltero(a)', 'Casado(a)', 'Divorciado(a)', 'Viudo(a)', 'Unión libre'] }) +
        campo('Domicilio del trabajador', 'domicilio', d.domicilio, 'text', { ancho: true }) +
        num('Remuneración mensual (Bs)', 'remuneracion', d.remuneracion, k.sueldoBasico) +
        campo('Forma de pago', 'formaPago', d.formaPago, 'select', { opciones: [['TRANSFERENCIA', 'Transferencia'], ['CHEQUE', 'Cheque'], ['EFECTIVO', 'Efectivo']] }) +
        campo('Banco', 'pagoBanco', d.pagoBanco) + campo('N° de cheque o transferencia', 'pagoNro', d.pagoNro) +
        campo('Lugar', 'lugar', d.lugar) + campo('Fecha del documento', 'fechaDoc', d.fechaDoc, 'date') +
        campo('¿Agregar la hoja «Cómo se calculó»?', 'conCalculo', d.conCalculo, 'select', { opciones: [['1', 'Sí (2 hojas)'], ['0', 'No, solo el formulario']] }) +
        '</div></fieldset></div>';
      U.$('#finCampos', cont).innerHTML = html;
    };
    var previa = function () {
      var c = calcular(k, d);
      U.$('#finPrev', cont).innerHTML = Doc.finiquito(emp, k, c.f, c.r, { conCalculo: d.conCalculo !== '0' });
      H.ajustarPrevia(U.$('#finPrev', cont));
      var avisos = [];
      if (!c.r.cumple90) avisos.push('Trabajó menos de 90 días: no le corresponde indemnización ni aguinaldo.');
      if (c.r.fechaLimite) {
        var dias = Math.round((Calc.aFecha(c.r.fechaLimite) - Calc.aFecha(U.hoyIso())) / 86400000);
        avisos.push(dias >= 0 ? 'Plazo para pagar: hasta el <b>' + U.fecha(c.r.fechaLimite) + '</b> (' + (dias === 0 ? 'hoy' : 'faltan ' + dias + ' días') + ').' :
          'El plazo de 15 días venció el <b>' + U.fecha(c.r.fechaLimite) + '</b>: la ley pide pagar el monto actualizado más 30 % de multa.');
      }
      U.$('#finAviso', cont).innerHTML = '<div class="alerta ' + (c.r.fechaLimite && Calc.aFecha(c.r.fechaLimite) < Calc.aFecha(U.hoyIso()) ? 'error' : 'ok') + '" style="margin-bottom:12px"><span><b>Líquido a pagar: Bs ' + bs(c.r.liquido) + '</b><br>' + avisos.join('<br>') + '</span></div>';
      return c;
    };
    var acciones = function () {
      U.$('#finAcc', cont).innerHTML = '<button class="btn btn-primario" id="finGuardar">' + ic('candado') + 'Guardar finiquito</button>' +
        '<button class="btn" id="finPdf">' + ic('imprimir') + 'Imprimir / PDF</button><button class="btn" id="finXls">' + ic('excel') + 'Excel</button>' +
        '<button class="btn" id="finVer">' + ic('ojo') + 'Ver en grande</button>' +
        (k.finiquito ? '<button class="btn btn-fantasma" id="finBorrar">' + ic('borrar') + 'Borrar</button>' : '');
      var nombre = function () { return 'Finiquito - ' + U.nombreCompleto(k); };
      var imprimir = function () { var c = previa(); Doc.imprimir(Doc.finiquito(emp, k, c.f, c.r, { conCalculo: d.conCalculo !== '0' }), false, nombre()); };
      U.$('#finPdf', cont).onclick = imprimir;
      U.$('#finXls', cont).onclick = function () { var c = previa(); X.finiquito(emp, k, c.f, c.r); };
      U.$('#finVer', cont).onclick = function () {
        var c = previa();
        Visor.abrir({ titulo: nombre(), vistas: [{ nombre: 'Finiquito', html: Doc.finiquito(emp, k, c.f, c.r, { conCalculo: d.conCalculo !== '0' }) }], acciones: [{ texto: 'Imprimir / PDF', icono: 'imprimir', primario: true, fn: imprimir }] });
      };
      U.$('#finGuardar', cont).onclick = function () {
        var c = previa();
        var guardar = function (marcar) {
          var kk = D.empleado(k.id);
          kk.finiquito = { datos: Object.assign({}, d), guardadoEn: new Date().toISOString(), guardadoPor: (N.usuario() || {}).email || '', liquido: c.r.liquido };
          if (marcar) { kk.estado = 'RETIRADO'; kk.fechaRetiro = d.fechaRetiro; kk.motivoRetiro = A_FICHA[d.motivo] || kk.motivoRetiro; }
          D.guardarEmpleado(kk); k = kk; U.aviso('Finiquito guardado' + (marcar ? ' y trabajador marcado como retirado' : ''));
          V.finiquitos(cont, k.id);
        };
        if ((k.estado || 'ACTIVO') !== 'RETIRADO' || k.fechaRetiro !== d.fechaRetiro) {
          U.modal('Guardar finiquito', '<p>En Personal, <b>' + e(U.nombreCompleto(k)) + '</b> figura ' + ((k.estado || 'ACTIVO') === 'RETIRADO' ? 'retirado con otra fecha (' + U.fecha(k.fechaRetiro) + ')' : '<b>activo</b>') +
            '.</p><p style="margin-top:10px">¿Lo marco como <b>RETIRADO</b> desde el <b>' + U.fecha(d.fechaRetiro) + '</b>? Así ya no entra en las planillas siguientes.</p>', [
            { texto: 'Solo guardar el finiquito', clase: 'btn', accion: function () { guardar(false); } },
            { texto: 'Sí, marcar como retirado', clase: 'btn btn-primario', accion: function () { guardar(true); } }
          ]);
        } else guardar(false);
      };
      var b = U.$('#finBorrar', cont);
      if (b) b.onclick = function () {
        U.confirmar('Borrar finiquito', '¿Borrar el finiquito guardado de ' + e(U.nombreCompleto(k)) + '? Los datos del trabajador no cambian.', 'Borrar', function () {
          var kk = D.empleado(k.id); delete kk.finiquito; D.guardarEmpleado(kk); U.aviso('Finiquito borrado'); V.finiquitos(cont, k.id);
        }, true);
      };
    };
    pintarCampos(); acciones(); previa();
    var leer = function () { var x = leerForm(U.$('#finCampos', cont)); Object.assign(d, x); };
    fF.addEventListener('input', function (ev) { if (ev.target.name === 'emp') return; leer(); previa(); });
    fF.addEventListener('change', function (ev) {
      if (ev.target.name === 'emp') return;
      leer();
      /* Cambian los meses del promedio y los valores automáticos: se vuelven a pintar las casillas */
      if (/^(fechaRetiro|fechaIngreso|motivo|aguinaldoPagado)$/.test(ev.target.name)) {
        if (ev.target.name === 'fechaRetiro') { d.m0 = d.m1 = d.m2 = ''; }
        pintarCampos();
      }
      previa();
    });
  };

  global.Tramites = { mesesBase: mesesBase, calcular: calcular };
})(window);
