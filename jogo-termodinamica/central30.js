'use strict';
// A fila e o crédito são do Plantão. O rádio só encena o atendimento escolhido.
const central30=(()=>{
 const todos=()=>plantao.fotoAtlas();
 const viagem=()=>roteiro25.dados().atual();
 const sintese=window.speechSynthesis;
 const guia=()=>sintese?.getVoices().find(v=>v.localService&&/^pt[-_]br/i.test(v.lang));
 let escolha=null,filmagem=null,nina,van,canal=null,voz=null;
 function montar(){
  radar49.montar();
  $('r30Aceitar').onclick=aceitar;
  $('r30Ant').onclick=()=>percorrer(-1);$('r30Prox').onclick=()=>percorrer(1);
  $('r30Mais').onclick=()=>mais(true);$('r30Voltar').onclick=()=>mais(false);
  $('r30Fim').onclick=()=>fim();
  $('r30Ouvir').onclick=()=>{if(voz)calar();else falar()};
  sintese?.addEventListener?.('voiceschanged',botaoVoz);
  guia()
 }
 function mais(sim){
  if(sim)radar49.abrir('modos',$('r30Mais'));else radar49.voltar()
 }
 function resumo(foto){
  let vistos=0,acertos=0,lidos=0;
  for(const q of foto.itens){
   if(q.vale){if(q.nTent)vistos++;if(q.c)acertos++}
   else if(q.lido){vistos++;lidos++}
  }
  return {vistos,acertos,lidos}
 }
 function proximo(d){
  const alvo=viagem(),abertos=d.itens.filter(q=>!q.reservada);
  return abertos.find(q=>q.id===alvo)||abertos.find(q=>q.id===d.sugestao)||abertos[0]
 }
 function capa(){
  $('r30Frente').hidden=false;$('r30Outros').hidden=true;$('r30Mais').ariaExpanded='false';
  const d=todos();escolha=proximo(d)?.id;atualizar(d)
 }
 function percorrer(delta){
  if(!intro||plantao.emProva||viagem())return;
  const d=todos(),fila=d.itens.filter(x=>!x.reservada);
  const k=fila.findIndex(x=>x.id===escolha);
  escolha=fila[(k+fila.length+delta)%fila.length]?.id;atualizar(d)
 }
 function atualizar(d){
  const q=d.itens.find(x=>x.id===escolha&&!x.reservada),prova=plantao.emProva,turno=!!viagem();
  $('r30Ant').hidden=$('r30Prox').hidden=prova||turno||!q;
  $('r30Indice').textContent=resumo(d).vistos+' / '+d.itens.length+' vistas';
  const titulo=$('r30Nome'),area=$('r30Assunto'),caso=$('r30Caso'),acao=$('r30Aceitar').firstElementChild;
  if(prova||!q){
   titulo.textContent='Prova em andamento';area.textContent='Plantão SOP-CE  ·  Estilo Avalia';
   caso.textContent='Sua seleção de cinco questões está reservada. Retome de onde parou.';acao.textContent='Continuar prova';return
  }
  titulo.textContent=q.posto.nome;area.textContent=q.id+'   /   '+(q.erro?'Rever · ':'')+q.titulo;
  caso.textContent=chamadas30[q.id];acao.textContent=turno?'Retomar roteiro':'Aceitar chamado'
 }
 function tecladoCapa(e){
  if(!$('r30Outros').hidden){
   if(e.code==='Escape'){e.preventDefault();mais(false)}else if(e.code==='Space'&&e.target.tagName!=='BUTTON')e.preventDefault();
   return true
  }
  if(e.target instanceof HTMLButtonElement&&['Enter','Space'].includes(e.code))return true;
  if(e.code==='Space'){e.preventDefault();if(!e.repeat)aceitar();return true}
  return false
 }
 function aceitar(){
  if(!intro)return;
  const d=todos(),q=d.itens.find(x=>x.id===escolha&&!x.reservada);
  iniciar();
  if(plantao.emProva||!q)return plantao.resumirProva();
  if(muted)som();
  partir(q.id)
 }
 function partir(id){
  const q=todos().itens.find(x=>x.id===id&&!x.reservada);
  if(!q||!plantao.livreNaFeira())return;
  const turno=viagem()===id;
  plantao.visitarAtlas(id,'carro',turno);
  if(plantao.destino()!==q.posto)return;
  canal=id;abrirCena(q)
 }
 function reset(){canal=null;calar()}
 function noAr(id){return canal!==null&&canal===id}
 function chamada(){
  if(!volta27.trilha()||hidro28.ativo)return;
  const d=todos(),q=d.itens.find(v=>v.id===d.atual&&!v.reservada);
  if(!q||plantao.destino()===null||!noAr(q.id)||plantao.destino().z!==q.posto.z)return plantao.central();
  if(panel.open)fechar();
  abrirCena(q)
 }
 function chegou(q,executar){
  if(!noAr(q.id))return executar();
  abrirCena(q,executar)
 }
 function montarEquipe(){
  if(nina)return;
  const valor=seed;
  try{
   nina=nina30.criar();van=unidade30.criar();
   scene.add(van.raiz,nina.raiz);van.raiz.visible=nina.raiz.visible=false;
   van.raiz.position.set(7.74,.02,160);nina.raiz.position.set(5.69,.02,159.95);nina.raiz.rotation.y=-.94
  }finally{seed=valor}
 }
 function abrirCena(alvo,executar=null){
  if(filmagem||!noAr(alvo.id))return;
  const d=todos(),q=d.itens.find(x=>x.id===alvo.id&&!x.reservada);
  if(!q)return;
  montarEquipe();limpar();silenciar();
  const oculta=[...traffic.map(o=>o.car),carro,avatar.root,zona,...arrows].filter(o=>o.visible);
  const f=filmagem={q,executar,t:0,oculta,visor:$('glass').hidden,zoom:camera.zoom,fov:camera.fov,aspect:camera.aspect,
   pos:camera.position.clone(),giro:camera.quaternion.clone(),hud:$('hud').hidden,nitro:$('nitroFX').style.opacity};
  oculta.forEach(o=>o.visible=false);volta27.limparGuia();hidro28.ocultar();
  $('hud').hidden=true;$('glass').hidden=true;$('nitroFX').style.opacity='0';
  $('central30').hidden=false;$('r30Filme').scrollTop=0;
  $('r30De').textContent=executar?'NO POSTO':'GPS ATIVO';
  $('r30Titulo').textContent=q.posto.nome;$('r30Item').textContent=q.id+'   /   '+q.titulo;
  const chegada=[
   'A cuba espera o ajuste do alarme. Depois, confira o parecer da equipe do cacau.',
   'O manômetro do depósito acabou de ser trocado. Faça a calibração antes de avaliar o caso.',
   'O leite já está na bancada. Regule o dosador e depois analise o chamado do café.',
   'O tanque de congelamento está pronto. Faça o primeiro ajuste e veja o que a equipe registrou.',
   'Vamos testar o limite do motor térmico. O parecer da usina vem depois do ajuste.',
   'O conjunto de bombeamento está pronto. Calibre o indicador e confira a ordem de serviço.',
   'A turbina acaba de voltar da revisão. Confira o ajuste antes de analisar o chamado.',
   'O compressor está na bancada. Ajuste a referência e veja o relato da oficina.',
   'O trocador saiu da limpeza. Acerte o painel de teste antes de conferir a ocorrência.',
   'A câmara fria espera o ajuste do compressor. Faça o teste e confira a ocorrência.'
  ];
  $('r30Dialogo').textContent=executar?chegada[q.posto.i]:chamadas30[q.id];
  const grupo=d.itens.filter(o=>o.posto.i===q.posto.i);
  $('r30Progresso').textContent=q.tipo+'  ·  '+resumo({itens:grupo}).vistos+'/'+grupo.length+' vistas aqui';
  const p=$('r30Ir'),a=$('r30Pular');
  p.innerHTML=(executar?'Vistoriar equipamento':'Dirigir até lá')+' <kbd>'+(executar?'E':'W')+'</kbd> '+icon('right');
  p.onclick=()=>sair(false);
  const taxi=$('r30Taxi');taxi.hidden=!!executar||!viagem40.disponivel(q.id);
  taxi.onclick=()=>{if(!taxi.hidden)viagem40.entrar(q.id)};
  const aereo=$('r30Drone');aereo.hidden=!!executar||!drone43.disponivel(q.id);
  aereo.onclick=()=>{if(!aereo.hidden)drone43.entrar(q.id)};
  const asa=$('r30Asa');asa.hidden=!!executar||!asa52.disponivel(q.id);
  asa.onclick=()=>{if(!asa.hidden)asa52.entrar(q.id)};
  a.textContent=executar?'Só a questão':'Ir direto ao posto';
  a.onclick=()=>sair(true);
  botaoVoz();p.focus({preventScroll:true});
  van.raiz.visible=nina.raiz.visible=true;
  if(camera.view?.enabled)camera.clearViewOffset();camera.zoom=1;
  nina.atualizar(0,noite,movimentoSuave.matches,true);
  f.perto=!!executar;
  if(!muted)bip(true);
  last=performance.now()
 }
 function calar(){
  if(!voz)return;
  voz=null;try{sintese.cancel()}catch{}
  botaoVoz()
 }
 function botaoVoz(){
  const b=$('r30Ouvir');b.hidden=!guia();b.textContent=voz?'Parar voz':'Ouvir Nina'
 }
 function falar(){
  const v=guia(),f=filmagem;
  if(!f||!v||sintese.speaking||sintese.pending)return;
  try{
   const fala=new SpeechSynthesisUtterance(f.q.posto.nome+'. '+$('r30Dialogo').textContent);
   fala.voice=v;fala.lang=v.lang;fala.rate=1.03;
   fala.onend=fala.onerror=()=>{if(voz===fala){voz=null;botaoVoz()}};
   voz=fala;sintese.speak(fala);botaoVoz()
  }catch{voz=null;botaoVoz()}
 }
 function fim(){
  if(!filmagem)return;
  const f=filmagem;filmagem=null;calar();limpar();
  f.oculta.forEach(o=>o.visible=true);nina.raiz.visible=van.raiz.visible=false;
  camera.position.copy(f.pos);camera.quaternion.copy(f.giro);camera.zoom=f.zoom;camera.fov=f.aspect===camera.aspect?f.fov:camera.aspect<1?72:57;camera.updateProjectionMatrix();
  $('central30').hidden=true;$('hud').hidden=f.hud;$('glass').hidden=f.visor;$('nitroFX').style.opacity=f.nitro;
  last=performance.now();lastHud=-1;hud()
 }
 function sair(direto){
  const f=filmagem;if(!f)return;
  fim();
  const id=f.q.id;if(!noAr(id))return;
  if(!direto){if(f.executar)f.executar();return}
  if(f.executar)return plantao.visitarAtlas(id,'questao');
  plantao.visitarAtlas(id,'local',viagem()===id);canal=id
 }
 function tecla(e){
  if(e.code==='Escape'){e.preventDefault();fim();return}
  if(e.repeat)return;
  if(e.code==='F10'&&!$('r30Asa').hidden){e.preventDefault();$('r30Asa').click();return}
  if(e.code==='F7'&&!$('r30Drone').hidden){e.preventDefault();$('r30Drone').click();return}
  if(e.code==='KeyT'&&!$('r30Taxi').hidden){e.preventDefault();$('r30Taxi').click();return}
  if(e.code==='KeyE'||e.code==='KeyW'&&!filmagem.executar){
   e.preventDefault();sair(false);if(e.code==='KeyW')keys.add('KeyW')
  }
 }
 function quadro(dt){
  const f=filmagem;if(!f)return;
  f.t+=dt;
  const t=f.t,r=movimentoSuave.matches,vertical=innerWidth<=760&&innerHeight>=innerWidth&&innerHeight>390;
  const z=r?1:1-Math.exp(-t*1.55),fov=vertical?50:camera.aspect<1.3?41:34;
  const dist=vertical?Math.max(2.8,1.69/camera.aspect):f.perto?2.5:3.12+(1-z)*2.75;
  const a=-.94+(z-1)*.22,desvio=vertical?0:-.18*camera.aspect*dist*Math.tan(fov*PI/360)*2;
  const x=5.69,h=vertical?1.35:1.29-(1-z)*.2,frente=159.95;
  camera.position.set(x+Math.sin(a)*dist,1.52+(1-z)*.21,frente+Math.cos(a)*dist);
  camera.fov=fov;camera.updateProjectionMatrix();
  camera.lookAt(x+Math.cos(a)*desvio,h-(vertical?(innerHeight<630?.25:.22)*dist:0),frente-Math.sin(a)*desvio);
  camera.updateMatrixWorld();
  nina.raiz.rotation.y=a;nina.atualizar(t,noite,r,true,!!voz&&!!sintese?.speaking);van.atualizar(t,noite,r);
  atualizarMundo(elapsed);opticaOrla.render()
 }
 function continuacao(q,proxima,revisar){
  if(!noAr(q.id)||viagem()||plantao.emProva||!proxima||q===proxima)return;
  const b=document.createElement('button');b.type='button';b.id='r30Seguir';
  const col=document.createElement('span'),local=document.createElement('b'),det=document.createElement('small');
  local.textContent=(q.vale?'Próximo chamado':'Revisar e seguir')+' · '+proxima.posto.nome;
  det.textContent=proxima.id+'  /  '+pautas30[proxima.id];col.append(local,det);
  b.append(col);b.insertAdjacentHTML('beforeend',icon('right'));
  b.onclick=()=>{
   if(!noAr(q.id)||plantao.emProva||viagem())return;
   if(!q.vale)revisar();
   partir(proxima.id)
  };
  if($('sNext'))$('sNext').textContent='Ver ordem · '+proxima.id;
  $('rrAtender').before(b)
 }
 return {montar,capa,tecladoCapa,tecla,quadro,fim,chegou,chamada,partir,noAr,reset,continuacao,proximo,resumo,get ativa(){return !!filmagem},get id(){return canal}}
})();
