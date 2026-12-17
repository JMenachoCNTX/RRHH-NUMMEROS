/* NUMMEROS RRHH — almacenamiento de datos
   Los datos viven en la nube (Firebase, ver js/nube.js) y todas las personas autorizadas ven lo mismo.
   En este navegador solo quedan las preferencias (tema, menú, empresa elegida).
   Los datos antiguos que estaban guardados solo en el navegador (clave CLAVE) se pueden subir a la nube
   una vez; no se borran de la computadora, quedan como respaldo. */
(function (global) {
  'use strict';
  var CLAVE = 'nummeros-rrhh-v1';            // datos antiguos (antes de la nube)
  var CLAVE_PREF = 'nummeros-rrhh-pref';      // preferencias de este navegador
  var CLAVE_SUBIDO = 'nummeros-rrhh-v1-subido'; // fecha en que se subieron (o descartaron) los datos antiguos

  /* Catálogo de bancos (códigos ACH) */
  var BANCOS = [
    { abrev: 'BNB', nombre: 'Banco Nacional de Bolivia', ach: '1001' },
    { abrev: 'BMSC', nombre: 'Banco Mercantil Santa Cruz', ach: '1003' },
    { abrev: 'BCP', nombre: 'Banco de Crédito de Bolivia', ach: '1005' },
    { abrev: 'BDB', nombre: 'Banco Do Brasil', ach: '1008' },
    { abrev: 'BISA', nombre: 'Banco Bisa', ach: '1009' },
    { abrev: 'UNION', nombre: 'Banco Unión', ach: '1014' },
    { abrev: 'ECONOMICO', nombre: 'Banco Económico', ach: '1016' },
    { abrev: 'SOL', nombre: 'Banco Solidario (BancoSol)', ach: '1017' },
    { abrev: 'GANADERO', nombre: 'Banco Ganadero', ach: '1018' },
    { abrev: 'FIE', nombre: 'Banco FIE', ach: '1033' },
    { abrev: 'FORTALEZA', nombre: 'Banco Fortaleza', ach: '1034' },
    { abrev: 'PRODEM', nombre: 'Banco PRODEM', ach: '1036' },
    { abrev: 'ECOFUTURO', nombre: 'Banco PyME Ecofuturo', ach: '5006' },
    { abrev: 'COMUNIDAD', nombre: 'Banco PyME de la Comunidad', ach: '74003' },
    { abrev: 'JESUS NAZARENO', nombre: 'Cooperativa Jesús Nazareno', ach: '3001' },
    { abrev: 'FATIMA', nombre: 'Cooperativa Fátima', ach: '3003' },
    { abrev: 'LA MERCED', nombre: 'Cooperativa La Merced', ach: '3004' },
    { abrev: 'E-FECTIVO', nombre: 'Pago Móvil E-fectivo', ach: '53001' },
    { abrev: 'TIGO MONEY', nombre: 'Tigo Money', ach: '5300' }
  ];
  /* Alias que aparecen en las planillas viejas */
  var ALIAS_BANCO = { 'ECONÓMICO': 'ECONOMICO', 'UNIÓN': 'UNION', 'BANCO SOL': 'SOL', 'BANCOSOL': 'SOL', 'MERCANTIL': 'BMSC', 'BANCO UNION': 'UNION', 'BANCO GANADERO': 'GANADERO', 'BANCO ECONOMICO': 'ECONOMICO' };

  function bancoPorAbrev(ab) {
    var a = U.mayus(U.sinAcentos(String(ab || '').trim()));
    a = ALIAS_BANCO[a] || a;
    for (var i = 0; i < BANCOS.length; i++) if (U.sinAcentos(BANCOS[i].abrev) === a) return BANCOS[i];
    return null;
  }

  function estadoVacio() {
    return {
      version: 1,
      config: JSON.parse(JSON.stringify(Calc.CONFIG_BASE)),
      empresas: [],
      empleados: [],
      planillas: [],
      aguinaldos: [], // aguinaldos cerrados (versión 40): foto del cálculo que ya no cambia
      empresaActiva: null,
      tema: 'auto'
    };
  }

  var estado = estadoVacio();

  /* La empresa ya no paga sueldos por el BMSC: se borran sus datos guardados para evitar cruces */
  function limpiarBancoMercantil() {
    estado.empresas.forEach(function (e) {
      delete e.bmsc; delete e.bancoPagos;
      /* MILTHAGOR S.R.L. opera como MTG Delivery: se le asigna su logo si no tiene uno */
      if (/MILTHAGOR/i.test(e.razonSocial || '') && !e.logo) {
        e.logo = 'assets/empresas/mtg-delivery-negro.svg'; e.logoOscuro = 'assets/empresas/mtg-delivery-blanco.svg';
      }
    });
  }

  /* v3: horas extra calculadas como el cliente (recargo 50 %, valor hora sin redondear).
     Se aplica una vez en cada navegador; la v2 quedó mal marcada en algunos navegadores. */
  function migrarConfig() {
    var c = estado.config;
    if ((c.versionConfig || 1) < 3) {
      c.recargoHoraExtra = 50; c.redondearValorHora = false; c.versionConfig = 3;
      estado.planillas.forEach(function (p) {
        if (p.configUsada && (p.configUsada.versionConfig || 1) < 2) { p.configUsada.redondearValorHora = true; p.configUsada.versionConfig = 2; }
      });
      guardar();
    }
  }

  /* Completa un estado leído (de la nube, de una copia o del navegador antiguo) con los valores nuevos */
  function normalizar(d) {
    var e = Object.assign(estadoVacio(), d);
    var versionGuardada = (d.config && d.config.versionConfig) || 1; // la versión real de lo guardado, antes de completar con valores nuevos
    e.config = Object.assign(JSON.parse(JSON.stringify(Calc.CONFIG_BASE)), d.config || {});
    e.config.versionConfig = versionGuardada;
    return e;
  }

  /* Preferencias de este navegador (no se suben a la nube) */
  function leerPref() { try { return JSON.parse(localStorage.getItem(CLAVE_PREF) || '{}') || {}; } catch (e) { return {}; } }
  function guardarPref() {
    try { localStorage.setItem(CLAVE_PREF, JSON.stringify({ tema: estado.tema, menuMini: !!estado.menuMini, menuFijo: !!estado.menuFijo, empresaActiva: estado.empresaActiva })); } catch (e) { }
  }
  function cargarPreferencias() {
    var p = leerPref(), viejo = leerLocalAntiguo();
    /* La primera vez se toman las preferencias de los datos antiguos */
    if (!localStorage.getItem(CLAVE_PREF) && viejo) p = { tema: viejo.tema, menuMini: viejo.menuMini, empresaActiva: viejo.empresaActiva };
    if (p.tema) estado.tema = p.tema;
    estado.menuMini = !!p.menuMini; estado.menuFijo = !!p.menuFijo;
    estado.empresaActiva = p.empresaActiva || null;
  }

  /* Arma el estado con lo que llegó de la nube */
  function desdeNube(nube) {
    var aj = (nube.ajustes || [])[0] || {};
    var pref = { tema: estado.tema, menuMini: estado.menuMini, menuFijo: estado.menuFijo, empresaActiva: estado.empresaActiva };
    estado = normalizar({ config: aj.config, empresas: nube.empresas || [], empleados: nube.empleados || [], planillas: nube.planillas || [], aguinaldos: nube.aguinaldos || [] });
    Object.assign(estado, pref);
    if (!D.empresa(estado.empresaActiva)) estado.empresaActiva = estado.empresas[0] ? estado.empresas[0].id : null;
    limpiarBancoMercantil();
    migrarConfig();
    guardar();
    return estado;
  }

  /* Llegó un cambio hecho por otra persona (o en otra pestaña) */
  function cambioRemoto(col, lista) {
    if (col === 'ajustes') {
      var aj = lista[0] || {}, vg = (aj.config && aj.config.versionConfig) || 1;
      estado.config = Object.assign(JSON.parse(JSON.stringify(Calc.CONFIG_BASE)), aj.config || {});
      estado.config.versionConfig = vg;
    } else estado[col] = lista;
    if (col === 'empresas' && !D.empresa(estado.empresaActiva)) estado.empresaActiva = estado.empresas[0] ? estado.empresas[0].id : null;
  }

  /* ---------- Datos antiguos guardados solo en este navegador ---------- */
  function leerLocalAntiguo() {
    try { var t = localStorage.getItem(CLAVE); return t ? JSON.parse(t) : null; } catch (e) { return null; }
  }
  function resumenLocalAntiguo() {
    var d = leerLocalAntiguo();
    if (!d) return null;
    var r = { empresas: (d.empresas || []).length, empleados: (d.empleados || []).length, planillas: (d.planillas || []).length, actualizado: d.actualizado || null, subido: localStorage.getItem(CLAVE_SUBIDO) };
    return (r.empresas || r.empleados || r.planillas) ? r : null;
  }
  function marcarLocalSubido() { try { localStorage.setItem(CLAVE_SUBIDO, new Date().toISOString()); } catch (e) { } }
  /* Sube a la nube los datos antiguos de este navegador, reemplazando lo que haya en la nube */
  function subirLocalAntiguo() {
    var d = leerLocalAntiguo();
    if (!d) throw new Error('No hay datos guardados en esta computadora.');
    var pref = { tema: estado.tema, menuMini: estado.menuMini, menuFijo: estado.menuFijo, empresaActiva: estado.empresaActiva || d.empresaActiva };
    estado = normalizar(d);
    Object.assign(estado, pref);
    limpiarBancoMercantil();
    migrarConfig();
    marcarLocalSubido();
    return guardar();
  }

  function guardar() {
    estado.actualizado = new Date().toISOString();
    guardarPref();
    return N.guardar(estado);
  }

  var D = {
    BANCOS: BANCOS,
    bancoPorAbrev: bancoPorAbrev,
    get: function () { return estado; },
    cargarPreferencias: cargarPreferencias,
    desdeNube: desdeNube,
    cambioRemoto: cambioRemoto,
    resumenLocalAntiguo: resumenLocalAntiguo,
    subirLocalAntiguo: subirLocalAntiguo,
    marcarLocalSubido: marcarLocalSubido,
    guardar: guardar,

    /* ---------- Empresas ---------- */
    empresas: function () { return estado.empresas; },
    empresa: function (id) { return estado.empresas.find(function (e) { return e.id === id; }) || null; },
    empresaActiva: function () { return D.empresa(estado.empresaActiva) || estado.empresas[0] || null; },
    activarEmpresa: function (id) { estado.empresaActiva = id; guardar(); },
    guardarEmpresa: function (emp) {
      if (!emp.id) { emp.id = U.id(); estado.empresas.push(emp); }
      else {
        var i = estado.empresas.findIndex(function (e) { return e.id === emp.id; });
        if (i >= 0) estado.empresas[i] = emp; else estado.empresas.push(emp);
      }
      if (!estado.empresaActiva) estado.empresaActiva = emp.id;
      guardar(); return emp;
    },
    eliminarEmpresa: function (id) {
      estado.empresas = estado.empresas.filter(function (e) { return e.id !== id; });
      estado.empleados = estado.empleados.filter(function (e) { return e.empresaId !== id; });
      estado.planillas = estado.planillas.filter(function (p) { return p.empresaId !== id; });
      estado.aguinaldos = (estado.aguinaldos || []).filter(function (p) { return p.empresaId !== id; });
      if (estado.empresaActiva === id) estado.empresaActiva = estado.empresas[0] ? estado.empresas[0].id : null;
      guardar();
    },

    /* ---------- Personal ---------- */
    empleados: function (empresaId) {
      empresaId = empresaId || (D.empresaActiva() || {}).id;
      return estado.empleados.filter(function (e) { return e.empresaId === empresaId; })
        .sort(function (a, b) { return U.nombreCompleto(a).localeCompare(U.nombreCompleto(b), 'es'); });
    },
    empleado: function (id) { return estado.empleados.find(function (e) { return e.id === id; }) || null; },
    empleadoPorCi: function (ci, empresaId) {
      ci = String(ci || '').trim();
      return estado.empleados.find(function (e) { return e.empresaId === empresaId && String(e.ci).trim() === ci; }) || null;
    },
    guardarEmpleado: function (e) {
      if (!e.id) { e.id = U.id(); e.creado = new Date().toISOString(); estado.empleados.push(e); }
      else {
        var i = estado.empleados.findIndex(function (x) { return x.id === e.id; });
        if (i >= 0) estado.empleados[i] = e; else estado.empleados.push(e);
      }
      guardar(); return e;
    },
    eliminarEmpleado: function (id) {
      estado.empleados = estado.empleados.filter(function (e) { return e.id !== id; });
      guardar();
    },

    /* ---------- Aguinaldos cerrados (versión 40) ---------- */
    aguinaldosCerrados: function (empresaId, anio) {
      return (estado.aguinaldos || []).filter(function (x) { return x.empresaId === empresaId && (!anio || x.anio === anio); })
        .sort(function (a, b) { return String(a.cerradoEn).localeCompare(String(b.cerradoEn)); });
    },
    aguinaldoCerrado: function (id) { return (estado.aguinaldos || []).find(function (x) { return x.id === id; }) || null; },
    guardarAguinaldo: function (x) {
      estado.aguinaldos = estado.aguinaldos || [];
      if (!x.id) x.id = U.id();
      var i = estado.aguinaldos.findIndex(function (y) { return y.id === x.id; });
      if (i >= 0) estado.aguinaldos[i] = x; else estado.aguinaldos.push(x);
      guardar(); return x;
    },
    eliminarAguinaldo: function (id) {
      estado.aguinaldos = (estado.aguinaldos || []).filter(function (x) { return x.id !== id; });
      guardar();
    },

    /* ---------- Planillas ---------- */
    planillas: function (empresaId) {
      empresaId = empresaId || (D.empresaActiva() || {}).id;
      return estado.planillas.filter(function (p) { return p.empresaId === empresaId; })
        .sort(function (a, b) { return (b.anio * 100 + b.mes) - (a.anio * 100 + a.mes); });
    },
    planilla: function (id) { return estado.planillas.find(function (p) { return p.id === id; }) || null; },
    planillaDe: function (empresaId, anio, mes) {
      return estado.planillas.find(function (p) { return p.empresaId === empresaId && p.anio === anio && p.mes === mes; }) || null;
    },
    /* Ordena las filas de la planilla (también define el orden de bancos, boletas y entidades) */
    ordenarPlanilla: function (p, orden, comparar) {
      var cerrada = p.estado === 'cerrada';
      var empDe = function (f) { return (cerrada ? f.empleado : D.empleado(f.empleadoId)) || f.empleado || D.empleado(f.empleadoId) || {}; };
      p.orden = orden;
      p.filas.sort(function (a, b) { return comparar(empDe(a), empDe(b)); });
      D.guardarPlanilla(p);
    },
    guardarPlanilla: function (p) {
      if (!p.id) { p.id = U.id(); estado.planillas.push(p); }
      else {
        var i = estado.planillas.findIndex(function (x) { return x.id === p.id; });
        if (i >= 0) estado.planillas[i] = p; else estado.planillas.push(p);
      }
      guardar(); return p;
    },
    eliminarPlanilla: function (id) {
      estado.planillas = estado.planillas.filter(function (p) { return p.id !== id; });
      guardar();
    },

    /* Calcula todas las filas de una planilla (con la configuración guardada en la planilla si está cerrada) */
    calcularPlanilla: function (p, profundidad) {
      var cfg = p.estado === 'cerrada' && p.configUsada ? p.configUsada : estado.config;
      /* Saldo a favor de RC-IVA del mes anterior: en borrador pasa solo desde la planilla del mes anterior
         (si no se escribió a mano). Al cerrar se guarda en la fila, así la planilla cerrada ya no cambia. */
      var saldosPrev = null, borrador = p.estado !== 'cerrada';
      var saldoPrevDe = function (empleadoId) {
        if (saldosPrev === null) {
          saldosPrev = {};
          var a = p.mes === 1 ? p.anio - 1 : p.anio, m = p.mes === 1 ? 12 : p.mes - 1;
          var prev = (profundidad || 0) < 24 ? D.planillaDe(p.empresaId, a, m) : null;
          if (prev) D.calcularPlanilla(prev, (profundidad || 0) + 1).filas.forEach(function (k) { saldosPrev[k.fila.empleadoId] = k.r.rcIvaDetalle.saldoFavor || 0; });
        }
        return saldosPrev[empleadoId] || 0;
      };
      var filas = p.filas.map(function (f, idx) {
        var emp = f.estado === 'cerrada' || p.estado === 'cerrada' ? (f.empleado || D.empleado(f.empleadoId)) : (D.empleado(f.empleadoId) || f.empleado);
        if (!emp) return null;
        /* Grupo (ej. Yango, Junkers): separa subtotales en reportes y define el % de hora extra si el grupo tiene uno propio
           (Configuración). Planilla cerrada: el grupo que tenía al cerrar; si no lo guardó (las antiguas), el grupo actual. */
        var grupo = p.estado === 'cerrada' && f.grupo !== undefined ? f.grupo : ((D.empleado(f.empleadoId) || emp).grupo || '');
        var mov = f, saldoAuto = false;
        if (borrador && (f.saldoRcIvaAnterior === undefined || f.saldoRcIvaAnterior === null || f.saldoRcIvaAnterior === '')) {
          var sp = saldoPrevDe(f.empleadoId);
          if (sp) { mov = Object.assign({}, f, { saldoRcIvaAnterior: sp }); saldoAuto = true; }
        }
        var r = Calc.calcularFila(emp, mov, { anio: p.anio, mes: p.mes }, cfg, grupo);
        return { fila: f, emp: emp, r: r, idx: idx, grupo: String(grupo || '').trim(), saldoAuto: saldoAuto };
      }).filter(Boolean);
      return { filas: filas, totales: Calc.totalizar(filas.map(function (x) { return x.r; })), cfg: cfg };
    },

    /* Total ganado de un empleado en un mes (desde planillas guardadas) */
    /* Nombres de grupo ya usados en la empresa (para sugerirlos al escribir) */
    grupos: function (empresaId) {
      var vistos = {};
      D.empleados(empresaId).forEach(function (k) { var g = String(k.grupo || '').trim(); if (g) vistos[g.toLowerCase()] = vistos[g.toLowerCase()] || g; });
      return Object.keys(vistos).map(function (k) { return vistos[k]; }).sort(function (a, b) { return a.localeCompare(b, 'es'); });
    },
    /* Separa una planilla calculada por grupo: [{grupo, filas, totales}]. Vacío si nadie tiene grupo. */
    porGrupo: function (calc) {
      var m = {}, nombres = [];
      calc.filas.forEach(function (x) { var g = x.grupo || 'Sin grupo'; if (!m[g]) { m[g] = []; nombres.push(g); } m[g].push(x); });
      if (!nombres.length || (nombres.length === 1 && nombres[0] === 'Sin grupo')) return [];
      return nombres.sort(function (a, b) { return a === 'Sin grupo' ? 1 : b === 'Sin grupo' ? -1 : a.localeCompare(b, 'es'); })
        .map(function (g) { return { grupo: g, filas: m[g], totales: Calc.totalizar(m[g].map(function (x) { return x.r; })) }; });
    },
    /* Provisión de aguinaldo (8,33 % del total ganado de cada planilla) frente al aguinaldo que corresponde.
       Todas las personas que trabajaron en la gestión: activas (aguinaldo de diciembre) y retiradas (aguinaldo por
       duodécimas que se pagó en el finiquito). Devuelve {personas:[...], meses:[{mes, hay, personas, ganado, prov, provRet}]}. */
    provisionAguinaldos: function (empresaId, anio) {
      var r2 = Calc.r2, inicio = new Date(anio, 0, 1), fin = new Date(anio, 11, 31);
      var gente = {}, orden = [];
      var meses = [];
      var tomar = function (id, emp) { if (!gente[id]) { gente[id] = { id: id, emp: D.empleado(id) || emp, ganado: {}, prov: {} }; orden.push(id); } return gente[id]; };
      for (var m = 1; m <= 12; m++) {
        var p = D.planillaDe(empresaId, anio, m), info = { mes: m, hay: !!p, estado: p ? p.estado : '', personas: 0, ganado: 0, prov: 0, provRet: 0 };
        if (p) D.calcularPlanilla(p).filas.forEach(function (x) {
          var g = tomar(x.fila.empleadoId, x.emp);
          g.ganado[m] = r2((g.ganado[m] || 0) + x.r.totalGanado); g.prov[m] = r2((g.prov[m] || 0) + x.r.provAguinaldo);
          if (!g.grupo) g.grupo = x.grupo;
          info.personas++; info.ganado = r2(info.ganado + x.r.totalGanado); info.prov = r2(info.prov + x.r.provAguinaldo);
        });
        meses.push(info);
      }
      /* Personal que trabajó en el año pero no figura en ninguna planilla (ej. ingresó en diciembre) */
      D.empleados(empresaId).forEach(function (k) {
        var ing = Calc.aFecha(k.fechaIngreso), ret = Calc.aFecha(k.fechaRetiro);
        if (!ing || ing > fin || (ret && ret < inicio)) return;
        if ((k.estado || 'ACTIVO') === 'RETIRADO' && !ret) return;
        tomar(k.id, k);
      });
      var diasEntre = function (a, b) { return Math.round((Date.UTC(b.getFullYear(), b.getMonth(), b.getDate()) - Date.UTC(a.getFullYear(), a.getMonth(), a.getDate())) / 86400000) + 1; };
      var personas = orden.map(function (id) {
        var g = gente[id], k = g.emp || {};
        var ret = Calc.aFecha(k.fechaRetiro), ing = Calc.aFecha(k.fechaIngreso);
        var retirado = (k.estado || 'ACTIVO') === 'RETIRADO' || !!(ret && ret <= fin);
        /* Meses del promedio: sep–oct–nov para activos; para retirados, los 3 meses anteriores al retiro
           (si se retiró el último día del mes, ese mes cuenta: retiro 31/08 → jun, jul, ago) */
        var mesesBase = [];
        if (retirado && ret) {
          var ultimo = ret.getDate() >= Calc.ultimoDiaMes(ret.getFullYear(), ret.getMonth() + 1).getDate() || ret.getDate() >= 30;
          var base = new Date(ret.getFullYear(), ret.getMonth() + (ultimo ? 0 : -1), 1);
          for (var i = 2; i >= 0; i--) { var d = new Date(base.getFullYear(), base.getMonth() - i, 1); mesesBase.push({ anio: d.getFullYear(), mes: d.getMonth() + 1 }); }
        } else mesesBase = [9, 10, 11].map(function (mm) { return { anio: anio, mes: mm }; });
        var montos = mesesBase.map(function (q) { return q.anio === anio && g.ganado[q.mes] !== undefined ? g.ganado[q.mes] : D.totalGanadoMes(id, q.anio, q.mes); });
        var estimado = !montos.some(function (v) { return v > 0; });
        if (estimado) montos = [0, 0, Calc.num(k.sueldoBasico)];
        var a = Calc.calcularAguinaldo(k, anio, montos, anio + '-12-31');
        /* Mínimo de 3 meses de servicio continuo en la empresa (puede venir del año anterior) */
        var hasta = ret && ret < fin ? ret : fin;
        var servicio = ing ? diasEntre(ing, hasta) : 0;
        var aguinaldo = a.aguinaldo;
        if (!aguinaldo && servicio >= 90 && a.diasTotales > 0) aguinaldo = r2(a.promedio / 12 * a.meses + a.promedio / 360 * a.dias);
        var provTotal = r2(Object.keys(g.prov).reduce(function (s, mm) { return s + g.prov[mm]; }, 0));
        if (retirado) meses.forEach(function (info) { if (g.prov[info.mes]) info.provRet = r2(info.provRet + g.prov[info.mes]); });
        return {
          id: id, emp: k, grupo: g.grupo || k.grupo || '', retirado: retirado, sinFechaRetiro: retirado && !ret,
          ganado: g.ganado, prov: g.prov, provTotal: provTotal, mesesProv: Object.keys(g.prov).length,
          mesesBase: mesesBase, montosBase: montos, estimado: estimado, a: a, aguinaldo: aguinaldo, servicio: servicio,
          diferencia: r2(provTotal - aguinaldo)
        };
      });
      personas.sort(function (x, y) { return (x.retirado - y.retirado) || U.nombreCompleto(x.emp).localeCompare(U.nombreCompleto(y.emp), 'es'); });
      return { anio: anio, personas: personas, meses: meses };
    },
    totalGanadoMes: function (empleadoId, anio, mes) {
      var emp = D.empleado(empleadoId); if (!emp) return 0;
      var p = D.planillaDe(emp.empresaId, anio, mes); if (!p) return 0;
      var c = D.calcularPlanilla(p);
      var x = c.filas.find(function (k) { return k.fila.empleadoId === empleadoId; });
      return x ? x.r.totalGanado : 0;
    },

    /* ---------- Configuración ---------- */
    config: function () { return estado.config; },
    guardarConfig: function (c) { estado.config = c; guardar(); },
    restaurarConfig: function () { estado.config = JSON.parse(JSON.stringify(Calc.CONFIG_BASE)); guardar(); },

    /* ---------- Copias de seguridad ---------- */
    exportarRespaldo: function () {
      return JSON.stringify({ sistema: 'NUMMEROS RRHH', fecha: new Date().toISOString(), datos: estado }, null, 1);
    },
    importarRespaldo: function (txt) {
      var d = JSON.parse(txt);
      if (!d || !d.datos || !Array.isArray(d.datos.empleados)) throw new Error('El archivo no es una copia de seguridad de NUMMEROS RRHH.');
      var pref = { tema: estado.tema, menuMini: estado.menuMini, menuFijo: estado.menuFijo, empresaActiva: estado.empresaActiva };
      estado = normalizar(d.datos);
      Object.assign(estado, pref);
      if (!D.empresa(estado.empresaActiva)) estado.empresaActiva = estado.empresas[0] ? estado.empresas[0].id : null;
      limpiarBancoMercantil();
      migrarConfig();
      guardar();
    },
    borrarTodo: function () { var t = estado.tema; estado = estadoVacio(); estado.tema = t; guardar(); },
    tema: function (t) { if (t) { estado.tema = t; guardar(); } return estado.tema; }
  };

  global.D = D;
})(window);
