'use strict';
// Estação, balizas e câmeras da inspeção aérea. Frente do drone em -Z.
const ceu43=(()=>{
 let quadro,drone,mesa,base,aros,sombra,luz;
 function heliporto(){
  const g=group(quadro);
  const pintura=texture(1024,1024,(c,w,h)=>{
   c.fillStyle='#232c38';c.fillRect(0,0,w,h);
   const fixar=(x,y)=>{c.fillStyle='#536477';c.beginPath();c.arc(x,y,2,0,TAU);c.fill()};
   for(let i=0;i<1024;i+=128)for(let j=0;j<1024;j+=128){
    c.strokeStyle='#0a1425';c.lineWidth=2;c.strokeRect(i,j,128,128);
    for(const a of [6,122])for(const b of [6,122])fixar(i+a,j+b)
   }
   c.translate(512,512);
   function anel(r,w,cor){c.beginPath();c.arc(0,0,r,0,TAU);c.lineWidth=w;c.strokeStyle=cor;c.stroke()}
   anel(465,6,'#fd773d');anel(369,10,'#f8f4db');anel(390,18,'#ffa046');
   c.fillStyle='#ee6a2a';c.beginPath();c.arc(0,0,240,0,TAU);c.fill();anel(217,4,'#462f26');
   c.fillStyle='#fff6d5';c.font='italic 900 227px Barlow, Arial';c.textAlign='center';c.fillText('H',0,80);
   for(let k=0;k<72;k++){
    c.rotate(TAU/72);c.fillStyle=k%3?'#d0e0ec':'#76edff';c.fillRect(-3,-452,6,k%3?11:32)
   }
   c.font='800 40px Barlow, Arial';c.fillStyle='#eaf8ff';c.fillText('C O S T A   C L A R A',0,303);
   c.fillText('G A V I Ã O    /    0 1',0,-272);
   for(const s of [-1,1])for(let i=0;i<4;i++){
    c.fillStyle='#ff8533';c.beginPath();const x=s*(285+14*i);
    c.moveTo(x,-85);c.lineTo(x-28*s,0);c.lineTo(x,85);c.lineWidth=8;c.strokeStyle='#ff8533';c.stroke()
   }
   c.setTransform(1,0,0,1,0,0);noise(c,w,h,16)
  });
  box(g,matte(0x152032),0,.09,0,5.5,.18,5.5);
  const m=mesh(plane,matte(0xffffff,{map:pintura}),0,.186,0,g,false);m.scale.set(5.5,5.5,1);m.rotation.x=-PI/2;
  const metal=paint(0x394859),led=flat(0x65fff2);
  for(let i=0;i<4;i++){
   const a=i*PI/2;
   const parte=group(g);parte.rotation.y=a;
   box(parte,metal,0,.16,2.78,5.6,.135,.12);
   box(parte,led,0,.19,2.79,2.05,.085,.125);
   box(parte,metal,2.67,.21,2.67,.25,.28,.25);
   box(parte,led,2.67,.39,2.67,.22,.1,.22)
  }
  sombra=mesh(plane,flat(0x040812,{transparent:true,map:gaussian,opacity:.86,depthWrite:false}),0,.194,0,g,false);
  sombra.rotation.x=-PI/2;sombra.scale.set(1.83,1.58,1);
  return g
 }
 function baliza(){
  const g=group(quadro),m=flat(0x62fff4,{transparent:true,opacity:.98,depthWrite:false,side:T.DoubleSide});
  mesh(new T.TorusGeometry(5,.125,6,72),m,0,0,0,g,false);
  const aro=mesh(new T.RingGeometry(5.39,5.48,80),m,0,0,0,g,false);
  const bandas=new T.Group();g.add(bandas);
  const seg=new T.RingGeometry(5.12,5.34,11,1,0,.52);
  for(let i=0;i<8;i++)mesh(seg,m,0,0,0,bandas,false).rotation.z=i*PI/4;
  const halo=mesh(new T.RingGeometry(4.7,5.75,72),flat(0x67fff0,{transparent:true,opacity:.13,side:T.DoubleSide,depthWrite:false,blending:T.AdditiveBlending}),0,0,0,g,false);
  return {g,m,bandas,aro,halo}
 }
 function preparar(d){
  if(!quadro){
   const anterior=seed;
   try{
    quadro=group(scene);drone=gaviao43.criar();mesa=cobertura43.criar();
    quadro.add(drone.raiz,mesa.raiz);
    base=heliporto();aros=Array.from({length:3},baliza);
    luz=new T.PointLight(0xffe6bf,4,8,2);quadro.add(luz)
   }finally{seed=anterior}
  }
  quadro.visible=true;
  base.position.copy(d.a);mesa.raiz.position.copy(d.b);
  aros.forEach((a,i)=>{a.g.position.copy(d.aneis[i]);a.g.rotation.y=d.yaw})
 }
 function fechar(){if(quadro)quadro.visible=false}
 function projetar(v){
  const p=v.clone().project(camera);
  return {x:innerWidth*(p.x+1)/2,y:innerHeight*(1-p.y)/2,visivel:p.z>=-1&&p.z<1}
 }
 function janela(x,y,w,h,fov,origem,alvo){
  const iw=innerWidth,ih=innerHeight;
  camera.position.copy(origem);camera.fov=fov;
  camera.setViewOffset(iw,ih,iw/2-x-w*.5,ih/2-y-h*.5,iw,ih);
  camera.lookAt(alvo);camera.updateMatrixWorld()
 }
 function mostrar(f,r){
  const d=f.d,modo=f.modo,local=d.livre||d,raiz=drone.raiz;
  const pre=modo==='base',subida=modo==='subida',voo=modo==='voo',descida=modo==='pouso';
  const perto=!(pre||voo||subida||descida);
  const t=f.t,z=movimentoSuave.matches?0:Math.sin(t*.52);
  const {a,b}=d,w=innerWidth,h=innerHeight;
  const termo=perto&&f.termico;
  const luminoso=noite;
  const mostrarDrone=!perto&&(!voo||f.camera!==1);
  raiz.visible=mostrarDrone;
  mesa.raiz.visible=perto||descida||voo&&d.total-d.s<150&&!d.livre;
  if(mesa.raiz.visible)mesa.atualizar(t,{termico:termo,noite,foco:f.foco,niveis:f.niveis,feito:modo==='fim'});
  base.visible=pre||subida||voo&&d.s<90&&!d.livre;
  const peso=subida?plano43.suave(f.anim):0;
  sombra.material.opacity=pre?.86:subida?.86*(1-plano43.suave(f.anim*4)):0;
  for(const [i,o] of aros.entries()){
   const arco=d.aneis[i];
   o.g.visible=(voo||subida)&&!d.livre&&arco.s>d.s-1.8;
   if(!o.g.visible)continue;
   const primeira=arco===d.aneis.find(v=>!v.estado);
   o.m.color.set(primeira?0x60fff3:0xffbd4d);
   o.m.opacity=primeira?.98:.76;o.bandas.rotation.z=movimentoSuave.matches?0:t*.32;
   o.halo.material.opacity=primeira?.21:.06
  }
  if(mostrarDrone)drone.atualizar(t,{potencia:pre?.035:subida?Math.min(1,.09+f.anim*4):.77+Math.abs(local.vel)*.006,noite,scan:descida,pitch:descida?.7:pre?.17:.19});
  const oscilacao=movimentoSuave.matches?0:Math.sin(t*3.7)*.032;
  if(pre||subida){
   const foco=V(a.x,a.y+.541,a.z),altura=d.pos(0).y;
   const yaw=d.yaw;
   const rot=d.yaw+2.17*(1-peso);
   raiz.rotation.set(0,rot,0,'YXZ');raiz.position.copy(foco);raiz.position.y=mix(foco.y,altura,peso);
   const an=yaw-.39+.12*z,frente=V(Math.sin(an),0,Math.cos(an));
   const dist=Math.max(1.85,1.1*h/r.w);
   const inicio=foco.clone().addScaledVector(frente,dist);
   inicio.y+=dist*(.284+.035*z);
   if(pre){
    const fov=360/PI*Math.atan(1.045*h/(dist*r.w));
    enquadrar(r,fov,inicio,foco)
   }else{
    const ca=V(a.x+Math.sin(yaw)*3.2,altura+1.32,a.z+Math.cos(yaw)*3.2);
    const vista=inicio.lerp(ca,peso);vista.y+=Math.sin(PI*peso)*1.05;
    const tar=raiz.position.clone().addScaledVector(V(-Math.sin(yaw),0,-Math.cos(yaw)),peso*.85);
    enquadrar(r,h>w?73:57,vista,tar)
   }
  }else if(voo){
   const ang=d.livre?local.ang:d.yaw;
   const x=local.x,y=local.y+oscilacao,z=local.z;
   const declive=d.livre?0:Math.max(-.38,Math.min(.38,(d.pos(Math.min(d.total,d.s+30)).y-d.y)/30));
   const bnk=d.livre?local.giro*.32:-d.lat*.032;
   raiz.position.set(x,y,z);raiz.rotation.set(-local.vel*.0105+declive*.34,ang,bnk,'YXZ');
   const vec=V(-Math.sin(ang),0,-Math.cos(ang)),der=V(-vec.z,0,vec.x);
   const vertical=h>w;
   const rapido=Math.abs(local.vel)/32;
   const distancia=(vertical?3.1:2.8)+rapido*.5;
   const objetivo=raiz.position.clone().addScaledVector(vec,11);
   const pos=raiz.position.clone();
   if(f.camera===1){
    pos.addScaledVector(vec,.18);pos.y-=.18;objetivo.y+=11*declive-2.55
   }else if(f.camera===2){
    pos.addScaledVector(vec,-3.6);pos.y+=7.6;objetivo.y-=.9;objetivo.addScaledVector(vec,-8.6)
   }else{
    pos.addScaledVector(vec,-distancia);pos.addScaledVector(der,bnk*.82);
    pos.y+=1.34+rapido*.22-distancia*declive;objetivo.y+=11*declive-1.72
   }
   enquadrar(r,(vertical?74:56)+rapido*5,pos,objetivo);
   if(!d.livre){
    const sig=d.aneis.find(o=>!o.estado);
    f.alvo=projetar(sig?V().copy(sig):V(b.x,d.pos(d.total).y,b.z))
   }else f.alvo=null;
  }else if(descida){
   const curva=plano43.suave(f.anim),desce=d.y+(b.y+11.5-d.y)*curva;
   raiz.position.set(b.x,desce,b.z);raiz.rotation.set(0,d.yaw+.6*curva,0);
   const ang=d.yaw*(1-curva);
   const pos=V(b.x+Math.sin(ang)*4,desce+1.6+curva*6,b.z+Math.cos(ang)*4);
   enquadrar(r,58,pos,V(b.x,desce-2-7*curva,b.z))
  }else{
   const move=modo==='fim'?.57:.18;
   const olho=V(b.x+z*move,b.y+(modo==='fim'?10.55:13.2),b.z+(modo==='fim'?12.5:8.6));
   const origem=V(b.x,b.y+1.46,b.z+.41);
   const fov=360/PI*Math.atan(Math.max(8.85*h/r.w,5.76*h/r.h)/olho.distanceTo(origem));
   enquadrar(r,fov,olho,origem);
   f.miras=[-5,0,5].map(x=>projetar(V(b.x+x,b.y+2.2,b.z-.15)))
  }
  luz.intensity=0;
  if(pre||perto){
   luz.position.copy(pre?raiz.position:b);luz.position.y+=pre?1.2:7.6;luz.position.z+=pre?1.2:2;
   luz.distance=pre?6:18;luz.intensity=(pre?3.1:70)*(luminoso?1.38:.75)
  }
 }
 function enquadrar(r,fov,a,b){janela(r.x,r.y,r.w,r.h,Math.min(153,fov),a,b)}
 return {preparar,mostrar,fechar}
})();
