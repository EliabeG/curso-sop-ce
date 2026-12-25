'use strict';
const vooLivre=(()=>{
 const A=termicaAerea,fmt=(n,d=1)=>n.toFixed(d).replace('.',','),sinal=(v,d=1)=>(v>=.5*10**(-d)?'+':'')+fmt(v,d);
 const chave='orla-voo-1',cores=['Horizonte','Ametista','Solar','Aurora','Eclipse'];
 const ficha={estrelas:[0,0,0],selos:[false,false,false],cor:0,voz:false,ajuda:true};
 const niveis=()=>ficha.estrelas.filter(x=>x>0).length+Number(ficha.selos.every(Boolean));
 try{
  const t=JSON.parse(localStorage.getItem(chave));
  if(Array.isArray(t?.estrelas)&&t.estrelas.length===3&&t.estrelas.every(v=>Number.isInteger(v)&&v>=0&&v<=3)){
   ficha.estrelas=t.estrelas;
   if(Array.isArray(t.selos)&&t.selos.length===3)ficha.selos=t.selos.map((x,j)=>x===true&&t.estrelas[j]>0);
   ficha.voz=t.voz===true;ficha.ajuda=t.ajuda!==false;
   if(Number.isInteger(t.cor)&&t.cor>=0&&t.cor<=niveis())ficha.cor=t.cor;
  }
 }catch{}
 function guardar(){try{localStorage.setItem(chave,JSON.stringify(ficha))}catch{aviso('Progresso apenas nesta sessão.')}}
 let fase='',indice=0,b=null,lia,principal,anterior=null,acum=0,angulo=0,lateral=0,inclina=0;
 let tempo=0,anuncio=0,expressao=0,rotulo='',narrando=false,saidaSom=null,acesa=false;
 const reduzir=matchMedia('(prefers-reduced-motion: reduce)'),sintese=window.speechSynthesis;
 const luz=new T.DirectionalLight(0xffdac2,1.05);luz.position.set(116,4.6,269);
 luz.target.position.set(115,2.3,265);scene.add(luz,luz.target);luz.visible=false;
 const voz=()=>sintese?.getVoices().filter(v=>v.localService&&/^pt[-_]br/i.test(v.lang)).sort((a,b)=>Number(/maria/i.test(b.name))-Number(/maria/i.test(a.name)))[0];
 function calar(){if(narrando&&sintese)sintese.cancel();narrando=false}
 function dizer(texto,duracao=5){
  rotulo=texto;anuncio=duracao;expressao=duracao;
  const v=voz();
  if(!ficha.voz||muted||!v)return;
  calar();
  try{
   const fala=new SpeechSynthesisUtterance(texto);fala.lang='pt-BR';fala.rate=1.04;fala.voice=v;
   fala.onend=fala.onerror=()=>{narrando=false};
   sintese.speak(fala);narrando=true;
  }catch{narrando=false}
 }
 function botaoVoz(){
  $('airVoice').disabled=!voz();$('airVoice').textContent=voz()?'Voz · '+(ficha.voz?'sim':'não'):'Só legendas';
 }
 if(sintese){sintese.addEventListener?.('voiceschanged',botaoVoz);sintese.getVoices()}
 function perto(){return !fase&&walking&&!race&&!rastro.ativo&&!resgate.ativo&&!festival.ativo&&Math.hypot(player.x-115,player.z-265)<4.7}
 function convite(){
  const d=Math.hypot(player.x-19.5,player.z-275);
  const local=(!fase&&!race&&!rastro.ativo&&!festival.ativo&&!resgate.ativo&&((walking&&portoAereo.ehCais(player.x,player.z))||d<18));
  $('meetAir').hidden=!local;
  if(local)$('meetAir').innerHTML=perto()?'Falar com Lia <kbd>E</kbd>':'Voo sobre a baía <kbd>Z</kbd>';
 }
 function mudar(n){
  fase=n;limpar();drag=null;document.body.classList.remove('noCesto');
  document.body.classList.toggle('aereo',!!n);document.body.classList.toggle('noCais',n==='cais');
  $('air').hidden=!n;$('airLive').hidden=n!=='voo';$('airTalk').hidden=n!=='cais';
  $('meetAir').hidden=$('notice').hidden=true;
  luz.visible=n==='cais';if(n){zona.visible=false;arrows.forEach(o=>o.visible=false)}
  last=performance.now();lastHud=-1;
 }
 function escolher(i){
  indice=i;
  const perfil=A.perfis[i],teto=perfil.folga;
  for(const [j,o] of Array.from($('airTrips').children).entries()){
   o.setAttribute('aria-pressed',j===i);o.querySelector('small').textContent=ficha.estrelas[j]?'★'.repeat(ficha.estrelas[j])+(ficha.selos[j]?'  ✓ Lia':''):['Iniciante','Intermediário','Avançado'][j]
  }
  $('airText').textContent=[
   'Hoje você pilota. Cruze pelo menos dois portais e pouse no cais do farol. O ar demora a responder, então solte o comando um pouco antes.',
   'Temos uma entrega para as ilhas. O cesto está mais pesado. Passe pelos três portais e traga a carga intacta.',
   'Último voo da noite. A faixa de altura é estreita. Antecipe a descida para passar pelos três portais.'
  ][i];
  $('airRoute').innerHTML='<b>Altitudes</b> '+perfil.alvos.join(' → ')+' m &nbsp; · &nbsp; ±'+teto+' m<br> Limite de pouso de '+fmt(perfil.vel)+' m/s na vertical';
  $('airSkin').hidden=!niveis();$('airSkin').textContent='Cor · '+cores[ficha.cor];
  $('airHelp').textContent='Estabilizador · '+(ficha.ajuda?'sim':'não');
  botaoVoz();dizer($('airText').textContent,7);
 }
 function conversa(){
  if(fase)return pausa();
  if(rastro.ativo)return rastro.pausa();
  if(resgate.ativo)return resgate.pausa();
  if(festival.ativo)return festival.pausa();
  if(race)return pausaProva();
  if(intro){iniciar();if(muted)som()}
  fecharCena();cabineOrla.atualizar(false,0);$('glass').hidden=true;
  if(!anterior){
   anterior={x:player.x,z:player.z,yaw:player.yaw,t:player.t,walking,parked,mode,noite,assisted};
   if(!walking)parked={x:player.x,z:player.z,yaw:player.yaw};
   walking=true;mode=0;recentrar();icons();resgate.fecharConvite();
   boost=cooling=braking=accelerating=false;silenciar();
  }
  ({principal,lia}=portoAereo.iniciar());
  principal.pintar(ficha.cor);tempo=0;b=null;
  Object.assign(player,{x:113.7,z:266.8,yaw:-.66});
  mudar('cais');$('airTrips').innerHTML=A.perfis.map((v,i)=>'<button id="trip'+i+'"><strong>'+v.nome+'</strong><small></small></button>').join('');
  A.perfis.forEach((_,i)=>$('trip'+i).onclick=()=>escolher(i));
  escolher(indice);$('airTalk').scrollTop=0;
  if(paused)fechar();
 }
 function embarcar(){
  if(indice===2&&!noite){mudarLuz();icons()}
  $('light').hidden=indice===2;
  b=A.iniciar(indice,ficha.ajuda);acum=tempo=angulo=lateral=inclina=0;
  b.registros=[[0,0,b.T]];b.passos=0;
  Object.assign(player,{x:122,z:255,yaw:0});mudar('voo');
  $('airLegs').innerHTML='<i></i><i></i><i></i>';
  dizer('Segure para aquecer. O ar sai do envelope e o balão fica mais leve.',5);efeito('largada');
  if(paused)fechar();
 }
 function sair(){
  if(!anterior)return;
  const a=anterior;anterior=null;b=null;silencio();mudar('');
  principal.root.visible=true;principal.root.rotation.set(0,0,0);principal.root.position.set(122,1,255);
  lia.root.position.set(115,1,265);avatar.root.visible=a.walking;
  $('light').hidden=false;if(a.noite!==noite)mudarLuz();
  ({walking,parked,mode}=a);Object.assign(player,{x:a.x,z:a.z,yaw:a.yaw,t:a.t});
  if(saidaSom)saidaSom.gain.setValueAtTime(0,ac.currentTime);
  camera.rotation.z=0;camera.fov=camera.aspect<1?72:57;camera.updateProjectionMatrix();
  recentrar();icons();novaRota(active);assisted=a.assisted;fechar()
 }
 function assistencia(){
  if(!b||b.etapa!==3||b.fim)return;
  if(b.auto&&b.ajuda&&b.z>=A.percurso)return;
  b.auto=!b.auto;limpar();
  dizer(b.auto?'Assumo a descida. Fique de olho na velocidade vertical.':'Você assumiu a aproximação.',3.5);
 }
 function acao(){if(fase==='cais')embarcar();else if(b.etapa===3)assistencia();else pausa()}
 function cameraNova(){if(fase==='voo'){angulo=(angulo+1)%3;lateral=inclina=0;aviso(['Câmera de voo','Vista do cesto','Panorama da cidade'][angulo])}}
 function arrastar(dx,dy){
  if(fase==='voo'){lateral-=dx*.005;inclina=clamp(inclina-dy*.003,-.52,.56)}
 }
 function tecla(e){
  const k=e.code;
  if(['KeyW','KeyS','ArrowUp','ArrowDown'].includes(k))keys.add(k);
  if(e.repeat)return;
  if(k==='KeyE'||k==='Enter')acao();
  if(k==='KeyC')cameraNova();
  if(k==='KeyV')som();
  if(k==='KeyL'&&!(b&&indice===2))iluminar();
  if(k==='KeyR'){lateral=inclina=0;angulo=0}
  if(['KeyT','KeyH','Escape','KeyZ'].includes(k))pausa()
 }
 function passo(dt){
  if(!b||b.fim||paused)return;
  acum+=dt;
  while(acum+1e-10>=A.passo&&!b.fim){
   acum-=A.passo;
   const i=b.etapa,antes=b.partiu,auto=b.auto;
   const cmd=Number(keys.has('KeyW')||keys.has('ArrowUp'))-Number(keys.has('KeyS')||keys.has('ArrowDown'));
   A.avancar(b,cmd);
   if(!antes&&b.partiu){efeito('portal');dizer('Saímos do cais. A faixa verde marca a altura do cesto.',4)}
   if(i<b.etapa){
    const acerto=b.passagens[i].ok;
    efeito(acerto?'portal':'erro');
    dizer(b.acertos+3-b.etapa<b.cfg.minimo?'Não dá mais para vencer. Treine até o fim ou toque nos dados para reiniciar.':(acerto?'Portal confirmado. ':b.passagens[i].erro>0?'Passamos por cima. ':'Passamos por baixo. ')+(i===2?'Escolha o pouso guiado ou controle a descida.':b.cfg.alvos[i+1]>b.h?'Vamos subir.':'Vamos descer.'),4)
   }
   if(!auto&&b.auto)dizer('Estamos sobre o cais. Iniciando pouso guiado.',4);
   if(++b.passos%12===0||b.fim){
    if(b.registros.length>=1200)b.registros.splice(1,1);
    b.registros.push([b.tempo,b.h,b.T]);
   }
   if(b.fim)terminar()
  }
  player.z=255-b.z;
 }
 function somDoAr(){
  if(!ac||!banda||muted)return;
  if(!saidaSom){
   const src=ac.createBufferSource(),f=ac.createBiquadFilter();f.type='lowpass';f.frequency.value=735;
   saidaSom=ac.createGain();saidaSom.gain.value=0;src.buffer=banda.onda;src.loop=true;
   src.connect(f);f.connect(saidaSom);saidaSom.connect(banda.out);src.start();
  }
  const t=ac.currentTime;
  saidaSom.gain.setTargetAtTime(b?.pot/17000*.32||0,t,.043);
  banda.vento.gain.setTargetAtTime(b?.partiu?.068+b.h*.00074:.03,t,.16);
  if(acesa!==(b?.pot>11000)){
   acesa=!acesa;if(acesa)nota(banda.ambiente,t,204,37,.086,.39,'triangle');
  }
 }
 function quadro(dt){
  tempo+=dt;anuncio-=dt;expressao-=dt;
  const largo=camera.aspect>=1,mod=reduzir.matches?0:1;
  const o=principal.root,p=lia.root,eu=avatar.root;
  carro.position.set(parked.x,.008,parked.z);carro.rotation.y=parked.yaw;
  calcada(dt,elapsed);moverTransito(dt);tocar();somDoAr();
  p.position.set(115,1,265);
  if(fase==='cais'){
   eu.visible=false;p.visible=true;p.rotation.y=2.9;
   lia.animar(dt,tempo,tempo<1.55?'aceno':expressao>0?'fala':'espera');
   o.position.set(122,1,255);o.rotation.set(0,0,0);o.visible=true;
   principal.animar(dt,elapsed,.26+.16*Math.sin(tempo*2),noite);
   const a=-.25+.035*Math.sin(tempo*.39)*mod,d=1.68;
   camera.fov=largo?44:57;
   camera.position.set(115+d*Math.sin(a),2.52,265+d*Math.cos(a));
   const r=largo?-.334*camera.aspect:-.02;
   camera.lookAt(115-r*Math.cos(a),largo?2.36:2.06,265+r*Math.sin(a));
  }else{
   const h=1+b.h,z=255-b.z,t=elapsed;
   p.visible=b.z<44;if(p.visible)lia.animar(dt,tempo,'aceno');
   o.visible=true;o.position.set(122,h,z);
   o.rotation.z=(.008*Math.sin(t*.8)+.006*Math.cos(t*.4))*mod;
   principal.animar(dt,elapsed,b.pot/17000,noite);
   eu.visible=angulo!==1;eu.position.set(122,h+.105,z);eu.rotation.y=0;avatar.animate(0,0);
   if(angulo===1){
    camera.fov=largo?70:83;camera.position.set(122,h+1.73,z-.025);
    camera.rotation.set(-.29+inclina,lateral,0,'YXZ');
   }else{
    const dr=angulo===2,distancia=(dr?51:39)*Math.max(1,.82/camera.aspect);
    const a=(dr?1.18:largo?.53:.34)+lateral,alt=dr?20:13.7;
    camera.position.set(122+Math.sin(a)*distancia,Math.max(3.2,h+alt+inclina*28),z+Math.cos(a)*distancia);
    const ajuste=(dr?0:1)*(largo?7.9:6.5);
    camera.fov=largo?49:57;camera.lookAt(122+ajuste*Math.cos(a),h+(dr?8:9.4),z-ajuste*Math.sin(a));
   }
  }
  document.body.classList.toggle('noCesto',fase==='voo'&&angulo===1);
  camera.updateProjectionMatrix();camera.updateMatrixWorld()
 }

 function painel(){
  if(!b)return;
  const i=b.etapa,c=b.cfg,p=c.alvos[i],l=c.folga,alvo=i<3;
  const resto=(alvo?A.pontos[i]:A.percurso)-b.z;
  const d=A.mira(b)-b.h-4*b.v,op=Math.abs(d)<2?0:Math.sign(d);
  $('airNum').textContent=(alvo?'PORTAL 0'+(i+1)+' / 03':'CAIS DO FAROL')+'   ·   DADOS [T]';
  $('airObjective').textContent=alvo?'Mire em '+A.mira(b)+' m':'Pouse a até '+fmt(c.vel)+' m/s';
  $('airDetail').textContent=b.acertos+3-i<c.minimo?'Treino · toque para reiniciar':'Faltam '+Math.ceil(resto)+' m   ·   '+(b.acertos<c.minimo?b.acertos+'/'+c.minimo+' necessários':b.acertos+' certos');
  Array.from($('airLegs').children).forEach((e,j)=>e.className=j>=i?'':b.passagens[j].ok?'passou':'fora');
  $('airTemp').textContent=fmt(b.T)+' K';$('airMass').textContent=fmt(b.m,0)+' kg de ar';
  $('airOp').textContent='Taxa líquida   '+sinal(b.fluxo/1000,2)+' MW';
  $('airBand').style.bottom=(alvo?(p-l)/1.05:0)+'%';
  $('airBand').style.height=(alvo?2*l/1.05:1.8)+'%';
  $('airNeedle').style.bottom=clamp(b.h/1.05,0,100)+'%';
  $('airHeight').textContent=A.leitura(b.h,alvo?p-l:0,alvo?p+l:105)+' m';
  $('airSpeed').textContent=A.leitura(b.v,-c.vel,c.vel,1,true)+' m/s';
  $('airSpeed').classList.toggle('risco',!alvo&&Math.abs(b.v)>c.vel);
  $('airSignal').hidden=anuncio<=0;$('airSignal').textContent='Lia  /  '+rotulo;
  $('airCue').textContent=b.auto?'Pouso guiado':alvo?(!b.partiu?'Segure para aquecer':op===0?'Solte os comandos':op>0?'Aqueça':'Resfrie'):(b.z<492?'Mantenha o cesto no ar':'Desça devagar');
  $('airRange').textContent=alvo?'Faixa de '+(p-l)+' a '+(p+l)+' m':b.z<492?'Até a zona de pouso · '+Math.ceil(492-b.z)+' m':'Vertical · limite de '+fmt(c.vel)+' m/s';
  $('airAid').hidden=alvo;$('airAid').disabled=b.auto&&b.ajuda&&b.z>=A.percurso;
  $('airAid').textContent=b.auto?$('airAid').disabled?'Pousando…':'Assumir [E]':'Pouso guiado [E]';
  for(const k of ['airCool','airHeat']){
   $(k).disabled=b.auto;$(k).classList.toggle('emUso',!b.auto&&b.cmd===(k==='airHeat'?1:-1))
  }
 }
 function estudo(s){
  const antes=A.K/(s.m-s.taxa*A.passo);
  return '<div class="airRead">'+[['Ar no interior',fmt(s.T,2)+' K'],['Massa de ar',fmt(s.m,2)+' kg'],['Equilíbrio',fmt(s.tn,2)+' K'],['Massa suspensa¹',s.cfg.carga+' kg'],['Aquecedor',fmt(s.pot)+' kW'],['Perdas',fmt(s.perdas)+' kW'],['Taxa líquida',sinal(s.fluxo)+' kW'],['Variação de massa',sinal(s.taxa,2)+' kg/s']].map(([k,v])=>'<span>'+k+'<b>'+v+'</b></span>').join('')+'</div>'+
  '<p>¹ Tudo que o balão carrega, incluindo a própria estrutura, sem o ar interno. A temperatura de equilíbrio deixa empuxo e peso iguais.</p>'+
  '<details class="hint"><summary>Por que o balão sobe?</summary><p>O envelope é aberto. Ao aquecer o ar, parte dele sai. O volume e a pressão se mantêm. Com menos massa, o peso diminui. O empuxo continua igual ao peso de '+fmt(A.ar,2)+' kg de ar externo.</p>'+
  '<p>Pela equação do gás ideal, m = PV/(RT). Aqui, m = 100 × 2.200 / (0,287 × '+fmt(s.T,3)+') ≈ '+fmt(s.m,1)+' kg. O ar externo está a 300 K. A massa de ar para flutuar é '+fmt(A.ar,2)+' − '+s.cfg.carga+' = '+fmt(A.ar-s.cfg.carga,2)+' kg.</p>'+
  '<p>Compare as massas. Mesmo mais leve, o balão pode estar descendo por inércia. A força vertical também inclui o arrasto contrário ao movimento.</p></details>'+
  '<details class="hint"><summary>Primeira lei em um sistema aberto</summary><p>Com P = 100 kPa, V = 2.200 m³ e R = 0,287 kJ/(kg·K), mT é constante. Para cᵥ constante, a energia interna U = m cᵥ T também é constante, mesmo quando T muda. O ar que entra ou sai transporta entalpia.</p>'+
  '<p>Taxas no início do último passo de 1/60 s, com T = '+fmt(antes,3)+' K. As perdas são G(T − 300), com G = '+fmt(s.G,3)+' kW/K. O aquecedor menos as perdas dá '+sinal(s.fluxo,2)+' kW.</p>'+
  '<p>dm/dt = −Q̇ líquida / (cₚ T de passagem). Com cₚ = 1,005 kJ/(kg·K), usamos T interna na saída e 300 K na entrada. Neste passo, '+(s.fluxo>0?'saíram ':s.fluxo<0?'entraram ':'troca de ')+fmt(Math.abs(s.taxa)/60,4)+' kg. O modelo do ar despreza as variações de energia cinética e potencial no balanço térmico.</p></details>';
 }
 function ajudaVoo(){
  return '<p>Segure <b>W</b> ou ↑ para aquecer e <b>S</b> ou ↓ para resfriar. No celular, mantenha o botão pressionado. Solte antes do alvo. O aviso considera onde você estará em cerca de quatro segundos, se mantiver a velocidade. A mira pode sair do centro da faixa para compensar a inércia e preparar a próxima manobra.</p>'+
  '<p>O reboque começa a 1 m de altura. Passe com o <b>cesto</b> na faixa verde. O voo termina ao atingir 105 m ou voltar ao nível do cais. A zona de pouso fica entre 492 e 510 m de percurso. Após o terceiro portal use <b>E</b> para pedir o pouso guiado.</p>'+
  '<p>'+(ficha.ajuda?'Ao soltar, o estabilizador freia a subida ou descida. No centro do cais, solte para iniciar o pouso guiado.':'Sem estabilizador, soltar desliga o aquecedor e o ar esfria aos poucos. Peça o pouso com E ou controle a descida até o fim.')+' <b>C</b> troca a câmera. Arraste a vista para olhar em volta. <b>R</b> centraliza.</p>';
 }
 function silencio(){calar();silenciar();if(saidaSom){saidaSom.gain.cancelScheduledValues(ac.currentTime);saidaSom.gain.value=0}}
 function base(){if(anterior.noite!==noite){mudarLuz();icons()}$('light').hidden=false;fase='';conversa()}
 function pausa(){
  if(paused)return;
  silencio();
  abrir('Clube de voo  /  '+A.perfis[indice].nome,b?'Computador de bordo':'Como voar',
    '<div class="row"><button class="secondary" id="airQuit">Sair para a cidade</button>'+(b?'<button class="secondary" id="airAgain">Rotas</button><button class="secondary" id="airNew">Reiniciar</button>':'')+'<button id="airResume" class="primary">Continuar</button></div>'+
    (b?estudo(b)+'<details class="hint"><summary>Controles de voo</summary>'+ajudaVoo()+'</details>':ajudaVoo()+estudo(A.iniciar(indice)))+
    '<p class="footer">Simulação didática com dados fictícios. A atmosfera é uniforme, o reboque avança a 7,5 m/s e os controles regulam um aquecedor e um trocador de calor idealizados.</p>','airInfo');
  $('airQuit').onclick=sair;$('airResume').onclick=fechar;if(b){$('airAgain').onclick=base;$('airNew').onclick=embarcar}
 }

 function grafico(){
  const pontos=b.registros.map(([t,h])=>fmtSVG(28+460*t/b.tempo)+','+fmtSVG(124-h)).join(' ');
  function fmtSVG(n){return n.toFixed(2)}
  return '<svg class="airPlot" role="img" aria-label="Altura em metros ao longo do voo. Pico de '+fmt(b.pico)+' metros." viewBox="0 0 510 148"><path d="M28 24H488M28 74H488M28 124H488" stroke="#ffffff24"/><g fill="#b0d0df" stroke="none" font-size="12"><text x="2" y="28">100</text><text x="7" y="78">50</text><text x="11" y="128">0</text><text x="28" y="144">Altura (m)</text><text x="488" y="144" text-anchor="end">'+fmt(b.tempo)+' s</text></g>'+
   b.passagens.map((p,i)=>'<rect x="'+(23+460*p.t/b.tempo)+'" y="'+(124-b.cfg.alvos[i]-b.cfg.folga)+'" width="10" height="'+(2*b.cfg.folga)+'" fill="'+(p.ok?'#66ffb8':'#ff9065')+'" fill-opacity=".55" stroke="none"/>').join('')+
  '<polyline points="'+pontos+'" stroke="#fff" stroke-width="2.1"/></svg>';
 }
 function montarDesafio(){
  const tarefas=[
   ['No portal 1, se o ar interno aquecesse mais 10 K sem mudar pressão ou volume, o que aconteceria?',[
    ['A massa aumentaria','Para manter mT constante, a massa varia no sentido oposto ao da temperatura.'],
    ['Parte do ar sairia',''],
    ['O empuxo aumentaria','O empuxo depende do volume deslocado e da densidade externa. Ambos são constantes aqui.']],
    'Com T de '+fmt(b.passagens[0].T)+' K e mais 10 K, a massa passaria de '+fmt(b.passagens[0].m)+' para cerca de '+fmt(A.K/(b.passagens[0].T+10))+' kg. Menos peso com o mesmo empuxo favorece a subida.'],
   ['Para manter o cesto em equilíbrio com os '+b.cfg.carga+' kg desta rota, qual deve ser a massa do ar interno? O balão desloca '+fmt(A.ar)+' kg de ar externo.',[
    [fmt(A.ar)+' kg','Ainda falta contar a massa da estrutura e da carga.'],
    [fmt(A.ar+b.cfg.carga)+' kg','Essa soma deixaria o balão mais pesado que o ar deslocado.'],
    [fmt(A.ar-b.cfg.carga)+' kg','']],
    'No repouso, m interna + '+b.cfg.carga+' = '+fmt(A.ar)+' kg. Isso pede '+fmt(A.ar-b.cfg.carga)+' kg de ar a '+fmt(b.tn)+' K.'],
   ['Se a temperatura subir com pressão e volume fixos, o que ocorre com a energia interna total do ar no envelope?',[
    ['Permanece constante',''],
    ['Aumenta junto com T','A energia por unidade de massa aumenta, mas parte do ar sai.'],
    ['Cai junto com a massa','A massa diminui, mas cada quilograma contém mais energia interna.']],
    'U = m cᵥ T e mT = PV/R. Como P, V, R e cᵥ não variam, U é constante. O ar que sai transporta entalpia.']
  ];
  const [texto,alternativas,fim]=tarefas[indice];
  const area=$('airQuiz');
  area.innerHTML='<div class="airName">DESAFIO DA LIA &nbsp; / &nbsp; '+(indice+1)+' DE 3</div><p>'+texto+'</p><div id="airAnswers"></div><div aria-live="polite" id="airFeedback">Acerte nas três rotas para liberar a pintura Eclipse.</div>';
  for(const [nome,pista] of alternativas){
   const btn=document.createElement('button');btn.textContent=nome;
   btn.onclick=()=>{
    if(pista){btn.disabled=true;$('airFeedback').textContent=pista+' Tente de novo.';efeito('erro');return}
    const antes=ficha.selos.every(Boolean);
    ficha.selos[indice]=true;
    if(!antes&&ficha.selos.every(Boolean)){ficha.cor=4;principal.pintar(4)}
    guardar();efeito('portal');
    for(const x of $('airAnswers').children){x.disabled=true;x.classList.toggle('certa',x===btn)}
    $('airFeedback').textContent='Acertou! '+fim+' '+(ficha.selos.every(Boolean)?'Pintura Eclipse liberada.':ficha.selos.filter(Boolean).length+' de 3 selos.');
   };
   $('airAnswers').append(btn);
  }
 }
 function terminar(){
  const ok=b.fim==='sucesso',nova=ok&&!ficha.estrelas[indice];
  const obs={sucesso:'Você trouxe o cesto ao cais a '+fmt(Math.abs(b.v),2)+' m/s.',altura:'Você atingiu o limite de 105 m. Antecipe a frenagem enquanto o balão ainda sobe.',baixo:'O cesto desceu ao nível do cais antes da zona de pouso. Mantenha a altitude até chegar ao cais ou peça ajuda com E após o último portal.',impacto:'Velocidade acima do limite ('+A.leitura(Math.abs(b.v),0,b.cfg.vel,2)+' m/s). Reduza para até '+fmt(b.cfg.vel)+' m/s. Aqueça antes de tocar o cais.',portais:'Aterrissagem suave, mas faltaram portais. Cruze pelo menos '+b.cfg.minimo+' dentro da faixa.'};
  if(ok){
   ficha.estrelas[indice]=Math.max(ficha.estrelas[indice],b.acertos);
   if(nova){ficha.cor=niveis();principal.pintar(ficha.cor)}
   guardar()
  }
  silencio();
  abrir(b.cfg.nome+'  /  '+b.acertos+' de 3 portais',ok?'Pouso confirmado':'Voo encerrado',
   '<p>'+obs[b.fim]+(nova?' <b>Nova pintura · '+cores[ficha.cor]+'</b>':'')+'</p>'+
   '<div class="row"><button id="airExit" class="secondary">Cidade</button><button id="airRetry" class="'+(ok?'secondary':'primary')+'">Tentar de novo</button><button id="airAgain" class="'+(ok?'primary':'secondary')+'">'+(ok&&indice<2?'Próxima rota':'Rotas')+'</button></div>'+
   (ok?'<div id="airQuiz"></div>':'')+grafico()+'<div class="airRead">'+b.passagens.map((p,i)=>'<span class="'+(p.ok?'passou':'fora')+'">'+(i+1)+' · '+(p.ok?'Dentro':p.erro<0?'Abaixo':'Acima')+'<b>'+A.leitura(p.h,b.cfg.alvos[i]-b.cfg.folga,b.cfg.alvos[i]+b.cfg.folga,2)+' m</b>Alvo '+b.cfg.alvos[i]+' ± '+b.cfg.folga+' m<br>'+fmt(p.T)+' K · '+fmt(p.m)+' kg</span>').join('')+'</div>'+
   '<p>Pico de '+fmt(b.pico)+' m. O ar chegou a '+fmt(b.teto)+' K. O aquecedor forneceu '+fmt(b.entrada/1000)+' MJ e o ar perdeu '+fmt(b.saida/1000)+' MJ por transferência de calor.</p>'+
   '<details class="hint"><summary>Examinar o último instante</summary>'+estudo(b)+'</details>','airInfo');
  if(ok)montarDesafio();
  $('close').onclick=$('airExit').onclick=sair;$('airRetry').onclick=embarcar;
  $('airAgain').onclick=()=>{if(ok&&indice<2)indice++;base()};
  efeito(ok?'portal':'erro');
 }
 $('goAir').onclick=$('flyAir').onclick=$('meetAir').onclick=conversa;
 $('airOut').onclick=sair;$('airWhy').onclick=$('airPanel').onclick=pausa;
 $('airStart').onclick=embarcar;$('airAid').onclick=assistencia;
 $('airHelp').onclick=()=>{ficha.ajuda=!ficha.ajuda;guardar();escolher(indice)};
 $('airSkin').onclick=()=>{ficha.cor=(ficha.cor+1)%(niveis()+1);principal.pintar(ficha.cor);guardar();$('airSkin').textContent='Cor · '+cores[ficha.cor]};
 $('airVoice').onclick=()=>{
  ficha.voz=!ficha.voz;guardar();botaoVoz();calar();
  if(ficha.voz){if(muted)som();dizer($('airText').textContent,7)}
 };
 for(const el of document.querySelectorAll('[data-ar]')){
  const k=el.dataset.ar;
  el.onpointerdown=e=>{e.preventDefault();el.setPointerCapture(e.pointerId);keys.add(k)};
  el.onpointerup=el.onlostpointercapture=el.onpointercancel=()=>keys.delete(k);
  el.onkeydown=e=>{if(['Enter','Space'].includes(e.code)){e.preventDefault();keys.add(k)}};
  el.onkeyup=e=>{if(['Enter','Space'].includes(e.code))keys.delete(k)};
  el.onblur=()=>keys.delete(k);
 }
 return {get ativo(){return !!fase},get cesto(){return angulo===1},get estado(){return b},get fase(){return fase},conversa,embarcar,sair,acao,pausa,painel,perto,convite,tecla,arrastar,camera:cameraNova,passo,quadro,calar};
})();

