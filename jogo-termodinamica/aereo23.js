'use strict';
// Vista do heliponto, perseguição e inspeção da carga. Geometria e sombras no mesmo mundo da rua.
const aereo23=(()=>{
 function criar(){
  const P=pilotoAltitude,mapa=P.montar(tetosOrla),grupo=group(scene);
  const bases=heliporto23.criar(grupo,mapa.base,mapa.locais),heli=aratu23.criar(grupo),cab=guincho23.criar(grupo);
  const p=V(),alvo=V(),gancho=V(),origem=V(),foco=V(),espaco=V();
  const calmo=matchMedia('(prefers-reduced-motion: reduce)');
  let trem=0,roda=0,alturaCam=0,ultima='',tempo=0;
  const arcos=[0,1,2].map(j=>{
   const g=group(grupo),mat=flat(0x53ffde,{side:T.DoubleSide,transparent:true,opacity:.82,depthWrite:false});
   for(let n=0;n<3;n++){
    const m=mesh(new T.TorusGeometry(10,.13,6,40,1.87),mat,0,0,0,g,false);m.rotation.z=n*TAU/3+.1;
    const a=TAU*n/3,faixa=mesh(new T.TorusGeometry(10.55,.055,4,26,1.46),mat,0,0,0,g,false);faixa.rotation.z=a+.3
   }
   return {g,mat}
  });
  const ouro=ouro24.criar(grupo,arcos);
  const recorte=new T.DirectionalLight(0xffeddb,1.45);grupo.add(recorte,recorte.target);
  // Disco suave no centro do deck, projetado abaixo da aeronave ou da caixa.
  const tex=texture(128,128,c=>{
   const grad=c.createRadialGradient(64,64,0,64,64,63);
   grad.addColorStop(0,'#020817df');grad.addColorStop(.54,'#02081785');grad.addColorStop(1,'#02081700');c.fillStyle=grad;c.fillRect(0,0,128,128)
  });
  const sombra=mesh(plane,flat(0xffffff,{map:tex,transparent:true,depthWrite:false}),0,0,0,grupo,false);
  sombra.rotation.x=-Math.PI/2;
  function mover(a,dt,reset=false){
   heli.root.position.set(a.x,a.y,a.z);heli.root.rotation.set(a.pitch,a.yaw,a.roll,'YXZ');
   gancho.copy(heli.gancho).applyQuaternion(heli.root.quaternion).add(heli.root.position);
   cab.root.visible=!a.livre&&gancho.y>a.oy+3.39;
   if(cab.root.visible)cab.atualizar(dt,gancho,a.cabo,a.yaw,a.s.i,reset||!trem);
   trem=cab.root.visible?1:0;
   if(a.fase==='guincho'&&a.raio>.22){
    // A transição aguarda assentamento real do fundo em vez de premiar a chegada do helicóptero.
    if(P.distancia(cab.fundo,a.alvo)<.65&&Math.abs(cab.fundo.y-a.alvo.y)<.045){P.mudar(a,'pouso');return true}
   }
   return false
  }
  function quadro(dt,ui){
   const {a,i,cor,prontos,vista,fase,painel}=ui,base=mapa.base,menu=!a;
   tempo+=dt;
   const cal=calmo.matches;
   if(menu){
    heli.root.position.set(base.x,base.y+.016,base.z);heli.root.rotation.set(0,-.14,0,'YXZ');
    cab.root.visible=false;trem=0
   }
   heli.animar(dt,tempo,menu?.22:a.rpm,cor);
   bases.animar(dt,tempo,menu?i:a.livre?-1:i,prontos);
   arcos.forEach(({g,mat},n)=>{
    const b=a?.arcos[n];g.visible=!!b&&['voo','subida'].includes(a.fase)&&!b.cruzou;
    if(!g.visible)return;
    g.position.set(b.x,b.y,b.z);g.rotation.y=b.yaw;mat.opacity=b===a.arcos.find(h=>!h.cruzou)?.88:.49
   });
   ouro.atualizar(a,tempo,cal);
   const ativo=menu||a.fase==='subida',chegada=!menu&&a.alvo&&['guincho','pouso','entrega'].includes(a.fase);
   sombra.visible=!!(ativo||chegada);
   if(sombra.visible){
    const deck=ativo?base:a.alvo,larg=ativo?9:3.2;
    sombra.scale.set(larg*.85,larg,1);sombra.position.set(deck.x,deck.y+.085,deck.z);
    sombra.material.opacity=ativo?clamp(1-(heli.root.position.y-base.y)/14,0,1):clamp(1-(cab.fundo.y-deck.y)/16,0,1)
   }
   const W=innerWidth,H=innerHeight,pe=matchMedia('(max-width:900px) and (orientation:portrait),(max-width:520px)').matches;
   const b=painel?$('alMesa').getBoundingClientRect():null;
   const m=!b?0:pe?1-b.top/H:1-b.left/W,ar=(W/H)*(pe?1/(1-m):1-m);
   p.copy(heli.root.position);
   const k=H>W?Math.min(1.48,H/W):1;
   let fov=54,desf=0;
   const modo=menu?'menu':a.fase==='guincho'?'guincho':a.fase==='entrega'||a.fase==='pouso'?'entrega':a.fase==='perda'?'perda':'voo'+vista;
   if(ultima!==modo){roda=alturaCam=0;ultima=modo}
   if(menu){
    const ang=2.19+roda+(cal?0:.13*Math.sin(tempo*.27));
    const r=15.8*Math.max(1,1.12/ar);
    origem.set(Math.sin(ang)*r,4.4+alturaCam,Math.cos(ang)*r).add(p);
    alvo.copy(p).add(espaco.set(0,1.67,1.68));fov=42;desf=2
   }else if(chegada){
    const c=cab.centro,desc=a.fase==='guincho',h=Math.max(0,c.y-a.alvo.y);
    const dist=(desc?clamp(h*.41+5.8,6,15):6.1)*Math.max(1,1/ar);
    const ang=.68+roda+(cal?0:.17*Math.sin(tempo*.4));
    origem.set(Math.sin(ang)*dist,Math.max(1.45,dist*(desc?.62:.29)+alturaCam),Math.cos(ang)*dist).add(c);
    alvo.copy(c);if(desc)alvo.y-=Math.min(5,h*.4);
    fov=desc?55:39;desf=desc?0:2
   }else if(a.fase==='perda'){
    const c=cab.centro;origem.copy(c).add(espaco.set(5,1.4,4));alvo.copy(c);fov=41
   }else if(vista===2&&cab.root.visible){
    const ang=a.yaw+roda+1.22;
    origemCarga(ang);fov=51
   }else{
    const ang=a.yaw+roda+(vista===1?1.2:-.295);
    const decola=!cal&&a.fase==='subida'?clamp(a.tF/3.32,0,1):1;
    const cm=ang+(1-decola)*(1-decola)*2.02;
    const dist=(vista===1?18.5:17.2)*k;
    origem.set(Math.sin(cm)*dist,(vista===1?2.55:5.8)+alturaCam,Math.cos(cm)*dist).add(p);
    alvo.copy(p);
    if(vista!==1){
     alvo.x-=Math.sin(a.yaw)*4.7;alvo.z-=Math.cos(a.yaw)*4.7
    }
    alvo.y+=a.livre?.48:(1-decola)*2.3-1.2;
    fov=(vista===1?45:55)+Math.min(5,a.vel*.16)+(k-1)*17
   }
   function origemCarga(ang){
    origem.set(Math.sin(ang)*6.3,1.43+alturaCam*.35,Math.cos(ang)*6.3).add(cab.centro);
    alvo.copy(cab.centro).y+=.84
   }
   camera.position.copy(origem);camera.lookAt(alvo);
   if(!menu&&!chegada&&!cal&&a.fase==='voo')camera.rotateZ(.13*a.roll);
   camera.fov=pe&&painel?Math.min(147,360/Math.PI*Math.atan(Math.tan(fov*Math.PI/360)/(1-m))):fov;
   camera.aspect=W/H;camera.updateProjectionMatrix();
   if(H<640&&W<H&&!b){
    camera.projectionMatrix.elements[9]=-.095;
    camera.projectionMatrixInverse.copy(camera.projectionMatrix).invert()
   }
   if(b){
    camera.projectionMatrix.elements[pe?9:8]=pe?-m+.055:m;
    camera.projectionMatrixInverse.copy(camera.projectionMatrix).invert()
   }
   camera.updateMatrixWorld();
   recorte.position.copy(camera.position).add(espaco.set(-8,10,4));recorte.target.position.copy(alvo);
   recorte.intensity=noite?1.05:1.13;
   moverTransito(dt);calcada(dt,elapsed);atualizarMundo(elapsed);tempoOrla.atualizar(dt,elapsed);
   foco.copy(chegada?cab.centro:p);
   sun.target.position.copy(foco);sun.position.copy(foco).add(espaco.set(95,55,-125));
   opticaOrla.render({ev:0,estilo:0,foco:origem.distanceTo(alvo),desfoque:desf})
  }
  function desligar(){grupo.visible=false;ultima='';trem=0;roda=alturaCam=0}
  function arrastar(dx,dy){roda-=dx*3.6/Math.max(320,innerWidth*.72);alturaCam=clamp(alturaCam+dy*14/innerHeight,-1.6,10)}
  return {mapa,grupo,mover,quadro,desligar,arrastar,get fundo(){return cab.fundo},get centro(){return cab.centro}}
 }
 return {criar}
})();
