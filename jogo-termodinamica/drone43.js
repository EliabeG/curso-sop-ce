'use strict';
// Gavião 01. O laudo da sonda é um treino autoral. Só o Plantão lança nota.
const drone43=(()=>{
 const toque=matchMedia('(pointer:coarse)');
 const g=k=>$('g43'+k),on=(k,fn)=>{g(k).onclick=fn};
 const cod='orla.gaviao43.1',log=new Map(),postos=()=>new Set(plantao.todos.filter(q=>log.has(q.id)).map(q=>q.posto.i)).size;
 let f=null,audio=null,salva=true;
 try{
  const dados=JSON.parse(localStorage.getItem(cod)||'{}');
  for(const q of plantao.todos)if([1,2,3].includes(dados?.[q.id]))log.set(q.id,dados[q.id])
 }catch{salva=false}
 function disponivel(id){
  return !f&&viagem40.disponivel(id)&&!forro41.ativa&&!viagem40.ativa&&!neve39.ativa&&!jato38.ativa&&!teleferico36.ativa&&!elevatoria35.ativa&&!brigada33.ativa&&!hidro28.ativo&&!altitude23.ativa&&!usinaVentos.ativa&&!raliSol.ativa
 }
 const estrelas=k=>'★'.repeat(k)+'☆'.repeat(3-k);
 function somVoo(){
  if(!ac)return;
  if(!audio){
   const amp=ac.createGain(),filtro=ac.createBiquadFilter();
   amp.gain.value=0;filtro.frequency.value=720;filtro.connect(amp);amp.connect(ac.destination);
   const oscs=[1,1.019,1.987,2.031].map((a,i)=>{
    const fonte=ac.createOscillator();fonte.type=i<2?'triangle':'sine';fonte.connect(filtro);fonte.start();
    return {a,fonte}
   });audio={amp,oscs}
  }
  const ativo=f&&!f.parado&&!muted&&['subida','voo','pouso'].includes(f.modo);
  const v=ativo?Math.abs((f.d.livre||f.d).vel)/32:0;
  audio.amp.gain.setTargetAtTime(ativo?.013+v*.009:0,ac.currentTime,.07);
  if(ativo)for(const {a,fonte} of audio.oscs)fonte.frequency.setTargetAtTime(a*(116+v*69+Math.sin(f.t*9)*1.9),ac.currentTime,.08)
 }
 function montar(){
  $('goDrone43').onclick=()=>{iniciar();entrar()}
 }
 function entrar(id){
  if(plantao.emProva)return plantao.resumirProva();
  if(roteiro25.dados().atual())return atlas25.abrirMapa(0,'turnos');
  const atlas=plantao.fotoAtlas();
  const q=plantao.todos.find(a=>a.id===(id||atlas.atual||atlas.sugestao))||plantao.todos.find(a=>!a.aberto);
  if(!q||!disponivel(q.id))return;
  central30.fim();if(panel.open)fechar();
  fecharCena();limpar();silenciar();if(camera.view?.enabled)camera.clearViewOffset();
  const ocultos=[zona,...arrows].filter(o=>o.visible);
  f={ocultos,hud:$('hud').hidden,vidro:$('glass').hidden,nitro:$('nitroFX').style.opacity,pos:camera.position.clone(),rot:camera.quaternion.clone(),fov:camera.fov,aspect:camera.aspect,zoom:camera.zoom,noite,tempo:climaOrla.recuo(),t:0,parado:false,teclas:new Set(),camera:0,atr:0};
  ocultos.forEach(o=>o.visible=false);volta27.limparGuia();hidro28.ocultar();cabineOrla.atualizar(false,0);
  $('hud').hidden=$('glass').hidden=$('notice').hidden=true;$('nitroFX').style.opacity='0';
  camera.zoom=1;climaOrla.definir(false,true);
  interfaceVoo();preparar(q);last=performance.now();quadro(0)
 }
 function sair(acao){
  if(!f)return;
  const a=f;f=null;somVoo();limpar();ceu43.fechar();silenciar();
  if(a.noite!==noite)mudarLuz();
  a.tempo();camera.clearViewOffset();camera.position.copy(a.pos);camera.quaternion.copy(a.rot);
  camera.zoom=a.zoom;camera.fov=camera.aspect===a.aspect?a.fov:camera.aspect<1?72:57;camera.updateProjectionMatrix();
  g('').hidden=true;g('').replaceChildren();g('').className='';
  $('hud').hidden=a.hud;$('glass').hidden=a.vidro;$('nitroFX').style.opacity=a.nitro;
  a.ocultos.forEach(o=>o.visible=true);
  last=performance.now();lastHud=-1;icons();hud();
  if(acao==='garagem'){garagem();document.querySelector('#paints [title="Gavião"]')?.click()}
  else if(acao==='lista')plantao.central();
  else if(acao)plantao.visitarAtlas(a.q.id,acao)
 }
 function bot(id,texto,classe=''){return '<button type="button" id="g43'+id+'" class="'+classe+'">'+texto+'</button>'}
 function ic(id,simbolo,rotulo){return '<button id="g43'+id+'" type="button" aria-label="'+rotulo+'" title="'+rotulo+'">'+icon(simbolo)+'</button>'}
 function interfaceVoo(){
  const root=g('');root.hidden=false;
  root.innerHTML='<div id="g43Tela"><header id="g43Topo"><div class="g43Logo"><svg viewBox="0 0 52 36" aria-hidden="true"><path d="M1 4 23 13 25 18 31 10 51 2 36 17 29 19 25 33 20 20 14 18Z"/><path d="M9 17 18 22 20 29ZM41 16 33 22 31 29Z"/></svg><b>GAVIÃO <i>01</i></b></div>'+
    '<nav>'+ic('Ocultar','ir','Mostrar ou ocultar ficha')+ic('Luz','sun','Trocar horário · L')+ic('Som','sound','Som · V')+ic('Camera','camera','Trocar câmera · C')+ic('Pausa','pause','Pausar · Esc')+ic('Sair','close','Voltar à rua')+'</nav></header>'+
    '<div id="g43Miras"></div><section id="g43Ficha"></section><div id="g43Dados"></div></div>'+
    '<div id="g43Parado" hidden><div><small>GAVIÃO 01</small><h2>Voo em pausa</h2>'+bot('Retomar','Continuar','principal43')+bot('Reiniciar','Voltar à base')+bot('Rua','Voltar à cidade')+'</div></div>';
  on('Pausa',suspender);on('Sair',()=>sair());on('Rua',()=>sair());on('Retomar',retomar);
  on('Reiniciar',()=>{retomar();preparar(f.q)});
  on('Ocultar',()=>{f.mini=!f.mini;icones()});
  on('Luz',()=>{mudarLuz();icones()});
  on('Som',()=>{som();somVoo();icones()});
  on('Camera',()=>{if(f.modo==='voo')f.camera=(f.camera+1)%3;else f.termico=!f.termico;icones()})
 }
 function icones(){
  const m=f.modo,voo=m==='voo',chegou=['sondas','laudo','fim'].includes(m);
  g('Som').innerHTML=icon(muted?'mute':'sound');g('Luz').innerHTML=icon(noite?'moon':'sun');
  g('Ocultar').hidden=!['base','laudo','fim'].includes(m);
  g('Ocultar').innerHTML=icon(f.mini?'map':'ir');
  g('Camera').hidden=!voo&&!chegou;
  g('Camera').innerHTML=voo?icon('camera')+'<b>'+(f.camera+1)+'</b>':icon(f.termico?'thermo':'camera');
  g('Camera').setAttribute('aria-label',voo?'Câmera '+(f.camera+1):f.termico?'Ver imagem natural':'Ver imagem térmica');
  g('Sair').hidden=voo||m==='subida'||m==='pouso';
  g('Ficha').hidden=f.mini||!['base','laudo','fim'].includes(m);
  g('Parado').hidden=!f.parado;g('Tela').inert=f.parado;
  g('').classList.toggle('g43IR',chegou&&f.termico);
  g('').classList.toggle('g43Mini',f.mini);
  if(g('Term'))g('Term').innerHTML=f.termico?'Fria <i></i> Quente':'Imagem natural　·　C para ver calor'
 }
 function tela(nome,html=''){
  f.modo=nome;f.mini=false;f.anim=0;
  g('').dataset.modo=nome;g('Ficha').innerHTML=html;g('Ficha').scrollTop=0;
  g('Dados').replaceChildren();g('Miras').replaceChildren();
  icones();g('').focus({preventScroll:true})
 }
 function preparar(q){
  const a=sonda43.criar(q,plantao.todos),d=plano43.criar(q,tetosOrla);
  const min=Math.min(...a.leituras),max=Math.max(...a.leituras);
  Object.assign(f,{q,d,a,niveis:a.leituras.map(n=>(n-min)/(max-min)),foco:-1,lendo:-1,leituras:[false,false,false],termico:false,camera:0,erros:0,dica:false,direto:false});
  f.teclas.clear();ceu43.preparar(d);
  const setores=postos(),todos=plantao.todos;
  const indice=todos.indexOf(q);
  tela('base','<small>VISTORIA AÉREA　/　'+q.id+'</small><h2>'+q.posto.nome+'</h2>'+
   '<p>Encontre a sonda que confirma o balanço de energia no telhado.</p>'+
   '<div class="serie43">'+bot('Antes','‹')+'<span><b>'+a.titulo+'</b><em>'+Math.round(d.total)+' m　·　'+estrelas(log.get(q.id)||0)+'</em></span>'+bot('Depois','›')+'</div>'+
   '<div class="status43">'+log.size+' / 197 laudos　·　'+setores+' / 10 postos</div>'+
   bot('Decolar','Decolar <kbd>Espaço</kbd>','principal43')+'<div class="par43">'+bot('Direto','Só a inspeção')+bot('Lista','Plantão')+'</div>'+
   '<p class="rodape43">'+(toque.matches?'Segure ↑ para avançar. Deslize com ← e →.':'W avança. A e D mudam de lado.')+' Cruze os três arcos para ganhar uma estrela extra.</p>');
  g('Antes').setAttribute('aria-label','Chamado anterior');g('Depois').setAttribute('aria-label','Próximo chamado');
  const pular=i=>preparar(todos[(indice+todos.length+i)%todos.length]);
  on('Antes',()=>pular(-1));on('Depois',()=>pular(1));on('Lista',()=>sair('lista'));
  on('Direto',()=>{f.direto=true;sondas()});
  on('Decolar',()=>{
   if(!ac&&muted)som();
   tela('subida');g('Dados').innerHTML='<div class="recado43">Decolando　↑</div>';
   somVoo()
  })
 }
 function voar(){
  tela('voo');
  const seta=(id,tecla,sinal,titulo)=>'<button data-voo="'+tecla+'" id="g43'+id+'" aria-label="'+titulo+'">'+icon(sinal)+'</button>';
  g('Dados').innerHTML='<div id="g43Missao"><small>'+f.q.id+'　/　'+f.q.posto.nome+'</small><div><b id="g43Metros"></b><span id="g43Aros"></span></div><div id="g43Barra"><i></i></div></div>'+
   '<div id="g43HUD"><b id="g43Modo"></b><span id="g43Alt"></span><span id="g43Vel"></span></div>'+
   '<div id="g43Guia"><span></span></div>'+
   '<div id="g43Manobras"><div class="lado43">'+seta('Esq','KeyA','left','Esquerda')+seta('Dir','KeyD','right','Direita')+'</div>'+
   '<div class="meio43"><div id="g43Acao"></div>'+bot('Livre','')+'</div><div class="lado43">'+seta('Baixar','KeyQ','down','Descer')+seta('Subir','KeyE','up','Subir')+seta('Frear','KeyS','down','Recuar')+seta('Frente','KeyW','up','Avançar')+'</div></div>';
  for(const el of g('Dados').querySelectorAll('[data-voo]')){
   const k=el.dataset.voo;
   el.onpointerdown=e=>{e.preventDefault();el.setPointerCapture(e.pointerId);f.teclas.add(k)};
   el.onlostpointercapture=el.onpointerup=el.onpointercancel=()=>f?.teclas.delete(k)
  }
  function atualizar(){
   const livre=!!f.d.livre;
   g('Livre').innerHTML=livre?'Retomar rota <kbd>F</kbd>':'Voo livre <kbd>F</kbd>';
   g('Baixar').hidden=g('Subir').hidden=!livre;
   g('Modo').textContent=livre?'LIVRE':'ROTA';
   g('').classList.toggle('g43Livre',livre);
   g('Guia').hidden=livre;g('Missao').hidden=livre;
   g('Acao').textContent=toque.matches?(livre?'← → girar　·　ALT subir e descer':'↑ avançar　·　← → deslizar'):livre?'A D girar　·　Q E altura':'W avançar　·　A D deslizar'
  }
  on('Livre',()=>{
   if(f.d.livre)f.d.livre=null;else plano43.passeio(f.d);
   atualizar();f.teclas.clear()
  });atualizar()
 }
 function avanco(dt){
  const d=f.d,pressionou=(a,b)=>+(f.teclas.has(a)||f.teclas.has(b));
  const w=pressionou('KeyW','ArrowUp')-pressionou('KeyS','ArrowDown'),l=pressionou('KeyD','ArrowRight')-pressionou('KeyA','ArrowLeft');
  const anterior=d.acertos;
  for(let resto=dt;resto>1e-7;resto-=1/90){
   const passo=Math.min(resto,1/90);
   if(d.livre)plano43.explorar(d.livre,passo,w,l,+f.teclas.has('KeyE')-f.teclas.has('KeyQ'),tetosOrla);
   else if(plano43.mover(d,passo,w,l)){
    f.teclas.clear();tela('pouso');bip(true);
    g('Dados').innerHTML='<div class="recado43">Estabilizando a câmera</div>';return
   }
  }
  if(d.acertos>anterior)bip();
  const p=d.livre||d;
  if(!d.livre){
   const proximo=d.aneis.find(a=>!a.estado),delta=proximo?.l-d.l;
   g('Metros').textContent=Math.ceil(d.total-d.s)+' m';
   g('Aros').textContent=d.acertos+' / 3 arcos';
   g('Barra').firstElementChild.style.width=100*d.s/d.total+'%';
   g('Guia').firstElementChild.textContent=!proximo?'Vistoria':Math.abs(delta)<4.55?'Alinhado':delta>0?'Direita →':'← Esquerda';
   g('Guia').classList.toggle('alvo43',!!proximo&&Math.abs(delta)<4.55);
   g('Modo').textContent=d.boost>0?'TURBO':'ROTA'
  }
  g('Alt').textContent=Math.round(p.y)+' m alt.';
  g('Vel').textContent=Math.round(Math.abs(p.vel)*3.6)+' km/h';
  for(const el of g('Dados').querySelectorAll('[data-voo]'))el.classList.toggle('ativo43',f.teclas.has(el.dataset.voo))
 }
 function sondas(){
  f.termico=true;f.foco=-1;f.teclas.clear();tela('sondas');somVoo();
  g('Dados').innerHTML='<div id="g43Radar"><small>'+f.q.id+'　/　'+f.q.posto.nome+'</small><h2>Ler as três sondas</h2>'+
   '<div id="g43Term">Fria <i></i> Quente</div><span id="g43Ajuda">Selecione A, B e C ou use 1, 2 e 3.</span></div>';
  g('Miras').innerHTML=[0,1,2].map(i=>bot('Pino'+i,'<b>ABC</b><span></span>','pino43')).join('');
  icones();
  for(let i=0;i<3;i++){
   g('Pino'+i).firstElementChild.textContent='ABC'[i];
   on('Pino'+i,()=>ler(i))
  }
 }
 function ler(i){
  if(f.lendo>=0||f.leituras[i])return;
  f.foco=i;f.lendo=i;f.progresso=0;
  g('Ajuda').textContent='Medindo a sonda '+'ABC'[i]+'…'
 }
 function medir(dt){
  if(f.lendo<0)return;
  const i=f.lendo;
  f.progresso=Math.min(1,f.progresso+dt/.52);
  const p=g('Pino'+i);p.style.setProperty('--medida',f.progresso*360+'deg');
  if(f.progresso<1)return;
  f.lendo=-1;f.leituras[i]=true;
  p.classList.add('lida43');p.lastElementChild.textContent=f.a.leituras[i]+' °C';
  bip();
  const n=f.leituras.filter(Boolean).length;
  g('Ajuda').textContent=n+' / 3 medições. Selecione a próxima sonda.';
  if(n===3)laudo()
 }
 function laudo(){
  f.foco=-1;
  const a=f.a;
  tela('laudo','<small>ENSAIO　/　'+f.q.id+'</small><h2>'+a.titulo+'</h2><p>'+a.pergunta+'</p>'+
   '<p class="cond43">'+a.cond+'</p>'+
   '<details><summary>Condições das sondas</summary>Sondas calibradas em contato ideal. Corpos uniformes, capacidades térmicas constantes e apenas as trocas indicadas. As cores mostram a ordem das leituras neste ensaio.</details>'+
   '<div class="opcoes43">'+a.leituras.map((n,i)=>bot('Valor'+i,'<b>'+'ABC'[i]+'</b>'+n+' °C')).join('')+'</div>'+
   '<div id="g43Feedback" role="status">Selecione a leitura que confere com a conta.</div>'+
   '<div class="par43">'+bot('Dica','Dica')+bot('Validar','Validar sonda','principal43')+'</div>');
  g('Validar').disabled=true;
  for(let i=0;i<3;i++)on('Valor'+i,()=>{
   f.foco=i;g('Validar').disabled=false;
   for(let k=0;k<3;k++)g('Valor'+k).setAttribute('aria-pressed',String(i===k))
  });
  const avisar=mensagem=>{g('Feedback').textContent=mensagem;g('Feedback').scrollIntoView({block:'nearest'})};
  on('Dica',()=>{f.dica=true;avisar(a.dica)});
  on('Validar',()=>{
   if(f.foco<0)return;
   if(f.foco===a.certa)return concluir();
   f.erros++;efeito('erro');
   const dif=a.leituras[f.foco]-a.leituras[a.certa];
   avisar((dif>0?'A leitura está acima do previsto. ':'A leitura está abaixo do previsto. ')+(f.erros>=2?a.conta+'. Selecione a sonda correspondente.':a.dica));
   g('Validar').disabled=true
  })
 }
 function concluir(){
  const q=f.q,a=f.a,completa=!f.direto&&f.d.acertos===3;
  const pts=1+Number(completa)+Number(!f.erros&&!f.dica);
  log.set(q.id,Math.max(pts,log.get(q.id)||0));
  try{localStorage.setItem(cod,JSON.stringify(Object.fromEntries(log)))}catch{salva=false}
  bip(true);
  const premio=postos()>=3;
  tela('fim','<small>'+q.id+'　/　'+q.posto.nome+'</small><h2>Sonda '+'ABC'[a.certa]+' confirmada</h2>'+
   '<div class="estrelas43">'+estrelas(pts)+' <em>'+f.d.acertos+' / 3 arcos　·　'+(!f.erros&&!f.dica?'De primeira':'Com revisão')+'</em></div>'+
   '<strong>'+a.conta+'</strong><p>'+a.explicacao+'</p>'+
   '<p class="rodape43">'+log.size+' / 197 laudos　·　'+(premio?'Pintura Gavião liberada':postos()+' / 3 postos para a pintura Gavião')+(salva?'':' · Só nesta sessão')+'</p>'+
   bot('Questao',(q.aberto?'Abrir laudo ':'Resolver ')+q.id+(q.vale?' no Plantão':' · sem nota'),'principal43')+
   '<div class="par43">'+bot('Repetir','Voar de novo')+bot('Outro','Outro posto')+'</div>'+
   (premio?bot('Premio','Aplicar pintura Gavião　›','premio43'):''));
  on('Questao',()=>sair('questao'));on('Repetir',()=>preparar(q));
  on('Outro',()=>{
   const prox=(q.posto.i+1)%10,lista=plantao.todos.filter(v=>v.posto.i===prox);
   preparar(lista.find(a=>a.base==='AV'&&!log.has(a.id))||lista.find(a=>!log.has(a.id))||lista[0])
  });
  if(premio)on('Premio',()=>sair('garagem'))
 }
 function suspender(){
  if(!f||f.parado)return;
  f.parado=true;limpar();f.teclas.clear();somVoo();icones();g('Retomar').focus({preventScroll:true})
 }
 function retomar(){
  if(!f||!f.parado)return;
  f.parado=false;icones();somVoo();last=performance.now();g('').focus({preventScroll:true})
 }
 function tecla(e){
  const k=e.code;
  if(e.repeat)return;
  if(k==='Escape'){e.preventDefault();return f.parado?retomar():suspender()}
  if(f.parado)return;
  if((f.modo==='voo'||f.modo==='subida')&&['KeyW','KeyS','KeyA','KeyD','KeyQ','KeyE','ArrowUp','ArrowDown','ArrowLeft','ArrowRight'].includes(k)){
   e.preventDefault();f.teclas.add(k);return
  }
  const qual={KeyL:'Luz',KeyC:'Camera',KeyV:'Som',KeyH:'Ocultar',KeyF:'Livre'}[k];
  if(qual&&g(qual)&&!g(qual).hidden){e.preventDefault();g(qual).click();return}
  if(f.mini)return;
  if(/^(Digit|Numpad)[1-3]$/.test(k)){
   const i=Number(k.at(-1))-1;
   if(f.modo==='sondas')ler(i);else if(f.modo==='laudo')g('Valor'+i).click()
  }
  if(k==='Space'&&f.modo==='base'&&e.target.tagName!=='BUTTON'){e.preventDefault();g('Decolar').click()}
  if(k==='Enter'&&f.modo==='laudo'&&(!e.target.closest('button,summary')||e.target.id.startsWith('g43Valor'))){e.preventDefault();g('Validar').click()}
 }
 function quadro(dt){
  if(!f)return;
  if(f.parado)dt=0;
  f.t+=dt;
  if(f.modo==='subida'||f.modo==='pouso'){
   f.anim=Math.min(1,f.anim+dt/(movimentoSuave.matches?.16:f.modo==='subida'?2.9:2.7));
   if(f.anim>=1){
    if(f.modo==='subida'){Object.assign(f.d,f.d.pos(0));voar()}else sondas()
   }
  }else if(f.modo==='voo'&&dt)avanco(dt);
  else if(f.modo==='sondas')medir(dt);
  const w=innerWidth,h=innerHeight,vert=w<=760&&w<=h;
  const faixa=g('Ficha').getBoundingClientRect();
  const recorte={x:0,y:0,w,h};
  if(faixa.width){
   recorte.y=h<=470?46:66;
   if(vert)recorte.h=Math.max(85,faixa.top-recorte.y);
   else {recorte.x=faixa.right+6;recorte.w=w-recorte.x;recorte.h=h-recorte.y-4}
  }
  if(f.modo==='sondas'){recorte.y=h<470?45:73;recorte.h=h-recorte.y-(h<470?54:121)}
  ceu43.mostrar(f,recorte);
  if(f.modo==='sondas'){
   for(let i=0;i<3;i++){
    const p=g('Pino'+i);p.style.left=f.miras[i].x+'px';p.style.top=f.miras[i].y+'px'
   }
  }
  if(f.modo==='voo'&&f.alvo){
   const k=g('Guia');k.style.left=clamp(f.alvo.x,60,w-60)+'px';k.style.top=clamp(f.alvo.y-50,h<480?75:125,h-101)+'px'
  }
  f.atr+=dt;if(f.atr>.08){somVoo();f.atr=0}
  elapsed+=dt;atualizarMundo(elapsed);opticaOrla.render()
 }
 return {quadro,tecla,soltar:k=>f?.teclas.delete(k),entrar,disponivel,montar,suspender,get ativa(){return !!f},get estado(){return f},get premio(){return postos()>=3}}
})();
