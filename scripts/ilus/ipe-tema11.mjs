/* Enfoque · láminas de ipe-tema11 (Tema 11 · El contrato de trabajo), ficha en docs/enfoque/direccion-artistica.md §3.5.
   Uso: node scripts/ilus/ipe-tema11.mjs → escribe ipe-tema11/repaso/ilus/*.svg y la lista «ilus» de identidad.json.
   Concepto «El documento firmado»: el contrato como objeto (cláusulas, casillas, firma) y las modalidades como barras de
   duración en una línea de tiempo. Convenciones: tinta (berenjena) = documento y firma; acento (verde agua) = indefinido y
   fijo-discontinuo; contra (ámbar) = temporal y formativo; la persona trabajadora, en contra. Solo se dibuja lo que dice
   el texto de la profe (este tema casi no tiene imágenes: la única, una foto de un apretón de manos, pasa a la lámina 1.1).
   Las láminas del repaso 02 y 03 están en ipe-tema11-b2.mjs. */
import path from "node:path";
import { fileURLToPath } from "node:url";
import { svg, t, linea, camino, rect, circ, flecha, llamada, disc } from "./lib.mjs";
import { escribe, tarjeta, parrafo, ancho } from "./ipe.mjs";
import b2 from "./ipe-tema11-b2.mjs";

const RAIZ = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../..");
const DIR = path.join(RAIZ, "ipe-tema11", "repaso");
const W = 340;
const L = [];
const lam = (meta, dibujo) => L.push({ ...meta, dibujo });
export const firma = (x, y, w = 60) => camino(`M${x} ${y} q8 -14 14 -2 t12 -4 t10 6 t14 -8 q6 -4 ${w - 50} 4`, "s-u redondo", 1.6);
export const persona = (x, y, k = 1) => circ(x, y - 8 * k, 6 * k, "f-c") + camino(`M${x - 11 * k} ${y + 12 * k} q0 -12 ${11 * k} -12 q${11 * k} 0 ${11 * k} 12 z`, "f-c", 1);

/* portada: la hoja del contrato con sus cláusulas y la firma */
lam({ id: "portada", emblema: true }, () => {
  let s = camino("M40 10 h106 l22 22 v118 h-128 z", "f-h s-u", 1.8) + camino("M146 10 v22 h22", "sin s-u", 1.4);
  s += t(52, 34, "CONTRATO", { s: 12, c: "tm tb tu" });
  for (let i = 0; i < 5; i++) s += t(52, 58 + i * 16, String(i + 1) + ".", { s: 11.6, c: "tm" }) + linea(68, 54 + i * 16, 152 - (i % 2) * 22, 54 + i * 16, "s-k3", 2);
  s += linea(52, 138, 156, 138, "s-k3", 1) + firma(60, 134, 70);
  s += circ(176, 120, 20, "f-h s-c", ' stroke-width="2.2"') + circ(176, 120, 15, "sin s-c", ' stroke-width="1"') + persona(176, 122, 0.6);
  return svg(208, 158, "El documento firmado", "Emblema del tema: la hoja de un contrato de trabajo con cinco cláusulas numeradas y la firma al pie, y un sello con una figura, la persona trabajadora.", s);
});

/* separador: la línea de firma, con su rúbrica cada cierto trecho */
function separador() {
  let s = '<path class="s-u" d="M0 18 H680" stroke-width="1" stroke-dasharray="2 3" vector-effect="non-scaling-stroke"/>';
  for (let x = 30; x < 680; x += 170) s += '<path class="s-u" d="M' + x + " 16 q6 -12 11 -2 t10 -3 t9 5 t12 -7" + '" stroke-width="1.4" vector-effect="non-scaling-stroke"/>';
  return '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 680 24" preserveAspectRatio="none" class="ilus" aria-hidden="true" focusable="false">' + s + "</svg>\n";
}

