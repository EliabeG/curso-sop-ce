'use strict';
const paths={
 cafe:'M3 9h14v5a6 6 0 0 1-6 6H9a6 6 0 0 1-6-6zM17 10h2a3 3 0 0 1 0 6h-2M7 6 6 4m6 2-1-3M2 22h18',
 moto:'M8 16a3.5 3.5 0 1 1-7 0 3.5 3.5 0 0 1 7 0zm15 0a3.5 3.5 0 1 1-7 0 3.5 3.5 0 0 1 7 0zM5 16l5-6h6l-4.5 6H5m14 0L15 5h-3M4 9h5l2 6',
 bus:'M5 20h14q2 0 2-4V6q0-4-9-4T3 6v10q0 4 2 4zM4 6h16M4 13h16M12 6v7M7 16h1m8 0h1M6 20v2m12-2v2',
 balloon:'M10 17c-1.5-2.6-5-5.4-5-9a7 7 0 1 1 14 0c0 3.6-3.5 6.4-5 9zM12 1q-6 6-1 16m1-16q6 6 1 16m-3 2h4v3h-4z',
 ir:'M3 8V3h5m8 0h5v5m0 8v5h-5m-8 0H3v-5m4-4a5 5 0 1 0 10 0 5 5 0 1 0-10 0M11 12h2',
 power:'M14 2L5 14h6l-1 8 9-13h-6zM5 4 2 8m20 8-3 4',
 cloud:'M5 18a4 4 0 0 1-1-7.9 7 7 0 0 1 13.6-.9A4.5 4.5 0 1 1 18 18H5ZM18 3l1-1m2 5h2',
 rain:'M5 14a4 4 0 0 1 0-8 6 6 0 0 1 11-1 4.6 4.6 0 1 1 2 9M9 13l-2 5m7-5-3 8m7-5-2 5',
 lock:'M5 11h14v10H5zM8 11V7a4 4 0 0 1 8 0v4m-4 4v2',
 walk:'M15 4a2 2 0 1 1-4 0 2 2 0 1 1 4 0M5 13l2-4 5-1 3 4 4 1m-7-5-2 7 5 2 1 5m-6-7-2 4-4 2',
 car:'M4 10l2-6h12l2 6M3 18v3m18-3v3M2 11h20v7H2zM5 14h2m10 0h2',
 tool:'M14 6a5 5 0 0 0-5.9 6L3 17a2.8 2.8 0 0 0 4 4l5-5a6 6 0 0 0 7.9-7.6L16 12l-4-4 3.7-3.8A6 6 0 0 0 8 12',
 fan:'M12 9c-2-1-3-4-1-6 4-3 7 1 5 4l-2 3m1 2c1-2 4-3 6-1 3 4-1 7-4 5l-3-2m-2 1c2 1 3 4 1 6-4 3-7-1-5-4l2-3m-1-2c-1 2-4 3-6 1-3-4 1-7 4-5l3 2m5 2a3 3 0 1 1-6 0 3 3 0 1 1 6 0',
 snow:'M12 2v20M3 7l18 10M3 17 21 7M9 4l3 3 3-3M9 20l3-3 3 3M3 11l4-2-1-4M21 13l-4 2 1 4M6 19l1-4-4-2M18 5l-1 4 4 2',
 piston:'M4 3h16v7H4zM6 6h12M10 10l-3 8m7-8-3 8M12 19a3 3 0 1 1-6 0 3 3 0 1 1 6 0',
 cable36:'M2 7 22 2M11 5l1 4M8 9h8l4 4v7H4v-7zM4 15h16M12 9v6',
 gauge:'M3 18a10 10 0 1 1 18 0H3zm9-4 5-6m-9 0L7 7m5-2v1M5 12h1m12 0h1',
 bolt:'M14 2 4 14h7l-1 8 10-12h-7z',
 sun:'M17 12a5 5 0 1 1-10 0 5 5 0 1 1 10 0M12 2v2m0 16v2M2 12h2m16 0h2M5 5l1.4 1.4m11.2 11.2L19 19M5 19l1.4-1.4M17.6 6.4 19 5',
 moon:'M21 13A9.1 9.1 0 0 1 11 3a9.1 9.1 0 1 0 10 10Z',
 sound:'M11 4 6 9H3v6h3l5 5zM15 8a6 6 0 0 1 0 8M18 5a10 10 0 0 1 0 14',
 mute:'M11 4 6 9H3v6h3l5 5zM16 9l6 6m0-6-6 6',
 camera:'M3 6h4l2-3h6l2 3h4v14H3ZM16 13a4 4 0 1 1-8 0 4 4 0 1 1 8 0',
 pause:'M7 5h3v14H7zm7 0h3v14h-3z',
 thermo:'M9 14V5a3 3 0 1 1 6 0v9a5 5 0 1 1-6 0m3-6v10m6-12h3m-3 4h2',
 close:'M6 6l12 12M6 18 18 6',check:'M4 12l5 5L20 6',left:'m15 5-7 7 7 7',right:'m9 5 7 7-7 7',down:'m5 9 7 7 7-7',up:'m5 15 7-7 7 7',
 map:'M3 5l6-2 6 2 6-2v16l-6 2-6-2-6 2zM9 3v16m6-14v16',
 flag:'M5 22V3q4-2 8 0t7 0v11q-4 2-8 0t-7 0'
};
function icon(id){return '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="'+paths[id]+'"/></svg>'}
document.querySelectorAll('[data-icon]').forEach(el=>el.innerHTML=icon(el.dataset.icon));
const player={x:2.55,z:172,yaw:0,v:0,t:75,steer:0},keys=new Set(), saveKey='orla-termica-e1-v1';
let active=0,done=[],walking=false,parked=null,stride=0,assisted=false,mode=0,paused=false,drag=null,orbit=0,lift=0,elapsed=0,near=false,muted=true,volume,ac,motor,noticeId,selected=0;
const livre=()=>active===-1,mission=()=>missões[active], D=(a,b)=>Math.hypot(a.x-b.x,a.z-b.z);
try{
 const save=JSON.parse(localStorage.getItem(saveKey)||'{}');
 if(Array.isArray(save.done))done=[...new Set(save.done.filter(n=>Number.isInteger(n)&&missões[n]))];
 if(Number.isInteger(save.active)&&missões[save.active])active=save.active;
 if(save.active===-1&&done.length===missões.length)active=-1;
 if(save.noite)mudarLuz();
 if(save.eco){eco=true;resize()}
}catch{}
function salvar(){
 try{localStorage.setItem(saveKey,JSON.stringify({done,active,noite,eco}))}catch{aviso('Armazenamento indisponível. Progresso apenas nesta sessão.')}
}
function aviso(texto){
 $('notice').textContent=texto;$('notice').hidden=false;
 clearTimeout(noticeId);noticeId=setTimeout(()=>$('notice').hidden=true,3200);
}
function som(){
 if(!ac){
  if(!window.AudioContext){aviso('Áudio não disponível neste navegador.');return}
  ac=new AudioContext();banda=instrumentos();volume=ac.createGain();volume.gain.value=0;volume.connect(ac.destination);
  motor=ac.createOscillator();motor.type='triangle';motor.frequency.value=39;motor.connect(volume);motor.start();
  const filter=ac.createBiquadFilter();filter.type='lowpass';filter.frequency.value=154;
  const second=ac.createOscillator();second.type='sawtooth';second.frequency.value=48;second.detune.value=5;second.connect(filter);filter.connect(volume);second.start();motor.extra=second;timbreGT();
 }
 ac.resume();muted=!muted;if(muted){silenciar();vooLivre.calar()}icons();
}
function bip(win=false){
 if(!ac||muted)return;
 for(let i=0;i<(win?3:1);i++){
  const t=ac.currentTime+i*.095,osc=ac.createOscillator(),g=ac.createGain();
  osc.connect(g);g.connect(ac.destination);osc.frequency.value=[523,659,784][i];g.gain.setValueAtTime(.075,t);g.gain.exponentialRampToValueAtTime(.001,t+.3);osc.start(t);osc.stop(t+.31);
 }
}
function icons(){
 $('sound').innerHTML=icon(muted?'mute':'sound');$('sound').classList.toggle('on',!muted);
 $('walk').innerHTML=icon(walking?'car':'walk');$('walkhint').textContent=walking?'Voltar ao carro':'Sair do carro';
 $('mobile').querySelector('[data-key=KeyW]').setAttribute('aria-label',walking?'Avançar':'Acelerar');
 $('mobile').querySelector('[data-key=KeyS]').setAttribute('aria-label',walking?'Recuar':'Frear e dar ré');
 document.body.classList.toggle('pe91',walking);
 $('movement').textContent=walking?'Caminhar':'Dirigir';$('dash').hidden=walking;
 $('light').innerHTML=icon(noite?'moon':'sun');$('view').innerHTML=icon('camera');
}
function novaRota(idx){
 traco51.cancelar();
 plantao.desativar();
 delete $('taskIcon').dataset.f;
 active=idx;assisted=false;const m=mission();
 zona.visible=!livre();
 if(livre()){
  $('taskIcon').innerHTML=icon('flag');$('label').textContent='Circuito completo';
  $('title').textContent='Exploração livre';$('goal').textContent='Abra o mapa para revisar.';
  salvar();return
 }
 $('taskIcon').innerHTML=$('markerIcon').innerHTML=icon(m.icon);
 $('label').textContent=(done.includes(active)?'Revisão ':'Missão ')+String(active+1).padStart(2,'0')+' / 06';
 $('title').textContent=m.name;$('goal').textContent=m.goal;
 zona.position.set(m.x,.046,m.z);salvar();
}
function nearest(v,arr){return arr.reduce((a,b)=>Math.abs(a-v)<=Math.abs(b-v)?a:b)}
// Caminhos ortogonais possíveis entre as projeções nas ruas da malha.
function rua(p){
 const x=nearest(p.x,roadsX),z=nearest(p.z,roadsZ),vertical=Math.abs(x-p.x)<Math.abs(z-p.z);
 const q=vertical?{x,z:p.z}:{x:p.x,z};
 let nodes=(vertical?roadsZ:roadsX).map(v=>vertical?{x,z:v}:{x:v,z});
 const below=nodes.filter(n=>vertical?n.z<=p.z:n.x<=p.x).at(-1);
 const above=nodes.find(n=>vertical?n.z>=p.z:n.x>=p.x);
 return {vertical,q,nodes:[below,above].filter(Boolean)};
}
function rota(p,m){
 if(!m)return {points:[],dist:0};
 if(typeof plantas56!=='undefined'){
  const via=plantas56.saida(p,m,rotaEixos);
  if(via)return via
 }
 return rotaEixos(p,m)
}
function rotaEixos(p,m){
 const a=rua(p),b=rua(m);
 let best=[],dist=Infinity;
 function test(list){
  let total=0;
  for(let i=1;i<list.length;i++)total+=D(list[i-1],list[i]);
  if(total<dist){best=list;dist=total}
 }
 if(a.vertical===b.vertical&&(a.vertical?a.q.x===b.q.x:a.q.z===b.q.z))test([p,m]);
 for(let n of a.nodes)for(let k of b.nodes){
  test([p,a.q,n,{x:n.x,z:k.z},k,b.q,m]);test([p,a.q,n,{x:k.x,z:n.z},k,b.q,m]);
 }
 const points=[];
 for(const pt of best){
  if(points.length&&D(pt,points.at(-1))<.05)continue;
  if(points.length>1){
   const last=points.at(-1),prev=points.at(-2);
   if(Math.abs(D(prev,last)+D(last,pt)-D(prev,pt))<.04)points.pop();
  }
  points.push(pt);
 }
 return {points,dist};
}
const zona=group(),mar=flat(0x36ffd5,{transparent:true,opacity:.83,side:T.DoubleSide,depthWrite:false});
for(const r of [4.8,5.24]){
 const ring=mesh(new T.RingGeometry(r-.14,r,72),mar,0,0,0,zona,false);ring.rotation.x=-PI/2;
}
const beam=mesh(new T.CylinderGeometry(5.1,5.1,.47,60,1,true),flat(0x4affdf,{transparent:true,opacity:.24,side:T.DoubleSide,depthWrite:false}),0,.25,0,zona,false);
const arrows=[];
for(let i=0;i<10;i++){
 const g=group(),mat=flat(0x62ffe1,{transparent:true,opacity:.71,depthWrite:false});
 for(let s of [-1,1])box(g,mat,.34*s,0,0,.91,.012,.129,0,-s*.72).castShadow=false;
 arrows.push(g);
}
function indicacao(track){
 const postal=motoOrla.destino||plantao.destino()||postalOrla.destino()||track.mural51;
 if(!postal&&!race&&!resgate.ativo&&!festival.ativo&&livre()){$('marker').hidden=true;arrows.forEach(a=>a.visible=false);return}
 const m=postal||(race?race.destino:resgate.ativo?resgate.destino():festival.ativo?festival.destino():mission()),d=track.dist,pom=V(m.x,race?5.65:1.9,m.z),visible=pom.clone().applyMatrix4(camera.matrixWorldInverse).z<0;
 const screen=pom.project(camera),marker=$('marker');
 let x=screen.x,y=screen.y;
 if(!visible||Math.abs(x)>.86){
   x=Math.sign(visible?x:-x)*.86;y=0;
 }
 marker.style.left=clamp(50+x*50,8,92)+'%';
 marker.style.top=clamp(50-y*50,innerWidth<740?35:29,62)+'%';
 marker.hidden=near||!!(race&&(race.count>0||d<18));
 $('distance').textContent=(!visible||Math.abs(screen.x)>.86?(x<0?'‹ ':'› '):'')+Math.round(d)+' m';
 mar.opacity=.68+.25*Math.sin(elapsed*3);
 if(volta27.pista(track,m))return;
 const pts=track.points;
 for(let i=0;i<arrows.length;i++){
  const g=arrows[i];g.visible=false;
  let offset=7+i*6+elapsed*2.2%6;
  if(offset>track.dist-5||near)continue;
  for(let j=1;j<pts.length;j++){
   const a=pts[j-1],b=pts[j],seg=D(a,b);
   if(offset>seg){offset-=seg;continue}
   const k=offset/seg;let px=mix(a.x,b.x,k),pz=mix(a.z,b.z,k);
   if(a.x===b.x&&roadsX.includes(a.x))px+=Math.sign(a.z-b.z)*2.55;
   else if(a.z===b.z&&roadsZ.includes(a.z))pz+=Math.sign(b.x-a.x)*2.55;
   const piso=track.saida56?plantas56.cota(px,pz):0;
   g.visible=true;g.position.set(px,.052+piso,pz);g.rotation.y=Math.atan2(a.x-b.x,a.z-b.z);
   g.children[0].material.opacity=.87-i*.061;break;
  }
 }
}
function mapaCanvas(canvas,full,track){
 if(!full&&canvas===$('radar')&&volta27.trilha())return radar27.desenhar(canvas,track,plantao.destino()||track.mural51||mission()||null);
 const ctx=canvas.getContext('2d'),w=canvas.width,h=canvas.height,cx=full?-174:player.x,cz=full?0:player.z;
 const zoom=full?h/707:w/203,rot=full?0:player.yaw;
 ctx.clearRect(0,0,w,h);ctx.save();ctx.translate(w/2,h/2);ctx.scale(zoom,zoom);ctx.rotate(rot);ctx.translate(-cx,-cz);
 function rect(x,z,dx,dz,c){ctx.fillStyle=c;ctx.fillRect(x,z,dx,dz)}
 function dot(x,z,r,c){ctx.fillStyle=c;ctx.beginPath();ctx.arc(x,z,r,0,TAU);ctx.fill()}
 rect(-1200,-1200,2400,2400,'#234f67');rect(-428,-328,475,656,'#273443');rect(17,-328,30,656,'#ab9673');
 rect(9,-316,11,632,'#456451');rect(18,-114,39,42,'#677681');rect(53,-131,31,78,'#8c99a1');
 if(!race&&!festival.ativo&&!resgate.ativo){
  rect(19,273,86,4,'#977865');rect(102,233,40,44,'#977865');dot(115,265,full?11:4,'#ff8465')
 }
 if(!race&&!festival.ativo&&!resgate.ativo)dot(69,-92,full?10:4,'#ffae61');
 feiraOrla.marcar(dot,full);
 plantas56.mini(ctx);
 ctx.lineJoin='round';ctx.lineCap='round';ctx.beginPath();
 track.points.forEach((p,i)=>i?ctx.lineTo(p.x,p.z):ctx.moveTo(p.x,p.z));
 ctx.strokeStyle='#0a3648';ctx.lineWidth=full?9:6.5;ctx.stroke();ctx.strokeStyle='#56ffe0';ctx.lineWidth=full?5:3.55;ctx.stroke();
 const current=track.mural51?-1:full?(track.plantao?-1:selected):active;
 (motoOrla.ativa?[]:race?[race.destino]:resgate.ativo?[resgate.destino()]:festival.ativo?[festival.destino()]:missões).forEach((m,i)=>{
  const r=full?17:7;
  dot(m.x,m.z,r+2,'#0d2335');dot(m.x,m.z,r,resgate.ativo||festival.ativo||current===i?'#63ffe2':done.includes(i)?'#a1d6ac':'#e9f1f5');
  ctx.save();ctx.translate(m.x,m.z);ctx.rotate(-rot);ctx.fillStyle='#122634';ctx.font='bold '+(full?20:9)+'px Arial';ctx.textAlign='center';ctx.textBaseline='middle';
  ctx.fillText(String(race?race.index+1:resgate.ativo?resgate.estado.etapa+1:festival.ativo?'◆':i+1),0,.6);ctx.restore();
 });
 if(track.mural51){const d=track.mural51;dot(d.x,d.z,9,'#102636');dot(d.x,d.z,7,'#63ffe2');dot(d.x,d.z,3,'#102636')}
 if(race?.rival){const a=race.rival;dot(a.x,a.z,5.7,'#101828');dot(a.x,a.z,4.65,a.perfil.cor)}
 if((!full||track.plantao)&&(motoOrla.destino||plantao.destino())){const d=motoOrla.destino||plantao.destino();dot(d.x,d.z,full?17:9,'#102636');dot(d.x,d.z,full?14:7,'#ffbf54');dot(d.x,d.z,full?6:3,'#102636')}
 if(walking){dot(parked.x,parked.z,full?11:4,'#ffbd33')}
 ctx.save();ctx.translate(player.x,player.z);ctx.rotate(-player.yaw+.0001);
 const size=full?1.55:1.06;ctx.scale(size,size);
 ctx.beginPath();ctx.moveTo(0,-10);ctx.lineTo(7.3,7.3);ctx.lineTo(0,4.2);ctx.lineTo(-7.3,7.3);ctx.closePath();ctx.strokeStyle='#07111f';ctx.lineWidth=2.7;ctx.stroke();ctx.fillStyle='#fff';ctx.fill();
 ctx.restore();ctx.restore();
 const nX=full?43:w/2+Math.sin(rot)*(w/2-34),nY=full?48:h/2-Math.cos(rot)*(h/2-34);
 dot(nX,nY,full?24:21,'#0c1c2a');ctx.fillStyle='white';ctx.textAlign='center';ctx.textBaseline='middle';ctx.font='bold 25px Arial';ctx.fillText('N',nX,nY);
}
function mostrador(){
 const c=$('dial').getContext('2d'),speed=Math.abs(Math.round(player.v*3.6)),temp=Math.round(player.t);
 c.clearRect(0,0,500,500);
 function arco(r,start,end,color,stroke){
  c.beginPath();c.arc(250,250,r,start,end);c.strokeStyle=color;c.lineWidth=stroke;c.stroke();
 }
 const start=PI*.788,end=PI*2.212;
 arco(216,start,end,'#07132280',14);arco(216,start,end,'#d8e4f48a',5);
 arco(216,start+(end-start)*.84,end,'#ff8257',7);
 for(let i=0;i<=70;i++){
  const a=start+i/70*(end-start),b=i%5===0?174:190;
  c.beginPath();c.moveTo(250+b*Math.cos(a),250+b*Math.sin(a));c.lineTo(250+204*Math.cos(a),250+204*Math.sin(a));
  c.strokeStyle=i>=60?'#ff976a':i%5===0?'white':'#ddddddbd';c.lineWidth=i%5===0?5:2;c.stroke();
 }
 c.lineCap='round';arco(216,start,start+(end-start)*Math.min(1,.035+speed/150),'#63ffe0',10);
 const s=String(speed);$('speed').innerHTML='<i>'+'0'.repeat(3-s.length)+'</i>'+s;
 $('gear').textContent=speed<1?'N':player.v<0?'R':1+Math.floor(speed/26);
 $('degrees').textContent=(resgate.ativo?'Motor ':'')+(race?.rival?player.t.toFixed(2).replace('.',','):temp)+' °C';$('fill').style.width=clamp((temp-30)/.91,0,100)+'%';
 $('temp').style.setProperty('--heat',temp>108?'#ff7753':temp>=95?'#ffcb6c':'var(--a)');
 const r=rua(player);
 $('street').textContent=plantas56.rua(player)||(r.vertical?['Av. Oeste','Av. dos Ventos','Av. Central','Av. das Dunas','Av. Beira-Mar'][roadsX.indexOf(r.q.x)]:
 ['Av. do Norte','Rua do Mercado','Rua do Píer','Av. da República','Av. da Usina','Rua do Sol','Av. Sul'][roadsZ.indexOf(r.q.z)]);
 $('district').textContent=player.x>-65?(player.z>0?'Praia do Sol':'Marina Azul'):player.x< -285?'Aeroporto':player.z>185?'Jardim Solar':player.z>50?'Vale Industrial':'Centro';
}


