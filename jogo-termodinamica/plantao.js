'use strict';
// Plantão SOP-CE. Progresso próprio, sem alterar as respostas nem as notas do curso.
const plantao=(()=>{
 const storage='orla-plantao-E1-1',postos=engenhariaE1.postos;
 const todos=[...bancoE1,...laudosE1].map(engenhariaE1.incluir);
 const porId=Object.fromEntries(todos.map(q=>[q.id,q])),av=todos.filter(q=>q.base==='AV');
 // A primeira volta passa por dez postos antes de repetir os temas.
 const giro=['AV26','AV19','AV06','Q04','AV38','Q12','Q11','Q27','AV74','Q17'].map(id=>porId[id]);
 const ordem=[...giro,...av.filter(q=>!giro.includes(q)),...todos.filter(q=>q.base!=='AV'&&!giro.includes(q))];
 let deRoteiro=false,obraAtiva=null,arquivo={},rodada=null,persistente=true,atual=null,combo=0,maximo=0,total=0,filtro='todos',local=-1,busca='',edicao=null;
 const r=q=>arquivo[q.id]||(arquivo[q.id]={});
 let ronda=plano37.criar();
 const natural=n=>Number.isSafeInteger(n)&&n>=0&&n<=1e7?n:0;
 const texto=s=>String(s??'').replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;');
 try{
  const d=JSON.parse(localStorage.getItem(storage)||'{}')||{};
  for(const q of todos){
   const a=d.itens?.[q.id];
   if(!a||typeof a!=='object')continue;
   const v=r(q);
   v.cal=a.cal===true;
   if(!q.vale){v.lido=a.lido===true;v.nota=typeof a.nota==='string'?a.nota.slice(0,3000):'';continue}
   v.n=natural(a.n);total+=v.n;v.c=Math.min(v.n,natural(a.c));v.primeira=!!v.c&&a.primeira===true;
   v.erro=!!v.n&&(!v.c||a.erro===true);v.vez=natural(a.vez);
  }
  ronda=plano37.ler(d.ronda37,porId,r);
  combo=natural(d.combo);maximo=Math.max(combo,natural(d.maximo));
  const t=d.rodada;
  if(Array.isArray(t?.ids)&&t.ids.length===5&&new Set(t.ids).size===5&&t.ids.every(i=>porId[i]?.base==='AV')&&Array.isArray(t.resp)&&t.resp.length<5&&t.resp.every((a,i)=>porId[t.ids[i]].opcoes.some(o=>o[0]===a)))rodada=t;
 }catch{persistente=false}
 function salvarFicha(){
  acesos=null;velas=null;
  try{localStorage.setItem(storage,JSON.stringify({itens:arquivo,combo,maximo,rodada,...(ronda.ids.length?{ronda37:ronda}:{})}));persistente=true}
  catch{persistente=false;const msg=$('sopLocal');if(msg)msg.hidden=false}
 }
 const concluida=q=>!!(q.vale?r(q).c:r(q).lido);
 const medalhas=()=>todos.filter(q=>q.vale&&r(q).cal&&r(q).c).length;
 const alvos=[3,15,50],pinturas=['Jangada','Serra azul','Caju'];
 const tinta=i=>i===16?inspecoesE1.total()===30:medalhas()>=alvos[i-13];
 const requisito=i=>i===16?'Localize as 30 peças nas vistorias 3D do Plantão. Faltam '+(30-inspecoesE1.total())+'.':'Acerte a questão e calibre o equipamento em '+alvos[i-13]+' missões pontuadas diferentes do Plantão SOP-CE.';
 const reservada=q=>!!rodada?.ids.includes(q.id);
 const pauta=q=>reservada(q)?'Na prova rápida':typeof pautas30==='undefined'?q.titulo:pautas30[q.id];
 const faltam=()=>ordem.filter(q=>r(q).erro).sort((a,b)=>r(a).vez-r(b).vez);
 function dadosRonda(acao='ver'){
  if(rodada||roteiro25.dados().atual())return null;
  const itens=ordem.filter(q=>q.vale).map(q=>{
   const a=arquivo[q.id]||{};
   return {id:q.id,posto:q.posto,base:q.base,titulo:pauta(q),vale:true,nTent:a.n||0,
    erro:!!a.erro,faltam:a.erro?Math.max(0,a.vez-total):0,reservada:reservada(q)}
  });
  if(!ronda.ids.length||acao==='nova'&&ronda.fim){
   const ids=plano37.propor(itens,player);
   if(acao==='ver'){
    const previa=plano37.criar(ronda.quantas);plano37.iniciar(previa,ids);
    return {...plano37.resumo(previa,itens),previa:true,persistente}
   }
   if(!livreAqui()||!plano37.iniciar(ronda,ids))return null;
   salvarFicha()
  }
  const d=plano37.resumo(ronda,itens);
  return d?{...d,persistente}:null
 }
 function objetivo(ignorar=null){
  const livre=q=>q!==ignorar&&!reservada(q);
  return faltam().find(q=>livre(q)&&r(q).vez<=total)||ordem.find(q=>livre(q)&&q.vale&&!r(q).n)||faltam().find(livre)||ordem.find(q=>livre(q)&&!concluida(q))||ordem.find(q=>livre(q)&&q.vale&&!r(q).cal)||av.find(livre);
 }
 const livreAqui=()=>!luzOrla.aberta&&!postalOrla.ativo&&!motoOrla.ativa&&!linha085.ativa&&!arquivoOrla.ativo&&!mareAlta.ativa&&!intro&&!showroom&&!race&&!arrancada.ativa&&!vooLivre.ativo&&!rastro.ativo&&!festival.ativo&&!resgate.ativo;
 function erroMerenda(i,direto=false){
  const u=contratoMerenda.unidades[i],livres=faltam().filter(q=>q.vale&&!reservada(q));
  return livres.find(q=>q.posto.i===u.posto)||(!direto&&livres.find(q=>u.grupos.includes(q.posto.i)))||null
 }
 function reverMerenda(id){
  if(livreAqui()&&porId[id]?.vale&&!reservada(porId[id]))questao(porId[id])
 }
 function guiarVentos(i){
  if(!livreAqui()||!modeloVentos.casos[i])return;
  if(typeof central30!=='undefined')central30.reset();
  postalOrla.cancelarRota();atual=null;
  obraAtiva={ventos:i,posto:{...postos[6],x:-400,z:-57,porta:null,nome:'Central dos Ventos',tema:'Av. Oeste · Ciclo Brayton'},id:'Ventos '+(i+1)};
  assisted=false;if(walking)caminhar();
  document.body.classList.add('emPlantao');fechar();aviso('Central dos Ventos · Siga o GPS ou entre com 3')
 }
 function guiarPulso(i,origem){
  if(!livreAqui()||!motorPulso.contratos[i])return;
  if(typeof central30!=='undefined')central30.reset();
  postalOrla.cancelarRota();atual=null;
  const p=postos[7];
  obraAtiva={pulso:i,origem:origem?.id,posto:{...p,x:nearest(p.x,roadsX),nome:'Galpão 06',tema:'Oficina das Dunas · Ensaio de pistão'},id:'Pulso '+(i+1)};
  assisted=false;if(walking)caminhar();
  document.body.classList.add('emPlantao');fechar();aviso('Galpão 06 · Siga o GPS ou abra o ensaio com 5')
 }
 function guiarMerenda(j,origem){
  const c=contratoMerenda.casos[j];
  if(!livreAqui()||!c||c.ret&&!merenda.estado.volta)return;
  if(typeof central30!=='undefined')central30.reset();
  postalOrla.cancelarRota();atual=null;
  const p=postos[c.u.posto];
  obraAtiva={j,origem:origem?.id,posto:{...p,x:nearest(p.x,roadsX)},id:'Merenda '+(j+1)};
  assisted=false;if(walking)caminhar();
  document.body.classList.add('emPlantao');fechar();aviso('Siga o GPS para a vistoria · 6 abre a operação')
 }
 function destino(){
  if(obraAtiva&&livreAqui()&&!postalOrla.destino())return obraAtiva.posto;
  if(!atual||!livreAqui()||postalOrla.destino())return null;
  const p=atual.posto;
  return walking&&p.porta!==null?{x:p.porta,z:p.z}:p;
 }
 function lojaPerto(){return atual&&atual.posto.porta!==null&&D(player,atual.posto)<8}
 function desativar(){if(typeof central30!=='undefined')central30.reset();volta27.cortar();deRoteiro=false;atual=null;obraAtiva=null;document.body.classList.remove('emPlantao')}
 function painel(){
  const p=(obraAtiva||atual).posto,d=destino(),tr=rota(player,d);
  near=D(player,d)<(walking&&p.porta!==null?3.7:6.35);
  const sair=p.porta!==null&&!walking,parado=walking||Math.abs(player.v)<=2;
  zona.visible=true;zona.position.set(d.x,walking&&p.porta!==null?.18:.047,d.z);
  const tag=icon(p.icone);
  const v=deRoteiro&&atual&&!obraAtiva&&etapaAtlas(atual)?roteiro25.dados().estado().viagem:null;
  const equipe=!obraAtiva&&typeof central30!=='undefined'&&central30.noAr(atual.id);
  const lugar=!obraAtiva&&!v&&!rodada&&!ronda.fim?ronda.ids.indexOf(atual.id):-1;
  const rotulo=lugar>=0?'Ronda '+(lugar+1)+' / 4  ·  '+atual.id:v?'Roteiro '+(v.feitas+1)+' / '+v.ids.length+'  ·  '+atual.id:(equipe?'Rádio 197  /  ':'Plantão SOP-CE  /  ')+(obraAtiva||atual).id;
  if($('label').textContent!==rotulo){$('taskIcon').innerHTML=tag;$('markerIcon').innerHTML=tag}
  $('label').textContent=rotulo;
  $('title').textContent=p.nome;
  $('goal').textContent=near?(parado?sair?'Desça e vá até a porta':'Abra o equipamento':'Freie até parar'):walking&&p.porta!==null?'Caminhe até a fachada':equipe?pauta(atual):p.tema;
  $('interact').hidden=!near;$('controls').hidden=near;
  const msg=parado?'<kbd>E</kbd> '+(sair?'Descer do carro':equipe?'Falar com Nina':'Fazer vistoria'):'Freie para inspecionar';
  if(near&&$('interact').innerHTML!==msg)$('interact').innerHTML=msg;
  painelTemperatura();guiar(tr);if(near)$('routeHint').hidden=true;
  mapaCanvas($('radar'),false,tr);mostrador();indicacao(tr);
 }
 function interagir(){
  const d=destino();
  if(!d||D(player,d)>=(walking&&(obraAtiva||atual).posto.porta!==null?3.7:6.35))return aviso('Siga o GPS até o posto de vistoria.');
  if(!walking&&Math.abs(player.v)>2)return aviso('Pare o carro antes de iniciar.');
  if(!walking&&!obraAtiva&&atual.posto.porta!==null){caminhar();aviso('Siga a pé até a porta de '+atual.posto.nome);return}
  player.v=0;
  if(obraAtiva){if(obraAtiva.ventos!==undefined)usinaVentos.entrar(obraAtiva.ventos);else if(obraAtiva.pulso!==undefined)pulsoOrla.iniciar(obraAtiva.pulso);else merenda.inspecionar(obraAtiva.j);return}
  if(typeof central30!=='undefined'&&central30.noAr(atual.id))return central30.chegou(atual,()=>instrumento(atual));
  instrumento(atual);
 }
 function navegar(q,rapido=false,turno=false){
  if(reservada(q))return questao(q);
  if(typeof central30!=='undefined')central30.reset();
  postalOrla.cancelarRota();obraAtiva=null;atual=q;deRoteiro=turno&&roteiro25.dados().atual()===q.id;assisted=false;
  const p=q.posto;
  if(rapido){
   player.x=p.x;player.z=p.z;walking=p.porta!==null;mode=0;player.yaw=0;
   if(walking){parked={x:p.x,z:p.z,yaw:0};player.x=p.porta;player.yaw=PI/2}
   recentrar();icons();moverTransito(0);
  }else if(walking)caminhar();
  if(rapido)volta27.cortar();else volta27.iniciar(q);
  document.body.classList.add('emPlantao');fechar();
  $('notice').hidden=true;
 }
 const tipo=q=>q.critico?'Estudo crítico · sem nota':q.aberto?'Laudo aberto · sem nota':q.base==='AV'?'Autoral · estilo Avalia':q.base==='CR'?'Prova anterior · outro concurso':'Fundamentos · autoral';
 const linha=q=>'<span class="sCod">'+q.id+'</span> '+tipo(q);
 const bot=(id,label,prior=false)=>'<button class="'+(prior?'primary':'secondary')+'" id="'+id+'">'+label+'</button>';
 const on=(id,fn)=>{if($(id))$(id).onclick=fn};
 const status=q=>reservada(q)?'Na prova':r(q).erro?'Rever':q.vale&&concluida(q)?(r(q).cal?'Selo':'Acerto'):!q.vale&&concluida(q)?'Revisto':r(q).cal?'Ajustado':q.vale?'Nova':'Sem nota';
 function tela(tag,titulo,html,cls=''){
  edicao=null;
  abrir(tag,titulo,'<p class="sWarn" id="sopLocal" '+(persistente?'hidden':'')+'>Sem armazenamento disponível. O progresso vale só nesta sessão.</p>'+html,'sop '+cls);
  // Uma única questão fica montada. A figura da CR68 pode ficar depois de duas tabelas.
  for(const img of panel.querySelectorAll('img[loading]'))img.loading='eager';
  for(const a of panel.querySelectorAll('a[href*="e1-termodinamica.html#"]')){
   const alvo=$(a.hash.slice(1));
   if(alvo&&panel.contains(alvo))a.onclick=e=>{
    e.preventDefault();
    for(let pai=alvo;pai&&pai!==panel;pai=pai.parentElement)if(pai.tagName==='DETAILS')pai.open=true;
    alvo.scrollIntoView({block:'start'})
   };
  }
  $('heading').tabIndex=-1;$('heading').focus({preventScroll:true});
 }
 function placar(){
  const selos=medalhas(),i=alvos.findIndex(a=>a>selos),feitas=todos.filter(q=>q.vale&&r(q).n).length;
  return '<div class="sStats">'+[
   [todos.filter(q=>q.vale&&r(q).c).length+' / 181','Questões com acerto'],
   [todos.filter(q=>r(q).primeira).length+' / '+feitas,'Acertos de primeira'],
   [combo+' · máx. '+maximo,'Em sequência · 1º envio'],
   [selos+(i<0?'':' / '+alvos[i]),i<0?'Pinturas de selos':'Pintura '+pinturas[i]]
  ].map(([a,b])=>'<div><b>'+a+'</b><small>'+b+'</small></div>').join('')+'</div>';
 }
 function diagnostico(){
  // Só o primeiro envio conta para o indicador. As autocorreções ficam fora do denominador.
  const linhas=postos.map(p=>{
   const grupo=todos.filter(q=>q.posto===p&&q.vale),n=grupo.filter(q=>r(q).n).length,
    acertos=grupo.filter(q=>r(q).primeira).length,pend=grupo.filter(q=>r(q).erro).length;
   return {p,n,acertos,pend,total:grupo.length}
  }).sort((a,b)=>b.pend-a.pend||a.n-b.n||a.p.i-b.p.i);
  tela('E1 &nbsp;/&nbsp; Desempenho local','Diagnóstico por tema',
   '<p>As barras mostram acertos no primeiro envio, erros iniciais e questões por fazer. Os erros pendentes diminuem quando você acerta a revisão. Toque em uma linha para treinar o tema.</p>'+
   '<div class="sBarKey"><b>Acertos iniciais</b><b>Erros iniciais</b><b>Por fazer</b></div>'+
   '<div class="sAnalysis">'+linhas.map(({p,n,acertos,pend,total})=>
    '<button data-area="'+p.i+'"><span>'+icon(p.icone)+p.tema+'</span><b>'+acertos+' / '+n+' no 1º envio</b><i style="--c:'+100*acertos/total+'%;--e:'+100*n/total+'%"></i><small>'+pend+' para rever · '+(total-n)+' por fazer</small></button>'
   ).join('')+'</div><p><small>181 questões pontuáveis. Os nove estudos críticos e os sete laudos de autocorreção ficam fora das barras. Estes dados não são uma previsão de nota.</small></p>'+bot('sBack','Plantão'));
  on('sBack',central);
  for(const b of panel.querySelectorAll('[data-area]'))b.onclick=()=>{local=+b.dataset.area;busca='';filtro='todos';lista()};
 }
 // O acerto e a calibração pertencem ao mesmo ID. O rádio tem critério próprio.
 const acessoMar=()=>mareMotor.campanha(todos.map(q=>({q,selo:q.vale&&!!r(q).cal&&!!r(q).c,
  disponivel:!rodada&&(q.vale?!!r(q).n:!!r(q).lido)})));
 let acesos=null,velas=null;
 function farois(){
  if(velas===null)velas=todos.reduce((m,q)=>q.vale&&arquivo[q.id]?.c?m|(1<<q.posto.i):m,0);
  return velas
 }
 function setores(){
  if(acesos===null)acesos=acessoMar().filter(s=>s.ativo).length;
  return acesos;
 }
 function sugerirMar(i){
  const grupo=ordem.filter(q=>q.posto.i===i&&q.vale&&!reservada(q)&&!(r(q).cal&&r(q).c));
  return grupo.find(q=>r(q).cal||r(q).c)||grupo[0]||null;
 }
 function escolherMar(i){
  const q=sugerirMar(i);
  if(q)ordemServico(q);else{local=i;busca='';filtro='todos';lista()}
 }
 const liberados=()=>ordem.filter(q=>!reservada(q)&&(q.vale?r(q).n:r(q).lido));
 const porAtender=()=>liberados().filter(q=>!chamadoE1.enviado(q));
 function comunicacao(ant=null){
  const lista=liberados(),novos=porAtender(),fila=novos.length?novos:lista,q=fila[(fila.indexOf(ant)+1)%fila.length];
  if(!q){
   tela('Equipe técnica · Rádio','Aguardando chamados',
    '<p>Envie uma questão ou conclua a revisão de um laudo. A equipe enviará uma nova situação sobre o mesmo assunto. Durante uma prova, os itens do bloco ficam reservados até a entrega.</p><div class="row">'+bot('sBack','Plantão')+bot('rrIniciar','Abrir questão',true)+'</div>');
   on('sBack',central);on('rrIniciar',()=>questao(objetivo()));return;
  }
  tela('Equipe técnica &nbsp; / &nbsp; '+q.id+' · '+(novos.length?novos.length+' pendentes':'Revisão livre'),texto(q.titulo),
   '<p class="sSource">A equipe aguarda sua orientação. Esta decisão é independente da nota de prova.</p><div class="ofChamada" id="rrAtender"></div><div class="row">'+bot('sBack','Plantão')+(fila.length>1?bot('rrAvancar','Trocar situação'):'')+'</div>');
  chamadoE1.mostrar($('rrAtender'),q,()=>comunicacao(q));
  on('sBack',central);on('rrAvancar',()=>comunicacao(q));
 }
 function campanha(final=false){
  if(!livreAqui())return;
  luzOrla.abrirMapa(final===true)
 }
 const bloqueadaLuz=id=>!porId[id]||reservada(porId[id]);
 function partirLuz(id,tipo){
  if(!livreAqui()||id!==progressoLuz.leitura().alvo)return;
  const q=porId[id];if(!q)return;
  if(reservada(q)||tipo==='prova')return prova();
  if(!progressoLuz.vale(id))return;
  if(tipo==='moto')return moto(q);
  if(tipo==='questao')return questao(q);
  if(tipo==='carro')return navegar(q);
  navegar(q,true);instrumento(q)
 }
 function moto(q){
  if(!livreAqui())return;
  q=q||atual||(!r(porId.Q07).n?porId.Q07:objetivo());
  if(reservada(q))return questao(q);
  if(panel.open)fechar();
  motoOrla.entrar(q,()=>{
   if(reservada(q))return questao(q);
   navegar(q,true);instrumento(q)
  })
 }
 const btnMoto=()=>'<button id="sMoto" class="secondary">'+icon('moto')+' Ir de moto</button>';
 // Projeção editorial para o mapa. Não inclui gabaritos, rascunhos nem respostas de uma prova.
 function fotoAtlas(){
  const itens=todos.map(q=>{
   const a=arquivo[q.id]||{},reserv=reservada(q);
   return {id:q.id,base:q.base,titulo:pauta(q),termos:reserv?'':q.titulo,posto:q.posto,vale:q.vale,
    critico:!!q.critico,aberto:!!q.aberto,cal:!!a.cal,c:a.c||0,nTent:a.n||0,lido:!!a.lido,erro:!!a.erro,faltam:a.erro?Math.max(0,a.vez-total):0,
    reservada:reserv,tipo:tipo(q),status:reserv?'Na prova':a.erro?'Rever':q.vale?a.c?(a.cal?'Selo':'Acerto'):a.cal?'Calibrada':'Nova':a.lido?'Revisto':'Sem nota'}
  });
  return {itens,atual:atual?.id,sugestao:objetivo()?.id}
 }
 function visitarAtlas(id,modo,emTurno=false){
  const q=porId[id];if(!q||!livreAqui())return;
  if(reservada(q))return prova();
  if(modo==='questao')return questao(q);
  if(modo==='moto')return moto(q);
  const direto=modo==='local';
  navegar(q,direto,emTurno);if(direto)instrumento(q)
 }
 function etapaAtlas(q){
  return deRoteiro&&atual===q&&roteiro25.dados().atual()===q.id&&!reservada(q)
 }
 function faixaAtlas(q,modo=''){
  if(!modo&&!etapaAtlas(q))return '';
  const d=roteiro25.dados().estado(),r=d.viagem;
  if(!r)return '';
  const n=modo==='ok'?r.feitas:r.feitas+1;
  return '<div class="a25Etapa"><span>'+icon(modo==='ok'?'check':'map')+' '+roteiro25.perfis[r.perfil]+' · '+n+' / '+r.ids.length+'</span>'+
   (modo==='ok'?bot('a25Proxima',d.alvo?'Próxima parada →':'Roteiro concluído →',true):
    modo==='erro'?bot('a25Rever','Tentar de novo',true):modo==='ler'?'Marque a revisão após comparar.':'Calibre e abra o exercício.')+'</div>'
 }
 function conviteRadio(q){
  if(typeof central30==='undefined'||atual||obraAtiva||rodada||roteiro25.dados().atual()||postalOrla.destino())return '';
  return '<button id="r30Atender">'+icon('sound')+'<span><b>Rádio 197 · '+q.id+'</b><small>'+texto(chamadas30[q.id])+'</small></span>'+icon('right')+'</button>'
 }
 function central(){
  if(!livreAqui())return;
  const q=atual||objetivo(),p=q.posto,err=faltam().length;
  tela('SOP-CE &nbsp;/&nbsp; Engenharia Mecânica &nbsp;•&nbsp; E1','Plantão de obras',
   '<button id="sBusca49"><svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="10.4" cy="10.4" r="6.9"/><path d="m16 16 5 5"/></svg><b>Buscar missão por assunto</b><span>197 missões</span>'+icon('right')+'</button>'+
   '<div class="sLead"><div><div class="tag">'+(atual?'GPS ligado':r(q).erro?'Revisão recomendada':'Próxima vistoria')+' &nbsp; / &nbsp; '+q.id+'</div><h2>'+p.nome+'</h2><p>'+p.historia+'</p><small>'+texto(pauta(q))+' &nbsp;·&nbsp; '+tipo(q)+'</small></div><div class="sLogo">'+icon(p.icone)+'</div></div>'+
   '<div class="row">'+bot('sDrive',atual?'Voltar ao percurso':'Dirigir até lá '+icon('right'),true)+(viagem40.disponivel(q.id)?bot('sTaxi40','Táxi 197 · treine a bordo'):'')+(drone43.disponivel(q.id)?bot('sDrone43','Drone Gavião'):'')+btnMoto()+bot('sWarp','Ir ao local')+bot('sQuick','Questão direta')+bot('sRali','Rali do Sol')+(atual?bot('sStop','Desmarcar GPS'):'')+'</div>'+
   costa44.faixa()+ronda37.faixa()+conviteRadio(q)+forro41.faixa()+neve39.faixa()+jato38.faixa()+teleferico36.faixa()+elevatoria35.faixa()+brigada33.faixa()+volta27.faixa()+hidro28.faixa()+
   '<button id="sAtlas">'+icon('map')+'<b>Mapa 3D</b><span>'+ (roteiro25.dados().atual()?'Retomar · '+roteiro25.dados().atual():'197 missões · 10 postos')+'</span>'+icon('right')+'</button>'+
   (obraAtiva?'<div class="row">'+bot('emRota','GPS · '+obraAtiva.posto.nome,true)+bot('emParar','Desmarcar GPS')+'</div>':'')+altitude23.faixa()+usinaVentos.faixa()+pulsoOrla.faixa()+merenda.faixa()+luzOrla.faixa()+feiraOrla.faixa()+linha085.faixa()+'<div class="arDupla">'+arquivoOrla.faixa()+mareAlta.faixa()+'</div>'+placar()+'<div class="sTasks">'+[
    ['sList','map','197 missões','10 postos na cidade'],
    ['sRound','flag',rodada?'Continuar '+(rodada.resp.length+1)+' / 5':'Prova rápida','5 autorais · correção ao fim'],
    ['sErrors','tool','Rever erros · '+err,'Retorno após 3 respostas']
   ].map(([id,ic,t,h])=>'<button id="'+id+'">'+icon(ic)+'<span><b>'+t+'</b><small>'+h+'</small></span></button>').join('')+'</div>'+
   '<details class="hint"><summary>Como jogar e interpretar os resultados</summary><p>Em cada bancada 3D, arraste para girar ou use as setas com a vista em foco. Localize componentes com os botões de 1 a 3. A tecla 0 recentraliza. Esta busca não vale pontos de prova. Encontrar as 30 peças libera a pintura Ametista.</p><p>Dirija ao posto e use E para inspecionar. Nas lojas, desça e caminhe até a fachada. O botão Ir ao local leva você direto à vistoria. K reabre este painel. Para ganhar um selo, calibre o equipamento e acerte a questão da mesma missão, em qualquer ordem. Os selos liberam pinturas na garagem (G).</p><p>O primeiro envio de cada questão pontuada fixa seu resultado inicial. Acertar na estreia aumenta a sequência. Um primeiro erro zera a sequência. Repetições servem para revisão. Os erros voltam à recomendação depois de outras três respostas pontuadas, ou antes se o banco acabar.</p><p>80 questões autorais no estilo Avalia, 30 de fundamentos e 80 de outros concursos, das quais 9 têm chave apenas documental. Mais 7 laudos de autocorreção. Alguns pares de itens treinam a mesma ideia. Os resultados incluem reexposição e não estimam aprovação. As vistorias são fictícias e os ensaios usam dados editoriais. As fontes externas opcionais exigem internet.</p></details>'+
   '<div class="sFoot"><small>Pré-edital independente · E1 Termodinâmica<br>Peças encontradas &nbsp; '+inspecoesE1.total()+' / 30 · Ametista</small>'+bot('rrAbrir','Rádio · '+porAtender().length)+bot('sDiag','Por tema')+bot('sFree','Voltar à cidade')+'</div>','sHome');
  if($('sDrone43'))on('sDrone43',()=>drone43.entrar(q.id));
  on('r30Atender',()=>central30.partir(q.id));
  on('sBusca49',()=>radar49.abrir('busca',$('sBusca49')));
  on('sCosta44',()=>costa44.abrir());
  on('sRonda37',()=>ronda37.abrir());on('sForro41',()=>forro41.entrar());
  on('sNeve39',()=>neve39.entrar());on('sJato38',jato38.entrar);on('sAereo36',teleferico36.entrar);on('sElevatoria35',elevatoria35.entrar);on('sBrigada33',brigada33.entrar);on('sHidro28',hidro28.entrar);on('sVolta27',()=>volta27.abrirVolta());
  on('sAtlas',()=>atlas25.abrirMapa(0,roteiro25.dados().atual()?'turnos':'postos'));
  on('sAltitude',()=>{fechar();altitude23.entrar()});on('sVentos',()=>{fechar();usinaVentos.entrar()});on('sPulso',()=>pulsoOrla.menu());on('sMerenda',()=>merenda.menu(obraAtiva?.j));on('emRota',fechar);on('emParar',()=>{novaRota(active);central()});
  on('sLuz',()=>campanha());on('sFeira',()=>feiraOrla.entrar());on('bIniciar',linha085.entrar);on('arEntrar',arquivoOrla.entrar);on('maCampanha',mareAlta.menu);
  if($('sTaxi40'))on('sTaxi40',()=>viagem40.entrar(q.id));
  on('sMoto',()=>moto(q));on('sDrive',()=>atual?fechar():navegar(q));on('sWarp',()=>navegar(q,true));on('sQuick',()=>questao(q));
  on('sStop',()=>{novaRota(active);central()});on('sList',()=>{local=-1;busca='';filtro='todos';lista()});on('sRound',prova);
  on('sRali',()=>{fechar();raliSol.entrar()});on('sErrors',()=>{filtro='erros';busca='';local=-1;lista()});on('sFree',fechar);on('sDiag',diagnostico);on('rrAbrir',()=>comunicacao());
 }
 function lista(){
  const abas=[['todos','Todas'],['AV','Estilo Avalia'],['Q','Base'],['CR','Provas reais'],['laudos','Sem nota'],['erros','Erros'],['novas','Sem resposta']];
  tela('Plantão &nbsp;/&nbsp; Escolha livre','Ordens de serviço',
   '<div class="sSearch"><input id="sFind" type="search" placeholder="Código ou assunto" aria-label="Buscar missão" value="'+texto(busca)+'"><select id="sSetor" aria-label="Posto"><option value="-1">Todos os postos</option>'+postos.map(p=>'<option value="'+p.i+'" '+(p.i===local?'selected':'')+'>'+p.nome+' · '+p.tema+'</option>').join('')+'</select>'+bot('sReturn','Plantão')+'</div>'+
   '<div class="sTabs">'+abas.map(([id,l])=>'<button data-sf="'+id+'">'+l+'</button>').join('')+'</div><small id="sCount" role="status"></small><div id="sRows"></div>','sList');
  const norm=s=>s.normalize('NFD').replace(/[\u0300-\u036f-]/g,'').toLowerCase();
  function mostra(){
   const itens=(filtro==='erros'?faltam():filtro==='todos'?ordem:todos).filter(q=>(filtro==='todos'||filtro==='erros'||q.base===filtro||filtro==='laudos'&&!q.vale||filtro==='novas'&&!concluida(q)&&!r(q).n)&&(local<0||q.posto.i===local)&&norm((reservada(q)?[q.id,pauta(q)]:[q.id,pauta(q),q.titulo,q.posto.nome,q.posto.tema]).join(' ')).includes(norm(busca.trim())));
   for(const b of panel.querySelectorAll('[data-sf]'))b.setAttribute('aria-pressed',String(b.dataset.sf===filtro));
   const prontas=itens.filter(concluida).length;
   $('sCount').textContent=itens.length+(itens.length===1?' missão':' missões')+' · '+prontas+(prontas===1?' concluída':' concluídas');
   $('sRows').innerHTML=itens.map(q=>'<button data-ordem="'+q.id+'"><span class="sCod">'+q.id+'</span><span>'+texto(pauta(q))+'<small>'+(reservada(q)?'Reservada':q.posto.nome+' · '+tipo(q))+'</small></span><b class="'+(r(q).erro?'sWarn':'')+'">'+status(q)+'</b>'+icon('right')+'</button>').join('')||'<p>'+(filtro==='erros'&&!faltam().length?'Sem erros pendentes. Escolha outra aba para continuar.':'Nenhuma missão com estes filtros.')+'</p>';
   for(const b of $('sRows').children)if(b.dataset.ordem)b.onclick=()=>ordemServico(porId[b.dataset.ordem]);
  }
  for(const b of panel.querySelectorAll('[data-sf]'))b.onclick=()=>{filtro=b.dataset.sf;mostra()};
  $('sFind').oninput=e=>{busca=e.target.value;mostra()};$('sSetor').onchange=e=>{local=+e.target.value;mostra()};on('sReturn',central);mostra();
 }
 function ordemServico(q){
  if(reservada(q))return questao(q);
  const p=q.posto;
  tela(linha(q),texto(pauta(q)),
   '<div class="sLead"><div><div class="tag">'+p.tema+'</div><h2>'+p.nome+'</h2><p>'+p.historia+'</p><small>'+Math.round(rota(player,p).dist)+' m pelo GPS · '+(p.porta!==null?'Termine o trajeto a pé':'Pare na zona de chegada')+'</small></div><div class="sLogo">'+icon(p.icone)+'</div></div>'+
   '<p>'+texto(q.fonte)+'</p><small>'+status(q)+' · '+(r(q).cal?'Equipamento calibrado':'Calibração disponível')+(q.vale&&r(q).n?' · '+r(q).c+' acertos em '+r(q).n+' tentativas':'')+'</small>'+
   '<div class="row">'+bot('sDrive','Dirigir até lá',true)+(viagem40.disponivel(q.id)?bot('sTaxi40','Táxi 197 · treine a bordo'):'')+(drone43.disponivel(q.id)?bot('sDrone43','Drone Gavião'):'')+btnMoto()+bot('sWarp','Ir ao local')+bot('sQuick',q.aberto?'Abrir laudo':'Questão direta')+bot('sPrev','Lista')+'</div>'+conviteRadio(q));
  if($('sDrone43'))on('sDrone43',()=>drone43.entrar(q.id));
  on('r30Atender',()=>central30.partir(q.id));
  if($('sTaxi40'))on('sTaxi40',()=>viagem40.entrar(q.id));
  on('sMoto',()=>moto(q));on('sDrive',()=>navegar(q));on('sWarp',()=>navegar(q,true));on('sQuick',()=>questao(q));on('sPrev',lista);
 }

 function selo(q,antes){
  const qtd=medalhas(),i=alvos.indexOf(qtd);
  if(qtd<=antes)return '';
  return '<p class="sBadge">'+icon('check')+' Selo de vistoria '+q.id+' · '+qtd+' no total'+(i>=0?' · Pintura '+pinturas[i]+' liberada na garagem!':'')+'</p>'+mareAlta.premio(q);
 }
 function unidades(s){return s.replace(/(\d) (°C|°F|kJ|kW|kg|K\b|g\b|kPa|m³)/g,'$1 $2')}
 function dadosPainel(a){
  // Informações sobre precisão ficam disponíveis antes da previsão, sem abrir a dica.
  const instrucoes=a.regra.match(/Arredonde .+$/);
  return a.dados+(instrucoes?' '+instrucoes[0]:'');
 }
 function instrumento(q){
  if(reservada(q))return questao(q);
  const a=engenhariaE1.ensaio(q),p=q.posto,min=[1,7].includes(p.i)?1:0;
  const bloqueio=()=>tentativas>0&&acerto;
  let testado=false,tentativas=0,acerto=false,passe=null;
  tela('Vistoria '+q.id+' &nbsp;/&nbsp; '+p.nome,p.tema,
   (etapaAtlas(q)?faixaAtlas(q):luzOrla.faixaAjuste(q))+'<div class="ofGrade">'+inspecoesE1.html()+
   '<section class="ofAjuste"><div class="tag">Calibração &nbsp; / &nbsp; ensaio editorial</div><h2>'+unidades(p.historia)+'</h2><p>'+unidades(dadosPainel(a))+'</p>'+
   '<div class="ofMostrador"><label for="ofValor">'+a.rotulo+'<small>Escala de '+min+' a '+a.limite+'</small></label><div><input type="number" step="1" min="'+min+'" max="'+a.limite+'" id="ofValor" inputmode="numeric" value="'+min+'"><b>'+a.un+'</b></div></div>'+
   '<div class="sAdjust">'+bot('sMinus','−')+'<input aria-label="'+a.rotulo+' em '+a.un+'" id="sRange" type="range" min="'+min+'" max="'+a.limite+'" step="1" value="'+min+'">'+bot('sPlus','+')+'</div>'+
   '<details class="hint"><summary>Consultar fórmula</summary>'+a.regra+'</details><div id="sTestResult" role="status">Teste uma previsão para medir o resultado. Cada tentativa parte do estado inicial.</div>'+
   '<div class="row">'+bot('sTest','Testar ajuste',true)+bot('sSkip','Só a questão')+'</div>'+
   '<small class="ofFoot">Animação ilustrativa · Use os dados do painel para calcular.</small></section></div>','sLab');
  const range=$('sRange'),valor=$('ofValor');
  $('sMinus').ariaLabel='Diminuir';$('sPlus').ariaLabel='Aumentar';
  inspecoesE1.modelo(q);
  function mudar(delta=0){
   if(bloqueio())return;
   range.value=+range.value+delta;
   const n=+range.value,f=(n-min)/(a.limite-min);
   valor.value=n;valor.removeAttribute('aria-invalid');
   salaE1.sinal(f);
   if(testado){$('sTestResult').textContent='Nova previsão. Teste para medir a resposta.';testado=false}
  }
  range.oninput=()=>mudar();on('sMinus',()=>mudar(-1));on('sPlus',()=>mudar(1));mudar();
  valor.onfocus=()=>valor.select();
  valor.oninput=()=>{
   if(!valor.value||!valor.validity.valid){
    valor.setAttribute('aria-invalid','true');$('sTestResult').textContent='Digite um inteiro entre '+min+' e '+a.limite+'.';testado=true;return
   }
   range.value=valor.value;mudar();
  };
  valor.onkeydown=e=>{if(e.key==='Enter'){e.preventDefault();$('sTest').click()}};
  on('sSkip',()=>questao(q));
  const canção=ritmo41.faixas.findIndex(a=>a.id===q.id);
  if(canção>=0&&!rodada&&!roteiro25.dados().atual()){
   $('sSkip').parentElement.insertAdjacentHTML('afterend',forro41.faixa());
   on('sForro41',()=>forro41.entrar(canção))
  }
  if(p.i===3&&!etapaAtlas(q)&&['Q04','Q26','AV41','CR41'].includes(q.id)){
   $('sSkip').parentElement.insertAdjacentHTML('afterend',neve39.faixa());
   on('sNeve39',()=>neve39.entrar(q.id))
  }
  if(p.i===8&&!etapaAtlas(q)){
   $('sSkip').parentElement.insertAdjacentHTML('afterend',jato38.faixa());
   on('sJato38',jato38.entrar)
  }
  if(p.i===5){
   $('sSkip').parentElement.insertAdjacentHTML('afterend',elevatoria35.faixa());
   on('sElevatoria35',elevatoria35.entrar)
  }
  on('sTest',()=>{
   if(acerto)return passe?.fim?campanha(passe.pronto):questao(q,false,false,etapaAtlas(q));
   if(!valor.value||!valor.validity.valid){valor.focus();return}
   const v=+range.value;testado=true;tentativas++;acerto=v===a.meta;
   salaE1.sinal((v-min)/(a.limite-min),true,acerto);
   const antes=medalhas();
   if(acerto){
    r(q).cal=true;salvarFicha();
    passe=etapaAtlas(q)?null:progressoLuz.registrar(q.id,'ajuste',true,reservada(q));
    if(passe&&panel.querySelector('.mlPista'))panel.querySelector('.mlPista').textContent=passe.fim?'Maré de Luz · Posto aceso · '+passe.n+' / 10':'Maré de Luz · Ajuste registrado · Falta acertar a questão';
    valor.disabled=range.disabled=$('sMinus').disabled=$('sPlus').disabled=true;
    $('sTest').textContent=passe?.fim?(passe.pronto?'Ver espetáculo →':'Próxima etapa →'):'Abrir '+(q.aberto?'laudo':'questão')+' →';$('sSkip').hidden=true;
    panel.classList.add('sCal');bip(true);fecharConcluida(q);
   }else bip();
   $('sTestResult').innerHTML='<strong class="'+(acerto?'sGood':'sWarn')+'">'+(acerto?'Calibrado':'Ajuste '+(v<a.meta?'para cima':'para baixo'))+' · '+v+' '+a.un+'</strong><br>'+a.prever(v)+(acerto?passe?luzOrla.conta(q.id):'<p>'+a.regra+'</p>':tentativas>=2?'<p>Confira as unidades e a fórmula antes de testar outra vez.</p>':'')+selo(q,antes)+(passe&&!passe.local?'<p class="sWarn">Campanha disponível apenas nesta sessão.</p>':'');
  })
 }
 function registrar(q,a){
  if(!q.vale||!q.opcoes.some(([v])=>v===a))return;
  const m=r(q),ok=a===q.chave;
  if(!m.n){m.primeira=ok;combo=ok?combo+1:0;maximo=Math.max(combo,maximo)}
  m.n=(m.n||0)+1;m.c=(m.c||0)+Number(ok);total++;
  m.erro=!ok;m.vez=total+3;
  plano37.registrar(ronda,q.id,ok,id=>!!arquivo[id]?.erro);
 }
 // Só a sequência iniciada na barraca recebe o retorno da feira. A prova e a revisão
 // chamam o fluxo padrão e não podem concluir os pedidos pendentes.
 function ajusteFeira(id,v){
  const q=porId[id];
  if(!cadernetaFeira.ids.includes(id)||!q?.vale||reservada(q)||engenhariaE1.ensaio(q).meta!==v)return false;
  r(q).cal=true;salvarFicha();return true
 }
 function pedidoFeira(id){
  if(!cadernetaFeira.ids.includes(id)||!porId[id]?.vale||reservada(porId[id]))return;
  questao(porId[id],false,true)
 }
 function questao(q,sim=false,naFeira=false,trecho=false){
  if(!sim&&rodada?.ids.includes(q.id)){
   tela('Prova em andamento','Questão reservada','<p>Esta questão está no seu bloco de cinco. Termine a prova para ler a resolução.</p><div class="row">'+bot('sResume','Continuar prova',true)+bot('sHome','Plantão')+'</div>');
   on('sResume',prova);on('sHome',central);return
  }
  const marcar=q.aberto?'Ver solução e rubrica':q.critico?'Comparar com a chave':sim?(rodada.resp.length===4?'Entregar prova':'Registrar e avançar'):'Conferir resposta';
  const a=r(q);
  tela(sim?'Prova rápida &nbsp;/&nbsp; '+(rodada.resp.length+1)+' de 5 &nbsp;·&nbsp; Autoral · estilo Avalia':linha(q),
    sim?'Parecer técnico':texto(pauta(q)),
    (sim?'':trecho?'<div class="mlPista">Roteiro · '+q.posto.nome+' · Calibração concluída</div>':luzOrla.faixaAjuste(q))+'<div class="sSource">'+texto(q.fonte)+'</div><div class="sDoc">'+q.enunciado+'</div>'+
    (q.aberto?'':'<fieldset class="sChoices"><legend>Escolha uma resposta</legend>'+q.opcoes.map(([letra,op],i)=>'<label><input type="radio" name="sResp" value="'+letra+'"><b>'+letra+'</b><span>'+op+'</span></label>').join('')+'</fieldset>')+
    (q.vale?'':'<label class="sDraft">Seu parecer · rascunho local, sem pontuação<textarea id="sDraft" maxlength="3000" placeholder="Quais hipóteses, dados e limites sustentam sua conclusão?">'+texto(a.nota)+'</textarea></label>')+
    '<div id="sFormInfo" role="status"></div><div class="row">'+bot('sBack',sim?'Salvar e voltar':'Plantão')+bot('sSend',marcar,true)+'</div>','sQuestion');
  if($('sDraft'))$('sDraft').oninput=e=>{a.nota=e.target.value;salvarFicha()};
  const radios=[...panel.querySelectorAll('input[name=sResp]')];
  let travado=false;
  on('sBack',central);
  if(naFeira){
   $('sBack').textContent='Voltar à banca';
   on('sBack',()=>feiraOrla.retomar(q.id))
  }
  on('sSend',()=>{
   if(travado)return;
   const resp=radios.find(b=>b.checked)?.value;
   if(!q.aberto&&!resp){$('sFormInfo').textContent='Escolha uma alternativa antes de enviar.';radios[0].focus();return}
   travado=true;edicao=null;
   if(sim){rodada.resp.push(resp);if(rodada.resp.length===5)return apurar();salvarFicha();return prova()}
   const velasAntes=farois(),antes=medalhas();registrar(q,resp);salvarFicha();bip(!!q.vale&&resp===q.chave);
   retorno(q,resp,antes,null,trecho?null:progressoLuz.registrar(q.id,'questao',q.vale&&resp===q.chave,reservada(q)),trecho&&etapaAtlas(q),naFeira);
   if(naFeira)feiraOrla.resultado(q.id,resp===q.chave);
   else if(!trecho&&!rodada&&!roteiro25.dados().atual()&&!$('mlAvanca')&&livreAqui())costa44.retorno(q,velasAntes!==farois());
  });
  edicao={radios};
  if(typeof ficha31!=='undefined')ficha31.montar(q,false,sim);
 }
 // O X e o Esc encerram o chamado concluído, como os botões do parecer.
 // Com erro pendente ou parada de roteiro em aberto, o GPS continua.
 function fecharConcluida(q){
  $('close').onclick=()=>{
   if(atual?.id===q.id&&concluida(q)&&!r(q).erro&&!etapaAtlas(q))novaRota(active);
   fechar()
  }
 }
 function retorno(q,resp,antes,voltar=null,passe=null,trecho=false,naFeira=false){
  const certo=resp===q.chave,a=r(q);
  const feito=trecho&&q.vale&&certo&&roteiro25.dados().confirmar(q.id);
  const aoMapa=()=>{if(atual===q)novaRota(active);atlas25.abrirMapa(0,'turnos')};
  const titulo=!q.vale?(q.aberto?'Compare seu laudo':'Análise crítica'):certo?'Parecer aprovado':'Revisão necessária';
  const resposta=q.aberto?'':('<div class="sReply '+(!q.vale?'':certo?'sYes':'sNo')+'"><b>Sua escolha &nbsp; '+resp+'</b><span>'+(q.critico?'Chave documental':q.base==='CR'?'Gabarito oficial':'Gabarito autoral')+' &nbsp; '+q.chave+'</span></div>');
  const proxima=objetivo(q);
  const ir=()=>{
   if(atual?.id===q.id)novaRota(active);
   if(voltar)voltar();else central()
  };
  tela(linha(q),titulo,(trecho?faixaAtlas(q,feito?'ok':q.vale?'erro':'ler'):'')+resposta+(q.vale?
    '<small>'+(certo?(a.n===1?'Acerto de primeira.':'Acerto em revisão.'):'Entrou na fila de erros. Refazer fica disponível agora.')+' '+a.c+' de '+a.n+' neste item.</small>':
    '<small>Sem nota. Leia os critérios e compare seu raciocínio.</small><div class="sNote"></div>')+selo(q,antes)+luzOrla.rodape(q,passe,certo)+
    '<div class="row">'+(voltar?bot('sBack','Resultado da prova',true):bot('sBack','Plantão')+
    (passe?'':q.vale?bot('sRepeat',certo?(a.cal?'Refazer':'Calibrar no local'):'Refazer')+bot('sNext','Próxima · '+proxima.id,true):bot('sReadOK',a.lido?'Já revisei':'Marcar como revisado',true)))+'</div>'+
    '<div class="ofChamada" id="rrAtender"></div><details class="hint"><summary>Reler enunciado e alternativas</summary><div class="sDoc">'+q.enunciado+(q.opcoes||[]).map(([l,t])=>'<p><b>'+l+'</b> '+t+'</p>').join('')+'</div></details>'+
    '<div class="sDoc sSol'+(q.vale&&/^\s*<p[^>]*>(?:<strong>)?Gabarito/i.test(q.solucao)?' sPontua':'')+'">'+q.solucao+'</div><div class="row">'+bot('sEnd',voltar?'Resultado da prova':'Plantão')+(!q.vale?bot('sReview','Marcar como revisado',true):'')+'</div>','sQuestion');
  if(!certo&&q.vale&&!reservada(q)&&livreAqui()){
   const convite=document.createElement('button');
   convite.className='secCampo';convite.id='emDoErro';
   convite.innerHTML=icon('tool')+' Praticar no campo · '+contratoMerenda.unidades.find(x=>x.grupos.includes(q.posto.i)).nome+icon('right');
   convite.onclick=()=>merenda.deErro(q);
   $('rrAtender').before(convite);pulsoOrla.convite(q,convite);
   const alt=geloAltitude.casos.find(c=>c.ids.includes(q.id));
   if(alt){
    const b=document.createElement('button');b.id='alTreinar';b.className='secCampo';
    b.innerHTML=icon('snow')+' Operação Altitude · '+alt.nome+icon('right');b.onclick=()=>{fechar();altitude23.entrar(alt.i)};convite.after(b)
   }
   const cv=modeloVentos.casos.find(c=>c.ids.includes(q.id));
   if(cv){
    const b=document.createElement('button');b.id='cvTreinar';b.className='secCampo';
    b.innerHTML=icon('gauge')+' Ciclo Brayton · '+cv.nome+icon('right');
    b.onclick=()=>{fechar();usinaVentos.entrar(cv.i)};convite.after(b)
   }
  }
  chamadoE1.mostrar($('rrAtender'),q);
  if(!q.vale)panel.querySelector('.sNote').textContent=a.nota||'Sem rascunho registrado.';
  fecharConcluida(q);
  on('sBack',ir);on('sEnd',ir);on('sNext',()=>{if(atual?.id===q.id)novaRota(active);ordemServico(proxima)});
  on('a25Proxima',aoMapa);on('a25Rever',()=>questao(q,false,false,true));
  on('sRepeat',()=>certo&&!a.cal?navegar(q,true):questao(q,false,false,trecho&&!feito));
  on('mlAvanca',()=>{
   if(passe.fim){if(atual?.id===q.id)novaRota(active);campanha(passe.pronto)}
   else if(passe.tarefa==='questao')partirLuz(q.id,'direto');
   else questao(q)
  });
  const reafirmar=()=>{a.lido=true;salvarFicha();if(trecho&&roteiro25.dados().confirmar(q.id))aoMapa();else ir()};
  if(!voltar&&!trecho&&!naFeira&&!passe&&atual===q&&typeof central30!=='undefined')central30.continuacao(q,proxima,()=>{a.lido=true;salvarFicha()});
  on('sReadOK',reafirmar);on('sReview',reafirmar);
  if(!voltar&&!trecho&&!passe&&!naFeira&&q.vale)ronda37.revisao(q.id);
  if(typeof ficha31!=='undefined')ficha31.montar(q,true,!!voltar,resp);
 }
 function prova(){
  if(!rodada){
   // Alternância temática. Erros já vencidos têm prioridade sobre repetições.
   const peso=q=>r(q).erro&&r(q).vez<=total?0:!r(q).n?1:2;
   const sorteio=av.filter(q=>q!==atual).map(q=>({q,k:peso(q)+Math.random()})).sort((a,b)=>a.k-b.k);
   const ids=[],vistos=new Set();
   for(const {q} of sorteio){
    if(vistos.has(q.posto.i))continue;
    vistos.add(q.posto.i);ids.push(q.id);if(ids.length===5)break
   }
   rodada={ids,resp:[]};salvarFicha();
  }
  questao(porId[rodada.ids[rodada.resp.length]],true);
 }
 function apurar(){
  const {ids,resp}=rodada,qs=ids.map(id=>porId[id]),antes=medalhas();
  rodada=null;qs.forEach((q,i)=>registrar(q,resp[i]));salvarFicha();
  const pontos=qs.filter((q,i)=>q.chave===resp[i]).length;
  bip(pontos>=4);
  function resultado(){
   tela('Prova rápida &nbsp;/&nbsp; treino autoral',pontos+' de 5 acertos',
    '<p>Abra cada parecer para ler os comentários. Os erros vão para revisão. O bloco não reproduz pesos nem duração oficiais.</p>'+
    '<div id="sRows">'+qs.map((q,i)=>'<button data-rv="'+i+'"><span class="sCod">'+q.id+'</span><span>'+texto(q.titulo)+'<small>Você marcou '+resp[i]+' · Gabarito '+q.chave+'</small></span><b class="'+(q.chave===resp[i]?'sGood':'sWarn')+'">'+(q.chave===resp[i]?'Acerto':'Rever')+'</b>'+icon('right')+'</button>').join('')+'</div>'+
    (medalhas()>antes?'<p class="sBadge">'+(medalhas()-antes)+' novos selos de vistoria</p>'+mareAlta.faixa():'')+'<div class="row">'+bot('sBack','Plantão')+bot('sMore','Novo bloco',true)+'</div>');
   for(const b of panel.querySelectorAll('[data-rv]'))b.onclick=()=>{const i=Number(b.dataset.rv);retorno(qs[i],resp[i],medalhas(),resultado)};
   on('maCampanha',mareAlta.menu);on('sBack',central);on('sMore',prova);
  }
  resultado()
 }
 addEventListener('keydown',e=>{
  if(typeof doca32!=='undefined'&&doca32.ativa)return;
  if(!edicao||!panel.open||!panel.classList.contains('sQuestion')||e.repeat||e.altKey||e.metaKey||e.ctrlKey||e.target.matches('input:not([type=radio]),textarea,select'))return;
  if(typeof ficha31!=='undefined'&&(panel.classList.contains('contando31')||$('lente31')||panel.querySelector('.inteiro31')||e.target.closest?.('.tanque31,.lente31')))return;
  const radio=edicao.radios.find((b,i)=>b.value===e.key.toUpperCase()||e.key===String(i+1));
  if(radio){e.preventDefault();radio.checked=true;radio.focus()}
  else if(e.key==='Enter'&&e.target.name==='sResp'){e.preventDefault();$('sSend').click()}
 });
 function reverSol(id){const q=porId[id];if(q&&livreAqui()&&!reservada(q))questao(q)}
 return {ordem49:()=>ordem.map(q=>q.id),farois,dadosRonda,get premio37(){return ronda.quantas>0},fotoAtlas,visitarAtlas,resumirProva:prova,todos,central,liberados,reverSol,guiarVentos,disponivelVentos:id=>porId[id]?.vale&&!reservada(porId[id]),get chamadoVentos(){return obraAtiva?.ventos},guiarPulso,get chamadoPulso(){return obraAtiva?.pulso},get origemPulso(){return obraAtiva?.pulso!==undefined?porId[obraAtiva.origem]:null},get chamadoMerenda(){return obraAtiva?.j},get origemMerenda(){return obraAtiva?.j!==undefined?porId[obraAtiva.origem]:undefined},get temRota(){return !!(atual||obraAtiva)},erroPendente:q=>q.vale&&!reservada(q)&&r(q).erro,guiarMerenda,erroMerenda,reverMerenda,moto,campanha,partirLuz,bloqueadaLuz,ajusteFeira,pedidoFeira,livreNaFeira:livreAqui,encerrarVistoria(id){if(atual?.id===id&&r(atual).cal&&r(atual).c)novaRota(active)},acessoMar,setores,sugerirMar,escolherMar,get emProva(){return !!rodada},destino,desativar,painel,interagir,lojaPerto,tinta,requisito};
})();