/* ---------- c1 · las dos partes del contrato (sustituye la foto del apretón de manos) ---------- */
lam({ id: "partes", c: 1, titulo: "Quién firma y qué se acuerda", diapos: "Diapositivas 1 y 2", tipo: "Esquema", sustituye: ["img/d001-1.jpg"],
  leyenda: ["Persona trabajadora: presta servicios voluntariamente, bajo la organización de la empresa, a cambio de un salario.",
    "Empresa: organiza el trabajo y paga la retribución. Puede ser una persona física o jurídica, entre otras formas.",
    "El contrato es el acuerdo entre dos partes por el que una de ellas, la persona trabajadora, se compromete a prestar determinados servicios por cuenta ajena bajo la dirección de la empresa…",
    "…y recibe a cambio una retribución.",
    "Capacidad: desde los 18 años. Entre 16 y 17 años, con emancipación o con el consentimiento o autorización que corresponda.",
    "Elementos básicos: consentimiento de las partes, objeto lícito y determinado, y causa del acuerdo."] }, () => {
  let s = persona(62, 62, 1.6) + t(62, 104, "Persona", { s: 12.5, c: "tx tb", a: "middle" }) + t(62, 119, "trabajadora", { s: 12.5, c: "tx tb", a: "middle" });
  s += rect(258, 36, 42, 52, "f-l s-u", 2, ' stroke-width="1.6"') + [0, 1, 2].map((f) => rect(265, 44 + f * 14, 9, 8, "f-u") + rect(284, 44 + f * 14, 9, 8, "f-u")).join("") + t(279, 108, "Empresa", { s: 12.5, c: "tx tb", a: "middle" });
  s += flecha(96, 44, 244, 44, "u", 2, 9) + t(170, 16, "servicios, bajo su dirección", { s: 12, c: "tx", a: "middle" });
  s += flecha(244, 82, 96, 82, "c", 2, 9) + t(170, 100, "retribución", { s: 12, c: "tx", a: "middle" });
  s += llamada(1, 22, 52) + llamada(2, 318, 52) + llamada(3, 136, 30) + llamada(4, 204, 66);
  let y = 134;
  const cap = tarjeta(44, y, 284, "Capacidad: desde los 18 años; con 16 o 17, emancipación o consentimiento o autorización", { caja: "f-h s-u", s: 12.5 });
  s += cap.s + llamada(5, 22, y + cap.h / 2); y += cap.h + 14;
  s += t(44, y + 12, "Elementos básicos", { s: 13, c: "tx tu tb" }) + llamada(6, 22, y + 34); y += 22;
  let x = 44;
  for (const p of ["consentimiento", "objeto lícito y determinado", "causa"]) { const w = ancho(p, 12) + 16; if (x + w > 328) { x = 44; y += 30; } s += rect(x, y, w, 24, "f-l s-u", 12, ' stroke-width="1.4"') + t(x + w / 2, y + 16.5, p, { s: 12, a: "middle" }); x += w + 6; }
  return svg(W, y + 32, "Las partes del contrato", "A la izquierda, la persona trabajadora; a la derecha, la empresa. Una flecha va de la persona a la empresa: presta servicios bajo su dirección. Otra vuelve: la retribución. Debajo, la capacidad para contratar (desde los 18 años; con 16 o 17, con emancipación o consentimiento) y los tres elementos básicos: consentimiento, objeto lícito y determinado, y causa.", s);
});

/* ---------- c5 · el periodo de prueba a escala ---------- */
lam({ id: "prueba", c: 5, titulo: "El periodo de prueba: límites", diapos: "Diapositiva 5", tipo: "Esquema", sustituye: [],
  leyenda: ["Límites generales: hasta 6 meses para técnicos titulados…",
    "…y 2 para el resto…",
    "…(3 en empresas con menos de 25 personas para quienes no sean técnicos titulados).",
    "Duración determinada: hasta 1 mes si el contrato dura 6 meses o más. Si dura menos, el tope se reduce proporcionalmente.",
    "Pacto escrito: es opcional y debe constar por escrito. Es nulo si ya se hicieron las mismas funciones en esa empresa bajo cualquier modalidad contractual.",
    "Durante la prueba: hay salario y alta en Seguridad Social desde el inicio. Cualquiera de las partes puede dar por terminada la relación, con las garantías legales."] }, () => {
  const x0 = 44, k = 38;
  let s = "", y = 10;
  [["Técnicos titulados", 6, "f-u"], ["Resto", 2, "f-l s-u"], ["Resto, empresa de menos de 25 personas", 3, "f-l s-u"], ["Contrato temporal de 6 meses o más", 1, "f-c"]].forEach(([n, m, c], i) => {
    s += t(x0, y + 13, n, { s: 12.5, c: "tx tb" });
    s += rect(x0, y + 20, m * k, 18, c, 3, c.includes("s-") ? ' stroke-width="1.6"' : "") + t(x0 + m * k + 6, y + 34, m + (m === 1 ? " mes" : " meses"), { s: 12.5, c: "tm tb" });
    s += llamada(i + 1, 22, y + 26); y += 48;
  });
  s += linea(x0, y, x0 + 6 * k, y, "s-k2", 1.2);
  for (let m = 0; m <= 6; m++) s += linea(x0 + m * k, y - 4, x0 + m * k, y + 4, "s-k2", 1.2) + t(x0 + m * k, y + 18, String(m), { s: 12, c: "tm", a: "middle" });
  s += t(x0 + 6 * k, y + 34, "meses", { s: 12, c: "tx2", a: "middle" });
  y += 48;
  const a = tarjeta(44, y, 284, "Opcional y por escrito; nulo si ya hiciste las mismas funciones en esa empresa", { caja: "f-h s-k2", extra: disc, s: 12.5 });
  s += a.s + llamada(5, 22, y + a.h / 2); y += a.h + 10;
  const b = tarjeta(44, y, 284, "Durante la prueba: salario y alta en la Seguridad Social; cualquiera de las partes puede terminar", { caja: "f-h s-a", sw: 1.6, s: 12.5 });
  s += b.s + llamada(6, 22, y + b.h / 2); y += b.h;
  return svg(W, y + 8, "El periodo de prueba", "Barras a escala de 0 a 6 meses con el máximo del periodo de prueba: técnicos titulados, 6 meses; el resto, 2; el resto en empresas de menos de 25 personas, 3; contrato temporal de 6 meses o más, 1 mes. Debajo: es opcional y por escrito, nulo si ya se hicieron las mismas funciones en esa empresa, y durante la prueba hay salario y alta en la Seguridad Social.", s);
});

