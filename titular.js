/* ═══════════════════════════════════════════════════════════════════
   titular.js · 9-dic-2026 · Andrés Arias
   Quién vende en la Boutique. Hasta la constitución de la sociedad en
   Delaware es Diana Lorena Ortiz Quintero, autónoma. Los datos salen del
   servidor (`titular_de_la_boutique`, editable en el administrador:
   Boutique → Titular), nunca de esta página.

     [data-titular="ficha"]  la ficha completa (Información legal)
     [data-titular="vende"]  una línea «Vende: …» (pago, condiciones)

   Sin datos del servidor no se pinta nada: mejor nada que un dato viejo.
   ═══════════════════════════════════════════════════════════════════ */
(function () {
  'use strict';
  var URL_SB = 'https://qphatjblvojnfyghwmjy.supabase.co';
  var KEY_SB = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InFwaGF0amJsdm9qbmZ5Z2h3bWp5Iiwicm9sZSI6ImFub24iLCJpYXQiOjE3Nzg3NTUyNTksImV4cCI6MjA5NDMzMTI1OX0.fd_maoPBLGKAGHqOcsmcAKWbTl_a0962TpV57f7u0ik';
  var D = null;

  function cliente() {
    try {
      if (window.__sbClient) return window.__sbClient;
      if (typeof sb !== 'undefined' && sb && sb.rpc) return sb;
      if (window.supabase && window.supabase.createClient) {
        window.__sbClient = window.supabase.createClient(URL_SB, KEY_SB);
        return window.__sbClient;
      }
    } catch (_) {}
    return null;
  }
  function t(k, d) {
    try { var v = window.BBL && BBL.t(k); return (v && v !== k) ? v : d; } catch (_) { return d; }
  }
  function lang() { try { return (window.BBL && BBL.lang) || 'es'; } catch (_) { return 'es'; } }
  function esc(s) {
    return String(s == null ? '' : s).replace(/[<>&"']/g, function (c) {
      return { '<': '&lt;', '>': '&gt;', '&': '&amp;', '"': '&quot;', "'": '&#39;' }[c];
    });
  }
  /* El país, en el idioma de quien lee (no «España» escrito a mano). */
  function domicilio(p) {
    var pais = p.pais || '';
    try { pais = new Intl.DisplayNames([lang()], { type: 'region' }).of(p.pais) || p.pais; } catch (_) {}
    return [p.calle, [p.cp, p.ciudad].filter(Boolean).join(' '), p.provincia, pais].filter(Boolean).join(', ');
  }

  function pinta() {
    if (!D) return;
    var dom = domicilio(D.domicilio_partes || {});
    var linea = t('tt_vende', 'Vende: {titular} · NIF {nif} · {domicilio}')
      .replace('{titular}', D.nombre).replace('{nif}', D.nif).replace('{domicilio}', dom);
    document.querySelectorAll('[data-titular="vende"]').forEach(function (el) {
      el.textContent = linea; el.hidden = false;
    });
    document.querySelectorAll('[data-titular="ficha"]').forEach(function (el) {
      var filas = [
        [t('tt_k_titular', 'Titular'), D.nombre],
        [t('tt_k_forma', 'Forma jurídica'), D.forma === 'autonoma' ? t('tt_autonoma', 'Empresaria individual (autónoma)') : ''],
        [t('tt_k_nif', 'NIF'), D.nif],
        [t('tt_k_domicilio', 'Domicilio'), dom],
        [t('tt_k_email', 'Correo'), D.email],
        [t('tt_k_tel', 'Teléfono'), D.telefono]
      ].filter(function (f) { return f[1]; });
      el.innerHTML = filas.map(function (f) {
        return '<div><span class="k">' + esc(f[0]) + '</span><span class="v">' + esc(f[1]) + '</span></div>';
      }).join('');
      var sec = el.closest('[data-titular-seccion]');
      if (sec) sec.hidden = false;
    });
  }

  function cargar() {
    var c = cliente();
    if (!c) return;
    c.rpc('titular_de_la_boutique').then(function (r) {
      if (r && !r.error && r.data && r.data.nombre) { D = r.data; pinta(); }
    }, function () {});
  }

  document.addEventListener('bbl:lang', pinta);
  if (document.readyState !== 'loading') cargar();
  else document.addEventListener('DOMContentLoaded', cargar);
})();
