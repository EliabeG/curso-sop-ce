'use strict';
// O enunciado fornece os dois fluxos. A exploração não seleciona alternativas nem registra tentativa.
const tanque31=(()=>{
 let atual=null;
 const corpo=`<section class="tanque31" aria-label="Inspeção do agitador">
 <div id="t31Pano" tabindex="0" aria-label="Tanque com agitador. Arraste ou use as setas para girar.">
 <div class="etiqueta31">VISTORIA 3D</div>
 <div class="t31Zoom"><button id="t31Max" type="button" aria-label="Expandir tanque" title="Expandir tanque">⛶</button><button id="t31Pausa" type="button" aria-label="Pausar animação" title="Pausar animação">Ⅱ</button></div>
 <button type="button" class="pino31" id="t31Eixo"><i></i><span>Motor</span></button>
 <button type="button" class="pino31" id="t31Parede"><i></i><span>Parede</span></button>
 <div id="t31Erro" hidden>Sem visualização 3D. Os valores do enunciado continuam disponíveis.</div>
 <div class="t31Rodape"><button type="button" id="t31Abrir">Ver interior</button><button type="button" id="t31Centro" aria-label="Centralizar tanque" title="Centralizar tanque">◎</button><button type="button" id="t31Menos" aria-label="Afastar">−</button><button type="button" id="t31Mais" aria-label="Aproximar">+</button></div>
 </div>
 <div class="barraT31"><strong id="t31Contador"></strong><div id="t31Aviso" role="status"></div></div></section>`;
 function instalar(revisao,gas=null){
  const area=$('t31Pano'),box=area.parentElement;
  const suave=matchMedia('(prefers-reduced-motion: reduce)').matches;
  const d=atual={area,az:.24,alt:.17,zoom:1,t:0,modo:revisao?'balanco':'fechado',pausa:false,suave,anterior:0,mudou:true};
  const motor=$('t31Eixo'),lateral=$('t31Parede'),abrir=$('t31Abrir'),estado=$('t31Aviso'),contar=$('t31Contador');
  if(gas){d.gas=gas;d.az=.18;d.alt=.155}
  let pegou=null,a=revisao,b=revisao,corte=revisao;
  function atualizar(){
   d.ligado=!revisao||a;
   d.modo=!corte?'fechado':a&&b?'balanco':a?'eixo':b?'calor':'corte';
   d.mudou=true;
   abrir.textContent=corte?'Ver exterior':'Ver interior';
   abrir.setAttribute('aria-pressed',String(corte));
   motor.setAttribute('aria-pressed',String(a));lateral.setAttribute('aria-pressed',String(b));
   motor.lastChild.textContent=a?'600 kJ':'Motor';lateral.lastChild.textContent=b?'150 kJ':'Parede';
   if(revisao){
    const u=600*Number(a)-150*Number(b);
    contar.textContent='ΔU = '+(u>0?'+':'')+String(u).replace('-','−')+' kJ';
    estado.textContent=(a&&b?'Caso da questão. ':'Hipótese de treino. ')+(a?'Entram 600 kJ pelo eixo. ':'Sem trabalho. ')+(b?'Saem 150 kJ por calor.':'Sem calor.')
   }else{
    contar.textContent=(Number(a)+Number(b))+' / 2';
    estado.textContent=a&&b?'Entram 600 kJ pelo eixo e saem 150 kJ por calor.':a?'O eixo transfere 600 kJ ao sistema. Toque na parede.':b?'O tanque perde 150 kJ por calor. Toque no motor.':'Toque no motor e na parede para rastrear a energia.'
   }
  }
  const centralizar=()=>{d.az=gas?.18:.24;d.alt=gas?.155:.17;d.zoom=1;d.mudou=true};
  function escolher(eixo){
   if(eixo)a=!a;else b=!b;
   corte=true;centralizar();atualizar();
   if(!muted)bip(!revisao&&a&&b)
  }
  if(!gas)motor.onclick=()=>escolher(true);if(!gas)lateral.onclick=()=>escolher(false);
  if(!gas)abrir.onclick=()=>{corte=!corte;centralizar();atualizar()};
  const zoom=k=>{d.zoom=clamp(d.zoom*k,.8,1.65);d.mudou=true};
  $('t31Menos').onclick=()=>zoom(1/1.18);$('t31Mais').onclick=()=>zoom(1.18);
  $('t31Centro').onclick=centralizar;
  const pausar=$('t31Pausa');
  pausar.hidden=suave;
  pausar.onclick=()=>{
   d.pausa=!d.pausa;pausar.textContent=d.pausa?'▶':'Ⅱ';
   pausar.title=d.pausa?'Animar':'Pausar animação';pausar.setAttribute('aria-label',pausar.title);d.mudou=true
  };
  const max=$('t31Max');
  max.onclick=()=>{
   const sim=box.classList.toggle('inteiro31');
   max.title=(sim?'Reduzir ':'Expandir ')+(gas?'cilindro':'tanque');max.setAttribute('aria-label',max.title);
   max.textContent=sim?'×':'⛶';d.mudou=true;
   for(const el of [content.querySelector('header'),...content.querySelectorAll('.miolo31>section:not(.ler31),.ler31>*:not(.tanque31):not(:has(.tanque31)),.sDoc:has(.tanque31)>*:not(.tanque31),.sSol:has(.tanque31)>*:not(.tanque31)')])el.inert=sim;
   box.closest('.ler31').tabIndex=sim?-1:0;
   max.focus({preventScroll:true})
  };
  const girar=(x,y)=>{d.az=x;d.alt=clamp(y,.045,.72);d.mudou=true};
  area.onpointerdown=e=>{
   if(e.button||pegou||e.target.closest('button'))return;
   pegou={x:e.clientX,y:e.clientY,a:d.az,h:d.alt,id:e.pointerId};area.setPointerCapture(e.pointerId)
  };
  area.onpointermove=e=>{if(pegou?.id===e.pointerId)girar(pegou.a+(pegou.x-e.clientX)*.011,pegou.h+(e.clientY-pegou.y)*.007)};
  area.onlostpointercapture=()=>pegou=null;
  area.onkeydown=e=>{
   if(e.ctrlKey||e.metaKey||e.altKey)return;
   if(e.key==='Escape'&&box.classList.contains('inteiro31')){e.preventDefault();e.stopPropagation();max.click();return}
   if(/^Arrow/.test(e.key)){
    e.preventDefault();girar(d.az+(e.key==='ArrowLeft'?-.14:e.key==='ArrowRight'?.14:0),d.alt+(e.key==='ArrowDown'?-.09:e.key==='ArrowUp'?.09:0))
   }else if(e.key==='+'||e.key==='-'){e.preventDefault();zoom(e.key==='+'?1.18:1/1.18)}
  };
  if(!gas)atualizar();
  return d
 }
 function abrir(doc){
  const fig=doc.querySelector('figure');
  if(!fig)return;
  const extra=document.createElement('details');extra.innerHTML='<summary>Ver figura do enunciado</summary>';
  fig.before(extra);extra.append(fig);extra.insertAdjacentHTML('beforebegin',corpo);instalar(false)
 }
 function rever(ler,ret){
  const p=ret.querySelector('p:not(:first-child)');
  if(!p)return;
  p.insertAdjacentHTML('afterend',corpo);
  const dica=document.createElement('small');dica.className='experiencia31';
  dica.textContent='Experimente desligar cada troca de energia pelos marcadores. Valem as demais hipóteses do enunciado.';
  $('t31Pano').parentNode.after(dica);instalar(true)
 }
 function pino(el,pos,lado,w,h){
  const x=clamp(pos[0],5,w-5),y=clamp(pos[1],5,h-5);
  const largura=el.offsetWidth,altura=el.offsetHeight;
  const u=clamp(x+(lado?-largura-64:Math.max(54,h*.18)),7,w-largura-7),v=clamp(y-altura/2,51,h-altura-48);
  const dx=x-(u+(lado?largura:0)),dy=y-(v+altura*.5);
  el.style.left=u+'px';el.style.top=v+'px';
  const fio=el.firstChild;fio.style.width=Math.hypot(dx,dy)+'px';fio.style.transform='rotate('+Math.atan2(dy,dx)+'rad)'
 }
 function quadro(now,exibir){
  const d=atual;
  if(!d)return false;
  if(!panel.open||!d.area.isConnected){atual=null;return false}
  if(d.erro||document.hidden||$('lente31'))return true;
  const w=d.area.clientWidth,h=d.area.clientHeight;
  if(w<3||h<3)return true;
  const dt=now-d.anterior,animar=!d.pausa&&!d.suave;
  if(d.w===w&&d.h===h&&!d.mudou&&(!animar||dt>=0&&dt<32))return true;
  if(animar&&d.anterior)d.t+=clamp(dt*.001,0,.07);
  d.anterior=now;d.w=w;d.h=h;d.mudou=false;
  try{
   const [a,b]=exibir(d);
   if(d.gas)return true;
   pino($('t31Eixo'),a,true,w,h);pino($('t31Parede'),b,false,w,h)
  }catch(e){
   d.erro=true;$('t31Erro').hidden=false;console.error('Tanque indisponível',e.message)
  }
  return true
 }
 function soltar(){
  if(!atual)return;
  atual.area.querySelector('canvas')?.remove();atual=null
 }
 function cilindro(destino,revisao,gas){
  const el=document.createElement('template');
  el.innerHTML=corpo.replaceAll(' tanque',' cilindro').replace('Tanque com agitador','Cilindro de gás').replace('do agitador','do gás');
  for(const e of el.content.querySelectorAll('.pino31,#t31Abrir,.barraT31'))e.remove();
  destino.insertAdjacentElement('afterend',el.content.firstElementChild);
  return instalar(revisao,gas)
 }
 return {abrir,rever,quadro,soltar,cilindro}
})();
