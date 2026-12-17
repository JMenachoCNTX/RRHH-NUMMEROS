/* NUMMEROS RRHH — íconos en relieve (versión 45)
   Copiados del artefacto «Web NUMMEROS» (manual de marca): placa circular en relieve, sombra larga en diagonal
   y filo de luz. Se dibujan en SVG y se vuelven a dibujar al cambiar entre modo claro y oscuro.
   Uso: <span class="relieve" data-icono="planilla"></span>  →  Relieve.dibujar() */
(function (global) {
  'use strict';
  var RTH = {
    dark: { bg1: '#163832', bg2: '#051F20', b1: '#1F4A40', b2: '#0B2B26', f1: '#DAF1DE', f2: '#7FAE92', rim: '#FFFFFF', rimO: .75, sh: '#000000', shO: .55 },
    light: { bg1: '#FFFFFF', bg2: '#DAF1DE', b1: '#FFFFFF', b2: '#E3F1E7', f1: '#2E6B5B', f2: '#163832', rim: '#FFFFFF', rimO: .95, sh: '#163832', shO: .22 }
  };
  var RU = 0;
  function defs(id, t) {
    return '<linearGradient id="' + id + 'bg" x1="1" y1="0" x2="0" y2="1"><stop offset="0" stop-color="' + t.bg1 + '"/><stop offset="1" stop-color="' + t.bg2 + '"/></linearGradient>' +
      '<linearGradient id="' + id + 'b" x1="1" y1="0" x2="0" y2="1"><stop offset="0" stop-color="' + t.b1 + '"/><stop offset="1" stop-color="' + t.b2 + '"/></linearGradient>' +
      '<linearGradient id="' + id + 'f" x1="1" y1="0" x2="0" y2="1"><stop offset="0" stop-color="' + t.f1 + '"/><stop offset="1" stop-color="' + t.f2 + '"/></linearGradient>' +
      '<linearGradient id="' + id + 'r" x1="1" y1="0" x2="0" y2="1"><stop offset="0" stop-color="' + t.rim + '" stop-opacity="' + t.rimO + '"/><stop offset=".55" stop-color="' + t.rim + '" stop-opacity="0"/></linearGradient>' +
      '<filter id="' + id + 's" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="9"/></filter><filter id="' + id + 'x"><feGaussianBlur stdDeviation="1.6"/></filter>';
  }
  /* Trazos en una cuadrícula de 100 × 100 (mismo estilo que el manual) */
  var G = {
    inicio: '<path d="M16 50l34-30 34 30"/><path d="M26 44v40h48V44"/><path d="M43 84V64h14v20"/>',
    planilla: '<rect x="16" y="20" width="68" height="60" rx="9"/><path d="M16 40h68M40 40v40M62 40v40"/>',
    generar: '<path d="M50 14v50"/><path d="M30 46l20 20 20-20"/><path d="M20 84h60"/>',
    historial: '<circle cx="50" cy="50" r="34"/><path d="M50 30v22l14 9"/>',
    personal: '<circle cx="50" cy="34" r="14"/><path d="M22 86c3-18 14-26 28-26s25 8 28 26"/>',
    certificados: '<path d="M26 12h34l16 16v60H26z"/><path d="M38 56l9 9 17-19"/>',
    aguinaldos: '<rect x="16" y="40" width="68" height="44" rx="8"/><path d="M50 40v44M16 56h68"/><path d="M50 40c-6-14-24-16-24-5s24 5 24 5zM50 40c6-14 24-16 24-5s-24 5-24 5z"/>',
    finiquitos: '<path d="M28 14h44v72l-8-6-7 6-7-6-7 6-7-6-8 6z"/><path d="M40 34h20M40 50h20"/>',
    cartas: '<rect x="14" y="24" width="72" height="52" rx="9"/><path d="M16 28l34 26 34-26"/>',
    control: '<rect x="16" y="24" width="68" height="60" rx="9"/><path d="M16 44h68M34 14v18M66 14v18"/><path d="M38 64l8 8 16-16"/>',
    empresas: '<path d="M22 86V18h36v68M58 40h20v46M14 86h72"/><path d="M34 32h12M34 48h12M34 64h12"/>',
    configuracion: '<circle cx="50" cy="50" r="14"/><path d="M50 14v12M50 74v12M14 50h12M74 50h12M25 25l8 8M67 67l8 8M75 25l-8 8M33 67l-8 8"/>',
    reporte: '<path d="M20 82h60M30 82V58M50 82V36M70 82V20"/>',
    aprobado: '<path d="M20 52l20 20 40-42"/>',
    seguridad: '<rect x="24" y="46" width="52" height="40" rx="9"/><path d="M34 46V34a16 16 0 0 1 32 0v12"/>',
    buscar: '<circle cx="44" cy="44" r="24"/><path d="M62 62l20 20"/>'
  };
  function icono(nombre, modo) {
    var t = RTH[modo], id = 'rl' + (RU++), g = G[nombre] || G.reporte;
    var sh = '<circle cx="120" cy="120" r="84"';
    var shp = function (p) { return '<g transform="translate(65 65) scale(1.1)" fill="none" stroke="' + p + '" stroke-width="11" stroke-linecap="round" stroke-linejoin="round">' + g + '</g>'; };
    var ext = '<g clip-path="url(#' + id + 'c)" filter="url(#' + id + 'x)">';
    for (var k = 90; k >= 2; k -= 3) ext += '<g transform="translate(' + (-k) + ' ' + k + ')" opacity="' + (t.shO * .28 * (1 - k / 96)).toFixed(3) + '">' + shp(t.sh) + '</g>';
    ext += '</g><g transform="translate(-1.6 1.6)">' + shp(t.rim) + '</g><g opacity="' + (1 - t.rimO + .05) + '">' + shp(t.sh) + '</g>' + shp('url(#' + id + 'f)');
    return '<svg viewBox="0 0 240 240" aria-hidden="true"><defs>' + defs(id, t) + '<clipPath id="' + id + 'c">' + sh + '/></clipPath></defs>' +
      '<rect width="240" height="240" fill="url(#' + id + 'bg)"/>' +
      '<g filter="url(#' + id + 's)" opacity="' + (t.shO * 1.3) + '" transform="translate(-16 22)">' + sh + ' fill="' + t.sh + '"/></g>' + sh + ' fill="url(#' + id + 'b)"/>' +
      sh + ' fill="none" stroke="url(#' + id + 'r)" stroke-width="2"/>' + ext + '</svg>';
  }
  function oscuro() {
    var t = document.documentElement.getAttribute('data-tema');
    return t === 'oscuro' || (!t && matchMedia('(prefers-color-scheme: dark)').matches);
  }
  var Relieve = {
    nombres: Object.keys(G),
    dibujar: function (raiz) {
      var m = oscuro() ? 'dark' : 'light';
      (raiz || document).querySelectorAll('[data-icono]').forEach(function (el) {
        var mm = el.dataset.modo || m;
        if (el.dataset.dibujado === mm + el.dataset.icono) return;
        el.innerHTML = icono(el.dataset.icono, mm); if (el.dataset.recorte) el.firstChild.setAttribute('viewBox', '38 38 164 164'); el.dataset.dibujado = mm + el.dataset.icono;
      });
    },
    /* Estado vacío: ícono en relieve + texto */
    vacio: function (nombre, texto) {
      return '<div class="vacio-relieve"><span class="relieve" data-icono="' + nombre + '" role="img" aria-label=""></span><p>' + texto + '</p></div>';
    }
  };
  /* Al cambiar el tema del sistema operativo */
  try { matchMedia('(prefers-color-scheme: dark)').addEventListener('change', function () { Relieve.dibujar(); }); } catch (err) { /* navegador antiguo */ }
  global.Relieve = Relieve;
})(window);
