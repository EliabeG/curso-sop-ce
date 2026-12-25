'use strict';
// Traço de Rua · Os destinos ficam na pista. Obras e pinturas usam o mesmo atlas.
// O progresso é local e não grava acertos no Plantão, em provas ou em roteiros.
const traco51=(()=>{
 const locais=[
  {x:-28.5,z:100,centro:[-28.5,10.65,82.55],ang:0,l:15,bairro:'Praia do Sol',via:'Av. da Usina',alvo:[.305,.238],raio:.105,pista:'Enquadre o Sol à esquerda da vela.'},
  {x:-100,z:267,centro:[-117.52,14.5,267],ang:PI/2,l:18,bairro:'Jardim Solar',via:'Av. das Dunas',alvo:[.81,.207],raio:.089,pista:'Ache a espiral branca de vento acima do bico.'},
  {x:-30,z:-100,centro:[-30,13,-119.48],ang:0,l:18,bairro:'Marina Azul',via:'Rua do Píer',alvo:[.393,.174],raio:.103,pista:'Foque nas bolhas acima das costas da baleia.'},
  {x:-264,z:-200,centro:[-264,15,-218.8],ang:0,l:18,bairro:'Centro',via:'Rua do Mercado',alvo:[.645,.197],raio:.078,pista:'Mire no farol aceso da locomotiva.'}
 ];
 const chave='orla.traco51.v1',raiz=()=>$('traco51'),g=id=>$('tr51'+id);
 let f=null,dest=-1,selos=0,gravou=true;
 try{const n=JSON.parse(localStorage.getItem(chave));if(Number.isInteger(n)&&n>=0&&n<=15)selos=n}catch{gravou=false}
 const ganhou=i=>i>=0&&i<4&&!!(selos&(1<<i)),total=()=>locais.filter((_,i)=>ganhou(i)).length;
 const proxima=()=>Math.max(0,locais.findIndex((_,i)=>!ganhou(i)));
 const num=i=>'0'+(i+1);
 const pos=i=>(i%2)*100+'% '+Math.floor(i/2)*100+'%';
 const bot=(id,t,cl='')=>'<button id="tr51'+id+'" class="'+cl+'">'+t+'</button>';
 function montar(){
  const moldura=matte(0x292731),lampada=flat(0xffedbc),arte=flat(0xffffff,{map:arteRua51});
  locais.forEach(({centro,ang,l},i)=>{
   const p=group(scene,...centro);p.rotation.y=ang;
   const h=l/1.5,geo=new T.PlaneGeometry(l,h),uv=geo.attributes.uv;
   for(let j=0;j<uv.count;j++)uv.setXY(j,(i%2+.005+.99*uv.getX(j))/2,(1-Math.floor(i/2)+.005+.99*uv.getY(j))/2);
   mesh(geo,arte,0,0,0,p,false);
   box(p,moldura,0,0,-.08,l+.24,h+.24,.12).castShadow=false;
   for(let v of [-.32,0,.32]){
    box(p,moldura,l*v,h/2+.15,.24,1.6,.14,.66).castShadow=false;
    box(p,lampada,l*v,h/2+.083,.47,1.44,.045,.21).castShadow=false
   }
  });
  raiz().style.setProperty('--atlas51','url('+tinta51+')');
  raiz().oncancel=e=>{e.preventDefault();sair()};
  $('goRua51').onclick=()=>{iniciar();abrir()}
 }
 function disponivel(){
  return plantao.livreNaFeira()&&!usinaVentos.ativa&&!raliSol.ativa&&!altitude23.ativa&&!hidro28.ativo&&
   !central30.ativa&&!postalOrla.destino()&&!salto48.ativa&&!rota46.ativa&&!polar50.ativa&&!costa44.ativa&&!drone43.ativa&&
   !forro41.ativa&&!viagem40.ativa&&!neve39.ativa&&!jato38.ativa&&!teleferico36.ativa&&!elevatoria35.ativa&&!brigada33.ativa&&!doca32.ativa
 }
 const reservado=()=>plantao.temRota||plantao.emProva||roteiro25.dados().atual();
 const destino=()=>dest>=0&&disponivel()&&!reservado()?locais[dest]:null;
 const parado=()=>walking||Math.abs(player.v)<3;
 const alcanca=i=>D(player,locais[i])<=11;
 function perto(){
  if(f||!disponivel()||reservado())return -1;
  if(dest>=0)return alcanca(dest)?dest:-1;
  if(!livre()&&D(player,mission())<=5.24)return -1;
  return locais.findIndex((_,i)=>alcanca(i))
 }
 function sinal(){
  if(dest>=0&&(plantao.temRota||postalOrla.destino()||plantao.emProva||roteiro25.dados().atual()))dest=-1;
  const d=destino(),t=$('task');
  if(!!d===document.body.classList.contains('rumo51'))return;
  document.body.classList.toggle('rumo51',!!d);
  t.title=d?'Traço de Rua · Abrir álbum (F3)':'Abrir mapa e missões (M)';
  if(d)$('gps51').innerHTML='<small>TRAÇO DE RUA　 /　 '+total()+' DE 4</small><b>'+pistas51[dest].nome+'</b>'+d.via+' · Abrir álbum'
 }
 function cancelar(){if(dest>=0){dest=-1;assisted=false;sinal()}}
 function convite(){
  const i=perto();if(i<0)return false;
  const t=$('interact'),s=parado()?'<kbd>E</kbd> Fotografar · '+pistas51[i].nome:'Freie para fotografar';
  t.hidden=false;$('controls').hidden=true;if(t.innerHTML!==s)t.innerHTML=s;return true
 }
 function chegada(){
  const i=perto();if(i<0)return;
  if(!parado())return aviso('Pare o carro para mirar.');
  abrir(i)
 }
 function abrir(alvo=-1){
  if(f)return;
  if(!disponivel()){if(postalOrla.destino())aviso('Conclua a rota do postal para abrir o álbum.');return}
  if(plantao.emProva)return plantao.resumirProva();
  if(roteiro25.dados().atual())return atlas25.abrirMapa(0,'turnos');
  if(plantao.temRota)return aviso('Conclua o chamado do GPS para abrir o álbum.');
  if(paused)fechar();
  limpar();silenciar();fecharCena();volta27.limparGuia();
  f={i:alvo>=0?alvo:dest>=0?dest:proxima(),cam:camera.clone(),hud:$('hud').hidden,vidro:$('glass').hidden,zona:zona.visible,t:0};
  $('hud').hidden=$('glass').hidden=true;zona.visible=false;cabineOrla.atualizar(false,0);
  document.body.classList.add('emRua51');raiz().showModal();
  if(alvo>=0&&alcanca(alvo)&&parado())mirar();else album(f.i);
  quadro(last)
 }
 function sair(){
  if(!f)return;
  const a=f;f=null;limpar();silenciar();raiz().close();raiz().replaceChildren();
  document.body.classList.remove('emRua51');camera.copy(a.cam);
  if(camera.aspect!==innerWidth/innerHeight)resize();camera.updateMatrixWorld();
  $('hud').hidden=a.hud;$('glass').hidden=a.vidro;zona.visible=a.zona;
  if(a.fotografando){player.v=player.steer=player.slip=0;boost=braking=cooling=accelerating=false}
  icons();hud();atualizarMundo(elapsed);last=performance.now();lastHud=-1
 }
 function mostrar(fase,conteudo){
  f.fase=fase;f.sujo=true;
  const r=raiz(),i=f.i;
  r.className='tr-'+fase;
  r.innerHTML='<header>'+bot('Fim',icon('close')+'<span> Sair</span>')+'<b>TRAÇO DE RUA</b><small>ÁLBUM　'+total()+' / 4</small></header>'+
   '<section id="tr51Texto" tabindex="-1"><div>'+conteudo+'</div></section>'+
   '<div id="tr51Obra"><div id="tr51Quadro">'+(fase==='mira'?'<button id="tr51Lente" aria-label="Toque no detalhe ou use as setas para mover a mira"><i></i><i></i><i></i><i></i><span id="tr51Foco"></span></button>':'')+'</div></div>';
  g('Fim').onclick=sair;
  g('Texto').focus({preventScroll:true});limpar()
 }
 function album(i){
  f.i=i;const d=locais[i],p=pistas51[i],ok=ganhou(i);
  const fotos=pistas51.map((v,j)=>'<button aria-label="'+v.nome+(ganhou(j)?' · concluído':'')+'" aria-pressed="'+(i===j)+'" style="background-position:'+pos(j)+'"><b>'+(ganhou(j)?'✓':num(j))+'</b></button>').join('');
  mostrar('album','<div class="trLinha">MURAL '+num(i)+'　 /　 '+d.bairro+'</div><h2>'+p.nome+'</h2>'+
   '<div class="trOnde">'+d.via+'　·　'+Math.round(rota(player,d).dist)+' m</div>'+
   '<p>'+(ok?'Você ganhou esta pintura. Pode usá-la agora ou voltar à cena para treinar.':'Vá até a obra e fotografe um detalhe. Acerte os dois desafios para ganhar esta pintura para o carro.')+'</p>'+
   '<div id="tr51Fotos">'+fotos+'</div><div class="trTema">'+p.tema+(ok?'　·　✓ Concluído':'　·　Treino E1')+'</div>'+
   '<div class="trAcoes">'+bot('Ir',alcanca(i)?(parado()?'Fotografar':'Voltar para frear'):dest===i?'Seguir rota':'Marcar no GPS','trPrim')+
   (ok?bot('Usar','Aplicar no carro'):'')+(dest>=0?bot('Parar','Cancelar GPS'):'')+'</div>');
  [...g('Fotos').children].forEach((b,j)=>b.onclick=()=>{album(j);g('Fotos').children[j].focus({preventScroll:true})});
  g('Ir').onclick=()=>{
   if(alcanca(i)){if(!parado()){sair();aviso('Pare o carro para mirar.');return}mirar();return}
   cancelar();dest=i;assisted=false;sair();aviso('Siga o GPS · Pare junto ao mural e use E ou toque para mirar.')
  };
  if(g('Parar'))g('Parar').onclick=()=>{cancelar();sair()};
  if(ok)g('Usar').onclick=aplicar
 }
 function miraCerta(){
  const d=locais[f.i];
  return Math.hypot(f.u-d.alvo[0],(f.v-d.alvo[1])/1.5)<=d.raio
 }
 function mover(u,v){
  f.u=clamp(u,.035,.965);f.v=clamp(v,.05,.95);
  g('Foco').style.left=f.u*100+'%';g('Foco').style.top=f.v*100+'%';
  const ok=miraCerta();g('Lente').classList.toggle('fixa',ok);
  g('Estado').textContent=ok?'Foco certo · Fotografe agora':'Toque no detalhe ou mova a mira com as setas.'
 }
 function mirar(){
  f.fotografando=true;
  const d=locais[f.i];
  mostrar('mira','<div class="trLinha">FOTOGRAFIA　 /　 '+d.bairro+'</div><h2>'+pistas51[f.i].nome+'</h2><p>'+d.pista+'</p>'+
   '<div id="tr51Estado" role="status"></div><div class="trAcoes">'+bot('Foto',icon('camera')+' Fotografar','trPrim')+bot('Voltar','Álbum')+'</div>');
  const b=g('Lente');
  function ajustar(e){
   const r=b.getBoundingClientRect();mover((e.clientX-r.left)/r.width,(e.clientY-r.top)/r.height)
  }
  b.onpointerdown=e=>{b.setPointerCapture(e.pointerId);ajustar(e)};
  b.onpointermove=e=>{if(b.hasPointerCapture(e.pointerId))ajustar(e)};
  b.onclick=e=>{if(!e.detail&&miraCerta())fotografar()};
  g('Foto').onclick=fotografar;g('Voltar').onclick=()=>album(f.i);mover(.5,.5)
 }
 function fotografar(){
  if(!miraCerta()){
   const [x,y]=locais[f.i].alvo,dx=x-f.u,dy=y-f.v;
   g('Estado').textContent='Ajuste a mira '+[Math.abs(dy)>.055?(dy<0?'para cima':'para baixo'):'',Math.abs(dx)>.05?(dx<0?'à esquerda':'à direita'):''].filter(Boolean).join(' e ')+'.';
   return
  }
  bip();questao(0);
  if(!matchMedia('(prefers-reduced-motion: reduce)').matches)g('Quadro').animate([{backgroundColor:'#fff9'},{backgroundColor:'#fff0'}],{duration:230})
 }
 function questao(k,resposta=-1){
  f.k=k;const p=pistas51[f.i],q=p.desafios[k],ok=resposta===q.certa;
  const opt=q.opcoes.map((s,j)=>bot('Opcao'+j,'<b>'+('ABCDE'[j])+'</b> '+s)).join('');
  const retorno='<div class="trRet '+(ok?'':'erro')+'"><strong>'+(ok?'Acertou':'Revise a ideia')+'　·　'+q.opcoes[q.certa]+'</strong>'+q.solucao+'</div>'+
   bot('Avancar',ok?(k?'Ver pintura':'Ir para o cálculo'):'Tentar de novo','trPrim');
  if(resposta>=0&&ok&&k===1){
   selos|=1<<f.i;
   try{localStorage.setItem(chave,JSON.stringify(selos));gravou=true}catch{gravou=false}
   if(dest===f.i)cancelar()
  }
  mostrar('prova','<div class="trLinha">TREINO E1　 /　 '+(k?'02　CÁLCULO':'01　CENA')+'</div><h3>'+p.tema+'</h3><p>'+q.texto+'</p>'+
    (resposta<0?'<div id="tr51Opcoes">'+opt+'</div>':retorno));
  if(resposta<0)q.opcoes.forEach((_,j)=>g('Opcao'+j).onclick=()=>{if(j===q.certa)bip();questao(k,j)});
  else g('Avancar').onclick=()=>ok?(k?premio():questao(1)):questao(k)
 }
 function premio(){
  const i=f.i,p=pistas51[i],fim=total()===4;
  mostrar('premio','<div class="trLinha">✓　'+(fim?'COLEÇÃO COMPLETA':'PINTURA LIBERADA')+'</div><h2>'+p.nome+'</h2>'+
   '<p>'+(fim?'As quatro obras estão na garagem.':'Você pode usar esta arte no carro ou escolher outra obra.')+(gravou?'':' Sem armazenamento. A coleção vale nesta sessão.')+'</p>'+
   '<div class="trAcoes">'+bot('Usar','Aplicar no carro','trPrim')+bot('Proxima',fim?'Ver álbum':'Próximo mural')+'</div>'+
   '<div class="trTema">Continuar no Plantão SOP-CE</div><div class="trAcoes">'+p.ids.map((id,j)=>bot('Ler'+j,id+' ↗')).join('')+'</div>');
  g('Usar').onclick=aplicar;g('Proxima').onclick=()=>album(fim?i:proxima());
  p.ids.forEach((id,j)=>g('Ler'+j).onclick=()=>{cancelar();sair();plantao.visitarAtlas(id,'questao')});bip(true)
 }
 function aplicar(){
  if(!ganhou(f.i))return;
  pilot.paint=36+f.i;pintar();guardarPiloto();sair();bip();
  if(!walking)garagem(false);else aviso('Pintura aplicada · Volte ao carro para ver.')
 }
 function tecla(e){
  const c=e.code;
  if(['PageDown','PageUp','Home','End'].includes(c)||f.fase!=='mira'&&['ArrowUp','ArrowDown'].includes(c)){
   e.preventDefault();const t=g('Texto'),n=.8*t.clientHeight;
   t.scrollTop+=({PageDown:n,PageUp:-n,Home:-t.scrollHeight,End:t.scrollHeight,ArrowUp:-35,ArrowDown:35})[c];return
  }
  if(c==='Tab'||(c==='Enter'||c==='Space')&&e.target instanceof HTMLButtonElement&&e.target!==g('Lente'))return;
  e.preventDefault();
  if(c==='Escape'||c==='F3'){if(!e.repeat)sair();return}
  if(f.fase==='mira'&&c.startsWith('Arrow')){
   const passo=.036;
   mover(f.u+passo*((c==='ArrowRight')-(c==='ArrowLeft')),f.v+passo*1.5*((c==='ArrowDown')-(c==='ArrowUp')));return
  }
  if(e.repeat)return;
  if(f.fase==='album'&&(c==='ArrowLeft'||c==='ArrowRight'))album((f.i+(c==='ArrowLeft'?3:1))%4);
  if(f.fase==='prova'&&/^Key[A-E]$/.test(c))g('Opcao'+('ABCDE'.indexOf(c.slice(-1))))?.click();
  if(c==='Enter'||c==='Space')(g('Foto')||g('Ir')||g('Avancar')||g('Usar'))?.click()
 }
 function quadro(now){
  const dt=clamp((now-last)/1000,0,.08);last=now;
  if(!f||document.hidden)return;
  const w=innerWidth,h=innerHeight,estatico=f.fase!=='album'||matchMedia('(prefers-reduced-motion: reduce)').matches;
  if(estatico&&!f.sujo&&f.w===w&&f.h===h&&arteRua51.image===f.imagem)return;
  if(camera.aspect!==w/h)resize();
  f.w=w;f.h=h;f.sujo=false;f.imagem=arteRua51.image;f.t+=dt;
  const d=locais[f.i],r=g('Quadro').getBoundingClientRect(),a=d.ang;
  const obliquo=f.fase==='album',ang=obliquo?.36+(estatico?0:.072*Math.sin(.47*f.t)):0;
  const dist=obliquo?d.l*1.15:d.l*.88;
  const centro=V(...d.centro);
  camera.position.copy(centro).add(V(dist*Math.sin(a+ang),obliquo?-d.l*.24:0,dist*Math.cos(a+ang)));
  camera.lookAt(centro);
  const px=Math.max(8,r.width*dist/d.l*(obliquo?.89:1));
  camera.near=.085;camera.zoom=1;camera.fov=360/PI*Math.atan(h/(2*px));
  camera.setViewOffset(w,h,w/2-r.left-r.width/2,h/2-r.top-r.height/2,w,h);
  camera.updateProjectionMatrix();camera.updateMatrixWorld();atualizarMundo(elapsed);opticaOrla.render()
 }
 return {get marcado(){return dest>=0},montar,destino,perto,chegada,sinal,convite,cancelar,abrir,ganhou,tecla,quadro,get ativa(){return !!f}}
})();
