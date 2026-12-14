/* Enfoque · primitivas de dibujo de las láminas del cuaderno (docs/enfoque/direccion-artistica.md §5.1).
   Sin dependencias. Solo clases (los colores los pone assets/cuaderno.css con las variables --u-* de la unidad), texto real
   heredado de la página, sin id (van varias láminas en línea en la misma página), sin <script>, <image> ni URLs.
   Clases: relleno f-*, trazo s-*  ·  tinta común k, segunda tinta k2, hoja h, lámina l, tinta de la unidad u, acento a,
   contra c, extras de la unidad x-A, x-C… · texto: tx (etiqueta), tx2 (secundario), tu (en la tinta de la unidad), tm (mono). */
const r1 = (n) => Math.round(n * 10) / 10;
export const escX = (s) => String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");

export function svg(w, h, titulo, desc, cuerpo) {
  return '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ' + w + " " + h + '" class="ilus" role="img" focusable="false">' +
    "<title>" + escX(titulo) + "</title><desc>" + escX(desc) + "</desc>\n" + cuerpo + "\n</svg>\n";
}
/* texto: o = { c: clases, a: "start"|"middle"|"end", s: tamaño, rot } */
export function t(x, y, txt, o = {}) {
  /* mínimo 11,6: a 360 px la lámina va a borde (escala ≈ 1,03) y ninguna etiqueta baja de 12 px */
  const c = o.c || "tx", a = o.a ? ' text-anchor="' + o.a + '"' : "", s = ' font-size="' + Math.max(11.6, o.s || 13) + '"';
  const rot = o.rot ? ' transform="rotate(' + r1(o.rot) + " " + r1(x) + " " + r1(y) + ')"' : "";
  return '<text class="' + c + '" x="' + r1(x) + '" y="' + r1(y) + '"' + a + s + rot + ">" + escX(txt) + "</text>";
}
export const linea = (x1, y1, x2, y2, c = "s-k2", w = 1.5, extra = "") =>
  '<line class="' + c + '" x1="' + r1(x1) + '" y1="' + r1(y1) + '" x2="' + r1(x2) + '" y2="' + r1(y2) + '" stroke-width="' + w + '"' + extra + "/>";
export const camino = (d, c = "s-k2", w = 1.5, extra = "") => '<path class="' + c + '" d="' + d + '" stroke-width="' + w + '"' + extra + "/>";
export const rect = (x, y, w, h, c, rx = 0, extra = "") => '<rect class="' + c + '" x="' + r1(x) + '" y="' + r1(y) + '" width="' + r1(w) + '" height="' + r1(h) + '"' + (rx ? ' rx="' + rx + '"' : "") + extra + "/>";
export const circ = (x, y, r, c, extra = "") => '<circle class="' + c + '" cx="' + r1(x) + '" cy="' + r1(y) + '" r="' + r1(r) + '"' + extra + "/>";
export const elipse = (x, y, rx, ry, c, extra = "") => '<ellipse class="' + c + '" cx="' + r1(x) + '" cy="' + r1(y) + '" rx="' + r1(rx) + '" ry="' + r1(ry) + '"' + extra + "/>";
export const poli = (pts, c) => '<polygon class="' + c + '" points="' + pts.map(([x, y]) => r1(x) + "," + r1(y)).join(" ") + '"/>';
export const g = (c, cuerpo) => '<g class="' + c + '">' + cuerpo + "</g>";
export const disc = ' stroke-dasharray="5 4"';

