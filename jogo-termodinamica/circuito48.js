'use strict';
// Arraia 48 · prova arcade. s mede o avanço na linha central da raia.
// A posição lateral é positiva à direita do piloto, inclusive na curva.
const circuito48=(()=>{
 const raio=20,curva=281,volta=curva+Math.PI*raio,fim=volta+261;
 const marcas=[104,224,421,531],largura=6.4,centro=4.7,comprimento=6.8,altura=1.68,hz=1/120;
 const {cos,sin,PI,min,max,exp,atan2}=Math;
 function ponto(s,d=0){
  if(s<=curva)return {x:138-d,z:s-126,a:PI};
  if(s>=volta)return {x:98+d,z:155-(s-volta),a:2*PI};
  const u=(s-curva)/raio;
  return {x:118+(raio-d)*cos(u),z:155+(raio-d)*sin(u),a:PI+u}
 }
 function criar(postos){
  return {postos,s:0,d:0,v:0,dx:0,leme:0,tempo:0,virou:0,escolhas:[],saltos:0,bonus:0,certas:0,
   rivais:[0,0],vel:[0,0],lugar:3,boost:0,pico:0,gesto:0,voo:null,trava:null,
   anim:0,altura:0,angulo:0,fim:false,evento:'',anuncio:0,ultimo:-1,espuma:0,tecla:-2}
 }
 function aviso(p,txt,dur=1.55){p.evento=txt;p.anuncio=p.tempo+dur}
 function manobra(p){
  if(p.fim)return;
  if(p.trava!==null&&p.trava>=0)p.reservou=true;
  p.tecla=p.tempo
 }
 const local=p=>p.d<0?0:1;
 const lado=p=>Math.abs(Math.abs(p.d)-centro)<=largura/2?local(p):-1;
 function largar(p,j,escolha){
  p.escolhas.push(escolha);p.ultimo=j;p.trava=null;
  if(escolha<0){aviso(p,'Entre as rampas · sem impulso');return}
  const a=p.postos[j],melhor=a.melhor===escolha;
  p.certas+=+melhor;p.saltos++;
  // Propulsão de jogo, sem equiparar kJ a velocidade.
  p.pico=2.4+4*a.lados[escolha].w/a.rev+(melhor?2.6:0);
  p.boost=melhor?3.25:1.35;
  const vy=p.v*altura/comprimento;
  p.voo={t:0,vy,dur:(vy+Math.sqrt(vy*vy+2*9.81*altura))/9.81,fez:false,
   melhor,comecou:0};
  if(p.reservou){p.tecla=p.tempo;p.reservou=false}
  p.truque=0;p.anim=0;p.altura=altura;p.angulo=Math.atan(altura/comprimento)
 }
 function salto(p,dt){
  const a=p.voo;a.t+=dt;
  p.altura=max(0,altura+a.vy*a.t-4.905*a.t*a.t);
  p.angulo=Math.atan2(a.vy-9.81*a.t,p.v);
  if(!a.fez&&a.t<a.dur*.55&&p.tempo-p.tecla<.24){a.fez=true;a.comecou=a.t}
  if(a.fez){
   p.anim=min(1,(a.t-a.comecou)/(a.dur-a.comecou));
   p.truque=sin(PI*p.anim)**2
  }
  if(a.t<a.dur)return;
  if(a.fez){p.bonus++;p.boost+=1.6;p.pico+=1.25}
  p.espuma=.56;p.angulo=p.truque=p.anim=p.altura=0;
  aviso(p,(a.melhor?'✓ Mais trabalho':'Menos trabalho')+(a.fez?'  ·  Manobra!':''),1.85);p.voo=null
 }
 function passo(p,dt,leme){
  if(p.fim||dt<=0)return;
  p.tempo+=dt;p.boost=max(0,p.boost-dt);p.espuma=max(0,p.espuma-dt);
  const estavel=!!p.voo||p.trava!=null;
  p.leme+=((estavel?0:leme)-p.leme)*(1-exp(-dt*9.4));
  p.dx+=((estavel?0:leme*8.1)-p.dx)*(1-exp(-dt*(leme?7.5:13)));
  if(!estavel)p.d=max(-6.55,min(6.55,p.d+p.dx*dt));
  if(p.d*p.dx>0&&Math.abs(p.d)>=6.55)p.dx=0;
  const bend=p.s>curva&&p.s<volta;
  const alvo=(bend?13.7:15.65)+p.pico*min(1,p.boost*1.33)-p.leme*p.leme*.85;
  p.v+=(alvo-p.v)*(1-exp(-dt*(p.v<10?1.38:2.45)));
  const antes=p.s;
  p.s+=dt*p.v*(bend?raio/(raio-p.d):1);
  if(p.voo)salto(p,dt);
  const j=p.escolhas.length;
  if(j<4){
   const falta=marcas[j]-p.s;
   if(falta<=comprimento&&p.trava==null)p.trava=lado(p);
   if(p.trava>=0&&p.trava!=null){
    p.altura=altura*(1-max(0,falta)/comprimento);
    p.angulo=Math.atan(altura/comprimento)*min(1,(comprimento-falta)/1.1)
   }
   if(falta<=0)largar(p,j,p.trava)
  }
  for(let k=0;k<2;k++){
   const s=p.rivais[k],meia=s>curva&&s<volta;
   const v=(meia?13.6:k?18.7:17.35)+1.3*sin(p.tempo*.99+k*3.3);
   p.vel[k]+=(v-p.vel[k])*(1-exp(-1.36*dt));
   p.rivais[k]+=dt*p.vel[k]
  }
  // Na chegada, comparar na mesma fração do último passo.
  if(p.s>=fim){
   const resto=dt*(p.s-fim)/(p.s-antes);
   p.tempo-=resto;p.s=fim;p.fim=true;
   for(let k=0;k<2;k++)p.rivais[k]-=p.vel[k]*resto
  }
  p.lugar=1+p.rivais.filter(s=>s>p.s).length
 }
 function pos(p){
  const a=ponto(p.s,p.d);
  return {...a,direcao:-a.a-atan2(p.dx,max(6,p.v)),rolar:-.37*p.leme-(p.s>curva&&p.s<volta?.34:0)}
 }
 return {ponto,hz,curva,volta,marcas,centro,largura,comprimento,altura,fim,criar,passo,pos,manobra,lado}
})();
if(typeof module!=='undefined'&&module.exports)module.exports=circuito48;
