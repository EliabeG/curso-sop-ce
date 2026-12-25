'use strict';
// Asa Livre. Curso assistido em metros de cenário, com guinada e altura
// limitadas. Não é um modelo de aerodinâmica ou navegação em voo real.
const percurso52=(()=>{
 const minmax=(x,a,b)=>Math.min(b,Math.max(a,x)),mix=(a,b,p)=>a+(b-a)*p;
 const liso=n=>{n=minmax(n,0,1);return n*n*(3-2*n)};
 const afinar=(a,b,k,dt)=>mix(a,b,1-Math.exp(-dt*k));
 const pontos=[.095,.205,.325,.65,.756,.868,1];
 const limiar=.414,escolha=.518,volta=.568;
 function criar(q,lista){
  const k=lista.findIndex(x=>x.id===q.id),p=q.posto;
  if(k<0||!Number.isFinite(p.x)||!Number.isFinite(p.z))throw Error('Destino de voo ausente');
  const serie=k*37%197;
  // O último arco se projeta sobre o posto. As partidas alternam os lados da baía.
  const sinal=p.z>5?1:-1;
  const a=(p.x< -220?1:-1)*(.24+((serie*73)%197)/197*.86);
  const u=-Math.sin(a),v=Math.cos(a)*sinal,total=600+serie%11*9;
  const fase=serie*.971,onda=14+serie%9;
  function curva(t){return onda*Math.sin(Math.PI*t)*Math.sin(2*Math.PI*t+fase)}
  const pos=(s,l=0,h=0)=>{
   const t=s/total,arco=curva(t)+l;
   return {x:p.x+(s-total)*u-v*arco,y:119+(total-s)*.214+h,z:p.z+(s-total)*v+u*arco}
  };
  const arcos=pontos.map((t,i)=>{
   const s=t*total,l=i===0||i===6?0:Math.round((i%2?1:-1)*(serie%2?1:-1)*(6+4*Math.sin(fase+1.41*i)));
   return {s,l,t,r:i===0||i===6?8.5:6.6,estado:0,...pos(s,l)}
  });
  const par=[-1,1].map(d=>{const s=total*escolha,l=d*11.5;return {s,l,r:8.35,...pos(s,l)}});
  return {pos,u,v,total,arcos,par,s:0,l:0,h:0,lat:0,pitch:0,vf:24,combo:0,soma:0,serie:0,
   tempo:0,booster:0,alvo:0,estado:'voo',usou:false,piloto:false,erros:0,escolheu:-1,ultimo:null}
 }
 function decidir(d,indice){
  if(d.estado!=='ler'||(indice!==0&&indice!==1))return false;
  d.escolheu=indice;d.estado='desvio';return true
 }
 function confirmar(d,certo){
  if(d.estado!=='conferir')return;
  if(certo){d.estado='volta';d.booster=2.8}
  else{
   d.erros++;d.estado='ler';d.escolheu=-1;
   d.s=d.total*limiar;d.l=d.h=d.lat=d.pitch=0
  }
 }
 function passo(d,dt,dir,vertical){
  if(!['voo','volta','desvio'].includes(d.estado))return;
  const ant=d.s,la=d.l,ha=d.h;
  d.tempo+=dt;d.booster=Math.max(0,d.booster-dt);
  const livre=d.estado==='voo'&&!(d.s>=d.arcos[2].s&&d.escolheu===-1);
  if(!livre)dir=vertical=0;
  const prox=d.arcos[d.alvo];
  if(livre&&d.piloto&&prox){d.usou=true;dir=minmax((prox.l-d.l)*.21,-1,1);vertical=0}
  d.vf=afinar(d.vf,d.estado==='desvio'?38:27+(d.booster>0?9:0)+vertical*7,3.8,dt);
  let limite=d.estado==='desvio'?escolha:d.estado==='volta'?volta:d.escolheu===-1?limiar:1;
  d.s=Math.min(limite*d.total,d.s+dt*d.vf);
  const t=d.s/d.total;
  if(livre){
   d.lat=afinar(d.lat,dir*16,dir?7:11,dt);
   d.l=minmax(d.l+d.lat*dt,-20,20);
   if(d.l===20||d.l===-20)d.lat=0;
   d.h=afinar(d.h,-vertical*5,3.3,dt);
   d.pitch=afinar(d.pitch,vertical,4,dt);
  }else{
   if(d.estado==='desvio')d.l=d.par[d.escolheu].l*liso((t-limiar)/(escolha-limiar));
   else if(d.estado==='volta')d.l=d.par[d.escolheu].l*(1-liso((t-escolha)/(volta-escolha)));
   else{
    const f=1-liso((t-pontos[2])/(limiar-pontos[2]));
    d.l=d.saidaL*f;d.h=d.saidaH*f
   }
   d.lat=afinar(d.lat,(d.l-la)/dt,7,dt);d.pitch=afinar(d.pitch,0,6,dt)
  }
  if(prox&&d.s>=prox.s&&ant<prox.s){
   const x=(prox.s-ant)/(d.s-ant);
   const delta=Math.hypot(mix(la,d.l,x)-prox.l,mix(ha,d.h,x));
   prox.estado=delta<=prox.r?1:-1;prox.centro=delta<2;
   if(prox.estado===1){
    d.combo++;d.serie=Math.max(d.serie,d.combo);d.soma++;d.booster=1.25
   }else{d.combo=0;d.booster=0}
   d.alvo++;d.ultimo=prox;
   if(d.alvo===3){d.saidaL=d.l;d.saidaH=d.h}
  }
  if(d.s>=limite*d.total){
   if(limite===limiar){d.l=d.lat=d.h=d.pitch=0;d.estado='ler'}
   else if(limite===escolha){d.l=d.par[d.escolheu].l;d.lat=0;d.estado='conferir'}
   else if(limite===volta){d.estado='voo';d.lat=0;d.l=0}
   else d.estado='fim'
  }
 }
 function avancar(d,dt,dir=0,vertical=0){
  if(!Number.isFinite(dt)||dt<=0)return;
  const n=Math.ceil(dt*100);
  for(let j=0;j<n;j++)passo(d,dt/n,minmax(dir,-1,1),minmax(vertical,-1,1))
 }
 const medalhas=(d,dica)=>d.estado!=='fim'?0:1+Number(d.soma>=6)+Number(d.soma===7&&!d.erros&&!dica&&!d.usou);
 return {criar,avancar,decidir,confirmar,medalhas,limiar,escolha,volta}
})();
if(typeof module!=='undefined')module.exports=percurso52;
