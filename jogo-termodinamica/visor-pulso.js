'use strict';
// Câmara do Galpão 06. Compartilha WebGL e a iluminação de estúdio com as vistorias.
const visorPulso=(()=>{
 let sala,cam,oficina,prensa,segunda,dupla=false,prev=0,arrasto,angulo,elev,alvo,alto,zoom,mag,tempo=0,brilho;
 const reduzir=matchMedia('(prefers-reduced-motion: reduce)');
 const foco=V(0,1.4,0),v=V();
 function criar(){
  sala=new T.Scene();cam=new T.PerspectiveCamera(34,1,.048,160);sala.environment=escola3D.ambiente();
  sala.background=new T.Color(0xefadc0);
  const sol=new T.DirectionalLight(0xffca8a,3.65);
  sol.position.set(-5.3,4.2,-8);sol.castShadow=true;
  Object.assign(sol.shadow.camera,{left:-5,right:5,bottom:-5,top:5,near:.2,far:22});
  sol.shadow.mapSize.set(eco?768:2048,eco?768:2048);sol.shadow.bias=-.00022;sol.shadow.normalBias=.004;
  sol.shadow.camera.updateProjectionMatrix();
  const chave=new T.DirectionalLight(0xffeed7,2.15);chave.position.set(3,4,4.5);
  const aro=new T.DirectionalLight(0x9fdcff,1.35);aro.position.set(-4,1.8,1.4);
  brilho=new T.PointLight(0xffffcc,.3,2.7,2);
  sala.add(sol,chave,aro,brilho,new T.HemisphereLight(0xfff7ee,0x939bb6,1.16));
  oficina=galpaoOrla(sala);prensa=prensaOrla(sala);
  shadow(prensa.root,0,0,4.48,2.96,.014)
 }
 function reset(){alvo=dupla?0:.235;alto=dupla?.095:.115;mag=1}
 function aproximar(delta){mag=clamp(mag+delta,.86,2.2)}
 function preparar(reiniciar=false,par=false){
  if(!sala)criar();
  if(par!==dupla)reiniciar=true;
  dupla=par;
  if(dupla&&!segunda){segunda=prensaOrla(sala);segunda.root.position.x=1.63;shadow(segunda.root,0,0,4.48,2.96,.014)}
  if(segunda)segunda.root.visible=dupla;
  prensa.root.position.x=dupla?-1.63:0;
  if(reiniciar||angulo===undefined){reset();angulo=alvo;elev=alto;zoom=mag}
  prev=performance.now();arrasto=null;
  const a=$('emGirar');
  a.onpointerdown=e=>{
   if(e.button!==0)return;
   arrasto={a:alvo,b:alto,x:e.clientX,y:e.clientY,id:e.pointerId};a.setPointerCapture(e.pointerId)
  };
  a.onpointermove=e=>{
   if(!arrasto||e.pointerId!==arrasto.id)return;
   alvo=arrasto.a-(e.clientX-arrasto.x)*.007;alto=clamp(arrasto.b+(e.clientY-arrasto.y)*.006,-.13,.8)
  };
  a.onpointerup=a.onlostpointercapture=a.onpointercancel=()=>arrasto=null;
  a.onwheel=e=>{e.preventDefault();aproximar(Math.sign(-e.deltaY)*.16)};
  a.onkeydown=e=>{
   const k=e.key;if(!['ArrowLeft','ArrowRight','ArrowUp','ArrowDown','0','+','-'].includes(k))return;
   e.preventDefault();e.stopPropagation();
   if(k==='0')reset();else if(k==='+'||k==='-')aproximar(k==='+'?.2:-.2);
   else {alvo+=(k==='ArrowRight'?-.13:k==='ArrowLeft'?.13:0);alto=clamp(alto+(k==='ArrowUp'?.13:k==='ArrowDown'?-.13:0),-.13,.8)}
  }
 }
 function render(now,z,z2=null){
  const dt=clamp((now-prev)/1e3,0,.08);prev=now;tempo+=dt;
  const a=reduzir.matches?1:1-Math.exp(-10*dt),r=$('emGirar').getBoundingClientRect();
  const w=Math.max(1,r.width),h=Math.max(1,r.height);
  if(dupla){alvo=clamp(alvo,-.29,.29);alto=clamp(alto,-.115,.47);mag=clamp(mag,.88,1.3)}
  angulo=mix(angulo,alvo,a);elev=mix(elev,alto,a);zoom=mix(zoom,mag,a);
  cam.aspect=w/h;
  const optico=5.92*Math.max(1,(dupla?2.14:1.195)/cam.aspect)/zoom;
  const d=Math.min(6.45,optico,elev>0?3.93/Math.sin(elev):6.45);
  cam.fov=360/PI*Math.atan(Math.tan(17*PI/180)*optico/d);
  cam.position.copy(foco).add(v.set(d*Math.cos(elev)*Math.sin(angulo),d*Math.sin(elev),d*Math.cos(elev)*Math.cos(angulo)));
  cam.lookAt(foco);cam.updateProjectionMatrix();cam.updateMatrixWorld();
  const t=reduzir.matches?0:tempo;
  oficina.animar(t);prensa.animar(z.v,z.p,z.fluxo,t);
  if(dupla&&z2)segunda.animar(z2.v,z2.p,z2.fluxo,t);
  brilho.position.set(prensa.xGas,prensa.baseGas+z.v*prensa.escala*.58,.81);
  brilho.color.setHex(z.fluxo>0?0xff7c27:0x13cefa);brilho.intensity=dupla?0:z.fluxo?.65:.045;
  const tone=renderer.toneMapping,ev=renderer.toneMappingExposure;
  renderer.toneMapping=T.ACESFilmicToneMapping;renderer.toneMappingExposure=1.01;
  renderer.setViewport(r.left,innerHeight-r.top-h,w,h);
  try{renderer.render(sala,cam)}finally{
   renderer.setViewport(0,0,innerWidth,innerHeight);renderer.toneMapping=tone;renderer.toneMappingExposure=ev
  }
 }
 return {preparar,reset,aproximar,render,get reduzido(){return reduzir.matches}}
})();
