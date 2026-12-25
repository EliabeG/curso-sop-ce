'use strict';
// Partituras originais em três tonalidades. O áudio é sintetizado em memória.
const xote41=(()=>{
 const sr=24000,pi=Math.PI*2,hz=m=>440*2**((m-69)/12);
 const letras=[
  [[2,4,7,9,7,4,2,-1],[0,2,4,7,4,2,0,-1],[2,4,7,9,11,9,7,4],[5,-1,4,2,-1,0,-3,-1]],
  [[7,9,10,9,7,-1,3,5],[7,3,-1,0,2,3,5,-1],[5,7,8,7,5,2,-1,3],[2,3,5,7,2,3,2,-1]],
  [[0,4,7,-1,9,7,4,2],[0,-1,2,4,5,4,2,-1],[7,9,12,9,7,4,2,4],[2,-1,7,5,4,2,0,-1]]
 ];
 function gerar(d){
  const dados=new Float32Array(Math.ceil(sr*d.tempo)),q=d.passo,i=d.i,base=[62,65,60][i];
  let seed=830;
  function som(b,dur,fn){
   const a=Math.round(b*q*sr),n=Math.min(dados.length-a,Math.ceil(sr*dur));
   for(let k=0;k<n;k++)dados[a+k]+=fn(k/sr,k)
  }
  const ruido=()=>((seed=(1664525*seed+1013904223)>>>0)/2147483648-1);
  function zabumba(b,vol){
   som(b,.38,t=>vol*(.34*Math.exp(-12*t)*Math.sin(pi*(67*t+2.48*(1-Math.exp(-46*t))))+.077*Math.exp(-22*t)*Math.sin(pi*131*t)+.16*ruido()*Math.exp(-117*t)))
  }
  function pele(b,vol){
   som(b,.128,t=>vol*Math.exp(-39*t)*(.085*(Math.sin(pi*315*t)+.75*Math.sin(pi*507*t))+.139*ruido()))
  }
  function triangulo(b,vol,aberto){
   const z=aberto?15:56;
   som(b,aberto?.255:.085,t=>.032*vol*Math.exp(-z*t)*(Math.sin(pi*2567*t)+.79*Math.sin(pi*4103*t)+.72*Math.sin(pi*6125*t)+.38*Math.sin(pi*8525*t)+.33*ruido()))
  }
  function grave(b,m){
   const w=pi*hz(m);som(b,q*.72,t=>.124*Math.exp(-7.2*t)*Math.min(1,440*t)*(Math.sin(w*t)+.49*Math.sin(2*w*t)+.18*Math.sin(3*w*t)))
  }
  function fole(b,m,v,l){
   const w=pi*hz(m),d=q*l;
   som(b,d+.09,t=>{
    const x=w*t+.047*Math.sin(34*t),ab=Math.min(1,t*48)*(.97-.23*t/d)*Math.exp(-Math.max(0,t-d)*47);
    const a=Math.sin(x)+.45*Math.sin(2*x)+.27*Math.sin(3*x)+.21*Math.sin(4*x)+.12*Math.sin(5*x)+.06*Math.sin(7*x);
    return ab*v*(a+.54*Math.sin(x*1.006)+.25*Math.sin(x*2.012)+.32*Math.sin(x*.5))
   })
  }
  for(let j=0;j<4;j++){pele(j,.74);triangulo(j,1.2,j===3)}
  for(let b=0;b<24;b++){
   const t=b+4,k=b%4,frase=Math.floor(b/4),r=[0,5,7,0,5,7][frase],baixo=base+r-24;
   const acorde=[0,i===1&&r!==7?3:4,7];
   if(k%2===0){zabumba(t,1);grave(t,baixo)}
   else{pele(t,.87);grave(t+.5,baixo+7)}
   if(k%2===0){zabumba(t+.75,.65);pele(t+.5,.39)}
   for(let j=0;j<4;j++)triangulo(t+j*.25,[.9,.36,.78,.47][j],j===2);
   for(const h of acorde)fole(t+.5,baixo+12+h,.017,.21);
   for(let j=0;j<2;j++){
    const l=letras[i][[0,1,2,0,1,3][frase]],s=l[2*k+j];
    if(s===-1)continue;
    const dura=l[2*k+j+1]===-1?.77:.36;
    fole(t+j*.5,base+s,.075,dura);
    if(!j&&k%2===0)fole(t,base+s+12,.019,.3)
   }
  }
  for(const h of [0,i===1?3:4,7,12])fole(28,base+h,.044,1.34);
  grave(28,base-24);zabumba(28,1.1);triangulo(28,1.24,true);
  // Reflexão curta da rua, limitador suave e cauda sem clique.
  const atraso=Math.floor(.13*sr);
  for(let j=0;j<dados.length;j++)dados[j]=.84*Math.tanh((dados[j]+(j>atraso?.11*dados[j-atraso]:0))*1.34)*Math.min(1,(dados.length-j)/700);
  return dados
 }
 function preparar(d){
  if(!ac)return null;
  const a=gerar(d),b=ac.createBuffer(1,a.length,sr);
  b.copyToChannel(a,0);return b
 }
 let atual;
 function calar(){
  if(atual){try{atual.stop()}catch{}atual.disconnect();atual=null}
 }
 function reproduzir(buffer,t){
  calar();
  if(!buffer||!ac||muted||t>=buffer.duration)return;
  atual=ac.createBufferSource();atual.buffer=buffer;
  const ganho=ac.createGain();ganho.gain.value=.82;
  atual.connect(ganho).connect(ac.destination);atual.start(0,Math.max(0,t))
 }
 function toque(i,preciso){
  if(!ac||muted)return;
  const t=ac.currentTime,f=[145,523.25,3135][i];
  nota(ac.destination,t,f,i===0?63:f*1.003,preciso?.084:.048,i===2?.11:.18,'sine',.002)
 }
 return {preparar,reproduzir,calar,toque,gerar,sr}
})();
