/* Enfoque · láminas de bio3 (Tema 4 · Ácidos nucleicos y enzimas asociadas), ficha en docs/enfoque/direccion-artistica.md §3.1.
   Uso: node scripts/ilus/bio3.mjs  → escribe bio3/repaso/ilus/*.svg y la lista «ilus» de bio3/repaso/identidad.json.
   Cada lámina se dibujó mirando su diapositiva (bio3/repaso/img) y el texto de la profe del concepto; lo que la imagen
   tenía de información pasa al dibujo o a la leyenda. Convenciones fijas en todas las láminas (se reconocen de una a otra):
   - bases con el color de Sanger y SIEMPRE con su letra: A verde, C azul, G gris, T rojo; U el mismo rojo con borde punteado;
   - hebra de ADN molde: trazo grueso en la tinta de la unidad; ADN nuevo: acento, más fino; ARN: contra, discontinuo;
   - 5' y 3' en mono en cada extremo de cada hebra; las flechas de síntesis apuntan siempre al extremo 3';
   - enzimas: helicasa = anillo, SSB = bolitas, topoisomerasa/girasa = pinza en C, primasa = rombo, ADN pol III = pinza
     doble, ADN pol I = cápsula, ligasa = estrella, ARN polimerasa = óvalo grande, ribosoma = dos lóbulos. */
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { svg, t, linea, camino, rect, circ, elipse, poli, g, flecha, flechaCurva, llamada, base, casilla, secuencia, anchoSec, extremo, disc, escX } from "./lib.mjs";

const RAIZ = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../..");
const DIR = path.join(RAIZ, "bio3", "repaso");
const W = 340;
const COMP = { A: "T", T: "A", G: "C", C: "G", U: "A" };
const r1 = (n) => Math.round(n * 10) / 10;

/* ---------- piezas propias de la unidad ---------- */
const hebra = (x1, y1, x2, y2, tipo = "molde") => tipo === "molde" ? linea(x1, y1, x2, y2, "s-u redondo", 4.5)
  : tipo === "nueva" ? linea(x1, y1, x2, y2, "s-a redondo", 3.5) : linea(x1, y1, x2, y2, "s-c redondo", 3.5, ' stroke-dasharray="5 3"');
/* flecha de síntesis (ADN nuevo o ARN) de x1 a x2: la punta es el extremo 3' */
const sintesis = (x1, x2, y, tipo = "nueva") => { const c = tipo === "nueva" ? "a" : "c"; return (tipo === "arn" ? linea(x1, y, x2 - Math.sign(x2 - x1) * 6, y, "s-c", 3.5, ' stroke-dasharray="5 3"') : linea(x1, y, x2 - Math.sign(x2 - x1) * 6, y, "s-a", 3.5)) + flecha(x2 - Math.sign(x2 - x1) * 8, y, x2, y, c, 1, 9); };
const primer = (x1, x2, y) => rect(Math.min(x1, x2), y - 3.5, Math.abs(x2 - x1), 7, "f-c", 2) + linea(Math.min(x1, x2) + 2, y, Math.max(x1, x2) - 2, y, "s-h", 1.2, ' stroke-dasharray="2 2"');
const helicasa = (x, y, r = 13) => circ(x, y, r, "f-k2 s-k", ' stroke-width="1.2"') + circ(x, y, r * .42, "f-l s-k", ' stroke-width="1"');
const ssb = (x, y) => circ(x, y, 4.2, "f-x-G s-k", ' stroke-width="1"');
const topo = (x, y, s = 1) => camino(`M${x + 7 * s} ${y - 16} A16 16 0 1 0 ${x + 7 * s} ${y + 16}`, "s-k", 6, ' stroke-linecap="round"') + camino(`M${x + 7 * s} ${y - 16} A16 16 0 1 0 ${x + 7 * s} ${y + 16}`, "s-x-G", 3.2, ' stroke-linecap="round"');
const primasa = (x, y) => poli([[x, y - 9], [x + 9, y], [x, y + 9], [x - 9, y]], "f-c s-k");
const pol3 = (x, y) => rect(x - 14, y - 17, 28, 13, "f-a s-k", 6, ' stroke-width="1.2"') + rect(x - 14, y + 4, 28, 13, "f-a s-k", 6, ' stroke-width="1.2"') + rect(x - 4, y - 6, 8, 12, "f-a s-k", 2, ' stroke-width="1"');
const pol1 = (x, y) => rect(x - 15, y - 9, 30, 18, "f-h s-k", 9, ' stroke-width="1.5"') + linea(x - 6, y - 9, x - 6, y + 9, "s-k", 1.2);
const ligasa = (x, y) => { const p = []; for (let i = 0; i < 10; i++) { const r = i % 2 ? 4 : 9.5, a = -Math.PI / 2 + i * Math.PI / 5; p.push([x + r * Math.cos(a), y + r * Math.sin(a)]); } return poli(p, "f-x-G s-k"); };
const arnPol = (x, y, rx = 46, ry = 26) => elipse(x, y, rx, ry, "f-h s-k tenue-borde", ' stroke-width="1.5"');
/* ribosoma: subunidad mayor arriba (con los sitios), menor abajo; el ARNm pasa entre las dos */
function ribosoma(x, y, o = {}) {
  const w = o.w || 150;
  return camino(`M${x - w / 2} ${y - 6} q0 -58 ${w * .22} -62 q${w * .28} -14 ${w * .56} 0 q${w * .22} 4 ${w * .22} 62 z`, "f-k3 s-k", 1.5, ' fill-opacity=".35"') +
    camino(`M${x - w / 2 + 6} ${y + 12} q0 30 ${w * .3} 32 q${w * .2} 6 ${w * .4} 0 q${w * .28} -2 ${w * .28} -32 z`, "f-k3 s-k", 1.5, ' fill-opacity=".35"');
}
/* ARNt esquemático: cuerpo en L simplificado con el anticodón abajo y el aminoácido arriba */
function arnt(x, yBase, anti, aa, o = {}) {
  const w = 3 * 15 + 6;
  let s = rect(x - w / 2, yBase - 58, w, 46, "f-h s-c", 8, ' stroke-width="2"') + linea(x, yBase - 58, x, yBase - 76, "s-c", 2.4);
  s += secuencia(x - w / 2 + 3, yBase - 10, anti, { w: 14, h: 18, gap: 1, s: 11 });
  if (aa) s += circ(x, yBase - 86, 12, "f-x-G s-k") + t(x, yBase - 82, aa, { a: "middle", s: 10.5, c: "tx tb" });
  return s;
}

/* ---------- las láminas ---------- */
const L = [];
const lam = (meta, dibujo) => L.push({ ...meta, dibujo });

/* portada: doble hélice dextrógira con su escala de pares de bases */
function helice(x0, x1, cy, A, P, seq, o = {}) {
  const fase = o.fase != null ? o.fase : Math.PI * .72;    /* desfase entre hebras: surco mayor y surco menor */
  const ya = (x) => cy + A * Math.sin(2 * Math.PI * (x - x0) / P), yb = (x) => cy + A * Math.sin(2 * Math.PI * (x - x0) / P + fase);
  const paso = P / 10; let out = "";
  [...seq].forEach((b, i) => {
    const x = x0 + paso / 2 + i * paso; if (x > x1) return;
    const y1 = ya(x), y2 = yb(x), ym = (y1 + y2) / 2;
    out += linea(x, y1, x, ym, "s-" + (b === "U" ? "x-T" : "x-" + b), 5) + linea(x, ym, x, y2, "s-x-" + COMP[b], 5);
    if (o.letras && Math.abs(y2 - y1) > 34) out += t(x + 6, y1 + (y2 > y1 ? 12 : -5), b, { c: "tm tb", s: 10.5 }) + t(x + 6, y2 + (y2 > y1 ? -5 : 12), COMP[b], { c: "tm tb", s: 10.5 });
  });
  /* eje a lo largo de +x, z hacia el lector = A·cos(fase): delante cuando cos > 0 → hélice dextrógira */
  const fa = (x) => Math.cos(2 * Math.PI * (x - x0) / P) > 0, fb = (x) => Math.cos(2 * Math.PI * (x - x0) / P + fase) > 0;
  const B = tramos((x) => [x, yb(x)], x0, x1, fb), A2 = tramos((x) => [x, ya(x)], x0, x1, fa);
  out += dibujaTramos(B, A2, "s-u tenue redondo", 3.2, "s-u redondo", 3.6);
  return { out, ya, yb };
}
/* parte una hebra en tramos delante/detrás de la otra (los cortes caen en los bordes de la hélice, no en los cruces) */
function tramos(pt, u0, u1, delante) {
  const fr = [], at = []; let d = "", cur = null;
  for (let u = u0; u <= u1 + .1; u += 2) {
    const f = delante(u), [x, y] = pt(u), p = r1(x) + " " + r1(y);
    if (cur !== null && f !== cur) { (cur ? fr : at).push(d + " L" + p); d = "M" + p; } else d += (d ? " L" : "M") + p;
    cur = f;
  }
  (cur ? fr : at).push(d); return { fr, at };
}
/* primero lo que va detrás de las dos hebras y luego lo de delante: en cada cruce pasa por delante la que toca */
const dibujaTramos = (B, A, cb, wb, ca, wa) => B.at.map((d) => camino(d, cb, wb)).join("") + A.at.map((d) => camino(d, ca, wa)).join("") +
  B.fr.map((d) => camino(d, cb, wb)).join("") + A.fr.map((d) => camino(d, ca, wa)).join("");
lam({ id: "portada", emblema: true }, () => {
  const seq = "ATGCGTACCTAGGCATTCGA";
  const h = helice(24, 316, 62, 34, 146, seq, { letras: false });
  let s = h.out;
  s += extremo(14, h.ya(24) + 4, "5'", "end") + extremo(14, h.yb(24) + 4, "3'", "end") + extremo(326, h.ya(316) + 4, "3'", "start") + extremo(326, h.yb(316) + 4, "5'", "start");
  /* escala: una vuelta = 10 nucleótidos */
  const y = 118; s += linea(24, y, 316, y, "s-k2", 1.2);
  for (let i = 0; i <= 20; i++) { const x = 24 + i * 14.6; s += linea(x, y, x, y + (i % 10 ? 4 : 9), "s-k2", 1.2); }
  s += t(24, y + 22, "0", { c: "tm", s: 11, a: "middle" }) + t(170, y + 22, "10", { c: "tm", s: 11, a: "middle" }) + t(316, y + 22, "20 pb", { c: "tm", s: 11, a: "middle" });
  s += t(170, 14, "1 vuelta = 10 nucleótidos", { c: "tx2", s: 11, a: "middle" }) + linea(24, 20, 24, 26, "s-k2", 1) + linea(24, 23, 170, 23, "s-k2", 1) + linea(170, 20, 170, 26, "s-k2", 1);
  return svg(W, 146, "Doble hélice de ADN", "Emblema del tema: doble hélice dextrógira con los pares de bases en los colores de la secuenciación (A verde, T rojo, G gris, C azul), los extremos 5' y 3' de cada hebra y una escala en pares de bases: una vuelta, 10 nucleótidos.", s);
});

/* separador: traza de un cromatograma de Sanger, un pico por base */
function separador() {
  const seq = "GATTACACCGTAGCTAGGCTTACGATCCGATGCAAGTCGT", paso = 680 / seq.length; let s = "";
  for (const B of ["A", "C", "G", "T"]) {
    let d = "M0 22";
    for (let x = 0; x <= 680; x += 2) { let y = 0; [...seq].forEach((b, i) => { if (b !== B) return; const c = paso / 2 + i * paso, hgt = 9 + ((i * 7) % 9); y += hgt * Math.exp(-((x - c) ** 2) / (2 * 3.6 ** 2)); }); d += " L" + x + " " + r1(22 - y); }
    s += '<path class="s-x-' + B + '" d="' + d + '" stroke-width="1.6" vector-effect="non-scaling-stroke"/>';
  }
  return '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 680 24" preserveAspectRatio="none" class="ilus" aria-hidden="true" focusable="false">' + s + "</svg>\n";
}

lam({ id: "funciones", c: 1, titulo: "Funciones del ADN y del ARN", diapos: "Diapositiva 7", tipo: "Esquema", sustituye: ["img/d007.jpg"],
  leyenda: ["ADN: almacena y transmite la información genética a la descendencia", "Replicación: el ADN se copia para la mitosis y la meiosis", "Transcripción: la información del ADN pasa a ARN", "ARN: expresa esa información", "Traducción: el ARN dirige la síntesis de PROTEÍNAS"] }, () => {
  let s = "";
  /* ADN: escalera corta con sus pares */
  s += linea(18, 60, 82, 60, "s-u", 4) + linea(18, 86, 82, 86, "s-u", 4);
  "ATGC".split("").forEach((b, i) => { s += linea(26 + i * 16, 62, 26 + i * 16, 73, "s-x-" + b, 5) + linea(26 + i * 16, 73, 26 + i * 16, 84, "s-x-" + COMP[b], 5); });
  s += t(50, 46, "ADN", { a: "middle", s: 15, c: "tx tb" });
  /* replicación: vuelve sobre sí mismo */
  s += flechaCurva(76, 96, 50, 132, 22, 98, "u", 2) + t(50, 150, "Replicación", { a: "middle", s: 12.5, c: "tx tu" });
  /* transcripción */
  s += flecha(92, 73, 144, 73, "u", 2) + t(118, 112, "Transcripción", { a: "middle", s: 11.5, c: "tx tu" });
  /* ARN: hebra sencilla, con U */
  s += linea(154, 60, 226, 60, "s-c", 3.5, ' stroke-dasharray="5 3"');
  "UACG".split("").forEach((b, i) => { s += linea(162 + i * 18, 62, 162 + i * 18, 76, "s-x-" + (b === "U" ? "T" : b), 5); });
  s += t(190, 46, "ARN", { a: "middle", s: 15, c: "tx tb" }) + t(196, 94, "U en lugar de T", { a: "middle", s: 11, c: "tx2" });
  /* traducción */
  s += flecha(190, 106, 190, 140, "u", 2) + t(200, 128, "Traducción", { s: 11.5, c: "tx tu" });
  for (let i = 0; i < 6; i++) s += (i ? linea(136 + (i - 1) * 22 + 8, 158, 136 + i * 22 - 8, 158, "s-k", 2) : "") + circ(136 + i * 22, 158, 8, "f-x-G s-k");
  s += t(190, 186, "PROTEÍNA", { a: "middle", s: 13, c: "tx tb" });
  s += llamada(1, 16, 32, 22, 58) + llamada(2, 96, 136, 70, 120) + llamada(3, 118, 54, 118, 71) + llamada(4, 318, 60, 228, 60) + llamada(5, 162, 130, 188, 124);
  return svg(W, 196, "Funciones del ADN y del ARN", "El ADN almacena y transmite la información genética y se copia por replicación. Por transcripción esa información pasa a ARN, que la expresa: por traducción dirige la síntesis de proteínas.", s);
});

