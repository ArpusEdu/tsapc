/* El Boletín: la fuente (app/novedades.json) es válida y la lógica de no leídas, aviso, caducidad e indicadores
   (app/novedades.js) hace lo que promete. Cómo se registra una novedad: docs/enfoque/boletin.md. */
import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync, existsSync } from "node:fs";
import { createRequire } from "node:module";
import { fileURLToPath } from "node:url";

const req = createRequire(import.meta.url);
const N = req("../app/novedades.js"), D = req("../app/datos.js");
const ROOT = fileURLToPath(new URL("..", import.meta.url));
const TXT = readFileSync(ROOT + "app/novedades.json", "utf8"), J = JSON.parse(TXT);
const CTX = { asignaturas: D.ORDEN_ASIG.concat(["ingles"]), unidades: D.UNIDADES.map((u) => u.id) };
const UA = Object.fromEntries(D.UNIDADES.map((u) => [u.id, u.s]));
const e = (o) => ({ id: "x-" + Math.random().toString(36).slice(2, 8), titulo: "T", resumen: "R", fecha: "2026-12-10", categoria: "funciones", importancia: "informativa", estado: "publicado", ...o });
const fuente = (entradas) => ({ v: 1, versiones: [{ version: "1.0.0", nombre: "A", fecha: "2026-11-01", resumen: "r" }], entradas });

test("app/novedades.json es válido contra los ids de la app", () => {
  assert.deepEqual(N.errores(J, CTX), []);
});

test("las versiones siguen SemVer, van de la más nueva a la más vieja y las retroactivas citan su commit", () => {
  const vs = J.versiones;
  for (let i = 1; i < vs.length; i++) assert.equal(N.compararVersion(vs[i - 1].version, vs[i].version), 1);
  vs.filter((v) => v.retroactiva).forEach((v) => assert.match(v.commit, /^[0-9a-f]{7,40}$/, v.version));
  assert.equal(N.versionActual(J).version, vs[0].version);
});

test("cada enlace apunta a algo que existe en el sitio o a una ruta de la app", () => {
  const rutas = ["hoy", "agenda", "asignaturas", "asignatura", "unidad", "boletin", "pomodoro", "mesa", "errores"];
  J.entradas.filter((x) => x.enlace && x.estado === "publicado").forEach((x) => {
    const h = x.enlace.href;
    if (h.startsWith("app/#/")) assert.ok(rutas.includes(h.slice(6).split("/")[0]), h);
    else assert.ok(existsSync(ROOT + h + (h.endsWith("/") ? "index.html" : "")), h);
  });
});

test("privacidad: nada del centro, ni apellidos, ni rutas personales", () => {
  assert.doesNotMatch(TXT, /impulsa|[A-Z]:\\|\/Users\/|@gmail|@/i);
});

test("la validación caza los fallos típicos", () => {
  const malos = [
    [e({ id: "Mal Id" }), /id/], [e({ fecha: "2026-02-30" }), /fecha/], [e({ categoria: "otra" }), /categoría/],
    [e({ importancia: "urgente" }), /importancia/], [e({ estado: "listo" }), /estado/], [e({ version: "9.9.9" }), /versión/],
    [e({ caduca: "2026-12-01" }), /caduca/], [e({ marca: "nuevo" }), /marca necesita/], [e({ unidades: ["no-existe"] }), /desconocida/],
    [e({ enlace: { href: "https://otro.sitio/", texto: "Ir" } }), /enlace/], [e({ enlace: { href: "../fuera/", texto: "Ir" } }), /enlace/],
    [e({ imagen: { src: "a.png" } }), /imagen/], [e({ titulo: "" }), /título/]
  ];
  for (const [x, re] of malos) assert.match(N.errores(fuente([x]), CTX).join("\n"), re, JSON.stringify(x));
  const a = e({ id: "repe" }); assert.match(N.errores(fuente([a, { ...a }]), CTX).join(), /repetido/);
  assert.match(N.errores({ ...fuente([]), versiones: [{ version: "1.0.0", nombre: "a", fecha: "2026-11-01", resumen: "r" }, { version: "1.1.0", nombre: "b", fecha: "2026-11-02", resumen: "r" }] }).join(), /fuera de orden/);
  assert.deepEqual(N.errores(null), ["no es un objeto"]);
});

test("los borradores y las fechas futuras no se publican", () => {
  const l = N.publicadas(fuente([e({ id: "b1", estado: "borrador" }), e({ id: "f1", fecha: "2026-12-20" }), e({ id: "ok" })]), "2026-12-15");
  assert.deepEqual(l.map((x) => x.id), ["ok"]);
});

test("estado corrupto: se limpia sin romper y sin inventar", () => {
  for (const raw of [null, "x", 3, [], { v: 2, leidas: { a: "2026-01-01" } }, { v: 1, leidas: "nada", cerradas: [1], desde: "ayer" }]) {
    assert.deepEqual(N.estadoLimpio(raw), { v: 1, desde: null, leidas: {}, cerradas: {} });
  }
  const s = N.estadoLimpio({ v: 1, desde: "2026-12-01", leidas: { "buena-id": "2026-12-02", "__proto__": "2026-12-02", "mala": "no" } });
  assert.deepEqual(Object.keys(s.leidas), ["buena-id"]);
});

test("no leídas: lo marcado se va; lo informativo o viejo de antes de la llegada no cuenta", () => {
  const l = [e({ id: "nueva", fecha: "2026-12-14" }), e({ id: "vieja-info", fecha: "2026-11-20" }), e({ id: "vieja-imp", fecha: "2026-11-20", importancia: "importante" }),
    e({ id: "reciente-rel", fecha: "2026-12-05", importancia: "relevante" })];
  const est = { v: 1, desde: "2026-12-10", leidas: {}, cerradas: {} };
  assert.deepEqual(N.noLeidas(l, est, "2026-12-15").map((x) => x.id), ["nueva", "reciente-rel"]);
  const est2 = N.marcar(est, ["nueva"], "2026-12-15");
  assert.deepEqual(est.leidas, {}, "marcar no toca el estado recibido");
  assert.deepEqual(N.noLeidas(l, est2, "2026-12-15").map((x) => x.id), ["reciente-rel"]);
});