/* ---------- c6 · el extracto de contrato, como documento ---------- */
lam({ id: "contrato", c: 6, titulo: "Lee el contrato antes de firmar", diapos: "Diapositiva 6", tipo: "Ejemplo didáctico", sustituye: [],
  leyenda: ["Partes y puesto: Clínica Arga · Técnica superior en Higiene Bucodental. Revisa empresa, grupo profesional, funciones y lugar donde se trabaja.",
    "Inicio y duración: 15 de enero de 2027 · por tiempo indefinido. Revisa fecha de inicio, modalidad y causa si es temporal.",
    "Jornada y horario: 20 h semanales · lunes a viernes, de 9:00 a 13:00. Compárala con la jornada del convenio (máximo estatal general: 40 horas semanales de media anual).",
    "Salario y convenio: 850 € brutos al mes. Revisa salario bruto, vacaciones y convenio aplicable.",
    "Periodo de prueba: un mes. Antes tuviste un contrato aquí para las mismas funciones.",
    "La firma: el contrato es el acuerdo entre la persona trabajadora y la empresa."] }, () => {
  let s;
  const C = [["Partes y puesto", "Clínica Arga · Técnica superior en Higiene Bucodental"], ["Inicio y duración", "15 de enero de 2027 · Por tiempo indefinido"], ["Jornada y horario", "20 h semanales · Lunes a viernes, de 9:00 a 13:00"], ["Salario y convenio", "850 € brutos al mes"], ["Periodo de prueba", "Un mes. Antes tuviste un contrato aquí para las mismas funciones."]];
  let y = 76, cuerpo = "";
  C.forEach(([l, v], i) => {
    cuerpo += t(36, y, l.toUpperCase(), { s: 11.6, c: "tm tu" });
    const p = parrafo(36, y + 17, v, 250, { s: 12.5, c: "tx tb" });
    cuerpo += p.s + llamada(i + 1, 318, y + 4);
    y += 17 + p.h + 14; cuerpo += linea(36, y - 16, 286, y - 16, "s-k3", .8);
  });
  y += 6;
  cuerpo += firma(46, y + 14) + firma(176, y + 16, 64) + linea(36, y + 22, 140, y + 22, "s-k2", 1) + linea(166, y + 22, 286, y + 22, "s-k2", 1);
  cuerpo += t(36, y + 38, "La empresa", { s: 11.6, c: "tx2" }) + t(166, y + 38, "La persona trabajadora", { s: 11.6, c: "tx2" }) + llamada(6, 318, y + 16);
  y += 50;
  s = camino(`M24 8 h248 l22 22 V${y} H24 z`, "f-h s-u", 1.6) + camino("M272 8 v22 h22", "sin s-u", 1.2) + t(36, 30, "Contrato de trabajo", { s: 14, c: "tx tu tb" }) + t(36, 50, "Extracto · ejemplo didáctico", { s: 11.6, c: "tx2" }) + cuerpo;
  return svg(W, y + 8, "Extracto de un contrato", "Una hoja de contrato con cinco apartados: partes y puesto (Clínica Arga, técnica superior en Higiene Bucodental), inicio y duración (15 de enero de 2027, por tiempo indefinido), jornada y horario (20 horas semanales, de lunes a viernes de 9:00 a 13:00), salario y convenio (850 euros brutos al mes) y periodo de prueba (un mes; antes hubo un contrato allí para las mismas funciones). Al pie, las firmas de la empresa y de la persona trabajadora.", s);
});

b2(lam);

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) escribe(DIR, L, separador);
