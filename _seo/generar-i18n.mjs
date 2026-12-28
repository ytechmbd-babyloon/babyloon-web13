// ═══════════════════════════════════════════════════════════════════════
// generar-i18n.mjs · 28-dic-2026 · Los diccionarios de la web, para el servidor
//
// POR QUÉ EXISTE
//   Google veía babyloon.app/como-funciona?lang=de con el título en alemán y
//   TODO el texto en español: la traducción la hacía el navegador después.
//   Para Google eran 16 copias de la misma página → «Descubierta: actualmente
//   sin indexar» (1.102 páginas el 28-dic).
//
//   Esto saca de cada i18n*.js lo que aporta, tal cual, a un JSON por archivo
//   (_i18n/<archivo>.json). El programa de Cloudflare (_seo/worker.js) lee los
//   diccionarios QUE CARGA CADA PÁGINA, en su orden, y sirve la página ya
//   traducida. Mismo resultado que el navegador, pero en el HTML.
//
// USO (lo lanza el script de publicación antes de `wrangler deploy`):
//   node babyloon-web13/_seo/generar-i18n.mjs babyloon-web13
// ═══════════════════════════════════════════════════════════════════════
import fs from 'node:fs';
import vm from 'node:vm';
import path from 'node:path';

const dir = path.resolve(process.argv[2] || '.');
const salida = path.join(dir, '_i18n');
const archivos = fs.readdirSync(dir).filter((f) => /^i18n[\w-]*\.js$/.test(f)).sort();

function entorno(bbl) {
  const doc = {
    readyState: 'loading', documentElement: {}, addEventListener() {}, removeEventListener() {},
    querySelector() { return null; }, querySelectorAll() { return []; },
    createElement() { return { style: {}, setAttribute() {}, appendChild() {} }; },
    head: { appendChild() {} }, body: { appendChild() {} }, dispatchEvent() {},
  };
  const w = {
    document: doc, console, CustomEvent: function () {}, setTimeout() {}, clearTimeout() {},
    localStorage: { getItem() { return null; }, setItem() {}, removeItem() {} },
    navigator: { language: 'es', languages: ['es'] }, addEventListener() {}, dispatchEvent() {},
    location: { search: '', pathname: '/', hostname: 'babyloon.app', href: 'https://babyloon.app/' },
    fetch() { return Promise.reject(new Error('sin red')); },
  };
  w.window = w; w.self = w; w.globalThis = w;
  if (bbl) w.BBL = bbl;
  return vm.createContext(w);
}

fs.mkdirSync(salida, { recursive: true });
let total = 0;
for (const f of archivos) {
  const src = fs.readFileSync(path.join(dir, f), 'utf8');
  let dic = {};
  try {
    if (f === 'i18n.js') {
      const ctx = entorno(null);
      vm.runInContext(src.replace('const BBL={', 'window.__DICT=DICT;const BBL={'), ctx, { filename: f, timeout: 5000 });
      dic = ctx.__DICT || {};
    } else {
      const bbl = {
        lang: 'es', langs: [], names: {},
        extend(m) { for (const l in m) dic[l] = Object.assign(dic[l] || {}, m[l]); },
        t(k) { return k; }, applyDOM() {}, htmlSeguro(s) { return s; },
      };
      vm.runInContext(src, entorno(bbl), { filename: f, timeout: 5000 });
    }
  } catch (e) {
    console.error(`AVISO ${f}: ${e.message}`);
  }
  // Solo textos: nada de funciones ni objetos.
  const limpio = {};
  for (const l of Object.keys(dic)) {
    if (!/^[a-z]{2}$/.test(l)) continue;
    limpio[l] = {};
    for (const [k, v] of Object.entries(dic[l] || {})) if (typeof v === 'string') limpio[l][k] = v;
  }
  if (Object.keys(limpio).length === 0) continue;
  fs.writeFileSync(path.join(salida, f.replace(/\.js$/, '.json')), JSON.stringify(limpio));
  total++;
}
// Qué parte del texto de cada página está traducida (misma cuenta que worker.js).
// El sitemap la lee de aquí: un solo archivo, sin abrir 70 páginas en cada visita de Google.
function cobertura(html) {
  const plano = (x) => x.replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim().length;
  let b = (html.match(/<body[^>]*>([\s\S]*)<\/body>/) || [null, html])[1];
  b = b.replace(/<(script|style|noscript|svg)\b[^>]*>[\s\S]*?<\/\1>/g, '').replace(/<(header|footer|nav)\b[^>]*>[\s\S]*?<\/\1>/g, '');
  const total = plano(b);
  let tr = 0;
  // 28-dic · también las frases con hueco (data-i18n-v), el nombre de la ciudad y el país:
  // el servidor ya las traduce (ciudades), así que cuentan como traducidas.
  for (const m of b.matchAll(/<(\w+)[^>]*\s(?:data-i18n(?:-html|-v)?="[^"]*"|data-cd-nombre|id="cdPais")[^>]*>([\s\S]*?)<\/\1>/g)) tr += plano(m[2]);
  return total ? Math.round((tr / total) * 1000) / 1000 : 0;
}
const cob = {};
for (const f of fs.readdirSync(dir).filter((x) => x.endsWith('.html'))) {
  cob['/' + f] = cobertura(fs.readFileSync(path.join(dir, f), 'utf8'));
}
fs.writeFileSync(path.join(salida, 'cobertura.json'), JSON.stringify(cob));
console.log(`Diccionarios para el servidor: ${total} archivos en ${path.relative(process.cwd(), salida) || salida} · cobertura de ${Object.keys(cob).length} páginas`);
