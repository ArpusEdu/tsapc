/* Portada antigua (?portada): la hélice 3D con three.js local (assets/vendor). Es un módulo: corre tras leer la página. */
import * as THREE from "./vendor/three/three.module.min.js";
/* Hélice de portaobjetos en 3D: uno por examen, con su muestra. Si no hay WebGL se queda la lente 2D */
(function(){
  const hero=document.getElementById("hero"),cv=document.getElementById("stage"),tip=document.getElementById("tip");
  let gl;try{gl=new THREE.WebGLRenderer({canvas:cv,antialias:true,powerPreference:"high-performance"})}catch(_){return}
  let still=matchMedia("(prefers-reduced-motion: reduce)").matches;const small=innerWidth<820;
  cv.hidden=false;heroLens.stop();
  gl.setPixelRatio(Math.min(devicePixelRatio||1,small?1.5:2));
  const bg=getComputedStyle(document.documentElement).getPropertyValue("--hema").trim()||"#21124f";
  const scene=new THREE.Scene();scene.background=new THREE.Color(bg);scene.fog=new THREE.Fog(bg,10,30);
  const cam=new THREE.PerspectiveCamera(38,1,.1,70);
  scene.add(new THREE.AmbientLight(0xffffff,.95));
  const key=new THREE.DirectionalLight(0xffffff,2.2);key.position.set(5,8,9);scene.add(key);
  const rim=new THREE.PointLight(0xff4d8d,70,30);rim.position.set(-7,-3,5);scene.add(rim);

  // Células: dos mallas instanciadas para citoplasma y núcleo
  const N=small?90:260,sph=new THREE.SphereGeometry(1,18,14),sph2=new THREE.SphereGeometry(1,12,10);
  const cyt=new THREE.InstancedMesh(sph,new THREE.MeshStandardMaterial({roughness:.3,transparent:true,opacity:.5,depthWrite:false}),N);
  const nuc=new THREE.InstancedMesh(sph2,new THREE.MeshStandardMaterial({color:0x4a2fc0,emissive:0x2a1a8a,emissiveIntensity:.8,roughness:.42}),N);
  const m=new THREE.Object3D(),col=new THREE.Color(),P=["#ee4d84","#d93a72","#f27aa3","#b82f66"];let s=20261030;const r=()=>(s=(s*1664525+1013904223)%4294967296)/4294967296;
  for(let i=0;i<N;i++){const x=(r()-.5)*34,y=(r()-.5)*20,z=-24+r()*22,k=.42+r()*.62;
    m.position.set(x,y,z);m.rotation.set(r()*3,r()*3,r()*3);m.scale.set(k,k*(.72+r()*.28),k*(.72+r()*.28));m.updateMatrix();cyt.setMatrixAt(i,m.matrix);cyt.setColorAt(i,col.set(P[i%4]));
    m.scale.set(k*.36,k*.3,k*.34);m.updateMatrix();nuc.setMatrixAt(i,m.matrix)}
  const cells=new THREE.Group();cells.add(cyt,nuc);scene.add(cells);

  // Portaobjetos: textura con etiqueta y muestra, vidrio encima y canto brillante
  const helix=new THREE.Group();scene.add(helix);const slides=[];const ORDER=[...toStudy,...past];
  const SW3=2.9,SH3=.96,stepA=.82,stepY=.6;
  function texture(e){const c=document.createElement("canvas");c.width=768;c.height=256;const x=c.getContext("2d");x.fillStyle="#f4eff7";x.fillRect(0,0,768,256);
    const tx=new THREE.CanvasTexture(c);tx.colorSpace=THREE.SRGBColorSpace;tx.anisotropy=4;
    const label=()=>{x.fillStyle="#f7f4ec";x.fillRect(0,0,226,256);x.fillStyle="rgba(0,0,0,.14)";x.fillRect(226,0,2,256);
      x.fillStyle="#26205f";x.font='700 54px Caveat,cursive';x.fillText(LAB[e.asig]||e.asig,20,112);x.fillStyle="#c22a5e";x.font='700 50px Caveat,cursive';x.fillText(e.ex.replace(" examen",""),20,172);tx.needsUpdate=true};
    const im=new Image();im.onload=()=>{const k=Math.max(542/im.width,256/im.height);x.drawImage(im,226+(542-im.width*k)/2,(256-im.height*k)/2,im.width*k,im.height*k);label()};im.onerror=label;
    im.width=840;im.height=240;im.src="data:image/svg+xml,"+encodeURIComponent(specimen(e).replace("<svg ",'<svg width="840" height="240" '));
    return tx}
  const glassG=new THREE.BoxGeometry(SW3,SH3,.07),planeG=new THREE.PlaneGeometry(SW3*.985,SH3*.96),edgeG=new THREE.EdgesGeometry(glassG);
  const glassM=new THREE.MeshPhysicalMaterial({color:0xffffff,transparent:true,opacity:.2,roughness:.06,clearcoat:1,depthWrite:false}),edgeM=new THREE.LineBasicMaterial({color:0xffffff,transparent:true,opacity:.75});
  function build(){ORDER.forEach((e,i)=>{const a=i*stepA,g=new THREE.Group(),y=(ORDER.length-1)/2*stepY-i*stepY;
      g.position.set(Math.cos(a)*2.55,y,Math.sin(a)*2.55);g.rotation.y=Math.PI/2-a;
      const map=texture(e),plane=new THREE.Mesh(planeG,new THREE.MeshStandardMaterial({map,emissive:0xffffff,emissiveMap:map,emissiveIntensity:.3,roughness:.28,side:THREE.DoubleSide}));
      plane.userData.i=i;g.add(plane,new THREE.Mesh(glassG,glassM),new THREE.LineSegments(edgeG,edgeM));g.userData={e,base:g.position.clone(),lift:0,target:0};helix.add(g);slides.push(g)})}
  (document.fonts&&document.fonts.load?document.fonts.load('700 54px Caveat').catch(()=>{}):Promise.resolve()).then(()=>{build();if(still)frame()});

  let W=1,H=1,mx=0,my=0,cx=0,cy=0,raf=0,seen=true,hot=null,spin=0;const t0=performance.now();
  function fit(){W=hero.clientWidth;H=hero.clientHeight;gl.setSize(W,H,false);cam.aspect=W/H;cam.updateProjectionMatrix();
    const narrow=W/H<1.05;helix.scale.setScalar(W<820?.56:.72);helix.position.set(W/H*(W<820?2.1:2.25),.1,0);if(still)frame()}
  const ray=new THREE.Raycaster(),ndc=new THREE.Vector2();
  function pick(e){const b=hero.getBoundingClientRect();ndc.set((e.clientX-b.left)/W*2-1,-((e.clientY-b.top)/H)*2+1);ray.setFromCamera(ndc,cam);
    const h=ray.intersectObjects(slides.map(g=>g.children[0]));return h.length?slides[h[0].object.userData.i]:null}
  hero.addEventListener("pointermove",e=>{const b=hero.getBoundingClientRect();mx=(e.clientX-b.left)/W*2-1;my=(e.clientY-b.top)/H*2-1;
    if(e.pointerType==="touch")return;const g=pick(e);if(g!==hot){if(hot)hot.userData.target=0;hot=g;if(g)g.userData.target=1;cv.classList.toggle("hot",!!g);hero.style.cursor=g?"pointer":""}
    if(g){const d=g.userData.e;tip.innerHTML=`<b>${esc(d.asig)} · ${esc(d.ex)}</b>${esc(d.tema)}`;tip.hidden=false;tip.style.transform=`translate(${Math.min(e.clientX-b.left+16,W-296)}px,${e.clientY-b.top+16}px)`}else tip.hidden=true;
    if(still)frame()});
  hero.addEventListener("pointerleave",()=>{mx=my=0;if(hot)hot.userData.target=0;hot=null;tip.hidden=true});
  hero.addEventListener("click",e=>{if(e.target.closest("a"))return;const g=hot||pick(e);if(!g)return;location.hash="#"+g.userData.e.id});
  function frame(){const now=performance.now(),i=still?1:Math.min((now-t0)/1500,1),ease=1-Math.pow(1-i,4);
    const b=hero.getBoundingClientRect(),p=Math.max(0,Math.min(1,-b.top/Math.max(b.height,1)));
    if(!still)spin+=hot?.0007:.0032;cx+=(mx-cx)*.06;cy+=(my-cy)*.06;
    helix.rotation.y=spin+(1-ease)*-2.6+p*2.4+cx*.5;helix.rotation.x=cy*.12;
    slides.forEach(g=>{const u=g.userData;u.lift+=(u.target-u.lift)*.16;const k=1+u.lift*.42;g.scale.setScalar(k*ease);
      g.position.copy(u.base).multiplyScalar(1+u.lift*.18)});
    cells.rotation.y=now*.000018+cx*.05;cells.rotation.x=cy*.03;cells.position.y=p*2;
    cam.position.set(cx*.5,-cy*.25-p*.8,11.5-p*5);cam.lookAt(0,0,-2);gl.render(scene,cam)}
  // Si el dispositivo va justo, baja la calidad; si aun así no llega, deja la escena fija
  let last=0,dts=[],level=0;
  function tune(now){if(last&&now-last<500)dts.push(now-last);last=now;if(dts.length<45||now-t0<1600)return;const avg=dts.reduce((a,b)=>a+b,0)/dts.length;dts=[];
    if(avg>30&&level===0){level=1;gl.setPixelRatio(1);cyt.count=nuc.count=Math.floor(N/2);fit()}
    else if(avg>45&&level===1){level=2;still=true}}
  function tick(now){raf=0;if(!seen)return;frame();tune(now);if(still)return;raf=requestAnimationFrame(tick)}
  const go=()=>{if(!still&&!raf&&seen)raf=requestAnimationFrame(tick)};
  new IntersectionObserver(([en])=>{seen=en.isIntersecting;go()}).observe(hero);
  let rs;addEventListener("resize",()=>{clearTimeout(rs);rs=setTimeout(fit,120)});
  cv.addEventListener("webglcontextlost",ev=>{ev.preventDefault();seen=false;cv.hidden=true;tip.hidden=true;heroLens.resume()});
  fit();frame();go();
  addEventListener("scroll",()=>{if(still&&seen)requestAnimationFrame(frame)},{passive:true});
  window.hero3D={slides,pick}})();
