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

  var fmtFin = 'nm';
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
    /* Solo personal ACTIVO: el finiquito se calcula y paga antes de marcarlo como retirado (versión 44).
       Un retirado solo aparece si es el que está abierto (desde «Finiquitos guardados»). */
    var elegibles = todos.filter(function (x) { return (x.estado || 'ACTIVO') !== 'RETIRADO' || (k && x.id === k.id); });
    var opc = [['', '— Elegir —']].concat(elegibles.map(function (x) { return [x.id, U.nombreCompleto(x) + ((x.estado || 'ACTIVO') === 'RETIRADO' ? ' (retirado)' : '') + (x.finiquito ? ' ✓ finiquito' : '')]; }));
    h += '<div class="rejilla r2" style="align-items:start;margin-top:18px"><div class="tarjeta"><form class="form" id="fFin" autocomplete="off">' +
      campo('Trabajador', 'emp', k ? k.id : '', 'select', { ancho: true, opciones: opc }) + '<div class="ancho" id="finCampos"></div></form>' +
      '<div class="acciones" style="margin-top:14px" id="finAcc"></div></div><div><div id="finAviso"></div>' +
      '<div class="pestanas fm-sel" id="finFmt"><button type="button" data-fmt="nm" aria-selected="' + (fmtFin === 'nm') + '">Formato NUMMEROS</button><button type="button" data-fmt="min" aria-selected="' + (fmtFin === 'min') + '">Formato Ministerio de Trabajo</button></div>' +
      '<div class="vista-previa" id="finPrev"></div></div></div>';
    cont.innerHTML = h;
    var fF = U.$('#fFin', cont);
    U.$('select[name=emp]', fF).onchange = function (ev) { location.hash = '#/finiquitos/' + ev.target.value; };
    if (!k) {
      U.$('#finPrev', cont).innerHTML = Relieve.vacio('finiquitos', 'Elige a la persona que se retira para calcular su finiquito.');
      U.$('#finFmt', cont).hidden = true;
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
      U.$('#finPrev', cont).innerHTML = fmtFin === 'min' ? Doc.finiquitoMinisterio(emp, k, c.f, c.r) : Doc.finiquito(emp, k, c.f, c.r, { conCalculo: d.conCalculo !== '0' });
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
        '<button class="btn" id="finPdf">' + ic('imprimir') + 'PDF NUMMEROS</button><button class="btn" id="finPdfMin">' + ic('gobierno') + 'PDF formato Ministerio</button><button class="btn" id="finXls">' + ic('excel') + 'Excel</button>' +
        '<button class="btn" id="finVer">' + ic('ojo') + 'Ver en grande</button>' +
        (k.finiquito ? '<button class="btn btn-fantasma" id="finBorrar">' + ic('borrar') + 'Borrar</button>' : '');
      var nombre = function () { return 'Finiquito - ' + U.nombreCompleto(k); };
      var imprimir = function () { var c = previa(); Doc.imprimir(Doc.finiquito(emp, k, c.f, c.r, { conCalculo: d.conCalculo !== '0' }), false, nombre()); };
      var imprimirMin = function () { var c = previa(); Doc.imprimir(Doc.finiquitoMinisterio(emp, k, c.f, c.r), false, nombre() + ' (formato Ministerio)'); };
      U.$('#finPdf', cont).onclick = imprimir;
      U.$('#finPdfMin', cont).onclick = imprimirMin;
      U.$('#finXls', cont).onclick = function () { var c = previa(); X.finiquito(emp, k, c.f, c.r); };
      U.$('#finVer', cont).onclick = function () {
        var c = previa();
        Visor.abrir({ titulo: nombre(), vistas: [{ nombre: 'Formato NUMMEROS', html: Doc.finiquito(emp, k, c.f, c.r, { conCalculo: d.conCalculo !== '0' }) }, { nombre: 'Formato Ministerio', html: Doc.finiquitoMinisterio(emp, k, c.f, c.r) }],
          acciones: [{ texto: 'PDF NUMMEROS', icono: 'imprimir', primario: true, fn: imprimir }, { texto: 'PDF Ministerio', icono: 'gobierno', fn: imprimirMin }] });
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
    U.$$('[data-fmt]', cont).forEach(function (b) {
      b.onclick = function () { fmtFin = b.dataset.fmt; U.$$('[data-fmt]', cont).forEach(function (z) { z.setAttribute('aria-selected', String(z === b)); }); previa(); };
    });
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
    contrato: { nombre: 'Contrato de trabajo', icono: 'libro', ayuda: 'Modelo general de contrato individual de trabajo (indefinido o a plazo fijo). Cuando llegue el formato de MTG se cambia el texto. Revísalo con el abogado antes de firmar.',
      ini: function (k) {
        return { modalidad: 'INDEFINIDO', inicio: k.fechaIngreso || U.hoyIso(), fin: '', funciones: '', lugarTrabajo: '', horario: k.horario || '', poder: '',
          estadoCivil: '', domicilio: '', nacionalidad: k.nacionalidad || 'boliviana', prueba: '1', ejemplares: 'tres' };
      },
      campos: function (d) {
        return campo('Modalidad', 'modalidad', d.modalidad, 'select', { opciones: [['INDEFINIDO', 'Plazo indefinido'], ['FIJO', 'Plazo fijo']] }) +
          campo('Fecha de inicio', 'inicio', d.inicio, 'date') + (d.modalidad === 'FIJO' ? campo('Fecha de conclusión', 'fin', d.fin, 'date', { ayuda: 'El plazo fijo no se puede renovar más de dos veces ni usarse para tareas propias y permanentes de la empresa (D.S. 16187).' }) : '') +
          (d.modalidad === 'INDEFINIDO' ? campo('¿Período de prueba de 3 meses?', 'prueba', d.prueba, 'select', { opciones: [['1', 'Sí'], ['0', 'No']] }) : '') +
          campo('Funciones del cargo', 'funciones', d.funciones, 'textarea', { ancho: true, ph: 'Ej. entregar pedidos a los clientes, cuidar la motocicleta y el equipo asignado, rendir cuentas del dinero cobrado…' }) +
          campo('Lugar de trabajo', 'lugarTrabajo', d.lugarTrabajo, 'text', { ph: 'Ej. ciudad de Santa Cruz de la Sierra' }) + campo('Horario', 'horario', d.horario, 'text', { ph: 'Ej. lunes a sábado de 08:00 a 16:00' }) +
          campo('Testimonio de poder de la representante', 'poder', d.poder, 'text', { ancho: true, ph: 'Ej. Testimonio N° 123/2024 de la Notaría N° 45 de Santa Cruz' }) +
          campo('Nacionalidad del trabajador', 'nacionalidad', d.nacionalidad) +
          campo('Estado civil', 'estadoCivil', d.estadoCivil, 'select', { opciones: ['', 'soltero(a)', 'casado(a)', 'divorciado(a)', 'viudo(a)'] }) +
          campo('Domicilio del trabajador', 'domicilio', d.domicilio, 'text', { ancho: true }) +
          campo('Ejemplares', 'ejemplares', d.ejemplares, 'select', { opciones: ['dos', 'tres', 'cuatro'] });
      },
      armar: function (emp, k, d) {
        var fijo = d.modalidad === 'FIJO', ord = ['PRIMERA', 'SEGUNDA', 'TERCERA', 'CUARTA', 'QUINTA', 'SEXTA', 'SÉPTIMA', 'OCTAVA', 'NOVENA', 'DÉCIMA', 'DÉCIMA PRIMERA', 'DÉCIMA SEGUNDA', 'DÉCIMA TERCERA'], n = 0;
        var cl = function (tit, txt) { return '**' + ord[n++] + ' (' + tit + ').-** ' + txt; };
        var sueldo = Calc.num(k.sueldoBasico);
        var partes = [
          'Conste por el presente documento privado, que con el solo reconocimiento de firmas podrá ser elevado a instrumento público, un **contrato individual de trabajo a plazo ' + (fijo ? 'fijo' : 'indefinido') + '**, de acuerdo con las siguientes cláusulas:',
          cl('DE LAS PARTES', 'Intervienen en la suscripción del presente contrato: **' + U.mayus(emp.razonSocial) + '**, con NIT ' + (emp.nit || '______') + ', con domicilio en ' + (emp.direccion || '______') +
            ', legalmente representada por ' + (emp.representante ? '**' + U.mayus(emp.representante) + '**' : '______') + (emp.ciRepresentante ? ', con C.I. N° ' + emp.ciRepresentante : '') +
            (d.poder ? ', en mérito al ' + d.poder : '') + ', que en adelante se denominará el **EMPLEADOR**; y por otra parte **' + U.mayus(U.nombreCompleto(k)) + '**, mayor de edad, hábil por derecho, de nacionalidad ' + (d.nacionalidad || '______') +
            (d.estadoCivil ? ', ' + d.estadoCivil : '') + ', con C.I. N° ' + ciDe(k) + (d.domicilio ? ', con domicilio en ' + d.domicilio : '') + ', que en adelante se denominará el **TRABAJADOR**.'),
          cl('DEL OBJETO', 'El EMPLEADOR contrata los servicios del TRABAJADOR para que desempeñe el cargo de **' + U.mayus(k.cargo || '______') + '**' +
            (d.funciones ? ', con las siguientes funciones: ' + d.funciones.replace(/\s*\n\s*/g, '; ').replace(/[.;\s]+$/, '') + '.' : '.') + ' Además, cumplirá las tareas afines a su cargo que le asigne su inmediato superior.'),
          cl('DEL PLAZO', fijo
            ? 'El presente contrato es a **plazo fijo**, desde el **' + fl(d.inicio) + '** hasta el **' + fl(d.fin) + '**, fecha en la que concluirá sin necesidad de aviso previo. Si al vencimiento el TRABAJADOR continúa prestando servicios sin un nuevo contrato, la relación se considerará por tiempo indefinido. Este contrato no podrá renovarse más de dos veces.'
            : 'El presente contrato es por **tiempo indefinido** y rige a partir del **' + fl(d.inicio) + '**.')]
        if (!fijo && d.prueba !== '0') partes.push(cl('DEL PERÍODO DE PRUEBA', 'Los primeros tres (3) meses de trabajo se consideran período de prueba, durante el cual cualquiera de las partes podrá dar por concluida la relación laboral, conforme al artículo 13 de la Ley General del Trabajo.'))
        partes = partes.concat([
          cl('DE LA REMUNERACIÓN', 'El TRABAJADOR percibirá un haber básico mensual de **Bs ' + bs(sueldo) + ' (' + Calc.numeroALetras(sueldo).toLowerCase() + ')**, pagado en forma mensual' +
            (k.banco && k.cuenta ? ' mediante depósito en su cuenta N° ' + k.cuenta + ' del ' + k.banco : ' mediante depósito en su cuenta bancaria') + '. A este monto se aplicarán los aportes y descuentos de ley (Gestora Pública, RC-IVA y otros que correspondan). El bono de antigüedad y las horas extra autorizadas se pagarán de acuerdo con la ley.'),
          cl('DE LA JORNADA Y LUGAR DE TRABAJO', 'El TRABAJADOR cumplirá su trabajo ' + (d.lugarTrabajo ? 'en ' + d.lugarTrabajo : 'en el lugar que le indique el EMPLEADOR') + (d.horario ? ', en el horario de ' + d.horario : '') +
            ', sin exceder las ocho (8) horas diarias ni las cuarenta y ocho (48) horas semanales, conforme al artículo 46 de la Ley General del Trabajo. Las horas extra solo se trabajarán con autorización previa del EMPLEADOR.'),
          cl('DE LAS OBLIGACIONES DEL TRABAJADOR', 'El TRABAJADOR se obliga a: a) cumplir sus funciones con responsabilidad, diligencia y honestidad; b) respetar el horario de trabajo y el reglamento interno; c) cuidar los bienes, equipos y materiales que se le entreguen y devolverlos al concluir la relación laboral; d) cumplir las normas de seguridad; e) guardar reserva sobre la información de la empresa y de sus clientes.'),
          cl('DE LAS OBLIGACIONES DEL EMPLEADOR', 'El EMPLEADOR se obliga a: a) pagar puntualmente la remuneración convenida; b) afiliar al TRABAJADOR a la Caja de Salud y a la Gestora Pública; c) otorgar los beneficios sociales de ley (aguinaldo, vacación, indemnización y otros); d) brindar las herramientas y condiciones necesarias para el trabajo.'),
          cl('DE LA CONFIDENCIALIDAD', 'El TRABAJADOR no podrá divulgar, durante ni después de la relación laboral, la información reservada de la empresa, de sus clientes o proveedores a la que tenga acceso por su trabajo.'),
          cl('DE LA CONCLUSIÓN DEL CONTRATO', 'El presente contrato concluirá por renuncia voluntaria, por mutuo acuerdo' + (fijo ? ', por vencimiento del plazo' : '') +
            ', por retiro del TRABAJADOR o por las causales del artículo 16 de la Ley General del Trabajo y del artículo 9 de su Decreto Reglamentario. Los beneficios sociales se pagarán conforme a ley.'),
          cl('DE LAS NORMAS APLICABLES', 'En todo lo que no esté previsto en el presente contrato, se aplicarán la Ley General del Trabajo, su Decreto Reglamentario y demás disposiciones laborales vigentes.'),
          cl('DE LA CONFORMIDAD', 'Ambas partes declaran su plena conformidad con todas y cada una de las cláusulas del presente contrato, comprometiéndose a su fiel cumplimiento, y lo firman en ' + (d.ejemplares || 'tres') + ' ejemplares de un mismo tenor, en ' + (d.lugar || 'Santa Cruz de la Sierra') + ', ' + fl(d.fecha || U.hoyIso()) + '.')
        ]);
        return { titulo: 'Contrato de trabajo', tituloCentro: 'Contrato individual de trabajo a plazo ' + (fijo ? 'fijo' : 'indefinido'), contrato: true, sinLugar: true,
          texto: partes.join('\n\n'),
          firmas: [{ nombre: emp.representante, l1: 'C.I. ' + (emp.ciRepresentante || ''), l2: 'EMPLEADOR · ' + U.mayus(emp.razonSocial) }, { nombre: U.nombreCompleto(k), l1: 'C.I. ' + ciDe(k), l2: 'TRABAJADOR' }] };
      } },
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
  var ORDEN = ['contrato', 'renuncia', 'aceptacion', 'despido', 'memo', 'tercero', 'vacacion', 'anticipo', 'incremento', 'noadeudo'];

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
    var d = reg ? Object.assign({}, reg.datos, { numero: reg.numero }) : { tipo: V.cartas._tipo || 'contrato', fecha: U.hoyIso(), lugar: 'Santa Cruz de la Sierra' };
    if (!reg && k) Object.assign(d, TIPOS[d.tipo].ini(k));
    var h = '<section class="portada" style="background-image:url(assets/fotos/contrato-euclides-oscuro.jpg);min-height:200px"><div class="txt"><span class="kicker">Documentos del personal</span>' +
      '<h1 style="font-size:clamp(30px,3.6vw,44px)">Contratos y cartas</h1><p>Contrato de trabajo, renuncia, despido, memorándum, vacación, anticipos y más: elige, completa, revisa el texto y descárgalo en PDF.</p></div></section>';
    /* Historial de toda la empresa */
    var hist = [];
    todos.forEach(function (x) { (x.cartas || []).forEach(function (c) { hist.push({ k: x, c: c }); }); });
    hist.sort(function (a, b) { return String(b.c.guardadoEn || '').localeCompare(String(a.c.guardadoEn || '')); });
    /* Solo personal ACTIVO (versión 46); un retirado solo aparece si se abre un documento suyo desde el historial */
    var opc = [['', '— Elegir —']].concat(todos.filter(function (x) { return (x.estado || 'ACTIVO') !== 'RETIRADO' || (k && x.id === k.id); })
      .map(function (x) { return [x.id, U.nombreCompleto(x) + ((x.estado || 'ACTIVO') === 'RETIRADO' ? ' (retirado)' : '')]; }));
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
        }).join('') + '</tbody></table></div>' : Relieve.vacio('cartas', 'Todavía no se emitió ningún documento.')) + '</div>';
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
    if (!k) { U.$('#cartaPrev', cont).innerHTML = Relieve.vacio('cartas', 'Elige un trabajador para preparar el documento.'); return; }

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
      if (d.tipo === 'contrato') return (d.modalidad === 'FIJO' ? 'Plazo fijo ' + U.fecha(d.inicio) + ' al ' + U.fecha(d.fin) : 'Indefinido desde ' + U.fecha(d.inicio)) + ' · Bs ' + bs(k.sueldoBasico);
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
      if (ev.target.name === 'causa' || ev.target.name === 'desde' || ev.target.name === 'hasta' || ev.target.name === 'modalidad') {
        Object.assign(d, leerForm(U.$('#cartaCampos', cont))); delete d.texto; pintarCampos(); previa();
      }
    });
  };
  V.cartas.TIPOS = TIPOS;
  V.cartas.diasHabiles = diasHabiles;

  /* =========================================================
     CONTROL DEL PERSONAL (versión 43): Vacaciones · Anticipos · Prima · Retroactivo
     ========================================================= */
  /* Días de vacación ganados por años cumplidos (LGT art. 44): años 1–5 = 15, 6–10 = 20, desde el 11 = 30 */
  function vacGanados(anios) { var t = 0; for (var j = 1; j <= anios; j++) t += j <= 5 ? 15 : j <= 10 ? 20 : 30; return t; }
  function diasCarta(c) { var x = c.datos || {}; return vacio(x.dias) ? diasHabiles(x.desde, x.hasta) : Calc.num(x.dias); }
  function cartasDe(k, tipo) { return (k.cartas || []).filter(function (c) { return c.tipo === tipo; }); }
  function vacacionesDe(k, alIso) {
    var t = Calc.tiempoServicio(k.fechaIngreso, alIso);
    var ganados = vacGanados(t.anios), tomados = cartasDe(k, 'vacacion').reduce(function (s, c) { return s + diasCarta(c); }, 0);
    var ajuste = Calc.num(k.vacAjuste);
    var enCurso = t.anios + 1 <= 5 ? 15 : t.anios + 1 <= 10 ? 20 : 30; // días del año que está corriendo
    return { t: t, diasAnio: enCurso, ganados: ganados, tomados: tomados, ajuste: ajuste,
      saldo: Calc.r2(ganados - tomados - ajuste), proporcional: Calc.r2(enCurso / 360 * (t.meses * 30 + t.dias)) };
  }
  function anticipoDe(c) {
    var x = c.datos || {}, m = Calc.num(x.monto), n = Math.max(1, Math.round(Calc.num(x.cuotas) || 1)), cuota = Calc.r2(m / n), pag = Math.min(n, Calc.num(x.pagadas));
    return { monto: m, cuotas: n, cuota: cuota, pagadas: pag, saldo: Calc.r2(Math.max(0, m - cuota * pag)), desde: x.desde || '' };
  }

  var ctrlPest = 'vac', ctrlVer = 'act';
  V.control = function (cont, pest) {
    var emp = D.empresaActiva(); if (!emp) { cont.innerHTML = H.sinEmpresa(); return; }
    if (pest) ctrlPest = pest;
    var todos = D.empleados().slice().sort(function (a, b) { return U.nombreCompleto(a).localeCompare(U.nombreCompleto(b), 'es'); });
    var activos = todos.filter(function (k) { return (k.estado || 'ACTIVO') !== 'RETIRADO'; });
    var hoyIso = U.hoyIso();
    var P = [['vac', 'Vacaciones', 'historial'], ['ant', 'Anticipos en cuotas', 'boleta'], ['prima', 'Prima anual', 'aguinaldo'], ['retro', 'Retroactivo', 'grafico']];
    var h = '<section class="portada" style="background-image:url(assets/fotos/reunion-sala.jpg);min-height:200px"><div class="txt"><span class="kicker">Control del personal</span>' +
      '<h1 style="font-size:clamp(30px,3.6vw,44px)">Vacaciones, anticipos, prima y retroactivo</h1><p>Lleva el saldo de vacación de cada persona, las cuotas de los anticipos y calcula la prima y el retroactivo.</p></div></section>' +
      '<div class="pestanas seccion" style="margin-top:18px">' + P.map(function (x) { return '<button data-cp="' + x[0] + '" aria-selected="' + (ctrlPest === x[0]) + '">' + ic(x[2]) + ' ' + x[1] + '</button>'; }).join('') + '</div><div id="ctrlCuerpo"></div>';
    cont.innerHTML = h;
    U.$$('[data-cp]', cont).forEach(function (b) { b.onclick = function () { location.hash = '#/control/' + b.dataset.cp; }; });
    var cu = U.$('#ctrlCuerpo', cont);

    /* ----- Vacaciones ----- */
    if (ctrlPest === 'vac') {
      var lista = ctrlVer === 'act' ? activos : todos;
      var filas = lista.map(function (k) { return { k: k, v: vacacionesDe(k, (k.estado === 'RETIRADO' && k.fechaRetiro) || hoyIso) }; });
      cu.innerHTML = '<div class="tarjeta"><h3>Saldo de vacaciones</h3><p class="suave peq" style="margin-bottom:12px">Por año cumplido: 1 a 5 años 15 días hábiles, 6 a 10 años 20, desde el año 11, 30 (LGT art. 44). ' +
        '«Tomados» suma las vacaciones registradas en <a href="#/cartas">Cartas y documentos → Vacación</a>. En «Ya gozados antes» escribe los días que la persona tomó antes de usar el sistema.</p>' +
        '<div class="acciones" style="margin-bottom:12px"><div class="pestanas" style="margin:0"><button data-ver="act" aria-selected="' + (ctrlVer === 'act') + '">Activos (' + activos.length + ')</button><button data-ver="todos" aria-selected="' + (ctrlVer === 'todos') + '">Todos (' + todos.length + ')</button></div>' +
        '<button class="btn" id="vacPdf">' + ic('imprimir') + 'PDF</button><button class="btn" id="vacXls">' + ic('excel') + 'Excel</button></div>' +
        '<div class="tabla-envoltura"><table class="tabla" id="tVac" data-sin-total><thead><tr><th>Trabajador</th><th>Ingreso</th><th>Antigüedad</th><th class="num">Ganados</th><th class="num">Tomados</th><th class="num">Ya gozados antes</th><th class="num">Saldo</th><th class="num">Proporcional del año en curso</th><th></th></tr></thead><tbody>' +
        filas.map(function (x) {
          return '<tr' + ((x.k.estado || 'ACTIVO') === 'RETIRADO' ? ' class="fila-retirada"' : '') + '><td><b>' + e(U.nombreCompleto(x.k)) + '</b></td><td>' + U.fecha(x.k.fechaIngreso) + '</td><td>' + x.v.t.anios + ' a ' + x.v.t.meses + ' m</td><td class="num">' + x.v.ganados +
            '</td><td class="num">' + x.v.tomados + '</td><td class="num"><input class="mini" type="number" step="any" data-aj="' + x.k.id + '" value="' + (x.k.vacAjuste || '') + '" style="width:80px;text-align:right"></td><td class="num"><b>' + x.v.saldo + '</b></td><td class="num">' + String(x.v.proporcional).replace('.', ',') +
            '</td><td><a class="btn btn-sm" data-vac="' + x.k.id + '" href="#/cartas/' + x.k.id + '">' + ic('mas') + 'Registrar</a></td></tr>';
        }).join('') + '</tbody></table></div></div>';
      U.$$('[data-ver]', cu).forEach(function (b) { b.onclick = function () { ctrlVer = b.dataset.ver; V.control(cont); }; });
      U.$$('[data-vac]', cu).forEach(function (a) { a.onclick = function () { V.cartas._tipo = 'vacacion'; }; });
      U.$$('[data-aj]', cu).forEach(function (i) {
        i.onchange = function () { var kk = D.empleado(i.dataset.aj); kk.vacAjuste = i.value === '' ? '' : Calc.num(i.value); D.guardarEmpleado(kk); U.aviso('Guardado'); V.control(cont); };
      });
      var cabV = [{ t: 'Trabajador' }, { t: 'Ingreso' }, { t: 'Antigüedad' }, { t: 'Ganados', n: 1 }, { t: 'Tomados', n: 1 }, { t: 'Gozados antes', n: 1 }, { t: 'Saldo', n: 1 }, { t: 'Proporcional', n: 1 }];
      var datosV = function () { return filas.map(function (x) { return [U.nombreCompleto(x.k), U.fecha(x.k.fechaIngreso), x.v.t.anios + ' a ' + x.v.t.meses + ' m', x.v.ganados, x.v.tomados, x.v.ajuste, x.v.saldo, x.v.proporcional]; }); };
      U.$('#vacPdf', cu).onclick = function () { Doc.imprimir(Doc.tablaSimple(emp, 'Vacaciones', 'Saldo de vacaciones', U.mayus(emp.razonSocial) + ' | al ' + U.fecha(hoyIso) + ' | días hábiles', cabV, datosV(), null, { horizontal: true, periodo: U.fecha(hoyIso) }), true, X.nombreDoc('Saldo de Vacaciones', emp, null)); };
      U.$('#vacXls', cu).onclick = function () { X.excel(X.nombreDoc('Saldo de Vacaciones', emp, null) + '.xlsx', [{ nombre: 'Vacaciones', filas: [[emp.razonSocial], ['SALDO DE VACACIONES AL ' + U.fecha(hoyIso) + ' (días hábiles)'], [], cabV.map(function (c) { return c.t; })].concat(datosV()), anchos: [32, 12, 12, 10, 10, 12, 10, 12] }]); };
      return;
    }

    /* ----- Anticipos en cuotas ----- */
    if (ctrlPest === 'ant') {
      var ants = [];
      todos.forEach(function (k) { cartasDe(k, 'anticipo').forEach(function (c) { ants.push({ k: k, c: c, a: anticipoDe(c) }); }); });
      ants.sort(function (x, y) { return (x.a.saldo === 0) - (y.a.saldo === 0) || String(y.c.fecha).localeCompare(String(x.c.fecha)); });
      var pend = ants.filter(function (x) { return x.a.saldo > 0; });
      cu.innerHTML = '<div class="tarjeta"><h3>Anticipos y préstamos en cuotas</h3><p class="suave peq" style="margin-bottom:12px">Salen de las solicitudes de anticipo de <a href="#/cartas">Cartas y documentos</a>. ' +
        'Cada mes, escribe la cuota en la columna «Anticipos» de la Planilla del mes y aquí suma 1 en «Cuotas descontadas».</p>' +
        (pend.length ? '<div class="alerta ok" style="margin-bottom:12px"><span><b>Para descontar en la próxima planilla:</b> ' + pend.map(function (x) { return e(U.nombreCompleto(x.k)) + ' Bs ' + bs(Math.min(x.a.cuota, x.a.saldo)); }).join(' · ') + '</span></div>' : '') +
        (ants.length ? '<div class="tabla-envoltura"><table class="tabla" data-sin-total><thead><tr><th>Trabajador</th><th>Fecha</th><th class="num">Monto</th><th class="num">Cuotas</th><th class="num">Cuota</th><th>Desde</th><th class="num">Cuotas descontadas</th><th class="num">Saldo</th><th></th></tr></thead><tbody>' +
          ants.map(function (x) {
            return '<tr><td><b>' + e(U.nombreCompleto(x.k)) + '</b></td><td>' + U.fecha(x.c.fecha) + '</td><td class="num">' + bs(x.a.monto) + '</td><td class="num">' + x.a.cuotas + '</td><td class="num">' + bs(x.a.cuota) + '</td><td>' + e(x.a.desde) +
              '</td><td class="num"><input type="number" min="0" max="' + x.a.cuotas + '" step="1" data-pag="' + x.k.id + '|' + x.c.id + '" value="' + x.a.pagadas + '" style="width:70px;text-align:right"></td><td class="num"><b>' + (x.a.saldo ? bs(x.a.saldo) : 'Pagado ✓') + '</b></td>' +
              '<td><a class="btn btn-sm" href="#/cartas/' + x.k.id + '/' + x.c.id + '">' + ic('ojo') + 'Ver</a></td></tr>';
          }).join('') + '</tbody></table></div>' : Relieve.vacio('reporte', 'No hay anticipos registrados. Créalos en Contratos y cartas → «Anticipo o préstamo».')) +
        '<div class="acciones" style="margin-top:12px"><a class="btn btn-primario" href="#/cartas" id="antNuevo">' + ic('mas') + 'Nuevo anticipo</a></div></div>';
      U.$('#antNuevo', cu).onclick = function () { V.cartas._tipo = 'anticipo'; };
      U.$$('[data-pag]', cu).forEach(function (i) {
        i.onchange = function () {
          var p2 = i.dataset.pag.split('|'), kk = D.empleado(p2[0]), c = (kk.cartas || []).find(function (z) { return z.id === p2[1]; });
          c.datos.pagadas = Math.max(0, Math.round(Calc.num(i.value))); D.guardarEmpleado(kk); U.aviso('Guardado'); V.control(cont);
        };
      });
      return;
    }

    /* ----- Prima anual ----- */
    if (ctrlPest === 'prima') {
      var st = V.control._prima = V.control._prima || { anio: new Date().getFullYear() - (new Date().getMonth() < 3 ? 1 : 0), utilidad: '', base: 'prom' };
      var calcPrima = function () {
        var ini = st.anio + '-01-01', fin = st.anio + '-12-31', U25 = Calc.num(st.utilidad) * 0.25;
        var fil = todos.map(function (k) {
          var ing = k.fechaIngreso || '', ret = k.fechaRetiro || '';
          if (!ing || ing > fin || (ret && ret < ini)) return null;
          var t = Calc.tiempoServicio(ing > ini ? ing : ini, ret && ret < fin ? ret : fin);
          if (t.diasTotales < 90) return null;
          var meses = Math.min(12, t.anios * 12 + t.meses), dias = t.anios >= 1 ? 0 : t.dias;
          var vals = [9, 10, 11].map(function (m) { return D.totalGanadoMes(k.id, st.anio, m); }).filter(function (v) { return v > 0; });
          var base = st.base === 'basico' || !vals.length ? Calc.num(k.sueldoBasico) : Calc.r2(vals.reduce(function (s, v) { return s + v; }, 0) / vals.length);
          return { k: k, meses: meses, dias: dias, base: base, prima: Calc.r2(base / 12 * meses + base / 360 * dias) };
        }).filter(Boolean);
        var tot = fil.reduce(function (s, x) { return s + x.prima; }, 0), factor = U25 > 0 && tot > U25 ? U25 / tot : 1;
        fil.forEach(function (x) { x.final = Calc.r2(x.prima * factor); });
        return { fil: fil, tot: Calc.r2(tot), U25: Calc.r2(U25), factor: factor, final: Calc.r2(fil.reduce(function (s, x) { return s + x.final; }, 0)) };
      };
      var pintarP = function () {
        var c = calcPrima();
        U.$('#primaRes', cu).innerHTML = (Calc.num(st.utilidad) <= 0 ? '<div class="alerta aviso"><span>La prima solo se paga si la empresa tuvo <b>utilidades</b> en la gestión. Escribe la utilidad neta del balance.</span></div>' :
          '<div class="alerta ' + (c.factor < 1 ? 'aviso' : 'ok') + '"><span>Tope: 25 % de la utilidad = <b>Bs ' + bs(c.U25) + '</b>. Prima de un sueldo para todos = Bs ' + bs(c.tot) + '.' +
          (c.factor < 1 ? ' Como pasa el tope, se reparte en proporción (' + String(Calc.r2(c.factor * 100)).replace('.', ',') + ' % de un sueldo).' : ' Alcanza para pagar un sueldo completo a todos.') + ' <b>Total a pagar: Bs ' + bs(c.final) + '</b></span></div>') +
          '<div class="tabla-envoltura" style="margin-top:12px"><table class="tabla" data-sin-total><thead><tr><th>Trabajador</th><th>Ingreso</th><th class="num">Meses</th><th class="num">Días</th><th class="num">Sueldo base</th><th class="num">Prima</th></tr></thead><tbody>' +
          c.fil.map(function (x) { return '<tr' + ((x.k.estado || 'ACTIVO') === 'RETIRADO' ? ' class="fila-retirada"' : '') + '><td><b>' + e(U.nombreCompleto(x.k)) + '</b></td><td>' + U.fecha(x.k.fechaIngreso) + '</td><td class="num">' + x.meses + '</td><td class="num">' + x.dias + '</td><td class="num">' + bs(x.base) + '</td><td class="num"><b>' + bs(x.final) + '</b></td></tr>'; }).join('') +
          '</tbody><tfoot><tr><td colspan="5">TOTAL (' + c.fil.length + ' personas)</td><td class="num">' + bs(c.final) + '</td></tr></tfoot></table></div>';
        return c;
      };
      cu.innerHTML = '<div class="tarjeta"><h3>Prima anual</h3><p class="suave peq" style="margin-bottom:12px">Si la empresa tuvo utilidades, paga a cada trabajador con 3 meses o más en la gestión hasta un sueldo, en proporción al tiempo trabajado, ' +
        'sin pasar el 25 % de la utilidad (LGT art. 57). Se paga después del cierre de la gestión con el balance aprobado. Revísalo con el contador.</p>' +
        '<form class="form" id="fPrima">' + campo('Gestión', 'anio', st.anio, 'number') + num('Utilidad neta de la gestión (Bs)', 'utilidad', st.utilidad, null) +
        campo('Sueldo base', 'base', st.base, 'select', { opciones: [['prom', 'Promedio sep–oct–nov (total ganado)'], ['basico', 'Sueldo básico actual']] }) + '</form>' +
        '<div class="acciones" style="margin:12px 0"><button class="btn" id="primaPdf">' + ic('imprimir') + 'Planilla con firmas (PDF)</button><button class="btn" id="primaXls">' + ic('excel') + 'Excel</button></div><div id="primaRes"></div></div>';
      U.$('#fPrima', cu).oninput = function () { var f = leerForm(U.$('#fPrima', cu)); st.anio = +f.anio || st.anio; st.utilidad = f.utilidad; st.base = f.base; pintarP(); };
      pintarP();
      var cabP = [{ t: 'Trabajador' }, { t: 'C.I.' }, { t: 'Ingreso' }, { t: 'Meses', n: 1 }, { t: 'Días', n: 1 }, { t: 'Sueldo base', n: 1 }, { t: 'Prima', n: 1 }, { t: 'Firma', firma: 1 }];
      var datosP = function (c) { return c.fil.map(function (x) { return [U.nombreCompleto(x.k), x.k.ci || '', U.fecha(x.k.fechaIngreso), x.meses, x.dias, x.base, x.final, '']; }); };
      U.$('#primaPdf', cu).onclick = function () { var c = calcPrima(); Doc.imprimir(Doc.tablaSimple(emp, 'Prima anual', 'Planilla de prima anual', U.mayus(emp.razonSocial) + ' | Gestión ' + st.anio + ' | (Bs)', cabP, datosP(c), ['TOTAL', '', '', '', '', '', c.final, ''], { horizontal: true, periodo: 'Gestión ' + st.anio, nota: 'Utilidad neta Bs ' + bs(st.utilidad) + ' · tope 25 % Bs ' + bs(c.U25) + '.' }), true, X.nombreDoc('Planilla de Prima ' + st.anio, emp, null)); };
      U.$('#primaXls', cu).onclick = function () { var c = calcPrima(); X.excel(X.nombreDoc('Planilla de Prima ' + st.anio, emp, null) + '.xlsx', [{ nombre: 'Prima', filas: [[emp.razonSocial], ['PLANILLA DE PRIMA ANUAL - GESTIÓN ' + st.anio], ['Utilidad neta', Calc.num(st.utilidad), 'Tope 25 %', c.U25], [], cabP.slice(0, 7).map(function (x) { return x.t; })].concat(datosP(c).map(function (f) { return f.slice(0, 7); })).concat([['TOTAL', '', '', '', '', '', c.final]]), anchos: [32, 12, 12, 8, 8, 13, 13] }]); };
      return;
    }

    /* ----- Retroactivo por incremento salarial ----- */
    var rt = V.control._retro = V.control._retro || { pct: '', anio: new Date().getFullYear(), desde: 5, hasta: new Date().getMonth() + 1, conHE: '1' };
    var calcRetro = function () {
      var pct = Calc.num(rt.pct) / 100, afp = Calc.num((D.config() || {}).afpLaboral) || 12.71, porEmp = {}, meses = [];
      for (var m = +rt.desde; m <= +rt.hasta; m++) {
        var p = D.planillaDe(emp.id, +rt.anio, m); if (!p) continue; meses.push(m);
        D.calcularPlanilla(p).filas.forEach(function (x) {
          var base = x.r.salarioGanado + (rt.conHE === '1' ? x.r.montoHorasExtra + (x.r.montoNocturno || 0) : 0);
          var o = porEmp[x.fila.empleadoId] = porEmp[x.fila.empleadoId] || { k: x.emp, meses: {}, total: 0 };
          o.meses[m] = Calc.r2(base * pct); o.total = Calc.r2(o.total + o.meses[m]);
        });
      }
      var fil = Object.keys(porEmp).map(function (id) { var o = porEmp[id]; o.afp = Calc.r2(o.total * afp / 100); o.liquido = Calc.r2(o.total - o.afp); return o; })
        .sort(function (a, b) { return U.nombreCompleto(a.k).localeCompare(U.nombreCompleto(b.k), 'es'); });
      return { meses: meses, fil: fil, afp: afp, tot: fil.reduce(function (t, o) { t.total += o.total; t.afp += o.afp; t.liquido += o.liquido; return t; }, { total: 0, afp: 0, liquido: 0 }) };
    };
    var pintarR = function () {
      var c = calcRetro();
      U.$('#retroRes', cu).innerHTML = !Calc.num(rt.pct) ? Relieve.vacio('reporte', 'Escribe el porcentaje de incremento para ver el retroactivo.') : !c.meses.length ? '<div class="alerta aviso"><span>No hay planillas en esos meses.</span></div>' :
        '<div class="tabla-envoltura"><table class="tabla" data-sin-total><thead><tr><th>Trabajador</th>' + c.meses.map(function (m) { return '<th class="num">' + Calc.MESES[m - 1] + '</th>'; }).join('') + '<th class="num">Total retroactivo</th><th class="num">Gestora ' + String(c.afp).replace('.', ',') + ' %</th><th class="num">Líquido</th></tr></thead><tbody>' +
        c.fil.map(function (o) { return '<tr><td><b>' + e(U.nombreCompleto(o.k)) + '</b></td>' + c.meses.map(function (m) { return '<td class="num">' + (o.meses[m] !== undefined ? bs(o.meses[m]) : '—') + '</td>'; }).join('') + '<td class="num">' + bs(o.total) + '</td><td class="num">' + bs(o.afp) + '</td><td class="num"><b>' + bs(o.liquido) + '</b></td></tr>'; }).join('') +
        '</tbody><tfoot><tr><td>TOTAL (' + c.fil.length + ')</td>' + c.meses.map(function () { return '<td></td>'; }).join('') + '<td class="num">' + bs(c.tot.total) + '</td><td class="num">' + bs(c.tot.afp) + '</td><td class="num">' + bs(c.tot.liquido) + '</td></tr></tfoot></table></div>';
      return c;
    };
    cu.innerHTML = '<div class="tarjeta"><h3>Retroactivo por incremento salarial</h3><p class="suave peq" style="margin-bottom:12px">Cuando el gobierno aprueba un incremento con fecha anterior (ej. desde mayo), calcula la diferencia de cada mes ya pagado: ' +
      'salario ganado' + ' (y horas extra, si eliges) × % de incremento. Se descuenta solo el aporte laboral a la Gestora. El bono de antigüedad depende del salario mínimo: si también subió, súmalo aparte.</p>' +
      '<form class="form" id="fRetro">' + num('Incremento (%)', 'pct', rt.pct, null) + campo('Gestión', 'anio', rt.anio, 'number') +
      campo('Desde', 'desde', rt.desde, 'select', { opciones: Calc.MESES.map(function (m, i) { return [i + 1, m]; }) }) + campo('Hasta', 'hasta', rt.hasta, 'select', { opciones: Calc.MESES.map(function (m, i) { return [i + 1, m]; }) }) +
      campo('¿Incluir horas extra?', 'conHE', rt.conHE, 'select', { opciones: [['1', 'Sí'], ['0', 'No']] }) + '</form>' +
      '<div class="acciones" style="margin:12px 0"><button class="btn" id="retroPdf">' + ic('imprimir') + 'Planilla con firmas (PDF)</button><button class="btn" id="retroXls">' + ic('excel') + 'Excel</button>' +
      '<button class="btn btn-fantasma" id="retroSubir">' + ic('subir') + 'Subir el sueldo básico en Personal</button></div><div id="retroRes"></div></div>';
    U.$('#fRetro', cu).oninput = U.$('#fRetro', cu).onchange = function () { var f = leerForm(U.$('#fRetro', cu)); rt.pct = f.pct; rt.anio = +f.anio || rt.anio; rt.desde = +f.desde; rt.hasta = +f.hasta; rt.conHE = f.conHE; pintarR(); };
    pintarR();
    var titR = function () { var ms = calcRetro().meses, a = ms.length ? ms[0] : rt.desde, b = ms.length ? ms[ms.length - 1] : rt.hasta; return 'Retroactivo ' + Calc.MESES[a - 1] + (a !== b ? ' a ' + Calc.MESES[b - 1] : '') + ' ' + rt.anio; };
    U.$('#retroPdf', cu).onclick = function () {
      var c = calcRetro(); if (!c.fil.length) return U.aviso('No hay datos para el retroactivo', 'error');
      var cab = [{ t: 'Trabajador' }, { t: 'C.I.' }].concat(c.meses.map(function (m) { return { t: Calc.MESES[m - 1].slice(0, 3), n: 1 }; })).concat([{ t: 'Total', n: 1 }, { t: 'Gestora', n: 1 }, { t: 'Líquido', n: 1 }, { t: 'Firma', firma: 1 }]);
      var fil = c.fil.map(function (o) { return [U.nombreCompleto(o.k), o.k.ci || ''].concat(c.meses.map(function (m) { return o.meses[m] || 0; })).concat([o.total, o.afp, o.liquido, '']); });
      Doc.imprimir(Doc.tablaSimple(emp, 'Retroactivo', 'Planilla de retroactivo por incremento salarial', U.mayus(emp.razonSocial) + ' | ' + titR() + ' | Incremento ' + String(rt.pct).replace('.', ',') + ' % | (Bs)', cab, fil,
        ['TOTAL', ''].concat(c.meses.map(function () { return ''; })).concat([Calc.r2(c.tot.total), Calc.r2(c.tot.afp), Calc.r2(c.tot.liquido), '']), { horizontal: true, periodo: titR() }), true, X.nombreDoc('Planilla de ' + titR(), emp, null));
    };
    U.$('#retroXls', cu).onclick = function () {
      var c = calcRetro(); if (!c.fil.length) return U.aviso('No hay datos para el retroactivo', 'error');
      var cab = ['Trabajador', 'C.I.'].concat(c.meses.map(function (m) { return Calc.MESES[m - 1]; })).concat(['Total retroactivo', 'Gestora', 'Líquido']);
      X.excel(X.nombreDoc('Planilla de ' + titR(), emp, null) + '.xlsx', [{ nombre: 'Retroactivo', filas: [[emp.razonSocial], ['PLANILLA DE ' + U.mayus(titR()) + ' - INCREMENTO ' + rt.pct + ' %'], [], cab]
        .concat(c.fil.map(function (o) { return [U.nombreCompleto(o.k), o.k.ci || ''].concat(c.meses.map(function (m) { return o.meses[m] || 0; })).concat([o.total, o.afp, o.liquido]); }))
        .concat([['TOTAL', ''].concat(c.meses.map(function () { return ''; })).concat([Calc.r2(c.tot.total), Calc.r2(c.tot.afp), Calc.r2(c.tot.liquido)])]), anchos: [32, 12].concat(c.meses.map(function () { return 12; })).concat([14, 12, 12]) }]);
    };
    U.$('#retroSubir', cu).onclick = function () {
      var pct = Calc.num(rt.pct); if (!pct) return U.aviso('Escribe el porcentaje', 'error');
      U.modal('Subir el sueldo básico', '<p>Se subirá el sueldo básico de las <b>' + activos.length + '</b> personas activas en <b>' + String(pct).replace('.', ',') + ' %</b>.</p>' +
        '<div class="tabla-envoltura" style="max-height:300px;margin-top:10px"><table class="tabla" data-sin-filtro data-sin-total><thead><tr><th>Trabajador</th><th class="num">Ahora</th><th class="num">Nuevo</th></tr></thead><tbody>' +
        activos.map(function (k) { return '<tr><td>' + e(U.nombreCompleto(k)) + '</td><td class="num">' + bs(k.sueldoBasico) + '</td><td class="num"><b>' + bs(Calc.r2(Calc.num(k.sueldoBasico) * (1 + pct / 100))) + '</b></td></tr>'; }).join('') +
        '</tbody></table></div><p class="suave peq" style="margin-top:10px">Las planillas cerradas no cambian. Las planillas en borrador usarán el nuevo sueldo.</p>', [
        { texto: 'Cancelar', clase: 'btn btn-fantasma', accion: function () { } },
        { texto: 'Sí, subir los sueldos', clase: 'btn btn-primario', accion: function () {
          activos.forEach(function (k) { var kk = D.empleado(k.id); kk.sueldoBasico = Calc.r2(Calc.num(kk.sueldoBasico) * (1 + pct / 100)); D.guardarEmpleado(kk); });
          U.aviso('Sueldos actualizados'); V.control(cont);
        } }
      ]);
    };
  };

  global.Tramites = { mesesBase: mesesBase, calcular: calcular };
})(window);
