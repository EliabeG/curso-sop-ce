'use strict';
// Ciclovia de sentido único. Distâncias longitudinais periódicas no trecho da orla.
function criarFilaOrla(){
 const inicio=-310,fim=310,comprimento=fim-inicio;
 const intervalo=2.8;
 const fila=Array.from({length:10},(_,i)=>({z:156-62*i+(i>=8?comprimento:0),v:4.1,d:0,livre:0}));
 const intervaloZ=(a,b)=>(a-b+comprimento)%comprimento;
 const faixa=(x,z,a,b)=>Math.abs(x-12)<a&&Math.abs(z)<b;
 function livre(x,z){
  return !fila.some(b=>faixa(x,z-b.z,.72,1.42))
 }
 function passo(dt,p){
  // Calcular primeiro todas as margens na mesma fotografia. O avanço fica
  // limitado à margem livre inclusive nos quadros que englobam uma frenagem.
  for(let j=0;j<fila.length;j++){
   const b=fila[j],frente=fila[(j+1)%fila.length];
   b.livre=intervaloZ(b.z,frente.z)-intervalo;
   if(p&&Math.abs(p.x-12)<1.58&&b.z>=p.z)b.livre=Math.min(b.livre,b.z-p.z-(p.x>9&&typeof walking!=="undefined"&&!walking?3.58:1.82));
   const alvo=Math.min(4.4+.35*Math.sin(j*19),Math.sqrt(6*Math.max(0,b.livre-.1)));
   b.v=Math.max(0,Math.min(b.v+1.65*dt,Math.max(b.v-4.7*dt,alvo)))
  }
  for(const b of fila){
   const m=Math.max(0,Math.min(b.livre,dt*b.v));
   if(dt)b.v=m/dt;
   b.z-=m;b.d+=m;
   if(b.z<inicio)b.z+=comprimento
  }
 }
 return {fila,livre,passo}
}
const cicloviaOrla=(()=>{
 const fluxo=criarFilaOrla();
 const modelos=[];
 function animar(dt,t){
  fluxo.passo(dt,walking||player.x>9?player:null);
  let n=0;
  if(!linha085.ativa){
   for(const [j,b] of fluxo.fila.entries()){
    if(Math.hypot(camera.position.x-12,camera.position.z-b.z)>(eco?38:61)||Math.abs(b.z)>306)continue;
    const modelo=modelos[j]||(modelos[j]=montarCiclista(scene,j%4));
    modelo.root.visible=true;modelo.root.position.set(12,.181,b.z);
    modelo.animar(b.d,b.v,t,noite);n|=1<<j
   }
  }
  modelos.forEach((m,j)=>{if(!(n&(1<<j)))m.root.visible=false})
 }
 return {animar,livre:fluxo.livre,get fila83(){return fluxo.fila}}
})();
if(typeof module==='object'&&module.exports)module.exports=criarFilaOrla;
