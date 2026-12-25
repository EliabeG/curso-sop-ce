'use strict';
// Descoberta de aventuras e ordens E1. A única fonte de progresso é o Plantão.
const radar49=(()=>{
 const g=k=>$('m49'+k),caixa=()=>$('r30Outros');
 const clique=(id,fn)=>g(id).onclick=fn;
 const ids=Object.keys(guia49),dois=n=>String(n).padStart(2,'0');
 const e=(tipo,txt,cls)=>{const el=document.createElement(tipo);el.textContent=txt;if(cls)el.className=cls;return el};
 const visto=q=>q.vale?q.nTent>0:q.lido;
 const filtros={av:q=>q.base==='AV',cr:q=>q.base==='CR',q:q=>q.base==='Q',erro:q=>q.erro,
   nova:q=>!visto(q),com:q=>q.vale&&q.c>0,critica:q=>q.critico,aberta:q=>q.aberto};
 const turno=()=>roteiro25.dados().atual();
 let f=null,pos=0,ultima='',ligacao='',lembrar=0;
 // Apenas as referências editoriais de missões disponíveis entram na busca.
 function atualizar(){
  const porId=new Map(plantao.fotoAtlas().itens.filter(q=>!q.reservada).map(q=>[q.id,q]));
  f.itens=plantao.ordem49().map(id=>porId.get(id)).filter(Boolean);
  f.porId=porId
 }
 function montar(){
  const faixa=g('Cartazes');
  for(const id of ids){
   const modo=guia49[id],orig=$(id),cartaz=faixa.contains(orig)?orig:e('button','');
   if(orig!==cartaz){cartaz.id='m49'+id;cartaz.onclick=()=>orig.click();faixa.appendChild(cartaz)}
   const img=e('img','');img.alt='';img.draggable=false;img.decoding='sync';img.src=cartazes49[id];
   cartaz.replaceChildren(img,e('b',modo.nome),e('small',modo.chave));cartaz.dataset.chave=id;
   cartaz.setAttribute('aria-label',modo.nome+' · '+modo.chave+' · '+modo.acao);
   cartaz.onpointermove=ev=>{if(ev.pointerType==='mouse'&&f&&f.tela==='modos'&&id!==ids[pos]&&(ev.movementX||ev.movementY))prever(ids.indexOf(id),false)};
   cartaz.onfocus=()=>{if(f&&f.tela==='modos'&&cartaz.matches(':focus-visible'))prever(ids.indexOf(id),true)}
  }
  faixa.addEventListener('wheel',ev=>{
   if(!ev.ctrlKey&&Math.abs(ev.deltaY)>Math.abs(ev.deltaX)&&ev.deltaY){
    ev.preventDefault();faixa.scrollLeft+=ev.deltaY*(ev.deltaMode===1?24:1)
   }
  },{passive:false});
  // O botão original recebe o clique depois que o modal devolveu o foco ao menu.
  faixa.addEventListener('click',ev=>{
   const el=ev.target.closest('button[data-chave]');if(!el||!f)return;
   pos=ids.indexOf(el.dataset.chave);voltar()
  },true);
  clique('Inicio',()=>abrir('busca',g('Inicio')));
  clique('Antes',()=>prever(pos-1,true));clique('Depois',()=>prever(pos+1,true));
  clique('Jogar',()=>g('Cartazes').children[pos].click());
  clique('Modos',aventuras);clique('Missoes',()=>missoes('',true));
  clique('Estudar',()=>{
   if(plantao.emProva||turno())return continuar();
   missoes(ids[pos],false)
  });
  for(const t of busca49.temas)g('Tema').add(new Option(t,t));
  g('Nome').oninput=()=>consultar('');
  for(const k of ['Tema','Tipo'])g(k).onchange=()=>consultar('');
  clique('Limpar',()=>{zerar();consultar('');g('Nome').focus()});
  clique('Afinidade',()=>{ligacao='';consultar(ultima)});
  clique('Sortear',()=>{
   const outros=f.lista.filter(q=>q.id!==ultima);
   if(!outros.length)return;
   const novas=outros.filter(q=>!visto(q)),a=novas.length?novas:outros;
   selecionar(a[Math.floor(Math.random()*a.length)].id,true)
  });
  clique('Relacionado',()=>{if(!f?.capa||protecao())return;pos=ids.indexOf(g('Relacionado').dataset.id);aventuras()});
  clique('Asa',()=>{
   if(!f||f.tela!=='busca'||protecao())return;
   atualizar();if(!f.porId.has(ultima))return;
   const id=ultima;voltar();if(intro)iniciar();asa52.entrar(id)
  });
  clique('Ir',()=>entrar(false));clique('Ler',()=>entrar(true));
  clique('Zoom',()=>{f.zoom=!f.zoom;zoom()});
  g('Lista').onclick=ev=>{const b=ev.target.closest('[data-ordem49]');if(b)selecionar(b.dataset.ordem49,false)};
  g('Lista').onfocusin=ev=>{const b=ev.target;if(b.dataset.ordem49&&b.matches(':focus-visible'))selecionar(b.dataset.ordem49,true)};
  caixa().oncancel=ev=>{ev.preventDefault();voltar()};
  window.addEventListener('keydown',tecla,true)
 }
 function abrir(tela,origem){
  if(f||!origem||(!intro&&!panel.open))return;
  f={origem,tela,capa:intro,tempo:0,atualizar:true,zoom:false,angulo:0,antes:0,
   anterior:document.activeElement,scroll:panel.scrollTop};
  atualizar();limpar();
  $('r30Mais').ariaExpanded=String(tela==='modos');
  if(intro)$('r30Frente').hidden=true;
  const d=caixa();d.hidden=false;d.showModal();
  g('Modos').hidden=!f.capa;
  g('Missoes').querySelector('span').textContent='Missões · '+f.itens.length;
  if(tela==='modos')aventuras();else missoes('',true)
 }
 function voltar(){
  if(!f)return;
  if(f.tela==='busca')lembrar=g('Lista').scrollTop;
  const a=f;f=null;
  document.body.classList.remove('cidade49');
  $('r30Mais').ariaExpanded='false';
  if(a.capa)$('r30Frente').hidden=false;
  const d=caixa();d.close();d.hidden=true;
  if(a.renderizou){
   if(camera.aspect!==innerWidth/innerHeight)resize();
   atualizarMundo(elapsed);opticaOrla.render()
  }
  a.origem.focus({preventScroll:true});
  if(panel.open)panel.scrollTop=a.scroll;
  last=performance.now()
 }
 function tecla(ev){
  if(!f||ev.ctrlKey||ev.altKey||ev.metaKey||ev.isComposing)return;
  ev.stopImmediatePropagation();
  const k=ev.key;
  if(ev.target.tagName==='SELECT'&&k!=='Escape')return;
  if(k==='Escape'){
   ev.preventDefault();if(ev.repeat)return;
   if(f.tela==='busca'&&g('Nome').value){g('Nome').value='';consultar('');g('Nome').focus()}
   else if(f.tela==='busca'&&ligacao&&f.capa)aventuras();
   else voltar();
   return
  }
  if(f.tela==='modos'){
   if(k==='ArrowLeft'||k==='ArrowRight'){
    ev.preventDefault();prever(pos+(k==='ArrowLeft'?-1:1),true);
    if(ev.target.closest('#m49Cartazes'))g('Cartazes').children[pos].focus({preventScroll:true})
   }else if(k==='/'||k==='f'||k==='F'){ev.preventDefault();missoes('',true)}
   return
  }
  const item=ev.target.dataset?.ordem49;
  if(ev.target===g('Nome')&&k==='Enter'&&ultima){ev.preventDefault();g('Ir').focus();return}
  if((item||ev.target===g('Nome'))&&f.lista.length&&['ArrowDown','ArrowUp'].includes(k)){
   ev.preventDefault();
   const i=f.lista.findIndex(x=>x.id===item);
   const j=i<0?0:Math.min(f.lista.length-1,Math.max(0,i+(k==='ArrowDown'?1:-1)));
   const b=g('Lista').children[j];b.focus({preventScroll:true});selecionar(f.lista[j].id,true)
  }
 }
 function aventuras(){
  if(!f?.capa)return;
  if(f.tela==='busca')lembrar=g('Lista').scrollTop;
  f.tela='modos';
  g('Cinema').hidden=false;g('Busca').hidden=true;g('Fundo').hidden=false;
  g('Modos').ariaPressed='true';g('Missoes').ariaPressed='false';
  document.body.classList.remove('cidade49');caixa().className='aventuras49';
  prever(pos,true);g('Jogar').focus({preventScroll:true})
 }
 function prever(i,centrar){
  pos=(i+ids.length)%ids.length;
  const faixa=g('Cartazes'),b=faixa.children[pos],id=ids[pos],modo=guia49[id];
  g('Premissa').scrollTop=0;
  if(g('Fundo').dataset.id!==id){
   const im=new Image();im.alt='';im.src=cartazes49[id];g('Fundo').replaceChildren(im);g('Fundo').dataset.id=id
  }
  g('Fundo').style.setProperty('--enfoque',(({goTurbo55:71,goTorra54:67,goAsa52:68,goRua51:67,goPolar50:65,goArraia48:69,goForro41:70,goAir:37,goElevatoria35:68,goSol:74,goDrone43:65,goNeve39:74,goJato38:69,goBrigada33:64,goRota46:64,goHidro28:67,goAereo36:65})[id]??50)+'%');
  g('Titulo').textContent=modo.nome;g('Titulo').classList.toggle('longo49',modo.nome.length>13);
  g('Sinopse').textContent=modo.frase;g('Chave').textContent=modo.chave;
  g('Jogar').querySelector('span').textContent=modo.acao;
  g('Estudar').lastElementChild.textContent=plantao.emProva?'Retomar prova':turno()?'Retomar roteiro':'Estudar · '+modo.ids.length+' missões';
  g('Indice').textContent=dois(pos+1)+' / '+ids.length;
  for(const el of faixa.children)el.setAttribute('aria-current',el===b?'true':'false');
  if(centrar){
   const x=b.offsetLeft-3,lim=faixa.clientWidth-b.offsetWidth-6,passo=b.offsetWidth+parseFloat(getComputedStyle(faixa).gap);
   if(pos===0||x<faixa.scrollLeft-1||x>faixa.scrollLeft+lim+1)faixa.scrollLeft=Math.max(0,x-Math.floor(lim/passo/2+.04)*passo)
  }
 }
 function missoes(modo='',focar=false){
  f.tela='busca';caixa().className='ordens49';
  document.body.classList.add('cidade49');
  g('Cinema').hidden=true;g('Busca').hidden=false;g('Fundo').hidden=true;
  g('Modos').ariaPressed='false';g('Missoes').ariaPressed='true';
  if(modo||ligacao)zerar();
  ligacao=modo;
  const anterior=ultima;
  consultar(modo?'':anterior);
  if(!modo&&anterior===ultima){g('Lista').scrollTop=lembrar;rolar()}
  g('Busca').scrollTop=0;
  if(focar&&matchMedia('(pointer:fine)').matches)g('Nome').focus({preventScroll:true});else g('Missoes').focus({preventScroll:true})
 }
 function zerar(){
  g('Nome').value='';g('Tema').value=g('Tipo').value='';ligacao='';lembrar=0
 }
 function consultar(preferida){
  const termo=g('Nome').value,tema=g('Tema').value,tipo=g('Tipo').value;
  const botao=g('Afinidade');
  botao.hidden=!ligacao;
  botao.textContent=ligacao?guia49[ligacao].nome+'   ·   Ver todas as missões':'';
  g('Limpar').hidden=!(termo||tema||tipo||ligacao);
  const fontes=ligacao?guia49[ligacao].ids.map(id=>f.porId.get(id)).filter(Boolean):f.itens;
  const lista=f.lista=busca49.filtrar(fontes,termo,tema).filter(filtros[tipo]||(()=>true));
  const caixaLista=g('Lista'),n=lista.length;
  g('Contagem').textContent=n+(n===1?' missão':' missões');
  g('Sortear').hidden=n<2;
  const anterior=ultima;
  const itens=document.createDocumentFragment();
  for(const q of lista){
   const b=e('button','');b.dataset.ordem49=q.id;
   const info=e('span','');
   info.append(e('b',q.titulo),e('small',q.posto.nome+' · '+q.status));
   b.append(e('strong',q.id),info);b.classList.toggle('rever49',q.erro);
   itens.appendChild(b)
  }
  if(!n){
   const a=e('div','','m49Vazio');
   a.append(e('b','Nenhuma missão encontrada'),e('p',plantao.emProva?'As questões da prova estão reservadas. Tente outro tema.':'Confira o código ou tente outro assunto.'));
   const tudo=e('button','Mostrar todas');tudo.onclick=()=>g('Limpar').click();a.append(tudo);itens.append(a)
  }
  caixaLista.replaceChildren(itens);caixaLista.scrollTop=0;
  const id=lista.find(q=>q.id===preferida)?.id||lista[0]?.id;
  selecionar(id,true);
  if(!id&&anterior)f.atualizar=true
 }
 function rolar(){
  const ul=g('Lista'),b=ul.querySelector('[aria-pressed=true]');if(!b)return;
  const a=ul.getBoundingClientRect(),r=b.getBoundingClientRect();
  if(r.top<a.top)ul.scrollTop+=r.top-a.top-3;
  if(r.bottom>a.bottom)ul.scrollTop+=r.bottom-a.bottom+3
 }
 function protecao(){
  if(plantao.emProva)return 'Retomar prova';
  if(turno())return 'Retomar roteiro';
  if(plantao.temRota||postalOrla.destino()||traco51.marcado)return 'Voltar ao GPS';
  return ''
 }
 function zoom(){
  const b=g('Zoom');b.ariaPressed=String(f.zoom);b.ariaLabel=f.zoom?'Afastar câmera':'Aproximar câmera';
  f.atualizar=true
 }
 function selecionar(id,trazer){
  const q=f.porId.get(id),reserva=protecao();
  const antiga=g('Lista').querySelector('[aria-pressed=true]');if(antiga)antiga.setAttribute('aria-pressed','false');
  f.atualizar=true;ultima=id||'';
  const nova=q&&g('Lista').querySelector('[data-ordem49="'+q.id+'"]');
  if(nova){nova.setAttribute('aria-pressed','true');if(trazer)rolar()}
  g('Zoom').hidden=!q;g('Alvo').hidden=!q;g('Ponto').hidden=!q;
  g('Ponto').textContent=q?.posto.nome||'';
  g('Origem').textContent=q?q.id+'  /  '+q.tipo:'SOP-CE  /  TERMODINÂMICA';
  g('Ordem').textContent=q?q.titulo:'Explore Costa Clara';
  g('Enredo').textContent=q?chamadas30[q.id]:'Pesquise um assunto, o nome de um posto ou o código da missão.';
  const apoio=g('Situacao');
  const elo=g('Relacionado'),evento=q&&f.capa&&!reserva&&!ligacao&&ids.find(id=>guia49[id].ids.includes(q.id));
  elo.hidden=!evento;elo.textContent=evento?'Ver '+guia49[evento].nome+'  ›':'';elo.dataset.id=evento||'';
  apoio.textContent=reserva==='Retomar prova'?'A prova rápida mantém cinco missões reservadas.':
   reserva==='Retomar roteiro'?'Conclua ou encerre o roteiro para trocar de missão.':
   reserva?'O GPS já tem destino. Mantenha a rota ou desmarque no mapa.':
   q?busca49.rotulo(q.id)+'  ·  '+q.status+(q.erro&&q.faltam?' após mais '+q.faltam+(q.faltam===1?' resposta':' respostas'):''):'';
  g('Ir').hidden=!q&&!reserva;g('Ir').textContent=reserva||'Aceitar missão';
  g('Asa').hidden=!q||!!reserva;
  g('Ler').hidden=!q||!!reserva;
  g('Ler').textContent=q?.aberto?'Abrir laudo':q?.critico?'Abrir estudo':'Só a questão';
  g('Destino').scrollTop=g('Ficha').scrollTop=0;
  if(!q){f.mira=null;return}
  if(f.posto!==q.posto.i){
   f.posto=q.posto.i;
   f.mira=V(q.posto.x,0,q.posto.z);
   if(!f.pos||movimentoSuave.matches)f.pos=f.mira.clone()
  }else if(!f.mira)f.mira=V(q.posto.x,0,q.posto.z);
  zoom()
 }
 function continuar(){
  const p=protecao();if(!p)return;
  voltar();if(intro)iniciar();
  if(plantao.emProva)return plantao.resumirProva();
  if(turno())return atlas25.abrirMapa(0,'turnos');
  if(panel.open)fechar()
 }
 function entrar(direto){
  if(!f||f.tela!=='busca')return;
  if(protecao())return continuar();
  atualizar();
  if(!f.porId.has(ultima))return consultar('');
  const id=ultima;
  voltar();if(intro)iniciar();
  if(direto)return plantao.visitarAtlas(id,'questao');
  if(muted)som();
  central30.partir(id)
 }
 function quadro(now){
  const dt=f.antes?Math.max(0,Math.min(.085,(now-f.antes)/1000)):0;f.antes=now;last=now;
  if(f.tela!=='busca')return;
  if(f.w!==innerWidth||f.h!==innerHeight){
   resize();f.w=innerWidth;f.h=innerHeight;f.atualizar=true
  }
  const reduzir=movimentoSuave.matches;
  f.tempo+=dt;
  if(!f.atualizar&&(reduzir||f.tempo-f.instante<(eco?.075:.031)))return;
  f.atualizar=false;
  const passo=Math.min(.1,f.tempo-(f.instante||0));f.instante=f.tempo;
  const r=g('Visao').getBoundingClientRect(),w=innerWidth,h=innerHeight;
  const cx=r.left+r.width/2,cy=r.top+r.height*.53;
  const alvo=f.mira||V(-170,0,0);
  if(!f.pos)f.pos=alvo.clone();
  f.pos.lerp(alvo,reduzir?1:1-Math.exp(-6.5*passo));
  const d=f.mira?f.zoom?57:123:480;
  f.distancia=reduzir?d:mix(f.distancia||d,d,1-Math.exp(-7*passo));
  const escala=f.distancia,a=reduzir?.12:.16+.19*Math.sin(.22*f.tempo);
  const angulo=f.zoom?.71:.96,xy=escala*Math.cos(angulo);
  const foco=Math.max(94,Math.min(r.width*.93,r.height*1.03));
  const nevoa=scene.fog.density;
  // A câmera da partida é restaurada mesmo se houver uma falha ao desenhar.
  const ant=camera.clone();
  try{
   camera.clearViewOffset();camera.zoom=1;camera.fov=360/PI*Math.atan(h/(2*foco));
   camera.setViewOffset(w,h,w*.5-cx,h*.5-cy,w,h);
   camera.near=.72;
   camera.position.set(f.pos.x+xy*Math.sin(a),escala*Math.sin(angulo),f.pos.z+xy*Math.cos(a));
   camera.lookAt(f.pos);camera.updateMatrixWorld();
   atualizarMundo(elapsed);
   scene.fog.density=Math.min(nevoa,.00145);
   opticaOrla.render();f.renderizou=true
  }finally{camera.copy(ant);camera.updateMatrixWorld();scene.fog.density=nevoa}
  g('Alvo').style.visibility=f.pos.distanceToSquared(alvo)<2?'':'hidden'
 }
 return {montar,abrir,voltar,quadro,get ativo(){return !!f}}
})();
