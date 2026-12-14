/* Enfoque · piezas del rediseño del cuaderno (docs/enfoque/direccion-artistica.md, §1.5, §5).
   Solo las usa scripts/repaso.mjs cuando la unidad tiene <u>/repaso/identidad.json; sin ese archivo la página sale
   exactamente como antes. Lo leen también las pruebas (tests/identidad.test.mjs, tests/ilus.test.mjs, tests/referencias.test.mjs).

   identidad.json (escrito a mano):
   { paleta: { tinta: [papel, noche], acento, contra, lamina, extra: { A: [papel, noche], … } },
     composicion: "molecular" (la de la unidad), separador: "ilus/separador.svg", emblema: "ilus/portada.svg",
     voz: { titulo: '"opsz" 96', peso: 560 },
     bloques: [ { composicion?, diapos? } … ]           (uno por bloque, en orden; diapos escribe el rango a mano)
     ilus: { "c27": [ { id, titulo, diapos, tipo: "Esquema", sustituye: ["img/d057.jpg"], leyenda: ["…", …] } ] } }
   ilus vive aquí y no en contenido.json porque scripts/diapositivas.mjs rehace contenido.json y solo conserva lv e indica. */
import fs from "node:fs";
import path from "node:path";

export const COMPOSICIONES = ["atlas", "secuencia", "molecular", "comparativa", "catalogo", "esquema", "expediente", "linea", "matriz"];
const HEX = /^#[0-9a-f]{6}$/i;
const esc = (s) => String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");

export function leeIdentidad(dirRepaso) {
  const p = path.join(dirRepaso, "identidad.json");
  if (!fs.existsSync(p)) return null;
  const I = JSON.parse(fs.readFileSync(p, "utf8"));
  const P = I.paleta || {};
  for (const k of ["tinta", "acento", "contra", "lamina"]) if (!P[k]) throw new Error("identidad.json: falta paleta." + k);
  for (const [k, v] of pares(P)) if (!Array.isArray(v) || v.length !== 2 || !v.every((c) => HEX.test(c))) throw new Error("identidad.json: el color " + k + " no es [#papel, #noche]");
  for (const c of [I.composicion, ...(I.bloques || []).map((b) => b && b.composicion)].filter(Boolean)) if (!COMPOSICIONES.includes(c)) throw new Error("identidad.json: composición desconocida " + c);
  if (I.voz && I.voz.titulo && !/^("[a-zA-Z]{4}" -?\d+(\.\d+)?)(, "[a-zA-Z]{4}" -?\d+(\.\d+)?)*$/.test(I.voz.titulo)) throw new Error("identidad.json: voz.titulo no es una lista de ejes");
  return I;
}

/* [nombre de la variable, [papel, noche]]: tinta, acento, contra, lamina y x-<extra> */
export const pares = (P) => [["tinta", P.tinta], ["acento", P.acento], ["contra", P.contra], ["lamina", P.lamina],
  ...Object.entries(P.extra || {}).map(([k, v]) => ["x-" + k, v])];

/* <style> de la unidad: --u-* con light-dark() y el respaldo con selectores (como assets/corte/tokens.css) */
export function estiloUnidad(u, I) {
  const sel = '[data-unit="' + u + '"]', ps = pares(I.paleta);
  const base = ps.map(([k, [p, n]]) => "--u-" + k + "-p:" + p + ";--u-" + k + "-n:" + n).join(";") +
    (I.voz && I.voz.titulo ? ";--u-voz:" + I.voz.titulo : "") + (I.voz && I.voz.peso ? ";--u-peso:" + (+I.voz.peso) : "");
  const de = (t) => ps.map(([k]) => "--u-" + k + ":var(--u-" + k + "-" + t + ")").join(";");
  return sel + "{" + base + "}" +
    "@supports (color:light-dark(#000,#fff)){" + sel + "{" + ps.map(([k]) => "--u-" + k + ":light-dark(var(--u-" + k + "-p),var(--u-" + k + "-n))").join(";") + "}}" +
    "@supports not (color:light-dark(#000,#fff)){" + sel + "{" + de("p") + '}[data-theme="noche"]' + sel + "{" + de("n") + "}" +
    "@media (prefers-color-scheme:dark){" + sel + ':not([data-theme="papel"]){' + de("n") + "}}}";
}

