'use strict';
// Acompanhamento em trecho reservado. Distâncias em metros, duração em
// segundos de jogo. A posição analítica evita atalhos ao variar a taxa de quadros.
const comboio46=(()=>{
 const T=[40,36,33],secoes=[124,224,324,424],total=480;
 const faixa=i=>i?7.24:2.57;
 function avancar(t,i){
  const u=Math.max(0,Math.min(1,t/T[i])),a=Math.PI*4*u;
  return total*(u-.016*Math.sin(a))
 }
 function velocidade(t,i){return total/T[i]*(1-.064*Math.PI*Math.cos(4*Math.PI*t/T[i]))}
 const curva=t=>t<=0?0:t>=1?1:t*t*t*(10+t*(6*t-15));
 function inicio(i){
  const lado=i===1?1:0;
  return {i,tempo:0,s:0,duracao:T[i],x:faixa(lado),v:0,yaw:0,lado,origem:faixa(lado),virada:-3,
   van:faixa(lado),angulo:0,pisca:0,anterior:0,proxima:1-lado,marcas:[],sinal:0,fim:false}
 }
 function dirigir(d,lado){
  if(d.lado===lado||d.fim)return;
  d.lado=lado;d.origem=d.x;d.virada=d.tempo
 }
 function pista(d,s){
  let l=d.i===1?1:0;
  for(const fim of secoes){
   if(s<fim-58)return faixa(l);
   if(s<fim-23)return faixa(l)+(faixa(1-l)-faixa(l))*curva((s-fim+58)/35);
   l=1-l
  }
  return faixa(l)
 }
 function pos(d,t){return d.origem+(faixa(d.lado)-d.origem)*curva((t-d.virada)/1.29)}
 function passo(d,dt){
  if(!(dt>0)||d.fim)return;
  const t=d.tempo=Math.min(d.duracao,d.tempo+dt),s=d.s=avancar(t,d.i);
  d.fim=t>=d.duracao;d.v=velocidade(t,d.i);
  d.x=pos(d,t);d.yaw=-Math.atan2(pos(d,t+.001)-pos(d,t-.001),.002*d.v);
  d.van=pista(d,s);d.angulo=-Math.atan2(pista(d,s+.01)-pista(d,s-.01),.02);
  const j=d.marcas.length;
  d.proxima=(1+j+(d.i===1?1:0))%2;
  const falta=secoes[j]-s;
  d.pisca=falta<=74&&falta>23?(d.proxima?1:-1):0;
  d.sinal=falta<=74&&falta>0?(d.proxima?1:-1):0;
  if(falta<=0){
   d.marcas.push(Math.abs(d.x-faixa(d.proxima))<=1.15);
   d.anterior=t
  }
 }
 return {inicio,dirigir,passo,faixa,secoes,total,avancar,velocidade}
})();
if(typeof module!=='undefined')module.exports=comboio46;
