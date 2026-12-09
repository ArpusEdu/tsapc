/* Enfoque · fecha del examen en el portaobjetos de los repasos. Va en el HTML justo detrás del portaobjetos y sin defer
   (scripts/repaso.mjs): con la copia de la agenda que guarda la app decide antes del primer pintado. El HTML reserva la
   línea (.porta-fecha-hueco); si hay examen la ocupa la fecha (aunque ocupe dos líneas: aún no se ha pintado nada) y, si
   no, el hueco se quita. Sin esa copia hay que pedir la agenda y la respuesta llega ya pintada la página: entonces el hueco
   se queda aunque no haya examen, porque quitarlo movería lo que ya está a la vista. */
(function(){
  /* fecha del examen de la unidad (también si el examen abarca varias: unidades:[...]) y lo que entra de ella (alcance, como L.alcanceUnidad de app/logica.js), discreta en el portaobjetos: de la agenda (la copia que guarda la app o docs/corte/agenda-2026-27.json)
     con tus fechas corregidas (tsapc:v2 › personal.fechas). Si ya pasó o no hay, nada. Con la copia de la app se pinta sin esperar. */
  const fechaExamen=(u,pon,sin)=>{const h=new Date(),hoy=h.getFullYear()+"-"+String(h.getMonth()+1).padStart(2,"0")+"-"+String(h.getDate()).padStart(2,"0"),DIA=/^\d{4}-\d\d-\d\d$/;
    let mias={};try{mias=JSON.parse(localStorage.getItem("tsapc:v2")).personal.fechas||{}}catch(e){}
    const elige=ag=>{const ev=(ag&&Array.isArray(ag.eventos)?ag.eventos:[]).filter(e=>e&&e.tipo==="examen"&&(e.unidad===u||Array.isArray(e.unidades)&&e.unidades.includes(u))).map(e=>({f:DIA.test(mias[e.id])?mias[e.id]:e.fecha,p:e.provisional,a:e.alcance&&e.alcance[u]})).filter(e=>DIA.test(e.f)&&e.f>=hoy).sort((a,b)=>a.f<b.f?-1:1)[0];
      if(!ev)return sin&&sin();const [y,m,d]=ev.f.split("-").map(Number);pon("Examen: "+new Date(y,m-1,d).toLocaleDateString("es-ES",{weekday:"long",day:"numeric",month:"long"}).replace(",","")+(ev.p?" (provisional)":"")+(!ev.a?"":ev.a.entra==="completo"?" · entra completo":" · entra solo una parte de este tema"+(ev.a.hasta?": hasta "+ev.a.hasta:" (por confirmar)")))};
    let g=null;try{g=JSON.parse(localStorage.getItem("tsapc:agenda-valida"))}catch(e){}
    if(g&&Array.isArray(g.eventos))return elige(g);
    fetch("../../docs/corte/agenda-2026-27.json",{credentials:"same-origin"}).then(r=>r.ok?r.json():null).then(elige).catch(()=>{})};
  const ponFecha=(mu,t)=>{if(!mu||mu.querySelector(".porta-fecha"))return;const p=document.createElement("p");p.className="porta-fecha";
    p.innerHTML='<svg class="ico" aria-hidden="true" focusable="false"><use href="../../assets/corte/iconos.svg#i-calendario"/></svg>';p.append(t);mu.appendChild(p)};
  const mu=document.querySelector(".top .porta-muestra"),ruta=location.pathname.split("/").filter(Boolean);
  let ahora=true;   /* solo se quita el hueco si se decide aquí mismo, antes de pintar */
  fechaExamen(document.documentElement.dataset.unit||ruta[ruta.length-2]||"",t=>ponFecha(mu,t),()=>{const h=mu&&mu.querySelector(".porta-fecha-hueco");if(h&&ahora)h.remove()});
  ahora=false;
})();
