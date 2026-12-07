import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { createRequire } from "node:module";
const req = createRequire(import.meta.url);
const L = req("../app/logica.js");
const AG = JSON.parse(readFileSync(new URL("../docs/corte/agenda-2026-27.json", import.meta.url), "utf8"));
const copia = (o) => JSON.parse(JSON.stringify(o));

test("la agenda del repo es válida", () => {
  assert.equal(L.agendaValida(AG), true);
});

test("agenda mal hecha: falta algo, fechas imposibles o ids repetidos", () => {
  for (const m of [null, [], "x", 5, {}]) assert.equal(L.agendaValida(m), false);
  const rotas = [
    (a) => { delete a.eventos; },
    (a) => { a.eventos = {}; },
    (a) => { a.eventos[0].fecha = "2026-02-30"; },
    (a) => { a.eventos[0].fecha = "3/11/2026"; },
    (a) => { delete a.eventos[0].id; },
    (a) => { delete a.eventos[0].titulo; },
    (a) => { a.eventos[0].hora = "25:00"; },
    (a) => { a.eventos[0].cierre = "2026-11-04"; },
    (a) => { a.eventos[1].id = a.eventos[0].id; },
    (a) => { a.eventos.push(null); },
    (a) => { a.calendario[0].hasta = "2026-13-01"; },
    (a) => { a.curso.inicio = ""; },
    (a) => { delete a.horario; },
  ];
  rotas.forEach((f, i) => { const a = copia(AG); f(a); assert.equal(L.agendaValida(a), false, "caso " + i); });
  const vacia = copia(AG); vacia.eventos = []; assert.equal(L.agendaValida(vacia), true, "sin eventos también vale");
});

test("elegir agenda: la que llega si es buena; si no, la última buena; si no, ninguna", () => {
  const buena = L.elegirAgenda(AG, null);
  assert.equal(buena.origen, "red"); assert.equal(buena.agenda, AG); assert.equal(buena.guardar, JSON.stringify(AG));
  const mala = copia(AG); mala.eventos[0].fecha = "mañana";
  for (const llega of [null, mala, "<html>"]) {
    const r = L.elegirAgenda(llega, buena.guardar);
    assert.equal(r.origen, "copia"); assert.deepEqual(r.agenda, AG); assert.equal(r.guardar, null, "no se pisa la buena");
    assert.deepEqual(L.elegirAgenda(llega, null), { agenda: null, origen: null, guardar: null });
    assert.equal(L.elegirAgenda(llega, "{roto").agenda, null);
    assert.equal(L.elegirAgenda(llega, JSON.stringify(mala)).agenda, null, "una copia mala tampoco vale");
  }
});

test("la última agenda buena no va en la copia de seguridad", () => {
  const C = req("../assets/copia.js");
  assert.ok(C.RUIDO.has(L.AGENDA_KEY));
});

test("los JS de la app se pueden analizar (un error de comillas tira la app entera)", async () => {
  const vm = await import("node:vm");
  for (const f of ["app.js", "logica.js", "plan.js", "estudio.js", "sesion.js", "quiz.js"]) {
    assert.doesNotThrow(() => new vm.Script(readFileSync(new URL("../app/" + f, import.meta.url), "utf8")), f);
  }
});

test("fechas corregidas: solo ids y días válidos; la agenda recibida no cambia", () => {
  assert.deepEqual(L.fechasLimpias({ "lab-examen-u2": "2026-12-10", "x y": "2026-12-10", malo: "2026-02-30", otro: 5 }), { "lab-examen-u2": "2026-12-10" });
  assert.deepEqual(L.fechasLimpias(null), {}); assert.deepEqual(L.fechasLimpias([]), {});
  const antes = JSON.stringify(AG);
  const ent = AG.eventos.find((e) => e.cierre), ex = AG.eventos.find((e) => e.tipo === "examen");
  const g = L.conFechas(AG, { [ent.id]: "2026-12-14", [ex.id]: "2026-12-15", "no-existe": "2026-12-16" });
  assert.equal(JSON.stringify(AG), antes, "no muta");
  const e2 = g.eventos.find((e) => e.id === ent.id), x2 = g.eventos.find((e) => e.id === ex.id);
  assert.equal(e2.fecha, "2026-12-14"); assert.equal(e2.fechaAgenda, ent.fecha);
  /* el cierre se mueve los mismos días (de 3 nov 23:59 con cierre el 4 a las 00:00 → 15 dic 00:00) */
  assert.equal(e2.cierre, "2026-12-15T" + ent.cierre.split("T")[1]);
  assert.equal(x2.fecha, "2026-12-15"); assert.equal(g.eventos.length, AG.eventos.length);
  assert.equal(L.agendaValida(g), true);
  const sin = L.conFechas(AG, { [ex.id]: ex.fecha });
  assert.equal(sin.eventos.find((e) => e.id === ex.id), ex, "la misma fecha no cuenta como corregida");
  const evs = L.prepararEventos(g), p = evs.find((e) => e.id === ex.id);
  assert.equal(L.clave(p.date), "2026-12-15");
});

