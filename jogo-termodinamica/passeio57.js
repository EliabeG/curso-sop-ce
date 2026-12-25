'use strict';
// Visita 3D na própria cidade. Até a escolha de entrar, mantém o piloto,
// o carro e os registros da campanha no lugar.
const passeio57=(()=>{
 const el=id=>document.getElementById('p57'+id),painel=el(''),mapa=el('Lugar'),vista=el('Vista');
 const {sin,cos,PI,atan2,hypot}=Math;
 const lugares=[],rotulos={frente:'Fachada',jantar:'Cozinha',fogao:'Fogão · E1',sala:'Sala',quarto:'Quarto de casal',estudo:'Escritório',solteiro:'Quarto de solteiro',musica:'Sala de música',varanda:'Varanda',alto:'Vista do alto'};
 const rua=[
  ['Avenida à beira-mar','Orla de Costa Clara',[-7.2,1.55,130,-14,4,105,58]],
  ['Pátio do posto','Abastecimento e conveniência',[-355,2.04,194,-350,2.43,167,58]],
  ['Oficina da avenida','Boxes de manutenção',[-108,1.86,52,-134,2.11,50,58]],
  ['Lojas da praça','Comércio de bairro',[-165,2.12,196,-167,2.98,174,56]],
  ['Travessa do Cajueiro','Vilas de Costa Clara',[-244,3.4,-76,-250,.6,-40,54]],
  ['Vista aérea','Do cais à serra',[56,116,248,-208,0,7,58]]
 ];
 // O estúdio usa as malhas e os ossos do jogo. A cena separada preserva
 // o movimento dos pedestres, a posição do protagonista e o relógio da missão.
 const elenco63=['Técnico de campo','Engenheira','Pescador','Estudante','Guarda-vidas','Corredora',
   'Fotógrafo','Feirante','Mecânico','Visitante','Leitora','Atleta','Estagiária','Mochileiro',
   'Professora','Barista','Atendente'];
 const poses63={rosto:'Retrato',conjunto:'Corpo inteiro',passos:'Caminhada',corrida65:'Corrida'};
 let relogio63=0,tempo63=0,bancada63=null;
 function fundo63(escuro){
   const a=document.createElement('canvas');a.width=720;a.height=720;
   const ctx=a.getContext('2d'),r=ctx.createRadialGradient(302,266,15,360,295,541);
   const tons=escuro?['#355369','#1e313f','#08131f']:['#b2babc','#74818a','#283b49'];
   r.addColorStop(0,tons[0]);r.addColorStop(.53,tons[1]);r.addColorStop(1,tons[2]);
   ctx.fillStyle=r;ctx.fillRect(0,0,720,720);
   const tex=new T.CanvasTexture(a);tex.colorSpace=T.SRGBColorSpace;return tex
 }
 function montar63(){
   const palco=new T.Scene(),cam=new T.PerspectiveCamera(33,1,.027,18);
   function sol(x,y,z,c,n){const l=new T.DirectionalLight(c,n);l.position.set(x,y,z);palco.add(l);return l}
   const principal=sol(3.22,3.2,-4.57,0xffe5cf,2.35),recorte=sol(-3.25,2.7,1.62,0xffe2bf,2.93);
   const ceu=new T.HemisphereLight(0xe5f1ff,0xfadbbf,1.5);palco.add(ceu);

   // Ciclorama físico. O piso acompanha o plano de apoio das solas e
   // se curva até o fundo sem uma quina no horizonte atrás dos braços.
   const caminho=[[-12,0],[-1.6,0],[0,0],[1.1,0]];
   for(let i=1;i<=36;i++)caminho.push([1.1+1.86*sin(PI*i/72),1.86-1.86*cos(PI*i/72)]);
   caminho.push([2.96,2.7],[2.96,4],[2.96,8]);
   const pos=[],cor=[],ind=[],tinta=new T.Color();
   for(let j=0;j<caminho.length;j++){
      const [z,y]=caminho[j];
      for(let k=0;k<=50;k++){
         const x=(k-25)*.36;
         pos.push(x,y-.00035,z);
         const fita=.67+.33*Math.exp(-.22*x*x);
         tinta.setHex(0xacb6c0).lerp(new T.Color(0x536277),Math.min(1,y/3)).multiplyScalar(fita);
         tinta.toArray(cor,cor.length);
         const i=j*51+k;if(j&&k)ind.push(i-52,i-1,i,i-52,i,i-51)
      }
   }
   const pano=new T.BufferGeometry();
   pano.setAttribute('position',new T.Float32BufferAttribute(pos,3));
   pano.setAttribute('color',new T.Float32BufferAttribute(cor,3));
   pano.setIndex(ind);pano.computeVertexNormals();
   const base=new T.Mesh(pano,new T.MeshStandardMaterial({vertexColors:true,roughness:1}));
   base.receiveShadow=true;palco.add(base);
   principal.position.set(2.72,4.07,-3.45);
   principal.target.position.y=.93;palco.add(principal.target);
   principal.castShadow=true;
   principal.shadow.mapSize.set(1024,1024);
   Object.assign(principal.shadow.camera,{left:-1.65,right:1.65,top:1.83,bottom:-1.83,near:2,far:10});
   principal.shadow.camera.updateProjectionMatrix();principal.shadow.bias=-.00018;principal.shadow.normalBias=.0067;
   const frontal=new T.DirectionalLight(0xffe7cf,.24);frontal.position.set(-1,2,-3);palco.add(frontal);
   return {palco,principal,recorte,ceu,cam,base,fundos:[fundo63(false),fundo63(true)]}
 }
 function modelo63(){
   const id=atual.pessoa63-1;
   if(id===-1)return protagonistaOrla();
   if(id<8)return elenco45.criar(id);
   // Nos outros oito moldes, a mesma combinação de materiais é conservada em cada visita.
   return pessoas58.criar({id,j:id,cores:[
      [0x865037,0xba7c5a,0x6c422c,0xbc6e46,0x93482e,0x894931,0xbe8457,0xb57654][id-8],
      [0x24201c,0x553229,0x2b2120,0x211a1b][id%4],
      [0x116976,0xf5dabe,0x9cc545,0x4d96b7,0xae673d,0x796493,0xf7ead7,0x394756][id-8],
      [0x273746,0x5b514a,0x3b5c74,0x2a303d][id%4],
      [0xda6942,0x72cebf,0x41756a,0xe4a646][id%4]
   ]})
 }
 function mostrar63(){
   const agora=performance.now(),intervalo=agora-tempo63;
   const quieto=typeof movimentoSuave!=='undefined'&&movimentoSuave.matches;
   if(!sujo&&(quieto||intervalo<(typeof eco!=='undefined'&&eco?49:32)))return true;
   const tempo=quieto?1.26:(relogio63+=clamp(intervalo,0,90)*.001);
   tempo63=agora;sujo=false;
   const {palco,cam,base,fundos,principal,recorte,ceu}=bancada63??=montar63();
   const figura=atual.figura63??=modelo63(),corpo=figura.root;
   if(corpo.parent!==palco){
      bancada63.ultimo?.removeFromParent();
      palco.add(corpo);bancada63.ultimo=corpo;
   }
   const heroi=atual.pessoa63===0,retrato=vista.value==='rosto',corrida=vista.value==='corrida65',passos=corrida||vista.value==='passos';
   corpo.visible=true;corpo.rotation.y=.11+giro;
   const relogio=tempo+1.17,ritmo=corrida?(heroi?5.15:3.33):passos?1.38:0;
   figura.animate(passos?relogio*ritmo*(heroi?3:corrida?3.94:4.7):0,ritmo,
      {dist2:0,relogio,tempo:relogio,eco:false,leve:quieto,corredor:corrida,imediato65:true});
   palco.background=fundos[Number(!!noite)];base.visible=true;
   principal.intensity=noite?1.18:2.38;recorte.intensity=noite?4.07:2.87;
   ceu.intensity=noite?.786:1.53;recorte.color.setHex(noite?0x82d7ff:0xffe7c8);
   base.material.color.setHex(noite?0x415379:0xdfebf7);
   const h=corpo.scale.y,horiz=innerWidth>=innerHeight,ratio=innerWidth/innerHeight;
   const foco=retrato?(heroi?1.651:1.601*h):.896*h;
   const util65=Math.max(.48,Math.min(.81,painel.querySelector('footer').getBoundingClientRect().top/innerHeight));
   const tamanho=(retrato?(heroi?.549:.537):((corrida?3.07:passos?2.93:2.765)*Math.max(1,.695/(util65-.092))))*
     Math.max(1,(retrato?.715:corrida?.62:.48)/ratio)*(horiz?1:1.109);
   const alfa=clamp(inclinacao+.055,-.414,.619);
   const d=tamanho/(2*Math.tan(30*PI/360));
   cam.aspect=ratio;cam.fov=clamp(30+zoom*.49,18,47);
   const y=foco-(retrato?(horiz?.046:.075):Math.max(.044,(.909-util65)*.5)+(horiz?0:.017))*tamanho;
   cam.position.set(0,y+sin(alfa)*d,-cos(alfa)*d);cam.lookAt(0,y,0);cam.updateProjectionMatrix();
   renderer.render(palco,cam);return true
 }
 let atual=null,ativo=false,salva=null,anterior=false,pose=null,giro=0,inclinacao=0,zoom=0,arrasto=null,sujo=true;
 const modoMoradia=()=>!!(atual.c||atual.a);
 const op=(p,t,id)=>{const o=document.createElement('option');o.value=id;o.textContent=t;p.appendChild(o)};
 function grupo(nome,dados){
    const g=document.createElement('optgroup');g.label=nome;mapa.appendChild(g);
    for(const v of dados){
       op(g,v.titulo,lugares.length);lugares.push(v)
    }
 }
 function catalogo(){
    if(lugares.length)return;
    const casas=distritos56.casas.map(l=>({titulo:l.c.nome,sub:l.c.rua,c:l.c,l}));
    const torres=torres56.apartamentos().map((a,i)=>({titulo:a.nome||'Edifício '+(i+1),sub:(a.rua||'Costa Clara')+' · '+(a.numero||i+1),a}));
    const destaque=torres.find(t=>t.a.x===-133&&t.a.z===133)||torres[0];
    grupo('Roteiro pela cidade',[
       {...casas[1],inicial:'jantar'},
       {...casas[1],inicial:'frente',titulo:'Sobrado · '+casas[1].sub},
       {...casas[85],inicial:'frente'},
       {...destaque,inicial:'varanda',titulo:'Varanda · '+destaque.titulo},
       ...rua.map(([titulo,sub,pose])=>({titulo,sub,pose}))
    ]);
    grupo('Casas e sobrados',casas);grupo('Apartamentos',torres);
    grupo('Personagens',elenco63.map((titulo,pessoa63)=>({titulo,pessoa63,sub:'Personagens · arraste para girar'})));
    mapa.insertBefore(mapa.lastElementChild,mapa.children[1])
 }
 function olhar(){
    const v=vista.value;
    giro=inclinacao=zoom=0;sujo=true;
    if(atual.pessoa63!=null){
       relogio63=0;tempo63=performance.now();
       el('Plano').textContent=poses63[v];return
    }
    if(atual.pose){pose=atual.pose;return}
    const c=atual.c||distritos56.apartamento.c,Z=c.d/2,X=c.w/2,p=c.pisos[0],s=p.mir;
    const local=(x,y,z,a,b,d,f)=>{
       const q=malha56.global(c,x,z),r=malha56.global(c,a,d);
       return [q.x,c.cota+y,q.z,r.x,c.cota+b,r.z,f]
    };
    const mov=id=>p.mobilia.find(o=>o.id===id);
    el('Entrar').textContent=v==='fogao'?'Ir ao fogão':'Explorar a pé';
    if(v==='fogao'){
       const b=cozinha59.bancada(atual.l||distritos56.apartamento),o=mov('fogao');
       const s=b?.lado??1,desl=malha56.giro(o.yaw,s*.74,1.574);
       const centro=malha56.giro(o.yaw,s*.286,.043);
       pose=local(o.x+desl.x,1.598,o.z+desl.z,o.x+centro.x,.984,o.z+centro.z,59)
    }else if(v==='frente'){
       const rec=atual.l.recuo;
       const sinal=atual.l.autos[0]?.x<0?1:-1;
       pose=local(sinal*Math.min(2.8,rec*.38),1.625,Z+Math.max(rec+2.16,X*1.404),0,c.andar>1?2.64:1.615,Z-.5,rec<5.5?67:54)
    }else if(v==='quarto'){
       const o=mov('cama');
       const a=p.areas58.find(t=>t.uso==='casal');
       const r=a.transversal61;
       if(r){
          const u=a.w-.143,z=r.classe==='janela'?p.div-.162:-Z+.322;
          const f=Math.max(58,76-11.5*(a.w-3.358));
          pose=local(r.face+r.s*u,1.71,z,r.face+r.s,.71,o.z,f)
       }else pose=local(a.entrada,1.52,p.div-.334,o.x,.924,o.z,70)
    }else if(v==='estudo'||v==='musica'||v==='solteiro'){
       const a=p.areas58.find(t=>t.uso===v);
       pose=local(a.entrada,1.532,p.div-.327,a.u*s,.922,-Z+1.05,76)
    }else if(v==='jantar'){
       const [u,v,a,d]=p.olharJantar;
       pose=local(s*u,1.53,v,s*a,1.204,d,73)
    }else if(v==='sala'){
       const [u,v,a,d]=p.olharSala;
       pose=local(s*u,1.464,v,s*a,1.052,d,73)
    }else if(v==='alto'){
       pose=local(-6,10,Z+11,0,1,.5,54)
    }else{
       pose=c.apto?local(.12,1.568,Z-.41,-.3,1.174,Z+6,78):
         local(0,c.h+1.784,Z+.452,2,c.h+1.14,Z+8,77)
    }
    el('Plano').textContent=rotulos[v]||''
 }
 function escolher(i){
    const manter=atual&&lugares.indexOf(atual)>=10?vista.value:'';
    if(atual?.a)distritos56.abrir(null);
    const id=(i+lugares.length)%lugares.length;
    mapa.value=String(id);
    atual=lugares[id];if(atual.a)distritos56.abrir(atual.a);
    const casa=atual.c;
    el('Bairro').textContent=atual.sub;
    el('Ordem').textContent=String(mapa.selectedIndex+1).padStart(2,'0')+' / '+lugares.length;
    const v=modoMoradia();
    el('Planos').hidden=!v;
    el('Entrar').textContent=v?'Explorar a pé':'Jogar na cidade';
    vista.replaceChildren();
    if(atual.pessoa63!=null){
       el('Planos').hidden=false;
       for(const k of Object.keys(poses63))op(vista,poses63[k],k);
       vista.value=Object.hasOwn(poses63,manter)?manter:'rosto'
    }else if(v){
       const keys=casa?['frente','jantar','sala','quarto',...(casa.andar>1?['varanda']:[]),'alto']:['varanda','sala','jantar','quarto'];
       const andar=(casa||distritos56.apartamento.c).pisos[0];
       const outro=andar.areas58.find(a=>a.uso!=='casal'&&a.uso!=='banho');
       keys.splice(keys.indexOf('quarto')+1,0,outro.uso);
       keys.splice(keys.indexOf('jantar')+1,0,'fogao');
       for(const k of keys)op(vista,rotulos[k],k);
       // Comparar a mesma vista em dois endereços conserva a intenção da visita.
       // Se o segundo quarto mudou de função, mostrar o novo uso.
       const equivalente=['solteiro','musica','estudo'].includes(manter)?outro.uso:manter;
       vista.value=atual.inicial||(id>=10&&keys.includes(equivalente)?equivalente:keys[0]);
       const area=Math.round(andar.w*andar.d*(casa?.andar||1));
       const tipo=casa?(casa.andar>1?'Sobrado':'Casa'):'Apartamento';
       el('Bairro').textContent=atual.sub+' · '+tipo+' de '+area+' m² · '+rotulos[outro.uso]
    }
    olhar()
 }
 function luz(){
    el('Luz').textContent=noite?'Ver de dia':'Ver à noite';
    el('Luz').setAttribute('aria-pressed',String(noite));sujo=true
 }
 function abrir(){
    if(ativo||!intro||paused||showroom)return;
    catalogo();anterior=noite;ativo=true;paused=true;
    salva={pos:camera.position.clone(),rot:camera.rotation.clone(),fov:camera.fov,aspect:camera.aspect};
    limpar();$('home').hidden=true;painel.hidden=false;luz();escolher(0);
    painel.focus({preventScroll:true});
    Promise.all([materiais56.pronto(),marcenaria56.pronto,matrizGT56.pronto,anatomia63.pronto,uniformes64.pronto]).then(()=>{sujo=true})
 }
 function sair(jogar){
    if(!ativo)return;
    const a=atual.a,c=atual.c,l=atual.l;
    if(a)distritos56.abrir(null);
    atual=null;ativo=false;arrasto=null;paused=false;painel.hidden=true;
    if(noite!==anterior)mudarLuz();
    camera.position.copy(salva.pos);camera.rotation.copy(salva.rot);camera.fov=salva.aspect===camera.aspect?salva.fov:(camera.aspect<1?72:57);camera.updateProjectionMatrix();
    limpar();last=performance.now();
    if(!jogar){$('home').hidden=false;el('Abrir').focus({preventScroll:true});return}
    iniciar();
    if(c||a){
       if(!walking)parked={x:player.x,z:player.z,yaw:player.yaw};
       circulacao56.sair();if(!walking)mode=0;walking=true;
       if(c){
          Object.assign(player,malha56.global(c,0,c.d*.5-.885));
          player.yaw=c.ang;circulacao56.atualizar(player.x,player.z)
       }else{
          Object.assign(player,a.porta);player.yaw=a.face>0?0:PI;
          circulacao56.elevador(player,a)
       }
       const b=vista.value==='fogao'?cozinha59.bancada(a?distritos56.apartamento:l):null;
       if(b&&circulacao56.livre(b.x,b.z)){
          player.x=b.x;player.z=b.z;player.yaw=b.yaw;
          circulacao56.atualizar(b.x,b.z)
       }
       recentrar();icons();hud();
       aviso(cozinha59.perto()?'E para treinar no fogão · F para voltar ao carro':a?'E para descer · F para voltar ao carro':'Explore a casa · F para voltar ao carro')
    }
 }
 function quadro(){
    if(!ativo)return false;
    if(camera.aspect!==innerWidth/innerHeight){resize();sujo=true}
    if(atual.pessoa63!=null)return mostrar63();
    if(!sujo)return true;
    sujo=false;
    // Só o passeio usa as fotografias calculadas para o mobiliário.
    // Nenhum modo do jogador, elevador ou câmera do veículo é modificado.
    const espaco=vista.value;
    const c=atual.c||atual.a&&distritos56.apartamento?.c;
    const medidas=c&&lentes60[c.id];
    if(medidas&&(espaco==='sala'||espaco==='jantar')&&camera.aspect>=1){
       const k=(espaco==='jantar'?2:0)+(camera.aspect<1.635?1:0);
       const [u,h,v,yaw,pitch,horizontal,vertical]=medidas[k],p=malha56.global(c,u,v);
       const abertura=360/PI*Math.atan(Math.max(horizontal/camera.aspect,vertical)/.94);
       camera.fov=clamp(Math.max(59,abertura)+zoom,32,93);
       camera.position.set(p.x,c.cota+h,p.z);
       camera.rotation.set(pitch+inclinacao,c.ang+yaw+giro,0,'YXZ');
       camera.updateProjectionMatrix();camera.updateMatrixWorld();
       atualizarMundo(elapsed);opticaOrla.render();
       return true
    }
    const [x,y,z,a,b,d,f]=pose;
    camera.fov=clamp(f+zoom+Math.max(0,1.36-camera.aspect)*22,32,93);
    camera.position.set(x,y,z);camera.rotation.order='YXZ';
    camera.rotation.set(atan2(b-y,hypot(x-a,z-d))+inclinacao,atan2(x-a,z-d)+giro,0);
    camera.updateProjectionMatrix();camera.updateMatrixWorld();
    atualizarMundo(elapsed);opticaOrla.render();
    return true
 }
 // O resize geral recalcula a projeção antes do quadro. Redesenhar mesmo
 // quando a razão de aspecto já coincidir com a da janela.
 window.addEventListener('resize',()=>{if(ativo)sujo=true});
 el('Abrir').onclick=abrir;
 el('Fechar').onclick=()=>sair(false);el('Entrar').onclick=()=>sair(true);
 mapa.onchange=()=>escolher(+mapa.value);vista.onchange=olhar;
 function percorrer63(delta){escolher(+mapa.options[(mapa.selectedIndex+delta+lugares.length)%lugares.length].value)}
 el('Mais').onclick=()=>percorrer63(1);el('Menos').onclick=()=>percorrer63(-1);
 el('Luz').onclick=()=>{mudarLuz();luz()};
 el('Centro').onclick=olhar;
 const lente=el('Giro');
 lente.onpointerdown=e=>{lente.setPointerCapture(e.pointerId);arrasto=[e.clientX,e.clientY,giro,inclinacao]};
 lente.onpointermove=e=>{
    if(!arrasto)return;
    giro=arrasto[2]+(e.clientX-arrasto[0])*(atual.pessoa63==null?.005:.008);
    inclinacao=clamp(arrasto[3]+(e.clientY-arrasto[1])*.004,-1.1,1.1);
    sujo=true
 };
 lente.onlostpointercapture=lente.onpointercancel=lente.onpointerup=()=>{arrasto=null};
 lente.onwheel=e=>{e.preventDefault();zoom=clamp(zoom+e.deltaY*.021,-32,19);sujo=true};
 window.addEventListener('keydown',e=>{
    if(!ativo||e.altKey||e.ctrlKey||e.metaKey)return;
    e.stopImmediatePropagation();
    if(e.target.tagName==='SELECT'&&e.code!=='Escape')return;
    if(e.code==='Escape')sair(false);
    else if(e.code==='ArrowRight')el('Mais').click();
    else if(e.code==='ArrowLeft')el('Menos').click();
    else if(e.code==='KeyL')el('Luz').click();
    else return;
    e.preventDefault()
 },true);
 return {quadro,get ativo(){return ativo}}
})();
