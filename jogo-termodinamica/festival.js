'use strict';
// Campanha complementar. O GPS da campanha de estudo fica intacto.
const festival=(()=>{
 const F=cadeiaFria,lotes=F.contratos,porta={x:-13.6,z:30},fmt=(n,d=1)=>n.toFixed(d).replace('.',',');
 const botao=(id,txt,primary=false)=>'<button id="'+id+'" class="'+(primary?'primary':'secondary')+'">'+txt+'</button>';
 const local=l=>missões[l.site].site;
 const veio=()=>pilot.entregas.filter(Boolean).length;
 let inicioLigado=false,ficouNaPorta=true,etapa='',id=0,s=null,lote=null,amostras=[],partiu=false,largada=null,alarme=false;
 const destino=()=>etapa==='viagem'?lote:etapa==='porta'?porta:missões[0];
 function escolher(idx=lotes.findIndex((_,i)=>!pilot.entregas[i])){
  if(rastro.ativo)return rastro.pausa();
  if(resgate.ativo)return resgate.pausa();
  if(race)return pausaProva();
  if(etapa)return pausa();
  if(idx<0)idx=2;
  abrir('Lia   /   Oficina da orla','Festival das Luzes',
    '<div class="tickets"><div id="calls"></div><aside id="callPreview"></aside></div>'+
    '<div class="row">'+botao('cancelCall','Cidade')+(veio()===3?botao('againShow','Ver o show'):'')+botao('accept','Ir à oficina '+icon('right'),true)+'</div>','coldDialog');
  function selecionar(i){
   idx=i;const l=lotes[i];
   $('calls').innerHTML=lotes.map((a,k)=>{
    const best=pilot.entregas[k],locked=k&&!pilot.entregas[k-1];
    return '<button class="route '+(k===i?'selected':'')+'" aria-pressed="'+(k===i)+'"><b class="num" style="color:'+a.cor+'">0'+(k+1)+'</b><div>'+a.nome+'<small>'+local(a)+(best?' · '+fmt(best.tempo,2)+' s':'')+'</small></div>'+icon(locked?'lock':best?'check':'right')+'</button>';
   }).join('');
   [...$('calls').children].forEach((e,k)=>e.onclick=()=>selecionar(k));
   const locked=i&&!pilot.entregas[i-1];
   $('callPreview').style.setProperty('--pig',l.cor);
   $('callPreview').innerHTML='<div class="tag">TRANSPORTE REFRIGERADO</div><h2>'+l.item+'</h2><b>'+l.min+' a '+l.max+' °C</b><p>'+l.historia+'</p>'+
   (locked?'<small>Entregue o lote anterior para liberar este contrato.</small>':'<small>Dirija até a oficina. Saia com F e siga até a porta a pé. Na bancada, escolha como sair com a carga.</small>')+
   '<p class="prize">'+icon('car')+' Pintura '+paleta[10+i][0]+(i===2?' + show de drones':'')+'</p>';
   $('accept').disabled=!!locked;
  }
  $('cancelCall').onclick=fechar;
  $('accept').onclick=()=>iniciarRota(idx);
  if($('againShow'))$('againShow').onclick=espetaculo;
  selecionar(idx);
 }
 function iniciarRota(i){
  if(walking)caminhar();
  id=i;lote=lotes[i];s=null;etapa='rua';assisted=false;partiu=false;
  document.body.classList.add('festival');document.body.style.setProperty('--pig',lote.cor);
  $('notice').hidden=true;fechar();bip();
 }
 function encerrar(){
  if(etapa==='show')restaurarLuz();
  player.v=player.slip=0;boost=cooling=accelerating=braking=false;
  etapa='';s=null;partiu=false;limpar();
  document.body.classList.remove('festival','atBase','hauling');$('thermostat').hidden=$('loadHUD').hidden=true;
  $('hud').hidden=false;$('showLights').hidden=true;
  if(walking)caminhar();
  icons();novaRota(active);fechar();
 }
 function aPe(){
  if(!etapa)return;
  if(!walking){etapa='rua';assisted=false;return}
  etapa='porta';
  // Desembarque no lado da porta, inclusive ao chegar no sentido sul.
  player.x=parked.x-2.23;player.z=parked.z;
  player.yaw=Math.atan2(player.x-porta.x,player.z-porta.z);
  recentrar();limpar();$('notice').hidden=true;
 }
 function aoLado(){return D(player,destino())<=(etapa==='porta'?2.5:5.24)}
 function entrar(){
  etapa='base';player.v=0;limpar();silenciar();fecharCena();
  $('notice').hidden=true;document.body.classList.add('atBase');
  ficouNaPorta=true;baseOrla.entrar();bip();hud();
 }
 function sairBase(){
  etapa='porta';limpar();player.v=0;player.yaw=-PI/2;recentrar();
  document.body.classList.remove('atBase');hud();
 }
 function instrucao(){
  if(s.t>lote.max)return !s.energia?'Bateria vazia':s.ligada?'Aguarde esfriar':'Ligue o compressor';
  return s.ligada?'Desligue o compressor':'Aguarde aquecer';
 }
 function interagir(){
  if(etapa==='base'){
   if(baseOrla.perto()==='carga')bancada();
   else if(baseOrla.perto()==='saida'&&!ficouNaPorta)sairBase();
   else aviso('Vá até a maleta iluminada.');
   return;
  }
  if(!aoLado())return;
  if(etapa==='porta'){entrar();return}
  if(Math.abs(player.v)>2){aviso('Freie para parar.');return}
  if(etapa==='rua'){caminhar();return}
  if(!F.aceita(s)){aviso(instrucao());return}
  resultado(true);
 }
 function mover(dt,gas,giro){
  const lado=Number(keys.has('KeyD'))-Number(keys.has('KeyA'));
  baseOrla.mover(dt,gas,lado,-giro-lado);
  if(baseOrla.perto()!=='saida'||gas<0)ficouNaPorta=false;
 }
 function teoria(){
  return '<details class="hint"><summary>Como funciona a maleta?</summary><p>Carga uniforme a 6 °C no início. Ambiente a 30 °C. Recipiente rígido, sem mudança de fase ou trabalho na carga. Capacidade térmica de 10 kJ/K e condutância de 0,15 kW/K.</p>'+
    '<p>O ambiente transfere 0,15 × (30 − T) kW, com T em °C. Ligado, o compressor usa 3 kW elétricos da bateria de '+lote.energia+' kJ. Com COP constante de '+fmt(lote.cop)+', retira '+fmt(lote.cop*3)+' kW da carga. O calor rejeitado vai para o ambiente externo.</p>'+
    '<p>A diferença entre a potência recebida e a retirada, dividida pela capacidade térmica, dá a taxa em K/s. O ventilador Q atua só no motor. A maleta não depende do motor.</p><small>Modelo e limites fictícios para estudo de E1.</small></details>';
 }
 function bancada(){
  abrir('Oficina da orla  /  Maleta 0'+(id+1),lote.nome,
  '<div class="prep"><div><h2>'+lote.item+' · '+local(lote)+'</h2><p>Mantenha a carga de <b>'+lote.min+' a '+lote.max+' °C</b>. Mais de 3 s acumulados fora da faixa estragam a tinta. Entregue dentro da faixa.</p>'+
  '<p>Alterne o compressor com <kbd>B</kbd> ou toque no botão de refrigeração. Pare no destino e use <kbd>E</kbd>. A simulação começa ao acelerar ou dar ré.</p>'+
  '<div class="tag">Bateria '+lote.energia+' kJ  /  COP '+fmt(lote.cop)+'</div></div>'+
  '<div class="forecast"><div class="tag">Teste antes de sair</div><h2>Em <b id="sec"></b> s, partindo de 6 °C</h2>'+
  '<input type="range" id="forecast" min="1" max="15" value="8" step="1" aria-label="Tempo de previsão em segundos">'+
  '<div id="trial"></div><small>Projeção contínua, mesmo se o lote sair da faixa.</small></div></div>'+teoria()+
  '<div class="row">'+botao('initialOff','Sair com compressor desligado')+botao('initialOn','Sair com compressor ligado',true)+'</div>','coldDialog');
  const desenhar=()=>{
   const t=Number($('forecast').value);$('sec').textContent=t;
   $('trial').innerHTML=[false,true].map(on=>{
    const a=F.prever(id,t,on),ok=F.faixa(lote,a.t);
    return '<div><small>'+(on?'Ligado':'Desligado')+'</small><b style="color:'+(ok?'#86ffe1':'#ffb28f')+'">'+fmt(a.t,2)+' °C</b><small>Usa '+fmt(lote.energia-a.energia,0)+' kJ</small></div>';
   }).join('');
  };
  $('forecast').oninput=desenhar;desenhar();
  $('initialOff').onclick=()=>carregar(false);
  $('initialOn').onclick=()=>carregar(true);
 }
 function carregar(on,retry=false){
  if(!retry){largada={...parked,t:player.t};inicioLigado=on}
  etapa='viagem';s=F.nova(id);s.ligada=on;partiu=false;alarme=false;assisted=false;
  amostras=[[0,s.t,on]];walking=false;parked=null;Object.assign(player,largada);
  player.yaw=0;recentrar();boost=cooling=false;icons();
  document.body.classList.remove('atBase');document.body.classList.add('hauling');
  $('thermostat').hidden=$('loadHUD').hidden=false;
  // Um veículo civil pode ter estacionado no ponto inicial durante outra tentativa.
  for(const obj of traffic)if(D(obj.car.position,player)<6){
   obj.retorno={x:obj.car.position.x,z:obj.car.position.z};obj.car.visible=false;
   obj.car.position.set(-1000-10*traffic.indexOf(obj),.015,-900);
  }
  fechar();efeito('largada');
 }
 function alternar(){
  if(etapa!=='viagem'||paused)return;
  if(!s.energia){aviso('Bateria vazia. A carga continua recebendo calor.');return}
  s.ligada=!s.ligada;amostras.push([s.tempo,s.t,s.ligada]);efeito(s.ligada?'frio':'pararFrio');instrumentosCarga();
 }
 function transportar(dt){
  if(!partiu&&Math.abs(player.v)>.01)partiu=true;
  if(!partiu)return;
  const on=s.ligada;F.avancar(s,dt);
  if(on&&!s.ligada)efeito('pararFrio');
  if(on!==s.ligada||s.tempo-amostras.at(-1)[0]>=.1)amostras.push([s.tempo,s.t,s.ligada]);
  if(F.perdeu(s)){resultado(false);return}
  const fora=!F.faixa(lote,s.t);
  if(fora&&!alarme)efeito('erro');
  alarme=fora;
 }
 function instrumentosCarga(){
  const on=s.ligada,ok=F.faixa(lote,s.t),taxa=F.taxa(lote,s.t,on);
  $('loadHUD').className=ok?'':'alert';
  $('loadLabel').textContent='Carga · '+lote.min+' a '+lote.max+' °C';
  $('loadValue').textContent=fmt(s.t,2)+' °C';
  $('loadTrend').textContent=(taxa>0?'+':'')+fmt(taxa,2)+' K/s';
  $('cell').textContent=fmt(s.energia)+' kJ';
  $('loadMark').style.left=clamp(13+74*(s.t-lote.min)/(lote.max-lote.min),1,99)+'%';
  $('thermostat').disabled=!s.energia;
  $('loadHint').textContent=!partiu?'Acelere para sair':!ok?instrucao()+' · '+fmt(Math.max(0,F.tolerancia-s.fora))+' s':!s.energia?'Bateria vazia':(on?'Resfriando':'Aquecendo')+' · '+fmt(s.fora)+' s fora da faixa';
  $('thermostat').className=on?'on':'';
  $('thermostat').setAttribute('aria-pressed',on);
  $('toggleText').textContent=!s.energia?'Sem carga':on?'Desligar frio':'Refrigerar';
 }

 function painel(){
  const base=etapa==='base',viagem=etapa==='viagem',pe=etapa==='porta',d=destino();
  const ponto=base?baseOrla.perto():'',alvo=base?!!ponto&&!ficouNaPorta:aoLado();
  near=alvo;
  const p=pe?'walk':viagem?'flag':'snow';
  if($('taskIcon').dataset.f!==p){
   $('taskIcon').dataset.f=p;
   $('taskIcon').innerHTML=$('markerIcon').innerHTML=icon(p)
  }
  $('label').textContent='Festival  /  0'+(id+1);
  $('title').textContent=base?'Câmara fria':pe?'Entre na oficina':viagem?local(lote):'Oficina da orla';
  $('goal').textContent=base?'Avance até a maleta iluminada':pe?'Vá a pé até a porta':viagem?'Pare no círculo para entregar':'Pare e saia do carro com F';
  const parado=Math.abs(player.v)<=2;
  const cmd=base?ponto==='carga'?'Coletar pigmento':'Voltar à rua':pe?'Entrar na oficina':viagem?'Entregar carga':'Sair do carro';
  $('interact').hidden=!alvo||viagem&&!F.aceita(s);
  const html=base||pe||parado?'<kbd>E</kbd> '+cmd:'Freie para parar';
  if(alvo&&$('interact').innerHTML!==html)$('interact').innerHTML=html;
  $('controls').hidden=alvo||viagem;
  if(base){$('marker').hidden=true;return}
  const track=rota(player,d);
  zona.visible=!pe;zona.position.set(d.x,.046,d.z);
  painelTemperatura();mapaCanvas($('radar'),false,track);mostrador();indicacao(track);
  $('routeHint').hidden=true;
  if(!pe)guiar(track);
  if(viagem)instrumentosCarga();
 }
 function pausa(){
  if(!etapa||etapa==='show')return;
  const base=etapa==='base',viagem=etapa==='viagem';
  abrir('Festival das Luzes   /   Pausa',lote.nome,
   '<p>'+(base?'Caminhe até a maleta iluminada com W ou a seta para cima e use E. Arraste a tela para olhar ao redor. Para sair sem a carga, volte até a porta.':
   viagem?'O compressor da maleta liga e desliga com B. Pare no círculo em '+local(lote)+' e use E. Mais de 3 s acumulados fora da faixa de '+lote.min+' a '+lote.max+' °C estragam o lote. A temperatura também precisa estar nessa faixa no momento de entregar.':
   etapa==='rua'?'Pare no círculo da oficina, use F para sair e vá a pé até a porta.':'Caminhe até a porta da oficina e use E. Com F você volta ao carro.')+'</p>'+
   (viagem?'<div class="data"><b>'+fmt(s.t,2)+' °C · '+fmt(s.fora,2)+' s fora da faixa</b><br>Restam '+fmt(s.energia,2)+' kJ. Compressor '+(s.ligada?'ligado':'desligado')+'.</div>'+teoria():'')+
   '<small>A campanha de estudo continua salva. A viagem rápida e as outras atividades voltam ao encerrar o contrato.</small>'+
   '<div class="row">'+botao('leaveJob','Cancelar contrato')+(viagem?botao('retryJob','Recarregar lote'):'')+botao('back','Continuar',true)+'</div>');
  $('leaveJob').onclick=encerrar;$('back').onclick=fechar;
  if(viagem)$('retryJob').onclick=()=>carregar(inicioLigado,true);
 }
 function resultado(ok){
  const uso=lote.energia-s.energia,antes=pilot.entregas[id],melhor=ok&&(!antes||antes.tempo>s.tempo);
  if(melhor){pilot.entregas[id]={tempo:s.tempo,uso};guardarPiloto()}
  const sub=ok?(antes?'Novo transporte concluído.':lote.fim):s.t>lote.max?
   (s.energia?'A carga aqueceu demais. Ligue o compressor mais cedo.':'Bateria esgotada. Use pulsos de refrigeração e encurte o trajeto.'):
   'O excesso de refrigeração esfriou a tinta além da conta. Desligue o compressor antes de alcançar o limite inferior.';
  amostras.push([s.tempo,s.t,s.ligada]);
  abrir(local(lote)+'   /   '+lote.nome,ok?'Carga entregue!':'Lote perdido',
   '<p>'+sub+'</p><div class="podium"><div><small>Trajeto</small><b>'+fmt(s.tempo,2)+' s</b></div><div><small>Carga</small><b>'+fmt(s.t,2)+' °C</b></div><div><small>Fora da faixa</small><b>'+fmt(s.fora,3)+' s</b></div></div>'+
   '<canvas id="plotCold" width="960" height="158" aria-label="Temperatura da carga com a faixa válida em verde e uso do compressor em azul"></canvas>'+
   '<small>Faixa verde de '+lote.min+' a '+lote.max+' °C. Barras azuis indicam refrigeração. Tolerância acumulada de 3 s.</small>'+
   '<details class="hint" id="equation"><summary>Por que a temperatura mudou?</summary><p>O ambiente cedeu '+fmt(s.amb,2)+' kJ. O compressor consumiu '+fmt(uso,2)+' kJ elétricos e retirou '+fmt(s.retirada,2)+' kJ da carga, com COP de '+fmt(lote.cop)+'.</p><p>ΔT ≈ ('+fmt(s.amb,2)+' − '+fmt(s.retirada,2)+') kJ / (10 kJ/K) ≈ '+fmt(s.t-6,2)+' K.</p><small>Valores arredondados. A medição começou em 6 °C ao colocar o carro em movimento.</small></details>'+
   (ok?'<div class="prize">'+icon('car')+' '+(!antes?'Pintura '+paleta[id+10][0]+' liberada · ':'')+(melhor?'Recorde do trajeto':'Melhor tempo')+' '+fmt(pilot.entregas[id].tempo,2)+' s</div>':'')+
   '<div class="row">'+botao('streetCold','Cidade')+botao('retryJob','Tentar de novo',!ok)+(ok?botao('nextJob',id===2?'Ver a estreia':'Próximo contrato',true):'')+'</div>','coldResult');
  const ctx=$('plotCold').getContext('2d'),x=t=>t*960/s.tempo,y=t=>132-(t-lote.min+2)*120/(lote.max-lote.min+4);
  ctx.fillStyle='#194339';ctx.fillRect(0,y(lote.max),960,y(lote.min)-y(lote.max));
  ctx.fillStyle='#67cfff';ctx.lineWidth=4;ctx.strokeStyle='#ffdf93';ctx.beginPath();
  for(let i=0;i<amostras.length;i++){
   const [t,v,on]=amostras[i];ctx.lineTo(x(t),y(v));
   if(on&&amostras[i+1])ctx.fillRect(x(t),141,x(amostras[i+1][0])-x(t)+.1,12);
  }
  ctx.stroke();$('close').onclick=$('streetCold').onclick=encerrar;
  $('retryJob').onclick=()=>carregar(inicioLigado,true);
  if(ok){bip(true);$('nextJob').onclick=()=>{encerrar();if(id===2)espetaculo();else escolher(id+1)}}
  else efeito('erro');
 }
 // Coreografia espacial de drones sobre o mar. Pontos aditivos em coordenadas do mundo.
 let showT=0,drones=null,eraNoite=false;
 function fabricar(){
  const count=720,geo=new T.BufferGeometry();
  geo.setAttribute('position',new T.BufferAttribute(new Float32Array(count*3),3));
  geo.setAttribute('color',new T.BufferAttribute(new Float32Array(count*3),3));
  const mat=new T.ShaderMaterial({
   vertexColors:true,transparent:true,depthWrite:false,blending:T.AdditiveBlending,uniforms:{escala:{value:1},intensidade:{value:1}},
   vertexShader:'uniform float escala; varying vec3 cor; void main(){vec4 p=modelViewMatrix*vec4(position,1.);gl_Position=projectionMatrix*p;gl_PointSize=clamp(escala/(-p.z),4.,36.);cor=color;}',
   fragmentShader:'uniform float intensidade;varying vec3 cor;void main(){float r=length(gl_PointCoord-.5);if(r>.5)discard; gl_FragColor=vec4(cor+vec3(.6*exp(-r*r*140.)),intensidade*(exp(-r*8.)*1.4+(1.-smoothstep(.02,.1,r))*.52));}'
  });
  const obj=new T.Points(geo,mat);obj.frustumCulled=false;scene.add(obj);return obj;
 }
 function espetaculo(){
  if(veio()<3)return;
  fechar();limpar();silenciar();boost=cooling=false;etapa='show';showT=0;eraNoite=noite;
  delete $('taskIcon').dataset.f;if(!noite)mudarLuz();
  if(!drones)drones=fabricar();
  drones.visible=true;$('hud').hidden=true;$('showLights').hidden=false;zona.visible=false;arrows.forEach(g=>g.visible=false);
  $('skip').onclick=encerrar;efeito('largada');
 }
 function restaurarLuz(){
  if(noite!==eraNoite)mudarLuz();
  drones.visible=false;recentrar();limpar();
 }
 function exibir(dt){
  showT+=dt;const t=showT;
  if(t>=19){encerrar();return}
  const a=drones.geometry.attributes.position,c=drones.geometry.attributes.color;
  const trans=k=>{const f=clamp((t-k)/2.8,0,1);return f*f*(3-2*f)};
  const p=trans(4),q=trans(10.2),open=trans(.1),dim=1-trans(16.2);
  const pal=[[.13,.98,1],[1,.18,.65],[1,.61,.13]];
  for(let i=0;i<a.count;i++){
   const h=i%3,u=Math.floor(i/3)/240,angle=u*TAU,phi=h*TAU/3+t*.64;
   const wave=(u-.5)*133;
   const y=8*Math.cos(angle*2+phi)+6*h-6,z=12*Math.sin(angle+phi);
   const r=27+4*h,az=phi*.34+h*PI/3,an=angle+t*.23;
   let horizontal=mix(wave,r*Math.cos(an)*Math.cos(az)-10*Math.sin(az)*Math.sin(an),p);
   let altura=mix(y,r*Math.cos(an)*Math.sin(az)+10*Math.cos(az)*Math.sin(an),p);
   let prof=mix(z,18*Math.sin(an),p);
   const b=(angle*6)%TAU,raio=8+5*Math.sin(t*1.8+h)+Math.floor(u*6)*2.7;
   horizontal=mix(horizontal,(h-1)*47+raio*Math.cos(b),q);
   altura=mix(altura,Math.cos(h*2+t)*8+raio*Math.sin(b),q);
   prof=mix(prof,9*Math.sin(angle+t*.63),q);
   const f=Math.min(1,camera.aspect/.96);
   a.setXYZ(i,202+prof,mix(2+(i%11)*.18,54+altura*f,open),-90+horizontal*f);
   const cor=pal[h],m=(.81+.19*Math.sin(i*4+t*2.4))*dim;c.setXYZ(i,cor[0]*m,cor[1]*m,cor[2]*m);
  }
  a.needsUpdate=c.needsUpdate=true;drones.material.uniforms.intensidade.value=dim;
  drones.material.uniforms.escala.value=renderer.domElement.height*2.6;
  camera.fov=camera.aspect<1?74:52;camera.updateProjectionMatrix();
  const reduz=matchMedia('(prefers-reduced-motion:reduce)').matches;
  camera.position.set(60,reduz?10:5+7*Math.sin(.148*t),-90+(reduz?0:47*Math.cos(.22*t)));
  camera.lookAt(202,36,-90);camera.updateMatrixWorld();atualizarMundo(elapsed);tempoOrla.atualizar(dt,elapsed);opticaOrla.render();
  if(!muted&&radio&&ac){
   tocar();banda.vento.gain.setTargetAtTime(.02,ac.currentTime,.05);
   if(Math.floor(t/2)!==Math.floor((t-dt)/2))efeito('portal');
  }
 }
 $('thermostat').onclick=alternar;$('loadHUD').onclick=pausa;
 return {get ativo(){return !!etapa},get fase(){return etapa},get carga(){return s},get iniciou(){return partiu},destino,escolher,aPe,interagir,mover,transportar,alternar,painel,pausa,exibir,encerrar};
})();

