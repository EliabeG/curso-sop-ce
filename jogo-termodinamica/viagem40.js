'use strict';
// Uma viagem por vez. O treino não escreve no banco, na prova ou na Volta térmica.
const viagem40=(()=>{
 let f=null,car,host,memoria=true;
 const chave='orla.taxi40.1',feitos=new Set();
 try{
  const a=JSON.parse(localStorage.getItem(chave)||'[]');
  if(Array.isArray(a))for(const id of a)if(plantao.todos.some(q=>q.id===id))feitos.add(id)
 }catch{memoria=false}
 const postos=()=>new Set(plantao.todos.filter(q=>feitos.has(q.id)).map(q=>q.posto.i)).size;
 function disponivel(id){
  return !f&&!plantao.emProva&&!plantao.bloqueadaLuz(id)&&!roteiro25.dados().atual()&&plantao.livreNaFeira()
 }
 function selo(){
  if(!f||f.selo||!f.d.fim||!f.certo)return;
  f.selo=true;
  const n=postos();
  if(!feitos.has(f.q.id)){
   feitos.add(f.q.id);f.novo=true;
   try{localStorage.setItem(chave,JSON.stringify([...feitos]))}catch{memoria=false}
  }
  f.pintura=n<3&&postos()>=3;bip(true)
 }
 function montar(){
  if(car)return;
  const antes=seed;
  try{car=taxi40.criar();host=chegada40.criar();scene.add(car.raiz,host.raiz)}
  finally{seed=antes}
 }
 function entrar(id){
  if(f)return;
  if(!disponivel(id))return;
  const q=plantao.todos.find(a=>a.id===id);
  const d=malha40.criar(walking&&parked?parked:player,q.posto);
  montar();central30.fim();
  plantao.visitarAtlas(id,'carro');
  if(plantao.destino()!==q.posto)return;
  volta27.cortar();volta27.limparGuia();limpar();silenciar();
  const oculta=[carro,avatar.root,zona,...arrows].filter(o=>o.visible);
  oculta.forEach(o=>o.visible=false);
  f={q,d,oculta,c:bordo40.criar(q,plantao.todos),parado:false,ang:Math.atan2(-d.dx,-d.dz),
   hud:$('hud').hidden,visor:$('glass').hidden,nitro:$('nitroFX').style.opacity,
   vista:0,mini:false,certo:false,resposta:null,estadia:0};
  $('hud').hidden=$('glass').hidden=true;$('nitroFX').style.opacity='0';
  cabineOrla.atualizar(false,0);hidro28.ocultar();
  camera.zoom=1;mode=0;walking=false;boost=accelerating=braking=false;
  const {final,ultimo}=d.v;
  host.configurar(q.posto.i,q.posto.nome);
  const x=final.x-ultimo.z*4.05;
  host.raiz.position.set(x,x< -410?.018:.17,final.z+ultimo.z*1.58);
  host.raiz.rotation.y=ultimo.z*PI/2;
  car.raiz.visible=true;
  malhaUrbana.faixaTaxi(d);posicionar();recentrar();moverTransito(0);
  interfaceTaxi();atualizar();last=performance.now();
  $('t40').focus({preventScroll:true});quadro(0)
 }
 function sair(acao){
  if(!f)return;
  const a=f;f=null;
  limpar();silenciar();malhaUrbana.faixaTaxi(null);car.raiz.visible=host.raiz.visible=false;
  if(camera.view?.enabled)camera.clearViewOffset();
  camera.fov=camera.aspect<1?72:57;camera.zoom=1;camera.updateProjectionMatrix();
  a.oculta.forEach(o=>o.visible=true);
  $('t40').hidden=true;$('t40').replaceChildren();
  $('hud').hidden=a.hud;$('glass').hidden=a.visor;$('nitroFX').style.opacity=a.nitro;
  recentrar();malhaUrbana.liberarRetorno(player);braking=accelerating=false;
  moverTransito(0);icons();atualizarCarro(0);planoGeral(0);last=performance.now();lastHud=-1;hud();
  if(acao==='local'||acao==='questao'){
   plantao.visitarAtlas(a.q.id,acao);
   if(acao==='local')malhaUrbana.liberarRetorno(walking?parked:player)
  }else aviso('Você está ao volante · GPS para '+a.q.posto.nome)
 }
 function responder(i){
  if(!f||f.mini||f.parado||f.resposta!==null)return;
  f.resposta=i;f.certo=i===f.c.certa;
  bip(f.certo&&!f.d.fim);selo();atualizar();
  $('t40Resultado').focus({preventScroll:true});$('t40Card').scrollTop=0
 }
 function suspender(){
  if(!f||f.parado)return;
  f.parado=true;limpar();silenciar();atualizar();$('t40Voltar').focus()
 }
 function retomar(){
  if(!f)return;
  f.parado=false;last=performance.now();atualizar();$('t40').focus({preventScroll:true})
 }
 function tecla(e){
  if(e.repeat)return;
  const k=e.code;
  if(k==='Escape'){e.preventDefault();return f.parado?retomar():suspender()}
  if(f.parado)return;
  if(/^Digit[1-3]$|^Numpad[1-3]$/.test(k))responder(+k.slice(-1)-1);
  if(k==='KeyC')$('t40Cam').click();
  if(k==='KeyL')$('t40Luz').click();
  if(k==='KeyV')$('t40Som').click();
  if(k==='KeyH')$('t40Mini').click()
 }
 function interfaceTaxi(){
  const el=$('t40');el.hidden=false;
  el.innerHTML=`
   <div id="t40Topo">
    <div id="t40Linha"><strong>TÁXI <em>197</em></strong><span id="t40Id"></span><b id="t40Posto"></b></div>
    <div id="t40Painel"><span id="t40Metros"></span><div><i id="t40Barra"></i></div><span id="t40Aviso"></span><span class="sr40" id="t40Chegada" role="status"></span></div>
   </div>
   <div id="t40Botoes">
    <button id="t40Luz" title="Dia ou noite [L]" aria-label="Alternar dia e noite"></button>
    <button id="t40Som" title="Som [V]" aria-label="Alternar som"></button>
    <button id="t40Cam" title="Câmera [C]" aria-label="Trocar câmera"></button>
    <button id="t40Pausa" title="Pausar [Esc]" aria-label="Pausar viagem">Ⅱ</button>
   </div>
   <div id="t40Ficha">
    <button id="t40Mini" aria-controls="t40Card"></button>
    <div id="t40Card" tabindex="0">
     <div id="t40Enunciado"></div>
     <div id="t40Resultado" role="status" tabindex="-1"></div>
     <div id="t40Op"></div>
     <div id="t40Selo"></div>
    </div>
   </div>
   <div id="t40Base"><button id="t40Saltar">Pular trajeto</button><button id="t40Questao">Só a questão</button><button id="t40Local">Vistoriar posto　›</button></div>
   <div id="t40Intervalo" hidden><div><h2>Viagem pausada</h2><p>O motorista espera por você.</p><button id="t40Voltar">Continuar</button><button id="t40Sair">Sair do táxi e dirigir</button></div></div>`;
  $('t40Saltar').title='Ir direto à vistoria sem carimbar esta viagem';
  $('t40Id').textContent=f.q.id;$('t40Posto').textContent=f.q.posto.nome;
  $('t40Som').onclick=()=>{som();botoes()};
  $('t40Luz').onclick=()=>{iluminar();botoes()};
  $('t40Cam').onclick=()=>{f.vista=(f.vista+1)%3;botoes()};
  $('t40Pausa').onclick=suspender;$('t40Voltar').onclick=retomar;
  $('t40Mini').onclick=()=>{f.mini=!f.mini;atualizar()};
  $('t40Sair').onclick=()=>sair('dirigir');
  $('t40Local').onclick=$('t40Saltar').onclick=()=>sair('local');
  $('t40Questao').onclick=()=>sair('questao')
 }
 function botoes(){
  $('t40Som').innerHTML=icon(muted?'mute':'sound');$('t40Som').setAttribute('aria-pressed',String(!muted));
  $('t40Luz').innerHTML=icon(noite?'moon':'sun');
  $('t40Cam').innerHTML=icon('camera')+'<small>'+(f.vista+1)+'</small>';
  $('t40Cam').setAttribute('aria-label','Câmera '+(f.vista+1)+' de 3. Trocar de câmera')
 }
 function atualizar(){
  const {q,c,d,mini,parado,certo,resposta}=f;
  $('t40Intervalo').hidden=!parado;
  for(const id of ['Ficha','Botoes','Base'])$('t40'+id).inert=parado;
  $('t40Saltar').hidden=d.fim;$('t40Local').hidden=$('t40Questao').hidden=!d.fim;
  $('t40Questao').textContent=q.aberto?'Abrir laudo':'Só a questão';
  $('t40Mini').innerHTML='<b>'+icon(certo?'check':'bolt')+(mini?'Abrir treino':'Treino a bordo')+'</b><span>'+(mini?'＋':'Recolher　−')+'</span>';
  $('t40Mini').setAttribute('aria-expanded',String(!mini));$('t40Card').hidden=mini;
  $('t40Enunciado').innerHTML='<h2>'+c.titulo+'</h2><p>'+c.pergunta+'</p>';
  const r=$('t40Resultado'),o=$('t40Op');
  o.replaceChildren();r.replaceChildren();r.hidden=resposta===null;
  function botao(nome,id,fn){
   const b=document.createElement('button');b.innerHTML=nome;b.id='t40'+id;b.onclick=fn;o.appendChild(b)
  }
  if(resposta!==null){
   r.innerHTML='<b>'+(certo?'Cálculo certo':'Você marcou '+c.op[resposta])+'</b><strong>'+c.conta+'</strong>'+c.regra;
   r.classList.toggle('erro',!certo);
   if(!certo)botao('Tentar de novo','Refazer',()=>{f.resposta=null;atualizar();$('t40Op0').focus()})
  }else c.op.forEach((a,i)=>botao('<kbd>'+(i+1)+'</kbd>'+a,'Op'+i,()=>responder(i)));
  const n=postos();
  $('t40Selo').textContent=(f.selo?(f.novo?'Carimbo recebido':'Carimbo já obtido')+' · '+feitos.size+'/197':d.fim?'Responda para carimbar':certo?'Aguarde a chegada para carimbar':'Treino autoral sem nota')+' · '+
   (f.pintura?'Pintura Bandeirada liberada!':n>=3?n+'/10 postos':'Bandeirada '+n+'/3 postos')+(memoria?'':' · Só nesta sessão');
  botoes();painel()
 }
 function painel(){
  const d=f.d,c=d.v.cruzes[d.ix],m=Math.max(0,Math.ceil(d.v.dist-d.s));
  const msg=d.fim?'Chegamos':d.fase==='semáforo'?'Sinal fechado':d.fase==='tráfego'?'Em fila':
   c?.g&&c.pare-d.s<32?(c.g>0?'↱ Direita':'↰ Esquerda'):Math.round(d.vel*3.6)+' km/h';
  if(d.fim&&!f.anunciado){$('t40Chegada').textContent='Chegamos a '+f.q.posto.nome+'. Você pode terminar o treino ou abrir a vistoria.';f.anunciado=true}
  if(f.msg!==msg){$('t40Aviso').textContent=msg;f.msg=msg}
  if(f.m!==m){$('t40Metros').textContent=m+' m';f.m=m}
  $('t40Barra').style.transform='scaleX('+(d.fim?1:d.s/d.v.dist)+')'
 }
 function posicionar(){
  const d=f.d;
  Object.assign(player,{x:d.x,z:d.z,yaw:Math.atan2(-d.dx,-d.dz),v:d.vel});
  car.raiz.position.set(d.x,.012,d.z);car.raiz.rotation.y=player.yaw
 }
 function passo(dt){
  if(!f||f.parado)return;
  const d=f.d,antes=d.fim;
  elapsed+=dt;
  const n=Math.ceil(dt*60);
  for(let i=0;i<n;i++){
   malha40.avancar(d,dt/n,malhaUrbana.consultaTaxi);
   posicionar();moverTransito(dt/n);
   f.ang+=Math.atan2(Math.sin(player.yaw-f.ang),Math.cos(player.yaw-f.ang))*(1-Math.exp(-8*dt/n))
  }
  if(d.fim){
   if(!antes){
    const focado=document.activeElement;
    f.vista=0;selo();atualizar();if(!f.certo)bip();
    if(focado?.id==='t40Saltar')$('t40').focus({preventScroll:true});
    else if(focado?.id?.startsWith('t40Op')||focado?.id==='t40Refazer')$(focado.id)?.focus({preventScroll:true})
   }
   f.estadia+=dt
  }
 }
 function lente(){
  const d=f.d,w=innerWidth,h=innerHeight;
  const retrato=h>=w&&w<=860;
  const card=$('t40Ficha').getBoundingClientRect();
  const x0=retrato||f.mini?0:card.right;
  const y0=retrato?109:50,baixo=retrato?card.top:h-48;
  const cx=(w+x0)*.5,cy=(baixo+y0)*.5;
  // Reserva a largura da ficha e o espaço entre controles em telas verticais.
  const lenteAberta=(graus,x,y)=>360/PI*Math.atan(Math.max(Math.tan(graus*PI/360),x*h/(w-x0),y*h/Math.max(baixo-y0,106)));
  const a=f.ang,u=-Math.sin(a),v=-Math.cos(a);
  function ver(frente,lado,y,olhar,r,alvo,angulo){
   camera.position.set(d.x+frente*u-lado*v,y,d.z+frente*v+lado*u);
   camera.fov=angulo;
   camera.setViewOffset(w,h,.5*w-cx,.5*h-cy,w,h);
   camera.lookAt(d.x+olhar*u-r*v,alvo,d.z+olhar*v+r*u);camera.updateMatrixWorld()
  }
  if(d.fim){
   if(f.vista===1)ver(1.12,1.24,1.61,2.11,4.05,1.44,lenteAberta(42,.335,.28));
   else if(f.vista===2)ver(-5.4,-3,2.64,.85,1.06,1.1,lenteAberta(49,.53,.23));
   else ver(5.1,-3.55,1.62,1,1.14,1.1,lenteAberta(51,.595,.235))
  }else if(f.vista===1)ver(-9,-1.15,11.5,4,0,0,59);
  else if(f.vista===2)ver(4.86,-3.85,1.49,0,0,1.06,lenteAberta(43,.447,.24));
  else ver(-7.34,-.53,2.59,2.1,0,1.26,lenteAberta(49+Math.min(d.vel*.33,6),.295,.31))
 }
 function quadro(dt){
  if(!f)return;
  if(f.parado)dt=0;
  passo(dt);
  const d=f.d;
  car.atualizar(dt,{v:d.vel,freando:d.freio,curva:d.curva,pisca:d.pisca,noite,tempo:elapsed});
  host.raiz.visible=d.v.dist-d.s<90;
  if(host.raiz.visible)host.atualizar(elapsed,d.fim,noite);
  painel();lente();
  calcada(dt,elapsed);
  for(const ped of pedestres){
   const o=ped.person.root;
   if(host.raiz.visible&&o.position.distanceToSquared(host.raiz.position)<3.8)o.visible=false
  }
  braking=d.freio;accelerating=!d.freio&&d.vel>0;
  if(!f.parado){tocar();if(volume)motor.conducao()}
  atualizarMundo(elapsed);tempoOrla.atualizar(dt,elapsed);opticaOrla.render()
 }
 return {entrar,tecla,suspender,passo,quadro,disponivel,get ativa(){return !!f},get estado(){return f},get premio(){return postos()>=3}}
})();
