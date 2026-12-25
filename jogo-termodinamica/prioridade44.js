'use strict';
// A prioridade orienta o estudo. Consultar o mapa não lança respostas nem adianta a revisão.
const prioridade44=(()=>{
 const motivos=['Revisão pronta','Nova no estilo Avalia','Nova questão','Antecipar revisão',
  'Leitura sem nota','Falta calibrar','Praticar de novo','Reler sem nota'];
 function classe(q){
  if(!q.vale)return q.lido?7:4;
  if(q.erro)return q.faltam>0?3:0;
  if(!q.nTent)return q.base==='AV'?1:2;
  return q.cal?6:5
 }
 // A fração serve apenas para desempatar postos. Leituras ficam fora dos acertos.
 function fracao(p){
  return p.proximo.vale?p.certas/p.pontuaveis:p.itens.filter(q=>!q.vale&&q.lido).length/p.semNota
 }
 function resumir(foto,origem,base='todas'){
  const ordem=(a,b)=>classe(a)-classe(b)||
   Number(b.id===foto.sugestao)-Number(a.id===foto.sugestao)||a.faltam-b.faltam;
  const locais=[];
  for(const q of foto.itens)locais[q.posto.i]=q.posto;
  const postos=Array.from({length:10},(_,i)=>{
   const posto=locais[i]||engenhariaE1.postos[i];
   const itens=foto.itens.filter(q=>q.posto.i===i&&!q.reservada&&(base==='todas'||q.base===base));
   // Em empate completo, a ordenação estável mantém a sequência do banco.
   itens.sort((a,b)=>ordem(a,b)||a.nTent-b.nTent);
   const proximo=itens[0]||null,total=itens.length;
   const pontuadas=itens.filter(q=>q.vale),pendentes=pontuadas.filter(q=>q.erro);
   const pontuaveis=pontuadas.length;
   return {posto,itens,proximo,total,pontuaveis,semNota:total-pontuaveis,
    novas:pontuadas.filter(q=>q.nTent===0).length,certas:pontuadas.filter(q=>q.c>0&&!q.erro).length,
    rever:pendentes.length,devidas:pendentes.filter(q=>q.faltam===0).length,
    distancia:Math.hypot(posto.x-origem.x,posto.z-origem.z),
    motivo:proximo?motivos[classe(proximo)]:'Sem missões'}
  });
  const opcoes=postos.filter(p=>p.proximo);
  opcoes.sort((a,b)=>ordem(a.proximo,b.proximo)||fracao(a)-fracao(b)||a.distancia-b.distancia);
  return {postos,recomendado:opcoes[0]?.posto.i??-1}
 }
 return {resumir}
})();
