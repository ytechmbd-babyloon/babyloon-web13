/* ═══════════════════════════════════════════════════════════════════════
   Babyloon · SEO desde el panel (27-nov-2026)

   Programa de Cloudflare delante de babyloon.app. Pone en cada página el
   SEO PUBLICADO desde el panel de administración (Marketing → SEO): título,
   descripción, palabras clave, robots, canónica, hreflang, etiquetas para
   redes y, en la portada, los datos estructurados. Y genera robots.txt,
   sitemap.xml y llms.txt.

   Lo publicado se lee de Supabase con la clave PÚBLICA de la web (la misma
   que usan las páginas) llamando a `seo_publicado()`, y se guarda 5 minutos
   en la caché de Cloudflare: Supabase recibe, como mucho, una consulta cada
   5 minutos por centro de datos, no una por visita.

   SI ALGO FALLA (Supabase no contesta, no hay versión publicada, la página
   no está en la lista), la página se sirve EXACTAMENTE como está en la
   carpeta: con el SEO de siempre. Este programa nunca deja la web caída.

   Solo se ejecuta para las rutas que dice `run_worker_first` en
   wrangler.jsonc (la portada, las .html y los tres archivos de texto): las
   imágenes, los estilos y los scripts van directos, sin pasar por aquí.
   ═══════════════════════════════════════════════════════════════════════ */

import { boutique, fijarFuente, enlacesCategorias, fijarKV } from './boutique.js';

const SUPABASE = 'https://qphatjblvojnfyghwmjy.supabase.co';
// Clave pública (rol anon), la misma que llevan las páginas de la web.
const CLAVE_PUBLICA = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InFwaGF0amJsdm9qbmZ5Z2h3bWp5Iiwicm9sZSI6ImFub24iLCJpYXQiOjE3Nzg3NTUyNTksImV4cCI6MjA5NDMzMTI1OX0.fd_maoPBLGKAGHqOcsmcAKWbTl_a0962TpV57f7u0ik';
/* 27-dic-2026 · Las páginas que genera este programa (producto y categoría de la
   Boutique, sitemap, feeds) no pasaban por _headers: salían sin cabeceras de
   seguridad. Son LAS MISMAS de _headers: si se cambia una, se cambian las dos. */
const SEGURIDAD = {
  "Strict-Transport-Security": "max-age=31536000; includeSubDomains; preload",
  "X-Frame-Options": "SAMEORIGIN",
  "X-Content-Type-Options": "nosniff",
  "Referrer-Policy": "strict-origin-when-cross-origin",
  "Permissions-Policy": "geolocation=(self), camera=(self), microphone=(self), payment=(self), interest-cohort=()",
  "Content-Security-Policy": "default-src 'self'; base-uri 'self'; object-src 'none'; frame-ancestors 'self'; form-action 'self'; script-src 'self' 'unsafe-inline' https://cdn.jsdelivr.net https://js.stripe.com https://*.js.stripe.com https://challenges.cloudflare.com https://static.cloudflareinsights.com https://connect.facebook.net https://analytics.tiktok.com https://www.googletagmanager.com https://s.pinimg.com https://ct.pinterest.com; style-src 'self' 'unsafe-inline'; font-src 'self' data:; img-src 'self' data: blob: https:; media-src 'self' blob: https:; connect-src 'self' https://descargas.babyloon.app https://qphatjblvojnfyghwmjy.supabase.co wss://qphatjblvojnfyghwmjy.supabase.co https://cdn.jsdelivr.net https://api.stripe.com https://link.com https://*.link.com https://*.livekit.cloud wss://*.livekit.cloud https://cloudflareinsights.com https://connect.facebook.net https://www.facebook.com https://analytics.tiktok.com https://*.tiktok.com https://*.tiktokw.us https://www.googletagmanager.com https://*.google-analytics.com https://*.analytics.google.com https://ct.pinterest.com https://*.pinterest.com; frame-src https://challenges.cloudflare.com https://js.stripe.com https://*.js.stripe.com https://hooks.stripe.com https://link.com https://*.link.com https://ct.pinterest.com; worker-src 'self' blob:; upgrade-insecure-requests"
};
function conSeguridad(r) {
  const h = new Headers(r.headers);
  for (const [k, v] of Object.entries(SEGURIDAD)) if (!h.has(k)) h.set(k, v);
  return new Response(r.body, { status: r.status, statusText: r.statusText, headers: h });
}
const CACHE_SEG = 300;
const CLAVE_CACHE = 'https://babyloon.app/__seo/publicado.json';

