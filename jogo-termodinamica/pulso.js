'use strict';
// Mesa de operação. O modelo calcula cada trecho antes de qualquer animação.
const pulsoOrla=(()=>{
 const M=motorPulso,agenda=M.iniciar(),estado=agenda.status,fmt=M.fmt;
 const bot=(id,s,cl='')=>'<button type="button" id="'+id+'" class="'+cl+'">'+s+'</button>';
 const on=(id,f)=>{if($(id))$(id).onclick=f};
 const pad=i=>String(i+1).padStart(2,'0');
 const bloco=['Comandos','Percursos','Circuitos'];
 const sinal=n=>(n>0?'+':'')+fmt(n);
 const seta=d=>M.teclas[d];
 const ordem=s=>[...s].map(seta).join(' ');
 const marco=a=>a.v+' m³ · '+a.p+' kPa';
 const filmes=matchMedia('(prefers-reduced-motion: reduce)');
 const alvo=c=>c.a.n===c.b.n?'Voltar ao início':marco(c.b);
 let c,rota='',fase='',preferida=null,replay=null,passo=null,anterior=0,relogio=0;
 function faixa(){
  const n=estado().n;
  return bot('sPulso',icon('piston')+'<b>Galpão 06</b><span>'+(n===12?'Arco voltaico':n+' / 12 contratos')+'</span>'+icon('right'))
 }
 function convite(q,antes){
  const a=estado(),matches=M.contratos.filter(x=>x.refs.includes(q.id));
  const z=matches.find(x=>!a.ficha[x.i].rota)||matches[0];if(!z)return;
  const btn=document.createElement('button');btn.id='puPraticar';
  btn.innerHTML=icon('piston')+' Galpão 06 · '+z.titulo+icon('right');
  btn.onclick=()=>{if(plantao.erroPendente(q)){preferida=q;menu(z.i)}};
  antes.before(btn)
 }
 function origem(){
  return [preferida,c.i===plantao.chamadoPulso?plantao.origemPulso:null].find(q=>q&&c.refs.includes(q.id)&&plantao.erroPendente(q))
 }
 function indicado(){
  return origem()||c.refs.map(id=>plantao.todos.find(q=>q.id===id)).find(q=>q&&plantao.erroPendente(q))
 }
 const botaoPremio=()=>bot('puPremio',icon('car')+' Aplicar Arco voltaico','puPremio');
 function aplicarPremio(){
  if(!unlocked(21))return;
  fechar();pilot.paint=21;pintar();guardarPiloto();garagem()
 }
 function tela(nova,titulo,topo,corpo){
  const reiniciar=!fase;
  fase=nova;passo=replay=null;anterior=performance.now();relogio=0;
  document.body.classList.add('naEscola');
  const legenda=fase==='dupla'?'Comparativo':fase==='lista'?'Teste automático':fase==='fim'?'Registro aprovado':fase==='livre'?'Modo livre':'Mesa de operação';
  const visor='<div id="emVisual"><div id="emGirar" tabindex="0" aria-label="Gire o equipamento com as setas ou arraste. Mais e menos aproximam ou afastam. Zero restaura."></div>'+
   '<div class="emMarca"><i></i>'+legenda+'</div><div class="emCam">'+bot('puReset',icon('camera')+' Frontal')+bot('puMenos','−')+bot('puMais','+')+'</div>'+
   '<div id="puSinal" aria-hidden="true"></div></div>';
  abrir(topo,titulo,'<section id="emDados">'+corpo+
   '<small class="emNota" id="puNota">Ensaio fictício · E1 · progresso separado da prova</small></section>'+visor,'emPainel puPainel');
  panel.style.setProperty('--pig','#ffc16c');
  $('heading').tabIndex=-1;$('heading').focus({preventScroll:true});
  $('close').ariaLabel='Sair do galpão';$('puMenos').ariaLabel='Afastar';$('puMais').ariaLabel='Aproximar';
  on('puReset',visorPulso.reset);on('puMais',()=>visorPulso.aproximar(.24));on('puMenos',()=>visorPulso.aproximar(-.24));
  on('puPremio',aplicarPremio);on('puVoltar',()=>menu(c.i));on('puCentral',plantao.central);
  visorPulso.preparar(reiniciar,nova==='dupla');verificarLocal();
  for(let i=0;i<pares.length;i++)on('puDupla'+i,()=>comparar(i))
 }
 function verificarLocal(){
  if(!estado().local){$('puNota').className='emFalha';$('puNota').textContent='Sem armazenamento. Os contratos ficam salvos só nesta sessão.'}
 }
 function menu(i=plantao.chamadoPulso){
  if(!plantao.livreNaFeira())return;
  const a=estado();c=M.contratos[i]||M.contratos[a.proximo];rota='';
  const ref=indicado();
  const lista=bloco.map((nome,k)=>'<div class="puBloco"><small>'+nome+'</small>'+
   M.contratos.slice(4*k,4*k+4).map(x=>'<button data-pu="'+x.i+'" aria-pressed="'+(x===c)+'" aria-label="'+x.titulo+(a.ficha[x.i].rota?', concluído':'')+'">'+
    pad(x.i)+(a.ficha[x.i].rota?icon('check'):'')+'</button>').join('')+'</div>').join('');
  tela('lista','Galpão 06','OFICINA DAS DUNAS &nbsp; / &nbsp; '+a.n+' DE 12',
   '<div class="puIntro">Desenhe no gráfico com o pistão. Cada comando altera a pressão ou o volume do gás.</div>'+
   '<div class="puLista">'+lista+'</div><div class="puBrief"><small>CONTRATO '+pad(c.i)+' &nbsp; / &nbsp; '+c.passos+' COMANDOS</small><strong>'+c.titulo+'</strong><p>'+c.texto+'</p></div>'+
   (ref?'<p class="emIndicio">Retome '+ref.id+' depois do ensaio.</p>':'')+
   '<div class="emDois">'+bot('puGps',icon('car')+' Dirigir')+bot('puIr','Operar '+icon('right'),'emAcao')+'</div>'+
   (a.n===12?botaoPremio():'<div class="puRecompensa"><i></i>12 contratos liberam a pintura Arco voltaico.</div>')+
   '<div class="emBase">'+bot('puCentral','Plantão')+bot('puLivre','Bancada livre')+'</div>'+
   pares.map((_,i)=>botPar(i,a)).join(''));
  for(const b of panel.querySelectorAll('[data-pu]'))b.onclick=()=>menu(+b.dataset.pu);
  on('puIr',()=>iniciar(c.i));on('puGps',()=>plantao.guiarPulso(c.i,indicado()));on('puLivre',()=>iniciar(12));
  replay={rota:'CCDDBBEE',a:M.estado(11),inicio:0,loop:true}
 }
 // Pressão absoluta cresce de baixo para cima. Os nós também são alvos táteis.
 const X=s=>60+(s.v-1)*105,Y=s=>131-(s.p-100)*.53;
 const no=n=>'<circle data-no="'+n+'" cx="'+X(M.estado(n))+'" cy="'+Y(M.estado(n))+'" r="16" fill="transparent" />';
 function grafico(){
  return '<div class="puTraco"><svg viewBox="0 0 343 160" role="img" aria-label="Gráfico de pressão absoluta em kPa contra volume em m³. A sequência também é apresentada em texto.">'+
   '<g fill="#bbcada" font-size="13" font-weight="600" text-anchor="middle">'+
   [1,2,3].map((k,i)=>{
    const x=60+105*i,y=131-53*i;
    return '<path d="M'+x+' 19 V138 M51 '+y+' H288" fill="none" stroke="#365268"/><text x="'+x+'" y="151">'+k+'</text><text x="26" y="'+(y+4)+'">'+k*100+'</text>'
   }).join('')+'<text x="29" y="13" fill="#f0f1ed">p / kPa</text><text x="311" y="151" fill="#f0f1ed">V / m³</text></g>'+
   '<g fill="#91a9b9">'+[11,12,13,21,22,23,31,32,33].map(n=>'<circle cx="'+X(M.estado(n))+'" cy="'+Y(M.estado(n))+'" r="3.3"/>').join('')+'</g>'+
   (c.max<900?'<path d="M261 16l18 18M279 16l-18 18" stroke="#fa655d" stroke-width="4"/>':'')+
   '<g id="puRastro"></g><rect x="'+(X(c.a)-5)+'" y="'+(Y(c.a)-5)+'" width="10" height="10" fill="#eef3ff"/>'+
   (c.b?'<circle cx="'+X(c.b)+'" cy="'+Y(c.b)+'" r="13" fill="#ffca601c" stroke="#ffca65" stroke-width="2.4" stroke-dasharray="5 3"/>':'')+
   '<g id="puCursor"><circle r="12" fill="#6af9df30"/><circle r="6.7" fill="#4df7d6" stroke="#e8fffa" stroke-width="2"/></g>'+
   (fase!=='fim'?[11,12,13,21,22,23,31,32,33].map(no).join(''):'')+'</svg></div>'
 }
 function desenhar(trechos){
  let s='';
  if(trechos.length>=4&&trechos.at(-1).b.n===c.a.n)
   s='<polygon points="'+trechos.map(t=>X(t.a)+','+Y(t.a)).join(' ')+'" fill="#4df7d622" />';
  for(const t of trechos){
   const x=X(t.a),y=Y(t.a),u=X(t.b),v=Y(t.b),cor=t.q>0?'#ffb557':'#59dcff';
   s+='<path d="M'+x+' '+y+'L'+u+' '+v+'" stroke="'+cor+'" stroke-width="3.5"/>'+
    '<path d="M-5 -6L5 0L-5 6Z" fill="'+cor+'" transform="translate('+((x+u)/2)+' '+((y+v)/2)+') rotate('+({C:-90,D:0,E:180,B:90})[t.d]+')"/>'
  }
  $('puRastro').innerHTML=s
 }
 function teoria(){
  return '<details id="puTeoria"><summary>Hipóteses e fórmulas</summary>'+
   '<p>Gás ideal monoatômico fechado com nR = 1 kJ/K e capacidade térmica total a volume constante de 1,5 kJ/K. Processo quase estático sem atrito. Só há trabalho de fronteira. Ignore variações de energia cinética e potencial. Referência de U tal que U = 1,5 T em kJ para T em K.</p>'+
   '<p>p absoluta em kPa e V em m³. pV = nRT e 1 kPa·m³ = 1 kJ. Em cada trecho, W = p ΔV na horizontal e W = 0 na vertical. Trabalho positivo sai do gás. ΔU = 1,5 ΔT. Q = ΔU + W é positivo ao entrar no gás.</p>'+
   '<p>Some os trechos. No ciclo motor, η = 100 W líquido / Q absorvido, em %. Some só os Q positivos para o calor absorvido. Para a rejeição em módulo, some os módulos dos negativos. Arredonde apenas o rendimento final para uma casa decimal.</p>'+
   '<p>Escala da máquina, luz e duração são ilustrativas. O gráfico usa eixos lineares recortados. O quadrado é o início, o anel é o alvo. Desfazer edita o ensaio e não acrescenta um processo.</p></details>'
 }
 function iniciar(i){
  if(!plantao.livreNaFeira())return;
  const z=i===12?M.livre:M.contratos[i];if(!z)return;
  c=z;preferida=indicado()||null;rota='';
  if(plantao.chamadoPulso!==undefined)novaRota(active);
  const solto=c===M.livre;
  fase=solto?'livre':'jogo';
  const controle=d=>bot('pu'+d,'<b>'+seta(d)+'</b>'+M.botao[d],d==='C'||d==='D'?'puQuente':'puFrio');
  tela(fase,c.titulo,solto?'GALPÃO 06 &nbsp; / &nbsp; SEM NOTA':'GALPÃO 06 &nbsp; / &nbsp; '+pad(c.i)+' DE 12',
   '<p>'+(solto?'Experimente até 24 comandos. Veja como os saldos dependem do percurso.':c.texto)+'</p>'+
   '<div class="puMonitor"><div class="puLeitura"><b id="puPV"></b><span>'+(solto?'Malha livre':'◎ '+alvo(c))+'</span></div>'+grafico()+
   '<div class="puFita"><span id="puOrdens"></span><b id="puConta"></b></div></div>'+
   '<div id="puConsole"><div class="puLeve">'+controle('C')+controle('D')+controle('B')+controle('E')+'</div>'+
   '<div class="puLegenda"><span>↕ Volume fixo</span><span>↔ Pressão fixa</span></div></div>'+
   '<div id="puMensagem" role="status"></div><div id="puEntrega"></div>'+
   '<div class="puFila">'+bot('puVoltar','Contratos')+bot('puZerar','Reiniciar')+bot('puUndo','Desfazer')+'</div>'+
   '<p class="emHip">Gás ideal fechado · nR = 1 kJ/K · Cᵥ = 1,5 kJ/K. Apenas trabalho de fronteira. W positivo sai, Q positivo entra.</p>'+
   (solto?'':bot('puAjuda','Pedir dica')+'<div id="puDica" hidden></div>')+teoria());
  for(const d of Object.keys(M.teclas))on('pu'+d,()=>acionar(d));
  on('puUndo',()=>editar(rota.slice(0,-1)));on('puZerar',()=>editar(''));
  on('puAjuda',()=>{
   agenda.dica(i);verificarLocal();const l=$('puDica');
   if(l.hidden){l.hidden=false;l.textContent=c.pista;$('puAjuda').textContent='Ver percurso sugerido'}
   else{l.textContent=c.pista+' '+ordem(c.rota);$('puAjuda').hidden=true}
   mostrar(l)
  });
  $('puTeoria').ontoggle=e=>{if(e.target.open&&e.target===$('puTeoria'))$('emDados').scrollTop=e.target.offsetTop-$('emDados').offsetTop};
  for(const p of panel.querySelectorAll('[data-no]'))p.onclick=()=>{
   const a=M.medir(c,rota).fim;
   const d=Object.keys(M.teclas).find(dir=>M.mover(a,dir)?.b.n===+p.dataset.no);
   if(d)acionar(d);else if(rota.length<c.passos)mensagem('Escolha um ponto vizinho, na horizontal ou na vertical.')
  };
  atualizar()
 }
 function mensagem(s,falha=true){
  const el=$('puMensagem');el.className=falha?'puErro':'puCerto';el.textContent=s
 }
 function mostrar(el){
  const r=el.getBoundingClientRect(),t=$('emDados'),g=t.getBoundingClientRect();
  if(r.bottom>g.bottom-6)t.scrollTop+=r.bottom-g.bottom+12;
  else if(r.top<g.top)t.scrollTop+=r.top-g.top-8
 }
 function moverSom(s){
  if(!ac||muted)return;
  const t=ac.currentTime;
  for(const [f,g,dt,z] of [[s.q>0?110:228,.033,0,.38],[920,.018,.01,.067],[310,.02,.36,.09]]){
   const osc=ac.createOscillator(),gain=ac.createGain(),a=t+dt;
   osc.type=dt===0?'triangle':'sine';osc.connect(gain);gain.connect(ac.destination);
   osc.frequency.setValueAtTime(f,a);osc.frequency.exponentialRampToValueAtTime(dt===0?(s.q>0?230:105):f*.6,a+z);
   gain.gain.setValueAtTime(.0001,a);gain.gain.exponentialRampToValueAtTime(g,a+.012);gain.gain.exponentialRampToValueAtTime(.0001,a+z);
   osc.start(a);osc.stop(a+z+.01)
  }
 }
 function acionar(d){
  if(rota.length>=c.passos)return;
  const s=M.mover(M.medir(c,rota).fim,d);
  if(!s||s.b.t>c.max){
   mensagem(s?'O canto bloqueado passa de '+c.max+' K. Tente contorná-lo.':'Fim de curso. Escolha outra direção.');bip();return
  }
  passo={s,inicio:relogio};rota+=d;moverSom(s);atualizar()
 }
 function editar(nova){rota=nova;passo=null;atualizar();mostrar($('puConsole'))}
 // A mensagem seleciona o primeiro campo divergente, sem substituir o envio do jogador.
 function orientar(m){
  for(let j=0;j<c.alvos.length;j++){
   const k=c.alvos[j],v=M.numero($('puV'+j).value),correto=m[k];
   if(v===correto)continue;
   const nome=M.campos[k][0]+' · ';
   if(correto&&v===-correto)return nome+(k==='w'?'Confira o sinal. Ao comprimir, o trabalho do gás é negativo.':k==='q'?'Calor que entra tem sinal positivo. Calor que sai tem sinal negativo.':k==='u'?'Calcule a variação na ordem final menos inicial.':'Confira o sinal. Este campo pede um valor positivo.');
   if(M.campos[k][1]==='kJ'&&correto&&(v===correto*1000||v===correto/1000))return nome+'Confira a escala. Um kPa multiplicado por um m³ já equivale a um kJ.';
   if(k==='uf'&&v===m.u)return nome+'Você informou a variação. Some a energia inicial.';
   if(k==='eta')return nome+'Divida o trabalho líquido pela soma dos calores positivos e expresse em porcentagem. Arredonde no fim.';
   if(k==='q'&&v===m.u)return nome+'O gás também trocou trabalho. Use Q = ΔU + W com os sinais.';
   if(k==='w'&&v===0&&m.ciclo)return nome+'A variação de U se anula na volta completa. A área orientada pode ser diferente de zero.';
   return nome+({
    q:'Some a variação de U e o trabalho feito pelo gás.',u:'Subtraia as temperaturas em kelvin e use a capacidade térmica total a volume constante.',
    w:'Some p ΔV nos trechos horizontais, com pressão absoluta. Recuar reduz o total.',
    t:'Use as duas coordenadas finais em pV = nRT.',razao:'Divida a temperatura final em kelvin pela inicial, também em kelvin.',
    uf:'Calcule a variação e some à energia inicial.',ganho:'Some só os trechos com Q positivo.',perda:'Some o módulo dos calores cedidos.'
   })[k]
  }
 }
 function atualizar(){
  const m=M.medir(c,rota),pronto=rota.length===c.passos,livre=c===M.livre;
  desenhar(m.trecho);
  $('puPV').textContent=marco(m.fim);
  $('puOrdens').textContent=ordem(rota)||'■ '+marco(c.a);
  $('puOrdens').setAttribute('aria-label',m.trecho.map(s=>M.botao[s.d]).join(', ')||'Estado inicial');
  $('puConta').textContent=rota.length+' / '+c.passos;
  $('puZerar').disabled=$('puUndo').disabled=!rota;
  for(const d of Object.keys(M.teclas)){
   const s=M.mover(m.fim,d);
   $('pu'+d).disabled=!s||pronto||s.b.t>c.max
  }
  $('puConsole').hidden=pronto&&!livre;
  const area=$('puEntrega');area.innerHTML='';mensagem('',false);
  if(livre){
   area.innerHTML='<div class="puLegendaLivre">Saldos após o comando</div><div class="puLivre"><span>T <b>'+m.t+' K</b></span><span>W <b>'+sinal(m.w)+' kJ</b></span><span>ΔU <b>'+sinal(m.u)+' kJ</b></span><span>Q <b>'+sinal(m.q)+' kJ</b></span></div>';
   if(pronto)mensagem('Fim do registro. Desfaça um passo ou reinicie.',false);
   return
  }
  if(!pronto){
   if(!rota)mensagem('Use as setas ou toque em um ponto vizinho do gráfico.',false);
   return
  }
  const motivo=M.julgar(c,rota);
  if(motivo!=='pronta'){
   mensagem({destino:'Você parou fora do alvo. Desfaça ou reinicie o percurso.',sentido:'Você fechou a volta no sentido oposto. Inverta o percurso.',trabalho:'A posição final confere. O trabalho não atingiu a meta. Compare as pressões dos avanços e recuos.'}[motivo]);
   bip();mostrar($('puUndo'));return
  }
  mensagem('Percurso correto. Use os dados do gás e as leituras finais.',false);
  area.innerHTML='<form id="puForm" class="emCampos">'+c.alvos.map((k,j)=>{
   const [label,un]=M.campos[k];
   return '<label>'+label+'<span><input id="puV'+j+'" inputmode="text" maxlength="12" placeholder="±" autocomplete="off">'+un+'</span></label>'
  }).join('')+'<button type="submit" id="puValidar" class="emAcao">Conferir resultado '+icon('right')+'</button></form>';
  $('puForm').onsubmit=e=>{
   e.preventDefault();
   const antes=estado().ficha[c.i].rota;
   const r=agenda.enviar(c.i,rota,c.alvos.map((_,j)=>$('puV'+j).value));verificarLocal();
   if(r==='ok'){bip(true);fim(!!antes);return}
   mensagem(r==='numero'?'Digite números sem unidades. Use sinal, vírgula ou ponto e até quatro casas decimais.':orientar(m));bip();mostrar($('puMensagem'))
  };
  mostrar($('puValidar'))
 }
 function resumo(m){
  const linhas=m.trecho.map(t=>'<tr><th scope="row">'+seta(t.d)+' '+t.b.v+' / '+t.b.p+'</th><td>'+sinal(t.w)+'</td><td>'+sinal(t.u)+'</td><td>'+sinal(t.q)+'</td></tr>').join('');
  return '<details class="puMemoria"><summary>Conferir os trechos em kJ</summary><p>V final em m³ e p absoluta final em kPa. Início em '+marco(c.a)+'.</p>'+
   '<table><thead><tr><th>V / p</th><th>W</th><th>ΔU</th><th>Q</th></tr></thead><tbody>'+linhas+
   '</tbody><tfoot><tr><th>Total</th><td>'+sinal(m.w)+'</td><td>'+sinal(m.u)+'</td><td>'+sinal(m.q)+'</td></tr></tfoot></table></details>'
 }
 function solucao(m){
  const trechos=k=>m.trecho.map(t=>t[k]).filter(v=>v!==0).map((v,i)=>i?(v<0?' − ':' + ')+Math.abs(v):v).join('')||'0';
  const absolutos=k=>m.trecho.filter(t=>Math.sign(t.q)===k).map(t=>Math.abs(t.q)).join(' + ')||'0';
  const expr={
   w:trechos('w'),u:'1,5 × ('+m.t+' − '+c.a.t+')',t:m.fim.p+' × '+m.fim.v+' / 1',
   q:m.u+(m.w<0?' − ':' + ')+Math.abs(m.w),uf:c.a.u+(m.u<0?' − ':' + ')+Math.abs(m.u),razao:m.t+' / '+c.a.t,
   ganho:absolutos(1),perda:absolutos(-1),eta:'100 × '+m.w+' / '+m.ganho
  };
  return '<div class="puContaFinal">'+c.alvos.map(k=>'<div><small>'+M.campos[k][0]+'</small><b>'+expr[k]+(k==='eta'?' ≈ ':' = ')+fmt(m[k])+' '+(k==='razao'?'':M.campos[k][1])+'</b></div>').join('')+'</div>'
 }
 function fim(repetir){
  const a=estado(),r=a.ficha[c.i],m=M.medir(c,rota),q=indicado();
  const ref=q||c.refs.map(id=>plantao.todos.find(x=>x.id===id)).find(x=>x&&!plantao.bloqueadaLuz(x.id));
  const marca=repetir?'Repetição · primeiro registro mantido':(r.erros?r.erros+(r.erros===1?' cálculo incorreto':' cálculos incorretos'):'Primeiro cálculo correto')+(r.dica?' · consultou ajuda':'');
  fase='fim';
  tela('fim',c.titulo,'GALPÃO 06 &nbsp; / &nbsp; '+a.n+' DE 12',
   '<div class="puFinal">'+icon('check')+' Contrato concluído</div>'+solucao(m)+
   '<p>'+c.pista+'</p><div class="puMonitor">'+grafico()+'<div class="puFita"><span>'+ordem(rota)+'</span><b>'+marco(m.fim)+'</b></div></div>'+
   '<div class="emDois">'+bot('puReplay',icon('right')+' Rever trajeto')+(a.n<12?bot('puProximo','Próximo '+icon('right'),'emAcao'):botaoPremio())+'</div>'+
   (ref?bot('puQuestao',(q?'Voltar ao erro':'Ir à questão')+' · '+ref.id+' '+icon('right'),'puRef'):'')+
   botPar(pares.findIndex(p=>p.includes(c.i)),a)+resumo(m)+'<p class="emHip">'+marca+'. A resposta no Plantão permanece separada.</p>'+
   '<div class="emBase">'+bot('puVoltar','Contratos')+bot('puCentral','Plantão')+'</div>');
  desenhar(m.trecho);
  on('puReplay',()=>{
   if(filmes.matches){$('puReplay').textContent='Passo a passo';panel.querySelector('.puMemoria').open=true;mostrar(panel.querySelector('.puMemoria'));return}
   replay={rota,a:c.a,inicio:relogio,loop:false};$('puReplay').disabled=true
  });
  on('puProximo',()=>iniciar(a.proximo));on('puQuestao',()=>plantao.reverMerenda(ref.id))
 }
 // Os pares usam apenas os primeiros trajetos válidos salvos, sem revelar uma meta futura.
 const pares=[[5,6],[8,9],[10,11]];
 let par=null;
 const permite=(i,a)=>pares[i]?.every(k=>a.ficha[k].rota);
 function botPar(i,a){
  return permite(i,a)?bot('puDupla'+i,icon('piston')+' Comparar '+pad(pares[i][0])+' e '+pad(pares[i][1]),'puPar'):''
 }
 function comparar(i){
  const a=estado();if(!permite(i,a))return;
  const dupla=pares[i].map(k=>{
   const z=M.contratos[k],s=a.ficha[k].rota;
   return {z,s,saldos:Array.from({length:s.length+1},(_,j)=>M.medir(z,s.slice(0,j)))}
  });
  const n=dupla[0].s.length;
  par={dupla,n,trecho:n,marcha:false,t:0};
  const titulo=['Mesmo destino','Sentidos opostos','Corte térmico'][i];
  const texto=['Entre os mesmos extremos, o gás termina com a mesma energia interna. A expansão na pressão mais alta exige mais calor e produz mais trabalho.',
   'O sentido de cada percurso determina o sinal do trabalho. Cada ciclo devolve o gás ao próprio estado inicial. Os ciclos partem de estados distintos.',
   'O limite de temperatura exclui um canto do gráfico. Observe como a redução da área modifica o trabalho e a entrada de calor.'][i];
  const diagrama=({z,s},lado)=>{
   const estados=[z.a,...M.medir(z,s).trecho.map(t=>t.b)];
   const linha=estados.map(p=>X(p)+','+Y(p)).join(' ');
   const setas=estados.slice(1).map((p,j)=>{
    const a=estados[j];return '<path d="M-9 -11L9 0L-9 11Z" fill="currentColor" transform="translate('+((X(p)+X(a))/2)+' '+((Y(p)+Y(a))/2)+') rotate('+({C:-90,B:90,E:180,D:0})[s[j]]+')"/>'
   }).join('');
   return '<div><strong>'+z.titulo+'</strong><svg viewBox="0 0 329 178" aria-hidden="true">'+
    '<path d="M60 25V131H270V25Z M165 25V131 M60 78H270" fill="none" stroke="#466175" stroke-width="2"/>'+
    '<g fill="#d0deea" font-weight="600" font-size="20" text-anchor="middle">'+[1,2,3].map((k,j)=>'<text x="25" y="'+(138-53*j)+'">'+(100*k)+'</text><text x="'+(60+105*j)+'" y="168">'+k+'</text>').join('')+'</g>'+
    '<polyline points="'+linha+'" fill="none" stroke="currentColor" stroke-width="6" />'+setas+
    '<circle id="puDisco'+lado+'" r="9" fill="white"/></svg><small>'+ordem(s)+'</small></div>'
  };
  tela('dupla',titulo,'GALPÃO 06 &nbsp; / &nbsp; DOIS PISTÕES',
   '<div class="puDuas">'+dupla.map(diagrama).join('')+'</div>'+
   '<small class="puEixos">p absoluta (kPa) ↑ &nbsp; · &nbsp; V (m³) →</small>'+
   '<div class="puTempo"><label for="puSlider" id="puPasso"></label><input type="range" min="0" step="1" value="'+n+'" max="'+n+'" id="puSlider"></div>'+
   '<div class="puFila">'+bot('puAnterior','− Passo')+bot('puRodar',filmes.matches?'Início':'Reproduzir','emAcao')+bot('puDepois','+ Passo')+'</div>'+
   '<div id="puPlacar"></div><p>'+texto+'</p>'+
   '<div class="emBase">'+bot('puVoltar','Contratos')+bot('puCentral','Plantão')+'</div>');
  $('puSlider').oninput=e=>posicionar(+e.target.value);
  on('puAnterior',()=>posicionar(par.t?par.trecho:par.trecho-1));on('puDepois',()=>posicionar(par.trecho+1));
  on('puRodar',()=>{
   if(filmes.matches)return posicionar(0);
   if(par.marcha){par.marcha=false;$('puRodar').textContent='Continuar';return}
   if(par.trecho===n)posicionar(0);
   par.marcha=true;$('puRodar').textContent='Pausar'
  });
  posicionar(n)
 }
 function posicionar(k){
  const j=clamp(k,0,par.n);par.trecho=j;par.t=0;par.marcha=false;
  $('puSlider').value=j;$('puPasso').textContent='Passo '+j+' / '+par.n;
  $('puRodar').textContent=filmes.matches?'Início':j&&j<par.n?'Continuar':'Reproduzir';
  $('puAnterior').disabled=!j;$('puDepois').disabled=j===par.n;
  const [a,b]=par.dupla.map(x=>x.saldos[j]);
  $('puPlacar').innerHTML='<div class="puSaldos"><b>Acumulado</b><b>Esquerda</b><b>Direita</b>'+
   [['w','W'],['u','ΔU'],['q','Q'],['ganho','Q absorvido']].map(([k,l])=>'<span>'+l+' (kJ)</span><b id="puA'+k+'0">'+sinal(a[k])+'</b><b id="puA'+k+'1">'+sinal(b[k])+'</b>').join('')+'</div>';
  $('puSinal').textContent='Passo '+j+' / '+par.n
 }
 function projetarPar(dt){
  if(par.marcha){
   if(filmes.matches)posicionar(par.trecho);
   else if((par.t+=dt)>=1.14){
    posicionar(par.trecho+1);
    if(par.trecho<par.n){par.marcha=true;$('puRodar').textContent='Pausar'}
   }
  }
  return par.dupla.map(({saldos},l)=>{
   const k=par.trecho,a=saldos[k].fim;
   const z=par.t?interpolar(saldos[k+1].trecho[k],par.t/1.14):{p:a.p,v:a.v,fluxo:0};
   if(par.t){
    for(const id of ['w','u','q','ganho']){
     const val=sinal(mix(saldos[k][id],saldos[k+1][id],z.k)),el=$('puA'+id+l);
     if(el.textContent!==val)el.textContent=val
    }
    const rotulo=(par.marcha?'Em curso':'Pausa')+' · '+(k+1)+' / '+par.n;
    if($('puSinal').textContent!==rotulo){
     $('puSinal').textContent=rotulo;$('puPasso').textContent=rotulo;$('puSlider').value=k+1;$('puAnterior').disabled=false
    }
    if(!par.marcha)z.fluxo=0
   }
   $('puDisco'+l).setAttribute('cx',X(z));$('puDisco'+l).setAttribute('cy',Y(z));return z
  })
 }
 function soltar(){
  if(!fase)return;
  document.body.classList.remove('naEscola');par=c=preferida=replay=passo=null;rota=fase=''
 }
 function interpolar(s,t){
  const a=Math.min(1,t),k=Math.round(a*a*(3-2*a)*100)/100;
  return {v:mix(s.a.v,s.b.v,k),p:mix(s.a.p,s.b.p,k),fluxo:a<1?Math.sign(s.q):0,k}
 }
 function posicao(){
  if(replay&&filmes.matches&&!replay.loop){replay=null;$('puReplay').disabled=false}
  if(replay&&!filmes.matches){
   const r=replay,k=(relogio-r.inicio)/.84,j=Math.floor(r.loop?k%r.rota.length:k);
   if(j<r.rota.length){
    let a=r.a;
    for(let i=0;i<j;i++)a=M.mover(a,r.rota[i]).b;
    return interpolar(M.mover(a,r.rota[j]),(k%1)*1.07)
   }
   replay=null;$('puReplay').disabled=false
  }
  if(passo&&!filmes.matches&&relogio-passo.inicio<.6)return interpolar(passo.s,(relogio-passo.inicio)/.6);
  passo=null;const a=M.medir(c,rota).fim;
  return {v:a.v,p:a.p,fluxo:0}
 }
 function quadro(now){
  if(!fase||!panel.open||!$('emGirar'))return false;
  const dt=clamp((now-anterior)/1000,0,.09);relogio+=dt;anterior=now;
  if(fase==='dupla'){visorPulso.render(now,...projetarPar(dt));return true}
  const z=posicao();
  if($('puCursor'))$('puCursor').setAttribute('transform','translate('+X(z)+' '+Y(z)+')');
  if($('puPV')){
   const valor=fmt(Math.round(z.v*100)/100)+' m³ · '+Math.round(z.p)+' kPa';
   if($('puPV').textContent!==valor)$('puPV').textContent=valor
  }
  const etiqueta=z.fluxo>0?'Recebendo calor':z.fluxo<0?'Cedendo calor':'Em repouso';
  if($('puSinal').textContent!==etiqueta){
   $('puSinal').textContent=etiqueta;$('puSinal').className=z.fluxo>0?'puCalor':z.fluxo<0?'puFrio':''
  }
  visorPulso.render(now,z);return true
 }
 addEventListener('keydown',e=>{
  if(!['jogo','livre'].includes(fase)||!panel.open||e.repeat||e.altKey||e.ctrlKey||e.metaKey||e.target.matches('input,textarea,select,#emGirar'))return;
  const d={ArrowRight:'D',ArrowLeft:'E',ArrowUp:'C',ArrowDown:'B'}[e.key];
  if(d){e.preventDefault();acionar(d)}
  if(e.key==='Backspace'){e.preventDefault();$('puUndo').click()}
 });
 return {menu,faixa,convite,iniciar,soltar,quadro,get premio(){return estado().n===12},get estado(){return {fase,i:c?.i,rota,...estado()}}}
})();