// Painéis pausam a cidade para permitir cálculos sem limite de tempo.
const panel=$('panel'),content=$('content');
// Uma tecla pode estar apoiada no teclado e em mais de um dedo.
const fisicas63=new Set(),dedos63=new Map();
// Exploração. As opções não mexem no perfil de estudo, nas provas ou nos tempos de corrida.
const comandos90=(()=>{
 const pista='orla.controles.1',porta=new Set();
 const direcao=new Set(['KeyW','KeyA','KeyS','KeyD','ArrowUp','ArrowDown','ArrowLeft','ArrowRight']);
 const padrao={ganho:100,inverter:false,leve:false};
 let op={...padrao},espera=0,travando=false,inicioLock=null,mx=0,my=0;
 try{
   const v=JSON.parse(localStorage.getItem(pista)||'null');
   if(v&&Number.isInteger(v.ganho)&&v.ganho>=35&&v.ganho<=200)
      op={ganho:v.ganho,inverter:v.inverter===true,leve:v.leve===true}
 }catch{}
 function guardar(){
   try{localStorage.setItem(pista,JSON.stringify(op))}
   catch{aviso('Os ajustes valem apenas nesta sessão.')}
 }
 function painel(){
   abrir('Exploração  /  Controles','Movimento e câmera',
     '<style>#op90{display:grid;gap:14px;margin:16px 0;color:inherit;font-size:14px;text-align:left}#op90 label{display:flex;align-items:center;gap:10px;cursor:pointer}#op90 input{accent-color:#28ddc9}#op90 input[type=range]{width:100%;margin:0;cursor:pointer;height:24px}#op90 input[type=checkbox]{width:19px;height:19px;min-width:19px;margin:0}#op90 output{margin-left:auto;font-variant-numeric:tabular-nums;font-weight:700}#op90 p{font-size:13px;margin:0;line-height:1.6}#op90 kbd{white-space:nowrap}</style>'+
     '<div id="op90"><div><label for="ganho90">Sensibilidade do mouse e do toque <output id="valor90" for="ganho90"></output></label>'+
     '<input type="range" id="ganho90" min="35" max="200" step="5"></div>'+
     '<label><input type="checkbox" id="inv90">Inverter o movimento vertical da câmera</label>'+
     '<label><input type="checkbox" id="leve90">Reduzir o balanço da câmera ao dirigir</label>'+
     '<label><input type="checkbox" id="ligar91">Usar controle no jogo (permanece ativo nestes ajustes)</label>'+
     '<details><summary style="cursor:pointer;font-weight:700">Comandos do controle</summary><p>Analógico esquerdo move ou dirige. Analógico direito olha. Pressione o direito para centralizar. A corre ou ativa turbo. Y entra e sai do carro. X interage. RB troca a câmera. LB ventila.</p><p>RT acelera, LT freia e engata a ré. B aciona o freio de mão. Menu pausa, View abre o mapa e ↑ abre o Plantão. Nos painéis, use o direcional, A para escolher e B para voltar. O navegador precisa reconhecer o mapeamento padrão. Nomes de botões do Xbox. Solte os comandos para retomar.</p></details>'+
     '<p><b>A pé</b> · Use WASD ou as setas para andar. Corra com Shift. Arraste para olhar ou segure Q e use A e D para girar. No computador, dê dois cliques na cena para olhar só com o mouse. Esc libera o cursor.</p>'+
     '<p><b>No carro</b> · Acelere com W. Segure S para frear e depois engatar a ré. Para parar sem dar ré, use Espaço. Arraste para olhar e solte para voltar à frente.</p>'+
     '<p><b>Atalhos</b> · C muda a vista. Home centraliza. F entra e sai do carro. E interage. M abre o mapa. K abre o Plantão SOP-CE.</p></div>'+
     '<div class="row"><button class="secondary" id="normal90">Restaurar padrão</button><button class="primary" id="jogar90">Continuar</button></div>');
   const g=$('ganho90'),i=$('inv90'),l=$('leve90'),v=$('valor90');
   const mostrar=()=>{g.value=op.ganho;v.value=op.ganho+'%';i.checked=op.inverter;l.checked=op.leve};
   g.oninput=()=>{op.ganho=Number(g.value);v.value=op.ganho+'%';guardar()};
   i.onchange=()=>{op.inverter=i.checked;guardar()};
   l.onchange=()=>{op.leve=l.checked;guardar()};
   $('normal90').onclick=()=>{op={...padrao};mostrar();guardar()};
   $('jogar90').onclick=fechar;mostrar();controle91.opcao()
 }
 function limparEntrada(){
   if(drag)soltar();
   espera=mx=my=0;porta.clear();travando=false;inicioLock=null;
   if(document.pointerLockElement===$('city'))document.exitPointerLock?.()
 }
 function teclaPorta(e){
   if(e.code==='Escape'){porta.clear();embarque56.encerrar()}
   else if(!e.repeat&&direcao.has(e.code))porta.add(e.code);
   e.preventDefault()
 }
 function concluir(){
   const held=Array.from(porta);limpar();
   for(const k of held){fisicas63.add(k);keys.add(k)}
 }
 function emJogo(){
   return !paused&&!intro&&!showroom&&!photoTime&&!embarque56.ativo&&!rastro.ativo&&!vooLivre.ativo&&
     !postalOrla.ativo&&!race&&impactos83.comum()
 }
 function centralizar(){
   if(!emJogo())return;
   if(livrePe63()){player.yaw+=corpo63;corpo63=0}
   desvio63=orbit=lift=mx=my=0;drag=null;cameraYaw=player.yaw;circulacao56.soltarCamera()
 }
 function mover(dx,dy,toque){
   const k=(toque?clamp(3.7/innerWidth,.0045,.008):.0045)*op.ganho*.01;
   const y=dy*k*(op.inverter?-1:1);
   if(livrePe63()){
     // Em terceira pessoa a lente orbita sem torcer o corpo no lugar.
     if(mode!==2)corpo63=Math.atan2(Math.sin(corpo63+dx*k),Math.cos(corpo63+dx*k));
     player.yaw-=dx*k;
     lift=clamp(lift+y*(mode===2?1.8:2.04),mode===2?-1.98:-1.62,mode===2?2.08:2.9)
   }else{
     orbit-=dx*k;
     if(mode===3)orbit=clamp(orbit,-.94,.94);
     if(mode===2)orbit=clamp(orbit,-1.25,1.25);
     lift=mode>=2?clamp(lift+y*.79,mode===3?-.29:-.39,mode===3?.33:.48):clamp(lift+y*2.25,-1.28,5)
   }
 }
 function soltar(){
   if(!walking&&mode<2)orbit=Math.atan2(Math.sin(orbit),Math.cos(orbit))
 }
 // Em baixa velocidade o amortecimento antigo ainda fazia o carro virar
 // depois de soltar A/D. A entrada continua progressiva, a volta é mais rápida.
 function resposta(steer,turn){
   return !walking&&impactos83.comum()&&steer*turn<=0&&steer!==0?16:7.8
 }
 function frear(vi,v,gas,hand,dt){
   if(!impactos83.comum()||hand||gas!==-1){espera=0;return v}
   if(vi>0&&v<=0){espera=.20;return 0}
   if(vi!==0)espera=0;
   if(espera>1e-7){espera=Math.max(0,espera-dt);return 0}
   return v
 }
 const canvas=$('city');
 function falha(){travando=false;aviso('Mouse livre indisponível. Arraste para olhar.')}
 canvas.addEventListener('dblclick',e=>{
   if(e.button||!livrePe63()||!emJogo()||travando||document.pointerLockElement||e.pointerType==='touch')return;
   if(!canvas.requestPointerLock)return falha();
   drag=null;mx=my=0;travando=true;
   try{canvas.requestPointerLock()?.catch(()=>{if(travando)falha()})}catch{falha()}
 });
 document.addEventListener('pointerlockerror',()=>{if(travando)falha()});
 document.addEventListener('pointerlockchange',()=>{
   const pediu=travando;travando=false;mx=my=0;
   if(document.pointerLockElement!==canvas)return;
   if(!pediu||!livrePe63()||!emJogo())return document.exitPointerLock();
   inicioLock=performance.now();
   aviso('Mouse livre · Esc libera o cursor')
 });
 document.addEventListener('mousemove',e=>{
   if(travando||document.pointerLockElement!==canvas)return;
   if(!livrePe63()||!emJogo())return document.exitPointerLock();
   // Alguns navegadores devolvem a diferença até (0,0) ao capturar o
   // cursor. O deslocamento inicial do sistema não é um gesto de olhar.
   if(inicioLock!=null){
     const pulso=performance.now()-inicioLock;
     if(pulso<95&&(Math.abs(e.movementX)>.28*innerWidth||Math.abs(e.movementY)>.28*innerHeight))return;
     if(pulso>95||e.movementX||e.movementY)inicioLock=null
   }
   mx+=e.movementX;my+=e.movementY
 });
 // Aplicar o giro uma vez, antes de interpretar WASD. Um par de movimentos
 // opostos no mesmo passo se cancela antes do limite vertical da câmera.
 function lerMouse(){
   if(!mx&&!my)return;
   const x=mx,y=my;mx=my=0;
   if(document.pointerLockElement===canvas&&livrePe63()&&emJogo())mover(x,y,false)
 }
 canvas.addEventListener('contextmenu',e=>{if(emJogo())e.preventDefault()});
 return {painel,lerMouse,limparEntrada,teclaPorta,concluir,centralizar,soltar,resposta,frear,mover,emJogo,
   get leve(){return op.leve},get espera(){return espera>1e-7},
   soltarTecla(k){porta.delete(k);if((k==='KeyS'||k==='ArrowDown')&&!keys.has('KeyS')&&!keys.has('ArrowDown'))espera=0}}
})();
// Controle padrão W3C. O navegador fornece a disposição, sem usar nome,
// fabricante ou identificadores persistentes. Nunca injetar teclas no jogo.
const controle91=(()=>{
 const morto=.16,nenhum={x:0,y:0},neutro=()=>({esq:nenhum,dir:nenhum,rt:0,lt:0,a:false,b:false,lb:false});
 let sinal=neutro(),slot=-1,anterior=0,armado=false,bordas=0,ativa=false,fora=false;
 let estado='',proxima=0,ultimo=-1,realce=null,visivel=false;
 let usaPad=true;
 try{usaPad=localStorage.getItem('orla.controle.1')!=='off'}catch{}
 function zona(x,y){
   if(!Number.isFinite(x)||!Number.isFinite(y))return nenhum;
   const d=Math.hypot(x,y);
   if(d<=morto)return nenhum;
   const f=Math.min(1,(d-morto)/(1-morto))/d;
   return {x:x*f,y:y*f}
 }
 function mostrar(v){
   if(visivel===v)return;
   visivel=v;document.body.classList.toggle('pad91',v);
   if(!v)apagar()
 }
 function apagar(){
   if(realce){realce.classList.remove('foco91');realce=null}
 }
 function cancelar(){
   if(sinal.dir!==nenhum&&!drag)comandos90.soltar();
   sinal=neutro();bordas=0;armado=false;ativa=false;ultimo=-1;
   apagar()
 }
 function desligar(){
   if($('teclas91'))$('teclas91').remove();
   cancelar();slot=-1;anterior=0;estado='';mostrar(false)
 }
 addEventListener('blur',()=>{fora=true;desligar()});
 addEventListener('focus',()=>{fora=false});
 addEventListener('gamepaddisconnected',e=>{if(e.gamepad.index===slot)desligar()});
 document.addEventListener('visibilitychange',()=>{if(document.hidden)desligar()});
 const outro=()=>mostrar(false);
 document.addEventListener('keydown',outro,true);
 document.addEventListener('pointerdown',outro,true);
 function ler(now){
   ativa=false;
   if((!usaPad&&!(panel.open&&$('ligar91')))||fora||document.hidden||typeof navigator.getGamepads!=='function'){
     if(slot>=0)desligar();return
   }
   let lista;
   try{lista=navigator.getGamepads()}catch{if(slot>=0)desligar();return}
   let p=null;
   for(const a of lista||[]){
     if(!a||!a.connected||a.mapping!=='standard'||a.buttons.length<16||a.axes.length<4)continue;
     if(!p||a.index===slot||slot===-1&&a.buttons.some(b=>b.pressed))p=a;
     if(a.index===slot)break
   }
   if(!p){if(slot>=0)desligar();return}
   if(slot!==p.index){desligar();slot=p.index}
   const esq=zona(p.axes[0],p.axes[1]),dir=zona(p.axes[2],p.axes[3]);
   const valor=i=>{const b=p.buttons[i];return Number.isFinite(b?.value)?clamp(b.value,0,1):0};
   const rt=clamp((valor(7)-.055)/.945,0,1),lt=clamp((valor(6)-.055)/.945,0,1);
   let mask=0;
   for(let i=0;i<16;i++)if(p.buttons[i]?.pressed||valor(i)>.55)mask|=1<<i;
   const livre=esq===nenhum&&dir===nenhum&&!rt&&!lt&&!mask;
   const contexto=$('r30Outros').open?'outros':panel.open&&paused?'menu':central30.ativa?'chamado':intro&&!$('home').hidden?'capa':embarque56.ativo?'porta':'rua';
   if(contexto!==estado){cancelar();estado=contexto}
   bordas=mask&~anterior;anterior=mask;
   if(!armado){armado=livre;bordas=0;return}
   if(!livre)mostrar(true);
   if(estado==='outros'){
     if(bordas&2)radar49.voltar();
     else if(visivel)navegar($('r30Outros'),esq,mask,now);
     return
   }
   if(estado==='menu'||estado==='capa'){
     if(visivel)navegar(estado==='menu'?panel:$('home'),esq,mask,now);
     return
   }
   if(estado==='chamado'){
     if(bordas&5)$('r30Ir').click();
     else if(bordas&2)central30.fim();
     return
   }
   if(estado!=='rua')return;
   if(sinal.dir!==nenhum&&dir===nenhum&&!drag)comandos90.soltar();
   sinal={esq,dir,rt,lt,a:!!(mask&1),b:!!(mask&2),lb:!!(mask&16)}
 }
 function foco(el){
   apagar();if(!el)return;
   realce=el.closest('.sChoices label')||el;
   realce.classList.add('foco91');
   el.focus({preventScroll:true});realce.scrollIntoView({block:'nearest',inline:'nearest',behavior:'instant'})
 }
 function fecharTeclas(){
   $('teclas91')?.remove();
   if($('value')&&panel.open)foco($('value'))
 }
 function teclado(el){
   if($('teclas91'))return;
   const grid=document.createElement('div');
   grid.id='teclas91';grid.setAttribute('role','group');grid.setAttribute('aria-label','Digitar resposta');
   const botoes=['7','8','9','⌫','4','5','6','±','1','2','3',',','Voltar','0','Limpar','Enviar'];
   for(const key of botoes){
     const b=document.createElement('button');b.type='button';
     b.textContent=key;
     if(key==='⌫')b.setAttribute('aria-label','Apagar último dígito');
     if(key==='±')b.setAttribute('aria-label','Trocar sinal');
     b.onclick=()=>{
        if(key==='Voltar')return fecharTeclas();
        if(key==='Enviar'){fecharTeclas();el.form?.requestSubmit();return}
        let v=el.value;
        if(key==='⌫')v=v.slice(0,-1);
        else if(key==='Limpar')v='';
        else if(key==='±')v=v.startsWith('-')?v.slice(1):'-'+v;
        else if(key===','){if(!/[,.]/.test(v))v+=(v===''||v==='-'?'0':'')+','}
        else v+=key;
        if(v.length<=el.maxLength||el.maxLength<0){
          el.value=v;el.dispatchEvent(new Event('input',{bubbles:true}))
        }
     };
     grid.append(b)
   }
   el.closest('label').after(grid);foco(grid.firstElementChild);
   grid.scrollIntoView({block:'nearest',behavior:'instant'})
 }
 function pausa(){
   const conteudo=$('content'),cab=conteudo.querySelector('header');
   const box=document.createElement('div');
   box.id='pausa91';
   const atalhos=document.createElement('div');atalhos.className='atalhos91';
   const grupo=document.createElement('details');grupo.className='mais91';
   grupo.innerHTML='<summary>Atividades, ajustes e créditos</summary>';
   for(const [id,titulo] of [['back','Continuar'],['config90','Controles e câmera'],['menuMap','Mapa'],['pauseSop','Plantão SOP-CE']]){
     const el=$(id);el.textContent=titulo;atalhos.append(el)
   }
   const guia=document.createElement('div');guia.className='guia91';
   const aPe=walking;
   const itens=[
     aPe?['WASD','LS','Andar']:['W / S','RT / LT','Acelerar e frear'],
     ['F','Y',aPe?'Entrar no carro':'Sair do carro'],
     aPe?['Shift','A','Correr']:['A / D','LS','Virar'],
     ['E','X','Interagir'],
     aPe?['Arrastar','RS','Olhar']:['Espaço','B','Freio de mão'],
     ['C','RB','Trocar câmera'],
     aPe?['Home','R3','Centralizar']:['Shift','A','Turbo'],
     ['K','↑','Plantão SOP-CE']
   ];
   if(!aPe)itens.push(['Q','LB','Ventilar o motor'],['Arrastar','RS','Olhar']);
   for(const [tecla,botao,texto] of itens){
     const linha=document.createElement('div');
     linha.innerHTML='<kbd>'+tecla+'</kbd><kbd>'+botao+'</kbd><span>'+texto+'</span>';guia.append(linha)
   }
   const dica=document.createElement('p');dica.className='dica91';
   dica.innerHTML='<span>'+(aPe?'Dois cliques ativam o mouse livre. Esc libera o cursor.':'Mantenha S para dar ré. Home centraliza a câmera.')+'</span><span>Direcional para navegar · A para escolher · B para voltar</span>';
   const praia=$('visita78')?.parentElement;
   for(const n of Array.from(conteudo.children))if(n!==cab&&n.id!=='visita78'){
     if(n.classList.contains('row')&&!n.childElementCount)n.remove();
     else grupo.append(n)
   }
   box.append(atalhos,guia,dica);
   if(praia)box.append(praia);
   box.append(grupo);conteudo.append(box);
   panel.scrollTop=0
 }
 function navegar(raiz,stick,mask,agora){
   const menu=raiz===panel;
   const grid=menu&&$('teclas91');
   if(grid&&bordas&2){fecharTeclas();armado=false;return}
   if(menu&&bordas&((1<<9)|2)){
      if(typeof panel.requestClose==='function')panel.requestClose();
      else $('close')?.click();
      cancelar();return
   }
   if(!menu&&bordas&2){if(!$('r30Outros').hidden)$('r30Voltar').click();return}
   const d=mask&4096?12:mask&8192?13:mask&16384?14:mask&32768?15:
      Math.max(Math.abs(stick.x),Math.abs(stick.y))<.55?-1:
      Math.abs(stick.x)>Math.abs(stick.y)?(stick.x<0?14:15):stick.y<0?12:13;
   const mover=d>=0&&(d!==ultimo||agora>=proxima);
   if(mover)proxima=agora+(d===ultimo?150:410);
   ultimo=d;
   if(grid){
     const itens=Array.from(grid.children),n=Math.max(0,itens.indexOf(document.activeElement));
     let pos=n;
     if(mover)pos=d<14?(n+(d===12?-4:4)+16)%16:4*Math.floor(n/4)+(n+(d===14?3:1))%4;
     if(mover||!realce)foco(itens[pos]);
     if(bordas&1){itens[pos].click();armado=false;ultimo=-1}
     return
   }
   if(!mover&&!(bordas&1)&&realce?.isConnected&&raiz.contains(realce))return;
   const itens=Array.from(raiz.querySelectorAll('button,input:not([type=hidden]),select,summary,a[href],[tabindex="0"]'))
    .filter(b=>!b.disabled&&!b.closest('[inert],[hidden],[aria-hidden="true"]')&&b.getClientRects().length&&getComputedStyle(b).visibility==='visible');
   if(!itens.length)return;
   let el=document.activeElement,idx=itens.indexOf(el);
   if(idx<0||!realce&&el.id==='close'){
      const pref=menu?['back','jogar90','next','value','sResume']:['r30Aceitar','enter','quiet'];
      el=pref.map(k=>$(k)).find(a=>itens.includes(a))||itens.find(e=>e.id!=='close')||itens[0];
      idx=itens.indexOf(el)
   }
   if(mover){
     const inc=d===13||d===15?1:-1;
     if(d>=14&&(el.type==='range'||el.type==='number'||el.tagName==='SELECT')){
       if(el.tagName==='SELECT')el.selectedIndex=clamp(el.selectedIndex+inc,0,el.options.length-1);
       else if(inc>0)el.stepUp();else el.stepDown();
       for(const e of ['input','change'])el.dispatchEvent(new Event(e,{bubbles:true}))
      }else if(el.closest('.atalhos91')){
       const grade=Array.from(el.parentElement.children),i=grade.indexOf(el);
       if(d>=14)el=grade[i^1];
       else if(i+2*inc>=0&&i+2*inc<4)el=grade[i+2*inc];
       else el=inc>0?itens[(itens.indexOf(grade[3])+1)%itens.length]:itens[(itens.indexOf(grade[0])-1+itens.length)%itens.length]
     }else el=itens[(idx+inc+itens.length)%itens.length]
   }
   foco(el);
   if(bordas&1){
      if(el.id==='value'&&el.form?.id==='response'){teclado(el);armado=false;ultimo=-1;return}
      else if(el.tagName==='INPUT'&&['text','number'].includes(el.type))el.form?.requestSubmit();
      else el.click();
      apagar();armado=false;ultimo=-1
   }
 }
 function rua(){
   ativa=slot>=0&&armado&&estado==='rua'&&comandos90.emJogo();
   if(!ativa)return false;
   const b=bordas;
   if(b&512)ajuda();
   else if(b&256)mapa();
   else if(b&4096)plantao.central();
   else if(b&8)usarPorta56();
   else if(b&4)interagir();
   else if(b&32)cameraNova();
   else if(b&2048)comandos90.centralizar();
   else return false;
   if(paused||embarque56.ativo||central30.ativa||intro){cancelar();return true}
   return false
 }
 function olhar(dt){
   if(!ativa||sinal.dir===nenhum||drag||!comandos90.emJogo())return;
   const {x,y}=sinal.dir;
   // O mesmo ajuste de ganho e inversão vale para todos os dispositivos.
   comandos90.mover(x*(.56+.44*Math.abs(x))*dt*575,y*dt*(walking?302:360),false)
 }
 function opcao(){
   const el=$('ligar91');
   el.checked=usaPad;
   el.onchange=()=>{
      usaPad=el.checked;cancelar();
      try{localStorage.setItem('orla.controle.1',usaPad?'on':'off')}catch{}
   }
 }
 const estilo=document.createElement('style');
 estilo.textContent=`
 #teclas91{margin:14px auto;max-width:370px;display:grid;grid-template-columns:repeat(4,1fr);gap:8px}
 #teclas91 button{display:grid;place-items:center;background:#233648;color:#f7fafc;font-size:18px;font-weight:650;border:1px solid #ffffff14;min-height:39px;border-radius:9px;padding:4px}
 #teclas91 button:nth-child(4n){color:#71f2de}
 #teclas91 button:nth-child(n+13):not(:nth-child(14)){font-size:14px}
 #teclas91 button:last-child{color:#112630;background:#62efdb}
 #teclas91 button:hover{border-color:#72e8e1}
 #panel:has(#pausa91):before{display:none}
 #pausa91 .atalhos91{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:10px;margin:16px 0}
 #pausa91 #pauseSop{background:#183b42;color:#77f3e2;border:1px solid #38847e}
 .guia91{padding:16px;background:#0a1726;border:1px solid #ffffff15;border-radius:14px;display:grid;grid-template-columns:1fr 1fr;gap:13px 18px;font-size:15px;color:#f2f5f8}
 .guia91>div{display:flex;align-items:center;gap:10px}
 .guia91 kbd{min-width:68px;border-radius:6px;font-size:12px;font-weight:700;background:#1f3245;color:#eaf5fa;border-color:#3d5164;text-align:center}
 body.pad91 .guia91 kbd{min-width:53px;color:#8dfce4;border-color:#336969;background:#14333e}
 body:not(.pad91) .guia91 kbd:nth-child(2),.pad91 .guia91 kbd:first-child,body:not(.pad91) .dica91 span+span,.pad91 .dica91 span:first-child{display:none}
 #pausa91 .dica91{margin:12px 0;font-size:14px;color:#b0c7d7}
 .mais91>summary{padding:14px 0;font-weight:600;color:#b8cbd4;cursor:pointer}
 .mais91{margin-top:14px;border-top:1px solid #ffffff1e}
 @media(max-width:540px){.guia91{grid-template-columns:1fr;gap:10px}.guia91>div{min-height:24px}#pausa91 .atalhos91 button{font-size:14px;padding:9px}}
 .foco91{outline:3px solid #54f2d1!important;outline-offset:2px!important;box-shadow:0 0 0 6px #0a2435bd!important;scroll-margin:12px}
 .pad91 #controls>span:first-child{display:none}
 .pad91 #controls:before{content:"RT / LT  Pedais   ·   LS  Direção";font-weight:600}
 .pad91.pe91 #controls:before{content:"LS  Andar   ·   A  Correr   ·   RS  Olhar"}
 .pad91 #controls kbd,.pad91 #driveTools kbd,.pad91 #interact kbd{font-size:0}
 .pad91 #controls kbd:before,.pad91 #driveTools kbd:before,.pad91 #interact kbd:before{font-size:12px;padding:0 2px}
 .pad91 #leave kbd:before{content:"Y"}
 .pad91 #mapButton kbd:before{content:"View"}
 .pad91 #helpButton kbd:before{content:"Menu"}
 .pad91 #interact kbd:before{content:"X"}
 .pad91 #coolKey kbd:before{content:"LB"}
 .pad91 #boostKey kbd:before{content:"A"}
 .pad91 #panel:before{content:"✥  Navegar     ·     A  Confirmar     ·     B  Voltar";display:block;letter-spacing:.02em;font-size:12px;color:#7cebdc;margin:0 0 11px;white-space:pre-wrap}
 .pad91 #op90{gap:10px}
 .pad91 #r30Ir kbd,.pad91 #r30Aceitar kbd{font-size:0}
 .pad91 #r30Ir kbd:before,.pad91 #r30Aceitar kbd:before{content:"A";font-size:13px}
 @media(max-width:940px){.pad91 #controls:before{content:"RT / LT  Pedais"}.pad91.pe91 #controls:before{content:"LS  Andar"}}
 `;document.head.append(estilo);
 return {ler,rua,olhar,opcao,pausa,cancelar,get entrada(){return ativa?sinal:null},get gira(){return ativa&&sinal.dir!==nenhum}}
})();
function soltar63(code){
 if(fisicas63.has(code))return;
 for(const {botao} of dedos63.values())if(botao?.dataset.key===code)return;
 keys.delete(code);comandos90.soltarTecla(code)
}
function contato63(id,raiz,botao){
 const antigo=dedos63.get(id)?.botao;
 if(raiz)dedos63.set(id,{raiz,botao,inicio:antigo===botao?dedos63.get(id).inicio:elapsed});else dedos63.delete(id);
 if(antigo&&antigo!==botao){
    soltar63(antigo.dataset.key);
    if(!Array.from(dedos63.values()).some(a=>a.botao===antigo))antigo.classList.remove('pressed')
 }
 if(botao){keys.add(botao.dataset.key);botao.classList.add('pressed')}
}
function limpar(){
 controle91.cancelar();comandos90.limparEntrada();fisicas63.clear();dedos63.clear();
 keys.clear();drag=null;document.querySelectorAll('.pressed').forEach(el=>el.classList.remove('pressed'));
}
function abrir(tag,title,body,cls=''){
 if(embarque56.ativo)embarque56.encerrar();
 ronda37.soltar();
 if(typeof ficha31!=='undefined')ficha31.soltar();
 atlas25.soltar();
 if(cls!=='emPainel')merenda.soltar();
 if(cls!=='emPainel puPainel')pulsoOrla.soltar();
 salaE1.finalizar();
 limpar();paused=true;
 fecharCena();silenciar();
 panel.className=cls;
 content.innerHTML='<header><div><div class="tag">'+tag+'</div><h1 id="heading">'+title+'</h1></div><button id="close" class="close" aria-label="Fechar">'+icon('close')+'</button></header>'+body;
 $('close').onclick=fechar;
 if(!panel.open)panel.showModal();panel.scrollTop=0;
}
function fechar(){
 ronda37.soltar();
 if(typeof ficha31!=='undefined')ficha31.soltar();
 atlas25.soltar();pulsoOrla.soltar();
 merenda.soltar();
 feiraOrla.soltar();
 salaE1.finalizar();panel.close();paused=false;limpar();last=performance.now();lastHud=-1;hud();
}
panel.oncancel=e=>{e.preventDefault();if(typeof doca32!=='undefined'&&doca32.ativa){doca32.sair();return}$('close').click()};
function resumoDeEstudo(i){
 const r=pilot.study[i]||{},e=ensaios[i],status=v=>v===2?'acerto direto sem dica':v?'concluído com apoio ou repetição':'sem registro da tentativa';
 return '<small>Ensaio A · '+status(r.a)+'</small>'+(r.b?'<p><b>Ensaio B</b> · '+e.story+'</p><p>'+e.solution+'</p><small>'+status(r.b)+'</small>':'');
}
function caderno(){
 const rows=missões.map((m,i)=>done.includes(i)?'<details class="hint"><summary>'+m.name+' · '+m.subject+'</summary><p>'+m.story+' '+m.question+'</p><small>'+m.model+'</small><p><b>'+m.solution+'</b></p><p>'+m.check+' '+m.options[m.correct][1]+'</p>'+resumoDeEstudo(i)+'</details>':'').join('');
 abrir('E1 · Revisão','Caderno de bordo',rows+'<p class="footer">As soluções ficam disponíveis depois de concluir as missões. Todos os dados são editoriais.</p><div class="row"><button class="secondary" id="bookMap">Ver mapa</button><button id="back" class="primary">Voltar à rua</button></div>');
 $('bookMap').onclick=()=>mapa(selected);$('back').onclick=fechar;
}
function mapa(idx=Math.max(0,active)){
 if(rastro.ativo)return rastro.pausa();
 if(resgate.ativo)return resgate.pausa();
 if(festival.ativo)return festival.pausa();
 if(race)return pausaProva();
 atlas25.abrirMapa(idx,arguments.length||postalOrla.destino()?'circuito':'auto');
}
function simular(){
 if(rastro.ativo)return rastro.pausa();
 if(resgate.ativo)return resgate.pausa();
 if(festival.ativo)return festival.pausa();
 if(race)return pausaProva();
 abrir('Telemetria · balanço de energia','Temperatura do motor',
 '<h2>'+Math.round(player.t)+' °C · '+(done.includes(0)?'Radiador extra instalado':'Radiador original')+'</h2>'+
 '<p>Ao acelerar, você injeta mais energia no fluido. Em movimento, o radiador dissipa mais calor. Solte o acelerador antes que o indicador fique vermelho.</p>'+
 '<div class="data"><b>ΔT ≈ (P recebida − P retirada) Δt / C</b><p>Se o fluido recebe mais energia do que perde, ele aquece. Ao equilibrar as duas taxas, a temperatura se estabiliza.</p><small>Modelo editorial do carro em circulação. A oficina usa uma situação de ensaio separada.</small></div>'+
 '<details class="hint"><summary>Ver o modelo do jogo</summary><p>O fluido tem capacidade térmica C = 20 kJ/K. O motor fornece 7 kW sem acelerar, 89 kW ao acelerar ou 214 kW com turbo (Shift). Para rapidez v em m/s, o radiador retira (0,36 + 0,019 v) × (T − 30) kW, com T em °C. O radiador extra soma 0,38 kW/K à condutância nas ruas. Nas provas o radiador é padrão. O ventilador (Q) soma 1,60 kW/K, reduz a aceleração e desativa o turbo. A alimentação do ventilador é externa ao fluido. Ambiente a 30 °C, fluido uniforme, sem trabalho nem mudança de fase.</p><p>Acima de 110 °C o jogo limita a aceleração. É uma regra de jogo com dados fictícios.</p></details><button class="primary" id="back">Voltar à rua</button>');
 $('back').onclick=fechar;
}
function visita78(){
 if(!walking)parked={x:player.x,z:player.z,yaw:player.yaw};
 walking=true;circulacao56.sair();
 player.x=21.21;player.z=163.95;player.yaw=Math.atan2(player.x-23.88,player.z-165.01);
 circulacao56.atualizar(player.x,player.z);
 mode=2;recentrar();lift=.395;fechar();icons();moverTransito(0);
 aviso('Praia · C muda a câmera · F volta ao carro');
}
function ajuda(){
 if(embarque56.ativo)embarque56.encerrar();
 if(teleferico36.ativa)return teleferico36.pausa();
 if(elevatoria35.ativa)return elevatoria35.pausa();
 if(brigada33.ativa)return brigada33.pausa();
 if(hidro28.ativo)return hidro28.pausa();
 if(altitude23.ativa)return altitude23.pausa();
 if(usinaVentos.ativa)return usinaVentos.pausa();
 if(raliSol.ativa)return raliSol.pausa();
 if(luzOrla.aberta)return luzOrla.pausar();
 if(motoOrla.ativa)return motoOrla.pausa();
 if(linha085.ativa)return linha085.pausar();
 if(arquivoOrla.ativo)return arquivoOrla.pausar();
 if(mareAlta.ativa)return mareAlta.pausar();
 if(arrancada.ativa)return arrancada.pausa();
 if(vooLivre.ativo)return vooLivre.pausa();
 if(rastro.ativo)return rastro.pausa();
 if(resgate.ativo)return resgate.pausa();
 if(festival.ativo)return festival.pausa();
 if(race)return pausaProva();
 abrir('Orla térmica · '+done.length+'/6 missões','Jogo pausado',
 '<div class="row"><button class="secondary" id="config90">Controles e câmera</button><button class="primary" id="pauseSop">Plantão SOP-CE · Engenharia Mecânica [K]</button></div><p>Use B para pilotar uma prancha a jato no Hidrovoo. Use 1 para iniciar a Volta térmica e resolver um balanço com os dados do carro. Use 2 para pilotar o helicóptero e fazer entregas de gelo. Use 3 para visitar a Central dos Ventos e testar o ciclo Brayton. Percorra Costa Clara, pare na zona indicada pelo GPS e abra o painel da estação. Cada missão tem um cálculo e uma decisão. Com Shift, o turbo injeta mais calor. Com Q, o ventilador aumenta a taxa de resfriamento. Dispute provas com X e personalize o carro com G. Use J para entrar no Festival das Luzes. Na maleta, B alterna a refrigeração. Para a cabine, pressione C três vezes. P troca o clima. N abre a Operação Blecaute. No resgate, segure B para frear e recuperar energia. Use I para investigar o píer e Z para pilotar o balão. Em exploração, O pausa a cidade para fotografar. Arraste o cenário para girar a câmera e abra o álbum para traçar uma rota.</p>'+
 '<div class="keys"><span><kbd>W</kbd><kbd>A</kbd><kbd>S</kbd><kbd>D</kbd></span>Dirigir ou usar as setas<span><kbd>S</kbd><kbd>Espaço</kbd></span>Frear e dar ré com S ou usar o freio de mão com Espaço<span><kbd>F</kbd><kbd>Shift</kbd></span>Sair ou voltar ao carro e correr a pé<span><kbd>M</kbd><kbd>E</kbd></span>Mapa e interação no local<span><kbd>C</kbd><kbd>R</kbd></span>Trocar câmera e voltar à pista<span><kbd>V</kbd><kbd>L</kbd></span>Som e iluminação<span><kbd>T</kbd><kbd>Esc</kbd></span>Temperatura e pausa</div>'+
 '<p class="muted">A pé, use WASD ou as setas para andar na direção da tela. Arraste para olhar ou segure Q e use A e D para girar. Shift para correr. No celular, mantenha ↑ pressionada para correr e arraste com outro dedo para olhar. O progresso fica neste navegador.</p>'+
 '<div class="row"><button class="secondary" id="visita78">'+icon('walk')+'Ir à praia a pé</button></div>'+
 '<div class="row"><button class="secondary" id="gt55Menu">Garagem Turbo</button><button class="secondary" id="cb54Menu">Torra de Ouro</button><button class="secondary" id="sk53Menu">Skate de Rua</button><button class="secondary" id="album51">Traço de Rua [F3]</button><button class="secondary" id="arAjuda48">Arraia 48 [F6]</button><button class="secondary" id="contrato46">Rota Fria [ / ]</button><button class="secondary" id="manual45">Faixa térmica · Como jogar e ver a última parada</button></div>'+
 '<div class="row"><button class="secondary" id="radio">Trilha · '+(radio?'ligada':'desligada')+'</button><button class="secondary" id="assist">Freio assistido · '+(pilot.assist?'sim':'não')+'</button><button class="secondary" id="titleScreen">Menu inicial</button></div>'+
 '<div class="row"><button id="openFoto" class="secondary">Fotografar [O]</button><button id="cinemaOP" class="secondary" '+(!opticaOrla.suporta||eco?'disabled':'')+'>Efeito cinema · '+(opticaOrla.disponivel?'sim':'não')+'</button><button id="respawn" class="secondary">Voltar à pista</button><button id="resSop" class="secondary" '+(eco?'disabled':'')+'>Resolução · '+qualidadeOrla.nome()+'</button><button id="eco" class="secondary">Modo leve · '+(eco?'ligado':'desligado')+'</button></div>'+
 '<div class="row"><button class="secondary" id="open142">Arrancada 142 [Y]</button><button class="secondary" id="menuMap">'+icon('map')+' Mapa</button><button class="primary" id="back">Continuar</button></div><details style="margin-top:12px;font-size:12px"><summary style="cursor:pointer">Créditos de Nina, Bia, do calçadão e da praia</summary><p>Movimentos de caminhada e corrida · <a style="color:inherit" href="https://mocap.cs.cmu.edu/" target="_blank" rel="noopener">CMU Graphics Lab</a>. Ensaios 16_15 e 16_35, adaptados ao esqueleto e à velocidade do jogo. Conversão BVH de Bruce Hahne. The data used in this project was obtained from mocap.cs.cmu.edu. The database was created with funding from NSF EIA-0196217.</p><p>Nina · <a style="color:inherit" target="_blank" rel="noopener" href="https://github.com/microsoft/Microsoft-Rocketbox">Microsoft Rocketbox</a>, Construction_Female_01. © 2020 Microsoft, MIT. <a style="color:inherit" href="https://github.com/ch-bas/rocketbox-threejs/releases/tag/v0.2.0" target="_blank" rel="noopener">Versão glTF</a> com adaptações de materiais, expressões e gestos para o Rádio 197.</p><p>HSRD-100 · Digital Reality Lab, 2025. Bia (HSR0015-Body-023, nome fictício), seis escaneamentos da praia e sete do calçadão (HSR0102-Body-043, HSR0042-Body-011, HSR0023-Body-042, HSR0028-Body-053, HSR0040-Body-074, HSR0081-Body-034, HSR0112-Body-018), adaptados com redução da malha, texturas, esqueleto e animação. <a style="color:inherit" href="https://huggingface.co/datasets/digitalrealitylab/HSRD-100" target="_blank" rel="noopener noreferrer">Fonte</a> · <a style="color:inherit" href="https://creativecommons.org/licenses/by/4.0/" target="_blank" rel="noopener noreferrer">CC BY 4.0</a>. Areia de Rob Tuytel, Sand 01, Poly Haven, CC0.</p></details>');
 controle91.pausa();
 $('config90').onclick=comandos90.painel;
 $('pauseSop').onclick=plantao.central;
 $('visita78').onclick=visita78;
 $('resSop').onclick=()=>{qualidadeOrla.trocar();ajuda()};
 $('open142').onclick=()=>{fechar();arrancada.entrar()};
 $('cinemaOP').onclick=()=>{opticaOrla.trocar();ajuda()};
 $('gt55Menu').onclick=()=>{fechar();garagem55.entrar()};
 $('cb54Menu').onclick=()=>{fechar();torra54.entrar()};
 $('sk53Menu').onclick=()=>{fechar();skate53.entrar()};
 $('album51').onclick=()=>{fechar();traco51.abrir()};
 $('openFoto').onclick=()=>{fechar();postalOrla.iniciar()};
 $('radio').onclick=()=>{radio=!radio;if(radio&&muted)som();ajuda()};
 $('assist').onclick=()=>{pilot.assist=!pilot.assist;guardarPiloto();ajuda()};
 $('manual45').onclick=faixa45.ajudaFaixa;
 $('arAjuda48').onclick=()=>{fechar();salto48.abrir()};
 $('contrato46').onclick=()=>{fechar();rota46.abrir()};
 $('titleScreen').onclick=()=>{fechar();if(walking)caminhar();player.v=0;intro=true;slideshow=0;capa()};
 $('back').onclick=fechar;$('menuMap').onclick=()=>mapa();$('respawn').onclick=()=>{reset();fechar()};
 $('eco').onclick=()=>{eco=!eco;renderer.shadowMap.enabled=!eco;scene.traverse(m=>{if(m.material)m.material.needsUpdate=true});resize();salvar();ajuda()};
}
function etapa(tag,body){
 const m=mission(),stage=tag.startsWith('Ensaio')?'start':'ok';
 const diagram='<aside id="equipment">'+bancada(active,attempt.variant,stage)+'</aside>';
 abrir(m.id+' · '+tag,m.name,'<div class="labBody">'+diagram+'<div class="steps">'+body+'<p class="footer">E1 · '+m.subject+' · Simulação com dados editoriais</p></div></div>','lab');
}
function desafio(variant=false){
 const m=variant?{...mission(),...ensaios[active]}:mission();
 attempt={m,variant,errors:0,help:false};
 player.v=0;let tries=0;
 etapa((variant?'Ensaio B':'Ensaio A')+' · '+m.site,'<div class="exhibit">'+icon(m.icon)+'<p>'+m.story+'</p></div><div class="data"><div class="eyebrow">Modelo físico</div><small>'+m.model+'</small></div><h2>'+m.question+'</h2>'+
 '<form id="response"><label class="entry"><input id="value" placeholder="Sua resposta" autocomplete="off" inputmode="decimal" maxlength="16" aria-label="Resposta em '+m.unit+'"><span>'+m.unit+'</span></label>'+
 '<details class="hint"><summary>Consultar a fórmula</summary><p>'+m.hint+'</p></details>'+
 '<button class="primary" type="submit">'+m.action+' '+icon('right')+'</button></form><div id="msg" role="status"></div>');
 if(done.includes(active)){
  const change=document.createElement('button');change.className='switchTest';change.id='switchTest';
  change.textContent='Trocar para o ensaio '+(variant?'A':'B');change.onclick=()=>desafio(!variant);
  $('response').before(change);
 }
 $('response').querySelector('details').ontoggle=e=>{if(e.target.open&&attempt.m===m)attempt.help=true};
 $('response').onsubmit=e=>{
   e.preventDefault();const result=conferir(m,$('value').value);
   if(result==='ok'){bip();decisao();return}
   if(result!=='invalid'){attempt.errors++;efeito('erro');$('equipment').innerHTML=bancada(active,variant,result)}
   $('msg').innerHTML='<div class="feedback bad">'+(result==='invalid'?'Digite apenas o valor numérico, sem a unidade.':m[result])+'</div>';
   if(result!=='invalid'&&++tries>=2)$('msg').innerHTML+='<details class="hint"><summary>Estudar a resolução</summary><p>'+m.solution+'</p></details>';
   $('value').select();$('msg').scrollIntoView({block:'nearest'});
 };
}
function ordemDasOpcoes(m){
 const ordem=m.options.map((_,i)=>i);
 for(let i=ordem.length-1;i>0;i--){
  const k=Math.floor(Math.random()*(i+1));
  [ordem[k],ordem[i]]=[ordem[i],ordem[k]];
 }
 return ordem;
}
function decisao(){
 const m=attempt.m,ordem=ordemDasOpcoes(m);
 etapa('2 de 2 · Decisão','<div class="data good"><b>'+icon('check')+' Cálculo correto</b><p>'+m.solution+'</p></div><h2>'+m.check+'</h2>'+
 ordem.map((j,pos)=>'<button class="answer"><b>'+String.fromCharCode(65+pos)+'</b>'+m.options[j][0]+'</button>').join('')+'<div id="msg" role="status"></div>');
 document.querySelectorAll('.answer').forEach((btn,pos)=>btn.onclick=()=>{
  const j=ordem[pos];
  if(j===m.correct){concluida(j);return}
  attempt.errors++;efeito('erro');btn.classList.add('wrong');$('msg').innerHTML='<div class="feedback bad">'+m.options[j][1]+' Tente de novo.</div>';
  $('msg').scrollIntoView({block:'nearest'});
 });
}
function concluida(j){
 const {m,variant,errors,help}=attempt,first=!done.includes(active);
 if(first)done.push(active);
 const report=pilot.study[active]||{},key=variant?'b':'a';
 report[key]=Math.max(report[key]||0,errors===0&&!help?2:1);pilot.study[active]=report;
 guardarPiloto();
 salvar();bip(true);
 const fim=done.length===missões.length;
 etapa(done.length+' de 6 concluídas', '<h2>'+icon('check')+' '+(fim?'Circuito completo!':'Missão concluída!')+'</h2><p>'+m.options[j][1]+'</p>'+
 '<div class="data good">'+m.effect+'</div>'+
 '<div class="programme">'+missões.map((_,i)=>'<i class="'+(done.includes(i)?'lit':'')+'"></i>').join('')+'</div>'+
 '<p class="medal">'+(first?'Pintura '+paleta[active+3][0]+' liberada. ':'')+(errors===0&&!help?'Acerto direto sem dica nesta tentativa.':'Prática concluída com apoio ou nova tentativa.')+'</p><small>'+(fim?'As seis estações foram resolvidas. Você pode explorar a cidade e repetir qualquer missão pelo mapa.':'O mapa permite rever esta estação a qualquer momento.')+'</small>'+
 '<div class="row"><button class="secondary" id="variant">'+(variant?'Ensaio A':'Novo ensaio B')+'</button><button class="secondary" id="rev">Mapa</button><button class="primary" id="next">'+(fim?'Explorar cidade':'Próxima missão')+' '+icon('right')+'</button></div>');
 ronda37.convite();
 $('rev').onclick=()=>mapa(Math.max(0,active));
 $('variant').onclick=()=>desafio(!variant);
 $('next').onclick=()=>{const site=active;if(!fim)novaRota(missões.findIndex((_,i)=>!done.includes(i)));else novaRota(-1);fechar();if(first)cenaConquista(site)};
 $('close').onclick=$('next').onclick;
}
function pertoArquivo(){
 return walking&&Math.hypot(player.x+13.05,player.z-150.8)<2.65&&!race&&!resgate.ativo&&!rastro.ativo&&!festival.ativo&&!vooLivre.ativo&&!arrancada.ativa&&!postalOrla.ativo
}
function conviteElevador56(){
 if(!walking)return null;
 if(distritos56.apartamento)return distritos56.apartamento.a;
 if(race||festival.ativo||plantao.destino()||vooLivre.ativo||resgate.ativo||rastro.ativo||near||traco51.destino()||postalOrla.destino())return null;
 return circulacao56.pertoPortal(player)
}
function acionarElevador56(){
 const a=conviteElevador56();
 if(!a)return false;
 const texto=circulacao56.elevador(player,a);
 limpar();recentrar();aviso(texto+(distritos56.apartamento?' · E para descer ao térreo.':' · F para voltar ao carro.'));
 return true
}
function interagir(){if(cozinha59.preparar())return;if(distritos56.apartamento&&acionarElevador56())return;if(traco51.perto()>=0)return traco51.chegada();if(garagem55.perto())return garagem55.entrar();if(torra54.perto())return torra54.entrar();if(polar50.perto())return polar50.abrir();if(salto48.perto())return salto48.abrir();if(forro41.perto())return forro41.entrar();if(neve39.perto())return neve39.entrar();if(jato38.perto())return jato38.entrar();if(teleferico36.perto())return teleferico36.entrar();if(elevatoria35.perto())return elevatoria35.entrar();if(usinaVentos.perto())return usinaVentos.entrar();if(feiraOrla.perto())return feiraOrla.entrar(true);if(linha085.perto())return linha085.entrar();if(pertoArquivo())return arquivoOrla.entrar();if(plantao.destino())return plantao.interagir();if(vooLivre.ativo)return vooLivre.acao();if(vooLivre.perto())return vooLivre.conversa();if(rastro.ativo)return rastro.acao();if(resgate.ativo)return resgate.conectar();if(festival.ativo)return festival.interagir();if(race||acionarElevador56())return;if(near&&(walking||Math.abs(player.v)<3))desafio();else if(near)aviso('Pare o carro para iniciar.')}
function cameraNova(){if(vooLivre.ativo)return vooLivre.camera();if(rastro.ativo)return rastro.camera();mode=(mode+1)%(walking?3:4);if(walking&&mode===2)corpo63=0;orbit=lift=desvio63=0;drag=null;aviso(['Câmera próxima','Câmera alta',walking?'Primeira pessoa':'Câmera no capô','Cabine · '+duelo.nome()][mode])}
function iluminar(){if(resgate.ativo)return;mudarLuz();icons();if(!vooLivre.ativo)salvar()}
$('light').onclick=iluminar;$('sound').onclick=som;$('view').onclick=cameraNova;
$('task').onclick=()=>traco51.destino()?traco51.abrir():plantao.destino()?central30.id?central30.chamada():plantao.central():mapa(Math.max(0,active));
$('minimap').onclick=$('mapButton').onclick=()=>mapa();
$('pause').onclick=$('helpButton').onclick=ajuda;$('temp').onclick=simular;$('interact').onclick=interagir;
function caminhoPe56(x,z){
 return salto48.livre(x,z)&&bairros37.livre(x,z)&&teleferico36.livre(x,z)&&praiaFeira.livre(x,z)&&
   cicloviaOrla.livre(x,z)&&rastro.livre(x,z)&&paradasOrla.livre(x,z)&&Math.hypot(x-31,z+231)>8&&livreParaPedestre(x,z)
}
function caminhar(animar=false){
 if(embarque56.ativo)return;
 if(rastro.ativo)return rastro.pausa();
 if(resgate.ativo)return resgate.pausa();
 if(festival.ativo){
  if(!['rua','porta'].includes(festival.fase))return festival.pausa();
  if(!walking&&D(player,missões[0])>5.24){aviso('Estacione no círculo da oficina.');return}
 }
 if(race)return pausaProva();
 if(!walking&&Math.abs(player.v)>2){aviso('Pare antes de sair do carro.');return}
 const entrar=walking,auto=entrar?parked:player;
 const vaiAnimar=animar===true&&!festival.ativo&&duelo.nome()==='Ícaro GT'&&!!matrizGT56.porta(-1);
 let destino=null;
 if(!entrar){
    destino=vaiAnimar?circulacao56.saidaMotorista(auto,caminhoPe56):circulacao56.desembarque(auto,caminhoPe56);
    if(!destino){aviso('Porta bloqueada. Deixe espaço à esquerda e estacione de novo.');return}
    parked={x:player.x,z:player.z,yaw:player.yaw}
 }
 const concluir=()=>{
  comandos90.concluir();accelerating=braking=boost=cooling=false;
  if(entrar){
    circulacao56.sair();player.x=parked.x;player.z=parked.z;player.yaw=parked.yaw;walking=false;aviso('De volta ao carro')
  }else{
    walking=true;player.x=destino.x;player.z=destino.z;circulacao56.atualizar(player.x,player.z);
    if(plantao.destino()&&plantao.lojaPerto())player.yaw=PI/2;
    aviso('A pé · Arraste ou dê dois cliques para olhar · F volta ao carro')
  }
  mode=0;recentrar();icons();festival.aPe();
 };
 if(vaiAnimar){
   if(entrar){
     const q=malha56.giro(parked.yaw,-1.78,.23);
     const longe=!!circulacao56.estado||Math.hypot(player.x-parked.x-q.x,player.z-parked.z-q.z)>1.32;
     circulacao56.sair();
     const acesso=circulacao56.saidaMotorista(parked,caminhoPe56);
     if(!acesso){
       concluir();aviso('Retorno rápido · A porta do motorista estava bloqueada.');return
     }
     player.x=acesso.x;player.z=acesso.z;player.yaw=parked.yaw;
     if(longe)aviso('Retorno rápido · Porta do motorista')
   }
   if(photoTime>0)fecharCena();
   mode=0;recentrar();limpar();accelerating=braking=boost=cooling=false;
   chassi.rotation.x=chassi.rotation.z=0;
   impactos83.assentar(auto,0);
   cabineOrla.atualizar(false,0);
   if(embarque56.iniciar(entrar,-1,concluir))return
 }
 concluir()
}
function usarPorta56(){if(!paused&&!intro&&!showroom)caminhar(true)}
// Os botões de direção, câmera e ações não podem mudar a cena no meio do giro.
document.addEventListener('click',e=>{
 if(!embarque56.ativo)return;
 if(e.target.closest?.('#pause,#helpButton')){embarque56.encerrar();return}
 e.stopImmediatePropagation();e.preventDefault()
},true);
function enquadrarPorta56(){
 const foco=carro.localToWorld(V(-.617,.852,.245));
 const k=camera.aspect<1?1.26:1;
 // Procura uma vista desimpedida antes de aproximar a objetiva.
 const lugar=V(),alvo=V();
 let livre=-1;
 for(const a of [.475,.265,.665,.015,.925,-.22,1.14]){
    alvo.set(-.617-4.64*k*Math.cos(a),1.702*k,.245+4.64*k*Math.sin(a));
    carro.localToWorld(alvo);
    const d=circulacao56.cameraLivre(foco.x,foco.z,foco.y,alvo.x,alvo.z,alvo.y);
    if(d>livre){livre=d;lugar.copy(alvo)}
    if(livre===1)break
 }
 const distancia=livre<1?Math.max(.01,livre-.03):1;
 camera.position.copy(foco).lerp(lugar,distancia);
 camera.lookAt(foco);
 const abertura=camera.aspect<1?68:43;
 camera.fov=Math.min(92,360/PI*Math.atan(Math.tan(abertura*PI/360)/distancia));
 camera.updateProjectionMatrix();camera.updateMatrixWorld()
}
$('walk').onclick=$('leave').onclick=usarPorta56;
const shortcuts={BracketLeft:()=>garagem55.entrar(),BracketRight:()=>torra54.entrar(),Backquote:()=>skate53.entrar(),F10:()=>asa52.entrar(),F3:()=>traco51.abrir(),Backslash:()=>polar50.abrir(),IntlBackslash:()=>polar50.abrir(),F6:()=>salto48.abrir(),Slash:()=>rota46.abrir(),NumpadDivide:()=>rota46.abrir(),IntlRo:()=>rota46.abrir(),F9:()=>costa44.abrir(),F7:()=>drone43.entrar(),F8:()=>forro41.entrar(),F4:()=>neve39.entrar(),F2:()=>jato38.entrar(),Equal:()=>ronda37.abrir(),NumpadAdd:()=>ronda37.abrir(),Minus:()=>teleferico36.entrar(),NumpadSubtract:()=>teleferico36.entrar(),Comma:()=>elevatoria35.entrar(),Period:()=>brigada33.entrar(),Digit1:()=>volta27.abrirVolta(),Numpad1:()=>volta27.abrirVolta(),Digit2:()=>altitude23.entrar(),Numpad2:()=>altitude23.entrar(),Digit3:()=>usinaVentos.entrar(),Numpad3:()=>usinaVentos.entrar(),Digit4:()=>raliSol.entrar(),Numpad4:()=>raliSol.entrar(),Digit5:()=>pulsoOrla.menu(),Numpad5:()=>pulsoOrla.menu(),Digit6:()=>merenda.menu(),Numpad6:()=>merenda.menu(),Digit7:()=>feiraOrla.entrar(),Numpad7:()=>feiraOrla.entrar(),Digit0:()=>plantao.campanha(),Numpad0:()=>plantao.campanha(),Digit9:()=>plantao.moto(),Numpad9:()=>plantao.moto(),Digit8:()=>linha085.entrar(),Numpad8:()=>linha085.entrar(),KeyU:()=>arquivoOrla.entrar(),KeyK:()=>plantao.central(),KeyY:()=>arrancada.entrar(),KeyO:()=>postalOrla.iniciar(),KeyZ:()=>vooLivre.conversa(),KeyI:()=>rastro.inicio(),KeyN:()=>resgate.apresentar(),KeyP:tempoOrla.alternar,KeyB:()=>festival.ativo?festival.alternar():hidro28.entrar(),KeyJ:()=>festival.escolher(),KeyX:()=>duelo.menu(),KeyG:()=>garagem(),KeyF:usarPorta56,KeyM:()=>mapa(),KeyE:interagir,KeyC:cameraNova,KeyR:reset,KeyV:som,KeyL:iluminar,KeyH:ajuda,Escape:ajuda,KeyT:simular};
addEventListener('keydown',e=>{
 if(paused||e.ctrlKey||e.altKey||e.metaKey)return;
 if(embarque56.ativo){comandos90.teclaPorta(e);return}
 if(e.repeat&&e.code==='KeyF')return;
 if(garagem55.ativa){garagem55.tecla(e);return}
 if(torra54.ativa){torra54.tecla(e);return}
 if(skate53.ativa){skate53.tecla(e);return}
 if(asa52.ativa){asa52.tecla(e);return}
 if(traco51.ativa){traco51.tecla(e);return}
 if(polar50.ativa){polar50.tecla(e);return}
 if(salto48.ativa){salto48.tecla(e);return}
 if(rota46.ativa){rota46.tecla(e);return}
 if(costa44.ativa){costa44.tecla(e);return}
 if(drone43.ativa){drone43.tecla(e);return}
 if(forro41.ativa){forro41.tecla(e);return}
 if(viagem40.ativa){viagem40.tecla(e);return}
 if(neve39.ativa){neve39.tecla(e);return}
 if(jato38.ativa){jato38.tecla(e);return}
 if(teleferico36.ativa){teleferico36.tecla(e);return}
 if(elevatoria35.ativa){elevatoria35.tecla(e);return}
 if(brigada33.ativa){brigada33.tecla(e);return}
 if(central30.ativa){central30.tecla(e);return}
 if(altitude23.ativa){altitude23.tecla(e);return}
 if(usinaVentos.ativa){usinaVentos.tecla(e);return}
 if(luzOrla.aberta){luzOrla.tecla(e);return}
 if(motoOrla.ativa){motoOrla.tecla(e);return}
 if(linha085.ativa){linha085.tecla(e);return}
 if(arquivoOrla.ativo){arquivoOrla.tecla(e);return}
 if(hidro28.ativo){hidro28.tecla(e);return}
 if(mareAlta.ativa){mareAlta.tecla(e);return}
 if(raliSol.ativa){raliSol.tecla(e);return}
 if(arrancada.ativa){arrancada.tecla(e);return}
 if(resgate.conectando&&e.code!=='Escape'){
  if(['KeyW','KeyS','KeyA','KeyD','ArrowUp','ArrowDown','ArrowLeft','ArrowRight','KeyQ','KeyB','ShiftLeft','ShiftRight','Space'].includes(e.code)){
   e.preventDefault();fisicas63.add(e.code);keys.add(e.code)
  }
  return;
 }
 if(festival.fase==='show'){if(['Escape','KeyE','Enter','Space'].includes(e.code)){e.preventDefault();festival.encerrar()}return}
 if(festival.fase==='base'&&['KeyL','KeyC'].includes(e.code))return;
 if(showroom){if(e.code==='Escape'||e.code==='Enter'||e.code==='KeyG')sairGaragem();e.preventDefault();return}
 if(intro){
  if(central30.tecladoCapa(e))return;
  if(e.code==='Enter'&&e.target.tagName!=='BUTTON'){e.preventDefault();$('enter').click();return}
  if(e.code==='Escape')return;
  if(!e.code.startsWith('Arrow')&&!shortcuts[e.code]&&!['KeyW','KeyA','KeyS','KeyD'].includes(e.code))return;
  iniciar();
 }
 if(vooLivre.ativo){
  if(e.code==='Tab'||(e.code==='Space'||e.code==='Enter')&&e.target instanceof HTMLButtonElement&&e.target.matches(':focus-visible'))return;
  e.preventDefault();vooLivre.tecla(e);return
 }
 if(rastro.ativo&&(e.code==='Space'||e.code==='Enter')&&e.target instanceof HTMLButtonElement&&e.target.matches(':focus-visible'))return;
 if(e.code.startsWith('Arrow')||e.code==='Space')e.preventDefault();
 if(rastro.ativo&&rastro.tecla(e)){e.preventDefault();return}
 if(e.repeat)return;
 if(e.code==='Home'&&comandos90.emJogo()){e.preventDefault();comandos90.centralizar();return}
 fisicas63.add(e.code);keys.add(e.code);if(shortcuts[e.code]){e.preventDefault();shortcuts[e.code]()}
});
addEventListener('keyup',e=>{fisicas63.delete(e.code);soltar63(e.code);torra54.soltar(e);skate53.soltar(e);asa52.soltar(e);drone43.soltar(e.code)});
addEventListener('blur',()=>{
 limpar();
 if(garagem55.ativa)return garagem55.suspender();
 if(torra54.ativa)return torra54.suspender();
 if(skate53.ativa)return skate53.suspender();
 if(asa52.ativa)return asa52.suspender();
 if(traco51.ativa)return;
 if(polar50.ativa)return polar50.suspender();
 if(drone43.ativa)return drone43.suspender();
 if(salto48.ativa)return salto48.suspender();
 if(rota46.ativa)return rota46.suspender();
 if(forro41.ativa)return forro41.suspender();
 if(viagem40.ativa)return viagem40.suspender();
 if(neve39.ativa)return neve39.suspender();
 if(jato38.ativa)return jato38.suspender();
 if(teleferico36.ativa)return teleferico36.suspender();
 if(elevatoria35.ativa)return elevatoria35.suspender();
 if(brigada33.ativa)return brigada33.suspender();
 if(!paused&&(altitude23.ativa||usinaVentos.ativa||luzOrla.aberta||motoOrla.ativa||linha085.ativa||arquivoOrla.ativo||mareAlta.ativa||hidro28.ativo||raliSol.ativa||arrancada.ativa||vooLivre.ativo||race||rastro.ativo||resgate.ativo||festival.fase==='viagem'))ajuda();
});
document.addEventListener('visibilitychange',()=>{if(document.hidden&&garagem55.ativa)return garagem55.suspender();if(document.hidden&&torra54.ativa)return torra54.suspender();if(document.hidden&&skate53.ativa)return skate53.suspender();if(document.hidden&&asa52.ativa)return asa52.suspender();if(document.hidden&&traco51.ativa)return;if(document.hidden&&polar50.ativa)return polar50.suspender();if(document.hidden&&salto48.ativa)return salto48.suspender();if(document.hidden&&rota46.ativa)return rota46.suspender();if(document.hidden&&drone43.ativa)return drone43.suspender();if(document.hidden&&forro41.ativa)return forro41.suspender();if(document.hidden&&viagem40.ativa)return viagem40.suspender();if(document.hidden&&neve39.ativa)return neve39.suspender();if(document.hidden&&jato38.ativa)return jato38.suspender();if(document.hidden&&teleferico36.ativa)return teleferico36.suspender();if(document.hidden&&elevatoria35.ativa)return elevatoria35.suspender();if(document.hidden&&brigada33.ativa)return brigada33.suspender();if(document.hidden&&central30.ativa)central30.fim();if(document.hidden&&!paused&&!intro&&!showroom)ajuda()});
for(const btn of document.querySelectorAll('[data-key]')){
 btn.onpointerdown=e=>{
    e.preventDefault();if(embarque56.ativo)return;
    btn.setPointerCapture(e.pointerId);contato63(e.pointerId,btn,btn)
 };
 if(btn.closest('#mobile'))btn.onpointermove=e=>{
    if(dedos63.get(e.pointerId)?.raiz!==btn)return;
    const outro=document.elementFromPoint(e.clientX,e.clientY)?.closest('#mobile button[data-key]');
    if(outro&&outro.parentNode===btn.parentNode)contato63(e.pointerId,btn,outro)
 };
 btn.onlostpointercapture=btn.onpointercancel=btn.onpointerup=e=>{
    if(dedos63.get(e.pointerId)?.raiz===btn)contato63(e.pointerId)
 };
}
$('city').onpointerdown=e=>{
 if(embarque56.ativo||raliSol.ativa)return;
 if(motoOrla.ativa){motoOrla.tocar(e);return}
 if(linha085.ativa){linha085.tocar(e);return}
 if(arquivoOrla.ativo){arquivoOrla.tocar(e);return}
 if(hidro28.ativo)return;
 if(mareAlta.ativa){mareAlta.iniciarGiro(e);return}
 if(document.pointerLockElement===$('city')||drag||e.button!==0&&!(e.button===2&&comandos90.emJogo()))return;
 $('city').setPointerCapture(e.pointerId);drag={id:e.pointerId,x:e.clientX,y:e.clientY,start:orbit,lift};
};
$('city').onpointermove=e=>{
 if(motoOrla.ativa){motoOrla.girar(e);return}
 if(linha085.ativa){linha085.girar(e);return}
 if(arquivoOrla.ativo){arquivoOrla.girar(e);return}
 if(mareAlta.ativa){mareAlta.girar(e);return}
 if(!drag||drag.id!==e.pointerId)return;
 if(vooLivre.ativo){vooLivre.arrastar(e.clientX-drag.x,e.clientY-drag.y);drag.x=e.clientX;drag.y=e.clientY;return}
 if(rastro.ativo&&rastro.arrastar(e.clientX-drag.x,e.clientY-drag.y)){drag.x=e.clientX;drag.y=e.clientY;return}
 if(festival.fase==='base'){baseOrla.olhar(e.clientX-drag.x,e.clientY-drag.y);drag.x=e.clientX;drag.y=e.clientY;return}
 if(livrePe63()||!walking&&!rastro.ativo){
    comandos90.mover(e.clientX-drag.x,e.clientY-drag.y,e.pointerType==='touch');
    drag.x=e.clientX;drag.y=e.clientY;return
 }
 orbit=drag.start+(e.clientX-drag.x)*.009;lift=clamp(drag.lift+(e.clientY-drag.y)*.01,-.8,5);
};
$('city').onlostpointercapture=$('city').onpointercancel=$('city').onpointerup=e=>{
 if(drag&&drag.id!==e.pointerId)return;
 if(drag)comandos90.soltar();
 drag=null;motoOrla.soltar();linha085.soltar();arquivoOrla.soltar();mareAlta.fimGiro()};


