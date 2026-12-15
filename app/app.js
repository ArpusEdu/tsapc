/* Enfoque (antes «Corte») · la app: rutas con hash y las pantallas Llegada, Hoy, Agenda, Asignaturas, Unidad (y la lectura), Errores y Mi mesa.
   Sin build ni dependencias. Datos: app/datos.js, docs/corte/agenda-2026-27.json y tsapc:v2 (assets/store.js).
   Lo guardado por la app va en tsapc:v2 › personal (entregadas, planta, prefs). Las claves antiguas solo se leen. */
(function () {
  "use strict";
  var D = window.CorteDatos, L = window.CorteLogica, S = window.tsapcStore, esc = L.escapar;
  var SPR = "../assets/corte/iconos.svg#";
  /* la puerta única del movimiento (app/mov.js). Si faltara, nada se anima y todo sigue funcionando. */
  var M = window.CorteMov || { modo: function () { return "examen"; }, mov: function (c, a) { return a && a.examen ? a.examen() : undefined; }, anim: function () { return null; }, animar: function () { return null; }, fundido: function () { return null; }, cortar: function () {}, cortarTodo: function () {}, sentir: function () { return false; }, CURVA: {} };
  var ahora = L.reloj(location.search);
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
  var vista = $("#vista"), mesa = $(".mesa");
  var tiene = function (o, k) { return o && Object.prototype.hasOwnProperty.call(o, k); };

  /* ---------- datos guardados ---------- */
  try { S.migrar(); } catch (_) {}
  function leer(ruta, def) { try { var v = S.get(ruta); return v === undefined || v === null ? def : v; } catch (_) { return def; } }
  function guardar(ruta, v) { try { return S.set(ruta, v); } catch (_) { return false; } }
  function crudo(k) { try { return localStorage.getItem(k); } catch (_) { return null; } }   /* solo lectura */
  function prefs() { var p = leer("personal.prefs", {}); return p && typeof p === "object" ? p : {}; }
  function fmtHora() { return L.formatoValido(prefs().hora); }
  function ponerPref(k, v) { var p = prefs(), o = {}; for (var x in p) if (tiene(p, x)) o[x] = p[x]; o[k] = v; return guardar("personal.prefs", o); }
  function hechas() { var h = leer("personal.entregadas", {}); return h && typeof h === "object" ? h : {}; }
  /* los minutos al día que dice el estudiante (personal.prefs.minutosDia); 20 si no dice nada */
  function minDia() { return window.EnfoquePlan ? window.EnfoquePlan.minutosDia(prefs().minutosDia) : 20; }
  /* la planta crece con cualquier estudio: sesión, repaso, tarjetas, práctica o un bloque de Pomodoro */
  function crecerPlanta() {
    var a = leer("personal.planta", []), d = L.planta(a, L.clave(ahora()), true);
    if (d.length !== (Array.isArray(a) ? a.length : 0)) guardar("personal.planta", d);
  }
  /* guardar para estudio.js y pomodoro.js: igual que guardar, y si lo guardado es estudio, sale la hoja del día */
  function guardarEstudio(ruta, v) {
    var k = Array.isArray(ruta) ? ruta.join(".") : String(ruta), antes = null;
    if (k === "personal.pomodoro") { var p0 = leer("personal.pomodoro", {}); antes = p0 && p0.dias ? +p0.dias[L.clave(ahora())] || 0 : 0; }
    var ok = guardar(ruta, v);
    if (!ok) return ok;
    if (/^unidades\.[^.]+\.(tarjetas|errores)$/.test(k)) crecerPlanta();
    else if (k === "personal.pomodoro" && v && v.dias && (+v.dias[L.clave(ahora())] || 0) > antes) crecerPlanta();
    return ok;
  }
  /* los días con algo hecho (para saber si vuelves tras unos días): la planta, los conceptos repasados y el Pomodoro */
  function diasActivos() {
    var o = {}, pl = leer("personal.planta", []), cs = leer("personal.conceptos", {}) || {}, po = leer("personal.pomodoro", {}) || {}, x;
    if (Array.isArray(pl)) pl.forEach(function (d) { if (typeof d === "string") o[d] = 1; });
    for (x in cs) if (tiene(cs, x) && cs[x] && typeof cs[x].ult === "string") o[cs[x].ult] = 1;
    if (po.dias && typeof po.dias === "object") for (x in po.dias) if (tiene(po.dias, x) && +po.dias[x] > 0) o[x] = 1;
    return Object.keys(o);
  }

  /* ---------- agenda (fetch) ---------- */
  var AG = null, EVS = [], agError = false;
  /* lo que llega se comprueba (L.elegirAgenda): si está bien se guarda como última buena; si no, se usa esa copia sin avisar de nada */
  function cargarAgenda() {
    agError = false;
    return fetch(D.AGENDA_URL, { credentials: "same-origin" })
      .then(function (r) { if (!r.ok) throw new Error(r.status); return r.json(); })
      .catch(function () { return null; })
      .then(function (j) {
        var g = crudo(L.AGENDA_KEY), e = L.elegirAgenda(j, g);
        if (e.guardar && e.guardar !== g) { try { localStorage.setItem(L.AGENDA_KEY, e.guardar); } catch (_) {} }
        if (e.agenda) { AG = e.agenda; rehacerEventos(); } else if (!AG) agError = true;
      })
      .then(function () { pintar(true); });
  }
  /* lo tuyo en la agenda, solo en este móvil (y en la copia, porque va en tsapc:v2): fechas corregidas por id y recordatorios */
  function misFechas() { return L.fechasLimpias(leer("personal.fechas", {})); }
  function misRecs() { return L.recordatoriosLimpios(leer("personal.recordatorios", [])); }
  function rehacerEventos() { EVS = AG ? L.prepararEventos(L.conFechas(AG, misFechas())) : []; }
  function prof(s) {
    if (!AG) return "";
    var a = (AG.asignaturas || []).filter(function (x) { return L.sid(x.id) === s; })[0];
    return a && a.profesor ? a.profesor : "";
  }
  /* lo que la agenda cuenta de la asignatura: quién da qué y cuándo (reparto) y avisos (notas). Si no hay nada, no sale. */
  function infoAsig(s) {
    var a = AG && (AG.asignaturas || []).filter(function (x) { return L.sid(x.id) === s; })[0];
    if (!a) return "";
    var ls = (typeof a.reparto === "string" && a.reparto ? [["calendario", a.reparto]] : [])
      .concat((Array.isArray(a.notas) ? a.notas : []).filter(function (x) { return typeof x === "string" && x; }).map(function (x) { return ["info", x]; }));
    return ls.length ? '<section class="asig-info" aria-labelledby="hAi"><div class="sec-cab"><h2 id="hAi">Las clases</h2></div>' +
      ls.map(function (l) { return '<p class="bl-nota">' + ico(l[0]) + "<span>" + esc(l[1]) + "</span></p>"; }).join("") + "</section>" : "";
  }

  /* ---------- piezas ---------- */
  var A = D.ASIGNATURAS;
  function ico(id, cls) { return '<svg class="ico' + (cls ? " " + cls : "") + '" aria-hidden="true"><use href="' + SPR + "i-" + id + '"/></svg>'; }
  function pegatina(nombre, s, cls) { return '<svg class="pegatina dibujar ' + (cls || "") + '" data-subject="' + esc(s) + '" viewBox="0 0 80 80" aria-hidden="true"><use href="' + SPR + "st-" + nombre + '"/></svg>'; }
  /* fuera de la colección no hay pegatinas: el canal de la asignatura (el símbolo de Enfoque dentro de un anillo de su color, como el anillo de un objetivo) */
  function canal(nombre, s, cls) { return '<span class="canal' + (cls ? " " + cls : "") + '" data-subject="' + esc(s) + '" aria-hidden="true"><i></i></span>'; }
  /* la etiqueta de portaobjetos: zona esmerilada con código y tema; a la derecha, la muestra */
  function porta(s, cod, diap, muestra, etq) { return '<div class="portaobjetos" data-subject="' + esc(s) + '"><div class="porta-etq"' + (etq ? ' aria-label="' + esc(etq) + '"' : ' aria-hidden="true"') + '><span class="porta-cod">' + esc(cod) + '</span><span class="porta-diap">' + esc(diap) + '</span></div><div class="porta-muestra">' + muestra + "</div></div>"; }
  function titulo(html) { return '<h1 id="titulo" tabindex="-1">' + html + "</h1>"; }
  function ruta(items) {
    return '<nav aria-label="Estás en"><ol class="ruta">' + items.map(function (it, i) {
      return i === items.length - 1 ? '<li><span aria-current="page">' + esc(it[0]) + "</span></li>" : '<li><a href="' + it[1] + '">' + esc(it[0]) + "</a></li>";
    }).join("") + "</ol></nav>";
  }
  function cargando(txt) { return '<div class="estado cargando" aria-busy="true"><span class="sr">' + esc(txt) + '</span><div style="grid-column:1/-1"><div class="linea-carga"></div><div class="linea-carga"></div></div></div>'; }
  function errorAgenda() {
    return '<div class="estado es-error" role="alert">' + '<svg aria-hidden="true"><use href="' + SPR + 'i-sin-conexion"/></svg><div><h2 class="estado-tit">No se pudo cargar la agenda</h2><p>Sin conexión y sin copia guardada todavía. Conéctate un momento y vuelve a intentarlo: después funcionará sin red.</p><div class="acciones"><button class="boton" type="button" data-accion="reintentar">' + ico("actualizar") + "Reintentar</button></div></div></div>";
  }
  /* si la pantalla necesita la agenda y no ha llegado */
  function sinAgenda() { return !AG ? (agError ? errorAgenda() : cargando("Cargando la agenda")) : null; }
  var CASILLA = '<svg viewBox="0 0 38 38" aria-hidden="true"><path class="caja" d="M5 6 Q19 3 33 5 Q35 19 33 33 Q19 35 5 33 Q3 19 5 6 Z"/><path class="tic" pathLength="1" d="M9 19 L16 27 L34 4"/></svg>';
  /* fecha provisional: insignia discontinua, como «Fecha por confirmar» */
  var PROV_TXT = "Fecha provisional · puede cambiar";
  function provisional(e, corta) { return e && e.provisional ? '<span class="insignia por-confirmar provisional">' + ico("alerta") + (corta ? "Provisional" : PROV_TXT) + (corta ? '<span class="sr">: la fecha puede cambiar</span>' : "") + "</span>" : ""; }
  function unidadesDe(s) { return D.UNIDADES.filter(function (u) { return u.s === s; }); }
  function examenDe(u) {
    var ev = EVS.filter(function (e) { return L.enUnidad(e, u.id); })[0];
    if (ev) return ev;
    if (!u.fecha) return null;
    var d = L.parseDia(u.fecha); return d ? { date: d, fecha: u.fecha, due: new Date(d.getFullYear(), d.getMonth(), d.getDate(), 23, 59), tipo: "examen" } : null;
  }
  function insigniaExamen(u, n) {
    var ex = examenDe(u);
    if (!ex) return '<span class="insignia por-confirmar">Fecha por confirmar</span>';
    var pasado = !L.sigue(ex, n);
    return (ex.provisional && !pasado ? provisional(ex) + " " : "") + '<span class="insignia' + (pasado ? " pasada" : "") + '">' + ico("calendario") + (pasado ? "Examen hecho · " + ex.date.getDate() + " " + L.MESES[ex.date.getMonth()].slice(0, 3) : "Examen · " + L.diaRelativo(ex.date, n).toLowerCase().replace(/^hoy$/, "hoy") + (ex.claseHora ? " · en tu hora de clase" : "")) + "</span>";
  }
  function progresoDe(u, conSesiones) {
    if (!u.progreso) return null;
    var dom = leer(["unidades", u.id, "repaso", "dominados"], null), todos = [];
    (Array.isArray(dom) ? dom : []).forEach(function (x) { var k = String(x); if (todos.indexOf(k) < 0) todos.push(k); });
    var ses = conSesiones && SS && SS.estudiadosDe ? SS.estudiadosDe(u.id) : null;
    (ses || []).forEach(function (x) { var k = String(x); if (todos.indexOf(k) < 0) todos.push(k); });
    return L.progreso(u.progreso.total, todos.length ? todos : dom, crudo(u.progreso.clave));
  }
  function barra(p, etiqueta) {
    return '<div class="progreso"><div class="progreso-txt"><span>' + etiqueta + '</span><b class="num">' + p.hechos + " / " + p.total + '</b></div><div class="progreso-barra" role="progressbar" aria-label="' + esc(etiqueta) + '" aria-valuemin="0" aria-valuemax="' + p.total + '" aria-valuenow="' + p.hechos + '" aria-valuetext="' + p.hechos + " de " + p.total + '"><i style="width:' + p.pct + '%"></i></div></div>';
  }

  /* ---------- avisos ---------- */
  function aviso(txt, tipo) {
    var caja = $("#avisos"), a = document.createElement("div");
    a.className = "aviso entra" + (tipo === "error" ? " es-error" : "");
    a.innerHTML = '<svg aria-hidden="true"><use href="' + SPR + (tipo === "error" ? "i-alerta" : "i-check") + '"/></svg><span class="aviso-texto"></span>';
    a.querySelector(".aviso-texto").textContent = txt;
    caja.appendChild(a);
    requestAnimationFrame(function () { requestAnimationFrame(function () { a.classList.remove("entra"); }); });
    setTimeout(function () { a.classList.add("entra"); setTimeout(function () { a.remove(); }, 450); }, 3000);
  }

  /* ================= HOY =================
     Un panel en cuatro tramos, de lo urgente a lo que puede esperar:
     01 Ahora (avisos que insisten y lo más urgente) · 02 Para tu examen (cuenta atrás, plan y sesión de hoy)
     03 Pendientes y próximos días (entregas, repaso, tarjetas y la semana) · y al final la planta y los atajos.
     Las piezas son las de siempre (plan.js, sesion.js, estudio.js); aquí solo se ordenan. */
  /* «Lo siguiente»: arriba, una sola cosa con un botón grande. Lo demás se pliega en «Más para hoy».
     Orden: tras 3 días o más sin estudiar, una sola cosa para arrancar; con el examen a 2 días o menos, recuperar;
     si vuelve algo, el repaso; si no, el siguiente rato de sesión. */
  function siguienteHTML(n, ex) {
    var I = SS && SS.hoyInfo ? SS.hoyInfo() : null, R = I ? I.repaso : null, ses = I ? I.sesion : null;
    var vuelta = PL ? PL.vuelta(diasActivos(), n) : 0, noPuedo = PL ? PL.noPuedeHoy(leer("personal.avisos", {}) || {}, n) : false;
    var hayRep = !!(R && R.n > 0 && !R.hecho), exD = ex ? L.difDias(ex.date, n) : 99, q = null;
    if (ex && exD <= 2 && SS && SS.paraExamen && (SS.paraExamen(ex) || { sesiones: [] }).sesiones.length)
      q = { k: (exD === 0 ? "hoy es el " : exD === 1 ? "mañana es el " : "en 2 días, el ") + (ex.tipo === "oral" ? "oral" : "examen"), tit: "Recuperar para " + ex.titulo.replace(/^Examen · /, ""),
        txt: "El test y las tarjetas del examen; relee solo lo que falles. Nada nuevo.", href: "#/examen/" + encodeURIComponent(ex.id), btn: "Empezar a recuperar", min: minDia(), s: ex.s };
    else if (hayRep && (!vuelta || !ses || R.minutos <= 15))
      q = { k: "lo que estudiaste, justo antes de olvidarse", tit: R.total > R.n ? "Tu repaso: vuelven " + R.n + " de " + R.total : "Tu repaso de hoy",
        txt: R.total > R.n ? "El resto, repartido en los próximos días." : "Explícalo otra vez sin mirar.", href: "#/sesion/repaso", btn: R.empezado ? "Seguir el repaso" : "Repasar", min: R.minutos, s: "lab" };
    else if (ses)
      q = { k: (I.exa ? "para tu examen · " + I.exa.cuando.toLowerCase() : ses.codigo) + " · rato " + ses.rato, tit: ses.titulo,
        txt: ses.rato === "B" ? "Rato B: lo de otros días, sin mirar y resolver el misterio." : ses.empezada ? "La dejaste a medias: sigue donde ibas." : "Rato A: un caso real y unos pocos conceptos.",
        href: ses.href, btn: ses.rato === "B" ? "Seguir con el rato B" : ses.empezada ? "Seguir" : "Empezar", min: ses.minutos, s: ses.s };
    var hr = tiempoHoy(n), minHoy = hr.min;
    var intro = vuelta ? '<p class="sig-intro">Vuelves tras ' + vuelta + " días. Normal. Diez minutos para arrancar:</p>"
      : noPuedo ? '<p class="sig-intro">Vale: hoy no. Si al final tienes diez minutos, esto es lo siguiente.</p>' : "";
    var cu = typeof prefs().cuando === "string" ? prefs().cuando.trim() : "";
    var intencion = vuelta ? "" : cu ? '<p class="intencion">' + ico("reloj") + "<span>Tu plan: " + esc(cu) + ', un rato.</span> <button type="button" class="pt-cambiar" data-cuando-borrar>cambiar<span class="sr"> cuándo estudias</span></button></p>'
      : '<details class="intencion-p"><summary>' + ico("siguiente", "pl-ico") + '¿Cuándo sueles tener 10 minutos?</summary><form class="intencion-f" data-cuando-form><label class="sr" for="cuandoIn">Cuándo sueles tener 10 minutos</label><input id="cuandoIn" name="cuando" type="text" maxlength="60" autocomplete="off" placeholder="en el bus de vuelta" required><button type="submit" class="boton secundario">Apuntar</button></form><p class="ss-mini">Decidir cuándo lo hace más fácil. Se queda en este móvil.</p></details>';
    var cuerpo = q ? '<p class="sig-k">' + esc(q.k) + '</p><p class="sig-tit">' + esc(q.tit) + "</p><p>" + esc(q.txt) + "</p>" +
      '<div class="sig-acc"><a class="boton sig-boton' + (noPuedo && !vuelta ? " secundario" : "") + '" href="' + esc(q.href) + '">' + esc(q.btn) + ico("siguiente") + '</a><span class="sig-min">unos <span class="num">' + q.min + "</span> min</span></div>"
      : '<p class="sig-tit">Hoy está todo hecho</p><p>Descansar también cuenta. Si te apetece, en «Más para hoy» tienes las tarjetas y la semana.</p>';
    return '<section class="lo-siguiente recuadro" data-subject="' + esc(q ? q.s : "lab") + '" aria-labelledby="hSig"><span class="washi" aria-hidden="true"></span>' + intro +
      '<h2 id="hSig" class="sig-h">Lo siguiente</h2>' + cuerpo +
      (!vuelta && minHoy ? '<p class="sig-hoy"><b>Hoy: ' + esc(PL ? PL.duracion(minHoy) : minHoy + " min") + "</b>" + (hr.mensaje ? " · " + esc(hr.mensaje) : "") + "</p>" : "") + intencion + "</section>";
  }
  /* la única cifra de «hoy»: el repaso que vuelve y los ratos de sesión que tocan. La misma en Hoy, en el plan y en el examen. */
  function tiempoHoy(n) {
    var I = SS && SS.hoyInfo ? SS.hoyInfo() : null, R = I ? I.repaso : null, ses = I ? I.sesion : null, hr = hoyRatos(n);
    var hayRep = !!(R && R.n > 0 && !R.hecho);
    var min = (hayRep ? R.minutos : 0) + (hr.items.length ? hr.items.reduce(function (a, x) { return a + (+x.minutos || 0); }, 0) : ses && !(I && I.hoyHecha) ? ses.minutos : 0);
    return { min: min, mensaje: hr.mensaje, items: hr.items };
  }
  function tiempoHoyTxt(n) { var m = tiempoHoy(n).min; return m ? (PL ? PL.duracion(m) : m + " min") : ""; }
  function tramo(n, id, tit, nota, cuerpo, cls) {
    return '<section class="tramo' + (cls ? " " + cls : "") + '" aria-labelledby="' + id + '"><div class="tramo-cab"><h2 id="' + id + '"><span class="tramo-n" aria-hidden="true">' + n + "</span>" + tit + "</h2>" + (nota ? '<p class="tramo-nota">' + nota + "</p>" : "") + "</div>" + cuerpo + "</section>";
  }
  /* los bloques de sesion.js y estudio.js llevan h2; dentro de un tramo bajan a h3 */
  function bajar(html) { return String(html || "").replace(/<(\/?)h2\b/g, "<$1h3"); }
  /* «Tu sesión de hoy» y «Tu repaso de hoy» salen juntos de SS.hoyBloque(); aquí se separan para ponerlos cada uno en su tramo */
  function partesEstudio() {
    var b = SS ? SS.hoyBloque() : "", m = '<div class="sec-cab"><h2 id="hSs">';
    var dentro = b.replace(/^<section[^>]*>/, "").replace(/<\/section>$/, ""), i = dentro.indexOf(m);
    return { repaso: bajar(i < 0 ? dentro : dentro.slice(0, i)), sesion: bajar(i < 0 ? "" : dentro.slice(i)) };
  }
  function pHoy() {
    var n = ahora(), dia = L.may(L.DIAS[n.getDay()]);
    var cab = titulo(dia + ", <em>" + n.getDate() + " de " + L.MESES[n.getMonth()] + "</em>");
    var falta = sinAgenda();
    if (falta) return { sec: "hoy", titulo: "Hoy", html: '<header class="cab cab-hoy">' + cab + "</header>" + falta };
    var h = hechas(), k = L.clave(n);
    var ex = L.proximoExamen(EVS, D.UNIDADES, AG.horario, n);
    var urg = L.pendientes(EVS, h, n)[0];
    var hoy = EVS.filter(function (e) { return e.tipo === "entrega" && e.fecha === k; });
    var est = partesEstudio();
    cargarIndice();
    var tt = tiempos(n);

    var pild, avL = avisosLista(n);
    /* un solo aviso por examen: si ya sale en los avisos, no se repite como «lo más urgente» */
    if (urg && avL.some(function (a) { return a.evento && a.evento.id === urg.id; })) urg = null;
    if (urg) {
      var S1 = A[urg.s], dif = L.difDias(urg.date, n), etq = dif <= 0 ? "Hoy" : dif === 1 ? "Mañana" : "Pronto";
      var dentro = '<span class="punto" aria-hidden="true"></span><span class="etq">' + etq + '</span><span class="que">' + esc(S1.ab + " · " + urg.titulo.replace(/^Examen · /, "") + (urg.provisional ? " (provisional)" : "")) + '</span><span class="cuenta num" data-cuenta="' + esc(urg.id) + '"></span>';
      var lbl = "Lo más urgente: " + urg.titulo + ", " + S1.nombre + (urg.provisional ? ". " + PROV_TXT : "");
      pild = urg.tipo === "entrega" && urg.fecha === k
        ? '<button type="button" class="pildora-hoy" data-subject="' + esc(urg.s) + '" data-ir="t-' + esc(urg.id) + '" aria-label="' + esc(lbl) + '. Ir a la tarea.">' + dentro + "</button>"
        : '<a class="pildora-hoy" data-subject="' + esc(urg.s) + '" href="' + (urg.unidad ? "#/unidad/" + esc(urg.unidad) : "#/agenda/calendario") + '" aria-label="' + esc(lbl) + '">' + dentro + "</a>";
    } else pild = '<span class="pildora-hoy vacia"><span class="punto" aria-hidden="true"></span><span class="que">Nada urgente pendiente</span></span>';

    var tareas = hoy.map(function (e) {
      var on = !!h[e.id], S1 = A[e.s];
      return '<li class="tarea' + (on ? " hecha" : "") + '" id="t-' + esc(e.id) + '" data-subject="' + esc(e.s) + '">' +
        '<button class="casilla" type="button" role="checkbox" aria-checked="' + on + '" data-tarea="' + esc(e.id) + '" aria-label="Marcar como hecha: ' + esc(e.titulo) + ", " + S1.nombre + '">' + CASILLA + "</button>" +
        '<div><div class="meta">' + (e.hora ? '<span class="hora">' + esc(L.hora(e.hora, fmtHora() === "ambas" ? "24" : fmtHora())) + "</span>" : "") + '<span class="asig-nombre">' + S1.nombre + "</span></div>" +
        '<span class="titulo-w"><span class="titulo">' + esc(e.titulo) + '</span></span><div class="queda" data-queda="' + esc(e.id) + '"></div>' +
        (e.nota ? '<p class="mano nota-tarea">' + esc(e.nota) + "</p>" : "") + '</div><span class="hecho" aria-hidden="true">hecho</span></li>';
    }).join("");

    var bloqueEx;
    if (ex) {
      var SE = A[ex.s], nom = ex.titulo.replace(/^Examen · /, ""), cual = ex.tipo === "oral" ? "oral" : "examen";
      bloqueEx = '<div class="recuadro ex-tarjeta" data-subject="' + esc(ex.s) + '">' +
        '<div class="cuando">' + SE.nombre + " · " + cual + " · " + L.diaRelativo(ex.date, n).toLowerCase() + "</div>" +
        '<h3 class="ex-nombre">' + esc(nom) + "</h3>" + (L.alcanceResumen(ex) ? '<p class="ex-alcance">' + esc(SE.nombre + " · " + L.alcanceResumen(ex)) + "</p>" : "") + (ex.provisional ? '<p class="ex-prov">' + provisional(ex) + "</p>" : "") +
        '<p class="ex-det">' + L.may(L.fechaLarga(ex.date)) + (ex.claseHora ? ", en tu hora de clase: " + L.hora(ex.claseHora, fmtHora()) : "") + "." + (ex.profesor || prof(ex.s) ? " Con " + esc(ex.profesor || prof(ex.s)) + "." : "") + "</p>" + (ex.nota && ex.provisional ? '<p class="ex-nota">' + ico("info") + "<span>" + esc(ex.nota) + "</span>" + "</p>" : "") +
        '<div class="ex-fila"><div class="lcd" role="timer" aria-label="Cuenta atrás hasta el ' + cual + '" data-lcd-cual="' + cual + '"><div class="lcd-pantalla"><span data-lcd="0">--</span><span class="u" data-lcdu="0"></span><span data-lcd="1"></span><span class="u" data-lcdu="1"></span></div><div class="lcd-pie"><span>LAB TIMER</span><span>' + L.DIAS[ex.date.getDay()].slice(0, 3).toUpperCase() + ' <svg class="ico" aria-hidden="true" focusable="false"><use href="' + SPR + 'i-siguiente"/></svg> ' + (ex.claseHora || "") + (ex.provisional ? " · PROV." : "") + '</span></div></div><span class="lapiz">hasta el ' + cual + "</span></div>" +
        planHTML(ex, n) +
        '<div class="acciones"><a class="boton" href="#/examen/' + encodeURIComponent(ex.id) + '">Estudiar para el examen' + ico("siguiente") + "</a>" +
        (ex.unidad && D.unidad(ex.unidad) ? '<a class="boton secundario" href="#/unidad/' + esc(ex.unidad) + '">Ver ' + esc(D.unidad(ex.unidad).codigo + " · " + D.unidad(ex.unidad).titulo) + "</a>" : "") + "</div></div>";
    } else {
      var sinF = D.UNIDADES.filter(function (u) { return !examenDe(u); });
      bloqueEx = '<div class="estado">' + canal("", "lab") + '<div><h3>Ningún examen con fecha</h3><p>Cuando haya una fecha, aquí verás la cuenta atrás y tu plan hasta ese día.</p>' +
        (sinF.length ? '<details class="por-confirmar-lista"><summary>Por confirmar: <span class="num">' + sinF.length + "</span> " + (sinF.length === 1 ? "unidad" : "unidades") + '</summary><ul class="enlaces-unidad">' +
        sinF.map(function (u) { return '<li data-subject="' + u.s + '"><a href="#/unidad/' + u.id + '">' + esc(u.codigo + " · " + u.titulo) + "</a></li>"; }).join("") + "</ul></details>" : "") + "</div></div>";
    }

    var semana = L.semana(n).map(function (dt) {
      var kk = L.clave(dt), esHoy = kk === k, inf = L.infoDia(AG.calendario, EVS, kk);
      var items = inf.evs.map(function (e) {
        var pre = e.tipo === "examen" ? "Examen: " : e.tipo === "oral" ? "Oral: " : "";
        return '<li data-subject="' + esc(e.s) + '" class="' + (h[e.id] ? "tachada" : "") + '" data-sem="' + esc(e.id) + '"><b>' + A[e.s].ab + "</b> " + esc(pre + e.titulo.replace(/^Examen · /, "")) + (h[e.id] ? '<span class="sr"> (hecha)</span>' : "") + (e.provisional ? " " + provisional(e, true) : "") + "</li>";
      }).join("");
      return '<li class="sem-dia' + (esHoy ? " es-hoy" : "") + (inf.cls.length ? " " + esc(inf.cls.join(" ")) : "") + '"><div class="sem-cab"><span class="sem-nombre">' + L.may(L.DIAS[dt.getDay()]) + (esHoy ? '<span class="sr"> (hoy)</span>' : "") + '</span><span class="sem-num">' + dt.getDate() + "</span></div>" +
        (inf.notas.length ? '<span class="sem-nota">' + esc(inf.notas[0]) + "</span>" : "") +
        (items ? "<ul>" + items + "</ul>" : (inf.notas.length ? "" : '<span class="mano sem-libre">libre</span>')) + "</li>";
    }).join("");

    /* 01 · Ahora (dentro de «Más para hoy»): lo urgente que no sale ya en los avisos y «tengo X minutos» */
    var ahoraHTML = '<div class="urgente">' + pild + "</div>" + tengoHTML(tt);
    /* 02 · Para tu examen */
    var examenHTML = '<div class="tramo-rejilla">' + bloqueEx + (est.sesion ? '<div class="ss-hoy tramo-sesion">' + est.sesion + "</div>" : "") + "</div>";
    /* 03 · Pendientes y próximos días */
    var entregas = '<div class="bloque-hoy" aria-labelledby="hHoy"><div class="sec-cab"><h3 id="hHoy">Entregas de hoy</h3>' + (tareas ? '<span class="sec-nota">tacha al terminar</span>' : "") + "</div>" +
      (tareas ? '<ul class="tareas" id="tareas">' + tareas + "</ul>" : '<p class="vacio-linea">' + ico("check") + "<span>Hoy no hay entregas." + (L.examenDeHoy(EVS, n) || (ex && L.clave(ex.date) === k) ? " Hoy toca examen: a por él." : "") + "</span></p>") + "</div>";
    var repaso = (est.repaso ? '<div class="bloque-hoy ss-hoy">' + est.repaso + "</div>" : "") + bajar(E.hoyTarjetas());
    var semanaHTML = '<div class="bloque-hoy"><div class="sec-cab"><h3 id="hSem">Próximos días</h3><span class="sec-nota">cinco días de clase</span></div><ol class="semana">' + semana + "</ol></div>";
    var pendHTML = ponerseAlDiaHTML(tt) + '<div class="tramo-rejilla">' + entregas + (repaso ? '<div class="bloque-hoy">' + repaso + "</div>" : "") + "</div>" + semanaHTML;
    /* al final: la planta y los atajos */
    var finHTML = '<div class="tramo-rejilla"><div class="bloque-hoy"><div class="sec-cab"><h3 id="hPl">Tu planta</h3><span class="sec-nota">crece contigo</span></div>' + plantaHTML() + "</div>" +
      '<div class="bloque-hoy"><div class="sec-cab"><h3 id="hAt">Atajos</h3></div><div class="notas-fila">' +
      '<a class="nota-boton" data-subject="ipe" href="#/agenda"><b>Horario</b><span class="mano">la semana entera</span></a>' +
      '<a class="nota-boton amarilla" href="#/agenda/calendario"><b>Calendario</b><span class="mano">mes y curso</span></a>' +
      '<a class="nota-boton" data-subject="lab" href="#/asignaturas"><b>Unidades</b><span class="mano">repaso y simulacro</span></a>' +
      '<a class="nota-boton amarilla" href="#/pomodoro"><b>Pomodoro</b><span class="mano">bloques de estudio y descanso</span></a>' +
      '<a class="nota-boton lila" href="../centro/"><b>El centro</b><span class="mano">el pasillo y las salas en 3D</span></a></div></div></div>';

    var html = '<header class="cab cab-hoy">' + cab + '<p class="resumen" id="resumen">' + esc(L.resumenHoy(EVS, h, n, ex)) + "</p></header>" +
      siguienteHTML(n, ex) + avisosHTML(n) +
      '<details class="mas-hoy" id="masHoy"' + (MAS_ABIERTO ? " open" : "") + '><summary>' + ico("siguiente", "pl-ico") + '<span class="mas-t">Más para hoy</span><span class="mas-n">examen, entregas, tarjetas, la semana y tu planta</span></summary>' +
      '<div class="tramos">' +
      tramo("01", "hAhora", "Ahora", "lo urgente y cuánto tiempo tienes", ahoraHTML, "tramo-ahora") +
      tramo("02", "hEx", "Para tu examen", ex ? esc(A[ex.s].nombre) + " · " + L.diaRelativo(ex.date, n).toLowerCase() : "", examenHTML, "tramo-examen") +
      tramo("03", "hPend", "Pendientes y próximos días", "", pendHTML, "tramo-pend") +
      tramo("04", "hFin", "Lo demás", "", finHTML, "tramo-fin") +
      "</div></details>" + (G ? '<p class="guia-pie"><a href="#/guia">' + ico("info") + "Ver la guía otra vez</a></p>" : "");
    return { sec: "hoy", titulo: "Hoy", html: html, tic: true };
  }

  /* ---------- organizador (app/plan.js): avisos que insisten y plan hasta el examen ---------- */
  var PL = window.EnfoquePlan;
  function hoyClave(n) { return L.clave(n); }
  function estudioHoyPara(e, n) {
    var d = SS && SS.paraExamen ? SS.paraExamen(e) : null, k = hoyClave(n);
    return !!(d && d.sesiones.some(function (x) { var s = d.estados[x.id]; return s && (s.hecha === k || s.ratoA === k || s.ratoB === k); }));
  }
  function vispera(u) {
    var U = D.unidad(u), n = ahora(), mejor = null;
    if (!U) return null;
    EVS.forEach(function (e) {
      if ((e.tipo !== "examen" && e.tipo !== "oral") || L.difDias(e.date, n) < 1) return;
      if (e.unidad ? !L.enUnidad(e, u) : e.s !== U.s) return;
      if (!mejor || e.date < mejor.date) mejor = e;
    });
    return mejor ? L.clave(new Date(mejor.date.getFullYear(), mejor.date.getMonth(), mejor.date.getDate() - 1)) : null;
  }
  function avisosLista(n) {
    return PL ? PL.avisos({ evs: EVS, entregadas: hechas(), descartados: leer("personal.avisos", {}) || {}, hoy: n, estudioHoy: function (e) { return estudioHoyPara(e, n); } }) : [];
  }
  function avisosHTML(n) {
    if (!PL) return "";
    var lista = avisosLista(n);
    if (!lista.length) return "";
    return '<div class="avisos-hoy" role="group" aria-label="Avisos que insisten hasta que lo hagas"><ul>' + lista.map(function (a) {
      var S1 = A[a.evento.s] || {}, ir = a.tipo === "estudio" ? "#/examen/" + encodeURIComponent(a.evento.id) : null;
      return '<li class="aviso-hoy nivel-' + a.nivel + '" data-subject="' + esc(a.evento.s) + '"><div><p class="av-k"><span class="insignia av-cod">' + esc((a.tipo === "entrega" ? "Entrega" : "Examen") + (S1.nombre ? " · " + S1.nombre : "")) + '</span><span class="av-nivel">' + (a.nivel === "hoy" ? ico("alerta") : ico("reloj")) + (a.dias <= 0 ? "Hoy" : a.dias === 1 ? "Mañana" : "En " + a.dias + " días") + '</span></p><p class="av-t"><b>' + esc(a.titulo) + "</b></p>" + (a.tipo !== "entrega" && a.evento.profesor ? '<p class="ex-alcance">Con ' + esc(a.evento.profesor) + ".</p>" : "") + (a.tipo !== "entrega" && L.alcanceResumen(a.evento) ? '<p class="ex-alcance">' + esc((S1.nombre ? S1.nombre + " · " : "") + L.alcanceResumen(a.evento)) + "</p>" : "") + "<p>" + esc(a.texto) + "</p></div>" +
        /* una acción principal; «Ya lo hice» y «Hoy no puedo», discretas en una línea (misma lógica: data-aviso y data-aviso-no) */
        '<div class="av-acc">' + (ir ? '<a class="boton" href="' + esc(ir) + '">Estudiar ahora</a>' : "") + '<div class="av-sec"><button type="button" class="boton ' + (ir ? "fantasma" : "secundario") + '" data-aviso="' + esc(a.id) + '">' + esc(a.accion) + "</button>" + (a.otra ? '<button type="button" class="boton fantasma" data-aviso-no="' + esc(a.id) + '">' + esc(a.otra) + "</button>" : "") + "</div></div></li>";
    }).join("") + "</ul></div>";
  }
  function planHTML(ex, n) {
    if (!PL || !SS || !SS.paraExamen) return "";
    var d = SS.paraExamen(ex); if (!d || !d.sesiones.length) return "";
    var p = PL.planExamen({ ex: ex, sesiones: d.sesiones, estados: d.estados, hoy: n, minutosDia: minDia() }); if (!p) return "";
    var hoyL = hoyRatos(n), mios = hoyL.items.filter(function (x) { return x.ex && x.ex.id === ex.id; }), th = tiempoHoyTxt(n);
    var lista = mios.length ? '<ol class="plan-hoy">' + mios.map(function (x) { return '<li><a href="#/sesion/' + encodeURIComponent(x.id) + '">' + esc(x.titulo) + "</a> <small>rato " + x.rato + "</small></li>"; }).join("") + "</ol>" : "";
    return '<div class="plan-ex ritmo-' + p.ritmo + '"><p class="plan-k">Tu plan hasta el examen · ' + p.hechas + " de " + p.total + " sesiones</p><p>" + esc(p.mensaje) + "</p>" + (hoyL.mensaje ? '<p class="plan-sub">' + esc(hoyL.mensaje) + "</p>" : "") + (lista ? '<p class="plan-sub">Hoy' + (th ? ", unos " + esc(th) : "") + ":</p>" + lista : "") +
      '<p class="plan-min">Con ' + p.minutosDia + ' min al día. <a href="#/mesa">Cambiar mis minutos</a></p></div>';
  }
  /* los ratos de sesión de hoy entre todos los exámenes cercanos (14 días), con el tope global: dos exámenes, uno de cada */
  function hoyRatos(n) {
    if (!PL || !SS || !SS.paraExamen) return { items: [], mensaje: "" };
    var planes = [];
    EVS.filter(function (e) { var d = L.difDias(e.date, n); return (e.tipo === "examen" || e.tipo === "oral") && d >= 0 && d <= 14; })
      .sort(function (a, b) { return a.date - b.date; }).forEach(function (ex) {
        var d = SS.paraExamen(ex); if (!d || !d.sesiones.length) return;
        var p = PL.planExamen({ ex: ex, sesiones: d.sesiones, estados: d.estados, hoy: n, minutosDia: minDia() }); if (p) planes.push({ ex: ex, plan: p });
      });
    return PL.repartir(planes);
  }
  /* ---------- tiempos (app/plan.js › pendientesTiempo, tanda, ritmo) ----------
     Qué hay pendiente, cuánto lleva cada cosa (de menos a más) y el total para ponerse al día; y «tengo X minutos».
     Guardado: personal.estimaciones.<id de entrega> = minutos que pone el estudiante; personal.ritmo = lo medido de sus sesiones. */
  var S2M = window.CorteSM2, TANDA_MIN = null, PT_ABIERTO = false, MAS_ABIERTO = false;
  /* el recorrido de sesiones (para el ritmo y los títulos): el mismo índice que usa sesion.js, que el service worker ya guarda */
  var INDICE_L = null;
  function cargarIndice() {
    if (INDICE_L) return;
    INDICE_L = [];
    fetch("sesiones/indice.json", { credentials: "same-origin" }).then(function (r) { if (!r.ok) throw new Error(r.status); return r.json(); })
      .then(function (j) { INDICE_L = Array.isArray(j.sesiones) ? j.sesiones : []; if (/^#\/(hoy|pomodoro)|^$/.test(location.hash)) pintar(true); })
      .catch(function () { INDICE_L = null; });
  }
  function tituloSesion(id) { if (id === "repaso") return "Repaso de hoy"; var s = (INDICE_L || []).filter(function (x) { return x.id === id; })[0]; return s ? s.titulo : ""; }
  function ritmoGuardado() { var r = leer("personal.ritmo", {}); return r && typeof r === "object" ? r : {}; }
  function ritmoActual() {
    if (!PL || !INDICE_L || !INDICE_L.length) return null;
    var r = ritmoGuardado();
    return PL.ritmo({ medidas: r.medidas || {}, sesiones: INDICE_L, estados: leer("personal.sesiones", {}) || {} });
  }
  /* medir el ritmo real: el tiempo con una sesión abierta y la pantalla a la vista (cada tramo, como mucho 45 min).
     Solo mientras la sesión no está hecha; al terminarla, la medida queda y ajusta las estimaciones. */
  var medida = null;
  function medirCorte() {
    if (!medida) return;
    var m = medida, d = Date.now() - m.t0; medida = null;
    if (d < 5000) return;
    var r = ritmoGuardado(), med = {}, x;
    for (x in r.medidas || {}) if (tiene(r.medidas, x)) med[x] = r.medidas[x];
    med[m.id] = Math.round(((+med[m.id] || 0) + Math.min(d, 45 * 6e4) / 6e4) * 10) / 10;
    var o = { medidas: med }, ra;
    guardar("personal.ritmo", o);
    ra = ritmoActual();
    if (ra) { o.factor = ra.factor; o.n = ra.n; guardar("personal.ritmo", o); }
  }
  function medirInicio() {
    var r = leerRuta(), est = leer(["personal", "sesiones", r.arg || "_"], null);
    if (r.sec === "sesion" && r.arg && r.arg !== "repaso" && !document.hidden && !(est && est.hecha)) medida = { id: r.arg, t0: Date.now() };
  }
  document.addEventListener("visibilitychange", function () { if (document.hidden) medirCorte(); else medirInicio(); });
  window.addEventListener("pagehide", medirCorte);

  function tiempos(n) {
    if (!PL) return null;
    var k = L.clave(n), cs, x, nRep = 0;
    var rp = leer(["personal", "sesiones", "_repaso"], null);
    if (rp && typeof rp === "object" && rp.fecha === k && Array.isArray(rp.cola)) nRep = Math.max(0, rp.cola.length - (+rp.k || 0));
    else { cs = leer("personal.conceptos", {}) || {}; for (x in cs) if (tiene(cs, x) && cs[x] && cs[x].due && cs[x].due <= k && (!cs[x].ult || cs[x].ult < k)) nRep++; nRep = Math.min(nRep, PL.TOPE_REPASO); }
    var tj = S2M ? D.UNIDADES.map(function (u) { var m = leer(["unidades", u.id, "tarjetas"], {}); return { u: u.id, titulo: u.codigo, n: S2M.pendientes(m && typeof m === "object" ? m : {}, k) }; }) : [];
    var ses = [], hr = hoyRatos(n);
    hr.items.forEach(function (s) { ses.push({ id: s.id, titulo: s.titulo, minutos: s.minutos, rato: s.rato, vence: s.ex.date, examen: (A[s.ex.s] ? A[s.ex.s].ab + " · " : "") + s.ex.titulo.replace(/^Examen · /, "") }); });
    /* sin examen que guíe: el siguiente rato del recorrido también se puede meter en una tanda */
    if (!ses.length && SS && SS.hoyInfo) { var inf = SS.hoyInfo(); if (inf.sesion) ses.push({ id: inf.sesion.id, titulo: inf.sesion.titulo, minutos: inf.sesion.minutos, rato: inf.sesion.rato, vence: null }); }
    var ent = L.pendientes(EVS, hechas(), n).filter(function (e) { return e.tipo === "entrega" && L.difDias(e.date, n) <= 14; })
      .map(function (e) { return { id: e.id, titulo: (A[e.s] ? A[e.s].ab + " · " : "") + e.titulo, vence: e.due, fecha: e.fecha }; });
    var ra = ritmoActual(), rg = ritmoGuardado();
    /* el ritmo calculado se guarda junto a las medidas (personal.ritmo.factor), solo si cambia */
    if (ra && (rg.factor !== ra.factor || rg.n !== ra.n)) guardar("personal.ritmo", { medidas: rg.medidas || {}, factor: ra.factor, n: ra.n });
    var t = PL.pendientesTiempo({ hoy: n, factor: ra ? ra.factor : 1, repaso: nRep, tarjetas: tj, sesiones: ses, entregas: ent, estimaciones: leer("personal.estimaciones", {}) || {} });
    t.ritmo = ra; t.hoyK = k; t.entregasHoy = {}; ent.forEach(function (e) { if (e.fecha === k) t.entregasHoy[e.id] = 1; });
    return t;
  }
  function cuandoTxt(x) { return x.dias === null ? "" : x.dias === 0 ? "vence hoy" : x.dias === 1 ? "mañana" : "en " + x.dias + " días"; }
  /* el enlace de cada cosa: la entrega de hoy salta a su casilla; las demás, al calendario */
  function enlaceItem(x, t, txt) {
    if (x.tipo === "entrega" && t.entregasHoy[x.eid]) return '<button type="button" class="pt-ir" data-ir="t-' + esc(x.eid) + '">' + txt + "</button>";
    var h = x.tipo === "repaso" ? "#/sesion/repaso" : x.tipo === "tarjetas" ? "#/tarjetas/" + encodeURIComponent(x.u) : x.tipo === "sesion" ? "#/sesion/" + encodeURIComponent(x.sid) : "#/agenda/calendario";
    return '<a href="' + h + '">' + txt + "</a>";
  }
  function minTxt(m) { return m === null ? "" : PL.duracion(m).replace(/ /g, " "); }
  /* 03 · «Para ponerte al día»: la lista de menos a más y el total */
  function ponerseAlDiaHTML(t) {
    if (!t) return "";
    var cab = '<div class="sec-cab"><h3 id="hDia">Para ponerte al día</h3><span class="sec-nota">de lo más corto a lo más largo</span></div>';
    if (!t.items.length) return '<div class="bloque-hoy pt" aria-labelledby="hDia">' + cab + '<p class="vacio-linea">' + ico("check") + "<span>Nada pendiente con tiempo. Estás al día.</span></p></div>";
    var li = t.items.map(function (x) {
      var tit = esc(x.titulo), meta = esc(x.detalle) + (cuandoTxt(x) ? " · " + cuandoTxt(x) : "");
      var dcha;
      if (x.tipo === "entrega") dcha = x.minutos === null
        ? '<form class="pt-estima" data-estima="' + esc(x.eid) + '"><label><span class="pt-pon">pon tú el tiempo</span><span class="sr"> para ' + tit + ", en minutos</span>" +
          '<input type="number" inputmode="numeric" name="min" min="1" max="600" placeholder="min" required></label><button type="submit" class="boton secundario pt-poner">Apuntar</button></form>'
        : '<span class="pt-min num">' + minTxt(x.minutos) + '</span><button type="button" class="pt-cambiar" data-estima-borrar="' + esc(x.eid) + '">cambiar<span class="sr"> el tiempo de ' + tit + "</span></button>";
      else dcha = '<span class="pt-min num">' + minTxt(x.minutos) + "</span>";
      return '<li class="pt-item pt-' + x.tipo + '"><span class="pt-que">' + enlaceItem(x, t, "<b>" + tit + "</b>") + "<small>" + meta + "</small></span>" + dcha + "</li>";
    }).join("");
    var tot = '<p class="pt-total">Todo lo pendiente: <b class="num">≈ ' + esc(PL.duracion(t.total)) + "</b>" + (t.sinEstimar ? ", más " + (t.sinEstimar === 1 ? "una entrega" : t.sinEstimar + " entregas") + " sin tiempo" : "") + ". No es para hoy: hoy, lo de arriba.</p>";
    var rit = t.ritmo ? '<p class="pt-ritmo">' + ico("info") + "<span>Sesiones ajustadas a tu ritmo: " + (t.ritmo.factor === 1 ? "duran lo previsto" : t.ritmo.factor > 1 ? "te llevan un " + Math.round((t.ritmo.factor - 1) * 100) + " % más de lo previsto" : "te llevan un " + Math.round((1 - t.ritmo.factor) * 100) + " % menos de lo previsto") + " (medido en " + t.ritmo.n + " sesiones).</span></p>" : "";
    return '<div class="bloque-hoy pt" aria-labelledby="hDia">' + cab + '<details class="pt-plegado"' + (PT_ABIERTO ? " open" : "") + ' id="ptPlegado"><summary>Ver todo lo pendiente</summary>' + tot + '<ol class="pt-lista">' + li + "</ol>" + rit + "</details></div>";
  }
  /* 01 · «Tengo X minutos»: arma una tanda con lo más urgente que quepa */
  function tengoHTML(t) {
    if (!t) return "";
    var bot = [10, 25, 45].map(function (m) { return '<button type="button" data-tengo="' + m + '" aria-pressed="' + (TANDA_MIN === m) + '">' + m + " min</button>"; }).join("");
    var otro = TANDA_MIN && [10, 25, 45].indexOf(TANDA_MIN) < 0 ? TANDA_MIN : "";
    var h = '<div class="tengo" role="group" aria-labelledby="hTengo"><h3 id="hTengo" class="tengo-k">¿Cuánto tiempo tienes?</h3>' +
      '<div class="tengo-fila"><div class="segmentado tengo-botones">' + bot + "</div>" +
      '<form class="tengo-otro" data-tengo-form><label for="tengoMin">Otro</label><input id="tengoMin" type="number" inputmode="numeric" name="min" min="5" max="240" placeholder="min" value="' + otro + '"><button type="submit" class="boton secundario">Armar</button></form></div>';
    if (TANDA_MIN) {
      var r = PL.tanda(t.items, TANDA_MIN);
      h += '<div class="tanda" id="tandaRes" tabindex="-1">';
      if (!r.items.length) h += "<p>" + (t.items.length ? "En " + TANDA_MIN + " min no cabe nada de lo pendiente entero. Un bloque de tarjetas sin prisa también cuenta." : "Estás al día: no hay nada pendiente. Si te apetece, un Pomodoro libre.") + "</p>";
      else h += '<p class="tanda-k">Para tus ' + TANDA_MIN + " min, lo más urgente que cabe" + (r.sobran >= 3 ? " (sobran " + r.sobran + ")" : "") + ":</p>" +
        '<ol class="tanda-lista">' + r.items.map(function (x) { return "<li>" + enlaceItem(x, t, "<b>" + esc(x.titulo) + "</b>") + ' <span class="num tanda-min">' + minTxt(x.minutos) + (x.parcial ? " de " + minTxt(t.items.filter(function (y) { return y.id === x.id; })[0].minutos) : "") + "</span>" + (cuandoTxt(x) ? " <small>" + cuandoTxt(x) + "</small>" : "") + "</li>"; }).join("") + "</ol>";
      if (r.sinTiempo.length) h += '<p class="tanda-nota">' + ico("alerta") + "<span>Sin tiempo puesto: " + r.sinTiempo.map(function (x) { return esc(x.titulo) + " (" + cuandoTxt(x) + ")"; }).join(", ") + '. Ponle minutos en <button type="button" class="pt-ir" data-ir="hDia">Para ponerte al día</button>.</span></p>';
      h += '<div class="acciones"><a class="boton" href="#/pomodoro/tanda/' + TANDA_MIN + '">' + ico("reloj") + "Pomodoro de " + TANDA_MIN + " min</a></div></div>";
    } else h += '<p class="tengo-pie"><a href="#/pomodoro">' + ico("reloj") + (PO && PO.enMarcha() ? "Volver al Pomodoro en marcha" : "Pomodoro libre") + "</a></p>";
    return h + "</div>";
  }
  function tandaAnuncio() {
    var t = tiempos(ahora()); if (!t || !TANDA_MIN) return "";
    var r = PL.tanda(t.items, TANDA_MIN);
    return r.items.length ? "Tanda de " + TANDA_MIN + " minutos: " + r.items.map(function (x) { return x.titulo; }).join(", ") + "." : "En " + TANDA_MIN + " minutos no cabe nada de lo pendiente.";
  }
  function decir(t) { var c = $("#anuncio"); if (!c || !t) return; c.textContent = ""; setTimeout(function () { c.textContent = t; }, 60); }
  function ponerEstimacion(id, v) {
    var o = {}, e = leer("personal.estimaciones", {}) || {};
    for (var x in e) if (tiene(e, x)) o[x] = e[x];
    if (v === null) delete o[id]; else o[id] = v;
    if (!guardar("personal.estimaciones", o)) { aviso("No se pudo guardar. Revisa el espacio del navegador.", "error"); return false; }
    return true;
  }

  /* ---------- estudiar para un examen: #/examen/<id del evento> (solo lo que entra, con plan, conceptos y tarjetas) ---------- */
  function pExamen(id) {
    var cabV = function (t) { return { sec: "asignaturas", titulo: "Examen", html: '<header class="cab">' + titulo("Para tu <em>examen</em>") + "</header>" + t }; };
    if (!AG) return cabV(cargando("Cargando la agenda"));
    var ex = null; EVS.forEach(function (e) { if (e.id === id && (e.tipo === "examen" || e.tipo === "oral")) ex = e; });
    if (!ex) return pNada();
    var n = ahora(), dias = L.difDias(ex.date, n), S1 = A[ex.s] || {};
    var d = SS && SS.examenDatos ? SS.examenDatos(ex) : null;
    var cuando = dias < 0 ? "ya pasó" : L.diaRelativo(ex.date, n).toLowerCase();
    var cab = '<header class="cab"><p class="sub">' + esc((S1.nombre || "") + " · examen " + cuando) + (ex.provisional ? " · fecha provisional" : "") + "</p>" +
      titulo(esc(ex.titulo.replace(/^Examen · /, ""))) + (L.alcanceResumen(ex) ? '<p class="sub">Entra: ' + esc(L.alcanceResumen(ex)) + ".</p>" : "") +
      (!L.alcanceResumen(ex) && ex.diapositivas ? '<p class="sub">Entra: diapositivas ' + esc(ex.diapositivas.replace("-", " a ")) + (ex.unidad && D.unidad(ex.unidad) ? " de " + esc(D.unidad(ex.unidad).codigo + " · " + D.unidad(ex.unidad).titulo) : "") + ".</p>" : "") + "</header>";
    var rutaEx = ruta([["Asignaturas", "#/asignaturas"], [S1.nombre || "Asignatura", "#/asignatura/" + ex.s]].concat(ex.unidad && D.unidad(ex.unidad) ? [[D.unidad(ex.unidad).codigo, "#/unidad/" + ex.unidad]] : []).concat([["Examen"]]));
    cab = rutaEx + cab;
    if (!d) return { sec: "asignaturas", titulo: "Examen", subject: ex.s, html: cab + (SS && SS.hayFallo && SS.hayFallo() ? SS.errorHTML("No se pudo reunir lo que entra") : cargando("Reuniendo lo que entra")) };
    var p = PL ? PL.planExamen({ ex: ex, sesiones: d.sesiones, estados: leer("personal.sesiones", {}) || {}, hoy: n, minutosDia: minDia() }) : null;
    var repasoU = ex.unidad || (d.sesiones[0] && d.sesiones[0].unidad);
    var minRep = 15, minTj = Math.max(5, Math.round(d.tarjetas.length * 0.7));
    var repEx = ex.unidad && D.unidad(ex.unidad) && ex.diapositivas ? '<li class="ex-paso ex-destacado"><span class="ex-ico" aria-hidden="true">' + ico("siguiente") + '</span><div><a href="../' + esc(ex.unidad) + '/examen/"><b>Repaso para el examen, todo en una página</b></a><small>lo de la profe, test, casos, tarjetas y chuleta</small></div></li>' : "";
    /* primero, recuperar: práctica con nota (lo fallado va a Errores), las tarjetas puntuadas y releer solo lo fallado */
    var uEx = repasoU && D.unidad(repasoU) ? repasoU : null;
    var paso = function (href, tit, sub, cls) { return '<li class="ex-paso' + (cls ? " " + cls : "") + '"><span class="ex-ico" aria-hidden="true">' + ico("siguiente") + '</span><div><a href="' + esc(href) + '"><b>' + esc(tit) + "</b></a><small>" + esc(sub) + "</small></div></li>"; };
    var recupera = uEx ? paso("#/practica/" + encodeURIComponent(uEx), "Ponte a prueba", "práctica con nota; lo que falles va a Errores · 10\u00a0min", "ex-destacado") +
      paso("#/tarjetas/" + encodeURIComponent(uEx), "Las tarjetas, puntuadas", "dilo antes de girarla; cada una vuelve cuando toca · " + minTj + "\u00a0min") +
      paso("#/errores", "Relee solo lo que fallaste", "tu mazo de errores, no todo el tema") : "";
    var pasos = repEx + d.sesiones.map(function (s) {
      return '<li class="ex-paso' + (s.hecha ? " hecho" : "") + '"><span class="ex-ico" aria-hidden="true">' + ico(s.hecha ? "check" : "siguiente") + '</span><div><a href="#/sesion/' + encodeURIComponent(s.id) + '"><b>' + esc(s.titulo) + "</b></a><small>" + (s.hecha ? "hecha" : s.empezada ? "a medias · sigue donde ibas" : "sesión de estudio") + " · " + s.minutos + "\u00a0min</small></div></li>";
    }).join("") +
      '<li class="ex-paso"><span class="ex-ico" aria-hidden="true">' + ico("siguiente") + '</span><div><a href="../' + esc(repasoU) + "/repaso/#" + esc(d.bloques[0] ? d.bloques[0].id : "") + '"><b>Lo de la profe, tal cual</b></a><small>repaso de ' + (d.bloques.length === 1 ? "su bloque" : "sus " + d.bloques.length + " bloques") + " · " + minRep + "\u00a0min</small></div></li>" +
      '<li class="ex-paso"><span class="ex-ico" aria-hidden="true">' + ico("siguiente") + '</span><div><a href="#ex-tarjetas"><b>Las tarjetas del examen</b></a><small>' + d.tarjetas.length + " tarjetas, solo de lo que entra · " + minTj + "\u00a0min</small></div></li>";
    var conceptos = d.sesiones.map(function (s) {
      return s.conceptos.map(function (c) { return '<li><a href="../' + esc(s.unidad) + "/repaso/#c" + c.n + '"><span class="num">' + c.n + "</span> " + esc(c.titulo) + '</a>' + (c.diapositivas ? "<small>" + esc(L.diapositiva(c.diapositivas)) + "</small>" : "") + "</li>"; }).join("");
    }).join("");
    var tarjetas = d.tarjetas.map(function (o) {
      return '<details class="ex-tj"><summary>' + esc(o.t.frente) + '</summary><div class="rico">' + E.rico(o.t.dorso, o.t.formato, "../" + o.u + "/repaso/") + "</div>" + (o.t.fuente ? '<p class="tj-fuente">' + esc(o.t.fuente) + "</p>" : "") + "</details>";
    }).join("");
    var html = cab +
      (p ? '<div class="plan-ex ritmo-' + p.ritmo + '"><p>' + esc(p.mensaje) + "</p></div>" : "") +
      (recupera ? '<section class="ex-sec" aria-labelledby="hExR"><div class="sec-cab"><h2 id="hExR">Primero, recuperar</h2><span class="mano">sacarlo de la cabeza fija más que releer</span></div><ol class="ex-pasos">' + recupera + "</ol></section>" : "") +
      '<section class="ex-sec" aria-labelledby="hExP"><div class="sec-cab"><h2 id="hExP">' + (recupera ? "Y para completar" : "Cómo prepararlo") + "</h2>" + (tiempoHoyTxt(n) ? '<span class="mano">hoy, unos ' + esc(tiempoHoyTxt(n)) + "</span>" : "") + "</div><ol class=\"ex-pasos\">" + pasos + "</ol></section>" +
      '<section class="ex-sec" aria-labelledby="hExC"><div class="sec-cab"><h2 id="hExC">Lo que entra</h2></div><ol class="ex-conceptos">' + conceptos + "</ol></section>" +
      (d.tarjetas.length ? '<section class="ex-sec" aria-labelledby="hExT" id="ex-tarjetas"><div class="sec-cab"><h2 id="hExT">Tarjetas del examen</h2><span class="mano">dilo antes de abrir</span></div>' + tarjetas + "</section>" : "") +
      '<p class="ex-pie">Mañana, antes del examen: diez minutos con las tarjetas que te costaron. Nada nuevo.</p>';
    return { sec: "asignaturas", titulo: "Examen · " + ex.titulo.replace(/^Examen · /, ""), subject: ex.s, html: html };
  }
  /* «Hoy no puedo»: calla el aviso hasta mañana sin apuntar estudio */
  function avisoNoPuedo(id) {
    if (!guardar("personal.avisos", PL.noPuedo(leer("personal.avisos", {}) || {}, id, ahora()))) { aviso("No se pudo guardar. Revisa el espacio del navegador.", "error"); return; }
    aviso("Vale. Mañana lo vemos.");
    pintar(false);
  }
  function avisoHecho(id) {
    var n = ahora();
    if (id.indexOf("entrega:") === 0) {
      var eid = id.slice(8), h = hechas(), o = {};
      for (var x in h) if (tiene(h, x)) o[x] = h[x];
      o[eid] = n.toISOString();
      if (!guardar("personal.entregadas", o)) { aviso("No se pudo guardar. Revisa el espacio del navegador.", "error"); return; }
      var hay = EVS.some(function (e) { return e.tipo === "entrega" && e.fecha === L.clave(n) && o[e.id]; });
      guardar("personal.planta", L.planta(leer("personal.planta", []), L.clave(n), hay || true));
      aviso("Entregado. Este aviso ya no saldrá.");
    } else {
      guardar("personal.avisos", PL.descartar(leer("personal.avisos", {}) || {}, id, n));
      crecerPlanta();
      aviso("Apuntado. Mañana te lo vuelvo a recordar si el examen sigue cerca.");
    }
    pintar(false);
  }

  var HOJAS = [[58, 104, -1], [60, 94, 1], [58, 84, -1], [59, 74, 1], [57, 64, -1], [57, 54, 1], [58, 44, -1], [60, 36, 1], [59, 27, -1], [58, 20, 1], [59, 15, -1], [58, 12, 1], [60, 10, -1]];
  function plantaHTML() {
    var dias = leer("personal.planta", []), nd = Array.isArray(dias) ? dias.length : 0, hojas = "", forma = L.formaPlanta ? L.formaPlanta(nd) : "hojas";
    for (var i = 0; i < Math.min(nd, HOJAS.length); i++) {
      var p = HOJAS[i], sz = 1 - i * 0.035;
      hojas += '<g class="hoja-p" transform="translate(' + p[0] + " " + p[1] + ") scale(" + (p[2] * sz) + " " + sz + ')"><path d="M0 0 C6 -12 20 -14 28 -10 C22 -2 12 4 0 0 Z"/><path class="vena" d="M1 -1 C9 -6 17 -9 25 -10"/></g>';
    }
    /* pasados 13 días ya no caben hojas: la planta cambia de forma (un botón y después una flor), sin niveles ni números */
    var flor = forma === "boton" ? '<g class="flor-p"><path class="tallo" d="M59 18 C59 12 60 8 59 4"/><ellipse class="flor-boton" cx="59" cy="5" rx="5" ry="7"/></g>'
      : forma === "flor" ? '<g class="flor-p" transform="translate(59 8)">' + [0, 72, 144, 216, 288].map(function (g) { return '<ellipse class="flor-petalo" cx="0" cy="-7" rx="4.5" ry="7" transform="rotate(' + g + ')"/>'; }).join("") + '<circle class="flor-centro" r="4"/></g>' : "";
    var desc = forma === "flor" ? "Planta en flor" : forma === "boton" ? "Planta con un botón a punto de abrirse" : "Planta dibujada con " + nd + (nd === 1 ? " hoja" : " hojas");
    return '<div class="planta" id="planta" data-subject="sost" data-forma="' + forma + '"><svg viewBox="0 0 118 150" role="img" aria-labelledby="plT"><title id="plT">' + desc + ": " + nd + (nd === 1 ? " día con algo hecho" : " días con algo hecho") + ", crece con cada uno</title>" +
      '<path class="tallo" d="M59 118 C57 98 63 84 58 66 C54 50 62 36 59 18"/><g>' + hojas + "</g>" + flor + '<path class="maceta" d="M30 112 H88 L80 146 H38 Z"/><rect class="maceta-borde" x="26" y="106" width="66" height="12" rx="3"/></svg>' +
      '<div><p>Crece con cualquier estudio: una sesión, el repaso, tarjetas, práctica o un bloque de Pomodoro, y al tachar una entrega. Un mal día no la seca: la planta espera a que vuelvas.</p></div></div>';
  }

  function tachar(btn) {
    var id = btn.getAttribute("data-tarea"), li = btn.closest(".tarea"), on = btn.getAttribute("aria-checked") !== "true";
    var h = hechas(), o = {}, n = ahora(), k = L.clave(n);
    for (var x in h) if (tiene(h, x) && x !== id) o[x] = h[x];
    if (on) o[id] = n.toISOString();
    if (!guardar("personal.entregadas", o)) { aviso("No se pudo guardar. Revisa el espacio del navegador.", "error"); return; }
    li.classList.toggle("hecha", on); btn.setAttribute("aria-checked", String(on));
    var antes = leer("personal.planta", []), despues = on ? L.planta(antes, k, true) : antes, crece = despues.length > (Array.isArray(antes) ? antes.length : 0);
    guardar("personal.planta", despues);
    var pl = $("#planta"); if (pl) { pl.outerHTML = plantaHTML(); if (crece) { var g = $("#planta .hoja-p:last-of-type"); if (g) g.classList.add("brota"); } }
    var r = $("#resumen"); if (r) r.textContent = L.resumenHoy(EVS, o, n, L.proximoExamen(EVS, D.UNIDADES, AG.horario, n));
    $$("[data-sem]").forEach(function (el) { el.classList.toggle("tachada", !!o[el.getAttribute("data-sem")]); });
    var t = li.querySelector(".titulo").textContent;
    aviso(on ? t + ": hecho." + (crece ? " Sale una hoja en la planta." : "") : t + ": otra vez pendiente.");
    tic();
  }

  /* ================= AGENDA ================= */
  var calVista = "mes", calMes = null;
  function pestanasAgenda(cual) {
    return '<nav aria-label="Agenda: horario o calendario"><ul class="pestanas">' + [["horario", "Horario", "#/agenda", "ipe"], ["calendario", "Calendario", "#/agenda/calendario", "lab"]].map(function (t) {
      return '<li><a class="pestana" data-subject="' + t[3] + '" href="' + t[2] + '"' + (t[0] === cual ? ' aria-current="page"' : "") + ">" + t[1] + "</a></li>";
    }).join("") + "</ul></nav>";
  }
  function pAgenda(arg) {
    var cal = arg === "calendario";
    var r = { sec: "agenda", titulo: cal ? "Calendario" : "Horario", pestanas: pestanasAgenda(cal ? "calendario" : "horario"), cuadricula: true };
    var falta = sinAgenda();
    if (falta) { r.html = '<header class="cab">' + titulo(cal ? "Calen<em>dario</em>" : "Horario <em>de la semana</em>") + "</header>" + falta; return r; }
    r.html = cal ? calendario() : horario();
    r.tic = !cal;
    r.animar = function (M) {
      /* la línea de «ahora» entra barriendo la columna, como un rotulador */
      var la = $("#ahoraLinea i", vista);
      if (la) M.animar(la, [{ clipPath: "inset(0 100% 0 0)" }, { clipPath: "inset(0 0 0 0)" }], { duration: 600, delay: 200, easing: M.CURVA.trazo, sinFundido: true }, "ahora");
      /* el mes nuevo llega desde el lado hacia el que se pasa */
      var mes = $(".mes", vista);
      if (mes && dirMes) M.animar(mes, [{ opacity: 0, transform: "translateX(" + dirMes * 28 + "px)" }, { opacity: 1, transform: "none" }], { duration: 280, easing: M.CURVA.salida }, "mes");
      dirMes = 0;
      if (mes) deslizarMes(mes);
    };
    return r;
  }
  function seg(grupo, valor, opciones, etiqueta) {
    return '<div class="segmentado" role="group" aria-label="' + etiqueta + '">' + opciones.map(function (o) {
      return '<button type="button" data-' + grupo + '="' + o[0] + '" aria-pressed="' + (o[0] === valor) + '">' + o[1] + "</button>";
    }).join("") + "</div>";
  }
  var DIASL = ["", "Lunes", "Martes", "Miércoles", "Jueves", "Viernes"], DIASA = ["", "L", "M", "X", "J", "V"];
  function horario() {
    var f = fmtHora(), F = AG.franjas, n = ahora(), dow = n.getDay(), nm = n.getHours() * 60 + n.getMinutes();
    /* se escapa el texto (viene del JSON de la agenda), no el HTML de la celda */
    var horaCol = function (t) { var h = esc(L.h12(t, true)); t = esc(t); return f === "12" ? "<span>" + h + "</span>" : f === "24" ? "<span>" + t + "</span>" : "<span>" + t + "</span><small>" + h + "</small>"; };
    var out = '<div class="h-dia" style="grid-row:1;grid-column:1"><span class="sr">Hora</span></div>';
    for (var d = 1; d <= 5; d++) out += '<div class="h-dia' + (d === dow ? " hoy" : "") + '" style="grid-row:1;grid-column:' + (d + 1) + '"><span class="ab" aria-hidden="true">' + DIASA[d] + '</span><span class="completo">' + DIASL[d] + '</span><span class="sr">' + (d === dow ? " (hoy)" : "") + "</span></div>";
    F.forEach(function (fr, i) {
      out += '<div class="h-hora" style="grid-row:' + (i + 2) + ';grid-column:1">' + horaCol(fr.inicio) + "</div>";
      if (fr.recreo) out += '<div class="recreo" style="grid-row:' + (i + 2) + '">recreo · ' + L.rango(fr.inicio, fr.fin, f === "ambas" ? "24" : f) + "</div>";
    });
    var fi = function (t, fin) { for (var i = 0; i < F.length; i++) if ((fin ? F[i].fin : F[i].inicio) === t) return i; return 0; };
    AG.horario.forEach(function (h) {
      var s = L.sid(h.asig), S1 = A[s], a = L.hm(h.inicio), b = L.hm(h.fin), ya = h.dia === dow && nm >= a[0] * 60 + a[1] && nm < b[0] * 60 + b[1];
      var pf = h.profesor || prof(s);
      out += '<div class="celda' + (h.lab ? " es-lab" : "") + (ya ? " es-ahora" : "") + '" data-subject="' + esc(s) + '" style="grid-row:' + (fi(h.inicio) + 2) + "/" + (fi(h.fin, true) + 3) + ";grid-column:" + (h.dia + 1) + '">' +
        '<span class="ab" aria-hidden="true">' + S1.ab + '</span><span class="completo">' + S1.nombre + "</span>" + (pf ? '<small class="completo">' + esc(pf) + "</small>" : "") + (h.nota ? "<small>" + esc(h.nota) + "</small>" : "") +
        '<small class="completo">' + esc(L.rango(h.inicio, h.fin, f === "ambas" ? "24" : f)) + "</small>" +
        '<span class="sr">, ' + DIASL[h.dia] + " de " + esc(L.rango(h.inicio, h.fin, f).replace("–", " a ")) + (pf ? ", con " + esc(pf) : "") + (h.lab ? ", práctica en el laboratorio" : "") + (ya ? ", ahora" : "") + "</span></div>";
    });
    out += lineaAhora(n);
    var hoyL = AG.horario.filter(function (h) { return h.dia === dow; }).map(function (h) {
      var s = L.sid(h.asig);
      return '<li data-subject="' + esc(s) + '"><span class="t num">' + (f === "ambas" ? esc(h.inicio + "–" + h.fin) + "<small>" + esc(L.h12r(h.inicio, h.fin)) + "</small>" : esc(L.rango(h.inicio, h.fin, f))) + "</span><span><b>" + A[s].nombre + "</b>" + (h.profesor || prof(s) ? " · " + esc(h.profesor || prof(s)) : "") + (h.lab ? " · práctica en el laboratorio" : "") + (h.nota ? " · " + esc(h.nota) : "") + "</span></li>";
    }).join("");
    var orden = D.ORDEN_ASIG;
    return '<header class="cab">' + titulo("Horario <em>de la semana</em>") +
      '<p class="sub">' + esc(AG.curso.nombre) + (AG.curso.centro ? " · " + esc(AG.curso.centro) : "") + " · tarde, " + L.rango("14:45", "20:45", f) + "</p></header>" +
      '<div class="fila-ctl"><span class="ctl-etq" id="etqHora">Ver la hora en</span>' + seg("hora", f, [["ambas", "Ambas"], ["24", "24 h"], ["12", "12 h"]], "Formato de la hora") + "</div>" +
      '<div class="horario-caja"><div class="horario" role="group" aria-label="Horario semanal" style="grid-template-rows:auto repeat(' + F.length + ',minmax(48px,auto))">' + out + "</div></div>" +
      '<ul class="leyenda" aria-label="Leyenda">' + orden.map(function (k) { return '<li data-subject="' + k + '"><i></i>' + A[k].nombre + (prof(k) ? " · " + esc(prof(k)) : "") + "</li>"; }).join("") + '<li data-subject="bio"><i class="l-lab"></i>Clase en el laboratorio</li></ul>' +
      '<div class="rejilla"><section aria-labelledby="hHoyH"><div class="sec-cab"><h2 id="hHoyH">Hoy, <span class="fluor">' + (DIASL[dow] || L.DIAS[dow]).toLowerCase() + "</span></h2></div>" +
      (hoyL ? '<ul class="lista-dia">' + hoyL + "</ul>" : '<div class="nota"><span class="mano">Hoy no hay clase.</span></div>') + "</section>" +
      '<section aria-label="Nota"><div class="nota"><span class="mano">Miércoles, ' + L.rango("18:55", "19:50", f) + ": Gestión es hora de tutoría. Recreo, " + L.rango("17:30", "18:00", f) + ".</span></div></section></div>";
  }

  /* la línea de «ahora»: cruza la columna de hoy a la altura de la hora real, dentro de su franja. Solo en horas de clase. */
  function posAhora(n) {
    var F = AG.franjas, dow = n.getDay(), nm = n.getHours() * 60 + n.getMinutes() + n.getSeconds() / 60;
    if (dow < 1 || dow > 5) return null;
    for (var i = 0; i < F.length; i++) {
      var a = L.hm(F[i].inicio), b = L.hm(F[i].fin), ia = a[0] * 60 + a[1], ib = b[0] * 60 + b[1];
      if (nm >= ia && nm < ib) return { fila: i + 2, col: dow + 1, pct: ((nm - ia) / (ib - ia) * 100).toFixed(2) };
    }
    return null;
  }
  function lineaAhora(n) {
    var p = posAhora(n); if (!p) return "";
    return '<div class="ahora-linea" id="ahoraLinea" aria-hidden="true" style="grid-row:' + p.fila + ";grid-column:" + p.col + ";--p:" + p.pct + '%"><i></i><span class="ahora-hora num">' + L.pad(n.getHours()) + ":" + L.pad(n.getMinutes()) + "</span></div>";
  }
  function moverAhora() {
    var el = $("#ahoraLinea"), p = posAhora(ahora()); if (!el) return;
    if (!p) { el.remove(); return; }
    var n = ahora();
    el.style.gridRow = String(p.fila); el.style.gridColumn = String(p.col); el.style.setProperty("--p", p.pct + "%");
    var h = el.querySelector(".ahora-hora"); if (h) h.textContent = L.pad(n.getHours()) + ":" + L.pad(n.getMinutes());
  }

  var MIN_M = new Date(2026, 8, 1), MAX_M = new Date(2027, 5, 1), dirMes = 0;
  function itemsClave(cal, filtro) {
    var it = [];
    AG.calendario.forEach(function (c) { it.push({ k: c.fecha || c.desde, fin: c.hasta, txt: c.nota || L.TIPO[c.tipo] || c.tipo }); });
    EVS.forEach(function (e) { it.push({ k: e.fecha, txt: A[e.s].nombre + " · " + e.titulo + (e.hora ? " · " + L.hora(e.hora, fmtHora()) : " · en clase") + (e.fechaAgenda ? " · fecha corregida por ti" : ""), s: e.s, ev: e }); });
    L.prepararRecordatorios(misRecs()).forEach(function (r) { it.push({ k: r.fecha, txt: (A[r.s] ? A[r.s].nombre + " · " : "") + r.titulo + " · tu recordatorio", s: A[r.s] ? r.s : null }); });
    it.sort(function (a, b) { return a.k < b.k ? -1 : a.k > b.k ? 1 : 0; });
    if (filtro) {
      var y = filtro.getFullYear() * 12 + filtro.getMonth();
      it = it.filter(function (x) { var a = L.parseDia(x.k), b = x.fin ? L.parseDia(x.fin) : a; return a.getFullYear() * 12 + a.getMonth() <= y && b.getFullYear() * 12 + b.getMonth() >= y; });
    }
    var nk = L.clave(ahora());
    if (!it.length) return '<p class="mano">Nada apuntado este mes.</p>';
    return '<ul class="claves">' + it.map(function (x) {
      var a = L.parseDia(x.k), l = a.getDate() + " " + L.MESES[a.getMonth()].slice(0, 3) + (x.fin ? " – " + L.parseDia(x.fin).getDate() + " " + L.MESES[L.parseDia(x.fin).getMonth()].slice(0, 3) : "");
      var pas = (x.fin || x.k) < nk;
      return '<li class="' + (pas ? "pasada" : "") + '"' + (x.s ? ' data-subject="' + x.s + '"' : "") + '><span class="d num">' + l + "</span><span>" + esc(x.txt) + (pas ? '<span class="sr"> (pasada)</span>' : "") + (x.ev && L.alcanceResumen(x.ev) ? '<small class="clave-nota">' + esc(L.alcanceResumen(x.ev)) + "</small>" : "") + (x.ev && x.ev.provisional ? " " + provisional(x.ev, true) + (x.ev.nota && !pas ? '<small class="clave-nota">' + esc(x.ev.nota) + "</small>" : "") : "") + "</span></li>";
    }).join("") + "</ul>";
  }
  /* pasar de mes deslizando el calendario con el dedo; los botones ‹ › siguen siendo la vía principal */
  function deslizarMes(mes) {
    var x0 = null, y0 = 0, id = null;
    mes.addEventListener("pointerdown", function (ev) { if (ev.pointerType === "mouse") return; x0 = ev.clientX; y0 = ev.clientY; id = ev.pointerId; });
    var soltar = function (ev) {
      if (x0 === null || ev.pointerId !== id) return;
      var dx = ev.clientX - x0, dy = ev.clientY - y0; x0 = null;
      if (Math.abs(dx) < 60 || Math.abs(dx) < Math.abs(dy) * 1.5) return;
      var b = $('[data-mes="' + (dx < 0 ? 1 : -1) + '"]:not([disabled])'); if (b) b.click();
    };
    mes.addEventListener("pointerup", soltar);
    mes.addEventListener("pointercancel", function () { x0 = null; });
  }
  var NUM = ["ninguno", "uno", "dos", "tres", "cuatro", "cinco", "seis"];
  function notaMes(m) {
    var y = m.getFullYear(), mo = m.getMonth();
    var evs = EVS.filter(function (e) { return e.date.getFullYear() === y && e.date.getMonth() === mo; });
    var p = [];
    if (evs.length) {
      var ex = evs.filter(function (e) { return e.tipo === "examen"; }).length, en = evs.filter(function (e) { return e.tipo === "entrega"; }).length, or = evs.filter(function (e) { return e.tipo === "oral"; }).length, b = [];
      if (ex) b.push((NUM[ex] || ex) + (ex === 1 ? " examen" : " exámenes")); if (en) b.push((en === 1 ? "una" : NUM[en] || en) + (en === 1 ? " entrega" : " entregas")); if (or) b.push((or === 1 ? "un" : NUM[or] || or) + (or === 1 ? " oral" : " orales"));
      p.push("Este mes: " + b.slice(0, -1).join(", ") + (b.length > 1 ? " y " : "") + b[b.length - 1] + ".");
    }
    AG.calendario.forEach(function (c) { var f = L.parseDia(c.fecha || c.desde); if (f.getFullYear() === y && f.getMonth() === mo && c.tipo === "fin-trimestre") p.push("El " + L.DIAS[f.getDay()] + " " + f.getDate() + ": " + (c.nota || "fin de trimestre").toLowerCase() + "."); });
    var fest = AG.calendario.filter(function (c) { var f = L.parseDia(c.fecha || c.desde); return c.tipo === "festivo" && f.getFullYear() === y && f.getMonth() === mo; }).length;
    if (fest) p.push(fest === 1 ? "Hay un festivo." : "Hay " + (NUM[fest] || fest) + " festivos.");
    return p.length ? p.join(" ") : "Mes tranquilo: no hay exámenes ni entregas apuntados.";
  }
  var LEYENDA_CAL = '<ul class="leyenda" aria-label="Leyenda"><li><i class="l-festivo"></i>Festivo</li><li><i class="l-sinclase"></i>Sin clase</li><li><i class="l-practicas"></i>Prácticas</li><li><i class="l-recuperacion"></i>Recuperaciones</li><li><i class="l-clave"></i>Fecha clave</li><li><i class="l-provisional"></i>Fecha provisional</li><li><i class="l-hoy"></i>Hoy</li></ul>';
  function calendario() {
    var n = ahora();
    if (!calMes) { calMes = new Date(n.getFullYear(), n.getMonth(), 1); if (calMes < MIN_M) calMes = MIN_M; if (calMes > MAX_M) calMes = MAX_M; }
    var cab = '<header class="cab">' + titulo("Calen<em>dario</em>") + '<p class="sub">Curso ' + esc(AG.curso.anio) + ": del " + L.fechaLarga(L.parseDia(AG.curso.inicio)).replace(/^\S+ /, "") + " al " + L.fechaLarga(L.parseDia(AG.curso.fin)).replace(/^\S+ /, "") + "</p></header>" +
      '<div class="fila-ctl">' + seg("cal", calVista, [["mes", "Mes"], ["curso", "Curso"]], "Vista del calendario") + "</div>";
    if (calVista === "curso") {
      var out = "";
      for (var i = 0; i < 10; i++) {
        var m = new Date(2026, 8 + i, 1), y = m.getFullYear(), mo = m.getMonth(), off = (m.getDay() + 6) % 7, nd = new Date(y, mo + 1, 0).getDate(), g = "";
        for (var j = 0; j < off; j++) g += '<i class="o"></i>';
        for (var d = 1; d <= nd; d++) {
          var dt = new Date(y, mo, d), inf = L.infoDia(AG.calendario, EVS, L.clave(dt)), c = inf.cls.slice();
          if (inf.evs.length) { c.push("con-ev"); if (inf.evs.some(function (e) { return e.provisional; })) c.push("es-provisional"); }
          if (dt.getDay() === 0 || dt.getDay() === 6) c.push("es-finde");
          if (L.clave(dt) === L.clave(n)) c.push("es-hoy");
          g += '<i class="' + esc(c.join(" ")) + '"' + (inf.evs.length ? ' data-subject="' + esc(inf.evs[0].s) + '"' : "") + ">" + d + "</i>";
        }
        out += '<div class="mini"><h3>' + L.MESES[mo] + (mo === 0 || i === 0 ? " " + y : "") + '</h3><div class="mini-g" aria-hidden="true">' + g + "</div></div>";
      }
      return cab + '<div class="curso">' + out + "</div>" + LEYENDA_CAL.replace("</ul>", '<li><i class="l-ev"></i>Examen o entrega</li></ul>') +
        '<section class="bloque-claves" aria-labelledby="hFc"><div class="sec-cab"><h2 id="hFc">Fechas clave</h2><span class="mano">lo pasado, en gris</span></div>' + itemsClave(AG.calendario, null) + "</section>" + tusFechas();
    }
    var y2 = calMes.getFullYear(), mo2 = calMes.getMonth(), off2 = (new Date(y2, mo2, 1).getDay() + 6) % 7, nd2 = new Date(y2, mo2 + 1, 0).getDate(), celdas = "";
    ["L", "M", "X", "J", "V", "S", "D"].forEach(function (x) { celdas += '<div class="dds" aria-hidden="true">' + x + "</div>"; });
    for (var q = 0; q < off2; q++) celdas += '<div class="dia fuera" aria-hidden="true"></div>';
    for (var dd = 1; dd <= nd2; dd++) {
      var dt2 = new Date(y2, mo2, dd), kk = L.clave(dt2), inf2 = L.infoDia(AG.calendario, EVS, kk), fin = dt2.getDay() === 0 || dt2.getDay() === 6, hoy = kk === L.clave(n);
      var sr = dd + " de " + L.MESES[mo2] + (inf2.notas.length ? ": " + inf2.notas.join(", ") : "") + (inf2.evs.length ? ". " + inf2.evs.map(function (e) { return A[e.s].nombre + ", " + e.titulo + (e.provisional ? " (fecha provisional, puede cambiar)" : ""); }).join("; ") : "") + (hoy ? " (hoy)" : "");
      celdas += '<div class="dia' + (inf2.evs.some(function (e) { return e.provisional; }) ? " es-provisional" : "") + (fin ? " es-finde" : "") + (hoy ? " es-hoy" : "") + (inf2.cls.length ? " " + esc(inf2.cls.join(" ")) : "") + '" role="listitem" aria-label="' + esc(sr) + '"><span class="n" aria-hidden="true">' + dd + "</span>" +
        (inf2.notas.length ? '<span class="dia-nota" aria-hidden="true">' + esc(inf2.notas[0]) + "</span>" : "") +
        inf2.evs.map(function (e) { return '<span class="ev" data-subject="' + esc(e.s) + '" aria-hidden="true">' + esc(A[e.s].ab + " · " + e.titulo.replace(/^Examen · /, "Ex. ") + (e.provisional ? " (prov.)" : "")) + "</span>"; }).join("") +
        (inf2.evs.length ? '<span class="puntos" aria-hidden="true">' + inf2.evs.map(function (e) { return '<i data-subject="' + esc(e.s) + '"></i>'; }).join("") + "</span>" : "") + "</div>";
    }
    return cab +
      '<div class="mes-nav"><button class="boton icono secundario" type="button" data-mes="-1" aria-label="Mes anterior"' + (calMes <= MIN_M ? " disabled" : "") + ">" + ico("volver") + '</button><h2 aria-live="polite">' + L.may(L.MESES[mo2]) + " " + y2 + '</h2><button class="boton icono secundario" type="button" data-mes="1" aria-label="Mes siguiente"' + (calMes >= MAX_M ? " disabled" : "") + ">" + ico("siguiente") + "</button></div>" +
      '<div class="mes" role="list" aria-label="' + L.MESES[mo2] + " de " + y2 + '">' + celdas + "</div>" + LEYENDA_CAL +
      '<div class="rejilla"><section aria-labelledby="hEm"><div class="sec-cab"><h2 id="hEm">Este mes</h2><span class="mano">fechas que importan</span></div>' + itemsClave(AG.calendario, calMes) + "</section>" +
      '<section aria-label="Nota del mes"><div class="nota"><span class="mano">' + esc(notaMes(calMes)) + "</span></div></section></div>" + tusFechas();
  }

  /* lo que viene, con tus cambios: corregir la fecha de un examen o entrega, apuntar recordatorios y llevártelo al calendario del móvil */
  var REC_ABIERTO = false;
  function diaCorto(f) { var d = L.parseDia(f); return d.getDate() + " " + L.MESES[d.getMonth()].slice(0, 3); }
  function tusFechas() {
    var n = ahora(), hoyK = L.clave(n), lista = L.proximas(EVS, misRecs(), n);
    var li = lista.map(function (e) {
      var id = esc(e.id), quien = e.mio ? "Tu recordatorio" + (A[e.s] ? " · " + A[e.s].nombre : "") : A[e.s] ? A[e.s].nombre : "";
      var extra = e.mio
        ? '<button type="button" class="boton secundario" data-rec-borrar="' + id + '">Borrar<span class="sr"> el recordatorio ' + esc(e.titulo) + "</span></button>"
        : '<details class="intencion-p"><summary>' + ico("siguiente", "pl-ico") + 'Corregir la fecha<span class="sr"> de ' + esc(e.titulo) + "</span></summary>" +
          '<form class="intencion-f" data-fecha-form="' + id + '"><label for="fx-' + id + '">Fecha nueva</label><input id="fx-' + id + '" name="fecha" type="date" required min="' + hoyK + '" value="' + esc(e.fecha) + '"><button type="submit" class="boton secundario">Guardar fecha</button></form>' +
          (e.fechaAgenda ? '<button type="button" class="boton secundario" data-fecha-quitar="' + id + '">Volver a la de la agenda (' + diaCorto(e.fechaAgenda) + ")</button>" : "") + "</details>";
      return "<li" + (A[e.s] ? ' data-subject="' + esc(e.s) + '"' : "") + '><span class="t">' + L.may(L.fechaLarga(e.date)) + "</span><span><b>" + esc(e.titulo) + "</b>" +
        (quien ? '<span class="ev-nota">' + esc(quien) + (e.fechaAgenda ? " · fecha corregida por ti" : "") + "</span>" : "") + extra + "</span></li>";
    }).join("");
    var opts = '<option value="">Nada en concreto</option><optgroup label="Asignaturas">' + D.ORDEN_ASIG.map(function (s) { return '<option value="s:' + s + '">' + esc(A[s].nombre) + "</option>"; }).join("") +
      '</optgroup><optgroup label="Unidades">' + D.UNIDADES.map(function (u) { return '<option value="u:' + esc(u.id) + '">' + esc(u.codigo + " · " + u.tema) + "</option>"; }).join("") + "</optgroup>";
    var nuevo = '<details class="intencion-p" id="recNuevo"' + (REC_ABIERTO ? " open" : "") + "><summary>" + ico("siguiente", "pl-ico") + "Añadir un recordatorio</summary>" +
      '<form class="rec-f" data-rec-form><label for="recTit">Qué</label><input id="recTit" name="titulo" type="text" maxlength="80" required autocomplete="off">' +
      '<label for="recDia">Día</label><input id="recDia" name="fecha" type="date" required min="' + hoyK + '">' +
      '<label for="recDe">De qué asignatura o unidad (si quieres)</label><select id="recDe" name="de">' + opts + "</select>" +
      '<button type="submit" class="boton">Apuntar recordatorio</button></form></details>';
    return '<section class="tus-fechas" aria-labelledby="hTf"><div class="sec-cab"><h2 id="hTf" tabindex="-1">Lo que viene</h2><span class="mano">con tus cambios</span></div>' +
      '<p class="sub">¿Ha cambiado una fecha en clase? Corrígela aquí. Tus cambios y recordatorios se quedan en este móvil y van en tu copia de seguridad.</p>' +
      (li ? '<ul class="lista-dia">' + li + "</ul>" : '<p class="vacio-linea">' + ico("calendario") + "<span>Nada apuntado por delante.</span></p>") + nuevo +
      (li ? '<p class="ics-p"><button type="button" class="boton secundario" data-ics>' + ico("descargar") + 'Descargar para tu calendario (.ics)</button></p><p class="sub">Lo que viene, con tus cambios. Ábrelo en el móvil para añadirlo a tu calendario; si cambias algo, descárgalo otra vez.</p>' : "") + "</section>";
  }
  /* el .ics se hace aquí mismo (L.calendarioIcs) y se descarga con un Blob: no pasa por ningún servidor */
  function descargarIcs() {
    var items = L.proximas(EVS, misRecs(), ahora()).map(function (e) {
      return { uid: e.id + "@enfoque-tsapc", titulo: (A[e.s] ? A[e.s].nombre + " · " : "") + e.titulo, fecha: e.fecha, hora: e.hora || null, nota: [e.nota || "", e.fechaAgenda ? "Fecha corregida por ti." : ""].join(" ").trim() };
    });
    var url = URL.createObjectURL(new Blob([L.calendarioIcs(items, new Date())], { type: "text/calendar;charset=utf-8" })), a = document.createElement("a");
    a.href = url; a.download = "enfoque-fechas.ics"; document.body.appendChild(a); a.click(); a.remove();
    setTimeout(function () { URL.revokeObjectURL(url); }, 2000);
    decir("Descargado: " + items.length + (items.length === 1 ? " fecha." : " fechas."));
  }

  /* ================= ASIGNATURAS ================= */
  function pAsignaturas() {
    var li = D.ORDEN_ASIG.map(function (s, i) {
      var S1 = A[s], u = unidadesDe(s), pf = prof(s);
      return '<li><a class="portaobjetos lateral asig-tarjeta" data-subject="' + s + '" href="#/asignatura/' + s + '">' +
        '<span class="porta-etq" aria-hidden="true"><span class="porta-cod">' + esc(S1.ab.toUpperCase()) + "</span></span>" +
        '<span class="porta-muestra asig-txt"><span class="asig-nombre-g">' + S1.nombre + "</span>" + (pf ? '<span class="asig-prof">' + esc(pf) + "</span>" : "") +
        (u.length ? '<span class="asig-cuenta"><b class="num">' + u.length + "</b> " + (u.length === 1 ? "unidad" : "unidades") + "</span>" : '<span class="asig-cuenta pronto-txt">Pronto: aún sin unidades</span>') + (BOL ? BOL.indicador("asignatura", s) : "") + "</span></a></li>";
    }).join("");
    return { sec: "asignaturas", titulo: "Asignaturas", html: '<header class="cab">' + titulo("Asig<em>naturas</em>") + '<p class="sub">Ocho asignaturas, un color cada una. Toca una para ver sus unidades.</p>' +
      '<p class="centro-entrar"><a class="boton secundario" href="../centro/">' + ico("abrir-fuera") + "Entrar al centro en 3D</a><span class=\"mano\">cada puerta, una asignatura</span></p></header><ul class=\"asignaturas\">" + li + "</ul>" };
  }
  function pAsignatura(s) {
    if (!tiene(A, s)) return pNada();
    var S1 = A[s], u = unidadesDe(s), n = ahora(), pf = prof(s);
    var cab = ruta([["Asignaturas", "#/asignaturas"], [S1.nombre]]) + '<header class="cab cab-porta">' +
      porta(s, S1.ab.toUpperCase(), u.length ? u.length + (u.length === 1 ? " unidad" : " unidades") + " · 1.º" : "pronto · 1.º", titulo(S1.nombre) + '<p class="sub">' + S1.completo + (pf ? " · " + esc(pf) : "") + "</p>") + "</header>" + infoAsig(s);
    var evs = EVS.filter(function (e) { return e.s === s; });
    var fechas = '<section aria-labelledby="hLt"><div class="sec-cab"><h2 id="hLt">Fechas de ' + S1.nombre + "</h2></div>" + (evs.length ? '<ul class="lista-dia">' + evs.map(function (e) {
      var pas = !L.sigue(e, n);
      return '<li data-subject="' + s + '" class="' + (pas ? "pasada" : "") + '"><span class="t">' + L.may(L.fechaLarga(e.date)) + '</span><span><b>' + esc(e.titulo) + "</b>" + (pas ? '<span class="sr"> (pasada)</span>' : "") + (e.provisional && !pas ? " " + provisional(e) : "") + (L.alcanceResumen(e) ? '<span class="ev-nota">' + esc(L.alcanceResumen(e)) + "</span>" : "") + (e.nota ? '<span class="ev-nota">' + esc(e.nota) + "</span>" : "") + "</span></li>";
    }).join("") + "</ul>" : '<p class="vacio-linea">' + ico("calendario") + "<span>Nada apuntado todavía.</span></p>") + "</section>";
    var cuerpo;
    if (u.length) {
      cuerpo = '<ol class="unidades">' + u.map(function (x) {
        var p = progresoDe(x, true);
        return '<li><a class="unidad-fila" href="#/unidad/' + x.id + '"><span class="u-cod">' + esc(x.codigo) + '</span><span class="u-txt"><span class="u-tit">' + esc(x.titulo) + '</span><span class="u-tema">' + esc(x.tema) + "</span>" + (BOL ? BOL.indicador("unidad", x.id) : "") +
          (p ? '<span class="mini-barra" aria-hidden="true"><i style="width:' + p.pct + '%"></i></span><span class="sr">Repaso: ' + p.hechos + " de " + p.total + "</span>" : "") + "</span>" + insigniaExamen(x, n) + ico("siguiente", "u-flecha") + "</a></li>";
      }).join("") + "</ol>" + (AG ? fechas : "");
    } else {
      cuerpo = '<p class="pronto"><span class="sello">Pronto</span></p><p>Todavía no hay unidades subidas de ' + S1.nombre + ". Cuando lleguen, aparecerán aquí con su repaso y su simulacro.</p>" + (AG ? fechas : "");
    }
    return { sec: "asignaturas", titulo: S1.nombre, subject: s, html: cab + cuerpo, montar: function () { if (BOL) BOL.visitar("asignatura", s); } };
  }

  /* ================= UNIDAD ================= */
  /* lo que se escribe en la zona esmerilada: «Tema 3 · 2º examen» */
  /* «1er examen» y «2º examen» de los datos, escritos como se abrevian: «1.er», «2.º» */
  function ordinal(t) { return String(t || "").replace(/(\d)er\b/g, "$1.er").replace(/(\d)º/g, "$1.º"); }
  function diapDe(u) {
    var t = String(u.tema || "").split(" · ")[0], cod = String(u.codigo || "");
    if (t && cod.indexOf(t) >= 0) return u.examen && cod.indexOf(u.examen) < 0 ? ordinal(u.examen) : "1.º curso";
    return ordinal(t && t !== u.examen && t.length <= 14 ? t + " · " + u.examen : u.examen);
  }
  /* ---------- preguntas para hacer en clase (app/profe/<u>.json): se marcan como hechas y se apunta la respuesta ---------- */
  var PROFE = {}, PROFE_IDX = null, PROFE_CARGA = {};
  var TIPO_PP = { entender: "Para entender", laboratorio: "Tu oficio en el laboratorio", caso: "Un caso real", examen: "Para el examen" };
  function cargarProfe(clave, url, fin) {
    if (PROFE_CARGA[clave]) return;
    PROFE_CARGA[clave] = 1;
    fetch(url, { credentials: "same-origin" }).then(function (r) { if (!r.ok) throw new Error(r.status); return r.json(); })
      .then(fin).catch(function () { fin(null); })
      .then(function () { if (/^#\/unidad\//.test(location.hash)) pintar(true); });
  }
  function preguntasProfe(u) {
    if (PROFE_IDX === null) { cargarProfe("_idx", "profe/indice.json", function (j) { PROFE_IDX = j && Array.isArray(j.unidades) ? j.unidades : []; }); return null; }
    if (PROFE_IDX.indexOf(u) < 0) return false;
    if (!tiene(PROFE, u)) { cargarProfe(u, "profe/" + u + ".json", function (j) { PROFE[u] = j && Array.isArray(j.preguntas) ? j.preguntas : []; }); return null; }
    return PROFE[u];
  }
  function profeEstado(u) { var o = leer(["personal", "preguntasProfe", u], {}); return o && typeof o === "object" ? o : {}; }
  function preguntasProfeHTML(u) {
    var l = preguntasProfe(u.id); if (!l || !l.length) return "";
    var est = profeEstado(u.id), hechas = l.filter(function (q) { return est[q.id] && est[q.id].hecha; }).length;
    return '<section class="pp" aria-labelledby="hPp"><div class="sec-cab"><h2 id="hPp">Para preguntar en clase</h2><span class="sec-nota">' + hechas + " de " + l.length + ' hechas</span></div>' +
      '<p class="pp-intro">Preguntas para sacar más de cada clase. Salen de las diapositivas; no son de la profe. Cuando hagas una, márcala y apunta lo que te respondió.</p><ol class="pp-lista">' +
      l.map(function (q) {
        var e = est[q.id] || {}, on = !!e.hecha;
        return '<li class="pp-item' + (on ? " hecha" : "") + '"><p class="pp-k"><span class="pp-tipo">' + esc(TIPO_PP[q.tipo] || q.tipo) + '</span> · <a href="../' + esc(u.id) + "/repaso/#c" + (+q.n) + '">' + (/^[0-9]/.test(q.diap) ? "diap. " : "") + esc(q.diap) + "</a></p>" +
          '<p class="pp-q">' + esc(q.pregunta) + '</p><p class="pp-por">' + esc(q.porque) + "</p>" +
          '<button type="button" class="boton secundario pp-boton" data-pp="' + esc(u.id) + ":" + esc(q.id) + '" aria-pressed="' + on + '">' + ico(on ? "check" : "info") + (on ? "La pregunté" : "Marcar como preguntada") + "</button>" +
          (on ? '<label class="pp-lbl" for="pp-' + esc(q.id) + '">Lo que te respondió</label><textarea id="pp-' + esc(q.id) + '" rows="3" data-pp-nota="' + esc(u.id) + ":" + esc(q.id) + '" placeholder="Apúntalo con tus palabras.">' + esc(e.nota || "") + "</textarea>" : "") + "</li>";
      }).join("") + "</ol></section>";
  }
  function profeMarcar(k) {
    var p = k.split(":"), u = p[0], id = p[1]; if (!u || !id) return;
    var o = profeEstado(u), e = o[id] && typeof o[id] === "object" ? o[id] : {};
    if (e.hecha) delete e.hecha; else e.hecha = L.clave(ahora());
    o[id] = e;
    if (!guardar(["personal", "preguntasProfe", u], o)) { aviso("No se pudo guardar. Revisa el espacio del navegador.", "error"); return; }
    aviso(e.hecha ? "Apuntada. Escribe debajo lo que te respondió." : "Desmarcada.");
    pintar(false); var b = document.querySelector('[data-pp="' + k + '"]'); if (b) b.focus({ preventScroll: true });
  }
  var ppTm = null;
  document.addEventListener("input", function (ev) {
    var t = ev.target; if (!t || !t.getAttribute || !t.getAttribute("data-pp-nota")) return;
    var p = t.getAttribute("data-pp-nota").split(":");
    clearTimeout(ppTm); ppTm = setTimeout(function () { var o = profeEstado(p[0]), e = o[p[1]] && typeof o[p[1]] === "object" ? o[p[1]] : {}; e.nota = t.value.slice(0, 2000); o[p[1]] = e; guardar(["personal", "preguntasProfe", p[0]], o); }, 400);
  });

  function pUnidad(id) {
    var u = D.unidad(id); if (!u) return pNada();
    var S1 = A[u.s], n = ahora(), pf = prof(u.s), p = progresoDe(u, true), ev = EVS.filter(function (e) { return L.enUnidad(e, u.id); })[0];
    /* si el examen dice qué entra (sesiones o diapositivas), se marca bloque a bloque */
    var exU = ev && ev.unidad === u.id && (ev.tipo === "examen" || ev.tipo === "oral") && (Array.isArray(ev.sesiones) && ev.sesiones.length || ev.diapositivas) ? ev : null;
    var entran = exU && SS && SS.bloquesExamen ? SS.bloquesExamen(exU) : null;
    var marcar = !!(entran && entran.length && entran.length < u.bloques.length);
    var listaBl = '<ol class="bloques' + (marcar ? " con-examen" : "") + '">' + u.bloques.map(function (b, i) {
      var dentro = marcar && entran.indexOf(i + 1) >= 0;
      return "<li" + (dentro ? ' class="entra"' : "") + "><span>" + esc(b) + (dentro ? ' <span class="insignia entra-ex">' + ico("check") + "entra en el examen</span>" : "") + "</span></li>";
    }).join("") + "</ol>";
    var notaBl = marcar ? '<p class="bl-nota">' + ico("info") + "<span>Al examen" + (exU.date ? " del " + exU.date.getDate() + " de " + L.MESES[exU.date.getMonth()] : "") + " entran " + (entran.length === 1 ? "el bloque " + entran[0] : "los bloques " + entran.slice(0, -1).join(", ") + " y " + entran[entran.length - 1]) + (exU.diapositivas ? " (diapositivas " + esc(String(exU.diapositivas).replace("-", " a ")) + ")" : "") + ".</span></p>" : "";
    var notas = '<a class="nota-boton" href="../' + esc(u.repaso.web) + '"><b>Repaso</b><span class="mano">' + (u.porEntregas ? "entrega a entrega" : "bloque a bloque") + '</span><span class="ext">Abrir el repaso' + ico("siguiente") + "</span></a>" +
      (u.simulacro && u.simulacro.web ? '<a class="nota-boton amarilla" href="../' + esc(u.simulacro.web) + '"><b>Simulacro</b><span class="mano">' + esc(u.simulacro.webt || "como el examen") + '</span><span class="ext">Abrir el simulacro' + ico("siguiente") + "</span></a>" : "") +
      E.unidadNotas(u) +
      (MP ? '<a class="nota-boton" href="#/mapa/' + esc(u.id) + '"><b>Mapa del tema</b><span class="mano">bloques y conceptos de un vistazo</span><span class="ext">Ver el mapa' + ico("siguiente") + "</span></a>" : "") +
      (function () { var pp = preguntasProfe(u.id); return pp && pp.length ? '<button type="button" class="nota-boton lila" data-ir="hPp"><b>Para preguntar en clase</b><span class="mano">' + pp.length + ' preguntas para la profe</span></button>' : ""; })() +
      (u.id === "bio3" ? '<a class="nota-boton" data-subject="bio" href="#/lectura/franklin"><b>Lectura</b><span class="mano">La historia de Rosalind Franklin</span></a>' : "");
    var mat = [];
    if (u.repaso.pdf) mat.push(["Repaso en PDF", u.repaso.pdf]);
    if (u.simulacro && u.simulacro.pdf) mat.push(["Simulacro en PDF", u.simulacro.pdf]);
    u.extra.forEach(function (x) { mat.push(x); });
    var html = ruta([["Asignaturas", "#/asignaturas"], [S1.nombre, "#/asignatura/" + u.s], [u.codigo]]) +
      '<header class="cab cab-porta">' + porta(u.s, u.codigo.toUpperCase(), diapDe(u), titulo(esc(u.titulo)) + '<p class="sub">' + esc(u.tema) + (pf ? " · " + esc(pf) : "") + "</p>") + insigniaExamen(u, n) + (BOL ? BOL.indicador("unidad", u.id) : "") + "</header>" +
      (p ? barra(p, "Repaso dominado") : "") + E.unidadResumen(u) + (SS ? SS.unidadBloque(u.id) : "") +
      '<div class="rejilla rejilla-unidad"><section aria-labelledby="hBl"><div class="sec-cab"><h2 id="hBl">Lo que trae la unidad</h2><span class="sec-nota">' + (u.porEntregas ? "por entregas" : "bloque a bloque") + "</span></div>" + notaBl + listaBl + "</section>" +
      '<section aria-labelledby="hEs"><div class="sec-cab"><h2 id="hEs">Para estudiar</h2><span class="sec-nota">empieza por el repaso</span></div><div class="notas-fila">' + notas + "</div>" +
      (ev && (ev.nota || L.alcanceUnidad(ev, u.id)) ? '<div class="nota nota-ex"><span class="mano">' + esc(ev.titulo) + ". " + (L.alcanceUnidad(ev, u.id) ? esc(L.may(L.alcanceUnidad(ev, u.id))) + ". " : "") + esc(ev.nota || "") + "</span></div>" : "") +
      (mat.length ? '<h3 class="mat-tit">Material</h3><ul class="material">' + mat.map(function (m) { var pdf = /\.pdf$/i.test(m[1]); return '<li><a href="../' + esc(m[1]) + '">' + ico(pdf ? "descargar" : "abrir-fuera") + esc(m[0]) + (pdf ? ' <span class="tipo">PDF</span>' : "") + "</a></li>"; }).join("") + "</ul>" : "") +
      "</section></div>" + preguntasProfeHTML(u);
    return { sec: "asignaturas", titulo: u.codigo + " · " + u.titulo, subject: u.s, html: html, montar: function () { if (BOL) BOL.visitar("unidad", u.id); } };
  }

  /* ---------- lectura de Bio 3 (texto y dibujos de la maqueta, tal cual) ---------- */
  function photo51SVG() {
    var d = ""; for (var k = 1; k <= 6; k++) {
      var dx = k * 8.2, dy = k * 10.5, w = 11 - k * 0.6, o = (0.9 - k * 0.09).toFixed(2);
      [[1, 1], [1, -1], [-1, 1], [-1, -1]].forEach(function (q) { d += '<rect x="' + (100 + q[0] * dx - w / 2).toFixed(1) + '" y="' + (100 + q[1] * dy - 1.8).toFixed(1) + '" width="' + w.toFixed(1) + '" height="3.6" rx="1.6" fill="#1b1b1b" opacity="' + o + '"/>'; });
    }
    return '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 200 200" width="400" height="400"><defs><radialGradient id="p51" cx="50%" cy="50%" r="50%"><stop offset="0" stop-color="#b9b9b5"/><stop offset=".55" stop-color="#8e8e8a"/><stop offset=".8" stop-color="#5d5d5a"/><stop offset="1" stop-color="#3a3a38"/></radialGradient></defs>' +
      '<rect width="200" height="200" fill="#111"/><rect x="10" y="10" width="180" height="180" fill="#e9e7e1"/><circle cx="100" cy="100" r="82" fill="url(#p51)"/>' +
      '<path d="M38 62 Q100 18 162 62 L150 74 Q100 40 50 74 Z" fill="#232321" opacity=".85"/><path d="M38 138 Q100 182 162 138 L150 126 Q100 160 50 126 Z" fill="#232321" opacity=".85"/>' +
      d + '<circle cx="100" cy="100" r="5" fill="#fafafa"/><circle cx="100" cy="100" r="8" fill="none" stroke="#2a2a28" stroke-width="2"/></svg>';
  }
  function franklinSVG() {
    return '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 300 380" width="600" height="760"><defs><linearGradient id="fbg" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#e7d6b6"/><stop offset="1" stop-color="#c7ab80"/></linearGradient><radialGradient id="fsk" cx="45%" cy="40%" r="60%"><stop offset="0" stop-color="#f1d6bb"/><stop offset="1" stop-color="#d3a985"/></radialGradient></defs>' +
      '<rect width="300" height="380" fill="url(#fbg)"/><circle cx="150" cy="170" r="128" fill="#f3e6cc" opacity=".55"/>' +
      '<path d="M30 380 C40 300 90 276 150 276 C210 276 260 300 270 380 Z" fill="#2f2a33"/>' +
      '<path d="M112 282 L150 330 L188 282 L170 276 L150 300 L130 276 Z" fill="#f6f2ea"/>' +
      '<path d="M130 232 L130 282 Q150 296 170 282 L170 232 Z" fill="#dcb08c"/>' +
      '<ellipse cx="150" cy="178" rx="47" ry="62" fill="url(#fsk)"/>' +
      '<path d="M92 196 C80 120 112 88 156 90 C200 92 222 126 210 192 C214 218 206 238 194 246 C198 222 196 200 190 182 C186 152 176 138 164 130 C150 142 124 140 110 128 C106 150 106 176 110 196 C112 216 106 238 98 246 C88 232 88 212 92 196 Z" fill="#3a2618"/>' +
      '<path d="M110 128 C122 112 150 104 176 112" stroke="#5a3a24" stroke-width="3" fill="none" opacity=".7"/><path d="M98 200 C102 214 98 226 94 232" stroke="#5a3a24" stroke-width="2.4" fill="none" opacity=".7"/><path d="M204 198 C200 212 204 224 208 230" stroke="#5a3a24" stroke-width="2.4" fill="none" opacity=".7"/>' +
      '<path d="M118 160 Q130 153 142 159" stroke="#3a2618" stroke-width="3.2" fill="none" stroke-linecap="round"/><path d="M160 159 Q172 153 184 160" stroke="#3a2618" stroke-width="3.2" fill="none" stroke-linecap="round"/>' +
      '<ellipse cx="131" cy="172" rx="7.5" ry="4.6" fill="#fff"/><circle cx="131" cy="172" r="3.4" fill="#2b1d14"/><ellipse cx="171" cy="172" rx="7.5" ry="4.6" fill="#fff"/><circle cx="171" cy="172" r="3.4" fill="#2b1d14"/>' +
      '<path d="M151 176 Q147 196 152 202 Q156 204 160 201" stroke="#b07f5f" stroke-width="2.4" fill="none" stroke-linecap="round"/>' +
      '<path d="M137 216 Q151 225 165 216 Q151 220 137 216 Z" fill="#c05f66"/>' +
      '<ellipse cx="118" cy="200" rx="10" ry="6" fill="#e59a8a" opacity=".3"/><ellipse cx="184" cy="200" rx="10" ry="6" fill="#e59a8a" opacity=".3"/>' +
      '<rect x="0" y="0" width="300" height="380" fill="none" stroke="#8a6a44" stroke-width="6"/></svg>';
  }
  function svgUrl(svg) { return "data:image/svg+xml;charset=utf-8," + encodeURIComponent(svg); }
  function pLectura(arg) {
    if (arg !== "franklin") return pNada();
    var foto = '<figure class="lec-foto"><span class="washi" aria-hidden="true"></span><img src="' + svgUrl(photo51SVG()) + '" alt="Fotografía 51: un patrón de manchas en forma de cruz, señal de una estructura en hélice" width="240" height="240"><figcaption class="mano">Fotografía 51</figcaption></figure>';
    var cuerpo = D.FRANKLIN.map(function (t) {
      if (t === "@foto") return foto;
      var q = /^(¿|Había una gran pregunta|Pero aquí viene)/.test(t);
      return "<p" + (q ? ' class="lec-q"' : "") + ">" + esc(t) + "</p>";
    }).join("");
    var html = ruta([["Asignaturas", "#/asignaturas"], ["Biología Molecular", "#/asignatura/bio"], ["Bio 3", "#/unidad/bio3"], ["Lectura"]]) +
      '<header class="cab">' + titulo('La historia de <span class="fluor asig">Rosalind Franklin</span>') + '<p class="sub">Bio 3 · Ácidos nucleicos · lectura de clase</p></header>' +
      '<div class="lectura-rejilla"><article class="lectura">' + cuerpo + '<div class="nota nota-pregunta"><span class="mano">' + esc(D.FRANKLIN_PREGUNTA) + "</span></div></article>" +
      '<aside class="lec-lado"><figure class="lec-retrato"><span class="washi derecha" aria-hidden="true"></span><img src="' + svgUrl(franklinSVG()) + '" alt="Retrato ilustrado de Rosalind Franklin" width="300" height="380"><figcaption><b>Rosalind Franklin</b><span>1920 · 1958 · química</span></figcaption></figure>' +
      '<a class="nota-boton lila" href="#/unidad/bio3"><b>Ácidos nucleicos</b><span class="mano">volver a la unidad</span></a></aside></div>';
    return { sec: "asignaturas", titulo: "Rosalind Franklin", subject: "bio", html: html };
  }

  /* ================= ERRORES ================= */
  function pErrores() {
    var uni = leer("unidades", {}), filas = [];
    D.UNIDADES.forEach(function (u) {
      var sm = tiene(uni, u.id) && uni[u.id] && uni[u.id].simulacro;
      if (!sm || typeof sm !== "object") return;
      var r = sm.a && typeof sm.a === "object" ? Object.keys(sm.a).length : 0, au = sm.self && typeof sm.self === "object" ? Object.keys(sm.self).length : 0;
      if (r + au === 0) return;
      filas.push('<li data-subject="' + u.s + '"><a class="unidad-fila" href="../' + esc(u.simulacro.web) + '"><span class="u-cod">' + esc(u.codigo) + '</span><span class="u-txt"><span class="u-tit">' + esc(u.titulo) + '</span><span class="u-tema">' + (r ? r + (r === 1 ? " respuesta guardada" : " respuestas guardadas") : "") + (r && au ? " · " : "") + (au ? au + (au === 1 ? " respuesta escrita" : " respuestas escritas") : "") + "</span></span>" + ico("siguiente", "u-flecha") + "</a></li>");
    });
    var html = '<header class="cab">' + titulo("Err<em>ores</em>") + '<p class="sub">Lo que falles en los simulacros, para repasarlo hasta que salga solo.</p></header>' +
      E.errores() +
      (filas.length ? '<section aria-labelledby="hSg"><div class="sec-cab"><h2 id="hSg">Simulacros de siempre empezados</h2><span class="mano">guardados en este móvil</span></div><ul class="unidades">' + filas.join("") + "</ul></section>" : "");
    return { sec: "errores", titulo: "Errores", html: html };
  }

  /* ================= MI MESA ================= */
  /* ---------- colección: una pegatina por unidad dominada al 100 % (tsapc:v2 › personal.coleccion) ----------
     Nunca se borra. Si pasan días sin repasar esa unidad (tarjetas o práctica), la pegatina palidece; al repasar, recupera el color. */
  function coleccion() { return L.coleccionLimpia(leer("personal.coleccion", {})); }
  function completas() { return D.UNIDADES.filter(function (u) { var p = progresoDe(u); return p && p.total > 0 && p.hechos >= p.total; }).map(function (u) { return u.id; }); }
  function estamparColeccion() {
    var r = L.estampar(leer("personal.coleccion", {}), completas(), L.clave(ahora()));
    if (r.nuevas.length) guardar("personal.coleccion", r.col);
    return r.col;
  }
  function refrescarColeccion(id) {
    var antes = coleccion(), hoy = L.clave(ahora());
    if (!antes[id] || antes[id].ultimo >= hoy) return;
    guardar("personal.coleccion", L.refrescar(antes, id, hoy));
  }
  var PALIDEZ = ["", "algo pálida", "pálida", "muy pálida"];
  function hace(dias) { return dias <= 0 ? "hoy" : dias === 1 ? "ayer" : "hace " + dias + " días"; }
  function fechaCorta(k) { var d = L.parseDia(k); return d.getDate() + " " + L.MESES[d.getMonth()].slice(0, 3); }
  /* en la colección cabe poco: «IPE · Tema 3» se queda en «IPE 3» */
  function codCorto(u) { return String(u.codigo).replace(/ · Tema /, " "); }
  function albumHTML(col) {
    var hoy = L.clave(ahora()), n = 0;
    var li = D.UNIDADES.map(function (u) {
      var e = col[u.id];
      if (!e) return '<li class="hueco" data-subject="' + u.s + '"><span class="hueco-marco" aria-hidden="true"></span><span class="alb-cod">' + esc(codCorto(u)) + '</span><span class="sr">' + esc(u.codigo + " · " + u.titulo) + ": todavía sin pegatina</span></li>";
      n++;
      var pz = L.palidez(e, hoy), dias = L.difDias(L.parseDia(hoy), L.parseDia(e.ultimo));
      return '<li class="ganada' + (e.vista ? "" : " nueva") + '" data-subject="' + u.s + '" data-palidez="' + pz + '" data-unidad="' + esc(u.id) + '">' +
        '<a href="#/unidad/' + esc(u.id) + '" aria-label="' + esc(u.codigo + " · " + u.titulo + ": dominada desde el " + fechaCorta(e.desde) + ", repasada " + hace(dias) + (pz ? ", " + PALIDEZ[pz] : "")) + '">' +
        pegatina(u.pegatina, u.s, "quieta") + '<span class="alb-cod" aria-hidden="true">' + esc(codCorto(u)) + "</span>" + (pz ? '<span class="alb-pal" aria-hidden="true">' + hace(dias) + "</span>" : "") + "</a></li>";
    }).join("");
    return '<section class="ancho" aria-labelledby="hCol"><div class="sec-cab"><h2 id="hCol">Tu colección</h2><span class="mano">' + n + " de " + D.UNIDADES.length + "</span></div>" +
      '<p class="sub">Cuando dominas una unidad entera en su repaso, ganas su pegatina. Si pasa una semana sin repasarla (tarjetas o práctica), se va poniendo pálida; nunca se pierde y recupera el color al volver.</p>' +
      '<ul class="album" role="list">' + li + "</ul></section>";
  }

  var instalar = null;
  window.addEventListener("beforeinstallprompt", function (e) { e.preventDefault(); instalar = e; var b = $("#instalar"); if (b) b.hidden = false; });
  function pMesa() {
    var p = prefs(), tema = p.tema === "papel" || p.tema === "noche" ? p.tema : "sistema", f = fmtHora(), col = estamparColeccion();
    var html = '<header class="cab">' + titulo("Mi <em>mesa</em>") + '<p class="sub">Tu colección, cómo se ve, cómo se guarda y cómo llevarla en el móvil.</p></header>' +
      '<div class="rejilla rejilla-mesa">' + albumHTML(col) +
      '<section aria-labelledby="hTe"><h2 id="hTe">Tema</h2><p class="sub">Papel de día, noche para la última hora. «Sistema» sigue al móvil.</p>' + seg("tema", tema, [["sistema", "Sistema"], ["papel", "Papel"], ["noche", "Noche"]], "Tema") + "</section>" +
      '<section aria-labelledby="hMin"><h2 id="hMin">Tu tiempo al día</h2><p class="sub">Con esto se calcula tu plan hasta cada examen. Mejor poco y todos los días.</p>' + seg("mindia", String(minDia()), [["10", "10 min"], ["20", "20 min"], ["30", "30 min"], ["45", "45 min"], ["60", "1 h"]], "Minutos de estudio al día") + "</section>" +
      '<section aria-labelledby="hHo"><h2 id="hHo">Formato de hora</h2><p class="sub">La primera clase: <b class="num" id="ejHora">' + L.hora("14:45", f) + "</b></p>" + seg("hora", f, [["ambas", "Ambas"], ["24", "24 h"], ["12", "12 h"]], "Formato de la hora") + "</section>" +
      '<section class="ancho" aria-labelledby="hCo"><h2 id="hCo">Copia de seguridad</h2><p>Tu progreso se guarda en este dispositivo. Haz una copia para no perderlo o para pasarlo a otro móvil. Al restaurar no se borra nada que no venga en la copia.</p>' +
      '<div class="acciones-copia"><button class="boton" type="button" id="bkSave">' + ico("descargar") + 'Guardar copia de mi progreso</button><button class="boton secundario" type="button" id="bkCopy">Copiar al portapapeles</button>' +
      '<label class="boton secundario archivo">' + ico("subir") + 'Restaurar una copia<input class="sr" type="file" id="bkLoad" accept="application/json,.json"></label></div><p class="copia-msg" id="bkMsg" role="status" aria-live="polite"></p></section>' +
      '<section class="ancho" aria-labelledby="hIn"><h2 id="hIn">Cómo instalarla en el móvil</h2><button class="boton" type="button" id="instalar"' + (instalar ? "" : " hidden") + ">Instalar Enfoque</button>" +
      '<div class="instalar"><div><h3>iPhone (Safari)</h3><ol><li>Abre esta página en Safari.</li><li>Toca <b>Compartir</b> (el cuadrado con la flecha hacia arriba).</li><li>Elige <b>Añadir a pantalla de inicio</b> y luego <b>Añadir</b>.</li></ol></div>' +
      '<div><h3>Android (Chrome)</h3><ol><li>Abre esta página en Chrome.</li><li>Toca el menú <svg class="ico" role="img" aria-label="de tres puntos" focusable="false"><use href="' + SPR + 'i-mas-vertical"/></svg> de arriba a la derecha.</li><li>Elige <b>Instalar aplicación</b> o <b>Añadir a pantalla de inicio</b>.</li></ol></div>' +
      '<div><h3>Ordenador (Chrome o Edge)</h3><ol><li>En la barra de direcciones, pulsa el icono de instalar.</li><li>Confirma con <b>Instalar</b>.</li></ol></div></div>' +
      '<p class="sub">Después de la primera visita funciona sin conexión.</p></section>' +
      (G ? '<section aria-labelledby="hGu"><h2 id="hGu">La guía</h2><p class="sub">Tres pasos en Hoy: lo siguiente, tu examen y lo pendiente. Las demás pantallas traen una pista la primera vez que entras.</p><p><a class="boton secundario" href="#/guia">' + ico("info") + "Ver la guía otra vez</a></p></section>" : "") +
      (BOL ? BOL.version() : "") +
      '<section aria-labelledby="hCr"><h2 id="hCr">Letras</h2><ul class="creditos"><li><b class="f-fraunces">Fraunces</b> · The Fraunces Project Authors (Undercase Type)</li><li><b>Atkinson Hyperlegible</b> · Braille Institute of America</li><li><b class="num">Atkinson Hyperlegible Mono</b> · The Atkinson Hyperlegible Mono Project Authors</li><li><b class="mano">Caveat</b> · The Caveat Project Authors</li></ul><p class="sub">Todas con licencia SIL Open Font License 1.1. <a href="../assets/corte/fuentes/OFL.txt">Leer la licencia</a>.</p></section>' +
      "</div>";
    return {
      sec: "mesa", titulo: "Mi mesa", html: html, montar: function () {
        if (window.tsapcCopia) {
          try { window.tsapcCopia.iniciar({ storage: localStorage, msg: $("#bkMsg"), botonGuardar: $("#bkSave"), entradaArchivo: $("#bkLoad"), botonCopiar: $("#bkCopy") }); }
          catch (_) { $("#bkMsg").textContent = "Este navegador no deja leer el almacenamiento: no se puede hacer copia."; }
        }
        var bi = $("#instalar"); if (bi) bi.addEventListener("click", function () { if (!instalar) return; instalar.prompt(); instalar.userChoice.then(function () { instalar = null; bi.hidden = true; }); });
      },
      /* las pegatinas recién ganadas se estampan una vez (con un poco de giro) y quedan vistas */
      animar: function (M) {
        var nuevas = $$(".album .nueva", vista);
        if (!nuevas.length) return;
        nuevas.forEach(function (li, i) {
          var pg = li.querySelector(".pegatina");
          M.animar(pg, [{ transform: "scale(1.6) rotate(-14deg)", opacity: 0 }, { transform: "scale(.94) rotate(3deg)", opacity: 1, offset: 0.7 }, { transform: "none", opacity: 1 }], { duration: 520, delay: 120 + i * 140, easing: M.CURVA.muelle, fill: "both" }, "estampa-" + i);
        });
        M.sentir(12);
        guardar("personal.coleccion", L.marcarVistas(coleccion()));
        aviso(nuevas.length === 1 ? "Pegatina nueva en tu colección." : nuevas.length + " pegatinas nuevas en tu colección.");
      }
    };
  }
  function aplicarTema(t) {
    var r = document.documentElement;
    if (t === "papel" || t === "noche") r.setAttribute("data-theme", t); else r.removeAttribute("data-theme");
    $$('meta[name="theme-color"]').forEach(function (m, i) { m.setAttribute("content", t === "papel" ? "#fbf8f1" : t === "noche" ? "#14132a" : (i === 0 ? "#fbf8f1" : "#14132a")); });
  }

  function pNada() {
    return { sec: "", titulo: "No encontrada", html: '<header class="cab">' + titulo("Esta página <em>no está</em>") + '</header><div class="estado"><svg aria-hidden="true"><use href="' + SPR + 'i-info"/></svg><div><h2 class="estado-tit">No hay nada en esta dirección</h2><p>Puede que el enlace esté mal escrito o que la unidad aún no exista.</p><div class="acciones"><a class="boton" href="#/hoy">Ir a Hoy</a></div></div></div>' };
  }

  /* tras responder: el foco no se queda fuera de la vista y el resultado se anuncia en una región viva fija */
  function anunciar() {
    var st = $("[role=status]", vista), t = st && (st.innerText || st.textContent).replace(/\s+/g, " ").trim(), c = $("#anuncio");
    if (!t || !c) return;
    c.textContent = ""; setTimeout(function () { c.textContent = t; }, 60);
  }
  function repintar(sel, arriba) {
    pintar(!arriba);
    var b = sel && $(sel, vista);
    if (b) {
      b.focus({ preventScroll: !arriba });
      if (!arriba) { var r = b.getBoundingClientRect(); if (r.top < 0 || r.bottom > window.innerHeight) b.scrollIntoView({ block: "nearest" }); }
    }
    anunciar();
  }

  /* ================= estudiar (app/estudio.js) ================= */
  var E = window.CorteEstudio({ D: D, A: A, esc: esc, ico: ico, SPR: SPR, MESES: L.MESES, ahora: ahora, leer: leer, guardar: guardarEstudio, vispera: vispera, aviso: aviso, cargando: cargando, ruta: ruta, titulo: titulo, pegatina: canal, refrescar: refrescarColeccion,
    pintar: function (q) { pintar(q); }, repintar: repintar });
  /* sesión de estudio (app/sesion.js): misterio → descubre → sin mirar → resuelve → lo de otros días */
  /* el examen que guía «Tu sesión de hoy»: solo si cae en los próximos 14 días */
  function examenGuia() {
    if (!AG) return null; var n = ahora(), ex = L.proximoExamen(EVS, D.UNIDADES, AG.horario, n);
    if (!ex || L.difDias(ex.date, n) > 14) return null;
    return { ex: ex, cuando: L.diaRelativo(ex.date, n) };
  }
  var SS = window.CorteSesion ? window.CorteSesion({ examen: examenGuia, vispera: vispera, D: D, A: A, esc: esc, ico: ico, MESES: L.MESES, ahora: ahora, leer: leer, guardar: guardar, aviso: aviso, cargando: cargando, ruta: ruta, titulo: titulo, pegatina: canal, refrescar: refrescarColeccion, rico: E.rico,
    pintar: function (q) { pintar(q); }, repintar: repintar }) : null;
  /* bienvenida (app/bienvenida.js): la primera vez, llegada → guía → Hoy; #/guia para volver a ver la guía */
  var MARCA = window.EnfoqueMarca || null;
  var G = window.CorteGuia ? window.CorteGuia({ leer: leer, guardar: guardar, M: M, unidades: D.UNIDADES.length, logo: MARCA ? MARCA.logo : null, simbolo: MARCA ? MARCA.simbolo : null, sesionHoy: function () { return SS && SS.sesionHoy ? SS.sesionHoy() : null; }, unidadHoy: unidadHoy }) : null;
  /* la unidad que la guía enseña: la de la sesión de hoy (o la primera con sesiones; si no hay, la primera) */
  function unidadHoy() {
    var h = SS && SS.sesionHoy ? SS.sesionHoy() : null, u = null;
    if (SS && SS.unidadBloque) u = D.UNIDADES.filter(function (x) { var b = SS.unidadBloque(x.id); return h ? b.indexOf('href="' + h + '"') >= 0 : !!b; })[0];
    return (u || D.UNIDADES[0]).id;
  }
  function pGuia() { return G ? G.pantalla() : pNada(); }
  function pLlegada() { return G && G.llegada ? G.llegada() : pNada(); }
  /* ¿hay algo guardado ya? Entonces no es la primera vez */
  function hayProgreso() {
    var u = leer("unidades", {}), pl = leer("personal.planta", []), se = leer("personal.sesiones", {});
    return !!((u && typeof u === "object" && Object.keys(u).length) || (Array.isArray(pl) && pl.length) || Object.keys(hechas()).length || (se && typeof se === "object" && Object.keys(se).length));
  }
  /* la sesión, tal cual la pinta sesion.js; aquí solo se añade, bajo su cabecera, el enlace al Pomodoro */
  function pSesionE(id) {
    if (!SS) return pNada();
    var p = SS.sesion(id);
    if (p && PO && typeof p.html === "string" && p.html.indexOf("</header>") > 0) p.html = p.html.replace("</header>", "</header>" + '<p class="pomo-enlace"><a href="' + (PO.enMarcha() ? "#/pomodoro" : "#/pomodoro/sesion/" + encodeURIComponent(id)) + '">' + ico("reloj") + (PO.enMarcha() ? "Pomodoro en marcha" : "Estudiar esto con Pomodoro") + "</a></p>");
    return p;
  }
  /* Pomodoro (app/pomodoro.js): #/pomodoro, #/pomodoro/sesion/<id>, #/pomodoro/tanda/<min> */
  var PO = window.EnfoquePomodoro ? window.EnfoquePomodoro.crear({ leer: leer, guardar: guardarEstudio, aviso: aviso, ahora: ahora, esc: esc, ico: ico, titulo: titulo,
    duracion: function (m) { return PL ? PL.duracion(m) : m + " min"; }, anunciar: decir, tituloSesion: tituloSesion, pintar: function (q) { pintar(q); } }) : null;
  function pPomodoro(tipo, arg) {
    if (!PO) return pNada();
    cargarIndice();
    var p = PO.pantalla(tipo, arg);
    if (p) { p.sec = ""; p.html = ruta([["Hoy", "#/hoy"], ["Pomodoro"]]) + p.html; }
    return p;
  }
  /* mapa del tema (app/mapa.js): #/mapa/<u>, sacado de <u>/repaso/contenido.json */
  var MP = window.EnfoqueMapa ? window.EnfoqueMapa.crear({ D: D, A: A, esc: esc, ico: ico, SPR: SPR, ruta: ruta, titulo: titulo, cargando: cargando, rico: E.rico, diapositiva: L.diapositiva, pintar: function (q) { pintar(q); } }) : null;
  function pMapa(id) { return (MP && MP.pantalla(id)) || pNada(); }
  function pPractica(id, a2) { return E.practica(id, a2) || pNada(); }
  function pTarjetas(id) { return E.tarjetas(id) || pNada(); }

  /* el Boletín (app/boletin.js): novedades, aviso al entrar, indicadores e historial en #/boletin */
  var BOL = window.EnfoqueBoletin && window.EnfoqueNovedades ? window.EnfoqueBoletin.crear({ D: D, A: A, esc: esc, ico: ico, SPR: SPR, MESES: L.MESES, ahora: ahora, leer: leer, guardar: guardar, titulo: titulo, cargando: cargando,
    aviso: aviso, decir: decir, M: M, hayProgreso: hayProgreso, pintar: function (q) { pintar(q); },
    alCargar: function () { if (/^#\/(asignaturas|asignatura\/|unidad\/|mesa|boletin)/.test(location.hash)) pintar(true); } }) : null;
  function pBoletin(arg) { return BOL ? BOL.pantalla(arg) : pNada(); }

  /* ================= rutas y pintado ================= */
  var PANT = { hoy: pHoy, agenda: pAgenda, asignaturas: pAsignaturas, asignatura: pAsignatura, unidad: pUnidad, lectura: pLectura, errores: pErrores, mesa: pMesa, practica: pPractica, tarjetas: pTarjetas, sesion: pSesionE, guia: pGuia, llegada: pLlegada, examen: pExamen, pomodoro: pPomodoro, mapa: pMapa, boletin: pBoletin };
  function leerRuta() {
    var h = location.hash.replace(/^#\/?/, ""), p = h.split("/");
    var arg = null, arg2 = null; try { arg = p[1] ? decodeURIComponent(p[1]) : null; arg2 = p[2] ? decodeURIComponent(p[2]) : null; } catch (_) {}
    return { sec: p[0] || "hoy", arg: arg, arg2: arg2 };
  }
  var io = "IntersectionObserver" in window ? new IntersectionObserver(function (es) {
    es.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add("dibujada"); io.unobserve(e.target); } });
  }, { threshold: 0.3 }) : null;
  function dibujar() {
    var quietas = M.modo() !== "completo" || !io;
    $$(".pegatina.dibujar", vista).forEach(function (el) { if (quietas) el.classList.add("dibujada"); else io.observe(el); });
  }
  var actual = null, PISTA = null;
  function pintar(quieta) {
    var r = leerRuta(), f = tiene(PANT, r.sec) ? PANT[r.sec] : pNada, p;
    try { p = f(r.arg, r.arg2); } catch (err) { p = { sec: "", titulo: "Error", html: '<header class="cab">' + titulo("Algo se ha <em>torcido</em>") + '</header><div class="estado es-error" role="alert"><svg aria-hidden="true"><use href="' + SPR + 'i-alerta"/></svg><div><h2 class="estado-tit">No se pudo pintar esta pantalla</h2><p>Tus datos no se han tocado. Prueba a recargar.</p></div></div>' }; }
    /* la pista de la primera vez que se entra en esta pantalla (bienvenida.js), bajo su cabecera */
    PISTA = null;
    var clP = r.sec === "sesion" && r.arg === "repaso" ? null : r.sec, ph = G && G.pista && clP && typeof p.html === "string" ? G.pista(clP) : "";
    if (ph) { PISTA = clP; p.html = p.html.indexOf("</header>") > 0 ? p.html.replace("</header>", "</header>" + ph) : ph + p.html; }
    var y = window.scrollY;
    M.cortarTodo();                                   /* nada se queda a medias al repintar */
    /* modo examen: mientras se hace un intento en modo examen, nada se mueve (mov.js lo lee aquí) */
    if (p.examen) document.documentElement.setAttribute("data-examen", "1"); else document.documentElement.removeAttribute("data-examen");
    vista.innerHTML = p.html;
    if (p.subject) vista.setAttribute("data-subject", p.subject); else vista.removeAttribute("data-subject");
    var pt = $("#pestanas");
    if (p.pestanas) { pt.innerHTML = p.pestanas; mesa.classList.add("con-pestanas"); } else { pt.innerHTML = ""; mesa.classList.remove("con-pestanas"); }
    document.title = p.titulo + " · Enfoque";
    if (p.cuadricula) vista.setAttribute("data-cuadricula", ""); else vista.removeAttribute("data-cuadricula");
    $$("#barra a").forEach(function (a) { if (a.getAttribute("data-sec") === p.sec) a.setAttribute("aria-current", "page"); else a.removeAttribute("aria-current"); });
    if (p.montar) p.montar();
    dibujar();
    actual = p;
    tic();
    /* cada pantalla anima lo suyo después de pintarse; un fallo aquí nunca rompe la pantalla */
    if (p.animar) { try { p.animar(M); } catch (_) {} }
    if (quieta) { window.scrollTo(0, y); return; }
    window.scrollTo(0, 0);
    var h1 = $("#titulo"); if (h1) h1.focus({ preventScroll: true });
  }
  /* cambio de pantalla: completo = la hoja pasa (View Transition o entrada suave); reducido = fundido de 150 ms; examen = nada */
  function cambiar() {
    M.mov(function () {
      if (document.startViewTransition) { document.startViewTransition(function () { pintar(false); }); return; }
      pintar(false);
      M.anim(vista, [{ opacity: 0, transform: "translateY(6px)" }, { opacity: 1, transform: "none" }], { duration: 220, easing: M.CURVA.salida }, "vista");
    }, {
      reducido: function () { pintar(false); M.fundido(vista, "vista"); },
      examen: function () { pintar(false); }
    });
  }
  window.addEventListener("hashchange", function () { if (PISTA && G) { G.verPista(PISTA); PISTA = null; } medirCorte(); if (/^#\/|^$/.test(location.hash)) cambiar(); medirInicio(); });
  var salta = $(".saltar"); if (salta) salta.addEventListener("click", function (e) { e.preventDefault(); var h = $("#titulo") || vista; h.focus(); });

  /* ---------- reloj: cuentas atrás ---------- */
  function tic() {
    if (!actual || !actual.tic || !AG) return;
    var n = ahora();
    moverAhora();
    $$("[data-cuenta]").forEach(function (el) { var e = EVS.filter(function (x) { return x.id === el.getAttribute("data-cuenta"); })[0]; if (e) el.textContent = e.tipo === "examen" || e.tipo === "oral" ? L.faltan(e.due - n, L.difDias(e.date, n)).texto.toLowerCase() : L.cuentaAtras(e.due - n); });
    var h = hechas();
    $$("[data-queda]").forEach(function (el) { var e = EVS.filter(function (x) { return x.id === el.getAttribute("data-queda"); })[0]; if (e) el.textContent = h[e.id] ? "entregada" : e.due > n ? "quedan " + L.cuentaAtras(e.due - n, true) : "plazo cerrado"; });
    if ($('[data-lcd="0"]')) {
      var ex = L.proximoExamen(EVS, D.UNIDADES, AG.horario, n), fa = L.faltan(ex ? ex.due - n : 0, ex ? L.difDias(ex.date, n) : 0);
      [0, 1].forEach(function (i) { var x = fa.partes[i] || ["", ""]; $('[data-lcd="' + i + '"]').textContent = x[0]; $('[data-lcdu="' + i + '"]').textContent = x[1]; });
      var lc = $("[data-lcd-cual]"), et = fa.texto + " para el " + (lc ? lc.getAttribute("data-lcd-cual") : "examen");
      if (lc && lc.getAttribute("aria-label") !== et) lc.setAttribute("aria-label", et);
    }
  }
  setInterval(function () { if (!document.hidden) tic(); }, 1000);

  /* ---------- clics ---------- */
  document.addEventListener("click", function (ev) {
    var t = ev.target.closest ? ev.target.closest("button") : null;
    if (!t || !vista.contains(t) && !t.closest(".mesa")) return;
    if (t.hasAttribute("data-tarea")) return tachar(t);
    if (t.hasAttribute("data-pista-ok")) { if (G) G.verPista(t.getAttribute("data-pista-ok")); PISTA = null; var asd = t.closest(".pista"); if (asd) asd.remove(); var h1p = $("#titulo"); if (h1p) h1p.focus({ preventScroll: true }); return; }
    if (t.hasAttribute("data-aviso")) return avisoHecho(t.getAttribute("data-aviso"));
    if (t.hasAttribute("data-aviso-no")) return avisoNoPuedo(t.getAttribute("data-aviso-no"));
    if (t.hasAttribute("data-cuando-borrar")) { ponerPref("cuando", ""); return repintarConFoco("#cuandoIn"); }
    if (t.hasAttribute("data-mindia")) {
      var md = PL ? PL.minutosDia(t.getAttribute("data-mindia")) : 20;
      if (!ponerPref("minutosDia", md)) aviso("No se pudo guardar la preferencia.", "error"); else decir("Apuntado: " + md + " minutos al día.");
      return repintarConFoco('[data-mindia="' + md + '"]');
    }
    if (t.hasAttribute("data-pp")) return profeMarcar(t.getAttribute("data-pp"));
    if (t.hasAttribute("data-tengo")) { TANDA_MIN = +t.getAttribute("data-tengo"); repintarConFoco('[data-tengo="' + TANDA_MIN + '"]'); return decir(tandaAnuncio()); }
    if (t.hasAttribute("data-estima-borrar")) { var eb = t.getAttribute("data-estima-borrar"); if (ponerEstimacion(eb, null)) repintarConFoco('[data-estima="' + eb + '"] input'); return; }
    if (t.hasAttribute("data-ics")) return descargarIcs();
    if (t.hasAttribute("data-fecha-quitar")) {
      var fq = misFechas(); delete fq[t.getAttribute("data-fecha-quitar")];
      if (!guardar("personal.fechas", fq)) { aviso("No se ha podido guardar. Tus fechas siguen como estaban.", "error"); return; }
      rehacerEventos(); repintarConFoco("#hTf"); return decir("Vuelve la fecha de la agenda.");
    }
    if (t.hasAttribute("data-rec-borrar")) {
      var rb = t.getAttribute("data-rec-borrar"), rl = misRecs().filter(function (r) { return r.id !== rb; });
      if (!guardar("personal.recordatorios", rl)) { aviso("No se ha podido guardar. Tus recordatorios siguen como estaban.", "error"); return; }
      repintarConFoco("#hTf"); return decir("Recordatorio borrado.");
    }
    if (t.getAttribute("data-accion") === "reintentar") { vista.innerHTML = cargando("Cargando la agenda"); return cargarAgenda(); }
    if (t.hasAttribute("data-ir")) { var d = document.getElementById(t.getAttribute("data-ir")); if (d) { abrirHasta(d); d.scrollIntoView({ block: "center", behavior: M.modo() === "completo" ? "smooth" : "auto" }); var c = d.querySelector(".casilla"); if (c) c.focus({ preventScroll: true }); } return; }
    if (t.hasAttribute("data-hora")) {
      var v = L.formatoValido(t.getAttribute("data-hora"));
      if (!ponerPref("hora", v)) aviso("No se pudo guardar la preferencia.", "error");
      return repintarConFoco('[data-hora="' + v + '"]');
    }
    if (t.hasAttribute("data-tema")) {
      var tm = t.getAttribute("data-tema"); tm = tm === "papel" || tm === "noche" ? tm : "sistema";
      ponerPref("tema", tm); aplicarTema(tm);
      return repintarConFoco('[data-tema="' + tm + '"]');
    }
    if (t.hasAttribute("data-cal")) { calVista = t.getAttribute("data-cal") === "curso" ? "curso" : "mes"; return repintarConFoco('[data-cal="' + calVista + '"]'); }
    if (t.hasAttribute("data-mes")) {
      var paso = +t.getAttribute("data-mes"), nm = new Date(calMes.getFullYear(), calMes.getMonth() + paso, 1);
      if (nm >= MIN_M && nm <= MAX_M) { calMes = nm; dirMes = paso; }
      return repintarConFoco('[data-mes="' + paso + '"]:not([disabled])', '[data-mes="' + (-paso) + '"]');
    }
  });
  /* formularios pequeños de Hoy: los minutos de una entrega y «tengo X minutos» (otro) */
  document.addEventListener("submit", function (ev) {
    var f = ev.target; if (!f || !vista.contains(f)) return;
    if (f.hasAttribute("data-estima")) {
      ev.preventDefault();
      var id = f.getAttribute("data-estima"), v = PL ? PL.minValidos(f.elements.min.value) : null;
      if (v === null) { aviso("Pon un número de minutos entre 1 y 600.", "error"); f.elements.min.focus(); return; }
      if (ponerEstimacion(id, v)) { repintarConFoco('[data-estima-borrar="' + id + '"]'); decir("Apuntado: " + v + " min."); }
    } else if (f.hasAttribute("data-cuando-form")) {
      ev.preventDefault();
      var cu = String(f.elements.cuando.value || "").replace(/\s+/g, " ").trim().slice(0, 60);
      if (!cu) { f.elements.cuando.focus(); return; }
      if (!ponerPref("cuando", cu)) { aviso("No se pudo guardar.", "error"); return; }
      repintarConFoco("[data-cuando-borrar]"); decir("Tu plan: " + cu + ", un rato.");
    } else if (f.hasAttribute("data-fecha-form")) {
      ev.preventDefault();
      var fid = f.getAttribute("data-fecha-form"), fv = String(f.elements.fecha.value || ""), fo = misFechas();
      if (!L.diaValido(fv) || fv < L.clave(ahora())) { aviso("Elige un día de hoy en adelante."); f.elements.fecha.focus(); return; }
      var orig = ((AG && AG.eventos) || []).filter(function (e) { return e.id === fid; })[0];
      if (orig && orig.fecha === fv) delete fo[fid]; else fo[fid] = fv;
      if (!guardar("personal.fechas", fo)) { aviso("No se ha podido guardar. Tus fechas siguen como estaban.", "error"); return; }
      rehacerEventos(); repintarConFoco('[data-fecha-quitar="' + fid + '"]', "#hTf"); decir("Fecha cambiada: " + L.fechaLarga(L.parseDia(fv)) + ".");
    } else if (f.hasAttribute("data-rec-form")) {
      ev.preventDefault();
      var de = String(f.elements.de.value || ""), uu = de.indexOf("u:") === 0 ? D.UNIDADES.filter(function (u) { return u.id === de.slice(2); })[0] : null;
      var r = L.nuevoRecordatorio({ titulo: f.elements.titulo.value, fecha: f.elements.fecha.value, asig: uu ? uu.s : de.indexOf("s:") === 0 ? de.slice(2) : null, unidad: uu ? uu.id : null }, "r" + Date.now().toString(36));
      if (!r) { aviso("Pon qué es y el día."); (String(f.elements.titulo.value).trim() ? f.elements.fecha : f.elements.titulo).focus(); return; }
      if (r.fecha < L.clave(ahora())) { aviso("Elige un día de hoy en adelante."); f.elements.fecha.focus(); return; }
      var rs = misRecs(); rs.push(r);
      if (!guardar("personal.recordatorios", rs)) { aviso("No se ha podido guardar. Prueba otra vez.", "error"); return; }
      repintarConFoco("#recTit"); decir("Apuntado: " + r.titulo + ", " + L.fechaLarga(L.parseDia(r.fecha)) + ".");
    } else if (f.hasAttribute("data-tengo-form")) {
      ev.preventDefault();
      var m = Math.round(+f.elements.min.value);
      if (!(m >= 5 && m <= 240)) { aviso("Pon entre 5 y 240 minutos.", "error"); f.elements.min.focus(); return; }
      TANDA_MIN = m; repintarConFoco("#tandaRes"); decir(tandaAnuncio());
    }
  });
  /* lo que está dentro de un plegable cerrado («Más para hoy», «Ver todo lo pendiente») se abre antes de ir a ello */
  function abrirHasta(el) { for (var p = el; p && p !== vista; p = p.parentElement) if (p.tagName === "DETAILS" && !p.open) p.open = true; }
  document.addEventListener("toggle", function (ev) {
    var d = ev.target; if (!d || !d.id) return;
    if (d.id === "masHoy") MAS_ABIERTO = d.open; else if (d.id === "ptPlegado") PT_ABIERTO = d.open; else if (d.id === "recNuevo") REC_ABIERTO = d.open;
  }, true);
  function repintarConFoco(sel, alt) { pintar(true); var b = $(sel, vista) || (alt && $(alt, vista)); if (b) { abrirHasta(b); b.focus({ preventScroll: true }); } }

  /* ---------- conexión: avisar al perderla y al recuperarla (lo guardado sigue funcionando) ---------- */
  window.addEventListener("offline", function () { aviso("Sin conexión. Lo que ya abriste sigue funcionando y tu progreso se guarda igual."); });
  window.addEventListener("online", function () { aviso("Vuelves a tener conexión."); if (agError) cargarAgenda(); });

  /* ---------- arranque ---------- */
  aplicarTema(prefs().tema);
  if (!location.hash) history.replaceState(null, "", location.pathname + location.search + "#/hoy");
  if (G && G.debeLlegar && G.debeLlegar(location.hash, hayProgreso())) history.replaceState(null, "", location.pathname + location.search + "#/llegada");
  else if (G && G.debeMostrar(location.hash)) history.replaceState(null, "", location.pathname + location.search + "#/guia");
  /* el logo de la cabecera enfoca una vez por sesión (en la llegada ya lo hace el grande) */
  (function () {
    var lg = document.querySelector("#marcaCab .e-logo"); if (!lg || /^#\/llegada/.test(location.hash) || M.modo() !== "completo") return;
    var visto = false; try { visto = sessionStorage.getItem("tsapc:logo-visto") === "1"; sessionStorage.setItem("tsapc:logo-visto", "1"); } catch (_) {}
    if (!visto) lg.classList.add("enfocar");
  })();
  pintar(true);
  medirInicio();
  cargarAgenda();
  if (BOL) BOL.cargar();
  try { if (S.persistir) S.persistir(); } catch (_) {}
})();
