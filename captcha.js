/* ═══════════════════════════════════════════════════════════════
   captcha.js · Babyloon · 28-dic-2026 · Turnstile (CAPTCHA de Cloudflare)

   Para que un bot no pruebe contraseñas, cree cuentas ni pida correos
   de recuperación en serie. Lo comprueba Supabase con la clave secreta
   (que solo está en Supabase). Aquí va la clave pública, nada más.

       var token = await BBLCaptcha.token();   // uno nuevo en cada intento
       sb.auth.signInWithPassword({ email, password, options: { captchaToken: token } })

   · Invisible: solo aparece una casilla abajo si Cloudflare duda.
   · Si Cloudflare no carga (red, bloqueador), devuelve undefined y se
     sigue: con la protección apagada no cambia nada; encendida, será
     Supabase quien diga que no.
   ═══════════════════════════════════════════════════════════════ */
(function () {
  'use strict';
  if (window.BBLCaptcha) return;
  var SITEKEY = '0x4AAAAAAHExXaARdO-FT0AT';
  var carga = null;

  function cargar() {
    if (window.turnstile) return Promise.resolve(window.turnstile);
    if (carga) return carga;
    carga = new Promise(function (ok) {
      var s = document.createElement('script');
      s.src = 'https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit';
      s.async = true;
      s.onload = function () { ok(window.turnstile || null); };
      s.onerror = function () { carga = null; ok(null); };
      document.head.appendChild(s);
      setTimeout(function () { ok(window.turnstile || null); }, 15000);
    });
    return carga;
  }

  function idioma() {
    try { var l = window.BBL && BBL.lang; return (typeof l === 'string' && l) || 'auto'; } catch (_) { return 'auto'; }
  }

  function token() {
    return cargar().then(function (ts) {
      if (!ts) return undefined;
      return new Promise(function (ok) {
        var caja = document.createElement('div');
        caja.style.cssText = 'position:fixed;left:50%;bottom:24px;transform:translateX(-50%);z-index:2147483000';
        document.body.appendChild(caja);
        var id = null, hecho = false;
        function acabar(t) {
          if (hecho) return; hecho = true;
          try { if (id !== null) ts.remove(id); } catch (_) {}
          caja.remove(); ok(t || undefined);
        }
        try {
          id = ts.render(caja, {
            sitekey: SITEKEY, appearance: 'interaction-only', theme: 'dark', language: idioma(),
            callback: function (t) { acabar(t); },
            'error-callback': function () { acabar(); },
            'timeout-callback': function () { acabar(); }
          });
        } catch (_) { acabar(); return; }
        setTimeout(function () { acabar(); }, 120000);
      });
    }).catch(function () { return undefined; });
  }

  window.BBLCaptcha = { token: token, sitekey: SITEKEY };
})();
