/* Enfoque · qué entra en cada examen (alcance en docs/corte/agenda-2026-27.json).
   Bio, lunes 14 de diciembre: tema 4 completo (bio3) y parte del tema 5 (bio4), con el límite por confirmar.
   IPE, martes 15 de diciembre: temas 10 y 11 completos (ipe-tema10 e ipe-tema11).
   El límite del tema 5 se fija con un solo dato: alcance.bio4.hasta. */
import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import vm from "node:vm";
import { createRequire } from "node:module";
const L = createRequire(import.meta.url)("../app/logica.js");
const ROOT = new URL("../", import.meta.url);
const AG = JSON.parse(readFileSync(new URL("docs/corte/agenda-2026-27.json", ROOT), "utf8"));
const copia = (o) => JSON.parse(JSON.stringify(o));
const BIO = AG.eventos.find((e) => e.id === "bio-examen-diciembre");
const IPE = AG.eventos.find((e) => e.id === "ipe-examen-nomina");

test("la agenda dice qué entra: Bio 4 en parte (por confirmar), IPE 10 y 11 completos", () => {
  assert.deepEqual(BIO.unidades, ["bio3", "bio4"]);
  assert.deepEqual(IPE.unidades, ["ipe-tema10", "ipe-tema11"]);
  assert.equal(L.alcanceResumen(BIO), "Tema 4 completo y parte del tema 5 (hasta dónde, por confirmar)");
  assert.equal(L.alcanceResumen(IPE), "Temas 10 y 11 completos");
  assert.equal(L.alcanceUnidad(BIO, "bio3"), "entra completo");
  assert.equal(L.alcanceUnidad(BIO, "bio4"), "entra solo una parte de este tema (por confirmar)");
  for (const u of IPE.unidades) { assert.ok(L.enUnidad(IPE, u), u); assert.equal(L.alcanceUnidad(IPE, u), "entra completo", u); }
  assert.equal(L.alcanceUnidad(BIO, "bio1"), "");
  assert.equal(L.alcanceResumen(AG.eventos.find((e) => !e.alcance)), "", "sin alcance, nada");
});

test("fijar el límite del tema 5 es cambiar un solo dato: alcance.bio4.hasta", () => {
  const a = copia(AG), e = a.eventos.find((x) => x.id === BIO.id);
  e.alcance.bio4.hasta = "la diapositiva 45";
  assert.equal(L.agendaValida(a), true);
  assert.equal(L.alcanceResumen(e), "Tema 4 completo y el tema 5 hasta la diapositiva 45");
  assert.equal(L.alcanceUnidad(e, "bio4"), "entra solo una parte de este tema: hasta la diapositiva 45");
  assert.equal(L.alcanceUnidad(e, "bio3"), "entra completo");
});

test("alcance mal hecho: la agenda no vale", () => {
  const rotas = [
    (e) => { e.alcance = []; },
    (e) => { e.alcance = {}; },
    (e) => { e.alcance.bio1 = { tema: 2, entra: "completo" }; },          // unidad que no es del examen
    (e) => { e.alcance.bio3.tema = "4"; },
    (e) => { e.alcance.bio3.tema = 0; },
    (e) => { e.alcance.bio3.entra = "todo"; },
    (e) => { e.alcance.bio3.hasta = "diap. 10"; },                       // «completo» no lleva límite
    (e) => { e.alcance.bio4.hasta = "  "; },
    (e) => { e.alcance.bio4 = null; },
    (e) => { e.unidades = []; },
    (e) => { e.unidades = ["bio3", 4]; },
    (e) => { e.unidades = "bio3"; },
  ];
  rotas.forEach((f, i) => { const a = copia(AG); f(a.eventos.find((x) => x.id === BIO.id)); assert.equal(L.agendaValida(a), false, "caso " + i); });
  const sin = copia(AG); sin.eventos.forEach((e) => { delete e.alcance; }); assert.equal(L.agendaValida(sin), true, "sin alcance también vale");
});

