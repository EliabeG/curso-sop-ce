'use strict';
// A imagem é reconstruída a partir dos estados gravados. O avanço do jogo continua em pausa.
const reprise=(()=>{
 let fita=null;
 const reduz=matchMedia('(prefers-reduced-motion: reduce)');
 const fmt=(v,n=1)=>v.toFixed(n).replace('.',',');
 const angulos=['Perseguição','Frontal','Aérea','Lateral'];
 function amostra(a,t,vent,turbo,freio,acel){
  return {t,x:a.x,z:a.z,yaw:a.yaw,v:a.v,T:a.t,esterco:a.steer,vent,turbo,freio,acel};
 }
 function comecar(r){
  r.fita=[{etapa:2,seq:[amostra(player,0,false,false,false,false)]},{etapa:2,seq:[amostra(r.rival,0,false,false,false,false)]}];
 }
 function leitura(r,i){
  const a=r.rival,q=a.controle;
  return i?amostra(a,a.tempo,q.ventilar,q.turbo,q.frear,!q.frear):amostra(player,r.time,cooling,boost,braking,accelerating);
 }
 function gravar(r,i){
  if(i?r.rival.instante===r.rival.tempo:player.t>r.peak)r.fita[i].pico=leitura(r,i);
  const a=i?r.rival:player,t=i?a.tempo:r.time,k=i?a.passos:r.ticks,d=r.fita[i];
  if(k%d.etapa!==0&&!(i?a.fim:r.index===r.p.portais.length))return;
  if(d.seq.at(-1).t===t)return;
  if(d.seq.length>=9000){d.seq=d.seq.filter((_,j)=>j%2===0);d.etapa*=2}
  d.seq.push(leitura(r,i));
 }
 function ler(d,t){
  const q=d.seq;let lo=0,hi=q.length-1;
  if(t>=q[hi].t)return q[hi];
  while(hi-lo>1){const m=(hi+lo)>>1;if(q[m].t<=t)lo=m;else hi=m}
  const a=q[lo],b=q[hi],k=clamp((t-a.t)/(b.t-a.t),0,1);
  return {...(k<.5?a:b),x:mix(a.x,b.x,k),z:mix(a.z,b.z,k),yaw:mix(a.yaw,b.yaw,k)};
 }
 function abrirReprise(r,oponente,meu){
  const fim=Math.max(r.time,r.rival.tempo);
  for(const d of r.fita)if(d.pico&&!d.seq.some(o=>o.t===d.pico.t)){d.seq.push(d.pico);d.seq.sort((a,b)=>a.t-b.t)}
  const caixa=document.createElement('div');caixa.id='reviewGT';
  const nomes=['Você',r.rival.perfil.nome];
  caixa.innerHTML='<div id="reviewHead"><span>REPRISE &nbsp; / &nbsp; '+r.p.nome+'</span><button id="exitReview">'+icon('left')+' Resultado</button></div>'+
   '<div id="reviewCard"><div class="tag">Fluido do motor</div><b id="reviewPilot"></b><div id="reviewData"></div><small id="reviewPower"></small><button id="seekPeak">Ir ao pico</button></div>'+
   '<div id="reviewBar"><div id="reviewTimes"><span id="reviewAt"></span><input type="range" aria-label="Instante da reprise em segundos" min="0" max="'+fim+'" step="any" id="reviewSeek" value="0"><span>'+relogio(fim)+'</span></div>'+
   '<div id="reviewButtons"><button id="playReview"></button><button id="rateReview">1×</button><button id="focusReview"></button><button id="camReview"></button></div></div>';
  const anterior=$('content'),titulo=panel.getAttribute('aria-labelledby'),scroll=panel.scrollTop;
  anterior.hidden=true;panel.append(caixa);panel.setAttribute('aria-labelledby','reviewHead');panel.classList.add('reviewing');
  const oldCancel=panel.oncancel;
  const f=fita={r,oponente,meu,nome:nomes,tempo:0,fim,rate:1,foco:0,angulo:0,last:0,pausa:reduz.matches,redesenhar:true};
  const taxas=[.25,.5,1,2];
  function atualizar(){
   $('playReview').textContent=f.pausa?f.tempo>=fim?'Reiniciar':'Reproduzir':'Pausar';
   $('rateReview').textContent=String(f.rate).replace('.',',')+'×';
   $('focusReview').textContent='Seguir · '+nomes[f.foco];
   $('camReview').innerHTML=icon('camera')+angulos[f.angulo];
   f.redesenhar=true;
  }
  const sair=()=>{
   fita=null;caixa.remove();panel.classList.remove('reviewing');panel.oncancel=oldCancel;panel.setAttribute('aria-labelledby',titulo);
   anterior.hidden=false;panel.scrollTop=scroll;$('watchGT').focus({preventScroll:true});
   carro.visible=true;carro.position.set(player.x,.008,player.z);carro.rotation.y=player.yaw;
   if(meu){meu.root.visible=true;meu.animar(0,0,0,false,noite,false)}
   jatos.visible=false;oponente.root.visible=false;
  };
  $('exitReview').onclick=sair;panel.oncancel=e=>{e.preventDefault();sair()};
  $('reviewSeek').oninput=e=>{f.tempo=Number(e.target.value);f.pausa=true;atualizar()};
  $('playReview').onclick=()=>{if(f.tempo>=fim){f.tempo=0;f.pausa=false}else f.pausa=!f.pausa;f.last=0;atualizar()};
  $('seekPeak').onclick=()=>{f.tempo=f.foco?r.rival.instante:r.picoEm;f.pausa=true;atualizar()};
  $('rateReview').onclick=()=>{f.rate=taxas[(taxas.indexOf(f.rate)+1)%taxas.length];atualizar()};
  $('focusReview').onclick=()=>{f.foco=1-f.foco;atualizar()};
  $('camReview').onclick=()=>{f.angulo=(f.angulo+1)%angulos.length;atualizar()};
  f.atualizar=atualizar;atualizar();$('playReview').focus({preventScroll:true});
 }
 function quadro(now){
  const f=fita;if(!f)return false;
  const dt=f.last?clamp((now-f.last)/1000,0,.1):0;f.last=now;
  if(f.pausa&&!f.redesenhar)return true;
  const {r,foco,nome}=f;
  const antes=f.tempo;
  if(!f.pausa)f.tempo=Math.min(f.fim,f.tempo+dt*f.rate);
  if(f.tempo>=f.fim){f.pausa=true;f.atualizar()}
  f.redesenhar=false;
  const [p,a]=r.fita.map(v=>ler(v,f.tempo)),alvo=foco?a:p;
  const dif=f.tempo-antes,tempo=f.tempo,visivel=foco||tempo<=r.rival.tempo;
  carro.visible=!foco||tempo<=r.time;
  carro.position.set(p.x,.008,p.z);carro.rotation.y=p.yaw;
  f.oponente.root.visible=!!visivel;f.oponente.root.position.set(a.x,.008,a.z);f.oponente.root.rotation.y=a.yaw;
  const perto=Math.abs((a.x-p.x)*Math.sin(alvo.yaw)+(a.z-p.z)*Math.cos(alvo.yaw))<4.7&&Math.abs((a.x-p.x)*Math.cos(alvo.yaw)-(a.z-p.z)*Math.sin(alvo.yaw))<2.15;
  if(perto)(foco?carro:f.oponente.root).visible=false;
  f.oponente.animar(dt,a.v*(dt?dif/dt:0),a.esterco,a.freio,noite,a.turbo&&!reduz.matches);
  if(f.meu)f.meu.animar(dt,p.v*(dt?dif/dt:0),p.esterco,p.freio,noite,p.turbo&&!reduz.matches);
  for(const w of rodas)w.rotation.x-=dif*p.v/.364;
  for(const dir of direcionais)dir.rotation.y=p.esterco*.36/(1+Math.abs(p.v)*.052);
  freio.color.set(p.freio?0xff8577:0xff2532);
  const c=Math.cos(alvo.yaw),s=Math.sin(alvo.yaw),narrow=camera.aspect<1;
  let [long,lat,alt,h,graus]=[[7.5,-1.85,1.9,1.04,54],[-7.8,1.7,1.64,.84,49],[5.6,0,17,0,59],[2.5,-6.2,1.33,.84,54]][f.angulo];
  if(narrow){graus=68;long*=1.21;if(f.angulo===3)lat=-8.5}
  if(f.angulo===3){
   const costo=l=>Math.max(Math.min(...borders.map(b=>Math.max(Math.abs(alvo.x+s*long+c*l-b.x)-b.w,Math.abs(alvo.z+c*long-s*l-b.z)-b.d))),0);
   if(costo(lat)<3.5&&costo(-lat)>costo(lat))lat*=-1;
  }
  camera.position.set(alvo.x+s*long+c*lat,alt,alvo.z+c*long-s*lat);
  camera.fov=graus;camera.updateProjectionMatrix();camera.lookAt(alvo.x,h,alvo.z);camera.updateMatrixWorld();
  // O instante pertence à fita. Após um salto, a nova câmera pode trocar a malha
  // antes do primeiro desenho. O perfil e os gases acompanham os bocais ativos.
  if(carro.visible&&!f.meu){
   carro.updateWorldMatrix(true,false);matrizGT56.atualizar(camera);
   asa.rotation.x=matrizGT56.alto?-.146*clamp((Math.abs(p.v)-16)/12,0,1):0
  }
  escapeIcaro56(tempo,carro.visible&&!f.meu&&p.turbo,matrizGT56.alto,reduz.matches);
  const idx=(foco?r.rival.cortes:r.cuts).filter(t=>t<=tempo).length;
  if(idx<r.p.portais.length){
   const g=r.p.portais[idx];portico.visible=true;portico.position.set(g.x,0,g.z);portico.rotation.y=g.dirX?PI/2:0;
  }else portico.visible=false;
  autodromo.animar(dt,tempo,0,idx>0);atualizarMundo(elapsed+tempo);opticaOrla.render();
  const concluiu=tempo>=(foco?r.rival.tempo:r.time);
  const b=balancoOrla(alvo.T,alvo.v,alvo.acel,false,alvo.turbo,alvo.vent),pot=b.entrada-b.saida;
  $('reviewAt').textContent=relogio(tempo);$('reviewSeek').value=tempo;
  $('reviewPilot').textContent=nome[foco]+' · '+(concluiu?'Chegada':!tempo?'Largada':alvo.vent?'Ventilação':alvo.turbo?'Turbo':alvo.freio?'Freio':alvo.acel?'Aceleração':'Livre');
  $('reviewData').textContent=fmt(alvo.T,2)+' °C';
  $('reviewData').style.color=desafioGT.grau(alvo.T)>r.p.limite?'#ffac86':'white';
  $('reviewPower').innerHTML='ΔU = '+fmt(20*(alvo.T-75))+' kJ<br>'+(alvo.t?'Entrada '+b.entrada+' kW<br>Saída '+fmt(b.saida)+' kW<br>Saldo '+(pot>0?'+':'')+fmt(pot)+' kW':'Partida a 75 °C')+'<br>Amostra em '+fmt(alvo.t,2)+' s';
  return true;
 }
 addEventListener('resize',()=>{if(fita)fita.redesenhar=true});
 addEventListener('blur',()=>{if(fita){fita.pausa=true;fita.atualizar()}});
 return {comecar,gravar,abrir:abrirReprise,quadro};
})();

