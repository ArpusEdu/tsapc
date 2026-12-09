/* Enfoque · unidad nueva a partir del PowerPoint (o el PDF) de la profe, con el texto tal cual.
   Uso: node scripts/diapositivas.mjs <unidad> <ruta al .pptx o .pdf de la profe>   (la ruta queda fuera del repo)
   Lee docs/fuentes/<unidad>.bloques.json:
     { "titulo", "eyebrow", "h1", "clave": "gest3-repaso-v1",
       "examen": {"em","asig","examen"}, "bloques": [["Título del bloque", desde, hasta], …],
       "saltar": [n de diapositiva…], "quitar": ["regex de líneas que no deben salir (nombres de alumnos…)"] }
   Escribe:
     docs/fuentes/<unidad>.txt          texto de cada diapositiva («=== Diapositiva N»), lo que vigila tests/fuentes.test.mjs
     <unidad>/repaso/contenido.json     un concepto por diapositiva: «Lo que dice la profe» literal, en párrafos, viñetas y tablas
     <unidad>/repaso/img/dNNN-k.jpg     (solo .pptx) las imágenes de cada diapositiva (cuadros, esquemas), a 900 px de ancho
   Necesita `unzip` (.pptx) o `pdftotext` (.pdf), los dos vienen con Git para Windows; las imágenes se pasan a JPEG con
   System.Drawing de PowerShell (Windows). Nada se resume ni se reescribe: los títulos de concepto son la primera línea de la
   diapositiva (o «Diapositiva N») y la pregunta de «Ponte a prueba» solo remite a la diapositiva.
   Después: node scripts/repaso.mjs <u> → node scripts/unidad-datos.mjs <u> → node scripts/extraer-preguntas.mjs (ver CLAUDE.md). */
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { execFileSync } from "node:child_process";
import { fileURLToPath } from "node:url";

const RAIZ = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const [u, origen] = process.argv.slice(2);
if (!u || !origen) { console.error("Uso: node scripts/diapositivas.mjs <unidad> <archivo .pptx o .pdf>"); process.exit(1); }
const C = JSON.parse(fs.readFileSync(path.join(RAIZ, "docs", "fuentes", u + ".bloques.json"), "utf8"));
const quitar = (C.quitar || []).map((r) => new RegExp(r, "i"));
const fuera = (t) => quitar.some((r) => r.test(t));
const esc = (s) => String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
const tmp = fs.mkdtempSync(path.join(os.tmpdir(), "diapos-"));

