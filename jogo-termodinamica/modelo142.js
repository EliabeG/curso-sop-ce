'use strict';
// Prova em reta. A distância nominal vai até a oficina. A assistência estaciona antes do ponto central.
// O sistema de estudo é o fluido do motor, com temperatura uniforme e capacidade térmica de 20 kJ/K.
const modelo142=(()=>{
 const GT=typeof module!=='undefined'?require('./pilotos.js'):desafioGT;
 const fluxo=typeof module!=='undefined'?require('./campeonato.js').balancoOrla:balancoOrla;
 const dt=1/60;
 const etapas=[
  {nome:'Arrancada 142',tempo:6.50,limite:82,medida:'t',criterio:'Chegada',un:'°C'},
  {nome:'Pico sob controle',tempo:6.45,limite:90,medida:'pico',criterio:'Pico',un:'°C'},
  {nome:'Pulso final',tempo:5.80,limite:110,medida:'du',criterio:'ΔU final',un:'kJ'}
 ];
 function iniciar(){
  return {z:172,v:0,t:75,pico:75,du:0,entra:0,sai:0,n:0,tempo:0,final:false,sequencia:'',trajeto:[172],curva:[75],
    fluxo:fluxo(75,0,false,false,false,false),freio:false,turbo:false,vent:false};
 }
 function passo(s,cmd){
  if(s.final)return;
  const vent=cmd===2,forte=cmd===1&&s.t<110;
  let v=GT.acelerar(s.v,s.t,1,false,false,forte,vent,dt);
  const faltam=s.z-30, teto=Math.sqrt(Math.max(0,34*(faltam-3)));
  const freio=faltam<65&&v>teto;
  if(freio)v=teto;
  if(faltam<=3.1){v=0;s.final=true}
  const acel=!freio&&!s.final,turbo=acel&&forte;
  const f=fluxo(s.t,v,acel,false,turbo,vent);
  s.n++;s.tempo=s.n/60;s.v=v;s.z-=v*dt;
  s.fluxo=f;s.freio=!acel;s.turbo=turbo;s.vent=vent;
  s.entra+=f.entrada*dt;s.sai+=f.saida*dt;
  s.t+=f.taxa*dt;s.pico=Math.max(s.pico,s.t);s.du=20*(s.t-75);
  s.sequencia+=cmd;s.trajeto.push(s.z);s.curva.push(s.t)
 }
 function repetir(teclas){
  if(typeof teclas!=='string'||!/^[012]{1,600}$/.test(teclas))return null;
  const s=iniciar();
  for(const k of teclas){if(s.final)return null;passo(s,Number(k))}
  return s.final?s:null
 }
 function julgar(s,i){
  const e=etapas[i],tempo=s.n<=Math.round(e.tempo*60),termico=s[e.medida]<=e.limite;
  return {tempo,termico,ok:s.final&&tempo&&termico}
 }
 const fmt=(v,p=2)=>v.toFixed(p).replace('.',',');
 function visor(v,lim,p=2){
  const l=fmt(lim,p),q=fmt(v,p);
  if(v>lim&&q===l)return '> '+l;
  if(v<0&&Number(v.toFixed(p))===0)return '< '+fmt(0,p);
  return q
 }
 // Reaplica os comandos até o instante escolhido. Mantém o ventilador a partir do passo seguinte.
 function alternativa(s,k){
  const b=iniciar();
  while(!b.final)passo(b,b.n<k?Number(s.sequencia[b.n]):2);
  return b
 }
 function orientacao(s,i){
  const e=etapas[i];
  if(i===1&&s.pico>e.limite)return 'Pico excedido';
  const a=alternativa(s,s.n),j=julgar(a,i);
  if(j.ok)return s.vent?'Mantenha a ventilação':'Ventile agora';
  if(!j.termico)return s.vent?'Resfriando':'Ventile mais cedo';
  if(i===1&&s.t>85||i!==1&&s.z-30<=[135,0,106][i])return 'Prepare a troca';
  return s.turbo?'Turbo':'Use o turbo'
 }
 return {etapas,alternativa,orientacao,dt,iniciar,passo,repetir,julgar,fmt,visor}
})();
if(typeof module!=='undefined')module.exports=modelo142;
