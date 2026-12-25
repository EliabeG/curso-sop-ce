'use strict';
// Torra de Ouro · atividade editorial de E1, com coleção própria por navegador.
const torra54=(()=>{
 const B=barista54,raiz=()=>$('torra54'),g=k=>$('cb54'+k);
 const btn=(k,n,c='')=>'<button id="cb54'+k+'" class="'+c+'">'+n+'</button>';
 const on=(k,fn)=>{if(g(k))g(k).onclick=fn};
 const titulo=(frase,n)=>'<small>'+frase+'</small><h2>'+n+'</h2>';
 const linha=(...a)=>'<div class="cb54Linha">'+a.join('')+'</div>';
 const chave='orla.torra54.v1',teclas=new Set(),estrelas=i=>'★'.repeat(i)+'☆'.repeat(3-i);
 let f=null,salva=true,livro=[null,null,null,null];
 try{
  const r=JSON.parse(localStorage.getItem(chave));
  livro=livro.map((_,i)=>B.registro(r?.[i],i))
 }catch{salva=false}
 function guardar(){
  try{localStorage.setItem(chave,JSON.stringify(livro));salva=true}catch{salva=false}
 }
 const manual=()=>movimentoSuave.matches;
 function montar(){
  $('goTorra54').onclick=()=>{iniciar();entrar()};
  raiz().oncancel=e=>{e.preventDefault();esc()};
  raiz().addEventListener('click',e=>{
   const b=e.target.closest('button');
   if(f&&!f.pausa&&e.detail>0&&b&&document.activeElement===b)g('Ficha').focus({preventScroll:true})
  });
  window.addEventListener('resize',()=>{if(f){limparGestos();f.ajustar=true;if(f.modo==='arte')estadoArte()}})
 }
 function perto(){
  const p=engenhariaE1.postos[2];
  return walking&&Math.hypot(player.x-p.porta,player.z-p.z)<3.7&&!plantao.emProva&&!roteiro25.dados().atual()&&permitido()
 }
 function permitido(){return !f&&!skate53.ativa&&skate53.permitido()}
 function entrar(){
  if(f)return;
  if(plantao.emProva)return plantao.resumirProva();
  if(roteiro25.dados().atual())return atlas25.abrirMapa(0,'turnos');
  if(!permitido()){aviso('Termine o percurso atual antes de entrar no Café Brisa.');return}
  if(panel.open)fechar();
  limpar();fecharCena();silenciar();
  f={sala:sala54(),i:Math.max(0,livro.indexOf(null)),t:0,motor:0,nivel:0,giro:0,pausa:false,preciso:manual(),motorSom:null,compasso:0};
  raiz().innerHTML='<div id="cb54Area"><header>'+btn('Sair',icon('close'))+
   '<strong><em>Brisa</em> <span>CAFÉS DA ORLA</span></strong><nav>'+btn('Som',icon('mute'))+btn('Pausa',icon('pause'))+'</nav></header>'+
   '<div id="cb54Palco"></div><section id="cb54Ficha" tabindex="-1"></section></div>'+
   '<div id="cb54PausaTela" hidden><section>'+titulo('CAFÉ BRISA','Pausa')+btn('Voltar','Continuar','cb54Prim')+
   btn('Reiniciar','Recomeçar pedido')+btn('PausaInicio','Trocar pedido')+btn('Cidade','Voltar à cidade')+'</section></div>';
  raiz().showModal();document.body.classList.add('emTorra54');
  for(const [k,n] of Object.entries({Sair:'Voltar à cidade',Som:'Som e música · V',Pausa:'Pausa · Esc'})){
   g(k).ariaLabel=n;g(k).title=n
  }
  on('Pausa',suspender);on('Voltar',retomar);on('Cidade',()=>sair());
  on('Sair',()=>f.modo==='colecao'?capa():sair());
  on('Som',()=>{som();atualizaSom()});on('PausaInicio',()=>{retomar();capa()});
  on('Reiniciar',()=>{retomar();iniciarLote()});
  atualizaSom();capa();last=performance.now();quadro(last)
 }
 function sair(id){
  if(!f)return;
  limparGestos();limpar();pararSom();f.sala.destruir();f=null;
  raiz().close();raiz().replaceChildren();document.body.classList.remove('emTorra54');
  last=performance.now();lastHud=-1;icons();hud();
  if(id)plantao.visitarAtlas(id,'questao')
 }
 function tela(modo,html){
  limparGestos();f.modo=modo;f.giro=0;
  const a=g('Ficha');a.innerHTML=html;a.scrollTop=0;
  raiz().dataset.modo=modo;g('Pausa').hidden=['capa','fim','colecao'].includes(modo);g('Sair').hidden=!g('Pausa').hidden;
  g('Sair').ariaLabel=g('Sair').title=modo==='colecao'?'Voltar aos pedidos':'Voltar à cidade';
  g('Palco').className='';g('Palco').replaceChildren();a.focus({preventScroll:true});f.ajustar=true
 }
 function capa(){
  const i=f.i,[fig,blend,tipo]=B.sabores[i];
  f.motor=.22;f.nivel=.42;f.arte=B.ler(livro[i],i);
  f.sala.trocar(i);pintar();
  const total=livro.filter(Boolean).length;
  tela('capa',titulo('CAFÉ BRISA　 /　 TERMOQUÍMICA','Torra de Ouro')+
   '<p>Ligue o torrador, acerte o ponto dos grãos e desenhe na espuma.</p>'+
   '<div class="cb54Nav">'+btn('Ant','‹')+'<div><small>PEDIDO 0'+(i+1)+' / 04　 ·　 '+calor54[i].id+'</small><h3>'+calor54[i].titulo+'</h3></div>'+btn('Prox','›')+'</div>'+
   '<div class="cb54Detalhes"><span>'+blend+'　·　'+tipo+'　·　'+fig+'</span><b>'+estrelas(livro[i]?.nota||0)+'</b></div>'+
   btn('Abrir','Preparar pedido　→','cb54Prim')+
   (total?btn('Album','Minhas xícaras　 ·　 '+total+' / 4'):'')+
   '<small>Treino autoral　 ·　 E1 Termodinâmica</small>');
  g('Ant').ariaLabel='Pedido anterior';g('Prox').ariaLabel='Próximo pedido';
  on('Ant',()=>trocar(-1));on('Prox',()=>trocar(1));on('Abrir',iniciarLote);
  on('Album',()=>{if(!livro[f.i])f.i=livro.findIndex(Boolean);colecao()})
 }
 function trocar(k){
  const album=f.modo==='colecao';
  do{f.i=(f.i+4+k)%4}while(album&&!livro[f.i]);
  if(album)colecao();else capa()
 }
 function iniciarLote(){
  f.etapa=0;f.erros=0;f.nivel=0;f.motor=0;f.arte=B.desenhar(f.i);f.sala.trocar(f.i);pintar();pergunta()
 }
 function pergunta(){
  const a=calor54[f.i],p=a.etapas[f.etapa];
  tela('pergunta',titulo('PEDIDO 0'+(f.i+1)+'　 /　 '+(f.etapa?'02　 ENERGIA DO LOTE':'01　 PAINEL DO TORRADOR'),a.titulo)+
   '<p>'+p.pergunta+'</p>'+p.op.map((n,j)=>btn('Op'+j,'<b>'+'ABC'[j]+'</b><span>'+n+'</span>','cb54Op')).join('')+
   '<small>Dados do exercício　 ·　 Sem limite de tempo</small>');
  p.op.forEach((_,i)=>on('Op'+i,()=>responder(i)))
 }
 function responder(j){
  if(f.modo!=='pergunta')return;
  const a=calor54[f.i],p=a.etapas[f.etapa],ok=p.certa===j;
  if(!ok)f.erros++;
  else{f.motor=f.etapa?.89:.5;bip()}
  tela('explica',titulo(a.titulo,ok?(f.etapa?'Lote liberado':'Motor ligado'):'Revise a escolha')+
   '<div class="cb54Resp">'+p.op[j]+'</div><p>'+p.explicacoes[j]+'</p>'+
   btn('Avancar',ok?(f.etapa?'Controlar a torra　→':'Calcular a energia　→'):'Tentar de novo','cb54Prim')+
   btn('Dados','Rever enunciado')+'<p id="cb54Rever" hidden></p>');
  on('Dados',()=>{const r=g('Rever');r.hidden=!r.hidden;r.textContent=p.pergunta;if(!r.hidden)g('Ficha').scrollTop=g('Ficha').scrollHeight});
  on('Avancar',()=>{if(ok)f.etapa++;if(f.etapa===2)torra();else pergunta()})
 }
 function torra(){
  f.motor=1;f.nivel=.06;f.d=B.jogo(f.i,f.preciso);
  tela('torra',titulo('LOTE '+B.sabores[f.i][1].toUpperCase()+'　 /　 TORRA '+B.sabores[f.i][2].toUpperCase(),'Acerte o ponto')+
   '<p id="cb54Ajuda"></p><div class="cb54Barra"><i id="cb54Meta"></i><i id="cb54Agulha"></i></div>'+
   '<div id="cb54Msg" role="status">Etapa 1 de 3</div>'+
   '<div class="cb54Linha" id="cb54Ajuste">'+btn('Menos','−')+btn('Ponto','Marcar ponto','cb54Prim')+btn('Mais','+')+'</div>'+
   btn('Preciso','')+'<small>Indicador de jogo　 ·　 Não mede temperatura</small>');
  g('Menos').ariaLabel='Mover para a esquerda';g('Mais').ariaLabel='Mover para a direita';
  on('Ponto',marcar);on('Menos',()=>passo(-1));on('Mais',()=>passo(1));
  on('Preciso',()=>{f.d.manual=f.preciso=!f.preciso;f.d.tempo=(f.d.dial-.04)/.92*B.ritmo(f.i);atualizaTorra()});
  atualizaTorra()
 }
 function atualizaTorra(){
  const d=f.d;
  g('Menos').hidden=g('Mais').hidden=!d.manual;g('Preciso').textContent=d.manual?'Usar ponteiro automático':'Ajustar sem pressa';
  g('Ajuda').textContent=d.manual?'Ajuste com − e + ou com as setas. Marque dentro da faixa verde.':'Quando o ponteiro entrar na faixa verde, toque em Marcar ponto ou use Espaço.';
  const w=B.margem(f.i);
  g('Meta').style.left=100*(B.zona[f.i][d.n]-w)+'%';g('Meta').style.width=200*w+'%';agulha()
 }
 function passo(k){if(f.d.manual){f.d.dial=clamp(f.d.dial+k*.05,.04,.96);agulha()}}
 function agulha(){
  g('Agulha').style.left=100*f.d.dial+'%';
  const bom=!f.d.bloq&&B.ponto(f.d);
  g('Agulha').className=bom?'alvo':'';
  const txt=f.d.bloq?'Aguarde…':bom?'Marcar ponto · agora':'Marcar ponto';
  if(g('Ponto').textContent!==txt)g('Ponto').textContent=txt
 }
 function marcar(){
  const d=f.d,ok=B.marcar(d);
  if(ok===null)return;
  if(!ok){g('Msg').textContent='Fora da faixa. Tente o mesmo ponto outra vez.';nota(156,.25,.05);return}
  nota(330+110*d.n,.34,.09);
  f.nivel=[.62,.74,.86,.97][f.i]*d.n/3;
  if(d.n===3){pausaTorra();return}
  g('Msg').textContent='No ponto!　 ·　 Etapa '+(d.n+1)+' de 3';atualizaTorra()
 }
 function pausaTorra(){
  f.motor=.48;
  tela('pronto',titulo('03 / 03　 ·　 '+B.sabores[f.i][1].toUpperCase(),dourada()?'Torra perfeita':'Lote no ponto')+
   '<p>'+(dourada()?'Três marcas de primeira.':'Você pode repetir só a torra para buscar a estrela de precisão.')+' Agora desenhe '+['um coração','uma onda','uma flor','uma folha'][f.i]+' na espuma.</p>'+
   btn('Arte','Ir para a xícara　→','cb54Prim')+btn('Repetir','Repetir a torra'));
  on('Arte',()=>arte(true));on('Repetir',torra)
 }
 const dourada=()=>f.d.n===3&&f.d.faltas===0;
 function pintar(){
  const d=f.arte;
  f.sala.crema.pintar(d,f.modo==='arte'&&f.guiado,f.modo==='arte'&&!f.guiado&&f.teclado)
 }
 function arte(guiado){
  f.motor=0;f.guiado=guiado;f.teclado=false;f.auto=false;f.espera=0;
  const d=f.arte;
  if(guiado){d.passo=0;d.tracos=[];d.pontos=0}
  else if(d.passo<d.nos.length)d.passo=0;
  tela('arte',titulo('ARTE NA ESPUMA　 /　 '+B.sabores[f.i][1].toUpperCase(),guiado?B.sabores[f.i][0]:'Traço livre')+
   (guiado?'<p id="cb54Instr">Siga o ponto verde com o dedo ou o mouse. Segure Espaço para acompanhar o molde.</p>'+
    '<div class="cb54Progresso"><i id="cb54Progresso"></i></div>'+
    '<div id="cb54Estado" role="status"></div>'+
    btn('Servir','Servir café　→','cb54Prim')+btn('Auto','Completar desenho')+btn('Livre','Desenho livre'):
    '<p>Desenhe com o dedo ou o mouse. No teclado, mova com as setas e segure Espaço para pintar.</p>'+
    linha(...['Creme','Cacau','Caramelo'].map((n,i)=>btn('Cor'+i,'<i></i>'+n,'cb54Cor')))+
    '<div id="cb54Estado" role="status"></div>'+
    btn('Servir','Servir café　→','cb54Prim')+
    linha(btn('Desfazer','Desfazer'),btn('Limpar','Limpar'))+btn('Guia','Reiniciar com molde')));
  on('Auto',()=>{f.auto=!f.auto;estadoArte()});
  on('Livre',()=>arte(false));on('Guia',()=>arte(true));on('Servir',servir);
  on('Desfazer',()=>{B.desfazer(d);estadoArte()});
  on('Limpar',()=>{d.aberto=false;d.passo=0;d.tracos=[];d.pontos=0;estadoArte()});
  for(let j=0;j<3;j++)on('Cor'+j,()=>{d.pincel=j;d.aberto=false;estadoArte()});
  const area=g('Palco');
  area.className='cb54Leite';
  area.onpointerdown=e=>{
   if(f?.modo!=='arte'||f.pausa||f.ptr!=null||e.button!==0)return;
   limparGestos();f.ptr=e.pointerId;area.setPointerCapture(f.ptr);estadoArte();traçar(e)
  };
  area.onpointermove=e=>{if(f?.modo==='arte'&&e.pointerId===f.ptr)traçar(e)};
  area.onlostpointercapture=area.onpointerup=area.onpointercancel=e=>{if(f&&e.pointerId===f.ptr)liberar()};
  estadoArte()
 }
 function liberar(){
  if(!f)return;
  const id=f.ptr;f.ptr=null;f.prev=null;
  if(f.arte)f.arte.aberto=false;
  if(id!=null&&g('Palco')?.hasPointerCapture(id))g('Palco').releasePointerCapture(id)
 }
 function estadoArte(){
  const d=f.arte,ok=d.passo===d.nos.length;
  g('Servir').disabled=!ok&&!d.pontos;
  if(f.guiado){
   g('Progresso').style.width=100*d.passo/d.nos.length+'%';
   g('Auto').hidden=ok;g('Auto').textContent=f.auto?'Parar o molde':'Completar desenho';
   g('Estado').textContent=ok?'Desenho pronto!':d.passo+' / '+d.nos.length+' marcas';
   if(ok){g('Livre').textContent='Adicionar detalhes';g('Instr').textContent='Sirva a bebida ou dê o seu toque com creme, cacau e caramelo.'}
  }else{
   for(let j=0;j<3;j++)g('Cor'+j).ariaPressed=d.pincel===j?'true':'false';
   g('Estado').textContent=d.pontos===1600?'Limite de traços. Desfaça ou sirva o café.':ok||d.pontos?'Pronto para servir.':'Desenhe algo na espuma.';
   g('Desfazer').disabled=g('Limpar').disabled=!ok&&!d.pontos
  }
  pintar()
 }
 function toque(x,y){
  const d=f.arte;
  if(f.guiado){
   const p=d.nos[d.passo];
   if(!B.guiar(d,x,y))return false;
   [x,y]=p;nota([392,494,587,660,784,880][(d.passo-1)%6],.13,.023);
   if(d.passo===d.nos.length){f.auto=false;bip(true)}
  }else if(!B.tinta(d,x,y))return false;
  f.sala.jato(x,y,f.t);return true
 }
 function traçar(e){
  const a=f.sala.tela;if(!a||f.ajustar)return;
  const x=(e.clientX-a.x)*1000/a.r,y=(e.clientY-a.y)*1000/a.r;
  if(Math.hypot(x,y)>1000){f.prev=null;f.arte.aberto=false;return}
  const [u,v]=f.prev||[x,y],n=Math.max(1,Math.ceil(Math.hypot(x-u,y-v)/(f.guiado?52:25)));
  let mudou=false;
  for(let k=1;k<=n;k++)if(toque(u+(x-u)*k/n,v+(y-v)*k/n))mudou=true;
  f.prev=[x,y];if(mudou)estadoArte()
 }
 function seguir(dt){
  const d=f.arte;
  if(f.guiado){
   if(!f.auto&&!teclas.has('Space'))return;
   f.espera-=dt;
   if(f.espera<=0&&d.passo<d.nos.length){f.espera=.112;toque(...d.nos[d.passo]);estadoArte()}
  }else if(f.teclado&&f.ptr==null){
   const x=+teclas.has('ArrowRight')-teclas.has('ArrowLeft'),y=+teclas.has('ArrowDown')-teclas.has('ArrowUp');
   if(!x&&!y&&!teclas.has('Space'))return;
   const [a,b]=d.cursor;let u=a+x*dt*742,v=b+y*dt*742;
   const r=Math.max(1,Math.hypot(u,v)/895);d.cursor=[u/r,v/r];
   if(teclas.has('Space')&&toque(...d.cursor))estadoArte();else if(x||y)pintar()
  }
 }
 function servir(){
  const d=f.arte,guia=d.passo===d.nos.length;
  if(f.etapa!==2||f.d.n!==3||!guia&&!d.pontos)return;
  const n=1+Number(f.erros===0)+Number(dourada());
  const nota=Math.max(livro[f.i]?.nota||0,n);
  livro[f.i]={nota,guia,tracos:d.tracos.map(v=>v.slice())};guardar();bip(true);
  const quantos=livro.filter(Boolean).length;
  const a=calor54[f.i];
  tela('fim',titulo('CAFÉ SERVIDO　 /　 '+a.id,quantos===4?'Coleção completa':'Café '+B.sabores[f.i][1])+
   '<div class="cb54Nota">'+estrelas(n)+'</div>'+
   '<p>'+(f.erros?'Você corrigiu o pedido.':'Duas respostas de primeira.')+' '+(dourada()?'Torra perfeita.':'Na próxima, busque as três marcas sem errar.')+'</p>'+
   '<small>'+(salva?'Última arte salva　 ·　 '+quantos+' / 4 xícaras':'Sem gravação. Válido nesta sessão.')+'</small>'+
   btn('Avancar',quantos===4?'Voltar aos pedidos':'Próximo pedido　→','cb54Prim')+
   linha(btn('Album','Minhas xícaras'),btn('Foto','Baixar foto'))+
   btn('FichaJpg','Baixar ficha de revisão')+btn('Estudar','Resolver '+a.id+' no Plantão'));
  on('Avancar',()=>{f.i=[1,2,3,4].map(k=>(k+f.i)%4).find(j=>!livro[j])??f.i;capa()});
  on('Album',colecao);on('FichaJpg',revisao);on('Foto',foto);on('Estudar',()=>sair(a.id));pintar()
 }
 function colecao(){
  const i=f.i,a=calor54[i],r=livro[i];
  f.motor=0;f.arte=B.ler(r,i);f.sala.trocar(i);
  tela('colecao',titulo('MINHAS XÍCARAS　 /　 '+livro.filter(Boolean).length+' DE 4','Café Brisa')+
   '<div class="cb54Nav">'+btn('Ant','‹')+'<div><small>0'+(i+1)+'　 /　 '+a.id+'</small><h3>'+B.sabores[i][1]+'</h3></div>'+btn('Prox','›')+'</div>'+
   '<div class="cb54Detalhes"><span>Melhor pedido</span><b>'+estrelas(r.nota)+'</b></div>'+
   '<p>Arraste a xícara ou use as setas para girar a câmera.</p>'+
   btn('FichaJpg','Baixar ficha de revisão','cb54Prim')+btn('Foto','Baixar foto')+linha(btn('Inicio','Pedidos'),btn('Estudar','Resolver '+a.id))+
   '<small>'+(salva?'Último desenho de cada pedido.':'Sem gravação. Válido nesta sessão.')+'</small>');
  g('Ant').ariaLabel='Xícara anterior';g('Prox').ariaLabel='Próxima xícara';
  g('Ant').disabled=g('Prox').disabled=livro.filter(Boolean).length===1;
  on('Ant',()=>trocar(-1));on('Prox',()=>trocar(1));on('Foto',foto);on('FichaJpg',revisao);on('Inicio',capa);on('Estudar',()=>sair(a.id));
  const a1=g('Palco');a1.className='cb54Girar';
  a1.onpointerdown=e=>{if(f?.modo!=='colecao'||f.ptr!=null)return;f.ptr=e.pointerId;a1.setPointerCapture(f.ptr);f.px=e.clientX};
  a1.onpointermove=e=>{if(f?.modo==='colecao'&&e.pointerId===f.ptr){f.giro+=(e.clientX-f.px)*.009;f.px=e.clientX}};
  a1.onlostpointercapture=a1.onpointerup=a1.onpointercancel=e=>{if(f&&f.ptr===e.pointerId)liberar()};
  pintar()
 }
 function revisao(){
  const s=renderer.getSize(new T.Vector2()),px=renderer.getPixelRatio(),a=document.createElement('a');
  try{
   renderer.setDrawingBufferSize(1080,535,1);
   f.sala.atualizar({...f,giro:0,modo:'foto'},{w:1040,h:595,x:584,y:257,vw:1080,vh:535},0);
   const jpg=ficha54(renderer.domElement,f.i);
   a.href=jpg.toDataURL('image/jpeg',.957);
   a.download='Torra-de-Ouro-'+calor54[f.i].id+'-'+Date.now()+'.jpg';a.click()
  }finally{
   renderer.setDrawingBufferSize(s.x,s.y,px);f.sala.atualizar(f,alvo(),0)
  }
 }
 function foto(){
  const a=document.createElement('a');
  f.sala.atualizar({...f,modo:'foto'},{w:innerWidth*.91,h:innerHeight*.89,x:innerWidth*.5,y:innerHeight*.5},0);
  try{
   const id=calor54[f.i].id;
   a.href=renderer.domElement.toDataURL('image/jpeg',.965);a.download='Cafe-Brisa-'+id+'-'+Date.now()+'.jpg';a.click()
  }finally{f.sala.atualizar(f,alvo(),0)}
 }
 function atualizaSom(){
  g('Som').innerHTML=icon(muted?'mute':'sound');
  if(!ac||muted||f.pausa){pararSom();return}
  if(f.motorSom)return;
  const master=ac.createGain(),a=ac.createBufferSource(),filtro=ac.createBiquadFilter(),gain=ac.createGain();
  const b=ac.createBuffer(1,ac.sampleRate,ac.sampleRate),v=b.getChannelData(0);
  let u=0;for(let j=0;j<v.length;j++){u=u*.4+(Math.random()-.5)*.57;v[j]=u*(.72+.28*Math.sin(TAU*7*j/v.length))}
  a.loop=true;a.buffer=b;filtro.type='lowpass';filtro.frequency.value=488;gain.gain.value=0;
  a.connect(filtro);filtro.connect(gain);gain.connect(master);master.connect(ac.destination);a.start();
  f.motorSom={a,master,gain,filtro};f.pulso=0
 }
 function pararSom(){
  const a=f?.motorSom;if(!a)return;
  a.master.gain.setTargetAtTime(0,ac.currentTime,.02);a.a.stop(ac.currentTime+.12);f.motorSom=null
 }
 function nota(hz,dur,vol){
  if(!f?.motorSom||muted)return;
  const t=ac.currentTime;
  for(const k of [1,2.002]){
   const b=ac.createOscillator(),v=ac.createGain();
   b.type='sine';b.frequency.value=hz*k;v.gain.setValueAtTime(.00001,t);
   v.gain.exponentialRampToValueAtTime(vol/k,t+.012);v.gain.exponentialRampToValueAtTime(.00001,t+dur);
   b.connect(v);v.connect(f.motorSom.master);b.start(t);b.stop(t+dur+.001)
  }
 }
 function tocar(dt){
  if(!f.motorSom)return;
  const a=f.motorSom;
  a.gain.gain.setTargetAtTime(.22*f.motor+.016,ac.currentTime,.08);
  a.filtro.frequency.setTargetAtTime(397+861*f.motor,ac.currentTime,.11);
  a.a.playbackRate.setTargetAtTime(.65+.49*f.motor,ac.currentTime,.12);
  f.pulso-=dt;
  if(f.pulso<=0){
   const i=f.compasso++%64,p=i%8,c=[[45,52,55,60,64],[50,57,60,64,65],[43,50,53,59,64],[48,55,59,62,64],[41,48,52,57,60],[47,54,57,62,65],[40,47,52,56,62],[45,52,55,60,64]][i>>3];
   const pluck=(j,n=.033)=>nota(440*2**((c[j]-69)/12),.59,n);
   if(p===0||p===4)pluck(p?1:0,.055);
   if([1,3,6].includes(p)){pluck(2);pluck(3,.023);pluck(4,.013)}
   f.pulso+=.207
  }
 }
 function limparGestos(){teclas.clear();liberar();if(f){f.auto=false;f.teclado=false}}
 function suspender(){
  if(!f||f.pausa)return;
  limparGestos();pararSom();
  if(g('Pausa').hidden)return;
  f.pausa=true;g('Area').inert=true;g('PausaTela').hidden=false;g('Voltar').focus({preventScroll:true})
 }
 function retomar(){
  f.pausa=false;if(f.modo==='arte')estadoArte();g('Area').inert=false;g('PausaTela').hidden=true;limpar();atualizaSom();last=performance.now();g('Ficha').focus({preventScroll:true})
 }
 function esc(){
  if(f.pausa)retomar();else if(f.modo==='colecao')capa();else if(g('Pausa').hidden)sair();else suspender()
 }
 function tecla(e){
  const k=e.code,ok=k==='Space'||k==='Enter',r=e.repeat,dir=k==='ArrowRight'||k==='KeyD'?1:k==='ArrowLeft'||k==='KeyA'?-1:0;
  if(k==='Tab'||ok&&e.target instanceof HTMLButtonElement&&e.target.matches(':focus-visible'))return;
  e.preventDefault();
  if(k==='Escape'){if(!r)esc();return}
  if(f.pausa)return;
  if(f.modo==='arte'&&(k==='Space'||k.startsWith('Arrow')&&!f.guiado)){
   if(f.ptr!=null)return;
   teclas.add(k);f.teclado=true;if(!r&&k==='Space')f.espera=0;return
  }
  if(['ArrowDown','ArrowUp','Home','End','PageUp','PageDown'].includes(k)){
   const a=g('Ficha');a.scrollTop+=({ArrowDown:43,ArrowUp:-43,Home:-a.scrollHeight,End:a.scrollHeight,PageDown:a.clientHeight*.79,PageUp:-a.clientHeight*.79})[k];return
  }
  if(dir&&f.modo==='colecao'&&k.startsWith('Arrow')){f.giro+=dir*.138;return}
  if(dir&&f.modo==='torra'){passo(dir);return}
  if(r)return;
  if(k==='KeyV'){g('Som').click();return}
  if(dir&&['capa','colecao'].includes(f.modo)){trocar(dir);return}
  if(f.modo==='pergunta'){
   const i=['KeyA','KeyB','KeyC','Digit1','Digit2','Digit3'].indexOf(k);
   if(i>=0)responder(i%3)
  }else if(ok)g(({capa:'Abrir',explica:'Avancar',torra:'Ponto',pronto:'Arte',arte:'Servir',fim:'Avancar',colecao:'Inicio'})[f.modo])?.click()
 }
 function soltar(e){
  teclas.delete(e.code);
  if(e.code==='Space'&&f?.arte&&f.ptr==null)f.arte.aberto=false
 }
 function alvo(){
  if(!f.ajustar&&f.alvo)return f.alvo;
  const r=g('Palco').getBoundingClientRect();f.ajustar=false;
  return f.alvo={x:r.left+r.width/2,y:r.top+r.height/2,w:Math.max(1,r.width),h:Math.max(1,r.height)}
 }
 function quadro(now){
  const delta=now-last,dt=clamp(delta/1000,0,.08);last=now;
  if(document.hidden||!f)return;
  if(!f.pausa){
   f.t+=dt;if(!muted&&!f.motorSom&&document.hasFocus())atualizaSom();tocar(dt);
   if(f.modo==='torra'){B.mover(f.d,dt);agulha()}
   else if(f.modo==='arte')seguir(dt)
  }
  if((f.ajustar||!f.pausa)&&camera.aspect!==innerWidth/innerHeight)resize();
  if(!f.pausa||f.ajustar)f.sala.atualizar(f,alvo(),f.pausa?0:dt)
 }
 return {montar,entrar,perto,tecla,soltar,quadro,suspender,get ativa(){return !!f}}
})();
