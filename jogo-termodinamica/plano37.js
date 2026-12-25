'use strict';
// Os quatro pareceres têm o mesmo registro do Plantão. Esta lista guarda
// somente os IDs e o resultado da primeira resposta desta ronda.
const plano37=(()=>{
 function propor(itens,origem){
  const pontos=[],disponiveis=itens.filter(q=>q.vale&&!q.reservada);
  let p=origem;
  while(pontos.length<4){
   let melhor=null,custo=Infinity;
   for(const q of disponiveis){
    if(pontos.some(item=>item.posto.i===q.posto.i))continue;
    const classe=q.erro&&!q.faltam?0:!q.nTent?1:q.erro?2:3;
    const novato=q.base==='AV'?0:q.base==='Q'?1:2;
    const v=1000000*classe+2000*Math.min(q.nTent,400)+950*novato+
     Math.abs(p.x-q.posto.x)+Math.abs(p.z-q.posto.z);
    if(v<custo){custo=v;melhor=q}
   }
   if(!melhor)return [];
   pontos.push(melhor);p=melhor.posto
  }
  return pontos.map(q=>q.id)
 }
 function criar(quantas=0){return {quantas,ids:[],placar:[],fim:false}}
 function ler(a,porId,r){
  const valida=n=>Number.isSafeInteger(n)&&n>=0&&n<=1e7;
  if(!a||!valida(a.quantas)||!Array.isArray(a.ids)||!Array.isArray(a.placar)||
     a.ids.length!==4||a.placar.length!==4||typeof a.fim!=='boolean')return criar();
  const qs=a.ids.map(id=>typeof id==='string'&&porId[id]);
  if(qs.some(q=>!q?.vale)||new Set(qs.map(q=>q.posto.i)).size!==4||
     !a.placar.every((p,i)=>p===null||(p===0||p===1)&&!!r(qs[i]).n&&(!p||!!r(qs[i]).c)))return criar();
  if(a.fim&&(!a.quantas||a.placar.includes(null)||qs.some(q=>!r(q).c)))return criar();
  return {quantas:a.quantas,ids:[...a.ids],placar:[...a.placar],fim:a.fim}
 }
 function iniciar(d,ids){
  if(ids.length!==4||d.ids.length&&!d.fim)return false;
  d.ids=[...ids];d.placar=[null,null,null,null];d.fim=false;return true
 }
 function registrar(d,id,certo,erro){
  const j=d.ids.indexOf(id);
  if(j<0||d.fim)return false;
  if(d.placar[j]===null)d.placar[j]=+certo;
  if(!d.placar.includes(null)&&!d.ids.some(erro)){d.fim=true;d.quantas++}
  return true
 }
 function resumo(d,itens){
  const fichas=d.ids.map(id=>itens.find(q=>q.id===id));
  if(fichas.some(q=>!q||q.reservada||!q.vale))return null;
  const lista=fichas.map((q,i)=>{
   const respondida=d.placar[i]!==null,rever=!d.fim&&respondida&&q.erro;
   return {...q,respondida,rever,inicial:d.placar[i],ok:respondida&&!rever}
  });
  const feitas=lista.filter(x=>x.respondida).length;
  const candidatas=lista.filter(x=>x.rever).sort((x,y)=>x.faltam-y.faltam);
  const proxima=lista.find(x=>!x.respondida)||candidatas[0];
  return {lista,feitas,pendentes:candidatas.length,acertos:d.placar.filter(x=>x===1).length,
   quantas:d.quantas,fim:d.fim,proxima:lista.indexOf(proxima)}
 }
 return {criar,ler,propor,iniciar,registrar,resumo}
})();
