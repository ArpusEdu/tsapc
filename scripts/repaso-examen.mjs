#!/usr/bin/env node
/* Repaso para un examen: una sola página con SOLO lo que entra.
   Uso: node scripts/repaso-examen.mjs <unidad>   (lee <unidad>/examen/datos.json y escribe <unidad>/examen/index.html)
   - Lo de la profe sale tal cual de <unidad>/repaso/contenido.json (conceptos del rango «conceptos»).
   - El test de la profe sale de «impres» (rango «test»); las tarjetas, de app/preguntas/<unidad>.json (bloques de esos conceptos).
   - Mapa, casos con respuesta modelo, chuleta y plan son de Enfoque y van en datos.json. */
import fs from "node:fs"; import path from "node:path"; import { fileURLToPath } from "node:url"; import { createRequire } from "node:module"; import { conSeguridad } from "./csp.mjs";
const RAIZ = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const u = process.argv[2];
if (!u || !/^[a-z0-9-]+$/.test(u)) { console.error("Uso: node scripts/repaso-examen.mjs <unidad>"); process.exit(1); }
const leer = (p) => JSON.parse(fs.readFileSync(path.join(RAIZ, p), "utf8"));
const D = leer(u + "/examen/datos.json"), C = leer(u + "/repaso/contenido.json");
const P = fs.existsSync(path.join(RAIZ, "app/preguntas/" + u + ".json")) ? leer("app/preguntas/" + u + ".json") : { tarjetas: [] };
const esc = (s) => String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]);
const [desde, hasta] = D.conceptos;
/* la unidad en la app: color, código y asignatura para la ruta y el portaobjetos */
const DATOS = createRequire(import.meta.url)("../app/datos.js"), APP = DATOS.UNIDADES.find((x) => x.id === u);
if (!APP) throw new Error("La unidad " + u + " no está en app/datos.js");
const ICO = (id) => '<svg class="ico" aria-hidden="true" focusable="false"><use href="../../assets/corte/iconos.svg#i-' + id + '"/></svg>';

/* conceptos del rango, con su bloque */
let n = 0; const cs = [], bloques = new Set();
C.bloques.forEach((b, i) => b.conceptos.forEach((k) => { n++; if (n >= desde && n <= hasta) { cs.push({ n, k, bi: i, bt: b.titulo }); bloques.add("b" + i); } }));
const tarjetas = (P.tarjetas || []).filter((t) => bloques.has(t.bloque));
/* test: con «test» [desde, hasta] salen las preguntas numeradas de la profe; sin él, todas las preguntas rápidas de «impres» */
const test = D.test ? ((C.impres && C.impres[0] && C.impres[0].items) || []).filter(([q]) => { const m = /^(\d+)\./.exec(q); return m && +m[1] >= D.test[0] && +m[1] <= D.test[1]; })
  : (C.impres || []).flatMap((g) => g.items || []);
/* títulos de sección; «textos» en datos.json los cambia (p. ej., un examen con días por delante) */
const T = Object.assign({ plan: "Plan para hoy", test: D.test ? "Test de la profe (preguntas " + D.test[0] + " a " + D.test[1] + ")" : "Preguntas rápidas", casos: "Casos de las actividades", casosNota: "Respuestas modelo de Enfoque, hechas solo con lo que dicen las diapositivas.", chuleta: "Chuleta para mañana", chuletaSub: "Mañana, antes de entrar, solo esto. Nada nuevo." }, D.textos || {});

