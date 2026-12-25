'use strict';
// Forró da Orla. Calibração e ritmo são avaliados separadamente da questão do Plantão.
const forro41=(()=>{
 const M=ritmo41,musicas=M.faixas,chave='orla.forro41.1',bot=id=>$('f41'+id);
 const nomes=['Zabumba','Sanfona','Triângulo'],cores=musicas.map(m=>m.cor);
 const tempo=()=>performance.now()*.001;
 let f=null,memoria=true;
 const dados=musicas.map(()=>({melhor:0,estrelas:0,volta:0}));
 try{
  const arr=JSON.parse(localStorage.getItem(chave)||'[]');
  for(const [i,a] of dados.entries())for(const [k,max] of [['melhor',20000],['estrelas',3],['volta',999999]]){
   const n=arr?.[i]?.[k];if(Number.isInteger(n)&&n>=0&&n<=max)a[k]=n
  }
 }catch{memoria=false}
 const feitas=()=>dados.filter(a=>a.estrelas).length;
 const estrelas=n=>'★'.repeat(n)+'☆'.repeat(3-n);
 const livre=()=>!plantao.emProva&&!roteiro25.dados().atual();
 const disponivel=()=>!f&&plantao.livreNaFeira()&&!jato38.ativa&&!neve39.ativa&&!viagem40.ativa&&!teleferico36.ativa&&!elevatoria35.ativa&&!brigada33.ativa&&!hidro28.ativo&&!altitude23.ativa&&!usinaVentos.ativa&&!central30.ativa&&!raliSol.ativa;
 function perto(){
  return walking&&!plantao.destino()&&!postalOrla.destino()&&disponivel()&&Math.hypot(player.x-14.25,player.z-154.64)<3.25
 }
 const faixa=()=>'<button id="sForro41">'+icon('sound')+'<b>Forró da Orla</b><span>'+feitas()+' / 3 músicas</span><kbd>F8</kbd></button>';
 function montar(){
  rua41.decorar();
  $('goForro41').onclick=()=>{iniciar();entrar()}
 }
 function entrar(i=-1){
  if(!disponivel())return;
  if(!livre()){
   if(plantao.emProva)return plantao.resumirProva();
   return atlas25.abrirMapa(0,'turnos')
  }
  if(panel.open)fechar();
  fecharCena();limpar();silenciar();
  const oculta=[...traffic.map(o=>o.car),carro,avatar.root,zona,...arrows].filter(o=>o.visible);
  f={oculta,hud:$('hud').hidden,glass:$('glass').hidden,nitro:$('nitroFX').style.opacity,pos:camera.position.clone(),giro:camera.quaternion.clone(),fov:camera.fov,zoom:camera.zoom,
   noite,t:0,vista:0,modo:'capa',parado:false,lento:false,mini:false,eco:0,notas:[0,0,0]};
  if(!noite)mudarLuz();
  oculta.forEach(o=>o.visible=false);volta27.limparGuia();hidro28.ocultar();cabineOrla.atualizar(false,0);
  $('hud').hidden=$('glass').hidden=$('notice').hidden=true;$('nitroFX').style.opacity='0';camera.zoom=1;
  rua41.entrar();interfaceShow();inicio(i>=0?i:Math.max(0,dados.findIndex(a=>!a.estrelas)));
  last=performance.now();quadro(0);$('f41').focus({preventScroll:true})
 }
 function sair(acao){
  if(!f)return;
  const a=f;f=null;
  xote41.calar();silenciar();limpar();rua41.sair();
  if(a.noite!==noite)mudarLuz();
  if(camera.view?.enabled)camera.clearViewOffset();
  camera.position.copy(a.pos);camera.quaternion.copy(a.giro);camera.fov=a.fov;camera.zoom=a.zoom;camera.updateProjectionMatrix();
  $('f41').hidden=true;$('f41').replaceChildren();
  $('hud').hidden=a.hud;$('glass').hidden=a.glass;$('nitroFX').style.opacity=a.nitro;
  a.oculta.forEach(o=>o.visible=true);rua41.cidade(elapsed,feitas());
  last=performance.now();lastHud=-1;icons();hud();
  if(acao==='garagem'){garagem();document.querySelector('#paints [title="Fogueira"]')?.click()}
  if(acao==='exercicio'){
   if(plantao.emProva)return plantao.resumirProva();
   if(!livre())return atlas25.abrirMapa(0,'turnos');
   const id=musicas[a.i].id;
   if(plantao.bloqueadaLuz(id))return plantao.central();
   plantao.visitarAtlas(id,'questao')
  }
 }
 const on=(k,acao)=>{bot(k).onclick=acao};
 const b=(id,nome,cls='')=>'<button id="f41'+id+'" type="button" class="'+cls+'">'+nome+'</button>';
 function interfaceShow(){
  $('f41').hidden=false;
  $('f41').innerHTML=`
   <div id="f41Topo">
    <b><i>FORRÓ</i> DA ORLA</b>
    <div id="f41Botoes">
     <button id="f41Ocultar" aria-label="Recolher a ficha" title="Recolher [H]"></button>
     <button id="f41Sol" aria-label="Alternar dia e noite" title="Dia e noite [L]"></button>
     <button id="f41Som" aria-label="Alternar som" title="Som [V]"></button>
     <button id="f41Visao" aria-label="Trocar câmera" title="Câmera [C]"></button>
     <button id="f41Pausa" aria-label="Pausar" title="Pausar [Esc]">Ⅱ</button>
     <button id="f41Sair" aria-label="Voltar à rua" title="Voltar à rua"></button>
    </div>
   </div>
   <div id="f41Ficha" tabindex="0"></div>
   <div id="f41Jogo" hidden>
    <div id="f41Banda"><div id="f41Faixa"></div><div id="f41Pontos"></div></div>
    <div id="f41Trilha"><div id="f41Marcador"></div></div>
    <div id="f41Retorno" role="status"></div>
    <div id="f41Pads"></div>
   </div>
   <div id="f41Parado" hidden>
    <div><h2>Intervalo</h2><p id="f41Instrucao"></p>
     <button id="f41Retomar" class="prim41">Continuar</button>
     <button id="f41Inicio">Escolher música</button>
     <button id="f41Rua">Voltar à rua</button>
    </div>
   </div>`;
  bot('Sair').innerHTML=icon('close');
  on('Pausa',suspender);on('Retomar',retomar);
  on('Inicio',()=>{f.parado=false;limpar();inicio(f.i)});
  on('Rua',()=>sair());on('Sair',()=>f.modo==='jogo'?suspender():sair());
  on('Sol',()=>{mudarLuz();icones()});on('Visao',()=>{f.vista=(f.vista+1)%3;icones()});
  on('Ocultar',()=>{f.mini=!f.mini;icones()});
  on('Som',()=>{
   som();
   if(f.modo==='jogo'){
    if(!f.buffer&&ac)f.buffer=xote41.preparar(f.d);
    xote41.reproduzir(f.buffer,tempo()-f.ini)
   }
   icones()
  });
  bot('Pads').innerHTML=nomes.map((s,j)=>'<button id="f41Pad'+j+'" style="--p:'+cores[j]+'"><kbd>'+['A','S','D'][j]+'</kbd>'+s+'</button>').join('');
  for(let j=0;j<3;j++){
   const el=bot('Pad'+j);
   el.onpointerdown=e=>{if(e.button!==0)return;e.preventDefault();pressionar(j)};
   el.onclick=e=>{if(e.detail===0)pressionar(j)}
  }
 }
 function icones(){
  const jogo=f.modo==='jogo';
  bot('Som').innerHTML=icon(muted?'mute':'sound');bot('Som').setAttribute('aria-pressed',String(!muted));
  bot('Sol').innerHTML=icon(noite?'moon':'sun');bot('Visao').innerHTML=icon('camera')+'<small>'+(f.vista+1)+'</small>';
  bot('Ocultar').innerHTML=icon(f.mini?'map':'ir');bot('Ocultar').setAttribute('aria-label',f.mini?'Mostrar ficha':'Recolher ficha');
  bot('Ocultar').hidden=bot('Sair').hidden=jogo;
  bot('Jogo').hidden=!jogo;bot('Ficha').hidden=jogo||f.mini;
  bot('Parado').hidden=!f.parado;
  for(const id of ['Ficha','Jogo','Topo'])bot(id).inert=f.parado
 }
 function tela(modo,html){
  f.modo=modo;f.mini=false;
  $('f41').dataset.modo=modo;$('f41').style.setProperty('--cor',cores[f.i]);
  bot('Ficha').innerHTML=html;bot('Ficha').scrollTop=0;icones();
  $('f41').focus({preventScroll:true})
 }
 function inicio(i){
  xote41.calar();f.d=null;f.buffer=null;f.i=i;f.a=M.tarefa(i,dados[i].volta);f.vista=0;
  f.erros=0;f.ajuda=false;f.ok=f.credito=false;f.resultado=null;
  const m=musicas[i];
  tela('capa',`
   <div class="pre41">AV. BEIRA-MAR　/　PALCO 01</div>
   <h1>É hoje!</h1>
   <p>Prepare o palco, toque com o trio e ilumine a avenida.</p>
   <div id="f41Lista">${musicas.map((a,j)=>'<button id="f41Escolha'+j+'" aria-pressed="'+(i===j)+'" style="--p:'+a.cor+'"><i>0'+(j+1)+'</i><span><b>'+a.nome+'</b><small>'+a.instrumento+'</small></span><em>'+estrelas(dados[j].estrelas)+'</em></button>').join('')}</div>
   <div class="linha41">${b('Lento',f.lento?'Ensaio · 75%':'Normal · '+m.bpm+' bpm')}${b('Preparar','Preparar palco　›','prim41')}</div>
   <small>${feitas()===3?'Pintura Fogueira liberada':'Vença as três para liberar a pintura Fogueira'} · ${feitas()}/3</small>`);
  for(let j=0;j<3;j++)on('Escolha'+j,()=>{inicio(j);bot('Escolha'+j).focus({preventScroll:true})});
  on('Lento',()=>{f.lento=!f.lento;inicio(i);bot('Lento').focus({preventScroll:true})});bot('Lento').setAttribute('aria-pressed',String(f.lento));
  on('Preparar',calibrar)
 }
 function calibrar(){
  const m=musicas[f.i],a=f.a;
  tela('ajuste',`
   <div class="pre41">PASSAGEM DE SOM　/　0${f.i+1}</div>
   <h2>${m.instrumento}</h2>
   <p>${m.frase}</p>
   <div id="f41Caso">${a.dados}<small>${a.cond}</small></div>
   <div class="dial41">
    ${b('Menos','−')}
    <label><input id="f41Valor" aria-label="Ajuste em ${a.un}" type="number" step="1" min="1" max="${a.max}" value="1" inputmode="numeric"> ${a.un}</label>
    ${b('Mais','+')}
   </div>
   <input id="f41Escala" aria-label="Escala do ajuste" type="range" min="1" max="${a.max}" step="1" value="1">
   <div id="f41Feedback" role="status">Escolha um valor entre 1 e ${a.max} ${a.un}.</div>
   <div class="linha41">${b('Dica','Dica')}${b('Confirmar','Testar ajuste','prim41')}</div>
   ${b('ListaVolta','‹　Músicas','link41')}`);
  const v=bot('Valor'),r=bot('Escala');
  const trocar=x=>{
   r.value=String(x);v.value=r.value;
   bot('Feedback').textContent='Pronto para testar '+v.value+' '+a.un+'.'
  };
  on('Menos',()=>trocar(+r.value-1));on('Mais',()=>trocar(+r.value+1));
  bot('Menos').ariaLabel='Diminuir';bot('Mais').ariaLabel='Aumentar';
  r.oninput=()=>trocar(r.value);v.oninput=()=>{if(v.value&&v.validity.valid){r.value=v.value;bot('Feedback').textContent='Pronto para testar '+v.value+' '+a.un+'.'}};
  on('ListaVolta',()=>inicio(f.i));
  on('Dica',()=>{f.ajuda=true;bot('Feedback').textContent=a.dica;bot('Feedback').scrollIntoView({block:'nearest'})});
  on('Confirmar',()=>{
   const x=v.valueAsNumber;
   if(!Number.isInteger(x)||!v.validity.valid){bot('Feedback').textContent='Use um número inteiro de 1 a '+a.max+'.';v.focus();return}
   if(x!==a.alvo){
    efeito('erro');f.erros++;
    bot('Feedback').textContent=a.ler(x)+' '+(f.erros>=2?a.conta+'. Ajuste o painel.':a.dica);
    bot('Feedback').scrollIntoView({block:'nearest'});return
   }
   f.ok=true;f.eco=1;bip(true);pronto()
  })
 }
 function pronto(){
  const a=f.a;
  tela('pronto',`
   <div class="pre41">EQUIPAMENTO LIBERADO</div>
   <h2>${musicas[f.i].nome}</h2>
   <div id="f41Conta"><b>${a.conta}</b><p>${a.dica}</p></div>
   <p>Quando a peça colorida chegar à linha branca, toque no instrumento ou use <b>A S D</b>. Quatro pulsos dão a entrada.</p>
   <small>Alcance 60% para acender a orla. Cada toque extra entra na contagem total. Para três estrelas, faça 90%, com metade das notas no ponto e o ajuste certo de primeira, sem dica.</small>
   <div class="linha41">${b('Lento',f.lento?'Ensaio · 75%':'Normal')}${b('Tocar','Tocar agora　▶','prim41')}</div>`);
  on('Lento',()=>{f.lento=!f.lento;pronto()});on('Tocar',tocarMusica)
 }
 function tocarMusica(){
  if(f.parado||!f.ok)return;
  if(muted&&!ac)som();
  if(ac&&!muted)ac.resume();
  f.d=M.iniciar(f.i,f.lento);
  const d=f.d;
  f.buffer=xote41.preparar(d);f.eco=0;f.notas=[0,0,0];f.resultado=null;
  tela('jogo','');
  bot('Trilha').querySelectorAll('i').forEach(a=>a.remove());
  f.pecas=d.notas.map(a=>{
   const el=document.createElement('i');el.style.setProperty('--p',cores[a.pista]);el.style.left=(a.pista+.5)*100/3+'%';el.hidden=true;
   el.textContent='ASD'[a.pista];bot('Trilha').append(el);return el
  });
  bot('Faixa').textContent=musicas[f.i].nome;
  f.msg='';f.ate=0;
  f.vista=0;
  f.ini=tempo();xote41.reproduzir(f.buffer,0);jogar()
 }
 function avisoRitmo(s){
  f.msg=s;f.ate=f.d.t+.48
 }
 function sincronizar(){
  const d=f.d;
  if(M.mover(d,tempo()-f.ini)>0)avisoRitmo('Passou');
  if(d.fim){terminar();return false}
  return true
 }
 function pressionar(i){
  if(!f||f.parado||f.modo!=='jogo'||!sincronizar())return;
  const r=M.tocar(f.d,i);if(!r)return;
  if(r==='fora'){avisoRitmo('Fora do tempo');return}
  const acerto=r==='perfeito';
  avisoRitmo(acerto?'No ponto!':r==='cedo'?'Boa · adiantou':'Boa · atrasou');
  f.eco=acerto?1:.72;f.notas[i]=1;xote41.toque(i,acerto)
 }
 function jogar(){
  const d=f.d,batida=d.t/d.passo;
  const previsao=2.5*d.passo;
  for(let j=0;j<d.notas.length;j++){
   const a=d.notas[j],el=f.pecas[j],dt=a.quando-d.t;
   el.hidden=a.estado!==0||dt>previsao;
   if(!el.hidden)el.style.top=(85-76*dt/previsao)+'%'
  }
  for(let j=0;j<3;j++)bot('Pad'+j).classList.toggle('bateu',f.notas[j]>.54);
  bot('Retorno').textContent=batida<3.72?'Prepare-se　'+(4-Math.floor(batida)):f.ate>d.t?f.msg:d.t>d.notas.at(-1).quando+d.janela?'Fim da música':'Toque na linha branca';
  bot('Pontos').textContent=d.boas+' / '+d.notas.length+'　·　'+d.combo+(d.combo===1?' seguida':' seguidas')
 }
 function terminar(){
  if(f.modo!=='jogo')return;
  xote41.calar();
  const r=f.resultado=M.resumo(f.d,!f.ajuda&&f.erros===0),ok=r.estrelas>0,a=dados[f.i];
  if(ok){
   a.melhor=Math.max(a.melhor,r.pontos);a.estrelas=Math.max(a.estrelas,r.estrelas);if(!f.credito){a.volta=(a.volta+1)%999999;f.credito=true}
   try{localStorage.setItem(chave,JSON.stringify(dados))}catch{memoria=false}
   bip(true)
  }
  const id=musicas[f.i].id,melhor=feitas()===3;
  const texto=ok?(melhor?'Sua pintura Fogueira já está na garagem.':'A orla ganhou bandeirinhas. Vença as três músicas para liberar a pintura Fogueira.'):'Você precisa de 60%. Tente de novo em velocidade de ensaio, sem refazer o cálculo.';
  tela('fim',`
   <div class="pre41">${musicas[f.i].nome}　·　${feitas()}/3</div>
   <h2>${ok?'A rua é sua!':'Mais um ensaio?'}</h2>
   <strong id="f41Rank">${estrelas(r.estrelas)}</strong>
   <p><b>${r.pontos} pontos　·　${r.precisao}%</b><br>${r.acertos}/${r.total} notas　·　${f.d.cheias} no ponto　·　${f.d.extras} extras</p>
   <small>${texto} Melhor marca nesta música · ${a.melhor} pontos.${memoria?'':' Só nesta sessão.'}</small>
   <div class="linha41">${b('Repetir',ok?'Bis':'Ensaio · 75%')}${b('Proxima','Outra música　›','prim41')}</div>
   ${ok?b('Questao','Plantão　·　Resolver '+id,'aberto41'):''}
   ${melhor?b('Premio','Aplicar Fogueira　›','aberto41'):''}
   ${b('Cidade','Voltar à cidade','link41')}`);
  on('Cidade',()=>sair());on('Repetir',()=>{if(!ok)f.lento=true;tocarMusica()});
  on('Proxima',()=>inicio((f.i+1)%3));if(ok)on('Questao',()=>sair('exercicio'));
  if(melhor)on('Premio',()=>sair('garagem'))
 }
 function suspender(){
  if(!f||f.parado)return;
  if(f.modo==='jogo')sincronizar();
  f.parado=true;limpar();silenciar();xote41.calar();
  bot('Instrucao').textContent=f.modo==='jogo'?'A, S, D ou toque nos instrumentos. A música volta do ponto em que parou.':'Continue de onde parou ou volte à rua.';
  icones();bot('Retomar').focus({preventScroll:true})
 }
 function retomar(){
  if(!f||!f.parado)return;
  f.parado=false;limpar();
  if(f.modo==='jogo'){
   f.ini=tempo()-f.d.t;
   if(ac&&!muted)ac.resume();
   xote41.reproduzir(f.buffer,f.d.t)
  }
  last=performance.now();icones();$('f41').focus({preventScroll:true})
 }
 function tecla(e){
  if(e.repeat)return;
  const k=e.code;
  if(k==='Escape'){e.preventDefault();return f.parado?retomar():suspender()}
  if(f.parado)return;
  const j=['KeyA','KeyS','KeyD','ArrowLeft','ArrowDown','ArrowRight'].indexOf(k);
  if(f.modo==='jogo'&&j>=0){e.preventDefault();pressionar(j%3);return}
  if(k==='KeyL')bot('Sol').click();
  if(k==='KeyV')bot('Som').click();
  if(k==='KeyC')bot('Visao').click();
  if(k==='KeyH'&&f.modo!=='jogo')bot('Ocultar').click();
  if(f.mini||e.target.tagName==='BUTTON')return;
  if(f.modo==='capa'&&/^Digit[1-3]$/.test(k))inicio(+k.slice(-1)-1);
  if(k==='Enter'||k==='NumpadEnter'){
   const id=({capa:'Preparar',ajuste:'Confirmar',pronto:'Tocar',fim:'Proxima'})[f.modo];
   if(id){e.preventDefault();bot(id).click()}
  }
 }
 function quadro(dt){
  if(!f)return;
  if(f.parado)dt=0;
  f.t+=dt;elapsed+=dt;
  if(!f.parado&&f.modo==='jogo'&&sincronizar())jogar();
  const ativo=f.modo==='jogo',festa=!!f.resultado?.estrelas&&f.modo==='fim';
  const suavizar=movimentoSuave.matches,batida=ativo?f.d.t/f.d.passo:f.t*musicas[f.i].bpm/60;
  const pulso=suavizar?.32:Math.exp(-5*(batida%1));
  const energia=ativo?.5+.5*f.d.combo/(4+f.d.combo):festa?1:f.ok?.86:f.modo==='ajuste'?.08+.52*Number(bot('Escala').value)/f.a.max:.51;
  const estado={noite,energia,pulso,faixa:f.i,show:ativo||festa,acerto:f.eco,batida,notas:f.notas,festa};
  rua41.cena(f.t,estado,f.vista,ativo?bot('Jogo'):bot('Ficha'),ativo,f.mini);
  f.eco=Math.max(0,f.eco-dt*2.8);
  for(let j=0;j<3;j++)f.notas[j]=Math.max(0,f.notas[j]-dt*3.6);
  atualizarMundo(elapsed);tempoOrla.atualizar(dt,elapsed);opticaOrla.render()
 }
 return {entrar,perto,faixa,montar,quadro,tecla,suspender,cidade:t=>rua41.cidade(t,feitas()),get estado(){return f},get ativa(){return !!f},get premio(){return feitas()===3}}
})();
