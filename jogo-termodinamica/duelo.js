'use strict';
const duelo=(()=>{
 const D=desafioGT,perfis=D.perfis,local='orla-duelo-1',fmt=(v,d=2)=>v.toFixed(d).replace('.',','),reduz=matchMedia('(prefers-reduced-motion: reduce)');
 const ficha={tempos:Array(12).fill(null),vitorias:Array(12).fill(false),aurora:false,duna:false};
 const contagem=()=>ficha.vitorias.filter(Boolean).length;
 let oponente,meu,estudio,ultimo=-1,sons=null;
 let duna,teste=false;
 const deDuna=()=>teste||ficha.duna;
 const nome=()=>deDuna()?'Duna RS':ficha.aurora?'Aurora GT':'Ícaro GT';
 function guardar(){
  try{localStorage.setItem(local,JSON.stringify(ficha))}catch{aviso('Duelo salvo apenas nesta sessão.')}
 }
 function restaurar(){
  try{
   const o=JSON.parse(localStorage.getItem(local));
   for(let i=0;i<12;i++){
    const t=o?.tempos?.[i];
    if(Number.isFinite(t)&&t>0){
     ficha.tempos[i]=t;ficha.vitorias[i]=o.vitorias?.[i]===true;
    }
   }
   if(o?.duna===true&&raliSol.premio)trocar(false,true);
   else if(contagem()&&o?.aurora===true)trocar(true);
  }catch{}
 }
 function pintura(){
  if(meu)meu.pintar(paleta[pilot.paint][1]);
  if(duna)duna.pintar(teste?'#ffc21a':paleta[pilot.paint][1])
 }
 function usarDuna(usar=true){if(!usar||raliSol.premio){trocar(false,usar);guardar()}}
 function experimentarDuna(sim){teste=sim;trocar(ficha.aurora,ficha.duna)}
 function trocar(usar,rs=false){
  ficha.duna=rs;
  if(deDuna()&&!duna){duna=dunaRS.criar();duna.root.userData.dunaRS=true;carro.add(duna.root)}
  if(usar&&!meu){
   meu=auroraGT.criar();meu.root.userData.auroraGT=true;carro.add(meu.root);
  }
  ficha.aurora=usar;
  chassi.visible=!usar&&!deDuna();for(const r of rodas)r.parent.visible=chassi.visible;
  if(meu)meu.root.visible=usar&&!deDuna();
  if(duna)duna.root.visible=deDuna();
  pintura()
 }
 function mostrarGaragem(draw){
  $('carName').textContent=nome();const b=$('bodySwap');
  b.hidden=false;b.textContent=contagem()?'Pilotar '+(ficha.aurora?'Ícaro GT':'Aurora GT'):'Aurora GT · Vença um duelo';
  b.disabled=!contagem();b.onclick=()=>{if(contagem()){trocar(!ficha.aurora);guardar();draw()}};
  const rs=$('rsCarro');rs.hidden=!raliSol.premio;
  rs.textContent='Pilotar '+(ficha.duna?'Ícaro GT':'Duna RS');rs.onclick=()=>{usarDuna(!ficha.duna);draw()};
  $('wheels').parentElement.hidden=ficha.aurora||ficha.duna;
 }
 function animarCarro(dt){
  const modelo=deDuna()?duna:ficha.aurora?meu:null;
  if(modelo)modelo.animar(dt,walking?0:player.v,walking?0:player.steer,!walking&&braking,noite,!walking&&boost);
 }
 function criarEstudio(){
  const s=new T.Scene(),cam=new T.PerspectiveCamera(27,2.25,.05,80);
  s.background=new T.Color(0x101729);
  const luz=new T.HemisphereLight(0xf5fdff,0x867c94,1.72);s.add(luz);
  const spot=new T.DirectionalLight(0xfff0dc,2.5);spot.position.set(4,6,-5);s.add(spot);
  const contra=new T.DirectionalLight(0xc8d5ff,2);contra.position.set(-4,2,4);s.add(contra);
  const solo=matte(0x1b2435);box(s,solo,0,-.055,0,30,.1,30);
  const brilho=flat(0xff3153),escuro=flat(0x202d42);
  for(let j=-9;j<=9;j++){
   box(s,j%3===0?brilho:escuro,j*1.19,2.5,-6,.08,9,.05,0,0,-.46);
  }
  for(let i=0;i<2;i++){
   const anel=mesh(new T.RingGeometry(3.07+i*.15,3.095+i*.15,120),brilho,0,.001,0,s,false);anel.rotation.x=-PI/2;
  }
  const reflexo=texture(256,256,c=>{
   const b=c.createRadialGradient(128,128,12,128,128,126);b.addColorStop(0,'#ffffffca');b.addColorStop(1,'#ffffff00');c.fillStyle=b;c.fillRect(0,0,256,256);
  });
  const mancha=flat(0xffffff,{map:reflexo,transparent:true,depthWrite:false,opacity:.44,blending:T.AdditiveBlending});
  const area=mesh(plane,mancha,0,.003,0,s,false);area.rotation.x=-PI/2;area.scale.set(8,8,1);
  return {s,cam,brilho,mancha,contra};
 }
 function selecionarCarro(){
  if(!oponente)oponente=auroraGT.criar();
  return oponente;
 }
 function vitrine(now){
  const c=$('modeloGT');
  if(!c||!panel.open||now-ultimo<40&&ultimo>=0)return;
  if(ultimo>=0&&reduz.matches&&c.dataset.foto)return;
  const {s,cam}=estudio;
  const obj=oponente.root,theta=reduz.matches?0:now*.00023;
  obj.rotation.y=-.94+Math.sin(theta)*.36;
  oponente.animar(.033,0,0,false,false,false);
  cam.position.set(0,1.65+.25*Math.sin(theta*.72),6.42);cam.lookAt(0,.49,0);
  const el=renderer.domElement,unit=renderer.getPixelRatio(),w=Math.floor(Math.min(el.width,el.height*cam.aspect)),h=Math.floor(w/cam.aspect);
  const viewport=renderer.getViewport(new T.Vector4());
  renderer.setViewport(0,0,w/unit,h/unit);renderer.render(s,cam);
  c.getContext('2d').drawImage(el,0,el.height-h,w,h,0,0,c.width,c.height);
  renderer.setViewport(viewport);ultimo=now;c.dataset.foto='1';
 }
 function menu(idx=0,i=0){
  if(race)return pausaProva();
  if(rastro.ativo)return rastro.pausa();
  if(resgate.ativo)return resgate.pausa();
  if(festival.ativo)return festival.pausa();
  if(!estudio)estudio=criarEstudio();
  const car=selecionarCarro();estudio.s.add(car.root);
  car.root.visible=true;car.root.position.set(0,0,0);car.root.rotation.set(0,-.94,0);
  abrir('Costa Clara   /   Liga de rua','Duelo da Orla',
  '<div class="gtGrid"><div class="gtLeft"><div class="gtImage"><canvas id="modeloGT" width="990" height="440" aria-label="Aurora GT do adversário"></canvas><span>AURORA <em>GT</em></span></div>'+
  '<div class="gtTabs">'+perfis.map((r,k)=>'<button id="gtPilot'+k+'" style="--tone:'+r.cor+'"><b>'+r.nome+'</b><small>'+r.grau+'</small></button>').join('')+'</div><p id="gtVoice"></p></div>'+
  '<div class="gtRight"><div id="gtSeries"></div><div id="gtList">'+provas.map((p,j)=>'<button id="gtCourse'+j+'"><span>0'+(j+1)+'</span><div><b>'+p.nome+'</b><small></small></div><em></em></button>').join('')+'</div>'+
  '<div id="gtRule"></div></div></div>'+
  '<div class="row gtButtons"><button id="gtBack" class="secondary">Cidade</button><button id="gtSprint" class="secondary">Arrancada 142</button><button id="gtSolo" class="secondary">Contra o relógio</button><button id="startGT" class="primary"></button></div>','gtMenu');
  $('gtSprint').onclick=()=>{fechar();arrancada.entrar()};
  function desenhar(){
   const r=perfis[i],p=provas[idx],lock=idx===3&&!done.length;
   panel.style.setProperty('--gtTone',r.cor);
   car.pintar(r.cor);for(const mat of [estudio.brilho,estudio.mancha,estudio.contra])mat.color.set(r.cor);
   ultimo=-1;
   perfis.forEach((v,k)=>$('gtPilot'+k).setAttribute('aria-pressed',i===k));
   $('gtVoice').textContent='“'+r.frase+'”';
   $('gtSeries').innerHTML='<b>'+contagem()+' / 12</b> '+(contagem()===12?'Liga completa':contagem()?'Vitórias únicas · Aurora GT liberado':'Vença para liberar o Aurora GT');
   provas.forEach((q,j)=>{
    const b=$('gtCourse'+j),id=j*3+i;
    b.setAttribute('aria-pressed',j===idx);
    b.querySelector('small').textContent=q.total+' m  ·  até '+q.limite+' °C'+(ficha.tempos[id]?'  ·  '+relogio(ficha.tempos[id]):'');
    b.querySelector('em').innerHTML=j===3&&!done.length?icon('lock'):ficha.vitorias[id]?icon('check'):icon('right');
   });
   $('gtRule').innerHTML=lock?'Complete uma estação de estudo da cidade para liberar a final.':'<b>Chegue primeiro com até '+p.limite+' °C.</b> '+(matchMedia('(pointer:coarse)').matches?'↑ acelera, raio dá turbo e ventilador resfria.':'W acelera, Shift dá turbo e Q ventila.')+' Disputa sem contato por '+p.portais.length+' portais. Mesma física para os dois.';
   $('startGT').disabled=lock;$('startGT').innerHTML='Desafiar '+r.nome+icon('flag');
  }
  perfis.forEach((r,k)=>$('gtPilot'+k).onclick=()=>{i=k;desenhar();efeito('portal')});
  provas.forEach((p,j)=>$('gtCourse'+j).onclick=()=>{idx=j;desenhar()});
  $('gtBack').onclick=fechar;$('gtSolo').onclick=()=>seletorProva(idx);
  $('startGT').onclick=()=>iniciarProva(idx,i);desenhar();
 }

 function iniciar(i){
  const r=race,a=D.piloto(r.p,i);
  r.rival=a;r.sobra=0;r.ticks=0;r.picoEm=0;r.amostras=[[0,75]];r.escala=6;
  a.registro=[[0,75]];r.ultimoPortal=0;
  const pos=D.largada(r.p,1);r.prev={...pos};Object.assign(player,pos);recentrar();reprise.comecar(r);
  const rival=selecionarCarro();
  scene.add(rival.root);rival.pintar(a.perfil.cor);rival.root.visible=true;
  rival.root.position.set(a.x,.01,a.z);rival.root.rotation.set(0,a.yaw,0);
  $('runner').textContent=a.perfil.nome;
  document.body.classList.add('duelar');$('duelStats').hidden=false;
  $('duelStats').style.setProperty('--gtTone',a.perfil.cor);$('runner').style.setProperty('--gtTone',a.perfil.cor);
  autodromo.abrir(r.p);
 }
 function parar(){
  document.body.classList.remove('duelar');$('duelStats').hidden=$('runner').hidden=true;
  $('split').classList.remove('passed');oponente.root.removeFromParent();
  autodromo.fechar();
  if(sons)sons.out.gain.setTargetAtTime(0,ac.currentTime,.025);
 }
 function rivalStep(a){
  if(a.fim)return;
  D.avancar(a);reprise.gravar(race,1);
  if(a.fim||a.passos%6===0)a.registro.push([a.tempo,a.t]);
 }
 function passo(){
  const r=race,a=r.rival;
  r.time=++r.ticks*D.dt;reprise.gravar(r,0);
  if(player.t>r.peak)r.picoEm=r.time;
  if(r.ticks%r.escala===0){
   r.amostras.push([r.time,player.t]);
   if(r.amostras.length>=4800){r.escala*=2;r.amostras=r.amostras.filter((_,j)=>!(j%2))}
  }
  rivalStep(a);
 }
 function parcial(){race.ultimoPortal=race.time}
 function audio(a,dist){
  if(!ac||!banda||muted)return;
  if(!sons){
   const out=ac.createGain(),pan=ac.createStereoPanner(),motor=ac.createOscillator(),body=ac.createBiquadFilter();
   out.gain.value=0;motor.type='sawtooth';body.type='lowpass';body.frequency.value=330;
   motor.connect(body);body.connect(pan);pan.connect(out);out.connect(banda.out);motor.start();
   sons={out,pan,motor,body};
  }
  const set=(p,v)=>p.setTargetAtTime(v,ac.currentTime,.045);
  const q=a.controle,vel=a.v;
  set(sons.out.gain,a.fim?0:.067/(1+(dist/10)**1.6));
  set(sons.pan.pan,clamp(((a.x-player.x)*Math.cos(player.yaw)-(a.z-player.z)*Math.sin(player.yaw))/Math.max(5,dist),-.95,.95));
  set(sons.motor.frequency,46+vel*1.68+(vel%9)*6+(q?.turbo?26:0));
  set(sons.body.frequency,q?.frear?136:q?.turbo?560:342);
 }
 function visao(dt){
  const r=race,a=r.rival,d=Math.hypot(player.x-a.x,player.z-a.z),ctrl=a.controle;
  const lateral=(a.x-player.x)*Math.cos(player.yaw)-(a.z-player.z)*Math.sin(player.yaw);
  const longitudinal=(a.x-player.x)*Math.sin(player.yaw)+(a.z-player.z)*Math.cos(player.yaw);
  const car=oponente.root;
  car.position.set(a.x,.009,a.z);car.rotation.y=a.yaw;
  car.visible=!a.fim&&d<260&&!(Math.abs(lateral)<2.13&&longitudinal>-4.45&&longitudinal<(mode===1?12:mode===0?10:4.55))&&car.position.distanceTo(camera.position)>3.25;
  oponente.animar(dt,a.v,a.steer,!!ctrl?.frear,noite,!!ctrl?.turbo);audio(a,d);
  autodromo.animar(dt,r.time,r.count);
  if(mode===0&&!drag&&!reduz.matches){
   const v=clamp((r.count+.25-r.time)/2.3,0,1),k=v*v*(3-2*v);
   if(k>0){
    const yaw=player.yaw,c=Math.cos(yaw),s=Math.sin(yaw),dist=7.43+(.75+Math.max(0,5/camera.aspect-5))*k;
    const x=player.x-2.35*c*k,z=player.z+2.35*s*k;
    const off=1.1*k*Math.sin(r.count*.95);
    camera.position.set(x+s*dist+c*off,2.65-1.33*k,z+c*dist-s*off);
    camera.rotation.y=yaw+Math.atan2(off,dist);camera.rotation.x=-.108+.068*k;
    camera.updateMatrixWorld();
   }
  }
  const mark=$('runner'),loc=V(a.x,2.01,a.z).project(camera);
  mark.hidden=!car.visible||loc.z>=1||loc.z<=-1||Math.abs(loc.x)>.9||loc.y<-.46||loc.y>.49||d<3.5;
  if(!mark.hidden){mark.style.left=(50+50*loc.x)+'%';mark.style.top=(50-50*loc.y)+'%'}
 }
 // A posição é aproximada entre portais. O resultado usa o passo de cruzamento de cada carro.
 function restante(q,index,p){
  const g=p.portais[index];if(!g)return 0;
  const t=p.caminho[p.caminho.indexOf(g)-1];
  if(t.turn){
   const s=(t.x-q.x)*t.dirX+(t.z-q.z)*t.dirZ;
   if(s>0)return s+g.s-t.s;
  }
  return Math.hypot(q.x-g.x,q.z-g.z);
 }
 function painel(){
  const r=race,a=r.rival;
  const delta=r.index-a.indice,dist=restante(a,a.indice,r.p)-restante(player,r.index,r.p);
  const lado=delta||Math.abs(dist)>.3?(delta||dist)>0?1:2:0;
  $('orderGT').textContent=r.count>0||!lado?'VS':lado+'º';
  $('orderGT').style.color=lado===1?'#68fce2':'#fff';
  $('liveGT').textContent=a.perfil.nome+'  ·  '+(a.fim?relogio(a.tempo):fmt(a.t,2)+' °C');
  const k=Math.min(a.indice,r.index)-1;
  const gap=k>=0?D.cem(a.cortes[k])-D.cem(r.cuts[k]):0;
  $('heatGT').textContent=a.fim?'Chegou':k>=0&&Math.max(a.cortes[k],r.cuts[k])+2>r.time?(gap>.001?'À frente ':gap<-.001?'Atrás ':'Igual ')+fmt(Math.abs(gap))+' s':a.controle?.ventilar?'Ventilando':a.controle?.turbo?'Turbo':a.controle?.frear?'Freando':'';
 }
 function grafico(r){
  const a=r.rival,canvas=$('gtGraph');if(innerWidth<620){canvas.width=760;canvas.height=305}
  const g=canvas.getContext('2d'),w=canvas.width,h=canvas.height;
  const teto=Math.ceil(Math.max(r.peak,a.pico,r.p.limite)/10)*10+4;
  const min=Math.floor(Math.min(70,...r.amostras.map(n=>n[1]),...a.registro.map(n=>n[1]))/10)*10-3;
  const fim=Math.max(a.tempo,r.time),x=v=>82+(w-130)*v/fim,y=v=>h-55-(h-78)*(v-min)/(teto-min);
  g.font='700 '+(w<1000?25:24)+'px Barlow, Arial';g.lineJoin='round';g.lineCap='round';
  for(const v of [r.p.limite,75]){
   g.beginPath();g.moveTo(82,y(v));g.lineTo(w-40,y(v));g.strokeStyle=v===75?'#ffffff35':'#ffc280';g.setLineDash([9,9]);g.lineWidth=2;g.stroke();g.fillStyle=v===75?'#b7c5dc':'#ffc280';g.fillText(v+'°',10,y(v)+7);
  }
  g.setLineDash([]);g.fillStyle='#bad2de';g.textAlign='center';
  for(let i=0;i<=4;i++)g.fillText(fmt(fim*i/4,1)+' s',x(fim*i/4),h-12);
  function serie(list,rec,t,cor){
   const pts=[...list,[t,rec]].sort((u,v)=>u[0]-v[0]);
   g.strokeStyle=g.fillStyle=cor;g.lineWidth=5;g.beginPath();
   for(const [s,v] of pts)g.lineTo(x(s),y(v));g.stroke();
   for(const [s,v] of [[t,rec],pts.at(-1)]){g.beginPath();g.arc(x(s),y(v),7,0,TAU);g.fill()}
  }
  serie(a.registro,a.pico,a.instante,'#ffa476');serie(r.amostras,r.peak,r.picoEm,'#68fce2');
 }
 function resultado(){
  const r=race,a=r.rival;
  if(r.veredito)return;
  cabineOrla.atualizar(false,0);$('glass').hidden=true;reprise.gravar(r,0);
  // Caso o jogador termine antes, simular os passos restantes do rival, sem avançar o carro do jogador.
  while(!a.fim&&a.passos<60*180)rivalStep(a);
  if(!a.fim){abrir('Liga de rua','Prova interrompida','O adversário não completou o percurso.');$('close').onclick=sairProva;return}
  const p=r.p,n=a.perfil.nome,k=r.idx*3+a.i;
  r.amostras.push([r.time,player.t]);
  const status=r.veredito=D.decidirResultado(p,r.time,player.t,a.tempo,a.t),ganhou=status==='vitoria',valido=D.grau(player.t)<=p.limite;
  const primeira=ganhou&&!contagem(),nova=ganhou&&!ficha.vitorias[k];
  const time=D.cem(r.time),opTime=D.cem(a.tempo),gap=Math.abs(opTime-time);
  if(valido&&(!ficha.tempos[k]||time<ficha.tempos[k]))ficha.tempos[k]=time;
  if(ganhou)ficha.vitorias[k]=true;
  guardar();bip(ganhou);
  const titulo={vitoria:'Vitória sobre '+n,derrota:n+' venceu',empate:'Empate no cronômetro',excesso:'Você superaqueceu',ambos:'Ambos superaqueceram'}[status];
  const placar=(tit,v,t,pico,turbo,vent)=>'<tr><th>'+tit+'</th><td>'+relogio(v)+'</td><td class="'+(D.grau(t)>p.limite?'badGT':'')+'">'+fmt(t)+' °C</td><td>'+fmt(pico)+' °C</td><td>'+fmt(turbo,1)+' s</td><td>'+fmt(vent,1)+' s</td></tr>';
  let dica=!valido?(time<opTime?'Você cruzou primeiro, mas excedeu o limite. ':'')+'Comece a ventilar antes do último portal. O fluido esfria quando a potência retirada supera a recebida.':
   !ganhou?'Use o turbo nas retas e ventile antes da chegada. Observe quanto tempo você passou com o ventilador ativo.':'Você equilibrou aceleração e resfriamento. Compare os dois picos e tente melhorar seu tempo sem passar do limite final.';
  const cortes=r.cuts.map((v,j)=>[j+1,D.cem(v),D.cem(a.cortes[j])]);
  abrir(p.nome+'   /   Até '+p.limite+' °C',titulo,
   '<div class="gtTable"><table><thead><tr><th>Piloto</th><th>Tempo</th><th>Final</th><th>Pico</th><th>Turbo</th><th>Ventilação</th></tr></thead><tbody>'+
   placar('Você',time,player.t,r.peak,r.boost,r.vent)+placar(n,opTime,a.t,a.pico,a.turbo,a.vent)+'</tbody></table></div>'+
   '<canvas id="gtGraph" width="1200" height="290" aria-label="Temperatura do fluido dos dois carros até cada chegada em função do tempo"></canvas>'+
   '<small>Temperatura do fluido em °C · tracejado laranja marca o limite na chegada. Diferença de tempo de '+fmt(gap)+' s.</small>'+
   '<p>'+dica+'</p>'+
   (primeira?'<div id="prizeGT">Aurora GT liberado na garagem!</div>':nova?'<div id="prizeGT">'+contagem()+' de 12 duelos vencidos'+(contagem()===12?' · Campeão da liga!':'')+'</div>':'')+
   '<details class="hint"><summary>Analisar parciais e balanço de energia</summary>'+
   '<p>O motor fornece 214 kW com turbo, 89 kW em aceleração comum e 7 kW sem tração. O ventilador usa energia externa, reduz a aceleração e impede o turbo. Todos partem a 75 °C.</p>'+
   '<p>Modelo do fluido uniforme com C = 20 kJ/K. A taxa de aquecimento é (P − G × (T − 30)) / C em K/s. A condutância G em kW/K vale 0,36 + 0,019 × rapidez em m/s, mais 1,60 ao ventilar. Ambiente a 30 °C. Sem mudança de fase nem trabalho no fluido.</p>'+
   '<p>Seu pico ocorreu em '+fmt(r.picoEm)+' s. O de '+n+' ocorreu em '+fmt(a.instante)+' s. Cada curva termina na chegada do respectivo carro. Valores de tempo e temperatura final são comparados em centésimos. Na reprise, ΔU = C × (T − 75) em kJ desde a partida. O saldo de potência é P − G × (T − 30) no estado da amostra. A imagem interpola posições. O painel mostra a leitura mais próxima, com valores arredondados.</p>'+
   '<div class="gtTable"><table><thead><tr><th>Portal</th><th>Você</th><th>'+n+'</th><th>Sua posição</th></tr></thead><tbody>'+
   cortes.map(([j,t,u])=>'<tr><td>'+j+'</td><td>'+relogio(t)+'</td><td>'+relogio(u)+'</td><td>'+(t===u?'Empate':fmt(Math.abs(u-t))+' s '+(u>t?'à frente':'atrás'))+'</td></tr>').join('')+'</tbody></table></div></details>'+
   '<div class="row gtButtons"><button class="secondary" id="endGT">Cidade</button><button class="secondary" id="othersGT">Liga</button><button class="secondary" id="watchGT">Rever em 3D</button>'+
   (contagem()?'<button class="secondary" id="driveGT">Garagem</button>':'')+
   '<button id="retryGT" class="primary">Revanche '+icon('flag')+'</button></div>','gtFinish');
  grafico(r);
  $('watchGT').onclick=()=>reprise.abrir(r,oponente,ficha.duna?duna:ficha.aurora?meu:null);
  $('close').onclick=$('endGT').onclick=sairProva;
  $('othersGT').onclick=()=>{sairProva();menu(r.idx,a.i)};
  $('retryGT').onclick=()=>iniciarProva(r.idx,a.i);
  if($('driveGT'))$('driveGT').onclick=()=>{sairProva();garagem(false)};
 }
 return {iniciar,parar,restaurar,menu,passo,parcial,visao,painel,resultado,vitrine,nome,pintura,animarCarro,usarDuna,experimentarDuna,garagem:mostrarGaragem};
})();
