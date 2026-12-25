'use strict';
// O álbum salva miniaturas locais. A exportação usa a imagem da câmera na resolução exibida.
const postalOrla=(()=>{
 const chave='orla-postais-1',temas=['Original','Prata','Âmbar','Polar'];
 const destinos=[
  {nome:'Máquina quente',dica:'Coloque o carro no centro da foto.',legenda:'O termômetro mede temperatura. A energia interna depende também da massa, do material e do estado do sistema.'},
  {nome:'Luzes do parque',x:2.55,z:-92,p:V(38,26.8,-92),dica:'Enquadre a roda-gigante do Parque das Marés.',legenda:'Girar a roda exige trabalho do motor. Atrito nos eixos e resistência elétrica convertem parte da energia fornecida em energia interna.'},
  {nome:'Sentinela da marina',x:2.55,z:-231,p:V(31,18,-231),dica:'Fotografe o farol aceso à noite. Use L na cidade.',legenda:'A luz do farol transporta energia por radiação. O feixe atravessa o ar sem depender do movimento de uma corrente de ar.'},
  {nome:'Clube dos Ventos',x:2.55,z:255,p:V(122,15,255),dica:'Enquadre o balão no cais do clube.',legenda:'Em um balão aberto de volume fixo, aquecer o ar a pressão constante reduz a densidade. Parte do ar sai e o conjunto fica mais leve.'}
 ];
 const album=new Array(4).fill(null),n=()=>album.filter(Boolean).length;
 try{
  const arr=JSON.parse(localStorage.getItem(chave));
  if(Array.isArray(arr))for(let i=0;i<4;i++){
   const a=arr[i];if(a&&typeof a.jpg==='string'&&a.jpg.startsWith('data:image/jpeg;base64,')&&a.jpg.length<600000&&Number.isFinite(a.celsius))album[i]={jpg:a.jpg,celsius:a.celsius}
  }
 }catch{}
 let f=null,antes=null,arrasto=null,guiado=-1,atualizar=true,salvou=true;
 const livreAgora=()=>!intro&&!showroom&&!race&&!vooLivre.ativo&&!rastro.ativo&&!festival.ativo&&!resgate.ativo;
 const proximo=i=>i>0&&player.x>=-9&&player.x<=14&&Math.abs(player.z-destinos[i].z)<=34;
 const lugar=()=>destinos.findIndex((_,i)=>proximo(i));
 const destino=()=>guiado>0&&livreAgora()?destinos[guiado]:null;
 function guardar(){
  try{localStorage.setItem(chave,JSON.stringify(album));salvou=true}catch{salvou=false}
 }
 function sincronizar(){
  for(const k of ['dis','ev','fov','foco','desfoque'])$(k+'Foto').value=f[k];
  $('lenteFoto').textContent=f.fov+'°';$('filtroFoto').textContent=temas[f.estilo];
  $('posarFoto').textContent=f.alvo>0?(walking?'Personagem':'Meu veículo'):lugar()>0?'Enquadrar ponto':'Enquadrar';
  atualizar=true
 }
 function padrao(){
  const r=camera.aspect;
  f={az:player.yaw-.64,el:.127,dis:walking?5:8.2,ev:0,estilo:0,desfoque:0,foco:walking?5:8.2,fov:r<1?68:48,alvo:-1};
  sincronizar()
 }
 function aproximar(){
  const i=lugar();
  if(i<0)return padrao();
  const v=destinos[i].p;
  f.az=Math.atan2(player.x-v.x,player.z-v.z);f.dis=15;f.el=1.15;
  f.fov=i===3?(camera.aspect<1?45:27):i===2?(camera.aspect<1?67:58):(camera.aspect<1?79:68);f.alvo=i;f.foco=Math.hypot(player.x-v.x,player.z-v.z)+6;
  sincronizar()
 }
 function escolher(){
  const i=lugar();
  if(i>0){
   const p=destinos[i].p.clone();
   if(p.clone().applyMatrix4(camera.matrixWorldInverse).z<0){
    p.project(camera);
    if((i!==3||portoAereo.balaoVisivel)&&Math.abs(p.x)<.53&&Math.abs(p.y)<.58)return i===2&&!noite?-2:i
   }
  }
  if(!walking){
   const p=V(player.x,.88,player.z);
   if(p.clone().applyMatrix4(camera.matrixWorldInverse).z<0){
    p.project(camera);if(Math.abs(p.x)<.71&&Math.abs(p.y)<.67)return 0
   }
  }
  return -1
 }
 function instruir(){
  const i=escolher(),j=lugar();
  $('alvoFoto').textContent=i>=0?destinos[i].nome:i===-2?'O farol está apagado':'Câmera livre';
  $('dicaFoto').textContent=i===-2?'Volte à cidade e ative a noite com L.':j>0&&j!==i?'Aqui perto · '+destinos[j].nome+'  /  Enquadrar ponto':i>=0?(album[i]?'Já no álbum · fotografe para atualizar.':'Fotografe para guardar no álbum.'):'Arraste para girar. Escolha um destino no álbum.'
 }
 function quadro(){
  if(!f||panel.open||!atualizar)return;
  atualizar=false;
  const x=player.x,z=player.z,y=walking?1.1+(rastro.altura(x,z)||0):.86;
  let h=Math.max(.36,y+f.dis*Math.sin(f.el)),r=f.dis*Math.cos(f.el);
  // Mantém a câmera deste lado das fachadas mesmo se o alvo estiver bem perto.
  const dx=Math.sin(f.az),dz=Math.cos(f.az);
  for(const o of borders){
   let a=-Infinity,b=Infinity;
   for(const [p,v,c,k] of [[x,dx,o.x,o.w+.35],[z,dz,o.z,o.d+.35]]){
    if(Math.abs(v)<1e-7){if(Math.abs(p-c)>k){a=Infinity;break}continue}
    const s1=(c-k-p)/v,s2=(c+k-p)/v;a=Math.max(a,Math.min(s1,s2));b=Math.min(b,Math.max(s1,s2))
   }
   if(a>0&&a<=b&&a<r){r=Math.max(1.65,a-.25);h=Math.max(2.7,h)}
  }
  camera.position.set(x+dx*r,h,z+dz*r);
  camera.fov=f.fov;camera.updateProjectionMatrix();
  camera.lookAt(f.alvo>0?destinos[f.alvo].p:V(x,y,z));camera.updateMatrixWorld();
  sky.position.copy(camera.position);arquiteturaOrla.atualizar(elapsed);coqueirosOrla.atualizar(elapsed);vidaCosta.atualizar(elapsed);portoAereo.atualizar(elapsed);climaOrla.atualizar(0,elapsed);
  opticaOrla.render(f);instruir()
 }
 function iniciar(){
  if(!livreAgora()||paused||f)return;
  fecharCena();limpar();silenciar();paused=true;arrasto=null;
  antes={pos:camera.position.clone(),rot:camera.quaternion.clone(),fov:camera.fov,sky:sky.position.clone(),
   avatar:avatar.root.visible,zona:zona.visible,setas:arrows.map(a=>a.visible),vidro:$('glass').hidden,origin:document.activeElement};
  cabineOrla.atualizar(false,0);
  zona.visible=false;arrows.forEach(a=>a.visible=false);
  avatar.root.visible=walking;$('glass').hidden=true;
  $('foto').hidden=false;document.body.classList.add('fotoAberta');$('hud').inert=true;
  $('linhasFoto').hidden=$('ajusteFoto').hidden=true;$('gradeFoto').classList.remove('ligado');
  $('filtroFoto').hidden=!opticaOrla.disponivel;
  for(const id of ['evFoto','desfoqueFoto','focoFoto'])$(id).parentElement.hidden=!opticaOrla.disponivel;
  padrao();if(proximo(guiado))aproximar();
  $('capturarFoto').focus({preventScroll:true});quadro()
 }
 function fecharPainel(){
  if(panel.open)panel.close();limpar();atualizar=true;
  if(f)$('capturarFoto').focus({preventScroll:true})
 }
 function sair(){
  if(!f)return;
  fecharPainel();const a=antes;f=null;antes=null;arrasto=null;
  $('foto').hidden=true;document.body.classList.remove('fotoAberta');$('hud').inert=false;
  sky.position.copy(a.sky);camera.position.copy(a.pos);camera.quaternion.copy(a.rot);
  camera.fov=a.fov;camera.updateProjectionMatrix();camera.updateMatrixWorld();
  zona.visible=a.zona;arrows.forEach((o,i)=>o.visible=a.setas[i]);avatar.root.visible=a.avatar;
  if(mode===3&&!walking)cabineOrla.atualizar(true,0);$('glass').hidden=a.vidro;
  if(a.origin?.isConnected)a.origin.focus({preventScroll:true});
  paused=false;limpar();last=performance.now();lastHud=-1;hud()
 }
 function legenda(i,dado){
  if(i<0)return 'Imagem livre · salve o JPEG para ficar com esta foto.';
  const tc=dado.celsius.toFixed(2).replace('.',',');
  return (i===0?'Fluido do motor a '+tc+' °C. Para obter a temperatura absoluta, some 273,15. Resultado aproximado de '+(Number(dado.celsius.toFixed(2))+273.15).toFixed(2).replace('.',',')+' K. ':'')+destinos[i].legenda
 }
 function dialogo(titulo,corpo){
  arrasto=null;abrir('Postais de Costa Clara  /  '+n()+' de 4',titulo,corpo,'postalDialog');
  $('close').onclick=fecharPainel
 }
 function capturar(){
  if(!f||panel.open)return;
  atualizar=true;quadro();
  const i=escolher(),tela=$('city'),imagem=tela.toDataURL('image/jpeg',.95);
  const novo=i>=0&&!album[i],dados={celsius:player.t};
  if(i>=0){
   const mini=document.createElement('canvas'),k=Math.min(1,630/Math.max(tela.width,tela.height));
   mini.width=Math.round(tela.width*k);mini.height=Math.round(tela.height*k);
   mini.getContext('2d').drawImage(tela,0,0,mini.width,mini.height);
   dados.jpg=mini.toDataURL('image/jpeg',.81);album[i]=dados;guardar();
   if(guiado===i)guiado=-1;
  }
  dialogo(i>=0?destinos[i].nome:'Câmera livre',
   '<img id="revelada" alt="Fotografia da cidade"><p class="registro">'+(novo?'Novo postal. ':'')+legenda(i,dados)+'</p>'+
   (novo&&n()===4?'<strong class="filmAward">Coleção completa · Filtro Polar liberado</strong>':'')+
   (!salvou?'<p>Sem espaço no navegador. Salve o JPEG para manter esta foto.</p>':'')+
   '<div class="row"><button id="outFoto" class="secondary">Cidade</button><button class="secondary" id="maisFoto">Álbum</button><a id="salvaFoto" class="primary">Salvar JPEG</a></div>');
  $('salvaFoto').href=$('revelada').src=imagem;
  $('salvaFoto').download='Orla-Costa-Clara-'+Date.now()+'.jpg';
  $('outFoto').onclick=sair;$('maisFoto').onclick=galeria;
 }
 function galeria(){
  dialogo('Álbum da orla','<p>'+(n()<4?'Complete os quatro postais para liberar o filtro Polar.':'Coleção completa. Filtro Polar liberado.')+(!opticaOrla.disponivel?' Filtros exigem WebGL 2 e o efeito cinema. Verifique as opções de pausa.':'')+' A câmera reconhece a posição e o enquadramento. A foto guardada é uma miniatura.</p>'+(guiado>0?'<button class="secondary" id="stopPostal">Cancelar rota de fotos</button>':'')+'<div id="folhas">'+
  destinos.map((d,i)=>'<article class="'+(album[i]?'comFoto':'')+'"><div class="folha">'+(album[i]?'<img alt="Postal '+d.nome+'">':icon('camera'))+'</div><strong>'+d.nome+'</strong><p>'+(album[i]?legenda(i,album[i]):d.dica)+'</p><button class="secondary" id="mapFoto'+i+'">'+(i===0?walking?'Voltar à rua':'Enquadrar carro':proximo(i)?'Enquadrar ponto':guiado===i?'Cancelar rota':'Traçar rota')+'</button></article>').join('')+'</div>');
  if($('stopPostal'))$('stopPostal').onclick=()=>{cancelarRota();galeria()};
  destinos.forEach((d,i)=>{
   if(album[i])$('folhas').children[i].querySelector('img').src=album[i].jpg;
   $('mapFoto'+i).onclick=()=>{
    if(i===0){if(walking){sair();aviso('Entre no carro com F para o primeiro postal.');return}fecharPainel();padrao();return}
    if(proximo(i)){fecharPainel();aproximar();return}
    if(plantao.temRota)novaRota(active);guiado=guiado===i?-1:i;sair();$('notice').hidden=true;
   }
  });
 }
 function hud(){
  const d=destino();$('postais').hidden=!livreAgora();
  const chegou=d&&proximo(guiado);
  document.body.classList.toggle('postalGPS',!!d);
  $('guiarFoto').hidden=!d;
  if(d){
   $('guiarFoto').textContent=d.nome+'  ·  '+(chegou?'Fotografar [O]':Math.ceil(D(player,d))+' m  ×');
   if(chegou)$('routeHint').hidden=true;
  }
 }
 $('guiarFoto').onclick=()=>{if(proximo(guiado))iniciar();else{guiado=-1;hud();aviso('Rota de fotos encerrada')}};
 $('postais').onclick=iniciar;
 $('albumFoto').onclick=galeria;$('sairFoto').onclick=sair;$('capturarFoto').onclick=capturar;
 $('configFoto').onclick=()=>{$('ajusteFoto').hidden=!$('ajusteFoto').hidden};
 $('gradeFoto').onclick=()=>{$('linhasFoto').hidden=!$('linhasFoto').hidden;$('gradeFoto').classList.toggle('ligado',!$('linhasFoto').hidden)};
 $('posarFoto').onclick=()=>f.alvo>0?padrao():aproximar();
 $('filtroFoto').onclick=()=>{f.estilo=(f.estilo+1)%(n()===4?4:3);sincronizar()};
 $('lenteFoto').onclick=()=>{f.fov=[36,48,65,83].find(x=>x>f.fov)||36;sincronizar()};
 for(const k of ['dis','ev','fov','foco','desfoque'])$(k+'Foto').oninput=e=>{f[k]=Number(e.target.value);sincronizar()};
 const pan=$('panFoto');
 pan.onpointerdown=e=>{pan.setPointerCapture(e.pointerId);arrasto={x:e.clientX,y:e.clientY}};
 pan.onpointermove=e=>{
  if(!arrasto||!f)return;
  f.az-=(e.clientX-arrasto.x)*.008;f.el=clamp(f.el+(e.clientY-arrasto.y)*.005,-.13,1.3);
  arrasto.x=e.clientX;arrasto.y=e.clientY;atualizar=true
 };
 pan.onpointerup=pan.onpointercancel=pan.onlostpointercapture=()=>arrasto=null;
 pan.onwheel=e=>{e.preventDefault();f.fov=clamp(f.fov+Math.sign(e.deltaY)*3,24,86);sincronizar()};
 addEventListener('keydown',e=>{
  if(!f||panel.open||e.ctrlKey||e.altKey||e.metaKey)return;
  const k=e.code;
  if(e.target.tagName==='INPUT'&&k.startsWith('Arrow'))return;
  if(k==='Tab'||k==='Enter'||(k==='Space'&&e.target.tagName==='BUTTON'&&e.target.matches(':focus-visible')))return;
  e.preventDefault();
  if(k==='ArrowLeft'||k==='ArrowRight'){f.az+=k==='ArrowLeft'?.085:-.085;atualizar=true}
  if(k==='ArrowUp'||k==='ArrowDown'){f.el=clamp(f.el+(k==='ArrowUp'?.05:-.05),-.13,1.3);atualizar=true}
  if(e.repeat)return;
  if(k==='Space')capturar();
  if(k==='KeyR')padrao();
  if(k==='KeyE')aproximar();
  if(k==='KeyO'||k==='Escape'){e.stopImmediatePropagation();sair()}
 },true);
 addEventListener('resize',()=>{if(f)atualizar=true});
 function cancelarRota(){guiado=-1}
 return {get ativo(){return !!f},iniciar,quadro,hud,destino,cancelarRota};
})();

