/* ipe-tema10 · Repaso 04 · Los derechos colectivos (diapositivas 9–13). Lo registra scripts/ilus/ipe-tema10.mjs.
   Aquí, diapositivas 9 y 10; las 11 a 13, en ipe-tema10-b4b.mjs. */
import { svg, t, linea, camino, rect, circ, poli, llamada, disc } from "./lib.mjs";
import { parrafo } from "./ipe.mjs";
import b4b from "./ipe-tema10-b4b.mjs";

const W = 340;
/* persona trabajadora (contra): cabeza y hombros; tachada si no puede */
export const persona = (x, y, no) => circ(x, y - 6, 5, "f-c") + camino(`M${x - 9} ${y + 10} q0 -10 9 -10 q9 0 9 10 z`, "f-c", 1) + (no ? linea(x - 11, y + 11, x + 11, y - 13, "s-k", 2.2) : "");
/* fila de texto con su llamada a la izquierda; devuelve { s, h } */
export function fila(n, x, y, w, txt, o = {}) {
  const p = parrafo(0, 0, txt, w, { s: o.s || 12.5 }), h = Math.max(o.min || 30, p.h + 12);
  return { s: parrafo(x, y + h / 2 + 4.5 - (p.n - 1) * 8, txt, w, { s: o.s || 12.5, c: o.c }).s + llamada(n, o.lx || 22, y + h / 2), h };
}

