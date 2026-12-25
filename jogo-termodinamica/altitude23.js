'use strict';
// Operação Altitude · controle de missão, voo livre e prova de campo.
const altitude23=(()=>{
 const O=precisao24,ouro=O.historico();let desafio=false;
 const G=geloAltitude,P=pilotoAltitude,mem=G.historico(),f=G.f;
 const contratos=G.casos,acesso=()=>mem.estado(),cores=['Resgate','Maré Alta','Eclipse'];
 let visual=null,anterior=null,etapa='',a=null,i=0,escolha=0,vista=0,apoio=false,passado=0,arraste=null;
 let pronto=[],audio=null,relogio=0,frase='',ate=0,reg;
 const n=j=>'0'+(j+1),btn=(id,t,ativo=false)=>'<button id="al'+id+'"'+(ativo?' class="alAcao"':'')+'>'+t+'</button>';
 const on=(id,fn)=>{const b=$('al'+id);if(b)b.onclick=fn},linha=(...s)=>'<div class="alLinha">'+s.join('')+'</div>';
 const tag=s=>'<div class="alTag">'+s+'</div>',valor=(s,v)=>'<div class="alPar"><span>'+s+'</span><b>'+v+'</b></div>';
 const texto=(id,s)=>{const b=$('al'+id);if(b.textContent!==s)b.textContent=s};
 function faixa(){return '<button id="sAltitude">'+icon('snow')+'<b>Operação Altitude</b><span>Helicóptero · '+acesso().total+'/6</span>'+icon('right')+'</button>'}
 function somRotor(){
  $('alSom').innerHTML=icon(muted?'mute':'sound');$('alSom').setAttribute('aria-pressed',String(!muted));
  if(muted||paused||!ac||!etapa)return calar();
  if(!audio){
   const out=ac.createGain(),blade=ac.createGain();out.gain.value=0;out.connect(ac.destination);blade.gain.value=.48;blade.connect(out);
   const canais=[0,1,2,3,4].map((_,j)=>{
    const o=ac.createOscillator(),m=ac.createGain();m.gain.value=[.32,.69,.26,.042,.011][j];
    o.type=j===1||j===3?'triangle':'sine';o.connect(m);m.connect(j===0?blade.gain:j<3?blade:out);o.start();return o
   });
   audio={out,canais,vel:-1}
  }
  audio.out.gain.setTargetAtTime(etapa==='ar'?.15:.055,ac.currentTime,.14);
  afinar()
 }
 function afinar(){
  if(!audio)return;const v=Math.round(40*(a?.rpm??.21)+.09*(a?.vel??0));
  if(v===audio.vel)return;audio.vel=v;
  for(let j=0;j<5;j++)audio.canais[j].frequency.setTargetAtTime([15.2,53,77,214,726][j]*(.32+.017*v),ac.currentTime,.1)
 }
 function calar(){
  if(!audio)return;
  const {out,canais}=audio;audio=null;out.gain.setTargetAtTime(0,ac.currentTime,.022);
  canais.forEach(o=>o.stop(ac.currentTime+.12));canais[0].onended=()=>out.disconnect()
 }
 function dia(){mudarLuz();iconeLuz()}
 function iconeLuz(){$('alLuz').innerHTML=icon(noite?'sun':'moon');$('alLuz').setAttribute('aria-pressed',String(noite))}
 function cameraNova(){
  if(etapa!=='ar'||!a||!['subida','voo'].includes(a.fase))return;
  vista=(vista+1)%(a.livre?2:3);radio(['Câmera de cauda','Vista lateral','Câmera da carga'][vista],1.45)
 }
 function preparar(){
  if(visual)return;
  visual=aereo23.criar();on('Som',()=>{som();somRotor()});on('Luz',dia);on('Cam',cameraNova);on('Pausa',pausa);
  const el=$('alToque');
  el.onpointerdown=e=>{if(paused)return;el.setPointerCapture(e.pointerId);arraste={x:e.clientX,y:e.clientY,id:e.pointerId}};
  el.onpointermove=e=>{if(arraste?.id===e.pointerId&&!paused){
   visual.arrastar(e.clientX-arraste.x,e.clientY-arraste.y);arraste.x=e.clientX;arraste.y=e.clientY
  }};
  el.onpointerup=el.onlostpointercapture=el.onpointercancel=()=>arraste=null;
  on('Ir',()=>guia());on('Forcar',()=>guia(true));on('Frio',refrigerar)
 }
 function entrar(j){
  if(anterior||paused||!plantao.livreNaFeira()||usinaVentos.ativa||raliSol.ativa)return;
  preparar();fecharCena();limpar();silenciar();
  anterior={noite,mode,glass:$('glass').hidden,fx:$('nitroFX').style.opacity,arrows:arrows.map(o=>o.visible),zona:zona.visible,
   pos:camera.position.clone(),q:camera.quaternion.clone(),fov:camera.fov,vel:player.v};
  player.v=0;zona.visible=false;arrows.forEach(o=>o.visible=false);cabineOrla.atualizar(false,0);
  $('hud').inert=$('hud').hidden=$('glass').hidden=$('notice').hidden=true;$('nitroFX').style.opacity='0';
  $('alHUD').hidden=false;visual.grupo.visible=true;
  iconeLuz();relogio=0;
  menu(Number.isInteger(j)&&contratos[j]?j:Math.max(0,acesso().itens.findIndex(x=>!x)));
  last=performance.now()
 }
 function sair(){
  if(!anterior)return;
  calar();const ant=anterior;anterior=null;a=null;etapa='';arraste=null;visual.desligar();
  $('alMesa').textContent='';$('alHUD').hidden=true;
  if(ant.noite!==noite)mudarLuz();
  $('hud').hidden=$('hud').inert=false;$('glass').hidden=ant.glass;$('nitroFX').style.opacity=ant.fx;
  zona.visible=ant.zona;arrows.forEach((o,j)=>o.visible=ant.arrows[j]);
  mode=ant.mode;camera.position.copy(ant.pos);camera.quaternion.copy(ant.q);camera.fov=ant.fov;camera.aspect=innerWidth/innerHeight;camera.updateProjectionMatrix();
  camera.updateMatrixWorld();cabineOrla.atualizar(mode===3&&!walking,0);
  player.v=0;boost=braking=accelerating=false;icons();fechar()
 }
 function tela(fase,html=''){
  etapa=fase;limpar();arraste=null;const emVoo=fase==='ar',mesa=$('alMesa');
  $('alHUD').classList.toggle('precisao',desafio);$('alHUD').dataset.fase=fase;$('alVoo').hidden=!emVoo;$('alCam').hidden=!emVoo;
  mesa.hidden=emVoo;mesa.innerHTML=html;mesa.scrollTop=0;
  if(!emVoo)mesa.focus({preventScroll:true});else document.activeElement?.blur();
  on('Rua',sair);on('Menu',()=>menu(i));somRotor()
 }
 function menu(j){
  a=null;vista=0;i=j;escolha=0;apoio=false;desafio=false;reg=acesso();pronto=reg.itens.map(Boolean);
  const c=contratos[i],atendido=reg.itens[i],proximo=reg.total<3?'Maré Alta em 3 entregas':reg.total<6?'Eclipse em 6 entregas':'Hangar completo';
  const our=ouro.estado(),marca=our.itens[j],temas=['Calor absorvido','Massa sólida','Potência e COP','Condensador','Entropia da carga','Irreversibilidade'];
  tela('menu',tag('SOP-CE &nbsp; / &nbsp; E1 &nbsp; · &nbsp; '+temas[j])+
   '<h2>Operação <i>Altitude</i></h2><div class="alPar"><b>0'+(i+1)+' &nbsp; '+c.nome+'</b><span>'+reg.total+' / 6</span></div>'+
   '<p>'+c.fala+'</p><div class="alLinha alRota">'+contratos.map((m,k)=>{
    const manual=reg.itens[k]?.manual,medalha=our.itens[k];
    return '<button data-alrota="'+k+'" aria-label="'+n(k)+' '+m.nome+' · '+temas[k]+(pronto[k]?' · entregue':'')+(manual?' · manual':'')+(medalha?' · ouro':'')+'" aria-pressed="'+(k===j)+'" class="'+(pronto[k]?'alOk':'')+'">'+n(k)+'<i>'+(medalha?'★':manual?'M':pronto[k]?'✓':'')+'</i></button>'
   }).join('')+'</div>'+
   btn('Preparar',atendido?'Repetir entrega  →':'Preparar carga  →',true)+
   '<button id="alDesafio"><b>★ &nbsp;Desafio de precisão</b><span>'+our.total+' / 6</span></button>'+
   linha(btn('Livre','Voo livre'),btn('Rua','Cidade'))+
   '<div class="alCores">'+cores.map((s,k)=>'<button data-alcor="'+k+'" aria-pressed="'+(k===reg.cor)+'"'+(mem.liberado(k)?'':' disabled')+'><i></i>'+s+'</button>').join('')+'</div>'+
   '<small>'+(!reg.local||!our.local?'Só nesta sessão · ':'')+proximo+(marca?' · Ouro '+f(marca.e)+' kJ':atendido?.manual?' · Rota manual ✓':'')+'</small>');
  $('alMesa').querySelectorAll('[data-alrota]').forEach(b=>b.onclick=()=>{menu(+b.dataset.alrota);efeito('portal')});
  $('alMesa').querySelectorAll('[data-alcor]').forEach(b=>b.onclick=()=>{if(mem.pintar(+b.dataset.alcor))menu(i)});
  on('Preparar',()=>{desafio=false;plano()});on('Livre',()=>iniciarVoo(true));
  on('Desafio',()=>{desafio=true;plano()})
 }
 function regras(){
  const d=O.desvios[i],m=ouro.estado().itens[i],lado=d>0?'direita':'esquerda';
  return '<div class="alMeta"><b>★ &nbsp;Precisão &nbsp; · &nbsp; '+O.metas[i]+' kJ na entrega</b>'+
   '<p>Cruze os 3 arcos sem guia. Mantenha essa reserva até a caixa assentar. Frio limitado a 2 s.</p>'+
   '<p>↑ avança, ← e → deslocam de lado.'+(d?' O segundo arco fica '+Math.abs(d)+' m à '+lado+'. Volte ao eixo para o terceiro.':' Siga em frente e freie na chegada.')+'</p>'+
   (m?'<small>Seu ouro · '+f(m.e)+' kJ em '+f(m.tempo)+' s</small>':'')+'</div>'
 }
 function modelo(){
  return '<details id="alModelo"><summary>Hipóteses e fórmulas</summary>'+
   '<p>Modelo autoral de ensaio. Toda a massa começa como gelo a 0 °C. Sistema fechado com parede flexível, pressão constante, só trabalho de fronteira e fusão em equilíbrio. Despreze a caixa no balanço térmico. L = 334 kJ/kg. A água fica no recipiente.</p>'+
   '<p>O reservatório a 303,15 K fornece calor a taxa constante q. O refrigerador ligado retira a mesma taxa. Ele consome potência q / COP e rejeita q + q / COP em regime. A energia de voo é tratada à parte.</p>'+
   '<p>Calor líquido Q = q × tempo desligado. Reserva para fundir o gelo restante E = 334 m₀ − Q. Massa sólida E / 334. A reserva mínima é positiva, logo a viagem termina antes da fusão completa.</p>'+
   '<p>Na caixa, ΔS = Q / 273,15. Na troca direta sem refrigeração, Sger = Q × (1/273,15 − 1/303,15). Essas expressões usam kJ e K.</p>'+
   '<p>O painel integra a cada 0,1 s. A reserva começa a contar no fim da subida e inclui a descida da caixa. A conta do laudo usa os intervalos completos registrados. Abertura destas fórmulas na etapa do laudo conta como apoio.</p></details>'
 }
 function plano(){
  const c=contratos[i];
  tela('plano',tag((desafio?'PRECISÃO ':'PLANO ')+n(i)+' &nbsp; / &nbsp; GELO A 0 °C')+'<h2>'+c.nome+'</h2>'+
   '<p>Escolha a <b>menor massa</b> que preserve a reserva após '+c.tempo+' s sem refrigeração.</p>'+
   '<div class="alDados">'+valor('Calor recebido',c.q+' kW')+valor('Reserva mínima',c.reserva+' kJ')+valor('Calor latente','334 kJ/kg')+'</div>'+
   (desafio?regras():'')+'<div class="alLinha">'+G.opcoes.map(m=>'<button data-gelo="'+m+'">'+m+' kg</button>').join('')+'</div>'+
   '<div id="alPlanoInfo" role="status">Cada kg absorve 334 kJ ao derreter.</div>'+
   btn('Decolar','Conferir e decolar  →',true)+linha(btn('Menu','Contratos'),btn('Dica','Ajuda'))+modelo());
  const info=$('alPlanoInfo'),bs=$('alMesa').querySelectorAll('[data-gelo]');
  function sel(){bs.forEach(b=>b.setAttribute('aria-pressed',String(+b.dataset.gelo===escolha)));$('alDecolar').disabled=!escolha}
  bs.forEach(b=>b.onclick=()=>{escolha=+b.dataset.gelo;sel();info.textContent='Carga marcada · '+escolha+' kg'});sel();
  on('Dica',()=>info.textContent='Some '+c.reserva+' kJ a '+c.q+' × '+c.tempo+' kJ. Divida por 334 kJ/kg e escolha a menor opção suficiente.');
  on('Decolar',()=>{
   const r=G.planejar(c,escolha);
   if(r==='certo'){iniciarVoo(false);return}
   efeito('erro');const e=G.saldo(c,escolha,c.tempo);
   info.textContent=r==='excesso'?'Sobrariam '+e+' kJ. Existe uma opção mais leve que também atende.':e<0?'Todo o gelo derreteria antes de '+c.tempo+' s. Tente uma massa maior.':'Sobrariam '+e+' kJ. O destino exige pelo menos '+c.reserva+' kJ.'
  })
 }
 function pausa(){
  if(!anterior||paused)return;
  const focado=document.activeElement;calar();arraste=null;
  abrir('ARATU 07 &nbsp; / &nbsp; OPERAÇÃO ALTITUDE','Voo em pausa',
   '<p>Use W ou S para avançar ou recuar e A ou D para girar. As setas também pilotam. Z e X deslocam para o lado. R sobe, F desce, Shift acelera e Espaço freia. A faixa de voo mantém a carga acima das torres.</p>'+
   '<p>Na rota comum, E ativa o guia. A até 48 m, use o botão Guiar se estiver em comando manual. Para entregar, fique a até 12 m do alvo e a no máximo 21,6 km/h. Use E ou Entregar. Passe pelos três arcos sem guia para a marca M. O guincho alinha a carga.</p>'+
   '<p>No desafio opcional, ★ indica ouro. O rumo fica fixo e A e D deslocam de lado. A bateria dura só 2 s. A meta de ouro é extra e preserva sua entrega comum mesmo se você perder um arco. Q liga ou desliga o frio. A bateria protege o gelo por alguns segundos. C troca a câmera, L alterna dia e noite e V controla o som. Arraste a cena para girar a vista.</p>'+
   '<p>Treino autoral pré-edital. O primeiro laudo concluído registra se houve dica ou erro no cálculo. Sair abandona a viagem em curso. As notas do Plantão são independentes.</p>'+
   '<div class="row"><button id="alCidade" class="secondary">Cidade</button><button id="alK" class="secondary">Plantão</button><button id="alOutra" class="secondary">Contratos</button><button id="alRetomar" class="primary">Retomar</button></div>','sop');
  const retomar=()=>{fechar();somRotor();focado?.focus({preventScroll:true})};
  $('close').onclick=retomar;on('Retomar',retomar);on('Cidade',sair);on('K',()=>{sair();plantao.central()});on('Outra',()=>{fechar();menu(i)})
 }
 function radio(s,d=2.6){frase=s;ate=relogio+d}
 function iniciarVoo(livre){
  a=P.novo(visual.mapa,livre?-1:i,escolha);if(!a)return;
  if(livre)desafio=false;else pronto[i]=false;
  if(desafio)O.configurar(a);
  for(const b of $('alPad').querySelectorAll('button')){if(b.dataset.key==='KeyA'||b.dataset.key==='KeyD')b.setAttribute('aria-label',(desafio?'Deslocar à ':'Girar à ')+(b.dataset.key==='KeyA'?'esquerda':'direita'))}
  passado=0;vista=0;apoio=false;ate=0;
  visual.mover(a,0,true);tela('ar');$('alCarga').hidden=$('alAcoes').hidden=livre;
  $('alHUD').classList.toggle('alSolto',livre);instrumentos();efeito('turbo')
 }
 function aproxima(){
  return !a.livre&&!a.guia&&!P.perto(a)&&P.distancia(a,a.alvo)<=48
 }
 function guia(explicito=false){
  if(etapa!=='ar'||a.livre||a.fase!=='voo')return;
  if(!P.perto(a)&&(a.precisao||aproxima()&&explicito!==true)){
   radio(P.distancia(a,a.alvo)>12?'Chegue a até 12 m do centro':'Freie até 21,6 km/h',.75);instrumentos();return
  }
  if(P.acao(a)){limpar();efeito('portal');radio('Alinhando o guincho',1.45)}
  else radio(a.guia?'Rota assistida · pilote para cancelar':'Comando manual',1.9);
  instrumentos()
 }
 function refrigerar(){
  if(etapa!=='ar'||a.livre||a.precisao&&a.s.ligado>=20)return;
  const antes=a.frio;P.frio(a);if(a.frio!==antes){efeito(a.frio?'frio':'pararFrio');radio(a.frio?'Frio ligado · margem mantida':'Frio desligado · gelo em fusão',1.3)}
  instrumentos()
 }
 function radar(){
  const c=$('alRadar').getContext('2d');c.clearRect(0,0,324,324);c.save();c.translate(162,162);
  c.beginPath();c.arc(0,0,154,0,TAU);c.clip();c.fillStyle='#051925da';c.fillRect(-160,-160,320,320);
  const raio=a.livre?294:clamp(P.distancia(a,a.alvo)*1.22,44,625),escala=155/raio;
  c.save();c.rotate(a.yaw);c.scale(escala,escala);c.translate(-a.x,-a.z);
  c.fillStyle='#173038';c.fillRect(-427,-332,438,664);c.fillStyle='#034258';c.fillRect(11,-332,388,664);
  if(typeof plantas56!=='undefined')plantas56.mini(c,.69);
  else{
   c.fillStyle='#37535a';
   for(const p of tetosOrla)if(p.x>=-400&&Math.abs(p.z)<=300)c.fillRect(p.x-p.w+2,p.z-p.d+2,p.w*2-4,p.d*2-4);
  }
  c.lineWidth=3/escala;
  if(!a.livre){
   c.setLineDash([9/escala,6/escala]);c.strokeStyle='#ffce77';c.beginPath();c.moveTo(a.x,a.z);if(a.precisao)for(const b of a.arcos)if(!b.cruzou)c.lineTo(b.x,b.z);c.lineTo(a.alvo.x,a.alvo.z);c.stroke();c.setLineDash([]);
   for(const b of a.arcos)if(!b.cruzou){c.fillStyle=a.precisao?'#ffcd61':'#61ffdb';c.beginPath();c.arc(b.x,b.z,6/escala,0,TAU);c.fill()}
  }
  for(const [j,p] of [visual.mapa.base,...visual.mapa.locais].entries()){
   if(!a.livre&&j!==i+1)continue;
   c.fillStyle=j?'#ffbd52':'#ff7759';c.beginPath();c.arc(p.x,p.z,(a.livre?8:13)/escala,0,TAU);c.fill()
  }
  c.restore();c.strokeStyle='#b0e4ee52';c.lineWidth=2;for(const r of [78,152]){c.beginPath();c.arc(0,0,r,0,TAU);c.stroke()}
  c.fillStyle='#fff';c.beginPath();c.moveTo(0,-20);c.lineTo(14,17);c.lineTo(0,10);c.lineTo(-14,17);c.closePath();c.fill();
  c.font='800 26px Barlow, Arial';c.textAlign='center';c.fillText('N',Math.sin(a.yaw)*131,-Math.cos(a.yaw)*131+8);
  c.restore()
 }
 function instrumentos(){
  const subida=a.fase==='subida',desc=a.fase==='guincho',fim=a.fase==='pouso',voo=a.fase==='voo';
  const toque=matchMedia('(pointer:coarse)').matches||innerWidth<=960;
  $('alCam').disabled=!voo&&!subida;
  $('alPad').hidden=$('alTeclas').hidden=!voo;
  const frente=toque?'↑':'W',frear=toque?'Frear':'Espaço';
  let dica=subida?'Subindo · avance com '+frente+' ao nivelar':desc?'Guincho em operação':fim?'Carga na plataforma':'WASD para voar · Arraste para olhar';
  let chegada=false;
  if(a.livre){
   texto('Posto','VOO LIVRE  /  COSTA CLARA');
   if(voo&&toque)dica='Arraste para olhar · Câm. troca de vista'
  }else{
   const c=contratos[i],d=a.leitura,dist=P.distancia(a,a.alvo),ok=P.perto(a),eco=a.precisao;
   const v=d?.e??a.s.m*G.L,bateria=eco?(20-a.s.ligado)/10:(d?.bateria??c.bateria);
   const disputa=eco&&O.janela(a)>=0&&!a.arcos.some(b=>b.cruzou&&!b.passou);
   const margem=disputa?O.janela(a):O.margem(a),arco=a.arcos.find(b=>!b.cruzou);
   chegada=voo&&dist<=48;
   texto('Posto',n(i)+'   '+c.nome+'   ·   '+Math.ceil(dist)+' m');
   texto('Restante',f(v)+' / '+(disputa?'★ '+O.metas[i]:c.reserva)+' kJ'+(disputa?'':' mín.'));
   const base=disputa?O.metas[i]:c.reserva;
   $('alPista').firstElementChild.style.width=100*clamp((v-base)/(a.s.m*G.L-base),0,1)+'%';
   $('alCarga').classList.toggle('alBaixo',!!d&&margem<7&&!fim);
   texto('Bateria',subida?'Medição após a subida':(a.frio?'Frio ativo':'Bateria')+' · '+f(bateria)+' s   /   Arcos '+a.avisos+' de 3');
   texto('Margem',(disputa?'Ouro':eco?'Sem ouro':'Margem')+' · '+f(margem)+' s '+(a.frio?'em pausa':'sem frio'));
   $('alMargem').classList.toggle('congela',a.frio);
   $('alLimites').hidden=!chegada;
   $('alForcar').hidden=eco||!voo||!aproxima();
   if(chegada){
    const dentro=dist<=12,lento=a.vel<=6;
    texto('Raio',(dentro?'✓ ':'')+'≤ 12 m');texto('Km',(lento?'✓ ':'')+'≤ 21,6 km/h');
    $('alRaio').dataset.ok=String(dentro);$('alKm').dataset.ok=String(lento)
   }
   $('alFrio').disabled=subida||fim||bateria<=0;$('alIr').disabled=!voo||(!ok&&(eco||aproxima()));
   $('alFrio').setAttribute('aria-pressed',String(a.frio));
   texto('Frio',(toque?'':'Q  ')+(bateria<=0?'Sem bateria':a.frio?'Desligar':'Refrigerar'));
   texto('Ir',desc||fim?'Guincho':(toque?'':'E  ')+(ok||eco||aproxima()?'Entregar':a.guia?'Manual':'Guiar'));
   if(voo){
    dica=ok?(toque?'Toque em Entregar':'Use E para entregar'):a.guia?'Assistência ativa · aguarde o alvo':
     chegada?(a.vel>6?(dist>4.2+.27*a.vel+a.vel*a.vel/44?'Prepare-se para frear':toque?'Toque em Frear':'Freie com Espaço'):'Aproxime-se a até 12 m'):
     eco?'Rumo fixo · ← e → para os lados':toque?'Siga os arcos ou toque em Guiar':'Siga os arcos ou use E para guiar';
    if(eco&&arco&&!chegada){
     const erro=(arco.x-a.x)*Math.cos(a.yaw)-(arco.z-a.z)*Math.sin(a.yaw);
     if(Math.abs(erro)>5)dica='Arco '+(a.arcos.indexOf(arco)+1)+' · '+(erro>0?'direita →':'← esquerda')+' '+Math.ceil(Math.abs(erro))+' m';
    }
   }
   if(desc)dica='Descida da carga · '+f(Math.max(0,visual.fundo.y-a.alvo.y))+' m';
   if(d?.resta<10&&!a.frio&&!fim&&!chegada)dica=bateria?'Pouco gelo · ligue a refrigeração':'Reserva perto do limite'
  }
  if(voo&&P.bordas.some((v,k)=>v===(k<2?a.x:a.z)))dica=a.precisao?'Limite da área · retorne à rota':'Limite da área · gire para a cidade';
  texto('Guia',relogio<ate&&!chegada?frase:dica);
  texto('Tele',(chegada?f(Math.ceil(36*a.vel)/10):Math.round(3.6*a.vel))+' km/h   ·   '+Math.round(a.y)+' m');
  radar()
 }
 function laudo(){
  const c=contratos[i],d=a.leitura;
  P.mudar(a,'entrega');pronto[i]=true;
  const painel=valor('Gelo inicial · 334 kJ/kg',a.s.m+' kg')+valor('Taxa de entrada',c.q+' kW')+
   valor('Tempo ligado / desligado',f(d.uso)+' s / '+f(d.livre)+' s')+
   (i>=2&&i<4?valor('COP frigorífico',f(c.cop)):i>=4?valor('Fusão / fonte','273,15 K / 303,15 K'):'');
  tela('laudo',tag('PLATAFORMA '+n(i)+' &nbsp; / &nbsp; LAUDO')+'<h2>'+c.nome+'</h2><div class="alDados">'+painel+'</div>'+
   '<label for="alValor">'+c.pergunta+'</label><small>'+(c.casas===3?'Arredonde a três casas decimais.':'Use o valor exato.')+' A dica e as fórmulas contam como apoio.</small>'+
   '<div class="alNumero"><input id="alValor" inputmode="decimal" autocomplete="off" placeholder="Resposta" maxlength="12"><strong>'+c.un+'</strong></div>'+
   '<div id="alAviso" role="status"></div>'+btn('Enviar','Confirmar entrega',true)+linha(btn('Dica','Dica'),btn('Menu','Contratos'))+modelo());
  on('Enviar',enviar);on('Dica',()=>{apoio=true;texto('Aviso',c.dica)});
  $('alModelo').ontoggle=e=>{if(e.currentTarget.open&&etapa==='laudo')apoio=true};
  if(!matchMedia('(pointer:coarse)').matches)$('alValor').focus({preventScroll:true})
 }
 function comparar(){
  if(!a.precisao)return '';
  const t=O.avaliar(a),antes=ouro.estado().itens[i],c=contratos[i];
  if(t.ouro)ouro.gravar(a);
  const hist=ouro.estado(),melhor=hist.itens[i];
  const titulo=t.ouro?'★ Ouro de precisão · '+hist.total+' / 6':'Rota de precisão';
  const falta=!t.manual?'Complete os três arcos.':t.e<t.meta?'Faltaram '+f(t.meta-t.e)+' kJ para o ouro.':'';
  const sem=t.e-c.q*t.uso;
  let par=sem<c.reserva?'Sem a bateria, a reserva teria caído abaixo do mínimo.':'No mesmo tempo sem frio restariam '+f(sem)+' kJ.';
  return '<div class="alMeta"><b>'+titulo+'</b><p>Reserva '+f(t.e)+' / '+t.meta+' kJ · '+f(t.tempo)+' s de viagem · '+f(t.uso)+' s de frio.</p>'+
   '<p>'+par+' '+falta+'</p>'+
   (melhor?'<small>'+(hist.local?'':'Só na sessão · ')+(t.ouro&&(!antes||t.e>antes.e)?'Novo recorde':'Melhor reserva')+' · '+f(melhor.e)+' kJ</small>':'')+'</div>'
 }
 function enviar(){
  if(etapa!=='laudo')return;
  const c=contratos[i],d=a.leitura,r=G.conferir(a.s,$('alValor').value);
  if(r!=='certo'){
   efeito('erro');if(r==='rever')apoio=true;
   texto('Aviso',r==='formato'?'Só o número, sem milhar, até três casas.':'Revise a conta. '+c.dica);$('alValor').select();return
  }
  const manual=!a.auto&&a.avisos===3,anterior=reg.itens[i],x=G.conta(a.s);
  if(!mem.gravar(a.s,x.n,!apoio,manual))return;
  reg=acesso();bip(true);
  const ids=c.ids.filter(plantao.disponivelVentos),j=contratos.map((_,j)=>(i+1+j)%6).find(k=>!reg.itens[k]);
  const plano='Reserva exigida no plano de '+c.tempo+' s sem frio · '+c.reserva+' kJ. O gelo inicial deve absorver '+c.q+' × '+c.tempo+' + '+c.reserva+' = '+(c.q*c.tempo+c.reserva)+' kJ. Como cada kg absorve 334 kJ, a menor opção suficiente é '+a.s.m+' kg.';
  const premio=!anterior&&(reg.total===3||reg.total===6)?reg.total/3:0;
  tela('resultado',tag('CARGA RECEBIDA &nbsp; / &nbsp; '+reg.total+' DE 6')+'<h2>'+(premio?'Pintura '+cores[premio]:c.nome)+'</h2>'+
   '<div class="alDados">'+valor('Gelo entregue',f(d.massa,3)+' kg')+valor('Gelo poupado pelo frio',f(c.q*d.uso/G.L,3)+' kg')+
   valor('Arcos '+a.avisos+' / 3',manual?'Rota manual ✓':a.auto?'Com guia':'Livre')+'</div>'+
   '<p><b>'+x.texto+'</b></p><p>'+c.licao+'</p><small>'+(reg.local?'':'Apenas nesta sessão · ')+(anterior?'Repetição · primeira marca preservada':apoio?'Laudo com apoio':'Laudo direto')+'</small>'+
   comparar()+(desafio?btn('DeNovo','Repetir desafio'):'')+
   (premio?btn('Pintar','Usar '+cores[premio]+' no Aratu',true):j!==undefined?btn('Proxima','Próxima entrega  →',true):btn('Livre','Voo livre',true))+
   linha(btn('Menu','Contratos'),btn('Rua','Cidade'))+
   (ids.length?'<small>Continuar no Plantão SOP-CE</small>'+linha(...ids.map(id=>btn('Q'+id,id))):'')+
   '<details><summary>Rever o plano de carga</summary><p>'+plano+'</p></details>');
  ids.forEach(id=>on('Q'+id,()=>{if(plantao.disponivelVentos(id)){sair();plantao.reverSol(id)}}));
  on('DeNovo',()=>iniciarVoo(false));on('Pintar',()=>{mem.pintar(premio);menu(j??i)});on('Proxima',()=>menu(j));on('Livre',()=>iniciarVoo(true))
 }
 function perda(){
  const d=a.leitura,c=contratos[i];efeito('erro');
  tela('perda',tag('VOLTAR À BASE &nbsp; / &nbsp; '+n(i))+'<h2>Reserva insuficiente</h2>'+
   '<p>A remessa ainda tem gelo, mas a reserva caiu abaixo do mínimo de '+c.reserva+' kJ.</p>'+
   '<div class="alDados">'+valor('Tempo sem proteção',f(d.livre)+' s')+valor('Calor absorvido',f(d.ganho)+' kJ')+valor('Reserva restante',f(d.e)+' kJ')+'</div>'+
   '<p>Use Q para proteger a carga por até '+(desafio?2:c.bateria)+' s. A medição continua até a caixa assentar na plataforma.</p>'+
   btn('Repetir','Voar novamente',true)+linha(btn('Menu','Contratos'),btn('Rua','Cidade')));
  on('Repetir',()=>iniciarVoo(false))
 }
 function tecla(e){
  if(e.code==='Escape'){e.preventDefault();if(!e.repeat)pausa();return}
  if(e.target===$('alValor')){
   if(e.code==='Enter'||e.code==='NumpadEnter'){e.preventDefault();if(!e.repeat)enviar()}
   return
  }
  const fn={KeyL:dia,KeyV:()=>{som();somRotor()},KeyQ:refrigerar,KeyC:cameraNova,KeyE:guia}[e.code];
  if(fn){e.preventDefault();if(!e.repeat)fn();return}
  if(etapa==='ar'&&/^(Arrow(Left|Right|Up|Down)|Key[WASDZXRF]|Space|Shift(Left|Right))$/.test(e.code)){
   e.preventDefault();keys.add(e.code)
  }
 }
 function passo(dt){
  if(etapa!=='ar'||!a)return;
  const h=(...k)=>k.some(c=>keys.has(c))?1:0;
  const u={avanco:h('KeyW','ArrowUp')-h('KeyS','ArrowDown'),girar:h('KeyA','ArrowLeft')-h('KeyD','ArrowRight'),
   vertical:h('KeyR')-h('KeyF'),lado:h('KeyX')-h('KeyZ'),rapido:h('ShiftLeft','ShiftRight'),freio:h('Space')};
  if(a.precisao){u.lado=clamp(u.lado-u.girar,-1,1);u.girar=0}
  passado+=dt;
  const fixo=1/60;
  while(passado+1e-10>=fixo&&etapa==='ar'){
   passado-=fixo;const arcos=a.avisos,frio=a.frio;
   if(a.fase==='pouso'){
    a.tF+=fixo;visual.mover(a,fixo);
    if(a.tF>=1.35)laudo();continue
   }
   P.avancar(a,u,fixo);
   if(a.precisao&&a.s.ligado>=20)a.frio=false;
   if(a.fase==='perda'){perda();break}
   if(visual.mover(a,fixo)){efeito('largada');ate=0}
   if(a.avisos>arcos)efeito('portal');
   if(frio&&!a.frio)radio('Bateria esgotada',1.7)
  }
 }
 function quadro(dt){
  relogio+=dt;passo(dt);afinar();
  if(etapa==='ar')instrumentos();
  visual.quadro(dt,{a,i,cor:reg.cor,prontos:pronto,vista,fase:etapa,painel:etapa!=='ar'})
 }
 return {entrar,tecla,pausa,quadro,faixa,get ativa(){return !!anterior},get progresso(){return acesso()},
  get estado(){return {etapa,i,escolha,apoio,vista,fase:a?.fase||etapa,voo:a?JSON.parse(JSON.stringify(a)):null,
   fundo:a&&!a.livre?visual.fundo.toArray():null,som:!!audio}}}
})();
