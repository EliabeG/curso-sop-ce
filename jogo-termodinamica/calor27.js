'use strict';
// Plantão · primeira lei no fluido do carro. Dados editoriais de balancoOrla
// (campeonato.js). A temperatura é a do jogo, sem uma segunda simulação.
const calor27=(()=>{
 const C=20,limite=240,tolerancia=1e-5; // kJ/K, pontos do gráfico, kJ

 // Soma compensada para não perder os pequenos incrementos de trechos lentos.
 function soma(){
  let total=0,resto=0;
  return {
   incluir(x){
    const y=x-resto,novo=total+y;
    resto=(novo-total)-y;total=novo;
   },
   get valor(){return total}
  }
 }
 function criar(ti,v0=0){
  if(!Number.isFinite(ti)||!Number.isFinite(v0))throw new RangeError('Partida inválida');
  const relogio=soma(),recebido=soma(),cedido=soma(),metros=soma(),ventilador=soma(),impulso=soma();
  let tf=ti,vf=v0,pico=ti,choque=false;
  let intervalo=1/8,pontos=[{s:0,t:ti,v:v0}];

  // Um eixo de tempo simulado. Ao dobrar o intervalo, os pontos pares já
  // armazenados coincidem com a nova malha. Reserva-se uma vaga para a chegada.
  function amostrar(antes,t,v){
   const fim=relogio.valor;
   while(fim/intervalo>limite-2){
    intervalo*=2;
    pontos=pontos.filter((_,i)=>i%2===0);
   }
   for(let s=pontos.length*intervalo;s<=fim;s+=intervalo){
    const f=(s-antes)/(fim-antes);
    pontos.push({s,t:tf+(t-tf)*f,v:vf+(v-vf)*f});
   }
  }
  // dt em s, t após o passo em °C, v assinada em m/s, ds efetivo em m.
  // As potências em kW são as usadas pelo integrador no início do subpasso.
  function passo(dt,t,v,flux,q,turbo,bateu,ds){
   if(dt===0)return;
   const entra=flux?.entrada*dt,sai=flux?.saida*dt;
   if(!(dt>0)||!(ds>=0)||!Number.isFinite(dt)||!Number.isFinite(t)||!Number.isFinite(v)||
      !Number.isFinite(ds)||!Number.isFinite(flux?.entrada)||!Number.isFinite(flux?.saida)||
      !Number.isFinite(recebido.valor+entra)||!Number.isFinite(cedido.valor+sai)||
      !Number.isFinite(metros.valor+ds)||!Number.isFinite(relogio.valor+dt)||
      !Number.isFinite(C*(t-ti)))throw new RangeError('Leitura inválida');
   const antes=relogio.valor;
   relogio.incluir(dt);recebido.incluir(entra);cedido.incluir(sai);metros.incluir(ds);
   if(q)ventilador.incluir(dt);
   if(turbo)impulso.incluir(dt);
   if(bateu)choque=true;
   amostrar(antes,t,v);
   tf=t;vf=v;pico=Math.max(pico,t);
  }
  function fim(){
   const tempo=relogio.valor,entrada=recebido.valor,saida=cedido.valor,delta=C*(tf-ti);
   const amostras=pontos.map(p=>({...p})),chegada={s:tempo,t:tf,v:vf};
   if(amostras[amostras.length-1].s===tempo)amostras.pop();
   amostras.push(chegada);
   return {ti,tf,entrada,saida,delta,distancia:metros.valor,tempo,pico,ventilou:ventilador.valor,
    turbo:impulso.valor,choque,amostras,erro:Math.abs(delta-(entrada-saida))}
  }
  return {passo,fim}
 }

 // Daqui em diante o instrumento de estudo trabalha só com as leituras
 // impressas. A operação em inteiros preserva empates como −0,05 kJ.
 const fmt=(x,n=2)=>x.toFixed(n).replace('.',',').replace('-','−');
 const centesimos=x=>Number(x.toFixed(2).replace('.',''));
 function desafio(r,tipo){
  if(!r||![0,1,2].includes(tipo)||![r.ti,r.tf,r.entrada,r.saida,r.delta,r.erro].every(Number.isFinite)||
     r.erro<0||r.erro>tolerancia||r.entrada<0||r.saida<0||
     Math.abs(r.delta-(r.entrada-r.saida))>tolerancia||Math.abs(r.delta-C*(r.tf-r.ti))>tolerancia)return null;
  const e=centesimos(r.entrada),s=centesimos(r.saida),u=centesimos(r.delta),ti=centesimos(r.ti);
  if(u>e||![e,s,u,ti].every(n=>Number.isSafeInteger(n)&&Math.abs(n)<Number.MAX_SAFE_INTEGER/(C+1)))return null;
  const regra='Modelo do jogo. Fluido uniforme, massa fixa, sem trabalho nem mudança de fase. Despreze variações de energia cinética e potencial. Use só os dados deste cartão. Arredonde o resultado a uma casa decimal. Em empate, afaste de zero.';
  const qe=fmt(e/100),qs=fmt(s/100),du=fmt(u/100),inicial=fmt(ti/100),termo=u<0?'('+du+')':du;
  function emitir(titulo,pergunta,dados,un,n,d,conta,leitura){
   const decimos=Math.sign(n)*Math.floor((Math.abs(n)+d/2)/d);
   const valor=decimos/10||0;
   const solucao=conta+' = '+fmt(n/(10*d),tipo===2?4:2)+' '+un+' ≈ '+fmt(valor,1)+' '+un+'. '+leitura;
   return {titulo,pergunta,dados,un,regra,valor,solucao}
  }
  if(tipo===0)return emitir('Energia interna','Qual foi a variação da energia interna do fluido, com sinal?',
   'Calor recebido do motor = '+qe+' kJ · Calor cedido ao radiador = '+qs+' kJ',
   'kJ',e-s,10,'ΔU = Q recebido − Q cedido = ('+qe+' − '+qs+') kJ',
   e<s?'O fluido cedeu mais calor do que recebeu.':e>s?'O fluido recebeu mais calor do que cedeu.':'As duas leituras se compensam.');
  if(tipo===1)return emitir('Calor rejeitado','Quanto calor o fluido cedeu ao radiador, em módulo?',
   'Calor recebido do motor = '+qe+' kJ · ΔU = '+du+' kJ',
   'kJ',e-u,10,'Q cedido = Q recebido − ΔU = ('+qe+' − '+termo+') kJ',
   u<0?'O fluido também liberou parte da energia que já tinha.':u>0?'Parte do calor recebido aumentou a energia interna.':'O calor recebido e o cedido se igualam nestas leituras.');
  return emitir('Temperatura final','Qual foi a temperatura do fluido na chegada?',
   'Partida = '+inicial+' °C · ΔU = '+du+' kJ · C constante = '+C+' kJ/K',
   '°C',C*ti+u,10*C,'T final = T inicial + ΔU / C = '+inicial+' °C + ('+termo+' / '+C+') K',
   'A variação de temperatura tem o mesmo valor numérico em K e em °C.');
 }
 function conferir(d,texto){
  if(typeof texto!=='string'&&typeof texto!=='number')return 'vazio';
  const s=String(texto).trim().replace('−','-').replace(',','.');
  if(!Number.isFinite(d?.valor)||s.length>32||!/^[-+]?(?:\d+(?:\.\d*)?|\.\d+)$/.test(s))return 'vazio';
  const n=Number(s);
  if(n<d.valor)return 'baixo';
  if(n>d.valor)return 'alto';
  // Não aceitar dígitos extras não nulos perdidos na conversão para Number.
  return /\.\d\d*[1-9]/.test(s)?'vazio':'ok'
 }
 return {criar,desafio,conferir}
})();
if(typeof module==='object'&&module.exports)module.exports=calor27;
