/* Corte · lógica pura de la app (sin DOM): fechas, eventos, cuenta atrás, horas, progreso y planta.
   En el navegador: window.CorteLogica. En Node: module.exports (tests/app.test.mjs). */
(function (root, f) { var api = f(); if (typeof module === "object" && module.exports) module.exports = api; else root.CorteLogica = api; })(typeof self !== "undefined" ? self : this, function () {
  "use strict";
  var DIAS = ["domingo", "lunes", "martes", "miércoles", "jueves", "viernes", "sábado"];
  var MESES = ["enero", "febrero", "marzo", "abril", "mayo", "junio", "julio", "agosto", "septiembre", "octubre", "noviembre", "diciembre"];
  var pad = function (n) { return (n < 10 ? "0" : "") + n; };
  var may = function (s) { return s.charAt(0).toUpperCase() + s.slice(1); };

  /* en qué diapositiva está algo, listo para enseñar: «8» → «diap. 8»; largo: «diapositiva 8», «10 y 11» → «diapositivas 10 y 11».
     Lo que no empieza por número («bloque 1», «U1, diapositiva 3») va tal cual: no es un número de diapositiva. Sin dato, "". */
  function diapositiva(v, largo) {
    var s = String(v == null ? "" : v).trim();
    if (!/^\d/.test(s)) return s;
    return (largo ? (/\d\D+\d/.test(s) ? "diapositivas " : "diapositiva ") : "diap. ") + s;
  }

  function escapar(s) {
    return String(s == null ? "" : s).replace(/[&<>"']/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]; });
  }
  /* «ingles» en la agenda es «ing» en el sistema de diseño */
  function sid(a) { return a === "ingles" ? "ing" : a; }
  function clave(d) { return d.getFullYear() + "-" + pad(d.getMonth() + 1) + "-" + pad(d.getDate()); }
  function parseDia(s) {
    var m = /^(\d{4})-(\d\d)-(\d\d)$/.exec(String(s || ""));
    return m ? new Date(+m[1], +m[2] - 1, +m[3]) : null;
  }
  function hm(s) { var p = String(s).split(":"); return [+p[0], +p[1]]; }
  function soloDia(d) { return new Date(d.getFullYear(), d.getMonth(), d.getDate()); }
  function difDias(a, b) { return Math.round((soloDia(a) - soloDia(b)) / 864e5); }

  /* La hora real. ?hoy=AAAA-MM-DD cambia el día (conserva la hora real); ?hoy=AAAA-MM-DDTHH:MM fija también la hora. */
  function ahoraDesde(search, real) {
    real = real || new Date();
    var m = /[?&]hoy=(\d{4})-(\d\d)-(\d\d)(?:T(\d\d):(\d\d))?/.exec(search || "");
    if (!m) return real;
    var d = new Date(+m[1], +m[2] - 1, +m[3], m[4] != null ? +m[4] : real.getHours(), m[5] != null ? +m[5] : real.getMinutes(), m[4] != null ? 0 : real.getSeconds());
    return isNaN(d) ? real : d;
  }
  /* desplazamiento fijo entre la hora simulada y la real, para que el reloj siga andando */
  function reloj(search) {
    var base = ahoraDesde(search, new Date()), off = base - new Date();
    return function () { return new Date(Date.now() + off); };
  }

  /* primera clase de esa asignatura ese día de la semana («14:45»), o null */
  function inicioClase(horario, s, d) {
    var dow = d.getDay(), best = null;
    (horario || []).forEach(function (h) { if (h.dia === dow && sid(h.asig) === s && (!best || h.inicio < best)) best = h.inicio; });
    return best;
  }

  /* eventos de la agenda con asignatura normalizada, fecha y vencimiento */
  /* la nota de un evento tal como la ve el estudiante: sin apuntes internos («confirmado por el usuario el …»),
     sin puntos dobles y terminada en punto. Quien la pinta no añade otro punto. */
  function notaVisible(t) {
    t = String(t || "").replace(/[,;]?\s*[^,.;()]*\bpor (?:el|la) usuari[oa]\b[^.;]*/gi, "").replace(/\s+/g, " ").replace(/\s+([.,;)])/g, "$1").replace(/\.{2,}/g, ".").trim();
    if (!t) return "";
    return /[.!?…]$/.test(t) ? t : t + ".";
  }
  function prepararEventos(agenda) {
    var horario = agenda && agenda.horario || [];
    return ((agenda && agenda.eventos) || []).map(function (e) {
      var o = {}; for (var k in e) if (Object.prototype.hasOwnProperty.call(e, k)) o[k] = e[k];
      o.s = sid(e.asig); o.date = parseDia(e.fecha);
      if (typeof o.nota === "string") { o.nota = notaVisible(o.nota); if (!o.nota) delete o.nota; }
      if (!o.date) return null;
      if (e.cierre) { var c = e.cierre.split("T"), dd = parseDia(c[0]), t = hm(c[1]); o.due = new Date(dd.getFullYear(), dd.getMonth(), dd.getDate(), t[0], t[1]); }
      else if (e.hora) { var t2 = hm(e.hora); o.due = new Date(o.date.getFullYear(), o.date.getMonth(), o.date.getDate(), t2[0], t2[1]); }
      else { var cs = inicioClase(horario, o.s, o.date) || "14:45", t3 = hm(cs); o.due = new Date(o.date.getFullYear(), o.date.getMonth(), o.date.getDate(), t3[0], t3[1]); o.claseHora = cs; }
      return o;
    }).filter(Boolean);
  }

  /* sigue por delante: un examen, un oral o un recordatorio tuyo, hasta que acaba su día (el mismo día aún es «próximo»); una entrega, hasta su hora de cierre */
  function sigue(e, n) {
    return e.tipo === "examen" || e.tipo === "oral" || e.tipo === "recordatorio" ? clave(e.date) >= clave(n) : e.due > n;
  }
  /* lo urgente: entregas, exámenes y orales que no han vencido y no están tachados, del más cercano al más lejano */
  function pendientes(evs, hechas, n) {
    hechas = hechas || {};
    return evs.filter(function (e) { return sigue(e, n) && !hechas[e.id]; }).sort(function (a, b) { return a.due - b.due; });
  }

  /* próximo examen: los de la agenda y las fechas de examen de las unidades (sin repetir unidad) */
  function proximoExamen(evs, unidades, horario, n) {
    var lista = evs.filter(function (e) { return e.tipo === "examen" || e.tipo === "oral"; });
    (unidades || []).forEach(function (u) {
      if (!u.fecha || lista.some(function (e) { return enUnidad(e, u.id); })) return;
      var d = parseDia(u.fecha); if (!d) return;
      var cs = inicioClase(horario, u.s, d) || "14:45", t = hm(cs);
      lista.push({ id: "unidad-" + u.id, tipo: "examen", s: u.s, unidad: u.id, titulo: "Examen · " + u.tema, fecha: u.fecha, date: d,
        due: new Date(d.getFullYear(), d.getMonth(), d.getDate(), t[0], t[1]), claseHora: cs });
    });
    return lista.filter(function (e) { return sigue(e, n); }).sort(function (a, b) { return a.due - b.due; })[0] || null;
  }

  /* «3 d 4 h», «2 h 05 min» (corta) o «02:05:09»; «cerrado» si ya pasó */
  function cuentaAtras(ms, corta) {
    if (!(ms > 0)) return "cerrado";
    var s = Math.floor(ms / 1000), d = Math.floor(s / 86400), h = Math.floor(s % 86400 / 3600), m = Math.floor(s % 3600 / 60), sec = s % 60;
    if (d > 0) return d + " d " + h + " h";
    if (corta) return h + " h " + pad(m) + " min";
    return pad(h) + ":" + pad(m) + ":" + pad(sec);
  }
  /* la cuenta atrás de un examen, sin agobiar: días hasta las últimas 24 h («Faltan 9 días»); solo entonces horas y minutos.
     dias = días de calendario hasta el examen. Devuelve { partes: [[valor, unidad]], texto } */
  function faltan(ms, dias) {
    ms = Math.max(0, +ms || 0);
    if (ms >= 864e5) { var d = Math.max(1, Math.round(+dias) || Math.floor(ms / 864e5)); return { partes: [[String(d), d === 1 ? "día" : "días"]], texto: "Faltan " + d + (d === 1 ? " día" : " días") }; }
    var s = Math.floor(ms / 1000), h = Math.floor(s / 3600), m = Math.floor(s % 3600 / 60);
    return { partes: [[pad(h), "h"], [pad(m), "min"]], texto: ms > 0 ? "Faltan " + h + " h " + pad(m) + " min" : "Es ahora" };
  }
  /* las tres casillas del LCD: horas, minutos y segundos; con un día o más, días, horas y minutos */
  function partes(ms) {
    var s = Math.max(0, Math.floor(ms / 1000));
    if (s >= 86400) return [[String(Math.floor(s / 86400)), "d"], [pad(Math.floor(s % 86400 / 3600)), "h"], [pad(Math.floor(s % 3600 / 60)), "m"]];
    return [[pad(Math.floor(s / 3600)), "h"], [pad(Math.floor(s % 3600 / 60)), "m"], [pad(s % 60), "s"]];
  }
  /* 24 h → 12 h: «14:45» → «2:45 p. m.» (corta: «2:45 pm») */
  function h12(t, corta) {
    var p = hm(t), h = p[0] % 12 || 12, pm = p[0] >= 12;
    return h + ":" + pad(p[1]) + (corta ? (pm ? " pm" : " am") : (pm ? " p. m." : " a. m."));
  }
  function h12r(a, b) {
    var pa = hm(a)[0] >= 12, pb = hm(b)[0] >= 12;
    return pa === pb ? h12(a).replace(/ [ap]\. m\.$/, "") + "–" + h12(b) : h12(a) + "–" + h12(b);
  }
  /* una hora suelta según el formato elegido: «24», «12» o «ambas» */
  function hora(t, fmt) { return fmt === "12" ? h12(t, true) : fmt === "ambas" ? t + " (" + h12(t, true) + ")" : t; }
  function rango(a, b, fmt) { return fmt === "12" ? h12r(a, b) : fmt === "ambas" ? a + "–" + b + " (" + h12r(a, b) + ")" : a + "–" + b; }
  function formatoValido(f) { return f === "24" || f === "12" || f === "ambas" ? f : "ambas"; }

  function diaRelativo(d, n) {
    var k = difDias(d, n);
    return k === 0 ? "Hoy" : k === 1 ? "Mañana" : k === -1 ? "Ayer" : may(DIAS[d.getDay()]) + " " + d.getDate();
  }
  function fechaLarga(d) { return DIAS[d.getDay()] + " " + d.getDate() + " de " + MESES[d.getMonth()]; }

  /* los próximos cinco días de clase (lunes a viernes) empezando hoy: así un viernes ya enseña lo que viene */
  function semana(n) {
    var out = [], d = new Date(n.getFullYear(), n.getMonth(), n.getDate());
    while (out.length < 5) { var w = d.getDay(); if (w !== 0 && w !== 6) out.push(new Date(d)); d.setDate(d.getDate() + 1); }
    return out;
  }

  var TIPO = { "festivo": "Festivo", "no-lectivo": "Sin clase", "sin-clases": "Sin clases", "inicio": "Empieza el curso", "fin": "Último día de clase", "fin-trimestre": "Fin de trimestre", "recuperaciones": "Recuperaciones", "practicas": "Prácticas en empresa", "notas": "Entrega de notas", "reclamaciones": "Reclamaciones" };
  function infoDia(cal, evs, k) {
    var tipos = [], notas = [], ev = [];
    (cal || []).forEach(function (c) {
      if (c.fecha ? c.fecha === k : (k >= c.desde && k <= c.hasta)) { tipos.push(c.tipo); notas.push(c.nota || TIPO[c.tipo] || c.tipo); }
    });
    (evs || []).forEach(function (e) { if (e.fecha === k) ev.push(e); });
    var cls = [];
    if (tipos.indexOf("festivo") >= 0) cls.push("es-festivo");
    if (tipos.indexOf("no-lectivo") >= 0 || tipos.indexOf("sin-clases") >= 0) cls.push("es-sinclase");
    if (tipos.indexOf("practicas") >= 0) cls.push("es-practicas");
    if (tipos.indexOf("recuperaciones") >= 0) cls.push("es-recuperacion");
    if (["inicio", "fin", "fin-trimestre", "notas", "reclamaciones"].some(function (x) { return tipos.indexOf(x) >= 0; })) cls.push("es-clave");
    return { tipos: tipos, notas: notas, evs: ev, cls: cls };
  }

  /* cuántos bloques dominados de una unidad. Lee lo guardado en tsapc:v2 y, si la página de repaso
     ha seguido escribiendo en su clave antigua, también eso (gana el mayor). Nunca pasa del total. */
  function progreso(total, dominadosV2, crudoAntiguo) {
    var a = Array.isArray(dominadosV2) ? dominadosV2.length : 0, b = 0;
    if (typeof crudoAntiguo === "string") {
      try { var o = JSON.parse(crudoAntiguo); if (o && typeof o === "object" && o.done && typeof o.done === "object") b = Object.keys(o.done).filter(function (k) { return o.done[k]; }).length; } catch (_) {}
    }
    var hechos = Math.min(Math.max(a, b), total > 0 ? total : 0);
    return { hechos: hechos, total: total > 0 ? total : 0, pct: total > 0 ? Math.round(hechos / total * 100) : 0 };
  }

  /* planta: un día por cada día con algo tachado. Devuelve la lista nueva (no muta la recibida). */
  function planta(dias, k, hayHecha) {
    var l = Array.isArray(dias) ? dias.filter(function (x) { return typeof x === "string"; }) : [];
    var i = l.indexOf(k);
    if (hayHecha && i < 0) l.push(k);
    if (!hayHecha && i >= 0) l.splice(i, 1);
    return l;
  }

  /* la forma de la planta según los días con algo hecho: hojas (hasta 13), después un botón y, pasados 26, una flor. Sin niveles. */
  function formaPlanta(nd) { nd = +nd || 0; return nd <= 13 ? "hojas" : nd <= 26 ? "boton" : "flor"; }

  var NUM = ["ninguna", "una", "dos", "tres", "cuatro", "cinco", "seis"];
  /* el examen (u oral) de hoy, aunque su hora ya haya pasado */
  function examenDeHoy(evs, n) {
    var k = clave(n);
    return (evs || []).filter(function (e) { return (e.tipo === "examen" || e.tipo === "oral") && e.fecha === k; })[0] || null;
  }
  function resumenHoy(evs, hechas, n, ex) {
    var k = clave(n), hoy = evs.filter(function (e) { return e.tipo === "entrega" && e.fecha === k; });
    var quedan = hoy.filter(function (e) { return !(hechas || {})[e.id]; }).length;
    var a = quedan ? "Hoy, " + (quedan === 1 ? "una entrega" : (NUM[quedan] || quedan) + " entregas") + "." : (hoy.length ? "Hoy, todo entregado." : "Hoy, sin entregas.");
    /* el mismo examen que la tarjeta y los avisos: si hay uno hoy (aunque ya haya empezado), ese */
    var deHoy = examenDeHoy(evs, n); if (deHoy) ex = deHoy;
    if (!ex) return a;
    var dd = difDias(ex.date, n), r = diaRelativo(ex.date, n);
    return a + " " + (dd === 0 ? "Hoy toca examen." : dd > 7 ? may(DIAS[ex.date.getDay()]) + " " + ex.date.getDate() + " de " + MESES[ex.date.getMonth()] + ", examen." : r + ", examen.");
  }

  /* ---------- colección de temas dominados (Mi mesa · tsapc:v2 › personal.coleccion) ----------
     {<unidad>: {desde:"AAAA-MM-DD", ultimo:"AAAA-MM-DD", vista:bool}}. Nunca se borra nada: solo se añade o se refresca. */
  function coleccionLimpia(c) {
    var out = {}; if (!c || typeof c !== "object" || Array.isArray(c)) return out;
    for (var k in c) if (Object.prototype.hasOwnProperty.call(c, k) && c[k] && typeof c[k] === "object" && /^\d{4}-\d{2}-\d{2}$/.test(c[k].desde)) {
      out[k] = { desde: c[k].desde, ultimo: /^\d{4}-\d{2}-\d{2}$/.test(c[k].ultimo) ? c[k].ultimo : c[k].desde, vista: c[k].vista === true };
    }
    return out;
  }
  /* añade las unidades al 100 % que falten; devuelve {col, nuevas:[ids]} */
  function estampar(col, completas, hoy) {
    var c = coleccionLimpia(col), nuevas = [];
    (completas || []).forEach(function (id) { if (!c[id]) { c[id] = { desde: hoy, ultimo: hoy, vista: false }; nuevas.push(id); } });
    return { col: c, nuevas: nuevas };
  }
  /* se ha repasado algo de la unidad: recupera el color (solo si ya está en la colección) */
  function refrescar(col, id, hoy) {
    var c = coleccionLimpia(col); if (c[id] && c[id].ultimo < hoy) c[id].ultimo = hoy; return c;
  }
  function marcarVistas(col) { var c = coleccionLimpia(col); for (var k in c) c[k].vista = true; return c; }
  /* 0 = viva (menos de 7 días), 1 = algo pálida (7–13), 2 = pálida (14–29), 3 = muy pálida (30 o más). Nunca desaparece. */
  function palidez(entrada, hoy) {
    if (!entrada) return 0;
    var d = difDias(parseDia(hoy), parseDia(entrada.ultimo));
    return d >= 30 ? 3 : d >= 14 ? 2 : d >= 7 ? 1 : 0;
  }

  /* ---------- la agenda que llega: se comprueba antes de usarla ----------
     Si llega bien, se guarda como «última buena» (AGENDA_KEY); si no (sin red, JSON roto o eventos mal hechos), se usa esa copia. */
  var AGENDA_KEY = "tsapc:agenda-valida";
  /* «2026-02-30» no es una fecha: se comprueba que el día existe */
  function diaValido(s) { var d = parseDia(s); return !!d && clave(d) === s; }
  function horaValida(s) { var m = /^(\d\d):(\d\d)$/.exec(String(s)); return !!m && +m[1] < 24 && +m[2] < 60; }
  /* qué entra de cada unidad en un examen. unidades:[...] y alcance:{<unidad>: {tema: n, entra: "completo" | "parte", hasta?: texto}}.
     Una parte sin «hasta» sale «por confirmar»; para fijar el límite basta con escribir «hasta» (p. ej. "la diapositiva 45"). */
  function enUnidad(e, u) { return !!e && (e.unidad === u || (Array.isArray(e.unidades) && e.unidades.indexOf(u) >= 0)); }
  function alcanceOk(e) {
    if (e.unidades != null && !(Array.isArray(e.unidades) && e.unidades.length && e.unidades.every(function (u) { return typeof u === "string" && u; }))) return false;
    if (e.alcance == null) return true;
    var a = e.alcance; if (typeof a !== "object" || Array.isArray(a)) return false;
    var ks = Object.keys(a); if (!ks.length) return false;
    return ks.every(function (u) {
      var x = a[u];
      return enUnidad(e, u) && x && typeof x === "object" && typeof x.tema === "number" && x.tema > 0 && x.tema % 1 === 0 &&
        (x.entra === "completo" ? x.hasta == null : x.entra === "parte" && (x.hasta == null || (typeof x.hasta === "string" && x.hasta.trim() !== "")));
    });
  }
  function alcanceDe(e) {
    var a = e && e.alcance; if (!a || typeof a !== "object") return [];
    var orden = Array.isArray(e.unidades) ? e.unidades : Object.keys(a);
    return orden.filter(function (u) { return a[u] && typeof a[u] === "object"; }).map(function (u) { return { unidad: u, tema: a[u].tema, entra: a[u].entra, hasta: a[u].hasta || null }; });
  }
  /* en la cabecera de un repaso o simulacro: «entra completo» / «entra solo una parte de este tema (por confirmar)» */
  function alcanceUnidad(e, u) {
    var x = alcanceDe(e).filter(function (y) { return y.unidad === u; })[0];
    if (!x) return "";
    return x.entra === "completo" ? "entra completo" : "entra solo una parte de este tema" + (x.hasta ? ": hasta " + x.hasta : " (por confirmar)");
  }
  /* en Hoy y en la agenda: «Tema 4 completo y parte del tema 5 (hasta dónde, por confirmar)» · «Temas 10 y 11 completos» */
  function alcanceResumen(e) {
    var xs = alcanceDe(e), out = [];
    var y = function (l) { return l.length > 1 ? l.slice(0, -1).join(", ") + " y " + l[l.length - 1] : l[0]; };
    var com = xs.filter(function (x) { return x.entra === "completo"; }).map(function (x) { return x.tema; });
    if (com.length) out.push((com.length === 1 ? "tema " : "temas ") + y(com) + (com.length === 1 ? " completo" : " completos"));
    xs.filter(function (x) { return x.entra === "parte"; }).forEach(function (x) {
      out.push(x.hasta ? "el tema " + x.tema + " hasta " + x.hasta : "parte del tema " + x.tema + " (hasta dónde, por confirmar)");
    });
    return out.length ? may(y(out)) : "";
  }
  function agendaValida(j) {
    if (!j || typeof j !== "object" || Array.isArray(j)) return false;
    if (!j.curso || typeof j.curso !== "object" || !diaValido(j.curso.inicio) || !diaValido(j.curso.fin)) return false;
    if (!Array.isArray(j.franjas) || !Array.isArray(j.horario) || !Array.isArray(j.calendario) || !Array.isArray(j.eventos)) return false;
    if (!j.calendario.every(function (c) { return c && typeof c.tipo === "string" && (c.fecha ? diaValido(c.fecha) : diaValido(c.desde) && diaValido(c.hasta)); })) return false;
    var ids = {};
    return j.eventos.every(function (e) {
      var ok = e && typeof e === "object" && typeof e.id === "string" && e.id && !ids[e.id] && typeof e.tipo === "string" && e.tipo &&
        typeof e.asig === "string" && e.asig && typeof e.titulo === "string" && e.titulo && diaValido(e.fecha) &&
        (e.hora == null || horaValida(e.hora)) && alcanceOk(e) &&
        (e.cierre == null || (typeof e.cierre === "string" && diaValido(e.cierre.split("T")[0]) && horaValida(e.cierre.split("T")[1])));
      if (ok) ids[e.id] = 1;
      return ok;
    });
  }
  /* red = lo que llegó (o null), guardada = el texto de la última buena (o null).
     Devuelve { agenda, origen: "red" | "copia" | null, guardar: texto a guardar o null } */
  function elegirAgenda(red, guardada) {
    if (agendaValida(red)) return { agenda: red, origen: "red", guardar: JSON.stringify(red) };
    var g = null; try { g = JSON.parse(guardada); } catch (_) {}
    return agendaValida(g) ? { agenda: g, origen: "copia", guardar: null } : { agenda: null, origen: null, guardar: null };
  }

  /* ---------- lo tuyo: fechas corregidas y recordatorios (tsapc:v2 › personal.fechas y personal.recordatorios) ----------
     Solo en este dispositivo. Una fecha corregida sustituye a la de la agenda para ese id; quitarla devuelve la de la agenda. */
  var ID_OK = /^[a-z0-9][a-z0-9-]{0,59}$/;
  function fechasLimpias(o) {
    var out = {}; if (!o || typeof o !== "object" || Array.isArray(o)) return out;
    for (var k in o) if (Object.prototype.hasOwnProperty.call(o, k) && ID_OK.test(k) && diaValido(o[k])) out[k] = o[k];
    return out;
  }
  /* la agenda con tus fechas puestas (no toca la recibida). El evento corregido lleva fechaAgenda (la original);
     si tenía cierre («hasta las 00:00 del día siguiente»), se mueve los mismos días. */
  function conFechas(agenda, fechas) {
    var f = fechasLimpias(fechas), o = {}, k;
    if (!agenda || typeof agenda !== "object") return agenda;
    for (k in agenda) if (Object.prototype.hasOwnProperty.call(agenda, k)) o[k] = agenda[k];
    o.eventos = (agenda.eventos || []).map(function (e) {
      if (!e || !Object.prototype.hasOwnProperty.call(f, e.id) || f[e.id] === e.fecha) return e;
      var c = {}; for (var x in e) if (Object.prototype.hasOwnProperty.call(e, x)) c[x] = e[x];
      c.fechaAgenda = e.fecha; c.fecha = f[e.id];
      if (typeof e.cierre === "string") {
        var p = e.cierre.split("T"), d = parseDia(p[0]);
        if (d) { d.setDate(d.getDate() + difDias(parseDia(c.fecha), parseDia(e.fecha))); c.cierre = clave(d) + "T" + p[1]; }
      }
      return c;
    });
    return o;
  }
  function recordatoriosLimpios(l) {
    var ids = {};
    return (Array.isArray(l) ? l : []).filter(function (r) {
      var ok = r && typeof r === "object" && typeof r.id === "string" && ID_OK.test(r.id) && !ids[r.id] && typeof r.titulo === "string" && r.titulo.trim() && diaValido(r.fecha) &&
        (r.asig == null || ID_OK.test(r.asig)) && (r.unidad == null || ID_OK.test(r.unidad));
      if (ok) ids[r.id] = 1;
      return ok;
    });
  }
  /* un recordatorio nuevo a partir de lo escrito: { titulo, fecha, asig?, unidad? }. null si falta el título o la fecha no vale. */
  function nuevoRecordatorio(d, id) {
    d = d || {};
    var t = String(d.titulo || "").replace(/\s+/g, " ").trim().slice(0, 80);
    if (!t || !diaValido(d.fecha)) return null;
    var r = { id: id, titulo: t, fecha: d.fecha };
    if (d.asig && ID_OK.test(d.asig)) r.asig = d.asig;
    if (d.unidad && ID_OK.test(d.unidad)) r.unidad = d.unidad;
    return recordatoriosLimpios([r]).length ? r : null;
  }
  /* los recordatorios con la misma forma que un evento: duran todo su día, como un examen */
  function prepararRecordatorios(l) {
    return recordatoriosLimpios(l).map(function (r) {
      var d = parseDia(r.fecha);
      return { id: r.id, tipo: "recordatorio", mio: true, titulo: r.titulo, fecha: r.fecha, date: d, due: new Date(d.getFullYear(), d.getMonth(), d.getDate(), 23, 59), s: r.asig ? sid(r.asig) : null, unidad: r.unidad || null };
    });
  }
  /* lo que viene: exámenes, orales, entregas y tus recordatorios que siguen por delante, por fecha */
  function proximas(evs, recs, n) {
    return (evs || []).concat(prepararRecordatorios(recs)).filter(function (e) { return sigue(e, n); })
      .sort(function (a, b) { return a.fecha < b.fecha ? -1 : a.fecha > b.fecha ? 1 : a.due - b.due; });
  }

  /* ---------- calendario .ics (RFC 5545) para importarlo en el móvil ----------
     items: [{ uid, titulo, fecha: "AAAA-MM-DD", hora?: "HH:MM", nota? }]. Sin hora, evento de día entero; con hora, a esa hora local.
     Líneas terminadas en CRLF y plegadas a 75 octetos; comas, puntos y comas y barras escapados. El uid es estable: reimportar no inventa otro. */
  function icsTexto(s) { return String(s == null ? "" : s).replace(/\\/g, "\\\\").replace(/;/g, "\\;").replace(/,/g, "\\,").replace(/\r?\n/g, "\\n"); }
  function plegar(linea) {
    var out = [], cur = "", n = 0;
    for (var i = 0; i < linea.length; i++) {
      var c = linea.charAt(i), cc = linea.charCodeAt(i);
      if (cc >= 0xd800 && cc <= 0xdbff && i + 1 < linea.length) c += linea.charAt(++i);   /* un emoji no se parte */
      var b = c.length === 2 ? 4 : cc < 0x80 ? 1 : cc < 0x800 ? 2 : 3;
      if (n + b > 75) { out.push(cur); cur = " "; n = 1; }
      cur += c; n += b;
    }
    out.push(cur);
    return out.join("\r\n");
  }
  function calendarioIcs(items, sello) {
    var st = sello.toISOString().replace(/\.\d+/, "").replace(/[-:]/g, ""), ls = ["BEGIN:VCALENDAR", "VERSION:2.0", "PRODID:-//Enfoque//Agenda//ES", "CALSCALE:GREGORIAN", "METHOD:PUBLISH", "X-WR-CALNAME:Enfoque"];
    (items || []).forEach(function (it) {
      if (!it || !it.uid || !diaValido(it.fecha)) return;
      var f = it.fecha.replace(/-/g, ""), sig = parseDia(it.fecha); sig.setDate(sig.getDate() + 1);
      ls.push("BEGIN:VEVENT", "UID:" + icsTexto(it.uid), "DTSTAMP:" + st);
      if (it.hora && horaValida(it.hora)) ls.push("DTSTART:" + f + "T" + it.hora.replace(":", "") + "00");
      else ls.push("DTSTART;VALUE=DATE:" + f, "DTEND;VALUE=DATE:" + clave(sig).replace(/-/g, ""));
      ls.push("SUMMARY:" + icsTexto(it.titulo));
      if (it.nota) ls.push("DESCRIPTION:" + icsTexto(it.nota));
      ls.push("END:VEVENT");
    });
    ls.push("END:VCALENDAR");
    return ls.map(plegar).join("\r\n") + "\r\n";
  }

  return { DIAS: DIAS, MESES: MESES, TIPO: TIPO, pad: pad, may: may, escapar: escapar, sid: sid, clave: clave, parseDia: parseDia, hm: hm, difDias: difDias,
    ahoraDesde: ahoraDesde, reloj: reloj, inicioClase: inicioClase, prepararEventos: prepararEventos, pendientes: pendientes, sigue: sigue, proximoExamen: proximoExamen,
    cuentaAtras: cuentaAtras, partes: partes, faltan: faltan, h12: h12, h12r: h12r, hora: hora, rango: rango, formatoValido: formatoValido, diaRelativo: diaRelativo, fechaLarga: fechaLarga,
    semana: semana, infoDia: infoDia, progreso: progreso, planta: planta, formaPlanta: formaPlanta, resumenHoy: resumenHoy, examenDeHoy: examenDeHoy, notaVisible: notaVisible,
    coleccionLimpia: coleccionLimpia, estampar: estampar, refrescar: refrescar, marcarVistas: marcarVistas, palidez: palidez, diapositiva: diapositiva,
    AGENDA_KEY: AGENDA_KEY, diaValido: diaValido, agendaValida: agendaValida, elegirAgenda: elegirAgenda,
    enUnidad: enUnidad, alcanceUnidad: alcanceUnidad, alcanceResumen: alcanceResumen,
    fechasLimpias: fechasLimpias, conFechas: conFechas, recordatoriosLimpios: recordatoriosLimpios, nuevoRecordatorio: nuevoRecordatorio, prepararRecordatorios: prepararRecordatorios, proximas: proximas,
    icsTexto: icsTexto, calendarioIcs: calendarioIcs };
});