const concepto = ({ n, k }) => {
  const defs = (k.defs || []).map((d) => "<li><b>" + esc(d.t) + ":</b> " + (d.diapo ? "«" + esc(d.diapo) + "»" : esc(d.facil || "")) + "</li>").join("");
  const imgs = (k.imgs || []).map((im) => '<figure><img src="../repaso/' + esc(im.src) + '" alt="' + esc(im.alt) + '" loading="lazy"><figcaption>' + esc(im.alt) + "</figcaption></figure>").join("");
  return '<article class="cx" id="c' + n + '"><header class="cx-cab"><span class="cx-n">' + n + '</span><div><h3>' + k.titulo + '</h3><p class="cx-f">' + esc(k.fuente) + (k.lv === 1 ? ' · <span class="imp">imprescindible</span>' : "") + "</p></div></header>" +
    '<div class="profe"><p class="et">Lo que dice la profe</p><div class="profe-t">' + k.prof + "</div>" + (defs ? '<ul class="defs">' + defs + "</ul>" : "") + "</div>" + imgs +
    (k.entiende ? '<p class="ent"><b>Entiéndelo:</b> ' + k.entiende + "</p>" : "") +
    (k.truco ? '<p class="truco"><b>Truco:</b> ' + k.truco + "</p>" : "") +
    (k.q ? '<p class="pq"><b>Ponte a prueba:</b> ' + k.q + "</p>" : "") + "</article>";
};

