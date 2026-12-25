'use strict';
// O clima da exploração fica separado dos parâmetros térmicos do motor.
// A missão de resgate sempre ocorre sob chuva. A corrida usa tempo seco.
const tempoOrla=(()=>{
 const tela=$('glass'),ctx=tela.getContext('2d');
 let modo='auto',molhado=false,relogio=0,anterior=null,sons=null,ultimoTrovao=0,lavagem=0,tempoDoVidro=0;
 let gotas=[],largura=0,altura=0,ultimoAngulo=0;
 try{const valor=localStorage.getItem('orla-clima');if(['auto','sol','chuva'].includes(valor))modo=valor}catch{}
 const nome=()=>modo==='auto'?'Clima dinâmico':modo==='chuva'?'Chuva':'Tempo aberto';
 const chove=()=>modo==='chuva'||modo==='auto'&&molhado;
 function atualizarIcone(){
  const botao=$('weather');
  botao.title=nome()+' (P)';botao.setAttribute('aria-label',botao.title);
  botao.innerHTML=icon(modo==='auto'?'cloud':modo==='chuva'?'rain':'sun');
  botao.classList.toggle('on',chove());
 }
 function alternar(){
  if(resgate.ativo||race||festival.fase==='base'||festival.fase==='show')return;
  modo=modo==='auto'?'chuva':modo==='chuva'?'sol':'auto';
  molhado=false;relogio=0;atualizarIcone();aviso(nome());
  try{localStorage.setItem('orla-clima',modo)}catch{}
 }
 function prepararSom(){
  if(!ac||sons)return;
  const criar=(tipo,hz,q)=>{
   const src=ac.createBufferSource(),filter=ac.createBiquadFilter(),gain=ac.createGain();
   src.buffer=banda.onda;src.loop=true;filter.type=tipo;filter.frequency.value=hz;filter.Q.value=q;
   src.connect(filter);filter.connect(gain);gain.connect(banda.out);gain.gain.value=0;src.start();return gain.gain;
  };
  sons={chiar:criar('bandpass',2400,.51),pingo:criar('bandpass',780,.84),grave:criar('lowpass',135,1.3),borracha:criar('bandpass',450,.69)};
 }
 function somAmbiente(f,t,noCarro,wipe){
  if(!ac||!banda)return;
  prepararSom();
  const quando=ac.currentTime,nivel=muted||intro||showroom?0:f;
  sons.chiar.setTargetAtTime(nivel*(noCarro?.038:.092),quando,.13);
  sons.pingo.setTargetAtTime(nivel*(.051+Math.abs(player.v)*.0022),quando,.08);
  sons.borracha.setTargetAtTime(wipe?nivel*.045:0,quando,.04);
  if(nivel>.67&&t-ultimoTrovao>21){
   ultimoTrovao=t;
   const g=sons.grave;g.cancelScheduledValues(quando);g.setValueAtTime(.001,quando);
   g.linearRampToValueAtTime(.72,quando+.16);g.exponentialRampToValueAtTime(.14,quando+.8);
   g.linearRampToValueAtTime(.39,quando+1.1);g.exponentialRampToValueAtTime(.001,quando+3.8);
   nota(banda.out,quando,64,29,.031,2.4,'triangle',.13);
  }
 }
 function gota(esparsa){
  const x=Math.random()*largura,y=(esparsa?Math.random()*.565:Math.random()*.5+.075)*altura;
  return {x,y,r:(.55+Math.random()**3*3.2)*altura/830,f:.22+Math.random()*.54,l:.75+Math.random()*3.5};
 }
 function limpaVidro(a,base){
  const x=largura*base,y=altura*.625,len=Math.min(altura*.517,largura*.618);
  ctx.save();ctx.translate(x,y);ctx.rotate(a);
  ctx.beginPath();ctx.moveTo(-len*.065,1);ctx.lineTo(len*.47,-4);ctx.strokeStyle='#030711';ctx.lineWidth=5;ctx.stroke();
  ctx.beginPath();ctx.moveTo(len*.18,-5);ctx.lineTo(len*.43,-8);ctx.lineTo(len,-5);ctx.lineWidth=6;ctx.stroke();
  ctx.beginPath();ctx.moveTo(len*.21,-8);ctx.lineTo(len*.52,-10);ctx.lineTo(len*.97,-8);
  ctx.strokeStyle='#667489';ctx.lineWidth=1;ctx.stroke();ctx.restore();
 }
 function paraBrisa(dt,t,f,abrigado){
  const ativo=!abrigado&&f>.02&&mode===3&&!walking&&!intro&&!showroom&&photoTime<=0&&!resgate.conectando&&festival.fase!=='base'&&festival.fase!=='show';
  if(abrigado&&!tela.hidden){
   ctx.clearRect(0,0,largura,altura);tempoDoVidro=0;
  }
  tela.hidden=!ativo;
  if(!ativo)return false;
  const mobile=innerWidth/innerHeight<.95;
  if(largura!==innerWidth||altura!==innerHeight){
   largura=tela.width=innerWidth;altura=tela.height=innerHeight;
   gotas=Array.from({length:Math.ceil(largura*.45)},()=>gota(true));
  }
  tempoDoVidro+=dt;
  if(tempoDoVidro<1/(eco?25:45))return false;
  const d=tempoDoVidro;tempoDoVidro=0;lavagem+=d*(.66+f*.41);
  const fase=lavagem%1,flex=Math.min(1,fase/.72),varre=flex<1&&!matchMedia('(prefers-reduced-motion: reduce)').matches;
  const angulo=-.061-(varre?1.68*Math.sin(PI*flex)**1.68:0);
  const bases=mobile?[.17]:[.25,.56];
  const len=Math.min(altura*.517,largura*.618);
  ctx.clearRect(0,0,largura,altura);ctx.save();
  ctx.beginPath();ctx.moveTo(largura*(mobile?0:.053),altura*.105);ctx.lineTo(largura,altura*.105);
  ctx.lineTo(largura,altura*.582);ctx.lineTo(largura*(mobile?0:.231),altura*.582);ctx.closePath();ctx.clip();
  for(let i=0;i<gotas.length;i++){
   let g=gotas[i];
   g.l-=d;g.y+=d*(g.r*g.r*1.2+1-Math.abs(player.v)*.12);
   g.x+=Math.sin(g.y*.05+t*.77)*d*g.r;
   if(g.l<=0||g.y>altura*.59||g.y<0){g=gotas[i]=gota(false)}
   for(const base of bases){
    const x=g.x-largura*base,y=g.y-altura*.625,a=Math.atan2(y,x);
    if(varre&&a>Math.min(angulo,ultimoAngulo)-.023&&a<Math.max(angulo,ultimoAngulo)+.023&&Math.hypot(x,y)<len){
     g.f=0;g.l=Math.min(g.l,.35+Math.random());
    }
   }
   if(!g.f)continue;
   ctx.globalAlpha=f*g.f*.73;
   ctx.beginPath();ctx.ellipse(g.x,g.y,g.r,1.23*g.r,-.25,0,TAU);ctx.fillStyle='#19345280';ctx.fill();
   ctx.beginPath();ctx.arc(g.x,g.y,g.r,.48,2.56);
   ctx.strokeStyle='#d0efff';ctx.lineWidth=Math.max(.7,g.r*.39);ctx.stroke();
   if(g.r>1.2){ctx.fillStyle='#fbffff';ctx.fillRect(g.x+.11*g.r,g.y-.92*g.r,g.r*.53,g.r*.43)}
  }
  ctx.globalAlpha=f;for(const base of bases)limpaVidro(angulo,base);
  ultimoAngulo=angulo;ctx.restore();
  return varre&&Math.abs(Math.cos(flex*PI))>.72;
 }
 function atualizar(dt,t){
  const espetaculo=festival.fase==='show';
  if(!vooLivre.ativo&&!intro&&!showroom&&!race&&!festival.ativo&&!resgate.ativo&&modo==='auto'){
   relogio+=dt;
   if(relogio>=(molhado?50:100)){molhado=!molhado;relogio=0;atualizarIcone()}
  }
  const estado=vooLivre.ativo?'voo':resgate.ativo?'resgate':race?'prova':espetaculo?'show':'normal';
  const alvo=estado==='resgate'||estado==='normal'&&chove();
  climaOrla.definir(alvo,estado!==anterior);anterior=estado;
  climaOrla.atualizar(dt,t);
  const f=climaOrla.intensidade;
  const abrigado=f>.001&&abrigo58.coberto(camera.position);
  const w=paraBrisa(dt,t,f,abrigado);
  somAmbiente(abrigado?f*.28:f,t,mode===3,w);
 }
 $('weather').onclick=alternar;
 return {atualizar,atualizarIcone,alternar,get modo(){return modo},chove};
})();

