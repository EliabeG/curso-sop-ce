'use strict';
// Gavião · dados editoriais dos ensaios. A única ligação com as questões
// do Plantão é a dupla (ID, posto) na ordem do banco, sem consultar respostas.
const sonda43=(()=>{
 function sorteio(semente){
  let s=semente;
  return n=>{
   s=(Math.imul(1664525,s)+1013904223)>>>0;
   return Math.floor(n*s/4294967296)
  }
 }
 function embaralhar(v,sorte){
  for(let i=v.length-1;i>0;i--){
   const k=sorte(i+1);[v[i],v[k]]=[v[k],v[i]]
  }
  return v
 }
 // A cada nove casos de um posto usamos todos os pares (sonda, ordem de
 // temperatura). Misturamos o posto inteiro para não revelar um ciclo curto.
 function distribuir(i,total){
  const sorte=sorteio(5916+10007*i),ordem=()=>embaralhar([0,1,2],sorte),pares=[];
  const pos=ordem(),nivel=ordem(),saltos=ordem();
  for(let k=0;k<total;k+=3){
   const giro=saltos[k/3%3];
   for(const n of ordem())pares.push([pos[n],nivel[(n+giro)%3]])
  }
  return embaralhar(pares.slice(0,total),sorte)
 }
 const intervalos=[];
 for(let a=2;a<=6;a++)for(let b=2;b<=8-a;b++)intervalos.push([a,b]);
 function criar(q,lista){
  const i=q.posto.i,local=lista.filter(a=>a.posto.i===i),k=local.findIndex(a=>a.id===q.id);
  if(k<0)throw Error('Sonda sem chamado no posto');
  const [certa,rank]=distribuir(i,local.length)[k];
  const final=26+embaralhar(Array.from({length:31},(_,n)=>n),sorteio(5477+i*719))[k%31];
  let chave=839;
  for(const c of q.id)chave=(Math.imul(31,chave)+c.charCodeAt(0))>>>0;
  const sorte=sorteio(Math.imul(chave,3463)+i);
  const tirar=v=>v[sorte(v.length)];
  // As três leituras ficam do mesmo lado da temperatura de partida.
  const [a,b]=tirar(intervalos),fria=final-[0,a,a+b][rank];
  const leituras=[fria,fria+a,fria+a+b];
  leituras.splice(rank,1);
  if(sorte(2))leituras.reverse();
  leituras.splice(certa,0,final);
  const delta=9+sorte(9),t=final+(i===3||i===9?delta:-delta);
  const capacidade=c=>'Capacidade térmica do bloco de '+c+' kJ/K.';
  function ficha(titulo,dados,cond,dica,formula,explicacao){
   const pergunta=dados+' Qual a leitura final?';
   const conta=formula+' = '+final+' °C';
   return {titulo,pergunta,cond,dica,conta,explicacao,leituras,certa}
  }
  switch(i){
   case 0:{
    const m=2+sorte(5),c=1+sorte(3),q=m*c*delta,kelvin=(t+273)+',15';
    return ficha('Escala do sensor',
     'O bloco de '+m+' kg parte de '+kelvin+' K e recebe '+q+' kJ de calor.',
     'Calor específico constante de '+c+' kJ/(kg·K).',
     'Converta a temperatura inicial para °C. Divida o calor por m × c e some a variação.',
     kelvin+' − 273,15 + '+q+' ÷ ('+m+' × '+c+')',
     'Subtraia 273,15 só da leitura absoluta. Uma elevação de 1 K equivale a uma de 1 °C.')
   }
   case 1:{
    const g=2+sorte(4),p=1+sorte(4),q=(g+p)*delta;
    return ficha('Cartucho de gás',
     'Gás ideal e parede a '+t+' °C recebem juntos '+q+' kJ de calor. Suas capacidades térmicas são '+g+' e '+p+' kJ/K.',
     'Cartucho rígido e fechado. Gás a volume constante. Leia após o equilíbrio térmico.',
     'Como a parede também aquece, divida o calor pela soma das capacidades.',
     t+' + '+q+' ÷ ('+g+' + '+p+')',
     'Sem expansão, o calor aumenta a energia interna do gás e da parede. A sonda lê a parede em equilíbrio.')
   }
   case 2:{
    const c=3+sorte(7),perda=4+sorte(14),eixo=c*delta+perda;
    return ficha('Agitador do café',
     'O tanque a '+t+' °C recebe '+eixo+' kJ de trabalho do agitador e perde '+perda+' kJ de calor.',
     'Tanque rígido e fechado. Capacidade total de '+c+' kJ/K. Fluido em repouso antes e depois.',
     'Do trabalho recebido, desconte o calor perdido. Divida o saldo pela capacidade total.',
     t+' + ('+eixo+' − '+perda+') ÷ '+c,
     'O trabalho que entra eleva a energia do conjunto. O calor que sai reduz essa elevação.')
   }
   case 3:{
    const r=1+sorte(4),g=r*delta,c=334*r;
    return ficha('Gelo no dreno',
     'Um bloco de '+c+' J/K a '+t+' °C fornece todo o calor para fundir '+g+' g de gelo.',
     'Fusão a 0 °C com 334 J/g. A água sai a 0 °C.',
     'Multiplique a massa pelo calor latente. Essa energia sai do bloco.',
     t+' − '+g+' × 334 ÷ '+c,
     'O gelo usa energia para mudar de fase. A sonda está no bloco, que perde calor e esfria.')
   }
   case 4:{
    const [eta,d,n]=tirar([[20,5,4],[25,4,3],[40,5,3]]),r=1+sorte(3);
    const recebido=d*r*delta,c=n*r;
    return ficha('Escape do motor',
     'Num ciclo, o motor recebe '+recebido+' kJ de calor e tem rendimento de '+eta+'%. O bloco a '+t+' °C absorve todo o calor rejeitado.',
     'Só duas trocas de calor. '+capacidade(c),
     'A fração do calor recebido que chega ao bloco é um menos o rendimento em forma decimal.',
     t+' + '+recebido+' × (100 − '+eta+') ÷ 100 ÷ '+c,
     'O motor volta ao estado inicial. A energia recebida se reparte entre trabalho líquido e calor rejeitado.')
   }
   case 5:{
    const c=3+sorte(6),s=tirar([3,4,5,6,8,9,10,12,15,16].filter(x=>c*delta%x===0));
    const perdas=c*delta/s,hid=perdas*(2+sorte(3)),eixo=hid+perdas;
    return ficha('Perdas da bomba',
     'Por '+s+' s a bomba recebe '+eixo+' kW no eixo e fornece '+hid+' kW hidráulicos. Toda a perda aquece o bloco a '+t+' °C.',
     'Regime permanente. '+capacidade(c),
     'Subtraia a potência hidráulica da potência de entrada. Multiplique a diferença pelo tempo.',
     t+' + ('+eixo+' − '+hid+') × '+s+' ÷ '+c,
     'O bloco recebe a parcela sem aproveitamento hidráulico. Multiplicar kW por segundos dá kJ.')
   }
   case 6:{
    const m=1+sorte(3),r=tirar([10,15,20]),c=m*r;
    const s=tirar([3,4,5,6,8,9,10,12,15].filter(x=>r*delta%x===0)),h=delta*r/s;
    return ficha('Freio da turbina',
     'A turbina opera com '+m+' kg/s e queda de entalpia de '+h+' kJ/kg. O freio a '+t+' °C absorve todo o trabalho em '+s+' s.',
     'Turbina adiabática em regime permanente. Ignore ΔEc e ΔEp. Freio de '+c+' kJ/K.',
     'Vazão mássica vezes queda de entalpia dá a potência do eixo. Calcule o trabalho no intervalo.',
     t+' + '+m+' × '+h+' × '+s+' ÷ '+c,
     'A energia extraída no eixo se dissipa no freio. Divida o trabalho recebido pela capacidade térmica.')
   }
   case 7:{
    const c=tirar([300,400,500,600]),p=tirar([100,150,200,250,300].filter(x=>c*delta%x===0));
    const v=delta*c/p;
    return ficha('Banco do pistão',
     'O gás aumenta seu volume em '+v+' L contra '+p+' kPa constantes. O freio a '+t+' °C absorve todo o trabalho de expansão.',
     'Pressão externa absoluta. Capacidade térmica do freio de '+c+' J/K.',
     'Multiplique a pressão externa pelo aumento de volume. Cada kPa·L equivale a 1 J.',
     t+' + '+p+' × '+v+' ÷ '+c,
     'O trabalho sai do gás e aquece o freio. Some o aumento de temperatura à leitura inicial do freio.')
   }
   case 8:{
    const c=3+sorte(4),p=tirar([3,4,5,6].filter(x=>x!==c)),d=3+sorte(2);
    const inicio=final-p*d,placa=final+c*d;
    return ficha('Placa de contato',
     'O bloco de '+c+' kJ/K a '+inicio+' °C troca calor com uma placa de '+p+' kJ/K a '+placa+' °C.',
     'Conjunto isolado até o equilíbrio térmico.',
     'Some os produtos de cada capacidade pela respectiva temperatura. Divida pela soma das capacidades.',
     '('+c+' × '+inicio+' + '+p+' × '+placa+') ÷ ('+c+' + '+p+')',
     'A energia que a placa perde é a que o bloco recebe. A temperatura final fica entre as duas iniciais.')
   }
   case 9:{
    const cop=2+sorte(3),c=tirar([2,3,4,5,6,8,9].filter(x=>delta*x%cop===0)),w=c*delta/cop;
    return ficha('Ciclo frigorífico',
     'O refrigerador consome '+w+' kJ de trabalho por ciclo e retira calor só do bloco a '+t+' °C.',
     'Um ciclo com COP de refrigeração '+cop+'. '+capacidade(c),
     'Multiplique o trabalho pelo COP para obter o calor retirado do bloco.',
     t+' − '+cop+' × '+w+' ÷ '+c,
     'O COP relaciona calor retirado e trabalho consumido. O bloco é a fonte fria, então esfria.')
   }
   default:throw Error('Posto sem ensaio de sonda')
  }
 }
 return {criar}
})();