test("aviso al entrar: solo lo que lo merece, sin caducar, agrupado y por importancia", () => {
  const l = [e({ id: "info", fecha: "2026-12-15" }), e({ id: "rel-nueva", fecha: "2026-12-14", importancia: "relevante" }), e({ id: "rel-vieja", fecha: "2026-12-01", importancia: "relevante" }),
    e({ id: "imp", fecha: "2026-12-12", importancia: "importante" }), e({ id: "pri", fecha: "2026-12-11", importancia: "prioritaria" }),
    e({ id: "caducada", fecha: "2026-12-12", importancia: "importante", caduca: "2026-12-14" }), e({ id: "caduca-hoy", fecha: "2026-12-12", importancia: "importante", caduca: "2026-12-15" })];
  const est = { v: 1, desde: "2026-11-01", leidas: {}, cerradas: {} };
  assert.deepEqual(N.paraAviso(l, est, "2026-12-15").map((x) => x.id), ["pri", "imp", "caduca-hoy", "rel-nueva"]);
  const cerrado = N.cerrar(est, ["pri", "imp"], "2026-12-15");
  assert.deepEqual(N.paraAviso(l, cerrado, "2026-12-15").map((x) => x.id), ["caduca-hoy", "rel-nueva"], "lo cerrado no vuelve");
  assert.deepEqual(N.noLeidas(l, cerrado, "2026-12-15").map((x) => x.id).includes("pri"), true, "cerrar el aviso no la da por leída");
});

test("indicadores: dentro de la ventana, sin leer, el más fuerte gana y la asignatura lo hereda", () => {
  const l = [e({ id: "sim", fecha: "2026-12-10", unidades: ["gest3"], marca: "simulacro" }), e({ id: "act", fecha: "2026-12-12", unidades: ["gest3"], marca: "actualizado" }),
    e({ id: "lejos", fecha: "2026-11-20", unidades: ["bio4"], marca: "nuevo" }), e({ id: "asig", fecha: "2026-12-14", asignaturas: ["lab"], marca: "actualizado" })];
  const est = { v: 1, desde: "2026-11-01", leidas: {}, cerradas: {} };
  const i = N.indicadores(l, est, "2026-12-15", UA);
  assert.deepEqual(i, { unidades: { gest3: "simulacro" }, asignaturas: { gest: "simulacro", lab: "actualizado" } });
  assert.equal(N.indicadores(l, est, "2026-12-24", UA).unidades.gest3, "actualizado", "a los 14 días se apaga");
  const visto = N.marcar(est, N.deVisita(l, "unidad", "gest3"), "2026-12-15");
  assert.deepEqual(N.indicadores(l, visto, "2026-12-15", UA).unidades, {}, "visitar la unidad los apaga");
  assert.deepEqual(N.deVisita(l, "asignatura", "lab"), ["asig"]);
});

test("historial: buscador sin acentos, filtros y agrupación por la versión vigente", () => {
  const j = { v: 1, versiones: [{ version: "1.1.0", nombre: "B", fecha: "2026-12-01", resumen: "r" }, { version: "1.0.0", nombre: "A", fecha: "2026-11-15", resumen: "r" }],
    entradas: [e({ id: "a", titulo: "Simulación", fecha: "2026-12-05", categoria: "simulacros", unidades: ["gest3"] }), e({ id: "b", fecha: "2026-11-20", categoria: "correcciones" }), e({ id: "c", fecha: "2026-11-01" })] };
  const l = N.publicadas(j, "2026-12-15");
  assert.deepEqual(N.filtrar(l, { q: "simulacion" }).map((x) => x.id), ["a"]);
  assert.deepEqual(N.filtrar(l, { asignatura: "gest" }, UA).map((x) => x.id), ["a"]);
  assert.deepEqual(N.filtrar(l, { categoria: "correcciones" }).map((x) => x.id), ["b"]);
  const g = N.agrupar(j, l);
  assert.deepEqual(g.map((x) => x.version && x.version.version), ["1.1.0", "1.0.0", null]);
  assert.equal(g[0].secciones[0].nombre, "Nuevo contenido");
});

test("el Boletín está cableado: SHELL, página permanente, scripts, ruta y copia de seguridad", () => {
  const sw = readFileSync(ROOT + "sw.js", "utf8"), app = readFileSync(ROOT + "app/index.html", "utf8");
  for (const f of ["app/novedades.json", "app/novedades.js", "app/boletin.js", "novedades/"]) assert.ok(sw.includes('"' + f + '"'), f);
  assert.match(readFileSync(ROOT + "novedades/index.html", "utf8"), /url=\.\.\/app\/#\/boletin/);
  assert.ok(app.indexOf('src="novedades.js"') < app.indexOf('src="app.js"') && app.indexOf('src="boletin.js"') < app.indexOf('src="app.js"'));
  assert.match(readFileSync(ROOT + "app/app.js", "utf8"), /boletin: pBoletin/);
  /* el estado vive en tsapc:v2, que la copia exporta entera */
  assert.match(readFileSync(ROOT + "assets/copia.js", "utf8"), /\/\^tsapc:\//);
  for (const c of Object.values(N.CATEGORIAS)) assert.match(readFileSync(ROOT + "assets/corte/iconos.svg", "utf8"), new RegExp('id="i-' + c.icono + '"'), c.icono);
});
