'use strict';
const rastro=(()=>{
 const B=balancoPier,U=instalacoes,botao=(id,txt,p=false)=>'<button class="'+(p?'primary':'secondary')+'" id="'+id+'">'+txt+'</button>';
 const fmt=(v,d=2)=>String(Number(v.toFixed(d))).replace('.',','),rot=j=>'ABC'[j],movel=()=>matchMedia('(pointer: coarse)').matches||innerWidth<750;
 const novo=()=>({n:0,ordens:[[0,1,2],[0,1,2],[0,1,2]],premio:false,erros:0,melhor:null});
 function variar(){
  ficha.ordens=ficha.ordens.map((anterior,i)=>{
   const ruim=B.dados[i].linhas.findIndex((_,j)=>B.canal(i,j).ruim);
   const opcoes=[[0,1,2],[0,2,1],[1,0,2],[1,2,0],[2,0,1],[2,1,0]].filter(o=>o.indexOf(ruim)!==anterior.indexOf(ruim));
   return opcoes[Math.floor(Math.random()*opcoes.length)];
  });
 }
 let ficha=novo();
 try{
  const a=JSON.parse(localStorage.getItem('orla-pier-v1'));
  if(a&&Number.isInteger(a.n)&&a.n>=0&&a.n<=3&&Array.isArray(a.ordens)&&a.ordens.length===3&&a.ordens.every(v=>Array.isArray(v)&&v.length===3&&[0,1,2].every(j=>v.includes(j)))&&Number.isInteger(a.erros)&&a.erros>=0)ficha={...ficha,...a};
 }catch{}
 function salvarFicha(){try{localStorage.setItem('orla-pier-v1',JSON.stringify(ficha))}catch{aviso('Progresso apenas nesta sessão.')}}
 let fase='',anterior=null,indice=0,foco=0,selecionado=0,medidas=[],tempo=0,firme=0,geometria=null,distAntes=100;
 let canais=[],temperaturas=[],voo=null,confirmou=false;
 const caso=()=>B.dados[indice],local=()=>U.local(indice),perto=()=>D(player,local())<=1.85;
 const completo=()=>medidas.filter(Boolean).length===3;
 const mirando=()=>fase==='visor'||fase==='resposta';
 const erro=()=>canais.findIndex(c=>c.ruim);
 function altura(x,z){
  if(portoAereo.ehCais(x,z))return 1;
  if(x>=19&&x<=55&&z>=-113&&z<=-71||x>=53&&x<=84&&z>=-131&&z<=-53)return .8;
  return null;
 }
 function livre(x,z){
  if(z>=229&&x>=19.5)return portoAereo.permitido(x,z)&&Math.hypot(x-31,z+231)>8;
  if(x>44&&!((x>=53.35&&x<=83.55&&z>=-130.55&&z<=-53.45)||(x<=54.5&&z>=-112.55&&z<=-71.45)))return false;
  if(x>44&&altura(player.x,player.z)==null)return false;
  if(x>=19&&x<=53&&Math.abs(z+92)<9){
   const u=x-38,v=z+92,c=Math.cos(.32),s=Math.sin(.32);
   if(Math.abs(Math.abs(u*c+v*s)-8)<1.18&&Math.abs(Math.abs(v*c-u*s)-4.55)<1.28)return false;
  }
  if((x>=19.4)!==(player.x>=19.4)){
   const seccao=Math.round(z/50)*50;
   if(seccao!==-100&&Math.abs(z-seccao)<22.33)return false;
  }
  if(x>18&&(!parqueMares.livre(x,z)||!U.livre(x,z)))return false;
  return true;
 }
 function convite(){
  $('pierInvite').hidden=!!fase||!!race||resgate.ativo||festival.ativo||!walking||D(player,{x:48,z:-92})>29;
 }
 function estado(nova){
  fase=nova;
  document.body.classList.toggle('expedicao',!!fase);
  document.body.classList.toggle('medindo',mirando());
  document.body.classList.toggle('panorama',fase==='festa'||fase==='voo');
  $('field').hidden=!fase;$('spectro').hidden=!mirando();$('teleDrone').hidden=$('takeShot').hidden=fase!=='voo';
  $('irBack').hidden=fase!=='visor';$('irBack').querySelector('kbd').hidden=movel();$('guidance').hidden=fase!=='andar';
  $('notice').hidden=true;limpar();recentrar();
  if(!mirando()){if(geometria){camera.fov=camera.aspect<1?72:57;camera.updateProjectionMatrix();geometria=null}visorIR.soltar()}
  if(fase){
   for(const id of ['controls','marker','routeHint','interact','balance'])$(id).hidden=true;
   zona.visible=false;arrows.forEach(a=>a.visible=false);
   painel();
  }else U.trilho.visible=false;
 }
 function inicio(){
  if(fase)return pausa();
  if(race)return pausaProva();
  if(festival.ativo)return festival.pausa();
  if(resgate.ativo)return resgate.pausa();
  if(intro){iniciar();if(muted)som()}
  const acabou=ficha.n===3;
  abrir('Parque das Marés   /   Exploração a pé','Rastro de calor',
   '<div class="traceBrief"><div class="caseBadges">'+B.dados.map((v,i)=>'<div style="--ink:'+v.cor+'"><b>'+(ficha.n>i?'✓':'0'+(i+1))+'</b>'+v.nome+'</div>').join('')+'</div>'+
   '<p>“Perdemos o espetáculo das marés. Três circuitos falharam. Pegue a câmera térmica e descubra o que aconteceu.” <b> — Lia</b></p>'+
   '<div class="traceSteps"><p><b>01 &nbsp; Caminhe</b> até o círculo luminoso com '+(movel()?'↑':'W ou ↑')+'.</p><p><b>02 &nbsp; Examine</b> os três canais. Toque nas lentes ou use A e D para mudar a mira.</p><p><b>03 &nbsp; Repare</b> cada falha para revelar a criatura dourada e liberar o drone.</p></div></div>'+
   '<small>Instrumento ideal simulado. O progresso é salvo ao concluir cada reparo.'+(ficha.melhor!==null?' Melhor expedição · '+ficha.melhor+' erro(s).':'')+'</small>'+
   '<div class="row">'+botao('leaveTrace','Voltar à cidade')+(acabou?botao('reverMares','Rever espetáculo'):'')+(ficha.premio?botao('launchDrone','Pilotar drone'):'')+botao('startTrace',acabou?'Repetir com canais trocados':ficha.n?'Continuar investigação':'Ir ao píer '+icon('right'),true)+'</div>','traceDialog');
  $('leaveTrace').onclick=fechar;
  $('startTrace').onclick=()=>{
   if(acabou){ficha.n=ficha.erros=0;variar();salvarFicha()}
   entrar(false);
  };
  if(acabou)$('reverMares').onclick=()=>entrar('festa');
  if(ficha.premio)$('launchDrone').onclick=()=>entrar(true);
 }
 function entrar(drone){
  anterior={x:player.x,z:player.z,yaw:player.yaw,t:player.t,walking,parked,mode,assisted};
  parked=walking?parked:{x:player.x,z:player.z,yaw:player.yaw};
  walking=true;mode=0;boost=cooling=accelerating=braking=false;indice=Math.min(ficha.n,2);
  Object.assign(player,{x:indice?69.5:57,z:-92,yaw:-PI/2});icons();resgate.fecharConvite();
  if(drone==='festa'){tempo=0;estado('festa');fechar();efeito('largada');return}
  if(drone){voar();return}
  preparar();fechar();efeito('largada');
 }
 function sair(){
  if(!anterior)return;
  const a=anterior;anterior=voo=null;
  estado('');({walking,parked,mode}=a);
  Object.assign(player,{x:a.x,z:a.z,t:a.t,yaw:a.yaw});
  boost=cooling=accelerating=braking=false;recentrar();icons();moverTransito(0);
  novaRota(active);assisted=a.assisted;fechar();
 }
 function preparar(){
  indice=ficha.n;medidas=[false,false,false];foco=0;selecionado=0;confirmou=false;
  canais=ficha.ordens[indice].map(j=>B.canal(indice,j));
  temperaturas=canais.map(o=>o.t0);tempo=firme=0;
  $('irTargets').innerHTML=canais.map((c,j)=>'<button class="alvoIR" id="canal'+j+'" aria-label="Examinar canal '+rot(j)+'"><span>'+rot(j)+'</span><b>—</b><i></i></button>').join('');
  canais.forEach((_,j)=>$('canal'+j).onclick=()=>escolher(j));
  orientar();estado('andar');
 }
 function orientar(){
  const d=local();
  player.yaw=Math.atan2(player.x-d.x,player.z-d.z);
  distAntes=D(player,d);recentrar();
 }
 function caminhou(gas){
  const d=D(player,local());
  if(fase==='andar'&&d<1.24&&distAntes>=1.24&&gas>0){
   limpar();player.v=0;efeito('portal');
   player.yaw=-PI/2;
  }
  distAntes=d;
 }
 function fotografia(){
  if(fase!=='voo'||paused)return;
  visao(0);atualizarMundo(elapsed);renderer.render(scene,camera);
  const jpg=$('city').toDataURL('image/jpeg',.94);
  efeito('frio');
  abrir('Costa Clara   /   Foto do drone','Cartão-postal',
   '<img id="instantaneo" alt="Vista capturada pelo drone em Costa Clara">'+
   '<div class="row">'+botao('returnFly','Continuar voo')+botao('downloadPhoto','Salvar JPG',true)+'</div>','traceDialog postal');
  $('instantaneo').src=jpg;
  $('returnFly').onclick=fechar;
  $('downloadPhoto').onclick=()=>{
   const a=document.createElement('a');
   a.download='Costa-Clara-'+Date.now()+'.jpg';a.href=jpg;a.click();
  };
 }
 function alternarCamera(){
  if(fase==='voo')return fotografia();
  if(fase==='andar'){
   if(!perto()){orientar();aviso('Direção ajustada · Siga em frente');return}
   estado('visor');efeito('frio');
  }else if(fase==='visor'){player.yaw=-PI/2;estado('andar')}
 }
 function escolher(j){
  if(fase!=='visor'||j===foco)return;
  foco=j;firme=0;efeito('frio');
 }
 function tecla(e){
  const k=e.code;
  if(['Escape','KeyH','KeyM','KeyI','KeyN','KeyJ','KeyG','KeyX','KeyF','KeyT'].includes(k)){
   if(!e.repeat)pausa();return true;
  }
  if(k==='KeyR'){if(!e.repeat){if(fase==='andar')orientar();else if(fase==='voo')iniciarVoo()}return true}
  if(k==='KeyE'||k==='Enter'||k==='Space'){if(!e.repeat)acao();return true}
  if(fase==='visor'){
   const d=['KeyA','ArrowLeft'].includes(k)?-1:['KeyD','ArrowRight'].includes(k)?1:0;
   if(d&&!e.repeat)escolher((foco+d+3)%3);
   if(d)return true;
  }
  return false;
 }
 function arrastar(dx,dy){
  if(fase==='voo'){voo.a-=dx*.0055;voo.p=clamp(voo.p-dy*.004,-1.44,.23);return true}
  if(fase==='andar'){player.yaw-=dx*.006;return true}
  return true;
 }
 function acao(){
  if(paused)return;
  if(fase==='andar')alternarCamera();
  else if(fase==='visor'){
   if(completo())diagnostico();
   else if(medidas[foco])escolher(medidas.indexOf(false));
  }else if(fase==='resposta'&&tempo>=B.duracao)relatorio();
  else if(fase==='festa')premio();
  else if(fase==='voo')sair();
 }
 function pausa(){
  if(!fase||paused)return;
  if(fase==='festa')return premio();
  const drone=fase==='voo';
  abrir('Parque das Marés   /   Pausa',drone?'Drone costeiro':caso().nome,
   (drone?'<p>Use W e S para avançar e recuar. A e D giram o drone. Arraste para mirar. Shift sobe e Q desce. Use C para fotografar e R para voltar ao píer.</p>':
   '<p>'+caso().radio+'</p><p>Use W para avançar e A e D para virar. Arraste a cena para apontar a direção. R orienta o personagem. Na marca, use E para abrir a câmera. Observe os três canais e compare os dados.</p>'+
   '<div class="data">Reparos salvos · '+ficha.n+' de 3<br>Tentativas incorretas · '+ficha.erros+'</div>')+
   '<div class="row">'+botao('traceOut','Voltar à cidade')+(fase==='andar'||drone?botao('traceReturn',drone?'Retornar ao píer':'Voltar à trilha'):'')+botao('traceResume','Continuar',true)+'</div>');
  $('traceOut').onclick=sair;$('traceResume').onclick=fechar;
  if($('traceReturn'))$('traceReturn').onclick=()=>{
   if(drone)iniciarVoo();else{Object.assign(player,{x:indice?69.5:57,z:-92});orientar()}
   fechar();
  };
 }

 function conhecido(r){
  return indice===0?'G = '+r.G+' W/K':'P = '+r.p+' W';
 }
 function calculo(j){
  const r=canais[j],e=caso(),d=r.t0-B.ambiente;
  return e.letra+' = '+(indice===0?r.G+' × '+d:r.p+' ÷ '+(indice===1?d:'(20 × '+d+')'))+' = '+fmt(B.inferir(indice,r))+' '+e.unidade;
 }
 function detalhes(){
  return '<details class="hint"><summary>Como fazer o diagnóstico</summary>'+
  '<p>Antes do reparo cada módulo está em equilíbrio. Toda a potência elétrica efetiva P se converte em calor e sai por convecção. O ar está a 30 °C e cada módulo é uniforme, isolado dos demais e protegido da chuva. Desprezamos radiação e outras vias.</p>'+
  '<p>A condutância G indica a potência transferida por kelvin de diferença. Vale P = G × (T − 30), com G = h × A. Uma diferença de 1 °C equivale a 1 K. Use o valor medido de T para descobrir '+(indice===0?'P':indice===1?'G':'A')+' e compare com a referência do mesmo canal.</p>'+
  '<small>Os discos representam o ponto de medição de cada superfície. Leituras ideais e dados fictícios. A cor do cenário é ilustrativa. O resultado não depende da luz, do clima ou de emissividade real.</small></details>';
 }
 function diagnostico(){
  const e=caso();
  abrir('Inspeção 0'+(indice+1)+' / 03    ·    '+e.nome,e.titulo,
   '<p>'+e.fixo+'</p><div class="traceFormula"><b>'+e.expressao+'</b><span>Ar a 30 °C · Regime permanente</span></div>'+
   '<div class="fieldCards">'+canais.map((r,j)=>'<button class="sensor" id="pick'+j+'"><small>CANAL '+rot(j)+'</small><strong>'+fmt(r.t0)+' °C</strong><span>'+conhecido(r)+'</span><span>Placa · '+e.letra+' = '+fmt(r.ref)+' '+e.unidade+'</span></button>').join('')+'</div>'+
   '<div id="traceFeedback" role="status">Escolha o canal com defeito. Os três trabalham de forma independente.</div>'+detalhes()+
   '<div class="row">'+botao('returnIR','Rever leituras')+botao('fixNow',e.decisao,true)+'</div>','traceDialog');
  $('returnIR').onclick=fechar;$('fixNow').disabled=true;
  const marcar=j=>{
   selecionado=j;
   canais.forEach((_,q)=>$('pick'+q).classList.toggle('sel',j===q));
   $('fixNow').disabled=false;
   $('traceFeedback').textContent='Canal '+rot(j)+' selecionado. Confirme para intervir.';
  };
  canais.forEach((_,j)=>$('pick'+j).onclick=()=>marcar(j));
  $('fixNow').onclick=()=>{
   const j=selecionado,r=canais[j];
   if(!r.ruim){
    if(!$('pick'+j).disabled){ficha.erros++;salvarFicha()}
    $('pick'+j).disabled=true;$('pick'+j).classList.remove('sel');$('fixNow').disabled=true;
    $('traceFeedback').textContent='Canal '+rot(j)+' normal. '+calculo(j)+'. O valor coincide com a placa. Examine os demais.';
    efeito('erro');return;
   }
   foco=j;tempo=0;estado('resposta');fechar();efeito('portal');
  };
 }
 function relatorio(){
  const r=canais[erro()],u=B.resposta(r,B.duracao),e=caso(),fim=indice===2;
  abrir('Reparo concluído   /   '+e.nome,'Canal '+rot(erro())+' estabilizando',
   '<p>'+e.falha+' '+e.efeito+'</p>'+
   '<div class="traceFormula"><b>'+calculo(erro())+'</b><span>Após reparo · '+e.letra+' = '+fmt(r.ref)+' '+e.unidade+'</span></div>'+
   '<div class="coolPlot"><canvas id="plotPier" width="900" height="176" aria-label="Curva de resfriamento do canal durante seis segundos"></canvas>'+
   '<div><b>Início · '+r.t0+' °C</b><b>6 s · '+fmt(u.atual)+' °C</b></div></div>'+
   '<p>O reparo muda a troca de energia imediatamente. A temperatura, porém, cai aos poucos até se aproximar de <b>'+r.tf+' °C</b>.</p>'+
   '<details class="hint"><summary>Conferir o balanço e as três leituras</summary>'+
   '<p>'+canais.map((a,j)=>rot(j)+' · '+calculo(j)+' / placa '+fmt(a.ref)+' '+e.unidade).join('<br>')+'</p>'+
   '<p>Após a intervenção, P = '+r.potencia+' W, G = '+r.normal+' W/K e C = '+r.C+' J/K. O equilíbrio final é 30 + P/G. A constante de tempo C/G vale '+fmt(r.C/r.normal)+' s. Para t em segundos, T(t) = '+r.tf+' + '+(r.t0-r.tf)+' exp(−t/2) em °C.</p>'+
   '<p>Em 6 s entram '+fmt(u.entrada)+' J elétricos. A energia interna varia em C ΔT ≈ '+fmt(u.armazenada)+' J. A diferença, cerca de '+fmt(u.cedida)+' J, saiu para o ar. O sinal negativo de ΔU indica perda de energia armazenada.</p></details>'+
   '<div class="row">'+botao('fieldEnd','Voltar à cidade')+botao('nextScan',fim?'Revelar o espetáculo '+icon('right'):'Ir ao próximo ponto '+icon('right'),true)+'</div>','traceDialog');
  const c=$('plotPier').getContext('2d');
  c.fillStyle='#081325';c.fillRect(0,0,900,176);
  c.strokeStyle='#577693';c.setLineDash([7,7]);c.beginPath();c.moveTo(0,157);c.lineTo(900,157);c.stroke();
  c.strokeStyle='#68ffe4';c.setLineDash([]);c.lineWidth=5;c.beginPath();
  for(let k=0;k<=150;k++)c.lineTo(6+888*k/150,157-137*(B.temperatura(r,k/25)-r.tf)/(r.t0-r.tf));
  c.stroke();c.font='700 23px Barlow, sans-serif';c.fillStyle='#bfd8ed';c.fillText('Equilíbrio · '+r.tf+' °C',17,146);
  $('fieldEnd').onclick=sair;
  $('close').onclick=$('nextScan').onclick=()=>{
   if(fim){tempo=0;estado('festa');fechar();efeito('largada')}
   else{preparar();fechar();efeito('frio')}
  };
 }
 function premio(){
  abrir('Parque das Marés   /   Missão concluída','A arraia dourada',
   '<p>“As luzes, as bombas e as aletas voltaram ao normal. A equipe do parque deixou um drone para você explorar a costa.” — Lia</p>'+
   '<div class="data">Três reparos · '+(ficha.erros?ficha.erros+' tentativa(s) incorreta(s)':'Todos de primeira')+'<br>Melhor marca · '+ficha.melhor+' erro(s)</div>'+
   '<p>O drone permite sobrevoar a cidade. Use as setas e arraste a vista. Altere a altura com os botões de subir e descer. Use a câmera para salvar um cartão-postal.</p>'+
   '<div class="row">'+botao('cityPier','Cidade')+botao('againPier','Rever espetáculo')+botao('flyNow','Pilotar drone '+icon('right'),true)+'</div>');
  $('close').onclick=$('cityPier').onclick=sair;
  $('againPier').onclick=()=>{tempo=0;fechar()};
  $('flyNow').onclick=()=>voar();
 }
 function iniciarVoo(){
  voo={x:73,z:-45,y:29,a:1.08,p:-.27,v:0,vy:0};
 }
 function voar(){iniciarVoo();estado('voo');fechar();efeito('largada')}
 // O piloto automático sobe suavemente quando um prédio ocupa a trajetória.
 // Sem altura suficiente, limita o deslocamento da câmera na direção da parede.
 function alturaVoo(x,z){
  let piso=16;
  for(const o of tetosOrla){
   if(Math.abs(x-o.x)<o.w&&Math.abs(z-o.z)<o.d)piso=Math.max(piso,o.h);
  }
  return piso;
 }
 function pilotar(dt,gas,turn){
  const v=voo;
  v.a+=turn*dt*1.18;v.v=mix(v.v,gas*30,1-Math.exp(-dt*3.7));
  const subir=Number(keys.has('ShiftLeft')||keys.has('ShiftRight'))-Number(keys.has('KeyQ'));
  const dx=-Math.sin(v.a)*v.v,dz=-Math.cos(v.a)*v.v;
  let alvo=alturaVoo(v.x,v.z);
  for(let i=1;i<=12;i++)alvo=Math.max(alvo,alturaVoo(v.x+dx*i/8,v.z+dz*i/8));
  const aux=alvo>v.y+.1&&Math.abs(v.v)>1;
  v.vy=mix(v.vy,aux?clamp(2.5*(alvo+.5-v.y),2,19):subir*17,1-Math.exp(-dt*6));
  v.y=clamp(v.y+v.vy*dt,alturaVoo(v.x,v.z),146);
  const x=clamp(v.x+dx*dt,-426,140),z=clamp(v.z+dz*dt,-328,328);
  const deLado=v.y>=alturaVoo(x,v.z);
  if(deLado)v.x=x;
  const emFrente=v.y>=alturaVoo(v.x,z);
  if(emFrente)v.z=z;
  v.aviso=(!deLado||!emFrente||aux)&&Math.abs(v.v)>1;
 }
 function passo(dt,gas,turn){
  if(fase==='andar')return false;
  player.v=0;boost=cooling=accelerating=braking=false;moverTransito(dt);
  player.t=simularFluido(player.t,dt,false,0,done.includes(0));
  if(fase==='visor'&&!medidas[foco]){
   firme=Math.min(.62,firme+dt);
   if(firme>=.62){medidas[foco]=true;efeito(completo()?'portal':'frio')}
  }else if(fase==='resposta'&&!confirmou){
   tempo=Math.min(B.duracao,tempo+dt);
   temperaturas=canais.map(r=>B.temperatura(r,tempo));
   if(tempo>=B.duracao){
    confirmou=true;ficha.n=indice+1;
    if(ficha.n===3){ficha.premio=true;ficha.melhor=Math.min(ficha.melhor??Infinity,ficha.erros)}
    salvarFicha();bip(true);
   }
  }else if(fase==='festa'){tempo+=dt;if(tempo>=11)premio()}
  else if(fase==='voo')pilotar(dt,gas,turn);
  return true;
 }

 function visao(dt){
  if(mirando()){
   avatar.root.visible=false;geometria=U.mirar(indice);
  }else if(fase==='andar'){
   const p=player;
   if(p.x<64&&p.x>46){camera.rotation.x+=.142*clamp((64-p.x)/5,0,1);camera.updateMatrixWorld()}
   if(perto()){
    const a=cameraYaw;
    camera.position.set(p.x+Math.sin(a)*3.02+Math.cos(a)*.69,2.78,p.z+Math.cos(a)*3.02-Math.sin(a)*.69);
    camera.rotation.y=a;camera.rotation.x=-.056;camera.updateMatrixWorld();
   }
  }else if(fase==='festa'){
   avatar.root.visible=false;
   const k=matchMedia('(prefers-reduced-motion: reduce)').matches?.5:clamp(tempo/11,0,1);
   if(camera.aspect<.9){camera.position.set(41+k*3,3.2+k*1.45,-92+Math.sin(k*PI)*2.35);camera.fov=82;camera.updateProjectionMatrix()}
   else camera.position.set(49+k*7,3.04+k*2.07,-92+Math.sin(k*PI)*4);
   camera.lookAt(69,6.95,-92);camera.updateMatrixWorld();
  }else if(fase==='voo'){
   const v=voo;
   camera.position.set(v.x,v.y,v.z);camera.rotation.set(v.p,v.a,0,'YXZ');camera.updateMatrixWorld();
  }
 }
 function render(){
  if(!mirando())return false;
  visorIR.render(elapsed,geometria,temperaturas,foco);return true;
 }
 function painel(){
  const e=caso(),act=$('fieldAction'),c=$('field'),titulo=$('fieldTitle'),texto=$('fieldText'),tag=$('fieldN');
  c.style.setProperty('--ink',e.cor);U.trilho.visible=fase==='andar';
  $('fieldReset').hidden=fase!=='andar'&&fase!=='voo';
  act.hidden=false;near=false;
  if(fase==='andar'){
   const o=local(),d=D(player,o),prox=perto(),a=Math.atan2(player.x-o.x,player.z-o.z)-player.yaw;
   near=prox;U.trilho.position.set(o.x,.854,o.z);
   tag.textContent='RASTRO DE CALOR   /   0'+(indice+1)+' DE 03';
   titulo.textContent=e.nome;
   texto.textContent=prox?'Observe as três superfícies.':e.radio;
   const g=$('guidance');g.hidden=prox;
   g.firstElementChild.style.transform='rotate('+(-a)+'rad)';
   g.lastElementChild.textContent=Math.round(d)+' m';
   act.textContent=prox?'Usar câmera térmica'+(movel()?'':'   ·   E'):movel()?'Avance com ↑':'Caminhe com W ou ↑';
   act.classList.toggle('leve',!prox);
   $('fieldReset').textContent=movel()?'Orientar':'Orientar · R';$('fieldReset').hidden=prox;
  }else if(mirando()){
   const leitura=fase==='visor',pronto=completo(),geom=geometria||U.mirar(indice);
   tag.textContent=leitura?'CÂMERA TÉRMICA  /  '+medidas.filter(Boolean).length+' DE 3':'PÓS-REPARO  /  '+fmt(tempo,1)+' s';
   titulo.textContent=leitura?e.nome:'Canal '+rot(foco)+' · '+fmt(temperaturas[foco],1)+' °C';
   texto.textContent=leitura?'Sonda ideal · Ar a 30 °C':'Equilíbrio final · '+canais[foco].tf+' °C';
   $('irStatus').textContent=leitura?pronto?'Leituras completas':medidas[foco]?'Escolha outra lente':'Medindo '+rot(foco)+'…':'Resfriamento';
   canais.forEach((r,j)=>{
    const el=$('canal'+j),ativo=foco===j;
    el.style.left=geom.centros[j]*100+'%';
    el.style.setProperty('--diam',geom.raio*200+'vw');
    el.classList.toggle('apontado',ativo);el.classList.toggle('obtido',medidas[j]);
    el.querySelector('b').textContent=medidas[j]?fmt(temperaturas[j],1)+' °C':'—';
    el.querySelector('i').style.transform='scaleX('+(medidas[j]?1:ativo?firme/.62:0)+')';
   });
   $('irHint').textContent=leitura?(pronto?'Compare as leituras com as placas dos módulos.':movel()?'Toque em cada lente para medir.':'A e D ou clique para trocar de lente.'):'O equipamento continua cedendo calor ao ar.';
   act.hidden=leitura?!pronto&&!medidas[foco]:!confirmou;
   act.classList.remove('leve');
   act.textContent=(leitura?pronto?'Diagnosticar':'Próxima leitura':'Ver balanço')+(movel()?'':'   ·   E');
  }else if(fase==='festa'){
   tag.textContent='PARQUE DAS MARÉS  /  03 DE 03';titulo.textContent='A arraia dourada';
   texto.textContent='Drone costeiro desbloqueado';act.textContent='Continuar';
   act.classList.remove('leve');
  }else if(fase==='voo'){
   tag.textContent='VOO LIVRE   /   COSTA CLARA';titulo.textContent='Drone · '+Math.round(voo.y)+' m';
   texto.textContent=voo.aviso?'Subindo para contornar o obstáculo…':movel()?'Arraste para olhar. Use as setas para pilotar.':'WASD para pilotar · Arraste para olhar';
   act.textContent='Pousar'+(movel()?'':' · E');act.classList.remove('leve');
   $('fieldReset').textContent='Voltar ao píer';
  }
 }
 $('trace').onclick=$('pierInvite').onclick=inicio;
 $('goTrace').onclick=inicio;$('fieldInfo').onclick=pausa;
 $('fieldAction').onclick=acao;$('fieldReset').onclick=()=>fase==='voo'?iniciarVoo():orientar();
 $('takeShot').onclick=fotografia;$('irBack').onclick=alternarCamera;
 return {get ativo(){return !!fase},get fase(){return fase},get indice(){return indice},
 get concluidos(){return ficha.n},get mirando(){return mirando()||fase==='andar'&&perto()},
 inicio,pausa,acao,tecla,arrastar,altura,livre,painel,convite,passo,caminhou,visao,render,camera:alternarCamera};
})();
