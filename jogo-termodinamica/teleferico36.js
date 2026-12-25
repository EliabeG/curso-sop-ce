'use strict';
// Sessão de condução e caderno de viagem separados das respostas do Plantão.
const teleferico36=(()=>{
 const M=linha36,F=M.fmt,E=id=>$('t36'+id),tela=()=>$('t36'),ficha=()=>E('Ficha');
 const armazenamento='orla-ceu-de-sal-v1',dados={v:[0,0,0],n:[0,0,0]};
 const astro=n=>'★'.repeat(n)+'☆'.repeat(3-n);
 const etiqueta=(id,x)=>{const q=E(id);if(q.textContent!==x)q.textContent=x};
 const btn=(id,t,c='',rot='')=>'<button id="t36'+id+'" type="button" class="'+c+'"'+(rot?' aria-label="'+rot+'" title="'+rot+'"':'')+'>'+t+'</button>';
 const ligar=(id,f)=>E(id).onclick=f;
 let anterior=null,d=null,v=null,tempo=0,modo='',volta='',scroll=0,indice=0,questoes=[],k=0;
 let toque=null,freio=null,porta=0,rapido=false,flash=0,local=true;
 try{
  const a=JSON.parse(localStorage.getItem(armazenamento));
  if(a&&[a.n,a.v].every(x=>Array.isArray(x)&&x.length===3)&&a.n.every(x=>Number.isSafeInteger(x)&&x>=0&&x<1e9)
    &&a.v.every((x,i)=>[0,1,2,3].includes(x)&&(x===0||a.n[i]>0))){dados.v=a.v;dados.n=a.n}
 }catch{local=false}
 function salvar(){try{localStorage.setItem(armazenamento,JSON.stringify(dados));local=true}catch{local=false}}
 const ganhou=()=>dados.v.some(i=>i>0);
 const faixa=()=>'<button id="sAereo36"><b>↗</b> Céu de Sal <span>'+(ganhou()?dados.v.reduce((s,v)=>s+v,0)+' / 9 ★':'Teleférico 3D')+'</span>'+icon('right')+'</button>';
 function montar(){
  tela().innerHTML=`<div id="t36Girar"></div>
   <header><div id="t36Marca"><i>↗</i><div>CÉU DE SAL<small id="t36Sub">PRAIA DO SOL</small></div></div>
   <nav>${btn('Som','', '', 'Alternar som')}${btn('Dia','', '', 'Alternar luz')}${btn('Cam',icon('camera'),'','Câmera')}${btn('Pausa','Ⅱ','','Pausa')}${btn('Sair',icon('close'),'','Voltar')}</nav></header>
   <section id="t36Ficha" tabindex="-1"></section>
   <div id="t36Hud">
    <div id="t36Reta"><div><i id="t36Pos"></i></div><div id="t36Pinos"></div></div>
    <div id="t36Evento" role="status"></div>
    <section id="t36Ritmo"><div><span id="t36Vel"></span> m/s</div><div id="t36Barra"><i></i><b></b></div>
     <strong id="t36Alvo"></strong><span id="t36Restante"></span></section>
    <section id="t36Motor"><span>RECUPERADO</span><b id="t36Bat"></b><span>FREIO</span><b id="t36Term"></b></section>
    <section id="t36Painel"><div id="t36Cmd">${btn('Auto','')}${btn('Rapido','1×')}${btn('Freio','Segure para frear')}</div>
     <small id="t36Info">A gravidade puxa o cabo</small></section>
   </div>`;
  $('goAereo36').onclick=()=>{iniciar();entrar()};
  ligar('Som',()=>{som();icones()});ligar('Dia',luz);ligar('Pausa',pausa);ligar('Cam',cameraNova);
  ligar('Sair',()=>{if(modo==='inicio'||modo==='fim')sair();else pausa()});
  ligar('Auto',assistir);ligar('Rapido',acelerar);
  const bt=E('Freio');
  bt.onpointerdown=e=>{
   if(e.button!==0||freio!==null||modo!=='viagem')return;
   e.preventDefault();bt.setPointerCapture(e.pointerId);freio=e.pointerId;d.auto=false
  };
  bt.onpointercancel=bt.onpointerup=bt.onlostpointercapture=e=>{if(freio===e.pointerId)freio=null};
  const b=E('Girar');
  b.onpointerdown=e=>{
   if(e.button!==0||toque||modo!=='viagem')return;
   e.preventDefault();b.setPointerCapture(e.pointerId);toque={id:e.pointerId,x:e.clientX,y:e.clientY,a:v.angulo,h:v.altura}
  };
  b.onpointermove=e=>{
   if(toque?.id!==e.pointerId||modo!=='viagem')return;
   v.angulo=toque.a+(v.visao===1?-1:1)*(e.clientX-toque.x)*.006;
   v.altura=Math.max(-.72,Math.min(.66,toque.h+(e.clientY-toque.y)*.003))
  };
  b.onpointercancel=b.onpointerup=b.onlostpointercapture=e=>{if(toque?.id===e.pointerId)toque=null}
 }
 function limparCabine(){limpar();toque=freio=null}
 function icones(){
  E('Som').innerHTML=icon(muted?'mute':'sound');E('Dia').innerHTML=icon(noite?'moon':'sun');
  const j=modo==='viagem';E('Cam').hidden=E('Pausa').hidden=!j;
  E('Sair').hidden=j;
  etiqueta('Sub',j?['Externa','Cabine','Panorama','Costa'][v.visao]:M.modos[indice].nome)
 }
 function mudar(m){
  limparCabine();modo=m;tela().dataset.passo=m;
  E('Hud').hidden=E('Girar').hidden=m!=='viagem';ficha().hidden=m==='viagem';
  icones();
  if(m==='viagem'){
   ficha().replaceChildren();tela().focus({preventScroll:true});hud()
  }else{
   ficha().scrollTop=0;ficha().focus({preventScroll:true})
  }
 }
 function luz(){mudarLuz();climaOrla.definir(false,true);icones()}
 function cameraNova(){
  if(modo!=='viagem')return;
  v.visao=(v.visao+1)%4;v.altura=0;v.angulo=0;toque=null;icones()
 }
 function acelerar(){if(modo==='viagem'){rapido=!rapido;hud()}}
 function assistir(){
  if(modo!=='viagem')return;
  d.auto=!d.auto;if(d.auto)d.assistiu=true;
  limparCabine();hud()
 }
 function perto(){
  return !anterior&&walking&&plantao.livreNaFeira()&&!plantao.destino()&&Math.hypot(player.x-22.5,player.z-225)<5.2
 }
 function livre(x,z){
  if(x<23||z<209||z>229)return true;
  return !(Math.abs(x-24)<.36&&Math.abs(Math.abs(z-225)-2.42)<.39)&&!(x>32.6&&Math.abs(z-(225-.75*(x-34)))<3.12)
 }
 function entrar(){
  if(anterior||!plantao.livreNaFeira()||elevatoria35.ativa||brigada33.ativa||hidro28.ativo||altitude23.ativa||usinaVentos.ativa||central30.ativa)return;
  if(panel.open)fechar();
  anterior={vidro:$('glass').hidden,hud:$('hud').hidden,pos:camera.position.clone(),q:camera.quaternion.clone(),
   zoom:camera.zoom,fov:camera.fov,noite,clima:climaOrla.recuo(),nevoa:scene.fog.density,alvos:[carro,avatar.root,zona,...arrows].filter(o=>o.visible)};
  for(const o of anterior.alvos)o.visible=false;
  fecharCena();cabineOrla.atualizar(false,0);silenciar();climaOrla.definir(false,true);
  $('hud').inert=$('hud').hidden=$('glass').hidden=$('notice').hidden=true;$('nitroFX').style.opacity=0;
  camera.zoom=1;paused=false;tela().hidden=false;tempo=elapsed;last=performance.now();v={visao:0,angulo:0,altura:0};
  indice=dados.v.findIndex(n=>n===0);if(indice<0)indice=0;
  inicio()
 }
 function sair(id){
  if(!anterior)return;
  limparCabine();silenciar();baia36.encerrar();
  const a=anterior;
  if(noite!==a.noite)mudarLuz();a.clima();scene.fog.density=a.nevoa;
  for(const o of a.alvos)o.visible=true;
  camera.position.copy(a.pos);camera.quaternion.copy(a.q);camera.fov=a.fov;camera.zoom=a.zoom;
  camera.aspect=innerWidth/innerHeight;camera.updateProjectionMatrix();camera.updateMatrixWorld(true);
  $('hud').inert=false;$('hud').hidden=a.hud;$('glass').hidden=a.vidro;
  tela().hidden=true;ficha().replaceChildren();
  anterior=null;modo='';d=null;v=null;questoes=[];
  paused=false;last=performance.now();lastHud=-1;icons();hud();
  if(id==='plantao')plantao.central();
  else if(id&&!plantao.bloqueadaLuz(id))plantao.visitarAtlas(id,'questao')
 }
 function inicio(){
  d=M.criar(indice,dados.n[indice]);d.s=M.L*.41;v={visao:0,angulo:0,altura:0};porta=0;
  flash=0;rapido=false;
  if(noite!==(indice===2))luz();
  const m=M.modos[indice];
  ficha().innerHTML=`<small>TELEFÉRICO　/　SOP-CE</small><h2>Céu de Sal</h2>
   <p>A cabine turquesa traz baterias do alto da ilha. Ajude Raquel a subir na vermelha. Controle o freio para recuperar energia no caminho.</p>
   <div class="t36Turnos">${M.modos.map((p,i)=>btn('T'+i,'<span>0'+(i+1)+'</span>'+p.nome+'<b>'+astro(dados.v[i])+'</b>',i===indice?'t36On':'')).join('')}</div>
   <p class="t36Nota">72 m de desnível　·　3 portais　·　4 decisões</p>
   ${btn('Iniciar','Assumir o comando　›','t36Destaque')}
   <div class="t36Linha">${btn('Guiar','Freio assistido')}${btn('Manual','Como jogar')}</div>
   <div class="t36Peq">${ganhou()?'Pintura Horizonte liberada':'Complete uma viagem para liberar a pintura Horizonte.'}${local?'':' · Progresso apenas nesta sessão'}</div>`;
  M.modos.forEach((p,i)=>ligar('T'+i,()=>{indice=i;inicio()}));
  ligar('Manual',pausa);ligar('Iniciar',()=>iniciarTurno(false));ligar('Guiar',()=>iniciarTurno(true));
  mudar('inicio')
 }
 function iniciarTurno(auto){
  d=M.criar(indice,dados.n[indice],auto);dados.n[indice]++;salvar();
  questoes=Array.from({length:4},(_,j)=>M.explicar(d,j));k=0;porta=1;conta()
 }
 function conta(){
  const q=questoes[k];
  ficha().innerHTML=`<small>0${k+1} / 04　·　${q.etapa.toUpperCase()}</small>
   <h3>${q.titulo}</h3><p>${q.dados}</p>
   <div class="t36Op">${q.op.map((s,i)=>btn('Op'+i,'<i>'+(i+1)+'</i>'+s)).join('')}</div>
   <div id="t36Erro" role="status"></div>
   <div class="t36Ex" id="t36Pista" ${q.ajuda?'':'hidden'}>${q.dica}</div>
   <div class="t36Linha">${btn('Ajuda','Pista　H')}${btn('Manual','Guia de bordo')}</div>`;
  E('Ajuda').hidden=q.ajuda;
  ligar('Manual',pausa);ligar('Ajuda',ajudar);
  q.op.forEach((s,i)=>{E('Op'+i).disabled=q.tentadas.includes(i);ligar('Op'+i,()=>responder(i))});
  mudar('conta')
 }
 function ajudar(){
  if(modo!=='conta'||questoes[k].ajuda)return;
  questoes[k].ajuda=true;d.pistas++;
  E('Ajuda').hidden=true;E('Pista').hidden=false;E('Pista').scrollIntoView({block:'nearest'})
 }
 function responder(i){
  if(modo!=='conta')return;
  const q=questoes[k];
  if(M.responder(d,q,i)){bip(true);resposta();return}
  bip();E('Op'+i).disabled=true;
  etiqueta('Erro',['Subtraia o ganho da cabine que sobe.','Some as duas massas e confira as unidades.','Confira a fração que ficou armazenada.','Atenção à temperatura inicial e à energia dissipada.'][k]);
  E('Erro').scrollIntoView({block:'nearest'})
 }
 function resposta(){
  const q=questoes[k];
  ficha().innerHTML=`<small>0${k+1} / 04　·　LEITURA CONFIRMADA</small><h3>${q.etapa}</h3>
   <div class="t36Ex">${q.conta}</div><p>${q.licao}</p>
   ${k===0?'<p class="t36Nota">'+(d.auto?'O freio assistido regula a velocidade.':'O cabo acelera sozinho. Segure Espaço ou o botão de freio para passar pelos arcos na faixa verde.')+'</p>':''}
   ${k===1?'<div class="t36Peq">Na sua passagem　·　'+F(d.v,2)+' m/s e '+F(d.ec,2)+' kJ no par, antes do arredondamento.</div>':''}
   ${btn('Prox',['Fechar portas e partir','Seguir até o mirante','Inspecionar o freio','Ver resultado'][k]+'　›','t36Destaque')}`;
  ligar('Prox',proximo);mudar('resposta')
 }
 function proximo(){
  if(modo!=='resposta')return;
  if(k<2){M.liberar(d);mudar('viagem')}
  else if(k===2){k++;conta()}
  else fim()
 }
 function pausa(){
  if(!anterior)return;
  if(modo==='pausa'){retomar();return}
  if(modo==='fim')return sair();
  volta=modo;scroll=ficha().scrollTop;silenciar();
  ficha().innerHTML=`<small>SIMULAÇÃO AUTORAL　/　E1</small><h3>${volta==='inicio'?'Guia de bordo':'Viagem pausada'}</h3>
   <p>A cabine mais pesada desce. A vermelha sobe. Solte o freio para ganhar velocidade. Segure Espaço, S ou o botão para reduzir. O limitador atua a 14 m/s. A parada final é automática.</p>
   <p>C troca a câmera. Arraste para olhar ou use as setas. F alterna o tempo entre 1× e 2×. A ativa a assistência. Escolha a resposta com 1 a 4 e use H para uma pista.</p>
   <p>Uma estrela por concluir, mais uma pelas contas sem erros e sem pistas, outra por acertar os três portais sem assistência. Os arcos são sensores virtuais. Números na tela são arredondados.</p>
   <p>As massas incluem cabine, pessoa e carga, conforme o caso. O cabo inextensível tem massa desprezível. Considere g = 10 m/s², sem vento, atrito parasita ou trabalho motor. Toda frenagem alimenta o mesmo conjunto isolado de conversor e freio, com rendimento constante e bateria sem limite de carga. A partida e a chegada são em repouso. Os ensaios não valem nota.</p>
   ${btn('Voltar','Voltar','t36Destaque')}${btn('Abandonar','Encerrar viagem','t36Largo')}`;
  ligar('Voltar',retomar);ligar('Abandonar',()=>sair());mudar('pausa')
 }
 function retomar(){
  if(volta==='inicio'){const n=noite;inicio();if(n!==noite)luz()}
  else if(volta==='conta')conta();
  else if(volta==='resposta')resposta();
  else mudar('viagem');
  ficha().scrollTop=scroll
 }
 function suspender(){
  if(!anterior)return;
  limparCabine();silenciar();if(!['pausa','inicio','fim'].includes(modo))pausa()
 }
 function fim(){
  if(d.acabou)return;
  d.acabou=true;
  const n=M.estrelas(d);dados.v[indice]=Math.max(dados.v[indice],n);salvar();
  v={visao:0,angulo:0,altura:0};
  const nomes=['1ª lei','Trabalho','Estoque','ΔT','Sem nota'];
  const rever=questoes.findIndex(q=>q.tentadas.length||q.ajuda);
  const pista=[
   'Compare as duas variações de energia potencial. Subir e descer têm sinais opostos.',
   'Some as energias cinéticas das cabines. O quadrado da velocidade elimina o sinal.',
   'Multiplique a energia disponível pelo rendimento para achar a parte armazenada.',
   'Diferencie a variação de temperatura da temperatura final. Lembre de somar o valor inicial.'
  ][rever]||'O freio muda o tempo da viagem. Com rendimento fixo e repouso nos extremos, a energia recuperada é a mesma para o mesmo par de massas.';
  ficha().innerHTML=`<small>CHEGADA　/　${astro(n)}</small><h3>Mirante de Costa Clara</h3>
   <div class="t36Ex">${F(d.grav)} kJ liberados　·　${F(d.bateria,1)} kJ na bateria<br>${F(d.interna,1)} kJ no freio　·　${F(d.temp,1)} °C finais</div>
   <p>Portais ${d.acertos}/3 · ${d.assistiu?'Com assistência':'Condução manual'} · ${F(d.tempo,1)} s<br>${d.erros} ${d.erros===1?'erro':'erros'} · ${d.pistas} ${d.pistas===1?'pista':'pistas'} · Pintura Horizonte liberada</p>
   <div class="t36Peq">${d.pontos.map((p,j)=>'0'+(j+1)+(p.ok?' ✓ ':p.v<p.min?' ↓ ':' ↑ ')+F(p.v,2)).join('　·　')} m/s</div>
   <div class="t36Peq" id="t36Revisao"><b>${rever<0?'Para a prova':'Reveja a etapa 0'+(rever+1)}</b> · ${pista}</div>
   <div class="t36Peq">Plantão E1 · Dados próprios em cada questão. CR35 é um estudo crítico.</div>
   <div class="t36Banco">${M.ids.map((id,j)=>btn('Q'+j,plantao.bloqueadaLuz(id)?'Reservada · Plantão':id+'　'+nomes[j])).join('')}</div>
   ${btn('Outro','Próximo turno　›','t36Destaque')}
   <div class="t36Linha">${btn('Repetir','Novos dados')}${btn('Garagem','Garagem')}${btn('Fim','Cidade')}</div>
   ${local?'':'<div class="t36Peq">Apenas nesta sessão</div>'}`;
  M.ids.forEach((id,j)=>ligar('Q'+j,()=>sair(plantao.bloqueadaLuz(id)?'plantao':id)));
  ligar('Outro',()=>{indice=(indice+1)%3;inicio()});ligar('Repetir',inicio);
  ligar('Garagem',()=>{sair();garagem()});ligar('Fim',()=>sair());mudar('fim')
 }
 function hud(){
  if(modo!=='viagem')return;
  const p=d.pontos[d.vez],m=E('Barra').firstChild,ponteiro=m.nextSibling;
  const dentro=p&&d.v>=p.min&&d.v<=p.max;
  m.style.left=(p?p.min*100/14:0)+'%';m.style.width=(p?(p.max-p.min)*100/14:100)+'%';
  ponteiro.style.left=(100*d.v/14)+'%';E('Vel').style.color=!p||dentro?'#86ffe1':d.v>p.max?'#ff9976':'#fff1c9';
  etiqueta('Vel',F(d.v,1));
  etiqueta('Alvo',p?'Alvo　'+p.min+' – '+p.max+' m/s':'Mirante');
  etiqueta('Restante',p?'Portal 0'+(d.vez+1)+'　·　'+Math.ceil(p.s-d.s)+' m':'Chegada　·　'+Math.ceil(M.L-d.s)+' m');
  etiqueta('Bat',F(d.bateria,1)+' kJ');etiqueta('Term',F(d.temp,1)+' °C');
  E('Pos').style.left=100*d.s/M.L+'%';
  const pins=E('Pinos'),marcas=d.pontos.map(o=>o.v===null?'':o.ok?'✓':'×');
  if(pins.dataset.xx!==marcas.join('')){
   pins.dataset.xx=marcas.join('');
   pins.innerHTML=d.pontos.map((o,i)=>'<i style="left:'+100*o.s/M.L+'%" class="'+(o.v===null?'':o.ok?'bom':'ruim')+'">'+(marcas[i]||i+1)+'</i>').join('')
  }
  etiqueta('Auto',d.auto?'Assistido':'Manual');E('Auto').setAttribute('aria-pressed',String(d.auto));
  etiqueta('Rapido',rapido?'2×':'1×');
  E('Freio').classList.toggle('t36On',d.brake);
  etiqueta('Freio',porta>0?'Fechando portas':d.auto?'Assumir freio':d.brake?'Freando':'Segure para frear');
  etiqueta('Info',porta>0?'PRAIA DO SOL':!p?'Parada automática':d.auto?'Freio assistido　·　A para assumir':dentro?'Dentro da faixa':d.v>p.max?'Freie com Espaço ou toque':'Solte o freio para acelerar');
  E('Evento').hidden=flash<=0
 }
 function tecla(e){
  const x=e.code,ok=['Space','Enter','NumpadEnter'].includes(x);
  if(x==='Tab'||e.ctrlKey||e.altKey||e.metaKey)return;
  if(modo==='viagem'&&['KeyS','Space','ArrowDown','ArrowLeft','ArrowRight','ArrowUp'].includes(x)&&!(x==='Space'&&e.target instanceof HTMLButtonElement&&e.target!==E('Freio')&&e.target.matches(':focus-visible'))){
   e.preventDefault();keys.add(x);if(x==='KeyS'||x==='Space')d.auto=false;return
  }
  if(ok&&e.target instanceof HTMLButtonElement&&e.target.matches(':focus-visible')){if(e.repeat)e.preventDefault();return}
  if(!ok&&!['Escape','KeyE','KeyV','KeyC','KeyL','KeyA','KeyH','KeyF'].includes(x)&&!/^Digit[1234]$/.test(x))return;
  e.preventDefault();if(e.repeat)return;
  if(x==='Escape'){if(modo==='inicio')sair();else pausa();return}
  if(x==='KeyV')E('Som').click();
  if(x==='KeyL')luz();
  if(x==='KeyC')cameraNova();
  if(x==='KeyA')assistir();
  if(x==='KeyH')ajudar();
  if(x==='KeyF')acelerar();
  if(/^Digit[1234]$/.test(x)){
   const i=Number(x.at(-1))-1;
   if(modo==='conta')responder(i);
   else if(modo==='inicio'&&i<3)E('T'+i).click()
  }
  if(!ok&&x!=='KeyE')return;
  if(modo==='inicio')iniciarTurno(false);
  else if(modo==='resposta')proximo();
  else if(modo==='fim')sair();
  else if(modo==='pausa')retomar()
 }
 function audio(){
  if(!ac||muted||!banda||modo==='pausa')return;
  tocar();
  const level=(a,g)=>a.gain.setTargetAtTime(g,ac.currentTime,.086);
  const v=modo==='viagem'?d.v:0;
  level(volume,0);level(banda.vento,.072+.009*v);level(banda.compressor,.015+.0028*v);
  level(banda.ventilador,.084+v*.016);level(banda.pneus,v>0&&d.brake?.029:0)
 }
 function quadro(dt){
  if(!anterior||document.hidden)return;
  if(modo!=='pausa'){
   tempo+=dt;
   if(modo==='viagem'){
    const j=rapido?dt*2:dt;
    flash-=dt;v.angulo+=dt*1.5*(Number(keys.has('ArrowLeft'))-Number(keys.has('ArrowRight')));
    v.altura=Math.max(-.68,Math.min(.62,v.altura+dt*(Number(keys.has('ArrowUp'))-Number(keys.has('ArrowDown')))));
    const em=d.vez;
    if(porta>0)porta=Math.max(0,porta-1.1*dt);
    else M.avancar(d,j,!!(freio!==null||keys.has('KeyS')||keys.has('Space')));
    if(d.vez>em){
     const pt=d.pontos[em];
     flash=2.4;bip(pt.ok);etiqueta('Evento',(pt.ok?'Na faixa':'Fora da faixa')+'　·　'+F(pt.v,2)+' m/s')
    }
    if(d.passou){k=1;conta()}
    else if(d.parado){k=2;bip(true);conta()}
    else hud()
   }else if(d.parado)porta=Math.min(1,porta+dt*1.08);
   audio()
  }
  const m=modo==='pausa'?volta:modo;
  baia36.render(tempo,d,m,v,porta)
 }
 function mundo(t){
  if(anterior)return;
  // O ramal não invade as rotas de voo e de acrobacias aéreas independentes.
  baia36.ambiente(t,!altitude23.ativa&&!vooLivre.ativo&&!hidro28.ativo&&!festival.ativo&&!mareAlta.ativa&&!brigada33.ativa&&!usinaVentos.ativa)
 }
 return {montar,entrar,perto,livre,quadro,pausa,tecla,suspender,faixa,mundo,
  get ativa(){return !!anterior},get premio(){return ganhou()},get estado(){
   if(!anterior)return null;
   return {...d,pontos:d.pontos.map(p=>({...p})),modo,k,porta,visao:v.visao,angulo:v.angulo,rapido,estrelas:M.estrelas(d)}
  }}
})();
