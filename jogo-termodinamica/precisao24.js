'use strict';
// Precisão do Aratu. A ficha da entrega e o desafio têm registros separados.
const precisao24=(()=>{
 const G=typeof geloAltitude!=='undefined'?geloAltitude:require('./gelo-altitude.js');
 const metas=Object.freeze([1600,1960,1860,2360,1688,2568]);
 const desvios=Object.freeze([0,0,0,14,-16,19]);
 const chave='orla-aratu-precisao-1';
 const contrato=a=>a&&!a.livre&&Number.isInteger(a.s?.i)?G.casos[a.s.i]:null;
 function configurar(a){
  const c=contrato(a),b=a?.arcos?.[1];
  if(!c||!b||a.precisao)return a;
  const d=desvios[c.i];
  b.x+=Math.cos(b.yaw)*d;
  b.z-=Math.sin(b.yaw)*d;
  a.precisao=true;
  return a
 }
 // Uma amostra sem frio reduz o saldo em q décimos de kJ, com q em kW.
 // Se o limite já foi ultrapassado, o valor negativo conta as amostras em excesso.
 const saldo10=(c,s)=>10*G.L*s.m-c.q*(s.n-s.ligado);
 function margem(a){
  const c=contrato(a);
  return c?Math.max(0,Math.floor((saldo10(c,a.s)-10*c.reserva)/c.q))/10:0
 }
 function janela(a){
  const c=contrato(a);
  return c?Math.floor((saldo10(c,a.s)-10*metas[c.i])/c.q)/10:0
 }
 function avaliar(a){
  const c=contrato(a);
  if(!c)return {ouro:false,meta:0,tempo:0,uso:0,e:0,manual:false};
  const s=a.s,meta=metas[c.i],energia=saldo10(c,s),manual=a.auto===false&&a.avisos===3;
  const valido=s.m===G.minimo(c)&&Number.isSafeInteger(s.n)&&s.n>0&&Number.isSafeInteger(s.ligado)&&s.ligado>=0&&s.ligado<=s.n;
  const ouro=a.precisao===true&&manual&&valido&&s.ligado<=20&&energia>=meta*10;
  return {ouro,meta,tempo:s.n/10,uso:s.ligado/10,e:energia/10,manual}
 }
 function validar(i,r){
  if(!r||!Number.isFinite(r.tempo)||!Number.isFinite(r.uso)||!Number.isFinite(r.e))return null;
  const c=G.casos[i],n=r.tempo*10,ligado=r.uso*10;
  if(!Number.isSafeInteger(n)||!Number.isSafeInteger(ligado)||n<1||ligado<0||ligado>Math.min(n,20))return null;
  const e=saldo10(c,{m:G.minimo(c),n,ligado})/10;
  if(e<metas[i]||r.e!==e)return null;
  return {e,tempo:n/10,uso:ligado/10}
 }
 function historico(store=()=>localStorage){
  let local=true;
  const itens=metas.map(()=>null);
  try{
   const salvo=JSON.parse(store().getItem(chave)||'null');
   if(Array.isArray(salvo?.itens))itens.forEach((_,i)=>{itens[i]=validar(i,salvo.itens[i])})
  }catch{local=false}
  function gravar(a){
   if(a?.fase!=='entrega')return false;
   const x=avaliar(a);
   if(!x.ouro)return false;
   const i=a.s.i,r=itens[i];
   if(r&&(r.e>x.e||r.e===x.e&&r.uso<=x.uso))return false;
   itens[i]={e:x.e,tempo:x.tempo,uso:x.uso};
   try{store().setItem(chave,JSON.stringify({itens}));local=true}catch{local=false}
   return true
  }
  function estado(){return {local,itens:itens.map(r=>r?{...r}:null),total:itens.filter(Boolean).length}}
  return {gravar,estado}
 }
 return {metas,desvios,configurar,margem,janela,avaliar,historico,chave}
})();
if(typeof module==='object'&&module.exports)module.exports=precisao24;
