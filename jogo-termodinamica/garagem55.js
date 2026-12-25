'use strict';
// Garagem Turbo. A maquete e o dinamômetro são ilustrações independentes dos dados dos ensaios.
const garagem55=(()=>{
 const D=compressao55,k='orla.garagem55.v1',cores=[0x36f5ff,0xff2d82,0xffb124,0xb98aff,0xabff45,0xffffff];
 const nomes=['Azul piscina','Pitaya','Âmbar','Lavanda','Lima','Branco'];
 const pecas=['Anéis de roda','Saias laterais','Difusor traseiro','Asa dupla'];
 const tag=()=>$('gt55'),g=id=>$('gt55'+id),bot=(id,txt,c='')=>'<button id="gt55'+id+'" class="'+c+'">'+txt+'</button>';
 const linha=(...a)=>'<div class="gt55linha">'+a.join('')+'</div>';
 const on=(id,fn)=>{if(g(id))g(id).onclick=fn},chip=n=>'★'.repeat(n)+'☆'.repeat(3-n);
 const pad=n=>String(n).padStart(2,'0');
 let f=null,kit,local=true,anterior;
 const nota=[0,0,0,0],itens=[false,false,false,false];let tom=0;
 try{
  const a=JSON.parse(localStorage.getItem(k));
  if(Number.isInteger(a?.tom)&&cores[a.tom])tom=a.tom;
  for(let i=0;i<4;i++){
   const r=Array.isArray(a?.nota)&&a.nota[i];if(![1,2,3].includes(r))continue;
   nota[i]=r;itens[i]=Array.isArray(a.itens)&&a.itens[i]===true
  }
 }catch{local=false}
 function gravar(){
  kit(itens,cores[tom]);
  try{localStorage.setItem(k,JSON.stringify({nota,itens,tom}));local=true}catch{local=false}
 }
 function fachada(){
  const p=group(scene,-115.65,0,250);p.rotation.y=PI/2;
  const base=matte(0x18223a),azul=flat(0x66faff),vermelho=flat(0xff3f64);
  box(p,base,0,2.19,-1.02,8.26,4.64,2);
  for(let i=0;i<13;i++)box(p,i%2?matte(0x2e3548):matte(0x252d41),0,.27+i*.211,.016,6.94,.203,.117);
  for(const l of [-1,1]){
   box(p,l<0?vermelho:azul,l*3.58,1.74,.112,.088,3.06,.101);
   for(let i=0;i<4;i++)box(p,azul,l*(1.018+i*.444),1.95,.08,.291,.167,.023)
  }
  const tex=texture(1024,192,(c,w,h)=>{
   c.fillStyle='#101125';c.fillRect(0,0,w,h);c.fillStyle='#ff4168';c.fillRect(0,1,w,7);
   c.font='italic 900 96px Barlow,Arial';c.fillStyle='#fff2e4';c.textAlign='center';c.fillText('GARAGEM TURBO',512,106);
   c.font='bold 36px Barlow,Arial';c.fillStyle='#4bf5ff';c.fillText('O F I C I N A    D A S    D U N A S',512,163)
  });
  box(p,flat(0xffffff,{map:tex}),0,3.681,.078,8.21,1.53,.038);
  box(p,vermelho,0,.155,1.2,5,.022,.172)
 }
 function montar(){
  kit=kitDunas55(chassi,rodas.map(p=>p.parent));kit(itens,cores[tom]);fachada();
  $('goTurbo55').onclick=()=>{iniciar();entrar()};
  tag().oncancel=e=>{e.preventDefault();esc()};
  tag().addEventListener('click',e=>{
   const o=e.target.closest('button');
   if(f&&!f.pausa&&e.detail&&o&&document.activeElement===o)g('P').focus({preventScroll:true})
  });
  window.addEventListener('resize',()=>{if(f){f.alvo=null;f.ptr=null}})
 }
 function permitido(){return !f&&!torra54.ativa&&!skate53.ativa&&skate53.permitido()}
 function perto(){return walking&&Math.hypot(player.x+113,player.z-250)<3.5&&!plantao.emProva&&!roteiro25.dados().atual()&&permitido()}
 function entrar(){
  if(f)return;
  if(plantao.emProva)return plantao.resumirProva();
  if(roteiro25.dados().atual())return atlas25.abrirMapa(0,'turnos');
  if(!permitido())return aviso('Conclua o percurso atual para entrar na oficina.');
  if(panel.open)fechar();
  limpar();fecharCena();silenciar();cabineOrla.atualizar(false,0);
  f={s:dunas55(),i:Math.max(0,nota.indexOf(0)),t:0,pausa:false,giro:0,aberto:.77,roda:0,rpm:0,flash:0,
     manual:movimentoSuave.matches,cor:cores[tom],ver:itens.slice(),ptr:null};
  tag().innerHTML='<div id="gt55Base"><header>'+bot('X',icon('close'))+'<b><i>///</i> DUNAS</b><small>OFICINA DE PREPARAÇÃO</small><nav>'+bot('Som',icon('mute'))+bot('Pausa',icon('pause'))+'</nav></header>'+
   '<section id="gt55P" tabindex="-1"></section><div id="gt55V"></div><footer>'+bot('Esq','↶')+'<span id="gt55Info"></span>'+bot('Dir','↷')+'</footer></div>'+
   '<div id="gt55Stop" hidden><div><small>GARAGEM TURBO</small><h2>Pausa</h2>'+bot('Voltar','Continuar','gt55acao')+bot('Inicio','Escolher ensaio')+bot('Cidade','Sair para a cidade')+'</div></div>';
  tag().showModal();document.body.classList.add('emGt55');
  for(const [id,t] of Object.entries({X:'Sair para a cidade',Som:'Alternar som · V',Pausa:'Pausar · Esc',Esq:'Girar para a esquerda',Dir:'Girar para a direita'}))g(id).ariaLabel=g(id).title=t;
  on('X',()=>sair());on('Som',()=>{som();audio()});on('Pausa',suspender);on('Voltar',retomar);on('Inicio',()=>{retomar();inicio()});on('Cidade',()=>sair());
  on('Esq',()=>f.giro-=.38);on('Dir',()=>f.giro+=.38);
  const v=g('V');
  v.onpointerdown=e=>{if(f.ptr!=null||e.button)return;f.ptr=e.pointerId;v.setPointerCapture(f.ptr);anterior=e.clientX};
  v.onpointermove=e=>{if(e.pointerId===f.ptr){f.giro+=(e.clientX-anterior)*5.5/v.clientWidth;anterior=e.clientX}};
  v.onlostpointercapture=v.onpointerup=v.onpointercancel=e=>{if(e.pointerId===f.ptr)f.ptr=null};
  audio();inicio();last=performance.now();quadro(last)
 }
 function sair(id){
  if(!f)return;
  parar();limpar();f.s.destruir();f=null;
  tag().close();tag().replaceChildren();document.body.classList.remove('emGt55');last=performance.now();lastHud=-1;icons();hud();
  if(id)plantao.visitarAtlas(id,'questao')
 }
 function esc(){if(f.pausa)retomar();else if(f.modo==='catalogo')inicio();else if(f.modo==='inicio')sair();else suspender()}
 function suspender(){
  if(!f||f.pausa)return;
  f.pausa=true;f.ptr=null;parar();g('Base').inert=true;g('Stop').hidden=false;g('Voltar').focus()
 }
 function retomar(){
  f.pausa=false;g('Base').inert=false;g('Stop').hidden=true;g('P').focus({preventScroll:true});limpar();audio();last=performance.now()
 }
 function tela(m,h,info,acao){
  f.modo=tag().dataset.modo=m;f.acao=acao;
  g('P').innerHTML='<div>'+h+'</div>';g('P').focus({preventScroll:true});g('P').scrollTop=0;
  g('Info').textContent=info;f.alvo=null
 }
 const status=()=>local?'':'<p role="status">Seu progresso vale nesta sessão.</p>';
 const ativo=()=>duelo.nome()==='Ícaro GT'?'':'<p>Você pilota o '+duelo.nome()+'. Selecione o Ícaro GT em Garagem (G) para ver o kit na rua.</p>';
 const cab=()=>'<small>ENSAIO '+pad(f.i+1)+' &nbsp; / &nbsp; '+D[f.i].id+' &nbsp; · &nbsp; TREINO AUTORAL</small><h2>'+D[f.i].titulo+'</h2>';
 function inicio(){
  f.giro=0;f.rpm=0;f.ver=[true,true,true,true];f.cor=cores[tom];
  const op=D.map((d,i)=>bot('Ensaio'+i,'<b>'+pad(i+1)+'</b><span>'+d.titulo+'<em>'+pecas[i]+'</em></span><i>'+chip(nota[i])+'</i>','gt55item')).join('');
  tela('inicio','<small>COMPRESSORES &nbsp; / &nbsp; E1 TERMODINÂMICA</small><h2>Garagem <i>Turbo</i></h2>'+
    '<p>Escolha um ensaio. Monte o rotor e acerte as marchas para ganhar uma peça do Ícaro GT.</p>'+op+
    linha(bot('Comecar','Iniciar ensaio &nbsp; →','gt55acao'),bot('Kit','Meu kit · '+nota.filter(Boolean).length+'/4'))+status(),
    'Ícaro GT  /  Prévia do kit completo','Comecar');
  for(let i=0;i<4;i++)on('Ensaio'+i,()=>selecionar(i));
  on('Kit',catalogo);on('Comecar',comecar);selecionar(f.i)
 }
 function selecionar(i){
  f.i=(i+4)%4;
  for(let n=0;n<4;n++)g('Ensaio'+n).setAttribute('aria-pressed',n===f.i)
 }
 function comecar(){
  Object.assign(f,{etapa:0,erros:0,falhas:0,passos:0,indice:0,giro:0,aberto:.77,ver:itens.slice()});f.ver[f.i]=true;
  perguntar()
 }
 function perguntar(){
  const p=D[f.i].etapas[f.etapa];
  tela('prova',cab()+'<h3>'+(f.etapa?'02 / Cálculo de bancada':'01 / Diagnóstico')+'</h3><p>'+p.pergunta+'</p>'+
    p.op.map((a,i)=>bot('Resp'+i,'<b>'+'ABC'[i]+'</b><span>'+a+'</span>','gt55item')).join('')+
    '<em>Use apenas os dados do enunciado. Maquete ilustrativa.</em>','Bancada de ensaio  /  Arraste para girar');
  p.op.forEach((_,i)=>on('Resp'+i,()=>responder(i)))
 }
 function responder(i){
  const p=D[f.i].etapas[f.etapa],acerto=i===p.certa;
  if(!acerto)f.erros++;
  toque(acerto?880:152);
  tela('explica',cab()+'<p>'+p.pergunta+'</p><div class="gt55nota '+(acerto?'':'gt55erro')+'"><small>'+(acerto?'CERTO':'REVEJA A ESCOLHA')+' &nbsp; / &nbsp; '+'ABC'[i]+'</small><h3>'+p.op[i]+'</h3><p>'+p.explicacoes[i]+'</p></div>'+
    bot('Segue',acerto?f.etapa?'Testar no dinamômetro':'Montar rotor':'Tentar de novo','gt55acao'),
    'Bancada de ensaio  /  Maquete','Segue');
  on('Segue',()=>{if(!acerto)perguntar();else if(!f.etapa)montarRotor();else puxada()})
 }
 function montarRotor(){
  f.indice=(f.i*3+1)%12;f.giro=0;
  tela('rotor',cab()+'<h3>Encaixe o rotor</h3><p>Gire o ponteiro até a marca verde e trave. Cada encaixe aproxima as peças.</p>'+
   '<div id="gt55Anel"><svg viewBox="0 0 216 216" aria-hidden="true">'+
   Array.from({length:12},(_,i)=>'<path d="M108 10v16" stroke="#718195" stroke-width="5" transform="rotate('+(30*i)+' 108 108)"/>').join('')+
   '<path id="gt55Marca" d="M108 7v21" stroke="#86ffb7" stroke-width="16"/><path id="gt55Agulha" d="M108 36l-11 20h22z" fill="white"/></svg><strong id="gt55Alvo" aria-live="polite"></strong></div>'+
   linha(bot('Menos','← Girar'),bot('Mais','Girar →'))+bot('Travar','Travar encaixe','gt55acao'),
   'Montagem livre  /  Sem cronômetro','Travar');
  on('Menos',()=>girar(-1));on('Mais',()=>girar(1));on('Travar',travar);dial()
 }
 const destino=()=>((f.i*3+1)+[4,1,6][f.passos]*(f.i%2?-1:1)+12)%12;
 function girar(d){f.indice=(f.indice+d+12)%12;dial();toque(431,.055)}
 function dial(){
  const n=(destino()-f.indice+12)%12;
  g('Alvo').innerHTML='<small>TRAVA '+(f.passos+1)+'/3</small>'+(n?(n>6?'← ':'→ ')+Math.min(n,12-n):'Travar');
  for(const [k,i] of [['Marca',destino()],['Agulha',f.indice]])g(k).setAttribute('transform','rotate('+(30*i)+' 108 108)');
  g('Travar').disabled=!!n
 }
 function travar(){
  if(f.indice!==destino())return;
  toque(620);f.passos++;if(f.passos<3)return dial();
  f.etapa=1;f.giro=0;perguntar()
 }
 const alvo=()=>[60,75,65][f.marcha]+5*(f.i%2);
 function puxada(){
  f.marcha=f.falhas=f.rpm=f.flash=f.giro=0;f.subir=1;
  tela('puxada',cab()+'<h3>Teste de marchas</h3><p>Troque na faixa verde com Espaço ou no botão. Complete as três trocas para liberar a peça.</p>'+
   '<div id="gt55Leitura"><b id="gt55Marcha"></b><em id="gt55Estado" role="status"></em></div>'+
   '<div id="gt55Faixa"><i id="gt55Janela"></i><b id="gt55Ponteiro"></b></div>'+
   bot('Trocar','Trocar marcha','gt55acao')+'<div id="gt55Ajuste">'+linha(bot('Frear','← Reduzir'),bot('Acelerar','Acelerar →'))+'</div>'+
   bot('Manual','Sem pressa')+'<em>Jogo de ritmo. O marcador não mede grandezas do ensaio.</em>',
   'Ícaro GT  /  Dinamômetro virtual','Trocar');
  on('Trocar',trocar);on('Manual',()=>{f.manual=!f.manual;f.flash=0;painel()});
  on('Frear',()=>mover(-1));on('Acelerar',()=>mover(1));painel()
 }
 function mover(d){if(f.manual){f.rpm=clamp(f.rpm+d*5,0,100);f.flash=0;painel()}}
 const dentro=()=>Math.abs(f.rpm-alvo())<=10;
 function painel(){
  const a=alvo();
  g('Marcha').textContent=(f.marcha+1)+' → '+(f.marcha+2);
  const m=f.flash>0?f.retorno:dentro()?'Troque agora':f.manual?f.rpm<a?'Acelere →':'← Reduza':'Mire o verde';
  if(g('Estado').textContent!==m)g('Estado').textContent=m;
  g('Ajuste').hidden=!f.manual;g('Manual').textContent=f.manual?'Usar ritmo automático':'Ajustar sem pressa';
  g('Janela').style.left=(a-10)+'%';g('Ponteiro').style.left=f.rpm+'%';
  g('Trocar').disabled=f.flash>0
 }
 function trocar(){
  if(f.flash>0)return;
  const ok=dentro();toque(ok?875:136);
  if(ok){if(++f.marcha===3)return premio();f.rpm=10;f.subir=1}
  else f.falhas++;
  f.retorno=ok?'Boa troca!':'Tente novamente';f.flash=.34;painel()
 }
 function premio(){
  const i=f.i,n=1+Number(!f.erros)+Number(!f.falhas);
  nota[i]=Math.max(nota[i],n);itens[i]=true;gravar();f.rpm=0;f.giro=i===2||i===3?.24:-.225;f.ver=itens.slice();
  tela('premio','<small>PEÇA INSTALADA &nbsp; / &nbsp; ÍCARO GT</small><h2>'+pecas[i]+'</h2><h3 class="gt55ouro">'+chip(n)+'</h3><p>Ensaio concluído. '+
    (f.erros?'Acerte as duas perguntas de primeira para ganhar mais uma estrela.':'Duas respostas certas de primeira.')+' '+
    (f.falhas?'Faça as três trocas sem errar para ganhar mais uma estrela.':'Três trocas perfeitas.')+'</p>'+
    bot('Kit','Personalizar o carro','gt55acao')+linha(bot('Revisar','Resolver '+D[i].id),bot('Novo','Próximo ensaio'))+
    bot('Rua','Sair para a cidade')+ativo()+status(),'Ícaro GT  /  Seu kit','Kit');
  on('Kit',catalogo);on('Revisar',()=>sair(D[i].id));on('Rua',()=>sair());
  on('Novo',()=>{f.i=(i+1)%4;inicio()})
 }
 function catalogo(){
  f.ver=itens.slice();f.cor=cores[tom];
  tela('catalogo','<small>PERSONALIZAÇÃO &nbsp; / &nbsp; ÍCARO GT</small><h2>Meu kit</h2>'+
   '<p>Ative suas peças e escolha a cor da iluminação. A pintura e o desempenho continuam iguais na rua.</p>'+
   pecas.map((a,i)=>bot('Peca'+i,'<b>'+pad(i+1)+'</b><span>'+a+'</span><em></em>','gt55item')).join('')+
   '<div id="gt55Cores">'+cores.map((c,i)=>bot('Cor'+i,'<i style="background:#'+c.toString(16).padStart(6,'0')+'"></i>')).join('')+'</div>'+
   linha(bot('Rua','Sair para a cidade','gt55acao'),bot('Lista','Ensaios'))+bot('Foto','Salvar foto do Ícaro')+ativo()+'<div id="gt55Aviso"></div>',
   'Prévia do kit  /  Arraste para girar','Rua');
  on('Rua',()=>sair());on('Lista',inicio);on('Foto',foto);
  for(let i=0;i<4;i++)on('Peca'+i,()=>{if(nota[i]){itens[i]=!itens[i];f.ver=itens.slice();gravar();atualizarKit()}});
  nomes.forEach((n,i)=>{const b=g('Cor'+i);b.title=b.ariaLabel=n;on('Cor'+i,()=>{tom=i;f.cor=cores[i];gravar();atualizarKit()})});
  atualizarKit()
 }
 function atualizarKit(){
  for(let i=0;i<4;i++){
   const b=g('Peca'+i);b.disabled=!nota[i];b.setAttribute('aria-pressed',itens[i]);b.lastChild.textContent=itens[i]?'Ativa':nota[i]?'Inativa':'Ensaio '+pad(i+1)
  }
  nomes.forEach((_,i)=>g('Cor'+i).setAttribute('aria-pressed',tom===i));
  g('Aviso').innerHTML=status()
 }
 function foto(){
  const a=document.createElement('a');
  f.s.atualizar(f,{x:innerWidth/2,y:innerHeight/2,w:innerWidth*.95,h:innerHeight*.95},0);
  try{a.download='Icaro-GT-'+Date.now()+'.jpg';a.href=renderer.domElement.toDataURL('image/jpeg',.96);a.click()}
  finally{f.s.atualizar(f,area(),0)}
 }
 function tecla(e){
  const k=e.code,ok=k==='Enter'||k==='Space',d=k==='ArrowLeft'?-1:k==='ArrowRight'?1:0;
  if(k==='Tab'||ok&&e.target instanceof HTMLButtonElement&&e.target.matches(':focus-visible'))return;
  e.preventDefault();
  if(k==='Escape'){if(!e.repeat)esc();return}
  if(f.pausa)return;
  if(['ArrowDown','ArrowUp','Home','End','PageUp','PageDown'].includes(k)){
   const a=g('P');a.scrollTop+=({ArrowDown:46,ArrowUp:-46,Home:-a.scrollHeight,End:a.scrollHeight,PageDown:a.clientHeight*.78,PageUp:-a.clientHeight*.78})[k];return
  }
  if(d){
   if(f.modo==='inicio')selecionar(f.i+d);
   else if(f.modo==='rotor')girar(d);
   else if(f.modo==='puxada'&&f.manual)mover(d);
   else f.giro+=d*.139;
   return
  }
  if(e.repeat)return;
  if(k==='KeyV'){g('Som').click();return}
  if(f.modo==='prova'){
   const r=['KeyA','KeyB','KeyC','Digit1','Digit2','Digit3'].indexOf(k);if(r>=0)responder(r%3)
  }else if(ok&&f.acao)g(f.acao)?.click()
 }
 function audio(){
  g('Som').innerHTML=icon(muted?'mute':'sound');
  if(!ac||muted||f.pausa){parar();return}
  if(f.som)return;
  const v=ac.createGain();v.gain.value=.001;v.connect(ac.destination);
  const motores=[1,2.011,3.998].map(q=>{
   const o=ac.createOscillator();o.type='triangle';o.frequency.value=52*q;o.connect(v);o.start();return o
  });
  f.som={v,motores};f.ritmo=0;f.batida=0
 }
 function parar(){
  if(!f.som)return;
  f.som.v.gain.setTargetAtTime(0,ac.currentTime,.012);for(const o of f.som.motores)o.stop(ac.currentTime+.07);
  f.som=null
 }
 function toque(h,d=.19,vol=.086){
  if(!f?.som||muted)return;
  const t=ac.currentTime,o=ac.createOscillator(),v=ac.createGain();
  o.type='sine';o.frequency.setValueAtTime(h,t);o.frequency.exponentialRampToValueAtTime(h*.795,t+d);
  v.gain.value=vol;v.gain.exponentialRampToValueAtTime(.0001,t+d);o.connect(v);v.connect(ac.destination);o.start();o.stop(t+d+.01)
 }
 function area(){
  if(!f.alvo){const r=g('V').getBoundingClientRect();f.alvo={x:r.left+r.width/2,y:r.top+r.height/2,w:Math.max(1,r.width),h:Math.max(1,r.height)}}
  return f.alvo
 }
 function quadro(now){
  const dt=clamp((now-last)/1000,0,.08);last=now;
  if(document.hidden||!f||f.pausa&&f.alvo)return;
  if(!f.pausa){
   f.t+=dt;
   const test=f.modo==='puxada';
   if(test){
    f.roda+=dt*(f.rpm*.28+1);
    if(f.flash>0)f.flash=Math.max(0,f.flash-dt);
    else if(!f.manual){
     f.rpm=clamp(f.rpm+f.subir*dt*(41+f.marcha*7+f.i*2),0,100);
     if(f.rpm===100||!f.rpm)f.subir*=-1
    }
    painel()
   }
   if(!muted&&!f.som&&document.hasFocus())audio();
   if(f.som){
    const t=ac.currentTime;
    f.som.v.gain.setTargetAtTime(test?.036:.002,t,.04);
    f.som.motores.forEach((o,i)=>o.frequency.setTargetAtTime((42+f.rpm*1.61)*[1,2.01,4.04][i],t,.057));
    f.ritmo-=dt;
    if(f.ritmo<=0){
     const j=f.batida++%32;f.ritmo+=.154;
     if(j%4===0)toque([82,110,73,98][j>>3],.38,.087);
     if([2,5,6].includes(j%8))toque([329,493,659,440][(j>>1)%4],.186,.026)
    }
   }
  }
  if(camera.aspect!==innerWidth/innerHeight)resize();
  f.s.atualizar(f,area(),dt)
 }
 return {montar,entrar,perto,tecla,suspender,quadro,get ativa(){return !!f}}
})();
