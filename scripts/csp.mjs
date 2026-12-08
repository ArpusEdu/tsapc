#!/usr/bin/env node
/* Seguridad por <meta>: GitHub Pages no deja poner cabeceras, así que cada página lleva su
   Content-Security-Policy y su Referrer-Policy justo detrás de <meta charset="utf-8">.
   - Scripts: solo del propio sitio. Los que siguen en línea (datos de cada página y su código propio)
     entran por su huella sha256. Nunca 'unsafe-inline' en scripts: si cambia uno, cambia su huella.
   - Estilos: 'unsafe-inline', porque hay <style> y atributos style en casi todas las páginas.
   - connect-src: solo el propio sitio; el centro añade api.open-meteo.com (el tiempo de Pamplona).
   - frame-ancestors no funciona en <meta>: no se pone.
   Uso: node scripts/csp.mjs              → pone o renueva las dos etiquetas en todas las páginas
        node scripts/csp.mjs --comprobar  → solo dice qué páginas no están al día (sale con 1)
   repaso.mjs, repaso-examen.mjs y unidad-datos.mjs lo aplican solos al escribir una página. */
import fs from "node:fs"; import path from "node:path"; import crypto from "node:crypto"; import { fileURLToPath } from "node:url";

export const RAIZ = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const FUERA = new Set(["docs", "scripts", "node_modules", "graphify-out", "files"]);

/* todas las páginas que se publican: index.html de cada carpeta, offline.html y 404.html */
export function paginas(dir = RAIZ) {
  const out = [];
  for (const e of fs.readdirSync(dir, { withFileTypes: true })) {
    if (e.name.startsWith(".") || (dir === RAIZ && FUERA.has(e.name))) continue;
    const p = path.join(dir, e.name);
    if (e.isDirectory()) out.push(...paginas(p));
    else if (e.name === "index.html" || (dir === RAIZ && (e.name === "offline.html" || e.name === "404.html"))) out.push(path.relative(RAIZ, p).split(path.sep).join("/"));
  }
  return out.sort();
}

const huella = (s) => "'sha256-" + crypto.createHash("sha256").update(s, "utf8").digest("base64") + "'";
export const enLinea = (html) => [...html.matchAll(/<script\b([^>]*)>([\s\S]*?)<\/script>/g)].filter((m) => !/\ssrc=/.test(m[1])).map((m) => m[2]);

export function politica(html) {
  const sh = [...new Set(enLinea(html).map(huella))];
  return [
    "default-src 'self'",
    "script-src 'self'" + sh.map((h) => " " + h).join(""),
    "style-src 'self' 'unsafe-inline'",
    "img-src 'self' data: blob:",
    "font-src 'self'",
    "connect-src 'self'" + (/cielo\.js/.test(html) ? " https://api.open-meteo.com" : ""),
    "object-src 'none'",
    "base-uri 'self'",
    "form-action 'self'",
  ].join("; ");
}

export const REFERRER = '<meta name="referrer" content="no-referrer">';
const VIEJAS = /\n?<meta http-equiv="Content-Security-Policy"[^>]*>|\n?<meta name="referrer"[^>]*>/g;
const CHARSET = /<meta charset="utf-8">\n?/i;

export function conSeguridad(html) {
  const limpio = html.replace(VIEJAS, "");
  if (!CHARSET.test(limpio)) throw new Error('Falta <meta charset="utf-8">');
  const meta = '<meta http-equiv="Content-Security-Policy" content="' + politica(limpio) + '">\n' + REFERRER + "\n";
  return limpio.replace(CHARSET, (m) => m.replace(/\n?$/, "\n") + meta);
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const comprobar = process.argv.includes("--comprobar");
  let mal = 0;
  for (const f of paginas()) {
    const p = path.join(RAIZ, f), h = fs.readFileSync(p, "utf8"), n = conSeguridad(h);
    if (n === h) continue;
    mal++;
    if (comprobar) console.log(f, "DESACTUALIZADA");
    else { fs.writeFileSync(p, n); console.log(f, "· CSP con", enLinea(n).length, "scripts en línea"); }
  }
  if (comprobar) { console.log(mal ? mal + " páginas sin la CSP al día" : "todas al día"); process.exit(mal ? 1 : 0); }
}