const BOT_UA = /(bot|crawl|spider|slurp|headless|lighthouse|pagespeed|preview|facebookexternalhit|embedly|reflection|ahrefs|semrush|mj12|petal|yandex|baidu|bytespider|gptbot|claude|perplexity|ccbot|applebot|googleother|inspectiontool|python-|curl\/|wget|go-http-client|httpclient|axios|node-fetch|scrapy|phantomjs|puppeteer|playwright|selenium)/i;
// Redes de centros de datos y empresas que rastrean: desde ahí no navegan clientes.
const CENTRO_DATOS = /(google|amazon|aws|microsoft|azure|digitalocean|linode|akamai|ovh|hetzner|oracle|alibaba|tencent|huawei cloud|hostroyale|choopa|vultr|leaseweb|contabo|scaleway|apple inc|meta platforms|facebook|cloudflare|fastly|reflection|ahrefs|semrush|oculus|m247|datacamp|cdn77|hostinger|ionos|colocrossing|psychz|quadranet|zenlayer|g-core|gcore|kamatera|hivelocity|servers\.com|wirels|hosting|data ?center|datacenter|cloud)/i;
const ORIGEN_OK = /^https:\/\/([a-z0-9-]+\.)?babyloon\.app$/i;
function geo(request) {
  const cf = request.cf || {};
  const ua = request.headers.get('user-agent') || '';
  const org = String(cf.asOrganization || '');
  const bot = BOT_UA.test(ua) || CENTRO_DATOS.test(org);
  const cuerpo = JSON.stringify({
    pais: cf.country || null, ciudad: cf.city || null, region: cf.region || null, bot: bot ? 1 : 0,
  });
  const h = { 'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': 'no-store', 'X-Robots-Tag': 'noindex' };
  const o = request.headers.get('origin');
  if (o && ORIGEN_OK.test(o)) { h['Access-Control-Allow-Origin'] = o; h['Vary'] = 'Origin'; }
  return new Response(request.method === 'HEAD' ? null : cuerpo, { headers: h });
}

