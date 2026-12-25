'use strict';
// Os números vêm das três bancadas de engenhariaE1. Este estado é independente das notas.
const cadernetaFeira=(()=>{
 const fichas=[
  {nome:'Iara',posto:2,z:175,ids:['Q01','AV26','CR29'],prato:'Café com leite',regra:'Calorimetria',tema:'Café Brisa'},
  {nome:'Beto',posto:3,z:125,ids:['Q04','Q05','CR41'],prato:'Gelo para a sorveteria',regra:'Calor latente',tema:'Neve Tropical'},
  {nome:'Nina',posto:0,z:75,ids:['AV08','AV11','CR06'],prato:'Lote de chocolate',regra:'Termometria',tema:'Casa do Cacau'}
 ];
 const chave='orla-feira-sol-1',ids=fichas.flatMap(o=>o.ids);
 function criar(acesso=()=>localStorage){
  let local=true,a=new Set(),b=new Set();
  try{
   const d=JSON.parse(acesso().getItem(chave)||'{}');
   if(Array.isArray(d?.ajustes))a=new Set(d.ajustes.filter(id=>ids.includes(id)));
   if(Array.isArray(d?.pedidos))b=new Set(d.pedidos.filter(id=>a.has(id)));
  }catch{local=false}
  function registrar(id,passo,certo,reserva){
   if(!ids.includes(id)||reserva||certo!==true||!['ajuste','pedido'].includes(passo)||passo==='pedido'&&!a.has(id))return false;
   (passo==='ajuste'?a:b).add(id);
   try{acesso().setItem(chave,JSON.stringify({ajustes:[...a],pedidos:[...b]}));local=true}catch{local=false}
   return true
  }
  function resumo(){
   const bancas=fichas.map(f=>f.ids.filter(id=>b.has(id)).length);
   return {local,ajustes:[...a],pedidos:[...b],total:b.size,bancas,pronto:bancas.every(n=>n>0)}
  }
  return {registrar,resumo}
 }
 // Expressões das fichas. Quantidades em gramas, °C, kJ ou °F, conforme a bancada.
 function pauta(i,q){
  const n=(q.n*7+({AV:3,Q:5,CR:11})[q.base])%13;
  const m=[90+9*n,200+50*n,32+n][i];
  const exato=[m*25/45,m*334/1000,m*1.8+32][i];
  const f=v=>Number(v.toFixed(3)).toLocaleString('pt-BR');
  const conta=[
   'O café cede o calor que o leite recebe. Os calores específicos se cancelam. São '+m+' × (85 − 60) / (60 − 15) = '+f(exato)+' g de leite.',
   'A água cede calor ao congelar. A máquina retira '+f(m/1000)+' kg × 334 kJ/kg = '+f(exato)+' kJ. Ajuste '+Math.round(exato)+' kJ no painel.',
   'O mesmo ponto na outra escala vale '+m+' × 1,8 + 32 = '+f(exato)+' °F. Programe o alarme para '+Math.round(exato)+' °F.'
  ][i];
  return {m,exato,conta}
 }
 return {fichas,chave,ids,criar,pauta}
})();
if(typeof module==='object'&&module.exports)module.exports=cadernetaFeira;
