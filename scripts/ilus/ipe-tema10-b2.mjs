/* ipe-tema10 · Repaso 02 · El origen y el rango de las normas laborales (diapositivas 5–7). Lo registra scripts/ilus/ipe-tema10.mjs. */
import { svg, t, linea, camino, rect, circ, poli, llamada } from "./lib.mjs";
import { parrafo, tarjeta } from "./ipe.mjs";

const W = 340;

export default function (lam) {
  /* ---------- c4 · Fig. 10.3: fuentes del derecho del trabajo + jerarquía normativa ---------- */
  lam({ id: "fuentes", c: 4, titulo: "Fuentes del derecho del trabajo", diapos: "Diapositiva 5", tipo: "Esquema", sustituye: ["img/d005-1.jpg", "img/d005-2.jpg"],
    leyenda: ["Intervención normativa del Estado y de organizaciones internacionales.",
      "Normativa internacional: tratados internacionales (TI) + OIT + derecho de la Unión Europea (UE).",
      "Normativa nacional: Constitución española, leyes orgánicas, leyes ordinarias y reglamentos.",
      "Autonomía colectiva: convenio colectivo y costumbre laboral.",
      "Autonomía individual: contrato de trabajo.",
      "El principio de jerarquía normativa significa que las normas de mayor rango prevalecen sobre las de rango inferior, y que, a su vez, estas últimas no pueden contradecir lo dispuesto en las normas de rango superior."] }, () => {
    let s = "", y = 10;
    const raiz = tarjeta(14, y, 286, "Fuentes del derecho del trabajo", { caja: "f-l s-u", sw: 2, c: "tx tu tb", a: "middle", s: 14 });
    s += raiz.s; y += raiz.h + 14;
    const rama = (x, w, txt, n, o = {}) => {
      const r = tarjeta(x, y, w, txt, { caja: o.caja || "f-h s-u", s: o.s || 13, c: o.c || "tx tb" });
      s += r.s + linea(o.de || 28, y + r.h / 2, x, y + r.h / 2, "s-u", 1.5) + llamada(n, 320, y + r.h / 2);
      const m = y + r.h / 2; y += r.h + 12; return m;
    };
    const a = rama(42, 258, "Intervención normativa del Estado y de organizaciones internacionales", 1);
    const yA = y - 12;
    rama(70, 230, "Normativa internacional: tratados internacionales (TI) + OIT + derecho de la Unión Europea (UE)", 2, { de: 56, caja: "f-h s-k3", c: "tx", s: 12.5 });
    const a2 = rama(70, 230, "Normativa nacional: Constitución española, leyes orgánicas, leyes ordinarias y reglamentos", 3, { de: 56, caja: "f-h s-k3", c: "tx", s: 12.5 });
    s += linea(56, yA, 56, a2, "s-u", 1.5);
    rama(42, 258, "Autonomía colectiva: convenio colectivo · costumbre laboral", 4);
    const c = rama(42, 258, "Autonomía individual: contrato de trabajo", 5);
    s += linea(28, 10 + raiz.h, 28, c, "s-u", 1.5);
    y += 6;
    const j = tarjeta(42, y, 258, "Jerarquía normativa: la de mayor rango prevalece; la inferior no puede contradecirla", { caja: "f-h s-a", sw: 1.8, s: 12.5 });
    s += j.s + llamada(6, 320, y + j.h / 2); y += j.h;
    void a;
    return svg(W, y + 8, "Fuentes del derecho del trabajo", "Árbol de las fuentes del derecho del trabajo. Tres ramas: la intervención normativa del Estado y de organizaciones internacionales, que se divide en normativa internacional (tratados internacionales, OIT y derecho de la Unión Europea) y normativa nacional (Constitución, leyes orgánicas, leyes ordinarias y reglamentos); la autonomía colectiva (convenio colectivo y costumbre laboral), y la autonomía individual (contrato de trabajo). Debajo, el principio de jerarquía normativa: la norma de mayor rango prevalece y la inferior no puede contradecirla.", s);
  });

  /* ---------- c5 · Tabla 10.4: la pirámide normativa (y la rueda de la Agenda 2030) ---------- */
  lam({ id: "piramide", c: 5, titulo: "El orden jerárquico de las normas laborales", diapos: "Diapositiva 6", tipo: "Esquema", sustituye: ["img/d006-1.jpg", "img/d006-2.jpg", "img/d006-3.jpg"],
    leyenda: ["Normas de la Unión Europea. Entre las normas de la Unión Europea destacan las siguientes: Reglamentos. Normas directamente aplicables y obligatorias en todos los Estados miembros, una vez publicadas en el Diario Oficial de la Unión Europea (DOUE). Directivas. Normas que marcan unos objetivos a los países destinatarios. Es necesario trasponerlas al derecho nacional. Decisiones. Normas obligatorias, pero de alcance particular porque solo van destinadas a uno o varios Estados, o a una o varias empresas, o personas. Entre los derechos más importantes reconocidos a las personas trabajadoras en la Unión Europea están: la libre circulación (supone el derecho a residir y circular con libertad en todo el territorio de la UE sin autorización) y la equiparación de los derechos laborales y sindicales con los de las personas trabajadoras del país de acogida.",
      "Constitución. La Constitución es nuestra norma suprema y contiene los derechos fundamentales y la organización del Estado. Fue aprobada en el año 1978. Establece los siguientes derechos laborales: derechos fundamentales (el derecho a la no discriminación, el derecho de huelga y el derecho a la libertad sindical) y derechos de la ciudadanía (el derecho al trabajo, al salario suficiente y a la libre elección de profesión u oficio).",
      "Normas de la OIT. La Organización Internacional del Trabajo es un organismo de la ONU cuya finalidad consiste en promover acciones internacionales que mejoren las condiciones de trabajo y el nivel de vida de las personas trabajadoras. Un ejemplo de las normas de la OIT es el Convenio 171 sobre el trabajo nocturno.",
      "Normas con rango de ley. Leyes provenientes de las Cortes Generales (Congreso y Senado): leyes orgánicas (regulan los derechos fundamentales y se aprueban por mayoría absoluta) y leyes ordinarias (regulan el resto de las materias y se aprueban por mayoría simple). Normas con rango de ley procedentes del Gobierno: real decreto ley (es aprobado en caso de extraordinaria y urgente necesidad) y real decreto legislativo (refunde en un solo texto varias normas legales vigentes por mandato de las Cortes Generales). Las leyes más importantes en el derecho laboral son: el Texto refundido de la Ley del Estatuto de los Trabajadores, que regula la relación laboral individual y las relaciones colectivas; la Ley de Prevención de Riesgos Laborales, que establece los derechos y las obligaciones en materia de prevención de riesgos laborales; el Texto refundido de la Ley General de la Seguridad Social, que regula las obligaciones y la acción protectora de la Seguridad Social, y la Ley Orgánica de Libertad Sindical, que regula el derecho fundamental de libre sindicación.",
      "Reglamentos. Son normas que desarrollan las leyes y provienen del Gobierno o de los ministerios. Un ejemplo de reglamento es el real decreto que cada año establece el salario mínimo interprofesional (SMI).",
      "Convenios colectivos. El convenio colectivo es un acuerdo escrito negociado entre los representantes de las personas trabajadoras y de las empresas. Cada empresa aplica un convenio colectivo a las relaciones laborales que establece con su plantilla. Por ejemplo, el de Servicios e Instalaciones del Metal.",
      "Contrato de trabajo. El contrato de trabajo es el acuerdo libremente celebrado entre una persona trabajadora y una empresa. En el contrato de trabajo se establecen las condiciones particulares de cada relación laboral: grupo profesional, jornada, horario, funciones, salario, vacaciones, etc.",
      "Costumbres locales y profesionales. Una costumbre jurídica es una norma de conducta que se repite y que es considerada obligatoria por la comunidad donde se desarrolla, aunque no esté recogida en una norma escrita. Los usos y costumbres deben ser locales y profesionales. Solo se aplican cuando no existe una ley, un convenio o un contrato, o cuando la propia ley se refiera a ellos.",
      "Importante: la ONU aprobó la Agenda 2030 sobre el Desarrollo Sostenible; la rueda reúne sus 17 objetivos."] }, () => {
    const N = ["Unión Europea", "Constitución", "Normas de la OIT", "Normas con rango de ley", "Reglamentos", "Convenios colectivos", "Contrato de trabajo", "Costumbres locales y profesionales"];
    const cx = 182, y0 = 32, h = 32, g = 3;
    let s = t(cx, 22, "Mayor rango", { s: 12, c: "tx tu tb", a: "middle" });
    N.forEach((n, i) => {
      const a = 104 + 24 * i, b = 104 + 24 * (i + 1), y = y0 + i * (h + g);
      s += poli([[cx - a / 2, y], [cx + a / 2, y], [cx + b / 2, y + h], [cx - b / 2, y + h]], (i === 0 ? "f-l" : i % 2 ? "f-h" : "f-l") + " s-u");
      s += t(cx, y + h / 2 + 4.5, n, { s: i === 0 ? 12 : 12.5, a: "middle", c: i < 2 ? "tx tu tb" : "tx tb" });
      s += llamada(i + 1, 22, y + h / 2);
    });
    const yb = y0 + 8 * (h + g);
    s += linea(cx - 156, yb, cx + 146, yb, "s-u", 2) + t(cx, yb + 18, "Menor rango", { s: 12, c: "tx2", a: "middle" });
    /* rueda de la Agenda 2030: 17 sectores */
    const rx = 66, ry = yb + 58, R = 22, r = 13;
    for (let k = 0; k < 17; k++) {
      const a0 = -Math.PI / 2 + k * 2 * Math.PI / 17 + 0.05, a1 = -Math.PI / 2 + (k + 1) * 2 * Math.PI / 17 - 0.05;
      const P = (rr, a) => [rx + rr * Math.cos(a), ry + rr * Math.sin(a)];
      s += poli([P(R, a0), P(R, a1), P(r, a1), P(r, a0)], ["f-u", "f-a", "f-c"][k % 3]);
    }
    s += llamada(9, 22, ry);
    s += t(100, ry - 4, "Agenda 2030 (ONU)", { s: 13, c: "tx tb" }) + t(100, ry + 14, "Desarrollo Sostenible · 17 objetivos", { s: 12, c: "tx2" });
    return svg(W, ry + 32, "La pirámide de las normas laborales", "Pirámide de ocho hiladas, de mayor a menor rango: normas de la Unión Europea, Constitución, normas de la OIT, normas con rango de ley, reglamentos, convenios colectivos, contrato de trabajo, y en la base costumbres locales y profesionales. Debajo, la rueda de 17 sectores de la Agenda 2030 sobre el Desarrollo Sostenible, aprobada por la ONU.", s);
  });

  /* ---------- c6 · Tabla 10.5: principios para la aplicación de las normas ---------- */
  lam({ id: "principios", c: 6, titulo: "Principios para la aplicación de las normas laborales", diapos: "Diapositiva 7", tipo: "Esquema", sustituye: ["img/d007-1.jpg"],
    leyenda: ["Principio de norma mínima: las normas de rango superior establecen el contenido mínimo de las normas de rango inferior, las cuales no pueden empeorar las condiciones de trabajo establecidas en las de mayor rango, pero sí mejorarlas. Ejemplo: el Estatuto de los Trabajadores es una ley que establece que las vacaciones serán como mínimo de treinta días naturales. Un convenio colectivo podrá establecer más días de vacaciones, pero nunca menos de treinta.",
      "Principio de norma más favorable: cuando existan dos o más normas aplicables a un caso, se aplicará aquella que, con independencia de su rango y apreciada en su conjunto, establezca las condiciones de trabajo más favorables para la persona trabajadora. Ejemplo: en una empresa descansan veinticinco minutos por cada cinco horas, según su convenio. Al ser adquirida por otra empresa que aplica un convenio nacional, el descanso se fija en quince minutos. En este caso se deberá aplicar el convenio que sea más favorable.",
      "Principio de irrenunciabilidad de derechos: las personas trabajadoras no pueden renunciar a los derechos que tengan reconocidos en las disposiciones legales y en los convenios colectivos. Ejemplo: la plantilla no puede rechazar su derecho a vacaciones retribuidas, al salario mínimo pactado en convenio ni a los periodos de descanso.",
      "Principio de condición más beneficiosa: el personal tiene derecho a conservar las mejores condiciones de trabajo (jornada, salario, etc.) otorgadas por la empresa con una voluntad clara y con continuidad en el tiempo, ya que mantienen su vigencia mientras las partes no acuerden otra cosa o mientras estas ventajas no sean compensadas en virtud de una norma posterior, legal o pactada colectivamente, más favorable. Ejemplo: disfrutar durante dos años del descanso para el bocadillo o el café sin tener que recuperar tales periodos mediante la prolongación de la jornada por voluntad de la empresa. Si posteriormente el convenio estableciese otra cosa, este tiempo de descanso computable como de trabajo se considera un derecho adquirido que no puede ser suprimido unilateralmente.",
      "Principio in dubio pro operario: este principio significa que los tribunales, en caso de duda, interpretarán la norma laboral de la forma que resulte más beneficiosa para la persona trabajadora. Ejemplo: si una cláusula de un contrato de trabajo admite más de una interpretación, habrá que escoger aquella que perjudique menos al trabajador o trabajadora, salvo que se pruebe que la cláusula fue negociada."] }, () => {
    const P = [["Norma mínima", "la inferior puede mejorar las condiciones, nunca empeorarlas"], ["Norma más favorable", "entre varias aplicables, la más favorable en su conjunto"],
      ["Irrenunciabilidad de derechos", "no se renuncia a lo que dan leyes y convenios"], ["Condición más beneficiosa", "se conservan las mejores condiciones otorgadas"],
      ["In dubio pro operario", "en la duda, lo más beneficioso para quien trabaja"]];
    let s = "";
    P.forEach(([n, d], i) => {
      const y = 10 + i * 84, bx = 42, by = y + 4;
      s += rect(bx, by, 68, 62, "f-h s-u", 6, ' stroke-width="1.2"');
      const mx = bx + 34, my = by + 31;
      if (i === 0) s += linea(bx + 6, by + 30, bx + 62, by + 30, "s-a", 1.6, ' stroke-dasharray="4 3"') + rect(bx + 12, by + 30, 16, 18, "f-k3") + rect(bx + 40, by + 14, 16, 34, "f-u") + t(bx + 20, by + 59, "ET", { s: 11.6, c: "tm", a: "middle" }) + t(bx + 48, by + 59, "CC", { s: 11.6, c: "tm", a: "middle" });
      if (i === 1) s += rect(bx + 6, by + 8, 26, 32, "f-l s-u", 2, ' stroke-width="1.6"') + rect(bx + 36, by + 8, 26, 32, "f-h s-k3", 2) + t(bx + 19, by + 29, "25", { s: 11.6, c: "tm tb", a: "middle" }) + t(bx + 49, by + 29, "15", { s: 11.6, c: "tm", a: "middle" }) + camino(`M${bx + 12} ${by + 50} l5 5 l10 -10`, "s-u redondo", 2.4);
      if (i === 2) s += camino(`M${mx - 10} ${my - 2} v-8 a10 10 0 0 1 20 0 v8`, "s-k2", 3) + rect(mx - 15, my - 2, 30, 22, "f-u", 3) + circ(mx, my + 8, 3, "f-h");
      if (i === 3) s += camino(`M${mx - 14} ${my - 6} h24 v12 a10 10 0 0 1 -10 10 h-4 a10 10 0 0 1 -10 -10 z`, "f-l s-u", 1.8) + camino(`M${mx + 10} ${my - 2} a6 6 0 0 1 0 10`, "s-u", 1.8) + camino(`M${mx - 7} ${my - 12} q3 -5 0 -10 M${mx} ${my - 12} q3 -5 0 -10`, "s-k3 redondo", 1.4);
      if (i === 4) s += linea(mx, my - 18, mx, my + 22, "s-k2", 2) + linea(mx - 24, my - 4, mx + 24, my - 16, "s-u", 2.4) + camino(`M${mx - 32} ${my - 4} a8 6 0 0 0 16 0`, "f-c s-c", 1.4) + camino(`M${mx + 16} ${my - 16} a8 6 0 0 0 16 0`, "sin s-u", 1.4) + circ(mx - 24, my - 12, 4, "f-c");
      s += t(122, y + 24, n, { s: 13.5, c: i === 4 ? "tx tu tb ti" : "tx tu tb" });
      s += parrafo(122, y + 42, d, 200, { s: 12, c: "tx2" }).s;
      s += llamada(i + 1, 22, y + 35);
    });
    return svg(W, 432, "Principios de aplicación", "Cinco principios, cada uno con su dibujo: norma mínima (la barra del convenio supera el mínimo del Estatuto, nunca baja de él); norma más favorable (entre 25 y 15 minutos de descanso se elige 25); irrenunciabilidad de derechos (un candado); condición más beneficiosa (la taza del descanso del café que se conserva), e in dubio pro operario (la balanza se inclina hacia la persona trabajadora).", s);
  });
}
