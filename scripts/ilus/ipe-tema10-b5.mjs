/* ipe-tema10 · Repasos 05 y 06 · Los poderes de la empresa y los organismos de protección (diapositivas 14–16).
   Lo registra scripts/ilus/ipe-tema10.mjs. */
import { svg, t, linea, camino, rect, circ, flecha, llamada, disc } from "./lib.mjs";
import { parrafo, tarjeta } from "./ipe.mjs";

const W = 340;

export default function (lam) {
  /* ---------- c13 · Fig. 10.7: los tres poderes, el derecho de resistencia y las sanciones ---------- */
  lam({ id: "poderes", c: 13, titulo: "Los poderes de la empresa", diapos: "Diapositiva 14", tipo: "Esquema", sustituye: ["img/d014-1.jpg"],
    leyenda: ["Poder de dirección: facultad para dar órdenes e instrucciones.",
      "Poder de control: capacidad de controlar el cumplimiento de órdenes e instrucciones.",
      "Poder disciplinario: potestad para sancionar incumplimientos.",
      "Derecho de resistencia: quien trabaja solo puede desobedecer de manera justificada cuando las tareas son peligrosas y suponen un riesgo grave para su vida o salud; las actividades suponen un atentado contra su dignidad personal; las órdenes que tiene que ejecutar son irregulares o ilegales, o las órdenes afectan a la vida privada de la persona trabajadora.",
      "Sanciones: no se pueden imponer sanciones de reducción de vacaciones o periodos de descanso. Tampoco pagar una multa. Sí suspender empleo y sueldo. Y la máxima sanción, el despido."] }, () => {
    let s = "", y = 10;
    [["Poder de dirección", "dar órdenes e instrucciones"], ["Poder de control", "controlar que se cumplen"], ["Poder disciplinario", "sancionar incumplimientos"]].forEach(([n, d], i) => {
      s += rect(44, y, 284, 50, i === 2 ? "f-l s-u" : "f-h s-u", 6, ' stroke-width="' + (i === 2 ? 2 : 1.4) + '"');
      s += t(58, y + 22, n, { s: 14, c: "tx tu tb" }) + t(58, y + 40, d, { s: 12.5, c: "tx2" }) + llamada(i + 1, 22, y + 25);
      y += 50; if (i < 2) { s += flecha(186, y + 2, 186, y + 16, "u", 1.5, 7); y += 18; }
    });
    y += 18;
    /* escudo: derecho de resistencia */
    const sy = y;
    s += camino(`M70 ${sy} l22 7 v16 q0 18 -22 26 q-22 -8 -22 -26 v-16 z`, "f-c s-c", 1.4) + llamada(4, 22, sy + 24);
    s += t(104, sy + 14, "Derecho de resistencia", { s: 13.5, c: "tx tb" });
    ["riesgo grave para la vida o la salud", "atenta contra su dignidad", "órdenes irregulares o ilegales", "afectan a su vida privada"].forEach((c, i) => { s += circ(110, sy + 31 + i * 18, 2.5, "f-c") + t(118, sy + 35 + i * 18, c, { s: 12, c: "tx2" }); });
    y = sy + 112;
    /* sanciones: no / sí */
    s += t(44, y, "Sanciones", { s: 13.5, c: "tx tu tb" }) + llamada(5, 22, y + 34); y += 10;
    s += rect(44, y, 138, 84, "f-h s-k2", 6, ' stroke-width="1.2"' + disc) + rect(190, y, 138, 84, "f-l s-u", 6, ' stroke-width="1.6"');
    s += linea(52, y + 10, 60, y + 18, "s-k", 2) + linea(60, y + 10, 52, y + 18, "s-k", 2) + t(66, y + 19, "No", { s: 12.5, c: "tx tb" });
    s += parrafo(52, y + 37, "quitar vacaciones o descansos; multas", 124, { s: 12, c: "tx2" }).s;
    s += camino(`M198 ${y + 14} l4 4 l8 -8`, "s-u redondo", 2.2) + t(214, y + 19, "Sí", { s: 12.5, c: "tx tb" });
    s += parrafo(198, y + 37, "suspensión de empleo y sueldo; máxima: despido", 124, { s: 12, c: "tx" }).s;
    y += 84;
    return svg(W, y + 8, "Los poderes de la empresa", "Tres poderes encadenados: dirección (dar órdenes e instrucciones), control (comprobar que se cumplen) y disciplinario (sancionar incumplimientos). Un escudo, el derecho de resistencia: se puede desobedecer si hay riesgo grave para la vida o la salud, si atenta contra la dignidad, si la orden es irregular o ilegal o si afecta a la vida privada. Al final, las sanciones: no se pueden quitar vacaciones o descansos ni poner multas; sí suspender de empleo y sueldo, y la máxima es el despido.", s);
  });

  /* ---------- c13 · Tabla 10.17: plazos de las faltas ---------- */
  lam({ id: "faltas", c: 13, titulo: "Clases de faltas: plazos para sancionar", diapos: "Diapositiva 14", tipo: "Esquema", sustituye: ["img/d014-2.jpg"],
    leyenda: ["Faltas leves: 10 días para sancionar.",
      "Faltas graves: 20 días para sancionar.",
      "Faltas muy graves: 60 días para sancionar. Estos plazos computan desde que la empresa tuvo conocimiento del hecho.",
      "Cualquier falta (leve, grave o muy grave) prescribe a los seis meses desde que se cometió. Antes de imponer una sanción hay que comprobar que la falta no ha prescrito, ateniéndose al convenio colectivo.",
      "Las faltas leves se pueden comunicar verbalmente, y las graves y muy graves, obligatoriamente por escrito."] }, () => {
    const x0 = 44, k = 4.6;
    let s = parrafo(x0, 18, "Plazo para sancionar, desde que la empresa conoce el hecho", 280, { s: 12.5, c: "tx tu tb" }).s;
    let y = 44;
    [["Leves", 10, "f-l s-u"], ["Graves", 20, "f-l s-u"], ["Muy graves", 60, "f-l s-u"]].forEach(([n, d, c], i) => {
      s += rect(x0, y, d * k, 22, c, 3, ' stroke-width="' + (d === 60 ? 2.6 : 1.6) + '"') + t(d === 60 ? x0 + 10 : x0 + d * k + 6, y + 15.5, n + " · " + d + " días", { s: 12.5, c: "tx tb" });
      s += llamada(i + 1, 22, y + 11); y += 30;
    });
    s += linea(x0, y + 2, x0 + 60 * k, y + 2, "s-k2", 1.2);
    for (const d of [0, 10, 20, 60]) s += linea(x0 + d * k, y - 2, x0 + d * k, y + 6, "s-k2", 1.2) + t(x0 + d * k, y + 20, d === 60 ? "60 días" : String(d), { s: 12, c: "tm", a: d === 60 ? "end" : "middle" });
    y += 46;
    s += parrafo(x0, y, "Prescripción, desde que se cometió", 280, { s: 12.5, c: "tx tu tb" }).s; y += 12;
    /* escala cortada: 6 meses no cabe en la escala de días de arriba; la barra va partida para que no parezca igual a la de 60 días */
    s += rect(x0, y, 120, 22, "f-h s-a", 3, ' stroke-width="1.8"' + disc) + rect(x0 + 146, y, 130, 22, "f-h s-a", 3, ' stroke-width="1.8"' + disc);
    s += linea(x0 + 124, y + 26, x0 + 132, y - 4, "s-k", 1.8) + linea(x0 + 134, y + 26, x0 + 142, y - 4, "s-k", 1.8) + llamada(4, 22, y + 11);
    s += t(x0, y + 40, "6 meses · cualquier falta · escala cortada", { s: 12.5, c: "tx tb" });
    y += 64;
    /* comunicación: verbal o por escrito */
    s += camino(`M${x0} ${y} h44 a6 6 0 0 1 6 6 v18 a6 6 0 0 1 -6 6 h-26 l-10 8 v-8 h-8 a6 6 0 0 1 -6 -6 v-18 a6 6 0 0 1 6 -6 z`, "f-h s-u", 1.4) + t(x0 + 60, y + 19, "Leves: de palabra", { s: 12.5, c: "tx" });
    s += llamada(5, 22, y + 30);
    y += 44;
    s += rect(x0 + 8, y, 28, 34, "f-l s-u", 2, ' stroke-width="1.6"') + [8, 14, 20, 26].map((d) => linea(x0 + 13, y + d, x0 + 31, y + d, "s-u", 1)).join("") + t(x0 + 60, y + 22, "Graves y muy graves: por escrito", { s: 12.5, c: "tx tb" });
    y += 34;
    return svg(W, y + 10, "Plazos de las faltas", "Tres barras a escala con el plazo para sancionar desde que la empresa conoce el hecho: leves 10 días, graves 20 días, muy graves 60 días. Debajo, otra barra: cualquier falta prescribe a los 6 meses desde que se cometió. Al final, un bocadillo de diálogo para las faltas leves, que se pueden comunicar de palabra, y un documento para las graves y muy graves, que van por escrito.", s);
  });

  /* ---------- c14 · Tabla 10.18: el poder de vigilancia ---------- */
  lam({ id: "vigilancia", c: 14, titulo: "El poder de vigilancia de la empresa y el derecho a la intimidad", diapos: "Diapositiva 15", tipo: "Esquema", sustituye: ["img/d015-1.jpg"],
    leyenda: ["Videovigilancia: consiste en la instalación de cámaras de vigilancia en las empresas para el control del personal (control de la producción, seguridad y salud, horarios de entrada y salida, control de calidad, desempeño de sus funciones, etc.). Cómo debe hacerse: la empresa no necesita el consentimiento expreso de la persona trabajadora para la instalación de cámaras, ya que se trata de una medida dirigida a controlar el cumplimiento de la relación laboral, y su conformidad se deduce del contrato. Es necesario que la medida sea necesaria, proporcional y oportuna para la protección del patrimonio empresarial o la protección de las personas. El personal debe ser informado de que está siendo grabado. Se considera suficiente la señalización de la existencia de las cámaras de vigilancia y la finalidad de su instalación. No se permite videovigilancia en vestuarios, servicios, comedores, zonas de descanso, etc. No está autorizada la instalación de un sistema de audio o de micrófonos en zonas de trabajo, al entenderse que resulta una medida desproporcionada.",
      "Registros: la empresa puede efectuar registros sobre la persona trabajadora, sus taquillas o sus efectos particulares (bolsos, mochilas, vehículo, mesa de trabajo, etc.). Cómo debe hacerse: cuando sean necesarios para la protección del patrimonio empresarial y de la plantilla; con el máximo respeto a la intimidad y dignidad de la persona; con la presencia de la empleada o el empleado y de un representante legal de estos, o de otros compañeros o compañeras; en el centro de trabajo y en horario laboral.",
      "Herramientas informáticas: la empresa está legitimada para controlar las herramientas informáticas de su propiedad puestas a disposición del personal. Cómo debe hacerse: la empresa debe advertir a las personas trabajadoras de la existencia de controles para comprobar que se hace un uso correcto de las herramientas informáticas. Si el convenio colectivo lo especifica, se podrá realizar una inspección sin aviso previo. La compañía debe establecer unas reglas de uso de los medios informáticos y ponerlas a disposición de la plantilla.",
      "Revisiones médicas: la empresa tiene la potestad de verificar, mediante reconocimiento a cargo de personal médico, el estado de enfermedad o accidente alegado por la persona trabajadora. Cómo debe hacerse: los datos médicos de la persona trabajadora serán confidenciales y estarán sujetos a secreto profesional, y no se podrán comunicar al empresario en ningún caso. El personal debe dar su conformidad al reconocimiento. La negativa de la persona a ser reconocida puede conllevar la suspensión de derechos económicos a cargo de la empresa y su comunicación a la Inspección Médica. El uso de detectives y de las redes sociales para comprobar situaciones de incapacidad temporal es legal siempre que no se rebase el derecho a la intimidad.",
      "La empresa puede adoptar las medidas que estime oportunas para vigilar y controlar el cumplimiento de las obligaciones de los empleados y empleadas, pero siempre respetando su dignidad e intimidad."] }, () => {
    const M = [["Videovigilancia", "Avisar con carteles; nunca en vestuarios, servicios, comedores ni descanso; sin audio"], ["Registros", "Si son necesarios, con respeto, ante un representante, en el centro y en horario"],
      ["Herramientas informáticas", "Avisar de los controles y fijar reglas de uso"], ["Revisiones médicas", "Datos confidenciales; con su conformidad"]];
    let s = "";
    const ico = (i, cx, cy) => i === 0 ? rect(cx - 16, cy - 9, 26, 18, "f-h s-u", 3, ' stroke-width="1.6"') + camino(`M${cx + 10} ${cy - 4} l8 -5 v18 l-8 -5`, "f-h s-u", 1.6) + circ(cx - 3, cy, 4.5, "f-u") + linea(cx - 6, cy + 9, cx - 10, cy + 18, "s-u", 1.6)
      : i === 1 ? rect(cx - 15, cy - 6, 30, 22, "f-h s-u", 3, ' stroke-width="1.6"') + camino(`M${cx - 7} ${cy - 6} v-5 a7 7 0 0 1 14 0 v5`, "s-u", 1.6) + linea(cx - 15, cy + 3, cx + 15, cy + 3, "s-u", 1.2)
      : i === 2 ? rect(cx - 14, cy - 12, 28, 19, "f-h s-u", 2, ' stroke-width="1.6"') + camino(`M${cx - 19} ${cy + 12} l4 -5 h30 l4 5 z`, "f-u", 1)
      : camino(`M${cx - 5} ${cy - 15} h10 v10 h10 v10 h-10 v10 h-10 v-10 h-10 v-10 h10 z`, "f-h s-u", 1.8);
    M.forEach(([n, d], i) => {
      const x = i % 2 ? 174 : 14, y = 10 + Math.floor(i / 2) * 200;
      s += rect(x, y, 152, 192, "f-h s-u", 6, ' stroke-width="1.2"') + ico(i, x + 96, y + 30) + llamada(i + 1, x + 22, y + 24);
      s += parrafo(x + 12, y + 70, n, 132, { s: 13, c: "tx tu tb" }).s;
      const h = parrafo(x + 12, 0, n, 132, { s: 13 }).h;
      s += parrafo(x + 12, y + 70 + h + 4, d, 132, { s: 12, c: "tx2" }).s;
    });
    const r = tarjeta(44, 414, 284, "Siempre respetando su dignidad e intimidad", { caja: "f-l s-c", sw: 1.8, c: "tx tb", a: "middle", s: 13 });
    s += r.s + llamada(5, 22, 414 + r.h / 2);
    return svg(W, 414 + r.h + 8, "El poder de vigilancia", "Cuatro fichas con su dibujo: videovigilancia (una cámara), con aviso y nunca en vestuarios, servicios, comedores o zonas de descanso, y sin audio; registros (un bolso), solo si son necesarios, con respeto, ante un representante, en el centro y en horario; herramientas informáticas (un portátil), avisando de los controles y con reglas de uso; revisiones médicas (una cruz), con datos confidenciales y la conformidad de la persona. Debajo: siempre respetando su dignidad e intimidad.", s);
  });

  /* ---------- c15 · Fig. 10.8: los tribunales laborales y la Inspección de Trabajo ---------- */
  lam({ id: "tribunales", c: 15, titulo: "Estructura de los tribunales laborales", diapos: "Diapositiva 16", tipo: "Esquema", sustituye: ["img/d016-1.jpg", "img/d016-2.jpg"],
    leyenda: ["Conciliación previa: antes de acudir a los tribunales, en los casos en los que sea obligatoria, ante un organismo administrativo (Servicio de Mediación, Arbitraje y Conciliación).",
      "Juzgados de lo Social: resuelven los conflictos de trabajo individuales y colectivos, dentro del ámbito provincial.",
      "Tribunales Superiores de Justicia de las comunidades autónomas: resuelven los recursos de suplicación contra las resoluciones de los Juzgados de lo Social.",
      "Audiencia Nacional: resuelve los procesos en materia sindical y colectiva cuando su ámbito excede el de una comunidad autónoma.",
      "Tribunal Supremo: resuelve los recursos de casación contra las sentencias de las Salas de lo Social de los Tribunales Superiores de Justicia de las comunidades autónomas y de la Sala de lo Social de la Audiencia Nacional, y unifica doctrina.",
      "La Inspección de Trabajo es un órgano de la Administración del Estado cuya finalidad consiste en vigilar y controlar el cumplimiento de la legislación laboral. Los inspectores o inspectoras pueden entrar libremente en los centros de trabajo; investigar, revisar los libros y la documentación relativa a la Seguridad Social; suspender las actividades que se realicen sin cumplir las normas de seguridad e higiene, y si procede, levantar actas de infracción."] }, () => {
    const cx = 188, T = [["Tribunal Supremo", "casación; unifica doctrina", 180], ["Audiencia Nacional", "más de una comunidad autónoma", 236], ["Tribunales Superiores de Justicia", "suplicación contra los Juzgados", 272], ["Juzgados de lo Social", "conflictos individuales y colectivos", 300]];
    let s = t(cx, 18, "Mayor", { s: 12, c: "tx2", a: "middle" }), y = 26;
    T.forEach(([n, d, w], i) => {
      s += rect(cx - w / 2, y, w, 48, i === 0 ? "f-l s-u" : "f-h s-u", 4, ' stroke-width="' + (i === 0 ? 2 : 1.4) + '"');
      s += t(cx, y + 20, n, { s: i === 2 ? 12.5 : 13, c: "tx tu tb", a: "middle" }) + t(cx, y + 38, d, { s: 12, c: "tx2", a: "middle" });
      s += llamada(5 - i, 22, y + 24); y += 52;
    });
    s += flecha(cx, y + 26, cx, y + 4, "a", 2, 8);
    y += 28;
    const c = tarjeta(cx - 120, y, 240, "Conciliación previa (Servicio de Mediación, Arbitraje y Conciliación)", { caja: "f-h s-a", sw: 1.8, s: 12.5, a: "middle", extra: disc });
    s += c.s + llamada(1, 22, y + c.h / 2); y += c.h + 22;
    const ins = tarjeta(44, y, 284, "Inspección de Trabajo: vigila y controla que se cumple la legislación laboral", { caja: "f-l s-c", sw: 1.8, s: 12.5 });
    s += ins.s + llamada(6, 22, y + ins.h / 2); y += ins.h;
    return svg(W, y + 8, "Los tribunales laborales", "Pirámide escalonada de los tribunales laborales, de mayor a menor: Tribunal Supremo (casación, unifica doctrina), Audiencia Nacional (procesos sindicales y colectivos que superan una comunidad autónoma), Tribunales Superiores de Justicia (suplicación contra los Juzgados) y, en la base, Juzgados de lo Social (conflictos individuales y colectivos de la provincia). Una flecha sube desde la conciliación previa, obligatoria en algunos casos. Aparte, la Inspección de Trabajo, que vigila que se cumpla la legislación laboral.", s);
  });
}