export default {
  async fetch(request, env, ctx) {
    const url = new URL(request.url);
    fijarKV(env && env.DATOS);   // 22-dic · copia global del catálogo (ver boutique.js)
    if (request.method !== 'GET' && request.method !== 'HEAD') return env.ASSETS.fetch(request);

    const ruta = url.pathname;

    // 28-dic-2026 · Dónde está quien mira, según Cloudflare (aproximado por la
    // red; la IP no sale de aquí ni se guarda). Lo usa presencia.js para las
    // estadísticas de Marketing → Visitantes, y para apartar los programas
    // (buscadores, IA, centros de datos) de las cifras de personas.
    if (ruta === '/_geo') return geo(request);

    // 27-nov · La boutique, visible para Google (páginas de producto y de
    // categoría, su sitemap y los feeds de Shopping). Ver boutique.js.
    if (ruta.startsWith('/boutique/p/') || ruta.startsWith('/boutique/c/') || ruta === '/sitemap-boutique.xml' || ruta.startsWith('/feeds/merchant-') || ruta.startsWith('/feeds/meta-')) {
      try {
        fijarFuente(env && env.BOUTIQUE_FUENTE);
        const seo = await publicado(env, ctx);
        if (!seo || !seo.datos.boutique || seo.datos.boutique.activa !== false) {
          const r = await boutique(request, url, ctx, CLAVE_PUBLICA, seo ? seo.datos.idiomas : null);
          if (r) return conSeguridad(r);
        }
      } catch (e) { console.error('seo · boutique', ruta, e); }
      return env.ASSETS.fetch(request);
    }

    if (ruta === '/robots.txt' || ruta === '/sitemap.xml' || ruta === '/llms.txt') {
      const seo = await publicado(env, ctx);
      if (!seo) return env.ASSETS.fetch(request);
      try {
        const [cuerpo, tipo] = ruta === '/robots.txt' ? [robots(seo.datos), 'text/plain']
          : ruta === '/sitemap.xml' ? [await sitemap(seo, env), 'application/xml'] : [llms(seo.datos), 'text/plain'];
        return conSeguridad(new Response(request.method === 'HEAD' ? null : cuerpo, {
          headers: { 'Content-Type': `${tipo}; charset=utf-8`, 'Cache-Control': 'public, max-age=300',
                     'X-Babyloon-SEO': String(seo.numero) },
        }));
      } catch (e) {
        console.error('seo · archivo', ruta, e);
        return env.ASSETS.fetch(request);
      }
    }

    const res = await env.ASSETS.fetch(request);
    if (res.status !== 200 || !(res.headers.get('Content-Type') || '').includes('text/html')) return res;

    const seo = await publicado(env, ctx);
    if (!seo) return res;
    const d = seo.datos;
    const clave = ruta === '/' || ruta === '/index.html' ? '/' : ruta.endsWith('.html') ? ruta : ruta.replace(/\/$/, '') + '.html';
    const pagina = (d.paginas || []).find((p) => p.ruta === clave);
    if (!pagina) return res;

    const pedido = url.searchParams.get('lang');
    const lang = pedido && (d.idiomas || []).includes(pedido) ? pedido : 'es';
    // 28-dic-2026 · El cuerpo, traducido aquí (si la página lo está).
    let html;
    try { html = await res.text(); } catch (e) { return env.ASSETS.fetch(request); }
    const traducida = cobertura(html) >= UMBRAL_TRADUCIDA;
    TRADUCIDA.set(pagina.ruta, traducida);
    let tr = null;
    if (traducida && lang !== 'es') { try { tr = await traductor(env, d.base, html, lang); } catch (e) { console.error('seo · traducción', clave, e); } }
    const fuente = new Response(html, { status: res.status, headers: res.headers });
    // Una página sin traducir se presenta en español aunque pidan ?lang=xx.
    const langCab = traducida ? lang : 'es';
    let bloque;
    try { bloque = cabecera(d, pagina, langCab, traducida); } catch (e) { console.error('seo · cabecera', clave, e); return new Response(html, { status: res.status, headers: res.headers }); }

    const quitar = { element(el) { el.remove(); } };
    let rw = new HTMLRewriter()
      .on('title', quitar)
      .on('meta[name="description"]', quitar)
      .on('meta[name="keywords"]', quitar)
      .on('meta[name="robots"]', quitar)
      .on('meta[property^="og:"]', quitar)
      .on('meta[name^="twitter:"]', quitar)
      .on('link[rel="canonical"]', quitar)
      .on('link[rel="alternate"][hreflang]', quitar)
      .on('head', { element(el) { el.append(bloque, { html: true }); } });
    if (tr) rw = conTraduccion(rw, tr, html, lang);
    if (pagina.portada) {
      rw = rw.on('script[type="application/ld+json"]', quitar)
             .on('meta[name="theme-color"]', quitar)
             .on('meta[name="application-name"]', quitar)
             .on('meta[name="apple-mobile-web-app-title"]', quitar);
    }
    // 18-dic-2026 · Portada y Boutique: enlaces a las páginas de categoría (en su idioma) antes del pie.
    if ((clave === '/' || clave === '/boutique.html') && (!d.boutique || d.boutique.activa !== false)) {
      let nav = '';
      try { fijarFuente(env && env.BOUTIQUE_FUENTE); nav = await enlacesCategorias(ctx, CLAVE_PUBLICA, lang); } catch (e) { console.error('seo · categorías', e); }
      if (nav) rw = rw.on('footer', { element(el) { el.before(nav, { html: true }); } });
    }
    if (pedido && lang === pedido && traducida) rw = rw.on('html', { element(el) { el.setAttribute('lang', lang); if (lang === 'ar') el.setAttribute('dir', 'rtl'); } });

    const salida = rw.transform(fuente);
    const h = new Headers(salida.headers);
    h.set('X-Babyloon-SEO', String(seo.numero));
    return new Response(salida.body, { status: salida.status, headers: h });
  },
};

/* ── Lo publicado, con caché de 5 minutos ─────────────────────────────── */
/* 27-dic-2026 · Menos tráfico de Supabase (plan gratuito, 5 GB al mes). seo_publicado()
   pesa ~205 kB y cada centro de datos de Cloudflare la volvía a bajar cada 5 minutos:
   ~700 veces al día, unos 4 GB al mes, casi toda la cuota. Ahora cada 5 minutos solo se
   pregunta el NÚMERO de la versión publicada (seo_numero_publicado, unos bytes). Si la
   copia global en KV (enlace DATOS) es de ese número, se usa; si no, se baja entera una
   vez y se guarda en KV para todo el mundo. Lo que se publica desde el panel sigue
   llegando a la web en unos 5 minutos. Si Supabase no contesta, se usa la última copia.
   Sin el enlace DATOS, todo como antes. */
