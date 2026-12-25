'use strict';
// Ponto de Neve. Cartuchos didáticos em pressão constante, independentes do alimento.
// m e mv em kg, hf e hfg em kJ/kg, dose em kJ por giro completo.
const mistura39=(()=>{
 const sabores=[
  {nome:'Manga e baunilha',id:'Q04',m:1,mv:.2,hf:60,hfg:200,dose:20,cor:'#ffb62d'},
  {nome:'Morango e nata',id:'Q26',m:2,mv:.4,hf:100,hfg:160,dose:24,cor:'#fa6599'},
  {nome:'Chocolate branco e cacau',id:'AV41',m:1.5,mv:.15,hf:60,hfg:200,dose:30,cor:'#c89066'}
 ];
 const F=(v,n=3)=>Number(v.toFixed(n)).toLocaleString('pt-BR',{maximumFractionDigits:n});
 const x=(c,n)=>(c.mv+c.dose*n/c.hfg)/c.m;
 const volume=y=>5*y/(1+4*y);
 const meta=(c,n)=>{
  const y=x(c,n);
  return c===sabores[0]?'x = '+F(y):c===sabores[1]?F(y*c.m)+' kg de vapor':'h = '+F(c.hf+y*c.hfg)+' kJ/kg'
 };
 function criar(i,vitorias=0){
  const c=sabores[i],alvo=3+(i+vitorias)%3;
  return {i,c,alvo,meta:meta(c,alvo),n:0,giro:0,pedido:0,repetir:0,erros:0,dica:false,cereja:false,lancamentos:0}
 }
 function iniciar(d){
  if(d.giro||d.n>=5)return false;
  d.giro=.000001;d.repetir=0;return true
 }
 function passo(d,dt,segura){
  if(!(dt>0))return false;
  if(!d.giro){
   if(segura&&d.n<5){
    d.repetir+=dt;if(d.repetir>=.22)iniciar(d)
   }else d.repetir=0;
   return false
  }
  d.giro=Math.min(1,d.giro+dt/.92);
  if(d.giro<1)return false;
  d.giro=0;d.n++;d.repetir=0;return true
 }
 function trocar(d){
  if(!d.n||d.giro)return false;
  d.pedido++;d.n=d.repetir=0;return true
 }
 const estrelas=d=>1+Number(!d.pedido&&!d.dica&&!d.erros)+Number(d.cereja);
 function pista(d){
  const {c,i}=d;
  return ['Cada volta acrescenta '+F(c.dose/c.hfg)+' kg à massa de vapor. Multiplique o título pedido pela massa total para achar a massa de vapor desejada.',
    'Divida '+F(c.dose)+' kJ por '+F(c.hfg)+' kJ/kg. Esta é a massa que evapora por volta. Some à massa de vapor inicial.',
    'Comece em h₁ = h_f + (mᵥ/m) h_fg = '+F(c.hf+c.mv*c.hfg/c.m)+' kJ/kg. Cada volta soma '+F(c.dose/c.m)+' kJ/kg a h₁.'][i]
 }
 function calculo(d){
  const {n,c,i}=d,y=x(c,n);
  let r='Q = '+n+' × '+F(c.dose)+' = '+F(n*c.dose)+' kJ. '+
   'mᵥ₂ = '+F(c.mv)+' + '+F(n*c.dose)+' / '+F(c.hfg)+' = '+F(c.m*y)+' kg. '+
   'x₂ = '+F(c.m*y)+' / '+F(c.m)+' = '+F(y)+'.';
  if(i===2)r+=' h₂ = '+F(c.hf)+' + '+F(y)+' × '+F(c.hfg)+' = '+F(c.hf+y*c.hfg)+' kJ/kg.';
  return r
 }
 function pergunta(d,reserva=false){
  const {c,n,i}=d,y=x(c,n),pct=a=>F(a*100,1)+'%',h=a=>F(a)+' kJ/kg',m=a=>F(a)+' kg';
  let p,op,guia,sol;
  if(i===0){
   p='No visor, um kg de vapor ocupa cinco vezes o volume de um kg de líquido. Que porcentagem do volume total é vapor? Arredonde a uma casa decimal.';
   op=[[pct(volume(y)),''],[pct(y),'Esta é a parcela da massa. Cada kg de vapor ocupa mais espaço.'],
    [pct(2*y/(1+y)),'Essa conta usaria o dobro do volume específico. O vapor ocupa cinco vezes o volume por kg.'],[pct(1-volume(y)),'Esta é a parcela do volume ocupada pelo líquido.']];
   guia='Para comparar os volumes, atribua 5 unidades por kg de vapor e 1 por kg de líquido. Divida o volume de vapor pela soma.';
   sol='Parcela do volume = 5x₂ / (1 + 4x₂) = '+op[0][0]+'. O título de '+pct(y)+' mede massa.'
  }else if(i===1){
   p='A entalpia específica do líquido saturado vale '+h(c.hf)+'. Quanto vale a entalpia específica da mistura ao final?';
   op=[[h(c.hf+y*c.hfg),''],[h(y*c.hfg),'Faltou a parcela do líquido saturado.'],
    [h(c.hf+c.hfg),'Isso exigiria vapor saturado puro.'],[h(c.hf+n*c.dose/c.m),'A carga já continha vapor no início.']];
   guia='Interpole por massa entre líquido e vapor saturados. h = h_f + x h_fg.';
   sol='h₂ = '+F(c.hf)+' + '+F(y)+' × '+F(c.hfg)+' = '+op[0][0]+'.'
  }else if(reserva){
   p='Depois de servir, qual é a massa de líquido no cilindro?';
   op=[[m(c.m*(1-y)),''],[m(c.m),'Essa é a massa total.'],[m(c.mv),'Esta era a massa inicial de vapor.'],[m(c.m-c.mv),'Esse era o líquido antes do aquecimento.']];
   guia='A massa permanece no cilindro. Subtraia da massa total a massa final de vapor.';
   sol='mℓ = '+F(c.m)+' − '+F(y*c.m)+' = '+op[0][0]+'.'
  }else{
   p='A entrada de calor cessou. O fluido puro estabilizou em equilíbrio líquido–vapor. O que ocorre na interface?';
   op=[['Trocas nos dois sentidos, com taxas médias iguais.',''],['As moléculas param de atravessar a interface.','O equilíbrio é dinâmico no nível molecular.'],
    ['As massas das fases se igualam obrigatoriamente.','A proporção das fases depende do estado global.'],['Há vaporização líquida contínua.','A massa de cada fase permanece constante em média.']];
   guia='Compare as taxas de evaporação e condensação no estado estabilizado.';
   sol='As taxas médias se igualam. Para a substância pura, o potencial químico é o mesmo nas fases em equilíbrio. As massas podem ser diferentes.'
  }
  const correta=op[0];
  for(let j=op.length-1;j>0;j--){const k=Math.floor(Math.random()*(j+1));[op[j],op[k]]=[op[k],op[j]]}
  return {p,op,guia,sol,certa:op.indexOf(correta),feitas:[]}
 }
 function cereja(){return {ativo:true,livre:true,dx:-.34,dy:.32,ang:0,tempo:0,voo:0,pulada:false,solta:false}}
 function soltar(ch){
  if(!ch.livre)return false;
  ch.livre=false;ch.solta=true;ch.voo=0;return true
 }
 function avancar(ch,dt,lento){
  if(ch.livre){
   ch.tempo+=dt;
   ch.dx=-.34*Math.cos((lento?1.1:2.63)*ch.tempo);
   ch.ang=-ch.dx*.59;return ''
  }
  if(!ch.solta)return '';
  ch.voo+=dt;
  ch.dy=.32-4.905*ch.voo**2;
  if(ch.dy<=0&&Math.abs(ch.dx)<=.108){
   ch.solta=false;ch.dy=0;ch.dx*=.37;return 'acerto'
  }
  if(ch.dy<0){ch.ang+=dt*7;ch.dx+=Math.sign(ch.dx)*dt*.72}
  if(ch.dy< -1.7){ch.solta=false;return 'erro'}
  return ''
 }
 return {cereja,soltar,avancar,F,x,volume,meta,sabores,criar,iniciar,passo,trocar,estrelas,pista,calculo,pergunta}
})();
