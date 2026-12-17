/* NUMMEROS RRHH — pantallas del sistema */
(function (global) {
  'use strict';
  var e = U.esc, bs = U.bs;

  /* ---------- Íconos (trazo) ---------- */
  var IC = {
    inicio: '<path d="M3 11l9-7 9 7"/><path d="M5 10v10h14V10"/>',
    empresa: '<path d="M4 21V5a1 1 0 0 1 1-1h9a1 1 0 0 1 1 1v16"/><path d="M15 9h4a1 1 0 0 1 1 1v11"/><path d="M8 8h3M8 12h3M8 16h3M3 21h18"/>',
    personal: '<circle cx="9" cy="8" r="3.2"/><path d="M3 20c0-3.3 2.7-6 6-6s6 2.7 6 6"/><circle cx="17" cy="9" r="2.4"/><path d="M15.5 14.2c3 .2 5.5 2.6 5.5 5.8"/>',
    planilla: '<rect x="3" y="4" width="18" height="16" rx="2"/><path d="M3 9h18M9 9v11M15 9v11"/>',
    generar: '<path d="M12 3v12"/><path d="M7 10l5 5 5-5"/><path d="M4 21h16"/>',
    aguinaldo: '<rect x="3" y="8" width="18" height="13" rx="2"/><path d="M12 8v13M3 12h18"/><path d="M12 8c-2-4-6-4-6-1s6 1 6 1zM12 8c2-4 6-4 6-1s-6 1-6 1z"/>',
    certificado: '<path d="M6 3h9l4 4v14H6z"/><path d="M14 3v5h5"/><path d="M9 13h7M9 17h5"/>',
    historial: '<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>',
    config: '<circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.6 1.6 0 0 0 .3 1.8l.1.1a2 2 0 1 1-2.8 2.8l-.1-.1a1.6 1.6 0 0 0-1.8-.3 1.6 1.6 0 0 0-1 1.5V21a2 2 0 0 1-4 0v-.1a1.6 1.6 0 0 0-1-1.5 1.6 1.6 0 0 0-1.8.3l-.1.1a2 2 0 1 1-2.8-2.8l.1-.1a1.6 1.6 0 0 0 .3-1.8 1.6 1.6 0 0 0-1.5-1H3a2 2 0 0 1 0-4h.1a1.6 1.6 0 0 0 1.5-1 1.6 1.6 0 0 0-.3-1.8l-.1-.1a2 2 0 1 1 2.8-2.8l.1.1a1.6 1.6 0 0 0 1.8.3H9a1.6 1.6 0 0 0 1-1.5V3a2 2 0 0 1 4 0v.1a1.6 1.6 0 0 0 1 1.5 1.6 1.6 0 0 0 1.8-.3l.1-.1a2 2 0 1 1 2.8 2.8l-.1.1a1.6 1.6 0 0 0-.3 1.8V9a1.6 1.6 0 0 0 1.5 1H21a2 2 0 0 1 0 4h-.1a1.6 1.6 0 0 0-1.5 1z"/>',
    mas: '<path d="M12 5v14M5 12h14"/>',
    embudo: '<path d="M3 5h18l-7 8v6l-4 2v-8z"/>',
    buscar: '<circle cx="11" cy="11" r="7"/><path d="M20 20l-3.5-3.5"/>',
    imprimir: '<path d="M6 9V3h12v6"/><rect x="3" y="9" width="18" height="8" rx="2"/><path d="M6 14h12v7H6z"/>',
    excel: '<rect x="4" y="3" width="16" height="18" rx="2"/><path d="M8 8l8 8M16 8l-8 8"/>',
    banco: '<path d="M3 10l9-6 9 6"/><path d="M5 10v8M9 10v8M15 10v8M19 10v8M3 20h18"/>',
    subir: '<path d="M12 21V9"/><path d="M7 14l5-5 5 5"/><path d="M4 3h16"/>',
    editar: '<path d="M4 20h4L19 9l-4-4L4 16z"/>',
    borrar: '<path d="M4 7h16M10 11v6M14 11v6M6 7l1 13h10l1-13M9 7V4h6v3"/>',
    candado: '<rect x="5" y="11" width="14" height="10" rx="2"/><path d="M8 11V7a4 4 0 0 1 8 0v4"/>',
    gobierno: '<path d="M4 21h16M5 21V11M19 21V11M9 21v-6h6v6M3 11l9-7 9 7z"/>',
    salud: '<path d="M12 21s-8-4.5-8-11a5 5 0 0 1 8-4 5 5 0 0 1 8 4c0 6.5-8 11-8 11z"/><path d="M12 9v6M9 12h6"/>',
    impuesto: '<path d="M6 3h12v18l-3-2-3 2-3-2-3 2z"/><path d="M9 8h6M9 12h6"/>',
    boleta: '<rect x="4" y="3" width="16" height="18" rx="2"/><path d="M8 8h8M8 12h8M8 16h4"/>',
    grafico: '<path d="M4 20V4M4 20h16"/><path d="M8 16v-4M12 16V8M16 16v-6"/>',
    mensaje: '<path d="M4 5h16v11H8l-4 4z"/><path d="M8 9h8M8 12h5"/>',
    copiar: '<rect x="8" y="8" width="12" height="12" rx="2"/><path d="M16 8V5a1 1 0 0 0-1-1H5a1 1 0 0 0-1 1v10a1 1 0 0 0 1 1h3"/>',
    correo: '<rect x="3" y="5" width="18" height="14" rx="2"/><path d="M3 7l9 6 9-6"/>',
    ojo: '<path d="M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7S2 12 2 12z"/><circle cx="12" cy="12" r="3"/>',
    expandir: '<path d="M4 9V4h5M20 9V4h-5M4 15v5h5M20 15v5h-5"/>',
    finiquito: '<path d="M6 3h9l4 4v14H6z"/><path d="M14 3v5h5"/><path d="M9 16l2 2 4-4"/>',
    libro: '<path d="M4 4h7a3 3 0 0 1 3 3v14a2 2 0 0 0-2-2H4z"/><path d="M20 4h-7a3 3 0 0 0-3 3v14a2 2 0 0 1 2-2h8z"/>'
  };
  function ic(n) { return '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + (IC[n] || '') + '</svg>'; }

  var V = { ic: ic };
  var hoy = new Date();

  function sinEmpresa() {
    return '<div class="tarjeta vacio"><img src="assets/fotos/apreton-manos-claro.jpg" alt="">' +
      '<h3>Primero registra una empresa</h3><p>El sistema trabaja por empresa: cada una tiene su personal y sus planillas.</p>' +
      '<a class="btn btn-primario" href="#/empresas">' + ic('mas') + 'Registrar empresa</a></div>';
  }
  function opcionesMes(sel) { return Calc.MESES.map(function (m, i) { return '<option value="' + (i + 1) + '"' + (sel === i + 1 ? ' selected' : '') + '>' + m + '</option>'; }).join(''); }
  function opcionesAnio(sel) { var h = ''; for (var a = hoy.getFullYear() + 1; a >= 2023; a--) h += '<option' + (a === sel ? ' selected' : '') + '>' + a + '</option>'; return h; }
  function nombrePeriodo(p) { return Calc.MESES[p.mes - 1] + ' ' + p.anio; }

  /* Mes que normalmente se está pagando: el mes anterior */
  function periodoSugerido() { var d = new Date(hoy.getFullYear(), hoy.getMonth() - 1, 1); return { anio: d.getFullYear(), mes: d.getMonth() + 1 }; }

  /* =========================================================
     INICIO
     ========================================================= */
  V.inicio = function (cont) {
    var emp = D.empresaActiva();
    var ps = periodoSugerido();

    var h = '<section class="portada portada-grande" style="background-image:url(assets/fotos/arquimedes-saludo-claro.jpg)"><div class="txt">' +
      '<span class="kicker">NUMMEROS × CONTAX</span><h1>Recursos Humanos sin hojas de cálculo</h1>' +
      '<p>Tu personal, las planillas de sueldos y todos los archivos para bancos, Ministerio de Trabajo, Gestora, Caja de Salud e Impuestos en un solo lugar.</p>' +
      '<div class="acciones">' + (emp ? '<a class="btn btn-primario" href="#/planilla">' + ic('planilla') + 'Planilla de ' + Calc.MESES[ps.mes - 1] + '</a><a class="btn" href="#/personal">' + ic('personal') + 'Ver personal</a>'
        : '<a class="btn btn-primario" href="#/empresas">' + ic('mas') + 'Registrar la primera empresa</a>') + '</div></div></section>';

    cont.innerHTML = h;
  };

  /* =========================================================
     EMPRESAS
     ========================================================= */
  V.empresas = function (cont) {
    var lista = D.empresas();
    var h = '<div class="tarjeta-cab"><div><span class="kicker">Clientes de CONTAX</span><h2 style="font-size:30px">Empresas</h2><p class="suave">Cada empresa tiene su propio personal, planillas y datos bancarios.</p></div>' +
      '<button class="btn btn-primario" id="nuevaEmp">' + ic('mas') + 'Nueva empresa</button></div>';
    if (!lista.length) {
      h += '<div class="tarjeta vacio"><img src="assets/fotos/apreton-manos-claro.jpg" alt=""><h3>Aún no hay empresas</h3><p>Registra la primera empresa para empezar a cargar su personal.</p></div>';
    } else {
      h += '<div class="rejilla r3">' + lista.map(function (x) {
        var n = D.empleados(x.id).filter(function (k) { return k.estado !== 'RETIRADO'; }).length;
        var activa = (D.empresaActiva() || {}).id === x.id;
        return '<div class="tarjeta"><div class="tarjeta-cab" style="margin-bottom:8px"><div><h3>' + e(x.razonSocial) + '</h3><p class="suave peq">NIT ' + e(x.nit) + ' · ' + e(x.ciudad || '') + '</p></div>' +
          (activa ? '<span class="etiqueta cerrada">En uso</span>' : '') + '</div><p class="peq">' + n + ' trabajador(es) activo(s)</p>' +
          '<div class="acciones" style="margin-top:14px">' + (activa ? '' : '<button class="btn btn-sm btn-primario" data-usar="' + x.id + '">Usar esta empresa</button>') +
          '<button class="btn btn-sm" data-editar="' + x.id + '">' + ic('editar') + 'Editar</button></div></div>';
      }).join('') + '</div>';
    }
    cont.innerHTML = h;
    U.$('#nuevaEmp', cont).onclick = function () { formEmpresa({}); };
    U.$$('[data-editar]', cont).forEach(function (b) { b.onclick = function () { formEmpresa(D.empresa(b.dataset.editar)); }; });
    U.$$('[data-usar]', cont).forEach(function (b) { b.onclick = function () { D.activarEmpresa(b.dataset.usar); App.refrescar(); U.aviso('Empresa seleccionada'); }; });
  };

  function campo(etq, nombre, valor, tipo, extra) {
    extra = extra || {};
    var inp;
    if (tipo === 'select') {
      inp = '<select name="' + nombre + '">' + extra.opciones.map(function (o) {
        var v = Array.isArray(o) ? o[0] : o, t = Array.isArray(o) ? o[1] : o;
        return '<option value="' + e(v) + '"' + (String(valor === undefined || valor === null ? '' : valor) === String(v) ? ' selected' : '') + '>' + e(t) + '</option>';
      }).join('') + '</select>';
    } else if (tipo === 'textarea') {
      inp = '<textarea name="' + nombre + '">' + e(valor || '') + '</textarea>';
    } else {
      inp = '<input name="' + nombre + '" type="' + (tipo || 'text') + '" value="' + e(valor === undefined || valor === null ? '' : valor) + '"' +
        (extra.req ? ' required' : '') + (extra.paso ? ' step="' + extra.paso + '"' : '') + (extra.ph ? ' placeholder="' + e(extra.ph) + '"' : '') + (tipo === 'number' ? ' inputmode="decimal"' : '') + '>';
    }
    return '<label class="campo' + (extra.ancho ? ' ancho' : '') + '">' + e(etq) + inp + (extra.ayuda ? '<span class="ayuda">' + e(extra.ayuda) + '</span>' : '') + '</label>';
  }
  function leerForm(raiz) {
    var o = {};
    U.$$('input[name],select[name],textarea[name]', raiz).forEach(function (i) {
      var v = i.type === 'checkbox' ? (i.checked ? '1' : '0') : i.value.trim();
      var partes = i.name.split('.');
      if (partes.length === 2) { o[partes[0]] = o[partes[0]] || {}; o[partes[0]][partes[1]] = v; } else o[i.name] = v;
    });
    return o;
  }

  function formEmpresa(x) {
    var html = '<form class="form" id="fEmp">' +
      '<fieldset class="ancho"><legend>Datos generales</legend><div class="form">' +
      campo('Razón social', 'razonSocial', x.razonSocial, 'text', { req: true, ph: 'Ej. MILTHAGOR S.R.L.' }) + campo('NIT', 'nit', x.nit, 'text', { req: true }) +
      campo('Ciudad', 'ciudad', x.ciudad || 'Santa Cruz de la Sierra') + campo('Dirección', 'direccion', x.direccion, 'text', { ayuda: 'Va al pie de la hoja membretada (certificados)' }) +
      campo('Correo de la empresa', 'correoEmpresa', x.correoEmpresa, 'email') + campo('Celular / teléfono', 'telefono', x.telefono) +
      campo('Representante legal', 'representante', x.representante, 'text', { ayuda: 'Firma todos los documentos: planillas, boletas, certificados, aportes, asiento y resumen' }) +
      campo('C.I. del representante', 'ciRepresentante', x.ciRepresentante, 'text', { ayuda: 'Aparece bajo su firma' }) +
      campo('Cargo bajo la firma', 'cargoRepresentante', x.cargoRepresentante || 'Representante Legal') +
      campo('Correo del representante', 'correoRepresentante', x.correoRepresentante, 'email', { ayuda: 'Para enviarle el mensaje del mes por correo' }) +
      campo('Elaborado por (nombre)', 'elaboradoPor', x.elaboradoPor, 'text', { ayuda: 'Quien prepara la planilla en CONTAX (firma "Elaborado por" en el asiento y el resumen)' }) +
      campo('Cargo de quien elabora', 'elaboradoCargo', x.elaboradoCargo || 'Contador — CONTAX') +
      '</div></fieldset>' +
      '<fieldset class="ancho"><legend>Logo de la empresa</legend><p class="suave peq" style="margin-bottom:10px">Va en el encabezado de todos los documentos que se generan (planillas, boletas, certificados, aportes, asiento). Usa PNG con fondo transparente o SVG.</p>' +
      '<div class="rejilla r2"><div class="logo-carga"><span class="peq"><b>Para fondo claro</b></span><div class="logo-prev claro" id="prevLogo">' + (x.logo ? '<img src="' + e(x.logo) + '" alt="">' : '<span class="suave peq">Sin logo</span>') + '</div>' +
      '<div class="acciones"><button type="button" class="btn btn-sm" data-sube="logo">' + ic('subir') + 'Subir logo</button><button type="button" class="btn btn-sm btn-fantasma" data-quita="logo">Quitar</button></div></div>' +
      '<div class="logo-carga"><span class="peq"><b>Para modo oscuro</b> (opcional)</span><div class="logo-prev oscuro" id="prevLogoOscuro">' + (x.logoOscuro ? '<img src="' + e(x.logoOscuro) + '" alt="">' : '<span class="peq" style="color:#8EB69B">Opcional: versión blanca</span>') + '</div>' +
      '<div class="acciones"><button type="button" class="btn btn-sm" data-sube="logoOscuro">' + ic('subir') + 'Subir logo</button><button type="button" class="btn btn-sm btn-fantasma" data-quita="logoOscuro">Quitar</button></div></div></div></fieldset>' +
      '<fieldset class="ancho"><legend>Seguridad social y Ministerio</legend><div class="form">' +
      campo('N° de empleador (Ministerio)', 'nroEmpleadorMinisterio', x.nroEmpleadorMinisterio) + campo('N° patronal Caja de Salud', 'nroPatronalCaja', x.nroPatronalCaja) +
      campo('Código Caja de Salud (Ministerio)', 'cajaSaludCod', x.cajaSaludCod || '6', 'text', { ayuda: 'Código que pide el formulario del Ministerio (ej. 6)' }) +
      '</div></fieldset>' +
      '<fieldset class="ancho"><legend>Pago de sueldos · Banco Ganadero</legend><div class="form">' +
      campo('Sucursal destino (Ganadero)', 'sucursalBanco', x.sucursalBanco || 'SCZ', 'text', { ayuda: 'Se usa en las transferencias ACH a otros bancos' }) +
      '</div></fieldset></form>';
    var logos = { logo: x.logo || '', logoOscuro: x.logoOscuro || '' };
    var mEmp = U.modal(x.id ? 'Editar empresa' : 'Nueva empresa', html, [
      x.id ? { texto: 'Eliminar', clase: 'btn btn-fantasma', accion: function () { U.confirmar('Eliminar empresa', 'Se borrará la empresa con todo su personal y planillas. Esta acción no se puede deshacer.', 'Eliminar', function () { D.eliminarEmpresa(x.id); App.refrescar(); }, true); } } : null,
      { texto: 'Cancelar', clase: 'btn btn-fantasma' },
      { texto: 'Guardar', clase: 'btn btn-primario', accion: function (m) {
        var f = U.$('#fEmp', m);
        if (!f.reportValidity()) return false;
        var d = leerForm(f); d.id = x.id; delete d.bmsc; delete d.bancoPagos;
        d.logo = logos.logo; d.logoOscuro = logos.logoOscuro;
        D.guardarEmpresa(d);
        if (!x.id) D.activarEmpresa(d.id);
        App.refrescar(); U.aviso('Empresa guardada');
      } }
    ].filter(Boolean), { ancho: true });
    var prev = function (k) {
      var box = U.$(k === 'logo' ? '#prevLogo' : '#prevLogoOscuro', mEmp.el);
      box.innerHTML = logos[k] ? '<img src="' + e(logos[k]) + '" alt="">' : '<span class="peq suave">Sin logo</span>';
    };
    U.$$('[data-sube]', mEmp.el).forEach(function (bt) {
      bt.onclick = function () {
        var inp = document.createElement('input'); inp.type = 'file'; inp.accept = 'image/png,image/jpeg,image/svg+xml,image/webp';
        inp.onchange = function () {
          var f = inp.files[0]; if (!f) return;
          if (f.size > 300 * 1024) { U.aviso('El logo pesa mucho (máx. 300 KB). Usa una versión más liviana.', 'error'); return; }
          var r = new FileReader();
          r.onload = function () { logos[bt.dataset.sube] = r.result; prev(bt.dataset.sube); };
          r.readAsDataURL(f);
        };
        inp.click();
      };
    });
    U.$$('[data-quita]', mEmp.el).forEach(function (bt) { bt.onclick = function () { logos[bt.dataset.quita] = ''; prev(bt.dataset.quita); }; });
  }
  V.formEmpresa = formEmpresa;

  /* =========================================================
     PERSONAL
     ========================================================= */
  /* ---------- Orden alfabético (personal y planilla) ---------- */
  function claveOrden(k, campo) {
    switch (campo) {
      case 'apellido': return U.sinAcentos([U.apellidos(k), k.nombres].join(' ')).toLowerCase();
      case 'ci': return String(k.ci || '');
      case 'cargo': return U.sinAcentos(k.cargo || '').toLowerCase();
      case 'grupo': return String(k.grupo || '').trim() ? U.sinAcentos(String(k.grupo).trim()).toLowerCase() : '\uffff'; // sin grupo al final
      case 'ingreso': return k.fechaIngreso || '';
      case 'sueldo': return Calc.num(k.sueldoBasico);
      case 'banco': return U.sinAcentos(k.banco || '').toLowerCase();
      case 'cuenta': return String(k.cuenta || '');
      case 'cua': return String(k.cua || '');
      case 'estado': return k.estado || 'ACTIVO';
      default: return U.sinAcentos(U.nombreCompleto(k)).toLowerCase();
    }
  }
  function compararPor(orden) {
    var p = String(orden || 'nombre-asc').split('-'), campo = p[0], sentido = p[1] === 'desc' ? -1 : 1;
    return function (a, b) {
      var x = claveOrden(a, campo), y = claveOrden(b, campo);
      var r = typeof x === 'number' ? x - y : String(x).localeCompare(String(y), 'es', { numeric: true });
      if (!r) r = claveOrden(a, 'nombre').localeCompare(claveOrden(b, 'nombre'), 'es');
      return r * sentido;
    };
  }
  function nombreSegunOrden(k, orden) {
    return /^apellido/.test(orden || '') && U.apellidos(k) ? U.apellidos(k) + ', ' + k.nombres : U.nombreCompleto(k);
  }
  V.compararPor = compararPor;
  /* ---------- Menú de un título de columna: ordenar y filtrar ----------
     Los cambios del filtro se ven al instante (no hay que «Aplicar»).
     opc = { ordenes: [[valor, texto]], ordenActual, alOrdenar(valor),
             secciones: [{ clave, titulo, tipo: 'texto'|'num', valores: [texto…], estado }], alCambiar(clave, estado|null) }
     estado de un filtro: texto → Set con los valores que se ven; num → { modo: 'pos'|'cero'|'rango', desde, hasta } */
  function pasaFiltro(estado, texto, numero) {
    if (!estado) return true;
    if (estado instanceof Set) return estado.has(texto);
    if (estado.modo === 'pos') return numero > 0.004;
    if (estado.modo === 'cero') return Math.abs(numero) < 0.005;
    if (estado.desde !== null && numero < estado.desde - 0.004) return false;
    if (estado.hasta !== null && numero > estado.hasta + 0.004) return false;
    return true;
  }
  function cerrarMenuColumna() {
    var v = document.getElementById('menuCol'); if (v) { v.remove(); }
    document.removeEventListener('mousedown', fueraMenuColumna, true); document.removeEventListener('keydown', teclaMenuColumna, true);
  }
  function fueraMenuColumna(ev) { var m = document.getElementById('menuCol'); if (m && !m.contains(ev.target) && !(m._th && m._th.contains(ev.target))) cerrarMenuColumna(); }
  function teclaMenuColumna(ev) { if (ev.key === 'Escape') { ev.stopPropagation(); cerrarMenuColumna(); } }
  function menuColumna(th, opc) {
    var abierto = document.getElementById('menuCol');
    if (abierto && abierto._th === th) { cerrarMenuColumna(); return; }
    cerrarMenuColumna();
    var secs = opc.secciones || [];
    var el = document.createElement('div'); el.id = 'menuCol'; el.className = 'menu-col'; el._th = th;
    var h = '<div class="menu-col-tit">Ordenar</div><div class="menu-col-chips">' + (opc.ordenes || []).map(function (o) {
      return '<button type="button" class="chip' + (opc.ordenActual === o[0] ? ' activo' : '') + '" data-orden="' + e(o[0]) + '">' + e(o[1]) + '</button>';
    }).join('') + '</div>';
    if (secs.length) {
      h += '<div class="menu-col-tit">Filtrar</div>';
      if (secs.length > 1) h += '<div class="menu-col-pestanas">' + secs.map(function (sec, n) {
        return '<button type="button" data-pest="' + n + '"' + (n === 0 ? ' class="activo"' : '') + '>' + e(sec.titulo) + '<i data-punto="' + n + '"' + (sec.estado ? '' : ' hidden') + '></i></button>';
      }).join('') + '</div>';
      secs.forEach(function (sec, n) {
        h += '<div class="menu-col-panel" data-panel="' + n + '"' + (n ? ' hidden' : '') + '>';
        if (sec.tipo === 'fechas') {
          var sf = sec.estado || {};
          h += '<div class="menu-col-rango">Desde <input type="date" data-fdesde value="' + (sf.desde || '') + '"></div>' +
            '<div class="menu-col-rango">Hasta <input type="date" data-fhasta value="' + (sf.hasta || '') + '"></div>';
        } else if (sec.tipo === 'num') {
          var st = sec.estado || {};
          h += '<div class="menu-col-chips">' + [['', 'Todos'], ['pos', 'Mayor a 0'], ['cero', 'Igual a 0']].map(function (m) {
            return '<button type="button" class="chip' + ((st.modo || '') === m[0] ? ' activo' : '') + '" data-modo="' + m[0] + '">' + m[1] + '</button>';
          }).join('') + '</div>' +
            '<div class="menu-col-rango">Entre <input data-desde inputmode="decimal" placeholder="desde" value="' + (st.modo === 'rango' && st.desde !== null ? st.desde : '') + '"> y <input data-hasta inputmode="decimal" placeholder="hasta" value="' + (st.modo === 'rango' && st.hasta !== null ? st.hasta : '') + '"></div>';
        } else {
          var vals = sec.valores.filter(function (v, i, a) { return a.indexOf(v) === i; });
          var sonFechas = vals.some(function (v) { return v !== ''; }) && vals.every(function (v) { return v === '' || fechaDe(v) !== null; });
          vals.sort(sonFechas
            ? function (a, b) { return (fechaDe(a) || 99999999) - (fechaDe(b) || 99999999); }
            : function (a, b) { return String(a).localeCompare(String(b), 'es', { numeric: true }); });
          h += (vals.length > 6 ? '<input class="menu-col-busca" placeholder="Buscar…" autocomplete="off">' : '') +
            '<div class="menu-col-links"><button type="button" data-todos="1">Marcar todos</button><button type="button" data-todos="0">Quitar marcas</button></div>' +
            '<div class="menu-col-lista">' + vals.map(function (v) {
              return '<label><input type="checkbox" data-v="' + e(v) + '"' + (!sec.estado || sec.estado.has(v) ? ' checked' : '') + '> <span>' + (v === '' ? '<i class="suave">(Vacío)</i>' : e(v)) + '</span></label>';
            }).join('') + '</div>';
        }
        h += '</div>';
      });
      h += '<div class="menu-col-pie"><button type="button" class="btn btn-sm btn-fantasma" data-quitar>Quitar filtro</button><button type="button" class="btn btn-sm btn-primario" data-listo>Listo</button></div>';
    }
    el.innerHTML = h;
    document.body.appendChild(el);
    var r = th.getBoundingClientRect(), ancho = el.offsetWidth;
    el.style.left = Math.max(8, Math.min(r.left, window.innerWidth - ancho - 8)) + 'px';
    el.style.top = (r.bottom + 4) + 'px';
    el.style.maxHeight = Math.max(220, window.innerHeight - r.bottom - 16) + 'px';

    U.$$('[data-orden]', el).forEach(function (b) { b.onclick = function () { cerrarMenuColumna(); opc.alOrdenar(b.dataset.orden); }; });
    U.$$('[data-pest]', el).forEach(function (b) {
      b.onclick = function () {
        U.$$('[data-pest]', el).forEach(function (x) { x.classList.toggle('activo', x === b); });
        U.$$('[data-panel]', el).forEach(function (p) { p.hidden = p.dataset.panel !== b.dataset.pest; });
        var bu = U.$('[data-panel="' + b.dataset.pest + '"] .menu-col-busca', el); if (bu) bu.focus();
      };
    });
    /* Avisa el nuevo filtro de una sección y marca el punto de su pestaña */
    var avisar = function (n, estado) {
      secs[n].estado = estado;
      var punto = U.$('[data-punto="' + n + '"]', el); if (punto) punto.hidden = !estado;
      opc.alCambiar(secs[n].clave, estado);
    };
    secs.forEach(function (sec, n) {
      var panel = U.$('[data-panel="' + n + '"]', el);
      if (sec.tipo === 'fechas') {
        var fd = U.$('[data-fdesde]', panel), fh = U.$('[data-fhasta]', panel);
        var leerF = function () { avisar(n, fd.value || fh.value ? { modo: 'fechas', desde: fd.value || null, hasta: fh.value || null } : null); };
        fd.onchange = leerF; fh.onchange = leerF;
      } else if (sec.tipo === 'num') {
        var desde = U.$('[data-desde]', panel), hasta = U.$('[data-hasta]', panel);
        var chips = U.$$('[data-modo]', panel);
        var marcarChip = function (modo) { chips.forEach(function (c) { c.classList.toggle('activo', c.dataset.modo === modo); }); };
        chips.forEach(function (c) {
          c.onclick = function () { desde.value = ''; hasta.value = ''; marcarChip(c.dataset.modo); avisar(n, c.dataset.modo ? { modo: c.dataset.modo, desde: null, hasta: null } : null); cerrarMenuColumna(); };
        });
        var rango = function () {
          var d = desde.value.trim() === '' ? null : Calc.num(desde.value), a = hasta.value.trim() === '' ? null : Calc.num(hasta.value);
          marcarChip(d === null && a === null ? '' : 'rango');
          avisar(n, d === null && a === null ? null : { modo: 'rango', desde: d, hasta: a });
        };
        desde.oninput = rango; hasta.oninput = rango;
      } else {
        var cajas = U.$$('[data-v]', panel), busca = U.$('.menu-col-busca', panel);
        var visibles = function () { return cajas.filter(function (c) { return c.parentNode.style.display !== 'none'; }); };
        var leer = function () {
          var marcadas = cajas.filter(function (c) { return c.checked; });
          avisar(n, marcadas.length === cajas.length ? null : new Set(marcadas.map(function (c) { return c.dataset.v; })));
        };
        cajas.forEach(function (c) { c.onchange = leer; });
        U.$$('[data-todos]', panel).forEach(function (b) {
          b.onclick = function () { var v = b.dataset.todos === '1'; visibles().forEach(function (c) { c.checked = v; }); leer(); };
        });
        if (busca) busca.oninput = function () {
          var t = U.sinAcentos(busca.value.toLowerCase());
          cajas.forEach(function (c) { c.parentNode.style.display = U.sinAcentos(c.dataset.v.toLowerCase()).indexOf(t) >= 0 ? '' : 'none'; });
        };
      }
    });
    var quitar = U.$('[data-quitar]', el), listo = U.$('[data-listo]', el);
    if (quitar) quitar.onclick = function () { cerrarMenuColumna(); secs.forEach(function (sec, n) { if (sec.estado) avisar(n, null); }); };
    if (listo) listo.onclick = cerrarMenuColumna;
    setTimeout(function () { document.addEventListener('mousedown', fueraMenuColumna, true); document.addEventListener('keydown', teclaMenuColumna, true); }, 0);
  }
  /* Texto del título con flecha de orden y embudo de filtro */
  function tituloCol(txt, ordenado, desc, filtrado) {
    return '<span class="tit-col">' + txt + (ordenado ? '<span class="tit-flecha">' + (desc ? '↓' : '↑') + '</span>' : '') +
      '<span class="tit-embudo' + (filtrado ? ' activo' : '') + '" title="' + (filtrado ? 'Filtro activo' : 'Ordenar y filtrar') + '">' + ic('embudo') + '</span></span>';
  }
  window.addEventListener('resize', cerrarMenuColumna);
  window.addEventListener('hashchange', cerrarMenuColumna);

  /* ---------- Ordenar y filtrar en TODAS las tablas (versión 21) ----------
     Cualquier <table class="tabla"> que aparezca en pantalla (también en ventanas) recibe en sus títulos el mismo menú
     de Personal y Planilla del mes: ordenar A→Z / Z→A (o menor/mayor, fecha) y filtrar por valores o montos.
     Solo reordena y oculta filas en pantalla: no cambia datos ni el orden de los archivos. Las tablas que ya tienen
     su propio menú (Personal, Planilla del mes) se dejan como están; para excluir otra, agregar data-sin-filtro.
     Los totales (pie de tabla) son siempre de todas las filas. Orden y filtros se recuerdan por pantalla mientras la página esté abierta. */
  var estadoTablas = {};
  function valorCelda(td) {
    if (!td) return '';
    var c = td.querySelector('input:not([type=checkbox]):not([type=radio]),select,textarea');
    if (c) return c.tagName === 'SELECT' ? ((c.options[c.selectedIndex] || {}).text || '') : String(c.value).trim();
    var ch = td.querySelector('input[type=checkbox]');
    if (ch && !td.textContent.trim()) return ch.checked ? 'Sí' : 'No';
    return td.textContent.replace(/\s+/g, ' ').trim();
  }
  function fechaDe(t) { var m = /^(\d{2})\/(\d{2})\/(\d{4})$/.exec(t); return m ? +(m[3] + m[2] + m[1]) : null; }
  function numeroDe(t) {
    var s = String(t).replace(/Bs\.?|%|\s/g, '');
    if (!/\d/.test(s) || !/^-?[\d.,]+$/.test(s)) return null;
    return Calc.num(s);
  }
  /* Títulos de cada columna. Admite 2 filas de títulos si arriba solo hay celdas de 2 filas de alto (rowspan) o que agrupan
     a las de abajo (colspan), como «Septiembre» sobre «Total ganado | Prov.» (versión 38). */
  function hojasCab(cab) {
    var f0 = Array.prototype.slice.call(cab.rows[0] ? cab.rows[0].cells : []);
    if (cab.rows.length === 1) return f0.some(function (th) { return th.colSpan > 1; }) ? null : f0;
    if (cab.rows.length !== 2) return null;
    var f1 = Array.prototype.slice.call(cab.rows[1].cells), k = 0, r = [];
    for (var i = 0; i < f0.length; i++) {
      if (f0[i].rowSpan >= 2) r.push(f0[i]);
      else if (f0[i].colSpan > 1) { for (var j = 0; j < f0[i].colSpan; j++) { if (!f1[k]) return null; r.push(f1[k++]); } }
      else return null;
    }
    return k === f1.length ? r : null;
  }
  function tablaFiltrable(t) {
    if (t._gen || t.dataset.sinFiltro !== undefined || t.querySelector('.tit-col')) return;
    var cab = t.tHead; if (!cab || !t.tBodies[0]) return;
    var ths = hojasCab(cab); if (!ths) return;
    t._gen = true;
    var clave = location.hash.split('?')[0] + '|' + ths.map(function (th) { return th.textContent.trim(); }).join('|');
    var st = estadoTablas[clave] = estadoTablas[clave] || { col: null, desc: false, filtros: {} };
    var tb = t.tBodies[0];
    var capturar = function () {
      t._todas = Array.prototype.slice.call(tb.rows);
      t._filas = t._todas.filter(function (tr) { return tr.cells.length === ths.length; });
    };
    var valores = function (i) { return t._filas.map(function (tr) { return valorCelda(tr.cells[i]); }); };
    var tipoDe = function (i) {
      var vs = valores(i).filter(function (v) { return v !== '' && v !== '—' && v !== '-'; });
      if (vs.length && vs.every(function (v) { return fechaDe(v) !== null; })) return 'fecha';
      if (ths[i].classList.contains('num') || (vs.length && vs.every(function (v) { return numeroDe(v) !== null; }))) return 'num';
      return 'texto';
    };
    var pasa = function (tr) {
      return Object.keys(st.filtros).every(function (k) {
        var f = st.filtros[k]; if (!f) return true;
        var v = valorCelda(tr.cells[parseInt(String(k).replace('f', ''), 10)]);
        if (f instanceof Set) return f.has(v);
        if (f.modo === 'fechas') {
          var fv = fechaDe(v); if (fv === null) return false;
          return (!f.desde || fv >= +f.desde.replace(/-/g, '')) && (!f.hasta || fv <= +f.hasta.replace(/-/g, ''));
        }
        var n = numeroDe(v) || 0;
        if (f.modo === 'pos') return n > 0;
        if (f.modo === 'cero') return n === 0;
        return (f.desde === null || n >= f.desde) && (f.hasta === null || n <= f.hasta);
      });
    };
    var aplicar = function () {
      var orden = t._filas.slice();
      if (st.col !== null && ths[st.col]) {
        var i = st.col, tipo = tipoDe(i);
        var llave = function (tr) {
          var v = valorCelda(tr.cells[i]);
          if (tipo === 'fecha') return fechaDe(v);
          if (tipo === 'num') return numeroDe(v);
          return U.sinAcentos(v.toLowerCase());
        };
        orden = orden.map(function (tr, n) { return { tr: tr, k: llave(tr), n: n }; }).sort(function (a, b) {
          var va = a.k, vb = b.k, r;
          if (va === null || va === '') r = (vb === null || vb === '') ? 0 : 1;
          else if (vb === null || vb === '') r = -1;
          else { r = typeof va === 'number' ? va - vb : String(va).localeCompare(String(vb), 'es', { numeric: true }); if (st.desc) r = -r; }
          return r || a.n - b.n;
        }).map(function (x) { return x.tr; });
      }
      t._moviendo = true;
      orden.forEach(function (tr) { tb.appendChild(tr); });
      t._todas.forEach(function (tr) { if (t._filas.indexOf(tr) < 0) tb.appendChild(tr); });
      setTimeout(function () { t._moviendo = false; }, 0);
      var visibles = 0;
      t._filas.forEach(function (tr) { var ok = pasa(tr); tr.hidden = !ok; if (ok) visibles++; });
      totalesTabla(t);
      t.dispatchEvent(new CustomEvent('tabla-filtrada'));
      ths.forEach(function (th, i) {
        if (th._orig === undefined) return;
        th.innerHTML = tituloCol(th._orig, st.col === i, st.desc, !!(st.filtros[i] || st.filtros['f' + i]));
      });
      var filtrado = Object.keys(st.filtros).length > 0;
      var caja = t.closest('.tabla-caja') || t, aviso = caja.previousElementSibling;
      if (!(aviso && aviso.classList.contains('aviso-filtro'))) aviso = null;
      if (filtrado) {
        if (!aviso) { aviso = document.createElement('div'); aviso.className = 'aviso-filtro'; caja.parentNode.insertBefore(aviso, caja); }
        aviso.innerHTML = 'Filtro activo: se ven <b>' + visibles + ' de ' + t._filas.length + '</b> filas' + (t.dataset.filtroTotal !== undefined ? ' (los totales y las descargas siguen este filtro y orden)' : t.tFoot && !t.tFoot._gen ? ' (los totales son de todas las filas)' : '') +
          '. <button type="button">Quitar filtros</button>';
        aviso.querySelector('button').onclick = function () { st.filtros = {}; aplicar(); };
      } else if (aviso) aviso.parentNode.removeChild(aviso);
    };
    capturar();
    ths.forEach(function (th, i) {
      if (!th.textContent.trim()) return; // columnas sin título (casillas, botones)
      th._orig = th.innerHTML;
      th.classList.add('ordenable');
      th.innerHTML = tituloCol(th._orig, false, false, false);
      th.addEventListener('click', function () {
        var tipo = tipoDe(i);
        var ords = tipo === 'num' ? [['asc', 'Menor a mayor'], ['desc', 'Mayor a menor']] :
          tipo === 'fecha' ? [['asc', 'Más antigua primero'], ['desc', 'Más reciente primero']] : [['asc', 'A → Z'], ['desc', 'Z → A']];
        ords.push(['', 'Orden original']);
        menuColumna(th, {
          ordenes: ords,
          ordenActual: st.col === i ? (st.desc ? 'desc' : 'asc') : '',
          secciones: tipo === 'num'
            ? [{ titulo: 'Valores', clave: i, tipo: 'num', estado: st.filtros[i] || null }]
            : tipo === 'fecha'
              ? [{ titulo: 'Fechas', clave: i, tipo: 'lista', valores: valores(i), estado: st.filtros[i] || null },
                { titulo: 'Entre fechas', clave: 'f' + i, tipo: 'fechas', estado: st.filtros['f' + i] || null }]
              : [{ titulo: 'Valores', clave: i, tipo: 'lista', valores: valores(i), estado: st.filtros[i] || null }],
          alOrdenar: function (o) { if (!o) { st.col = null; st.desc = false; } else { st.col = i; st.desc = o === 'desc'; } aplicar(); },
          alCambiar: function (c, estado) { if (estado) st.filtros[c] = estado; else delete st.filtros[c]; aplicar(); }
        });
      });
    });
    /* Si la pantalla vuelve a dibujar las filas de esta tabla, se toman las nuevas y se aplica el mismo orden y filtro */
    new MutationObserver(function () {
      if (t._moviendo) return;
      var ahora = Array.prototype.slice.call(tb.rows);
      if (ahora.length === t._todas.length && ahora.every(function (tr) { return t._todas.indexOf(tr) >= 0; })) return;
      capturar(); aplicar();
    }).observe(tb, { childList: true });
    if (st.col !== null || Object.keys(st.filtros).length) aplicar();
  }
  /* ---------- Totales en TODAS las tablas (versión 24) ----------
     La numeración de filas es solo CSS (contador en la primera celda, ver .tabla tbody en estilos.css): cuenta solo las filas
     visibles, así que se renumera sola al filtrar u ordenar. Las tablas sin pie reciben aquí una fila TOTAL fija abajo con la
     cantidad de filas visibles y la suma de las columnas de montos (títulos con clase num o valores tipo 4.815,03).
     CI, cuentas y CUA no se suman (no tienen decimales). Las tablas con pie propio (planilla, aguinaldos…) no se tocan. */
  function totalesTabla(t) {
    if (t.dataset.sinTotal !== undefined || !t.tHead || !t.tBodies[0]) return;
    if (t.tFoot && !t.tFoot._gen) return;
    var cab = t.tHead.rows[t.tHead.rows.length - 1]; if (!cab) return;
    var ths = Array.prototype.slice.call(cab.cells);
    if (ths.some(function (th) { return th.colSpan > 1; })) return;
    var tb = t.tBodies[0];
    if (!t._obsTot) {
      t._obsTot = new MutationObserver(function () { totalesTabla(t); });
      t._obsTot.observe(tb, { childList: true, subtree: true, attributes: true, attributeFilter: ['hidden', 'style'] });
    }
    var filas = Array.prototype.slice.call(tb.rows).filter(function (tr) {
      return tr.cells.length === ths.length && !tr.hidden && tr.style.display !== 'none';
    });
    var dinero = /^-?(Bs\.?\s*)?-?\d{1,3}(\.\d{3})*,\d{2}$/;
    var sumar = ths.map(function (th, i) {
      if (i === 0) return false;
      var vs = filas.map(function (tr) { return valorCelda(tr.cells[i]); }).filter(function (v) { return v !== '' && v !== '—' && v !== '-'; });
      return vs.length > 0 && vs.every(function (v) { return dinero.test(v); });
    });
    var celdas = ths.map(function (th, i) {
      var cls = [th.classList.contains('fija') ? 'fija' : '', sumar[i] ? 'num' : ''].join(' ').trim();
      var v = i === 0 ? 'TOTAL · ' + filas.length : sumar[i] ? bs(Calc.r2(filas.reduce(function (sm, tr) { return sm + (numeroDe(valorCelda(tr.cells[i])) || 0); }, 0))) : '';
      return '<td' + (cls ? ' class="' + cls + '"' : '') + '>' + v + '</td>';
    }).join('');
    var html = filas.length ? '<tr>' + celdas + '</tr>' : '';
    if (!t.tFoot) { if (!html) return; var tf = t.createTFoot(); tf._gen = true; tf.className = 'pie-gen'; }
    if (t.tFoot._html !== html) { t.tFoot._html = html; t.tFoot.innerHTML = html; }
  }
  var tablasPend = false;
  new MutationObserver(function () {
    if (tablasPend) return; tablasPend = true;
    requestAnimationFrame(function () { tablasPend = false; U.$$('table.tabla').forEach(function (t) { tablaFiltrable(t); totalesTabla(t); }); });
  }).observe(document.documentElement, { childList: true, subtree: true });

  var filtroPers = { texto: '', estado: 'ACTIVO', orden: 'nombre-asc', col: {} };
  /* Texto que se ve en cada columna de Personal (sirve para filtrar) */
  var COLS_PERS = [['nombre', 'Nombre', 'fija'], ['ci', 'CI'], ['cargo', 'Cargo'], ['grupo', 'Grupo'], ['ingreso', 'Ingreso'], ['sueldo', 'Sueldo básico', 'num'], ['banco', 'Banco'], ['cuenta', 'Cuenta'], ['cua', 'CUA'], ['estado', 'Estado']];
  function textoColPers(k, c) {
    switch (c) {
      case 'nombre': return U.nombreCompleto(k);
      case 'ingreso': return U.fecha(k.fechaIngreso);
      case 'sueldo': return bs(k.sueldoBasico);
      case 'estado': return k.estado || 'ACTIVO';
      default: return String(k[{ ci: 'ci', cargo: 'cargo', grupo: 'grupo', banco: 'banco', cuenta: 'cuenta', cua: 'cua' }[c]] || '').trim();
    }
  }
  V.personal = function (cont) {
    var emp = D.empresaActiva(); if (!emp) { cont.innerHTML = sinEmpresa(); return; }
    var todos = D.empleados();
    var h = '<div class="tarjeta-cab"><div><span class="kicker">' + e(emp.razonSocial) + '</span><h2 style="font-size:30px">Personal</h2><p class="suave">Base de datos del personal: datos personales, bancarios y de seguridad social.</p></div>' +
      '<div class="acciones"><button class="btn" id="btnImportar">' + ic('subir') + 'Importar Excel</button><button class="btn" id="btnExpPers">' + ic('excel') + 'Descargar Excel</button>' +
      '<button class="btn btn-primario" id="btnNuevo">' + ic('mas') + 'Nuevo trabajador</button></div></div>';
    if (!todos.length) {
      h += '<div class="tarjeta vacio"><img src="assets/fotos/apreton-manos-claro.jpg" alt=""><h3>Aún no hay personal registrado</h3>' +
        '<p>Agrega a cada trabajador o importa tu hoja "Datos_Personales" desde Excel / Google Sheets (Archivo → Descargar → Excel).</p>' +
        '<div class="acciones"><button class="btn btn-primario" id="btnImportar2">' + ic('subir') + 'Importar desde Excel</button><button class="btn" id="btnPlantilla">' + ic('excel') + 'Descargar plantilla</button></div></div>';
      cont.innerHTML = h;
      U.$('#btnImportar2', cont).onclick = importarPersonal;
      U.$('#btnImportar', cont).onclick = importarPersonal;
      U.$('#btnExpPers', cont).onclick = function () { X.plantillaPersonal(); };
      U.$('#btnPlantilla', cont).onclick = function () { X.plantillaPersonal(); };
    } else {
      h += '<div class="acciones" style="margin-bottom:14px"><div class="buscador">' + ic('buscar') + '<input id="busca" placeholder="Buscar por nombre, CI, cargo o grupo" value="' + e(filtroPers.texto) + '"></div>' +
        '<div class="pestanas" style="margin:0" role="tablist">' + [['ACTIVO', 'Activos'], ['RETIRADO', 'Retirados'], ['', 'Todos']].map(function (t) {
          return '<button role="tab" data-est="' + t[0] + '" aria-selected="' + (filtroPers.estado === t[0]) + '">' + t[1] + ' (' + todos.filter(function (k) { return !t[0] || (k.estado || 'ACTIVO') === t[0]; }).length + ')</button>';
        }).join('') + '</div><span id="zonaFiltroPers" style="margin-left:auto;display:flex;gap:10px;align-items:center"></span></div>' +
        '<div class="tabla-caja" style="max-height:66vh"><table class="tabla"><thead><tr>' +
        COLS_PERS.map(function (c) {
          var act = filtroPers.orden.split('-')[0] === c[0] || (c[0] === 'nombre' && /^apellido/.test(filtroPers.orden));
          return '<th class="ordenable' + (c[2] ? ' ' + c[2] : '') + (act || filtroPers.col[c[0]] ? ' activo' : '') + '" data-ord="' + c[0] + '" title="Ordenar y filtrar">' +
            tituloCol(c[1], act, /desc$/.test(filtroPers.orden), !!filtroPers.col[c[0]]) + '</th>';
        }).join('') + '</tr></thead><tbody id="tbPers"></tbody></table></div>';
      cont.innerHTML = h;
      var listaPers = todos;
      var pintar = function () {
        var t = U.sinAcentos(filtroPers.texto.toLowerCase());
        var lista = todos.filter(function (k) {
          if (filtroPers.estado && (k.estado || 'ACTIVO') !== filtroPers.estado) return false;
          for (var c in filtroPers.col) { if (!pasaFiltro(filtroPers.col[c], textoColPers(k, c), c === 'sueldo' ? Calc.num(k.sueldoBasico) : 0)) return false; }
          if (!t) return true;
          return U.sinAcentos((U.nombreCompleto(k) + ' ' + k.ci + ' ' + (k.cargo || '') + ' ' + (k.grupo || '')).toLowerCase()).indexOf(t) >= 0;
        }).sort(compararPor(filtroPers.orden));
        listaPers = lista;
        var verTodos = filtroPers.estado === '';
        U.$('#tbPers', cont).innerHTML = lista.map(function (k) {
          var falta = !k.cuenta || !k.cua || !k.fechaNac;
          var retirado = (k.estado || 'ACTIVO') === 'RETIRADO';
          return '<tr data-id="' + k.id + '" style="cursor:pointer"' + (verTodos && retirado ? ' class="fila-retirada"' : '') + '><td class="nombre fija">' + e(nombreSegunOrden(k, filtroPers.orden)) + (falta ? ' <span class="etiqueta borrador" title="Faltan datos (cuenta, CUA o fecha de nacimiento)">Completar</span>' : '') +
            (k.documentos && k.documentos.length ? ' <span class="etiqueta" title="Documentos guardados en Drive">' + k.documentos.length + ' doc.</span>' : '') +
            (k.terceroActivo === '1' ? ' <span class="etiqueta" title="El banco paga a: ' + e(k.terceroNombre || '') + '">Pago a tercero</span>' : '') +
            '</td><td>' + e(k.ci) + '</td><td>' + e(k.cargo) + '</td><td>' + (k.grupo ? '<span class="etiqueta etiqueta-grupo">' + e(k.grupo) + '</span>' : '<span class="suave">—</span>') + '</td><td>' + U.fecha(k.fechaIngreso) + '</td><td class="num">' + bs(k.sueldoBasico) + '</td><td>' + e(k.banco) +
            '</td><td>' + e(k.cuenta) + '</td><td>' + e(k.cua) + '</td><td><span class="etiqueta ' + (retirado ? (verTodos ? 'retirado-rojo' : 'retirado') : '') + '">' + e(k.estado || 'ACTIVO') + '</span></td></tr>';
        }).join('') || '<tr><td colspan="10" class="suave">No hay resultados.</td></tr>';
        U.$$('#tbPers tr[data-id]', cont).forEach(function (tr) { tr.onclick = function () { formEmpleado(D.empleado(tr.dataset.id)); }; });
        /* Títulos con filtro marcados y botón «Quitar filtros» */
        U.$$('th[data-ord]', cont).forEach(function (th) {
          var f = !!filtroPers.col[th.dataset.ord], emb = U.$('.tit-embudo', th);
          if (emb) emb.classList.toggle('activo', f);
          th.classList.toggle('activo', f || filtroPers.orden.split('-')[0] === th.dataset.ord || (th.dataset.ord === 'nombre' && /^apellido/.test(filtroPers.orden)));
        });
        var nF = Object.keys(filtroPers.col).length;
        U.$('#zonaFiltroPers', cont).innerHTML = nF ? '<span class="peq"><b>' + lista.length + '</b> persona(s) con el filtro</span><button class="btn btn-sm" id="quitarFiltrosPers">Quitar filtros</button>' : '<span class="suave peq">Haz clic en un título para ordenar o filtrar</span>';
        var bq = U.$('#quitarFiltrosPers', cont); if (bq) bq.onclick = function () { filtroPers.col = {}; cerrarMenuColumna(); pintar(); };
      };
      pintar();
      U.$('#busca', cont).oninput = function (ev) { filtroPers.texto = ev.target.value; pintar(); };
      U.$$('[data-est]', cont).forEach(function (b) { b.onclick = function () { filtroPers.estado = b.dataset.est; V.personal(cont); }; });
      U.$$('th[data-ord]', cont).forEach(function (th) {
        th.onclick = function () {
          var c = th.dataset.ord, num = c === 'sueldo' || c === 'ingreso';
          var ordenes = c === 'nombre' ? [['nombre-asc', 'Nombre A → Z'], ['nombre-desc', 'Nombre Z → A'], ['apellido-asc', 'Apellido A → Z'], ['apellido-desc', 'Apellido Z → A']]
            : [[c + '-asc', num ? (c === 'ingreso' ? 'Más antiguo primero' : 'Menor a mayor') : 'A → Z'], [c + '-desc', num ? (c === 'ingreso' ? 'Más reciente primero' : 'Mayor a menor') : 'Z → A']];
          /* Valores para filtrar: los de las personas de la pestaña elegida (Activos / Retirados / Todos) */
          var base = todos.filter(function (k) { return !filtroPers.estado || (k.estado || 'ACTIVO') === filtroPers.estado; });
          menuColumna(th, {
            ordenes: ordenes, ordenActual: filtroPers.orden,
            alOrdenar: function (o) { filtroPers.orden = o; V.personal(cont); },
            secciones: [{ clave: c, titulo: th.textContent.trim(), tipo: c === 'sueldo' ? 'num' : 'texto', valores: base.map(function (k) { return textoColPers(k, c); }), estado: filtroPers.col[c] || null }],
            alCambiar: function (clave, est) { if (est) filtroPers.col[clave] = est; else delete filtroPers.col[clave]; pintar(); }
          });
        };
      });
      U.$('#btnImportar', cont).onclick = importarPersonal;
      U.$('#btnExpPers', cont).onclick = function () { X.personal(emp, listaPers); U.aviso('Excel con ' + listaPers.length + ' persona(s), en el orden de la pantalla'); };
    }
    U.$('#btnNuevo', cont).onclick = function () { formEmpleado({ estado: 'ACTIVO', nacionalidad: 'BOLIVIANA' }); };
  };

  /* alGuardar (opcional): se llama con el trabajador recién guardado */
  function formEmpleado(x, alGuardar) {
    var bancos = [['', '— Elegir —']].concat(D.BANCOS.map(function (b) { return [b.abrev, b.abrev + ' · ' + b.nombre]; }));
    if (x.banco && !D.bancoPorAbrev(x.banco)) bancos.push([x.banco, x.banco]);
    var html = '<form class="form" id="fEmpl">' +
      '<fieldset class="ancho"><legend>Datos personales</legend><div class="form">' +
      campo('Nombre(s)', 'nombres', x.nombres, 'text', { req: true }) + campo('Apellido paterno', 'apPaterno', x.apPaterno) + campo('Apellido materno', 'apMaterno', x.apMaterno) +
      campo('Apellido de casada', 'apCasada', x.apCasada) +
      campo('Tipo de documento', 'tipoDoc', x.tipoDoc || 'CI', 'select', { opciones: [['CI', 'Cédula de identidad'], ['CE', 'Cédula de extranjero'], ['PASAPORTE', 'Pasaporte']] }) +
      campo('N° de documento', 'ci', x.ci, 'text', { req: true }) + campo('Complemento', 'complemento', x.complemento) +
      campo('Expedido en', 'expedido', x.expedido, 'select', { opciones: ['', 'SC', 'LP', 'CB', 'OR', 'PT', 'CH', 'TJ', 'BE', 'PD'] }) +
      campo('Fecha de nacimiento', 'fechaNac', x.fechaNac, 'date') + campo('Sexo', 'sexo', x.sexo || 'M', 'select', { opciones: [['M', 'Masculino'], ['F', 'Femenino']] }) +
      campo('Nacionalidad', 'nacionalidad', x.nacionalidad || 'BOLIVIANA') + campo('Celular', 'celular', x.celular) + campo('Correo', 'correo', x.correo, 'email') +
      '</div></fieldset>' +
      '<fieldset class="ancho"><legend>Trabajo</legend><div class="form">' +
      campo('Cargo', 'cargo', x.cargo, 'text', { req: true }) +
      campo('Grupo', 'grupo', x.grupo, 'text', { ph: 'Ej. Yango, Junkers', ayuda: 'Opcional. Para ver subtotales por grupo en la planilla y los reportes. No cambia el pago.' }).replace('name="grupo"', 'name="grupo" list="listaGrupos" autocomplete="off"') +
      listaGrupos() + campo('Sueldo básico (Bs)', 'sueldoBasico', x.sueldoBasico, 'number', { req: true, paso: '0.01' }) +
      campo('Fecha de ingreso', 'fechaIngreso', x.fechaIngreso, 'date', { req: true }) + campo('Horario', 'horario', x.horario, 'text', { ph: 'Lu - Vi 08:00 - 16:00' }) +
      campo('Estado', 'estado', x.estado || 'ACTIVO', 'select', { opciones: ['ACTIVO', 'RETIRADO'] }) + campo('Fecha de retiro', 'fechaRetiro', x.fechaRetiro, 'date') +
      campo('Motivo de retiro', 'motivoRetiro', x.motivoRetiro, 'select', { opciones: [['', '—'], ['1', 'Renuncia voluntaria'], ['2', 'Despido / retiro forzoso'], ['3', 'Conclusión de contrato'], ['4', 'Jubilación'], ['5', 'Fallecimiento'], ['6', 'Otro']] }) +
      campo('Enlace del contrato', 'enlaceContrato', x.enlaceContrato, 'url', { ph: 'https://drive.google.com/…' }) +
      '</div></fieldset>' +
      '<fieldset class="ancho"><legend>Pago y banco</legend><div class="form">' +
      campo('Banco', 'banco', x.banco, 'select', { opciones: bancos }) + campo('N° de cuenta', 'cuenta', x.cuenta) +
      '</div></fieldset>' +
      '<fieldset class="ancho tercero' + (x.terceroActivo === '1' ? '' : ' cerrado') + '" id="terceroCaja"><legend' + (x.terceroActivo === '1' ? '' : ' hidden') + '>Pago a un tercero autorizado</legend>' +
      '<input type="hidden" name="terceroActivo" value="' + (x.terceroActivo === '1' ? '1' : '0') + '">' +
      '<button type="button" class="btn btn-sm" id="btnTercero">' + (x.terceroActivo === '1' ? 'Quitar pago a tercero' : '+ Pagar a un tercero autorizado') + '</button>' +
      '<p class="suave peq" style="margin:12px 0 10px" data-ayuda-tercero' + (x.terceroActivo === '1' ? '' : ' hidden') + '>Solo si el trabajador autorizó por escrito que su sueldo se deposite a otra persona. Estos datos se usan <b>únicamente en el Excel del Banco Ganadero</b>; boletas, planillas, certificados y entidades siguen con los datos del trabajador.</p>' +
      '<div class="form" id="terceroCampos"' + (x.terceroActivo === '1' ? '' : ' hidden') + '>' +
      campo('Nombre completo del tercero', 'terceroNombre', x.terceroNombre, 'text', { ph: 'Como figura en su cuenta' }) +
      campo('CI del tercero', 'terceroCi', x.terceroCi) +
      campo('Banco del tercero', 'terceroBanco', x.terceroBanco, 'select', { opciones: bancos }) +
      campo('N° de cuenta del tercero', 'terceroCuenta', x.terceroCuenta) +
      campo('Respaldo', 'terceroRespaldo', x.terceroRespaldo, 'text', { ph: 'Ej. Carta de autorización del 15/03/2025', ancho: true }) +
      '</div></fieldset>' +
      '<fieldset class="ancho"><legend>Impuestos Nacionales (SIN) · RC-IVA</legend><div class="form">' +
      campo('Código dependiente RC-IVA (CUR)', 'codDependiente', x.codDependiente, 'text', { ayuda: 'Código del F-110 (ej. 1234567010)' }) +
      '</div></fieldset><fieldset class="ancho"><legend>Gestora Pública (AFP)</legend><div class="form">' +
      campo('CUA / NUA (Gestora)', 'cua', x.cua) + campo('Código AFP (Ministerio)', 'afpCod', x.afpCod || '3') +
      campo('¿Aporta a la AFP?', 'aportaAfp', x.aportaAfp === undefined ? '1' : x.aportaAfp, 'select', { opciones: [['1', 'Sí'], ['0', 'No']] }) +
      campo('¿Jubilado?', 'jubilado', x.jubilado || '0', 'select', { opciones: [['0', 'No'], ['1', 'Sí']] }) +
      campo('Tipo de asegurado (Gestora)', 'tipoAsegurado', x.tipoAsegurado || 'D', 'select', { opciones: [['D', 'Dependiente'], ['M', 'Minero'], ['E', 'Estacional'], ['CL', 'Consultor en línea']] }) +
      '</div></fieldset><fieldset class="ancho"><legend>Caja de Salud</legend><div class="form">' +
      campo('Código Caja de Salud', 'cajaSaludCod', x.cajaSaludCod, 'text', { ph: 'Vacío = el de la empresa' }) +
      '</div></fieldset><fieldset class="ancho"><legend>Ministerio de Trabajo</legend><div class="form">' +
      campo('¿Persona con discapacidad?', 'discapacidad', x.discapacidad || '0', 'select', { opciones: [['0', 'No'], ['1', 'Sí']] }) +
      campo('Clasificación laboral (Ministerio)', 'clasificacion', x.clasificacion || '4') + campo('Modalidad de contrato (Ministerio)', 'modalidad', x.modalidad || '1') +
      campo('Tipo de contrato (Ministerio)', 'tipoContrato', x.tipoContrato || '1') + campo('Sucursal (Ministerio)', 'sucursal', x.sucursal || '1') +
      '</div></fieldset>' + campo('Notas', 'notas', x.notas, 'textarea', { ancho: true }) + '</form>';
    var mdEmpl = U.modal(x.id ? U.nombreCompleto(x) : 'Nuevo trabajador', html, [
      x.id ? { texto: 'Eliminar', clase: 'btn btn-fantasma', accion: function () {
        U.confirmar('Eliminar trabajador', 'Si la persona dejó de trabajar es mejor marcarla como RETIRADO para conservar su historial. ¿Eliminar de todas formas?', 'Eliminar', function () { D.eliminarEmpleado(x.id); App.refrescar(); }, true);
      } } : null,
      x.id ? { texto: 'Documentos' + ((D.empleado(x.id) || x).documentos && (D.empleado(x.id) || x).documentos.length ? ' (' + (D.empleado(x.id) || x).documentos.length + ')' : ''), clase: 'btn', accion: function () { Envios.documentos(x.id); return false; } } : null,
      x.id ? { texto: 'Certificado', clase: 'btn', accion: function () { location.hash = '#/certificados/' + x.id; } } : null,
      x.id ? { texto: 'Boletas de pago', clase: 'btn', accion: function () { location.hash = '#/certificados/' + x.id + '/boletas'; } } : null,
      { texto: 'Cancelar', clase: 'btn btn-fantasma' },
      { texto: 'Guardar', clase: 'btn btn-primario', accion: function (m) {
        var f = U.$('#fEmpl', m);
        var malo = U.$(':invalid', f);
        if (malo && f._verPest) f._verPest(malo);
        if (!f.reportValidity()) return false;
        var d = Object.assign({}, x, leerForm(f));
        var actualK = x.id && D.empleado(x.id); if (actualK) d.documentos = actualK.documentos; // los documentos se suben aparte
        if (!d.apPaterno && !d.apMaterno) { U.aviso('Escribe al menos un apellido', 'error'); return false; }
        var emp = D.empresaActiva();
        d.empresaId = x.empresaId || emp.id;
        var dup = D.empleadoPorCi(d.ci, d.empresaId);
        if (dup && dup.id !== x.id) { U.aviso('Ya existe un trabajador con ese CI', 'error'); return false; }
        if (d.terceroActivo === '1' && (!d.terceroNombre || !d.terceroCi || !d.terceroBanco || !d.terceroCuenta)) { U.aviso('Completa nombre, CI, banco y cuenta del tercero autorizado', 'error'); return false; }
        D.guardarEmpleado(d); App.refrescar(); U.aviso(d.estado === 'RETIRADO' && !d.fechaRetiro ? 'Datos guardados. Falta la fecha de retiro: complétala cuando la tengas (sin ella no entra en planillas nuevas).' : 'Datos guardados');
        if (alGuardar) alGuardar(d);
      } }
    ].filter(Boolean), { ancho: true });
    pestanasEmpleado(U.$('#fEmpl', mdEmpl.el));
  }
  /* Ventana del trabajador en subpestañas (versión 30): Datos personales · Trabajo · Pago y banco · Seguridad social · Notas.
     El bloque «Pago a un tercero» solo se abre al elegir «Sí». Al guardar, si falta un dato, se muestra su pestaña. */
  function pestanasEmpleado(f) {
    if (!f) return;
    var fs = U.$$(':scope > fieldset', f), notas = U.$('[name="notas"]', f);
    var notasCampo = notas ? notas.closest('label, .campo') : null;
    var grupos = [['Datos personales', [fs[0]]], ['Trabajo', [fs[1]]], ['Pago y banco', [fs[2], fs[3]]], ['Seguridad social', fs.slice(4)], ['Notas', [notasCampo]]]
      .map(function (g) { return [g[0], g[1].filter(Boolean)]; }).filter(function (g) { return g[1].length; });
    var barra = document.createElement('div');
    barra.className = 'pestanas ancho'; barra.setAttribute('role', 'tablist'); barra.style.cssText = 'margin:0 0 6px;grid-column:1/-1;flex-wrap:wrap';
    barra.innerHTML = grupos.map(function (g, n) { return '<button type="button" role="tab" data-pe="' + n + '" aria-selected="' + (n === 0) + '">' + g[0] + '</button>'; }).join('');
    f.insertBefore(barra, f.firstChild);
    var ver = function (n) {
      grupos.forEach(function (g, i) { g[1].forEach(function (el) { el.hidden = i !== n; }); });
      U.$$('[data-pe]', barra).forEach(function (b) { b.setAttribute('aria-selected', String(+b.dataset.pe === n)); });
    };
    U.$$('[data-pe]', barra).forEach(function (b) { b.onclick = function () { ver(+b.dataset.pe); }; });
    f._verPest = function (el) { grupos.forEach(function (g, i) { if (g[1].some(function (c) { return c.contains(el); })) ver(i); }); };
    ver(0);
    var sel = U.$('[name="terceroActivo"]', f), bloque = U.$('#terceroCampos', f), ayuda = U.$('[data-ayuda-tercero]', f), bt = U.$('#btnTercero', f), caja = U.$('#terceroCaja', f);
    if (sel && bloque && bt) bt.onclick = function () {
      var si = sel.value !== '1'; sel.value = si ? '1' : '0'; bloque.hidden = !si; if (ayuda) ayuda.hidden = !si;
      if (caja) { caja.classList.toggle('cerrado', !si); var lg = U.$('legend', caja); if (lg) lg.hidden = !si; }
      bt.textContent = si ? 'Quitar pago a tercero' : '+ Pagar a un tercero autorizado';
    };
  }
  V.formEmpleado = formEmpleado;

  /* ---------- Importar personal desde Excel ---------- */
  function norm(s) { return U.sinAcentos(String(s || '')).toUpperCase().replace(/[^A-Z0-9]/g, ''); }
  var MAPA_COLS = {
    ci: ['CI', 'NUMERODEDOCUMENTODEIDENTIDAD', 'CARNET'], complemento: ['COMPLEMENTO', 'COMPLEMENTOCI'], expedido: ['EXPEDIDO', 'LUGARDEEXPEDICION'],
    nombres: ['NOMBRES', 'NOMBRE'], apPaterno: ['APELLIDOPATERNO', 'PRIMERAPELLIDO'], apMaterno: ['APELLIDOMATERNO', 'SEGUNDOAPELLIDO'], apellidos: ['APELLIDOS', 'APELLIDO'],
    apCasada: ['APELLIDODECASADA'], sexo: ['SEXO', 'SEXOFM'], fechaNac: ['FNACIMIENTO', 'FECHADENACIMIENTO'], nacionalidad: ['NACIONALIDAD'],
    celular: ['CELULAR', 'TELEFONO'], correo: ['CORREO', 'EMAIL', 'CORREOELECTRONICO'], cargo: ['CARGO', 'OCUPACIONQUEDESEMPENA', 'OCUPACION'], horario: ['HORARIOSDETRABAJO', 'HORARIO'],
    fechaIngreso: ['FECHADEINGRESO'], fechaInicio: ['FECHADEINICIO'], fechaRetiro: ['FECHADERETIRO'], estado: ['ESTADO'],
    sueldoBasico: ['SUELDOBASICO', 'HABERBASICO', 'TOTALGANADOBS', 'SUELDO'], banco: ['BANCO'], cuenta: ['CUENTABANCARIA', 'NRODECUENTA', 'CUENTA'],
    cua: ['CUA', 'NUACUA', 'NUA'], codDependiente: ['CODIMPUESTOS110', 'CURDEPENDIENTE', 'CODIGODEPENDIENTE'], enlaceContrato: ['ENLACEDELCONTRATO'], notas: ['NOTAS']
  };
  function importarPersonal() {
    var emp = D.empresaActiva();
    var inp = document.createElement('input'); inp.type = 'file'; inp.accept = '.xlsx,.xls,.csv';
    inp.onchange = function () {
      var f = inp.files[0]; if (!f) return;
      var lector = new FileReader();
      lector.onload = function (ev) {
        try {
          var wb = XLSX.read(new Uint8Array(ev.target.result), { type: 'array', cellDates: true });
          var nombreHoja = wb.SheetNames.find(function (n) { return /datos.?personal|personal/i.test(n); }) || wb.SheetNames[0];
          var filas = XLSX.utils.sheet_to_json(wb.Sheets[nombreHoja], { header: 1, raw: true, defval: '' });
          // Busca la fila de encabezados (la primera que tenga "CI")
          var iCab = filas.findIndex(function (r) { return r.some(function (c) { return norm(c) === 'CI'; }); });
          if (iCab < 0) throw new Error('No se encontró la columna "CI" en la hoja "' + nombreHoja + '".');
          var cab = filas[iCab].map(norm);
          var idx = {};
          Object.keys(MAPA_COLS).forEach(function (k) {
            for (var i = 0; i < MAPA_COLS[k].length; i++) { var p = cab.indexOf(MAPA_COLS[k][i]); if (p >= 0) { idx[k] = p; break; } }
          });
          var nuevos = 0, act = 0, lista = [];
          filas.slice(iCab + 1).forEach(function (r) {
            var g = function (k) { return idx[k] === undefined ? '' : r[idx[k]]; };
            var ci = String(g('ci')).trim().replace(/\.0$/, '');
            if (!ci || !/\d/.test(ci)) return;
            var d = { ci: ci };
            ['complemento', 'expedido', 'nombres', 'apCasada', 'nacionalidad', 'celular', 'correo', 'cargo', 'horario', 'banco', 'cuenta', 'cua', 'codDependiente', 'enlaceContrato', 'notas', 'apPaterno', 'apMaterno']
              .forEach(function (k) { var v = g(k); if (v !== '' && v !== null) d[k] = String(v).trim().replace(/\.0$/, ''); });
            if (!d.apPaterno && g('apellidos')) {
              var ap = String(g('apellidos')).trim().split(/\s+/);
              d.apPaterno = ap.shift() || ''; d.apMaterno = ap.join(' ');
            }
            if (d.apPaterno && d.apPaterno === U.mayus(d.apPaterno) && g('apellidos')) {
              var ap2 = String(g('apellidos')).trim().split(/\s+/); d.apPaterno = ap2.shift() || d.apPaterno; d.apMaterno = ap2.join(' ') || d.apMaterno;
            }
            var sx = U.mayus(String(g('sexo')).trim()); if (sx) d.sexo = sx.charAt(0) === 'F' ? 'F' : 'M';
            var fn = U.aIso(g('fechaNac')); if (fn) d.fechaNac = fn;
            var fi = U.aIso(g('fechaIngreso')) || U.aIso(g('fechaInicio')); if (fi) d.fechaIngreso = fi;
            var fr = U.aIso(g('fechaRetiro')); if (fr) d.fechaRetiro = fr;
            var es = U.mayus(String(g('estado')).trim()); d.estado = /RETIR|BAJA|INACT/.test(es) ? 'RETIRADO' : 'ACTIVO';
            var sb = Calc.num(g('sueldoBasico')); if (sb) d.sueldoBasico = sb;
            if (d.banco) { var bk = D.bancoPorAbrev(d.banco); if (bk) d.banco = bk.abrev; }
            if (d.nacionalidad) d.nacionalidad = U.mayus(d.nacionalidad);
            lista.push(d);
          });
          if (!lista.length) throw new Error('No se encontraron filas con CI.');
          lista.forEach(function (d) { if (D.empleadoPorCi(d.ci, emp.id)) act++; else nuevos++; });
          var sinFecha = lista.filter(function (d) { return d.estado === 'RETIRADO' && !d.fechaRetiro; }).length;
          U.modal('Importar personal', '<p>Hoja leída: <b>' + e(nombreHoja) + '</b></p><div class="rejilla r3"><div class="tarjeta kpi"><span class="etq">Nuevos</span><span class="val">' + nuevos +
            '</span></div><div class="tarjeta kpi"><span class="etq">Se actualizan</span><span class="val">' + act + '</span></div><div class="tarjeta kpi"><span class="etq">Columnas reconocidas</span><span class="val">' + Object.keys(idx).length + '</span></div></div>' +
            (sinFecha ? '<div class="alerta aviso"><span><b>' + sinFecha + ' retirado(s) sin fecha de retiro.</b> Puedes completarla luego en la ficha de cada uno.</span></div>' : '') +
            '<p class="suave peq">Los trabajadores se identifican por su CI: si ya existe, se actualizan sus datos; si no, se crea. Revisa después el sueldo básico de cada persona.</p>',
            [{ texto: 'Cancelar', clase: 'btn btn-fantasma' }, { texto: 'Importar', clase: 'btn btn-primario', accion: function () {
              lista.forEach(function (d) {
                var ex = D.empleadoPorCi(d.ci, emp.id);
                D.guardarEmpleado(Object.assign(ex || { empresaId: emp.id, afpCod: '3', aportaAfp: '1', tipoAsegurado: 'D' }, d));
              });
              App.refrescar(); U.aviso('Personal importado: ' + lista.length);
            } }]);
        } catch (err) { U.modal('No se pudo importar', '<div class="alerta error">' + e(err.message) + '</div>'); }
      };
      lector.readAsArrayBuffer(f);
    };
    inp.click();
  }

  /* =========================================================
     PLANILLA DEL MES
     ========================================================= */
  var periodoVista = null;
  var COLS_EDIT = [
    ['dias', 'Días', 'dias'], ['horasExtra', 'HE cant.'], ['bonoProduccion', 'Bono prod.'], ['dominicales', 'Dominicales'], ['otrosBonos', 'Otros bonos'],
    ['facturasF110', 'Facturas F-110'], ['anticipos', 'Anticipos'], ['otrosDescuentos', 'Otros descuentos']
  ];

  /* Columnas de la planilla: [clave, título, destacada] */
  var COLS_PL = [['nombre', 'Trabajador'], ['basico', 'Básico'], ['dias', 'Días'], ['salarioGanado', 'Salario ganado'], ['horasExtra', 'Cantidad'], ['montoHorasExtra', 'Monto'],
    ['horasNocturnas', 'Cantidad'], ['montoNocturno', 'Monto'], ['bonoAntiguedad', 'Antigüedad'], ['otrosBonos', 'Otros bonos'], ['totalGanado', 'Total ganado', true], ['afp', 'AFP'], ['ans', 'ANS'], ['rcIva', 'RC-IVA <span title="Facturas presentadas en el F-110">(Fact.)</span>'],
    ['anticipos', 'Anticipos'], ['otrosDescuentos', 'Otros desc.'], ['totalDescuentos', 'Total desc.'], ['liquido', 'Líquido pagable', true], ['patronal', 'Patronal']];
  var filtrosPl = {}; // filtros de cada planilla (solo en esta pantalla; no cambian la planilla)
  function numColPl(x, c) { return c === 'patronal' ? x.r.cajaSalud + x.r.gestoraPatronal : Calc.num(x.r[c]); }
  function valorColPl(x, c) {
    if (c === 'nombre') return U.nombreCompleto(x.emp);
    if (c === 'cargo') return String(x.emp.cargo || '').trim();
    if (c === 'grupo') return x.grupo || '';
    if (c === 'dias') return String(numColPl(x, c));
    if (c === 'horasExtra' || c === 'horasNocturnas') return Calc.textoHoras(numColPl(x, c));
    return bs(numColPl(x, c));
  }
  function pasaFiltroPl(x, filtros) {
    for (var c in filtros) {
      var esTexto = c === 'nombre' || c === 'cargo' || c === 'grupo';
      if (!pasaFiltro(filtros[c], esTexto ? valorColPl(x, c) : '', esTexto ? 0 : numColPl(x, c))) return false;
    }
    return true;
  }
  /* Aplica los filtros de la planilla sin volver a dibujar la pantalla (el menú queda abierto) */
  function refrescarFiltroPl(cont, p) {
    var calc = D.calcularPlanilla(p), filtros = filtrosPl[p.id] || {}, vis = 0;
    calc.filas.forEach(function (x) { var tr = U.$('#tPl tr[data-i="' + x.idx + '"]', cont), ok = pasaFiltroPl(x, filtros); if (tr) tr.hidden = !ok; if (ok) vis++; });
    var ord = (p.orden || 'nombre-asc').split('-');
    U.$$('#tPl th[data-col]', cont).forEach(function (th) {
      var c = th.dataset.col, f = c === 'nombre' ? !!(filtros.nombre || filtros.grupo || filtros.cargo) : !!filtros[c], emb = U.$('.tit-embudo', th);
      if (emb) emb.classList.toggle('activo', f);
      th.classList.toggle('activo', f || ord[0] === c || (c === 'nombre' && (ord[0] === 'apellido' || ord[0] === 'grupo')));
    });
    var hay = Object.keys(filtros).length > 0;
    U.$('#avisoFiltroPl', cont).innerHTML = hay ? '<div class="alerta aviso" style="margin-bottom:10px;align-items:center"><span><b>Filtro activo:</b> se ven <b>' + vis + '</b> de ' + calc.filas.length + ' personas. Los archivos y el pago siguen incluyendo a todos.</span><button class="btn btn-sm" id="quitarFiltrosPl" style="margin-left:auto">Quitar filtros</button></div>' : '';
    var bqf = U.$('#quitarFiltrosPl', cont); if (bqf) bqf.onclick = function () { filtrosPl[p.id] = {}; cerrarMenuColumna(); refrescarFiltroPl(cont, p); };
    pintarTotales(cont, calc);
  }
  /* Ordena las filas de la planilla (este orden se usa también en el banco, las boletas y las entidades) */
  function ordenarPlanillaPor(p, orden) {
    var campo = orden.split('-')[0];
    if (campo === 'nombre' || campo === 'apellido' || campo === 'grupo') { D.ordenarPlanilla(p, orden, compararPor(orden)); return; }
    var sentido = /desc$/.test(orden) ? -1 : 1, porId = {};
    D.calcularPlanilla(p).filas.forEach(function (x) { porId[x.fila.empleadoId] = x; });
    var nom = function (f) { var x = porId[f.empleadoId]; return x ? U.sinAcentos(U.nombreCompleto(x.emp)).toLowerCase() : '~'; };
    p.filas.sort(function (a, b) {
      var xa = porId[a.empleadoId], xb = porId[b.empleadoId];
      if (!xa || !xb) return xa ? -1 : xb ? 1 : 0;
      return (numColPl(xa, campo) - numColPl(xb, campo)) * sentido || nom(a).localeCompare(nom(b), 'es');
    });
    p.orden = orden; D.guardarPlanilla(p);
  }

  V.planilla = function (cont, idPlanilla) {
    var emp = D.empresaActiva(); if (!emp) { cont.innerHTML = sinEmpresa(); return; }
    var p = idPlanilla ? D.planilla(idPlanilla) : null;
    if (p) periodoVista = { anio: p.anio, mes: p.mes };
    if (!periodoVista) periodoVista = periodoSugerido();
    if (!p) p = D.planillaDe(emp.id, periodoVista.anio, periodoVista.mes);

    var h = '<div class="tarjeta-cab"><div><span class="kicker">' + e(emp.razonSocial) + '</span><h2 style="font-size:30px">Planilla de sueldos</h2></div>' +
      '<div class="acciones"><select id="selMes" aria-label="Mes" style="width:150px">' + opcionesMes(periodoVista.mes) + '</select><select id="selAnio" aria-label="Año" style="width:96px">' + opcionesAnio(periodoVista.anio) + '</select></div></div>';

    if (!p) {
      var activos = D.empleados().filter(function (k) { return Calc.diasSugeridos(k, periodoVista.anio, periodoVista.mes) > 0 && !(k.estado === 'RETIRADO' && !k.fechaRetiro); });
      h += '<div class="tarjeta vacio"><img src="assets/fotos/pitagoras-muestra-sistema.jpg" alt=""><h3>Planilla de ' + nombrePeriodo(periodoVista) + '</h3>' +
        '<p>Se incluirán <b>' + activos.length + '</b> trabajador(es) que corresponden a este mes, con los días calculados según su fecha de ingreso o retiro.</p>' +
        (activos.length ? '<button class="btn btn-primario" id="crearPl">' + ic('mas') + 'Crear planilla</button>' : '<a class="btn btn-primario" href="#/personal">Registrar personal</a>') + '</div>';
      cont.innerHTML = h;
      ligarPeriodo(cont);
      var bc = U.$('#crearPl', cont);
      if (bc) bc.onclick = function () {
        var nueva = {
          empresaId: emp.id, anio: periodoVista.anio, mes: periodoVista.mes, estado: 'borrador', creada: new Date().toISOString(),
          fechaPago: U.hoyIso(), glosa: 'Sueldo ' + Calc.MESES[periodoVista.mes - 1] + ' ' + periodoVista.anio,
          filas: activos.map(function (k) { return { empleadoId: k.id, dias: '', horasExtra: 0, bonoProduccion: 0, dominicales: 0, otrosBonos: 0, facturasF110: 0, anticipos: 0, otrosDescuentos: 0 }; })
        };
        D.guardarPlanilla(nueva); location.hash = '#/planilla/' + nueva.id;
      };
      return;
    }

    var cerrada = p.estado === 'cerrada';
    var calc = D.calcularPlanilla(p);
    var filtros = filtrosPl[p.id] || (filtrosPl[p.id] = {});
    h += '<div class="tarjeta" style="margin-bottom:16px;padding:14px 18px"><div class="acciones" style="justify-content:space-between">' +
      '<div class="acciones"><span class="etiqueta ' + p.estado + '">' + (cerrada ? 'Cerrada' : 'Borrador') + '</span>' +
      '<label class="campo" style="flex-direction:row;align-items:center;gap:8px">Fecha de pago <input type="date" id="fPago" value="' + e(p.fechaPago || '') + '" style="width:160px"' + (cerrada ? ' disabled' : '') + '></label>' +
      '<label class="campo" style="flex-direction:row;align-items:center;gap:8px">Glosa <input id="fGlosa" value="' + e(p.glosa || '') + '" style="width:220px"' + (cerrada ? ' disabled' : '') + '></label></div>' +
      '<div class="acciones">' +
      (cerrada ? '<button class="btn" id="reabrir">' + ic('editar') + 'Reabrir</button>' :
        '<button class="btn" id="limpiarPl" title="Borra lo escrito en la planilla">' + ic('borrar') + 'Limpiar</button><button class="btn" id="datosCliente">' + ic('subir') + 'Datos del cliente</button><button class="btn" id="agregar">' + ic('mas') + 'Agregar / quitar personal</button><button class="btn btn-primario" id="cerrar">' + ic('candado') + 'Cerrar planilla</button>') +
      '<button class="btn" id="btnGrupos" title="Separar al personal por grupo (ej. Yango y Junkers) para ver subtotales">' + ic('personal') + 'Grupos</button>' +
      '<button class="btn" id="irGenerar">' + ic('generar') + 'Generar archivos</button></div></div>' +
      (cerrada ? '<p class="suave peq" style="margin-top:8px">La planilla está cerrada: los montos quedan fijos aunque luego cambien los datos del personal o la configuración. Reábrela si necesitas corregir algo.</p>' :
        '<p class="suave peq" style="margin-top:8px">Escribe en las casillas verdes; todo se calcula y se guarda solo. Haz clic en un nombre para ver el detalle del cálculo. Deja "Días" vacío para que el sistema los calcule por fecha de ingreso/retiro. Horas con minutos: escribe <b>15:20</b> (15 horas y 20 minutos). Las horas extra hechas entre las 20:00 y las 06:00 van en <b>Horas extra nocturnas</b> (no en Horas extra).</p>') + '</div>';

    h += '<div id="avisoFiltroPl"></div>';
    h += '<div class="tabla-caja" style="max-height:68vh"><table class="tabla" id="tPl"><thead>' +
      '<tr class="grupo-cab"><th class="fija"></th><th colspan="3">Haber</th><th colspan="2">Horas extra</th><th colspan="2" title="Horas extra hechas entre las 20:00 y las 06:00">Horas extra nocturnas</th><th colspan="2">Bonos</th><th></th><th colspan="6">Descuentos</th><th></th><th></th></tr>' +
      '<tr>' + COLS_PL.map(function (c) {
        var ord = (p.orden || 'nombre-asc').split('-'), act = ord[0] === c[0] || (c[0] === 'nombre' && (ord[0] === 'apellido' || ord[0] === 'grupo'));
        var filtrado = c[0] === 'nombre' ? !!(filtros.nombre || filtros.grupo || filtros.cargo) : !!filtros[c[0]];
        return '<th class="ordenable ' + (c[0] === 'nombre' ? 'fija' : 'num') + (c[2] ? ' destacado' : '') + (act || filtrado ? ' activo' : '') + '" data-col="' + c[0] + '" title="Ordenar y filtrar">' +
          tituloCol(c[1], act && ord[0] !== 'grupo', ord[1] === 'desc', filtrado) + '</th>';
      }).join('') + '</tr></thead><tbody>';
    calc.filas.forEach(function (x) {
      var f = x.fila, r = x.r, k = x.emp, i = x.idx;
      var inp = function (campoN, cls) {
        var v = f[campoN];
        if (campoN === 'dias' && (v === '' || v === undefined || v === null)) return '<input class="dias" data-i="' + i + '" data-c="dias" placeholder="' + r.dias + '" aria-label="Días"' + (cerrada ? ' disabled' : '') + '>';
        var esHoras = campoN === 'horasExtra' || campoN === 'horasNocturnas';
        var conValor = esHoras ? Calc.horas(v) : Calc.num(v);
        return '<input class="' + (cls || '') + '" data-i="' + i + '" data-c="' + campoN + '" value="' + (conValor ? e(String(v)) : '') + '" placeholder="0"' + (esHoras ? ' title="' + (campoN === 'horasExtra' ? 'Horas extra' : 'Horas extra nocturnas (hechas entre 20:00 y 06:00)') + '. Con minutos escribe 15:20 (15 horas y 20 minutos)"' : ' inputmode="decimal"') + ' aria-label="' + campoN + '"' + (cerrada ? ' disabled' : '') + '>';
      };
      h += '<tr data-i="' + i + '"' + (pasaFiltroPl(x, filtros) ? '' : ' hidden') + '><td class="nombre fija"><a href="#" data-det="' + i + '">' + e(nombreSegunOrden(k, p.orden)) + '</a><div class="suave peq" style="font-weight:400">' + e(k.cargo || '') + (x.grupo ? ' <span class="etiqueta etiqueta-grupo">' + e(x.grupo) + '</span>' : '') + (f.pagoEfectivo ? ' <span class="etiqueta" title="Se pagó en efectivo: no va en el archivo del banco">Efectivo</span>' : '') + '</div></td>' +
        '<td class="num">' + bs(r.basico) + '</td><td class="num">' + inp('dias', 'dias') + '</td><td class="num" data-o="salarioGanado">' + bs(r.salarioGanado) + '</td>' +
        '<td class="num">' + inp('horasExtra', 'dias') + '</td><td class="num" data-o="montoHorasExtra">' + bs(r.montoHorasExtra) + '</td>' +
        '<td class="num">' + inp('horasNocturnas', 'dias') + '</td><td class="num" data-o="montoNocturno">' + bs(r.montoNocturno) + '</td>' +
        '<td class="num" data-o="bonoAntiguedad" title="' + r.anios + ' año(s) · ' + r.pctAntiguedad + '%">' + bs(r.bonoAntiguedad) + '</td>' +
        '<td class="num">' + inp('otrosBonos') + '</td>' +
        '<td class="num destacado" data-o="totalGanado"><b>' + bs(r.totalGanado) + '</b></td><td class="num" data-o="afp">' + bs(r.afp) + '</td><td class="num" data-o="ans">' + bs(r.ans) + '</td>' +
        '<td class="num"><span data-o="rcIva">' + bs(r.rcIva) + '</span> ' + inp('facturasF110') +
        '<button type="button" class="clip-f110' + ((f.f110 || []).length ? ' con' : '') + '" data-f110="' + i + '" title="' + ((f.f110 || []).length ? (f.f110.length + ' F-110 adjunto(s): ver o agregar') : 'Adjuntar el F-110 del trabajador') + '" aria-label="Formularios F-110">' +
        '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M21 11.5l-8.6 8.6a5.5 5.5 0 0 1-7.8-7.8l8.6-8.6a3.7 3.7 0 0 1 5.2 5.2l-8.6 8.6a1.8 1.8 0 0 1-2.6-2.6l7.9-7.9"/></svg>' +
        ((f.f110 || []).length ? '<span>' + f.f110.length + '</span>' : '') + '</button></td><td class="num">' + inp('anticipos') + '</td><td class="num">' + inp('otrosDescuentos') + '</td>' +
        '<td class="num" data-o="totalDescuentos">' + bs(r.totalDescuentos) + '</td><td class="num destacado" data-o="liquido"><b>' + bs(r.liquido) + '</b></td>' +
        '<td class="num suave" data-o="patronal">' + bs(r.cajaSalud + r.gestoraPatronal) + '</td></tr>';
    });
    h += '</tbody><tfoot id="pieTot"></tfoot></table></div>';
    cont.innerHTML = h;
    ligarPeriodo(cont);
    refrescarFiltroPl(cont, p);

    U.$$('[data-det]', cont).forEach(function (a) { a.onclick = function (ev) { ev.preventDefault(); detalleFila(p, +a.dataset.det); }; });
    U.$$('[data-f110]', cont).forEach(function (b) { b.onclick = function () { F110.abrir(p, +b.dataset.f110, function () { App.refrescar(); }); }; });
    U.$$('#tPl th[data-col]', cont).forEach(function (th) {
      th.onclick = function () {
        var c = th.dataset.col, cf = D.calcularPlanilla(p), secciones;
        var ordenes = c === 'nombre'
          ? [['nombre-asc', 'Nombre A → Z'], ['nombre-desc', 'Nombre Z → A'], ['apellido-asc', 'Apellido A → Z'], ['apellido-desc', 'Apellido Z → A']].concat(cf.filas.some(function (x) { return x.grupo; }) ? [['grupo-asc', 'Por grupo']] : [])
          : [[c + '-asc', 'Menor a mayor'], [c + '-desc', 'Mayor a menor']];
        if (c === 'nombre') {
          secciones = [];
          /* Primero el grupo (lo más usado), luego persona y cargo: cada uno en su pestaña */
          if (cf.filas.some(function (x) { return x.grupo; })) secciones.push({ clave: 'grupo', titulo: 'Grupo', tipo: 'texto', valores: cf.filas.map(function (x) { return valorColPl(x, 'grupo'); }), estado: filtros.grupo || null });
          secciones.push({ clave: 'nombre', titulo: 'Persona', tipo: 'texto', valores: cf.filas.map(function (x) { return valorColPl(x, 'nombre'); }), estado: filtros.nombre || null });
          secciones.push({ clave: 'cargo', titulo: 'Cargo', tipo: 'texto', valores: cf.filas.map(function (x) { return valorColPl(x, 'cargo'); }), estado: filtros.cargo || null });
        } else secciones = [{ clave: c, titulo: th.textContent.trim(), tipo: 'num', estado: filtros[c] || null }];
        menuColumna(th, {
          ordenes: ordenes, ordenActual: p.orden || 'nombre-asc',
          alOrdenar: function (o) { ordenarPlanillaPor(p, o); App.refrescar(); },
          secciones: secciones,
          alCambiar: function (clave, est) { if (est) filtros[clave] = est; else delete filtros[clave]; refrescarFiltroPl(cont, p); }
        });
      };
    });
    U.$('#btnGrupos', cont).onclick = function () { gruposPlanilla(p); };
    /* Generar archivos: primero se pregunta si todo está bien (RC-IVA, facturas, saldos a favor…) */
    U.$('#irGenerar', cont).onclick = function () {
      var ir = function () { location.hash = '#/generar/' + p.id; };
      U.modal('¿Está todo bien en la planilla de ' + nombrePeriodo(p) + '?',
        (cerrada ? '<p>La planilla está <b>cerrada</b>. Si algo está mal, elige «Volver a revisar» y usa «Reabrir» para corregirlo antes de generar los archivos.</p>'
          : '<p>La planilla está en <b>borrador</b>. Revisa los datos antes de generar los archivos para el banco, el Ministerio y las boletas.</p>') + htmlRevision(p),
        [{ texto: 'Volver a revisar', clase: 'btn btn-fantasma' }, { texto: 'Sí, generar archivos', clase: 'btn btn-primario', accion: ir }], { ancho: true });
    };
    if (!cerrada) {
      U.$$('#tPl input', cont).forEach(function (inp) {
        inp.addEventListener('input', function () {
          var i = +inp.dataset.i, c = inp.dataset.c;
          p.filas[i][c] = c === 'dias' && inp.value.trim() === '' ? '' : inp.value.trim();
          D.guardarPlanilla(p);
          var nc = D.calcularPlanilla(p);
          var x = nc.filas.find(function (k) { return k.idx === i; }), tr = U.$('tr[data-i="' + i + '"]', cont);
          U.$$('[data-o]', tr).forEach(function (td) {
            var k = td.dataset.o, v = k === 'patronal' ? x.r.cajaSalud + x.r.gestoraPatronal : x.r[k];
            td.innerHTML = (k === 'totalGanado' || k === 'liquido') ? '<b>' + bs(v) + '</b>' : bs(v);
          });
          if (c !== 'dias') { var d = U.$('input[data-c="dias"]', tr); if (d && d.value === '') d.placeholder = x.r.dias; }
          pintarTotales(cont, nc);
        });
        inp.addEventListener('keydown', function (ev) {
          if (ev.key === 'Enter' || ev.key === 'ArrowDown' || ev.key === 'ArrowUp') {
            ev.preventDefault();
            var col = U.$$('#tPl input[data-c="' + inp.dataset.c + '"]', cont).filter(function (k) { return !k.closest('tr').hidden; }), pos = col.indexOf(inp);
            var sig = col[pos + (ev.key === 'ArrowUp' ? -1 : 1)];
            if (sig) { sig.focus(); sig.select(); }
          }
        });
      });
      U.$('#fPago', cont).onchange = function (ev) { p.fechaPago = ev.target.value; D.guardarPlanilla(p); };
      U.$('#fGlosa', cont).onchange = function (ev) { p.glosa = ev.target.value; D.guardarPlanilla(p); };
      U.$('#agregar', cont).onclick = function () { gestionarFilas(p); };
      U.$('#datosCliente', cont).onclick = function () { datosCliente(p); };
      U.$('#limpiarPl', cont).onclick = function () {
        U.modal('Limpiar planilla de ' + nombrePeriodo(p),
          '<p>Se borrará todo lo escrito en la planilla: <b>días</b> (vuelven al cálculo automático), <b>horas extra</b>, <b>horas extra nocturnas</b>, <b>otros bonos</b>, <b>facturas F-110</b>, <b>anticipos</b> y <b>otros descuentos</b>.</p>' +
          '<p class="suave">El personal de la planilla, la fecha de pago y la glosa se mantienen.</p>',
          [{ texto: 'Cancelar', clase: 'btn btn-fantasma' }, { texto: 'Limpiar', clase: 'btn btn-peligro', accion: function () {
            p.filas.forEach(function (f) {
              f.dias = ''; f.horasExtra = 0; f.horasNocturnas = 0; f.bonoProduccion = 0; f.dominicales = 0; f.otrosBonos = 0; f.facturasF110 = 0; f.anticipos = 0; f.otrosDescuentos = 0; delete f.f110;
            });
            D.guardarPlanilla(p); App.refrescar(); U.aviso('Planilla limpia');
          } }]);
      };
      U.$('#cerrar', cont).onclick = function () {
        U.modal('Cerrar planilla de ' + nombrePeriodo(p), '<p>Al cerrar, los montos de esta planilla quedan guardados tal como están (aunque después cambie el sueldo de alguien o la configuración).</p>' + htmlRevision(p),
          [{ texto: 'Volver a revisar', clase: 'btn btn-fantasma' }, { texto: 'Sí, está todo bien: cerrar', clase: 'btn btn-primario', accion: function () {
            D.calcularPlanilla(p).filas.forEach(function (x) { if (x.saldoAuto) { x.fila.saldoRcIvaAnterior = x.r.rcIvaDetalle.saldoAnterior; x.fila.saldoRcIvaAuto = true; } });
            p.filas.forEach(function (f) { var em = D.empleado(f.empleadoId); if (em) { f.empleado = JSON.parse(JSON.stringify(em)); f.grupo = String(em.grupo || '').trim(); } });
            p.configUsada = JSON.parse(JSON.stringify(D.config()));
            p.estado = 'cerrada'; p.cerrada = new Date().toISOString();
            D.guardarPlanilla(p); App.refrescar(); U.aviso('Planilla cerrada');
          } }]);
      };
    } else {
      U.$('#reabrir', cont).onclick = function () {
        U.confirmar('Reabrir planilla', 'La planilla volverá a borrador y se recalculará con los datos y la configuración actuales.', 'Reabrir', function () {
          p.filas.forEach(function (f) { if (f.saldoRcIvaAuto) { delete f.saldoRcIvaAnterior; delete f.saldoRcIvaAuto; } });
          p.estado = 'borrador'; delete p.configUsada; D.guardarPlanilla(p); App.refrescar();
        });
      };
    }
  };

  /* Resumen para revisar antes de cerrar o generar archivos: totales, quién paga RC-IVA y recordatorios
     (facturas F-110 y saldos a favor se olvidan fácil: en noviembre 2026 se retuvo RC-IVA a quien tenía crédito a favor). */
  function htmlRevision(p) {
    var c = D.calcularPlanilla(p);
    var conRc = c.filas.filter(function (x) { return x.r.rcIva > 0; });
    var conSaldo = c.filas.filter(function (x) { return x.r.rcIvaDetalle.saldoAnterior > 0 || x.r.rcIvaDetalle.saldoFavor > 0; });
    var faltan = c.filas.filter(function (x) { return !x.emp.cuenta || !x.emp.cua; }).map(function (x) { return U.nombreCompleto(x.emp); });
    return '<div class="detalle-calc"><span>Personas en la planilla</span><b class="num">' + c.filas.length + '</b><span>Total ganado</span><b class="num">' + bs(c.totales.totalGanado) + '</b>' +
      '<span>Total descuentos</span><b class="num">' + bs(c.totales.totalDescuentos) + '</b><span class="tot">Líquido pagable</span><span class="tot num">Bs ' + bs(c.totales.liquido) + '</span></div>' +
      '<h4 style="margin:16px 0 6px">RC-IVA que se va a descontar</h4>' +
      (conRc.length ? '<table class="tabla"><thead><tr><th>Trabajador</th><th class="num">RC-IVA</th><th class="num">Facturas F-110</th></tr></thead><tbody>' +
        conRc.map(function (x) { return '<tr><td class="nombre">' + e(U.nombreCompleto(x.emp)) + '</td><td class="num">' + bs(x.r.rcIva) + '</td><td class="num">' + (Calc.num(x.fila.facturasF110) ? bs(x.fila.facturasF110) : '<span class="suave">—</span>') + '</td></tr>'; }).join('') +
        '</tbody></table>' : '<p class="suave">A nadie se le descuenta RC-IVA este mes.</p>') +
      (conSaldo.length ? '<h4 style="margin:16px 0 6px">Con saldo a favor de RC-IVA</h4><table class="tabla"><thead><tr><th>Trabajador</th><th class="num">Saldo del mes anterior</th><th class="num">RC-IVA</th><th class="num">Saldo para el mes siguiente</th></tr></thead><tbody>' +
        conSaldo.map(function (x) { var d = x.r.rcIvaDetalle; return '<tr><td class="nombre">' + e(U.nombreCompleto(x.emp)) + '</td><td class="num">' + bs(d.saldoAnterior) + '</td><td class="num">' + bs(x.r.rcIva) + '</td><td class="num">' + bs(d.saldoFavor) + '</td></tr>'; }).join('') +
        '</tbody></table>' : '') +
      '<div class="alerta aviso" style="margin-top:12px"><span><b>Antes de seguir, revisa:</b><br>• ¿Alguien presentó facturas (Form. 110) o tiene <b>crédito fiscal / saldo a favor</b> de RC-IVA? Si es así, no se le debe descontar.<br>' +
      '• Horas extra, días trabajados, anticipos y otros descuentos.</span></div>' +
      (faltan.length ? '<div class="alerta aviso"><span><b>Ojo:</b> a ' + faltan.length + ' persona(s) les falta la cuenta bancaria o el CUA: ' + e(faltan.join(', ')) + '.</span></div>' : '');
  }

  function ligarPeriodo(cont) {
    var cambiar = function () {
      periodoVista = { anio: +U.$('#selAnio', cont).value, mes: +U.$('#selMes', cont).value };
      if (location.hash !== '#/planilla') location.hash = '#/planilla'; else App.refrescar();
    };
    U.$('#selMes', cont).onchange = cambiar; U.$('#selAnio', cont).onchange = cambiar;
  }

  function pintarTotales(cont, calc) {
    var grupos = D.porGrupo(calc);
    var vis = U.$$('#tPl tbody tr[data-i]', cont).filter(function (tr) { return !tr.hidden; }).map(function (tr) { return +tr.dataset.i; });
    var filtrada = vis.length < calc.filas.length ? calc.filas.filter(function (x) { return vis.indexOf(x.idx) >= 0; }) : null;
    U.$('#pieTot', cont).innerHTML = (filtrada ? '<tr class="subtotal filtrado">' + celdasTotales(Calc.totalizar(filtrada.map(function (x) { return x.r; })), 'Filtrado · ' + filtrada.length + ' de ' + calc.filas.length) + '</tr>' : '') + grupos.map(function (g) {
      return '<tr class="subtotal">' + celdasTotales(g.totales, 'Subtotal ' + e(g.grupo) + ' · ' + g.filas.length) + '</tr>';
    }).join('') + '<tr id="filaTot">' + celdasTotales(calc.totales, 'TOTAL · ' + calc.filas.length + ' persona(s)') + '</tr>';
  }
  function celdasTotales(t, etiquetaFila) {
    return '<td class="fija">' + etiquetaFila + '</td><td class="num">' + bs(t.basico) + '</td><td></td><td class="num">' + bs(t.salarioGanado) +
      '</td><td class="num">' + Calc.textoHoras(t.horasExtra) + '</td><td class="num">' + bs(t.montoHorasExtra) + '</td><td class="num">' + Calc.textoHoras(t.horasNocturnas) + '</td><td class="num">' + bs(t.montoNocturno) + '</td><td class="num">' + bs(t.bonoAntiguedad) + '</td><td class="num">' + bs(t.otrosBonos) + '</td><td class="num destacado">' + bs(t.totalGanado) + '</td><td class="num">' + bs(t.afp) + '</td><td class="num">' + bs(t.ans) + '</td><td class="num">' + bs(t.rcIva) +
      '</td><td class="num">' + bs(t.anticipos) + '</td><td class="num">' + bs(t.otrosDescuentos) + '</td><td class="num">' + bs(t.totalDescuentos) + '</td><td class="num destacado">' + bs(t.liquido) + '</td><td class="num">' + bs(t.cajaSalud + t.gestoraPatronal) + '</td>';
  }

  /* Lista de grupos ya usados, para sugerirlos al escribir */
  function listaGrupos() {
    var emp = D.empresaActiva();
    return '<datalist id="listaGrupos">' + (emp ? D.grupos(emp.id) : []).map(function (g) { return '<option value="' + e(g) + '">'; }).join('') + '</datalist>';
  }

  /* Ventana «Grupos»: asignar a cada persona su grupo (ej. Yango, Junkers). Solo sirve para separar
     subtotales y reportes: el pago sigue siendo una sola planilla y no cambia ningún monto. */
  function gruposPlanilla(p) {
    var calc = D.calcularPlanilla(p), cerrada = p.estado === 'cerrada';
    var filas = calc.filas.map(function (x) {
      return '<tr><td><input type="checkbox" data-marca="' + x.idx + '" aria-label="Marcar"></td><td class="nombre">' + e(U.nombreCompleto(x.emp)) + '<div class="suave peq" style="font-weight:400">' + e(x.emp.cargo || '') + '</div></td>' +
        '<td><input data-grupo="' + x.idx + '" value="' + e(x.grupo) + '" list="listaGrupos" autocomplete="off" placeholder="Sin grupo" style="width:200px"></td></tr>';
    }).join('');
    var html = '<p>Escribe el grupo de cada persona (por ejemplo <b>Yango</b> o <b>Junkers</b>). Se sigue pagando en <b>una sola planilla</b>: los grupos solo sirven para ver subtotales en la planilla y en los reportes.</p>' +
      '<div class="acciones" style="margin:12px 0"><label class="campo" style="flex-direction:row;align-items:center;gap:8px">Poner a las personas marcadas: <input id="grupoMasivo" list="listaGrupos" autocomplete="off" placeholder="Ej. Yango" style="width:180px"></label>' +
      '<button class="btn" id="aplicarGrupo" type="button">Aplicar</button><button class="btn btn-fantasma" id="marcarTodos" type="button">Marcar todos</button></div>' +
      listaGrupos() +
      '<div class="tabla-caja" style="max-height:52vh"><table class="tabla"><thead><tr><th></th><th>Trabajador</th><th>Grupo</th></tr></thead><tbody>' + filas + '</tbody></table></div>' +
      (cerrada ? '<p class="suave peq" style="margin-top:8px">La planilla está cerrada: los montos no cambian, solo se actualiza el grupo para los reportes.</p>' : '');
    var mG = U.modal('Grupos de la planilla de ' + nombrePeriodo(p), html, [
      { texto: 'Cancelar', clase: 'btn btn-fantasma' },
      { texto: 'Guardar grupos', clase: 'btn btn-primario', accion: function (m) {
        var cambios = 0;
        U.$$('input[data-grupo]', m).forEach(function (inp) {
          var i = +inp.dataset.grupo, f = p.filas[i], g = inp.value.trim().replace(/\s+/g, ' ');
          /* Se usa la misma forma de escribir si el grupo ya existe (yango → Yango) */
          var igual = D.grupos(p.empresaId).find(function (k) { return k.toLowerCase() === g.toLowerCase(); }); if (igual) g = igual;
          var em = D.empleado(f.empleadoId);
          if (em && String(em.grupo || '') !== g) { em.grupo = g; D.guardarEmpleado(em); cambios++; }
          if (cerrada && f.grupo !== g) { f.grupo = g; cambios++; }
        });
        if (cerrada) D.guardarPlanilla(p);
        App.refrescar(); U.aviso(cambios ? 'Grupos guardados' : 'No hubo cambios');
      } }
    ], { ancho: true });
    var m = mG.el;
    U.$('#marcarTodos', m).onclick = function () {
      var cajas = U.$$('input[data-marca]', m), todas = cajas.every(function (c) { return c.checked; });
      cajas.forEach(function (c) { c.checked = !todas; });
    };
    U.$('#aplicarGrupo', m).onclick = function () {
      var g = U.$('#grupoMasivo', m).value.trim(), n = 0;
      U.$$('input[data-marca]', m).forEach(function (c) { if (c.checked) { U.$('input[data-grupo="' + c.dataset.marca + '"]', m).value = g; c.checked = false; n++; } });
      U.aviso(n ? 'Grupo puesto a ' + n + ' persona(s). Falta «Guardar grupos».' : 'Marca primero a las personas', n ? '' : 'error');
    };
  }

  function detalleFila(p, i) {
    var c = D.calcularPlanilla(p), x = c.filas.find(function (k) { return k.idx === i; }), r = x.r, d = r.rcIvaDetalle, cfg = c.cfg;
    var l = function (a, b, tot) { return '<span class="' + (tot ? 'tot' : '') + '">' + a + '</span><span class="num ' + (tot ? 'tot' : '') + '">' + b + '</span>'; };
    var html = '<div class="rejilla r2"><div><h4 class="kicker" style="margin-bottom:8px">Ingresos</h4><div class="detalle-calc">' +
      l('Sueldo básico', bs(r.basico)) + l('Días pagados', r.dias) + l('Salario ganado (básico ÷ 30 × días)', bs(r.salarioGanado)) +
      l('Antigüedad: ' + r.anios + ' año(s) → ' + r.pctAntiguedad + '% de ' + cfg.antiguedadBaseSMN + ' SMN', bs(r.bonoAntiguedad)) +
      l('Horas extra: ' + Calc.textoHoras(r.horasExtra) + ' h × ' + bs(r.valorHoraExtra) + ' (recargo ' + r.recargoHoraExtra + '%' + (x.grupo && r.recargoHoraExtra !== Calc.num(cfg.recargoHoraExtra) ? ', grupo ' + e(x.grupo) : '') + ')', bs(r.montoHorasExtra)) +
      (r.montoNocturno ? l('Horas extra nocturnas: ' + Calc.textoHoras(r.horasNocturnas) + ' h × ' + bs(r.valorHoraNocturna) + ' (hora extra ' + bs(r.valorHoraExtra) + ' + ' + r.recargoNocturno + '% de la hora normal ' + bs(r.valorHora) + ')', bs(r.montoNocturno)) : '') +
      (r.bonoProduccion ? l('Bono producción', bs(r.bonoProduccion)) : '') + (r.dominicales ? l('Dominicales', bs(r.dominicales)) : '') + l('Otros bonos', bs(r.otrosBonos)) + l('TOTAL GANADO', bs(r.totalGanado), true) + '</div></div>' +
      '<div><h4 class="kicker" style="margin-bottom:8px">Descuentos</h4><div class="detalle-calc">' +
      l('AFP ' + cfg.afpLaboral + '%', bs(r.afp)) + l('Aporte Nacional Solidario', bs(r.ans)) + l('RC-IVA', bs(r.rcIva)) + l('Anticipos', bs(r.anticipos)) + l('Otros descuentos', bs(r.otrosDescuentos)) +
      l('TOTAL DESCUENTOS', bs(r.totalDescuentos), true) + l('LÍQUIDO PAGABLE', bs(r.liquido), true) + '</div></div></div>' +
      '<div class="tarjeta" style="padding:14px"><h4 class="kicker" style="margin-bottom:8px">Cálculo del RC-IVA</h4><div class="detalle-calc">' +
      l('Total ganado − AFP − ANS', bs(d.neto)) + l('(−) Mínimo no imponible (' + cfg.rcIvaMinNoImponibleSMN + ' SMN)', bs(d.minimo)) + l('Sujeto a impuesto', bs(d.sujeto)) +
      l('Impuesto 13%', bs(d.impuesto)) + l('(−) 13% de ' + cfg.rcIvaCreditoSMN + ' SMN', bs(d.creditoSMN)) + l('(−) 13% de facturas F-110', bs(d.creditoFacturas)) +
      l('(−) Saldo a favor del mes anterior' + (d.saldoAnterior ? (x.saldoAuto || x.fila.saldoRcIvaAuto ? ' (pasó solo del mes anterior)' : ' (escrito a mano)') : ''), bs(d.saldoAnterior)) +
      l('RC-IVA a retener', bs(d.aPagar), true) + l('Saldo a favor para el mes siguiente', bs(d.saldoFavor)) + '</div>' +
      (p.estado !== 'cerrada' ? '<label class="campo" style="margin-top:10px">Saldo a favor del mes anterior (Bs)<input type="number" step="0.01" inputmode="decimal" id="saldoRcMan" value="' + (x.saldoAuto ? '' : e(x.fila.saldoRcIvaAnterior === undefined || x.fila.saldoRcIvaAnterior === null ? '' : x.fila.saldoRcIvaAnterior)) + '" placeholder="Automático: ' + bs(x.saldoAuto ? d.saldoAnterior : 0) + '">' +
        '<span class="ayuda">Vacío = pasa solo de la planilla del mes anterior. Escríbelo a mano si el saldo no está en el sistema o cambió (ej. actualizado con UFV).</span></label>' : '') + '</div>' +
      '<div class="tarjeta" style="padding:14px"><h4 class="kicker" style="margin-bottom:8px">Costo para la empresa</h4><div class="detalle-calc">' +
      l('Caja de salud ' + cfg.cajaSalud + '%', bs(r.cajaSalud)) + l('Gestora patronal ' + cfg.gestoraPatronal + '%', bs(r.gestoraPatronal)) +
      l('Previsión indemnización ' + cfg.provIndemnizacion + '%', bs(r.provIndemnizacion)) + l('Previsión aguinaldo ' + cfg.provAguinaldo + '%', bs(r.provAguinaldo)) +
      l('COSTO TOTAL', bs(r.totalGanado + r.cajaSalud + r.gestoraPatronal + r.provIndemnizacion + r.provAguinaldo), true) + '</div></div>' +
      '<label class="campo" style="flex-direction:row;align-items:center;gap:8px;margin-top:12px"><input type="checkbox" id="pagoEfe"' + (x.fila.pagoEfectivo ? ' checked' : '') + (p.estado === 'cerrada' ? ' disabled' : '') +
      ' style="width:auto"> Pagado en efectivo <span class="suave">(no va en el archivo del Banco Ganadero; sí en planilla, boletas, Ministerio, Gestora y Caja)</span></label>';
    var md = U.modal(U.nombreCompleto(x.emp) + ' · ' + nombrePeriodo(p), html, [
      { texto: 'Boleta de pago', clase: 'btn', accion: function () { Doc.imprimir(Doc.boletas(D.empresa(p.empresaId), p, c, [x.fila.empleadoId]), false, 'Boleta de Pago - ' + Calc.MESES[p.mes - 1] + ' ' + p.anio + ' - ' + U.nombreCompleto(x.emp)); } },
      { texto: 'Enviar boleta', clase: 'btn', accion: function () { Envios.boleta(D.empresa(p.empresaId), p, c, x.fila.empleadoId); return false; } },
      { texto: 'Cerrar', clase: 'btn btn-primario' }], { ancho: true });
    var casEfe = U.$('#pagoEfe', md.el);
    if (casEfe) casEfe.onchange = function () {
      if (casEfe.checked) x.fila.pagoEfectivo = true; else delete x.fila.pagoEfectivo;
      D.guardarPlanilla(p); App.refrescar(); U.aviso(casEfe.checked ? 'Marcado como pagado en efectivo' : 'Se pagará por banco');
    };
    var campoSaldo = U.$('#saldoRcMan', md.el);
    if (campoSaldo) campoSaldo.onchange = function () {
      var v = campoSaldo.value.trim();
      if (v === '') delete x.fila.saldoRcIvaAnterior; else x.fila.saldoRcIvaAnterior = Calc.num(v);
      delete x.fila.saldoRcIvaAuto;
      D.guardarPlanilla(p); md.cerrar(); App.refrescar(); detalleFila(p, i); U.aviso('Saldo a favor guardado');
    };
  }

  /* ---------- Datos del cliente: horas extra (y avisos) desde su hoja de cálculo ---------- */
  function datosCliente(p) {
    var html = '<p>Abre la hoja que les manda el cliente (Google Sheets o Excel), <b>selecciona las filas con sus encabezados</b> (desde "Nombre(s)" hasta la última persona), copia con <b>Ctrl + C</b> y pega aquí con <b>Ctrl + V</b>.</p>' +
      '<textarea id="pegado" style="min-height:160px;font-family:monospace;font-size:13px" placeholder="Pega aquí las filas copiadas…"></textarea>' +
      '<p class="suave peq">También puedes subir el archivo: <button type="button" class="btn btn-sm" id="archCli">' + ic('subir') + 'Elegir Excel</button> <span id="nomArch"></span></p>' +
      '<div class="alerta"><span>Se cargan las <b>horas extra</b> de las personas de la lista y se revisa la columna <b>«Total Ganado (Bs)»</b>: avisa si a alguien le cambiaron el sueldo o si viene un trabajador nuevo que no está en el sistema. Las demás personas de la planilla no cambian.</span></div>';
    var entrada = null;
    var m = U.modal('Datos del cliente · ' + nombrePeriodo(p), html, [
      { texto: 'Cancelar', clase: 'btn btn-fantasma' },
      { texto: 'Revisar', clase: 'btn btn-primario', accion: function (mm) {
        var datos = Imp.leer(entrada || U.$('#pegado', mm).value);
        if (!datos.filas.length) { U.aviso('No se encontraron filas con nombres', 'error'); return false; }
        revisarDatosCliente(p, datos);
      } }
    ], { ancho: true });
    U.$('#archCli', m.el).onclick = function () {
      var inp = document.createElement('input'); inp.type = 'file'; inp.accept = '.xlsx,.xls,.csv';
      inp.onchange = function () {
        var f = inp.files[0]; if (!f) return;
        var r = new FileReader();
        r.onload = function (ev) {
          try {
            var wb = XLSX.read(new Uint8Array(ev.target.result), { type: 'array', cellDates: true });
            entrada = XLSX.utils.sheet_to_json(wb.Sheets[wb.SheetNames[0]], { header: 1, raw: true, defval: '' });
            U.$('#nomArch', m.el).textContent = '✓ ' + f.name; U.$('#pegado', m.el).value = '';
          } catch (err) { U.aviso('No se pudo leer el archivo', 'error'); }
        };
        r.readAsArrayBuffer(f);
      };
      inp.click();
    };
    U.$('#pegado', m.el).oninput = function () { entrada = null; U.$('#nomArch', m.el).textContent = ''; };
  }

  function revisarDatosCliente(p, datos) {
    var calc = D.calcularPlanilla(p);
    var emps = calc.filas.map(function (x) { return x.emp; });
    var pares = Imp.emparejar(datos.filas, emps);
    var cfg = calc.cfg;
    /* Las filas que no están en la planilla se buscan en todo el Personal de la empresa:
       si están ahí se pueden agregar; si no, son trabajadores NUEVOS que hay que registrar. */
    var enPlanilla = {}; emps.forEach(function (k) { enPlanilla[k.id] = 1; });
    var fuera = D.empleados().filter(function (k) { return !enPlanilla[k.id]; });
    var sinPar = pares.filter(function (x) { return !x.emp; });
    Imp.emparejar(sinPar.map(function (x) { return x.cliente; }), fuera).forEach(function (r, i) { sinPar[i].fuera = r.emp; });

    var opciones = function (sel) {
      return '<option value="">— No aplicar —</option>' + calc.filas.slice().sort(function (a, b) { return U.nombreCompleto(a.emp).localeCompare(U.nombreCompleto(b.emp), 'es'); })
        .map(function (x) { return '<option value="' + x.idx + '"' + (sel && x.emp.id === sel.id ? ' selected' : '') + '>' + e(U.nombreCompleto(x.emp)) + '</option>'; }).join('');
    };
    var idxDe = function (emp) { var x = emp && calc.filas.find(function (k) { return k.emp.id === emp.id; }); return x ? x.idx : null; };
    /* Importe de horas extra según el sistema, para la persona elegida en la fila */
    var importeSistema = function (emp, horas) { return emp && horas ? Calc.calcularFila(emp, { dias: 30, horasExtra: horas }, { anio: p.anio, mes: p.mes }, cfg).montoHorasExtra : 0; };
    var sueldoDistinto = function (c, emp) { return !!(emp && c.totalGanado && Math.abs(c.totalGanado - Calc.num(emp.sueldoBasico)) > 0.05); };

    var filasHtml = pares.map(function (par, j) {
      var c = par.cliente, emp = par.emp, avisos = [];
      if (!emp && par.fuera) avisos.push('<span class="etiqueta borrador">Está en Personal, no en esta planilla</span><br><label class="marca-linea"><input type="checkbox" data-agregar="' + j + '" checked> Agregar a la planilla</label>');
      if (!emp && !par.fuera) avisos.push('<span class="etiqueta retirado-rojo">Nuevo: no está en el sistema</span><br><button type="button" class="btn btn-sm" data-registrar="' + j + '" style="margin-top:4px">' + ic('mas') + 'Registrar trabajador</button>');
      if (c.fechaFin) avisos.push('<b>Tiene fecha fin: ' + U.fecha(c.fechaFin) + '</b> (¿retiro?)');
      var verif = '';
      if (emp && c.montoHE) {
        var r = Calc.calcularFila(emp, { dias: 30, horasExtra: c.horasExtra }, { anio: p.anio, mes: p.mes }, cfg);
        verif = Math.abs(r.montoHorasExtra - c.montoHE) <= 0.05 ? '<span class="etiqueta">✓ Coincide: ' + bs(c.montoHE) + '</span>' : '<span class="etiqueta retirado-rojo">✗ No coincide</span><div class="peq" style="margin-top:4px">Cliente: ' + bs(c.montoHE) + '<br>Sistema: ' + bs(r.montoHorasExtra) + '</div>';
      }
      var actual = emp ? Calc.textoHoras((p.filas[idxDe(emp)] || {}).horasExtra) : 0;
      return '<tr data-j="' + j + '"' + (emp || par.fuera ? '' : ' class="fila-retirada"') + '><td class="nombre">' + e(c.nombres + ' ' + c.apellidos) + '</td>' +
        '<td><select data-emp="' + j + '" style="min-width:200px">' + opciones(emp) + '</select></td>' +
        '<td class="peq" data-sue="' + j + '"></td>' +
        '<td class="num">' + (emp ? actual : '—') + ' → <b>' + Calc.textoHoras(c.horasExtra) + '</b></td><td class="num" data-imp="' + j + '">' + (emp && c.horasExtra ? bs(importeSistema(emp, c.horasExtra)) : '—') + '</td><td>' + verif + '</td><td class="peq" data-av="' + j + '">' + (avisos.join('<br>') || '<span class="suave">—</span>') + '</td></tr>';
    }).join('');

    var nSueldo = pares.filter(function (x) { return sueldoDistinto(x.cliente, x.emp || x.fuera); }).length;
    var nNuevos = pares.filter(function (x) { return !x.emp && !x.fuera; }).length;
    var nFuera = pares.filter(function (x) { return !x.emp && x.fuera; }).length;
    var resumen = [];
    if (nSueldo) resumen.push('<b>' + nSueldo + '</b> con sueldo distinto al del sistema (marca «Actualizar sueldo» si el cambio es correcto)');
    if (nNuevos) resumen.push('<b style="color:var(--error)">' + nNuevos + ' trabajador(es) nuevo(s)</b> que no están en el sistema: usa «Registrar trabajador»');
    if (nFuera) resumen.push('<b>' + nFuera + '</b> están en Personal pero no en esta planilla: se agregarán al aplicar');
    var html = '<p>Se leyeron <b>' + pares.length + '</b> filas. Revisa que cada una corresponda a la persona correcta (puedes cambiarla en la lista).</p>' +
      (datos.conTotalGanado ? '' : '<div class="alerta aviso"><span>No se encontró la columna <b>«Total Ganado (Bs)»</b>: no se pudo revisar el sueldo. Copia también esa columna con su encabezado.</span></div>') +
      (resumen.length ? '<div class="alerta aviso"><span>' + resumen.join('<br>') + '</span></div>' : (datos.conTotalGanado ? '<div class="alerta"><span>✓ Todos los sueldos coinciden con el sistema y no hay trabajadores nuevos.</span></div>' : '')) +
      '<div class="tabla-caja" style="max-height:52vh"><table class="tabla"><thead><tr><th>En la lista del cliente</th><th>Persona en la planilla</th><th>Sueldo (Total ganado)</th><th class="num">Horas extra</th><th class="num">Importe (Bs)</th><th>¿El monto coincide?</th><th>Avisos</th></tr></thead><tbody>' + filasHtml + '</tbody>' +
      '<tfoot><tr id="totCli"></tr></tfoot></table></div>' +
      '<p class="suave peq"><b>Sueldo:</b> se compara el «Total Ganado (Bs)» del cliente con el sueldo básico registrado. ✓ = igual; ✗ = al cliente le figura otro sueldo. <b>¿El monto coincide?</b> compara el importe de horas extra del cliente con el cálculo del sistema.</p>';

    /* Persona que corresponde a la fila j: la elegida en la lista, o la de Personal que se va a agregar */
    var personaFila = function (raiz, j) {
      var sel = U.$('select[data-emp="' + j + '"]', raiz);
      if (sel && sel.value !== '') { var x = calc.filas.find(function (k) { return k.idx === +sel.value; }); return x ? x.emp : null; }
      var ag = U.$('input[data-agregar="' + j + '"]', raiz);
      return ag && ag.checked ? pares[j].fuera : null;
    };
    var pintarSueldo = function (raiz, j) {
      var celda = U.$('[data-sue="' + j + '"]', raiz); if (!celda) return;
      var c = pares[j].cliente, emp = personaFila(raiz, j), marcado = U.$('input[data-sueldo="' + j + '"]', raiz);
      if (!emp || !c.totalGanado) { celda.innerHTML = c.totalGanado ? 'Cliente: ' + bs(c.totalGanado) : '<span class="suave">—</span>'; return; }
      celda.innerHTML = !sueldoDistinto(c, emp) ? '<span class="etiqueta">✓ ' + bs(c.totalGanado) + '</span>' :
        '<span class="etiqueta retirado-rojo">✗ Cambió</span><div style="margin-top:4px">Sistema: ' + bs(emp.sueldoBasico) + '<br>Cliente: <b>' + bs(c.totalGanado) + '</b></div>' +
        '<label class="marca-linea"><input type="checkbox" data-sueldo="' + j + '"' + (marcado && marcado.checked ? ' checked' : '') + '> Actualizar sueldo</label>';
    };
    var totales = function (raiz) {
      var personas = 0, hAntes = 0, hNuevas = 0, impSis = 0, impCli = 0, conMontoCli = 0;
      var tgCli = 0, tgSis = 0, tgCliConPersona = 0;
      pares.forEach(function (par, j) {
        pintarSueldo(raiz, j);
        /* Total ganado (sueldo): el del cliente (todas sus filas) y el del sistema (personas encontradas) */
        tgCli += Calc.num(par.cliente.totalGanado);
        var quien = personaFila(raiz, j);
        if (quien) { tgSis += Calc.num(quien.sueldoBasico); tgCliConPersona += Calc.num(par.cliente.totalGanado); }
        var sel = U.$('select[data-emp="' + j + '"]', raiz), celda = U.$('[data-imp="' + j + '"]', raiz);
        var x = sel && sel.value !== '' ? calc.filas.find(function (k) { return k.idx === +sel.value; }) : null;
        var imp = x ? importeSistema(x.emp, par.cliente.horasExtra) : 0;
        if (celda) celda.textContent = x && par.cliente.horasExtra ? bs(imp) : '—';
        if (!x) return;
        personas++;
        hAntes += Calc.horas((p.filas[x.idx] || {}).horasExtra);
        hNuevas += Calc.horas(par.cliente.horasExtra);
        impSis += imp;
        if (par.cliente.montoHE) { impCli += Calc.num(par.cliente.montoHE); conMontoCli++; }
      });
      impSis = Calc.r2(impSis); impCli = Calc.r2(impCli);
      var coincide = conMontoCli ? (Math.abs(impSis - impCli) <= 0.05 * Math.max(1, conMontoCli)
        ? '<span class="etiqueta">✓ Coincide: ' + bs(impCli) + '</span>'
        : '<span class="etiqueta retirado-rojo">✗ No coincide</span><div class="peq" style="margin-top:4px">Cliente: ' + bs(impCli) + '</div>') : '';
      tgCli = Calc.r2(tgCli); tgSis = Calc.r2(tgSis); tgCliConPersona = Calc.r2(tgCliConPersona);
      var difTg = Calc.r2(tgCliConPersona - tgSis);
      var celdaTg = tgCli ? '<div>Cliente: <b>' + bs(tgCli) + '</b></div><div>Sistema: <b>' + bs(tgSis) + '</b></div>' +
        (Math.abs(difTg) <= 0.05 ? '<span class="etiqueta">✓ Sueldos iguales</span>' : '<span class="etiqueta retirado-rojo">✗ Diferencia ' + bs(Math.abs(difTg)) + '</span>') +
        (Calc.r2(tgCli - tgCliConPersona) ? '<div class="peq suave" style="margin-top:4px">' + bs(Calc.r2(tgCli - tgCliConPersona)) + ' de personas sin elegir</div>' : '') : '<span class="suave">—</span>';
      U.$('#totCli', raiz).innerHTML = '<td>TOTAL · ' + personas + ' persona(s)</td><td></td><td class="peq">' + celdaTg + '</td><td class="num">' + Calc.textoHoras(hAntes) + ' → ' + Calc.textoHoras(hNuevas) + ' h</td>' +
        '<td class="num destacado">' + bs(impSis) + '</td><td>' + coincide + '</td><td></td>';
    };
    var filaVacia = function (empleadoId, horas) { return { empleadoId: empleadoId, dias: '', horasExtra: horas || 0, bonoProduccion: 0, dominicales: 0, otrosBonos: 0, facturasF110: 0, anticipos: 0, otrosDescuentos: 0 }; };
    var mRev = U.modal('Revisar datos del cliente', html, [
      { texto: 'Cancelar', clase: 'btn btn-fantasma' },
      { texto: 'Aplicar a la planilla', clase: 'btn btn-primario', accion: function (mm) {
        var pl = D.planilla(p.id) || p; // la versión más reciente (pudo llegar un cambio de otra persona)
        var n = 0, ns = 0, na = 0, vistos = {};
        for (var j = 0; j < pares.length; j++) {
          var v = U.$('select[data-emp="' + j + '"]', mm).value;
          if (v === '') continue;
          if (vistos[v]) { U.aviso('Una persona está elegida dos veces: ' + U.nombreCompleto(calc.filas.find(function (k) { return k.idx === +v; }).emp), 'error'); return false; }
          vistos[v] = 1;
        }
        pares.forEach(function (par, j) {
          var v = U.$('select[data-emp="' + j + '"]', mm).value, emp = null;
          if (v !== '') {
            var fila = pl.filas[+v]; if (!fila) return;
            fila.horasExtra = Calc.textoHoras(par.cliente.horasExtra); n++;
            emp = D.empleado(fila.empleadoId);
          } else {
            var ag = U.$('input[data-agregar="' + j + '"]', mm);
            if (!ag || !ag.checked || !par.fuera) return;
            if (pl.filas.some(function (f) { return f.empleadoId === par.fuera.id; })) return;
            pl.filas.push(filaVacia(par.fuera.id, Calc.textoHoras(par.cliente.horasExtra))); na++;
            emp = D.empleado(par.fuera.id);
          }
          var chk = U.$('input[data-sueldo="' + j + '"]', mm);
          if (emp && chk && chk.checked) { emp.sueldoBasico = par.cliente.totalGanado; D.guardarEmpleado(emp); ns++; }
        });
        D.guardarPlanilla(pl); App.refrescar();
        U.aviso('Horas extra cargadas para ' + n + ' persona(s)' + (na ? ' · ' + na + ' agregada(s) a la planilla' : '') + (ns ? ' · ' + ns + ' sueldo(s) actualizado(s)' : '') + '. Las demás no cambiaron.');
      } }
    ], { ancho: true });
    var ventana = mRev.el;
    totales(ventana);
    U.$$('select[data-emp], input[data-agregar]', ventana).forEach(function (el) { el.addEventListener('change', function () { totales(ventana); }); });
    /* Registrar a un trabajador nuevo con los datos del cliente; al guardar entra a la planilla con sus horas extra */
    U.$$('[data-registrar]', ventana).forEach(function (bt) {
      bt.onclick = function () {
        var j = +bt.dataset.registrar, c = pares[j].cliente, ap = String(c.apellidos || '').trim().split(/\s+/);
        formEmpleado({ estado: 'ACTIVO', nacionalidad: 'BOLIVIANA', nombres: c.nombres, apPaterno: ap[0] || '', apMaterno: ap.slice(1).join(' '),
          sueldoBasico: c.totalGanado || '', fechaIngreso: c.fechaInicio || '' }, function (nuevo) {
          var pl = D.planilla(p.id) || p;
          if (!pl.filas.some(function (f) { return f.empleadoId === nuevo.id; })) pl.filas.push(filaVacia(nuevo.id, 0));
          D.guardarPlanilla(pl); p = pl;
          var idx = pl.filas.findIndex(function (f) { return f.empleadoId === nuevo.id; });
          calc.filas.push({ fila: pl.filas[idx], emp: nuevo, idx: idx });
          U.$$('select[data-emp]', ventana).forEach(function (sel) {
            var o = document.createElement('option'); o.value = idx; o.textContent = U.nombreCompleto(nuevo); sel.appendChild(o);
          });
          U.$('select[data-emp="' + j + '"]', ventana).value = String(idx);
          U.$('[data-av="' + j + '"]', ventana).innerHTML = '<span class="etiqueta">✓ Registrado y agregado a la planilla</span>';
          U.$('tr[data-j="' + j + '"]', ventana).classList.remove('fila-retirada');
          totales(ventana);
          U.aviso('Trabajador registrado. Falta «Aplicar a la planilla» para cargar sus horas extra.');
        });
      };
    });
  }

  function gestionarFilas(p) {
    var dentro = p.filas.map(function (f) { return f.empleadoId; });
    var todos = D.empleados();
    var html = '<p class="suave">Marca quién debe estar en la planilla de ' + nombrePeriodo(p) + '.</p><div class="tabla-caja" style="max-height:50vh"><table class="tabla"><tbody>' +
      todos.map(function (k) {
        return '<tr><td style="width:40px"><input type="checkbox" data-id="' + k.id + '"' + (dentro.indexOf(k.id) >= 0 ? ' checked' : '') + '></td><td class="nombre">' + e(U.nombreCompleto(k)) +
          '</td><td>' + e(k.cargo) + '</td><td><span class="etiqueta ' + (k.estado === 'RETIRADO' ? 'retirado' : '') + '">' + e(k.estado || 'ACTIVO') + '</span></td></tr>';
      }).join('') + '</tbody></table></div>';
    U.modal('Personal en la planilla', html, [{ texto: 'Cancelar', clase: 'btn btn-fantasma' }, { texto: 'Aplicar', clase: 'btn btn-primario', accion: function (m) {
      var marcados = U.$$('input[data-id]', m).filter(function (c) { return c.checked; }).map(function (c) { return c.dataset.id; });
      p.filas = p.filas.filter(function (f) { return marcados.indexOf(f.empleadoId) >= 0; });
      marcados.forEach(function (id) { if (!p.filas.some(function (f) { return f.empleadoId === id; })) p.filas.push({ empleadoId: id, dias: '', horasExtra: 0, bonoProduccion: 0, dominicales: 0, otrosBonos: 0, facturasF110: 0, anticipos: 0, otrosDescuentos: 0 }); });
      D.ordenarPlanilla(p, p.orden || 'nombre-asc', compararPor(p.orden || 'nombre-asc')); App.refrescar();
    } }]);
  }

  /* =========================================================
     GENERAR DOCUMENTOS Y ARCHIVOS
     ========================================================= */
  var grupoGen = ''; // grupo elegido en «Generar archivos» (vacío = todos)
  V.generar = function (cont, idPlanilla) {
    var emp = D.empresaActiva(); if (!emp) { cont.innerHTML = sinEmpresa(); return; }
    var planillas = D.planillas();
    if (!planillas.length) {
      cont.innerHTML = '<div class="tarjeta vacio"><img src="assets/fotos/reunion-sala.jpg" alt=""><h3>Primero crea una planilla</h3><p>Los archivos para bancos, Ministerio, Gestora, Caja e Impuestos salen de la planilla del mes.</p><a class="btn btn-primario" href="#/planilla">Ir a la planilla</a></div>';
      return;
    }
    var p = (idPlanilla && D.planilla(idPlanilla)) || planillas[0];
    var calc = D.calcularPlanilla(p);
    /* Con filtro en la Planilla del mes, TODOS los archivos (banco, Excel, PDF, Ministerio, Gestora…) salen solo con esas personas */
    var filtrosG = filtrosPl[p.id] || {}, totalPersonas = calc.filas.length;
    if (Object.keys(filtrosG).length) {
      var filG = calc.filas.filter(function (x) { return pasaFiltroPl(x, filtrosG); });
      calc = Object.assign({}, calc, { filas: filG, totales: Calc.totalizar(filG.map(function (x) { return x.r; })) });
    }
    /* Solo un grupo (ej. Yango): todos los archivos salen solo con ese grupo. Se recuerda al cambiar de mes. */
    var nombreGr = function (x) { return x.grupo || 'Sin grupo'; };
    var gruposGen = [];
    calc.filas.forEach(function (x) { if (gruposGen.indexOf(nombreGr(x)) < 0) gruposGen.push(nombreGr(x)); });
    gruposGen.sort(function (a, b) { return a === 'Sin grupo' ? 1 : b === 'Sin grupo' ? -1 : a.localeCompare(b, 'es'); });
    var hayGrupos = gruposGen.some(function (g) { return g !== 'Sin grupo'; }) || !!grupoGen;
    var grupoSel = hayGrupos ? grupoGen : '';
    if (grupoSel) {
      var filGr = calc.filas.filter(function (x) { return Calc.claveGrupo(nombreGr(x)) === Calc.claveGrupo(grupoSel); });
      calc = Object.assign({}, calc, { filas: filGr, totales: Calc.totalizar(filGr.map(function (x) { return x.r; })) });
    }
    var conGrupo = function (fn) { return function () { X.grupoActivo = grupoSel; try { return fn.apply(this, arguments); } finally { X.grupoActivo = ''; } }; };
    var h = '<section class="portada" style="background-image:url(assets/fotos/reunion-sala.jpg);min-height:200px"><div class="txt"><span class="kicker">Generar archivos</span><h1 style="font-size:clamp(30px,3.6vw,44px)">' + nombrePeriodo(p) + (grupoSel ? ' · ' + e(grupoSel) : '') + '</h1>' +
      '<p>' + calc.filas.length + ' persona(s) · Líquido pagable Bs ' + bs(calc.totales.liquido) + '</p><div class="acciones"><select id="selPl" style="max-width:240px">' +
      planillas.map(function (x) { return '<option value="' + x.id + '"' + (x.id === p.id ? ' selected' : '') + '>' + nombrePeriodo(x) + (x.estado === 'cerrada' ? ' · cerrada' : ' · borrador') + '</option>'; }).join('') + '</select>' +
      (hayGrupos ? '<select id="selGrupoGen" style="max-width:220px" title="Descargar solo las personas de un grupo"><option value="">Todos los grupos</option>' +
        gruposGen.concat(grupoSel && gruposGen.every(function (g) { return Calc.claveGrupo(g) !== Calc.claveGrupo(grupoSel); }) ? [grupoSel] : [])
          .map(function (g) { return '<option value="' + e(g) + '"' + (Calc.claveGrupo(g) === Calc.claveGrupo(grupoSel) ? ' selected' : '') + '>Solo ' + e(g) + '</option>'; }).join('') + '</select>' : '') +
      '</div></div></section>';
    if (grupoSel) h += '<div class="alerta aviso seccion" style="margin-top:16px"><span><b>Solo el grupo ' + e(grupoSel) + ':</b> ' + (calc.filas.length ? 'todos los archivos de abajo (planilla, boletas, banco, Ministerio, Gestora, Caja, RC-IVA…) salen solo con estas <b>' + calc.filas.length + '</b> personas y con el nombre del grupo.' : 'esta planilla no tiene personas de ese grupo.') +
      ' </span><button class="btn btn-sm" id="genTodosGrupos">Usar todos los grupos</button></div>';
    if (Object.keys(filtrosG).length) h += '<div class="alerta aviso seccion" style="margin-top:16px"><span><b>Filtro activo de la planilla:</b> los archivos salen solo con <b>' + calc.filas.length + ' de ' + totalPersonas +
      '</b> personas' + (grupoSel ? ' del grupo ' + e(grupoSel) : '') + ' (Líquido Bs ' + bs(calc.totales.liquido) + '). </span><button class="btn btn-sm" id="genQuitarFiltro">Quitar filtro y usar todas</button></div>';
    if (p.estado !== 'cerrada') h += '<div class="alerta aviso seccion" style="margin-top:16px"><span><b>Esta planilla está en borrador.</b> Puedes generar los archivos, pero lo recomendable es cerrarla primero para que los montos no cambien.</span></div>';

    var tarjeta = function (icono, titulo, texto, botones) {
      return '<div class="tarjeta gen"><div class="ic">' + ic(icono) + '</div><div style="min-width:0"><h3>' + titulo + '</h3><p>' + texto + '</p><div class="acciones">' + botones + '</div></div></div>';
    };
    var b = function (id, txt, icono, prim) { return '<button class="btn btn-sm' + (prim ? ' btn-primario' : '') + '" data-g="' + id + '">' + ic(icono || 'generar') + txt + '</button>'; };
    var ver = function (id) { return '<button class="btn btn-sm" data-ver="' + id + '" title="Ver en pantalla completa">' + ic('ojo') + 'Ver</button>'; };

    /* Mensaje de cada mes para la representante legal */
    var hora = new Date().getHours(), saludo = hora < 12 ? 'Buenos días' : hora < 19 ? 'Buenas tardes' : 'Buenas noches';
    var nombreRep = String(emp.representante || '').trim().split(/\s+/)[0] || '';
    nombreRep = nombreRep ? nombreRep.charAt(0).toUpperCase() + nombreRep.slice(1).toLowerCase() : '';
    var mensaje = saludo + (nombreRep ? ' ' + nombreRep : '') + ', ¿cómo está?\n\n' +
      'Le enviamos la planilla de sueldos' + (grupoSel ? ' del grupo ' + grupoSel : '') + ' del mes de ' + Calc.MESES[p.mes - 1].toLowerCase() + ' ' + p.anio + ' para que la pueda cargar al banco. También le enviamos los siguientes detalles:\n\n' +
      [X.NOMBRES.gerencia, X.NOMBRES.ganadero, X.NOMBRES.sueldos, X.NOMBRES.boletas, X.NOMBRES.aportes, X.NOMBRES.auditoria, X.NOMBRES.asiento].map(function (n) { return '* ' + n; }).join('\n');
    h += '<div class="seccion"><h2>Mensaje para el cliente</h2><div class="tarjeta gen"><div class="ic">' + ic('mensaje') + '</div><div style="min-width:0;flex:1">' +
      '<h3>Mensaje del mes</h3><p>Se arma solo con el saludo, el nombre de la representante legal y el mes. Puedes cambiar el texto antes de enviarlo.</p>' +
      '<textarea id="txtMsj" rows="13" style="font-size:14px;line-height:1.5">' + e(mensaje) + '</textarea>' +
      '<div class="acciones" style="margin-top:10px"><button class="btn btn-sm btn-primario" id="msjCopiar">' + ic('copiar') + 'Copiar</button>' +
      '<button class="btn btn-sm" id="msjWa">' + ic('mensaje') + 'Abrir en WhatsApp</button><button class="btn btn-sm" id="msjMail">' + ic('correo') + 'Abrir en correo</button></div></div></div></div>';

    h += '<div class="seccion"><h2>Para la empresa</h2><div class="rejilla r2">' +
      tarjeta('grafico', 'Resumen para gerencia', 'Cuánto se paga, a quién y a qué banco, con gráficos y comparación con el mes anterior. Para aprobar antes de cargar al banco.', ver('ger') + b('gerPdf', 'Imprimir / PDF', 'imprimir', true)) +
      tarjeta('certificado', 'Planilla para auditoría', 'El mismo formato de Excel que pide auditoría cada mes, también en PDF.', ver('aud') + b('audXls', 'Descargar Excel', 'excel', true) + b('audPdf', 'Imprimir / PDF', 'imprimir')) +
      tarjeta('planilla', 'Planilla de sueldos y salarios', 'La planilla oficial con firmas, en hoja horizontal.', ver('pl') + b('plPdf', 'Imprimir / PDF', 'imprimir', true) + b('plXls', 'Excel', 'excel')) +
      tarjeta('boleta', 'Boletas de pago', 'Dos formas: dos personas por hoja, o en duplicado (la misma boleta 2 veces por hoja: arriba para el trabajador y abajo para la empresa, para recortar).', ver('boletas') + b('boletas', 'Imprimir / PDF', 'imprimir', true) + b('boletasDup', 'Duplicado (trabajador + empresa)', 'imprimir') + b('boletasCorreo', 'Enviar por correo a cada uno', 'correo')) +
      tarjeta('salud', 'Aportes y previsiones', 'Caja de salud, Gestora patronal, indemnización y aguinaldo.', ver('pat') + b('patPdf', 'Imprimir / PDF', 'imprimir', true)) +
      tarjeta('libro', 'Asiento contable', 'Asiento de la planilla listo para el sistema contable.', ver('as') + b('asPdf', 'Imprimir / PDF', 'imprimir', true) + b('asXls', 'Excel', 'excel')) +
      '</div></div>';
    h += '<div class="seccion"><h2>Para el banco</h2><div class="rejilla r2">' +
      tarjeta('banco', 'Banco Ganadero', 'El mismo Excel que se carga al banco para el pago masivo (cuentas Ganadero y ACH a otros bancos).', ver('ganadero') + b('ganadero', 'Descargar Excel', 'excel', true)) +
      '</div></div>';
    h += '<div class="seccion"><h2>Para las entidades</h2><div class="rejilla r2">' +
      tarjeta('gobierno', 'Ministerio de Trabajo', 'Planilla con las 46 columnas del formato del Ministerio. Para subirla a la OVT usa el CSV.', ver('min') + b('minCsv', 'Descargar CSV (OVT)', 'generar', true) + b('min', 'Excel', 'excel')) +
      tarjeta('empresa', 'Gestora Pública', 'Planilla de aportes con novedades de ingreso y retiro.', ver('gestora') + b('gestora', 'Descargar Excel', 'excel', true)) +
      tarjeta('salud', 'Caja de Salud', 'Planilla de aportes del ' + calc.cfg.cajaSalud + '% patronal.', ver('caja') + b('caja', 'Descargar Excel', 'excel', true)) +
      tarjeta('impuesto', 'Impuestos Nacionales · RC-IVA', 'Planilla de dependientes (F-608) y detalle del cálculo de cada persona.', ver('imp') + b('imp', 'Descargar Excel', 'excel', true)) +
      '</div></div>';
    cont.innerHTML = h;
    U.$('#selPl', cont).onchange = function (ev) { location.hash = '#/generar/' + ev.target.value; };
    var bqg = U.$('#genQuitarFiltro', cont); if (bqg) bqg.onclick = function () { filtrosPl[p.id] = {}; V.generar(cont, p.id); };
    var sgg = U.$('#selGrupoGen', cont); if (sgg) sgg.onchange = function () { grupoGen = sgg.value; V.generar(cont, p.id); };
    var btg = U.$('#genTodosGrupos', cont); if (btg) btg.onclick = function () { grupoGen = ''; V.generar(cont, p.id); };
    var txtMsj = function () { return U.$('#txtMsj', cont).value; };
    U.$('#msjCopiar', cont).onclick = function () {
      var t = txtMsj();
      (navigator.clipboard ? navigator.clipboard.writeText(t) : Promise.reject()).then(function () { U.aviso('Mensaje copiado'); }, function () {
        var a = U.$('#txtMsj', cont); a.select(); document.execCommand('copy'); U.aviso('Mensaje copiado');
      });
    };
    U.$('#msjWa', cont).onclick = function () { window.open('https://wa.me/?text=' + encodeURIComponent(txtMsj()), '_blank'); };
    U.$('#msjMail', cont).onclick = function () {
      location.href = 'mailto:' + encodeURIComponent(emp.correoRepresentante || '') + '?subject=' + encodeURIComponent('Planilla de sueldos ' + Calc.MESES[p.mes - 1] + ' ' + p.anio + ' - ' + emp.razonSocial) + '&body=' + encodeURIComponent(txtMsj());
    };

    /* Planilla del mes anterior (para comparar en el resumen de gerencia) */
    var anterior = function () {
      var m = p.mes - 1, a = p.anio; if (m < 1) { m = 12; a--; }
      var pa = D.planillaDe(p.empresaId || emp.id, a, m);
      if (!pa) return null;
      var ca = D.calcularPlanilla(pa);
      if (grupoSel) { // comparar con el mismo grupo del mes anterior
        var fa = ca.filas.filter(function (x) { return Calc.claveGrupo(nombreGr(x)) === Calc.claveGrupo(grupoSel); });
        ca = Object.assign({}, ca, { filas: fa, totales: Calc.totalizar(fa.map(function (x) { return x.r; })) });
      }
      return { p: pa, calc: ca };
    };
    var fecha = p.fechaPago || U.hoyIso(), glosa = p.glosa || ('Sueldo ' + nombrePeriodo(p));
    var avisoFaltan = function (lista, que) {
      if (lista && lista.length) U.modal('Archivo descargado, pero revisa', '<div class="alerta aviso"><span>A estas personas les falta ' + que + ': <b>' + e(lista.join(', ')) + '</b>. Complétalo en Personal y vuelve a descargar.</span></div>');
      else U.aviso('Archivo descargado');
    };
    var acciones = {
      plPdf: function () { Doc.imprimir(Doc.planillaSueldos(emp, p, calc), true, X.nombreDoc(X.NOMBRES.sueldos, emp, p)); },
      gerPdf: function () { Doc.imprimir(Doc.resumenGerente(emp, p, calc, anterior()), false, X.nombreDoc(X.NOMBRES.gerencia, emp, p)); },
      audXls: function () { X.auditoria(emp, p, calc); U.aviso('Archivo descargado'); },
      audPdf: function () { Doc.imprimir(Doc.auditoria(emp, p, calc), true, X.nombreDoc(X.NOMBRES.auditoria, emp, p)); },
      plXls: function () { X.planillaSueldos(emp, p, calc); U.aviso('Archivo descargado'); },
      boletas: function () { Doc.imprimir(Doc.boletas(emp, p, calc), false, X.nombreDoc(X.NOMBRES.boletas, emp, p)); },
      boletasDup: function () { Doc.imprimir(Doc.boletas(emp, p, calc, null, true), false, X.nombreDoc(X.NOMBRES.boletas + ' (duplicado)', emp, p)); },
      boletasCorreo: function () { Envios.masivo(emp, p, calc); },
      patPdf: function () { Doc.imprimir(Doc.planillaPatronal(emp, p, calc), true, X.nombreDoc(X.NOMBRES.aportes, emp, p)); },
      asPdf: function () { Doc.imprimir(Doc.asiento(emp, p, calc), false, X.nombreDoc(X.NOMBRES.asiento, emp, p)); },
      asXls: function () { X.asiento(emp, p, calc); U.aviso('Archivo descargado'); },
      ganadero: function () { avisoFaltan(X.bancoGanadero(emp, p, calc, fecha, glosa), 'el banco o la cuenta'); },
      min: function () { X.ministerio(emp, p, calc); U.aviso('Archivo descargado'); },
      minCsv: function () { X.ministerioCsv(emp, p, calc); U.aviso('CSV descargado: súbelo tal cual a la OVT, sin abrirlo ni guardarlo en Excel'); },
      gestora: function () { avisoFaltan(X.gestora(emp, p, calc), 'el CUA'); },
      caja: function () { X.cajaSalud(emp, p, calc); U.aviso('Archivo descargado'); },
      imp: function () { avisoFaltan(X.impuestos(emp, p, calc), 'el código de dependiente (CUR)'); }
    };
    Object.keys(acciones).forEach(function (k) { acciones[k] = conGrupo(acciones[k]); });
    U.$$('[data-g]', cont).forEach(function (bt) { bt.onclick = function () { acciones[bt.dataset.g](); }; });

    /* Vista previa en pantalla completa */
    var faltanTxt = function (lista, que) { return lista && lista.length ? 'A estas personas les falta ' + que + ': <b>' + e(lista.join(', ')) + '</b>. Complétalo en Personal antes de descargar.' : ''; };
    var xl = function (fn) { return Visor.capturarExcel(fn); };
    var accImprimir = function (id) { return { texto: 'Imprimir / PDF', icono: 'imprimir', primario: true, fn: acciones[id] }; };
    var accExcel = function (id, txt) { return { texto: txt || 'Descargar Excel', icono: 'excel', primario: !txt, fn: acciones[id] }; };
    var per = ' · ' + nombrePeriodo(p);
    var vistasPrevias = {
      pl: function () {
        var c = xl(function () { X.planillaSueldos(emp, p, calc); });
        return { titulo: 'Planilla de sueldos y salarios' + per, vistas: [{ nombre: 'Documento', html: Doc.planillaSueldos(emp, p, calc) }, { nombre: 'Excel', libro: c.wb }], acciones: [accImprimir('plPdf'), accExcel('plXls', 'Excel')] };
      },
      ger: function () { return { titulo: 'Resumen para gerencia' + per, vistas: [{ nombre: 'Resumen', html: Doc.resumenGerente(emp, p, calc, anterior()) }], acciones: [accImprimir('gerPdf')] }; },
      aud: function () {
        var c = xl(function () { X.auditoria(emp, p, calc); });
        return { titulo: 'Planilla para auditoría' + per, vistas: [{ nombre: 'Excel', libro: c.wb }, { nombre: 'PDF', html: Doc.auditoria(emp, p, calc) }], acciones: [accExcel('audXls'), { texto: 'Imprimir / PDF', icono: 'imprimir', fn: acciones.audPdf }] };
      },
      boletas: function () {
        return { titulo: 'Boletas de pago' + per, vistas: [{ nombre: 'Dos por hoja', html: Doc.boletas(emp, p, calc) }, { nombre: 'Duplicado (trabajador + empresa)', html: Doc.boletas(emp, p, calc, null, true) }],
          acciones: [{ texto: 'Imprimir / PDF', icono: 'imprimir', primario: true, fn: acciones.boletas }, { texto: 'Duplicado', icono: 'imprimir', fn: acciones.boletasDup }] };
      },
      pat: function () { return { titulo: 'Aportes y previsiones' + per, vistas: [{ nombre: 'Documento', html: Doc.planillaPatronal(emp, p, calc) }], acciones: [accImprimir('patPdf')] }; },
      as: function () {
        var c = xl(function () { X.asiento(emp, p, calc); });
        return { titulo: 'Asiento contable' + per, vistas: [{ nombre: 'Documento', html: Doc.asiento(emp, p, calc) }, { nombre: 'Excel', libro: c.wb }], acciones: [accImprimir('asPdf'), accExcel('asXls', 'Excel')] };
      },
      ganadero: function () {
        var c = xl(function () { return X.bancoGanadero(emp, p, calc, fecha, glosa); });
        var ter = (c.resultado && c.resultado.terceros) || [];
        var avisoT = ter.length ? 'Pago a tercero autorizado (con carta de respaldo): <b>' + e(ter.join(' · ')) + '</b>. Solo este archivo del banco lleva los datos del tercero.' : '';
        var efe = (c.resultado && c.resultado.efectivo) || [];
        var avisoE = efe.length ? 'Pagado en efectivo (no va en este archivo): <b>' + e(efe.join(' · ')) + '</b>.' : '';
        return { titulo: c.nombre.replace(/\.xlsx$/, ''), vistas: [{ libro: c.wb, aviso: [faltanTxt(c.resultado, 'el banco o la cuenta'), avisoT, avisoE].filter(Boolean).join('<br>') }], acciones: [accExcel('ganadero')] };
      },
      min: function () { var c = xl(function () { X.ministerio(emp, p, calc); }); return { titulo: 'Ministerio de Trabajo' + per, vistas: [{ libro: c.wb }], acciones: [{ texto: 'Descargar CSV (OVT)', icono: 'generar', primario: true, fn: acciones.minCsv }, accExcel('min', 'Excel')] }; },
      gestora: function () {
        var c = xl(function () { return X.gestora(emp, p, calc); });
        return { titulo: 'Gestora Pública' + per, vistas: [{ libro: c.wb, aviso: faltanTxt(c.resultado, 'el CUA') }], acciones: [accExcel('gestora')] };
      },
      caja: function () { var c = xl(function () { X.cajaSalud(emp, p, calc); }); return { titulo: 'Caja de Salud' + per, vistas: [{ libro: c.wb }], acciones: [accExcel('caja')] }; },
      imp: function () {
        var c = xl(function () { return X.impuestos(emp, p, calc); });
        return { titulo: 'Impuestos Nacionales · RC-IVA' + per, vistas: [{ libro: c.wb, aviso: faltanTxt(c.resultado, 'el código de dependiente (CUR)') }], acciones: [accExcel('imp')] };
      }
    };
    U.$$('[data-ver]', cont).forEach(function (bt) { bt.onclick = conGrupo(function () { Visor.abrir(vistasPrevias[bt.dataset.ver]()); }); });
  };

  /* =========================================================
     AGUINALDOS
     ========================================================= */
  var anioAg = null, aguiMano = {}, aguiPago = {}, provGrupo = '';
  var agVer = {}, agGrupoCalc = ''; // cálculo que se ve (vacío = abierto, o id de uno cerrado) y grupo elegido (versión 40)
  /* ---------- Aguinaldos → subpestaña «Sueldos y provisión» (versión 29) ----------
     Por persona del año (activas y retiradas, de las planillas + personal activo): 12 columnas de total ganado y 12 de provisión
     8,33 %. Diciembre sin planilla: para los ACTIVOS se llena con el promedio sep–oct–nov (el mismo del aguinaldo) y su provisión
     con ese monto × 8,33 % (marcado como estimado); los retirados quedan vacíos. No cambia ningún cálculo: solo lee
     D.provisionAguinaldos. Filtro de grupo (incluye «Sin grupo», donde se puede asignar el grupo a quien no lo tiene). */
  var detGrupo = null;
  function aguiDetalle(cont, emp, pestHtml) {
    var datos = D.provisionAguinaldos(emp.id, anioAg), MES = Calc.MESES, r2 = Calc.r2;
    var pct = Calc.num((D.config() || {}).provAguinaldo) || 8.33;
    var grupos = [];
    datos.personas.forEach(function (x) { var g = String(x.grupo || '').trim() || 'Sin grupo'; if (grupos.indexOf(g) < 0) grupos.push(g); });
    grupos.sort(function (a, b) { return a === 'Sin grupo' ? 1 : b === 'Sin grupo' ? -1 : a.localeCompare(b, 'es'); });
    if (detGrupo === null) detGrupo = grupos.indexOf('Yango') >= 0 ? 'Yango' : '';
    if (detGrupo && grupos.indexOf(detGrupo) < 0) detGrupo = '';
    var hayDic = datos.meses[11] && datos.meses[11].hay;
    var filas = datos.personas.filter(function (x) { return !detGrupo || (String(x.grupo || '').trim() || 'Sin grupo') === detGrupo; }).map(function (x) {
      var g = [], pr = [], est = false;
      for (var m = 1; m <= 12; m++) {
        var gv = x.ganado[m], pv = x.prov[m];
        if (m === 12 && !hayDic && !x.retirado && gv === undefined) { gv = r2(x.a.promedio); pv = r2(gv * pct / 100); est = true; }
        g.push(gv === undefined ? null : gv); pr.push(pv === undefined ? null : pv);
      }
      var sum = function (l) { return r2(l.reduce(function (s, v) { return s + (v || 0); }, 0)); };
      var tg = sum(g), tp = sum(pr);
      return { x: x, ganado: g, prov: pr, dicEst: est, totalGanado: tg, totalProv: tp, aguinaldo: x.aguinaldo, dif: r2(tp - x.aguinaldo) };
    });
    var celda = function (v, est, ini) { var cl = 'num' + (ini ? ' mes-ini' : ''); return v === null ? '<td class="' + cl + ' suave">—</td>' : '<td class="' + cl + '"' + (est ? ' title="Estimado: promedio de septiembre, octubre y noviembre" style="font-style:italic;color:var(--acento)"' : '') + '>' + bs(v) + '</td>'; };
    var sinGrupo = datos.personas.filter(function (x) { return !String(x.grupo || '').trim(); }).length;
    var nombresGrupo = D.grupos(emp.id);
    var h = pestHtml + '<div class="tarjeta-cab"><div><span class="kicker">' + e(emp.razonSocial) + '</span><h2 style="font-size:30px">Sueldos y provisión ' + anioAg + '</h2>' +
      '<p class="suave">Todas las personas que trabajaron en ' + anioAg + ' (activas y, en rojo, retiradas): de cada mes, el total ganado y al lado la provisión del ' + String(pct).replace('.', ',') + ' % para el aguinaldo.</p></div>' +
      '<div class="acciones"><select id="anioAgD" style="width:100px">' + opcionesAnio(anioAg) + '</select></div></div>' +
      (hayDic ? '' : '<div class="alerta" style="margin-bottom:14px"><span><b>Diciembre todavía no tiene planilla.</b> Para las personas <b>activas</b> se llena con el promedio de septiembre, octubre y noviembre (el mismo del aguinaldo), en <i style="color:var(--acento)">cursiva</i>. Los retirados quedan vacíos.</span></div>') +
      '<div class="tarjeta" style="margin-bottom:14px;display:flex;flex-wrap:wrap;gap:12px;align-items:center">' +
      '<label class="campo" style="flex-direction:row;align-items:center;gap:8px">Grupo <select id="detGrupo" style="width:150px"><option value="">Todos</option>' +
      grupos.map(function (g) { return '<option' + (g === detGrupo ? ' selected' : '') + '>' + e(g) + '</option>'; }).join('') + '</select></label>' +
      (sinGrupo ? '<span class="suave">' + sinGrupo + (sinGrupo === 1 ? ' persona no tiene grupo' : ' personas no tienen grupo') + ': elige «Sin grupo» y asígnaselo en la columna Grupo.</span>' : '') +
      '<span style="flex:1"></span><button class="btn btn-primario" id="detXls">' + ic('excel') + 'Descargar Excel</button></div>' +
      '<div class="tabla-caja" style="max-height:70vh"><table class="tabla cab2" id="tDet" data-filtro-total><thead><tr><th class="fija" rowspan="2">Trabajador</th><th rowspan="2">Grupo</th><th rowspan="2">Estado</th><th rowspan="2">Ingreso</th><th rowspan="2">Retiro</th>' +
      MES.map(function (m) { return '<th class="mes-cab" colspan="2">' + m + '</th>'; }).join('') +
      '<th class="num destacado" rowspan="2">Total ganado</th><th class="num destacado" rowspan="2">Total provisión</th><th class="num" rowspan="2">Aguinaldo</th><th class="num" rowspan="2">Provisión − aguinaldo</th></tr><tr>' +
      MES.map(function (m, j) { return '<th class="num mes-ini"' + (j === 11 && !hayDic ? ' title="Diciembre todavía no tiene planilla: se usa el promedio de septiembre, octubre y noviembre">Prom. (Sep, Oct, Nov)' : '>Total ganado') + '</th><th class="num">Prov.</th>'; }).join('') + '</tr></thead><tbody>' +
      (filas.length ? filas.map(function (f, i) {
        var x = f.x, gr = String(x.grupo || '').trim();
        var celGr = gr ? e(gr) : '<select data-asig="' + e(x.id) + '" style="width:110px"><option value="">Sin grupo</option>' + nombresGrupo.map(function (g) { return '<option>' + e(g) + '</option>'; }).join('') + '</select>';
        return '<tr data-i="' + i + '"' + (x.retirado ? ' class="fila-retirada"' : '') + '><td class="nombre fija">' + e(U.nombreCompleto(x.emp)) + '</td><td>' + celGr + '</td><td>' + (x.retirado ? 'Retirado' : 'Activo') + '</td><td>' + U.fecha(x.emp.fechaIngreso) + '</td><td>' + (x.emp.fechaRetiro ? U.fecha(x.emp.fechaRetiro) : '') + '</td>' +
          f.ganado.map(function (v, j) { return celda(v, j === 11 && f.dicEst, true) + celda(f.prov[j], j === 11 && f.dicEst); }).join('') +
          '<td class="num destacado"><b>' + bs(f.totalGanado) + '</b></td><td class="num destacado"><b>' + bs(f.totalProv) + '</b></td>' +
          '<td class="num">' + (f.aguinaldo ? bs(f.aguinaldo) : '<span class="suave" title="Menos de 3 meses">No corresponde</span>') + '</td><td class="num"' + (f.dif < -0.005 ? ' style="color:var(--error)"' : '') + '>' + bs(f.dif) + '</td></tr>';
      }).join('') : '<tr><td colspan="33" class="suave">No hay personas en este grupo.</td></tr>') +
      '</tbody><tfoot id="detPie"></tfoot></table></div>' +
      '<p class="suave" style="margin-top:10px">La provisión de cada mes sale de cada planilla (total ganado × ' + String(pct).replace('.', ',') + ' %). El aguinaldo no es exactamente la suma de las provisiones: se calcula con el promedio de septiembre a noviembre × el tiempo trabajado; por eso puede haber una diferencia pequeña. ' +
      'En los retirados, el aguinaldo ya se pagó en el finiquito.</p>';
    cont.innerHTML = h;
    /* Filas en el orden y con el filtro de la tabla (pie y Excel salen así) */
    var enPantalla = function () {
      return U.$$('#tDet tbody tr[data-i]', cont).filter(function (tr) { return !tr.hidden; }).map(function (tr) { return filas[+tr.dataset.i]; });
    };
    var totales = function (l) {
      var t = { g: [], p: [], tg: 0, tp: 0, ag: 0, dif: 0 };
      for (var j = 0; j < 12; j++) { t.g.push(r2(l.reduce(function (s, f) { return s + (f.ganado[j] || 0); }, 0))); t.p.push(r2(l.reduce(function (s, f) { return s + (f.prov[j] || 0); }, 0))); }
      l.forEach(function (f) { t.tg += f.totalGanado; t.tp += f.totalProv; t.ag += f.aguinaldo; t.dif += f.dif; });
      t.tg = r2(t.tg); t.tp = r2(t.tp); t.ag = r2(t.ag); t.dif = r2(t.dif); return t;
    };
    var pie = function () {
      var l = enPantalla(), t = totales(l), act = l.filter(function (f) { return !f.x.retirado; }).length;
      U.$('#detPie', cont).innerHTML = '<tr><td class="fija" colspan="5">TOTAL · ' + l.length + ' (' + act + ' activos, ' + (l.length - act) + ' retirados)</td>' +
        t.g.map(function (v, j) { return '<td class="num mes-ini">' + bs(v) + '</td><td class="num">' + bs(t.p[j]) + '</td>'; }).join('') +
        '<td class="num destacado">' + bs(t.tg) + '</td><td class="num destacado">' + bs(t.tp) + '</td><td class="num">' + bs(t.ag) + '</td><td class="num">' + bs(t.dif) + '</td></tr>';
    };
    pie();
    U.$('#tDet', cont).addEventListener('tabla-filtrada', pie);
    U.$('#anioAgD', cont).onchange = function (ev) { anioAg = +ev.target.value; V.aguinaldos(cont); };
    U.$('#detGrupo', cont).onchange = function (ev) { detGrupo = ev.target.value; V.aguinaldos(cont); };
    U.$$('[data-asig]', cont).forEach(function (s) {
      s.onchange = function () {
        var k = D.empleado(s.dataset.asig); if (!k || !s.value) return;
        k.grupo = s.value; D.guardarEmpleado(k); U.aviso(U.nombreCompleto(k) + ': grupo ' + s.value); V.aguinaldos(cont);
      };
    });
    U.$('#detXls', cont).onclick = function () {
      var l = enPantalla(); if (!l.length) { U.aviso('No hay filas para descargar'); return; }
      X.sueldosProvision(emp, anioAg, l, totales(l), detGrupo, pct, !hayDic); U.aviso('Archivo descargado');
    };
  }
  var agPest = 'calc';
  V.aguinaldos = function (cont) {
    var emp = D.empresaActiva(); if (!emp) { cont.innerHTML = sinEmpresa(); return; }
    anioAg = anioAg || hoy.getFullYear();
    var pestHtml = '<div class="pestanas" style="margin:0 0 16px" role="tablist">' +
      [['calc', 'Cálculo del aguinaldo'], ['det', 'Sueldos y provisión ' + anioAg]].map(function (t) {
        return '<button role="tab" data-agp="' + t[0] + '" aria-selected="' + (agPest === t[0]) + '">' + t[1] + '</button>';
      }).join('') + '</div>';
    var unirPest = function () { U.$$('[data-agp]', cont).forEach(function (b) { b.onclick = function () { agPest = b.dataset.agp; V.aguinaldos(cont); }; }); };
    if (agPest === 'det') { aguiDetalle(cont, emp, pestHtml); unirPest(); return; }
    var clave = emp.id + '-' + anioAg, hoyI = U.hoyIso();
    /* Aguinaldos cerrados (versión 40): una foto del cálculo que ya no cambia. Por defecto se ve el último cerrado. */
    var cerrados = D.aguinaldosCerrados(emp.id, anioAg);
    if (agVer[clave] === undefined) agVer[clave] = cerrados.length ? cerrados[cerrados.length - 1].id : '';
    var cer = agVer[clave] ? D.aguinaldoCerrado(agVer[clave]) : null;
    if (!cer) agVer[clave] = '';
    var pago = cer ? (aguiPago['c-' + cer.id] = aguiPago['c-' + cer.id] || { fecha: cer.fechaPago || '', glosa: cer.glosa || ('Aguinaldo ' + anioAg) }) :
      (aguiPago[clave] = aguiPago[clave] || {
      fecha: hoyI >= anioAg + '-12-01' && hoyI <= anioAg + '-12-20' ? hoyI : anioAg + '-12-18', glosa: 'Aguinaldo ' + anioAg });
    /* Solo personal ACTIVO al 31 de diciembre: quien se retiró cobra su aguinaldo en el finiquito */
    var fin = new Date(anioAg, 11, 31);
    var lista = D.empleados().filter(function (k) {
      var ing = Calc.aFecha(k.fechaIngreso), ret = Calc.aFecha(k.fechaRetiro);
      if ((k.estado || 'ACTIVO') === 'RETIRADO') return false;
      if (ret && ret < fin) return false;
      return ing && ing <= fin;
    }).sort(function (a, b) { return U.nombreCompleto(a).localeCompare(U.nombreCompleto(b), 'es'); });
    var calcular = function (f) { f.a = Calc.calcularAguinaldo(f.emp, anioAg, f.base, anioAg + '-12-31'); };
    var filas = cer ? cer.filas.map(function (x) { return { emp: x.emp, meses: x.meses.slice(), base: x.meses.slice(), manual: !!x.manual, a: x.a }; }) : lista.map(function (k) {
      var meses = [9, 10, 11].map(function (m) { return D.totalGanadoMes(k.id, anioAg, m); });
      var sinPlanilla = !meses.some(function (v) { return v > 0; });
      var base = sinPlanilla ? [0, 0, Calc.num(k.sueldoBasico)] : meses.slice();
      var mano = aguiMano[anioAg + '-' + k.id];
      if (mano) base = mano.slice();
      var f = { emp: k, meses: meses, base: base, manual: !!mano || sinPlanilla };
      calcular(f); return f;
    });
    var grupoDe = function (k) { return String(k.grupo || '').trim() || 'Sin grupo'; };
    var gruposCalc = [];
    filas.forEach(function (f) { var g = grupoDe(f.emp); if (gruposCalc.indexOf(g) < 0) gruposCalc.push(g); });
    gruposCalc.sort(function (a, b) { return a === 'Sin grupo' ? 1 : b === 'Sin grupo' ? -1 : a.localeCompare(b, 'es'); });
    if (agGrupoCalc && gruposCalc.indexOf(agGrupoCalc) < 0) agGrupoCalc = '';
    var enGrupo = function (f) { return !agGrupoCalc || grupoDe(f.emp) === agGrupoCalc; };
    /* Pie: subtotal por grupo (si hay grupos) y total, igual que en Planilla del mes */
    /* Filas en el orden y con el filtro de la pantalla (las descargas y el pie salen así) */
    var enPantalla = function (todasLasFilas) {
      var t = U.$('#tAg', cont); if (!t || todasLasFilas) return filas.filter(enGrupo);
      return U.$$('tbody tr[data-i]', t).filter(function (tr) { return !tr.hidden; }).map(function (tr) { return filas[+tr.dataset.i]; });
    };
    var pieAg = function (inicial) {
      var g = {}, nombres = [], vis = enPantalla(inicial);
      var suma = function () { return vis.reduce(function (s, f) { return s + f.a.aguinaldo; }, 0); };
      var conDerecho = function () { return vis.filter(function (f) { return f.a.aguinaldo > 0; }).length; };
      vis.forEach(function (f) { var n = String(f.emp.grupo || '').trim() || 'Sin grupo'; if (!g[n]) { g[n] = { n: 0, t: 0, p: 0 }; nombres.push(n); } g[n].p++; if (f.a.aguinaldo > 0) g[n].n++; g[n].t += f.a.aguinaldo; });
      nombres.sort(function (a, b) { return a === 'Sin grupo' ? 1 : b === 'Sin grupo' ? -1 : a.localeCompare(b, 'es'); });
      var h = nombres.length > 1 || (nombres.length === 1 && nombres[0] !== 'Sin grupo') ? nombres.map(function (n) {
        return '<tr class="subtotal"><td class="fija" colspan="9">Subtotal ' + e(n) + ' · ' + g[n].n + (g[n].n === 1 ? ' persona' : ' personas') + '</td><td class="num destacado">' + bs(g[n].t) + '</td></tr>';
      }).join('') : '';
      return h + '<tr><td class="fija" colspan="9">TOTAL AGUINALDOS (' + conDerecho() + ' personas)</td><td class="num destacado">' + bs(suma()) + '</td></tr>';
    };
    var celdaAg = function (f) { return f.a.aguinaldo > 0 ? '<b>' + bs(f.a.aguinaldo) + '</b>' : '<span class="suave" title="Trabajó menos de 3 meses en el año">No corresponde</span>'; };
    /* Provisión 8,33 %: se calcula una vez por pantalla; los grupos salen de las personas del año (incluye «Sin grupo») */
    var provCache = D.provisionAguinaldos(emp.id, anioAg);
    var gruposProv = [];
    provCache.personas.forEach(function (x) { var g = String(x.grupo || '').trim() || 'Sin grupo'; if (gruposProv.indexOf(g) < 0) gruposProv.push(g); });
    gruposProv.sort(function (a, b) { return a === 'Sin grupo' ? 1 : b === 'Sin grupo' ? -1 : a.localeCompare(b, 'es'); });
    if (provGrupo && gruposProv.indexOf(provGrupo) < 0) provGrupo = '';
    var h = '<div class="tarjeta-cab"><div><span class="kicker">' + e(emp.razonSocial) + '</span><h2 style="font-size:30px">Aguinaldo de Navidad</h2>' +
      '<p class="suave">Promedio de los totales ganados de septiembre, octubre y noviembre × tiempo trabajado en el año (mínimo 3 meses). Se paga sin descuentos.</p></div>' +
      '<div class="acciones"><select id="anioAg" style="width:100px">' + opcionesAnio(anioAg) + '</select></div></div>' +
      '<div class="alerta" style="margin-bottom:14px"><span>Solo personal <b>activo</b> (quien se retiró cobra su aguinaldo en el finiquito). Los meses salen de las planillas guardadas; si falta alguna, puedes escribir el monto a mano. ' +
      '<b>Plazos ' + anioAg + ':</b> pagar hasta el 20/12 (si no, se paga doble) y presentar la planilla en la OVT del Ministerio hasta el 30/12.</span></div>' +
      '<div class="tarjeta" style="margin-bottom:14px;display:flex;flex-wrap:wrap;gap:12px;align-items:center">' +
      '<label class="campo" style="flex-direction:row;align-items:center;gap:8px">Cálculo <select id="agVer" style="width:300px"><option value="">Abierto (se actualiza con las planillas)</option>' +
      cerrados.map(function (c) { return '<option value="' + e(c.id) + '"' + (cer && cer.id === c.id ? ' selected' : '') + '>' + e(c.nombre) + ' · cerrado el ' + U.fecha(String(c.cerradoEn).slice(0, 10)) + '</option>'; }).join('') + '</select></label>' +
      (gruposCalc.length > 1 || (gruposCalc[0] && gruposCalc[0] !== 'Sin grupo') ? '<label class="campo" style="flex-direction:row;align-items:center;gap:8px">Grupo <select id="agGrCalc" style="width:170px"><option value="">Todos los grupos</option>' +
        gruposCalc.map(function (g) { return '<option value="' + e(g) + '"' + (g === agGrupoCalc ? ' selected' : '') + '>Solo ' + e(g) + '</option>'; }).join('') + '</select></label>' : '') +
      '<span style="flex:1"></span>' +
      (cer ? '<button class="btn" id="agReabrir">' + ic('editar') + 'Reabrir</button>' : '<button class="btn btn-primario" id="agCerrar">' + ic('candado') + 'Cerrar aguinaldo</button>') + '</div>' +
      (cer ? '<div class="alerta ok" style="margin-bottom:14px"><span><b>' + e(cer.nombre) + ' — cerrado</b> el ' + U.fecha(String(cer.cerradoEn).slice(0, 10)) + (cer.cerradoPor ? ' por ' + e(cer.cerradoPor) : '') +
        '. Ya no cambia aunque edites planillas o personal: los archivos salen con estos montos y con el banco y la cuenta que cada persona tenía ese día. ' +
        'Para corregir algo, pulsa <b>Reabrir</b>; para otro cálculo sin tocar este, elige «Abierto» arriba.</span></div>' : '') +
      (agGrupoCalc ? '<div class="alerta" style="margin-bottom:14px"><span>Se ve solo el grupo <b>' + e(agGrupoCalc) + '</b>: la tabla y TODOS los archivos salen solo con este grupo. ' +
        '<button type="button" class="btn btn-sm" id="agTodosGr">Ver todos los grupos</button></span></div>' : '') +
      '<div class="tarjeta" style="margin-bottom:14px;display:flex;flex-wrap:wrap;gap:12px;align-items:center">' +
      '<label class="campo" style="flex-direction:row;align-items:center;gap:8px">Fecha de pago <input type="date" id="agFecha" value="' + e(pago.fecha) + '" style="width:160px"></label>' +
      '<label class="campo" style="flex-direction:row;align-items:center;gap:8px">Glosa <input id="agGlosa" value="' + e(pago.glosa) + '" style="width:200px"></label>' +
      '<span style="flex:1"></span>' +
      '<button class="btn" id="agBanco">' + ic('excel') + 'Banco Ganadero</button>' +
      '<button class="btn" id="agXls">' + ic('excel') + 'Excel del cálculo</button>' +
      '<button class="btn" id="agPdf">' + ic('imprimir') + 'Planilla con firmas</button>' +
      '<button class="btn btn-primario" id="agInf">' + ic('imprimir') + 'Informe PDF</button></div>' +
      '<div class="tarjeta" style="margin-bottom:14px;display:flex;flex-wrap:wrap;gap:12px;align-items:center">' +
      '<div style="flex:1;min-width:260px"><b>Provisión ' + String(D.config().provAguinaldo).replace('.', ',') + ' % vs. aguinaldo</b><br><span class="suave">Todas las personas que trabajaron en ' + anioAg +
      ' (también las retiradas): provisión de cada mes y aguinaldo que corresponde, para revisar lo que envió el cliente.</span></div>' +
      '<label class="campo" style="flex-direction:row;align-items:center;gap:8px">Grupo <select id="agGrupo" style="width:150px"><option value="">Todos</option>' +
      gruposProv.map(function (g) { return '<option' + (g === provGrupo ? ' selected' : '') + '>' + e(g) + '</option>'; }).join('') + '</select></label>' +
      '<button class="btn" id="agProvXls">' + ic('excel') + 'Excel</button><button class="btn btn-primario" id="agProvPdf">' + ic('imprimir') + 'Reporte PDF</button>' +
      '<div id="agProvRes" style="flex-basis:100%"></div></div>' +
      '<div class="tabla-caja"><table class="tabla" id="tAg" data-filtro-total><thead><tr><th class="fija">Trabajador</th><th>Grupo</th><th>Ingreso</th><th class="num">Septiembre</th><th class="num">Octubre</th><th class="num">Noviembre</th><th class="num">Promedio</th><th class="num">Meses</th><th class="num">Días</th><th class="num destacado">Aguinaldo</th></tr></thead><tbody>' +
      (filas.some(enGrupo) ? filas.map(function (f, i) {
        if (!enGrupo(f)) return '';
        return '<tr data-i="' + i + '"><td class="nombre fija">' + e(U.nombreCompleto(f.emp)) + '</td><td>' + e(f.emp.grupo || '') + '</td><td>' + U.fecha(f.emp.fechaIngreso) + '</td>' +
          f.base.map(function (v, j) { return cer ? '<td class="num">' + (v ? bs(v) : '<span class="suave">—</span>') + '</td>' : '<td class="num"><input data-m="' + j + '" value="' + (v ? Calc.r2(v) : '') + '" placeholder="0" style="width:96px"></td>'; }).join('') +
          '<td class="num" data-o="p">' + bs(f.a.promedio) + '</td><td class="num" data-o="m">' + f.a.meses + '</td><td class="num" data-o="d">' + f.a.dias + '</td><td class="num destacado" data-o="a">' + celdaAg(f) + '</td></tr>';
      }).join('') : '<tr><td colspan="10" class="suave">' + (filas.length ? 'No hay personas en este grupo.' : 'No hay personal activo en esta empresa.') + '</td></tr>') +
      '</tbody><tfoot id="agPie">' + pieAg(true) + '</tfoot></table></div>';
    cont.innerHTML = pestHtml + h; unirPest();
    U.$('#anioAg', cont).onchange = function (ev) { anioAg = +ev.target.value; V.aguinaldos(cont); };
    U.$('#tAg', cont).addEventListener('tabla-filtrada', function () { U.$('#agPie', cont).innerHTML = pieAg(); });
    U.$('#agVer', cont).onchange = function (ev) { agVer[clave] = ev.target.value; V.aguinaldos(cont); };
    var sgc = U.$('#agGrCalc', cont); if (sgc) sgc.onchange = function () { agGrupoCalc = sgc.value; V.aguinaldos(cont); };
    var btg = U.$('#agTodosGr', cont); if (btg) btg.onclick = function () { agGrupoCalc = ''; V.aguinaldos(cont); };
    var bce = U.$('#agCerrar', cont); if (bce) bce.onclick = function () { cerrarAguinaldo(emp, anioAg, filas, pago, cerrados, function (rec) { agVer[clave] = rec.id; V.aguinaldos(cont); }); };
    var bre = U.$('#agReabrir', cont); if (bre) bre.onclick = function () {
      U.confirmar('Reabrir aguinaldo', 'Se quita el cierre «' + cer.nombre + '» y vuelves al cálculo abierto, que se actualiza con las planillas y el personal. Los montos escritos a mano se conservan. ¿Reabrir?', 'Sí, reabrir', function () {
        cer.filas.forEach(function (x) { if (x.manual && x.emp && x.emp.id) aguiMano[anioAg + '-' + x.emp.id] = x.meses.slice(); });
        D.eliminarAguinaldo(cer.id); agVer[clave] = ''; U.aviso('Aguinaldo reabierto'); V.aguinaldos(cont);
      }, true);
    };
    U.$('#agFecha', cont).onchange = function (ev) { pago.fecha = ev.target.value; };
    U.$('#agGlosa', cont).onchange = function (ev) { pago.glosa = ev.target.value; };
    U.$$('tbody input', cont).forEach(function (inp) {
      inp.oninput = function () {
        var tr = inp.closest('tr'), f = filas[+tr.dataset.i];
        f.base[+inp.dataset.m] = Calc.num(inp.value);
        aguiMano[anioAg + '-' + f.emp.id] = f.base.slice(); f.manual = true;
        calcular(f);
        U.$('[data-o="p"]', tr).textContent = bs(f.a.promedio); U.$('[data-o="m"]', tr).textContent = f.a.meses; U.$('[data-o="d"]', tr).textContent = f.a.dias;
        U.$('[data-o="a"]', tr).innerHTML = celdaAg(f);
        U.$('#agPie', cont).innerHTML = pieAg();
      };
    });
    /* Para los documentos: «meses» son los montos usados en el cálculo */
    var todas = function () { return enPantalla().map(function (f) { return { emp: f.emp, meses: f.base, a: f.a, manual: f.manual }; }); };
    var conMonto = function () { return todas().filter(function (f) { return f.a.aguinaldo > 0; }); };
    var hayAlgo = function () { if (conMonto().length) return true; U.aviso('No hay aguinaldos para pagar'); return false; };
    /* Con un grupo elegido, los archivos llevan « - Yango» en el nombre y «| Grupo Yango» en la barra (igual que Generar archivos) */
    var conGr = function (fn) { return function () { X.grupoActivo = agGrupoCalc; try { return fn.apply(this, arguments); } finally { X.grupoActivo = ''; } }; };
    U.$('#agPdf', cont).onclick = conGr(function () { if (hayAlgo()) Doc.imprimir(Doc.aguinaldos(emp, anioAg, conMonto()), true, X.nombreDoc(X.NOMBRES.aguinaldos + ' ' + anioAg, emp, null)); });
    U.$('#agInf', cont).onclick = conGr(function () { if (hayAlgo()) Doc.imprimir(Doc.informeAguinaldos(emp, anioAg, todas(), pago.fecha), false, X.nombreDoc(X.NOMBRES.aguinaldosInforme + ' ' + anioAg, emp, null)); });
    U.$('#agXls', cont).onclick = conGr(function () { if (hayAlgo()) { X.aguinaldos(emp, anioAg, conMonto()); U.aviso('Archivo descargado'); } });
    var provDatos = function () { return provCache; };
    var pintarProv = function () {
      var g = provGrupo, R = Doc.resumenProvision(provCache, g), MES = Calc.MESES;
      var fila = function (txt, n, prov, ag, cls) {
        return '<tr' + (cls ? ' class="' + cls + '"' : '') + '><td>' + txt + '</td><td class="num">' + (n === '' ? '' : n) + '</td><td class="num">' + bs(prov) + '</td><td class="num">' + (ag === '' ? '' : bs(ag)) +
          '</td><td class="num">' + (ag === '' ? '' : '<b style="color:' + (prov - ag < -0.005 ? 'var(--error)' : 'inherit') + '">' + bs(Calc.r2(prov - ag)) + '</b>') + '</td></tr>';
      };
      var hasta = R.ultimoMes ? ' (enero a ' + MES[R.ultimoMes - 1].toLowerCase() + ')' : '';
      var t = '<div class="tabla-caja" style="margin-top:10px"><table class="tabla" data-sin-filtro data-sin-numero><thead><tr><th>' + (g ? 'Grupo ' + e(g) : 'Todos los grupos') + '</th><th class="num">Personas</th><th class="num">Provisión' + hasta + '</th><th class="num">Aguinaldo</th><th class="num">Diferencia</th></tr></thead><tbody>' +
        fila('Activos (se paga en diciembre)', R.activos.length, R.provAct, R.agAct) +
        (R.dicEstimado ? fila('<span class="suave">+ Provisión de diciembre estimada (activos)</span>', '', R.dicEstimado, '') : '') +
        fila('Retirados (ya pagado en el finiquito)', R.retirados.length, R.provRet, R.agRet) +
        '</tbody><tfoot><tr><td>TOTAL</td><td class="num">' + R.personas.length + '</td><td class="num">' + bs(Calc.r2(R.provTotal + R.dicEstimado)) + '</td><td class="num">' + bs(Calc.r2(R.agAct + R.agRet)) +
        '</td><td class="num">' + bs(Calc.r2(R.provTotal + R.dicEstimado - R.agAct - R.agRet)) + '</td></tr></tfoot></table></div>';
      /* Con «Todos»: una fila por grupo, como los subtotales de Planilla del mes */
      if (!g && gruposProv.length > 1) {
        t += '<div class="tabla-caja" style="margin-top:10px"><table class="tabla" data-sin-filtro data-sin-numero><thead><tr><th>Por grupo</th><th class="num">Personas</th><th class="num">Provisión' + hasta + '</th><th class="num">Aguinaldo</th><th class="num">Diferencia</th></tr></thead><tbody>' +
          gruposProv.map(function (gr) {
            var Q = Doc.resumenProvision(provCache, gr);
            return fila(e(gr) + ' <span class="suave">· ' + Q.activos.length + ' activos, ' + Q.retirados.length + ' retirados</span>', Q.personas.length, Calc.r2(Q.provTotal + Q.dicEstimado), Calc.r2(Q.agAct + Q.agRet));
          }).join('') + '</tbody></table></div>';
      }
      var sinG = provCache.personas.filter(function (x) { return !String(x.grupo || '').trim(); }).length;
      if (sinG && gruposProv.length > 1) t += '<p class="suave" style="margin:8px 0 0">' + sinG + (sinG === 1 ? ' persona no tiene' : ' personas no tienen') +
        ' grupo (quedan en «Sin grupo»). Para que entren en su grupo, edítalas en <b>Personal</b> (pestaña Retirados si ya no trabajan) y escribe el grupo.</p>';
      U.$('#agProvRes', cont).innerHTML = t;
    };
    U.$('#agGrupo', cont).onchange = function (ev) { provGrupo = ev.target.value; pintarProv(); };
    pintarProv();
    U.$('#agProvPdf', cont).onclick = function () {
      var g = provGrupo;
      Doc.imprimir(Doc.provisionAguinaldos(emp, provDatos(), g), true, X.nombreDoc(X.NOMBRES.provision + ' ' + anioAg + (g ? ' ' + g : ''), emp, null));
    };
    U.$('#agProvXls', cont).onclick = function () { X.provisionAguinaldos(emp, provDatos(), provGrupo); U.aviso('Archivo descargado'); };
    U.$('#agBanco', cont).onclick = conGr(function () {
      if (!hayAlgo()) return;
      if (!pago.fecha) { U.aviso('Elige la fecha de pago'); return; }
      var faltan = X.bancoAguinaldos(emp, anioAg, conMonto(), pago.fecha, pago.glosa || ('Aguinaldo ' + anioAg));
      if (faltan && faltan.length) U.modal('Archivo descargado, pero revisa', '<div class="alerta aviso"><span>A estas personas les falta el banco o la cuenta: <b>' + e(faltan.join(', ')) + '</b>. Complétalo en Personal y vuelve a descargar.</span></div>');
      else U.aviso('Archivo descargado');
    });
  };

  /* Cerrar el aguinaldo (versión 40): guarda una foto de TODAS las personas del cálculo (sin importar el grupo o filtro),
     con sus datos de ese día (banco, cuenta, grupo) y los montos. Se guarda en la colección «aguinaldos». */
  function cerrarAguinaldo(emp, anio, filas, pago, cerrados, listo) {
    if (!filas.some(function (f) { return f.a.aguinaldo > 0; })) { U.aviso('No hay aguinaldos para cerrar'); return; }
    var r2 = Calc.r2, g = {}, nombres = [], total = 0, n = 0;
    filas.forEach(function (f) {
      if (!(f.a.aguinaldo > 0)) return;
      var k = String(f.emp.grupo || '').trim() || 'Sin grupo';
      if (!g[k]) { g[k] = { n: 0, t: 0 }; nombres.push(k); }
      g[k].n++; g[k].t = r2(g[k].t + f.a.aguinaldo); total = r2(total + f.a.aguinaldo); n++;
    });
    nombres.sort(function (a, b) { return a === 'Sin grupo' ? 1 : b === 'Sin grupo' ? -1 : a.localeCompare(b, 'es'); });
    var aMano = filas.filter(function (f) { return f.manual; }).length;
    var nombreDef = 'Aguinaldo ' + anio + (cerrados.length ? ' (cálculo ' + (cerrados.length + 1) + ')' : '');
    var html = '<p>Se guarda el cálculo de <b>todas las personas</b> (todos los grupos) tal como está ahora. Después ya no cambia aunque edites planillas o personal, ' +
      'y los archivos salen con estos montos. Si hace falta, se puede reabrir.</p>' +
      '<label class="campo">Nombre del cálculo <input id="agNom" value="' + e(nombreDef) + '"></label>' +
      '<div class="tabla-caja"><table class="tabla" data-sin-filtro data-sin-numero data-sin-total><thead><tr><th>Grupo</th><th class="num">Personas</th><th class="num">Aguinaldo</th></tr></thead><tbody>' +
      nombres.map(function (k) { return '<tr><td>' + e(k) + '</td><td class="num">' + g[k].n + '</td><td class="num">' + bs(g[k].t) + '</td></tr>'; }).join('') +
      '</tbody><tfoot><tr><td>TOTAL</td><td class="num">' + n + '</td><td class="num">' + bs(total) + '</td></tr></tfoot></table></div>' +
      (aMano ? '<div class="alerta aviso"><span>' + aMano + (aMano === 1 ? ' persona tiene' : ' personas tienen') + ' montos escritos a mano o sin planilla (se usó el sueldo básico). Revísalos antes de cerrar.</span></div>' : '');
    U.modal('Cerrar aguinaldo ' + anio, html, [
      { texto: 'Volver a revisar', clase: 'btn btn-fantasma' },
      { texto: 'Sí, cerrar', clase: 'btn btn-primario', accion: function (fondo) {
        var nom = String(U.$('#agNom', fondo).value || '').trim() || nombreDef;
        var u = (window.N && N.usuario && N.usuario()) || {};
        var rec = D.guardarAguinaldo({
          empresaId: emp.id, anio: anio, nombre: nom, cerradoEn: new Date().toISOString(), cerradoPor: u.email || '',
          fechaPago: pago.fecha || '', glosa: pago.glosa || '', total: total, personas: n,
          filas: filas.map(function (f) {
            var k = JSON.parse(JSON.stringify(f.emp)); delete k.documentos; delete k.notas;
            return { emp: k, meses: f.base.slice(), manual: !!f.manual, a: JSON.parse(JSON.stringify(f.a)) };
          })
        });
        U.aviso('Aguinaldo cerrado: ' + nom);
        listo(rec);
      } }
    ], { ancho: false });
  }

  /* =========================================================
     CERTIFICADOS DE TRABAJO
     ========================================================= */
  /* La hoja carta se achica para entrar completa en la columna de vista previa */
  function ajustarPrevia(caja) {
    var hojas = U.$$('.hoja', caja); if (!hojas.length) return;
    hojas.forEach(function (h) { h.style.zoom = ''; });
    var z = Math.min(1, (caja.clientWidth - 24) / (hojas[0].offsetWidth || 1));
    hojas.forEach(function (h) { h.style.zoom = z; });
  }
  V.certificados = function (cont, idEmp, pestana) {
    var emp = D.empresaActiva(); if (!emp) { cont.innerHTML = sinEmpresa(); return; }
    if (idEmp === 'boletas') { pestana = 'boletas'; idEmp = null; }
    var todos = D.empleados().slice().sort(function (a, b) { return U.nombreCompleto(a).localeCompare(U.nombreCompleto(b), 'es'); });
    var sel = (idEmp && D.empleado(idEmp)) || null;
    var esBol = pestana === 'boletas';
    var retirado = function (k) { return (k.estado || 'ACTIVO') === 'RETIRADO'; };
    /* Filtro Activos / Retirados / Todos (si llega un retirado elegido, se abre en Retirados) */
    var filtro = sel ? (retirado(sel) ? 'ret' : 'act') : 'act';
    var deFiltro = function () { return todos.filter(function (k) { return filtro === 'todos' || (filtro === 'ret') === retirado(k); }); };
    var opcionesTrab = function () {
      return [['', '— Elegir —']].concat(deFiltro().map(function (k) { return [k.id, U.nombreCompleto(k) + (retirado(k) ? ' (retirado)' : '')]; }));
    };
    var opcTrab = opcionesTrab();
    var cuenta = function (f) { return todos.filter(function (k) { return f === 'todos' || (f === 'ret') === retirado(k); }).length; };
    var filtroHtml = '<div class="campo-filtro ancho"><span>Mostrar</span><div class="pestanas filtro-trab" style="margin:0">' +
      [['act', 'Activos'], ['ret', 'Retirados'], ['todos', 'Todos']].map(function (f) { return '<button type="button" data-filtro="' + f[0] + '" aria-selected="' + (filtro === f[0]) + '">' + f[1] + ' (' + cuenta(f[0]) + ')</button>'; }).join('') + '</div></div>';
    var h = '<section class="portada" style="background-image:url(assets/fotos/contrato-euclides-oscuro.jpg);min-height:200px"><div class="txt"><span class="kicker">Documentos del personal</span>' +
      '<h1 style="font-size:clamp(30px,3.6vw,44px)">Certificados y boletas</h1><p>Elige a la persona, revisa el documento y descárgalo en PDF.</p></div></section>' +
      '<div class="pestanas seccion" style="margin-top:18px"><button data-pest="cert" aria-selected="' + !esBol + '">' + ic('certificado') + ' Certificado de trabajo</button>' +
      '<button data-pest="boletas" aria-selected="' + esBol + '">' + ic('boleta') + ' Boletas de pago</button></div>';
    if (!esBol) {
      h += '<div class="rejilla r2" style="align-items:start"><div class="tarjeta"><form class="form" id="fCert">' +
        filtroHtml + campo('Trabajador', 'emp', sel ? sel.id : '', 'select', { ancho: true, opciones: opcTrab }) +
        campo('Fecha del certificado', 'fecha', U.hoyIso(), 'date') +
        campo('¿Mostrar el sueldo?', 'conSueldo', '0', 'select', { opciones: [['0', 'No'], ['1', 'Sí, haber básico'], ['2', 'Sí, promedio de lo ganado (últimos 3 meses)']] }) +
        campo('Texto sobre su desempeño', 'conducta', 'Durante el tiempo de su relación laboral, {trato} ha demostrado responsabilidad, compromiso y capacidad en el ejercicio de sus funciones.', 'textarea', { ancho: true, ayuda: '{trato} se cambia solo por "el Sr. Apellido" o "la Sra. Apellido"' }) +
        '</form><div class="acciones" style="margin-top:14px"><button class="btn" id="certVer">' + ic('ojo') + 'Ver en grande</button><button class="btn btn-primario" id="certPdf">' + ic('imprimir') + 'Imprimir / PDF</button><button class="btn" id="certEnv">' + ic('correo') + 'Enviar (correo / Telegram)</button></div></div>' +
        '<div class="vista-previa" id="certPrev"></div></div>';
    } else {
      h += '<div class="rejilla r2" style="align-items:start"><div class="tarjeta"><form class="form" id="fBol">' +
        filtroHtml + campo('Trabajador', 'emp', sel ? sel.id : '', 'select', { ancho: true, opciones: opcTrab }) + '</form>' +
        '<div id="bolMeses" style="margin-top:14px"></div></div>' +
        '<div class="vista-previa" id="bolPrev"></div></div>';
    }
    cont.innerHTML = h;
    U.$$('[data-filtro]', cont).forEach(function (b) {
      b.onclick = function () {
        filtro = b.dataset.filtro;
        U.$$('[data-filtro]', cont).forEach(function (z) { z.setAttribute('aria-selected', String(z === b)); });
        var s2 = U.$('select[name=emp]', cont), antes = s2.value;
        s2.innerHTML = opcionesTrab().map(function (o) { return '<option value="' + e(o[0]) + '">' + e(o[1]) + '</option>'; }).join('');
        s2.value = deFiltro().some(function (k) { return k.id === antes; }) ? antes : '';
        s2.dispatchEvent(new Event('change', { bubbles: true }));
      };
    });
    U.$$('[data-pest]', cont).forEach(function (b) {
      b.onclick = function () {
        var f = U.$('#fCert', cont) || U.$('#fBol', cont), id = f ? leerForm(f).emp : '';
        location.hash = '#/certificados/' + (id || '') + (b.dataset.pest === 'boletas' ? (id ? '/boletas' : 'boletas') : '');
      };
    });

    if (!esBol) {
      var prev = function () {
        var d = leerForm(U.$('#fCert', cont)), k = D.empleado(d.emp);
        U.$('#certPrev', cont).innerHTML = k ? Doc.certificado(emp, k, { fecha: d.fecha, conSueldo: d.conSueldo, textoConducta: d.conducta }) : Relieve.vacio('certificados', 'Elige un trabajador para ver el certificado.');
        ajustarPrevia(U.$('#certPrev', cont));
        return { d: d, k: k };
      };
      prev();
      U.$('#fCert', cont).oninput = prev; U.$('#fCert', cont).onchange = prev;
      var imprimirCert = function () {
        var x = prev(); if (!x.k) { U.aviso('Elige un trabajador', 'error'); return; }
        Doc.imprimir(Doc.certificado(emp, x.k, { fecha: x.d.fecha, conSueldo: x.d.conSueldo, textoConducta: x.d.conducta }), false, 'Certificado de Trabajo - ' + U.nombreCompleto(x.k));
      };
      U.$('#certPdf', cont).onclick = imprimirCert;
      U.$('#certEnv', cont).onclick = function () {
        var x = prev(); if (!x.k) { U.aviso('Elige un trabajador', 'error'); return; }
        Envios.certificado(emp, x.k, Doc.certificado(emp, x.k, { fecha: x.d.fecha, conSueldo: x.d.conSueldo, textoConducta: x.d.conducta }));
      };
      U.$('#certVer', cont).onclick = function () {
        var x = prev(); if (!x.k) { U.aviso('Elige un trabajador', 'error'); return; }
        Visor.abrir({ titulo: 'Certificado de trabajo · ' + U.nombreCompleto(x.k), vistas: [{ nombre: 'Certificado', html: Doc.certificado(emp, x.k, { fecha: x.d.fecha, conSueldo: x.d.conSueldo, textoConducta: x.d.conducta }) }],
          acciones: [{ texto: 'Imprimir / PDF', icono: 'imprimir', primario: true, fn: imprimirCert }] });
      };
      return;
    }

    /* ----- Boletas de pago por persona ----- */
    var marcados = null, dup = false; // ids de planillas elegidas · en duplicado
    var mesesDe = function (id) {
      return D.planillas().filter(function (p) { return p.filas.some(function (f) { return f.empleadoId === id; }); })
        .sort(function (a, b) { return (b.anio * 12 + b.mes) - (a.anio * 12 + a.mes); });
    };
    var elegidas = function (id) { return mesesDe(id).filter(function (p) { return marcados.indexOf(p.id) >= 0; }); };
    var pintar = function () {
      var id = leerForm(U.$('#fBol', cont)).emp, k = D.empleado(id), caja = U.$('#bolMeses', cont), pv = U.$('#bolPrev', cont);
      if (!k) { caja.innerHTML = ''; pv.innerHTML = Relieve.vacio('finiquitos', 'Elige un trabajador para ver sus boletas.'); Relieve.dibujar(pv); return; }
      var meses = mesesDe(id);
      if (!meses.length) { caja.innerHTML = '<div class="alerta aviso"><span>Esta persona todavía no está en ninguna planilla.</span></div>'; pv.innerHTML = ''; return; }
      if (marcados === null) marcados = [meses[0].id];
      caja.innerHTML = '<p class="peq" style="margin-bottom:8px"><b>¿Qué meses?</b> Marca uno o varios. Salen en un solo PDF, dos boletas por hoja.</p>' +
        '<div class="acciones" style="margin-bottom:10px"><button type="button" class="btn btn-sm" data-ult="1">Último mes</button>' +
        '<button type="button" class="btn btn-sm" data-ult="3">Últimos 3 meses</button><button type="button" class="btn btn-sm" data-ult="6">Últimos 6 meses</button></div>' +
        '<div class="lista-meses">' + meses.map(function (p) {
          var c = D.calcularPlanilla(p), x = c.filas.find(function (f) { return f.fila.empleadoId === id; });
          return '<label class="check-mes"><input type="checkbox" value="' + p.id + '"' + (marcados.indexOf(p.id) >= 0 ? ' checked' : '') + '><span>' + nombrePeriodo(p) +
            (p.estado !== 'cerrada' ? ' <span class="etiqueta borrador">Borrador</span>' : '') + '</span><b>Bs ' + bs(x ? x.r.liquido : 0) + '</b></label>';
        }).join('') + '</div>' +
        '<label class="check-mes" style="margin-top:12px"><input type="checkbox" id="bolDup"' + (dup ? ' checked' : '') + '><span>En duplicado <span class="suave peq">(cada boleta 2 veces por hoja: trabajador y empresa)</span></span><span></span></label>' +
        '<div class="acciones" style="margin-top:14px"><button class="btn" id="bolVer">' + ic('ojo') + 'Ver en grande</button><button class="btn btn-primario" id="bolPdf">' + ic('imprimir') + 'Imprimir / PDF</button><button class="btn" id="bolEnv">' + ic('correo') + 'Enviar (correo / Telegram)</button></div>';
      U.$$('[data-ult]', caja).forEach(function (b) { b.onclick = function () { marcados = meses.slice(0, +b.dataset.ult).map(function (p) { return p.id; }); pintar(); }; });
      U.$$('input[type=checkbox]', caja).forEach(function (c) {
        c.onchange = function () { marcados = U.$$('input[type=checkbox]:checked', caja).map(function (z) { return z.value; }); pintar(); };
      });
      U.$('#bolDup', caja).onchange = function (ev) { dup = ev.target.checked; pintar(); };
      var lista = elegidas(id);
      pv.innerHTML = lista.length ? Doc.boletasPersona(emp, id, lista, dup) : '<p class="suave" style="padding:20px;text-align:center">Marca al menos un mes.</p>';
      ajustarPrevia(pv);
      var imprimirBol = function () {
        var l = elegidas(id); if (!l.length) { U.aviso('Marca al menos un mes', 'error'); return; }
        var rango = l.length === 1 ? nombrePeriodo(l[0]) : nombrePeriodo(l[l.length - 1]) + ' a ' + nombrePeriodo(l[0]);
        Doc.imprimir(Doc.boletasPersona(emp, id, l, dup), false, 'Boletas de Pago' + (dup ? ' (duplicado)' : '') + ' - ' + U.nombreCompleto(k) + ' - ' + rango);
      };
      U.$('#bolPdf', caja).onclick = imprimirBol;
      U.$('#bolEnv', caja).onclick = function () {
        var l = elegidas(id); if (!l.length) { U.aviso('Marca al menos un mes', 'error'); return; }
        Envios.boletasPersona(emp, k, l, dup);
      };
      U.$('#bolVer', caja).onclick = function () {
        var l = elegidas(id); if (!l.length) { U.aviso('Marca al menos un mes', 'error'); return; }
        Visor.abrir({ titulo: 'Boletas de pago · ' + U.nombreCompleto(k), vistas: [{ nombre: 'Boletas', html: Doc.boletasPersona(emp, id, l, dup) }],
          acciones: [{ texto: 'Imprimir / PDF', icono: 'imprimir', primario: true, fn: imprimirBol }] });
      };
    };
    U.$('#fBol', cont).onchange = function () { marcados = null; pintar(); };
    pintar();
  };

  /* =========================================================
     HISTORIAL
     ========================================================= */
  V.historial = function (cont) {
    var emp = D.empresaActiva(); if (!emp) { cont.innerHTML = sinEmpresa(); return; }
    var pl = D.planillas();
    var h = '<div class="tarjeta-cab"><div><span class="kicker">' + e(emp.razonSocial) + '</span><h2 style="font-size:30px">Historial de planillas</h2><p class="suave">Todas las planillas guardadas (reemplaza la hoja BDSueldos).</p></div>' +
      (pl.length ? '<button class="btn" id="hXls">' + ic('excel') + 'Descargar historial en Excel</button>' : '') + '</div>';
    if (!pl.length) h += '<div class="tarjeta vacio"><img src="assets/fotos/pitagoras-muestra-sistema.jpg" alt=""><h3>Sin planillas todavía</h3><p>Cuando crees la primera planilla aparecerá aquí.</p><a class="btn btn-primario" href="#/planilla">Crear planilla</a></div>';
    else {
      h += '<div class="tabla-caja"><table class="tabla"><thead><tr><th>Periodo</th><th>Estado</th><th class="num">Personas</th><th class="num">Total ganado</th><th class="num">Descuentos</th><th class="num">Líquido pagable</th><th class="num">Aportes patronales</th><th></th></tr></thead><tbody>' +
        pl.map(function (p) {
          var c = D.calcularPlanilla(p), t = c.totales;
          return '<tr><td class="nombre">' + nombrePeriodo(p) + '</td><td><span class="etiqueta ' + p.estado + '">' + (p.estado === 'cerrada' ? 'Cerrada' : 'Borrador') + '</span></td><td class="num">' + c.filas.length +
            '</td><td class="num">' + bs(t.totalGanado) + '</td><td class="num">' + bs(t.totalDescuentos) + '</td><td class="num"><b>' + bs(t.liquido) + '</b></td><td class="num">' + bs(t.cajaSalud + t.gestoraPatronal) +
            '</td><td><div class="acciones" style="flex-wrap:nowrap"><a class="btn btn-sm" href="#/planilla/' + p.id + '">Abrir</a><a class="btn btn-sm" href="#/generar/' + p.id + '">Archivos</a>' +
            (p.estado !== 'cerrada' ? '<button class="btn btn-sm btn-fantasma" data-del="' + p.id + '" title="Eliminar borrador">' + ic('borrar') + '</button>' : '') + '</div></td></tr>';
        }).join('') + '</tbody></table></div>';
    }
    cont.innerHTML = h;
    var bx = U.$('#hXls', cont); if (bx) bx.onclick = function () { X.historial(emp); U.aviso('Archivo descargado'); };
    U.$$('[data-del]', cont).forEach(function (b) {
      b.onclick = function () { U.confirmar('Eliminar planilla', 'Se eliminará este borrador de planilla.', 'Eliminar', function () { D.eliminarPlanilla(b.dataset.del); App.refrescar(); }, true); };
    });
  };

  /* =========================================================
     CONFIGURACIÓN
     ========================================================= */
  V.configuracion = function (cont) {
    var c = D.config(), local = D.resumenLocalAntiguo();
    var n = function (etq, k, ayuda, paso) { return campo(etq, k, c[k], 'number', { paso: paso || '0.01', ayuda: ayuda }); };
    /* % de hora extra por grupo: los grupos del personal + los ya configurados. Vacío = usa el general. */
    var mapaHE = c.recargoHEGrupos || {}, nombresHE = {};
    Object.keys(mapaHE).forEach(function (g) { nombresHE[Calc.claveGrupo(g)] = g; });
    D.get().empleados.forEach(function (k) { var g = String(k.grupo || '').trim(); if (g && !nombresHE[Calc.claveGrupo(g)]) nombresHE[Calc.claveGrupo(g)] = g; });
    var listaHE = Object.keys(nombresHE).map(function (k) { return nombresHE[k]; }).sort(function (a, b) { return a.localeCompare(b, 'es'); });
    var valorHEGrupo = function (g) { var v = ''; Object.keys(mapaHE).forEach(function (n) { if (Calc.claveGrupo(n) === Calc.claveGrupo(g)) v = mapaHE[n]; }); return v === null || v === undefined ? '' : v; };
    var gruposHE = listaHE.map(function (g, i) {
      var pctG = Calc.num(valorHEGrupo(g) === '' ? c.recargoHoraExtra : valorHEGrupo(g)), veces = function (x) { return '×' + String(Math.round(x * 100) / 100).replace('.', ','); };
      return '<label class="campo">Hora extra del grupo «' + e(g) + '» (%)<input type="number" step="1" inputmode="decimal" data-he-grupo="' + e(g) + '" value="' + e(valorHEGrupo(g)) + '" placeholder="Usa el general (' + e(c.recargoHoraExtra) + ')">' +
        '<span class="ayuda">' + (i === 0 ? 'Vacío = usa el general. 100% = ×2, como la ley. ' : '') + 'Hora extra ' + veces(1 + pctG / 100) + ' · nocturna ' + veces(1 + (pctG + Calc.num(c.recargoNocturno)) / 100) + ' la hora normal.</span></label>';
    }).join('');
    var h = '<div class="tarjeta-cab"><div><span class="kicker">Parámetros de ley</span><h2 style="font-size:30px">Configuración</h2><p class="suave">Valores que usa el sistema para calcular. Se aplican a todas las empresas y a las planillas en borrador.</p></div></div>' +
      '<div class="rejilla r2" style="align-items:start"><div class="tarjeta"><form class="form" id="fCfg">' +
      '<fieldset class="ancho"><legend>Generales</legend><div class="form">' + n('Salario Mínimo Nacional (Bs)', 'smn', 'Cambia cada año con el decreto de incremento salarial') + n('Horas por día', 'horasDia', '', '1') + '</div></fieldset>' +
      '<fieldset class="ancho"><legend>Descuentos al trabajador</legend><div class="form">' + n('AFP / Gestora laboral (%)', 'afpLaboral') +
      campo('ANS tramo 1: desde Bs', 'ans0d', c.ansTramos[0].desde, 'number') + campo('ANS tramo 1: %', 'ans0t', c.ansTramos[0].tasa, 'number', { paso: '0.01' }) +
      campo('ANS tramo 2: desde Bs', 'ans1d', c.ansTramos[1].desde, 'number') + campo('ANS tramo 2: %', 'ans1t', c.ansTramos[1].tasa, 'number', { paso: '0.01' }) +
      campo('ANS tramo 3: desde Bs', 'ans2d', c.ansTramos[2].desde, 'number') + campo('ANS tramo 3: %', 'ans2t', c.ansTramos[2].tasa, 'number', { paso: '0.01' }) + '</div></fieldset>' +
      '<fieldset class="ancho"><legend>RC-IVA</legend><div class="form">' + n('Tasa RC-IVA (%)', 'rcIva') + n('Mínimo no imponible (en SMN)', 'rcIvaMinNoImponibleSMN', 'Ley: 2 salarios mínimos', '1') +
      n('Crédito 13% sobre (en SMN)', 'rcIvaCreditoSMN', 'Ley: 13% de 2 salarios mínimos. Tu Excel usaba 1.', '1') + '</div></fieldset>' +
      '<fieldset class="ancho"><legend>Ingresos</legend><div class="form">' + n('Recargo hora extra general (%)', 'recargoHoraExtra', '50% = ×1,5, acordado con Yango para el trabajo de fin de semana (sábados 4 h activadores y soporte; domingos 8 h soporte). La Ley General del Trabajo indica 100%. Se usa para todos, salvo los grupos de abajo.', '1') +
      gruposHE +
      n('Recargo nocturno (%)', 'recargoNocturno', 'Horas extra hechas entre las 20:00 y las 06:00: se pagan como hora extra y además se suma este % del valor de la hora normal (básico ÷ 30 ÷ 8 × 25 %).', '1') +
      campo('Redondear valor hora a centavos', 'redondearValorHora', c.redondearValorHora ? '1' : '0', 'select', { opciones: [['0', 'No (como la planilla del cliente)'], ['1', 'Sí']] }) +
      n('Bono antigüedad: base en SMN', 'antiguedadBaseSMN', 'D.S. 21137: 3 salarios mínimos. Tu Excel usaba 1.', '1') +
      campo('Bono antigüedad proporcional a días', 'antiguedadProporcional', c.antiguedadProporcional ? '1' : '0', 'select', { opciones: [['1', 'Sí'], ['0', 'No']] }) + '</div></fieldset>' +
      '<fieldset class="ancho"><legend>Aportes de la empresa</legend><div class="form">' + n('Caja de salud (%)', 'cajaSalud') + n('Gestora patronal (%)', 'gestoraPatronal') +
      n('Previsión indemnización (%)', 'provIndemnizacion') + n('Previsión aguinaldo (%)', 'provAguinaldo') + '</div></fieldset>' +
      '</form><div class="acciones"><button class="btn btn-primario" id="gCfg">Guardar configuración</button><button class="btn btn-fantasma" id="rCfg">Volver a los valores por defecto</button></div></div>' +
      '<div class="rejilla"><div class="tarjeta"><h3>Copia de seguridad</h3><p class="suave" style="margin:4px 0 14px">Tus datos ya se guardan en la nube. Igual conviene descargar una copia cada mes y guardarla en tu Google Drive, por si alguien borra algo por error. Restaurar una copia reemplaza los datos de la nube para todos.</p>' +
      '<div class="acciones"><button class="btn btn-primario" id="bkExp">' + ic('generar') + 'Descargar copia</button><button class="btn" id="bkImp">' + ic('subir') + 'Restaurar copia</button></div>' +
      (D.get().actualizado ? '<p class="suave peq" style="margin-top:10px">Último cambio guardado: ' + new Date(D.get().actualizado).toLocaleString('es-BO') + '</p>' : '') + '</div>' +
      '<div class="tarjeta" style="padding:0;overflow:hidden"><img src="assets/fotos/los-cuatro-oscuro.jpg" alt="Los clásicos de los números junto al Contador Virtual de CONTAX" style="width:100%;aspect-ratio:16/9;object-fit:cover">' +
      '<div style="padding:18px 20px"><span class="kicker">NUMMEROS × CONTAX</span><h3 style="margin-top:4px">Sistemas a la medida de tu empresa.</h3><p class="suave peq" style="margin-top:6px">Sistema desarrollado por NUMMEROS. Servicio contable y de recursos humanos de CONTAX.</p>' +
      '<div class="acciones" style="margin-top:12px;align-items:center"><span class="etiqueta" data-version></span><button class="btn btn-sm" id="buscarVersion">Buscar actualizaciones</button></div></div></div>' +
      '<div class="tarjeta"><h3>Personas con acceso</h3><p style="margin:4px 0 8px">Desde la versión 31 se entra con los <b>usuarios del Panel de CONTAX</b>. Los permisos se dan en <b>Panel → Usuarios → columna RRHH</b>: Administrador, Solo lectura (auditoría) o Sin acceso.</p><p class="suave" style="margin:0 0 14px">Abajo: cuentas de Google del acceso anterior (siguen funcionando mientras tanto).</p><div id="listaAcceso" class="suave peq">Cargando…</div></div>' +
      (local ? '<div class="tarjeta"><h3>Datos de esta computadora</h3><p class="suave" style="margin:4px 0 14px">Antes de la nube, los datos se guardaban solo aquí: ' + local.empresas + ' empresa(s), ' + local.empleados + ' trabajador(es) y ' + local.planillas + ' planilla(s)' +
        (local.subido ? '. Ya se revisaron el ' + new Date(local.subido).toLocaleString('es-BO') : '') + '. Siguen guardados aquí como respaldo.</p>' +
        '<button class="btn" id="subirLocal">' + ic('subir') + 'Subir estos datos a la nube</button></div>' : '') +
      (N.esAdmin() ? '<div class="tarjeta"><h3>Zona de cuidado</h3><p class="suave" style="margin:4px 0 14px">Borra todas las empresas, el personal y las planillas de la nube, para todas las personas.</p><button class="btn btn-peligro" id="borrarTodo">' + ic('borrar') + 'Borrar todos los datos</button></div>' : '') + '</div></div>';
    cont.innerHTML = h;
    U.$('#gCfg', cont).onclick = function () {
      var d = leerForm(U.$('#fCfg', cont)), nc = JSON.parse(JSON.stringify(c));
      ['smn', 'horasDia', 'afpLaboral', 'rcIva', 'rcIvaMinNoImponibleSMN', 'rcIvaCreditoSMN', 'recargoHoraExtra', 'recargoNocturno', 'antiguedadBaseSMN', 'cajaSalud', 'gestoraPatronal', 'provIndemnizacion', 'provAguinaldo']
        .forEach(function (k) { nc[k] = Calc.num(d[k]); });
      nc.recargoHEGrupos = {};
      Array.prototype.forEach.call(cont.querySelectorAll('[data-he-grupo]'), function (inp) { if (String(inp.value).trim() !== '') nc.recargoHEGrupos[inp.getAttribute('data-he-grupo')] = Calc.num(inp.value); });
      nc.antiguedadProporcional = d.antiguedadProporcional === '1';
      nc.redondearValorHora = d.redondearValorHora === '1';
      nc.ansTramos = [0, 1, 2].map(function (i) { return { desde: Calc.num(d['ans' + i + 'd']), tasa: Calc.num(d['ans' + i + 't']) }; });
      D.guardarConfig(nc); U.aviso('Configuración guardada');
    };
    U.$('#rCfg', cont).onclick = function () { U.confirmar('Valores de ley', 'Se restaurarán los valores por defecto.', 'Restaurar', function () { D.restaurarConfig(); App.refrescar(); }); };
    if (global.VersionApp) { VersionApp.pintar(); U.$('#buscarVersion', cont).onclick = function () { VersionApp.revisar(true); }; }
    else U.$('#buscarVersion', cont).hidden = true;
    U.$('#bkExp', cont).onclick = function () { U.descargar('Respaldo_NUMMEROS_RRHH_' + U.hoyIso() + '.json', D.exportarRespaldo(), 'application/json'); };
    U.$('#bkImp', cont).onclick = function () {
      var inp = document.createElement('input'); inp.type = 'file'; inp.accept = '.json';
      inp.onchange = function () {
        var r = new FileReader();
        r.onload = function () {
          U.confirmar('Restaurar copia', 'Los datos actuales de la nube se reemplazarán por los de la copia, para todas las personas.', 'Restaurar', function () {
            try { D.importarRespaldo(r.result); App.refrescar(); U.aviso('Copia restaurada'); } catch (err) { U.modal('No se pudo restaurar', '<div class="alerta error">' + e(err.message) + '</div>'); }
          });
        };
        r.readAsText(inp.files[0]);
      };
      inp.click();
    };
    if (U.$('#borrarTodo', cont)) U.$('#borrarTodo', cont).onclick = function () {
      U.confirmar('Borrar todo', 'Se borrarán TODOS los datos de la nube, para todas las personas. Descarga antes una copia de seguridad.', 'Borrar todo', function () { D.borrarTodo(); App.refrescar(); }, true);
    };
    if (U.$('#subirLocal', cont)) U.$('#subirLocal', cont).onclick = function () {
      U.confirmar('Subir datos de esta computadora', 'Los datos de la nube se reemplazarán por los de esta computadora, para todas las personas. Descarga antes una copia de seguridad si tienes dudas.', 'Subir y reemplazar', function () {
        D.subirLocalAntiguo().then(function (ok) { App.refrescar(); if (ok) U.aviso('Listo: los datos de esta computadora ya están en la nube'); });
      }, true);
    };

    /* Personas con acceso */
    var pintarAcceso = function () {
      var caja = U.$('#listaAcceso', cont); if (!caja) return;
      N.listarAutorizados().then(function (l) {
        var admin = N.esAdmin();
        var filas = '<tr><td>' + e(N.DUENO) + '</td><td>Administrador principal</td><td></td></tr>' + l.filter(function (x) { return x.correo !== N.DUENO; }).map(function (x) {
          return '<tr><td>' + e(x.correo) + (x.nombre ? '<br><span class="suave peq">' + e(x.nombre) + '</span>' : '') + '</td><td>' + (x.admin ? 'Administrador' : 'Usuario') + '</td><td>' +
            (admin ? '<button class="btn btn-sm btn-fantasma" data-quitar="' + e(x.correo) + '">Quitar</button>' : '') + '</td></tr>';
        }).join('');
        caja.className = '';
        caja.innerHTML = '<div class="tabla-caja"><table class="tabla"><thead><tr><th>Correo</th><th>Permiso</th><th></th></tr></thead><tbody>' + filas + '</tbody></table></div>' +
          (admin ? '<form class="form" id="fAcceso" style="margin-top:14px" onsubmit="return false">' + campo('Correo de Google', 'correo', '', 'email') + campo('Nombre (opcional)', 'nombre', '', 'text') +
            campo('Permiso', 'admin', '0', 'select', { opciones: [['0', 'Usuario (usa el sistema)'], ['1', 'Administrador (además agrega o quita personas)']] }) + '</form>' +
            '<div class="acciones"><button class="btn btn-primario" id="agrAcceso">' + ic('personal') + 'Dar acceso</button></div>' : '<p class="suave peq" style="margin-top:10px">Solo un administrador puede agregar o quitar personas.</p>');
        U.$$('[data-quitar]', caja).forEach(function (b) {
          b.onclick = function () {
            var cor = b.getAttribute('data-quitar');
            U.confirmar('Quitar acceso', cor + ' ya no podrá entrar al sistema.', 'Quitar', function () {
              N.quitarAutorizado(cor).then(function () { U.aviso('Acceso quitado'); pintarAcceso(); }).catch(function (err) { U.aviso('No se pudo: ' + err.message, 'error'); });
            }, true);
          };
        });
        if (U.$('#agrAcceso', caja)) U.$('#agrAcceso', caja).onclick = function () {
          var d = leerForm(U.$('#fAcceso', caja));
          N.autorizar(d.correo, d.nombre, d.admin === '1').then(function () { U.aviso('Listo: ' + d.correo + ' ya puede entrar con su cuenta de Google'); pintarAcceso(); })
            .catch(function (err) { U.aviso('No se pudo: ' + err.message, 'error'); });
        };
      }).catch(function (err) { caja.textContent = 'No se pudo cargar la lista: ' + err.message; });
    };
    pintarAcceso();
  };

  /* Ayudantes que usan otras pantallas (js/tramites.js) */
  V._h = { campo: campo, leerForm: leerForm, ajustarPrevia: ajustarPrevia, sinEmpresa: sinEmpresa };

  global.V = V;
})(window);
