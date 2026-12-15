/* ipe-tema10 · Repaso 04, diapositivas 11 a 13 (la profe: «ESQUEMAS Y TABLAS SI!»). Lo registra ipe-tema10-b4.mjs. */
import { svg, t, linea, camino, rect, circ, flecha, llamada, disc } from "./lib.mjs";
import { parrafo, tarjeta } from "./ipe.mjs";

const W = 340;
/* tarjeta con su llamada dentro, a la izquierda */
const conLlamada = (n, x, y, w, txt, o = {}) => { const r = tarjeta(x, y, w, txt, { ...o, izq: 26 }); return { s: r.s + llamada(n, x + 18, y + r.h / 2), h: r.h }; };

export default function (lam) {
  /* ---------- c10 · Tabla 10.12: número de representantes ---------- */
  lam({ id: "num-representantes", c: 10, titulo: "Número de representantes según el número de personas trabajadoras", diapos: "Diapositiva 11", tipo: "Esquema", sustituye: ["img/d011-1.jpg"],
    leyenda: ["Delegados y delegadas de personal: de 6 a 10 personas trabajadoras, 1 (opcional); de 11 a 30, 1; de 31 a 49, 3.",
      "Comité de empresa: de 50 a 100 personas trabajadoras, 5 integrantes; de 101 a 250, 9; de 251 a 500, 13; de 501 a 750, 17; de 751 a 1000, 21.",
      "De 6 a 10 personas el delegado es opcional: lo decide la plantilla reunida en asamblea, por mayoría.",
      "De 1001 en adelante: 2 por cada 1000 o fracción, con un máximo de 75."] }, () => {
    const u = 7.2, x0 = 122;
    let s = "", y = 10;
    const fila = (lab, v, o = {}) => {
      s += t(114, y + 15, lab, { s: 12.5, c: "tm", a: "end" });
      s += rect(x0, y + 3, v * u, 16, o.op ? "f-h s-u" : "f-u", 2, o.op ? ' stroke-width="1.4"' + disc : "");
      s += t(x0 + v * u + 6, y + 15.5, o.txt || String(v), { s: 12.5, c: "tm tb" });
      if (o.mas) s += t(304, y + 15.5, "+4", { s: 12, c: "tm tu" });
      const m = y + 11; y += 24; return m;
    };
    s += t(48, y + 13, "Delegados de personal", { s: 13.5, c: "tx tu tb" }) + llamada(1, 26, y + 9); y += 24;
    const op = fila("6 a 10", 1, { op: true, txt: "1 (opcional)" });
    s += llamada(3, 252, op);
    fila("11 a 30", 1); fila("31 a 49", 3);
    y += 10; s += t(48, y + 13, "Comité de empresa", { s: 13.5, c: "tx tu tb" }) + llamada(2, 26, y + 9); y += 24;
    fila("50 a 100", 5); fila("101 a 250", 9, { mas: true }); fila("251 a 500", 13, { mas: true }); fila("501 a 750", 17, { mas: true }); fila("751 a 1000", 21, { mas: true });
    s += t(114, y + 15, "1001 o más", { s: 12.5, c: "tm", a: "end" });
    s += rect(x0, y + 3, 150, 16, "f-a") + camino(`M${x0 + 150} ${y + 3} l6 4 l-6 4 l6 4 l-6 4`, "s-a", 1.6);
    s += llamada(4, 298, y + 11);
    s += parrafo(x0, y + 38, "2 por cada 1000 o fracción, máximo 75", 200, { s: 12.5, c: "tx tb" }).s;
    y += 54;
    return svg(W, y + 8, "Número de representantes", "Gráfico de barras con el número de representantes. Delegados de personal: de 6 a 10 personas, 1 opcional; de 11 a 30, 1; de 31 a 49, 3. Comité de empresa: de 50 a 100, 5; de 101 a 250, 9; de 251 a 500, 13; de 501 a 750, 17; de 751 a 1000, 21, cada tramo cuatro más que el anterior; de 1001 en adelante, 2 por cada 1000 o fracción, con un máximo de 75.", s);
  });

  /* ---------- c10 · Fig. 10.5: representación en la empresa + la asamblea ---------- */
  lam({ id: "representacion", c: 10, titulo: "Representación de las personas trabajadoras en la empresa", diapos: "Diapositivas 10 y 11", tipo: "Esquema", sustituye: ["img/d011-2.jpg"],
    leyenda: ["Representación unitaria: representa a todas las personas trabajadoras de la empresa, con independencia de si están afiliadas a un sindicato o no.",
      "Delegados de personal.",
      "Comités de empresa.",
      "Representación sindical.",
      "Secciones sindicales: el conjunto de personas trabajadoras afiliadas a un sindicato, que pueden constituir dentro de su empresa o centro de trabajo.",
      "Delegados sindicales: las secciones sindicales podrán elegirlos siempre que la empresa tenga más de 250 trabajadores y que el sindicato al que pertenezca dicha sección cuente con representación en el comité de empresa.",
      "La asamblea debe celebrarse fuera del horario laboral (salvo acuerdo con la empresa). La convocatoria se comunicará a la empresa, como mínimo, con cuarenta y ocho horas de antelación. Podrá ser convocada por: el comité de empresa o los delegados de personal; un número de personas trabajadoras no inferior al 33 % de la plantilla."] }, () => {
    let s = "";
    const raiz = tarjeta(14, 10, 312, "Representación de las personas trabajadoras", { caja: "f-l s-u", sw: 2, c: "tx tu tb", a: "middle", s: 13.5 });
    s += raiz.s; const yr = 10 + raiz.h;
    s += linea(89, yr, 89, yr + 14, "s-u", 1.5) + linea(251, yr, 251, yr + 14, "s-u", 1.5) + linea(89, yr, 251, yr, "s-u", 1.5);
    let yl = yr + 14, yd = yr + 14;
    const un = conLlamada(1, 14, yl, 150, "Unitaria", { caja: "f-h s-u", sw: 1.8, c: "tx tu tb", s: 13.5 }); s += un.s; yl += un.h;
    const si = conLlamada(4, 176, yd, 150, "Sindical", { caja: "f-h s-u", sw: 1.8, c: "tx tu tb", s: 13.5 }); s += si.s; yd += si.h;
    for (const [n, txt] of [[2, "Delegados de personal"], [3, "Comités de empresa"]]) { s += flecha(89, yl, 89, yl + 14, "u", 1.4, 7); yl += 14; const r = conLlamada(n, 14, yl, 150, txt, { caja: "f-h s-k3", s: 12.5 }); s += r.s; yl += r.h; }
    for (const [n, txt] of [[5, "Secciones sindicales"], [6, "Delegados sindicales"]]) { s += flecha(251, yd, 251, yd + 14, "u", 1.4, 7); yd += 14; const r = conLlamada(n, 176, yd, 150, txt, { caja: "f-h s-k3", s: 12.5 }); s += r.s; yd += r.h; }
    const nota = parrafo(180, yd + 16, "Más de 250 trabajadores y el sindicato en el comité", 146, { s: 12, c: "tx2" });
    s += nota.s;
    let y = Math.max(yl, yd + 6 + nota.h) + 26;
    s += t(14, y, "La asamblea (derecho de reunión)", { s: 13.5, c: "tx tu tb" }); y += 8;
    const as = conLlamada(7, 14, y, 312, "Fuera del horario laboral, salvo acuerdo · aviso a la empresa con 48 h de antelación · la convoca el comité o los delegados, o al menos el 33 % de la plantilla", { caja: "f-h s-a", sw: 1.6, s: 12.5 });
    s += as.s; y += as.h;
    return svg(W, y + 8, "Representación en la empresa", "Árbol de la representación de las personas trabajadoras. Rama unitaria: delegados de personal y comités de empresa. Rama sindical: secciones sindicales y, de ellas, los delegados sindicales, si la empresa tiene más de 250 trabajadores y el sindicato está en el comité. Debajo, la asamblea: fuera del horario laboral salvo acuerdo, aviso con 48 horas, convocada por el comité o los delegados o por al menos el 33 % de la plantilla.", s);
  });

  /* ---------- c11 · Tabla 10.13: el convenio colectivo ---------- */
  lam({ id: "convenio", c: 11, titulo: "Características de los convenios", diapos: "Diapositiva 12", tipo: "Esquema", sustituye: ["img/d012-1.jpg"],
    leyenda: ["Contenido de un convenio colectivo: el ámbito del convenio (a quién se aplica); las materias económicas, como las tablas salariales; las materias laborales, como las modalidades de contratación y su duración, la jornada de trabajo y el descanso, el periodo de prueba, la clasificación profesional, el régimen disciplinario, etc.; las materias asistenciales, como las mejoras voluntarias de la Seguridad Social, y las medidas que favorezcan la igualdad de trato entre las mujeres y los hombres.",
      "Ámbito geográfico: define el territorio de aplicación (provincial, autonómico, nacional, etc.).",
      "Ámbito funcional: marca las actividades empresariales a las que se aplica (hostelería, metal, etc.).",
      "Ámbito temporal: indica el periodo de tiempo durante el cual se aplica o está vigente el convenio. Salvo pacto en contrario, el convenio se prorroga de año en año, si no media una denuncia expresa de las partes. Si durante las negociaciones para la renovación de un convenio no se llega a un acuerdo, se mantiene la vigencia de este.",
      "Ámbito personal: se aplica a las empresas y a las personas trabajadoras.",
      "¿Qué convenio se aplica? En primer lugar, se aplica el convenio colectivo de empresa; si este no existe se aplica, por este orden, el de ámbito provincial, autonómico o nacional correspondiente a la actividad de esa empresa. El convenio colectivo de empresa tendrá prioridad aplicativa en abono de horas extras y trabajo a turnos, horario y distribución del tiempo de trabajo, régimen de trabajo a turnos y planificación de las vacaciones; clasificación profesional; adaptación de las modalidades de contratación a la empresa; medidas para favorecer la conciliación de la vida laboral y familiar.",
      "Denuncia del convenio: la denuncia es la comunicación que una de las partes realiza a la otra para comunicarle, antes de que termine el periodo establecido, que no tiene intención de prorrogar la vigencia del convenio y que quiere negociar uno nuevo. Esta denuncia debe notificarse por escrito y con copia a la autoridad laboral correspondiente. El nuevo convenio derogará en su integridad al anterior, salvo los aspectos que expresamente se mantengan."] }, () => {
    let s = rect(36, 10, 168, 168, "f-h s-u", 4, ' stroke-width="1.6"') + t(48, 32, "Convenio colectivo", { s: 13.5, c: "tx tu tb" });
    ["ámbito", "materias económicas", "materias laborales", "materias asistenciales", "igualdad de trato"].forEach((m, i) => { s += circ(52, 52 + i * 24, 2.5, "f-u") + t(60, 56 + i * 24, m, { s: 12, c: "tx2" }); });
    s += llamada(1, 22, 94);
    ["geográfico", "funcional", "temporal", "personal"].forEach((m, i) => {
      const y = 18 + i * 40;
      s += rect(208, y, 122, 32, "f-l s-u", 4, ' stroke-width="1.2"') + t(246, y + 20.5, m, { s: 12.5, c: "tx tb" }) + llamada(i + 2, 228, y + 16);
    });
    s += t(214, 196, "Ámbitos", { s: 12, c: "tx2" });
    let y = 214;
    s += t(36, y, "¿Qué convenio se aplica?", { s: 13.5, c: "tx tu tb" }) + llamada(6, 22, y + 30); y += 10;
    const a = tarjeta(44, y, 108, "1.º De empresa", { caja: "f-l s-u", sw: 1.8, s: 12.5, c: "tx tb", a: "middle" });
    const b = tarjeta(174, y, 156, "2.º Si no existe: provincial, autonómico o nacional", { caja: "f-h s-k3", s: 12, a: "middle" });
    s += a.s + b.s + flecha(154, y + a.h / 2, 172, y + a.h / 2, "u", 1.5, 7);
    y += Math.max(a.h, b.h) + 26;
    s += t(36, y, "Vigencia y denuncia", { s: 13.5, c: "tx tu tb" }); y += 12;
    /* sin denuncia: se prorroga de año en año */
    s += rect(44, y, 110, 22, "f-l s-u", 3) + t(99, y + 15.5, "vigencia", { s: 12, a: "middle" });
    [0, 1].forEach((k) => s += rect(158 + k * 58, y, 54, 22, "f-h s-u", 3, disc) + t(185 + k * 58, y + 15.5, "+1 año", { s: 12, c: "tm", a: "middle" }));
    s += t(278, y + 15.5, "…", { s: 13 }) + t(44, y + 38, "Sin denuncia: se prorroga de año en año", { s: 12, c: "tx2" });
    y += 56;
    /* con denuncia: negociación (sigue vigente) y nuevo convenio */
    s += rect(44, y, 110, 22, "f-l s-u", 3) + t(92, y + 15.5, "vigencia", { s: 12, a: "middle" });
    s += circ(140, y + 11, 10, "f-h s-a", ' stroke-width="2"') + t(140, y + 15.5, "D", { s: 12, c: "tm tb", a: "middle" });
    s += rect(158, y, 84, 22, "f-h s-u", 3, ' stroke-dasharray="2 2"') + t(200, y + 15.5, "negocian", { s: 12, a: "middle" });
    s += rect(246, y, 84, 22, "f-l s-u", 3, ' stroke-width="2"') + t(288, y + 15.5, "nuevo", { s: 12, c: "tx tu tb", a: "middle" });
    s += llamada(7, 22, y + 11);
    s += parrafo(44, y + 40, "Denuncia por escrito, antes del fin; mientras se negocia, sigue vigente", 200, { s: 12, c: "tx2" }).s;
    y += 74;
    return svg(W, y, "El convenio colectivo", "Un documento, el convenio colectivo, con su contenido (ámbito, materias económicas, laborales y asistenciales, igualdad de trato) y cuatro pestañas para sus ámbitos: geográfico, funcional, temporal y personal. Debajo, qué convenio se aplica: primero el de empresa; si no existe, el provincial, autonómico o nacional. Al final, dos líneas de tiempo: sin denuncia, el convenio se prorroga de año en año; con denuncia por escrito antes del fin, se negocia, sigue vigente mientras tanto y el nuevo convenio sustituye al anterior.", s);
  });

  /* ---------- c12 · la huelga (texto de la profe, diapositiva sin imagen) ---------- */
  lam({ id: "huelga", c: 12, titulo: "La huelga: procedimiento y efectos", diapos: "Diapositiva 13", tipo: "Esquema", sustituye: [],
    leyenda: ["Declaración de la huelga: ha de ser declarada por los delegados de personal, el comité de empresa, las personas trabajadoras de una empresa (mayoría absoluta) o los sindicatos.",
      "Comunicación de la huelga: debe comunicarse a la Eª y autoridad laboral con 5 días de antelación, y 10 si se trata de una huelga en servicios esenciales para la comunidad.",
      "Comité de huelga: desarrollan las negociaciones para poner fin a la huelga (obligatorio negociar de buena fe).",
      "Suspensión del contrato de trabajo. No se percibe salario. Por cada día de huelga se descuenta el salario de la jornada y la parte proporcional de las pagas extra y de la retribución correspondiente al descanso semanal y a los días festivos.",
      "Situación de alta especial en la SS. No se cotiza y no se tiene derecho a la prestación por IT ni por desempleo durante la huelga. Se mantiene el derecho a la asistencia sanitaria.",
      "Huelga ilegal: políticas, solidarias, novatorias (cuando pretenden modificar el convenio vigente) y no siguen el procedimiento legal."] }, () => {
    let s = "", y = 10;
    [["Declaración", "delegados, comité, la plantilla por mayoría absoluta o los sindicatos"], ["Comunicación", "a la empresa y a la autoridad laboral"], ["Comité de huelga", "negocia de buena fe para ponerle fin"]].forEach(([n, d], i) => {
      const r = tarjeta(44, y, 284, n + ": " + d, { caja: i === 1 ? "f-l s-u" : "f-h s-u", sw: 1.4, s: 12.5 });
      s += r.s + llamada(i + 1, 22, y + r.h / 2);
      if (i === 1) {
        /* eje de días antes de la huelga */
        const ya = y + r.h + 30;
        s += linea(60, ya, 316, ya, "s-k2", 1.4);
        for (const [x, l, c] of [[76, "10 días antes", "a"], [196, "5 días antes", "u"], [304, "Huelga", "u"]]) s += linea(x, ya - 6, x, ya + 6, "s-" + c, 2.4) + t(x, ya + 22, l, { s: 12, c: x === 304 ? "tx tb" : "tm", a: "middle" });
        s += t(76, ya - 12, "servicios esenciales", { s: 12, c: "tx2", a: "middle" }) + t(196, ya - 12, "regla general", { s: 12, c: "tx2", a: "middle" });
        y = ya + 34;
      } else y += r.h;
      if (i < 2) { s += flecha(186, y + 2, 186, y + 14, "u", 1.4, 7); y += 16; }
    });
    y += 18;
    s += t(44, y, "Efectos", { s: 13.5, c: "tx tu tb" }); y += 8;
    for (const [n, txt] of [[4, "Contrato en suspenso: sin salario ese día, ni su parte de pagas extra, descanso semanal y festivos"], [5, "Alta especial en la Seguridad Social: no se cotiza, sin IT ni desempleo; sí asistencia sanitaria"]]) {
      const r = tarjeta(44, y, 284, txt, { caja: "f-h s-c", sw: 1.6, s: 12.5 }); s += r.s + llamada(n, 22, y + r.h / 2); y += r.h + 8;
    }
    y += 6;
    const il = tarjeta(44, y, 284, "Ilegal: políticas, solidarias, novatorias o fuera del procedimiento", { caja: "f-h s-k2", extra: disc, s: 12.5 });
    s += il.s + llamada(6, 22, y + il.h / 2); y += il.h;
    return svg(W, y + 8, "La huelga", "Tres pasos: declaración (delegados, comité, la plantilla por mayoría absoluta o los sindicatos), comunicación a la empresa y a la autoridad laboral, con un eje que marca 5 días de antelación o 10 en servicios esenciales, y comité de huelga, que negocia de buena fe. Debajo, los efectos: el contrato queda en suspenso y no se cobra; alta especial en la Seguridad Social, sin cotizar, sin IT ni desempleo, pero con asistencia sanitaria. Al final, las huelgas ilegales.", s);
  });
}
