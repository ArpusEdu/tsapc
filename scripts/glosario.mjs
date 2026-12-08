#!/usr/bin/env node
/* Enfoque · glosario de la lupa: término → definición literal de la profe, por unidad.
   Uso: node scripts/glosario.mjs [unidad…]          → escribe <u>/repaso/lupa.json (sin unidades: todas las que tienen repaso)
        node scripts/glosario.mjs [unidad…] --comprobar → solo dice si están al día (sale con 1 si no)
   Fuente: «Lo que dice la profe» (prof) de cada concepto de <u>/repaso/contenido.json, que es texto literal del PDF
   (lo vigila tests/fuentes.test.mjs). La diapositiva sale de docs/fuentes/<u>.txt (página donde está la definición) o, si
   no hay .txt, de «fuente» del concepto cuando nombra una sola diapositiva. Si no se sabe, no se pone.
   Solo se cogen frases que definen sin duda: «Término: definición», «El término es el/la/un…», «Se denomina término a…»
   y, en un concepto titulado «Definición de X», un texto que empieza por «es…». La definición se copia tal cual (es un trozo
   exacto del texto de la profe sin etiquetas); nunca se escribe ni se resume. Ante la duda, el término se queda fuera.
   assets/lupa.js lo lee y marca el término en los demás conceptos de la página. */
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const RAIZ = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");

const ENT = { "&lt;": "<", "&gt;": ">", "&amp;": "&", "&quot;": '"', "&#39;": "'", "&nbsp;": " " };
/* el texto de la profe en trozos de bloque (párrafo, viñeta, celda), sin etiquetas */
export const trozos = (html) => String(html || "")
  .replace(/<\/(li|p|td|th|h\d|div|dd|dt)>|<br\s*\/?>|<(li|ul|ol|p|tr|table|dl|dd|dt)\b[^>]*>/g, "\n")
  .replace(/<[^>]+>/g, "").replace(/&[a-z]+;|&#\d+;/g, (m) => ENT[m] || m)
  .split("\n").map((s) => s.replace(/[ \t ]+/g, " ").trim()).filter(Boolean);

/* palabras que encabezan listas o apartados, no conceptos */
const GENERICOS = new Set(("ejemplo ejemplos nota notas tipos tipo causas causa clasificación objetivo objetivos función funciones " +
  "características síntomas signos tratamiento derecha izquierda derecho izquierdo ventajas inconvenientes fases fase partes composición " +
  "localización importante recuerda material materiales procedimiento diagnóstico prevención medidas consecuencias factores riesgos " +
  "definición concepto ojo pasos etapas requisitos duración frecuencia origen estructura evolución mecanismo pronóstico complicaciones " +
  "forma formas aspecto color tamaño número uso usos utilidad aplicaciones ubicación situación resultado resultados método métodos " +
  "observación observaciones excepción excepciones también además otros otras incluye importancia cuidado atención total pared " +
  "lado nivel grado zona región valores valor normal normales actuación qué cómo cuándo dónde quién por qué para qué esquema resumen " +
  "en general tema unidad índice antes después durante ahora hoy si no sí").split(" "));
/* primeras palabras que delatan un rótulo, una orden o una frase, no un término */
const NO_EMPIEZA = new Set(("imagen imágenes foto fotos esquema tabla truco gráfica secuencia ecuación conclusión idea dos tres cuatro cinco " +
  "principales propiedades normas metodología aplicaciones final en de del con por como cómo qué explica mirar escribir contar agrupar su sus " +
  "se es son sirve causas síntomas signos tratamientos prevención hábitos según factores otras otros medidas objetivo características " +
  "funciones función no ni muy más menos cada todo toda todos todas este esta estos estas ese esa descripción fundamento puede pueden").split(" "));
/* primeras palabras de la definición que delatan que no lo es (artículo, preposición, verbo suelto, comparación) */
const NO_DEF = new Set(("el la los las lo un una unos unas en con de del a al por para sin tras desde hasta entre sobre según se su sus que " +
  "muy más menos tiene tienen hay puede pueden es son está están inferior superior fuera cualquier causas mayores menores distintos distintas varios varias").split(" "));
const DENTRO = new Set(["y", "que", "en", "más", "menos", "muy", "antes", "después", "no"]);
const ART = /^(?:el|la|los|las|lo|un|una)\s+/i;
const PALABRA = "[A-Za-zÁÉÍÓÚÜÑáéíóúüñ][A-Za-zÁÉÍÓÚÜÑáéíóúüñ-]*";
/* término: de 1 a 4 palabras, sin cifras ni signos raros; puede llevar su sigla entre paréntesis («Presión arterial (PA)») */
const TERMINO = new RegExp("^" + PALABRA + "(?: " + PALABRA + "){0,3}(?: \\([A-ZÁÉÍÓÚÑ0-9-]{2,8}\\))?$");

function limpiaTermino(t) {
  t = t.replace(ART, "").trim();
  if (!TERMINO.test(t) || t.length < 4 || t.length > 45) return null;
  const sin = t.replace(/\s*\([^)]*\)$/, "").toLowerCase();
  const ws = sin.split(" ");
  /* «y» junta dos cosas; «que», «en», «más»… hacen del rótulo una frase («El detergente más utilizado», «La última muestra que entra») */
  if (GENERICOS.has(sin) || NO_EMPIEZA.has(ws[0]) || ws.some((w) => DENTRO.has(w)) || ws.every((w) => GENERICOS.has(w) || w.length < 3)) return null;
  return t;
}
/* la definición: con sustancia (3 palabras o más), que empiece por letra y no por artículo, preposición o verbo suelto;
   que no sea una lista («A, B y C»), un esquema con flechas o signos, ni un rótulo que acaba en dos puntos */
