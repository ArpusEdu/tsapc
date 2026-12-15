/* ipe-tema10 · Repaso 03 · Derechos y obligaciones individuales (diapositiva 8). Lo registra scripts/ilus/ipe-tema10.mjs.
   La profe pide entender, no memorizar la explicación («Sólo negrita»): en la lámina van solo los nombres; la explicación
   de cada uno, entera, en la leyenda. */
import { svg, t, linea, camino, poli, llamada } from "./lib.mjs";
import { parrafo } from "./ipe.mjs";

const W = 340;

export default function (lam) {
  lam({ id: "derechos-obligaciones", c: 7, titulo: "Derechos y obligaciones individuales de las personas trabajadoras", diapos: "Diapositiva 8", tipo: "Esquema", sustituye: ["img/d008-1.jpg", "img/d008-2.jpg"],
    leyenda: ["Ocupación efectiva del puesto de trabajo: la empresa está obligada a no obstaculizar las obligaciones de la persona trabajadora, a darle funciones propias de su grupo profesional y los medios para desarrollar su actividad.",
      "Libre elección de profesión u oficio: las personas pueden desarrollar el trabajo que consideren, siempre dentro de sus posibilidades y los requisitos legales que existen para poder ejercerlos.",
      "Promoción y formación profesional en el trabajo: es el derecho al ascenso y a la adaptación de la jornada con el fin de asistir a cursos y obtener permisos para la realización de exámenes.",
      "Integridad física y adecuada política de protección y seguridad: la empresa velará por la salud e integridad de las personas trabajadoras adoptando las oportunas medidas de seguridad y salud en el trabajo.",
      "Derecho a la desconexión digital: las personas tienen derecho a la desconexión digital cuando termina su jornada laboral.",
      "Respeto a la intimidad y protección frente a las ofensas verbales, físicas o sexuales: no se permiten intromisiones de la empresa en la vida privada de los empleados y empleadas. Este derecho se extiende al uso de los dispositivos digitales puestos a su disposición por el empleador y comprende también la protección frente a ofensas verbales y sexuales por parte de la empresa.",
      "Percepción puntual del salario: el salario pactado se percibirá con la periodicidad acordada, nunca superior a un mes.",
      "Ejercicio individual de las acciones derivadas del contrato de trabajo: el personal podrá reclamar judicialmente el respeto a los derechos derivados de su contrato de trabajo.",
      "Igualdad y no discriminación: las personas trabajadoras no pueden ser discriminadas por razón de edad, sexo, estado civil, raza, condición social, ideas religiosas y políticas o afiliación a un sindicato.",
      "Derecho de resistencia: sus principales manifestaciones se encuentran en las órdenes ilegales de la empresa y aquellas que ponen en peligro la vida y la integridad física de la persona.",
      "Otros que se deriven del contrato de trabajo: toda persona tiene derecho al descanso diario, semanal y anual, a la jornada de trabajo y retribución pactada, etc.",
      "Obligación: cumplir las obligaciones del puesto de trabajo. El personal deberá desempeñar las tareas del puesto para el que ha sido contratado con la diligencia exigida a cualquier profesional.",
      "Obligación: observar las medidas de prevención de riesgos laborales. Cada persona trabajadora debe velar por su seguridad y salud en el trabajo mediante el cumplimiento de las medidas de prevención y protección.",
      "Obligación: cumplir las órdenes e instrucciones de la empresa. Se deben acatar las órdenes de la empresa, ya que se trata de un trabajo subordinado, salvo en los casos en que se reconozca el derecho a la resistencia.",
      "Obligación: contribuir a la mejora de la productividad en la empresa. El personal está obligado a colaborar con la empresa, para que su trabajo sea lo más productivo posible.",
      "Obligación: no competir con la actividad de la empresa. Se prohíbe la competencia desleal con la empresa, la aceptación de sobornos y la divulgación de secretos.",
      "Obligación: las que se deriven del contrato. Se deben cumplir los pactos establecidos (permanencia, confidencialidad, etc.)."] }, () => {
    const D = ["Ocupación efectiva", "Libre elección de profesión", "Promoción y formación", "Integridad física y seguridad", "Desconexión digital", "Intimidad y protección frente a ofensas",
      "Percepción puntual del salario", "Acciones derivadas del contrato", "Igualdad y no discriminación", "Derecho de resistencia", "Otros del contrato"];
    const O = ["Cumplir las obligaciones del puesto", "Medidas de prevención de riesgos", "Cumplir órdenes e instrucciones", "Mejora de la productividad", "No competir con la empresa", "Las que se deriven del contrato"];
    /* balanza en equilibrio: Estatuto de los Trabajadores */
    let s = linea(170, 26, 170, 82, "s-k2", 2.4) + poli([[158, 92], [182, 92], [170, 80]], "f-k2") + linea(70, 28, 270, 28, "s-u", 3);
    for (const [x, c] of [[80, "s-u"], [260, "s-c"]]) s += linea(x, 28, x - 30, 52, "s-k3", 1) + linea(x, 28, x + 30, 52, "s-k3", 1) + camino(`M${x - 36} 52 a36 12 0 0 0 72 0 z`, "f-l " + c, 1.6);
    s += t(80, 86, "Derechos · 11", { s: 13, c: "tx tu tb", a: "middle" }) + t(260, 86, "Obligaciones · 6", { s: 13, c: "tx tb", a: "middle" });
    s += t(170, 16, "Estatuto de los Trabajadores", { s: 12, c: "tx2", a: "middle" });
    const columna = (lista, x, n0) => {
      let y = 108;
      lista.forEach((n, i) => {
        const p = parrafo(x + 30, 0, n, 122, { s: 12.5 }), h = Math.max(30, p.h + 10);
        s += parrafo(x + 30, y + h / 2 + 4.5 - (p.n - 1) * 8, n, 122, { s: 12.5 }).s + llamada(n0 + i, x + 12, y + h / 2);
        y += h + 2;
      });
      return y;
    };
    const h1 = columna(D, 12, 1), h2 = columna(O, 180, 12);
    s += linea(170, 102, 170, Math.max(h1, h2), "s-k3", 1, ' stroke-dasharray="3 4"');
    return svg(W, Math.max(h1, h2) + 6, "Derechos y obligaciones", "Una balanza en equilibrio, el Estatuto de los Trabajadores: en un platillo los 11 derechos individuales y en el otro las 6 obligaciones. Debajo, dos columnas con sus nombres. Derechos: ocupación efectiva, libre elección de profesión, promoción y formación, integridad física y seguridad, desconexión digital, intimidad y protección frente a ofensas, percepción puntual del salario, acciones derivadas del contrato, igualdad y no discriminación, derecho de resistencia y otros del contrato. Obligaciones: cumplir las del puesto, las medidas de prevención, las órdenes e instrucciones, mejorar la productividad, no competir con la empresa y las que se deriven del contrato.", s);
  });
}
