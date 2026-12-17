/* =========================================================
   NUMMEROS RRHH — Motor de cálculos (Bolivia)
   Funciones puras: reciben datos y devuelven resultados.
   Todas las tasas vienen de la Configuración del sistema.
   ========================================================= */
(function (global) {
  'use strict';

  var MESES = ['Enero', 'Febrero', 'Marzo', 'Abril', 'Mayo', 'Junio', 'Julio',
    'Agosto', 'Septiembre', 'Octubre', 'Noviembre', 'Diciembre'];

  /* Configuración por defecto (se puede cambiar en la pantalla Configuración) */
  var CONFIG_BASE = {
    smn: 3300,                 // Salario Mínimo Nacional vigente
    afpLaboral: 12.71,         // % aporte laboral a la Gestora (AFP)
    ansTramos: [               // Aporte Nacional Solidario: % sobre el excedente de cada tramo
      { desde: 13000, tasa: 1.15 },
      { desde: 25000, tasa: 5 },
      { desde: 35000, tasa: 10 }
    ],
    rcIva: 13,                 // % RC-IVA
    rcIvaMinNoImponibleSMN: 2, // Mínimo no imponible = 2 SMN
    rcIvaCreditoSMN: 2,        // Se descuenta el 13% de 2 SMN (pago a cuenta)
    horasDia: 8,
    recargoHoraExtra: 50,      // % de recargo de la hora extra (práctica de Milthagor: 50%; la LGT indica 100%)
    recargoHEGrupos: { Junkers: 100 }, // % de hora extra distinto para un grupo (Yango usa el general 50%; Junkers paga como la ley, 100%)
    recargoNocturno: 25,       // % de la hora normal que se suma a cada hora extra hecha entre 20:00 y 06:00
    redondearValorHora: false, // false = como la planilla del cliente (valor hora sin redondear)
    versionConfig: 3,
    antiguedadBaseSMN: 3,      // Bono de antigüedad se calcula sobre 3 SMN
    antiguedadProporcional: true, // prorratear el bono según días pagados
    cajaSalud: 10,             // % aporte patronal Caja de Salud
    gestoraPatronal: 7.21,     // % aportes patronales a la Gestora (riesgo profesional, vivienda, solidario)
    provIndemnizacion: 8.33,
    provAguinaldo: 8.33,
    escalaAntiguedad: [        // años desde → % (D.S. 21060 / 21137)
      { desde: 2, pct: 5 }, { desde: 5, pct: 11 }, { desde: 8, pct: 18 },
      { desde: 11, pct: 26 }, { desde: 15, pct: 34 }, { desde: 20, pct: 42 }, { desde: 25, pct: 50 }
    ]
  };

  function r2(n) { n = Number(n) || 0; return Math.round(Number((n * 100).toFixed(6))) / 100; }
  /* Horas con minutos: «15:20», «15h20» o «15 h 20 min» → 15,3333…; también acepta números (15 / 15,5) */
  function horas(v) {
    if (typeof v === 'number') return isFinite(v) ? v : 0;
    var s = String(v === null || v === undefined ? '' : v).trim().toLowerCase();
    var m = /^(\d+)\s*(?::|h|hrs?|horas?)\s*(?:(\d{1,2})\s*(?:m|min|minutos?)?)?$/.exec(s);
    if (m) return +m[1] + Math.min(59, +(m[2] || 0)) / 60;
    return num(s);
  }
  /* 15,3333 → «15:20»; 15 → «15» (para mostrar horas extra) */
  function textoHoras(h) {
    h = horas(h);
    var ent = Math.floor(h + 1e-9), min = Math.round((h - ent) * 60);
    if (min === 60) { ent++; min = 0; }
    return min ? ent + ':' + (min < 10 ? '0' : '') + min : String(ent);
  }
  function num(v) {
    if (v === null || v === undefined || v === '') return 0;
    if (typeof v === 'number') return isFinite(v) ? v : 0;
    var s = String(v).trim();
    // Acepta "4.796,61" (formato boliviano) y "4796.61"
    if (/,\d{1,2}$/.test(s)) s = s.replace(/\./g, '').replace(',', '.');
    else s = s.replace(/,/g, '');
    var n = parseFloat(s);
    return isFinite(n) ? n : 0;
  }

  /* Fechas en formato ISO "AAAA-MM-DD" */
  function aFecha(iso) {
    if (!iso) return null;
    var p = String(iso).split('-');
    if (p.length !== 3) return null;
    return new Date(+p[0], +p[1] - 1, +p[2]);
  }
  function ultimoDiaMes(anio, mes) { return new Date(anio, mes, 0); } // mes 1-12
  function aniosCompletos(desdeIso, hasta) {
    var d = aFecha(desdeIso); if (!d || !hasta) return 0;
    var a = hasta.getFullYear() - d.getFullYear();
    if (hasta.getMonth() < d.getMonth() || (hasta.getMonth() === d.getMonth() && hasta.getDate() < d.getDate())) a--;
    return Math.max(0, a);
  }
  function pctAntiguedad(anios, cfg) {
    var p = 0;
    (cfg.escalaAntiguedad || []).forEach(function (t) { if (anios >= t.desde) p = t.pct; });
    return p;
  }

  /* Días a pagar en el mes según fecha de ingreso/retiro (mes comercial de 30 días) */
  function diasSugeridos(emp, anio, mes) {
    var ini = new Date(anio, mes - 1, 1), fin = ultimoDiaMes(anio, mes);
    var ing = aFecha(emp.fechaIngreso), ret = aFecha(emp.fechaRetiro);
    if (ing && ing > fin) return 0;
    if (ret && ret < ini) return 0;
    var desde = 1, hasta = 30;
    if (ing && ing >= ini) desde = ing.getDate();
    if (ret && ret <= fin) hasta = Math.min(30, ret.getDate());
    if (ret && ret <= fin && ret.getDate() === fin.getDate()) hasta = 30;
    return Math.max(0, hasta - desde + 1);
  }

  function ansMonto(totalGanado, cfg) {
    var t = 0;
    (cfg.ansTramos || []).forEach(function (tr) {
      if (totalGanado > tr.desde) t += r2((totalGanado - tr.desde) * tr.tasa / 100);
    });
    return r2(t);
  }

  /* RC-IVA dependientes (Ley 843 / D.S. 21531) */
  function rcIva(totalGanado, afp, ans, facturas, saldoAnterior, cfg) {
    var smn = cfg.smn, tasa = cfg.rcIva / 100;
    var neto = totalGanado - afp - ans;
    var minimo = smn * cfg.rcIvaMinNoImponibleSMN;
    var sujeto = Math.max(0, neto - minimo);
    var impuesto = sujeto * tasa;
    var creditoSMN = smn * cfg.rcIvaCreditoSMN * tasa;
    var creditoFacturas = num(facturas) * tasa;
    var saldo = impuesto - creditoSMN - creditoFacturas - num(saldoAnterior);
    var aPagar = saldo > 0 ? saldo : 0;
    var saldoFavor = sujeto > 0 && saldo < 0 ? -saldo : 0;
    /* Sin impuesto (no pasa el mínimo no imponible): el saldo a favor anterior y las facturas no se pierden,
       pasan al mes siguiente (el 13% de los SMN no se arrastra) */
    if (sujeto <= 0) saldoFavor = creditoFacturas + num(saldoAnterior);
    return {
      neto: r2(neto), minimo: r2(minimo), sujeto: r2(sujeto), impuesto: r2(impuesto),
      creditoSMN: r2(creditoSMN), creditoFacturas: r2(creditoFacturas),
      aPagar: sujeto > 0 ? r2(aPagar) : 0,
      saldoAnterior: r2(num(saldoAnterior)),
      saldoFavor: r2(saldoFavor)
    };
  }

  /* Cálculo completo de una fila de planilla.
     emp: datos del empleado; mov: novedades del mes; periodo: {anio, mes}; cfg */
  /* % de recargo de hora extra para el grupo del trabajador (si el grupo tiene uno propio); si no, el general */
  function claveGrupo(g) { return String(g || '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().trim(); }
  function recargoHEDe(cfg, grupo) {
    var m = cfg.recargoHEGrupos || {}, k = claveGrupo(grupo), hallado = null;
    if (k) Object.keys(m).forEach(function (n) { if (claveGrupo(n) === k && m[n] !== '' && m[n] !== null && m[n] !== undefined) hallado = num(m[n]); });
    return hallado === null ? num(cfg.recargoHoraExtra) : hallado;
  }

  /* grupo: el grupo del trabajador (Yango, Junkers…), para usar su % de hora extra si tiene uno propio */
  function calcularFila(emp, mov, periodo, cfg, grupo) {
    cfg = cfg || CONFIG_BASE;
    if (grupo === undefined) grupo = emp.grupo;
    var basico = num(emp.sueldoBasico);
    var dias = mov.dias === '' || mov.dias === undefined || mov.dias === null ? diasSugeridos(emp, periodo.anio, periodo.mes) : num(mov.dias);
    dias = Math.min(30, Math.max(0, dias));
    var salarioGanado = r2(basico / 30 * dias);

    var finMes = ultimoDiaMes(periodo.anio, periodo.mes);
    var anios = aniosCompletos(emp.fechaIngreso, finMes);
    var pct = pctAntiguedad(anios, cfg);
    var bonoAntig = cfg.smn * cfg.antiguedadBaseSMN * pct / 100;
    if (cfg.antiguedadProporcional) bonoAntig = bonoAntig / 30 * dias;
    if (mov.bonoAntiguedadManual !== undefined && mov.bonoAntiguedadManual !== '' && mov.bonoAntiguedadManual !== null) bonoAntig = num(mov.bonoAntiguedadManual);
    bonoAntig = r2(bonoAntig);

    var valorHora = basico / 30 / cfg.horasDia;
    var recHE = recargoHEDe(cfg, grupo);
    var valorHoraExtraExacto = valorHora * (1 + recHE / 100);
    var valorHoraExtra = cfg.redondearValorHora ? r2(valorHoraExtraExacto) : valorHoraExtraExacto;
    var horasExactas = horas(mov.horasExtra);           // 15:20 = 15,3333 h (los minutos se pagan)
    var montoHE = r2(horasExactas * valorHoraExtra);
    var horasExtra = Math.round(horasExactas * 100) / 100; // para totales y reportes

    /* Horas extra nocturnas: horas extra hechas entre las 20:00 y las 06:00 (el personal trabaja de día).
       Se pagan como hora extra MÁS el recargo nocturno: valor hora extra + (básico ÷ 30 ÷ 8 × 25 %). Acepta minutos: «3:30». */
    var recNoct = cfg.recargoNocturno === undefined || cfg.recargoNocturno === null || cfg.recargoNocturno === '' ? 25 : num(cfg.recargoNocturno);
    var hnExactas = horas(mov.horasNocturnas);
    var valorHoraNoct = valorHoraExtra + valorHora * recNoct / 100;
    var montoNoct = r2(hnExactas * valorHoraNoct);
    var horasNocturnas = Math.round(hnExactas * 100) / 100;

    var bonoProd = r2(num(mov.bonoProduccion));
    var dominicales = r2(num(mov.dominicales));
    var otrosBonos = r2(num(mov.otrosBonos));

    var totalGanado = r2(salarioGanado + bonoAntig + montoHE + montoNoct + bonoProd + dominicales + otrosBonos);
    var afp = r2(totalGanado * cfg.afpLaboral / 100);
    var ans = ansMonto(totalGanado, cfg);
    var rc = rcIva(totalGanado, afp, ans, mov.facturasF110, mov.saldoRcIvaAnterior, cfg);
    var anticipos = r2(num(mov.anticipos));
    var otrosDescuentos = r2(num(mov.otrosDescuentos));
    var totalDesc = r2(afp + ans + rc.aPagar + anticipos + otrosDescuentos);
    var liquido = r2(totalGanado - totalDesc);

    var caja = r2(totalGanado * cfg.cajaSalud / 100);
    var gestoraPat = r2(totalGanado * cfg.gestoraPatronal / 100);

    /* Planillas antiguas importadas (ej. hoja BDSueldos): se respetan al centavo los montos que realmente se pagaron */
    var fijos = mov.montosFijos;
    if (fijos) {
      var fj = function (k, actual) { return fijos[k] === undefined || fijos[k] === null || fijos[k] === '' ? actual : r2(num(fijos[k])); };
      montoHE = fj('montoHorasExtra', montoHE); bonoAntig = fj('bonoAntiguedad', bonoAntig); otrosBonos = fj('otrosBonos', otrosBonos);
      totalGanado = fj('totalGanado', totalGanado); afp = fj('afp', afp); ans = fj('ans', ans);
      rc.aPagar = fj('rcIva', rc.aPagar); otrosDescuentos = fj('otrosDescuentos', otrosDescuentos);
      totalDesc = fj('totalDescuentos', r2(afp + ans + rc.aPagar + anticipos + otrosDescuentos));
      liquido = fj('liquido', r2(totalGanado - totalDesc));
      caja = fj('cajaSalud', r2(totalGanado * cfg.cajaSalud / 100));
      gestoraPat = fj('gestoraPatronal', r2(totalGanado * cfg.gestoraPatronal / 100));
    }

    return {
      basico: r2(basico), dias: dias, horasDia: cfg.horasDia, salarioGanado: salarioGanado,
      anios: anios, pctAntiguedad: pct, bonoAntiguedad: bonoAntig,
      valorHora: r2(valorHora), valorHoraExtra: r2(valorHoraExtra), recargoHoraExtra: recHE, horasExtra: horasExtra, montoHorasExtra: montoHE,
      horasNocturnas: horasNocturnas, montoNocturno: montoNoct, recargoNocturno: recNoct, valorHoraNocturna: r2(valorHoraNoct),
      bonoProduccion: bonoProd, dominicales: dominicales, otrosBonos: otrosBonos,
      totalGanado: totalGanado, afp: afp, ans: ans, rcIva: rc.aPagar, rcIvaDetalle: rc,
      anticipos: anticipos, otrosDescuentos: otrosDescuentos, totalDescuentos: totalDesc, liquido: liquido,
      cajaSalud: caja, gestoraPatronal: gestoraPat,
      totalGestora: r2(afp + ans + gestoraPat),
      provIndemnizacion: r2(totalGanado * cfg.provIndemnizacion / 100),
      provAguinaldo: r2(totalGanado * cfg.provAguinaldo / 100)
    };
  }

  var CAMPOS_TOTALES = ['basico', 'salarioGanado', 'bonoAntiguedad', 'horasExtra', 'montoHorasExtra', 'horasNocturnas', 'montoNocturno', 'bonoProduccion',
    'dominicales', 'otrosBonos', 'totalGanado', 'afp', 'ans', 'rcIva', 'anticipos', 'otrosDescuentos', 'totalDescuentos', 'liquido',
    'cajaSalud', 'gestoraPatronal', 'totalGestora', 'provIndemnizacion', 'provAguinaldo'];

  function totalizar(resultados) {
    var t = {};
    CAMPOS_TOTALES.forEach(function (k) { t[k] = 0; });
    resultados.forEach(function (r) { CAMPOS_TOTALES.forEach(function (k) { t[k] += num(r[k]); }); });
    CAMPOS_TOTALES.forEach(function (k) { t[k] = r2(t[k]); });
    return t;
  }

  /* Aguinaldo: promedio de los últimos 3 totales ganados × tiempo trabajado en el año */
  function calcularAguinaldo(emp, anio, totalesUltimos3, fechaCorteIso) {
    var inicioAnio = new Date(anio, 0, 1);
    var ing = aFecha(emp.fechaIngreso);
    var desde = ing && ing > inicioAnio ? ing : inicioAnio;
    var corte = aFecha(fechaCorteIso) || new Date(anio, 11, 31);
    var ret = aFecha(emp.fechaRetiro);
    var hasta = ret && ret < corte ? ret : corte;
    var vals = totalesUltimos3.filter(function (v) { return num(v) > 0; }).map(num);
    var promedio = vals.length ? vals.reduce(function (a, b) { return a + b; }, 0) / vals.length : 0;
    if (hasta < desde) return { promedio: r2(promedio), meses: 0, dias: 0, diasTotales: 0, aguinaldo: 0, desde: desde, hasta: hasta };
    // meses y días comerciales trabajados
    var m = (hasta.getFullYear() - desde.getFullYear()) * 12 + (hasta.getMonth() - desde.getMonth());
    var d = Math.min(30, hasta.getDate()) - desde.getDate() + 1;
    if (d >= 30) { m += 1; d -= 30; }
    if (d < 0) { m -= 1; d += 30; }
    if (m >= 12) { m = 12; d = 0; }
    var diasTotales = m * 30 + d;
    var aguinaldo = promedio / 12 * m + promedio / 360 * d;
    var cumpleMinimo = diasTotales >= 90; // se paga si trabajó al menos 3 meses
    return {
      promedio: r2(promedio), meses: m, dias: d, diasTotales: diasTotales,
      aguinaldo: cumpleMinimo ? r2(aguinaldo) : 0, cumpleMinimo: cumpleMinimo, desde: desde, hasta: hasta
    };
  }

  /* Tiempo de servicio comercial (meses de 30 días), contando el día de ingreso y el de retiro.
     Ej.: 04/06/2024 → 31/10/2024 = 0 años, 4 meses, 28 días (como el finiquito del Ministerio). */
  function tiempoServicio(desdeIso, hastaIso) {
    var a = aFecha(desdeIso), b = aFecha(hastaIso);
    if (!a || !b || b < a) return { anios: 0, meses: 0, dias: 0, diasTotales: 0 };
    var m = (b.getFullYear() - a.getFullYear()) * 12 + (b.getMonth() - a.getMonth());
    var finMes = b.getDate() === ultimoDiaMes(b.getFullYear(), b.getMonth() + 1).getDate();
    var d = finMes && a.getDate() === 1 ? 30 : b.getDate() - a.getDate() + 1;
    if (d >= 30) { m += Math.floor(d / 30); d = d % 30; }
    if (d < 0) { m -= 1; d += 30; }
    var anios = Math.floor(m / 12), meses = m % 12;
    return { anios: anios, meses: meses, dias: d, diasTotales: anios * 360 + meses * 30 + d };
  }

  /* Días de vacación por año según antigüedad (LGT art. 44): 1 a 5 años 15, 5 a 10 años 20, 10 o más 30 */
  function diasVacacionAnual(anios) { return anios >= 10 ? 30 : anios >= 5 ? 20 : 15; }

  /* Finiquito (formulario del Ministerio de Trabajo). Toda cifra vacía o null se calcula sola.
     x: { motivo: VOLUNTARIO|FORZOSO|ART16|PLAZO, fechaIngreso, fechaRetiro, tiempo:{anios,meses,dias},
          sueldos:[3], otros:[3], aguinaldoPagado, agMeses, agDias, vacDiasAnt, vacDiasProp, prima,
          otrosPagos:[{concepto,monto,aportes}], deducciones:[{concepto,monto}], afpPct } */
  function finiquito(x) {
    var vac = function (v) { return v === '' || v === null || v === undefined; };
    var auto = tiempoServicio(x.fechaIngreso, x.fechaRetiro);
    var t = { anios: vac(x.tiempo && x.tiempo.anios) ? auto.anios : num(x.tiempo.anios), meses: vac(x.tiempo && x.tiempo.meses) ? auto.meses : num(x.tiempo.meses), dias: vac(x.tiempo && x.tiempo.dias) ? auto.dias : num(x.tiempo.dias) };
    t.diasTotales = t.anios * 360 + t.meses * 30 + t.dias;
    var sueldos = [0, 1, 2].map(function (i) { return num((x.sueldos || [])[i]); });
    var otros = [0, 1, 2].map(function (i) { return num((x.otros || [])[i]); });
    var totMes = sueldos.map(function (v, i) { return r2(v + otros[i]); });
    var total3 = r2(totMes[0] + totMes[1] + totMes[2]);
    var conDato = totMes.filter(function (v) { return v > 0; }).length || 1;
    var promedio = r2(total3 / conDato);
    var cumple90 = t.diasTotales >= 90;
    var motivo = x.motivo || 'VOLUNTARIO';
    var desahucio = motivo === 'FORZOSO' ? r2(promedio * 3) : 0;
    var conIndem = cumple90 && motivo !== 'ART16';
    var indAnios = conIndem ? r2(promedio * t.anios) : 0, indMeses = conIndem ? r2(promedio / 12 * t.meses) : 0, indDias = conIndem ? r2(promedio / 360 * t.dias) : 0;
    var indemnizacion = r2(indAnios + indMeses + indDias);
    /* Aguinaldo: del 1 de enero (o del ingreso) a la fecha de retiro */
    var ret = aFecha(x.fechaRetiro), ini = ret ? ret.getFullYear() + '-01-01' : '';
    var desdeAg = x.fechaIngreso && ini && x.fechaIngreso > ini ? x.fechaIngreso : ini;
    var tAg = tiempoServicio(desdeAg, x.fechaRetiro);
    var agM = vac(x.agMeses) ? Math.min(12, tAg.anios * 12 + tAg.meses) : num(x.agMeses), agD = vac(x.agMeses) && vac(x.agDias) ? (tAg.anios ? 0 : tAg.dias) : num(x.agDias);
    var aguinaldo = cumple90 && !x.aguinaldoPagado ? r2(promedio / 12 * agM + promedio / 360 * agD) : 0;
    /* Vacación: días de gestiones anteriores pendientes + duodécimas de la gestión actual */
    var diasAnual = diasVacacionAnual(t.anios);
    var propAuto = r2(diasAnual / 360 * (t.meses * 30 + t.dias));
    var vacProp = vac(x.vacDiasProp) ? propAuto : num(x.vacDiasProp), vacAnt = num(x.vacDiasAnt);
    var diario = promedio / 30;
    var vacPropMonto = r2(diario * vacProp), vacAntMonto = r2(diario * vacAnt);
    var prima = r2(num(x.prima));
    var otrosPagos = (x.otrosPagos || []).filter(function (o) { return num(o.monto) > 0; }).map(function (o) { return { concepto: o.concepto || 'Otros', monto: r2(num(o.monto)), aportes: !!o.aportes }; });
    var conAportes = otrosPagos.filter(function (o) { return o.aportes; }).reduce(function (s, o) { return s + o.monto; }, 0);
    var afpPct = x.afpPct === undefined ? 12.71 : num(x.afpPct);
    var deducciones = [];
    if (conAportes > 0) deducciones.push({ concepto: 'Aportes laborales Gestora (' + String(afpPct).replace('.', ',') + ' %)', monto: r2(conAportes * afpPct / 100), auto: true });
    (x.deducciones || []).forEach(function (d) { if (num(d.monto) > 0) deducciones.push({ concepto: d.concepto || 'Otro descuento', monto: r2(num(d.monto)) }); });
    var totalOtros = r2(otrosPagos.reduce(function (s, o) { return s + o.monto; }, 0));
    var totalBeneficios = r2(desahucio + indemnizacion + aguinaldo + vacPropMonto + vacAntMonto + prima + totalOtros);
    var totalDeducciones = r2(deducciones.reduce(function (s, d) { return s + d.monto; }, 0));
    var limite = ret ? new Date(ret.getFullYear(), ret.getMonth(), ret.getDate() + 15) : null;
    return {
      tiempo: t, tiempoAuto: auto, sueldos: sueldos, otros: otros, totMes: totMes, total3: total3, promedio: promedio, mesesPromedio: conDato,
      cumple90: cumple90, motivo: motivo, desahucio: desahucio, indAnios: indAnios, indMeses: indMeses, indDias: indDias, indemnizacion: indemnizacion,
      agMeses: agM, agDias: agD, aguinaldo: aguinaldo, aguinaldoPagado: !!x.aguinaldoPagado, diasAnualVac: diasAnual, vacPropAuto: propAuto, vacProp: vacProp, vacAnt: vacAnt,
      vacPropMonto: vacPropMonto, vacAntMonto: vacAntMonto, vacaciones: r2(vacPropMonto + vacAntMonto), prima: prima, otrosPagos: otrosPagos, totalOtros: totalOtros,
      deducciones: deducciones, totalBeneficios: totalBeneficios, totalDeducciones: totalDeducciones, liquido: r2(totalBeneficios - totalDeducciones),
      fechaLimite: limite ? limite.getFullYear() + '-' + String(limite.getMonth() + 1).padStart(2, '0') + '-' + String(limite.getDate()).padStart(2, '0') : ''
    };
  }

  /* Número a letras (para boletas y certificados) */
  function numeroALetras(n) {
    n = r2(n);
    var ent = Math.floor(n), cent = Math.round((n - ent) * 100);
    var U = ['', 'UNO', 'DOS', 'TRES', 'CUATRO', 'CINCO', 'SEIS', 'SIETE', 'OCHO', 'NUEVE', 'DIEZ', 'ONCE', 'DOCE', 'TRECE',
      'CATORCE', 'QUINCE', 'DIECISÉIS', 'DIECISIETE', 'DIECIOCHO', 'DIECINUEVE', 'VEINTE', 'VEINTIUNO', 'VEINTIDÓS', 'VEINTITRÉS',
      'VEINTICUATRO', 'VEINTICINCO', 'VEINTISÉIS', 'VEINTISIETE', 'VEINTIOCHO', 'VEINTINUEVE'];
    var D = ['', '', '', 'TREINTA', 'CUARENTA', 'CINCUENTA', 'SESENTA', 'SETENTA', 'OCHENTA', 'NOVENTA'];
    var C = ['', 'CIENTO', 'DOSCIENTOS', 'TRESCIENTOS', 'CUATROCIENTOS', 'QUINIENTOS', 'SEISCIENTOS', 'SETECIENTOS', 'OCHOCIENTOS', 'NOVECIENTOS'];
    function menorMil(x) {
      if (x === 0) return '';
      if (x === 100) return 'CIEN';
      var c = Math.floor(x / 100), r = x % 100, s = C[c];
      if (r) {
        var t = r < 30 ? U[r] : D[Math.floor(r / 10)] + (r % 10 ? ' Y ' + U[r % 10] : '');
        s = (s ? s + ' ' : '') + t;
      }
      return s;
    }
    function conv(x) {
      if (x === 0) return 'CERO';
      var mill = Math.floor(x / 1000000), miles = Math.floor((x % 1000000) / 1000), resto = x % 1000, s = [];
      if (mill) s.push(mill === 1 ? 'UN MILLÓN' : conv(mill) + ' MILLONES');
      if (miles) s.push(miles === 1 ? 'MIL' : menorMil(miles).replace(/UNO$/, 'UN') + ' MIL');
      if (resto) s.push(menorMil(resto));
      return s.join(' ');
    }
    return conv(ent) + ' ' + (cent < 10 ? '0' : '') + cent + '/100 BOLIVIANOS';
  }

  var api = {
    MESES: MESES, CONFIG_BASE: CONFIG_BASE, r2: r2, num: num, horas: horas, textoHoras: textoHoras, aFecha: aFecha,
    diasSugeridos: diasSugeridos, aniosCompletos: aniosCompletos, pctAntiguedad: pctAntiguedad,
    ansMonto: ansMonto, rcIva: rcIva, calcularFila: calcularFila, recargoHEDe: recargoHEDe, claveGrupo: claveGrupo, totalizar: totalizar,
    calcularAguinaldo: calcularAguinaldo, tiempoServicio: tiempoServicio, diasVacacionAnual: diasVacacionAnual, finiquito: finiquito, numeroALetras: numeroALetras, ultimoDiaMes: ultimoDiaMes
  };
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  global.Calc = api;
})(typeof window !== 'undefined' ? window : globalThis);
