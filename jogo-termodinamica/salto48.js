'use strict';
const salto48=(()=>{
 const circuito=circuito48,modo=()=>$('ar48'),get=id=>$('aq'+id),num=n=>n.toFixed(2).replace('.',',');
 const b=(id,txt,cls='')=>'<button type="button" id="aq'+id+'" class="'+cls+'">'+txt+'</button>';
 const ligar=(id,acao)=>{if(get(id))get(id).onclick=acao};
 const txt=(id,s)=>{const m=get(id);if(m&&m.textContent!==s)m.textContent=s};
 const chave='orla.arraia.48.1';
 let f=null,perito=0,recorde=0,gravado=true,serial=0;
 try{const a=Number(localStorage.getItem(chave));if(a>=10&&a<=120)recorde=a;const v=Number(localStorage.getItem(chave+'.perito'));if(recorde&&v>=10&&v<=120)perito=v}catch{gravado=false}
 const preparar=()=>{limpar();silenciar();last=performance.now();modo().focus({preventScroll:true})};
 const apertar=(id,botao)=>{
  const el=get(id);
  el.onpointerdown=e=>{if(!f||f.pausa)return;e.preventDefault();el.setPointerCapture(e.pointerId);keys.add(botao)};
  el.onpointercancel=el.onpointerup=el.onlostpointercapture=()=>keys.delete(botao)
 };
 function abrir(){
  if(f||!plantao.livreNaFeira()||usinaVentos.ativa||altitude23.ativa||raliSol.ativa||postalOrla.destino())return;
  if(plantao.emProva)return plantao.resumirProva();
  if(roteiro25.dados().atual())return atlas25.abrirMapa(0,'turnos');
  if(plantao.temRota){aviso('Conclua o chamado em curso para pilotar na baía.');return}
  if(paused)fechar();
  baia48.construir();fecharCena();faixa45.sair();volta27.limparGuia();
  f={inicio:elapsed,tempo:0,voltar:{modo:mode,hud:$('hud').hidden,vidro:$('glass').hidden,
   nitro:$('nitroFX').style.opacity,car:carro.visible,pessoa:avatar.root.visible,alvo:zona.visible,noite,
   setas:arrows.map(o=>o.visible),fov:camera.fov}};
  zona.visible=carro.visible=avatar.root.visible=false;arrows.forEach(a=>a.visible=false);
  mode=0;drag=null;orbit=lift=0;boost=cooling=braking=accelerating=false;
  player.v=0;cabineOrla.atualizar(false,0);
  $('hud').hidden=$('glass').hidden=$('notice').hidden=true;$('nitroFX').style.opacity='0';
  if(!noite)mudarLuz();
  modo().hidden=false;document.body.classList.add('emArraia48');
  menu();quadro(0)
 }
 function sair(estudo=false){
  if(!f)return;
  const a=f.voltar;f=null;preparar();baia48.ocultar();
  document.body.classList.remove('emArraia48');modo().hidden=true;modo().replaceChildren();
  if(camera.view?.enabled)camera.clearViewOffset();
  camera.zoom=1;camera.fov=a.fov;camera.up.set(0,1,0);camera.updateProjectionMatrix();
  if(a.noite!==noite)mudarLuz();
  mode=a.modo;cameraYaw=player.yaw;orbit=lift=0;
  $('hud').hidden=a.hud;$('glass').hidden=a.vidro;$('nitroFX').style.opacity=a.nitro;
  zona.visible=a.alvo;carro.visible=a.car;avatar.root.visible=a.pessoa;arrows.forEach((o,i)=>o.visible=a.setas[i]);
  icons();atualizarCarro(0);hud();last=performance.now();lastHud=-1;
  if(estudo)plantao.visitarAtlas('AV37','questao')
 }
 function virar(){f.vista=1-f.vista}
 function luz(){mudarLuz();if(get('Sol'))get('Sol').innerHTML=icon(noite?'moon':'sun')}
 function som48(){som();if(get('Audio'))get('Audio').innerHTML=icon(muted?'mute':'sound')}
 function topo(pausa){
  return '<div class="aqControles">'+b('Audio',icon(muted?'mute':'sound'))+b('Sol',icon(noite?'moon':'sun'))+
   b('Cam',icon('camera'))+b('Esc',icon(pausa?'pause':'close'))+'</div>'
 }
 function botoes(pausa){
  for(const [id,label,acao] of [['Audio','Alternar som',som48],['Sol','Alternar iluminação',luz],['Cam','Alternar câmera',virar],
    ['Esc',pausa?'Pausar':'Voltar à cidade',pausa?suspender:()=>sair()]]){
   get(id).ariaLabel=label;ligar(id,acao)
  }
 }
 function menu(){
  baia48.limpar();
  Object.assign(f,{fase:'capa',pausa:false,vista:0,tempo:0,acum:0,p:null,barco:null,novo:false});
  modo().className='aqCapa';
  modo().innerHTML=topo(false)+'<article class="aqCartaz">'+
   '<div class="aqTag">'+icon('flag')+' BAÍA DO SOL &nbsp; / &nbsp; SOP-CE</div><h1>ARRAIA <i>48</i></h1>'+
   '<div class="aqLinha"><span>605 m</span><span>4 saltos</span><span>3 pilotos</span></div>'+
   '<p>Escolha a rampa de <b>menor entropia gerada</b> para ganhar mais impulso. Acerte três postos e a questão final para liberar o passeio.</p>'+
   '<p class="aqNota"><b>A / D</b> Segure para virar. &nbsp; <b>Espaço</b> Faça a manobra no salto.</p>'+
   b('Ir','Correr na baía '+icon('right'),'aqPri')+
   '<div class="aqDupla">'+b('Como','Como jogar')+b('Solto',recorde?'Pilotar livre':icon('lock')+' Passeio')+'</div>'+
   (recorde?b('Tecnico','Classe técnica '+(perito?' · '+num(perito)+' s':icon('right')))+'<small>Melhor tempo na classe inicial &nbsp; '+num(recorde)+' s</small>':'')+
   (gravado?'':'<small>Progresso local apenas nesta sessão.</small>')+'</article>';
  botoes(false);ligar('Ir',partir);ligar('Tecnico',tecnico);ligar('Como',manual);ligar('Solto',recorde?passeio:manual);preparar()
 }
 function teoria(){
  return '<p>'+exergia48.teoria+'</p><p>Por exemplo, com QH = 360 kJ, TH = 600 K e T₀ = 300 K, o máximo é 180 kJ. Se Sger vale 0,10 ou 0,20 kJ/K, perdem-se respectivamente 30 e 60 kJ de trabalho possível. Os módulos entregam 150 e 120 kJ por ciclo.</p>'
 }
 function manual(){
  f.fase='manual';modo().className='aqModal';
  modo().innerHTML='<article class="aqFolha"><div class="aqTag">SOP-CE &nbsp; / &nbsp; EXERGIA</div><h2>A arte de saltar</h2>'+
   '<p>O motor acelera e acompanha o traçado. Segure <b>A ou D</b>, as setas ou os botões de direção para deslocar a moto. Solte quando o painel destacar a sua rampa. Entre por ela desde a base.</p>'+
   '<p>Compare a <b>entropia gerada por ciclo</b> em kJ/K. Com as mesmas fontes e o mesmo calor recebido, busque o menor valor. Cruzar pelo meio não soma pontos. Ao subir no ar, toque em <b>Manobra</b> ou aperte <b>Espaço</b> para prolongar o impulso.</p>'+
   '<p>Escolha o melhor módulo em <b>três dos quatro postos</b> e acerte o cálculo de treino para ganhar o passeio. O lugar no pódio é um desafio extra. Os dados da corrida são fictícios.</p>'+teoria()+b('Voltar','Voltar à largada','aqPri')+'</article>';
  ligar('Voltar',menu);preparar()
 }
 function tecnico(){
  if(!recorde)return;
  f.fase='manual';modo().className='aqModal';
  modo().innerHTML='<article class="aqFolha"><div class="aqTag">CLASSE TÉCNICA &nbsp; / &nbsp; T₀ × Sger</div><h2>Compare as perdas</h2>'+
   '<p>Um painel mostra <b>Sger em kJ/K</b>. O outro já informa a <b>exergia destruída X em kJ</b>. Os dois valores são por ciclo. Calcule X = T₀ × Sger no primeiro e entre na rampa com a menor perda em kJ.</p>'+
   '<p>Se T₀ é 300 K, uma leitura de 0,20 kJ/K equivale a 60 kJ destruídos. Uma rampa com perda de 45 kJ rende mais trabalho com as mesmas fontes e o mesmo calor de entrada.</p>'+
   '<p>A aproximação ocorre em câmera lenta para você fazer a conta. O cronômetro acompanha o tempo da simulação. Use <b>Q</b> ou toque no painel das rampas para alternar o ritmo.</p>'+
   b('Desafio','Largar na classe técnica','aqPri')+b('Voltar','Voltar à largada')+'</article>';
  ligar('Desafio',()=>iniciarProva(true));ligar('Voltar',menu);preparar()
 }
 function partir(){iniciarProva(false)}
 function repetir(){iniciarProva(f.tecnico)}
 function iniciarProva(tecnico){
  if(tecnico&&!recorde)return;
  baia48.limpar();preparar();
  const postos=exergia48.gerar((Date.now()+ ++serial*6547)%8400);
  Object.assign(f,{fase:'pre',tecnico,foco:tecnico,pausa:false,p:circuito.criar(postos),vista:0,acum:0,tempo:0,espera:2.4,novo:false,tentativa:0});
  hud48();if(muted&&!ac)som48()
 }
 function passeio(){
  if(!recorde)return;
  baia48.limpar();preparar();
  Object.assign(f,{fase:'livre',pausa:false,barco:mareMotor.criar(111,-35,1.09),tempo:0,acum:0,vista:0});
  hud48()
 }
 function manobra(){
  if(f.fase==='corrida'&&!f.pausa)circuito.manobra(f.p)
 }
 function hud48(){
  const livre=f.fase==='livre';modo().className='aqProva';
  modo().innerHTML=topo(true)+
   '<div class="aqStatus"><div class="aqTag">'+icon('flag')+(livre?'PASSEIO':'ARRAIA 48')+'</div>'+
   '<strong id="aqVel"></strong><span id="aqKm"></span>'+
   (livre?'':'<div class="aqBarra"><i id="aqRisco"></i></div><span id="aqPontos"></span>')+'</div>'+
   (livre?'':'<div id="aqPortas"><small id="aqTrecho"></small><div id="aqVals"><b id="aqA"></b><b id="aqB"></b></div><em id="aqUn"></em>'+(f.tecnico?'<span id="aqFoco"></span>':'')+'</div>')+
   '<div id="aqAviso" role="status" hidden></div>'+
   '<div class="aqPad">'+b('Esq',icon('left')+'<kbd>A</kbd>')+b('Dir',icon('right')+'<kbd>D</kbd>')+'</div>'+
   (livre?'<div class="aqPad aqMotor">'+b('Re',icon('down')+'<kbd>S</kbd>')+b('Gas',icon('up')+'<kbd>W</kbd>')+'</div>':
   b('Pulo','Manobra <kbd>Espaço</kbd>'))+
   '<section id="aqPausa" class="aqModal" hidden></section>';
  botoes(true);
  for(const [id,k,nome] of [['Esq','KeyA','Virar à esquerda'],['Dir','KeyD','Virar à direita'],['Re','KeyS','Frear e dar ré'],['Gas','KeyW','Acelerar']]){
   if(get(id)){apertar(id,k);get(id).ariaLabel=nome}
  }
  if(!livre){
   if(f.tecnico){
    const z=get('Portas');z.classList.add('aqTecnica');z.tabIndex=0;z.setAttribute('role','button');
    z.onclick=()=>{f.foco=!f.foco;dados()}
   }
   get('Pulo').onpointerdown=e=>{e.preventDefault();manobra()};ligar('Pulo',manobra)
  }
  dados()
 }
 function visor(m,j,tecnico){
  const exibeS=(j+1)%2;
  const valor=(v,k)=>!tecnico?num(v.s):k===exibeS?num(v.s)+' kJ/K':v.x+' kJ';
  return {a:'A  '+valor(m.lados[0],0),b:'B  '+valor(m.lados[1],1),
   dica:tecnico?'T₀ '+m.t0+' K  ·  Menor X = T₀ × Sger':'Menor Sger  ·  kJ/K por ciclo'}
 }
 function dados(){
  if(f.fase==='livre'){
   const q=f.barco;
   txt('Vel',Math.round(Math.abs(q.v)*3.6)+' km/h');txt('Km','Baía do Sol');
   get('Aviso').hidden=f.tempo>3;txt('Aviso','W / S  ·  Acelerar e frear');return
  }
  const p=f.p,j=p.escolhas.length,m=p.postos[j],u=get('Aviso');
  txt('Vel',p.lugar+'º  ·  '+Math.round(p.v*3.6)+' km/h');
  txt('Km',num(p.tempo)+' s     ·     '+Math.ceil(circuito.fim-p.s)+' m');
  get('Risco').style.width=p.s*100/circuito.fim+'%';
  txt('Pontos','Acertos '+p.certas+'/4   ·   Saltos '+p.saltos);
  const d=circuito.marcas[j]-p.s-circuito.comprimento;
  const travou=p.trava!==null;
  const painel=get('Portas');painel.hidden=!m||!!p.voo;
  const podePular=travou&&p.trava>=0&&!p.reservou||p.voo&&!p.voo.fez&&p.voo.t<p.voo.dur*.55;
  get('Pulo').classList.toggle('aqAtivo',!!podePular);
  if(m&&!p.voo){
   const l=travou?p.trava:circuito.lado(p);
   txt('Trecho',travou?'RAMPA  0'+(j+1):'POSTO  0'+(j+1)+'   /   '+Math.ceil(d)+' m');
   const r=visor(m,j,f.tecnico);txt('A',r.a);txt('B',r.b);
   get('A').classList.toggle('aqMarcado',l===0);get('B').classList.toggle('aqMarcado',l===1);
   txt('Un',r.dica);if(f.tecnico){txt('Foco',f.foco?'Q · Câmera lenta ativada':'Q · Ativar câmera lenta');painel.setAttribute('aria-pressed',String(f.foco))}
  }
  let msg='';
  if(f.fase==='pre')msg='Prepare-se  '+Math.ceil(f.espera);
  else if(p.voo)msg=p.voo.fez?'Manobra!':podePular?'Manobra agora!':'Aterrissando';
  else if(travou&&p.trava!==-1)msg=p.reservou?'Manobra pronta!':'Manobra agora!';
  else if(p.anuncio>p.tempo)msg=p.evento;
  else if(p.s>circuito.curva-26&&p.s<circuito.volta)msg='Curva à direita  ·  trajeto assistido';
  else if(p.tempo<2.35)msg='Segure A ou D para alinhar';
  else if(p.boost>.2)msg='Impulso  +';
  else if(j===4)msg='Reta final';
  u.hidden=!msg;txt('Aviso',msg)
 }
 function suspender(){
  if(!f||f.pausa||!['pre','corrida','livre'].includes(f.fase))return;
  f.pausa=true;preparar();
  const livre=f.fase==='livre',a=get('Pausa');a.hidden=false;
  for(const e of modo().children)if(e!==a)e.inert=true;
  a.innerHTML='<article class="aqFolha"><div class="aqTag">ARRAIA 48 &nbsp; / &nbsp; PAUSA</div><h2>'+(livre?'Passeio na baía':'Corrida na baía')+'</h2>'+
   (livre?'<p>W acelera, S freia e dá ré. Vire com A e D. R volta à posição de partida. Use C para alternar a vista.</p>':
    '<p>Segure A ou D até destacar '+(f.tecnico?'a menor perda em kJ. Converta a entropia por X = T₀ × Sger.':'a menor entropia gerada.')+' Mantenha a direção até a base da rampa. Use Espaço na rampa ou no início do salto.</p><details><summary>Por que escolher o menor valor?</summary>'+teoria()+'</details>')+
   b('Retomar','Retomar','aqPri')+'<div class="aqDupla">'+b('Nova',livre?'Reposicionar':'Nova corrida')+b('Inicio','Largada')+'</div>'+b('Fim','Voltar à cidade')+'</article>';
  ligar('Retomar',retomar);ligar('Nova',livre?passeio:repetir);ligar('Inicio',menu);ligar('Fim',()=>sair());
  get('Retomar').focus({preventScroll:true})
 }
 function seguranca(){
  f.pausa=true;preparar();
  const a=document.createElement('section');a.id='aqPausa';a.className='aqModal';
  for(const e of modo().children)e.inert=true;
  modo().appendChild(a);
  a.innerHTML='<article class="aqFolha"><h2>Sair desta corrida?</h2><p>Voltar à largada encerra esta tentativa. O recorde já salvo é mantido.</p>'+b('Retomar','Continuar aqui','aqPri')+b('Fim','Voltar à largada')+'</article>';
  ligar('Retomar',retomar);ligar('Fim',menu);get('Retomar').focus({preventScroll:true})
 }
 function retomar(){
  f.pausa=false;const a=get('Pausa');a.hidden=true;a.replaceChildren();if(['festa','resultado'].includes(f.fase))a.remove();
  for(const e of modo().children)e.inert=false;
  preparar()
 }
 function chegada(){
  preparar();baia48.limpar();f.fase='festa';f.vista=0;f.tempo=0;
  const p=f.p;
  modo().className='aqFesta';modo().innerHTML='<article class="aqTrofeu"><div class="aqTag">CHEGADA &nbsp; / &nbsp; '+num(p.tempo)+' s</div>'+
    '<h2>'+(p.lugar===1?'Vitória!':p.lugar+'º lugar')+'</h2>'+
    '<p>'+p.certas+' / 4 acertos &nbsp; · &nbsp; '+p.bonus+' manobra'+(p.bonus===1?'':'s')+'</p>'+
    b('Conta','Questão da corrida '+icon('right'),'aqPri')+'<div class="aqDupla">'+b('Nova','De novo')+b('Inicio','Largada')+'</div></article>';
  ligar('Conta',questao);ligar('Nova',repetir);ligar('Inicio',menu);bip(p.lugar===1)
 }
 function questao(){
  f.questao=exergia48.questao(f.p.postos,f.p.escolhas,f.tentativa);resultado()
 }
 function balanco(p){
  return '<details id="aqTabela"><summary>Conferir os quatro postos</summary><p>Valores por ciclo. Sger em kJ/K, exergia destruída X e trabalho W em kJ. O melhor lado tem menor Sger. As barras repartem o trabalho máximo entre trabalho entregue em verde e exergia destruída em laranja.</p>'+
  p.postos.map((m,j)=>{
   const l=m.lados,r=p.escolhas[j];
   return '<div class="aqPosto"><b>0'+(j+1)+' &nbsp; · &nbsp; '+(r===-1?'Sem salto':'Escolha '+('AB'[r]))+' &nbsp; · &nbsp; Melhor '+('AB'[m.melhor])+'</b>'+
    '<span>T₀ '+m.t0+' K · TH '+m.th+' K · QH '+m.q+' kJ</span>'+
    l.map((q,i)=>'<span>'+('AB'[i])+' &nbsp; Sger '+num(q.s)+' &nbsp; · &nbsp; X '+q.x+' &nbsp; · &nbsp; W '+q.w+'</span><i class="aqEnergia" aria-hidden="true"><i style="width:'+(q.w/m.rev*100)+'%"></i></i>').join('')+'</div>'
  }).join('')+teoria()+'</details>'
 }
 function resultado(op=-1){
  const p=f.p,q=f.questao,fez=op>=0,certa=op===q.correta,elegivel=p.certas>=3;
  f.fase='resultado';preparar();
  if(certa){
   const melhor=f.tecnico?perito:recorde;
   if(elegivel&&(!melhor||melhor>p.tempo)){
    if(f.tecnico)perito=p.tempo;else recorde=p.tempo;f.novo=true;
    try{localStorage.setItem(chave+(f.tecnico?'.perito':''),String(p.tempo))}catch{gravado=false}
   }
   bip(true)
  }else if(fez)efeito('erro');
  const estado=!elegivel?'Treino livre. Acerte três postos na próxima corrida para disputar o passe.':
   certa?(f.novo?'Novo recorde! ':'')+(f.tecnico?'Classe técnica concluída.':'Passeio e classe técnica liberados.'):'Percurso válido. Acerte a conta para liberar a moto.';
  modo().className='aqModal';
  modo().innerHTML='<article class="aqFolha"><div class="aqTag">E1 &nbsp; / &nbsp; TREINO AUTORAL SEM NOTA</div>'+
   '<h2>'+q.tema+'</h2><small>'+p.certas+' / 4 postos · '+estado+'</small><p id="aqTexto">'+q.texto+'</p>'+
   '<div class="aqResp">'+q.opcoes.map((v,i)=>'<button data-aq="'+i+'" '+(fez?'disabled':'')+' class="'+(fez&&i===q.correta?'aqSim':i===op?'aqNao':'')+'"><b>'+'ABCDE'[i]+'</b> '+v+'</button>').join('')+'</div>'+
   (fez?'<p id="aqSolucao" role="status"><b>'+(certa?'Acertou!':'Correta '+'ABCDE'[q.correta]+'.')+'</b> '+q.solucao+'</p>'+balanco(p):'')+
   (fez&&!certa?b('Outra','Tentar outra questão','aqPri'):certa&&elegivel?b('Passear','Pilotar livremente','aqPri'):'')+
   '<div class="aqDupla">'+b('Nova','Nova corrida')+b('Inicio','Largada')+'</div><div class="aqDupla">'+b('Atlas','Plantão · AV37')+b('Fim','Voltar à cidade')+'</div>'+
   (gravado?'':'<p>Seu recorde vale nesta sessão.</p>')+'</article>';
  for(const el of modo().querySelectorAll('[data-aq]'))el.onclick=()=>resultado(+el.dataset.aq);
  ligar('Outra',()=>{f.tentativa++;questao()});ligar('Passear',passeio);ligar('Nova',repetir);ligar('Inicio',menu);
  ligar('Atlas',()=>sair(true));ligar('Fim',()=>sair());modo().focus({preventScroll:true});
  if(fez)get('Solucao').scrollIntoView({block:'nearest'})
 }
 function tecla(e){
  const k=e.code;
  if(k==='Tab'||(k==='Space'||k==='Enter')&&e.target instanceof HTMLElement&&e.target.matches('summary,button:focus-visible'))return;
  if(k==='Escape'){
   e.preventDefault();if(e.repeat)return;
   if(f.pausa)return retomar();
   if(['livre','pre','corrida'].includes(f.fase))return suspender();
   if(f.fase==='capa')return sair();
   if(f.fase==='festa'||f.fase==='resultado')return seguranca();
   return menu()
  }
  if(f.pausa)return;
  if(f.fase==='resultado'){
   if(/^Key[A-E]$/.test(k)&&!e.repeat){e.preventDefault();modo().querySelectorAll('[data-aq]')[k.charCodeAt(3)-65]?.click()}
   return
  }
  if(f.fase==='manual')return;
  e.preventDefault();if(e.repeat)return;
  if(k==='KeyV')return som48();
  if(k==='KeyL')return luz();
  if(k==='KeyC')return virar();
  if(f.fase==='capa'){
   if(k==='KeyH')manual();
   if(k==='Space'||k==='Enter')partir();
   return
  }
  if(f.fase==='festa'){
   if(k==='Space'||k==='Enter')questao();
   return
  }
  if(f.tecnico&&['pre','corrida'].includes(f.fase)&&(k==='KeyQ'||k==='Enter'&&e.target===get('Portas'))){f.foco=!f.foco;dados();return}
  if(f.fase==='livre'&&k==='KeyR')return passeio();
  if(k==='Space'&&f.fase==='corrida')return manobra();
  keys.add(k)
 }
 function audio(dt){
  if(!ac||muted||!banda)return;
  const t=ac.currentTime,p=f.p;
  const v=Math.abs(f.fase==='livre'?f.barco.v:p.v)/25;
  const ar=f.fase==='corrida'&&p.voo;
  banda.out.gain.setTargetAtTime(.6,t,.064);
  banda.vento.gain.setTargetAtTime(.042+v*.19,t,.07);
  banda.pneus.gain.setTargetAtTime(ar?.006:.09*v,t,.04);
  volume.gain.setTargetAtTime(.016+v*.039,t,.04);
  motor.frequency.setTargetAtTime(59+v*112+Math.sin(f.tempo*8)*5+(ar?46:0),t,.065);
  if(!radio||t<banda.t)return;
  const j=banda.beat++%32;
  banda.t=t+.129;
  if(!(j%4))nota(banda.pads,t,119,40,.16,.283,'sine');
  if(j%4===2)nota(banda.pads,t,120,46,.074,.21,'triangle');
  if(j%3===0||j%8===5){
   const g=[220,330,440,415.3,329.63,246.94,277.18,329.63][(j>>2)%8];
   nota(banda.pads,t,g,g,.038,.26,'triangle');nota(banda.pads,t+.028,g*1.5,g*1.5,.018,.34)
  }
 }
 function avanca(h,d){
  if(f.fase==='livre'){
   const acelerar=+(keys.has('KeyW')||keys.has('ArrowUp'))- +(keys.has('KeyS')||keys.has('ArrowDown'));
   mareMotor.mover(f.barco,acelerar,-d,keys.has('Space'),false,posVeleiros)
  }else if(f.fase==='pre'){
   f.espera-=h;if(f.espera<=0){f.fase='corrida';efeito('largada')}
  }else if(f.fase==='corrida'){
   const p=f.p,a=p.voo,b=p.certas;
   circuito.passo(p,h,d);
   if(!a&&p.voo)efeito(p.certas>b?'portal':'turbo');
   if(a&&!p.voo&&a.fez)efeito('turbo');
   if(p.fim)chegada()
  }
 }
 function quadro(dt){
  if(!f||f.pausa)return;
  if(f.fase==='corrida'&&f.foco){
   const falta=circuito.marcas[f.p.escolhas.length]-f.p.s;
   if(!f.p.voo&&falta<87&&falta>18)dt*=.45
  }
  f.tempo+=dt;
  const d=+(keys.has('KeyD')||keys.has('ArrowRight'))- +(keys.has('KeyA')||keys.has('ArrowLeft'));
  f.acum+=dt;
  while(f.acum>=circuito.hz-1e-10){f.acum-=circuito.hz;avanca(circuito.hz,d)}
  if(['pre','corrida','livre'].includes(f.fase)){dados();audio(dt)}
  baia48.ver(f,dt)
 }
 function perto(){
  return !f&&walking&&Math.hypot(player.x-18.6,player.z+57)<4.2&&plantao.livreNaFeira()&&!plantao.temRota&&!plantao.destino()&&!postalOrla.destino()&&!near
 }
 function livre(x,z){return Math.abs(x-19.19)>.52||Math.abs(z+57)>2.1}
 function montar(){baia48.orla();$('goArraia48').onclick=()=>{iniciar();abrir()}}
 return {perto,livre,montar,abrir,tecla,quadro,suspender,get ativa(){return !!f},get estado(){return f},get recorde(){return recorde},get perito(){return perito},visor}
})();
