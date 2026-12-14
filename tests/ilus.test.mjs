/* Enfoque · ilustraciones del cuaderno (<u>/repaso/ilus/*.svg, docs/enfoque/direccion-artistica.md §5.1 y §7).
   - SVG seguro y en la identidad de su unidad: sin <script>, <foreignObject>, <image>, URLs, style ni id (van varias en
     línea en la misma página); sin colores escritos a fuego (solo clases y «none»).
   - Accesible: role="img" con <title> y <desc>. Las llamadas data-n coinciden con la leyenda.
   - Ninguna imagen de diapositiva se pinta si la unidad tiene identidad: todas están sustituidas por una lámina. */
import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync, existsSync, readdirSync } from "node:fs";

const ROOT = new URL("../", import.meta.url);
const leer = (p) => readFileSync(new URL(p, ROOT), "utf8");
const unidades = readdirSync(ROOT, { withFileTypes: true }).filter((d) => d.isDirectory() && existsSync(new URL(d.name + "/repaso/identidad.json", ROOT))).map((d) => d.name);

for (const u of unidades) {
  const dir = u + "/repaso/ilus/";
  const I = JSON.parse(leer(u + "/repaso/identidad.json"));
  const D = JSON.parse(leer(u + "/repaso/contenido.json"));
  const h = leer(u + "/repaso/index.html");
  const svgs = readdirSync(new URL(dir, ROOT)).filter((f) => f.endsWith(".svg"));
  const lista = Object.values(I.ilus || {}).flat();

  test(u + ": cada SVG es seguro y sin colores fijos", () => {
    for (const f of svgs) {
      const s = leer(dir + f);
      assert.match(s, /^<svg xmlns="http:\/\/www\.w3\.org\/2000\/svg" viewBox="0 0 \d+ \d+"/, f);
      assert.doesNotMatch(s, /<script|<foreignObject|<image|url\(|href=|javascript:|\son\w+=|\sstyle=|\sid=/i, f);
      assert.doesNotMatch(s, /(?:fill|stroke|stop-color|color)="(?!none")[^"]*"/i, f + ": color escrito a fuego");
      assert.doesNotMatch(s, /#[0-9a-f]{3,6}\b|rgb\(|hsl\(/i, f + ": color escrito a fuego");
    }
  });

  test(u + ": cada lámina tiene etiqueta accesible y su leyenda coincide con las llamadas", () => {
    for (const il of lista) {
      assert.ok(svgs.includes(il.id + ".svg"), "falta " + il.id + ".svg");
      const s = leer(dir + il.id + ".svg");
      assert.match(s, /role="img"/, il.id);
      assert.match(s, /<title>[^<]{6,}<\/title><desc>[^<]{30,}<\/desc>/, il.id + ": sin <title> o <desc> descriptivos");
      const ns = [...s.matchAll(/<g class="llamada" data-n="(\d+)"/g)].map((m) => +m[1]);
      assert.deepEqual(ns.sort((a, b) => a - b), il.leyenda.map((x, i) => i + 1), il.id + ": llamadas y leyenda no coinciden");
      assert.ok(il.leyenda.length >= 2, il.id + ": una lámina enseña con al menos 2 llamadas");
      assert.ok(il.titulo && il.diapos && il.tipo, il.id);
    }
    const emblema = I.emblema && leer(u + "/repaso/" + I.emblema);
    if (emblema) assert.match(emblema, /role="img"[^>]*><title>[^<]+<\/title><desc>/);
  });

  test(u + ": todas las imágenes de diapositiva están sustituidas y ninguna se pinta", () => {
    const imgs = D.bloques.flatMap((b) => b.conceptos).flatMap((c) => (c.imgs || []).map((f) => f.src));
    const sust = new Set(lista.flatMap((il) => il.sustituye || []));
    for (const src of imgs) assert.ok(sust.has(src), src + " no está sustituida por ninguna lámina");
    assert.doesNotMatch(h, /<img [^>]*src="img\//, "la página aún pinta imágenes de diapositiva");
    assert.equal((h.match(/<figure class="lamina"/g) || []).length, lista.length);
  });
}

test("bio3: las 37 imágenes de diapositiva tienen lámina", () => {
  const I = JSON.parse(leer("bio3/repaso/identidad.json"));
  assert.equal(new Set(Object.values(I.ilus).flat().flatMap((il) => il.sustituye)).size, 37);
});
