'use strict';
// Skate de Rua · rotas e passeio usam o asfalto da cidade. O Plantão mantém registros próprios.
const skate53=(()=>{
 const g=k=>$('sk53'+k),raiz=()=>$('skate53'),v=volta53;
 const btn=(k,n,c='')=>'<button id="sk53'+k+'" class="'+c+'">'+n+'</button>';
 const on=(k,fn)=>{if(g(k))g(k).onclick=fn};
 const titulo=(sup,n)=>'<div class="sk53Top">'+sup+'</div><h2>'+n+'</h2>';
 const chave='orla.skate53.v1',roupas=['Coral','Maré','Caju','Eclipse'],meta=[0,1,2,4];
 const estrelas=n=>'★'.repeat(n)+'☆'.repeat(3-n);
 const nota=[0,0,0,0],recorde=[0,0,0,0],teclas=new Set(),dedos=new Map();
 let f=null,estilo=0,grava=true,ruido=null;
 const nivel=()=>meta.filter(n=>nota.filter(Boolean).length>=n).length-1;
 try{
  const a=JSON.parse(localStorage.getItem(chave));
  for(let j=0;j<4;j++){
   if(![1,2,3].includes(a?.nota?.[j]))continue;
   nota[j]=a.nota[j];
   const n=a?.recorde?.[j];
   if(Number.isInteger(n)&&n>=0&&n<=1500&&n%75===0)recorde[j]=n
  }
  if(Number.isInteger(a?.estilo)&&a.estilo>=0&&a.estilo<=nivel())estilo=a.estilo
 }catch{grava=false}
 function salvar(){
  try{localStorage.setItem(chave,JSON.stringify({estilo,nota,recorde}));grava=true}catch{grava=false}
 }
 function montar(){
  $('goSkate53').onclick=()=>{iniciar();entrar()};
  $('sk53Pe').onclick=()=>entrar(true);
  // Depois de um toque, Espaço volta a comandar o esporte. A navegação por Tab mantém o foco.
  raiz().addEventListener('click',e=>{
   if(f&&!f.pausa&&e.detail>0&&document.activeElement===e.target.closest('button')){
    (g('Ficha').hidden?raiz():g('Ficha')).focus({preventScroll:true})
   }
  });
  raiz().oncancel=e=>{e.preventDefault();esc()};
  raiz().onlostpointercapture=raiz().onpointerup=raiz().onpointercancel=e=>dedos.delete(e.pointerId)
 }
 function permitido(){
  return !f&&!asa52.ativa&&!central30.ativa&&!radar49.ativo&&!plantao.temRota&&
   !traco51.marcado&&!faixa45.estado&&!faixa45.desafio&&asa52.disponivel(pista53[0].id)
 }
 function entrar(livre=false){
  if(f)return;
  if(plantao.emProva)return plantao.resumirProva();
  if(roteiro25.dados().atual())return atlas25.abrirMapa(0,'turnos');
  if(!permitido()){aviso('Termine a travessia ou o percurso atual antes de andar de skate.');return}
  if(panel.open)fechar();
  limparEntrada();fecharCena();silenciar();
  const visiveis=[carro,avatar.root,zona,...arrows,...traffic.map(o=>o.car),sinaisOrla,scene.getObjectByName('Travessias da cidade')].filter(o=>o?.visible);
  f={t:0,guia:nivel()===0,cam:0,az:0,orbita:0,pausa:false,antes:camera.clone(),noite,tempo:climaOrla.recuo(),
   hud:$('hud').hidden,glass:$('glass').hidden,visiveis,i:Math.max(0,nota.indexOf(0)),aviso:0};
  for(const o of visiveis)o.visible=false;
  setas46.sinalizar(traffic,0);hidro28.ocultar();volta27.limparGuia();cabineOrla.atualizar(false,0);
  $('hud').hidden=$('glass').hidden=true;climaOrla.definir(false,true);
  raiz().innerHTML='<div id="sk53Area"><header>'+btn('Sair',icon('close'))+
   '<strong><i>85</i> SKATE DE RUA</strong><nav>'+btn('Luz',icon('sun'))+btn('Som',icon('mute'))+
   btn('Cam',icon('camera'))+btn('Pausa',icon('pause'))+'</nav></header>'+
   '<div id="sk53Vista"></div><section id="sk53Ficha" tabindex="-1"></section><div id="sk53HUD"></div></div>'+
   '<div id="sk53Parado" hidden><section>'+titulo('SKATE DE RUA','Pausa')+btn('Voltar','Continuar','sk53Prim')+
   btn('DeNovo','Recomeçar')+btn('MenuP','Escolher trecho')+btn('Cidade','Voltar à cidade')+'</section></div>';
  raiz().showModal();document.body.classList.add('emSkate53');
  for(const [id,n] of Object.entries({Sair:'Voltar à cidade',Luz:'Alternar horário · L',Som:'Alternar som · V',Cam:'Câmera · C',Pausa:'Pausa · Esc'})){
   g(id).ariaLabel=n;g(id).title=n
  }
  on('Som',()=>{som();icones()});on('Luz',()=>{mudarLuz();icones()});
  on('Cam',()=>{f.cam=(f.cam+1)%3;icones()});
  on('Pausa',suspender);on('Voltar',retomar);on('DeNovo',()=>{retomar();rodar(f.d.livre)});
  on('MenuP',()=>{retomar();capa()});on('Sair',()=>f.modo==='replay'?voltarFilme():sair());on('Cidade',()=>sair());
  if(livre)rodar(true);else capa();
  last=performance.now();quadro(last)
 }
 function sair(id){
  const a=f;if(!a)return;
  f=null;limparEntrada();calar();cena53.fechar();
  raiz().close();raiz().replaceChildren();document.body.classList.remove('emSkate53');
  a.visiveis.forEach(o=>o.visible=true);setas46.sinalizar(traffic,0);
  if(noite!==a.noite)mudarLuz();
  a.tempo();camera.copy(a.antes);if(camera.aspect!==innerWidth/innerHeight)resize();
  camera.updateMatrixWorld();$('hud').hidden=a.hud;$('glass').hidden=a.glass;
  last=performance.now();lastHud=-1;icons();hud();atualizarMundo(elapsed);
  if(id)plantao.visitarAtlas(id,'questao')
 }
 function limparEntrada(){teclas.clear();dedos.clear();limpar()}
 function calar(){
  if(!ruido)return;
  ruido.g.gain.setTargetAtTime(0,ac.currentTime,.025);ruido.b.stop(ac.currentTime+.15);ruido=null
 }
 function rodas(){
  if(!ac||muted||!f||f.pausa||!emJogo()){calar();return}
  if(!ruido){
   const b=ac.createBufferSource(),g=ac.createGain(),low=ac.createBiquadFilter();
   const a=ac.createBuffer(1,ac.sampleRate,ac.sampleRate),p=a.getChannelData(0);
   let x=0;for(let j=0;j<p.length;j++){x=x*.56+(Math.random()-.5)*.77;p[j]=x*(.75+.25*Math.cos(j*TAU*42/p.length))}
   b.buffer=a;b.loop=true;low.type='bandpass';low.Q.value=.82;
   b.connect(low);low.connect(g);g.connect(ac.destination);g.gain.value=0;b.start();ruido={b,g,low}
  }
  const d=f.d,w=Math.abs(d.v),t=ac.currentTime;
  ruido.g.gain.setTargetAtTime(d.ar>=0?.004:w*.007+(d.freio?.024:0),t,.044);
  ruido.b.playbackRate.setTargetAtTime(.5+w*.058,t,.094);ruido.low.frequency.setTargetAtTime(185+w*37+(d.freio?1960:0),t,.071)
 }
 function estalo(forte){
  if(!ac||muted)return;
  for(let j=0;j<2;j++){
   const t=ac.currentTime+j*.034,b=ac.createOscillator(),g=ac.createGain();
   b.type='triangle';b.frequency.setValueAtTime(j?225:573,t);b.frequency.exponentialRampToValueAtTime(j?46:112,t+.088);
   g.gain.setValueAtTime(forte?.18:.088,t);g.gain.exponentialRampToValueAtTime(.0001,t+.094);
   b.connect(g);g.connect(ac.destination);b.start(t);b.stop(t+.1)
  }
 }
 const emJogo=()=>f.modo==='livre'||f.modo==='pista';
 function icones(){
  g('Area').inert=f.pausa;g('Parado').hidden=!f.pausa;
  g('Cam').hidden=!emJogo();g('Cam').ariaLabel='Câmera '+(f.cam+1)+' de 3';
  g('Som').innerHTML=icon(muted?'mute':'sound');g('Luz').innerHTML=icon(noite?'moon':'sun');
  g('Pausa').hidden=['capa','fim','replay'].includes(f.modo);g('Sair').hidden=!g('Pausa').hidden;
  rodas()
 }
 function tela(modo,corpo='',hud=''){
  f.modo=modo;f.anim=0;limparEntrada();
  raiz().dataset.modo=modo;
  const el=g('Ficha');el.hidden=!corpo;el.innerHTML=corpo;el.scrollTop=0;
  g('HUD').innerHTML=hud;icones();(corpo?el:raiz()).focus({preventScroll:true})
 }
 function capa(){
  const i=f.i;f.d=v.criar(i);cena53.preparar(estilo,f.d);
  tela('capa',titulo('COSTA CLARA　 /　 LONGBOARD','Skate de Rua')+
   '<p>Acerte as quatro rampas e resolva o caso de energia. Escolha uma manobra quando os botões ficarem verdes.</p>'+
   '<div class="sk53Escolha">'+btn('Ant','‹')+'<div><small>TRECHO 0'+(i+1)+'　/　04</small><b>'+v.etapas[i][0]+'</b>'+pista53[i].titulo+
   '</div>'+btn('Prox','›')+'</div><div class="sk53Nota"><b>'+estrelas(nota[i])+'</b>　'+recorde[i]+' pts　 /　200 m</div>'+
   '<div class="sk53Linha">'+btn('Largar','Largar　<kbd>Espaço</kbd>','sk53Prim')+btn('Livre','Passeio livre')+'</div>'+
   '<div class="sk53Linha">'+btn('Guia','')+btn('Roupa','')+'</div><small id="sk53Como"></small>');
  on('Ant',()=>{f.i=(i+3)%4;capa()});on('Prox',()=>{f.i=(i+1)%4;capa()});
  g('Ant').ariaLabel='Trecho anterior';g('Prox').ariaLabel='Próximo trecho';
  on('Largar',()=>rodar(false));on('Livre',()=>rodar(true));
  on('Guia',()=>{f.guia=!f.guia;dicas()});
  on('Roupa',()=>{estilo=(estilo+1)%(nivel()+1);salvar();cena53.estilo(estilo);dicas()});dicas()
 }
 function dicas(){
  g('Guia').textContent='Guia '+(f.guia?'ligado':'desligado');g('Guia').ariaPressed=String(f.guia);
  g('Roupa').innerHTML='<i data-estilo="'+estilo+'"></i>'+roupas[estilo]+(nivel()?' ›':'');g('Roupa').disabled=!nivel();
  g('Como').textContent=(f.guia?'O guia alinha a prancha. Você escolhe as manobras.':'A e D direcionam. W acelera e S reduz.')+
   (nivel()===3?' Todos os visuais liberados.':' Visual novo com estrela em '+meta[nivel()+1]+(nivel()?' trechos diferentes.':' trecho.'))
 }
 function rodar(livre){
  const inicio=v.pista(player.x,player.z)?player:v.pos(f.i,0);
  f.d=v.criar(livre?-1:f.i,!livre&&f.guia,inicio);f.erros=0;f.parte=0;f.aviso=0;f.cam=0;f.orbita=0;f.az=0;
  cena53.preparar(estilo,f.d);
  f.reg=replay53.criar(estilo);f.replay=null;
  const dir=(k,label)=>btn(k,label,'sk53Seta');
  tela(livre?'livre':'pista','',
   '<div id="sk53Painel"><div><b id="sk53Pts"></b><small id="sk53Stats"></small></div>'+
   (livre?btn('Pistas','Circuito ↗'):'<div id="sk53Passos"><i></i><i></i><i></i><i></i></div>')+
   '<div><b id="sk53Kmh"></b><small id="sk53Dist"></small></div></div>'+
   (livre?'<canvas id="sk53Mapa" width="250" height="290" aria-label="Ruas e largadas"></canvas>'+btn('Entrar',''):'<div id="sk53Alvo"></div>')+
   '<div id="sk53Msg" role="status"></div>'+
   '<div id="sk53Comandos"><div id="sk53Dir">'+dir('Esq','‹')+dir('DirT','›')+'</div>'+
   '<div id="sk53Truques">'+[1,2,3].map((k,j)=>btn('T'+k,v.manobras[k]+' <kbd>'+['Espaço','Z','X'][j]+'</kbd>')).join('')+
   '</div><div id="sk53Gas">'+dir('Freio','↓')+dir('Acel','↑')+'</div>');
  g('Dir').hidden=f.d.guia;
  on('Pistas',capa);on('Entrar',()=>{if(f.perto>=0){f.i=f.perto;rodar(false)}});
  for(let k=1;k<=3;k++)on('T'+k,()=>manobra(k));
  for(const [id,k,txt] of [['Esq','A','Esquerda'],['DirT','D','Direita'],['Freio','S','Frear'],['Acel','W','Acelerar']]){
   const b=g(id);b.ariaLabel=txt;
   b.onpointerdown=e=>{e.preventDefault();b.setPointerCapture(e.pointerId);dedos.set(e.pointerId,k)}
  }
  mensagem(livre?'W acelera　·　A / D viram　·　S freia':f.guia?'Guia ligado　 /　 Prepare o salto':'Siga a rampa　 /　 A e D',1.75);painel(0)
 }
 function mensagem(t,dur=1.16){
  f.aviso=dur;if(!g('Msg'))return;
  g('Msg').hidden=false;g('Msg').textContent=t
 }
 function manobra(k){
  if(!emJogo()||f.pausa)return;
  if(!v.saltar(f.d,k)){
   if(f.d.ar<0)mensagem('Espere os botões ficarem verdes',.85);
   return
  }
  if(f.d.livre){estalo(false);mensagem(v.manobras[k],.78)}
  else mensagem(v.manobras[k]+'　 /　 preparado',.7)
 }
 const ativo=k=>teclas.has(k)||[...dedos.values()].includes(k);
 function mover(dt){
  const d=f.d,ant=d.alvo,ar=d.ar,pts=d.pontos,foi=d.bateu;
  const giro=+ativo('A')-ativo('D'),gas=+ativo('W')-ativo('S');
  v.avancar(d,dt*(d.ar>=0&&d.truque&&!d.livre&&!movimentoSuave.matches?.68:1),giro,gas);
  replay53.registrar(f.reg,d,d.alvo!==ant);
  f.orbita=mix(f.orbita,d.truque&&d.ar>=0&&!d.livre?Math.sin(d.ar*PI):0,1-Math.exp(-dt*9));
  if(d.alvo!==ant){
   const a=d.rampas[ant];
   if(a.salto>0){
    mensagem(v.manobras[a.salto]+'　 +'+a.valor+' pts'+(d.combo>1?'　·　Combo ×'+d.combo:''),1.47);cena53.festa(d,f.t)
   }else mensagem(d.ar>=0?'Ollie　 /　 Escolha ao acender':'Passou ao lado',1.3);
   if(d.ar>=0)estalo(false)
  }
  if(ar>=0&&d.ar<0){
   estalo(true);
   if(d.livre&&d.pontos>pts){mensagem('+'+(d.pontos-pts)+' pts　·　Combo ×'+d.combo);cena53.festa(d,f.t)}
  }
  if(d.bateu&&!foi)mensagem('Vire para voltar ao asfalto');
  if(d.concluiu){
   cena53.festa(d,f.t);bip(true);tela('chegou','','<div class="sk53Chegou">'+d.acertos+' / 4 manobras　·　'+d.pontos+' pts</div>')
  }
 }
 function mapa(){
  const d=f.d,cv=g('Mapa'),c=cv.getContext('2d');
  c.clearRect(0,0,250,290);c.save();c.translate(125+200*.42,145);c.scale(.42,.42);
  c.lineWidth=17;c.strokeStyle='#52617a';c.lineCap='round';c.beginPath();
  for(let x=-400;x<=0;x+=100){c.moveTo(x,-300);c.lineTo(x,300)}
  for(let z=-300;z<=300;z+=100){c.moveTo(-400,z);c.lineTo(0,z)}
  c.stroke();f.perto=-1;
  for(let i=0;i<4;i++){
   const [,x,z]=v.etapas[i];c.beginPath();c.arc(x,z,22,0,TAU);c.fillStyle=nota[i]?'#35ebcd':'#ff6391';c.fill();
   c.fillStyle='#121b2d';c.textAlign='center';c.font='bold 32px Arial';c.fillText(i+1,x,z+11);
   if(Math.hypot(x-d.x,z-d.z)<19)f.perto=i
  }
  c.translate(d.x,d.z);c.rotate(-d.yaw);c.beginPath();c.moveTo(0,-34);c.lineTo(24,26);c.lineTo(0,17);c.lineTo(-24,26);c.closePath();
  c.fillStyle='#dcff42';c.strokeStyle='#101828';c.lineWidth=6;c.stroke();c.fill();c.restore();
  const b=g('Entrar');b.hidden=f.perto<0;
  if(!b.hidden)b.textContent='E　 /　 Largar · '+v.etapas[f.perto][0]
 }
 function painel(dt){
  const d=f.d,prox=d.rampas[d.alvo];
  f.aviso-=dt;g('Msg').hidden=f.aviso<=0;
  g('Pts').textContent=d.pontos+' pts';
  g('Kmh').textContent=Math.round(3.6*Math.abs(d.v))+' km/h';
  g('Stats').textContent=d.livre?'Melhor combo ×'+d.maior:d.acertos+' / 4 manobras';
  g('Dist').textContent=d.livre?'Passeio livre':Math.ceil(200-d.s)+' m até o fim';
  const pronta=d.livre?d.ar<0:v.janela(d);
  g('Truques').classList.toggle('pronto',pronta);
  for(let i=1;i<=3;i++)g('T'+i).classList.toggle('feito',d.fila===i||d.ar>=0&&d.truque===i);
  for(const [id,k] of [['Esq','A'],['DirT','D'],['Freio','S'],['Acel','W']])g(id).classList.toggle('feito',ativo(k));
  if(d.livre){mapa();return}
  for(const [i,a] of d.rampas.entries())g('Passos').children[i].className=a.salto<0?i===d.alvo?'agora':'':a.salto?'sim':'nao';
  const b=g('Alvo');
  b.hidden=!prox||!f.proj||d.ar>=0||f.cam===2&&prox.s-d.s>38;
  if(!b.hidden){
   const erro=prox.l-d.l,fora=Math.abs(erro)>v.alcance;
   b.className=fora?'fora':pronta?'acesa':'';
   b.textContent=fora?(erro>0?'Direita　▶':'◀　Esquerda'):pronta?(d.fila?'Na linha!':'Manobra agora!'):Math.ceil(prox.s-d.s)+' m';
   b.style.left=clamp(100*f.proj.x,24,76)+'%';b.style.top=clamp(100*f.proj.y-14,26,43)+'%'
  }
 }
 function perguntar(){
  const p=pista53[f.i],et=p.etapas[f.parte];
  tela('pergunta',titulo('CASO DE TREINO　 /　 '+(f.parte?'02　 CÁLCULO':'01　 CONCEITO'),p.titulo)+
   '<p>'+et.pergunta+'</p>'+et.op.map((a,j)=>btn('Op'+j,'<b>'+'ABC'[j]+'</b><span>'+a+'</span>','sk53Op')).join('')+
   '<small>Dados do exercício. Sem limite de tempo.</small>');
  et.op.forEach((a,j)=>on('Op'+j,()=>responder(j)))
 }
 function responder(j){
  if(f.modo!=='pergunta')return;
  const p=pista53[f.i],et=p.etapas[f.parte],certo=et.certa===j;
  if(!certo)f.erros++;
  tela('explica',titulo('REVISÃO　 /　 '+p.titulo,certo?'Muito bem!':'Tente de novo')+
   '<div class="sk53Resposta">'+et.op[j]+'</div><p>'+et.explicacoes[j]+'</p>'+
   btn('Avancar',certo?f.parte?'Ver resultado':'Fazer a conta':'Rever a pergunta','sk53Prim')+
   btn('Dados','Reler dados')+'<p id="sk53Rever" hidden></p>');
  on('Dados',()=>{const r=g('Rever');r.hidden=!r.hidden;r.textContent=et.pergunta;if(!r.hidden)g('Ficha').scrollTop=g('Ficha').scrollHeight});
  on('Avancar',()=>{if(certo)f.parte++;if(f.parte===2)resultado();else perguntar()});
  if(certo)bip()
 }
 function filme(){
  if(!f.reg.saltos.length)return;
  f.replay=replay53.criarLeitor(f.reg);cena53.preparar(f.reg.estilo,f.d);
  tela('replay','','<div id="sk53Arrastar"></div><div id="sk53Filme">'+
   '<small>REPLAY　 /　 ARRASTE PARA GIRAR</small><b id="sk53Nome"></b>'+
   '<input id="sk53Tempo" aria-label="Posição da manobra" type="range" min="0" max="1000" value="0">'+
   '<div>'+btn('Menos','‹')+btn('Play','Pausar')+btn('Mais','›')+btn('Frente','Centralizar')+btn('Ret','Voltar','sk53Prim')+'</div></div>');
  g('Sair').ariaLabel=g('Sair').title='Voltar ao resultado';
  replay53.apontar(f.replay);on('Ret',voltarFilme);
  replay53.mostrar(f,0)
 }
 function voltarFilme(){
  g('Sair').ariaLabel=g('Sair').title='Voltar à cidade';
  f.replay=null;cena53.preparar(estilo,f.d);mostrarResultado()
 }
 function resultado(){
  const i=f.i,d=f.d,n=v.estrelas(d,f.parte,f.erros),ant=nivel();
  nota[i]=Math.max(n,nota[i]);recorde[i]=Math.max(recorde[i],d.pontos);
  const novo=nivel()>ant;if(novo){estilo=nivel();cena53.estilo(estilo)}
  f.premio={n,novo};salvar();bip(true);mostrarResultado()
 }
 function mostrarResultado(){
  const i=f.i,d=f.d,{n,novo}=f.premio;
  const id=pista53[i].id;
  const dica=n===0?'Caso resolvido. Para ganhar a primeira estrela, repita o trecho e faça uma manobra na rampa.':n===1?'Acerte três rampas para ganhar a segunda estrela. Varie as manobras para somar mais pontos.':n<3?'Para três estrelas, use as três manobras em quatro rampas sem guia e acerte as duas perguntas de primeira.':'Todas as manobras e dois acertos de primeira!';
  tela('fim',titulo('CHEGADA　 /　 '+v.etapas[i][0],novo?'Visual '+roupas[estilo]:n?'Trecho concluído':'Caso resolvido')+
   '<div class="sk53Nota"><b>'+estrelas(n)+'</b>　'+d.pontos+' pts</div>'+
   '<small>'+d.acertos+' / 4 manobras　·　Combo ×'+d.maior+'　·　2 / 2 respostas</small>'+
   '<p>'+dica+'</p><small>'+(grava?'Melhores marcas　'+estrelas(nota[i])+'　 /　'+recorde[i]+' pts':'Sem gravação. O progresso vale nesta sessão.')+'</small>'+
   (f.reg.saltos.length?btn('ReverSalto','▶　Rever manobras em câmera lenta'):'')+
   btn('Avancar',nota.every(Boolean)?'Voltar aos trechos':'Próximo trecho　→','sk53Prim')+
   '<div class="sk53Linha">'+btn('Repetir','Repetir')+btn('Estudar','Resolver '+id)+'</div>');
  on('ReverSalto',filme);on('Estudar',()=>sair(id));on('Repetir',()=>rodar(false));
  on('Avancar',()=>{const outro=[1,2,3].map(k=>(k+i)%4).find(j=>!nota[j]);f.i=outro??(i+1)%4;capa()})
 }
 function suspender(){
  if(f?.replay){f.replay.rodando=false;return}
  if(!f||f.pausa||g('Pausa').hidden)return;
  f.pausa=true;limparEntrada();icones();g('Voltar').focus({preventScroll:true})
 }
 function retomar(){
  f.pausa=false;limparEntrada();icones();last=performance.now();
  (g('Ficha').hidden?raiz():g('Ficha')).focus({preventScroll:true})
 }
 function esc(){if(f.replay)voltarFilme();else if(f.pausa)retomar();else if(g('Pausa').hidden)sair();else suspender()}
 const mapaTecla={KeyW:'W',ArrowUp:'W',KeyS:'S',ArrowDown:'S',KeyA:'A',ArrowLeft:'A',KeyD:'D',ArrowRight:'D'};
 function soltar(e){teclas.delete(mapaTecla[e.code])}
 function tecla(e){
  const k=e.code,ok=k==='Space'||k==='Enter',r=e.repeat;
  if(f.replay&&e.target===g('Tempo')&&['ArrowLeft','ArrowRight','ArrowDown','ArrowUp','Home','End','PageDown','PageUp'].includes(k))return;
  if(k==='Tab'||ok&&!r&&e.target instanceof HTMLButtonElement&&e.target.matches(':focus-visible'))return;
  e.preventDefault();
  if(k==='Escape'){if(!r)esc();return}
  if(f.pausa)return;
  if(!g('Ficha').hidden&&['ArrowUp','ArrowDown','PageUp','PageDown','Home','End'].includes(k)){
   const a=g('Ficha');a.scrollTop+=({ArrowUp:-40,ArrowDown:40,PageUp:-a.clientHeight*.8,PageDown:a.clientHeight*.8,Home:-a.scrollHeight,End:a.scrollHeight})[k];return
  }
  if(f.replay&&['ArrowRight','ArrowLeft','ArrowUp','ArrowDown'].includes(k)){
   const a=f.replay;
   if(k==='ArrowLeft'||k==='ArrowRight')a.angulo+=k==='ArrowLeft'?-.14:.14;
   else a.alto=clamp(a.alto+(k==='ArrowUp'?.12:-.12),-.83,2.45);
   return
  }
  if(r)return;
  if(k==='KeyL')g('Luz').click();else if(k==='KeyV')g('Som').click();
  else if(f.replay){
   if(ok)g('Play').click();else if(k==='KeyA')g('Menos').click();else if(k==='KeyD')g('Mais').click();else if(k==='KeyC')g('Frente').click()
  }else if(f.modo==='fim'&&k==='KeyR')g('ReverSalto')?.click();
  else if(emJogo()){
   if(mapaTecla[k])teclas.add(mapaTecla[k]);
   if(k==='KeyC')g('Cam').click();
   if(k==='Space'||k==='Digit1')manobra(1);
   if(k==='KeyZ'||k==='Digit2')manobra(2);
   if(k==='KeyX'||k==='Digit3')manobra(3);
   if(k==='KeyE'&&f.d.livre&&f.perto>=0)g('Entrar').click()
  }else if(f.modo==='capa'){
   if(ok)rodar(false);else if(k==='KeyG')g('Guia').click();else if(k==='KeyF')rodar(true);
   else if(mapaTecla[k]==='A')g('Ant').click();else if(mapaTecla[k]==='D')g('Prox').click()
  }else if(f.modo==='pergunta'){
   const i=['KeyA','KeyB','KeyC','Digit1','Digit2','Digit3'].indexOf(k);
   if(i>=0)responder(i%3)
  }else if(ok)g('Avancar')?.click()
 }
 function quadro(now){
  const delta=now-last,dt=clamp(delta/1000,0,.085);last=now;
  if(!f||document.hidden)return;
  qualidadeOrla.amostra(!f.pausa&&emJogo()?delta:0);
  if(camera.aspect!==innerWidth/innerHeight)resize();
  if(f.pausa&&innerWidth===f.w&&innerHeight===f.h)return;
  f.w=innerWidth;f.h=innerHeight;
  if(f.replay)return replay53.mostrar(f,dt);
  if(!f.pausa){
   f.anim+=dt;f.t+=dt;elapsed+=dt;
   if(emJogo())mover(dt);
   else if(f.modo==='chegou'&&f.anim>.86)perguntar();
   calcada(dt,elapsed)
  }
  rodas();cena53.render(f,dt);if(emJogo())painel(dt)
 }
 return {montar,entrar,permitido,quadro,tecla,soltar,suspender,get ativa(){return !!f}}
})();
