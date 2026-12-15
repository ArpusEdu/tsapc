/* ipe-tema10 · Repaso 01 · El trabajo y el derecho laboral (diapositivas 2–4). Lo registra scripts/ilus/ipe-tema10.mjs. */
import { svg, t, linea, camino, rect, circ, elipse, flecha, llamada, disc } from "./lib.mjs";
import { parrafo, tarjeta, ancho } from "./ipe.mjs";

const W = 340;

export default function (lam) {
  /* ---------- c1 · Fig. 10.1: evolución del trabajo ---------- */
  lam({ id: "evolucion", c: 1, titulo: "Evolución del trabajo a lo largo de la historia", diapos: "Diapositiva 2", tipo: "Esquema", sustituye: ["img/d002-1.jpg"],
    leyenda: ["Esclavitud (Roma): significaba el derecho de propiedad de una persona sobre otra.",
      "Servidumbre (Edad Media): consistía en el sometimiento del campesinado al señor a cambio de protección.",
      "Trabajo gremial: los aprendices aprendían un oficio de un maestro a cambio de alojamiento y manutención, hasta llegar a la categoría de oficial y, posteriormente, a la de maestro.",
      "Trabajo asalariado, libre, dependiente y por cuenta ajena."] }, () => {
    const E = [["Esclavitud", "Roma"], ["Servidumbre", "Edad Media"], ["Trabajo gremial", "aprendiz, oficial, maestro"], ["Trabajo asalariado", "libre, dependiente y por cuenta ajena"]];
    let s = linea(52, 44, 52, 44 + 3 * 80, "s-u", 2);
    E.forEach(([n, d], i) => {
      const y = 14 + i * 80, cy = y + 30;
      if (i < 3) s += flecha(52, cy + 12, 52, cy + 66, "u", 2, 8);
      s += circ(52, cy, 6, i === 3 ? "f-u" : "f-h s-u", ' stroke-width="2"');
      s += rect(70, y, 256, i === 3 ? 72 : 60, i === 3 ? "f-l s-u" : "f-h s-k3", 6, ' stroke-width="' + (i === 3 ? 2 : 1.2) + '"');
      s += t(82, y + 24, n, { s: 14.5, c: "tx tb" });
      s += parrafo(82, y + 43, d, 198, { s: 12.5, c: "tx2" }).s;
      s += llamada(i + 1, 24, cy);
      const ix = 300, iy = y + 30;
      if (i === 0) s += elipse(ix - 7, iy, 9, 6, "sin s-k2", ' stroke-width="2.2"') + elipse(ix + 7, iy, 9, 6, "sin s-k2", ' stroke-width="2.2"');
      if (i === 1) s += camino(`M${ix} ${iy - 13} L${ix + 11} ${iy - 8} V${iy + 1} Q${ix + 11} ${iy + 10} ${ix} ${iy + 14} Q${ix - 11} ${iy + 10} ${ix - 11} ${iy + 1} V${iy - 8} Z`, "sin s-k2", 2);
      if (i === 2) s += rect(ix - 13, iy + 4, 8, 8, "f-k3") + rect(ix - 4, iy - 3, 8, 15, "f-k3") + rect(ix + 5, iy - 10, 8, 22, "f-u");
      if (i === 3) s += rect(ix - 9, iy - 13, 18, 24, "f-h s-u", 2, ' stroke-width="1.6"') + linea(ix - 5, iy - 6, ix + 5, iy - 6, "s-u", 1.2) + linea(ix - 5, iy - 1, ix + 5, iy - 1, "s-u", 1.2) + linea(ix - 5, iy + 4, ix + 2, iy + 4, "s-u", 1.2);
    });
    return svg(W, 350, "Evolución del trabajo", "Línea del tiempo de arriba abajo: esclavitud en Roma, servidumbre en la Edad Media, trabajo gremial con aprendiz, oficial y maestro, y, al final, el trabajo asalariado, libre, dependiente y por cuenta ajena, que es el que regula el derecho laboral.", s);
  });

  /* ---------- c1 · definición y Fig. 10.2: instrumentos de protección ---------- */
  lam({ id: "derecho-laboral", c: 1, titulo: "El derecho laboral y sus instrumentos de protección", diapos: "Diapositiva 2", tipo: "Esquema", sustituye: ["img/d002-2.jpg", "img/d002-3.jpg"],
    leyenda: ["El derecho del trabajo o derecho laboral es el conjunto de normas que regulan el trabajo prestado de forma personal, voluntaria, por cuenta ajena, retribuida y en relación de dependencia con la empresa.",
      "Establecer las condiciones mínimas de trabajo.",
      "Constituir vías de defensa como el proceso judicial.",
      "Crear organismos para la vigilancia de la normativa, como la Inspección de Trabajo o los tribunales."] }, () => {
    let s = rect(44, 10, 284, 112, "f-l s-u", 8, ' stroke-width="2"');
    s += t(58, 34, "Derecho del trabajo", { s: 15, c: "tx tu tb" }) + t(58, 52, "regula el trabajo prestado de forma:", { s: 12, c: "tx2" });
    const pill = (x, y, txt) => { const w = ancho(txt, 11.6) + 14; return { s: rect(x, y, w, 22, "f-h s-a", 11, ' stroke-width="1.5"') + t(x + w / 2, y + 15.5, txt, { s: 11.6, a: "middle" }), w }; };
    let x = 54; for (const p of ["personal", "voluntaria", "por cuenta ajena"]) { const r = pill(x, 62, p); s += r.s; x += r.w + 6; }
    x = 54; for (const p of ["retribuida", "en relación de dependencia"]) { const r = pill(x, 90, p); s += r.s; x += r.w + 6; }
    s += llamada(1, 24, 66);
    s += t(44, 148, "Instrumentos de protección", { s: 13, c: "tx tb" });
    let y = 158;
    ["Condiciones mínimas de trabajo", "Vías de defensa: el proceso judicial", "Organismos de vigilancia: Inspección de Trabajo, tribunales"].forEach((txt, i) => {
      const r = tarjeta(44, y, 284, txt, { caja: i === 2 ? "f-l s-a" : "f-h s-a", sw: 1.5 });
      s += r.s + llamada(i + 2, 24, y + r.h / 2);
      if (i < 2) s += flecha(186, y + r.h + 1, 186, y + r.h + 15, "a", 2, 7);
      y += r.h + 16;
    });
    return svg(W, y + 2, "El derecho del trabajo", "Recuadro con la definición del derecho del trabajo y sus cinco notas: trabajo personal, voluntario, por cuenta ajena, retribuido y en relación de dependencia. Debajo, en cadena, los tres instrumentos de protección: condiciones mínimas de trabajo, vías de defensa como el proceso judicial, y organismos de vigilancia como la Inspección de Trabajo o los tribunales.", s);
  });

  /* ---------- c2 · Tabla 10.1: requisitos ---------- */
  lam({ id: "requisitos", c: 2, titulo: "Requisitos de una actividad regulada por el derecho laboral", diapos: "Diapositiva 3", tipo: "Esquema", sustituye: ["img/d003-1.jpg"],
    leyenda: ["Personal: la persona contratada debe desarrollar el trabajo personalmente.",
      "Voluntario: la persona trabajadora decide ofrecer sus servicios de manera libre y voluntaria (no forzosa). También goza de esta libertad para ponerle fin.",
      "Por cuenta ajena: el resultado del trabajo y los medios de producción utilizados pertenecen a la empresa, por tanto la plantilla no soporta las pérdidas, pero tampoco percibe las ganancias del empresario. Su salario es independiente de los resultados positivos o negativos de esta.",
      "Retribuido: no existe relación laboral si quien realiza el trabajo no percibe una contraprestación o retribución por la actividad realizada, tenga o no la empresa ánimo de lucro.",
      "Dependiente: la empresa organiza la actividad y decide cuándo, dónde y cómo ha de realizarse."] }, () => {
    const R = [["Personal", "lo hace la persona contratada"], ["Voluntario", "libre, no forzoso"], ["Por cuenta ajena", "frutos y medios: de la empresa"], ["Retribuido", "a cambio de una retribución"], ["Dependiente", "la empresa organiza el trabajo"]];
    let s = "";
    R.forEach(([n, d], i) => {
      const y = 12 + i * 52, cy = y + 22;
      s += rect(40, y, 250, 44, "f-h s-k3", 6, ' stroke-width="1"');
      s += rect(50, cy - 9, 18, 18, "f-h s-u", 2, ' stroke-width="1.8"') + camino(`M${54} ${cy} L${58} ${cy + 4} L${65} ${cy - 5}`, "s-u redondo", 2.4);
      s += t(78, y + 19, n, { s: 14, c: "tx tb" }) + t(78, y + 36, d, { s: 12, c: "tx2" });
      s += linea(290, cy, 306, cy, "s-u", 1.5);
      s += llamada(i + 1, 22, cy);
    });
    s += linea(306, 34, 306, 12 + 4 * 52 + 22, "s-u", 1.5) + flecha(306, 12 + 4 * 52 + 22, 306, 300, "u", 1.5, 8);
    s += t(40, 288, "Solo si se reúnen los cinco", { s: 12.5, c: "tx2" });
    s += tarjeta(40, 302, 288, "Relación laboral sometida al derecho del trabajo", { caja: "f-l s-u", sw: 2, c: "tx tu tb", a: "middle", s: 13.5 }).s;
    return svg(W, 346, "Requisitos de la relación laboral", "Cinco casillas marcadas, una por requisito: personal, voluntario, por cuenta ajena, retribuido y dependiente. Las cinco se unen en una flecha que lleva a la relación laboral sometida al derecho del trabajo: solo existe si se cumplen todos.", s);
  });

  /* ---------- c2 · Tabla 10.2: relaciones excluidas ---------- */
  lam({ id: "excluidas", c: 2, titulo: "Relaciones de servicios excluidas del Estatuto de los Trabajadores", diapos: "Diapositiva 3", tipo: "Esquema", sustituye: ["img/d003-2.jpg"],
    leyenda: ["La relación de servicio de los funcionarios públicos: su actividad se rige por el Estatuto Básico del Empleado Público.",
      "Las prestaciones personales obligatorias: por ejemplo, formar parte de un jurado o de una mesa electoral, que son actividades obligatorias.",
      "Los trabajos de amistad, benevolencia o buena vecindad: por ejemplo, trabajos de voluntariado en una ONG, deporte aficionado, intercambio en labores agrícolas, matanzas domésticas o colaboración en festejos populares. Estas actividades no conllevan remuneración.",
      "Los trabajos familiares, salvo que se demuestre la condición de asalariados de quienes los lleven a cabo: afecta a parientes hasta segundo grado de consanguinidad o afinidad que vivan con el empresario o empresaria, excepto los descendientes menores de treinta o mayores de treinta años con dificultad de inserción social, los cuales cotizarán en el Régimen General de la Seguridad Social, salvo para la prestación por desempleo.",
      "El trabajo de personas intermediarias o agentes comerciales: cuando presten sus servicios en virtud de un contrato mercantil, siempre que asuman el riesgo de la actividad.",
      "Los servicios de los miembros del consejo de administración de una sociedad (anónima, limitada, etc.): cuando no desempeñen otras funciones en la empresa.",
      "Las labores de transportistas por cuenta propia: siempre que sean titulares de una autorización administrativa para efectuar, por un precio, servicios públicos con vehículo propio.",
      "Trabajadores por cuenta propia: su actividad se rige por el Régimen Especial de Trabajadores Autónomos (RETA)."] }, () => {
    const X = ["Funcionarios públicos", "Prestaciones personales obligatorias", "Amistad, benevolencia o buena vecindad", "Trabajos familiares", "Intermediarios o agentes comerciales", "Consejo de administración", "Transportistas por cuenta propia", "Trabajadores por cuenta propia"];
    let s = t(W / 2, 22, "Fuera del Estatuto de los Trabajadores", { s: 13.5, c: "tx tu tb", a: "middle" });
    X.forEach((n, i) => {
      const x = i % 2 ? 174 : 14, y = 36 + Math.floor(i / 2) * 80;
      s += rect(x, y, 152, 72, "f-h s-k2", 6, ' stroke-width="1.2"' + disc);
      s += linea(x + 136, y + 8, x + 144, y + 16, "s-k2", 1.6) + linea(x + 144, y + 8, x + 136, y + 16, "s-k2", 1.6);
      const p = parrafo(x + 34, 0, n, 98, { s: 12.5 });
      s += parrafo(x + 34, y + 36 - (p.n - 1) * 8 + 4, n, 98, { s: 12.5 }).s;
      s += llamada(i + 1, x + 17, y + 36);
    });
    return svg(W, 358, "Relaciones excluidas", "Ocho fichas con borde discontinuo y un aspa, fuera del Estatuto de los Trabajadores: funcionarios públicos, prestaciones personales obligatorias, trabajos de amistad, benevolencia o buena vecindad, trabajos familiares, intermediarios o agentes comerciales, consejo de administración, transportistas por cuenta propia y trabajadores por cuenta propia.", s);
  });

  /* ---------- c3 · Tabla 10.3: relaciones laborales especiales ---------- */
  lam({ id: "especiales", c: 3, titulo: "Relaciones laborales especiales", diapos: "Diapositiva 4", tipo: "Esquema", sustituye: ["img/d004-1.jpg"],
    leyenda: ["Personal de alta dirección (funciones de dirección y la gerencia de la empresa).",
      "Personal al servicio del hogar familiar (personas que prestan servicios para particulares en su domicilio).",
      "Personas recluidas en instituciones penitenciarias.",
      "Deportistas profesionales.",
      "Artistas en espectáculos públicos.",
      "Agentes comerciales cuya retribución consista en comisiones sobre las ventas.",
      "Personas con discapacidad en centros especiales de empleo (que solo contratan a estas personas).",
      "Personal médico interno residente (MIR) y otros que establezca la ley."] }, () => {
    const X = ["Alta dirección", "Hogar familiar", "Instituciones penitenciarias", "Deportistas profesionales", "Artistas en espectáculos públicos", "Agentes comerciales a comisión", "Centros especiales de empleo", "Médico interno residente (MIR)"];
    let s = rect(8, 6, 324, 448, "f-h s-k3", 10, ' stroke-width="1.2"') + t(W / 2, 26, "Dentro del Estatuto de los Trabajadores", { s: 12.5, c: "tx2", a: "middle" });
    s += rect(16, 36, 308, 410, "f-l s-u", 8, ' stroke-width="2"') + t(W / 2, 58, "Relaciones laborales especiales", { s: 14, c: "tx tu tb", a: "middle" });
    X.forEach((n, i) => {
      const x = i % 2 ? 172 : 24, y = 70 + Math.floor(i / 2) * 82;
      s += rect(x, y, 144, 74, "f-h s-u", 6, ' stroke-width="1.2"');
      const p = parrafo(0, 0, n, 96, { s: 12.5 });
      s += parrafo(x + 40, y + 37 - (p.n - 1) * 8 + 4, n, 96, { s: 12.5 }).s;
      s += llamada(i + 1, x + 20, y + 37);
    });
    s += parrafo(W / 2, 414, "Regulación singular: salarios, vacaciones, jornadas, horarios…", 280, { s: 12, c: "tx2", a: "middle" }).s;
    return svg(W, 460, "Relaciones laborales especiales", "Dentro del Estatuto de los Trabajadores, un recuadro con las ocho relaciones laborales especiales, que tienen una regulación singular en salarios, vacaciones, jornadas u horarios: alta dirección, hogar familiar, instituciones penitenciarias, deportistas profesionales, artistas en espectáculos públicos, agentes comerciales a comisión, personas con discapacidad en centros especiales de empleo y personal médico interno residente.", s);
  });

  /* ---------- c3 · grados de parentesco (texto de la profe) ---------- */
  lam({ id: "parentesco", c: 3, titulo: "Los grados de parentesco: quién cuenta como familiar", diapos: "Diapositiva 4", tipo: "Esquema", sustituye: [],
    leyenda: ["Primer grado: padre y madre; suegro y suegra; hijos e hijas, y yernos y nueras.",
      "Segundo grado: abuelo y abuela; hermanos y hermanas; cuñados y cuñadas, y nietos y nietas.",
      "Tercer grado: bisabuelo y bisabuela; tíos y tías; sobrinos y sobrinas, bisnietos y bisnietas.",
      "Cuarto grado: primos y primas.",
      "Se consideran familiares, siempre que convivan con el titular de la empresa: cónyuge, descendientes, ascendientes y demás familiares por consanguinidad o afinidad, hasta el segundo grado, inclusive."] }, () => {
    const G = [["1.er grado", "padre y madre · suegro y suegra · hijos e hijas · yernos y nueras"], ["2.º grado", "abuelo y abuela · hermanos y hermanas · cuñados y cuñadas · nietos y nietas"],
      ["3.er grado", "bisabuelo y bisabuela · tíos y tías · sobrinos y sobrinas · bisnietos y bisnietas"], ["4.º grado", "primos y primas"]];
    let s = rect(40, 10, 160, 36, "f-h s-u", 6, ' stroke-width="2"') + t(120, 33, "Titular de la empresa", { s: 13, c: "tx tb", a: "middle" });
    s += linea(200, 28, 218, 28, "s-u", 1.5) + rect(218, 10, 110, 36, "f-l s-u", 6, ' stroke-width="1.5"') + t(273, 33, "Cónyuge", { s: 13, a: "middle" });
    let y = 58;
    G.forEach(([g, n], i) => {
      const p = parrafo(132, 0, n, 188, { s: 12.5 }), h = p.h + 18;
      if (i === 2) { s += linea(16, y + 2, 330, y + 2, "s-u", 2, ' stroke-dasharray="7 4"') + llamada(5, 24, y + 2) + t(40, y + 22, "Familiares: hasta el 2.º grado, si conviven", { s: 12.5, c: "tx tu tb" }); y += 34; }
      s += rect(40, y, 288, h, i < 2 ? "f-l s-u" : "f-h s-k3", 6, ' stroke-width="1.2"' + (i < 2 ? "" : disc));
      s += t(52, y + 22, g, { s: 13, c: i < 2 ? "tx tu tb" : "tx tb" });
      s += parrafo(132, y + 22, n, 188, { s: 12.5, c: i < 2 ? "tx" : "tx2" }).s;
      s += llamada(i + 1, 24, y + h / 2);
      y += h + 8;
    });
    return svg(W, y + 2, "Grados de parentesco", "Arriba, el titular de la empresa y su cónyuge. Debajo, cuatro franjas: primer grado (padres, suegros, hijos, yernos y nueras), segundo grado (abuelos, hermanos, cuñados, nietos), y, tras una línea discontinua que marca el límite de lo que cuenta como familiar si convive con el titular, tercer grado (bisabuelos, tíos, sobrinos, bisnietos) y cuarto grado (primos).", s);
  });
}
