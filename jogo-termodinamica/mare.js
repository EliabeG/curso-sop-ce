'use strict';
// Maré Alta. O circuito lê as conquistas do Plantão, sem gravar na ficha de estudo.
const mareAlta=(()=>{
 const m=mareMotor,chave='orla-mare-alta-1',hist=Object.create(null),reduzir=matchMedia('(prefers-reduced-motion: reduce)');
 const nomes=['Temperagem','Ar comprimido','Equilíbrio','Cristais','Sol nascente','Pressão','Vendaval','Pistão','Contracorrente','Aurora'];
 const titulos=['Escala do alarme','Referência de pressão','Dosagem do balcão','Massa de gelo','Limite do ciclo','Potência da bomba','Potência da turbina','Razão de pressões','Troca térmica','Consumo do compressor'];
 let salvo=true,melhor=0,totalMar=0;
 let antes=null,fase='',p=null,lente=0,relogio=0,sobra=0,trecho=0,curso=[],indice=0,decisoes=[],giro=null,orbita=0,alto=0;
 let contorno=0,alertaAte=0,avisoAtual='',perfil=0,marcas=0,agora=0;
 const postos=engenhariaE1.postos;
 const pos=($id,t)=>{const b=$($id);if(b.textContent!==t)b.textContent=t};
 const ligado=()=>plantao.setores();
 const apto=()=>!plantao.emProva&&ligado()>0;
 const curto=n=>String(n).padStart(2,'0');
 const etapas=()=>plantao.acessoMar();
 function escolha(){
  const candidatos=etapas().filter(s=>!s.ativo).map(s=>plantao.sugerirMar(s.i)).filter(Boolean);
  return candidatos[0]||null
 }
 try{
  const arquivo=JSON.parse(localStorage.getItem(chave)||'{}');
  const int=n=>Number.isSafeInteger(n)&&n>=0&&n<=1e7;
  if(int(arquivo.melhor)&&arquivo.melhor<=10)melhor=arquivo.melhor;
  if(int(arquivo.total))totalMar=arquivo.total;
  for(const id of Object.keys(chamadoE1.dados)){
   const a=arquivo.hist?.[id];if(a&&int(a.n)&&a.n>0)hist[id]={n:a.n,falha:a.falha===true}
  }
 }catch{salvo=false}
 function guardar(){
  try{localStorage.setItem(chave,JSON.stringify({hist,melhor,total:totalMar}));salvo=true}catch{salvo=false}
 }
 const icone='<svg viewBox="0 0 54 46" aria-hidden="true"><path d="M2 33q7-6 13 0t12 0t12 0t13 0M2 40q7-6 13 0t12 0t12 0t13 0M27 27V4M20 27Q18 4 6 12M34 27Q36 4 48 12M15 27Q10 18 4 21M39 27Q44 18 50 21"/></svg>';
 function faixa(){
  const n=ligado();
  const texto=n===10?'Festival completo · Pilotar':n?'Ver as fontes e pilotar':'Ganhe um selo para pilotar a lancha';
  return '<button id="maCampanha">'+icone+'<span><b>Maré Alta</b><small>'+texto+'</small></span><i>'+Array.from({length:10},(_,j)=>'<em class="'+(j<n?'maOn':'')+'"></em>').join('')+'</i><strong>'+n+'/10</strong>'+icon('right')+'</button>';
 }
 function premio(q){
  const i=q.posto.i;
  if(etapas().find(s=>s.i===i)?.selos!==1)return '';
  return '<button class="maGanho" data-conquista="'+q.id+'">'+icone+'<span><b>'+nomes[i]+' · Setor ligado</b><small>'+ligado()+' de 10 postos · Ver as fontes e pilotar</small></span>'+icon('right')+'</button>'
 }
 document.addEventListener('click',e=>{
  const id=e.target.closest('.maGanho')?.dataset.conquista;
  if(id&&panel.open&&!antes){plantao.encerrarVistoria(id);salaE1.finalizar();iniciarModo('show')}
 });
 function seguir(){const q=escolha();sair(false,true);if(q)plantao.escolherMar(q.posto.i);else menu()}
 function painel(sub,titulo,corpo,classe=''){
  abrir(sub,titulo,corpo,'sop maModal '+classe);
  $('heading').tabIndex=-1;$('heading').focus({preventScroll:true});
 }
 function btn(id,s,prim=false){return '<button class="'+(prim?'primary':'secondary')+'" id="'+id+'">'+s+'</button>'}
 function ligar(id,f){if($(id))$(id).onclick=f}
 const historia=[
  'A festa da orla perdeu os dez conjuntos de jatos. A equipe liberou a manutenção por posto. Faça um ajuste e acerte a questão da mesma missão para acender o primeiro setor e receber a chave da lancha.',
  'A primeira vistoria devolveu água e luz à orla. Visite os outros postos para completar o espetáculo. Cada setor ligado acrescenta um desafio à regata.',
  'A baía ganhou uma segunda linha de jatos. Continue as vistorias para completar o palco de água. A equipe preparou novas decisões na raia.',
  'As dez equipes estão de volta. Os arcos da fonte entraram em sincronia. A regata completa já pode começar.'
 ];
 function menu(){
  if(antes)return;
  const n=ligado(),alvo=escolha();
  const a=n===10?3:n>=5?2:n?1:0;
  const botoes=n?btn('maVer','Ver espetáculo',true)+btn('maPilotar','Pilotar lancha')+(!plantao.emProva?btn('maLargar','Regata · '+n):''):'';
  painel('PLANTÃO SOP-CE &nbsp; / &nbsp; CAMPANHA','Maré Alta',
   '<div class="maHero">'+icone+'<div><div class="tag">'+['Cais em silêncio','De volta à água','Mar de luzes','Noite de estreia'][a]+' &nbsp; / &nbsp; '+n+' de 10</div><p>'+historia[a]+'</p></div></div>'+
   (botoes?'<div class="row">'+botoes+'</div>':'')+
   (plantao.emProva?'<p class="sWarn">Regata indisponível até entregar a prova rápida. As questões do bloco continuam reservadas.</p>':'')+
   '<div class="maSetores">'+etapas().map(s=>'<button data-setor-mar="'+s.i+'" class="'+(s.ativo?'on':'')+'">'+icon(s.ativo?'check':postos[s.i].icone)+'<div><b>'+postos[s.i].nome+'</b><small>'+(s.ativo?nomes[s.i]+' · ligado':titulos[s.i])+'</small></div></button>').join('')+'</div>'+
   '<div class="row">'+btn('maK','Plantão')+(alvo?btn('maSeguir','Vistoriar · '+alvo.id+' '+icon('right'),true):'')+'</div>'+
   '<small class="maRodape">Um selo por posto acende o setor. Efeitos de campanha fictícios. Na regata, as decisões de rádio já liberadas são retomadas sem mudar a nota. '+(totalMar?'Regatas concluídas · '+totalMar+' &nbsp; Melhor sequência · '+melhor+'.':'')+(salvo?'':' Histórico da regata apenas nesta sessão.')+'</small>');
  ligar('maK',plantao.central);ligar('maVer',()=>iniciarModo('show'));ligar('maPilotar',()=>iniciarModo('livre'));
  ligar('maLargar',()=>iniciarModo('regata'));ligar('maSeguir',()=>plantao.escolherMar(alvo.posto.i));
  for(const b of panel.querySelectorAll('[data-setor-mar]'))b.onclick=()=>plantao.escolherMar(+b.dataset.setorMar);
 }
 function reiniciar(posicao){
  lanchaOrla.ocultar();p=posicao;orbita=alto=sobra=0;giro=null;lente=0;
 }
 function iniciarModo(modo){
  if(!ligado()||modo==='regata'&&!apto())return;
  if(!antes){
   if(!panel.open||intro||showroom||race||festival.ativo||resgate.ativo||vooLivre.ativo||rastro.ativo||arrancada.ativa||postalOrla.ativo)return;
   antes={noite,mode,elapsed,fov:camera.fov,zoom:camera.zoom,aspect:camera.aspect,
    foco:camera.position.clone(),rot:camera.quaternion.clone(),zona:zona.visible,indicadores:arrows.map(o=>o.visible)};
   document.body.classList.add('noMar');$('hud').hidden=true;$('hud').inert=true;
   $('glass').hidden=true;$('nitroFX').style.opacity=0;$('notice').hidden=true;
   cabinaOff();zona.visible=false;arrows.forEach(o=>o.visible=false);
   if(!noite)mudarLuz();
   modoSom();
  }
  fase=modo;relogio=trecho=perfil=contorno=alertaAte=0;decisoes=[];indice=marcas=0;
  balizasOrla.ocultar();reiniciar(m.criar(110,24,PI/2));camera.zoom=1;
  const e=$('maHUD');
  e.hidden=false;e.dataset.modo=fase;
  for(const id of ['maFase','maBaixo'])$(id).hidden=modo==='show';
  $('maGuia').hidden=modo!=='regata';$('maExibe').hidden=modo!=='show';
  $('maInfo').hidden=true;$('maCam').hidden=modo==='show';
  $('maRali').hidden=!apto();
  const titulo=$('maFase');titulo.querySelector('span').textContent='MARÉ ALTA   /   '+ligado()+' DE 10';
  titulo.querySelector('b').textContent=modo==='regata'?'Regata do Plantão':'Baía de Costa Clara';
  if(modo==='show'){
   const n=ligado(),q=escolha();
   $('maProximo').hidden=!q;if(q)$('maProximo').textContent='Vistoriar · '+q.id;
   $('maExibe').querySelector('b').textContent=n===10?'A orla voltou a brilhar':n===1?'O primeiro jato':'O espetáculo cresce';
   $('maExibe').querySelector('p').textContent=n+' de 10 setores ligados'+(q?'   ·   A seguir — '+q.posto.nome:'   ·   Costa Clara');
  }else if(modo==='regata'){
   curso=m.roteiro(etapas(),hist);
   if(!curso.length)return sair(true);
   prepararPerna();bip(true);
  }else dica('Arraste a câmera para explorar. Pilote com W, A e D ou com as setas.',4.5);
  voltar();
 }
 function cabinaOff(){cabineOrla.atualizar(false,0)}
 function modoSom(){
  $('maSom').innerHTML=icon(muted?'mute':'sound');$('maLua').innerHTML=icon(noite?'moon':'sun')
 }
 function voltar(){
  if(panel.open)panel.close();limpar();giro=null;paused=false;last=performance.now();lastHud=-1;
  if(document.activeElement instanceof HTMLButtonElement)document.activeElement.blur()
 }
 function sair(abrirMenu=false,voltarCidade=false){
  if(!antes)return;
  const a=antes;antes=null;fase='';giro=null;curso=[];decisoes=[];sobra=0;
  document.body.classList.remove('noMar');
  $('maHUD').hidden=true;$('maLer').textContent='';$('maA').textContent='';$('maB').textContent='';$('hud').hidden=false;$('hud').inert=false;
  silenciar();lanchaOrla.ocultar();balizasOrla.ocultar();baiaEspelho.fim();
  if(a.noite!==noite)mudarLuz();
  camera.zoom=a.zoom;camera.fov=a.aspect===camera.aspect?a.fov:camera.aspect<1?72:57;
  camera.position.copy(a.foco);camera.quaternion.copy(a.rot);camera.updateProjectionMatrix();
  zona.visible=a.zona;arrows.forEach((o,i)=>o.visible=a.indicadores[i]);
  mode=a.mode;elapsed=a.elapsed;icons();voltar();hud();
  if(!voltarCidade){if(abrirMenu)menu();else plantao.central()}
 }
 function dica(s,d=3){
  avisoAtual=s;alertaAte=relogio+d
 }
 function prepararPerna(){
  trecho=0;sobra=0;orbita=alto=0;
  reiniciar(m.criar(m.meio,m.portao(indice)+m.distancia));
  $('maGuia').classList.remove('navegando');$('maGuia').scrollTop=0;
  const a=curso[indice],q=chamadoE1.dados[a.id];
  $('maLer').innerHTML='<small>'+curto(indice+1)+' / '+curto(curso.length)+' &nbsp; · &nbsp; '+a.id+' &nbsp; · &nbsp; PAUSAR PARA LER</small><span>'+q[0]+'</span>';
  for(const [j,id] of ['maA','maB'].entries())$(id).innerHTML='<b>'+(j?'B':'A')+'</b><span>'+q[a.ordem[j]]+'</span>';
  $('maFase').querySelector('span').textContent='REGATA  /  '+curto(indice+1)+' DE '+curto(curso.length);
  $('maFase').querySelector('b').textContent=postos[a.i].nome;
  dica(indice?'Acelere para continuar.':'↑ ou W acelera. A ou ← leva ao arco A. D ou → leva ao B.',6)
 }
 function aproximar(){
  const z=m.portao(indice);reiniciar(m.criar(m.meio,z+m.distancia));trecho=0;
  dica('Nova aproximação. A ordem das opções foi preservada.',3)
 }
 function classificar(lado){
  if(lado<0){aproximar();dica('Você passou pelo vão. Escolha A ou B na nova aproximação.',4);return}
  if(decisoes.length!==indice)return;
  const a=curso[indice],q=chamadoE1.dados[a.id],ok=a.ordem[lado]===1;
  decisoes.push({id:a.id,ok,lado});
  hist[a.id]={n:Math.min(1e7,(hist[a.id]?.n||0)+1),falha:!ok};
  marcas=ok?marcas+1:0;melhor=Math.max(melhor,marcas);
  const fim=decisoes.length===curso.length;
  if(fim)totalMar=Math.min(1e7,totalMar+1);
  guardar();
  const qual=lado?'B':'A',resposta=a.ordem[0]===1?'A':'B';
  const placar=decisoes.filter(v=>v.ok).length;
  painel('REGATA &nbsp; / &nbsp; '+a.id+' &nbsp; · &nbsp; '+(indice+1)+' DE '+curso.length,
   fim?'Regata concluída':ok?'Boa leitura da equipe':'Confira a manobra',
   '<div class="maLista">'+curso.map((_,i)=>'<i class="'+(i>=decisoes.length?'':decisoes[i].ok?'bom':'rev')+'">'+(i>=decisoes.length?'·':decisoes[i].ok?'✓':'×')+'</i>').join('')+'</div>'+
   '<h2>'+placar+' de '+decisoes.length+' decisões corretas</h2><p>'+q[0]+'</p>'+
   (ok?'':'<div class="maErro">Você escolheu '+qual+' · '+q[2]+'</div>')+
   '<div class="maBoa">Porta '+resposta+' · '+q[1]+'</div><p>'+q[3]+'</p>'+
   '<small>Revisão autoral, sem nota. '+(salvo?'Melhor sequência na água · '+melhor:'Dados da regata apenas nesta sessão.')+'</small>'+
   '<div class="row">'+btn('maFim','Campanha')+(fim?(escolha()?btn('maRota','Vistoriar · '+escolha().id):btn('maPasseio','Navegar')):'')+btn('maProx',fim?'Nova regata':'Próxima decisão →',true)+'</div>','maDepois');
  if(ok)bip(true);else efeito('erro');
  const avancar=()=>{
   if(fim)return iniciarModo('regata');
   indice++;prepararPerna();voltar()
  };
  ligar('maFim',()=>sair(true));ligar('maPasseio',()=>iniciarModo('livre'));
  ligar('maProx',avancar);ligar('maRota',seguir);ligar('close',()=>fim?sair(true):avancar())
 }
 function pausar(){
  if(!antes||paused)return;
  const r=fase==='regata',show=fase==='show',a=r?curso[indice]:null,q=r?chamadoE1.dados[a.id]:null;
  painel(r?'REGATA &nbsp; / &nbsp; '+a.id:'COSTA CLARA &nbsp; / &nbsp; MARÉ ALTA',r?'Escolha um arco':show?'Espetáculo em pausa':'Navegação em pausa',
   (r?'<p>'+q[0]+'</p><div class="maResumo"><p>A · '+q[a.ordem[0]]+'</p><p>B · '+q[a.ordem[1]]+'</p></div>'+
    '<p>Acelere e use o leme para passar sob o arco A à esquerda ou B à direita. Solte o leme para manter a faixa. A resposta vale quando o centro da lancha cruza a linha. O vão central permite outra aproximação.</p>':
    show?'<p>Dez setores, um por posto. A cada nova equipe com selo, uma parte da coreografia volta à orla.</p>':
    '<p>Use W para acelerar, S para frear e dar ré, A e D para virar. Arraste a câmera para ver a cidade. O espaço navegável fica entre o palco das águas, as plataformas do cais e o mar aberto.</p>')+
   '<small>Esc pausa · C muda a câmera · L alterna o horário · V alterna o som. O treino é independente da nota. Voltar ao Plantão encerra esta navegação.</small>'+
   '<div class="row">'+btn('maSair','Plantão')+(show?'':btn('maReset',r?'Reposicionar':'Voltar às fontes'))+btn('maRetomar','Continuar',true)+'</div>');
  ligar('maSair',()=>sair());ligar('maReset',()=>{if(r)aproximar();else reiniciar(m.criar(110,24,PI/2));voltar()});
  ligar('maRetomar',voltar);ligar('close',voltar)
 }
 function escutar(){
  som();modoSom()
 }
 function horario(){mudarLuz();modoSom();baiaEspelho.fim()}
 function trocar(){lente=1-lente;orbita=alto=0}
 function tecla(e){
  if(e.code==='Tab'||(['Space','Enter'].includes(e.code)&&e.target instanceof HTMLButtonElement&&e.target.matches(':focus-visible')))return;
  e.preventDefault();
  if(e.repeat)return;
  const k=e.code;
  if(k==='Escape'||k==='KeyP')return pausar();
  if(k==='KeyK')return sair();
  if(k==='KeyV')return escutar();
  if(k==='KeyL')return horario();
  if(fase==='show'){
   if(k==='Enter'||k==='KeyW')iniciarModo('livre');
   return
  }
  if(k==='KeyC')return trocar();
  if(k==='KeyR')return fase==='regata'?aproximar():reiniciar(m.criar(110,24,PI/2));
  if(k==='KeyE'&&fase==='regata')return pausar();
  keys.add(k)
 }
 function iniciarGiro(e){
  if(fase!=='livre'||paused)return;
  $('city').setPointerCapture(e.pointerId);giro={x:e.clientX,y:e.clientY,o:orbita,a:alto}
 }
 function girar(e){
  if(giro){orbita=giro.o+(e.clientX-giro.x)*.009;alto=clamp(giro.a+(e.clientY-giro.y)*.014,-1.55,5)}
 }
 function somDaAgua(){
  if(!ac||muted)return;
  tocar();
  const tempo=ac.currentTime,speed=Math.abs(p.v);
  const nivel=(dest,v)=>dest.setTargetAtTime(v,tempo,.07);
  nivel(banda.vento.gain,fase==='show'?.23:.049+speed*.012);
  nivel(banda.pneus.gain,speed*.0027);nivel(banda.ventilador.gain,.07+.003*speed);
  nivel(motor.frequency,38+3.33*speed);nivel(motor.extra.frequency,51+5.6*speed);
  nivel(volume.gain,fase==='show'?0:.019+.0024*speed);
  if(fase==='show'&&relogio>=contorno){
   const acorde=[523,659,784,987,880,784,659,587][perfil++%8];
   nota(banda.pads,tempo,acorde,acorde*1.002,.055,.73,'triangle',.022);contorno=relogio+.294;
  }
 }
 function atualizarHUD(){
  if(fase==='show')return;
  const r=fase==='regata';
  const info=$('maInfo'),vel=Math.round(Math.abs(p.v)*3.6);
  info.hidden=relogio>=alertaAte||r&&trecho>.3;
  if(!info.hidden)pos('maInfo',avisoAtual);
  const painel=$('maPainel'),set=(el,t)=>{if(el.textContent!==t)el.textContent=t};
  const dir=p.x<m.meio-m.vao?'A':p.x>m.meio+m.vao?'B':'·';
  set(painel.firstChild,r?'ARCO '+dir+'   /   '+Math.max(0,Math.ceil(p.z-m.portao(indice)))+' m':p.v<-.01?'MARCHA À RÉ':'VIRAÇÃO');
  set(painel.children[1],String(vel).padStart(2,'0')+' km/h');
  set(painel.lastChild,r?'A  ←   LEME   →  B':Math.round(Math.hypot(73-p.x,22-p.z))+' m até as fontes');
  if(r)$('maGuia').classList.toggle('navegando',trecho>.3);
  if(r)for(const id of ['A','B'])$('ma'+id).classList.toggle('rumo',dir===id)
 }
 function foto(dt,t){
  const v=Math.abs(p.v)/27,vertical=camera.aspect<1,r=fase==='regata',show=fase==='show',n=ligado();
  if(show){
   const a=reduzir.matches?0:Math.sin(relogio*.135);
   const dist=vertical?40:28+n*2.45;
   camera.position.set(73+dist*Math.cos(a*.72),7.6+4.1*a+2.4*(n/10),22+dist*Math.sin(a*.72));
   camera.lookAt(73,7.8+.22*n,22);
  }else{
   if(!giro&&Math.abs(p.v)>.8){orbita*=Math.exp(-dt*3);alto*=Math.exp(-dt*3)}
   const dist=(vertical?9.45:r?10.55:9.45)+lente*4+v*1.18;
   const a=(r?p.yaw*.28:p.yaw)+orbita;
   camera.position.set(p.x+Math.sin(a)*dist,2.56+alto+lente*4.1+v*.85+(r?.93:0),p.z+Math.cos(a)*dist);
   camera.lookAt(p.x-Math.sin(a)*1.95,.51+.3*v+.28*lente+(r?.41:.55*(1-v)),p.z-Math.cos(a)*1.95)
  }
  const angulo=(show?(vertical?60:54):vertical?74:r?65:73-8*v);
  if(camera.fov!==angulo){camera.fov=angulo;camera.updateProjectionMatrix()}
  if(!show)lanchaOrla.atualizar(t,dt,p);
  if(r)balizasOrla.mostrar(m.portao(indice),t);
  atualizarMundo(t);climaOrla.atualizar(dt,t);
  baiaEspelho.desenhar(t);opticaOrla.render()
 }
 function quadro(dt){
  relogio+=dt;agora=antes.elapsed+relogio;
  const r=fase==='regata';
  if(fase!=='show'){
   const gas=Number(keys.has('KeyW')||keys.has('ArrowUp'))-Number(keys.has('KeyS')||keys.has('ArrowDown'));
   const leme=Number(keys.has('KeyA')||keys.has('ArrowLeft'))-Number(keys.has('KeyD')||keys.has('ArrowRight'));
   sobra+=dt;
   while(sobra+1e-10>=m.passo){
    const x0=p.x,z0=p.z;
    sobra-=m.passo;
    if(m.mover(p,gas,leme,keys.has('Space'),r,posVeleiros))dica('Limite de navegação. Vire ou dê ré.',1.35);
    if(r){
     if(gas>0||p.v>0)trecho+=m.passo;
     const j=m.passar(p,m.portao(indice),x0,z0);
     if(j!==null){classificar(j);break}
    }
   }
  }
  if(paused)return;
  atualizarHUD();somDaAgua();foto(dt,agora)
 }
 ligar('maPausa',pausar);ligar('maLer',pausar);ligar('maSom',escutar);ligar('maLua',horario);ligar('maCam',trocar);
 ligar('maProximo',seguir);ligar('maFase',()=>sair(true));ligar('maVolta',()=>sair());ligar('maLivre',()=>iniciarModo('livre'));ligar('maRali',()=>iniciarModo('regata'));
 return {faixa,premio,menu,tecla,pausar,quadro,iniciarGiro,girar,fimGiro(){giro=null},
  get ativa(){return !!antes},get exibindo(){return fase==='show'},get tempoShow(){return 31+relogio},
  get leitura(){return {fase,...p,indice,n:curso.length,decisoes:decisoes.length,tempo:relogio}}};
})();

