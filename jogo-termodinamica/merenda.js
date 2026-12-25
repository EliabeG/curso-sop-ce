'use strict';
const merenda=(()=>{
 const M=contratoMerenda,obra=M.iniciar(),status=obra.status;
 const armario=['Aceitar','Pendência','Medir de novo'];
 const bot=(id,t,cls='')=>'<button type="button" class="'+cls+'" id="'+id+'">'+t+'</button>';
 const ligar=(id,f)=>{if($(id))$(id).onclick=f};
 const legenda=['Frio','Água','Bomba'];
 let preferida=null;
 function deErro(q){
  if(!plantao.erroPendente(q))return;
  const i=M.unidades.findIndex(u=>u.grupos.includes(q.posto.i));
  if(i<0)return;
  preferida=q;menu(i+(status().volta?3:0))
 }
 function rever(){
  // Enquanto o GPS está ativo, conserve a escolha que levou ao chamado.
  const origem=c.j===plantao.chamadoMerenda?plantao.origemMerenda:null;
  return [preferida,origem].find(q=>q&&c.u.grupos.includes(q.posto.i)&&plantao.erroPendente(q))||plantao.erroMerenda(c.i)
 }
 let c=null,lidos=0,etapa='',repetiu=false;
 const aviso=()=>status().local?'':'<div class="emFalha" role="status">Sem armazenamento. O progresso dura só nesta sessão.</div>';
 const nota='Simulação editorial · E1 · sem nota de prova';
 const selo=()=>'<span class="emCont">'+status().n+' / 6</span>';
 function faixa(){
  const e=status();
  return bot('sMerenda',icon('tool')+'<b>Operação Merenda</b><span>'+(e.terminou?'Pitaya liberada':e.n+' / 6 laudos')+'</span>'+icon('right'))
 }
 function proximo(){
  const f=status().ficha,livres=M.casos.filter(z=>obra.pode(z.j)&&!f[z.j].ok);
  for(const direto of [true,false]){
   const p=livres.find(z=>plantao.erroMerenda(z.i,direto));if(p)return p.j
  }
  return livres[0]?.j??0
 }
 function tela(fase,titulo,corpo,manter=false){
  etapa=fase;document.body.classList.add("naEscola");
  const topo=fase==='mapa'?'OPERAÇÃO MERENDA':(c.ret?'REINSPEÇÃO':'VISTORIA')+' &nbsp; / &nbsp; '+c.u.zona;
  const miras=fase==='campo'?[0,1,2].map(k=>bot('emP'+k,String(k+1),'emPino')).join(''):'';
  const vidro='<div id="emVisual"><div id="emGirar" tabindex="0" aria-label="Equipamento 3D. Use as setas ou arraste para girar, mais e menos para aproximar e afastar, zero para restaurar."></div>'+miras+
   '<div class="emCam">'+bot('emReset',icon('camera')+' Frontal')+bot('emZoomM','−')+bot('emZoomP','+')+'</div>'+
   '<div class="emMarca"><i></i> '+(fase==='mapa'?c.u.nome:fase==='fim'?'Laudo registrado':'Inspeção 3D')+'</div></div>';
  abrir(topo,titulo,'<section id="emDados">'+corpo+aviso()+'<small class="emNota">'+nota+'</small></section>'+vidro,'emPainel');
  panel.style.setProperty('--pig',escola3D.cores[c.i]);
  $('heading').tabIndex=-1;$('heading').focus({preventScroll:true});
  $('emZoomP').ariaLabel='Aproximar';$('emZoomM').ariaLabel='Afastar';
  $('close').ariaLabel='Voltar à cidade';
  ligar('emReset',escola3D.reset);ligar('emZoomP',()=>escola3D.zoom(.22));ligar('emZoomM',()=>escola3D.zoom(-.22));
  escola3D.usar(c.i,manter)
 }
 function menu(indice=plantao.chamadoMerenda){
  if(!plantao.livreNaFeira())return;
  const j=Number.isInteger(indice)&&obra.pode(indice)?indice:proximo();
  c=M.casos[j];lidos=0;
  const e=status(),erro=rever(),pronto=e.ficha[j].ok;
  const titulo=e.terminou?'Cozinha entregue':c.ret?'Segunda visita':'Cozinha escolar';
  const blocos=[0,1].map(b=>{
   const liberado=b===0||e.volta;
   return '<div class="emAndar"><div><b>'+(b?'Reinspeção':'Vistoria')+'</b><span>'+(liberado?'':'Conclua as três vistorias')+'</span></div><div class="emAbas">'+
   M.unidades.map((u,i)=>{
    const k=b*3+i;
    return '<button data-em="'+k+'" '+(liberado?'':'disabled')+' aria-pressed="'+(k===j)+'">'+icon(!liberado?'lock':e.ficha[k].ok?'check':u.icon)+legenda[i]+'</button>'
   }).join('')+'</div></div>'
  }).join('');
  tela('mapa',titulo,
   '<div class="emLead"><b>'+c.titulo+'</b>'+selo()+'</div><p>'+c.texto+'</p>'+
   (erro?'<p class="emIndicio">Após o laudo, reveja '+erro.id+' · '+erro.titulo+'</p>':'')+blocos+
   '<div class="emNumero">'+icon(c.u.icon)+'<b>'+c.u.zona+'</b></div>'+
   '<div class="emDois">'+bot('emGuiar',icon('car')+' Dirigir')+bot('emDireto',(pronto?'Praticar':'Inspecionar')+' '+icon('right'),'emAcao')+'</div>'+
   (e.terminou?bot('emPremio',icon('car')+' Aplicar Pitaya na garagem','emPitaya'):
    '<div class="emPremio"><i></i>Seis laudos liberam a pintura Pitaya.</div>')+
   '<div class="emBase">'+bot('emPlantao','Plantão')+'<span>'+e.semAjuda+' / 6 de primeira sem dica</span></div>');
  for(const b of panel.querySelectorAll('[data-em]'))b.onclick=()=>menu(+b.dataset.em);
  ligar('emPlantao',plantao.central);ligar('emDireto',()=>inspecionar(j));
  ligar('emGuiar',()=>plantao.guiarMerenda(j,rever()));ligar('emPremio',()=>pintarPremio(19))
 }
 function inspecionar(j){
  if(!obra.pode(j)||!plantao.livreNaFeira())return;
  c=M.casos[j];
  preferida=rever();
  if(plantao.chamadoMerenda===j)novaRota(active);
  lidos=0;repetiu=status().ficha[j].sinc;
  campo()
 }
 function campo(){
  const leituras=c.leituras(repetiu);
  tela('campo',c.u.nome,
   '<div class="emLead"><b>'+c.titulo+'</b><strong id="emContagem">0 / 3</strong></div>'+
   '<p id="emOrdem" role="status">'+(repetiu?'Nova coleta disponível. Leia os três pontos do lote '+c.lote+'.':'Leia os três pontos na máquina ou na ficha. Use só dados do mesmo lote de ensaio.')+'</p>'+
   '<div class="emLista">'+leituras.map((v,k)=>bot('emL'+k,'<i>'+(k+1)+'</i><span>'+v.nome+'<small>Coletar</small></span><b>—</b>')).join('')+'</div>'+
   '<div class="emRegra">'+c.campos.map(a=>'<b>'+a.regra+'</b>').join('')+'</div>'+
   '<p class="emHip">Regime permanente. Cada lote corresponde a uma condição distinta. Valores exatos. '+c.u.modelo+(c.j===5?' Rendimento global de 80%.':'')+'</p>'+
   '<div id="emAvaliacao" hidden><div class="emCampos">'+c.campos.map((a,k)=>'<label>'+a.nome+'<span><input id="emV'+k+'" inputmode="decimal" autocomplete="off" placeholder="?" maxlength="11"> '+a.un+'</span></label>').join('')+'</div>'+
   '<details id="emAjuda" class="emDica"><summary>Consultar fórmula</summary><p>'+c.u.dica+'</p></details>'+
   '<div class="emEscolha">'+armario.map((nm,k)=>bot('emD'+k,nm)).join('')+'</div></div>'+
   '<div id="emMsg" role="status"></div><div class="emBase">'+bot('emInicio',icon('left')+' Chamados')+'<span>Critérios do contrato fictício</span></div>',true);
  ligar('emInicio',()=>menu(c.j));

  let travou=false;
  const indice=c.j;
  $('emAjuda').ontoggle=e=>{if(e.currentTarget.open)obra.ajuda(indice)};
  function medir(k){
   if(travou)return;
   lidos|=1<<k;
   const a=leituras[k],el=$('emL'+k),pin=$('emP'+k);
   el.classList.add('emLido');pin.classList.add('emLido');
   el.querySelector('small').textContent='Lote '+a.lote;el.querySelector('b').textContent=a.valor;
   pin.ariaLabel=a.nome+' · lote '+a.lote+' · '+a.valor;
   const n=[1,2,4].filter(b=>b&lidos).length;
   $('emContagem').textContent=n+' / 3';escola3D.ler(k);bip(true);
   if(lidos===7){
    const novo=$('emAvaliacao').hidden;
    $('emAvaliacao').hidden=false;
    $('emOrdem').textContent='Lotes diferentes? Meça de novo, sem calcular. No mesmo lote, preencha os valores e decida se atende a todos os critérios.';
    if(novo)mostrar($('emD0'))
   }
  }
  for(let k=0;k<3;k++){
   $('emP'+k).ariaLabel='Ler '+leituras[k].nome;
   ligar('emL'+k,()=>medir(k));ligar('emP'+k,()=>medir(k));
   ligar('emD'+k,()=>{
    if(travou)return;
    const was=status().ficha[c.j].ok;
    if($('emAjuda').open)obra.ajuda(c.j);
    const r=obra.enviar(c.j,lidos,['aceitar','pendencia','medir'][k],c.campos.map((a,h)=>$('emV'+h).value));
    if(r==='concluido'){travou=true;bip(true);fim(was);return}
    if(r==='sincronizado'){travou=true;repetiu=true;lidos=0;bip(true);escola3D.reset();campo();return}
    const msg=$('emMsg');
    msg.textContent={
     mesmo:'As leituras pertencem ao mesmo lote. Confira os valores e decida pelo contrato.',
     lotes:'Os lotes representam condições diferentes. Descarte essa coleta e peça uma nova medição.',
     conta:'O cálculo não confere. Revise as unidades e os dados do lote. A fórmula está disponível acima.',
     limite:'Os cálculos conferem. Confira se todos os limites são atendidos. A igualdade vale.',
     numero:'Digite cada resultado com até quatro casas decimais. Use vírgula ou ponto, sem unidade.',
     incompleto:'Leia os três pontos antes de decidir.'
    }[r];
    if(r==='numero')for(let h=0;h<c.campos.length;h++){const el=$('emV'+h);if(M.numero(el.value)===null){el.focus();break}}
    msg.className='emFalha';mostrar(msg);bip()
   })
  }
 }
 function mostrar(el){
  const area=$('emDados');
  if(el.getBoundingClientRect().bottom>area.getBoundingClientRect().bottom-6)area.scrollTop+=el.getBoundingClientRect().bottom-area.getBoundingClientRect().bottom+10
 }
 function fim(revisao){
  const e=status(),j=c.j,a=e.ficha[j],erro=rever();
  const afins=c.u.questoes.map(id=>plantao.todos.find(q=>q.id===id)).filter(q=>q&&!plantao.bloqueadaLuz(q.id));
  const ref=erro||afins[c.ret?1:0]||afins[0];
  const desempenho=revisao?'Repetição · registro inicial preservado':!a.erros&&!a.ajuda?'De primeira, sem consultar a fórmula':(a.erros===1?'1 erro':a.erros+' erros')+(a.ajuda?' · com fórmula':' · sem abrir a fórmula');
  tela('fim',c.ok?'Lote aceito':'Pendência aberta',
   '<div class="emLead"><b>'+icon('check')+' Decisão correta</b>'+selo()+'</div><p>'+c.desfecho+'</p>'+
   (c.diverge?'<p class="emIndicio">Nova medição confirmada · lote '+c.lote+'</p>':'')+
   '<div class="emConta">'+c.campos.map(x=>'<div><span>'+x.regra+'</span><b>'+x.conta+'</b><small>'+(x.passa?'Atende ao limite':'Fora do limite')+'</small></div>').join('')+'</div>'+
   '<p class="emHip">'+desempenho+'. Este laudo não altera suas respostas do Plantão.</p>'+
   (e.terminou?bot('emPremio','Aplicar pintura Pitaya '+icon('car'),'emPitaya'):bot('emProxima',(e.n===3?'Iniciar reinspeções':'Próximo chamado')+' '+icon('right'),'emAcao'))+
   (ref?bot('emQuestao','<span>'+(erro?'Voltar ao erro':'Treinar no Plantão')+' · '+ref.id+'</span>'+ref.titulo+' '+icon('right'),'emQuestao'):'')+
   '<div class="emBase">'+bot('emInicio','Chamados')+bot('emPlantao','Plantão')+'</div>',true);
  escola3D.reset();
  ligar('emQuestao',()=>plantao.reverMerenda(ref.id));ligar('emInicio',()=>menu(j));ligar('emProxima',()=>menu());
  ligar('emPlantao',plantao.central);ligar('emPremio',()=>pintarPremio(19))
 }
 function pintarPremio(i){
  if(![19,20].includes(i)||!unlocked(i))return;
  fechar();pilot.paint=i;pintar();guardarPiloto();garagem()
 }
 function soltar(){if(etapa){preferida=null;document.body.classList.remove('naEscola');escola3D.parar();etapa='';c=null}}
 function quadro(now){return etapa!==''&&escola3D.quadro(now,etapa==='fim'&&c.ok)}
 addEventListener('keydown',e=>{
  if(!etapa||!panel.open||e.repeat||e.ctrlKey||e.metaKey||e.altKey||e.target.matches('input,textarea,select'))return;
  if(etapa==='campo'&&['1','2','3'].includes(e.key)){e.preventDefault();$('emL'+(Number(e.key)-1)).click()}
 });
 return {menu,faixa,quadro,soltar,inspecionar,pintarPremio,deErro,get premio(){return status().terminou},
  get estado(){return {etapa,j:c?.j,lidos,...status()}}}
})();
