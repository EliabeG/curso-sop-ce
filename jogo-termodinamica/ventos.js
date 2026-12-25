'use strict';
// Central dos Ventos • cena industrial em primeira pessoa e bancada de ar-padrão.
// O histórico de campo independe do desempenho nas questões do Plantão.
const usinaVentos=(()=>{
 const M=modeloVentos,F=M.fmt,mem=M.historico(),calmo=matchMedia('(prefers-reduced-motion: reduce)');
 const xs=[-4.6,0,4.6],visoes=['Conjunto','Compressor','Aquecedor','Recuperador'],ficha=()=>M.casos[i],n2=n=>'0'+(n+1);
 const btn=(id,s,acao=false)=>'<button id="cv'+id+'"'+(acao?' class="cvAcao"':'')+'>'+s+'</button>',on=(id,f)=>{const el=$('cv'+id);if(el)el.onclick=f};
 const tag=s=>'<div class="cvTag">'+s+'</div>',linha=(...s)=>'<div class="cvLinha">'+s.join('')+'</div>';
 let grafico=false,fase='',i=0,config=[1,0,0],d,base,apoio,erro,usou,valor,temporario,notaLocal,livre=false,casco=false,vista=0,arraste=null,giro=0;
 let casa,lia,motorV,cam,paineis,cityState,audio=null,auto=false,t=0,tempo=0,rot=0,incl=0,passos=0,agora=0,x=0,z=0,ultima='',sucesso=false;
 const progresso=()=>mem.ler();
 function faixa(){
  const n=progresso().total;
  return '<button id="sVentos">'+icon('gauge')+'<b>Central dos Ventos</b><span>Brayton · '+n+'/9</span>'+icon('right')+'</button>'
 }
 function perto(){return !fase&&!raliSol.ativa&&plantao.livreNaFeira()&&!plantao.temRota&&!postalOrla.destino()&&D(player,{x:-400,z:-57})<6.35&&(walking||Math.abs(player.v)<=2)}
 function ligarSom(){
  $('cvSom').innerHTML=icon(muted?'mute':'sound');$('cvSom').setAttribute('aria-pressed',String(!muted));
  if(muted||!ac||paused||!fase){calar();return}
  if(!audio){
   const bus=ac.createGain();bus.gain.value=0;bus.connect(ac.destination);
   const fontes=[0,1,2,3].map((_,j)=>{
    const o=ac.createOscillator(),g=ac.createGain();g.gain.value=[.65,.24,.12,.025][j];o.type=j===1?'triangle':'sine';
    o.connect(g);g.connect(bus);o.start();return o
   });
   audio={bus,fontes}
  }
  audio.bus.gain.setTargetAtTime(fase==='calculo'?.018:.05,ac.currentTime,.22);
  audio.fontes.forEach((o,j)=>o.frequency.setTargetAtTime([56,112,113,670][j]*(.74+d.p/2950),ac.currentTime,.4))
 }
 function calar(){
  if(!audio)return;
  const {bus,fontes}=audio;audio=null;bus.gain.setTargetAtTime(0,ac.currentTime,.015);
  fontes.forEach(o=>o.stop(ac.currentTime+.13));fontes[0].onended=()=>bus.disconnect()
 }
 function montar(){
  if(casa)return;
  casa=naveVentos.criar();motorV=turbinaVentos.criar(casa.cena);lia=engenheiraVentos.criar(casa.cena);lia.root.position.set(-2.45,0,2.25);
  paineis=patioVentos.montar(casa.cena);cam=new T.PerspectiveCamera(58,1,.036,650);
  on('Som',()=>{som();ligarSom()});on('Corte',alternar);on('Pausa',pausa);on('Ir',ir);on('Ponto',ir);
  const al=$('cvMover');
  al.onpointerdown=e=>{if(paused||!['andar','livre','ajuste','calculo'].includes(fase))return;al.setPointerCapture(e.pointerId);arraste={id:e.pointerId,x:e.clientX,y:e.clientY}};
  al.onpointermove=e=>{
   if(arraste?.id!==e.pointerId||paused)return;
   const dx=(e.clientX-arraste.x)/Math.max(260,Math.min(innerWidth,740)),dy=(e.clientY-arraste.y)/innerHeight;
   if(fase==='andar'){auto=false;rot-=dx*3.2;incl=clamp(incl+dy*1.8,-.66,1.03)}
   else giro=clamp(giro-dx*2.5,-1.03,1.03);
   arraste.x=e.clientX;arraste.y=e.clientY
  };
  al.onlostpointercapture=al.onpointerup=al.onpointercancel=()=>arraste=null;
 }
 function entrar(indice=plantao.chamadoVentos){
  if(fase||raliSol.ativa||!plantao.livreNaFeira())return;
  montar();cityState={fx:$('nitroFX').style.opacity,glass:$('glass').hidden};
  if(panel.open)panel.close();paused=false;silenciar();fecharCena();player.v=0;
  $('hud').hidden=true;$('hud').inert=true;$('glass').hidden=true;$('nitroFX').style.opacity=0;$('notice').hidden=true;$('cvHUD').hidden=false;
  t=0;casco=false;alternarTexto();const j=progresso().registros.findIndex(x=>!x);
  escolher(Number.isInteger(indice)&&M.casos[indice]?indice:Math.max(j,0));last=performance.now()
 }
 function sair(){
  calar();fase='';arraste=null;auto=false;
  $('cvHUD').hidden=true;$('cvMesa').textContent='';$('hud').hidden=false;$('hud').inert=false;
  $('glass').hidden=cityState.glass;$('nitroFX').style.opacity=cityState.fx;icons();fechar()
 }
 function pausa(){
  if(paused||!fase)return;
  const alvo=document.activeElement;calar();arraste=null;
  abrir('E1 &nbsp; / &nbsp; CENTRAL DOS VENTOS','Turno pausado',
   '<p>Ande com W A S D ou com as setas na tela. Segure Shift para correr. Arraste para olhar ao redor ou use as setas do teclado. E guia você até o posto. Andar cancela o guia.</p>'+
   '<p>C alterna o corte da turbina. V liga o som. Na bancada, arraste a cena ou mude de vista pelos botões. Ajuste os controles até cumprir todas as metas e faça o cálculo. A dica, as fórmulas abertas no cálculo e o primeiro erro marcam a resolução com apoio.</p>'+
   '<p>Treino autoral pré-edital. Só a primeira conclusão de cada chamado fica registrada aqui. As questões do Plantão têm seu próprio histórico. Sair descarta o ajuste em curso.</p>'+
   '<div class="row">'+btn('Rua','Cidade')+btn('Plantao','Plantão')+btn('Seletor','Chamados')+btn('Voltar','Retomar').replace('<button','<button class="primary"')+'</div>','sop');
  function voltar(){fechar();ligarSom();alvo?.focus({preventScroll:true})}
  $('close').onclick=voltar;on('Voltar',voltar);on('Rua',sair);on('Plantao',()=>{sair();plantao.central()});on('Seletor',()=>{voltar();escolher(i)})
 }
 function alternarTexto(){
  $('cvCorte').textContent=casco?'Ver corte':'Fechar carcaça';$('cvCorte').setAttribute('aria-pressed',String(!casco))
 }
 function alternar(){casco=!casco;alternarTexto();efeito('portal')}
 function mudar(f,html=''){
  const mesa=$('cvMesa');
  fase=f;tempo=0;arraste=null;auto=false;giro=0;limpar();ultima='';ligarSom();
  $('cvHUD').dataset.fase=f;mesa.hidden=f==='andar';$('cvRota').hidden=!mesa.hidden;
  mesa.innerHTML=html;mesa.scrollTop=0;
  $('cvLente').hidden=!['livre','calculo','ajuste'].includes(f);
  if(!$('cvLente').hidden)lentes();
  if(mesa.hidden)$('cvIr').focus({preventScroll:true});else mesa.focus({preventScroll:true});
  on('Lista',()=>escolher(i));on('Rua',sair);on('Livre',bancada)
 }
 function escolher(n){
  i=n;const c=ficha(),pr=progresso();
  livre=erro=apoio=usou=sucesso=false;valor='';config=[...c.inicio];d=M.calcular(config);
  const modulos=M.casos.map((a,j)=>'<button data-missao="'+j+'" aria-label="'+n2(j)+' '+a.nome+(pr.registros[j]?' concluído':'')+'" aria-pressed="'+(j===i)+'" class="'+(pr.registros[j]?'cvOk':'')+'">'+(j!==i&&pr.registros[j]?'✓':j+1)+'</button>').join('');
  mudar('lia',tag('SOP-CE &nbsp; / &nbsp; E1 • CICLO BRAYTON')+'<h2>'+c.nome+'</h2>'+
   '<div class="cvFala"><b>LIA &nbsp; / &nbsp; ENGENHEIRA</b><p>“'+c.fala+'”</p></div>'+
   '<div class="cvEntre"><b>Chamado '+n2(i)+'</b><span>'+M.postos[c.posto]+' &nbsp;·&nbsp; '+pr.total+' / 9</span></div>'+
   '<div class="cvPinos">'+modulos+'</div>'+
   btn('Comecar',pr.registros[i]?'Repetir chamado &nbsp; →':'Assumir chamado &nbsp; →',true)+
   linha(btn('Livre','Bancada livre'),btn('GPS','Marcar GPS'))+
   '<div class="cvEntre cvRodape"><span>'+(pr.local?'':'Só nesta sessão · ')+(pr.total===9?'Ignição liberada':'Pintura Ignição aos 9')+'</span>'+btn('Rua','Cidade')+'</div>');
  $('cvMesa').querySelectorAll('[data-missao]').forEach(b=>b.onclick=()=>{escolher(+b.dataset.missao);efeito('portal')});
  on('Comecar',()=>{x=0;z=9.55;rot=0;incl=.053;passos=0;agora=0;andar();efeito('largada')});
  on('GPS',()=>{sair();plantao.guiarVentos(i)})
 }
 function andar(){
  mudar('andar');$('cvTarefa').innerHTML=tag('POSTO 0'+(ficha().posto+1)+' &nbsp; / &nbsp; '+M.postos[ficha().posto])+'<b>'+ficha().nome+'</b><small>WASD para andar · Arraste para olhar</small>';
  $('cvPonto').hidden=true;guia()
 }
 function ir(){
  if(fase!=='andar')return;
  if(auto){auto=false;guia();return}
  if(Math.hypot(xs[ficha().posto]-x,z-2.87)<1.3||calmo.matches){ajuste();return}
  auto=true;guia()
 }
 function guia(){
  const a=ficha().posto,dist=Math.hypot(xs[a]-x,z-2.87),s=auto?'Parar':dist<1.3?'Operar':'Ir ao posto';
  if(s!==ultima){ultima=s;$('cvIr').innerHTML='<kbd>E</kbd> '+s}
  const rotulo=(auto?'↓':'0'+(a+1))+' · '+F(Math.hypot(xs[a]-x,z-.74))+' m';
  if($('cvPonto').textContent!==rotulo)$('cvPonto').textContent=rotulo
 }
 function caminharAqui(dt){
  const press=k=>keys.has(k)?1:0;
  const frente=press('KeyW')-press('KeyS'),lado=press('KeyD')-press('KeyA'),h=press('ArrowLeft')-press('ArrowRight'),v=press('ArrowUp')-press('ArrowDown');
  if(frente||lado||h||v)auto=false;
  let dx=0,dz=0;
  if(auto){
   const ax=xs[ficha().posto]-x,az=2.87-z,len=Math.hypot(ax,az);
   if(len<.12){ajuste();return}
   const s=Math.min(3.95*dt/len,1);dx=ax*s;dz=az*s;
   const dir=Math.atan2(-ax,z-.74)-rot;rot+=Math.atan2(Math.sin(dir),Math.cos(dir))*(1-Math.exp(-dt*6));incl*=Math.exp(-dt*3)
  }else{
   const a=(press('ShiftLeft')||press('ShiftRight')?5.18:3.05)*dt/Math.max(1,Math.hypot(frente,lado));
   rot+=h*dt*2;incl=clamp(incl+v*dt*1.4,-.66,1.03);
   dx=a*(lado*Math.cos(rot)-frente*Math.sin(rot));dz=-a*(frente*Math.cos(rot)+lado*Math.sin(rot))
  }
  let nx=x+dx,nz=z+dz;const len=Math.hypot(nx+2.45,nz-2.25);
  if(len<.81){
   if(auto){nz=3.08}else{nx=-2.45+(nx+2.45)*.81/(len||1);nz=2.25+(nz-2.25)*.81/(len||1)}
  }
  const dist=Math.hypot(nx-x,nz-z);passos+=dist;agora=mix(agora,dist>.002?1:0,1-Math.exp(-dt*11));
  x=clamp(nx,-8.6,8.6);z=clamp(nz,1.65,11.35);guia()
 }
 function lentes(){
  $('cvLente').innerHTML=visoes.map((nome,j)=>'<button data-lente="'+j+'" aria-pressed="'+(vista===j)+'">'+nome+'</button>').join('');
  $('cvLente').querySelectorAll('button').forEach(b=>b.onclick=()=>{vista=+b.dataset.lente;giro=0;lentes();$('cvLente').children[vista].focus({preventScroll:true})})
 }
 function manual(){
  return '<details id="cvManual"><summary>Modelo, hipóteses e fórmulas</summary>'+
   '<p>Brayton fechado, ar ideal em regime permanente. Compressor e turbina isentrópicos. Sem perdas de pressão, variação de energia cinética ou potencial. Eixo e gerador ideais. Cores e rotação ilustrativas. Dados autorais.</p>'+
   '<p>T1 = 300 K · ṁ = 5 kg/s · cp = 1 kJ/(kg·K) · γ = 1,4. Use o fator exato a = (p2/p1)<sup>(γ−1)/γ</sup>. Pressões absolutas. T2 = a × T1 e T4 = T3 / a.</p>'+
   '<p>Após o compressor, o recuperador em contracorrente usa a descarga da turbina. No automático, ΔT = 0,75 × máx(0, T4 − T2). Desligado, ΔT = 0. T2R = T2 + ΔT e T4R = T4 − ΔT.</p>'+
   '<p>Potências e taxas em kW, tomadas em módulo. Pc = ṁ cp (T2 − T1), Pt = ṁ cp (T3 − T4), P = Pt − Pc. Qr = ṁ cp ΔT, Qe = ṁ cp (T3 − T2R), Qs = ṁ cp (T4R − T1). Rendimento η = P / Qe.</p>'+
   '<p>1 kW = 1 kJ/s. Trabalho específico em kJ/kg. Energia em kWh para potência em kW vezes duração em horas. O rendimento na tela é arredondado.</p></details>'
 }
 function limites(){
  return ficha().metas.map(([key,s,v])=>{
   const [nome,u]=M.medidores[key],ok=M.cumpre(d[key],s,v);
   return '<div class="cvMeta '+(ok?'cvOk':'')+'"><span>'+(ok?'✓ ':'○ ')+nome+'</span><b>'+F(d[key])+'</b><span>'+s+' '+v+' '+u+'</span></div>'
  }).join('')
 }
 function seletor(){
  const rotulos=['Fator térmico a','Topo T3 · K','Recuperador'];
  return [M.fatores.map(a=>'× '+F(a)),M.topos,['Desligado','Automático']].map((valores,j)=>{
   const fixo=!livre&&ficha().trava[j]>=0;
   return '<div class="cvSelect"><div class="cvEntre"><b>'+rotulos[j]+'</b><span id="cvStatus'+j+'"></span></div>'+
    (fixo?'<div class="cvFixo">Fixo &nbsp;·&nbsp; '+valores[config[j]]+'</div>':'<div class="cvLinha" aria-label="'+rotulos[j]+'">'+valores.map((s,k)=>'<button data-eixo="'+j+'" data-pos="'+k+'">'+s+'</button>').join('')+'</div>')+'</div>'
  }).join('')
 }
 function dados(){
  return '<div class="cvEntre"><b>Taxas e rendimento</b><b>A</b><b>Agora</b></div>'+Object.entries(M.medidores).map(([k,[nome,u]])=>
   '<div class="cvEntre"><span>'+nome+' · '+u+'</span><span>'+F(base[k])+'</span><b>'+F(d[k])+'</b></div>').join('')+
   '<small>A &nbsp;·&nbsp; × '+F(base.a)+' &nbsp; / &nbsp; '+base.t3+' K &nbsp; / &nbsp; '+(temporario[2]?'Auto':'Desligado')+'</small>'
 }
 function atualizar(){
  d=M.calcular(config);ligarSom();
  $('cvMesa').querySelectorAll('[data-eixo]').forEach(b=>b.setAttribute('aria-pressed',String(config[+b.dataset.eixo]===+b.dataset.pos)));
  $('cvStatus0').textContent='p2/p1 ≈ '+F(d.rp,3);
  $('cvStatus1').textContent=!livre&&ficha().campo==='t4'?'Saída da turbina oculta':'T4 = '+F(d.t4)+' K';
  $('cvStatus2').textContent=config[2]?(d.r>0?'Troca ativa':'Em desvio'):'Sem troca';
  $('cvMetas').innerHTML=livre?(grafico?diagramaVentos.svg(d):dados()):limites();
  if(livre){
   $('cvDados').setAttribute('aria-pressed',String(!grafico));$('cvGrafico').setAttribute('aria-pressed',String(grafico));
   $('cvMetas').classList.toggle('cvDiagrama',grafico);
   $('cvAmpliar').hidden=!grafico;$('cvExplica').hidden=!grafico;$('cvFixar').hidden=grafico;
   $('cvExplica').textContent=d.r>0?'Os anéis indicam 2R e 4R. A recuperação reduz o calor externo sem mudar os quatro estados principais.':'Nos trechos verticais, a entropia específica permanece constante. As curvas são isóbaras.'
  }
  if(!livre){
   const ok=M.atende(ficha(),config);
   $('cvValidar').disabled=!ok;$('cvValidar').textContent=ok?'Confirmar ajuste  →':'Cumpra todas as metas'
  }else $('cvSensores').textContent='T2   '+F(d.t2)+' K   ·   T2R   '+F(d.t2r)+' K   ·   T4R   '+F(d.t4r)+' K'
 }
 function ampliar(){
  if(!livre||paused||fase!=='livre')return;
  calar();arraste=null;
  abrir('BRAYTON &nbsp; / &nbsp; PLANTÃO SOP-CE','Temperatura e entropia',
   '<div id="cvTS">'+diagramaVentos.svg(d)+'</div>'+
   '<p>1 → 2 &nbsp; Compressão isentrópica. &nbsp; 3 → 4 &nbsp; Expansão isentrópica. Nas duas etapas verticais, Δs = 0.</p>'+
   '<p>2 → 3 &nbsp; Aquecimento a pressão constante. Δs = cp ln(T3/T2) = 1 × ln('+F(d.t3)+'/'+F(d.t2)+') ≈ '+F(Math.log(d.t3/d.t2),3)+' kJ/(kg·K). No percurso 4 → 1, a variação tem o mesmo módulo e sinal contrário.</p>'+
   '<p>'+(d.r>0?'O recuperador transfere '+F(d.r)+' kW da corrente de baixa para a de alta pressão. Os anéis marcam T2R = '+F(d.t2r)+' K e T4R = '+F(d.t4r)+' K.':config[2]?'T4 não supera T2. A descarga passa pelo desvio e não há recuperação.':'O recuperador está desligado.')+'</p>'+
   '<div class="row"><button class="primary" id="cvRetomar">Voltar aos controles</button></div>','sop cvGrande');
  $('close').onclick=$('cvRetomar').onclick=()=>{fechar();ligarSom();$('cvAmpliar').focus({preventScroll:true})}
 }
 function bancada(){
  livre=true;grafico=false;config=[1,1,0];base=M.calcular(config);temporario=[...config];ajuste()
 }
 function ajuste(){
  const c=ficha();vista=livre?0:c.posto+1;
  mudar(livre?'livre':'ajuste',tag(livre?'BRAYTON &nbsp; / &nbsp; SEM PONTUAÇÃO':'CHAMADO '+n2(i)+' &nbsp; / &nbsp; AJUSTE 1 DE 2')+
   '<h2>'+(livre?'Bancada livre':c.nome)+'</h2>'+
   (livre?linha(btn('Dados','Comparar A/B'),btn('Grafico','Diagrama T–s')):'')+
   '<div id="cvMetas" aria-live="polite" class="'+(livre?'cvTabela':'')+'"></div>'+seletor()+
   (livre?'<small id="cvSensores"></small><button id="cvAmpliar">Ampliar T–s e ver a conta</button><small id="cvExplica"></small>'+btn('Fixar','Fixar leitura atual em A',true):btn('Validar','Calcular',true))+
   linha(btn('Lista','Chamados'),livre?btn('Rua','Cidade'):btn('Andar','Andar'))+manual());
  on('Ampliar',ampliar);
  on('Dados',()=>{grafico=false;atualizar();$('cvMesa').scrollTop=0});on('Grafico',()=>{grafico=true;atualizar();$('cvMesa').scrollTop=0});
  on('Validar',calculo);on('Andar',andar);on('Fixar',()=>{temporario=[...config];base=d;atualizar();efeito('portal')});
  $('cvMesa').querySelectorAll('[data-eixo]').forEach(b=>b.onclick=()=>{
   const j=+b.dataset.eixo,k=+b.dataset.pos;
   if(!livre&&c.trava[j]!==-1||config[j]===k)return;
   config[j]=k;atualizar();efeito(!livre&&M.atende(c,config)?'largada':'portal')
  });
  atualizar()
 }
 function leituras(){
  const f=F;
  return [
   'T1 = 300 K &nbsp;·&nbsp; a = '+f(d.a),
   'P = '+f(d.p)+' kW &nbsp;·&nbsp; Pc = '+f(d.c)+' kW',
   'T4 = '+f(d.t4)+' K &nbsp;·&nbsp; T2 = '+f(d.t2)+' K &nbsp;·&nbsp; ε = 75%<br>ṁ = 5 kg/s &nbsp;·&nbsp; cp = 1 kJ/(kg·K)',
   'T3 = '+f(d.t3)+' K &nbsp;·&nbsp; a = '+f(d.a),
   'T2 = '+f(d.t2)+' K &nbsp;·&nbsp; T4 = '+f(d.t4)+' K &nbsp;·&nbsp; ε = 75%',
   'Qe = '+f(d.q)+' kW &nbsp;·&nbsp; P = '+f(d.p)+' kW',
   'Pc = '+f(d.c)+' kW &nbsp;·&nbsp; Pt = '+f(d.t)+' kW',
   'P = '+f(d.p)+' kW &nbsp;·&nbsp; ṁ = 5 kg/s',
   'P = '+f(d.p)+' kW &nbsp;·&nbsp; tempo = 45 min'
  ][i]
 }
 function calculo(){
  const c=ficha();if(!M.atende(c,config)||livre)return;
  mudar('calculo',tag('CHAMADO '+n2(i)+' &nbsp; / &nbsp; CÁLCULO 2 DE 2')+'<h2>'+c.nome+'</h2>'+
   '<div class="cvFala"><b>LEITURAS &nbsp; / &nbsp; BRAYTON IDEAL</b><p>'+leituras()+'</p></div>'+
   '<label for="cvValor">'+c.pergunta+' ('+c.un+')</label><div class="cvEntrada"><input inputmode="decimal" id="cvValor" autocomplete="off" placeholder="Valor exato" maxlength="14"><strong>'+c.un+'</strong></div>'+
   '<div role="status" id="cvRetorno"></div><p id="cvPista" hidden></p>'+btn('Enviar','Energizar circuito',true)+
   linha(btn('Dica','Pedir dica'),btn('Ajuste','Ajustes'))+'<small>Abrir as fórmulas aqui conta como apoio.</small>'+manual());
  const input=$('cvValor');input.value=valor;input.oninput=()=>{valor=input.value;$('cvRetorno').textContent=''};
  on('Ajuste',ajuste);on('Enviar',enviar);
  function dica(){apoio=true;$('cvPista').hidden=false;$('cvPista').textContent=c.dica;$('cvDica').disabled=true}
  on('Dica',dica);if(apoio)dica();
  $('cvManual').ontoggle=()=>{if($('cvManual')?.open&&fase==='calculo')usou=true};
  if(!matchMedia('(pointer:coarse)').matches)input.focus({preventScroll:true})
 }
 function enviar(){
  if(fase!=='calculo')return;
  const input=$('cvValor'),c=ficha(),r=M.conferir(c,config,input.value);
  if(r!=='certo'){
   if(r==='rever')erro=true;
   $('cvRetorno').textContent=r==='formato'?'Digite só o número, sem milhar. Use vírgula ou ponto e até três casas.':'Confira a unidade e tente de novo. '+c.dica;
   efeito('erro');input.select();return
  }
  const antes=progresso().registros[i];
  if(!mem.registrar(i,config,input.value,!erro&&!apoio&&!usou))return;
  if(plantao.chamadoVentos===i)novaRota(active);
  sucesso=true;bip(true);const pr=progresso();
  if(!muted&&ac){[392,587,784,988,1175].forEach((v,j)=>nota(ac.destination,ac.currentTime+.35+j*.09,v,v,.036,.46,'triangle'))}
  const lista=c.ids.filter(plantao.disponivelVentos);
  const proximo=M.casos.map((_,j)=>(i+1+j)%9).find(j=>!pr.registros[j]);
  notaLocal=antes?'Repetição · primeira marca mantida':pr.registros[i].direto?'Cálculo direto':'Cálculo com apoio';
  mudar('resultado',tag('REDE ATIVA &nbsp; / &nbsp; '+pr.total+' DE 9 CHAMADOS')+'<h2>'+(pr.total===9?'Costa acesa':F(d.p)+' kW na rede')+'</h2>'+
   '<div class="cvFala"><b>'+notaLocal+'</b><p>'+M.conta(c,d)+'</p></div><p>'+c.comentario+'</p>'+
   '<small>'+(pr.local?'':'Só nesta sessão · ')+pr.diretos+(pr.diretos===1?' cálculo direto':' cálculos diretos')+' nas primeiras conclusões</small>'+
   (pr.total===9?btn('Premio','Aplicar pintura Ignição',true):btn('Proximo','Próximo chamado &nbsp; →',true))+
   linha(btn('Lista','Chamados'),btn('Rua','Cidade'))+
   (lista.length?'<small>Questões relacionadas do Plantão · sair para estudar</small><div class="cvLinha">'+lista.map(id=>btn('Q'+id,id)).join('')+'</div>':''));
  lista.forEach(id=>on('Q'+id,()=>{if(plantao.disponivelVentos(id)){sair();plantao.reverSol(id)}}));
  on('Premio',()=>{if(progresso().total===9){sair();pilot.paint=22;pintar();guardarPiloto();garagem()}});
  on('Proximo',()=>escolher(proximo))
 }
 function tecla(e){
  if(e.code==='Escape'){e.preventDefault();if(!e.repeat)pausa();return}
  if(e.target===$('cvValor')&&!['KeyC','KeyV'].includes(e.code)){
   if(e.code==='Enter'||e.code==='NumpadEnter'){e.preventDefault();if(!e.repeat)enviar()}
   return
  }
  if(e.repeat||e.code==='Tab')return;
  if(e.code==='KeyC')alternar();
  else if(e.code==='KeyV'){som();ligarSom()}
  else if(fase==='andar'&&e.code==='KeyE')ir();
  else if(fase==='andar'&&/^(Key[WASD]|Arrow(Left|Right|Up|Down)|Shift(Left|Right))$/.test(e.code))keys.add(e.code);
  else return;
  e.preventDefault()
 }
 function quadro(dt){
  t+=dt;tempo+=dt;
  if(fase==='andar')caminharAqui(dt);
  const W=innerWidth,H=innerHeight,pe=matchMedia('(max-width:680px) and (orientation:portrait), (max-width:520px)').matches;
  const mesa=$('cvMesa'),emPe=fase==='andar',rosto=fase==='lia'||fase==='resultado';
  const b=mesa.getBoundingClientRect(),margem=emPe?0:pe?1-b.top/H:1-b.left/W;
  const h=pe&&!emPe?H*(1-margem):H,w=pe?W:W*(1-margem),ar=w/h;
  const nivel=d.p/2100;
  let alvo,angulo;
  if(emPe){
   const altura=1.65+(calmo.matches?0:Math.sin(passos*4)*agora*.036);
   cam.position.set(x,altura,z);alvo=V(x-Math.sin(rot)*6,altura+Math.tan(incl)*6,z-Math.cos(rot)*6);
   angulo=ar<1?79:58
  }else if(rosto){
   const res=fase==='resultado',s=calmo.matches?0:Math.exp(-tempo*.8);
   cam.position.set((res?-2.88:-2.13)+.09*s,1.56,3.54+.21*s);
   alvo=V(-2.45,pe?1.50:1.41,2.25);angulo=Math.max(44,40/ar);
  }else{
   const [cx,cy,cz,raio,ax]=[[0,2.47,-3,12.9,0],[-4,2.19,-3.08,5.42,.35],[0,2.19,-3,4.1,-.47],[4.07,4.28,-3,4.28,-.33]][vista];
   const a=ax+giro;cam.position.set(cx+Math.sin(a)*raio,cy+(vista===3?.32:1.14),cz+Math.cos(a)*raio);
   alvo=V(cx,cy,cz);angulo=Math.min(91,Math.max(vista?48:38,(vista?51:62)/ar))
  }
  cam.lookAt(alvo);cam.aspect=W/H;
  cam.fov=pe&&!emPe?Math.min(153,360/Math.PI*Math.atan(Math.tan(angulo*Math.PI/360)/(1-margem))):angulo;
  cam.updateProjectionMatrix();
  if(!emPe){
   cam.projectionMatrix.elements[pe?9:8]=pe?-margem+.065:margem;
   cam.projectionMatrixInverse.copy(cam.projectionMatrix).invert()
  }
  cam.updateMatrixWorld();
  if(emPe){
   const p=V(xs[ficha().posto],2.1,.74).project(cam),el=$('cvPonto');
   el.hidden=p.z>1||p.z<0||Math.abs(p.x)>1||p.y>1||p.y<-.75;
   if(!el.hidden){el.style.left=clamp((p.x+1)*W/2,53,W-53)+'px';el.style.top=clamp((1-p.y)*H/2,82,H-110)+'px'}
  }
  const {x:px,y:py,z:pz}=cam.position;
  lia.animar(dt,t,px,py,pz,rosto&&tempo<4.4,fase==='lia'?(tempo<2?'boas':'motor'):sucesso?'acerto':erro?'duvida':'espera');
  casa.animar(dt,t,nivel,sucesso);
  motorV.animar(dt,t,nivel,sucesso,!casco,d.r>0);
  const regs=progresso().registros;
  paineis.forEach((f,j)=>f(d,livre||sucesso?-1:ficha().posto,M.casos.every(c=>c.posto!==j||regs[c.i]),t));
  opticaOrla.render({ev:0,estilo:0,foco:cam.position.distanceTo(alvo),desfoque:rosto?5:0},casa.cena,cam)
 }
 return {entrar,perto,faixa,pausa,quadro,tecla,get ativa(){return !!fase},get premio(){return progresso().total===9},get progresso(){return progresso()},get estado(){return {fase,i,config:[...config],x,z,rot,incl,auto,casco,vista,giro,apoio,erro,som:!!audio}}}
})();
