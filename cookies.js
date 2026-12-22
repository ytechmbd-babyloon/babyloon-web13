/* ═══════════════════════════════════════════════════════════════════
   cookies.js · bloque 17.A8

   El aviso de antes estaba bien hecho por fuera y no servía de nada por
   dentro:

     · La decisión se guardaba en `localStorage` y NADIE LA LEÍA. Pulsar
       «Rechazar» no cambiaba una sola petición.
     · No caducaba. Un «sí» de hace dos años seguía valiendo.
     · No quedaba registro en ninguna parte: si alguien reclama, no hay
       nada que enseñar.
     · Once idiomas de dieciséis. Los otros cinco veían español.
     · Y no había forma de aceptar una cosa y no la otra, que es lo que
       la norma llama granularidad.

   Ahora:
     · Dos categorías de verdad: lo necesario (siempre) y la medición.
     · Mientras no se decide, NO SE MIDE Y NO SE ESCRIBE NADA en el
       dispositivo. El estado «todavía no ha contestado» no es un sí.
     · Caduca —12 meses, lo dice la base— y se vuelve a preguntar si
       cambia la versión del aviso.
     · Cada decisión se registra en el servidor con su versión, sin IP
       ni huella: montar un rastreador para demostrar que no se rastrea
       sería una broma cara.

   Quien quiera saber si puede medir pregunta:  BBLCookies.permite('medicion')
   ═══════════════════════════════════════════════════════════════════ */
