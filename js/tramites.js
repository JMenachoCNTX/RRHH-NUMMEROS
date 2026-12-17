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

  /* =========================================================
     CARTAS Y DOCUMENTOS (versión 42)
     Cada documento emitido queda en el trabajador: empleado.cartas = [{ id, tipo, fecha, numero, datos, texto, guardadoEn, guardadoPor }]
     ========================================================= */
  var INC16 = [['a', 'a) Perjuicio material causado con intención en los instrumentos de trabajo'], ['b', 'b) Revelación de secretos industriales'],
    ['c', 'c) Omisiones o imprudencias que afecten a la seguridad o higiene industrial'], ['d', 'd) Inasistencia injustificada de más de seis días continuos'],
    ['e', 'e) Incumplimiento total o parcial del contrato de trabajo'], ['f', 'f) Robo o hurto por el trabajador'],
    ['g', 'Vías de hecho, injurias o conducta inmoral en el trabajo (D.S. 224, art. 9)'], ['h', 'Abuso de confianza (D.S. 224, art. 9)']];
  var TIPOS_MEMO = ['Llamada de atención', 'Primera llamada de atención', 'Segunda llamada de atención', 'Tercera y última llamada de atención', 'Felicitación'];

  function ciDe(k) { return (k.ci || '') + (k.complemento ? '-' + k.complemento : '') + (k.expedido ? ' ' + k.expedido : ''); }
  function trato(k) { return k.sexo === 'F' ? 'Señora' : 'Señor'; }
  function fl(iso) { return iso ? Doc.fechaLarga(iso) : '____ de __________ de ______'; }
  function diasHabiles(desde, hasta) {
    var a = Calc.aFecha(desde), b = Calc.aFecha(hasta), n = 0; if (!a || !b || b < a) return 0;
    for (var d = new Date(a); d <= b; d.setDate(d.getDate() + 1)) if (d.getDay() !== 0 && d.getDay() !== 6) n++;
    return n;
  }
  function numeroMemo(emp, anio, excluirId) {
    var n = 0;
    D.empleados(emp.id).forEach(function (x) { (x.cartas || []).forEach(function (c) { if (c.tipo === 'memo' && String(c.fecha || '').slice(0, 4) === String(anio) && c.id !== excluirId) n = Math.max(n, c.numero || 0); }); });
    return n + 1;
  }

  /* Cada tipo: nombre, ícono, quién firma, campos propios, valores iniciales y texto automático */
  var TIPOS = {
    renuncia: { nombre: 'Carta de renuncia', icono: 'editar', ayuda: 'La firma el trabajador. Es su retiro voluntario.',
      ini: function (k) { return { fechaUltimo: k.fechaRetiro || '' }; },
      campos: function (d) { return campo('Último día de trabajo', 'fechaUltimo', d.fechaUltimo, 'date') + campo('Motivo (opcional)', 'motivoTexto', d.motivoTexto, 'text', { ph: 'Ej. motivos personales' }); },
      armar: function (emp, k, d) {
        return { titulo: 'Carta de renuncia', ref: 'Renuncia voluntaria',
          destinatario: [trato({}) + '(a):', U.mayus(emp.representante || ''), emp.cargoRepresentante || 'Representante Legal', U.mayus(emp.razonSocial), 'Presente.-'],
          texto: 'De mi mayor consideración:\n\nMediante la presente, yo, **' + U.mayus(U.nombreCompleto(k)) + '**, con C.I. N° ' + ciDe(k) + ', que trabajo en la empresa desde el ' + fl(k.fechaIngreso) +
            ' en el cargo de ' + (k.cargo || '') + ', presento mi **renuncia voluntaria** a dicho cargo' + (d.motivoTexto ? ' por ' + d.motivoTexto : '') + ', siendo mi último día de trabajo el **' + fl(d.fechaUltimo) + '**.' +
            '\n\nSolicito que se me paguen los beneficios sociales que me corresponden (finiquito), de acuerdo con la Ley General del Trabajo y sus disposiciones reglamentarias.' +
            '\n\nAgradezco la oportunidad de haber formado parte de la empresa.\n\nSin otro particular, saludo a usted atentamente.',
          firmas: [{ nombre: U.nombreCompleto(k), l1: 'C.I. ' + ciDe(k), l2: k.cargo || '' }], copia: 'Recibido por la empresa: ____________________   Fecha: ____/____/________' };
      } },
    aceptacion: { nombre: 'Aceptación de renuncia', icono: 'certificado', ayuda: 'La empresa responde a la carta de renuncia.',
      ini: function (k) { return { fechaRenuncia: '', fechaUltimo: k.fechaRetiro || '' }; },
      campos: function (d) { return campo('Fecha de la carta de renuncia', 'fechaRenuncia', d.fechaRenuncia, 'date') + campo('Último día de trabajo', 'fechaUltimo', d.fechaUltimo, 'date'); },
      armar: function (emp, k, d) {
        return { titulo: 'Aceptación de renuncia', ref: 'Aceptación de renuncia',
          destinatario: [trato(k) + ':', U.mayus(U.nombreCompleto(k)), 'C.I. ' + ciDe(k), k.cargo || '', 'Presente.-'],
          texto: 'De nuestra consideración:\n\nAcusamos recibo de su carta de renuncia' + (d.fechaRenuncia ? ' de fecha ' + fl(d.fechaRenuncia) : '') + ', mediante la cual comunica su retiro voluntario de **' + U.mayus(emp.razonSocial) + '**.' +
            '\n\nLa empresa **acepta su renuncia**, siendo su último día de trabajo el **' + fl(d.fechaUltimo) + '**. Sus beneficios sociales (finiquito) le serán pagados dentro de los 15 días calendario siguientes a su retiro, conforme al D.S. 28699.' +
            '\n\nLe pedimos devolver los bienes, equipos y credenciales de la empresa que estén a su cargo hasta su último día de trabajo.' +
            '\n\nAgradecemos los servicios prestados y le deseamos éxito en sus futuras actividades.\n\nAtentamente,',
          firmas: [{ nombre: emp.representante, l1: emp.cargoRepresentante || 'Representante Legal', l2: U.mayus(emp.razonSocial) }, { nombre: U.nombreCompleto(k), l1: 'Recibí conforme', l2: 'Fecha: ____/____/________' }] };
      } },
    despido: { nombre: 'Carta de retiro (despido)', icono: 'borrar', ayuda: 'Retiro decidido por la empresa. Si hay causa del Art. 16, revísalo antes con el abogado.',
      ini: function (k) { return { causa: 'SIN', fechaUltimo: k.fechaRetiro || U.hoyIso(), hechos: '' }; },
      campos: function (d) {
        return campo('Motivo', 'causa', d.causa, 'select', { ancho: true, opciones: [['SIN', 'Sin causa justificada (se paga desahucio e indemnización)']].concat(INC16.map(function (x) { return [x[0], 'Art. 16 · ' + x[1]]; })) }) +
          campo('Último día de trabajo', 'fechaUltimo', d.fechaUltimo, 'date') +
          (d.causa !== 'SIN' ? campo('¿Qué pasó? (hechos, fechas)', 'hechos', d.hechos, 'textarea', { ancho: true }) : '');
      },
      armar: function (emp, k, d) {
        var inc = INC16.find(function (x) { return x[0] === d.causa; });
        var cuerpo = d.causa === 'SIN'
          ? 'Por la presente le comunicamos que la empresa ha decidido **dar por concluida la relación laboral** con usted, siendo su último día de trabajo el **' + fl(d.fechaUltimo) + '**.' +
            '\n\nDe acuerdo con la Ley General del Trabajo, se le pagará el **desahucio** (tres sueldos), la **indemnización** por tiempo de servicio y los demás beneficios que le correspondan (aguinaldo, vacación y sueldos pendientes), dentro de los 15 días calendario siguientes a su retiro.'
          : 'Por la presente le comunicamos que la empresa ha decidido **dar por concluida la relación laboral** con usted a partir del **' + fl(d.fechaUltimo) + '**, por haber incurrido en la causal prevista en el **Art. 16 de la Ley General del Trabajo**, inciso ' + (inc ? inc[1] : '') + '.' +
            (d.hechos ? '\n\nLos hechos son los siguientes: ' + d.hechos : '') +
            '\n\nPor tratarse de una causal legal, no corresponde el pago de desahucio ni de indemnización. Se le pagarán los derechos adquiridos (aguinaldo, vacación y sueldos pendientes) en su finiquito.';
        return { titulo: 'Comunicación de retiro', ref: 'Conclusión de la relación laboral',
          destinatario: [trato(k) + ':', U.mayus(U.nombreCompleto(k)), 'C.I. ' + ciDe(k), k.cargo || '', 'Presente.-'],
          texto: 'De nuestra consideración:\n\n' + cuerpo + '\n\nLe pedimos devolver los bienes, equipos y credenciales de la empresa que estén a su cargo.\n\nAtentamente,',
          firmas: [{ nombre: emp.representante, l1: emp.cargoRepresentante || 'Representante Legal', l2: U.mayus(emp.razonSocial) }, { nombre: U.nombreCompleto(k), l1: 'Recibí conforme', l2: 'Fecha: ____/____/________' }],
          copia: 'c.c.: File personal' };
      } },
    memo: { nombre: 'Memorándum', icono: 'mensaje', ayuda: 'Llamada de atención (o felicitación). Lleva número correlativo por año.',
      ini: function () { return { tipoMemo: 'Llamada de atención', fechaHecho: '', hechos: '' }; },
      campos: function (d) {
        return campo('Tipo', 'tipoMemo', d.tipoMemo, 'select', { opciones: TIPOS_MEMO }) + campo('Fecha del hecho', 'fechaHecho', d.fechaHecho, 'date') +
          campo('¿Qué pasó?', 'hechos', d.hechos, 'textarea', { ancho: true, ph: 'Ej. llegó 40 minutos tarde sin aviso' });
      },
      armar: function (emp, k, d, extra) {
        var felic = d.tipoMemo === 'Felicitación';
        return { titulo: 'Memorándum', memo: { de: (emp.representante || '') + ' — ' + (emp.cargoRepresentante || 'Representante Legal'), a: U.mayus(U.nombreCompleto(k)) + ' — ' + (k.cargo || '') },
          cite: 'RRHH/MEM N° ' + String(extra.numero).padStart(3, '0') + '/' + String(d.fecha || U.hoyIso()).slice(0, 4), ref: d.tipoMemo,
          texto: felic
            ? 'Por medio del presente, la empresa le hace llegar una **felicitación** por ' + (d.hechos || '______') + (d.fechaHecho ? ' (' + fl(d.fechaHecho) + ')' : '') + '.\n\nEste reconocimiento queda registrado en su file personal. ¡Gracias por su compromiso!'
            : 'Por medio del presente, se le hace una **' + d.tipoMemo.toLowerCase() + '** por el siguiente hecho' + (d.fechaHecho ? ', ocurrido el ' + fl(d.fechaHecho) : '') + ':\n\n' + (d.hechos || '______') +
              '\n\nEsta conducta no cumple con sus obligaciones laborales ni con las normas internas de la empresa. Se le pide no volver a incurrir en ella; en caso contrario, la empresa tomará las medidas que correspondan de acuerdo con la Ley General del Trabajo.' +
              '\n\nUna copia de este memorándum queda archivada en su file personal.',
          firmas: [{ nombre: emp.representante, l1: emp.cargoRepresentante || 'Representante Legal', l2: U.mayus(emp.razonSocial) }, { nombre: U.nombreCompleto(k), l1: 'Recibí conforme', l2: 'Fecha: ____/____/________' }],
          copia: 'c.c.: File personal' };
      } },
    tercero: { nombre: 'Pago a un tercero', icono: 'banco', ayuda: 'El trabajador autoriza que su sueldo se deposite a otra persona.',
      ini: function (k) { return { tNombre: k.terceroNombre || '', tCi: k.terceroCi || '', tBanco: k.terceroBanco || '', tCuenta: k.terceroCuenta || '', parentesco: '', desde: '' }; },
      campos: function (d) {
        return campo('Nombre del tercero', 'tNombre', d.tNombre) + campo('C.I. del tercero', 'tCi', d.tCi) + campo('Parentesco o relación', 'parentesco', d.parentesco, 'text', { ph: 'Ej. esposa, hermano' }) +
          campo('Banco', 'tBanco', d.tBanco) + campo('N° de cuenta', 'tCuenta', d.tCuenta) + campo('Desde (mes)', 'desde', d.desde, 'text', { ph: 'Ej. enero 2027' });
      },
      armar: function (emp, k, d) {
        return { titulo: 'Solicitud de pago a tercero', ref: 'Solicitud y autorización de pago a un tercero',
          destinatario: [trato({}) + '(a):', U.mayus(emp.representante || ''), emp.cargoRepresentante || 'Representante Legal', U.mayus(emp.razonSocial), 'Presente.-'],
          texto: 'De mi consideración:\n\nYo, **' + U.mayus(U.nombreCompleto(k)) + '**, con C.I. N° ' + ciDe(k) + ', que trabajo en la empresa en el cargo de ' + (k.cargo || '') + ', **solicito y autorizo** que mi sueldo y demás pagos' +
            (d.desde ? ', a partir de ' + d.desde + ',' : '') + ' se depositen en la siguiente cuenta:\n\nTitular: **' + U.mayus(d.tNombre || '______') + '**' + (d.parentesco ? ' (' + d.parentesco + ')' : '') + '\nC.I.: ' + (d.tCi || '______') + '\nBanco: ' + (d.tBanco || '______') + '\nN° de cuenta: ' + (d.tCuenta || '______') +
            '\n\nDeclaro que los pagos depositados en esa cuenta se consideran hechos a mi persona y libero a la empresa de cualquier reclamo por ese motivo. Mis boletas de pago, aportes y demás registros seguirán a mi nombre. Esta autorización vale hasta que yo la anule por escrito.' +
            '\n\nAtentamente,',
          firmas: [{ nombre: U.nombreCompleto(k), l1: 'C.I. ' + ciDe(k), l2: 'Trabajador(a)' }, { nombre: d.tNombre, l1: 'C.I. ' + (d.tCi || ''), l2: 'Titular de la cuenta' }],
          copia: 'Adjuntar fotocopia del C.I. de ambos. Recibido por la empresa: ____________________' };
      } },
    vacacion: { nombre: 'Vacación', icono: 'historial', ayuda: 'Solicitud y autorización de vacación. Se cuentan días hábiles (lunes a viernes).',
      ini: function () { return { desde: '', hasta: '', dias: '', gestion: String(new Date().getFullYear()) }; },
      campos: function (d) {
        return campo('Desde', 'desde', d.desde, 'date') + campo('Hasta', 'hasta', d.hasta, 'date') +
          num('Días hábiles', 'dias', d.dias, diasHabiles(d.desde, d.hasta)) + campo('Gestión', 'gestion', d.gestion, 'text', { ph: 'Ej. 2025-2026' }) +
          campo('Vuelve a trabajar el', 'retorno', d.retorno, 'date');
      },
      armar: function (emp, k, d) {
        var dias = vacio(d.dias) ? diasHabiles(d.desde, d.hasta) : Calc.num(d.dias);
        return { titulo: 'Vacación', tituloCentro: 'Solicitud y autorización de vacación',
          texto: 'Yo, **' + U.mayus(U.nombreCompleto(k)) + '**, con C.I. N° ' + ciDe(k) + ', cargo ' + (k.cargo || '') + ', solicito hacer uso de mi vacación de la gestión ' + (d.gestion || '') + ' por **' + dias + ' día(s) hábil(es)**, desde el **' + fl(d.desde) + '** hasta el **' + fl(d.hasta) + '**' +
            (d.retorno ? ', debiendo volver a mi trabajo el ' + fl(d.retorno) : '') + '.\n\nLa empresa autoriza la vacación en las fechas indicadas.',
          firmas: [{ nombre: U.nombreCompleto(k), l1: 'C.I. ' + ciDe(k), l2: 'Solicitante' }, { nombre: emp.representante, l1: 'Autorizado', l2: emp.cargoRepresentante || 'Representante Legal' }] };
      } },
    anticipo: { nombre: 'Anticipo o préstamo', icono: 'boleta', ayuda: 'El trabajador pide un anticipo y autoriza que se descuente de su sueldo en cuotas.',
      ini: function () { return { monto: '', cuotas: '1', desde: '', motivo: '' }; },
      campos: function (d) {
        return num('Monto (Bs)', 'monto', d.monto, null) + num('Cuotas', 'cuotas', d.cuotas, 1) + campo('Primera cuota en la planilla de', 'desde', d.desde, 'text', { ph: 'Ej. enero 2027' }) +
          campo('Motivo (opcional)', 'motivo', d.motivo, 'text', { ancho: true });
      },
      armar: function (emp, k, d) {
        var m = Calc.num(d.monto), n = Math.max(1, Math.round(Calc.num(d.cuotas) || 1)), cuota = Calc.r2(m / n);
        return { titulo: 'Anticipo', tituloCentro: 'Solicitud de anticipo y autorización de descuento',
          texto: 'Yo, **' + U.mayus(U.nombreCompleto(k)) + '**, con C.I. N° ' + ciDe(k) + ', cargo ' + (k.cargo || '') + ', solicito a **' + U.mayus(emp.razonSocial) + '** un anticipo de **Bs ' + bs(m) + '** (' + Calc.numeroALetras(m).toLowerCase() + ')' + (d.motivo ? ' para ' + d.motivo : '') + '.' +
            '\n\nAutorizo que este monto se descuente de mi sueldo en **' + n + ' cuota(s) mensual(es) de Bs ' + bs(cuota) + '**' + (d.desde ? ', a partir de la planilla de ' + d.desde : '') + '. Si dejo de trabajar antes de terminar de pagar, autorizo que el saldo se descuente de mi finiquito.' +
            '\n\nRecibí conforme el importe indicado.',
          firmas: [{ nombre: U.nombreCompleto(k), l1: 'C.I. ' + ciDe(k), l2: 'Solicitante' }, { nombre: emp.representante, l1: 'Autorizado', l2: emp.cargoRepresentante || 'Representante Legal' }] };
      } },
    incremento: { nombre: 'Incremento salarial', icono: 'grafico', ayuda: 'Comunica el nuevo sueldo básico al trabajador.',
      ini: function (k) { return { nuevo: '', desde: '', norma: '' }; },
      campos: function (d, k) {
        return num('Nuevo sueldo básico (Bs)', 'nuevo', d.nuevo, null, { ayuda: 'Sueldo actual: Bs ' + bs(k.sueldoBasico) }) + campo('Desde', 'desde', d.desde, 'date') +
          campo('Por (opcional)', 'norma', d.norma, 'text', { ancho: true, ph: 'Ej. el incremento salarial del D.S. N° ____ de la gestión 2027' });
      },
      armar: function (emp, k, d) {
        var ant = Calc.num(k.sueldoBasico), nu = Calc.num(d.nuevo), pct = ant ? Calc.r2((nu / ant - 1) * 100) : 0;
        return { titulo: 'Incremento salarial', ref: 'Comunicación de incremento salarial',
          destinatario: [trato(k) + ':', U.mayus(U.nombreCompleto(k)), 'C.I. ' + ciDe(k), k.cargo || '', 'Presente.-'],
          texto: 'De nuestra consideración:\n\nNos complace comunicarle que, a partir del **' + fl(d.desde) + '**' + (d.norma ? ' y de acuerdo con ' + d.norma : '') + ', su haber básico mensual será de **Bs ' + bs(nu) + '** (' + Calc.numeroALetras(nu).toLowerCase() + '), ' +
            'en lugar de Bs ' + bs(ant) + (pct > 0 ? ' (un incremento del ' + String(pct).replace('.', ',') + ' %)' : '') + '.\n\nLos aportes y descuentos de ley se calcularán sobre el nuevo sueldo.\n\nAgradecemos su compromiso con la empresa.\n\nAtentamente,',
          firmas: [{ nombre: emp.representante, l1: emp.cargoRepresentante || 'Representante Legal', l2: U.mayus(emp.razonSocial) }, { nombre: U.nombreCompleto(k), l1: 'Recibí conforme', l2: 'Fecha: ____/____/________' }] };
      } },
    noadeudo: { nombre: 'Constancia de no adeudo', icono: 'candado', ayuda: 'La empresa certifica que el trabajador no le debe nada (útil al retirarse).',
      ini: function () { return {}; },
      campos: function () { return ''; },
      armar: function (emp, k, d) {
        var ret = (k.estado || 'ACTIVO') === 'RETIRADO';
        return { titulo: 'Constancia de no adeudo', tituloCentro: 'Constancia de no adeudo',
          texto: 'Por la presente, **' + U.mayus(emp.razonSocial) + '** hace constar que ' + (k.sexo === 'F' ? 'la señora' : 'el señor') + ' **' + U.mayus(U.nombreCompleto(k)) + '**, con C.I. N° ' + ciDe(k) + ', que ' + (ret ? 'trabajó' : 'trabaja') + ' en el cargo de ' + (k.cargo || '') +
            ' desde el ' + fl(k.fechaIngreso) + (ret && k.fechaRetiro ? ' hasta el ' + fl(k.fechaRetiro) : '') + ', **no tiene deudas pendientes** con la empresa a la fecha (anticipos, préstamos, bienes, equipos u otros).' +
            '\n\nSe extiende la presente a solicitud ' + (k.sexo === 'F' ? 'de la interesada' : 'del interesado') + ', para los fines que estime convenientes.',
          firmas: [{ nombre: emp.representante, l1: emp.cargoRepresentante || 'Representante Legal', l2: U.mayus(emp.razonSocial) }] };
      } }
  };
  var ORDEN = ['renuncia', 'aceptacion', 'despido', 'memo', 'tercero', 'vacacion', 'anticipo', 'incremento', 'noadeudo'];

  function armarCarta(emp, k, d, idReg) {
    var t = TIPOS[d.tipo];
    var numero = d.tipo === 'memo' ? (d.numero || numeroMemo(emp, String(d.fecha || U.hoyIso()).slice(0, 4), idReg)) : null;
    var c = t.armar(emp, k, d, { numero: numero });
    c.numero = numero;
    c.lugarFecha = (d.lugar || 'Santa Cruz de la Sierra') + ', ' + fl(d.fecha || U.hoyIso());
    c.fechaCorta = U.fecha(d.fecha || U.hoyIso());
    if (d.textoManual) c.texto = d.textoManual;
    return c;
  }

  V.cartas = function (cont, idEmp, idReg) {
    var emp = D.empresaActiva(); if (!emp) { cont.innerHTML = H.sinEmpresa(); return; }
    var todos = D.empleados().slice().sort(function (a, b) { return U.nombreCompleto(a).localeCompare(U.nombreCompleto(b), 'es'); });
    var k = (idEmp && D.empleado(idEmp)) || null;
    var reg = k && idReg ? (k.cartas || []).find(function (c) { return c.id === idReg; }) : null;
    var d = reg ? Object.assign({}, reg.datos, { numero: reg.numero }) : { tipo: V.cartas._tipo || 'renuncia', fecha: U.hoyIso(), lugar: 'Santa Cruz de la Sierra' };
    if (!reg && k) Object.assign(d, TIPOS[d.tipo].ini(k));
    var h = '<section class="portada" style="background-image:url(assets/fotos/contrato-euclides-oscuro.jpg);min-height:200px"><div class="txt"><span class="kicker">Documentos del personal</span>' +
      '<h1 style="font-size:clamp(30px,3.6vw,44px)">Cartas y documentos</h1><p>Renuncia, despido, memorándum, vacación, anticipos y más: elige, completa, revisa el texto y descárgalo en PDF.</p></div></section>';
    /* Historial de toda la empresa */
    var hist = [];
    todos.forEach(function (x) { (x.cartas || []).forEach(function (c) { hist.push({ k: x, c: c }); }); });
    hist.sort(function (a, b) { return String(b.c.guardadoEn || '').localeCompare(String(a.c.guardadoEn || '')); });
    var opc = [['', '— Elegir —']].concat(todos.map(function (x) { return [x.id, U.nombreCompleto(x) + ((x.estado || 'ACTIVO') === 'RETIRADO' ? ' (retirado)' : '')]; }));
    h += '<div class="rejilla r2" style="align-items:start;margin-top:18px"><div class="tarjeta">' +
      '<p class="peq" style="margin-bottom:8px"><b>¿Qué documento?</b></p><div class="tipos-carta" id="tiposCarta">' +
      ORDEN.map(function (t) { return '<button type="button" data-tipo="' + t + '" aria-selected="' + (d.tipo === t) + '">' + ic(TIPOS[t].icono) + TIPOS[t].nombre + '</button>'; }).join('') + '</div>' +
      '<p class="suave peq" style="margin:10px 0 14px" id="ayudaCarta">' + e(TIPOS[d.tipo].ayuda) + '</p>' +
      '<form class="form" id="fCarta" autocomplete="off">' + campo('Trabajador', 'emp', k ? k.id : '', 'select', { ancho: true, opciones: opc }) + '<div class="ancho" id="cartaCampos"></div></form>' +
      '<div class="acciones" style="margin-top:14px" id="cartaAcc"></div></div><div class="vista-previa" id="cartaPrev"></div></div>' +
      '<div class="tarjeta" style="margin-top:18px"><h3>Documentos emitidos</h3><p class="suave peq" style="margin-bottom:10px">Se guardan al imprimir. «Abrir» los vuelve a mostrar para reimprimir o corregir.</p>' +
      (hist.length ? '<div class="tabla-envoltura"><table class="tabla" data-sin-total><thead><tr><th>Fecha</th><th>Documento</th><th>Trabajador</th><th>Detalle</th><th></th></tr></thead><tbody>' +
        hist.map(function (x) {
          var t = TIPOS[x.c.tipo] || { nombre: x.c.tipo };
          return '<tr><td>' + U.fecha(x.c.fecha) + '</td><td>' + e(t.nombre) + (x.c.numero ? ' N° ' + String(x.c.numero).padStart(3, '0') : '') + '</td><td>' + e(U.nombreCompleto(x.k)) + '</td><td class="suave">' + e(x.c.resumen || '') +
            '</td><td><a class="btn btn-sm" href="#/cartas/' + x.k.id + '/' + x.c.id + '">' + ic('ojo') + 'Abrir</a></td></tr>';
        }).join('') + '</tbody></table></div>' : '<p class="suave">Todavía no se emitió ningún documento.</p>') + '</div>';
    cont.innerHTML = h;
    var fC = U.$('#fCarta', cont);
    U.$('select[name=emp]', fC).onchange = function (ev) { location.hash = '#/cartas/' + ev.target.value; };
    U.$$('[data-tipo]', cont).forEach(function (b) {
      b.onclick = function () {
        V.cartas._tipo = b.dataset.tipo;
        if (reg) { location.hash = '#/cartas/' + (k ? k.id : ''); return; }
        d = { tipo: b.dataset.tipo, fecha: d.fecha, lugar: d.lugar };
        if (k) Object.assign(d, TIPOS[d.tipo].ini(k));
        U.$$('[data-tipo]', cont).forEach(function (z) { z.setAttribute('aria-selected', String(z === b)); });
        U.$('#ayudaCarta', cont).textContent = TIPOS[d.tipo].ayuda;
        if (k) { pintarCampos(); previa(); }
      };
    });
    if (!k) { U.$('#cartaPrev', cont).innerHTML = '<p class="suave" style="padding:20px;text-align:center">Elige un trabajador para preparar el documento.</p>'; return; }

    var textoAuto = function () { var x = Object.assign({}, d); delete x.textoManual; return armarCarta(emp, k, x, reg && reg.id).texto; };
    var pintarCampos = function () {
      U.$('#cartaCampos', cont).innerHTML = '<div class="form">' + TIPOS[d.tipo].campos(d, k) +
        campo('Fecha del documento', 'fecha', d.fecha, 'date') + campo('Lugar', 'lugar', d.lugar) +
        '<label class="campo ancho">Texto del documento <span class="ayuda">Puedes corregirlo aquí. Para poner algo en negrita, enciérralo entre **dos asteriscos**. Deja una línea en blanco entre párrafos.</span>' +
        '<textarea name="texto">' + e(d.textoManual || textoAuto()) + '</textarea></label>' +
        '<div class="ancho" id="cartaManual"' + (d.textoManual ? '' : ' hidden') + '><div class="alerta aviso"><span>Cambiaste el texto a mano: los datos de arriba ya no lo actualizan. <button type="button" class="btn btn-sm" id="cartaAuto">Volver al texto automático</button></span></div></div></div>';
      var b = U.$('#cartaAuto', cont);
      if (b) b.onclick = function () { delete d.textoManual; pintarCampos(); previa(); };
    };
    var previa = function () {
      var c = armarCarta(emp, k, d, reg && reg.id);
      U.$('#cartaPrev', cont).innerHTML = Doc.carta(emp, c);
      H.ajustarPrevia(U.$('#cartaPrev', cont));
      return c;
    };
    var resumen = function () {
      if (d.tipo === 'memo') return d.tipoMemo + (d.fechaHecho ? ' · ' + U.fecha(d.fechaHecho) : '');
      if (d.tipo === 'vacacion') { var c = vacio(d.dias) ? diasHabiles(d.desde, d.hasta) : Calc.num(d.dias); return c + ' día(s) hábil(es) · ' + U.fecha(d.desde) + ' al ' + U.fecha(d.hasta); }
      if (d.tipo === 'anticipo') return 'Bs ' + bs(d.monto) + ' en ' + (d.cuotas || 1) + ' cuota(s)' + (d.desde ? ' desde ' + d.desde : '');
      if (d.tipo === 'incremento') return 'Nuevo básico Bs ' + bs(d.nuevo) + (d.desde ? ' desde ' + U.fecha(d.desde) : '');
      if (d.tipo === 'despido') return d.causa === 'SIN' ? 'Sin causa' : 'Art. 16 inciso ' + d.causa;
      if (d.fechaUltimo) return 'Último día ' + U.fecha(d.fechaUltimo);
      return '';
    };
    var guardarRegistro = function (c) {
      var kk = D.empleado(k.id); kk.cartas = kk.cartas || [];
      var datos = Object.assign({}, d); delete datos.numero;
      var x = { id: reg ? reg.id : U.id(), tipo: d.tipo, fecha: d.fecha, numero: c.numero || undefined, datos: datos, resumen: resumen(),
        guardadoEn: new Date().toISOString(), guardadoPor: (N.usuario() || {}).email || '' };
      var i = kk.cartas.findIndex(function (z) { return z.id === x.id; });
      if (i >= 0) kk.cartas[i] = x; else kk.cartas.push(x);
      D.guardarEmpleado(kk); k = kk; reg = x;
    };
    var nombreArch = function (c) { return TIPOS[d.tipo].nombre + (c.numero ? ' ' + String(c.numero).padStart(3, '0') : '') + ' - ' + U.nombreCompleto(k); };
    U.$('#cartaAcc', cont).innerHTML = '<button class="btn btn-primario" id="cartaPdf">' + ic('imprimir') + 'Imprimir / PDF</button><button class="btn" id="cartaVer">' + ic('ojo') + 'Ver en grande</button>' +
      (reg ? '<a class="btn" href="#/cartas/' + k.id + '">' + ic('mas') + 'Nuevo documento</a><button class="btn btn-fantasma" id="cartaBorrar">' + ic('borrar') + 'Quitar del historial</button>' : '');
    var imprimir = function () {
      var c = previa();
      if (!N.soloLectura || !N.soloLectura()) { guardarRegistro(c); }
      Doc.imprimir(Doc.carta(emp, c), false, nombreArch(c));
      setTimeout(function () { if (location.hash.indexOf(reg.id) < 0) location.hash = '#/cartas/' + k.id + '/' + reg.id; }, 1500);
    };
    U.$('#cartaPdf', cont).onclick = imprimir;
    U.$('#cartaVer', cont).onclick = function () { var c = previa(); Visor.abrir({ titulo: nombreArch(c), vistas: [{ nombre: TIPOS[d.tipo].nombre, html: Doc.carta(emp, c) }], acciones: [{ texto: 'Imprimir / PDF', icono: 'imprimir', primario: true, fn: imprimir }] }); };
    var bB = U.$('#cartaBorrar', cont);
    if (bB) bB.onclick = function () {
      U.confirmar('Quitar del historial', '¿Quitar este documento del historial de ' + e(U.nombreCompleto(k)) + '? (Si ya lo imprimiste, el papel sigue valiendo.)', 'Quitar', function () {
        var kk = D.empleado(k.id); kk.cartas = (kk.cartas || []).filter(function (z) { return z.id !== reg.id; }); D.guardarEmpleado(kk); location.hash = '#/cartas/' + k.id;
      }, true);
    };
    pintarCampos(); previa();
    fC.addEventListener('input', function (ev) {
      if (ev.target.name === 'emp') return;
      if (ev.target.name === 'texto') { d.textoManual = ev.target.value; U.$('#cartaManual', cont).hidden = false; previa(); return; }
      Object.assign(d, leerForm(U.$('#cartaCampos', cont))); delete d.texto;
      if (!d.textoManual) U.$('textarea[name=texto]', cont).value = textoAuto();
      previa();
    });
    fC.addEventListener('change', function (ev) {
      if (ev.target.name === 'causa' || ev.target.name === 'desde' || ev.target.name === 'hasta') {
        Object.assign(d, leerForm(U.$('#cartaCampos', cont))); delete d.texto; pintarCampos(); previa();
      }
    });
  };
  V.cartas.TIPOS = TIPOS;
  V.cartas.diasHabiles = diasHabiles;

  global.Tramites = { mesesBase: mesesBase, calcular: calcular };
})(window);
