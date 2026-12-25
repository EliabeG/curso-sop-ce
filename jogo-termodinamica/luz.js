'use strict';
// Maré de Luz. Cada aceite vale para uma etapa explicitamente iniciada.
const luzOrla=(()=>{
 const P=progressoLuz,ler=P.leitura,ids=modeloLuz.rota;
 const postos=ids.map(id=>plantao.todos.find(q=>q.id===id).posto);
 const titulos=[
  'O primeiro café','O tanque do cais','Gelo na medida','Água para o palco',
  'Circuito de água','Vento a favor','Carga gelada','O limite da usina',
  'Receita da casa','Passagem de som'
 ];
 const falas=[
  'A orla prepara um show de drones. A equipe do café perdeu a regulagem do dosador. Vamos começar por lá.',
  'O pessoal do cais pediu uma leitura do tanque de ar. Confira a referência do manômetro antes da partida.',
  'A sorveteria precisa de 700 g de gelo. Quanto calor a máquina deve retirar da água a 0 °C?',
  'As torneiras da praça precisam de pressão. Confira a potência da bomba no reservatório.',
  'Os tubos acabaram de voltar da limpeza. Ajuste a potência transferida para a água do circuito.',
  'A turbina está de volta depois da revisão. Use as leituras do painel para conferir a potência de saída.',
  'As bebidas já estão no terminal. Calcule quanto o compressor precisa consumir para manter a câmara fria.',
  'Um fornecedor prometeu um novo rendimento para a usina. Confira o limite físico antes de aceitar a proposta.',
  'O controlador da cuba veio em outra escala. A confeiteira espera o sinal para retomar a produção.',
  'Falta o compressor da oficina. Confira a razão de pressões e libere o espetáculo da orla.'
 ];
 // Leitura das bancadas da campanha. As contas usam os dados editoriais de engenhariaE1.
 const contas={
  Q07:'O café esfria 25 °C e o leite aquece 45 °C. Com calores específicos iguais, a massa de leite é 162 × 25 / 45 = 90 g.',
  AV19:'Com massa fixa e volume constante, a pressão absoluta é proporcional à temperatura em kelvin. A leitura final é 150 × 440 / 300 = 220 kPa.',
  AV41:'Para congelar 0,700 kg a 0 °C, retire 0,700 × 334 = 233,8 kJ. O painel aceita 234 kJ. O arredondamento explica os 700,6 g previstos.',
  Q12:'Multiplique a vazão pelo aumento de pressão. A potência hidráulica vale 0,020 m³/s × 500 kPa = 10 kW.',
  AV69:'A água aquece 19 K. A potência recebida vale 1 × 4,2 × 19 = 79,8 kW. Ao ajustar 80 kW no painel, a saída prevista é 39,05 °C.',
  AV65:'A queda de entalpia é 800 − 700 = 100 kJ/kg. Com 2 kg/s, a potência da turbina é 200 kW.',
  Q17:'O COP de refrigeração divide o calor retirado por segundo pela potência elétrica. Para retirar 12 kW com COP 4, o compressor consome 12 / 4 = 3 kW.',
  AV38:'Use as temperaturas absolutas. O limite de Carnot é 1 − 280 / 500 = 0,44. O máximo é 44%.',
  AV06:'Para 44 °C, a conversão dá 44 × 1,8 + 32 = 111,2 °F. Ajuste 111 °F. A leitura inversa é cerca de 43,89 °C.',
  Q27:'Some a pressão atmosférica à leitura manométrica. A descarga absoluta é 600 + 100 = 700 kPa. A razão é 700 / 100 = 7.'
 };
 function conta(id){
  if(!contas[id]||plantao.bloqueadaLuz(id))return '';
  return '<div class="mlConta"><b>Como calcular · Ensaio '+id+'</b>'+contas[id]+'</div>'
 }
 const reduz=matchMedia('(prefers-reduced-motion: reduce)');
 const num=i=>String(i).padStart(2,'0');
 const on=(id,f)=>{if($(id))$(id).onclick=f};
 const tag=(id,txt,classe='')=>'<button id="'+id+'" class="'+classe+'">'+txt+'</button>';
 let modo='',rel=0,selecionado=0,maquete,retorno,antes,show,parado=false,cap=-1,acorde=-1,trilha;
 function atualizarCapa(){
  const d=ler();
  $('mlHomeInfo').textContent=d.pronto?'Boreal liberada':d.n||d.emCurso?'Etapa '+(d.n+1)+' / 10':'Nova campanha'
 }
 const alerta=()=>ler().local?'':'<p class="mlAviso" role="status">Progresso disponível apenas nesta sessão.</p>';
 function faixa(){
  const d=ler();
  return tag('sLuz',icon('bolt')+'<b>Maré de Luz</b><span>'+(d.pronto?'Ver show e pilotar Boreal':d.n+' / 10 postos acesos')+'</span>'+icon('right'))
 }
 function rodape(q,info,certo){
  if(!info)return '';
  const aceso=info.fim;
  const rotulo=aceso?(info.pronto?'Assistir ao show':'Próxima etapa'):certo||info.tarefa==='questao'?'Fazer calibração':'Tentar de novo';
  return '<div class="mlPasso"><span>'+icon(aceso?'check':'bolt')+' Maré de Luz · '+(aceso?'Posto aceso · '+info.n+' / 10':info.tarefa==='ajuste'?'Ajuste registrado':info.tarefa==='questao'?'Questão já acertada':'Questão pendente')+'</span>'+tag('mlAvanca',rotulo+' '+icon('right'))+'</div>'+alerta()
 }
 function faixaAjuste(q){
  return P.vale(q.id)?'<div class="mlPista">Maré de Luz · '+(ler().n+1)+' / 10 · '+(ler().tarefa==='questao'?'Falta calibrar':ler().tarefa==='ajuste'?'Falta acertar a questão':'Ajuste e questão')+'</div>'+alerta():''
 }
 function somIcone(){$('mlSom').innerHTML=icon(muted?'mute':'sound')}
 function sons(){som();somIcone();if(muted)cortarSom();else acorde=-1}
 function construir(){
  const area=$('mlArea');
  for(const [i,p] of postos.entries()){
   const b=document.createElement('button');b.dataset.ml=i;b.setAttribute('aria-label',(i+1)+' · '+p.nome);
   b.innerHTML='<b>'+num(i+1)+'</b>'+icon('check');area.appendChild(b);
   b.onclick=()=>{selecionado=i;ficha();b.focus({preventScroll:true})}
  }
  maquete=criarMaqueteLuz(postos)
 }
 function ficha(){
  const d=ler(),i=selecionado,id=ids[i],p=postos[i],hoje=i===d.n;
  const reserva=plantao.bloqueadaLuz(id);
  const etapa=hoje?'Etapa atual':i<d.n?'Posto aceso':'A seguir';
  const volta=tag('mlAtual','Ir à etapa '+num(d.n+1)+' '+icon('right'),'mlPrincipal');
  const acoes=d.pronto?tag('mlFesta','Ver espetáculo '+icon('right'),'mlPrincipal')+tag('mlKit',icon('moto')+' Pilotar Boreal'):
   !hoje?volta:reserva?tag('mlProva','Continuar prova '+icon('right'),'mlPrincipal'):
   (d.tarefa?tag('mlContinuar',(d.tarefa==='ajuste'?'Responder '+id:'Concluir calibração')+' '+icon('right'),'mlPrincipal'):'')+
   tag('mlMoto',icon('moto')+' Pilotar até lá '+icon('right'),d.tarefa?'mlSegundo':'mlPrincipal')+
   '<div class="mlDupla">'+tag('mlCarro',icon('car')+' Carro')+tag('mlDireto','Ir ao posto')+'</div>';
  const info=reserva?'Missão reservada. Conclua a prova rápida para consultar o cálculo.':d.pronto?'Você acendeu todos os postos. Selecione um ponto do mapa para rever o tema da vistoria ou assista ao espetáculo na baía.':
   falas[i];
  const missao=hoje&&!reserva?'<div class="mlItens"><span>'+icon(d.tarefa==='ajuste'?'check':'tool')+(d.tarefa==='ajuste'?'Calibrado':'Calibrar')+'</span><span>'+icon(d.tarefa==='questao'?'check':'flag')+(d.tarefa==='questao'?'Acertou ':'Acertar ')+id+'</span></div>':'';
  $('mlFicha').innerHTML='<div class="mlSelo">'+(d.pronto?'CAMPANHA CONCLUÍDA':'CAMPANHA')+' <i> / </i> '+num(d.n)+' DE 10</div>'+
   '<h1>MARÉ DE <em>LUZ</em></h1><div class="mlSeq">'+ids.map((_,j)=>'<i class="'+(j<d.n?'feita':j===d.n?'agora':'')+'"></i>').join('')+'</div>'+
   '<div class="mlEp">'+(d.pronto?'Arraia 660 · Edição Boreal':num(i+1)+' &nbsp; / &nbsp; '+(reserva?'Reservada':titulos[i]))+'</div>'+
   '<h2>'+(d.pronto?'A baía é sua':p.nome)+'</h2>'+
   '<div class="mlTema">'+(d.pronto?id+' · '+p.nome+' · '+p.tema:p.tema)+'</div>'+
   (i<d.n&&!reserva?conta(id):'<p>'+info+'</p>')+missao+'<div class="mlBotoes">'+acoes+'</div>'+
   (!d.pronto?'<div class="mlNota">'+(hoje?'Dez postos acendem o céu e liberam a Arraia Boreal.':etapa+' · '+id+' · Siga a ordem do circuito.')+'</div>':'')+
   alerta()+(d.emCurso?tag('mlPausa','Suspender campanha'):'');
  const nos=document.querySelectorAll('#mlArea [data-ml]');
  nos.forEach((b,j)=>{
   b.setAttribute('aria-pressed',String(j===i));
   b.setAttribute('aria-label',(j+1)+' · '+postos[j].nome+' · '+(j<d.n?'Aceso':j===d.n?'Atual':'Pendente'));
  });
  $('mlLado').scrollTop=0;
  on('mlMoto',()=>partir('moto'));on('mlCarro',()=>partir('carro'));on('mlDireto',()=>partir('direto'));
  on('mlProva',()=>partir('prova'));on('mlContinuar',()=>partir(d.tarefa==='ajuste'?'questao':'direto'));
  on('mlAtual',()=>{selecionado=d.n;ficha();focar()});on('mlPausa',()=>{P.pausar();sair();aviso('Campanha suspensa · Retome com 0')});
  on('mlFesta',espetaculo);on('mlKit',premio)
 }
 function focar(){$('mlFicha').querySelector('.mlPrincipal')?.focus({preventScroll:true})}
 function partir(tipo){
  const id=ler().alvo;
  if(!id||id!==ids[selecionado])return;
  const reserva=plantao.bloqueadaLuz(id);
  if(!reserva&&!P.aceitar(id))return;
  sair();plantao.partirLuz(id,reserva?'prova':tipo)
 }
 function abrirMapa(final=false){
  if(modo)return;
  if(panel.open)fechar();
  fecharCena();limpar();silenciar();
  retorno={vidro:$('glass').hidden,nitro:$('nitroFX').style.opacity};
  $('glass').hidden=$('notice').hidden=true;$('nitroFX').style.opacity=0;
  $('hud').inert=$('hud').hidden=true;$('ml').hidden=false;
  if(!maquete)construir();
  const d=ler();selecionado=Math.min(d.n,9);
  rel=0;modo='mapa';$('ml').dataset.fase=modo;
  on('mlSom',sons);on('mlSair',voltar);on('mlCidade',sair);
  on('mlPlantao',()=>{sair();plantao.central()});
  on('mlVoltar',()=>pular(-1));on('mlFrente',()=>pular(1));on('mlTocar',()=>pausar(!parado));on('mlPremio',premio);
  somIcone();ficha();focar();last=performance.now();
  if(final&&d.pronto)espetaculo()
 }
 function voltar(){if(modo==='show'){restaurar();ficha();focar()}else sair()}
 function sair(){
  if(!modo)return;
  if(modo==='show')restaurar();
  modo='';$('ml').hidden=true;$('hud').inert=$('hud').hidden=false;
  $('glass').hidden=retorno.vidro;$('nitroFX').style.opacity=retorno.nitro;
  limpar();last=performance.now();lastHud=-1;atualizarCapa();hud()
 }
 function premio(){
  if(!ler().pronto)return;
  sair();motoOrla.equiparBoreal();plantao.moto(plantao.todos.find(q=>q.id==='Q07'))
 }
 // O espetáculo usa a cidade de verdade. A câmera e a iluminação voltam ao estado de entrada.
 // Reflexos estilizados. A faixa de cor amostra a distribuição horizontal das luzes.
 function criarOndas(){
  const N=160,rgba=new Uint8Array(4*N),energia=new Float32Array(3*N);
  const rastro=new T.DataTexture(rgba,N,1,T.RGBAFormat);rastro.magFilter=rastro.minFilter=T.LinearFilter;
  const onda=new T.ShaderMaterial({uniforms:{lampadas:{value:rastro},t:{value:0}},transparent:true,depthWrite:false,
   blending:T.AdditiveBlending,vertexShader:`
   varying vec3 p;
   void main(){p=(modelMatrix*vec4(position,1.)).xyz;gl_Position=projectionMatrix*viewMatrix*vec4(p,1.);}`,
   fragmentShader:`
    varying vec3 p;
    uniform sampler2D lampadas;uniform float t;
    void main(){
      float x=p.x,z=p.z;
      float u=(cameraPosition.x-136.)/max(1.,cameraPosition.x-x);
      float d=sin(2.9*x+.92*sin(z*.65+t*.89)+t*1.3)+.68*sin(.83*z+8.5*x-.88*t)+.46*sin(14.7*x+z*2.4+t*.73);
      float q=.5+(110.-cameraPosition.z-(z-cameraPosition.z)*u+2.4*d+sin(4.1*x)*2.1)/112.;
      float corte=smoothstep(0.,.06,q)*(1.-smoothstep(.94,1.,q));
      vec3 brilho=texture2D(lampadas,vec2(q,.5)).rgb;
      float ondula=pow(max(.0,.39+.26*d),3.);
      float incid=smoothstep(44.,92.,x)*(1.-smoothstep(154.,238.,x));
      vec3 fundo=mix(vec3(.95,.34,.25),vec3(.09,.76,1.),.5+.45*sin((z-110.)*.103+d*.17));
      float faixa=pow(abs(sin(z*.13+d*.16)),12.);
      gl_FragColor=vec4(brilho*incid*corte*(.10+1.25*ondula)+fundo*faixa*ondula*.29,1.);
    }`});
  const piso=new T.Mesh(new T.PlaneGeometry(210,690),onda);piso.rotation.x=-Math.PI/2;
  piso.position.set(144,-.636,110);piso.renderOrder=5;scene.add(piso);
  return {piso,atualizar(t){
   const g=show.root.children[0].geometry,a=g.attributes.position,cor=g.attributes.lampada;
   energia.fill(0);
   for(let i=0;i<g.drawRange.count;i++){
    const ind=Math.round((.5+a.getX(i)/112)*N),w=cor.getW(i);
    for(let k=-3;k<=3;k++){
     const j=3*(ind+k);if(j<0||j>=energia.length)continue;
     const r=w*(4-Math.abs(k))*.25;
     energia[j]+=cor.getX(i)*r;energia[j+1]+=cor.getY(i)*r;energia[j+2]+=cor.getZ(i)*r
    }
   }
   for(let i=0;i<N;i++){
    for(let k=0;k<3;k++)rgba[4*i+k]=255*(1-Math.exp(-energia[3*i+k]*.024));
    rgba[4*i+3]=255
   }
   rastro.needsUpdate=true;onda.uniforms.t.value=t
  }}
 }
 let reflexos;
 function espetaculo(){
  if(modo!=='mapa'||!ler().pronto)return;
  if(!show){show=criarConstelacao();scene.add(show.root);show.root.rotation.y=Math.PI/2;reflexos=criarOndas()}
  antes={pos:camera.position.clone(),rot:camera.quaternion.clone(),fov:camera.fov,aspect:camera.aspect,noite,nevoa:scene.fog.density,
   zona:zona.visible,arrows:arrows.map(a=>a.visible)};
  if(!noite)mudarLuz();
  scene.fog.density=.0021;zona.visible=false;arrows.forEach(a=>a.visible=false);
  show.root.visible=reflexos.piso.visible=true;rel=0;cap=-1;modo='show';$('ml').dataset.fase=modo;
  $('mlSair').ariaLabel='Voltar ao circuito';$('mlShow').hidden=false;
  pausar(false);$('mlTocar').focus({preventScroll:true});quadro(0)
 }
 function pausar(p=true){
  if(modo!=='show')return;
  parado=p;$('mlTocar').textContent=p?'Retomar':'Pausar';if(p)cortarSom();last=performance.now()
 }
 function restaurar(){
  cortarSom();show.root.visible=reflexos.piso.visible=false;modo='mapa';$('ml').dataset.fase=modo;
  $('mlShow').hidden=true;$('mlSair').ariaLabel='Voltar à cidade';
  const a=antes;if(noite!==a.noite)mudarLuz();
  camera.position.copy(a.pos);camera.quaternion.copy(a.rot);
  camera.fov=camera.aspect===a.aspect?a.fov:camera.aspect<1?72:57;
  camera.updateProjectionMatrix();camera.updateMatrixWorld();scene.fog.density=a.nevoa;
  zona.visible=a.zona;arrows.forEach((o,i)=>o.visible=a.arrows[i]);
  atualizarMundo(elapsed);rel=0;parado=false;antes=null;last=performance.now()
 }
 function pular(d){
  if(modo!=='show')return;
  rel=((Math.floor(rel/9)+4+d)%4)*9+1.4;
  cortarSom();quadro(0)
 }
 function cortarSom(){
  if(!trilha)return;
  trilha.gain.setTargetAtTime(0,ac.currentTime,.027);trilha=null;acorde=-1
 }
 function musica(){
  if(muted||!ac||!radio||parado)return;
  const tempo=Math.floor(rel*8/3);
  if(!trilha){trilha=ac.createGain();trilha.gain.value=.68;trilha.connect(ac.destination)}
  if(acorde===tempo)return;
  acorde=tempo;
  const a=ac.currentTime,g=trilha,b=tempo%6,acordes=[[45,52,55,60,64],[41,48,52,57,60],[48,52,55,59,62],[43,50,55,57,62]];
  const notas=acordes[Math.floor(tempo/6)%4],hz=n=>440*2**((n-69)/12);
  if(!b){
   for(const i of notas)nota(g,a,hz(i+12),hz(i+12)*1.003,.038,3.65,'triangle',.33);
   nota(g,a,hz(notas[0]-12),hz(notas[0]-12),.175,2.9,'sine',.095)
  }
  if(tempo%3===0)nota(g,a,124,33,.11,.29);
  const alto=hz(notas[[1,2,3,2,4,3][b]]+12*(1+Number(tempo>23&&tempo<72)));
  nota(g,a,alto,alto,.075,1.18,'sine',.011);
  nota(g,a+.18,alto*2,alto*2,.014,.72,'sine',.018)
 }
 function exibir(){
  const fase=Math.floor(rel/9);
  if(cap!==fase){
   cap=fase;$('mlObra').textContent=['Voo da arraia','Sol de Costa Clara','Turbina de luz','Céu em festa'][cap]
  }
  const t=reduz.matches?0:rel;
  show.atualizar(rel,reduz.matches);reflexos.atualizar(t);
  const x=136,z=110,a=.19*Math.sin(t*.23)-.15,h=48;
  show.root.position.set(x,h,z);
  const aspecto=camera.aspect,dist=103+7*Math.cos(t*.33);
  camera.position.set(x+dist*Math.cos(a),27+Math.sin(t*.28)*3,z+dist*Math.sin(a));
  camera.lookAt(x,h-8,z);camera.fov=2*Math.atan(Math.max(.501,.58/aspecto))*180/PI;
  camera.updateProjectionMatrix();camera.updateMatrixWorld();
  atualizarMundo(elapsed+t);portoAereo.ocultarBaloes();opticaOrla.render();
  $('mlTempo').firstElementChild.style.transform='scaleX('+rel/show.duracao+')';musica()
 }
 function quadro(dt){
  if(!modo)return;
  if(modo==='show'){
   if(!parado)rel=(rel+dt)%show.duracao;
   exibir()
  }else{
   rel+=dt;maquete.desenhar(rel,ler().n,selecionado,reduz.matches)
  }
 }
 function tecla(e){
  const k=e.code;
  if(k==='Tab'||(k==='Enter'||k==='Space')&&e.target.matches('button'))return;
  e.preventDefault();if(e.repeat)return;
  if(k==='Escape'||k==='Digit0'||k==='Numpad0')return voltar();
  if(k==='KeyV')return sons();
  if(k==='KeyK'){sair();plantao.central();return}
  if(k==='ArrowRight'||k==='ArrowLeft'){
   const d=k==='ArrowRight'?1:-1;
   if(modo==='show')return pular(d);
   selecionado=(selecionado+d+10)%10;ficha();focar();return
  }
  if(modo==='show'){if(k==='Space'||k==='KeyH'||k==='Enter')pausar(!parado);return}
  if(k==='KeyE'||k==='Enter')$('mlFicha').querySelector('.mlPrincipal')?.click()
 }
 // Feixes de luz sobre prédios próximos aos postos concluídos.
 let feixes;
 function criarFeixes(){
  const geo=new T.CylinderGeometry(2.9,.36,72,20,1,true);
  const mat=new T.ShaderMaterial({transparent:true,depthWrite:false,side:T.DoubleSide,blending:T.AdditiveBlending,
   uniforms:{tempo:{value:0}},vertexShader:`
   varying vec2 st;
   void main(){st=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
   fragmentShader:`
   varying vec2 st;uniform float tempo;
   void main(){float y=st.y;
    vec3 cor=mix(vec3(.12,.94,.89),vec3(.32,.44,.98),smoothstep(.15,.85,y));
    float raio=.66+.34*sin(st.x*25.13274+tempo);
    gl_FragColor=vec4(cor,(1.-y)*(1.-y)*raio*.49);
   }`});
  const conjunto=new T.InstancedMesh(geo,mat,20);conjunto.frustumCulled=false;scene.add(conjunto);
  const tmp=new T.Object3D();
  let anterior=-1;
  return (n,t)=>{
   conjunto.visible=n>0;
   if(!n||n===anterior&&reduz.matches)return;
   anterior=n;conjunto.count=n*2;
   const tempo=reduz.matches?0:t;mat.uniforms.tempo.value=tempo;
   for(let j=0;j<n;j++){
    const p=postos[j],x=Math.round(p.x/100)*100,base=x+(x===-400?21:-21);
    for(let k=0;k<2;k++){
     const a=(k===0?1:-1)*(.15+.09*Math.sin(tempo*.61+j*2.31));
     const b=.18*Math.cos(tempo*.41+j*1.47)+.1*(k?1:-1);
     tmp.rotation.set(b,0,a);
     tmp.position.set(0,36,0).applyQuaternion(tmp.quaternion);
     tmp.position.add(V(base,6,p.z));
     tmp.updateMatrix();conjunto.setMatrixAt(j*2+k,tmp.matrix)
    }
   }
   conjunto.instanceMatrix.needsUpdate=true
  }
 }
 function iluminar(t){
  const d=ler();
  const n=d.n&&noite&&!intro&&!showroom&&!modo&&!race&&!festival.ativo&&!vooLivre.ativo&&!arrancada.ativa&&!mareAlta.ativa&&!resgate.ativo&&!rastro.ativo&&!linha085.ativa&&!arquivoOrla.ativo?d.n:0;
  if(n&&!feixes)feixes=criarFeixes();
  if(feixes)feixes(n,t)
 }
 return {atualizarCapa,iluminar,conta,faixa,faixaAjuste,rodape,abrirMapa,quadro,tecla,pausar,get aberta(){return !!modo},
  get leitura(){return {...ler(),selecionado,modo,rel,parado}}}
})();

