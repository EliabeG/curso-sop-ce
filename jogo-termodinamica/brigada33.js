'use strict';
// Brigada 03 é um treino de campo independente. Apenas o Plantão corrige a questão associada.
const brigada33=(()=>{
 const B=balanco33,storage='orla-brigada-03-v1',recordes=[0,0,0];
 const fmt=(x,d=0)=>x.toFixed(d).replace('.',','),qt=()=>recordes.filter(Boolean).length;
 const texto=(id,s)=>{if($(id).textContent!==s)$(id).textContent=s};
 const bot=(id,leg,cls='')=>'<button type="button" id="'+id+'" class="'+cls+'">'+leg+'</button>';
 const ligar=(id,fn)=>$(id).onclick=fn;
 const todas=()=>qt()===3,box=()=>$('b33Cartao');
 const alarme={},tempos=[0,0,0],chaveTempo='orla-brigada-tempos-1';
 const duracao=ms=>Math.floor(ms/60000)+':'+String(Math.floor(ms/1000)%60).padStart(2,'0')+','+String(Math.floor(ms%1000/10)).padStart(2,'0');
 const R=revanche34,carreira=R.carreira();
 let rev=false,corAnterior=false,faseRev=-1;
 let direto=false;
 let cena=null,jogo=null,modo='',voltar='',t=0,idx=0,mudo=false,curta=false,alto=false,arrasto=null,exibe=false,ultimo=null;
 const toques=new Map();
 function montar(){
  try{
   const a=JSON.parse(localStorage.getItem(storage));
   if(Array.isArray(a))recordes.forEach((_,i)=>{if(Number.isInteger(a[i])&&a[i]>=1&&a[i]<=3)recordes[i]=a[i]})
  }catch{mudo=true}
  try{
   const a=JSON.parse(localStorage.getItem(chaveTempo));
   if(Array.isArray(a))tempos.forEach((_,i)=>{if(recordes[i]&&Number.isSafeInteger(a[i])&&a[i]>9000)tempos[i]=a[i]})
  }catch{mudo=true}
  $('b33').innerHTML=`<div id="b33Topo"><div class="b33Logo"><i>03</i><span>BRIGADA<small id="b33Local">COSTA CLARA</small></span></div><nav>
   ${bot('b33Som','')}${bot('b33Hora','')}${bot('b33Cam','')}${bot('b33Pausa','Ⅱ')}${bot('b33Sair','×')}</nav></div>
   <section id="b33Cartao" tabindex="-1"></section>
   <div id="b33Rua" hidden>
    <div id="b33Instrucao"></div><div id="b33Relogio"></div><canvas id="b33Mini" width="360" height="300" aria-label="Rota até a central"></canvas>
    <div id="r34Radio" hidden><b>●　CENTRAL　/　CANAL 07</b><span id="r34Aviso" role="status"></span></div>
    <div id="b33Vel"><b>0</b> km/h</div>
    <div id="b33Rodape"><span>WASD · Dirigir　Espaço · Frear　C · Câmera</span>${bot('b33Repor','Reposicionar')}${bot('b33Rapida','Ir à central ›')}</div>
    <div class="b33Pad"><div><button data-b33="KeyA" aria-label="Virar à esquerda">←</button><button data-b33="KeyD" aria-label="Virar à direita">→</button></div><div><button data-b33="KeyS" aria-label="Frear ou dar ré">↓</button><button data-b33="KeyW" aria-label="Acelerar">↑</button></div></div>
   </div>
   <div id="b33Jato" hidden>
    <div id="b33Mover" aria-hidden="true"></div>
    <div id="b33Leituras"></div>
    <div id="b33Mira" aria-hidden="true"></div>
    <div id="b33Painel"><div id="b33Efeito" role="status"></div>
     <div id="b33Acao"><div id="b33Dados"></div>${bot('b33Ficha','Fórmula')}
      <div id="b33Selecao"><small>PROGRAMA INICIAL · kJ</small><div id="b33Doses"></div></div>
      <button data-b33="Space" id="b33Agua">Jato <small>Segure</small></button>
     </div>
    </div></div>`;
  const cena=$('b33');
  for(const b of cena.querySelectorAll('[data-b33]')){
   b.onpointerdown=e=>{
    if(e.button!==0)return;
    e.preventDefault();b.setPointerCapture(e.pointerId);
    toques.set(e.pointerId,b.dataset.b33);b.classList.add('ligado')
   };
   b.onpointerup=b.onpointercancel=b.onlostpointercapture=e=>{
    toques.delete(e.pointerId);if(![...toques.values()].includes(b.dataset.b33))b.classList.remove('ligado')
   }
  }
  const a=$('b33Mover');
  const apontar=e=>{if(modo==='jato')jogo.apontar(...cena33.alvo(e.clientX,e.clientY,jogo.d.s.t))};
  a.onpointerdown=e=>{if(e.button===0&&arrasto===null){arrasto=e.pointerId;a.setPointerCapture(e.pointerId);apontar(e)}};
  a.onpointermove=e=>{if(e.pointerId===arrasto)apontar(e)};
  a.onlostpointercapture=()=>{arrasto=null};
  ligar('goBrigada33',()=>{iniciar();entrar()});ligar('b33Pausa',()=>pausa());
  ligar('b33Sair',()=>modo==='menu'?sair():pausa());
  ligar('b33Som',()=>{som();icones();if(muted){calar();silenciarCentral()}else chamada()});
  ligar('b33Hora',()=>{mudarLuz();icones()});
  ligar('b33Cam',alternar);ligar('b33Repor',reposicionar);ligar('b33Rapida',()=>{direto=true;chegar()});
  ligar('b33Ficha',()=>pausa(true));
  for(const [id,s] of Object.entries({b33Som:'Som',b33Hora:'Alternar dia e noite',b33Cam:'Alternar câmera',b33Pausa:'Pausar',b33Sair:'Fechar ou voltar'})){
   $(id).title=s;$(id).setAttribute('aria-label',s)
  }
 }
 function faixa(){return '<button id="sBrigada33"><i>03</i><b>Brigada térmica</b><span>'+qt()+' / 3 ocorrências</span>'+icon('right')+'</button>'}
 function icones(){
  $('b33Som').innerHTML=icon(muted?'mute':'sound');$('b33Hora').innerHTML=icon(noite?'moon':'sun');
  $('b33Cam').innerHTML=icon('camera')||'C';
  const acao=modo==='jato'||modo==='rua';$('b33Pausa').hidden=$('b33Cam').hidden=!acao;$('b33Sair').hidden=acao;
  texto('b33Local',modo==='menu'?'Costa Clara':jogo.d.s.t.local)
 }
 function alternar(){
  if(modo==='rua'){if(curta){curta=false;alto=true}else if(alto)alto=false;else curta=true}
  if(modo==='jato')curta=!curta
 }
 function liberar(){
  limpar();toques.clear();arrasto=null;
  for(const b of $('b33').querySelectorAll('.ligado'))b.classList.remove('ligado')
 }
 // O aviso é sempre escrito. Com o som ligado, só a voz local pt-BR pode lê-lo.
 let fala=null;
 function silenciarCentral(){
  if(!fala)return;
  fala=null;try{window.speechSynthesis.cancel()}catch{}
 }
 function chamada(){
  const d=jogo.d;
  if(!rev||modo!=='rua')return;
  const avisos=[
   'Três tanques de ar na orla. Confira a temperatura final de cada um.',
   'Os compressores pararam. Descubra a energia acumulada em cada circuito.',
   'Os trocadores perderam rendimento. Recupere os dados do ensaio.'
  ];
  const texto=avisos[idx];
  $('r34Aviso').textContent=texto;
  if(muted||d.tempoRua>7||fala)return;
  try{
   const leitor=window.speechSynthesis,voz=leitor?.getVoices().find(v=>v.localService&&/^pt[-_]br/i.test(v.lang));
   if(!voz||leitor.pending||leitor.speaking)return;
   const msg=new SpeechSynthesisUtterance(texto);
   msg.voice=voz;msg.lang=voz.lang;msg.rate=1.08;msg.volume=.85;
   msg.onend=msg.onerror=()=>{if(fala===msg)fala=null};
   fala=msg;leitor.speak(msg)
  }catch{fala=null}
 }
 function mudar(fase){
  silenciarCentral();
  liberar();modo=fase;ultimo=null;
  $('b33').classList.toggle('r34',rev);
  $('r34Radio').hidden=!rev||modo!=='rua'||jogo.d.tempoRua>=7;
  $('b33').dataset.fase=fase;box().hidden=['rua','jato','festa'].includes(fase);
  $('b33Rua').hidden=fase!=='rua';$('b33Jato').hidden=fase!=='jato';
  $('b33').classList.toggle('b33Sobre',fase==='pausa'||fase==='formula');
  if(box().hidden){box().replaceChildren();$('b33').focus({preventScroll:true})}
  else{box().scrollTop=0;box().focus({preventScroll:true})}
  icones()
 }
 function suspender(){
  if(!cena)return;
  liberar();calar();silenciar();
  if(modo==='rua'||modo==='jato')pausa()
 }
 function entrar(){
  if(cena||!plantao.livreNaFeira()||altitude23.ativa||usinaVentos.ativa||raliSol.ativa||hidro28.ativo||central30.ativa)return;
  if(panel.open)fechar();
  cena={noite,vidro:$('glass').hidden,pos:camera.position.clone(),giro:camera.quaternion.clone(),fov:camera.fov,
   aspecto:camera.aspect,zoom:camera.zoom,zona:zona.visible,setas:arrows.map(o=>o.visible),avatar:avatar.root.visible,carro:carro.visible,
   carros:traffic.map(o=>o.car.visible),t:elapsed};
  $('hud').hidden=$('hud').inert=true;$('glass').hidden=true;$('nitroFX').style.opacity=0;$('notice').hidden=true;
  cabineOrla.atualizar(false,0);volta27.limparGuia();
  avatar.root.visible=carro.visible=zona.visible=false;arrows.forEach(o=>o.visible=false);
  for(const o of traffic)o.car.visible=false;
  fecharCena();silenciar();$('b33').hidden=false;paused=false;last=performance.now();t=0;
  rev=false;idx=Math.max(0,recordes.findIndex(x=>!x));menu(idx)
 }
 function sair(proxima=''){
  if(!cena)return;
  const a=cena;cena=null;modo='';silenciarCentral();liberar();silenciar();calar();cena33.sair();
  $('b33').hidden=true;box().replaceChildren();
  if(noite!==a.noite)mudarLuz();
  $('hud').hidden=$('hud').inert=false;$('glass').hidden=a.vidro;
  camera.fov=a.aspecto===camera.aspect?a.fov:camera.aspect<1?72:57;camera.zoom=a.zoom;
  camera.position.copy(a.pos);camera.quaternion.copy(a.giro);camera.updateProjectionMatrix();
  zona.visible=a.zona;arrows.forEach((o,i)=>o.visible=a.setas[i]);
  carro.visible=a.carro;avatar.root.visible=a.avatar;
  traffic.forEach((o,i)=>o.car.visible=a.carros[i]);icons();
  paused=false;last=performance.now();lastHud=-1;hud();
  if(proxima==='plantao')plantao.central();
  else if(proxima)plantao.visitarAtlas(proxima,'questao')
 }
 const estrelas=n=>'★'.repeat(n)+'☆'.repeat(3-n);
 function escolherRev(ativa){
  if(ativa!==rev){
   if(ativa){corAnterior=noite;if(!noite)mudarLuz()}
   else{
    if(noite!==corAnterior)mudarLuz();
    cena33.seco()
   }
  }
  rev=ativa;menu(idx)
 }
 function abas(){
  return '<div class="r34Modos">'+bot('r34Base','Clássica')+bot('r34Rev','Revanche <i>☂</i>')+'</div>'
 }
 function seletor(){
  for(const [id,b] of [['r34Base',false],['r34Rev',true]]){
   $(id).setAttribute('aria-pressed',String(b===rev));
   ligar(id,()=>{escolherRev(b);$(id).focus({preventScroll:true})})
  }
 }
 function menuRev(i){
  const f=carreira.fichas,visao=R.gerar(i,f[i].n%9000+1,f[i].e),q=visao.t;
  jogo=operacao33.criar(i,visao,carreira.suv);
  const erro=f[i].e;
  box().innerHTML=`<small>BRIGADA 03　/　TREINO PRÉ-EDITAL</small><h2>Operação Toró</h2>
   ${abas()}
   <div class="b33Abas">${B.turnos.map((x,k)=>'<button aria-pressed="'+(k===i)+'" aria-label="'+x.nome+'" id="b33O'+k+'">0'+(k+1)+' <b>'+estrelas(f[k].p)+'</b></button>').join('')}</div>
   <h3>${q.nome}</h3><div class="b33Lugar">${q.local}　·　Rodada ${visao.rev.n}</div>
   <p>${erro>=0?'Recupere <b>'+R.temas[i][erro].toLowerCase()+'</b> com novos dados. ':''}Resolva três cálculos na ordem de chamada. Mire na letra indicada e segure o jato. A terceira estrela exige jogar sem pistas.</p>
   ${carreira.premio?bot('r34Trocar',carreira.suv?'SUV Apoio 07　⇄　Trocar':'Caminhão 03　⇄　Trocar','r34Auto'):''}
   ${bot('b33Partir',carreira.suv?'Pilotar o Apoio 07　›':'Sair na chuva　›','b33Forte')}
   <div class="b33Linha">${bot('b33Saltar','Ir à central')}${bot('b33Guia','Como jogar')}</div>
   <div class="b33Rod">${recompensa()}</div>`;
  if(carreira.premio)ligar('r34Trocar',()=>{carreira.alternar();menu(i);$('r34Trocar').focus({preventScroll:true})})
 }
 function recompensa(){
  return (carreira.premio?'SUV liberado na Revanche':'SUV Apoio 07　·　'+carreira.fichas.filter(x=>x.p).length+'/3 missões distintas')+(carreira.local?'':' · Só nesta sessão')
 }
 function menu(i){
  idx=i;curta=alto=false;
  if(rev)menuRev(i);else{
  jogo=operacao33.criar(i);
  const q=jogo.d.s.t;
  box().innerHTML=`<small>SOP-CE　/　TREINO COM DADOS PRÓPRIOS</small><h2>Brigada 03</h2>
   ${abas()}
   <div class="b33Abas">${B.turnos.map((x,k)=>'<button aria-pressed="'+(k===i)+'" aria-label="'+x.nome+'" id="b33O'+k+'">0'+(k+1)+' <b>'+estrelas(recordes[k])+'</b></button>').join('')}</div>
   <h3>${q.nome}</h3><div class="b33Lugar">${q.local}${plantao.disponivelVentos(q.id)?'　·　'+q.id:''}${tempos[i]?'　·　Recorde '+duracao(tempos[i]):''}</div>
   <p>${q.relato}</p><p>Dirija até o vapor. Na central, escolha o programa em kJ para cada grelha e opere o canhão.</p>
   ${bot('b33Partir','Assumir a viatura　›','b33Forte')}<div class="b33Linha">${bot('b33Saltar','Ir à central')}${bot('b33Guia','Como jogar')}</div>
   <div class="b33Rod">${todas()?'Pintura Brasa liberada na garagem':'Pintura Brasa　·　'+qt()+' / 3 ocorrências'}${mudo?' · Só nesta sessão':''}</div>`;
  }
  seletor();
  B.turnos.forEach((x,k)=>ligar('b33O'+k,()=>{menu(k);$('b33O'+k).focus({preventScroll:true})}));
  ligar('b33Partir',()=>partir(false));ligar('b33Saltar',()=>partir(true));ligar('b33Guia',()=>pausa(true));
  mudar('menu')
 }
 function reposicionar(){
  if(modo!=='rua')return;
  if(!rev)return partir(false);
  jogo=operacao33.criar(idx,jogo.d.s,carreira.suv);curta=alto=false;mudar('rua');chamada()
 }
 function partir(rapida){
  direto=rapida;
  jogo=operacao33.criar(idx,rev?carreira.abrir(idx):null,carreira.suv);curta=alto=false;
  if(direto)return chegar();mudar('rua');chamada()
 }
 function chegar(){
  jogo.estacionar();curta=alto=false;
  const {t,doses}=jogo.d.s;
  faseRev=-1;texto('b33Ficha',rev?'Pista':'Fórmula');
  $('b33Efeito').classList.remove('r34Erro');$('b33Agua').classList.remove('r34Sem');
  $('b33Selecao').firstElementChild.textContent='PROGRAMA INICIAL · kJ';
  if(rev){
   $('b33Leituras').innerHTML=B.nomes.map((k,i)=>'<button id="b33M'+i+'"><strong>'+k+'</strong><span></span><i></i></button>').join('');
   for(let i=0;i<3;i++)ligar('b33M'+i,()=>{jogo.apontar((i-1)*4,2.85);foco()});
   mudar('jato');painel();return
  }
  const inicial=idx===0?'Inicial':idx===1?'Frio + entrada':'';
  $('b33Dados').innerHTML='<small>'+t.lei+'</small><span>'+t.regra+'</span>';
  $('b33Leituras').innerHTML=B.nomes.map((k,i)=>'<button id="b33M'+i+'"><strong>'+k+'</strong><span><small>'+inicial+'</small>'+t.rotulo(t.medidas[i])+'</span><i></i></button>').join('');
  $('b33Doses').innerHTML=doses.map((v,i)=>bot('b33D'+i,v)).join('');
  doses.forEach((v,i)=>{
   ligar('b33D'+i,()=>{jogo.d.indice=i;foco()});ligar('b33M'+i,()=>{jogo.apontar((i-1)*4,2.85);foco()})
  });
  mudar('jato');painel()
 }
 function foco(){if(!box().hidden)return;$('b33').focus({preventScroll:true})}
 function painelRev(){
  const d=jogo.d,s=d.s,g=R.atual(s),letra=B.nomes[g.k],k=d.mira.k;
  if(faseRev!==s.concluidos){
   faseRev=s.concluidos;
   const base=idx===0?'cᵥ 0,75 kJ/(kg·K)':idx===1?'Sem perdas':'ΔTₘ 10 K';
   $('b33Dados').innerHTML='<small>'+letra+'　·　'+g.pedido+' ('+g.un+')</small><span>'+g.dados+' · '+base+'</span>';
   $('b33Selecao').firstElementChild.textContent='RESPOSTA · '+g.un;
   $('b33Doses').innerHTML=s.doses.map((v,i)=>bot('b33D'+i,v)).join('');
   for(let i=0;i<3;i++){
    const q=s.rev.fila.find(o=>o.k===i),a=$('b33M'+i);
    a.querySelector('span').innerHTML='<small>'+(g.k===i?'MIRE AQUI':!s.resta[i]?'OK':'AGUARDE')+'</small>'+q.nome;
    a.classList.toggle('r34Alvo',g.k===i);
    $('b33D'+i).setAttribute('aria-label',s.doses[i]+' '+g.un);
    ligar('b33D'+i,()=>{d.indice=i;foco();painelRev()})
   }
  }
  const vista=[g.k,d.indice,k,d.trava,d.atingido,g.errou,g.ajuda,d.evento?.dose,d.evento?.r,s.resta[g.k].toFixed(1)].join('/');
  if(ultimo===vista)return;
  ultimo=vista;
  for(let i=0;i<3;i++){
   const a=$('b33M'+i);
   a.setAttribute('aria-pressed',String(i===k));a.classList.toggle('resolvido',!s.resta[i]);
   a.lastChild.style.width=100*(1-s.resta[i]/s.cargas[i])+'%';
   $('b33D'+i).setAttribute('aria-pressed',String(d.indice===i))
  }
  const alvo=g.k===k,parcial=s.resta[g.k]<g.q,e=d.evento;
  const recusa=e?.r==='rever'&&e.k===g.k&&s.doses[d.indice]===e.dose;
  const status=(s.concluidos+1)+'/3　·　';
  let msg=!alvo?'Mire em '+letra+' ou toque na letra':d.indice<0?'Escolha a resposta e segure Jato':recusa?'Revise a resposta. Pista disponível.':'Segure Jato em '+letra;
  if(alvo&&parcial&&!recusa){
   msg=fmt(s.resta[g.k],1)+' kJ restantes';
   if(idx===0)msg=fmt(g.tf+s.resta[g.k]/(.75*g.m),1)+' K　·　'+msg
  }
  if(d.trava&&s.concluidos)msg='Solte o jato e mire em '+letra;
  texto('b33Efeito',status+msg);$('b33Efeito').classList.toggle('r34Erro',alvo&&recusa);
  $('b33Mira').classList.toggle('noAlvo',alvo);
  texto('b33Ficha',g.ajuda?'Rever pista':'Pista');
  $('b33Agua').classList.toggle('r34Sem',d.indice<0)
 }
 function pausaRev(formula){
  const {s}=jogo.d,g=R.atual(s),pista=formula&&voltar==='jato';
  if(pista&&!g.ajuda){s.rev.pistas++;g.ajuda=true}
  box().innerHTML=`<small>OPERAÇÃO TORÓ　/　DADOS DE TREINO</small>
   <h3>${pista?g.pedido:formula?'Como jogar':'Revanche em pausa'}</h3>
   ${pista?'<p>Grelha '+B.nomes[g.k]+' · '+g.dados+'</p><b class="b33Lei">'+g.lei+'</b><p>'+g.pista+'</p>':''}
   <p>${s.t.dados}</p>
   <p>Responda para a condição inicial. Toque na letra indicada ou mire com WASD. Escolha 1, 2 ou 3 e segure Espaço ou Jato. A água leva um instante para chegar.</p>
   <p>O canhão da brigada retira ${s.t.bomba} kJ/s. Uma resposta vale para toda a grelha, inclusive depois de parar. O tempo de jato é independente dos tempos dos ensaios.</p>
   <p>Conclua para ganhar ★. Acerte os três cálculos de primeira para ★★. Sem usar Pista ou H, vale ★★★. Errar a mira afeta só a precisão. O primeiro cálculo errado volta com novos dados na próxima rodada deste tema.</p>
   <p>Complete as três missões da Revanche para escolher o SUV. Ir à central também vale. O tempo é informativo e a pausa suspende a contagem.</p>
   ${bot('b33Continuar','Voltar','b33Forte')}<div class="b33Linha">${bot('b33Lista','Ocorrências')}${bot('b33Fim','Sair para a rua')}</div>`;
  ligar('b33Continuar',retomar);ligar('b33Fim',()=>sair());ligar('b33Lista',()=>menu(idx));
  mudar(formula?'formula':'pausa');calar();silenciar()
 }
 function pausa(formula=false){
  if(!cena)return;
  if(modo==='pausa'||modo==='formula')return retomar();
  if(modo==='festa')return;
  if(modo==='resultado')return menu(idx);
  if(modo==='menu'&&!formula)return sair();
  voltar=modo;
  if(rev)return pausaRev(formula);
  const {t}=jogo.d.s;
  box().innerHTML=`<small>OCORRÊNCIA 0${idx+1} · HIPÓTESE DE TREINO</small>
   <h3>${formula?t.nome:'Jogo em pausa'}</h3><p>${t.dados}</p><b class="b33Lei">${t.lei}</b><p>${t.motivo}</p>
   <p>Escolha a energia total inicial de cada módulo. O controlador recusa o programa errado e conserva o saldo se você parar. Quando o saldo zera, ele fecha a válvula. Retirada útil de ${t.bomba} kJ/s por acerto.</p>
   <p>WASD dirige e move a mira. Toque na grelha ou no botão A, B ou C para mirar. Selecione o programa com 1, 2 ou 3. Segure Espaço ou Jato.</p>
   <p>O recorde soma direção e resfriamento em tempo de jogo. A pausa congela a contagem. Ir à central dispensa o cronômetro.</p>
   <p>Precisão é o tempo útil sobre o tempo de jato que chegou ao painel, arredondada ao inteiro. Água que chega a uma grelha já fria não rende tempo útil. Ganhe duas estrelas com 65% e três com 90% sem recusa.</p>
   ${bot('b33Continuar','Voltar','b33Forte')}<div class="b33Linha">${bot('b33Lista','Ocorrências')}${bot('b33Fim','Sair para a rua')}</div>`;
  ligar('b33Continuar',retomar);ligar('b33Fim',()=>sair());ligar('b33Lista',()=>menu(idx));
  mudar(formula?'formula':'pausa');calar();silenciar()
 }
 function retomar(){
  if(voltar==='menu')return menu(idx);
  mudar(voltar);if(modo==='jato')painel()
 }
 function resultadoRev(){
  const {s,festa}=jogo.d,q=s.t,n=R.pontos(s);
  const reservado=!plantao.disponivelVentos(q.id);
  const erro=s.rev.primeiro,f=carreira.fichas;
  const meta=erro>=0?'Volte a treinar '+R.temas[idx][erro].toLowerCase()+' com outros valores.':s.rev.pistas?'Tente novamente sem pistas para obter três estrelas.':'Três acertos de primeira, sem pistas.';
  const troca=carreira.premio&&!carreira.suv;
  box().innerHTML=`<small>OPERAÇÃO TORÓ　/　SEM NOTA</small>
   <h3>${n===3?'Cálculos perfeitos':'Central resfriada'}</h3>
   <div class="b33Premio">${estrelas(n)}　${3-s.erro}/3 de primeira</div>
   <div class="b33Lugar">Jato ${B.precisao(s)}%　·　${s.rev.pistas} ${s.rev.pistas===1?'pista':'pistas'}　·　${direto?'Treino direto':duracao(Math.round(1000*festa))}</div>
   <p>${meta}</p>
   <div class="b33Conta">${s.rev.fila.map(g=>'<div><b>'+B.nomes[g.k]+'</b> '+g.conta+' = <strong>'+g.valor+' '+g.un+'</strong></div>').join('')}</div>
   <p>${reservado?'Questão reservada para o simulado.':'Use os dados do enunciado ao responder no Plantão.'}</p>
   ${bot('b33Banco',reservado?'Abrir Plantão':'Resolver '+q.id,'b33Forte')}
   <div class="b33Linha">${bot('r34DeNovo','Novos dados')}${bot('b33Outra',troca?'Pilotar SUV':'Próxima ›')}${bot('b33Lista','Menu')}</div>
   <div class="b33Rod">${recompensa()}</div>`;
  ligar('b33Banco',()=>sair(reservado?'plantao':q.id));ligar('b33Lista',()=>menu(idx));
  ligar('r34DeNovo',()=>partir(true));
  ligar('b33Outra',()=>{
   if(troca){carreira.alternar();idx=0;partir(false);return}
   const novo=f.findIndex(x=>!x.p);
   menu(novo<0?(idx+1)%3:novo)
  });
  mudar('resultado')
 }
 function resultado(){
  if(rev)return resultadoRev();
  const {s}=jogo.d,q=s.t,n=B.pontos(s);
  recordes[idx]=Math.max(n,recordes[idx]);
  try{localStorage.setItem(storage,JSON.stringify(recordes));mudo=false}catch{mudo=true}
  const reservada=!plantao.disponivelVentos(q.id);
  const ms=Math.round(1000*jogo.d.festa),melhor=!direto&&(!tempos[idx]||ms<tempos[idx]);
  if(melhor){
   tempos[idx]=ms;try{localStorage.setItem(chaveTempo,JSON.stringify(tempos))}catch{mudo=true}
  }
  box().innerHTML=`<small>OCORRÊNCIA ENCERRADA · SEM NOTA</small>
   <h3>Central resfriada</h3><div class="b33Premio">${estrelas(n)}　${B.precisao(s)}% de precisão</div>
   <div class="b33Lugar">${direto?'Treino direto · sem cronômetro':(melhor?'Novo recorde':'Tempo de jogo')+'　·　'+duracao(ms)}</div>
   <p>${q.motivo}</p>
   <div class="b33Conta">${s.cargas.map((v,i)=>'<div><b>'+B.nomes[i]+'</b> '+q.conta(q.medidas[i])+' = <strong>'+v+' kJ</strong></div>').join('')}</div>
   <p>${reservada?'Questão reservada para o simulado.':'Agora resolva '+q.id+' no Plantão. Releia o processo e os dados, que mudam na questão.'}</p>
   ${bot('b33Banco',reservada?'Abrir Plantão':'Resolver '+q.id,'b33Forte')}<div class="b33Linha">${bot('b33Outra','Próxima ›')}${bot('b33Lista','Ocorrências')}</div>
   <div class="b33Rod">${todas()?'Brasa disponível na garagem · G':'Pintura Brasa　·　'+qt()+'/3'}${mudo?' · Só nesta sessão':''}</div>`;
  const revanche=bot('r34Ir','Revanche na chuva　›','r34Auto');
  box().insertAdjacentHTML('beforeend',revanche);ligar('r34Ir',()=>escolherRev(true));
  ligar('b33Banco',()=>sair(reservada?'plantao':q.id));ligar('b33Outra',()=>menu((idx+1)%3));ligar('b33Lista',()=>menu(idx));
  mudar('resultado')
 }
 function tecla(e){
  if(e.metaKey||e.ctrlKey||e.altKey||e.code==='Tab')return;
  const k=e.code;
  if(!box().hidden&&['ArrowUp','ArrowDown','PageDown','PageUp','Home','End'].includes(k))return;
  if((k==='Space'||k==='Enter')&&e.target.closest?.('button')&&e.target.id!=='b33Agua'){
   if(e.repeat)e.preventDefault();return
  }
  e.preventDefault();
  if(e.repeat)return;
  if(k==='Escape'){pausa();return}
  if(k==='KeyV')return $('b33Som').click();
  if(k==='KeyL')return $('b33Hora').click();
  if(k==='KeyC')return alternar();
  if(modo==='menu'){
   if(k==='Enter'||k==='Space')return partir(false);
   if(k==='ArrowRight'||k==='ArrowLeft')menu((idx+(k==='ArrowLeft'?2:1))%3)
  }
  if(modo==='jato'){
   if(k==='KeyH')return pausa(true);
   if(/^Digit[123]$/.test(k)||/^Numpad[123]$/.test(k))$('b33D'+(Number(k.at(-1))-1)).click();
   if(['KeyZ','KeyX','KeyB'].includes(k))$('b33M'+['KeyZ','KeyX','KeyB'].indexOf(k)).click()
  }
  if(modo==='rua'&&k==='KeyR')return reposicionar();
  if(['rua','jato'].includes(modo))keys.add(k)
 }
 function mapa(rota){
  const {p,s,batida,tempo}=jogo.d,q=s.t;
  const canvas=$('b33Mini'),c=canvas.getContext('2d');
  const alc=Math.min(260,Math.max(118,rota.dist*.66)),esc=150/alc;
  c.clearRect(0,0,360,300);c.save();c.translate(180,196);c.rotate(p.yaw);c.scale(esc,esc);c.translate(-p.x,-p.z);
  c.fillStyle='#104060';c.fillRect(10,-1e3,1000,2000);
  if(typeof plantas56!=='undefined')plantas56.mini(c,.67);
  c.strokeStyle='#456375';c.lineWidth=9/esc;c.beginPath();
  for(const x of roadsX){c.moveTo(x,-305);c.lineTo(x,305)}
  for(const z of roadsZ){c.moveTo(-405,z);c.lineTo(5,z)}
  c.stroke();c.strokeStyle='#65ffdc';c.lineWidth=6/esc;c.beginPath();for(const o of rota.points)c.lineTo(o.x,o.z);c.stroke();
  c.fillStyle='#ff9254';c.beginPath();c.arc(q.x,q.z+14,13/esc,0,TAU);c.fill();
  c.restore();c.fillStyle='white';c.beginPath();c.moveTo(180,174);c.lineTo(197,214);c.lineTo(180,207);c.lineTo(163,214);c.closePath();c.fill();
  const sig=rota.points.find(o=>D(o,p)>10)||rota.points.at(-1)||p;
  const z=Math.atan2(p.x-sig.x,p.z-sig.z)-p.yaw;
  const ang=Math.atan2(Math.sin(z),Math.cos(z));
  const dica=batida>tempo?'Engate a ré':Math.abs(ang)>2.32?'Retorne':Math.abs(ang)<.44?'Siga em frente':ang>0?'Vire à esquerda':'Vire à direita';
  if(rev)$('r34Radio').hidden=jogo.d.tempoRua>=7;
  texto('b33Relogio','Tempo de jogo　'+duracao(Math.round(tempo*1000)));
  texto('b33Instrucao',dica+'　·　'+Math.round(rota.dist)+' m');
  $('b33Vel').firstChild.textContent=Math.round(Math.abs(p.v)*3.6)
 }
 function painel(){
  if(rev)return painelRev();
  const d=jogo.d,{s,mira}=d,k=mira.k;
  const id=[k,d.indice,d.trava,d.atingido,d.evento?.r,d.evento?.k,d.evento?.dose,d.tempo<d.evento?.ate,...s.resta.map(v=>v.toFixed(1))].join('/');
  if(id===ultimo)return;
  ultimo=id;
  for(let i=0;i<3;i++){
   const a=$('b33M'+i);
   a.setAttribute('aria-pressed',String(i===k));a.classList.toggle('resolvido',!s.resta[i]);
   a.lastChild.style.width=100*(1-s.resta[i]/s.cargas[i])+'%';
   $('b33D'+i).setAttribute('aria-pressed',String(d.indice===i));
   $('b33D'+i).setAttribute('aria-label','Programa de '+s.doses[i]+' kJ')
  }
  const e=d.evento,a=k<0?'':'Grelha '+B.nomes[k]+'　·　';
  let dica='Mire em A, B ou C　·　'+s.concluidos+' / 3';
  if(k>=0)dica=a+(!s.resta[k]?'Concluída. Mire em outra grelha.':s.resta[k]<s.cargas[k]?'Restam '+fmt(s.resta[k],1)+' kJ　·　Mantenha o programa inicial':'Escolha o programa e segure Jato');
  if(e?.r==='rever'&&d.tempo<e.ate&&e.k===k&&s.doses[d.indice]===e.dose)dica=a+'Programa recusado. Confira a fórmula.';
  if(d.atingido>=0&&k===d.atingido)dica=a+'Restam '+fmt(s.resta[k],1)+' kJ　·　−'+s.t.bomba+' kJ/s';
  if(idx===0&&k>=0&&s.resta[k]&&s.resta[k]<s.cargas[k]&&d.atingido===k){
   dica=a+fmt(300+s.resta[k]/1.5,1)+' K　·　Restam '+fmt(s.resta[k],1)+' kJ'
  }
  if(d.trava&&s.concluidos&&s.concluidos<3)dica='Grelha pronta　·　Solte o jato e mire em outra';
  texto('b33Efeito',dica);$('b33Mira').classList.toggle('noAlvo',k>=0&&!!s.resta[k])
 }
 function calar(){
  if(alarme.g)alarme.g.gain.setTargetAtTime(0,ac.currentTime,.03)
 }
 function audio(){
  if(muted||!ac||modo==='pausa'||modo==='formula')return;
  if(!alarme.g){
   const o=ac.createOscillator(),g=ac.createGain();o.type='sine';o.connect(g);g.connect(ac.destination);
   g.gain.value=0;o.start();alarme.g=g;alarme.o=o
  }
  tocar();
  const tempo=ac.currentTime,d=jogo.d,n=Math.abs(d.p.v)/28,rua=modo==='rua',agua=modo==='jato'&&d.pacotes.length;
  const suave=(a,x)=>a.setTargetAtTime(x,tempo,.053);
  suave(alarme.g.gain,rua?.024:0);suave(alarme.o.frequency,644+151*Math.sin(t*4.2));
  suave(motor.frequency,37+57*n);suave(motor.extra.frequency,54+88*n);
  suave(banda.vento.gain,agua?.29:n*.061+(rev?.105:0));suave(banda.pneus.gain,agua?.22:n*.056);suave(banda.ventilador.gain,agua?.15:0);
  suave(volume.gain,rua?.071+.058*n:agua?.12:.015)
 }
 function quadro(dt){
  if(!cena)return;
  if(document.hidden){suspender();return}
  const pausa=modo==='pausa'||modo==='formula';
  if(!pausa)t+=dt;
  const {d}=jogo,anterior=d.fase;
  if(modo==='rua'||modo==='jato'||modo==='festa'){
   const toq=[...toques.values()];
   const pressionado=(a,b)=>Number(keys.has(a)||keys.has(b)||toq.includes(a));
   const a={frente:pressionado('KeyW','ArrowUp')-pressionado('KeyS','ArrowDown'),lado:pressionado('KeyA','ArrowLeft')-pressionado('KeyD','ArrowRight'),abrir:!!pressionado('Space','Space'),parar:keys.has('Space')};
   jogo.passo(dt,a,e=>{if(rev)carreira.registrar(d.s);if(e.r==='fim'||e.r==='pronto')bip(true);else bip(false)});
   if(d.fase!==anterior){
    if(d.fase==='jato')chegar();
    if(d.fase==='festa')mudar('festa');
    if(d.fase==='fim')resultado()
   }
  }
  const alvo={x:d.s.t.x,z:d.s.t.z+14};
  const percurso=rota(d.p,alvo);
  cena33.render(d,pausa?voltar:modo,cena.t+t,pausa?0:dt,curta,alto,percurso);
  if(modo==='rua')mapa(percurso);
  if(modo==='jato'){
   const {x,y}=d.mira.p;
   const [u,v]=cena33.projetar({x:x+d.s.t.x,y,z:d.s.t.z});
   $('b33Mira').style.transform='translate('+u+'px,'+v+'px) translate(-50%,-50%)';painel()
  }
  audio()
 }
 return {montar,entrar,faixa,pausa,suspender,tecla,quadro,get ativa(){return !!cena},get premio(){return todas()},
  get revanche(){if(!cena||!rev)return null;const s=jogo.d.s,g=R.atual(s);return {n:s.rev.n,tipo:g?.j,k:g?.k,total:s.concluidos,pistas:s.rev.pistas,erro:s.rev.primeiro,premio:carreira.premio,suv:jogo.d.suv,progresso:carreira.fichas}},
  get estado(){if(!cena)return null;const {p,s,tempo,mira,indice}=jogo.d;return {modo,idx,x:p.x,z:p.z,v:p.v,tempo,calor:s.resta.slice(),precisao:B.precisao(s),erros:s.erro,mira:mira.k,indice,selos:recordes.slice()}}}
})();
