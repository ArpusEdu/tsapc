/* ipe-tema11 · Repasos 02 y 03 · Las modalidades del contrato y los casos (diapositivas 7–12). Lo registra scripts/ilus/ipe-tema11.mjs.
   Barras de duración sobre una línea de tiempo; acento = indefinido, contra = temporal y formativo. */
import { svg, t, linea, camino, rect, flecha, llamada, disc } from "./lib.mjs";
import { parrafo, tarjeta } from "./ipe.mjs";

const W = 340;

export default function (lam) {
  /* ---------- c7 · las modalidades de un vistazo ---------- */
  lam({ id: "modalidades", c: 7, titulo: "Las modalidades de un vistazo", diapos: "Diapositiva 7", tipo: "Esquema", sustituye: [],
    leyenda: ["Indefinido ordinario: la empresa cubre una necesidad estable y continuada. El contrato no fija una fecha de fin.",
      "Fijo-discontinuo: también es indefinido. Se utiliza, entre otros supuestos, para trabajos estacionales o intermitentes.",
      "Duración determinada: permite cubrir una causa temporal concreta: circunstancias de la producción o sustitución.",
      "Formativos: la finalidad es combinar trabajo y formación, o adquirir práctica profesional después de titularse."] }, () => {
    const x0 = 44, x1 = 318;
    let s = "", y = 10;
    const fila = (n, titulo, sub, dib) => { s += t(x0, y + 13, titulo, { s: 13, c: "tx tb" }) + t(x0, y + 29, sub, { s: 12, c: "tx2" }); s += dib(y + 38) + llamada(n, 22, y + 26); y += 66; };
    fila(1, "Indefinido ordinario", "necesidad estable; sin fecha de fin", (yb) => rect(x0, yb, x1 - x0 - 10, 14, "f-a", 3) + flecha(x1 - 12, yb + 7, x1 + 4, yb + 7, "a", 2.4, 10));
    fila(2, "Fijo-discontinuo", "indefinido; por temporadas o intermitente", (yb) => linea(x0, yb + 7, x1 - 8, yb + 7, "s-a", 2, ' stroke-dasharray="3 3"') + flecha(x1 - 12, yb + 7, x1 + 4, yb + 7, "a", 2, 10) + [0, 1, 2].map((k) => rect(x0 + 16 + k * 92, yb, 52, 14, "f-a", 3)).join(""));
    fila(3, "Duración determinada", "causa temporal: producción o sustitución", (yb) => rect(x0, yb, 140, 14, "f-c", 3) + linea(x0 + 142, yb - 4, x0 + 142, yb + 18, "s-k", 2.4) + t(x0 + 150, yb + 12, "fin", { s: 12, c: "tx2" }));
    fila(4, "Formativos", "trabajo y formación, o práctica tras titularse", (yb) => rect(x0, yb, 190, 14, "f-h s-c", 3, ' stroke-width="1.8"') + [0, 1, 2, 3, 4, 5].map((k) => rect(x0 + 6 + k * 31, yb + 4, 18, 6, "f-c", 1)).join("") + linea(x0 + 192, yb - 4, x0 + 192, yb + 18, "s-k", 2.4) + t(x0 + 200, yb + 12, "fin", { s: 12, c: "tx2" }));
    s += flecha(x0, y + 4, x1, y + 4, "k2", 1.2, 7) + t(x1, y + 22, "tiempo", { s: 12, c: "tx2", a: "end" });
    return svg(W, y + 30, "Las modalidades del contrato", "Cuatro barras sobre una línea de tiempo. Indefinido ordinario: una barra que sigue sin fin. Fijo-discontinuo: también sin fin, pero con tramos de actividad separados por pausas. Duración determinada: una barra con final, por una causa temporal (producción o sustitución). Formativos: una barra con final que combina trabajo y formación.", s);
  });

  /* ---------- c9 · los contratos temporales a escala ---------- */
  lam({ id: "temporales", c: 9, titulo: "Los contratos temporales: causas y plazos", diapos: "Diapositiva 9", tipo: "Esquema", sustituye: [],
    leyenda: ["Producción ocasional e imprevisible: pico imprevisto u oscilación temporal de plantilla, incluidas las vacaciones. Hasta 6 meses, ampliables por convenio sectorial hasta 1 año.",
      "Producción ocasional y previsible: necesidad puntual, breve y delimitada. Regla general: hasta 90 días no continuados por empresa y año natural. En el sector agrario y agroalimentario, 120 días.",
      "Sustitución: reserva de puesto, cobertura de una reducción de jornada o de una vacante durante la selección para un puesto fijo. En selección, máximo general de 3 meses o plazo inferior del convenio.",
      "Causa y duración: el contrato debe identificar la causa concreta y su relación con la duración prevista. Si se sustituye a una persona, se identifica a quién y por qué."] }, () => {
    const x0 = 44, k = 23;
    let s = "", y = 10;
    const cab = (n, a, b) => { s += t(x0, y + 13, a, { s: 13, c: "tx tb" }) + parrafo(x0, y + 29, b, 284, { s: 12, c: "tx2" }).s + llamada(n, 22, y + 22); };
    cab(1, "Producción imprevisible", "hasta 6 meses; por convenio sectorial, hasta 1 año"); y += 54;
    s += rect(x0, y, 6 * k, 16, "f-c", 3) + rect(x0 + 6 * k, y, 6 * k, 16, "f-h s-c", 3, ' stroke-width="1.4"' + disc); y += 34;
    cab(2, "Producción previsible", "hasta 90 días no continuados al año (agrario: 120)"); y += 54;
    s += rect(x0, y, 12 * k, 16, "f-h s-k3", 3, ' stroke-width="1"');
    for (const [a, d] of [[0.6, 0.7], [3.2, 0.8], [6.5, 0.5], [9.4, 1]]) s += rect(x0 + a * k, y, d * k, 16, "f-c", 2);
    y += 34;
    cab(3, "Sustitución", "reserva de puesto, reducción de jornada o vacante en selección (máx. 3 meses)"); y += 54;
    s += rect(x0, y, 3 * k, 16, "f-c", 3) + t(x0 + 3 * k + 8, y + 12.5, "en selección: máx. 3 meses", { s: 12, c: "tx2" }); y += 30;
    s += linea(x0, y, x0 + 12 * k, y, "s-k2", 1.2);
    for (let m = 0; m <= 12; m += 3) s += linea(x0 + m * k, y - 4, x0 + m * k, y + 4, "s-k2", 1.2) + t(x0 + m * k, y + 18, String(m), { s: 12, c: "tm", a: "middle" });
    s += t(x0 + 12 * k, y + 34, "meses", { s: 12, c: "tx2", a: "end" }); y += 48;
    const c = tarjeta(44, y, 284, "Siempre: la causa concreta y su relación con la duración; si se sustituye, a quién y por qué", { caja: "f-h s-u", sw: 1.6, s: 12.5 });
    s += c.s + llamada(4, 22, y + c.h / 2); y += c.h;
    return svg(W, y + 8, "Los contratos temporales", "Barras a escala de 0 a 12 meses. Producción imprevisible: 6 meses, y una prolongación discontinua hasta 12 si lo amplía el convenio sectorial. Producción previsible: una tira de un año con varios días sueltos, no seguidos, hasta 90 en total (120 en el sector agrario). Sustitución: por reserva de puesto, reducción de jornada o vacante; en selección, como máximo 3 meses. Debajo: el contrato siempre dice la causa concreta y su relación con la duración.", s);
  });

  /* ---------- c10 · los contratos formativos ---------- */
  lam({ id: "formativos", c: 10, titulo: "Los contratos formativos", diapos: "Diapositiva 10", tipo: "Esquema", sustituye: [],
    leyenda: ["Formación en alternancia: combina trabajo remunerado y formación. Regla general: de 3 meses a 2 años. Sin periodo de prueba.",
      "El trabajo efectivo ocupa como máximo el 65 % de la jornada de referencia el primer año y el 85 % el segundo.",
      "Obtención de práctica profesional: para quien ya tiene la titulación exigida. Dentro de los 3 años posteriores a terminar los estudios (5 si tiene discapacidad).",
      "Práctica profesional, regla general: de 6 meses a 1 año. Prueba máxima de 1 mes, salvo que el convenio fije menos.",
      "En ambos: contrato por escrito, plan formativo individual y tutorización. En práctica profesional, el puesto permite aplicar la formación adquirida."] }, () => {
    const x0 = 44, a = 136;
    let s = t(x0, 22, "Formación en alternancia", { s: 13.5, c: "tx tu tb" }), y = 32;
    s += t(x0, y + 12, "de 3 meses a 2 años", { s: 12, c: "tx2" }) + llamada(1, 22, y + 8); y += 20;
    s += rect(x0 + a / 4, y, a * 2 - a / 4, 10, "f-h s-c", 3, ' stroke-width="1.4"') + linea(x0, y + 5, x0 + a / 4, y + 5, "s-k3", 1, disc);
    s += t(x0 + a / 4, y + 26, "sin periodo de prueba", { s: 12, c: "tx tb" }); y += 40;
    s += t(x0, y + 12, "trabajo efectivo, máximo de la jornada", { s: 12, c: "tx2" }) + llamada(2, 22, y + 22); y += 20;
    for (const [i, p] of [[0, 65], [1, 85]]) {
      const x = x0 + i * a;
      s += rect(x + 2, y, a - 4, 20, "f-h s-k3", 2, ' stroke-width="1"') + rect(x + 2, y, (a - 4) * p / 100, 20, "f-c", 2) + t(x + 8, y + 36, (i ? "2.º año: " : "1.er año: ") + p + " %", { s: 12.5, c: "tm tb" });
    }
    y += 70;
    s += t(x0, y, "Obtención de práctica profesional", { s: 13.5, c: "tx tu tb" }); y += 10;
    const k = 54;
    s += t(x0, y + 12, "plazo desde que terminas los estudios", { s: 12, c: "tx2" }) + llamada(3, 22, y + 18); y += 20;
    s += rect(x0, y, 3 * k, 16, "f-a", 3) + rect(x0 + 3 * k, y, 2 * k, 16, "f-h s-a", 3, ' stroke-width="1.4"' + disc);
    s += t(x0 + 3 * k - 4, y + 32, "3 años", { s: 12, c: "tm tb", a: "end" }) + t(x0 + 5 * k, y + 32, "5 con discapacidad", { s: 12, c: "tx2", a: "end" }); y += 48;
    s += t(x0, y + 12, "duración: de 6 meses a 1 año · prueba: máx. 1 mes", { s: 12, c: "tx2" }) + llamada(4, 22, y + 8); y += 20;
    s += linea(x0, y + 5, x0 + 60, y + 5, "s-k3", 1, disc) + rect(x0 + 60, y, 60, 10, "f-c", 3) + t(x0 + 128, y + 10, "6 a 12 meses", { s: 12, c: "tm" }); y += 28;
    const c = tarjeta(44, y, 284, "En ambos: por escrito, con plan formativo individual y tutorización", { caja: "f-l s-u", sw: 1.6, s: 12.5 });
    s += c.s + llamada(5, 22, y + c.h / 2); y += c.h;
    return svg(W, y + 8, "Los contratos formativos", "Formación en alternancia: una barra de 3 meses a 2 años, y dos barras de jornada que muestran el trabajo efectivo máximo, 65 % el primer año y 85 % el segundo. Obtención de práctica profesional: el plazo para firmarlo, 3 años desde que terminan los estudios (5 con discapacidad), y su duración, de 6 meses a 1 año, con prueba de 1 mes como máximo. En ambos: por escrito, con plan formativo individual y tutorización.", s);
  });

  /* ---------- c12 · ¿qué contrato encaja? (criterios, sin resolver los casos) ---------- */
  lam({ id: "decision", c: 12, titulo: "Cómo decidir qué contrato encaja", diapos: "Diapositiva 12", tipo: "Esquema", sustituye: [],
    leyenda: ["¿Combina trabajo remunerado y formación, o busca práctica profesional tras titularse? Contrato formativo (formación en alternancia u obtención de práctica profesional).",
      "¿Hay que sustituir a alguien: reserva de puesto, reducción de jornada o vacante durante la selección? Duración determinada por sustitución.",
      "¿Hay una causa temporal de la producción: pico imprevisto u oscilación, o necesidad puntual, breve y delimitada? Duración determinada por circunstancias de la producción (ocasional e imprevisible, u ocasional y previsible).",
      "Si la necesidad es estable y continuada: ¿es estacional o se repite de forma intermitente? Sí, fijo-discontinuo (también indefinido). No, indefinido ordinario.",
      "¿Se trabajan menos horas que en un puesto comparable a tiempo completo? Jornada a tiempo parcial, que puede combinarse con la modalidad (por ejemplo, con un indefinido ordinario)."] }, () => {
    let s = "", y = 10;
    const Q = [["¿Combina trabajo y formación, o es práctica tras titularse?", "Formativo"], ["¿Sustituye a alguien (reserva de puesto, reducción de jornada, vacante en selección)?", "Sustitución"],
      ["¿Pico imprevisto o necesidad puntual y breve?", "Circunstancias de la producción"], ["Necesidad estable: ¿estacional o intermitente?", "Fijo-discontinuo"]];
    Q.forEach(([q, r], i) => {
      const p = tarjeta(44, y, 284, q, { caja: "f-h s-u", sw: 1.6, s: 12.5 });
      s += p.s + llamada(i + 1, 22, y + p.h / 2); y += p.h + 8;
      s += t(150, y + 18, "Sí", { s: 12, c: "tx tb", a: "end" }) + flecha(154, y + 14, 172, y + 14, "c", 1.6, 7);
      const rr = tarjeta(176, y, 152, r, { caja: i === 3 ? "f-l s-a" : "f-l s-c", sw: 1.8, s: 12.5, c: "tx tb", a: "middle" });
      s += rr.s;
      if (i < 3) { s += t(70, y + 18, "No", { s: 12, c: "tx tb" }) + flecha(60, y + 2, 60, y + rr.h + 10, "k2", 1.6, 7); y += rr.h + 12; }
      else { y += rr.h + 6; s += t(150, y + 18, "No", { s: 12, c: "tx tb", a: "end" }) + flecha(154, y + 14, 172, y + 14, "a", 1.6, 7); const io = tarjeta(176, y, 152, "Indefinido ordinario", { caja: "f-l s-a", sw: 1.8, s: 12.5, c: "tx tb", a: "middle" }); s += io.s; y += io.h; }
    });
    y += 18;
    const pc = tarjeta(44, y, 284, "Además: ¿menos horas que a tiempo completo? Tiempo parcial, combinable con la modalidad", { caja: "f-h s-k2", extra: disc, s: 12.5 });
    s += pc.s + llamada(5, 22, y + pc.h / 2); y += pc.h;
    return svg(W, y + 8, "Qué contrato encaja", "Árbol de preguntas de arriba abajo. ¿Combina trabajo y formación o es práctica tras titularse? Sí: formativo. Si no, ¿sustituye a alguien? Sí: sustitución. Si no, ¿hay un pico imprevisto o una necesidad puntual y breve? Sí: circunstancias de la producción. Si no, la necesidad es estable: si es estacional o intermitente, fijo-discontinuo; si no, indefinido ordinario. Aparte: si se trabajan menos horas que a tiempo completo, tiempo parcial, que se combina con la modalidad.", s);
  });
}
