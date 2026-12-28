/* ═══════════════════════════════════════════════════════════════
   empresas-alta.js · Babyloon · 28-dic-2026
   «Darme de alta» en la web: los mismos 3 pasos que la app
   (quién organiza · qué necesitas · tus datos) y un solo envío:
   el alta y el primer encargo a la vez (empresa_pedir_equipo).
   · Sin sesión: al enviar se abre el acceso (BBLAuth) y, al entrar,
     se envía solo. Lo escrito no se pierde.
   · Con cuenta de empresa ya creada: se salta «tus datos».
   · Todo lo valida el servidor; aquí solo se ayuda a rellenar.
   · Textos: i18n-empresas-alta.js (16 idiomas).
   ═══════════════════════════════════════════════════════════════ */
(function () {
  'use strict';
  var caja = document.getElementById('emAlta');
  if (!caja) return;

  function T(k, d) { try { var v = window.BBL && BBL.t(k); return (v && v !== k) ? v : (d || k); } catch (_) { return d || k; } }
  function esc(s) { return (s == null ? '' : String(s)).replace(/[<>&"']/g, function (c) { return ({ '<': '&lt;', '>': '&gt;', '&': '&amp;', '"': '&quot;', "'": '&#39;' })[c]; }); }
  function sb() { return window.__sbClient || null; }
  function lang() { try { var l = window.BBL && BBL.lang; return (typeof l === 'string' && l) || document.documentElement.lang || 'es'; } catch (_) { return 'es'; } }

  var QUIENES = ['empresa', 'productora', 'wedding_planner', 'creador'];
  var EVENTOS = ['boda', 'rodaje', 'sesion_fotos', 'contenido', 'evento_empresa', 'fiesta', 'otro'];
  var SERV = ['maquillaje', 'peinado', 'unas', 'barberia', 'estetica', 'masajes'];
  var REDES = ['instagram', 'tiktok', 'youtube', 'facebook', 'pinterest', 'linkedin'];
  var PAISES = ['ES', 'PT', 'FR', 'IT', 'DE', 'GB', 'IE', 'NL', 'BE', 'CH', 'AT', 'SE', 'PL', 'HU', 'GR', 'US', 'CA', 'MX', 'CO', 'AR', 'BR', 'AE'];
  var POR_DEFECTO = { wedding_planner: 'boda', productora: 'rodaje', creador: 'contenido', empresa: 'evento_empresa' };

  var st = {
    paso: 0, conCuenta: false, enviando: false,
    quien: 'empresa', evento: 'evento_empresa', cuando: '', ciudad: '', pais: 'ES', personas: 1,
    serv: {}, titulo: '', detalles: '', orientativo: '', colab: false, pct: 50,
    nombre: '', nif: '', contacto: '', email: '', tel: '', web: '', red: 'instagram', usuario: '', hecho: false
  };

  var CSS = [
    '.ea{max-width:720px;margin:0 auto;text-align:left}',
    '.ea-barra{display:flex;gap:6px;margin:18px 0 6px}.ea-barra i{flex:1;height:3px;border-radius:2px;background:rgba(122,96,112,.35)}.ea-barra i.on{background:#C8A96A}',
    '.ea-paso{font-size:11px;letter-spacing:.3em;text-transform:uppercase;color:#7A6070;margin-bottom:14px}',
    '.ea h3{font-family:"Cormorant Garamond",serif;font-weight:400;font-size:26px;color:#F9F5EE;margin:6px 0 6px}',
    '.ea .nota{color:#9b8a93;font-size:13px;line-height:1.55;margin:0 0 14px}',
    '.ea-quien{display:grid;grid-template-columns:repeat(auto-fit,minmax(220px,1fr));gap:10px}',
    '.ea-op{border:1px solid rgba(200,169,106,.25);border-radius:12px;padding:14px 16px;background:#1B1219;cursor:pointer;color:#E8E0D5;text-align:left;font:inherit}',
    '.ea-op b{display:block;color:#F9F5EE;font-weight:500;margin-bottom:3px}.ea-op span{font-size:12.5px;color:#9b8a93;line-height:1.45}',
    '.ea-op.on{border-color:#C8A96A;background:rgba(200,169,106,.12)}',
    '.ea-chips{display:flex;flex-wrap:wrap;gap:8px;margin:6px 0 14px}',
    '.ea-chip{border:1px solid rgba(200,169,106,.35);border-radius:20px;padding:7px 13px;background:transparent;color:#E8E0D5;font:inherit;font-size:13px;cursor:pointer}',
    '.ea-chip.on{background:#C8A96A;color:#0D0B0F;border-color:#C8A96A}',
    '.ea label{display:block;font-size:10.5px;letter-spacing:.22em;text-transform:uppercase;color:#C8A96A;margin:12px 0 6px}',
    '.ea input,.ea select,.ea textarea{width:100%;box-sizing:border-box;background:#160D13;border:1px solid rgba(255,255,255,.08);border-radius:10px;padding:12px 14px;color:#F9F5EE;font:inherit;font-size:14px}',
    '.ea textarea{min-height:90px;resize:vertical}',
    '.ea-dos{display:grid;grid-template-columns:1fr 1fr;gap:12px}@media(max-width:560px){.ea-dos{grid-template-columns:1fr}}',
    '.ea-cant{display:flex;align-items:center;gap:10px;margin:6px 0;color:#E8E0D5;font-size:13.5px}.ea-cant span{flex:1}',
    '.ea-cant button{width:32px;height:32px;border-radius:50%;border:1px solid rgba(200,169,106,.4);background:none;color:#C8A96A;font-size:16px;cursor:pointer}',
    '.ea-acc{display:flex;gap:10px;margin-top:22px;flex-wrap:wrap}.ea-acc .btn{flex:1;min-width:160px;text-align:center}',
    '.ea-err{color:#E8A84A;font-size:13px;margin-top:12px;min-height:18px}',
    '.ea-fin{text-align:center}.ea-fin ol{text-align:left;max-width:520px;margin:18px auto;padding-left:22px;color:#E8E0D5;line-height:1.9}',
    '.ea-fin ol li:first-child{color:#C8A96A}'
  ].join('');

  function estilo() {
    if (document.getElementById('eaCss')) return;
    var s = document.createElement('style'); s.id = 'eaCss'; s.textContent = CSS; document.head.appendChild(s);
  }

  function nombrePais(c) {
    try { return new Intl.DisplayNames([lang()], { type: 'region' }).of(c) || c; } catch (_) { return c; }
  }

  function minFecha() {
    var d = new Date(Date.now() + 25 * 3600 * 1000);
    d.setMinutes(d.getMinutes() - d.getTimezoneOffset());
    return d.toISOString().slice(0, 16);
  }

  function total() { return st.conCuenta ? 1 : 3; }
  function actual() { return st.conCuenta ? 1 : st.paso + 1; }

  function pintar() {
    estilo();
    if (st.hecho) return pintarFin();
    var h = '<div class="ea">';
    if (total() > 1) {
      h += '<div class="ea-barra">';
      for (var i = 1; i <= total(); i++) h += '<i class="' + (i <= actual() ? 'on' : '') + '"></i>';
      h += '</div><div class="ea-paso">' + esc(T('ea_step_n', 'PASO {a} DE {b}').replace('{a}', actual()).replace('{b}', total())) + '</div>';
    }
    if (st.paso === 0) h += pasoQuien();
    else if (st.paso === 1) h += pasoQue();
    else h += pasoDatos();
    h += '<div class="ea-err" id="eaErr" role="alert"></div>';
    h += '<div class="ea-acc">';
    if (st.paso > (st.conCuenta ? 1 : 0)) h += '<button type="button" class="btn btn-ghost" data-ea="atras">' + esc(T('ea_atras', 'Atrás')) + '</button>';
    var ultimo = st.paso >= (st.conCuenta ? 1 : 2);
    h += '<button type="button" class="btn btn-gold" data-ea="seguir"' + (st.enviando ? ' disabled' : '') + '>' +
         esc(st.enviando ? T('ea_enviando', 'Enviando…') : ultimo ? T('ea_send', 'Enviar') : T('ea_next', 'Siguiente')) + '</button>';
    h += '</div></div>';
    caja.innerHTML = h;
  }

  function pasoQuien() {
    var h = '<h3>' + esc(T('ea_who_title', '¿Quién organiza?')) + '</h3><p class="nota">' + esc(T('ea_who_sub', 'Así adaptamos lo que te preguntamos.')) + '</p><div class="ea-quien">';
    QUIENES.forEach(function (q) {
      h += '<button type="button" class="ea-op' + (st.quien === q ? ' on' : '') + '" data-ea="quien" data-v="' + q + '"><b>' +
        esc(T('ea_q_' + q)) + '</b><span>' + esc(T('ea_q_' + q + '_d')) + '</span></button>';
    });
    return h + '</div>';
  }

  function pasoQue() {
    var h = '<h3>' + esc(T('ea_what_title', '¿Qué necesitas?')) + '</h3>';
    h += '<label>' + esc(T('ea_event', 'Tipo de trabajo')) + '</label><div class="ea-chips">';
    EVENTOS.forEach(function (e) {
      h += '<button type="button" class="ea-chip' + (st.evento === e ? ' on' : '') + '" data-ea="evento" data-v="' + e + '">' + esc(T('ea_ev_' + e)) + '</button>';
    });
    h += '</div><div class="ea-dos"><div><label for="eaCuando">' + esc(T('ea_when', 'Fecha y hora *')) + '</label>' +
      '<input id="eaCuando" type="datetime-local" min="' + minFecha() + '" value="' + esc(st.cuando) + '"></div>' +
      '<div><label for="eaPersonas">' + esc(T('ea_people', 'Personas a atender')) + '</label>' +
      '<input id="eaPersonas" type="number" min="1" max="500" value="' + esc(st.personas) + '"></div></div>';
    h += '<div class="ea-dos"><div><label for="eaCiudad">' + esc(T('ea_city', 'Ciudad o zona')) + ' *</label>' +
      '<input id="eaCiudad" maxlength="80" value="' + esc(st.ciudad) + '" autocomplete="address-level2"></div>' +
      '<div><label for="eaPais">' + esc(T('ea_country', 'País')) + '</label><select id="eaPais">';
    PAISES.forEach(function (c) { h += '<option value="' + c + '"' + (st.pais === c ? ' selected' : '') + '>' + esc(nombrePais(c)) + '</option>'; });
    h += '</select></div></div>';
    h += '<label>' + esc(T('ea_services_title', 'Servicios')) + ' *</label><p class="nota">' + esc(T('ea_services_sub', 'Elige los servicios y cuántas personas de cada uno.')) + '</p><div class="ea-chips">';
    SERV.forEach(function (s) {
      h += '<button type="button" class="ea-chip' + (st.serv[s] ? ' on' : '') + '" data-ea="serv" data-v="' + s + '">' + esc(T('ea_sv_' + s)) + '</button>';
    });
    h += '</div>';
    Object.keys(st.serv).forEach(function (s) {
      h += '<div class="ea-cant"><span>' + esc(T('ea_sv_' + s)) + '</span><button type="button" data-ea="menos" data-v="' + s + '" aria-label="-">−</button><b>' +
        esc(st.serv[s]) + '</b><button type="button" data-ea="mas" data-v="' + s + '" aria-label="+">+</button></div>';
    });
    h += '<label for="eaTitulo">' + esc(T('ea_title_opt', 'Nombre del encargo (opcional)')) + '</label><input id="eaTitulo" maxlength="120" value="' + esc(st.titulo) + '">';
    h += '<label for="eaDetalles">' + esc(T('ea_details', 'Detalles: horarios, estilo, lugar…')) + '</label><textarea id="eaDetalles" maxlength="1500">' + esc(st.detalles) + '</textarea>';
    h += '<label for="eaOrient">' + esc(T('ea_budgetHint', 'Presupuesto orientativo en € (opcional)')) + '</label><input id="eaOrient" inputmode="decimal" maxlength="10" value="' + esc(st.orientativo) + '">';
    if (st.quien === 'creador') {
      h += '<label><input type="checkbox" id="eaColab" style="width:auto;margin-right:8px"' + (st.colab ? ' checked' : '') + '>' + esc(T('ea_collab', 'Colaboración mixta')) + ' — ' + esc(T('ea_collabHelp', 'Una parte en dinero y el resto en publicaciones en tus redes.')) + '</label>';
      if (st.colab) {
        h += '<label for="eaPct">' + esc(T('ea_collabPct', 'Parte en dinero: {p} %').replace('{p}', st.pct)) + '</label><input id="eaPct" type="range" min="0" max="100" step="5" value="' + esc(st.pct) + '">';
        h += '<p class="nota">' + esc(T('ea_colab_nota', 'Las publicaciones concretas las acordamos contigo al preparar el presupuesto.')) + '</p>';
      }
    }
    h += '<p class="nota" style="margin-top:14px">' + esc(T('ea_jobNote', 'El equipo de Babyloon te preparará un presupuesto con precio mínimo y máximo. Cuando lo apruebes, profesionales verificados de la zona te harán su oferta.')) + '</p>';
    return h;
  }

  function pasoDatos() {
    var h = '<h3>' + esc(T('ea_data_title', 'Tus datos')) + '</h3><p class="nota">' + esc(T('ea_data_sub', 'Solo la primera vez. Revisamos tu alta y tu encargo a la vez.')) + '</p>';
    h += '<label for="eaNombre">' + esc(T('ea_name', 'Nombre comercial o artístico *')) + '</label><input id="eaNombre" maxlength="120" value="' + esc(st.nombre) + '" autocomplete="organization">';
    h += '<div class="ea-dos"><div><label for="eaNif">' + esc(T('ea_taxid', 'NIF / CIF (opcional)')) + '</label><input id="eaNif" maxlength="30" value="' + esc(st.nif) + '"></div>' +
      '<div><label for="eaContacto">' + esc(T('ea_contactName', 'Persona de contacto')) + '</label><input id="eaContacto" maxlength="120" value="' + esc(st.contacto) + '" autocomplete="name"></div></div>';
    h += '<div class="ea-dos"><div><label for="eaEmail">' + esc(T('ea_email', 'Email')) + '</label><input id="eaEmail" type="email" maxlength="160" value="' + esc(st.email) + '" autocomplete="email"></div>' +
      '<div><label for="eaTel">' + esc(T('ea_phone', 'Teléfono')) + '</label><input id="eaTel" type="tel" maxlength="24" value="' + esc(st.tel) + '" autocomplete="tel"></div></div>';
    h += '<label for="eaWeb">' + esc(T('ea_web', 'Web (opcional)')) + '</label><input id="eaWeb" maxlength="300" value="' + esc(st.web) + '" placeholder="https://" autocomplete="url">';
    h += '<label for="eaUsuario">' + esc(st.quien === 'creador' ? T('ea_social_req', 'Tu red principal *') : T('ea_social_opt', 'Tu red principal (opcional)')) + '</label>' +
      '<div class="ea-dos"><select id="eaRed">';
    REDES.forEach(function (r) { h += '<option value="' + r + '"' + (st.red === r ? ' selected' : '') + '>' + r + '</option>'; });
    h += '</select><input id="eaUsuario" maxlength="60" value="' + esc(st.usuario) + '" placeholder="' + esc(T('ea_social_user', 'Usuario (sin @)')) + '"></div>';
    h += '<p class="nota" style="margin-top:14px">' + esc(T('ea_reviewNote', 'El equipo de Babyloon revisa cada solicitud. Te avisaremos por correo y en la app.')) + '</p>';
    return h;
  }

  function pintarFin() {
    var pasos = (st.cuentaEnRevision ? ['ea_tl_review'] : []).concat(['ea_tl_quote', 'ea_tl_approve', 'ea_tl_offers', 'ea_tl_choose']);
    var h = '<div class="ea ea-fin"><h3>' + esc(T('ea_done_title', '¡Enviado!')) + '</h3><p class="nota">' + esc(T('ea_fin_s', 'Te avisaremos en cada paso.')) + '</p><ol>';
    pasos.forEach(function (k) { h += '<li>' + esc(T(k)) + '</li>'; });
    h += '</ol><p class="nota">' + esc(T('ea_fin_app', 'Las ofertas, con el perfil y el catálogo de cada profesional, las ves y eliges en la app.')) + '</p>';
    h += '<div class="ea-acc" style="justify-content:center"><a class="btn btn-gold" href="index.html#app" data-ea="app">' + esc(T('ea_descargar', 'Descargar la app')) + '</a></div></div>';
    caja.innerHTML = h;
  }

  function leer() {
    var v = function (id) { var e = document.getElementById(id); return e ? e.value : null; };
    if (st.paso === 1) {
      st.cuando = v('eaCuando') || ''; st.ciudad = (v('eaCiudad') || '').trim(); st.pais = v('eaPais') || 'ES';
      st.personas = Math.max(1, Math.min(500, parseInt(v('eaPersonas'), 10) || 1));
      st.titulo = (v('eaTitulo') || '').trim(); st.detalles = (v('eaDetalles') || '').trim(); st.orientativo = (v('eaOrient') || '').trim();
      var c = document.getElementById('eaColab'); if (c) st.colab = c.checked;
      var p = v('eaPct'); if (p !== null) st.pct = parseInt(p, 10) || 0;
    } else if (st.paso === 2) {
      st.nombre = (v('eaNombre') || '').trim(); st.nif = (v('eaNif') || '').trim(); st.contacto = (v('eaContacto') || '').trim();
      st.email = (v('eaEmail') || '').trim(); st.tel = (v('eaTel') || '').trim(); st.web = (v('eaWeb') || '').trim();
      st.red = v('eaRed') || 'instagram'; st.usuario = (v('eaUsuario') || '').trim().replace(/^@/, '');
    }
  }

  function error(k, d) { var e = document.getElementById('eaErr'); if (e) e.textContent = T(k, d); }

  function falta() {
    if (st.paso === 1) {
      var t = st.cuando ? new Date(st.cuando).getTime() : NaN;
      if (!isFinite(t) || t < Date.now() + 24 * 3600 * 1000) return ['ea_err_fecha_no_valida', 'La fecha tiene que ser al menos dentro de 24 horas.'];
      if (st.ciudad.length < 2) return ['ea_e_ciudad', 'Escribe la ciudad o zona del encargo.'];
      if (!Object.keys(st.serv).length) return ['ea_err_servicios_no_validos', 'Elige al menos un servicio.'];
    }
    if (st.paso === 2) {
      if (st.nombre.length < 2) return ['ea_err_nombre_no_valido', 'Escribe un nombre (mínimo 2 letras).'];
      if (st.quien === 'creador' && !st.usuario) return ['ea_err_falta_una_red', 'Añade tu red principal.'];
      if (st.usuario && !/^[A-Za-z0-9._\-]{1,60}$/.test(st.usuario)) return ['ea_err_red_no_valida', 'Revisa el usuario: solo letras, números, punto y guion bajo.'];
      if (st.email && !/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(st.email)) return ['ea_e_email', 'Revisa el email.'];
      if (st.web && !/^(https?:\/\/)?[^\s]+\.[^\s]+$/i.test(st.web)) return ['ea_e_web', 'Revisa la web.'];
    }
    return null;
  }

  async function sesion() { try { return window.BBLAuth ? await BBLAuth.sesion() : null; } catch (_) { return null; } }

  async function comprobarCuenta() {
    var c = sb(); if (!c) return;
    if (!(await sesion())) return;
    try {
      var r = await c.rpc('empresa_mi_cuenta');
      var cu = r && r.data && r.data.ok && r.data.cuenta;
      if (cu && cu.estado !== 'rechazada' && cu.estado !== 'suspendida') {
        st.conCuenta = true;
        st.quien = QUIENES.indexOf(cu.tipo) >= 0 ? cu.tipo : 'empresa';
        if (st.paso === 0) { st.paso = 1; st.evento = POR_DEFECTO[st.quien]; }
      }
    } catch (_) {}
  }

  async function enviar() {
    var c = sb();
    if (!c) { error('ea_error', 'No hay conexión con el servidor. Inténtalo de nuevo.'); return; }
    if (!(await sesion())) {
      if (!window.BBLAuth) { error('ea_err_sin_sesion', 'Inicia sesión para continuar.'); return; }
      BBLAuth.abrir({ modo: 'alta', rol: 'cliente', titulo: T('ea_login_t', 'Crea tu cuenta para enviar'), sub: T('ea_login_s', 'Con tu cuenta seguirás el encargo y verás las ofertas.'),
        alEntrar: async function () { await comprobarCuenta(); pintar(); if (!st.conCuenta || st.paso === 1) enviar(); } });
      return;
    }
    st.enviando = true; pintar();
    var ini = new Date(st.cuando);
    var serv = Object.keys(st.serv).map(function (s) { return { servicio: T('ea_sv_' + s), cantidad: st.serv[s] }; });
    var titulo = st.titulo.length >= 3 ? st.titulo : (T('ea_ev_' + st.evento) + ' · ' + st.ciudad).slice(0, 120);
    var encargo = {
      titulo: titulo, tipo_evento: st.evento, fecha_inicio: ini.toISOString(), ciudad: st.ciudad.slice(0, 80), pais: st.pais,
      personas: st.personas, servicios: serv, descripcion: st.detalles, presupuesto_orientativo: st.orientativo.replace(',', '.'),
      moneda: 'EUR', colaboracion: !!(st.quien === 'creador' && st.colab)
    };
    if (encargo.colaboracion) {
      encargo.colab_pct_dinero = st.pct;
      // En la web, la forma concreta se acuerda al presupuestar; el servidor pide al menos una.
      encargo.colab_entregables = [{ red: st.red || 'instagram', tipo: 'post', cantidad: 1 }];
      encargo.colab_plazo_dias = 30;
    }
    var web = st.web ? (/^https:\/\//i.test(st.web) ? st.web : 'https://' + st.web.replace(/^http:\/\//i, '')) : '';
    var alta = st.conCuenta ? null : {
      tipo: st.quien, nombre: st.nombre, nif: st.nif, pais: st.pais, ciudad: st.ciudad.slice(0, 80), web: web,
      redes: st.usuario ? (function () { var o = {}; o[st.red] = st.usuario; return o; })() : {},
      contacto_nombre: st.contacto, contacto_email: st.email, contacto_telefono: st.tel, origen: 'web'
    };
    try {
      var r = await c.rpc('empresa_pedir_equipo', { p_alta: alta, p_encargo: encargo });
      var d = r && r.data;
      st.enviando = false;
      if (d && d.ok) {
        st.hecho = true; st.cuentaEnRevision = d.estado_cuenta !== 'aprobada';
        try { window.BBLPresencia && BBLPresencia.evento('empresa_pide_equipo', { origen: 'web' }); } catch (_) {}
        pintar(); caja.scrollIntoView({ behavior: 'smooth', block: 'start' }); return;
      }
      if (d && d.paso === 'alta' && !st.conCuenta) st.paso = 2;
      if (d && d.paso === 'encargo') st.paso = 1;
      pintar();
      error('ea_err_' + ((d && d.error) || 'x'), T('ea_error', 'No se ha podido enviar. Revisa los datos e inténtalo de nuevo.'));
    } catch (_) {
      st.enviando = false; pintar(); error('ea_error', 'No se ha podido enviar. Revisa los datos e inténtalo de nuevo.');
    }
  }

  caja.addEventListener('click', function (e) {
    var b = e.target.closest('[data-ea]'); if (!b) return;
    var a = b.getAttribute('data-ea'), v = b.getAttribute('data-v');
    if (a === 'app') { if (window.BBLApp && BBLApp.download) { e.preventDefault(); BBLApp.download('client'); } return; }
    leer();
    if (a === 'quien') { st.quien = v; st.evento = POR_DEFECTO[v]; st.colab = v === 'creador'; pintar(); return; }
    if (a === 'evento') { st.evento = v; pintar(); return; }
    if (a === 'serv') { if (st.serv[v]) delete st.serv[v]; else st.serv[v] = st.personas; pintar(); return; }
    if (a === 'menos') { st.serv[v] = Math.max(1, st.serv[v] - 1); pintar(); return; }
    if (a === 'mas') { st.serv[v] = Math.min(500, st.serv[v] + 1); pintar(); return; }
    if (a === 'atras') { st.paso = Math.max(st.conCuenta ? 1 : 0, st.paso - 1); pintar(); return; }
    if (a === 'seguir') {
      var f = falta(); if (f) { error(f[0], f[1]); return; }
      if (st.paso < (st.conCuenta ? 1 : 2)) { st.paso++; pintar(); caja.scrollIntoView({ behavior: 'smooth', block: 'start' }); return; }
      enviar();
    }
  });
  caja.addEventListener('change', function (e) { if (e.target && (e.target.id === 'eaColab' || e.target.id === 'eaPct')) { leer(); pintar(); } });

  document.addEventListener('bbl:lang', function () { leer(); pintar(); });
  pintar();
  comprobarCuenta().then(pintar);
})();
