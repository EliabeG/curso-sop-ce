'use strict';
// Galpão costeiro de expedição. A geometria só nasce na primeira entrada.
// Tudo fica na cena privada, inclusive o relógio visual, o céu e a água.
const baseOrla=(()=>{
 const cena=new T.Scene(),camera=new T.PerspectiveCamera(65,1,.038,1360);
 const colisoes=[],girotores=[],barcos=[];
 let t=0,yaw=0,pitch=0,x=0,z=3.55,passo=0,balanco=0,pronta=false,anteriorNoite;
 let hemisferio,luzCosta,ceu,tecnico,marcador,condensacao;
 const quadro=group(cena),relogio={value:0},fundo={value:0};
 const tinta=matte(0x183243),cinza=matte(0x32526a),petroleo=matte(0x0a1a28),
  liga=paint(0x829ba5,{specular:0xa5c0cf,shininess:37}),branco=matte(0xe7ece7),
  cobre=paint(0xc06532,{specular:0xffc887,shininess:27}),latão=paint(0xe9a24f,{shininess:44}),
  laranja=matte(0xf35721),azul=matte(0x007699),neve=matte(0x13cfc7),
  borrachaBase=matte(0x090f16),frio=flat(0x64ffec),neonBranco=flat(0xecfeff),quente=flat(0xffb453);
 const cilindro=new T.CylinderGeometry(1,1,1,22),rolete=new T.CylinderGeometry(1,1,1,10);
 function caixote(m,...p){return box(quadro,m,...p)}
 function tubo(m,x,y,z,r,len,axis='y',pai=quadro){
  const o=mesh(r>.09?cilindro:rolete,m,x,y,z,pai);o.scale.set(r,len,r);
  if(axis==='x')o.rotation.z=PI/2;if(axis==='z')o.rotation.x=PI/2;
  return o;
 }
 function aroLocal(m,x,y,z,r,grossura,pai=quadro){
  return mesh(new T.TorusGeometry(r,grossura,6,36),m,x,y,z,pai);
 }
 function cartaz(m,x,y,z,w,h,ry=0,pai=quadro){
  const o=mesh(plane,m,x,y,z,pai,false);o.scale.set(w,h,1);o.rotation.y=ry;return o;
 }
 function area(x,z,w,d){colisoes.push({x,z,w:w*.5+.28,d:d*.5+.28})}
 function mancha(x,z,w,d,y=.009){shadow(cena,x,z,w,d,y)}
 function letreiro(text,w,h,bg,fg,fonte='bold italic 86px Arial'){
  return flat(0xffffff,{map:texture(w,h,(c,a,b)=>{
   c.fillStyle=bg;c.fillRect(0,0,a,b);c.fillStyle=fg;c.textAlign='center';
   c.textBaseline='middle';c.font=fonte;c.fillText(text,a*.495,b*.51,a*.925);
  })});
 }
 function floco(c,x,y,r){
  c.save();c.translate(x,y);c.lineCap='round';c.lineWidth=r*.092;
  for(let j=0;j<6;j++){
   c.beginPath();c.moveTo(0,0);c.lineTo(0,-r);
   c.moveTo(-r*.26,-r*.83);c.lineTo(0,-r*.6);c.lineTo(r*.26,-r*.83);c.stroke();
   c.rotate(PI/3);
  }
  c.restore();
 }
 function iluminar(x,y,z,hue,energia,alcance){
  const p=new T.PointLight(hue,energia,alcance,1.65);p.position.set(x,y,z);cena.add(p);return p;
 }
 function exterior(){
  ceu=sky.clone();ceu.material=sky.material.clone();ceu.material.uniforms.time=relogio;ceu.material.uniforms.night=fundo;
  ceu.material.uniforms.sun.value.set(.165,.117,-1).normalize();cena.add(ceu);
  const agua=ocean.clone();agua.material=ocean.material.clone();agua.material.uniforms.time=relogio;agua.material.uniforms.night=fundo;
  agua.material.uniforms.sun.value.copy(ceu.material.uniforms.sun.value);agua.position.y=-1.07;cena.add(agua);
  // O farol indica o limite da marina do outro lado da enseada.
  const ilha=new T.IcosahedronGeometry(1,0),longe=group(cena,12.67,0,-32.4);
  longe.scale.setScalar(.792);
  for(let i=0;i<26;i++){
   const a=i*2.4,r=Math.sqrt(i)*.7;
   const pedra=mesh(ilha,i%3?cinza:tinta,Math.cos(a)*r,-.46,Math.sin(a)*r,longe);
   pedra.scale.set(1.3,.72+.42*Math.sin(i),1.14);pedra.rotation.y=a;
  }
  for(let i=0;i<6;i++)mesh(new T.CylinderGeometry(1.09-.074*i,1.164-.074*i,1.51,20),i%2?laranja:branco,0,1+i*1.5,0,longe);
  tubo(petroleo,0,9.24,0,1.17,.24,'y',longe);
  tubo(quente,0,9.93,0,.54,1.16,'y',longe);
  for(let i=0;i<8;i++)tubo(petroleo,Math.cos(i*PI/4)*.73,9.95,Math.sin(i*PI/4)*.73,.039,1.16,'y',longe);
  mesh(new T.ConeGeometry(1.14,1.15,14),laranja,0,11,0,longe);
  glow(longe,0,10,.62,0xffb65b,5.1,5.1,.47);soldar(longe);
  for(let j=0;j<9;j++){
   const barco=group(cena,-48+j*11.6+Math.sin(j*1.8)*4,-.8,-84+19*Math.sin(j*5.13));
   barco.scale.setScalar(.68+.39*Math.sin(1+j*1.63)**2);
   if(typeof marinaOrla!=='undefined'&&marinaOrla.veleiro){
    marinaOrla.veleiro(barco,4.96,6.1,1.52,j);barcos.push(barco);continue
   }
   box(barco,branco,0,.22,0,4.96,.54,1.52);
   box(barco,azul,0,-.043,0,4.91,.16,1.51);
   tubo(liga,0,3.14,0,.058,5.9,'y',barco);
   const velas=new T.BufferGeometry();
   velas.setAttribute('position',new T.Float32BufferAttribute([-.13,.74,0,-2.13,.84,.1,-.13,5.96,0,.14,5.8,0,.14,.71,.04,1.72,.85,.32],3));
   velas.computeVertexNormals();mesh(velas,matte(j%4?0xffe2b5:0xfe6e45,{side:T.DoubleSide}),0,0,0,barco);
   barcos.push(barco);
  }
  // Píer, corrimão de proteção, boia e coqueiros.
  caixote(tinta,0,-.26,-5.8,16,.39,2.6);
  for(let j=-22;j<=22;j++)caixote(j%2?cobre:latão,j*.32,-.067,-5.8,.31,.042,2.54);
  for(let j=-3;j<=3;j++)tubo(tinta,2*j,.49,-4.96,.049,1.03);
  for(let k=0;k<3;k++)tubo(k===2?liga:tinta,0,.3+k*.35,-4.96,k===2?.054:.021,12,'x');
  aroLocal(laranja,2,.69,-4.87,.365,.094);
  for(let i=0;i<4;i++){
   const a=i*PI/2;
   caixote(branco,2+.365*Math.sin(a),.69+.365*Math.cos(a),-4.87,.146,.211,.196,0,0,-a);
  }
  for(let s of [-1,1]){
   const palmier=mesh(palm,matte(0xffffff,{vertexColors:true,side:T.DoubleSide}),s*5.95,-.21,-7,cena);
   palmier.scale.setScalar(.66);palmier.rotation.y=s;
   caixote(petroleo,s*6.1,-.42,-7,2,.61,2);
  }
  // Teia de lâmpadas presa às duas colunas do vão.
  const cabo=[];for(let i=0;i<=20;i++){
   const xp=-5+i*.5,yp=3.03+.78*(xp/5)**2;
   cabo.push([xp,yp,-4.73]);
   tubo(petroleo,xp,yp-.063,-4.73,.028,.135);
   forma(quadro,quente,xp,yp-.161,-4.73,.057,.072,.057,ovalLeve);
  }
  linha(quadro,petroleo,cabo,.012);
 }
 function construirGalpao(){
  const piso=texture(1024,1024,(c,w,h)=>{
   c.fillStyle='#374c59';c.fillRect(0,0,w,h);
   for(let i=0;i<4;i++)for(let j=0;j<4;j++){
    c.fillStyle=pick(['#657482','#617184','#67778a','#657482']);c.fillRect(i*256,j*256,254,254);
   }
   for(let i=0;i<600;i++){
    c.fillStyle=i%2?'#f8ece905':'#10202e0a';
    c.fillRect(rand()*w,rand()*h,rand()*94,rand()*18);
   }
   for(let i=0;i<160;i++){
    c.strokeStyle='#161b2220';c.lineWidth=rand()*2;
    const x=rand()*w,y=rand()*h;c.beginPath();c.moveTo(x,y);c.lineTo(x+rand()*42,y+rand()*56);c.stroke();
   }
   noise(c,w,h,32);
  });piso.repeat.set(2.4,2.05);
  const pisoMat=paint(0xffffff,{map:piso,specular:0x595d65,shininess:13});
  caixote(pisoMat,0,-.157,0,12.2,.305,10.12);
  const risco=flat(0xffffff,{map:texture(512,64,(c,w,h)=>{
   c.fillStyle='#182d35';c.fillRect(0,0,w,h);c.fillStyle='#efb548';
   for(let x=-64;x<520;x+=64){c.beginPath();c.moveTo(x,0);c.lineTo(x+31,0);c.lineTo(x+63,64);c.lineTo(x+32,64);c.fill()}
   noise(c,w,h,40);
  })});
  for(let s of [-1,1]){
   caixote(latão,s*2.26,.002,1.37,.078,.006,7.31);
   caixote(branco,s*2.41,.002,1.37,.021,.006,7.31);
   for(let j=0;j<4;j++)caixote(frio,s*2.26,.012,.23+j*1.06,.049,.005,.53);
   caixote(risco,s*3.43,.003,-3.15,4.6,.007,.18);
  }
  for(let j=0;j<3;j++)for(let s of [-1,1])caixote(frio,.218*s,.011,1.37+j*.68,.53,.009,.076,0,-.51*s);
  const paineis=texture(512,256,(c,w,h)=>{
   c.fillStyle='#9ba9ae';c.fillRect(0,0,w,h);c.fillStyle='#1b4855';c.fillRect(0,148,w,108);
   c.fillStyle='#e45e32';c.fillRect(0,135,w,10);
   for(let i=0;i<w;i+=16){
    c.fillStyle='#1c28352f';c.fillRect(i,0,4,h);
    c.fillStyle='#f2ebe733';c.fillRect(i+4,0,3,h);
   }
   noise(c,w,h,18);
  });paineis.repeat.x=2;
  const tabique=matte(0xffffff,{map:paineis});
  const parede=matte(0x315369);
  // A fachada do fundo abre para o mar. O cais tem guarda-corpo.
  caixote(tabique,5.91,2.4,0,.16,4.8,10.2);
  caixote(tabique,0,2.4,4.98,12,4.8,.23);
  caixote(parede,-5.91,2.4,0,.16,4.8,10.2);
  caixote(parede,0,4.4,-5.03,12,.93,.17);
  caixote(petroleo,0,4.97,0,12.6,.18,10.46);
  for(let j=0;j<23;j++)caixote(tinta,-5.6+j*.51,4.83,0,.092,.13,10.4);
  for(let i=-2;i<=2;i++){
   const zp=2.36*i;
   caixote(cinza,0,4.53,zp,12.22,.47,.116);
   for(let s of [-1,1]){
    caixote(tinta,0,4.53+s*.238,zp,12.22,.083,.34);
    caixote(petroleo,s*5.72,2.27,zp,.22,4.55,.31);
    caixote(cinza,5.11*s,3.97,zp,1.78,.182,.176,0,0,.71*s);
    caixote(petroleo,3.39*s,4.08,zp,2.98,.124,.42);
    caixote(neonBranco,3.39*s,4,zp,2.88,.055,.32);
    caixote(tinta,3.39*s,4.19,zp,.084,.32,.25);
    for(let n of [-1,1])tubo(liga,s*3.39+n*1.12,4.19,zp,.027,.34);
   }
  }
  for(let side of [-1,1]){
   for(let j=0;j<3;j++){
    const xp=side*(1.48+j*.27);
    tubo(j===1?liga:cobre,xp,4.12,0,.086,10.13,'z');
    for(let k=-2;k<=2;k++)tubo(petroleo,xp,4.12,2.36*k,.112,.08,'z');
   }
   caixote(tinta,5.26*side,1.96,-4.83,.38,3.97,.42);
   for(let j=0;j<3;j++)caixote(frio,5.26*side,1.27+.77*j,-4.61,.051,.62,.011);
  }
  // Letreiro luminoso suspenso por tirantes.
  const placa=letreiro('OFICINA  DA  ORLA',1024,128,'#0a2732','#a5ffed','bold italic 91px Arial');
  for(let s of [-1,1])tubo(liga,s*1.84,3.75,-2.58,.024,1.17);
  caixote(petroleo,0,3.24,-2.58,4.68,.76,.19);
  cartaz(placa,0,3.24,-2.47,4.52,.59);
  caixote(frio,0,2.878,-2.472,4.65,.031,.031);
  // Saída voltada para a avenida.
  caixote(petroleo,0,1.86,4.68,4.14,3.72,.29);
  for(let i=0;i<17;i++){
   caixote(i%2?cinza:tinta,0,.11+i*.189,4.46,3.65,.186,.068);
   caixote(liga,0,.18+i*.189,4.42,3.62,.021,.024);
  }
  for(let s of [-1,1]){
   caixote(laranja,1.95*s,1.58,4.37,.28,3.22,.39);
   caixote(frio,1.98*s,1.58,4.16,.064,3.1,.024);
  }
  cartaz(letreiro('SAÍDA   •   ORLA',768,128,'#047867','#ddffec','bold 88px Arial'),0,3.46,4.47,3.54,.51,PI);
  cartaz(letreiro('SAÍDA',384,112,'#095845','#dfffee','bold 77px Arial'),0,1.63,4.339,.563,.153,PI);
  for(let i of [-1,1])for(let s of [-1,1])caixote(frio,s*.23,1.63+i*.37,4.38,.566,.087,.05,0,0,-s*.59);
  caixote(risco,0,.008,4.12,4.1,.01,.21);
 }


 function bancada(){
  const selo=flat(0xffffff,{map:texture(256,256,(c,w,h)=>{
   c.fillStyle='#0a2e39';c.fillRect(0,0,w,h);c.strokeStyle='#5affe5';c.lineWidth=8;
   c.beginPath();c.arc(128,128,111,0,TAU);c.stroke();floco(c,128,128,80);
  })});
  function maleta(x,y,z,ang,m,s){
   const g=group(cena,x,y,z);g.rotation.y=ang;g.scale.setScalar(s);
   // Carcaça com cantos chanfrados, fechos, alça móvel e cantoneiras.
   const molde=new T.Shape(),a=.63,b=.29,d=.055;
   molde.moveTo(-a+d,-b);molde.lineTo(a-d,-b);molde.lineTo(a,-b+d);molde.lineTo(a,b-d);
   molde.lineTo(a-d,b);molde.lineTo(-a+d,b);molde.lineTo(-a,b-d);molde.lineTo(-a,-b+d);molde.closePath();
   const casco=new T.ExtrudeGeometry(molde,{depth:.44,bevelEnabled:true,bevelSegments:2,bevelThickness:.018,bevelSize:.018});
   const corpo=mesh(casco,m,0,.043,0,g);corpo.rotation.x=-PI/2;
   for(let i of [-1,1]){
    for(let j of [-1,1]){
     box(g,borrachaBase,i*.556,.036,.25*j,.15,.066,.11);
     for(let h of [.082,.427])box(g,petroleo,i*.561,h,j*.263,.138,.111,.116);
     box(g,petroleo,i*.399,.27,j*.312,.141,.321,.036);
     box(g,liga,i*.399,.346,j*.336,.081,.147,.024);
     box(g,latão,i*.399,.322,j*.354,.086,.04,.019);
    }
    box(g,petroleo,i*.646,.285,0,.064,.16,.37);
    box(g,liga,i*.68,.284,0,.01,.067,.217);
    box(g,petroleo,i*.222,.547,0,.066,.12,.099);
    box(g,borrachaBase,0,.32,i*.315,1.17,.034,.028);
   }
   for(let j of [-2,-1,1,2])box(g,m,.147*j,.18,.32,.038,.155,.034);
   box(g,petroleo,0,.606,0,.484,.072,.104);
   box(g,liga,0,.589,.055,.35,.027,.006);
   box(g,petroleo,0,.263,.348,.274,.29,.029);
   cartaz(selo,0,.263,.366,.255,.266,0,g);
   for(let s of [-1,1])box(g,frio,.292*s,.414,.327,.084,.021,.02);
   for(let k of [-1,1])for(let h of [.089,.433]){
    tubo(liga,k*.546,h,.33,.018,.024,'z',g);
    box(g,petroleo,k*.546,h,.344,.021,.006,.002);
   }
   for(let k of [-1,1])for(let n=0;n<3;n++)
    box(g,m,k*(.292+n*.123),.504,0,.085,.021,.462);
   soldar(g);
  }
  // Mesa central iluminada para despacho de carga.
  const z=-.74;
  // Espaço para a pessoa examinar a maleta sem a câmera encostar no fecho.
  area(0,z+.31,3.89,1.99);
  mancha(0,z,6.94,3.16);
  caixote(tinta,0,.465,z,3.71,.818,1.19);
  caixote(liga,0,.89,z,3.9,.122,1.35);
  caixote(petroleo,0,.957,z,3.84,.038,1.29);
  caixote(frio,0,.84,z+.665,3.74,.042,.03);
  for(let side of [-1,1]){
   caixote(petroleo,1.73*side,.45,z,.225,.88,1.26);
   caixote(laranja,1.73*side,.46,z+.65,.138,.746,.048);
   for(let j=0;j<4;j++){
    caixote(cinza,side*1.13,.176+j*.18,z+.609,.774,.151,.03);
    caixote(liga,side*1.13,.2+j*.18,z+.636,.49,.039,.035);
   }
  }
  for(let j=0;j<7;j++)caixote(petroleo,0,.192+j*.089,z+.61,1.22,.054,.029);
  cartaz(letreiro('CARGA  FRIA',512,134,'#05373b','#8dfff1','bold 77px Arial'),0,.46,z+.656,1.48,.394);
  for(let s of [-1,1])caixote(frio,s*.771,.99,z,.044,.023,.87);
  for(let s of [-1,1])caixote(frio,0,.99,z+s*.433,1.56,.023,.044);
  maleta(0,.998,z,-.09,neve,1.17);
  maleta(-1.32,.983,z,-.26,cinza,.688);
  maleta(-1.32,1.438,z,-.18,laranja,.666);
  // Visor de trilhas e toque de luz nos fechos centrais.
  const painel=group(cena,1.289,1.42,z);painel.rotation.y=-.34;painel.rotation.x=-.14;
  caixote(liga,1.29,1.12,z,.09,.29,.081);
  caixote(cinza,1.29,1,z,.43,.045,.334);
  box(painel,petroleo,0,0,0,.88,.54,.09);
  const display=flat(0xffffff,{map:texture(512,288,(c,w,h)=>{
   c.fillStyle='#031b25';c.fillRect(0,0,w,h);c.strokeStyle='#3be9db';floco(c,108,118,70);
   for(let j=0;j<13;j++){
    c.fillStyle=j<11?'#67f0d1':'#245360';c.fillRect(31+j*35,225,27,32);
   }
   c.fillStyle='#41e4dd';c.fillRect(225,58,248,12);
   c.fillStyle='#187189';c.fillRect(225,82,173,6);
   c.strokeStyle='#fdac58';c.lineWidth=6;c.beginPath();
   for(let i=0;i<241;i++)c.lineTo(225+i,164+20*Math.cos(i*.058)-i*.163);
   c.stroke();
  })});
  cartaz(display,0,0,.051,.806,.47,0,painel);
  marcador=group(cena,0,2.09,z);
  for(let s of [-1,1])box(marcador,frio,.076*s,0,0,.211,.059,.048,0,0,s*.586);
  glow(marcador,0,.013,0,0x10efbc,1.24,.82,.36);
  glow(cena,0,1.01,z+.35,0x14ffe1,2.13,.25,.29);
 }
 function refrigera(){
  const x=-3.84,z=-2.83;
  area(x,z,3.19,1.64);mancha(x,z,5.47,3.49);
  caixote(azul,x,1.58,z,2.96,3.16,1.36);
  caixote(petroleo,x,1.54,z+.682,2.71,2.86,.14);
  for(let i=0;i<23;i++)caixote(cinza,x,.281+i*.112,z+.76,2.36,.053,.048);
  for(const s of [-1,1]){
   caixote(neve,x+s*1.29,1.6,z+.78,.073,2.77,.105);
   caixote(branco,x+s*1.399,1.57,z+.78,.095,3.06,.123);
  }
  caixote(petroleo,x,3.19,z,3.12,.128,1.52);
  caixote(frio,x,3.22,z+.783,2.91,.046,.033);
  cartaz(letreiro('///   AR FRIO',512,96,'#051927','#79f2ea','bold italic 74px Arial'),x,2.946,z+.906,1.9,.229);
  // Condensação iluminada pelo resfriador, em uma única chamada de desenho.
  const mat=new T.PointsMaterial({color:0x67ebfc,transparent:true,opacity:.145,map:gaussian,
   size:.84,blending:T.AdditiveBlending,depthWrite:false});
  const slots=new T.BufferGeometry();
  slots.setAttribute('position',new T.BufferAttribute(new Float32Array(36*3),3).setUsage(T.DynamicDrawUsage));
  condensacao=new T.Points(slots,mat);condensacao.frustumCulled=false;cena.add(condensacao);
  for(let j=0;j<2;j++)for(let s of [-1,1]){
   const a=x+.61*s,b=.913+j*1.233,c=z+.79;
   tubo(borrachaBase,a,b,c,.549,.143,'z');aroLocal(liga,a,b,c+.075,.522,.041);
   const rotor=group(cena,a,b,c+.108);girotores.push(rotor);
   for(let k=0;k<7;k++){
    const ang=k*TAU/7;
    const blade=forma(rotor,liga,.285*Math.sin(ang),.285*Math.cos(ang),0,.127,.235,.044,ovalLeve);
    blade.rotation.z=-ang+.42;
   }
   tubo(branco,a,b,c+.187,.113,.129,'z');tubo(neve,a,b,c+.267,.071,.04,'z');
   for(let k=0;k<7;k++)aroLocal(petroleo,a,b,c+.253,.131+.062*k,.011);
   for(let k=0;k<4;k++)caixote(petroleo,a,b,c+.278,1.078,.024,.021,0,0,PI*k/4);
   soldar(rotor);
  }
  // Chiller, válvulas, pressostatos e dutos de cobre.
  for(let i=0;i<3;i++){
   const xp=-2.156+i*.208,yp=3.59+i*.205;
   linha(quadro,i===1?liga:cobre,[[xp,1.04,z],[xp,yp-.44,z],[xp-.11,yp-.13,z],[-2.71,yp,z],[-4.93,yp,z],[-5.42,yp,z+.5],[-5.42,yp,3.85]],.072);
   for(const j of [1.54,2.96])tubo(liga,xp,j,z,.089,.084);
   const cx=-5.324+i*.376;
   tubo(i===1?laranja:liga,cx,1,2.64,.185,1.73);
   tubo(petroleo,cx,.165,2.64,.202,.125);
   tubo(branco,cx,1.34,2.64,.192,.34);
   forma(quadro,i===1?laranja:liga,cx,1.84,2.64,.179,.157,.179);
   tubo(latão,cx,2.039,2.64,.061,.144);
   aroLocal(laranja,cx,2.096,2.701,.093,.016);
  }
  area(-1.982,z,.62,.35);area(-4.96,2.64,1.29,.51);
  for(let i=0;i<2;i++){
   const cx=-2.129+i*.414,cy=1.85;
   tubo(petroleo,cx,cy,z+.095,.174,.091,'z');
   tubo(branco,cx,cy,z+.163,.147,.023,'z');
   for(let n=0;n<11;n++){
    const ang=-2.15+n*.43;
    caixote(n<9?petroleo:laranja,cx+.117*Math.sin(ang),cy+.117*Math.cos(ang),z+.181,.009,.029,.011,0,0,-ang);
   }
   caixote(laranja,cx+.04,cy+.03,z+.188,.119,.014,.018,0,0,.617);
   aroLocal(laranja,cx,cy-.55,z+.167,.148,.018);
   for(let n=0;n<3;n++)caixote(laranja,cx,cy-.55,z+.167,.277,.017,.02,0,0,n*PI/3);
  }
 }


 function ferramentas(){
  const x=4.48,z=-2.47;
  area(x,z,2.52,1.13);mancha(x,z,4.3,2.72);
  caixote(tinta,x,1.38,z-.398,2.53,2.72,.13);
  caixote(liga,x,1.023,z,2.65,.142,1.18);
  caixote(petroleo,x,.502,z,2.51,.945,.95);
  caixote(laranja,x,2.768,z-.13,2.65,.156,.724);
  caixote(neonBranco,x,2.672,z-.043,2.49,.045,.32);
  for(let s of [-1,1]){
   caixote(laranja,x+s*1.21,1.382,z-.319,.073,2.72,.146);
   for(let i=0;i<5;i++){
    caixote(s>0?cinza:laranja,x+.596*s,.168+i*.179,z+.508,1.136,.155,.076);
    caixote(liga,x+.596*s,.199+i*.179,z+.556,.513,.031,.037);
   }
  }
  const perf=texture(128,128,(c,w,h)=>{
   c.fillStyle='#223648';c.fillRect(0,0,w,h);c.fillStyle='#000f22';
   for(let i=0;i<8;i++)for(let k=0;k<8;k++){
    c.beginPath();c.arc(i*16+8,k*16+8,2.7,0,TAU);c.fill();
   }
  });perf.repeat.set(5,3);
  cartaz(matte(0xffffff,{map:perf}),x,1.893,z-.324,2.32,1.51);
  for(let j=0;j<5;j++){
   const cx=x-1+j*.211,cy=2.368-j*.086;
   aroLocal(liga,cx,cy,z-.256,.071-j*.006,.021);
   caixote(liga,cx,cy-.246,z-.256,.045,.384,.032);
   for(let s of [-1,1])caixote(liga,cx+.035*s,cy-.444,z-.256,.033,.091,.043,0,0,s*.605);
  }
  for(let k=0;k<6;k++){
   const cx=x+.18+k*.158;
   tubo(liga,cx,2.09,z-.22,.016,.4);
   tubo(k%2?latão:laranja,cx,1.768,z-.22,.058,.31);
   tubo(borrachaBase,cx,1.664,z-.22,.061,.067);
  }
  caixote(cinza,x+.589,1.937,z-.239,1.03,.035,.068);
  // Peças em reparo, latas e mangueiras guardadas na parede.
  tubo(azul,x-.716,1.266,z,.25,.32);
  for(let j=0;j<3;j++)tubo(liga,x-.716,1.138+j*.098,z,.256,.032);
  for(let k=0;k<4;k++){
   const cx=x+.38+.203*k;
   tubo(k%2?neve:laranja,cx,1.289,z+.155,.085,.389);
   tubo(petroleo,cx,1.518,z+.155,.053,.079);
  }
  for(let k=0;k<4;k++){
   const th=.32+.041*k;
   aroLocal(k%2?petroleo:cobre,5.48,1.88,-.92,th,.033).rotation.y=PI/2;
  }
  area(5.07,1.69,1.16,3.8);mancha(5.07,1.69,2.54,5.42);
  for(let j=0;j<5;j++){
   const p=.298+j*.723;
   caixote(tinta,5.069,1.43,p,1.07,2.86,.703);
   caixote(j%2?cinza:azul,4.519,1.43,p,.058,2.702,.664);
   caixote(liga,4.46,1.379,p+.188,.069,.244,.077);
   caixote(branco,4.48,2.07,p,.036,.1,.344);
   for(let n=0;n<5;n++)caixote(petroleo,4.483,2.277+n*.068,p,.049,.031,.47);
  }
  // Carrinho com bobinas, válvulas e caixa reserva.
  for(let s of [-1,1]){
   const zp=.393+s*.82;
   area(-5.02,zp,1.16,1.6);
   caixote(tinta,-5.02,1.002,zp,1.16,1.979,1.6);
   for(let j=0;j<4;j++){
    caixote(laranja,-4.43,.333+j*.501,zp,.14,.344,1.51);
    caixote(liga,-4.312,.393+j*.501,zp,.099,.079,1.09);
   }
   caixote(liga,-5.02,2.034,zp,1.226,.101,1.639);
   for(let i=0;i<4;i++)tubo(i%2?liga:cobre,-5,2.157,zp-.6+i*.392,.134,.272);
  }
  // Técnico da oficina. Usa a mesma articulação dos pedestres externos.
  tecnico=pessoa(0xff691f,0xab6c4d,true,1);
  cena.add(tecnico.root);tecnico.root.position.set(2.676,.012,-1.31);
  tecnico.root.scale.setScalar(1.043);
  area(2.676,-1.31,.532,.532);mancha(2.676,-1.31,1.56,1.12);
 }
 function montar(){
  // Uma semente privada impede que visitar a oficina mude o resto do jogo.
  const original=seed;seed=8153;
  try{
   hemisferio=new T.HemisphereLight(0xd6edff,0xffc9ad,1.25);cena.add(hemisferio);
   luzCosta=new T.DirectionalLight(0xffc183,3.82);luzCosta.position.set(5,4.6,-10);
   luzCosta.castShadow=true;luzCosta.shadow.mapSize.set(1024,1024);
   Object.assign(luzCosta.shadow.camera,{left:-8,right:8,top:6,bottom:-6,near:.3,far:27});
   luzCosta.shadow.bias=-.00027;luzCosta.shadow.normalBias=.013;
   cena.add(luzCosta,luzCosta.target);cena.fog=new T.FogExp2(0xfac5b3,.0095);
   iluminar(.15,3.5,.38,0xc9f8ff,19,7.4);
   iluminar(-3.55,1.863,-.64,0x25e6ff,6.7,5.4);
   iluminar(4.42,2.464,-2.38,0xffe1b3,4,4.71);
   iluminar(.1,2.68,3.616,0x5afeed,6,4.98);
   construirGalpao();exterior();bancada();refrigera();ferramentas();
   // Agrupa geometria fixa por material. Os ventiladores permanecem móveis.
   soldar(quadro);
   pronta=true;
  }finally{seed=original}
 }
 function entrar(){
  if(!pronta)montar();
  x=0;z=3.55;yaw=0;pitch=-.116;passo=0;balanco=0;
  atualizar(0);
 }
 function livre(a,b){
  if(a< -5.24||a>5.27||b< -4.51||b>3.66)return false;
  return !colisoes.some(c=>Math.abs(c.x-a)<c.w&&Math.abs(c.z-b)<c.d);
 }
 function perto(){
  if(Math.abs(x)<1.72&&z>=3.18)return 'saida';
  if(Math.abs(x)<1.827&&z<1.37&&z>-2.58)return 'carga';
  return '';
 }
 function mover(dt,frente=0,lado=0,giro=0){
  if(!pronta)return;
  yaw+=dt*2.27*giro;
  const dist=dt*3.08/Math.max(1,Math.hypot(frente,lado));
  const dx=(Math.sin(yaw)*frente+Math.cos(yaw)*lado)*dist,dz=(Math.sin(yaw)*lado-Math.cos(yaw)*frente)*dist;
  const n=Math.max(1,Math.ceil(Math.hypot(dx,dz)/.086)),xo=x,zo=z;
  for(let j=0;j<n;j++){
   if(livre(x+dx/n,z))x+=dx/n;
   if(livre(x,z+dz/n))z+=dz/n;
  }
  const d=Math.hypot(x-xo,z-zo);passo+=3.18*d;
  balanco=mix(balanco,d>.001?1:0,1-Math.exp(-18*dt));
 }
 function olhar(dx=0,dy=0){
  yaw+=dx*.0045;pitch=clamp(pitch-dy*.00375,-1.12,.96);
 }
 function atualizar(dt=0){
  if(!pronta)return;
  const ratio=innerWidth/innerHeight;
  if(camera.aspect!==ratio){
   camera.aspect=ratio;camera.fov=ratio<1?79:65;camera.updateProjectionMatrix();
  }
  t+=dt;relogio.value=t;
  camera.position.set(x,1.74+Math.sin(passo)*.021*balanco,z);
  camera.rotation.order='YXZ';camera.rotation.y=-yaw;camera.rotation.x=pitch;camera.rotation.z=.004*balanco*Math.sin(passo*.5);
  ceu.position.copy(camera.position);
  if(anteriorNoite!==noite){
   anteriorNoite=noite;fundo.value=+noite;
   hemisferio.intensity=noite?.93:1.25;
   hemisferio.color.set(noite?0x95b5f1:0xd6edff);
   luzCosta.color.set(noite?0x82a5ff:0xffc183);luzCosta.intensity=noite?1.44:3.82;
   cena.fog.color.set(noite?0x322e5e:0xfac5b3);
  }
  girotores.forEach((o,i)=>o.rotation.z=(i%2?1:-1)*t*(4.8+i*.44));
  condensacao.visible=!eco;
  if(!eco){
   const nevoa=condensacao.geometry.attributes.position;
   for(let j=0;j<nevoa.count;j++){
    const f=(j*.137+t*.28)%1;
    nevoa.setXYZ(j,-3.96+.83*Math.sin(j*5.2+t*.72)+f*.58,.43-.56*f+.077*Math.cos(3*j+t),-2.03+f*1.25);
   }
   nevoa.needsUpdate=true;
  }
  tecnico.animate(t*.8,0);
  tecnico.root.rotation.y=PI+clamp(Math.atan2(x-2.676,Math.max(.45,z+1.31)),-1.1,1.1);
  tecnico.root.scale.y=1.043+Math.sin(t*2.24)*.003;
  marcador.visible=perto()!=='carga';marcador.position.y=2.082+.066*Math.sin(t*3.14);marcador.rotation.y=-yaw;
  barcos.forEach((o,i)=>{o.rotation.z=.052*Math.sin(t*.97+i);o.position.y=-.823+.12*Math.cos(.79*t+i)});
 }
 return {cena,camera,entrar,mover,olhar,perto,atualizar};
})();

