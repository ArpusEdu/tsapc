/* Fase 10: cada página lleva su CSP y su Referrer-Policy por <meta>, al día con sus scripts en línea, y nada de Google Fonts ni CDN. */
import { test } from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import { RAIZ, paginas, conSeguridad } from "../scripts/csp.mjs";

const P = paginas();

test("hay páginas que comprobar", () => {
  for (const f of ["index.html", "offline.html", "404.html", "app/index.html", "centro/index.html", "bio1/repaso/index.html"]) assert.ok(P.includes(f), f);
});

for (const f of P) {
  test("seguridad · " + f, () => {
    const h = fs.readFileSync(path.join(RAIZ, f), "utf8");
    const csp = h.match(/<meta http-equiv="Content-Security-Policy" content="([^"]*)">/);
    assert.ok(csp, "falta la CSP");
    assert.match(h, /<meta name="referrer" content="(no-referrer|strict-origin-when-cross-origin|same-origin|strict-origin)">/, "falta Referrer-Policy");
    const script = csp[1].split(";").find((d) => d.trim().startsWith("script-src"));
    assert.doesNotMatch(script, /unsafe-inline|unsafe-eval|https?:/, "script-src debe ser solo 'self' y huellas");
    assert.match(csp[1], /object-src 'none'/);
    assert.equal(conSeguridad(h), h, "CSP desactualizada: node scripts/csp.mjs");
    assert.doesNotMatch(h, /fonts\.(googleapis|gstatic)\.com/, "Google Fonts");
    assert.doesNotMatch(h, /<script[^>]+src="https?:/, "script de otro sitio");
  });
}
