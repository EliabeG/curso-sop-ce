'use strict';
// A faixa exclusiva da linha corre no sentido -Z da Beira-Mar. A cidade fica em espera.
const linha085=(()=>{
 const M=termica085,{turnos,fmt}=M,pt=paradasOrla.pontos,chave='orla-linha085-1',corredor=7.45;
 const selos=['Sem medalha','Bronze','Prata','Ouro'],marcas=[0,0,0],reduz=matchMedia('(prefers-reduced-motion: reduce)');
 let antes=null,estacao,veiculo,frotaLocal,modo='',s,k=0,tempo=0,extra=0,olho=0,giro=null,az=0,incl=0,somLocal=null;
 let pergunta=null,comApoio=false,concluida=false,gravou=true,ate=0,fala='',memo=0,nivelAnterior=0;
 const total=()=>marcas.filter(Boolean).length;
 const bot=(id,s,principal=false)=>'<button class="'+(principal?'primary':'secondary')+'" id="'+id+'">'+s+'</button>';
 const on=(id,f)=>{if($(id))$(id).onclick=f};
 const mudar=(el,t)=>{if(el.textContent!==t)el.textContent=t};
 const salvou=()=>gravou?'':'<p class="sWarn">Sem armazenamento local. O resultado vale nesta sessão.</p>';
 const foco=id=>$(id)?.focus({preventScroll:true});
 try{
  const d=JSON.parse(localStorage.getItem(chave)||'[]');
  for(let i=0;i<3;i++)if([1,2,3].includes(d[i]))marcas[i]=d[i]
 }catch{gravou=false}
 function salvar(){
  try{localStorage.setItem(chave,JSON.stringify(marcas));gravou=true}catch{gravou=false}
 }
 function montar(){
  const r=seed;
  try{estacao=paradasOrla.criar();estacao.atualizar(0,null)}
  finally{seed=r}
 }
 function perto(){
  return walking&&!antes&&!race&&!festival.ativo&&!resgate.ativo&&!rastro.ativo&&!arrancada.ativa&&!vooLivre.ativo&&!postalOrla.ativo&&
   pt.some(p=>Math.hypot(player.x-11.75,player.z-p.z+3.45)<3.35)
 }
 function faixa(){
  return '<button id="bIniciar">'+icon('bus')+'<span><b>Linha 085</b><small>Ônibus elétrico · Condução e climatização</small></span><strong>'+total()+'/3</strong>'+icon('right')+'</button>'
 }
 // Um conjunto próprio de carros ocupa as três faixas paralelas. O tráfego normal é preservado.
 function garagem(){
  if(veiculo)return;
  const r=seed;
  try{
   veiculo=onibusOrla.criar();scene.add(veiculo.root);
   frotaLocal=Array.from({length:24},(_,i)=>{
    const lado=i%3,car=frota56.auxiliar(traffic[(i*7+1)%traffic.length].car,152+i);
    car.rotation.y=lado===0?0:PI;car.position.x=[2.6,-2.6,-7.3][lado];scene.add(car);
    const liga=car.children.find(o=>o.geometry===halosDuplos&&o.position.z<0);
    return {car,liga,vel:[-12.8,10.4,14.3][lado],inicio:(Math.floor(i/3)*94+lado*31+17*(i%2))}
   });
  }finally{seed=r}
 }
 function trafego(){
  for(const a of frotaLocal){
   const z=((a.inicio+tempo*a.vel)%752+752)%752-376;
   a.car.position.z=z;a.car.visible=Math.abs(z-s.z)<(eco?92:172);
    if(a.car.visible){
     frota56.trajeto(a.car,tempo*Math.abs(a.vel));
     a.car.children[3].material=noite?farol:farolApagado
    }
   if(a.liga)a.liga.visible=noite
  }
 }
 function entrar(){
  if(antes||intro||showroom||race||festival.ativo||resgate.ativo||rastro.ativo||arrancada.ativa||vooLivre.ativo||postalOrla.ativo||arquivoOrla.ativo)return;
  garagem();fecharCena();
  antes={p:{...player},walking,modo:mode,noite,far:camera.far,near:camera.near,fov:camera.fov,angulo:cameraYaw,orbit,lift,aspect:camera.aspect,
   cam:camera.position.clone(),rot:camera.quaternion.clone(),visivel:carro.visible,avatar:avatar.root.visible,
   zona:zona.visible,setas:arrows.map(o=>o.visible),traffic:traffic.map(o=>o.car.visible),vidro:$('glass').hidden,fx:$('nitroFX').style.opacity};
  document.body.classList.add('linha085');$('hud').hidden=$('hud').inert=true;
  $('glass').hidden=$('notice').hidden=true;$('nitroFX').style.opacity=0;
  $('bHud').hidden=false;cabineOrla.atualizar(false,0);carro.visible=avatar.root.visible=zona.visible=false;
  for(const o of traffic)o.car.visible=false;
  for(const a of arrows)a.visible=false;
  walking=false;mode=0;camera.near=.045;veiculo.root.visible=true;
  on('bPause',pausar);on('bCab',pausar);on('bSom',somBotao);on('bCam',trocarCamera);
  for(const [i,b] of [...$('bPotencia').children].entries()){b.setAttribute('aria-label',i?'Ar nível '+i:'Desligar ar');b.onclick=()=>ajustar(i)}
  selecionar(Math.max(0,marcas.indexOf(0)))
 }
 function devolver(){
  if(panel.open)panel.close();paused=false;limpar();giro=null;last=performance.now();lastHud=-1;
  if(document.activeElement instanceof HTMLButtonElement)document.activeElement.blur()
 }
 function sair(rua=false){
  if(!antes)return;
  const a=antes;antes=s=null;modo='';desligar();silenciar();devolver();document.body.classList.remove('linha085');
  veiculo.root.visible=false;for(const o of frotaLocal)o.car.visible=false;
  estacao.atualizar(elapsed,null);$('bHud').hidden=true;$('bCapa').innerHTML='';$('hud').hidden=$('hud').inert=false;
  $('glass').hidden=a.vidro;$('nitroFX').style.opacity=a.fx;
  Object.assign(player,a.p);walking=a.walking;mode=a.modo;cameraYaw=a.angulo;orbit=a.orbit;lift=a.lift;
  camera.near=a.near;camera.far=a.far;camera.fov=camera.aspect===a.aspect?a.fov:camera.aspect<1?72:57;
  camera.position.copy(a.cam);camera.quaternion.copy(a.rot);camera.updateProjectionMatrix();camera.updateMatrixWorld();
  carro.visible=a.visivel;avatar.root.visible=a.avatar;zona.visible=a.zona;
  arrows.forEach((o,i)=>o.visible=a.setas[i]);traffic.forEach((o,i)=>o.car.visible=a.traffic[i]);
  if(a.noite!==noite)mudarLuz();climaOrla.definir(tempoOrla.chove(),true);
  icons();hud();if(!rua)plantao.central()
 }
 function selecionar(j){
  devolver();desligar();silenciar();k=j;s=M.criar(k,pt);tempo=extra=olho=az=incl=ate=memo=0;
  historico=[[0,M.temp(s),0]];salto=15;
  modo='escolha';pergunta=null;comApoio=concluida=false;
  const e=turnos[k];if(noite!==(k===2))mudarLuz();climaOrla.definir(false,true);
  Object.assign(player,{x:corredor,z:s.z,yaw:0,v:0,steer:0});
  $('bHud').dataset.fase=modo;$('bSom').innerHTML=icon(muted?'mute':'sound');
  $('bCapa').hidden=false;$('bCam').hidden=true;
  $('bCapa').innerHTML='<div class="tag">BEIRA-MAR &nbsp; / &nbsp; TERMODINÂMICA</div><h2>Linha <i>085</i></h2>'+
   '<div class="bTurnos">'+turnos.map((d,i)=>'<button data-bturno="'+i+'" aria-pressed="'+(i===k)+'"><small>'+(marcas[i]?selos[marcas[i]]:'0'+(i+1))+'</small>'+d.nome+'</button>').join('')+'</div>'+
   '<p>Leve 12 passageiros ao Terminal das Dunas. Mantenha a cabine entre <b>23 e 26 °C</b> nos quatro fechamentos de porta.</p>'+
   '<div class="bFaixa"><span>Exterior<b>'+e.fora+' °C</b></span><span>COP<b>'+fmt(e.cop)+'</b></span><span>Meta do ar<b>'+e.meta+' kJ</b></span></div>'+
   '<p class="bTeclas">'+(matchMedia('(pointer:coarse)').matches?'Segure Acelerar ou Frear. Toque em 0 a 3 para regular o ar e na temperatura para ver o balanço.':'W acelera · S freia · 0 a 3 regulam o ar · C muda a câmera.')+' A faixa guia o volante e o encaixe é automático.</p>'+
   salvou()+'<div class="row">'+bot('bK','Plantão')+bot('bSaida','Assumir o volante '+icon('right'),true)+'</div>';
  $('bCapa').scrollTop=0;
  for(const [i,b] of [...$('bCapa').querySelectorAll('[data-bturno]')].entries())b.onclick=()=>{selecionar(i);$('bCapa').querySelector('[aria-pressed=true]').focus({preventScroll:true})};
  on('bK',()=>sair());on('bSaida',partir);foco('bSaida');renderHud()
 }
 function mensagem(t,d=2.2){fala=t;ate=tempo+d}
 function partir(){
  if(modo!=='escolha')return;
  modo='via';$('bHud').dataset.fase=modo;$('bCapa').hidden=true;$('bCam').hidden=false;
  $('bCapa').innerHTML='';limpar();ligar();efeito('largada');renderHud()
 }
 function ajustar(n){
  if(modo!=='via'||paused)return;
  s.ar=clamp(n,0,3);bip();renderHud()
 }
 function trocarCamera(){
  if(modo!=='via'||paused)return;
  olho=(olho+1)%3;giro=null;az=incl=0;efeito('portal')
 }
 function somBotao(){
  som();$('bSom').innerHTML=icon(muted?'mute':'sound');
  if(muted)desligar();else if(modo==='via')ligar()
 }
 function desligar(){
  if(!somLocal)return;
  const t=ac.currentTime;somLocal.out.gain.setTargetAtTime(0,t,.03);
  for(const o of somLocal.fontes)o.stop(t+.25);
  somLocal=null
 }
 function ligar(){
  if(somLocal||!ac||!banda||muted)return;
  const out=ac.createGain(),fontes=[];
  out.gain.value=.45;out.connect(ac.destination);
  const osc=(f,v)=>{
   const o=ac.createOscillator(),g=ac.createGain();o.frequency.value=f;g.gain.value=v;o.connect(g);g.connect(out);o.start();fontes.push(o);return o
  };
  const ruido=(f,q)=>{
   const o=ac.createBufferSource(),eq=ac.createBiquadFilter(),g=ac.createGain();o.buffer=banda.onda;o.loop=true;
   eq.type='bandpass';eq.frequency.value=f;eq.Q.value=q;g.gain.value=0;o.connect(eq);eq.connect(g);g.connect(out);o.start();fontes.push(o);return g.gain
  };
  const grave=osc(56,.036),roda=osc(185,.018),vento=ruido(380,.67),valvula=ruido(1950,1.4);
  somLocal={out,fontes,atualizar(){
   const t=ac.currentTime;
   grave.frequency.setTargetAtTime(58+s.vel*3.9,t,.06);roda.frequency.setTargetAtTime(217+s.vel*12,t,.055);
   vento.setTargetAtTime(.055*s.ar+.006*s.vel,t,.16);
   valvula.setTargetAtTime(s.porta>0&&s.porta<1?.21:0,t,.07)
  }}
 }
 function sino(){
  if(!somLocal)return;
  const t=ac.currentTime;
  nota(somLocal.out,t,880,880,.26,.43);nota(somLocal.out,t+.16,660,660,.19,.57)
 }
 function ficha(titulo,html,fechar){
  desligar();abrir('LINHA 085 &nbsp; / &nbsp; '+turnos[k].nome,titulo,html,'sop bFicha');
  on('close',fechar);$('heading').tabIndex=-1;foco('heading')
 }
 const modelo=()=>'<details class="hint"><summary>Balanço de energia e hipóteses</summary><p>Modelo editorial de cabine bem misturada, capacidade térmica efetiva C = 100 kJ/K. O ganho sensível de cada passageiro é 0,1 kW. O condutor foi desconsiderado. A troca com o exterior vale (0,2 + 0,9 a) × (T exterior − T cabine) em kW, com a abertura a entre 0 e 1. A radiação solar acrescenta '+fmt(turnos[k].solar)+' kW neste turno.</p>'+
  '<p>C × dT/dt = troca externa + sol + passageiros − COP × potência elétrica. Cada nível do ar usa 1,5 kW. O condensador fica fora da cabine. O ciclo opera com COP fixo e sem acúmulo de energia. Desprezamos umidade e transientes internos do equipamento. Só a eletricidade da climatização entra na meta. A tração tem alimentação separada.</p>'+
  '<p>O cálculo integra a equação a cada 1/60 s. Os passageiros contam ao completar seu embarque ou desembarque. A temperatura de cada fechamento é lida com duas casas, inclusive no terminal vazio. O orçamento em kJ é uma meta e o ar continua disponível se você ultrapassá-la.</p></details>';
 // Medidas de tempo e temperatura do modelo. Conservar todos os limites de embarque.
 let historico=[],salto=15;
 function registrar(marco){
  if(!s.quadros||!marco&&s.quadros%salto!==0)return;
  historico.push([s.quadros,M.temp(s),marco]);
  if(historico.length>=950){
   salto*=2;historico=historico.filter(([t,v,m])=>m||t%salto===0)
  }
 }
 function grafico(){
  if(s.quadros<2)return '';
  const pontos=historico.slice();
  if(pontos.at(-1)[0]!==s.quadros)pontos.push([s.quadros,M.temp(s),0]);
  const ts=pontos.map(p=>p[1]),alta=Math.max(27,Math.ceil(Math.max(...ts))),baixa=Math.min(22,Math.floor(Math.min(...ts)));
  const y=v=>+(18+126*(alta-v)/(alta-baixa)).toFixed(2),x=t=>+(54+608*t/s.quadros).toFixed(2);
  let inicio=0,faixas='',marcas='';
  for(const [t,v,m] of pontos){
   if(m===1)inicio=x(t);
   if(m===2){
    faixas+='<rect x="'+inicio+'" y="14" width="'+(x(t)-inicio)+'" height="135"/>';
    marcas+='<circle cx="'+x(t)+'" cy="'+y(v)+'" r="5"/>';inicio=0
   }
  }
  if(inicio)faixas+='<rect x="'+inicio+'" y="14" width="'+(662-inicio)+'" height="135"/>';
  const linhas=[26,23].map(v=>'<path d="M54 '+y(v)+'H662" stroke="#6fead88a"/><text x="4" y="'+(y(v)+6)+'">'+v+'°</text>').join('');
  const trama=pontos.map(([t,v])=>x(t)+','+y(v)).join(' ');
  const legenda='Cabine de '+fmt(pontos[0][1],2)+' a '+fmt(M.temp(s),2)+' °C em '+fmt(s.quadros/60)+' s. '+s.placas.length+' paradas concluídas.';
  return '<figure id="bGrafico"><svg role="img" aria-label="'+legenda+'" viewBox="0 0 680 182">'+
   '<rect x="54" y="'+y(26)+'" width="608" height="'+(y(23)-y(26))+'" fill="#24d9b02c"/>'+linhas+
   '<g fill="#fca4494a">'+faixas+'</g><polyline points="'+trama+'" fill="none" stroke="#e7fffc" stroke-width="3.5" stroke-linejoin="round"/>'+
   '<g fill="#ffbe67">'+marcas+'</g><text x="54" y="173">0 s</text><text x="662" text-anchor="end" y="173">'+fmt(s.quadros/60)+' s</text></svg>'+
   '<figcaption>Temperatura da cabine · <b>Conforto em verde</b> · <i>Paradas em laranja</i></figcaption></figure>'
 }
 function resumo(){
  const v=M.valores(s),e=turnos[k];
  return '<div class="bFaixa"><span>Cabine<b>'+fmt(M.temp(s),2)+' °C</b></span><span>Exterior<b>'+e.fora+' °C</b></span><span>COP<b>'+fmt(e.cop)+'</b></span></div>'+
   '<div class="bFaixa"><span>Troca, sol e pessoas<b>'+fmt(v.entrada,2)+' kW</b></span><span>Ar retira<b>'+fmt(v.retirada,2)+' kW</b></span><span>Saldo<b>'+fmt(v.liquido,2)+' kW</b></span></div>'+
   '<p>Ar no nível '+s.ar+' · '+fmt(M.corrente(s))+' kW elétricos. Uso acumulado de '+fmt(M.energia(s),3)+' kJ. Meta de até '+e.meta+' kJ.</p>'
 }
 function pausar(){
  if(!antes||paused)return;
  const voltar=()=>{devolver();if(modo==='via')ligar()};
  const pronto=modo==='escolha';
  ficha('Central do motorista',(pronto?'':resumo()+grafico())+
   '<p>Segure W ou ↑ para acelerar. Ao ver “Freie agora”, segure S ou ↓ até a aproximação automática. O assistente evita passar do ponto. Para uma parada suave, freie ao ver o aviso, antes do encaixe nos últimos 10 m e sem acionar a proteção de emergência. As portas abrem sozinhas.</p>'+
   '<p>Use 0, 1, 2 ou 3 para ajustar o ar, inclusive no embarque. Se o saldo de calor for positivo, a cabine esquenta. Toque no termômetro para pausar. C alterna câmera. Arraste para olhar ao redor.</p>'+
   '<p>Responda ao laudo para bronze. Ganhe prata com os quatro fechamentos em conforto. Para ouro, cumpra também a meta do ar, freie suavemente em pelo menos três pontos e acerte o laudo de primeira.</p>'+modelo()+
   '<div class="row">'+bot('bRua','Cidade')+bot('bVoltarK','Plantão')+(!pronto?bot('bReinicia','Reiniciar'):'')+bot('bRetoma','Retomar',true)+'</div>',voltar);
  on('bRua',()=>sair(true));on('bVoltarK',()=>sair());on('bReinicia',()=>selecionar(k));on('bRetoma',voltar);foco('bRetoma')
 }
 function boletim(){
  const r=M.resultado(s);
  return '<div class="bFaixa"><span>Conforto<b>'+r.conforto+' / 4</b></span><span>Freios suaves<b>'+r.suaves+' / 4</b></span><span>Energia do ar<b>'+fmt(M.energia(s),3)+' kJ</b></span></div>'+
   '<details class="hint"><summary>Temperatura e paradas · '+fmt(s.quadros/60)+' s</summary>'+grafico()+'<p>Meta do ar de até '+turnos[k].meta+' kJ · '+(r.orcamento?'atendida':'ultrapassada')+'</p>'+
   s.placas.map((p,i)=>'<p><b>'+pt[i].nome+'</b> · '+fmt(p.temp,2)+' °C · '+(p.conforto?'confortável':p.temp<23?'frio':'quente')+' · '+(p.suave?'suave':'com assistência')+' · '+p.pessoas+' a bordo</p>').join('')+
   '<p>Ao abrir as portas, a troca com a rua aumenta. Observe a ocupação e ajuste o ar antes de chegar à faixa de embarque.</p></details>'
 }
 function laudo(){
  if(pergunta)return;
  modo='final';pergunta=M.laudo(s);$('bHud').dataset.fase=modo;
  ficha('12 passageiros no destino',boletim()+
   '<div id="bProva"><div class="tag">LAUDO DA VIAGEM &nbsp; / &nbsp; E1</div><p>'+pergunta.texto+'</p><div class="bOpcoes">'+pergunta.opcoes.map((o,i)=>'<button data-bop="'+i+'" class="secondary">'+o+'</button>').join('')+'</div>'+
   '<p id="bFeedback" role="status">Responda para registrar a medalha desta viagem.</p></div>'+modelo()+'<div class="row">'+bot('bFimK','Sair sem medalha')+'</div><div id="bConfirma" hidden><p>Se sair agora, sua viagem ficará sem medalha.</p><div class="row">'+bot('bDescartar','Sair mesmo assim')+bot('bRetornar','Continuar laudo',true)+'</div></div>',confirmar);
  function confirmar(){
   $('bFimK').hidden=true;$('bConfirma').hidden=false;foco('bRetornar');$('bConfirma').scrollIntoView({block:'nearest'})
  }
  on('bFimK',confirmar);on('bDescartar',()=>sair());on('bRetornar',()=>{
   $('bFimK').hidden=false;$('bConfirma').hidden=true;panel.querySelector('[data-bop]:not([disabled])').focus()
  });
  for(const b of panel.querySelectorAll('[data-bop]'))b.onclick=()=>{
   if(concluida||!s?.final)return;
   if(pergunta.opcoes[+b.dataset.bop]!==pergunta.certa){
    comApoio=true;b.disabled=true;efeito('erro');$('bFeedback').textContent=pergunta.dica+' Tente de novo.';
    $('bFeedback').scrollIntoView({block:'nearest'});return
   }
   concluida=true;premiar()
  }
 }
 function premiar(){
  const r=M.resultado(s),grau=r.ouro&&!comApoio?3:r.conforto===4?2:1;
  marcas[k]=Math.max(marcas[k],grau);salvar();bip(true);
  const proxima=(k+1)%3,posto=turnos[k].tema,sugestao=plantao.emProva?null:plantao.sugerirMar(posto);
  const melhorar=grau===3?'Todas as metas desta linha foram atingidas.':r.conforto<4?'Controle o ar para chegar à faixa de conforto nos quatro fechamentos.':!r.orcamento?'Experimente reduzir um nível quando a cabine estiver fresca.':r.suaves<3?'Comece a frear assim que aparecer o aviso.':'Acerte o laudo de primeira para levar ouro.';
  ficha('Medalha de '+selos[grau].toLowerCase(),boletim()+
   '<div id="bProva"><div class="tag">MEMÓRIA DE CÁLCULO &nbsp; / &nbsp; '+(comApoio?'COM APOIO':'ACERTO DIRETO')+'</div><p>'+pergunta.texto+'</p><p><b>'+pergunta.conta+'</b></p></div>'+
   '<p>'+melhorar+' Melhor marca · '+selos[marcas[k]]+'.</p>'+
   '<p class="sBadge">'+(total()===3?'Mandacaru liberada na garagem!':total()+' de 3 turnos para liberar a pintura Mandacaru.')+'</p>'+
   salvou()+modelo()+'<div class="row">'+bot('bFimK','Plantão')+bot('bAgain','Repetir')+(sugestao?bot('bEstudar','Treinar '+sugestao.id):'')+bot('bNext','Próximo turno',true)+'</div>',()=>sair());
  on('bEstudar',()=>{sair(true);plantao.escolherMar(posto)});
  on('bFimK',()=>sair());on('bAgain',()=>selecionar(k));on('bNext',()=>selecionar(proxima))
 }
 function conferirEvento(parado,i){
  if(s.parado&&!parado){sino();giro=null;az=incl=0}
  if(s.i!==i&&!s.final){
   const a=s.placas[i];mensagem((a.suave?'Parada suave':'Parada assistida')+' · '+(a.conforto?'Conforto confirmado':a.temp>26?'Cabine quente':'Cabine fria'),2.35);
   if(a.conforto)efeito('portal')
  }
 }
 function mover(dt){
  extra+=dt;
  const acelerar=keys.has('KeyW')||keys.has('ArrowUp'),freio=keys.has('KeyS')||keys.has('ArrowDown')||keys.has('Space');
  while(extra+1e-10>=M.h&&!s.final){
   const i=s.i,parado=s.parado;M.passo(s,acelerar,freio);
   registrar(!parado&&s.parado?1:i!==s.i?2:0);conferirEvento(parado,i);
   extra-=M.h
  }
  player.z=s.z;player.v=s.vel
 }
 function renderHud(){
  const inicio=modo==='escolha',e=turnos[k],status=zonaTermica();
  mudar($('bSub'),inicio?'PLANTÃO SOP-CE':(s.parado?'NO PONTO':'PRÓXIMO PONTO')+'  /  '+Math.min(4,s.i+1)+' DE 4');
  mudar($('bNome'),inicio?'Costa Clara':pt[Math.min(s.i,3)].nome);
  if(inicio)return;
  const d=M.metro(s),pisar=M.avisoFreio(s),t=M.temp(s),E=M.energia(s);
  const anterior=s.i?pt[s.i-1].z:M.origem;
  const parte=s.final?0:clamp((anterior-s.z)/(anterior-pt[s.i].z),0,1);
  $('bLinha').firstElementChild.style.width=25*(s.i+parte)+'%';
  for(const [i,p] of [...$('bLinha').querySelectorAll('i')].entries())p.dataset.tipo=s.placas[i]?(s.placas[i].conforto?'bom':'fora'):i===s.i?'proximo':'';
  mudar($('bMetros'),s.parado?'Porta '+(s.porta===1?'aberta':s.progresso===1?'fechando':'abrindo'):Math.ceil(d)+' m');
  mudar($('bPessoas'),s.pessoas+' / 12 a bordo');
  mudar($('bVel').firstElementChild,String(Math.round(s.vel*3.6)));
  $('bCab').dataset.nivel=status;
  mudar($('bCab').querySelector('b'),fmt(t,2)+' °C');
  const fluxo=M.valores(s).liquido;
  const taxa=Math.round(fluxo*10)/10;
  mudar($('bCab').querySelector('em'),'Saldo '+(taxa>0?'+':'')+fmt(taxa)+' kW');
  mudar($('bMeta').querySelector('b'),fmt(E,3)+' / '+e.meta+' kJ');
  $('bMeta').querySelector('i').style.width=100*Math.min(1,E/e.meta)+'%';
  $('bMeta').classList.toggle('excedeu',E>e.meta);
  mudar($('bNivel'),s.ar?'AR ELÉTRICO · '+fmt(M.corrente(s))+' kW':'AR   /   DESLIGADO');
  if(nivelAnterior!==s.ar||!s.emCurso){
   for(const [i,b] of [...$('bPotencia').children].entries())b.setAttribute('aria-pressed',i===s.ar);
   nivelAnterior=s.ar
  }
  const x=$('bLugar');
  x.className=s.parado?'embarque':pisar?'brake':'';
  let a='',b='';
  const conselho=status==='frio'?(fluxo>0?'A cabine está aquecendo':s.ar?'Reduza o ar · Cabine fria':'Ar desligado · Cabine fria'):(fluxo<0?'A cabine está esfriando':s.ar<3?'Aumente o ar · Cabine quente':'Ar no máximo · Cabine quente');
  if(!s.emCurso){a='Acelere para partir';b=matchMedia('(pointer:coarse)').matches?'Use os pedais e toque em 0 a 3 para climatizar':'W ou ↑ para seguir · 0 a 3 para climatizar'}
  else if(s.parado){
   a=s.i===3?'Desembarque':'Embarque';
   b=status==='bom'?'Cabine confortável':conselho;
  }else if(s.encaixe){a='Encaixe automático';b='A porta abrirá no ponto'}
  else if(s.alerta){a='Freio assistido';b='Na próxima, freie ao ver o aviso'}
  else if(pisar){a='Freie agora';b=matchMedia('(pointer:coarse)').matches?'Segure Frear até o encaixe':'Segure S ou ↓ até o encaixe'}
  else if(tempo<ate){a=fala;b='Acelere para seguir'}
  else if(s.vel<.25){a='Acelere para seguir';b='Próximo ponto a '+Math.ceil(d)+' m'}
  else if(status!=='bom'){a=status==='frio'?'Cabine fria':'Cabine quente';b=conselho.split(' · ')[0]}
  else if(E>e.meta){a='Meta de energia ultrapassada';b='Complete a linha para treinar o laudo'}
  x.hidden=!a;mudar($('bAviso'),a);mudar($('bAjuda'),b)
 }
 function zonaTermica(){return ['frio','bom','quente'][M.zona(s)+1]}
 function cameraBus(dt){
  const port=innerWidth<innerHeight,aoLado=s.parado||s.final;
  const base=modo==='escolha',cabine=!base&&!aoLado&&olho===1;
  const balanco=reduz.matches?0:Math.sin(tempo*1.2);
  if(!giro){az*=Math.exp(-dt*3.9);incl*=Math.exp(-dt*4)}
  let fov;
  if(base){
   const a=reduz.matches?0:.48*Math.sin(tempo*.454);
   const dist=port?Math.max(13,5.8/camera.aspect):11.6;
   camera.position.set(corredor-6.45-a,port?2.55:1.95+.2*balanco,s.z-dist);
   camera.lookAt(corredor+(port?0:-3.52),port?-3.1:1.56,s.z-1.38);
   fov=port?69:49
  }else if(aoLado){
   camera.position.set(11.95,2.21,s.z+(port?1.68:.94));
   camera.lookAt(port?10.04:10.29,1.1,s.z-3.39);fov=port?82:59
  }else if(cabine){
   camera.position.set(corredor-.63,1.732+(reduz.matches?0:Math.sin(s.distancia*1.55)*.004),s.z-3.25);
   camera.lookAt(corredor-.49,.79,s.z-9.35);
   camera.rotateY(clamp(az,-1.19,1.19));camera.rotateX(clamp(incl,-.42,.34));fov=port?83:67
  }else{
   const cerca=olho===0,angulo=(cerca?.175:-.41)+az;
   const r=(cerca?12.45:15)+(port?3.85:0);
   const altura=(cerca?4.7:7.88)+incl*4;
   camera.position.set(corredor+Math.sin(angulo)*r,clamp(altura,1.35,10),s.z+Math.cos(angulo)*r);
   camera.lookAt(corredor,port?1.52:1.28,s.z-2.1);
   fov=(port?67:cerca?52:59)+s.vel*.18
  }
  camera.fov=fov;camera.updateProjectionMatrix();camera.updateMatrixWorld();
  return cabine
 }
 function quadro(dt){
  tempo+=dt;if(modo==='via')mover(dt);
  const cabine=cameraBus(dt);
  veiculo.root.position.set(corredor,.012,s.z);veiculo.atualizar(tempo,{...s,noite,cabine});
  estacao.atualizar(tempo,s);trafego();
  const t=elapsed+tempo;calcada(dt,t);atualizarMundo(t);climaOrla.atualizar(dt,t);
  if(modo==='via'){somLocal?.atualizar();tocar();if(tempo>=memo||s.final){renderHud();memo=tempo+.045}}
  opticaOrla.render();
  if(s.final)laudo()
 }
 function tocarPonteiro(e){
  if(modo!=='via'||paused||s.parado)return;
  giro={a:az,b:incl,x:e.clientX,y:e.clientY,id:e.pointerId};$('city').setPointerCapture(e.pointerId)
 }
 function girar(e){
  if(!giro||giro.id!==e.pointerId||s.parado||paused)return;
  az=giro.a+(e.clientX-giro.x)*(olho===1?-.006:.009);
  incl=clamp(giro.b+(e.clientY-giro.y)*(olho===1?-.005:.004),-1,1)
 }
 function tecla(e){
  const key=e.code;
  if(key==='Tab'||(key==='Enter'||key==='Space')&&e.target.matches('button,summary'))return;
  if(['KeyW','ArrowUp','KeyS','ArrowDown','Space'].includes(key)&&modo==='via'){keys.add(key);e.preventDefault();return}
  if(e.repeat)return;
  if(key==='Escape'||key==='KeyH'){e.preventDefault();pausar();return}
  if(key==='KeyV'){e.preventDefault();somBotao();return}
  if(modo==='escolha'){
   if(key==='KeyE'||key==='Enter')partir();
   if(key==='ArrowLeft'||key==='ArrowRight')selecionar((k+(key==='ArrowRight'?1:2))%3);
   if(key==='KeyK')sair()
  }else if(modo==='via'){
   if(key==='KeyC')trocarCamera();
   if(/^(Digit|Numpad)[0-3]$/.test(key))ajustar(+key.slice(-1));
   if(['KeyA','ArrowLeft'].includes(key))ajustar(s.ar-1);
   if(['KeyD','ArrowRight'].includes(key))ajustar(s.ar+1);
  }
  e.preventDefault()
 }
 return {montar,entrar,perto,faixa,pausar,quadro,tecla,tocar:tocarPonteiro,girar,soltar(){giro=null},
  get ativa(){return !!antes},get premio(){return total()===3},
  get leitura(){return s?{turno:k,fase:modo,cam:olho,n:s.quadros,z:s.z,v:s.vel,ar:s.ar,passageiros:s.pessoas,
   deg:M.temp(s),energia:M.energia(s),proxima:s.i,parado:s.parado,porta:s.porta,progresso:s.progresso,
   frear:M.avisoFreio(s),placas:s.placas.map(a=>({...a})),dist:M.metro(s)}:null}
 }
})();