(function () {
  var T = {
    "es": {
      "titulo": "Tus cookies",
      "texto": "Usamos lo imprescindible para que la web funcione. Con tu permiso, también medimos cómo se usa y te mostramos publicidad de Babyloon en redes sociales.",
      "acc": "Aceptar todo",
      "rej": "Sólo lo necesario",
      "cfg": "Elegir",
      "guardar": "Guardar mi elección",
      "volver": "Volver",
      "c_nec": "Necesarias",
      "c_nec_d": "Mantienen tu sesión, tu idioma y tu carrito. Sin ellas la web no funciona.",
      "c_med": "Medición",
      "c_med_d": "Nos dicen qué páginas se visitan y desde dónde se llega, para mejorar la web. Sin esto no medimos nada.",
      "c_pub": "Publicidad",
      "c_pub_d": "Permiten a Meta (Facebook e Instagram), TikTok y Pinterest saber que vienes de un anuncio y mostrarte anuncios de Babyloon que te interesen. Sin esto no se carga ningún píxel publicitario.",
      "siempre": "Siempre activas",
      "mas": "Más información",
      "cerrar": "Cerrar"
    },
    "en": {
      "titulo": "Your cookies",
      "texto": "We use only what the site needs to work. With your permission, we also measure how it is used and show you Babyloon ads on social media.",
      "acc": "Accept all",
      "rej": "Only what's needed",
      "cfg": "Choose",
      "guardar": "Save my choice",
      "volver": "Back",
      "c_nec": "Necessary",
      "c_nec_d": "They keep your session, your language and your cart. Without them the site does not work.",
      "c_med": "Measurement",
      "c_med_d": "They tell us which pages are visited and where people arrive from, so we can improve. Without this we measure nothing.",
      "c_pub": "Advertising",
      "c_pub_d": "They let Meta (Facebook and Instagram), TikTok and Pinterest know you came from an ad and show you Babyloon ads you may like. Without this no advertising pixel is loaded.",
      "siempre": "Always on",
      "mas": "Learn more",
      "cerrar": "Close"
    },
    "pt": {
      "titulo": "As tuas cookies",
      "texto": "Usamos só o indispensável para o site funcionar. Com a tua permissão, também medimos como é usado e mostramos-te publicidade da Babyloon nas redes sociais.",
      "acc": "Aceitar tudo",
      "rej": "Só o necessário",
      "cfg": "Escolher",
      "guardar": "Guardar a minha escolha",
      "volver": "Voltar",
      "c_nec": "Necessárias",
      "c_nec_d": "Mantêm a tua sessão, o teu idioma e o teu carrinho. Sem elas o site não funciona.",
      "c_med": "Medição",
      "c_med_d": "Dizem-nos que páginas são visitadas e de onde se chega, para melhorar. Sem isto não medimos nada.",
      "c_pub": "Publicidade",
      "c_pub_d": "Permitem à Meta (Facebook e Instagram), ao TikTok e ao Pinterest saber que vens de um anúncio e mostrar-te anúncios da Babyloon do teu interesse. Sem isto não se carrega nenhum píxel publicitário.",
      "siempre": "Sempre ativas",
      "mas": "Saber mais",
      "cerrar": "Fechar"
    },
    "fr": {
      "titulo": "Vos cookies",
      "texto": "Nous utilisons le strict nécessaire au fonctionnement du site. Avec votre accord, nous mesurons aussi son utilisation et vous montrons des publicités Babyloon sur les réseaux sociaux.",
      "acc": "Tout accepter",
      "rej": "Seulement le nécessaire",
      "cfg": "Choisir",
      "guardar": "Enregistrer mon choix",
      "volver": "Retour",
      "c_nec": "Nécessaires",
      "c_nec_d": "Elles conservent votre session, votre langue et votre panier. Sans elles le site ne fonctionne pas.",
      "c_med": "Mesure",
      "c_med_d": "Elles nous indiquent quelles pages sont visitées et d'où viennent les visiteurs, pour améliorer le site. Sans cela nous ne mesurons rien.",
      "c_pub": "Publicité",
      "c_pub_d": "Elles permettent à Meta (Facebook et Instagram), TikTok et Pinterest de savoir que vous venez d'une publicité et de vous montrer des publicités Babyloon susceptibles de vous intéresser. Sans cela, aucun pixel publicitaire n'est chargé.",
      "siempre": "Toujours actives",
      "mas": "En savoir plus",
      "cerrar": "Fermer"
    },
    "de": {
      "titulo": "Ihre Cookies",
      "texto": "Wir nutzen nur das Nötigste, damit die Website funktioniert. Mit Ihrer Zustimmung messen wir außerdem die Nutzung und zeigen Ihnen Babyloon-Werbung in sozialen Netzwerken.",
      "acc": "Alle annehmen",
      "rej": "Nur das Nötige",
      "cfg": "Auswählen",
      "guardar": "Auswahl speichern",
      "volver": "Zurück",
      "c_nec": "Notwendig",
      "c_nec_d": "Sie halten Ihre Sitzung, Ihre Sprache und Ihren Warenkorb. Ohne sie funktioniert die Website nicht.",
      "c_med": "Messung",
      "c_med_d": "Sie sagen uns, welche Seiten besucht werden und woher die Besucher kommen. Ohne dies messen wir nichts.",
      "c_pub": "Werbung",
      "c_pub_d": "Sie teilen Meta (Facebook und Instagram), TikTok und Pinterest mit, dass Sie über eine Anzeige gekommen sind, und zeigen Ihnen passende Babyloon-Anzeigen. Ohne dies wird kein Werbepixel geladen.",
      "siempre": "Immer aktiv",
      "mas": "Mehr erfahren",
      "cerrar": "Schließen"
    },
    "it": {
      "titulo": "I tuoi cookie",
      "texto": "Usiamo solo l'indispensabile perché il sito funzioni. Con il tuo permesso misuriamo anche come viene usato e ti mostriamo pubblicità di Babyloon sui social.",
      "acc": "Accetta tutto",
      "rej": "Solo il necessario",
      "cfg": "Scegli",
      "guardar": "Salva la mia scelta",
      "volver": "Indietro",
      "c_nec": "Necessari",
      "c_nec_d": "Mantengono la tua sessione, la tua lingua e il tuo carrello. Senza di essi il sito non funziona.",
      "c_med": "Misurazione",
      "c_med_d": "Ci dicono quali pagine vengono visitate e da dove si arriva, per migliorare. Senza questo non misuriamo nulla.",
      "c_pub": "Pubblicità",
      "c_pub_d": "Permettono a Meta (Facebook e Instagram), TikTok e Pinterest di sapere che arrivi da un annuncio e di mostrarti annunci Babyloon di tuo interesse. Senza questo non viene caricato alcun pixel pubblicitario.",
      "siempre": "Sempre attivi",
      "mas": "Maggiori informazioni",
      "cerrar": "Chiudi"
    },
    "nl": {
      "titulo": "Je cookies",
      "texto": "We gebruiken alleen wat de site nodig heeft om te werken. Met je toestemming meten we ook hoe hij gebruikt wordt en tonen we je Babyloon-advertenties op sociale media.",
      "acc": "Alles accepteren",
      "rej": "Alleen het nodige",
      "cfg": "Kiezen",
      "guardar": "Mijn keuze bewaren",
      "volver": "Terug",
      "c_nec": "Noodzakelijk",
      "c_nec_d": "Ze bewaren je sessie, je taal en je winkelwagen. Zonder deze werkt de site niet.",
      "c_med": "Meting",
      "c_med_d": "Ze vertellen ons welke pagina's bezocht worden en waar bezoekers vandaan komen. Zonder dit meten we niets.",
      "c_pub": "Advertenties",
      "c_pub_d": "Hiermee weten Meta (Facebook en Instagram), TikTok en Pinterest dat je via een advertentie komt en kunnen ze je Babyloon-advertenties tonen die je interesseren. Zonder dit wordt geen advertentiepixel geladen.",
      "siempre": "Altijd aan",
      "mas": "Meer informatie",
      "cerrar": "Sluiten"
    },
    "pl": {
      "titulo": "Twoje pliki cookie",
      "texto": "Używamy tylko tego, co niezbędne, aby strona działała. Za Twoją zgodą mierzymy też, jak jest używana, i pokazujemy Ci reklamy Babyloon w mediach społecznościowych.",
      "acc": "Akceptuj wszystko",
      "rej": "Tylko niezbędne",
      "cfg": "Wybierz",
      "guardar": "Zapisz mój wybór",
      "volver": "Wróć",
      "c_nec": "Niezbędne",
      "c_nec_d": "Utrzymują Twoją sesję, język i koszyk. Bez nich strona nie działa.",
      "c_med": "Pomiary",
      "c_med_d": "Mówią nam, które strony są odwiedzane i skąd przychodzą użytkownicy. Bez tego niczego nie mierzymy.",
      "c_pub": "Reklama",
      "c_pub_d": "Pozwalają Meta (Facebook i Instagram), TikTokowi i Pinterestowi wiedzieć, że przychodzisz z reklamy, i pokazywać Ci interesujące reklamy Babyloon. Bez tego nie wczytujemy żadnego piksela reklamowego.",
      "siempre": "Zawsze włączone",
      "mas": "Więcej informacji",
      "cerrar": "Zamknij"
    },
    "el": {
      "titulo": "Τα cookies σου",
      "texto": "Χρησιμοποιούμε μόνο ό,τι χρειάζεται για να λειτουργεί ο ιστότοπος. Με την άδειά σου, μετράμε επίσης πώς χρησιμοποιείται και σου δείχνουμε διαφημίσεις της Babyloon στα κοινωνικά δίκτυα.",
      "acc": "Αποδοχή όλων",
      "rej": "Μόνο τα απαραίτητα",
      "cfg": "Επιλογή",
      "guardar": "Αποθήκευση επιλογής",
      "volver": "Πίσω",
      "c_nec": "Απαραίτητα",
      "c_nec_d": "Κρατούν τη συνεδρία, τη γλώσσα και το καλάθι σου. Χωρίς αυτά ο ιστότοπος δεν λειτουργεί.",
      "c_med": "Μέτρηση",
      "c_med_d": "Μας λένε ποιες σελίδες επισκέπτονται και από πού έρχονται, για να βελτιωθούμε. Χωρίς αυτό δεν μετράμε τίποτα.",
      "c_pub": "Διαφήμιση",
      "c_pub_d": "Επιτρέπουν στη Meta (Facebook και Instagram), στο TikTok και στο Pinterest να γνωρίζει ότι ήρθες από μια διαφήμιση και να σου δείχνει διαφημίσεις της Babyloon που σε ενδιαφέρουν. Χωρίς αυτό δεν φορτώνεται κανένα διαφημιστικό pixel.",
      "siempre": "Πάντα ενεργά",
      "mas": "Περισσότερα",
      "cerrar": "Κλείσιμο"
    },
    "hu": {
      "titulo": "A sütijeid",
      "texto": "Csak azt használjuk, ami a működéshez kell. Az engedélyeddel azt is mérjük, hogyan használják, és Babyloon-hirdetéseket mutatunk neked a közösségi médiában.",
      "acc": "Mindet elfogadom",
      "rej": "Csak a szükséges",
      "cfg": "Választok",
      "guardar": "Választás mentése",
      "volver": "Vissza",
      "c_nec": "Szükséges",
      "c_nec_d": "Megőrzik a munkameneted, a nyelvedet és a kosaradat. Nélkülük az oldal nem működik.",
      "c_med": "Mérés",
      "c_med_d": "Megmondják, mely oldalakat látogatják és honnan érkeznek, hogy fejleszthessünk. Enélkül semmit nem mérünk.",
      "c_pub": "Hirdetések",
      "c_pub_d": "Ezekből a Meta (Facebook és Instagram), a TikTok és a Pinterest tudja, hogy hirdetésből érkeztél, és neked szóló Babyloon-hirdetéseket mutathat. Enélkül egyetlen hirdetési pixel sem töltődik be.",
      "siempre": "Mindig aktív",
      "mas": "További információ",
      "cerrar": "Bezárás"
    },
    "ru": {
      "titulo": "Ваши файлы cookie",
      "texto": "Мы используем только то, что нужно для работы сайта. С вашего разрешения мы также измеряем, как им пользуются, и показываем вам рекламу Babyloon в соцсетях.",
      "acc": "Принять всё",
      "rej": "Только необходимое",
      "cfg": "Выбрать",
      "guardar": "Сохранить выбор",
      "volver": "Назад",
      "c_nec": "Необходимые",
      "c_nec_d": "Хранят вашу сессию, язык и корзину. Без них сайт не работает.",
      "c_med": "Измерения",
      "c_med_d": "Сообщают, какие страницы посещают и откуда приходят, чтобы мы могли улучшать сайт. Без этого мы ничего не измеряем.",
      "c_pub": "Реклама",
      "c_pub_d": "Позволяют Meta (Facebook и Instagram), TikTok и Pinterest знать, что вы пришли по рекламе, и показывать вам интересную рекламу Babyloon. Без этого рекламные пиксели не загружаются.",
      "siempre": "Всегда включены",
      "mas": "Подробнее",
      "cerrar": "Закрыть"
    },
    "ar": {
      "titulo": "ملفات تعريف الارتباط الخاصة بك",
      "texto": "نستخدم فقط ما يلزم لعمل الموقع. وبإذنك، نقيس أيضًا كيفية استخدامه ونعرض لك إعلانات Babyloon على وسائل التواصل الاجتماعي.",
      "acc": "قبول الكل",
      "rej": "الضروري فقط",
      "cfg": "اختيار",
      "guardar": "حفظ اختياري",
      "volver": "رجوع",
      "c_nec": "ضرورية",
      "c_nec_d": "تحفظ جلستك ولغتك وسلّتك. بدونها لا يعمل الموقع.",
      "c_med": "القياس",
      "c_med_d": "تخبرنا بالصفحات التي تُزار ومن أين يأتي الزوار، لنحسّن الموقع. بدون ذلك لا نقيس شيئًا.",
      "c_pub": "الإعلانات",
      "c_pub_d": "تتيح لـ Meta (فيسبوك وإنستغرام) وTikTok وPinterest معرفة أنك أتيت من إعلان وعرض إعلانات Babyloon التي تهمك. بدون ذلك لا يُحمَّل أي بكسل إعلاني.",
      "siempre": "مفعّلة دائمًا",
      "mas": "مزيد من المعلومات",
      "cerrar": "إغلاق"
    },
    "zh": {
      "titulo": "您的 Cookie",
      "texto": "我们只使用网站运行所必需的部分。经您同意，我们还会统计网站的使用情况，并在社交媒体上向您展示 Babyloon 的广告。",
      "acc": "全部接受",
      "rej": "仅必需",
      "cfg": "自行选择",
      "guardar": "保存我的选择",
      "volver": "返回",
      "c_nec": "必需",
      "c_nec_d": "保持您的登录状态、语言和购物车。没有它们网站无法运行。",
      "c_med": "统计",
      "c_med_d": "告诉我们哪些页面被访问、访客从何而来，以便改进网站。不同意则我们不做任何统计。",
      "c_pub": "广告",
      "c_pub_d": "让 Meta（Facebook 和 Instagram）、TikTok 和 Pinterest 知道您来自某条广告，并向您展示您可能感兴趣的 Babyloon 广告。不同意则不加载任何广告像素。",
      "siempre": "始终启用",
      "mas": "了解更多",
      "cerrar": "关闭"
    },
    "ja": {
      "titulo": "Cookie の設定",
      "texto": "サイトの動作に必要なものだけを使用しています。同意いただければ、利用状況の計測と、SNS での Babyloon の広告表示も行います。",
      "acc": "すべて同意する",
      "rej": "必要なものだけ",
      "cfg": "選ぶ",
      "guardar": "この設定で保存",
      "volver": "戻る",
      "c_nec": "必須",
      "c_nec_d": "ログイン状態、言語、カートを保持します。これがないとサイトは動きません。",
      "c_med": "計測",
      "c_med_d": "どのページが見られ、どこから来られたかを把握し、改善に役立てます。同意がなければ何も計測しません。",
      "c_pub": "広告",
      "c_pub_d": "広告から来られたことを Meta（Facebook・Instagram）、TikTok、Pinterest が把握し、関心のありそうな Babyloon の広告を表示できるようにします。同意がなければ広告ピクセルは一切読み込みません。",
      "siempre": "常に有効",
      "mas": "詳しく見る",
      "cerrar": "閉じる"
    },
    "ko": {
      "titulo": "쿠키 설정",
      "texto": "사이트 작동에 꼭 필요한 것만 사용합니다. 동의하시면 이용 방식을 측정하고 소셜 미디어에서 Babyloon 광고를 보여 드립니다.",
      "acc": "모두 동의",
      "rej": "필요한 것만",
      "cfg": "선택하기",
      "guardar": "선택 저장",
      "volver": "뒤로",
      "c_nec": "필수",
      "c_nec_d": "로그인 상태, 언어, 장바구니를 유지합니다. 없으면 사이트가 작동하지 않습니다.",
      "c_med": "측정",
      "c_med_d": "어떤 페이지를 보는지, 어디에서 오는지 알려 주어 개선에 씁니다. 동의하지 않으면 아무것도 측정하지 않습니다.",
      "c_pub": "광고",
      "c_pub_d": "광고를 통해 오셨다는 것을 Meta(Facebook·Instagram), TikTok, Pinterest가 알고 관심 있을 만한 Babyloon 광고를 보여 줄 수 있게 합니다. 동의하지 않으면 광고 픽셀을 전혀 불러오지 않습니다.",
      "siempre": "항상 켜짐",
      "mas": "자세히 보기",
      "cerrar": "닫기"
    },
    "sv": {
      "titulo": "Dina kakor",
      "texto": "Vi använder bara det som krävs för att webbplatsen ska fungera. Med ditt samtycke mäter vi också hur den används och visar dig Babyloon-annonser i sociala medier.",
      "acc": "Godkänn alla",
      "rej": "Bara det nödvändiga",
      "cfg": "Välj",
      "guardar": "Spara mitt val",
      "volver": "Tillbaka",
      "c_nec": "Nödvändiga",
      "c_nec_d": "De håller din session, ditt språk och din varukorg. Utan dem fungerar inte webbplatsen.",
      "c_med": "Mätning",
      "c_med_d": "De berättar vilka sidor som besöks och varifrån besökarna kommer, så att vi kan förbättra. Utan detta mäter vi ingenting.",
      "c_pub": "Annonser",
      "c_pub_d": "De låter Meta (Facebook och Instagram), TikTok och Pinterest veta att du kom via en annons och visa Babyloon-annonser som kan intressera dig. Utan detta laddas ingen annonspixel.",
      "siempre": "Alltid på",
      "mas": "Läs mer",
      "cerrar": "Stäng"
    }
  };

  var RTL = ['ar'];
  var K_DEC = 'bbl_cookie_consent';   // 'all' | 'necessary' | 'custom'
  var K_CAT = 'bbl_cookie_cats';      // {"medicion":true}
  var K_VER = 'bbl_cookie_ver';
  var K_EXP = 'bbl_cookie_exp';
  var K_TOK = 'bbl_cookie_token';

  var VERSION = null, MESES = 12, el = null, panel = false;

  function idioma() {
    var l;
    try { l = localStorage.getItem('bbl_lang'); } catch (_) {}
    if (!l) { try { l = (navigator.language || 'es').slice(0, 2).toLowerCase(); } catch (_) {} }
    return T[l] ? l : 'es';
  }
  function leer(k) { try { return localStorage.getItem(k); } catch (_) { return null; } }
  function escribir(k, v) { try { localStorage.setItem(k, v); } catch (_) {} }

  /* La decisión vale si existe, no ha caducado y es sobre ESTA versión
     del aviso. Cualquiera de las tres cosas que falle vuelve a
     preguntar: un «sí» a un texto que ya no es el que se aplica no es
     un sí a nada. */
  function decision() {
    var d = leer(K_DEC);
    if (!d) return null;
    var exp = parseInt(leer(K_EXP) || '0', 10);
    if (exp && Date.now() > exp) return null;
    var ver = leer(K_VER);
    if (VERSION && ver && ver !== VERSION) return null;
    return d;
  }
  function categorias() {
    var d = decision();
    if (d === 'all') {
      /* Un «Aceptar todo» de antes del 7-dic-2026 no incluía la publicidad
         (no existía): solo vale como sí a la publicidad si se guardó así. */
      var g = {}; try { g = JSON.parse(leer(K_CAT) || '{}') || {}; } catch (_) {}
      return { medicion: true, publicidad: g.publicidad === true };
    }
    if (d === 'necessary') return { medicion: false, publicidad: false };
    if (d === 'custom') {
      try { return JSON.parse(leer(K_CAT) || '{}'); } catch (_) { return { medicion: false, publicidad: false }; }
    }
    return { medicion: false, publicidad: false };   // sin decidir: ni se mide ni hay publicidad
  }
  function permite(cat) { return categorias()[cat] === true; }

  function token() {
    var t = leer(K_TOK);
    if (t) return t;
    try {
      var a = new Uint8Array(16); crypto.getRandomValues(a);
      t = Array.from(a, function (b) { return ('0' + b.toString(16)).slice(-2); }).join('');
    } catch (_) { t = String(Date.now()) + Math.random().toString(36).slice(2, 10); }
    escribir(K_TOK, t);
    return t;
  }

  function guardar(dec, cats) {
    escribir(K_DEC, dec);
    escribir(K_CAT, JSON.stringify(cats || {}));
    if (VERSION) escribir(K_VER, VERSION);
    escribir(K_EXP, String(Date.now() + MESES * 30 * 24 * 3600 * 1000));
    /* Se avisa ANTES de mandarlo al servidor: quien esperaba para medir
       no tiene que esperar además a la red. */
    try { document.dispatchEvent(new CustomEvent('bbl:cookies', { detail: dec })); } catch (_) {}
    try {
      if (typeof sb !== 'undefined' && sb && sb.rpc) {
        sb.rpc('registrar_consentimiento', {
          p_token: token(), p_decision: dec, p_categorias: cats || {},
          p_idioma: idioma(),
          p_pagina: (location.pathname || '').slice(0, 120),
        }).then(function () {}, function () {});
      }
    } catch (_) {}
  }

  function esc(s) {
    return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
  }

  function estilo() {
    if (document.getElementById('bbl-ck-css')) return;
    var s = document.createElement('style');
    s.id = 'bbl-ck-css';
    s.textContent =
      '#bbl-ck{position:fixed;left:50%;bottom:22px;transform:translateX(-50%);z-index:2147483000;' +
      'width:min(660px,calc(100% - 32px));max-height:calc(100vh - 44px);overflow-y:auto;' +
      'background:linear-gradient(160deg,#241820,#0D0B0F);border:1px solid rgba(200,169,106,.22);' +
      'border-radius:10px;padding:22px;box-shadow:0 30px 70px -25px rgba(0,0,0,.85);' +
      "font-family:'Jost',system-ui,sans-serif;color:#E8E0D5;font-size:13.5px;line-height:1.55;" +
      'animation:bblckup .45s ease}' +
      '@keyframes bblckup{from{opacity:0;transform:translate(-50%,16px)}to{opacity:1;transform:translate(-50%,0)}}' +
      '#bbl-ck.rtl{direction:rtl}' +
      '#bbl-ck h4{margin:0 0 8px;font-size:12px;letter-spacing:.16em;text-transform:uppercase;color:#C8A96A;font-weight:500}' +
      '#bbl-ck p{margin:0 0 14px}' +
      '#bbl-ck a{color:#C8A96A;text-decoration:none}#bbl-ck a:hover{text-decoration:underline}' +
      '#bbl-ck .bt{display:flex;gap:10px;flex-wrap:wrap}' +
      '#bbl-ck button{font-family:inherit;font-size:12px;letter-spacing:.06em;cursor:pointer;' +
      'border-radius:3px;padding:11px 18px;transition:.2s;border:1px solid rgba(200,169,106,.3);' +
      'background:none;color:#E8E0D5;flex:1 1 auto;min-width:0}' +
      '#bbl-ck button:hover{border-color:#C8A96A;color:#C8A96A}' +
      '#bbl-ck .acc{background:linear-gradient(135deg,#8E723F,#F3E0BC 42%,#C9A96E 72%,#9C8050);' +
      'color:#0D0B0F;border:none;font-weight:500;background-size:180% 180%}' +
      '#bbl-ck .acc:hover{background-position:100% 0;color:#0D0B0F}' +
      '#bbl-ck .cat{display:flex;gap:12px;align-items:flex-start;padding:12px 0;border-top:1px solid rgba(200,169,106,.12)}' +
      '#bbl-ck .cat b{display:block;color:#F9F5EE;font-weight:400;font-size:13px}' +
      '#bbl-ck .cat small{display:block;opacity:.7;font-size:12px;margin-top:2px}' +
      '#bbl-ck .cat .sw{flex:0 0 auto;margin-top:2px}' +
      '#bbl-ck .cat input{width:17px;height:17px;accent-color:#C8A96A;cursor:pointer}' +
      '#bbl-ck .fija{font-size:11px;color:#8C7482;white-space:nowrap;margin-top:3px}' +
      'body.bbl-ck-visible{padding-bottom:var(--bbl-ck-alto,200px)}' +
      '@supports(padding:env(safe-area-inset-bottom)){#bbl-ck{bottom:calc(22px + env(safe-area-inset-bottom))}}' +
      '@media(max-width:420px){#bbl-ck{padding:18px}#bbl-ck button{flex:1 1 100%}}';
    document.head.appendChild(s);
  }

  function pinta() {
    if (!el) return;
    var l = idioma(), t = T[l] || T.es;
    el.className = RTL.indexOf(l) >= 0 ? 'rtl' : '';

    if (!panel) {
      el.innerHTML =
        '<h4>' + esc(t.titulo) + '</h4>' +
        '<p>' + esc(t.texto) + ' <a href="privacidad.html">' + esc(t.mas) + '</a></p>' +
        '<div class="bt">' +
          '<button id="ck-cfg">' + esc(t.cfg) + '</button>' +
          '<button id="ck-rej">' + esc(t.rej) + '</button>' +
          '<button class="acc" id="ck-acc">' + esc(t.acc) + '</button>' +
        '</div>';
      el.querySelector('#ck-cfg').onclick = function () { panel = true; pinta(); };
      el.querySelector('#ck-rej').onclick = function () { guardar('necessary', { medicion: false, publicidad: false }); oculta(); };
      el.querySelector('#ck-acc').onclick = function () { guardar('all', { medicion: true, publicidad: true }); oculta(); };
    } else {
      var c = categorias();
      el.innerHTML =
        '<h4>' + esc(t.titulo) + '</h4>' +
        '<div class="cat"><span class="sw"><input type="checkbox" checked disabled /></span>' +
          '<span><b>' + esc(t.c_nec) + '</b><small>' + esc(t.c_nec_d) + '</small>' +
          '<span class="fija">' + esc(t.siempre) + '</span></span></div>' +
        '<div class="cat"><span class="sw"><input type="checkbox" id="ck-med"' +
          (c.medicion ? ' checked' : '') + ' /></span>' +
          '<span><b>' + esc(t.c_med) + '</b><small>' + esc(t.c_med_d) + '</small></span></div>' +
        '<div class="cat"><span class="sw"><input type="checkbox" id="ck-pub"' +
          (c.publicidad ? ' checked' : '') + ' /></span>' +
          '<span><b>' + esc(t.c_pub) + '</b><small>' + esc(t.c_pub_d) + '</small></span></div>' +
        '<div class="bt" style="margin-top:14px">' +
          '<button id="ck-back">' + esc(t.volver) + '</button>' +
          '<button class="acc" id="ck-save">' + esc(t.guardar) + '</button>' +
        '</div>';
      el.querySelector('#ck-back').onclick = function () { panel = false; pinta(); };
      el.querySelector('#ck-save').onclick = function () {
        var med = !!el.querySelector('#ck-med').checked;
        var pub = !!el.querySelector('#ck-pub').checked;
        guardar(med && pub ? 'all' : (!med && !pub ? 'necessary' : 'custom'), { medicion: med, publicidad: pub });
        oculta();
      };
    }
    if (el.style.display !== 'none') requestAnimationFrame(reservar);
  }

  /* El aviso va fijo abajo y tapaba de forma permanente la última fila
     de productos: en móvil eran dos tarjetas que no se podían ni ver ni
     tocar hasta aceptar. Se mide ya pintado, porque crece con el idioma
     y con el panel abierto. */
  function reservar() {
    if (!el) return;
    var alto = Math.ceil(el.getBoundingClientRect().height) + 44;
    document.documentElement.style.setProperty('--bbl-ck-alto', alto + 'px');
    document.body.classList.add('bbl-ck-visible');
  }
  function muestra() {
    estilo();
    if (!el) { el = document.createElement('div'); el.id = 'bbl-ck'; document.body.appendChild(el); }
    el.style.display = 'block';
    pinta();
  }
  function oculta() {
    if (el) el.style.display = 'none';
    panel = false;
    document.body.classList.remove('bbl-ck-visible');
    document.documentElement.style.removeProperty('--bbl-ck-alto');
  }

  window.BBLCookies = {
    // Se mantiene el contrato de antes: presencia.js compara con
    // 'all' / 'necessary'. Sin decidir devuelve null, y eso YA NO
    // quiere decir «adelante».
    consent: decision,
    permite: permite,
    categorias: categorias,
    open: function () { panel = true; muestra(); },
    reset: function () {
      [K_DEC, K_CAT, K_VER, K_EXP].forEach(function (k) {
        try { localStorage.removeItem(k); } catch (_) {}
      });
      panel = false; muestra();
    },
  };

  document.addEventListener('bbl:lang', function () {
    if (el && el.style.display !== 'none') pinta();
  });

  function arranca() {
    /* La versión y la caducidad las dice el servidor. Si no contesta se
       pregunta igual: ante la duda, se pregunta. */
    function decidir() {
      if (!decision()) muestra();
    }
    try {
      if (typeof sb !== 'undefined' && sb && sb.rpc) {
        sb.rpc('aviso_de_cookies').then(function (r) {
          if (r && !r.error && r.data) {
            VERSION = r.data.version || null;
            MESES = Number(r.data.meses) || 12;
          }
          decidir();
        }, decidir);
        return;
      }
    } catch (_) {}
    decidir();
  }
  if (document.readyState !== 'loading') arranca();
  else document.addEventListener('DOMContentLoaded', arranca);
})();

