/* Enfoque · identidad de unidad del cuaderno rediseñado (<u>/repaso/identidad.json, docs/enfoque/direccion-artistica.md §1.5 y §7).
   - Contraste de cada color de la paleta en los dos temas, contra los fondos reales (fórmula WCAG 2.x):
     tinta (texto de color) ≥ 4,5:1 sobre hoja, segunda capa y lámina; acento, contra y extras (gráficos) ≥ 3:1;
     tinta común sobre la lámina ≥ 7:1.
   - La página generada lleva las hojas del cuaderno, las variables --u-* con light-dark() y su respaldo, y la composición.
   - Las unidades sin identidad.json no cargan nada nuevo (siguen exactamente como antes). */
import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync, existsSync, readdirSync } from "node:fs";
import { leeIdentidad, estiloUnidad, pares, COMPOSICIONES } from "../scripts/cuaderno.mjs";

const ROOT = new URL("../", import.meta.url);
const leer = (p) => readFileSync(new URL(p, ROOT), "utf8");
const conRepaso = readdirSync(ROOT, { withFileTypes: true }).filter((d) => d.isDirectory() && existsSync(new URL(d.name + "/repaso/contenido.json", ROOT))).map((d) => d.name);
const con = conRepaso.filter((u) => existsSync(new URL(u + "/repaso/identidad.json", ROOT)));

const lum = (hex) => { const c = [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16) / 255).map((v) => (v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4)); return 0.2126 * c[0] + 0.7152 * c[1] + 0.0722 * c[2]; };
const contraste = (a, b) => { const [x, y] = [lum(a), lum(b)].sort((m, n) => n - m); return (x + 0.05) / (y + 0.05); };
const FONDOS = { papel: ["#fbf8f1", "#f3eee4"], noche: ["#14132a", "#1c1a38"] };
const TINTA = { papel: "#1b1840", noche: "#f4ede2" };

test("contraste: la fórmula de WCAG da los valores de referencia", () => {
  assert.equal(Math.round(contraste("#000000", "#ffffff") * 10) / 10, 21);
  assert.ok(Math.abs(contraste("#066d90", "#f3eee4") - 5.05) < 0.06);
});

test("hay al menos una unidad con identidad (el piloto bio3)", () => assert.ok(con.includes("bio3")));

for (const u of con) {
  const I = leeIdentidad(new URL(u + "/repaso/", ROOT).pathname.replace(/^\/([A-Z]:)/, "$1"));
  const D = JSON.parse(leer(u + "/repaso/contenido.json"));
  test(u + ": contraste de la paleta en papel y noche", () => {
    const P = I.paleta;
    ["papel", "noche"].forEach((tema, k) => {
      const fondos = [...FONDOS[tema], P.lamina[k]];
      for (const f of fondos) assert.ok(contraste(P.tinta[k], f) >= 4.5, u + " tinta " + P.tinta[k] + " sobre " + f + " (" + tema + "): " + contraste(P.tinta[k], f).toFixed(2));
      for (const [nombre, v] of pares(P).filter(([n]) => n !== "tinta" && n !== "lamina")) for (const f of fondos) assert.ok(contraste(v[k], f) >= 3, u + " " + nombre + " " + v[k] + " sobre " + f + " (" + tema + "): " + contraste(v[k], f).toFixed(2));
      assert.ok(contraste(TINTA[tema], P.lamina[k]) >= 7, u + " tinta común sobre la lámina (" + tema + ")");
    });
  });
  test(u + ": composiciones válidas, una por bloque", () => {
    assert.ok(COMPOSICIONES.includes(I.composicion));
    assert.equal((I.bloques || []).length, D.bloques.length, "identidad.json debe tener un elemento en bloques por cada bloque");
    for (const b of I.bloques) if (b.composicion) assert.ok(COMPOSICIONES.includes(b.composicion), b.composicion);
  });
  test(u + ": la página lleva la identidad de la unidad", () => {
    const h = leer(u + "/repaso/index.html");
    assert.ok(h.includes('<link rel="stylesheet" href="../../assets/cuaderno.css">'));
    assert.ok(h.includes('<link rel="stylesheet" href="../../assets/cuaderno/asignaturas.css">'));
    assert.ok(h.includes(estiloUnidad(u, I)), "el <style> de la unidad no está al día");
    assert.match(estiloUnidad(u, I), /light-dark\(/);
    assert.match(estiloUnidad(u, I), /@supports not \(color:light-dark/);
    assert.match(h, /<main class="wrap" id="principal" data-composicion="[a-z]+">/);
    assert.equal((h.match(/<section class="blk" id="b\d+" data-min="\d+" data-composicion="[a-z]+">/g) || []).length, D.bloques.length);
  });
}

test("las unidades sin identidad.json no cargan el cuaderno nuevo", () => {
  for (const u of conRepaso.filter((x) => !con.includes(x))) {
    const h = leer(u + "/repaso/index.html");
    assert.ok(!h.includes("cuaderno.css") && !h.includes("data-composicion") && !h.includes('class="lamina"'), u);
  }
});

test("el service worker guarda las hojas del cuaderno", () => {
  const sw = leer("sw.js");
  for (const f of ["assets/cuaderno.css", "assets/cuaderno/asignaturas.css"]) assert.ok(sw.includes('"' + f + '"'), f);
});
