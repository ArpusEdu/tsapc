import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { createRequire } from "node:module";
const req = createRequire(import.meta.url);
const L = req("../app/logica.js");
const AG = JSON.parse(readFileSync(new URL("../docs/corte/agenda-2026-27.json", import.meta.url), "utf8"));
const copia = (o) => JSON.parse(JSON.stringify(o));

test("la agenda del repo es válida", () => {
  assert.equal(L.agendaValida(AG), true);
});

test("agenda mal hecha: falta algo, fechas imposibles o ids repetidos", () => {
  for (const m of [null, [], "x", 5, {}]) assert.equal(L.agendaValida(m), false);
  const rotas = [
    (a) => { delete a.eventos; },
    (a) => { a.eventos = {}; },
    (a) => { a.eventos[0].fecha = "2026-02-30"; },
    (a) => { a.eventos[0].fecha = "3/11/2026"; },
    (a) => { delete a.eventos[0].id; },
    (a) => { delete a.eventos[0].titulo; },
    (a) => { a.eventos[0].hora = "25:00"; },
    (a) => { a.eventos[0].cierre = "2026-11-04"; },
    (a) => { a.eventos[1].id = a.eventos[0].id; },
    (a) => { a.eventos.push(null); },
    (a) => { a.calendario[0].hasta = "2026-13-01"; },
    (a) => { a.curso.inicio = ""; },
    (a) => { delete a.horario; },
  ];
  rotas.forEach((f, i) => { const a = copia(AG); f(a); assert.equal(L.agendaValida(a), false, "caso " + i); });
  const vacia = copia(AG); vacia.eventos = []; assert.equal(L.agendaValida(vacia), true, "sin eventos también vale");
});

test("elegir agenda: la que llega si es buena; si no, la última buena; si no, ninguna", () => {
  const buena = L.elegirAgenda(AG, null);
  assert.equal(buena.origen, "red"); assert.equal(buena.agenda, AG); assert.equal(buena.guardar, JSON.stringify(AG));
  const mala = copia(AG); mala.eventos[0].fecha = "mañana";
  for (const llega of [null, mala, "<html>"]) {
    const r = L.elegirAgenda(llega, buena.guardar);
    assert.equal(r.origen, "copia"); assert.deepEqual(r.agenda, AG); assert.equal(r.guardar, null, "no se pisa la buena");
    assert.deepEqual(L.elegirAgenda(llega, null), { agenda: null, origen: null, guardar: null });
    assert.equal(L.elegirAgenda(llega, "{roto").agenda, null);
    assert.equal(L.elegirAgenda(llega, JSON.stringify(mala)).agenda, null, "una copia mala tampoco vale");
  }
});

test("la última agenda buena no va en la copia de seguridad", () => {
  const C = req("../assets/copia.js");
  assert.ok(C.RUIDO.has(L.AGENDA_KEY));
});
