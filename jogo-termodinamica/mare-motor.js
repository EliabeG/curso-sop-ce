'use strict';
// Maré Alta. O mar é um espaço de treino. O resultado fica fora da prova E1.
// Metros e segundos no mundo do jogo. A dinâmica serve à pilotagem arcade.
const mareMotor=(()=>{
 const passo=1/120,meio=122,entrada=192,distancia=120,raia=15.7,vao=3.6;
 function criar(x=meio,z=entrada,yaw=0){
  return {x,z,yaw,v:0,steer:0,deriva:0};
 }
 function limite(p,barcos){
  const a=p.x,b=p.z;
  p.x=Math.max(89,Math.min(p.x,353));p.z=Math.max(-222,Math.min(p.z,222));
  // A área dos veleiros é externa à pista. Deixar a margem do casco e do mastro.
  for(const o of barcos){
   const x=p.x-o.x,z=p.z-o.z,r=Math.hypot(x,z);
   if(r<9){p.x=o.x+(r?x/r:1)*9;p.z=o.z+(r?z/r:0)*9}
  }
  p.x=Math.max(89,Math.min(p.x,353));p.z=Math.max(-222,Math.min(p.z,222));
  const d=Math.hypot(p.x-a,p.z-b);
  if(d>1e-8){
   const lado=Math.abs(((p.x-a)*Math.sin(p.yaw)+(p.z-b)*Math.cos(p.yaw))/d);
   p.v*=Math.max(.04,1-lado*.82);p.deriva=0;return true;
  }
  return false;
 }
 function mover(p,gas,leme,freio,prova=false,barcos=[]){
  const dt=passo,v=Math.abs(p.v),vel=Math.min(v/7,1);
  p.steer+=(leme-p.steer)*(1-Math.exp(-dt*7));
  const a=gas===0?0:gas*p.v<0?gas*12:gas>0?8.9:-3.9;
  const arrasto=.085+.0091*v+(gas===0?.265:0)+.082*p.steer*p.steer;
  p.v=Math.min(27,Math.max(prova?0:-4,p.v+(a-arrasto*p.v)*dt));
  if(freio||gas===0&&v<.14)p.v=Math.sign(p.v)*Math.max(0,Math.abs(p.v)-dt*17);
  if(prova){
   // Assistência de leme apenas na regata. Soltar o comando estabiliza o rumo.
   const alvo=p.steer*.49;
   p.yaw+=(alvo-p.yaw)*(1-Math.exp(-dt*6.4));
  }else p.yaw+=p.steer*dt*(1.55-.65*v/27)*Math.max(.33,vel)*(p.v<-.05?-1:1);
  p.deriva+=((prova?0:p.steer)*p.v*.135-p.deriva)*(1-Math.exp(-dt*3.2));
  p.x+=dt*(-Math.sin(p.yaw)*p.v+Math.cos(p.yaw)*p.deriva);
  p.z+=dt*(-Math.cos(p.yaw)*p.v-Math.sin(p.yaw)*p.deriva);
  if(prova){p.x=Math.max(meio-raia,Math.min(meio+raia,p.x));return false}
  return limite(p,barcos);
 }
 // O centro está no vão entre os dois arcos. Parar antes do vão se o rumo estiver indefinido.
 function portao(j){return entrada-distancia*(1+j%3)}
 function passar(p,z,x0,z0){
  if(!(z0>z&&p.z<=z))return null;
  const f=z0>p.z?Math.max(0,Math.min(1,(z0-z)/(z0-p.z))):1;
  const x=x0+(p.x-x0)*f;
  return x<meio-vao?0:x>meio+vao?1:-1;
 }
 const campanha=lista=>[2,1,0,3,4,5,6,7,8,9].map(i=>{
  const grupo=lista.filter(v=>v.q.posto.i===i);
  return {i,ativo:grupo.some(v=>v.selo),selos:grupo.filter(v=>v.selo).length,
   revisao:grupo.filter(v=>v.disponivel).map(v=>v.q)};
 });
 // Uma chamada já liberada por setor ligado. Rever primeiro os erros da regata anterior.
 function roteiro(setores,hist,sorte=Math.random){
  return setores.filter(s=>s.ativo&&s.revisao.length).map(s=>{
   const valor=q=>hist[q.id]?.falha?-1:(hist[q.id]?.n||0);
   const m=Math.min(...s.revisao.map(valor)),grupo=s.revisao.filter(q=>valor(q)===m);
   const q=grupo[Math.floor(sorte()*grupo.length)];
   return {id:q.id,i:s.i,ordem:sorte()<.5?[1,2]:[2,1]};
  });
 }
 return {criar,mover,limite,portao,passar,passo,meio,entrada,distancia,vao,campanha,roteiro};
})();
if(typeof module!=='undefined'&&module.exports)module.exports=mareMotor;

