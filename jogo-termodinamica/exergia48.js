'use strict';
// Dados autorais de treino, E1 C05. Fichas 58, 61, 62 e 74 e seção base-exergia.
// Grandezas por ciclo. Sger inclui os contatos térmicos. O módulo é uma máquina
// fechada cíclica e troca calor somente com a fonte a TH e o ambiente a T0.
// O trabalho positivo sai da máquina. Não se modelam propulsão ou velocidade.
const exergia48=(()=>{
 const teoria='Cada módulo é um motor cíclico entre uma fonte quente a TH e o ambiente a T₀, ambos fixos. No mesmo posto, os dois recebem o mesmo calor QH por ciclo. A exergia destruída é X = T₀ × Sger. O trabalho máximo é QH × (1 − T₀/TH). Subtraia X para obter o trabalho real. Use kelvin e a entropia total gerada por ciclo, inclusive nos contatos. Menor Sger rende mais trabalho. O impulso é uma recompensa do jogo.';
 // TH/T0 e cinco valores de QH (kJ). Todos dão trabalho reversível inteiro.
 const fontes=[
  [1.5,[495,510,525,540,570]], [2,[330,340,350,360,380]],
  [2.5,[275,280,290,300,320]], [3,[252,255,270,285,300]]
 ];
 // Pares de centésimos de kJ/K. Alternar o lado vencedor independe dos dados.
 const pares=[[5,10],[10,25],[15,20],[5,20],[10,15],[15,25],[5,15],[20,25],[5,25],[10,20]];
 function gerar(sementeInteira){
  // Permutação do conjunto finito. Nenhum consumo da sequência aleatória da cidade.
  let codigo=(((sementeInteira>>>0)%8400)*3541+673)%8400;
  const extrair=n=>{const v=codigo%n;codigo=Math.floor(codigo/n);return v};
  const mascara=1+extrair(14),t0=[280,300,320][extrair(3)],origem=extrair(4),lote=extrair(5),par=extrair(10);
  return Array.from({length:4},(_,i)=>{
   const [razao,calores]=fontes[(origem+i)%4],th=t0*razao,q=calores[(lote+3*i)%5];
   const rev=q*(th-t0)/th,melhor=(mascara>>i)&1;
   const lados=pares[(par+3*i)%10].map(centesimos=>{
    const x=t0*centesimos/100;
    return {s:centesimos/100,x,w:rev-x}
   });
   if(melhor)lados.reverse();
   return {t0,th,q,rev,lados,melhor}
  })
 }
 const fmt=s=>s.toFixed(2).replace('.',',');
 function embaralhar(lista,n){
  for(let i=lista.length-1;i>0;i--){
   const j=n%(i+1);
   [lista[i],lista[j]]=[lista[j],lista[i]];
   n=Math.floor(n/(i+1))
  }
  return lista
 }
 function questao(postos,escolhas,tentativa=0){
  // Distribuir o treino pelos postos visitados. Uma corrida sem leituras
  // permite estudar um módulo hipotético e não altera as escolhas do piloto.
  const vistos=[0,1,2,3].filter(j=>escolhas[j]===0||escolhas[j]===1);
  const codigo=postos.reduce((n,p,i)=>(n*137+p.th+3*p.q+p.lados[0].x+11*escolhas[i])%65521,0);
  const turno=Math.floor(codigo/23)+tentativa+Math.floor(tentativa/4);
  const i=vistos.length?vistos[turno%vistos.length]:turno%4;
  const p=postos[i],{t0,th,q,rev,lados}=p;
  const lado=vistos.length?escolhas[i]:codigo%2;
  const {s,x,w}=lados[lado];
  const local='Posto '+(i+1)+(vistos.length?'':' · treino hipotético')+'. ';
  const modulo='Módulo da '+(lado?'direita':'esquerda')+'. ';
  const condicoes='Por ciclo, o motor recebe '+q+' kJ da fonte a '+th+' K e só rejeita calor ao ambiente a '+t0+' K. Ambos os reservatórios têm temperatura fixa. ';
  const dado='A geração total de entropia é '+fmt(s)+' kJ/K por ciclo. ';
  const perda='X = T₀ × Sger = '+t0+' × '+fmt(s)+' = '+x+' kJ.';
  let tema,texto,solucao,valor,alternativas,un='kJ';
  const tipo=(codigo+tentativa)%4;
  if(tipo===0){
   tema='Exergia destruída';
   texto=local+modulo+condicoes+dado+'Quanta exergia é destruída por ciclo?';
   solucao='Use a temperatura absoluta do ambiente. '+perda+' Essa é a parcela do trabalho máximo perdida por irreversibilidades.';
   valor=x;
   alternativas=[rev,w,q-w,q-rev,0,x+t0/20,x-t0/20];
  }else if(tipo===1){
   tema='Trabalho real';
   texto=local+modulo+condicoes+dado+'Quanto trabalho líquido o motor fornece por ciclo?';
   solucao='Wmáx = '+q+' × (1 − '+t0+'/'+th+') = '+rev+' kJ. '+perda+' W = '+rev+' − '+x+' = '+w+' kJ.';
   valor=w;
   alternativas=[rev,x,q-w,rev+x,q-rev,q-x,w-x,w-t0/20];
  }else if(tipo===2){
   tema='Ganho de trabalho';
   texto=local+'Os motores operam apenas entre a mesma fonte quente e o ambiente a '+t0+' K, ambos fixos. Recebem o mesmo calor por ciclo. A entropia total gerada por ciclo é '+fmt(lados[0].s)+' kJ/K à esquerda e '+fmt(lados[1].s)+' kJ/K à direita. Quantos kJ a mais por ciclo o melhor motor fornece?';
   const a=lados[p.melhor],b=lados[1-p.melhor];
   valor=b.x-a.x;
   solucao='O trabalho máximo é igual nos dois casos. O lado '+(p.melhor?'direito':'esquerdo')+' gera menos entropia. O ganho é a redução da exergia destruída, '+t0+' × ('+fmt(b.s)+' − '+fmt(a.s)+') = '+valor+' kJ.';
   alternativas=[b.x,a.x,a.x+b.x,2*valor,valor+t0/20,valor-t0/20,0,2*b.x];
  }else{
   tema='Entropia gerada';
   texto=local+modulo+'Um motor opera entre a fonte quente e o ambiente a '+t0+' K, ambos fixos. O trabalho máximo seria '+rev+' kJ por ciclo. Nas mesmas condições, o motor real entrega '+w+' kJ por ciclo. Qual a entropia total gerada por ciclo?';
   solucao='A perda de trabalho é '+rev+' − '+w+' = '+x+' kJ. Pela relação de Gouy–Stodola, Sger = X/T₀ = '+x+'/'+t0+' = '+fmt(s)+' kJ/K.';
   valor=s;un='kJ/K';
   alternativas=[.05,.10,.15,.20,.25];
  }
  // Uma chave diferente na tentativa imediatamente seguinte, até na virada
  // dos grupos de cinco. Distratores só entram uma vez e têm a unidade pedida.
  const letras=embaralhar([0,1,2,3,4],Math.floor(codigo/4));
  const correta=letras[(tentativa+Math.floor(tentativa/5))%5];
  const distratores=[...new Set(alternativas)].filter(n=>n!==valor);
  const op=embaralhar(distratores,Math.floor(codigo/7)+tentativa*11).slice(0,4);
  op.splice(correta,0,valor);
  const opcoes=op.map(v=>(un==='kJ'?String(v):fmt(v))+' '+un);
  return {tema,texto,opcoes,correta,solucao}
 }
 return {gerar,questao,teoria}
})();
if(typeof module!=='undefined')module.exports=exergia48;
