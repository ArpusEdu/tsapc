/* Enfoque · «Repaso NN · Diapositivas X–Y» (docs/enfoque/direccion-artistica.md §5.3).
   Se calcula de los fuente de los conceptos del bloque: ningún número del encabezado puede faltar en los fuente (no se
   inventa ninguno) y ningún número de los fuente puede quedar fuera. Cada lámina dice de qué diapositivas sale, y esas
   diapositivas están en el fuente de su concepto. */
import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync, existsSync, readdirSync } from "node:fs";
import { numerosFuente, tramos, refBloque } from "../scripts/cuaderno.mjs";

const ROOT = new URL("../", import.meta.url);
const leer = (p) => readFileSync(new URL(p, ROOT), "utf8");
const des = (s) => s.replace(/&amp;/g, "&").replace(/&lt;/g, "<").replace(/&gt;/g, ">").replace(/&quot;/g, '"');

test("numerosFuente lee los formatos de las diapositivas", () => {
  assert.deepEqual(numerosFuente("Diapositiva 9"), [9]);
  assert.deepEqual(numerosFuente("Diapositivas 6 y 7"), [6, 7]);
  assert.deepEqual(numerosFuente("Diapositivas 27 a 29"), [27, 28, 29]);
  assert.deepEqual(numerosFuente("Diapositivas 59 a 62 y 68"), [59, 60, 61, 62, 68]);
  assert.deepEqual(numerosFuente("Diapositivas 64, 70 y 71"), [64, 70, 71]);
  assert.equal(numerosFuente("Entrega 3"), null);
  assert.equal(numerosFuente("Hoja «Cariotipo» de la profe"), null);
  assert.equal(numerosFuente("Diapositivas de la profe"), null);
});

test("tramos junta los seguidos y separa los sueltos", () => {
  assert.deepEqual(tramos([12, 13, 14, 15]), ["12–15"]);
  assert.deepEqual(tramos([15, 12, 13, 84, 85, 14]), ["12–15", "84–85"]);
  assert.deepEqual(tramos([9]), ["9"]);
});

test("refBloque: número de repaso con dos cifras, sin inventar diapositivas", () => {
  assert.equal(refBloque({ conceptos: [{ fuente: "Diapositiva 9" }] }, 3), "Repaso 04 · Diapositiva 9");
  assert.equal(refBloque({ conceptos: [{ fuente: "Diapositivas 12 y 13" }, { fuente: "Diapositivas 14 a 15" }] }, 0), "Repaso 01 · Diapositivas 12–15");
  assert.equal(refBloque({ conceptos: [{ fuente: "Entrega 3" }] }, 2), "Repaso 03 · Entrega 3");
  assert.equal(refBloque({ conceptos: [{ fuente: "Diapositiva 2" }, { fuente: "explicación de la profe en clase" }] }, 9), "Repaso 10 · Diapositiva 2 · explicación de la profe en clase");
});

const unidades = readdirSync(ROOT, { withFileTypes: true }).filter((d) => d.isDirectory() && existsSync(new URL(d.name + "/repaso/identidad.json", ROOT))).map((d) => d.name);
for (const u of unidades) {
  const D = JSON.parse(leer(u + "/repaso/contenido.json")), I = JSON.parse(leer(u + "/repaso/identidad.json"));
  const h = leer(u + "/repaso/index.html");
  const rps = [...h.matchAll(/<span class="rp">([^<]*)<\/span><span class="bn">BLOQUE (\d+)<\/span>/g)].map((m) => [des(m[1]), +m[2]]);
  test(u + ": cada bloque muestra «Repaso NN» y conserva «BLOQUE N» para los scripts", () => {
    assert.equal(rps.length, D.bloques.length);
    rps.forEach(([rp, n], i) => { assert.equal(n, i + 1); assert.ok(rp.startsWith("Repaso " + String(i + 1).padStart(2, "0")), rp); });
  });
  test(u + ": los números del encabezado son exactamente los de los fuente del bloque", () => {
    D.bloques.forEach((b, i) => {
      if ((I.bloques[i] || {}).diapos) return;
      const deFuente = new Set(b.conceptos.flatMap((c) => numerosFuente(c.fuente) || []));
      const enCab = new Set();
      for (const tr of (rps[i][0].match(/\d+(?:–\d+)?/g) || []).slice(1)) { const [a, z] = tr.split("–").map(Number); for (let k = a; k <= (z || a); k++) enCab.add(k); }
      assert.deepEqual([...enCab].sort((x, y) => x - y), [...deFuente].sort((x, y) => x - y), "bloque " + (i + 1));
    });
  });
  test(u + ": cada lámina dice sus diapositivas y salen del fuente de su concepto", () => {
    let n = 0;
    D.bloques.flatMap((b) => b.conceptos).forEach((c, i) => {
      for (const il of (I.ilus || {})["c" + (i + 1)] || []) {
        n++;
        const nums = numerosFuente(il.diapos);
        assert.ok(nums && nums.length, il.id + ": diapos sin número");
        const delBloque = new Set(D.bloques.find((b) => b.conceptos.includes(c)).conceptos.flatMap((x) => numerosFuente(x.fuente) || []));
        for (const k of nums) assert.ok(delBloque.has(k), il.id + ": la diapositiva " + k + " no está en los fuente de su bloque");
        assert.ok(h.includes('<span class="lam-diap">' + il.diapos + "</span>"), il.id + ": el pie no muestra sus diapositivas");
      }
    });
    assert.ok(n > 0);
  });
}
