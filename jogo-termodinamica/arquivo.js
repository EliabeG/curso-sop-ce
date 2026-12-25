'use strict';
// Arquivo da Orla. Cena privada, dados de treino e controles separados da prova rápida.
const arquivoOrla=(()=>{
 const {casos,hip,postos,conferir,fmt}=modeloArquivo,store='orla-arquivo-v1',leve=matchMedia('(prefers-reduced-motion: reduce)');
 const fichas=casos.map(()=>({feito:false,n:0,apoiada:false,rever:-1,diretas:0,melhor:0}));
 const xx=[-5.7,0,5.7],lx=-1.9,lz=3.58,cam=new T.PerspectiveCamera(59,1,.06,300),proj=V(),mapas=[];
 let atual=0,permanente=true,fase='',t=0,relogio=0,passo=0,cena,maquinas,lia,retomar,giro,percurso=[],sonoro,prox=0;
 let p={x:0,z:5.4,yaw:0,pitch:0},frente=0,anterior=-1,lastW=0,lastH=0;
 const caso=()=>casos[atual],ficha=()=>fichas[atual],q=()=>caso().itens[passo],total=()=>fichas.filter(a=>a.feito).length;
 const limparSom=()=>{if(!sonoro)return;const g=sonoro;sonoro=null;g.quit()};
 const bot=(id,s,sim=false)=>'<button id="'+id+'" class="'+(sim?'arMain':'arAlt')+'">'+s+'</button>';
 const norm=(n,m)=>Number.isInteger(n)&&n>=0&&n<=m?n:0;
 try{
  const d=JSON.parse(localStorage.getItem(store)||'{}');atual=norm(d.atual,2);
  for(const [i,f] of fichas.entries()){
   const r=d.fichas?.[i];if(!r||typeof r!=='object')continue;
   f.n=norm(r.n,3);f.rever=Number.isInteger(r.rever)&&r.rever>=0&&r.rever<f.n?r.rever:-1;f.diretas=norm(r.diretas,f.n);f.apoiada=r.apoiada===true;f.feito=r.feito===true;
   if(f.feito)f.melhor=norm(r.melhor,4)
  }
 }catch{permanente=false}
 function salvar(){
  try{localStorage.setItem(store,JSON.stringify({atual,fichas}));permanente=true}catch{permanente=false}
 }
 const avisoLocal=()=>permanente?'':'<p class="arErro">Sem armazenamento local. O treino fica nesta sessão.</p>';
 function faixa(){
  return '<button id="arEntrar">'+icon('fan')+'<span><b>Arquivo da Orla</b><small>Vistoria a pé com Lia · 3 turnos, 12 cálculos</small></span><strong>'+total()+'/3</strong>'+icon('right')+'</button>';
 }
 function lcd(i){
  const mapa=mapas[i],c=mapa.image.getContext('2d'),dados=caso().itens[i];
  const ok=i<frente,ativo=i===frente,cor=ok?'#6bffbb':ativo?'#ffca5a':'#a6c2ca';
  const texto=(s,x,y,px,tinta,al='left',lim=810)=>{
   c.fillStyle=tinta;c.textAlign=al;c.font='bold '+px+'px "Segoe UI",sans-serif';c.fillText(s,x,y,lim);
  };
  c.fillStyle='#061521';c.fillRect(0,0,912,480);
  const linha=(x,y,w,h,cor)=>{c.fillStyle=cor;c.fillRect(x,y,w,h)};
  linha(0,0,912,84,'#123345');linha(0,0,11,84,cor);
  texto('0'+(i+1)+'   /   '+postos[i].toUpperCase(),37,55,34,'#efffff');
  texto(ok?'VALIDADO':ativo?'CONFERIR':'EM ESPERA',880,55,30,cor,'right');
  if(!ativo&&!ok){
   texto('Sinal pendente',456,252,59,cor,'center');
   texto('Valide a leitura anterior',456,323,39,'#edfaff','center');
  }else{
   const n=dados.dados.length,ay=n===2?157:117;
   dados.dados.forEach(([k,v],j)=>{
    const y=85+ay*j;linha(37,y+ay-1,837,2,'#204252');
    texto(k,36,y+.61*ay,43,'#c4dae3','left',465);
    texto(v,873,y+.64*ay,66,'#82ffed','right',362)
   });
   if(n===2){
    texto(ok?dados.alvo+'    '+fmt(dados.valor)+' '+dados.unidade:'TRANSMISSÃO LOCAL',36,453,31,cor);
    for(let j=0;j<13;j++)linha(611+21*j,452-(j%4)*6,14,7+6*(j%4),cor)
   }
  }
  mapa.needsUpdate=true
 }
 function transmitir(){
  mapas.forEach((_,i)=>lcd(i));anterior=frente
 }
 function montar(){
  if(cena)return;
  const s=seed;
  try{
   cena=estacaoOrla.criar();
   for(let i=0;i<3;i++)mapas.push(texture(912,480,()=>{}));
   maquinas=maquinasOrla.criar(cena.cena,mapas);
   lia=liaOrla.criar(cam,()=>false);lia.root.position.set(lx,0,lz);lia.root.rotation.y=PI+.49;cena.cena.add(lia.root)
  }finally{seed=s}
 }
 // Grave dos motores, harmônicos do ventilador e passos curtos, sem amostras externas.
 function audio(){
  $('arSom').innerHTML=icon(muted?'mute':'sound');
  if(muted||!ac||paused||!fase){limparSom();return}
  if(sonoro)return;
  const mixagem=ac.createGain(),z=ac.currentTime,oscs=[];
  mixagem.gain.setValueAtTime(.0001,z);mixagem.gain.linearRampToValueAtTime(.024,z+.75);mixagem.connect(ac.destination);
  for(const [hz,v] of [[58,.5],[118,.3],[121,.16],[236,.05]]){
   const o=ac.createOscillator(),g=ac.createGain();o.frequency.value=hz;g.gain.value=v;
   o.connect(g);g.connect(mixagem);o.start();oscs.push(o)
  }
  sonoro={quit(){
   const t=ac.currentTime;mixagem.gain.cancelScheduledValues(t);mixagem.gain.setTargetAtTime(0,t,.03);
   for(const o of oscs)o.stop(t+.18)
  },som(hz,d,v){
   const t=ac.currentTime,g=ac.createGain(),o=ac.createOscillator();
   o.frequency.setValueAtTime(hz,t);o.frequency.exponentialRampToValueAtTime(hz*.47,t+d);
   g.gain.setValueAtTime(v,t);g.gain.exponentialRampToValueAtTime(.001,t+d);
   o.connect(g);g.connect(mixagem);o.start(t);o.stop(t+d)
  }}
 }
 function troca(m){
  limpar();giro=null;percurso=[];relogio=0;fase=m;
  const ver=m==='rua';
  $('arHUD').dataset.modo=m;$('arPasseio').hidden=!ver;$('arFicha').hidden=ver;
  $('arFicha').scrollTop=0;
  $('arTag').innerHTML='<span>ARQUIVO DA ORLA &nbsp; / &nbsp; 0'+(atual+1)+'</span><b>'+caso().nome+'</b>';
  [...$('arBars').children].forEach((el,i)=>el.className=i<frente?'arOk':i===frente?'arAgora':'');
  lastW=0;if(anterior!==frente)transmitir()
 }
 function focar(id){$(id)?.focus({preventScroll:true})}
 function ligar(id,f){if($(id))$(id).onclick=f}
 function turnos(){
  return '<div class="arTurnos">'+casos.map((c,i)=>'<button data-turno="'+i+'" aria-pressed="'+(i===atual)+'"><span>'+(fichas[i].feito?'✓ ':'')+'0'+(i+1)+'</span>'+c.nome+'</button>').join('')+'</div>'
 }
 function vincular(){
  for(const b of $('arFicha').querySelectorAll('[data-turno]'))b.onclick=()=>{atual=Number(b.dataset.turno);salvar();inicio();focarTurno()}
 }
 function focarTurno(){$('arFicha').querySelector('[aria-pressed=true]')?.focus({preventScroll:true})}
 function inicio(){
  const f=ficha();passo=frente=f.n;transmitir();troca('inicio');
  const voltar=['','A bomba já foi conferida. Vamos ao trocador de placas.','A carga térmica já foi conferida. Falta a leitura do chiller.','Equipamentos conferidos. Venha fechar o laudo comigo.'][f.n];
  const marca=f.n?f.diretas+' de '+f.n+' acertos diretos neste turno. ':f.feito?'Melhor marca deste turno · '+f.melhor+'/4 diretos. ':'';
  $('arFicha').innerHTML='<div class="arKicker">E1 &nbsp; / &nbsp; CENTRAL DE ÁGUA GELADA</div><h2>Arquivo da Orla</h2>'+turnos()+
   '<p><b>Lia</b> &nbsp; '+(voltar||caso().fala)+'</p>'+
   '<small>'+marca+'Simulação autoral · Sem nota de prova · '+(total()===3?'Pintura Pátina liberada na garagem.':'Complete os três turnos para liberar a pintura Pátina.')+'</small>'+avisoLocal()+
   '<div class="arRow">'+bot('arSair','Plantão')+bot('arStart',(f.n?'Continuar · '+(f.n+1)+'/4':f.feito?'Repetir turno':'Entrar na central')+' '+icon('right'),true)+'</div>';
  ligar('arSair',()=>sair());ligar('arStart',()=>{
   p={x:.06,z:5.8,yaw:innerWidth<innerHeight?.55:.015,pitch:-.03};passeio()
  });vincular();focar('arStart')
 }
 function entrar(){
  if(fase||intro||showroom||race||arrancada.ativa||vooLivre.ativo||postalOrla.ativo||rastro.ativo||festival.ativo||resgate.ativo||mareAlta.ativa)return;
  montar();retomar={fx:$('nitroFX').style.opacity,glass:$('glass').hidden};
  if(panel.open)panel.close();paused=false;silenciar();$('hud').hidden=true;$('hud').inert=true;
  $('glass').hidden=true;$('nitroFX').style.opacity=0;$('notice').hidden=true;$('arHUD').hidden=false;
  ligar('arSom',()=>{som();audio()});ligar('arPausa',pausar);
  ligar('arIr',acao);ligar('arAlvo',acao);
  inicio();audio();t=0;last=performance.now()
 }
 function sair(rua=false){
  limparSom();fase='';$('arHUD').hidden=true;$('arFicha').textContent='';
  $('hud').hidden=false;$('hud').inert=false;$('glass').hidden=retomar.glass;$('nitroFX').style.opacity=retomar.fx;
  retomar=null;giro=null;percurso=[];icons();fechar();if(!rua)plantao.central()
 }
 function pausar(){
  if(!fase||paused)return;
  const foco=document.activeElement;limparSom();giro=null;
  abrir('E1 &nbsp; / &nbsp; ARQUIVO DA ORLA','Vistoria pausada',
   '<p>Ande com W, A, S e D. Use as setas laterais ou arraste a imagem para olhar. Pressione E ou toque no marcador para caminhar até o alvo. Mover-se interrompe o trajeto.</p>'+
   '<p>Confira os instrumentos e informe os valores na unidade pedida. Cada cálculo certo na primeira tentativa sem dica conta como acerto direto no turno. Você pode repetir para melhorar sua marca.</p>'+
   '<p>Turnos concluídos &nbsp; '+total()+' / 3 &nbsp; · &nbsp; Pintura Pátina '+(total()===3?'liberada':'na garagem ao completar os três')+'</p>'+avisoLocal()+
   '<div class="row"><button class="secondary" id="arRua">Cidade</button><button class="secondary" id="arK">Plantão</button><button class="secondary" id="arTroca">Turnos</button><button id="arVoltar" class="primary">Retomar</button></div>','sop');
  const voltar=()=>{fechar();audio();foco?.focus({preventScroll:true})};
  ligar('close',voltar);ligar('arVoltar',voltar);ligar('arRua',()=>sair(true));ligar('arK',()=>sair());
  ligar('arTroca',()=>{voltar();inicio()});focar('arVoltar')
 }
 function passeio(){
  passo=frente=ficha().n;troca('rua');prox=0;
  $('arTarefa').textContent=passo<3?['01 · Consulte a bomba','02 · Confira o trocador','03 · Inspecione o chiller'][passo]:'04 · Entregue o laudo a Lia';
  $('arAlvo').innerHTML=icon(['gauge','thermo','snow','flag'][passo])+'<span></span>';
  $('arAlvo').setAttribute('aria-label',$('arTarefa').textContent);
  $('arAlvo').hidden=true;atualizarGuia();focar('arIr')
 }
 function destino(){return passo<3?{x:xx[passo],z:-1.43}:{x:lx,z:lz}}
 function perto(){return D(p,destino())<(passo<3?2.8:2.2)}
 function atualizarGuia(){
  const s=percurso.length?'Parar':perto()?passo<3?'Ler instrumento':'Falar com Lia':'Ir até lá';
  if($('arIr').textContent!==s)$('arIr').textContent=s
 }
 function acao(){
  if(fase!=='rua'||paused)return;
  if(percurso.length){percurso=[];atualizarGuia();return}
  if(perto()){inspecionar();return}
  // Percorrer primeiro a faixa transversal livre, depois a aproximação frontal.
  if(p.z>2.6&&p.x<lx+.85&&p.x>lx-.85){
   percurso.push({x:lx+(p.x<lx?-1:1),z:p.z})
  }
  const livre=percurso[0]?.x??p.x,alvo=passo<3?xx[passo]:lx+.83;
  percurso.push({x:livre,z:1.62},{x:alvo,z:1.62},{x:alvo,z:passo<3?.34:lz+1.39});
  atualizarGuia()
 }
 function mirar(a,r){p.yaw+=Math.atan2(Math.sin(a-p.yaw),Math.cos(a-p.yaw))*r}
 function mover(dt){
  const tem=k=>+keys.has(k),av=+(tem('KeyW')||tem('ArrowUp'))-+(tem('KeyS')||tem('ArrowDown')),lat=tem('KeyD')-tem('KeyA'),rot=tem('ArrowLeft')-tem('ArrowRight');
  let andou=false;
  if(av||lat||rot)percurso=[];
  if(percurso.length){
   const a=percurso[0],d=D(p,a),f=Math.min(1,dt*4.6/Math.max(d,.001));
   if(d>.02){mirar(Math.atan2(p.x-a.x,p.z-a.z),1-Math.exp(-6*dt));p.pitch=mix(p.pitch,.045,1-Math.exp(-7*dt))}
   p.x=mix(p.x,a.x,f);p.z=mix(p.z,a.z,f);andou=true;
   if(d<.025||f===1){
    percurso.shift();
    if(!percurso.length){p.yaw=passo<3?0:.5;inspecionar();return}
   }
  }else{
   p.yaw+=rot*dt*2.15;
   const d=dt*(tem('ShiftLeft')||tem('ShiftRight')?5.1:3.15)/Math.max(1,Math.hypot(av,lat));
   p.x+=d*(lat*Math.cos(p.yaw)-av*Math.sin(p.yaw));
   p.z-=d*(av*Math.cos(p.yaw)+lat*Math.sin(p.yaw));
   const r=Math.hypot(p.x-lx,p.z-lz);
   if(r===0)p.x=lx+.76;
   else if(r<.76){p.x=lx+.76*(p.x-lx)/r;p.z=lz+.76*(p.z-lz)/r}
   p.x=clamp(p.x,-8.13,8.13);p.z=clamp(p.z,-.72,5.82);
   andou=av!==0||lat!==0
  }
  if(andou&&t>=prox){prox=t+.38;sonoro?.som(142,.115,1.55)}
  atualizarGuia();
  cam.position.set(p.x,1.61+(andou&&!leve.matches?.024*Math.sin(t*16.55):0),p.z);
  cam.rotation.set(-p.pitch,p.yaw,0,'YXZ');cam.updateMatrixWorld();
  const a=destino(),label=$('arAlvo'),w=innerWidth,h=innerHeight;
  proj.set(a.x,passo===3?1.96:2.66,a.z).project(cam);
  const invert=proj.z>1||proj.z< -1;
  const x=invert?(proj.x<0?w:0):(.5+.5*proj.x)*w,y=invert?h*.44:(.5-.5*proj.y)*h;
  label.style.left=clamp(x,63,w-63)+'px';label.style.top=clamp(y,112,h-120)+'px';label.hidden=!!percurso.length;
  const flecha=x<50?'◀ ':x>w-50?'▶ ':'';
  const s=flecha+fmt(Math.round(D(p,a)*10)/10)+' m';
  if(label.lastChild.textContent!==s)label.lastChild.textContent=s
 }
 function leituras(item){
  return '<div class="arDados">'+item.dados.map(([l,v])=>'<div><span>'+l+'</span><b>'+v+'</b></div>').join('')+'</div>'
 }
 function cabecalho(){
  return '<div class="arKicker">ETAPA 0'+(passo+1)+' &nbsp; / &nbsp; 04</div><h2>'+(postos[passo]||'Laudo de operação')+'</h2>'
 }
 function inspecionar(){
  troca('medir');efeito('portal');
  const a=q(),f=ficha();let tentativas=0;
  $('arFicha').innerHTML=cabecalho()+leituras(a)+
   '<p id="arPergunta">'+a.pergunta+'</p>'+
   (passo===1?'<small>Água · 1 kg/L · 4,2 kJ/(kg·K)</small>':'')+
   '<form id="arForm" novalidate><label for="arValor">'+a.alvo+' ('+a.unidade+')</label><div><input id="arValor" aria-describedby="arPergunta arMsg" type="text" inputmode="decimal" maxlength="14" autocomplete="off" placeholder="Digite o valor"><button class="arMain" type="submit" id="arEnviar">Validar '+icon('check')+'</button></div></form>'+
   '<p role="status" id="arMsg" class="arErro"></p><div class="arRow">'+bot('arRetorno','Voltar à sala')+bot('arPista','Dica · com ajuda')+'</div>'+
   '<small id="arNota">'+(f.apoiada?'Nesta etapa, o acerto será com apoio.':'Usar a dica ou errar tira o acerto direto desta etapa.')+'</small><p id="arAjuda" hidden>'+a.pista+'</p><button id="arConta" hidden class="arAlt">Ver conta resolvida</button><p id="arGuiaConta" hidden></p><details id="arHip"><summary>Hipóteses do modelo</summary><p>'+hip+'</p></details>'+avisoLocal();
  ligar('arRetorno',passeio);
  const apoio=()=>{f.apoiada=true;$('arNota').textContent='Nesta etapa, o acerto será com apoio.';salvar()};
  ligar('arConta',()=>{apoio();$('arGuiaConta').textContent=a.solucao;$('arGuiaConta').hidden=false;$('arConta').hidden=true;$('arGuiaConta').scrollIntoView({block:'nearest'})});
  ligar('arPista',()=>{apoio();$('arAjuda').hidden=false;$('arPista').hidden=true;$('arAjuda').scrollIntoView({block:'nearest'})});
  $('arForm').onsubmit=e=>{
   e.preventDefault();
   if(fase!=='medir'||paused)return;
   const s=$('arValor'),ok=conferir(s.value,a);
   if(!ok){
    if(ok===false){
     apoio();tentativas++;
     if(tentativas>=2&&$('arGuiaConta').hidden)$('arConta').hidden=false
    }
    $('arMsg').textContent=ok===false?a.revisao+(tentativas>=2&&$('arGuiaConta').hidden?' A conta resolvida está disponível abaixo.':''):'Digite só o número, sem unidade nem separador de milhar. Exemplo válido — 1,5.';
    efeito('erro');s.select();$('arMsg').scrollIntoView({block:'nearest'});return
   }
   const direta=!f.apoiada;
   if(!direta&&f.rever<0)f.rever=passo;
   f.apoiada=false;f.diretas+=+direta;frente=passo+1;
   const feitas=f.diretas,rever=f.rever;
   if(frente===4){
    f.feito=true;f.melhor=Math.max(f.melhor,feitas);f.n=0;f.diretas=0;f.rever=-1
   }else f.n=frente;
   salvar();bip(true);troca('ok');
   $('arFicha').innerHTML=cabecalho()+'<div class="arAcerto">'+icon('check')+' '+fmt(a.valor)+' '+a.unidade+'</div><p>'+a.solucao+'</p>'+
    '<small>'+(direta?'Acerto direto':'Concluído com ajuda ou repetição')+' · '+feitas+' de '+frente+' diretos neste turno</small>'+
    '<p class="arFala"><b>Lia</b> &nbsp; '+['Agora confira a água que passa pelo trocador.','A carga passou para a água. Vamos ver o que diz o chiller.','Os três sinais voltaram. Venha fechar o laudo comigo.','Laudo conferido. Dá uma olhada no acervo!'][passo]+'</p>'+
    bot('arContinuar',(passo===3?'Ver o acervo':'Continuar')+' '+icon('right'),true)+'<details><summary>Hipóteses do modelo</summary><p>'+hip+'</p></details>'+avisoLocal();
   ligar('arContinuar',()=>{if(passo===3)fim(feitas,rever);else{p.z=Math.max(1.35,p.z);p.yaw=passo===2?Math.atan2(p.x-lx,p.z-lz):Math.atan2(p.x-xx[passo+1],p.z+1.43);p.pitch=0;passeio()}});
   focar('arContinuar')
  };
  if(!matchMedia('(pointer:coarse)').matches)focar('arValor')
 }
 function fim(feitas,rever){
  const setor=([5,8,9][rever]??[9,5,4][atual]);
  const sugestao=plantao.emProva?null:plantao.sugerirMar(setor);
  troca('fim');bip(true);
  let prox=fichas.findIndex(r=>!r.feito);
  if(prox<0)prox=(atual+1)%3;
  $('arFicha').innerHTML='<div class="arKicker">LAUDO 0'+(atual+1)+' &nbsp; / &nbsp; VALIDADO</div><h2>Acervo recuperado</h2><p>A sala de mapas reabriu. '+(total()===3?'Você liberou a pintura Pátina na garagem.':'Faltam '+(3-total())+' de 3 turnos para a pintura Pátina.')+'</p>'+
   '<small>'+feitas+'/4 acertos diretos neste turno · Melhor marca '+ficha().melhor+'/4</small>'+
   '<details><summary>Ver memória de cálculo</summary>'+caso().itens.map(a=>'<p>'+a.solucao+'</p>').join('')+'</details>'+
   (sugestao?'<button id="arEstudo">'+icon('map')+'<span><small>'+(rever<0?'Aprofundar no Plantão':'Rever etapa 0'+(rever+1)+' no Plantão')+' · '+sugestao.id+'</small>'+sugestao.posto.tema+'</span>'+icon('right')+'</button>':'')+
   '<div class="arRow">'+bot('arTerminar','Plantão')+bot('arNovo',(total()===3?'Revisar turnos':'Próximo turno')+' '+icon('right'),true)+'</div>'+avisoLocal();
  ligar('arEstudo',()=>{if(total()<3){atual=prox;salvar()}sair(true);plantao.escolherMar(setor)});
  ligar('arNovo',()=>{atual=prox;salvar();inicio()});ligar('arTerminar',()=>{if(total()<3){atual=prox;salvar()}sair()});focar('arNovo')
 }
 function enquadrar(){
  const w=innerWidth,h=innerHeight,rua=fase==='rua',painel=$('arFicha');
  if(!w||!h)return;
  if(lastW!==w||lastH!==h){
   lastW=w;lastH=h;cam.clearViewOffset();cam.aspect=w/h;
   if(rua)cam.fov=w<h?76:64;
   else{
    const r=painel.getBoundingClientRect(),retrato=w<=680&&h>w;
    const areaX=retrato?w:r.left,areaY=retrato?r.top:h,cy=retrato?(areaY+68)/2:h*.51;
    cam.setViewOffset(w,h,(w-areaX)/2,h/2-cy,w,h);
    const folga=Math.max(.18,Math.min(areaX/h,(areaY-(retrato?68:0))/h*1.65));
    cam.fov=2*Math.atan(.55/folga)*180/PI;
    if(fase==='fim')cam.fov=2*Math.atan(.9/folga)*180/PI
   }
   cam.updateProjectionMatrix()
  }
 }
 function quadro(dt){
  t+=dt;relogio+=dt;
  enquadrar();
  if(fase==='rua'){mover(dt);if(fase!=='rua')enquadrar()}
  const conversa=fase==='inicio'||passo===3&&fase!=='rua'&&fase!=='fim';
  const s=leve.matches?0:Math.sin(relogio*.47);
  if(conversa){
   cam.position.set(lx+.58+s*.045,1.54,lz+.97);cam.lookAt(lx,1.414,lz)
  }else if(fase==='fim'){
   cam.position.set(-4+s*.17,1.64,2.5);cam.lookAt(-11.85,2.14,.12)
  }else if(fase!=='rua'){
   const k=fase==='ok'?(leve.matches?1:1-Math.pow(1-clamp(relogio/1.25,0,1),3)):0;
   cam.position.set(xx[passo]+(passo===2?-1:1)*k*1.72,1.48+k*.8,.16+2.1*k);
   cam.lookAt(xx[passo],1.48+k*.16,-1.43-k*.92)
  }
  lia.root.visible=fase!=='fim'&&(conversa||fase==='rua');
  const acc=fase==='ok'?'festa':conversa?relogio<.8?'aceno':relogio<7?'fala':'espera':passo===3?'aceno':'espera';
  if(lia.root.visible)lia.animar(dt,t,acc);
  const n=Math.min(frente,3);
  cena.atualizar(t,n);maquinas.atualizar(t,n);
  renderer.render(cena.cena,cam)
 }
 function tocar(e){
  if(fase!=='rua'||paused)return;
  $('city').setPointerCapture(e.pointerId);giro={x:e.clientX,y:e.clientY,id:e.pointerId};percurso=[]
 }
 function girar(e){
  if(!giro||giro.id!==e.pointerId||fase!=='rua'||paused)return;
  p.yaw-=(e.clientX-giro.x)*.006;
  p.pitch=clamp(p.pitch+(e.clientY-giro.y)*.005,-1.15,1.1);giro.x=e.clientX;giro.y=e.clientY
 }
 function tecla(e){
  if(e.code==='Escape'){e.preventDefault();if(!e.repeat)pausar();return}
  if(e.target instanceof HTMLInputElement||e.key==='Tab')return;
  if(e.code==='KeyV'&&!e.repeat){e.preventDefault();$('arSom').click();return}
  if((e.code==='Enter'||e.code==='Space')&&e.target.matches('button,summary'))return;
  if(['KeyE','Enter','Space'].includes(e.code)){
   e.preventDefault();if(e.repeat)return;
   if(fase==='rua')acao();else if(fase==='inicio')$('arStart').click();else if(fase==='ok')$('arContinuar').click();else if(fase==='fim')$('arNovo').click();else focar('arValor');
  }else if(fase==='rua'&&(e.code.startsWith('Arrow')||['KeyW','KeyS','KeyA','KeyD','ShiftLeft','ShiftRight'].includes(e.code))){
   e.preventDefault();keys.add(e.code)
  }
 }
 return {get ativo(){return !!fase},get premio(){return total()===3},entrar,faixa,pausar,quadro,tecla,tocar,girar,soltar(){giro=null}}
})();
