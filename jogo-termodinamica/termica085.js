'use strict';
// Linha 085. Convenções de energia e relógio independentes da taxa gráfica.
const termica085=(()=>{
 const turnos=[
  {nome:'Brisa do mar',fora:32,solar:1.5,inicial:25.8,cop:3,meta:190,ar:1,tema:9},
  {nome:'Onda de calor',fora:36,solar:2.3,inicial:26.1,cop:2.5,meta:325,ar:2,tema:9},
  {nome:'Última sessão',fora:29,solar:0,inicial:24,cop:3.5,meta:65,ar:0,tema:2}
 ];
 const h=1/60,C=100,U=.2,V=.9,origem=276,maxVel=16,frear=3.2,abertura=45;
 const lim=(x,a,b)=>Math.max(a,Math.min(b,x));
 const fmt=(n,k=1)=>n.toFixed(k).replace('.',',');
 const metro=s=>s.final?0:Math.max(0,s.z-s.pontos[s.i].z);
 const corrente=s=>1.5*s.ar;
 const temp=s=>Math.round(s.temp*100)/100;
 const energia=s=>s.unidades/40;
 const zona=s=>temp(s)<23?-1:temp(s)>26?1:0;
 function criar(j,pontos){
  const e=turnos[j];
  return {j,pontos,vel:0,z:origem,porta:0,distancia:0,pessoas:0,ar:e.ar,freio:false,
   temp:e.inicial,unidades:0,ganho:0,quadros:0,i:0,placas:[],parado:false,progresso:0,
   espera:0,emCurso:false,encaixe:false,alerta:false,manobra:false,final:false};
 }
 function valores(s){
  const e=turnos[s.j],k=U+V*s.porta,solar=e.solar,pessoas=.1*s.pessoas;
  const entrada=k*(e.fora-s.temp)+solar+pessoas,retirada=e.cop*corrente(s);
  return {k,solar,pessoas,entrada,retirada,liquido:entrada-retirada}
 }
 function clima(s){
  // Coeficientes constantes no intervalo. A troca varia com T, inclusive de sinal.
  const {k,retirada,liquido}=valores(s);
  const delta=-liquido*Math.expm1(-k*h/C)/k;
  s.temp+=delta;s.ganho+=delta*C+retirada*h;
  s.unidades+=s.ar;s.quadros++;
 }
 function avisoFreio(s){
  const d=metro(s),v=s.vel;
  // Mesmo em aproximação lenta, permita reação antes dos 10 m da guia.
  return !s.parado&&!s.final&&!s.encaixe&&!s.alerta&&v>3&&d>=10&&v-frear*h<=Math.sqrt(2*5.8*d)&&d<=Math.max(10+.45*v,v*v/(2*frear)+8)
 }
 function rota(s,acelerar,freio){
  const falta=metro(s),v=s.vel;
  // O piloto pode dosar o freio até a guia. Proteção de fim de curso sempre ativa.
  const limite=Math.sqrt(2*5.8*falta);
  // O pedal só vale se governar a desaceleração neste passo.
  if(falta<10)s.encaixe=true;
  const pedido=s.encaixe?Math.min(Math.max(2.6,v-3.7*h),v+.9*h):lim(v+h*(freio?-3.2:acelerar?2.85:-.6),0,maxVel);
  if(pedido>limite+1e-9&&v>6)s.alerta=true;
  if(!s.encaixe&&freio&&v>3&&falta<=v*v/(2*frear)+12&&pedido<=limite)s.manobra=true;
  s.vel=Math.min(pedido,limite);
  s.freio=freio||s.vel+.001<v;
  const andar=(v+s.vel)*.5*h;
  s.z-=Math.min(falta,andar);s.distancia=origem-s.z;
  if(metro(s)<10)s.encaixe=true;
  if(metro(s)<.001){
   s.z=s.pontos[s.i].z;s.distancia=origem-s.z;
   s.vel=0;s.parado=s.freio=true;s.espera=0;
  }
 }
 function ocupacao(i,decorrido){
  const fim=i===3;
  const primeiro=fim?(8.70-7.97)/1.604:(13.514-8.70)*3.056/5.544;
  const quantos=lim(1+Math.floor((decorrido-primeiro)/(fim?.553:.648)),0,fim?12:4);
  return i*4+(fim?-quantos:quantos)
 }
 function passo(s,acelerar=false,freio=false){
  if(s.final||(!s.emCurso&&!acelerar))return;
  s.emCurso=true;
  if(!s.parado){
   rota(s,acelerar,freio);clima(s);return
  }
  const tempo=s.i===3?480:300,f=++s.espera;
  s.porta=lim(Math.min(f,tempo+2*abertura-f)/abertura,0,1);
  s.progresso=lim((f-abertura)/tempo,0,1);
  s.pessoas=ocupacao(s.i,(f-abertura)*h);
  clima(s);
  if(f===tempo+2*abertura){
   s.placas.push({temp:temp(s),conforto:zona(s)===0,suave:s.manobra&&!s.alerta,energia:energia(s),pessoas:s.pessoas});
   s.i++;s.progresso=0;s.parado=s.alerta=s.manobra=s.encaixe=false;
   s.final=s.i===s.pontos.length
  }
 }
 function resultado(s){
  const e=turnos[s.j],conforto=s.placas.filter(p=>p.conforto).length,suaves=s.placas.filter(p=>p.suave).length;
  const orcamento=energia(s)<=e.meta;
  return {conforto,suaves,orcamento,ouro:conforto===4&&orcamento&&suaves>=3}
 }
 // Os valores em décimos ou centésimos transcritos no laudo são os dados do exercício.
 function laudo(s){
  const e=turnos[s.j],E=energia(s),cop=e.cop,k=fmt(cop),dados='O visor registrou '+fmt(E,3)+' kJ de energia elétrica no ar-condicionado. COP de refrigeração constante de '+k+'. ';
  const emitir=(texto,valor,alternativas,conta,dica,casas=4)=>{
   const rotulo=x=>fmt(x,casas)+' kJ',certa=rotulo(valor),opcoes=[certa];
   for(const r of alternativas.concat([valor+15,valor+30])){
    const str=rotulo(r);if(!opcoes.includes(str))opcoes.push(str);if(opcoes.length===3)break
   }
   const pos=(s.quadros+s.unidades+s.j)%3;
   opcoes.unshift(...opcoes.splice(3-pos));
   return {texto,opcoes,certa,conta:conta+' = '+certa+'.',dica}
  };
  if(s.j<2&&E>0){
   if(s.j===0)return emitir(dados+'Quanto calor foi retirado da cabine ao longo da viagem?',E*cop,[E/cop,E*(1+cop)],
    'Calor retirado = COP × energia elétrica = '+k+' × '+fmt(E,3),'O COP de refrigeração é o calor retirado dividido pela energia elétrica consumida no mesmo período.');
   return emitir(dados+'O ciclo não acumula energia. Quanto calor o condensador rejeitou para o exterior?',E*(1+cop),[E*cop,E*(cop-1)],
    'Calor rejeitado = (1 + COP) × energia elétrica = (1 + '+k+') × '+fmt(E,3),'O condensador entrega ao exterior a soma do calor retirado com a entrada elétrica.');
  }
  if(s.j<2)return emitir('O ar ficou desligado. Para comparar, simule 20 s com potência elétrica de 3 kW e COP '+k+'. Quanto calor seria retirado?',60*cop,[60,60*(cop+1)],'Calor retirado = COP × potência × intervalo = '+k+' × 3 × 20','Um quilowatt equivale a um quilojoule por segundo.',1);
  const d=Math.round((temp(s)-e.inicial)*100);
  return emitir('Use as leituras do visor de '+fmt(e.inicial,2)+' °C na partida e '+fmt(temp(s),2)+' °C no terminal. Com capacidade térmica efetiva de 100 kJ/K, qual a variação da energia sensível, final menos inicial?',d,[-d,d/100,10,-10],
   'ΔU = C × (T final − T inicial) = 100 × ('+fmt(temp(s),2)+' − '+fmt(e.inicial,2)+')','Uma elevação dá variação positiva. Uma queda dá variação negativa. Diferenças em °C e K têm o mesmo valor numérico.',2)
 }
 return {h,ocupacao,origem,turnos,criar,passo,metro,energia,corrente,fmt,temp,zona,resultado,valores,avisoFreio,laudo}
})();
