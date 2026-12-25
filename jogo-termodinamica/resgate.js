'use strict';
const resgate=(()=>{
 const R=regeneracao,toque=()=>matchMedia('(pointer:coarse)').matches||innerWidth<=740;
 const f=(v,d=1)=>v.toFixed(d).replace('.',','),todos=R.torres.reduce((v,l)=>v+l.custo,0);
 const botao=(id,txt,tipo='secondary')=>'<button class="'+tipo+'" id="'+id+'">'+txt+'</button>';
 let atual=null,salvo=null,marco=null,transferindo=0,etapa=0,comecou=false,recarga=false,antes=false,passou=false,usouRetorno=false;
 let radioT=0,conviteT=0,chamou=false,avisoFreio=false;
 const destino=()=>R.torres[Math.min(atual?.etapa||0,R.torres.length-1)];
 const estacionado=()=>D(player,destino())<=8.4&&Math.abs(player.v)<1.5;
 function teoria(){
  return '<details class="hint"><summary>De onde vem o calor?</summary><p>Ao segurar B, só o freio elétrico desacelera o carro. Em pista plana, desprezamos o arrasto nessa etapa. A energia retirada é ½ m (vᵢ² − v𝒇²), com massa de 1 500 kg e velocidades em m/s. Divida os joules por 1 000 para obter kJ.</p>'+
  '<p>Até 70% ficam na bateria de 600 kJ. Toda a parcela restante, inclusive o excesso com a bateria cheia, aquece o conjunto conversor e resistor, de capacidade 5 kJ/K. A energia para acelerar vem da propulsão do carro. Colisões, atrito do freio comum e outras perdas não alimentam esta bateria.</p>'+
  '<p>Ambiente a 30 °C. O conjunto uniforme a T °C cede 0,20 × (T − 30) kW na chuva do resgate. Com a ventilação externa Q, o coeficiente sobe para 1,20 kW/K. O líquido do motor tem outro termômetro. O limite para conectar é 70 °C no conversor.</p>'+
  '<small>Dispositivo, valores de jogo e efeitos da chuva fictícios. Não reproduzem orientações de condução.</small></details>';
 }
 function apresentar(){
  if(rastro.ativo)return rastro.pausa();
  if(race)return pausaProva();
  if(festival.ativo)return festival.pausa();
  if(atual)return pausa();
  fecharConvite();
  abrir('Defesa da orla  /  Plantão noturno','Operação Blecaute',
    '<div class="redeGrid"><div class="plano"><div class="tag">SOS · LIA</div><p>“O temporal apagou três torres da orla. A equipe liberou a avenida. Leve a bateria móvel e acenda o caminho até o farol.”</p>'+
    '<div class="chaves"><b>'+(toque()?'↑':'W')+'</b><span>Acelere até o aviso de frear.</span><b>'+(toque()?icon('power'):'B')+'</b><span>Segure o botão amarelo para frear e gerar energia.</span><b>'+(toque()?icon('fan'):'Q')+'</b><span>Ventile se o conversor esquentar.</span><b>'+(toque()?icon('bolt'):'E')+'</b><span>Pare no círculo e ligue a torre.</span></div></div>'+
    '<div class="forecast"><div class="tag">Simule uma parada</div><h2><b id="brakeKmh"></b> km/h até parar</h2>'+
    '<input type="range" min="36" max="144" step="9" value="72" id="testBrake" aria-label="Velocidade antes de frear em quilômetros por hora">'+
    '<div id="splitEnergy"><i></i></div><div id="portion"></div><small>Freio elétrico, bateria vazia. A parte azul fica disponível para as torres. A laranja aquece o conversor.</small></div></div>'+
    '<div class="listaLuzes">'+R.torres.map((l,i)=>'<span><b>0'+(i+1)+'</b> '+l.nome+' · '+l.custo+' kJ</span>').join('')+'</div>'+
    teoria()+'<small>'+(pilot.rede?'Recorde sem retorno · '+(pilot.rede.tempo?relogio(pilot.rede.tempo):'tente uma viagem completa'):'Religue as três torres para desbloquear a iluminação sob o carro.')+'</small>'+
    '<div class="row">'+botao('cancelPower','Voltar à cidade')+botao('startPower','Atender chamado '+icon('right'),'primary')+'</div>','coldDialog redeInicio');
  function simular(){
   const v=Number($('testBrake').value),p=R.partilha(v/3.6,0,0);
   $('brakeKmh').textContent=v;
   $('splitEnergy').firstElementChild.style.width=100*p.eletrica/p.entrada+'%';
   $('portion').innerHTML='<b>'+f(p.eletrica,2)+' kJ<small>Bateria</small></b><b>'+f(p.calor,2)+' kJ<small>Calor</small></b>';
  }
  $('testBrake').oninput=simular;simular();$('cancelPower').onclick=fechar;
  $('startPower').onclick=()=>iniciarMissao(false);
 }
 function iniciarMissao(retomar){
  if(!salvo){salvo={x:player.x,z:player.z,t:player.t,yaw:player.yaw,walking,parked,mode,noite,assisted};if(walking)mode=0}
  if(!noite)mudarLuz();
  walking=false;parked=null;$('wire').hidden=true;
  boost=cooling=accelerating=braking=false;photoTime=0;transferindo=0;
  atual=retomar?{...marco.estado}:R.criar();usouRetorno=retomar;
  etapa=atual.etapa;comecou=false;recarga=antes=passou=avisoFreio=false;
  Object.assign(player,retomar?marco.p:{x:2.55,z:270,yaw:0,t:75});
  if(!retomar)guardarMarco();
  recentrar();icons();for(const v of traffic)v.car.visible=false;
  document.body.classList.remove('ponte');document.body.classList.add('resgate');
  $('interact').hidden=true;$('powerHUD').hidden=false;$('notice').hidden=true;
  $('powerBtn').hidden=false;$('markerIcon').innerHTML=icon('bolt');
  zona.scale.set(8.4/5.24,1,8.4/5.24);faroisDaOrla.chamar();faroisDaOrla.atualizar(etapa,elapsed);
  fechar();efeito('largada');comunicar();
 }
 function guardarMarco(){
  marco={estado:{...atual},p:{x:player.x,z:player.z,yaw:player.yaw,t:player.t}};
 }
 function comunicar(){
  const l=destino();radioT=3.65;$('voice').textContent=toque()?l.voz.replace('use Q','segure a hélice'):l.voz;
  $('powerTitle').textContent=l.nome;$('powerN').textContent='TORRE 0'+(atual.etapa+1)+' / 03';$('powerHUD').style.setProperty('--pig',l.cor);
  $('voice').parentElement.hidden=false;
 }
 function sair(){
  const era=salvo;
  if(!era)return;
  atual=salvo=marco=null;transferindo=0;recarga=false;
  document.body.classList.remove('resgate','ponte');faroisDaOrla.apagar();zona.scale.setScalar(1);
  for(const id of ['powerHUD','powerBtn','radioLine','wire','drivePrompt'])$(id).hidden=true;
  if(noite!==era.noite)mudarLuz();
  ({walking,parked,mode}=era);boost=cooling=accelerating=braking=false;
  Object.assign(player,{x:era.x,z:era.z,t:era.t,yaw:era.yaw});recentrar();icons();
  moverTransito(0);novaRota(active);assisted=era.assisted;fechar();
 }
 function pausa(){
  if(!atual||paused)return;
  if(transferindo){transicao(transferindo);if(paused)return}
  const s=atual;
  abrir('Operação Blecaute   /   '+relogio(s.tempo),'Pista em pausa',
   '<h2>'+destino().nome+' · '+destino().custo+' kJ</h2>'+
   '<p>'+(toque()?'Acelere com ↑. Quando aparecer o aviso, segure o botão amarelo até parar. Ventile com a hélice e toque em Ligar torre. O freio comum ↓ não gera energia.':'Use W até o aviso, solte W e segure B até parar. Ventile com Q e transfira com E. O freio comum S não gera energia.')+' A frenagem elétrica ajusta a força na aproximação. Se precisar de mais energia, recue para ganhar distância, acelere de novo e use o freio elétrico.</p>'+
   '<div class="data">Bateria · <b>'+(!R.temEnergia(s)&&f(s.estoque,2)===f(destino().custo,2)?'&lt; '+destino().custo:f(s.estoque,2))+' kJ</b> de 600 kJ<br>Conversor · <b>'+(!R.frio(s)&&f(s.t,2)===f(R.limite,2)?'&gt; 70':f(s.t,2))+' °C</b> de 70 °C para transferir</div>'+teoria()+
   '<small>Retomar o trecho mantém as torres anteriores. Essa tentativa vale a recompensa, sem registrar tempo recorde.</small>'+
   '<div class="row">'+botao('exitPower','Sair')+botao('resetPower','Reiniciar')+botao('resumeLeg','Retomar trecho')+botao('back','Continuar','primary')+'</div>');
  $('exitPower').onclick=sair;$('resetPower').onclick=()=>iniciarMissao(false);
  $('resumeLeg').onclick=()=>iniciarMissao(true);$('back').onclick=fechar;
 }
 // O freio adapta a desaceleração ao espaço disponível enquanto alinhado.
 function distancia(){
  const l=destino();
  const frente=(player.x-l.x)*Math.sin(player.yaw)+(player.z-l.z)*Math.cos(player.yaw);
  const lado=Math.abs((player.x-l.x)*Math.cos(player.yaw)-(player.z-l.z)*Math.sin(player.yaw));
  return {frente,lado};
 }
 function frear(v,dt){
  const {frente,lado}=distancia(),d=frente*Math.sign(v);
  const taxa=lado<7.8&&d>0?clamp(v*v/(2*d),5.8,23):14;
  return Math.sign(v)*Math.max(0,Math.abs(v)-dt*taxa);
 }
 function passo(dt,vi,vf,acionado,ventilar){
  if(!comecou&&(vi!==0||vf!==0))comecou=true;
  // Toda queda de velocidade com B conta, até a fração final antes de parar.
  recarga=acionado&&Math.abs(vf)<Math.abs(vi);
  if(recarga&&!antes)efeito('frio');antes=recarga;
  if(!comecou)return;
  R.passo(atual,dt,vi,vf,recarga,ventilar);
  radioT=Math.max(0,radioT-dt);
 }
 function conectar(){
  if(!atual||transferindo)return;
  if(!estacionado()){aviso('Pare dentro do círculo da torre.');return}
  if(!R.temEnergia(atual)){aviso(toque()?'Pouca carga. Recue e use Frear na volta.':'Pouca carga. Afaste-se e volte freando com B.');return}
  if(!R.frio(atual)){aviso(toque()?'Segure a hélice até chegar a 70 °C.':'Ventile com Q até chegar a 70 °C.');return}
  if(!R.conectar(atual))return;
  player.v=player.slip=0;boost=cooling=recarga=braking=accelerating=false;
  limpar();silenciar();bip(true);efeito('portal');
  transferindo=matchMedia('(prefers-reduced-motion:reduce)').matches?.44:1.88;
  document.body.classList.add('ponte');$('wire').hidden=false;
  $('wire').textContent=R.torres[etapa].nome+'  ·  Torre ligada';
  $('notice').hidden=true;zona.visible=false;arrows.forEach(a=>a.visible=false);
  faroisDaOrla.atualizar(atual.etapa,elapsed);
 }
 function transicao(dt){
  transferindo=Math.max(0,transferindo-dt);
  if(transferindo)return;
  $('wire').hidden=true;document.body.classList.remove('ponte');
  etapa=atual.etapa;antes=avisoFreio=passou=false;
  if(etapa>=3){resultado();return}
  guardarMarco();comunicar();
 }
 function visao(){
  if(!atual)return;
  faroisDaOrla.atualizar(atual.etapa,elapsed);
  if(!transferindo||matchMedia('(prefers-reduced-motion:reduce)').matches)return;
  const l=R.torres[etapa],t=1-transferindo/1.88;
  camera.position.set(-3.5+1.1*t,1.6+t*1.6,l.z+9.9-t*4.8);
  camera.lookAt(6,2.88,l.z);camera.updateMatrixWorld();
 }
 function resultado(){
  const s=atual,old=pilot.rede?.tempo||0,tempo=Math.round(s.tempo*100)/100;
  const recorde=!usouRetorno&&(!old||tempo<old),primeira=!pilot.rede;
  pilot.rede={tempo:recorde?tempo:old};if(primeira)pilot.neon=true;
  guardarPiloto();bip(true);
  const texto=recorde?'Novo recorde':usouRetorno?'Treino concluído':'Resgate concluído';
  abrir('Três torres ligadas  /  '+texto,'A orla voltou a brilhar',
   '<div class="podium"><div><small>Tempo</small><b>'+relogio(tempo)+'</b></div><div><small>Fornecida</small><b>'+s.usada+' kJ</b></div><div><small>Pico térmico</small><b>'+f(s.pico)+' °C</b></div></div>'+
   '<div class="energyChart"><b style="width:'+100*s.recuperada/s.entrada+'%"></b></div><div class="legendEnergy"><b>'+f(s.recuperada)+' kJ elétricos</b><b>'+f(s.calor)+' kJ em calor</b></div>'+
   '<p>Das frenagens elétricas vieram '+f(s.entrada)+' kJ. Depois de abastecer as torres, sobraram '+f(s.estoque)+' kJ na bateria. Você ventilou por '+f(s.ventilando)+' s.</p>'+
   '<details class="hint"><summary>Fechar o balanço de energia</summary><p>A bateria recebe até 70% da energia retirada com B. Se ficar cheia, o excedente também aquece o conjunto. A parcela elétrica corresponde à soma dos '+todos+' kJ entregues com o saldo da bateria.</p>'+
   '<p>O conjunto gerou '+f(s.calor,2)+' kJ de calor e dissipou '+f(s.dissipado,2)+' kJ ao ambiente. Dividir a diferença por 5 kJ/K dá ΔT ≈ '+f(s.t-R.Ta,2)+' K. Temperatura final de '+f(s.t,2)+' °C, partindo de 30 °C.</p><small>Valores aproximados. O cronômetro mede tempo de condução e espera, sem as cenas de ligação.</small></details>'+
   (primeira?'<p class="prize">'+icon('bolt')+' Neon sob o carro desbloqueado e ligado. Personalize na garagem.</p>':'')+
   '<div class="row">'+botao('exitPower','Cidade')+botao('goShop','Garagem')+botao('retryPower','Tentar de novo','primary')+'</div>');
  $('close').onclick=$('exitPower').onclick=sair;$('retryPower').onclick=()=>iniciarMissao(false);
  $('goShop').onclick=()=>{sair();garagem()};
 }

 function painel(){
  if(transferindo)return;
  const s=atual,l=destino(),d=D(player,l),chegou=estacionado(),tem=R.temEnergia(s),frio=R.frio(s);
  const {frente,lado}=distancia(),proximo=d<=8.4,pronto=tem&&frio;
  const freando=keys.has('KeyB'),vel=player.v,mobile=toque();
  const tecla=mobile?'Frear':'B',ventile=mobile?'Segure a hélice':'Ventile com Q';
  const janela=lado<7.8&&frente>0&&frente<vel*vel/18+vel*.65+4&&vel>3;
  const pode=tem||Math.abs(vel)+1e-9>=R.necessario(s);
  passou=frente< -8.4&&lado<9;
  near=proximo;zona.visible=true;zona.position.set(l.x,.05,l.z);
  const track=rota(player,l);mapaCanvas($('radar'),false,track);mostrador();indicacao(track);
  $('interact').hidden=!(chegou&&pronto);
  if($('interact').textContent!=='E Ligar torre')$('interact').innerHTML='<kbd>E</kbd> Ligar torre';
  $('controls').hidden=true;$('routeHint').hidden=true;
  $('powerClock').textContent=relogio(s.tempo);
  const borda=!tem&&f(s.estoque)===f(l.custo);
  $('batteryTxt').textContent=(borda?'< '+l.custo:f(s.estoque,1))+' / 600 kJ';
  $('batteryBar').style.width=Math.min(100,s.estoque/600*100)+'%';
  $('goalMark').style.left=l.custo/600*100+'%';
  $('goalText').textContent=(tem?'✓ ':'')+'Meta da torre · '+l.custo+' kJ';
  if(recarga&&s.estoque>=R.maximo)$('goalText').textContent='Cheia · Excesso vira calor';
  $('brakeTxt').textContent=(!frio&&f(s.t)===f(R.limite)?'> 70':f(s.t))+' / 70 °C';
  $('brakeTxt').className=frio?'':'danger';
  $('regen').classList.toggle('active',freando);
  $('powerBtn').hidden=false;
  let msg='',tipo='';
  if(chegou){
   if(!tem)msg='Pouca carga · Recue para ganhar distância';
   else if(!frio){msg=ventile+' até 70 °C';tipo='hot'}
  }else if(passou)msg='Dê ré até a torre';
  else if((vel<-.1||keys.has('KeyS')||keys.has('ArrowDown'))&&!tem){
   msg=frente<Math.min(120,(l.custo-s.estoque)*.28+22)?'Continue de ré para ganhar distância':'Acelere e freie na volta';
  }
  else if(proximo||freando&&Math.abs(vel)>1){msg='Segure '+tecla+' até parar';tipo='brake'}
  else if(janela){msg=mobile?'Segure Frear agora':'Freie agora · B';tipo='brake'}
  else if(freando&&Math.abs(vel)<1)msg='Solte '+tecla+' e acelere';
  else if(!comecou)msg=mobile?'Acelere com ↑':'Acelere com W ou ↑';
  else if(!pode&&Math.abs(vel)<2&&d<45)msg=mobile?'Recue ou retome pelo menu':'Ganhe distância ou use R';
  else if(!frio){msg=ventile;tipo='hot';}
  else if(!pode)msg='Ganhe velocidade';
  else msg='Aguarde o aviso de frear';
  if(janela&&!avisoFreio){avisoFreio=true;efeito('portal')}
  if(!janela&&d>120)avisoFreio=false;
  const prompt=$('drivePrompt');prompt.hidden=!msg;prompt.textContent=msg;prompt.className=tipo;
  $('radioLine').hidden=radioT<=0||proximo||janela||recarga;
  painelTemperatura();
 }
 function fecharConvite(){conviteT=0;$('invitation').hidden=true}
 function convidar(dt){
  if(rastro.ativo||race||festival.ativo||atual||intro||showroom||walking||near||photoTime>0){fecharConvite();return}
  if(conviteT){conviteT=Math.max(0,conviteT-dt);if(!conviteT)fecharConvite();return}
  if(chamou||pilot.rede||!tempoOrla.chove())return;
  chamou=true;conviteT=7.5;$('invitation').hidden=false;efeito('portal');
 }
 $('powerHUD').onclick=pausa;$('invitation').onclick=apresentar;
 $('powerCall').onclick=apresentar;
 $('goPower').onclick=()=>{iniciarCidade();apresentar()};
 function iniciarCidade(){if(intro){iniciar();if(muted)som()}}
 return {get ativo(){return !!atual},get estado(){return atual},get conectando(){return transferindo>0},
  get freando(){return recarga},apresentar,conectar,passo,frear,painel,visao,transicao,pausa,convidar,fecharConvite,destino};
})();