/* pentosa en proyección de Haworth: O arriba, C1' a la derecha… C4' a la izquierda, C5' arriba a la izquierda */
function pentosa(x, y, o = {}) {
  const P = [[x, y - 20], [x + 21, y - 6], [x + 13, y + 18], [x - 13, y + 18], [x - 21, y - 6]];
  let s = poli(P, "f-h s-u") ;
  s = s.replace("/>", ' stroke-width="2.2"/>');
  s += t(x, y - 24, "O", { a: "middle", s: 11, c: "tx tb" });
  /* C5': carbono exocíclico, brazo que sale del C4' hacia arriba a la izquierda (ahí se une el fosfato) */
  const c5 = [x - 33, y - 20];
  if (o.c5 !== false) s += linea(P[4][0], P[4][1], c5[0], c5[1], "s-k", 2.2);
  if (o.carbonos !== false) s += t(x + 26, y - 2, "1'", { c: "tm", s: 10.5 }) + t(x + 16, y + 32, "2'", { c: "tm", s: 10.5, a: "middle" }) + t(x - 16, y + 32, "3'", { c: "tm", s: 10.5, a: "middle" }) + t(x - 27, y - 2, "4'", { c: "tm", s: 10.5, a: "end" }) + t(c5[0] + 5, c5[1] - 2, "5'", { c: "tm", s: 10.5 });
  return { s, c1: P[1], c2: P[2], c3: P[3], c4: P[4], c5 };
}
/* purina: hexágono (de vértice arriba) con el pentágono adosado a su lado izquierdo; el vértice libre del pentágono
   es el N9, por donde se une al carbono 1' de la pentosa. purinaN9 da ese punto. */
const purinaN9 = (x, y) => [x - 33.7, y];
const purina = (x, y, L) => {
  const H = Array.from({ length: 6 }, (_, i) => [x + 14 * Math.cos(Math.PI / 6 + i * Math.PI / 3), y + 14 * Math.sin(Math.PI / 6 + i * Math.PI / 3)]);
  const P = [H[3], [x - 25.4, y - 11.3], purinaN9(x, y), [x - 25.4, y + 11.3], H[2]];
  return poli(P, "f-x-" + L + " s-k").replace("/>", ' stroke-width="1.2"/>') + poli(H, "f-x-" + L + " s-k").replace("/>", ' stroke-width="1.2"/>') + circ(x, y, 7.5, "f-h") + t(x, y + 4, L, { a: "middle", s: 11.5, c: "tx tb" });
};
const pirimidina = (x, y, L) => { const H = Array.from({ length: 6 }, (_, i) => [x + 14 * Math.cos(Math.PI / 6 + i * Math.PI / 3), y + 14 * Math.sin(Math.PI / 6 + i * Math.PI / 3)]);
  return poli(H, "f-x-" + (L === "U" ? "T" : L) + " s-k").replace("/>", ' stroke-width="1.2"' + (L === "U" ? ' stroke-dasharray="3 2"' : "") + "/>") + circ(x, y, 7.5, "f-h") + t(x, y + 4, L, { a: "middle", s: 11.5, c: "tx tb" }); };
const fosfato = (x, y) => circ(x, y, 11, "f-h s-k", ' stroke-width="1.6"') + t(x, y + 4.5, "P", { a: "middle", s: 12.5, c: "tx tb" });

lam({ id: "nucleotido", c: 2, titulo: "Cómo se forma un nucleótido", diapos: "Diapositivas 8 y 13", tipo: "Esquema", sustituye: ["img/d013.jpg"],
  leyenda: ["Base nitrogenada (adenina)", "Pentosa (ribosa) con sus carbonos 1' a 5'", "Enlace N-glucosídico: base unida al carbono 1' (sale H₂O)", "Nucleósido (adenosina) = base + pentosa", "Ion fosfato", "Enlace éster: fosfato unido al carbono 5' (sale H₂O)", "Nucleótido (adenosín 5' monofosfato)"] }, () => {
  let s = "";
  /* nucleósido = pentosa + base unida por el N9 al C1' */
  const nuc = (x, y) => { const p = pentosa(x, y); const bx = p.c1[0] + 46, by = p.c1[1] - 14, n9 = purinaN9(bx, by);
    return { s: p.s + linea(p.c1[0], p.c1[1], n9[0], n9[1], "s-k", 2.2) + purina(bx, by, "A"), p, bx, by }; };
  /* fila 1: base + pentosa → nucleósido */
  s += purina(70, 40, "A") + t(70, 70, "Base", { a: "middle", s: 12, c: "tx2" });
  const p1 = pentosa(56, 116); s += p1.s + t(56, 168, "Pentosa", { a: "middle", s: 12, c: "tx2" });
  s += flecha(116, 92, 156, 92, "u", 2) + t(136, 84, "H₂O", { a: "middle", s: 11, c: "tm" });
  const n1 = nuc(204, 106); s += n1.s + t(220, 164, "Nucleósido", { a: "middle", s: 12.5, c: "tx tb" });
  /* fila 2: nucleósido + fosfato → nucleótido */
  s += fosfato(52, 214) + t(52, 240, "Ion fosfato", { a: "middle", s: 12, c: "tx2" });
  s += flecha(82, 214, 126, 214, "u", 2) + t(104, 206, "H₂O", { a: "middle", s: 11, c: "tm" });
  const n2 = nuc(204, 234); s += n2.s;
  s += linea(n2.p.c5[0], n2.p.c5[1], 152, 196, "s-k", 2.2) + fosfato(144, 188);
  s += t(220, 290, "Nucleótido", { a: "middle", s: 12.5, c: "tx tb" });
  s += llamada(1, 112, 30, 86, 36) + llamada(2, 18, 150, 40, 126) + llamada(3, 252, 54, 240, 86) + llamada(4, 312, 164, 272, 160) + llamada(5, 18, 186, 44, 204) + llamada(6, 122, 248, 160, 204) + llamada(7, 312, 280, 262, 280);
  return svg(W, 300, "Cómo se forma un nucleótido", "Esquema: la base nitrogenada (adenina) se une al carbono 1' de la pentosa (ribosa) por un enlace N-glucosídico y se libera agua: es el nucleósido (adenosina). El ion fosfato se une al carbono 5' por un enlace éster, se libera otra molécula de agua y queda el nucleótido (adenosín 5' monofosfato).", s);
});

lam({ id: "bases", c: 5, titulo: "Las 5 bases nitrogenadas", diapos: "Diapositiva 11", tipo: "Esquema", sustituye: ["img/d011.jpg"],
  leyenda: ["Púricas: adenina y guanina, dos anillos; en ADN y ARN", "Pirimidínicas: un anillo", "Citosina: en ADN y ARN", "Timina: solo en ADN", "Uracilo: solo en ARN"] }, () => {
  let s = "";
  s += rect(8, 26, 128, 108, "s-u sin", 10, ' stroke-width="1.5"') + t(72, 18, "PÚRICAS", { a: "middle", s: 12.5, c: "tx tu tb" });
  s += purina(50, 74, "A") + purina(112, 74, "G") + t(38, 106, "Adenina", { a: "middle", s: 11.5 }) + t(104, 106, "Guanina", { a: "middle", s: 11.5 }) + t(72, 124, "ADN y ARN", { a: "middle", s: 11, c: "tx2" });
  s += rect(146, 26, 186, 108, "s-u sin", 10, ' stroke-width="1.5"') + t(239, 18, "PIRIMIDÍNICAS", { a: "middle", s: 12.5, c: "tx tu tb" });
  s += pirimidina(178, 74, "C") + pirimidina(239, 74, "T") + pirimidina(300, 74, "U");
  s += t(178, 106, "Citosina", { a: "middle", s: 11.5 }) + t(239, 106, "Timina", { a: "middle", s: 11.5 }) + t(300, 106, "Uracilo", { a: "middle", s: 11.5 });
  s += t(178, 124, "ADN y ARN", { a: "middle", s: 11, c: "tx2" }) + t(239, 124, "solo ADN", { a: "middle", s: 11, c: "tx tb" }) + t(300, 124, "solo ARN", { a: "middle", s: 11, c: "tx tb" });
  /* lo que se lleva cada ácido */
  s += t(12, 162, "ADN:", { s: 12.5, c: "tx tb" }) + secuencia(52, 147, "ATGC", { w: 20, h: 22, gap: 4 }) + t(152, 162, "ARN:", { s: 12.5, c: "tx tb" }) + secuencia(192, 147, "AUGC", { w: 20, h: 22, gap: 4 });
  s += llamada(1, 20, 46, 36, 62) + llamada(2, 160, 46, 168, 62) + llamada(3, 160, 140, 172, 128) + llamada(4, 262, 46, 248, 62) + llamada(5, 322, 46, 308, 62);
  return svg(W, 180, "Las 5 bases nitrogenadas", "Bases púricas, de dos anillos: adenina y guanina, en ADN y ARN. Bases pirimidínicas, de un anillo: citosina (ADN y ARN), timina (solo ADN) y uracilo (solo ARN). El ADN lleva A, T, G y C; el ARN, A, U, G y C.", s);
});

lam({ id: "fosfodiester", c: 6, titulo: "El enlace fosfodiéster", diapos: "Diapositiva 14", tipo: "Esquema", sustituye: ["img/d014.jpg"],
  leyenda: ["Extremo 5': fosfato libre", "Pentosa", "Base nitrogenada", "Enlace fosfodiéster: el fosfato une el carbono 3' de un nucleótido con el 5' del siguiente", "Extremo 3': OH libre de la pentosa"] }, () => {
  let s = "";
  const xs = 118, bases = ["A", "U", "C"];
  bases.forEach((b, i) => {
    const y = 58 + i * 92;
    s += fosfato(xs - 58, y - 30);
    const p = pentosa(xs, y, { carbonos: false }); s += p.s;
    /* fosfato → C5' (brazo exocíclico de la pentosa) → C4' */
    s += linea(xs - 47, y - 25, p.c5[0], p.c5[1], "s-k", 2.2) + t(p.c5[0] + 4, p.c5[1] - 4, "5'", { c: "tm", s: 10.5 });
    s += linea(p.c1[0], p.c1[1], xs + 48, y - 6, "s-k", 2.2) + (b === "A" ? purina(xs + 74, y - 6, b) : pirimidina(xs + 62, y - 6, b));
    s += t(p.c3[0] + 6, p.c3[1] + 13, "3'", { c: "tm", s: 10.5 });
    if (i < 2) s += camino(`M${p.c3[0]} ${p.c3[1]} C ${p.c3[0] - 10} ${p.c3[1] + 26}, ${xs - 58} ${y + 38}, ${xs - 58} ${y + 51}`, "s-u", 3) ;
    else s += linea(p.c3[0], p.c3[1], p.c3[0] - 12, p.c3[1] + 18, "s-k", 2.2) + t(p.c3[0] - 14, p.c3[1] + 32, "OH", { s: 12, c: "tx tb", a: "middle" });
  });
  s += extremo(xs - 58, 14, "5'") + extremo(xs - 58, 300, "3'");
  s += flecha(30, 30, 30, 286, "u", 1.6) + t(22, 160, "5' → 3'", { c: "tm tu", s: 12, a: "middle", rot: -90 });
  s += t(232, 120, "Enlace", { s: 12.5, c: "tx tu tb" }) + t(232, 136, "fosfodiéster", { s: 12.5, c: "tx tu tb" });
  s += llamada(1, 98, 14, 70, 22) + llamada(2, 166, 86, 130, 72) + llamada(3, 226, 34, 204, 48) + llamada(4, 218, 112, 72, 124) + llamada(5, 136, 296, 104, 286);
  return svg(W, 310, "El enlace fosfodiéster", "Fragmento de ácido nucleico con tres nucleótidos en vertical. Cada fosfato une el carbono 3' de una pentosa con el carbono 5' de la siguiente: es el enlace fosfodiéster. La cadena tiene un extremo 5' con el fosfato libre y un extremo 3' con el OH libre, y se lee de 5' a 3'.", s);
});

lam({ id: "desnaturalizacion", c: 7, titulo: "Desnaturalización y renaturalización", diapos: "Diapositiva 21", tipo: "Esquema", sustituye: ["img/d021.jpg"],
  leyenda: ["Doble hélice: dos cadenas unidas por puentes de H", "Se eleva la temperatura o el pH", "Desnaturalización: se rompen los puentes de H y las cadenas se separan", "Renaturalización: es reversible si se bajan la temperatura o el pH"] }, () => {
  let s = "";
  const h = helice(14, 140, 70, 26, 84, "ATGCATGCGTAC", {}); s += h.out;
  /* cadenas separadas */
  let d1 = "", d2 = "";
  for (let x = 196; x <= 330; x += 2) { const k = (x - 196) / 134; d1 += (d1 ? " L" : "M") + x + " " + r1(40 - 26 * k * k + 6 * Math.sin(x / 9)); d2 += (d2 ? " L" : "M") + x + " " + r1(100 + 26 * k * k + 6 * Math.sin(x / 9 + 2)); }
  s += camino(d1, "s-u redondo", 3.6) + camino(d2, "s-u tenue redondo", 3.2);
  [["A", 210, 40], ["G", 240, 36], ["C", 270, 28], ["T", 300, 18]].forEach(([b, x, y]) => { s += linea(x, y + 2, x, y + 14, "s-x-" + b, 5); });
  [["T", 214, 98], ["C", 244, 104], ["G", 274, 112], ["A", 304, 122]].forEach(([b, x, y]) => { s += linea(x, y - 2, x, y - 14, "s-x-" + b, 5); });
  s += flecha(150, 58, 192, 58, "c", 2.2) + t(171, 48, "+ T / pH", { a: "middle", s: 11.5, c: "tx" });
  s += flecha(192, 86, 150, 86, "u", 2.2) + t(171, 104, "− T / pH", { a: "middle", s: 11.5, c: "tx" });
  s += t(76, 136, "Doble hélice", { a: "middle", s: 12.5, c: "tx tb" }) + t(264, 160, "Cadenas separadas", { a: "middle", s: 12.5, c: "tx tb" });
  s += t(171, 176, "desnaturalización ⇄ renaturalización", { a: "middle", s: 12, c: "tx tu" });
  s += llamada(1, 30, 116, 46, 90) + llamada(2, 171, 22, 171, 42) + llamada(3, 322, 66, 290, 70) + llamada(4, 140, 120, 166, 92);
  return svg(W, 186, "Desnaturalización y renaturalización", "Al elevar la temperatura o el pH se rompen los puentes de hidrógeno entre las bases complementarias y las dos cadenas de la doble hélice se separan: desnaturalización. Si se bajan de nuevo, las cadenas vuelven a unirse: renaturalización. El proceso es reversible.", s);
});

/* par de bases con sus puentes de hidrógeno contados (A=T 2, G≡C 3) */
function par(x, y, b1, b2, w = 300) {
  const nH = (b1 === "A" || b1 === "T") ? 2 : 3, m = x + w / 2;
  let s = base(x + 46, y - 13, b1, { w: m - x - 58, h: 26 }) + base(m + 12, y - 13, b2, { w: m - x - 58, h: 26 });
  for (let i = 0; i < nH; i++) { const yy = y - (nH - 1) * 5 + i * 10; s += linea(m - 11, yy, m + 11, yy, "s-k", 1.6, ' stroke-dasharray="3 2.5"'); }
  return s;
}
lam({ id: "complementariedad", c: 10, titulo: "Bases complementarias y puentes de hidrógeno", diapos: "Diapositiva 17", tipo: "Esquema", sustituye: ["img/d017.jpg"],
  leyenda: ["Cadena 5' → 3': A C T G", "Cadena complementaria 3' → 5': T G A C", "A y T: 2 puentes de H", "C y G: 3 puentes de H", "Fosfatos en posiciones opuestas: cadenas antiparalelas"] }, () => {
  let s = "", x = 12, seq = "ACTG";
  s += linea(x + 26, 34, x + 26, 236, "s-u", 4.5) + linea(x + 274, 34, x + 274, 236, "s-u", 4.5);
  [...seq].forEach((b, i) => { const y = 58 + i * 52; s += par(x, y, b, COMP[b]); s += fosfato(x + 26, y - 26) + fosfato(x + 274, y + 26); });
  /* extremos fuera de los fosfatos de punta (el de arriba-izq. y el de abajo-der. los tapaban) */
  s += extremo(x + 26, 15, "5'") + extremo(x + 26, 266, "3'") + extremo(x + 274, 15, "3'") + extremo(x + 274, 266, "5'");
  s += flecha(x + 6, 50, x + 6, 226, "u", 1.6) + flecha(x + 294, 226, x + 294, 50, "u", 1.6);
  s += llamada(1, 66, 22, x + 30, 44) + llamada(2, 234, 22, x + 270, 44) + llamada(3, 150, 74, x + 150, 58) + llamada(4, 186, 188, x + 150, 214) + llamada(5, 60, 262, x + 26, 214);
  return svg(W, 270, "Bases complementarias y puentes de hidrógeno", "Dos cadenas antiparalelas: a la izquierda 5' A C T G 3', a la derecha la complementaria 3' T G A C 5'. A se une con T por 2 puentes de hidrógeno y C con G por 3. Los fosfatos de cada par quedan en posiciones opuestas.", s);
});

