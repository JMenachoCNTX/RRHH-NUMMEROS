/* NUMMEROS RRHH — Todos los botones solo con ícono (versión 47, pedido de Jhonny).
   Vigila la página: a cada botón (.btn) le pone un ícono según su texto (si no tiene uno), guarda el texto como nombre
   (title/aria-label) y lo oculta. Al pasar el cursor (o enfocar con el teclado) sale una etiqueta con el nombre.
   Para dejar un botón con texto: data-con-texto. Las pestañas y subpestañas (.pestanas) no son .btn: conservan su nombre. */
(function (global) {
  'use strict';
  var P = {
    imprimir: '<path d="M6 9V3h12v6"/><rect x="3" y="9" width="18" height="8" rx="2"/><path d="M7 14h10v7H7z"/>',
    ojo: '<path d="M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7S2 12 2 12z"/><circle cx="12" cy="12" r="3"/>',
    pdf: '<path d="M6 3h9l4 4v14H6z"/><path d="M14 3v5h5"/><path d="M12 11v6M9.5 14.5L12 17l2.5-2.5"/>',
    excel: '<path d="M2.5 5.2L13 3.2v17.6L2.5 18.8z"/><path d="M5.6 8.8l4 6.4M9.6 8.8l-4 6.4"/><path d="M13 6h7.2a1 1 0 0 1 1 1v10a1 1 0 0 1-1 1H13"/><path d="M15 9h1.2M17.8 9h1.6M15 12h1.2M17.8 12h1.6M15 15h1.2M17.8 15h1.6"/>',
    banco: '<path d="M3 10l9-6 9 6"/><path d="M5 10v8M9 10v8M15 10v8M19 10v8M3 20h18"/>',
    gobierno: '<path d="M4 21h16M5 21V11M19 21V11M9 21v-6h6v6M3 11l9-7 9 7z"/>',
    correo: '<rect x="3" y="5" width="18" height="14" rx="2"/><path d="M3 7l9 6 9-6"/>',
    enviar: '<path d="M22 2L11 13"/><path d="M22 2l-7 20-4-9-9-4z"/>',
    compartir: '<circle cx="18" cy="5" r="3"/><circle cx="6" cy="12" r="3"/><circle cx="18" cy="19" r="3"/><path d="M8.6 13.5l6.8 4M15.4 6.5l-6.8 4"/>',
    descargar: '<path d="M12 3v12"/><path d="M7 10l5 5 5-5"/><path d="M4 21h16"/>',
    subir: '<path d="M12 21V9"/><path d="M7 14l5-5 5 5"/><path d="M4 3h16"/>',
    clip: '<path d="M21 11.5l-8.6 8.6a5.5 5.5 0 0 1-7.8-7.8l8.6-8.6a3.7 3.7 0 0 1 5.2 5.2l-8.6 8.6a1.8 1.8 0 0 1-2.6-2.6l7.9-7.9"/>',
    guardar: '<path d="M5 3h11l3 3v15H5z"/><path d="M8 3v6h8V3M8 21v-7h8v7"/>',
    candado: '<rect x="5" y="11" width="14" height="10" rx="2"/><path d="M8 11V7a4 4 0 0 1 8 0v4"/>',
    abierto: '<rect x="5" y="11" width="14" height="10" rx="2"/><path d="M8 11V7a4 4 0 0 1 7.5-2"/>',
    x: '<path d="M6 6l12 12M18 6L6 18"/>',
    check: '<path d="M4 12.5l5 5L20 6.5"/>',
    borrar: '<path d="M4 7h16M10 11v6M14 11v6M6 7l1 13h10l1-13M9 7V4h6v3"/>',
    limpiar: '<path d="M16 3l5 5-11 11H5v-5z"/><path d="M4 21h16"/>',
    editar: '<path d="M4 20h4L19 9l-4-4L4 16z"/>',
    mas: '<path d="M12 5v14M5 12h14"/>',
    grupo: '<circle cx="9" cy="8" r="3.2"/><path d="M3 20c0-3.3 2.7-6 6-6s6 2.7 6 6"/><path d="M16 4.5a3 3 0 0 1 0 6M18 14c2 .7 3 2.8 3 6"/>',
    copiar: '<rect x="8" y="8" width="12" height="12" rx="2"/><path d="M16 8V5a1 1 0 0 0-1-1H5a1 1 0 0 0-1 1v10a1 1 0 0 0 1 1h3"/>',
    buscar: '<circle cx="11" cy="11" r="7"/><path d="M20 20l-3.5-3.5"/>',
    filtro: '<path d="M3 5h18l-7 8v6l-4 2v-8z"/>',
    refrescar: '<path d="M20 11a8 8 0 1 0-2.3 5.7"/><path d="M20 4v7h-7"/>',
    volver: '<path d="M19 12H5M11 6l-6 6 6 6"/>',
    abrir: '<path d="M14 4h6v6M20 4l-9 9"/><path d="M18 14v6H4V6h6"/>',
    entrar: '<path d="M15 3h4a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2h-4M10 17l5-5-5-5M15 12H3"/>',
    salir: '<path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4M16 17l5-5-5-5M21 12H9"/>',
    boleta: '<rect x="4" y="3" width="16" height="18" rx="2"/><path d="M8 8h8M8 12h8M8 16h5"/>',
    documento: '<path d="M6 3h9l4 4v14H6z"/><path d="M14 3v5h5"/><path d="M9 13h7M9 17h5"/>',
    planilla: '<rect x="3" y="4" width="18" height="16" rx="2"/><path d="M3 9h18M9 9v11M15 9v11"/>',
    persona: '<circle cx="12" cy="8" r="3.5"/><path d="M5 20c0-3.9 3.1-7 7-7s7 3.1 7 7"/>',
    empresa: '<path d="M4 21V5h10v16M14 9h6v12M3 21h18M7 9h3M7 13h3M7 17h3"/>',
    mensaje: '<path d="M4 5h16v11H8l-4 4z"/><path d="M8 9h8M8 12h5"/>',
    grafico: '<path d="M4 20V4M4 20h16"/><path d="M8 16v-4M12 16V8M16 16v-6"/>',
    calendario: '<rect x="3" y="5" width="18" height="16" rx="2"/><path d="M3 10h18M8 3v4M16 3v4"/>',
    flechaArriba: '<path d="M12 20V5M6 11l6-6 6 6"/>',
    config: '<circle cx="12" cy="12" r="3"/><path d="M12 2v3M12 19v3M2 12h3M19 12h3M4.9 4.9l2.1 2.1M17 17l2.1 2.1M19.1 4.9L17 7M7 17l-2.1 2.1"/>',
    expandir: '<path d="M4 9V4h5M20 9V4h-5M4 15v5h5M20 15v5h-5"/>',
    siguiente: '<path d="M5 12h14M13 6l6 6-6 6"/>'
  };
  /* Texto del botón → ícono (la primera regla que coincide). Texto sin tildes y en minúsculas. */
  var REGLAS = [
    [/volver a revisar|volver|atras|regresar/, 'volver'],
    [/imprim/, 'imprimir'],
    [/^ver\b|\bver\b|vista previa|mostrar/, 'ojo'],
    [/ministerio|ovt/, 'gobierno'],
    [/pdf/, 'pdf'],
    [/excel|csv|xlsx/, 'excel'],
    [/banco|ganadero/, 'banco'],
    [/correo|e-?mail/, 'correo'],
    [/compartir/, 'compartir'],
    [/enviar|mandar/, 'enviar'],
    [/adjuntar|elegir archivo|archivos/, 'clip'],
    [/subir el sueldo|incrementar/, 'flechaArriba'],
    [/subir|importar|datos del cliente|cargar/, 'subir'],
    [/descargar|generar|exportar/, 'descargar'],
    [/reabrir|desbloquear/, 'abierto'],
    [/cerrar (la )?planilla|cerrar aguinaldo|cerrar el|bloquear/, 'candado'],
    [/guardar/, 'guardar'],
    [/^cerrar$|cancelar|^no\b|descartar/, 'x'],
    [/limpiar/, 'limpiar'],
    [/borrar|eliminar|quitar/, 'borrar'],
    [/editar|corregir|modificar|cambiar/, 'editar'],
    [/grupo/, 'grupo'],
    [/agregar|nuev|registrar|anadir|^\+/, 'mas'],
    [/copiar|duplicar|copia/, 'copiar'],
    [/buscar/, 'buscar'],
    [/filtro/, 'filtro'],
    [/actualizar|recalcular|automatico|restaurar|rehacer|de nuevo/, 'refrescar'],
    [/abrir|ir a/, 'abrir'],
    [/entrar|ingresar|iniciar sesion/, 'entrar'],
    [/salir|cerrar sesion/, 'salir'],
    [/boleta/, 'boleta'],
    [/certificado|contrato|carta|documento|finiquito|memo/, 'documento'],
    [/planilla/, 'planilla'],
    [/personal|trabajador|persona/, 'persona'],
    [/empresa/, 'empresa'],
    [/mensaje|whatsapp|telegram/, 'mensaje'],
    [/resumen|informe|reporte|grafico/, 'grafico'],
    [/vacacion|fecha|mes/, 'calendario'],
    [/configur|ajuste/, 'config'],
    [/pantalla completa|expandir|ampliar/, 'expandir'],
    [/^si\b|aceptar|confirmar|listo|entendido|marcar|aplicar|continuar|hecho|ok\b/, 'check'],
    [/siguiente|adelante/, 'siguiente']
  ];
  function svg(n) { return '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + P[n] + '</svg>'; }
  function iconoPara(t) {
    var s = t.toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '').trim();
    for (var i = 0; i < REGLAS.length; i++) if (REGLAS[i][0].test(s)) return REGLAS[i][1];
    return 'check';
  }
  function textoPropio(b) {
    var t = '';
    b.childNodes.forEach(function (n) {
      if (n.nodeType === 3) t += n.textContent;
      else if (n.nodeType === 1 && !/^(svg|input|select)$/i.test(n.tagName) && !n.classList.contains('btn-num')) t += n.textContent;
    });
    return t.replace(/\s+/g, ' ').trim();
  }
  function preparar(b) {
    if (b.hasAttribute('data-con-texto') || b.closest('.barra')) return;
    var listo = b.classList.contains('solo-icono') && b.querySelector(':scope > .btn-txt') && b.querySelector(':scope > svg');
    var sueltos = Array.prototype.some.call(b.childNodes, function (n) { return (n.nodeType === 3 && n.textContent.trim()) || (n.nodeType === 1 && n.tagName !== 'svg' && n.tagName !== 'INPUT' && !n.classList.contains('btn-txt') && !n.classList.contains('btn-num')); });
    if (listo && !sueltos) return;
    var t = textoPropio(b);
    if (!t) { if (b.querySelector('svg')) b.classList.add('solo-icono'); return; }
    /* Un número entre paréntesis (ej. «Pendientes (3)») se sigue viendo como cifra */
    var num = (t.match(/\((\d+)\)\s*$/) || [])[1];
    var otros = [];
    Array.prototype.slice.call(b.childNodes).forEach(function (n) {
      if (n.nodeType === 3 || (n.nodeType === 1 && n.tagName !== 'svg' && n.tagName !== 'INPUT' && n.tagName !== 'SELECT')) { otros.push(n); }
    });
    otros.forEach(function (n) { n.parentNode.removeChild(n); });
    var tieneSvg = b.querySelector(':scope > svg');
    if (!tieneSvg) b.insertAdjacentHTML('afterbegin', svg(iconoPara(t)));
    var sp = document.createElement('span'); sp.className = 'btn-txt'; sp.textContent = t; b.appendChild(sp);
    if (num) { var nn = document.createElement('span'); nn.className = 'btn-num'; nn.textContent = num; b.appendChild(nn); }
    b.setAttribute('aria-label', t);
    b.setAttribute('data-tip', b.getAttribute('title') && b.getAttribute('title') !== t ? t + ' · ' + b.getAttribute('title') : t);
    b.removeAttribute('title');
    b.classList.add('solo-icono');
  }
  var pendiente = false;
  function revisar() {
    pendiente = false;
    document.querySelectorAll('.btn').forEach(preparar);
  }
  function pedir() { if (!pendiente) { pendiente = true; requestAnimationFrame(revisar); } }

  /* Etiqueta con el nombre al pasar el cursor */
  var tip = null, actual = null;
  function mostrar(el) {
    var txt = el.getAttribute('data-tip') || el.getAttribute('aria-label'); if (!txt) return;
    var lado = el.matches('#menu a');
    if (!tip) { tip = document.createElement('div'); tip.className = 'punta-tip'; tip.setAttribute('role', 'tooltip'); document.body.appendChild(tip); }
    actual = el; tip.textContent = txt;
    var r = el.getBoundingClientRect(); tip.style.left = '0px'; tip.style.top = '0px'; tip.classList.add('ver');
    tip.classList.toggle('lado', lado);
    var w = tip.offsetWidth, h = tip.offsetHeight, x, y;
    if (lado) { x = r.right + 14; y = r.top + r.height / 2 - h / 2; }
    else { x = Math.min(Math.max(8, r.left + r.width / 2 - w / 2), innerWidth - w - 8); y = r.top - h - 8; if (y < 8) y = r.bottom + 8; }
    tip.style.left = x + 'px'; tip.style.top = y + 'px';
  }
  function ocultar() { actual = null; if (tip) tip.classList.remove('ver'); }
  document.addEventListener('mouseover', function (ev) { var el = ev.target.closest && ev.target.closest('.solo-icono[data-tip]') || (innerWidth > 900 && ev.target.closest('#menu a')); if (el && el !== actual) mostrar(el); else if (!el && actual) ocultar(); });
  document.addEventListener('focusin', function (ev) { var el = ev.target.closest && (ev.target.closest('.solo-icono[data-tip]') || (innerWidth > 900 && ev.target.closest('#menu a'))); if (el) mostrar(el); });
  document.addEventListener('focusout', ocultar);
  document.addEventListener('scroll', ocultar, true);
  document.addEventListener('click', function () { setTimeout(ocultar, 50); }, true);

  function iniciar() {
    revisar();
    new MutationObserver(pedir).observe(document.body, { childList: true, subtree: true, characterData: true });
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', iniciar); else iniciar();
  global.Botones = { revisar: revisar, iconoPara: iconoPara };
})(window);
