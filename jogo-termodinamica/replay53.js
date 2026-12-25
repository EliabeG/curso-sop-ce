'use strict';
// Reamostra a pose durante os saltos válidos. Não chama a física nem altera o placar.
const replay53=(()=>{
 const campos=['x','z','s','l','lat','dir','h','tilt','v','pouso'];
 function criar(estilo){return {estilo,saltos:[],amostras:[]}}
 function registrar(r,d,novo){
  if(d.livre)return;
  if(novo&&d.truque)r.saltos.push({indice:d.alvo-1,t:d.t-d.ar*volta53.voo,k:d.truque});
  const a=r.amostras.at(-1);
  if(!novo&&a&&d.t-a.t<1/125&&!d.concluiu)return;
  const foto={t:d.t,freio:d.freio};
  for(const k of campos)foto[k]=d[k];
  r.amostras.push(foto)
 }
 function criarLeitor(r){
  const reduz=movimentoSuave.matches;
  return {r,i:r.saltos.length-1,cursor:reduz?.5:.03,rodando:!reduz,angulo:0,alto:0,distancia:1}
 }
 function foto(f){
  const a=f.replay,r=a.r,s=r.saltos[a.i],lista=r.amostras;
  const t=s.t-.38+1.6*a.cursor;
  let esq=0,dir=lista.length-1;
  while(dir-esq>1){
   const meio=(dir+esq)>>1;
   if(lista[meio].t<t)esq=meio;else dir=meio
  }
  const x=lista[esq],y=lista[dir],u=clamp((t-x.t)/Math.max(.00001,y.t-x.t),0,1);
  const ar=(t-s.t)/volta53.voo,d={...f.d,t,ar:ar>=0&&ar<1?ar:-1,freio:x.freio,truque:s.k,alvo:s.indice+Number(ar>=0)};
  for(const k of campos)d[k]=mix(x[k],y[k],u);
  return d
 }
 function mostrar(f,dt){
  const a=f.replay;
  if(a.rodando)a.cursor=(a.cursor+dt/5.8)%1;
  const s=a.r.saltos[a.i];
  $('sk53Nome').textContent=volta53.manobras[s.k]+'　 /　 Rampa '+(s.indice+1);
  $('sk53Tempo').value=String(Math.round(a.cursor*1000));
  $('sk53Play').textContent=a.rodando?'Pausar':'Reproduzir';
  $('sk53Play').ariaPressed=String(a.rodando);
  const d=foto(f);
  cena53.render({...f,t:d.t,d,orbita:0},dt)
 }
 function apontar(a){
  const campo=$('sk53Arrastar'),barra=$('sk53Tempo');
  let inicio=null;
  campo.onpointerdown=e=>{
   e.preventDefault();campo.setPointerCapture(e.pointerId);
   inicio={x:e.clientX,y:e.clientY,ang:a.angulo,h:a.alto,id:e.pointerId}
  };
  campo.onpointermove=e=>{
   if(!inicio||inicio.id!==e.pointerId)return;
   a.angulo=inicio.ang+(e.clientX-inicio.x)*5.6/innerWidth;
   a.alto=clamp(inicio.h+(e.clientY-inicio.y)*3.1/innerHeight,-.83,2.45)
  };
  campo.onpointerup=campo.onpointercancel=campo.onlostpointercapture=()=>{inicio=null};
  campo.onwheel=e=>{e.preventDefault();a.distancia=clamp(a.distancia+e.deltaY*.0007,.8,1.5)};
  barra.oninput=()=>{a.rodando=false;a.cursor=Number(barra.value)/1000};
  $('sk53Play').onclick=()=>{a.rodando=!a.rodando};
  $('sk53Frente').onclick=()=>{a.angulo=0;a.alto=0;a.distancia=1};
  for(const [id,sentido] of [['sk53Menos',-1],['sk53Mais',1]]){
   const el=$(id);el.hidden=a.r.saltos.length<2;el.ariaLabel=sentido<0?'Manobra anterior':'Próxima manobra';
   el.onclick=()=>{a.i=(a.i+sentido+a.r.saltos.length)%a.r.saltos.length;a.cursor=a.rodando?0:.5}
  }
 }
 return {criar,registrar,criarLeitor,mostrar,apontar}
})();
