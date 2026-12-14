/* NUMMEROS RRHH — Puente con Google (Apps Script «Puente RRHH», cuenta info@contaxbolivia.com) y PDFs en el navegador.
   - Puente.llamar(accion, datos): envía el pedido con el token de la sesión de Google; el puente comprueba que es una persona autorizada.
   - Puente.pdf(html, horizontal): convierte un documento del sistema (hojas .hoja) en un PDF real (jsPDF + html2canvas, se cargan al usarlos).
   - Puente.enviarCorreo / Puente.compartir: boleta o certificado por correo, o al menú «Compartir» del equipo (Telegram, WhatsApp…).
   El código del puente está en apps-script/PuenteRRHH.gs. URL de la aplicación web: Puente.URL (no es secreta). */
(function (global) {
  'use strict';
  var P = global.Puente = {};
  P.URL = '';

  P.listo = function () { return !!P.URL; };

  P.llamar = function (accion, datos) {
    if (!P.URL) return Promise.reject(new Error('Falta conectar el puente con Google (Configuración).'));
    var u = global.firebase && firebase.auth().currentUser;
    if (!u) return Promise.reject(new Error('Vuelve a entrar al sistema'));
    return u.getIdToken().then(function (token) {
      return fetch(P.URL, { method: 'POST', body: JSON.stringify(Object.assign({ accion: accion, token: token }, datos || {})) });
    }).then(function (r) { return r.json(); }).then(function (r) {
      if (!r || !r.ok) throw new Error((r && r.error) || 'El puente no respondió');
      return r;
    });
  };

  P.aBase64 = function (blob) {
    return new Promise(function (ok, mal) {
      var fr = new FileReader();
      fr.onload = function () { ok(String(fr.result).split(',')[1] || ''); };
      fr.onerror = mal;
      fr.readAsDataURL(blob);
    });
  };

  /* ---------- Librerías de PDF (solo se cargan la primera vez) ---------- */
  var cargadas = null;
  function cargar(src) {
    return new Promise(function (ok, mal) { var s = document.createElement('script'); s.src = src; s.onload = ok; s.onerror = function () { mal(new Error('No se pudo cargar ' + src)); }; document.head.appendChild(s); });
  }
  function libs() {
    if (!cargadas) cargadas = Promise.all([global.html2canvas ? 1 : cargar('vendor/html2canvas.min.js'), global.jspdf ? 1 : cargar('vendor/jspdf.umd.min.js')]);
    return cargadas;
  }

  /* Documento → PDF tamaño carta. Cada .hoja es una página (si no hay, todo el documento es una). */
  P.pdf = function (html, horizontal) {
    return libs().then(function () {
      var anchoPt = horizontal ? 792 : 612, altoPt = horizontal ? 612 : 792, mX = 22, mY = 18;
      var anchoPx = Math.round((anchoPt - 2 * mX) * 96 / 72);
      var caja = document.createElement('div');
      caja.className = 'pdf-render';
      caja.style.cssText = 'position:fixed;left:-10000px;top:0;width:' + anchoPx + 'px;background:#fff;color:#111;z-index:-1';
      caja.innerHTML = html;
      document.body.appendChild(caja);
      var imgs = Array.prototype.slice.call(caja.querySelectorAll('img'));
      return Promise.all(imgs.map(function (i) { return i.complete ? 1 : new Promise(function (r) { i.onload = i.onerror = r; }); }))
        .then(function () { return document.fonts && document.fonts.ready; })
        .then(function () {
          var hojas = Array.prototype.slice.call(caja.querySelectorAll('.hoja'));
          if (!hojas.length) hojas = [caja];
          var doc = new global.jspdf.jsPDF({ unit: 'pt', format: 'letter', orientation: horizontal ? 'landscape' : 'portrait' });
          var cadena = Promise.resolve();
          hojas.forEach(function (h, n) {
            cadena = cadena.then(function () {
              return global.html2canvas(h, { scale: 2, backgroundColor: '#ffffff', useCORS: true, logging: false }).then(function (cv) {
                var w = anchoPt - 2 * mX, alto = cv.height * w / cv.width;
                if (alto > altoPt - 2 * mY) { var f = (altoPt - 2 * mY) / alto; w *= f; alto *= f; }
                if (n) doc.addPage();
                doc.addImage(cv.toDataURL('image/jpeg', 0.92), 'JPEG', (anchoPt - w) / 2, mY, w, alto);
              });
            });
          });
          return cadena.then(function () { return doc.output('blob'); });
        })
        .finally(function () { caja.parentNode.removeChild(caja); });
    });
  };

  /* Enviar por correo un PDF: {para, nombre (de la persona), asunto, mensaje, archivo, blob} */
  P.enviarCorreo = function (o) {
    return P.aBase64(o.blob).then(function (b64) {
      var txt = o.mensaje;
      var html = '<div style="font-family:Arial,Helvetica,sans-serif;font-size:14px;color:#222;line-height:1.5">' +
        String(txt).split('\n').map(function (l) { return l ? U.esc(l) : '&nbsp;'; }).join('<br>') + '</div>';
      return P.llamar('correo', { para: o.para, asunto: o.asunto, texto: txt, html: html, adjuntos: [{ nombre: o.archivo, mime: 'application/pdf', datos: b64 }] });
    });
  };

  /* Menú «Compartir» del equipo (en el celular: Telegram, WhatsApp…). Si el navegador no puede, se descarga el PDF. */
  P.compartir = function (blob, archivo, texto) {
    var f = null;
    try { f = new File([blob], archivo, { type: 'application/pdf' }); } catch (e) { /* navegador antiguo */ }
    if (f && navigator.canShare && navigator.canShare({ files: [f] })) {
      return navigator.share({ files: [f], title: archivo.replace(/\.pdf$/i, ''), text: texto || '' }).then(function () { return 'compartido'; })
        .catch(function (e) { if (e && e.name === 'AbortError') return 'cancelado'; throw e; });
    }
    var a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = archivo; document.body.appendChild(a); a.click();
    setTimeout(function () { URL.revokeObjectURL(a.href); a.parentNode.removeChild(a); }, 2000);
    return Promise.resolve('descargado');
  };
})(window);