lam({ id: "doble-helice", c: 12, titulo: "La doble hélice", diapos: "Diapositivas 23 y 24", tipo: "Esquema", sustituye: ["img/d024.jpg"],
  leyenda: ["Eje central", "Esqueleto azúcar-fosfato, en el exterior", "Bases nitrogenadas, en el interior, unidas por puentes de H", "Surco mayor", "Surco menor", "Una vuelta (360°) = 10 nucleótidos", "Cadenas antiparalelas: 5'→3' y 3'→5'"] }, () => {
  /* hélice vertical: se dibuja como la horizontal girada */
  const cx = 150, y0 = 22, y1 = 318, A = 52, P = 148, fase = Math.PI * .72;
  const xa = (y) => cx + A * Math.sin(2 * Math.PI * (y - y0) / P), xb = (y) => cx + A * Math.sin(2 * Math.PI * (y - y0) / P + fase);
  const seq = "ATGCGTACCTAGGCATTCGA"; let s = linea(cx, y0 - 8, cx, y1 + 8, "s-k2", 1, ' stroke-dasharray="2 4"');
  [...seq].forEach((b, i) => { const y = y0 + P / 20 + i * P / 10; if (y > y1) return; const a = xa(y), bb = xb(y), m = (a + bb) / 2;
    s += linea(a, y, m, y, "s-x-" + b, 5) + linea(m, y, bb, y, "s-x-" + COMP[b], 5);
    if (Math.abs(bb - a) > 52) s += t(a + (bb > a ? 9 : -9), y - 4, b, { c: "tm tb", s: 10.5, a: "middle" }) + t(bb + (bb > a ? -9 : 9), y - 4, COMP[b], { c: "tm tb", s: 10.5, a: "middle" }); });
  /* eje vertical (y hacia abajo): delante cuando cos < 0 → dextrógira, las hebras de delante suben hacia la derecha */
  const fa = (y) => Math.cos(2 * Math.PI * (y - y0) / P) < 0, fb = (y) => Math.cos(2 * Math.PI * (y - y0) / P + fase) < 0;
  s += dibujaTramos(tramos((y) => [xb(y), y], y0, y1, fb), tramos((y) => [xa(y), y], y0, y1, fa), "s-u tenue redondo", 4, "s-u redondo", 4.5);
  s += extremo(xa(y0), y0 - 8, "5'") + extremo(xb(y0) , y0 - 8, "3'") + extremo(xa(y1), y1 + 18, "3'") + extremo(xb(y1), y1 + 18, "5'");
  /* una vuelta */
  s += linea(232, y0 + 8, 232, y0 + 8 + P, "s-k2", 1.2) + linea(227, y0 + 8, 237, y0 + 8, "s-k2", 1.2) + linea(227, y0 + 8 + P, 237, y0 + 8 + P, "s-k2", 1.2);
  s += t(242, y0 + 8 + P / 2 - 4, "1 vuelta", { s: 12, c: "tx" }) + t(242, y0 + 8 + P / 2 + 12, "10 nucleótidos", { s: 12, c: "tx2" });
  /* surcos */
  /* por la izquierda: hebra b en y≈80, a en 133, b en 228, a en 281 → huecos de 53 (menor), 95 (mayor), 53 (menor) */
  s += t(28, 184, "surco", { s: 11.5, c: "tx2" }) + t(28, 198, "mayor", { s: 11.5, c: "tx tb" }) + t(28, 244, "surco", { s: 11.5, c: "tx2" }) + t(28, 258, "menor", { s: 11.5, c: "tx tb" });
  s += llamada(1, 112, 334, cx - 1, y1 + 4) + llamada(2, 222, 260, xa(258) + 3, 258) + llamada(3, 252, 212, 168, 206) + llamada(4, 72, 160, 118, 180) + llamada(5, 72, 276, 112, 256) + llamada(6, 302, 56, 236, 70) + llamada(7, 300, 300, xb(y1) + 6, y1 + 12);
  return svg(W, 346, "La doble hélice del ADN", "Esquema de la doble hélice dextrógira alrededor de un eje central. El esqueleto azúcar-fosfato de las dos cadenas va por fuera y los pares de bases (A con T, G con C) por dentro. Entre las dos cadenas quedan el surco mayor y el surco menor. Una vuelta completa son 10 nucleótidos. Las cadenas son antiparalelas: una va de 5' a 3' y la otra de 3' a 5'.", s);
});

lam({ id: "empaquetamiento", c: 14, titulo: "Del ADN al cromosoma metafásico", diapos: "Diapositivas 27 a 33", tipo: "Esquema", sustituye: ["img/d027.jpg", "img/d033.jpg"],
  leyenda: ["ADN, doble hélice (estructura secundaria)", "Nucleosoma: octámero de histonas (8) con el ADN enrollado", "Fibra de cromatina: «collar de perlas»", "Solenoide: 6 nucleosomas por vuelta, con 6 histonas H1", "Cromatina extendida: los solenoides se pliegan en asas", "Cromatina condensada: las asas se empaquetan y enrollan", "Cromosoma metafásico (mitosis)"] }, () => {
  let s = "";
  const fila = (y, txt) => t(18, y, txt, { s: 11, c: "tx2" });
  /* 1 · ADN */
  let d = ""; for (let x = 60; x <= 300; x += 2) d += (d ? " L" : "M") + x + " " + r1(26 + 6 * Math.sin(x / 5)); s += camino(d, "s-u redondo", 2.4);
  d = ""; for (let x = 60; x <= 300; x += 2) d += (d ? " L" : "M") + x + " " + r1(26 + 6 * Math.sin(x / 5 + 2.2)); s += camino(d, "s-u tenue redondo", 2.2);
  /* 2 · nucleosoma: octámero (8 esferas en dos capas de 4) con el ADN dando casi dos vueltas */
  const nx = 110, ny = 82;
  [[-9, -8], [9, -8], [-9, 8], [9, 8]].forEach(([a, b]) => { s += circ(nx + a - 3, ny + b - 3, 9, "f-k3 s-k", ' stroke-width="1" fill-opacity=".55"'); });
  [[-9, -8], [9, -8], [-9, 8], [9, 8]].forEach(([a, b]) => { s += circ(nx + a + 3, ny + b + 3, 9, "f-x-G s-k", ' stroke-width="1"'); });
  s += camino(`M${nx - 70} ${ny + 14} C ${nx - 40} ${ny + 14}, ${nx - 30} ${ny - 26}, ${nx} ${ny - 24} S ${nx + 30} ${ny + 26}, ${nx} ${ny + 24} S ${nx - 28} ${ny - 18}, ${nx + 4} ${ny - 26} S ${nx + 40} ${ny + 10}, ${nx + 70} ${ny + 10}`, "s-u redondo", 2.6);
  s += t(nx + 80, ny - 4, "8 histonas", { s: 12, c: "tx" }) + t(nx + 80, ny + 12, "(octámero)", { s: 11.5, c: "tx2" });
  /* 3 · fibra de cromatina: collar de perlas */
  const yf = 140; s += camino(`M40 ${yf} C 120 ${yf - 14}, 200 ${yf + 14}, 300 ${yf}`, "s-u", 1.8);
  for (let i = 0; i < 9; i++) { const x = 52 + i * 30; s += circ(x, yf + 4 * Math.sin(i * 1.3), 7.5, "f-x-G s-k", ' stroke-width="1"'); }
  s += fila(yf + 22, "«collar de perlas»");
  /* 4 · solenoide: muelle de nucleosomas (6 por vuelta) */
  const ys = 196;
  for (let i = 0; i < 24; i++) { const a = i * Math.PI * 2 / 6, x = 60 + i * 9.5, y = ys + 14 * Math.sin(a); s += circ(x, y, 6.5, (Math.cos(a) > 0 ? "f-x-G" : "f-k3") + " s-k", ' stroke-width="1"'); }
  s += t(300, ys + 4, "H1", { s: 12, c: "tx tb", a: "end" });
  /* 5 · cromatina extendida en asas */
  const ya = 258; d = `M40 ${ya}`;
  for (let i = 0; i < 6; i++) { const x = 60 + i * 34; d += ` C ${x - 10} ${ya - 32}, ${x + 26} ${ya - 32}, ${x + 16} ${ya} `; }
  s += camino(d, "s-u redondo", 2.2) + linea(40, ya, 260, ya, "s-k2", 1.2, ' stroke-dasharray="2 3"');
  /* 6 · condensada (muelle compacto) y 7 · cromosoma */
  const yc = 318; d = "";
  for (let i = 0; i <= 120; i++) { const a = i / 120 * Math.PI * 2 * 9, x = 44 + i * 1.4 + 6 * Math.cos(a), y = yc + 12 * Math.sin(a); d += (i ? " L" : "M") + r1(x) + " " + r1(y); }
  s += camino(d, "s-u redondo", 2) ;
  /* cromosoma metafásico: dos cromátidas unidas por el centrómero */
  const cx = 280, cy = 300;
  const crom = (x) => camino(`M${x} ${cy - 54} q -10 0 -10 12 l 3 30 q 4 10 0 20 l -3 30 q 0 12 10 12 q 10 0 10 -12 l -3 -30 q -4 -10 0 -20 l 3 -30 q 0 -12 -10 -12 z`, "f-x-G s-k", 1.4);
  s += crom(cx - 10) + crom(cx + 10);
  s += flecha(210, ya + 30, 246, ya + 30, "k2", 1.4) ;
  s += llamada(1, 318, 26, 302, 26) + llamada(2, 26, 82, 40, 96) + llamada(3, 318, 140, 300, 140) + llamada(4, 26, 196, 52, 196) + llamada(5, 26, 240, 44, 256) + llamada(6, 26, 318, 42, 318) + llamada(7, 318, 252, 296, 258);
  return svg(W, 362, "Del ADN al cromosoma metafásico", "Esquema de los niveles de empaquetamiento, de arriba abajo: la doble hélice de ADN; el nucleosoma, un octámero de 8 histonas con el ADN enrollado; la fibra de cromatina o «collar de perlas»; el solenoide, con 6 nucleosomas y 6 histonas H1 por vuelta; la cromatina extendida en asas; la cromatina condensada y el cromosoma metafásico, con dos cromátidas unidas por el centrómero.", s);
});

lam({ id: "cromatina", c: 16, titulo: "Eucromatina y heterocromatina en el núcleo", diapos: "Diapositiva 34", tipo: "Representación de una micrografía electrónica", sustituye: ["img/d034.jpg"],
  leyenda: ["Envoltura nuclear", "Eucromatina: poco compactada, rica en genes, en transcripción activa; se replica al inicio de la fase S", "Heterocromatina: compacta y condensada, sin transcripción; se replica al final de la fase S", "Nucléolo"] }, () => {
  let s = "";
  const cx = 160, cy = 120;
  s += elipse(cx, cy, 128, 98, "f-h s-u", ' stroke-width="3"') + elipse(cx, cy, 122, 92, "sin s-u", ' stroke-width="1" stroke-dasharray="3 3"');
  /* eucromatina: hilos sueltos y finos */
  let semilla = 7; const az = () => (semilla = (semilla * 9301 + 49297) % 233280) / 233280;
  for (let i = 0; i < 46; i++) { const a = az() * Math.PI * 2, r = az() * 70, x = cx + r * Math.cos(a) * 1.3, y = cy + r * Math.sin(a); s += camino(`M${r1(x)} ${r1(y)} q ${r1(az() * 14 - 7)} ${r1(az() * 14 - 7)} ${r1(az() * 18 - 9)} ${r1(az() * 18 - 9)}`, "s-k3", 1.1); }
  /* heterocromatina: manchas densas pegadas a la envoltura */
  for (let i = 0; i < 16; i++) { const a = i / 16 * Math.PI * 2 + .2, x = cx + 112 * Math.cos(a), y = cy + 82 * Math.sin(a); s += elipse(x, y, 12 + (i % 3) * 3, 7, "f-k2", ' transform="rotate(' + r1(a * 180 / Math.PI + 90) + " " + r1(x) + " " + r1(y) + ')"'); }
  /* nucléolo con heterocromatina alrededor */
  s += circ(cx + 26, cy + 6, 20, "f-k2") + circ(cx + 26, cy + 6, 12, "f-k3");
  s += llamada(1, 30, 24, 72, 46) + llamada(2, 96, 120, 128, 120) + llamada(3, 292, 32, 258, 64) + llamada(4, 236, 128, 206, 124);
  s += t(160, 236, "Esquema basado en una micrografía de la profe", { a: "middle", s: 11, c: "tx2 ti" });
  return svg(W, 244, "Eucromatina y heterocromatina en el núcleo", "Representación de un núcleo visto al microscopio electrónico: dentro de la envoltura nuclear, la eucromatina aparece clara y poco compactada; la heterocromatina, en manchas oscuras y condensadas junto a la envoltura y alrededor del nucléolo.", s);
});

lam({ id: "procariota", c: 18, titulo: "ADN de procariotas: cromosoma y plásmidos", diapos: "Diapositiva 38", tipo: "Esquema", sustituye: ["img/d038.jpg"],
  leyenda: ["Cromosoma bacteriano: un solo ADN bicatenario y circular, libre en el citoplasma", "Sin histonas: no forma cromatina", "Plásmidos: pequeños ADN circulares con pocos genes no esenciales (resistencia a antibióticos o toxicidad)", "Membrana y pared de la bacteria"] }, () => {
  let s = rect(16, 36, 300, 132, "f-h s-k", 66, ' stroke-width="3"') + rect(24, 44, 284, 116, "sin s-k2", 58, ' stroke-width="1.2"');
  /* cromosoma circular enmarañado: una sola curva cerrada */
  let d = ""; for (let i = 0; i <= 200; i++) { const a = i / 200 * Math.PI * 2, r = 34 + 9 * Math.sin(a * 7) + 6 * Math.cos(a * 11); d += (i ? " L" : "M") + r1(206 + r * 1.35 * Math.cos(a)) + " " + r1(102 + r * Math.sin(a)); }
  s += camino(d + " Z", "s-u redondo", 2.6);
  /* plásmidos: anillos pequeños de doble trazo */
  [[74, 84], [104, 124], [70, 132]].forEach(([x, y]) => { s += circ(x, y, 13, "sin s-u", ' stroke-width="2.2"') + circ(x, y, 9, "sin s-u", ' stroke-width="1.2"'); });
  s += t(206, 192, "Cromosoma bacteriano", { a: "middle", s: 12, c: "tx tb" }) + t(86, 192, "Plásmidos", { a: "middle", s: 12, c: "tx tb" });
  s += llamada(1, 318, 24, 262, 74) + llamada(2, 300, 186, 246, 132) + llamada(3, 24, 196, 66, 142) + llamada(4, 34, 22, 50, 44);
  return svg(W, 206, "ADN de procariotas", "Bacteria en esquema: su ADN es un único cromosoma circular y bicatenario, libre en el citoplasma y sin histonas, por lo que no forma cromatina. Además lleva plásmidos, pequeñas moléculas de ADN circular con pocos genes no esenciales.", s);
});

