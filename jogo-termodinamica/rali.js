'use strict';
// Rali do Sol. A escolha comanda a trajetória. Só a passagem no pórtico fecha cada decisão.
const raliSol=(()=>{
 const M=motorSol,liga=M.criar(provasSol,chamadoE1.dados);
 const nome=i=>provasSol[i]?.nome||'Rádio da equipe',texto=(id,v)=>$(id).textContent=v;
 const bot=(id,t,prim=false)=>'<button id="'+id+'" class="'+(prim?'primary':'secondary')+'">'+t+'</button>';
 let antes=null,s=null,etapa=0,sobra=0,relogio=0,final=0,novo=false,alvo='',anterior='';
 const premio=()=>liga.status().trofeus>0;
 function entrar(){
  if(antes||paused||!plantao.livreNaFeira())return;
  fecharCena();limpar();
  antes={p:{...player},walking,mode,assisted,near,cameraYaw,orbit,lift,fov:camera.fov,
   carros:traffic.map(o=>o.car.visible),setas:arrows.map(o=>o.visible),zona:zona.visible};
  walking=false;mode=0;assisted=near=false;
  for(const o of traffic)o.car.visible=false;
  zona.visible=false;arrows.forEach(o=>o.visible=false);
  $('hud').inert=$('hud').hidden=$('glass').hidden=$('notice').hidden=true;
  $('rsSol').hidden=false;cabineOrla.atualizar(false,0);
  duelo.experimentarDuna(true);porticosSol.mostrar(true);
  const i=liga.status().recordes.findIndex(x=>x===null||x<4);
  alvo='';menu(i>=0?i:0)
 }
 function liberar(){
  if(panel.open)panel.close();paused=false;limpar();
  last=performance.now();lastHud=-1
 }
 function preparar(){
  liberar();sobra=relogio=final=0;anterior='';novo=false;
  boost=cooling=braking=accelerating=false;
  Object.assign(player,{x:0,z:275,v:0,steer:0,yaw:0,slip:0});recentrar();
  $('nitroFX').style.opacity='0'
 }
 function sair(){
  if(!antes)return;
  const a=antes;antes=null;s=null;liberar();
  $('rsSol').hidden=true;$('hud').inert=$('hud').hidden=false;
  $('nitroFX').style.opacity='0';porticosSol.mostrar(false);duelo.experimentarDuna(false);
  Object.assign(player,a.p);walking=a.walking;mode=a.mode;assisted=a.assisted;near=a.near;
  cameraYaw=a.cameraYaw;orbit=a.orbit;lift=a.lift;camera.fov=a.fov;camera.updateProjectionMatrix();
  player.v=player.steer=player.slip=0;boost=cooling=braking=accelerating=false;
  flux=balancoOrla(player.t,0,false,done.includes(0),false,false);cargaLateral=balancoLongitudinal=0;
  traffic.forEach((o,k)=>o.car.visible=a.carros[k]);arrows.forEach((o,k)=>o.visible=a.setas[k]);zona.visible=a.zona;
  icons();hud()
 }
 function menu(i){
  s=null;preparar();
  const {trofeus,local,recordes}=liga.status(),aptos=plantao.liberados(),seletor=$('rsAlvo');
  if(i===6&&!aptos.length)i=0;
  etapa=i;$('rsHud').hidden=true;$('rsMenu').hidden=$('rsCar').hidden=false;
  $('rsSol').className='rsEscolha';$('rsMenu').scrollTop=0;
  texto('rsFaixa',(trofeus?'NA GARAGEM':'TEST DRIVE')+'    /    '+trofeus+' DE 6 TROFÉUS');
  const opcoes=provasSol.map((p,j)=>{
   const n=recordes[j];
   return '<button data-rs="'+j+'"><b>0'+(j+1)+'</b>'+p.tema+'<i>'+(n===null?'—':(n>=4?'★ ':'')+n+'/5')+'</i></button>'
  });
  opcoes.push('<button data-rs="6" '+(!aptos.length?'disabled':'')+'><b>'+icon('sound')+'</b>Rádio da equipe<i>'+aptos.length+' / 197</i></button>');
  $('rsEtapas').innerHTML=opcoes.join('');
  seletor.replaceChildren(new Option('Primeiro chamado automático',''));
  for(const q of aptos)seletor.add(new Option(q.id+' · '+q.titulo,q.id));
  if(!aptos.some(q=>q.id===alvo))alvo='';
  seletor.value=alvo;seletor.onchange=()=>{alvo=seletor.value};
  function destacar(j){
   etapa=j;seletor.hidden=j!==6;
   for(const e of $('rsEtapas').children)e.setAttribute('aria-pressed',String(+e.dataset.rs===j));
   texto('rsGo','Largar  •  '+(j===6?'Rádio':('0'+(j+1)))+'  ›');
   texto('rsDica',(j===6?'Chamados já estudados. Com menos de cinco, a equipe completa a volta com exercícios. Sem troféu.':
    (trofeus===6?'Coleção completa! Busque 5/5 em todas as provas.':trofeus?'Acerte 4 de 5 para ganhar o troféu da etapa.':'Acerte 4 de 5 para liberar o Duna RS na cidade.')+
    (!aptos.length?' Estude uma questão no Plantão para abrir o rádio.':''))+(local?'':' Progresso apenas nesta sessão.'))
  }
  for(const e of $('rsEtapas').children)e.onclick=()=>{destacar(+e.dataset.rs);$('rsGo').focus({preventScroll:true})};
  destacar(i);$('rsGo').onclick=largada;$('rsVolta').onclick=sair;$('rsGo').focus({preventScroll:true})
 }
 function largada(){
  const itens=etapa===6?liga.equipe(plantao.liberados(),alvo):provasSol[etapa].itens;
  if(!itens)return menu(0);
  preparar();s=M.iniciar(etapa,itens);
  $('rsSol').className='';$('rsMenu').hidden=$('rsCar').hidden=true;$('rsHud').hidden=false;
  $('rsA').onclick=()=>escolher(0);$('rsB').onclick=()=>escolher(1);$('rsPausa').onclick=pausa;
  $('rsPausa').focus({preventScroll:true});efeito('largada');mostrar()
 }
 function escolher(n){
  if(!paused&&s&&M.escolher(s,n)){efeito('turbo');mostrar()}
 }
 function mostrar(){
  const atual=s.fase;
  texto('rsKm',Math.round(s.v*3.6));
  texto('rsBoost',s.impulso?'TURBO':s.serie>1?'×'+s.serie:'');
  $('nitroFX').style.opacity=s.impulso&&!movimentoSuave.matches?'.45':'0';
  if(anterior===atual)return;anterior=atual;
  const lendo=atual==='escolha',indo=atual==='manobra',item=s.itens[s.i],q=$('rsPergunta');
  $('rsHud').classList.toggle('rsMeta',s.fim);
  $('rsFaixas').hidden=!lendo&&!indo;
  $('rsInfo').hidden=lendo||indo;
  $('rsMarcas').innerHTML=Array.from({length:5},(_,i)=>'<i class="'+(i<s.i?s.acertos[i]?'rsOk':'rsErro':i===s.i?'rsAtual':'')+'">'+(i<s.i?s.acertos[i]?'✓':'×':i+1)+'</i>').join('');
  texto('rsNome',nome(etapa)+'   /   '+s.pontos+(s.pontos===1?' pt':' pts'));
  q.className='';
  if(lendo||indo){
   q.textContent=item.texto[0];
   for(const [k,b] of [$('rsA'),$('rsB')].entries()){
    b.lastElementChild.textContent=item.texto[k===item.certa?1:2];
    b.classList.toggle('rsEleita',s.decidiu===k);b.disabled=!lendo
   }
  }else if(atual==='fim'){
   q.textContent=s.pontos+' de 5  ·  '+(s.pontos===5?'PERFEITO!':s.pontos===4?'Mandou bem!':'Etapa concluída')
  }else if(s.i>0){
   const ok=s.acertos.at(-1);
   q.className=ok?'rsSim':'rsNao';
   q.textContent=(ok?'Acertou!  ':'Correta  ·  ')+s.itens[s.i-1].texto[1]
  }else q.textContent=atual==='largada'?'Prepare-se!':'Escolha A ou B  ·  toque ou use as setas'
 }
 function pausa(){
  if(!antes||paused)return;
  if(s?.fim)return resultado();
  const q=s?.itens[s.i-1];
  abrir('Rali do Sol &nbsp; / &nbsp; E1','Pausa nos boxes',
   (s&&s.fase==='escolha'?'<p id="rsLendo"></p>':'')+
   (q?'<div class="rsComent"><b>'+q.id+' · '+q.texto[1]+'</b><p>'+q.texto[3]+'</p></div>':'')+
   '<p>Toque na resposta ou escolha a faixa esquerda com A ou ← e a direita com B, D ou →. A escolha é definitiva. O carro freia sozinho e espera o tempo que você precisar. Um acerto aciona o turbo.</p>'+
   '<p>Quatro acertos na mesma etapa temática dão um troféu. Não há penalidade por demora. Reiniciar ou sair descarta a corrida incompleta. Este treino autoral não altera a nota do Plantão.</p>'+
   '<div class="row">'+bot('rsRetomar','Continuar',true)+(s?bot('rsNovamente','Reiniciar')+bot('rsTrocar','Etapas'):'')+bot('rsSom',muted?'Ligar som':'Desligar som')+bot('rsSair','Cidade')+'</div>');
  if($('rsLendo'))texto('rsLendo',s.itens[s.i].texto[0]);
  $('rsRetomar').onclick=fechar;$('rsSair').onclick=sair;
  $('rsSom').onclick=()=>{som();texto('rsSom',muted?'Ligar som':'Desligar som')};
  if(s){$('rsNovamente').onclick=largada;$('rsTrocar').onclick=()=>menu(etapa)}
 }
 function resultado(){
  const {trofeus,local,recordes}=liga.status(),ganhou=s.pontos>=4&&etapa!==6;
  const titulo=novo?'Duna RS liberado!':ganhou&&trofeus===6?'Campeão do Rali':ganhou?'Troféu conquistado':etapa===6?'Rádio concluído':'Volta completa';
  const linha=etapa===6?'Revisão de rádio · sem troféu':'Recorde '+recordes[etapa]+'/5 · '+trofeus+' de 6 troféus';
  const premioAtivo=ganhou&&!antes.walking;
  abrir('Rali do Sol &nbsp; / &nbsp; '+nome(etapa),titulo,
   '<div class="rsParcial"><strong>'+s.pontos+'/5</strong><span>'+linha+'<br>Melhor sequência &nbsp; ×'+s.melhor+'</span></div>'+
   '<p>'+(novo?'O carro está disponível na garagem. ':!ganhou&&etapa!==6?'Quatro acertos valem um troféu. ':'')+
   'Treino de pista sem efeito na nota do Plantão. Abaixo você pode abrir a missão de estudo de cada portal.</p>'+
   (!local?'<p>Progresso apenas nesta sessão.</p>':'')+
   '<div class="row">'+(premioAtivo?bot('rsPilotar','Pilotar na cidade',true):'')+
   bot('rsRepetir','Repetir',!ganhou)+bot('rsProxima',etapa===6?'Nova seleção':'Próxima etapa',ganhou&&!premioAtivo)+bot('rsSelecao','Etapas')+bot('rsFim','Cidade')+'</div>'+
   s.itens.map((q,i)=>'<div class="rsComent '+(s.acertos[i]?'':'rsRever')+'"><b>'+(s.acertos[i]?'✓ Acerto':'× Revisar')+' &nbsp; • &nbsp; '+q.id+(q.revisao?' &nbsp; / &nbsp; Rádio':' &nbsp; / &nbsp; Treino')+'</b><p>'+q.texto[0]+'</p>'+
    '<small>Sua escolha &nbsp; '+('AB'[s.escolhas[i]])+' · '+q.texto[s.acertos[i]?1:2]+'</small><p><strong>'+q.texto[1]+'</strong> &nbsp; '+q.texto[3]+'</p>'+
    bot('rsVer'+i,'Estudar '+q.id+' no Plantão')+'</div>').join(''),'rsPlacar');
  $('close').onclick=$('rsFim').onclick=sair;
  if($('rsPilotar'))$('rsPilotar').onclick=()=>{sair();duelo.usarDuna();aviso('Duna RS equipado. Troque de carro na garagem com G.')};
  $('rsRepetir').onclick=largada;
  $('rsProxima').onclick=()=>{alvo='';if(etapa!==6)etapa=(etapa+1)%6;largada()};
  $('rsSelecao').onclick=()=>menu(etapa);
  s.itens.forEach((q,i)=>$('rsVer'+i).onclick=()=>{sair();plantao.reverSol(q.id)})
 }
 function passo(dt){
  if(!antes||paused)return;
  relogio+=dt;if(!s)return;
  if(s.fim){final+=dt;if(final>=1.55)resultado();return}
  sobra+=dt;
  while(sobra>=M.dt&&!s.fim){
   sobra-=M.dt;
   const n=s.i;
   M.passo(s);
   if(n!==s.i)efeito(s.acertos[n]?'portal':'erro');
   if(s.fim){
    const tinha=premio();liga.registrar(s);novo=!tinha&&premio();bip(true)
   }
  }
  braking=s.fase==='escolha'||s.fase==='saida'||s.fim;accelerating=!braking&&s.v>0;
  boost=s.impulso;
  Object.assign(player,{x:s.x,z:s.z,v:s.v,yaw:s.yaw,steer:s.yaw*4});
  mostrar()
 }
 function quadro(dt){
  passo(dt);if(paused)return;
  atualizarCarro(dt);cabineOrla.atualizar(false,0);
  const a=camera.aspect,vertical=a<1,anim=movimentoSuave.matches?0:1;
  if(!s){
   const angulo=.77+anim*.14*Math.sin(relogio*.47),r=vertical?Math.max(8,5.6/a):Math.max(8.35,(innerHeight<=428?17.1:14.6)/a);
   camera.fov=vertical?59:41;
   camera.position.set(-r*Math.sin(angulo),vertical?2.15:1.6,275+r*Math.cos(angulo));
   camera.lookAt(0,.87,275)
   
  }else{
   const fov=(vertical?72:57)+(s.impulso?5:0)*anim;
   camera.fov=relogio<.1?fov:mix(camera.fov,fov,1-Math.exp(-9*dt));
   const fim=anim*clamp(final/1.6,0,1),r=vertical?Math.max(8.7,3+2.38/a):7.6;
   camera.position.set(s.x*(vertical?.87:.55)-fim*2.8,vertical?3.1:2.65,s.z+r+fim*.9);
   camera.rotation.set(vertical?-.14:-.125,-fim*.3,0,'YXZ')
  }
  camera.updateProjectionMatrix();
  if(!s){
   // Descentralizar a vitrine sem deformar o carro nas bordas da lente.
   camera.projectionMatrix.elements[vertical?9:8]=vertical?-.69:innerHeight<=428?-.548:-.436;
   camera.projectionMatrixInverse.copy(camera.projectionMatrix).invert()
  }
  camera.updateMatrixWorld();
  porticosSol.animar(dt,s||{z:275,i:0,tempo:relogio,acertos:[],escolhas:[],fim:false});
  atualizarMundo(elapsed);tempoOrla.atualizar(dt,elapsed);opticaOrla.render()
 }
 function tecla(e){
  if(e.target.tagName==='SELECT'&&e.code!=='Escape'||e.code==='Tab')return;
  if(['Space','Enter'].includes(e.code)&&e.target.tagName==='BUTTON')return;
  e.preventDefault();if(e.repeat)return;
  if(e.code==='KeyV')som();
  if(e.code==='Escape'||e.code==='KeyH')s?pausa():sair();
  if(!s){if(e.code==='Enter'||e.code==='Space')largada();return}
  if(['KeyA','ArrowLeft'].includes(e.code))escolher(0);
  if(['KeyB','KeyD','ArrowRight'].includes(e.code))escolher(1)
 }
 document.getElementById('goSol').onclick=()=>{iniciar();if(muted)som();entrar()};
 return {entrar,quadro,passo,tecla,pausa,get ativa(){return !!antes},get premio(){return premio()},
  get estado(){return {...liga.status(),etapa,fase:s?.fase||(antes?'menu':''),i:s?.i,z:s?.z,pontos:s?.pontos,ids:s?.itens.map(q=>q.id),impulso:!!s?.impulso}}}
})();
