/* Cabecera con el portaobjetos de la unidad y progreso de lectura en simulacros, exámenes y tests. No toca preguntas, respuestas ni resultados guardados. */
(function(){
  const path=location.pathname.split("/").filter(Boolean),unit=document.documentElement.dataset.unit||path[path.length-2]||"";
  /* el código de la unidad, como en app/datos.js (el portaobjetos dice lo mismo en la app, el repaso y aquí) */
  const COD={fisio1:"Fisio 1",fisio2:"Fisio 2",fisio3:"Fisio 3",bio1:"Bio 1",bio2:"Bio 2",bio3:"Bio 3",gest1:"Gest 1",gest2:"Gest 2",gest3:"Gest 3",ingles1:"Inglés 1",ipe2:"IPE · Tema 3","ipe-tema5":"IPE · Tema 5","ipe-tema10":"IPE · Temas 10 y 11",lab1:"Lab 1",lab2:"Lab 2"};
  const ordinal=t=>t.replace(/(\d)er\b/g,"$1.er").replace(/(\d)º/g,"$1.º");
  const h1=document.querySelector(".wrap h1,h1"),top=h1&&h1.parentElement;
  /* las páginas ya traen la cabecera pintada en el HTML (sin saltos al cargar); esto queda para una página nueva que no la lleve */
  if(top&&top!==document.body&&!top.classList.contains("wrap")&&!document.querySelector(".portaobjetos")){top.classList.add("top");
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
  /* fecha del examen de la unidad (también si el examen abarca varias: unidades:[...]) y lo que entra de ella (alcance, como L.alcanceUnidad de app/logica.js), discreta en el portaobjetos: de la agenda (la copia que guarda la app o docs/corte/agenda-2026-27.json)
     con tus fechas corregidas (tsapc:v2 › personal.fechas). Si ya pasó o no hay, nada. Con la copia de la app se pinta sin esperar. */
  const fechaExamen=(u,pon)=>{const h=new Date(),hoy=h.getFullYear()+"-"+String(h.getMonth()+1).padStart(2,"0")+"-"+String(h.getDate()).padStart(2,"0"),DIA=/^\d{4}-\d\d-\d\d$/;
    let mias={};try{mias=JSON.parse(localStorage.getItem("tsapc:v2")).personal.fechas||{}}catch(e){}
    const elige=ag=>{const ev=(ag&&Array.isArray(ag.eventos)?ag.eventos:[]).filter(e=>e&&e.tipo==="examen"&&(e.unidad===u||Array.isArray(e.unidades)&&e.unidades.includes(u))).map(e=>({f:DIA.test(mias[e.id])?mias[e.id]:e.fecha,p:e.provisional,a:e.alcance&&e.alcance[u]})).filter(e=>DIA.test(e.f)&&e.f>=hoy).sort((a,b)=>a.f<b.f?-1:1)[0];
      if(!ev)return;const [y,m,d]=ev.f.split("-").map(Number);pon("Examen: "+new Date(y,m-1,d).toLocaleDateString("es-ES",{weekday:"long",day:"numeric",month:"long"}).replace(",","")+(ev.p?" (provisional)":"")+(!ev.a?"":ev.a.entra==="completo"?" · entra completo":" · entra solo una parte de este tema"+(ev.a.hasta?": hasta "+ev.a.hasta:" (por confirmar)")))};
    let g=null;try{g=JSON.parse(localStorage.getItem("tsapc:agenda-valida"))}catch(e){}
    if(g&&Array.isArray(g.eventos))return elige(g);
    fetch("../../docs/corte/agenda-2026-27.json",{credentials:"same-origin"}).then(r=>r.ok?r.json():null).then(elige).catch(()=>{})};
  const ponFecha=(mu,t)=>{if(!mu||mu.querySelector(".porta-fecha"))return;const p=document.createElement("p");p.className="porta-fecha";
    p.innerHTML='<svg class="ico" aria-hidden="true" focusable="false"><use href="../../assets/corte/iconos.svg#i-calendario"/></svg>';p.append(t);mu.appendChild(p)};
  fechaExamen(unit,t=>ponFecha(document.querySelector(".top .porta-muestra"),t));
  const bar=document.createElement("div");bar.id="readbar";bar.setAttribute("aria-hidden","true");document.body.appendChild(bar);
  let tick=false;const upd=()=>{tick=false;const h=document.documentElement.scrollHeight-innerHeight;bar.style.setProperty("--p",h>0?Math.min(1,scrollY/h):0)};
  addEventListener("scroll",()=>{if(!tick){tick=true;requestAnimationFrame(upd)}},{passive:true});addEventListener("resize",upd);upd();
  {const s=document.createElement("script");s.src="../../assets/sw-register.js";s.defer=true;document.head.appendChild(s);}  /* service worker, aviso de versión nueva y persist() */
})();
