/* boutique-confianza.js · 10-dic-2026
   Dos cosas de la revisión de la Boutique:

   1. El título de la pestaña y la descripción (lo que ven Google, WhatsApp
      e Instagram al compartir) salían siempre en español. Ahora salen en el
      idioma de la web, con textos escritos a mano en los 16 idiomas.

   2. Las marcas de pago aceptadas, a la vista: en el carrito, en la ficha
      del producto, en el pie y junto al botón de pagar. Solo las que el
      pago con tarjeta de Stripe acepta siempre (Visa, Mastercard, American
      Express). Apple Pay y Google Pay se añaden cuando estén confirmados en
      Stripe; mostrarlas sin estarlo sería prometer algo que no sale.

   Uso: <script src="boutique-confianza.js?v=1" data-pagina="boutique|checkout"></script>
   y un <div data-pagos></div> donde deban salir las marcas. */
(function(){
  var T = {
    es:{bc_t:'Boutique · Babyloon | Belleza elegida por profesionales',
        bc_d:'Cuidado del cabello, piel, uñas, maquillaje y fragancia elegidos por profesionales de la belleza. Pago seguro y envío a domicilio.',
        bc_ck:'Pago seguro · Babyloon Boutique', bc_seg:'Pago seguro y cifrado con Stripe'},
    en:{bc_t:'Boutique · Babyloon | Beauty chosen by professionals',
        bc_d:'Hair, skin, nail, makeup and fragrance products chosen by beauty professionals. Secure checkout and home delivery.',
        bc_ck:'Secure checkout · Babyloon Boutique', bc_seg:'Secure, encrypted payment with Stripe'},
    pt:{bc_t:'Boutique · Babyloon | Beleza escolhida por profissionais',
        bc_d:'Cabelo, pele, unhas, maquilhagem e fragrâncias escolhidos por profissionais de beleza. Pagamento seguro e entrega ao domicílio.',
        bc_ck:'Pagamento seguro · Babyloon Boutique', bc_seg:'Pagamento seguro e encriptado com a Stripe'},
    fr:{bc_t:'Boutique · Babyloon | La beauté choisie par des professionnels',
        bc_d:'Cheveux, peau, ongles, maquillage et parfums choisis par des professionnels de la beauté. Paiement sécurisé et livraison à domicile.',
        bc_ck:'Paiement sécurisé · Babyloon Boutique', bc_seg:'Paiement sécurisé et chiffré avec Stripe'},
    de:{bc_t:'Boutique · Babyloon | Beauty, ausgewählt von Profis',
        bc_d:'Haar-, Haut-, Nagel-, Make-up- und Duftprodukte, ausgewählt von Beauty-Profis. Sichere Zahlung und Lieferung nach Hause.',
        bc_ck:'Sichere Zahlung · Babyloon Boutique', bc_seg:'Sichere, verschlüsselte Zahlung mit Stripe'},
    it:{bc_t:'Boutique · Babyloon | Bellezza scelta da professionisti',
        bc_d:'Capelli, pelle, unghie, trucco e fragranze scelti da professionisti della bellezza. Pagamento sicuro e consegna a domicilio.',
        bc_ck:'Pagamento sicuro · Babyloon Boutique', bc_seg:'Pagamento sicuro e crittografato con Stripe'},
    nl:{bc_t:'Boutique · Babyloon | Beauty gekozen door professionals',
        bc_d:'Haar, huid, nagels, make-up en geuren, gekozen door beautyprofessionals. Veilig betalen en thuisbezorging.',
        bc_ck:'Veilig betalen · Babyloon Boutique', bc_seg:'Veilige, versleutelde betaling met Stripe'},
    pl:{bc_t:'Butik · Babyloon | Uroda wybrana przez profesjonalistki',
        bc_d:'Pielęgnacja włosów, skóry i paznokci, makijaż i perfumy wybrane przez profesjonalistki od urody. Bezpieczna płatność i dostawa do domu.',
        bc_ck:'Bezpieczna płatność · Babyloon Boutique', bc_seg:'Bezpieczna, szyfrowana płatność przez Stripe'},
    el:{bc_t:'Μπουτίκ · Babyloon | Ομορφιά επιλεγμένη από επαγγελματίες',
        bc_d:'Περιποίηση μαλλιών, επιδερμίδας και νυχιών, μακιγιάζ και αρώματα, επιλεγμένα από επαγγελματίες ομορφιάς. Ασφαλής πληρωμή και παράδοση στο σπίτι.',
        bc_ck:'Ασφαλής πληρωμή · Babyloon Boutique', bc_seg:'Ασφαλής, κρυπτογραφημένη πληρωμή με Stripe'},
    hu:{bc_t:'Butik · Babyloon | Szakemberek által válogatott szépségápolás',
        bc_d:'Haj-, bőr- és körömápolás, smink és illatok, szépségipari szakemberek válogatásában. Biztonságos fizetés és házhozszállítás.',
        bc_ck:'Biztonságos fizetés · Babyloon Boutique', bc_seg:'Biztonságos, titkosított fizetés a Stripe-pal'},
    ru:{bc_t:'Бутик · Babyloon | Красота, выбранная профессионалами',
        bc_d:'Уход за волосами, кожей и ногтями, макияж и ароматы, выбранные профессионалами красоты. Безопасная оплата и доставка на дом.',
        bc_ck:'Безопасная оплата · Babyloon Boutique', bc_seg:'Безопасная зашифрованная оплата через Stripe'},
    ar:{bc_t:'البوتيك · Babyloon | جمال يختاره المحترفون',
        bc_d:'منتجات للعناية بالشعر والبشرة والأظافر، ومكياج وعطور يختارها محترفو التجميل. دفع آمن وتوصيل إلى المنزل.',
        bc_ck:'دفع آمن · Babyloon Boutique', bc_seg:'دفع آمن ومشفّر عبر Stripe'},
    zh:{bc_t:'精品店 · Babyloon | 美业专业人士精选',
        bc_d:'由美业专业人士精选的护发、护肤、美甲、彩妆与香氛产品。安全支付，送货上门。',
        bc_ck:'安全支付 · Babyloon Boutique', bc_seg:'通过 Stripe 安全加密支付'},
    ja:{bc_t:'ブティック · Babyloon | プロが選んだビューティー',
        bc_d:'美容のプロが選んだヘア、スキン、ネイル、メイク、フレグランス。安全なお支払いとご自宅への配送。',
        bc_ck:'安全なお支払い · Babyloon Boutique', bc_seg:'Stripe による安全で暗号化されたお支払い'},
    ko:{bc_t:'부티크 · Babyloon | 뷰티 전문가가 고른 제품',
        bc_d:'뷰티 전문가가 고른 헤어, 스킨, 네일, 메이크업, 향수 제품. 안전한 결제와 집 앞 배송.',
        bc_ck:'안전한 결제 · Babyloon Boutique', bc_seg:'Stripe로 안전하게 암호화된 결제'},
    sv:{bc_t:'Butik · Babyloon | Skönhet utvald av proffs',
        bc_d:'Hår, hud, naglar, smink och dofter utvalda av skönhetsproffs. Säker betalning och hemleverans.',
        bc_ck:'Säker betalning · Babyloon Boutique', bc_seg:'Säker, krypterad betalning med Stripe'}
  };
  var OG = {es:'es_ES',en:'en_US',pt:'pt_PT',fr:'fr_FR',de:'de_DE',it:'it_IT',nl:'nl_NL',pl:'pl_PL',
            el:'el_GR',hu:'hu_HU',ru:'ru_RU',ar:'ar_AE',zh:'zh_CN',ja:'ja_JP',ko:'ko_KR',sv:'sv_SE'};

  var me = document.currentScript;
  var pagina = (me && me.getAttribute('data-pagina')) || 'boutique';

  function lang(){ return (window.BBL && BBL.lang && T[BBL.lang]) ? BBL.lang : 'en'; }
  function t(k){ var l = lang(); return (T[l] && T[l][k]) || T.en[k]; }
  function meta(sel, v){ document.querySelectorAll(sel).forEach(function(m){ m.setAttribute('content', v); }); }

  // Marcas de aceptación, dibujadas aquí (sin imágenes de fuera).
  var VISA = '<svg viewBox="0 0 48 30" width="40" height="25" role="img" aria-label="Visa"><rect width="48" height="30" rx="4" fill="#fff"/><text x="24" y="20" text-anchor="middle" font-family="Arial,Helvetica,sans-serif" font-weight="900" font-style="italic" font-size="13" fill="#1A1F71">VISA</text></svg>';
  var MC = '<svg viewBox="0 0 48 30" width="40" height="25" role="img" aria-label="Mastercard"><rect width="48" height="30" rx="4" fill="#fff"/><circle cx="19.5" cy="15" r="8" fill="#EB001B"/><circle cx="28.5" cy="15" r="8" fill="#F79E1B"/><path d="M24 8.4a8 8 0 0 1 0 13.2a8 8 0 0 1 0-13.2z" fill="#FF5F00"/></svg>';
  var AMEX = '<svg viewBox="0 0 48 30" width="40" height="25" role="img" aria-label="American Express"><rect width="48" height="30" rx="4" fill="#2E77BC"/><text x="24" y="19" text-anchor="middle" font-family="Arial,Helvetica,sans-serif" font-weight="800" font-size="9" fill="#fff">AMEX</text></svg>';
  var CANDADO = '<svg viewBox="0 0 24 24" width="13" height="13" aria-hidden="true"><path fill="currentColor" d="M12 2a5 5 0 0 0-5 5v3H6a2 2 0 0 0-2 2v8a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-8a2 2 0 0 0-2-2h-1V7a5 5 0 0 0-5-5zm-3 8V7a3 3 0 1 1 6 0v3H9z"/></svg>';

  function estilos(){
    if (document.getElementById('bc-estilos')) return;
    var s = document.createElement('style'); s.id = 'bc-estilos';
    s.textContent = '.bc-pagos{display:flex;flex-direction:column;align-items:center;gap:6px;margin-top:12px}'+
      '.bc-marcas{display:flex;gap:6px;justify-content:center;flex-wrap:wrap}'+
      '.bc-marcas svg{border-radius:4px;box-shadow:0 0 0 1px rgba(249,245,238,.12)}'+
      '.bc-seg{display:inline-flex;align-items:center;gap:5px;font-size:11.5px;letter-spacing:.02em;color:var(--mauve,#8C7482)}';
    document.head.appendChild(s);
  }

  function pintar(){
    var l = lang();
    if (pagina === 'checkout') {
      document.title = t('bc_ck');
    } else {
      document.title = t('bc_t');
      meta('meta[name="description"]', t('bc_d'));
      meta('meta[property="og:title"],meta[name="twitter:title"]', t('bc_t'));
      meta('meta[property="og:description"],meta[name="twitter:description"]', t('bc_d'));
      meta('meta[property="og:locale"]', OG[l] || 'en_US');
    }
    estilos();
    document.querySelectorAll('[data-pagos]').forEach(function(el){
      el.innerHTML = '<div class="bc-pagos"><div class="bc-marcas">' + VISA + MC + AMEX +
        '</div><span class="bc-seg">' + CANDADO + '<span></span></span></div>';
      el.querySelector('.bc-seg span').textContent = t('bc_seg');
    });
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', pintar);
  else pintar();
  document.addEventListener('bbl:lang', pintar);
})();
