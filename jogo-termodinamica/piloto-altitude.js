'use strict';
// Voo assistido em corredor de altitude. Mundo X/Z, frente no eixo −Z para rumo 0.
const pilotoAltitude=(()=>{
 const min=(n,l,h)=>Math.max(l,Math.min(n,h)),gelo=typeof geloAltitude!=='undefined'?geloAltitude:require('./gelo-altitude.js');
 const delta=a=>Math.atan2(Math.sin(a),Math.cos(a));
 const distancia=(a,b)=>Math.hypot(a.x-b.x,a.z-b.z);
 const rumo=(a,b)=>Math.atan2(a.x-b.x,a.z-b.z);
 const suavizar=(a,b,k,dt)=>a+(b-a)*(1-Math.exp(-k*dt));
 const cotas={baixo:96,alto:145},bordas=[-397,70,-310,305];
 // O número identifica o contrato original de gelo-altitude. A posição de
 // uma torre na lista de telhados varia quando outra quadra recebe casas.
 // As primeiras coordenadas preservam a implantação anterior sempre que
 // a torre existir. As alternativas estão sobre lajes do mesmo setor urbano.
 const enderecos={
  73:[[-167,267]],70:[[-133,133]],66:[[-133,33],[-167,67]],
  // A Oficina Oeste usa a laje compatível mais próxima. O guincho
  // alcança 55 m a partir de y=96,335 durante o assentamento.
  87:[[-33,-33]],37:[[-267,-33],[-167,-33]],
  56:[[-167,-167],[-133,-133]],54:[[-133,-267]]
 };
 function montar(tetos){
  function pos(j,nome){
   for(const [x,z] of enderecos[j]){
    const b=tetos.find(t=>t&&t.x===x&&t.z===z&&Number.isFinite(t.h));
    if(b)return {x,z,y:b.h,nome}
   }
   throw Error('Falta cobertura da Operação Altitude em '+nome)
  }
  return {base:pos(73,'Base Sul'),locais:gelo.casos.map(c=>pos(c.torre,c.nome))}
 }
 function novo(mapa,i,m){
  const livre=i===-1,alvo=livre?null:mapa.locais[i],p=mapa.base;
  const s=livre?null:gelo.iniciar(i,m);if(!livre&&!s)return null;
  const yaw=livre?0:rumo(p,alvo);
  const arcos=livre?[]:[.26,.5,.74].map(k=>({x:p.x+(alvo.x-p.x)*k,z:p.z+(alvo.z-p.z)*k,y:99,yaw,cruzou:false,passou:false}));
  return {fase:'subida',livre,alvo,arcos,s,t:0,tF:0,frio:false,guia:false,auto:false,
   x:p.x,y:p.y,z:p.z,yaw,roll:0,pitch:0,ox:p.x,oy:p.y,oz:p.z,vx:0,vz:0,vy:0,vel:0,
   altura:99,cabo:3.4,rpm:.22,leitura:null,raio:0,avisos:0}
 }
 function mudar(a,f){a.fase=f;a.tF=0}
 function perto(a){return !a.livre&&distancia(a,a.alvo)<=12&&a.vel<=6}
 function acao(a){
  if(a.fase!=='voo'||a.livre)return false;
  if(perto(a)){a.guia=false;mudar(a,'guincho');return true}
  a.guia=!a.guia;if(a.guia)a.auto=true;
  return false
 }
 function frio(a){
  if(!a.livre&&['voo','guincho'].includes(a.fase)&&a.leitura?.bateria>0)a.frio=!a.frio
 }
 function avancar(a,u,dt){
  if(!a||!Number.isFinite(dt)||dt<0||!['voo','guincho','subida'].includes(a.fase))return;
  a.t+=dt;a.tF+=dt;
  if(a.fase==='subida'){
   const k=min((a.tF-.38)/3.05,0,1),f=k*k*(3-2*k);
   a.y=a.oy+(a.altura-a.oy)*f;a.rpm=min(.24+a.tF*.77,0,1);a.cabo=min(3.4+Math.max(0,a.y-a.oy-3.5)*.26,3.4,6);
   if(k>=1){mudar(a,'voo');if(a.s)a.leitura=gelo.ler(a.s)}
   return
  }
  if(a.s){
   gelo.avanca(a.s,dt,a.frio);a.leitura=gelo.ler(a.s);
   if(!a.leitura.bateria)a.frio=false;
   if(a.leitura.perdeu){mudar(a,'perda');return}
  }
  const manobra=a.fase==='guincho';
  if(u.girar||u.avanco||u.lado||u.vertical||u.freio)a.guia=false;
  const mv=manobra||a.guia,longe=a.alvo?distancia(a,a.alvo):0;
  let vx=0,vz=0;
  if(mv){
   const v=manobra?Math.min(4.7,longe*1.65):Math.min(25,longe*.94,Math.sqrt(Math.max(0,longe*17)));
   const eixo=rumo(a,a.alvo);
   if(longe>(manobra?2:4))a.yaw+=delta(eixo-a.yaw)*(1-Math.exp(-3.8*dt));
   vx=-v*Math.sin(eixo);vz=-v*Math.cos(eixo);a.altura=manobra?96:99;
  }else{
   a.yaw+=u.girar*dt*1.48;
   a.altura=min(a.altura+dt*u.vertical*11,cotas.baixo,cotas.alto);
   const f=u.avanco*(u.avanco>0?(u.rapido?36:25):12),l=u.lado*12;
   if(!u.freio){vx=-Math.sin(a.yaw)*f+Math.cos(a.yaw)*l;vz=-Math.cos(a.yaw)*f-Math.sin(a.yaw)*l}
  }
  const vel=manobra?4.8:u.freio?3.2:mv?2.7:1.7;
  const ax=(vx-a.vx)*vel,az=(vz-a.vz)*vel;
  const ratio=Math.min(1,(manobra?9:u.freio?22:mv?13:14)/Math.max(.01,Math.hypot(ax,az)));
  a.vx+=ratio*ax*dt;a.vz+=ratio*az*dt;
  const [x1,x2,z1,z2]=bordas;
  a.x=min(a.x+dt*a.vx,x1,x2);a.z=min(a.z+dt*a.vz,z1,z2);
  if(a.x===x1||a.x===x2)a.vx=0;
  if(a.z===z1||a.z===z2)a.vz=0;
  a.vel=Math.hypot(a.vx,a.vz);
  a.vy=min((a.altura-a.y)*2,-11,11);a.y+=dt*a.vy;
  const frente=-Math.sin(a.yaw)*a.vx-Math.cos(a.yaw)*a.vz;
  const curva=manobra?0:min(.22*u.girar+.11*(az*Math.sin(a.yaw)-ax*Math.cos(a.yaw))*ratio/9,-.42,.42);
  a.roll=suavizar(a.roll,curva,3.9,dt);a.pitch=suavizar(a.pitch,min(-frente*.007-(vx-a.vx)*Math.sin(-a.yaw)*.005+(vz-a.vz)*Math.cos(a.yaw)*.005,-.32,.18),3.3,dt);
  for(const b of a.arcos){
   if(b.cruzou)continue;
   const dx=b.x-a.x,dz=b.z-a.z,fr=-Math.sin(b.yaw)*dx-Math.cos(b.yaw)*dz;
   if(fr<=0){
    b.cruzou=true;b.passou=Math.hypot(Math.cos(b.yaw)*dx-Math.sin(b.yaw)*dz,b.y-a.y)<10;
    if(b.passou)a.avisos++
   }
  }
  if(manobra&&distancia(a,a.alvo)<.45&&a.vel<.7&&Math.abs(a.y-96)<.15){
   a.cabo=Math.min(a.y+.335-a.alvo.y,a.cabo+dt*8);
   if(a.cabo>=a.y+.335-a.alvo.y-1e-5)a.raio+=dt
  }
 }
 return {montar,novo,distancia,delta,rumo,acao,frio,perto,avancar,mudar,bordas,cotas}
})();
if(typeof module==='object'&&module.exports)module.exports=pilotoAltitude;