test("recordatorios: se crean, se limpian y duran todo su día, como un examen", () => {
  assert.equal(L.nuevoRecordatorio({ titulo: "  ", fecha: "2026-12-10" }, "r1"), null);
  assert.equal(L.nuevoRecordatorio({ titulo: "Bata", fecha: "10/12/2026" }, "r1"), null);
  assert.equal(L.nuevoRecordatorio({ titulo: "Bata", fecha: "2026-12-10" }, "R mal"), null);
  const r = L.nuevoRecordatorio({ titulo: "  Llevar   la bata ", fecha: "2026-12-10", asig: "lab", unidad: "lab2" }, "r1");
  assert.deepEqual(r, { id: "r1", titulo: "Llevar la bata", fecha: "2026-12-10", asig: "lab", unidad: "lab2" });
  assert.equal(L.nuevoRecordatorio({ titulo: "x".repeat(200), fecha: "2026-12-10" }, "r2").titulo.length, 80);
  assert.deepEqual(L.recordatoriosLimpios([r, r, null, { id: "r3", titulo: "x", fecha: "mal" }, "z"]), [r], "fuera repetidos y rotos");
  assert.deepEqual(L.recordatoriosLimpios("no"), []);
  const [p] = L.prepararRecordatorios([r]);
  assert.equal(p.tipo, "recordatorio"); assert.equal(p.mio, true); assert.equal(p.s, "lab");
  assert.equal(L.sigue(p, new Date(2026, 11, 10, 23, 30)), true, "sigue todo el día");
  assert.equal(L.sigue(p, new Date(2026, 11, 11, 0, 1)), false, "al día siguiente ya no");
  assert.equal(L.prepararRecordatorios([{ id: "r9", titulo: "Ing", fecha: "2026-12-10", asig: "ingles" }])[0].s, "ing");
});

test("lo que viene: agenda con tus fechas y tus recordatorios, nada pasado, por fecha", () => {
  const n = new Date(2026, 11, 8, 18, 0);
  const evs = L.prepararEventos(AG);
  const recs = [
    { id: "r-ayer", titulo: "Ayer", fecha: "2026-12-07" },
    { id: "r-hoy", titulo: "Hoy", fecha: "2026-12-08" },
    { id: "r-luego", titulo: "Luego", fecha: "2027-01-20" },
  ];
  const l = L.proximas(evs, recs, n);
  assert.ok(l.every((e) => L.sigue(e, n)), "nada pasado");
  assert.ok(!l.some((e) => e.id === "r-ayer"));
  assert.ok(l.some((e) => e.id === "r-hoy") && l.some((e) => e.id === "r-luego"));
  assert.ok(!l.some((e) => e.fecha < "2026-12-08"));
  for (let i = 1; i < l.length; i++) assert.ok(l[i - 1].fecha <= l[i].fecha, "ordenado");
  /* un examen de hoy sigue en la lista aunque ya haya pasado su hora */
  const ex = AG.eventos.find((e) => e.tipo === "examen");
  const hoy = L.prepararEventos(L.conFechas(AG, { [ex.id]: "2026-12-08" }));
  assert.ok(L.proximas(hoy, [], new Date(2026, 11, 8, 23, 0)).some((e) => e.id === ex.id));
});

test("tus fechas y recordatorios van en la copia de seguridad (tsapc:v2)", () => {
  const S = req("../assets/store.js"), C = req("../assets/copia.js");
  const m = new Map(), storage = { get length() { return m.size; }, key: (i) => [...m.keys()][i] ?? null, getItem: (k) => (m.has(k) ? m.get(k) : null), setItem: (k, v) => m.set(k, String(v)), removeItem: (k) => m.delete(k) };
  const s = S.crear({ storage });
  assert.ok(s.set("personal.fechas", { "lab-examen-u2": "2026-12-10" }));
  assert.ok(s.set("personal.recordatorios", [{ id: "r1", titulo: "Bata", fecha: "2026-12-10" }]));
  storage.setItem(L.AGENDA_KEY, JSON.stringify(AG));
  const copia = C.construirCopia(storage, "x");
  const v2 = JSON.parse(copia.claves[S.CLAVE]);
  assert.deepEqual(v2.personal.fechas, { "lab-examen-u2": "2026-12-10" });
  assert.equal(v2.personal.recordatorios[0].titulo, "Bata");
  assert.ok(!(L.AGENDA_KEY in copia.claves));
});

