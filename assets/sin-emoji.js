/* Enfoque · ningún emoji a la vista (decisión del usuario, 2026-12-08).
   Los datos (preguntas, tarjetas, simulacros, repasos) traen emojis y símbolos-icono (⚠ ✓ ✗ ★ 🔑 📍 🟥…) que leen los
   scripts y las pruebas: los datos no se tocan. Al pintarse, cada uno se cambia por su icono del sprite
   (assets/corte/iconos.svg), por una marca de color dibujada con CSS (🔴 🟢 🟥… con su nombre para el lector de pantalla)
   o, si solo adornaba, se esconde: el emoji sigue en el texto dentro de <i hidden>, así textContent no cambia.
   No toca lo de la profe (.prof-t, .ss-profe, [data-profe]): va tal cual. Las flechas dentro de una frase son contenido.
   Uso: <script src="…/assets/sin-emoji.js"></script>; limpia el documento al cargar y lo que se pinte después.
   window.sinEmoji(raiz) limpia a mano un trozo. */
(function () {
  "use strict";
  var me = document.currentScript;
  var SPR = new URL("corte/iconos.svg#", me ? me.src : location.href).href;
  var RE = /(?:\p{Emoji_Presentation}|\p{Extended_Pictographic}️|(?=\p{Extended_Pictographic})[\u{1F000}-\u{1FAFF}]|[✓✔✗✘★☆⚠▶✕✖☰✎▾])(?:️|‍\p{Extended_Pictographic}️?)*[  ]?/gu;
  var ICONO = { "⚠": ["alerta", "atención"], "✅": ["check", "sí"], "✔": ["check", "sí"], "✓": ["check", "sí"], "☑": ["check", "sí"],
    "❌": ["cerrar", "no"], "✗": ["cerrar", "no"], "✘": ["cerrar", "no"], "✖": ["cerrar", "no"], "✕": ["cerrar", "no"], "❎": ["cerrar", "no"],
    "🔑": ["llave", "pregunta llave"], "🗝": ["llave", "pregunta llave"], "📍": ["diapositiva", "diapositiva"], "★": ["estrella", "destacado"], "☆": ["estrella", "destacado"],
    "⭐": ["estrella", "destacado"], "🔊": ["altavoz", "escuchar"], "📅": ["calendario", "fecha"], "📆": ["calendario", "fecha"],
    "⏱": ["reloj", "tiempo"], "⏰": ["reloj", "tiempo"], "🔎": ["buscar", "buscar"], "🔍": ["buscar", "buscar"], "▶": ["play", "empezar"], "☰": ["menu", "menú"], "✎": ["editar", "escribe"], "📝": ["editar", "escribe"] };
  /* marca de color: forma + nombre, para que el color no sea la única señal */
  var COLOR = { "🔴": ["var(--c-error)", "50%", "rojo"], "🟥": ["var(--c-error)", "2px", "rojo"], "🟠": ["var(--c-aviso)", "50%", "naranja"],
    "🟧": ["var(--c-aviso)", "2px", "naranja"], "🟡": ["var(--c-aviso)", "50%", "amarillo"], "🟨": ["var(--c-aviso)", "2px", "amarillo"],
    "🟢": ["var(--c-ok)", "50%", "verde"], "🟩": ["var(--c-ok)", "2px", "verde"], "🔵": ["var(--c-marca)", "50%", "azul"],
    "🟦": ["var(--c-marca)", "2px", "azul"], "⚫": ["var(--c-tinta)", "50%", "negro"], "⬛": ["var(--c-tinta)", "2px", "negro"] };
  var FUERA = ".prof-t,.ss-profe,[data-profe],script,style,textarea,code,pre,i[hidden],svg,[data-sin-emoji]";
  var NS = "http://www.w3.org/2000/svg";

  function pieza(m) {
    var e = m.trim().replace(/️/g, ""), esp = m !== m.trimEnd() ? " " : "", f = document.createDocumentFragment(), h = document.createElement("i");
    h.hidden = true; h.textContent = m.trim(); f.append(h);
    var ic = ICONO[e], co = COLOR[e];
    if (ic) {
      var s = document.createElementNS(NS, "svg"), u = document.createElementNS(NS, "use");
      s.setAttribute("class", "ico ico-" + ic[0]); s.setAttribute("role", "img"); s.setAttribute("aria-label", ic[1]); s.setAttribute("focusable", "false");
      s.setAttribute("data-sin-emoji", ""); u.setAttribute("href", SPR + "i-" + ic[0]); s.append(u); f.append(s);
    } else if (co) {
      var c = document.createElement("i");
      c.setAttribute("role", "img"); c.setAttribute("aria-label", co[2]); c.setAttribute("data-sin-emoji", "");
      c.style.cssText = "display:inline-block;width:.7em;height:.7em;margin:0 .15em;vertical-align:-.02em;border-radius:" + co[1] + ";background:" + co[0];
      f.append(c);
    }
    if (esp && (ic || co)) f.append(" ");
    return f;
  }

  function limpia(raiz) {
    if (!raiz) return;
    if (raiz.nodeType === 3) raiz = raiz.parentNode;
    if (!raiz || raiz.nodeType !== 1 || raiz.closest(FUERA)) return;
    var w = document.createTreeWalker(raiz, NodeFilter.SHOW_TEXT, { acceptNode: function (t) { return t.parentNode.closest(FUERA) ? 2 : 1; } }), ns = [], t;
    while ((t = w.nextNode())) { RE.lastIndex = 0; if (RE.test(t.nodeValue)) ns.push(t); }
    ns.forEach(function (t) {
      var s = t.nodeValue, p = t.parentNode;
      if (p.nodeName === "OPTION") { t.nodeValue = s.replace(RE, ""); return; }   /* en un <option> no cabe un icono */
      var f = document.createDocumentFragment(), ult = 0, m;
      RE.lastIndex = 0;
      while ((m = RE.exec(s))) { f.append(s.slice(ult, m.index), pieza(m[0])); ult = m.index + m[0].length; }
      f.append(s.slice(ult)); p.replaceChild(f, t);
    });
  }
  window.sinEmoji = limpia;

  function arranca() {
    limpia(document.body);
    new MutationObserver(function (lista) {
      lista.forEach(function (r) { if (r.type === "characterData") limpia(r.target); else r.addedNodes.forEach(limpia); });
    }).observe(document.body, { childList: true, subtree: true, characterData: true });
  }
  if (document.body) arranca(); else document.addEventListener("DOMContentLoaded", arranca);
})();
