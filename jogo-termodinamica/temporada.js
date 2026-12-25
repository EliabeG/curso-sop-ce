'use strict';
// Campeonato, personalização e histórico são independentes dos acertos do curso.
const seasonKey='orla-costa-clara-3',medalhas=['Sem medalha','Bronze','Prata','Ouro'];
const paleta=[
 ['Solar','#ffab0e'],['Atlântico','#00b6b9'],['Grafite','#393e4d'],
 ['Coral','#ff3540'],['Geleira','#e5f4ff'],['Jade','#008362'],
 ['Ultravioleta','#8849ff'],['Rubi','#a30936'],['Aurora','#f14cab'],['Campeão','#ffc347'],
 ['Onda fria','#6dfaff'],['Neon','#fb209a'],['Luar','#ffa04e'],
 ['Jangada','#00e1a5'],['Serra azul','#354BDF'],['Caju','#ef4b1a'],['Ametista','#a344dc'],['Pátina','#36d2aa'],['Mandacaru','#c9ef32'],['Pitaya','#ed246c'],['Café torrado','#ad6439'],['Arco voltaico','#109dff'],['Ignição','#ff4a17'],['Cartografia','#27d4aa'],['Prisma','#bb39ff'],['Cobre naval','#db7842'],['Brasa','#e51e18'],['Abissal','#008b99'],['Horizonte','#eb6657'],['Maracatu','#1749f2'],['Turquesa','#08d3be'],['Goiaba','#ff5376'],['Bandeirada','#ffc122'],['Fogueira','#ff4d39'],['Gavião','#dcebea'],['Regata','#00aeb3'],
 ['Vela de sol','#ffbe22'],['Asas da brisa','#e33323'],['Fôlego azul','#324ab1'],['Ferro e fogo','#992620']
];
let pilot={rede:null,neon:false,entregas:[],records:[],study:[],paint:0,assist:true,wing:true,rim:0},race=null,showroom=false,intro=true,slideshow=0;
let boost=false,cooling=false,flux=null,attempt=null,garageBack=false;
const grades=()=>provas.map((p,i)=>pilot.records[i]?.medal||0);
const unlocked=i=>i>=36?traco51.ganhou(i-36):i===35?plantao.farois()===1023:i===34?typeof drone43!=='undefined'&&drone43.premio:i===33?typeof forro41!=='undefined'&&forro41.premio:i===32?typeof viagem40!=='undefined'&&viagem40.premio:i===31?typeof neve39!=='undefined'&&neve39.premio:i===30?typeof jato38!=='undefined'&&jato38.premio:i===29?plantao.premio37:i===28?typeof teleferico36!=='undefined'&&teleferico36.premio:i===27?typeof elevatoria35!=='undefined'&&elevatoria35.premio:i===26?typeof brigada33!=='undefined'&&brigada33.premio:i===25?typeof doca32!=='undefined'&&doca32.premio:i===24?volta27.premio():i===23?roteiro25.dados().estado().premio:i===22?usinaVentos.premio:i===21?pulsoOrla.premio:i===19?merenda.premio:i===20?feiraOrla.estado.total===9:i===18?linha085.premio:i===17?arquivoOrla.premio:i>=13?plantao.tinta(i):i<3||i<9&&done.includes(i-3)||i===9&&grades().every(Boolean)||i>9&&!!pilot.entregas[i-10];
function recuperarPiloto(){
 try{
  const data=JSON.parse(localStorage.getItem(seasonKey)||'{}');
  if(data.rede&&Number.isFinite(data.rede.tempo)&&data.rede.tempo>=0){pilot.rede={tempo:data.rede.tempo};pilot.neon=!!data.neon}
  if(Array.isArray(data.entregas))pilot.entregas=data.entregas.slice(0,3).map(s=>s&&Number.isFinite(s.tempo)&&Number.isFinite(s.uso)?s:null);
  if(Array.isArray(data.records))pilot.records=data.records.slice(0,4).map(r=>r&&Number.isFinite(r.time)&&[1,2,3].includes(r.medal)?r:null);
  if(Array.isArray(data.study))pilot.study=data.study.slice(0,6);
  if(data.assist===false)pilot.assist=false;
  if(data.faixas===false)pilot.faixas=false;
  if(data.wing===false)pilot.wing=false;
  if(Number.isInteger(data.rim)&&data.rim>=0&&data.rim<3)pilot.rim=data.rim;
  if(paleta[data.paint]&&Number.isInteger(data.paint)&&unlocked(data.paint))pilot.paint=data.paint;
 }catch{}
 pintar();
}
function guardarPiloto(){
 try{localStorage.setItem(seasonKey,JSON.stringify(pilot))}catch{aviso('Sem espaço para salvar. O resultado vale nesta sessão.')}
}
function pintar(){
 corCarro.color.set(paleta[pilot.paint][1]);vernizOrla.value=pilot.paint>=36?pilot.paint-18:pilot.paint===35?17:pilot.paint===34?16:pilot.paint===33?15:pilot.paint===32?14:pilot.paint===31?13:pilot.paint===30?12:pilot.paint===29?11:pilot.paint===28?10:pilot.paint===27?9:pilot.paint===26?8:pilot.paint===25?7:pilot.paint===24?6:pilot.paint===23?5:pilot.paint===22?4:pilot.paint===21?3:pilot.paint===19?1:pilot.paint===20?2:0;duelo.pintura();
 if(window.oficinaVisual){
   const {aro,asa}=window.oficinaVisual;
   if(aro?.color)aro.color.set([0xb7bec5,0x292933,0xd39863][pilot.rim]);
   if(asa?.isObject3D)asa.visible=pilot.wing;
 }
}
function relogio(t){
 const n=Math.round(t*100);
 return Math.floor(n/6000)+':'+String(Math.floor(n/100)%60).padStart(2,'0')+'.'+String(n%100).padStart(2,'0');
}
function gradienteFoto(){
 const speed=walking?0:Math.abs(player.v);
 $('nitroFX').style.opacity=boost?.85:speed>32?.21:0;
 const action=boost?'TURBO':cooling?'VENTILAÇÃO':player.t>110?'POTÊNCIA LIMITADA':'';
 const liquida=!walking&&volta27.trilha()&&(action||player.t>106)?$('watts').textContent:'';
 $('power').textContent=liquida?(action?action+'\n':'')+liquida:action;
 $('power').title=liquida?'Potência térmica líquida no fluido':'';
 $('power').className=cooling?'cool':boost?'hot':'';
}
function capa(){
 if(!intro)return;
 silenciar();
 luzOrla.atualizarCapa();$('home').hidden=false;$('hud').hidden=true;$('homeStatus').textContent=done.length+' / 6 ESTAÇÕES  ·  '+grades().filter(Boolean).length+' / 4 MEDALHAS'+(pilot.entregas.some(Boolean)?'  ·  '+pilot.entregas.filter(Boolean).length+' / 3 ENTREGAS':'');
 central30.capa();ronda37.capa();$('enter').firstElementChild.textContent=done.length?'Continuar':'Entrar na cidade';
}
function iniciar(){
 if(!intro)return;
 intro=false;$('home').hidden=true;$('hud').hidden=false;
 cameraYaw=player.yaw;drag=null;last=performance.now();lastHud=-1;
}
function boasVindas(){
 recuperarPiloto();duelo.restaurar();tempoOrla.atualizarIcone();capa();
 $('goLuz').onclick=()=>{iniciar();plantao.campanha()};
 $('goSop').onclick=()=>{iniciar();plantao.central()};
 $('goMapa25').onclick=()=>{iniciar();atlas25.abrirMapa(0,'auto')};
 $('goAratu').onclick=()=>{iniciar();if(muted)som();altitude23.entrar()};
 $('enter').onclick=()=>{iniciar();if(muted)som()};
 $('goRace').onclick=()=>{iniciar();if(muted)som();duelo.menu()};
 $('customize').onclick=()=>{iniciar();garagem(true)};
 $('quiet').onclick=iniciar;
 $('goCold').onclick=()=>{iniciar();if(muted)som();festival.escolher()};
 $('cold').onclick=()=>festival.escolher();
 $('competition').onclick=()=>duelo.menu();
 $('garage').onclick=()=>garagem(false);
 $('raceMenu').onclick=pausaProva;

}
function garagem(home=false){
 if(rastro.ativo)return rastro.pausa();
 if(resgate.ativo)return resgate.pausa();
 if(race)return pausaProva();
 if(festival.ativo)return festival.pausa();
 if(walking)caminhar();
 garageBack=home;showroom=true;player.v=0;limpar();slideshow=0;carro.position.set(player.x,0,player.z);carro.rotation.y=player.yaw;
 $('hud').hidden=true;$('shop').hidden=false;silenciar();
 const draw=()=>{
  duelo.garagem(draw);arrancada.garagem();
  $('underbody').hidden=!pilot.rede;$('underbody').textContent=pilot.neon?'Neon inferior · ligado':'Neon inferior · desligado';
  $('finish').textContent=paleta[pilot.paint][0];
  $('paints').innerHTML=paleta.map(([n,c],i)=>'<button title="'+n+'" aria-label="'+n+'" aria-pressed="'+(pilot.paint===i)+'" style="--swatch:'+c+'">'+(!unlocked(i)?icon('lock'):pilot.paint===i?icon('check'):'')+'</button>').join('');
  Array.from($('paints').children).slice(36).forEach((b,i)=>{
    b.style.backgroundImage='url('+tinta51+')';b.style.backgroundSize='200% 200%';
    b.style.backgroundPosition=(i%2)*100+'% '+Math.floor(i/2)*100+'%'
  });
  Array.from($('paints').children).forEach((b,i)=>b.onclick=()=>{
    if(!unlocked(i)){$('requires').textContent=i>=36?'Conclua '+paleta[i][0]+' em Traço de Rua (F3).':i===35?'Acenda as dez velas de Costa Viva com um acerto pontuável em cada posto (F9).':i===34?'Confirme as sondas de três postos com o Drone Gavião (F7).':i===33?'Vença as três músicas no Forró da Orla (F8).':i===32?'Chegue a três postos diferentes de Táxi 197 com o cálculo a bordo correto.':i===31?'Entregue um pedido em Ponto de Neve (F4).':i===30?'Conclua um contrato de Jato de Cobre em Mais modos (F2).':i===29?'Acerte os quatro pareceres da Ronda 4. Vale corrigir na revisão.':i===28?'Complete uma viagem do teleférico Céu de Sal em Mais modos.':i===27?'Conclua Nível Crítico na elevatória. Use a tecla vírgula (,) ou Mais modos.':i===26?'Conclua as três ocorrências da Brigada 03. Use a tecla Ponto (.) ou Mais modos.':i===25?'Acerte três questões diferentes com o guindaste do cais.':i===24?'Resolva três códigos na Volta térmica. Use a tecla 1.':i===23?'Complete um roteiro com três paradas no Mapa 3D (M).':i===22?'Atenda aos nove chamados da Central dos Ventos. Use a tecla 3.':i===21?'Complete os 12 contratos do Galpão 06. Use a tecla 5.':i===19?'Conclua os seis laudos da Operação Merenda.':i===20?'Entregue os nove pedidos da Feira do Sol.':i===18?'Conclua os três turnos da Linha 085 e responda aos laudos.':i===17?'Conclua os três turnos do Arquivo da Orla no Plantão SOP-CE.':i>=13?plantao.requisito(i):i>9?'Conclua “'+cadeiaFria.contratos[i-10].nome+'” no Festival das Luzes.':i===9?'Ganhe uma medalha em cada prova.':'Complete “'+missões[i-3].name+'” para liberar '+paleta[i][0]+'.';return}
    pilot.paint=i;$('requires').textContent=paleta[i][0]+' aplicada.';pintar();bip();draw();guardarPiloto();
  });
  $('wheels').textContent='Rodas · '+['Prata','Ônix','Bronze'][pilot.rim];
  $('wing').textContent='Aerofólio · '+(pilot.wing?'Sim':'Não');
 };
 $('requires').textContent='Resolva missões para liberar novas pinturas.';
 $('wheels').onclick=()=>{pilot.rim=(pilot.rim+1)%3;pintar();draw();guardarPiloto()};
 $('wing').onclick=()=>{pilot.wing=!pilot.wing;pintar();draw();guardarPiloto()};
 $('underbody').onclick=()=>{if(!pilot.rede)return;pilot.neon=!pilot.neon;draw();guardarPiloto()};
 $('exitShop').onclick=sairGaragem;draw();
}
function sairGaragem(){
 showroom=false;$('shop').hidden=true;$('hud').hidden=false;
 if(garageBack){intro=true;capa()}
 last=performance.now();lastHud=-1;
}
function cenaInicial(dt){
 slideshow+=dt;duelo.animarCarro(dt);
 const arte51=!intro&&pilot.paint>=36;
 const a=player.yaw+(arte51?2.45+slideshow*.32:intro?-.69+Math.sin(slideshow*.24)*.24:slideshow*.39-.55);
 const compact=camera.aspect<1.01;
 const d=arte51?(compact?Math.max(6.7,4.45/camera.aspect):Math.max(5.55,8.3/camera.aspect)):compact?Math.max(7.3,4.9/camera.aspect):Math.max(7.3,10/camera.aspect);
 camera.fov=camera.aspect<1?72:57;camera.updateProjectionMatrix();
 camera.position.set(player.x+Math.sin(a)*d,(arte51?3.05:1.48)+.19*Math.sin(slideshow*.34),player.z+Math.cos(a)*d);
 camera.rotation.order='YXZ';camera.rotation.y=a+(compact?0:Math.min(.32,.166*camera.aspect));camera.rotation.z=0;
 camera.rotation.x=arte51?(compact?-.464-Math.atan(1.38/d):-Math.atan(2.05/d)):compact?(intro?-.176-.14*clamp((730-innerHeight)/180,0,1):-.265):-.084;
 camera.updateMatrixWorld();carro.position.set(player.x,.008,player.z);carro.rotation.y=player.yaw;avatar.root.visible=false;
 atualizarMundo(elapsed);moverTransito(dt);calcada(dt,elapsed);zona.visible=false;
 arrows.forEach(g=>g.visible=false);faroisDaOrla.neon();tempoOrla.atualizar(dt,elapsed);opticaOrla.render();
}
function mapaProva(c,p){
 const ctx=c.getContext('2d');ctx.clearRect(0,0,c.width,c.height);ctx.save();
 ctx.translate(446,371);ctx.fillStyle='#19475c';ctx.fillRect(15,-355,250,715);
 ctx.fillStyle='#b18c68';ctx.fillRect(12,-335,38,670);
 if(typeof plantas56!=='undefined')plantas56.mini(ctx,.77);
 ctx.fillStyle='#364553';
 for(let x of roadsX)ctx.fillRect(x-6,-305,12,610);
 for(let z of roadsZ)ctx.fillRect(-403,z-6,410,12);
 ctx.beginPath();p.caminho.forEach(n=>ctx.lineTo(n.x,n.z));ctx.strokeStyle='#6cfde2';ctx.lineJoin='round';ctx.lineWidth=7;ctx.stroke();
 for(let g of p.portais){
  ctx.beginPath();ctx.arc(g.x,g.z,10,0,TAU);ctx.fillStyle='#fff';ctx.fill();
 }
 const first=p.caminho[0],last=p.caminho.at(-1);
 ctx.fillStyle='#ffbd64';ctx.fillRect(first.x-12,first.z-12,24,24);
 ctx.fillStyle='white';ctx.fillRect(last.x-3,last.z-64,6,64);
 for(let x=0;x<4;x++)for(let z=0;z<3;z++){ctx.fillStyle=(x+z)%2?'#fff':'#101722';ctx.fillRect(last.x+x*12,last.z-64+z*12,12,12)}
 ctx.restore();
}
function seletorProva(idx=0){
 if(rastro.ativo)return rastro.pausa();
 if(resgate.ativo)return resgate.pausa();
 if(race)return pausaProva();
 if(festival.ativo)return festival.pausa();
 abrir('Costa Clara  /  Série de rua','Contra o relógio',
 '<div class="lineup"><div id="races"></div><article id="brief"><canvas width="600" height="750" id="courseMap" aria-hidden="true"></canvas><div id="briefing"></div></article></div>'+
 '<div class="row"><button id="free" class="secondary">Cidade</button><button id="gtOpen" class="secondary">Duelo da Orla</button><button id="startRace" class="primary">Largar '+icon('flag')+'</button></div>','champ');
 function select(i){
  idx=i;let p=provas[i],r=pilot.records[i];
  $('races').innerHTML=provas.map((p,j)=>'<button class="route '+(j===i?'selected':'')+'"><b class="num">0'+(j+1)+'</b><div>'+p.nome+'<small>'+p.total+' m · '+(pilot.records[j]?'Melhor medalha · '+medalhas[grades()[j]]:p.lugar)+'</small></div>'+icon(j===3&&!done.length?'lock':'right')+'</button>').join('');
  document.querySelectorAll('#races .route').forEach((btn,j)=>btn.onclick=()=>select(j));
  $('briefing').innerHTML='<div class="tag">Pista fechada</div><h2>'+p.nome+'</h2><p>'+p.info+'</p><strong>Chegada até '+p.limite+' °C</strong><p>Passe pelos '+p.portais.length+' portais em ordem. Acelere com W, segure Shift para turbo ou Q para ventilar e reduzir a aceleração.</p><small>Ouro em até '+p.alvo+' s sem passar de 110 °C. Prata em até '+(p.alvo*14/10).toLocaleString('pt-BR')+' s. Bronze ao concluir dentro do limite térmico.</small>'+
   (i===3&&!done.length?'<p>Complete uma missão de estudo para liberar a final.</p>':r?'<p>Fantasma do recorde · '+relogio(r.time)+' ('+medalhas[r.recordMedal||r.medal]+')</p>':'');
  $('startRace').disabled=i===3&&!done.length;
  mapaProva($('courseMap'),p);
 }
 $('gtOpen').onclick=()=>duelo.menu(idx);$('free').onclick=fechar;$('startRace').onclick=()=>iniciarProva(idx);
 select(idx);
}
function pista(){
 const g=group(),cyan=flat(0x3bffe1),claro=flat(0xf0fffa),navy=matte(0x0c1726);
 for(const side of [-1,1]){
  box(g,navy,side*9.07,2.59,0,.34,5.2,.45);
  box(g,cyan,side*8.83,2.6,0,.17,5.2,.51);
  for(let i=0;i<3;i++)box(g,claro,side*9.09,1.13+i*.61,0,.43,.25,.52);
  glow(g,side*8.7,2.7,0,0x14ffe4,2.8,7,.55);
 }
 box(g,navy,0,5.16,0,18.64,.8,.47);box(g,cyan,0,4.74,0,18.5,.12,.54);
 for(let i=-11;i<=11;i++)box(g,i%2===0?claro:navy,i*.8,5.18,0,.8,.49,.5);
 const line=box(g,cyan,0,.04,0,18,.025,.25);line.castShadow=false;
 g.visible=false;return g;
}
let portico=null,ghost=null;
function fantasma(){
 const car=group(),skin=flat(0x8ed6ff,{transparent:true,opacity:.21,depthWrite:false}),linha=flat(0x88ecff,{transparent:true,opacity:.54,depthWrite:false});
 carro.traverse(n=>{
  if(n.userData.kit55||n.userData.jato56||n.userData.distante56||!n.isMesh||n.geometry===plane||n.geometry.attributes.position.count<20)return;
  for(let o=n;o;o=o.parent)if(o.userData.auroraGT||o.userData.dunaRS)return;
  if(n.geometry.type==='CylinderGeometry'||n.geometry.type==='TubeGeometry')return;
  const m=new T.Mesh(n.geometry,n.material===luzTraseira?linha:skin);
  carro.updateMatrixWorld();m.applyMatrix4(carro.matrixWorld.clone().invert().multiply(n.matrixWorld));car.add(m);
 });
 for(let s of [-1,1])box(car,linha,s*.64,.72,2.28,.6,.12,.04);
 car.visible=false;return car;
}
function iniciarProva(idx,contra=-1){
 const p=provas[idx];
 if(!p||idx===3&&!done.length)return;
 if(!portico)portico=pista();if(!ghost)ghost=fantasma();
 if(race?.rival)duelo.parar();
 if(!race){
  race={save:{x:player.x,z:player.z,yaw:player.yaw,t:player.t,noite,walking,parked,mode}};
  walking=false;mode=0;icons();
 }
 if(idx===3&&!noite)iluminar();
 race={idx,p,save:race.save,index:0,time:0,count:3.0,peak:75,trace:[],interval:.1,nextSample:0,cuts:[],event:'',boost:0,vent:0};
 const [first,next]=p.caminho;race.prev=first;
 Object.assign(player,{x:first.x,z:first.z,yaw:Math.atan2(first.x-next.x,first.z-next.z),t:75});recentrar();
 shake=0;accelerating=braking=boost=cooling=false;ghost.visible=false;
 for(const {car} of traffic)car.visible=false;
 zona.visible=false;document.body.classList.add('racing');$('race').hidden=false;
 $('raceType').textContent=contra<0?'Contra o relógio':'Duelo da Orla';
 if(contra>=0)duelo.iniciar(contra);
 $('circuit').textContent=p.nome;atualizarPortico();fechar();bip();$('notice').hidden=true;
}
function atualizarPortico(){
 const n=race.p.portais[race.index];portico.visible=true;
 portico.position.set(n.x,0,n.z);portico.rotation.y=n.dirX?PI/2:0;
}
function sairProva(){
 const {x,z,yaw,t,noite:eraNoite}=race.save;
 ({walking,parked,mode}=race.save);icons();
 if(race.rival)duelo.parar();
 race=null;portico.visible=ghost.visible=false;boost=cooling=false;
 document.body.classList.remove('racing');$('race').hidden=true;$('counter').hidden=true;
 if(noite!==eraNoite)iluminar();
 Object.assign(player,{x,z,yaw,t});recentrar();moverTransito(0);novaRota(active);fechar();
}
function pausaProva(){
 if(!race)return;
 abrir('Prova · '+relogio(race.time),'Pista em pausa','<h2>'+race.p.nome+'</h2><p>Use W ou a seta para acelerar. Shift aciona o turbo. Q aumenta o resfriamento e reduz a aceleração. No celular, segure os ícones de raio e floco de neve.</p>'+(race.rival?'<p>Duelo sem contato contra '+race.rival.perfil.nome+'. Vence o menor tempo válido. Ventile antes da chegada. O ritmo do adversário é independente do seu.</p>':'')+'<div class="data">Passe pelos portais na ordem. Cruze o último com até <b>'+race.p.limite+' °C</b>. A prova inicia a 75 °C com o radiador padrão para todos.</div><div class="row"><button id="exitRace" class="secondary">Sair da prova</button><button class="secondary" id="retry">Reiniciar</button><button id="resume" class="primary">Continuar</button></div>');
 $('exitRace').onclick=sairProva;$('retry').onclick=()=>iniciarProva(race.idx,race.rival?.i);$('resume').onclick=fechar;
}
function andamento(dt){
 const r=race,p=player;
 if(!r)return;
 r.time+=dt;
 if(r.rival)duelo.passo();
 r.peak=Math.max(r.peak,p.t);if(boost)r.boost+=dt;if(cooling)r.vent+=dt;
 if(r.time>=r.nextSample){
  if(r.trace.length>=3600){r.trace=r.trace.filter((_,i)=>i%2===0);r.interval*=2}
  r.trace.push([r.time,p.x,p.z,p.yaw,p.t].map(x=>Math.round(x*1000)/1000));r.nextSample+=r.interval;
 }
 const g=r.p.portais[r.index];
 const passou=desafioGT.cruzou(g,r.prev,p);
 r.prev={x:p.x,z:p.z};
 if(passou){
   r.cuts.push(r.time);if(r.rival)duelo.parcial();
   if(++r.index===r.p.portais.length){if(r.rival)duelo.resultado();else resultado();return}
   efeito('portal');atualizarPortico();
   $('split').textContent='PORTAL '+r.index+'  ·  '+relogio(r.time);$('split').classList.remove('passed');void $('split').offsetWidth;$('split').classList.add('passed');
 }
}
function correrFantasma(){
 const trace=pilot.records[race.idx]?.trace,time=race.time;
 ghost.visible=false;if(!trace?.length||time<.05||time>trace.at(-1)[0])return;
 let idx=0,hi=trace.length-1;
 while(hi-idx>1){const mid=(idx+hi)>>1;if(trace[mid][0]>time)hi=mid;else idx=mid}
 const a=trace[idx],b=trace[hi];if(!a||!b||a[0]===b[0])return;
 const k=clamp((time-a[0])/(b[0]-a[0]),0,1);ghost.position.set(mix(a[1],b[1],k),.012,mix(a[2],b[2],k));ghost.rotation.y=mix(a[3],b[3],k);
 ghost.visible=D(ghost.position,player)>2.3;
}
function resultado(){
 const r=race,p=r.p,old=pilot.records[r.idx];
 if(r.time>r.trace.at(-1)?.[0])r.trace.push([r.time,player.x,player.z,player.yaw,player.t]);
 r.time=Math.round(r.time*100)/100;r.peak=Number(r.peak.toFixed(2));
 const medal=calcularMedalha(p,r.time,r.peak,Number(player.t.toFixed(2))),record=medal&&(!old||old.time>r.time);
 if(medal){
  pilot.records[r.idx]={medal:Math.max(old?.medal||0,medal),recordMedal:record?medal:(old.recordMedal||old.medal),time:record?r.time:old.time,trace:record?r.trace:old.trace};
  guardarPiloto();bip(true);
 }else bip();
 const final=grades().every(Boolean),temp=player.t.toFixed(2).replace('.',',');
 abrir(p.nome+' · '+p.total+' m',medal?medalhas[medal]+(record?' · Novo recorde!':''):'Chegada quente demais',
  '<div class="podium"><div><small>Tempo</small><b>'+relogio(r.time)+'</b></div><div><small>Na chegada</small><b>'+temp+' °C</b></div><div><small>Limite</small><b>'+p.limite+' °C</b></div></div>'+
  '<canvas width="900" height="140" id="graph" aria-label="Evolução da temperatura e limite da chegada"></canvas><small>Temperatura do fluido · linha tracejada indica o limite de chegada</small>'+
  '<p>Pico de '+r.peak.toFixed(2).replace('.',',')+' °C. Você usou o turbo por '+r.boost.toFixed(1).replace('.',',')+' s e ventilou por '+r.vent.toFixed(1).replace('.',',')+' s. '+(!medal?'Comece a ventilar antes do último portal. Para esfriar, a potência retirada precisa superar a recebida.':medal<3?'Para buscar ouro, use turbo nas retas e ventile nas curvas. Mantenha o pico até 110 °C.':'Você equilibrou velocidade e resfriamento.')+'</p>'+
  (final?'<p class="good feedback">Quatro medalhas! Pintura Campeão liberada na garagem.</p>':'')+
  '<div class="row"><button id="streetBack" class="secondary">Cidade</button><button id="others" class="secondary">Outras provas</button><button class="primary" id="retry">Correr de novo</button></div>');
 const g=$('graph').getContext('2d'),y=t=>132-(t-30)*122/Math.max(96,r.peak-30);
 g.lineWidth=3;g.strokeStyle='#ffa553';g.setLineDash([9,9]);g.beginPath();g.moveTo(0,y(p.limite));g.lineTo(900,y(p.limite));g.stroke();
 g.strokeStyle='#67ffe2';g.setLineDash([]);g.beginPath();for(let a of r.trace)g.lineTo(900*a[0]/r.time,y(a[4]));g.lineTo(900,y(player.t));g.stroke();
 const at=r.trace.reduce((best,s)=>s[4]>best[4]?s:best,r.trace[0]||[0,0,0,0,75]);
 g.beginPath();g.arc(900*at[0]/r.time,y(at[4]),7,0,Math.PI*2);g.fillStyle='#fff';g.fill();
 if(medal){
  const cc=['','#ed985f','#d7ebff','#ffce54'][medal];
  $('heading').insertAdjacentHTML('afterbegin','<span class="medallion" style="--gold:'+cc+'">★</span>');
 }
 $('close').onclick=$('streetBack').onclick=sairProva;$('others').onclick=()=>{sairProva();seletorProva((r.idx+1)%4)};$('retry').onclick=()=>iniciarProva(r.idx);
}


