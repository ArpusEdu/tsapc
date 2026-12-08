/* Enfoque · glosario de la lupa (scripts/glosario.mjs → <u>/repaso/lupa.json, lo pinta assets/lupa.js).
   Cada definición es un trozo exacto de «Lo que dice la profe» de su concepto (y, si hay PDF, está en esa diapositiva);
   cada archivo está bien formado y al día; la lupa va en los repasos y en el SHELL del service worker. */
import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync, existsSync } from "node:fs";
import { glosario, unidades, deConcepto, trozos, texto } from "../scripts/glosario.mjs";

const leer = (p) => readFileSync(new URL("../" + p, import.meta.url), "utf8");
const plano = (s) => s.toLowerCase().normalize("NFC").replace(/[^a-z0-9áéíóúüñ]/g, "");
const US = unidades();

test("el extractor solo coge frases que definen y copia la definición tal cual", () => {
  const c = { titulo: "Prueba", prof: "<p><strong>El corazón:</strong> Órgano que se contrae y se relaja.</p><ul><li>Derecha: recibe sangre desde las venas cavas.</li>" +
    "<li>Pericardio: membrana serosa, envuelve corazón. 2 capas.</li><li>Células: eritrocitos, leucocitos y plaquetas.</li>" +
    "<li>Imagen: un corazón abierto por la mitad.</li></ul><p>La hemostasia es el conjunto de mecanismos que detienen la hemorragia.</p>" +
    "<p>Se denomina volemia al volumen total de sangre circulante.</p><p>La sangre es una de las muestras más usadas.</p>" };
  assert.deepEqual(deConcepto(c), [
    { t: "corazón", def: "Órgano que se contrae y se relaja." },
    { t: "Pericardio", def: "membrana serosa, envuelve corazón." },
    { t: "hemostasia", def: "La hemostasia es el conjunto de mecanismos que detienen la hemorragia." },
    { t: "volemia", def: "Se denomina volemia al volumen total de sangre circulante." },
  ]);
  assert.deepEqual(deConcepto({ titulo: "Definición de cultivo celular", prof: "<p>es el <strong>conjunto de procedimientos</strong> que mantienen células vivas.</p>" }),
    [{ t: "cultivo celular", def: "es el conjunto de procedimientos que mantienen células vivas." }]);
});

for (const u of US) {
  test(u + ": lupa.json bien formado, al día y con definiciones literales", () => {
    const f = u + "/repaso/lupa.json";
    assert.ok(existsSync(new URL("../" + f, import.meta.url)), "falta " + f + " (node scripts/glosario.mjs)");
    const s = leer(f), g = JSON.parse(s);
    assert.equal(s, texto(glosario(u)), f + " no está al día: node scripts/glosario.mjs " + u);
    assert.equal(g.unidad, u);
    assert.ok(Array.isArray(g.terminos));
    const D = JSON.parse(leer(u + "/repaso/contenido.json")), cs = D.bloques.flatMap((b) => b.conceptos);
    const pdf = existsSync(new URL("../docs/fuentes/" + u + ".txt", import.meta.url)) ? plano(leer("docs/fuentes/" + u + ".txt")) : null;
    const vistos = new Set();
    for (const e of g.terminos) {
      assert.deepEqual(Object.keys(e).filter((k) => !["t", "def", "n", "diapo"].includes(k)), [], "campos de más en " + e.t);
      assert.ok(typeof e.t === "string" && e.t.trim() === e.t && e.t.length >= 4, "término raro: " + e.t);
      assert.ok(!vistos.has(e.t.toLowerCase()), "término repetido: " + e.t);
      vistos.add(e.t.toLowerCase());
      assert.ok(Number.isInteger(e.n) && e.n >= 1 && e.n <= cs.length, e.t + ": concepto fuera de rango");
      if ("diapo" in e) assert.ok(Number.isInteger(e.diapo) && e.diapo >= 1, e.t + ": diapositiva rara");
      const prof = trozos(cs[e.n - 1].prof).join("\n");
      assert.ok(typeof e.def === "string" && prof.includes(e.def), e.t + ": la definición no es un trozo exacto de la profe en el concepto " + e.n);
      if (pdf && D.correcciones == null) assert.ok(pdf.includes(plano(e.def)), e.t + ": la definición no está en el PDF");
    }
  });

  test(u + ": el repaso carga la lupa", () => {
    assert.ok(leer(u + "/repaso/index.html").includes('<script src="../../assets/lupa.js"></script>'));
  });
}

test("la lupa y los glosarios van en el SHELL del service worker", () => {
  const sw = leer("sw.js");
  for (const p of ["assets/lupa.js", ...US.map((u) => u + "/repaso/lupa.json")]) assert.ok(sw.includes(JSON.stringify(p)), p + " no está en el SHELL");
});
