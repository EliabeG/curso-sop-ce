'use strict';
// Rota Fria · r46 · dados de ensaio fictícios. Referências E1, fichas 26 e 59.
// Carga fechada, uniforme, de uma fase, com massa e calor específico fixos.
// A parede fornece calor à taxa prescrita por setor. Desprezam-se trabalho
// na carga, efeitos de pressão e variações de energia cinética e potencial.
// Refrigerador cíclico idealizado sem inércia, perdas ou outras trocas.
const carga46=(()=>{
 const perfis=[
  {nome:'Cais do Cacau',mercadoria:'Amostra de cacau',ti:11,lo:10,hi:12,massa:6,p:1.2,cop:2.5,cargas:[1.2,1.8,1.5]},
  {nome:'Jardim da Orla',mercadoria:'Extrato floral',ti:8,lo:7,hi:9,massa:5,p:1.5,cop:2.4,cargas:[1.3,2.6,1.6]},
  {nome:'Laboratório',mercadoria:'Fluido de ensaio',ti:5,lo:4,hi:6,massa:4,p:2,cop:2.5,cargas:[2.4,3.8,1.4]}
 ].map(p=>({...p,ce:4,c:4*p.massa}));
 function criar(i){
  return {i,t:perfis[i].ti,tempo:0,ligado:0,entrada:0,frio:0,energia:0,quente:0,fora:0}
 }
 // Dentro de um passo, a temperatura varia linearmente. Integrar somente
 // a fração de tempo de fato fora da faixa, inclusive se atravessar os dois limites.
 function fracaoFora(a,b,p){
  const baixo=Math.min(a,b),alto=Math.max(a,b);
  if(baixo>=p.lo&&alto<=p.hi)return 0;
  if(alto<=p.lo||baixo>=p.hi)return 1;
  return (Math.max(0,p.lo-baixo)+Math.max(0,alto-p.hi))/(alto-baixo)
 }
 // dt e ligado em s, potência em kW, energia em kJ, c em kJ/K, t em °C.
 function passo(s,dt,setor,ligar){
  if(!(dt>0))return s;
  const p=perfis[s.i],antes=s.t;
  s.tempo+=dt;
  if(ligar)s.ligado+=dt;
  s.entrada+=p.cargas[setor]*dt;
  s.energia=p.p*s.ligado;
  s.frio=p.cop*s.energia;
  s.quente=s.frio+s.energia;
  s.t=p.ti+(s.entrada-s.frio)/p.c;
  // Eliminar ruído numérico junto aos dois limites inclusivos.
  if(Math.abs(s.t-p.lo)<1e-10)s.t=p.lo;
  if(Math.abs(s.t-p.hi)<1e-10)s.t=p.hi;
  s.fora+=dt*fracaoFora(antes,s.t,p);
  return s
 }
 const fmt=(x,n=1)=>x.toFixed(n).replace('.',',');
 // Leituras em décimos de s e kJ. Nas três configurações, um décimo de
 // segundo produz números inteiros de centésimos de kJ no balanço.
 function questao(s,tentativa=0,anterior=-1){
  // A nova questão é um cenário hipotético. Só as leituras da primeira vêm
  // integralmente da viagem. A gravação do percurso permanece intocada.
  const base=perfis[s.i],opcoesCOP=s.i===1?[2,3,1.6,2.8]:[2,3,1.5,3.5];
  const p=tentativa?{...base,cop:opcoesCOP[(tentativa-1)%opcoesCOP.length]}:base;
  const registrado=Math.round(10*s.ligado+1e-8);
  const tempo=tentativa&&!registrado?100:registrado,ganho=Math.round(10*s.entrada+1e-8);
  const trabalho=tempo*Math.round(10*p.p),frio=tempo*Math.round(10*p.cop*p.p),quente=frio+trabalho;
  const decimal=x=>fmt(x/100,2);
  const consumo='W = '+fmt(p.p)+' × '+fmt(tempo/10)+' = '+decimal(trabalho)+' kJ.';
  const retirada='Q frio = '+fmt(p.cop)+' × '+decimal(trabalho)+' = '+decimal(frio)+' kJ.';
  const motor='Ligado, o compressor consome '+fmt(p.p)+' kW. O tempo de operação foi '+fmt(tempo/10)+' s. O COP de refrigeração é '+fmt(p.cop)+'. ';
  let tema,texto,solucao,valores,un='kJ';
  if(s.i===0){
   tema='Calor extraído';
   texto=motor+'Despreze os transientes. Quanto calor o refrigerador retirou da carga?';
   solucao=consumo+' O COP multiplica o trabalho consumido. '+retirada;
   valores=[frio,trabalho,quente,frio-trabalho,Math.round(trabalho/p.cop),10*ganho];
  }else if(s.i===1){
   tema='Calor rejeitado';
   texto=motor+'Considere operação cíclica sem outras trocas. Quanto calor o condensador cedeu ao exterior?';
   solucao=consumo+' '+retirada+' Q quente = Q frio + W = '+decimal(quente)+' kJ.';
   valores=[quente,frio,trabalho,frio-trabalho,quente+trabalho,10*ganho];
  }else{
   tema='Temperatura final';
   un='°C';
   texto=motor+'A carga fechada e uniforme partiu de '+p.ti+' °C e recebeu '+fmt(ganho/10)+' kJ pela parede. Com C = '+p.c+' kJ/K constante, qual a temperatura final mais próxima? Despreze transientes do refrigerador, trabalho na carga, ΔEc e ΔEp.';
   // T em centésimos de °C. Oferecer distratores separados do gabarito
   // mesmo quando o compressor ficou desligado ou quando os fluxos se anulam.
   const temp=q=>Math.round(100*p.ti+q/p.c);
   const ganho100=10*ganho;
   valores=[temp(ganho100-frio),temp(ganho100),temp(-frio),temp(ganho100-trabalho),temp(ganho100+frio),temp(frio-ganho100),temp(0)];
   solucao=consumo+' '+retirada+' T final = '+p.ti+' + ('+fmt(ganho/10)+' − '+decimal(frio)+')/'+p.c+' ≈ '+decimal(valores[0])+' °C.';
  }
  if(tentativa)texto=(registrado?'Hipótese de treino com outro COP. ':'Hipótese com outro COP e 10,0 s de operação em vez de 0,0 s. ')+texto;
  texto+=' Use as leituras arredondadas como exatas.';
  // A primeira candidata é a única correta. Completar se houver empates
  // ou leituras nulas, sem recorrer ao gerador compartilhado da cidade.
  const op=[];
  for(const v of valores.concat([100,200,300,400].map(d=>valores[0]+d))){
   if(op.every(x=>Math.abs(x-v)>=10))op.push(v);
   if(op.length===5)break
  }
  let ordem=(ganho*17+tempo*31+s.i*43+tentativa*47)%120;
  for(let i=4;i>0;i--){
   const j=ordem%(i+1);
   [op[i],op[j]]=[op[j],op[i]];ordem=Math.floor(ordem/(i+1))
  }
  if(tentativa&&op.indexOf(valores[0])===anterior){
   const outra=(anterior+1+(ganho+tempo+tentativa)%4)%5;
   [op[outra],op[anterior]]=[op[anterior],op[outra]]
  }
  return {tema,texto,opcoes:op.map(x=>decimal(x)+' '+un),correta:op.indexOf(valores[0]),solucao}
 }
 return {perfis,criar,passo,questao}
})();
if(typeof module!=='undefined')module.exports=carga46;
