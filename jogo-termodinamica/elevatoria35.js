'use strict';
// Nível Crítico · visita independente. O registro de respostas pertence ao Plantão.
const elevatoria35=(()=>{
 const B=balanco35,F=B.fmt,chave='orla-elevatoria-35-v1';
 let cena=null,jogo=null,modo='',volta='',v=null,tempo=0,mudo=false,tela='';
 const info={n:0,melhor:0,ganhos:0};
 try{
  const o=JSON.parse(localStorage.getItem(chave));
  if(Number.isSafeInteger(o?.n)&&o.n>=0&&o.n<Number.MAX_SAFE_INTEGER&&Number.isSafeInteger(o.ganhos)&&o.ganhos>=0&&o.ganhos<=o.n&&
   [0,1,2,3].includes(o.melhor)&&!!o.ganhos===!!o.melhor)Object.assign(info,{n:o.n,ganhos:o.ganhos,melhor:o.melhor})
 }catch{mudo=true}
 function salvar(){
  try{localStorage.setItem(chave,JSON.stringify(info));mudo=false}catch{mudo=true}
 }
 const botoes=(id,rotulo,cls='')=>'<button type="button" class="'+cls+'" id="e35'+id+'">'+rotulo+'</button>';
 const el=id=>$('e35'+id),por=(id,func)=>el(id).onclick=func;
 const txt=(id,s)=>{if(el(id).textContent!==s)el(id).textContent=s};
 const estrelas=n=>'★'.repeat(n)+'☆'.repeat(3-n);
 const lim=(a,b,c)=>Math.max(b,Math.min(c,a));
 const premio=()=>info.ganhos>0;
 let toque=null,olhar=null,eixo=[0,0],ultimoPasso=0;
 function faixa(){
  return '<button id="sElevatoria35"><i>05</i><b>Nível Crítico</b><span>'+(premio()?estrelas(info.melhor):'Elevatória 3D')+'</span>'+icon('right')+'</button>'
 }
 function placaDaRua(){
  const g=group(scene,-210.55,0,-144);
  g.rotation.y=Math.PI/2;
  const aco=matte(0x30495b);
  box(g,aco,0,1.28,0,.095,2.36,.095);
  box(g,aco,0,2.65,0,2.6,.82,.12);
  const desenho=flat(0xffffff,{map:texture(768,240,(c,w,h)=>{
   c.fillStyle='#072137';c.fillRect(0,0,w,h);
   c.strokeStyle='#67f5df';c.lineWidth=9;c.strokeRect(8,8,w-16,h-16);
   c.fillStyle='#67f5df';c.font='bold 53px Arial';c.textAlign='center';c.fillText('E1   /   ELEVATÓRIA',384,83);
   c.fillStyle='#ffe08d';c.font='bold 71px Arial';c.fillText('NÍVEL CRÍTICO',384,179)
  })});
  for(const s of [-1,1]){
   const f=mesh(plane,desenho,0,2.65,.062*s,g,false);f.scale.set(2.58,.8,1);f.rotation.y=s<0?Math.PI:0
  }
  const selo=mesh(new T.RingGeometry(.62,.695,48),flat(0x69ffe7,{side:T.DoubleSide}),-1.27,.178,-.54,g,false);
  selo.rotation.x=-Math.PI/2
 }
 function montar(){
  placaDaRua();
  $('e35').innerHTML=`<div id="e35Girar"></div>
   <div id="e35Faixa"><div id="e35Marca"><i>E1</i><span>NÍVEL CRÍTICO<small id="e35Sub">Costa Clara</small></span></div>
    <nav>${botoes('Audio','')}${botoes('Luz','')}${botoes('Cam',icon('camera'))}${botoes('Pausa','Ⅱ')}${botoes('Sair','×')}</nav></div>
   <section id="e35Ficha" tabindex="-1"></section>
   <div id="e35Hud">
    <aside id="e35Missao"><span id="e35Ordem"></span><b id="e35Nome"></b></aside>
    <div id="e35Dados"><span id="e35Tanques"></span><strong id="e35Nivel"></strong><div><i id="e35Barra"></i></div>
     <small id="e35Taxa"></small>${botoes('Ritmo','')}</div>
    <div id="e35Pad"><i></i></div><canvas id="e35Mapa" width="282" height="342" aria-label="Mapa da galeria"></canvas>
    <div id="e35Acao">${botoes('Ir','')}<small id="e35Controles">WASD · Andar　Shift · Correr　Arraste · Olhar　C · Câmera</small></div>
   </div>`;
  for(const [id,rotulo] of Object.entries({Audio:'Som',Cam:'Alternar câmera',Luz:'Lanterna',Pausa:'Pausa',Sair:'Fechar ou voltar'})){
   el(id).title=rotulo;el(id).setAttribute('aria-label',rotulo)
  }
  por('Audio',()=>{som();icones()});por('Luz',luz);por('Cam',cameraNova35);por('Pausa',pausa);
  por('Sair',()=>modo==='inicio'||modo==='fim'?sair():pausa());
  por('Ritmo',ritmo);por('Ir',agir);
  $('goElevatoria35').onclick=()=>{iniciar();entrar()};
  const pad=el('Pad'),a=el('Girar');
  function alavanca(e){
   const r=pad.getBoundingClientRect(),x=(e.clientX-r.left-r.width/2)/(r.width*.36),z=(e.clientY-r.top-r.height/2)/(r.height*.36),tam=Math.max(1,Math.hypot(x,z));
   eixo=[x/tam,z/tam];pad.firstChild.style.transform='translate('+eixo[0]*64+'%,'+eixo[1]*64+'%)'
  }
  pad.onpointerdown=e=>{
   if(e.button!==0||toque!==null||modo!=='livre')return;
   e.preventDefault();pad.setPointerCapture(e.pointerId);toque=e.pointerId;alavanca(e)
  };
  pad.onpointermove=e=>{if(e.pointerId===toque)alavanca(e)};
  pad.onpointercancel=pad.onlostpointercapture=pad.onpointerup=e=>{if(e.pointerId===toque)soltarPad()};
  a.onpointerdown=e=>{
   if(e.button!==0||olhar||modo!=='livre'||v.visao===2)return;
   e.preventDefault();a.setPointerCapture(e.pointerId);
   olhar={id:e.pointerId,x:e.clientX,y:e.clientY,a:v.angulo,h:v.altura}
  };
  a.onpointermove=e=>{
   if(olhar?.id!==e.pointerId||modo!=='livre')return;
   jogo.d.automatico=false;
   v.angulo=olhar.a-(e.clientX-olhar.x)*.006;v.altura=lim(olhar.h+(e.clientY-olhar.y)*.003,-.68,.35)
  };
  a.onpointerup=a.onpointercancel=a.onlostpointercapture=e=>{if(olhar?.id===e.pointerId)olhar=null}
 }
 function soltarPad(){toque=null;eixo=[0,0];el('Pad').firstChild.style.transform=''}
 function liberar(){limpar();soltarPad();olhar=null}
 function icones(){
  const livre=modo==='livre';
  $('e35').classList.toggle('e35Planta',livre&&v.visao===2);
  el('Audio').innerHTML=icon(muted?'mute':'sound');
  el('Cam').hidden=el('Luz').hidden=el('Pausa').hidden=!livre;
  el('Sair').hidden=livre;el('Luz').innerHTML=icon('bolt');el('Luz').setAttribute('aria-pressed',String(v.lanterna));
  el('Sair').title=modo==='inicio'||modo==='fim'?'Voltar à cidade':modo==='pausa'?'Retomar':'Abrir pausa';
  el('Sair').setAttribute('aria-label',el('Sair').title);
  txt('Sub',livre?['3ª pessoa','1ª pessoa','Planta'][v.visao]:'Elevatória Central')
 }
 function mudar(fase){
  liberar();modo=fase;$('e35').dataset.fase=modo;
  const livre=modo==='livre';
  el('Hud').hidden=!livre;el('Girar').hidden=!livre;el('Ficha').hidden=livre;
  if(livre){el('Ficha').replaceChildren();$('e35').focus({preventScroll:true});hud()}
  else{el('Ficha').scrollTop=0;el('Ficha').focus({preventScroll:true})}
  icones()
 }
 function perto(){
  return !cena&&walking&&plantao.livreNaFeira()&&!plantao.destino()&&Math.hypot(player.x+209.6,player.z+142.9)<4.25
 }
 function entrar(){
  if(cena||!plantao.livreNaFeira()||brigada33.ativa||hidro28.ativo||altitude23.ativa||usinaVentos.ativa||central30.ativa)return;
  if(panel.open)fechar();
  cena={vidro:$('glass').hidden,visivel:$('hud').hidden};
  fecharCena();silenciar();cabineOrla.atualizar(false,0);
  $('glass').hidden=true;$('hud').hidden=$('hud').inert=true;$('nitroFX').style.opacity=0;
  $('notice').hidden=true;$('e35').hidden=false;paused=false;last=performance.now();
  inicio()
 }
 function sair(id){
  if(!cena)return;
  liberar();silenciar();$('hud').hidden=cena.visivel;$('hud').inert=false;$('glass').hidden=cena.vidro;
  $('e35').hidden=true;el('Ficha').replaceChildren();cena=null;modo='';jogo=null;
  paused=false;last=performance.now();lastHud=-1;icons();hud();
  if(id==='plantao')plantao.central();
  else if(id&&plantao.disponivelVentos(id))plantao.visitarAtlas(id,'questao')
 }
 function inicio(){
  v={visao:0,angulo:0,altura:0,lanterna:true,posto:0};
  tempo=0;ultimoPasso=0;
  jogo=B.criar(info.n%1000000+1);
  const d=jogo.d;
  el('Ficha').innerHTML=`<small>SOP-CE　/　MISSÃO A PÉ</small><h2>Nível Crítico</h2>
   <p>A chuva inundou a elevatória. Assuma o turno da engenheira Raquel Nobre. Atravesse as passarelas e regule cinco equipamentos para baixar a água.</p>
   <div class="e35Resumo"><div><small>AGORA</small>${F(d.nivel,2)} m</div><b>→</b><div><small>META</small>${F(d.alvo,2)} m</div><div><small>POSTOS</small>05</div></div>
   ${botoes('Jogar','Entrar na estação　›','e35Destaque')}${botoes('Guia','Como jogar','e35Largo')}
   <p class="e35Rod">${premio()?estrelas(info.melhor)+'　Pintura Abissal liberada':'Prêmio　·　Pintura Abissal para o carro'}${mudo?' · Só nesta sessão':''}</p>`;
  por('Jogar',()=>{info.n++;salvar();mudar('livre')});
  por('Guia',()=>pausa());mudar('inicio')
 }
 function luz(){if(modo==='livre'){v.lanterna=!v.lanterna;icones()}}
 function cameraNova35(){
  if(modo!=='livre')return;
  olhar=null;v.visao=(v.visao+1)%3;v.altura=0;if(v.visao===2)v.angulo=0;
  icones()
 }
 function ritmo(){if(modo==='livre'&&jogo.d.etapa>=3){jogo.d.marcha=jogo.d.marcha===12?60:12;hud()}}
 function pausa(){
  if(!cena)return;
  if(modo==='pausa')return retomar();
  if(modo==='fim')return sair();
  volta=modo;tela=el('Ficha').scrollTop;silenciar();
  const d=jogo.d;
  el('Ficha').innerHTML=`<small>SIMULAÇÃO DIDÁTICA　/　SEM NOTA</small><h2>${modo==='inicio'?'Como jogar':'Pausa'}</h2>
   <p>Use WASD ou as setas para andar, Shift para correr e E para seguir a rota ou abrir um painel próximo. No celular, use o controle à esquerda. Arraste a cena para olhar. C troca a câmera e L alterna a lanterna.</p>
   <p>Use + ou → para selecionar. Ajuste o controle com as setas ou os botões. Confirme com Enter. A simulação congela enquanto você lê. Ganhe uma estrela ao concluir, duas sem errar e três se também dispensar as pistas.</p>
   <p>Os quatro poços comunicantes têm 6 × 10 m cada. Após ligar a bomba, o nível varia com a vazão líquida. Entram ${F(d.e,1)} m³/s. Um desvio equilibra a entrada antes da drenagem. Na meta, o regulador mantém o nível até a confirmação final.</p>
   <p>A drenagem considera apenas o período entre o acionamento e a meta. O relógio da água avança 12 ou 60 segundos simulados por segundo de jogo. Use F durante a drenagem para alternar. Os ensaios usam dados autorais e reguladores ideais. Cada visita começa do primeiro posto.</p>
   ${botoes('Voltar','Voltar','e35Destaque')}${botoes('Fim','Sair para a cidade','e35Largo')}`;
  por('Voltar',retomar);por('Fim',()=>sair());mudar('pausa')
 }
 function retomar(){
  if(volta==='inicio')inicio();
  else if(volta==='painel')painel();
  else if(volta==='retorno')retorno();
  else if(volta==='prova')prova();
  else mudar('livre');
  el('Ficha').scrollTop=tela
 }
 function suspender(){
  if(!cena)return;liberar();silenciar();
  if(['livre','painel','retorno','prova'].includes(modo))pausa()
 }
 function agir(){
  if(modo!=='livre')return;
  const d=jogo.d;
  if(d.etapa===5){
   if(d.estabilizado>=10)prova();else ritmo();
   return
  }
  if(B.perto(d)){
   B.ocupar(d);v.posto=d.etapa;painel()
  }else if(d.automatico)d.automatico=false;
  else B.seguir(d);
 }
 function adicional(q){
  if(!q.ajuda){q.ajuda=true;bip(false)}
  el('Pista').hidden=true;el('Ajuda').hidden=false;(el('Testar')||el('Ajuda')).scrollIntoView({block:'nearest'})
 }
 function painel(){
  const d=jogo.d,q=d.questoes[d.etapa];
  el('Ficha').innerHTML=`<small>PAINEL 0${d.etapa+1}　/　${q.nome.toUpperCase()}</small>
   <h3>${q.tarefa}</h3><p>${q.dados}</p>
   <div class="e35Ajuste">${botoes('Menos','−')}<output id="e35Valor"></output>${botoes('Mais','+')}</div>
   <input id="e35Reg" type="range" aria-label="Ajuste do painel" min="-1" max="${q.opcoes.length-1}" step="1">
   <div id="e35Msg" role="status"></div>
   <div id="e35Ajuda" ${q.ajuda?'':'hidden'}>${q.pista}</div>
   ${botoes('Testar','Confirmar ajuste　›','e35Destaque')}
   <div class="e35Dupla">${botoes('Pista','Pista　H')}${botoes('SairPainel','Voltar à passarela')}</div>`;
  el('Menos').setAttribute('aria-label','Opção anterior');el('Mais').setAttribute('aria-label','Próxima opção');
  el('Pista').hidden=q.ajuda;
  el('Reg').oninput=()=>alterar(Number(el('Reg').value)-d.indice);
  por('Menos',()=>alterar(-1));por('Mais',()=>alterar(1));
  por('Testar',testar);por('Pista',()=>adicional(q));por('SairPainel',()=>mudar('livre'));
  mudar('painel');alterar(0)
 }
 function alterar(n){
  const d=jogo.d,q=d.questoes[d.etapa];
  d.indice=lim(d.indice+n,-1,q.opcoes.length-1);
  el('Reg').value=d.indice;
  const val=B.valor(q,d.indice);
  txt('Valor',val);el('Reg').setAttribute('aria-valuetext',val);
  txt('Msg','');el('Menos').disabled=d.indice<=0;el('Testar').disabled=d.indice<0;el('Mais').disabled=d.indice===q.opcoes.length-1
 }
 function testar(){
  if(modo!=='painel')return;
  const d=jogo.d,q=d.questoes[d.etapa];
  if(d.indice<0){txt('Msg','Escolha um ajuste com + ou →.');return}
  if(!jogo.testar()){
   bip(false);d.gesto=.58;txt('Msg',d.etapa===3?'Reveja a condição isentrópica.':d.indice<q.opcoes.indexOf(q.certa)?'Ajuste insuficiente. Tente aumentar.':'Valor acima do esperado. Tente reduzir.');
   el('Msg').scrollIntoView({block:'nearest'});return
  }
  d.gesto=1;bip(true);retorno()
 }
 function retorno(){
  const d=jogo.d,q=d.questoes[d.etapa-1];
  el('Ficha').innerHTML=`<small>PAINEL 0${d.etapa}　/　AJUSTE ACEITO</small>
    <h2>${q.nome}</h2><p class="e35Regra">${q.conta}</p><p>${q.conceito}</p>
    ${d.etapa===3?'<div class="e35Obs">Drenagem iniciada. Saem '+F(d.saida,1)+' m³/s e entram '+F(d.e,1)+' m³/s. O nível baixa '+F(d.net/240*100,3)+' cm por segundo simulado.</div>':''}
    ${botoes('Proximo',d.etapa===5?'Conferir o nível　›':'Seguir para '+d.questoes[d.etapa].nome+'　›','e35Destaque')}
    ${botoes('Andar','Explorar a pé','e35Largo')}`;
  por('Proximo',proximo);por('Andar',()=>mudar('livre'));mudar('retorno')
 }
 function proximo(){
  if(modo!=='retorno')return;
  mudar('livre');if(jogo.d.etapa<5)B.seguir(jogo.d);
  else{v.visao=2;v.angulo=0;icones()}
 }
 function prova(){
  const d=jogo.d;
  el('Ficha').innerHTML=`<small>ÚLTIMA LEITURA　/　SEM NOTA</small>
   <h3>O escoamento está em regime permanente?</h3>
   <p>Após a drenagem, todas as propriedades em cada ponto do circuito ficaram constantes no tempo. Observe a pressão entre os bocais.</p>
   <div class="e35Obs">Agora　·　${d.p1} → ${d.p2} kPa<br>10 s depois　·　${d.p1} → ${d.p2} kPa</div>
   <div id="e35Msg" role="status"></div>
   ${botoes('Nao','Não. As pressões diferem.','e35Largo')}${botoes('Sim','Sim. Os valores locais são constantes.','e35Largo')}
   ${botoes('Pista','Pista　H','e35Largo')}<div id="e35Ajuda" hidden>Compare o mesmo ponto em tempos diferentes. A igualdade entre locais distintos é outra condição.</div>`;
  const q={get ajuda(){return d.ajudaFinal},set ajuda(x){d.ajudaFinal=x}};
  el('Pista').hidden=q.ajuda;el('Ajuda').hidden=!q.ajuda;
  por('Pista',()=>adicional(q));
  const enviar=a=>{
   if(modo!=='prova')return;
   if(!B.confirmar(d,a)){bip();txt('Msg','Compare cada bocal consigo mesmo ao longo do tempo.');return}
   bip(true);fim()
  };
  por('Sim',()=>enviar(1));por('Nao',()=>enviar(0));mudar('prova')
 }
 function fim(){
  const d=jogo.d,p=B.pontos(d);
  info.ganhos++;info.melhor=Math.max(info.melhor,p);salvar();
  d.x=0;d.z=9.67;d.vel=0;d.gesto=0;
  el('Ficha').innerHTML=`<small>MISSÃO CONCLUÍDA　/　${estrelas(p)}</small><h2>Nível estável</h2>
   <div class="e35Obs">Em regime permanente, as pressões podem ser diferentes no espaço e constantes no tempo. Entrada e saída iguais mantêm os poços a ${F(d.alvo,2)} m.</div>
   <p>Na drenagem de ${F(d.segundos,1)} s, a bomba retirou ${F(d.retirado,1)} m³. Entraram ${F(d.recebido,1)} m³. O volume diminuiu ${F((d.inicio-d.alvo)*B.area)} m³ e o motor ideal consumiu ${F(d.kJ/3600,2)} kWh.</p>
   <p class="e35Rod">Pintura Abissal disponível na garagem · G${mudo?' · Só nesta sessão':''}</p>
   <b>Treinar no Plantão</b>
   <div class="e35Questoes">${d.questoes.map((q,i)=>plantao.disponivelVentos(q.id)?botoes('Q'+i,q.id+'　'+['Válvula','Bomba','Entalpia','Isentropia','Regime'][i]):botoes('Q'+i,'Reservada · Plantão')).join('')}</div>
   <p class="e35Curto">Responder é opcional. Confira os dados de cada questão.</p>
   ${botoes('Repetir','Jogar com novos dados','e35Destaque')}${botoes('Fim','Voltar à cidade','e35Largo')}`;
  d.questoes.forEach((q,i)=>por('Q'+i,()=>sair(plantao.disponivelVentos(q.id)?q.id:'plantao')));
  por('Repetir',inicio);por('Fim',()=>sair());mudar('fim')
 }

 function mapa(d,r){
  const g=el('Mapa').getContext('2d'),x=p=>141+p.x*11,z=p=>171+p.z*11;
  g.clearRect(0,0,282,342);g.lineJoin=g.lineCap='round';
  g.beginPath();
  for(const a of [-1,0,1]){
   g.moveTo(141+a*88,39);g.lineTo(141+a*88,303);
   g.moveTo(53,171+a*132);g.lineTo(229,171+a*132)
  }
  g.strokeStyle='#476075';g.lineWidth=17;g.stroke();
  if(r&&r.total>0){
   g.beginPath();for(const p of r.ps)g.lineTo(x(p),z(p));
   g.lineWidth=7;g.strokeStyle='#75fbe7';g.stroke()
  }
  g.textAlign='center';g.textBaseline='middle';g.font='bold 24px Barlow, sans-serif';
  B.postos.forEach((p,i)=>{
   g.beginPath();g.arc(x(p),z(p),18,0,2*Math.PI);
   g.fillStyle=i===d.etapa?'#ffd670':i<d.etapa?'#81e2d1':'#b1c3cf';g.fill();
   g.fillStyle='#102535';g.fillText(String(i+1),x(p),z(p))
  });
  g.save();g.translate(x(d),z(d));g.rotate(-d.yaw);
  g.beginPath();g.moveTo(0,-17);g.lineTo(11,11);g.lineTo(0,7);g.lineTo(-11,11);g.closePath();
  g.fillStyle='white';g.lineWidth=4;g.strokeStyle='#112638';g.stroke();g.fill();g.restore()
 }
 function hud(){
  if(modo!=='livre')return;
  const d=jogo.d,final=d.etapa===5,perto=B.perto(d),r=final?null:B.rota(d),ok=d.estabilizado>=10;
  txt('Ordem',final?'POSTOS 05 / 05　·　'+(ok?'PRONTO':F(d.estabilizado,0)+' / 10 s'):'POSTO 0'+(d.etapa+1)+' / 05　·　'+(perto?'NO LOCAL':Math.ceil(r.total)+' m'));
  txt('Nome',final?(ok?'Verifique o regime':d.estavel?'Medindo as pressões':'Aguarde a drenagem'):d.questoes[d.etapa].nome);
  txt('Ir','E　'+(final?(ok?'Conferir leituras':d.marcha===12?'Acelerar para 60×':'Reduzir para 12×'):perto?'Abrir painel':d.automatico?'Parar':'Seguir rota'));
  txt('Tanques','META　'+F(d.alvo,2)+' m');txt('Nivel',F(d.nivel,2)+' m');
  el('Barra').style.width=(100*(d.nivel-d.alvo)/(d.inicio-d.alvo)).toFixed(2)+'%';
  txt('Taxa',d.etapa<3?'Desvio ativo':d.estavel?'Nível estável':'−'+F(d.net,1)+' m³/s');
  txt('Ritmo','F　Tempo '+d.marcha+'×');el('Ritmo').hidden=d.etapa<3||final||d.estavel;
  mapa(d,r)
 }
 function tecla(e){
  const k=e.code,ok=k==='Enter'||k==='Space'||k==='NumpadEnter';
  if(k==='Tab')return;
  if(ok&&e.target instanceof HTMLButtonElement&&e.target.matches(':focus-visible')){if(e.repeat)e.preventDefault();return}
  if(modo==='livre'&&/^(Key[WASDQR]|Arrow(Down|Up|Left|Right)|Shift(Left|Right))$/.test(k)){
   e.preventDefault();keys.add(k);return
  }
  if(modo==='painel'&&['ArrowLeft','KeyA','ArrowRight','KeyD'].includes(k)){
   e.preventDefault();alterar(['ArrowLeft','KeyA'].includes(k)?-1:1);return
  }
  if(!ok&&!['Escape','KeyV','KeyL','KeyC','KeyH','KeyF','KeyE','Digit1','Digit2'].includes(k))return;
  e.preventDefault();if(e.repeat)return;
  if(k==='Escape'){if(modo==='inicio')sair();else pausa();return}
  if(k==='KeyV'){el('Audio').click();return}
  if(k==='KeyC')cameraNova35();
  if(k==='KeyL')luz();
  if(k==='KeyF')ritmo();
  if(k==='KeyH'&&(modo==='prova'||modo==='painel'))el('Pista').click();
  if(modo==='prova'&&['Digit1','Digit2'].includes(k))el(k==='Digit1'?'Nao':'Sim').click();
  if(!ok&&k!=='KeyE')return;
  if(modo==='livre')agir();
  else if(modo==='inicio')el('Jogar').click();
  else if(modo==='pausa')retomar();
  else if(modo==='painel')testar();
  else if(modo==='retorno')proximo();
  else if(modo==='fim')sair()
 }
 function ambiente(d){
  if(!ac||muted||!banda)return;
  tocar();const t=ac.currentTime;
  const set=(p,k)=>p.gain.setTargetAtTime(k,t,.05);
  set(volume,0);set(banda.pneus,0);set(banda.vento,.09);
  const bombeando=d.etapa>=3&&!d.estavel;
  set(banda.compressor,bombeando?.088:.018);set(banda.ventilador,bombeando?.42:.14);
  if(d.metros-ultimoPasso>.72){
   ultimoPasso=d.metros;nota(banda.ambiente,t,175,61,.31,.14,'triangle',.006);
   nota(banda.ambiente,t+.026,530,243,.052,.118,'sine',.009)
  }
 }
 function quadro(dt){
  if(!cena||document.hidden)return;
  const d=jogo.d;
  if(modo!=='pausa'){
   tempo+=dt;d.gesto=Math.max(0,d.gesto-dt*1.31);
   if(modo==='livre'){
    const tem=(...ks)=>Number(ks.some(k=>keys.has(k)));
    const a=tem('KeyD','ArrowRight')-tem('KeyA','ArrowLeft')+eixo[0],
     b=tem('KeyS','ArrowDown')-tem('KeyW','ArrowUp')+eixo[1];
    const giro=tem('KeyQ')-tem('KeyR');
    if(giro&&v.visao!==2){d.automatico=false;v.angulo+=giro*dt*2.6}
    const s=Math.sin(v.angulo),c=Math.cos(v.angulo),auto=d.automatico;
    jogo.avancar(dt,{x:c*a+s*b,z:c*b-s*a,correr:tem('ShiftLeft','ShiftRight')||Math.hypot(...eixo)>.93});
    if(auto&&v.visao!==2&&!movimentoSuave.matches){
     const dif=d.yaw-v.angulo;
     v.angulo+=Math.atan2(Math.sin(dif),Math.cos(dif))*(1-Math.exp(-7*dt))
    }
    hud()
   }
   ambiente(d)
  }
  vista35.render(d,modo==='pausa'?volta:modo,tempo,v)
 }
 return {montar,entrar,faixa,perto,tecla,suspender,pausa,quadro,get ativa(){return !!cena},get premio(){return premio()},get estado(){
  if(!cena)return null;
  const {n,x,z,yaw,etapa,automatico,nivel,alvo,tempo,segundos,retirado,recebido,kJ,estabilizado,marcha,pronta}=jogo.d;
  return {modo,n,x,z,yaw,etapa,automatico,nivel,alvo,tempo,segundos,retirado,recebido,kJ,estabilizado,marcha,pronta,visao:v.visao,lanterna:v.lanterna,estrelas:B.pontos(jogo.d)}
 }}
})();