/* flecha de (x1,y1) a (x2,y2) con punta rellena; c es el color: "k", "k2", "u", "a", "c"… */
export function flecha(x1, y1, x2, y2, c = "k2", w = 1.6, punta = 7) {
  const a = Math.atan2(y2 - y1, x2 - x1), bx = x2 - punta * Math.cos(a), by = y2 - punta * Math.sin(a);
  const p = [[x2, y2], [bx - (punta * .55) * Math.sin(a), by + (punta * .55) * Math.cos(a)], [bx + (punta * .55) * Math.sin(a), by - (punta * .55) * Math.cos(a)]];
  return linea(x1, y1, bx, by, "s-" + c, w) + poli(p, "f-" + c);
}
/* flecha curva (cuadrática) */
export function flechaCurva(x1, y1, cx, cy, x2, y2, c = "k2", w = 1.6, punta = 7) {
  const a = Math.atan2(y2 - cy, x2 - cx), bx = x2 - punta * Math.cos(a), by = y2 - punta * Math.sin(a);
  const p = [[x2, y2], [bx - (punta * .55) * Math.sin(a), by + (punta * .55) * Math.cos(a)], [bx + (punta * .55) * Math.sin(a), by - (punta * .55) * Math.cos(a)]];
  return camino("M" + r1(x1) + " " + r1(y1) + " Q" + r1(cx) + " " + r1(cy) + " " + r1(bx) + " " + r1(by), "s-" + c + " sin", w) + poli(p, "f-" + c);
}

/* llamada numerada: círculo en (x,y) con su número; guía hasta (tx,ty) si se da */
export function llamada(n, x, y, tx, ty) {
  let guia = "";
  if (tx != null) { const a = Math.atan2(ty - y, tx - x); guia = linea(x + 10 * Math.cos(a), y + 10 * Math.sin(a), tx, ty, "s-u ll-g", 1.1) + circ(tx, ty, 1.8, "f-u"); }
  return '<g class="llamada" data-n="' + n + '">' + guia + circ(x, y, 10, "ll-c") + t(x, y + 4.3, String(n), { c: "ll-t", a: "middle", s: 12 }) + "</g>";
}

/* base nitrogenada: barra del color de su base con la letra en una pastilla de papel (el color nunca va solo) */
export const COLOR_BASE = { A: "x-A", C: "x-C", G: "x-G", T: "x-T", U: "x-T" };
export function base(x, y, letra, o = {}) {
  const w = o.w || 18, h = o.h || 26, c = COLOR_BASE[letra];
  const u = letra === "U" ? ' stroke-dasharray="3 2"' : "";
  return rect(x, y, w, h, "f-" + c + " s-k", 3, ' stroke-width="1"' + u) + circ(x + w / 2, y + h / 2, Math.min(w, h) * .36, "f-h") + t(x + w / 2, y + h / 2 + 4, letra, { c: "tx tb", a: "middle", s: o.s || 11.5 });
}
/* letra de base en una casilla (para secuencias): casilla del color de la base, letra sobre pastilla de papel */
export function casilla(x, y, letra, o = {}) {
  const w = o.w || 17, h = o.h || 22, c = COLOR_BASE[letra];
  if (!c) return t(x + w / 2, y + h / 2 + 4, letra, { c: "tm", a: "middle", s: o.s || 12.5 });
  const u = letra === "U" ? ' stroke-dasharray="2.5 2"' : "";
  return rect(x, y + h - 5, w, 5, "f-" + c, 1) + rect(x + .5, y, w - 1, h, "s-" + c + " f-h", 3, ' stroke-width="1.6"' + u) + t(x + w / 2, y + h / 2 + 2, letra, { c: "tm tb", a: "middle", s: o.s || 12.5 });
}
export function secuencia(x, y, txt, o = {}) {
  const w = o.w || 17, gap = o.gap == null ? 1 : o.gap, cod = o.codones ? 4 : 0;
  let out = "", xx = x;
  [...txt].forEach((L, i) => { if (L === " ") { xx += cod || w / 2; return; } out += casilla(xx, y, L, o); xx += w + gap; });
  return out;
}
export const anchoSec = (txt, o = {}) => { const w = o.w || 17, gap = o.gap == null ? 1 : o.gap, cod = o.codones ? 4 : 0; return [...txt].reduce((s, L) => s + (L === " " ? cod || w / 2 : w + gap), 0); };

/* extremos 5' y 3' en mono */
export const extremo = (x, y, e, a = "middle") => t(x, y, e, { c: "tm tu tb", a, s: 12.5 });