const fecha = new Date(D.fecha + "T12:00:00"), DIAS = ["domingo", "lunes", "martes", "miércoles", "jueves", "viernes", "sábado"], MESES = ["enero", "febrero", "marzo", "abril", "mayo", "junio", "julio", "agosto", "septiembre", "octubre", "noviembre", "diciembre"];
const html = `<!doctype html>
<html lang="es" data-subject="${esc(APP.s)}">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
<title>Examen · ${esc(D.titulo)} · Enfoque</title>
<meta name="description" content="Repaso para el examen de ${esc(D.asignatura)}: diapositivas ${esc(D.diapositivas)}.">
<link rel="icon" href="../../assets/enfoque/favicon.svg" type="image/svg+xml">
<script src="../../assets/tema.js"></script>
<link rel="preload" href="../../assets/corte/fuentes/atkinson-400.woff2" as="font" type="font/woff2" crossorigin>
<link rel="preload" href="../../assets/corte/fuentes/atkinson-700.woff2" as="font" type="font/woff2" crossorigin>
<link rel="preload" href="../../assets/corte/fuentes/fraunces-var.woff2" as="font" type="font/woff2" crossorigin>
<link rel="stylesheet" href="../../assets/corte/tokens.css">
<link rel="stylesheet" href="../../assets/corte/base.css">
<link rel="stylesheet" href="../../assets/corte/componentes.css">
<style>
body{margin:0;background:var(--c-fondo);color:var(--c-tinta);font-family:var(--f-texto,"Atkinson Hyperlegible",system-ui,sans-serif);line-height:1.55}
.hoja{max-width:760px;margin:0 auto;padding:16px 16px 96px}
.hoja>.top-barra{margin-bottom:var(--e-3)}
.hoja>.portaobjetos{margin-top:var(--e-1)}
h1,h2,h3{font-family:var(--f-titulo,"Fraunces",Georgia,serif);line-height:1.15;margin:0}
h1 em{color:var(--c-eosina,#c2185b)}
h2{font-size:1.6rem;margin:40px 0 12px;scroll-margin-top:64px}
h3{font-size:1.2rem}
.sub{color:var(--c-tinta-2);margin:6px 0 0}
.indice{display:flex;flex-wrap:wrap;gap:8px;margin:18px 0 0;padding:0;list-style:none}
.indice a{display:inline-flex;align-items:center;min-height:44px;padding:0 14px;border-radius:999px;border:1.5px solid var(--c-linea-suave);background:var(--c-tarjeta);color:var(--c-tinta);text-decoration:none;font-weight:700;font-size:.92rem}
.plan ol{margin:0;padding-left:1.3em}.plan li{margin:6px 0}.plan small{color:var(--c-tinta-2)}
.mapa{display:grid;gap:12px}@media(min-width:680px){.mapa{grid-template-columns:1fr 1fr}}
.mapa h3{margin-bottom:6px}.mapa ul{margin:0;padding-left:1.1em}.mapa li{margin:5px 0}
.cx{margin:18px 0;padding:16px;border-radius:16px;background:var(--c-tarjeta);border:1.5px solid var(--c-linea-suave)}
.cx-cab{display:flex;gap:12px;align-items:flex-start}
.cx-n{flex:none;display:grid;place-items:center;width:36px;height:36px;border-radius:50%;background:var(--c-tinta);color:var(--c-hoja);font-weight:700}
.cx-f{margin:2px 0 0;font-size:.85rem;color:var(--c-tinta-2)}
.imp{font-weight:700;color:var(--c-error)}
.profe{margin-top:12px;padding:12px 14px;border-radius:12px;background:var(--fijo-papel);color:var(--fijo-tinta);border:1.5px solid rgba(34,29,46,.18)}
.et{margin:0 0 6px;font-size:.78rem;font-weight:700;letter-spacing:.02em;opacity:.75}
.profe-t :is(p,ul,ol){margin:.4em 0}.profe-t table{border-collapse:collapse;width:100%;font-size:.92rem}.profe-t td,.profe-t th{border:1px solid rgba(34,29,46,.25);padding:6px;vertical-align:top}
.tw{overflow-x:auto}
.defs{margin:10px 0 0;padding-left:1.1em;font-size:.95rem}
.tapado .profe-t,.tapado .defs{filter:blur(6px);user-select:none}
.tapado .profe{cursor:pointer}
figure{margin:12px 0 0}figure img{max-width:100%;height:auto;border-radius:10px;display:block}figcaption{font-size:.8rem;color:var(--c-tinta-2);margin-top:4px}
.ent,.truco,.pq{margin:10px 0 0}.truco{padding:8px 12px;border-radius:10px;background:var(--c-aviso-suave,rgba(255,200,0,.15))}
.pq{font-weight:700}
/* las preguntas que se abren: .tarjeta del sistema y la señal de desplegable de componentes.css */
details.tarjeta{margin:10px 0;padding:0}
details.tarjeta>summary{padding:12px 16px;font-weight:700}
details[open]{background:var(--fijo-papel);color:var(--fijo-tinta)}
details>div{padding:0 16px 14px}
.caso p{margin:6px 0}
.chuleta li{margin:7px 0}
.herr{position:sticky;top:0;z-index:5;display:flex;gap:8px;flex-wrap:wrap;align-items:center;padding:8px 0;background:var(--c-fondo)}
:focus-visible{outline:3px solid var(--c-foco,#2846a8);outline-offset:2px}
@media print{.herr,.indice,.top-barra{display:none}.cx,details{break-inside:avoid}details>div{display:block}}
@media (prefers-reduced-motion:reduce){*{scroll-behavior:auto!important}}
</style>
</head>
<body>
<main class="hoja">
<div class="top-barra"><a class="mc-back" href="../../app/#/examen/${esc(D.evento)}">${ICO("volver")}Volver al examen</a><a class="top-marca" href="../../app/#/hoy" aria-label="Enfoque: ir a Hoy"><img class="logo-papel" src="../../assets/enfoque/logo.svg" width="120" height="32" alt=""><img class="logo-noche" src="../../assets/enfoque/logo-noche.svg" width="120" height="32" alt=""></a></div>
<nav aria-label="Estás en"><ol class="ruta"><li><a href="../../app/#/asignatura/${esc(APP.s)}">${esc(DATOS.ASIGNATURAS[APP.s].nombre)}</a></li><li><a href="../../app/#/unidad/${esc(u)}">${esc(APP.codigo)}</a></li><li><span aria-current="page">Examen</span></li></ol></nav>
<div class="portaobjetos"><div class="porta-etq" aria-hidden="true"><span class="porta-cod">${esc(APP.codigo.toUpperCase())}</span><span class="porta-diap">diap. ${esc(String(D.diapositivas).replace(/ a /g, "–"))}</span></div><div class="porta-muestra">
<h1>Repaso para el <em>examen</em></h1>
<p class="sub"><b>${esc(D.titulo)}</b> · ${DIAS[fecha.getDay()]} ${fecha.getDate()} de ${MESES[fecha.getMonth()]}. Solo lo que entra: ${cs.length} conceptos, ${test.length} preguntas del test, ${D.casos.length} casos y ${tarjetas.length} tarjetas.</p></div></div>
<ul class="indice"><li><a href="#plan">Plan</a></li><li><a href="#mapa">El tema en 1 minuto</a></li><li><a href="#diapos">Diapositiva a diapositiva</a></li><li><a href="#test">Test</a></li><li><a href="#casos">Casos</a></li><li><a href="#tarjetas">Tarjetas</a></li><li><a href="#chuleta">Chuleta</a></li></ul>

<section id="plan" class="plan"><h2>${esc(T.plan)}</h2><div class="tarjeta caja"><ol>${D.plan.map(([a, b]) => "<li>" + esc(a) + " <small>· " + esc(b) + "</small></li>").join("")}</ol></div></section>

<section id="mapa"><h2>El tema en 1 minuto</h2><div class="mapa">${D.mapa.map((m) => '<div class="tarjeta caja"><h3>' + esc(m.titulo) + '</h3><p class="cx-f">Diapositivas ' + esc(m.diap) + "</p><ul>" + m.lineas.map((l) => "<li>" + l + "</li>").join("") + "</ul></div>").join("")}</div></section>

<section id="diapos" class="tapado"><h2>Diapositiva a diapositiva</h2>
<div class="herr"><button type="button" class="boton secundario" id="tapar" aria-pressed="true">Destapar todo</button><span class="cx-f">Lo de la profe empieza tapado: dilo en voz alta y toca cada diapositiva para comprobar. Relee solo lo que falles.</span></div>
${cs.map(concepto).join("\n")}
</section>

<section id="test"><h2>${esc(T.test)}</h2><p class="sub">Piensa la respuesta antes de abrir.</p>
${test.map(([q, a]) => '<details class="tarjeta"><summary>' + esc(q) + "</summary><div>" + a + "</div></details>").join("\n")}
</section>

<section id="casos"><h2>${esc(T.casos)}</h2>
${D.casos.map((c) => '<div class="tarjeta caja caso"><h3>' + esc(c.titulo) + '</h3><p class="cx-f">Diapositivas ' + esc(c.diap) + "</p><p>" + esc(c.caso) + '</p><details class="tarjeta"><summary>Ver la respuesta modelo</summary><div>' + c.respuesta + "</div></details></div>").join("\n")}
<p class="cx-f">${esc(T.casosNota)}</p>
</section>

<section id="tarjetas"><h2>Tarjetas</h2><p class="sub">Dilo antes de abrir. Las que falles, repítelas al final.</p>
${tarjetas.map((t) => '<details class="tarjeta"><summary>' + esc(t.frente) + "</summary><div>" + (t.formato === "html" ? t.dorso : "<p>" + esc(t.dorso) + "</p>") + "</div></details>").join("\n")}
</section>

<section id="chuleta" class="chuleta"><h2>${esc(T.chuleta)}</h2><div class="tarjeta caja"><ul>${D.chuleta.map((x) => "<li>" + esc(x) + "</li>").join("")}</ul></div>
<p class="sub">${esc(T.chuletaSub)} Lo de la profe va tal cual; mapa, trucos, casos y chuleta son de Enfoque.</p></section>
</main>
<script src="../../assets/tapar.js"></script>
<script src="../../assets/sw-register.js" defer></script>
</body>
</html>
`;
fs.writeFileSync(path.join(RAIZ, u, "examen", "index.html"), conSeguridad(html));
console.log(u + "/examen/index.html · " + cs.length + " conceptos, " + test.length + " del test, " + D.casos.length + " casos, " + tarjetas.length + " tarjetas");