lam({ id: "arn-estructuras", c: 20, titulo: "Las tres estructuras del ARN", diapos: "Diapositivas 40 a 43", tipo: "Esquema", sustituye: ["img/d043.jpg"],
  leyenda: ["Estructura primaria: cadena simple leída de 5' a 3'", "Estructura secundaria: la cadena se pliega y aparea bases (ARNt)", "Pareja G-U: las bases no siempre son complementarias", "Extremos 5' y 3' libres", "Estructura terciaria: plegamiento de la secundaria"] }, () => {
  let s = "";
  /* primaria */
  s += t(16, 20, "Primaria", { s: 12.5, c: "tx tu tb" }) + extremo(16, 48, "5'", "start") + secuencia(36, 33, "AUGGCUACG", { w: 22, h: 22, gap: 2 }) + extremo(256, 48, "3'", "start");
  /* secundaria: horquilla con pares A-U, G-C y un G-U */
  s += t(16, 92, "Secundaria", { s: 12.5, c: "tx tu tb" });
  const pares2 = [["G", "C"], ["A", "U"], ["G", "U"], ["C", "G"]];
  pares2.forEach(([a, b], i) => { const x = 40 + i * 30; s += casilla(x, 104, a, { w: 22, h: 22 }) + casilla(x, 146, b, { w: 22, h: 22 }) + linea(x + 11, 127, x + 11, 145, "s-k", 1.5, ' stroke-dasharray="3 2"'); });
  s += camino("M152 115 C 200 110, 204 160, 152 157", "s-c", 3, ' stroke-dasharray="5 3"') + extremo(26, 120, "5'", "end") + extremo(26, 162, "3'", "end");
  s += t(110, 190, "G-U", { a: "middle", s: 11.5, c: "tx tb" });
  /* terciaria: masa plegada */
  s += t(236, 92, "Terciaria", { s: 12.5, c: "tx tu tb" });
  let d = ""; for (let i = 0; i <= 160; i++) { const a = i / 160 * Math.PI * 6, r = 10 + i * .22; d += (i ? " L" : "M") + r1(276 + r * Math.cos(a) + 6 * Math.sin(i / 7)) + " " + r1(146 + r * .8 * Math.sin(a)); }
  s += camino(d, "s-c redondo", 2.2, ' stroke-dasharray="5 3"');
  s += llamada(1, 300, 74, 262, 50) + llamada(2, 222, 136, 190, 136) + llamada(3, 76, 192, 98, 186) + llamada(4, 12, 137, 20, 126) + llamada(5, 320, 92, 300, 126);
  return svg(W, 204, "Las tres estructuras del ARN", "Primaria: una cadena simple de nucleótidos, de 5' a 3'. Secundaria: la cadena se pliega y aparea bases en algunas zonas (A-U, G-C y también G-U), con los extremos 5' y 3' libres. Terciaria: un plegamiento de la estructura secundaria.", s);
});

lam({ id: "arnt", c: 22, titulo: "El ARN transferente", diapos: "Diapositivas 45 y 46", tipo: "Esquema", sustituye: ["img/d046.jpg"],
  leyenda: ["Aminoácido unido al extremo 3'", "Brazo aceptor: sitio de unión del aminoácido (CCA-3')", "Estructura secundaria en hoja de trébol", "Brazo anticodón con el anticodón (3' C U C 5')", "Codón del ARNm que reconoce (5' G A G 3')"] }, () => {
  let s = "";
  const cx = 150;
  /* tallo aceptor: dos hebras con pares, extremo 3' con CCA más largo */
  for (let i = 0; i < 5; i++) { const y = 70 + i * 12; s += linea(cx - 9, y, cx + 9, y, "s-k2", 1.4); }
  s += linea(cx - 9, 40, cx - 9, 130, "s-c", 3.4) + linea(cx + 9, 64, cx + 9, 130, "s-c", 3.4);   /* 5' a la derecha, CCA-3' a la izquierda: así el anticodón queda 3'…5' de izquierda a derecha */
  s += t(cx - 18, 36, "CCA-3'", { s: 11.5, c: "tm tb", a: "end" }) + extremo(cx + 9, 58, "5'") + extremo(cx - 24, 15, "3'", "end");
  /* aminoácido */
  s += linea(cx - 9, 14, cx - 9, 6, "s-k", 1.4) + circ(cx + 28, 14, 12, "f-x-G s-k") + t(cx + 28, 18, "AA", { a: "middle", s: 10.5, c: "tx tb" }) + linea(cx + 16, 14, cx - 5, 10, "s-k", 1.4);
  /* brazos D (junto al 5', a la derecha) y T (bucles) */
  s += camino(`M${cx - 9} 130 C ${cx - 40} 128, ${cx - 52} 124, ${cx - 70} 124`, "s-c", 3.4) + circ(cx - 88, 126, 18, "sin s-c", ' stroke-width="3.4"') + t(cx - 88, 162, "brazo T", { a: "middle", s: 11, c: "tx2" });
  s += camino(`M${cx + 9} 130 C ${cx + 40} 128, ${cx + 52} 124, ${cx + 70} 124`, "s-c", 3.4) + circ(cx + 88, 126, 18, "sin s-c", ' stroke-width="3.4"') + t(cx + 88, 162, "brazo D", { a: "middle", s: 11, c: "tx2" });
  /* brazo anticodón */
  for (let i = 0; i < 4; i++) { const y = 146 + i * 11; s += linea(cx - 9, y, cx + 9, y, "s-k2", 1.4); }
  s += linea(cx - 9, 136, cx - 9, 186, "s-c", 3.4) + linea(cx + 9, 136, cx + 9, 186, "s-c", 3.4);
  s += camino(`M${cx - 9} 186 C ${cx - 40} 192, ${cx - 30} 222, ${cx} 222 C ${cx + 30} 222, ${cx + 40} 192, ${cx + 9} 186`, "s-c", 3.4);
  /* anticodón (3'→5' leído de izquierda a derecha frente al codón 5'→3') */
  s += extremo(cx - 34, 240, "3'", "end") + secuencia(cx - 25, 226, "CUC", { w: 16, h: 20 }) + extremo(cx + 34, 240, "5'", "start");
  for (let i = 0; i < 3; i++) s += linea(cx - 17 + i * 17, 248, cx - 17 + i * 17, 256, "s-k", 1.5, ' stroke-dasharray="2 2"');
  /* ARNm */
  s += linea(40, 268, 260, 268, "s-c", 3.4, ' stroke-dasharray="5 3"') + extremo(30, 272, "5'", "end") + extremo(270, 272, "3'", "start");
  s += secuencia(cx - 25, 257, "GAG", { w: 16, h: 20 }) + t(cx, 300, "codón", { a: "middle", s: 11.5, c: "tx" }) + t(60, 300, "ARNm", { a: "middle", s: 11.5, c: "tx tb" });
  s += llamada(1, 304, 28, cx + 40, 16) + llamada(2, 24, 60, cx - 14, 60) + llamada(3, 300, 196, cx + 100, 140) + llamada(4, 64, 220, cx - 28, 236) + llamada(5, 236, 300, cx + 24, 276);
  return svg(W, 310, "El ARN transferente", "Esquema del ARNt en hoja de trébol: arriba el brazo aceptor, con el extremo 3' terminado en CCA, donde se une el aminoácido; a los lados los brazos D y T; abajo el brazo anticodón. Su anticodón, 3' C U C 5', reconoce en el ARNm el codón 5' G A G 3', que indica el aminoácido que hay que añadir.", s);
});

lam({ id: "ribosoma-subunidades", c: 23, titulo: "El ribosoma y sus subunidades", diapos: "Diapositivas 47 y 48", tipo: "Esquema", sustituye: ["img/d048.jpg"],
  leyenda: ["Ribosoma: ARNr + proteínas; orgánulo de la síntesis de proteínas", "Subunidad 60: 3 moléculas de ARNr y 49 proteínas", "Subunidad 40: 1 molécula de ARNr y 33 proteínas"] }, () => {
  let s = "";
  s += camino("M30 118 q0 -64 44 -70 q40 -8 70 8 q30 18 18 62 z", "f-x-G s-k", 1.5, ' fill-opacity=".5"') + camino("M38 126 q4 36 50 38 q40 4 66 -10 q14 -12 4 -28 z", "f-x-G s-k", 1.5, ' fill-opacity=".85"');
  s += t(96, 194, "Ribosoma", { a: "middle", s: 13, c: "tx tb" });
  /* despiece */
  s += camino("M206 84 q0 -46 34 -52 q30 -6 52 6 q24 14 14 46 z", "f-x-G s-k", 1.5, ' fill-opacity=".5"') + t(254, 106, "Subunidad 60", { a: "middle", s: 12.5, c: "tx tb" }) + t(254, 122, "3 ARNr · 49 proteínas", { a: "middle", s: 11.5, c: "tx2" });
  s += camino("M210 152 q4 30 44 32 q34 3 54 -8 q12 -10 3 -24 z", "f-x-G s-k", 1.5, ' fill-opacity=".85"') + t(258, 202, "Subunidad 40", { a: "middle", s: 12.5, c: "tx tb" }) + t(258, 218, "1 ARNr · 33 proteínas", { a: "middle", s: 11.5, c: "tx2" });
  s += linea(164, 80, 204, 62, "s-k2", 1, ' stroke-dasharray="3 3"') + linea(158, 146, 208, 164, "s-k2", 1, ' stroke-dasharray="3 3"');
  s += llamada(1, 22, 190, 46, 160) + llamada(2, 318, 30, 296, 46) + llamada(3, 320, 150, 306, 162);
  return svg(W, 228, "El ribosoma y sus subunidades", "El ribosoma, formado por ARNr y proteínas, tiene dos subunidades: la subunidad 60, con 3 moléculas de ARNr y 49 proteínas, y la subunidad 40, con 1 molécula de ARNr y 33 proteínas.", s);
});

/* burbuja de replicación completa: hebra de arriba 5'→3' de izquierda a derecha, la de abajo al revés.
   En la horquilla izquierda (avanza a la izquierda) la hebra nueva de arriba es continua y la de abajo retardada;
   en la derecha, al revés. Las hebras nuevas crecen siempre 5'→3' (la punta de la flecha es el extremo 3'). */
function burbuja(o) {
  const { x0 = 8, x1 = 332, a = 64, b = 276, yA = 96, yB = 124, alto = 38, mx = (64 + 276) / 2 } = o;
  const top = yA - alto, bot = yB + alto, ia = a + 30, ib = b - 30;
  let s = "";
  s += camino(`M${x0} ${yA} L${a} ${yA} C${a + 18} ${yA}, ${a + 14} ${top}, ${ia} ${top} L${ib} ${top} C${b - 14} ${top}, ${b - 18} ${yA}, ${b} ${yA} L${x1} ${yA}`, "s-u redondo", 4.5);
  s += camino(`M${x0} ${yB} L${a} ${yB} C${a + 18} ${yB}, ${a + 14} ${bot}, ${ia} ${bot} L${ib} ${bot} C${b - 14} ${bot}, ${b - 18} ${yB}, ${b} ${yB} L${x1} ${yB}`, "s-u redondo", 4.5);
  for (let x = x0 + 6; x < a; x += 9) s += linea(x, yA + 3, x, yB - 3, "s-k3", 1.4);
  for (let x = b + 4; x < x1; x += 9) s += linea(x, yA + 3, x, yB - 3, "s-k3", 1.4);
  s += extremo(x0 - 2, yA - 8, "5'", "start") + extremo(x0 - 2, yB + 18, "3'", "start") + extremo(x1 + 2, yA - 8, "3'", "end") + extremo(x1 + 2, yB + 18, "5'", "end");
  s += linea(mx, top - 16, mx, bot + 16, "s-k2", 1.2, ' stroke-dasharray="3 3"');
  return { s, top, bot, ia, ib, mx, yA, yB, a, b };
}
lam({ id: "horquilla", c: 27, titulo: "Replicación bidireccional y semidiscontinua", diapos: "Diapositivas 55 a 57", tipo: "Esquema", sustituye: ["img/d057.jpg"],
  leyenda: ["Origen de replicación", "Horquillas de replicación: avanzan hacia los dos lados", "Hebra continua (líder o conductora): un solo tramo hacia la horquilla", "Hebra retardada: se sintetiza a trozos", "Fragmentos de Okazaki", "Cebadores (primers) de ARN", "Hebras molde: las originales"] }, () => {
  const B = burbuja({ alto: 40, yA: 104, yB: 132 }); let s = B.s;
  const yt = B.top + 13, yb = B.bot - 13, m = B.mx;
  /* arriba-izquierda: continua hacia la izquierda; arriba-derecha: retardada (fragmentos hacia la izquierda) */
  s += primer(m - 12, m, yt) + sintesis(m - 12, B.ia - 10, yt);
  s += primer(B.ib - 4, B.ib + 8, yt) + sintesis(B.ib - 4, B.ib - 40, yt) + primer(B.ib - 52, B.ib - 40, yt) + sintesis(B.ib - 52, m + 6, yt);
  /* abajo: derecha continua hacia la derecha; izquierda retardada (fragmentos hacia la derecha) */
  s += primer(m, m + 12, yb) + sintesis(m + 12, B.ib + 10, yb);
  s += primer(B.ia - 8, B.ia + 4, yb) + sintesis(B.ia + 4, B.ia + 40, yb) + primer(B.ia + 40, B.ia + 52, yb) + sintesis(B.ia + 52, m - 6, yb);
  s += t(m - 50, B.yA + 6, "continua", { a: "middle", s: 11.5, c: "tx tb" }) + t(m + 50, B.yA + 6, "retardada", { a: "middle", s: 11.5, c: "tx" });
  s += t(m - 50, B.yB - 2, "retardada", { a: "middle", s: 11.5, c: "tx" }) + t(m + 50, B.yB - 2, "continua", { a: "middle", s: 11.5, c: "tx tb" });
  s += flecha(B.a + 6, 30, B.a - 30, 30, "k2", 1.6) + flecha(B.b - 6, 30, B.b + 30, 30, "k2", 1.6) + t(m, 34, "Origen", { a: "middle", s: 11.5, c: "tx tu" });
  s += llamada(1, m - 30, B.bot + 26, m - 2, B.bot + 12) + llamada(2, 318, 60, B.b - 6, B.yA + 4) + llamada(3, 70, 30, B.ia + 18, yt) + llamada(4, m + 60, 30, m + 50, B.yA - 6) +
    llamada(5, 300, 168, B.ib - 22, yt + 2) + llamada(6, 40, 190, B.ia - 2, yb) + llamada(7, 22, 60, 24, B.yA - 2);
  return svg(W, 206, "Burbuja de replicación: hebra continua y hebra retardada", "Burbuja de replicación abierta desde el origen, con una horquilla a cada lado que avanza hacia fuera. Las hebras nuevas se sintetizan siempre de 5' a 3': la que va hacia la horquilla es continua; la otra es retardada y se hace a trozos, los fragmentos de Okazaki, cada uno con su cebador de ARN.", s);
});

/* horquilla derecha ampliada (diapositivas 63 a 66): arriba la hebra molde 5'→3' (su copia es la retardada),
   abajo la 3'→5' (su copia es la continua). La horquilla avanza hacia la derecha. etapa: 2 primasa · 3 pol III · 4 pol I y ligasa */
