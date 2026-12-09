/* Gest 3 · simulacro tipo test (gest3/simulacro/): el banco llegó en un HTML aparte con 291 preguntas
   [apartado, pregunta, opciones, correcta, explicación, diapositiva]; se copió tal cual. */
import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { literal } from "../scripts/extraer-preguntas.mjs";

const leer = (rel) => readFileSync(new URL("../" + rel, import.meta.url), "utf8");
const html = leer("gest3/simulacro/index.html");
const { TOP, QUOTA, B } = literal(html, "D");
const ORIGINAL = 291;   /* preguntas del archivo que subió el usuario (Simulacro_Tema_3 · Documentación en el laboratorio) */

test("gest3 · el banco tiene las mismas preguntas que el original", () => {
  assert.equal(B.length, ORIGINAL);
  assert.match(html, new RegExp("banco de " + ORIGINAL + " preguntas"));
});

test("gest3 · cada pregunta: apartado conocido, 4 opciones, una correcta válida, explicación y diapositiva", () => {
  B.forEach((q, i) => {
    assert.equal(q.length, 6, "pregunta " + i);
    assert.ok(Object.hasOwn(TOP, q[0]), "apartado " + q[0]);
    assert.ok(typeof q[1] === "string" && q[1].length > 0, "texto " + i);
    assert.equal(q[2].length, 4, "opciones " + i);
    assert.equal(new Set(q[2]).size, 4, "opciones repetidas " + i);
    assert.ok(Number.isInteger(q[3]) && q[3] >= 0 && q[3] < 4, "correcta " + i);
    assert.ok(typeof q[4] === "string" && q[4].length > 0, "explicación " + i);
    assert.match(q[5], /^\d+([-,] ?\d+)*$/, "diapositiva " + i);
  });
});

test("gest3 · el simulacro de 50 sale del reparto por apartados", () => {
  assert.equal(Object.values(QUOTA).reduce((a, b) => a + b, 0), 50);
  for (const [t, n] of Object.entries(QUOTA)) assert.ok(B.filter((q) => q[0] === t).length >= n, t);
});

test("gest3 · aparece como el simulacro de la unidad y su progreso entra en la copia", () => {
  assert.match(leer("app/datos.js"), /"id": "gest3",[\s\S]*?"simulacro": \{\n   "web": "gest3\/simulacro\/"/);
  assert.match(leer("sw.js"), /"gest3\/simulacro\/"/);
  assert.match(html, /const KEY="gest3-simulacro-v1"/);
  assert.ok(/^(bio|fisio|gest|ipe|ing|lab)\d+-(repaso|simulacro)-v\d+$/.test("gest3-simulacro-v1"));
  assert.match(leer("assets/copia.js"), /\(bio\|fisio\|gest\|ipe\|ing\|lab\)\\d\+-\(repaso\|simulacro\)-v\\d\+\$/);
});