test("app: el examen sale en todas sus unidades y la nota de alcance va en Hoy, la agenda, la unidad y el examen", () => {
  const src = readFileSync(new URL("app/app.js", ROOT), "utf8");
  /* insignia y nota de la unidad: un examen con unidades:[...] es de todas ellas (antes solo de la primera) */
  assert.ok(!/EVS\.filter\(function \(e\) \{ return e\.unidad === u\.id; \}\)/.test(src), "nada busca el examen solo por e.unidad");
  assert.equal((src.match(/L\.enUnidad\(e, u\.id\)/g) || []).length, 2, "examenDe y pUnidad");
  assert.match(src, /'<h3 class="ex-nombre">' \+ esc\(nom\) \+ "<\/h3>" \+ \(L\.alcanceResumen\(ex\) \? '<p class="ex-alcance">' \+ esc\(SE\.nombre \+ " · " \+ L\.alcanceResumen\(ex\)\)/, "Hoy");
  assert.match(src, /a\.tipo !== "entrega" && L\.alcanceResumen\(a\.evento\) \? '<p class="ex-alcance">'/, "avisos de Hoy");
  assert.match(src, /x\.ev && L\.alcanceResumen\(x\.ev\)/, "fechas clave de la agenda");
  assert.match(src, /L\.alcanceUnidad\(ev, u\.id\)/, "unidad");
  assert.match(src, /'<p class="sub">Entra: ' \+ esc\(L\.alcanceResumen\(ex\)\)/, "página del examen");
  /* los bloques del examen solo se marcan en su unidad principal: las diapositivas 6-110 son de bio3, no de bio4 */
  assert.match(src, /var exU = ev && ev\.unidad === u\.id &&/);
});

test("centro: las unidades de las salas (2D y 3D) dicen qué entra", () => {
  const html = readFileSync(new URL("centro/index.html", ROOT), "utf8"), tres = readFileSync(new URL("centro/tres.js", ROOT), "utf8");
  assert.match(html, /\(alcU\(ev,u\)\?' · '\+alcU\(ev,u\):''\)/, "sala 2D");
  assert.match(html, /evOf:evOf, alcU:alcU,/, "MC.alcU para el 3D");
  assert.match(tres, /MC\.alcU\(ev, uid\) \? ' · ' \+ MC\.alcU\(ev, uid\)/, "sala 3D");
});

/* la línea «Examen: …» de la cabecera de repasos (assets/porta-fecha.js) y simulacros (assets/practica.js), con el día simulado */
function cabecera(archivo, unidad, hoy, agenda = AG) {
  const js = readFileSync(new URL("assets/" + archivo, ROOT), "utf8");
  const m = js.match(/const fechaExamen=[\s\S]*?\n\s*const ponFecha/); assert.ok(m, archivo);
  const [y, mo, d] = hoy.split("-").map(Number);
  class Dia extends Date { constructor(...a) { if (a.length) super(...a); else super(y, mo - 1, d, 12); } }
  const guardado = { "tsapc:agenda-valida": JSON.stringify(agenda) };
  const ctx = { Date: Dia, JSON, Array, String, localStorage: { getItem: (k) => guardado[k] ?? null }, fetch: () => { throw new Error("no debería pedir la agenda"); } };
  vm.createContext(ctx);
  vm.runInContext(m[0].replace(/\n\s*const ponFecha$/, "") + "\nthis.fechaExamen = fechaExamen;", ctx);
  let t = null; ctx.fechaExamen(unidad, (x) => { t = x; }); return t;
}

test("cabecera de repasos y simulacros: fecha y lo que entra de esa unidad", () => {
  for (const f of ["porta-fecha.js", "practica.js"]) {
    assert.equal(cabecera(f, "bio3", "2026-12-09"), "Examen: lunes 14 de diciembre · entra completo", f);
    assert.equal(cabecera(f, "bio4", "2026-12-09"), "Examen: lunes 14 de diciembre · entra solo una parte de este tema (por confirmar)", f);
    assert.equal(cabecera(f, "ipe-tema10", "2026-12-09"), "Examen: martes 15 de diciembre · entra completo", f);
    assert.equal(cabecera(f, "ipe-tema11", "2026-12-09"), "Examen: martes 15 de diciembre · entra completo", f);
    assert.equal(cabecera(f, "bio4", "2026-12-15"), null, f + ": examen pasado, nada");
    const a = copia(AG); a.eventos.find((x) => x.id === BIO.id).alcance.bio4.hasta = "la diapositiva 45";
    assert.equal(cabecera(f, "bio4", "2026-12-09", a), "Examen: lunes 14 de diciembre · entra solo una parte de este tema: hasta la diapositiva 45", f);
  }
});