function horquilla(etapa) {
  const yT = 46, yB = 154, yA = 88, yZ = 112, fx = 262;
  let s = camino(`M8 ${yT} L196 ${yT} C228 ${yT}, 236 ${yA}, ${fx} ${yA} L332 ${yA}`, "s-u redondo", 4.5) + camino(`M8 ${yB} L196 ${yB} C228 ${yB}, 236 ${yZ}, ${fx} ${yZ} L332 ${yZ}`, "s-u redondo", 4.5);
  for (let x = fx + 10; x < 332; x += 9) s += linea(x, yA + 3, x, yZ - 3, "s-k3", 1.4);
  s += extremo(4, yT - 8, "5'", "start") + extremo(4, yB + 18, "3'", "start") + extremo(336, yA - 8, "3'", "end") + extremo(336, yZ + 18, "5'", "end");
  s += helicasa(fx, 100, 15) + flecha(fx + 22, 132, fx + 56, 132, "k2", 1.6);
  [[206, 54], [222, 66], [208, 146], [224, 134]].forEach(([x, y]) => { s += ssb(x, y); });
  const yt = yT + 13, yb = yB - 13;
  /* cebadores: en la retardada uno por fragmento (en su extremo 5', a la derecha); en la continua uno solo, al principio */
  const prim = [[176, 188], [100, 112], [22, 34]];
  if (etapa === 2) { prim.forEach(([a, b]) => { s += primer(a, b, yt); }); s += primer(8, 20, yb) + primasa(200, yt + 2); }
  if (etapa >= 3) {
    /* continua: un tramo de ADN desde el cebador hasta la horquilla */
    s += (etapa === 4 ? linea(8, yb, 20, yb, "s-a", 3.5) : primer(8, 20, yb)) + sintesis(20, 232, yb) + pol3(240, yb);
    /* retardada: fragmentos de Okazaki hacia la izquierda */
    if (etapa === 3) { s += primer(176, 188, yt) + sintesis(176, 120, yt) + pol3(112, yt) + primer(100, 112, yt) + sintesis(100, 36, yt) + primer(22, 34, yt) + sintesis(22, 8, yt); }
    if (etapa === 4) {
      s += primer(176, 188, yt) + sintesis(176, 116, yt);                          /* el fragmento nuevo llega al cebador anterior */
      s += linea(100, yt, 112, yt, "s-a", 3.5) + pol1(106, yt - 18) + linea(106, yt - 9, 106, yt - 3, "s-k", 1.2);   /* pol I: quita el cebador y pone ADN */
      s += sintesis(100, 36, yt) + linea(22, yt, 36, yt, "s-a", 3.5) + sintesis(22, 8, yt) + ligasa(36, yt - 16);   /* ligasa: une los fragmentos */
    }
  }
  return { s, yt, yb, fx, yA, yZ };
}
lam({ id: "replicacion-iniciacion", c: 29, titulo: "Iniciación: helicasas, SSBP, girasa y topoisomerasa", diapos: "Diapositiva 63", tipo: "Esquema", sustituye: ["img/d063.jpg"],
  leyenda: ["Origen de replicación", "Helicasa: rompe los puentes de H y separa las dos cadenas", "SSBP: se unen a las cadenas desenrolladas para que no vuelvan a unirse", "Girasa y topoisomerasa: relajan la tensión del desenrollamiento", "Horquillas de replicación"] }, () => {
  const B = burbuja({ alto: 40, yA: 92, yB: 120 }); let s = B.s;
  s += helicasa(B.a + 4, 106, 14) + helicasa(B.b - 4, 106, 14);
  for (let i = 0; i < 5; i++) { s += ssb(B.ia + 6 + i * 36, B.top + 8) + ssb(B.ia + 24 + i * 36, B.bot - 8); }
  s += topo(30, 106) + topo(310, 106, -1);
  s += t(170, 186, "Burbuja de replicación", { a: "middle", s: 12, c: "tx tb" });
  s += llamada(1, 194, 30, B.mx + 1, B.top - 12) + llamada(2, 120, 30, B.a + 10, 96) + llamada(3, 252, 196, B.ia + 98, B.bot - 8) + llamada(4, 312, 30, 312, 88) + llamada(5, 40, 186, B.a + 2, 128);
  return svg(W, 206, "Iniciación de la replicación", "Burbuja de replicación: en cada horquilla una helicasa separa las dos cadenas; las proteínas SSBP se unen a las cadenas sencillas para mantenerlas separadas; por delante de las horquillas, la girasa y la topoisomerasa relajan la tensión que provoca el desenrollamiento.", s);
});
lam({ id: "replicacion-primasa", c: 30, titulo: "Elongación 1: la primasa pone los cebadores", diapos: "Diapositiva 64", tipo: "Esquema · horquilla ampliada", sustituye: ["img/d064.jpg"],
  leyenda: ["Primasa (ARN polimerasa): sintetiza cebadores de ARN de unos 10 nucleótidos, en dirección 5'→3'", "Hebra conductora: un único cebador, en el origen", "Hebra retardada: un cebador para cada fragmento de Okazaki", "Helicasa abriendo la horquilla", "SSBP"] }, () => {
  const H = horquilla(2); let s = H.s;
  s += t(100, 112, "conductora", { a: "middle", s: 11.5, c: "tx" }) + t(100, 88, "retardada", { a: "middle", s: 11.5, c: "tx" });
  s += llamada(1, 200, 22, 200, H.yt - 8) + llamada(2, 40, 176, 14, H.yb + 2) + llamada(3, 136, 22, 106, H.yt - 3) + llamada(4, 300, 140, H.fx + 12, 108) + llamada(5, 170, 176, 206, 146);
  return svg(W, 190, "La primasa pone los cebadores", "Horquilla de replicación ampliada. La primasa, una ARN polimerasa, sintetiza cebadores cortos de ARN: uno solo en la hebra conductora, al principio, y uno para cada fragmento de Okazaki en la hebra retardada.", s);
});
lam({ id: "replicacion-pol3", c: 31, titulo: "Elongación 2: la ADN polimerasa III", diapos: "Diapositiva 65", tipo: "Esquema · horquilla ampliada", sustituye: ["img/d065.jpg"],
  leyenda: ["ADN polimerasa III: añade nucleótidos al extremo 3'-OH, siempre 5'→3'", "Hebra conductora: elongación continua hacia la horquilla", "Hebra retardada: fragmentos de Okazaki hasta alcanzar el cebador siguiente", "Cebadores de ARN", "Hebra molde: la nueva es complementaria"] }, () => {
  const H = horquilla(3); let s = H.s;
  s += t(120, 112, "conductora", { a: "middle", s: 11.5, c: "tx" }) + t(60, 88, "retardada", { a: "middle", s: 11.5, c: "tx" });
  s += llamada(1, 150, 22, 118, H.yt - 4) + llamada(2, 300, 176, 244, H.yb + 6) + llamada(3, 20, 104, 62, H.yt + 2) + llamada(4, 200, 22, 182, H.yt - 4) + llamada(5, 60, 176, 40, H.yb + 13);
  return svg(W, 190, "La ADN polimerasa III alarga las hebras", "Horquilla ampliada. La ADN polimerasa III llega tras los cebadores y alarga las hebras nuevas en dirección 5' a 3': la conductora de forma continua hacia la horquilla y la retardada en fragmentos de Okazaki que avanzan hasta el cebador siguiente.", s);
});
lam({ id: "replicacion-pol1-ligasa", c: 32, titulo: "Elongación 3: ADN polimerasa I y ligasa", diapos: "Diapositiva 66", tipo: "Esquema · horquilla ampliada", sustituye: ["img/d066.jpg"],
  leyenda: ["ADN polimerasa I: retira el cebador (exonucleasa) y lo sustituye por ADN (polimerasa)", "Ligasa: une los fragmentos de ADN de la hebra que se acaba de copiar", "Fragmento de Okazaki que llega al cebador del anterior", "Hebra conductora, ya continua de ADN"] }, () => {
  const H = horquilla(4); let s = H.s;
  s += llamada(1, 150, 22, 120, H.yt - 18) + llamada(2, 60, 22, 44, H.yt - 18) + llamada(3, 210, 96, 150, H.yt + 2) + llamada(4, 120, 176, 100, H.yb + 2);
  return svg(W, 190, "ADN polimerasa I y ligasa", "Horquilla ampliada. La ADN polimerasa I retira cada cebador de ARN y lo sustituye por ADN; después la ligasa une los fragmentos de Okazaki de la hebra retardada en una cadena continua.", s);
});
lam({ id: "replicacion-enzimas", c: 33, titulo: "Las enzimas de la replicación, juntas", diapos: "Diapositiva 68", tipo: "Esquema · resumen", sustituye: ["img/d068.jpg"],
  leyenda: ["Helicasa: desenrolla y separa las cadenas en ambos sentidos", "Topoisomerasa y girasa: relajan el superenrollamiento", "SSB: mantienen separadas las cadenas", "Primasa: cebadores de ARN", "ADN polimerasa III: síntesis 5'→3'", "ADN polimerasa I: cambia el ARN de los cebadores por ADN", "Ligasa: une los fragmentos de Okazaki", "Hebras continuas (van como la helicasa) y retardadas (al revés)"] }, () => {
  const B = burbuja({ alto: 52, yA: 104, yB: 132, a: 60, b: 280 }); let s = B.s;
  const yt = B.top + 13, yb = B.bot - 13, m = B.mx;
  s += helicasa(B.a + 2, 118, 13) + helicasa(B.b - 2, 118, 13) + topo(26, 118) + topo(314, 118, -1);
  s += ssb(B.ia - 4, B.top + 10) + ssb(B.ib + 4, B.bot - 10) + ssb(B.ib + 4, B.top + 10) + ssb(B.ia - 4, B.bot - 10);
  /* derecha: arriba retardada, abajo continua */
  s += primer(m, m + 10, yb) + sintesis(m + 10, B.ib - 10, yb) + pol3(B.ib - 4, yb);
  s += primer(B.ib - 22, B.ib - 12, yt) + primasa(B.ib - 2, yt - 12) + linea(m + 4, yt, m + 40, yt, "s-a", 3.5) + pol1(m + 48, yt + 14) + primer(m + 42, m + 52, yt) + sintesis(m + 62, m + 50, yt) + primer(m + 62, m + 72, yt);
  /* izquierda: arriba continua, abajo retardada */
  s += primer(m - 10, m, yt) + sintesis(m - 10, B.ia + 10, yt) + pol3(B.ia + 4, yt);
  s += primer(B.ia + 12, B.ia + 22, yb) + sintesis(B.ia + 22, m - 46, yb) + ligasa(m - 42, yb + 14) + sintesis(m - 40, m - 4, yb);
  s += llamada(1, 112, 30, B.a + 6, 108) + llamada(2, 22, 186, 22, 132) + llamada(3, 300, 52, B.ib + 6, B.top + 8) + llamada(4, 240, 30, B.ib - 2, yt - 20) + llamada(5, 300, 204, B.ib, yb + 8) +
    llamada(6, 196, 30, m + 48, yt + 4) + llamada(7, 130, 204, m - 42, yb + 22) + llamada(8, 60, 30, B.ia + 26, yt);
  s += t(m, B.bot + 46, "Origen", { a: "middle", s: 11.5, c: "tx tu" });
  return svg(W, 244, "Las enzimas de la replicación", "Burbuja de replicación completa con todas sus enzimas: helicasas en las horquillas, topoisomerasa y girasa por delante, SSB en las cadenas sencillas, primasa con sus cebadores, ADN polimerasa III alargando las hebras, ADN polimerasa I cambiando los cebadores por ADN y ligasa uniendo los fragmentos de Okazaki.", s);
});

lam({ id: "telomeros", c: 34, titulo: "El acortamiento de los telómeros", diapos: "Diapositivas 76 y 77", tipo: "Esquema", sustituye: ["img/d077.jpg"],
  leyenda: ["Telómeros: los extremos de cada cromosoma", "Con cada división celular, menor longitud de los telómeros", "Final del telómero: secuencia que se repite (TTAGGG)", "Último cebador: al retirarlo, ese fragmento no se puede copiar y se pierde"] }, () => {
  let s = "";
  /* tres generaciones: cromosoma con telómeros (extremos marcados) cada vez más cortos */
  const crom = (x, tel) => { const y0 = 30, y1 = 124; return rect(x - 9, y0, 18, y1 - y0, "f-k3 s-k", 8, ' stroke-width="1.2"') + rect(x - 9, y0, 18, tel, "f-c s-k", 6, ' stroke-width="1"') + rect(x - 9, y1 - tel, 18, tel, "f-c s-k", 6, ' stroke-width="1"') + linea(x - 9, 77, x + 9, 77, "s-k", 1.2); };
  s += crom(48, 20) + crom(128, 13) + crom(208, 6);
  s += flecha(66, 77, 106, 77, "k2", 1.6) + flecha(146, 77, 186, 77, "k2", 1.6) + t(86, 68, "división", { a: "middle", s: 11, c: "tx2" }) + t(166, 68, "división", { a: "middle", s: 11, c: "tx2" });
  s += flecha(262, 30, 262, 124, "u", 2) + t(272, 70, "↓ longitud", { s: 11.5, c: "tx" }) + t(272, 86, "de los", { s: 11.5, c: "tx" }) + t(272, 102, "telómeros", { s: 11.5, c: "tx" });
  /* final del telómero: hebra de arriba más larga; abajo el último cebador */
  const y = 170;
  s += extremo(14, y + 4, "5'", "start") + secuencia(30, y - 11, "TTAGGGTTAGGGTTAGGG", { w: 14.5, h: 18, gap: .5, s: 10.5 }) + extremo(318, y + 4, "3'", "start");
  s += extremo(14, y + 32, "3'", "start") + secuencia(30, y + 17, "AATCCCAATCCC", { w: 14.5, h: 18, gap: .5, s: 10.5 });
  s += rect(30 + 12 * 15, y + 17, 6 * 15, 18, "sin s-c", 3, ' stroke-width="1.6" stroke-dasharray="4 3"') + t(30 + 15 * 15, y + 30, "cebador", { a: "middle", s: 11, c: "tx" }) + extremo(30 + 18 * 15 + 6, y + 32, "5'", "start");
  s += t(30 + 15 * 15, y + 56, "se pierde", { a: "middle", s: 11.5, c: "tx tb" });
  s += llamada(1, 22, 24, 40, 36) + llamada(2, 318, 140, 266, 120) + llamada(3, 120, 142, 100, y - 12) + llamada(4, 120, 222, 220, y + 36);
  return svg(W, 236, "El acortamiento de los telómeros", "Arriba, el mismo cromosoma tras divisiones sucesivas: sus telómeros, los extremos, son cada vez más cortos. Abajo, el final de un telómero: la hebra de arriba repite TTAGGG; en la de abajo, el último cebador ocupa el extremo y, al retirarlo, ese fragmento no se puede copiar y se pierde.", s);
});

