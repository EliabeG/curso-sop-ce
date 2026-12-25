'use strict';
// Feira do Sol · Três encontros no calçadão de Costa Clara.
const feiraOrla=(()=>{
 const {fichas,pauta,criar}=cadernetaFeira,memoria=criar(),pedidos=()=>memoria.resumo(),x=praiaFeira.x;
 const bloqueado=id=>plantao.bloqueadaLuz(id),item=id=>plantao.todos.find(q=>q.id===id);
 const destaques=['#ffd488','#80ede9','#ffaca8'],icones=['cafe','snow','thermo'];
 const convites=[
  'O leite chegou gelado. Se eu errar a dose, o café esfria demais. Você acerta a mistura?',
  'O termômetro marcou zero e parou. Preciso saber quanto calor tirar da água para fazer o gelo.',
  'A receita está em Celsius e o controlador veio em Fahrenheit. Pode ajustar o alarme para mim?'
 ];
 const sucessos=[
  'Café servido! O próximo pedido já está no balcão.',
  'Deu certo! Agora tenho gelo para manter as cubas frias.',
  'Tudo pronto. Vou avisar a equipe que o alarme está ajustado.'
 ];
 const prontos=['Mistura pronta','Gelo pronto','Alarme ajustado'];
 const transicao={
  Q01:'Ao servir o leite, a massa atravessou a borda da xícara. E se a fronteira fosse um pistão vedado?',
  AV26:'Aqui só houve troca de calor entre as bebidas. O que muda se um agitador também transferir trabalho?',
  CR29:'O café perdeu calor para o leite. No próximo sistema há também compressão. Confira a convenção de sinais.',
  Q04:'A cuba tem duas fases. Na questão, identifique quais fases aparecem e qual delas entra no numerador do título.',
  Q05:'Água e gelo coexistem na cuba. Agora investigue a fronteira entre líquido e vapor.',
  CR41:'O termômetro não basta para provar que duas fases estão em equilíbrio. O que o potencial químico tem a ver com isso?',
  AV08:'Você ajustou um ponto de temperatura. Agora use o limite inferior e o alcance de um sensor para descobrir o limite superior.',
  AV11:'O controlador da receita aceita Fahrenheit. Qual escala deve ser usada na equação dos gases ideais?',
  CR06:'O controlador usava Celsius e Fahrenheit. A prova traz outras escalas. Leia os pontos da figura antes de converter.'
 };
 const estado=()=>plantao.livreNaFeira()&&!postalOrla.destino();

 let salvo=null,fase='',i=0,id='',v=0,abriu=0,tempo=0,relogio=0,focus=0,segurando=false,acumulado=0;
 let vista=0,az=0,alt=0,volta=0,parada=false,arrasto=null,acorde=-1,subir=0;
 let cartao=pedidos();
 const bot=(ch,txt,cls='')=>'<button id="'+ch+'" class="'+cls+'">'+txt+'</button>';
 const ligar=(ch,fn)=>{const n=$(ch);if(n)n.onclick=fn};
 const onde=k=>fichas.findIndex(f=>f.ids.includes(k));
 const posicao=()=>fichas.findIndex(f=>player.x>=-3&&player.x<27&&Math.abs(player.z-f.z)<10);
 const contato=()=>walking&&player.x>=19.62&&player.x<x-1.31?fichas.findIndex(f=>Math.abs(player.z-f.z)<2.19):-1;
 const perto=()=>estado()&&contato()>=0;
 function painel(){
  const n=posicao(),c=contato(),b=$('feConvite');
  b.hidden=!estado()||plantao.destino()||n<0||near||Math.abs(player.v)>8||c>=0||photoTime>0;
  if(!b.hidden){
   const txt=icon(icones[n])+' Feira do Sol <kbd>7</kbd>';
   if(b.dataset.b!==String(n)){b.dataset.b=n;b.innerHTML=txt}
  }
  if(estado()&&c>=0){
   const t='<kbd>E</kbd> Falar com '+fichas[c].nome;
   $('interact').hidden=false;$('controls').hidden=true;
   if($('interact').innerHTML!==t)$('interact').innerHTML=t
  }
 }
 function faixa(){
  const n=cartao.total;
  return bot('sFeira',icon('cafe')+'<b>Feira do Sol</b><span>'+(cartao.pronto?'Roda-gigante liberada':n+' / 9 pedidos')+'</span>'+icon('right'))
 }
 function marcar(dot,full){
  if(!estado())return;
  fichas.forEach((f,j)=>{
   dot(x,f.z,full?9:4.8,'#142635');dot(x,f.z,full?7:3.6,cartao.bancas[j]?'#59ffe1':'#ffb177')
  })
 }
 function lembrar(){
  if(salvo)return;
  salvo={pos:camera.position.clone(),rot:camera.quaternion.clone(),fov:camera.fov,
   avatar:avatar.root.visible,ap:avatar.root.position.clone(),aq:avatar.root.quaternion.clone(),as:avatar.root.scale.clone(),carro:carro.visible,zona:zona.visible,nevoa:scene.fog.density,
   flechas:arrows.map(o=>o.visible),vidro:$('glass').hidden,escuro:noite};
  document.body.classList.add('naFeira');avatar.root.visible=false;zona.visible=false;carro.visible=false;
  arrows.forEach(o=>o.visible=false);cabineOrla.atualizar(false,0);$('glass').hidden=true;
  abriu=0;tempo=0;focus=0;relogio=performance.now()
 }
 function soltar(){
  if(!salvo)return;
  document.body.classList.remove('naFeira');
  const a=salvo;salvo=null;fase='';segurando=false;arrasto=null;
  camera.clearViewOffset();camera.position.copy(a.pos);camera.quaternion.copy(a.rot);
  camera.fov=a.fov;camera.aspect=innerWidth/innerHeight;camera.updateProjectionMatrix();camera.updateMatrixWorld();
  if(a.escuro!==noite)mudarLuz();
  scene.fog.density=a.nevoa;avatar.root.visible=a.avatar;carro.visible=a.carro;zona.visible=a.zona;
  avatar.root.position.copy(a.ap);avatar.root.quaternion.copy(a.aq);avatar.root.scale.copy(a.as);
  arrows.forEach((o,j)=>o.visible=a.flechas[j]);$('glass').hidden=a.vidro;
  atualizarMundo(elapsed);icons();silenciar()
 }
 function ruaDaPraia(){
  if(!walking)parked={x:player.x,z:player.z,yaw:player.yaw};
  walking=true;player.x=20.82;player.z=fichas[i].z;player.yaw=-PI/2;mode=0;
  recentrar();fechar();icons();moverTransito(0);
  aviso('A pé na feira · F volta ao carro · 7 abre a feira')
 }
 const avisoLocal=()=>cartao.local?'':'<p class="feAviso" role="status">Progresso apenas nesta sessão.</p>';
 function ficha(tag,titulo,conteudo,classe=''){
  lembrar();
  abrir(tag,titulo,conteudo,'feira '+classe);
  panel.style.setProperty('--tom',destaques[i]);
  $('close').setAttribute('aria-label','Voltar à cidade');
  $('heading').tabIndex=-1;$('heading').focus({preventScroll:true});
  segurando=false;arrasto=null;relogio=performance.now()
 }
 function topo(){
  return '<div class="fePlaca"><b>'+icon(icones[i])+' '+fichas[i].nome+'</b><span>'+fichas[i].tema+'</span></div>'
 }
 function bilhete(){
  return '<div class="feBilhete">'+fichas.map(({nome},j)=>'<button data-feirante="'+j+'" aria-label="'+nome+' · '+cartao.bancas[j]+' de 3" aria-pressed="'+(j===i)+'">'+
  '<i>'+icon(icones[j])+'</i><span>'+nome+'<small>'+cartao.bancas[j]+' / 3</small></span></button>').join('')+'</div>'
 }
 function vitrine(j=i,concluido=''){
  if(j!==i||!salvo||fase==='roda')abriu=0;
  i=j;fase='loja';id='';v=0;subir=salvo?tempo:0;
  const f=fichas[i],n=cartao.bancas.filter(Boolean).length;
  const descricao=concluido?sucessos[i]:cartao.bancas[i]===3?'Você resolveu todos os meus pedidos. Escolha um deles para revisar.':convites[i];
  const ordem=f.ids.find(k=>!bloqueado(k)&&!cartao.pedidos.includes(k));
  const primeira=f.ids.find(k=>!bloqueado(k));
  ficha('FEIRA DO SOL &nbsp; / &nbsp; SOP-CE · E1',f.tema,topo()+
   '<div class="feDialogo"><b>'+f.nome+'</b><p>'+descricao+'</p></div>'+
   bilhete()+'<div class="fePedidos">'+f.ids.map((k,l)=>{
    const q=item(k),falta=bloqueado(k),ok=cartao.pedidos.includes(k),okA=cartao.ajustes.includes(k);
    const status=falta?'Na prova':ok?'Rever':okA?'Responder':'Preparar';
    return '<button data-feid="'+k+'" class="'+(k===(ordem||primeira)?'feAlvo':'')+'" '+(falta?'disabled':'')+'><i>'+(ok?icon('check'):l+1)+'</i><span>'+(falta?'Questão reservada':typeof pautas30==='undefined'?q.titulo:pautas30[k])+'<small>'+k+' · '+(q.base==='CR'?'Outro concurso':q.base==='Q'?'Fundamentos':'Estilo Avalia')+'</small></span><b>'+status+' '+(falta?icon('lock'):icon('right'))+'</b></button>'
   }).join('')+'</div>'+avisoLocal()+
   (cartao.pronto?bot('feGiro',icon('sun')+' Passear na roda-gigante '+icon('right'),'feAcao'):
   '<div class="feMeta">'+icon('flag')+'<span>Resolva um pedido por banca para liberar a roda-gigante.</span><strong>'+n+' / 3</strong></div>')+
   (cartao.total===9?bot('feCafe',icon('car')+' Aplicar pintura Café torrado','feAcao'):'<small class="feNota">Nove pedidos liberam a pintura Café torrado.</small>')+
   '<div class="feAcima">'+bot('feAndar',icon('walk')+' Caminhar aqui')+bot('fePlantao','Plantão '+icon('right'))+'</div>',
   'feVitrine');
  panel.querySelectorAll('[data-feirante]').forEach(b=>b.onclick=()=>vitrine(+b.dataset.feirante));
  panel.querySelectorAll('[data-feid]').forEach(b=>b.onclick=()=>escolher(b.dataset.feid));
  ligar('feCafe',()=>merenda.pintarPremio(20));ligar('feGiro',passear);ligar('feAndar',ruaDaPraia);
  ligar('fePlantao',()=>{soltar();plantao.central()})
 }
 function entrar(inSitu=false){
  if(!plantao.livreNaFeira())return;
  const c=contato(),n=posicao();
  const j=inSitu?c:n>=0?n:Math.max(0,cartao.bancas.findIndex(k=>!k));
  if(j>=0)vitrine(j)
 }
 function escolher(k){
  if(onde(k)!==i||bloqueado(k))return;
  if(cartao.ajustes.includes(k)&&!cartao.pedidos.includes(k))return retomar(k);
  preparar(k)
 }
 function preparar(k){
  if(onde(k)!==i||bloqueado(k))return;
  fase='preparo';id=k;v=0;
  const f=fichas[i],q=item(k),a=engenhariaE1.ensaio(q),max=a.limite;
  const acao=['Dosar leite','Retirar calor','Ajustar alarme'][i];
  const hint=i?'Arredonde ao inteiro mais próximo.':'Use a massa de leite em gramas.';
  ficha(f.tema+' &nbsp; / &nbsp; Pedido '+id,f.prato,topo()+
   '<div class="feEnsaio"><b>ENSAIO EDITORIAL &nbsp; / &nbsp; '+f.regra+'</b><p>'+a.dados+'</p><small>'+hint+'</small></div>'+
   '<div class="feAjuste"><label for="feNumero">'+a.rotulo+'</label><input id="feNumero" type="number" min="0" max="'+max+'" step="1" value="0" inputmode="numeric"><b>'+a.un+'</b></div>'+
   '<div class="feLinha">'+bot('feMenos','−')+'<input id="feFaixa" aria-label="'+a.rotulo+' em '+a.un+'" type="range" step="1" min="0" max="'+max+'" value="0">'+bot('feMais','+')+'</div>'+
   bot('feDosar',icon('gauge')+' Segure para aumentar','feDosar')+
   '<div id="feRet" role="status">Arraste, digite ou segure. Cada teste parte das condições iniciais.</div>'+
   '<details class="hint"><summary>Consultar fórmula</summary>'+a.regra+'</details>'+
   '<div class="feAcima">'+bot('feVoltar',icon('left')+' Banca')+bot('feTestar',acao,'feAcao')+'</div>'+
   '<small class="feNota">Animação ilustrativa · Calcule pelos dados do pedido.</small>'+avisoLocal(),'fePreparo');
  const numero=$('feNumero'),faixa=$('feFaixa'),msg=$('feRet'),bt=$('feDosar');
  const set=n=>{
   v=clamp(n,0,max);faixa.value=numero.value=v;numero.removeAttribute('aria-invalid');
   msg.textContent='Pronto para testar · '+v+' '+a.un;msg.classList.remove('ruim');
   if(v===max)segurando=false
  };
  const valido=()=>numero.value.length&&numero.validity.valid&&Number.isInteger(numero.valueAsNumber);
  numero.oninput=()=>{
   if(valido())set(numero.valueAsNumber);
   else{numero.setAttribute('aria-invalid','true');msg.textContent='Digite um inteiro de 0 a '+max+'.'}
  };
  numero.onfocus=()=>numero.select();
  numero.onkeydown=e=>{if(e.key==='Enter'){e.preventDefault();$('feTestar').click()}};
  faixa.oninput=()=>set(+faixa.value);
  $('feMenos').ariaLabel='Diminuir';$('feMais').ariaLabel='Aumentar';
  ligar('feMenos',()=>set(v-1));ligar('feMais',()=>set(v+1));
  bt.onpointerdown=e=>{if(e.button!==0)return;e.preventDefault();bt.setPointerCapture(e.pointerId);segurando=true;acumulado=0;set(v+1)};
  bt.onlostpointercapture=bt.onpointerup=bt.onpointercancel=()=>segurando=false;
  bt.onclick=e=>{if(!e.detail)set(v+1)};
  ligar('feVoltar',()=>vitrine());
  ligar('feTestar',()=>{
   if(!valido()){numero.focus();return}
   if(bloqueado(k))return vitrine();
   if(!plantao.ajusteFeira(k,v)){
    msg.innerHTML='<b>'+a.prever(v)+'</b> '+(v<a.meta?'Aumente':'Reduza')+' o ajuste e teste de novo.';msg.classList.add('ruim');bip();return
   }
   memoria.registrar(k,'ajuste',true,false);cartao=pedidos();bip(true);
   retomar(k)
  })
 }
 function retomar(k){
  if(onde(k)<0||bloqueado(k)||!cartao.ajustes.includes(k))return;
  i=onde(k);id=k;fase='receita';
  const q=item(k),f=fichas[i],a=engenhariaE1.ensaio(q);
  v=a.meta;
  ficha(f.tema+' &nbsp; / &nbsp; Pedido '+id,prontos[i],topo()+
   '<div class="feLeitura">'+icon('check')+'<b>'+a.meta+' '+a.un+'</b><span>'+a.prever(v)+'</span></div>'+
   '<div class="feEnsaio"><b>COMO CALCULAR &nbsp; / &nbsp; '+f.regra+'</b><p>'+pauta(i,q).conta+'</p></div>'+
   '<div class="feProva"><small>SEGUNDA PARTE &nbsp; / &nbsp; QUESTÃO '+id+'</small><strong>'+(typeof pautas30==='undefined'?q.titulo:pautas30[id])+'</strong><p>'+transicao[id]+'</p></div>'+
   bot('feQuestao','Responder '+id+' '+icon('right'),'feAcao')+
   '<div class="feAcima">'+bot('feVoltar',icon('left')+' Banca')+bot('feRefazer','Repetir ajuste')+'</div><small class="feNota">O envio da questão entra no histórico do Plantão.</small>'+avisoLocal(),'fePreparo');
  ligar('feVoltar',()=>vitrine());ligar('feRefazer',()=>preparar(k));
  ligar('feQuestao',()=>{if(bloqueado(k))return vitrine();soltar();plantao.pedidoFeira(k)})
 }
 function resultado(k,certo){
  if(onde(k)<0||bloqueado(k)||!cartao.ajustes.includes(k))return;
  const anterior=cartao;
  memoria.registrar(k,'pedido',certo,false);cartao=pedidos();
  const liberada=!anterior.pronto&&cartao.pronto;
  const texto=liberada?'Roda-gigante liberada!':certo?'Pedido entregue · '+cartao.total+' / 9':'Ajuste salvo · Reveja a questão';
  const faixa=document.createElement('div');faixa.className='mlPasso';
  faixa.innerHTML='<span>'+icon(certo?'check':'tool')+texto+'</span>'+bot('feFim',certo?'Voltar à feira':'Tentar de novo')+avisoLocal();
  $('sBack').parentNode.before(faixa);
  for(const chave of ['sNext','sRepeat'])if($(chave))$(chave).hidden=true;
  ligar('feFim',()=>certo?vitrine(onde(k),k):plantao.pedidoFeira(k))
 }
 function musica(){
  const pulso=Math.floor(tempo*3.3);
  if(pulso===acorde||parada||muted||!ac)return;
  acorde=pulso;
  const escala=[0,4,7,11,14,16,19,21],melodia=[2,0,3,5,1,0,2,5,4,1,2,5,3,2,4,6];
  for(let j=0;j<2;j++){
   if(j===1&&pulso%2)continue;
   const grau=j?[0,4,3,2][(pulso>>2)%4]:melodia[pulso%16];
   const o=ac.createOscillator(),g=ac.createGain(),t=ac.currentTime;
   o.frequency.value=(j?65.406:261.626)*Math.pow(2,escala[grau]/12);
   o.type=j?'triangle':'sine';o.connect(g);g.connect(ac.destination);
   g.gain.setValueAtTime(.00001,t);g.gain.exponentialRampToValueAtTime(j?.07:.045,t+.025);
   g.gain.exponentialRampToValueAtTime(.00001,t+.54);o.start(t);o.stop(t+.56)
  }
 }
 function interfaceGiro(){
  $('feCamera').innerHTML=icon('camera')+' '+['Cabine','Panorama','Exterior'][vista];
  $('fePausa').textContent=parada?volta>=1?'Outra volta':'Continuar':'Pausar';
  $('feSom').innerHTML=icon(muted?'mute':'sound');$('feLuz').innerHTML=icon(noite?'moon':'sun')
 }
 function passear(){
  if(!cartao.pronto)return;
  fase='roda';volta=0;parada=movimentoSuave.matches;vista=1;az=alt=0;acorde=-1;
  ficha('FEIRA DO SOL &nbsp; / &nbsp; PASSE LIVRE','Mirante de Costa Clara',
   '<div id="feGirar" aria-hidden="true"></div><div class="feBase">'+
   '<div><strong>Roda-gigante</strong><small>Arraste a vista ou use as setas</small></div>'+
   '<div class="feNav">'+bot('feCamera','')+bot('fePausa','')+bot('feLuz','')+bot('feSom','')+bot('feSair','Feira')+'</div>'+
   '<input type="range" id="feTempo" aria-label="Posição no passeio" min="0" max="1000" value="0"></div>','feRoda');
  const palco=$('feGirar');
  palco.onpointerdown=e=>{palco.setPointerCapture(e.pointerId);arrasto={x:e.clientX,y:e.clientY,a:az,h:alt}};
  palco.onpointermove=e=>{
   if(!arrasto)return;
   az=arrasto.a+(e.clientX-arrasto.x)*.006;
   alt=clamp(arrasto.h+(e.clientY-arrasto.y)*.004,-.42,.48)
  };
  palco.onpointercancel=palco.onlostpointercapture=palco.onpointerup=()=>arrasto=null;
  $('feTempo').oninput=e=>{volta=+e.target.value/1000;parada=true;interfaceGiro()};
  $('feLuz').ariaLabel='Alternar dia e noite';$('feSom').ariaLabel='Alternar som';
  ligar('feLuz',()=>{mudarLuz();interfaceGiro()});ligar('feSom',()=>{som();silenciar();interfaceGiro()});
  ligar('feCamera',()=>{vista=(vista+1)%3;az=alt=0;interfaceGiro()});
  ligar('fePausa',()=>{if(volta>=1)volta=0;parada=!parada;interfaceGiro()});
  ligar('feSair',()=>{if(salvo.escuro!==noite)mudarLuz();avatar.root.visible=false;vitrine()});
  interfaceGiro()
 }
 addEventListener('keydown',e=>{
  if(fase!=='roda'||!salvo||e.target.id==='feTempo'||e.altKey||e.metaKey||e.ctrlKey)return;
  if(!e.repeat&&e.code==='KeyC')$('feCamera').click();
  if(!e.repeat&&e.code==='KeyL')$('feLuz').click();
  if(!e.repeat&&e.code==='KeyV')$('feSom').click();
  if(!e.code.startsWith('Arrow'))return;
  e.preventDefault();
  az+=e.code==='ArrowLeft'?.07:e.code==='ArrowRight'?-.07:0;
  alt=clamp(alt+(e.code==='ArrowUp'?.045:e.code==='ArrowDown'?-.045:0),-.42,.48)
 });
 addEventListener('blur',()=>{
  segurando=false;
  if(fase==='roda'&&salvo){parada=true;interfaceGiro()}
 });
 function atualizar(t){
  const ativo=salvo&&fase!=='roda';
  const d=ativo?tempo-subir:0;
  const fala=ativo&&fase==='loja'?clamp((4.43-d)*3,0,1)*clamp((d-.69)*4,0,1):0;
  praiaFeira.atualizar(ativo?tempo:t,cartao.bancas,ativo?i:-1,abriu,fala,ativo?v:0,ativo&&id?pauta(i,item(id)).m:135,!!id&&ativo)
 }
 function quadro(now){
  if(!salvo)return false;
  const dt=clamp((now-relogio)/1000,0,.075);relogio=now;
  if(!parada||fase!=='roda')tempo+=dt;
  abriu+=dt;
  if(fase==='roda'){
   if(!parada){volta=clamp(volta+dt/50,0,1);if(volta>=1){parada=true;interfaceGiro()}}
   $('feTempo').value=Math.round(1000*volta);musica();
   camera.clearViewOffset();camera.aspect=innerWidth/innerHeight;
   rodaCosta.ver(volta,vista,az,alt);
   atualizarMundo(elapsed+tempo);
   rodaCosta.ver(volta,vista,az,alt);
   avatar.root.visible=vista!==0;
   if(avatar.root.visible){
    cabines[0].getWorldPosition(avatar.root.position);
    avatar.root.position.add(V(-.161,-1.781,.49));avatar.root.scale.setScalar(.935);
    avatar.root.rotation.y=PI-.32+.17*Math.sin(tempo*.67);
    avatar.animate(stride,0,{tempo})
   }
   opticaOrla.render();return true
  }
  const ajuste=+(fase!=='loja');
  const retrato=innerWidth<760&&innerHeight>innerWidth;
  const area=panel.getBoundingClientRect();
  const mx=retrato?0:(innerWidth-area.left)*.5,my=retrato?(innerHeight-area.top)*.5:0;
  if(segurando&&$('feFaixa')){
   acumulado+=dt*Number($('feFaixa').max)*.21;
   if(acumulado>=1){
    $('feFaixa').value=v+Math.floor(acumulado);
    $('feFaixa').oninput();acumulado%=1
   }
  }
  const reduz=movimentoSuave.matches;
  focus=reduz?ajuste:mix(focus,ajuste,1-Math.exp(-dt*8.4));
  const distancia=praiaFeira.ver(i,reduz?1:clamp((abriu-.36)/1.12,0,1),focus,mx,my);
  atualizarMundo(elapsed+tempo);
  const brilho=hemi.intensity,ceu=hemi.color.getHex(),areia=hemi.groundColor.getHex();
  hemi.intensity=noite?1.77:2;hemi.color.set(noite?0xfff1e3:0xffffff);hemi.groundColor.set(0xffc9a6);
  try{opticaOrla.render({ev:.14,estilo:0,desfoque:1.5,foco:distancia})}
  finally{hemi.intensity=brilho;hemi.color.set(ceu);hemi.groundColor.set(areia)}
  return true
 }
 return {quadro,atualizar,soltar,entrar,faixa,perto,painel,marcar,retomar,resultado,
  get estado(){return {i,fase,id,v,vista,volta,parada,...pedidos()}}}
})();
