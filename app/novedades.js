/* Enfoque · el Boletín: lógica pura (sin DOM) de las novedades y de su estado de lectura.
   Fuente única: app/novedades.json (cómo se escribe una entrada: docs/enfoque/boletin.md).
   El estado de lectura vive en tsapc:v2 › personal.novedades = { v: 1, desde, leidas: {id: fecha}, cerradas: {id: fecha} }.
   En el navegador: window.EnfoqueNovedades. En Node: module.exports (tests/novedades.test.mjs, scripts/novedad.mjs). */
(function (root, f) { var api = f(); if (typeof module === "object" && module.exports) module.exports = api; else root.EnfoqueNovedades = api; })(typeof self !== "undefined" ? self : this, function () {
  "use strict";
  var V = 1;
  var IMPORTANCIAS = ["informativa", "relevante", "importante", "prioritaria"];
  /* lo que se ve de cada importancia: la palabra siempre va escrita (no solo el color) */
  var IMPORTANCIA_TXT = { informativa: "Informativa", relevante: "Relevante", importante: "Importante", prioritaria: "Prioritaria" };
  /* secciones del historial, en este orden */
  var SECCIONES = [["contenido", "Nuevo contenido"], ["funciones", "Funciones"], ["mejoras", "Mejoras"], ["correcciones", "Correcciones"], ["diseno", "Diseño"], ["avisos", "Avisos"]];
  var CATEGORIAS = {
    contenido: { nombre: "Contenido académico", icono: "libro", seccion: "contenido" },
    simulacros: { nombre: "Simulacros y exámenes", icono: "simulacro", seccion: "contenido" },
    materiales: { nombre: "Cuadernos y materiales", icono: "diapositiva", seccion: "contenido" },
    agenda: { nombre: "Agenda y fechas", icono: "calendario", seccion: "avisos" },
    herramientas: { nombre: "Herramientas", icono: "herramienta", seccion: "funciones" },
    funciones: { nombre: "Funciones nuevas", icono: "funcion", seccion: "funciones" },
    diseno: { nombre: "Diseño", icono: "diseno", seccion: "diseno" },
    rendimiento: { nombre: "Rendimiento", icono: "rendimiento", seccion: "mejoras" },
    correcciones: { nombre: "Correcciones", icono: "correccion", seccion: "correcciones" },
    comunicados: { nombre: "Comunicados", icono: "comunicado", seccion: "avisos" }
  };
  /* los indicadores de asignaturas, unidades y simulacros; de más a menos fuerte */
  var MARCAS = { simulacro: "Simulacro disponible", nuevo: "Nuevo", actualizado: "Actualizado" };
  var ORDEN_MARCA = ["simulacro", "nuevo", "actualizado"];
  var VENTANA = 14;          /* días que dura un indicador */
  var RECIENTE = 7;          /* una «relevante» solo avisa al entrar si tiene menos de 7 días */

  var tiene = function (o, k) { return !!o && Object.prototype.hasOwnProperty.call(o, k); };
  var esObj = function (v) { return !!v && typeof v === "object" && !Array.isArray(v); };
  var pad = function (n) { return (n < 10 ? "0" : "") + n; };
  function parseDia(s) { var m = /^(\d{4})-(\d\d)-(\d\d)$/.exec(String(s || "")); return m ? new Date(+m[1], +m[2] - 1, +m[3]) : null; }
  function clave(d) { return d.getFullYear() + "-" + pad(d.getMonth() + 1) + "-" + pad(d.getDate()); }
  function diaValido(s) { var d = parseDia(s); return !!d && clave(d) === s; }
  function sumar(k, dias) { var d = parseDia(k); d.setDate(d.getDate() + dias); return clave(d); }
  function difDias(a, b) { return Math.round((parseDia(a) - parseDia(b)) / 864e5); }
  var ID_OK = /^[a-z0-9][a-z0-9-]{1,63}$/;
  var SEMVER = /^(0|[1-9]\d*)\.(0|[1-9]\d*)\.(0|[1-9]\d*)$/;
  function compararVersion(a, b) {
    var x = String(a).split(".").map(Number), y = String(b).split(".").map(Number);
    for (var i = 0; i < 3; i++) if (x[i] !== y[i]) return x[i] < y[i] ? -1 : 1;
    return 0;
  }
  /* un enlace del sitio, relativo a la raíz («app/#/unidad/gest3», «gest3/simulacro/»): ni otros dominios ni «..» */
  function enlaceOk(h) { return typeof h === "string" && /^[a-z0-9][a-z0-9._\-\/]*(#\/[a-z0-9\-\/]*)?$/i.test(h) && h.indexOf("..") < 0 && h.indexOf("//") < 0; }
  function texto(s, max) { return typeof s === "string" && s.trim() !== "" && s.length <= max; }

  /* ---------- validar la fuente: devuelve la lista de errores ([] = vale) ----------
     ctx (opcional): { asignaturas: [ids], unidades: [ids] } para comprobar que existen en la app. */
  function errores(j, ctx) {
    var out = [];
    if (!esObj(j)) return ["no es un objeto"];
    if (j.v !== V) out.push("v debe ser " + V);
    var vers = {};
    if (!Array.isArray(j.versiones) || !j.versiones.length) out.push("faltan versiones");
    else j.versiones.forEach(function (x, i) {
      var p = "versiones[" + i + "]";
      if (!esObj(x) || !SEMVER.test(x.version)) { out.push(p + ": versión X.Y.Z"); return; }
      if (vers[x.version]) out.push(p + ": versión repetida " + x.version);
      vers[x.version] = x;
      if (!texto(x.nombre, 60)) out.push(p + ": nombre");
      if (!diaValido(x.fecha)) out.push(p + ": fecha");
      if (!texto(x.resumen, 280)) out.push(p + ": resumen");
      if (x.retroactiva != null && typeof x.retroactiva !== "boolean") out.push(p + ": retroactiva");
      if (x.commit != null && !/^[0-9a-f]{7,40}$/.test(x.commit)) out.push(p + ": commit");
      /* de la más nueva a la más vieja, con fechas que no retroceden */
      var ant = j.versiones[i - 1];
      if (i > 0 && esObj(ant) && SEMVER.test(ant.version) && (compararVersion(ant.version, x.version) <= 0 || ant.fecha < x.fecha)) out.push(p + ": fuera de orden");
    });
    if (!Array.isArray(j.entradas)) { out.push("faltan entradas"); return out; }
    var ids = {}, asig = ctx && ctx.asignaturas, unis = ctx && ctx.unidades;
    j.entradas.forEach(function (e, i) {
      var p = "entradas[" + i + "]" + (esObj(e) && e.id ? " (" + e.id + ")" : "");
      if (!esObj(e)) { out.push(p + ": no es un objeto"); return; }
      if (!ID_OK.test(e.id || "")) out.push(p + ": id (minúsculas, cifras y guiones)");
      else if (ids[e.id]) out.push(p + ": id repetido"); else ids[e.id] = 1;
      if (!texto(e.titulo, 90)) out.push(p + ": título (hasta 90)");
      if (!texto(e.resumen, 240)) out.push(p + ": resumen (hasta 240)");
      if (e.detalle != null && !texto(e.detalle, 2000)) out.push(p + ": detalle");
      if (!diaValido(e.fecha)) out.push(p + ": fecha");
      if (!tiene(CATEGORIAS, e.categoria)) out.push(p + ": categoría");
      if (IMPORTANCIAS.indexOf(e.importancia) < 0) out.push(p + ": importancia");
      if (e.estado !== "publicado" && e.estado !== "borrador") out.push(p + ": estado publicado o borrador");
      if (e.version != null && !tiene(vers, e.version)) out.push(p + ": versión desconocida");
      if (e.caduca != null && !(diaValido(e.caduca) && e.caduca >= e.fecha)) out.push(p + ": caduca (fecha igual o posterior)");
      if (e.marca != null && !tiene(MARCAS, e.marca)) out.push(p + ": marca nuevo, actualizado o simulacro");
      if (e.marca != null && !(Array.isArray(e.unidades) && e.unidades.length) && !(Array.isArray(e.asignaturas) && e.asignaturas.length)) out.push(p + ": una marca necesita unidad o asignatura");
      ["asignaturas", "unidades"].forEach(function (k) {
        if (e[k] == null) return;
        if (!Array.isArray(e[k]) || !e[k].length || !e[k].every(function (x) { return typeof x === "string" && x; })) { out.push(p + ": " + k); return; }
        var ok = k === "asignaturas" ? asig : unis;
        if (ok) e[k].forEach(function (x) { if (ok.indexOf(x) < 0) out.push(p + ": " + k + " desconocida " + x); });
      });
      if (e.enlace != null && !(esObj(e.enlace) && enlaceOk(e.enlace.href) && texto(e.enlace.texto, 40))) out.push(p + ": enlace {href, texto}");
      if (e.imagen != null && !(esObj(e.imagen) && enlaceOk(e.imagen.src) && /\.(png|jpe?g|webp|avif|svg)$/i.test(e.imagen.src) && texto(e.imagen.alt, 200))) out.push(p + ": imagen {src, alt}");
      if (e.commit != null && !/^[0-9a-f]{7,40}$/.test(e.commit)) out.push(p + ": commit");
    });
    return out;
  }
  function valida(j, ctx) { return errores(j, ctx).length === 0; }

  /* ---------- lo que se ve ---------- */
  var peso = function (e) { return IMPORTANCIAS.indexOf(e.importancia); };
  /* publicadas y ya en su fecha, de la más nueva a la más vieja (el mismo día, la más importante antes) */
  function publicadas(j, hoy) {
    return (j && Array.isArray(j.entradas) ? j.entradas : []).filter(function (e) { return e && e.estado === "publicado" && diaValido(e.fecha) && e.fecha <= hoy; })
      .sort(function (a, b) { return a.fecha < b.fecha ? 1 : a.fecha > b.fecha ? -1 : peso(b) - peso(a); });
  }
  function versionActual(j) { var v = j && Array.isArray(j.versiones) ? j.versiones[0] : null; return v && SEMVER.test(v.version) ? v : null; }
  /* la versión vigente el día de una entrada (la última publicada hasta ese día) */
  function versionDe(j, e) {
    if (e.version) return e.version;
    var v = (j.versiones || []).filter(function (x) { return x.fecha <= e.fecha; })[0];
    return v ? v.version : null;
  }

  /* ---------- estado de lectura (robusto a datos rotos: lo que no se entiende, se ignora) ---------- */
  function fechas(o) {
    var r = {}; if (!esObj(o)) return r;
    for (var k in o) if (tiene(o, k) && ID_OK.test(k) && diaValido(o[k])) r[k] = o[k];
    return r;
  }
  function estadoLimpio(raw) {
    var o = esObj(raw) && raw.v === V ? raw : {};
    return { v: V, desde: diaValido(o.desde) ? o.desde : null, leidas: fechas(o.leidas), cerradas: fechas(o.cerradas) };
  }
  /* la primera vez: desde hoy. Lo de antes de la llegada no cuenta como «sin leer» si es informativo
     o tiene más de VENTANA días: así una instalación nueva no amanece con el historial entero pendiente. */
  function estrenar(est, hoy) { var e = estadoLimpio(est); if (!e.desde) e.desde = hoy; return e; }
  function sinLeer(e, est, hoy) {
    if (tiene(est.leidas, e.id)) return false;
    var d = est.desde || hoy;
    if (e.fecha < d && (e.importancia === "informativa" || difDias(d, e.fecha) > VENTANA)) return false;
    return true;
  }
  function noLeidas(lista, est, hoy) { est = estadoLimpio(est); return lista.filter(function (e) { return sinLeer(e, est, hoy); }); }
  /* el aviso al entrar: sin leer, sin cerrar, sin caducar, y que lo merezca. La más importante primero. */
  function paraAviso(lista, est, hoy) {
    est = estadoLimpio(est);
    return lista.filter(function (e) {
      if (!sinLeer(e, est, hoy) || tiene(est.cerradas, e.id)) return false;
      if (e.caduca && e.caduca < hoy) return false;
      var p = peso(e);
      return p >= 2 || (p === 1 && difDias(hoy, e.fecha) <= RECIENTE);
    }).sort(function (a, b) { return peso(b) - peso(a) || (a.fecha < b.fecha ? 1 : a.fecha > b.fecha ? -1 : 0); });
  }
  /* indicadores: { unidades: {id: marca}, asignaturas: {id: marca} }. Una unidad con marca también marca su asignatura
     (unidadAsig: {unidad: asignatura}). Solo entradas con «marca», sin leer y de los últimos VENTANA días. */
  function indicadores(lista, est, hoy, unidadAsig) {
    est = estadoLimpio(est);
    var out = { unidades: {}, asignaturas: {} };
    var poner = function (o, k, m) { if (!o[k] || ORDEN_MARCA.indexOf(m) < ORDEN_MARCA.indexOf(o[k])) o[k] = m; };
    lista.forEach(function (e) {
      if (!e.marca || !sinLeer(e, est, hoy)) return;
      var d = difDias(hoy, e.fecha); if (d < 0 || d >= VENTANA) return;
      (e.unidades || []).forEach(function (u) { poner(out.unidades, u, e.marca); if (unidadAsig && unidadAsig[u]) poner(out.asignaturas, unidadAsig[u], e.marca); });
      (e.asignaturas || []).forEach(function (s) { poner(out.asignaturas, s, e.marca); });
    });
    return out;
  }
  /* marcar leídas o cerrar el aviso: devuelven un estado nuevo (no tocan el recibido) */
  function marcar(est, ids, hoy) { var e = estadoLimpio(est); (ids || []).forEach(function (id) { if (ID_OK.test(id) && !tiene(e.leidas, id)) e.leidas[id] = hoy; }); return e; }
  function cerrar(est, ids, hoy) { var e = estadoLimpio(est); (ids || []).forEach(function (id) { if (ID_OK.test(id) && !tiene(e.cerradas, id)) e.cerradas[id] = hoy; }); return e; }
  /* visitar una unidad (o una asignatura) cuenta como ver sus novedades con indicador */
  function deVisita(lista, tipo, id) {
    return lista.filter(function (e) { return e.marca && (tipo === "unidad" ? (e.unidades || []).indexOf(id) >= 0 : !(e.unidades && e.unidades.length) && (e.asignaturas || []).indexOf(id) >= 0); }).map(function (e) { return e.id; });
  }

  /* ---------- historial: filtros, buscador y agrupación por versión ---------- */
  function plano(s) { return String(s || "").toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g, ""); }
  function filtrar(lista, f, unidadAsig) {
    f = f || {};
    var q = plano(f.q).trim().split(/\s+/).filter(Boolean);
    return lista.filter(function (e) {
      if (f.categoria && e.categoria !== f.categoria) return false;
      if (f.asignatura) {
        var ss = (e.asignaturas || []).concat((e.unidades || []).map(function (u) { return unidadAsig && unidadAsig[u]; }));
        if (ss.indexOf(f.asignatura) < 0) return false;
      }
      if (!q.length) return true;
      var t = plano([e.titulo, e.resumen, e.detalle, CATEGORIAS[e.categoria] && CATEGORIAS[e.categoria].nombre, e.version].join(" "));
      return q.every(function (w) { return t.indexOf(w) >= 0; });
    });
  }
  /* [{ version: {…} | null, secciones: [{ id, nombre, entradas }] }], de la versión más nueva a la más vieja.
     Una entrada sin versión cae en la vigente su día; lo anterior a la primera, en el grupo null («antes de la 1.0.0»). */
  function agrupar(j, lista) {
    var grupos = (j.versiones || []).map(function (v) { return { version: v, entradas: [] }; }), antes = { version: null, entradas: [] };
    lista.forEach(function (e) {
      var v = versionDe(j, e), g = grupos.filter(function (x) { return x.version.version === v; })[0];
      (g || antes).entradas.push(e);
    });
    return grupos.concat([antes]).filter(function (g) { return g.entradas.length; }).map(function (g) {
      return { version: g.version, secciones: SECCIONES.map(function (s) {
        return { id: s[0], nombre: s[1], entradas: g.entradas.filter(function (e) { return CATEGORIAS[e.categoria].seccion === s[0]; }) };
      }).filter(function (s) { return s.entradas.length; }) };
    });
  }

  return { V: V, IMPORTANCIAS: IMPORTANCIAS, IMPORTANCIA_TXT: IMPORTANCIA_TXT, CATEGORIAS: CATEGORIAS, SECCIONES: SECCIONES, MARCAS: MARCAS, VENTANA: VENTANA, RECIENTE: RECIENTE,
    errores: errores, valida: valida, compararVersion: compararVersion, enlaceOk: enlaceOk, diaValido: diaValido, sumar: sumar,
    publicadas: publicadas, versionActual: versionActual, versionDe: versionDe,
    estadoLimpio: estadoLimpio, estrenar: estrenar, sinLeer: sinLeer, noLeidas: noLeidas, paraAviso: paraAviso, indicadores: indicadores,
    marcar: marcar, cerrar: cerrar, deVisita: deVisita, plano: plano, filtrar: filtrar, agrupar: agrupar };
});