/* ---------- diapositivas: [{n, items: [{tipo:"p"|"li"|"tabla", t | filas}], imgs: [ruta]}] ---------- */
function desdePptx(f) {
  execFileSync("unzip", ["-q", "-o", path.resolve(f), "ppt/presentation.xml", "ppt/_rels/*", "ppt/slides/*", "ppt/slides/_rels/*", "ppt/media/*"], { cwd: tmp });
  const leer = (p) => fs.readFileSync(path.join(tmp, "ppt", p), "utf8");
  const rel = (x) => Object.fromEntries([...x.matchAll(/<Relationship [^>]*>/g)].map((m) => [/Id="([^"]+)"/.exec(m[0])[1], /Target="([^"]+)"/.exec(m[0])[1]]));
  const R = rel(leer("_rels/presentation.xml.rels"));
  const orden = [...leer("presentation.xml").matchAll(/<p:sldId [^>]*r:id="([^"]+)"/g)].map((m) => R[m[1]]);
  const ent = (s) => s.replace(/&lt;/g, "<").replace(/&gt;/g, ">").replace(/&quot;/g, '"').replace(/&apos;/g, "'").replace(/&amp;/g, "&");
  const texto = (x) => [...x.matchAll(/<a:t>([^<]*)<\/a:t>|<a:br\/>/g)].map((m) => (m[1] != null ? ent(m[1]) : " ")).join("").replace(/\s+/g, " ").trim();
  const parrafos = (x) => [...x.matchAll(/<a:p>[\s\S]*?<\/a:p>|<a:p [\s\S]*?<\/a:p>/g)].map((p) => p[0]);
  /* imágenes que se repiten en muchas diapositivas son de la plantilla (logos, fondos): fuera */
  const usos = {};
  const diapos = orden.map((t, i) => {
    const x = leer(t), r = path.posix.join("slides/_rels", path.posix.basename(t) + ".rels");
    const rs = fs.existsSync(path.join(tmp, "ppt", r)) ? rel(leer(r)) : {};
    const items = [];
    for (const sp of x.matchAll(/<p:sp>[\s\S]*?<\/p:sp>|<p:graphicFrame>[\s\S]*?<\/p:graphicFrame>/g)) {
      const s = sp[0];
      if (s.startsWith("<p:graphicFrame")) {
        const filas = [...s.matchAll(/<a:tr[ >][\s\S]*?<\/a:tr>/g)].map((fr) => [...fr[0].matchAll(/<a:tc[ >][\s\S]*?<\/a:tc>|<a:tc\/>/g)].map((c) => parrafos(c[0]).map(texto).filter(Boolean).join(" ")));
        if (filas.length) items.push({ tipo: "tabla", filas });
        continue;
      }
      for (const p of parrafos(s)) { const tt = texto(p); if (tt) items.push({ tipo: /<a:buChar|<a:buAutoNum/.test(p) ? "li" : "p", t: tt }); }
    }
    const imgs = [...new Set([...x.matchAll(/r:embed="([^"]+)"/g)].map((m) => rs[m[1]]).filter((v) => v && /\.(png|jpe?g|emf|wmf|gif|bmp)$/i.test(v)))]
      .map((v) => path.join(tmp, "ppt", "slides", v));
    imgs.forEach((v) => { usos[v] = (usos[v] || 0) + 1; });
    return { n: i + 1, items, imgs, oculta: /<p:sld [^>]*show="0"/.test(x) };
  }).filter((d) => !d.oculta);
  diapos.forEach((d) => { d.imgs = d.imgs.filter((v) => usos[v] <= 2 && fs.statSync(v).size >= 8000); });
  return diapos;
}

function desdePdf(f) {
  const sal = path.join(tmp, "t.txt");
  execFileSync("pdftotext", ["-enc", "UTF-8", f, sal], { stdio: ["ignore", "ignore", "ignore"] });
  /* «H O M O G E N E I Z A C I Ó N» (letras espaciadas del PDF) → una palabra */
  const junta = (s) => s.replace(/(?:\b\p{Lu} ){3,}\p{Lu}\b/gu, (m) => m.replace(/ /g, ""));
  return fs.readFileSync(sal, "utf8").split("\f").map((pag, i) => {
    const items = [];
    for (const linea of pag.split("\n")) {
      /* las viñetas del PDF (●) a veces van en mitad de la línea: cada una, su punto */
      /* las flechas y viñetas del PDF salen como ˠ ˓ ⿞ (fuente de símbolos): se ven como → – • */
      linea.replace(/ˠ/g, "→").replace(/˓/g, "–").replace(/⿞/g, "•").split(/\s*●\s*/).forEach((t, k) => {
        /* las líneas no se juntan: el PDF mete pies de imagen entre medias y unirlas mezclaría frases */
        t = junta(t.trim()); if (t) items.push({ tipo: k > 0 ? "li" : "p", t });
      });
    }
    return { n: i + 1, items, imgs: [] };
  });
}

const ext = path.extname(origen).toLowerCase();
const diapos = ext === ".pptx" ? desdePptx(origen) : ext === ".pdf" ? desdePdf(origen) : null;
if (!diapos) throw new Error("Origen no válido: " + origen);
diapos.forEach((d) => { d.items = d.items.filter((it) => (it.tipo === "tabla" ? !it.filas.flat().some(fuera) : !fuera(it.t))); });

/* ---------- docs/fuentes/<u>.txt ---------- */
const lineas = (d) => d.items.map((it) => (it.tipo === "tabla" ? it.filas.map((f) => f.join(" | ")).join("\n") : (it.tipo === "li" ? "• " : "") + it.t));
fs.writeFileSync(path.join(RAIZ, "docs", "fuentes", u + ".txt"),
  diapos.map((d) => "=== Diapositiva " + d.n + (d.imgs.length ? " [" + d.imgs.length + " imagen(es)]" : "") + "\n" + lineas(d).join("\n")).join("\n\n") + "\n");

/* ---------- imágenes (.pptx): a JPEG, 900 px de ancho como mucho ---------- */
const dirImg = path.join(RAIZ, u, "repaso", "img");
const saltar = new Set(C.saltar || []);
const usada = (d) => !saltar.has(d.n) && C.bloques.some(([, a, b]) => d.n >= a && d.n <= b);
const trabajos = [];
fs.rmSync(dirImg, { recursive: true, force: true });
diapos.forEach((d) => { d.jpgs = (usada(d) ? d.imgs : []).map((v, k) => { const dst = path.join(dirImg, "d" + String(d.n).padStart(3, "0") + "-" + (k + 1) + ".jpg"); trabajos.push([v, dst]); return dst; }); });
if (trabajos.length) {
  fs.mkdirSync(dirImg, { recursive: true });
  const lista = path.join(tmp, "imgs.txt");
  fs.writeFileSync(lista, trabajos.map((t) => t.join("\t")).join("\n"));
  const ps = path.join(tmp, "a-jpeg.ps1");
  fs.writeFileSync(ps, [
    "Add-Type -AssemblyName System.Drawing",
    "$enc = [System.Drawing.Imaging.ImageCodecInfo]::GetImageEncoders() | Where-Object { $_.MimeType -eq 'image/jpeg' }",
    "$par = New-Object System.Drawing.Imaging.EncoderParameters(1)",
    "$par.Param[0] = New-Object System.Drawing.Imaging.EncoderParameter([System.Drawing.Imaging.Encoder]::Quality, [long]72)",
    "foreach ($l in [System.IO.File]::ReadAllLines($args[0])) {",
    "  $p = $l.Split(\"`t\"); $im = [System.Drawing.Image]::FromFile($p[0])",
    "  $w = [Math]::Min(900, $im.Width); $h = [int]([Math]::Round($im.Height * $w / $im.Width))",
    "  $bm = New-Object System.Drawing.Bitmap($w, $h); $g = [System.Drawing.Graphics]::FromImage($bm)",
    "  $g.Clear([System.Drawing.Color]::White); $g.InterpolationMode = 'HighQualityBicubic'; $g.DrawImage($im, 0, 0, $w, $h)",
    "  $bm.Save($p[1], $enc, $par); $g.Dispose(); $bm.Dispose(); $im.Dispose()",
    "}"].join("\r\n"));
  execFileSync("powershell", ["-NoProfile", "-ExecutionPolicy", "Bypass", "-File", ps, lista], { stdio: "inherit" });
}

/* ---------- contenido.json ---------- */
function prof(d) {
  let h = "", ul = false;
  for (const it of d.items) {
    if (it.tipo === "li") { if (!ul) { h += "<ul>"; ul = true; } h += "<li>" + esc(it.t) + "</li>"; continue; }
    if (ul) { h += "</ul>"; ul = false; }
    h += it.tipo === "tabla" ? '<div class="tw"><table><tbody>' + it.filas.map((f) => "<tr>" + f.map((c) => "<td>" + esc(c) + "</td>").join("") + "</tr>").join("") + "</tbody></table></div>"
      : "<p>" + esc(it.t) + "</p>";
  }
  return h + (ul ? "</ul>" : "");
}
const primera = (d) => { const p = d.items.find((it) => it.tipo !== "tabla"); return p && p.t.length <= 70 ? p.t.replace(/[:.]+$/, "") : "Diapositiva " + d.n; };
/* los niveles (lv) y las indicaciones de la profe (indica) se ponen a mano tras generar: se conservan si el contenido.json ya existe */
const previo = path.join(RAIZ, u, "repaso", "contenido.json");
const antes = fs.existsSync(previo) ? Object.fromEntries(JSON.parse(fs.readFileSync(previo, "utf8")).bloques.flatMap((b) => b.conceptos).map((c) => [c.fuente, c])) : {};
const bloques = C.bloques.map(([titulo, a, b]) => ({
  titulo,
  conceptos: diapos.filter((d) => d.n >= a && d.n <= b && !saltar.has(d.n) && (d.items.length || d.jpgs.length)).map((d) => {
    const a = antes["Diapositiva " + d.n] || {};
    const c = { titulo: primera(d), lv: a.lv || 2, ...(a.indica ? { indica: a.indica } : {}), fuente: "Diapositiva " + d.n, prof: prof(d) };
    if (d.jpgs.length) c.imgs = d.jpgs.map((j) => ({ src: "img/" + path.basename(j), alt: "Imagen de la diapositiva " + d.n }));
    c.q = "Sin mirar: ¿qué dice la diapositiva " + d.n + " (" + primera(d) + ")?";
    return c;
  })
})).filter((b) => b.conceptos.length);
const total = bloques.reduce((s, b) => s + b.conceptos.length, 0);
const D = {
  unidad: u, titulo: C.titulo, eyebrow: C.eyebrow, h1: C.h1,
  sub: "Las diapositivas de la profe, tal cual y en orden · " + bloques.length + " bloques · " + total + " conceptos",
  clave: C.clave, examen: { ...C.examen, fecha: null }, simulacro: null, bloques
};
fs.mkdirSync(path.join(RAIZ, u, "repaso"), { recursive: true });
fs.writeFileSync(path.join(RAIZ, u, "repaso", "contenido.json"), JSON.stringify(D, null, 1) + "\n");
fs.rmSync(tmp, { recursive: true, force: true });
console.log(u, "·", diapos.length, "diapositivas ·", bloques.length, "bloques ·", total, "conceptos ·", trabajos.length, "imágenes");
