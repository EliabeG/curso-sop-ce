'use strict';
// Modelo didático editorial de um balão aberto. Unidades de base m, kg, s, K, kPa e kJ.
const termicaAerea=(()=>{
 const V=2200,P=100,Ta=300,R=.287,cp=1.005,g=9.81,K=P*V/R;
 const ar=K/Ta,passo=1/60,vento=7.5,percurso=510,arrasto=77;
 const perfis=[
  {nome:'Voo de batismo',carga:440,alvos:[26,48,29],folga:10,minimo:2,vel:2.5},
  {nome:'Correio das ilhas',carga:480,alvos:[40,20,52],folga:8,minimo:3,vel:2},
  {nome:'Asas da noite',carga:510,alvos:[38,68,42],folga:6,minimo:3,vel:1.5}
 ];
 const pontos=[128,264,384];
 const limitar=(x,a,b)=>Math.max(a,Math.min(b,x));
 function iniciar(i=0,ajuda=true){
  const cfg=perfis[i],mn=ar-cfg.carga,tn=K/mn;
  return {i,cfg,ajuda,tn,ar,m:mn,T:tn,h:0,z:0,v:0,tempo:0,voo:0,etapa:0,partiu:false,
   fim:'',acertos:0,passagens:[],pico:0,teto:tn,queima:0,entrada:0,saida:0,entra:0,sai:0,
   cmd:0,G:16,f:0,forca:0,perdas:16*(tn-Ta),pot:16*(tn-Ta),fluxo:0,taxa:0,auto:false};
 }
 // Referência de pilotagem distinta do centro dos portais. Compensa deriva quando
 // o aquecedor é solto e antecipa a inversão entre o segundo e o terceiro portais.
 const manual=[[-3,-3,-1],[-6,7,-6],[-2,-2,-1]];
 function mira(b){
  const j=Math.min(b.etapa,2);
  return b.cfg.alvos[j]+(b.ajuda?(b.i===1&&j===1?3:0):manual[b.i][j])
 }
 // A leitura mantém a decisão correta mesmo quando o visor arredonda sobre um limite.
 function leitura(valor,min,max,casas=1,sinal=false){
  const br=v=>v.toFixed(casas).replace('.',',');
  if(valor>max&&br(valor)===br(max))return '> '+br(max);
  if(valor<min&&br(valor)===br(min))return '< '+br(min);
  return (sinal&&valor>=.5*10**(-casas)?'+':'')+br(valor);
 }
 function controle(b,cmd){
  // O termostato comanda o aquecedor e a condutância de um trocador auxiliar.
  const dif=b.T-Ta,natural=16*dif;
  let objetivo;
  if(b.auto){
   const cap=b.z<percurso?Math.max(0,(b.h-1.2)/((percurso-b.z)/vento+.35)):4;
   const deseja=-Math.min(3.6,.82+b.h*.083,cap);
   objetivo=b.tn+17*(deseja-b.v)+.99*deseja*Math.abs(deseja);
  }else if(cmd)objetivo=b.tn+(cmd>0?19:-17);
  else if(!b.ajuda)return {pot:0,G:16};
  else objetivo=b.tn-14*b.v;
  const pedido=natural+4900*(objetivo-b.T);
  return {pot:limitar(pedido,0,17000),G:16+limitar(-pedido/Math.max(.1,dif),0,210)};
 }
 function avancar(b,cmd,dt=passo){
  if(b.fim)return;
  b.tempo+=dt;b.cmd=cmd;
  const {pot,G}=controle(b,cmd),perdas=G*(b.T-Ta),fluxo=pot-perdas;
  // Inventário de massa por Euler explícito. A entalpia transportada fecha o balanço
  // a cada passo. Saída à temperatura interna ou admissão à temperatura ambiente.
  const dm=-fluxo*dt/(cp*(fluxo>0?b.T:Ta));
  b.m+=dm;b.T=K/b.m;
  b.pot=pot;b.G=G;b.perdas=perdas;b.fluxo=fluxo;b.taxa=dm/dt;
  b.entrada+=pot*dt;b.saida+=perdas*dt;b.entra+=Math.max(0,dm);b.sai+=Math.max(0,-dm);
  b.teto=Math.max(b.teto,b.T);
  const total=b.m+b.cfg.carga;b.f=g*(ar-total);
  b.forca=b.f-arrasto*b.v*Math.abs(b.v);
  b.v+=dt*b.forca/total;b.h+=dt*b.v;
  if(!b.partiu&&b.h<=0){b.h=b.v=0}
  if(!b.partiu&&b.h>=1)b.partiu=true;
  b.pico=Math.max(b.pico,b.h);
  if(!b.partiu)return;
  b.voo+=dt;
  // O reboque horizontal idealizado trava ao atingir o centro da plataforma de destino.
  b.z=Math.min(percurso,b.z+vento*dt);
  const i=b.etapa;
  if(i<3&&b.z+1e-8>=pontos[i]){
   const erro=b.h-b.cfg.alvos[i],ok=Math.abs(erro)<=b.cfg.folga;
   b.passagens.push({ok,erro,h:b.h,t:b.tempo,T:b.T,m:b.m,v:b.v});
   if(ok)b.acertos++;b.etapa++;
  }
  if(b.h>=105){b.fim='altura';return}
  if(b.h<=0){
   b.h=0;
   if(b.z<492)b.fim='baixo';
   else if(Math.abs(b.v)>b.cfg.vel)b.fim='impacto';
   else if(b.acertos<b.cfg.minimo)b.fim='portais';
   else b.fim='sucesso';
   return;
  }
  if(b.z>=percurso&&b.ajuda&&cmd===0)b.auto=true;
 }
 return {V,P,Ta,R,cp,g,K,ar,passo,vento,percurso,arrasto,perfis,pontos,iniciar,mira,leitura,controle,avancar};
})();
if(typeof module!=='undefined')module.exports=termicaAerea;