test(".ics: RFC 5545, CRLF, escapes, plegado a 75 octetos, día entero o con hora y uid estable", () => {
  const largo = "Examen · " + "Técnicas generales de laboratorio, unidad 2; ".repeat(4);
  const items = [
    { uid: "lab-examen-u2@enfoque-tsapc", titulo: largo, fecha: "2026-12-31", nota: "En horario de clase, aula 3; traer bata" },
    { uid: "fisio-infografia@enfoque-tsapc", titulo: "Fisiopatología · Infografía", fecha: "2026-12-14", hora: "23:59" },
    { uid: "r1@enfoque-tsapc", titulo: "Tu recordatorio", fecha: "2026-12-10" },
    { uid: "malo", titulo: "x", fecha: "2026-02-30" },
  ];
  const t = L.calendarioIcs(items, new Date(Date.UTC(2026, 11, 8, 10, 5, 9, 123)));
  assert.ok(t.endsWith("END:VCALENDAR\r\n"));
  assert.ok(!/[^\r]\n/.test(t), "solo CRLF");
  const lineas = t.split("\r\n").slice(0, -1);
  for (const l of lineas) assert.ok(Buffer.byteLength(l, "utf8") <= 75, "línea de más de 75 octetos: " + l);
  const desplegado = t.replace(/\r\n /g, "");
  assert.equal(lineas[0], "BEGIN:VCALENDAR"); assert.ok(lineas.includes("VERSION:2.0")); assert.ok(lineas.some((l) => l.startsWith("PRODID:")));
  assert.equal((desplegado.match(/BEGIN:VEVENT/g) || []).length, 3, "la fecha imposible no entra");
  assert.ok(desplegado.includes("DTSTAMP:20261208T100509Z"));
  /* día entero: DTEND es el día siguiente (aquí, cambio de año) */
  assert.ok(desplegado.includes("DTSTART;VALUE=DATE:20261231\r\nDTEND;VALUE=DATE:20270101"));
  assert.ok(desplegado.includes("DTSTART:20261214T235900\r\n"));
  assert.ok(desplegado.includes("UID:lab-examen-u2@enfoque-tsapc"));
  assert.ok(desplegado.includes("SUMMARY:" + largo.replace(/,/g, "\\,").replace(/;/g, "\\;")));
  assert.ok(desplegado.includes("DESCRIPTION:En horario de clase\\, aula 3\\; traer bata"));
  assert.ok(/^ /m.test(t), "las líneas largas se pliegan");
  /* plegar no parte una letra con tilde ni un emoji */
  const raro = L.calendarioIcs([{ uid: "e", titulo: "ñ".repeat(60) + "🔬".repeat(10), fecha: "2026-12-10" }], new Date(0));
  assert.ok(!raro.includes("\uFFFD") && Buffer.from(raro, "utf8").toString("utf8").replace(/\r\n /g, "").includes("ñ".repeat(60) + "🔬".repeat(10)));
  assert.equal(L.calendarioIcs(items, new Date(0)), L.calendarioIcs(items, new Date(0)), "igual entrada, igual archivo");
  assert.equal(L.icsTexto("a\\b\nc"), "a\\\\b\\nc");
});

test(".ics de lo que viene con tus fechas y recordatorios", () => {
  const ex = AG.eventos.find((e) => e.tipo === "examen" && !e.hora);
  const evs = L.prepararEventos(L.conFechas(AG, { [ex.id]: "2027-01-12" }));
  const lista = L.proximas(evs, [{ id: "r1", titulo: "Llevar bata", fecha: "2026-12-10" }], new Date(2026, 11, 8, 12));
  const t = L.calendarioIcs(lista.map((e) => ({ uid: e.id + "@enfoque-tsapc", titulo: e.titulo, fecha: e.fecha, hora: e.hora || null })), new Date(0)).replace(/\r\n /g, "");
  assert.ok(t.includes("UID:" + ex.id + "@enfoque-tsapc\r\nDTSTAMP:19700101T000000Z\r\nDTSTART;VALUE=DATE:20270112"));
  assert.ok(t.includes("UID:r1@enfoque-tsapc"));
  assert.ok(!/DTSTART[^\r]*:2026(0|1[01])/.test(t), "nada pasado");
});
