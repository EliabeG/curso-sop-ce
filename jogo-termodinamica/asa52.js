'use strict';
// Treino independente. O único caminho para responder ao item escolhido é o Plantão.
const asa52=(()=>{
 const g=k=>$('a52'+k),raiz=()=>$('asa52'),lista=()=>plantao.todos;
 const chave='orla.asa52.v1',marcas=new Map(),peles=['Brasa','Lagoa','Pitaya','Solar'];
 const teclas=new Set(),dedos=new Map();
 const medalha=n=>'★'.repeat(n)+'☆'.repeat(3-n);
 const bot=(k,t,cl='')=>'<button id="a52'+k+'" class="'+cl+'">'+t+'</button>';
 const on=(k,fn)=>{if(g(k))g(k).onclick=fn};
 const titulo=(k,t,cl='')=>'<div class="a52Sup">'+k+'</div><h2 class="'+cl+'">'+t+'</h2>';
 let f=null,estilo=0,armazenou=true,sopro=null;
 const nivel=()=>marcas.size>=10?3:marcas.size>=4?2:marcas.size?1:0;
 try{
  const a=JSON.parse(localStorage.getItem(chave));
  for(const q of lista())if([1,2,3].includes(a?.melhor?.[q.id]))marcas.set(q.id,a.melhor[q.id]);
  if(Number.isInteger(a?.estilo)&&a.estilo>=0&&a.estilo<=nivel())estilo=a.estilo
 }catch{armazenou=false}
 function salvar(){
  try{localStorage.setItem(chave,JSON.stringify({estilo,melhor:Object.fromEntries(marcas)}));armazenou=true}catch{armazenou=false}
 }
 function disponivel(id){
  return !f&&drone43.disponivel(id)&&!postalOrla.destino()&&!traco51.destino()&&
   !salto48.ativa&&!rota46.ativa&&!costa44.ativa&&!polar50.ativa&&!traco51.ativa&&!drone43.ativa&&!doca32.ativa&&
   (!plantao.temRota||plantao.fotoAtlas().atual===id)
 }
 function montar(){
  $('goAsa52').onclick=()=>{iniciar();entrar()};
  raiz().oncancel=ev=>{ev.preventDefault();suspender()};
  raiz().onpointerup=raiz().onlostpointercapture=raiz().onpointercancel=e=>dedos.delete(e.pointerId)
 }
 function limparAsa(){
  teclas.clear();dedos.clear();limpar()
 }
 function entrar(id){
  if(f)return;
  if(plantao.emProva)return plantao.resumirProva();
  if(roteiro25.dados().atual())return atlas25.abrirMapa(0,'turnos');
  const a=plantao.fotoAtlas(),q=lista().find(q=>q.id===(id||a.atual||a.sugestao));
  if(!q||!disponivel(q.id)){aviso('Conclua o percurso em andamento para saltar.');return}
  central30.fim();if(panel.open)fechar();
  fecharCena();limparAsa();silenciar();
  f={t:0,anterior:camera.clone(),noite,tempo:climaOrla.recuo(),nevoa:scene.fog.density,
   hud:$('hud').hidden,vidro:$('glass').hidden,ocultos:[zona,...arrows].filter(a=>a.visible),
   pausa:false,fixo:plantao.temRota,visao:0,ajuda:false};
  f.ocultos.forEach(a=>a.visible=false);volta27.limparGuia();hidro28.ocultar();cabineOrla.atualizar(false,0);
  $('hud').hidden=$('glass').hidden=true;
  climaOrla.definir(false,true);scene.fog.density=.00165;
  raiz().showModal();document.body.classList.add('emAsa52');
  raiz().innerHTML='<div id="a52Area"><header id="a52Topo">'+bot('Sair',icon('close'))+
   '<span><svg viewBox="0 0 44 24" aria-hidden="true"><path d="M1 1 18 7 22 14 26 7 43 1 33 14 26 16 22 23 18 16 11 14Z"/></svg> ASA <i>LIVRE</i></span><nav>'+
   bot('Luz',icon('sun'))+bot('Som',icon('mute'))+bot('Cam',icon('camera'))+bot('Pausa',icon('pause'))+'</nav></header>'+
   '<div id="a52Livre"></div><section id="a52Ficha" tabindex="-1"></section><div id="a52Hud"></div></div>'+
   '<div id="a52Parado" hidden><div>'+titulo('ASA LIVRE','Voo em pausa')+bot('Voltar','Continuar','a52Prim')+bot('Repetir','Recomeçar voo')+bot('Rua','Voltar à cidade')+'</div></div>';
  for(const [k,t] of Object.entries({Sair:'Voltar à cidade',Pausa:'Pausar',Cam:'Trocar câmera · C',Som:'Alternar som · V',Luz:'Trocar horário · L'})){
   g(k).title=t;g(k).ariaLabel=t
  }
  on('Sair',()=>sair());on('Pausa',suspender);on('Voltar',retomar);
  on('Repetir',()=>{retomar();base(f.q)});on('Rua',()=>sair());
  on('Luz',()=>{mudarLuz();icones()});on('Som',()=>{som();icones()});
  on('Cam',()=>{f.visao=(f.visao+1)%3;icones()});base(q);
  last=performance.now();quadro(last)
 }
 function sair(questao=false){
  if(!f)return;
  const a=f;f=null;limparAsa();calar();silenciar();vista52.fechar();
  raiz().close();raiz().replaceChildren();document.body.classList.remove('emAsa52');
  if(a.noite!==noite)mudarLuz();
  a.tempo();scene.fog.density=a.nevoa;
  camera.copy(a.anterior);if(camera.aspect!==innerWidth/innerHeight)resize();camera.updateMatrixWorld();
  $('hud').hidden=a.hud;$('glass').hidden=a.vidro;a.ocultos.forEach(o=>o.visible=true);
  last=performance.now();lastHud=-1;icons();hud();atualizarMundo(elapsed);
  if(questao)plantao.visitarAtlas(a.q.id,'questao')
 }
 function calar(){
  if(!sopro)return;
  sopro.g.gain.setTargetAtTime(0,ac.currentTime,.04);sopro.ruido.stop(ac.currentTime+.21);sopro=null
 }
 function vento(){
  if(!ac||muted||!f||f.pausa||!['voo','desvio','volta'].includes(f.modo)){calar();return}
  if(!sopro){
   const ruido=ac.createBufferSource(),g=ac.createGain(),filtro=ac.createBiquadFilter();
   const b=ac.createBuffer(1,ac.sampleRate*2,ac.sampleRate),a=b.getChannelData(0);
   for(let i=0;i<a.length;i++)a[i]=Math.random()*2-1;
   ruido.buffer=b;ruido.loop=true;filtro.type='bandpass';filtro.Q.value=.55;
   ruido.connect(filtro);filtro.connect(g);g.connect(ac.destination);g.gain.value=0;ruido.start();
   sopro={ruido,g,filtro}
  }
  const d=f.d;sopro.g.gain.setTargetAtTime(.016+d.vf*.0019,ac.currentTime,.12);
  sopro.filtro.frequency.setTargetAtTime(155+14*d.vf+Math.abs(d.lat)*14+(d.booster>0?325:0),ac.currentTime,.09)
 }
 function icones(){
  const voa=f.modo==='voo';
  g('Cam').hidden=!voa;
  g('Som').innerHTML=icon(muted?'mute':'sound');g('Luz').innerHTML=icon(noite?'moon':'sun');
  g('Cam').setAttribute('aria-label','Trocar câmera · '+(f.visao+1)+' de 3');
  g('Pausa').hidden=f.modo==='base'||f.modo==='fim';g('Sair').hidden=!g('Pausa').hidden;
  g('Area').inert=f.pausa;g('Parado').hidden=!f.pausa;vento()
 }
 function mostrar(m,html='',hud=''){
  f.modo=m;f.anim=0;limparAsa();
  raiz().dataset.modo=m;
  const t=g('Ficha');t.hidden=!html;t.innerHTML=html;t.scrollTop=0;
  g('Hud').innerHTML=hud;
  icones();(html?t:raiz()).focus({preventScroll:true})
 }
 function base(q){
  const d=percurso52.criar(q,lista()),a=decisao52.criar(q,lista());
  Object.assign(f,{q,d,a,dica:false,visao:0,brilho:0});
  vista52.instalar(d);vista52.estilo(estilo);
  const i=lista().indexOf(q),n=marcas.get(q.id)||0;
  mostrar('base',titulo('SALTO　 /　 '+q.id,'Asa Livre','a52Hero')+
   '<p>Plane sobre Costa Clara e atravesse 7 arcos. Na bifurcação, faça a conta e escolha um lado.</p>'+
   '<div class="a52Rota">'+(f.fixo?'':bot('Antes','‹'))+'<div><b>'+q.posto.nome+'</b><small>'+a.titulo+'</small></div>'+(f.fixo?'':bot('Depois','›'))+'</div>'+
   '<div class="a52Score"><b>'+medalha(n)+'</b> '+marcas.size+' / 197 voos　·　'+d.total+' m</div>'+
   '<div class="a52Fila">'+bot('Lancar','Saltar　<kbd>Espaço</kbd>','a52Prim')+bot('Guia','')+'</div>'+
   '<div class="a52Fila">'+bot('Cor','')+bot('Estudo','Abrir '+q.id)+'</div>'+
   '<small id="a52Teclas"></small>');
  const mudar=j=>base(lista()[(i+j+lista().length)%lista().length]);
  on('Antes',()=>mudar(-1));on('Depois',()=>mudar(1));
  if(!f.fixo){g('Antes').ariaLabel='Voo anterior';g('Depois').ariaLabel='Voo seguinte'}
  on('Lancar',saltar);on('Estudo',()=>sair(true));
  on('Guia',()=>{f.ajuda=!f.ajuda;infoBase()});
  on('Cor',()=>{estilo=(estilo+1)%(nivel()+1);salvar();vista52.estilo(estilo);infoBase()});
  infoBase()
 }
 function infoBase(){
  g('Guia').textContent='Guia '+(f.ajuda?'ligado':'desligado');g('Guia').ariaPressed=String(f.ajuda);
  g('Cor').innerHTML='<i data-cor="'+estilo+'"></i>'+peles[estilo]+(nivel()?'　›':'');
  g('Cor').disabled=!nivel();g('Cor').title=nivel()?'Trocar traje':'Conclua o primeiro voo para trocar de traje.';
  g('Teclas').textContent=(f.ajuda?'O guia alinha os arcos. Você escolhe a resposta.':'A e D para virar ou use as setas na tela. W acelera e S reduz.')+' '+(nivel()<3?'Traje novo com '+[1,4,10][nivel()]+' '+(nivel()?'voos distintos.':'voo.'):'Todos os trajes liberados.')
 }
 function saltar(){
  f.d.piloto=f.ajuda;
  if(!ac&&muted)som();
  corrida();bip()
 }
 function acao(k){
  return teclas.has(k)||[...dedos.values()].includes(k)
 }
 function corrida(){
  mostrar('voo','','<div id="a52Painel"><div><b id="a52Quantia"></b><small>'+f.q.id+'　/　'+f.q.posto.nome+'</small></div>'+
   '<div id="a52Passos"></div><div><b id="a52Kmh"></b><small id="a52Alt"></small></div></div>'+
   '<div id="a52Alvo"></div><div id="a52Msg" role="status"></div>'+
   '<div id="a52Stick">'+bot('Esq','‹')+bot('Dir','›')+bot('Freio','↓')+bot('Dive','↑')+'</div>');
  for(const [id,k,txt] of [['Esq','E','Virar à esquerda'],['Dir','D','Virar à direita'],['Dive','W','Mergulhar'],['Freio','S','Desacelerar']]){
   const b=g(id);b.ariaLabel=txt;b.disabled=f.ajuda;
   b.onpointerdown=e=>{if(b.disabled)return;e.preventDefault();b.setPointerCapture(e.pointerId);dedos.set(e.pointerId,k)}
  }
  g('Passos').innerHTML=f.d.arcos.map(()=>'<i></i>').join('');
  avisoVoo(f.ajuda?'Guia de voo ligado':'Siga o arco aceso　 /　 ←　→',1.8)
 }
 function avisoVoo(s,dur=1.1){
  const alvo=g('Msg');if(alvo){alvo.textContent=s;alvo.hidden=false;f.brilho=dur}
 }
 function precisao(){
  const d=f.d,o=d.ultimo;
  if(o.estado===1){
   vista52.premio(d,f.t);bip(d.combo===3||d.combo===7);
   avisoVoo((o.centro?'No centro!':'Impulso!')+(d.combo>1?'　 ×'+d.combo:''))
  }else avisoVoo('Passou ao lado · Tente o próximo')
 }
 function leitura(){
  const {q,a,d}=f;
  const b=(k,i)=>bot(k,(i?'D　':'A　')+a.op[i]+(i?'　→':'　←'),i?'a52D':'a52E');
  mostrar('ler',titulo('BIFURCAÇÃO　 /　 '+q.id+'　·　SEM TEMPO LIMITE',a.titulo)+
   '<p>'+a.pergunta+'</p><div class="a52Dupla">'+b('A',0)+b('D',1)+'</div>'+
   '<small>Escolha o arco com o valor correto. O traje faz a curva.</small>'+
   bot('Pista','Ver pista','a52Pista')+'<p id="a52Regra" hidden></p>',
   a.op.map((op,i)=>'<button id="a52Arco'+i+'" class="a52Arco '+(i?'a52D':'a52E')+'">'+op+'</button>').join(''));
  for(const k of ['A','D']){const i=+(k==='D');on(k,()=>escolher(i));on('Arco'+i,()=>escolher(i))}
  on('Pista',()=>{f.dica=true;g('Pista').hidden=true;g('Regra').hidden=false;g('Regra').textContent=a.regra;g('Ficha').scrollTop=g('Ficha').scrollHeight});
  if(f.dica)g('Pista').click()
 }
 function escolher(i){
  if(percurso52.decidir(f.d,i)){
   mostrar('desvio','','<div class="a52Voa">'+(i?'Direita':'Esquerda')+'　 /　 '+f.a.op[i]+'</div>');bip()
  }
 }
 function conferir(){
  const {d,a}=f,ok=d.escolheu===a.certa;
  mostrar('conta',titulo('CÁLCULO DE BORDO　 /　 '+f.q.id,ok?'Impulso liberado':'Reveja a conta')+
   '<p class="a52Conta">'+a.solucao+'</p><small>Sua escolha　·　'+a.op[d.escolheu]+'</small>'+
   '<div class="a52Fila">'+bot('Confirmar',ok?'Voltar ao voo':'Refazer a curva','a52Prim')+
    bot('Dados','Reler dados')+'</div><p id="a52Rever" hidden></p>',
   a.op.map((op,i)=>'<span id="a52Arco'+i+'" class="a52Arco '+(i===a.certa?'a52E':'a52Err')+'">'+(i===a.certa?'✓　':'×　')+op+'</span>').join(''));
  on('Dados',()=>{const r=g('Rever');r.hidden=!r.hidden;r.textContent=a.pergunta;if(!r.hidden)g('Ficha').scrollTop=g('Ficha').scrollHeight});
  on('Confirmar',()=>{
   percurso52.confirmar(d,ok);vista52.reiniciar();
   if(!ok){leitura();return}
   mostrar('volta','','<div class="a52Voa">Impulso　 /　 + velocidade</div>');vista52.premio(d,f.t)
  });
  bip(ok)
 }
 function fim(){
  const {d,q}=f,antes=nivel(),n=percurso52.medalhas(d,f.dica);
  const nota=Math.max(marcas.get(q.id)||0,n);
  marcas.set(q.id,nota);
  if(nivel()>antes){estilo=nivel();vista52.estilo(estilo)}
  salvar();bip(true);
  const texto=n===3?'Sete arcos e cálculo de primeira, sem guia ou pista.':
   n===2?'Para três estrelas, cruze os sete arcos e acerte de primeira, sem guia ou pista.':'Cruze pelo menos seis arcos para ganhar a segunda estrela.';
  const novo=nivel()>antes;
  mostrar('fim',titulo('CHEGADA　 /　 '+q.posto.nome,novo?'Traje '+peles[estilo]:'Voo concluído')+
   '<div class="a52Score"><b>'+medalha(n)+'</b> '+d.soma+' / 7 arcos　·　Combo ×'+d.serie+'</div>'+
   '<p>'+(novo?'Novo traje equipado. ':'')+texto+'</p><small>'+q.id+'　·　'+q.titulo+'<br>'+(armazenou?'Melhor voo　'+medalha(nota):'Sem gravação. O progresso vale nesta sessão.')+'</small>'+
   bot('Estudo',q.aberto?'Abrir laudo '+q.id:q.critico?'Abrir estudo '+q.id:'Resolver '+q.id,'a52Prim')+
   '<div class="a52Fila">'+bot('Novo','Repetir salto')+(f.fixo?'':bot('Proximo','Outro voo'))+'</div>');
  on('Estudo',()=>sair(true));on('Novo',()=>base(q));
  on('Proximo',()=>{
   const i=lista().indexOf(q),ordem=[...lista().slice(i+1),...lista().slice(0,i)];
   base(ordem.find(a=>!marcas.has(a.id)&&a.posto.i!==q.posto.i)||ordem.find(a=>!marcas.has(a.id))||ordem[0])
  })
 }
 function suspender(){
  if(!f||f.pausa)return;
  if(f.modo==='base'||f.modo==='fim')return;
  f.pausa=true;limparAsa();icones();g('Voltar').focus({preventScroll:true})
 }
 function retomar(){
  f.pausa=false;limparAsa();icones();last=performance.now();
  (g('Ficha').hidden?raiz():g('Ficha')).focus({preventScroll:true})
 }
 const mapa={ArrowLeft:'E',KeyA:'E',ArrowRight:'D',KeyD:'D',KeyW:'W',ArrowUp:'W',KeyS:'S',ArrowDown:'S'};
 function tecla(e){
  if(!f)return;
  const k=e.code,r=e.repeat,b=e.target instanceof HTMLButtonElement,ok=k==='Space'||k==='Enter';
  if(k==='Tab'||(b&&ok&&e.target.matches(':focus-visible')&&!r))return;
  if(!g('Ficha').hidden&&['ArrowUp','ArrowDown','PageDown','PageUp','Home','End'].includes(k)){
   const t=g('Ficha'),s=t.clientHeight*.8;
   t.scrollTop+=({ArrowUp:-36,ArrowDown:36,PageUp:-s,PageDown:s,End:t.scrollHeight,Home:-t.scrollHeight})[k];
   e.preventDefault();return
  }
  e.preventDefault();
  if(k==='Escape'){
   if(r)return;
   if(f.pausa)retomar();else if(g('Pausa').hidden)sair();else suspender();return
  }
  if(f.pausa)return;
  if(f.modo==='voo'&&mapa[k]){if(!r)teclas.add(mapa[k]);return}
  if(r)return;
  if(k==='KeyV')g('Som').click();else if(k==='KeyL')g('Luz').click();
  else if(k==='KeyC'&&f.modo==='voo')g('Cam').click();
  else if(f.modo==='base'){
   if(ok)saltar();else if(k==='KeyG')g('Guia').click();
   else if(mapa[k]==='E')g('Antes')?.click();else if(mapa[k]==='D')g('Depois')?.click()
  }else if(f.modo==='ler'){
   if(mapa[k]==='E')escolher(0);else if(mapa[k]==='D')escolher(1);else if(k==='KeyH')g('Pista').click()
  }else if(ok&&f.modo==='conta')g('Confirmar').click();
  else if(ok&&f.modo==='fim')g('Estudo').click()
 }
 function soltar(e){teclas.delete(mapa[e.code])}
 function atualizarPainel(dt){
  const d=f.d;
  if(f.modo==='voo'){
   g('Quantia').textContent=d.soma+' / 7　'+(d.combo>1?'×'+d.combo:'ARCOS');
   g('Kmh').textContent=Math.round(d.vf*3.6)+' km/h';
   g('Alt').textContent=Math.round(d.total-d.s)+' m até o fim';
   for(const [i,a] of d.arcos.entries()){
    const el=g('Passos').children[i],s=a.estado>0?'bom':a.estado<0?'perdeu':i===d.alvo?'agora':'';
    if(el.className!==s)el.className=s
   }
   const p=f.ponto,b=g('Alvo'),a=d.arcos[d.alvo];
   b.hidden=!p||!a||!p.frente||a.s-d.s<15||d.alvo===3&&d.escolheu<0;
   if(!b.hidden){
    const des=a.l-d.l,longe=Math.hypot(des,d.h)>a.r-.5;
    const nivelar=longe&&Math.abs(des)<=a.r-.5&&Math.abs(d.h)>2;
    b.textContent=nivelar?(d.h<0?'Solte ↑ / W':'Solte ↓ / S'):
     (longe&&des<0?'◀　':'')+Math.round(a.s-d.s)+' m'+(longe&&des>0?'　▶':'');
    b.classList.toggle('fora',longe);
    b.style.left=clamp(100*p.x,14,86)+'%';b.style.top=clamp(100*p.y-8-360/(a.s-d.s),21,65)+'%'
   }
   f.brilho-=dt;g('Msg').hidden=f.brilho<=0;
   for(const [id,k] of [['Esq','E'],['Dir','D'],['Freio','S'],['Dive','W']])g(id).classList.toggle('usado',acao(k))
  }else if(f.modo==='ler'||f.modo==='conta'){
   f.lados.forEach(({x,y},j)=>{const b=g('Arco'+j);b.style.left=100*x+'%';b.style.top=100*y+'%'})
  }
 }
 function quadro(now){
  const dt=clamp((now-last)/1000,0,.085);last=now;
  if(!f||document.hidden)return;
  if(camera.aspect!==innerWidth/innerHeight)resize();
  if(f.pausa&&f.w===innerWidth&&f.h===innerHeight)return;
  f.w=innerWidth;f.h=innerHeight;
  const d=f.d;
  if(!f.pausa){
   f.t+=dt;f.anim+=dt;elapsed+=dt;
   if(['voo','desvio','volta'].includes(f.modo)){
    const ant=d.alvo;
    percurso52.avancar(d,dt,+acao('D')-acao('E'),+acao('W')-acao('S'));
    if(ant!==d.alvo)precisao();
    if(d.estado==='ler')leitura();
    else if(d.estado==='conferir')conferir();
    else if(d.estado==='fim'){
     f.visao=0;
     mostrar('chegada','','<div class="a52Voa">'+f.q.posto.nome+'　 /　 '+d.soma+' de 7</div>')
    }
    else if(f.modo==='volta'&&d.estado==='voo'){corrida();avisoVoo('Reta final　 /　 4 arcos',1.1)}
   }else if(f.modo==='chegada'&&f.anim>=.95)fim()
  }
  vento();vista52.desenhar(f,dt);atualizarPainel(dt)
 }
 return {montar,entrar,disponivel,tecla,soltar,quadro,suspender,get ativa(){return !!f}}
})();