export default function (lam) {
  /* ---------- c8 · Tabla 10.8: el templo de los derechos colectivos ---------- */
  lam({ id: "colectivos", c: 8, titulo: "Derechos colectivos de las personas trabajadoras", diapos: "Diapositiva 9", tipo: "Esquema", sustituye: ["img/d009-1.jpg", "img/d009-3.jpg"],
    leyenda: ["Libertad sindical: la persona trabajadora tiene la libertad de afiliarse o no a un sindicato.",
      "Información, participación y consulta en la empresa: se ejerce a través de los representantes de la plantilla (comité de empresa y delegado o delegada de personal); por ejemplo, en los despidos colectivos.",
      "Negociación colectiva: la representación de las personas trabajadoras y de las empresas establecerá, a través de la negociación colectiva, las condiciones de trabajo.",
      "Adopción de medidas de conflicto colectivo: para defender sus intereses, el personal puede adoptar medidas de conflicto colectivo (manifestaciones, encierros, ejercicio del derecho de huelga o cierre patronal, entre otros).",
      "Reunión: el personal de la empresa puede reunirse en asamblea.",
      "Huelga: es una forma de protesta cuyos participantes se abstienen de realizar el trabajo habitual para presionar a la empresa con el fin de que acepte sus reivindicaciones laborales."] }, () => {
    const C = ["Libertad sindical", "Información y consulta", "Negociación colectiva", "Conflicto colectivo", "Reunión", "Huelga"];
    let s = poli([[18, 58], [170, 12], [322, 58]], "f-l s-u") + t(170, 48, "Derechos colectivos", { s: 13.5, c: "tx tu tb", a: "middle" });
    s += rect(18, 58, 304, 10, "f-u");
    C.forEach((n, k) => {
      const x = 45 + k * 50;
      s += rect(x - 15, 68, 30, 172, "f-h s-u", 0, ' stroke-width="1.2"') + rect(x - 19, 68, 38, 6, "f-l s-u");
      s += t(x + 4.5, 232, n, { s: 12, rot: -90, c: k === 5 ? "tx tu tb" : "tx tb" });
      s += llamada(k + 1, x, 282);
    });
    s += rect(14, 240, 312, 10, "f-l s-u") + rect(8, 250, 324, 10, "f-l s-u");
    return svg(W, 300, "Los derechos colectivos", "Un templo cuyo frontón dice «Derechos colectivos», sostenido por seis columnas: libertad sindical, información y consulta, negociación colectiva, conflicto colectivo, reunión y huelga.", s);
  });

  /* ---------- c8 · Tabla 10.9: quién puede sindicarse ---------- */
  lam({ id: "libertad-sindical", c: 8, titulo: "La libertad sindical: contenido y quién puede ejercerla", diapos: "Diapositiva 9", tipo: "Esquema", sustituye: ["img/d009-2.jpg"],
    leyenda: ["Contenido de la libertad sindical: la persona trabajadora tiene derecho a afiliarse al sindicato que elija.",
      "Nadie puede ser obligado a afiliarse a un sindicato, ni a que se desafilie.",
      "Existe el derecho a fundar sindicatos.",
      "Pueden ejercer el derecho a libre sindicación: personas trabajadoras por cuenta ajena (asalariadas y funcionariado).",
      "Personas trabajadoras desempleadas y jubiladas.",
      "Personas trabajadoras por cuenta propia que no tengan personal a su cargo.",
      "La policía nacional, autonómica y municipal, de acuerdo con su normativa específica.",
      "No tienen derecho a sindicarse: miembros de la judicatura y la fiscalía, mientras estén en activo.",
      "Los integrantes de las Fuerzas y Cuerpos de seguridad sometidos a disciplina militar (Guardia Civil y Fuerzas Armadas)."] }, () => {
    let s = t(40, 22, "Contenido", { s: 13.5, c: "tx tu tb" }), y = 30;
    ["Afiliarse al sindicato que elija", "Nadie obligado a afiliarse ni a desafiliarse", "Derecho a fundar sindicatos"].forEach((n, i) => { const r = fila(i + 1, 44, y, 280, n); s += r.s; y += r.h; });
    y += 10; const yB = y;
    s += t(48, y + 22, "Pueden sindicarse", { s: 13.5, c: "tx tb" }); y += 32;
    ["Por cuenta ajena (asalariados y funcionariado)", "Desempleadas y jubiladas", "Por cuenta propia sin personal a su cargo", "Policía nacional, autonómica y municipal"].forEach((n, i) => {
      const r = fila(i + 4, 76, y, 244, n); s += r.s + persona(58, y + r.h / 2); y += r.h;
    });
    s = rect(38, yB, 292, y - yB + 6, "f-l s-u", 8, ' stroke-width="1.6"') + s; y += 18; const yC = y;
    s += t(48, y + 22, "No tienen derecho", { s: 13.5, c: "tx tb" }); y += 32;
    ["Judicatura y fiscalía, en activo", "Cuerpos con disciplina militar (Guardia Civil y Fuerzas Armadas)"].forEach((n, i) => {
      const r = fila(i + 8, 76, y, 244, n); s += r.s + persona(58, y + r.h / 2, true); y += r.h;
    });
    s = rect(38, yC, 292, y - yC + 6, "f-h s-k2", 8, ' stroke-width="1.4"' + disc) + s;
    return svg(W, y + 14, "La libertad sindical", "Arriba, el contenido de la libertad sindical: afiliarse al sindicato que se elija, nadie obligado a afiliarse ni a desafiliarse, y el derecho a fundar sindicatos. Un recuadro reúne a quienes pueden sindicarse: por cuenta ajena, desempleadas y jubiladas, por cuenta propia sin personal a su cargo, y la policía. Otro recuadro discontinuo, con las figuras tachadas, a quienes no: judicatura y fiscalía en activo, y los cuerpos con disciplina militar.", s);
  });

  /* ---------- c9 · Fig. 10.4: funciones y organización de los sindicatos ---------- */
  lam({ id: "sindicatos", c: 9, titulo: "Funcionamiento y organización de los sindicatos", diapos: "Diapositiva 10", tipo: "Esquema", sustituye: ["img/d010-1.jpg"],
    leyenda: ["Negocian los convenios colectivos.",
      "Promueven elecciones para delegados de personal y comités de empresa.",
      "Representan a los trabajadores ante las Administraciones públicas aquellos que son más representativos.",
      "Organización por actividades o ramas de producción; por ejemplo, enseñanza, metal, transportes, sanidad, comercio, entre otros.",
      "Organización por ámbitos territoriales: estatal, autonómico, provincial, interprovincial, regional, local, de empresa y de centro de trabajo."] }, () => {
    let s = t(40, 22, "Funciones", { s: 13.5, c: "tx tu tb" }), y = 30;
    ["Negocian los convenios colectivos", "Promueven elecciones de delegados de personal y comités de empresa", "Los más representativos, ante las Administraciones públicas"].forEach((n, i) => { const r = fila(i + 1, 44, y, 280, n); s += r.s; y += r.h; });
    y += 14; s += t(40, y + 10, "Organización", { s: 13.5, c: "tx tu tb" });
    const R = ["enseñanza", "metal", "transportes", "sanidad", "comercio"], A = ["estatal", "autonómico", "provincial", "interprovincial", "regional", "local", "de empresa", "de centro de trabajo"];
    const x0 = 180, cw = 30, yh = y + 96, rh = 20;
    R.forEach((r, k) => { const cx = x0 + k * cw + cw / 2; s += t(cx + 4.5, yh - 6, r, { s: 12, rot: -90, c: "tx" }); });
    s += llamada(4, 148, yh - 34) + t(40, yh - 30, "por ramas", { s: 12, c: "tx2" }) + linea(158, yh - 34, 176, yh - 34, "s-u", 1.2);
    A.forEach((a, j) => {
      const yy = yh + j * rh;
      s += t(170, yy + 14.5, a, { s: 12, a: "end" });
      R.forEach((r, k) => s += rect(x0 + k * cw + 2, yy + 2, cw - 4, rh - 4, j % 2 ? "f-h s-u" : "f-l s-u", 2, ' stroke-width=".8"'));
    });
    s += llamada(5, 22, yh + 4 * rh) + t(22, yh + 4 * rh + 28, "por ámbitos", { s: 12, c: "tx2" });
    return svg(W, yh + 8 * rh + 10, "Los sindicatos", "Tres funciones: negociar convenios colectivos, promover elecciones de delegados de personal y comités de empresa, y, los más representativos, representar a los trabajadores ante las Administraciones públicas. Debajo, la organización como una tabla: en columnas, las ramas de producción (enseñanza, metal, transportes, sanidad, comercio); en filas, los ámbitos territoriales (estatal, autonómico, provincial, interprovincial, regional, local, de empresa y de centro de trabajo).", s);
  });

  /* ---------- c9 · Tabla 10.11: los representantes unitarios ---------- */
  lam({ id: "representantes", c: 9, titulo: "Características de los representantes de las personas trabajadoras", diapos: "Diapositiva 10", tipo: "Esquema", sustituye: ["img/d010-2.jpg"],
    leyenda: ["Delegados de personal: son los representantes de las personas trabajadoras en aquellas empresas o centros de trabajo cuyo número de personas sea superior a diez e inferior a cincuenta. En las empresas con plantillas de entre seis y diez personas trabajadoras se puede elegir un delegado de personal. Para ello es necesario que la plantilla de la empresa, reunida en asamblea, lo decida por mayoría. Se eligen por votación personal, directa, libre y secreta. Su mandato dura cuatro años.",
      "Comité de empresa: es el órgano de representación colegiado de la plantilla en las empresas o centros de trabajo cuyo número de personas sea de cincuenta o más. El número de miembros del comité de empresa dependerá del número de personas trabajadoras, según figura en la Tabla 10.12.",
      "Funciones: vigilar el cumplimiento de las normas laborales y de las condiciones de seguridad y salud.",
      "Recibir información sobre la situación económica y de empleo, el absentismo laboral, la seguridad y salud en el trabajo, la igualdad entre hombres y mujeres, y las reglas de los algoritmos y sistemas de inteligencia artificial que se usan para la toma de decisiones.",
      "Emitir informes en caso de expedientes de regulación de empleo, reducciones de jornada, planes de formación, etc.",
      "Garantías: tienen prioridad de permanencia en la empresa respecto de los demás trabajadores, en los supuestos de suspensión o extinción por causas tecnológicas o económicas (despido colectivo).",
      "No pueden ser despedidos ni sancionados por acciones realizadas en el ejercicio de su representación durante el periodo de desarrollo de sus funciones ni durante el año siguiente.",
      "Pueden expresar libremente sus opiniones en materias concernientes a su representación.",
      "Tienen derecho a la apertura de expediente contradictorio previo a cualquier sanción por faltas graves o muy graves.",
      "Disponen de un número de horas semanales retribuidas para el ejercicio de sus funciones (Tabla 10.10)."] }, () => {
    let s = t(40, 16, "Personas trabajadoras de la empresa", { s: 12, c: "tx2" });
    /* tramos de plantilla */
    const T = [[40, 104, "6 a 10", "1, opcional", "f-h s-u", disc], [104, 214, "11 a 49", "Delegados de personal", "f-l s-u", ""], [214, 328, "50 o más", "Comité de empresa", "f-l s-u", ""]];
    for (const [a, b, n, d, c, x] of T) {
      s += rect(a, 26, b - a - 4, 28, c, 4, ' stroke-width="1.4"' + x) + t((a + b - 4) / 2, 45, n, { s: 12.5, c: "tm tb", a: "middle" });
      s += parrafo((a + b - 4) / 2, 72, d, b - a - 8, { s: 12, a: "middle", c: "tx tu tb" }).s;
    }
    s += llamada(1, 126, 112) + linea(40, 100, 210, 100, "s-u", 1.2) + llamada(2, 271, 112) + linea(214, 100, 326, 100, "s-u", 1.2);
    s += circ(62, 156, 21, "f-h s-a", ' stroke-width="2.2"') + t(62, 154, "4", { s: 13, c: "tm tb", a: "middle" }) + t(62, 167, "años", { s: 11.6, c: "tx2", a: "middle" });
    s += parrafo(94, 152, "Votación personal, directa, libre y secreta · mandato de cuatro años", 236, { s: 12, c: "tx2" }).s;
    let y = 196;
    s += t(40, y + 14, "Funciones", { s: 13.5, c: "tx tu tb" }); y += 22;
    ["Vigilar las normas laborales y la seguridad y salud", "Recibir información (economía, empleo, absentismo, igualdad, algoritmos…)", "Emitir informes (regulación de empleo, reducción de jornada, formación…)"].forEach((n, i) => { const r = fila(i + 3, 44, y, 280, n); s += r.s; y += r.h; });
    y += 6; s += t(40, y + 14, "Garantías", { s: 13.5, c: "tx tu tb" }); y += 22;
    ["Prioridad de permanencia en el despido colectivo", "Sin despido ni sanción por su labor, ni el año siguiente", "Libertad de opinión sobre su representación", "Expediente contradictorio antes de sancionar faltas graves o muy graves", "Horas semanales retribuidas para sus funciones"].forEach((n, i) => { const r = fila(i + 6, 44, y, 280, n); s += r.s; y += r.h; });
    return svg(W, y + 8, "Los representantes unitarios", "Una barra con el tamaño de la plantilla: de 6 a 10 personas, un delegado opcional; de 11 a 49, delegados de personal; de 50 en adelante, comité de empresa. Un sello recuerda que se eligen por votación personal, directa, libre y secreta y que el mandato dura cuatro años. Debajo, sus tres funciones y sus cinco garantías.", s);
  });

  b4b(lam);
}
