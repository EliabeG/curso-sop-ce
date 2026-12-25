'use strict';
// A marcação do jogo não mede temperatura nem eficiência térmica.
// Coordenadas da espuma em milésimos do raio, centradas na superfície do café.
const barista54=(()=>{
 const sabores=[
  ['Coração','Praia','Dourada',0x137665],
  ['Maré','Píer','Média',0xd66c38],
  ['Flor','Dunas','Intensa',0x3278a3],
  ['Folha','Serra','Escura',0xa4384e]
 ];
 const zona=[[.34,.66,.49],[.49,.31,.68],[.67,.46,.78],[.72,.34,.82]];
 const tau=2*Math.PI;
 const ritmo=i=>1.65-.145*i;
 const margem=i=>.148-.016*i;
 function jogo(i,manual=false){return {i,manual,n:0,tempo:0,faltas:0,dial:.1,bloq:0}}
 function mover(d,dt){
  d.bloq=Math.max(0,d.bloq-dt);
  if(!d.manual&&d.n<3){
   d.tempo+=dt;
   d.dial=.04+.92*(1-Math.abs(1-(d.tempo/ritmo(d.i))%2))
  }
 }
 function ponto(d){return d.n<3&&Math.abs(zona[d.i][d.n]-d.dial)<=margem(d.i)+1e-8}
 function marcar(d){
  if(d.n===3||d.bloq>0)return null;
  const ok=ponto(d);
  if(ok)d.n++;else d.faltas++;
  d.bloq=.26;return ok
 }
 function modelo(i){
  const p=[],add=(x,y)=>p.push([Math.round(x),Math.round(y)]);
  if(i===0)for(let k=0;k<=16;k++){
   const a=k*tau/16;
   add(620*Math.sin(a)**3,30-38*(13*Math.cos(a)-5*Math.cos(2*a)-2*Math.cos(3*a)-Math.cos(4*a)))
  }
  if(i===1)for(let k=0;k<=21;k++){
   const a=k*.556,r=90+27*k;add(r*Math.sin(a),r*Math.cos(a))
  }
  if(i===2)for(let k=0;k<=20;k++){
   const a=k*tau/20,r=463-191*Math.cos(a*5);add(r*Math.sin(a),-r*Math.cos(a))
  }
  if(i===3){
   add(0,683);
   for(let k=0;k<6;k++){
    const y=473-k*192,r=507-52*k;
    add(-r,y-87);add(0,y);add(r,y-87);add(0,y-154)
   }
   add(0,-716);add(0,-203);add(0,225);add(0,650)
  }
  return p
 }
 const distancia=(x,y)=>Math.hypot(x,y);
 function desenhar(i){
  return {i,nos:modelo(i),passo:0,tracos:[],pincel:0,cursor:[0,0],aberto:false,pontos:0}
 }
 const guiar=(d,x,y)=>{
  const p=d.nos[d.passo];
  if(!p||distancia(x-p[0],y-p[1])>172)return false;
  d.passo++;return true
 };
 function tinta(d,x,y){
  if(d.pontos>=1600)return false;
  const r=Math.max(1,distancia(x,y)/896);
  x=Math.round(x/r);y=Math.round(y/r);
  let tr=d.tracos.at(-1);
  if(!d.aberto)d.tracos.push(tr=[d.pincel]);
  else if(distancia(x-tr.at(-2),y-tr.at(-1))<9)return false;
  d.aberto=true;tr.push(x,y);d.pontos++;return true
 }
 function desfazer(d){
  d.aberto=false;
  if(d.tracos.length)d.pontos-=(d.tracos.pop().length-1)/2;
  else if(d.passo)d.passo=0
 }
 function registro(r,i){
  if(!r||![1,2,3].includes(r.nota)||typeof r.guia!=='boolean'||!Array.isArray(r.tracos)||r.tracos.length>1600)return null;
  let n=0;
  for(const a of r.tracos){
   if(!Array.isArray(a)||a.length<3||a.length>3201||a.length%2===0||![0,1,2].includes(a[0]))return null;
   for(let j=1;j<a.length;j+=2)if(!Number.isInteger(a[j])||!Number.isInteger(a[j+1])||distancia(a[j],a[j+1])>897||++n>1600)return null
  }
  if(!r.guia&&!n)return null;
  return {nota:r.nota,guia:r.guia,tracos:r.tracos}
 }
 function ler(r,i){
  const d=desenhar(i);
  if(r?.guia)d.passo=d.nos.length;
  if(r)d.tracos=r.tracos.map(a=>a.slice());
  d.pontos=d.tracos.reduce((s,a)=>s+(a.length-1)/2,0);
  return d
 }
 return {sabores,zona,ritmo,margem,jogo,mover,ponto,marcar,desenhar,guiar,tinta,desfazer,registro,ler}
})();
if(typeof module!=='undefined')module.exports=barista54;