let cameraYaw=0,accelerating=false,braking=false,shake=0;
let corpo63=0,desvio63=0;
// O vetor que governa os passos é o da câmera. O corpo acompanha em
// espaço de mundo. Ao inverter em marcha, plantar o pé antes de acelerar.
const marcha92=(()=>{
 let partida=0,anterior=null,virando=false,curva=0,frenagem=0,apoio=0;
 const arco=a=>Math.atan2(Math.sin(a),Math.cos(a));
 function limpar(){
   partida=0;anterior=null;virando=false;curva=frenagem=apoio=0
 }
 function mover(p,dt,lado,gas,comprimento,limite,analogico,angulo){
   const alvo=angulo+Math.atan2(lado,gas);
   const desloca=comprimento>0;
   const erro=desloca?arco(alvo-p.yaw-corpo63):0;
   const taxa=1-Math.exp(-dt*18);
   const giro=clamp(erro*taxa,-14*dt,14*dt);
   corpo63=arco(corpo63+giro);
   if(!desloca||Math.abs(p.v)<.001){partida=0;anterior=null;virando=false}
   if(anterior!==null&&Math.cos(alvo-anterior)<.42)virando=true;
   anterior=desloca?alvo:null;
   const intensidade=virando?clamp((Math.abs(erro-.5*giro)-.38)/1.47,0,1):0;
   if(Math.abs(erro-giro)<.35)virando=false;
   const freio=intensidade*intensidade*(3-2*intensidade);
   const maximo=limite*(analogico?Math.min(1,comprimento):1);
   const teto=maximo*(1-.862*freio);
   p.v=desloca?mix(Math.min(Math.abs(p.v),freio?teto:limite),teto,taxa):0;
   // Arranque progressivo em qualquer direção, mesmo após cruzar o neutro.
   partida=desloca?Math.min(.21,partida+dt):0;
   if(partida<.2&&desloca){
      const t=clamp((partida-.055)/.145,0,1);
      const carga=Math.min(.44,maximo);
      p.v=Math.min(p.v,mix(carga,maximo,t*t*(3-2*t)))
   }
   // Leve antecipação do tronco e da cabeça no começo da curva.
   curva=mix(curva,desloca?clamp(erro*.82,-1,1):0,1-Math.exp(-dt*19));
   frenagem=mix(frenagem,freio,1-Math.exp(-dt*15))
 }
 function contato(p,dt,andou){
   apoio=dt>0?Math.min(Math.abs(p.v),andou/dt):0;
   if(!andou){partida=0;anterior=null;virando=false}
 }
 function postura(){
   if(!livrePe63()||mode===2||circulacao56.estado?.l?.c)return;
   const {tronco,cabeca}=avatar.articulacao;
   tronco.rotation.y+=curva*.155;
   tronco.rotation.z-=curva*.063;
   tronco.rotation.x-=frenagem*.074;
   cabeca.rotation.y+=curva*.24;
   cabeca.rotation.x+=frenagem*.045
 }
 return {mover,contato,postura,limpar,get velocidade(){return apoio}}
})();
function livrePe63(){return walking&&!rastro.ativo&&festival.fase!=='base'&&!embarque56.ativo}
function recentrar(){
 controle91.cancelar();comandos90.limparEntrada();marcha92.limpar();corpo63=desvio63=0;drag=null;
 circulacao56.soltarCamera();
 faixa45.sair();
 volta27.cortar(true);
 cameraYaw=player.yaw;orbit=lift=shake=player.steer=cargaLateral=balancoLongitudinal=0;player.v=player.slip=0;
}
// Movimento comum. Medidas em metros, segundos e radianos.
// O SAT dá a normal do contato e a menor distância para separar as duas caixas.
// Amassamento local do Ícaro GT. Um campo contínuo de deslocamentos
// liga as peças mesmo onde o exportador trocou material ou nível de detalhe.
const danos84=(()=>{
 const {abs,min,max,sin,cos,exp,hypot,sign}=Math;
 const moldes=[],sinais=[],campos=[[],[]];
 const limitar=x=>max(0,min(1,x)),suave=x=>{x=limitar(x);return x*x*(3-2*x)};
 let total=0,ultimo=null;
 const pico=i=>campos[i].reduce((n,c)=>max(n,c.valor),0);
 function estado(){return {total,frente:pico(0),tras:pico(1),ultimo}}
 // O desgaste acompanha a coordenada original da chapa, mesmo dobrada.
 function revestir(m,tipo){
   const mat=m.clone(),anterior=m.onBeforeCompile;
   mat.color=m.color;
   mat.customProgramCacheKey=()=>m.customProgramCacheKey()+'-colisao84-'+tipo;
   mat.onBeforeCompile=s=>{
     anterior.call(m,s);
     s.vertexShader='attribute vec4 contato84; varying vec4 dano84;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\ndano84=contato84;');
     const base=`
       varying vec4 dano84;
       float grao84(vec2 p){
         vec3 q=fract(p.xyx*vec3(.1031,.1030,.0973)); q+=dot(q,q.yzx+33.33);return fract((q.x+q.y)*q.z);
       }
       float tinta84(vec2 uv){
         vec2 i=floor(uv),f=fract(uv); f=f*f*(3.-2.*f);
         return mix(mix(grao84(i),grao84(i+vec2(1.,0.)),f.x),mix(grao84(i+vec2(0.,1.)),grao84(i+vec2(1.)),f.x),f.y);
       }
     `;
     const marcas=`
      if(dano84.w>.035){
        vec3 p84=dano84.xyz;
        vec2 chapa84=vec2(p84.x,p84.y+abs(p84.z)*.38+p84.x*.066);
        float poeira84=tinta84(chapa84*158.);
        float manchas84=tinta84(chapa84*vec2(11.,23.));
        float risco84=tinta84(chapa84*vec2(12.,345.)+vec2(.0,.7)*poeira84);
        float corte84=.46*manchas84+.40*risco84+.14*poeira84;
        float lasca84=smoothstep(.805,.885,corte84+.41*dano84.w);
        float esc84=smoothstep(.56,.87,risco84)*min(1.,dano84.w*1.6);
        outgoingLight*=1.-dano84.w*(.14+.34*manchas84);
        outgoingLight=mix(outgoingLight,mix(vec3(.024,.021,.019),vec3(.38,.39,.41),smoothstep(.45,.87,poeira84)*.87),lasca84*.88);
        outgoingLight=mix(outgoingLight,vec3(.54,.51,.44),esc84*.41);
      }
     `;
     const vidro=`
       if(dano84.w>.25){
         vec2 loc84=vec2(dano84.x,dano84.y+.45*abs(dano84.z))*52.;
         float apaga84=smoothstep(.27,.83,dano84.w);
         float estilhaco84=grao84(floor(loc84+floor(loc84.y)*.37));
         outgoingLight*=1.-apaga84*(.74+.24*estilhaco84);
       }
     `;
     const ponto=s.fragmentShader.includes('#include <opaque_fragment>')?'#include <opaque_fragment>':'#include <output_fragment>';
     s.fragmentShader=base+s.fragmentShader.replace(ponto,(tipo==='chapa'?marcas:vidro)+'\n'+ponto);
   };
   return mat
 }
 function preparar(){
   if(moldes.length)return;
   const vistos=new Set();
   for(const o of chassi.children){
     if(o.isMesh&&(o.userData.metal56||o.userData.distante56||o.userData.kit55))vistos.add(o);
     else if(o.userData.kit55)o.traverse(m=>{if(m.isMesh)vistos.add(m)})
   }
   for(const o of vistos){
     const g=o.geometry,a=g.attributes,k=o.userData.metal56;
     if(!a.position||!a.normal||o===icaro56.condutor||o===icaro56.oclusao)continue;
     if(!g.boundingBox)g.computeBoundingBox();
     if(g.boundingBox.max.z<1.1&&g.boundingBox.min.z> -1.1||g.boundingBox.min.y>.94)continue;
     const tipo=o.material===corCarro?'chapa':(['farol','freio','re'].includes(k)||o.material===farol||o.material===freio||o.material===luzRe||o.material===luzTraseira)?'luz':null;
     moldes.push({o,g,tipo,m:o.material});
   }
   for(const o of [...brilhos,...refletidos,...jatos.children,...chassi.children.filter(m=>m.name==='Placa Ícaro')])sinais.push({o,base:o.position.clone(),angulo:o.rotation.y})
 }
 // Proteger caixas de roda, câmara de passageiros, folha das portas e base do aerofólio.
 // Os ressaltos transversais no capô se formam antes do afundamento da extremidade.
 function deformar(x,y,z,r){
   const u=abs(z),s=z<0?-1:1,lista=campos[z<0?0:1];
   r.x=x;r.y=y;r.z=z;r.d=0;
   if(!lista.length||u<1.09||y>.944)return;
   let a=0,l=0;
   for(const q of lista){
     const dx=x-q.x;
     const b=q.valor*exp(-dx*dx*q.inv);
     a+=b*(1-a);l+=dx*b
   }
   if(a<.001)return;
   const borda=suave((abs(x)-.54)/.279),estrutura=1-suave((y-.776)/(s>0?.136:.16));
   const caixa=borda*(1-suave((y-.561)/.26));
   const base=s<0?1.11:1.56;
   const inicio=base+caixa*(1.853-base);
   const faixa=suave((u-inicio)/(2.43-inicio));
   const dobras=sin(12.3*x+u*6.1)*.42+sin(31.1*x+u*7.7)*.16;
   const teto=suave((y-.335)/.25);
   const resistencia=a*estrutura*(1-.43*caixa);
   const aperto=(s<0?.298:.248)*faixa*resistencia;
   const golpe=suave((u-1.83)/.51)*resistencia;
   const cunha=u-(s<0?1.732:1.977)+.12*l+.034*dobras;
   const arco=exp(-cunha*cunha*16.7),vinco=exp(-cunha*cunha*172);
   const altura=(s<0?.15:.081)*arco-(s<0?.083:.044)*vinco;
   const tampa=resistencia*teto*suave((u-base)/.51)*(1-.82*borda);
   r.x+=aperto*(.091*l+.044*dobras);
   r.y+=tampa*altura+golpe*(.024*dobras+.012*sin(21*y+7*x)-.054*teto);
   r.z-=s*(aperto*(.88+.056*dobras+.044*sin(18*y+6*x))+.012*golpe*sin(x*15+y*8));
   r.d=limitar((.83*golpe+.28*tampa*arco)*(.87+.13*sin(y*16+x*4))+.12*golpe)
 }
 const p={},q={},a=V(),b=V(),c=V(),n=V(),v=V();
 // O suporte, os rebites e os caracteres da placa saíram do Blender
 // em materiais distintos. Uma transformação única nos dois pontos de fixação.
 const placas=[{},{}];
 function fixar(){
    for(let i=0;i<2;i++){
       const z=i?2.336:-2.408,y=i?.487:.287,k=placas[i];
       deformar(-.237,y,z,p);deformar(.237,y,z,q);
       const s=max(-.41,min(.41,(q.z-p.z)/.474));
       k.z=z;k.s=s;k.c=Math.sqrt(1-s*s);k.d=(q.z+p.z)*.5-z;
       k.h=(q.y+p.y)*.5-y
    }
 }
 function prender(x,y,z,r){
    const k=placas[z>0?1:0],u=z-k.z;
    r.x=k.c*x-k.s*u;r.y=y+k.h;r.z=k.z+k.d+k.s*x+k.c*u;r.d=0;
    return k
 }
 function naPlaca(x,y,z,longe){
    if(longe)return abs(x)<.241&&abs(y-(z<0?.309:.467))<.082&&abs(z)>(z<0?2.391:2.316);
    return abs(x)<.238&&abs(y-(z<0?.287:.487))<.080&&abs(z)>(z<0?2.3676:2.3003)
 }
 function abrir(w){
   if(!w.destino){
     const g=w.g.clone();
     w.o.geometry=g;w.destino=g;
     if(w.tipo){
       g.setAttribute('contato84',new T.BufferAttribute(new Float32Array(4*g.attributes.position.count),4));
       w.o.material=revestir(w.m,w.tipo)
     }
   }
 }
 function atualizar(w){
   if(!w.destino)abrir(w);
   const {position:P,normal:N}=w.g.attributes,{position:D,normal:B,contato84:C}=w.destino.attributes;
   const h=.001;
   for(let i=0;i<P.count;i++){
     const x=P.getX(i),y=P.getY(i),z=P.getZ(i);
     if(abs(z)<1.09||!campos[z<0?0:1].length)continue;
     if(naPlaca(x,y,z,w.o.userData.distante56)){
        const k=prender(x,y,z,p);D.setXYZ(i,p.x,p.y,p.z);
        B.setXYZ(i,k.c*N.getX(i)-k.s*N.getZ(i),N.getY(i),k.s*N.getX(i)+k.c*N.getZ(i));continue
     }
     deformar(x,y,z,p);if(C)C.setXYZW(i,x,y,z,p.d);
     D.setXYZ(i,p.x,p.y,p.z);
     if(p.x===x&&p.y===y&&p.z===z){B.setXYZ(i,N.getX(i),N.getY(i),N.getZ(i));continue}
     // Inversa transposta local por cofatores. Preserva as normais e quinas do Blender.
     deformar(x+h,y,z,q);a.set(q.x-p.x,q.y-p.y,q.z-p.z);
     deformar(x,y+h,z,q);b.set(q.x-p.x,q.y-p.y,q.z-p.z);
     deformar(x,y,z+h,q);c.set(q.x-p.x,q.y-p.y,q.z-p.z);
     n.crossVectors(b,c).multiplyScalar(N.getX(i)).addScaledVector(v.crossVectors(c,a),N.getY(i)).addScaledVector(v.crossVectors(a,b),N.getZ(i)).normalize();
     B.setXYZ(i,n.x,n.y,n.z)
   }
   D.needsUpdate=B.needsUpdate=true;if(C)C.needsUpdate=true;
   w.destino.computeBoundingSphere();w.destino.computeBoundingBox()
 }
 // Restringir dobras nas lâminas estreitas de grade e lentes. Projetar
 // uma face que virou ao longo do gradiente da sua área orientada.
 // Aplicar exatamente a mesma correção nas cópias separadas por material.
 function orientar(){
   const A=V(),B=V(),C=V(),u=V(),v=V(),normal=V(),atual=V(),alvo=V(),ga=V(),gb=V(),gc=V();
   const round=Math.round;
   const chave=(P,i)=>(round(P.array[3*i+0]*1e4)*40000+round(P.array[3*i+1]*1e4))*60000+round(P.array[3*i+2]*1e4);
   const correcao=new Map();
   function somar(P,i,g,d){
     const id=chave(P,i);
     if(!correcao.has(id))correcao.set(id,V());
     correcao.get(id).addScaledVector(g,d)
   }
   const ler=(P,i,j,k)=>{A.fromBufferAttribute(P,i);B.fromBufferAttribute(P,j);C.fromBufferAttribute(P,k)};
   function proteger(P,i,j,k,eixo,minima){
      const erro=minima-atual.dot(eixo);
      if(erro<=0)return;
      ga.subVectors(B,C).cross(eixo);gb.subVectors(C,A).cross(eixo);gc.subVectors(A,B).cross(eixo);
      const g=ga.lengthSq()+gb.lengthSq()+gc.lengthSq();
      if(g<1e-20)return;
      const d=erro/g;
      somar(P,i,ga,d);somar(P,j,gb,d);somar(P,k,gc,d)
   }
   // Primeira passagem por índices. Reavaliar só triângulos que receberam
   // uma correção ou que compartilham um dos pontos corrigidos.
   let alterados=null;
   for(let etapa=0;etapa<5;etapa++){
     for(const {g,destino,o} of moldes){
       if(!o.userData.metal56||!g.index)continue;
       const {position:P,normal:N}=g.attributes,{position:D,normal:H}=destino.attributes,I=g.index.array;
       const a=P.array,b=D.array,m=N.array,n=H.array;
       const ajustes=alterados?.get(D);
       if(etapa&&!ajustes)continue;

       for(let t=0;t<I.length;t+=3){
         const i=I[t],j=I[t+1],k=I[t+2];
         const x=i*3,y=j*3,z=k*3;
         if(ajustes?!ajustes[i]&&!ajustes[j]&&!ajustes[k]:a[x+2]===b[x+2]&&a[y+2]===b[y+2]&&a[z+2]===b[z+2])continue;
         let bx=a[y]-a[x],by=a[y+1]-a[x+1],bz=a[y+2]-a[x+2],cx=a[z]-a[x],cy=a[z+1]-a[x+1],cz=a[z+2]-a[x+2];
         const px=by*cz-bz*cy,py=bz*cx-bx*cz,pz=bx*cy-by*cx;
         const area=px*px+py*py+pz*pz;
         if(area<1e-18)continue;
         bx=b[y]-b[x];by=b[y+1]-b[x+1];bz=b[y+2]-b[x+2];cx=b[z]-b[x];cy=b[z+1]-b[x+1];cz=b[z+2]-b[x+2];
         const dx=by*cz-bz*cy,dy=bz*cx-bx*cz,dz=bx*cy-by*cx;
         const hx=n[x]+n[y]+n[z],hy=n[x+1]+n[y+1]+n[z+1],hz=n[x+2]+n[y+2]+n[z+2];
         const lado=px*(m[x]+m[y]+m[z])+py*(m[x+1]+m[y+1]+m[z+1])+pz*(m[x+2]+m[y+2]+m[z+2]);
         if(dx*px+dy*py+dz*pz>=.06*area&&(lado<=0||dx*hx+dy*hy+dz*hz>=.06*lado))continue;
         ler(D,i,j,k);normal.set(px,py,pz);atual.set(dx,dy,dz);
         proteger(P,i,j,k,normal,.06*area);
         if(lado>0)proteger(P,i,j,k,alvo.set(hx,hy,hz),.06*lado)
       }
     }
     if(!correcao.size)return;
     alterados=new Map();
     for(const {g,destino,o} of moldes){
        if(!o.userData.metal56)continue;
        const P=g.attributes.position,D=destino.attributes.position;
        let flag;
        for(let i=0;i<P.count;i++){
          if(abs(P.getZ(i))<1.08)continue;
          const d=correcao.get(chave(P,i));if(d){if(!flag){flag=new Uint8Array(P.count);alterados.set(D,flag)}flag[i]=1;D.setXYZ(i,D.getX(i)+d.x,D.getY(i)+d.y,D.getZ(i)+d.z)}
        }
     }
     correcao.clear()
   }
 }
 // A simulação e os controles continuam na página. A malha deformada
 // é preparada em paralelo e aplicada inteira apenas à colisão vigente.
 function calcular(evento){
   const {id,dados,perfil}=evento.data;
   if(dados){
     moldes.length=0;
     for(const {xyz,norm,faces,k,tipo,longe} of dados){
        const g=new T.BufferGeometry();
        g.setAttribute('position',new T.BufferAttribute(xyz,3));
        g.setAttribute('normal',new T.BufferAttribute(norm,3,norm instanceof Int8Array));
        if(faces)g.setIndex(new T.BufferAttribute(faces,1));
        moldes.push({g,tipo,o:{userData:{metal56:k,distante56:longe}}})
     }
   }
   if(!perfil)return;
   campos[0]=perfil[0];campos[1]=perfil[1];fixar();
   for(const w of moldes){
     const g=w.destino=w.g.clone();
     if(w.tipo)g.setAttribute('contato84',new T.BufferAttribute(new Float32Array(4*g.attributes.position.count),4));
     atualizar(w)
   }
   orientar();
   const transferir=[],malhas=moldes.map(w=>{
     const {position:b,normal:n,contato84:c}=w.destino.attributes;
     transferir.push(b.array.buffer,n.array.buffer);if(c)transferir.push(c.array.buffer);
     return [b.array,n.array,c?.array]
   });
   postMessage({id,malhas},transferir)
 }
 let oficina=null,recusado=false,serie=0,aguarda=Promise.resolve(),concluir=null,rota='livre';
 function fonte(){
    // O pacote offline inclui a mesma cópia local de Three.js usada na cena.
    let lib='';
    for(const e of document.scripts){
       if(e.src||e.text.length<100000)continue;
       if(e.text.slice(0,160).includes('build/three.min.js')){lib=e.text;break}
    }
    if(!lib)return null;
    return lib+'\n;{const T=self.THREE,V=()=>new T.Vector3(),campos=[[],[]],moldes=[],placas=[{},{}],p={},q={},a=V(),b=V(),c=V(),n=V(),v=V();'+
      'const {abs,min,max,sin,cos,exp,hypot,sign}=Math,limitar='+limitar.toString()+',suave='+suave.toString()+';\n'+
      [deformar,prender,naPlaca,fixar,atualizar,orientar,calcular].map(f=>f.toString()).join('\n')+'\nself.onmessage=calcular;}'
 }
 function finalizar(){const f=concluir;concluir=null;if(f)f()}
 function direto(){
   if(oficina)oficina.terminate();oficina=null;recusado=true;
   if(!concluir)return;
   rota='local';
   for(const w of moldes)atualizar(w);orientar();sincronizar();finalizar()
 }
 function receber(e){
   const {id,malhas}=e.data;
   if(id!==serie||!concluir)return;
   for(let i=0;i<malhas.length;i++){
     const w=moldes[i],[xyz,normais,cores]=malhas[i];
     abrir(w);
     const {position:b,normal:n,contato84:c}=w.destino.attributes;
     b.array.set(xyz);n.array.set(normais);b.needsUpdate=n.needsUpdate=true;
     if(c){c.array.set(cores);c.needsUpdate=true}
     w.destino.computeBoundingBox();w.destino.computeBoundingSphere()
   }
   rota='worker';sincronizar();finalizar()
 }
 function iniciar(){
   if(recusado||oficina||typeof Worker==='undefined'||typeof document==='undefined')return;
   try{
     const s=fonte();if(!s){recusado=true;return}
     const blob=URL.createObjectURL(new Blob([s],{type:'text/javascript'}));
     try{oficina=new Worker(blob,{name:'Ícaro • geometria'})}finally{URL.revokeObjectURL(blob)}
     oficina.onmessage=receber;oficina.onerror=e=>{e.preventDefault();direto()};oficina.onmessageerror=direto
   }catch{direto()}
 }
 function solicitar(){
   iniciar();serie++;
   if(!concluir)aguarda=new Promise(f=>{concluir=f});
   if(!oficina){direto();return}
   const id=serie;
   try{
      const dados=total===1?moldes.map(({g,o,tipo})=>({xyz:g.attributes.position.array,norm:g.attributes.normal.array,
        faces:g.index?.array,k:o.userData.metal56,tipo,longe:o.userData.distante56})):null;
      rota='calculando';oficina.postMessage({id,dados,perfil:campos});
      setTimeout(()=>{if(serie===id&&concluir)direto()},2500)
   }catch{direto()}
 }
 if(typeof requestIdleCallback==='function')requestIdleCallback(iniciar,{timeout:6000});
 function sincronizar(){
   vidro87.acompanhar();if(!total||concluir)return;
   for(const w of moldes)if(w.tipo==='chapa')w.o.material.envMap=w.m.envMap;
   for(const {o,base,angulo} of sinais){
     if(o.name==='Placa Ícaro'){const k=prender(base.x,base.y,base.z,p);o.position.set(p.x,p.y,p.z);o.rotation.y=angulo-Math.asin(k.s);continue}
     const z=base.z>2.4?2.29:base.z;
     deformar(base.x,base.y,z,p);o.position.set(p.x,p.y,p.z+base.z-z)
   }
 }
 function registrar(p,h,vel){
   if(!Number.isFinite(vel)||vel<2.55||(!chassi.visible&&!(cabineOrla.interior74&&duelo.nome()==='Ícaro GT'))||!matrizGT56.alto&&!matrizGT56.porta(-1)||!h.o||h.tipo==='bicicleta')return;
   const sa=sin(p.yaw),ca=cos(p.yaw),normal=h.nx*sa+h.nz*ca;
   const lateral=h.nx*ca-h.nz*sa;
   if(abs(lateral)>abs(normal)){
      const alinhado=(h.o.x-p.x)*sa+(h.o.z-p.z)*ca;
      vidro87.marcar(null,-2*sign(lateral),alinhado,vel)
   }
   if(abs(normal)<.33)return;
   const lado=normal>0?0:1,o=h.o;
   // Projetar o centro da face atingida sobre o volume do obstáculo.
   const avanco=lado?2.36:-2.36;
   const dx=p.x+avanco*sa-o.x,dz=p.z+avanco*ca-o.z;
   const lx=max(-o.rx,min(o.rx,dx*o.ca-dz*o.sa)),lz=max(-o.rz,min(o.rz,dx*o.sa+dz*o.ca));
   const x=max(-.96,min(.96,(o.x+lx*o.ca+lz*o.sa-p.x)*ca-(o.z-lx*o.sa+lz*o.ca-p.z)*sa));
   const largura=min(1.1,abs(ca*o.ca+sa*o.sa)*o.rx+abs(ca*o.sa-sa*o.ca)*o.rz);
   if(abs(normal)>=abs(lateral))vidro87.marcar(null,lado?1:-1,x,vel);
   const forca=limitar((vel-2.4)/17.4)*(.64+.36*abs(normal));
   const lista=campos[lado],inv=1/(.385+.52*largura+.26*forca)**2;
   let centro=lista.find(q=>abs(q.x-x)<.186);
   if(!centro&&lista.length>=5)centro=lista.reduce((a,b)=>abs(a.x-x)<abs(b.x-x)?a:b);
   if(!centro){centro={x,valor:0,inv};lista.push(centro)}
   centro.valor+=forca*(1-centro.valor);centro.inv=min(centro.inv,inv);
   total++;ultimo={x,lado,vel,largura,forca};
   preparar();fixar();solicitar();
   if(total===1)aviso('Lataria danificada · R para reparar e voltar à pista')
 }
 function reparar(){
   const havia=vidro87.soltar(null)||total>0;serie++;finalizar();rota='livre';
   for(const w of moldes){
     if(!w.destino)continue;
     w.o.geometry=w.g;w.destino.dispose();
     if(w.tipo){w.o.material.dispose();w.o.material=w.m}
   }
   for(const {o,base,angulo} of sinais){o.position.copy(base);o.rotation.y=angulo}
   moldes.length=sinais.length=campos[0].length=campos[1].length=total=0;ultimo=null;
   return havia
 }
 return {estado,registrar,reparar,sincronizar,pronto:()=>aguarda,get rota(){return rota}}
})();
const impactos83=(()=>{
 const {abs,sin,cos,PI,hypot,min,max,sign,exp,ceil,atan2}=Math;
 const saturar=x=>max(0,min(1,x)),curva=x=>{x=saturar(x);return x*x*(3-2*x)};
 const rx=1.076,rz=2.36,ativos=new Map(),cool=new Map(),abalo=new Map(),eixos=new WeakMap();
 let total=0,batidas=0,ultimo=null,pulso=0,intervalo=0;
 const comum=()=>!race&&!resgate.ativo&&!festival.ativo&&!arrancada.ativa&&!raliSol.ativa;
 function caixa(x,z,a,b,o){
   const dx=x-o.x,dz=z-o.z,C=abs(b*o.ca+a*o.sa),S=abs(a*o.ca-b*o.sa);
   let d=Infinity,nx=0,nz=0;
   function eixo(u,v,r){
     const p=dx*u+dz*v,h=r-abs(p);
     if(h<=0)return false;
     if(h<d){d=h;nx=p<0?-u:u;nz=p<0?-v:v}
     return true
   }
   if(!eixo(o.ca,-o.sa,o.rx+rx*C+rz*S)||!eixo(o.sa,o.ca,o.rz+rx*S+rz*C)||
      !eixo(b,-a,rx+o.rx*C+o.rz*S)||!eixo(a,b,rz+o.rx*S+o.rz*C))return null;
   return {d,nx,nz,tipo:o.tipo,o}
 }
 function buscar(x,z,yaw,px,pz,py,autos){
   const a=sin(yaw),b=cos(yaw);
   let melhor=null;
   function avaliar(o){
     const h=caixa(x,z,a,b,o);if(!h)return;
     // Se o obstáculo entrou na nossa área, permitir sair sem prender a ré.
     const previo=caixa(px,pz,sin(py),cos(py),o);
     if(previo&&previo.d>h.d+1e-7)return;
     if(!melhor||h.d>melhor.d)melhor=h
   }
   for(const o of circulacao56.proximos83(x,z))avaliar(o);
   for(const o of autos)avaliar(o);
   if(melhor)return melhor;
   for(const f of [-rz,0,rz])for(const l of [-rx,rx]){
      const u=x+a*f+b*l,v=z+b*f-a*l;
      if(circulacao56.faixa83(u,v))continue;
      let nx=0,nz=0;
      if(u< -410||u>19.96)nx=u<0?1:-1;
      else if(abs(v)>310)nz=-sign(v);
      else {
        const dx=u-100*Math.round(u/100),dz=v-100*Math.round(v/100);
        if(abs(dx)<abs(dz))nx=-sign(dx);else nz=-sign(dz)
      }
      return {d:0,nx,nz,tipo:'limite',o:null}
   }
   return null
 }
 function trafego(p,d,dt){
   const perto=[];
   for(const t of traffic){
     if(t.retorno||!t.car.visible)continue;
     const {x,z}=t.car.position;
     if(abs(x-p.x)>7+d||abs(z-p.z)>7+d)continue;
     const theta=t.car.rotation.y,espaco85=malhaUrbana.livre85(t);
     const limite85=Math.min(Math.sqrt(11.6*espaco85),espaco85/Math.max(1e-8,dt));
     const v85=Math.min(t.speed,limite85),lat86=frota85.deslocamento(t,dt);
     perto.push({x,z,x0:x,z0:z,limite85,v85,vx:t.fx*v85*dt-t.fz*lat86,vz:t.fz*v85*dt+t.fx*lat86,ca:cos(theta),sa:sin(theta),rx:t.car.userData?.f56?.w||.97,rz:2.32,tipo:'veículo',t})
   }
   for(const ciclista of cicloviaOrla.fila83){
     if(abs(p.x-12)<5+d&&abs(ciclista.z-p.z)<5+d)
       perto.push({x:12,z:ciclista.z,ca:1,sa:0,rx:.37,rz:.94,tipo:'bicicleta'})
   }
   return perto
 }
 function reagir(p,h,dx,dz,parcela){
   const t=h.o?.t,n=dx*h.nx+dz*h.nz,antes=p.v,vel=abs(antes);
   const afastamento=t?(t.fx*h.nx+t.fz*h.nz)*h.o.v85+(t.fx*h.nz-t.fz*h.nx)*frota85.lateral86(t):0;
   const impactoN=max(0,afastamento-n*antes),direto=abs(n);
   // Dissipação na normal, atrito na tangente e impulso de retorno.
   if(direto>.7)p.v=-sign(antes)*min(5.6,impactoN*(t?.145:.125));
   else p.v=antes*max(.08,.954-.98*direto*direto);
   if(abs(p.v)<.38)p.v=0;
   p.slip=0;
   if(t){
      frota85.impacto(p,h,n,antes,impactoN,parcela);
      t.freando=true;
      abalo.set(t,{t:0,k:min(1,impactoN/14),lado:h.nx*t.fz-h.nz*t.fx})
   }
   if(intervalo<=0&&vel>.55){
      ultimo={tipo:h.tipo,velocidade:vel,normal:impactoN,x:p.x,z:p.z};batidas++;intervalo=.28;
      danos84.registrar(p,h,impactoN);
      if(impactoN>3.4){
         impacto();if(!movimentoSuave.matches)shake=min(.21,.045+.009*impactoN);
         pulso=min(.027,.002*impactoN)*sign(antes)
      }else if(impactoN>1.4)efeito('impacto')
   }
   return impactoN>5
 }
 function conduzir(p,x,z,yaw0,dt){
   const vx=x-p.x,vz=z-p.z,dy=p.yaw-yaw0,d=hypot(vx,vz);
   const autos=trafego(p,d,dt);
   let delta=0;
   for(const o of autos)if(o.t)delta=max(delta,hypot(o.vx,o.vz));
   const n=max(1,ceil((d+delta+2.61*abs(dy))/.18));
   // Projetar os demais veículos no mesmo instante da consulta do GT.
   // O trânsito de fato só é avançado uma vez, por moverTransito.
   function projetar(k){
      for(const o of autos)if(o.t){
         o.x=o.x0+o.vx*k;o.z=o.z0+o.vz*k
      }
   }
   intervalo=max(0,intervalo-dt);
   const dx=vx/n,dz=vz/n,da=dy/n;
   let f=false,bateu=false;p.yaw=yaw0;
   for(let i=0;i<n&&d>1e-8;i++){
     projetar((i+1)/n);
     let nx=p.x+dx,nz=p.z+dz,na=p.yaw+da;
     if(conter88(p,nx,nz,na)){p.v=0;break}
     const h=buscar(nx,nz,na,p.x,p.z,p.yaw,autos);
     if(h){
        // Aproximar o primeiro contato para não deixar uma fresta visível.
        let de=0,ate=1;
        for(let j=0;j<6;j++){
           const k=(de+ate)/2;
           projetar((i+k)/n);
           if(buscar(p.x+dx*k,p.z+dz*k,p.yaw+da*k,p.x,p.z,p.yaw,autos))ate=k;
           else de=k
        }
        p.x+=dx*de;p.z+=dz*de;p.yaw+=da*de;
        projetar((i+1)/n);
        const sentido=sign(p.v)*n/d;
        const antes85=p.v,parcela=(i+de)/n;projetar(parcela);
        if(!bateu)f=reagir(p,h,dx*sentido,dz*sentido,parcela);
        // Conservar o intervalo entre o toque e o fim do passo no alcance.
        // Cada carro percorre o restante com a nova velocidade.
        if(!bateu&&h.o?.t&&antes85*p.v>0&&abs(dx*h.nx+dz*h.nz)>.70*d/n){
           const o=h.o,restante=1-parcela,partes=max(1,ceil(d*restante/.18));
           const vx=dx*n*restante*p.v/(antes85*partes),vz=dz*n*restante*p.v/(antes85*partes);
           for(let j=1;j<=partes;j++){
              const resto=restante*j/partes;
              projetar(parcela+resto);
              const extra=frota85.deslocamento(o.t,dt*resto);
              o.x=o.x0+o.vx*parcela+o.t.fx*o.t.speed*dt*resto-o.t.fz*extra;
              o.z=o.z0+o.vz*parcela+o.t.fz*o.t.speed*dt*resto+o.t.fx*extra;
              if(buscar(p.x+vx,p.z+vz,p.yaw,p.x,p.z,p.yaw,autos))break;
              if(conter88(p,p.x+vx,p.z+vz,p.yaw)){p.v=0;break}
              p.x+=vx;p.z+=vz;
              if(!faixa45.estado&&abs(p.v)>.08)varrer(p)
           }
           break
        }
        bateu=true;
        // Deslizar sem atravessar quinas. A direção só muda se houver espaço.
        const inv=min(0,dx*h.nx+dz*h.nz);
        if(abs(inv)>.70*d/n||p.v===0)break;
        nx=p.x+.84*(1-de)*(dx-h.nx*inv);nz=p.z+.84*(1-de)*(dz-h.nz*inv);na=p.yaw;
        if(buscar(nx,nz,na,p.x,p.z,p.yaw,autos))break
     }
     if(bateu&&conter88(p,nx,nz,na)){p.v=0;break}
     p.x=nx;p.z=nz;p.yaw=na;
     if(!faixa45.estado&&abs(p.v)>.08)varrer(p)
   }
   return f
 }
 function assentar(p,dt){
   const a=sin(p.yaw),b=cos(p.yaw),valores=[];
   let frente=0,tras=0,esq=0,dir=0,base=0,zf=0,zt=0,xe=0,xd=0;
   for(const roda of rodas){
     const eixo=roda.parent,{x,z,y}=eixo.position,ant=eixos.get(eixo);
     const repouso=ant&&abs(y-ant.ultimo)<1e-6?ant.repouso:y;
     const X=p.x+x*b+z*a,Z=p.z-x*a+z*b;
     // Distribuir o contato do pneu nos dois lados do meio-fio.
     const altura=(dx,dz)=>circulacao56.cota83(X+dx,Z+dz);
     const h=.34*altura(0,0)+.165*(altura(.145*a,.145*b)+altura(-.145*a,-.145*b))+
           .105*(altura(.285*a,.285*b)+altura(-.285*a,-.285*b))+.06*(altura(.105*b,-.105*a)+altura(-.105*b,.105*a));
     if(z<0){frente+=h;zf-=z}else{tras+=h;zt+=z}
     if(x<0){esq+=h;xe-=x}else{dir+=h;xd+=x}
     base+=h;valores.push({eixo,repouso,h,x,z})
   }
   base/=max(1,valores.length);
   const arf=atan2(frente-tras,max(1,zf+zt)),rol=atan2(dir-esq,max(1,xe+xd));
   carro.position.set(p.x,.008+base,p.z);carro.rotation.set(arf,p.yaw,rol,'YXZ');
   for(const {eixo,repouso,h,x,z} of valores){
      eixo.position.y=(repouso+h-base+sin(arf)*z-cos(arf)*sin(rol)*x)/(cos(arf)*cos(rol));
      eixos.set(eixo,{repouso,ultimo:eixo.position.y})
   }
   return base
 }
 function vibracao(dt){
    for(const [o,b] of abalo){
       b.t+=dt;const v=b.t<.77&&!movimentoSuave.matches?b.k*sin(24*b.t)*exp(-6.5*b.t):0;
       o.car.rotation.x=-.046*v;o.car.rotation.z=.068*v*b.lado;
       if(b.t>=.77||o.retorno)abalo.delete(o)
    }
    pulso*=exp(-10.4*dt);if(!movimentoSuave.matches)chassi.rotation.x+=pulso*min(1,dt*7)
 }
 // Os pedestres usam a cápsula do tronco contra a caixa orientada varrida.
 function distancia(p,x,z){
   const a=sin(p.yaw),b=cos(p.yaw),dx=x-p.x,dz=z-p.z;
   const l=dx*b-dz*a,k=dx*a+dz*b;
   return {l,k,d:hypot(max(0,abs(l)-rx),max(0,abs(k)-rz))}
 }
 // A pessoa pode se afastar livremente, mas não invadir a projeção da lataria.
 function espera(x,z,u,v){
   const o=walking?parked:player;
   if(!o||(!walking&&abs(o.v)>1.25)||abs(o.x-u)>3.7||abs(o.z-v)>3.7)return false;
   const d=distancia(o,u,v).d;
   return d<.51&&d<=distancia(o,x,z).d+1e-7
 }
 // A queda usa articulações com inércia no esqueleto de caminhada.
 // O piso e a carroceria limitam o movimento em coordenadas do mundo.
 const piso88=(x,z)=>circulacao56.cota83(x,z);
 const livre88=(x,z)=>circulacao56.faixa83(x,z)&&circulacao56.livre(x,z,null,null);
 const fase88=d=>d.bairro?2*PI*(d.q.passos76||0):d.q.passo||0;
 const girar88=(a,b,k)=>a+atan2(sin(b-a),cos(b-a))*k;
 let plano88;
 function sombra88(d){
   const pe=d.root.children.find(m=>m.material?.uniforms?.focos58);
   if(!pe)return;
   plano88??=new T.PlaneGeometry(2.36,2.42);
   const pares=[[0,1],[1,2],[4,5],[5,6],[10,11],[11,12],[7,8],[8,9],[13,14],[14,15]];
   const a=pares.map(()=>new T.Vector4()),b=pares.map(()=>new T.Vector4());
   const m=new T.ShaderMaterial({
     depthWrite:false,transparent:true,polygonOffset:true,polygonOffsetFactor:-1,polygonOffsetUnits:-3,
     uniforms:{a88:{value:a},b88:{value:b}},
     vertexShader:`varying vec2 xz88;void main(){
       xz88=vec2(position.x,-position.y);
       gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);
     }`,
     fragmentShader:`varying vec2 xz88;uniform vec4 a88[10],b88[10];
       void main(){
         float sombra=0.;
         for(int i=0;i<10;i++){
           vec4 a=a88[i],b=b88[i];vec2 u=b.xy-a.xy,v=xz88-a.xy;
           float k=clamp(dot(v,u)/max(.00001,dot(u,u)),0.,1.);
           float h=max(.0,mix(a.z,b.z,k)-a.w),r=a.w+.04+h*.18;
           vec2 p=v-k*u;
           float intensidade=exp(-dot(p,p)/(r*r)-h*5.4)*b.w;
           sombra=max(sombra,intensidade)+.08*min(sombra,intensidade);
         }
         gl_FragColor=vec4(.002,.003,.005,min(.82,sombra));
         #include <colorspace_fragment>
       }`
   });
   const o=new T.Mesh(plano88,m);o.rotation.x=-PI/2;o.position.y=.013;o.name='Apoio do corpo no piso';
   d.root.add(o);d.ao={pe,o,pares,a,b,inv:new T.Matrix4(),v:new T.Vector3()}
 }
 function projetar88(d,f){
   if(!d.ao&&f>.06)sombra88(d);
   if(!d.ao)return;
   const {pe,o,pares,a,b,inv,v}=d.ao,ossos=d.figura.malha.skeleton.bones;
   o.visible=f>.055;pe.visible=!o.visible;if(!o.visible)return;
   inv.copy(d.root.matrixWorld).invert();
   function ponto(i,out,r){
     v.setFromMatrixPosition(ossos[i].matrixWorld).applyMatrix4(inv);
     out.set(v.x,v.z,v.y,r)
   }
   for(let i=0;i<pares.length;i++){
     const [l,k]=pares[i];ponto(l,a[i],i<2?.169:i<6?.092:.072);
     ponto(k,b[i],i<2?.73:.57);
     if(i===0){
       // O osso 1 começa na pelve. A caixa torácica se estende ao pescoço.
       ponto(2,b[i],.73);b[i].x=mix(a[i].x,b[i].x,.78);b[i].y=mix(a[i].y,b[i].y,.78);
       b[i].z=mix(a[i].z,b[i].z,.78)
     }else if(i===1){a[1].copy(b[0]);a[1].w=.124}
   }
 }
 // Testar a aproximação aos segmentos da figura, incluindo a ponta dos pés.
 // Um carro que já se afasta nunca fica preso pelo contato anterior.
 function conter88(p,x,z,yaw){
   if(!ativos.size)return false;
   const prox={x,z,yaw};
   for(const d of ativos.values()){
     if(d.tempo<.148&&abs(p.v)<10.6&&!d.leve&&d.vx*d.frente+d.vz*d.fundo>2.15)continue;
     if(!d.forma||abs(x-d.px)>4.5||abs(z-d.pz)>4.5)continue;
     for(const q of d.forma){
        const b=distancia(prox,q.x,q.z).d;
        if(b<q.raio&&b+1e-6<distancia(p,q.x,q.z).d)return true
     }
   }
   return false
 }
 function envolver88(d){
   const ossos=d.figura.malha.skeleton.bones;
   if(!d.forma){
     d.forma=[0,2,5,6,11,12,8,9,14,15].map((i,j)=>({i,raio:(j===0?.253:j===1?.17:j<6?.145:.09)*d.root.scale.y}))
   }
   for(const q of d.forma){
     const a=ossos[q.i].matrixWorld.elements;
     q.x=a[12];q.z=a[14]
   }
 }
 // O pivô do tornozelo não inclui a ponta do sapato. Procurar o
 // apoio mais próximo na pele, já deformada, em cada direção do GT.
 function contorno88(d,p){
    const {root,figura}=d,m=figura.malha;
    const v=d.amostra||(d.amostra=new T.Vector3()),n=m.geometry.attributes.position.count;
    const sa=sin(p.yaw),ca=cos(p.yaw),limite=piso88(p.x,p.z)+1.27;
    const apoios=d.apoios??=Array.from({length:12},()=>({raio:.027}));
    for(const q of apoios)q.folga=Infinity;
    const salto=max(1,Math.floor(n/4900));
    for(let i=0;i<n;i+=salto){
       m.getVertexPosition(i,v).applyMatrix4(m.matrixWorld);
       if(v.y>limite)continue;
       const dx=v.x-p.x,dz=v.z-p.z;
       const u=ca*dx-sa*dz,w=sa*dx+ca*dz;
       const a=abs(u)-rx,b=abs(w)-rz;
       if(a>.085||b>.085)continue;
       const indice=a>b?(u<0?0:3)+(w< -1?0:w>1?2:1):(w<0?6:9)+(u<-.44?0:u>.44?2:1);
       const q=apoios[indice],f=max(a,b);
       if(f<q.folga){q.folga=f;q.x=v.x;q.z=v.z}
    }
    return apoios.filter(a=>a.folga<.085)
 }
 // Perna e mão junto ao veículo exigem espaço além do quadril.
 // Limitar a projeção no plano do GT pela face mais próxima.
 function separar88(d,p){
   if(!p)return;
   const s=sin(p.yaw),c=cos(p.yaw);
   const apoio=distancia(p,d.px,d.pz).d<1.34?d.forma.concat(contorno88(d,p)):d.forma;
   for(let n=0;n<3;n++){
     let dx=0,dz=0,maior=0;
     for(const q of apoio){
       const {l,k,d:r}=distancia(p,q.x,q.z);
       if(r>=q.raio)continue;
       let u=l-sign(l)*min(rx,abs(l)),v=k-sign(k)*min(rz,abs(k));
       if(r<.00001){
          if(rx-abs(l)<rz-abs(k))u=(sign(l)||1)*(q.raio+rx-abs(l));
          else v=(sign(k)||1)*(q.raio+rz-abs(k))
       }else{u*=q.raio/r-1;v*=q.raio/r-1}
       const w=hypot(u,v);if(w<=maior)continue;
       maior=w;dx=c*u+s*v;dz=-s*u+c*v
     }
     if(maior<.00015||!livre88(d.px+dx,d.pz+dz))break;
     d.px+=dx;d.pz+=dz;
     for(const q of apoio){q.x+=dx;q.z+=dz}
   }
 }

 function varrer(p){
   const vel=abs(p.v),s=sign(p.v);
   function pessoa(q,figura,bairro){
     if(!figura||q.sentado)return;
     const root=figura.root;
     if(!root.visible||ativos.has(root)||cool.has(root))return;
     const {x,z}=root.position;
     if(abs(x-p.x)>3.35||abs(z-p.z)>3.35)return;
     const c=distancia(p,x,z);
     if(c.d>.318*root.scale.y||c.k*s>.08)return;
     const a=sin(p.yaw),b=cos(p.yaw),frente=-a*s,fundo=-b*s,leve=vel<3;
     const sinal=c.l<0?-1:1;
     let melhor=-Infinity,tx=x,tz=z,saida=sinal;
     // Avaliar a faixa inteira e também a extensão do tronco e das pernas.
     for(const lado of [sinal,-sinal])for(const desvio of leve?[1.53,1.35,1.04]:[1.91,1.71,1.55,2.24])
      for(const f of [1,.63]){
       const u=lado*desvio-c.l,avan=(leve?.42:min(2.84,.87+vel*.134))*f;
       const dx=b*u+frente*avan,dz=-a*u+fundo*avan;
       const n=ceil(hypot(dx,dz)/.125);
       for(let i=1;i<=n;i++){
         const px=x+dx*i/n,pz=z+dz*i/n;
         if(!livre88(px,pz))break;
         const l=abs(c.l+u*i/n),lateral=min(1,l/(leve?1.5:1.78));
         const folga=(leve||livre88(px+.84*frente,pz+.84*fundo)&&livre88(px-.89*frente,pz-.89*fundo))?.48:0;
         const nota=lateral*3+folga+i/n*.67+f*.56-(lado!==sinal?.17:0)-abs(u)*.076;
         if(nota>melhor){melhor=nota;tx=px;tz=pz;saida=lado}
       }
     }
     const k=saturar((vel-3)/12);
     const dur=leve?1.09:.86-.15*k;
     const vx=(tx-x)*(leve?1.7:1.74)/dur,vz=(tz-z)*(leve?1.7:1.74)/dur;
     const impulso=leve?0:min(7.15,vel*.786);
     const extra=max(0,impulso-vx*frente-vz*fundo);
     const d={q,figura,root,bairro,x,z,y:root.position.y,ang:root.rotation.y,tx,tz,
       px:x,pz:z,vx:vx+extra*frente,vz:vz+extra*fundo,k,dur,frente,fundo,
       angulo:atan2(frente+.175*saida*b,fundo-.175*saida*a),tempo:0,leve,velocidade:vel,
       fase:leve?'desvio':'queda',solo:leve?.9:1.64+min(.74,vel*.039),sinal:saida,
       mola:new Map(),inclina:0,omega:1.47+1.31*k,volta:0,passo:0,caminho:[],pousou:false};
     ativos.set(root,d);total++;
     p.v*=leve?.48:.765+.055*k;
     if(!leve){efeito('impacto');if(!movimentoSuave.matches)shake=max(shake,.066)}
     if(!intervalo){aviso(leve?'Pedestre próximo · reduza a velocidade':'Impacto com pedestre · freie e aguarde');intervalo=.42}
   }
   for(const q of calcada76)pessoa(q,q.person,false);
   for(const q of bairros37.fluxo76||[])pessoa(q,q.figura,true)
 }
 function soltar(d){
   const {root,figura,ang,x,y,z}=d;
   if(d.ao){d.ao.o.removeFromParent();d.ao.o.material.dispose();d.ao.pe.visible=true}
   root.position.set(x,y,z);root.rotation.set(0,ang,0);
   const ossos=figura.malha.skeleton.bones;
   ossos[0].rotation.set(0,0,0,'XYZ');ossos[7].rotation.reorder('XYZ');ossos[13].rotation.reorder('XYZ');ossos[5].rotation.set(0,0,0);ossos[11].rotation.set(0,0,0);
   figura.animate(fase88(d),d.bairro?d.q.vel76||0:0,{tempo:elapsed,relogio:elapsed,dist2:4,comprimento:d.bairro?1.252:undefined});
   ativos.delete(root);cool.set(root,1.06)
 }
 // Integração semi-implícita em passos curtos. Cada junta conserva a
 // velocidade angular entre quadros e encontra seus próprios limites.
 function junta88(d,id,alvo,w,lo,hi,dt,impulso=0){
   let j=d.mola.get(id);
   if(!j){j={q:0,v:impulso};d.mola.set(id,j)}
   const n=max(1,ceil(dt*180)),h=dt/n;
   for(let i=0;i<n;i++){
      j.v+=h*(w*w*(alvo-j.q)-1.39*w*j.v);
      j.q+=h*j.v;
      if(j.q<lo||j.q>hi){j.q=min(hi,max(lo,j.q));j.v*=-.14}
   }
   return j.q
 }
 function tombar88(d,dt){
   const n=max(1,ceil(dt*180)),h=dt/n;
   for(let i=0;i<n;i++){
     d.omega+=h*(10.15*sin(d.inclina)-.94*d.omega);
     d.inclina+=h*d.omega;
     if(d.inclina>=1.558){
        d.inclina=1.558;
        if(!d.pousou){d.toque=d.tempo;d.pousou=true;d.omega*=-.138}
        else d.omega=0
     }
   }
 }
 // Encontrar o apoio na pele já deformada, levando em conta a altura
 // do piso sob o corpo. Não aplicar ao quadril a altura de uma raiz aérea.
 const contatos88=new WeakMap();
 // Para a sola guardar a superfície inferior por célula em vez de
 // depender da ordem dos vértices. Para a queda, somar os extremos das
 // três projeções do corpo. O cache é próprio de cada traje e nível.
 function amostras88(g){
   const existente=contatos88.get(g);if(existente)return existente;
   const p=g.attributes.position,sola=new Map(),corpo=new Map();
   function extremo(tab,chave,v,i){
      const e=tab.get(chave);
      if(!e||v<e.v)tab.set(chave,{v,i})
   }
   function faces(a,b,c,i,d){
      const cel=Math.floor(a*27)*256+Math.floor(b*27)+d*131072;
      extremo(corpo,cel,c,i);extremo(corpo,cel+65536,-c,i)
   }
   for(let i=0;i<p.count;i++){
      const x=p.getX(i),y=p.getY(i),z=p.getZ(i);
      if(y<.216)extremo(sola,Math.floor(x*125)*1024+Math.floor(z*125),y,i);
      faces(x,y,z,i,0);faces(y,z,x,i,1);faces(x,z,y,i,2)
   }
   const pes=Array.from(sola.values(),e=>e.i);
   const completo=new Set(pes);
   for(const e of corpo.values())completo.add(e.i);
   const a={pes,todos:Array.from(completo)};
   contatos88.set(g,a);return a
 }
 function apoiar88(d,pelve,peso,emPe=false){
   const m=d.figura.malha,raiz=d.root,v=d.amostra||(d.amostra=new T.Vector3());
   raiz.updateMatrixWorld(true);
   const {pes,todos}=amostras88(m.geometry),indices=emPe&&pes.length?pes:todos;
   let baixo=Infinity;
   const base=piso88(d.px,d.pz);
   for(const i of indices){
      m.getVertexPosition(i,v).applyMatrix4(m.matrixWorld);
      const piso=d.px>11.65?base:piso88(v.x,v.z);
      baixo=min(baixo,v.y-piso)
   }
   const ajuste=((emPe?.002:.003)-baixo)/raiz.scale.y;
   pelve.position.y+=emPe?min(.044,max(-.038,ajuste)):ajuste*(ajuste>0?1:peso);
   raiz.updateMatrixWorld(true)
 }

 // Na recuperação, fechar as duas cadeias do quadril ao tornozelo no
 // referencial do corpo. Os comprimentos vêm dos ossos de cada pessoa.
 function firmar88(d,ossos,r){
   const f=curva((r+.006)/.26)*(1-curva((r-.84)/.15));
   if(!f)return;
   const P=ossos[0],a=d.ik??={tronco:new T.Quaternion(),coxa:new T.Quaternion(),pe:new T.Quaternion(),rot:new T.Euler(),p:new T.Vector3()};
   const curvaP=curva((r-.38)/.505);
   const alvo=mix(.173,.918,curvaP);
   P.position.y=mix(P.position.y,alvo,f);
   a.tronco.copy(P.quaternion).invert();
   for(let i=0;i<2;i++){
      const s=i?1:-1,k=4+6*i,C=ossos[k],J=ossos[k+1],A=ossos[k+2];
      const L=J.position.length(),K=A.position.length(),par=s*d.sinal;
      const h=a.p.copy(C.position).applyQuaternion(P.quaternion).y;
      const dy=max(.026,alvo+h-.091);
      const dobrar=curva((r-.15-.055*par)/.43);
      const z=mix(.658+.058*par,.172+.04*par,dobrar)*(1-curva((r-.58)/.31))+.036;
      const x=s*(.066+.068*dobrar)*(1-.79*curvaP);
      const v=hypot(dy,x),dist=min(L+K-.002,max(abs(L-K)+.002,hypot(v,z)));
      const alpha=atan2(z,v)+Math.acos(max(-1,min(1,(L*L+dist*dist-K*K)/(2*L*dist))));
      const beta=-Math.acos(max(-1,min(1,(dist*dist-L*L-K*K)/(2*L*K))));
      a.coxa.setFromEuler(a.rot.set(alpha,0,atan2(x,dy),'ZXY'));
      a.pe.setFromEuler(a.rot.set(beta,0,0,'XYZ')).premultiply(a.coxa).invert();
      C.quaternion.slerp(a.coxa.premultiply(a.tronco),f);
      J.rotation.x=mix(J.rotation.x,beta,f);
      A.quaternion.slerp(a.pe,f)
   }
 }
 function pose(d,dt){
   const {root,figura,sinal,k,tempo:t}=d;
   const ossos=figura.malha.skeleton.bones,[pelve,peito,pescoco]=ossos;
   const recuo=d.fase==='retorno',movendo=d.metros/max(.001,dt);
   if(recuo||d.leve)d.passo+=min(d.metros,dt*1.55)*2*PI/1.252;
   const final=curva((d.restante??10)/.4);
   const alvoV=recuo?min(1.5,movendo)*final:d.leve?min(1.47,movendo):0;
   d.ritmo=mix(d.ritmo||0,alvoV,1-exp(-dt*10));
   figura.animate(fase88(d)+d.passo,d.ritmo,
      {relogio:elapsed,tempo:elapsed,dist2:2,comprimento:1.252});
   const levantar=curva((t-d.solo)/1.48),peso=1-levantar;
   const abertura=curva(t/.15)*peso;
   if(!d.leve&&peso>0)tombar88(d,dt);
   const f=d.leve?0:d.inclina/1.558*peso;
   // Recolher uma perna, sentar com a mão atrás, trazer o peito sobre
   // os pés e só então estender os joelhos para se levantar.
   const r=d.leve?0:saturar((t-d.solo)/1.48);
   const subir=curva((r-.535)/.4),sentar=curva((r-.015)/.42)*(1-subir);
   const puxar=curva((r+.035)/.46)*(1-subir);
   const agachar=curva((r-.24)/.32)*(1-subir);
   const braco=curva((r-.06)/.33)*(1-curva((r-.53)/.26));
   const angulo=d.inclina*(1-curva((r-.19)/.572));
   const pouso=d.pousou?curva((t-d.toque+.08)/.34):0;
   
   const encostar=curva(f/.96);
   const rolar=sinal*(.058*abertura+.26*sentar+.063*encostar);
   pelve.rotation.set(angulo,0,-rolar,'ZXY');
   peito.rotation.x=mix(peito.rotation.x,-.148-.17*(1-pouso),abertura)-.894*sentar-.298*agachar;
   peito.rotation.y=mix(peito.rotation.y,-sinal*.126,abertura)-.36*sinal*sentar;
   peito.rotation.z+=.056*abertura*sinal;
   pescoco.rotation.x=mix(pescoco.rotation.x,-.226-.12*(1-pouso),abertura);
   const traje=figura.malha.geometry.userData.traje80;
   for(let i=0;i<2;i++){
     const [coxa,joelho,tornozelo,ombro,cotovelo]=ossos.slice(4+i*6,9+i*6);
     const s=i?1:-1,lado=s*sinal,aberto=lado>0;
     const amortecer=.5-.5*lado;
     if(!d.leve&&peso>0){
       const alto=.36+.28*k+.19*lado;
       const relax=aberto?.263:.093;
       const alvo=mix(alto,relax,pouso)+.36*puxar*(aberto?1.35:.74);
       const sentada=mix(.46,1.59,curva((r-.19)/.48))*(aberto?1.09:.96);
       const alvoJ=-alvo*(1.72+.09*amortecer)-.18*(1-pouso)-.29*agachar;
       const u=junta88(d,i,alvo,11+amortecer,0,1.84,dt,1.61*k+lado*.71);
       const v=junta88(d,i+2,alvoJ,15+lado,-2.47,0,dt,-2.7*k);
       const a=curva((t-.058)/.265)*(1-curva((r-.79)/.19));
       const apoiar=puxar*(aberto?1:.965);
       coxa.rotation.set(mix(coxa.rotation.x,mix(u,sentada,apoiar),a),s*(.113*encostar+.23*agachar),s*(mix(.054,.143+.054*lado,encostar)+.2*agachar)*a,'ZXY');
       joelho.rotation.set(mix(joelho.rotation.x,mix(v,aberto?-2.13:-1.68,apoiar),a),0,0);
       tornozelo.rotation.set(mix(tornozelo.rotation.x,mix(-.216-.34*(u+v),.41,apoiar),a),-s*.14*a,0)
     }
     // Não girar um braço costurado ao bolso nem deslocar o cotovelo do telefone.
     if(traje===135||traje===137&&s>0)continue;
     const sustentar=aberto?-.66:-.21;
     const apoio=d.leve?0:braco*(aberto?.65:1);
     const flex=junta88(d,4+i,mix(.79+.24*lado+.28*k,.08*sustentar,pouso)+.7*agachar,12.6+lado,-.46,1.89,dt,2.64+lado);
     const dobra=junta88(d,6+i,mix(.98+.20*lado,.09+.116*amortecer,pouso)+.56*agachar,16+lado,.025,2.18,dt,2.45);
     const abrir=junta88(d,8+i,mix(.84+.24*lado,.49+.127*lado,pouso)+.17*agachar,10.7,.05,1.31,dt,1.72+1.7*k);
     ombro.rotation.set(mix(mix(ombro.rotation.x,flex,abertura),aberto?.93:-.558,apoio),mix(ombro.rotation.y,s*.206,abertura),
        mix(ombro.rotation.z,s*(abrir-.115*apoio),abertura),'ZXY');
     cotovelo.rotation.x=mix(mix(cotovelo.rotation.x,dobra,abertura),aberto?.83:.19,apoio)
   }
   if(d.leve)peito.rotation.z+=.183*sinal*abertura;
   if(!d.leve&&peso>.001){
      pelve.position.y=mix(pelve.position.y,.16,1-cos(angulo));
      firmar88(d,ossos,r);
      apoiar88(d,pelve,curva(t/.08)*curva(peso/.12))
   }else apoiar88(d,pelve,1,true);
   envolver88(d);
   if(!recuo){
     separar88(d,walking?parked:player);
     root.position.set(d.px,piso88(d.px,d.pz),d.pz);
     root.updateMatrixWorld(true)
   }
   projetar88(d,f)
 }

 // Recalcular o trajeto de volta se o GT estacionar no meio do caminho.
 // Os nós ficam nos cantos do obstáculo e nos trechos livres percorridos.
 function trajeto88(d,auto){
    const x=d.px,z=d.pz;
    if(auto&&distancia(auto,d.x,d.z).d<.57)return [];
    function livre(a,b){
      const n=ceil(hypot(b.x-a.x,b.z-a.z)/.107);
      let ant=auto?distancia(auto,a.x,a.z).d:0;
      for(let i=1;i<=n;i++){
        const u=mix(a.x,b.x,i/n),v=mix(a.z,b.z,i/n);
        if(!livre88(u,v))return false;
        if(auto){
          const h=distancia(auto,u,v).d;
          if(h<.5&&h<=ant+.000001)return false;
          ant=h
        }
      }
      return true
    }
    const ns=[{x,z,c:0},{x:d.x,z:d.z}];
    if(livre(ns[0],ns[1]))return [ns[1]];
    if(auto){
       const a=sin(auto.yaw),b=cos(auto.yaw);
       for(const h of [.535,.82])for(const l of [rx+h,-rx-h])for(const k of [-rz-h,rz+h]){
         const u=auto.x+b*l+a*k,v=auto.z-a*l+b*k;
         if(livre88(u,v))ns.push({x:u,z:v})
       }
    }
    for(let i=1;i<d.caminho.length;i+=4)ns.push({...d.caminho[i]});
    for(;;){
       let o=null;
       for(const p of ns)if(!p.usado&&p.c!=null&&(!o||p.c<o.c))o=p;
       if(!o)return [];
       if(o===ns[1]){
         const via=[];
         for(let p=o;p.de;p=p.de)via.unshift({x:p.x,z:p.z});
         return via
       }
       o.usado=true;
       for(const p of ns)if(!p.usado){
          const c=o.c+hypot(o.x-p.x,o.z-p.z);
          if((p.c==null||p.c>c)&&livre(o,p)){p.c=c;p.de=o}
       }
    }
 }
 function retorno88(d,auto,dt){
    const {px,pz,x,z}=d;
    d.restante=hypot(x-px,z-pz);
    if(d.restante<.012)return true;
    if(!d.via||!d.via.length&&d.tempo>=d.rever){
       d.via=trajeto88(d,auto);d.rever=d.tempo+.21
    }
    if(!d.via.length){d.inicioPasso=null;return false}
    const alvo=d.via[0],dx=alvo.x-px,dz=alvo.z-pz,r=hypot(dx,dz);
    if(d.inicioPasso==null)d.inicioPasso=d.tempo;
    const vel=min(1.46,.245+2.65*d.restante,.12+4.6*(d.tempo-d.inicioPasso));
    const u=min(1,dt*vel/max(.00001,r)),a=px+dx*u,b=pz+dz*u;
    const h=auto?distancia(auto,a,b).d:1;
    if(!livre88(a,b)||h<.48&&h<=distancia(auto,px,pz).d){
       d.via=null;return false
    }
    d.px=a;d.pz=b;d.direcao=atan2(-dx,-dz);
    if(u===1)d.via.shift();
    return false
 }
 function atualizar(dt){
    if(!dt)return;
    for(const [r,t] of cool){if(t<=dt)cool.delete(r);else cool.set(r,t-dt)}
    for(const d of ativos.values()){
       const {root,x,y,z,tx,tz,ang,leve,solo,px,pz}=d;
       const t=d.tempo+=dt,local=walking?parked:player;
       if(hypot(player.x-x,player.z-z)>74){soltar(d);continue}
       const fim=solo+(leve?0:1.48);
       d.fase=t>fim?'retorno':leve?'desvio':!d.pousou?'queda':t<solo?'chao':'levantar';
       if(t>fim){
          if(retorno88(d,local,dt)){soltar(d);continue}
       }else if(t<d.dur+.45){
          const n=max(1,ceil(dt*120)),h=dt/n;
          for(let i=0;i<n;i++){
            const w=leve?5.35:5.15+1.4*d.k;
            const ax=w*w*(tx-d.px)-1.95*w*d.vx,az=w*w*(tz-d.pz)-1.95*w*d.vz;
            d.vx+=h*ax;d.vz+=h*az;
            const a=d.px+h*d.vx,b=d.pz+h*d.vz;
            if(livre88(a,b)){d.px=a;d.pz=b}
            else if(livre88(a,d.pz)){d.px=a;d.vz=0}
            else if(livre88(d.px,b)){d.pz=b;d.vx=0}
            else d.vx=d.vz=0
          }
       }
       d.metros=hypot(px-d.px,pz-d.pz);
       let alvo=girar88(ang,d.angulo,curva(t/(leve?.37:.39)));
       if(t>fim){
          const volta=d.direcao??atan2(d.px-x,d.pz-z);
          alvo=girar88(root.rotation.y,girar88(ang,volta,curva(d.restante/.48)),1-exp(-13*dt))
       }
       root.rotation.y=alvo;
       const altura=mix(y,piso88(d.px,d.pz),curva(t/.125));
       root.position.set(d.px,altura,d.pz);root.visible=true;
       pose(d,dt);
       if(t<fim){
          const p=d.caminho.at(-1);
          if(!p||hypot(px-p.x,pz-p.z)>.09)d.caminho.push({x:px,z:pz})
       }
    }
    vibracao(dt)
 }
 function limpar(){
   for(const d of ativos.values())soltar(d);
   for(const [t] of abalo)t.car.rotation.x=t.car.rotation.z=0;
   ativos.clear();cool.clear();abalo.clear();intervalo=pulso=0;ultimo=null
 }
 return {espera,assentar,comum,conduzir,atualizar,limpar,estado:r=>ativos.get(r)||null,
    ocupado:r=>ativos.has(r),get total(){return total},get batidas(){return batidas},get ultimo(){return ultimo}}
})();
function reset(){
 if(rastro.ativo)return rastro.pausa();
 if(resgate.ativo)return resgate.pausa();
 if(festival.ativo)return festival.pausa();
 if(race)return pausaProva();
 if(walking){caminhar();return}
 impactos83.limpar();const reparado84=danos84.reparar();
 const {vertical,q}=rua(player);
 if(vertical){player.x=q.x+2.6;player.z=clamp(q.z,-298,298);player.yaw=0}
 else{player.z=q.z+2.6;player.x=clamp(q.x,-398,-2);player.yaw=-PI/2}
 recentrar();aviso(reparado84?'Carro reparado e reposicionado.':'Carro reposicionado na pista.');
}
function step(dt){
 comandos90.lerMouse();controle91.olhar(dt);
 if(embarque56.ativo)return;
 if(arrancada.ativa)return arrancada.passo(dt);
 if(vooLivre.ativo)return vooLivre.passo(dt);
 if(race?.rival){
  const r=race;
  r.sobra+=dt;
  while(r.sobra+1e-10>=desafioGT.dt&&!paused){
   r.sobra-=desafioGT.dt;
   atualizarFisica(desafioGT.dt);
  }
 }else atualizarFisica(dt);
}
function atualizarFisica(dt){
 if(resgate.conectando){resgate.transicao(dt);return}
 if(race?.count>0){
  const prev=Math.ceil(race.count);race.count=Math.max(0,race.count-dt);if(race.rival&&race.count<1e-10)race.count=0;if(Math.ceil(race.count)<prev){if(!race.count)efeito("largada");else bip()}
  flux=balancoOrla(player.t,0,false,false,false,false);return
 }
 const pad=controle91.entrada;
 const p=player,forward=keys.has('KeyW')||keys.has('ArrowUp'),reverse=keys.has('KeyS')||keys.has('ArrowDown'),hand=keys.has('Space')||!!pad?.b;
 const esquerda=keys.has('KeyA')||keys.has('ArrowLeft'),direita=keys.has('KeyD')||keys.has('ArrowRight');
 const turnoTeclado=esquerda||direita||forward||reverse;
 const turn=pad&&!(walking?turnoTeclado:esquerda||direita)?-pad.esq.x:Number(esquerda)-Number(direita);
 p.steer=mix(p.steer,turn,1-Math.exp(-dt*comandos90.resposta(p.steer,turn)));
 const pedal=pad&&!walking&&!forward&&!reverse?(pad.lt>0?-pad.lt:pad.rt):0;
 const analogico=pad&&walking&&!turnoTeclado;
 const gas=analogico?-pad.esq.y:pedal?Math.sign(pedal):Number(forward)-Number(reverse);
 if(festival.fase==='base'){festival.mover(dt,gas,turn);return}
 if(rastro.ativo&&rastro.passo(dt,gas,turn))return;
 faixa45.preparar(dt);
 if(walking){
  boost=cooling=false;
  const pe=livrePe63(),girar=pe&&keys.has('KeyQ');
  const lado=pe&&!girar?turn:0;
  if(!pe||girar)p.yaw+=turn*dt*(rastro.ativo?2.08:2.28);
  // Só a seta de avanço mantida no painel de toque inicia a corrida.
  // Deslizar para outra seta desfaz o gesto mesmo com o dedo na tela.
  let toqueLongo63=false;
  if(pe&&gas>0)for(const {inicio,botao} of dedos63.values()){
     if(botao?.dataset.key==='KeyW'&&elapsed-inicio>=.43){toqueLongo63=true;break}
  }
  const correr58=pad?.a||toqueLongo63||keys.has('ShiftLeft')||keys.has('ShiftRight')||(!pe&&matchMedia('(pointer:coarse)').matches);
  const casa58=circulacao56.estado,escada58=casa58?.l.c.pisos[0].escada;
  let velocidade58=correr58?5.15:2.46;
  if(correr58){
     velocidade58=mix(2.46,velocidade58,circulacao56.ritmoPorta(p.x,p.z));
     p.v=clamp(p.v,-velocidade58,velocidade58)
  }
  if(escada58&&Math.abs(casa58.x-escada58.x)<escada58.w*.5){
     // Frear já no patamar, em ambos os sentidos. O apoio dos pés é
     // calculado no degrau mesmo quando a câmera acompanha a rampa.
     const d=Math.max(0,escada58.z0-casa58.z,casa58.z-escada58.z1);
     if(d<.65){
        velocidade58=mix(correr58?1.30:.78,velocidade58,clamp((d-.075)/.575,0,1));
        p.v=clamp(p.v,-velocidade58,velocidade58)
     }
  }
  // A locomoção usa a frente da lente. Girar o corpo não gira a câmera.
  // O comprimento unitário mantém a mesma velocidade nas diagonais.
  const comprimento=Math.hypot(lado,gas),a=p.yaw+(pe?desvio63:0);
  let du=0,dv=0;
  if(pe){
    marcha92.mover(p,dt,lado,gas,comprimento,velocidade58,analogico,a);
    const passo=p.v*dt/(comprimento||1),s=Math.sin(a),c=Math.cos(a);
    du=-(gas*s+lado*c)*passo;dv=(lado*s-gas*c)*passo;
  }else{
    marcha92.limpar();corpo63=0;
    p.v=mix(p.v,gas*velocidade58,1-Math.exp(-dt*13));
    du=-Math.sin(p.yaw)*p.v*dt;dv=-Math.cos(p.yaw)*p.v*dt
  }
  const x=clamp(p.x+du,-409,142),z=clamp(p.z+dv,-308,308);
  const andou=circulacao56.deslocar(p,x,z,parked,caminhoPe56,p.yaw+(pe?corpo63:0));
  if(andou)stride+=Math.sign(p.v)*andou*3;
  if(pe){
    marcha92.contato(p,dt,andou);
    if(!andou)p.v=0
  }
  if(rastro.ativo)rastro.caminhou(gas);
  p.t=simularFluido(p.t,dt,false,0,done.includes(0));moverTransito(dt);faixa45.passo(dt);return;
 }
 const vi=p.v,eletrico=resgate.ativo&&keys.has('KeyB');
 braking=eletrico||hand||gas*p.v<0;
 accelerating=!hand&&gas!==0&&!braking;
 cooling=keys.has('KeyQ')||!!pad?.lb;
 boost=!cooling&&gas===1&&accelerating&&p.t<110&&(!!pad?.a||keys.has('ShiftLeft')||keys.has('ShiftRight'));
 if(eletrico)p.v=resgate.frear(p.v,dt);
 else p.v=desafioGT.acelerar(p.v,p.t,gas,hand,braking,boost,cooling,dt);
 // O sinal decide o sentido, o curso do gatilho dosa a força longitudinal.
 if(pedal&&!hand&&Math.abs(pedal)<1){
    const base=braking?desafioGT.acelerar(vi,p.t,0,false,false,false,false,dt):vi;
    p.v=mix(base,p.v,Math.abs(pedal))
 }
 p.v=clamp(comandos90.frear(vi,p.v,gas,hand,dt),-12,51);
 if(comandos90.espera){braking=true;accelerating=false}
 // Na primeira aproximação, reduzir a velocidade para o jogador interagir.
 if(resgate.ativo)resgate.passo(dt,vi,p.v,eletrico,cooling);
 if(!race&&!resgate.ativo&&pilot.assist&&!postalOrla.destino()&&(festival.ativo||plantao.destino()||traco51.destino()||!livre())){
 const m=plantao.destino()||traco51.destino()||(festival.ativo?festival.destino():mission()),dist=D(p,m),toward=(p.x-m.x)*Math.sin(p.yaw)+(p.z-m.z)*Math.cos(p.yaw);
 if(!assisted&&p.v>0&&dist<65&&toward>0&&Math.abs((p.x-m.x)*Math.cos(p.yaw)-(p.z-m.z)*Math.sin(p.yaw))<(plantao.destino()?5.4:4.14)){
  const limit=Math.sqrt(Math.max(0,34*(toward-3)));
  if(p.v>limit){p.v=limit;braking=true;accelerating=false}
  if(toward<=3.1){p.v=0;assisted=true;limpar()}
 }
 }
 faixa45.frear(dt);
 const prev=p.t;
 boost=boost&&accelerating;
 flux=balancoOrla(p.t,p.v,accelerating,!race&&done.includes(0),boost,cooling);
 p.t+=flux.taxa*dt;
 if(prev<=110&&p.t>110)aviso('Motor quente · Segure Q para ventilar');
 // Direção progressiva. O ângulo da carroceria e a trajetória se separam
 // por instantes quando o freio de mão reduz a aderência traseira.
 const yawInicio56=p.yaw;
 const {x,z}=desafioGT.mover(p,hand,dt);
 let forte=false;
 if(impactos83.comum()){
   forte=impactos83.conduzir(p,x,z,yawInicio56,dt)
 }else{
 const dx=-Math.sin(p.yaw),dz=-Math.cos(p.yaw);
 const via56=!race&&!resgate.ativo&&!arrancada.ativa&&!festival.ativo&&
    (circulacao56.viaNova(x,z)||circulacao56.viaNova(p.x,p.z));
 let hit=false;
 if(via56){
   const n=Math.max(1,Math.ceil(Math.hypot(x-p.x,z-p.z)/.59));
   for(let j=1;j<=n&&!hit;j++){
     const k=j/n;
     if(!circulacao56.dirigivel(mix(p.x,x,k),mix(p.z,z,k),mix(yawInicio56,p.yaw,k)))hit=true
   }
 }
 for(let side of [-1,1]){
  const xx=x+side*1.21*dx,zz=z+side*1.21*dz;
  if(xx>8.86||xx< -409.3||Math.abs(zz)>309.4)hit=true;
  if(!via56)for(let b of borders)if(Math.abs(xx-b.x)<b.w+5.99&&Math.abs(zz-b.z)<b.d+5.99)hit=true;
  if(!race&&!resgate.ativo)for(let {car,ang} of traffic){
   if(!car.visible)continue;
   const ax=xx-car.position.x,az=zz-car.position.z;
   if(Math.abs(ax)>4||Math.abs(az)>4)continue;
   const perp=ax*Math.cos(ang)-az*Math.sin(ang),parallel=ax*Math.sin(ang)+az*Math.cos(ang);
   if(Math.abs(perp)<1.94&&Math.abs(parallel)<3.08&&dx*ax*p.v+dz*az*p.v<0)hit=true;
  }
 }
 forte=hit&&Math.abs(p.v)>5;
 if(!hit){p.x=x;p.z=z}
 else{
  if(Math.abs(p.v)>5){impacto();shake=.15}
  if(via56)p.yaw=yawInicio56;
  p.v*=-.17;p.slip=0;
 }
 }
 volta27.passo(dt,prev,forte,vi);
 for(const w of rodas)w.rotation.x-=p.v*dt/.364;
 if(race)andamento(dt);else if(!resgate.ativo){moverTransito(dt);if(festival.fase==='viagem')festival.transportar(dt)}
 faixa45.passo(dt,prev);
}
const movimentoSuave=matchMedia('(prefers-reduced-motion: reduce)');
let cargaLateral=0,balancoLongitudinal=0;
function atualizarCarro(dt){
 const p=player;
 const driver=walking?parked:p;
 if(!walking&&circulacao56.estado)circulacao56.sair();
 const pista56=impactos83.assentar(driver,dt);
 const alturaPe56=walking?(rastro.altura(p.x,p.z)??circulacao56.altura(p.x,p.z)):pista56;
 const interior56=walking&&!rastro.ativo&&circulacao56.visao(p.x,p.z);
 avatar.root.visible=walking;
 if(walking){
  avatar.root.position.set(p.x,alturaPe56,p.z);
  avatar.root.rotation.y=p.yaw+(livrePe63()?corpo63:0);
  if(!embarque56.ativo){
    avatar.animate(stride,livrePe63()?marcha92.velocidade:Math.abs(p.v),rastro.ativo?{termico:true,mirando:rastro.mirando,tempo:elapsed}:undefined);
    marcha92.postura()
  }
  accelerating=braking=false;
 }
 calcada(dt,elapsed);rodasFX(dt);duelo.animarCarro(dt);tocar();
 if(race||resgate.ativo||arrancada.ativa||raliSol.ativa)for(const ped of pedestres){
  const o=ped.person.root;
  if(o.position.x<10&&Math.abs(o.position.z-Math.round(o.position.z/100)*100)<11)o.visible=false;
 }
 // A carroceria não alcança a trajetória varrida pelos pneus sob frenagem.
 chassi.rotation.z=mix(chassi.rotation.z,walking?0:clamp(-p.steer*p.v*.0003,-.007,.007),.15);
 chassi.rotation.x=mix(chassi.rotation.x,walking?0:(braking?-.006:accelerating?.004:0)*Math.sign(p.v),.12);
 impactos83.atualizar(dt);danos84.sincronizar();
 for(const l of brilhos)l.material.opacity=braking?.45:noite?.23:.087;
 freio.color.set(braking?0xff8577:0xff2532);headlight.intensity=noite?165:0;
 if(volume)motor.conducao();
 atualizarVista90(dt,p,alturaPe56,interior56)
}
function atualizarVista90(dt,p,alturaPe56,interior56){
 const aPe63=livrePe63();
 if(aPe63){
   cameraYaw=p.yaw;orbit=0
 }else{
   if(!drag&&!controle91.gira){orbit*=Math.exp(-dt*5.2);lift*=Math.exp(-dt*5.2)}
   cameraYaw=mix(cameraYaw,p.yaw,1-Math.exp(-dt*(mode===2?24:7.6)))
 }
 const ve=clamp(Math.abs(p.v)/38,0,1);
 const emMarcha=!walking&&!drag&&!controle91.gira&&mode<2&&!movimentoSuave.matches&&!comandos90.leve;
 cargaLateral=mix(cargaLateral,emMarcha?ve*p.steer:0,1-Math.exp(-dt*4.7));
 balancoLongitudinal=mix(balancoLongitudinal,emMarcha?ve*(braking?-.66:boost?.71:accelerating?.23:0):0,1-Math.exp(-dt*5.2));
 let a=cameraYaw+orbit,dist=(mode===1?9.5:7.9)+(camera.aspect<1?1.05:0),y=(mode===1?4.62:2.65)+lift;
 if(emMarcha){
  a+=cargaLateral*.058;dist+=balancoLongitudinal*.46;
  y+=ve*.007*Math.sin(elapsed*22.5)+.06*balancoLongitudinal;
 }
 if(walking){dist=mode===1?6.3:4.15;y=(mode===1?3.83:2.08)+lift;avatar.root.visible=mode!==2}
 if(mode===2){a=p.yaw+orbit;dist=walking?0:-.85;y=walking?1.72:1.38}
 const cena45=faixa45.foco();
 let cx=p.x+Math.sin(a)*dist,cz=p.z+Math.cos(a)*dist;
 if(!walking&&mode===2){cx=p.x+Math.sin(p.yaw)*dist;cz=p.z+Math.cos(p.yaw)*dist}
 if(cena45){cx-=2.59*cena45;cz-=4.76*cena45;y-=1.04*cena45;a-=.103*cena45}
 const pe58=walking&&mode!==2&&!rastro.ativo&&!cena45;
 let vista58=null;
 if(pe58){
   vista58=circulacao56.cameraPe(p.x,p.z,alturaPe56,a,dist,mode===1,lift,camera.aspect,dt,interior56);
   cx=vista58.x;cz=vista58.z;y=vista58.y-alturaPe56;a=vista58.a
 }else circulacao56.soltarCamera();
 if(mode!==2&&!pe58){
   const perto56=walking||impactos83.comum()||circulacao56.viaNova(p.x,p.z);
   if(perto56){
     const k=circulacao56.cameraLivre(p.x,p.z,alturaPe56+(walking?1.53:1.18),cx,cz,y+alturaPe56);
     if(k<1){
       cx=mix(p.x,cx,k);cz=mix(p.z,cz,k);
       if(walking)y=mix(1.61,y,k);
       else y+=2.7*(1-k);
     }
   }else for(const b of borders)if(Math.abs(cx-b.x)<38&&Math.abs(cz-b.z)<38){
    const k=Math.min(1,Math.max(.1,(Math.abs(p.x-b.x)-38)/Math.max(.01,Math.abs(cx-p.x)),(Math.abs(p.z-b.z)-38)/Math.max(.01,Math.abs(cz-p.z))));
    cx=mix(p.x,cx,k);cz=mix(p.z,cz,k);y+=2*(1-k)
   }
 }
 y+=alturaPe56;
 desvio63=aPe63&&vista58?vista58.a-p.yaw:0;
 camera.position.set(cx,y+(walking||comandos90.leve?0:shake*Math.sin(elapsed*91)),cz);shake*=Math.exp(-dt*9);
 camera.rotation.order='YXZ';camera.rotation.y=a;camera.rotation.x=vista58?vista58.rot:mode===2?-.042-(aPe63?lift*.46:walking?lift*.088:lift):-(mode===1?.249:.135-.082*cena45)-lift*.088;
 camera.rotation.z=mode===2||walking||movimentoSuave.matches||comandos90.leve?0:cargaLateral*-.026;
 const baseFov=camera.aspect<1?72:57;
 const target=(vista58?.fov??baseFov)-10*cena45+(walking?0:Math.min(9,Math.abs(player.v)*.22)+(boost?6:0));
 camera.fov=vista58&&target>camera.fov?target:mix(camera.fov,target,1-Math.exp(-dt*4.8));camera.updateProjectionMatrix();
 camera.updateMatrixWorld();
 cabineOrla.atualizar(mode===3&&!walking&&photoTime<=0&&!resgate.conectando,dt);
}
function hud(){
 $('sk53Pe').hidden=!walking||!skate53.permitido();
 traco51.sinal();
 if(forro41.ativa||viagem40.ativa||neve39.ativa||jato38.ativa)return;
 if(teleferico36.ativa)return;
 if(elevatoria35.ativa)return;
 if(brigada33.ativa)return;
 if(hidro28.ativo)return;
 volta27.atualizar();
 if(altitude23.ativa||usinaVentos.ativa)return;
 if(raliSol.ativa)return;
 $('feConvite').hidden=true;
 if(motoOrla.ativa||linha085.ativa||arquivoOrla.ativo)return;
 if(mareAlta.ativa)return;
 if(arrancada.ativa)return;
 postalOrla.hud();
 if(vooLivre.ativo)return vooLivre.painel();
 vooLivre.convite();
 rastro.convite();
 if(rastro.ativo)return rastro.painel();
 if(resgate.ativo){resgate.painel();return}
 if(festival.ativo){if(festival.fase!=='show')festival.painel();return}
 if(plantao.destino()){plantao.painel();if(pertoArquivo()||linha085.perto())conviteArquivo();feiraOrla.painel();return}
 const mural=traco51.destino(),cartao=postalOrla.destino()||mural,track=race?painelCorrida():rota(player,cartao||mission());
 if(mural)track.mural51=mural;
 near=!cartao&&!race&&!livre()&&D(player,mission())<=5.24;
 zona.visible=!cartao&&!race&&!livre();
 painelTemperatura();guiar(track);
 if(cartao&&!mural)postalOrla.hud();
 $('interact').hidden=!near;$('controls').hidden=near;
 if(near){
  const str=walking||Math.abs(player.v)<3?'<kbd>E</kbd> '+(done.includes(active)?'Revisar':'Iniciar')+' missão':'Freie para iniciar';
  if($('interact').innerHTML!==str)$('interact').innerHTML=str;
 }
 mapaCanvas($('radar'),false,track);mostrador();indicacao(track);
 if(traco51.convite())return;
 if(garagem55.perto()){$('interact').hidden=false;$('controls').hidden=true;$('interact').innerHTML='<kbd>E</kbd> Garagem Turbo';return}
 if(torra54.perto()){$('interact').hidden=false;$('controls').hidden=true;$('interact').innerHTML='<kbd>E</kbd> Entrar no Café Brisa';return}
 if(polar50.perto()){$('interact').hidden=false;$('controls').hidden=true;$('interact').innerHTML='<kbd>E</kbd> Subir ao Terraço Polar';return}
 if(salto48.perto()){$('interact').hidden=false;$('controls').hidden=true;$('interact').innerHTML='<kbd>E</kbd> Arraia 48 · Moto aquática';return}
 if(forro41.perto()){$('interact').hidden=false;$('controls').hidden=true;$('interact').innerHTML='<kbd>E</kbd> Forró da Orla';return}
 if(neve39.perto()){$('interact').hidden=false;$('controls').hidden=true;$('interact').innerHTML='<kbd>E</kbd> Ponto de Neve';return}
 if(jato38.perto()){$('interact').hidden=false;$('controls').hidden=true;$('interact').innerHTML='<kbd>E</kbd> Jato de Cobre';return}
 if(teleferico36.perto()){$('interact').hidden=false;$('controls').hidden=true;$('interact').innerHTML='<kbd>E</kbd> Embarcar no teleférico';return}
 if(elevatoria35.perto()){$('interact').hidden=false;$('controls').hidden=true;$('interact').innerHTML='<kbd>E</kbd> Entrar na elevatória';return}
 if(usinaVentos.perto()){$('interact').hidden=false;$('controls').hidden=true;$('interact').innerHTML='<kbd>E</kbd> Entrar na Central';return}
 if(cozinha59.convite())return;
 const portal56=conviteElevador56();
 if(portal56){
   $('interact').hidden=false;$('controls').hidden=true;
   const nome=distritos56.apartamento?'Voltar ao térreo':'Visitar apartamento';
   const s='<kbd>E</kbd> '+nome;if($('interact').innerHTML!==s)$('interact').innerHTML=s;
   return
 }
 if(pertoArquivo()||linha085.perto())conviteArquivo();
 feiraOrla.painel();
}
function conviteArquivo(){
 $('interact').hidden=false;$('controls').hidden=true;
 const s=linha085.perto()?'<kbd>E</kbd> Conduzir a Linha 085':'<kbd>E</kbd> Entrar no Arquivo da Orla';
 if($('interact').innerHTML!==s)$('interact').innerHTML=s;
}
let last=performance.now(),lastHud=-1;
function frame(now){
 requestAnimationFrame(frame);
 controle91.ler(now);
 if(cozinha59.quadro(now))return;
 if(passeio57.quadro())return;
 if(garagem55.ativa){garagem55.quadro(now);return}
 if(torra54.ativa){torra54.quadro(now);return}
 if(skate53.ativa){skate53.quadro(now);return}
 if(asa52.ativa){asa52.quadro(now);return}
 if(traco51.ativa){traco51.quadro(now);return}
 if(polar50.ativa){polar50.quadro(now);return}
 if(radar49.ativo){radar49.quadro(now);return}
 if(!paused&&camera.aspect!==innerWidth/innerHeight)resize();
 hidro28.ocultar();volta27.cena();
 qualidadeOrla.amostra(paused||intro||showroom||postalOrla.ativo||rastro.ativo||festival.fase==='show'||festival.fase==='base'||document.hidden?0:now-last);
 if(!paused)faixa45.contexto(!(salto48.ativa||rota46.ativa||doca32.ativa||postalOrla.ativo||costa44.ativa||drone43.ativa||forro41.ativa||viagem40.ativa||neve39.ativa||jato38.ativa||teleferico36.ativa||elevatoria35.ativa||brigada33.ativa||central30.ativa||altitude23.ativa||usinaVentos.ativa||luzOrla.aberta||motoOrla.ativa||linha085.ativa||arquivoOrla.ativo||hidro28.ativo||mareAlta.ativa||raliSol.ativa));
 if(typeof doca32!=='undefined'&&doca32.ativa){doca32.quadro(now);return}
 if(postalOrla.ativo){postalOrla.quadro();return}if(paused){if(ronda37.quadro(now)||atlas25.quadro(now))return;if(!pulsoOrla.quadro(now)&&!merenda.quadro(now)&&!feiraOrla.quadro(now)&&!salaE1.quadro(now)&&!reprise.quadro(now))duelo.vitrine(now);return}
 const dt=Math.max(0,Math.min(.075,(now-last)/1000));last=now;
 if(salto48.ativa){salto48.quadro(dt);return}
 if(rota46.ativa){rota46.quadro(dt);return}
 if(costa44.ativa){costa44.quadro(dt);return}
 if(drone43.ativa){drone43.quadro(dt);return}
 if(forro41.ativa){forro41.quadro(dt);return}
 if(viagem40.ativa){viagem40.quadro(dt);return}
 if(neve39.ativa){neve39.quadro(dt);return}
 if(jato38.ativa){jato38.quadro(dt);return}
 if(teleferico36.ativa){teleferico36.quadro(dt);return}
 if(elevatoria35.ativa){elevatoria35.quadro(dt);return}
 if(brigada33.ativa){brigada33.quadro(dt);return}
 if(central30.ativa){central30.quadro(dt);return}
 if(altitude23.ativa){elapsed+=dt;altitude23.quadro(dt);return}
 if(usinaVentos.ativa){usinaVentos.quadro(dt);return}
  if(luzOrla.aberta){luzOrla.quadro(dt);return}
 if(motoOrla.ativa){motoOrla.quadro(dt);return}
 if(linha085.ativa){linha085.quadro(dt);return}
 if(arquivoOrla.ativo){arquivoOrla.quadro(dt);return}
 if(hidro28.ativo){hidro28.quadro(dt);return}
 if(mareAlta.ativa){mareAlta.quadro(dt);return}
 elapsed+=dt;
 if(raliSol.ativa){raliSol.quadro(dt);return}
 if(intro||showroom){cabineOrla.atualizar(false,0);cenaInicial(dt);return}
 if(festival.fase==='show'){cabineOrla.atualizar(false,0);festival.exibir(dt);return}
 if(controle91.rua())return;
 const n=Math.ceil(dt*60);
 for(let i=0;i<n&&!paused;i++)step(dt/n);
 if(paused)return;
 if(arrancada.ativa){arrancada.quadro(dt);return}
 if(vooLivre.ativo){
  vooLivre.quadro(dt);
  atualizarMundo(elapsed);tempoOrla.atualizar(dt,elapsed);
  if(elapsed-lastHud>.033||dt===0){hud();lastHud=elapsed}
  opticaOrla.render();return;
 }
 if(festival.fase==='base'){
  cabineOrla.atualizar(false,0);$('glass').hidden=true;baseOrla.atualizar(dt);
  if(elapsed-lastHud>.033){hud();lastHud=elapsed}
  renderer.render(baseOrla.cena,baseOrla.camera);return;
 }
 faroisDaOrla.neon();atualizarCarro(dt);planoGeral(dt);if(race?.rival)duelo.visao(dt);resgate.visao();if(rastro.ativo)rastro.visao(dt);atualizarMundo(elapsed);
 tempoOrla.atualizar(dt,elapsed);resgate.convidar(dt);
 const porta90=embarque56.atualizar(dt);
 if(embarque56.ativo)enquadrarPorta56();
 else if(porta90){
   const h=walking?circulacao56.altura(player.x,player.z):carro.position.y-.008;
   atualizarVista90(0,player,h,walking&&circulacao56.visao(player.x,player.z))
 }
 if(elapsed-lastHud>.033||dt===0){hud();lastHud=elapsed}
 faixa45.painel(dt);
 hidro28.cidade(elapsed);
 if(!rastro.render())opticaOrla.render();
}
renderer.shadowMap.enabled=!eco;
faixa45.montar();
pavilhaoOrla.criar();linha085.montar();recorte37.instalar();
$('feConvite').onclick=()=>feiraOrla.entrar();
garagem55.montar();torra54.montar();skate53.montar();asa52.montar();traco51.montar();polar50.montar();salto48.montar();rota46.montar();costa44.montar();central30.montar();drone43.montar();forro41.montar();neve39.montar();jato38.montar();hidro28.montar();teleferico36.montar();elevatoria35.montar();brigada33.montar();volta27.montar();novaRota(active);icons();boasVindas();ronda37.montar();frame(last);
$('boot').hidden=true;

