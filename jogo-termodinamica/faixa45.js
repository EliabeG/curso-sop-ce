'use strict';
// Faixa térmica. Só a direção comum pede travessias. Os veículos da cidade
// e as lentes usam a MESMA fase 4 da malha, agora prolongável por um pedido.
const faixa45=(()=>{
 const pontos=cruzamentosOrla.map(({x,z},i)=>({x,z,i,luz:malhaUrbana.sinal(x,z)}));
 const duracao=11.8,distParada=19.3,faixa=12.4;
 let sinais,grupo=[],passagem=null,espera=0,ordem=0,ultimo=null,saldo=0,recorde=0;
 let saida=null;
 let avisoFinal=0,anterior='',rodada=null;
 const fmt=(x,n=1)=>x.toFixed(n).replace('.',',');
 const apto=()=>!intro&&!showroom&&!race&&!festival.ativo&&!resgate.ativo&&!rastro.ativo&&
  !vooLivre.ativo&&!arrancada.ativa&&!postalOrla.destino()&&!plantao.temRota&&!plantao.emProva;
 function montar(){
  sinais=sinaleira45.criar(pontos);
  $('teste45').onclick=exercicio;
  for(const p of pontos)sinais.exibir(p.i,0,0);
 }
 function retirar(conservar=false){
  saida=conservar?passagem:null;
  if(!saida)for(const c of grupo)if(c)c.root.visible=false;
  if(passagem){
   const p=passagem.p,l=p.luz;
   sinais.exibir(p.i,0,0);
   l.faixa45=false;
   // Na liberação normal a travessia já confirmou que os dois eixos
   // estão vazios. Um pedido abandonado ainda em amarelo segue o ciclo.
   if(passagem.aberta){l.eixo=0;l.fase=0;l.relogio=0}
  }
  passagem=null;rodada=null;anterior='';
  document.body.classList.remove('naFaixa45');
  $('passagem45').hidden=true
 }
 function sair(){
  if(passagem||avisoFinal||saida){retirar();avisoFinal=0}
 }
 function contexto(rua){
  if(!rua||!apto())sair()
 }
 function iniciar(p){
  if(saida)retirar();
  const l=p.luz;l.faixa45=true;
  if(l.fase===0||l.fase===2){l.fase++;l.relogio=0}
  const n=ordem++%3===2?2:3;
  passagem={p,aberta:false,antes:0,tempo:0,n,resto:duracao,parou:false,ultimo:0};
  const ix=(ordem-1)*3%8;
  for(let i=0;i<n;i++){
   const k=(ix+i)%8;
   const c=grupo[k]||(grupo[k]=elenco45.criar(k));
   c.root.visible=true;
   c.sentido=((i+ordem)%2?1:-1);
   c.z=p.z+faixa+.59*c.sentido;
   c.inicio=i===2?.95:i*.12;c.fim=duracao-(i===2?.12:1.14-i*.35);
   c.relogio=0;c.v=0;c.passo=0;c.indice=i;
   c.root.position.set(p.x-c.sentido*10.55,.17,c.z-(i===2?1.18*c.sentido:0));
   c.root.rotation.y=-c.sentido*Math.PI/2
  }
 }
 function desimpedida(p){
  const s=p.luz;
  // d <= -12,3 deixa de contar em dentro[] antes de a cauda sair da
  // zebra sul. Verificar também o envelope de toda a carroceria.
  if(s.fase!==4||s.relogio<.65||s.dentro[0]||s.dentro[1])return false;
  return !traffic.some(o=>{
   if(o.retorno)return false;
   const a=o.car.position;
   return Math.abs(a.x-p.x)<13.2&&Math.abs(a.z-p.z-faixa)<4.25
  })
 }
 function preparar(dt){
  if(!apto()){sair();return}
  espera=Math.max(0,espera-dt);
  if(avisoFinal>0){
   avisoFinal=Math.max(0,avisoFinal-dt);
   if(!avisoFinal){$('passagem45').hidden=true;anterior=''}
  }
  const a=player;
  if(!passagem&&!espera&&pilot.assist&&pilot.faixas!==false&&!walking&&a.v>.15&&Math.cos(a.yaw)>.94){
   const p=pontos.find(q=>Math.abs(q.x-a.x)<8.65&&a.z-q.z>=41&&a.z-q.z<76);
   if(p&&!traffic.some(o=>!o.retorno&&o.fz===-1&&Math.abs(o.car.position.x-a.x)<2.45&&
    o.car.position.z<a.z&&o.car.position.z>p.z+17.3))iniciar(p)
  }
  const g=passagem;if(!g)return;
  const p=g.p;
  if(!g.aberta){
   g.antes+=dt;
   if(walking||Math.abs(a.x-p.x)>10||a.z-p.z>81||a.z-p.z<18||g.antes>7.5){
    retirar();espera=6;return
   }
   if(desimpedida(p)){g.aberta=true;g.tempo=0}
  }
 }
 function frear(dt){
  const g=passagem;if(!g)return;
  const p=player,dz=p.z-g.p.z-distParada;
  // Forçar a parada no limite inclusive com turbo, ré ou derrapagem.
  if(dz<-.1||Math.abs(p.x-g.p.x)>12||!p.v||p.v*Math.cos(p.yaw-(p.slip||0))<=0)return;
  const limite=Math.min(Math.sqrt(19*Math.max(0,dz)),Math.max(0,dz)/dt);
  if(Math.abs(p.v)>limite||dz<.015){
   p.v=dz<.015?0:Math.sign(p.v)*limite;braking=true;accelerating=false
  }
 }
 function passo(dt,ti){
  const g=passagem;if(!g||!g.aberta)return;
  const perto=Math.abs(player.z-g.p.z-distParada)<.12&&Math.abs(player.x-g.p.x)<9.5;
  const parado=!walking&&perto&&player.v===0;
  if(!g.parou&&parado){
   g.parou=true;
   rodada=termica45.criar(ti,g.resto,done.includes(0))
  }else if(!parado)rodada=null;
  g.tempo=Math.min(duracao,g.tempo+dt);g.resto=duracao-g.tempo;
  if(rodada){
   termica45.medir(rodada,player.t,g.resto,cooling,dt);
   rodada.real=(rodada.real||0)+dt
  }
  if(g.resto<1e-7){
   if(rodada){
    ultimo={...rodada,duracao:rodada.real,nota:termica45.faixa(rodada,rodada.atual)};
    if(!ultimo.nota){saldo++;recorde=Math.max(recorde,saldo)}else saldo=0;
    avisoFinal=3.4;
    if(!ultimo.nota)efeito('largada')
   }
   retirar(true);espera=32
  }
 }
 function foco(){
  const g=passagem;
  return !g||!g.parou||walking||drag||mode!==0||movimentoSuave.matches||Math.abs(player.v)>.1?0:
   Math.min(1,Math.max(0,(g.tempo-g.ultimo)/1.2),g.resto/1.1)
 }
 function elenco(dt){
  const g=passagem||saida;if(!g)return;
  if(saida){
   g.tempo+=dt;
   if(g.tempo>duracao+18||Math.hypot(player.z-g.p.z-faixa,player.x-g.p.x)>58){retirar();return}
  }
  if(!g.parou)g.ultimo=g.tempo;
  if(!saida&&g.aberta)sinais.exibir(g.p.i,g.resto>3?1:2,Math.ceil(g.resto));
  for(const c of grupo){
   if(!c?.root.visible)continue;
   const s=c.sentido,d=c.fim-c.inicio,t=Math.max(0,Math.min(d,g.tempo-c.inicio)),r=.39;
   // Dois trechos com aceleração constante nas pontas. Cada passada
   // acompanha a distância exata, mesmo com quadros de durações diferentes.
   const vv=21.1/(d-r),u=vv*(t<r?t*t/(2*r):t>d-r?d-r-(d-t)**2/(2*r):t-r/2);
   const x=g.p.x+s*(u-10.55),guia=clamp((Math.abs(x-g.p.x)-9.72)*2.4,0,1);
   // O terceiro espera na outra borda e segue os demais. Cada um
   // dobra a esquina depois da guia e continua a pé pela calçada.
   const fila=c.indice===2?1-clamp((g.tempo-.53)/.85,0,1):0;
   const fim=Math.max(0,g.tempo-c.fim),curva=Math.min(1,fim/.54);
   const fora=Math.max(0,fim-.14)*(c.indice===2?1.36:1.63);
   const lateral=clamp(fora/1.35,0,1)*(s===1&&g.p.x===0?-.36:1.57);
   c.root.position.set(x+lateral*s,.022+.152*guia,c.z-1.18*s*fila+fora);
   c.root.rotation.y=-s*Math.PI/2*(1+curva);
   c.v=fim?curva*(c.indice===2?1.36:1.63):vv*Math.min(1,t/r,(d-t)/r);
   c.passo=4.7*(u+fora);c.relogio+=dt;
   c.abrigo=chuvaNaRua()>.35;c.pausa=c.v<.1;
   c.olhar=(u<1.4?.76*Math.sin(2.2*c.relogio+c.indice):.21*Math.sin(c.relogio*2.1))*s;
   c.animate(c.passo,c.v,c)
  }
 }
 function painel(dt){
  if(!passagem&&!avisoFinal&&!saida)return;
  elenco(dt);
  if(!passagem&&!avisoFinal)return;
  const g=passagem,m=rodada,box=$('passagem45');
  const jogar=!!m&&!!g;
  $('teste45').hidden=!!g;
  let titulo,dado,acao,tema='';
  if(g){
   const tempo=g.aberta?Math.ceil(g.resto)+' s':'';
   if(jogar){
    const f=termica45.faixa(m,m.previsao);
    const tecla=matchMedia('(pointer:coarse)').matches?'Ventilar':'Q';
    const ajuste=f<0?'Segure '+tecla:f>0?'Passou da meta':cooling?'Solte '+tecla+' agora':'Na faixa · aguarde';
    tema=f<0?'frio':f>0?'alto':'certo';
    titulo='Reduza U em '+m.lo+' a '+m.hi+' kJ';
    dado='Previsão ≈ '+fmt(m.previsao,0)+' kJ';
    acao=ajuste;
    const escala=100/(m.max*1.03);
    $('zona45').style.left=m.lo*escala+'%';
    $('zona45').style.width=(m.hi-m.lo)*escala+'%';
    $('agulha45').style.left=clamp(m.previsao*escala,0,100)+'%';
    $('atual45').style.width=clamp(m.atual*escala,0,100)+'%';
   }else{
    titulo='Travessia de pedestres';
    dado=walking?'Aguarde na calçada':g.parou?'Aguarde o verde':'Frenagem automática';
    acao=''
   }
   $('tempo45').textContent=tempo;
  }else{
   const m=ultimo,ok=!m.nota;
   tema=ok?'certo':'alto';titulo=ok?'Na faixa!  ×'+saldo:m.nota<0?'Faltou ventilar':'Ventilou demais';
   dado='ΔU = '+fmt(-m.atual)+' kJ';acao='Meta de redução · '+m.lo+' a '+m.hi+' kJ';
   $('tempo45').textContent=''
  }
  if(g){arrows.forEach(a=>a.visible=false);$('marker').hidden=true}
  box.hidden=false;
  const h=[titulo,dado,acao,tema].join('|');
  if(h!==anterior){
   anterior=h;
   $('lei45').textContent=titulo;$('dado45').textContent=dado;$('acao45').textContent=acao;
   $('trilho45').hidden=!jogar;box.dataset.fase=tema;
   document.body.classList.toggle('naFaixa45',!!g);
  }
 }
 function exercicio(){
  const m=ultimo;
  if(!m||plantao.emProva)return;
  const q=termica45.questao(m),num=v=>fmt(v/100,2),letra=i=>'ABCDE'[i];
  const botoes=q.opcoes.map((v,i)=>'<button class="secondary" data-opcao45="'+i+'"><b>'+letra(i)+'</b> '+num(v)+' kJ</button>').join('');
  abrir('E1 · SOP-CE · Questão autoral sem nota','O calor da sua parada',
   '<p>O carro ficou parado por <strong>'+num(q.tempo)+' s</strong>. O motor transferiu calor ao fluido à taxa constante de <strong>7 kW</strong>. A variação da energia interna do fluido foi <strong>ΔU = '+num(q.du)+' kJ</strong>.</p>'+
   '<p>Considere o fluido um sistema fechado, sem trabalho nem variações de energia cinética ou potencial. Use as leituras arredondadas acima como dados exatos. <strong>Quanto calor o fluido cedeu ao ambiente?</strong></p>'+
   '<section id="respostas45">'+botoes+'</section><div id="conta45" role="status"></div>'+
   '<div class="row"><button class="secondary" id="rever45">Ver a parada</button><button class="primary" id="jogar45">Voltar à cidade</button></div>');
  $('jogar45').onclick=fechar;
  $('rever45').onclick=ajudaFaixa;
  for(const btn of $('respostas45').children)btn.onclick=()=>{
   const v=q.opcoes[Number(btn.dataset.opcao45)],ok=v===q.saida;
   const i=q.opcoes.indexOf(q.saida);
   for(const b of $('respostas45').children){
    b.disabled=true;
    if(+b.dataset.opcao45===i)b.classList.add('boa45');else if(b===btn)b.classList.add('erro45')
   }
   const dica=v===-q.du?'Usar somente o oposto de ΔU ignora o calor fornecido pelo motor.':
    v===q.entrada?'Esse é o calor recebido do motor. Inclua a variação da energia interna.':
    v===-q.saida?'A questão pede o módulo do calor que saiu.':'Isole a saída na primeira lei e mantenha o sinal de ΔU.';
   $('conta45').innerHTML='<p><b>'+(ok?'Acertou!':'Resposta '+letra(i)+'.')+'</b> '+(ok?'O balanço considera o calor recebido e a variação de energia interna.':dica)+'</p>'+
    '<p>Entrada = 7 kJ/s × '+num(q.tempo)+' s = '+num(q.entrada)+' kJ.<br>ΔU = entrada − saída.<br>Saída = '+num(q.entrada)+' − ('+num(q.du)+') = <b>'+num(q.saida)+' kJ</b>.</p>'+
    '<button id="repetir45" class="secondary">Tentar de novo</button>';
   $('repetir45').onclick=exercicio;
   $('conta45').scrollIntoView({block:'nearest'})
  }
 }
 function ajudaFaixa(){
  const m=ultimo;
  abrir('SOP-CE · Primeira lei · Treino autoral','Faixa térmica',
   (m&&!plantao.emProva?'<button id="pergunta45" class="primary">Resolver a questão da última parada</button>':'')+
   '<p>Fora de rotas do Plantão e de atividades especiais, siga para o norte com o freio assistido ligado. Na primeira avenida, basta manter W ou ↑. Ao encontrar pedestres, o carro para e sai sozinho se o acelerador continuar pressionado.</p>'+
   '<p>Use <b>Q</b> ou o botão <b>Ventilar</b> até a marca branca entrar na zona verde. Solte para manter a previsão na meta. A barra cheia mostra a redução atual da energia interna U do fluido. A marca antecipa a redução total se você não ventilar mais até abrir o sinal.</p>'+
   (m?'<h2>Última parada</h2><p>Meta de redução de '+m.lo+' a '+m.hi+' kJ. Em '+fmt(m.duracao,2)+' s você ventilou por '+fmt(m.ventilou,2)+' s. O fluido passou de '+fmt(m.ti,2)+' °C para '+fmt(m.tf,2)+' °C.</p><p><b>ΔU = 20 × (T final − T inicial) ≈ '+fmt(-m.atual)+' kJ</b>. Cálculo antes do arredondamento. '+(m.nota===0?'Acertou a faixa.':m.nota<0?'Faltou retirar energia. Segure Q por mais tempo.':'Retirou energia demais. Solte Q um pouco antes.')+' Melhor sequência nesta partida · '+recorde+'.</p>':'')+
   '<h2>Por que continua esfriando?</h2><p>O carro parado fornece 7 kW ao fluido. A saída vale G × (T − 30) kW com T em °C. Se ela superar 7 kW, U cai. G vale 0,36 kW/K, mais 0,38 com o radiador da oficina e mais 1,6 ao ventilar. A bateria do ventilador é externa.</p>'+
   '<p>Modelo editorial com massa fixa, temperatura uniforme e capacidade térmica constante de 20 kJ/K. Sem trabalho do fluido nem mudanças de energia cinética ou potencial. A previsão aproxima o resfriamento contínuo sem ventilar. O resultado usa a simulação por passos, com os limites inclusivos antes de arredondar. Sem nota no Plantão.</p>'+
   '<div class="row"><button class="secondary" id="ligar45">Novas travessias · '+(pilot.faixas===false?'não':'sim')+'</button><button class="primary" id="voltar45">Voltar</button></div>');
   if($('pergunta45'))$('pergunta45').onclick=exercicio;
   $('ligar45').onclick=()=>{pilot.faixas=pilot.faixas===false;guardarPiloto();ajudaFaixa()};
   $('voltar45').onclick=$('close').onclick=ajuda
 }
 return {montar,preparar,frear,passo,painel,foco,contexto,ajudaFaixa,sair,
  get estado(){return passagem},get desafio(){return rodada},get resultado(){return ultimo},get serie(){return saldo}}
})();
