'use strict';
const rota46=(()=>{
 const chave='orla.rota.fria.1',casos=carga46.perfis,estudo=['Q17','AV77','Q07'];
 const graus=v=>v.toFixed(1).replace('.',',')+' °C',fmt=v=>v.toFixed(1).replace('.',',');
 const total=d=>d.marcas.filter(Boolean).length,alvo=p=>p.lo+' a '+p.hi+' °C';
 const bot=(id,t,c='')=>'<button type="button" id="rf'+id+'" class="'+c+'">'+t+'</button>';
 const clicar=(id,fn)=>{const b=$('rf'+id);if(b)b.onclick=fn};
 const conteudo=(id,t)=>{const b=$('rf'+id);if(b&&b.textContent!==t)b.textContent=t};
 const tela=()=>$('rf46');
 let f=null,sel=0,registro=0,memoria=true;
 try{
  const n=JSON.parse(localStorage.getItem(chave)||'0');
  if(Number.isInteger(n)&&n>=0&&n<=7)registro=n
 }catch{memoria=false}
 function temporizar(){
  limpar();silenciar();last=performance.now();
  tela().focus({preventScroll:true})
 }
 function abrir(){
  if(f||!plantao.livreNaFeira()||usinaVentos.ativa||altitude23.ativa||raliSol.ativa||postalOrla.destino())return;
  if(plantao.emProva)return plantao.resumirProva();
  if(roteiro25.dados().atual())return atlas25.abrirMapa(0,'turnos');
  if(plantao.temRota){aviso('Conclua o chamado atual antes de iniciar a Rota Fria.');return}
  if(walking){aviso('Entre no carro com F para acessar a Rota Fria.');return}
  if(paused)fechar();
  via46.construir();faixa45.sair();fecharCena();volta27.limparGuia();
  cabineOrla.atualizar(false,0);
  f={rua:0,livre:false,fase:'ficha',voltar:{p:{...player},modo:mode,hud:$('hud').hidden,vidro:$('glass').hidden,
    nitro:$('nitroFX').style.opacity,anterior:carro.visible,zona:zona.visible,noite}};
  zona.visible=false;arrows.forEach(a=>a.visible=false);avatar.root.visible=false;
  mode=0;drag=null;orbit=lift=0;boost=cooling=braking=accelerating=false;
  $('hud').hidden=$('glass').hidden=true;$('nitroFX').style.opacity='0';
  tela().hidden=false;document.body.classList.add('emRota46');
  ficha(sel);quadro(0)
 }
 function trafego(visivel){
  if(visivel){moverTransito(0);return}
  for(const o of traffic)o.car.visible=false;
  setas46.sinalizar(traffic,0)
 }
 function sair(mais=false){
  if(!f)return;
  const r=f.voltar;f=null;
  document.body.classList.remove('emRota46');
  tela().hidden=true;tela().replaceChildren();limpar();silenciar();via46.ocultar();
  if(camera.view?.enabled)camera.clearViewOffset();
  camera.zoom=1;camera.fov=camera.aspect<1?72:57;camera.updateProjectionMatrix();
  Object.assign(player,r.p);player.v=player.steer=player.slip=0;
  if(noite!==r.noite)mudarLuz();
  mode=r.modo;cameraYaw=player.yaw;orbit=lift=0;
  $('hud').hidden=r.hud;$('glass').hidden=r.vidro;$('nitroFX').style.opacity=r.nitro;
  zona.visible=r.zona;carro.visible=r.anterior;
  boost=cooling=braking=accelerating=false;
  malhaUrbana.liberarRetorno(player);trafego(true);icons();atualizarCarro(0);hud();
  last=performance.now();lastHud=-1;
  if(mais)plantao.visitarAtlas(estudo[sel],'questao')
 }
 function local(x,z){
  Object.assign(player,{x,z,v:0,steer:0,slip:0,yaw:0});cameraYaw=0;
  braking=boost=accelerating=cooling=false
 }
 const premiado=i=>!!(registro&(1<<i));
 function ficha(i){
  sel=i;Object.assign(f,{fase:'ficha',livre:false,vista:0,pausa:false,ligada:false,d:comboio46.inicio(i),
   s:carga46.criar(i),p:casos[i],setor:0,espera:2.65,questao:null,tentativa:0,valida:null,amostras:[]});
  local(3.02,139);trafego(false);
  const p=f.p,n=casos.filter((_,j)=>premiado(j)).length;
  tela().className='capa46';
  tela().innerHTML='<div class="rfLente">'+bot('Luz',icon(noite?'moon':'sun'))+bot('Cam',icon('camera'))+bot('Sair',icon('close'))+'</div>'+
   '<article class="rfFicha">'+
   '<div class="rfTopo">'+icon('snow')+' SOP-CE &nbsp; / &nbsp; ENGENHARIA MECÂNICA</div><h1>Rota <i>Fria</i></h1>'+
   '<p>Escolte o furgão da Geada. Leia os sensores e controle o frio da carga até o fim da Beira-Mar.</p>'+
   '<div id="rfOp" aria-label="Contratos">'+casos.map((m,j)=>'<button id="rfPerfil'+j+'" aria-pressed="'+(i===j)+'"><em>'+(premiado(j)?'✓':'0'+(j+1))+'</em><b>'+m.nome+'</b><span>'+alvo(m)+'</span></button>').join('')+'</div>'+
   '<div class="rfMeta"><b>'+p.mercadoria+'</b><span>'+f.d.duracao+' s &nbsp;·&nbsp; COP '+fmt(p.cop)+'</span></div>'+
   '<p class="rfAjuda"><b>A / D</b> Siga as setas do furgão. <b>Q</b> Liga e desliga o compressor. A velocidade é assistida.</p>'+
   bot('Ir','Iniciar escolta '+icon('right'),'rfPrim')+
   '<div class="rfDupla">'+bot('Manual','Como jogar')+bot('Livre',n===3?'Dirigir furgão':icon('lock')+' Furgão '+n+' / 3')+'</div>'+
   (memoria?'':'<p>Progresso disponível só nesta sessão.</p>')+'</article>';
  for(let j=0;j<3;j++)clicar('Perfil'+j,()=>{ficha(j);$('rfPerfil'+j).focus({preventScroll:true})});
  $('rfSair').ariaLabel='Voltar à cidade';$('rfLuz').ariaLabel='Alternar iluminação';$('rfCam').ariaLabel='Ver outro ângulo';
  clicar('Cam',cameraNova46);clicar('Luz',luz);clicar('Sair',()=>sair());
  clicar('Ir',partir);clicar('Manual',manual);clicar('Livre',()=>registro===7?passeio():manual());
  temporizar()
 }
 function manual(){
  f.fase='manual';tela().className='modal46';
  tela().innerHTML='<article class="rfFolha"><div class="rfTopo">GUIA DE CAMPO &nbsp; / &nbsp; REFRIGERAÇÃO</div><h2>Leve o frio até o cais</h2>'+
   '<p>Você dirige o carro de apoio em avenida reservada. Ele acompanha a velocidade da Geada. Use <b>A e D</b> ou as setas para mudar de faixa. Cada seta do furgão avisa onde será a próxima leitura. Cruze pelo centro da marca acesa.</p>'+
   '<p>Toque em <b>Compressor</b> ou aperte <b>Q</b> uma vez para ligar. Aperte de novo para desligar. Ligue antes de chegar ao limite superior e desligue antes de chegar ao inferior. O calor que entra muda em cada trecho.</p>'+
   '<p>Para obter o selo, leia <b>3 dos 4 sensores</b>, termine dentro da faixa e acerte a questão do contrato. Após um erro, tente outra conta com COP hipotético sem repetir a viagem. Os três selos liberam o furgão no passeio pela cidade.</p>'+
   '<p>'+modelo()+'</p>'+bot('Voltar','Voltar aos contratos','rfPrim')+'</article>';
  clicar('Voltar',()=>ficha(sel));temporizar()
 }
 function modelo(){
  const p=f.p;
  return 'Ensaio autoral com carga fechada e uniforme, em uma fase. Capacidade de '+p.c+' kJ/K para '+p.massa+' kg e calor específico efetivo de 4 kJ/(kg·K). Sem trabalho na carga, mudanças de energia cinética ou potencial, transientes do refrigerador ou outras trocas. Ganhos pela parede de '+p.cargas.map(fmt).join(' / ')+' kW. Ligado, o compressor usa '+fmt(p.p)+' kW e o refrigerador retira '+fmt(p.p*p.cop)+' kW. COP = potência de refrigeração / potência elétrica. As faixas são metas fictícias de jogo.'
 }
 function partir(){
  if(f.fase!=='ficha')return;
  f.fase='pre';anotar();f.vista=0;local(f.d.x,257);hud46();temporizar();
  if(muted&&!ac)som()
 }
 function passeio(){
  if(registro!==7)return;
  Object.assign(f,{livre:true,fase:'jogo',pausa:false,vista:0,ligada:false});
  local(2.6,172);malhaUrbana.liberarRetorno(player);trafego(true);hud46();temporizar()
 }
 function cameraNova46(){f.vista=1-f.vista}
 function luz(){mudarLuz();if($('rfLuz'))$('rfLuz').innerHTML=icon(noite?'moon':'sun')}
 function ligar(){
  if(!f||f.fase!=='jogo'||f.livre||f.pausa)return;
  f.ligada=!f.ligada;anotar();efeito(f.ligada?'frio':'pararFrio');dados()
 }
 function seta(k){
  if(!f.pausa&&!f.livre&&f.fase==='jogo')comboio46.dirigir(f.d,k)
 }
 function hud46(){
  const livre=f.livre;tela().className='pista46';
  tela().innerHTML='<div class="rfLente">'+bot('Luz',icon(noite?'moon':'sun'))+bot('Cam',icon('camera'))+bot('Parar',icon('pause'))+'</div>'+
   '<div class="rfRadar"><div class="rfTopo">'+icon('snow')+(livre?'GEADA &nbsp; / &nbsp; PASSEIO':f.p.nome.toUpperCase())+'</div>'+
   '<div class="rfRota"><b id="rfVel"></b><span id="rfMeta"></span></div>'+
   (livre?'':'<div class="rfLinha"><i id="rfProgresso"></i></div><div id="rfSelos"></div>')+'</div>'+
   '<div id="rfSeta" role="status" hidden></div>'+
   (livre?'':'<div class="rfGelo"><header><b id="rfGraus"></b><small>'+alvo(f.p)+'</small></header><div id="rfEscala"><i id="rfPino"></i></div><div id="rfFluxo"></div></div>')+
   '<div class="rfPad">'+bot('Esq',icon('left')+'<kbd>A</kbd>')+bot('Dir',icon('right')+'<kbd>D</kbd>')+'</div>'+
   (livre?'<div class="rfPad rfMotor">'+bot('Tras',icon('down')+'<kbd>S</kbd>')+bot('Frente',icon('up')+'<kbd>W</kbd>')+'</div>':
     bot('Compressor',icon('snow')+'<span>Compressor<small id="rfChave"></small></span><kbd>Q</kbd>'))+
   '<section id="rfPausa" class="modal46" hidden></section>';
  for(const [id,nome] of [['Cam','Alternar câmera'],['Luz','Alternar iluminação'],['Parar','Pausar'],['Esq','Esquerda'],['Dir','Direita'],['Frente','Acelerar'],['Tras','Frear ou dar ré']]){
   if($('rf'+id))$('rf'+id).ariaLabel=nome
  }
  clicar('Cam',cameraNova46);clicar('Luz',luz);clicar('Parar',suspender);
  if(livre){
   for(const [id,k] of [['Esq','KeyA'],['Dir','KeyD'],['Tras','KeyS'],['Frente','KeyW']]){
    const b=$('rf'+id);
    b.onpointerdown=e=>{if(!f||f.pausa)return;e.preventDefault();b.setPointerCapture(e.pointerId);keys.add(k)};
    b.onpointerup=b.onpointercancel=b.onlostpointercapture=()=>keys.delete(k)
   }
  }else{clicar('Esq',()=>seta(0));clicar('Dir',()=>seta(1));clicar('Compressor',ligar)}
  dados()
 }
 function dados(){
  if(f.livre){conteudo('Vel',Math.round(Math.abs(player.v)*3.6)+' km/h');conteudo('Meta','Direção livre');return}
  const {d,s,p,ligada}=f,n=total(d),aviso=$('rfSeta'),fora=s.t<p.lo||s.t>p.hi;
  conteudo('Vel',Math.max(0,Math.ceil(480-d.s))+' m');conteudo('Meta',n+' / 4 leituras');
  $('rfProgresso').style.width=d.s/4.8+'%';
  const pontos=[0,1,2,3].map(j=>d.marcas[j]===true?'✓':d.marcas[j]===false?'×':'·').join('  ');
  conteudo('Selos',pontos+'     '+Math.ceil(d.duracao-d.tempo)+' s    ·    '+(f.setor+1)+'/3');
  conteudo('Graus',graus(s.t));$('rfGraus').classList.toggle('fora46',fora);
  $('rfPino').style.left=clamp(50+25*(s.t-p.ti),0,100)+'%';
  const taxa=p.cargas[f.setor]-(ligada?p.cop*p.p:0);
  conteudo('Fluxo',(taxa>0?'+':'')+fmt(taxa)+' kW  ·  '+(s.t>=p.hi-.38&&!ligada?'Ligue agora':s.t<=p.lo+.38&&ligada?'Desligue agora':fora?'Fora da meta':taxa>0?'Aquecendo':'Resfriando'));
  $('rfCompressor').setAttribute('aria-pressed',String(ligada));
  conteudo('Chave',ligada?'Ligado':'Desligado');
  let msg='';
  if(f.fase==='pre')msg='Prepare-se   '+Math.ceil(f.espera);
  else if(d.marcas.length&&d.tempo-d.anterior<1.4)msg=d.marcas.at(-1)?'✓ Leitura captada':'Leitura perdida';
  else if(d.sinal){
   const certo=d.lado===d.proxima;
   msg=certo?'Mantenha a faixa':d.sinal<0?'← Mude à esquerda':'Mude à direita →'
  }else if(d.tempo<2.45)msg='Siga as setas do furgão';
  aviso.hidden=!msg;conteudo('Seta',msg)
 }
 function suspender(){
  if(!f||f.pausa||!['pre','jogo'].includes(f.fase))return;
  f.pausa=true;temporizar();
  const a=$('rfPausa');a.hidden=false;
  a.innerHTML='<article class="rfFolha"><div class="rfTopo">ROTA FRIA &nbsp; / &nbsp; PAUSA</div><h2>'+(f.livre?'Passeio livre':f.p.nome)+'</h2>'+
   (f.livre?'<p>Use W e S para acelerar e frear. Dirija com A e D ou com as setas. C alterna a vista e R reposiciona o furgão.</p>':
    '<p>Use A e D para alinhar o carro às faixas sinalizadas. Aperte Q para alternar a refrigeração. Busque três leituras e termine entre '+alvo(f.p)+'.</p><p>'+modelo()+'</p>')+
   bot('Retomar','Retomar','rfPrim')+'<div class="rfDupla">'+bot('Reiniciar',f.livre?'Reposicionar':'Recomeçar')+bot('Contratos','Contratos')+'</div>'+bot('Fim','Voltar à cidade')+'</article>';
  clicar('Retomar',retomar);clicar('Contratos',()=>ficha(sel));clicar('Fim',()=>sair());
  clicar('Reiniciar',()=>{if(f.livre)passeio();else{ficha(sel);partir()}});
  $('rfRetomar').focus({preventScroll:true})
 }
 function retomar(){
  f.pausa=false;$('rfPausa').hidden=true;$('rfPausa').replaceChildren();temporizar()
 }
 function anotar(){
  const a=f.amostras,b=a.at(-1),s=f.s;
  const amostra={t:s.tempo,y:s.t,w:s.energia,on:f.ligada};
  if(b&&s.tempo-b.t<1e-7)a[a.length-1]=amostra;
  else a.push(amostra)
 }
 function curva(){
  const a=f.amostras,p=f.p;
  const min=Math.min(p.lo-.4,...a.map(v=>v.y))-.18,max=Math.max(p.hi+.4,...a.map(v=>v.y))+.18;
  const x=t=>47+341*t/f.d.duracao,y=v=>10+92*(max-v)/(max-min);
  const linha=a.map(v=>x(v.t).toFixed(2)+','+y(v.y).toFixed(2)).join(' ');
  const cota=h=>'<text x="1" y="'+(y(h)+4)+'">'+h+' °C</text><path d="M47 '+y(h)+'h341" stroke="#75f6d0" stroke-dasharray="4 4"/>';
  return '<details id="rfCurva"><summary>Rever temperatura e consumo</summary>'+
   '<div class="rfPlot"><svg viewBox="0 0 400 125" aria-hidden="true" fill="#b6d8ed" font-size="12">'+
   '<rect x="47" y="'+y(p.hi)+'" width="341" height="'+(y(p.lo)-y(p.hi))+'" fill="#175355"/>'+cota(p.hi)+cota(p.lo)+
   '<polyline points="'+linha+'" fill="none" stroke="#ffd38e" stroke-width="2.4" stroke-linejoin="round"/>'+
   '<text x="47" y="121">0 s</text><text x="388" y="121" text-anchor="end">'+f.d.duracao+' s</text>'+
   '<path id="rfCorte" stroke="#e4f6ff"/><circle id="rfLeitura" fill="#ffcd7b" r="4" stroke="#fff" stroke-width="1.5"/></svg>'+
   '<input type="range" aria-label="Instante da escolta" id="rfInstante" step="1" min="0" max="'+(a.length-1)+'" value="'+(a.length-1)+'">'+
   '<output id="rfHistorico" for="rfInstante"></output></div>'+
   '<p>A curva mostra a temperatura da carga. A faixa verde marca a meta. Deslize para ver o trabalho elétrico acumulado e o estado do compressor no percurso.</p></details>'
 }
 function leitura(){
  const b=$('rfInstante'),v=f.amostras[+b.value],p=f.p;
  const min=Math.min(p.lo-.4,...f.amostras.map(v=>v.y))-.18,max=Math.max(p.hi+.4,...f.amostras.map(v=>v.y))+.18;
  const x=47+341*v.t/f.d.duracao;
  $('rfCorte').setAttribute('d','M'+x+' 6v98');
  $('rfLeitura').setAttribute('cx',x);$('rfLeitura').setAttribute('cy',10+92*(max-v.y)/(max-min));
  const texto=fmt(v.t)+' s   ·   '+graus(v.y)+'   ·   '+fmt(v.w)+' kJ   ·   '+(v.on?'Ligado':'Desligado');
  conteudo('Historico',texto);b.setAttribute('aria-valuetext',texto)
 }
 function chegada(){
  f.fase='resultado';f.ligada=false;f.vista=0;f.questao=carga46.questao(f.s);
  const s=f.s,p=f.p;
  f.valida=total(f.d)>=3&&s.t>=p.lo&&s.t<=p.hi;
  local(3.02,139);temporizar();resultado();efeito(f.valida?'portal':'erro')
 }
 function resultado(resp=-1){
  const {s,d,p,questao:q,valida}=f,certa=resp===q.correta,fez=resp>=0;
  if(certa){
   if(valida){
    registro|=1<<sel;
    try{localStorage.setItem(chave,String(registro))}catch{memoria=false}
   }
   bip(true)
  }else if(fez)efeito('erro');
  const continua=sel<2?sel+1:0;
  const explicacao=total(d)<3?'Faltou acompanhar as setas. Acerte ao menos três faixas.':
    s.t>p.hi?'Temperatura final alta. Use mais o compressor.':s.t<p.lo?'Temperatura final baixa. Desligue o compressor antes.':
    certa?'Selo conquistado. '+(registro===7?'O furgão está liberado para passeio.':'Continue para o próximo contrato.'):'Acerte a questão para ganhar o selo.';
  tela().className='modal46';
  tela().innerHTML='<article class="rfFolha"><div class="rfTopo">SOP-CE &nbsp; / &nbsp; QUESTÃO AUTORAL SEM NOTA</div>'+
   '<h2>'+q.tema+'</h2>'+(f.tentativa?'<p class="rfHipotese">Novo cálculo · '+(valida?'Seu percurso continua válido. ':'')+'O placar e o gráfico mostram a viagem original.</p>':'')+'<div class="rfPlacar"><b>'+total(d)+' / 4 leituras</b><b>'+(sel===2&&!fez?(f.tentativa?'Viagem original':'Calcule T final'):graus(s.t))+'</b><b>Meta '+alvo(p)+'</b></div>'+
   '<p>'+explicacao+'</p><p id="rfTexto">'+q.texto+'</p>'+
   '<div class="rfOpcoes">'+q.opcoes.map((str,j)=>'<button data-resp46="'+j+'" '+(fez?'disabled':'')+' class="'+(fez&&q.correta===j?'rfCerta':resp===j?'rfErrou':'')+'"><b>'+'ABCDE'[j]+'</b> '+str+'</button>').join('')+'</div>'+
   (fez?'<p id="rfSolucao" role="status"><b>'+(certa?'Acertou!':'Resposta '+'ABCDE'[q.correta]+'.')+'</b> '+q.solucao+'</p>'+
     curva()+'<details><summary>Dados da viagem e hipóteses</summary><p>Aos '+fmt(s.tempo)+' s, o compressor acumulou '+fmt(s.ligado)+' s ligado. A carga ficou '+fmt(s.fora)+' s fora da faixa. A meta de chegada usa a temperatura interna sem arredondar.</p>'+
     '<p>Calor recebido pela parede ≈ '+fmt(s.entrada)+' kJ. Trabalho elétrico ≈ '+fmt(s.energia)+' kJ. Calor extraído ≈ '+fmt(s.frio)+' kJ. Calor rejeitado ≈ '+fmt(s.quente)+' kJ. O relatório arredonda no fim. Para a questão use as leituras indicadas no enunciado.</p><p>'+modelo()+'</p></details>':'')+
   (fez&&!certa?bot('DeNovo','Tentar com outro COP','rfPrim'):fez&&valida?registro===7?bot('Passear','Dirigir o furgão','rfPrim'):bot('Proximo','Próximo contrato','rfPrim'):'')+
   '<div class="rfDupla">'+bot('Repetir','Refazer percurso')+bot('Menu','Contratos')+'</div>'+
   '<div class="rfDupla">'+bot('Estudar','Plantão · '+estudo[sel])+bot('Sair','Voltar à cidade')+'</div>'+
   (memoria?'':'<p>O navegador não salvou os selos. Eles valem nesta sessão.</p>')+'</article>';
  for(const b of tela().querySelectorAll('[data-resp46]'))b.onclick=()=>resultado(+b.dataset.resp46);
  clicar('DeNovo',()=>{
   f.questao=carga46.questao(s,++f.tentativa,q.correta);resultado()
  });clicar('Repetir',()=>{ficha(sel);partir()});
  clicar('Menu',()=>ficha(sel));clicar('Proximo',()=>ficha(continua));clicar('Passear',passeio);
  clicar('Sair',()=>sair());clicar('Estudar',()=>sair(true));
  tela().focus({preventScroll:true});
  if(fez){$('rfInstante').oninput=leitura;leitura();$('rfSolucao').scrollIntoView({block:'nearest'})}
 }
 function tecla(e){
  const k=e.code,nativo=e.target instanceof HTMLButtonElement&&(k==='Space'||k==='Enter');
  if(k==='Tab'||nativo||k!=='Escape'&&(e.target instanceof HTMLInputElement||e.target instanceof HTMLElement&&e.target.matches('summary,.rfFolha,.rfFicha')&&['PageUp','PageDown','ArrowDown','ArrowUp','Enter','Space','End','Home'].includes(k)))return;
  e.preventDefault();if(e.repeat)return;
  if(k==='Escape'){
   if(f.pausa)return retomar();
   if(f.fase==='jogo'||f.fase==='pre')return suspender();
   if(f.fase==='ficha')return sair();
   return ficha(sel)
  }
  if(f.pausa)return;
  if(k==='KeyL')return luz();
  if(k==='KeyC'&&f.fase!=='resultado')return cameraNova46();
  if(k==='KeyV')return som();
  if(f.fase==='ficha'){
   if(k==='ArrowLeft'||k==='ArrowRight')return ficha((sel+(k==='ArrowLeft'?2:1))%3);
   if(k==='Enter'||k==='Space')return partir();
   if(k==='KeyH')return manual();
   return
  }
  if(f.fase==='resultado'&&/^Key[A-E]$/.test(k))return tela().querySelectorAll('[data-resp46]')[k.charCodeAt(3)-65]?.click();
  if(f.fase!=='jogo')return;
  if(f.livre){
   if(k==='KeyR')return passeio();
   keys.add(k);return
  }
  if(k==='KeyQ'||k==='Space')ligar();
  if(k==='KeyA'||k==='ArrowLeft')seta(0);
  if(k==='KeyD'||k==='ArrowRight')seta(1)
 }
 function passo(dt){
  if(f.livre){via46.rodar(dt);return}
  if(f.fase==='pre'){
   f.espera-=dt;
   if(f.espera<=0){f.fase='jogo';efeito('largada')}
   return
  }
  if(f.fase!=='jogo')return;
  const {d,s}=f,old=d.tempo,n=d.marcas.length,prev=d.v;
  comboio46.passo(d,dt);
  const setor=Math.min(2,Math.floor(d.s/160));
  // O quadro que passa sobre uma divisa reparte o intervalo entre os setores.
  if(setor!==f.setor){
   let a=old,b=d.tempo;
   for(let j=0;j<30;j++){const m=(a+b)/2;if(comboio46.avancar(m,d.i)<setor*160)a=m;else b=m}
   carga46.passo(s,a-old,f.setor,f.ligada);carga46.passo(s,d.tempo-a,setor,f.ligada)
  }else carga46.passo(s,d.tempo-old,setor,f.ligada);
  if(d.fim||setor!==f.setor||s.tempo-f.amostras.at(-1).t>=.2-1e-8)anotar();
  f.setor=setor;
  if(n!==d.marcas.length)efeito(d.marcas.at(-1)?'portal':'erro');
  Object.assign(player,{x:d.x,z:257-d.s,yaw:d.yaw,steer:clamp(d.yaw*4,-1,1),v:d.v});
  braking=prev>d.v+.002;accelerating=!braking;cooling=f.ligada;
  if(d.fim)chegada()
 }
 function quadro(dt){
  if(!f||f.pausa)return;
  f.rua+=dt;elapsed+=dt;
  const n=Math.ceil(dt*60);
  for(let j=0;j<n;j++)passo(dt/n);
  if(f.fase==='pre'||f.fase==='jogo'){dados();tocar();if(volume)motor.conducao()}
  via46.ambiente(f,dt);calcada(dt,elapsed);atualizarMundo(elapsed);tempoOrla.atualizar(dt,elapsed);
  opticaOrla.render()
 }
 function montar(){
  $('goRota46').onclick=()=>{iniciar();abrir()}
 }
 return {abrir,montar,quadro,tecla,suspender,get ativa(){return !!f},get reservada(){return !!f&&!f.livre},get estado(){return f},get selos(){return registro}}
})();
