'use strict';
// Cidade em escala de jogo. Os exemplos de prova usam os dados explícitos de pista53.
const volta53=(()=>{
 const limitar=(x,a,b)=>Math.min(b,Math.max(a,x)),aprox=(x,y,k,dt)=>x+(y-x)*(1-Math.exp(-k*dt));
 const etapas=[
  ['Beira-Mar',0,100,0,-1,[0,3.3,-2.3,1.1]],
  ['Rua do Píer',0,-100,-1,0,[1.9,-2.6,4,-.6]],
  ['Av. Central',-200,-100,0,1,[-2.5,2.5,-4.6,1.5]],
  ['Av. da Usina',-200,100,1,0,[3.2,-3,4.4,-3.6]]
 ];
 const manobras=['Ollie','Flip','360°','Grab'],alcance=2.3,voo=.84;
 const pos=(i,s,l=0)=>{
  const [,x,z,u,v]=etapas[i];
  return {x:x+u*s-v*l,z:z+v*s+u*l,yaw:Math.atan2(-u,-v)}
 };
 const pista=(x,z)=>Math.abs(x+200)<=208.35&&Math.abs(z)<=308.35&&Math.min(Math.abs(x-100*Math.round(x/100)),Math.abs(z-100*Math.round(z/100)))<=8.35;
 function criar(i,guia=false,inicio=null){
  const livre=i===-1;
  const rampas=livre?[]:etapas[i][5].map((l,j)=>({s:[33,69,131,167][j],l,salto:-1,valor:0}));
  const p=livre&&inicio&&pista(inicio.x,inicio.z)?inicio:pos(livre?0:i,0);
  return {i,livre,guia,rampas,x:p.x,z:p.z,yaw:p.yaw,s:0,l:0,lat:0,v:livre?0:6,h:0,tilt:0,dir:0,
   t:0,alvo:0,pontos:0,acertos:0,combo:0,maior:0,usadas:new Set(),ultima:-1,
   ar:-1,truque:0,fila:0,pouso:0,freio:false,comboT:0,concluiu:false,bateu:false}
 }
 const janela=d=>!d.livre&&!d.concluiu&&d.ar<0&&d.alvo<4&&d.rampas[d.alvo].s-d.s<=Math.max(12,d.v*1.48);
 function saltar(d,k){
  if(!Number.isInteger(k)||k<1||k>3||d.concluiu||d.ar>=0)return false;
  if(d.livre){d.ar=0;d.truque=k;d.pouso=0;return true}
  if(!janela(d))return false;
  d.fila=k;return true
 }
 function contar(d,truque){
  if(!truque){d.combo=0;return 0}
  d.combo=Math.min(8,d.combo+1);d.maior=Math.max(d.combo,d.maior);
  const novo=d.ultima!==truque;
  d.ultima=truque;d.usadas.add(truque);
  const valor=(novo?150:75)*d.combo;d.pontos+=valor;d.comboT=4;
  return valor
 }
 function passo(d,dt,giro,gas){
  if(d.concluiu)return;
  d.t+=dt;d.pouso=Math.max(0,d.pouso-dt*3.9);d.freio=gas<0&&d.v>0;
  if(d.livre){
   d.comboT=Math.max(0,d.comboT-dt);
   if(!d.comboT)d.combo=0;
   const alvo=gas>0?14:gas<0?-3.8:0;
   d.v=aprox(d.v,alvo,d.ar>=0?.055:d.freio?2.35:gas?1.18:.48,dt);
   if(Math.abs(d.v)<.035&&!gas)d.v=0;
   d.dir=aprox(d.dir,giro,10,dt);
   d.yaw+=dt*d.dir*(d.ar>=0?.48:2.85-.076*Math.abs(d.v))*(d.v<-.05?-1:1);
   const x=d.x-Math.sin(d.yaw)*d.v*dt,z=d.z-Math.cos(d.yaw)*d.v*dt;
   if(pista(x,z)){d.x=x;d.z=z;d.bateu=false}
   else{
    const ax=d.x,az=d.z;
    if(pista(x,d.z))d.x=x;else if(pista(d.x,z))d.z=z;
    // No limite, mostre só a velocidade que se traduz em deslocamento.
    const real=Math.hypot(d.x-ax,d.z-az)/dt;
    d.v=real<.035?0:Math.sign(d.v)*Math.min(real,Math.abs(d.v));
    d.bateu=true;d.combo=0
   }
  }else{
   const proxima=d.rampas[d.alvo];
   d.v=aprox(d.v,11.4+gas*4.1+(d.combo>1?.7:0),d.ar<0?2.8:.1,dt);
   const antes=d.s;
   d.s=Math.min(200,d.s+dt*d.v);
   if(d.guia)giro=proxima?limitar((d.l-proxima.l)*.55,-1,1):limitar(d.l*.55,-1,1);
   d.dir=aprox(d.dir,giro,10,dt);
   d.lat=aprox(d.lat,-giro*7.8,d.ar>=0?1.9:giro?7.5:10.5,dt);
   d.l=limitar(d.l+d.lat*dt,-7.38,7.38);
   if(Math.abs(d.l)>=7.38)d.lat=0;
   Object.assign(d,pos(d.i,d.s,d.l));
   if(proxima&&antes<proxima.s&&d.s>=proxima.s){
    const dentro=Math.abs(d.l-proxima.l)<=alcance;
    const k=dentro?d.fila:0;
    proxima.salto=k;proxima.valor=contar(d,k);d.alvo++;d.fila=0;
    if(k)d.acertos++;
    if(dentro){d.ar=0;d.truque=k;d.pouso=0}
   }
   if(d.s===200)d.concluiu=true
  }
  const r=d.rampas[d.alvo],dentro=r&&Math.abs(r.l-d.l)<=alcance;
  const subida=dentro?limitar(1-(r.s-d.s)/5,0,1):0;
  d.tilt=.142*subida;d.h=.39*subida*subida;
  if(d.ar>=0){
   d.ar=Math.min(1,d.ar+dt/voo);
   const t=d.ar;
   d.h=(d.livre?0:.39*(1-t))+4*t*(1-t)*.92;
   d.tilt=(1-t)*.14-.09*Math.sin(t*Math.PI);
   if(d.ar===1){
    if(d.livre&&Math.abs(d.v)>2.2&&!d.bateu)contar(d,d.truque);
    d.ar=-1;d.truque=0;d.tilt=d.h=0;d.pouso=1
   }
  }
 }
 function avancar(d,dt,giro=0,gas=0){
  if(!Number.isFinite(dt)||dt<=0||d.concluiu)return;
  const n=Math.ceil(dt*120);
  for(let i=0;i<n;i++)passo(d,dt/n,limitar(giro,-1,1),limitar(gas,-1,1))
 }
 const estrelas=(d,corretas,erros)=>!d.concluiu||!d.acertos||corretas!==2?0:1+Number(d.acertos>=3)+Number(d.acertos===4&&d.usadas.size===3&&!erros&&!d.guia);
 return {criar,pos,pista,janela,saltar,avancar,estrelas,etapas,manobras,alcance,voo}
})();
if(typeof module!=='undefined')module.exports=volta53;