/* ═══════════════════════════════════════════════════════════════════
   Píxel de Meta · 7-dic-2026 · Andrés Arias
   Solo con la categoría «Publicidad» aceptada. Mientras no se acepte,
   no se carga nada de Meta ni se pide nada a sus servidores. El
   identificador sale del panel (Marketing → Integraciones → Meta Pixel)
   por la función pública pixeles_publicos, así que cambiarlo no exige
   tocar la web. Los eventos de la Boutique que ya mide presencia.js se
   le pasan también a Meta: ver producto, añadir al carrito, empezar el
   pago y compra hecha (con su importe), para medir y optimizar anuncios.
   ═══════════════════════════════════════════════════════════════════ */
(function () {
  var cargado = false, ids = null;
  var MAPA = {
    ver_producto: 'ViewContent', anadir_al_carrito: 'AddToCart',
    empezar_pago: 'InitiateCheckout', pedido_hecho: 'Purchase', descarga_app: 'Lead',
    buscar: 'Search'                                     /* 18-dic · búsqueda en la Boutique */
  };
  function puede() {
    try { return !!(window.BBLCookies && window.BBLCookies.permite('publicidad')); } catch (_) { return false; }
  }
  function datos(nombre, p) {
    p = p || {};
    var d = {};
    /* El id del catálogo de Meta es el de los feeds (_seo/boutique.js): el SKU,
       o los 8 primeros caracteres del id si no tiene. Así casan píxel y catálogo. */
    if (p.producto) { d.content_ids = [String(p.sku || String(p.producto).slice(0, 8))]; d.content_type = 'product'; }
    /* 9-dic · Inicio de pago y compra: los SKU del carrito, para que Meta case
       también esos eventos con el catálogo. */
    else if (p.skus && p.skus.length) { d.content_ids = p.skus.slice(0, 50).map(String); d.content_type = 'product'; }
    if (p.nombre) d.content_name = String(p.nombre).slice(0, 60);
    var v = p.total != null ? p.total : p.precio;
    if (v != null && !isNaN(Number(v))) { d.value = Number(v); d.currency = String(p.moneda || 'EUR').toUpperCase(); }
    if (p.articulos) d.num_items = Number(p.articulos) || undefined;
    if (nombre === 'pedido_hecho' && d.value == null) { d.value = 0; d.currency = 'EUR'; }
    if (p.q) d.search_string = String(p.q).slice(0, 100);
    return d;
  }
  /* 18-dic-2026 · Identificador del evento: la compra lleva el nº de pedido, para que
     Meta y TikTok no la cuenten dos veces si un día también se manda desde el servidor. */
  function idEvento(nombre, p) {
    return (nombre === 'pedido_hecho' && p && p.pedido) ? 'pedido_' + String(p.pedido) : undefined;
  }
  function engancharEventos() {
    var tries = 0;
    (function mira() {
      var P = window.BBLPresencia;
      if (P && typeof P.evento === 'function' && !P.__meta) {
        var original = P.evento;
        P.evento = function (nombre, props) {
          try {
            var ev = MAPA[nombre];
            var eid = idEvento(nombre, props);
            if (ev && window.fbq && puede()) window.fbq('track', ev, datos(nombre, props), eid ? { eventID: eid } : undefined);
            var et = MAPA_TT[nombre];
            if (et && window.ttq && puede()) window.ttq.track(et, datosTT(nombre, props), eid ? { event_id: eid } : undefined);
            var ep = MAPA_PIN[nombre];
            if (ep && window.pintrk && puede()) window.pintrk('track', ep, datosPin(nombre, props, eid));
          } catch (_) {}
          return original.apply(this, arguments);
        };
        P.__meta = true;
        return;
      }
      if (++tries < 40) setTimeout(mira, 250);
    })();
  }
  function cargarMeta(id) {
    if (!/^\d{10,20}$/.test(String(id || ''))) return;
    /* El fragmento oficial de Meta, sin noscript. */
    !function (f, b, e, v, n, t, s) {
      if (f.fbq) return; n = f.fbq = function () { n.callMethod ? n.callMethod.apply(n, arguments) : n.queue.push(arguments); };
      if (!f._fbq) f._fbq = n; n.push = n; n.loaded = !0; n.version = '2.0'; n.queue = [];
      t = b.createElement(e); t.async = !0; t.src = v;
      s = b.getElementsByTagName(e)[0]; s.parentNode.insertBefore(t, s);
    }(window, document, 'script', 'https://connect.facebook.net/en_US/fbevents.js');
    window.fbq('init', String(id));
    window.fbq('track', 'PageView');
    engancharEventos();
  }
  /* 7-dic · Píxel de TikTok, con la misma regla: solo con «Publicidad»
     aceptada, el identificador sale del panel (Marketing → Integraciones →
     TikTok Ads) y recibe los mismos eventos de la Boutique. */
  var MAPA_TT = {
    ver_producto: 'ViewContent', anadir_al_carrito: 'AddToCart',
    empezar_pago: 'InitiateCheckout', pedido_hecho: 'CompletePayment', descarga_app: 'Download',
    buscar: 'Search'
  };
  /* 18-dic-2026 · Formato actual de TikTok: content_type y la lista «contents» con TODOS
     los productos (antes solo el primero), y el precio y la cantidad cuando se saben.
     Los content_id son los g:id del catálogo (SKU u 8 primeros caracteres del id). */
  function datosTT(nombre, p) {
    p = p || {};
    var m = datos(nombre, p), d = {};
    if (m.content_ids) {
      var uno = m.content_ids.length === 1;
      var precio = (p.precio != null && !isNaN(Number(p.precio))) ? Number(p.precio) : null;
      d.content_type = 'product';
      d.content_id = m.content_ids[0];
      d.contents = m.content_ids.map(function (id) {
        var c = { content_id: id, content_type: 'product', quantity: 1 };
        if (uno && m.content_name) c.content_name = m.content_name;
        if (uno && precio != null) c.price = precio;
        if (uno && p.articulos) c.quantity = Number(p.articulos) || 1;
        return c;
      });
    }
    if (m.value != null) { d.value = m.value; d.currency = m.currency; }
    if (m.search_string) d.search_string = m.search_string;
    return d;
  }
  function cargarTikTok(id) {
    if (!/^[A-Z0-9]{10,30}$/.test(String(id || ''))) return;
    /* El fragmento oficial de TikTok, sin noscript. */
    !function (w, d, t) {
      w.TiktokAnalyticsObject = t; var ttq = w[t] = w[t] || [];
      ttq.methods = ['page','track','identify','instances','debug','on','off','once','ready','alias','group','enableCookie','disableCookie','holdConsent','revokeConsent','grantConsent'];
      ttq.setAndDefer = function (t, e) { t[e] = function () { t.push([e].concat(Array.prototype.slice.call(arguments, 0))); }; };
      for (var i = 0; i < ttq.methods.length; i++) ttq.setAndDefer(ttq, ttq.methods[i]);
      ttq.instance = function (t) { for (var e = ttq._i[t] || [], n = 0; n < ttq.methods.length; n++) ttq.setAndDefer(e, ttq.methods[n]); return e; };
      ttq.load = function (e, n) {
        var r = 'https://analytics.tiktok.com/i18n/pixel/events.js';
        ttq._i = ttq._i || {}; ttq._i[e] = []; ttq._i[e]._u = r; ttq._t = ttq._t || {}; ttq._t[e] = +new Date();
        ttq._o = ttq._o || {}; ttq._o[e] = n || {};
        var s = d.createElement('script'); s.type = 'text/javascript'; s.async = !0; s.src = r + '?sdkid=' + e + '&lib=' + t;
        var a = d.getElementsByTagName('script')[0]; a.parentNode.insertBefore(s, a);
      };
      ttq.load(String(id)); ttq.page();
    }(window, document, 'ttq');
    engancharEventos();
  }
  /* 22-dic-2026 · Etiqueta de Pinterest, con la misma regla: solo con «Publicidad»
     aceptada, el identificador sale del panel (Marketing → Integraciones → Pinterest Tag)
     y recibe los mismos eventos de la Boutique con los nombres de Pinterest. */
  var MAPA_PIN = {
    ver_producto: 'pagevisit', anadir_al_carrito: 'addtocart', pedido_hecho: 'checkout',
    descarga_app: 'lead', buscar: 'search'
  };
  function datosPin(nombre, p, eid) {
    p = p || {};
    var m = datos(nombre, p), d = {};
    if (m.content_ids) d.line_items = m.content_ids.map(function (id) { return { product_id: id }; });
    if (m.content_ids && m.content_ids.length === 1 && m.content_name) d.line_items[0].product_name = m.content_name;
    /* 22-dic · Pinterest pide la categoría del producto (si no, avisa «Product Category is missing»). */
    if (m.content_ids && m.content_ids.length === 1 && p.categoria) d.line_items[0].product_category = String(p.categoria);
    if (d.line_items && d.line_items.length === 1 && p.precio != null && !isNaN(Number(p.precio))) d.line_items[0].product_price = Number(p.precio);
    if (m.value != null) { d.value = m.value; d.currency = m.currency; }
    if (m.num_items) d.order_quantity = m.num_items;
    if (nombre === 'pedido_hecho' && p.pedido) d.order_id = String(p.pedido);
    if (m.search_string) d.search_query = m.search_string;
    if (eid) d.event_id = eid;
    return d;
  }
  function cargarPinterest(id) {
    if (!/^\d{10,16}$/.test(String(id || ''))) return;
    /* El fragmento oficial de Pinterest, sin noscript. */
    !function (e) {
      if (!window.pintrk) {
        window.pintrk = function () { window.pintrk.queue.push(Array.prototype.slice.call(arguments)); };
        var n = window.pintrk; n.queue = []; n.version = '3.0';
        var t = document.createElement('script'); t.async = !0; t.src = e;
        var r = document.getElementsByTagName('script')[0]; r.parentNode.insertBefore(t, r);
      }
    }('https://s.pinimg.com/ct/core.js');
    window.pintrk('load', String(id));
    window.pintrk('page');
    engancharEventos();
  }
  function arranca() {
    if (cargado || !puede()) return;
    cargado = true;
    function con(d) { ids = d || {}; if (ids.meta_pixel) cargarMeta(ids.meta_pixel); if (ids.tiktok) cargarTikTok(ids.tiktok); if (ids.pinterest) cargarPinterest(ids.pinterest); }
    try {
      var cli = (typeof sb !== 'undefined' && sb) || window.__sbClient || null;
      if (cli && cli.rpc) {
        cli.rpc('pixeles_publicos').then(function (r) { if (r && !r.error) con(r.data); }, function () {});
      }
    } catch (_) {}
  }
  /* Si alguien retira el permiso, Meta deja de recibir eventos en esta
     página (no se le manda nada más) y en la siguiente ya no se carga. */
  document.addEventListener('bbl:cookies', function () {
    if (puede()) arranca();
    else {
      try { if (window.fbq) window.fbq('consent', 'revoke'); } catch (_) {}
      try { if (window.ttq) window.ttq.revokeConsent(); } catch (_) {}
    }
  });
  if (document.readyState !== 'loading') setTimeout(arranca, 0);
  else document.addEventListener('DOMContentLoaded', arranca);
})();

