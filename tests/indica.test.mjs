/* Enfoque · «Indicación de la profe» (campo indica de contenido.json, ver la cabecera de scripts/repaso.mjs).
   - cada nota va tal cual: está también en «Lo que dice la profe» (prof) de su concepto;
   - cada concepto con indica tiene exactamente un recuadro .indica, con su etiqueta y sus notas, al principio del cuerpo;
   - scripts/diapositivas.mjs la conserva al regenerar. */
import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync, existsSync, readdirSync } from "node:fs";

const ROOT = new URL("../", import.meta.url);
const leer = (p) => readFileSync(new URL(p, ROOT), "utf8");
const esc = (s) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
const unidades = readdirSync(ROOT, { withFileTypes: true }).filter((d) => d.isDirectory()).map((d) => d.name)
  .filter((u) => existsSync(new URL(u + "/repaso/contenido.json", ROOT)) && existsSync(new URL(u + "/repaso/index.html", ROOT)))
  .filter((u) => JSON.parse(leer(u + "/repaso/contenido.json")).bloques.some((b) => b.conceptos.some((c) => c.indica)));

test("hay al menos una unidad con indicaciones de la profe", () => assert.ok(unidades.includes("ipe-tema10")));

for (const u of unidades) {
  const conceptos = JSON.parse(leer(u + "/repaso/contenido.json")).bloques.flatMap((b) => b.conceptos);
  const arts = [...leer(u + "/repaso/index.html").matchAll(/<article class="cpt[^"]*" id="c(\d+)"[^>]*>([\s\S]*?)<\/article>/g)].map((m) => m[2]);

  test(u + ": las indicaciones de la profe van tal cual y en su recuadro", () => {
    assert.equal(arts.length, conceptos.length);
    conceptos.forEach((c, i) => {
      const a = arts[i], n = (a.match(/<div class="indica"/g) || []).length;
      assert.equal(n, c.indica ? 1 : 0, (i + 1) + ". " + c.titulo);
      if (!c.indica) return;
      assert.ok(Array.isArray(c.indica) && c.indica.length, (i + 1) + ": indica tiene que ser una lista");
      assert.ok(a.includes('<div class="c-body">\n<div class="indica" role="note">'), (i + 1) + ": no va al principio del cuerpo");
      assert.ok(a.includes('<p class="indica-l">Indicación de la profe:</p>'), (i + 1) + ": sin etiqueta");
      for (const t of c.indica) {
        assert.ok(c.prof.includes(esc(t)), (i + 1) + ": «" + t + "» no está tal cual en prof");
        assert.ok(a.includes("<p>" + esc(t) + "</p>"), (i + 1) + ": «" + t + "» no se pinta");
      }
    });
  });
}

test("diapositivas.mjs conserva indica al regenerar", () => {
  const s = leer("scripts/diapositivas.mjs");
  assert.match(s, /indica: a\.indica/);
});
