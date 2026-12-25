'use strict';
// Ramal Praia do Sol → Mirante. As coordenadas do ramal usam -Z em direção ao alto.
const baia36=(()=>{
 const B=linha36,ang=-Math.atan2(.8,.6),D=B.D,h=9;
 const emTerra=V(58,0,207);
 let ilha=null,panorama=null,entrada=null,ruido=null;
 function terreno(g,longe=false){
  // Afloramento vulcânico, gerado uma vez com anéis irregulares.
  const p=[],idx=[],cor=[],w=111,n=longe?22:77;
  const topo=u=>u<.20?80.3:u<.30?80.3-(u-.20)*57:u<.665?74.6-(u-.30)*176:10.36-(u-.665)*48;
  for(let i=0;i<=n;i++)for(let j=0;j<w;j++){
   const u=i/n,r=74*u,a=TAU*j/w,py=topo(u);
   const ru=1+(.094*Math.sin(7*a+py*.016)+.066*Math.sin(13*a+py*.035)+.052*Math.sin(15*a+.2*Math.sin(py*.25))+.026*Math.cos(37*a+py*.064)+.08*Math.cos(a))*Math.min(1,u*3);
   const x=r*ru*Math.cos(a),z=r*ru*Math.sin(a);
   const m=Math.min(1,Math.max(0,(u-.17)*12));
   let y=py+m*(Math.min(1,Math.max(.1,(py+6)/32))*(Math.sin(3*a)*4+Math.sin(8*a+.15*py)*2.3+Math.sin(24*a+py*.35))+.43*Math.sin(45*a+py*1.25));
   // Deixe ambas as faixas de chegada desimpedidas por baixo da plataforma.
   if(z>-5&&Math.abs(x)<9.8)y=Math.min(y,78.4-.21*Math.max(0,z));
   p.push(x,y,z-D);
   let c=new T.Color(0x865e4f).lerp(new T.Color(0xd3a478),.48+.25*Math.cos(2.18*y)+.22*Math.sin(26*a+.11*y));
   const musgo=Math.max(0,Math.min(1,Math.cos(a*16+.087*y)+.2*Math.sin(a*22)));
   c.lerp(new T.Color(0x456249),y>74?.88:y<3?.04:musgo*.8);
   if(y<3.3)c.lerp(new T.Color(y<.4?0x6b4b42:0xeac48b),.7);
   cor.push(c.r,c.g,c.b);
   if(i){
    const k=(i-1)*w+j,l=(i-1)*w+(j+1)%w;
    idx.push(k,l,l+w,k,l+w,k+w)
   }
  }
  const geo=new T.BufferGeometry();
  geo.setAttribute('position',new T.Float32BufferAttribute(p,3));geo.setAttribute('color',new T.Float32BufferAttribute(cor,3));geo.setIndex(idx);
  geo.computeVertexNormals();const m=matte(0xffffff,{vertexColors:true,side:T.DoubleSide});
  const albedo=ruido??=texture(256,256,c=>{
   const d=c.createImageData(256,256);
   let j=23;for(let k=0;k<d.data.length;k+=4){
    j=(Math.imul(1664525,j)+1013904223)>>>0;
    d.data[k]=d.data[k+1]=d.data[k+2]=157+(j>>>25);d.data[k+3]=255
   }c.putImageData(d,0,0)
  });
  m.onBeforeCompile=s=>{
   s.uniforms.rocha36={value:albedo};
   s.vertexShader='varying vec3 pt36;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\npt36=position;');
   s.fragmentShader='varying vec3 pt36; uniform sampler2D rocha36;\n'+s.fragmentShader.replace('#include <color_fragment>',`#include <color_fragment>
    vec2 p36=vec2(pt36.x+pt36.z*.38,pt36.y+pt36.z*.39);
    float t36=texture2D(rocha36,p36*.12).r*.27+texture2D(rocha36,p36*.011).r*.53+texture2D(rocha36,p36*.003).r*.20;
    diffuseColor.rgb*=.1+t36*t36*1.14;`)
  };
  mesh(geo,m,0,0,0,g,true)
 }
 function fixos(g,longe=false){
  const listas=new Map(),metal=matte(0xffffff),aceso=flat(0xffffff);
  const pedra=new T.IcosahedronGeometry(1,longe?0:1),pino=new T.CylinderGeometry(.7,1,1,longe?6:10);
  let seed36=1994;
  const rnd=()=>((seed36=(Math.imul(seed36,1664525)+1013904223)>>>0)/4294967296);
  function lote(geo,c,x,y,z,sx,sy,sz,rot=new T.Euler(),m=metal){
   const k=geo.uuid+m.uuid;if(!listas.has(k))listas.set(k,{geo,m,itens:[]});
   listas.get(k).itens.push([new T.Matrix4().compose(V(x,y,z),rot.isQuaternion?rot:new T.Quaternion().setFromEuler(rot),V(sx,sy,sz)),c])
  }
  function barra(a,b,d,w,c,m){
   const p=a.clone().lerp(b,.5),l=b.clone().sub(a);
   lote(cube,c,p.x,p.y,p.z,d,w,l.length(),new T.Quaternion().setFromUnitVectors(V(0,0,1),l.normalize()),m)
  }
  const gelo=0xede6cd,azul=0x234451,coral=0xf36a4b;
  // Pilares de concreto e escada de acesso à estação baixa.
  for(const z of [-4.4,2.8,9.3])for(const x of [-8,0,8]){
   lote(pino,0x9d9287,x,3.25,z,.52,10.65,.52);
   lote(cyl,azul,x,1.33,z,.68,.5,.68);
   lote(cyl,coral,x,1.76,z,.58,.36,.58);
   if(x===0)continue;
   barra(V(x,1,z),V(0,8.28,z),.31,.35,gelo)
  }
  for(const y of [9,81])for(const z of [-4.4,2.8,9.3]){
   const zz=y===9?z:-D-z;
   lote(cube,azul,0,y-(y===9?.81:2.54),zz,19.55,.43,1.1)
  }
  // Escadaria inclinada entre a bilheteria e a estação. Elimine as quinas
  // soltas fazendo coincidir todos os degraus com os patamares.
  const deg=50,ini=10.82,fim=30;
  for(let i=0;i<deg;i++){
   const z=ini+(i+.5)*(fim-ini)/deg,y=8.96-i*.18;
   lote(cube,gelo,0,y-.106,z,3.86,.21,.39);
   if(i%5===0)for(let s of [-1,1])lote(cube,azul,s*1.87,y+.41,z,.06,1.43,.06)
  }
  for(let s of [-1,1]){
   for(const dy of [-.4,.5,1.09])barra(V(s*1.87,8.96+dy,ini),V(s*1.87,-.04+dy,fim),dy<0?.24:.085,dy<0?.7:.072,dy===1.09?coral:azul);
   for(let j=0;j<3;j++)lote(cube,0x8899a1,s*1.85,3.9-j*1.55,ini+2.3+j*6.3,.22,9.5-j*3.25,.32)
  }
  for(const x of [-8,0,8])for(const z of [-4.4,2.8,9.3]){
   lote(cube,azul,x,78.2,-D-z,.48,5,.48)
  }
  for(let j=0;j<182;j++){
   const a=j*2.3999,r=61+rnd()*14;
   lote(pedra,j%4?0x846953:0xa98867,r*Math.cos(a),rnd()*.83-1,-D+r*Math.sin(a),1+rnd()*3,1+rnd()*2.35,1+rnd()*3,new T.Euler(rnd(),a,rnd()))
  }
  const coqueiro=scene.getObjectByName('Coqueiros · detalhe '+(longe?2:0));
  for(let j=0;j<43;j++){
   const a=j*2.39996,r=12+rnd()*1.38,x=r*Math.cos(a),z=r*Math.sin(a);
   if((z>0&&Math.abs(x)<10)||z<0&&Math.abs(x)<3)continue;
   const alto=.34+rnd()*.35;
   if(coqueiro)lote(coqueiro.geometry,0xfff1d9,x,79.86,z-D,alto,alto,alto,new T.Euler(.02,a,.025),coqueiro.material)
  }
  // Cabos do ramal.
  const n=longe?48:180;
  for(const side of [-4,4]){
   const pts=[];
   for(let j=0;j<=n;j++){const x=D*j/n;pts.push(V(side,B.va+B.plano(x),-x))}
   const curva=new T.CatmullRomCurve3(pts);
   const cable=mesh(new T.TubeGeometry(curva,n,.04,longe?5:8,false),matte(0x273339),0,0,0,g,false);
   cable.name='Cabo de tração';
   if(longe)continue;
   for(const x of [0,D]){
    const uniao=mesh(new T.SphereGeometry(.04,24,16),cable.material,side,B.va+B.plano(x),-x,g,false);
    uniao.name='Junta do cabo'
   }
  }
  for(const {geo,m,itens} of listas.values()){
   const b=new T.InstancedMesh(geo,m,itens.length);
   itens.forEach(([p,c],i)=>{b.setMatrixAt(i,p);b.setColorAt(i,new T.Color(c))});b.castShadow=b.receiveShadow=m===metal;g.add(b)
  }
 }
 function sensor(g,s,k){
  const a=group(g,-4,B.va+B.ponto(s).h,-B.ponto(s).x);
  const luz=flat(0x9bfff2,{transparent:true,opacity:.76,depthWrite:false});
  const aro=mesh(new T.TorusGeometry(5.35,.075,6,64),luz,0,-3.28,0,a,false);
  const coroa=mesh(new T.TorusGeometry(5.64,.018,5,64),luz,0,-3.28,0,a,false);
  const textura=texture(512,128,c=>c.clearRect(0,0,512,128));
  const placa=mesh(plane,flat(0xffffff,{map:textura,transparent:true,side:T.DoubleSide}),0,3.52,0,a,false);
  placa.scale.set(8,2,1);
  let chave='';
  return (p,d,v)=>{
   a.visible=!!p&&p.s>d.s+1.2&&p.s-d.s<200;
   if(!a.visible)return;
   placa.visible=v!==2;
   const estado=p.v!==null?p.ok?1:-1:d.v>p.max?-1:d.v>=p.min?1:0;
   const cor=estado<0?'#ff7953':estado===1?'#62ffd6':'#ffdb70';
   luz.color.set(cor);
   const str=(k+1)+'   /   '+p.min+' – '+p.max+' m/s';
   if(str+cor===chave)return;
   chave=str+cor;
   const c=textura.image.getContext('2d');
   c.clearRect(0,0,512,128);c.fillStyle='#04182adc';c.beginPath();c.roundRect(2,2,508,124,24);c.fill();
   c.fillStyle=cor;c.textAlign='center';c.font='bold 58px Arial';c.fillText(str,256,85);
   textura.needsUpdate=true
  }
 }
 function portal(g){
  // O pórtico na praia permanece idêntico nas duas escalas.
  if(entrada){g.add(entrada);return}
  const placa=flat(0xffffff,{map:texture(1024,256,c=>{
   c.fillStyle='#07223d';c.fillRect(0,0,1024,256);
   c.fillStyle='#ff674e';c.fillRect(0,232,1024,24);
   c.fillStyle='#fff2d3';c.font='italic 900 125px Arial';c.textAlign='center';c.fillText('CÉU DE SAL',512,127);
   c.fillStyle='#87fff4';c.font='bold 50px Arial';c.fillText('TELEFÉRICO    /    MIRANTE',512,201)
  })});
  const letreiro=entrada=group(g);letreiro.rotation.y=-Math.PI/2-ang;
  const p1=V(24,0,225).sub(emTerra).applyAxisAngle(V(0,1,0),-ang);
  letreiro.position.copy(p1);
  const aco=matte(0x19394b);
  for(let i of [-1,1]){
   box(letreiro,aco,i*2.42,1.64,0,.136,3.6,.136);
   box(letreiro,matte(0xff7150),i*2.42,.53,0,.22,1.2,.22)
  }
  box(letreiro,aco,0,3.27,0,5.33,1.31,.19);
  for(let i of [-1,1]){
   const sign=mesh(plane,placa,0,3.27,.096*i,letreiro,false);sign.scale.set(5.25,1.25,1);sign.rotation.y=i<0?Math.PI:0
  }
  const tapete=mesh(plane,matte(0xffffff,{map:texture(256,512,c=>{
   c.fillStyle='#55352a';c.fillRect(0,0,256,512);
   for(let j=0;j<20;j++){c.fillStyle=j%2?'#d49a6e':'#c0855f';c.fillRect(0,25.6*j,256,24)}
   c.fillStyle='#fce9c8';c.fillRect(6,0,5,512);c.fillRect(245,0,5,512)
  })}),0,-.088,-4.8,letreiro,false);
  tapete.rotation.x=-Math.PI/2;tapete.scale.set(3.8,11,1);
  const aro=mesh(new T.RingGeometry(1.28,1.38,48),flat(0x61ffda,{side:T.DoubleSide}),0,-.076,1.55,letreiro,false);aro.rotation.x=-Math.PI/2
 }
 // Longe das estações, preserva-se o contorno do telhado, do costão e das
 // cabines. Os bancos, os mecanismos, as portas e os painéis de leitura
 // pertencem à vista próxima. A missão sempre usa o modelo completo.
 function caixas(pai,nome,mat,preencher){
  const itens=[],pose=new T.Object3D();
  preencher((cor,x,y,z,w,h,d,rx=0,ry=0,rz=0)=>{
   pose.position.set(x,y,z);pose.rotation.set(rx,ry,rz);pose.scale.set(w,h,d);
   pose.updateMatrix();itens.push([pose.matrix.clone(),new T.Color(cor)])
  });
  const malha=new T.InstancedMesh(cube,mat,itens.length);
  itens.forEach(([p,c],i)=>{malha.setMatrixAt(i,p);malha.setColorAt(i,c)});
  malha.name=nome;malha.castShadow=malha.receiveShadow=!(mat.isMeshBasicMaterial||mat.transparent);
  pai.add(malha)
 }
 function estacaoDistante(g,i,metal,luz){
  const r=group(g,0,h+i*B.H,-i*D);r.rotation.y=PI*i;
  const tinta=i?0xc14626:0x00757b,azul=0x153642,gelo=0xe9e6d9;
  const altura=x=>9.365-.0214*x*x;
  function teto(parte,cor,z,d,esp,desce){
   for(let j=-6;j<6;j++){
    const dx=9.8/6,x=j*dx,y=altura(x),dy=altura(x+dx)-y;
    parte(typeof cor==='function'?cor(j):cor,x+dx/2,y+dy/2-desce,z,Math.hypot(dx,dy)+.01,esp,d,0,0,Math.atan2(dy,dx))
   }
  }
  caixas(r,'Estação · contorno',metal,p=>{
   p(tinta,0,-.21,6.521,19.4,.42,8.414);
   p(tinta,0,-.21,-1.573,4.4,.42,7.774);
   teto(p,gelo,2.498,16.566,.157,0);
   // Vista de baixo a partir da areia, com o forro de madeira e a claraboia.
   teto(p,j=>j===-1||j===0?0x9ab4c5:0xab673e,2.506,16.202,.07,.126);
   for(const z of [-4.057,2.129,6.265,9.416])teto(p,0x24353f,z,.245,.298,.21);
   for(const z of [-5.735,10.731]){
    teto(p,tinta,z,.472,.19,.107);
    p(azul,0,8.041,z,9.022,1.991,.274)
   }
   for(const s of [-1,1]){
    p(tinta,7.75*s,-.21,-1.573,3.9,.42,7.774);
    for(let j=0;j<=9;j++)p(0x24353f,9.575*s,.56,-5.363+j*1.776,.064,1.096,.064);
    p(azul,9.575*s,1.11,2.63,.085,.09,16);
    p(tinta,9.575*s,.946,2.63,.071,.063,16);
    p(azul,7.75*s,.155,-5.36,3.71,.061,.051);
    p(azul,7.75*s,1.11,-5.36,3.71,.091,.085);
    p(tinta,9.794*s,altura(9.794)-.072,2.502,.174,.276,16.524);
    p(azul,8.831*s,3.04,.179,.181,.855,3.416);
    for(const z of [-.987,1.345])p(0x677c82,8.831*s,5.502,z,.069,4.164,.069);
    p(0x24353f,4*s,5.4,3.125,.08,.08,6.25);
    for(const z of [-4.057,2.129,6.265,9.416]){
     p(azul,8.743*s,3.81,z,.372,7.62,.372);
     p(azul,7.265*s,6.72,z,.249,4.38,.249,0,0,.715*s)
    }
   }
   p(azul,0,4.486,6.25,15.741,.414,1.17);
   p(0x10242f,0,3.638,6.25,4.438,.991,.215);
   p(tinta,0,6.47,6.25,1.29,3.04,1.29)
  });
  caixas(r,'Estação · luz',luz,p=>{
   for(const z of [-5.735,10.731])teto(p,0xffe8bb,z,.217,.05,.295);
   for(const s of [-1,1]){
    p(0xfff7d9,7.719*s,7.497,2.52,.16,.08,15.434);
    for(const u of [1.956,5.339,9.732])p(0xfff7d9,u*s,altura(u)-.425,2.5,.087,.046,16.586)
   }
  });
  const anel=mesh(new T.TorusGeometry(3.84,.21,4,20),matte(tinta),0,5.4,6.25,r);
  anel.rotation.x=PI/2;
  const roda=group(r,0,5.4,6.25);
  caixas(roda,'Polia distante',metal,p=>{
   for(let j=0;j<9;j++)p(tinta,0,0,0,.192,.309,7.55,0,j*PI/9);
   p(0x24353f,0,0,0,1.42,.504,1.42)
  });
  const letreiro=flat(0xffffff,{map:texture(384,96,c=>{
   c.fillStyle='#12303e';c.fillRect(0,0,384,96);
   c.fillStyle=i?'#b34022':'#05696d';c.fillRect(0,60,384,36);
   c.fillStyle='#ffb443';c.beginPath();c.arc(40,30,21,PI,2*PI);c.fill();
   c.fillStyle='#49ded2';c.fillRect(15,36,50,4);c.fillRect(15,45,50,4);
   c.fillStyle='#fff8e6';c.textAlign='center';c.font='900 49px Arial';
   c.fillText('CÉU DE SAL',224,47,294);c.font='900 30px Arial';
   c.fillText(i?'MIRANTE':'PRAIA DO SOL',192,88)
  })});
  for(const s of [-1,1]){
   const placa=mesh(plane,letreiro,0,8.04,s>0?10.875:-5.869,r,false);
   placa.scale.set(8.91,1.922,1);placa.rotation.y=s>0?0:PI
  }
  return roda
 }
 function cabineDistante(g,i,vidro){
  const raiz=group(g),tom=i?0x009e9c:0xf14934,azul=0x0d293c,gelo=0xfff5dd;
  raiz.name='Cabine distante 0'+(i+1);
  // As mesmas duas chamadas do modelo distante, agora com tampa, base
  // e vidro de cantos curvos, roldanas, bancos e suspensão em escala.
  const l=veicular57.lote(),v=frota56.lote57(false),p=(...a)=>l.bloco(...a);
  {
   p(0xa5bec9,0,-1.161,0,.195,2.396,.195);
   p(0x334958,0,-.102,0,.421,.295,.91);
   for(const s of [-1,1]){
    veicular57.disco(l,0x142434,0,.227,s*.243,.194,.185,'x',12);
    veicular57.disco(l,0x657687,0,.227,s*.243,.112,.542,'x',10);
    l.fio(0x637583,[[s*.598,-2.474,.011],[s*.112,-2.033,.011],[s*.089,-1.263,.011]],.051,5)
   }
   p(azul,0,-2.419,0,1.442,.188,.896);
   const tapa=(cor,y,w,h,d)=>veicular57.caixa(l,cor,0,y,0,w,h,d,.491,3);
   tapa(tom,-2.732,3.148,.42,4.107);
   tapa(gelo,-2.924,3.165,.067,4.121);
   tapa(tom,-5.269,3.109,.883,4.092);
   tapa(gelo,-4.861,3.124,.12,4.12);
   tapa(azul,-4.758,3.121,.094,4.115);
   tapa(azul,-5.437,3.145,.049,4.14);
   tapa(azul,-5.719,2.711,.134,3.683);
   for(const s of [-1,1]){
    p(azul,0,-5.149,s*2.061,1.984,.405,.042);
    p(tom,s*1.444,-3.87,0,.128,1.86,.085);
    p(azul,s*.544,-2.494,0,.147,.131,2.908);
    p(0xa5bec9,0,-2.439,s*1.102,.91,.188,.649);
    p(azul,0,-2.332,s*1.102,.71,.035,.498);
    p(azul,0,-2.753,s*2.077,1.238,.203,.037);
    p(gelo,0,-2.748,s*2.1,.91,.077,.024);
    p(azul,s*1.552,-3.027,0,.118,.115,3.015);
    p(0xa5bec9,s*1.561,-4.361,0,.062,.334,.163);
    p(azul,s*1.511,-4.411,0,.037,.677,.059);
    p(0x264759,0,-4.907,s*1.733,2.322,.39,.379);
    p(0xabbfc9,0,-4.418,s*1.773,2.423,.054,.059);
    p(0xa5bec9,0,-3.182,s*1.183,2.354,.059,.055);
    for(let k=-1;k<=1;k++)veicular57.caixa(l,0x496974,.689*k,-4.656,s*1.561,.651,.141,.521,.086,2);
    for(let k=-2;k<=2;k++)p(0x768c96,0,-2.313,s*1.102+k*.089,.691,.028,.036);
    for(const a of [-1,1]){
     p(tom,s*1.326,-3.87,a*1.89,.25,1.86,.23);
     p(azul,s*1.48,-4.197,a*.766,.103,2.42,.105);
     p(azul,s*1.019,-3.91,a*1.975,.084,1.804,.074);
     p(0xe9ac61,s*1.174,-3.845,a*1.183,.053,.82,.059);
     p(azul,s*1.294,-5.141,a*2.039,.244,.214,.042);
     p(0xffb544,s*1.294,-5.174,a*2.07,.174,.054,.022);
     p(gelo,s*1.294,-5.099,a*2.07,.174,.047,.023)
    }
   }
  }
  l.montar(raiz,undefined,'Cabine · contorno',true);
  v.pele(0,24,1,(u,t)=>{
   const i=Math.round(24*u)%24,j=Math.floor(i/6);
   const a=(j+i%6/5)*Math.PI/2;
   return [(j===0||j===3?1:-1)*1.039+.445*Math.cos(a),
    -4.762+1.839*t,(j<2?1:-1)*1.534+.445*Math.sin(a)]
  },true);
  const janela=v.montar(raiz,vidro,'Cabine · vidro');
  janela.castShadow=janela.receiveShadow=false;
  return raiz
 }
 function paisagem(){
  const g=group(),metal=matte(0xffffff),luz=flat(0xffffff);
  const vidro=new T.MeshPhongMaterial({color:0x42758f,transparent:true,opacity:.57,depthWrite:false});
  g.name='Céu de Sal · paisagem';g.position.copy(emTerra);g.rotation.y=ang;
  terreno(g,true);fixos(g,true);portal(g);
  const cab=[],rodas=[];
  for(let i=0;i<2;i++){
   rodas.push(estacaoDistante(g,i,metal,luz));
   cab.push(cabineDistante(g,i,vidro))
  }
  return {g,cab,luz,rodas}
 }
 function posicionar(raiz,i,p,t,s,v,reduzido){
  raiz.position.set(i?4:-4,B.va+p.h,-p.x);
  raiz.rotation.x=reduzido||v===1?0:(i?1:-1)*Math.sin(Math.PI*s/B.L)*.008*Math.sin(t*1.4)
 }
 function criar(){
  const g=group();g.position.copy(emTerra);g.rotation.y=ang;g.name='Céu de Sal';
  terreno(g);fixos(g);portal(g);
  const term=[],cab=[],marcos=[];
  for(let i=0;i<2;i++){
   term.push(terminais36.criar(i));cab.push(gondola36.criar(i));
   const est=term[i].raiz;est.position.set(0,h+i*B.H,-i*D);est.rotation.y=Math.PI*i;
   g.add(est,cab[i].raiz)
  }
  const d=B.criar();
  d.pontos.forEach((p,i)=>marcos.push(sensor(g,p.s,i)));
  const luz=new T.HemisphereLight(0xfff7f1,0xb9e5ff,.57);
  g.add(luz);g.updateMatrixWorld(true);
  return {g,term,cab,marcos,luz}
 }
 function gerar(f){
  const s=seed;try{return f()}finally{seed=s}
 }
 function exibir(alvo){
  if(ilha)ilha.g.visible=alvo===ilha;
  if(panorama)panorama.g.visible=alvo===panorama;
  if(alvo&&entrada.parent!==alvo.g)alvo.g.add(entrada)
 }
 function montar(){
  if(!ilha)ilha=gerar(criar);
  exibir(ilha);
  return ilha
 }
 function atualizar(t,d,v=0,porta=0,jogando=true){
  const {g,term,cab,marcos,luz}=montar(),reduzido=movimentoSuave.matches;
  g.visible=true;luz.visible=jogando;
  const estado={reduzido,escuro:noite,vel:d.v,porta};
  for(let i=0;i<2;i++){
   const p=B.ponto(i?B.L-d.s:d.s),o=cab[i];
   const sinal=i?-1:1;
   posicionar(o.raiz,i,p,t,d.s,v,reduzido);
   o.interior(!i&&v===1);
   const tangente=offset=>{
    const u=Math.max(0,Math.min(D,p.x+offset)),h=B.plano(u);
    return Math.atan((h-p.h)/offset)-o.raiz.rotation.x
   };
   o.atualizar(t,{...estado,vel:sinal*d.v,distanciaBaixa:p.x,distanciaAlta:D-p.x,inclinacao:Math.asin(p.sen)-o.raiz.rotation.x,inclinacaoFrente:tangente(.243),inclinacaoTras:tangente(-.243)});
   term[i].atualizar(t,estado)
  }
  marcos.forEach((m,k)=>m(jogando?d.pontos[k]:null,d,v));
  g.updateMatrixWorld(true)
 }
 function ambiente(t,mostrar){
  if(!mostrar){exibir(null);return}
  const u=.5-.5*Math.cos(t*.047),s=B.L*u;
  // Distância ao ponto do ramal projetado no plano XZ. A margem de 10 m
  // evita alternar entre modelos ao caminhar junto ao limite da área.
  const x=camera.position.x-emTerra.x,z=camera.position.z-emTerra.z;
  const a=-Math.sin(ang),b=-Math.cos(ang),q=Math.min(D,Math.max(0,x*a+z*b));
  const y=camera.position.y-h-B.plano(q);
  const zoom=Math.max(1,Math.min(2.5,camera.zoom*Math.tan(PI/8)/Math.tan(camera.fov*PI/360)));
  if((x-a*q)**2+(z-b*q)**2+y*y<((ilha?.g.visible?57:47)*zoom)**2){
   atualizar(t,{s,v:.0235*B.L*Math.sin(t*.047)},0,u<.003||u>.997?1:0,false);return
  }
  if(!panorama)panorama=gerar(paisagem);
  exibir(panorama);
  panorama.luz.color.setScalar(noite?1.46:.84);
  for(let i=0;i<2;i++){
   posicionar(panorama.cab[i],i,B.ponto(i?B.L-s:s),t,s,0,movimentoSuave.matches);
   if(!movimentoSuave.matches)panorama.rodas[i].rotation.y=-s/4
  }
 }
 function enquadrar(t,d,modo,v){
  const {g,cab}=ilha;
  const retrato=innerWidth/innerHeight<.94;
  const a=B.ponto(d.s),z=-a.x,y=B.va+a.h-3.76;
  const local=(x,y,z)=>g.localToWorld(V(x,y,z));
  const cam=(pos,alvo,fov,off=0,oy=0)=>{
   camera.position.copy(pos);camera.lookAt(alvo);camera.fov=fov;
   if(off||oy)camera.setViewOffset(innerWidth,innerHeight,off*innerWidth,oy*innerHeight,innerWidth,innerHeight);
  };
  camera.aspect=innerWidth/innerHeight;if(camera.view?.enabled)camera.clearViewOffset();
  const s=d.s;
  if(modo==='inicio'||modo==='fim'){
   const r=retrato?12.5:10.25,an=.99+.072*Math.sin(t*.28);
   cam(local(-4+r*Math.sin(an),y-.31,z-r*Math.cos(an)),local(-4,y+.72,z),retrato?65:47,retrato?0:-.183,retrato?.214:0)
  }else if(modo==='conta'||modo==='resposta'){
   const centro=modo==='conta'&&s>0&&s<B.L||modo==='resposta'&&s>0&&s<B.L;
   const olhar=centro?local(-.18,y+.12,z-.45):local(-4,y+.42,z);
   const pos=centro?local(-1,y+1.93,z+13):local(.28,y+.36,z+(s>0?8.8:-8.8));
   cam(pos,olhar,retrato?78:centro?59:48,retrato?0:.206,retrato?.226:0)
  }else if(v.visao===1){
   const an=v.angulo+.27,altura=v.altura-.104;
   const pos=local(-4.34,y-.09,z);
   cam(pos,local(-4.34-Math.sin(an)*4,y-.09+altura*4,z-4*Math.cos(an)),retrato?87:75)
  }else if(s<13||B.L-s<18){
   const dir=s<13?-1:1;
   cam(local(-.21,y-.12,z+dir*8.4),local(-4,y+.26,z),retrato?72:54)
  }else if(v.visao===2){
   const r=retrato?34:27,an=v.angulo-.37;
   cam(local(-4-r*Math.cos(an),y+10+v.altura*14,z+r*Math.sin(an)),local(-4,y,z),retrato?66:52)
  }else if(v.visao===3){
   const r=retrato?17:12,an=v.angulo+1.1;
   const cx=-4+r*Math.sin(an),cz=z-r*Math.cos(an),outra=-B.ponto(B.L-s).x;
   const altura=Math.max(0,1-Math.abs(outra-cz)/9)*Math.max(0,1-Math.abs(cx-4)/8);
   cam(local(cx,y-1.47+v.altura*6+altura*10,cz),local(-4,y+.18,z+1),retrato?68:48)
  }else{
   const an=v.angulo-.317,r=retrato?14:12;
   cam(local(-4+Math.sin(an)*r,y+2.04+v.altura*7,z+Math.cos(an)*r),local(-3.2,y+.43,z-3.1),retrato?77:56)
  }
  camera.updateProjectionMatrix();camera.updateMatrixWorld(true)
 }
 function embarcar(){
  // A cabine 01 leva a operadora. A 02 traz os módulos de armazenamento
  // do mirante. As massas dos enunciados já incluem ocupante e carga.
  const {cab}=ilha;
  const raquel=tecnica35.criar();ilha.operadora=raquel;
  cab[0].raiz.add(raquel.raiz);
  raquel.raiz.position.set(.73,-5.398,.52);raquel.raiz.rotation.y=-.68;
  const caixas=[];
  const adicionar=(c,x,y,z,w,h,d)=>caixas.push([c,new T.Matrix4().makeScale(w,h,d).setPosition(x,y-5.392,z)]);
  for(const p of [-.53,.53])for(const x of [-.57,.57]){
   const z=p*1.06;
   adicionar(0x394052,x,.072,z,1.06,.14,1.05);
   for(let j=0;j<3;j++){
    const y=.34+j*.404;
    adicionar(0xf5ac42,x,y,z,1.02,.38,1.02);
    adicionar(0x326168,x,y+.153,z,1.043,.059,1.042);
    for(const l of [-1,1]){
     adicionar(0xffeecb,x,y,z+l*.512,.5,.166,.015);
     adicionar(0x343643,x,y+.015,z+l*.528,.32,.072,.023);
     adicionar(0x182834,x+l*.515,y+.011,z,.016,.124,.21)
    }
   }
   for(const k of [-1,1])adicionar(0x182937,x+k*.38,.711,z,.056,1.382,1.055);
  }
  const m=new T.InstancedMesh(cube,matte(0xffffff),caixas.length);
  caixas.forEach(([c,mat],i)=>{m.setColorAt(i,new T.Color(c));m.setMatrixAt(i,mat)});
  cab[1].raiz.add(m);m.receiveShadow=m.castShadow=true
 }
 function render(t,d,modo,v,porta=0){
  atualizar(t,d,v.visao,porta,modo==='viagem');
  if(!ilha.operadora){const atual=seed;try{embarcar()}finally{seed=atual}}
  ilha.operadora.atualizar(t,{reduzido:movimentoSuave.matches});ilha.luz.visible=true;
  enquadrar(t,d,modo,v)
  atualizarMundo(t);
  const h=Math.max(0,camera.position.y-1.5);
  sun.position.y+=h;sun.target.position.y+=h;
  scene.fog.density=noite?.00228:.00206;
  if(v.visao!==1&&camera.position.y<64)baiaEspelho.desenhar(t);else baiaEspelho.fim();
  opticaOrla.render()
 }
 function encerrar(){
  exibir(null);if(ilha)ilha.luz.visible=false;
  baiaEspelho.fim();if(camera.view?.enabled)camera.clearViewOffset()
 }
 return {render,montar,atualizar,ambiente,enquadrar,encerrar}
})();
