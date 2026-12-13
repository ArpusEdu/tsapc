/* Agenda de diciembre a mayo (datos dados por el usuario el 2026-12-14):
   - Recuperación de Biología molecular el lunes 21 de diciembre a las 18:00.
   - Sostenibilidad: trabajo individual (entrega) el 14 de enero de 2027 y examen el 21.
   - Laboratorio: profesoras nuevas (Amaia, prácticas, martes y jueves; Raquel, teoría, viernes) y exámenes
     de los temas 4 (5 feb, con Raquel), 5 (5 mar) y 6 (28 may), sin unidad enlazada porque aún no existen.
   - La agenda de reserva del centro (centro/index.html) dice exactamente lo mismo que la real. */
import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { createRequire } from "node:module";
const req = createRequire(import.meta.url);
const L = req("../app/logica.js");
const D = req("../app/datos.js");
const ROOT = new URL("../", import.meta.url);
const leer = (f) => readFileSync(new URL(f, ROOT), "utf8");
const AG = JSON.parse(leer("docs/corte/agenda-2026-27.json"));
const EVS = L.prepararEventos(AG);
const ev = (id) => AG.eventos.find((e) => e.id === id);

test("la agenda nueva es válida y trae los eventos nuevos", () => {
  assert.equal(L.agendaValida(AG), true);
  const esperados = [
    ["bio-recuperacion-diciembre", "examen", "bio", "2026-12-21", "18:00"],
    ["sost-trabajo-individual", "entrega", "sost", "2027-01-14", null],
    ["sost-examen-enero", "examen", "sost", "2027-01-21", null],
    ["lab-examen-tema4", "examen", "lab", "2027-02-05", null],
    ["lab-examen-tema5", "examen", "lab", "2027-03-05", null],
    ["lab-examen-tema6", "examen", "lab", "2027-05-28", null]
  ];
  for (const [id, tipo, asig, fecha, hora] of esperados) {
    const e = ev(id); assert.ok(e, id);
    assert.deepEqual([e.tipo, e.asig, e.fecha, e.hora], [tipo, asig, fecha, hora], id);
  }
  /* los temas 4, 5 y 6 de Laboratorio no tienen unidad todavía: sin enlace */
  for (const id of ["lab-examen-tema4", "lab-examen-tema5", "lab-examen-tema6"]) {
    assert.equal(ev(id).unidad, undefined, id); assert.equal(ev(id).unidades, undefined, id);
    assert.match(ev(id).titulo, /Tema [456]/, id);
  }
  assert.equal(ev("lab-examen-tema4").profesor, "Raquel");
});

test("la recuperación de Bio sale el lunes 21 a las 18:00 como próximo examen", () => {
  const n = new Date(2026, 11, 16, 12, 0);
  const ex = L.proximoExamen(EVS, D.UNIDADES, AG.horario, n);
  assert.equal(ex.id, "bio-recuperacion-diciembre");
  assert.equal(ex.date.getDate(), 21); assert.equal(ex.date.getMonth(), 11); assert.equal(ex.date.getDay(), 1);
  assert.equal(ex.due.getHours(), 18); assert.equal(ex.due.getMinutes(), 0);
  /* y entra en el .ics con su hora */
  const ics = L.calendarioIcs([{ uid: ex.id + "@enfoque-tsapc", titulo: "Biología Molecular · " + ex.titulo, fecha: ex.fecha, hora: ex.hora }], new Date(2026, 11, 14));
  assert.ok(ics.includes("DTSTART:20261221T180000"));
});

test("Laboratorio: profesoras nuevas por franja, reparto y nota de apuntes; ni rastro de la anterior", () => {
  const lab = AG.asignaturas.find((a) => a.id === "lab");
  assert.equal(lab.profesor, "Amaia y Raquel");
  assert.equal(lab.reparto, "Prácticas: Amaia (martes y jueves) · Teoría: Raquel (viernes)");
  assert.ok(lab.notas.includes("Tomar apuntes cuenta para nota."));
  for (const h of AG.horario.filter((x) => x.asig === "lab")) assert.equal(h.profesor, h.dia === 5 ? "Raquel" : "Amaia", "día " + h.dia);
  for (const f of ["docs/corte/agenda-2026-27.json", "app/datos.js", "app/app.js", "centro/index.html", "centro/tres.js"]) {
    assert.ok(!/Rosal[ií]a\b/.test(leer(f)), f + " aún nombra a la profesora anterior");
  }
});

/* la agenda de reserva del centro (si no llega el JSON) tiene que decir lo mismo que la real */
test("centro: la agenda de reserva coincide con la real (eventos, horario y profesoras)", () => {
  const html = leer("centro/index.html");
  const m = html.match(/var AG = agendaReal\(AGJ\) \|\| (\{[\s\S]*?\n\});/); assert.ok(m, "no encuentro la agenda de reserva");
  const R = (0, eval)("(" + m[1] + ")");
  const sid = (a) => (a === "ingles" ? "ing" : a);
  assert.deepEqual(R.ev.map((e) => e.id).sort(), AG.eventos.map((e) => e.id).sort(), "los mismos eventos");
  for (const e of AG.eventos) {
    const r = R.ev.find((x) => x.id === e.id);
    for (const k of Object.keys(e)) assert.deepEqual(r[k], e[k], e.id + "." + k);
  }
  const horReal = AG.horario.map((x) => [x.dia, sid(x.asig), x.inicio, x.fin, x.lab ? 1 : 0, x.nota || "", x.profesor || ""]);
  const horRes = R.horario.map((h) => [h[0], h[1], h[2], h[3], h[4] || 0, h[5] || "", h[6] || ""]);
  assert.deepEqual(horRes, horReal, "el mismo horario");
  const lab = AG.asignaturas.find((a) => a.id === "lab");
  const subj = html.match(/\n  lab: +\{[^\n]*/)[0];
  assert.ok(subj.includes("prof:'" + lab.profesor + "'"), "profesoras de Lab");
  assert.ok(subj.includes("reparto:'" + lab.reparto + "'"), "reparto de Lab");
  for (const n of lab.notas) assert.ok(subj.includes("'" + n + "'"), "nota de Lab: " + n);
});
