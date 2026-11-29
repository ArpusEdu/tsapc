/* Mapa del tema (app/mapa.js): sale entero del contenido.json de cada unidad y el dibujo cabe en el ancho que se le da. */
import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { createRequire } from "node:module";
const req = createRequire(import.meta.url);
const { L } = req("../app/mapa.js");
const Lg = req("../app/logica.js");
const D = req("../app/datos.js");
const leer = (u) => JSON.parse(readFileSync(new URL("../" + u.repaso.web + "contenido.json", import.meta.url), "utf8"));

test("mapa: la diapositiva sale de «fuente»; lo que no es diapositiva no se enseña", () => {
  assert.equal(L.diapDe("Diapositiva 8"), "8");
  assert.equal(L.diapDe("Diapositivas 35 a 37"), "35 a 37");
  assert.equal(L.diapDe("Diapositiva 7 ⚠️ (la profe solo da el número)"), "7");
  assert.equal(L.diapDe("Diapositiva 1 (portada)"), "1");
  assert.equal(L.diapDe("U1, diapositiva 3"), "U1, diapositiva 3");
  assert.equal(L.diapDe("Bloque 1 · Qué es un cultivo"), "");
  assert.equal(L.diapDe(undefined), "");
});

test("mapa: contenido vacío o sin conceptos → mapa sin bloques (estado vacío)", () => {
  assert.equal(L.construir({}).bloques.length, 0);
  assert.equal(L.construir({ bloques: [{ titulo: "x", conceptos: [] }] }).bloques.length, 0);
  assert.equal(L.construir(null).conceptos, 0);
});

test("mapa: líneas cortas, nada se pierde al partir", () => {
  const s = "Microscopio invertido con contraste de fases supercalifragilístico";
  const l = L.partir(s, 12);
  assert.ok(l.every((x) => x.length <= 12));
  assert.equal(l.join(" ").replace(/- /g, ""), s);
});

for (const u of D.UNIDADES) {
  test("mapa " + u.id + ": todos los bloques y conceptos del repaso, con su número y su texto de la profe tal cual", () => {
    const C = leer(u), M = L.construir(C, Lg.diapositiva);
    const todos = C.bloques.flatMap((b) => b.conceptos);
    assert.equal(M.conceptos, todos.length);
    assert.equal(M.bloques.length, C.bloques.filter((b) => b.conceptos.length).length);
    const cs = M.bloques.flatMap((b) => b.conceptos);
    cs.forEach((c, i) => {
      assert.equal(c.n, i + 1, "el número es el ancla #c<n> del repaso");
      assert.equal(c.prof, todos[i].prof || "", "lo de la profe, sin tocar");
      if (/^Diapositiva/i.test(todos[i].fuente || "")) assert.match(c.diap, /^diap\. \d/);
    });
    for (const W of [280, 328, 600, 900]) {
      const P = L.disponer(M, W, u.codigo + " · " + u.titulo);
      assert.equal(P.nodos.filter((k) => k.tipo === "concepto").length, todos.length);
      for (const k of P.nodos) {
        assert.ok(k.x >= 0 && k.x + k.w <= W, "cabe a lo ancho (" + W + " px): " + k.lineas.join(" "));
        assert.ok(k.y >= 0 && k.y + k.h <= P.h, "cabe a lo alto");
        const max = Math.floor((k.w - 2 * L.T.pad) / (k.fs * L.T.ANCHO_LETRA));
        assert.ok(k.lineas.every((x) => x.length <= max), "ninguna línea se sale de su caja");
      }
      const cc = P.nodos.filter((k) => k.tipo !== "raiz").sort((a, b) => a.y - b.y || a.x - b.x);
      for (let i = 1; i < cc.length; i++) for (let j = 0; j < i; j++) {
        const a = cc[j], b = cc[i];
        assert.ok(!(a.x < b.x + b.w && b.x < a.x + a.w && a.y < b.y + b.h && b.y < a.y + a.h), "dos cajas no se pisan");
      }
    }
  });
}

test("mapa: el SVG escapa el texto y cada concepto es un botón con teclado", () => {
  const M = L.construir({ titulo: "T <b>", bloques: [{ titulo: "B & c", conceptos: [{ titulo: "Uno <x>", fuente: "Diapositiva 3", prof: "<p>p</p>" }] }] }, Lg.diapositiva);
  const s = L.svg(L.disponer(M, 360, "X"), "Mapa");
  assert.ok(!/<x>|<b>/.test(s));
  assert.match(s, /B &amp; c/);
  assert.match(s, /role="button" tabindex="0"/);
  assert.match(s, /diap\. 3/);
});

test("mapa: está en el SHELL del service worker, con los contenido.json de todas las unidades", () => {
  const sw = readFileSync(new URL("../sw.js", import.meta.url), "utf8");
  assert.ok(sw.includes('"app/mapa.js"'));
  for (const u of D.UNIDADES) assert.ok(sw.includes('"' + u.repaso.web + 'contenido.json"'), u.id);
});
