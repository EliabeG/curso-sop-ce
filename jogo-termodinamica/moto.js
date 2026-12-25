'use strict';
// Viagens entre ordens reais do Plantão. A viagem mede os discos e não edita a nota de prova.
const motoOrla=(()=>{
 const M=discos660,{num}=M,cores=[0xff3826,0x008ac1,0xffb01c,0x7e52ff,0x12ebdc];
 const nomes=['Coral','Oceano','Jandaia','Açaí','Boreal'],min=[0,1,3,10],chave='orla-arraia-1';
 const reduce=matchMedia('(prefers-reduced-motion: reduce)');
 const bot=(id,txt,pri=false)=>'<button class="'+(pri?'primary':'secondary')+'" id="'+id+'">'+txt+'</button>';
 const on=(id,fn)=>$(id).onclick=fn;
 const set=(e,t)=>{if(e.textContent!==t)e.textContent=t};
 const foco=id=>$(id)?.focus({preventScroll:true});
 let antes=null,estado='',s,q,entrega,raiz,corpo,bike,piloto,farol,onda;
 let rel=0,sobra=0,tempo=0,proximo=0,olho=0,olhar=0,giro=null,az=0,el=0,tr,ate=0,mensagem='',calor=false,curvaEm=Infinity,retorno=false;
 let marcas=Array(10).fill(0),tinta=0,gravou=true;
 const total=()=>marcas.filter(x=>x>0).length;
 try{
  const d=JSON.parse(localStorage.getItem(chave)||'{}');
  if(Array.isArray(d.postos))marcas=marcas.map((_,i)=>[1,2].includes(d.postos[i])?d.postos[i]:0);
  if(Number.isInteger(d.tinta)&&(min[d.tinta]<=total()||d.tinta===4&&progressoLuz.leitura().pronto))tinta=d.tinta
 }catch{gravou=false}
 function gravar(){
  try{localStorage.setItem(chave,JSON.stringify({postos:marcas,tinta}));gravou=true}catch{gravou=false}
 }
 // Uma tomada traseira recortada para os dois espelhos. O modo leve conserva os reflexos do verniz.
 function criarEspelhos(){
  const alvo=new T.WebGLRenderTarget(448,144,{depthBuffer:true,stencilBuffer:false});
  const traseira=new T.PerspectiveCamera(37,448/144,.3,1400);
  const lentes=group(corpo),m=flat(0xcae0ec,{map:alvo.texture});
  for(const lado of [-1,1]){
   const geo=new T.SphereGeometry(1,36,24),uv=geo.attributes.uv,p=geo.attributes.position;
   for(let i=0;i<uv.count;i++){
    const x=p.getX(i),y=p.getY(i),z=p.getZ(i);
    uv.setXY(i,.5-.157*lado-.207*(.97*x+lado*.214*z),.5+.472*(.962*y-.261*z))
   }
   const o=mesh(geo,m,.387*lado,1.105,-.644,lentes,false);
   o.scale.set(.087,.049,.0311);o.rotation.z=lado*.184;o.receiveShadow=false
  }
  let ultima=-1;
  return (exibir)=>{
   lentes.visible=exibir&&!eco;
   if(!lentes.visible){ultima=-1;return}
   if(rel>=ultima&&rel-ultima<(qualidadeOrla.escala()>.8?.08:.15))return;
   ultima=rel;
   const mapa=renderer.getRenderTarget(),sombra=renderer.shadowMap.autoUpdate;
   try{
    traseira.position.set(s.x+.85*Math.sin(s.yaw),1.16,s.z+.85*Math.cos(s.yaw));
    traseira.rotation.set(-.07,s.yaw+PI,0,'YXZ');traseira.updateMatrixWorld();
    raiz.visible=false;renderer.shadowMap.autoUpdate=false;renderer.setRenderTarget(alvo);renderer.render(scene,traseira)
   }finally{
    renderer.setRenderTarget(mapa);renderer.shadowMap.autoUpdate=sombra;raiz.visible=true
   }
  }
 }
 let espelhos,boreal;
 function aplicar(){
  if(tinta===4&&!progressoLuz.leitura().pronto)tinta=0;
  if(tinta===4){if(!boreal)boreal=criarBoreal(bike);boreal.ativar(true)}
  else{boreal?.ativar(false);bike.definirCor(cores[tinta])}
 }
 function montar(){
  if(raiz)return;
  const anterior=seed;
  try{
   bike=criarArraia();piloto=criarMotociclista();
   raiz=group();corpo=group(raiz);corpo.add(bike.root,piloto.root);espelhos=criarEspelhos();
   shadow(raiz,0,0,1.78,3.9,.035);shadow(raiz,0,.72,.76,1.36,.036);shadow(raiz,0,-.72,.76,1.36,.036);
   farol=new T.SpotLight(0xe5f6ff,0,42,.36,.75,1.5);farol.position.set(0,.849,-.97);
   farol.target=group(raiz,0,.09,-10);raiz.add(farol);
  }finally{seed=anterior}
 }
 function desligar(){
  if(!onda)return;
  const t=ac.currentTime;onda.out.gain.setTargetAtTime(0,t,.025);
  for(const v of onda.os)v.stop(t+.18);onda=null
 }
 function ligar(){
  if(onda||!ac||!banda||muted)return;
  const out=ac.createGain(),eq=ac.createBiquadFilter(),os=[];
  out.gain.value=.22;out.connect(ac.destination);
  eq.type='lowpass';eq.Q.value=1.85;eq.connect(out);
  const oscilador=(type,k)=>{
   const o=ac.createOscillator(),g=ac.createGain();o.type=type;g.gain.value=k;o.connect(g);g.connect(eq);o.start();os.push(o);return o
  };
  const motor=oscilador('sawtooth',.20),batida=oscilador('triangle',.23),ronco=oscilador('sawtooth',.09);
  const vento=ac.createBufferSource(),f=ac.createBiquadFilter(),g=ac.createGain();vento.buffer=banda.onda;vento.loop=true;
  f.type='bandpass';f.frequency.value=670;f.Q.value=.45;g.gain.value=0;
  vento.connect(f);f.connect(g);g.connect(out);vento.start();os.push(vento);
  onda={os,out,atualizar(){
   const t=ac.currentTime,v=Math.abs(s.v),a=s.acelerando?1:0,base=31+v*6.75/(1+.24*(marcha()-1))+a*8+Math.sin(rel*9)*1.15;
   for(const [o,k] of [[motor,1],[batida,.504],[ronco,2.012]])o.frequency.setTargetAtTime(base*k,t,.048);
   eq.frequency.setTargetAtTime(175+a*314+v*16,t,.05);
   g.gain.setTargetAtTime(.0037*v,t,.125)
  }}
 }
 const marcha=()=>1+[8,14,20,26,31].filter(x=>Math.abs(s.v)>x).length;
 function icones(){
  $('mSound').innerHTML=icon(muted?'mute':'sound');
  $('mNight').innerHTML=icon(noite?'moon':'sun')
 }
 function somLocal(){som();icones();if(muted)desligar();else if(estado==='rua')ligar()}
 function luz(){mudarLuz();icones()}
 function giroLivre(x,z,a){
  const dx=Math.sin(a),dz=Math.cos(a);
  for(const lado of [-.76,0,.76]){
   const u=x+lado*dx,w=z+lado*dz;
   if(u>9.35||u< -409.35||Math.abs(w)>309.35)return false;
   if(Math.abs(u-Math.round(u/100)*100)>9.38&&Math.abs(w-Math.round(w/100)*100)>9.38)return false
  }
  return true
 }
 function bloqueio(x,z,yaw,origem){
  if(!giroLivre(x,z,yaw))return true;
  for(const o of traffic){
   if(o.retorno)continue;
   const p=o.car.position,ax=x-p.x,az=z-p.z;
   if(Math.abs(ax)>4||Math.abs(az)>4)continue;
   if(origem&&Math.hypot(ax,az)>D(origem,p))continue;
   const fx=o.fx,fz=o.fz;
   const du=Math.sin(yaw),dv=Math.cos(yaw);
   if(Math.abs(ax*fx+az*fz)<2.52+.7*Math.abs(du*fx+dv*fz)&&Math.abs(ax*fz-az*fx)<1.37+.7*Math.abs(du*fz-dv*fx))return true
  }
  return false
 }
 // Partir na rua próxima. Se já houver um veículo na posição, procurar uma vaga no mesmo eixo.
 function percurso(p){
  const m=q.posto;
  const direto=(u,v)=>{const a=Math.round(u/100)*100;return Math.abs(u-a)<=9.38&&Math.abs(v-a)<=9.38};
  if(direto(p.x,m.x)||direto(p.z,m.z))return {points:[p,m],dist:D(p,m)};
  return rota(p,m)
 }
 function partida(p){
  const r=rua(p),a=percurso(p).points.find(v=>D(p,v)>8)||q.posto;
  const yaw=r.vertical?(a.z<=p.z?0:Math.PI):(a.x<=p.x?PI/2:-PI/2);
  // A vistoria anterior pode ter acabado do outro lado do eixo da avenida.
  const mao=r.vertical?Math.sign(Math.cos(yaw)):-Math.sign(Math.sin(yaw));
  for(const d of [0,6,-6,12,-12,18,-18,24,-24,36,-36,48,-48,60,-60,78,-78,96,-96,132,-132,168,-168,220,-220]){
   for(const l of [2.55*mao,7.2*mao]){
    const x=r.vertical?r.q.x+l:p.x+d,z=r.vertical?p.z+d:r.q.z+l;
    if(!bloqueio(x,z,yaw))return {x,z,yaw}
   }
  }
  return {x:2.55,z:172,yaw:0}
 }
 const sincronizar=()=>Object.assign(player,{x:s.x,z:s.z,yaw:s.yaw,v:s.v,steer:s.steer});
 function entrar(ordem,fn){
  if(antes||!ordem||intro||showroom||race||festival.ativo||arrancada.ativa||vooLivre.ativo||linha085.ativa||arquivoOrla.ativo||mareAlta.ativa||rastro.ativo||resgate.ativo||postalOrla.ativo)return;
  montar();fecharCena();silenciar();limpar();
  q=ordem;entrega=fn;
  antes={p:{...player},walking,mode,noite,near:camera.near,fov:camera.fov,aspect:camera.aspect,yaw:cameraYaw,
   pos:camera.position.clone(),rot:camera.quaternion.clone(),carro:carro.visible,avatar:avatar.root.visible,fx:$('nitroFX').style.opacity,
   vidro:$('glass').hidden,zona:zona.visible,marca:zona.position.clone(),opacidade:mar.opacity,
   setas:arrows.map(a=>a.visible),aPe:walking?{...parked}:null,orbit,lift};
  document.body.classList.add('deMoto');$('hud').inert=$('hud').hidden=true;
  $('glass').hidden=$('notice').hidden=true;$('nitroFX').style.opacity=0;
  cabineOrla.atualizar(false,0);carro.visible=avatar.root.visible=zona.visible=false;
  for(const a of arrows)a.visible=false;
  $('mHud').hidden=false;walking=false;mode=0;camera.near=.038;raiz.visible=true;
  on('mSound',somLocal);on('mNight',luz);on('mView',cameraNova);
  on('mMenu',pausa);on('mIndic',pausa);on('mDisco',pausa);on('mMapa',pausa);on('mAbrir',chegar);
  icones();reiniciar(true)
 }
 function retomar(){
  if(panel.open)panel.close();paused=false;limpar();giro=null;last=performance.now();lastHud=-1;
  if(document.activeElement instanceof HTMLButtonElement)document.activeElement.blur()
 }
 function sair(onde){
  if(!antes)return;
  desligar();silenciar();retomar();
  const a=antes,ir=entrega;antes=q=s=entrega=null;estado='';raiz.visible=false;
  $('mHud').hidden=true;$('mCapa').innerHTML='';$('hud').hidden=$('hud').inert=false;document.body.classList.remove('deMoto');
  $('glass').hidden=a.vidro;$('nitroFX').style.opacity=a.fx;
  Object.assign(player,a.p);walking=a.walking;mode=a.mode;cameraYaw=a.yaw;orbit=a.orbit;lift=a.lift;
  camera.near=a.near;camera.fov=camera.aspect===a.aspect?a.fov:camera.aspect<1?72:57;
  camera.position.copy(a.pos);camera.quaternion.copy(a.rot);camera.updateProjectionMatrix();camera.updateMatrixWorld();
  carro.visible=a.carro;avatar.root.visible=a.avatar;zona.visible=a.zona;zona.position.copy(a.marca);mar.opacity=a.opacidade;
  arrows.forEach((o,i)=>o.visible=a.setas[i]);
  if(a.noite!==noite)mudarLuz();
  climaOrla.definir(tempoOrla.chove(),true);icons();
  if(onde==='vistoria')ir();
  else{hud();if(onde==='plantao')plantao.central()}
  malhaUrbana.liberarRetorno(walking?parked:player)
 }
 function reiniciar(capa=false){
  retomar();desligar();aplicar();
  s=M.criar(partida(antes.aPe||antes.p));sincronizar();
  sobra=rel=tempo=olho=az=el=proximo=ate=0;olhar=s.yaw;mensagem='';calor=false;
  tr=percurso(s);zona.visible=false;arrows.forEach(o=>o.visible=false);
  if(!capa)return partir();
  estado='capa';$('mHud').dataset.fase=estado;$('mCapa').hidden=false;
  $('mCapa').innerHTML='<div class="tag">MOTO &nbsp; / &nbsp; PLANTÃO SOP-CE</div><h2>Arraia <i>660</i></h2>'+
   '<div class="mDestino"><span>'+q.id+'</span><div><b>'+q.posto.nome+'</b><small>'+q.posto.tema+' · '+Math.round(tr.dist)+' m</small></div></div>'+
   '<p>Siga até a vistoria. No ensaio opcional, estacione com os discos entre <b>40 e 50 °C</b> e resolva o balanço.</p>'+
   '<div id="mPinturas"></div><small id="mTintas"></small><div class="mBtns">'+bot('mK','Plantão')+bot('mPartir','Pilotar '+icon('right'),true)+'</div>'+
   '<small class="mInstr">'+(matchMedia('(pointer:coarse)').matches?'Use os pedais e as setas para pilotar.':'W acelera · A e D viram · S freia · X recua')+'</small>';
  paleta();on('mK',()=>sair('plantao'));on('mPartir',partir)
 }
 function vitrine(){
  // O ensaio já foi registrado. A troca de pintura mantém o acesso à mesma vistoria.
  retomar();estado='premio';$('mHud').dataset.fase='capa';$('mCapa').hidden=false;
  az=el=olho=0;zona.visible=false;arrows.forEach(o=>o.visible=false);
  $('mCapa').innerHTML='<div class="tag">VISTORIA &nbsp; / &nbsp; '+q.id+'</div><h2>Arraia <i>660</i></h2>'+
   '<div class="mDestino"><span>'+icon('check')+'</span><div><b>'+q.posto.nome+'</b><small>Ensaio registrado · '+num(M.grau(s.t)/100)+' °C</small></div></div>'+
   '<p>Escolha a pintura para a próxima viagem. Você já pode entrar na vistoria.</p>'+
   '<div id="mPinturas"></div><small id="mTintas"></small><div class="mBtns">'+bot('mK','Plantão')+bot('mPartir','Vistoria '+q.id+' '+icon('right'),true)+'</div>';
  paleta();on('mK',()=>sair('plantao'));on('mPartir',()=>sair('vistoria'))
 }
 function paleta(){
  const especial=progressoLuz.leitura().pronto;
  $('mPinturas').classList.toggle('mExtra',especial);
  $('mPinturas').innerHTML=nomes.slice(0,especial?5:4).map((t,i)=>'<button data-mcor="'+i+'" style="--t:#'+cores[i].toString(16).padStart(6,'0')+'" aria-label="'+t+(min[i]>total()?' · exige '+min[i]+' postos':'')+'" aria-pressed="'+(tinta===i)+'" '+(min[i]>total()?'disabled':'')+'><i></i></button>').join('')+'<b>'+nomes[tinta]+'</b>';
  for(const b of $('mPinturas').querySelectorAll('button'))b.onclick=()=>{tinta=+b.dataset.mcor;aplicar();gravar();paleta();focoCor()};
  const n=min.findIndex(v=>v>total());
  $('mTintas').textContent=gravou?tinta===4?'Boreal · Prêmio da campanha Maré de Luz':n<0?(especial?'Todas as pinturas disponíveis':'Campanha Maré de Luz libera Boreal'):n===1?'Primeiro posto libera a pintura Oceano':total()+' de '+min[n]+' postos para liberar '+nomes[n]:'Progresso apenas nesta sessão'
 }
 const focoCor=()=>$('mPinturas').querySelector('[aria-pressed=true]').focus({preventScroll:true});
 function partir(){
  retomar();estado='rua';$('mHud').dataset.fase=estado;$('mCapa').hidden=true;
  zona.visible=true;zona.position.set(q.posto.x,.045,q.posto.z);
  ligar();efeito('largada');avisoMoto('Siga a rota',matchMedia('(pointer:coarse)').matches?'Use os pedais e as setas':'W acelera · S freia · C troca a câmera',3);
  painel()
 }

 function avisoMoto(a,b,d=2){mensagem=[a,b];ate=tempo+d}
 const perto=()=>D(s,q.posto)<=5.24;
 const parado=()=>s.v===0;
 function mapa(){
  tr=percurso(player);curvaEm=Infinity;retorno=false;
  const pts=tr.points;
  let d=0,m='Siga em frente',icone='up';
  for(let i=1;i<pts.length;i++){
   const a=pts[i-1],b=pts[i],dx=b.x-a.x,dz=b.z-a.z,n=D(a,b);d+=n;
   if(n<8)continue;
   const rumo=-dx*Math.sin(s.yaw)-dz*Math.cos(s.yaw);
   if(rumo<-.5*n){retorno=true;m='Faça o retorno';icone='down';break}
   if(rumo<.45*n){
    const dir=dx*Math.cos(s.yaw)-dz*Math.sin(s.yaw)>0;
    curvaEm=0;m=dir?'Vire à direita':'Vire à esquerda';icone=dir?'right':'left';break
   }
   for(let j=i+1;j<pts.length;j++){
    const c=pts[j-1],f=pts[j],l=D(c,f);
    if(l<8){d+=l;continue}
    const det=dx*(f.z-c.z)-dz*(f.x-c.x);
    if(Math.abs(det)>.35*n*l&&d<180){curvaEm=Math.abs(dx)>Math.abs(dz)?Math.abs(b.x-s.x):Math.abs(b.z-s.z);icone=det>0?'right':'left';m=(det>0?'À direita':'À esquerda')+' em '+Math.round(curvaEm)+' m'}
    break
   }
   break
  }
  if(tr.dist<16&&!retorno||perto()){m=perto()&&parado()?'Você chegou':'Estacione no círculo';icone='flag';curvaEm=Infinity;retorno=false}
  const ind=$('mIndic');
  if(ind.dataset.icone!==icone){ind.dataset.icone=icone;ind.querySelector('i').innerHTML=icon(icone)}
  set(ind.querySelector('small'),q.id+'  /  '+Math.ceil(tr.dist)+' m');
  set(ind.querySelector('b'),q.posto.nome);
  set(ind.querySelector('em'),m);
  mapaCanvas($('mMapa').firstElementChild,false,tr);
  near=perto();indicacao(tr)
 }
 function painel(){
  mapa();
  const v=Math.round(Math.abs(s.v)*3.6),t=M.grau(s.t)/100,p=M.grau(M.ideal(s))/100,f=M.faixa(s.t);
  const seguro=perto()&&parado(),naRua=s.v>0;
  const disco=$('mDisco');
  disco.dataset.modo=['frio','ok','quente'][1+f];
  set(disco.querySelector('strong'),num(t)+' °C');
  disco.querySelector('i').style.left=clamp(2.5*(t-25),0,100)+'%';
  const frear=s.v>3&&f<0&&p>=41&&p<=50;
  set($('mHelp'),Math.abs(s.v)>1?'Parada ideal · '+num(p)+' °C':'Meta · 40 a 50 °C');
  $('mAbrir').hidden=!seguro;
  if(seguro)set($('mAbrir'),(f?'Cheguei à vistoria':'Registrar ensaio')+'  ·  E');
  const guia=$('mGuia');
  let a='',b='';
  const prev=s.v*s.v/19;
  if(seguro){a=f===0?'Na faixa de ensaio':f>0?'Discos acima de 50 °C':'Discos abaixo de 40 °C';b=f===0?'Registre antes que esfriem':f>0?'Espere esfriar ou entre na vistoria':'Dê outra volta ou entre na vistoria'}
  else if(perto()){a='Pare para inspecionar';b='Segure o freio'}
  else if(naRua&&!retorno&&curvaEm===Infinity&&tr.dist<prev+4&&tr.dist<70){a='Freie para estacionar';b='Pare dentro do círculo'}
  else if(retorno&&s.v>6){a='Reduza para retornar';b='Vire devagar para o lado livre'}
  else if(s.v>8.4&&curvaEm<8+(s.v*s.v-64)/19+.5*s.v){a='Reduza antes da curva';b='Solte o acelerador · Tente a 30 km/h'}
  else if(tempo<ate){[a,b]=mensagem}
  else if(frear&&tr.dist>prev+7){a='Previsão na faixa';b='Uma frenagem já aquece os discos'}
  else if(f>0){a='Deixe os discos esfriar';b='A troca de calor aumenta em movimento'}
  else if(p>50&&f<0&&naRua){a='Dose o freio';b='Solte ao chegar à faixa verde'}
  else if(!s.v&&f<0){a='Aqueça os discos';b='Acelere e freie em uma via livre'}
  guia.hidden=!a;set(guia.firstElementChild,a);set(guia.lastElementChild,b);
  set($('mV').querySelector('b'),String(v).padStart(2,'0'));
  set($('mV').querySelector('small'),parado()?'N':s.v<0?'R':String(marcha()));
  $('mRev').style.setProperty('--rev',(s.freio?'#ff7866':'#61ffe5'));
  $('mRev').style.setProperty('--n',clamp(10+Math.abs(s.v)*2.62,10,100)+'%');
  set($('mParada'),parado()?'Arraia 660':'Frenagem · '+Math.ceil(prev)+' m')
 }
 function ficha(titulo,html,voltar){
  desligar();giro=null;abrir('ARRAIA 660 &nbsp; / &nbsp; '+q.id+' · '+q.posto.nome,titulo,html,'sop mFicha');
  on('close',voltar);$('heading').tabIndex=-1;foco('heading')
 }
 const hipoteses=()=>'<details class="hint"><summary>Modelo do banco de ensaio</summary>'+
  '<p>Simulação editorial. Sistema fechado de dois discos a temperatura uniforme, com capacidade térmica conjunta de 2,00 kJ/K. Ar e discos começam a 30,00 °C. Ignore rotação das rodas, variação de altura e energia armazenada em outras peças.</p>'+
  '<p>A massa equivalente de moto e piloto é 250 kg. Somente ao frear com efeito, 80% da perda de energia cinética de translação chega aos discos como trabalho de atrito. Ao tentar inverter o sentido, o controle freia até zerar antes de aceitar a tração oposta. O restante da energia fica fora do sistema. Em um passo com colisão, toda a perda fica fora dos discos. A ré segue a mesma regra.</p>'+
  '<p>O trabalho recebido menos o calor cedido ao ar dá a variação de energia interna. A potência cedida em kW vale (0,045 + 0,0025 × velocidade em m/s) × (T − 30). A velocidade escalar média e a potência de atrito são constantes em cada passo de 1/60 s.</p>'+
  '<p>Parada ideal estima a temperatura se você frear até parar sem perder calor. A distância indicada supõe frenagem de 9,5 m/s² em linha reta, sem tempo de reação. No jogo, você perde calor ao longo da frenagem. Os números são hipóteses de treino.</p></details>';
 const fichaDados=()=>'<div class="bFaixa"><span>Discos<b>'+num(M.grau(s.t)/100)+' °C</b></span><span>Pico<b>'+num(s.pico)+' °C</b></span><span>Trajeto<b>'+num(s.distancia,1)+' m</b></span></div>';
 function pausa(){
  if(!antes||paused)return;
  const capa=estado!=='rua';
  const voltar=()=>{retomar();if(!capa)ligar()};
  ficha(capa?'Plantão de moto':'Percurso pausado',fichaDados()+
   '<p><b>Meta opcional</b> · Pare no círculo de '+q.posto.nome+' entre 40,00 e 50,00 °C e registre a leitura com E ou pelo botão. Resolva o balanço para marcar o posto. A vistoria '+q.id+' está disponível mesmo fora da faixa.</p>'+
   '<p>Em pista livre, tente uma frenagem a partir de 65 km/h com os discos frios. Se estiverem quentes, espere até que esfriem. O visor congela ao abrir o balanço.</p>'+
   '<p>W acelera, A e D viram, S ou espaço freia e X recua. C troca a câmera, L alterna a luz e V alterna o som. R recoloca a moto na via e reinicia a medição. A tecla 9 abre a moto na cidade.</p>'+
   hipoteses()+'<div class="row">'+bot('mCidade','Voltar à cidade')+bot('mPlantao','Plantão')+(capa?'':bot('mMover','Reposicionar')+bot('mRepetir','Recomeçar'))+bot('mRetoma','Continuar',true)+'</div>',voltar);
  on('mRetoma',voltar);on('mCidade',()=>sair('cidade'));on('mPlantao',()=>sair('plantao'));
  if(!capa){on('mRepetir',()=>reiniciar());on('mMover',()=>{voltar();repor()})}
 }
 function repor(){
  // Uma recuperação não pode substituir a frenagem nem preservar energia de outra tentativa.
  const alvo=partida(rua(s).q);
  s=M.criar(alvo);sobra=0;calor=false;
  sincronizar();olhar=s.yaw;az=el=0;limpar();avisoMoto('Na pista','Novo ensaio · Discos a 30 °C');painel()
 }
 function chegar(){
  if(estado!=='rua'||paused||!parado()||!perto())return;
  const a=M.laudo(s,q.posto.i),visita=()=>sair('vistoria');
  const volta=()=>{retomar();ligar()};
  if(!a){
   const baixo=M.faixa(s.t)<0;
   ficha('Parada em '+q.posto.nome,fichaDados()+'<p>'+(baixo?'Aqueça os discos em outra volta com uma frenagem.':'Os discos estão acima de 50 °C. Continue o percurso e espere esfriar.')+' A faixa de ensaio é opcional. Você pode ir direto para a vistoria '+q.id+'.</p><div class="row">'+bot('mVolta','Continuar percurso')+bot('mVisitar','Fazer vistoria',true)+'</div>',volta);
   on('mVolta',volta);on('mVisitar',visita);return
  }
  let apoio=false;
  const abrirProva=()=>{
   ficha('Balanço dos discos','<div class="mProva"><div class="tag">Ensaio extra · sem nota de prova</div><p>'+a.texto+'</p><small>Trate as leituras como exatas. Considere apenas o atrito e a troca de calor com o ar.</small><div class="mRespostas">'+
    a.opcoes.map((v,i)=>'<button class="secondary" data-mop="'+i+'">'+v+'</button>').join('')+'</div><p role="status" id="mDica">Resolva para registrar este posto.</p></div>'+hipoteses()+
    '<div class="row">'+bot('mPular','Pular e fazer vistoria')+'</div>',()=>{if($('mConfirmar'))return;const alvo=$('mPular').parentElement;alvo.innerHTML=bot('mConfirmar','Sair sem registrar')+bot('mResponder','Continuar ensaio',true);on('mConfirmar',visita);on('mResponder',abrirProva);foco('mResponder')});
   on('mPular',visita);
   for(const b of panel.querySelectorAll('[data-mop]'))b.onclick=()=>{
    if(b.textContent!==a.certa){apoio=true;b.disabled=true;efeito('erro');$('mDica').textContent=a.dica+' Tente de novo.';return}
    const antes=total(),j=q.posto.i;
    marcas[j]=Math.max(marcas[j],apoio?1:2);gravar();bip(true);
    const liberada=min.indexOf(total());
    const info=antes<total()&&liberada>0?'Pintura '+nomes[liberada]+' liberada!':'Postos com ensaio · '+total()+' de 10';
    ficha('Posto registrado',fichaDados()+'<div class="mProva"><div class="tag">'+(apoio?'COM APOIO':'ACERTO DIRETO')+'</div><p>'+a.texto+'</p><p><b>'+a.conta+'</b></p><small>O calor cedido no exercício fecha o balanço usando a temperatura e o trabalho do visor arredondados a duas casas.</small></div>'+
     '<p class="sBadge">'+info+'</p>'+(gravou?'':'<p class="sWarn">Sem armazenamento disponível. A marca vale nesta sessão.</p>')+
     '<div class="row">'+bot('mVitrine','Ver moto')+bot('mVisitar','Vistoria '+q.id+' '+icon('right'),true)+'</div>',visita);
    on('mVitrine',vitrine);on('mVisitar',visita)
   }
  };
  abrirProva()
 }

 function mover(dt){
  const virar=Number(keys.has('KeyA')||keys.has('ArrowLeft'))-Number(keys.has('KeyD')||keys.has('ArrowRight'));
  const cmd={virar,gas:keys.has('KeyW')||keys.has('ArrowUp'),freio:keys.has('KeyS')||keys.has('ArrowDown')||keys.has('Space'),re:keys.has('KeyX')};
  sobra+=dt;
  while(sobra+1e-10>=M.h){
   const batidas=s.impactos;
   const hit=M.passo(s,cmd,bloqueio);sincronizar();
   if(hit&&s.impactos>batidas){avisoMoto('Passagem bloqueada','Recue com X ou reposicione na pausa');impacto()}
   moverTransito(M.h);
   tempo+=M.h;sobra-=M.h
  }
  const ok=!M.faixa(s.t);
  if(ok&&!calor&&s.passos>1)bip();
  calor=ok
 }
 function cameraNova(){
  if(estado!=='rua'){az+=1.45;return}
  olho=(olho+1)%3;giro=null;az=el=0;olhar=s.yaw;efeito('portal');
  avisoMoto(['Câmera próxima','Visão do piloto','Câmera alta'][olho],q.posto.nome,1.25)
 }
 function visao(dt){
  const port=camera.aspect<1,primeira=estado==='rua'&&olho===1,capa=estado!=='rua';
  raiz.position.set(s.x,.021,s.z);raiz.rotation.y=s.yaw;
  corpo.rotation.z=s.inclinacao;
  corpo.position.y=.058*(1-Math.cos(s.inclinacao));farol.intensity=noite?85:0;
  const instrucoes={...s,noite,tempo:rel,primeira,punhos:bike.punhos};
  bike.animar(dt,instrucoes);boreal?.atualizar(rel,s.v,noite,reduce.matches);piloto.animar(dt,instrucoes);
  const carga=reduce.matches?0:Math.min(1,Math.abs(s.v)/32);
  if(!giro&&!capa){az*=Math.exp(-dt*5.3);el*=Math.exp(-dt*5.3)}
  olhar+= (s.yaw-olhar)*(1-Math.exp(-dt*10.8));
  if(capa){
   const a=s.yaw-2.595+az+(reduce.matches?0:.2*Math.sin(rel*.55));
   const dist=port?Math.max(3.45,1.84/camera.aspect):Math.max(3.49,5.14/camera.aspect);
   camera.position.set(s.x+dist*Math.sin(a),1.11+el*.6,s.z+dist*Math.cos(a));
   const desl=port?0:Math.min(2.35,camera.aspect)*.485;
   camera.lookAt(s.x+desl*Math.cos(a),port?-.74:.83,s.z-desl*Math.sin(a));
   camera.fov=port?76:42
  }else if(primeira){
   const elev=1.432-carga*.037;
   const pos=V(0,elev,-.092).applyAxisAngle(V(0,0,1),s.inclinacao).applyAxisAngle(V(0,1,0),s.yaw);
   camera.position.copy(raiz.position).add(pos);
   camera.rotation.order='YXZ';camera.rotation.set(-.222+el*.28,s.yaw+az,reduce.matches?0:s.inclinacao*.38);
   camera.fov=(port?93:76)+carga*4
  }else{
   const a=olhar+az,r=olho===0?(port?4.34:3.76):7.12;
   let d=r+.43*carga;
   for(let i=.4;i<=d;i+=.36){
    const x=s.x+Math.sin(a)*i,z=s.z+Math.cos(a)*i;
    if(borders.some(o=>Math.abs(x-o.x)<o.w+2.4&&Math.abs(z-o.z)<o.d+2.4)){d=Math.max(1.3,i-.42);break}
   }
   for(const o of traffic){
    if(o.retorno||!o.car.visible)continue;
    const p=o.car.position,dx=p.x-s.x,dz=p.z-s.z;
    const l=dx*Math.sin(a)+dz*Math.cos(a);
    if(l>2.8&&l<d+2.3&&Math.abs(dx*Math.cos(a)-dz*Math.sin(a))<1.23)d=Math.min(d,Math.max(1.65,l-2.5))
   }
   camera.position.set(s.x+Math.sin(a)*d,(olho===0?1.81:3.54)+el+.25*(r-d),s.z+Math.cos(a)*d);
   camera.lookAt(s.x-1.7*Math.sin(a),olho===0?.91:1,s.z-1.7*Math.cos(a));
   camera.rotateZ(reduce.matches?0:s.inclinacao*.072);
   camera.fov=(port?68:57)+carga*9
  }
  camera.updateProjectionMatrix();camera.updateMatrixWorld()
 }
 function quadro(dt){
  rel+=dt;
  if(estado==='rua')mover(dt);
  visao(dt);
  const t=elapsed+rel;calcada(dt,t);atualizarMundo(t);climaOrla.atualizar(dt,t);
  if(estado==='rua'){
   onda?.atualizar();tocar();
   if(tempo>=proximo||!dt||perto()&&parado()) {painel();proximo=tempo+.034}
  }
  espelhos(estado==='rua'&&olho===1);opticaOrla.render()
 }
 function ponteiro(e){
  if(paused)return;
  giro={x:e.clientX,y:e.clientY,a:az,b:el,id:e.pointerId};$('city').setPointerCapture(e.pointerId)
 }
 function girar(e){
  if(!giro||giro.id!==e.pointerId||paused)return;
  az=giro.a+(e.clientX-giro.x)*(olho===1?-.006:.009);
  el=clamp(giro.b+(e.clientY-giro.y)*.005,-.74,1.4)
 }
 function tecla(e){
  const k=e.code;
  if(k==='Tab'||(k==='Enter'||k==='Space')&&e.target.matches('button,summary'))return;
  e.preventDefault();
  if(estado==='rua'&&['KeyA','KeyD','KeyS','KeyW','KeyX','Space','ArrowLeft','ArrowRight','ArrowUp','ArrowDown'].includes(k)){keys.add(k);return}
  if(e.repeat)return;
  if(k==='Escape'||k==='KeyH')return pausa();
  if(k==='KeyC')return cameraNova();
  if(k==='KeyL')return luz();
  if(k==='KeyV')return somLocal();
  if(k==='KeyK')return sair('plantao');
  if(estado==='premio'){if(k==='Enter'||k==='KeyE')sair('vistoria');return}
  if(estado==='capa'){
   if(['KeyE','Enter','KeyW','ArrowUp'].includes(k)){partir();if(k==='KeyW'||k==='ArrowUp')keys.add(k)}
   if(k==='ArrowLeft'||k==='ArrowRight')az+=k==='ArrowLeft'?.45:-.45;
  }else{
   if(k==='KeyE'||k==='Enter')chegar();
   if(k==='KeyR')repor()
  }
 }
 return {equiparBoreal(){if(progressoLuz.leitura().pronto){tinta=4;gravar()}},entrar,tecla,quadro,pausa,tocar:ponteiro,girar,soltar(){giro=null},
  get ativa(){return !!antes},get destino(){return q?.posto},
  get leitura(){return s?{...s,estado,olho,tinta,id:q.id,posto:q.posto.i,marcas:marcas.slice(),perto:perto()}:null}}
})();
