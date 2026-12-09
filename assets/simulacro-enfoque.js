/* Enfoque · simulacros: solo aspecto. Los datos traen emojis y símbolos (la llave de «Pregunta llave», el aviso, el visto bueno…) que lee
   scripts/extraer-preguntas.mjs: no se tocan. Al pintarse los cambia por iconos assets/sin-emoji.js, que se carga desde aquí
   para no tocar cada página de simulacro. */
(function () {
  var s = document.createElement("script");
  s.src = new URL("sin-emoji.js", document.currentScript.src).href;
  document.head.appendChild(s);
})();
