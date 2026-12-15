#!/usr/bin/env node
/* El Boletín: registrar y comprobar novedades en app/novedades.json (procedimiento: docs/enfoque/boletin.md).
   node scripts/novedad.mjs                                   → comprueba la fuente y lista lo publicado y los borradores
   node scripts/novedad.mjs nueva <id> <categoría> "<título>"  → añade un borrador arriba, con fecha de hoy, para rellenar a mano
   node scripts/novedad.mjs publicar <id>                     → lo pasa a publicado con fecha de hoy (comprueba antes)
   node scripts/novedad.mjs version <X.Y.Z> "<nombre>" "<resumen>" → abre una versión nueva de la app con fecha de hoy
   Sale con 1 si algo no vale: nada se escribe a medias. */
import { readFileSync, writeFileSync } from "node:fs";
import { createRequire } from "node:module";
import { fileURLToPath } from "node:url";

const req = createRequire(import.meta.url);
const N = req("../app/novedades.js"), D = req("../app/datos.js");
const ARCHIVO = fileURLToPath(new URL("../app/novedades.json", import.meta.url));
const CTX = { asignaturas: D.ORDEN_ASIG.concat(["ingles"]), unidades: D.UNIDADES.map((u) => u.id) };
const d = new Date(), HOY = d.getFullYear() + "-" + String(d.getMonth() + 1).padStart(2, "0") + "-" + String(d.getDate()).padStart(2, "0");
const j = JSON.parse(readFileSync(ARCHIVO, "utf8"));
const [orden, ...args] = process.argv.slice(2);

function fallar(m) { console.error(m); process.exit(1); }
function escribir() {
  const err = N.errores(j, CTX);
  if (err.length) fallar("No se guarda; app/novedades.json no valdría:\n  " + err.join("\n  "));
  writeFileSync(ARCHIVO, JSON.stringify(j, null, 2) + "\n");
}

if (!orden) {
  const err = N.errores(j, CTX);
  if (err.length) fallar("app/novedades.json tiene fallos:\n  " + err.join("\n  "));
  const v = N.versionActual(j);
  console.log("Válido. Versión actual: " + v.version + " (" + v.nombre + ", " + v.fecha + ").");
  for (const e of j.entradas) console.log((e.estado === "borrador" ? "  [borrador] " : "  ") + e.fecha + "  " + e.importancia.padEnd(11) + " " + e.id);
} else if (orden === "nueva") {
  const [id, categoria, titulo] = args;
  if (!id || !categoria || !titulo) fallar('Uso: node scripts/novedad.mjs nueva <id> <categoría> "<título>"\nCategorías: ' + Object.keys(N.CATEGORIAS).join(", "));
  j.entradas.unshift({ id, titulo, resumen: "Por escribir: una o dos frases, qué hay de nuevo y dónde.", fecha: HOY, categoria, importancia: "informativa", estado: "borrador" });
  escribir(); console.log("Borrador «" + id + "» añadido. Rellena resumen, importancia, enlace y lo que haga falta; después: publicar " + id);
} else if (orden === "publicar") {
  const e = j.entradas.find((x) => x.id === args[0]);
  if (!e) fallar("No hay ninguna entrada con id " + args[0]);
  if (/^Por escribir/.test(e.resumen)) fallar("El resumen sigue sin escribir.");
  e.estado = "publicado"; e.fecha = HOY;
  if (e.caduca && e.caduca < HOY) delete e.caduca;
  escribir(); console.log("Publicada «" + e.id + "» con fecha " + HOY + ". Después: node scripts/sw-version.mjs y node --test tests/");
} else if (orden === "version") {
  const [version, nombre, resumen] = args;
  if (!version || !nombre || !resumen) fallar('Uso: node scripts/novedad.mjs version <X.Y.Z> "<nombre>" "<resumen>"');
  j.versiones.unshift({ version, nombre, fecha: HOY, resumen });
  escribir(); console.log("Versión " + version + " abierta. Pon \"version\": \"" + version + "\" en sus entradas.");
} else fallar("Orden desconocida: " + orden);
