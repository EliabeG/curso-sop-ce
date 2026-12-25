'use strict';
const jato38=(()=>{
 const M=modelo38,F=M.fmt,get=id=>$('j38'+id),raiz=()=>get(''),ficha=()=>get('Ficha');
 const chave='orla-jato-de-cobre-1',recordes=[0,0,0],vitorias=()=>recordes.some(x=>x>0);
 let mapa=false,proximo=-1,transicao=null;
 let local=true,g=null,antes=null,modo='',contrato=0,tempo=0,alvo=14,toque=null,acionada=false,guia=false,abertura=0,hora=0,ruido=null,acerto=0,d=null,q=null;
 try{const v=JSON.parse(localStorage.getItem(chave));if(Array.isArray(v)&&v.length===3&&v.every(x=>Number.isInteger(x)&&x>=0&&x<=3))recordes.splice(0,3,...v)}catch{local=false}
 const btn=(id,t,c='')=>'<button id="j38'+id+'" class="'+c+'" type="button">'+t+'</button>';
 const ligar=(id,f)=>{if(get(id))get(id).onclick=f};
 const selo=n=>'★'.repeat(n)+'☆'.repeat(3-n);
 const rot=(id,s)=>{const t=get(id);if(t.textContent!==s)t.textContent=s};
 const faixa=()=>'<button id="sJato38" type="button">'+icon('tool')+' Jato de Cobre <small>'+(vitorias()?recordes.reduce((a,b)=>a+b)+'/9 ★':'Limpeza 3D')+'</small>'+icon('right')+'</button>';
 function montar(){
  $('goJato38').onclick=()=>{iniciar();entrar()};
  raiz().innerHTML=`<div id="j38Pista" role="application" tabindex="0" aria-label="Limpeza. Setas para mirar, espaço para usar a lança."></div>
   <div id="j38Grade" hidden aria-hidden="true">${'<span></span>'.repeat(30)}</div>
   <div id="j38Comandos">${btn('Mapa',icon('map')+'<span>Mapa</span>')}${btn('Som','Som')}${btn('Pausa','Pausar')}${btn('Sair','Sair')}</div>
   <div id="j38Ficha"></div>
   <div id="j38Medidor"><div><small>APÓS RELIGAR</small><b id="j38Potencia"></b></div><div><small>META</small><b id="j38Meta"></b></div>
    <div><small>SETORES</small><b id="j38Setores"></b></div><div class="faixa38"><i id="j38Avanco"></i></div>
   </div>
   <div id="j38Mira" aria-hidden="true"><i></i></div>
   <div id="j38Base"><div class="carga38"><div><small id="j38Tanque">RESERVA DE JATO</small><b id="j38Agua"></b></div><div class="faixa38"><i id="j38Barra"></i></div></div>
    <span id="j38Dica"></span><div>${btn('Guia','Guia')}${btn('Pronto','Emitir laudo','forte38')}</div></div>`;
  get('Mapa').ariaLabel='Mapa de potência por setor';get('Mapa').title='Mapa de potência por setor (M)';
  ligar('Mapa',alternarMapa);
  ligar('Som',()=>{som();iconeSom()});ligar('Sair',()=>sair());ligar('Pausa',pausar);
  ligar('Pronto',fecharServico);ligar('Guia',alternarGuia);
  const p=get('Pista');
  p.onpointerdown=e=>{
   if(modo!=='jato'||toque!==null||!e.isPrimary||e.button!==0)return;
   e.preventDefault();p.focus({preventScroll:true});p.setPointerCapture(e.pointerId);
   toque=e.pointerId;guia=false;acionada=true;apontar(e)
  };
  p.onpointermove=e=>{if(modo==='jato'&&!guia&&(toque===e.pointerId||toque===null&&e.pointerType==='mouse'))apontar(e)};
  p.onpointercancel=p.onlostpointercapture=p.onpointerup=e=>{if(e.pointerId===toque){toque=null;acionada=false}};
  addEventListener('keyup',e=>{if(antes&&e.code==='Space')acionada=false});
 }
 function apontar(e){
  const p=g.ler(e.clientX,e.clientY),x=p.x,y=p.y;
  alvo=M.setor(x,y);
  g.mira.set(clamp(x,-2.74,2.74),clamp(y,-1.26,1.26),.72)
 }
 function mirar(j){
  alvo=j;const p=M.centro(j);g.mira.set(p.x,p.y,p.z)
 }
 function iconeSom(){
  get('Som').innerHTML=icon(muted?'mute':'sound');get('Som').ariaLabel=muted?'Ligar som':'Desligar som';
  get('Som').title=get('Som').ariaLabel+' (V)'
 }
 function molhar(sim){
  if(!ac||muted||!sim){if(ruido)ruido.gain.setTargetAtTime(0,ac.currentTime,.04);return}
  if(!ruido){
   const buf=ac.createBuffer(1,ac.sampleRate*2,ac.sampleRate),a=buf.getChannelData(0);
   for(let j=0;j<a.length;j++)a[j]=(Math.random()*2-1)*(.8+.2*Math.cos(j/ac.sampleRate*128));
   const som=ac.createBufferSource(),f=ac.createBiquadFilter();f.type='bandpass';f.frequency.value=2100;f.Q.value=.44;
   ruido=ac.createGain();ruido.gain.value=0;som.buffer=buf;som.loop=true;
   som.connect(f).connect(ruido).connect(ac.destination);som.start()
  }
  ruido.gain.setTargetAtTime(alvo>=0&&d.limpeza[alvo]!==1?.115:.06,ac.currentTime,.028)
 }
 function parar(){
  const p=get('Pista');
  if(toque!==null&&p.hasPointerCapture(toque))p.releasePointerCapture(toque);
  toque=null;acionada=guia=false;molhar(false);limpar()
 }
 function perto(){
  return !antes&&walking&&plantao.livreNaFeira()&&!plantao.temRota&&!postalOrla.destino()&&Math.hypot(player.x+302.55,player.z+235)<5.2
 }
 function entrar(){
  if(antes||!plantao.livreNaFeira()||elevatoria35.ativa||brigada33.ativa||teleferico36.ativa||hidro28.ativo||altitude23.ativa||usinaVentos.ativa||central30.ativa)return;
  if(panel.open)fechar();
  antes={hud:$('hud').hidden,vidro:$('glass').hidden,nitro:$('nitroFX').style.opacity};
  fecharCena();limpar();silenciar();$('hud').hidden=$('glass').hidden=$('notice').hidden=true;$('nitroFX').style.opacity=0;
  if(!g)g=galpao38.criar();
  raiz().hidden=false;tempo=0;abertura=0;hora=0;acerto=0;iconeSom();mirar(14);
  contrato=recordes.indexOf(0);if(contrato<0)contrato=0;
  inicio(contrato);last=performance.now();quadro(0)
 }
 function sair(proximo){
  if(!antes)return;
  parar();silenciar();raiz().hidden=true;ficha().replaceChildren();$('hud').hidden=antes.hud;
  $('glass').hidden=antes.vidro;$('nitroFX').style.opacity=antes.nitro;
  antes=null;modo='';d=q=null;last=performance.now();lastHud=-1;
  resize();hud();
  if(proximo==='av'){
   if(plantao.emProva)return plantao.resumirProva();
   if(roteiro25.dados().atual())return atlas25.abrirMapa(0,'turnos');
   if(!plantao.bloqueadaLuz('AV74'))plantao.visitarAtlas('AV74','questao')
  }else if(proximo==='garagem'){
   garagem();document.querySelector('#paints [title="Turquesa"]')?.click()
  }else if(proximo==='plantao')plantao.central()
 }
 function mudar(id,html=''){
  parar();modo=id;hora=0;
  const joga=id==='jato',pre=id==='abrindo';
  raiz().className='modo38-'+id;
  get('Mapa').hidden=!joga;get('Grade').hidden=!joga||!mapa;
  get('Sair').hidden=joga;get('Pausa').hidden=!joga;
  ficha().hidden=joga||pre;ficha().innerHTML=html;ficha().scrollTop=0;
  for(const k of ['Medidor','Mira','Base','Pista'])get(k).hidden=!joga;
  (joga?get('Pista'):raiz()).focus({preventScroll:true});
 }
 const titulo=(n,t)=>'<small class="linha38">PAVILHÃO DAS ÁGUAS　 /　 '+n+'</small><h2>'+t+'</h2>';
 function inicio(i){
  mapa=false;proximo=-1;acerto=0;
  contrato=i;d=M.criar(i);q=null;abertura=0;
  mudar('inicio',titulo('SOP-CE','Jato de Cobre')+`
   <p>Retire as crostas dos tubos e recupere a troca de calor. Você escolhe quando parar depois de atingir a meta.</p>
   <div id="j38Lista">${M.contratos.map((a,j)=>btn('C'+j,'<i>0'+(j+1)+'</i><span>'+a.nome+'<small>Meta de '+a.meta+' kW　·　'+a.agua+' s de jato</small></span><em>'+selo(recordes[j])+'</em>')).join('')}</div>
   <p id="j38Caso">${d.c.chamada}</p>
   ${btn('Inicio','Assumir contrato　›','forte38')}
   <details><summary>Como ganhar as três estrelas?</summary>
   <p>★ Alcance a meta e resolva os dois cálculos.<br>★ Acerte ambos de primeira sem abrir a pista.<br>★ Limpe os 30 setores sem usar o guia nem recarregar o jato.</p>
   <p>A primeira vitória libera Turquesa na garagem. Recordes desta oficina ficam separados da nota do Plantão.</p></details>
   <small>Treino autoral de Termodinâmica · Dados simulados${local?'':' · Apenas nesta sessão'}</small>`);
  for(let j=0;j<3;j++){
   get('C'+j).setAttribute('aria-pressed',String(i===j));ligar('C'+j,()=>{
    contrato=j;d=M.criar(j);
    for(let k=0;k<3;k++)get('C'+k).setAttribute('aria-pressed',String(j===k));
    rot('Caso',d.c.chamada)
   })
  }
  ligar('Inicio',()=>conta(false))
 }
 function dados(c,final){
  const bloco=(a,b)=>'<div><small>'+a+'</small><b>'+b+'</b></div>';
  return '<div class="dados38">'+(final?
   bloco('Taxa inicial',F(M.taxa(c,0))+' kW')+bloco('Previsão',F(M.taxa(c,d.n))+' kW')+bloco('Intervalo',c.min+' min'):
   bloco('U com crosta',F(c.sujo)+' W/(m²·K)')+bloco('Área',c.area+' m²')+bloco('ΔTₘ',c.delta+' K'))+'</div>'
 }
 function conta(final){
  q=M.conta(d,final);
  mudar('conta',titulo(final?'LAUDO 02':'LAUDO 01',d.c.nome)+dados(d.c,final)+
   '<p>'+q.pergunta+'</p><div id="j38Ops">'+q.op.map(([v],j)=>btn('Op'+j,'<i>'+(j+1)+'</i>'+F(v)+' '+q.unidade)).join('')+
   '</div><p id="j38Erro" role="status"></p>'+btn('Ajuda','Preciso de uma pista')+
   '<p id="j38PistaQ" hidden></p><small>Ensaio independente · Regime permanente</small>');
  for(let j=0;j<4;j++)ligar('Op'+j,()=>responder(j));
  ligar('Ajuda',()=>{if(q.dica)return;q.dica=true;d.dicas++;get('Ajuda').hidden=true;get('PistaQ').hidden=false;rot('PistaQ',q.pista);get('PistaQ').scrollIntoView({block:'nearest'})})
 }
 function responder(j){
  if(modo!=='conta'||q.tentadas.includes(j))return;
  const ok=q.correta===j;
  q.tentadas.push(j);bip(ok);
  if(!ok){
   d.erros++;get('Op'+j).disabled=true;rot('Erro',q.op[j][1]);get('Erro').scrollIntoView({block:'nearest'});return
  }
  if(q.final)return fim();
  const c=d.c;
  mudar('preparo',titulo('LAUDO 01','Diagnóstico certo')+'<p class="calculo38">'+q.solucao+'</p>'+
   '<p>O trocador está parado, isolado e sem circulação. Segure o jato sobre a crosta até aparecer o cobre. Use o mapa para ver a contribuição de cada setor em kW.</p>'+
   '<p>Restaure pelo menos <b>'+c.meta+' kW</b> previstos após religar. A recarga é automática. O guia pode limpar por você.</p>'+
   btn('Abrir','Abrir o casco　›','forte38')+hipotese()+
   '<small>Mouse ou toque para mirar e lavar. Teclado com setas e espaço.</small>');
  ligar('Abrir',()=>{abertura=0;transicao={pos:g.cam.position.clone(),fov:g.cam.fov,x:g.cam.view.offsetX,y:g.cam.view.offsetY};mirar(14);mudar('abrindo')})
 }
 function hipotese(){
  const c=d.c;
  return '<details><summary>De onde vem a projeção?</summary><p>Modelo editorial de 30 setores de mesma área em paralelo. Todos operam com ΔTₘ = '+c.delta+' K e área total de '+c.area+' m². Cada setor usa U = '+c.sujo+' W/(m²·K) até ficar limpo. Depois usa '+F(c.limpo)+' W/(m²·K).</p><p>Somamos U × área do setor × ΔTₘ e dividimos por 1.000 para obter kW. O cronômetro do jato pertence ao jogo. Ele não mede tempo de troca de calor.</p></details>'
 }
 function jogar(){
  abertura=1;mudar('jato');hudJato()
 }
 function pausar(){
  if(modo!=='jato')return;
  mudar('pausa',titulo('MANUTENÇÃO','Serviço pausado')+
    '<p>'+d.n+' de 30 setores limpos. O equipamento está parado. A previsão após religar é de <b>'+F(M.taxa(d.c,d.n))+' kW</b>.</p>'+
    btn('Volta','Retomar','forte38')+btn('Reinicio','Reiniciar contrato')+
    '<p>Segure e arraste sobre os tubos. No teclado, escolha um setor com as setas e segure espaço. G alterna a limpeza guiada. M mostra a contribuição em kW de cada setor. E abre o laudo se atingir a meta.</p>'+hipotese());
  ligar('Volta',jogar);ligar('Reinicio',()=>inicio(contrato))
 }
 function alternarGuia(){
  if(modo!=='jato'||d.n===30)return;
  const novo=!guia;
  parar();guia=novo;
  proximo=-1;if(guia)d.guia=true;get('Pista').focus({preventScroll:true})
 }
 function orientar(dt){
  if(proximo<0||d.limpeza[proximo]>=1){
   let melhor=Infinity;
   for(let k=0;k<30;k++){
    if(d.limpeza[k]===1)continue;
    const p=M.centro(k),dist=(p.x-g.mira.x)**2+(p.y-g.mira.y)**2;
    if(dist<melhor){melhor=dist;proximo=k}
   }
  }
  if(proximo<0)return false;
  const a=M.centro(proximo),dx=a.x-g.mira.x,dy=a.y-g.mira.y,comprimento=Math.hypot(dx,dy);
  if(movimentoSuave.matches||comprimento<=dt*11+.002){mirar(proximo);return true}
  g.mira.x+=11*dt*dx/comprimento;g.mira.y+=11*dt*dy/comprimento;alvo=-1;return false
 }
 function alternarMapa(){
  mapa=!mapa;hudJato();get('Pista').focus({preventScroll:true})
 }
 function projetar(){
  const grade=get('Grade');
  const [x,y]=g.ponto(-2.4,1.05),[u,v]=g.ponto(2.4,-1.05);
  Object.assign(grade.style,{left:x+'px',top:y+'px',width:(u-x)+'px',height:(v-y)+'px'});
  for(let j=0;j<30;j++){
   const b=grade.children[j],ok=d.limpeza[j]===1,classe=ok?'livre38':'sujo38';
   if(b.dataset.i===String(d.i)&&b.className===classe)continue;
   b.dataset.i=d.i;b.className=classe;b.textContent=F(M.taxa(d.c,ok?30:0)/30)
  }
 }
 function fecharServico(){
  if(modo==='jato'&&M.taxa(d.c,d.n)>=d.c.meta)conta(true)
 }
 function fim(){
  const pontos=M.estrelas(d);
  recordes[contrato]=Math.max(recordes[contrato],pontos);
  try{localStorage.setItem(chave,JSON.stringify(recordes));local=true}catch{local=false}
  const pendente=plantao.emProva?'Retomar prova':roteiro25.dados().atual()?'Retomar roteiro':plantao.bloqueadaLuz('AV74')?'Voltar ao Plantão':'Encarar AV74 no Plantão';
  mudar('fim',titulo('LAUDO 02','Meta atingida')+`
   <div class="estrelas38" aria-label="${pontos} de 3 estrelas">${selo(pontos)}</div>
   <p class="calculo38">${q.solucao}</p>
   <p>${d.n}/30 setores　·　${F(d.gasto)} s de jato　·　Recargas ${d.recargas}</p>
   <p>${d.erros||d.dicas?'☆ Tente os dois cálculos de primeira, sem pista.':'★ Dois cálculos sem erro nem pista.'}<br>${d.n<30||d.recargas||d.guia?'☆ Limpe tudo sem guia nem recarga.':'★ Limpeza completa sem guia nem recarga.'}</p>
   ${btn('Av',pendente+'　›','forte38')}${btn('Garagem','Aplicar Turquesa no carro')}
   <div class="par38">${btn('Mais','Outro contrato')}${btn('Repetir','Repetir')}</div>
   ${hipotese()}<small>${local?'Vitória salva.':'Apenas nesta sessão.'} A nota do Plantão permanece separada.</small>`);
  ligar('Av',()=>sair('av'));ligar('Garagem',()=>sair('garagem'));
  ligar('Mais',()=>inicio((contrato+1)%3));ligar('Repetir',()=>inicio(contrato))
 }
 function hudJato(){
  const {c,n}=d,taxa=M.taxa(c,n),pronto=taxa>=c.meta;
  const pc=(k,v)=>get(k).style.width=clamp(v,0,1)*100+'%';
  rot('Potencia',F(taxa)+' kW');rot('Meta',c.meta+' kW');rot('Setores',n+' / 30');pc('Avanco',taxa/c.meta);
  rot('Tanque',d.espera?'RECARREGANDO':'RESERVA DE JATO');
  rot('Agua',F(Math.ceil((d.espera||d.agua)*10)/10)+' s');
  pc('Barra',d.espera?1-d.espera/1.6:d.agua/c.agua);
  get('Pronto').hidden=!pronto;get('Guia').hidden=n===30;
  get('Medidor').classList.toggle('atingiu38',pronto);get('Mira').hidden=n===30;
  rot('Guia',guia?'Parar guia':'Guia');
  const ok=alvo>=0&&d.limpeza[alvo]===1;
  get('Grade').hidden=!mapa;get('Mapa').setAttribute('aria-pressed',String(mapa));if(mapa)projetar();
  rot('Dica',mapa?'kW por setor · previsão':n===30?'Tudo limpo! Envie o laudo.':guia?'Limpeza guiada em curso':acerto>0?'+'+F(M.taxa(c,1)-M.taxa(c,0))+' kW　·　Setor limpo':pronto?'Envie o laudo ou limpe tudo':ok?'Escolha outro setor':'Segure sobre a crosta');
  const mira=get('Mira'),[x,y]=g.ponto(g.mira.x,g.mira.y);
  mira.style.left=x+'px';mira.style.top=y+'px';
  mira.style.setProperty('--pct',Math.round((d.limpeza[alvo]||0)*360)+'deg');
  mira.classList.toggle('ok38',ok)
 }
 function tecla(e){
  const k=e.code,aceita=['Enter','Space','NumpadEnter'].includes(k);
  if(k==='Tab'||e.ctrlKey||e.altKey||e.metaKey)return;
  if(aceita&&e.target instanceof HTMLButtonElement&&e.target.matches(':focus-visible')){
   if(e.repeat)e.preventDefault();return
  }
  if(!aceita&&!/^(Digit[1-4]|Key[VEGHM]|Arrow(Left|Right|Up|Down)|Escape)$/.test(k))return;
  e.preventDefault();if(e.repeat)return;
  if(k==='Escape'){
   if(modo==='jato')pausar();else if(modo==='pausa')jogar();else sair();
   return
  }
  if(k==='KeyV'){get('Som').click();return}
  if(modo==='jato'){
   if(k==='KeyM'){alternarMapa();return}
   if(k==='KeyG'){alternarGuia();return}
   if(k.startsWith('Arrow')||k==='Space'){
    if(toque!==null)return;
    guia=false;
    const j=alvo<0?14:alvo;
    if(k==='Space')acionada=true;
    const x=clamp(j%6+Number(k==='ArrowRight')-Number(k==='ArrowLeft'),0,5);
    const y=clamp(Math.floor(j/6)+Number(k==='ArrowDown')-Number(k==='ArrowUp'),0,4);
    mirar(y*6+x);get('Pista').focus({preventScroll:true});return
   }
   if(aceita||k==='KeyE')fecharServico();
   return
  }
  if(k.startsWith('Digit')){
   const j=Number(k.at(-1))-1;
   if(modo==='conta')responder(j);
   if(modo==='inicio'&&j<3)get('C'+j).click();
   return
  }
  if(modo==='conta'&&k==='KeyH')get('Ajuda').click();
  if(!aceita&&k!=='KeyE')return;
  if(modo==='inicio')conta(false);
  else if(modo==='preparo')get('Abrir').click();
  else if(modo==='pausa')jogar();
  else if(modo==='fim')sair('av')
 }
 function posicionar(){
  const cam=g.cam,w=innerWidth,h=innerHeight,aspect=w/h;
  const solto=modo==='jato'||modo==='abrindo',m=movimentoSuave.matches;
  let x=w*.5,y=h*.5,alto,angulo=0;
  if(solto){
   const res=Math.min(.26*h,h<430?70:114);
   alto=Math.max(2.16,2.85/aspect,1.16*h/(h-2*res));
  }else{
   const r=ficha().getBoundingClientRect();
   if(w>=h&&w>550){
    x=(w+r.right)*.5;alto=Math.max(2.8,4.15*h/(w-r.right));
   }else{
    y=r.top*.54;alto=Math.max(4.17/aspect,2.04*h/Math.max(r.top,1));
   }
   angulo=.32+(m?0:.19*Math.sin(tempo*.32));
  }
  const l=solto?7.2:8.6;
  cam.position.set(l*Math.sin(angulo),solto?.1:1.63,l*Math.cos(angulo));cam.lookAt(0,0,0);
  cam.fov=2*Math.atan(alto/(solto?6.48:8.6))*180/PI;
  if(modo==='abrindo'&&transicao&&!m){
   const k=1-Math.min(1,hora/.86),a=k*k*(3-2*k);
   cam.position.lerp(transicao.pos,a);cam.lookAt(0,0,0);cam.fov=mix(cam.fov,transicao.fov,a);
   x-=transicao.x*a;y-=transicao.y*a
  }
  cam.setViewOffset(w,h,w/2-x,h/2-y,w,h);cam.updateMatrixWorld(true)
 }
 function quadro(dt){
  if(!antes||document.hidden)return;
  if(modo!=='pausa'){hora+=dt;tempo+=dt}
  if(modo==='abrindo'){
   abertura=movimentoSuave.matches?1:Math.min(1,hora/1.2);if(abertura===1)jogar()
  }
  posicionar();
  let jato=false,sujo=false;
  if(modo==='jato'){
   acerto=Math.max(0,acerto-dt);
   const automatico=guia&&d.n<30&&orientar(dt);
   jato=!!((automatico||acionada)&&d.n<30&&!d.espera);
   sujo=alvo>=0&&d.limpeza[alvo]<1;
   if(M.lavar(d,dt,alvo,jato)){
    acerto=.6;bip(true);
    if(d.n===30)parar()
   }
   hudJato()
  }
  if(!muted&&ac&&modo!=='pausa'){
   tocar();volume.gain.setTargetAtTime(0,ac.currentTime,.052)
  }
  molhar(jato);
  g.troca.atualizar(tempo,d.limpeza,abertura);
  g.arma.raiz.visible=modo==='jato'&&d.n!==30;
  g.arma.atualizar(tempo,modo==='pausa'?0:dt,g.cam,g.mira,jato,sujo);
  g.desenho()
 }
 return {montar,faixa,perto,entrar,quadro,tecla,suspender:pausar,get ativa(){return !!antes},get premio(){return vitorias()},
  get estado(){return d},get modo(){return modo},get cena(){return g}}
})();
