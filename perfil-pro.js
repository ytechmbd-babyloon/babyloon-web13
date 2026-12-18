/* ═══════════════════════════════════════════════════════════════════
   perfil-pro.js · 18-dic-2026 · Andrés Arias
   Dos cosas para las fichas públicas de profesionales (profesionales.html
   y novias.html):

   1. TRADUCCIÓN. Lo que escribe la profesional (biografía, especialidad,
      etiquetas, servicios y pies de foto) se enseña en el idioma de quien
      mira. Las traducciones las hace el servidor con el motor propio
      (función translate-content) y se piden con traducciones_de_textos().
      Si un texto aún no está traducido, se queda el original.
      Uso: BBLPerfilPro.traducir(contenedor) — traduce todos los elementos
      con [data-tr] dentro del contenedor (el texto original va en el propio
      elemento; se guarda en data-tr-orig para poder volver a traducir al
      cambiar de idioma).

   2. VISOR DE FOTOS. Cualquier <img> dentro de un elemento [data-visor]
      se abre a pantalla completa al pulsarla, con anterior/siguiente,
      flechas del teclado, Esc y deslizar con el dedo.
   ═══════════════════════════════════════════════════════════════════ */
(function () {
  'use strict';
  var cache = {};                       // idioma → { texto: traducción }

  function cliente() {
    try { if (typeof sb !== 'undefined' && sb && sb.rpc) return sb; } catch (_) {}
    return window.__sbClient || null;
  }
  function idioma() { return (window.BBL && BBL.lang) || 'es'; }

  async function traducir(raiz) {
    raiz = raiz || document;
    var els = Array.prototype.slice.call(raiz.querySelectorAll('[data-tr]'));
    if (!els.length) return;
    var l = idioma(), mapa = cache[l] || (cache[l] = {});
    els.forEach(function (el) { if (!el.hasAttribute('data-tr-orig')) el.setAttribute('data-tr-orig', el.textContent.trim()); });
    var faltan = [];
    els.forEach(function (el) {
      var o = el.getAttribute('data-tr-orig');
      if (o && o.length >= 2 && !(o in mapa) && faltan.indexOf(o) === -1) faltan.push(o);
    });
    var c = cliente();
    if (faltan.length && c) {
      try {
        var r = await c.rpc('traducciones_de_textos', { p_textos: faltan.slice(0, 60), p_idioma: l });
        var d = (r && !r.error && r.data) || {};
        faltan.forEach(function (o) { mapa[o] = d[o] || null; });
      } catch (_) {}
    }
    if (idioma() !== l) return;            // cambió el idioma mientras se pedía
    els.forEach(function (el) {
      var o = el.getAttribute('data-tr-orig'), t = mapa[o];
      el.textContent = t || o;
      if (t && t !== o) el.setAttribute('lang', l); else el.removeAttribute('lang');
    });
  }
  document.addEventListener('bbl:lang', function () { traducir(document); });

  /* ── Visor ─────────────────────────────────────────────────────── */
  var fotos = [], pos = 0, capa = null, img = null, x0 = null;
  function T(k, alt) { try { var s = BBL.t(k); return (s && s !== k) ? s : alt; } catch (_) { return alt; } }
  function monta() {
    if (capa) return;
    var st = document.createElement('style');
    st.textContent =
      '.bbl-visor{position:fixed;inset:0;z-index:9999;background:rgba(10,6,9,.94);display:flex;align-items:center;justify-content:center;' +
      'padding:max(16px,env(safe-area-inset-top)) max(16px,env(safe-area-inset-right)) max(16px,env(safe-area-inset-bottom)) max(16px,env(safe-area-inset-left))}' +
      '.bbl-visor[hidden]{display:none}' +
      '.bbl-visor img{max-width:100%;max-height:100%;object-fit:contain;border-radius:6px;box-shadow:0 20px 60px rgba(0,0,0,.5);user-select:none}' +
      '.bbl-visor button{position:absolute;background:rgba(27,18,25,.7);color:#F9F5EE;border:1px solid rgba(200,169,106,.45);' +
      'width:46px;height:46px;border-radius:50%;font-size:22px;line-height:1;cursor:pointer;display:flex;align-items:center;justify-content:center}' +
      '.bbl-visor button:hover{border-color:#C8A96A;color:#C8A96A}' +
      '.bbl-visor .vx{top:max(16px,env(safe-area-inset-top));right:max(16px,env(safe-area-inset-right))}' +
      '.bbl-visor .va{left:max(12px,env(safe-area-inset-left));top:50%;transform:translateY(-50%)}' +
      '.bbl-visor .vs{right:max(12px,env(safe-area-inset-right));top:50%;transform:translateY(-50%)}' +
      '.bbl-visor .vn{position:absolute;bottom:max(16px,env(safe-area-inset-bottom));left:0;right:0;text-align:center;color:#B9AEA4;font-size:12px;letter-spacing:2px}' +
      '[data-visor] img{cursor:zoom-in}';
    document.head.appendChild(st);
    capa = document.createElement('div');
    capa.className = 'bbl-visor'; capa.hidden = true;
    capa.setAttribute('role', 'dialog'); capa.setAttribute('aria-modal', 'true');
    capa.innerHTML = '<img alt=""><button type="button" class="vx">×</button>' +
      '<button type="button" class="va">‹</button><button type="button" class="vs">›</button><div class="vn"></div>';
    document.body.appendChild(capa);
    img = capa.querySelector('img');
    capa.querySelector('.vx').addEventListener('click', cierra);
    capa.querySelector('.va').addEventListener('click', function (e) { e.stopPropagation(); mueve(-1); });
    capa.querySelector('.vs').addEventListener('click', function (e) { e.stopPropagation(); mueve(1); });
    capa.addEventListener('click', function (e) { if (e.target === capa) cierra(); });
    capa.addEventListener('touchstart', function (e) { x0 = e.touches[0].clientX; }, { passive: true });
    capa.addEventListener('touchend', function (e) {
      if (x0 == null) return; var dx = e.changedTouches[0].clientX - x0; x0 = null;
      if (Math.abs(dx) > 40) mueve(dx < 0 ? 1 : -1);
    });
    document.addEventListener('keydown', function (e) {
      if (!capa || capa.hidden) return;
      if (e.key === 'Escape') { e.stopPropagation(); cierra(); }
      else if (e.key === 'ArrowRight') mueve(1);
      else if (e.key === 'ArrowLeft') mueve(-1);
    }, true);
  }
  function pinta() {
    var f = fotos[pos]; if (!f) return;
    img.src = f.src; img.alt = f.alt || '';
    var varias = fotos.length > 1;
    capa.querySelector('.va').hidden = !varias; capa.querySelector('.vs').hidden = !varias;
    capa.querySelector('.vn').textContent = varias ? (pos + 1) + ' / ' + fotos.length : '';
    capa.querySelector('.vx').setAttribute('aria-label', T('a_cerrar', 'Cerrar'));
    capa.querySelector('.va').setAttribute('aria-label', T('a_anterior', 'Anterior'));
    capa.querySelector('.vs').setAttribute('aria-label', T('a_siguiente', 'Siguiente'));
  }
  function mueve(d) { if (fotos.length < 2) return; pos = (pos + d + fotos.length) % fotos.length; pinta(); }
  function cierra() { if (capa) { capa.hidden = true; img.removeAttribute('src'); } }
  function abre(lista, i) {
    monta(); fotos = lista; pos = i; pinta(); capa.hidden = false;
    try { capa.querySelector('.vx').focus(); } catch (_) {}
  }
  document.addEventListener('click', function (e) {
    var t = e.target;
    if (!t || t.tagName !== 'IMG') return;
    var g = t.closest && t.closest('[data-visor]');
    if (!g) return;
    e.preventDefault(); e.stopPropagation();
    var imgs = Array.prototype.slice.call(g.querySelectorAll('img')).filter(function (x) { return x.src; });
    abre(imgs.map(function (x) { return { src: x.currentSrc || x.src, alt: x.alt }; }), Math.max(0, imgs.indexOf(t)));
  }, true);

  window.BBLPerfilPro = { traducir: traducir, abrirVisor: abre };
})();