function guiar(tr){
 const hint=$('routeHint'),pts=tr.points;hint.hidden=true;
 if(race?.retorno){hint.hidden=false;hint.textContent='Retorne à entrada do portal';return}
 if(pts.length<2)return;
 let before=pts[0],meter=0;
 for(let i=1;i<pts.length;i++){
   const n=pts[i],dx=n.x-before.x,dz=n.z-before.z,d=Math.hypot(dx,dz);meter+=d;
   if(d<10){before=n;continue}
   if(meter-d<12&&(-dx*Math.sin(player.yaw)-dz*Math.cos(player.yaw))<-.6*d){
    hint.textContent='Faça o retorno';hint.hidden=false;return;
   }
   if(!pts[i+1])return;
   const after=pts[i+1],nx=after.x-n.x,nz=after.z-n.z;
   if(Math.hypot(nx,nz)>8&&Math.abs(dx*nz-dz*nx)>.3*d*Math.hypot(nx,nz)){
    if(meter<155){
     const right=dx*nz-dz*nx>0;
     hint.innerHTML=icon(right?'right':'left')+(right?'Direita':'Esquerda')+' · '+Math.round(meter)+' m';hint.hidden=false;
    }
    return;
   }
   before=n;
 }
}
function painelCorrida(){
 const r=race,n=r.p.portais[r.index];
 const lado=(player.x-n.x)*n.dirX+(player.z-n.z)*n.dirZ;
 if(lado>=0)r.retorno=true;
 if(lado<=-14)r.retorno=false;
 r.destino=r.retorno?{x:n.x-19*n.dirX,z:n.z-19*n.dirZ}:n;
 $('clock').textContent=relogio(r.time);
 $('pace').textContent='PORTAL '+(r.index+1)+' / '+r.p.portais.length;
 $('counter').hidden=r.count<=0&&r.time>1;
 $('counter').textContent=r.count>0?Math.ceil(r.count):'VAI!';
 $('markerIcon').innerHTML=icon(r.retorno?'left':'flag');
 if(r.rival)duelo.painel();else correrFantasma();
 return rota(player,r.destino);
}
function painelTemperatura(){
 document.body.classList.toggle('foot',walking);
 document.body.classList.toggle('inStation',near);
 document.body.classList.toggle('moving',Math.abs(player.v)>3);
 document.body.classList.toggle('thermic',!walking&&(cooling||boost||player.t>106));
 $('boostKey').classList.toggle('active',boost);$('coolKey').classList.toggle('active',cooling);
 const f=flux||balancoOrla(player.t,player.v,false,false,false,false),d=f.entrada-f.saida;
 $('actTemp').textContent=player.t.toFixed(race?.rival?2:1).replace('.',',')+' °C';
 $('actTemp').style.color=(race?.rival?desafioGT.grau(player.t):player.t)>(race?.p.limite||110)?'#ff9069':'white';
 $('watts').textContent=race?.rival&&race.count>0?'Pronto':(d>0?'+':'')+Math.round(d)+' kW';
 $('watts').style.color=d>0?'#ffc580':'#8adeff';
 $('balanceState').textContent=race?'CHEGADA ATÉ '+race.p.limite+' °C':'POTÊNCIA TÉRMICA LÍQUIDA';
 gradienteFoto();
}

