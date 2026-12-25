'use strict';
// Costa Viva. O mapa lê o Plantão. Só os fluxos originais registram respostas.
const costa44=(()=>{
 let marcos,s=null,origem=null;
 const g=k=>$('c44'+k),on=(k,fn)=>{g(k).onclick=fn};
 const dois=i=>String(i+1).padStart(2,'0');
 const vela='<svg viewBox="0 0 44 44" aria-hidden="true"><path fill="currentColor" d="M21 2Q18 18 5 32l16-4zm3 4 1 22 14 4Q31 13 24 6M2 35q19 2 40-1l-5 6H9z"/></svg>';
 const acesa=i=>!!(plantao.farois()&(1<<i)),total=()=>engenhariaE1.postos.filter(p=>acesa(p.i)).length;
 const premio=()=>plantao.farois()===1023;
 function montar(){
  marcos=farol44.criar(engenhariaE1.postos);scene.add(marcos.raiz);
  $('goCosta44').onclick=()=>{iniciar();abrir()}
 }
 function cidade(t){
  marcos?.atualizar(t,noite,movimentoSuave.matches,plantao.farois())
 }
 function faixa(){
  if(plantao.emProva||roteiro25.dados().atual())return '';
  return '<button class="faixa44" id="sCosta44">'+vela+'<b>Costa Viva</b><span>'+total()+' / 10 velas　·　Mapa ao vivo</span>'+icon('right')+'</button>'
 }
 function retorno(q,nova){
  const ancora=$('rrAtender');if(!ancora)return;
  const btn=document.createElement('button');btn.id='sVoltar44';btn.className='faixa44';
  btn.innerHTML=vela+'<b>'+(nova?'Vela '+dois(q.posto.i)+' acesa':'Costa Viva')+'</b><span>'+(nova?(premio()?'Regata liberada!':'Ver no posto'):'Escolher outra missão')+'</span>'+icon('right');
  const base=origem?.id===q.id?origem.base:'todas';origem=null;
  btn.onclick=()=>abrir(nova?q.posto.i:null,base);ancora.before(btn)
 }
 function abrir(indice=null,base='todas'){
  if(s)return;
  if(plantao.emProva)return plantao.resumirProva();
  if(roteiro25.dados().atual())return atlas25.abrirMapa(0,'turnos');
  if(!plantao.livreNaFeira()||!drone43.disponivel('AV26'))return;
  if(panel.open)fechar();
  fecharCena();limpar();silenciar();if(camera.view?.enabled)camera.clearViewOffset();
  s={guardados:[zona,...arrows].filter(o=>o.visible),hud:$('hud').hidden,vidro:$('glass').hidden,nitro:$('nitroFX').style.opacity,
   pos:camera.position.clone(),rot:camera.quaternion.clone(),perto:camera.near,fov:camera.fov,aspect:camera.aspect,zoom:camera.zoom,noite,nevoa:scene.fog.density,
   tempo:climaOrla.recuo(),t:0,base,foto:plantao.fotoAtlas(),foco:indice!==null,a:0,indice:-1,mini:false};
  s.guardados.forEach(o=>o.visible=false);volta27.limparGuia();hidro28.ocultar();cabineOrla.atualizar(false,0);
  $('hud').hidden=$('glass').hidden=$('notice').hidden=true;$('nitroFX').style.opacity='0';
  camera.zoom=1;climaOrla.definir(false,true);montarPainel();g('Base').value=base;filtrar(indice);
  last=performance.now();quadro(0);g('').focus({preventScroll:true})
 }
 function sair(destino){
  if(!s)return;
  const a=s;s=null;limpar();
  if(a.noite!==noite)mudarLuz();
  a.tempo();scene.fog.density=a.nevoa;camera.near=a.perto;camera.clearViewOffset();camera.position.copy(a.pos);camera.quaternion.copy(a.rot);
  camera.zoom=a.zoom;camera.fov=camera.aspect===a.aspect?a.fov:camera.aspect<1?72:57;camera.updateProjectionMatrix();camera.updateMatrixWorld();
  g('').hidden=true;g('').replaceChildren();g('').className='';
  $('hud').hidden=a.hud;$('glass').hidden=a.vidro;$('nitroFX').style.opacity=a.nitro;
  a.guardados.forEach(o=>o.visible=true);last=performance.now();lastHud=-1;icons();hud();
  if(destino==='garagem'){garagem();document.querySelector('#paints [title="Regata"]')?.click();return}
  if(destino==='atlas')return atlas25.abrirMapa(0,'postos');
  if(!destino||!a.q)return;
  origem={id:a.q.id,base:a.base};
  if(destino==='drone')return drone43.entrar(a.q.id);
  if(destino==='taxi')return viagem40.entrar(a.q.id);
  plantao.visitarAtlas(a.q.id,destino)
 }
 function bot(id,t,l=''){return '<button id="c44'+id+'"'+(l?' aria-label="'+l+'" title="'+l+'"':'')+'>'+t+'</button>'}
 function montarPainel(){
  const root=g('');root.hidden=false;
  root.innerHTML='<header><div id="c44Marca">'+vela+'<b>COSTA <i>VIVA</i></b></div>'+
   '<nav>'+bot('Atlas',icon('map'),'Mapa de roteiros')+bot('Ocultar',icon('ir'),'Mostrar ou ocultar painel · H')+bot('Luz','','Alternar dia e noite · L')+bot('Sair',icon('close'),'Voltar à cidade · Esc')+'</nav></header>'+
   '<div id="c44Campo"><svg id="c44Trajeto" aria-hidden="true" width="100%" height="100%"><polyline/><polyline/><polyline/><circle r="7"/><circle r="4"/></svg><svg id="c44Cabos" aria-hidden="true" width="100%" height="100%"></svg><div id="c44Pins"></div></div>'+
   '<div id="c44Baixo">'+bot('Ver',icon('camera')+' Ver de perto')+bot('Sugestao','Próxima sugestão')+'</div>'+
   '<section id="c44Ficha" aria-label="Posto e missão">'+
   '<div class="cab44"><span>PLANTÃO SOP-CE</span><label><select id="c44Base" aria-label="Filtrar missões"><option value="todas">Todos os itens</option><option value="AV">Estilo Avalia</option><option value="Q">Fundamentos</option><option value="CR">Concursos</option><option value="LA">Laudos</option></select></label></div>'+
   '<div class="posto44">'+bot('Ant',icon('left'),'Posto anterior')+'<div aria-live="polite"><small id="c44Numero"></small><h2 id="c44Titulo"></h2></div>'+bot('Prox',icon('right'),'Próximo posto')+'</div>'+
   '<p id="c44Tema"></p><div id="c44Placar"></div>'+
   '<div id="c44Ordem"><label for="c44Caso" id="c44Motivo"></label><select id="c44Caso"></select><p id="c44Aviso"></p></div>'+
   bot('Resolver','')+'<div class="vias44">'+bot('Carro',icon('car')+'Dirigir')+bot('Taxi','Táxi 197')+bot('Drone',icon('ir')+'Drone')+'</div>'+
   '<div id="c44Premio">'+vela+'<div><b>'+total()+' / 10 velas acesas</b><span>'+(premio()?'Pintura Regata liberada':'Acerte uma questão pontuável por posto para liberar a pintura Regata.')+'</span></div>'+(premio()?bot('Pintar','Aplicar'):'')+'</div>'+
   '</section>';
  on('Sair',()=>sair());on('Atlas',()=>sair('atlas'));on('Luz',()=>{mudarLuz();icones()});
  on('Ver',()=>{s.foco=!s.foco;icones()});on('Ocultar',()=>{s.mini=!s.mini;icones()});
  on('Ant',()=>passar(-1));on('Prox',()=>passar(1));on('Sugestao',()=>selecionar(s.atalho));
  g('Base').onchange=()=>{s.base=g('Base').value;filtrar()};
  g('Caso').onchange=()=>questao(g('Caso').value);
  on('Resolver',()=>sair('questao'));on('Carro',()=>sair('carro'));on('Drone',()=>sair('drone'));on('Taxi',()=>sair('taxi'));
  if(g('Pintar'))on('Pintar',()=>sair('garagem'))
 }
 function filtrar(i=null){
  s.res=prioridade44.resumir(s.foto,player,s.base);
  s.disponiveis=s.res.postos.filter(p=>p.total).map(p=>p.posto.i);
  const pins=g('Pins');pins.replaceChildren();g('Cabos').replaceChildren();s.pinos=[];
  for(const p of s.res.postos){
   const j=p.posto.i;if(!p.total)continue;
   const b=document.createElement('button'),l=document.createElementNS('http://www.w3.org/2000/svg','line');
   b.className='p44'+(acesa(j)?' acesa44':'')+(p.rever?' erro44':'');b.dataset.i=j;
   b.title=p.posto.nome+' · '+(acesa(j)?'Vela acesa':'Vela por acender')+' · '+p.rever+' para rever';
   b.setAttribute('aria-label',b.title);
   b.innerHTML='<b>'+dois(j)+'</b>'+(p.rever?'<i>!</i>':acesa(j)?'<i>✓</i>':'');
   const nome=document.createElement('span');nome.textContent=p.posto.nome;b.append(nome);
   b.onclick=()=>{if(j===s.indice)g('Ver').click();else selecionar(j)};
   pins.append(b);g('Cabos').append(l);s.pinos.push({j,b,l})
  }
  selecionar(s.disponiveis.includes(i)?i:s.res.recomendado)
 }
 function passar(delta){
  const d=s.disponiveis;selecionar(d[(d.indexOf(s.indice)+d.length+delta)%d.length])
 }
 function selecionar(i){
  if(i<0)return;
  if(s.indice!==i&&s.foco)s.a=0;
  s.indice=i;const p=s.res.postos[i];
  s.rota=rota(player,p.posto);s.rota3=s.rota.points.map(pt=>V(pt.x,1,pt.z));s.limites='';
  g('Titulo').textContent=p.posto.nome;
  g('Numero').textContent='POSTO '+dois(i)+'　/　'+(acesa(i)?'VELA ACESA':'VELA ÂMBAR');
  g('Numero').className=acesa(i)?'ganha44':'';
  g('Tema').textContent=p.posto.tema;
  g('Carro').title='Percurso de '+Math.round(s.rota.dist)+' m no jogo';
  const cel=(n,t)=>'<span><b>'+n+'</b>'+t+'</span>';
  g('Placar').innerHTML=p.pontuaveis?cel(p.novas,'Inéditas')+cel(p.rever,'Rever')+cel(p.certas,'Acertos')+(p.semNota?cel(p.semNota,'Sem nota'):''):
   cel(p.semNota,'Sem nota')+cel(p.itens.filter(q=>q.lido).length,'Revistos');
  const campo=g('Caso');campo.replaceChildren();
  for(const q of p.itens)campo.add(new Option(q.id+' · '+q.titulo,q.id));
  for(const {j,b} of s.pinos)b.setAttribute('aria-pressed',String(i===j));
  questao(p.proximo.id);icones();g('Ficha').scrollTop=0
 }
 function questao(id){
  const p=s.res.postos[s.indice],q=p.itens.find(v=>v.id===id);if(!q)return;
  s.q=q;g('Caso').value=q.id;
  g('Motivo').textContent=p.proximo===q?p.motivo:q.status;
  const porque=q.erro?(q.faltam?'Revisão sugerida após mais '+q.faltam+(q.faltam===1?' resposta.':' respostas.')+' Já pode refazer.':'Hora de refazer este item.'):q.vale?(q.c?'Você já acertou este item.':q.tipo):(q.lido?'Revisto · sem nota':'Estudo sem nota');
  g('Aviso').textContent=porque;
  g('Resolver').innerHTML=(q.aberto?'Abrir laudo ':q.erro?'Refazer ':q.vale?'Resolver ':'Analisar ')+id+icon('right');
  g('Drone').disabled=!drone43.disponivel(id);g('Taxi').disabled=!viagem40.disponivel(id);
  const sugestao=s.res.postos[s.res.recomendado].proximo;
  const dis=s.disponiveis,idx=dis.indexOf(s.indice)+1;
  const seguintes=dis.slice(idx).concat(dis.slice(0,idx-1));
  const outros=seguintes.find(i=>!acesa(i)&&s.res.postos[i].pontuaveis);
  s.atalho=q===sugestao?(outros??seguintes[0]):s.res.recomendado;
  g('Sugestao').hidden=s.atalho==null;
  g('Sugestao').textContent=q!==sugestao?'Sugestão · '+sugestao.id:outros!==undefined?'Outra vela →':'Outro posto →'
 }
 function icones(){
  g('Luz').innerHTML=icon(noite?'moon':'sun');
  g('Ver').innerHTML=s.foco?icon('map')+' Ver cidade':icon('camera')+' Ver de perto';
  g('').classList.toggle('mini44',s.mini);g('Ficha').hidden=s.mini;
  g('Ocultar').setAttribute('aria-pressed',String(s.mini));
  g('Campo').classList.toggle('fechado44',s.foco||s.a>.12);g('Pins').inert=s.foco||s.a>.12
 }
 function tecla(e){
  if(e.repeat||e.target.tagName==='SELECT'&&e.code!=='Escape')return;
  const id={KeyH:'Ocultar',KeyL:'Luz',KeyC:'Ver',Escape:'Sair',F9:'Sair',ArrowLeft:'Ant',ArrowRight:'Prox'}[e.code];
  if(id){e.preventDefault();g(id).click()}
 }
 function quadro(dt){
  if(!s)return;
  s.t+=dt;elapsed+=dt;
  const w=innerWidth,h=innerHeight,r=g('Campo').getBoundingClientRect(),rw=Math.max(125,r.width),rh=Math.max(100,r.height);
  const reduz=movimentoSuave.matches,tempo=reduz?0:s.t;
  const dir=s.foco?1:-1;
  s.a=reduz?Number(s.foco):clamp(s.a+dt*dir/1.62,0,1);
  const k=s.a*s.a*(3-2*s.a),u=1-k;
  const pontos=marcos.pontos;
  const alfa=-.22+.022*Math.sin(tempo*.24),elev=.91,sa=Math.sin(alfa),ca=Math.cos(alfa),se=Math.sin(elev),ce=Math.cos(elev);
  const origem=V(-191,0,1),dist=765;
  const olho=V(sa*ce,se,ca*ce).multiplyScalar(dist).add(origem);
  // Projeção dos dez marcos. A distância focal depende do espaço que sobra entre o painel e os comandos.
  let x0=Infinity,y0=Infinity,x1=-Infinity,y1=-Infinity;
  for(const p of pontos){
   const x=p.x-origem.x,z=p.z-origem.z,d=x*sa+z*ca;
   const a=dist-ce*d-se*p.y,px=(x*ca-z*sa)/a,py=(d*se-p.y*ce)/a;
   x0=Math.min(x0,px);x1=Math.max(x1,px);y0=Math.min(y0,py);y1=Math.max(y1,py)
  }
  const margem=Math.min(rh,rw)<320?42:72;
  const f0=Math.min((rw-margem)/(x1-x0),(rh-margem)/(y1-y0));
  const cx=r.left+rw*.5,cy=r.top+rh*.5;
  const p=pontos[s.indice],alvo=V(p.x,3.93,p.z);
  const perto=V(p.x-10.2+1.12*Math.sin(tempo*.35),4.04+.36*Math.cos(tempo*.34),p.z+10.5);
  const f1=Math.min(rh*1.31,rw*1.06);
  const foco=mix(f0,f1,k);
  // Trajetória contínua. Ao passar abaixo da linha dos telhados a câmera já está sobre a avenida.
  const y=Math.exp(mix(Math.log(olho.y+18),Math.log(perto.y+18),k))-18;
  const h0=clamp((y-103)/(olho.y-103),0,1),longe=h0*h0*(3-2*h0);
  const mira=alvo.clone().lerp(origem,longe);
  camera.position.copy(perto).lerp(olho,longe);camera.position.y=y;
  camera.near=s.perto+Math.max(0,camera.position.y-93)*.04;
  camera.fov=360/PI*Math.atan(h/(2*foco));
  camera.setViewOffset(w,h,w*.5-cx+u*f0*(x1+x0)*.5,h*.5-cy+u*(f0*(y1+y0)*.5-10),w,h);
  camera.lookAt(mira);camera.updateMatrixWorld();
  atualizarMundo(elapsed);
  scene.fog.density=mix(noite?.00039:.00047,s.nevoa,k*k*k*k);
  if(!s.foco&&s.a<=.12){
   const reaparecer=g('Pins').inert;
   if(reaparecer){s.limites='';icones()}
   ancorar(r,pontos)
  }
  opticaOrla.render()
 }
 function ancorar(r,pontos){
  const w=innerWidth,h=innerHeight,d=Math.min(r.width,r.height)<320?36:47;
  const ativos=s.pinos;
  const linhas=g('Trajeto').children;
  const pontosGPS=s.rota3.map(pt=>{const v=pt.clone().project(camera);return [((1+v.x)*.5*w-r.x).toFixed(1),((1-v.y)*.5*h-r.y).toFixed(1)]});
  if(pontosGPS.length){
   const pontosTexto=pontosGPS.join(' ');
   for(let j=0;j<3;j++)linhas[j].setAttribute('points',pontosTexto);
   for(let j=3;j<5;j++){linhas[j].setAttribute('cx',pontosGPS[0][0]);linhas[j].setAttribute('cy',pontosGPS[0][1])}
  }
  for(const o of ativos){
   const v=pontos[o.j].clone().project(camera);
   o.x=o.x0=(1+v.x)*.5*w-r.x;o.y0=(1-v.y)*.5*h-r.y;o.y=o.y0-13
  }
  // Afasta os botões sem deslocar a ponta do marcador na cidade.
  for(let k=0;k<16;k++){
   for(let a=0;a<ativos.length;a++){
    const o=ativos[a];
    for(let b=a+1;b<ativos.length;b++){
     const outro=ativos[b],dx=outro.x-o.x||.01,dy=outro.y-o.y||.01;
     if(Math.abs(dx)>=d||Math.abs(dy)>=d)continue;
     if(Math.abs(dx)>Math.abs(dy)){
      const l=(Math.sign(dx)*d-dx)*.52;o.x-=l;outro.x+=l
     }else{const l=(Math.sign(dy)*d-dy)*.52;o.y-=l;outro.y+=l}
    }
    o.x=clamp(o.x,d*.5,r.width-d*.5);o.y=clamp(o.y,d*.5,r.height-d*.5)
   }
  }
  const visto=r.width>600&&r.height>452;
  const limite=[r.width,r.height,s.indice,s.a>0?1:0,Math.round(s.t/1.8)].join('/');
  if(limite!==s.limites){
   s.limites=limite;
   const caixas=ativos.map(o=>[o.x-30,o.y-30,o.x+30,o.y+30]);
   for(const o of [...ativos].sort((a,b)=>Number(b.j===s.indice)-Number(a.j===s.indice))){
    const nome=o.b.lastElementChild;nome.hidden=true;
    if(!visto&&o.j!==s.indice||r.height<248||r.width<300)continue;
    nome.hidden=false;
    const l=nome.offsetWidth+10,m=nome.offsetHeight+6;
    const cantos=[[o.x-l/2,o.y+28],[o.x-l/2,o.y-28-m],[o.x+32,o.y-m/2],[o.x-32-l,o.y-m/2]];
    const local=cantos.find(([x,y])=>x>=0&&y>=0&&x+l<=r.width&&y+m<=r.height&&!caixas.some(([a,b,c,d])=>x<c&&x+l>a&&y<d&&y+m>b));
    if(!local){nome.hidden=true;continue}
    const [x,y]=local;caixas.push([x-4,y-3,x+l+4,y+m+3]);
    nome.style.transform='translate('+Math.round(x-o.x+5)+'px,'+Math.round(y-o.y+3)+'px)'
   }
  }
  for(const o of ativos){
   o.b.style.transform='translate('+Math.round(o.x)+'px,'+Math.round(o.y)+'px) translate(-50%,-50%)';
   o.l.setAttribute('x1',Math.round(o.x));o.l.setAttribute('x2',Math.round(o.x0));o.l.setAttribute('y1',Math.round(o.y));o.l.setAttribute('y2',Math.round(o.y0))
  }
 }
 return {abrir,montar,faixa,retorno,quadro,cidade,tecla,get ativa(){return !!s},get estado(){return s}}
})();
