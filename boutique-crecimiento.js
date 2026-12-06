/* ══════════════════════════════════════════════════════════════════
   boutique-crecimiento.js · 6-dic-2026 · Andrés Arias, fundador y CEO
   Lo que hace vender más en la Boutique, en un fichero aparte para no
   tocar el corazón de boutique.html:
     · Edición limitada (lanzamientos_boutique) con cuenta atrás.
     · Kits con descuento (kits_boutique). Al añadir un kit, cada pieza
       entra en el carrito marcada con su kit; el descuento lo decide el
       servidor al cobrar (cobro_de_carrito), solo si están TODAS las
       piezas y nunca sumado a otro descuento: gana el mayor.
     · Opiniones con fotos en la ficha (get_product_reviews /
       opinar_producto). Solo opina quien ha recibido el producto.
   Usa lo que ya define boutique.html: sb, state, cart, saveCart,
   renderCart, openProduct, cache, fmtPrice, esc, BBL.
   ═════════════════════════════════════════════════════════════════ */
(function () {
  'use strict';
  if (typeof sb === 'undefined' || !window.BBL) return;

  const T = (k, v) => { let s = BBL.t(k); if (!s || s === k) s = k;
    if (v) Object.keys(v).forEach(n => { s = s.split('{' + n + '}').join(v[n]); }); return s; };
  const E = s => String(s == null ? '' : s).replace(/[<>&"']/g, c => ({ '<': '&lt;', '>': '&gt;', '&': '&amp;', '"': '&quot;', "'": '&#39;' }[c]));
  const U = s => { try { const x = new URL(String(s || ''), location.href); return /^https?:$/.test(x.protocol) ? x.href : ''; } catch (_) { return ''; } };
  const pais = () => (typeof state !== 'undefined' && state.country) || 'ES';
  const lang = () => BBL.lang || 'es';
  const precio = (n, cur) => (typeof fmtPrice === 'function') ? fmtPrice(n, cur || 'EUR') : (Number(n).toFixed(2) + ' €');
  const SEL = 'id,name,name_en,name_de,name_fr,name_pt,brand,category,price,original_price,currency,image_url,images,in_stock,is_featured,is_luxury,description_es,description_en,description_de,description_fr,description_pt,description_sv,description_ja,description_ar,description_zh,description_ko,description_ru';

  async function abrirProducto(id) {
    try {
      let p = (typeof cache !== 'undefined') && cache[id];
      if (!p) { const { data } = await sb.from('boutique_products').select(SEL).eq('id', id).eq('is_active', true).maybeSingle();
        p = data; if (p && typeof cache !== 'undefined') cache[p.id] = p; }
      if (p) window.openProduct(p);
    } catch (_) {}
  }

  /* ── estilos ── */
  const css = document.createElement('style');
  css.textContent = `
  .bc-drop{margin:0 auto 34px;border:1px solid var(--line);background:linear-gradient(120deg,rgba(200,169,106,.10),rgba(36,24,32,.6));
    border-radius:4px;padding:18px 20px;display:flex;gap:18px;align-items:center;overflow-x:auto}
  .bc-drop .eyebrow{white-space:nowrap}
  .bc-drop-it{display:flex;gap:12px;align-items:center;min-width:260px;cursor:pointer;background:rgba(13,11,15,.4);
    border:1px solid var(--line-soft);border-radius:3px;padding:8px 12px 8px 8px}
  .bc-drop-it img{width:54px;height:54px;object-fit:cover;border-radius:2px}
  .bc-drop-it b{display:block;font-weight:400;color:var(--cream);font-size:13px;max-width:190px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
  .bc-drop-it small{color:var(--gold);font-size:11px;letter-spacing:.06em;font-variant-numeric:tabular-nums}
  .bc-kits{margin:0 auto 46px}
  .bc-kits h3{font-family:var(--serif);font-weight:300;font-size:30px;color:var(--cream);margin:0 0 4px}
  .bc-kits p.sub{color:var(--mauve);font-size:14px;margin:0 0 18px}
  .bc-kit-grid{display:grid;grid-template-columns:repeat(auto-fill,minmax(280px,1fr));gap:18px}
  .bc-kit{border:1px solid var(--line);border-radius:4px;background:var(--plum-2);padding:16px;display:flex;flex-direction:column;gap:12px}
  .bc-kit-fotos{display:flex;gap:6px}
  .bc-kit-fotos img{flex:1;min-width:0;aspect-ratio:1;object-fit:cover;border-radius:2px;cursor:pointer;background:var(--ink-2)}
  .bc-kit h4{font-family:var(--serif);font-weight:400;font-size:22px;color:var(--cream);margin:0}
  .bc-kit .d{color:var(--smoke);font-size:13px;line-height:1.5;margin:0}
  .bc-kit ul{margin:0;padding:0 0 0 16px;color:var(--mauve);font-size:12.5px;line-height:1.6}
  .bc-kit .pr{display:flex;gap:10px;align-items:baseline;flex-wrap:wrap}
  .bc-kit .pr s{color:var(--mauve);font-size:13px}
  .bc-kit .pr b{color:var(--gold);font-size:20px;font-weight:500}
  .bc-kit .pr em{font-style:normal;font-size:11px;letter-spacing:.08em;color:var(--ink);background:var(--gold);padding:3px 8px;border-radius:2px}
  .bc-kit .btn{margin-top:auto;width:100%}
  .bc-kitnote{font-size:12px;color:var(--gold);margin:0 0 12px;line-height:1.45}
  .pm-rev{margin-top:26px;padding-top:18px;border-top:1px solid var(--line)}
  .pm-rev h3{font-size:10px;letter-spacing:.2em;text-transform:uppercase;color:var(--gold);margin:0 0 10px;font-weight:500}
  .pm-rev .media{font-family:var(--serif);font-size:26px;color:var(--cream)}
  .pm-rev .est{color:var(--gold);letter-spacing:2px}
  .rv{padding:12px 0;border-bottom:1px solid var(--line-soft)}
  .rv-top{display:flex;justify-content:space-between;gap:10px;font-size:12px;color:var(--mauve)}
  .rv-top b{color:var(--cream);font-weight:500}
  .rv p{margin:6px 0 0;color:var(--smoke);font-size:13.5px;line-height:1.5}
  .rv-ver{font-size:10.5px;color:var(--gold);letter-spacing:.06em}
  .rv-fotos{display:flex;gap:6px;margin-top:8px;flex-wrap:wrap}
  .rv-fotos a img{width:64px;height:64px;object-fit:cover;border-radius:2px}
  .rv-form{margin-top:14px;display:grid;gap:10px}
  .rv-stars button{background:none;border:0;font-size:24px;color:var(--mauve-dim);cursor:pointer;padding:0 2px}
  .rv-stars button.on{color:var(--gold)}
  .rv-form textarea{width:100%;min-height:80px;background:var(--ink-2);color:var(--cream);border:1px solid var(--line);border-radius:3px;padding:10px;font:inherit;font-size:13.5px;box-sizing:border-box}
  .rv-form label{font-size:12.5px;color:var(--smoke);display:flex;gap:8px;align-items:center}
  .rv-form .msg{font-size:12.5px;color:var(--gold)}
  .rv-only{font-size:12px;color:var(--mauve);margin-top:10px}`;
  document.head.appendChild(css);

  /* ── 1 · edición limitada ── */
  let drops = [], reloj = null;
  const dropBox = document.createElement('div');
  dropBox.className = 'wrap'; dropBox.hidden = true;
  const anclaCovers = document.querySelector('.cat-covers-wrap');
  if (anclaCovers) anclaCovers.parentNode.insertBefore(dropBox, anclaCovers);

  function falta(hasta) {
    let s = Math.max(0, Math.floor((new Date(hasta) - Date.now()) / 1000));
    const d = Math.floor(s / 86400); s %= 86400;
    const h = String(Math.floor(s / 3600)).padStart(2, '0'); s %= 3600;
    const m = String(Math.floor(s / 60)).padStart(2, '0'), ss = String(s % 60).padStart(2, '0');
    return (d ? d + 'd ' : '') + h + ':' + m + ':' + ss;
  }
  function pintaDrops() {
    clearInterval(reloj);
    const vivos = drops.filter(d => new Date(d.hasta) > Date.now());
    if (!vivos.length) { dropBox.hidden = true; dropBox.innerHTML = ''; return; }
    dropBox.hidden = false;
    dropBox.innerHTML = `<div class="bc-drop"><span class="eyebrow">${E(T('bc_drop_eyebrow'))}</span>` +
      vivos.map(d => `<div class="bc-drop-it" data-p="${E(d.id)}" role="button" tabindex="0">
        <img src="${E(U(d.foto))}" alt="" loading="lazy">
        <div><b>${E(d.nombre)}</b><small>${E(T('bc_drop_ends'))} <span data-hasta="${E(d.hasta)}">${falta(d.hasta)}</span></small></div></div>`).join('') + '</div>';
    reloj = setInterval(() => {
      let fin = false;
      dropBox.querySelectorAll('[data-hasta]').forEach(el => { el.textContent = falta(el.dataset.hasta); if (new Date(el.dataset.hasta) <= Date.now()) fin = true; });
      if (fin) pintaDrops();
    }, 1000);
  }
  dropBox.addEventListener('click', e => { const it = e.target.closest('[data-p]'); if (it) abrirProducto(it.dataset.p); });
  dropBox.addEventListener('keydown', e => { if (e.key === 'Enter') { const it = e.target.closest('[data-p]'); if (it) abrirProducto(it.dataset.p); } });
  async function cargaDrops() {
    try { const { data } = await sb.rpc('lanzamientos_boutique', { p_lang: lang(), p_pais: pais() }); drops = data || []; } catch (_) { drops = []; }
    pintaDrops();
  }

  /* ── 2 · kits ── */
  let kits = [];
  const kitBox = document.createElement('section');
  kitBox.className = 'wrap'; kitBox.hidden = true;
  const anclaToolbar = document.querySelector('.toolbar');
  if (anclaToolbar) anclaToolbar.parentNode.insertBefore(kitBox, anclaToolbar);

  function pintaKits() {
    if (!kits.length) { kitBox.hidden = true; kitBox.innerHTML = ''; return; }
    kitBox.hidden = false;
    kitBox.innerHTML = `<div class="bc-kits"><h3>${E(T('bc_kits_title'))}</h3><p class="sub">${E(T('bc_kits_sub'))}</p><div class="bc-kit-grid">` +
      kits.map(k => {
        const ahorro = Math.max(0, Number(k.precio_suelto) - Number(k.precio_kit));
        return `<article class="bc-kit">
          <div class="bc-kit-fotos">${(k.productos || []).slice(0, 4).map(p => `<img src="${E(U(p.foto))}" alt="${E(p.nombre)}" data-p="${E(p.id)}" loading="lazy">`).join('')}</div>
          <h4>${E(k.nombre)}</h4>
          ${k.descripcion ? `<p class="d">${E(k.descripcion)}</p>` : ''}
          <ul>${(k.productos || []).map(p => `<li>${p.cantidad > 1 ? p.cantidad + ' × ' : ''}${E(p.nombre)}</li>`).join('')}</ul>
          <div class="pr"><s>${precio(k.precio_suelto, 'EUR')}</s><b>${precio(k.precio_kit, 'EUR')}</b>
            <em>−${Number(k.descuento_pct).toString().replace(/\.0+$/, '')} %</em></div>
          <div class="pr" style="font-size:12px;color:var(--mauve)">${E(T('bc_kit_save', { n: precio(ahorro, 'EUR') }))}</div>
          <button class="btn btn-gold" type="button" data-kit="${E(k.slug)}">${E(T('bc_kit_add'))}</button>
        </article>`;
      }).join('') + '</div></div>';
  }
  kitBox.addEventListener('click', e => {
    const img = e.target.closest('img[data-p]'); if (img) { abrirProducto(img.dataset.p); return; }
    const b = e.target.closest('[data-kit]'); if (!b) return;
    const k = kits.find(x => x.slug === b.dataset.kit); if (!k) return;
    (k.productos || []).forEach(p => {
      const ya = cart.find(i => i.id === p.id);
      if (ya) { ya.qty = Math.max(ya.qty, p.cantidad || 1); ya.kit = k.slug; }
      else cart.push({ id: p.id, name: p.nombre, price: p.precio, currency: 'EUR', image_url: p.foto, qty: p.cantidad || 1, kit: k.slug });
    });
    try { if (window.BBLPresencia) BBLPresencia.evento('anadir_kit', { kit: k.slug, piezas: (k.productos || []).length }); } catch (_) {}
    saveCart(); window.renderCart();
    if (typeof openCart === 'function') openCart();
  });
  async function cargaKits() {
    try { const { data } = await sb.rpc('kits_boutique', { p_lang: lang(), p_pais: pais() }); kits = data || []; } catch (_) { kits = []; }
    pintaKits();
  }

  /* ── 3 · nota del kit en el carrito ── */
  const renderOrig = window.renderCart;
  if (typeof renderOrig === 'function') {
    window.renderCart = function () {
      renderOrig.apply(this, arguments);
      const foot = document.getElementById('cartFoot'); if (!foot) return;
      let n = document.getElementById('bcKitNote');
      const hay = (cart || []).some(i => i.kit);
      if (hay && !n) { n = document.createElement('p'); n.id = 'bcKitNote'; n.className = 'bc-kitnote'; foot.insertBefore(n, foot.firstChild); }
      if (n) { n.hidden = !hay; n.textContent = T('bc_kit_note'); }
    };
  }

  /* ── 4 · opiniones con fotos en la ficha ── */
  const seg = document.getElementById('pmSeg');
  const rev = document.createElement('section');
  rev.className = 'pm-rev'; rev.id = 'pmRev';
  if (seg) seg.parentNode.insertBefore(rev, seg.nextSibling);
  let revPid = null, revN = 0;

  function estrellas(n) { n = Math.round(Number(n) || 0); return '★★★★★'.slice(0, n) + '☆☆☆☆☆'.slice(0, 5 - n); }

  async function cargaOpiniones(pid) {
    revPid = pid; const yo = ++revN;
    rev.innerHTML = '';
    let d = null;
    try { const r = await sb.rpc('get_product_reviews', { p_product_id: pid }); d = r.data; } catch (_) {}
    if (yo !== revN || !d) return;
    const lista = d.reviews || [];
    let h = `<h3>${E(T('bc_rev_title'))}</h3>`;
    if (d.count > 0) h += `<div><span class="media">${Number(d.avg).toFixed(1)}</span> <span class="est">${estrellas(d.avg)}</span> <span style="color:var(--mauve);font-size:12px">(${d.count})</span></div>`;
    else h += `<p style="color:var(--mauve);font-size:13px;margin:0">${E(T('bc_rev_none'))}</p>`;
    h += lista.map(r => `<div class="rv"><div class="rv-top"><span><b>${E(r.name || '')}</b> · <span class="est">${estrellas(r.rating)}</span></span><span>${E(r.date || '')}</span></div>
      ${r.compra_verificada ? `<div class="rv-ver">✓ ${E(T('bc_rev_verified'))}</div>` : ''}
      ${r.comment ? `<p>${E(r.comment)}</p>` : ''}
      ${(r.fotos || []).length ? `<div class="rv-fotos">${r.fotos.map(f => `<a href="${E(U(f))}" target="_blank" rel="noopener"><img src="${E(U(f))}" alt="" loading="lazy"></a>`).join('')}</div>` : ''}</div>`).join('');
    if (d.puedo_opinar) h += formulario();
    else {
      let ses = null; try { ses = (await sb.auth.getSession()).data.session; } catch (_) {}
      if (ses && yo === revN) h += `<p class="rv-only">${E(T('bc_rev_only'))}</p>`;
    }
    if (yo !== revN) return;
    rev.innerHTML = h;
  }

  function formulario() {
    return `<form class="rv-form" id="rvForm"><h3 style="margin-top:14px">${E(T('bc_rev_write'))}</h3>
      <div class="rv-stars">${[1, 2, 3, 4, 5].map(i => `<button type="button" data-n="${i}" class="${i <= 5 ? 'on' : ''}" aria-label="${i}">★</button>`).join('')}</div>
      <textarea maxlength="1000" placeholder="${E(T('bc_rev_ph'))}"></textarea>
      <label><input type="file" accept="image/jpeg,image/png,image/webp" multiple> ${E(T('bc_rev_photos'))}</label>
      <label><input type="checkbox" name="completo"> ${E(T('bc_rev_sign'))}</label>
      <button class="btn btn-gold" type="submit">${E(T('bc_rev_send'))}</button><div class="msg"></div></form>`;
  }

  /* Las fotos se reducen en el navegador (lado largo 1600 px, JPEG):
     pesan menos, suben antes y no superan los 5 MB del bucket. */
  function reducir(file) {
    return new Promise(res => {
      const img = new Image(), url = URL.createObjectURL(file);
      img.onload = () => {
        const k = Math.min(1, 1600 / Math.max(img.width, img.height));
        const c = document.createElement('canvas'); c.width = Math.round(img.width * k); c.height = Math.round(img.height * k);
        c.getContext('2d').drawImage(img, 0, 0, c.width, c.height); URL.revokeObjectURL(url);
        c.toBlob(b => res(b || file), 'image/jpeg', 0.85);
      };
      img.onerror = () => { URL.revokeObjectURL(url); res(file); };
      img.src = url;
    });
  }

  rev.addEventListener('click', e => {
    const s = e.target.closest('.rv-stars button'); if (!s) return;
    const n = +s.dataset.n; s.parentNode.querySelectorAll('button').forEach(b => b.classList.toggle('on', +b.dataset.n <= n));
    s.parentNode.dataset.n = n;
  });
  rev.addEventListener('submit', async e => {
    const f = e.target.closest('#rvForm'); if (!f) return; e.preventDefault();
    const btn = f.querySelector('button[type=submit]'), msg = f.querySelector('.msg');
    btn.disabled = true; msg.textContent = '…';
    try {
      const { data: { session } } = await sb.auth.getSession(); if (!session) throw new Error('sin_sesion');
      const uid = session.user.id, archivos = Array.from(f.querySelector('input[type=file]').files || []).slice(0, 4), fotos = [];
      for (let i = 0; i < archivos.length; i++) {
        const blob = await reducir(archivos[i]);
        const ruta = `${uid}/${revPid}-${Date.now()}-${i}.jpg`;
        const up = await sb.storage.from('opiniones').upload(ruta, blob, { contentType: 'image/jpeg', upsert: false });
        if (up.error) throw up.error;
        fotos.push(sb.storage.from('opiniones').getPublicUrl(ruta).data.publicUrl);
      }
      const nota = +(f.querySelector('.rv-stars').dataset.n || 5);
      const { data, error } = await sb.rpc('opinar_producto', { p_producto: revPid, p_rating: nota,
        p_comentario: f.querySelector('textarea').value || null, p_fotos: fotos,
        p_como_firma: f.querySelector('input[name=completo]').checked ? 'completo' : 'de_pila' });
      if (error || !data || data.ok !== true) throw (error || new Error(data && data.error));
      msg.textContent = T('bc_rev_ok');
      setTimeout(() => cargaOpiniones(revPid), 900);
    } catch (err) { console.error(err); msg.textContent = T('bc_rev_err'); btn.disabled = false; }
  });

  const openOrig = window.openProduct;
  if (typeof openOrig === 'function') {
    window.openProduct = function (p) { openOrig.apply(this, arguments); if (p && p.id) cargaOpiniones(p.id); };
  }

  /* ── arranque y cambios de idioma / país ── */
  function todo() { cargaDrops(); cargaKits(); }
  document.addEventListener('bbl:lang', () => { todo(); if (revPid && document.getElementById('prodModal').classList.contains('open')) cargaOpiniones(revPid); });
  const selPais = document.getElementById('countrySel');
  if (selPais) selPais.addEventListener('change', () => setTimeout(todo, 50));
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', () => setTimeout(todo, 300)); else setTimeout(todo, 300);
})();