/* ═══════════════════════════════════════════════════════════════════
   13-dic-2026 · Google Analytics 4
   Solo con «Medición» aceptada. El identificador (G-XXXXXXX) sale del panel
   (Marketing → Integraciones → Google Analytics) por pixeles_publicos, igual
   que los píxeles de Meta y TikTok. IP anonimizada y sin señales de
   publicidad de Google. Recibe los eventos de la Boutique con los nombres
   de comercio electrónico de GA4.
   ═══════════════════════════════════════════════════════════════════ */
(function () {
  var cargado = false;
  var MAPA_GA = { ver_producto: 'view_item', anadir_al_carrito: 'add_to_cart', empezar_pago: 'begin_checkout', pedido_hecho: 'purchase', descarga_app: 'generate_lead' };
  function puede() { try { return !!(window.BBLCookies && window.BBLCookies.permite('medicion')); } catch (_) { return false; } }
  function datosGA(nombre, p) {
    p = p || {};
    var d = {}, v = p.total != null ? p.total : p.precio;
    if (v != null && !isNaN(Number(v))) { d.value = Number(v); d.currency = String(p.moneda || 'EUR').toUpperCase(); }
    if (p.producto) d.items = [{ item_id: String(p.sku || String(p.producto).slice(0, 8)), item_name: p.nombre ? String(p.nombre).slice(0, 100) : undefined, price: d.value, quantity: 1 }];
    else if (p.skus && p.skus.length) d.items = p.skus.slice(0, 50).map(function (s) { return { item_id: String(s) }; });
    if (nombre === 'pedido_hecho') { d.transaction_id = String(p.pedido || p.referencia || Date.now()); if (d.value == null) { d.value = 0; d.currency = 'EUR'; } }
    return d;
  }
  function enganchar() {
    var tries = 0;
    (function mira() {
      var P = window.BBLPresencia;
      if (P && typeof P.evento === 'function' && !P.__ga) {
        var original = P.evento;
        P.evento = function (nombre, props) {
          try { var ev = MAPA_GA[nombre]; if (ev && window.gtag && puede()) window.gtag('event', ev, datosGA(nombre, props)); } catch (_) {}
          return original.apply(this, arguments);
        };
        P.__ga = true; return;
      }
      if (++tries < 40) setTimeout(mira, 250);
    })();
  }
  function cargarGA(id) {
    if (!/^G-[A-Z0-9]{4,16}$/.test(String(id || ''))) return;
    var s = document.createElement('script'); s.async = true;
    s.src = 'https://www.googletagmanager.com/gtag/js?id=' + encodeURIComponent(id);
    document.head.appendChild(s);
    window.dataLayer = window.dataLayer || [];
    window.gtag = function () { window.dataLayer.push(arguments); };
    window.gtag('js', new Date());
    window.gtag('config', String(id), { anonymize_ip: true, allow_google_signals: false, allow_ad_personalization_signals: false });
    enganchar();
  }
  function arranca() {
    if (cargado || !puede()) return;
    cargado = true;
    try {
      var cli = (typeof sb !== 'undefined' && sb) || window.__sbClient || null;
      if (cli && cli.rpc) cli.rpc('pixeles_publicos').then(function (r) { if (r && !r.error && r.data && r.data.ga4) cargarGA(r.data.ga4); }, function () {});
    } catch (_) {}
  }
  document.addEventListener('bbl:cookies', function () {
    if (puede()) arranca();
    else { try { window['ga-disable-' + ((window.__gaId) || '')] = true; } catch (_) {} }
  });
  if (document.readyState !== 'loading') setTimeout(arranca, 0);
  else document.addEventListener('DOMContentLoaded', arranca);
})();
