'use strict';
// Central dos Ventos · Casa de máquinas à beira da enseada.
// A cenografia não exibe grandezas nem interfere no cálculo das estações.
const naveVentos=(()=>{
 function criar(){
  const cena=new T.Scene(),estrutura=group(cena),metal=group(cena),costa=group(cena);
  cena.name='Central dos Ventos';estrutura.name='Nave industrial';costa.name='Enseada de Costa Clara';
  const {PI,sin,cos,abs}=Math,Q=PI/2,Tau=PI*2;
  let chave=580346;
  const r=()=>((chave=(Math.imul(chave,1664525)+1013904223)>>>0)/4294967296);
  const leve=typeof eco!=='undefined'&&eco;
  const calmo=typeof matchMedia==='function'&&matchMedia('(prefers-reduced-motion: reduce)').matches;
  const lados=[-1,1];
  const azul=0x294252,aco=0x607787,breu=0x172430,zinco=0xb9c1bc,teal=0x126269,
   cobre=0xbd7838,ocre=0xe9a43e,marfim=0xe4ded1,brasa=0xb1371f,preto=0x101d24;
  const cache=new Map();
  function cor(k){
   if(typeof k!=='number')return k;
   if(!cache.has(k))cache.set(k,matte(k));
   return cache.get(k);
  }
  const quente=flat(0xffdfa0),fria=flat(0xdbf7ff),verde=flat(0x74ffc1);
  const perfil=new T.CylinderGeometry(1,1,1,leve?8:14),fino=new T.CylinderGeometry(1,1,1,7);
  const cx=(c,x,y,z,w,h,d,rx=0,ry=0,rz=0,g=estrutura)=>box(g,cor(c),x,y,z,w,h,d,rx,ry,rz);
  const bloco=(g,c,...a)=>box(g,cor(c),...a);
  const alto=V(0,1,0);
  function tubo(c,a,b,d,g=metal){
   const dir=b.clone().sub(a),m=a.clone().lerp(b,.5);
   const o=mesh(d<.064?fino:perfil,cor(c),m.x,m.y,m.z,g);
   o.scale.set(d,dir.length(),d);o.quaternion.setFromUnitVectors(alto,dir.normalize());return o;
  }
  function folha(m,x,y,z,w,h,ry=0,rx=0,pai=cena){
   const o=mesh(plane,m,x,y,z,pai,false);o.rotation.set(rx,ry,0,'YXZ');o.scale.set(w,h,1);return o;
  }
  function linha(c,x,y,a,b,k,d=1){
   c.strokeStyle=k;c.lineWidth=d;c.beginPath();c.moveTo(x,y);c.lineTo(a,b);c.stroke();
  }
  function corCeu(c,h,lista){
   const g=c.createLinearGradient(0,0,0,h);
   for(const [x,k] of lista)g.addColorStop(x,k);return g;
  }
  function ret(c,x,y,w,h,k){c.fillStyle=k;c.fillRect(x,y,w,h)}
  function disco(c,x,y,d,k){c.fillStyle=k;c.beginPath();c.arc(x,y,d,0,Tau);c.fill()}
  function nevoa(c,x,y,w,h,k){
   c.save();c.translate(x,y);c.scale(w,h);const m=c.createRadialGradient(0,0,0,0,0,1);
   m.addColorStop(0,k);m.addColorStop(1,'transparent');ret(c,-1,-1,2,2,m);c.restore();
  }
  function ruido(c,w,h,forca){
   const im=c.getImageData(0,0,w,h),p=im.data;
   for(let j=0;j<p.length;j+=4){
    const k=(r()-.5)*forca;p[j]+=k;p[j+1]+=k;p[j+2]+=k;
   }
   c.putImageData(im,0,0);
  }
  // Mapa independente de reflexos que o Three pré-filtra na primeira pintura.
  // As faixas claras são as janelas altas e as calhas da ponte de manutenção.
  const ambiente=texture(512,256,(c,w,h)=>{
   ret(c,0,0,w,h,corCeu(c,h,[[0,'#374962'],[.47,'#9ca1a4'],[.56,'#45464c'],[1,'#6b6258']]));
   for(let j=0;j<24;j++){
    const f=j*21.34;
    ret(c,f,73,21.34,68,'#29354a');ret(c,f+1,75,19,40,j>8&&j<16?'#ffdaa1':'#91bfe5');
    ret(c,f+1,117,19,11,j>8&&j<16?'#ffaf58':'#bddeec');
    ret(c,f,66,21.4,6,'#7b4023');ret(c,f+4,56,13,3,'#fcfaff');
    ret(c,f+4,143,13,5,'#758593');
   }
   nevoa(c,227,108,105,61,'#fff6b8b0');disco(c,227,100,10,'#fffef0');
   for(let j=0;j<10;j++)ret(c,48*j+8,38,34,6,'#ffffff');
  });
  ambiente.mapping=T.EquirectangularReflectionMapping;
  cena.environment=ambiente;cena.background=new T.Color(0xf6c89b);
  cena.fog=new T.FogExp2(0xffdcb8,.0118);
  const sol=new T.DirectionalLight(0xffcf94,3.06),leste=11.83;
  sol.position.set(leste,10.55,-31);sol.target.position.set(0,0,1);
  sol.castShadow=!leve;sol.shadow.mapSize.set(1536,1536);
  Object.assign(sol.shadow.camera,{left:-17,right:17,top:13,bottom:-8,near:4,far:61});
  sol.shadow.bias=-.00021;sol.shadow.normalBias=.019;sol.shadow.camera.updateProjectionMatrix();
  const lampada=new T.DirectionalLight(0xcde8ff,1.14);
  lampada.position.set(-6,5,9);
  const teto=new T.HemisphereLight(0xd6eaff,0xc59974,1.15);
  cena.add(sol,sol.target,teto,lampada);
  const retorno=new T.PointLight(0x40ffe2,0,14,2);
  retorno.position.set(0,6.47,-2.44);if(!leve)cena.add(retorno);
  // Cais, nuvens em camadas e sol baixo sobre um panorama cilíndrico.
  // O azimute acompanha a luz direcional. A linha d'água fica abaixo da laje.
  const panorama=texture(leve?2048:4096,leve?448:896,(c,w,h)=>{
   c.save();c.scale(w/4096,h/896);
   const xSol=2048-Math.atan(leste/32)*4096/Tau,hSol=516-68*10.55/Math.hypot(32,leste)*10;
   ret(c,0,0,4096,896,corCeu(c,896,[[0,'#1e5279'],[.23,'#7196b4'],[.385,'#e1baa9'],
    [.505,'#ffb773'],[.576,'#fff1ae'],[.593,'#7798a1'],[.69,'#517e89'],[1,'#0a3443']]));
   for(let j=0;j<112;j++){
    const x=r()*4096,y=82+r()*403,d=12+r()*130,t=1+r()*(504-y)*.075;
    for(let i=0;i<12;i++){
     const a=x+(r()-.5)*d*1.5,b=y+(r()-.5)*t;
     nevoa(c,a,b+1.27*t,d*r(),t*.86,'#ffd6a769');
     nevoa(c,a,b,d*(.25+r()*.43),t*(.69+r()),y<289?'#55678043':'#af727946');
    }
   }
   for(const [d,k] of [[523,'#fe853a8a'],[326,'#ffc963ad'],[137,'#fff4b499'],[54,'#fff5aadb']])
    nevoa(c,xSol,hSol,d,d,k);
   disco(c,xSol,hSol,21,'#fffee2');
   for(let j=0;j<2;j++){
    c.beginPath();c.moveTo(0,526);
    for(let x=0;x<=4096;x+=4){
     const y=(22+8*sin(x*.016)+14*sin(x*.034+j))*(.55+.38*sin(.009*x+j));
     c.lineTo(x,520-y+j*7+r()*1.35);
    }
    c.lineTo(4096,528);c.closePath();c.fillStyle=j?'#8f8184':'#c78366';c.fill();
   }
   // A linha de hotéis acompanha a curva da praia. Torres mais afastadas
   // recebem a bruma do mar e os blocos baixos formam o plano do cais.
   for(let f=0;f<3;f++){
    let x=2077+f*17;
    while(x<2732){
     const d=11+r()*20,y=518-(11+Math.min(1,(x-2076)/125)*(r()*39+18*sin(.059*x)**2))*(1-.285*f);
     const k=['#8f777a','#655866','#746366'][f],sunny=r()>.51;
     ret(c,x,y,d,524-y,k);
     ret(c,x,y,d*.32,524-y,sunny?'#d29871':'#aa8272');
     if(r()>.4)ret(c,x+d*.17,y-2-r()*4,d*.6,7,k);
     if(r()>.68)linha(c,x+.5*d,y-11,x+.5*d,y,k,.85);
     const tipo=r();
     for(let i=y+3;i<518;i+=5){
      if(tipo>.49)ret(c,x+d*.3,i,d*.68,1.6,'#ddac8460');
      else for(let u=x+d*.39;u<x+d-3;u+=3.8)ret(c,u,i,2.3,2.19,r()>.92?'#ffda91':'#414051');
      ret(c,x+.5,i,d*.25,1.74,sunny?'#fde2b0':'#795758');
     }
     x+=d*(.83+.51*r());
    }
    const maresia=c.createLinearGradient(0,431,0,524);
    maresia.addColorStop(0,'#e4bc9500');maresia.addColorStop(1,f===0?'#f6b77c60':'#dbad8e2c');
    ret(c,2077,431,681,93,maresia);
   }
   for(let j=0;j<310;j++){
    const x=2061+702*r();
    disco(c,x,521-r()*3,2+r()*6,j%2?'#3f5557':'#545259');
   }
   ret(c,2049,522,721,4,'#5b5051');
   for(let x=2054;x<=2763;x+=13)disco(c,x,519,1.16,'#ffe2a0');
   for(let j=0;j<7800;j++){
    const x=r()*4096,y=524+285*r()**2,a=abs(x-xSol)<24+120*r();
    ret(c,x,y,1+r()*23,r()*1.75,a?'#ffca7388':r()<.5?'#f7efe454':'#0d2f3d57');
   }
   c.restore();ruido(c,w,h,5);
  });
  const volta=mesh(new T.CylinderGeometry(68,68,89.6,96,1,true),flat(0xffffff,{
   map:panorama,side:T.BackSide,fog:false,toneMapped:false}),0,8.45,0,costa,false);
  volta.name='Horizonte de Costa Clara';
  // Ondas de pouco calado e o rastro da luz solar na água.
  const agua=texture(1024,512,(c,w,h)=>{
   ret(c,0,0,w,h,corCeu(c,h,[[0,'#c39678'],[.33,'#538799'],[1,'#124254']]));
   for(let j=0;j<10000;j++){
    const x=w*r(),y=h*r(),brilho=abs(x-(w*.5+(h-y)*leste/32))<r()*93;
    ret(c,x,y,3+20*r(),r()*2.8,brilho?'#ffe2a197':j%2?'#0d464467':'#cee3ea5a');
   }
  });
  const mar=folha(flat(0xffffff,{map:agua,fog:false}),0,-1.98,-36,130,65,0,-Q,costa);
  mar.name='Mar da enseada';
  // Farol de alvenaria e pequenos veleiros em planos reais, fora do galpão.
  const barcos=[];
  function veleiro(x,z,d){
   const p=group(costa,x,-1.87,z);p.scale.setScalar(d);
   if(typeof marinaOrla!=='undefined'&&marinaOrla.veleiro){
    marinaOrla.veleiro(p,5.25,6.89,1.43,barcos.length);barcos.push(p);return
   }
   bloco(p,marfim,0,0,0,5.1,.7,1.36);bloco(p,teal,0,.32,0,5.25,.095,1.43);
   tubo(breu,V(.29,0,0),V(.29,6.89,0),.043,p);
   for(const s of lados){
    const g=new T.BufferGeometry();
    g.setAttribute('position',new T.Float32BufferAttribute([.28+s*.1,.77,0,.28+s*2.14,.69,0,.28+s*.12,s===1?5.8:6.59,0],3));
    g.computeVertexNormals();
    mesh(g,flat(s>0?0xffedd3:0xffd7a6,{side:T.DoubleSide}),0,0,0,p,false);
   }
   barcos.push(p);
  }
  veleiro(13.98,-27,.83);veleiro(-13.21,-34,1.27);
  if(!leve)veleiro(18.03,-42,.85);
  const torre=group(costa,-20.34,-1.95,-35);
  {
   bloco(torre,0x866d5f,0,0,-1,13.1,1.59,6.79);
   for(let i=0;i<4;i++)tubo(i%2?brasa:marfim,V(0,.79+2.38*i,0),V(0,3.17+2.38*i,0),1.55-.13*i,torre);
   for(const h of [10.32,11.86])tubo(breu,V(0,h,0),V(0,h+.22,0),1.44,torre);
   tubo(quente,V(0,10.54,0),V(0,11.86,0),.876,torre);
   for(let j=0;j<8;j++)tubo(breu,V(cos(j*Q*.5),10.48,sin(j*Q*.5)),V(cos(j*Q*.5),11.88,sin(j*Q*.5)),.057,torre);
   mesh(new T.ConeGeometry(1.45,1,12),cor(brasa),0,12.54,0,torre);
   tubo(azul,V(0,13,0),V(0,14.1,0),.04,torre);
  }
  // Pintura gasta, juntas, passarela segura, drenagem e marcas do carrinho.
  const piso=texture(leve?1024:1536,leve?1024:1536,(c,w,h)=>{
   c.save();c.scale(w/1536,h/1536);ret(c,0,0,1536,1536,'#69747a');
   for(let j=0;j<400;j++)nevoa(c,r()*1536,r()*1536,7+r()*230,18+r()*161,j%3?'#1a2e3f3d':'#cba78644');
   for(let k=0;k<=8;k++){
    const v=k*192;
    for(const [d,t] of [[0,'#192731b0'],[2,'#dde3cc87']]){
     linha(c,0,v+d,1536,v+d,t,1.39);linha(c,v+d,0,v+d,1536,t,1.39);
    }
    for(const j of [0,1536]){
     nevoa(c,j,v,189,368,'#0c1623cd');nevoa(c,v,j,365,144,'#071521cf');
    }
   }
   for(let j=0;j<240;j++){
    let x=192*Math.round(8*r()),y=r()*1536;
    for(let i=0;i<14;i++){
     const a=x+25*r()-11,b=y+15*r()-6;
     linha(c,x,y,a,b,i%3?'#292a2d42':'#b7b7a63b',.87);x=a;y=b;
    }
   }
   // Recorte de sol difuso apoiando a sombra dinâmica dos caixilhos.
   c.save();c.transform(1,0,-leste/32*26/24,1,0,0);c.shadowColor='#ffcb707d';c.shadowBlur=13;
   for(let i=0;i<12;i++)for(let j=0;j<4;j++)ret(c,i*128+6,187+j*323,117,297,leve?'#ffb05998':'#ffd1923a');
   c.restore();
   for(const k of lados){
    for(let j=0;j<13;j++){
     c.strokeStyle='#14202919';c.lineWidth=.6+r()*3;c.beginPath();
     c.arc(949,767,336+j*2.8+35*k,1.59,3.26);c.stroke();
    }
    const x=768+k*521;
    ret(c,x-3,295,7,1152,'#fbbb56');ret(c,x+k*10,295,2,1152,'#f9ecc8');
    for(let j=0;j<9;j++)ret(c,x+k*39,294+j*125,4,57,'#faf2dc');
    for(let j=0;j<8;j++){
     const z=197+j*161;ret(c,x+k*58-12,z,24,124,'#182733');
     for(let i=1;i<28;i++)ret(c,x+k*58-11,z+i*4.4,22,2,'#7d8584');
    }
   }
   ret(c,246,302,1044,8,'#e3ac48');ret(c,246,694,1044,8,'#fdb84a');
   for(let j=0;j<57;j++)linha(c,246+j*18.21,686,253+j*18.21,675,'#f7af43',6.1);
   for(const j of [0,1]){
    ret(c,246,1322+j*22,1044,4,'#efe6c9');
    ret(c,246,1327+j*8,1044,8,'#177779');
   }
   for(const x of [364,564,768,968,1172])nevoa(c,x,501,264,192,'#1113219b');
   for(let j=0;j<9600;j++){
    const x=1536*r(),y=1536*r();
    linha(c,x,y,x+r()**4*21,y+2-r()*4,j%3?'#afb0a756':'#181e3270',.21+r());
   }
   c.restore();ruido(c,w,h,29);
  });
  const cimento=new T.MeshStandardMaterial({map:piso,roughness:.49,metalness:.14,
   bumpMap:leve?null:piso,bumpScale:.009});
  folha(cimento,0,0,1,24.16,26.18,0,-Q).name='Piso industrial';
  const tijolo=texture(1024,512,(c,w,h)=>{
   ret(c,0,0,w,h,'#bfb8a8');ret(c,0,291,w,221,'#18535d');ret(c,0,292,w,9,'#d59e54');
   for(let j=0;j<15;j++)for(let k=0;k<18;k++){
    const x=k*64-(j%2)*32,y=j*34;
    ret(c,x,y,63,33,r()>.5?'#eddcb211':'#08131617');
    if(j<2)ret(c,x+14*r(),0,r()*8,r()*133,'#84522e18');
   }
   for(let i=0;i<65;i++)nevoa(c,r()*w,h,12+r()*130,12+r()*154,'#0c14209d');
   ruido(c,w,h,24);
  });
  tijolo.repeat.x=2;
  const parede=matte(0xffffff,{map:tijolo});
  const vidro=texture(512,512,(c,w,h)=>{
   ret(c,0,0,w,h,'#426c7710');
   for(let j=0;j<94;j++)ret(c,w*r(),0,1+4*r(),100*r(),'#424c481b');
   for(let j=0;j<12;j++)linha(c,j*36,-10,j*36-226,h,'#ecf4fe0b',7+6*r());
   for(let j=0;j<24;j++)nevoa(c,r()*w,h,10+60*r(),30+50*r(),'#e7d9b22b');
  });vidro.repeat.set(6,3);
  const vitral=flat(0xf5ebe1,{map:vidro,transparent:true,depthWrite:false});
  // Os contraventamentos ocupam apenas as baias externas. O vão central
  // permite ver a costa por cima da máquina e através dos coletores.
  for(const [x,z,ry,l,n] of [[0,-12,0,24,12],[-12,1,Q,26,13],[12,1,-Q,26,13]]){
   const local=(u,a,f)=>V(x+u*cos(ry)+f*sin(ry),a,z-u*sin(ry)+f*cos(ry));
   function b(k,u,y,f,w,h,d){const p=local(u,y,f);cx(k,p.x,y,p.z,w,h,d,0,ry)}
   b(azul,0,.61,-.18,l,1.22,.32);
   folha(parede,x,.6,z,l,1.2,ry);
   for(let j=0;j<=n;j++){
    const u=j*2-l/2;
    b(azul,u,6.4,0,j%3===0?.253:.082,10.45,.18);
    b(aco,u,6.4,.096,.06,10.45,.04);
   }
   for(const y of [1.2,3.15,5.12,7.08,9.05,11.14]){
    b(azul,0,y,.028,l,.095,.156);
    b(zinco,0,y+.046,.086,l,.023,.093);
   }
   for(const s of lados){
    const u=s*(l/2-.24);
    tubo(aco,local(u,1.25,.19),local(u-s*3.42,9.05,.19),.069,estrutura);
    tubo(aco,local(u,9.05,.23),local(u-s*3.42,1.25,.23),.069,estrutura);
   }
   if(!leve)folha(vitral,x,6.26,z,l,10.11,ry);
   b(azul,0,11.48,0,l,.71,.218);
  }
  // Estrutura de aço rebitada com terças contínuas e tirantes em V.
  cx(azul,0,11.73,1,24.25,.27,26.19);
  for(let j=-24;j<=24;j++)cx(aco,j*.497,11.563,1,.042,.084,26);
  for(const z of [-11.73,-5.56,1,7.47,13.74]){
   for(const s of lados){
    const x=11.39*s;
    cx(azul,x,5.61,z,.342,11.24,.427);
    for(const k of lados)cx(aco,x,5.61,z+.21*k,.507,11.26,.087);
    cx(breu,x,.46,z,.73,.92,.78);cx(ocre,x,.92,z,.759,.071,.809);
    for(let i=0;i<4;i++)cx(ocre,x-s*.374,.214+i*.174,z,.021,.079,.755,0,0,0);
    tubo(aco,V(x,8.05,z),V(x-s*2.69,10.97,z),.114,estrutura);
   }
   for(const y of [10.21,11.32])cx(azul,0,y,z,23.37,.148,.28);
   for(let j=-10;j<10;j++)cx(aco,(j+.5)*1.134,10.77,z,1.58,.084,.123,0,0,j%2?.772:-.772);
   for(const x of [-8.71,-4.28,0,4.28,8.71]){
    cx(breu,x,10.053,z,2.26,.158,.47);
    cx(x===0?quente:fria,x,9.963,z,2.02,.053,.32);
   }
  }
  // Ponte rolante estacionada acima do corredor. Talha e cabo recolhidos.
  for(const s of lados){
   cx(azul,s*10.74,8.41,1,.7,.56,25.9);
   cx(zinco,s*10.74,8.76,1,.27,.157,25.92);
   cx(ocre,0,9.051,7+s*.5,22.43,.589,.289);
   for(const y of [8.782,9.341])cx(cobre,0,y,7+s*.5,22.47,.084,.414);
   for(const x of [-9.79,-8.86,8.86,9.79]){
    cx(breu,x,9.04,7+s*.5,.387,.59,.318,0,0,-.35);
   }
  }
  cx(breu,-5,9.415,7,2.66,.35,2.26);cx(ocre,-5,8.801,7,2.2,.78,1.39);
  for(const s of lados)tubo(preto,V(-5+s*.56,8.59,7),V(-5+s*.128,6.64,7),.028);
  cx(ocre,-5,6.58,7,.457,.58,.42);
  mesh(new T.TorusGeometry(.197,.062,8,17,4.82),cor(breu),-5,6.15,7,estrutura).rotation.z=1.37;
  // Parede de serviço oposta à enseada. Porta de enrolar, acesso de
  // pedestres, abrigos de mangueira e ventilação de exaustão.
  cx(aco,0,5.77,14.12,24.19,11.6,.28);
  const fundo=folha(parede,0,3.49,13.963,24,7,PI);
  fundo.name='Saída de serviço';
  cx(breu,0,3.14,13.812,7.59,6.3,.294);
  for(let j=0;j<49;j++){
   cx(aco,0,.12+j*.12,13.63,7.18,.13,.108,.095);
   cx(azul,0,.078+j*.12,13.583,7.16,.018,.036);
  }
  for(const s of lados){
   for(let i=0;i<8;i++)cx(i%2?azul:ocre,s*3.68,.134+i*.267,13.53,.252,.261,.29);
   cx(breu,6.34*s,1.35,13.73,1.69,2.7,.253);
   cx(teal,6.34*s,1.26,13.548,1.48,2.52,.138);
   cx(azul,6.34*s,1.82,13.46,.82,.59,.083);
   cx(zinco,6.34*s,1.059,13.34,1.384,.092,.131);
   cx(verde,6.34*s,2.943,13.53,.97,.34,.158);
   cx(brasa,8.19*s,1.34,13.621,1.04,1.25,.41);
   mesh(new T.TorusGeometry(.29,.07,6,24),cor(marfim),8.19*s,1.39,13.396,estrutura);
   tubo(brasa,V(8.89*s,.13,13.15),V(8.89*s,1.07,13.15),.135);
   cx(azul,8.89*s,1.156,13.15,.26,.126,.147);
   for(const z of [-10.65,-4.45,2.14,8.66]){
    const x=s*10.55;
    cx(azul,x,.31,z,1.66,.62,.93);
    cx(aco,x,3.501,z,.151,6.74,.152);
    cx(aco,x,6.537,z,1.947,.168,.22);
    for(const a of [-.51,.51])cx(ocre,x+a,6.693,z,.077,.077,.26);
   }
   // Coletores metálicos periféricos, todos independentes do conjunto didático.
   for(const d of [-.413,.407]){
    const x=s*(10.61+d);
    tubo(zinco,V(x,6.94,-11.51),V(x,6.94,12.69),.222);
    tubo(zinco,V(x,6.99,12.62),V(x,.22,12.62),.226);
    for(const z of [-10.65,-7,-4.45,-.51,2.14,5.47,8.66,11.66]){
     tubo(aco,V(x,6.94,z-.082),V(x,6.94,z+.082),.254);
     tubo(cobre,V(x,6.94,z+.085),V(x,6.94,z+.119),.251);
    }
   }
   // Passadiços e guarda-corpos laterais.
   cx(breu,10.51*s,4.54,.45,1.966,.18,24.75);
   cx(aco,9.501*s,4.61,.45,.129,.28,24.8);
   for(const h of [5.11,5.659])tubo(ocre,V(9.57*s,h,-11.84),V(9.57*s,h,12.76),.036,estrutura);
   for(let j=0;j<16;j++)cx(ocre,9.57*s,5.07,-11.84+j*1.641,.063,1.21,.062);
   for(const d of [-.34,.34])tubo(ocre,V(s*9.43,.12,7+d),V(s*9.43,5.62,7+d),.042);
   for(let j=0;j<16;j++)tubo(zinco,V(s*9.43,.27+j*.28,6.66),V(s*9.43,.27+j*.28,7.34),.035);
   // Armários de comando com aletas, puxadores e botão de parada.
   for(let j=0;j<3;j++){
    const x=10.68*s,z=-1.4+j*1.04;
    cx(azul,x,.16,z,1.159,.33,1.015);cx(zinco,x,1.24,z,1,2.13,1.008);
    for(let k=0;k<7;k++)cx(aco,x-.51*s,.464+k*.066,z,.047,.038,.684);
    cx(breu,x-.51*s,1.71,z,.074,.35,.529);
    cx(teal,x-.55*s,1.73,z,.014,.25,.425);
    cx(ocre,x-.53*s,1.373,z-.19,.107,.155,.163);
    tubo(brasa,V(x-.587*s,1.373,z-.19),V(x-.643*s,1.373,z-.19),.045);
    cx(azul,x-.56*s,1.121,z+.36,.119,.282,.049);
   }
  }
  const helices=[];
  for(const x of [-7,0,7]){
   const y=8.644,z=13.545;
   tubo(preto,V(x,y,z+.21),V(x,y,z+.38),1.579,estrutura);
   mesh(new T.TorusGeometry(1.532,.092,8,40),cor(zinco),x,y,z+.1,estrutura);
   const helice=group(cena,x,y,z);
   helice.name='Exaustor';
   for(let j=0;j<7;j++){
    const a=j*Tau/7;
    bloco(helice,aco,cos(a)*.81,sin(a)*.81,0,1.25,.287,.07,0,0,a+.25);
   }
   tubo(zinco,V(0,0,-.15),V(0,0,.133),.272,helice);
   helices.push(helice);
   for(let j=-8;j<=8;j++){
    const a=j*.17;
    cx(azul,x+a,y,z-.226,.03,Math.sqrt(1.52**2-a*a)*2,.047);
   }
  }
  // Identidade da usina. Uma onda de cobre e três linhas de vento.
  const marca=texture(2048,232,(c,w,h)=>{
   ret(c,0,0,w,h,corCeu(c,h,[[0,'#21515c'],[1,'#102937']]));
   for(let j=0;j<176;j++)ret(c,r()*w,r()*h,2+r()*62,.9,'#ceb4931c');
   ret(c,3,6,w-6,5,'#ec9a45');ret(c,3,217,w-6,4,'#da9344');
   disco(c,159,114,79,'#ffac4d');
   for(let j=0;j<3;j++){
    c.beginPath();c.lineWidth=13;c.strokeStyle=j?'#e4faf2':'#087e83';
    const y=111+j*21;c.moveTo(38,y);c.bezierCurveTo(97,y-55,185,y+47,269,y-19);c.stroke();
   }
   c.fillStyle='#fff1cc';c.textAlign='center';c.textBaseline='middle';
   c.font='900 146px Arial';c.fillText('CENTRAL DOS VENTOS',1124,126,1678);
   for(const x of [18,2027])for(const y of [28,201])disco(c,x,y,5,'#abc5c0');
   ruido(c,w,h,7);
  });
  cx(breu,0,9.81,-8.22,11.953,1.405,.362);
  for(const x of [-5.346,0,5.346])cx(aco,x,10.92,-8.19,.071,1.6,.11);
  const painel=folha(flat(0xffffff,{map:marca,fog:false}),0,9.81,-8.028,11.78,1.286);
  painel.name='CENTRAL DOS VENTOS';
  const sinal=flat(0xffaa4f),faixas=group(cena);
  sinal.name='Luz de operação';
  for(const s of lados){
   bloco(faixas,sinal,6.071*s,9.81,-8.114,.113,1.408,.248);
   bloco(faixas,sinal,9.423*s,4.608,.46,.04,.061,24.68);
   bloco(faixas,sinal,3.911*s,2.351,13.7,.082,4.7,.18);
   for(const z of [-11.73,-5.56,1,7.47,13.74]){
    bloco(faixas,sinal,s*11.21,3.06,z,.052,.978,.265);
   }
  }
  bloco(faixas,sinal,0,9.05,-8.199,11.966,.046,.308);
  // Lotes de material por família. As peças móveis ficam em lotes próprios.
  function unir(g,acabamento,sombra){
   soldar(g,true);
   for(const m of g.children){
    if(!m.isMesh)continue;
    if(!m.material.map){
     m.material=acabamento&&m.material.isMeshLambertMaterial?acabamento:m.material.clone();
    }
    m.castShadow=sombra&&!leve&&!m.material.isMeshBasicMaterial;
    m.receiveShadow=sombra&&!m.material.isMeshBasicMaterial;
   }
  }
  const inox=new T.MeshStandardMaterial({vertexColors:true,metalness:.67,roughness:.31});
  unir(estrutura,null,true);unir(metal,inox,true);unir(torre,null,false);
  for(const p of helices)unir(p,inox,false);
  soldar(faixas);
  let poeira;
  if(!leve&&!calmo){
   const g=new T.BufferGeometry(),p=[];
   for(let j=0;j<248;j++)p.push(17*r()-8.5,.32+r()*9,19*r()-9.54);
   g.setAttribute('position',new T.Float32BufferAttribute(p,3));
   const m=new T.PointsMaterial({size:.032,map:gaussian,color:0xffefb0,opacity:.58,transparent:true,
    depthWrite:false,blending:T.AdditiveBlending});
   poeira=new T.Points(g,m);poeira.name='Partículas à contraluz';cena.add(poeira);
  }
  const inicio=new T.Color(0xffa243),fim=new T.Color(0x3effd3);
  let giro=0;
  function animar(dt,t,nivel,ativo){
   const carga=Math.min(1,Math.max(0,nivel));
   sinal.color.copy(inicio).lerp(fim,ativo?1:carga*.78);
   retorno.intensity=1.85+8*carga+(ativo?6:0);
   if(calmo)return;
   giro=(giro+Math.max(0,dt)*(.59+carga*2.11))%Tau;
   for(let j=0;j<helices.length;j++)helices[j].rotation.z=giro+j*Q;
   for(let j=0;j<barcos.length;j++){
    const b=barcos[j];b.position.y=-1.87+.124*sin(.913*t+j);b.rotation.z=.065*sin(1.043*t+3*j);
   }
   if(poeira)poeira.position.set(1.6*sin(.149*t),.54*sin(.329*t),.64*cos(.222*t));
  }
  animar(0,0,0,false);
  return {cena,animar};
 }
 return {criar};
})();
