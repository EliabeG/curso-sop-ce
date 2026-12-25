'use strict';
// Faixa térmica · treino editorial de primeira lei. U em kJ, C em kJ/K.
// A física efetiva continua sendo integrada por balancoOrla no carro.
// A previsão usa a solução contínua a velocidade zero, não o integrador de Euler.
const termica45=(()=>{
 const C=20;
 function perda(t,dt,radiador,ventilar){
  const g=.36+(radiador?.38:0)+(ventilar?1.6:0);
  return -C*(t-30-7/g)*Math.expm1(-g*dt/C)
 }
 function criar(t,dt,radiador){
  const livre=perda(t,dt,radiador,false),max=perda(t,dt,radiador,true);
  const a=Math.max(0,livre),d=max-a;
  if(!(dt>=5.5&&d>=48))return null;
  return {ti:t,duracao:dt,radiador,lo:5*Math.round((a+.38*d)/5),
   hi:5*Math.round((a+.66*d)/5),max,tempo:0,ventilou:0,atual:0,previsao:livre}
 }
 function medir(m,t,resto,q,dt){
  m.tempo=m.duracao-resto;
  if(q)m.ventilou+=dt;
  m.tf=t;m.atual=C*(m.ti-t);
  m.previsao=m.atual+perda(t,resto,m.radiador,false);
  return m
 }
 function faixa(m,v){return v<m.lo?-1:v>m.hi?1:0}
 // Os valores de leitura são os dados do exercício. Usar inteiros
 // em centésimos impede que diferenças invisíveis decidam a alternativa.
 function questao(m){
  const tempo=Math.round(100*m.duracao),du=Math.round(-100*m.atual);
  const entrada=tempo*7,saida=entrada-du;
  const valores=[...new Set([saida,-du,entrada,entrada+du,-saida,saida+entrada,saida+2*entrada,saida+3*entrada])].slice(0,5);
  const k=Math.abs(tempo+du)%5;
  const opcoes=valores.slice(5-k).concat(valores.slice(0,5-k));
  return {tempo,du,entrada,saida,opcoes}
 }
 return {perda,criar,medir,faixa,questao}
})();
if(typeof module!=='undefined')module.exports=termica45;