async function publicado(env, ctx) {
  const cache = caches.default;
  try {
    const guardado = await cache.match(CLAVE_CACHE);
    if (guardado) { const j = await guardado.json(); return valido(j) ? j : null; }
  } catch (_) { /* sin caché: se pregunta */ }

  const aLaCache = (j) => ctx.waitUntil(cache.put(CLAVE_CACHE, new Response(JSON.stringify(j), {
    headers: { 'Content-Type': 'application/json', 'Cache-Control': `public, max-age=${CACHE_SEG}` },
  })));
  const kv = env && env.DATOS && typeof env.DATOS.get === 'function' && !(env && env.SEO_FUENTE) ? env.DATOS : null;
  let copia = null;
  if (kv) {
    try { const c = await kv.get('seo.json', 'json'); if (valido(c)) copia = c; } catch (_) { /* sin KV */ }
    const n = await pedir(`${SUPABASE}/rest/v1/rpc/seo_numero_publicado`, 1500);
    if (copia && n && n.numero != null && Number(n.numero) === Number(copia.numero)) { aLaCache(copia); return copia; }
    if (copia && !n) { aLaCache(copia); return copia; }   // Supabase no contesta: la última copia
  }

  const fuente = (env && env.SEO_FUENTE) || `${SUPABASE}/rest/v1/rpc/seo_publicado`;
  const j = await pedir(fuente, 2500);
  if (!valido(j)) return copia;
  aLaCache(j);
  if (kv) ctx.waitUntil(kv.put('seo.json', JSON.stringify(j)).catch(() => {}));
  return j;
}
async function pedir(u, ms) {
  const ctrl = new AbortController();
  const t = setTimeout(() => ctrl.abort(), ms);
  try {
    const r = await fetch(u, {
      method: 'POST', signal: ctrl.signal,
      headers: { apikey: CLAVE_PUBLICA, Authorization: `Bearer ${CLAVE_PUBLICA}`, 'Content-Type': 'application/json' },
      body: '{}',
    });
    if (!r.ok) return null;
    return await r.json();
  } catch (_) {
    return null;
  } finally {
    clearTimeout(t);
  }
}
const valido = (j) => !!(j && j.datos && Array.isArray(j.datos.paginas) && Array.isArray(j.datos.idiomas) && j.datos.base);

/* ── Utilidades ───────────────────────────────────────────────────────── */
const esc = (s) => String(s ?? '').replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
const xml = esc;
/** El texto en ese idioma; si no lo hay, en español. */
const t = (m, l) => (m && (m[l] || m.es)) || '';
const tl = (m, l) => (m && ((m[l] && m[l].length ? m[l] : null) || m.es)) || [];

/* 11-dic-2026 · Cada idioma es su propia página para Google: canónica a sí misma
   (?lang=xx) y hreflang con todas las versiones, en TODAS las páginas indexables,
   no solo en la portada. Antes, las versiones en otros idiomas apuntaban a la
   española y Google solo indexaba el español (138 páginas «alternativas»). */
// La dirección limpia, sin «.html»: Cloudflare redirige /pagina.html → /pagina, y una
// canónica que redirige no se indexa (las 106 «página con redirección»).
function urlIdioma(d, pagina, l) {
  return (pagina.portada ? d.base + '/' : d.base + pagina.ruta.replace(/\.html$/, '')) + (l === 'es' ? '' : '?lang=' + l);
}
/** Los idiomas en los que esta página es una página propia: el español siempre y
    los que tienen título y descripción escritos (Marketing → SEO). En los demás, la
    página se sirve traducida pero apunta a la española: así Google nunca ve una
    versión con el título en otro idioma. */
function idiomasDe(d, pagina, traducida = true) {
  // 28-dic-2026 · Y solo si el CUERPO de la página está traducido (tiene
  // claves data-i18n). Las 50 páginas de ciudad tienen título en 16 idiomas
  // pero el texto solo en español: anunciarlas en 16 idiomas eran ~750
  // copias de la misma página para Google.
  if (!traducida) return ['es'];
  return (d.idiomas || []).filter((l) => l === 'es' || (pagina.titulo && pagina.titulo[l] && pagina.descripcion && pagina.descripcion[l]));
}
function canonica(d, pagina, lang, traducida = true) {
  return urlIdioma(d, pagina, idiomasDe(d, pagina, traducida).includes(lang) ? lang : 'es');
}

/* ── 28-dic-2026 · La página traducida en el propio HTML ───────────────
   Antes, ?lang=de llevaba el título en alemán y el texto en español (lo
   traducía el navegador después). Para Google eran copias. Ahora el
   programa aplica aquí los mismos diccionarios que carga la página
   (_i18n/<archivo>.json, generados con _seo/generar-i18n.mjs), en el mismo
   orden y con la misma regla: idioma → inglés → español. */
