/* NUMMEROS RRHH — generadores de archivos (Excel y TXT)
   Bancos, Ministerio de Trabajo, Gestora, Caja de Salud, Impuestos, base de datos */
(function (global) {
  'use strict';
  var X = {};
  var r2 = function (n) { return Calc.r2(n); };

  /* Grupo elegido en «Generar archivos» (ej. Yango): va en el nombre de cada archivo. Vacío = todos. */
  X.grupoActivo = '';
  function sufijoGrupo(sep) { return X.grupoActivo ? sep + U.sinAcentos(X.grupoActivo).replace(/[^A-Za-z0-9]+/g, '_').replace(/^_|_$/g, '') : ''; }
  function nombreArchivo(empresa, p, tipo, ext) {
    var emp = U.sinAcentos(empresa.razonSocial || 'empresa').replace(/[^A-Za-z0-9]+/g, '_').replace(/^_|_$/g, '');
    var per = p ? '_' + p.anio + '-' + String(p.mes).padStart(2, '0') : '';
    return tipo + '_' + emp + per + sufijoGrupo('_') + '.' + ext;
  }

  /* Crea y descarga un Excel. hojas: [{nombre, filas:[[...]], anchos:[..]}] */
  X.excel = function (archivo, hojas) {
    var wb = XLSX.utils.book_new();
    hojas.forEach(function (h) {
      var ws = XLSX.utils.aoa_to_sheet(h.filas);
      if (h.anchos) ws['!cols'] = h.anchos.map(function (w) { return { wch: w }; });
      XLSX.utils.book_append_sheet(wb, ws, h.nombre.slice(0, 31));
    });
    XLSX.writeFile(wb, archivo);
  };

  function enMes(iso, p) {
    var d = Calc.aFecha(iso); return d && d.getFullYear() === p.anio && d.getMonth() + 1 === p.mes;
  }
  function primerNombre(e) { return U.mayus((e.nombres || '').trim().split(/\s+/)[0] || ''); }
  function segundoNombre(e) { return U.mayus((e.nombres || '').trim().split(/\s+/).slice(1).join(' ')); }

  /* ---------- Planilla de sueldos (Excel) ---------- */
  X.planillaSueldos = function (empresa, p, calc) {
    var M = [['Salario ganado (A)', 'salarioGanado'], ['Bono antigüedad (B)', 'bonoAntiguedad'], ['HE cantidad', 'horasExtra'], ['HE monto (C)', 'montoHorasExtra'],
      ['Otros bonos (D)', 'otrosBonos'], ['Total ganado (E)', 'totalGanado'], ['AFP (F)', 'afp'], ['Aporte Nal. Solidario (G)', 'ans'], ['RC-IVA (H)', 'rcIva'],
      ['Anticipos (I)', 'anticipos'], ['Otros descuentos (J)', 'otrosDescuentos'], ['Total descuentos (K)', 'totalDescuentos'], ['Líquido pagable', 'liquido'],
      ['Caja salud patronal', 'cajaSalud'], ['Gestora patronal', 'gestoraPatronal'], ['Total Gestora', 'totalGestora'], ['Prev. indemnización', 'provIndemnizacion'], ['Prev. aguinaldo', 'provAguinaldo']];
    var grupos = D.porGrupo(calc);
    if (calc.totales.montoNocturno > 0) M.splice(4, 0, ['HE nocturnas cantidad', 'horasNocturnas'], ['HE nocturnas monto', 'montoNocturno']);
    var cab = ['Nro', 'CI', 'Nombre(s)', 'Apellido(s)', 'Nacionalidad', 'Fecha de nacimiento', 'Sexo', 'Ocupación', 'Fecha de ingreso', 'Sueldo básico', 'Días pagados', 'Horas/día']
      .concat(M.map(function (c) { return c[0]; })).concat(grupos.length ? ['Grupo'] : []);
    var filas = [[empresa.razonSocial], ['NIT: ' + empresa.nit], ['PLANILLA DE SUELDOS Y SALARIOS - ' + U.mayus(Calc.MESES[p.mes - 1]) + ' ' + p.anio], ['(Expresado en bolivianos)'], [], cab];
    calc.filas.forEach(function (x, i) {
      var e = x.emp, r = x.r;
      filas.push([i + 1, e.ci, e.nombres, U.apellidos(e), e.nacionalidad || 'BOLIVIANA', U.fecha(e.fechaNac), e.sexo, e.cargo, U.fecha(e.fechaIngreso), r.basico, r.dias, r.horasDia]
        .concat(M.map(function (c) { return r[c[1]]; })).concat(grupos.length ? [x.grupo || 'Sin grupo'] : []));
    });
    var t = calc.totales;
    filas.push(['', '', 'TOTALES', '', '', '', '', '', '', t.basico, '', ''].concat(M.map(function (c) { return t[c[1]]; })));
    var hojas = [{ nombre: 'Planilla', filas: filas, anchos: [5, 11, 18, 22, 12, 12, 6, 24, 12].concat(Array(22).fill(13)) }];
    /* Hoja «Por grupo» (ej. Yango, Junkers): subtotales de la misma planilla */
    if (grupos.length) {
      var G = [['Total ganado', 'totalGanado'], ['AFP', 'afp'], ['ANS', 'ans'], ['RC-IVA', 'rcIva'], ['Anticipos', 'anticipos'], ['Otros descuentos', 'otrosDescuentos'],
        ['Total descuentos', 'totalDescuentos'], ['Líquido pagable', 'liquido'], ['Caja salud patronal', 'cajaSalud'], ['Gestora patronal', 'gestoraPatronal'], ['Prev. indemnización', 'provIndemnizacion'], ['Prev. aguinaldo', 'provAguinaldo']];
      var fg = [[empresa.razonSocial], ['PLANILLA DE SUELDOS - ' + U.mayus(Calc.MESES[p.mes - 1]) + ' ' + p.anio + ' - SUBTOTALES POR GRUPO'], ['(Expresado en bolivianos)'], [], ['Grupo', 'Personas'].concat(G.map(function (c) { return c[0]; }))];
      grupos.forEach(function (g) { fg.push([g.grupo, g.filas.length].concat(G.map(function (c) { return g.totales[c[1]]; }))); });
      fg.push(['TOTAL', calc.filas.length].concat(G.map(function (c) { return t[c[1]]; })));
      hojas.push({ nombre: 'Por grupo', filas: fg, anchos: [22, 10].concat(Array(G.length).fill(15)) });
    }
    X.excel(X.nombreDoc(X.NOMBRES.sueldos, empresa, p) + '.xlsx', hojas);
  };

  /* ---------- Banco Ganadero (pago masivo) ----------
     Copia exacta del Excel que la representante legal carga al banco:
     una hoja "Hoja1", encabezado verde #00672B con letra blanca Calibri 11 en negrita,
     datos en Century Gothic 9, nombre como "Apellidos Nombres", cuenta y CI como número,
     fecha de pago como fecha real de Excel. */
  function nombreEmpresaCorto(razon) {
    var s = String(razon || 'Empresa').replace(/S\.\s*R\.\s*L\.?/i, 'SRL').replace(/S\.\s*A\.?$/i, 'SA').replace(/LTDA\.?/i, 'LTDA');
    return s.split(/\s+/).map(function (w) {
      return /^(SRL|SA|LTDA)$/i.test(w) ? w.toUpperCase() : w.charAt(0).toUpperCase() + w.slice(1).toLowerCase();
    }).join(' ').trim();
  }
  /* Nombre de los archivos "Para la empresa": "Resumen para Gerencia - Octubre 2026 Milthagor SRL" */
  X.nombreDoc = function (tipo, empresa, p) {
    return tipo + ' - ' + (p ? Calc.MESES[p.mes - 1] + ' ' + p.anio + ' ' : '') + nombreEmpresaCorto(empresa.razonSocial) + (X.grupoActivo ? ' - ' + X.grupoActivo : '');
  };
  X.NOMBRES = { gerencia: 'Resumen para Gerencia', sueldos: 'Planilla de Sueldos y Salarios', boletas: 'Boletas de Pago', aportes: 'Aportes y Previsiones',
    auditoria: 'Planilla para Auditoria', asiento: 'Asiento Contable', ganadero: 'Planilla Banco Ganadero' };
  X.nombreArchivoGanadero = function (empresa, p) {
    return 'Planilla Sueldos - ' + Calc.MESES[p.mes - 1] + ' ' + nombreEmpresaCorto(empresa.razonSocial) + (X.grupoActivo ? ' - ' + X.grupoActivo : '') + '.xlsx';
  };
  function serialExcel(iso) {
    var d = Calc.aFecha(iso) || new Date();
    return Math.round((Date.UTC(d.getFullYear(), d.getMonth(), d.getDate()) - Date.UTC(1899, 11, 30)) / 86400000);
  }
  /* El banco rechaza guiones, espacios y puntos en cuenta y CI: se quitan */
  function limpiarCodigo(v) {
    return String(v === undefined || v === null ? '' : v).replace(/[\s\-–—._\/]/g, '').trim();
  }
  function comoNumero(v) {
    var s = limpiarCodigo(v);
    return /^\d{1,15}$/.test(s) ? Number(s) : s;
  }
  X.limpiarCodigo = limpiarCodigo;
  /* ¿A quién se le deposita? Al trabajador, o al tercero autorizado si está activo */
  X.destinoPago = function (e) {
    if (e.terceroActivo === '1' && e.terceroNombre && e.terceroCuenta) {
      return { tercero: true, nombre: String(e.terceroNombre).replace(/\s+/g, ' ').trim(), ci: e.terceroCi, banco: e.terceroBanco, cuenta: e.terceroCuenta };
    }
    return { tercero: false, nombre: [U.apellidos(e), e.nombres].filter(Boolean).join(' ').replace(/\s+/g, ' ').trim(), ci: e.ci, banco: e.banco, cuenta: e.cuenta };
  };
  X.bancoGanadero = function (empresa, p, calc, fechaPago, glosa, archivo) {
    var cab = ['NRO. DE ORDEN', 'CODIGO DE CLIENTE', 'NRO.DECUENTA', 'NOMBRE DE CLIENTE', 'DOC DE IDENTIDAD', 'IMPORTE', 'FECHA DE PAGO', 'FORMA DE PAGO',
      'MONEDA DESTINO', 'ENTIDAD DESTINO', 'SUCURSAL DESTINO', 'GLOSA', 'CODIGO UNICO', 'EMAIL NOTIFICACION', 'NRO_DOC_TERCERO', 'NOMBRE_TERCERO'];
    var estCab = { font: { name: 'Calibri', sz: 11, bold: true, color: { rgb: 'FFFFFF' } }, fill: { patternType: 'solid', fgColor: { rgb: '00672B' } } };
    var estDato = function () { return { font: { name: 'Century Gothic', sz: 9 } }; }; // un objeto nuevo por celda
    var ws = {}, faltan = [], terceros = [], efectivo = [], fila = 0;
    var poner = function (c, r, celda) { ws[XLSX.utils.encode_cell({ c: c, r: r })] = celda; };
    cab.forEach(function (t, c) { poner(c, 0, { t: 's', v: t, s: JSON.parse(JSON.stringify(estCab)) }); });
    var fecha = serialExcel(fechaPago);
    calc.filas.filter(function (x) {
      /* Pagado en efectivo (fila.pagoEfectivo): figura en planilla, boletas, Ministerio, Gestora y Caja, pero no en el banco */
      if (x.r.liquido > 0 && x.fila && x.fila.pagoEfectivo) { efectivo.push(U.nombreCompleto(x.emp) + ' (Bs ' + U.bs(x.r.liquido) + ')'); return false; }
      return x.r.liquido > 0;
    }).forEach(function (x) {
      var e = x.emp;
      /* Pago a un tercero autorizado (con carta de respaldo): SOLO cambia los datos de este archivo del banco */
      var pago = X.destinoPago(e);
      if (pago.tercero) terceros.push(U.nombreCompleto(e) + ' → ' + pago.nombre);
      var b = D.bancoPorAbrev(pago.banco);
      if (!pago.cuenta || !b) faltan.push(U.nombreCompleto(e));
      var esGanadero = b && b.abrev === 'GANADERO';
      fila++;
      var vals = [
        fila, null, comoNumero(pago.cuenta), pago.nombre, comoNumero(pago.ci), r2(x.r.liquido), fecha,
        esGanadero ? 1 : 3, esGanadero ? 0 : 1, esGanadero ? 0 : (b ? Number(b.ach) : ''), esGanadero ? 0 : (empresa.sucursalBanco || 'SCZ'),
        glosa, null, e.correo || null, null, null
      ];
      vals.forEach(function (v, c) {
        if (v === null || v === '') return;
        var celda = { t: typeof v === 'number' ? 'n' : 's', v: v, s: estDato() };
        if (c === 2 && typeof v === 'number') celda.z = '0';
        if (c === 5) celda.z = '#,##0.00';
        if (c === 6) celda.z = 'm/d/yy';
        poner(c, fila, celda);
      });
    });
    ws['!ref'] = XLSX.utils.encode_range({ s: { c: 0, r: 0 }, e: { c: 15, r: Math.max(fila, 1) } });
    ws['!cols'] = [9, 19.6, 16, 39, 12, 10, 11, 9, 9, 9, 9, 48.4, 15.8, 40.6, 19.8, 18].map(function (w) { return { wch: w }; });
    var wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, ws, 'Hoja1');
    XLSX.writeFile(wb, archivo || X.nombreArchivoGanadero(empresa, p));
    faltan.terceros = terceros; faltan.efectivo = efectivo;
    return faltan;
  };

  /* ---------- Planilla para auditoría (copia exacta de "Sueldos_Septiembre.xlsx") ----------
     Hoja "Calculo Planilla SUELDOS": título en Calibri, encabezados azul #152644 con letra blanca,
     datos en Century Gothic 10, totales con fórmulas SUMA en gris #7E9197.
     Abajo, la segunda tabla de aportes patronales y previsiones. */
  X.AUD_COLS = ['Nro', 'Nombre Completo', 'C.I.', 'Nacionalidad', 'Fecha de Nacimiento', 'Sexo (F/M)', 'Ocupación', 'Fecha de Ingreso', 'Dias Trabajados', 'Horas Extras', 'Sueldo Base',
    '(1) Haber Basico', '(2) Bono de Antiguedad', '(3) Bono de Producción', '(4) Subsidio de Frontera', '(5) Trabajo Extraordinario y Nocturno', '(6) Pago Dominical y Domingo Trabajado',
    '(7) Total Horas Extras', '(8) Otros Bonos', '(9) TOTAL GANADO Suma (1 a 8)', '(10) Aporte a la GESTORA', '(11) Aporte Nacional Solidario', '(12) Anticipo Sueldos',
    '(13) Otros Descuentos', '(14) RC-IVA', '(15) TOTAL DESCUENTOS Suma (10 a 14)', '(16) LIQUIDO PAGABLE (15 - 9)'];
  X.AUD_COLS2 = ['Nro', 'Nombre Completo', 'Nacionalidad', 'Ocupación', 'TOTAL GANADO', 'Seguro de Salud (10%)', 'Prima por Riesgo Profesional (1,71%)',
    'Aporte Patronal para Fondo de Vivienda Social (2%)', 'Aporte Patronal Solidario (3,5%)', 'TOTAL APORTE', 'Aguinaldo (8,33%)', 'Indemnnización (8,33%)', 'Indemnnización (8,33%)'];
  /* Valores de cada fila (los usan el Excel y el PDF) */
  X.filasAuditoria = function (calc) {
    var t1 = [], t2 = [];
    calc.filas.forEach(function (x, i) {
      var e = x.emp, r = x.r, tg = r.totalGanado;
      t1.push([i + 1, U.nombreCompleto(e), comoNumero(e.ci), U.mayus(e.nacionalidad || 'BOLIVIANA'), e.fechaNac, e.sexo || '', e.cargo || '', e.fechaIngreso,
        r.dias, r.horasExtra, r.basico, r.salarioGanado, r.bonoAntiguedad, r.bonoProduccion || 0, 0, r.montoNocturno || 0, r.dominicales || 0, r.montoHorasExtra, r.otrosBonos,
        tg, r.afp, r.ans, r.anticipos, r.otrosDescuentos, r.rcIva, r.totalDescuentos, r.liquido]);
      var f = r2(tg * 0.10), g = r2(tg * 0.0171), h = r2(tg * 0.02), ii = r2(tg * 0.035);
      t2.push([i + 1, U.nombreCompleto(e), comoNumero(e.ci), e.cargo || '', tg, f, g, h, ii, r2(f + g + h + ii), r2(tg * 0.0833), r2(tg * 0.0833), r2(tg * 0.00833)]);
    });
    return { t1: t1, t2: t2 };
  };
  X.nombreArchivoAuditoria = function (p, empresa) { return X.nombreDoc(X.NOMBRES.auditoria, empresa, p) + '.xlsx'; };
  X.auditoria = function (empresa, p, calc) {
    var ws = {}, merges = [], A = X.filasAuditoria(calc), n = A.t1.length;
    var cel = function (c, r, v, s, z) {
      if (v === null || v === undefined || v === '') { if (s) ws[XLSX.utils.encode_cell({ c: c, r: r })] = { t: 's', v: '', s: s }; return; }
      var o = { t: typeof v === 'number' ? 'n' : 's', v: v, s: s || {} };
      if (z) o.z = z;
      ws[XLSX.utils.encode_cell({ c: c, r: r })] = o;
    };
    var fuente = function (nombre, sz, bold, color) { var f = { name: nombre, sz: sz }; if (bold) f.bold = true; if (color) f.color = { rgb: color }; return f; };
    var borde = function (lados) { var b = {}; lados.forEach(function (l) { b[l] = { style: 'thin', color: { rgb: '000000' } }; }); return b; };
    var estCab = function (c) {
      var s = { font: fuente('Century Gothic', 10, true, 'FFFFFF'), fill: { patternType: 'solid', fgColor: { rgb: '152644' } },
        alignment: { horizontal: 'center', vertical: 'center', wrapText: true } };
      if (c === 0) s.border = borde(['left']);
      return s;
    };
    var estTot = function (c, centrado, arriba) {
      var s = { font: fuente('Calibri', 12, true), fill: { patternType: 'solid', fgColor: { rgb: '7E9197' } } };
      if (centrado) s.alignment = { horizontal: 'center' };
      if (arriba) s.border = borde(['top']);
      return s;
    };
    /* Título */
    cel(1, 1, U.mayus(empresa.razonSocial), { font: fuente('Calibri', 18, true) });
    cel(1, 2, 'NIT: ' + (empresa.nit || ''), { font: fuente('Calibri', 18, true) });
    [['PLANILLA DE SUELDOS Y SALARIOS', 22], ['CORRESPONDIENTE AL MES DE ' + U.mayus(Calc.MESES[p.mes - 1]) + ' ' + p.anio, 16], ['(EXPRESADO EN BOLIVIANOS)', 16]].forEach(function (t, i) {
      cel(0, 4 + i, t[0], { font: fuente('Calibri', t[1], true), alignment: { horizontal: 'center' } });
      merges.push({ s: { c: 0, r: 4 + i }, e: { c: 21, r: 4 + i } });
    });
    /* Tabla 1 */
    X.AUD_COLS.forEach(function (t, c) { cel(c, 8, t, estCab(c)); });
    var ini = 9;
    A.t1.forEach(function (f, i) {
      var r = ini + i;
      f.forEach(function (v, c) {
        var s = { font: c <= 21 ? fuente('Century Gothic', 10) : fuente('Calibri', 12) }, z = null;
        if (c === 0) s.border = borde(['left']);
        if (c === 4 || c === 7) { v = v ? serialExcel(v) : null; z = 'mm-dd-yy'; }
        else if (c >= 8 && c <= 21 || c === 24 || c === 26) z = '#,##0.00';
        cel(c, r, v, s, z);
      });
    });
    var fin = ini + n - 1, rt = fin + 2; // una fila vacía y luego los totales
    for (var c = 0; c <= 26; c++) {
      var col = XLSX.utils.encode_col(c);
      if (c >= 9) {
        var suma = A.t1.reduce(function (s, f) { return s + (Number(f[c]) || 0); }, 0);
        ws[col + (rt + 1)] = { t: 'n', v: r2(suma), f: 'SUM(' + col + (ini + 1) + ':' + col + (fin + 1) + ')', z: '#,##0.00', s: estTot(c) };
      } else cel(c, rt, '', estTot(c, c <= 7, c <= 7));
    }
    /* Tabla 2: aportes patronales y previsiones (5 filas más abajo, como el modelo) */
    var cab2 = rt + 5;
    X.AUD_COLS2.forEach(function (t, c) { cel(c, cab2, t, estCab(c)); });
    var ini2 = cab2 + 1;
    A.t2.forEach(function (f, i) {
      f.forEach(function (v, c) {
        var s = { font: fuente('Century Gothic', 10) };
        if (c === 0) s.border = borde(['left']);
        cel(c, ini2 + i, v, s, c >= 4 ? '#,##0.00' : null);
      });
    });
    var fin2 = ini2 + n - 1, rt2 = fin2 + 1;
    for (var c2 = 0; c2 <= 12; c2++) {
      var col2 = XLSX.utils.encode_col(c2);
      if (c2 >= 4) {
        var suma2 = A.t2.reduce(function (s, f) { return s + (Number(f[c2]) || 0); }, 0);
        ws[col2 + (rt2 + 1)] = { t: 'n', v: r2(suma2), f: 'SUM(' + col2 + (ini2 + 1) + ':' + col2 + (fin2 + 1) + ')', z: '#,##0.00', s: estTot(c2, true, true) };
      } else cel(c2, rt2, '', estTot(c2, true, true));
    }
    ws['!ref'] = XLSX.utils.encode_range({ s: { c: 0, r: 1 }, e: { c: 26, r: rt2 } });
    ws['!merges'] = merges;
    var anchos = { 1: 30.33, 2: 12.16, 3: 19.83, 4: 13.33, 5: 10, 6: 18.83, 7: 10.5, 14: 9.83, 15: 9.66 };
    ws['!cols'] = []; for (var k = 0; k <= 26; k++) ws['!cols'].push({ width: anchos[k] || 8.83 });
    var altos = {}; altos[1] = 24; altos[2] = 24; altos[4] = 29; altos[5] = 20; altos[6] = 21; altos[8] = 70; altos[cab2] = 88;
    ws['!rows'] = []; for (var rr = 0; rr <= rt2; rr++) ws['!rows'].push(altos[rr] ? { hpt: altos[rr] } : {});
    ws['!margins'] = { left: 0.7, right: 0.7, top: 0.75, bottom: 0.75, header: 0.3, footer: 0.3 };
    var wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, ws, 'Calculo Planilla SUELDOS');
    XLSX.writeFile(wb, X.nombreArchivoAuditoria(p, empresa));
  };

  /* ---------- Ministerio de Trabajo (planilla trimestral / mensual OVT) ---------- */
  function filasMinisterio(empresa, p, calc) {
    var cab = ['Nro', 'Tipo de documento de identidad', 'Número de documento de identidad', 'Lugar de expedición', 'Fecha de nacimiento', 'Apellido Paterno',
      'Apellido Materno', 'Nombres', 'País de nacionalidad', 'Sexo', 'Jubilado', '¿Aporta a la AFP?', '¿Persona con discapacidad?', 'Tutor de persona con discapacidad',
      'Fecha de ingreso', 'Fecha de retiro', 'Motivo retiro', 'Caja de salud', 'AFP a la que aporta', 'NUA/CUA', 'Sucursal o ubicación adicional', 'Clasificación laboral',
      'Cargo', 'Modalidad de contrato', 'Tipo contrato', 'Días pagados', 'Horas pagadas', 'Haber Básico', 'Bono de antigüedad', 'Horas extra', 'Monto horas extra',
      'Horas recargo nocturno', 'Monto horas extra nocturnas', 'Horas extra dominicales', 'Monto horas extra dominicales', 'Domingos trabajados', 'Monto domingo trabajado',
      'Nro. dominicales', 'Salario dominical', 'Bono producción', 'Subsidio frontera', 'Otros bonos y pagos', 'RC-IVA', 'Aporte Caja Salud', 'Aporte AFP', 'Otros descuentos'];
    var filas = [cab];
    calc.filas.forEach(function (x, i) {
      var e = x.emp, r = x.r;
      var retiro = enMes(e.fechaRetiro, p);
      filas.push([i + 1, e.tipoDoc || 'CI', String(e.ci) + (e.complemento ? '-' + e.complemento : ''), e.expedido || '', U.fecha(e.fechaNac), U.mayus(e.apPaterno), U.mayus(e.apMaterno),
        U.mayus(e.nombres), U.mayus(e.nacionalidad || 'BOLIVIANA'), e.sexo || '', +(e.jubilado || 0), e.aportaAfp === '0' || e.aportaAfp === 0 ? 0 : 1, +(e.discapacidad || 0), +(e.tutorDiscapacidad || 0),
        U.fecha(e.fechaIngreso), retiro ? U.fecha(e.fechaRetiro) : '', retiro ? (e.motivoRetiro || '') : '', +(e.cajaSaludCod || empresa.cajaSaludCod || 6), +(e.afpCod || 3), String(e.cua || ''),
        +(e.sucursal || 1), +(e.clasificacion || 4), e.cargo || '', +(e.modalidad || 1), +(e.tipoContrato || 1), r.dias, r.horasDia,
        U.punto(r.salarioGanado), U.punto(r.bonoAntiguedad), r.horasExtra || 0, U.punto(r.montoHorasExtra), r.horasNocturnas || 0, U.punto(r.montoNocturno || 0), 0, 0, '', '', '', r.dominicales ? U.punto(r.dominicales) : '',
        r.bonoProduccion ? U.punto(r.bonoProduccion) : '', '', U.punto(r.otrosBonos), U.punto(r.rcIva), U.punto(r.cajaSalud), U.punto(r.afp + r.ans), U.punto(r.anticipos + r.otrosDescuentos)]);
    });
    return filas;
  }
  X.ministerio = function (empresa, p, calc) {
    X.excel(nombreArchivo(empresa, p, 'Ministerio_Trabajo', 'xlsx'), [{ nombre: 'Planilla', filas: filasMinisterio(empresa, p, calc), anchos: Array(46).fill(14) }]);
  };
  /* CSV para importar en la OVT (instructivo del Ministerio): separado por comas, UTF-8, encabezados en la
     primera fila, fechas dd/mm/aaaa, decimales con punto y sin separador de miles, sin fila de totales. */
  X.csv = function (filas) {
    return filas.map(function (f) {
      return f.map(function (v) {
        /* Sin comas ni comillas dentro de un dato (ej. un cargo «Soporte, turno día»): la OVT separa solo por comas */
        return v === null || v === undefined ? '' : String(v).replace(/[\r\n,;"]+/g, ' ').replace(/\s+/g, ' ').trim();
      }).join(',');
    }).join('\r\n') + '\r\n';
  };
  X.ministerioCsv = function (empresa, p, calc) {
    U.descargar(nombreArchivo(empresa, p, 'Ministerio_Trabajo', 'csv'), X.csv(filasMinisterio(empresa, p, calc)), 'text/csv;charset=utf-8');
  };

  /* ---------- Gestora Pública ---------- */
  X.gestora = function (empresa, p, calc) {
    var cab = ['NRO', 'TIPO DE DOCUMENTO DE IDENTIDAD (I / E)', 'NÚMERO DE IDENTIDAD', 'COMPLEMENTO C.I.', 'CUA', 'PRIMER APELLIDO', 'SEGUNDO APELLIDO', 'APELLIDO DE CASADA',
      'PRIMER NOMBRE', 'SEGUNDO NOMBRE', 'TIPO DE NOVEDAD (I / R)', 'FECHA DE NOVEDAD', 'DÍAS COTIZADOS',
      'TIPO DE ASEGURADO (DEPENDIENTE - D, MINERO - M, ESTACIONAL - E, CONSULTOR EN LINEA - CL)', 'TOTAL GANADO', 'COTIZACIÓN ADICIONAL'];
    var filas = [cab], sinCua = [];
    calc.filas.forEach(function (x, i) {
      var e = x.emp;
      if (!e.cua) sinCua.push(U.nombreCompleto(e));
      var nov = '', fnov = '';
      if (enMes(e.fechaRetiro, p)) { nov = 'R'; fnov = U.fecha(e.fechaRetiro); }
      else if (enMes(e.fechaIngreso, p)) { nov = 'I'; fnov = U.fecha(e.fechaIngreso); }
      filas.push([i + 1, e.tipoDoc === 'PASAPORTE' || e.tipoDoc === 'CE' ? 'E' : 'I', String(e.ci), e.complemento || '', String(e.cua || ''), U.mayus(e.apPaterno), U.mayus(e.apMaterno),
        U.mayus(e.apCasada || ''), primerNombre(e), segundoNombre(e), nov, fnov, x.r.dias, e.tipoAsegurado || 'D', r2(x.r.totalGanado), '']);
    });
    X.excel(nombreArchivo(empresa, p, 'Gestora_Publica', 'xlsx'), [{ nombre: 'Gestora', filas: filas, anchos: [6, 10, 12, 10, 12, 16, 16, 14, 14, 14, 10, 12, 10, 14, 12, 12] }]);
    return sinCua;
  };

  /* ---------- Caja de Salud ---------- */
  X.cajaSalud = function (empresa, p, calc) {
    var filas = [[empresa.razonSocial + ' - NIT ' + empresa.nit + (empresa.nroPatronalCaja ? ' - N° Patronal ' + empresa.nroPatronalCaja : '')],
      ['PLANILLA DE APORTES A LA CAJA DE SALUD - ' + U.mayus(Calc.MESES[p.mes - 1]) + ' ' + p.anio], [],
      ['Nro', 'CI', 'Apellido paterno', 'Apellido materno', 'Nombres', 'Cargo', 'Fecha de ingreso', 'Días trabajados', 'Total ganado', 'Aporte ' + calc.cfg.cajaSalud + '%']];
    calc.filas.forEach(function (x, i) {
      var e = x.emp;
      filas.push([i + 1, String(e.ci), U.mayus(e.apPaterno), U.mayus(e.apMaterno), U.mayus(e.nombres), e.cargo, U.fecha(e.fechaIngreso), x.r.dias, r2(x.r.totalGanado), r2(x.r.cajaSalud)]);
    });
    filas.push(['', '', '', '', '', '', '', 'TOTAL', calc.totales.totalGanado, calc.totales.cajaSalud]);
    X.excel(nombreArchivo(empresa, p, 'Caja_Salud', 'xlsx'), [{ nombre: 'Caja de Salud', filas: filas, anchos: [6, 12, 16, 16, 20, 24, 12, 10, 12, 12] }]);
  };

  /* ---------- Impuestos: RC-IVA dependientes (planilla para el F-608 / Facilito) ---------- */
  X.impuestos = function (empresa, p, calc) {
    var filas = [['NRO.', 'CUR DEPENDIENTE', 'TOTAL GANADO', 'VIÁTICOS', 'REFRIGERIO', 'OTROS INGRESOS']], sinCod = [];
    calc.filas.forEach(function (x, i) {
      var e = x.emp;
      if (!e.codDependiente) sinCod.push(U.nombreCompleto(e));
      filas.push([i + 1, String(e.codDependiente || ''), r2(x.r.totalGanado), 0, 0, 0]);
    });
    var det = [['CI', 'Nombre', 'Total ganado', 'AFP + ANS', 'Neto', 'Mínimo no imponible', 'Sujeto a impuesto', 'Impuesto 13%', 'Crédito 13% SMN', 'Crédito facturas F-110', 'Saldo a favor mes anterior', 'RC-IVA a retener', 'Saldo a favor para el mes siguiente']];
    calc.filas.forEach(function (x) {
      var d = x.r.rcIvaDetalle;
      det.push([String(x.emp.ci), U.nombreCompleto(x.emp), x.r.totalGanado, r2(x.r.afp + x.r.ans), d.neto, d.minimo, d.sujeto, d.impuesto, d.creditoSMN, d.creditoFacturas, d.saldoAnterior || 0, d.aPagar, d.saldoFavor]);
    });
    X.excel(nombreArchivo(empresa, p, 'RC-IVA_Dependientes', 'xlsx'), [
      { nombre: 'Planilla Impuestos', filas: filas, anchos: [6, 16, 14, 10, 12, 14] },
      { nombre: 'Detalle RC-IVA', filas: det, anchos: [12, 30].concat(Array(11).fill(14)) }]);
    return sinCod;
  };

  /* ---------- Asiento contable ---------- */
  X.asiento = function (empresa, p, calc) {
    var a = Doc.asientoLineas(calc), filas = [['Cuenta', 'Debe', 'Haber']];
    a.debe.forEach(function (l) { filas.push([l[0], l[1], '']); });
    a.haber.forEach(function (l) { filas.push([l[0], '', l[1]]); });
    filas.push(['SUMAS IGUALES', r2(a.debe.reduce(function (s, l) { return s + l[1]; }, 0)), r2(a.haber.reduce(function (s, l) { return s + l[1]; }, 0))]);
    X.excel(X.nombreDoc(X.NOMBRES.asiento, empresa, p) + '.xlsx', [{ nombre: 'Asiento', filas: filas, anchos: [46, 14, 14] }]);
  };

  /* ---------- Base de datos del personal ---------- */
  X.CAMPOS_PERSONAL = [
    ['ci', 'CI'], ['complemento', 'Complemento'], ['expedido', 'Expedido'], ['nombres', 'Nombre(s)'], ['apPaterno', 'Apellido Paterno'], ['apMaterno', 'Apellido Materno'],
    ['apCasada', 'Apellido de casada'], ['sexo', 'Sexo'], ['fechaNac', 'F. Nacimiento'], ['nacionalidad', 'Nacionalidad'], ['celular', 'Celular'], ['correo', 'Correo'],
    ['cargo', 'Cargo'], ['horario', 'Horarios de Trabajo'], ['fechaIngreso', 'Fecha de Ingreso'], ['fechaRetiro', 'Fecha de Retiro'], ['motivoRetiro', 'Motivo de retiro'],
    ['estado', 'Estado'], ['sueldoBasico', 'Sueldo Básico'], ['banco', 'Banco'], ['cuenta', 'Cuenta Bancaria'], ['cua', 'CUA'], ['codDependiente', 'COD. IMPUESTOS 110'],
    ['enlaceContrato', 'Enlace del contrato'], ['notas', 'Notas']];
  X.personal = function (empresa, empleados) {
    var filas = [X.CAMPOS_PERSONAL.map(function (c) { return c[1]; })];
    empleados.forEach(function (e) {
      filas.push(X.CAMPOS_PERSONAL.map(function (c) {
        var v = e[c[0]];
        if (/^fecha/.test(c[0])) return U.fecha(v);
        if (c[0] === 'sueldoBasico') return Calc.num(v);
        return v === undefined || v === null ? '' : String(v);
      }));
    });
    X.excel(nombreArchivo(empresa, null, 'Personal', 'xlsx'), [{ nombre: 'Personal', filas: filas, anchos: X.CAMPOS_PERSONAL.map(function () { return 16; }) }]);
  };

  /* ---------- Historial de sueldos (todas las planillas) ---------- */
  X.historial = function (empresa) {
    var filas = [['Año', 'Mes', 'Estado', 'CI', 'Nombre', 'Cargo', 'Días', 'Salario ganado', 'Bono antigüedad', 'Horas extra', 'Otros ingresos', 'Total ganado', 'AFP', 'ANS', 'RC-IVA',
      'Anticipos', 'Otros descuentos', 'Total descuentos', 'Líquido pagable', 'Caja salud', 'Gestora patronal']];
    D.planillas(empresa.id).slice().reverse().forEach(function (p) {
      D.calcularPlanilla(p).filas.forEach(function (x) {
        var r = x.r;
        filas.push([p.anio, Calc.MESES[p.mes - 1], p.estado, String(x.emp.ci), U.nombreCompleto(x.emp), x.emp.cargo, r.dias, r.salarioGanado, r.bonoAntiguedad, r.montoHorasExtra,
          r2(r.bonoProduccion + r.dominicales + r.otrosBonos), r.totalGanado, r.afp, r.ans, r.rcIva, r.anticipos, r.otrosDescuentos, r.totalDescuentos, r.liquido, r.cajaSalud, r.gestoraPatronal]);
      });
    });
    X.excel(nombreArchivo(empresa, null, 'Historial_Sueldos', 'xlsx'), [{ nombre: 'Historial', filas: filas, anchos: [6, 11, 9, 12, 30, 22].concat(Array(14).fill(12)) }]);
  };

  /* ---------- Aguinaldos ----------
     Excel con fórmulas (se puede revisar el cálculo en el mismo archivo):
     Promedio = promedio de los meses con monto; Aguinaldo = promedio ÷ 12 × meses + promedio ÷ 360 × días,
     solo si trabajó 90 días o más. Encabezado verde NUMMEROS, totales con SUMA y hoja «Por grupo». */
  X.NOMBRES.aguinaldos = 'Planilla de Aguinaldos';
  X.NOMBRES.aguinaldosInforme = 'Informe de Aguinaldos';
  X.NOMBRES.aguinaldosBanco = 'Planilla Banco Ganadero Aguinaldos';
  X.aguinaldos = function (empresa, anio, filasAg) {
    var cab = ['Nro', 'CI', 'Nombre', 'Cargo', 'Grupo', 'Fecha ingreso', 'Septiembre', 'Octubre', 'Noviembre', 'Promedio', 'Meses', 'Días', 'Días totales', 'Aguinaldo', 'Banco', 'Cuenta'];
    var fuente = function (b, color) { return { name: 'Century Gothic', sz: 9, bold: !!b, color: color ? { rgb: color } : undefined }; };
    var borde = { top: { style: 'thin', color: { rgb: 'C9D6CE' } }, bottom: { style: 'thin', color: { rgb: 'C9D6CE' } } };
    var ws = {}, R0 = 4; // fila (0 = primera) donde van los encabezados
    var cel = function (c, r, v, s, z, f) {
      var o = { t: f ? 'n' : (typeof v === 'number' ? 'n' : 's'), v: v === undefined || v === null ? '' : v, s: s || {} };
      if (z) o.z = z; if (f) o.f = f;
      ws[XLSX.utils.encode_cell({ c: c, r: r })] = o;
    };
    cel(0, 0, 'PLANILLA DE AGUINALDO DE NAVIDAD — GESTIÓN ' + anio, { font: { name: 'Century Gothic', sz: 13, bold: true, color: { rgb: '0B2B26' } } });
    cel(0, 1, U.mayus(empresa.razonSocial) + ' | NIT: ' + (empresa.nit || '') + ' | Expresado en bolivianos', { font: fuente(false, '235347') });
    cel(0, 2, 'Promedio del total ganado de septiembre, octubre y noviembre × tiempo trabajado en el año (mínimo 3 meses). Sin descuentos de Gestora ni RC-IVA.', { font: { name: 'Century Gothic', sz: 8, italic: true, color: { rgb: '557363' } } });
    var estCab = { font: fuente(true, 'FFFFFF'), fill: { patternType: 'solid', fgColor: { rgb: '235347' } }, alignment: { horizontal: 'center', vertical: 'center', wrapText: true } };
    cab.forEach(function (t, c) { cel(c, R0, t, JSON.parse(JSON.stringify(estCab))); });
    filasAg.forEach(function (f, i) {
      var r = R0 + 1 + i, n = r + 1, s = function () { return { font: fuente(), border: borde }; };
      var L = function (c) { return XLSX.utils.encode_col(c) + n; };
      var ing = Calc.aFecha(f.emp.fechaIngreso);
      [i + 1, String(f.emp.ci || ''), U.nombreCompleto(f.emp), f.emp.cargo || '', f.emp.grupo || ''].forEach(function (v, c) { cel(c, r, v, s()); });
      if (ing) cel(5, r, Math.round((Date.UTC(ing.getFullYear(), ing.getMonth(), ing.getDate()) - Date.UTC(1899, 11, 30)) / 86400000), s(), 'dd/mm/yyyy');
      else cel(5, r, '', s());
      f.meses.forEach(function (m, j) { cel(6 + j, r, r2(m), s(), '#,##0.00'); });
      cel(9, r, f.a.promedio, s(), '#,##0.00', 'IFERROR(AVERAGEIF(' + L(6) + ':' + L(8) + ',">0"),0)');
      cel(10, r, f.a.meses, s(), '0');
      cel(11, r, f.a.dias, s(), '0');
      cel(12, r, f.a.diasTotales, s(), '0', L(10) + '*30+' + L(11));
      var sA = s(); sA.font = fuente(true, '0B2B26');
      cel(13, r, f.a.aguinaldo, sA, '#,##0.00', 'IF(' + L(12) + '>=90,ROUND(' + L(9) + '/12*' + L(10) + '+' + L(9) + '/360*' + L(11) + ',2),0)');
      cel(14, r, f.emp.banco || '', s());
      cel(15, r, String(f.emp.cuenta || ''), s());
    });
    var ini = R0 + 2, finF = R0 + 1 + filasAg.length, rt = finF; // fila (0-based) de totales = una después de la última
    var estTot = { font: fuente(true, 'FFFFFF'), fill: { patternType: 'solid', fgColor: { rgb: '0B2B26' } } };
    for (var c = 0; c < cab.length; c++) {
      var col = XLSX.utils.encode_col(c);
      if (c === 2) cel(c, rt, 'TOTAL AGUINALDOS (' + filasAg.length + ' personas)', JSON.parse(JSON.stringify(estTot)));
      else if (c === 13) cel(c, rt, r2(filasAg.reduce(function (t, f) { return t + f.a.aguinaldo; }, 0)), JSON.parse(JSON.stringify(estTot)), '#,##0.00', 'SUM(' + col + ini + ':' + col + finF + ')');
      else cel(c, rt, '', JSON.parse(JSON.stringify(estTot)));
    }
    ws['!ref'] = XLSX.utils.encode_range({ s: { c: 0, r: 0 }, e: { c: cab.length - 1, r: rt } });
    ws['!cols'] = [5, 11, 30, 22, 11, 11, 12, 12, 12, 12, 7, 6, 8, 13, 12, 16].map(function (w) { return { wch: w }; });
    ws['!rows'] = []; ws['!rows'][R0] = { hpt: 28 };
    ws['!autofilter'] = { ref: XLSX.utils.encode_range({ s: { c: 0, r: R0 }, e: { c: cab.length - 1, r: finF - 1 } }) };
    var wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, ws, 'Aguinaldos');
    /* Por grupo (Yango, Junkers…) */
    var g = {}; filasAg.forEach(function (f) { var k = f.emp.grupo || 'Sin grupo'; g[k] = g[k] || { n: 0, v: 0 }; g[k].n++; g[k].v += f.a.aguinaldo; });
    var ks = Object.keys(g).sort(function (a, b) { return a === 'Sin grupo' ? 1 : b === 'Sin grupo' ? -1 : a.localeCompare(b, 'es'); });
    if (ks.length > 1 || (ks.length === 1 && ks[0] !== 'Sin grupo')) {
      var fg = [['Grupo', 'Personas', 'Aguinaldo (Bs)']];
      ks.forEach(function (k) { fg.push([k, g[k].n, r2(g[k].v)]); });
      fg.push(['TOTAL', filasAg.length, r2(filasAg.reduce(function (t, f) { return t + f.a.aguinaldo; }, 0))]);
      var wg = XLSX.utils.aoa_to_sheet(fg); wg['!cols'] = [{ wch: 22 }, { wch: 10 }, { wch: 16 }];
      for (var i2 = 1; i2 < fg.length; i2++) { var cc = wg['C' + (i2 + 1)]; if (cc) cc.z = '#,##0.00'; }
      ['A1', 'B1', 'C1'].forEach(function (a) { wg[a].s = JSON.parse(JSON.stringify(estCab)); });
      XLSX.utils.book_append_sheet(wb, wg, 'Por grupo');
    }
    XLSX.writeFile(wb, X.nombreDoc(X.NOMBRES.aguinaldos + ' ' + anio, empresa, null) + '.xlsx');
  };
  /* Archivo para el Banco Ganadero: mismo formato que el de sueldos, con el aguinaldo como importe */
  X.bancoAguinaldos = function (empresa, anio, filasAg, fechaPago, glosa) {
    var calc = { filas: filasAg.map(function (f) { return { emp: f.emp, r: { liquido: f.a.aguinaldo } }; }) };
    return X.bancoGanadero(empresa, { anio: anio, mes: 12 }, calc, fechaPago, glosa, X.nombreDoc(X.NOMBRES.aguinaldosBanco + ' ' + anio, empresa, null) + '.xlsx');
  };

  /* ---------- Provisión de aguinaldo vs. aguinaldo (Excel) ---------- */
  X.NOMBRES.provision = 'Provision de Aguinaldos';
  /* ---------- Sueldos y provisión del año por persona (Aguinaldos → «Sueldos y provisión», versión 29) ----------
     12 columnas de total ganado + 12 de provisión, con totales por fila y por columna como fórmulas (SUMA). */
  X.sueldosProvision = function (empresa, anio, filas, tot, grupo, pct, dicEstimado) {
    /* Igual que la pantalla (versión 38): cada mes con dos columnas, «Total ganado» y «Prov.», y el nombre del mes arriba */
    var MES = Calc.MESES, enc = XLSX.utils.encode_cell, col = function (c) { return XLSX.utils.encode_col(c); };
    var G0 = 7, gc = function (m) { return G0 + 2 * m; }, pc = function (m) { return G0 + 2 * m + 1; };
    var TG = G0 + 24, TP = TG + 1, AG = TP + 1, DF = AG + 1, OB = DF + 1;
    var fijas = ['Nro', 'Nombre completo', 'CI', 'Grupo', 'Estado', 'Fecha ingreso', 'Fecha retiro'];
    var cab1 = fijas.slice(), cab2 = fijas.map(function () { return ''; });
    MES.forEach(function (m, j) { cab1.push(m.toUpperCase(), ''); cab2.push(j === 11 && dicEstimado ? 'Prom. (Sep, Oct, Nov)' : 'Total ganado', 'Prov.'); });
    ['TOTAL GANADO', 'TOTAL PROVISIÓN', 'Aguinaldo', 'Provisión − aguinaldo', 'Observación'].forEach(function (t) { cab1.push(t); cab2.push(''); });
    var titulo = [['SUELDOS (TOTAL GANADO) Y PROVISIÓN DE AGUINALDO ' + String(pct).replace('.', ',') + ' % — GESTIÓN ' + anio + (grupo ? ' — GRUPO ' + U.mayus(grupo) : '')],
      [U.mayus(empresa.razonSocial)],
      [dicEstimado ? 'Diciembre sin planilla: en las personas activas se usa el promedio de septiembre, octubre y noviembre (estimado).' : ''], []];
    var R0 = titulo.length, R1 = R0 + 1, aoa = titulo.concat([cab1, cab2]);
    filas.forEach(function (f, i) {
      var x = f.x, obs = [], meses = [];
      if (f.dicEst) obs.push('Diciembre estimado');
      obs.push(!f.aguinaldo ? 'Aguinaldo no corresponde (menos de 3 meses)' : x.retirado ? 'Aguinaldo pagado en el finiquito' : 'Aguinaldo a pagar en diciembre');
      for (var m = 0; m < 12; m++) meses.push(f.ganado[m] === null ? '' : f.ganado[m], f.prov[m] === null ? '' : f.prov[m]);
      aoa.push([i + 1, U.nombreCompleto(x.emp), String(x.emp.ci || ''), x.grupo || '', x.retirado ? 'Retirado' : 'Activo', U.fecha(x.emp.fechaIngreso), x.emp.fechaRetiro ? U.fecha(x.emp.fechaRetiro) : '']
        .concat(meses, [0, 0, f.aguinaldo, 0, obs.join(' · ')]));
    });
    var nF = filas.length, ultimo = R1 + nF; // fila (base 0) de la última persona
    aoa.push(['', 'TOTAL · ' + nF, '', '', '', '', ''].concat(Array(DF - G0 + 1).fill(0), ['']));
    var ws = XLSX.utils.aoa_to_sheet(aoa);
    var f1 = R1 + 2, fN = ultimo + 1; // filas de Excel (base 1) de la primera y última persona
    var lista = function (fn, fx) { var l = []; for (var m = 0; m < 12; m++) l.push(col(fn(m)) + fx); return l.join(','); };
    var rojo = { font: { color: { rgb: 'C0392B' } } };
    for (var r = R1 + 1; r <= ultimo; r++) {
      var fx = r + 1, fi = filas[r - R1 - 1];
      ws[enc({ c: TG, r: r })] = { t: 'n', f: 'SUM(' + lista(gc, fx) + ')' };
      ws[enc({ c: TP, r: r })] = { t: 'n', f: 'SUM(' + lista(pc, fx) + ')' };
      ws[enc({ c: DF, r: r })] = { t: 'n', f: col(TP) + fx + '-' + col(AG) + fx };
      if (fi.x.retirado) for (var c0 = 0; c0 <= OB; c0++) { var q0 = ws[enc({ c: c0, r: r })]; if (q0) q0.s = JSON.parse(JSON.stringify(rojo)); }
      if (fi.dicEst) [gc(11), pc(11)].forEach(function (c) { var a = ws[enc({ c: c, r: r })]; if (a) a.s = { font: { italic: true, color: { rgb: '235347' } } }; });
    }
    var rt = ultimo + 1;
    for (var c = G0; c <= DF; c++) ws[enc({ c: c, r: rt })] = { t: 'n', f: 'SUM(' + col(c) + f1 + ':' + col(c) + fN + ')', s: { font: { bold: true } } };
    ws[enc({ c: 1, r: rt })].s = { font: { bold: true } };
    var verde = { font: { bold: true, color: { rgb: 'FFFFFF' } }, fill: { patternType: 'solid', fgColor: { rgb: '235347' } }, alignment: { wrapText: true, vertical: 'center', horizontal: 'center' }, border: { left: { style: 'thin', color: { rgb: 'FFFFFF' } } } };
    for (var cc = 0; cc <= OB; cc++) [R0, R1].forEach(function (rr) { var a = enc({ c: cc, r: rr }); if (!ws[a]) ws[a] = { t: 's', v: '' }; ws[a].s = JSON.parse(JSON.stringify(verde)); });
    ws['!merges'] = [];
    for (var cf = 0; cf < G0; cf++) ws['!merges'].push({ s: { r: R0, c: cf }, e: { r: R1, c: cf } });
    for (var mm = 0; mm < 12; mm++) ws['!merges'].push({ s: { r: R0, c: gc(mm) }, e: { r: R0, c: pc(mm) } });
    for (var cu = TG; cu <= OB; cu++) ws['!merges'].push({ s: { r: R0, c: cu }, e: { r: R1, c: cu } });
    Object.keys(ws).forEach(function (a) {
      if (a[0] === '!') return;
      var q = XLSX.utils.decode_cell(a);
      if (q.r > R1 && q.c >= G0 && q.c <= DF) ws[a].z = '#,##0.00';
    });
    ws['A1'].s = { font: { bold: true, sz: 13, color: { rgb: '0B2B26' } } };
    ws['!cols'] = [5, 34, 11, 10, 9, 11, 11].concat(Array(24).fill(11), [13, 14, 12, 13, 44]).map(function (w) { return { wch: w }; });
    ws['!rows'] = []; ws['!rows'][R0] = { hpt: 20 }; ws['!rows'][R1] = { hpt: 20 };
    ws['!autofilter'] = { ref: XLSX.utils.encode_range({ s: { c: 0, r: R1 }, e: { c: OB, r: ultimo } }) };
    ws['!freeze'] = { xSplit: 2, ySplit: R1 + 1 };
    var wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, ws, 'Sueldos y provisión');
    XLSX.writeFile(wb, X.nombreDoc('Sueldos y Provision Aguinaldo ' + anio + (grupo ? ' ' + grupo : ''), empresa, null) + '.xlsx');
  };

  X.provisionAguinaldos = function (empresa, datos, grupo) {
    var R = Doc.resumenProvision(datos, grupo), anio = datos.anio, MES = Calc.MESES;
    var cab = ['Nro', 'CI', 'Nombre', 'Grupo', 'Estado', 'Fecha ingreso', 'Fecha retiro'].concat(MES.map(function (m) { return 'Prov. ' + m.slice(0, 3); }),
      ['Provisión total', 'Meses del promedio', 'Mes 1', 'Mes 2', 'Mes 3', 'Promedio', 'Meses', 'Días', 'Aguinaldo que corresponde', 'Provisión − aguinaldo', 'Observación']);
    var f = [cab];
    R.activos.concat(R.retirados).forEach(function (x, i) {
      var obs = !x.aguinaldo ? 'No corresponde (menos de 3 meses)' : x.retirado ? 'Pagado en finiquito' : 'A pagar en diciembre';
      if (x.estimado) obs += ' - promedio con sueldo básico';
      f.push([i + 1, String(x.emp.ci || ''), U.nombreCompleto(x.emp), x.grupo || '', x.retirado ? 'Retirado' : 'Activo', U.fecha(x.emp.fechaIngreso), x.emp.fechaRetiro ? U.fecha(x.emp.fechaRetiro) : '']
        .concat(MES.map(function (m, j) { return x.prov[j + 1] !== undefined ? x.prov[j + 1] : ''; }),
          [x.provTotal, x.mesesBase.map(function (q) { return MES[q.mes - 1].slice(0, 3) + ' ' + q.anio; }).join(', ')], x.montosBase.map(r2),
          [x.a.promedio, x.a.meses, x.a.dias, x.aguinaldo, x.diferencia, obs]));
    });
    var n = f.length;
    f.push(['', '', 'TOTAL', '', '', '', ''].concat(MES.map(function (m, j) { return r2(R.personas.reduce(function (s, x) { return s + (x.prov[j + 1] || 0); }, 0)); }),
      [R.provTotal, '', '', '', '', '', '', '', r2(R.agAct + R.agRet), r2(R.provTotal - R.agAct - R.agRet), '']));
    var res = [['PROVISIÓN DE AGUINALDO VS. AGUINALDO QUE CORRESPONDE — GESTIÓN ' + anio + (grupo ? ' — GRUPO ' + grupo : '')], [U.mayus(empresa.razonSocial)], [],
      ['Concepto', 'Bs'],
      ['(A) Provisión de las personas activas', R.provAct], ['(B) Provisión de las personas retiradas (aguinaldo ya pagado en finiquito)', R.provRet],
      ['(C) Total provisionado (A + B)', R.provTotal], ['(D) Aguinaldo a pagar en diciembre (activos)', R.agAct],
      ['(E) Saldo de la provisión después de pagar el aguinaldo (C − D)', r2(R.provTotal - R.agAct)]];
    if (R.dicEstimado) res.push(['(F) Provisión de diciembre estimada (si el cliente la envía)', R.dicEstimado], ['(G) Saldo final con diciembre (E + F)', r2(R.provTotal - R.agAct + R.dicEstimado)]);
    res.push([], ['Aguinaldo de los retirados pagado en finiquitos (informativo)', R.agRet], []);
    var iniMes = res.length;
    res.push(['Mes', 'Personas', 'Total ganado', 'Provisión', 'De activos', 'De retirados']);
    R.meses.forEach(function (m) { res.push(m.hay ? [MES[m.mes - 1], m.personas, m.ganado, m.prov, m.provAct, m.provRet] : [MES[m.mes - 1], 'sin planilla']); });
    var hojaRes = XLSX.utils.aoa_to_sheet(res), hojaPer = XLSX.utils.aoa_to_sheet(f);
    var verde = { font: { bold: true, color: { rgb: 'FFFFFF' } }, fill: { patternType: 'solid', fgColor: { rgb: '235347' } }, alignment: { wrapText: true, vertical: 'center' } };
    cab.forEach(function (t, c) { var a = XLSX.utils.encode_cell({ c: c, r: 0 }); hojaPer[a].s = JSON.parse(JSON.stringify(verde)); });
    Object.keys(hojaPer).forEach(function (a) { if (a[0] !== '!' && typeof hojaPer[a].v === 'number' && XLSX.utils.decode_cell(a).c > 6) hojaPer[a].z = '#,##0.00'; });
    Object.keys(hojaRes).forEach(function (a) {
      if (a[0] === '!' || typeof hojaRes[a].v !== 'number') return;
      var q = XLSX.utils.decode_cell(a); if (!(q.r > iniMes && q.c === 1)) hojaRes[a].z = '#,##0.00';
    });
    hojaRes['A1'].s = { font: { bold: true, sz: 13, color: { rgb: '0B2B26' } } };
    hojaRes['!cols'] = [{ wch: 66 }, { wch: 14 }, { wch: 14 }, { wch: 14 }, { wch: 14 }, { wch: 14 }];
    hojaPer['!cols'] = [6, 11, 30, 11, 10, 11, 11].concat(MES.map(function () { return 10; }), [13, 26, 11, 11, 11, 11, 7, 6, 14, 14, 34]).map(function (w) { return { wch: w }; });
    hojaPer['!autofilter'] = { ref: XLSX.utils.encode_range({ s: { c: 0, r: 0 }, e: { c: cab.length - 1, r: n - 1 } }) };
    var wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, hojaRes, 'Resumen');
    XLSX.utils.book_append_sheet(wb, hojaPer, 'Por persona');
    XLSX.writeFile(wb, X.nombreDoc(X.NOMBRES.provision + ' ' + anio + (grupo ? ' ' + grupo : ''), empresa, null) + '.xlsx');
  };

  /* ---------- Plantilla vacía para cargar personal ---------- */
  /* ---------- Finiquito (Excel con fórmulas, mismo orden que el formulario del Ministerio) ---------- */
  X.NOMBRES.finiquito = 'Finiquito';
  X.finiquito = function (empresa, k, f, r) {
    var ws = {}, fila = 0;
    var F = function (b, color, sz) { return { name: 'Century Gothic', sz: sz || 9, bold: !!b, color: color ? { rgb: color } : undefined }; };
    var cel = function (c, rr, v, st, z, fo) {
      var o = { t: fo || typeof v === 'number' ? 'n' : 's', v: v === undefined || v === null ? '' : v, s: st || { font: F() } };
      if (z) o.z = z; if (fo) o.f = fo;
      ws[XLSX.utils.encode_cell({ c: c, r: rr })] = o;
      return XLSX.utils.encode_cell({ c: c, r: rr });
    };
    var M = '#,##0.00';
    var cab = { font: F(true, 'FFFFFF'), fill: { patternType: 'solid', fgColor: { rgb: '235347' } }, alignment: { horizontal: 'center', vertical: 'center', wrapText: true } };
    var tot = { font: F(true, 'FFFFFF'), fill: { patternType: 'solid', fgColor: { rgb: '0B2B26' } } };
    var sec = { font: F(true, '0B2B26', 10) };
    var gris = { font: F(false, '557363') };
    var neg = { font: F(true, '0B2B26') };
    var c2 = function (o) { return JSON.parse(JSON.stringify(o)); };
    cel(0, fila++, 'FINIQUITO — LIQUIDACIÓN DE BENEFICIOS SOCIALES', { font: F(true, '0B2B26', 13) });
    cel(0, fila++, U.mayus(empresa.razonSocial) + ' | NIT: ' + (empresa.nit || '') + ' | Expresado en bolivianos', { font: F(false, '235347') });
    fila++;
    cel(0, fila++, 'I. DATOS GENERALES', sec);
    var ci = (k.ci || '') + (k.complemento ? '-' + k.complemento : '') + (k.expedido ? ' ' + k.expedido : '');
    [['Razón social', U.mayus(empresa.razonSocial)], ['Rama de actividad económica', f.rama || ''], ['Domicilio de la empresa', empresa.direccion || ''],
      ['Nombre del trabajador', U.mayus(U.nombreCompleto(k))], ['Estado civil', f.estadoCivil || ''], ['Domicilio del trabajador', f.domicilio || ''],
      ['Profesión u ocupación', k.cargo || ''], ['C.I.', ci], ['Fecha de ingreso', U.fecha(f.fechaIngreso)], ['Fecha de retiro', U.fecha(f.fechaRetiro)],
      ['Motivo del retiro', U.mayus(Doc.MOTIVOS[r.motivo] || r.motivo)]].forEach(function (d) { cel(0, fila, d[0], gris); cel(1, fila++, d[1], neg); });
    cel(0, fila, 'Remuneración mensual', gris); cel(1, fila++, r2(f.remuneracion || k.sueldoBasico), neg, M);
    fila++;
    cel(0, fila, 'Tiempo de servicio', gris); cel(1, fila, 'Años', cab); cel(2, fila, 'Meses', cab); cel(3, fila++, 'Días', cab);
    var rT = fila; cel(1, fila, r.tiempo.anios, neg, '0'); cel(2, fila, r.tiempo.meses, neg, '0'); cel(3, fila++, r.tiempo.dias, neg, '0');
    var A = 'B' + (rT + 1), Me = 'C' + (rT + 1), Di = 'D' + (rT + 1);
    fila++;
    cel(0, fila++, 'II. REMUNERACIÓN PROMEDIO INDEMNIZABLE (3 ÚLTIMOS MESES)', sec);
    var meses = f.mesesNombres || ['Mes 1', 'Mes 2', 'Mes 3'];
    ['Concepto'].concat(meses).concat(['Totales']).forEach(function (t, c) { cel(c, fila, t, c2(cab)); }); fila++;
    var rA = fila; cel(0, fila, 'A) Remuneración mensual'); r.sueldos.forEach(function (v, i) { cel(1 + i, fila, v, null, M); }); cel(4, fila, r2(r.sueldos[0] + r.sueldos[1] + r.sueldos[2]), neg, M, 'SUM(B' + (fila + 1) + ':D' + (fila + 1) + ')'); fila++;
    var rB = fila; cel(0, fila, 'B) Otros conceptos percibidos' + (f.otrosConcepto ? ' (' + f.otrosConcepto + ')' : '')); r.otros.forEach(function (v, i) { cel(1 + i, fila, v, null, M); }); cel(4, fila, r2(r.otros[0] + r.otros[1] + r.otros[2]), neg, M, 'SUM(B' + (fila + 1) + ':D' + (fila + 1) + ')'); fila++;
    cel(0, fila, 'Total', c2(tot));
    ['B', 'C', 'D', 'E'].forEach(function (L, i) { cel(1 + i, fila, i < 3 ? r.totMes[i] : r.total3, c2(tot), M, L + (rA + 1) + '+' + L + (rB + 1)); });
    var rTot = fila++;
    cel(0, fila, 'III. Promedio indemnizable (total ÷ meses con datos)', neg);
    var P = cel(4, fila, r.promedio, c2(tot), M, 'ROUND(E' + (rTot + 1) + '/MAX(1,COUNTIF(B' + (rTot + 1) + ':D' + (rTot + 1) + ',">0")),2)'); fila++;
    fila++;
    cel(0, fila, 'BENEFICIOS', c2(cab)); cel(1, fila, 'Detalle', c2(cab)); cel(2, fila, '', c2(cab)); cel(3, fila, '', c2(cab)); cel(4, fila, 'Bs', c2(cab)); fila++;
    var ini = fila;
    var linea = function (et, det, v, fo) { cel(0, fila, et); cel(1, fila, det, gris); cel(4, fila, v, null, M, fo); fila++; };
    var forz = r.motivo === 'FORZOSO', conInd = r.cumple90 && r.motivo !== 'ART16';
    linea('C) Desahucio (3 meses, retiro forzoso)', forz ? 'Corresponde' : 'No corresponde', r.desahucio, forz ? 'ROUND(' + P + '*3,2)' : null);
    linea('D) Indemnización por tiempo de trabajo', 'años', r.indAnios, conInd ? 'ROUND(' + P + '*' + A + ',2)' : null);
    linea('', 'meses', r.indMeses, conInd ? 'ROUND(' + P + '/12*' + Me + ',2)' : null);
    linea('', 'días', r.indDias, conInd ? 'ROUND(' + P + '/360*' + Di + ',2)' : null);
    cel(2, fila, r.agMeses, neg, '0'); cel(3, fila, r.agDias, neg, '0');
    var agF = r.aguinaldoPagado || !r.cumple90 ? null : 'ROUND(' + P + '/12*C' + (fila + 1) + '+' + P + '/360*D' + (fila + 1) + ',2)';
    linea('Aguinaldo de Navidad', r.aguinaldoPagado ? 'Ya pagado' : 'meses (C) y días (D) →', r.aguinaldo, agF);
    cel(2, fila, r.vacProp, neg, '0.00');
    linea('Vacación (duodécimas)', 'días (C) →', r.vacPropMonto, 'ROUND(' + P + '/30*C' + (fila + 1) + ',2)');
    if (r.vacAnt) { cel(2, fila, r.vacAnt, neg, '0.00'); linea('Vacación gestiones anteriores', 'días (C) →', r.vacAntMonto, 'ROUND(' + P + '/30*C' + (fila + 1) + ',2)'); }
    linea('Prima legal (si corresponde)', f.primaDetalle || '', r.prima);
    var conAp = [];
    r.otrosPagos.forEach(function (o) { if (o.aportes) conAp.push('E' + (fila + 1)); linea('Otros: ' + o.concepto, o.aportes ? 'Con aportes' : '', o.monto); });
    cel(0, fila, 'IV. TOTAL BENEFICIOS SOCIALES', c2(tot)); [1, 2, 3].forEach(function (c) { cel(c, fila, '', c2(tot)); });
    var TB = cel(4, fila, r.totalBeneficios, c2(tot), M, 'SUM(E' + (ini + 1) + ':E' + fila + ')'); fila++;
    fila++;
    cel(0, fila, 'E) DEDUCCIONES', c2(cab)); [1, 2, 3].forEach(function (c) { cel(c, fila, '', c2(cab)); }); cel(4, fila, 'Bs', c2(cab)); fila++;
    var iniD = fila;
    r.deducciones.forEach(function (d) {
      cel(0, fila, d.concepto);
      cel(4, fila, d.monto, null, M, d.auto && conAp.length ? 'ROUND((' + conAp.join('+') + ')*' + Calc.num(f.afpPct || 12.71) + '/100,2)' : null); fila++;
    });
    if (!r.deducciones.length) { cel(0, fila, 'Sin deducciones', gris); cel(4, fila, 0, null, M); fila++; }
    cel(0, fila, 'Total deducciones', c2(tot)); [1, 2, 3].forEach(function (c) { cel(c, fila, '', c2(tot)); });
    var TD = cel(4, fila, r.totalDeducciones, c2(tot), M, 'SUM(E' + (iniD + 1) + ':E' + fila + ')'); fila++;
    fila++;
    cel(0, fila, 'V. IMPORTE LÍQUIDO A PAGAR (C + D − E)', c2(tot)); [1, 2, 3].forEach(function (c) { cel(c, fila, '', c2(tot)); });
    cel(4, fila, r.liquido, c2(tot), M, TB + '-' + TD); fila++;
    cel(0, fila++, 'Son: ' + Calc.numeroALetras(r.liquido), gris);
    cel(0, fila++, 'Plazo de pago: 15 días calendario desde el retiro' + (r.fechaLimite ? ' (hasta el ' + U.fecha(r.fechaLimite) + ')' : '') + '. Después se paga actualizado + 30 % de multa (D.S. 28699, art. 9).', { font: { name: 'Century Gothic', sz: 8, italic: true, color: { rgb: '557363' } } });
    ws['!ref'] = XLSX.utils.encode_range({ s: { c: 0, r: 0 }, e: { c: 4, r: fila } });
    ws['!cols'] = [44, 30, 13, 13, 15].map(function (w) { return { wch: w }; });
    var wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, ws, 'Finiquito');
    XLSX.writeFile(wb, X.NOMBRES.finiquito + ' - ' + U.nombreCompleto(k) + ' - ' + U.fecha(f.fechaRetiro).replace(/\//g, '-') + '.xlsx');
  };

  X.plantillaPersonal = function () {
    var ej = ['1234567', '', 'SC', 'Juan Carlos', 'Pérez', 'López', '', 'M', '15/03/1990', 'BOLIVIANA', '70000000', 'correo@ejemplo.com', 'Asistente', 'Lu - Vi 08:00 - 16:00',
      '01/01/2025', '', '', 'ACTIVO', 3300, 'GANADERO', '1234567890', '12345678', '1234567010', '', ''];
    X.excel('Plantilla_Personal_NUMMEROS.xlsx', [{ nombre: 'Personal', filas: [X.CAMPOS_PERSONAL.map(function (c) { return c[1]; }), ej], anchos: X.CAMPOS_PERSONAL.map(function () { return 16; }) }]);
  };

  global.X = X;
})(window);