lam({ id: "transcripcion", c: 35, titulo: "La transcripción: del ADN al ARN", diapos: "Diapositiva 78", tipo: "Esquema", sustituye: ["img/d078.jpg"],
  leyenda: ["Cadena molde del ADN, leída 3'→5'", "Cadena codificante", "Transcripción: se sintetiza ARN usando el molde", "ARN 5'→3', complementario al molde, con U en lugar de T", "Codones: tripletes de bases del ARN"] }, () => {
  let s = "", x = 56;
  s += t(10, 18, "Núcleo", { s: 11.5, c: "tx2 ti" }) + linea(8, 112, 332, 112, "s-k2", 1, ' stroke-dasharray="4 4"') + t(10, 130, "Citoplasma", { s: 11.5, c: "tx2 ti" });
  s += t(x + 108, 18, "ADN", { a: "middle", s: 12.5, c: "tx tb" });
  s += extremo(x - 8, 42, "3'", "end") + secuencia(x, 28, "ATGAGTCCAAGT") + extremo(x + 224, 42, "5'", "start");
  s += extremo(x - 8, 68, "5'", "end") + secuencia(x, 54, "TACTCAGGTTCA") + extremo(x + 224, 68, "3'", "start");
  for (let i = 0; i < 12; i++) s += linea(x + 8.5 + i * 18, 51, x + 8.5 + i * 18, 54, "s-k2", 1);
  s += flecha(30, 80, 30, 150, "u", 2) + t(40, 98, "Transcripción", { s: 11.5, c: "tx tu" });
  s += t(x + 108, 146, "ARN", { a: "middle", s: 12.5, c: "tx tb" }) + extremo(x - 8, 172, "5'", "end") + secuencia(x, 158, "UACUCAGGUUCA") + extremo(x + 224, 172, "3'", "start");
  for (let k = 0; k < 4; k++) { const a = x + k * 54, b = a + 52; s += camino(`M${a + 1} 186 v6 H${b - 1} v-6`, "s-u", 1.4); }
  s += t(x + 108, 208, "codones", { a: "middle", s: 11.5, c: "tx" });
  s += t(10, 232, "Procariotas: ARN maduro directamente.", { s: 11.5, c: "tx" }) + t(10, 248, "Eucariotas: el ARN tiene que madurar.", { s: 11.5, c: "tx" });
  s += llamada(1, 318, 22, x + 222, 36) + llamada(2, 318, 76, x + 222, 64) + llamada(3, 140, 98, 32, 104) + llamada(4, 318, 152, x + 222, 166) + llamada(5, 300, 204, x + 214, 192);
  return svg(W, 256, "La transcripción: del ADN al ARN", "En el núcleo, la cadena molde del ADN (3' ATGAGTCCAAGT 5') se copia en ARN: 5' UACUCAGGUUCA 3', complementario al molde e igual a la cadena codificante con U en lugar de T. El ARN se lee en codones de tres bases. En procariotas el ARN sale maduro; en eucariotas tiene que madurar.", s);
});

lam({ id: "promotor", c: 37, titulo: "Iniciación: la ARN polimerasa y el promotor", diapos: "Diapositivas 79 y 80", tipo: "Esquema", sustituye: ["img/d079.jpg", "img/d080.jpg"],
  leyenda: ["Promotor: secuencia al inicio del gen que reconoce la ARN polimerasa", "Gen: región que se transcribe", "La ARN polimerasa se une al promotor", "Las dos hebras de ADN se separan", "Empieza la síntesis de ARN, 5'→3', sobre la cadena molde"] }, () => {
  let s = "";
  const duplex = (y, abre) => {
    let o = "";
    if (!abre) o += linea(24, y, 316, y, "s-u", 3.5) + linea(24, y + 16, 316, y + 16, "s-u", 3.5);
    else o += camino(`M24 ${y} L120 ${y} C140 ${y}, 140 ${y - 14}, 160 ${y - 14} L220 ${y - 14} C240 ${y - 14}, 240 ${y}, 260 ${y} L316 ${y}`, "s-u", 3.5) + camino(`M24 ${y + 16} L120 ${y + 16} C140 ${y + 16}, 140 ${y + 30}, 160 ${y + 30} L220 ${y + 30} C240 ${y + 30}, 240 ${y + 16}, 260 ${y + 16} L316 ${y + 16}`, "s-u", 3.5);
    o += extremo(20, y + 4, "5'", "end") + extremo(20, y + 20, "3'", "end") + extremo(320, y + 4, "3'", "start") + extremo(320, y + 20, "5'", "start");
    return o;
  };
  /* 1 · el gen con su promotor */
  s += duplex(44, false) + rect(40, 38, 70, 28, "f-x-G", 3, ' fill-opacity=".45"') + t(75, 84, "Promotor", { a: "middle", s: 11.5, c: "tx tb" });
  s += camino("M118 30 v-6 H322 v6", "s-k2", 1.2) + t(220, 18, "Gen (región transcrita)", { a: "middle", s: 11.5, c: "tx" });
  /* 2 · la polimerasa sobre el promotor */
  s += flecha(170, 92, 170, 108, "k2", 1.4);
  s += arnPol(84, 138, 52, 24) + duplex(130, false) + rect(40, 124, 70, 28, "f-x-G", 3, ' fill-opacity=".45"') + t(84, 178, "ARN pol.", { a: "middle", s: 11.5, c: "tx tb" });
  /* 3 · se abren las hebras y empieza el ARN */
  s += flecha(170, 176, 170, 192, "k2", 1.4);
  s += arnPol(190, 234, 62, 32) + duplex(226, true) + camino("M168 248 C 150 262, 138 272, 122 282", "s-c", 3.5, ' stroke-dasharray="5 3"') + t(116, 296, "ARN 5'", { a: "middle", s: 11.5, c: "tx tb" });
  s += t(190, 286, "cadena molde", { a: "middle", s: 11, c: "tx2" });
  s += llamada(1, 24, 98, 52, 64) + llamada(2, 300, 12, 290, 24) + llamada(3, 160, 150, 120, 140) + llamada(4, 312, 196, 236, 214) + llamada(5, 60, 268, 140, 268);
  return svg(W, 306, "Iniciación de la transcripción", "Tres pasos de arriba abajo: el gen empieza por su promotor; la ARN polimerasa reconoce el promotor y se une a él; después las dos hebras de ADN se separan y empieza la síntesis de ARN, en dirección 5' a 3', sobre la cadena molde.", s);
});

lam({ id: "molde-codificante", c: 38, titulo: "Elongación: cadena molde y cadena codificante", diapos: "Diapositivas 81 y 82", tipo: "Esquema", sustituye: ["img/d081.jpg"],
  leyenda: ["Cadena codificante (5'→3'): misma secuencia que el ARN, con T", "Cadena molde (3'→5'): la que se copia", "ARN polimerasa: añade ribonucleótidos 5'→3'", "Transcrito de ARN: misma información que la codificante, con U en lugar de T"] }, () => {
  let s = arnPol(175, 48, 70, 34);
  /* burbuja de transcripción */
  s += camino("M24 40 L100 40 C120 40, 120 26, 140 26 L210 26 C230 26, 230 40, 250 40 L316 40", "s-u", 3.5) + camino("M24 56 L100 56 C120 56, 120 70, 140 70 L210 70 C230 70, 230 56, 250 56 L316 56", "s-u", 3.5);
  s += extremo(20, 44, "5'", "end") + extremo(20, 60, "3'", "end") + extremo(320, 44, "3'", "start") + extremo(320, 60, "5'", "start");
  s += flecha(206, 96, 240, 96, "k2", 1.4) + camino("M150 64 C 130 80, 118 96, 100 104", "s-c", 3.5, ' stroke-dasharray="5 3"') + extremo(92, 116, "5'", "middle");
  /* secuencias alineadas */
  const x = 100, w = 17;
  s += t(8, 150, "codificante", { s: 11.5, c: "tx" }) + extremo(x - 6, 150, "5'", "end") + secuencia(x, 136, "ATGATCTCGTAA") + extremo(x + 218, 150, "3'", "start");
  s += t(8, 182, "ARN", { s: 11.5, c: "tx tb" }) + extremo(x - 6, 182, "5'", "end") + secuencia(x, 168, "AUGAUCUCGUAA") + extremo(x + 218, 182, "3'", "start");
  s += t(8, 214, "molde", { s: 11.5, c: "tx" }) + extremo(x - 6, 214, "3'", "end") + secuencia(x, 200, "TACTAGAGCATT") + extremo(x + 218, 214, "5'", "start");
  for (const i of [1, 4]) s += rect(x + i * 18 - 3, 133, 23, 60, "sin s-k", 5, ' stroke-width="1.4" stroke-dasharray="3 2"');
  s += t(x + 1 * 18 + 8, 244, "T → U", { a: "middle", s: 11.5, c: "tx tb" });
  s += llamada(1, 290, 12, 268, 38) + llamada(2, 290, 84, 268, 58) + llamada(3, 220, 120, 210, 72) + llamada(4, 60, 100, 96, 100);
  return svg(W, 254, "Elongación: cadena molde y cadena codificante", "La ARN polimerasa avanza por el gen abriendo las hebras y copia la cadena molde (3' TACTAGAGCATT 5'). El ARN que sale, 5' AUGAUCUCGUAA 3', tiene la misma secuencia que la cadena codificante (5' ATGATCTCGTAA 3') pero con uracilo donde ella tiene timina.", s);
});

lam({ id: "procariotas-acopladas", c: 39, titulo: "Terminación y transcripción con traducción a la vez en procariotas", diapos: "Diapositiva 83", tipo: "Esquema", sustituye: ["img/d083.jpg"],
  leyenda: ["ADN libre en el citoplasma: no hay núcleo", "ARN polimerasa transcribiendo cada gen", "ARNm, que crece mientras se transcribe", "Ribosomas que ya lo traducen: polirribosoma", "Terminador: se separan el ARN, el ADN y la ARN polimerasa"] }, () => {
  let s = "";
  let d = ""; for (let x = 10; x <= 330; x += 2) d += (d ? " L" : "M") + x + " " + r1(40 + 6 * Math.sin(x / 26)); s += camino(d, "s-u redondo", 4);
  const gen = (x, largo, n) => { let o = circ(x, 40 + 6 * Math.sin(x / 26), 9, "f-h s-k", ' stroke-width="1.5"');
    let dd = `M${x - 2} ${46 + 6 * Math.sin(x / 26)}`; const pts = []; for (let i = 1; i <= largo; i++) { const px = x - i * 3.2, py = 48 + i * 2.6 + 5 * Math.sin(i / 4); dd += ` L${r1(px)} ${r1(py)}`; pts.push([px, py]); }
    o += camino(dd, "s-c", 3, ' stroke-dasharray="5 3"');
    for (let k = 0; k < n; k++) { const [px, py] = pts[Math.min(pts.length - 1, 8 + k * 9)]; o += elipse(px - 6, py, 8, 6, "f-k3 s-k", ' stroke-width="1" fill-opacity=".7"') + elipse(px + 5, py + 1, 5, 4.5, "f-x-G s-k", ' stroke-width="1"'); }
    return o; };
  s += gen(96, 30, 3) + gen(196, 38, 4) + gen(268, 18, 2);
  s += rect(300, 28, 6, 22, "f-k2", 1) + t(303, 68, "terminador", { a: "middle", s: 11, c: "tx" });
  s += t(60, 176, "Ribosomas", { a: "middle", s: 11.5, c: "tx" }) + t(196, 176, "ARNm", { a: "middle", s: 11.5, c: "tx" });
  s += llamada(1, 24, 22, 30, 38) + llamada(2, 150, 18, 192, 34) + llamada(3, 232, 150, 151.2, 82.6) + llamada(4, 112, 172, 75, 144) + llamada(5, 318, 96, 304, 54);
  return svg(W, 190, "Transcripción y traducción acopladas en procariotas", "En procariotas el ADN está en el citoplasma: mientras la ARN polimerasa transcribe cada gen, los ribosomas se unen al ARNm que va saliendo y lo traducen a la vez (polirribosoma). Al llegar al terminador se separan el ARN, el ADN y la ARN polimerasa.", s);
});

lam({ id: "cap-polia", c: 41, titulo: "Cap 5' y cola poli-A", diapos: "Diapositiva 85", tipo: "Esquema", sustituye: ["img/d085.jpg"],
  leyenda: ["Cap 5': caperuza de metilguanosina, un nucleótido de guanina modificado en el extremo 5'", "El cap evita que el ARN se degrade y ayuda al ribosoma a unirse al ARNm y empezar a leerlo", "Cola poli-A: entre 100 y 200 adeninas en el extremo 3'", "La cola permite al ARN maduro salir al citoplasma"] }, () => {
  let s = "";
  s += linea(58, 70, 236, 70, "s-c", 3.5, ' stroke-dasharray="5 3"') + extremo(20, 76, "5'", "start") + extremo(316, 76, "3'", "start");
  s += casilla(34, 58, "G", { w: 20, h: 24 }) + camino("M30 56 q14 -16 28 0", "s-u", 3) + t(44, 106, "cap 5'", { a: "middle", s: 12, c: "tx tb" }) + t(44, 122, "metilguanosina", { a: "middle", s: 11, c: "tx2" });
  s += secuencia(238, 58, "AAAA", { w: 17, h: 24 }) + t(310, 76, "…", { s: 13, c: "tx" }) + t(270, 106, "cola poli-A", { a: "middle", s: 12, c: "tx tb" }) + t(270, 122, "100–200 A", { a: "middle", s: 11, c: "tx2" });
  /* ribosoma (subunidad menor) que se acerca al cap; envoltura nuclear con un poro */
  s += elipse(84, 30, 18, 11, "f-x-G s-k", ' stroke-width="1.2"') + flecha(78, 42, 64, 54, "k2", 1.3) + t(108, 26, "ribosoma", { s: 11, c: "tx2" });
  s += linea(200, 150, 290, 150, "s-k2", 4) + linea(310, 150, 332, 150, "s-k2", 4) + t(250, 170, "envoltura nuclear", { a: "middle", s: 11, c: "tx2" }) + flechaCurva(300, 92, 300, 120, 300, 146, "u", 1.6);
  s += llamada(1, 20, 32, 36, 56) + llamada(2, 182, 30, 102, 34) + llamada(3, 210, 36, 238, 60) + llamada(4, 318, 124, 303, 128);
  return svg(W, 180, "Cap 5' y cola poli-A del ARN", "ARN en maduración: en el extremo 5' se añade el cap, una caperuza de metilguanosina que evita que el ARN se degrade y ayuda al ribosoma a unirse; en el extremo 3' se añade una cola de 100 a 200 adeninas, que permite al ARN maduro salir del núcleo al citoplasma.", s);
});