const DICS = new Map();
async function dicDe(env, base, archivo) {
  if (DICS.has(archivo)) return DICS.get(archivo);
  let j = null;
  try {
    const r = await env.ASSETS.fetch(new Request(base + '/_i18n/' + archivo.replace(/\.js$/, '.json')));
    if (r.ok) j = await r.json();
  } catch (_) { j = null; }
  DICS.set(archivo, j);
  return j;
}
async function traductor(env, base, html, lang) {
  const archivos = [...html.matchAll(/<script[^>]+src=["']\/?(i18n[\w-]*\.js)/g)].map((m) => m[1]);
  if (!archivos.length) return null;
  const D = { es: {}, en: {}, [lang]: {} };
  for (const a of archivos) {
    const j = await dicDe(env, base, a);
    if (!j) continue;
    for (const l of ['es', 'en', lang]) if (j[l]) Object.assign(D[l], j[l]);
  }
  return (k) => (k && (D[lang][k] || D.en[k] || D.es[k])) || null;
}
function htmlSeguro(s) {
  return String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;').replace(/'/g, '&#39;')
    .replace(/&lt;strong&gt;/g, '<strong>').replace(/&lt;\/strong&gt;/g, '</strong>').replace(/&lt;br\s*\/?&gt;/g, '<br>');
}
/** 28-dic · Las páginas de ciudad: sus datos (C = {...}) para rellenar los huecos
    {ciudad} {n} {moneda} {fecha} {apertura} en el servidor, igual que hace la página
    en el navegador. Así Google lee la página de Múnich en alemán, entera. */
function datosCiudad(html) {
  const m = html.match(/var C = (\{[^;<]*?\});/);
  if (!m) return null;
  try { const c = JSON.parse(m[1]); return c && typeof c === 'object' && c.ciudad ? c : null; } catch (_) { return null; }
}
function huecosCiudad(t, C, lang) {
  const fecha = (iso, opts) => {
    try { const p = String(iso).split('-'); return new Date(Date.UTC(+p[0], +p[1] - 1, +(p[2] || 1))).toLocaleDateString(lang, { ...opts, timeZone: 'UTC' }); }
    catch (_) { return String(iso); }
  };
  const nombre = t('cd_n_' + (C.slug || '')) || C.ciudad;
  let pais = C.pais;
  try { if (C.iso && Intl.DisplayNames) pais = new Intl.DisplayNames([lang], { type: 'region' }).of(C.iso) || C.pais; } catch (_) { /* se queda el de la página */ }
  const rellena = (s) => String(s)
    .split('{ciudad}').join(nombre).split('{n}').join(String(C.n ?? ''))
    .split('{moneda}').join(String(C.moneda ?? '')).split('{fecha}').join(C.fecha ? fecha(C.fecha, { year: 'numeric', month: 'long', day: 'numeric' }) : '')
    .split('{apertura}').join(C.abre ? fecha(C.abre, { year: 'numeric', month: 'long' }) : '');
  return { nombre, pais, rellena };
}
function conTraduccion(rw, t, html = '', lang = 'es') {
  const at = (attr, dest) => ({ element(el) { const v = t(el.getAttribute(attr)); if (v) el.setAttribute(dest, v); } });
  const C = datosCiudad(html);
  if (C) {
    const h = huecosCiudad(t, C, lang);
    rw = rw
      .on('[data-i18n-v]', { element(el) { const v = t(el.getAttribute('data-i18n-v')); if (v) el.setInnerContent(h.rellena(v)); } })
      .on('[data-cd-nombre]', { element(el) { el.setInnerContent(h.nombre); } })
      .on('#cdPais', { element(el) { el.setInnerContent(h.pais); } });
  }
  return rw
    .on('[data-i18n]', { element(el) { const v = t(el.getAttribute('data-i18n')); if (v) el.setInnerContent(v); } })
    .on('[data-i18n-html]', { element(el) { const v = t(el.getAttribute('data-i18n-html')); if (v) el.setInnerContent(htmlSeguro(v), { html: true }); } })
    .on('[data-i18n-ph]', at('data-i18n-ph', 'placeholder'))
    .on('[data-i18n-alt]', at('data-i18n-alt', 'alt'))
    .on('[data-i18n-aria]', at('data-i18n-aria', 'aria-label'));
}
/** Qué parte del texto de la página (sin menú, cabecera ni pie) tiene traducción.
    28-dic: las páginas traducidas pasan del 80 %; las de ciudad rondan el 45 %
    (solo el esqueleto: el texto de cada ciudad está en español). */
function cobertura(html) {
  const plano = (x) => x.replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim().length;
  let b = (html.match(/<body[^>]*>([\s\S]*)<\/body>/) || [null, html])[1];
  b = b.replace(/<(script|style|noscript|svg)\b[^>]*>[\s\S]*?<\/\1>/g, '').replace(/<(header|footer|nav)\b[^>]*>[\s\S]*?<\/\1>/g, '');
  const total = plano(b);
  let tr = 0;
  // 28-dic · también las frases con hueco (data-i18n-v), el nombre de la ciudad y el país:
  // el servidor ya las traduce (ciudades), así que cuentan como traducidas.
  for (const m of b.matchAll(/<(\w+)[^>]*\s(?:data-i18n(?:-html|-v)?="[^"]*"|data-cd-nombre|id="cdPais")[^>]*>([\s\S]*?)<\/\1>/g)) tr += plano(m[2]);
  return total ? tr / total : 0;
}
const UMBRAL_TRADUCIDA = 0.7;
/** ¿Está traducido el cuerpo de esta página? (se mira el archivo, y se recuerda) */
const TRADUCIDA = new Map();
let COBERTURA = null;   // _i18n/cobertura.json (la genera generar-i18n.mjs al publicar)
async function estaTraducida(env, d, pagina) {
  const clave = pagina.ruta;
  if (TRADUCIDA.has(clave)) return TRADUCIDA.get(clave);
  if (COBERTURA === null) {
    try { const r = await env.ASSETS.fetch(new Request(d.base + '/_i18n/cobertura.json')); COBERTURA = r.ok ? await r.json() : {}; }
    catch (_) { COBERTURA = {}; }
  }
  const archivo = pagina.portada ? '/index.html' : clave;
  if (typeof COBERTURA[archivo] === 'number') return COBERTURA[archivo] >= UMBRAL_TRADUCIDA;
  // Sin el archivo de cobertura: se mira la página. Si no se puede, solo español
  // (prudente) y sin recordarlo, para volver a mirar la próxima vez.
  try {
    const camino = pagina.portada ? '/' : pagina.ruta.replace(/\.html$/, '');
    const r = await env.ASSETS.fetch(new Request(d.base + camino));
    if (!r.ok) return false;
    const si = cobertura(await r.text()) >= UMBRAL_TRADUCIDA;
    TRADUCIDA.set(clave, si);
    return si;
  } catch (_) { return false; }
}

/* ── La cabecera de cada página ───────────────────────────────────────── */
function cabecera(d, pagina, lang, traducida = true) {
  const titulo = t(pagina.titulo, lang) || 'Babyloon';
  const desc = t(pagina.descripcion, lang);
  const kw = t(pagina.palabras, lang);
  const url = canonica(d, pagina, lang, traducida);
  const img = d.base + (d.marca.imagen || '/og-image.png');
  const lema = t(d.marca.lema, lang);
  const loc = (d.og_locales || {})[lang] || 'es_ES';
  const L = [];
  L.push('<!-- SEO · publicado desde el panel de administración -->');
  L.push(`<title>${esc(titulo)}</title>`);
  if (desc) L.push(`<meta name="description" content="${esc(desc)}" />`);
  if (kw) L.push(`<meta name="keywords" content="${esc(kw)}" />`);
  L.push(`<meta name="robots" content="${pagina.indexar ? 'index, follow, max-image-preview:large, max-snippet:-1, max-video-preview:-1' : 'noindex, nofollow'}" />`);
  if (pagina.indexar) {
    L.push(`<link rel="canonical" href="${esc(url)}" />`);
    const ids = idiomasDe(d, pagina, traducida);
    if (ids.length > 1) {
      for (const l of ids) L.push(`<link rel="alternate" hreflang="${l}" href="${esc(urlIdioma(d, pagina, l))}" />`);
      L.push(`<link rel="alternate" hreflang="x-default" href="${esc(urlIdioma(d, pagina, 'es'))}" />`);
    }
  }
  if (pagina.portada) {
    L.push(`<meta name="theme-color" content="${esc(d.marca.color_tema || '#0D0B0F')}" />`);
    L.push(`<meta name="application-name" content="${esc(d.marca.nombre)}" />`);
    L.push(`<meta name="apple-mobile-web-app-title" content="${esc(d.marca.nombre)}" />`);
  }
  L.push('<meta property="og:type" content="website" />');
  L.push(`<meta property="og:site_name" content="${esc(d.marca.nombre)}" />`);
  L.push(`<meta property="og:title" content="${esc(titulo)}" />`);
  if (desc) L.push(`<meta property="og:description" content="${esc(desc)}" />`);
  L.push(`<meta property="og:url" content="${esc(url)}" />`);
  L.push(`<meta property="og:image" content="${esc(img)}" />`);
  if (lema) L.push(`<meta property="og:image:alt" content="${esc(d.marca.nombre + ' · ' + lema.replace(/\.$/, ''))}" />`);
  L.push(`<meta property="og:locale" content="${esc(loc)}" />`);
  if (pagina.portada) for (const l of d.idiomas) if (l !== lang) L.push(`<meta property="og:locale:alternate" content="${esc((d.og_locales || {})[l] || l)}" />`);
  L.push('<meta name="twitter:card" content="summary_large_image" />');
  L.push(`<meta name="twitter:title" content="${esc(titulo)}" />`);
  if (desc) L.push(`<meta name="twitter:description" content="${esc(desc)}" />`);
  L.push(`<meta name="twitter:image" content="${esc(img)}" />`);
  if (pagina.portada) {
    // `<` dentro del JSON se escribe como < para que nada cierre el <script>.
    L.push('<script type="application/ld+json">' + JSON.stringify(grafo(d, lang)).replace(/</g, '\\u003c') + '</script>');
  }
  return '\n' + L.join('\n') + '\n';
}

/* ── Datos estructurados (schema.org), en el idioma pedido ────────────── */
function grafo(d, lang) {
  const B = d.base;
  const tieneCiudad = new Set(d.paginas.map((p) => p.ruta));
  const ciudad = (c) => {
    const o = { '@type': 'City', name: c.nombre, address: { '@type': 'PostalAddress', addressCountry: c.pais } };
    if (c.slug && tieneCiudad.has(`/ciudad-${c.slug}.html`)) o.url = `${B}/ciudad-${c.slug}.html`;
    return o;
  };
  const area = (d.etapas || []).slice(0, 2).flatMap((e) => e.ciudades.map(ciudad));
  const benef = (k) => (d.beneficios[k] || []).map((b) => t(b, lang)).filter(Boolean).join(' ');
  const app = (a, extra, url) => ({
    '@type': 'MobileApplication', name: a.nombre, operatingSystem: 'Android, iOS, Web',
    applicationCategory: 'LifestyleApplication', description: [t(a.descripcion, lang), extra].filter(Boolean).join(' '),
    url, publisher: { '@id': B + '/#organization' }, offers: { '@type': 'Offer', price: '0', priceCurrency: 'EUR' },
  });
  const g = [
    { '@type': 'Organization', '@id': B + '/#organization', name: d.marca.nombre, url: B,
      logo: B + d.marca.imagen, image: B + d.marca.imagen, slogan: t(d.marca.lema, lang),
      description: t(d.marca.descripcion, lang),
      founder: { '@type': 'Person', name: d.marca.fundador, jobTitle: t(d.marca.cargo_fundador, lang) },
      knowsLanguage: d.idiomas, areaServed: area },
    { '@type': 'WebSite', '@id': B + '/#website', name: d.marca.nombre, url: B, inLanguage: d.idiomas,
      publisher: { '@id': B + '/#organization' },
      potentialAction: { '@type': 'SearchAction',
        target: { '@type': 'EntryPoint', urlTemplate: B + '/profesionales.html?postal={search_term_string}' },
        'query-input': 'required name=search_term_string' } },
    { '@type': 'Service', '@id': B + '/#servicio', name: t(d.servicio.nombre, lang), serviceType: tl(d.servicio.tipos, lang),
      provider: { '@id': B + '/#organization' }, areaServed: area,
      hasOfferCatalog: { '@type': 'OfferCatalog', name: d.marca.nombre,
        itemListElement: (d.unidades || []).map((u) => ({ '@type': 'Offer',
          itemOffered: { '@type': 'Service', name: t(u.nombre, lang), description: t(u.descripcion, lang) } })) } },
  ];
  if (d.apps && d.apps.cliente) g.push(app(d.apps.cliente, benef('clientas'), B + d.apps.cliente.url));
  if (d.apps && d.apps.pro) g.push(app(d.apps.pro, benef('profesionales'), B + d.apps.pro.url));
  if ((d.etapas || []).length) g.push({ '@type': 'ItemList', '@id': B + '/#ciudades',
    itemListElement: d.etapas.map((e, i) => ({ '@type': 'ListItem', position: i + 1,
      name: `${t(e.nombre, lang)}: ${e.ciudades.map((c) => c.nombre).join(', ')}` })) });
  if ((d.faq || []).length) g.push({ '@type': 'FAQPage', '@id': B + '/#faq',
    mainEntity: d.faq.filter((f) => t(f.pregunta, lang)).map((f) => ({ '@type': 'Question', name: t(f.pregunta, lang),
      acceptedAnswer: { '@type': 'Answer', text: t(f.respuesta, lang) } })) });
  return { '@context': 'https://schema.org', '@graph': g };
}

/* ── robots.txt ───────────────────────────────────────────────────────── */
function robots(d) {
  const L = ['# Babyloon · robots.txt · publicado desde el panel de administración',
    '# Las páginas privadas NO se bloquean aquí a propósito: llevan <meta name="robots" content="noindex">',
    '# y el buscador tiene que poder leerla para sacarlas del índice.', ''];
  for (const g of d.bots || []) {
    if (!g.agentes || !g.agentes.length) continue;
    L.push(`# ${g.grupo}`);
    for (const a of g.agentes) L.push(`User-agent: ${a}`);
    L.push(g.permitir ? 'Allow: /' : 'Disallow: /', '');
  }
  L.push(`Sitemap: ${d.base}/sitemap.xml`);
  if (!d.boutique || d.boutique.activa !== false) L.push(`Sitemap: ${d.base}/sitemap-boutique.xml`);
  L.push('');
  return L.join('\n');
}

/* ── sitemap.xml ──────────────────────────────────────────────────────── */
async function sitemap(seo, env) {
  const d = seo.datos;
  // 28-dic-2026 · Una página sin texto traducido solo va en español.
  const trad = new Map();
  for (const p of d.paginas.filter((x) => x.indexar && x.en_sitemap)) trad.set(p.ruta, await estaTraducida(env, d, p));
  const hoy = String(seo.publicada_en || new Date().toISOString()).slice(0, 10);
  // 11-dic · Una entrada por página y por idioma, cada una con todas sus versiones.
  const filas = d.paginas.filter((p) => p.indexar && p.en_sitemap).flatMap((p) => {
    const ids = idiomasDe(d, p, trad.get(p.ruta) !== false);
    const alt = ids.length < 2 ? '' : ids.map((l) => `<xhtml:link rel="alternate" hreflang="${l}" href="${xml(urlIdioma(d, p, l))}"/>`).join('')
      + `<xhtml:link rel="alternate" hreflang="x-default" href="${xml(urlIdioma(d, p, 'es'))}"/>`;
    const pri = Math.max(0, Math.min(1, Number(p.prioridad) || 0.5));
    return ids.map((l) => `<url><loc>${xml(urlIdioma(d, p, l))}</loc><lastmod>${hoy}</lastmod><changefreq>${xml(p.frecuencia || 'monthly')}</changefreq><priority>${pri.toFixed(pri * 100 % 10 ? 2 : 1)}</priority>${alt}</url>`);
  });
  return '<?xml version="1.0" encoding="UTF-8"?>\n'
    + '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml">\n'
    + filas.join('\n') + '\n</urlset>\n';
}

/* ── llms.txt (para buscadores y asistentes de IA) ────────────────────── */
function llms(d) {
  const es = (m) => t(m, 'es');
  const etapas = (d.etapas || []).map((e, i, a) => `- ${es(e.nombre)}: ${e.ciudades.map((c) => c.nombre).join(', ')}${i === a.length - 1 ? ' y más ciudades.' : '.'}`).join('\n');
  const enlaces = d.paginas.filter((p) => p.indexar && p.en_sitemap && !p.ruta.startsWith('/ciudad-'))
    .slice(0, 20).map((p) => `- ${es(p.titulo).split(/[·|]/)[0].trim() || p.ruta}: ${p.portada ? d.base + '/' : d.base + p.ruta}`).join('\n');
  return `# ${d.marca.nombre}

> ${es(d.llms.resumen)} Lema: «${es(d.marca.lema).replace(/\.$/, '')}».

## Qué es
- Naturaleza: plataforma digital de doble cara (marketplace) con app para clientas (${d.apps.cliente ? d.apps.cliente.nombre : 'Babyloon'}), app para profesionales (${d.apps.pro ? d.apps.pro.nombre : 'Babyloon Pro'}) y web (${d.base}) en ${d.idiomas.length} idiomas.
- Fundador: ${d.marca.fundador} (${es(d.marca.cargo_fundador)}).

## Unidades de negocio
${(d.unidades || []).map((u) => `- **${es(u.nombre)}.** ${es(u.descripcion)}`).join('\n')}

## Funciones y beneficios para clientas
${(d.beneficios.clientas || []).map((b) => `- ${es(b)}`).join('\n')}

## Funciones y beneficios para profesionales
${(d.beneficios.profesionales || []).map((b) => `- ${es(b)}`).join('\n')}

## Lanzamiento por etapas
- Profesionales: ${es(d.llms.registro_profesionales)}
- Reservas, por ciudades:
${etapas}

## Escalabilidad
${(d.llms.escalabilidad || []).map((x) => `- ${es(x)}`).join('\n')}

## Preguntas frecuentes
${(d.faq || []).map((f) => `- **${es(f.pregunta)}** ${es(f.respuesta)}`).join('\n')}

## Enlaces
${enlaces}
`;
}
