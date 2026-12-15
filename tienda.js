/* ═══════════════════════════════════════════════════════════════════════
   tienda.js · La Boutique Babyloon dentro de la web de una afiliada
   3-dic-2026

   Lo que pega la profesional en su página (lo copia de su app):

     <div id="babyloon-boutique"></div>
     <script src="https://babyloon.app/tienda.js" data-afiliada="SU-CODIGO" async></script>

   Opcionales en el <script>:
     data-categoria="Maquillaje"   solo una categoría
     data-limite="8"               cuántos productos (4 a 24)
     data-pais="ES"                país de venta (por defecto ES)
     data-idioma="es"              idioma (por defecto, el del navegador)

   Pinta una selección de productos con su precio. Al pulsar uno se abre
   en babyloon.app con el código de la afiliada (?ref=), y la compra se
   hace allí, en nuestra página segura. Así la web de la afiliada no toca
   ni datos ni pagos, y la venta queda a su nombre.

   Todo va dentro de un Shadow DOM: los estilos de su web no rompen la
   tienda y los de la tienda no tocan su web.
   ═══════════════════════════════════════════════════════════════════════ */
(function () {
  'use strict';
  var BASE = 'https://babyloon.app';
  var API = 'https://qphatjblvojnfyghwmjy.supabase.co/rest/v1/';
  var CLAVE = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InFwaGF0amJsdm9qbmZ5Z2h3bWp5Iiwicm9sZSI6ImFub24iLCJpYXQiOjE3Nzg3NTUyNTksImV4cCI6MjA5NDMzMTI1OX0.fd_maoPBLGKAGHqOcsmcAKWbTl_a0962TpV57f7u0ik';

  var yo = document.currentScript || document.querySelector('script[src*="babyloon.app/tienda.js"]');
  if (!yo) return;
  var codigo = String(yo.getAttribute('data-afiliada') || '').toLowerCase().replace(/[^a-z0-9-]/g, '').slice(0, 30);
  var categoria = yo.getAttribute('data-categoria') || '';
  var limite = Math.max(4, Math.min(24, parseInt(yo.getAttribute('data-limite') || '8', 10) || 8));
  var pais = String(yo.getAttribute('data-pais') || 'ES').toUpperCase().replace(/[^A-Z]/g, '').slice(0, 2) || 'ES';
  var IDIOMAS = ['es','en','de','fr','pt','it','nl','pl','el','hu','ru','ar','zh','ja','ko','sv'];
  var idioma = String(yo.getAttribute('data-idioma') || (navigator.language || 'es')).slice(0, 2).toLowerCase();
  if (IDIOMAS.indexOf(idioma) < 0) idioma = 'en';

  var T = {
    es: ['Boutique Babyloon', 'Belleza profesional, enviada a casa', 'Ver', 'Ver toda la Boutique', 'Ahora mismo no hay productos disponibles.'],
    en: ['Babyloon Boutique', 'Professional beauty, delivered home', 'View', 'See the whole Boutique', 'No products are available right now.'],
    de: ['Babyloon Boutique', 'Professionelle Schönheit, nach Hause geliefert', 'Ansehen', 'Die ganze Boutique ansehen', 'Im Moment sind keine Produkte verfügbar.'],
    fr: ['Boutique Babyloon', 'La beauté professionnelle, livrée chez vous', 'Voir', 'Voir toute la Boutique', 'Aucun produit disponible pour le moment.'],
    pt: ['Boutique Babyloon', 'Beleza profissional, entregue em casa', 'Ver', 'Ver toda a Boutique', 'De momento não há produtos disponíveis.'],
    it: ['Boutique Babyloon', 'Bellezza professionale, consegnata a casa', 'Vedi', 'Vedi tutta la Boutique', 'Al momento non ci sono prodotti disponibili.'],
    nl: ['Babyloon Boutique', 'Professionele beauty, thuisbezorgd', 'Bekijk', 'Bekijk de hele Boutique', 'Er zijn op dit moment geen producten beschikbaar.'],
    pl: ['Butik Babyloon', 'Profesjonalne piękno z dostawą do domu', 'Zobacz', 'Zobacz cały Butik', 'W tej chwili nie ma dostępnych produktów.'],
    el: ['Μπουτίκ Babyloon', 'Επαγγελματική ομορφιά, στο σπίτι σας', 'Δείτε', 'Δείτε όλη την Μπουτίκ', 'Δεν υπάρχουν διαθέσιμα προϊόντα αυτή τη στιγμή.'],
    hu: ['Babyloon Butik', 'Professzionális szépség, házhoz szállítva', 'Megnézem', 'A teljes Butik', 'Jelenleg nincs elérhető termék.'],
    ru: ['Бутик Babyloon', 'Профессиональная красота с доставкой домой', 'Смотреть', 'Весь Бутик', 'Сейчас нет доступных товаров.'],
    ar: ['بوتيك Babyloon', 'جمال احترافي يصلك إلى البيت', 'عرض', 'عرض البوتيك كاملًا', 'لا توجد منتجات متاحة حاليًا.'],
    zh: ['Babyloon 精品店', '专业美妆，送货到家', '查看', '查看全部商品', '目前没有可售商品。'],
    ja: ['Babyloon ブティック', 'プロのビューティーをご自宅へ', '見る', 'ブティックをすべて見る', '現在ご購入いただける商品はありません。'],
    ko: ['Babyloon 부티크', '전문가용 뷰티, 집까지 배송', '보기', '부티크 전체 보기', '현재 구매 가능한 상품이 없습니다.'],
    sv: ['Babyloon Boutique', 'Professionell skönhet, levererad hem', 'Visa', 'Se hela Boutiquen', 'Inga produkter är tillgängliga just nu.']
  }[idioma];

  var caja = document.getElementById('babyloon-boutique');
  if (!caja) { caja = document.createElement('div'); yo.parentNode.insertBefore(caja, yo.nextSibling); }
  if (caja.getAttribute('data-bbl-listo')) return;
  caja.setAttribute('data-bbl-listo', '1');
  var raiz = caja.attachShadow ? caja.attachShadow({ mode: 'open' }) : caja;

  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]; }); }
  function enlace(extra) {
    var q = [];
    if (codigo) q.push('ref=' + encodeURIComponent(codigo));
    if (idioma !== 'es') q.push('lang=' + idioma);
    if (extra) q.push(extra);
    return BASE + '/boutique.html' + (q.length ? '?' + q.join('&') : '');
  }
  function precio(v, mon) {
    try { return new Intl.NumberFormat(idioma, { style: 'currency', currency: mon || 'EUR' }).format(v); }
    catch (e) { return Number(v).toFixed(2) + ' ' + (mon || 'EUR'); }
  }
  function nombre(p) { return p['name_' + idioma] || p.name || ''; }

  var css = ':host{all:initial;display:block}' +
    '.bbl{font-family:"Jost","Helvetica Neue",Arial,sans-serif;background:#0D0B0F;color:#F9F5EE;border-radius:18px;padding:28px 22px;border:1px solid rgba(200,169,106,.22)}' +
    '.bbl *{box-sizing:border-box}' +
    '.cab{text-align:center;margin-bottom:22px}' +
    '.cab h2{font-family:"Cormorant Garamond",Georgia,serif;font-weight:400;font-size:30px;letter-spacing:.5px;margin:0;color:#F9F5EE}' +
    '.cab p{margin:6px 0 0;color:#C8A96A;font-size:12px;letter-spacing:2.5px;text-transform:uppercase}' +
    '.bbl{container-type:inline-size}' +
    '.rej{display:grid;grid-template-columns:repeat(2,1fr);gap:12px}' +
    '@container (min-width:620px){.rej{grid-template-columns:repeat(4,1fr);gap:16px}}' +
    '.p{display:flex;flex-direction:column;text-decoration:none;color:inherit;background:#160D13;border:1px solid rgba(255,255,255,.06);border-radius:14px;overflow:hidden;transition:transform .2s,border-color .2s}' +
    '.p:hover{transform:translateY(-2px);border-color:rgba(200,169,106,.45)}' +
    '.f{aspect-ratio:1/1;background:#1F1320 center/cover no-repeat}' +
    '.d{padding:12px 12px 14px;display:flex;flex-direction:column;gap:4px;flex:1}' +
    '.m{font-size:10px;letter-spacing:1.8px;text-transform:uppercase;color:#7A6070}' +
    '.n{font-size:13px;line-height:1.35;color:#F9F5EE;display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical;overflow:hidden;min-height:35px}' +
    '.pr{margin-top:auto;display:flex;align-items:baseline;gap:6px;padding-top:6px}' +
    '.pr b{font-weight:500;color:#E8D4A0;font-size:15px}' +
    '.pr s{color:#7A6070;font-size:12px}' +
    '.v{margin-top:8px;font-size:11px;letter-spacing:2px;text-transform:uppercase;color:#C8A96A}' +
    '.pie{text-align:center;margin-top:22px}' +
    '.btn{display:inline-block;padding:12px 26px;border-radius:999px;background:linear-gradient(90deg,#F0DCB4,#C8A96A);color:#0D0B0F;font-weight:600;font-size:12px;letter-spacing:2px;text-transform:uppercase;text-decoration:none}' +
    '.sk{aspect-ratio:3/4;border-radius:14px;background:linear-gradient(90deg,#160D13,#1F1320,#160D13);background-size:200% 100%;animation:b 1.4s infinite}' +
    '@keyframes b{to{background-position:-200% 0}}' +
    '.vacio{text-align:center;color:#E8E0D5;font-size:14px;padding:20px 0}' +
    '.firma{text-align:center;margin-top:14px;font-size:10px;letter-spacing:1.5px;color:#7A6070}' +
    '.firma a{color:#7A6070;text-decoration:none}';
  if (idioma === 'ar') css += '.bbl{direction:rtl}';

  raiz.innerHTML = '<style>' + css + '</style><div class="bbl"><div class="cab"><h2>' + esc(T[0]) + '</h2><p>' + esc(T[1]) + '</p></div>' +
    '<div class="rej">' + Array(Math.min(limite, 8)).fill('<div class="sk"></div>').join('') + '</div>' +
    '<div class="pie"><a class="btn" target="_blank" rel="noopener" href="' + esc(enlace(categoria ? 'cat=' + encodeURIComponent(categoria) : '')) + '">' + esc(T[3]) + '</a></div>' +
    '<div class="firma"><a target="_blank" rel="noopener" href="' + esc(enlace('')) + '">babyloon.app</a></div></div>';

  var campos = 'id,name,name_en,name_de,name_fr,name_pt,name_it,name_sv,name_ar,name_ja,name_ru,name_zh,name_ko,brand,category,price,original_price,currency,image_url,in_stock';
  var url = API + 'boutique_products?select=' + campos +
    '&is_active=eq.true&image_url=not.is.null&in_stock=eq.true' +
    '&paises_de_venta=cs.%7B' + pais + '%7D' +
    (categoria ? '&category=eq.' + encodeURIComponent(categoria) : '') +
    '&order=is_luxury.desc.nullslast,is_featured.desc.nullslast,rank.asc.nullslast&limit=' + limite;

  // 14-dic-2026 · Fase 3: en cada país, solo la oferta ganadora de cada producto
  // (ofertas_ocultas). Si esa consulta falla, se enseña todo, como antes.
  var cab = { headers: { apikey: CLAVE, Authorization: 'Bearer ' + CLAVE } };
  // 15-dic-2026 · Sin IOSS: lo que llega de fuera de la UE a la UE va sin IVA (lo paga la
  // clienta al recibirlo). Lo dice la base; si no responde, precios como antes.
  var IMP = { ids: {}, tipo: 0 };
  var IMP_TXT = { es: 'Sin IVA · se paga al recibir', en: 'Excl. VAT · paid on delivery', fr: 'HT · TVA payée à la livraison',
    de: 'Ohne MwSt. · bei Lieferung', it: 'IVA esclusa · alla consegna', pt: 'Sem IVA · pago na entrega' };
  var impPedido = fetch(API + 'rpc/productos_iva_en_destino?p_pais=' + encodeURIComponent(pais), cab)
    .then(function (r) { return r.ok ? r.json() : null; })
    .then(function (j) {
      if (j && j.activo === true && Array.isArray(j.ids)) {
        IMP.tipo = Number(j.tipo_iva) || 0;
        j.ids.forEach(function (id) { IMP.ids[String(id)] = true; });
      }
    })
    .catch(function () {});
  function neto(p, v) { return (v != null && IMP.ids[String(p.id)]) ? Number(v) / (1 + IMP.tipo / 100) : v; }
  fetch(API + 'rpc/ofertas_ocultas', cab)
    .then(function (r) { return r.ok ? r.json() : []; })
    .catch(function () { return []; })
    .then(function (oc) {
      var ids = (Array.isArray(oc) ? oc : []).filter(function (o) { return Array.isArray(o.paises) && o.paises.indexOf(pais) >= 0; })
        .map(function (o) { return String(o.id); }).filter(function (id) { return /^[0-9a-f-]{36}$/i.test(id); });
      return fetch(url + (ids.length ? '&id=not.in.(' + ids.join(',') + ')' : ''), cab);
    })
    .then(function (r) { if (!r.ok) throw new Error(r.status); return r.json(); })
    .then(function (ps) { return impPedido.then(function () { return ps; }); })
    .then(function (ps) {
      var rej = raiz.querySelector('.rej');
      if (!ps || !ps.length) { rej.outerHTML = '<div class="vacio">' + esc(T[4]) + '</div>'; return; }
      rej.innerHTML = ps.map(function (p) {
        var rebaja = p.original_price && Number(p.original_price) > Number(p.price);
        return '<a class="p" target="_blank" rel="noopener" href="' + esc(enlace('p=' + encodeURIComponent(p.id))) + '">' +
          '<div class="f" style="background-image:url(\'' + esc(String(p.image_url).replace(/'/g, '%27')) + '\')" role="img" aria-label="' + esc(nombre(p)) + '"></div>' +
          '<div class="d">' + (p.brand ? '<div class="m">' + esc(p.brand) + '</div>' : '') +
          '<div class="n">' + esc(nombre(p)) + '</div>' +
          '<div class="pr"><b>' + esc(precio(neto(p, p.price), p.currency)) + '</b>' + (rebaja ? '<s>' + esc(precio(neto(p, p.original_price), p.currency)) + '</s>' : '') + '</div>' +
          (IMP.ids[String(p.id)] ? '<div class="m">' + esc(IMP_TXT[idioma] || IMP_TXT.en) + '</div>' : '') +
          '<div class="v">' + esc(T[2]) + ' →</div></div></a>';
      }).join('');
    })
    .catch(function () {
      var rej = raiz.querySelector('.rej');
      if (rej) rej.outerHTML = '<div class="vacio"><a class="btn" target="_blank" rel="noopener" href="' + esc(enlace('')) + '">' + esc(T[3]) + '</a></div>';
    });
})();
