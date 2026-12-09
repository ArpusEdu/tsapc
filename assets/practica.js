/* Cabecera con el portaobjetos de la unidad y progreso de lectura en simulacros, exámenes y tests. No toca preguntas, respuestas ni resultados guardados. */
(function(){
  const path=location.pathname.split("/").filter(Boolean),unit=document.documentElement.dataset.unit||path[path.length-2]||"";
  /* el código de la unidad, como en app/datos.js (el portaobjetos dice lo mismo en la app, el repaso y aquí) */
  const COD={fisio1:"Fisio 1",fisio2:"Fisio 2",fisio3:"Fisio 3",bio1:"Bio 1",bio2:"Bio 2",bio3:"Bio 3",gest1:"Gest 1",gest2:"Gest 2",gest3:"Gest 3",ingles1:"Inglés 1",ipe2:"IPE · Tema 3","ipe-tema5":"IPE · Tema 5",lab1:"Lab 1",lab2:"Lab 2"};
  const ordinal=t=>t.replace(/(\d)er\b/g,"$1.er").replace(/(\d)º/g,"$1.º");
  const h1=document.querySelector(".wrap h1,h1"),top=h1&&h1.parentElement;
  if(top&&top!==document.body&&!top.classList.contains("wrap")){top.classList.add("top");
    const eb=top.querySelector(".eyebrow,.school"),hit=(eb?.textContent||"").match(/\d+\S*\s+examen|tema\s+\d+|unidad\s+\d+|units?\s+[\d–-]+/i),m=hit?ordinal(hit[0]):"";
    /* el portaobjetos (assets/corte/componentes.css): etiqueta con código y tema, y el título a la derecha */
    const po=document.createElement("div");po.className="portaobjetos";
    const etq=document.createElement("div");etq.className="porta-etq";etq.setAttribute("aria-hidden","true");
    const cod=document.createElement("span");cod.className="porta-cod";cod.textContent=(COD[unit]||"").toUpperCase();etq.appendChild(cod);
    if(m){const d=document.createElement("span");d.className="porta-diap";d.textContent=m;etq.appendChild(d)}
    const mu=document.createElement("div");mu.className="porta-muestra";
    h1.before(po);po.append(etq,mu);mu.appendChild(h1);
    /* en lugar del antetítulo (DESIGN.md no lo quiere), la ruta como en la app: asignatura / unidad / esta página */
    const s=document.documentElement.dataset.subject||"",ASIG={bio:"Biología Molecular",lab:"Laboratorio",fisio:"Fisiopatología",gest:"Gestión de Muestras",ipe:"IPE",ing:"Inglés"};
    const PAG={simulacro:"Simulacro",examen:"Examen",banco:"Banco de preguntas","test-50":"Test de 50","test-50-b":"Test de 50 (B)",vocabulario:"Vocabulario","examen-vocabulario":"Examen de vocabulario","simulacro-vocabulario":"Simulacro de vocabulario"};
    if(eb&&ASIG[s]&&COD[unit]){
      const nav=document.createElement("nav");nav.setAttribute("aria-label","Estás en");const ol=document.createElement("ol");ol.className="ruta";
      [[ASIG[s],"../../app/#/asignatura/"+s],[COD[unit],"../../app/#/unidad/"+encodeURIComponent(unit)],[PAG[path.filter(x=>!x.endsWith(".html")).pop()]||h1.textContent.trim()]].forEach(([t,href])=>{
        const li=document.createElement("li"),x=document.createElement(href?"a":"span");x.textContent=t;if(href)x.href=href;else x.setAttribute("aria-current","page");li.appendChild(x);ol.appendChild(li)});
      nav.appendChild(ol);po.before(nav);eb.remove()}}
  const bar=document.createElement("div");bar.id="readbar";bar.setAttribute("aria-hidden","true");document.body.appendChild(bar);
  let tick=false;const upd=()=>{tick=false;const h=document.documentElement.scrollHeight-innerHeight;bar.style.setProperty("--p",h>0?Math.min(1,scrollY/h):0)};
  addEventListener("scroll",()=>{if(!tick){tick=true;requestAnimationFrame(upd)}},{passive:true});addEventListener("resize",upd);upd();
  {const s=document.createElement("script");s.src="../../assets/sw-register.js";s.defer=true;document.head.appendChild(s);}  /* service worker, aviso de versión nueva y persist() */
})();
