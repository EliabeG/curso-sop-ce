'use strict';
// A cobertura fica sobre o mesmo prédio visível da Beira-Mar.
// A cena frontal tem iluminação própria e usa o mesmo buffer de profundidade.
const laje50=(()=>{
 const torre=tetosOrla.find(t=>t.x===-33&&t.z===133),piso=torre.laje+1.27;
 const ponto=(x,y,z)=>V(torre.x+x,piso+y,torre.z+z);
 let camada,base,maquina,aceso,sol,ceu,luz,vento,faixas,placa,neon,bruma,fachada,led;
 function marca(){
  const mapa=texture(1024,192,(c,w,h)=>{
   c.fillStyle='#082234';c.fillRect(0,0,w,h);c.fillStyle='#84ffff';
   c.font='900 italic 146px Arial';c.fillText('POLAR',232,149);
   c.save();c.translate(130,96);c.lineWidth=10;c.strokeStyle='#9bffff';
   for(let i=0;i<6;i++){c.rotate(PI/3);c.beginPath();c.moveTo(0,0);c.lineTo(0,74);c.moveTo(-24,36);c.lineTo(0,55);c.lineTo(24,36);c.stroke()}c.restore();
   c.fillStyle='#ffbd61';for(let i=0;i<3;i++)c.fillRect(856+41*i,42,20,108)
  });
  neon=flat(0xffffff,{map:mapa});
  const g=group(scene,torre.x+torre.w-.46,torre.laje-3.9,torre.z);g.rotation.y=PI/2;
  fachada=mesh(plane,neon,0,0,.12,g,false);fachada.scale.set(12.8,2.4,1);
  led=glow(g,0,0,.22,0x3ad8ff,22,5,.26);
  const topo=group(scene,-18.1,3.4,133);
  topo.rotation.y=PI/2;
  const chamada=mesh(plane,flat(0xffffff,{map:texture(1024,192,(c,w,h)=>{
   c.fillStyle='#092536';c.fillRect(0,0,w,h);c.fillStyle='#78ffdb';c.font='900 italic 86px Arial';c.fillText('TERRAÇO POLAR',38,118);
   c.fillStyle='#fdd376';c.fillText('↑',880,111)
  })}),0,0,0,topo,false);chamada.scale.set(6.8,1.275,1)
 }
 function exterior(selo){
  if(!fachada)marca();
  fachada.visible=led.visible=!!selo
 }
 function ambiente(){
  const t=texture(512,256,(c,w,h)=>{
   const g=c.createLinearGradient(0,0,0,h);
   for(const [a,b] of [[0,'#6b9dcc'],[.22,'#cedfff'],[.47,'#fff5df'],[.5,'#deb4a4'],[.51,'#303941'],[.9,'#565464'],[1,'#2b3241']])g.addColorStop(a,b);
   c.fillStyle=g;c.fillRect(0,0,w,h);
   for(let i=0;i<48;i++){const a=5+(i*79%43);c.fillStyle=['#354254','#5e7288','#566475','#232d3c'][i%4];c.fillRect(i*11,134-a,10,a+6)}
   for(const x of [48,49,92,180,287,434]){c.fillStyle='#fffce0';c.fillRect(x,59,9,76)}
  });
  t.mapping=T.EquirectangularReflectionMapping;return t
 }
 function construir(){
  if(camada)return;
  const salvo=seed;seed=194344;
  try{
   camada=new T.Scene();base=group(camada);base.position.copy(ponto(0,0,0));
   camada.environment=ambiente();
   ceu=new T.HemisphereLight(0xfffaff,0xc7c1d4,1.55);camada.add(ceu);
   sol=new T.DirectionalLight(0xffcf9b,2.2);sol.position.set(6,6,-4);base.add(sol,sol.target);
   sol.castShadow=true;sol.shadow.mapSize.set(1536,1536);
   Object.assign(sol.shadow.camera,{left:-6,right:6,top:5,bottom:-5,near:1,far:22});
   sol.shadow.bias=-.00015;sol.shadow.normalBias=.008;
   luz=new T.DirectionalLight(0xcbefff,1.65);luz.position.set(-2.2,3,5);base.add(luz,luz.target);
   aceso=new T.PointLight(0x48ffef,0,3.7);aceso.position.set(.7,1.8,1.2);base.add(aceso);
   const cimento=texture(512,512,(c,w,h)=>{
    c.fillStyle='#8e908e';c.fillRect(0,0,w,h);noise(c,w,h,42);
    for(let i=0;i<320;i++){
     c.fillStyle='rgba(33,42,60,'+(.01+rand()*.07)+')';
     c.fillRect(rand()*w,rand()*h,rand()*36,rand()*15)
    }
    c.fillStyle='#565855';c.fillRect(0,0,2,512);c.fillRect(0,0,512,2);
    c.strokeStyle='#b5b4a9';c.lineWidth=1;c.strokeRect(3,3,508,508)
   });cimento.repeat.set(9,9);
   const pisoMat=new T.MeshStandardMaterial({map:cimento,roughness:.79,metalness:.14});
   box(base,matte(0x6b7781),0,-.646,0,15.45,1.29,15.45);
   const laje=mesh(plane,pisoMat,0,.003,0,base,false);laje.rotation.x=-PI/2;laje.scale.set(15.5,15.5,1);
   const barras=[],tinta=matte(0xffffff),pint=flat(0xffbd47);
   function perfil(x,y,z,w,h,d,cor,a=0){barras.push([new T.Matrix4().makeRotationY(a).scale(V(w,h,d)).setPosition(x,y,z),cor])}
   for(const s of [-1,1]){
    for(let i=-5;i<=5;i++){
     perfil(7.46*s,.56,i*1.49,.076,1.12,.08,0x39495b);
     perfil(i*1.49,.56,7.46*s,.08,1.12,.076,0x39495b);
    }
    for(const y of [.11,.49,.78,1.10]){
     const cor=y>1?0xffbf49:0x637684;
     perfil(7.46*s,y,0,.074,y<.2?.18:.059,14.96,cor);
     perfil(0,y,7.46*s,14.96,y<.2?.18:.059,.074,cor)
    }
    for(let j=-2;j<=2;j++){
     const d=group(base,s*7.46,1.15,j*2.98);
     box(d,pint,0,0,0,.135,.054,.34);
     glow(d,0,0,0,0xff9234,.43,.25,.48)
    }
    perfil(s*2.69,.012,-.32,.063,.009,4.52,0xf6d063);
    perfil(s*5,.068,-3.32,3.7,.136,.54,0x3b4958);
    for(let j=0;j<28;j++)perfil(s*(3.2+.13*j),.148,-3.32,.062,.032,.52,0xb7c1c2);
    for(let j=0;j<2;j++){
     perfil(s*(4+j*.32),.19,-4.3,.15,.19,5.7,0xb7c5cb);
     for(let a=0;a<6;a++)perfil(s*(4+j*.32),.19,-1.59-a*1.04,.19,.24,.089,0x3c4e60)
    }
   }
   for(let j=0;j<22;j++)perfil(-2.54+j*.241,.012,1.93,.102,.014,.265,0xfaba37,-.61);
   const conjunto=new T.InstancedMesh(cube,tinta,barras.length);
   barras.forEach(([m,c],i)=>{conjunto.setMatrixAt(i,m);conjunto.setColorAt(i,new T.Color(c))});
   conjunto.castShadow=conjunto.receiveShadow=true;base.add(conjunto);
   const preto=matte(0x172332),ref=paint(0xefa538);
   for(const s of [-1,1]){
    const ext=group(base,s*3.33,0,-1.63);
    box(ext,preto,0,.03,0,.49,.06,.49);
    mesh(new T.CylinderGeometry(.044,.209,.56,20),ref,0,.338,0,ext);
    mesh(new T.CylinderGeometry(.101,.147,.144,20),matte(0xffffff),0,.35,0,ext)
   }
   shadow(base,0,-.37,8.6,4.4,.018);
   maquina=bancada50.criar(base);
   maquina.raiz.traverse(o=>{if(o.isMesh&&o.material.isMeshStandardMaterial)o.castShadow=true});
   const poeira=new T.BufferGeometry(),p=new Float32Array(3*96);
   poeira.setAttribute('position',new T.BufferAttribute(p,3).setUsage(T.DynamicDrawUsage));
   bruma=new T.Points(poeira,new T.PointsMaterial({map:gaussian,transparent:true,size:.104,opacity:.42,depthWrite:false,blending:T.AdditiveBlending,color:0xabfaff}));
   bruma.frustumCulled=false;base.add(bruma);
   vento=glow(base,.04,1.92,.23,0x36ddff,2,1,.24);
   faixas=[-1.32,0,1.32].map((x,i)=>glow(base,x,1.03,.662,[0xffcb47,0x55fffa,0xff6334][i],1.45,1.45,.22))
  }finally{seed=salvo}
 }
 function desenhar(dt,t,ang,ativo,ligado,energia,cam,foco,f){
  maquina.atualizar(dt,ang,ativo,ligado);
  sol.intensity=noite?.74:2.75;ceu.intensity=noite?.65:1.52;luz.intensity=noite?2.11:1.24;
  ceu.color.set(noite?0x85abff:0xfffaff);sol.color.set(noite?0x789aff:0xffcc94);
  aceso.intensity=energia*(noite?1.4:.65);
  vento.material.opacity=energia*.26;vento.visible=bruma.visible=energia>.02;
  for(const [k,l] of faixas.entries()){l.visible=k===ativo;l.material.opacity=.185+Math.sin(t*3)*.035}
  if(bruma.visible){
   const a=bruma.geometry.attributes.position;
   for(let i=0;i<a.count;i++){
    const h=(i*.754877+t*.56)%1;
    a.setXYZ(i,.44*Math.cos(7.75*i)+.21*h,1.76+.41*Math.sin(i*5.24)+h*h*.47,.12+.82*h)
   }
   a.needsUpdate=true;bruma.material.opacity=energia*.36
  }
  camera.position.copy(ponto(...cam));camera.lookAt(ponto(...foco));camera.updateMatrixWorld();
  atualizarMundo(elapsed);
  opticaOrla.render({ev:noite?.12:0,estilo:0,desfoque:f,foco:camera.position.distanceTo(ponto(...foco))},scene,camera,camada)
 }
 function centro(i){
  const p=ponto((i-1)*1.32,1.03,.72),v=p.clone().add(V(.29,0,0)).project(camera);p.project(camera);
  return {x:(1+p.x)*innerWidth/2,y:(1-p.y)*innerHeight/2,r:Math.hypot((v.x-p.x)*innerWidth,(v.y-p.y)*innerHeight)/2}
 }
 return {construir,desenhar,centro,exterior}
})();
