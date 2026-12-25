'use strict';
const polar50=(()=>{
 const raiz=()=>$('polar50'),get=k=>$('pl'+k),num=ciclo50.num;
 const chave='orla.terraco.polar.v1',fixa=i=>String(i+1).padStart(2,'0');
 let f=null,marcas=[0,0,0],salvou=true,giro=null,passeio=null,ruido=null;
 try{
  const d=JSON.parse(localStorage.getItem(chave)||'null');
  if(Array.isArray(d)&&d.length===3&&d.every(x=>Number.isInteger(x)&&x>=0&&x<=3))marcas=d
 }catch{salvou=false}
 const qtd=()=>marcas.filter(Boolean).length;
 const boto=(k,leg,c='',tit='')=>'<button id="pl'+k+'" type="button" class="'+c+'"'+(tit?' title="'+tit+'" aria-label="'+tit+'"':'')+'>'+leg+'</button>';
 const ligar=(k,a)=>{if(get(k))get(k).onclick=a};
 const dizer=(k,s)=>{if(get(k)&&get(k).textContent!==s)get(k).textContent=s};
 function toque(ok){
  if(!ac||muted)return;
  const t=ac.currentTime;
  nota(ac.destination,t,ok?750:1580,ok?1470:503,ok?.048:.023,ok?.22:.048,'triangle',.002)
 }
 function motorizar(){
  if(!ac||muted||f?.pausa||!f?.ligada){calar();return}
  if(ruido)return;
  const gain=ac.createGain(),fan=ac.createOscillator(),corpo=ac.createOscillator(),t=ac.currentTime;
  fan.type='triangle';corpo.type='sine';
  for(const [os,hz] of [[fan,97],[corpo,49]]){
   os.frequency.setValueAtTime(23,t);os.frequency.exponentialRampToValueAtTime(hz,t+1.3);os.connect(gain);os.start()
  }
  gain.gain.value=0;gain.gain.linearRampToValueAtTime(.024,t+.38);gain.connect(ac.destination);
  ruido={gain,fan,corpo}
 }
 function calar(){
  if(!ruido)return;
  const t=ac.currentTime;ruido.gain.gain.cancelScheduledValues(t);ruido.gain.gain.setTargetAtTime(0,t,.045);
  ruido.fan.stop(t+.23);ruido.corpo.stop(t+.23);ruido=null
 }
 function montar(){
  laje50.exterior(qtd());$('goPolar50').onclick=()=>{iniciar();abrir()};
  raiz().onpointermove=mover;
  raiz().onpointerup=raiz().onpointercancel=raiz().onlostpointercapture=ev=>{
   if(giro?.id===ev.pointerId)giro=null;
   if(passeio?.id===ev.pointerId)passeio=null
  }
 }
 function aberto(){
  return plantao.livreNaFeira()&&!usinaVentos.ativa&&!altitude23.ativa&&!raliSol.ativa&&!postalOrla.destino()&&!salto48.ativa&&!rota46.ativa&&!central30.ativa
 }
 function perto(){
  return !f&&aberto()&&!plantao.temRota&&!plantao.emProva&&!roteiro25.dados().atual()&&
    Math.hypot(player.x+9,player.z-133)<6.5&&Math.abs(player.v)<3
 }
 function abrir(){
  if(f||!aberto())return;
  if(plantao.emProva)return plantao.resumirProva();
  if(roteiro25.dados().atual())return atlas25.abrirMapa(0,'turnos');
  if(plantao.temRota)return aviso('Conclua o chamado do GPS antes de subir ao terraço.');
  if(paused)fechar();
  laje50.construir();fecharCena();faixa45.sair();volta27.limparGuia();silenciar();
  const anterior={camera:camera.clone(),noite,hud:$('hud').hidden,zona:zona.visible,vidro:$('glass').hidden};
  f={anterior,tempo:0,ang:[0,0,0],alvos:[0,0,0],energia:0,cam:null,fase:'capa',i:0,etapa:0,ligada:false};
  $('hud').hidden=$('glass').hidden=true;zona.visible=false;
  cabineOrla.atualizar(false,0);raiz().hidden=false;document.body.classList.add('emPolar50');
  capa(Math.max(0,marcas.findIndex(v=>!v)));quadro(last)
 }
 function sair(id=''){
  if(!f)return;
  const a=f.anterior;f=null;giro=passeio=null;calar();limpar();silenciar();
  raiz().hidden=true;raiz().replaceChildren();document.body.classList.remove('emPolar50');
  camera.copy(a.camera);if(noite!==a.noite)mudarLuz();
  if(camera.aspect!==innerWidth/innerHeight)resize();camera.updateMatrixWorld();
  $('hud').hidden=a.hud;$('glass').hidden=a.vidro;zona.visible=a.zona;
  player.v=player.steer=player.slip=0;boost=braking=cooling=accelerating=false;
  icons();hud();atualizarMundo(elapsed);last=performance.now();lastHud=-1;
  if(id)plantao.visitarAtlas(id,'questao')
 }
 function limparGesto(){
  limpar();giro=passeio=null;last=performance.now();raiz().focus({preventScroll:true})
 }
 function cabeca(t){
  return '<header class="plTopo">'+boto('Fim',icon('close'),'plIcone','Voltar à cidade')+
   '<span><b>TERRAÇO POLAR</b><small>'+t+'</small></span><i></i>'+
   boto('Luz',noite?'Dia':'Noite','plSec','Alternar dia e noite')+
   boto('Audio',muted?'Som off':'Som on','plSec','Alternar som')+
   (f.fase==='capa'?'':boto('Pausa','Ⅱ','plIcone','Pausar'))+'</header>'
 }
 function mostrar(cls,html){
  limparGesto();
  const r=raiz();r.className=cls;
  r.innerHTML=cabeca(f.fase==='capa'?'COSTA CLARA':f.p.nome)+html;
  ligar('Fim',()=>sair());ligar('Pausa',suspender);
  ligar('Audio',()=>{som();dizer('Audio',muted?'Som off':'Som on');motorizar()});
  ligar('Luz',()=>{mudarLuz();dizer('Luz',noite?'Dia':'Noite')});
  ligar('Capa',()=>capa(f.i));ligar('Mapa',manual);ligar('Explorar',explorar);ligar('Retomar',reanudar)
 }
 function capa(i){
  if(f.fase==='mirante')f.cam=f.foco=null;
  const p=ciclo50.perfil(i);
  Object.assign(f,{p,i,k:0,pista:false,erros:0,ajudas:0,ligada:!!marcas[i],fase:'capa',s:ciclo50.etapas(p),
   certo:false,primeira:true,pausa:false,alvos:[0,0,0],tempoCapa:0});
  motorizar();
  mostrar('plCapa','<div id="plVisao"></div><article class="plCartao">'+
   '<div class="plSelo">SOP-CE &nbsp; / &nbsp; REFRIGERAÇÃO</div><h1>Terraço<br><em>Polar</em></h1>'+
   '<div class="plSerie">'+[0,1,2].map(j=>boto('Caso'+j,fixa(j)+' <span>'+('★'.repeat(marcas[j])||'—')+'</span>',i===j?'plAtivo':'',ciclo50.perfil(j).nome)).join('')+'</div>'+
   '<h2>'+p.nome+'</h2><p>'+p.caso+'</p>'+
   '<div class="plPar">'+boto('Iniciar','Calibrar bancada','plOk')+boto('Explorar','Explorar')+'</div>'+
   '<small>'+qtd()+' / 3 contratos · Treino autoral sem nota</small></article>');
  for(let j=0;j<3;j++){ligar('Caso'+j,()=>capa(j));get('Caso'+j).ariaPressed=String(i===j)}
  ligar('Iniciar',()=>{f.ligada=false;motorizar();etapa(0)})
 }
 function mostrador(){
  const s=f.s[f.k];return num(f.n/(s.escala||1))
 }
 function etapa(k){
  const s=f.s[k];
  Object.assign(f,{k,fase:'giro',n:s.ini,certo:false,pista:false});
  f.alvos[k]=0;
  mostrar('plGiro','<div id="plVisao"><div id="plMover" role="slider" aria-label="Girar volante de '+s.nome+'" tabindex="0" aria-valuemin="'+s.min/(s.escala||1)+'" aria-valuemax="'+s.max/(s.escala||1)+'"></div>'+
   '<span id="plArraste">Arraste o volante ou use ← →</span></div>'+
   '<article class="plCartao"><div class="plProgress">'+[0,1,2].map((x)=>'<i class="'+(x<=k?'acesa':'')+'"></i>').join('')+'</div>'+
   '<div class="plSelo">AJUSTE '+fixa(k)+' / 03 &nbsp; · &nbsp; '+['3 → 4','4 → 1','1 → 2'][k]+'</div>'+
   '<h2>'+s.nome+'</h2><p>'+s.meta+'</p>'+dados(s.dados)+
   '<div id="plDisplay">'+boto('Menos','−','','Diminuir leitura')+'<output id="plValor"></output>'+boto('Mais','+','','Aumentar leitura')+'</div>'+
   '<div id="plAviso" role="status"></div>'+boto('Validar','Testar ajuste','plOk')+
   '<div class="plPar">'+boto('Pista','Pedir pista')+boto('Mapa','Ver ciclo')+'</div></article>');
  const v=get('Mover');
  v.onpointerdown=ev=>{
   if(f.certo||giro||ev.button!==0)return;
   const c=laje50.centro(k),x=ev.clientX-c.x,y=ev.clientY-c.y;
   giro={id:ev.pointerId,c,x:ev.clientX,y:ev.clientY,resto:0,ang:Math.atan2(y,x),rot:Math.hypot(x,y)>c.r*.31&&Math.hypot(x,y)<c.r*1.52};
   v.setPointerCapture(ev.pointerId);ev.preventDefault()
  };
  v.onwheel=ev=>{if(!ev.ctrlKey&&ev.deltaY){ev.preventDefault();ajustar(-Math.sign(ev.deltaY))}};
  ligar('Menos',()=>ajustar(-1));ligar('Mais',()=>ajustar(1));ligar('Pista',pista);ligar('Validar',conferir);
  leitura()
 }
 function dados(d){
  return '<div class="plDados"><span>'+d[0]+'<b>'+d[1]+'</b></span><span>'+d[2]+'<b>'+d[3]+'</b></span></div>'
 }
 function leitura(){
  const s=f.s[f.k],v=mostrador(),t=get('Mover');
  get('Valor').innerHTML=v+' <small>'+s.un+'</small>';
  t.setAttribute('aria-valuenow',String(f.n/(s.escala||1)));t.setAttribute('aria-valuetext',v+' '+s.un);
  get('Menos').disabled=f.certo||f.n===s.min;get('Mais').disabled=f.certo||f.n===s.max;
  f.alvos[f.k]=-(f.n-s.ini)/s.pulo*PI/6;
  if(movimentoSuave.matches)f.ang[f.k]=f.alvos[f.k]
 }
 function ajustar(n){
  if(!f||f.fase!=='giro'||f.certo||f.pausa||!n)return;
  const s=f.s[f.k],antes=f.n;
  f.n=clamp(f.n+n*s.pulo,s.min,s.max);if(antes===f.n)return;
  toque(false);leitura();get('Arraste').hidden=true;
  if(!f.pista)dizer('Aviso','')
 }
 function mover(ev){
  if(!f||f.pausa)return;
  if(f.fase==='mirante'&&passeio?.id===ev.pointerId){
   const d=f.pos;d.yaw-=(ev.clientX-passeio.x)*.006;d.pitch=clamp(d.pitch-(ev.clientY-passeio.y)*.005,-1.03,.79);
   passeio.x=ev.clientX;passeio.y=ev.clientY;return
  }
  if(!giro||giro.id!==ev.pointerId||f.fase!=='giro'||f.certo)return;
  const a=giro,ang=Math.atan2(ev.clientY-a.c.y,ev.clientX-a.c.x),dif=ang-a.ang;
  a.resto+=a.rot?Math.atan2(Math.sin(dif),Math.cos(dif))/(PI/6):(ev.clientX-a.x+a.y-ev.clientY)/22;
  const n=Math.trunc(a.resto);a.resto-=n;a.ang=ang;a.x=ev.clientX;a.y=ev.clientY;
  ajustar(n)
 }
 function pista(){
  if(f.certo||f.pista)return;
  f.pista=true;f.ajudas++;get('Pista').disabled=true;
  mensagem(f.s[f.k].pista,'dica')
 }
 function mensagem(t,c){
  const a=get('Aviso');a.textContent=t;a.className=c;
  a.scrollIntoView({block:'nearest'})
 }
 function conferir(){
  if(f.certo){if(f.k===2)return prova();return etapa(f.k+1)}
  const r=ciclo50.retorno(f.p,f.k,f.n);
  if(!r.ok){f.erros++;f.pista=false;get('Pista').disabled=false;efeito('erro');mensagem(r.texto,'errada');return}
  f.certo=true;giro=null;
  if(f.k===2){f.ligada=true;motorizar();bip(true)}else toque(true);
  get('Pista').disabled=true;get('Mover').setAttribute('aria-disabled','true');get('Arraste').hidden=true;
  dizer('Validar',['Ajustar vazão','Ajustar potência','Atender o rádio'][f.k]);
  leitura();mensagem('Ajuste correto. '+r.texto,'certa');
  get('Validar').focus({preventScroll:true});get('Validar').scrollIntoView({block:'nearest'})
 }
 function prova(){
  f.fase='radio';const p=f.p,q=ciclo50.prova(p);
  mostrar('plRadio','<div id="plVisao"></div><article class="plCartao"><div class="plSelo">RÁDIO 197 &nbsp; / &nbsp; DESAFIO AUTORAL</div>'+
   '<h2>Chamada da Nina</h2>'+dados(['Frio',p.carga+' kW','Eixo',num(p.pot)+' kW'])+
   '<p>'+q.texto+'</p><div class="plProva">'+q.opcoes.map((o,j)=>boto('Opcao'+j,'<b>'+'ABCDE'[j]+'</b> '+o)).join('')+'</div>'+
   '<div id="plAviso" role="status"></div>'+boto('Mapa','Ver ciclo')+'</article>');
  for(let j=0;j<5;j++)ligar('Opcao'+j,()=>{
   if(f.fase!=='radio'||f.pausa)return;
   if(j===q.resposta)return premio();
   f.erros++;f.primeira=false;get('Opcao'+j).disabled=true;efeito('erro');
   mensagem(['Use o COP para achar a capacidade com 8 kW. Compare-a com a nova carga.','O calor entregue inclui o trabalho consumido. O serviço útil agora é aquecer.','Calcule antes o calor cedido pelo condensador. Só uma parte é aproveitada.'][p.i],'errada')
  })
 }
 function premio(){
  const p=f.p,q=ciclo50.prova(p),estrelas=1+Number(f.primeira)+Number(!f.erros&&!f.ajudas);
  marcas[p.i]=Math.max(marcas[p.i],estrelas);
  try{localStorage.setItem(chave,JSON.stringify(marcas));salvou=true}catch{salvou=false}
  f.fase='fim';laje50.exterior(qtd());bip(true);
  mostrar('plRadio','<div id="plVisao"></div><article class="plCartao"><div class="plSelo">CONTRATO CONCLUÍDO &nbsp; · &nbsp; '+qtd()+' / 3</div>'+
   '<h2>Linha em operação</h2><div class="plStars">'+'★'.repeat(estrelas)+'☆'.repeat(3-estrelas)+'</div>'+
   '<p>Resposta '+('ABCDE'[q.resposta])+' · '+q.conta+'</p>'+
   '<details><summary>Ver ajustes e estrelas</summary>'+f.s.map(t=>'<p>'+t.conta+'</p>').join('')+
   '<p>Uma estrela por concluir, outra por acertar o rádio de primeira e a terceira pela sequência inteira sem erro e sem pedir pista. Vale a melhor marca. O letreiro POLAR acendeu na Beira-Mar.</p></details>'+
   (salvou?'':'<p>Sem gravação local. As estrelas valem nesta sessão.</p>')+
   boto('Proximo',p.i<2?'Próximo contrato':'Escolher contrato','plOk')+
   '<div class="plPar">'+boto('Estudo','Plantão · '+p.estudo)+boto('Explorar','Explorar')+'</div>'+
   '<div class="plPar">'+boto('Mapa','Ver ciclo')+boto('Rua','Descer à rua')+'</div></article>');
  ligar('Proximo',()=>capa((p.i+1)%3));ligar('Estudo',()=>sair(p.estudo));ligar('Rua',()=>sair())
 }
 function manual(){
  const p=f.p;
  painel('<div class="plSelo">GUIA DE CAMPO &nbsp; / &nbsp; E1</div><h2>Ciclo de refrigeração</h2>'+
   '<p>As placas numeram os ajustes. Os índices de h marcam os estados do refrigerante, em kJ/kg.</p>'+
   '<ol class="plCiclo"><li><b>1 → 2 &nbsp; Compressor</b> h₁ = '+p.h1+' &nbsp; → &nbsp; h₂ = '+p.h2+'</li>'+
   '<li><b>2 → 3 &nbsp; Condensador</b> h₂ = '+p.h2+' &nbsp; → &nbsp; h₃ = '+p.h3+'</li>'+
   '<li><b>3 → 4 &nbsp; Válvula de expansão</b> h₃ = '+p.h3+' &nbsp; → &nbsp; h₄ = '+(f.fase!=='capa'&&(f.k>0||f.certo)?p.h4:'?')+'</li>'+
   '<li><b>4 → 1 &nbsp; Evaporador</b> Retira '+p.carga+' kW da fonte fria.</li></ol>'+
   '<p>'+ciclo50.hip+'</p><p>A escala de cada seletor indica a grandeza pedida. Não representa a abertura física de uma válvula. Dados de treino sem fluido especificado.</p>','Voltar')
 }
 function painel(html,botao){
  if(!f||f.pausa)return;
  f.pausa=true;f.foco=document.activeElement;limparGesto();calar();
  const n=document.createElement('dialog');n.id='plPausaInterna';n.setAttribute('aria-label','Painel do Terraço Polar');
  n.innerHTML=html+boto('Retomar',botao,'plOk')+'<div class="plPar">'+boto('CapaPausa','Contratos')+boto('Cidade','Sair à rua')+'</div>';
  raiz().append(n);n.oncancel=e=>{e.preventDefault();reanudar()};n.showModal();
  ligar('Retomar',reanudar);ligar('Cidade',()=>sair());ligar('CapaPausa',()=>capa(f.i));
  n.scrollTop=0
 }
 function reanudar(){
  if(!f?.pausa)return;
  get('PausaInterna').close();get('PausaInterna').remove();f.pausa=false;
  limparGesto();motorizar();f.foco?.focus({preventScroll:true})
 }
 function suspender(){
  if(!f||f.pausa)return;
  painel('<div class="plSelo">TERRAÇO POLAR</div><h2>Pausa</h2><p>Arraste o volante, use os botões de ajuste ou pressione A e D. Enter testa a leitura. No mirante use W A S D e arraste para olhar.</p><p>'+ciclo50.hip+'</p>','Continuar')
 }
 function explorar(){
  Object.assign(f,{fase:'mirante',pos:{x:.4,z:4.3,yaw:0,pitch:-.1},cam:null});
  mostrar('plMirante','<div id="plVisao" aria-label="Arraste para olhar"></div><div class="plFundo">'+
   '<div class="plTeclas">'+['A','W','S','D'].map((k,j)=>boto('Andar'+k,['←','↑','↓','→'][j],'', ['Esquerda','Frente','Recuar','Direita'][j])).join('')+'</div>'+
   '<span>Arraste para olhar</span>'+boto('Capa','Bancada','plOk')+'</div>');
  get('Visao').onpointerdown=ev=>{
   passeio={x:ev.clientX,y:ev.clientY,id:ev.pointerId};get('Visao').setPointerCapture(ev.pointerId)
  };
  for(const k of 'WASD'){
   const b=get('Andar'+k);
   b.onpointerdown=e=>{e.preventDefault();b.setPointerCapture(e.pointerId);keys.add('Key'+k)};
   b.onpointerup=b.onlostpointercapture=b.onpointercancel=()=>keys.delete('Key'+k)
  }
 }
 function andar(dt){
  const d=f.pos,k=s=>+keys.has('Key'+s);
  d.yaw+=(+keys.has('ArrowLeft')-Number(keys.has('ArrowRight')))*dt*1.67;
  const a=k('W')-k('S')+Number(keys.has('ArrowUp'))-Number(keys.has('ArrowDown')),b=k('D')-k('A');
  const v=dt*3.25/Math.max(1,Math.hypot(a,b)),s=Math.sin(d.yaw),c=Math.cos(d.yaw);
  const x=clamp(d.x+v*(b*c-a*s),-6.9,6.9),z=clamp(d.z-v*(b*s+a*c),-6.9,6.9);
  const livre=(u,w)=>!(Math.abs(u)<2.73&&w<1.34&&w>-1.75)&&!(Math.abs(Math.abs(u)-3.33)<.48&&Math.abs(w+1.63)<.49)&&!(Math.abs(u)>3&&Math.abs(u)<4.7&&w<-1.27);
  if(livre(x,d.z))d.x=x;if(livre(d.x,z))d.z=z;
  return [[d.x,1.63,d.z],[d.x-s,1.63+Math.tan(d.pitch),d.z-c]]
 }
 function tecla(e){
  if(e.code==='Tab')return;
  const k=e.code;
  if(k==='Escape'){
   e.preventDefault();if(e.repeat)return;
   if(f.pausa)return reanudar();
   if(f.fase==='capa')return sair();
   if(f.fase==='mirante'||f.fase==='fim')return capa(f.i);
   return suspender()
  }
  if(f.pausa)return;
  if(k==='KeyL'||k==='KeyV'){e.preventDefault();if(!e.repeat)get(k==='KeyL'?'Luz':'Audio').click();return}
  if(f.fase==='mirante'&&/^(Key[WASD]|Arrow(Left|Right|Up|Down))$/.test(k)){
   e.preventDefault();keys.add(k);return
  }
  const a=['ArrowLeft','KeyA'].includes(k)?-1:['ArrowRight','KeyD'].includes(k)?1:0;
  if(a&&(f.fase==='giro'||f.fase==='capa')){
   e.preventDefault();if(f.fase==='giro'){ajustar(a);raiz().focus({preventScroll:true})}
   else if(!e.repeat)capa((f.i+a+3)%3);
   return
  }
  if((k==='Space'||k==='Enter')&&e.target.closest?.('button,summary')){if(e.repeat)e.preventDefault();return}
  if(e.repeat)return;
  if(k==='Enter'||k==='Space'){
   const b={giro:'Validar',capa:'Iniciar',fim:'Proximo',mirante:'Capa'}[f.fase];
   if(b){e.preventDefault();get(b).click()}
  }else if(f.fase==='radio'&&/^Key[A-E]$/.test(k))get('Opcao'+(k.charCodeAt(3)-65)).click();
  else if(k==='KeyH'&&get('Mapa'))manual()
 }
 function quadro(now){
  const dt=clamp((now-last)/1000,0,.085);last=now;
  if(!f||document.hidden)return;
  if(camera.aspect!==innerWidth/innerHeight)resize();
  if(f.pausa&&f.w===innerWidth&&f.h===innerHeight)return;
  f.w=innerWidth;f.h=innerHeight;
  const suave=movimentoSuave.matches,p=f.p,aj=f.fase==='giro',roam=f.fase==='mirante',poster=f.fase==='capa';
  f.tempo+=dt;f.tempoCapa+=dt;elapsed+=dt;
  const t=f.tempo,k=f.k;
  f.energia=mix(f.energia,+f.ligada,1-Math.exp(-4*dt));
  f.ang=f.ang.map((x,i)=>mix(x,f.alvos[i],1-Math.exp(-dt*16)));
  const r=get('Visao').getBoundingClientRect(),w=innerWidth,h=innerHeight;
  const mov=suave?0:.135*Math.sin(t*.33);
  let cam,foco,px=0,desfoque=0;
  const pequeno=r.width/r.height<1.08;
  if(roam){
   [cam,foco]=andar(dt);px=.68*h
  }else if(aj){
   const x=(k-1)*1.32,z=pequeno?2.52:2.32;
   cam=[x-.14,1.29,z];foco=[x,1.23,.68];
   px=Math.min(r.width*.82,r.height*1.01)*(z-.68)/1.37;desfoque=1.6
  }else{
   const a=(poster?.52:-.49)+mov;
   cam=[5.76*Math.sin(a),poster?1.92:1.72,5.76*Math.cos(a)];foco=[0,1.26,.1];
   px=Math.min(r.width*.94,r.height*1.63)*.98;desfoque=1.2
  }
  const rapido=roam||suave||!f.cam||giro||f.cambio!==aj;
  const factor=rapido?1:1-Math.exp(-dt*7.5);
  f.cam=cam.map((v,i)=>mix(f.cam?.[i]??v,v,factor));f.foco=foco.map((v,i)=>mix(f.foco?.[i]??v,v,factor));
  f.cambio=aj;
  camera.near=.064;camera.zoom=1;
  camera.fov=360/PI*Math.atan(h/(2*Math.max(8,px)));
  camera.setViewOffset(w,h,w/2-r.left-r.width/2,h/2-r.top-r.height/2,w,h);
  camera.updateProjectionMatrix();
  laje50.desenhar(dt,t,f.ang,aj?k:-1,f.ligada,f.energia,f.cam,f.foco,desfoque)
 }
 return {montar,abrir,suspender,quadro,tecla,perto,get ativa(){return !!f}}
})();
