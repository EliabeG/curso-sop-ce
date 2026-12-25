'use strict';
const arrancada=(()=>{
 const M=modelo142,{fmt,visor,etapas}=M;
 const chave='orla-arrancada-1',placar=[null,null,null],ultimas=[null,null,null];
 let pintura=false,salvou=true,s=null,i=0,fase='',antes=null,comparar=null;
 let focoShift='',espera=0,sobra=0,relogio=0,recorde=false,estreia=false,anterior=null;
 const contagem=()=>placar.filter(Boolean).length;
 const vitoria=()=>M.julgar(s,i).ok;
 const barra=(id,txt)=>{if($(id).textContent!==txt)$(id).textContent=txt};
 const referencia=[128,90,154].map(k=>{
  const a=M.iniciar();while(!a.final)M.passo(a,a.n<k?1:2);return a
 });
 try{
  const log=JSON.parse(localStorage.getItem(chave));
  for(let j=0;j<3;j++){
   const b=M.repetir(log?.marcas?.[j]);
   if((!j||placar[j-1])&&b&&M.julgar(b,j).ok)placar[j]=b;
   ultimas[j]=M.repetir(log?.ultimas?.[j])
  }
  pintura=!!contagem()&&!!log?.pulso
 }catch{}
 function atualizarCapa(){
  barra('badges142',contagem()?contagem()+' / 3':'NOVA')
 }
 function salvarFicha(){
  try{
   const fita=a=>a?.sequencia||null;
   localStorage.setItem(chave,JSON.stringify({marcas:placar.map(fita),ultimas:ultimas.map(fita),pulso:pintura}));salvou=true
  }catch{salvou=false}
  atualizarCapa()
 }
 function garagem(){
  const b=$('pulso142');b.hidden=!contagem();
  b.setAttribute('aria-pressed',String(pintura));b.textContent='Faixas Pulso · '+(pintura?'sim':'não');
  b.onclick=()=>{if(!contagem())return;pintura=!pintura;salvarFicha();garagem();if(!salvou)$('requires').textContent='Pintura aplicada só nesta sessão.'}
 }
 function entrar(){
  if(s||intro||showroom||paused||race||festival.ativo||resgate.ativo||rastro.ativo||vooLivre.ativo||postalOrla.ativo)return;
  fecharCena();
  antes={carro:{...player},caminhando:walking,modo:mode,assistido:assisted,perto:near,
   angulo:cameraYaw,giro:orbit,altura:lift,lente:camera.fov,
   transito:traffic.map(o=>o.car.visible),setas:arrows.map(o=>o.visible),zona:zona.visible};
  walking=false;mode=0;near=false;document.body.classList.add('sprint142');$('nitroFX').style.opacity='0';
  for(const o of traffic)o.car.visible=false;
  zona.visible=false;arrows.forEach(o=>o.visible=false);
  $('hud').inert=true;$('hud').hidden=true;$('reta142').hidden=false;
  $('glass').hidden=true;cabineOrla.atualizar(false,0);
  pistaSprint.mostrar(true);preparar(Math.max(0,placar.indexOf(null)))
 }
 function preparar(etapa){
  if(panel.open)panel.close();paused=false;
  focoShift='';i=etapa;s=M.iniciar();fase='pronto';espera=sobra=relogio=0;
  comparar=placar[i]||referencia[i];anterior=ultimas[i];
  boost=cooling=braking=accelerating=false;flux=s.fluxo;
  limpar();Object.assign(player,{x:2.55,z:s.z,t:s.t,yaw:0});recentrar();
  const e=etapas[i];
  const r=$('reta142');r.dataset.fase=fase;
  $('largue142').hidden=false;$('festa142').hidden=$('recado142').hidden=true;
  barra('nome142','0'+(i+1)+' / 03   ·   '+['Oficina','Pico sob controle','Pulso final'][i]);
  barra('criterio142',e.criterio.toUpperCase());
  barra('metaTempo142','até '+fmt(e.tempo)+' s');barra('meta142','até '+e.limite+' '+e.un);
  barra('fantasma142',(placar[i]?'Seu recorde':'Lia')+'   ·   '+fmt(comparar.tempo)+' s');
  $('selos142').innerHTML=etapas.map((e,j)=>'<button id="etapa142'+j+'" aria-label="'+e.nome+'" aria-pressed="'+(i===j)+'" '+(j&&!placar[j-1]?'disabled':'')+'>'+(placar[j]?icon('check'):j&&!placar[j-1]?icon('lock'):'0'+(j+1))+'</button>').join('');
  etapas.forEach((e,j)=>$('etapa142'+j).onclick=()=>preparar(j));
  barra('convite142',['Chegue à oficina com até 82 °C','Nunca ultrapasse 90 °C','Acumule até 110 kJ no fluido'][i]);
  barra('dica142',['Segure Turbo para largar. Troque por Ventilar antes de chegar.','O pico fica registrado. Troque para a ventilação antes de atingir o limite.','ΔU = 20 × (T final − 75) kJ. Equivale a chegar com até 80,50 °C.'][i]);
  $('comando142').inert=false;
  barra('acel142','Acelerar');
  $('recado142').textContent='';$('pausa142').focus({preventScroll:true});
  last=performance.now();lastHud=-1;mostrar()
 }
 function sair(oficina=false){
  const a=antes;fase='';s=null;antes=null;
  if(panel.open)panel.close();paused=false;limpar();
  document.body.classList.remove('sprint142');pistaSprint.mostrar(false);$('reta142').hidden=true;$('hud').hidden=false;$('hud').inert=false;
  Object.assign(player,a.carro);walking=a.caminhando;mode=a.modo;assisted=a.assistido;near=a.perto;
  cameraYaw=a.angulo;orbit=a.giro;lift=a.altura;camera.fov=a.lente;camera.updateProjectionMatrix();
  // A rua retoma no mesmo lugar com o carro em repouso, sem reativar o turbo anterior.
  player.v=player.steer=player.slip=0;boost=cooling=braking=accelerating=false;
  flux=balancoOrla(player.t,0,false,done.includes(0),false,false);
  cargaLateral=balancoLongitudinal=0;
  traffic.forEach((o,k)=>o.car.visible=a.transito[k]);arrows.forEach((o,k)=>o.visible=a.setas[k]);zona.visible=a.zona;
  if(oficina){
   postalOrla.cancelarRota();novaRota(0);walking=false;mode=0;
   Object.assign(player,{x:2.55,z:33,yaw:0});recentrar();assisted=true;boost=cooling=braking=accelerating=false;
  }
  icons();last=performance.now();lastHud=-1;hud();
  if(oficina){atualizarCarro(0);planoGeral(0);atualizarMundo(elapsed);opticaOrla.render();desafio()}
 }
 function iniciarMotor(){
  if(fase!=='pronto'||paused)return;
  fase='correndo';$('reta142').dataset.fase=fase;$('largue142').hidden=true;
  barra('acel142','Automático');efeito('largada')
 }
 function concluir(){
  fase='fim';$('reta142').dataset.fase=fase;
  limpar();boost=accelerating=cooling=false;
  const j=M.julgar(s,i),ant=placar[i];
  recorde=j.ok&&(!ant||s.n<ant.n||s.n===ant.n&&s[etapas[i].medida]<ant[etapas[i].medida]);
  estreia=j.ok&&!ant;
  if(recorde)placar[i]=s;
  if(estreia&&i===0)pintura=true;
  ultimas[i]=s;salvarFicha();if(j.ok)bip(true);else efeito('erro');
  $('comando142').inert=true;$('recado142').hidden=true;
  const f=$('festa142'),e=etapas[i];f.hidden=false;
  f.innerHTML='<small>'+visor(s.tempo,e.tempo)+' s &nbsp; / &nbsp; '+e.criterio+' '+visor(s[e.medida],e.limite)+' '+e.un+'</small><b>'+(j.ok?(recorde?'Novo recorde':'Meta atingida'):j.termico?'Tempo excedido':i===1?'Pico alto':i===2?'Energia acima da meta':'Motor quente')+'</b>'
 }
 function passo(dt){
  if(paused||!s)return;
  relogio+=dt;
  if(fase==='pronto')return;
  if(fase==='fim'){
   espera+=dt;if(espera>=1.22)resultado();return
  }
  sobra+=dt;
  while(sobra+1e-10>=M.dt&&fase==='correndo'){
   sobra-=M.dt;
   const vent=keys.has('KeyQ'),forte=keys.has('ShiftLeft')||keys.has('ShiftRight');
   M.passo(s,vent?2:forte?1:0);
   if(s.vent&&!cooling)efeito('frio');
   boost=s.turbo;cooling=s.vent;braking=s.freio;accelerating=!braking;
   Object.assign(player,{v:s.v,z:s.z,t:s.t});flux=s.fluxo;
   for(const w of rodas)w.rotation.x-=s.v*M.dt/.364;
   if(s.final)concluir()
  }
 }
 function mostrar(){
  const e=etapas[i],j=M.julgar(s,i),u=s[e.medida],p=s.fluxo.entrada-s.fluxo.saida;
  barra('metros142',s.final?'Na oficina':Math.round(s.z-30)+' m');
  barra('tempo142',visor(s.tempo,e.tempo)+' s');
  barra('valor142',visor(u,e.limite,1)+' '+e.un);
  $('tempo142').classList.toggle('alto142',!j.tempo);$('valor142').classList.toggle('alto142',!j.termico);
  barra('km142',Math.round(s.v*3.6)+' km/h');
  barra('fluido142',fmt(s.t,1)+' °C');
  barra('kw142',fase==='pronto'?'Motor pronto':(p>0?'+':'')+fmt(p,1)+' kW');
  $('kw142').classList.toggle('alto142',p>0&&fase!=='pronto');
  const rival=comparar.trajeto[Math.min(s.n,comparar.n)];
  $('via142').firstElementChild.style.left=clamp(100*(172-s.z)/138.9,0,100)+'%';
  $('via142').lastElementChild.style.left=clamp(100*(172-rival)/138.9,0,100)+'%';
  for(const [id,b] of [['vent142',cooling],['turbo142',boost],['motor142',fase==='correndo'&&!cooling&&!boost]])$(id).classList.toggle('ativo142',b);
  if(fase==='correndo'){
   const aviso=$('recado142');aviso.hidden=false;
   const diz=M.orientacao(s,i);
   if(diz!==aviso.textContent){
    if(diz==='Prepare a troca')efeito('portal');
    if(diz==='Ventile agora')bip();
    aviso.classList.toggle('agora142',diz==='Ventile agora');
    barra('recado142',diz)
   }
  }
 }
 function quadro(dt){
  atualizarCarro(dt);cabineOrla.atualizar(false,0);
  const comp=camera.aspect<1,anim=movimentoSuave.matches?0:1;
  const pos=comparar.trajeto[Math.min(s.n,comparar.n)];
  const q=fase==='fim'?Math.min(1,espera/1.22)*anim:0;
  const fov=(comp?72:57)+(boost?5:0)*anim;
  camera.fov=mix(camera.fov,fov,1-Math.exp(-8*dt));
  if(fase==='pronto')camera.fov=fov;
  camera.updateProjectionMatrix();
  const r=comp?Math.max(9.2,2.8+3.9/(camera.aspect*Math.tan(fov*Math.PI/360))):8.65;
  const centro=comp?.1:1;
  const largando=fase==='pronto'?.19*Math.sin(relogio*.7)*anim:0;
  camera.position.set(centro+largando+q*5,comp?3.45:2.54+q*.36,player.z+r-q*2.4);
  camera.rotation.order='YXZ';camera.rotation.set(comp?-.16:-.125,q*.59,0,'YXZ');camera.updateMatrixWorld();
  pistaSprint.atualizar(relogio,clamp((172-s.z)/138.9,0,1),pos,fase,vitoria());
  atualizarMundo(elapsed);tempoOrla.atualizar(dt,elapsed);opticaOrla.render();
  mostrar()
 }
 function modeloDoFluido(){
  return '<details class="hint"><summary>O que o jogo calcula?</summary><p>Você controla o turbo e a ventilação. A direção, a aceleração básica e a parada são automáticas. Há 142 m até o centro da oficina. O relógio para quando a assistência estaciona o carro a cerca de 3 m dele. Vale o tempo do jogo, a 60 passos por segundo. A meta inclui a igualdade. A comparação usa valores antes de arredondar.</p>'+
  '<p>Fluido uniforme em sistema fechado, sem trabalho, com capacidade térmica constante de 20 kJ/K. Começa a 75 °C. Ar a 30 °C e radiador original em todos os treinos. Valores fictícios. A oficina tem exercícios com dados próprios.</p>'+
  '<p>O motor entrega 89 kW, ou 214 kW em turbo. A frenagem reduz a entrada para 7 kW. O radiador retira (0,36 + 0,019 v) × (T − 30) kW, para v em m/s e T em °C. O ventilador usa energia externa, soma 1,60 kW/K à condutância e corta o turbo. O calor dos freios fica fora deste sistema.</p>'+
  '<p>Saldo = entrada − saída. A cada passo, a temperatura muda pelo saldo em kW dividido por 20 kJ/K e multiplicado por 1/60 s. A variação total é ΔU = 20 × (T final − 75) em kJ. Saldo negativo esfria o fluido. O pico registra a maior temperatura, mesmo que o motor esfrie antes do final. As dicas projetam o que acontece se você ventilar deste instante até a parada. A simulação no gráfico preserva seus comandos até o instante escolhido e aplica ventilação contínua depois dele.</p></details>'
 }
 function pausa(){
  if(!s||paused)return;
  if(fase==='fim'){resultado();return}
  const e=etapas[i];
  abrir('Arrancada 142 · Etapa 0'+(i+1),'Pista pausada',
   '<p>Em até '+fmt(e.tempo)+' s, respeite a meta de '+e.criterio.toLowerCase()+' de até '+e.limite+' '+e.un+'. '+$('dica142').textContent+'</p>'+
   '<p>Segure Shift para usar turbo ou Q para ventilar. Solte os dois para acelerar normalmente. A ventilação tem prioridade. A faixa ao lado mostra '+(placar[i]?'seu recorde.':'a demonstração da Lia.')+' Compare as estratégias sem precisar ultrapassar o fantasma. Ao sair da pista, você volta ao mesmo lugar da cidade, em repouso.</p>'+
   modeloDoFluido()+'<div class="row"><button class="secondary" id="leave142">Sair da pista</button><button class="secondary" id="reset142">Recomeçar</button><button class="primary" id="resume142">Continuar</button></div>','pausa142');
  $('resume142').onclick=$('close').onclick=fechar;$('reset142').onclick=()=>preparar(i);$('leave142').onclick=()=>sair()
 }
 function tecla(e){
  const k=e.code;
  if(k==='Tab'){
   if(e.shiftKey&&focoShift&&fase==='correndo'&&s.n<32){
    const foco=focoShift;preparar(i);$(foco)?.focus({preventScroll:true});
   }
   if(e.shiftKey&&e.target.id==='pausa142'){
    e.preventDefault();$('turbo142').focus({preventScroll:true})
   }else if(!e.shiftKey&&e.target.id==='turbo142'){
    e.preventDefault();$('pausa142').focus({preventScroll:true})
   }
   keys.delete('ShiftLeft');keys.delete('ShiftRight');focoShift='';return
  }
  if((k==='Space'||k==='Enter')&&e.target instanceof HTMLButtonElement&&e.target.matches(':focus-visible'))return;
  e.preventDefault();
  if(e.repeat)return;
  if(['Escape','KeyH','KeyT'].includes(k)){pausa();return}
  if(k==='KeyR'){preparar(i);return}
  if(k==='KeyV'){som();return}
  if(k==='KeyL'){iluminar();return}
  if(fase==='fim')return;
  if(['KeyW','ArrowUp','ShiftLeft','ShiftRight','KeyQ','Space'].includes(k)){
   if(fase==='pronto'&&k.startsWith('Shift'))focoShift=e.target.id||'pausa142';
   keys.add(k);iniciarMotor()
  }
 }

 function desenhar(k){
  const canvas=$('graf142'),g=canvas.getContext('2d');
   const sim=M.alternativa(s,k),e=etapas[i],j=M.julgar(sim,i);
  const pequeno=canvas.clientWidth<400;
  const fim=Math.max(s.n,comparar.n,sim.n);
  const X=pequeno?80:48;
  const x=n=>X+(920-X)*n/fim,y=t=>157-(t-60)*2.94;
  const tempo=n=>fmt(n/60);
  const t=s.curva[k],ativa=s.sequencia[k-1];
  g.clearRect(0,0,940,206);g.font=pequeno?'700 28px Barlow':'700 18px Barlow';
  g.lineWidth=1;
  for(const a of pequeno?[70,90]:[70,80,90,100]){
   g.strokeStyle='#ffffff23';g.beginPath();g.moveTo(x(0),y(a));g.lineTo(x(fim),y(a));g.stroke();
   g.fillStyle='#9ab8c7';g.fillText(a+'°',3,y(a)+5)
  }
  const linha=(seq,cor,tracejado)=>{
   g.setLineDash(tracejado?[9,6]:[]);g.lineWidth=tracejado?3:4;g.lineJoin='round';
   g.strokeStyle=cor;g.beginPath();seq.forEach((v,j)=>g.lineTo(x(j),y(v)));g.stroke();g.setLineDash([])
  };
  linha(comparar.curva,'#bfcae0',true);linha(s.curva,'#65ffe7',false);
  if(k<s.n){
   g.lineWidth=4;g.strokeStyle='#66bfff';g.setLineDash([6,6]);g.beginPath();
   for(let j=k;j<=sim.n;j++)g.lineTo(x(j),y(sim.curva[j]));
   g.stroke();g.setLineDash([])
  }
  barra('instante142',fmt(s.trajeto[k]-30,1)+' m até a oficina');
  barra('prev142',visor(sim.tempo,e.tempo)+' s  ·  '+e.criterio+' '+visor(sim[e.medida],e.limite)+' '+e.un);
  barra('julg142',k===s.n?'Resultado real':j.ok?'Atingiria a meta':!j.tempo&&!j.termico?'Excederia os dois limites':!j.tempo?'Tempo excedido':'Limite térmico excedido');
  $('julg142').classList.toggle('fora',!j.ok);

  for(let j=0;j<s.n;j++){
   g.fillStyle=['#9eb1c2','#ff9152','#48bffc'][s.sequencia[j]];g.fillRect(x(j),162,x(j+1)-x(j)+.65,9)
  }
  g.fillStyle='#e9f5ff';g.fillText('0 s',X,196);g.textAlign='right';g.fillText(tempo(fim)+' s',920,196);g.textAlign='left';
  g.fillStyle='white';g.fillRect(x(k)-.8,8,1.6,167);g.beginPath();g.arc(x(k),y(t),6,0,2*Math.PI);g.fill();
  const modo=k?['Normal','Turbo','Ventilar'][ativa]:'Largada';
  barra('inst142',tempo(k)+' s   ·   '+fmt(t)+' °C   ·   '+modo);
  $('busca142').setAttribute('aria-valuetext',$('inst142').textContent)
 }
 function resultado(){
  if(!s||paused)return;
  const e=etapas[i],j=M.julgar(s,i),equipe=antes.caminhando?'Voltar a pé':'Voltar à rua';
  const titulo=j.ok?(estreia?(i===2?'Trinca completa':'Etapa vencida'):recorde?'Novo recorde':'Dentro da meta'):j.tempo?(i===1?'O pico passou do limite':i===2?'Energia acima da meta':'Chegou quente'):j.termico?'Faltou velocidade':'Tente outro ritmo';
  const ajuda=j.ok?(estreia&&!i?'Você ganhou as faixas Pulso. Já estão no carro e podem ser desligadas na garagem.':estreia?'Nova etapa concluída. Tente baixar o tempo sem passar do limite.':'O melhor tempo válido vira o seu fantasma. No empate, vence o menor valor térmico.') :
   !j.termico?(i===1?'Esfriar no fim não apaga o pico. Ventile antes dos 90 °C.':'Comece a ventilar mais cedo e mantenha até a parada.'):
   'Use o turbo por mais tempo antes de ventilar.';
  const ensaio=(n,v,u,lim,ok)=>'<div class="'+(ok?'ok':'falha')+'"><small>'+n+'</small><b>'+visor(v,lim)+' '+u+'</b><span>'+(ok?'✓ ':'× ')+'até '+fmt(lim)+' '+u+'</span></div>';
  const melhor=placar[i],proxima=j.ok&&i<2;
  const compara=anterior?'Anterior &nbsp; '+fmt(anterior.tempo)+' s · '+fmt(anterior[e.medida])+' '+e.un:'';
  const rec=melhor?'Recorde &nbsp; '+fmt(melhor.tempo)+' s · '+fmt(melhor[e.medida])+' '+e.un:'Sem recorde válido';
  const nota=(!salvou?' Sem espaço para salvar. O resultado só vale nesta sessão.':'');
  abrir('Arrancada 142   /   0'+(i+1)+'   /   '+contagem()+' de 3 selos',titulo,
   '<div class="acoes142"><button id="again142" class="'+(proxima?'secondary':'primary')+'">Repetir <kbd>R</kbd></button>'+
   (proxima?'<button class="primary" id="next142">Próxima etapa '+icon('right')+'</button>':'')+
   '<button class="secondary" id="aula142">Estudar na oficina</button><button class="secondary" id="volta142">'+equipe+'</button></div>'+
   '<div class="notas142">'+ensaio('Tempo',s.tempo,'s',e.tempo,j.tempo)+ensaio(e.criterio,s[e.medida],e.un,e.limite,j.termico)+
   '<div><small>'+(i===1?'Chegada':'Pico')+'</small><b>'+fmt(i===1?s.t:s.pico)+' °C</b><span>'+(i===2?'Final '+fmt(s.t)+' °C':'ΔU '+fmt(s.du,1)+' kJ')+'</span></div></div>'+
   '<p class="retorno142">'+ajuda+nota+'</p><div class="registros142"><span>'+rec+'</span><span>'+compara+'</span></div>'+
   '<section class="analise142"><div><b>Temperatura do fluido</b><b id="inst142"></b></div><canvas id="graf142" width="940" height="206" aria-label="Curva da temperatura ao longo da prova em graus Celsius"></canvas>'+
   '<div class="controle142"><input id="busca142" aria-label="Rever instante da prova" type="range" min="0" step="1" max="'+s.n+'" value="'+s.n+'"></div>'+
   '<div class="legenda142"><span>━ Você</span><span>┄ '+(comparar===referencia[i]?'Lia':'Recorde anterior')+'</span><span>■ Normal</span><span>■ Turbo</span><span>■ Ventilar</span></div>'+
   '<div class="simula142"><section><strong>E se eu ventilasse daqui até parar?</strong><small id="instante142"></small></section><section><strong id="prev142"></strong><small id="julg142"></small></section></div>'+
   '<small class="arraste142">Arraste a barra para testar outra troca. A curva azul tracejada é uma simulação. Seu recorde fica intacto.</small></section>'+
   '<details class="hint"><summary>Balanço do fluido · ΔU = '+fmt(s.du)+' kJ</summary>'+
   '<p>Recebeu '+fmt(s.entra)+' kJ do motor e cedeu '+fmt(s.sai)+' kJ pelo radiador. O saldo '+(s.du<0?'negativo reduziu':s.du>0?'positivo aumentou':'nulo manteve')+' a energia interna do fluido em relação à largada.</p>'+
   '<p>ΔU = C × (T final − T inicial) ≈ 20 × ('+fmt(s.t,5)+' − 75) kJ ≈ '+fmt(s.du)+' kJ. O cálculo usa a temperatura interna antes do arredondamento. A faixa colorida mostra seu comando, inclusive durante a frenagem, quando a entrada cai para 7 kW.</p></details>'+
   modeloDoFluido(),'fim142');
  $('again142').onclick=()=>preparar(i);
  if(proxima)$('next142').onclick=()=>preparar(i+1);
  $('volta142').onclick=$('close').onclick=()=>sair();
  $('aula142').onclick=()=>sair(true);
  $('busca142').oninput=e=>desenhar(+e.target.value);
  const entrada=s.sequencia.indexOf('2');
  const exibir=entrada<0?Math.round(s.n*.39):Math.max(0,entrada-35);
  $('busca142').value=exibir;desenhar(exibir);
  $(proxima?'next142':'again142').focus({preventScroll:true})
 }
 $('go142').onclick=()=>{iniciar();if(muted)som();entrar()};
 $('pausa142').onclick=pausa;
 addEventListener('keydown',e=>{
  if(!s||!paused||e.code!=='KeyR'||e.repeat||e.altKey||e.metaKey||e.ctrlKey)return;
  e.preventDefault();e.stopImmediatePropagation();preparar(i)
 });
 for(const [id,k] of [['turbo142','ShiftLeft'],['vent142','KeyQ'],['motor142','KeyW']]){
  const b=$(id);
  b.onpointerdown=e=>{
   if(!s||paused||fase==='fim')return;
   e.preventDefault();b.setPointerCapture(e.pointerId);keys.add(k);iniciarMotor()
  };
  b.onlostpointercapture=b.onpointercancel=b.onpointerup=()=>keys.delete(k);
  b.onkeydown=e=>{
   if(e.code==='Enter'||e.code==='Space'){e.preventDefault();keys.add(k);iniciarMotor()}
  };
  b.onblur=()=>keys.delete(k);
  b.onkeyup=e=>{if(e.code==='Enter'||e.code==='Space')keys.delete(k)};
  b.onclick=e=>{if(!e.detail)iniciarMotor()}
 }
 atualizarCapa();
 return {get ativa(){return !!s},get pintura(){return pintura},get estado(){return s},get etapa(){return i},get fase(){return fase},entrar,tecla,pausa,passo,quadro,garagem}
})();
