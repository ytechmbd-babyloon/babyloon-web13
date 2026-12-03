/* ═══════════════════════════════════════════════════════════════════════
   afiliada.js · Babyloon · 3-dic-2026

   El enlace de una profesional afiliada: babyloon.app/boutique?ref=CODIGO

   1 · Al llegar con ?ref=, se guarda el código 30 días en este navegador
       y se cuenta la visita (afiliada_visita: una por sesión y día).
   2 · En el checkout, ANTES de abrir el cobro, se le pasa el código al
       servidor con la sesión de la clienta (afiliada_marcar). La comisión
       la calcula la base cuando el pago queda confirmado; aquí no se
       decide nada de dinero.

   Último enlace gana: si llega después por el de otra afiliada, cuenta
   el nuevo. Comprar con el código propio no da comisión (lo comprueba
   el servidor).
   ═══════════════════════════════════════════════════════════════════════ */
(function () {
  'use strict';
  var K = 'bbl_afiliada', KS = 'bbl_afiliada_ses', DIAS = 30;
  var URL_RPC = 'https://qphatjblvojnfyghwmjy.supabase.co/rest/v1/rpc/';
  var CLAVE = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InFwaGF0amJsdm9qbmZ5Z2h3bWp5Iiwicm9sZSI6ImFub24iLCJpYXQiOjE3Nzg3NTUyNTksImV4cCI6MjA5NDMzMTI1OX0.fd_maoPBLGKAGHqOcsmcAKWbTl_a0962TpV57f7u0ik';

  function leer() {
    try {
      var v = JSON.parse(localStorage.getItem(K) || 'null');
      if (v && v.codigo && v.hasta > Date.now()) return v;
      if (v) localStorage.removeItem(K);
    } catch (e) {}
    return null;
  }
  function guardar(v) { try { localStorage.setItem(K, JSON.stringify(v)); } catch (e) {} }
  function olvidar() { try { localStorage.removeItem(K); } catch (e) {} }
  function sesion() {
    try {
      var s = localStorage.getItem(KS);
      if (!s) {
        s = (window.crypto && crypto.randomUUID) ? crypto.randomUUID()
          : (Date.now().toString(36) + Math.random().toString(36).slice(2, 12));
        localStorage.setItem(KS, s);
      }
      return s;
    } catch (e) { return 'sin-almacen-' + Date.now().toString(36); }
  }
  function limpio(c) { return String(c || '').toLowerCase().replace(/[^a-z0-9-]/g, '').slice(0, 30); }

  async function rpc(fn, cuerpo, token) {
    var r = await fetch(URL_RPC + fn, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', apikey: CLAVE,
                 Authorization: 'Bearer ' + (token || CLAVE) },
      body: JSON.stringify(cuerpo)
    });
    if (!r.ok) throw new Error('rpc ' + r.status);
    return r.json();
  }

  // ── 1 · Llegada con ?ref= ─────────────────────────────────────────
  var ref = '';
  try { ref = limpio(new URLSearchParams(location.search).get('ref')); } catch (e) {}
  if (ref.length >= 3) {
    guardar({ codigo: ref, hasta: Date.now() + DIAS * 864e5 });
    rpc('afiliada_visita', {
      p_codigo: ref, p_sesion: sesion(),
      p_pagina: location.pathname.slice(0, 200),
      p_referrer: (document.referrer || '').slice(0, 300) || null
    }).then(function (r) {
      if (r && r.ok === false && r.error === 'codigo_no_activo') olvidar();
    }).catch(function () { /* sin red: el código queda guardado igual */ });
  }

  // ── 2 · Checkout: pasar el código con la sesión de la clienta ─────
  window.bblAfiliada = {
    codigo: function () { var v = leer(); return v ? v.codigo : null; },
    /** sb: el cliente de Supabase de la página, ya con sesión. Nunca lanza. */
    marcar: async function (sb) {
      var v = leer();
      if (!v || !sb) return null;
      try {
        var r = await sb.rpc('afiliada_marcar', { p_codigo: v.codigo });
        var d = r && r.data;
        if (d && d.ok === false && (d.error === 'codigo_no_activo' || d.error === 'codigo_propio')) olvidar();
        return d || null;
      } catch (e) { return null; }
    }
  };
})();
