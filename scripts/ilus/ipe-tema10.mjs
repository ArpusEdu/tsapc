/* Enfoque · láminas de ipe-tema10 (Tema 10 · La relación laboral), ficha en docs/enfoque/direccion-artistica.md §3.5.
   Uso: node scripts/ilus/ipe-tema10.mjs → escribe ipe-tema10/repaso/ilus/*.svg y la lista «ilus» de identidad.json.
   Concepto «La pirámide normativa»: el derecho del trabajo como arquitectura (rango arriba, contrato abajo).
   Convenciones fijas en todas las láminas: tinta de la unidad (granate) = norma, rango, título; acento (oro de sello) =
   sellos, plazos y cifras; contra (azul gris) = la persona trabajadora. Las láminas de cada bloque están en
   ipe-tema10-b*.mjs; cada una se dibujó mirando su imagen de diapositiva (ipe-tema10/repaso/img) y el texto de la profe,
   y la leyenda copia el texto de esa imagen (las tablas del libro pasan enteras a la leyenda). */
import path from "node:path";
import { fileURLToPath } from "node:url";
import { svg, t, linea, rect, poli, circ } from "./lib.mjs";
import { escribe } from "./ipe.mjs";
import b1 from "./ipe-tema10-b1.mjs";
import b2 from "./ipe-tema10-b2.mjs";
import b3 from "./ipe-tema10-b3.mjs";
import b4 from "./ipe-tema10-b4.mjs";
import b5 from "./ipe-tema10-b5.mjs";

const RAIZ = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../..");
const DIR = path.join(RAIZ, "ipe-tema10", "repaso");
const L = [];
const lam = (meta, dibujo) => L.push({ ...meta, dibujo });

/* portada: la pirámide normativa en ocho hiladas, con el sello del Estatuto */
lam({ id: "portada", emblema: true }, () => {
  let s = "";
  const cx = 104, y0 = 22, h = 14;
  for (let i = 0; i < 8; i++) {
    const a = 26 + i * 20, b = 26 + (i + 1) * 20, y = y0 + i * (h + 2);
    s += poli([[cx - a / 2, y], [cx + a / 2, y], [cx + b / 2, y + h], [cx - b / 2, y + h]], (i === 0 ? "f-u" : i % 2 ? "f-l" : "f-h") + " s-u");
  }
  s += linea(cx - 96, y0 + 8 * (h + 2) + 2, cx + 96, y0 + 8 * (h + 2) + 2, "s-u", 2);
  s += t(cx, 14, "Mayor rango", { a: "middle", s: 11.6, c: "tx tu" });
  /* sello de oro: el Estatuto de los Trabajadores */
  s += circ(176, 40, 19, "f-h s-a", ' stroke-width="2.4"') + circ(176, 40, 14, "sin s-a", ' stroke-width="1"') + t(176, 44.5, "ET", { a: "middle", s: 12, c: "tm tb" });
  return svg(208, 160, "La pirámide normativa", "Emblema del tema: una pirámide de ocho hiladas, de mayor rango arriba a menor abajo, como el orden de las normas laborales, y un sello con las letras ET, el Estatuto de los Trabajadores.", s);
});

/* separador: friso de columnas sobre su basamento */
function separador() {
  let s = '<path class="s-u" d="M0 3 H680 M0 21 H680" stroke-width="1.4" vector-effect="non-scaling-stroke"/>';
  for (let x = 10; x < 680; x += 20) s += '<path class="s-u" d="M' + x + " 6 V18 M" + (x + 4) + ' 6 V18" stroke-width="1" vector-effect="non-scaling-stroke"/>';
  return '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 680 24" preserveAspectRatio="none" class="ilus" aria-hidden="true" focusable="false">' + s + "</svg>\n";
}

for (const b of [b1, b2, b3, b4, b5]) b(lam);

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) escribe(DIR, L, separador);