/* ---------- «Repaso NN · Diapositivas X–Y» a partir de los fuente de los conceptos del bloque ----------
   Solo números que están escritos en algún fuente («6 y 7», «59 a 62 y 68», «64, 70 y 71»): los seguidos se juntan en
   un tramo, los sueltos se separan con coma. Un fuente sin número de diapositiva se añade tal cual. Nada se inventa. */
export function numerosFuente(f) {
  const m = /^\s*diapositivas?\s+(.+)$/i.exec(f || "");
  if (!m) return null;
  const out = [];
  for (const parte of m[1].split(/\s*(?:,|\by\b)\s*/)) {
    if (!parte) continue;
    const r = /^(\d+)\s*(?:a|–|-)\s*(\d+)$/.exec(parte), s = /^(\d+)$/.exec(parte);
    if (r) { const a = +r[1], b = +r[2]; if (b < a || b - a > 200) return null; for (let i = a; i <= b; i++) out.push(i); }
    else if (s) out.push(+s[1]);
    else return null;
  }
  return out.length ? out : null;
}
export function tramos(nums) {
  const v = [...new Set(nums)].sort((a, b) => a - b), t = [];
  for (const x of v) { const u = t[t.length - 1]; if (u && x === u[1] + 1) u[1] = x; else t.push([x, x]); }
  return t.map(([a, b]) => (a === b ? String(a) : a + "–" + b));
}
export function refBloque(b, i) {
  const nums = [], sueltos = [];
  for (const c of b.conceptos) { const n = numerosFuente(c.fuente); if (n) nums.push(...n); else if (c.fuente && !sueltos.includes(c.fuente)) sueltos.push(c.fuente); }
  const ts = tramos(nums), una = ts.length === 1 && !ts[0].includes("–");
  const diap = ts.length ? (una ? "Diapositiva " : "Diapositivas ") + ts.join(", ") : "";
  return "Repaso " + String(i + 1).padStart(2, "0") + [diap, ...sueltos].filter(Boolean).map((x) => " · " + x).join("");
}

/* ---------- láminas: el SVG va en línea (hereda letra y tema), con su pie y su leyenda enlazada ---------- */
export function leeSvg(dirRepaso, rel) {
  const p = path.join(dirRepaso, rel);
  if (!fs.existsSync(p)) throw new Error("Falta la ilustración " + rel);
  return fs.readFileSync(p, "utf8").replace(/^\s*<\?xml[^>]*>\s*/, "").trim();
}
export function lamina(dirRepaso, il, cid, num) {
  const id = cid + "-l" + num.split(".")[1];
  const svg = leeSvg(dirRepaso, "ilus/" + il.id + ".svg");
  const ley = (il.leyenda || []).map((t, k) => '<li id="' + id + "-" + (k + 1) + '" data-n="' + (k + 1) + '" tabindex="0"><span class="ley-n" aria-hidden="true">' + (k + 1) + "</span><span>" + esc(t) + "</span></li>").join("");
  return '<figure class="lamina" id="' + id + '" role="group" aria-labelledby="' + id + '-t">' +
    '<div class="lam-lienzo">' + svg + "</div>" +
    '<figcaption><p class="lam-pie"><span class="lam-num">Lámina ' + num + '</span><span class="lam-diap">' + esc(il.diapos) + "</span>" +
    (il.tipo ? '<span class="lam-tipo">' + esc(il.tipo) + "</span>" : "") + '</p><p class="lam-t" id="' + id + '-t">' + esc(il.titulo) + "</p>" +
    (ley ? '<ol class="leyenda">' + ley + "</ol>" : "") + "</figcaption></figure>\n";
}
