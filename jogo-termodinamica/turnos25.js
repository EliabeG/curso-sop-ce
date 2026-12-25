'use strict';
// Atlas E1. A seleção só consulta a fotografia recebida do Plantão.
const turnos25=(()=>{
 function elegivel(q,perfil){
  if(q.reservada)return false;
  switch(perfil){
   case 'base':return q.vale&&q.base==='Q';
   case 'avalia':return q.vale&&q.base==='AV';
   case 'provas':return q.vale&&q.base==='CR';
   case 'revisao':return q.vale&&q.erro;
   case 'aberta':return !q.vale&&(q.critico||q.aberto);
   default:return false
  }
 }
 function prioridade(q){
  if(!q.vale)return q.lido?1:0;
  if(!q.nTent)return 0;
  if(!q.c)return 1;
  return q.cal?3:2
 }
 function montar(itens,inicio,perfil,preferido=null){
  const candidatos=itens.filter(q=>elegivel(q,perfil));
  const rota=[],visitados=new Set();
  let origem=inicio;
  while(rota.length<3){
   let melhor,nivel=Infinity,distancia=Infinity;
   for(const q of candidatos){
    if(visitados.has(q.posto.i))continue;
    // A preferência escolhe a primeira parada entre os itens disponíveis.
    const p=rota.length===0&&q.id===preferido?-1:prioridade(q);
    if(p>nivel)continue;
    // Distância em linha reta, recalculada a partir de cada parada.
    const d=(origem.x-q.posto.x)**2+(origem.z-q.posto.z)**2;
    if(p<nivel||d<distancia||(d===distancia&&q.id<melhor.id)){
     melhor=q;nivel=p;distancia=d
    }
   }
   if(!melhor)break;
   rota.push(melhor.id);visitados.add(melhor.posto.i);origem=melhor.posto
  }
  return rota
 }
 function resumo(itens){
  const r={total:itens.length,pontuaveis:0,certas:0,selos:0,pendentes:0,lidas:0,reservadas:0};
  for(const q of itens){
   if(q.reservada)r.reservadas++;
   if(!q.vale){
    if(q.lido)r.lidas++;
    continue
   }
   r.pontuaveis++;
   // Um erro posterior mantém a revisão pendente mesmo se o selo já foi obtido.
   if(q.erro)r.pendentes++;
   if(q.c>0){r.certas++;if(q.cal)r.selos++}
  }
  return r
 }
 return {montar,resumo}
})();
if(typeof module==='object'&&module.exports)module.exports=turnos25;
