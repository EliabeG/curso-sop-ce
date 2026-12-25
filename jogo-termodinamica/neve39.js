'use strict';
const neve39=(()=>{
 const M=mistura39,{F}=M,k='orla-neve-tropical-1',box=id=>$('n39'+id),raiz=()=>box(''),ficha=()=>box('Ficha');
 const b=(id,t,cl='')=>'<button type="button" class="'+cl+'" id="n39'+id+'">'+t+'</button>';
 const on=(id,fn)=>{if(box(id))box(id).onclick=fn};
 const star=j=>'★'.repeat(j)+'☆'.repeat(3-j);
 const r=[0,0,0],v=[0,0,0];
 let local=true,cena,antes,modo='',tempo=0,hora=0,visual=false,d,q,ch,teclaPress=false,ponteiro=null,origem='',ultima='';
 try{
  const l=JSON.parse(localStorage.getItem(k));
  if(Array.isArray(l)&&l.length===3&&l.every(a=>Array.isArray(a)&&Number.isInteger(a[0])&&a[0]>=0&&a[0]<=3&&Number.isSafeInteger(a[1])&&a[1]>=0&&a[1]<1e7))
   for(let j=0;j<3;j++){r[j]=l[j][0];v[j]=l[j][1]}
 }catch{local=false}
 const premio=()=>r.some(Boolean),faixa=()=>'<button id="sNeve39" type="button">'+icon('snow')+' Ponto de Neve <small>'+(premio()?r.reduce((a,b)=>a+b)+'/9 ★':'Servir em 3D')+'</small>'+icon('right')+'</button>';
 const perto=()=>!antes&&walking&&plantao.livreNaFeira()&&!plantao.temRota&&!postalOrla.destino()&&Math.hypot(player.x+113.2,player.z+33)<3.9;
 const destino=()=>origem||d.c.id;
 const tag=(sec,t)=>'<small class="pre39">NEVE TROPICAL　 /　 '+sec+'</small><h2>'+t+'</h2>';
 const campo=(n,t)=>'<div><small>'+n+'</small><b>'+t+'</b></div>';
 const reserva=()=>plantao.emProva||!!roteiro25.dados().atual()||plantao.bloqueadaLuz('AV41')||plantao.bloqueadaLuz('CR41');
 function montar(){
  $('goNeve39').onclick=()=>{iniciar();entrar()};
  raiz().innerHTML='<div id="n39Topo">'+b('Som','Som')+b('Pausa','Pausar')+b('Sair','Sair')+'</div><div id="n39Ficha"></div>';
  on('Som',()=>{som();somIcone()});on('Sair',()=>sair());on('Pausa',pausar);
  addEventListener('keyup',e=>{if(e.code==='Space')teclaPress=false})
 }
 function somIcone(){
  box('Som').innerHTML=icon(muted?'mute':'sound');box('Som').ariaLabel=muted?'Ligar som':'Desligar som'
 }
 function nota(freq,dur=.145){
  if(!ac||muted)return;
  const o=ac.createOscillator(),g=ac.createGain(),ag=ac.currentTime;
  o.type='sine';o.frequency.value=freq;o.frequency.exponentialRampToValueAtTime(freq*1.12,ag+dur);
  g.gain.setValueAtTime(0,ag);g.gain.linearRampToValueAtTime(.075,ag+.009);g.gain.exponentialRampToValueAtTime(.0001,ag+dur);
  o.connect(g).connect(ac.destination);o.start();o.stop(ag+dur+.015)
 }
 function soltar(){
  const el=box('Giro');
  if(ponteiro!=null&&el?.hasPointerCapture(ponteiro))el.releasePointerCapture(ponteiro);
  ponteiro=null;teclaPress=false
 }
 function entrar(id=''){
  if(antes||!plantao.livreNaFeira()||jato38.ativa||elevatoria35.ativa||brigada33.ativa||teleferico36.ativa||hidro28.ativo||altitude23.ativa||usinaVentos.ativa||central30.ativa)return;
  origem=typeof id==='string'?id:'';
  if(panel.open)fechar();
  antes={hud:$('hud').hidden,vidro:$('glass').hidden,nitro:$('nitroFX').style.opacity};
  fecharCena();limpar();silenciar();$('hud').hidden=$('glass').hidden=$('notice').hidden=true;$('nitroFX').style.opacity=0;
  if(!cena)cena=tropical39.criar();
  raiz().hidden=false;tempo=0;visual=false;somIcone();
  const preferido=M.sabores.findIndex(c=>c.id===origem),livre=r.indexOf(0);
  inicio(preferido>=0?preferido:origem==='CR41'?2:Math.max(0,livre));last=performance.now();quadro(0)
 }
 function sair(volta){
  if(!antes)return;
  const id=destino();
  soltar();silenciar();raiz().hidden=true;ficha().replaceChildren();$('hud').hidden=antes.hud;
  $('glass').hidden=antes.vidro;$('nitroFX').style.opacity=antes.nitro;
  antes=null;modo='';ch=q=d=null;last=performance.now();lastHud=-1;resize();hud();
  if(volta==='av'){
   if(plantao.emProva)return plantao.resumirProva();
   if(roteiro25.dados().atual())return atlas25.abrirMapa(0,'turnos');
   if(plantao.bloqueadaLuz(id))return plantao.central();
   plantao.visitarAtlas(id,'questao')
  }else if(volta==='carro'){garagem();document.querySelector('#paints [title="Goiaba"]')?.click()}
 }
 function tela(id,html){
  soltar();modo=id;hora=0;raiz().className='etapa39-'+id;
  box('Pausa').hidden=!['servir','cereja'].includes(id);box('Sair').hidden=!box('Pausa').hidden;
  ficha().innerHTML=html;ficha().scrollTop=0;raiz().focus({preventScroll:true});
 }
 function inicio(i){
  ch=q=null;d=M.criar(i,v[i]);
  tela('inicio',tag('SOP-CE','Ponto de Neve')+
   '<p>Monte a casquinha, acerte a carga de vapor e solte a cereja no topo. Ganhe a pintura Goiaba no primeiro pedido.</p>'+
   '<div id="n39Sabores">'+M.sabores.map((c,j)=>b('S'+j,'<i style="--s:'+c.cor+'"></i><span>'+c.nome+'<small>'+['Massa e volume','Entalpia da mistura','Equilíbrio de fases'][j]+'</small></span><em>'+star(r[j])+'</em>')).join('')+'</div>'+
   b('Inicio','Assumir pedido　›','doce39')+
   '<details><summary>Como ganhar as três estrelas?</summary><p>★ Acerte o pedido e a pergunta.<br>★ Resolva de primeira sem pista nem troca de carga.<br>★ Acerte a cereja em uma das tentativas.</p></details>'+
   '<small>Treino autoral de Termodinâmica · Fluido fictício'+(local?'':' · Apenas nesta sessão')+'</small>');
  M.sabores.forEach((c,j)=>{box('S'+j).setAttribute('aria-pressed',String(i===j));on('S'+j,()=>{inicio(j);nota(440+110*j)})});
  on('Inicio',()=>{servir();nota(495)})
 }
 function dados(){
  const {c,i}=d;
  return '<div class="med39">'+campo('Massa total',F(c.m)+' kg')+campo('Vapor inicial',F(c.mv)+' kg')+campo('h<sub>fg</sub>',F(c.hfg)+' kJ/kg')+campo('Por volta','+'+F(c.dose)+' kJ')+(i===2?campo('h<sub>f</sub>',F(c.hf)+' kJ/kg'):'')+'</div>'
 }
 const teoria=()=>'<details class="teoria39"><summary>Como funciona o cilindro?</summary><p>O refrigerante puro fica separado do sorvete. Uma carga nova por pedido. O pistão permite a expansão quase estática a pressão constante. O único trabalho é de fronteira. Desprezamos variações de energia cinética e potencial.</p><p>O fluido recebe Q = ΔH. A massa que evapora é Q / h<sub>fg</sub>. O título x é a massa de vapor dividida pela massa total. A entalpia específica é h = h<sub>f</sub> + x h<sub>fg</sub>.</p><p>h<sub>f</sub> é a entalpia específica do líquido saturado. h<sub>fg</sub> é a diferença entre vapor e líquido saturados. O visor ilustra volumes, com v<sub>g</sub> = 5 v<sub>f</sub>. A calibração por volta é fictícia.</p></details>';
 function servir(){
  tela('servir',tag('PEDIDO 0'+(d.i+1),d.c.nome)+
   '<div class="meta39"><small>ALVO DO FLUIDO</small><strong>'+d.meta+'</strong></div>'+
   dados()+'<p class="regra39">Sirva até atingir o alvo. O fluido recebe Q e evapora Q / h<sub>fg</sub> kg. '+(d.i===2?'Use h = h<sub>f</sub> + x h<sub>fg</sub>. ':'')+'O título x mede a fração de massa em vapor, e o visor mostra volumes.</p>'+
   '<div class="giro39"><b id="n39N"></b><span id="n39Calor"></span></div><div class="bar39"><i id="n39Bar"></i></div>'+
   '<div class="duo39">'+b('Giro','+ 1 volta','doce39')+b('Conferir','Conferir','menta39')+'</div>'+
   '<div class="duo39">'+b('Dica','Pista')+b('Refazer','Nova carga')+'</div>'+
   '<p id="n39Feedback" role="status"></p><small>Toque ou espaço para uma volta. Segure para repetir. E confere.</small>'+teoria());
  const el=box('Giro');
  el.onpointerdown=e=>{
   if(!e.isPrimary||ponteiro!=null||e.button!==0)return;
   e.preventDefault();el.setPointerCapture(e.pointerId);ponteiro=e.pointerId;raiz().focus({preventScroll:true});girar()
  };
  el.onpointerup=el.onlostpointercapture=el.onpointercancel=e=>{if(ponteiro===e.pointerId)ponteiro=null};
  el.onclick=e=>{if(e.detail===0)girar()};
  on('Conferir',conferir);on('Dica',()=>{d.dica=true;feedback(M.pista(d))});
  on('Refazer',()=>{if(M.trocar(d)){servir();nota(235);feedback('Carga nova. O cilindro e a casquinha voltaram ao início.')}});
  painel()
 }
 function feedback(msg){
  const el=box('Feedback');el.textContent=msg;el.scrollIntoView({block:'nearest'})
 }
 function girar(){
  if(modo==='servir'&&M.iniciar(d)){box('Feedback').textContent='';nota(241+40*d.n,.21);painel()}
 }
 function painel(){
  const {n,giro,c}=d;
  box('N').textContent=n+(n===1?' volta':' voltas')+' / 5';
  box('Calor').textContent='Q = '+F((n+giro)*c.dose,1)+' kJ';
  box('Bar').style.width=(n+giro)*20+'%';
  box('Giro').setAttribute('aria-disabled',String(!!giro||n===5));
  box('Giro').textContent=giro?'Servindo…':n===5?'Cheio':'+ 1 volta';
  box('Conferir').disabled=!!giro||!n;
  box('Refazer').disabled=!!giro||!n;
  box('Dica').disabled=!!giro
 }
 function conferir(){
  if(modo!=='servir'||d.giro||!d.n)return;
  soltar();
  if(d.n!==d.alvo){
   d.erros++;bip(false);
   feedback('Você chegou a '+M.meta(d.c,d.n)+'. '+(d.n<d.alvo?'Ainda falta vapor. Sirva mais.':'Passou do ponto. Use Nova carga para começar de novo.'));
   return
  }
  q=M.pergunta(d,reserva());rodarCereja()
 }
 function rodarCereja(retomar=false){
  if(!retomar)ch=M.cereja();
  tela('cereja',tag('BÔNUS','A cereja do topo')+
   '<p>Pedido no ponto! Solte quando a cereja estiver sobre o aro verde. Dá para tentar de novo.</p>'+
   '<p id="n39Mensagem" role="status"></p>'+b('Soltar','Soltar cereja','doce39')+b('Pular','Seguir para o cálculo')+
   '<small>Espaço para soltar · E para seguir</small>');
  on('Soltar',()=>{
   if(d.cereja)return conta();
   if(!ch.solta&&!ch.livre)return rodarCereja();
   if(M.soltar(ch)){nota(420);d.lancamentos++;box('Soltar').disabled=true;box('Pular').disabled=true}
  });
  on('Pular',()=>{if(!ch.solta){ch.pulada=!d.cereja;ch.livre=false;conta()}});
  posCereja()
 }
 function posCereja(){
  const e=box('Soltar'),p=box('Pular');
  e.disabled=p.disabled=ch.solta;
  if(ch.solta||ch.livre)return;
  e.textContent=d.cereja?'Resolver pedido　›':'Tentar de novo';
  p.hidden=d.cereja;
  box('Mensagem').textContent=d.cereja?'★ Acertou a cereja!':'Quase! Solte um pouco mais perto do centro.'
 }
 function conta(){
  tela('conta',tag('CONFERÊNCIA','Pedido no ponto')+
   '<p class="resultado39">'+M.calculo(d)+'</p><p>'+q.p+'</p><div id="n39Ops">'+
   q.op.map(([t],j)=>b('Op'+j,'<i>'+(j+1)+'</i>'+t)).join('')+'</div>'+
   '<p id="n39Feedback" role="status"></p>'+b('Dica','Preciso de uma pista')+teoria());
  on('Dica',()=>{d.dica=true;feedback(q.guia)});
  q.op.forEach((a,j)=>on('Op'+j,()=>{
   if(q.feitas.includes(j))return;
   q.feitas.push(j);
   if(j===q.certa){bip(true);fim();return}
   box('Op'+j).disabled=true;d.erros++;bip(false);feedback(a[1])
  }))
 }
 function fim(){
  const i=d.i,pts=M.estrelas(d);r[i]=Math.max(r[i],pts);v[i]=Math.min(9999999,v[i]+1);
  try{localStorage.setItem(k,JSON.stringify(r.map((z,j)=>[z,v[j]])));local=true}catch{local=false}
  const id=destino(),av=plantao.emProva?'Retomar prova':roteiro25.dados().atual()?'Retomar roteiro':plantao.bloqueadaLuz(id)?'Voltar ao Plantão':'Encarar '+id+' no Plantão';
  tela('fim',tag('PEDIDO ENTREGUE','Neve Tropical')+
   '<strong class="est39">'+star(pts)+'</strong><p class="resultado39">'+q.sol+'</p>'+
   '<p>'+d.n+' voltas · '+F(d.n*d.c.dose)+' kJ · '+d.lancamentos+(d.lancamentos===1?' lançamento':' lançamentos')+'</p>'+
   '<p>'+(d.cereja?'★ Cereja no alvo.':'☆ Acerte a cereja para ganhar a estrela.')+'<br>'+(d.erros||d.dica||d.pedido?'☆ Acerte de primeira sem pista ou troca.':'★ De primeira, sem pista ou troca.')+'</p>'+
   b('Av',av+'　›','doce39')+b('Carro','Aplicar Goiaba no carro','menta39')+
   '<div class="duo39">'+b('Outro','Outro sabor')+b('Repetir','Repetir')+'</div>'+
   '<details><summary>Rever os cálculos</summary><p>'+M.calculo(d)+'</p></details><small>'+(local?'Vitória salva.':'Apenas nesta sessão.')+' A nota do Plantão permanece separada.</small>');
  on('Av',()=>sair('av'));on('Carro',()=>sair('carro'));on('Outro',()=>inicio((i+1)%3));
  on('Repetir',()=>{ch=q=null;d=M.criar(i,d.alvo+3-i);servir()})
 }
 function pausar(){
  if(!['servir','cereja'].includes(modo))return;
  ultima=modo;
  tela('pausa',tag('INTERVALO','Em pausa')+b('Retomar','Continuar','doce39')+b('Escolher','Trocar pedido')+teoria());
  on('Retomar',()=>ultima==='cereja'?rodarCereja(true):servir());
  on('Escolher',()=>inicio(d.i))
 }
 function tecla(e){
  const a=e.code,enter=a==='Enter'||a==='NumpadEnter';
  if(a==='Tab'||e.ctrlKey||e.altKey||e.metaKey)return;
  if((a==='Space'||enter)&&(e.target instanceof HTMLButtonElement||e.target instanceof HTMLElement&&e.target.tagName==='SUMMARY')&&e.target.matches(':focus-visible')){
   if(e.repeat)e.preventDefault();return
  }
  if(!enter&&!/^(Space|KeyV|Escape|KeyH|KeyR|KeyE|Digit[1-4])$/.test(a))return;
  e.preventDefault();if(e.repeat)return;
  if(a==='KeyV')return box('Som').click();
  if(a==='Escape'){
   if(modo==='pausa')box('Retomar').click();
   else if(['servir','cereja'].includes(modo))pausar();
   else sair();return
  }
  if(a==='KeyH'&&box('Dica'))return box('Dica').click();
  if(a.startsWith('Digit')){
   const j=Number(a[5])-1;
   if(modo==='inicio'&&j<3)box('S'+j).click();
   if(modo==='conta')box('Op'+j).click();return
  }
  if(modo==='servir'){
   if(a==='Space'){teclaPress=true;girar()}
   if(a==='KeyR')box('Refazer').click();
   if(enter||a==='KeyE')conferir();
   return
  }
  if(!enter&&a!=='Space'&&a!=='KeyE')return;
  if(modo==='inicio')box('Inicio').click();
  else if(modo==='cereja')box(a==='KeyE'&&!d.cereja?'Pular':'Soltar').click();
  else if(modo==='pausa')box('Retomar').click();
  else if(modo==='fim')sair('av')
 }
 function quadro(dt){
  if(!antes||document.hidden)return;
  const baixa=movimentoSuave.matches,pausa=modo==='pausa';
  if(!pausa){tempo+=dt;hora+=dt}
  if(modo==='servir'){
   const girando=d.giro;
   if(M.passo(d,dt,teclaPress||ponteiro!==null)){
    nota(392*2**(d.n/12));if(d.n===5)soltar()
   }
   if(girando||d.giro)painel()
  }
  if(modo==='cereja'){
   const r=M.avancar(ch,dt,baixa);
   if(r){if(r==='acerto'){d.cereja=true;bip(true)}else nota(154);posCereja()}
  }
  const rect=ficha().getBoundingClientRect(),w=innerWidth,h=innerHeight;
  const lado=rect.left+rect.width<w*.78;
  const offset=lado?{largura:w-rect.right,altura:h,px:(w+rect.right)/2,py:h/2}:
   {largura:w,altura:Math.max(80,rect.top),px:w/2,py:rect.top/2};
  const jogo=modo==='servir'||modo==='cereja';
  cena.desenhar({tempo,dt,modo,d,jogo,tempoTela:hora,baixa,ch,offset,pausa,visual,preview:modo==='inicio'});
  visual=true
 }
 return {montar,entrar,tecla,quadro,perto,faixa,suspender:pausar,get premio(){return premio()},get ativa(){return !!antes},get modo(){return modo},get estado(){return d},get cena(){return cena},get lance(){return ch}}
})();
