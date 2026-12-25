'use strict';
// Regras de pista comuns ao condutor e aos oponentes, com parâmetros editoriais.
// Unidades no SI, salvo temperatura em °C, potência em kW e capacidade em kJ/K.
const desafioGT=(()=>{
 const {balancoOrla:fluxo}=typeof module!=='undefined'?require('./campeonato.js'):{balancoOrla};
 const perfis=[
  {nome:'Nina',cor:'#18e1e5',grau:'Estreante',frase:'Vou manter o motor frio. Se exagerar no turbo, você me entrega a vitória.',alvo:81,dist:225,curva:9.6,freio:11.8},
  {nome:'Ravi',cor:'#ff385d',grau:'Profissional',frase:'Acelero com turbo depois da largada. Veja quando eu começar a ventilar.',alvo:90,dist:190,curva:11.4,freio:14.3},
  {nome:'Sol',cor:'#bd71ff',grau:'Elite',frase:'Um segundo de ventilação no lugar certo muda a corrida inteira.',alvo:96,dist:163,curva:12.8,freio:16.8}
 ];
 const cem=v=>Math.round(v*100)/100,grau=v=>Number(v.toFixed(2)),dt=1/60;
 function largada(p,lado){
  const [g,n]=p.caminho;
  return {x:g.x-lado*2.35*n.dirZ,z:g.z+lado*2.35*n.dirX,yaw:Math.atan2(-n.dirX,-n.dirZ),v:0,t:75,steer:0,slip:0};
 }
 function acelerar(v,t,gas,hand,braking,boost,cooling,d){
  if(hand||gas===0)v-=Math.sign(v)*Math.min(Math.abs(v),d*((hand?21:2.65)+.008*v*v));
  else{
   const f=braking?20:(t>110?3.5:gas===1?(boost?19.2:cooling?7:10.6):7.2);
   v+=d*(gas*f-.0067*v*Math.abs(v));
  }
  return Math.max(-12,Math.min(51,v));
 }
 function mover(p,hand,d){
  const speed=Math.abs(p.v),drift=hand&&speed>6;
  const steeringRatio=.143/(1+.052*speed);
  const yawRate=p.steer*p.v*steeringRatio*(drift?1.45:1);
  p.yaw+=d*yawRate;
  const lag=drift?.4:Math.min(.071,.0025*speed);
  p.slip=(p.slip||0)+(Math.max(-.68,Math.min(.68,yawRate*lag))-(p.slip||0))*(1-Math.exp(-d*(drift?7:speed<5?20:11)));
  const a=p.yaw-p.slip;
  return {x:p.x-Math.sin(a)*d*p.v,z:p.z-Math.cos(a)*d*p.v};
 }
 function cruzou(g,a,b){
  const plano=q=>(q.x-g.x)*g.dirX+(q.z-g.z)*g.dirZ;
  return plano(a)<0&&plano(b)>=0&&Math.abs((b.x-g.x)*g.dirZ-(b.z-g.z)*g.dirX)<9.34;
 }
 function piloto(p,i){
  return {...largada(p,-1),p,perfil:perfis[i],i,tempo:0,passos:0,pico:75,instante:0,indice:0,cortes:[],turbo:0,vent:0,fim:false};
 }
 function decidir(a){
  const {p,perfil:r,x,z,v,t,yaw}=a,g=p.portais[a.indice],anterior=p.caminho[p.caminho.indexOf(g)-1];
  let tx=g.x,tz=g.z,frear=false;
  if(!p.caminho.some(v=>v.turn)||g.s<=p.caminho.find(v=>v.turn)?.s){
   tx+=2.35*g.dirZ;tz-=2.35*g.dirX;
  }
  if(anterior.turn){
   const s=(anterior.x-x)*anterior.dirX+(anterior.z-z)*anterior.dirZ;
   const antecipa=Math.min(13,Math.max(8,7+.14*v));
   if(s>0){
    tx=anterior.x+Math.max(0,antecipa-s)*g.dirX;tz=anterior.z+Math.max(0,antecipa-s)*g.dirZ;
    frear=v>Math.sqrt(2*r.freio*Math.max(0,s-10)+r.curva**2);
   }
  }
  const alfa=Math.atan2(x-tx,z-tz)-yaw,delta=Math.atan2(Math.sin(alfa),Math.cos(alfa));
  const direcao=Math.abs(delta)>.016?Math.sign(delta):0;
  frear=frear||Math.abs(delta)>.44&&v>r.curva+2;
  const reta=a.indice===p.portais.length-1&&Math.hypot(x-g.x,z-g.z)<r.dist;
  const ventilar=a.i===0&&a.tempo<3||t>r.alvo||reta&&t>Math.min(83,p.limite-5);
  const turbo=!frear&&!ventilar&&!reta&&t<r.alvo-2&&(a.i===2||a.i===1&&a.tempo>=1.25);
  return {direcao,frear,ventilar,turbo};
 }
 function avancar(a){
  if(a.fim)return;
  const ctrl=decidir(a),{direcao,frear,ventilar,turbo}=ctrl;
  a.controle=ctrl;
  a.steer+=(direcao-a.steer)*(1-Math.exp(-dt*7.8));
  a.v=acelerar(a.v,a.t,1,frear,frear,turbo,ventilar,dt);
  const f=fluxo(a.t,a.v,!frear,false,turbo,ventilar);
  a.t+=f.taxa*dt;a.tempo=++a.passos*dt;
  if(a.t>a.pico){a.pico=a.t;a.instante=a.tempo}
  if(ventilar)a.vent+=dt;if(turbo)a.turbo+=dt;
  const pos=mover(a,frear,dt),g=a.p.portais[a.indice];
  if(cruzou(g,a,pos)){
   a.cortes.push(a.tempo);a.indice++;
   a.fim=a.indice===a.p.portais.length;
  }
  Object.assign(a,pos);
 }
 function decidirResultado(p,tempo,temperatura,outroTempo,outraTemperatura){
  const valido=grau(temperatura)<=p.limite,rival=grau(outraTemperatura)<=p.limite;
  if(!valido)return rival?'excesso':'ambos';
  return !rival||cem(tempo)<cem(outroTempo)?'vitoria':cem(tempo)>cem(outroTempo)?'derrota':'empate';
 }
 return {perfis,dt,cem,grau,largada,acelerar,mover,cruzou,piloto,decidir,avancar,decidirResultado};
})();
if(typeof module!=='undefined')module.exports=desafioGT;
