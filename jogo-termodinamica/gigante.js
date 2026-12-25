'use strict';
// A estrutura gira com o aro. Cada gôndola conserva a vertical pela rotação inversa do suporte.
const rodaCosta=(()=>{
 const vanila=matte(0xfff1d6),navy=matte(0x10243b),laranja=matte(0xff7535),fio=matte(0x6583a4);
 const mar=flat(0x54ffea),ouro=flat(0xffd693),rosa=flat(0xff598e);
 const arcos=group(ferris),suporte=group(wheel);
 const circulo=(g,x,y,z,r,t,m)=>mesh(new T.TorusGeometry(r,t,6,96),m,x,y,z,g);
 function viga(g,m,a,b,w,h=w){
  const dir=b.clone().sub(a),p=a.clone().lerp(b,.5);
  const v=box(g,m,p.x,p.y,p.z,w,h,dir.length());v.quaternion.setFromUnitVectors(V(0,0,1),dir.normalize())
 }
 function eixo(g,x,y,z,r,h,m,n=28){
  const obj=mesh(new T.CylinderGeometry(r,r,h,n),m,x,y,z,g);obj.rotation.x=PI/2
 }
 for(const s of [-1,1]){
  const p=(a,r,z)=>V(r*Math.cos(a),r*Math.sin(a),z*s);
  const raio=s<0?19:16.65;
  circulo(arcos,0,0,s*1.62,raio,.082,vanila);
  circulo(arcos,0,0,s*1.62,raio-.58,.071,mar);
  circulo(arcos,0,0,s*1.6,14.25,.068,rosa);
  for(let k=0;k<24;k++){
   const a=k*PI/12;
   viga(arcos,vanila,p(a,2,1.4),p(a,raio,1.62),.106);
   viga(arcos,ouro,p(a,2.6,1.514),p(a,14.25,1.73),.039);
   if(s<0)viga(arcos,vanila,p(a,15,-1.5),p(a,15,1.5),.104);
   for(const dir of [-1,1]){
    viga(arcos,fio,p(a,raio-.5,1.61),p(a+dir*PI/12,2.6,1.4),.034);
    viga(arcos,vanila,p(a,raio,1.62),p(a+dir*PI/24,14.25,1.62),.073)
   }
   eixo(arcos,raio*Math.cos(a),raio*Math.sin(a),s*1.68,.219,.17,k%3?ouro:mar,12);
   eixo(arcos,14.25*Math.cos(a),14.25*Math.sin(a),s*1.65,.124,.1,ouro,10)
  }
  // Pórticos inteiramente fora do volume percorrido pelas cabines.
  for(const a of [-1,1]){
   const apoio=V(a*8,-25.9,4.55*s);
   viga(suporte,vanila,apoio,V(0,0,3.1*s),.86);
   viga(suporte,mar,apoio.clone().add(V(.46*a,0,0)),V(.46*a,0,3.1*s),.103);
   box(suporte,navy,apoio.x,-25.49,apoio.z,1.55,1.23,1.82);
   box(suporte,ouro,apoio.x,-25,apoio.z,1.56,.07,1.83)
  }
  viga(suporte,vanila,V(-3.4,-11,3.72*s),V(3.4,-11,3.72*s),.29);
  eixo(suporte,0,0,s*3.3,2.67,.77,navy);
  circulo(suporte,0,0,s*3.71,2.58,.094,ouro);
  circulo(suporte,0,0,s*3.72,2.15,.034,mar);
  eixo(suporte,0,0,s*3.742,.883,.035,ouro);
  for(let k=0;k<16;k++){
   const a=k*PI/8;viga(suporte,k%2?rosa:mar,p(a,1.17,3.74),p(a,k%2?1.7:1.93,3.74),.082)
  }
 }
 eixo(arcos,0,0,0,1.89,6.33,laranja);
 soldar(arcos,true);soldar(suporte,true);
 const cabine=new T.Group(),corpo=group(cabine),ferragens=group(cabine);
 const inox=matte(0xbac5c6),sombra=matte(0x0a1b2a),cobre=matte(0xc68443),espuma=matte(0x26485a);
 // Janelas vazadas, rodapé curvo, ferragens, assento e corrimão.
 for(const s of [-1,1]){
  box(corpo,vanila,s*.922,-.94,0,.061,.067,2.18);
  box(corpo,vanila,s*.922,-.06,0,.061,.067,2.18);
  box(corpo,navy,s*.707,-1.47,0,.324,.24,1.92);
  box(corpo,navy,s*.836,-1.24,0,.056,.59,1.92);
  box(corpo,ouro,0,-1.77,s*1.111,1.89,.044,.052);
  for(const h of [-.98,-.82,.068])box(corpo,h>0?ouro:vanila,0,h,s*1.09,1.78,.041,.046);
  for(const u of [-1,1]){
   box(corpo,vanila,s*.877,-.582,u*1.076,.062,1.64,.061);
   box(corpo,fio,s*.512,-1.263,u*1.084,.041,.91,.037);
   box(corpo,navy,s*.878,-.996,u*1.064,.101,.21,.101);
   box(corpo,navy,s*.878,-.037,u*1.064,.101,.104,.104);
   for(const y of [-.079,-.982,-1.635]){
    eixo(ferragens,s*.878,y,u*1.106,.031,.025,inox,6);
    eixo(ferragens,s*.878,y,u*1.128,.017,.02,sombra,6)
   }
   box(ferragens,espuma,s*.679,-1.302,u*.458,.271,.149,.867);
   box(ferragens,espuma,s*.788,-1.125,u*.458,.067,.351,.873);
   box(ferragens,cobre,s*.751,-1.043,u*.458,.029,.027,.798);
   box(ferragens,inox,s*.851,-1.531,u*.604,.113,.553,.059)
  }
  box(corpo,navy,0,-1.104,s*1.098,1.82,.063,.048);
  box(corpo,navy,s*.923,-1.095,0,.048,.071,2.178);
  box(corpo,vanila,s*.923,-1.732,0,.061,.038,2.141);
  box(corpo,navy,0,.31,s*1.18,1.98,.077,.052);
  box(corpo,navy,s*1.001,.31,0,.047,.077,2.332);
  // Portinhola e trinco. A faixa de visão da câmera interna permanece livre.
  for(const x of [-.374,.374]){
   box(ferragens,sombra,x,-1.426,s*1.112,.021,.595,.012);
   for(const y of [-1.249,-1.619]){
    box(ferragens,inox,x,y,s*1.126,.071,.084,.022);
    eixo(ferragens,x,y,s*1.145,.019,.026,sombra,6)
   }
  }
  box(ferragens,navy,0,-1.38,s*1.114,.559,.271,.026);
  box(ferragens,inox,0,-1.383,s*1.134,.456,.137,.021);
  box(ferragens,sombra,0,-1.383,s*1.154,.34,.059,.037);
  box(ferragens,sombra,s*.937,-1.333,0,.021,.244,1.151);
  for(let j=-3;j<=3;j++)box(ferragens,inox,s*.949,-1.339,j*.139,.014,.156,.052).rotation.x=.28;
  for(const u of [-1,1]){
   box(ferragens,vanila,s*.937,-1.424,u*.884,.018,.491,.041);
   for(const y of [-1.169,-1.671]){
    box(ferragens,navy,s*.945,y,u*.884,.026,.072,.074);
    box(ferragens,inox,s*.96,y,u*.884,.021,.039,.036)
   }
  }
  for(let j=-3;j<=3;j++)box(ferragens,sombra,s*.431,-1.777,j*.224,.708,.017,.039);
  // Tesouras de suspensão, presilhas e iluminação indireta do teto.
  viga(ferragens,inox,V(s*.883,-.297,-1.074),V(s*.606,.064,-1.074),.061);
  viga(ferragens,inox,V(s*.883,-.297,1.074),V(s*.606,.064,1.074),.061);
  box(ferragens,navy,s*.673,.079,0,.101,.052,1.9);
  box(corpo,ouro,s*.674,.051,0,.057,.015,1.871);
  box(ferragens,navy,s*.341,.398,0,.344,.037,1.63);
  for(let k=-4;k<=4;k++)box(ferragens,inox,s*.34,.428,k*.16,.318,.032,.047);
  if(s<0)eixo(corpo,0,0,-1.33,.155,.77,navy,12)
 }
 for(const [z,r,d,c] of [[-1.187,.211,.034,inox],[-1.214,.168,.029,sombra],[-1.254,.172,.033,cobre],
  [-1.418,.19,.052,inox],[-1.615,.193,.05,sombra],[-1.695,.154,.048,inox]])eixo(ferragens,0,0,z,r,d,c,12);
 for(let i=0;i<6;i++)eixo(ferragens,.153*Math.cos(i*PI/3),.153*Math.sin(i*PI/3),-1.45,.022,.027,sombra,6);

 box(corpo,navy,0,-1.828,0,1.82,.09,2.19);
 box(corpo,vanila,0,.129,0,2.019,.088,2.312);
 box(corpo,ouro,0,.223,0,2.05,.128,2.37);
 for(const s of [-1,1])box(corpo,mar,0,-1.072,s*1.111,1.88,.025,.026);
 soldar(corpo,true);
 const variante=group(cabine);
 for(const s of [-1,1]){
  box(variante,vanila,0,-1.407,s*1.064,1.866,.636,.075);
  box(variante,vanila,s*.894,-1.407,0,.076,.636,2.138)
 }
 box(variante,vanila,0,.333,0,1.98,.125,2.29);
 soldar(variante);
 soldar(ferragens,true);
 const instancias=[],vista=V();
 const acabamento=new T.MeshPhongMaterial({vertexColors:true,specular:0x637488,shininess:52});
 const suporteCor=new T.MeshPhongMaterial({specular:0x455863,shininess:63});
 if(typeof aeromar56!=='undefined'){
  aeromar56.revestir(acabamento,1,.59,.81,.52);
  aeromar56.revestir(suporteCor,1,.18,.87,.45)
 }
 for(const [j,b] of [...corpo.children,...variante.children].entries()){
  const material=b.material.isMeshBasicMaterial?b.material:b.material.vertexColors?acabamento:suporteCor;
  const mod=new T.InstancedMesh(b.geometry,material,24);mod.frustumCulled=false;mod.castShadow=!b.material.isMeshBasicMaterial;mod.receiveShadow=true;
  mod.name='Roda · cabine';
  if(j===corpo.children.length)for(let k=0;k<24;k++)mod.setColorAt(k,new T.Color([0xff6052,0x178bba,0xf5aa13,0x247e77][k%4]));
  instancias.push(mod);wheel.add(mod)
 }
 // A cabine partilha a geometria de fechos, iluminação interna e duas
 // molduras curvadas de acesso em todas as 24 instâncias próximas.
 const detalhes57=veicular57.fundir(ferragens.children[0].geometry,l=>{
  const {caixa,disco,aro}=veicular57;
  for(const s of [-1,1]){
   const x=s*.788;
   caixa(l,0x335467,x,-1.293,0,.139,.076,1.793,.061,2);
   for(const k of [-1,1]){
    l.fio(0x9fbaba,[[s*.898,-1.426,k*.831],[s*.819,-1.328,k*.831],
      [s*.756,-1.201,k*.831],[s*.756,-1.024,k*.831],[s*.864,-.942,k*.831]],.018,6);
    disco(l,0x6b7d84,s*.892,-.94,k*.831,.053,.079,'x',10);
    disco(l,0xe8c072,s*.941,-.94,k*.831,.024,.032,'x',6);
    disco(l,0x345362,x,.072,k*.742,.09,.062,'y',12);
    disco(l,0xfbe0a7,x,.041,k*.742,.071,.014,'y',10);
    aro(l,0xa5bfc7,x,.044,k*.742,.081,.009,'y',12)
   }
   // Alças presas ao travessão superior, fora da linha central da câmera.
   for(const z of [-.487,.487]){
    l.fio(0x86523d,[[s*.675,.072,z],[s*.675,-.041,z],[s*.675,-.104,z-.048],
     [s*.675,-.171,z-.048],[s*.675,-.174,z+.048],[s*.675,-.105,z+.048],[s*.675,-.041,z]],.014,5);
    l.bloco(0xe3b55e,s*.675,-.172,z,.048,.035,.106)
   }
   caixa(l,0x113549,s*.783,.412,0,.226,.044,1.67,.092,2);
   for(let j=0;j<7;j++)l.bloco(0x51828b,s*.783,.439,j*.211-.633,.184,.012,.077)
  }
 });
 const perto=new T.InstancedMesh(detalhes57,acabamento,24);
 perto.name='Roda · ferragens da cabine';perto.frustumCulled=false;perto.receiveShadow=true;
 perto.instanceMatrix.setUsage(T.DynamicDrawUsage);wheel.add(perto);
 const m=new T.Matrix4();
 function atualizar(t){
  const a=t*.048;
  ferris.rotation.z=a;
  wheel.worldToLocal(vista.copy(camera.position));
  const raio=typeof eco!=='undefined'&&eco?15:28;
  perto.count=0;
  for(let j=0;j<24;j++){
   const f=j*PI/12+a;cabines[j].rotation.z=-a;
   const x=19*Math.cos(f),y=19*Math.sin(f);
   m.makeTranslation(x,y,0);
   for(const mod of instancias)mod.setMatrixAt(j,m)
   if((x-vista.x)**2+(y-.88-vista.y)**2+vista.z**2<raio**2)perto.setMatrixAt(perto.count++,m)
  }
  perto.visible=perto.count>0;
  if(perto.visible)perto.instanceMatrix.needsUpdate=true;
  for(const mod of instancias)mod.instanceMatrix.needsUpdate=true
 }
 atualizar(0);
 function ver(f,cam,pan,altura){
  const a=TAU*f-PI/2;
  atualizar(a/.048);
  const centro=V(38,26.8,-92),x=19*Math.cos(a),y=19*Math.sin(a);
  const pt=(x,y,z)=>wheel.localToWorld(V(x,y,z));
  if(cam===0){
   camera.position.copy(pt(x,y-.42,.664));
   const b=pan-.31,alvo=pt(x+Math.sin(b)*30,y-.42+30*Math.tan(altura-.27),.664+Math.cos(b)*30);
   camera.lookAt(alvo);camera.fov=camera.aspect<1?83:75
  }else if(cam===1){
   const r=(camera.aspect<1?57/camera.aspect:68),b=pan+.8+.32*Math.sin(TAU*f);
   camera.position.copy(pt(Math.sin(b)*r,14+altura*50,Math.cos(b)*r));
   camera.lookAt(centro);camera.fov=53
  }else{
   camera.position.copy(pt(x+Math.sin(pan)*9,y+2+altura*12,11));
   camera.lookAt(pt(x,y-.9,0));camera.fov=camera.aspect<1?56:46
  }
  camera.updateProjectionMatrix();camera.updateMatrixWorld()
 }
 return {atualizar,ver}
})();
