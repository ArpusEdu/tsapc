/* Centro · la página de unidad (pageUnit de centro/index.html).
   1) La agenda usa los ids de la app (ipe-tema10) y el centro los suyos (ipe10): pageUnit acepta los dos.
      Se simula el 15 de diciembre: el examen de ese día se abre desde «Preparar…» sin lanzar ningún error.
   2) Un examen con varias unidades (unidades:[...]) sale en todas ellas (Bio, 14 de diciembre: temas 4 y 5).
   3) El botón «Simulacro» sale de los datos de la app (app/datos.js › simulacro.web), no de una lista a mano,
      y solo si la carpeta existe: nada de enlaces a un 404.
   4) Cada unidad dice lo que entra de ella (alcance en la agenda): Bio 4 solo una parte (por confirmar); IPE 10 y 11, completos. */
import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync, existsSync } from "node:fs";
import vm from "node:vm";
import { createRequire } from "node:module";
const DATOS = createRequire(import.meta.url)("../app/datos.js"), LOGICA = createRequire(import.meta.url)("../app/logica.js");

const ROOT = new URL("../", import.meta.url);
const html = readFileSync(new URL("centro/index.html", ROOT), "utf8");
const agenda = JSON.parse(readFileSync(new URL("docs/corte/agenda-2026-27.json", ROOT), "utf8"));
const trozo = (re) => { const m = html.match(re); assert.ok(m, "no encuentro " + re); return m[0]; };

/* solo lo que necesita pageUnit; lo de pintar (barra, pegatina, fechas) va de mentira */
const src = [
  trozo(/var SUBJ = \{[\s\S]*?\n\};/), trozo(/var AGMAP = [^\n]*\nfunction sid[^\n]*/),
  trozo(/var UNITS = \{[\s\S]*?\n\};/), trozo(/function agendaReal\(j\) \{[\s\S]*?\n\}/),
  trozo(/var A_APP = [^\n]*/), trozo(/var U_APP = [^\n]*/), trozo(/function evUnits\(e\)[^\n]*/), trozo(/function evOf\(id\)[^\n]*/),
  trozo(/function alcU\(e, id\)[^\n]*/), trozo(/function alcR\(e\)[^\n]*/),
  trozo(/function pageUnit\(id\)\{[\s\S]*?\n\}/),
  "var AG = agendaReal(AGJ);"
].join("\n");
function centro() {
  const ctx = { AGJ: agenda, BASE: "../", EXT_ICO: "", bar: () => "", sticker: () => "", subjStyle: () => "", karyoSvg: () => "",
    whenTxt: (e) => e.fecha, esc: (s) => String(s), window: { CorteDatos: DATOS, CorteLogica: LOGICA } };
  vm.createContext(ctx); vm.runInContext(src, ctx); return ctx;
}

test("15 de diciembre: «Preparar…» abre la unidad con el id de la agenda sin error", () => {
  const C = centro();
  const ex = agenda.eventos.find((e) => e.tipo === "examen" && e.fecha === "2026-12-15");
  assert.ok(ex && ex.unidad, "hay examen con unidad el 15 de diciembre");
  for (const id of [ex.unidad, C.U_APP[ex.unidad] || ex.unidad]) {
    let h; assert.doesNotThrow(() => { h = C.pageUnit(id); }, id);
    assert.match(h, /Examen · 2026-12-15/, id + ": la página lleva la marca del examen");
  }
  assert.equal(C.U_APP["ipe-tema10"], "ipe10");
});

test("el examen de Bio del 14 de diciembre sale en Bio 3 y en Bio 4", () => {
  const C = centro();
  for (const id of ["bio3", "bio4"]) {
    const ev = C.evOf(id); assert.ok(ev, id); assert.equal(ev.fecha, "2026-12-14", id);
    assert.match(C.pageUnit(id), /Examen · 2026-12-14/, id);
  }
});

test("el botón «Simulacro» sale de app/datos.js y su carpeta existe", () => {
  const C = centro();
  for (const id of Object.keys(C.UNITS)) {
    const h = C.pageUnit(id), lleva = />Simulacro</.test(h), au = DATOS.unidad(C.A_APP[id] || id);
    assert.ok(au, id + " está en app/datos.js");
    const dir = au.simulacro && au.simulacro.web;
    if (!dir) { assert.ok(!lleva, id + " no tiene simulacro en app/datos.js y no debe llevar el botón"); continue; }
    assert.ok(existsSync(new URL(dir + "index.html", ROOT)), `${id}: ${dir} no existe`);
    assert.ok(lleva, id + " debe llevar Simulacro");
    assert.ok(h.includes('href="../' + dir + '"'), id + " enlaza a " + dir);
  }
});

test("lo que entra: el examen de IPE del 15 sale en el tema 10 y en el 11, completos; de Bio 4, solo una parte", () => {
  const C = centro();
  for (const id of ["ipe-tema10", "ipe-tema11", "ipe10", "ipe11"]) {
    const ev = C.evOf(id); assert.ok(ev, id); assert.equal(ev.id, "ipe-examen-nomina", id);
    const h = C.pageUnit(id);
    assert.match(h, /Examen · 2026-12-15/, id);
    assert.match(h, /Entra completo\. En horario de clase\.</, id);
  }
  assert.match(C.pageUnit("bio3"), /Entra completo\./);
  assert.match(C.pageUnit("bio4"), /Entra solo una parte de este tema \(por confirmar\)\./);
  assert.equal(C.alcR(C.evOf("bio4")), "Tema 4 completo y parte del tema 5 (hasta dónde, por confirmar)");
  assert.equal(C.alcR(C.evOf("ipe11")), "Temas 10 y 11 completos");
  /* la agenda de reserva del centro dice lo mismo que la de verdad */
  for (const id of ["bio-examen-diciembre", "ipe-examen-nomina"]) {
    const linea = html.split("\n").find((l) => l.includes("{id:'" + id + "'"));
    const real = agenda.eventos.find((e) => e.id === id);
    assert.ok(linea.includes("unidades:[" + real.unidades.map((u) => "'" + u + "'").join(",") + "]"), id + ": unidades");
    for (const u of real.unidades) assert.ok(linea.includes("tema:" + real.alcance[u].tema + ",entra:'" + real.alcance[u].entra + "'"), id + ": alcance de " + u);
  }
});
