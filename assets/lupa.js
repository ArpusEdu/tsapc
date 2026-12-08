/* Enfoque · lupa de término en los repasos (docs/enfoque/interacciones.md §5).
   Lee ./lupa.json (lo escribe scripts/glosario.mjs: término → definición literal de la profe y su diapositiva) y marca la
   primera vez que sale cada término en «Lo que dice la profe» y «Entiéndelo» de los demás conceptos. Tocar o pulsar
   Intro sobre el término abre una ficha con la definición tal cual y «Diapositiva N». Esc o «Cerrar» la cierran y el
   foco vuelve al término; tocar fuera también la cierra. En modo examen no hace nada. Solo textContent: nada de HTML. */
(function () {
  "use strict";
  if (document.documentElement.getAttribute("data-examen") === "1" || !window.fetch) return;
  let terminos = [], pop, abierto = null;

  const escRe = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

  /* primer nodo de texto que contiene el término (palabra entera), fuera de botones, enlaces y emojis escondidos */
  function busca(raiz, re) {
    const w = document.createTreeWalker(raiz, NodeFilter.SHOW_TEXT, {
      acceptNode: (t) => (t.parentNode.closest("button,a,i[hidden],script,style") ? 2 : 1),
    });
    for (let t; (t = w.nextNode());) { const m = re.exec(t.nodeValue); if (m) return { t, m }; }
    return null;
  }

  function marca() {
    const res = terminos.map((e) => new RegExp("(?<![\\p{L}\\p{N}])" + escRe(e.t) + "(?![\\p{L}\\p{N}])", "iu"));
    /* los largos antes («Insuficiencia renal crónica» antes que «Insuficiencia renal») */
    const orden = terminos.map((e, i) => i).sort((a, b) => terminos[b].t.length - terminos[a].t.length);
    document.querySelectorAll("article.cpt[id^='c']").forEach((art) => {
      const n = +art.id.slice(1), zonas = art.querySelectorAll(".prof-t, .box.und");
      if (!zonas.length) return;
      for (const i of orden) {
        if (terminos[i].n === n) continue;                 /* en su propio concepto ya está la definición */
        for (const z of zonas) {
          const h = busca(z, res[i]);
          if (!h) continue;
          const resto = h.t.splitText(h.m.index);
          resto.splitText(h.m[0].length);
          const b = document.createElement("button");
          b.type = "button";
          b.className = "lupa-t";
          b.dataset.i = i;
          b.setAttribute("aria-expanded", "false");
          b.setAttribute("aria-haspopup", "dialog");
          b.setAttribute("aria-controls", "lupa-pop");
          b.textContent = resto.nodeValue;
          resto.replaceWith(b);
          break;                                           /* solo la primera vez en cada concepto */
        }
      }
    });
  }

  function crea() {
    pop = document.createElement("div");
    pop.id = "lupa-pop";
    pop.className = "lupa-pop";
    pop.hidden = true;
    pop.tabIndex = -1;
    pop.setAttribute("role", "dialog");
    pop.setAttribute("aria-labelledby", "lupa-tit");
    const p = (cls, tag) => { const x = document.createElement(tag || "p"); x.className = cls; pop.appendChild(x); return x; };
    p("lbl lupa-de").textContent = "Lo que dice la profe";
    p("lupa-tit").id = "lupa-tit";
    p("lupa-def", "blockquote");
    p("lupa-diapo");
    const x = p("lupa-x", "button");
    x.type = "button";
    x.textContent = "Cerrar";
    x.addEventListener("click", () => cierra(true));
    pop.addEventListener("keydown", (ev) => { if (ev.key === "Escape") { ev.preventDefault(); cierra(true); } });
    pop.addEventListener("focusout", (ev) => { if (abierto && ev.relatedTarget && !pop.contains(ev.relatedTarget) && ev.relatedTarget !== abierto) cierra(false); });
    document.body.appendChild(pop);
  }

  function coloca() {
    if (!abierto) return;
    const r = abierto.getBoundingClientRect(), w = pop.offsetWidth, hh = pop.offsetHeight, m = 12;
    const abajo = r.bottom + 8 + hh <= innerHeight || r.top - 8 - hh < 0;
    pop.style.top = (scrollY + (abajo ? r.bottom + 8 : r.top - 8 - hh)) + "px";
    pop.style.left = (scrollX + Math.max(m, Math.min(r.left, innerWidth - w - m))) + "px";
  }

  function abre(b) {
    const e = terminos[+b.dataset.i];
    if (!e) return;
    if (!pop) crea();
    if (abierto) cierra(false);
    pop.querySelector(".lupa-tit").textContent = e.t;
    pop.querySelector(".lupa-def").textContent = e.def;
    const d = pop.querySelector(".lupa-diapo");
    d.textContent = e.diapo ? "Diapositiva " + e.diapo : "";
    d.hidden = !e.diapo;
    abierto = b;
    b.setAttribute("aria-expanded", "true");
    pop.hidden = false;
    pop.classList.remove("abierta");
    coloca();
    requestAnimationFrame(() => pop.classList.add("abierta"));
    pop.focus({ preventScroll: true });
  }

  function cierra(volver) {
    if (!abierto) return;
    const b = abierto;
    abierto = null;
    b.setAttribute("aria-expanded", "false");
    pop.hidden = true;
    pop.classList.remove("abierta");
    if (volver) b.focus({ preventScroll: true });
  }

  document.addEventListener("click", (ev) => {
    const b = ev.target.closest && ev.target.closest(".lupa-t");
    if (b) { ev.preventDefault(); if (abierto === b) cierra(true); else abre(b); return; }
    if (abierto && !pop.contains(ev.target)) cierra(false);
  });
  document.addEventListener("keydown", (ev) => { if (ev.key === "Escape" && abierto) cierra(true); });
  addEventListener("resize", coloca);

  fetch("lupa.json").then((r) => (r.ok ? r.json() : null)).then((g) => {
    if (!g || !Array.isArray(g.terminos) || !g.terminos.length) return;
    terminos = g.terminos.filter((e) => e && typeof e.t === "string" && typeof e.def === "string");
    marca();
  }).catch(() => {});
})();
