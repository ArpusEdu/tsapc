/* Enfoque · mapa del tema: #/mapa/<u>. Sale entero de <u>/repaso/contenido.json: el tema → sus bloques → sus conceptos,
   dibujado en un SVG propio; al tocar un concepto se abre lo que dice la profe (campo `prof`, tal cual) y su diapositiva.
   Debajo, las «trampas» del repaso en tabla comparativa. No guarda nada.
   shortcut: sin conexiones entre conceptos, porque ningún contenido.json trae `conecta` todavía; si llega, dibujarlas en disponer().
   Navegador: window.EnfoqueMapa.crear(ctx). Node: module.exports.L (lógica pura, para las pruebas). */
(function (root, f) {
  var api = f();
  if (typeof module === "object" && module.exports) module.exports = api;
  else root.EnfoqueMapa = api;
})(typeof self !== "undefined" ? self : this, function () {
  "use strict";

  /* «Diapositiva 8» → «8», «Diapositivas 35 a 37 …» → «35 a 37»; «U1, diapositiva 3» va entero; «Bloque 1 · …» no es una diapositiva: queda "" */
  function diapDe(fuente) {
    var t = String(fuente || "").trim(), m = t.match(/^Diapositivas?\s+(\d+(?:\s*(?:,|y|a|-)\s*\d+)*)/i);
    return m ? m[1] : /diapositiva/i.test(t) ? t : "";
  }
  var limpio = function (s) { return String(s == null ? "" : s).replace(/<[^>]*>/g, "").replace(/\s+/g, " ").trim(); };

  /* contenido.json → { bloques: [{ i, titulo, conceptos: [{ n, titulo, prof, diap }] }], trampas }. n es el del repaso (#c<n>). */
  function construir(C, diapositiva) {
    var n = 0, bloques = [];
    var dp = typeof diapositiva === "function" ? diapositiva : function (s) { return s; };
    ((C && C.bloques) || []).forEach(function (b, i) {
      var cs = ((b && b.conceptos) || []).map(function (c) { n++; var d = diapDe(c.fuente); return { n: n, titulo: limpio(c.titulo), prof: c.prof || "", diap: d ? dp(d) : "" }; });
      if (cs.length) bloques.push({ i: i + 1, titulo: limpio(b.titulo), conceptos: cs });
    });
    var trampas = ((C && C.trampas) || []).filter(function (t) { return Array.isArray(t) && t.length >= 3; });
    return { titulo: limpio(C && (C.titulo || C.h1)), bloques: bloques, conceptos: n, trampas: trampas };
  }

  /* corta un texto en líneas de como mucho `max` letras (una palabra más larga se parte) */
  function partir(s, max) {
    var out = [], l = "";
    String(s).split(" ").forEach(function (w) {
      while (w.length > max) { if (l) { out.push(l); l = ""; } out.push(w.slice(0, max - 1) + "-"); w = w.slice(max - 1); }
      if (!l) l = w; else if ((l + " " + w).length <= max) l += " " + w; else { out.push(l); l = w; }
    });
    if (l) out.push(l);
    return out;
  }

  /* tamaños del dibujo (px). ANCHO_LETRA / ANCHO_MONO: ancho medio de una letra respecto al cuerpo; de sobra para Atkinson y su mono. */
  var T = { raiz: 17, bloque: 15, concepto: 14, diap: 12, interlinea: 1.3, pad: 10, ANCHO_LETRA: 0.6, ANCHO_MONO: 0.66, ANCHO_DOS: 600 };
  function caja(tipo, x, y, w, texto, sub) {
    var fs = T[tipo], cab = Math.max(6, Math.floor((w - 2 * T.pad) / (fs * T.ANCHO_LETRA)));
    var lineas = partir(texto, cab), subl = sub ? partir(sub, Math.floor((w - 2 * T.pad) / (T.diap * T.ANCHO_MONO))) : [];
    var h = 2 * T.pad + lineas.length * fs * T.interlinea + subl.length * T.diap * T.interlinea + (subl.length ? 2 : 0);
    return { tipo: tipo, x: x, y: y, w: w, h: Math.round(h), fs: fs, lineas: lineas, sub: subl };
  }

  /* dónde va cada caja para un ancho W. Estrecho: árbol sangrado (bloque y, debajo, sus conceptos).
     Ancho (≥ 600): bloques a la izquierda y sus conceptos a la derecha, desde la misma altura, unidos por una rama. Siempre cabe en W. */
  function disponer(mapa, W, nombre) {
    W = Math.max(280, Math.floor(W || 0));
    var nodos = [], lazos = [], dos = W >= T.ANCHO_DOS, y = 0;
    var raiz = caja("raiz", 0, 0, W, nombre || mapa.titulo);
    nodos.push(raiz); y = raiz.h + 22;
    var tronco = 14, ultimo = raiz.h;
    mapa.bloques.forEach(function (b) {
      var xb = 28, wb = dos ? Math.min(280, Math.round(W * 0.32)) : W - xb;
      var xc = dos ? xb + wb + 48 : 56, wc = W - xc;
      var cs = [], yc = 0;
      b.conceptos.forEach(function (c) { var k = caja("concepto", xc, 0, wc, c.titulo, c.diap); k.n = c.n; cs.push(k); yc += k.h + 8; });
      yc -= 8;
      var bb = caja("bloque", xb, 0, wb, "Bloque " + b.i + " · " + b.titulo); bb.i = b.i;
      if (dos) {
        var alto = Math.max(bb.h, yc);
        bb.y = y;
        var yy = y;
        var m = xb + wb + 24, y1 = bb.y + bb.h / 2;
        cs.forEach(function (k) { k.y = yy; yy += k.h + 8; lazos.push("M" + m + " " + (k.y + k.h / 2) + "H" + xc); });
        lazos.push("M" + (xb + wb) + " " + y1 + "H" + m, "M" + m + " " + Math.min(y1, cs[0].y + cs[0].h / 2) + "V" + (cs[cs.length - 1].y + cs[cs.length - 1].h / 2));
        y += alto + 26;
      } else {
        bb.y = y; var yy2 = y + bb.h + 10, rama = 42;
        cs.forEach(function (k) { k.y = yy2; yy2 += k.h + 8; lazos.push("M" + rama + " " + (k.y + k.h / 2) + "H" + xc); });
        lazos.push("M" + rama + " " + (bb.y + bb.h) + "V" + (cs[cs.length - 1].y + cs[cs.length - 1].h / 2));
        y = yy2 - 8 + 26;
      }
      lazos.push("M" + tronco + " " + (bb.y + bb.h / 2) + "H" + xb);
      ultimo = bb.y + bb.h / 2;
      nodos.push(bb); nodos.push.apply(nodos, cs);
    });
    lazos.unshift("M" + tronco + " " + raiz.h + "V" + ultimo);
    return { w: W, h: Math.max(raiz.h, y - 26 + 2), dos: dos, nodos: nodos, lazos: lazos };
  }

  function esc(s) { return String(s == null ? "" : s).replace(/[&<>"']/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]; }); }
  /* el dibujo: los conceptos son botones (role=button, Tab y Enter/Espacio) que abren su ficha */
  function svg(P, etiqueta) {
    var h = '<svg class="mp-svg" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ' + P.w + " " + P.h + '" width="' + P.w + '" height="' + P.h + '" role="group" aria-label="' + esc(etiqueta) + '">';
    h += '<g class="mp-lazos" aria-hidden="true">' + P.lazos.map(function (d) { return '<path d="' + d + '"/>'; }).join("") + "</g>";
    P.nodos.forEach(function (k) {
      var txt = '<text x="' + (k.x + T.pad) + '" y="' + (k.y + T.pad) + '">' + k.lineas.map(function (l, j) { return '<tspan x="' + (k.x + T.pad) + '" dy="' + (j ? k.fs * T.interlinea : k.fs) + '">' + esc(l) + "</tspan>"; }).join("") +
        k.sub.map(function (l, j) { return '<tspan class="mp-diap" x="' + (k.x + T.pad) + '" dy="' + (j ? T.diap * T.interlinea : T.diap * T.interlinea + 2) + '">' + esc(l) + "</tspan>"; }).join("") + "</text>";
      var rect = '<rect x="' + k.x + '" y="' + k.y + '" width="' + k.w + '" height="' + k.h + '" rx="' + (k.tipo === "concepto" ? 8 : 10) + '"/>';
      if (k.tipo === "concepto") h += '<g class="mp-c" data-mapa="' + k.n + '" role="button" tabindex="0" aria-haspopup="dialog" aria-label="' + esc(k.lineas.join(" ") + (k.sub.length ? ", " + k.sub.join(" ") : "")) + '">' + rect + txt + "</g>";
      else h += '<g class="mp-' + (k.tipo === "raiz" ? "r" : "b") + '">' + rect + txt + "</g>";
    });
    return h + "</svg>";
  }

  var L = { diapDe: diapDe, construir: construir, partir: partir, disponer: disponer, svg: svg, T: T };

  function crear(ctx) {
    var D = ctx.D, A = ctx.A, e = ctx.esc, ico = ctx.ico;
    var MAPAS = {}, CARGA = {};
    var rutaJson = function (u) { return "../" + u.repaso.web.replace(/\/?$/, "/") + "contenido.json"; };
    function cargar(u) {
      if (MAPAS[u.id] || CARGA[u.id] === "cargando" || CARGA[u.id] === "error") return MAPAS[u.id] || null;
      CARGA[u.id] = "cargando";
      fetch(rutaJson(u), { credentials: "same-origin" })
        .then(function (r) { if (!r.ok) throw new Error(r.status); return r.json(); })
        .then(function (j) { MAPAS[u.id] = construir(j, ctx.diapositiva); CARGA[u.id] = "ok"; })
        .catch(function () { CARGA[u.id] = "error"; })
        .then(function () { if (location.hash.indexOf("#/mapa/" + encodeURIComponent(u.id)) === 0) ctx.pintar(true); });
      return null;
    }
    function trampasHTML(M) {
      if (!M.trampas.length) return "";
      return '<section class="mp-trampas" aria-labelledby="hMpT"><div class="sec-cab"><h2 id="hMpT">Lo que se confunde</h2><span class="sec-nota">las trampas del repaso</span></div>' +
        '<div class="ss-dice rico mp-tabla"><table><thead><tr><th scope="col">No confundas…</th><th scope="col">…con…</th><th scope="col">Cómo diferenciarlos</th></tr></thead><tbody>' +
        M.trampas.map(function (t) { return "<tr>" + t.slice(0, 3).map(function (c) { return "<td>" + ctx.rico(c, "html") + "</td>"; }).join("") + "</tr>"; }).join("") + "</tbody></table></div></section>";
    }
    function pantalla(id) {
      var u = D.unidad(id); if (!u || !u.repaso || !u.repaso.web) return null;
      var S1 = A[u.s];
      var rt = ctx.ruta([["Asignaturas", "#/asignaturas"], [S1.nombre, "#/asignatura/" + u.s], [u.codigo, "#/unidad/" + u.id], ["Mapa del tema"]]);
      var M = cargar(u), base = { sec: "asignaturas", titulo: "Mapa · " + u.codigo, subject: u.s };
      var cab = '<header class="cab">' + ctx.titulo('Mapa de <span class="fluor asig">' + e(u.titulo) + "</span>") +
        (M && M.bloques.length ? '<p class="sub">' + M.bloques.length + (M.bloques.length === 1 ? " bloque" : " bloques") + " y " + M.conceptos + " conceptos, en el orden del repaso. Toca un concepto para leer lo que dice la profe.</p>" : "") + "</header>";
      if (!M) {
        base.html = rt + cab + (CARGA[u.id] === "error"
          ? '<div class="estado es-error" role="alert"><svg aria-hidden="true"><use href="' + ctx.SPR + 'i-sin-conexion"/></svg><div><h2 class="estado-tit">No se pudo cargar el mapa</h2><p>Sin conexión y sin copia guardada todavía. Conéctate un momento: después funcionará sin red.</p><div class="acciones"><button class="boton" type="button" data-mapa-recargar>' + ico("actualizar") + "Reintentar</button></div></div></div>"
          : ctx.cargando("Cargando el mapa"));
        base.montar = function () { var b = document.querySelector("[data-mapa-recargar]"); if (b) b.addEventListener("click", function () { delete CARGA[u.id]; ctx.pintar(true); }); };
        return base;
      }
      var repaso = "../" + u.repaso.web;
      if (!M.bloques.length) {
        base.html = rt + cab + '<div class="estado"><svg aria-hidden="true"><use href="' + ctx.SPR + 'i-info"/></svg><div><h2 class="estado-tit">Este tema aún no tiene mapa</h2><p>Su repaso no trae bloques con conceptos de los que sacarlo.</p><div class="acciones"><a class="boton secundario" href="' + e(repaso) + '">Abrir el repaso' + ico("siguiente") + "</a></div></div></div>";
        return base;
      }
      base.html = rt + cab + '<div class="mp-lienzo" data-mapa-lienzo></div>' + trampasHTML(M) +
        '<dialog class="mp-ficha hoja" aria-labelledby="mpFt"><div class="mp-ficha-in"><p class="mp-ficha-bl" data-f="bl"></p><h2 id="mpFt" data-f="t"></h2><p class="mp-ficha-diap" data-f="d"></p>' +
        '<div class="ss-profe"><span class="ss-sello profe">' + ico("check") + 'de tu profe</span><div class="ss-dice rico" data-f="p"></div></div>' +
        '<div class="acciones"><a class="boton secundario" data-f="r" href="#">Verlo en el repaso' + ico("siguiente") + '</a><button type="button" class="boton" data-mapa-cerrar>' + ico("cerrar") + "Volver al mapa</button></div></div></dialog>";
      base.montar = function () { montar(u, M, repaso); };
      return base;
    }
    function montar(u, M, repaso) {
      var lienzo = document.querySelector("[data-mapa-lienzo]"), dlg = document.querySelector(".mp-ficha"); if (!lienzo) return;
      var ancho = -1, porN = {};
      M.bloques.forEach(function (b) { b.conceptos.forEach(function (c) { porN[c.n] = { c: c, b: b }; }); });
      function dibujar() {
        var w = Math.floor(lienzo.clientWidth); if (!w || w === ancho) return;
        ancho = w; lienzo.innerHTML = svg(disponer(M, w, u.codigo + " · " + u.titulo), "Mapa de " + u.titulo + ": " + M.bloques.length + " bloques");
      }
      dibujar();
      if (typeof ResizeObserver === "function") new ResizeObserver(function () { if (document.contains(lienzo)) dibujar(); }).observe(lienzo);
      var desde = null;
      function abrir(n, nodo) {
        var x = porN[n]; if (!x || !dlg) return;
        var f = function (k) { return dlg.querySelector('[data-f="' + k + '"]'); };
        f("bl").textContent = "Bloque " + x.b.i + " · " + x.b.titulo;
        f("t").textContent = x.c.titulo;
        f("d").textContent = x.c.diap ? "En tus diapositivas: " + x.c.diap : ""; f("d").hidden = !x.c.diap;
        f("p").innerHTML = x.c.prof ? ctx.rico(x.c.prof, "html", repaso) : "<p>Este concepto no trae texto de la profe en el repaso.</p>";
        f("r").setAttribute("href", repaso + "#c" + x.c.n);
        desde = nodo;
        if (typeof dlg.showModal === "function") { if (!dlg.open) dlg.showModal(); } else dlg.setAttribute("open", "");
        var t = dlg.querySelector("[data-mapa-cerrar]"); if (t) t.focus();
      }
      function cerrar() { if (dlg.open && dlg.close) dlg.close(); else dlg.removeAttribute("open"); }
      if (dlg) {
        dlg.addEventListener("close", function () { if (desde && document.contains(desde)) desde.focus({ preventScroll: true }); });
        dlg.addEventListener("click", function (ev) { if (ev.target === dlg || (ev.target.closest && ev.target.closest("[data-mapa-cerrar]"))) cerrar(); });
      }
      lienzo.addEventListener("click", function (ev) { var g = ev.target.closest && ev.target.closest("[data-mapa]"); if (g) abrir(+g.getAttribute("data-mapa"), g); });
      lienzo.addEventListener("keydown", function (ev) {
        if (ev.key !== "Enter" && ev.key !== " ") return;
        var g = ev.target.closest && ev.target.closest("[data-mapa]"); if (!g) return;
        ev.preventDefault(); abrir(+g.getAttribute("data-mapa"), g);
      });
    }
    return { pantalla: pantalla };
  }

  return { crear: crear, L: L };
});
