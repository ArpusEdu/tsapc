/* Enfoque · el Boletín (interfaz): botón con contador en la cabecera, panel de novedades, aviso al entrar,
   indicadores en asignaturas y unidades, y el historial (#/boletin). La lógica pura está en app/novedades.js;
   los datos, en app/novedades.json. window.EnfoqueBoletin.crear(opciones) desde app.js. */
(function () {
  "use strict";
  function crear(o) {
    var N = window.EnfoqueNovedades, D = o.D, A = o.A, esc = o.esc, ico = o.ico, MESES = o.MESES;
    var $ = function (s, r) { return (r || document).querySelector(s); };
    var DATOS = null, ERROR = false, CARGANDO = false, AVISADO = false, F = { q: "", categoria: "", asignatura: "" }, qTm = null;
    var UA = {}; D.UNIDADES.forEach(function (u) { UA[u.id] = u.s; });
    var ctx = { asignaturas: D.ORDEN_ASIG.concat(["ingles"]), unidades: D.UNIDADES.map(function (u) { return u.id; }) };
    var hoy = function () { var d = o.ahora(); return d.getFullYear() + "-" + (d.getMonth() < 9 ? "0" : "") + (d.getMonth() + 1) + "-" + (d.getDate() < 10 ? "0" : "") + d.getDate(); };
    function est() { return N.estadoLimpio(o.leer("personal.novedades", null)); }
    function guardarEst(e) { if (!o.guardar("personal.novedades", e)) { o.aviso("No se ha podido guardar. Lo leído sigue como estaba.", "error"); return false; } return true; }
    function lista() { return DATOS ? N.publicadas(DATOS, hoy()) : []; }
    function sinLeer() { return DATOS ? N.noLeidas(lista(), est(), hoy()) : []; }
    function porId(id) { return lista().filter(function (e) { return e.id === id; })[0] || null; }
    function fecha(k, larga) { var p = k.split("-"); return +p[2] + " " + (larga ? "de " + MESES[+p[1] - 1] + " de " + p[0] : MESES[+p[1] - 1].slice(0, 3)); }
    /* «app/#/agenda» desde la app es «#/agenda»; lo demás cuelga de la raíz del sitio */
    function href(h) { return h.indexOf("app/#") === 0 ? h.slice(4) : "../" + h; }
    function cat(e) { return N.CATEGORIAS[e.categoria]; }

    /* ---------- carga ---------- */
    function cargar() {
      if (CARGANDO) return; CARGANDO = true; ERROR = false;
      fetch("novedades.json", { credentials: "same-origin" }).then(function (r) { if (!r.ok) throw new Error(r.status); return r.json(); })
        .then(function (j) {
          if (!N.valida(j, ctx)) throw new Error("novedades.json no es válido");
          DATOS = j;
          var raw = o.leer("personal.novedades", null), e = N.estrenar(raw, hoy());
          /* primera vez y sin nada guardado: no se recibe a nadie con un aviso; el contador ya dice lo que hay */
          if (!raw && !o.hayProgreso()) e = N.cerrar(e, N.paraAviso(lista(), e, hoy()).map(function (x) { return x.id; }), hoy());
          if (!raw || raw.desde !== e.desde || Object.keys(e.cerradas).length !== Object.keys(N.estadoLimpio(raw).cerradas).length) o.guardar("personal.novedades", e);
        })
        .catch(function () { ERROR = true; })
        .then(function () { CARGANDO = false; contador(); if (panelAbierto()) pintarPanel(); avisar(); if (o.alCargar) o.alCargar(); });
    }

    /* ---------- cabecera: botón y contador ---------- */
    var boton = $("#bolBoton"), panel = $("#bolPanel");
    function contador() {
      if (!boton) return;
      var n = sinLeer().length, c = $(".bol-cuenta", boton);
      c.textContent = n ? String(n) : ""; c.hidden = !n;
      boton.setAttribute("aria-label", "Boletín" + (DATOS ? ", " + (n ? n + (n === 1 ? " novedad sin leer" : " novedades sin leer") : "nada sin leer") : ""));
    }
    function panelAbierto() { return panel && !panel.hidden; }
    function abrir() {
      pintarPanel(); panel.hidden = false; boton.setAttribute("aria-expanded", "true");
      o.M.animar(panel, [{ opacity: 0, transform: "translateY(-6px)" }, { opacity: 1, transform: "none" }], { duration: 200, easing: o.M.CURVA.salida }, "bol-panel");
      var t = $("#bolPanelT"); if (t) t.focus({ preventScroll: true });
    }
    function cerrarPanel(foco) { if (!panelAbierto()) return; panel.hidden = true; boton.setAttribute("aria-expanded", "false"); if (foco) boton.focus(); }

    /* una novedad en pequeño (panel y aviso) */
    function item(e, sl, conMarcar) {
      var c = cat(e), imp = e.importancia !== "informativa" ? '<span class="bol-imp imp-' + e.importancia + '">' + N.IMPORTANCIA_TXT[e.importancia] + "</span>" : "";
      var h = e.enlace ? href(e.enlace.href) : "#/boletin/" + e.id;
      return '<li class="bol-item' + (sl ? " sin-leer" : "") + '"><span class="bol-ico" aria-hidden="true">' + ico(c.icono) + "</span>" +
        '<div class="bol-cuerpo"><p class="bol-meta"><time datetime="' + e.fecha + '">' + fecha(e.fecha) + "</time><span>" + esc(c.nombre) + "</span>" + imp + "</p>" +
        '<a class="bol-tit" href="' + esc(h) + '" data-bol-leer="' + esc(e.id) + '">' + (sl ? '<span class="sr">Sin leer: </span>' : "") + esc(e.titulo) + "</a>" +
        '<p class="bol-res">' + esc(e.resumen) + "</p></div>" +
        (conMarcar && sl ? '<button type="button" class="bol-check" data-bol-marcar="' + esc(e.id) + '" aria-label="Marcar como leída: ' + esc(e.titulo) + '">' + ico("check") + "</button>" : "") + "</li>";
    }
    function pintarPanel() {
      if (!panel) return;
      var h = '<div class="bol-panel-cab"><h2 id="bolPanelT" tabindex="-1">Boletín</h2>';
      if (!DATOS) {
        panel.innerHTML = h + "</div>" + (ERROR ? '<p class="bol-vacio">' + ico("sin-conexion") + '<span>No se ha podido cargar el Boletín. Lo leído sigue guardado.</span></p><p><button type="button" class="boton secundario" data-bol-reintentar>' + ico("actualizar") + "Reintentar</button></p>"
          : '<p class="bol-vacio"><span>Cargando las novedades…</span></p>');
        return;
      }
      var e = est(), sl = N.noLeidas(lista(), e, hoy()), ids = sl.map(function (x) { return x.id; });
      var antes = lista().filter(function (x) { return ids.indexOf(x.id) < 0; }).slice(0, 5);
      h += '<p class="bol-sub">' + (sl.length ? sl.length + (sl.length === 1 ? " sin leer" : " sin leer") : "Nada sin leer") + "</p>" +
        (sl.length ? '<button type="button" class="boton fantasma bol-todas" data-bol-todas>Marcar todo como leído</button>' : "") + "</div>";
      h += sl.length ? '<ul class="bol-lista-p" aria-label="Sin leer">' + sl.map(function (x) { return item(x, true, true); }).join("") + "</ul>"
        : '<p class="bol-vacio">' + ico("check") + "<span>Estás al día. Lo último publicado está debajo.</span></p>";
      if (antes.length) h += '<h3 class="bol-h3">Anteriores</h3><ul class="bol-lista-p">' + antes.map(function (x) { return item(x, false, false); }).join("") + "</ul>";
      h += '<p class="bol-pie"><a href="#/boletin" data-bol-cerrar-panel>' + ico("libro") + "Ver todo el historial</a></p>";
      panel.innerHTML = h;
    }

    /* ---------- aviso al entrar: todo junto, una sola vez por visita ---------- */
    function avisar() {
      if (AVISADO || !DATOS) return;
      /* quien ya está en el Boletín no necesita el aviso */
      if (/^#\/boletin/.test(location.hash)) { AVISADO = true; return; }
      var l = N.paraAviso(lista(), est(), hoy());
      if (!l.length) return;
      AVISADO = true;
      if (l.some(function (x) { return x.importancia === "prioritaria"; }) && typeof HTMLDialogElement === "function") return dialogo(l);
      pintarAviso(l);
      o.decir(l.length === 1 ? "Boletín: una novedad." : "Boletín: " + l.length + " novedades.");
    }
    function avisoHTML(l, dlg) {
      var ver = l.slice(0, 3), mas = l.length - ver.length;
      return '<div class="bol-aviso-cab"><h2 id="bolAvisoT">' + ico("boletin") + "<span>" + (l.length === 1 ? "Novedad en Enfoque" : "Novedades en Enfoque") + "</span></h2>" +
        (dlg ? "" : '<button type="button" class="bol-x" data-bol-aviso-cerrar aria-label="Cerrar el aviso">' + ico("cerrar") + "</button>") + "</div>" +
        '<ul class="bol-lista-p">' + ver.map(function (x) { return item(x, true, false); }).join("") + "</ul>" +
        (mas > 0 ? '<p class="bol-mas">Y ' + mas + (mas === 1 ? " más" : " más") + " en el Boletín.</p>" : "") +
        '<div class="bol-aviso-acc"><a class="boton secundario" href="#/boletin" data-bol-aviso-ver>Ver todas</a><button type="button" class="boton fantasma" data-bol-aviso-leidas>Marcar como ' + (l.length === 1 ? "leída" : "leídas") + "</button>" +
        (dlg ? '<button type="button" class="boton fantasma" data-bol-aviso-cerrar>Cerrar</button>' : "") + "</div>";
    }
    function pintarAviso(l) {
      var c = $("#bolAviso"); if (!c) return;
      c.setAttribute("data-ids", l.map(function (x) { return x.id; }).join(" "));
      c.innerHTML = avisoHTML(l, false); c.hidden = false;
      o.M.animar(c, [{ opacity: 0, transform: "translateY(-8px)" }, { opacity: 1, transform: "none" }], { duration: 260, easing: o.M.CURVA.salida }, "bol-aviso");
    }
    /* solo para lo prioritario: un diálogo de verdad (atrapa el foco, Esc lo cierra) */
    function dialogo(l) {
      var d = document.createElement("dialog");
      d.className = "bol-dialogo"; d.id = "bolDialogo"; d.setAttribute("aria-labelledby", "bolAvisoT");
      d.setAttribute("data-ids", l.map(function (x) { return x.id; }).join(" "));
      d.innerHTML = avisoHTML(l, true);
      document.body.appendChild(d);
      d.addEventListener("cancel", function (ev) { ev.preventDefault(); quitarAviso("cerrar"); });
      d.showModal();
    }
    function idsAviso() { var c = $("#bolDialogo") || $("#bolAviso"); return c ? (c.getAttribute("data-ids") || "").split(" ").filter(Boolean) : []; }
    function quitarAviso(como) {
      var ids = idsAviso(), h = hoy();
      if (ids.length) guardarEst(como === "leidas" ? N.marcar(est(), ids, h) : N.cerrar(est(), ids, h));
      var d = $("#bolDialogo"); if (d) { d.close(); d.remove(); }
      var c = $("#bolAviso"); if (c) { c.hidden = true; c.innerHTML = ""; c.removeAttribute("data-ids"); }
      contador();
      if (como === "leidas") o.decir(ids.length === 1 ? "Marcada como leída." : "Marcadas como leídas.");
    }

    /* ---------- leer ---------- */
    function leerIds(ids, anunciar) {
      ids = ids.filter(function (id) { return !!porId(id); });
      if (!ids.length || !guardarEst(N.marcar(est(), ids, hoy()))) return;
      contador();
      if (anunciar) o.decir(ids.length === 1 ? "Marcada como leída." : "Todo marcado como leído.");
    }
    /* entrar en una unidad (o asignatura) apaga sus indicadores: cuenta como vista al salir de ella,
       para que la marca se vea durante toda la visita aunque la pantalla se repinte */
    var VISITA = null;
    function visitar(tipo, id) { VISITA = DATOS ? { tipo: tipo, id: id } : null; }
    function salirDeVisita() {
      if (!VISITA || !DATOS) return;
      var ids = N.deVisita(N.noLeidas(lista(), est(), hoy()), VISITA.tipo, VISITA.id); VISITA = null;
      if (ids.length) leerIds(ids, false);
    }
    window.addEventListener("pagehide", salirDeVisita);
    function indicador(tipo, id) {
      if (!DATOS) return "";
      var m = N.indicadores(lista(), est(), hoy(), UA)[tipo === "unidad" ? "unidades" : "asignaturas"][id];
      return m ? '<span class="bol-marca marca-' + m + '"><span class="sr">Novedad: </span>' + N.MARCAS[m] + "</span>" : "";
    }

    /* ---------- historial: #/boletin y #/boletin/<id> ---------- */
    function entradaHTML(e, sl) {
      var c = cat(e), imp = '<span class="bol-imp imp-' + e.importancia + '">' + N.IMPORTANCIA_TXT[e.importancia] + "</span>";
      var asig = (e.asignaturas || []).concat((e.unidades || []).map(function (u) { return UA[u]; })).filter(function (s, i, a) { return s && a.indexOf(s) === i && A[s === "ingles" ? "ing" : s]; });
      var det = e.detalle || e.imagen, ir = e.enlace && e.enlace.href !== "app/#/boletin" ? e.enlace : null;
      return '<li class="bol-entrada' + (sl ? " sin-leer" : "") + '" id="n-' + esc(e.id) + '"><span class="bol-ico" aria-hidden="true">' + ico(c.icono) + "</span><div class=\"bol-cuerpo\">" +
        '<p class="bol-meta"><time datetime="' + e.fecha + '">' + fecha(e.fecha, true) + "</time><span>" + esc(c.nombre) + "</span>" + imp + "</p>" +
        '<h4 class="bol-tit-h" tabindex="-1">' + (sl ? '<span class="sr">Sin leer: </span>' : "") + esc(e.titulo) + "</h4>" +
        '<p class="bol-res">' + esc(e.resumen) + "</p>" +
        (asig.length ? '<ul class="bol-asigs" aria-label="Asignaturas">' + asig.map(function (s) { var k = s === "ingles" ? "ing" : s; return '<li data-subject="' + k + '">' + esc(A[k].nombre) + "</li>"; }).join("") + "</ul>" : "") +
        (det ? '<details class="bol-det"><summary>Más detalle</summary>' + (e.detalle ? e.detalle.split(/\n\n+/).map(function (p) { return "<p>" + esc(p) + "</p>"; }).join("") : "") +
          (e.imagen ? '<img src="' + esc("../" + e.imagen.src) + '" alt="' + esc(e.imagen.alt) + '" loading="lazy">' : "") + "</details>" : "") +
        ((ir || sl) ? '<p class="bol-acc">' + (ir ? '<a class="bol-ir" href="' + esc(href(ir.href)) + '" data-bol-leer="' + esc(e.id) + '">' + esc(ir.texto) + ico("siguiente") + "</a>" : "") +
          (sl ? '<button type="button" class="boton fantasma" data-bol-marcar="' + esc(e.id) + '">Marcar como leída</button>' : "") + "</p>" : "") +
        "</div></li>";
    }
    function listaHTML() {
      var todas = lista(), f = N.filtrar(todas, F, UA), ids = N.noLeidas(todas, est(), hoy()).map(function (x) { return x.id; });
      if (!f.length) return '<div class="estado"><svg aria-hidden="true"><use href="' + o.SPR + 'i-buscar"/></svg><div><h2 class="estado-tit">Nada con esos filtros</h2><p>Prueba con otra palabra o quita los filtros.</p><div class="acciones"><button type="button" class="boton secundario" data-bol-limpiar>Quitar filtros</button></div></div></div>';
      return N.agrupar(DATOS, f).map(function (g) {
        var v = g.version, hid = v ? "v-" + v.version.replace(/\./g, "-") : "v-antes";
        return '<section class="bol-version" aria-labelledby="' + hid + '"><header class="bol-vcab"><h2 id="' + hid + '">' +
          (v ? '<span class="bol-num">' + esc(v.version) + "</span> <em>" + esc(v.nombre) + "</em>" : "Antes de la <span class=\"bol-num\">1.0.0</span>") + "</h2>" +
          (v ? '<p class="bol-vfecha"><time datetime="' + v.fecha + '">' + fecha(v.fecha, true) + "</time>" + (v.retroactiva ? " · número asignado después, según el historial de cambios" : "") + "</p><p class=\"bol-vres\">" + esc(v.resumen) + "</p>"
            : '<p class="bol-vres">La app aún se llamaba Corte y sus versiones no llevaban número.</p>') + "</header>" +
          g.secciones.map(function (s) { return '<h3 class="bol-sec">' + s.nombre + '</h3><ul class="bol-entradas">' + s.entradas.map(function (e) { return entradaHTML(e, ids.indexOf(e.id) >= 0); }).join("") + "</ul>"; }).join("") + "</section>";
      }).join("");
    }
    function cuentaTxt() { var t = lista().length, n = N.filtrar(lista(), F, UA).length; return n === t ? t + " novedades publicadas" : n + (n === 1 ? " novedad" : " novedades") + " de " + t; }
    function hayFiltro() { return !!(F.q || F.categoria || F.asignatura); }
    function refrescarLista(anunciar) {
      var l = $("#bolLista"), c = $("#bolCuenta"), q = $("#bolLimpiar"), t = $("#bolTodas");
      if (l) l.innerHTML = listaHTML();
      if (c) { c.textContent = ""; var x = cuentaTxt(); if (anunciar) setTimeout(function () { c.textContent = x; }, 60); else c.textContent = x; }
      if (q) q.hidden = !hayFiltro();
      if (t) t.hidden = !sinLeer().length;
    }
    function pantalla(arg) {
      var cab = '<header class="cab">' + o.titulo("El <em>Boletín</em>") + '<p class="sub">Lo nuevo de Enfoque, de lo último a lo primero. Las versiones numeran la app; el material nuevo se anuncia aquí sin cambiar de versión.</p></header>';
      if (!DATOS) {
        if (!ERROR && !CARGANDO) cargar();
        return { sec: "", titulo: "Boletín", html: cab + (ERROR ? '<div class="estado es-error" role="alert"><svg aria-hidden="true"><use href="' + o.SPR + 'i-sin-conexion"/></svg><div><h2 class="estado-tit">No se ha podido cargar el Boletín</h2><p>Sin conexión o con un archivo dañado. Lo que llevas leído sigue guardado.</p><div class="acciones"><button type="button" class="boton" data-bol-reintentar>' + ico("actualizar") + "Reintentar</button></div></div></div>" : o.cargando("Cargando el Boletín")) };
      }
      /* un enlace directo a una entrada que los filtros esconden: se quitan los filtros */
      if (arg && !N.filtrar(lista(), F, UA).some(function (e) { return e.id === arg; })) F = { q: "", categoria: "", asignatura: "" };
      var cats = Object.keys(N.CATEGORIAS).filter(function (k) { return lista().some(function (e) { return e.categoria === k; }); });
      var asigs = D.ORDEN_ASIG.filter(function (s) { return N.filtrar(lista(), { asignatura: s }, UA).length; });
      var opt = function (v, t, sel) { return '<option value="' + esc(v) + '"' + (sel ? " selected" : "") + ">" + esc(t) + "</option>"; };
      var v = N.versionActual(DATOS);
      var filtros = '<form class="bol-filtros" role="search" aria-label="Buscar en el Boletín" data-bol-form>' +
        '<div class="bol-campo bol-q"><label for="bolQ">Buscar</label><span class="bol-lupa">' + ico("buscar") + '<input id="bolQ" type="search" autocomplete="off" enterkeyhint="search" placeholder="simulacro, agenda, lupa…" value="' + esc(F.q) + '"></span></div>' +
        '<div class="bol-campo"><label for="bolCat">Categoría</label><select id="bolCat">' + opt("", "Todas", !F.categoria) + cats.map(function (k) { return opt(k, N.CATEGORIAS[k].nombre, F.categoria === k); }).join("") + "</select></div>" +
        '<div class="bol-campo"><label for="bolAsig">Asignatura</label><select id="bolAsig">' + opt("", "Todas", !F.asignatura) + asigs.map(function (s) { return opt(s, A[s].nombre, F.asignatura === s); }).join("") + "</select></div>" +
        '</form><div class="bol-barra"><p class="bol-cuenta-t" id="bolCuenta" role="status" aria-live="polite">' + cuentaTxt() + '</p><button type="button" class="boton fantasma" id="bolLimpiar" data-bol-limpiar' + (hayFiltro() ? "" : " hidden") + '>Quitar filtros</button>' +
        '<button type="button" class="boton fantasma" id="bolTodas" data-bol-todas' + (sinLeer().length ? "" : " hidden") + ">Marcar todo como leído</button></div>";
      var pie = '<footer class="bol-pie-v"><h2>Cómo se numera</h2><p>Enfoque <b class="num">' + (v ? esc(v.version) : "") + "</b>" + (v ? " · " + esc(v.nombre) + " · " + fecha(v.fecha, true) : "") + ".</p>" +
        "<p>El primer número cambia si cambia la app entera o la forma de guardar tus datos; el segundo, con funciones nuevas; el tercero, con arreglos. Un simulacro o un material nuevo es una novedad del Boletín, pero no cambia la versión.</p></footer>";
      return {
        sec: "", titulo: "Boletín", html: cab + filtros + '<div id="bolLista">' + listaHTML() + "</div>" + pie,
        montar: function () {
          if (!arg) return;
          var li = document.getElementById("n-" + arg); if (!li) return;
          var d = $("details", li); if (d) d.open = true;
          setTimeout(function () { li.scrollIntoView({ block: "center" }); var h = $(".bol-tit-h", li); if (h) h.focus({ preventScroll: true }); }, 0);
        }
      };
    }
    function version() {
      var v = DATOS && N.versionActual(DATOS);
      return '<section aria-labelledby="hVe"><h2 id="hVe">Versión</h2><p class="sub">' + (v ? "Enfoque <b class=\"num\">" + esc(v.version) + "</b> · " + esc(v.nombre) + " · " + fecha(v.fecha, true) + "." : "Enfoque.") +
        '</p><p><a class="boton secundario" href="#/boletin">' + ico("boletin") + "Ver el Boletín</a></p></section>";
    }

    /* ---------- eventos ---------- */
    if (boton) boton.addEventListener("click", function () { if (panelAbierto()) cerrarPanel(true); else abrir(); });
    document.addEventListener("click", function (ev) {
      var t = ev.target.closest ? ev.target.closest("a,button") : null;
      if (panelAbierto() && !(t && (panel.contains(t) || t === boton)) && !panel.contains(ev.target)) cerrarPanel(false);
      if (!t) return;
      if (t.hasAttribute("data-bol-leer")) { leerIds([t.getAttribute("data-bol-leer")], false); if (panel.contains(t)) cerrarPanel(false); if (t.closest("#bolAviso,#bolDialogo")) quitarAviso("cerrar"); return; }
      if (t.hasAttribute("data-bol-marcar")) {
        var id = t.getAttribute("data-bol-marcar"); leerIds([id], true);
        if (panel.contains(t)) { pintarPanel(); var s = $("[data-bol-marcar]", panel) || $("#bolPanelT"); if (s) s.focus(); }
        else { refrescarLista(false); var h = $("#n-" + id + " .bol-tit-h"); if (h) h.focus(); }
        return;
      }
      if (t.hasAttribute("data-bol-todas")) {
        leerIds(sinLeer().map(function (x) { return x.id; }), true);
        if (panel.contains(t)) { pintarPanel(); $("#bolPanelT").focus(); } else { refrescarLista(false); var r = $("#bolCuenta"); if (r) { r.setAttribute("tabindex", "-1"); r.focus(); } }
        return;
      }
      if (t.hasAttribute("data-bol-cerrar-panel")) return cerrarPanel(false);
      if (t.hasAttribute("data-bol-aviso-cerrar")) { var lleva = t.closest("#bolDialogo") ? null : boton; quitarAviso("cerrar"); if (lleva) lleva.focus(); else if (boton) boton.focus(); return; }
      if (t.hasAttribute("data-bol-aviso-leidas")) { quitarAviso("leidas"); if (boton) boton.focus(); return; }
      if (t.hasAttribute("data-bol-aviso-ver")) return quitarAviso("cerrar");
      if (t.hasAttribute("data-bol-reintentar")) { ERROR = false; DATOS = null; cargar(); pintarPanel(); return o.pintar(true); }
      if (t.hasAttribute("data-bol-limpiar")) { F = { q: "", categoria: "", asignatura: "" }; ["#bolQ", "#bolCat", "#bolAsig"].forEach(function (s) { var x = $(s); if (x) x.value = ""; }); refrescarLista(true); var q = $("#bolQ"); if (q) q.focus(); }
    });
    document.addEventListener("keydown", function (ev) { if (ev.key === "Escape" && panelAbierto()) { ev.preventDefault(); cerrarPanel(true); } });
    /* el aviso se ve una vez: al cambiar de pantalla se recoge y no vuelve (lo no leído sigue en el contador) */
    window.addEventListener("hashchange", function () { salirDeVisita(); cerrarPanel(false); var c = $("#bolAviso"); if (c && !c.hidden) quitarAviso("cerrar"); });
    document.addEventListener("input", function (ev) {
      var t = ev.target; if (!t || !t.id) return;
      if (t.id === "bolQ") { clearTimeout(qTm); qTm = setTimeout(function () { F.q = t.value.slice(0, 80); refrescarLista(true); }, 250); }
    });
    document.addEventListener("change", function (ev) {
      var t = ev.target; if (!t || !t.id) return;
      if (t.id === "bolCat") { F.categoria = t.value; refrescarLista(true); } else if (t.id === "bolAsig") { F.asignatura = t.value; refrescarLista(true); }
    });
    document.addEventListener("submit", function (ev) { if (ev.target && ev.target.hasAttribute && ev.target.hasAttribute("data-bol-form")) ev.preventDefault(); });

    return { cargar: cargar, pantalla: pantalla, indicador: indicador, visitar: visitar, version: version, listo: function () { return !!DATOS; } };
  }
  window.EnfoqueBoletin = { crear: crear };
})();
