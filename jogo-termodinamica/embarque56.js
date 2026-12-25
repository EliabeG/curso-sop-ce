'use strict';
// Ícaro GT. Sistema local do automóvel, em metros, +Y para cima e −Z para a frente.
// O mesmo técnico a pé passa pelo vão. Na condução, o perfil escolhido acompanha o volante.
const embarque56=(()=>{
 const {quadril,tronco,cabeca,bolsa,termica,membros}=avatar.articulacao,raiz=avatar.root;
 const condutor=icaro56.condutor,longe=condutor.geometry;
 const reduz=matchMedia('(prefers-reduced-motion: reduce)');
 const duracao=2.82;
 let cena=null;
 const reduzir=(a,b,t)=>{const k=clamp((t-a)/(b-a),0,1);return k*k*(3-2*k)};
 // Cúbica monótona por trecho. Os pés ficam ancorados durante o apoio.
 function ler(lista,t,out){
  let i=0;
  while(i<lista.length-2&&t>lista[i+1][0])i++;
  const a=lista[i],b=lista[i+1],h=b[0]-a[0],u=clamp((t-a[0])/h,0,1);
  const l=lista[i-1],r=lista[i+2];
  for(let j=1;j<a.length;j++){
   const v=(b[j]-a[j])/h,p=l?(a[j]-l[j])/(a[0]-l[0]):0,q=r?(r[j]-b[j])/(r[0]-b[0]):0;
   const m=v*p>0?2*v*p/(v+p):0,n=v*q>0?2*v*q/(v+q):0;
   out[j-1]=mix(a[j],b[j],u*u*(3-2*u))+h*u*(1-u)*(m*(1-u)-n*u)
  }
 }
 // Tempo, centro da pelve, rumo, inclinação e torção do tronco, inclinação
 // lateral, flexão e rotação da cabeça, altura do pescoço em relação à pelve.
 const corpo=[
  [0,-1.78,.979,.23,0,-.026,0,0,.012,0,.617],
  [.064,-1.632,.947,.434,-.49,-.249,.117,-.019,-.094,-.221,.614],
  [.134,-1.465,.819,.518,-.724,-.647,.484,-.027,-.038,-.132,.601],
  [.2,-1.601,.819,.689,-.434,-.626,.531,.016,-.056,.128,.598],
  [.277,-1.694,.929,.665,-.073,-.166,-.166,-.012,-.13,-.217,.609],
  [.35,-1.444,.918,.301,.062,-.199,-.23,-.032,-.141,-.355,.608],
  [.423,-1.245,.859,.126,.361,-.318,-.19,-.061,-.164,-.29,.6],
  [.505,-1.044,.778,.078,.662,-.473,-.187,-.064,-.131,-.232,.589],
  [.582,-.825,.645,.012,.85,-.587,-.073,.019,-.111,-.24,.575],
  [.654,-.628,.548,-.014,.863,-.691,-.005,.116,-.079,-.313,.56],
  [.715,-.506,.505,-.01,.637,-.632,.337,.246,-.169,-.246,.529],
  [.775,-.421,.485,-.028,.319,-.472,.41,.405,-.173,-.171,.536],
  [.827,-.392,.484,-.048,.135,-.277,.409,.434,-.177,.095,.529],
  [.901,-.384,.476,-.068,.024,-.053,.151,.186,-.154,.181,.531],
  [1,-.384,.476,-.068,0,.222,0,0,-.202,0,.544]
 ];
 // Centro do tornozelo e ângulos do calçado. A sola fica 92 mm abaixo.
 const direita=[
  [0,-1.632,.092,.273,-.083,0],
  [.063,-1.632,.092,.273,-.083,0],
  [.092,-1.473,.157,.385,-.313,.143],
  [.124,-1.355,.092,.566,-.57,0],
  [.207,-1.355,.092,.566,-.57,0],
  [.243,-1.442,.153,.645,-.412,.115],
  [.28,-1.51,.092,.413,-.242,0],
  [.35,-1.51,.092,.413,-.242,0],
  [.397,-1.238,.347,.081,.021,.069],
  [.452,-.942,.462,-.196,-.115,.222],
  [.506,-.694,.449,-.391,-.18,.138],
  [.588,-.403,.362,-.519,-.145,.047],
  [.685,-.301,.341,-.788,-.142,.036],
  [.782,-.275,.336,-.792,-.068,0],
  [1,-.275,.336,-.792,-.068,0]
 ];
 const esquerda=[
  [0,-1.928,.092,.187,.083,0],
  [.03,-1.861,.144,.341,-.006,.06],
  [.059,-1.785,.092,.54,-.17,0],
  [.134,-1.785,.092,.54,-.17,0],
  [.177,-1.823,.147,.634,-.112,.081],
  [.223,-1.896,.092,.823,-.031,0],
  [.282,-1.896,.092,.823,-.031,0],
  [.322,-1.696,.141,.484,.095,.031],
  [.353,-1.493,.092,.163,.316,0],
  [.514,-1.493,.092,.163,.316,0],
  [.561,-1.378,.136,-.023,.334,.126],
  [.629,-1.235,.4,-.162,.328,.241],
  [.684,-1.004,.482,-.286,.247,.191],
  [.743,-.736,.462,-.36,.205,.103],
  [.797,-.54,.365,-.442,.161,.061],
  [.873,-.502,.336,-.775,.082,0],
  [1,-.502,.336,-.775,.082,0]
 ];
 // A mão direita aciona a maçaneta externa e passa sob o arco do teto.
 const maoD=[
  [0,-1.512,.812,.182,.258,0,-.106],[.066,-1.271,.824,.267,.292,-.187,.23],
  [.131,-1.063,.725,.154,.329,-.106,.17],[.237,-1.621,.793,.558,.51,-.327,.173],
  [.288,-1.311,.936,.375,.408,-.051,.66],[.351,-.981,1.163,-.052,.115,-.04,1.298],
  [.396,-.788,1.143,-.235,.05,-.04,1.45],[.526,-.788,1.143,-.235,.05,-.04,1.45],
  [.584,-.819,1.094,-.09,.325,.04,.78],[.646,-.522,.932,-.095,.892,.06,.533],
  [.732,-.272,.903,-.201,1.033,.11,.168],[.807,-.242,.904,-.372,.32,.23,-.41],
  [1,-.242,.904,-.372,.32,.23,-.41]
 ];
 const maoE=[
  [0,-2.048,.812,.182,.258,0,.106],[.123,-1.791,.744,.482,.178,-.17,-.146],
  [.229,-1.921,.723,.522,.422,.018,-.218],[.32,-1.791,.805,.295,.79,.048,-.12],
  [.417,-1.624,.759,-.151,.978,.145,-.192],[.526,-1.474,.712,-.341,.637,.164,-.22],
  [.61,-1.325,.703,-.409,.452,.235,-.241],[.747,-1.197,.72,-.416,.449,.35,-.36],
  [.839,-1.097,.661,-.401,.394,.273,-.336],[.916,-.789,.656,-.263,.351,-.034,-.18],
  [.956,-.613,.784,-.246,.628,-.164,.186],[1,-.524,.904,-.372,.32,-.23,.41]
 ];
 // Desvio do joelho direito sob o volante. Os dois fêmures medem 42 cm.
 const joelho=[
  [.5,0],[.525,.78],[.55,1.75],[.575,2.72],[.6,3.2],[.625,3],[.65,2.4],[.675,1.8],
  [.7,1.28],[.725,.94],[.75,.64],[.775,.43],[.8,.31],[.825,.16],[.85,.08],[.875,0]
 ];
 const baixo=V(0,-1,0),euler=new T.Euler(),batida=[],apoio=[],gesto=[],passagem=[];
 const anterior=V(),junta=V(),alvo=V(),plano=V(),v=V(),w=V(),puxador=V(),origem=V();
 const pelve=new T.Quaternion(),dorso=new T.Quaternion(),inv=new T.Quaternion(),giro=new T.Quaternion(),q=new T.Quaternion();
 const reserva=[raiz,quadril,tronco,cabeca,bolsa,termica,...raiz.children.filter(o=>o.isMesh)];
 for(const m of membros)reserva.push(m.braco,m.ante,m.mao,m.coxa,m.canela,m.pe);
 const guardar=()=>reserva.map(o=>[o,o.visible,o.position.clone(),o.quaternion.clone(),o.scale.clone()]);
 function repor(lista){
  for(const [o,vis,p,r,s] of lista){o.visible=vis;o.position.copy(p);o.quaternion.copy(r);o.scale.copy(s)}
 }
 function rodar(o,x,y,z){o.quaternion.setFromEuler(euler.set(x,y,z,'YXZ'))}
 // Duas hastes de comprimento fixo. O vetor de referência fixa o lado da dobra.
 function dobrar(a,b,p,l){
  const eixo=v.subVectors(b,a),d=clamp(eixo.length(),.03,2*l-.00005);
  eixo.normalize();b.copy(a).addScaledVector(eixo,d);
  p.addScaledVector(eixo,-p.dot(eixo));
  if(p.lengthSq()<1e-7)p.set(1,0,0).addScaledVector(eixo,-eixo.x);
  junta.copy(a).addScaledVector(eixo,d*.5).addScaledVector(p.normalize(),Math.sqrt(l*l-d*d*.25))
 }
 function pisar(m,t,piso,quadril){
  const {s,coxa,canela,pe,sombra}=m;
  ler(s<0?esquerda:direita,t,apoio);
  const rua=1-reduzir(s<0?.56:.35,s<0?.69:.46,t);
  // Alto do meio-fio. Durante a troca do apoio, recolher a canela
  // direita antes que a extremidade posterior da folha alcance a perna.
  const recuo=s>0?reduzir(.015,.135,piso)*reduzir(.203,.238,t)*(1-reduzir(.245,.282,t)):0;
  alvo.set(apoio[0]-.049*recuo,apoio[1]+piso*rua,apoio[2]+.095*recuo);
  anterior.copy(coxa.position).applyQuaternion(pelve).add(quadril.position);
  const rumo=batida[3]*(s<0?.86:.32),assento=reduzir(.62,.89,t);
  plano.set(-Math.sin(rumo)+s*(.11+.14*assento+(s<0?.18*reduzir(.73,.807,t)*(1-reduzir(.82,.854,t)):0)),.76*reduzir(.33,.63,t),-Math.cos(rumo));if(s>0){ler(joelho,t,passagem);plano.x+=passagem[0]}
  dobrar(anterior,alvo,plano,.42);
  inv.copy(pelve).invert();
  coxa.quaternion.setFromUnitVectors(baixo,w.subVectors(junta,anterior).normalize().applyQuaternion(inv));
  giro.copy(pelve).multiply(coxa.quaternion);inv.copy(giro).invert();
  canela.quaternion.setFromUnitVectors(baixo,w.subVectors(alvo,junta).normalize().applyQuaternion(inv));
  inv.copy(giro.multiply(canela.quaternion)).invert();
  pe.quaternion.copy(inv).multiply(q.setFromEuler(euler.set(apoio[4],apoio[3],0,'YXZ')));
  sombra.position.set(alvo.x,piso+.012,alvo.z-.066);
  sombra.visible=alvo.y<piso+.225&&rua>.95;
  sombra.scale.set(.415,.608,1)
 }
 function pegar(m,t,porta,quadril,tronco,cabine,perfil){
  const {s,braco,ante,mao}=m;
  ler(s<0?maoE:maoD,t,gesto);alvo.fromArray(gesto);
  const pega=s>0?reduzir(.098,.136,t)*(1-reduzir(.168,.24,t)):reduzir(.46,.556,t)*(1-reduzir(.917,.979,t));
  if(porta&&pega>0){
   // A posição de contato vem da peça já articulada, inclusive durante o fechamento.
   if(s>0)puxador.set(-1.052,.675,.155);
   else puxador.set(-.677,.681,-.35);
   puxador.sub(porta.position);
   porta.localToWorld(puxador);carro.worldToLocal(puxador);
   if(s<0)puxador.lerp(w.set(-.622,.671,-.241),reduzir(.782,.91,t));
   alvo.lerp(puxador,pega)
  }
  const dirigir=segurar74(m,t,cabine,perfil);
  braco.position.z=-.002;
  anterior.copy(braco.position).applyQuaternion(dorso).add(quadril.position);anterior.y+=tronco.position.y;
  const afastar=reduzir(.018,.105,t)*(1-reduzir(.51,.622,t));
  plano.set(s<0?-.51+1.72*reduzir(.78,.877,t)-1.012*reduzir(.93,.985,t):.56-1.25*afastar-.785*reduzir(.761,.909,t),-1,.451-.853*reduzir(.816,.903,t)).applyQuaternion(pelve);
  dobrar(anterior,alvo,plano,.314);
  inv.copy(dorso).invert();
  ante.position.subVectors(junta,quadril.position);ante.position.y-=tronco.position.y;ante.position.applyQuaternion(inv);
  mao.position.subVectors(alvo,quadril.position);mao.position.y-=tronco.position.y;mao.position.applyQuaternion(inv);
  braco.quaternion.setFromUnitVectors(baixo,v.subVectors(ante.position,braco.position).normalize());
  // Quando a mão sobe acima do cotovelo, escolher um referencial anterior
  // evita uma meia-volta de torção perto do eixo vertical.
  const flexao=s>0?1.27*reduzir(.264,.397,t)*(1-reduzir(.537,.643,t)):0;
  q.setFromEuler(euler.set(flexao,0,0));
  ante.quaternion.setFromUnitVectors(w.copy(baixo).applyQuaternion(q),v.subVectors(mao.position,ante.position).normalize()).multiply(q);
  mao.quaternion.copy(inv).multiply(q.setFromEuler(euler.set(gesto[3],gesto[4],gesto[5],'YXZ')))
  avatar.articulacao.orientarPunho64(m);
  if(dirigir)mao.quaternion.slerp(q.copy(inv).multiply(rotMao74),dirigir);
 }
 function posar(t,piso,porta,pose=avatar.articulacao,raiz=avatar.root){
  const {quadril,tronco,cabeca,bolsa,termica,membros}=pose;
  ler(corpo,t,batida);
  const [x,y,z,yaw,rx,ry,rz,hx,hy,pescoço]=batida;
  quadril.position.set(x,y+piso*(1-reduzir(.365,.656,t)),z);
  rodar(quadril,0,yaw,0);rodar(tronco,rx,ry,rz);
  rodar(cabeca,hx,hy,-rz*.56);cabeca.position.y=pescoço;tronco.position.y=-.018*reduzir(.56,.75,t);
  pelve.copy(quadril.quaternion);dorso.copy(pelve).multiply(tronco.quaternion);
  termica.visible=false;
  // A mochila deixa a linha do encosto enquanto o motorista baixa o tronco.
  const guardar=reduzir(.47,.632,t);
  bolsa.position.set(0,.275-.13*guardar,.172-.143*guardar);
  bolsa.rotation.x=.058+.11*guardar;bolsa.scale.z=1-.684*guardar;bolsa.visible=guardar<1&&!avatar.articulacao.uniforme64;
  for(const o of raiz.children)if(o.isMesh){
   o.visible=t<.596;o.position.set(x,piso+.011,z)
  }
  const perfil=(pose.m||pose.uniforme64)?.geometry.userData.inteiro67;
  for(const m of membros){pisar(m,t,piso,quadril);pegar(m,t,porta,quadril,tronco,pose.cabine,perfil)}
 }
 // O apoio acompanha um ponto material do aro, antes do cálculo inverso dos cotovelos.
 const centro74=V(-.383,.826,-.433),eixo74=V(0,0,1),x74=V(1,0,0),y74=V(0,1,0);
 const rotAro74=new T.Quaternion(),rotMao74=new T.Quaternion(),ajuste74=new T.Quaternion(),offset74=V();
 const inclinado74=-Math.atan2(.045,.148);
 function segurar74(m,t,interno,modelo){
   const s=m.s,f=reduzir(s<0?.933:.785,s<0?1:.895,t);
   if(!f)return 0;
   const ang=angulo74+s*.403,inclinacao=interno?-.128:inclinado74;
   rotAro74.setFromAxisAngle(x74,inclinacao).multiply(ajuste74.setFromAxisAngle(eixo74,ang));
   const luva=modelo==='Construction_Male_08';
   // Calibração no espaço local da palma. Os dois tipos de mão têm polegares diferentes.
   rotMao74.copy(rotAro74).multiply(ajuste74.setFromAxisAngle(x74,Math.PI/2))
      .multiply(ajuste74.setFromAxisAngle(eixo74,s*(luva?-.134:-.188)))
      .multiply(ajuste74.setFromAxisAngle(y74,s*(luva?.008:-.31)))
      .multiply(ajuste74.setFromAxisAngle(x74,luva?.534:(s>0?0:.086)));
   if(modelo==='HSR0015-Body-023'){
      if(s<0)offset74.set(interno?.0469:.0485,interno?-.0122:-.0132,0);
      else offset74.set(interno?-.0518:-.0537,interno?-.0029:-.0038,0);
      offset74.applyQuaternion(rotMao74)
   }else offset74.set(s*(luva?-.0526:s>0?-.0505:-.0478),luva?-.0319:-.0177,0).applyQuaternion(rotMao74);
   w.set(s*(interno?.1792:.156),0,interno?-.0052:0).applyQuaternion(rotAro74).add(centro74).sub(offset74);
   alvo.lerp(w,f);return f
 }
 function gesto74(mesh,t,agora,angulo){
   const c=mesh?.morphTargetInfluences;if(!c?.length)return;
   const pega=reduzir(.772,.953,t),puxar=reduzir(.108,.13,t)*(1-reduzir(.16,.24,t));
   const luva=mesh.geometry.userData.inteiro67==='Construction_Male_08';
   const dobra=.16+(luva?.35:.61)*pega+.55*puxar;
   if(c.length!==6){c[0]=dobra;return}
   const rel=(agora+.16)%3.833,fechar=reduzir(.128,.194,rel)*(1-reduzir(.235,.353,rel));
   c[0]=(1-dobra)*.93;c[1]=fechar;
   c[2]=(1-fechar)*clamp(-.72*angulo+.097*Math.sin(agora*1.59),-.7,.7);
   c[3]=.045;c[4]=.085+.058*Math.cos(1.68*agora);c[5]=dobra
 }
 // Uma única pele por ocupante. Só os nós de pose são privados do banco.
 const mangas74=new WeakMap(),vazia74=new T.BufferGeometry();
 vazia74.setAttribute('position',new T.Float32BufferAttribute([],3));vazia74.setIndex([]);
 vazia74.boundingSphere=new T.Sphere(V(),0);
 let externo74=null,interno74=null,angulo74=0;
 function manga74(g){
   if(mangas74.has(g))return mangas74.get(g);
   const h=new T.BufferGeometry(),a=g.attributes,j=a.skinIndex.array,w=a.skinWeight.array;
   const ix=g.index.array,faces=[],usar=new Uint8Array(a.position.count);
   for(let i=0;i<usar.length;i++){
      let braco=0;
      for(let k=4*i;k<4*i+4;k++)if((j[k]>=7&&j[k]<=9)||(j[k]>=13&&j[k]<=15))braco+=w[k];
      usar[i]=braco>.68&&a.position.getY(i)<1.32
   }
   for(let i=0;i<ix.length;i+=3)if(usar[ix[i]]&&usar[ix[i+1]]&&usar[ix[i+2]])faces.push(ix[i],ix[i+1],ix[i+2]);
   for(const [chave,attr] of Object.entries(a))h.setAttribute(chave,attr);
   h.setIndex(faces);h.morphTargetsRelative=g.morphTargetsRelative;h.morphAttributes=g.morphAttributes;
   h.userData={...g.userData};h.name='Mangas e mãos • '+g.userData.inteiro67;
   mangas74.set(g,h);return h
 }
 const tecido74=new WeakMap();
 function luz74(mat,cabine){
   if(!cabine)return mat;
   if(!tecido74.has(mat)){
      const m=mat.clone();
      m.emissiveMap=m.map;m.emissive.setScalar(.31);m.onBeforeCompile=mat.onBeforeCompile;
      tecido74.set(mat,m)
   }
   return tecido74.get(mat)
 }
 function criar74(pai,roupa,origem,cabine){
   const raiz=new T.Group(),nos=Array.from({length:16},()=>new T.Bone());
   const [quadril,tronco,cabeca,bolsa]=nos;
   raiz.add(quadril);quadril.add(tronco);tronco.add(cabeca,bolsa);cabeca.position.z=-.032;
   const membros=[];
   for(const s of [-1,1]){
      const i=s<0?4:10,[coxa,canela,pe,braco,ante,mao]=nos.slice(i,i+6);
      quadril.add(coxa);coxa.add(canela);canela.add(pe);tronco.add(braco,ante,mao);
      coxa.position.set(s*.094,-.057,0);canela.position.y=pe.position.y=-.42;
      braco.position.set(s*.222,.431,-.002);
      membros.push({s,coxa,canela,pe,braco,ante,mao,sombra:new T.Object3D()})
   }
   if(cabine)raiz.position.set(-.033,-.328,-.505).sub(centro74);
   const g=cabine?manga74(roupa.geometry):roupa.geometry;
   const rig=new T.Skeleton(nos,origem.skeleton.boneInverses.map(x=>x.clone()));
   const m=new T.SkinnedMesh(g,luz74(roupa.material,cabine));
   m.bind(rig,new T.Matrix4());m.frustumCulled=false;m.receiveShadow=true;
   m.name=(cabine?'Mãos na cabine':'Motorista do Ícaro')+' • '+g.userData.inteiro67;
   quadril.add(m);pai.add(raiz);
   return {raiz,m,quadril,tronco,cabeca,bolsa,membros,termica:new T.Object3D(),origem:roupa.geometry,cabine}
 }
 function trocar74(anterior,pai,roupa,origem,cabine){
    if(!anterior)return criar74(pai,roupa,origem,cabine);
    if(anterior.origem!==roupa.geometry){
       anterior.m.geometry=cabine?manga74(roupa.geometry):roupa.geometry;
       anterior.m.material=luz74(roupa.material,cabine);anterior.m.morphTargetDictionary=anterior.m.morphTargetInfluences=undefined;anterior.m.updateMorphTargets();
       anterior.m.name=(cabine?'Mãos na cabine':'Motorista do Ícaro')+' • '+roupa.geometry.userData.inteiro67;
       anterior.origem=roupa.geometry
    }
    return anterior
 }
 function sentado74(a){
    posar(1,0,null,a,a.raiz);
    a.cabeca.rotation.y-=angulo74*.194;
    a.cabeca.rotation.x+=.014*Math.sin(elapsed*1.72);
    gesto74(a.m,1,elapsed,angulo74)
 }
 function motorista(dt=0){
    const h=avatar.articulacao,ativo=cabineOrla.interior74;
    angulo74=ativo?cabineOrla.angulo74:mix(angulo74,(walking?0:player.steer)*.534,1-Math.exp(-17*dt));
    matrizGT56.girarAro74(angulo74);
    if(!uniformes64.ativo(-1)||!h.preparar64()||!h.uniforme64?.geometry.userData.inteiro67){
       condutor.geometry=longe;
       if(externo74)externo74.raiz.visible=false;
       if(interno74)interno74.raiz.visible=false;
       return
    }
    const perto=h.uniforme64,alto=matrizGT56.alto;
    const roupa=alto?perto:uniformes64.obter(-1,false,undefined,undefined,undefined,true);
    externo74=trocar74(externo74,condutor,roupa||perto,perto,false);
    condutor.geometry=vazia74;externo74.raiz.visible=true;
    sentado74(externo74);
    if(ativo){
       interno74=trocar74(interno74,ativo,perto,perto,true);
       interno74.raiz.visible=true;sentado74(interno74)
    }
 }

 function quadro(){
  const {entrar,tempo,porta,piso}=cena;
  const t=entrar?tempo:1-tempo;
  const abertura=reduzir(.165,.37,t)*(1-reduzir(.61,.942,t));
  matrizGT56.abrirPorta(-1,abertura);
  condutor.visible=false;raiz.visible=true;
  raiz.position.copy(carro.position);raiz.quaternion.copy(carro.quaternion);raiz.scale.setScalar(1);
  gesto74(avatar.articulacao.uniforme64,t,elapsed,angulo74);
  posar(t,piso,porta)
 }
 function iniciar(entrar,lado,aoConcluir){
  if(cena||lado!==-1||!matrizGT56.vidro||!chassi.visible)return false;
  const porta=matrizGT56.porta(-1);if(!porta)return false;
  carro.updateWorldMatrix(true,false);
  carro.localToWorld(origem.set(-1.78,0,.23));
  const piso=circulacao56.altura(origem.x,origem.z)-carro.position.y;
  cena={entrar,porta,aoConcluir,piso,tempo:0,salvo:guardar()};
  if(reduz.matches)encerrar();else quadro();
  return true
 }
 function encerrar(){
  if(!cena)return;
  const {entrar,salvo,aoConcluir}=cena;
  cena=null;matrizGT56.abrirPorta(-1,0);
  repor(salvo);motorista();condutor.visible=entrar;raiz.visible=!entrar;
  if(!entrar){
   carro.localToWorld(raiz.position.set(-1.78,0,.23));
   raiz.position.y=circulacao56.altura(raiz.position.x,raiz.position.z);
   raiz.quaternion.copy(carro.quaternion)
  }
  aoConcluir?.()
 }
 function atualizar(dt){
  if(!cena){motorista(dt);return false}
  cena.tempo=Math.min(1,cena.tempo+Math.max(0,dt)/duracao);
  if(cena.tempo>=1||reduz.matches)encerrar();else quadro();
  return true
 }
 return {iniciar,atualizar,encerrar,get ocupante74(){return externo74?.m},get mangas74(){return interno74?.m},get angulo74(){return angulo74},get ativo(){return !!cena},get lado(){return -1},
  get entrando(){return !!cena?.entrar},get progresso(){return cena?.tempo??0}}
})();
