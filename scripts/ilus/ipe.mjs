/* Enfoque · piezas de dibujo comunes a las láminas de IPE («Señal y norma», docs/enfoque/direccion-artistica.md §2.5).
   Texto envuelto por palabras (el SVG no parte líneas solo), tarjetas, y el escritor de láminas que comparten
   scripts/ilus/ipe-tema10.mjs e ipe-tema11.mjs. Mismas reglas que lib.mjs: solo clases, sin id, sin colores fijos.
   Llamadas siempre con el centro a ≥ 20 del borde del viewBox: en móvil la lámina va casi a sangre y no deben tocar el borde. */
import fs from "node:fs";
import path from "node:path";
import { t, rect, svg } from "./lib.mjs";

/* ancho aproximado de Atkinson Hyperlegible Next 600: 0,6 del cuerpo por carácter (las pruebas de solape en navegador mandan) */
export const ancho = (txt, s = 13) => [...String(txt)].length * s * 0.6;
export function envolver(txt, max, s = 13) {
  const out = []; let l = "";
  for (const w of String(txt).split(/\s+/)) { const p = l ? l + " " + w : w; if (l && ancho(p, s) > max) { out.push(l); l = w; } else l = p; }
  if (l) out.push(l);
  return out;
}
/* párrafo envuelto: devuelve { s, h } (h: alto ocupado). o = { s, c, a, lh } */
export function parrafo(x, y, txt, max, o = {}) {
  const s = o.s || 13, lh = o.lh || Math.round(s * 1.28), ls = envolver(txt, max, s);
  return { s: ls.map((l, i) => t(x, y + i * lh, l, { s, c: o.c || "tx", a: o.a })).join(""), h: ls.length * lh, n: ls.length };
}
/* tarjeta con texto centrado o a la izquierda; alto según el texto si no se da h */
export function tarjeta(x, y, w, txt, o = {}) {
  const s = o.s || 13, lh = Math.round(s * 1.28), pad = o.pad == null ? 9 : o.pad, izq = o.izq || 0;
  const ls = envolver(txt, w - 2 * pad - izq, s), h = o.h || ls.length * lh + 2 * pad - (lh - s) + 2;
  const y0 = y + (h - ls.length * lh) / 2 + s * 0.82;
  const cx = o.a === "middle" ? x + izq / 2 + w / 2 : x + pad + izq;
  return { s: rect(x, y, w, h, o.caja || "f-h s-u", o.rx == null ? 6 : o.rx, ' stroke-width="' + (o.sw || 1.2) + '"' + (o.extra || "")) +
    ls.map((l, i) => t(cx, y0 + i * lh, l, { s, c: o.c || "tx", a: o.a })).join(""), h };
}

/* escribe los SVG y la lista «ilus» de identidad.json (lo demás de identidad.json se escribe a mano y no se toca) */
export function escribe(dirRepaso, L, separador) {
  const dir = path.join(dirRepaso, "ilus"); fs.mkdirSync(dir, { recursive: true });
  const idp = path.join(dirRepaso, "identidad.json"), I = JSON.parse(fs.readFileSync(idp, "utf8"));
  const ilus = {};
  for (const l of L) {
    /* el viewBox va en enteros (lo pide tests/ilus.test.mjs): el alto calculado se redondea hacia arriba */
    const out = l.dibujo().replace(/viewBox="0 0 (\d+) ([\d.]+)"/, (m, w, h) => 'viewBox="0 0 ' + w + " " + Math.ceil(+h) + '"');
    const n = (out.match(/class="llamada"/g) || []).length;
    if (!l.emblema && n !== l.leyenda.length) throw new Error(l.id + ": " + n + " llamadas y " + l.leyenda.length + " elementos en la leyenda");
    for (const m of out.matchAll(/<g class="llamada" data-n="\d+">(?:<line[^>]*>)?(?:<circle[^>]*>)?<circle class="ll-c" cx="([\d.]+)"/g)) if (+m[1] < 20) throw new Error(l.id + ": llamada pegada al borde (x=" + m[1] + ")");
    fs.writeFileSync(path.join(dir, l.id + ".svg"), out);
    if (l.emblema) continue;
    (ilus["c" + l.c] = ilus["c" + l.c] || []).push({ id: l.id, titulo: l.titulo, diapos: l.diapos, tipo: l.tipo, sustituye: l.sustituye, leyenda: l.leyenda });
  }
  if (separador) fs.writeFileSync(path.join(dir, "separador.svg"), separador());
  I.ilus = ilus;
  fs.writeFileSync(idp, JSON.stringify(I, null, 2) + "\n");
  console.log(L.length, "láminas ·", Object.values(ilus).flat().flatMap((x) => x.sustituye).length, "imágenes sustituidas");
}
export { svg };
