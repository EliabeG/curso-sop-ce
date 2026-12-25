'use strict';
const doca32=(()=>{
 const chave='orla-cais-E1-1',selos=new Set();
 let atual=null;
 try{
  const ids=JSON.parse(localStorage.getItem(chave));
  if(Array.isArray(ids))for(const q of plantao.todos)if(q.vale&&ids.includes(q.id))selos.add(q.id)
 }catch{}
 const placar=()=>selos.size>=3?'Cobre naval liberada':'Cobre naval · '+selos.size+'/3';
 function oferecer(q){
  const b=document.createElement('button');b.type='button';b.id='embarcar32';
  b.innerHTML='<svg width="30" height="30" viewBox="0 0 32 32" stroke="currentColor" stroke-width="2" fill="none" aria-hidden="true"><path d="M4 29V5h24v24M2 29h6M24 29h6M4 11l6-6m12 0 6 6M13 5v4h6V5m-3 4v5m-7 3 7-3 7 3v8H9zM13 17v8m6-8v8"/></svg><span>Responder no guindaste<small>'+placar()+' · '+(selos.has(q.id)?'Selo obtido':selos.size<3?'Acerte 3 questões diferentes':'Treino opcional')+'</small></span><span>›</span>';
  b.onclick=()=>entrar(q,b);$('sSend').parentElement.after(b)
 }
 function sair(foco=true){
  if(!atual)return;
  const {box,origem}=atual;atual.observar?.disconnect();atual.obsLinha?.disconnect();atual=null;
  panel.classList.remove('cais32');panel.setAttribute('aria-labelledby','heading');
  content.inert=false;box.remove();portico32.sair();
  if(foco&&origem.isConnected)origem.focus({preventScroll:true})
 }
 function som(grave){
  if(!ac||muted)return;
  const t=ac.currentTime,osc=ac.createOscillator(),g=ac.createGain();
  osc.type='triangle';osc.frequency.setValueAtTime(grave?235:210,t);
  osc.frequency.exponentialRampToValueAtTime(grave?48:660,t+.15);
  g.gain.setValueAtTime(.001,t);g.gain.exponentialRampToValueAtTime(.17,t+.015);g.gain.exponentialRampToValueAtTime(.001,t+.24);
  osc.connect(g);g.connect(ac.destination);osc.start(t);osc.stop(t+.26)
 }
 function entrar(q,origem){
  if(atual||!q.vale||!panel.open||!origem.isConnected)return;
  const radios=Array.from(content.querySelectorAll('input[name=sResp]'));
  const letras=radios.map(r=>r.value),selecionada=radios.find(r=>r.checked)?.value||letras[Math.floor(letras.length/2)];
  const box=document.createElement('section');box.id='c32Cais';
  box.innerHTML=`<div class="c32Topo"><div><small>JANDAÍRA　/　${q.id}</small><h2 id="c32Titulo" tabindex="-1">Operação no cais</h2></div>
   <button type="button" id="c32Voltar">‹ Questão</button></div>
   <div id="c32Texto" tabindex="0" aria-live="polite"></div>
   <div class="c32Painel"><div id="c32Info" role="status"></div>
    <div class="c32Botoes">
     <div id="c32Letras"></div>
     <button id="c32Trocar" type="button">Trocar carga</button>
     <div id="c32Direcao"><button id="c32Esq" aria-label="Mover para a esquerda" type="button">←</button><button id="c32Dir" aria-label="Mover para a direita" type="button">→</button></div>
     <button id="c32Agir" type="button"></button>
     <button id="c32Enviar" type="button" hidden></button>
    </div>
   </div>`;
  content.inert=true;panel.classList.add('cais32');panel.append(box);panel.setAttribute('aria-labelledby','c32Titulo');
  const suave=matchMedia('(prefers-reduced-motion: reduce)').matches;
  const s=atual={box,origem,suave,m:ponte32.criar(letras,selecionada,suave),tempo:null};
  const agir=$('c32Agir'),enviar=$('c32Enviar'),trocar=$('c32Trocar'),titulo=$('c32Titulo'),info=$('c32Info');
  const botoes=letras.map((l,i)=>{
   const b=document.createElement('button');b.type='button';b.textContent=l;
   b.setAttribute('aria-label','Mirar na alternativa '+l);b.onclick=()=>{s.m.mirar(i);mostrar()};
   $('c32Letras').append(b);return b
  });
  const foco=()=>titulo.focus({preventScroll:true});
  function mostrar(){
   const m=s.m,{d}=m,f=d.fase,l=letras[d.i],escolhe=f==='escolha',anda=f==='levar',fim=f==='pronto',livre=m.pode();
   const dist=d.alvo-d.destino;
   const guia=anda&&dist!==0;
   const memo=[f,l,livre,dist].join('/');
   if(s.memo===memo)return;
   s.memo=memo;
   if(s.fase!==f){
    if(f==='içar'||fim)som(true);
    if(f==='levar')som(false);
    s.fase=f;
    if(box.contains(document.activeElement)&&![titulo,$('c32Voltar'),$('c32Texto')].includes(document.activeElement))foco()
   }
   if(s.letra!==l){
    s.letra=l;
    const escolha=radios[d.i].parentElement.querySelector('span').cloneNode(true);
    for(const e of escolha.querySelectorAll('[id]'))e.removeAttribute('id');
    const letra=document.createElement('strong');letra.textContent=l;
    $('c32Texto').replaceChildren(letra,escolha);$('c32Texto').scrollTop=0
   }
   for(let i=0;i<botoes.length;i++)botoes[i].setAttribute('aria-pressed',String(d.i===i));
   $('c32Letras').hidden=!escolhe;trocar.hidden=escolhe;$('c32Direcao').hidden=!anda;
   enviar.hidden=!fim;agir.hidden=fim;
   agir.disabled=!(livre||guia);
   agir.textContent=escolhe?'Içar '+l:guia?'Alinhar '+(dist<0?'←':'→'):anda?'Baixar '+l:f==='baixar'?'Baixando…':'Içando…';
   enviar.textContent='Enviar alternativa '+l;
   info.textContent=escolhe?(livre?'1 / 3　Escolha uma carga. Use ← → e E ou os botões.':'Aguarde o gancho parar sobre '+l+'.'):
    f==='enganchar'||f==='içar'?'Acoplando a carga '+l+' ao guindaste…':
    guia?'2 / 3　Ajuste o destino em '+Math.abs(dist).toLocaleString('pt-BR')+' m à '+(dist<0?'esquerda.':'direita.'): 
    anda?(livre?'Alvo alinhado. Pressione E ou toque em Baixar.':'Estabilizando a carga…'):
    fim?'3 / 3　Confira a alternativa antes de enviar.':'Depositando a carga '+l+'…'
  }
  s.mostrar=mostrar;
  function acao(){
   if(s.m.d.fase==='levar'&&s.m.d.destino!==s.m.d.alvo)s.m.alinhar();
   else s.m.acionar();
   mostrar()
  }
  agir.onclick=acao;
  trocar.onclick=()=>{s.m=ponte32.criar(letras,s.letra,suave);mostrar()};
  $('c32Voltar').onclick=()=>sair();
  $('c32Esq').onclick=()=>{s.m.mover(-1);mostrar()};
  $('c32Dir').onclick=()=>{s.m.mover(1);mostrar()};
  enviar.onclick=()=>{
   if(atual!==s||s.m.d.fase!=='pronto'||!origem.isConnected||!panel.open)return;
   const r=radios[s.m.d.i],send=$('sSend');if(!r?.isConnected||!send)return;
   sair(false);r.checked=true;send.click();
   const acerto=content.querySelector('.sReply.sYes');
   if(!acerto)return;
   const antes=selos.size;selos.add(q.id);
   let salvo=true;try{localStorage.setItem(chave,JSON.stringify([...selos]))}catch{salvo=false}
   const aviso=document.createElement('div');aviso.className='selo32';aviso.setAttribute('role','status');
   aviso.textContent=(antes===selos.size?'Selo já obtido':antes===2?'Nova pintura na garagem':'Entrega aprovada')+' · '+placar()+(salvo?'':' · Progresso só nesta sessão');
   acerto.after(aviso)
  };
  box.onkeydown=e=>{
   if(e.metaKey||e.ctrlKey||e.altKey)return;
   const k=e.key.toLowerCase();
   if(k==='escape'){e.preventDefault();e.stopPropagation();sair();return}
   if((k==='enter'||k===' ')&&e.repeat){e.preventDefault();return}
   if(k===' '&&e.target.closest('button'))return;
   const seta=['arrowleft','arrowright','a','d'].includes(k);
   if(!seta&&k!=='e'&&k!==' '&&!/^[1-5]$/.test(k))return;
   e.preventDefault();e.stopPropagation();
   if(e.repeat)return;
   if(seta)s.m.mover(['arrowleft','a'].includes(k)?-1:1);
   else if(k==='e'||k===' ')acao();
   else s.m.mirar(Number(k)-1);
   mostrar()
  };
  const texto=$('c32Texto');
  const indica=()=>{
   const abaixo=texto.scrollHeight>texto.clientHeight+texto.scrollTop+2;
   texto.classList.toggle('mais32',abaixo);
   texto.setAttribute('aria-label',abaixo?'Alternativa. Role para ler o restante.':'Alternativa')
  };
  s.observar=new ResizeObserver(indica);s.observar.observe(texto);
  texto.onscroll=indica;
  s.obsLinha=new MutationObserver(indica);s.obsLinha.observe(texto,{childList:true});
  mostrar();foco();quadro(performance.now())
 }
 function quadro(now){
  const s=atual;if(!s)return;
  if(!panel.open||!s.box.isConnected){sair(false);return}
  if(document.hidden){s.tempo=null;return}
  const dt=s.tempo===null?0:clamp((now-s.tempo)*.001,0,.09);s.tempo=now;
  s.m.passo(dt);s.mostrar();portico32.quadro(s.m,s.suave)
 }
 return {oferecer,sair,quadro,get ativa(){return !!atual},get premio(){return selos.size>=3}}
})();
