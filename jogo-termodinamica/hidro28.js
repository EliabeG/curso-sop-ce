'use strict';
// Hidrovoo • Costa Clara. Treino editorial, separado da nota das questões.
const hidro28=(()=>{
 const M=propulsao28,save='orla-hidrovoo-1',logo='<svg viewBox="0 0 32 32" aria-hidden="true"><path d="m3 12 13-7 13 7-13-2zM13 14l-3 9m9-9 3 9M2 27q3-4 7-1t7 0 7 0 7-1"/></svg>';
 const n=(x,d=1)=>x.toFixed(d).replace('.',','),f=x=>String(+x.toFixed(5)).replace('.',',');
 const bot=(id,t,cls='')=>'<button id="'+id+'" class="'+cls+'">'+t+'</button>';
 const ligar=(id,fn)=>{if($(id))$(id).onclick=fn},texto=(id,t)=>{if($(id).textContent!==t)$(id).textContent=t};
 const reduz=matchMedia('(prefers-reduced-motion: reduce)');
 const melhor=[0,0,0],nSeg=ticks=>n(ticks/120,2);
 let drone=null,duelar=false;
 const contador=()=>[0,1,2].reduce((s,i)=>s+Number(vitorias[i]>0),0);
 const vel=V(),olho=V(),alvo=V(),nave=V(),perp=V(),eixo=V(0,1,0);
 let antes=null,fase='',anterior='',tempo=0,cenaTempo=0,relogio=0,resto=0,distante=false;
 let c,p,astro,pista,agua,show,guia=true,idx=0,opcao=null,resp=null,selecionado=0,subida=0;
 let recordes=[0,0,0],vitorias=[0,0,0],luz=true,local=true,streak=0;
 function montar(){
  try{
   const r=JSON.parse(localStorage.getItem(save)||'{}');
   for(let i=0;i<3;i++){
    const a=r?.vitorias?.[i],b=r?.recordes?.[i];
    if(Number.isInteger(a)&&a>0&&a<=1e7&&Number.isInteger(b)&&b>=0&&b<=M.prova(i).arcos.length*650+1145){recordes[i]=b;vitorias[i]=a;
     const t=r?.melhor?.[i];
     if(Number.isSafeInteger(t)&&t>=[2372,3156,3548][i]&&t<1e8)melhor[i]=t
    }
   }
   luz=r?.luz!==false;guia=r?.guia!==false
  }catch{local=false}
  ligar('goHidro28',()=>{iniciar();entrar()});ligar('hSom',()=>{som();icones()});
  ligar('hPausa',pausa);ligar('hLuz',hora);ligar('hCam',cameraHidro);ligar('hFechar',()=>fase==='menu'?sair():pausa())
 }
 function salvar(){
  try{localStorage.setItem(save,JSON.stringify({recordes,vitorias,luz,guia,melhor}));local=true}catch{local=false}
 }
 function faixa(){return '<button id="sHidro28">'+logo+'<b>Hidrovoo</b><span>'+contador()+' / 3 circuitos</span><kbd>B</kbd>'+icon('right')+'</button>'}
 function construir(){
  if(astro)return;
  const inicial=seed;
  try{
   astro=hidronauta28.criar();pista=arena28.criar();agua=jatos28.criar();
   scene.add(astro.raiz,agua.raiz,pista.raiz,pista.apoio);
   astro.raiz.visible=agua.raiz.visible=pista.raiz.visible=pista.apoio.visible=false
  }finally{seed=inicial}
 }
 function entrar(){
  if(antes||!plantao.livreNaFeira()||altitude23.ativa||usinaVentos.ativa||raliSol.ativa)return;
  if(panel.open)fechar();
  construir();
  antes={t:elapsed,noite,mode,fov:camera.fov,aspect:camera.aspect,zoom:camera.zoom,pos:camera.position.clone(),giro:camera.quaternion.clone(),
   zona:zona.visible,setas:arrows.map(o=>o.visible),vidro:$('glass').hidden};
  $('hud').inert=true;$('hud').hidden=true;$('glass').hidden=true;$('nitroFX').style.opacity=0;
  $('notice').hidden=true;zona.visible=false;arrows.forEach(o=>o.visible=false);cabineOrla.atualizar(false,0);
  volta27.limparGuia();limpar();silenciar();
  $('h28').hidden=false;document.body.classList.add('hidro28');
  astro.raiz.visible=pista.raiz.visible=agua.raiz.visible=true;
  distante=duelar=false;camera.zoom=1;tempo=0;paused=false;last=performance.now();
  idx=vitorias.findIndex(q=>!q);if(idx<0)idx=0;
  menu()
 }
 function sair(para='rua'){
  if(!antes)return;
  const a=antes;antes=null;fase='';limpar();silenciar();agua.limpar();if(drone)drone.raiz.visible=false;
  if(show)show.raiz.visible=false;
  astro.raiz.visible=pista.raiz.visible=agua.raiz.visible=pista.apoio.visible=false;
  $('h28').hidden=true;$('hCartao').replaceChildren();document.body.classList.remove('hidro28');
  $('hud').inert=false;$('hud').hidden=false;$('glass').hidden=a.vidro;
  if(noite!==a.noite)mudarLuz();
  baiaEspelho.fim();if(camera.view?.enabled)camera.clearViewOffset();camera.zoom=a.zoom;camera.fov=a.aspect===camera.aspect?a.fov:camera.aspect<1?72:57;
  camera.position.copy(a.pos);camera.quaternion.copy(a.giro);camera.updateProjectionMatrix();
  zona.visible=a.zona;arrows.forEach((o,i)=>o.visible=a.setas[i]);mode=a.mode;icons();
  paused=false;last=performance.now();lastHud=-1;hud();
  if(para==='plantao')plantao.central();
  if(para==='questao')plantao.visitarAtlas(c.id,'questao')
 }
 function icones(){
  $('hSom').innerHTML=icon(muted?'mute':'sound');$('hLuz').innerHTML=icon(noite?'moon':'sun');
  $('hCam').hidden=!['voo','menu','fim'].includes(fase);
  $('hPausa').hidden=fase!=='voo';
  $('hFechar').hidden=fase==='voo';
  $('hFechar').title=fase==='menu'?'Voltar à rua':'Voltar';
  $('hFechar').ariaLabel=$('hFechar').title
 }
 function hora(){mudarLuz();baiaEspelho.fim();icones()}
 function cameraHidro(){distante=!distante;baiaEspelho.fim()}
 function tela(nome,html=''){
  const box=$('hCartao');
  limpar();fase=nome;cenaTempo=0;resto=0;$('h28').dataset.fase=fase;
  $('hNivel').hidden=$('hFita').hidden=nome!=='bomba';$('hLive').hidden=nome!=='voo';
  box.hidden=!html;box.innerHTML=html;box.scrollTop=0;
  if(html)box.focus({preventScroll:true});
  if(document.activeElement instanceof HTMLButtonElement)document.activeElement.blur();
  icones()
 }
 const rotulo=t=>'<div class="hTag">'+logo+' '+t+'</div>';
 const falha=()=>local?'':'<p class="hErro">O navegador não permitiu salvar. Progresso apenas nesta sessão.</p>';
 function escolher(i){
  idx=i;c=M.prova(i,vitorias[i]);p=M.largada(c,guia);
  pista.preparar(c.arcos);agua.limpar();baiaEspelho.fim();
  relogio=0;streak=0;opcao=resp=null;subida=0
 }
 function menu(){
  escolher(idx);
  tela('menu',rotulo('COSTA CLARA &nbsp; / &nbsp; E1')+
   '<h2>HIDRO<span>VOO</span></h2><p>Voe pelos arcos da baía. Depois do segundo, ajuste a potência da bomba para alcançar o terceiro.</p>'+
   '<div id="hRotas">'+[0,1,2].map(i=>{
    const r=M.prova(i,vitorias[i]);
    return '<button data-hrota="'+i+'" aria-pressed="'+(i===idx)+'"><i>0'+(i+1)+'</i><span><b>'+r.nome+'</b><small>'+r.tema+'</small></span><em>'+(vitorias[i]?'★ '+recordes[i]:r.arcos.length+' arcos')+'</em></button>'
   }).join('')+'</div>'+
   '<div class="hLin">'+bot('hAjuda',guia?'Assistência ligada':'Controle manual','hLink')+bot('hInfo','Como voar','hLink')+'</div>'+
   '<p class="hDica">'+(guia?'Segure W para subir e S para descer. O piloto cuida da direção lateral.':'A e D para os lados. W sobe e S desce. Solte para estabilizar a altura.')+'</p>'+
   (contador()?faixaDuelo():'')+
   bot('hIniciar','Decolar <kbd>E</kbd> '+icon('right'),'hOk')+
   '<div class="hLin">'+bot('hRua','Voltar à rua')+bot('hK','Plantão SOP-CE')+'</div>'+
   (contador()?bot('hFesta','Show noturno na orla · '+(luz?'Ligado':'Desligado'),'hLink'):'')+falha());
  for(const b of document.querySelectorAll('[data-hrota]'))b.onclick=()=>{if(fase!=='menu')return;idx=+b.dataset.hrota;menu();$('hRotas').children[idx].focus({preventScroll:true})};
  ligar('hDuelo',()=>{duelar=!duelar;menu();$('hDuelo').scrollIntoView({block:'nearest'})});
  if($('hDuelo'))$('hDuelo').setAttribute('aria-pressed',String(duelar));
  $('hAjuda').setAttribute('aria-pressed',String(guia));
  ligar('hAjuda',()=>{guia=!guia;salvar();menu()});ligar('hIniciar',largar);
  ligar('hInfo',instrucoes);ligar('hRua',()=>sair());ligar('hK',()=>sair('plantao'));ligar('hFesta',()=>{luz=!luz;salvar();menu()})
 }
 function instrucoes(){
  tela('info',rotulo('CLUBE DA BAÍA')+'<h3>Como voar</h3>'+
   '<p>Você avança automaticamente. Regule a altura dos bicos acima da água com W e S ou ↑ e ↓. A e D ou ← e → movem a prancha para os lados.</p>'+
   '<p>Com assistência, segure a direção pedida até alinhar. A prancha nivela na altura do alvo. Solte A e D para centralizar. No manual, antecipe a frenagem e ajuste os dois eixos.</p>'+
   '<p>Segure Shift para ganhar velocidade ou espaço para reduzir. C muda a câmera, L alterna o horário e Esc pausa. No toque, use os botões da tela.</p>'+
   '<p>Ganhe 500 por arco, mais 150 no centro, 500 por acertar a potência de primeira e 450 no manual. O turbo vale 8 por segundo, até 195. Perca 200 por arco perdido e 80 por tentativa incorreta. O mínimo é zero.</p><p>Para ouro, complete sem errar. Até dois erros dão prata. Concluir com mais erros vale bronze. O primeiro circuito libera a festa de luzes e um duelo contra o relógio do drone.</p>'+
   '<p>Esporte fictício. A animação do voo é recreativa. A questão usa um modelo estacionário em separado e fica fora da nota.</p>'+bot('hVoltar','Escolher percurso','hOk'));
  ligar('hVoltar',menu)
 }
 function largar(){
  if(fase!=='menu'&&fase!=='fim')return;
  escolher(idx);voo();bip(true)
 }
 function voo(){
  if(show)show.raiz.visible=false;
  agua.limpar();tela('voo');
  $('hAros').innerHTML=c.arcos.map((a,i)=>'<i></i>').join('');
  $('hContra').hidden=!duelar;
  texto('hTitulo',c.nome.toUpperCase()+'   /   '+(guia?'ASSISTIDO':'MANUAL'));
  $('hPontos').hidden=true;relogio=0;
  painel()
 }
 function repor(){
  M.alinhar(p,c,p.k===2);voo()
 }
 function somar(msg){
  texto('hPontos',msg);$('hPontos').hidden=false;relogio=tempo+1.32;
  if(!muted&&ac)nota(banda.pads,ac.currentTime,440*2**((p.k%8)/7),880,.09,.38,'sine',.023)
 }
 function voar(dt){
  const lado=Number(teclaAtiva('KeyD','ArrowRight'))-Number(teclaAtiva('KeyA','ArrowLeft'));
  const subir=Number(teclaAtiva('KeyW','ArrowUp'))-Number(teclaAtiva('KeyS','ArrowDown'));
  const modo=keys.has('Space')?-1:teclaAtiva('ShiftLeft','ShiftRight')?1:0;
  resto+=dt;
  while(resto+1e-10>=M.salto){
   resto-=M.salto;
   const r=M.passo(p,c,lado,subir,modo);
   if(!r)continue;
   if(r==='fora'){
    const {ex,ey}=p.desvio;
    const dica=Math.abs(ex)>Math.abs(ey)?(ex>0?'Vá mais à esquerda':'Vá mais à direita'):(ey>0?'Passe mais baixo':'Passe mais alto');
    streak=0;efeito('erro');tela('fora','<div class="hTag">NOVA TENTATIVA &nbsp; · &nbsp; −200</div><h3>'+dica+'</h3><p>Retornando ao arco '+(p.k+1)+'</p>');return
   }
   pista.acerto(p.k-1);streak++;
   if(r==='bomba'){estacao();return}
   if(r==='fim'){terminar();return}
   const centro=p.desvio.d<=.85;
   somar((centro?'No centro   +650':'Arco   +500')+(streak>1?'   ·   '+streak+' seguidos':''))
  }
  painel()
 }
 function teclaAtiva(a,b){return keys.has(a)||keys.has(b)}
 function painel(){
  const a=c.arcos[p.k];if(!a)return;
  if(duelar){
   const j=M.duelo(c,p);texto('hContra','Falcão 07   '+nSeg(j.n)+' / '+nSeg(j.meta)+' s');
   $('hContra').classList.toggle('atras',p.z>j.z||j.n>=j.meta)
  }
  const x=a.x-p.x,dh=a.h-p.h,subir=dh>.65,descer=dh<-.65,lat=Math.abs(x)>1.1;
  texto('hPortao','Arco '+(p.k+1)+' / '+c.arcos.length);
  texto('hDist',Math.ceil(p.z-a.z)+' m');
  const dica=subir?'↑ Suba':descer?'↓ Desça':'Mantenha';
  texto('hAcao',dica+(!guia&&lat?(x>0?'  →':'  ←'):''));
  texto('hAlvo','Alvo '+f(a.h)+' m');
  texto('hAlt',n(p.h)+' m');texto('hVel',Math.round(-p.vz*3.6)+' km/h');
  texto('hJato','Jato '+n(p.u)+' m/s');
  $('hGuia').classList.toggle('alinhado',!subir&&!descer&&!lat);
  $('hBarra').style.width=(p.h/22*100)+'%';$('hSeta').style.left=(a.h/22*100)+'%';
  if(relogio&&tempo>=relogio)$('hPontos').hidden=true;
  for(const [i,q] of Array.from($('hAros').children).entries())q.className=i<p.k?'foi':i===p.k?'vez':'';
 }
 function estacao(){
  p.vx=p.vy=p.vz=0;p.h=c.arcos[1].h;p.z-=4;p.lado=p.frente=0;subida=p.h;opcao=resp=null;
  agua.limpar();bip(true);
  const obs=c.i===2?'Na entrada, pressão manométrica de 60 kPa e densidade de 1 000 kg/m³.':'Entrada à pressão atmosférica.';
  tela('bomba',rotulo('SOP-CE &nbsp; / &nbsp; BALANÇO DE ENERGIA')+
   '<h3>Potência no eixo</h3><p>Os bicos precisam atingir <b>'+c.h+' m</b> acima da água no arco 3. Qual potência mantém os jatos na velocidade indicada?</p>'+
   '<div class="hDados"><span>Vazão total <b>'+c.m+' kg/s</b></span><span>Saída <b>'+c.u+' m/s</b></span><span>Rendimento <b>'+f(c.eta*100)+'%</b></span><span>Perda na linha <b>'+c.perda+' J/kg</b></span></div>'+
   '<p class="hMiudo">Regime permanente. Água incompressível. Entrada no nível do mar com velocidade desprezível. '+obs+' Saída livre ao ar. Use g = 10 m/s². O rendimento é o da bomba.</p>'+
   '<div id="hEscolhas">'+c.opcoes.map((a,i)=>'<button data-hkw="'+i+'"><i>'+(i+1)+'</i>'+f(a.valor)+' kW</button>').join('')+'</div>'+
   '<div id="hFeedback" aria-live="polite">Acione uma potência para testar a altura de equilíbrio.</div>'+
   '<details id="hFormula"><summary>Consultar a relação</summary><p>Potência no eixo (W) = vazão mássica × (u²/2 + gH + perda − p/ρ) / rendimento.</p><p>Use p manométrica em Pa na entrada, H em m e rendimento em fração. Divida por 1 000 para obter kW. A pressão disponível reduz o trabalho necessário.</p></details>'+
   bot('hSeguir','Voltar à pista <kbd>E</kbd> '+icon('right'),'hOk'));
  $('hSeguir').hidden=true;
  for(const b of $('hEscolhas').children)b.onclick=()=>testar(+b.dataset.hkw);
  ligar('hSeguir',continuar);regular(0)
 }
 function testar(i){
  if(fase!=='bomba'||resp?.ok||!c.opcoes[i])return;
  const b=$('hEscolhas').children[i];if(b.disabled)return;
  opcao=i;resp=M.conferir(c,c.opcoes[i].valor);
  b.classList.add(resp.ok?'certo':'errado');b.disabled=true;
  const info=$('hFeedback');
  if(resp.ok){
   p.ajustado=true;
   info.innerHTML='<b>Altura certa · '+c.h+' m</b> '+(p.falhas?'':' +500 pontos.')+
    (c.p?'<div>Pressão de entrada · 60 000 Pa / (1 000 kg/m³) = 60 J/kg.</div>':'')+
    '<div>Energia por kg = '+f(c.ec)+' + '+f(c.ep)+' + '+c.perda+' − '+c.p+' = '+f(c.bomba)+' J/kg.</div>'+
    '<div>Potência no eixo = '+c.m+' × '+f(c.bomba)+' / ('+f(c.eta)+' × 1 000) = '+f(c.kw)+' kW.</div>';
   info.className='certo';$('hSeguir').hidden=false;
   for(const o of $('hEscolhas').children)o.disabled=true;
   $('hSeguir').focus({preventScroll:true});$('hFormula').open=false;
   bip(true)
  }else{
   p.falhas++;info.className='errado';info.textContent=(resp.h<=0?'O cálculo dá '+f(resp.h)+' m. Sem sustentação acima da água. A animação para junto à superfície.':'Equilíbrio calculado em '+f(resp.h)+' m.')+' '+resp.texto+' Tente outra potência.';
   efeito('erro')
  }
  info.scrollIntoView({block:'nearest'});
  if(resp.ok)$('hSeguir').scrollIntoView({block:'nearest'})
 }
 function regular(dt){
  const destino=clamp(resp?.h??p.h,.26,30);
  subida+=clamp(destino-subida,-dt*8,dt*8);
  texto('hNivel',resp?(resp.h<0?'Sem sustentação':('Equilíbrio   '+f(resp.h)+' m'))+'   /   Meta '+c.h+' m':'Início   '+f(p.h)+' m   /   Meta '+c.h+' m');
  texto('hMarca',c.h+' m')
 }
 function continuar(){
  if(fase!=='bomba'||!resp?.ok)return;
  M.alinhar(p,c,true);voo();somar('Bomba ajustada   ·   '+f(c.kw)+' kW')
 }
 function terminar(){
  p.z-=3;selecionado=M.pontos(p);p.vx=p.vz=p.vy=0;
  if(duelar){const {n}=M.duelo(c,p);melhor[idx]=Math.min(n,melhor[idx]||n)}
  recordes[idx]=Math.max(selecionado,recordes[idx]);
  vitorias[idx]=Math.min(1e7,vitorias[idx]+1);salvar();
  tela('fim');if(!noite)hora();bip(true);agua.limpar()
 }
 function placar(){
  const q=plantao.fotoAtlas().itens.find(a=>a.id===c.id);
  const medalha=!p.erros&&!p.falhas?'Ouro':p.erros+p.falhas<3?'Prata':'Bronze';
  const msg=contador()===3?'Os três circuitos foram concluídos!':contador()+' de 3 circuitos concluídos.';
  tela('fim',rotulo('HIDROVOO &nbsp; / &nbsp; '+c.nome.toUpperCase())+
   '<h2>'+medalha.toUpperCase()+'<span>!</span></h2><p>'+msg+' '+(luz?'Veja o show de luzes na cidade à noite.':'Ative o show noturno no menu do Hidrovoo.')+'</p>'+
   '<div class="hDados"><span>Pontos <b>'+selecionado+'</b></span><span>Recorde <b>'+recordes[idx]+'</b></span><span>Centros <b>'+p.centros+' / '+c.arcos.length+'</b></span><span>Em voo <b>'+n(p.tempo)+' s</b></span></div>'+
   '<p class="hDica">Bomba a '+f(c.kw)+' kW · '+(p.falhas+1)+' tentativa'+(p.falhas?'s':'')+'. Arcos perdidos · '+p.erros+'.</p>'+
   (duelar?fimDuelo():'')+
   (q&&!q.reservada?bot('hQuestao',q.id+' · '+q.titulo+' '+icon('right'),'hOk'):'<p>Questão da prova rápida reservada.</p>')+
   (!duelar?bot('hDesafio','Novo · Desafiar Falcão 07','hDuelo'):'')+
   bot('hProxima','Próximo circuito · '+M.prova((idx+1)%3).nome,'hSec')+
   '<div class="hLin">'+bot('hRepetir','Jogar de novo')+bot('hCidade','Voltar à rua')+'</div>'+falha());
  ligar('hDesafio',()=>{duelar=true;menu()});ligar('hQuestao',()=>sair('questao'));ligar('hCidade',()=>sair());ligar('hRepetir',largar);ligar('hProxima',()=>{idx=(idx+1)%3;menu()})
 }
 function pausa(){
  if(!antes||paused)return;
  if(fase==='info'||fase==='fim'){menu();return}
  if(fase==='menu'){sair();return}
  abrir('HIDROVOO  /  '+c.nome,'Voo em pausa',
   '<p>W ou ↑ sobe, S ou ↓ desce. A e D desviam. Espaço reduz a velocidade e Shift acelera. Com assistência, segure a direção indicada até a prancha estabilizar no alvo. No teclado, use 1 a 4 para escolher a potência.</p>'+
   '<div class="row">'+bot('hEncerrar','Voltar à rua','secondary')+bot('hRetorno','Circuitos','secondary')+bot('hRetomar','Continuar','primary')+'</div>','sop');
  ligar('hRetomar',fechar);ligar('hEncerrar',()=>{fechar();sair()});
  ligar('hRetorno',()=>{fechar();menu()})
 }
 function tecla(e){
  const k=e.code;
  if(k==='Tab'||((k==='Space'||k==='Enter'||k==='NumpadEnter')&&e.target.matches?.('button:focus-visible,summary:focus-visible')))return;
  if(k==='Escape'){e.preventDefault();if(!e.repeat)pausa();return}
  if(fase==='voo'&&['KeyW','KeyA','KeyS','KeyD','ArrowUp','ArrowDown','ArrowLeft','ArrowRight','Space','ShiftLeft','ShiftRight'].includes(k)){
   e.preventDefault();keys.add(k);return
  }
  if(e.repeat)return;
  if(k==='KeyL')hora();
  if(k==='KeyV')$('hSom').click();
  if(k==='KeyC'&&!$('hCam').hidden)cameraHidro();
  if(fase==='bomba'&&/^(Digit|Numpad)[1-4]$/.test(k))testar(+k.slice(-1)-1);
  if(k==='KeyE'||k==='Enter'||k==='NumpadEnter'){
   e.preventDefault();
   if(fase==='menu')largar();else if(fase==='bomba')continuar()
  }
 }
 function render(dt){
  if(camera.view?.enabled)camera.clearViewOffset();
  const reduzir=reduz.matches,voando=fase==='voo'||fase==='fora',base=p.h+M.mar,estreito=innerWidth<720&&innerHeight>=innerWidth;
  let x=p.x,y=base,z=p.z,vx=p.vx,vz=p.vz,vy=p.vy,u=p.u;
  if(!voando){
   const q=fase==='bomba'?subida:fase==='fim'?4.8:3.3;
   y=M.mar+q+(reduzir||fase==='bomba'?0:.14*Math.sin(tempo*1.75));vx=vy=vz=0;u=c.u;
  }
  const a=astro.raiz;
  a.position.set(x,y,z);a.rotation.set(voando?-p.frente:0,voando?-p.vx*.04:fase==='bomba'?-1.2:-.68,voando?-p.lado:0,'YXZ');a.updateMatrixWorld();
  vel.set(vx,vy,vz);
  astro.animar(tempo,-vz/16,vx/5,u/32,vy,noite,reduzir);
  agua.atualizar(tempo,dt,astro.jatos,vel,u/32,noite,eco,reduzir,u);
  pista.atualizar(tempo,dt,p.k,noite,eco,reduzir);
  adversario(voando);
  const ar=camera.aspect;
  if(voando){
   const d=distante?10.6:6.25,h=distante?4.6:1.99;
   const obj=c.arcos[Math.min(p.k,c.arcos.length-1)];
   const incl=clamp((obj.h-y+M.mar)*.1,-.65,.65);
   enquadrar(x,y+h+1.1,z+d,x,y+1.5+incl,z-3.2,estreito?76:distante?60:64);
  }else{
   lateral(x,y,z,estreito,reduzir)
  }
  desenhar(dt)
 }
 function adversario(voando){
  if(!duelar||(!voando&&fase!=='menu'&&fase!=='fim')){if(drone)drone.raiz.visible=false;return}
  if(!drone){drone=falcao28.criar();scene.add(drone.raiz)}
  const a=M.duelo(c,p),m=drone.raiz;
  const d=Math.hypot(a.x-p.x,a.z-p.z,a.h-p.h-1);
  m.visible=!voando||d>2;
  if(voando)m.position.set(a.x,a.h+M.mar,a.z);
  else{
   const dir=distante?1.10:fase==='fim'?1.64:1.92;
   m.position.set(p.x-1.78*Math.cos(dir)-.45*Math.sin(dir),M.mar+(fase==='menu'?4.66:6.18)+(reduz.matches?0:.09*Math.cos(tempo*2)),p.z+1.78*Math.sin(dir)-.45*Math.cos(dir))
  }
  m.rotation.set(voando?-.12:0,voando?0:1.19,reduz.matches?0:Math.sin(tempo*1.7)*.057);
  drone.animar(tempo,voando?a.v:0,noite,reduz.matches)
 }
 function faixaDuelo(){
  const {meta}=M.duelo(c,p);
  return bot('hDuelo',duelar?'Falcão 07   ·   Supere '+nSeg(meta)+' s':'Disputar com Falcão 07','hDuelo'+(duelar?' ligado':''))+
   (duelar?'<p class="hMiudo">Use o turbo para vencer o tempo do drone. O relógio para durante o cálculo. A saída da estação é 5 m após o segundo arco. '+(melhor[idx]?'Seu melhor tempo · '+nSeg(melhor[idx])+' s.':'')+'</p>':'')
 }
 function fimDuelo(){
  const {meta,n,ganhou}=M.duelo(c,p);
  return '<div class="hRival">'+(ganhou?'Vitória sobre o Falcão 07':n===meta?'Empate com o Falcão 07':'Falcão 07 venceu')+'<small>Você '+nSeg(n)+' s &nbsp; / &nbsp; Drone '+nSeg(meta)+' s</small></div>'
 }
 function lateral(x,y,z,estreito,reduzir){
  const bomba=fase==='bomba',posto=fase==='fim',card=$('hCartao');
  const ang=(bomba?1.28:distante?1.1:posto?1.64:1.92)+(reduzir||bomba?0:.19*Math.sin(tempo*.28));
  const topo=estreito?innerHeight-card.offsetHeight:innerHeight;
  const fov=estreito?68:52,rad=Math.tan(fov*Math.PI/360);
  const disponivel=estreito?Math.max(.105,(topo-55)/innerHeight):bomba?Math.max(.39,(innerHeight-144)/innerHeight):1;
  const cota=Math.max(c.h+1,subida);
  const d=bomba?Math.max(10,(cota+6)/(2*rad*disponivel)):
   estreito?Math.max(5.7,(distante?6.1:3.1)/(2*rad*disponivel)):
   (distante?10.2:5.48)*(camera.aspect<1.45?1.16:1);
  const fy=bomba?M.mar+cota*.5+.85:y+(estreito?.91:1.01);
  const altura=bomba?fy+d*.16:posto?y+.76:y+clamp(1.54+y*.18,.9,4.8);
  const corr=estreito||card.hidden?0:Math.min(innerWidth*.48,card.offsetWidth+card.offsetLeft)/innerHeight*d*rad;
  const tx=x-Math.cos(ang)*corr,tz=z+Math.sin(ang)*corr;
  enquadrar(tx+Math.sin(ang)*d,Math.max(.42,altura),tz+Math.cos(ang)*d,tx,fy,tz,fov);
  if(estreito&&!card.hidden)camera.setViewOffset(innerWidth,innerHeight,0,(innerHeight-topo-34)*.5,innerWidth,innerHeight);
  if(!bomba)return;
  camera.updateMatrixWorld();
  const ponto=h=>{
   alvo.set(x,M.mar+h,z).project(camera);
   return Math.round((1-alvo.y)*innerHeight*.5)
  };
  const y0=ponto(0),ym=ponto(c.h),ya=ponto(subida);
  const fita=$('hFita');
  fita.style.left=Math.min(innerWidth-85,(alvo.x+1)*innerWidth*.5+(estreito?28:innerWidth*.061))+'px';
  fita.style.top=ym+'px';fita.style.height=(y0-ym)+'px';
  $('hMedida').style.height=Math.max(0,y0-ya)+'px'
 }
 function enquadrar(x,y,z,a,b,d,fov){
  if(camera.fov!==fov){camera.fov=fov;camera.updateProjectionMatrix()}
  camera.position.set(x,y,z);camera.lookAt(a,b,d)
 }
 function desenhar(dt){
  const t=antes.t+tempo;
  atualizarMundo(t);climaOrla.atualizar(dt,t);
  if(show)show.raiz.visible=fase==='fim';
  if(fase==='fim')festa(tempo,true);
  baiaEspelho.desenhar(t);opticaOrla.render()
 }
 function somJato(){
  if(!ac||muted)return;
  tocar();const t=ac.currentTime,n=fase==='voo'?clamp(p.u/26,.15,1):.26;
  const canal=(p,v)=>p.setTargetAtTime(v,t,.08);
  canal(banda.vento.gain,.047+.16*n);canal(banda.pneus.gain,.03+.04*n);
  canal(banda.ventilador.gain,.067*n);canal(volume.gain,.018+.014*n);canal(motor.frequency,39+55*n);
  canal(motor.extra.frequency,71+62*n)
 }
 function quadro(dt){
  if(!antes)return;
  tempo+=dt;cenaTempo+=dt;
  if(fase==='voo')voar(dt);
  if(fase==='bomba')regular(dt);
  if(fase==='fora'&&cenaTempo>=1.35)repor();
  if(fase==='fim'&&cenaTempo>=1.3&&$('hCartao').hidden)placar();
  render(dt);somJato()
 }
 function festa(t,podio=false){
  if(!show){show=show28.criar();scene.add(show.raiz)}
  show.raiz.visible=true;show.atualizar(t,podio,contador(),eco,reduz.matches,p?.z||0)
 }
 function cidade(t){
  if(!contador()||antes)return;
  const ok=volta27.trilha()&&!intro&&!showroom&&!paused;
  if(ok&&luz&&noite)festa(t);else if(show)show.raiz.visible=false;
  if(pista){pista.apoio.visible=ok;if(ok)pista.lembranca(t,noite,reduz.matches)}
 }
 function ocultar(){if(!antes){if(pista)pista.apoio.visible=false;if(show)show.raiz.visible=false}}
 return {faixa,entrar,montar,quadro,tecla,pausa,cidade,ocultar,get ativo(){return !!antes},
  get estado(){return {duelar,melhor:melhor.slice(),fase,c,p:{...p},guia,idx,opcao,resp,subida,recordes:recordes.slice(),vitorias:vitorias.slice(),local,luz,tempo,cenaTempo}}}
})();