/* exones numerados (caja con número) e intrones (línea discontinua) */
const exon = (x, y, n, w = 30, h = 20) => rect(x, y, w, h, "f-x-C s-k", 3, ' stroke-width="1.2"') + circ(x + w / 2, y + h / 2, 7, "f-h") + t(x + w / 2, y + h / 2 + 4, String(n), { a: "middle", s: 11, c: "tm tb" });
lam({ id: "splicing", c: 42, titulo: "Splicing: se quitan los intrones", diapos: "Diapositivas 86 y 87", tipo: "Esquema", sustituye: ["img/d087.jpg"],
  leyenda: ["Exones: se quedan", "Intrones: se eliminan", "PreARNm, ya con cap 5' y cola poli-A", "Spliceosoma: sus proteínas se unen a los extremos del intrón", "El intrón forma un bucle; se corta en su base y se empalman los exones", "ARNm maduro: solo exones"] }, () => {
  let s = "";
  const fila = (y, conIntrones, cap) => { let o = "", x = 64; for (let n = 1; n <= 5; n++) { o += exon(x, y, n); x += 30; if (n < 5 && conIntrones) { o += linea(x, y + 10, x + 16, y + 10, "s-c", 2.4, ' stroke-dasharray="3 2"'); x += 16; } }
    if (cap) o += casilla(40, y - 1, "G", { w: 18, h: 22 }) + secuencia(x + 4, y - 1, "AAAA", { w: 13, h: 22, gap: 1, s: 10.5 }); return o; };
  s += t(10, 32, "Gen", { s: 12, c: "tx tb" }) + linea(64, 20, 278, 20, "s-u", 3) + fila(22, true, false).replace(/f-x-C/g, "f-x-C");
  s += flecha(170, 50, 170, 66, "k2", 1.4) + t(178, 62, "transcripción", { s: 11, c: "tx2" });
  s += t(64, 74, "PreARNm", { s: 12, c: "tx tb" }) + fila(80, true, true);
  /* detalle: un intrón en bucle con el spliceosoma */
  const y = 150; s += exon(96, y, 2) + exon(186, y, 3) + camino(`M126 ${y + 10} C 140 ${y + 10}, 140 ${y - 34}, 156 ${y - 34} C 172 ${y - 34}, 172 ${y + 10}, 186 ${y + 10}`, "s-c", 2.4, ' stroke-dasharray="3 2"');
  s += elipse(156, y + 12, 22, 9, "f-k3 s-k", ' stroke-width="1.2" fill-opacity=".6"') + t(240, y + 14, "spliceosoma", { s: 11, c: "tx2" });
  s += flecha(170, 182, 170, 198, "k2", 1.4) + t(178, 194, "corte y empalme", { s: 11, c: "tx2" });
  s += t(10, 221, "ARNm", { s: 12, c: "tx tb" }) + t(10, 238, "maduro", { s: 12, c: "tx tb" });
  { let x = 82; s += casilla(58, 211, "G", { w: 18, h: 22 }); for (let n = 1; n <= 5; n++) { s += exon(x, 212, n); x += 30; } s += secuencia(x + 4, 211, "AAAA", { w: 13, h: 22, gap: 1, s: 10.5 }); }
  s += llamada(1, 300, 16, 274, 28) + llamada(2, 140, 62, 102, 33) + llamada(3, 22, 62, 42, 82) + llamada(4, 120, 186, 140, 168) + llamada(5, 210, 128, 166, 122) + llamada(6, 22, 196, 60, 214);
  return svg(W, 246, "Splicing: corte de intrones y empalme de exones", "El gen tiene exones e intrones. Se transcribe a preARNm, que ya lleva cap 5' y cola poli-A. El spliceosoma se une a los extremos de cada intrón, el intrón forma un bucle, se corta en su base y los exones se empalman: queda el ARNm maduro, solo con exones.", s);
});

lam({ id: "splicing-alternativo", c: 43, titulo: "Splicing alternativo: un gen, varias proteínas", diapos: "Diapositiva 88", tipo: "Esquema", sustituye: ["img/d088.jpg"],
  leyenda: ["Un mismo preARNm, con sus 5 exones", "Splicing alternativo: además de los intrones, se pueden quitar algunos exones", "ARNm distintos", "Proteínas distintas a partir del mismo gen"] }, () => {
  let s = "";
  { let x = 50; for (let n = 1; n <= 5; n++) { s += exon(x, 20, n, 28, 20); x += 28; if (n < 5) { s += linea(x, 30, x + 16, 30, "s-c", 2.4, ' stroke-dasharray="3 2"'); x += 16; } } }
  const variantes = [[1, 3, 5], [2, 3, 4], [1, 2, 5]];
  variantes.forEach((v, i) => {
    const cx = 58 + i * 112, w = 22, x0 = cx - (v.length * w) / 2;
    s += flecha(170, 46, cx, 92, "k2", 1.3);
    v.forEach((n, k) => { s += exon(x0 + k * w, 98, n, w, 20); });
    s += flecha(cx, 124, cx, 146, "k2", 1.3);
    /* proteína: cadena plegada distinta en cada caso */
    let d = ""; for (let k = 0; k <= 60; k++) { const a = k / 60 * Math.PI * (3 + i), r = 9 + 7 * Math.sin(k / (5 + i)); d += (k ? " L" : "M") + r1(cx + r * Math.cos(a)) + " " + r1(172 + r * Math.sin(a) * (0.8 + i * .1)); }
    s += camino(d, "s-k redondo", 2.4) + t(cx, 210, "Proteína " + (i + 1), { a: "middle", s: 11.5, c: "tx tb" });
  });
  s += t(190, 74, "splicing alternativo", { s: 11, c: "tx2" });
  s += llamada(1, 22, 30, 48, 30) + llamada(2, 318, 64, 286, 72) + llamada(3, 318, 110, 300, 108) + llamada(4, 318, 172, 284, 172);
  return svg(W, 220, "Splicing alternativo", "Del mismo preARNm con 5 exones salen ARNm distintos según qué exones se conserven: 1-3-5, 2-3-4 y 1-2-5. Cada ARNm se traduce en una proteína distinta, así que un mismo gen puede dar varias proteínas.", s);
});

/* aminoácido como pastilla con su abreviatura; STOP con relleno de contra y la palabra */
const aaPastilla = (x, y, aa, w = 40, marca = false) => aa === "STOP"
  ? rect(x - w / 2, y - 10, w, 20, "f-c s-k", 10, ' stroke-width="' + (marca ? 2.6 : 1) + '"') + rect(x - w / 2 + 3, y - 7, w - 6, 14, "f-h", 7) + t(x, y + 4.5, "STOP", { a: "middle", s: 10.5, c: "tx tb" })
  : rect(x - w / 2, y - 10, w, 20, "f-h s-k", 10, ' stroke-width="' + (marca ? 2.6 : 1.2) + '"') + t(x, y + 4.5, aa, { a: "middle", s: 11.5, c: "tx tb" });
/* fila de ARNm en codones (separados) con sus aminoácidos debajo; marca: posiciones (0..) de la letra cambiada */
function filaCodones(x, y, cods, aas, o = {}) {
  let s = extremo(x - 6, y + 15, "5'", "end"), xx = x;
  cods.forEach((c, k) => {
    [...c].forEach((L, i) => { const pos = k * 3 + i; s += casilla(xx + i * 15, y, L, { w: 14, h: 20, s: 11 }); if ((o.marca || []).includes(pos)) s += rect(xx + i * 15 - 2.5, y - 2.5, 19, 25, "sin s-k", 4, ' stroke-width="2.4"'); });
    const cx = xx + (c.length * 15) / 2 - .5;
    if (c.length === 3) s += camino(`M${xx + 1} ${y + 24} v4 H${xx + 43} v-4`, "s-k2", 1.1);
    if (aas[k]) s += linea(cx, y + 28, cx, y + 34, "s-k2", 1.1) + aaPastilla(cx, y + 45, aas[k], 40, (o.aaMarca || []).includes(k));
    xx += c.length * 15 + 5;
  });
  return s + extremo(xx + 2, y + 15, "3'", "start");
}

lam({ id: "gen-proteina", c: 44, titulo: "Del gen a la proteína", diapos: "Diapositiva 90", tipo: "Esquema", sustituye: ["img/d090.jpg"],
  leyenda: ["Gen que codifica una proteína (ADN, en el núcleo)", "ARNm leído en codones", "Proteína: cadena de aminoácidos (los ARNt los llevan al ribosoma)", "Grupo amino (básico)", "Carbono α", "Grupo carboxilo (ácido)", "R: cadena variable y específica de cada aminoácido"] }, () => {
  let s = "", x = 60;
  s += extremo(x - 6, 30, "3'", "end") + secuencia(x, 16, "ATGAGTCCAAGT", { w: 16, h: 20, gap: 2, s: 11.5 }) + extremo(x + 218, 30, "5'", "start");
  s += extremo(x - 6, 54, "5'", "end") + secuencia(x, 40, "TACTCAGGTTCA", { w: 16, h: 20, gap: 2, s: 11.5 }) + extremo(x + 218, 54, "3'", "start");
  s += flecha(28, 30, 28, 92, "u", 2) + t(36, 80, "Transcripción", { s: 11, c: "tx tu" });
  s += extremo(x - 6, 112, "5'", "end") + secuencia(x, 98, "UACUCAGGUUCA", { w: 16, h: 20, gap: 2, s: 11.5 }) + extremo(x + 218, 112, "3'", "start");
  ["Tyr", "Ser", "Gly", "Ser"].forEach((a, k) => { const cx = x + k * 54 + 26; s += camino(`M${x + k * 54 + 1} 122 v4 H${x + k * 54 + 51} v-4`, "s-u", 1.3) + flecha(cx, 130, cx, 150, "k2", 1.2) + (k ? linea(cx - 54 + 18, 162, cx - 18, 162, "s-k", 2.4) : "") + circ(cx, 162, 17, "f-x-G s-k", ' stroke-width="1.2"') + circ(cx, 162, 12, "f-h") + t(cx, 166.5, a, { a: "middle", s: 11, c: "tx tb" }); });
  s += flecha(28, 116, 28, 160, "u", 2) + t(14, 196, "Traducción en el ribosoma", { s: 11, c: "tx tu" });
  /* aminoácido: H2N – Cα(H)(R) – COOH */
  const ax = 170, ay = 254;
  s += t(ax - 56, ay + 5, "H₂N", { a: "middle", s: 13, c: "tx tb" }) + linea(ax - 40, ay, ax - 10, ay, "s-k", 1.6) + t(ax, ay + 5, "C", { a: "middle", s: 14, c: "tx tb" }) + t(ax + 10, ay - 8, "α", { s: 11, c: "tx" });
  s += linea(ax, ay - 10, ax, ay - 26, "s-k", 1.6) + t(ax, ay - 30, "H", { a: "middle", s: 13, c: "tx tb" }) + linea(ax, ay + 9, ax, ay + 24, "s-k", 1.6) + circ(ax, ay + 36, 11, "f-x-G s-k") + t(ax, ay + 40.5, "R", { a: "middle", s: 12, c: "tx tb" });
  s += linea(ax + 10, ay, ax + 40, ay, "s-k", 1.6) + t(ax + 64, ay + 5, "COOH", { a: "middle", s: 13, c: "tx tb" });
  s += llamada(1, 318, 24, 278, 26) + llamada(2, 318, 106, 278, 108) + llamada(3, 318, 162, 244, 162) + llamada(4, 70, 230, ax - 56, ay - 8) + llamada(5, 130, 224, ax - 4, ay - 6) + llamada(6, 280, 230, ax + 64, ay - 8) + llamada(7, 220, 296, ax + 10, ay + 36);
  return svg(W, 306, "Del gen a la proteína", "El gen (ADN) se transcribe en un ARNm, 5' UAC UCA GGU UCA 3', que se lee en codones y se traduce en una cadena de aminoácidos: Tyr, Ser, Gly, Ser. Cada aminoácido tiene un grupo amino, un carbono alfa con un hidrógeno, un grupo carboxilo y una cadena R propia.", s);
});

/* el código genético: 1.ª base en filas, 2.ª en columnas, 3.ª dentro de cada casilla */
const CODIGO = { U: { U: ["Phe", "Phe", "Leu", "Leu"], C: ["Ser", "Ser", "Ser", "Ser"], A: ["Tyr", "Tyr", "STOP", "STOP"], G: ["Cys", "Cys", "STOP", "Trp"] },
  C: { U: ["Leu", "Leu", "Leu", "Leu"], C: ["Pro", "Pro", "Pro", "Pro"], A: ["His", "His", "Gln", "Gln"], G: ["Arg", "Arg", "Arg", "Arg"] },
  A: { U: ["Ile", "Ile", "Ile", "Met"], C: ["Thr", "Thr", "Thr", "Thr"], A: ["Asn", "Asn", "Lys", "Lys"], G: ["Ser", "Ser", "Arg", "Arg"] },
  G: { U: ["Val", "Val", "Val", "Val"], C: ["Ala", "Ala", "Ala", "Ala"], A: ["Asp", "Asp", "Glu", "Glu"], G: ["Gly", "Gly", "Gly", "Gly"] } };
const NB = ["U", "C", "A", "G"];
lam({ id: "codigo-genetico", c: 45, titulo: "El código genético: los 64 codones", diapos: "Diapositivas 92 y 93", tipo: "Tabla redibujada", sustituye: ["img/d093.jpg"],
  leyenda: ["Primera base del codón (filas)", "Segunda base (columnas)", "Tercera base: cada línea del bloque", "AUG: metionina (Met), codón de inicio", "UAA, UAG y UGA: codones de terminación (STOP)", "Codones sinónimos: varios codones, un mismo aminoácido"] }, () => {
  const x0 = 30, cw = 70, y0 = 46, rh = 18, gap = 5;
  let s = t(x0 + 2 * cw, 14, "segunda base", { a: "middle", s: 11, c: "tx2" });
  NB.forEach((b, j) => { s += rect(x0 + j * cw + 2, 22, cw - 4, 18, "f-h s-u", 4, ' stroke-width="1.2"') + t(x0 + j * cw + cw / 2, 35.5, b, { a: "middle", s: 13, c: "tm tb" }); });
  NB.forEach((b1, i) => {
    const yb = y0 + i * (4 * rh + gap);
    s += rect(4, yb, 22, 4 * rh - 2, "f-h s-u", 4, ' stroke-width="1.2"') + t(15, yb + 2 * rh + 4, b1, { a: "middle", s: 14, c: "tm tb" });
    NB.forEach((b2, j) => {
      s += rect(x0 + j * cw + 2, yb, cw - 4, 4 * rh - 2, "f-h", 4, ' fill-opacity=".7"');
      NB.forEach((b3, k) => {
        const aa = CODIGO[b1][b2][k], y = yb + k * rh + 13.5, x = x0 + j * cw + 6, cod = b1 + b2 + b3;
        if (aa === "STOP") s += rect(x - 3, y - 12, cw - 10, 16, "f-c", 3, ' fill-opacity=".28"');
        if (cod === "AUG") s += rect(x - 3, y - 12.5, cw - 10, 17, "sin s-u", 3, ' stroke-width="2.4"');
        s += t(x, y, cod, { s: 12, c: "tm" }) + t(x + cw - 12, y, aa === "STOP" ? "STOP" : aa, { a: "end", s: aa === "STOP" ? 10.5 : 12, c: aa === "STOP" || cod === "AUG" ? "tx tb" : "tx" });
      });
    });
  });
  s += t(170, 374, "4³ = 64 codones · 61 codifican aminoácidos · 3 son STOP", { a: "middle", s: 11.5, c: "tx" });
  s += llamada(1, 15, 22, 15, 46) + llamada(2, 326, 31, 309, 31) + llamada(3, 326, 66, 308, 64) + llamada(4, 326, 273.5, 66, 273.5) + llamada(5, 326, 100, 308, 94) + llamada(6, 326, 146, 308, 150);
  return svg(W, 384, "El código genético", "Tabla de los 64 codones del ARNm: la primera base marca la fila, la segunda la columna y la tercera la línea dentro de cada casilla, con el aminoácido que codifica. AUG codifica metionina y es el codón de inicio; UAA, UAG y UGA son codones de terminación. 61 codones codifican los 20 aminoácidos, así que casi todos tienen varios codones sinónimos.", s);
});

