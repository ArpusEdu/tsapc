/* Repaso para el examen: tapar y destapar lo de la profe. */
(function(){var b=document.getElementById("tapar"),s=document.getElementById("diapos");if(!b||!s)return;
b.addEventListener("click",function(){var on=!s.classList.contains("tapado");s.classList.toggle("tapado",on);b.setAttribute("aria-pressed",String(on));b.textContent=on?"Destapar todo":"Tapar lo de la profe"});
s.addEventListener("click",function(e){var p=e.target.closest(".profe");if(p&&s.classList.contains("tapado")){p.querySelectorAll(".profe-t,.defs").forEach(function(x){x.style.filter="none"})}});})();