function definicionBuena(d, frase) {   /* frase: la definición es la frase entera, con el término dentro */
  if (!d || !/^[A-Za-zÁÉÍÓÚÜÑáéíóúüñ]/.test(d) || d.split(/\s+/).length < 3 || d.length < 15 || d.length > 400) return false;
  if (!frase && NO_DEF.has(d.split(/[\s,]/)[0].toLowerCase())) return false;
  if (/[→←↑↓⬇⬆=×[\]]| [+/] |:\s*$|\s\d+\.$|\bvs\b|\.\.\./.test(d)) return false;
  const comas = (d.match(/,/g) || []).length;
  if (!/ que /.test(d) && (comas >= 2 || (comas === 1 && / y /.test(d.split(",").pop())))) return false;
  return true;
}
/* hasta el final de la primera frase («. » y algo detrás, sin contar abreviaturas como «vit.»), sin tocar nada más */
const ABREV = /(?:^|[\s(])(?:vit|ej|aprox|pág|fig|núm|nº|dr|dra|p|pp|sr|sra)$/i;
function primeraFrase(s) {
  const re = /\.(?= \S)/g;
  for (let m; (m = re.exec(s));) if (!ABREV.test(s.slice(0, m.index))) return s.slice(0, m.index + 1);
  return s;
}

/* pares {t, def} de un concepto; def es siempre un trozo exacto de trozos(c.prof) */
export function deConcepto(c) {
  const out = [], ts = trozos(c.prof).map((x) => x.replace(/^[-•·–] /, ""));   /* sin la viñeta del PDF */
  const tituloDef = /^(?:definición|concepto) de (?:la |el |los |las )?(.+)$/i.exec(c.titulo || "");
  ts.forEach((s, i) => {
    let m;
    if (i === 0 && tituloDef && /^(?:es|son) /.test(s)) {                               /* «Definición de X» + «es …» */
      const t = limpiaTermino(tituloDef[1].trim()), d = primeraFrase(s);
      if (t && definicionBuena(d, true)) out.push({ t, def: d });
      return;
    }
    if ((m = /^([^:]{3,48}):\s+(.+)$/.exec(s))) {                                         /* «Término: definición» */
      const t = limpiaTermino(m[1]), d = primeraFrase(m[2]);
      if (t && /^[A-ZÁÉÍÓÚÑ]/.test(m[1]) && !/[a-záéíóúñ] [A-ZÁÉÍÓÚÑ][a-záéíóúñ]/.test(t) && definicionBuena(d)) out.push({ t, def: d });
      return;
    }
    const fr = primeraFrase(s);
    if ((m = new RegExp("^((?:(?:El|La|Los|Las) )?" + PALABRA + "(?: " + PALABRA + "){0,3}) (?:es|son) (?!un[oa]s? de |el más |la más )(?:el|la|los|las|un|una|aquel|aquella|aquellos|aquellas|todo|toda) ").exec(fr))) {
      const t = limpiaTermino(m[1]);                                                       /* «El X es el/un …» */
      if (t && /^[A-ZÁÉÍÓÚÑ]/.test(m[1]) && definicionBuena(fr, true)) out.push({ t, def: fr });
      return;
    }
    if ((m = new RegExp("^Se (?:denomina|llama|define|conoce como) (" + PALABRA + "(?: " + PALABRA + "){0,2}) (?:a|al|a la|a los|a las|como) \\S").exec(fr))) {
      const t = limpiaTermino(m[1]);                                                       /* «Se denomina X a …» */
      if (t && definicionBuena(fr, true)) out.push({ t, def: fr });
    }
  });
  return out;
}

const plano = (s) => s.toLowerCase().normalize("NFC").replace(/[^a-z0-9áéíóúüñ]/g, "");

/* páginas del PDF: { n, plano } */
function paginas(u, D) {
  const f = path.join(RAIZ, "docs", "fuentes", u + ".txt");
  if (!fs.existsSync(f)) return null;
  let txt = fs.readFileSync(f, "utf8");
  for (const [de, a] of D.correcciones || []) txt = txt.split(de).join(a);
  return txt.split(/^=== (?:Página|Diapositiva) (\d+).*$/m).reduce((acc, x, i, arr) => (i % 2 ? acc.concat({ n: +x, plano: plano(arr[i + 1] || "") }) : acc), []);
}

function diapositiva(def, c, pags) {
  if (pags) {
    const p = plano(def), hay = pags.filter((x) => x.plano.includes(p));
    if (hay.length === 1) return hay[0].n;
    const nums = (String(c.fuente || "").match(/\d+/g) || []).map(Number), en = hay.filter((x) => nums.includes(x.n));
    return en.length === 1 ? en[0].n : null;
  }
  const m = /^Diapositiva (\d+)\b/.exec(c.fuente || "");
  return m ? +m[1] : null;
}

export function glosario(u) {
  const D = JSON.parse(fs.readFileSync(path.join(RAIZ, u, "repaso", "contenido.json"), "utf8"));
  const pags = paginas(u, D), vistos = new Set(), terminos = [];
  let n = 0;
  for (const b of D.bloques) for (const c of b.conceptos) {
    n++;
    for (const { t, def } of deConcepto(c)) {
      const k = t.toLowerCase();
      if (vistos.has(k)) continue;
      /* con PDF: tiene que estar en él. Sin PDF: tiene que coincidir con una «definición de la diapositiva» (defs[].diapo) del
         mismo concepto, porque «prof» de esas unidades también describe imágenes y no hay con qué comprobarlo */
      if (pags ? !pags.some((x) => x.plano.includes(plano(def))) : !(c.defs || []).some((d) => d.diapo && plano(d.diapo).includes(plano(def)))) continue;
      vistos.add(k);
      const e = { t, def, n }, d = diapositiva(def, c, pags);
      if (d) e.diapo = d;
      terminos.push(e);
    }
  }
  return { unidad: u, terminos };
}

export const unidades = () => fs.readdirSync(RAIZ).filter((d) => fs.existsSync(path.join(RAIZ, d, "repaso", "contenido.json"))).sort();
export const texto = (g) => JSON.stringify(g, null, 1) + "\n";

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const args = process.argv.slice(2), comprobar = args.includes("--comprobar");
  const us = args.filter((a) => !a.startsWith("--"));
  let mal = 0, total = 0;
  for (const u of us.length ? us : unidades()) {
    const g = glosario(u), dest = path.join(RAIZ, u, "repaso", "lupa.json"), s = texto(g);
    total += g.terminos.length;
    if (comprobar) {
      const ok = fs.existsSync(dest) && fs.readFileSync(dest, "utf8") === s;
      if (!ok) { mal++; console.log(u, "DESACTUALIZADO"); }
    } else { fs.writeFileSync(dest, s); console.log(u, g.terminos.length, "términos"); }
  }
  console.log("Total:", total, "términos");
  process.exit(mal ? 1 : 0);
}
