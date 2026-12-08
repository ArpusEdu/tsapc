/* Enfoque · ningún emoji a la vista (decisión del usuario, 2026-12-08). Los iconos se dibujan con el sprite
   assets/corte/iconos.svg, con SVG en línea o con CSS; tampoco valen los símbolos Unicode que hacen de icono (✓ ✗ ★ ▶ ⚠ …)
   ni las flechas sueltas de los botones y enlaces («← Volver», «Siguiente →»).
   Se recorre lo publicado (HTML, JS, CSS, JSON fuera de docs/, scripts/ y tests/). Se dejan:
   - lo que va dentro de <i hidden>…</i> (los repasos guardan ahí el emoji para que los scripts lean el mismo texto);
   - lo que pintan los scripts de las páginas que lo limpian al pintar (assets/sin-emoji.js, o sinEmo en los repasos):
     sus emojis y símbolos pasan a icono, marca de color o <i hidden>. El HTML fijo y las flechas de los botones sí se miran.
   Lo de la profe tampoco lleva ninguno (2026-12-08): no venían de sus PDF, se añadieron al hacer los repasos. En el dato
   fuente (prof de contenido.json, profe.* de app/sesiones, app/profe) un color pasa a palabra («(rojo)»), un aviso a
   «Atención:» y un adorno se quita, sin tocar sus palabras. Se queda la notación de sus diapositivas (⬇, ♀, ♂, ↔).
   Las flechas dentro de una frase («ADN → ARN → proteína», «5' → 3'») son notación del contenido y se quedan. */
import { test } from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import { execSync } from "node:child_process";
import { fileURLToPath } from "node:url";

const RAIZ = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const EMOJI = /\p{Emoji_Presentation}|\p{Extended_Pictographic}️|(?=\p{Extended_Pictographic})[\u{1F000}-\u{1FAFF}]/u;
const SIMBOLO = /[✓✔✗✘★☆⚠▶◀▾▴◆◇⏮⏭⏸⏯■✕✖↻↺☰✎⏱]/u;
/* flecha que hace de icono: sola en un elemento, al principio o al final de un botón/enlace, o sola en una cadena */
const FLECHA = /<(?:a|button|summary)\b[^>]*>\s*[←→‹›]|[←→‹›]\s*<\/(?:a|button|summary)>|>[←→‹›]<|(?<![0-9A-Za-z\\])["'`][←→‹›]|[←→‹›]["'`]|["'`] [←→‹›] ["'`]/u;

const leer = (f) => fs.readFileSync(path.join(RAIZ, f), "utf8");
const publicados = execSync("git ls-files --cached --others --exclude-standard", { cwd: RAIZ }).toString().trim().split("\n")
  .filter((f) => /\.(html|js|mjs|css|json|svg|webmanifest)$/.test(f))
  .filter((f) => !/^(docs|scripts|tests|assets\/vendor|\.github|\.impeccable|\.claude)\//.test(f))
  .filter((f) => f !== "assets/sin-emoji.js");   /* el limpiador lleva escritos los emojis que busca */

export function fallos(f) {
  let t = leer(f);
  const out = [];
  const mira = (s, todo) => s.split("\n").forEach((l) => {
    if (todo === null) l = l.replace(/\p{Extended_Pictographic}️/gu, "");   /* forma emoji: la esconde el limpiador */
    const m = (todo && l.match(EMOJI)) || (todo !== false && l.match(SIMBOLO)) || l.match(FLECHA);
    if (m) { const k = l.indexOf(m[0]); out.push("«" + m[0].trim() + "» … " + l.slice(Math.max(0, k - 50), k + 40).trim()); }
  });
  if (f.endsWith(".json")) {
    /* los datos de la app y el contenido de los repasos (lo lee el mapa de la app) se limpian al pintarse */
    if (/^app\//.test(f) || /\/repaso\/contenido\.json$/.test(f)) return out;
    const pagina = path.join(path.dirname(f), "index.html");
    if (fs.existsSync(path.join(RAIZ, pagina)) && /sin-emoji\.js/.test(leer(pagina))) return out;
    mira(t, true); return out;
  }
  if (!f.endsWith(".html")) { mira(t, true); return out; }
  t = t.replace(/<i hidden>[^<]*<\/i>/g, "");
  const limpiaAlPintar = /function sinEmo\(|sin-emoji\.js|simulacro-enfoque\.js/.test(t);
  /* en esas páginas lo que pintan los scripts pasa por el limpiador: ahí solo se miran las flechas de los botones,
     y los datos (const D = {…} en una línea) ni eso */
  t.split(/(<script\b[\s\S]*?<\/script>)/).forEach((trozo, i) => {
    const js = i % 2 && limpiaAlPintar;
    if (js) trozo = trozo.replace(/^\s*(?:const|var|let) [A-Z_]+\s*=\s*[[{].*$/gm, "");
    mira(trozo, js ? null : true);   /* null: sin mirar emojis (los esconde el limpiador), sí símbolos y flechas */
  });
  return out;
}

test("hay archivos publicados que mirar", () => assert.ok(publicados.length > 50));

test("la app y los simulacros limpian los emojis de los datos al pintarlos", () => {
  assert.match(leer("app/index.html"), /<script src="\.\.\/assets\/sin-emoji\.js"/);
  assert.match(leer("assets/simulacro-enfoque.js"), /sin-emoji\.js/);
});

for (const f of publicados) test("sin emojis · " + f, () => assert.deepEqual(fallos(f), [], f));

/* lo de la profe en el dato fuente: ni emojis ni símbolos-icono (esto no pasa por el limpiador al pintar) */
function profeConEmoji(o, ruta = "", dentro = false, out = []) {
  for (const [k, v] of Object.entries(o)) {
    const r = ruta + "." + k, es = dentro || k === "prof" || k === "profe";
    if (typeof v === "string") { if (es) { const m = v.match(EMOJI) || v.match(SIMBOLO); if (m) out.push(r + " «" + m[0] + "»"); } }
    else if (v && typeof v === "object") profeConEmoji(v, r, es, out);
  }
  return out;
}
const fuentesProfe = publicados.filter((f) => /\/repaso\/contenido\.json$|^app\/sesiones\/.+\.json$|^app\/profe\/.+\.json$/.test(f));
test("hay datos de la profe que mirar", () => assert.ok(fuentesProfe.length > 40));
for (const f of fuentesProfe) test("lo de la profe sin emojis · " + f, () => {
  const o = JSON.parse(leer(f));
  assert.deepEqual(profeConEmoji(/^app\/profe\//.test(f) ? { profe: o } : o), [], f);
});