lam({ id: "codigo-caracteristicas", c: 46, titulo: "Las características del código genético", diapos: "Diapositiva 94", tipo: "Esquema", sustituye: ["img/d094.jpg"],
  leyenda: ["Universal: el mismo en todos los organismos", "No ambiguo: cada codón codifica un único aminoácido", "Degenerado: casi todos los aminoácidos tienen varios codones (sinónimos)", "Continuo y no solapado: los codones van uno tras otro, sin huecos ni letras compartidas"] }, () => {
  let s = "";
  const marco = (x, y, w, h, titulo) => rect(x, y, w, h, "f-h s-u", 8, ' stroke-width="1.2" fill-opacity=".6"') + t(x + 30, y + 20, titulo, { s: 12, c: "tx tb" });
  /* universal */
  s += marco(6, 6, 160, 120, "Universal") + secuencia(20, 34, "AUG", { w: 15, h: 20, s: 11 }) + flecha(70, 44, 88, 44, "k2", 1.2) + aaPastilla(112, 44, "Met", 38);
  s += rect(20, 80, 30, 14, "sin s-k", 7, ' stroke-width="1.4"') + t(35, 112, "bacteria", { a: "middle", s: 10.5, c: "tx2" });
  s += camino("M74 94 q 12 -24 26 0 q -13 6 -26 0 z", "sin s-k", 1.4) + t(87, 112, "planta", { a: "middle", s: 10.5, c: "tx2" });
  s += circ(136, 87, 9, "sin s-k", ' stroke-width="1.4"') + circ(136, 87, 3, "f-k") + t(136, 112, "humano", { a: "middle", s: 10.5, c: "tx2" });
  /* no ambiguo */
  s += marco(174, 6, 160, 120, "No ambiguo") + secuencia(190, 46, "GGU", { w: 15, h: 20, s: 11 }) + flecha(240, 56, 268, 56, "k2", 1.2) + aaPastilla(296, 56, "Gly", 38) + t(254, 104, "1 codón → 1 AA", { a: "middle", s: 11.5, c: "tx" });
  /* degenerado */
  s += marco(6, 134, 160, 148, "Degenerado");
  ["GGU", "GGC", "GGA", "GGG"].forEach((c, k) => { s += secuencia(18, 160 + k * 28, c, { w: 14, h: 20, s: 11 }) + flecha(64, 170 + k * 28, 110, 214, "k2", 1.1); });
  s += aaPastilla(132, 214, "Gly", 38) + t(86, 278, "4 codones → 1 AA", { a: "middle", s: 11, c: "tx" });
  /* continuo y no solapado */
  s += marco(174, 134, 160, 148, "Continuo y no solapado");
  s += secuencia(184, 172, "AUGAAG", { w: 14, h: 20, gap: 1, s: 11 }) + secuencia(184, 214, "UUUGGC", { w: 14, h: 20, gap: 1, s: 11 });
  [[184, 196], [229, 196], [184, 238], [229, 238]].forEach(([x, y]) => { s += camino(`M${x + 1} ${y} v4 H${x + 43} v-4`, "s-u", 1.4); });
  s += t(254, 270, "sin huecos, sin compartir", { a: "middle", s: 10.5, c: "tx" });
  s += llamada(1, 22, 20) + llamada(2, 190, 20) + llamada(3, 22, 148) + llamada(4, 190, 148);
  return svg(W, 288, "Las características del código genético", "Cuatro viñetas: universal, el codón AUG es metionina en una bacteria, una planta o una persona; no ambiguo, un codón como GGU solo codifica glicina; degenerado, GGU, GGC, GGA y GGG codifican todos glicina; continuo y no solapado, los codones se leen seguidos de tres en tres, sin huecos y sin compartir bases.", s);
});

/* ribosoma con sus tres sitios E, P y A sobre el ARNm; los codones quedan bajo los sitios */
function riboSitios(cx, y, cods, o = {}) {
  /* sitios E, P y A centrados en cx − 52, cx y cx + 52; cods[k] queda centrado en cx + (k − 2)·52 (cods[2] bajo el sitio P) */
  let s = camino("M" + (cx - 100) + " " + (y - 8) + " q -4 -92 46 -104 q 54 -14 108 0 q 50 12 46 104 z", "f-k3 s-k", 1.5, ' fill-opacity=".28"');
  s += camino("M" + (cx - 96) + " " + (y + 22) + " q 2 40 52 42 q 44 6 92 -2 q 48 -8 48 -40 z", "f-k3 s-k", 1.5, ' fill-opacity=".45"');
  ["E", "P", "A"].forEach((L, i) => { const x = cx + (i - 1) * 52; s += rect(x - 24, y - 86, 48, 76, "f-h s-k2", 6, ' stroke-width="1" fill-opacity=".55"') + (o.esquina ? t(x - 17, y - 74, L, { a: "middle", s: 13, c: "tx tb" }) : t(x, y - 92, L, { a: "middle", s: 13, c: "tx tb" })); });
  s += linea(cx - 150, y + 10, cx + 150, y + 10, "s-c", 3, ' stroke-dasharray="5 3"') + extremo(cx - 150, y + 38, "5'", "start") + extremo(cx + 150, y + 38, "3'", "end");
  cods.forEach((c, k) => { if (c) s += secuencia(cx + (k - 2) * 52 - 23, y, c, { w: 15, h: 20, gap: .5, s: 11 }); });
  return s;
}
lam({ id: "ribosoma-sitios", c: 48, titulo: "El ribosoma: sitios E, P y A", diapos: "Diapositiva 96", tipo: "Esquema", sustituye: ["img/d096.jpg"],
  leyenda: ["Subunidad mayor: 3 sitios de unión al ARNt", "Sitio E (exit): sale el ARNt que ya cedió su cadena", "Sitio P (peptidil): el ARNt con la cadena proteica en crecimiento", "Sitio A (aminoacil): el ARNt con el siguiente aminoácido", "Subunidad menor: 1 sitio de unión al ARNm", "ARNm, leído de 5' a 3'"] }, () => {
  let s = riboSitios(170, 168, [null, "GCA", "AUG", "AAG", "UUU", null]);
  s += llamada(1, 30, 70, 72, 84) + llamada(2, 64, 18, 118, 104) + llamada(3, 144, 18, 170, 104) + llamada(4, 276, 18, 222, 104) + llamada(5, 300, 224, 268, 212) + llamada(6, 44, 232, 44, 182);
  return svg(W, 246, "El ribosoma y sus sitios", "Ribosoma sobre el ARNm. La subunidad mayor tiene tres sitios de unión al ARNt, de izquierda a derecha E (salida), P (peptidil) y A (aminoacil); la subunidad menor tiene el sitio de unión al ARNm, que se lee de 5' a 3'.", s);
});

lam({ id: "traduccion-elongacion", c: 50, titulo: "Elongación de la traducción", diapos: "Diapositivas 101 y 102", tipo: "Esquema", sustituye: ["img/d101.jpg"],
  leyenda: ["ARNt iniciador con Met en el sitio P (anticodón 3'-UAC-5' frente a AUG)", "Aminoacil-ARNt en el sitio A, con anticodón complementario al segundo codón", "Peptidil transferasa: forma el enlace peptídico entre Met y el segundo aminoácido", "El ribosoma avanza un codón, de 5' a 3'", "Codón de inicio AUG"] }, () => {
  const cx = 170, y = 196;
  let s = riboSitios(cx, y, [null, "GCA", "AUG", "AAG", "UUU", null], { esquina: true });
  s += arnt(cx, y - 10, "UAC", "Met") + arnt(cx + 52, y - 10, "UUC", "Lys");
  s += linea(cx + 12, y - 96, cx + 40, y - 96, "s-k", 2, ' stroke-dasharray="3 2"') + t(cx + 26, y - 122, "enlace peptídico", { a: "middle", s: 11.6, c: "tx tb" });
  s += flecha(cx + 70, 248, cx + 130, 248, "u", 2) + t(cx + 100, 238, "avanza", { a: "middle", s: 11, c: "tx tu" });
  s += llamada(1, 40, 64, cx - 12, y - 96) + llamada(2, 300, 166, cx + 76, y - 40) + llamada(3, 300, 120, cx + 34, y - 96) + llamada(4, 300, 264, cx + 124, 250) + llamada(5, 120, 262, cx - 2, y + 22);
  return svg(W, 276, "Elongación de la traducción", "El ARNt iniciador con metionina ocupa el sitio P, emparejado con el codón AUG. Entra en el sitio A el ARNt con lisina, cuyo anticodón UUC es complementario al codón AAG. La peptidil transferasa une Met y Lys con un enlace peptídico y el ribosoma avanza un codón hacia el extremo 3'.", s);
});

lam({ id: "traduccion-terminacion", c: 51, titulo: "Terminación de la traducción", diapos: "Diapositivas 103 y 104", tipo: "Esquema", sustituye: ["img/d104.jpg"],
  leyenda: ["Codón STOP (UAA) en el sitio A: no hay ARNt que lo reconozca", "Factor de liberación: se sitúa en el sitio A", "La peptidil transferasa corta la unión: la proteína se libera", "El complejo de traducción se disocia"] }, () => {
  const cx = 150, y = 196;
  let s = riboSitios(cx, y, [null, "UUU", "GGC", "UAA", "G", null], { esquina: true });
  s += arnt(cx, y - 10, "CCG", "Gly");
  /* factor de liberación: bloque sin anticodón */
  s += rect(cx + 30, y - 70, 44, 62, "f-k2 s-k", 6, ' stroke-width="1.2"') + rect(cx + 36, y - 62, 32, 18, "f-h", 3) + t(cx + 52, y - 49, "FL", { a: "middle", s: 11, c: "tx tb" });
  /* cadena que se suelta */
  ["Phe", "Lys", "Met"].forEach((a, k) => { const x = cx - 36 - k * 30, yy = y - 116 - k * 8; s += circ(x, yy, 15, "f-x-G s-k") + circ(x, yy, 11, "f-h") + t(x, yy + 4, a, { a: "middle", s: 11, c: "tx tb" }); });
  s += linea(cx - 12, y - 98, cx - 24, y - 112, "s-k", 1.6, ' stroke-dasharray="3 2"');
  /* subunidades separadas */
  s += flecha(292, 120, 292, 150, "k2", 1.4) + elipse(300, 60, 26, 18, "f-k3 s-k", ' stroke-width="1.2" fill-opacity=".3"') + elipse(300, 96, 22, 11, "f-k3 s-k", ' stroke-width="1.2" fill-opacity=".45"');
  s += llamada(1, 230, 250, cx + 52, y + 22) + llamada(2, 236, 120, cx + 72, y - 60) + llamada(3, 40, 40, cx - 96, y - 128) + llamada(4, 318, 22, 300, 44);
  return svg(W, 262, "Terminación de la traducción", "El ribosoma llega al codón STOP UAA. Ningún ARNt tiene anticodón para él: en el sitio A entra el factor de liberación, la peptidil transferasa corta la unión entre la cadena y el último ARNt, la proteína se libera y el complejo se separa en sus dos subunidades.", s);
});

lam({ id: "marco-lectura", c: 54, titulo: "Inserción y deleción: el marco de lectura", diapos: "Diapositiva 108", tipo: "Esquema", sustituye: ["img/d108.jpg"],
  leyenda: ["Secuencia silvestre, sin mutación", "Inserción de un nucleótido: cambia el marco de lectura", "Deleción de un nucleótido: cambia el marco de lectura", "Con 3 nucleótidos o un múltiplo de 3 no cambia el marco: se añaden o se pierden aminoácidos"] }, () => {
  let s = "";
  s += t(40, 18, "Silvestre", { s: 12, c: "tx tb" }) + filaCodones(40, 26, ["AUG", "AAG", "UUU", "GGC", "UAA"], ["Met", "Lys", "Phe", "Gly", "STOP"]);
  s += t(40, 110, "Inserción de una U", { s: 12, c: "tx tb" }) + filaCodones(40, 118, ["AUG", "UAA", "GUU", "UGG", "CUA", "A"], ["Met", "STOP"], { marca: [3], aaMarca: [1] });
  s += t(40, 202, "Deleción de una U", { s: 12, c: "tx tb" }) + filaCodones(40, 210, ["AUG", "AAG", "UUG", "GCU", "AA"], ["Met", "Lys", "Leu", "Ala"], { aaMarca: [2, 3] });
  s += linea(132, 206, 136, 236, "s-k", 2.2);
  s += t(170, 292, "3 nucleótidos o múltiplo: mismo marco", { a: "middle", s: 11.5, c: "tx" });
  s += llamada(1, 20, 14) + llamada(2, 20, 106) + llamada(3, 20, 198) + llamada(4, 20, 288);
  return svg(W, 300, "Inserción y deleción: cambio del marco de lectura", "ARNm silvestre AUG AAG UUU GGC UAA: Met, Lys, Phe, Gly, STOP. Con una U insertada tras AUG, se lee AUG UAA…: Met y STOP. Si se pierde una U, se lee AUG AAG UUG GCU…: Met, Lys, Leu, Ala. Si se insertan o se pierden 3 nucleótidos o un múltiplo de 3, el marco no cambia.", s);
});

lam({ id: "sustituciones", c: 55, titulo: "Sustituciones: silenciosa, errónea y sin sentido", diapos: "Diapositiva 109", tipo: "Esquema", sustituye: ["img/d109.jpg"],
  leyenda: ["Secuencia silvestre", "Silenciosa: G por A, AAG pasa a AAA y sigue siendo Lys; la proteína NO cambia", "Errónea: U por A, UUU pasa a UUA, Leu en lugar de Phe; la proteína SÍ cambia", "Sin sentido: A por U, AAG pasa a UAG, un STOP; la proteína se acorta"] }, () => {
  let s = "";
  s += t(40, 18, "Silvestre", { s: 12, c: "tx tb" }) + filaCodones(40, 26, ["AUG", "AAG", "UUU", "GGC", "UAA"], ["Met", "Lys", "Phe", "Gly", "STOP"]);
  s += t(40, 104, "Silenciosa", { s: 12, c: "tx tb" }) + filaCodones(40, 112, ["AUG", "AAA", "UUU", "GGC", "UAA"], ["Met", "Lys", "Phe", "Gly", "STOP"], { marca: [5], aaMarca: [1] });
  s += t(40, 190, "Errónea", { s: 12, c: "tx tb" }) + filaCodones(40, 198, ["AUG", "AAG", "UUA", "GGC", "UAA"], ["Met", "Lys", "Leu", "Gly", "STOP"], { marca: [8], aaMarca: [2] });
  s += t(40, 276, "Sin sentido", { s: 12, c: "tx tb" }) + filaCodones(40, 284, ["AUG", "UAG", "UUU", "GGC", "UAA"], ["Met", "STOP"], { marca: [3], aaMarca: [1] });
  s += llamada(1, 20, 14) + llamada(2, 20, 100) + llamada(3, 20, 186) + llamada(4, 20, 272);
  return svg(W, 344, "Mutaciones por sustitución", "Sobre el ARNm silvestre AUG AAG UUU GGC UAA (Met, Lys, Phe, Gly, STOP): silenciosa, AAG pasa a AAA y sigue siendo lisina; errónea, UUU pasa a UUA y la fenilalanina cambia a leucina; sin sentido, AAG pasa a UAG, un codón STOP, y la proteína se acorta.", s);
});

/* ---------- fin de las láminas ---------- */

/* escribe los SVG y la lista «ilus» de identidad.json (lo demás de identidad.json se escribe a mano y no se toca) */
if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const dir = path.join(DIR, "ilus"); fs.mkdirSync(dir, { recursive: true });
  const idp = path.join(DIR, "identidad.json"), I = JSON.parse(fs.readFileSync(idp, "utf8"));
  const ilus = {};
  for (const l of L) {
    const out = l.dibujo();
    const n = (out.match(/class="llamada"/g) || []).length;
    if (!l.emblema && n !== l.leyenda.length) throw new Error(l.id + ": " + n + " llamadas y " + l.leyenda.length + " elementos en la leyenda");
    fs.writeFileSync(path.join(dir, l.id + ".svg"), out);
    if (l.emblema) continue;
    (ilus["c" + l.c] = ilus["c" + l.c] || []).push({ id: l.id, titulo: l.titulo, diapos: l.diapos, tipo: l.tipo, sustituye: l.sustituye, leyenda: l.leyenda });
  }
  fs.writeFileSync(path.join(dir, "separador.svg"), separador());
  I.ilus = ilus;
  fs.writeFileSync(idp, JSON.stringify(I, null, 2) + "\n");
  console.log(L.length, "láminas ·", Object.values(ilus).flat().flatMap((x) => x.sustituye).length, "imágenes sustituidas");
}
