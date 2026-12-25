'use strict';
// Circuito fictício com assistência de direção. Pesos da corrida não entram na nota do Plantão.
const motorSol=(()=>{
 const portais=[185,85,-15,-115,-215],chegada=-275,chave='orla-rali-sol-1',dt=1/60;
 const clamp=(x,a,b)=>Math.min(Math.max(x,a),b),suave=v=>v*v*(3-2*v);
 function criar(etapas,radio,acesso=()=>localStorage){
  let dados={},local=true;
  try{dados=JSON.parse(acesso().getItem(chave)||'{}')||{}}catch{local=false}
  const recordes=etapas.map((_,i)=>Number.isInteger(dados.recordes?.[i])&&dados.recordes[i]>=0&&dados.recordes[i]<=5?dados.recordes[i]:null);
  const historico={};
  for(const id of Object.keys(radio)){
   const h=dados.historico?.[id];if(Array.isArray(h)&&typeof h[0]==='boolean'&&Number.isSafeInteger(h[1])&&h[1]>0)historico[id]=[h[0],h[1]]
  }
  let rodada=Math.max(0,...Object.values(historico).map(x=>x[1]));
  const trofeus=()=>recordes.filter(n=>n>=4).length;
  function salvar(){try{acesso().setItem(chave,JSON.stringify({recordes,historico}));local=true}catch{local=false}}
  function status(){return {recordes:recordes.slice(),trofeus:trofeus(),vistos:Object.keys(historico).length,local}}
  function equipe(aptos,alvo){
   const vistos=new Set(),fila=[];
   // Só entram chamadas já habilitadas pelo Plantão, com reserva da prova aplicada na origem.
   for(const q of aptos)if(Object.hasOwn(radio,q.id)&&!vistos.has(q.id)){vistos.add(q.id);fila.push(q)}
   if(!fila.length||alvo&&!vistos.has(alvo))return null;
   // Alternar após uma revisão. Entre itens da mesma categoria, o mais antigo vem antes.
   const ordem=q=>q.id===alvo?-2:!historico[q.id]?0:historico[q.id][0]?2:1;
   fila.sort((a,b)=>ordem(a)-ordem(b)||(historico[a.id]?.[1]||0)-(historico[b.id]?.[1]||0));
   const itens=fila.slice(0,5).map(q=>({id:q.id,texto:radio[q.id],revisao:true}));
   if(itens.length<5){
    for(const k of [0,2,3,5,4,1]){
     const b=etapas[k].itens.find(x=>!itens.some(u=>u.id===x.id));
     if(b)itens.push(b);
     if(itens.length===5)break
    }
   }
   return itens
  }
  function registrar(s){
   if(!s.fim||s.salvo||s.i!==5)return false;
   s.salvo=true;
   if(s.etapa===6){
    if(rodada>=Number.MAX_SAFE_INTEGER-1){
     let n=0;for(const a of Object.values(historico).sort((a,b)=>a[1]-b[1]))a[1]=++n;
     rodada=n
    }
    rodada++;s.itens.forEach((x,j)=>{if(x.revisao)historico[x.id]=[s.acertos[j],rodada]})
   }else recordes[s.etapa]=Math.max(0,recordes[s.etapa]||0,s.pontos);
   salvar();return true
  }
  return {status,equipe,registrar}
 }
 function iniciar(etapa,itens,rng=Math.random){
  if(!Number.isInteger(etapa)||etapa<0||etapa>6||itens?.length!==5)return null;
  const pistas=itens.map(q=>({...q,certa:rng()<.5?1:0}));
  return {z:275,x:0,yaw:0,v:0,etapa,itens:pistas,i:0,tempo:0,escolhas:[],acertos:[],pontos:0,serie:0,melhor:0,
   decidiu:null,fase:'largada',fim:false,salvo:false,partida:0,arranque:0,saida:0,impulso:false,passo:0}
 }
 function escolher(s,faixa){
  if(s.fase!=='escolha'||s.decidiu!==null||![0,1].includes(faixa))return false;
  s.decidiu=faixa;s.fase='manobra';s.arranque=s.z;return true
 }
 function passo(s){
  if(s.fim)return;
  s.passo++;s.tempo=s.passo*dt;
  const antes=s.z;
  const d=s.i<5?s.z-portais[s.i]:s.z-chegada;
  if(s.fase==='largada'&&s.tempo<1.4)return;
  if(s.fase==='largada')s.fase='reta';
  if(s.fase==='reta'&&d<=55)s.fase='escolha';
  // Frenagem assistida. Uma decisão nunca é inferida da demora em responder.
  const alvo=Math.min(s.i===5?Math.sqrt(19.2*Math.max(0,s.z-chegada)):30,s.fase==='escolha'?Math.min(13,Math.sqrt(Math.max(0,2*5*(d-28)))):s.fase==='retorno'?(s.impulso?30:17):s.fase==='saida'?16:24);
  const v0=s.v;
  s.v+=clamp(alvo-s.v,-11*dt,9*dt);s.z-=dt*(v0+s.v)*.5;
  if(s.fase==='escolha'&&s.z<=portais[s.i]+28){s.z=portais[s.i]+28;s.v=0}
  const mover=(a,b,y0,y1)=>{
   const t=clamp((a-s.z)/(a-b),0,1);
   s.x=y0+(y1-y0)*suave(t);s.yaw=-Math.atan((y1-y0)*6*t*(1-t)/(a-b))
  };
  if(s.fase==='manobra'){
   const z=portais[s.i];
   mover(s.arranque,z+4,0,s.decidiu?2.55:-2.55);
   if(s.z<=z&&antes>z){
    const ok=s.decidiu===s.itens[s.i].certa;
    s.escolhas.push(s.decidiu);s.acertos.push(ok);s.pontos+=+ok;s.serie=ok?s.serie+1:0;s.melhor=Math.max(s.melhor,s.serie);
    s.saida=s.x;s.decidiu=null;s.i++;s.fase='retorno';s.impulso=ok
   }
  }else if(s.fase==='retorno'){
   const z=portais[s.i-1],delta=z-s.z;
   mover(z-6,z-36,s.saida,0);s.impulso=s.acertos.at(-1)&&delta<17;
   if(delta>=43)s.fase=s.i===5?'saida':'reta'
  }
  if(s.i===5&&s.z<=chegada){s.fim=true;s.fase='fim';s.z=chegada;s.v=0;s.x=s.yaw=0;s.impulso=false}
 }
 return {iniciar,escolher,criar,passo,portais,chegada,dt,chave}
})();
if(typeof module==='object'&&module.exports)module.exports=motorSol;
