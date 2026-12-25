'use strict';
// Arraia 660. Modelo editorial em m, s, kg, kW, kJ e °C. Uma amostra por passo fixo.
const discos660=(()=>{
 const h=1/60,massa=250,fracao=.80,C=2,ambiente=30;
 const criar=({x,z,yaw})=>({x,z,yaw,v:0,steer:0,guidao:0,inclinacao:0,acelerando:false,freio:false,
  t:ambiente,passos:0,distancia:0,entrada:0,cedido:0,pico:ambiente,impactos:0});
 const K=v=>massa*v*v/2000;
 const G=v=>.045+.0025*Math.abs(v);
 const grau=t=>Math.round(100*t);
 const faixa=t=>grau(t)<4000?-1:grau(t)>5000?1:0;
 const ideal=s=>s.t+K(s.v)*fracao/C;
 const lim=(x,a,b)=>Math.max(a,Math.min(b,x));
 function termico(s,vi,vf,freou){
  const W=freou?Math.max(0,K(vi)-K(vf))*fracao:0;
  // Potência média constante no passo e G calculado na velocidade escalar média.
  const g=G((Math.abs(vi)+Math.abs(vf))/2);
  const delta=(W/h-g*(s.t-ambiente))*(-Math.expm1(-g*h/C))/g;
  s.t+=delta;s.entrada+=W;s.cedido+=W-C*delta;
  s.pico=Math.max(s.pico,s.t);
 }
 function passo(s,cmd,bloqueio){
  const v0=s.v,mod=Math.abs(v0),freio=cmd.freio||cmd.re&&v0>0||cmd.gas&&v0<0;
  const acelerando=!!cmd.gas&&!freio;
  // O freio substitui a tração. Desaceleração passiva e colisões não aquecem os discos.
  const tracao=acelerando?1:cmd.re&&!freio?-1:0;
  const resistir=freio?9.5:.72+.002*v0*v0;
  const v=tracao?lim(v0+(tracao===1?6.6-.0047*v0*v0:-2.6)*h,-3,34):
    Math.sign(v0)*Math.max(0,mod-resistir*h);
  const media=(v0+v)/2,abs=Math.abs(media);
  const pedido=lim(cmd.virar||0,-1,1);
  s.steer+=(pedido-s.steer)*(1-Math.exp(-h*(pedido?12:19)));
  let omega=s.steer*Math.min(1.72,10.7/Math.max(1,abs))*Math.sign(media)*Math.min(1,abs/1.9);
  if(!pedido&&abs>2){
   const alvo=Math.round(s.yaw/(Math.PI/2))*Math.PI/2;
   if(Math.abs(alvo-s.yaw)<.184)omega+=lim((alvo-s.yaw)*4.2,-.52,.52);
  }
  const yaw=s.yaw+omega*h,theta=(yaw+s.yaw)/2;
  const x=s.x-Math.sin(theta)*media*h,z=s.z-Math.cos(theta)*media*h;
  const bateu=!!(media&&bloqueio&&bloqueio(x,z,yaw,s));
  if(!bateu){
   s.x=x;s.z=z;s.yaw=yaw;s.v=v;s.distancia+=abs*h;
  }else{s.v=0;if(mod>1)s.impactos++}
  s.acelerando=acelerando&&!bateu;s.freio=!!freio||bateu;
  const curva=bateu?0:lim(Math.atan(omega*media/9.81),-.69,.69);
  s.inclinacao+=(curva-s.inclinacao)*(1-Math.exp(-h*(abs<3?19:9)));
  s.guidao=lim(Math.atan(1.44*omega/(media||1)),-.24,.24);
  termico(s,v0,s.v,!!freio&&!bateu);
  s.passos++;return bateu
 }
 function leituras(s){
  const cent=grau(s.t),u=C*(cent-3000),w=Math.round(s.entrada*100);
  // A questão usa o visor como dado exato. O calor é o resíduo entre as duas leituras.
  return {cent,u,w,q:w-u};
 }
 const num=(n,d=2)=>n.toFixed(d).replace('.',',');
 function laudo(s,posto){
  if(faixa(s.t))return null;
  const {cent,u,w,q}=leituras(s),f=x=>num(x/100),k=x=>f(x)+' kJ';
  const tela='Os discos partiram de 30,00 °C e chegaram a '+f(cent)+' °C. A capacidade térmica conjunta é de 2,00 kJ/K. ';
  const delta='2,00 × ('+f(cent)+' − 30,00)';
  const conceito='A variação de energia interna é C × ΔT. Uma diferença de temperaturas em °C tem o mesmo valor em K.';
  const ident='O trabalho de atrito recebido pelos discos é a soma da variação da energia interna com o calor cedido ao ar.';
  const i=posto%3;
  const [pergunta,res,outras,conta,dica]=[
   ['Quanto aumentou a energia interna dos discos?',u,[u/2,u*2], 'ΔU = '+delta,conceito],
   ['Os discos receberam '+k(w)+' de trabalho de atrito. Quanto calor cederam ao ar, em módulo?',q,[w+u,w],'Calor cedido = '+f(w)+' − '+delta,ident],
   ['Os discos cederam '+k(q)+' de calor ao ar. Quanto trabalho de atrito receberam?',w,[Math.abs(u-q),q],'Trabalho recebido = '+delta+' + '+f(q),ident]
  ][i];
  const opcoes=[k(res)];
  for(const x of outras.concat([res+100,res+200])){
   if(!opcoes.includes(k(x)))opcoes.push(k(x));
   if(opcoes.length===3)break
  }
  const pos=(cent+s.passos+posto)%3;
  opcoes.unshift(...opcoes.splice(3-pos));
  return {texto:tela+pergunta,opcoes,certa:k(res),conta:conta+' = '+k(res)+'.',dica}
 }
 return {h,massa,fracao,C,ambiente,criar,K,G,faixa,grau,ideal,passo,termico,leituras,num,laudo}
})();
if(typeof module!=='undefined'&&module.exports)module.exports=discos660;
