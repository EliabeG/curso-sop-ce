'use strict';
// Atlas de Costa Clara. A câmera, a maquete, a luz e a prévia de GPS pertencem ao mapa.
const atlas25=(()=>{
 const num=n=>String(n).padStart(2,'0'),cores={postos:0x4fffcf,circuito:0xffc054,turnos:0xffc054,agora:0x40ffe3};
 const esc=s=>String(s??'').replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;');
 const norm=s=>s.normalize('NFD').replace(/[\u0300-\u036f\s-]/g,'').toLowerCase();
 const btn=(id,t,c='')=>'<button id="'+id+'" class="'+c+'">'+t+'</button>';
 const acao=(id,fn)=>{if($(id))$(id).onclick=fn};
 const reduz=matchMedia('(prefers-reduced-motion: reduce)'),perfis=roteiro25.perfis;
 let mundo,cam,gps,visor,ativo=false,relogio=0,agora=0,pontos=[],atualiza=true,passado=0;
 let foto,dados,aba,posto,pergunta,alvo,perfil,roteiro,rascunho,inicio,ancora,seguindo,confirmar,luz;
 const pos={x:-184,z:1,ang:-.31,tilt:.74,zoom:1},meta={...pos},projecao=V(),toques=new Map();
 let largura=0,altura=0,mpp=1,fixo=false,pinca=0;
 function preparar(){
  if(mundo)return;
  mundo=costa25.criar(tetosOrla,roadsX,roadsZ);
  cam=new T.OrthographicCamera(-1,1,1,-1,.1,4300);
  gps=trilha25.criar(mundo.cena)
 }
 function soltar(){
  if(!ativo)return;
  ativo=false;gps.ocultar();toques.clear();pontos=[];visor=null;
  document.body.classList.remove('emAtlas25');
  // Diálogos subsequentes já devem mostrar a rua de fundo.
  renderer.render(scene,camera)
 }
 function abrirMapa(i=0,qual='auto'){
  if(!plantao.livreNaFeira())return;
  preparar();
  foto=plantao.fotoAtlas();dados=roteiro25.dados();const d=dados.estado();
  seguindo=plantao.destino();selected=missões[i]?i:0;
  pergunta=foto.itens.find(q=>q.id===(foto.atual||foto.sugestao)&&!q.reservada)||foto.itens.find(q=>!q.reservada);
  posto=pergunta.posto;perfil=d.viagem?.perfil||'base';rascunho=!d.viagem;ancora=null;confirmar=false;
  aba=qual==='auto'?(seguindo?'agora':d.alvo?'turnos':'postos'):qual;
  luz=noite;agora=0;passado=0;relogio=0;
  abrir('ORLA TÉRMICA &nbsp; / &nbsp; MAPA 3D','Costa Clara',
   '<div id="a25Visor" tabindex="0" aria-label="Gire com o arrasto, aproxime com a roda ou dois dedos e use as setas para mover">'+
   '<div id="a25Pins"></div><div id="a25Norte" aria-label="Norte"><i>N</i><b></b></div></div>'+
   '<div id="a25Tools">'+[['Menos','−','Afastar'],['Mais','+','Aproximar'],['Giro',icon('left'),'Girar'],['Plano','2D','Alternar vista plana'],['Foco',icon('ir'),'Centralizar destino ou ver tudo'],['Noite',icon(luz?'sun':'moon'),'Alternar iluminação do mapa']].map(([id,t,n])=>'<button id="a25'+id+'" aria-label="'+n+'" title="'+n+'">'+t+'</button>').join('')+'</div>'+
   '<div id="a25Hint"></div>'+
   '<section id="a25Desk" aria-label="Destinos e roteiros"><div id="a25Topo"><b>'+icon('map')+' PLANTÃO SOP-CE</b><span>E1 &nbsp; · &nbsp; PRÉ-EDITAL</span></div>'+
   '<nav id="a25Abas">'+btn('a25Postos','Vistorias')+btn('a25Turnos','Roteiros')+btn('a25Circuito','Circuito','route')+'</nav>'+
   (seguindo?btn('gpsAgora',''):'')+'<div id="a25Detalhe"></div><div id="a25Rodape"></div></section>','atlas25');
  $('close').setAttribute('aria-label','Voltar à cidade');
  ativo=true;document.body.classList.add('emAtlas25');visor=$('a25Visor');
  $('a25Hint').textContent=matchMedia('(pointer:coarse)').matches?'Arraste para girar · Use dois dedos para ampliar':'Arraste para girar · Use a roda para ampliar';
  visaoGeral();Object.assign(pos,meta);if(!reduz.matches){pos.ang-=.085;pos.zoom=1.1}
  acao('a25Postos',()=>trocar('postos'));acao('a25Circuito',()=>trocar('circuito'));acao('a25Turnos',()=>trocar('turnos'));
  acao('gpsAgora',()=>aba==='agora'?fechar():trocar('agora'));
  acao('a25Noite',()=>{luz=!luz;$('a25Noite').innerHTML=icon(luz?'sun':'moon');atualiza=true});
  acao('a25Plano',()=>{const plano=meta.tilt>0;meta.tilt=plano?0:.74;if(plano)meta.ang=Math.round(meta.ang/TAU)*TAU;$('a25Plano').textContent=plano?'3D':'2D';atualiza=true});
  acao('a25Foco',()=>{if(fixo||meta.zoom>1.7)visaoGeral();else aproximar(alvo)});
  acao('a25Menos',()=>zoom(.74));acao('a25Mais',()=>zoom(1.36));
  acao('a25Giro',()=>{meta.ang+=PI/4;atualiza=true});
  entradas();desenhar();quadro(performance.now())
 }
 function zoom(m){meta.zoom=clamp(meta.zoom*m,.72,4.5);atualiza=true}
 function visaoGeral(){
  Object.assign(meta,{x:-184,z:0,ang:-.31,tilt:.74,zoom:1});fixo=false;atualiza=true;
  if($('a25Plano'))$('a25Plano').textContent='2D'
 }
 function aproximar(p){
  if(!p)return;
  fixo=true;meta.zoom=2.3;meta.x=p.x;meta.z=p.z;atualiza=true
 }
 function deslocar(dx,dy){
  const f=Math.cos(pos.ang),g=Math.sin(pos.ang),v=dy/Math.cos(pos.tilt);
  meta.x=clamp(meta.x+(dx*f+v*g)*mpp,-440,110);meta.z=clamp(meta.z+(v*f-dx*g)*mpp,-340,340);atualiza=true
 }
 function entradas(){
  toques.clear();let arr=null;
  const dist=()=>{const [u,v]=toques.values();return Math.hypot(u.x-v.x,u.y-v.y)};
  visor.onpointerdown=e=>{
   if(e.target.closest('button'))return;
   visor.setPointerCapture(e.pointerId);toques.set(e.pointerId,{x:e.clientX,y:e.clientY});
   arr=e.shiftKey||e.button===2;if(toques.size===2)pinca=dist()
  };
  visor.oncontextmenu=e=>e.preventDefault();
  visor.onpointermove=e=>{
   const t=toques.get(e.pointerId);if(!t)return;
   const dx=e.clientX-t.x,dy=e.clientY-t.y;t.x=e.clientX;t.y=e.clientY;
   if(toques.size===2){const d=dist();if(d>5&&pinca>5)zoom(d/pinca);pinca=d;deslocar(-dx*.5,-dy*.5)}
   else if(arr||!meta.tilt)deslocar(-dx,-dy);
   else{meta.ang-=dx*.007;deslocar(0,-dy)}
   atualiza=true
  };
  visor.onpointerup=visor.onpointercancel=visor.onlostpointercapture=e=>{toques.delete(e.pointerId);pinca=0};
  visor.onwheel=e=>{e.preventDefault();zoom(Math.exp(-clamp(e.deltaY,-140,140)*.0028))};
  visor.ondblclick=e=>{if(!e.target.closest('button'))visaoGeral()};
  visor.onkeydown=e=>{
   if(e.target!==visor)return;
   const f={ArrowLeft:()=>deslocar(-45,0),ArrowRight:()=>deslocar(45,0),ArrowUp:()=>deslocar(0,-45),ArrowDown:()=>deslocar(0,45),Home:visaoGeral,'+':()=>zoom(1.3),'-':()=>zoom(.76)}[e.key];
   if(f){e.preventDefault();f()}
  }
 }
 addEventListener('keydown',e=>{
  if(!ativo||e.ctrlKey||e.metaKey||e.altKey||e.repeat||e.target.matches('input,select,textarea'))return;
  if(e.code==='KeyM'){e.preventDefault();e.stopImmediatePropagation();fechar()}
  if(e.code==='KeyK'){e.preventDefault();plantao.central()}
 });
 function quadro(now){
  if(!ativo)return false;
  const dt=agora?clamp((now-agora)/1000,0,.1):0;agora=now;relogio+=dt;
  const w=innerWidth,h=innerHeight;
  const mudou=w!==largura||h!==altura;
  if(mudou){resize();largura=w;altura=h;atualiza=true}
  if(!atualiza&&(reduz.matches||relogio-passado<(eco?.06:.032)))return true;
  passado=relogio;atualiza=false;
  for(const k of Object.keys(pos)){
   if(reduz.matches||Math.abs(meta[k]-pos[k])<.0001)pos[k]=meta[k];
   else{pos[k]=mix(pos[k],meta[k],1-Math.exp(-10*dt));atualiza=true}
  }
  const r=visor.getBoundingClientRect(),cx=r.x+r.width*.5,cy=r.y+r.height*.52;
  const sa=Math.sin(pos.ang),ca=Math.cos(pos.ang),cp=Math.cos(pos.tilt),sp=Math.sin(pos.tilt);
  const tam=Math.max((530*Math.abs(ca)+640*Math.abs(sa))/Math.max(190,r.width-62),
   (530*Math.abs(sa)+640*Math.abs(ca))*cp/Math.max(140,r.height-92));
  mpp=tam/pos.zoom;
  cam.left=-cx*mpp;cam.right=(w-cx)*mpp;cam.top=cy*mpp;cam.bottom=(cy-h)*mpp;
  const distancia=Math.max(1450,(h-cy)*mpp*Math.tan(pos.tilt)+240);
  cam.far=distancia+cy*mpp*Math.tan(pos.tilt)+400;
  cam.position.set(pos.x+distancia*sa*sp,distancia*cp,pos.z+distancia*ca*sp);cam.up.set(-sa*cp,sp,-ca*cp);
  cam.lookAt(pos.x,0,pos.z);cam.updateProjectionMatrix();cam.updateMatrixWorld();
  mundo.quadro(relogio,reduz.matches,luz);
  gps.atualizar(relogio,mpp,reduz.matches,inicio);
  renderer.render(mundo.cena,cam);
  $('a25Norte').style.transform='rotate('+Math.atan2(sa,ca*cp)+'rad)';
  const robo=projecao.set(inicio.x,0,inicio.z).project(cam),px=(robo.x+1)*w/2,py=(1-robo.y)*h/2;
  for(const a of pontos){
   const v=projecao.set(a.p.x,.1,a.p.z).project(cam),x=(v.x+1)*w/2,y=(1-v.y)*h/2;
   const sobe=Math.hypot(x-px,y-py)<32?39:19;
   a.el.style.transform='translate('+Math.round(x-r.x)+'px,'+Math.round(y-r.y-sobe)+'px) translate(-50%,-50%)';
   a.el.hidden=x<r.left+13||x>r.right-13||y<r.top+sobe+8||y>r.bottom-6;
  }
  return true
 }


 const achar=id=>foto.itens.find(q=>q.id===id);
 function trocar(a){
  aba=a;confirmar=false;visaoGeral();desenhar()
 }
 function pin(p,idx,t,n,selecionado,fn,classe){
  const el=document.createElement('button');el.type='button';el.className='a25Pin '+classe;
  el.dataset.ponto=idx;el.title=n;el.ariaLabel=n;el.ariaPressed=String(selecionado);
  el.innerHTML='<b>'+t+'</b>'+(selecionado?'<span>'+esc(n)+'</span>':'');el.onclick=fn;
  $('a25Pins').append(el);pontos.push({el,p})
 }
 function traçar(lista){
  alvo=lista[0]||player;
  let total=0,p=inicio,pts=[];
  for(const dest of lista){
   const r=rota(p,dest);total+=r.dist;pts.push(...r.points.slice(pts.length?1:0));p=dest
  }
  gps.tracar(pts,cores[aba]);return Math.round(total)+' m'
 }
 function op(v,t,s){return '<option value="'+esc(v)+'"'+(s===v?' selected':'')+'>'+esc(t)+'</option>'}
 const barra=(a,b)=>'<div class="a25Bar"><i style="width:'+(b?100*a/b:0)+'%"></i></div>';
 const duplo=(txt='Marcar GPS')=>'<div class="a25Duplo">'+btn('fast','Ir ao local')+btn('go',txt+' '+icon('right'))+'</div>';
 function navegar(dest,rodando){
  const ir=m=>()=>{
   if(rodando&&rascunho){
    if(dados.atual()&&!confirmar){confirmar=m;desenhar();return}
    if(!dados.iniciar(roteiro,perfil)){trocar('turnos');return}
   }
   plantao.visitarAtlas(dest.id,m,rodando)
  };
  acao('fast',ir('local'));acao('go',ir('gps'));if(confirmar)acao('a25Confirmar',ir(confirmar))
 }
 function carregar(html,pe){
  $('a25Detalhe').innerHTML=html;$('a25Rodape').innerHTML=pe
 }
 function desenhar(){
  atualiza=true;pontos=[];$('a25Pins').replaceChildren();$('a25Desk').scrollTop=0;
  // Vistorias e Roteiros chamam navegar(), que recoloca o pedestre no carro.
  // O GPS já ativo e o Circuito mantêm o meio de transporte atual.
  inicio=walking&&parked&&(aba==='postos'||aba==='turnos')?parked:player;
  for(const b of $('a25Abas').children)b.ariaPressed=String(b.id.toLowerCase()==='a25'+aba);
  if(seguindo){
   $('gpsAgora').ariaPressed=String(aba==='agora');
   $('gpsAgora').textContent=(aba==='agora'?'Continuar rumo a ':'GPS · ')+(seguindo.nome||achar(foto.atual)?.posto.nome||'porta da loja')
  }
  if(aba==='postos')vistorias();
  if(aba==='turnos')turnos();
  if(aba==='circuito')circuito();
  if(aba==='agora')emRota();
  acao('mapSop',plantao.central);acao('a25Prova',plantao.resumirProva);
  if(fixo)aproximar(alvo);
  $('a25Detalhe').scrollTop=0
 }
 function selecionar(q){
  posto=q.posto;pergunta=q;desenhar()
 }
 function vistorias(){
  const ps=engenhariaE1.postos,q=pergunta;
  const itens=p=>foto.itens.filter(t=>t.posto.i===p.i);
  const lista=itens(posto),r=turnos25.resumo(lista),dist=traçar([posto]);
  function escolher(p){
   const l=itens(p);
   selecionar(l.find(q=>q.erro&&!q.reservada)||l.find(q=>!q.nTent&&!q.lido&&!q.reservada)||l.find(q=>!q.reservada)||l[0])
  }
  for(const p of ps)pin(p,p.i,icon(p.icone),p.nome,p.i===posto.i,()=>escolher(p),'a25P');
  const progresso=r.selos+' / '+r.pontuaveis+' selos'+(r.pendentes?' · Rever '+r.pendentes:'');
  carregar('<div class="a25Pesquisa"><input type="search" id="a25Busca" aria-label="Buscar entre as 197 missões" placeholder="Buscar por código, tema ou posto" maxlength="80" autocomplete="off">'+
    '<div id="a25Hits" hidden></div></div>'+
    '<div class="a25Linha"><b>'+icon(posto.icone)+' POSTO '+num(posto.i+1)+' / 10</b><span>'+(inicio!==player?'Do carro · ':'')+dist+'</span></div>'+
    '<select id="a25Local" aria-label="Posto">'+ps.map(p=>op(p.i,p.nome,posto.i)).join('')+'</select>'+
    '<p class="a25Sub">'+esc(posto.tema)+'</p>'+
    '<div class="a25Linha"><span>'+r.total+' missões</span><span>'+progresso+'</span></div>'+barra(r.selos,r.pontuaveis)+
    '<div class="a25Card"><div class="a25Linha"><b>'+esc(q.reservada?'Prova rápida':q.tipo)+'</b><span>'+q.status+'</span></div>'+
    '<label class="a25Alvo"><strong>'+esc(q.id+' · '+q.titulo)+'</strong>'+icon('down')+'<select id="a25Q" aria-label="Missão">'+lista.map(x=>op(x.id,x.id+' · '+x.titulo+' ('+x.status+')',q.id)).join('')+'</select></label>'+ 
    '<p>'+esc(q.reservada?'Conclua a prova para estudar este item.':posto.historia)+'</p></div>'+
    (q.reservada?'':'<div class="a25Links">'+btn('a25Rapida','Questão direta')+btn('a25Moto',icon('moto')+' Ir de moto')+'</div>'),
    q.reservada?btn('a25Prova','Retomar prova rápida'):duplo()+btn('a25Criar','Montar roteiro a partir de '+esc(q.id)));
  $('a25Local').onchange=e=>escolher(ps[+e.target.value]);
  $('a25Q').onchange=e=>selecionar(achar(e.target.value));
  const busca=$('a25Busca'),hits=$('a25Hits');
  busca.oninput=()=>{
   const termo=norm(busca.value);hits.hidden=!termo;hits.replaceChildren();if(!termo)return;
   const a=foto.itens.filter(t=>norm(t.reservada?t.id+' '+t.titulo:[t.id,t.titulo,t.posto.tema,t.posto.nome,t.tipo,t.termos].join(' ')).includes(termo))
    .sort((a,b)=>Number(norm(b.id)===termo)-Number(norm(a.id)===termo));
   if(!a.length)hits.textContent='Nenhuma missão encontrada.';
   for(const t of a){
    const el=document.createElement('button');el.textContent=t.id+' · '+t.titulo+' — '+t.posto.nome;el.onclick=()=>{selecionar(t);$('a25Q').focus({preventScroll:true})};hits.appendChild(el)
   }
  };
  busca.onkeydown=e=>{if(e.key==='Enter'&&!hits.hidden)hits.firstElementChild?.click()};
  acao('a25Rapida',()=>plantao.visitarAtlas(q.id,'questao'));acao('a25Moto',()=>plantao.visitarAtlas(q.id,'moto'));
  acao('a25Criar',()=>{ancora=q.id;perfil=q.vale?({Q:'base',AV:'avalia',CR:'provas'})[q.base]:'aberta';rascunho=true;trocar('turnos')});
  navegar(q,false)
 }
 function turnos(){
  const d=dados.estado(),v=d.viagem,feitas=rascunho?0:v.feitas;
  roteiro=rascunho?turnos25.montar(foto.itens,inicio,perfil,ancora):v.ids;
  const itens=roteiro.map(achar),fim=itens.length&&itens.length===feitas,atual=itens[feitas],livre=atual&&!atual.reservada;
  const dist=traçar(itens.slice(feitas).map(q=>q.posto));
  itens.forEach((q,i)=>pin(q.posto,q.posto.i,i<feitas?icon('check'):i+1,q.posto.nome,i===feitas,()=>aproximar(q.posto),'a25R'+(i<feitas?' concluida':'')));
  let corpo='<div class="a25Linha"><b>'+(rascunho?'NOVO ROTEIRO':fim?'CONCLUÍDO':'EM CURSO')+'</b><span>'+ (fim?feitas+' / '+itens.length:dist+(inicio!==player?' do carro':' restantes'))+'</span></div>'+
   (rascunho?'<select id="a25Perfil" aria-label="Perfil do roteiro">'+Object.entries(perfis).map(([k,s])=>op(k,s,perfil)).join('')+'</select>':'<h2>'+perfis[v.perfil]+'</h2>')+
   '<p class="a25Sub">'+(fim?'Vistorias encerradas. Escolha o próximo desafio.':perfil==='aberta'?'Calibre, compare com a análise e marque a revisão.':'Calibre o instrumento e acerte a questão de cada posto.')+'</p>';
  if(!itens.length)corpo+='<p class="a25Nota">Nenhum erro disponível. Ao errar uma questão com nota, volte aqui para refazer o percurso.</p>';
  corpo+='<div class="a25Escala">'+itens.map((q,i)=>'<button data-stop="'+i+'" class="'+(i===feitas?'atual':'')+'"><b>'+(i<feitas?icon('check'):num(i+1))+'</b><div>'+esc(q.posto.nome)+'<small>'+esc(q.id+' · '+q.titulo)+'</small></div>'+icon('ir')+'</button>').join('')+'</div>'+
   '<div class="a25Premio">'+icon('car')+'<div><b>Cartografia</b><small>'+(d.premio?'Pintura liberada na garagem':'Conclua um roteiro de 3 paradas')+'</small></div>'+(d.premio?btn('a25Pintar','Pintar'):'')+'</div>';
  const avisoLocal=d.local?'':'<p class="a25Nota">Roteiro só nesta sessão.</p>';
  const troca=confirmar?'<p class="a25Nota" role="alert">Substituir o roteiro em curso? Seus acertos e selos serão mantidos.</p>'+btn('a25Confirmar',confirmar==='gps'?'Substituir e marcar GPS':'Substituir e ir ao local'):'';
  carregar(corpo,avisoLocal+(troca||(livre?duplo():atual?btn('a25Prova','Retomar prova rápida'):''))+
   (!rascunho?btn('a25Novo','Novo roteiro'):d.alvo?btn('a25Voltar','Retomar roteiro · '+esc(d.alvo)):btn('mapSop','Plantão · 197 missões')));
  if($('a25Perfil'))$('a25Perfil').onchange=e=>{perfil=e.target.value;ancora=null;trocar('turnos');$('a25Perfil').focus({preventScroll:true})};
  for(const b of document.querySelectorAll('[data-stop]'))b.onclick=()=>aproximar(itens[+b.dataset.stop].posto);
  acao('a25Novo',()=>{rascunho=true;ancora=null;trocar('turnos')});
  acao('a25Voltar',()=>{rascunho=false;ancora=null;perfil=v.perfil;trocar('turnos')});
  acao('a25Pintar',()=>{pilot.paint=23;pintar();guardarPiloto();fechar();garagem()});
  if(livre)navegar(atual,true);
  if(confirmar){$('a25Desk').scrollTop=$('a25Desk').scrollHeight;$('a25Voltar').focus({preventScroll:true})}
 }
 function circuito(){
  const dist=traçar([missões[selected]]);
  const escolher=i=>{
   selected=i;desenhar();
   const botao=$('routes').querySelector('[data-rota="'+i+'"]');
   botao.focus({preventScroll:true});botao.scrollIntoView({block:'nearest',inline:'nearest'})
  };
  missões.forEach((m,i)=>pin(m,i,icon(m.icon),m.site,i===selected,()=>escolher(i),'a25R'));
  carregar('<div class="a25Linha"><b>'+done.length+' / 6 CONCLUÍDAS</b><span>'+dist+'</span></div><div id="routes" class="a25Escala">'+
    missões.map((m,i)=>'<button class="route '+(i===selected?'atual':'')+'" data-rota="'+i+'" aria-pressed="'+(i===selected)+'"><b>'+num(i+1)+'</b><div>'+m.name+'<small>'+m.site+'</small></div>'+icon(done.includes(i)?'check':m.icon)+'</button>').join('')+'</div>',
    duplo()+btn('mapSop','Plantão SOP-CE · 197 missões')+(done.length?btn('journal','Caderno de bordo'):''));
  for(const b of $('routes').querySelectorAll('[data-rota]'))b.onclick=()=>escolher(Number(b.dataset.rota));
  acao('journal',caderno);
  acao('go',()=>{postalOrla.cancelarRota();novaRota(selected);fechar();aviso('GPS ativo · '+mission().site)});
  acao('fast',()=>{
   postalOrla.cancelarRota();walking=false;icons();novaRota(selected);const m=mission();player.x=m.x;player.z=m.z;player.v=0;
   player.yaw=[0,0,PI/2,PI,-PI/2,0][active];recentrar();fechar();aviso(m.site+' · Pressione E ou toque em Iniciar')
  })
 }
 function emRota(){
  const dist=traçar([seguindo]),q=achar(foto.atual),nome=seguindo.nome||q?.posto.nome||'Porta da loja';
  pin(seguindo,0,icon(q?.posto.icone||'flag'),nome,true,()=>aproximar(seguindo),'a25P');
  carregar('<div class="a25Linha"><b>GPS ATIVO</b><span>'+dist+'</span></div><h2>'+esc(nome)+'</h2>'+
    (q?'<p>'+esc(q.id+' · '+q.titulo)+'</p>':'')+'<p class="a25Sub">Volte à cidade para seguir a faixa de navegação.</p>',
    btn('a25Seguir','Voltar à cidade')+btn('mapSop','Plantão SOP-CE')+'<button hidden id="go"></button><button hidden id="fast"></button>');
  acao('a25Seguir',fechar)
 }
 return {abrirMapa,soltar,quadro,get estado(){return {ativo,aba,luz,perfil,pergunta:pergunta?.id,roteiro:roteiro?.slice(),...pos}}}
})();
