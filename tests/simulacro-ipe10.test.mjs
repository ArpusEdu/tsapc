/* IPE · simulacro del examen de los temas 10 y 11 (ipe-tema10/simulacro/): reconstruido a partir del simulacro HTML del usuario
   (20 preguntas tipo test + definiciones, teoría, ejercicio y caso). Reparto y penalización: los del original, que los da como probables. */
import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { literal } from "../scripts/extraer-preguntas.mjs";

const leer = (rel) => readFileSync(new URL("../" + rel, import.meta.url), "utf8");
const html = leer("ipe-tema10/simulacro/index.html");
const { BLOQ, REGLA, T, DES, EXTRA } = literal(html, "D");
/* las funciones de puntuar, tal cual están en la página */
const src = html.match(/\/\*puntua\*\/([\s\S]*?)\/\*fin-puntua\*\//)[1];
const { puntuaTest, puntuaDes } = new Function(src + "; return { puntuaTest, puntuaDes };")();
const ITEMS = DES.flatMap((p) => p.items);

test("ipe10 · 20 preguntas con 4 opciones distintas, su porqué, una correcta y diapositiva", () => {
  assert.equal(T.length, 20);
  T.forEach((q, i) => {
    assert.ok(Object.hasOwn(BLOQ, q[0]), "bloque " + i);
    assert.equal(q[2].length, 4, "opciones " + i);
    assert.equal(new Set(q[2].map((o) => o[0])).size, 4, "repetidas " + i);
    q[2].forEach((o) => assert.ok(o[1].length > 10, "porqué " + i));
    assert.ok(Number.isInteger(q[3]) && q[3] >= 0 && q[3] < 4, "correcta " + i);
    assert.match(q[5], /^T1[01] · /, "diapositiva " + i);
  });
});

test("ipe10 · el reparto suma 10: test 3 (20 × 0,15) y desarrollo 7 con criterios que cuadran", () => {
  assert.equal(Math.round(T.length * REGLA.acierto * 100) / 100, REGLA.test);
  assert.equal(DES.reduce((a, p) => a + p.pts, 0), REGLA.desarrollo);
  assert.equal(REGLA.test + REGLA.desarrollo, 10);
  for (const p of DES) {
    const suma = p.items.reduce((a, it) => a + it.rub.reduce((b, r) => b + r[1], 0), 0);
    assert.equal(Math.round(suma * 100) / 100, p.pts, p.id);
    p.items.forEach((it) => assert.ok(Object.hasOwn(BLOQ, it.b), it.id));
  }
  EXTRA.forEach((x) => assert.ok(Object.hasOwn(BLOQ, x[0])));
});

test("ipe10 · puntuación del test: +0,15, −0,10 con penalización, en blanco 0", () => {
  const sel = {};
  for (let i = 0; i < 12; i++) sel[i] = T[i][3];                 // 12 bien
  for (let i = 12; i < 17; i++) sel[i] = (T[i][3] + 1) % 4;      // 5 mal, 3 en blanco
  assert.deepEqual(puntuaTest(T, sel, true, REGLA), { A: 12, F: 5, Bl: 3, nota: 1.3 });   // 1,80 − 0,50
  assert.equal(puntuaTest(T, sel, false, REGLA).nota, 1.8);
  assert.equal(puntuaTest(T, {}, true, REGLA).nota, 0);
  const todo = Object.fromEntries(T.map((q, i) => [i, q[3]]));
  assert.equal(puntuaTest(T, todo, true, REGLA).nota, 3);
});

test("ipe10 · autocorrección del desarrollo: No 0, A medias la mitad, Sí entero", () => {
  assert.equal(puntuaDes(ITEMS, {}).total, 0);
  const todo = {};
  ITEMS.forEach((it) => it.rub.forEach((r, k) => (todo[it.id + ":" + k] = 2)));
  assert.equal(puntuaDes(ITEMS, todo).total, 7);
  const c1 = ITEMS.find((it) => it.id === "c1");
  assert.equal(puntuaDes([c1], { "c1:0": 2, "c1:1": 1 }).total, 0.75);
});

test("ipe10 · sale como simulacro del tema 10 y del 11, se guarda en la copia y va en el service worker", () => {
  const datos = leer("app/datos.js");
  for (const u of ["ipe-tema10", "ipe-tema11"])
    assert.match(datos, new RegExp('"id": "' + u + '",[\\s\\S]*?"simulacro": \\{\\n   "web": "ipe-tema10\\/simulacro\\/"'), u);
  assert.match(leer("sw.js"), /"ipe-tema10\/simulacro\/"/);
  assert.match(html, /const KEY="ipe10-simulacro-v1"/);
  assert.ok(/^(bio|fisio|gest|ipe|ing|lab)\d+-(repaso|simulacro)-v\d+$/.test("ipe10-simulacro-v1"));
  assert.match(leer("assets/store.js"), /ipe10: "ipe-tema10"/);
});

test("ipe10 · repo público: sin el nombre del centro ni rutas personales", () => {
  assert.doesNotMatch(html, /impulsa|C:\\|Users|Documents/i);
});
