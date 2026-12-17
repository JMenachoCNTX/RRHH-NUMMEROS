/* NUMMEROS RRHH — documentos para imprimir o guardar en PDF
   Diseño único para todos los documentos (copiado del formato de estados financieros de CONTAX · NUMMEROS):
   carta, encabezado NUMMEROS + CONTAX, barra con datos del cliente (logo MTG), título, tablas con barras
   verde oscuro, firmas y pie "Elaborado por CONTAX · NUMMEROS" con los isotipos. */
(function (global) {
  'use strict';
  var bs = function (n) { return U.bs(n); };
  var e = U.esc;
  var L = {
    nummeros: 'assets/logos/nummeros-logotipo-horizontal-principal.svg',
    contax: 'assets/logos/contax-horizontal-color.svg',
    isoN: 'assets/logos/nummeros-isotipo-principal.svg',
    isoC: 'assets/logos/contax-isotipo-color.svg'
  };

  /* ---------- Marco común de cada hoja ---------- */
  function encabezado(emp, tituloCorto, periodo) {
    var logoCli = emp.logo ? '<img class="dn-logo-cli" src="' + e(emp.logo) + '" alt="' + e(emp.razonSocial) + '">' : '';
    return '<div class="dn-top"><div class="dn-marcas"><img class="dn-l-num" src="' + L.nummeros + '" alt="NUMMEROS"><span class="dn-div"></span>' +
      '<img class="dn-l-ctx" src="' + L.contax + '" alt="CONTAX"></div><span class="dn-lema">Sistemas a la medida de tu empresa</span></div>' +
      '<div class="dn-cab">' + logoCli + '<div class="dn-datos">' + e(U.mayus(emp.razonSocial)) + ' | NIT: ' + e(emp.nit) + (periodo ? ' | ' + e(periodo) : '') + (window.X && X.grupoActivo ? ' | Grupo ' + e(X.grupoActivo) : '') + '</div>' +
      '<div class="dn-tcorto">' + e(tituloCorto) + '</div><div class="dn-isos"><img src="' + L.isoN + '" alt="N"><img src="' + L.isoC + '" alt="CONTAX"></div></div>';
  }
  function titulo(t, sub) { return '<div class="dn-titulo"><h2>' + e(U.mayus(t)) + '</h2>' + (sub ? '<p>' + e(sub) + '</p>' : '') + '</div>'; }
  function pie() {
    return '<div class="dn-pie"><span>Elaborado por <b>CONTAX</b> · NUMMEROS</span><div class="dn-isos"><img src="' + L.isoN + '" alt="N"><img src="' + L.isoC + '" alt="CONTAX"></div></div>';
  }
  function firma(nombre, l1, l2) {
    return '<div class="dn-firma"><b>' + e(U.mayus(nombre || '')) + '</b>' + (l1 ? '<span>' + e(l1) + '</span>' : '') + (l2 ? '<span>' + e(l2) + '</span>' : '') + '</div>';
  }
  /* La representante legal firma todos los documentos; "Elaborado por" es quien prepara la planilla en CONTAX */
  function firmaRepresentante(emp, antes) { return firma(emp.representante || '', emp.ciRepresentante ? 'C.I.: ' + emp.ciRepresentante : '', (antes || '') + (emp.cargoRepresentante || 'Representante Legal')); }
  function firmaElaborado(emp) { return firma(emp.elaboradoPor || '', 'Elaborado por', emp.elaboradoCargo || 'Contador — CONTAX'); }
  function hoja(contenido, opc) {
    opc = opc || {};
    return '<div class="hoja doc-n' + (opc.horizontal ? ' horizontal' : '') + '">' + contenido + pie() + '</div>';
  }
  function control(txt, ok) { return '<p class="dn-control">' + txt + (ok ? ' ✓' : ' ✗') + '</p>'; }

  var Doc = {};

  /* Envía el HTML a la impresora (el usuario puede elegir "Guardar como PDF") */
  /* Si la vista previa está en pantalla completa, el navegador imprimiría solo esa ventana: primero se sale */
  function salirPantallaCompleta() {
    if (!document.fullscreenElement || !document.exitFullscreen) return Promise.resolve();
    return document.exitFullscreen().catch(function () {}).then(function () { return new Promise(function (r) { setTimeout(r, 350); }); });
  }
  /* titulo: nombre con el que se guarda el PDF (el navegador usa el título de la página) */
  Doc.imprimir = function (html, horizontal, titulo) {
    var cont = document.getElementById('impresion');
    if (titulo) {
      var antes = document.title, vuelto = false;
      var volver = function () { if (!vuelto) { vuelto = true; document.title = antes; } };
      document.title = titulo;
      window.addEventListener('afterprint', volver, { once: true });
      setTimeout(volver, 60000);
    }
    cont.innerHTML = '<style>@page{size:letter ' + (horizontal ? 'landscape' : 'portrait') + ';margin:18pt 22pt}</style>' + html;
    var imgs = Array.prototype.slice.call(cont.querySelectorAll('img'));
    Promise.all(imgs.map(function (i) { return i.complete ? 1 : new Promise(function (r) { i.onload = i.onerror = r; }); }))
      .then(salirPantallaCompleta)
      .then(function () { setTimeout(function () { window.print(); }, 50); });
  };

  /* ---------- Planilla de sueldos y salarios ---------- */
  Doc.planillaSueldos = function (empresa, p, calc) {
    var periodo = Calc.MESES[p.mes - 1] + ' ' + p.anio;
    var t = calc.totales, cfg = calc.cfg;
    var M = [
      ['Salario ganado (A)', 'salarioGanado'], ['Bono antig. (B)', 'bonoAntiguedad'], ['HE cant.', 'horasExtra', false, true], ['HE monto (C)', 'montoHorasExtra'],
      ['Otros bonos (D)', 'otrosBonos'], ['Total ganado (E)', 'totalGanado', true],
      ['AFP ' + String(cfg.afpLaboral).replace('.', ',') + '% (F)', 'afp'], ['Ap. Nal. Solidario (G)', 'ans'], ['RC-IVA (H)', 'rcIva'],
      ['Anticipos (I)', 'anticipos'], ['Otros desc. (J)', 'otrosDescuentos'], ['Total desc. (K)', 'totalDescuentos'], ['Líquido pagable (E-K)', 'liquido', true]
    ];
    if (t.montoNocturno > 0) {
      M[3] = ['HE monto (C1)', 'montoHorasExtra'];
      M.splice(4, 0, ['HE noct. cant.', 'horasNocturnas', false, true], ['HE nocturnas (C2)', 'montoNocturno']);
    }
    var celda = function (c, v) { var txt = c[3] ? Calc.textoHoras(v || 0) : bs(v); return '<td class="n' + (c[2] ? ' fuerte' : '') + '">' + txt + '</td>'; };
    var filas = calc.filas.map(function (x, i) {
      var em = x.emp, r = x.r;
      return '<tr><td class="c">' + (i + 1) + '</td><td class="c">' + e(em.ci) + (em.complemento ? '-' + e(em.complemento) : '') + '</td><td class="nom">' + e(U.mayus(U.apellidos(em))) + '<br>' + e(U.mayus(em.nombres)) +
        '</td><td>' + e(em.nacionalidad || 'BOLIVIANA') + '</td><td>' + U.fecha(em.fechaNac) + '</td><td>' + e(em.sexo) + '</td><td class="cargo">' + e(em.cargo) +
        '</td><td>' + U.fecha(em.fechaIngreso) + '</td><td class="n">' + bs(r.basico) + '</td><td class="n">' + r.dias + '</td>' +
        M.map(function (c) { return celda(c, r[c[1]]); }).join('') + '<td class="dn-col-firma"></td></tr>';
    }).join('');
    var ok = Calc.r2(t.totalGanado - t.totalDescuentos) === Calc.r2(t.liquido);
    var cuerpo = encabezado(empresa, 'Planilla de Sueldos', periodo) +
      titulo('Planilla de sueldos y salarios', U.mayus(empresa.razonSocial) + ' | ' + periodo + ' | (Bs)') +
      '<table class="dn-t dn-mini dn-con-firma"><thead><tr><th>Nro</th><th>CI</th><th>Apellidos y nombres</th><th>Nacionalidad</th><th>F. nacim.</th><th>Sexo</th><th>Cargo</th><th>F. ingreso</th>' +
      '<th>Sueldo básico</th><th>Días</th>' + M.map(function (c) { return '<th>' + c[0] + '</th>'; }).join('') + '<th class="dn-col-firma">Firma</th></tr></thead>' +
      '<tbody>' + filas + '</tbody><tfoot><tr><td colspan="8">TOTALES</td><td class="n">' + bs(t.basico) + '</td><td></td>' +
      M.map(function (c) { return celda(c, t[c[1]]); }).join('') + '<td></td></tr></tfoot></table>' +
      control('Total ganado: ' + bs(t.totalGanado) + ' | Descuentos: ' + bs(t.totalDescuentos) + ' | Líquido pagable: ' + bs(t.liquido), ok) +
      '<div class="dn-firmas">' + firmaRepresentante(empresa) + '</div>';
    return hoja(cuerpo, { horizontal: true });
  };

  /* ---------- Planilla de aportes y previsiones ---------- */
  Doc.planillaPatronal = function (empresa, p, calc) {
    var cfg = calc.cfg, periodo = Calc.MESES[p.mes - 1] + ' ' + p.anio;
    var filas = calc.filas.map(function (x, i) {
      var r = x.r;
      return '<tr><td class="c">' + (i + 1) + '</td><td class="c">' + e(x.emp.ci) + '</td><td>' + e(U.mayus(U.nombreCompleto(x.emp))) + '</td><td class="n">' + bs(r.totalGanado) +
        '</td><td class="n">' + bs(r.cajaSalud) + '</td><td class="n">' + bs(r.gestoraPatronal) + '</td><td class="n">' + bs(r.afp + r.ans) + '</td><td class="n fuerte">' + bs(r.totalGestora) +
        '</td><td class="n">' + bs(r.provIndemnizacion) + '</td><td class="n">' + bs(r.provAguinaldo) + '</td></tr>';
    }).join('');
    var t = calc.totales;
    var cuerpo = encabezado(empresa, 'Aportes y Previsiones', periodo) +
      titulo('Planilla de aportes y previsiones', U.mayus(empresa.razonSocial) + ' | ' + periodo + ' | (Bs)') +
      '<table class="dn-t dn-mini"><thead><tr><th>Nro</th><th>CI</th><th>Nombre</th><th>Total ganado</th><th>Caja de salud ' + cfg.cajaSalud + '%</th><th>Gestora patronal ' + String(cfg.gestoraPatronal).replace('.', ',') +
      '%</th><th>Gestora laboral</th><th>Total Gestora</th><th>Prev. indemnización</th><th>Prev. aguinaldo</th></tr></thead><tbody>' + filas +
      '</tbody><tfoot><tr><td colspan="3">TOTALES</td><td class="n">' + bs(t.totalGanado) + '</td><td class="n">' + bs(t.cajaSalud) + '</td><td class="n">' + bs(t.gestoraPatronal) +
      '</td><td class="n">' + bs(t.afp + t.ans) + '</td><td class="n">' + bs(t.totalGestora) + '</td><td class="n">' + bs(t.provIndemnizacion) + '</td><td class="n">' + bs(t.provAguinaldo) +
      '</td></tr></tfoot></table>' +
      '<div class="dn-firmas">' + firmaRepresentante(empresa) + '</div>';
    return hoja(cuerpo, { horizontal: true });
  };

  /* ---------- Boletas de pago (2 por hoja carta) ---------- */
  function filaBoleta(txt, v, extra) { return '<tr><td>' + txt + (extra ? ' <span class="dn-gris">' + extra + '</span>' : '') + '</td><td class="n">' + bs(v) + '</td></tr>'; }
  function boleta(empresa, p, x, cfg, ejemplar) {
    var em = x.emp, r = x.r, periodo = Calc.MESES[p.mes - 1] + ' ' + p.anio;
    var dato = function (k, v) { return '<div><span>' + k + '</span><b>' + e(v) + '</b></div>'; };
    return '<div class="dn-boleta">' + encabezado(empresa, 'Boleta de Pago', periodo) +
      titulo('Boleta de pago', U.mayus(empresa.razonSocial) + ' | ' + periodo + ' | (Bs)' + (ejemplar ? ' | EJEMPLAR ' + ejemplar : '')) +
      '<div class="dn-datos-trab">' + dato('Nombre', U.mayus(U.nombreCompleto(em))) + dato('Sueldo básico', bs(r.basico)) +
      dato('C.I.', em.ci + (em.complemento ? '-' + em.complemento : '')) + dato('Días trabajados', String(r.dias)) +
      dato('Cargo', em.cargo || '') + dato('Fecha de ingreso', U.fecha(em.fechaIngreso)) + '</div>' +
      '<div class="dn-dos"><table class="dn-t"><thead><tr><th colspan="2">Ingresos</th></tr></thead><tbody>' +
      filaBoleta('Salario ganado', r.salarioGanado) + filaBoleta('Bono de antigüedad', r.bonoAntiguedad, r.pctAntiguedad ? r.pctAntiguedad + '%' : '') +
      filaBoleta('Horas extras', r.montoHorasExtra, r.horasExtra ? Calc.textoHoras(r.horasExtra) + ' h' : '') +
      (r.montoNocturno ? filaBoleta('Horas extras nocturnas', r.montoNocturno, Calc.textoHoras(r.horasNocturnas) + ' h') : '') + filaBoleta('Otros bonos', r.otrosBonos) +
      '</tbody><tfoot><tr><td>TOTAL INGRESOS</td><td class="n">' + bs(r.totalGanado) + '</td></tr></tfoot></table>' +
      '<table class="dn-t"><thead><tr><th colspan="2">Descuentos</th></tr></thead><tbody>' +
      filaBoleta('AFP', r.afp, String(cfg.afpLaboral).replace('.', ',') + '%') + filaBoleta('Aporte Nacional Solidario', r.ans) + filaBoleta('RC-IVA', r.rcIva, '13%') +
      filaBoleta('Anticipos', r.anticipos) + (r.otrosDescuentos ? filaBoleta('Otros descuentos', r.otrosDescuentos) : '') +
      '</tbody><tfoot><tr><td>TOTAL DESCUENTOS</td><td class="n">' + bs(r.totalDescuentos) + '</td></tr></tfoot></table></div>' +
      '<div class="dn-barra-total"><span>LÍQUIDO PAGABLE</span><b>Bs ' + bs(r.liquido) + '</b></div>' +
      '<p class="dn-letras">Son: ' + Calc.numeroALetras(r.liquido) + '</p>' +
      '<div class="dn-firmas">' + firma(U.nombreCompleto(em), 'C.I.: ' + em.ci, 'Recibí conforme') + firmaRepresentante(empresa) + '</div>' +
      pie() + '</div>';
  }
  /* items: [{ p, x, cfg }] → dos boletas por hoja carta */
  function hojasBoletas(empresa, items) {
    var html = '';
    for (var i = 0; i < items.length; i += 2) {
      var a = items[i], b = items[i + 1];
      html += '<div class="hoja doc-n dn-hoja-boletas">' + boleta(empresa, a.p, a.x, a.cfg) +
        (b ? '<div class="dn-corte"></div>' + boleta(empresa, b.p, b.x, b.cfg) : '') + '</div>';
    }
    return html;
  }
  /* duplicado: una hoja por persona con la misma boleta 2 veces (arriba para el trabajador, abajo para la empresa) */
  Doc.boletas = function (empresa, p, calc, soloIds, duplicado) {
    var lista = calc.filas.filter(function (x) { return !soloIds || soloIds.indexOf(x.fila.empleadoId) >= 0; });
    if (duplicado) return lista.map(function (x) {
      return '<div class="hoja doc-n dn-hoja-boletas">' + boleta(empresa, p, x, calc.cfg, 'TRABAJADOR') + '<div class="dn-corte"></div>' + boleta(empresa, p, x, calc.cfg, 'EMPRESA') + '</div>';
    }).join('');
    return hojasBoletas(empresa, lista.map(function (x) { return { p: p, x: x, cfg: calc.cfg }; }));
  };
  /* Boletas de UNA persona en varios meses (para créditos: últimas 3 o 6), del más reciente al más antiguo */
  Doc.boletasPersona = function (empresa, empleadoId, planillas, duplicado) {
    var items = [];
    planillas.forEach(function (p) {
      var c = D.calcularPlanilla(p), x = c.filas.find(function (k) { return k.fila.empleadoId === empleadoId; });
      if (x) items.push({ p: p, x: x, cfg: c.cfg });
    });
    if (duplicado) return items.map(function (it) {
      return '<div class="hoja doc-n dn-hoja-boletas">' + boleta(empresa, it.p, it.x, it.cfg, 'TRABAJADOR') + '<div class="dn-corte"></div>' + boleta(empresa, it.p, it.x, it.cfg, 'EMPRESA') + '</div>';
    }).join('');
    return hojasBoletas(empresa, items);
  };

  /* ---------- Certificado de trabajo ---------- */
  /* Certificado de trabajo: marco NUMMEROS · CONTAX (para que se vea que lo generó el sistema) con el texto del
     modelo de MTG, marca de agua del logo de la empresa al centro, firma centrada abajo y pie con dirección, correo y celular. */
  function promedioGanado(em, n) {
    var pls = D.planillas().filter(function (p) { return p.empresaId === em.empresaId && p.filas.some(function (f) { return f.empleadoId === em.id; }); })
      .sort(function (a, b) { return (b.anio * 12 + b.mes) - (a.anio * 12 + a.mes); }).slice(0, n);
    var vals = pls.map(function (p) { var c = D.calcularPlanilla(p), x = c.filas.find(function (k) { return k.fila.empleadoId === em.id; }); return x ? x.r.totalGanado : 0; }).filter(Boolean);
    return vals.length ? { monto: Calc.r2(vals.reduce(function (s, v) { return s + v; }, 0) / vals.length), meses: vals.length } : null;
  }
  function fechaCert(iso) {
    var d = Calc.aFecha(iso); if (!d) return '';
    return String(d.getDate()).padStart(2, '0') + ' de ' + Calc.MESES[d.getMonth()].toLowerCase() + ' de ' + d.getFullYear();
  }
  Doc.certificado = function (empresa, em, opc) {
    opc = opc || {};
    var mujer = em.sexo === 'F', retirado = em.estado === 'RETIRADO';
    var razon = U.mayus(empresa.razonSocial);
    var tratoNom = mujer ? 'la señora' : 'el señor';
    var tratoCorto = (mujer ? 'la Sra. ' : 'el Sr. ') + (em.apPaterno ? em.apPaterno.charAt(0).toUpperCase() + em.apPaterno.slice(1).toLowerCase() : '');
    var ci = e(em.ci) + (em.complemento ? '-' + e(em.complemento) : '') + (em.expedido ? ' ' + e(em.expedido) : '');
    var periodo = !retirado
      ? 'presta servicios en nuestra empresa <b>' + e(razon) + '</b> desde la fecha ' + fechaCert(em.fechaIngreso)
      : 'prestó servicios en nuestra empresa <b>' + e(razon) + '</b> desde la fecha ' + fechaCert(em.fechaIngreso) + (em.fechaRetiro ? ' hasta el ' + fechaCert(em.fechaRetiro) : '');
    var conducta = (opc.textoConducta || 'Durante el tiempo de su relación laboral, {trato} ha demostrado responsabilidad, compromiso y capacidad en el ejercicio de sus funciones.').replace('{trato}', tratoCorto);
    var sueldo = '';
    var verbo = retirado ? 'percibía' : 'percibe';
    if (opc.conSueldo === '1' || opc.conSueldo === true) {
      sueldo = '<p>Asimismo, se deja constancia que ' + verbo + ' un <b>haber básico mensual de Bs ' + bs(em.sueldoBasico) + ' (' + Calc.numeroALetras(em.sueldoBasico).toLowerCase() + ')</b>.</p>';
    } else if (opc.conSueldo === '2') {
      var pr = promedioGanado(em, 3);
      if (pr) sueldo = '<p>Asimismo, se deja constancia que ' + verbo + ' un <b>ingreso mensual promedio de Bs ' + bs(pr.monto) + ' (' + Calc.numeroALetras(pr.monto).toLowerCase() + ')</b>, correspondiente al total ganado de ' +
        (pr.meses === 1 ? 'su último mes' : 'sus últimos ' + pr.meses + ' meses') + '.</p>';
    }
    var fecha = opc.fecha || U.hoyIso();
    var ciudad = !empresa.ciudad || /^santa cruz$/i.test(String(empresa.ciudad).trim()) ? 'Santa Cruz de la Sierra' : empresa.ciudad;
    var marca = empresa.logo ? '<img class="cm-agua" src="' + e(empresa.logo) + '" alt="">' : '';
    var pieDatos = [empresa.direccion ? '<b>Dir.:</b> ' + e(empresa.direccion) : '', empresa.correoEmpresa ? '<b>Correo:</b> ' + e(empresa.correoEmpresa) : '',
      empresa.telefono ? '<b>Cel.:</b> ' + e(empresa.telefono) : ''].filter(Boolean).join('&nbsp;&nbsp; ');
    return '<div class="hoja doc-n cert-m">' + marca +
      encabezado(empresa, 'Certificado de Trabajo', U.fecha(fecha)) +
      '<h2 class="cm-titulo">Certificado de Trabajo</h2>' +
      '<div class="cm-texto">' +
      '<p class="cm-sangria">Por la presente, certificamos que ' + tratoNom + ' <b>' + e(U.mayus(U.nombreCompleto(em))) + '</b>, con C.I. Nº ' + ci + ', ' + periodo +
      ', desempeñándose en el cargo de <b>' + e(em.cargo || '') + '</b>.</p>' +
      '<p>' + e(conducta) + '</p>' + sueldo +
      '<p>Se expide el presente certificado a solicitud ' + (mujer ? 'de la interesada' : 'del interesado') + ', para los fines que estime convenientes.</p>' +
      '<p class="cm-lugar">' + e(ciudad) + ', ' + fechaCert(fecha) + '.</p></div>' +
      '<div class="cm-firma"><span class="cm-linea"></span><b>' + e(U.mayus(empresa.representante || '')) + '</b>' + (empresa.ciRepresentante ? '<span>C.I. ' + e(empresa.ciRepresentante) + '</span>' : '') +
      '<span>' + e(empresa.cargoRepresentante || 'Representante Legal') + ' ' + e(razon) + '</span></div>' +
      (pieDatos ? '<div class="cm-pie">' + (empresa.logo ? '<img src="' + e(empresa.logo) + '" alt="">' : '') + '<span>' + pieDatos + '</span></div>' : '') +
      pie() + '</div>';
  };

  /* ---------- Planilla de aguinaldos ---------- */
  Doc.aguinaldos = function (empresa, anio, filas) {
    var tot = 0;
    var cuerpo = filas.map(function (f, i) {
      tot += f.a.aguinaldo;
      return '<tr><td class="c">' + (i + 1) + '</td><td class="c">' + e(f.emp.ci) + '</td><td>' + e(U.mayus(U.nombreCompleto(f.emp))) + '</td><td>' + e(f.emp.cargo) + '</td><td>' + U.fecha(f.emp.fechaIngreso) +
        '</td>' + f.meses.map(function (m) { return '<td class="n">' + bs(m) + '</td>'; }).join('') + '<td class="n">' + bs(f.a.promedio) + '</td><td class="n">' + f.a.meses +
        '</td><td class="n">' + f.a.dias + '</td><td class="n fuerte">' + bs(f.a.aguinaldo) + '</td><td class="dn-col-firma"></td></tr>';
    }).join('');
    var html = encabezado(empresa, 'Aguinaldo de Navidad', 'Gestión ' + anio) +
      titulo('Planilla de aguinaldo de navidad', U.mayus(empresa.razonSocial) + ' | Gestión ' + anio + ' | (Bs)') +
      '<table class="dn-t dn-mini dn-con-firma"><thead><tr><th>Nro</th><th>CI</th><th>Nombre</th><th>Cargo</th><th>F. ingreso</th><th>Septiembre</th><th>Octubre</th><th>Noviembre</th><th>Promedio</th><th>Meses</th><th>Días</th><th>Aguinaldo</th><th class="dn-col-firma">Firma</th></tr></thead>' +
      '<tbody>' + cuerpo + '</tbody><tfoot><tr><td colspan="11">TOTAL AGUINALDOS</td><td class="n">' + bs(tot) + '</td><td></td></tr></tfoot></table>' +
      '<div class="dn-firmas">' + firmaRepresentante(empresa) + '</div>';
    return hoja(html, { horizontal: true });
  };

  /* ---------- Finiquito (formulario del Ministerio de Trabajo) ----------
     f = datos guardados del finiquito (emp.finiquito), r = Calc.finiquito(...) */
  Doc.MOTIVOS = { VOLUNTARIO: 'Retiro voluntario', FORZOSO: 'Retiro forzoso', ART16: 'Despido justificado (Art. 16 LGT)', PLAZO: 'Conclusión de contrato' };
  function edad(nacIso, alIso) {
    var n = Calc.aFecha(nacIso), a = Calc.aFecha(alIso) || new Date(); if (!n) return '';
    var x = a.getFullYear() - n.getFullYear(); if (a.getMonth() < n.getMonth() || (a.getMonth() === n.getMonth() && a.getDate() < n.getDate())) x--; return x;
  }
  Doc.finiquito = function (empresa, k, f, r, opc) {
    opc = opc || {};
    var ci = e(k.ci) + (k.complemento ? '-' + e(k.complemento) : '') + (k.expedido ? ' ' + e(k.expedido) : '');
    var dato = function (et, v, ancho) { return '<div class="fn-d' + (ancho ? ' fn-ancho' : '') + '"><span>' + et + '</span><b>' + (v === '' || v === null || v === undefined ? '&nbsp;' : v) + '</b></div>'; };
    var fila = function (et, det, v, clase) { return '<tr' + (clase ? ' class="' + clase + '"' : '') + '><td>' + et + '</td><td class="fn-det">' + (det || '') + '</td><td class="n">' + (v === null ? '' : bs(v)) + '</td></tr>'; };
    var t = r.tiempo, nombre = e(U.mayus(U.nombreCompleto(k)));
    var meses = f.mesesNombres || ['', '', ''];
    var h = encabezado(empresa, 'Finiquito', U.fecha(f.fechaDoc || U.hoyIso())) +
      titulo('Finiquito', 'Liquidación de beneficios sociales · Expresado en bolivianos').replace('dn-titulo', 'dn-titulo fn-titulo') +
      '<h4 class="fn-sec">I. Datos generales</h4><div class="fn-datos">' +
      dato('Razón social o nombre de la empresa', e(U.mayus(empresa.razonSocial)), true) +
      dato('Rama de actividad económica', e(f.rama || '')) + dato('Domicilio de la empresa', e(empresa.direccion || '')) +
      dato('Nombre del trabajador', nombre, true) +
      dato('Estado civil', e(f.estadoCivil || '')) + dato('Edad', edad(k.fechaNac, f.fechaRetiro)) +
      dato('Domicilio del trabajador', e(f.domicilio || ''), true) +
      dato('Profesión u ocupación', e(k.cargo || '')) + dato('C.I.', ci) +
      dato('Fecha de ingreso', U.fecha(f.fechaIngreso)) + dato('Fecha de retiro', U.fecha(f.fechaRetiro)) +
      dato('Motivo del retiro', e(U.mayus(Doc.MOTIVOS[r.motivo] || r.motivo))) + dato('Remuneración mensual', 'Bs ' + bs(f.remuneracion || k.sueldoBasico)) +
      dato('Tiempo de servicio', t.anios + ' años, ' + t.meses + ' meses y ' + t.dias + ' días', true) + '</div>' +
      '<h4 class="fn-sec">II. Liquidación de la remuneración promedio indemnizable en base a los 3 últimos meses</h4>' +
      '<table class="dn-t fn-t"><thead><tr><th>Concepto</th>' + meses.map(function (m) { return '<th class="n">' + e(m) + '</th>'; }).join('') + '<th class="n">Totales</th></tr></thead><tbody>' +
      '<tr><td>A) Remuneración mensual</td>' + r.sueldos.map(function (v) { return '<td class="n">' + bs(v) + '</td>'; }).join('') + '<td class="n">' + bs(r.sueldos[0] + r.sueldos[1] + r.sueldos[2]) + '</td></tr>' +
      '<tr><td>B) Otros conceptos percibidos en el mes' + (f.otrosConcepto ? ' <span class="dn-gris">(' + e(f.otrosConcepto) + ')</span>' : '') + '</td>' + r.otros.map(function (v) { return '<td class="n">' + bs(v) + '</td>'; }).join('') + '<td class="n">' + bs(r.otros[0] + r.otros[1] + r.otros[2]) + '</td></tr>' +
      '</tbody><tfoot><tr><td>Total</td>' + r.totMes.map(function (v) { return '<td class="n">' + bs(v) + '</td>'; }).join('') + '<td class="n">' + bs(r.total3) + '</td></tr></tfoot></table>' +
      '<div class="dn-barra-total fn-barra"><span>III. TOTAL REMUNERACIÓN PROMEDIO INDEMNIZABLE (A + B) ÷ ' + r.mesesPromedio + '</span><b>Bs ' + bs(r.promedio) + '</b></div>' +
      '<table class="dn-t fn-t fn-ben"><thead><tr><th>Beneficio</th><th>Detalle</th><th class="n">Bs</th></tr></thead><tbody>' +
      fila('C) Desahucio tres meses (en caso de retiro forzoso)', r.motivo === 'FORZOSO' ? 'Corresponde' : 'No corresponde', r.desahucio) +
      fila('D) Indemnización por tiempo de trabajo', 'De ' + t.anios + ' años', r.indAnios) +
      fila('', 'De ' + t.meses + ' meses', r.indMeses) + fila('', 'De ' + t.dias + ' días', r.indDias) +
      fila('Aguinaldo de Navidad', r.aguinaldoPagado ? 'Ya pagado en la gestión' : 'De ' + r.agMeses + ' meses y ' + r.agDias + ' días', r.aguinaldo) +
      (r.vacAnt ? fila('Vacación (gestiones anteriores)', 'De ' + String(r.vacAnt).replace('.', ',') + ' días', r.vacAntMonto) : '') +
      fila('Vacación', 'De ' + String(r.vacProp).replace('.', ',') + ' días (duodécimas)', r.vacPropMonto) +
      fila('Prima legal (si corresponde)', f.primaDetalle ? e(f.primaDetalle) : '', r.prima) +
      (r.otrosPagos.length ? r.otrosPagos.map(function (o, i) { return fila(i ? '' : 'Otros', e(o.concepto), o.monto); }).join('') : fila('Otros', '', 0)) +
      '</tbody><tfoot><tr><td colspan="2">IV. TOTAL BENEFICIOS SOCIALES (C + D)</td><td class="n">' + bs(r.totalBeneficios) + '</td></tr></tfoot></table>' +
      '<table class="dn-t fn-t fn-ben dn-sec"><thead><tr><th colspan="2">E) Deducciones</th><th class="n">Bs</th></tr></thead><tbody>' +
      (r.deducciones.length ? r.deducciones.map(function (d) { return '<tr><td colspan="2">' + e(d.concepto) + '</td><td class="n">' + bs(d.monto) + '</td></tr>'; }).join('') : '<tr><td colspan="2" class="dn-gris">Sin deducciones</td><td class="n">0,00</td></tr>') +
      '</tbody><tfoot><tr><td colspan="2">Total deducciones</td><td class="n">' + bs(r.totalDeducciones) + '</td></tr></tfoot></table>' +
      '<div class="dn-barra-total fn-barra fn-liq"><span>V. IMPORTE LÍQUIDO A PAGAR (C + D − E)</span><b>Bs ' + bs(r.liquido) + '</b></div>' +
      '<div class="fn-pago"><span><b>Forma de pago:</b> Efectivo (' + (f.formaPago === 'EFECTIVO' ? ' X ' : '&nbsp;&nbsp;&nbsp;') + ') &nbsp; Cheque (' + (f.formaPago === 'CHEQUE' ? ' X ' : '&nbsp;&nbsp;&nbsp;') + ') &nbsp; Transferencia (' + (f.formaPago === 'TRANSFERENCIA' ? ' X ' : '&nbsp;&nbsp;&nbsp;') + ')' +
      (f.pagoNro ? ' &nbsp; N° ' + e(f.pagoNro) : '') + (f.pagoBanco ? ' &nbsp; Banco: ' + e(f.pagoBanco) : '') + '</span>' +
      '<span><b>Importe de la suma cancelada:</b> ' + Calc.numeroALetras(r.liquido) + '</span></div>' +
      '<p class="fn-decl">Yo, <b>' + nombre + '</b>, mayor de edad, con C.I. N° ' + ci + ', declaro que en la fecha recibo a mi entera satisfacción el importe de <b>Bs ' + bs(r.liquido) +
      '</b> por concepto de la liquidación de mis beneficios sociales, de conformidad con la Ley General del Trabajo, su Decreto Reglamentario y disposiciones conexas.</p>' +
      '<p class="fn-lugar">' + e(f.lugar || 'Santa Cruz de la Sierra') + ', ' + fechaCert(f.fechaDoc || U.hoyIso()) + '.</p>' +
      '<div class="dn-firmas fn-firmas">' + firma(U.nombreCompleto(k), 'C.I.: ' + (k.ci || ''), 'Interesado(a)') + firmaRepresentante(empresa) + '</div>' +
      '<div class="dn-firmas fn-firmas fn-mt">' + firma('', '', 'Vo. Bo. Ministerio de Trabajo') + firma('', '', 'Sello') + '</div>';
    var hojas = hoja(h, {}).replace('hoja doc-n', 'hoja doc-n fn-hoja');
    if (opc.conCalculo !== false) hojas += hoja(encabezado(empresa, 'Finiquito', U.fecha(f.fechaDoc || U.hoyIso())) + titulo('Cómo se calculó el finiquito', nombre.replace(/&amp;/g, '&') + ' · ' + (Doc.MOTIVOS[r.motivo] || '')) + Doc.finiquitoCalculo(empresa, k, f, r), {});
    return hojas;
  };
  /* Hoja 2: explicación de cada cifra, en palabras simples */
  Doc.finiquitoCalculo = function (empresa, k, f, r) {
    var t = r.tiempo, p = bs(r.promedio);
    var l = function (a, b, c) { return '<tr><td>' + a + '</td><td class="fn-det">' + b + '</td><td class="n">' + bs(c) + '</td></tr>'; };
    var lim = Calc.aFecha(r.fechaLimite);
    return '<table class="dn-t fn-t fn-ben"><thead><tr><th>Concepto</th><th>Cómo se calcula</th><th class="n">Bs</th></tr></thead><tbody>' +
      l('Promedio indemnizable', 'Total ganado de los últimos ' + r.mesesPromedio + ' meses (' + bs(r.total3) + ') ÷ ' + r.mesesPromedio, r.promedio) +
      l('Desahucio', r.motivo === 'FORZOSO' ? '3 sueldos promedio (' + p + ' × 3), porque el retiro es forzoso' : 'Solo en retiro forzoso sin causa justificada', r.desahucio) +
      l('Indemnización', !r.cumple90 ? 'No corresponde: trabajó menos de 90 días' : r.motivo === 'ART16' ? 'No corresponde: despido por causa del Art. 16 de la LGT' :
        p + ' × ' + t.anios + ' años + ' + p + ' ÷ 12 × ' + t.meses + ' meses + ' + p + ' ÷ 360 × ' + t.dias + ' días', r.indemnizacion) +
      l('Aguinaldo', r.aguinaldoPagado ? 'Ya se pagó el aguinaldo de esta gestión' : !r.cumple90 ? 'No corresponde: menos de 90 días' : p + ' ÷ 12 × ' + r.agMeses + ' meses + ' + p + ' ÷ 360 × ' + r.agDias + ' días (del 1 de enero o del ingreso hasta el retiro)', r.aguinaldo) +
      l('Vacación', r.diasAnualVac + ' días por año (según antigüedad) ÷ 360 × días de la gestión = ' + String(r.vacProp).replace('.', ',') + ' días' + (r.vacAnt ? ' + ' + String(r.vacAnt).replace('.', ',') + ' días pendientes' : '') + '; cada día = ' + p + ' ÷ 30', r.vacaciones) +
      (r.prima ? l('Prima', 'Monto escrito a mano', r.prima) : '') +
      r.otrosPagos.map(function (o) { return l(e(o.concepto), o.aportes ? 'Lleva aportes a la Gestora' : 'Sin aportes', o.monto); }).join('') +
      r.deducciones.map(function (d) { return l('Descuento: ' + e(d.concepto), d.auto ? 'Sobre los pagos que llevan aportes' : 'Monto escrito a mano', -d.monto); }).join('') +
      '</tbody><tfoot><tr><td colspan="2">Líquido a pagar</td><td class="n">' + bs(r.liquido) + '</td></tr></tfoot></table>' +
      '<div class="alerta-doc"><b>Plazo de pago:</b> 15 días calendario desde el retiro' + (lim ? ' (hasta el <b>' + U.fecha(r.fechaLimite) + '</b>)' : '') +
      '. Si se paga después, la ley (D.S. 28699, art. 9) obliga a pagar el monto actualizado más una multa del 30 % a favor del trabajador. ' +
      'El finiquito debe llevar el visto bueno del Ministerio de Trabajo.</div>';
  };

  /* ---------- Cartas y documentos del personal (versión 42) ----------
     c = { titulo, cite, lugarFecha, destinatario: [líneas], ref, texto (párrafos separados por línea en blanco; **negrita**),
           firmas: [{ nombre, l1, l2 }], copia, memo: { de, a, fecha } } */
  function parrafos(txt) {
    return String(txt || '').split(/\n\s*\n/).map(function (p) { return p.trim(); }).filter(Boolean).map(function (p) {
      return '<p>' + e(p).replace(/\*\*(.+?)\*\*/g, '<b>$1</b>').replace(/\n/g, '<br>') + '</p>';
    }).join('');
  }
  Doc.carta = function (empresa, c) {
    var marca = empresa.logo ? '<img class="cm-agua" src="' + e(empresa.logo) + '" alt="">' : '';
    var pieDatos = [empresa.direccion ? '<b>Dir.:</b> ' + e(empresa.direccion) : '', empresa.correoEmpresa ? '<b>Correo:</b> ' + e(empresa.correoEmpresa) : '',
      empresa.telefono ? '<b>Cel.:</b> ' + e(empresa.telefono) : ''].filter(Boolean).join('&nbsp;&nbsp; ');
    var cab = '';
    if (c.memo) {
      cab = '<h2 class="cm-titulo ca-titulo">' + e(U.mayus(c.titulo)) + '</h2>' +
        '<table class="ca-memo"><tr><td>CITE:</td><td><b>' + e(c.cite || '') + '</b></td></tr><tr><td>DE:</td><td>' + e(c.memo.de) + '</td></tr><tr><td>A:</td><td><b>' + e(c.memo.a) + '</b></td></tr>' +
        '<tr><td>FECHA:</td><td>' + e(c.lugarFecha) + '</td></tr>' + (c.ref ? '<tr><td>REF.:</td><td><b>' + e(U.mayus(c.ref)) + '</b></td></tr>' : '') + '</table>';
    } else {
      cab = (c.cite ? '<p class="ca-cite">' + e(c.cite) + '</p>' : '') + '<p class="ca-lugar">' + e(c.lugarFecha) + '</p>' +
        (c.destinatario && c.destinatario.length ? '<p class="ca-dest">' + c.destinatario.map(function (l, i) { return i === c.destinatario.length - 1 ? '<u>' + e(l) + '</u>' : e(l); }).join('<br>') + '</p>' : '') +
        (c.ref ? '<p class="ca-ref"><b>Ref.: ' + e(U.mayus(c.ref)) + '</b></p>' : '') + (c.tituloCentro ? '<h2 class="cm-titulo ca-titulo">' + e(U.mayus(c.tituloCentro)) + '</h2>' : '');
    }
    var firmas = (c.firmas || []).map(function (f) {
      return '<div class="ca-firma"><span class="cm-linea"></span>' + (f.nombre ? '<b>' + e(U.mayus(f.nombre)) + '</b>' : '<b>&nbsp;</b>') + (f.l1 ? '<span>' + e(f.l1) + '</span>' : '') + (f.l2 ? '<span>' + e(f.l2) + '</span>' : '') + '</div>';
    }).join('');
    if (c.sinLugar) cab = cab.replace(/<p class="ca-lugar">.*?<\/p>/, '');
    return '<div class="hoja doc-n cert-m carta-m' + (c.contrato ? ' contrato-m' : '') + '">' + marca + encabezado(empresa, c.titulo, c.fechaCorta || '') +
      '<div class="cm-texto ca-texto">' + cab + parrafos(c.texto) + '</div>' +
      '<div class="ca-firmas' + ((c.firmas || []).length > 1 ? ' dos' : '') + '">' + firmas + '</div>' +
      (c.copia ? '<p class="ca-copia">' + e(c.copia) + '</p>' : '') +
      (pieDatos ? '<div class="cm-pie">' + (empresa.logo ? '<img src="' + e(empresa.logo) + '" alt="">' : '') + '<span>' + pieDatos + '</span></div>' : '') +
      pie() + '</div>';
  };
  Doc.fechaLarga = fechaCert;

  /* ---------- Tabla simple con firmas (vacaciones, anticipos, prima, retroactivo — versión 43)
     cab: [{ t, n (número), firma }], filas: [[...]], total: [...] o null */
  Doc.tablaSimple = function (empresa, tituloCorto, tit, sub, cab, filas, total, opc) {
    opc = opc || {};
    var celda = function (v, c) { return c.firma ? '<td class="dn-col-firma"></td>' : '<td' + (c.n ? ' class="n"' : '') + '>' + (c.n && typeof v === 'number' ? bs(v) : e(v === undefined || v === null ? '' : v)) + '</td>'; };
    var html = encabezado(empresa, tituloCorto, opc.periodo || '') + titulo(tit, sub) +
      '<table class="dn-t dn-mini' + (cab.some(function (c) { return c.firma; }) ? ' dn-con-firma' : '') + '"><thead><tr><th>Nro</th>' + cab.map(function (c) { return '<th' + (c.firma ? ' class="dn-col-firma"' : '') + '>' + e(c.t) + '</th>'; }).join('') + '</tr></thead><tbody>' +
      filas.map(function (f, i) { return '<tr><td class="c">' + (i + 1) + '</td>' + f.map(function (v, j) { return celda(v, cab[j]); }).join('') + '</tr>'; }).join('') + '</tbody>' +
      (total ? '<tfoot><tr><td></td>' + total.map(function (v, j) { return '<td' + (cab[j].n ? ' class="n"' : '') + '>' + (typeof v === 'number' ? bs(v) : e(v || '')) + '</td>'; }).join('') + '</tr></tfoot>' : '') + '</table>' +
      (opc.nota ? '<p class="dn-glosa">' + opc.nota + '</p>' : '') +
      '<div class="dn-firmas">' + firmaRepresentante(empresa) + (opc.elaborado ? firmaElaborado(empresa) : '') + '</div>';
    return hoja(html, { horizontal: !!opc.horizontal });
  };

  /* Finiquito en el FORMATO OFICIAL del Ministerio de Trabajo (versión 44): blanco y negro, Times New Roman,
     casillas con borde, escudo del Estado a la izquierda y logo del Ministerio a la derecha (tomados del Excel de CONTAX). */
  Doc.finiquitoMinisterio = function (empresa, k, f, r) {
    var t = r.tiempo, ci = e(k.ci) + (k.complemento ? '-' + e(k.complemento) : '') + (k.expedido ? ' ' + e(k.expedido) : '');
    var v = function (x) { return '<b>' + (x === '' || x === null || x === undefined ? '&nbsp;' : x) + '</b>'; };
    var c = function (et, val, fl) { return '<div class="fm-c" style="flex:' + (fl || 1) + '"><span>' + et + '</span>' + v(val) + '</div>'; };
    var fila = function (html) { return '<div class="fm-f">' + html + '</div>'; };
    var m = function (n) { return '<span class="fm-bs">Bs.</span><span class="fm-m">' + (n === null || n === undefined ? '' : bs(n)) + '</span>'; };
    var lin = function (et, det, monto, sub) { return '<tr><td class="fm-et">' + et + '</td><td class="fm-det">' + (det || '') + '</td><td class="fm-sub">' + (sub === undefined ? '' : m(sub)) + '</td><td class="fm-tot">' + (monto === undefined ? '' : m(monto)) + '</td></tr>'; };
    var meses = f.mesesNombres || ['', '', ''];
    var mesNom = function (s) { return e(U.mayus(String(s).replace(/\s+\d{4}$/, ''))); };
    var fd = Calc.aFecha(f.fechaDoc || U.hoyIso());
    var otrosB = r.otros.some(function (x) { return x > 0; });
    var deds = r.deducciones.slice(0, 6); while (deds.length < 3) deds.push(null);
    var h = '<div class="hoja fm">' +
      '<div class="fm-cab"><img src="assets/ministerio/escudo-bolivia.png" alt="Estado Plurinacional de Bolivia"><h1>FINIQUITO</h1><img src="assets/ministerio/ministerio-trabajo.png" alt="Ministerio de Trabajo, Empleo y Previsión Social"></div>' +
      '<h2 class="fm-sec">I.- DATOS GENERALES</h2><div class="fm-caja">' +
      fila(c('RAZÓN SOCIAL O NOMBRE DE LA EMPRESA', e(U.mayus(empresa.razonSocial)), 1)) +
      fila(c('RAMA DE ACTIVIDAD ECONÓMICA', e(U.mayus(f.rama || '')), 1) + c('DOMICILIO', e(U.mayus(empresa.direccion || '')), 1.2)) +
      fila(c('NOMBRE DEL TRABAJADOR', e(U.mayus(U.nombreCompleto(k))), 1)) +
      fila(c('ESTADO CIVIL', e(U.mayus(f.estadoCivil || '')), 1) + c('EDAD', edad(k.fechaNac, f.fechaRetiro), .5) + c('DOMICILIO', e(U.mayus(f.domicilio || '')), 1.6)) +
      fila(c('PROFESIÓN U OCUPACIÓN', e(U.mayus(k.cargo || '')), 1)) +
      fila(c('CI', ci, .8) + c('FECHA DE INGRESO', U.fecha(f.fechaIngreso), 1) + c('FECHA DE RETIRO', U.fecha(f.fechaRetiro), 1)) +
      fila(c('MOTIVO DEL RETIRO', e(U.mayus(Doc.MOTIVOS[r.motivo] || r.motivo)), 1.2) + c('REMUNERACIÓN MENSUAL Bs', bs(f.remuneracion || k.sueldoBasico), 1)) +
      fila(c('TIEMPO DE SERVICIO', '', .9) + c('AÑOS', t.anios, .5) + c('MESES', t.meses, .5) + c('DÍAS', t.dias, .5)) + '</div>' +
      '<h2 class="fm-sec">II.- LIQUIDACIÓN DE LA REMUNERACIÓN PROMEDIO INDEMNIZABLE EN BASE A LOS 3 ÚLTIMOS MESES</h2>' +
      '<table class="fm-t fm-meses"><tr><th>A) MESES</th>' + meses.map(function (x) { return '<th>' + mesNom(x) + '</th>'; }).join('') + '<th>TOTALES</th></tr>' +
      '<tr><td>REMUNERACIÓN MENSUAL</td>' + r.sueldos.map(function (x) { return '<td>' + m(x) + '</td>'; }).join('') + '<td>' + m(r.sueldos[0] + r.sueldos[1] + r.sueldos[2]) + '</td></tr>' +
      '<tr><td>B) OTROS CONCEPTOS PERCIBIDOS EN EL MES</td><td colspan="4"></td></tr>' +
      '<tr><td class="fm-sang">' + e(U.mayus(f.otrosConcepto || '')) + '</td>' + r.otros.map(function (x) { return '<td>' + m(otrosB ? x : null) + '</td>'; }).join('') + '<td>' + m(otrosB ? r.otros[0] + r.otros[1] + r.otros[2] : null) + '</td></tr>' +
      '<tr><td></td><td>' + m() + '</td><td>' + m() + '</td><td>' + m() + '</td><td>' + m() + '</td></tr>' +
      '<tr class="fm-neg"><td>TOTAL</td>' + r.totMes.map(function (x) { return '<td>' + m(x) + '</td>'; }).join('') + '<td>' + m(r.total3) + '</td></tr></table>' +
      '<table class="fm-t fm-ben">' +
      '<tr class="fm-neg"><td colspan="3">III.- TOTAL REMUNERACIÓN PROMEDIO INDEMNIZABLE (A + B) DIVIDIDO ENTRE ' + r.mesesPromedio + ':</td><td class="fm-tot">' + m(r.promedio) + '</td></tr>' +
      lin('C) DESAHUCIO TRES MESES (EN CASO DE RETIRO FORZOSO)', r.motivo === 'FORZOSO' ? 'CORRESPONDE' : 'NO CORRESPONDE', r.desahucio) +
      lin('D) INDEMNIZACIÓN POR TIEMPO DE TRABAJO:', 'DE &nbsp;<b>' + t.anios + '</b>&nbsp; AÑOS', undefined, r.indAnios) +
      lin('', 'DE &nbsp;<b>' + t.meses + '</b>&nbsp; MESES', undefined, r.indMeses) +
      lin('', 'DE &nbsp;<b>' + t.dias + '</b>&nbsp; DÍAS', r.indemnizacion, r.indDias) +
      lin('AGUINALDO DE NAVIDAD', r.aguinaldoPagado ? 'PAGADO EN LA GESTIÓN' : 'DE &nbsp;<b>' + r.agMeses + '</b>&nbsp; MESES Y &nbsp;<b>' + r.agDias + '</b>&nbsp; DÍAS', r.aguinaldo) +
      lin('VACACIÓN', 'DE &nbsp;<b>' + String(r.vacProp).replace('.', ',') + '</b>&nbsp; DÍAS', r.vacPropMonto) +
      lin('PRIMA LEGAL (SI CORRESPONDE)', e(U.mayus(f.primaDetalle || '')), r.prima) +
      (r.otrosPagos.length ? r.otrosPagos.map(function (o, i) { return lin(i ? '' : 'OTROS', e(U.mayus(o.concepto)), o.monto); }).join('') : lin('OTROS', '', 0)) +
      lin('GESTIÓN', r.vacAnt ? 'DE &nbsp;<b>' + String(r.vacAnt).replace('.', ',') + '</b>&nbsp; DÍAS (VACACIÓN PENDIENTE)' : 'DE &nbsp;&nbsp;&nbsp;&nbsp; DÍAS', r.vacAntMonto) +
      '<tr class="fm-neg"><td colspan="3">IV.- TOTAL BENEFICIOS SOCIALES: C + D</td><td class="fm-tot">' + m(r.totalBeneficios) + '</td></tr>' +
      '<tr><td colspan="4" class="fm-et">E) DEDUCCIONES:</td></tr>' +
      deds.map(function (d) { return '<tr><td></td><td class="fm-det">' + (d ? e(U.mayus(d.concepto)) : '') + '</td><td class="fm-sub">' + m(d ? d.monto : null) + '</td><td></td></tr>'; }).join('') +
      '<tr><td></td><td class="fm-det" style="text-align:right">TOTAL</td><td></td><td class="fm-tot">' + m(r.totalDeducciones) + '</td></tr>' +
      '<tr class="fm-neg"><td colspan="3">V.- IMPORTE LÍQUIDO A PAGAR C + D − E =</td><td class="fm-tot">' + m(r.liquido) + '</td></tr></table>' +
      '<div class="fm-pago">FORMA DE PAGO: &nbsp; EFECTIVO ( ' + (f.formaPago === 'EFECTIVO' ? '<b>X</b>' : '&nbsp;&nbsp;') + ' ) &nbsp;&nbsp; CHEQUE ( ' + (f.formaPago === 'CHEQUE' ? '<b>X</b>' : '&nbsp;&nbsp;') + ' ) &nbsp; ' +
      (f.formaPago === 'TRANSFERENCIA' ? 'TRANSFERENCIA ( <b>X</b> ) &nbsp; ' : '') + 'Nº <u>&nbsp;' + e(f.pagoNro || '') + '&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;</u> &nbsp; C/BANCO <u>&nbsp;' + e(U.mayus(f.pagoBanco || '')) + '&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;</u></div>' +
      '<div class="fm-pago">IMPORTE DE LA SUMA CANCELADA: <b><i>' + Calc.numeroALetras(r.liquido) + '</i></b></div>' +
      '<p class="fm-decl">YO <b>' + e(U.mayus(U.nombreCompleto(k))) + '</b> MAYOR DE EDAD, CON C.I. Nº <b>' + ci + '</b> DECLARO QUE EN LA FECHA RECIBO A MI ENTERA SATISFACCIÓN, EL IMPORTE DE <b>Bs ' + bs(r.liquido) +
      '</b> POR CONCEPTO DE LA LIQUIDACIÓN DE MIS BENEFICIOS SOCIALES, DE CONFORMIDAD CON LA LEY GENERAL DEL TRABAJO, SU DECRETO REGLAMENTARIO Y DISPOSICIONES CONEXAS.</p>' +
      '<p class="fm-lugar">LUGAR Y FECHA: <u>&nbsp;' + e(U.mayus(f.lugar || 'Santa Cruz de la Sierra')) + '&nbsp;</u>, <u>&nbsp;' + (fd ? fd.getDate() : '') + '&nbsp;</u> DE <u>&nbsp;' + (fd ? U.mayus(Calc.MESES[fd.getMonth()]) : '') + '&nbsp;</u> DE <u>&nbsp;' + (fd ? fd.getFullYear() : '') + '&nbsp;</u></p>' +
      '<div class="fm-firmas"><div><span></span>INTERESADO</div><div><span></span>GERENTE GENERAL</div></div>' +
      '<div class="fm-firmas"><div><span></span>Vo. Bo. MINISTRO DE TRABAJO</div><div><span></span>SELLO</div></div></div>';
    return h;
  };

  /* ---------- Asiento contable de la planilla ---------- */
  Doc.asientoLineas = function (calc) {
    var t = calc.totales;
    var debe = [
      ['Sueldos y salarios', t.salarioGanado + t.bonoProduccion + t.dominicales + t.otrosBonos],
      ['Bono de antigüedad', t.bonoAntiguedad],
      ['Horas extras', t.montoHorasExtra],
      ['Horas extras nocturnas', t.montoNocturno || 0],
      ['Aportes patronales - Caja de salud', t.cajaSalud],
      ['Aportes patronales - Gestora', t.gestoraPatronal],
      ['Previsión para indemnizaciones', t.provIndemnizacion],
      ['Previsión para aguinaldos', t.provAguinaldo]
    ];
    var haber = [
      ['Gestora (aporte laboral + ANS) por pagar', t.afp + t.ans],
      ['Gestora (aporte patronal) por pagar', t.gestoraPatronal],
      ['Caja de salud por pagar', t.cajaSalud],
      ['RC-IVA dependientes por pagar', t.rcIva],
      ['Anticipos al personal', t.anticipos],
      ['Otros descuentos al personal', t.otrosDescuentos],
      ['Sueldos por pagar', t.liquido],
      ['Previsión para indemnizaciones', t.provIndemnizacion],
      ['Aguinaldos por pagar', t.provAguinaldo]
    ];
    return {
      debe: debe.filter(function (l) { return Calc.r2(l[1]) !== 0; }).map(function (l) { return [l[0], Calc.r2(l[1])]; }),
      haber: haber.filter(function (l) { return Calc.r2(l[1]) !== 0; }).map(function (l) { return [l[0], Calc.r2(l[1])]; })
    };
  };
  Doc.asiento = function (empresa, p, calc) {
    var a = Doc.asientoLineas(calc), periodo = Calc.MESES[p.mes - 1] + ' ' + p.anio;
    var sd = 0, sh = 0;
    var tabla = function (titulo, lineas, sec) {
      var s = 0, filas = lineas.map(function (l) { s += l[1]; return '<tr><td>' + e(U.mayus(l[0])) + '</td><td class="n">' + bs(l[1]) + '</td></tr>'; }).join('');
      return { s: s, html: '<table class="dn-t' + (sec ? ' dn-sec' : '') + '"><thead><tr><th>' + titulo + '</th><th class="n">Bs</th></tr></thead><tbody>' + filas +
        '</tbody><tfoot><tr><td>TOTAL ' + titulo + '</td><td class="n">' + bs(s) + '</td></tr></tfoot></table>' };
    };
    var d = tabla('DEBE', a.debe), h = tabla('HABER', a.haber, true);
    sd = d.s; sh = h.s;
    var cuerpo = encabezado(empresa, 'Asiento Contable', periodo) +
      titulo('Asiento contable de planilla de sueldos', U.mayus(empresa.razonSocial) + ' | ' + periodo + ' | (Bs)') +
      '<div class="dn-dos">' + d.html + h.html + '</div>' +
      control('Debe: ' + bs(sd) + ' | Haber: ' + bs(sh) + ' | Dif: ' + bs(sd - sh), Calc.r2(sd - sh) === 0) +
      '<p class="dn-glosa">Glosa: Por la planilla de sueldos y salarios del mes de ' + Calc.MESES[p.mes - 1].toLowerCase() + ' ' + p.anio + ', aportes patronales y previsiones sociales.</p>' +
      '<div class="dn-firmas">' + firmaElaborado(empresa) + firmaRepresentante(empresa) + '</div>';
    return hoja(cuerpo);
  };

  /* ---------- Planilla para auditoría (mismas columnas que el Excel de auditoría) ---------- */
  Doc.auditoria = function (empresa, p, calc) {
    var periodo = Calc.MESES[p.mes - 1] + ' ' + p.anio, A = X.filasAuditoria(calc);
    var sub = 'CORRESPONDIENTE AL MES DE ' + U.mayus(periodo) + ' | (EXPRESADO EN BOLIVIANOS)';
    var celda = function (v, c, tipoFecha, desdeNum) {
      if (tipoFecha.indexOf(c) >= 0) return '<td class="c">' + (v ? U.fecha(v) : '') + '</td>';
      if (c >= desdeNum && typeof v === 'number') return '<td class="n">' + bs(v) + '</td>';
      if (c === 0) return '<td class="c">' + v + '</td>';
      return '<td' + (c === 1 ? ' class="nom"' : c === 6 || c === 3 && desdeNum === 4 ? ' class="cargo"' : '') + '>' + e(v) + '</td>';
    };
    var suma = function (filas, c) { return filas.reduce(function (s, f) { return s + (Number(f[c]) || 0); }, 0); };
    var t1 = '<table class="dn-t dn-mini dn-aud"><thead><tr>' + X.AUD_COLS.map(function (t) { return '<th>' + e(t) + '</th>'; }).join('') + '</tr></thead><tbody>' +
      A.t1.map(function (f) { return '<tr>' + f.map(function (v, c) { return celda(v, c, [4, 7], 8); }).join('') + '</tr>'; }).join('') +
      '</tbody><tfoot><tr><td colspan="9">TOTALES</td>' + X.AUD_COLS.slice(9).map(function (_, k) { return '<td class="n">' + bs(suma(A.t1, k + 9)) + '</td>'; }).join('') + '</tr></tfoot></table>';
    var t2 = '<table class="dn-t dn-mini dn-aud dn-aud2"><thead><tr>' + X.AUD_COLS2.map(function (t) { return '<th>' + e(t) + '</th>'; }).join('') + '</tr></thead><tbody>' +
      A.t2.map(function (f) { return '<tr>' + f.map(function (v, c) { return c === 2 ? '<td class="c">' + e(v) + '</td>' : celda(v, c, [], 4); }).join('') + '</tr>'; }).join('') +
      '</tbody><tfoot><tr><td colspan="4">TOTALES</td>' + X.AUD_COLS2.slice(4).map(function (_, k) { return '<td class="n">' + bs(suma(A.t2, k + 4)) + '</td>'; }).join('') + '</tr></tfoot></table>';
    return hoja(encabezado(empresa, 'Planilla para Auditoría', periodo) + titulo('Planilla de sueldos y salarios', sub) + t1, { horizontal: true }) +
      hoja(encabezado(empresa, 'Planilla para Auditoría', periodo) + titulo('Aportes patronales y previsiones', sub) + t2 +
        '<div class="dn-firmas">' + firmaRepresentante(empresa) + '</div>', { horizontal: true });
  };

  /* ---------- Resumen para gerencia (con gráficos) ----------
     Para que el gerente vea de un vistazo cuánto se paga antes de cargar al banco. */
  var VERDE = '#235347', VERDE_CLARO = '#8EB69B';
  function pct(a, b) { return b ? (a / b * 100).toFixed(1).replace('.', ',') + ' %' : '—'; }
  /* Barras horizontales: [{txt, v, sub}] — un solo color, valor escrito al lado */
  function barrasH(items, opc) {
    opc = opc || {};
    var max = Math.max.apply(null, items.map(function (i) { return i.v; }).concat([1]));
    var W = 568, etq = opc.etiqueta || 180, val = 92, h = opc.alto || 15, gap = 5, ancho = W - etq - val - 8;
    var H = items.length * (h + gap);
    var svg = '<svg class="dn-graf" viewBox="0 0 ' + W + ' ' + H + '" width="100%" role="img" aria-label="' + e(opc.titulo || '') + '">';
    items.forEach(function (it, i) {
      var y = i * (h + gap), w = Math.max(2, it.v / max * ancho);
      svg += '<g><title>' + e(it.txt) + ': Bs ' + bs(it.v) + (it.sub ? ' (' + e(it.sub) + ')' : '') + '</title>' +
        '<text x="0" y="' + (y + h / 2 + 3) + '" class="g-etq">' + e(it.txt) + '</text>' +
        '<rect x="' + etq + '" y="' + y + '" width="' + w.toFixed(1) + '" height="' + h + '" rx="2" fill="' + (it.color || VERDE) + '"/>' +
        '<text x="' + (etq + w + 5).toFixed(1) + '" y="' + (y + h / 2 + 3) + '" class="g-val">' + bs(it.v) + (it.sub ? ' <tspan class="g-sub">' + e(it.sub) + '</tspan>' : '') + '</text></g>';
    });
    return svg + '</svg>';
  }
  /* Barra apilada de una sola fila con las partes de un total */
  function barraPartes(partes, total) {
    var W = 568, H = 22, x = 0;
    var svg = '<svg class="dn-graf" viewBox="0 0 ' + W + ' ' + H + '" width="100%" role="img" aria-label="Composición">';
    partes.forEach(function (p) {
      var w = total ? p.v / total * W : 0; if (w <= 0) return;
      svg += '<g><title>' + e(p.txt) + ': Bs ' + bs(p.v) + ' (' + pct(p.v, total) + ')</title><rect x="' + x.toFixed(1) + '" y="0" width="' + Math.max(0, w - 2).toFixed(1) + '" height="' + H + '" rx="2" fill="' + p.color + '"/></g>';
      x += w;
    });
    return svg + '</svg>';
  }
  Doc.resumenGerente = function (empresa, p, calc, anterior) {
    var t = calc.totales, periodo = Calc.MESES[p.mes - 1] + ' ' + p.anio, r2 = Calc.r2;
    var costo = function (tt) { return r2(tt.totalGanado + tt.cajaSalud + tt.gestoraPatronal + tt.provAguinaldo + tt.provIndemnizacion); };
    var costoTotal = costo(t);
    var heTotal = r2(t.montoHorasExtra), conHE = calc.filas.filter(function (x) { return x.r.horasExtra > 0; }).length;
    var nPagar = calc.filas.filter(function (x) { return x.r.liquido > 0; }).length;
    /* KPIs */
    var kpi = function (txt, v, sub, grande) { return '<div class="dn-kpi' + (grande ? ' grande' : '') + '"><span>' + txt + '</span><b>' + v + '</b>' + (sub ? '<em>' + sub + '</em>' : '') + '</div>'; };
    var kpis = '<div class="dn-kpis">' +
      kpi('Total a transferir por el banco', 'Bs ' + bs(t.liquido), nPagar + ' pago(s) · fecha ' + U.fecha(p.fechaPago || U.hoyIso()), true) +
      kpi('Total ganado (sueldos)', 'Bs ' + bs(t.totalGanado), calc.filas.length + ' persona(s)') +
      kpi('Horas extra', 'Bs ' + bs(heTotal), conHE + ' persona(s) · ' + pct(heTotal, t.totalGanado) + ' del ganado') +
      kpi('Costo total para la empresa', 'Bs ' + bs(costoTotal), 'sueldos + aportes + previsiones') + '</div>';
    /* ¿A dónde va el dinero? */
    var partes = [
      { txt: 'Líquido a pagar al personal', v: t.liquido, color: VERDE, nota: 'se transfiere por el banco' },
      { txt: 'Descuentos al personal', v: r2(t.totalDescuentos), color: '#557363', nota: 'Gestora, ANS, RC-IVA, anticipos y otros' },
      { txt: 'Aportes patronales', v: r2(t.cajaSalud + t.gestoraPatronal), color: VERDE_CLARO, nota: 'Caja ' + calc.cfg.cajaSalud + '% + Gestora ' + String(calc.cfg.gestoraPatronal).replace('.', ',') + '%' },
      { txt: 'Previsiones (aguinaldo + indemnización)', v: r2(t.provAguinaldo + t.provIndemnizacion), color: '#DAF1DE', nota: 'se reservan, no se pagan este mes' }
    ];
    var leyenda = '<div class="dn-leyenda">' + partes.map(function (q) {
      return '<div><i style="background:' + q.color + '"></i><span>' + e(q.txt) + '<em>' + e(q.nota) + '</em></span><b>Bs ' + bs(q.v) + '</b><small>' + pct(q.v, costoTotal) + '</small></div>';
    }).join('') + '</div>';
    var composicion = '<h3 class="dn-sub">¿Cómo se reparte el costo de la planilla? <span>Bs ' + bs(costoTotal) + '</span></h3>' + barraPartes(partes, costoTotal) + leyenda;
    /* Pagos y retenciones: a quién va cada boliviano */
    var destinos = [
      { txt: 'Personal (líquido pagable)', v: t.liquido },
      { txt: 'Gestora Pública (laboral + ANS + patronal)', v: r2(t.afp + t.ans + t.gestoraPatronal) },
      { txt: 'Caja de Salud (' + calc.cfg.cajaSalud + '%)', v: t.cajaSalud },
      { txt: 'Impuestos Nacionales (RC-IVA)', v: t.rcIva },
      { txt: 'Anticipos y otros descuentos', v: r2(t.anticipos + t.otrosDescuentos) }
    ].filter(function (d) { return d.v > 0; });
    var aQuien = '<h3 class="dn-sub">¿A quién se le paga este mes?</h3>' + barrasH(destinos, { etiqueta: 200, titulo: 'Pagos del mes por destino' });
    /* Por banco */
    var porBanco = {};
    calc.filas.forEach(function (x) {
      if (x.r.liquido <= 0) return;
      var dp = X.destinoPago(x.emp), b = D.bancoPorAbrev(dp.banco), k = b ? b.abrev : 'SIN BANCO';
      porBanco[k] = porBanco[k] || { txt: b ? (b.nombre || b.abrev) : 'Sin banco / cuenta', n: 0, v: 0 };
      porBanco[k].n++; porBanco[k].v = r2(porBanco[k].v + x.r.liquido);
    });
    var bancos = Object.keys(porBanco).map(function (k) { var b = porBanco[k]; return { txt: b.txt, v: b.v, sub: b.n + ' pers.', ganadero: k === 'GANADERO' }; })
      .sort(function (a, b) { return b.v - a.v; });
    var tablaBancos = '<table class="dn-t"><thead><tr><th>Banco del trabajador</th><th class="n">Personas</th><th class="n">Monto Bs</th><th class="n">%</th></tr></thead><tbody>' +
      bancos.map(function (b) { return '<tr><td>' + e(b.txt) + (b.ganadero ? ' <span class="dn-gris">(misma entidad)</span>' : ' <span class="dn-gris">(ACH)</span>') + '</td><td class="n">' + b.sub.replace(' pers.', '') + '</td><td class="n">' + bs(b.v) + '</td><td class="n">' + pct(b.v, t.liquido) + '</td></tr>'; }).join('') +
      '</tbody><tfoot><tr><td>TOTAL A TRANSFERIR</td><td class="n">' + nPagar + '</td><td class="n">' + bs(t.liquido) + '</td><td class="n">100 %</td></tr></tfoot></table>';
    /* Comparación con el mes anterior */
    var comp;
    if (anterior) {
      var ta = anterior.calc.totales, pa = Calc.MESES[anterior.p.mes - 1] + ' ' + anterior.p.anio;
      var filaC = function (txt, a, b, esNum) {
        var d = r2(b - a), signo = d > 0 ? '▲ +' : d < 0 ? '▼ −' : '= ';
        var f = function (v) { return esNum ? String(v) : bs(v); };
        return '<tr><td>' + txt + '</td><td class="n">' + f(a) + '</td><td class="n">' + f(b) + '</td><td class="n">' + signo + (esNum ? Math.abs(d) : bs(Math.abs(d))) + (a && !esNum ? ' <span class="dn-gris">(' + pct(Math.abs(d), a) + ')</span>' : '') + '</td></tr>';
      };
      comp = '<h3 class="dn-sub">Comparación con el mes anterior</h3><table class="dn-t"><thead><tr><th>Concepto</th><th class="n">' + e(pa) + '</th><th class="n">' + e(periodo) + '</th><th class="n">Diferencia</th></tr></thead><tbody>' +
        filaC('Personas en planilla', anterior.calc.filas.length, calc.filas.length, true) +
        filaC('Total ganado', ta.totalGanado, t.totalGanado) + filaC('Horas extra', ta.montoHorasExtra, t.montoHorasExtra) +
        filaC('Descuentos al personal', ta.totalDescuentos, t.totalDescuentos) + filaC('Líquido a transferir', ta.liquido, t.liquido) +
        filaC('Costo total para la empresa', costo(ta), costoTotal) + '</tbody></table>';
    } else comp = '<h3 class="dn-sub">Comparación con el mes anterior</h3><p class="dn-glosa">No hay planilla del mes anterior en el sistema para comparar.</p>';
    /* Puntos a revisar antes de pagar */
    var avisos = [];
    if (p.estado !== 'cerrada') avisos.push('La planilla todavía está en <b>borrador</b>: los montos pueden cambiar.');
    var sinCuenta = calc.filas.filter(function (x) { var dp = X.destinoPago(x.emp); return x.r.liquido > 0 && (!dp.cuenta || !D.bancoPorAbrev(dp.banco)); });
    if (sinCuenta.length) avisos.push('Sin banco o cuenta: <b>' + e(sinCuenta.map(function (x) { return U.nombreCompleto(x.emp); }).join(', ')) + '</b>.');
    var terceros = calc.filas.filter(function (x) { return X.destinoPago(x.emp).tercero; });
    if (terceros.length) avisos.push('Pago a tercero autorizado (con carta): <b>' + e(terceros.map(function (x) { return U.nombreCompleto(x.emp) + ' → ' + X.destinoPago(x.emp).nombre; }).join(' · ')) + '</b>.');
    var parcial = calc.filas.filter(function (x) { return x.r.dias < 30; });
    if (parcial.length) avisos.push('Con menos de 30 días: <b>' + e(parcial.map(function (x) { return U.nombreCompleto(x.emp) + ' (' + x.r.dias + ')'; }).join(', ')) + '</b>.');
    if (t.anticipos > 0) avisos.push('Se descuentan anticipos por <b>Bs ' + bs(t.anticipos) + '</b>.');
    var revisar = '<h3 class="dn-sub">Para revisar antes de cargar al banco</h3>' + (avisos.length ? '<ul class="dn-lista">' + avisos.map(function (a) { return '<li>' + a + '</li>'; }).join('') + '</ul>'
      : '<p class="dn-glosa">✓ Todo en orden: todos tienen banco y cuenta, y la planilla está cerrada.</p>');
    /* Página 2: por persona */
    var maxG = Math.max.apply(null, calc.filas.map(function (x) { return x.r.totalGanado; }).concat([1]));
    var filasP = calc.filas.slice().sort(function (a, b) { return b.r.liquido - a.r.liquido; }).map(function (x) {
      var r = x.r, base = r2(r.salarioGanado + r.bonoAntiguedad), extra = r2(r.montoHorasExtra + (r.montoNocturno || 0) + r.otrosBonos + r.bonoProduccion + r.dominicales);
      var W = 150, w1 = base / maxG * W, w2 = extra / maxG * W;
      var barra = '<svg viewBox="0 0 ' + W + ' 9" width="' + W + 'pt" height="9pt"><title>Sueldo Bs ' + bs(base) + ' · Horas extra y bonos Bs ' + bs(extra) + '</title>' +
        '<rect x="0" y="0" width="' + Math.max(0, w1 - (w2 > 0 ? 1 : 0)).toFixed(1) + '" height="9" rx="1.5" fill="' + VERDE + '"/>' +
        (w2 > 0 ? '<rect x="' + (w1 + 1).toFixed(1) + '" y="0" width="' + Math.max(0.5, w2 - 1).toFixed(1) + '" height="9" rx="1.5" fill="' + VERDE_CLARO + '"/>' : '') + '</svg>';
      return '<tr><td class="nom">' + e(U.mayus(U.nombreCompleto(x.emp))) + (x.grupo ? ' <span class="dn-gris">· ' + e(x.grupo) + '</span>' : '') + '</td><td class="cargo">' + e(x.emp.cargo || '') + '</td><td>' + barra + '</td><td class="n">' + bs(r.totalGanado) +
        '</td><td class="n">' + (r.horasExtra ? Calc.textoHoras(r.horasExtra) + ' h' : '—') + '</td><td class="n">' + bs(r.totalDescuentos) + '</td><td class="n fuerte">' + bs(r.liquido) + '</td></tr>';
    }).join('');
    var porPersona = '<h3 class="dn-sub">¿Cuánto recibe cada persona? <span>de mayor a menor</span></h3>' +
      '<div class="dn-leyenda dn-ley-linea"><div><i style="background:' + VERDE + '"></i><span>Sueldo y antigüedad</span></div><div><i style="background:' + VERDE_CLARO + '"></i><span>Horas extra y bonos</span></div></div>' +
      '<table class="dn-t dn-mini dn-persona"><thead><tr><th>Nombre</th><th>Cargo</th><th>Composición del ganado</th><th>Total ganado</th><th>Horas extra</th><th>Descuentos</th><th>Líquido</th></tr></thead><tbody>' + filasP +
      '</tbody><tfoot><tr><td colspan="3">TOTAL</td><td class="n">' + bs(t.totalGanado) + '</td><td class="n">' + Calc.textoHoras(t.horasExtra || 0) + ' h</td><td class="n">' + bs(t.totalDescuentos) + '</td><td class="n">' + bs(t.liquido) + '</td></tr></tfoot></table>';
    /* Por grupo (ej. Yango, Junkers): se paga en una sola planilla, pero el dueño ve cuánto corresponde a cada uno */
    var grupos = D.porGrupo(calc), porGrupo = '';
    if (grupos.length) {
      porGrupo = '<h3 class="dn-sub">¿Cuánto corresponde a cada grupo? <span>se paga en una sola planilla</span></h3>' +
        barrasH(grupos.map(function (g) { return { txt: g.grupo, v: g.totales.liquido, sub: g.filas.length + ' pers.' }; }), { titulo: 'Líquido por grupo' }) +
        '<table class="dn-t"><thead><tr><th>Grupo</th><th class="n">Personas</th><th class="n">Total ganado</th><th class="n">Descuentos</th><th class="n">Líquido a pagar</th><th class="n">Costo empresa</th><th class="n">% del costo</th></tr></thead><tbody>' +
        grupos.map(function (g) {
          var tg = g.totales;
          return '<tr><td>' + e(g.grupo) + '</td><td class="n">' + g.filas.length + '</td><td class="n">' + bs(tg.totalGanado) + '</td><td class="n">' + bs(tg.totalDescuentos) + '</td><td class="n fuerte">' + bs(tg.liquido) + '</td><td class="n">' + bs(costo(tg)) + '</td><td class="n">' + pct(costo(tg), costoTotal) + '</td></tr>';
        }).join('') +
        '</tbody><tfoot><tr><td>TOTAL</td><td class="n">' + calc.filas.length + '</td><td class="n">' + bs(t.totalGanado) + '</td><td class="n">' + bs(t.totalDescuentos) + '</td><td class="n">' + bs(t.liquido) + '</td><td class="n">' + bs(costoTotal) + '</td><td class="n">100 %</td></tr></tfoot></table>';
    }
    var sub = U.mayus(empresa.razonSocial) + ' | ' + periodo + ' | (Bs)';
    return hoja(encabezado(empresa, 'Resumen para Gerencia', periodo) + titulo('Resumen de la planilla de sueldos', sub) + kpis + composicion + aQuien +
        '<div class="dn-dos dn-dos-gr"><div><h3 class="dn-sub">Pago por banco</h3>' + tablaBancos + '</div><div>' + revisar + '</div></div><div class="dn-comp">' + comp + '</div>') +
      hoja(encabezado(empresa, 'Resumen para Gerencia', periodo) + titulo(grupos.length ? 'Detalle por grupo y por persona' : 'Detalle por persona', sub) + porGrupo + porPersona +
        '<div class="dn-firmas">' + firmaElaborado(empresa) + firmaRepresentante(empresa, 'Aprobado — ') + '</div>');
  };

  /* ---------- Informe de aguinaldos (para gerencia) ----------
     filas: [{emp, meses, a}] de TODAS las personas activas (las que no llegan a 3 meses van con 0).
     Página 1: totales, por grupo, por banco, plazos y puntos a revisar. Página 2: detalle por persona. */
  Doc.informeAguinaldos = function (empresa, anio, filas, fechaPago) {
    var r2 = Calc.r2, periodo = 'Gestión ' + anio;
    var pagan = filas.filter(function (f) { return f.a.aguinaldo > 0; }), noCorr = filas.filter(function (f) { return !(f.a.aguinaldo > 0); });
    var total = r2(pagan.reduce(function (t, f) { return t + f.a.aguinaldo; }, 0));
    var completos = pagan.filter(function (f) { return f.a.meses >= 12; }).length;
    var kpi = function (txt, v, sub, grande) { return '<div class="dn-kpi' + (grande ? ' grande' : '') + '"><span>' + txt + '</span><b>' + v + '</b>' + (sub ? '<em>' + sub + '</em>' : '') + '</div>'; };
    var kpis = '<div class="dn-kpis">' +
      kpi('Total aguinaldos a pagar', 'Bs ' + bs(total), pagan.length + ' persona(s) · fecha de pago ' + U.fecha(fechaPago || U.hoyIso()), true) +
      kpi('Personas activas', String(filas.length), noCorr.length ? noCorr.length + ' sin derecho aún (menos de 3 meses)' : 'todas tienen derecho') +
      kpi('Año completo', String(completos), (pagan.length - completos) + ' proporcional(es) por meses y días') +
      kpi('Aguinaldo promedio', 'Bs ' + bs(pagan.length ? total / pagan.length : 0), 'por persona') + '</div>';
    /* Por grupo */
    var g = {}, ng = [];
    pagan.forEach(function (f) { var k = f.emp.grupo || 'Sin grupo'; if (!g[k]) { g[k] = { n: 0, v: 0 }; ng.push(k); } g[k].n++; g[k].v = r2(g[k].v + f.a.aguinaldo); });
    ng.sort(function (a, b) { return a === 'Sin grupo' ? 1 : b === 'Sin grupo' ? -1 : a.localeCompare(b, 'es'); });
    var porGrupo = '';
    if (ng.length > 1 || (ng.length === 1 && ng[0] !== 'Sin grupo')) {
      porGrupo = '<h3 class="dn-sub">¿Cuánto corresponde a cada grupo? <span>se paga en una sola planilla</span></h3>' +
        barrasH(ng.map(function (k) { return { txt: k, v: g[k].v, sub: g[k].n + ' pers.' }; }), { titulo: 'Aguinaldo por grupo' }) +
        '<table class="dn-t"><thead><tr><th>Grupo</th><th class="n">Personas</th><th class="n">Aguinaldo Bs</th><th class="n">%</th></tr></thead><tbody>' +
        ng.map(function (k) { return '<tr><td>' + e(k) + '</td><td class="n">' + g[k].n + '</td><td class="n fuerte">' + bs(g[k].v) + '</td><td class="n">' + pct(g[k].v, total) + '</td></tr>'; }).join('') +
        '</tbody><tfoot><tr><td>TOTAL</td><td class="n">' + pagan.length + '</td><td class="n">' + bs(total) + '</td><td class="n">100 %</td></tr></tfoot></table>';
    }
    /* Por banco */
    var pb = {};
    pagan.forEach(function (f) {
      var dp = X.destinoPago(f.emp), b = D.bancoPorAbrev(dp.banco), k = b ? b.abrev : 'SIN BANCO';
      pb[k] = pb[k] || { txt: b ? (b.nombre || b.abrev) : 'Sin banco / cuenta', n: 0, v: 0, gan: k === 'GANADERO', sin: !b };
      pb[k].n++; pb[k].v = r2(pb[k].v + f.a.aguinaldo);
    });
    var bancos = Object.keys(pb).map(function (k) { return pb[k]; }).sort(function (a, b) { return b.v - a.v; });
    var tablaBancos = '<table class="dn-t"><thead><tr><th>Banco del trabajador</th><th class="n">Personas</th><th class="n">Monto Bs</th></tr></thead><tbody>' +
      bancos.map(function (b) { return '<tr><td>' + e(b.txt) + (b.sin ? '' : ' <span class="dn-gris">' + (b.gan ? '(misma entidad)' : '(ACH)') + '</span>') + '</td><td class="n">' + b.n + '</td><td class="n">' + bs(b.v) + '</td></tr>'; }).join('') +
      '</tbody><tfoot><tr><td>TOTAL A TRANSFERIR</td><td class="n">' + pagan.length + '</td><td class="n">' + bs(total) + '</td></tr></tfoot></table>';
    /* Cómo se calcula y plazos */
    var reglas = '<h3 class="dn-sub">¿Cómo se calcula?</h3><ul class="dn-lista">' +
      '<li>Base: <b>promedio del total ganado</b> de septiembre, octubre y noviembre (sueldo, antigüedad, horas extra y recargos).</li>' +
      '<li>Año completo = un sueldo promedio. Si entró en el año: promedio ÷ 12 × meses + promedio ÷ 360 × días.</li>' +
      '<li>Corresponde a quien trabajó <b>3 meses o más</b> en el año.</li>' +
      '<li>Se paga <b>íntegro, sin descuentos</b> (no se retiene Gestora ni RC-IVA).</li></ul>';
    var avisos = [];
    avisos.push('Pago al personal: hasta el <b>20/12/' + anio + '</b>. Si se paga tarde, la ley obliga a pagarlo doble.');
    avisos.push('Planilla de aguinaldos al Ministerio de Trabajo (OVT): hasta el <b>30/12/' + anio + '</b>.');
    var sinCuenta = pagan.filter(function (f) { var dp = X.destinoPago(f.emp); return !dp.cuenta || !D.bancoPorAbrev(dp.banco); });
    if (sinCuenta.length) avisos.push('Sin banco o cuenta: <b>' + e(sinCuenta.map(function (f) { return U.nombreCompleto(f.emp); }).join(', ')) + '</b>.');
    var terceros = pagan.filter(function (f) { return X.destinoPago(f.emp).tercero; });
    if (terceros.length) avisos.push('Pago a tercero autorizado: <b>' + e(terceros.map(function (f) { return U.nombreCompleto(f.emp) + ' → ' + X.destinoPago(f.emp).nombre; }).join(' · ')) + '</b>.');
    if (noCorr.length) avisos.push('Sin derecho todavía (menos de 3 meses): <b>' + e(noCorr.map(function (f) { return U.nombreCompleto(f.emp); }).join(', ')) + '</b>.');
    var aMano = pagan.filter(function (f) { return f.manual; });
    if (aMano.length) avisos.push('Con montos escritos a mano o sin planilla de algún mes: <b>' + e(aMano.map(function (f) { return U.nombreCompleto(f.emp); }).join(', ')) + '</b>.');
    var revisar = '<h3 class="dn-sub">Plazos y puntos a revisar</h3><ul class="dn-lista">' + avisos.map(function (a) { return '<li>' + a + '</li>'; }).join('') + '</ul>';
    /* Página 2: detalle */
    var det = pagan.slice().sort(function (a, b) { return b.a.aguinaldo - a.a.aguinaldo; }).map(function (f, i) {
      return '<tr><td class="c">' + (i + 1) + '</td><td class="nom">' + e(U.mayus(U.nombreCompleto(f.emp))) + (f.emp.grupo ? ' <span class="dn-gris">· ' + e(f.emp.grupo) + '</span>' : '') + '</td><td class="cargo">' + e(f.emp.cargo || '') +
        '</td><td class="c">' + U.fecha(f.emp.fechaIngreso) + '</td><td class="n">' + bs(f.a.promedio) + '</td><td class="c">' + (f.a.meses >= 12 ? 'Año completo' : f.a.meses + ' m ' + f.a.dias + ' d') +
        '</td><td class="n fuerte">' + bs(f.a.aguinaldo) + '</td></tr>';
    }).join('');
    var detalle = '<h3 class="dn-sub">Aguinaldo de cada persona <span>de mayor a menor</span></h3>' +
      '<table class="dn-t dn-mini dn-persona"><thead><tr><th>Nro</th><th>Nombre</th><th>Cargo</th><th>Ingreso</th><th>Promedio</th><th>Tiempo</th><th>Aguinaldo</th></tr></thead><tbody>' + det +
      '</tbody><tfoot><tr><td colspan="6">TOTAL AGUINALDOS</td><td class="n">' + bs(total) + '</td></tr></tfoot></table>';
    var sub = U.mayus(empresa.razonSocial) + ' | ' + periodo + ' | (Bs)';
    return hoja(encabezado(empresa, 'Informe de Aguinaldos', periodo) + titulo('Informe del aguinaldo de navidad', sub) + kpis + porGrupo +
        '<div class="dn-dos dn-dos-gr"><div><h3 class="dn-sub">Pago por banco</h3>' + tablaBancos + reglas + '</div><div>' + revisar + '</div></div>') +
      hoja(encabezado(empresa, 'Informe de Aguinaldos', periodo) + titulo('Detalle por persona', sub) + detalle +
        '<div class="dn-firmas">' + firmaElaborado(empresa) + firmaRepresentante(empresa, 'Aprobado — ') + '</div>');
  };

  /* ---------- Provisión de aguinaldo vs. aguinaldo que corresponde ----------
     Para revisar si el cliente (Yango) envió bien la provisión del 8,33 %: lo provisionado cada mes, a quién,
     y cuánto corresponde de aguinaldo (activos: diciembre; retirados: ya pagado por duodécimas en el finiquito). */
  Doc.resumenProvision = function (datos, grupo) {
    var r2 = Calc.r2;
    var ps = datos.personas.filter(function (x) { return !grupo || (x.grupo || 'Sin grupo') === grupo; });
    var act = ps.filter(function (x) { return !x.retirado; }), ret = ps.filter(function (x) { return x.retirado; });
    var suma = function (l, k) { return r2(l.reduce(function (s, x) { return s + (typeof k === 'function' ? k(x) : x[k]); }, 0)); };
    var meses = datos.meses.map(function (m) {
      var o = { mes: m.mes, hay: m.hay, estado: m.estado, personas: 0, ganado: 0, prov: 0, provAct: 0, provRet: 0 };
      ps.forEach(function (x) {
        if (x.prov[m.mes] === undefined) return;
        o.personas++; o.ganado = r2(o.ganado + (x.ganado[m.mes] || 0)); o.prov = r2(o.prov + x.prov[m.mes]);
        if (x.retirado) o.provRet = r2(o.provRet + x.prov[m.mes]); else o.provAct = r2(o.provAct + x.prov[m.mes]);
      });
      return o;
    });
    var ultimo = 0; meses.forEach(function (m) { if (m.hay) ultimo = m.mes; });
    /* Diciembre todavía sin planilla: se estima con el ganado de noviembre de los activos */
    var cfgPct = (D.config() || {}).provAguinaldo || 8.33;
    var dicEst = meses[11].hay ? 0 : suma(act, function (x) { return (x.ganado[11] || 0) * cfgPct / 100; });
    return {
      personas: ps, activos: act, retirados: ret, meses: meses, ultimoMes: ultimo, dicEstimado: dicEst, pct: cfgPct,
      provAct: suma(act, 'provTotal'), provRet: suma(ret, 'provTotal'), provTotal: suma(ps, 'provTotal'),
      agAct: suma(act, 'aguinaldo'), agRet: suma(ret, 'aguinaldo')
    };
  };
  Doc.provisionAguinaldos = function (empresa, datos, grupo) {
    var R = Doc.resumenProvision(datos, grupo), anio = datos.anio, MES = Calc.MESES;
    var periodo = 'Gestión ' + anio + (grupo ? ' | Grupo ' + grupo : '');
    var hastaTxt = R.ultimoMes ? 'enero a ' + MES[R.ultimoMes - 1].toLowerCase() : 'sin planillas';
    var kpi = function (txt, v, sub, grande) { return '<div class="dn-kpi' + (grande ? ' grande' : '') + '"><span>' + txt + '</span><b>' + v + '</b>' + (sub ? '<em>' + sub + '</em>' : '') + '</div>'; };
    var falta = Calc.r2(R.agAct - R.provAct);
    var kpis = '<div class="dn-kpis">' +
      kpi('Provisión ' + String(R.pct).replace('.', ',') + ' % acumulada', 'Bs ' + bs(R.provTotal), hastaTxt + ' · ' + R.personas.length + ' persona(s)', true) +
      kpi('Aguinaldo a pagar en diciembre', 'Bs ' + bs(R.agAct), R.activos.length + ' persona(s) activa(s)') +
      kpi('Provisión de los retirados', 'Bs ' + bs(R.provRet), R.retirados.length + ' persona(s) · ya pagado en finiquito') +
      kpi(falta > 0 ? 'Falta para el aguinaldo' : 'Sobra de los activos', 'Bs ' + bs(Math.abs(falta)), 'aguinaldo − provisión de activos') + '</div>';
    /* Cuadro de conciliación */
    var fila = function (txt, v, cls, nota) { return '<tr' + (cls ? ' class="' + cls + '"' : '') + '><td>' + txt + (nota ? ' <span class="dn-gris">' + nota + '</span>' : '') + '</td><td class="n">' + bs(v) + '</td></tr>'; };
    var conc = '<h3 class="dn-sub">¿Alcanza la provisión? <span>' + hastaTxt + '</span></h3><table class="dn-t"><tbody>' +
      fila('(A) Provisión de las personas activas', R.provAct) +
      fila('(B) Provisión de las personas retiradas', R.provRet, '', '— su aguinaldo ya se pagó en el finiquito con dinero aparte') +
      fila('(C) Total provisionado (A + B)', R.provTotal, 'fuerte') +
      fila('(D) Aguinaldo a pagar en diciembre (activos)', R.agAct) +
      fila('(E) Saldo de la provisión después de pagar el aguinaldo (C − D)', Calc.r2(R.provTotal - R.agAct), 'fuerte') +
      (R.dicEstimado ? fila('(F) Provisión de diciembre, si el cliente la envía (estimada con noviembre)', R.dicEstimado) +
        fila('(G) Saldo final con diciembre (E + F)', Calc.r2(R.provTotal - R.agAct + R.dicEstimado), 'fuerte') : '') +
      '</tbody></table>' +
      '<p class="dn-glosa">El aguinaldo de los retirados (Bs ' + bs(R.agRet) + ' por duodécimas) se pagó en sus finiquitos, que el cliente envió completos. ' +
      'Por eso su provisión (B) no se usa: es dinero que el cliente ya envió dos veces para esas personas. Compare la columna «Provisión» de cada mes con lo que llegó en los costos fijos.</p>';
    /* Por mes */
    var tm = { personas: 0, ganado: 0, prov: 0, provAct: 0, provRet: 0 };
    var porMes = '<h3 class="dn-sub">Provisión por mes <span>para comparar con lo que envió el cliente</span></h3><table class="dn-t"><thead><tr><th>Mes</th><th class="n">Personas</th><th class="n">Total ganado</th><th class="n">Provisión ' + String(R.pct).replace('.', ',') + ' %</th><th class="n">De activos</th><th class="n">De retirados</th></tr></thead><tbody>' +
      R.meses.map(function (m) {
        if (!m.hay) return '<tr><td>' + MES[m.mes - 1] + '</td><td colspan="5" class="dn-gris">' + (m.mes === 12 && R.dicEstimado ? 'sin planilla todavía (estimado Bs ' + bs(R.dicEstimado) + ')' : 'sin planilla en el sistema') + '</td></tr>';
        ['personas', 'ganado', 'prov', 'provAct', 'provRet'].forEach(function (k) { tm[k] = Calc.r2(tm[k] + m[k]); });
        return '<tr><td>' + MES[m.mes - 1] + (m.estado === 'cerrada' ? '' : ' <span class="dn-gris">(borrador)</span>') + '</td><td class="n">' + m.personas + '</td><td class="n">' + bs(m.ganado) + '</td><td class="n fuerte">' + bs(m.prov) +
          '</td><td class="n">' + bs(m.provAct) + '</td><td class="n">' + bs(m.provRet) + '</td></tr>';
      }).join('') + '</tbody><tfoot><tr><td>TOTAL</td><td class="n"></td><td class="n">' + bs(tm.ganado) + '</td><td class="n">' + bs(tm.prov) + '</td><td class="n">' + bs(tm.provAct) + '</td><td class="n">' + bs(tm.provRet) + '</td></tr></tfoot></table>';
    /* Por persona */
    var filaP = function (x, i) {
      var est = x.retirado ? 'Retirado' + (x.emp.fechaRetiro ? ' ' + U.fecha(x.emp.fechaRetiro) : ' (sin fecha)') : 'Activo';
      var base = x.mesesBase.map(function (q) { return MES[q.mes - 1].slice(0, 3).toLowerCase(); }).join('-');
      var tiempo = x.a.meses >= 12 ? 'Año completo' : x.a.meses + ' m ' + x.a.dias + ' d';
      var obs = !x.aguinaldo ? 'No corresponde (menos de 3 meses)' : x.retirado ? 'Pagado en finiquito' : 'A pagar en diciembre';
      if (x.estimado) obs += ' · promedio con sueldo básico';
      return '<tr><td class="c">' + (i + 1) + '</td><td class="nom">' + e(U.mayus(U.nombreCompleto(x.emp))) + (x.grupo && !grupo ? ' <span class="dn-gris">· ' + e(x.grupo) + '</span>' : '') + '</td><td>' + est +
        '</td><td class="c">' + U.fecha(x.emp.fechaIngreso) + '</td><td class="c">' + x.mesesProv + '</td><td class="n">' + bs(x.provTotal) + '</td><td class="n">' + bs(x.a.promedio) + ' <span class="dn-gris">' + base + '</span></td><td class="c">' + tiempo +
        '</td><td class="n fuerte">' + bs(x.aguinaldo) + '</td><td class="n">' + bs(x.diferencia) + '</td><td>' + obs + '</td></tr>';
    };
    var cabP = '<thead><tr><th>Nro</th><th>Nombre</th><th>Estado</th><th>Ingreso</th><th>Meses prov.</th><th>Provisión</th><th>Promedio (meses)</th><th>Tiempo ' + anio + '</th><th>Aguinaldo</th><th>Provisión − aguinaldo</th><th>Observación</th></tr></thead>';
    var sub = function (txt, l) {
      return '<tr class="dn-subt"><td colspan="5">' + txt + ' (' + l.length + ')</td><td class="n">' + bs(l.reduce(function (s, x) { return s + x.provTotal; }, 0)) + '</td><td colspan="2"></td><td class="n">' +
        bs(l.reduce(function (s, x) { return s + x.aguinaldo; }, 0)) + '</td><td class="n">' + bs(l.reduce(function (s, x) { return s + x.diferencia; }, 0)) + '</td><td></td></tr>';
    };
    var detalle = '<table class="dn-t dn-mini dn-persona">' + cabP + '<tbody>' +
      R.activos.map(filaP).join('') + sub('Subtotal activos', R.activos) +
      R.retirados.map(function (x, i) { return filaP(x, R.activos.length + i); }).join('') + sub('Subtotal retirados', R.retirados) +
      '</tbody><tfoot><tr><td colspan="5">TOTAL</td><td class="n">' + bs(R.provTotal) + '</td><td colspan="2"></td><td class="n">' + bs(Calc.r2(R.agAct + R.agRet)) + '</td><td class="n">' + bs(Calc.r2(R.provTotal - R.agAct - R.agRet)) + '</td><td></td></tr></tfoot></table>' +
      '<p class="dn-glosa">Provisión = ' + String(R.pct).replace('.', ',') + ' % del total ganado de cada planilla del sistema. Aguinaldo: activos con el promedio de septiembre a noviembre; retirados con los 3 meses anteriores al retiro, ' +
      'por el tiempo trabajado en ' + anio + ' (promedio ÷ 12 × meses + promedio ÷ 360 × días), con mínimo de 3 meses de trabajo continuo.</p>';
    var t = 'Provisión de aguinaldos';
    return hoja(encabezado(empresa, t, periodo) + titulo('Provisión de aguinaldo vs. aguinaldo que corresponde', U.mayus(empresa.razonSocial) + ' | ' + periodo + ' | (Bs)') + kpis +
        '<div class="dn-dos dn-dos-gr"><div>' + conc + '</div><div>' + porMes + '</div></div>', { horizontal: true }) +
      hoja(encabezado(empresa, t, periodo) + titulo('Detalle por persona', 'Todas las personas que trabajaron en la gestión ' + anio) + detalle +
        '<div class="dn-firmas">' + firmaElaborado(empresa) + firmaRepresentante(empresa, 'Revisado — ') + '</div>', { horizontal: true });
  };

  global.Doc = Doc;
})(window);
