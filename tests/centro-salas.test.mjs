/* Centro 3D · ninguna unidad se queda fuera de su sala. Cada id de ROOMS.*.units (centro/index.html)
   tiene su objeto con unitSpot en centro/tres.js o lo cubre la red de seguridad (coverUnits), que pone
   un archivador genérico con su etiqueta para cualquier unidad sin objeto propio. */
import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";

const html = readFileSync(new URL("../centro/index.html", import.meta.url), "utf8");
const tres = readFileSync(new URL("../centro/tres.js", import.meta.url), "utf8");

const roomsSrc = html.match(/var ROOMS = \{([\s\S]*?)\n\};/)[1];
const ROOMS = {};
for (const m of roomsSrc.matchAll(/^\s*(\w+):\s*\{.*?units:\[([^\]]*)\]/gm)) ROOMS[m[1]] = [...m[2].matchAll(/'([^']+)'/g)].map((x) => x[1]);
const unitsSrc = html.match(/var UNITS = \{([\s\S]*?)\n\};/)[1];
const UNITS = new Set([...unitsSrc.matchAll(/^\s*(\w+):\{s:'/gm)].map((m) => m[1]));
const propios = new Set([...tres.matchAll(/unitSpot\('([^']+)'/g)].map((m) => m[1]));
const red = tres.match(/function coverUnits\(id, room\) \{([\s\S]*?)\n\}/);

test("se leen las salas y las unidades del centro", () => {
  assert.ok(Object.keys(ROOMS).length >= 8, "ROOMS: " + Object.keys(ROOMS).join(","));
  assert.ok(UNITS.size >= 20, "UNITS: " + UNITS.size);
});

test("la red de seguridad existe, recorre ROOMS[id].units y se aplica a cada sala", () => {
  assert.ok(red, "falta function coverUnits(id, room) en tres.js");
  assert.match(red[1], /ROOMS\[id\]/);
  assert.match(red[1], /\.units/);
  assert.match(red[1], /unitSpot\(/);
  assert.match(red[1], /tagSpot\(/);
  assert.match(tres, /ROOM_BUILD\[id\]\(\)\.then\(r => coverUnits\(id, r\)\)/);
});

test("cada unidad de una sala tiene objeto propio o la cubre la red", () => {
  for (const [sala, ids] of Object.entries(ROOMS)) for (const u of ids) {
    assert.ok(UNITS.has(u), `${sala}: ${u} no está en UNITS`);
    assert.ok(propios.has(u) || red, `${sala}: ${u} sin unitSpot en tres.js ni red de seguridad`);
  }
});
