/* Enfoque · lo que ya pasó no se mezcla con lo que viene. Un examen sigue siendo «próximo» todo su día
   (aunque ya haya empezado la clase); desde el día siguiente sale de Hoy, de lo urgente y de la guía de sesiones.
   Una entrega sale en cuanto cierra su plazo. */
import { test } from "node:test";
import assert from "node:assert/strict";
import { createRequire } from "node:module";
const L = createRequire(import.meta.url)("../app/logica.js");

const AG = {
  horario: [{ dia: 3, asig: "gest", inicio: "18:55", fin: "19:50" }, { dia: 1, asig: "bio", inicio: "18:00", fin: "18:55" }],
  eventos: [
    { id: "pasado", tipo: "examen", asig: "bio", titulo: "Examen · ya hecho", fecha: "2026-12-02" },
    { id: "hoy", tipo: "examen", asig: "gest", titulo: "Examen · hoy", fecha: "2026-12-09" },
    { id: "luego", tipo: "examen", asig: "bio", titulo: "Examen · luego", fecha: "2026-12-14" },
    { id: "entrega", tipo: "entrega", asig: "gest", titulo: "Entrega", fecha: "2026-12-09", hora: "12:00" }
  ]
};
const EVS = L.prepararEventos(AG);
const ids = (xs) => xs.map((e) => e.id);

test("un examen pasado no sale entre los próximos", () => {
  const n = new Date(2026, 11, 7, 10, 0);
  assert.equal(L.proximoExamen(EVS, [], AG.horario, n).id, "hoy");
  assert.ok(!ids(L.pendientes(EVS, {}, n)).includes("pasado"));
});

test("el día del examen sigue siendo próximo, aunque ya haya empezado", () => {
  const tarde = new Date(2026, 11, 9, 20, 30);   // la clase empezó a las 18:55
  assert.equal(L.proximoExamen(EVS, [], AG.horario, tarde).id, "hoy");
  assert.ok(ids(L.pendientes(EVS, {}, tarde)).includes("hoy"));
  assert.ok(!ids(L.pendientes(EVS, {}, tarde)).includes("entrega"), "la entrega cerró a las 12:00");
});

test("al día siguiente, el examen ya es pasado", () => {
  const n = new Date(2026, 11, 10, 0, 1);
  assert.equal(L.proximoExamen(EVS, [], AG.horario, n).id, "luego");
  assert.deepEqual(ids(L.pendientes(EVS, {}, n)), ["luego"]);
  assert.equal(L.proximoExamen(EVS, [], AG.horario, new Date(2026, 11, 15)), null);
});

test("una unidad con fecha pasada tampoco cuenta como próximo examen", () => {
  const u = [{ id: "x1", s: "gest", tema: "Tema X", fecha: "2026-12-01" }];
  assert.equal(L.proximoExamen([], u, AG.horario, new Date(2026, 11, 7)), null);
});
