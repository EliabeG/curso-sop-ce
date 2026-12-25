'use strict';
// Central dos Ventos · conjunto em corte, coordenadas em metros.
// A luz no aquecedor indica fornecimento externo de calor ao ar.
// Cores, velocidade e trajetórias são ilustrações sem escala de leitura.
const turbinaVentos=(()=>{
function criar(cena){
 const {PI,sin,cos,abs,min,max,sqrt}=Math,TAU=2*PI,V=(...v)=>new T.Vector3(...v);
 const X=V(1,0,0),Y=V(0,1,0),Z=V(0,0,1),S=[-1,1],lerp=(x,y,t)=>x+t*(y-x);
 const leve=typeof eco!=='undefined'&&eco;
 const preto=0x0e1620,grafite=0x35434d,borracha=0x17242b,claro=0xf6edcf;
 const prata=0xe0eced,ferro=0x95aab6,escuro=0x526974,cobre=0xd5834b,latao=0xe8b067;
 const azul=0x145b89,petroleo=0x0e3546,mar=0x128286,fogo=0xc04f22,creme=0xc6c7b7,amarelo=0xea9b32;
 const geometrias=new Map(),grupos=new Map(),metalicas=new Set([prata,ferro,escuro,cobre,latao]);
 const altura=2.1,centro=-3.1;
 const root=grupo(cena,'Turbina da Central dos Ventos'),eixo=grupo(root,'Estrutura coaxial',0,altura,centro);
 const visor=grupo(eixo,'Máquina em corte'),capas=grupo(eixo,'Carenagens dianteiras'),rotor=grupo(eixo,'Eixo único');
 const soprador=grupo(rotor,'Compressor axial'),potencia=grupo(rotor,'Turbina axial');
 const camara=grupo(visor,'Aquecedor anular'),recuperador=grupo(root,'Trocador de recuperação');
 const sinal=color=>new T.MeshBasicMaterial({color,toneMapped:false});
 const azulLuz=sinal(0x78deff),quente=sinal(0xffad4a),status=sinal(0xffb324);
 const resistencia=sinal(0xff6e21),regFrio=sinal(0x204865),regQuente=sinal(0x6b3719),regMorno=sinal(0x966232);
 // Microtextura das chapas em aço escovado e da pintura epóxi.
 function rugosidade(){
  const pixels=new Uint8Array(128*128*4);
  for(let y=0;y<128;y++)for(let x=0;x<128;x++){
   const v=181+34*sin(y*37.149+x*.13)+21*sin(x*.715+y*3.112)+17*cos(x*3.429+y*1.139);
   const k=(y*128+x)*4;pixels[k]=pixels[k+1]=pixels[k+2]=v;pixels[k+3]=255;
  }
  const t=new T.DataTexture(pixels,128,128);
  t.wrapS=t.wrapT=T.RepeatWrapping;t.generateMipmaps=true;t.magFilter=T.LinearFilter;
  t.minFilter=T.LinearMipmapLinearFilter;t.needsUpdate=true;
  return t;
 }
 const escova=rugosidade();
 function acabamento(metalness,roughness){
  return new T.MeshStandardMaterial({vertexColors:true,metalness,roughness,roughnessMap:escova});
 }
 const inox=acabamento(.814,.438),pintura=acabamento(.406,.457),isolamento=acabamento(.068,.841);
 const aletas=acabamento(.713,.372);aletas.side=T.DoubleSide;
 function grupo(p,nome,x=0,y=0,z=0){
  const o=new T.Group();o.name=nome;o.position.set(x,y,z);p.add(o);return o
 }
 function forma(chave,f){
  if(!geometrias.has(chave))geometrias.set(chave,f());
  return geometrias.get(chave);
 }
 // Pré-transforma posições, UVs, cores e normais por subconjunto rígido.
 // Cada acabamento ocupa uma chamada, independentemente do total de ferragens.
 function peca(p,ge,tom,x,y,z,material){
  const m=material||(metalicas.has(tom)?inox:tom===borracha?isolamento:pintura);
  if(!grupos.has(p))grupos.set(p,new Map());
  const lotes=grupos.get(p);
  if(!lotes.has(m))lotes.set(m,[]);
  const o=new T.Object3D();o.position.set(x,y,z);
  lotes.get(m).push({ge,o,cor:new T.Color(tom)});return o
 }
 function montar(){
  const q=V(),nm=new T.Matrix3();
  for(const [pai,lotes] of grupos)for(const [material,lista] of lotes){
   const g=new T.BufferGeometry(),idx=[],p=[],n=[],uv=[],cor=[];
   for(const {ge,o,cor:c} of lista){
    const a=ge.attributes,ini=p.length/3;
    o.updateMatrix();nm.getNormalMatrix(o.matrix);
    for(let k=0;k<a.position.count;k++){
     q.fromBufferAttribute(a.position,k).applyMatrix4(o.matrix);p.push(q.x,q.y,q.z);
     q.fromBufferAttribute(a.normal,k).applyNormalMatrix(nm);n.push(q.x,q.y,q.z);
     uv.push(a.uv.getX(k),a.uv.getY(k));
     if(material.vertexColors)cor.push(c.r,c.g,c.b);
    }
    if(ge.index)for(const k of ge.index.array)idx.push(ini+k);
    else for(let k=0;k<a.position.count;k++)idx.push(ini+k);
   }
   g.setAttribute('position',new T.Float32BufferAttribute(p,3));
   g.setAttribute('normal',new T.Float32BufferAttribute(n,3));
   g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));
   if(cor.length)g.setAttribute('color',new T.Float32BufferAttribute(cor,3));
   g.setIndex(idx);g.computeBoundingSphere();
   const m=new T.Mesh(g,material);m.receiveShadow=material.isMeshStandardMaterial;
   m.name=pai.name+(material.isMeshBasicMaterial?' · sinal':' · corpo');
   m.castShadow=material===pintura||material===inox||material===isolamento||material===aletas&&!leve;pai.add(m);
  }
  grupos.clear();geometrias.clear();
 }
 function caixa(p,c,x,y,z,w,h,d,r=0,m){
  const geo=forma(['b',w,h,d,r].join(),()=>{
   if(!r)return new T.BoxGeometry(w,h,d);
   const t=min(r,w*.46,h*.46,d*.46),g=new T.BoxGeometry(w,h,d,3,3,3);
   const lim=V(w/2-t,h/2-t,d/2-t),inf=lim.clone().negate(),v=V(),q=V();
   const a=g.attributes;
   for(let k=0;k<a.position.count;k++){
    v.fromBufferAttribute(a.position,k);
    for(const eixo of ['x','y','z'])if(Math.abs(v[eixo])<lim[eixo]+t*.5)v[eixo]=Math.sign(v[eixo])*lim[eixo];
    q.copy(v).clamp(inf,lim);v.sub(q).normalize();
    a.normal.setXYZ(k,v.x,v.y,v.z);q.addScaledVector(v,t);a.position.setXYZ(k,q.x,q.y,q.z);
   }
   return g;
  });
  return peca(p,geo,c,x,y,z,m)
 }
 function cilindro(p,c,x,y,z,r,h,eixo=Y,n=32,m){
  const g=forma('c'+n,()=>new T.CylinderGeometry(1,1,1,n));
  const o=peca(p,g,c,x,y,z,m);o.scale.set(r,h,r);
  o.quaternion.setFromUnitVectors(Y,eixo);return o
 }
 function aro(p,c,x,y,z,r,b,eixo=Z,n=32,m){
  const g=forma(['a',r,b,n].join(),()=>new T.TorusGeometry(r,b,6,n));
  const o=peca(p,g,c,x,y,z,m);o.quaternion.setFromUnitVectors(Z,eixo);return o
 }
 function tubo(p,c,r,pts,raio=.229,m){
  const v=pts.map(a=>V(...a)),curva=new T.CurvePath();let ini=v[0];
  for(let k=1;k<v.length-1;k++){
   const d1=v[k-1].clone().sub(v[k]),d2=v[k+1].clone().sub(v[k]);
   const b=min(raio,.49*d1.length(),.49*d2.length());
   const a=v[k].clone().addScaledVector(d1.normalize(),b),f=v[k].clone().addScaledVector(d2.normalize(),b);
   curva.add(new T.LineCurve3(ini,a));curva.add(new T.QuadraticBezierCurve3(a,v[k],f));ini=f;
  }
  curva.add(new T.LineCurve3(ini,v.at(-1)));
  const guia=pts.length>2&&(r>.14||m===regFrio||m===regMorno||m===regQuente);
  const segmentos=guia?max(pts.length*7,Math.ceil(curva.getLength()/(leve?.143:.087))):pts.length*7;
  return peca(p,new T.TubeGeometry(curva,segmentos,r,r>.085?14:8,false),c,0,0,0,m)
 }
 function porcas(p,x,y,z,r,eixo,n,b){
  for(let k=0;k<n;k++){
   const a=TAU*(k+.5)/n,u=cos(a)*r,v=sin(a)*r;
   const px=x+(eixo===X?0:u),py=y+(eixo===Y?0:eixo===X?u:v),pz=z+(eixo===Z?0:v);
   cilindro(p,prata,px,py,pz,b,b*1.703,eixo,6);
  }
 }
 const cubo=(...a)=>caixa(root,...a),disco=(...a)=>cilindro(root,...a);
 const curva=(...a)=>tubo(root,...a),anel=(...a)=>aro(root,...a);
 function perfil(p,c,x,y,z,pares,eixo=Y,n=32){
  const g=forma(['perfil',n,...pares.flat()].join(),()=>new T.LatheGeometry(pares.map(([r,h])=>new T.Vector2(r,h)),n));
  const o=peca(p,g,c,x,y,z);o.quaternion.setFromUnitVectors(Y,eixo);return o
 }
 function rebites(x,y,z,w,h,r=.009){
  for(const a of S)for(const b of S)disco(prata,x+a*w/2,y+b*h/2,z,r,.012,Z,6)
 }


 // Superfície com normais contínuas. Os setores sucessivos compartilham o
 // perfil da máquina. As metades removíveis usam exatamente os mesmos raios.
 function pele(p,c,n,k,f,m){
  const xyz=[],uv=[],idx=[];
  for(let i=0;i<=n;i++)for(let j=0;j<=k;j++){
   xyz.push(...f(i/n,j/k,i,j));uv.push(i/n,j/k);
   if(i*j){
    const a=i*(k+1)+j,b=a-k-1;
    idx.push(b-1,a-1,b,b,a-1,a)
   }
  }
  const ge=new T.BufferGeometry();
  ge.setAttribute('position',new T.Float32BufferAttribute(xyz,3));
  ge.setAttribute('uv',new T.Float32BufferAttribute(uv,2));
  ge.setIndex(idx);ge.computeVertexNormals();
  return peca(p,ge,c,0,0,0,m)
 }
 const radial=(x,r,a)=>[x,r*sin(a),r*cos(a)];
 const janela=1.068;
 const fatias=[[eixo,janela,TAU-janela],[capas,-janela,janela]];
 function setor(p,c,filas,a,b,m,n=56){
  const k=max(3,Math.round(n*(b-a)/TAU));
  return pele(p,c,filas.length-1,k,(u,t,i)=>radial(filas[i][0],filas[i][1],lerp(a,b,t)),m)
 }
 function friso(x,d,ri,ro,c,m,n=48){
  const h=d*.5,b=min(.022,d*.26,(ro-ri)*.31);
  const perfil=[[x-h,ri],[x-h,ro-b],[x-h+b,ro],[x+h-b,ro],[x+h,ro-b],[x+h,ri],[x-h,ri]];
  for(const [p,a,z] of fatias)setor(p,c,perfil,a,z,m,n)
 }
 function botao(p,c,x,r,a,g=.042,h=.056){
  cilindro(p,c,...radial(x,r,a),g,h,X,6)
 }
 function junta(x,r,c,passos=20){
  friso(x,.18,r-.014,r+.145,c);
  friso(x,.027,r+.133,r+.154,grafite);
  for(let i=0;i<passos;i++){
   const a=TAU*(i+.5)/passos,p=abs(PI-a)>PI-janela?capas:eixo;
   for(const s of S)botao(p,prata,x+s*.104,r+.079,a,.036,.042)
  }
 }
 // Os painéis do corte ficam no plano angular de cada aresta.
 function camisa(filas,c,faixa){
  for(const [p,a,b] of fatias){
   setor(p,c,filas.map(([x,r])=>[x,r+.085]),a,b);
   setor(p,grafite,filas.slice().reverse(),a,b)
  }
  for(const s of S){
   pele(visor,faixa,filas.length-1,1,(u,v,i)=>radial(filas[i][0],filas[i][1]+(s<0?1-v:v)*.088,s*janela));
   const guia=filas.map(([x,r])=>radial(x,r+.106,s*janela));
   tubo(visor,ferro,.027,guia,.074);
   tubo(visor,claro,.011,filas.map(([x,r])=>radial(x,r+.045,s*(janela-.018))),.074,c===azul?azulLuz:quente)
  }
 }
 // Palheta de perfil abaulado com torção na envergadura, borda de ataque
 // arredondada, afilamento na saída e variação de corda na ponta.
 function pa(p,x,ri,ro,a,corda,deflexao,tom,estator){
  const n=leve?3:5,m=leve?8:10;
  const curvaPa=(u,v)=>{
   const beta=deflexao*(.41+.48*u),r=lerp(ri,ro,u),t=v*TAU;
   const q=cos(t)*.5,h=sin(t)*(.063-.045*q)+.109*(1-4*q*q);
   const d=corda*(1-.134*u+.096*sin(PI*u));
   const delta=(q*sin(beta)+h*cos(beta))*d;
   const xx=x+(q*cos(beta)-h*sin(beta))*d+(estator?0:deflexao*.059*u*u);
   return radial(xx,r,a+delta/r+.047*deflexao*u*u)
  };
  pele(p,tom,n,m,curvaPa,aletas);
  // Fechamento da extremidade livre, sem sobrepor os anéis de raiz.
  const topo=new T.BufferGeometry(),pts=[],uv=[],idx=[];
  for(let j=0;j<m;j++){
   pts.push(...curvaPa(estator?0:1,j/m));uv.push(.5+.5*cos(TAU*j/m),.5+.5*sin(TAU*j/m));
   if(j>1)idx.push(0,j-1,j)
  }
  topo.setAttribute('position',new T.Float32BufferAttribute(pts,3));
  topo.setAttribute('uv',new T.Float32BufferAttribute(uv,2));
  topo.setIndex(idx);topo.computeVertexNormals();
  peca(p,topo,tom,0,0,0,aletas)
 }
 function vaneira(p,x,ri,ro,n,largura,quente=false){
  const cor=quente?latao:prata,s=quente?-1:1;
  for(let i=0;i<n;i++){
   const a=TAU*i/n+.431*x;
   pa(p,x,ri-.018,ro,a,largura,s,i%5===0?(quente?cobre:ferro):cor,false)
  }
  const rb=ri+.028;
  cilindro(p,escuro,x,0,0,rb,largura*.787,X,40);
  for(const k of S){
   const t=x+k*largura*.405;
   cilindro(p,quente?cobre:prata,t,0,0,ri+.035,.033,X,40)
  }
 }
 function guiaFixa(x,ri,ro,n,corda,s){
  for(let i=0;i<n;i++){
   const a=TAU*(i+.5)/n;
   if(abs(PI-a)>PI-janela)continue;
   pa(visor,x,ri,ro+.007,a,corda,s,ferro,true)
  }
 }
 const rC=x=>1.522-.115*(x+6.14),hC=x=>.432+.066*(x+6.14);
 const rT=x=>1.043+.105*(x-2.05),hT=x=>.716-.07*(x-2.05);
 function compressao(){
  // A admissão arredondada fica visível em ambas as vistas.
  perfil(eixo,ferro,0,0,0,[[1.509,-6.813],[1.55,-6.99],[1.605,-7.136],[1.689,-7.21],
   [1.753,-7.192],[1.792,-7.115],[1.784,-7.036],[1.645,-6.944],[1.593,-6.811]],X,64);
  aro(eixo,azul, -7.079,0,0,1.774,.03,X,64);
  aro(eixo,claro,-7.204,0,0,1.707,.016,X,64,azulLuz);
  camisa([[-6.84,1.51],[-6.264,1.534],[-6.14,rC(-6.14)],[-5.36,rC(-5.36)],[-4.62,rC(-4.62)],
   [-3.858,rC(-3.858)],[-3.142,rC(-3.142)],[-2.72,rC(-2.72)],[-2.014,rC(-2.014)]],azul,claro);
  junta(-6.449,1.602,azul);junta(-4.081,rC(-4.081)+.069,azul);junta(-2.062,rC(-2.062)+.069,mar,16);
  for(let j=0;j<6;j++){
   const x=-5.861+j*.643,r=rC(x),h=hC(x);
   vaneira(soprador,x,h,r-.055,18+j*2,.369);
   const t=x+.315;
   guiaFixa(t,hC(t)+.058,rC(t),22,.202,-1);
   friso(t,.079,rC(t)+.069,rC(t)+.132,j%2?mar:ferro)
  }
  perfil(soprador,escuro,0,0,0,[[0,-7.172],[.081,-7.162],[.245,-7.022],[.366,-6.747],
    [.411,-6.374],[.432,-6.14],[hC(-2),-2],[.51,-1.784],[.312,-1.642],[0,-1.642]],X,56);
  for(let j=0;j<4;j++){
   const x=-6.37-.104*j;
   aro(soprador,j===1?cobre:prata,x,0,0,.414-.011*j,.016,X,40)
  }
  cilindro(soprador,azul,-6.133,0,0,.448,.205,X,40);
  for(let j=0;j<9;j++)botao(soprador,latao,-6.23,.412,j*TAU/9,.026,.042);
  for(const s of S){
   for(let j=0;j<12;j++){
    const x=-5.986+.291*j,r=rC(x)+.084;
    const o=caixa(eixo,azul,...radial(x,r,s*1.316),.166,.077,.185,.016);
    o.rotation.x=s*.261
   }
  }
 }
 function expansao(){
  camisa([[1.909,1.087],[2.05,1.043],[2.717,rT(2.717)],[3.564,rT(3.564)],[4.421,rT(4.421)],
    [5.234,rT(5.234)],[5.835,rT(5.835)],[6.307,1.531],[6.837,1.603],[7.095,1.612]],fogo,latao);
  junta(2.089,1.118,cobre,16);junta(3.912,rT(3.912)+.073,fogo);
  junta(5.936,1.535,escuro);junta(6.807,1.679,ferro);
  perfil(potencia,escuro,0,0,0,[[0,1.713],[.371,1.713],[.611,1.922],[.716,2.05],
   [hT(5.74),5.74],[.388,6.096],[.18,6.728],[.052,6.906],[0,6.928]],X,56);
  for(let j=0;j<4;j++){
   const x=2.659+.854*j;
   vaneira(potencia,x,hT(x),rT(x)-.068,24-2*j,.464,true);
   const t=x-.414;
   guiaFixa(t,hT(t)+.065,rT(t),24,.245,1);
   friso(x+.335,.113,rT(x+.335)+.071,rT(x+.335)+.14,j%2?ferro:latao)
  }
  guiaFixa(5.761,.49,1.435,13,.246,1);
  for(const x of [5.951,6.062,6.158])aro(potencia,ferro,x,0,0,.391-(x-6.094)*.291,.021,X,40);
  // Duto divergente da exaustão revestido de chapas de aço.
  perfil(eixo,ferro,0,0,0,[[1.61,7.046],[1.691,7.046],[1.749,7.197],[1.749,7.31],
   [1.711,7.35],[1.623,7.35],[1.614,7.317],[1.61,7.046]],X,64);
  aro(eixo,escuro,7.21,0,0,1.748,.025,X,56);
  aro(eixo,claro,7.348,0,0,1.637,.016,X,56,quente);
  for(let i=0;i<22;i++)botao(eixo,prata,7.359,1.689,TAU*i/22,.029,.036);
 }
 // Tampas aparafusadas dos três módulos e juntas da carcaça, somente na
 // vista externa. O losango marca uma tampa cega, sem mostrador ou escala.
 function inspecoes(){
  for(const [x,r,c,luz] of [[-4.739,rC(-4.739),azul,azulLuz],[.265,1.281,petroleo,resistencia],
    [4.568,rT(4.568),fogo,quente]]){
   const base=r+.091;
   cilindro(capas,escuro,x,0,base,.307,.177,Z,32);
   cilindro(capas,ferro,x,0,base+.084,.327,.037,Z,36);
   cilindro(capas,grafite,x,0,base+.107,.281,.024,Z,32);
   cilindro(capas,c,x,0,base+.126,.25,.037,Z,36);
   aro(capas,latao,x,0,base+.139,.232,.009,Z,36);
   porcas(capas,x,0,base+.114,.299,Z,12,.017);
   caixa(capas,escuro,x,0,base+.147,.215,.215,.027,.012).rotation.z=PI*.25;
   caixa(capas,claro,x,0,base+.162,.11,.11,.013,.005,luz).rotation.z=PI*.25;
   for(const s of S){
    caixaFixacao(capas,x+s*.277,-.448,base-.026,c);
    caixaFixacao(capas,x+s*.277,.448,base-.026,c)
   }
  }
  // Cordões de solda e chicotes de serviço.
  for(const [x,y,r,c] of [[-6.132,-2.379,rC,mar],[2.34,5.659,rT,cobre]]){
   const a=.61;
   for(const s of S){
    const path=[radial(x,r(x)+.152,s*a),radial(y,r(y)+.152,s*a)];
    tubo(capas,escuro,.037,path);
    tubo(capas,c,.019,[radial(x,r(x)+.148,s*(a+.067)),radial(y,r(y)+.148,s*(a+.067))]);
    for(let k=0;k<5;k++){
     const u=lerp(x,y,(k+.17)/4.34);
     const b=caixa(capas,ferro,...radial(u,r(u)+.147,s*(a+.022)),.079,.201,.11,.027);
     b.rotation.x=-s*(a+.022)
    }
   }
  }
 }
 function caixaFixacao(p,x,y,z,c){
  caixa(p,c,x,y,z,.164,.11,.229,.026);
  cilindro(p,prata,x,y,z+.123,.026,.043,Z,6)
 }

 // Seção aquecida eletricamente no lugar do processo de combustão.
 // Os elementos resistivos são externos ao canal de ar e ao eixo passante.
 function aquecimento(){
  camisa([[-2.014,rC(-2.014)],[-1.758,1.112],[-1.364,1.256],[-1.188,1.281],
    [1.127,1.281],[1.345,1.256],[1.735,1.117],[1.909,1.087]],creme,cobre);
  for(const s of S){
   junta(s*1.433,1.289,escuro,18);
   for(let j=0;j<3;j++)friso((1.578+j*.107)*s,.038,1.171-j*.036,1.285-j*.038,ferro);
   // Apoios cerâmicos do canal. Os segmentos removíveis integram a carenagem.
   for(let j=0;j<9;j++){
    const x=j*.266-1.084;
    const a=.861*s,r=1.177;
    const bloco=caixa(camara,creme,...radial(x,r,a),.223,.361,.148,.019);
    bloco.rotation.x=-a;
    const isol=caixa(camara,grafite,...radial(x,1.254,a),.174,.346,.02);
    isol.rotation.x=-a;
    const pts=[];
    for(let k=0;k<=15;k++){
     const t=k/15,b=s*(.742+.231*t);
     pts.push(V(...radial(x+.056*cos(5*PI*t),1.289,b)))
    }
    peca(camara,new T.TubeGeometry(new T.CatmullRomCurve3(pts),28,.022,6,false),claro,0,0,0,resistencia);
   }
   for(const a of [.684,1.029])tubo(camara,cobre,.037,[radial(-1.227,1.122,s*a),radial(1.227,1.122,s*a)]);
   tubo(camara,claro,.014,[radial(-1.103,1.151,s*.663),radial(1.103,1.151,s*.663)],.08,resistencia);
   for(let k=0;k<2;k++){
    const a=s*(1.276+.355*k);
    for(let j=0;j<5;j++){
     const x=(j-2)*.478;
     const base=caixa(eixo,escuro,...radial(x,1.367,a),.418,.351,.075,.023);
     base.rotation.x=-a;
     const ponta=cilindro(eixo,cobre,...radial(x,1.421,a),.09,.134,Z,16);ponta.rotation.x=-a;
     const fixa=cilindro(eixo,ferro,...radial(x,1.502,a),.069,.066,Z,6);fixa.rotation.x=-a
    }
   }
  }
  // A luva protetora central envolve o eixo sem ligar o gás ao exterior.
  cilindro(rotor,ferro,0,0,0,.296,3.61,X,48);
  for(const s of S){
   cilindro(rotor,escuro,1.385*s,0,0,.361,.718,X,44);
   for(const [x,r,c] of [[1.582,.421,cobre],[1.519,.387,latao],[1.217,.397,ferro],[1.103,.378,prata]]){
    cilindro(rotor,c,x*s,0,0,r,.047,X,40)
   }
   for(let i=0;i<14;i++)botao(rotor,prata,1.549*s,.387,TAU*i/14,.018,.031);
   aro(rotor,escuro,.961*s,0,0,.297,.018,X,40);
   for(const x of [.626,.812])aro(rotor,latao,s*x,0,0,.301,.014,X,40);
  }
  for(let j=0;j<8;j++){
   const a=TAU*j/8;
   const o=caixa(rotor,escuro,...radial(0,.284,a),1.262,.068,.036);
   o.rotation.x=-a
  }
  // Capas lisas de isolamento divididas em módulos com anéis de aperto.
  for(const x of [-1.113,-.569,0,.569,1.113]){
   friso(x,.058,1.359,1.403,cobre);
   friso(x,.022,1.401,1.41,escuro,undefined,40);
  }
  for(const s of S){
   const y=s*1.422;
   for(let j=0;j<3;j++){
    const z=centro+.39-.109*j;
    curva(cobre,.027,[[-1.449,altura+y*.733,z],[-1.449,altura+y,z],[1.456,altura+y,z],[1.456,altura+y*.733,z]],.229)
   }
  }
  // Bornes, barras e caixa de alimentação isolada da seção de ensaio.
  cubo(petroleo,.733,3.639,centro,.844,.343,.68,.051);
  cubo(ferro,.733,3.663,-2.751,.745,.212,.042,.013);
  cubo(grafite,.733,3.663,-2.718,.661,.149,.025);
  for(let j=0;j<4;j++)cubo(claro,.537+.127*j,3.664,-2.698,.069,.076,.016,.007,resistencia);
  for(let j=0;j<3;j++){
   const x=.529+.212*j;
   disco(creme,x,3.883,centro,.069,.19,Y,14);
   for(const y of [3.821,3.89,3.954])disco(ferro,x,y,centro,.077,.019,Y,14);
   curva(borracha,.041,[[x,3.903,centro],[x,4.126,centro],[x,4.126,-4.984],[x,.564,-4.984],[x,.564,-4.199]],.171)
  }
 }
 // Placas aparafusadas, berços laterais e skid de exposição.
 function base(){
  cubo(grafite,0,.117,centro,14.456,.234,4.086,.068);
  cubo(ferro,0,.254,centro,14.523,.062,4.119,.021);
  cubo(escuro,0,.298,centro,14.484,.039,4.046,.009);
  for(const s of S){
   for(let j=0;j<7;j++){
    const x=2.027*(j-3);
    cubo(petroleo,x,.131,centro+2.036*s,1.986,.164,.041);
    for(const a of S)disco(ferro,x+a*.909,.131,centro+2.069*s,.036,.037,Z,6)
   }
   cubo(azul,0,.34,centro+s*1.71,14.172,.072,.248,.012);
   for(let j=0;j<16;j++)disco(prata,-6.87+.916*j,.393,centro+s*1.71,.044,.044,Y,6)
  }
  for(let j=0;j<4;j++){
   const x=[-6.449,-2.062,2.089,5.936][j],c=j<2?azul:fogo;
   for(const s of S){
    const z=centro+s*1.183;
    cubo(escuro,x,.427,z,.673,.193,1.041,.027);
    cubo(c,x,.653,z,.448,.318,.695,.037);
    cubo(ferro,x,.861,z,.299,.318,.483,.016);
    const apoio=cubo(c,x,1.096,z,.31,.748,.442,.043);
    apoio.rotation.x=-s*.598;
    cubo(c,x,.796,z,.524,.082,.768,.012);
    for(const a of S){
     disco(prata,x+a*.251,.543,z+.368*s,.052,.074,Y,6);
     const o=cubo(ferro,x+a*.153,.748,z+.301*s,.038,.582,.178);
     o.rotation.x=-s*.468
    }
    cubo(grafite,x,.583,z+.353*s,.312,.097,.079,.013);
    cubo(claro,x,.583,z+.395*s,.23,.037,.018,.006,status)
   }
  }
  // A barreira baixa marca o limite inferior sem passar diante do rotor.
  for(const x of [-6.953,-4.517,-2.103,0,2.178,4.565,6.961]){
   disco(escuro,x,.136,-.817,.102,.272,Y,10);
   disco(ferro,x,.392,-.817,.037,.341,Y,14);
   disco(amarelo,x,.315,-.817,.044,.144,Y,14);
   cubo(escuro,x,.247,-.976,.172,.066,.381,.022)
  }
  curva(ferro,.052,[[-7.064,.233,-1.126],[-7.064,.571,-.817],[7.064,.571,-.817],[7.064,.233,-1.126]],.17);
  for(const x of [-4.6,0,4.6]){
   cubo(preto,x,.534,-.803,1.7,.143,.114,.043);
   cubo(claro,x,.534,-.738,1.521,.038,.023,.008,x<0?azulLuz:x>0?quente:resistencia);
   for(const s of S)disco(ferro,x+s*.809,.534,-.732,.026,.021,Z,6)
  }
  for(const x of [-4.55,-.495,4.006]){
   const c=x<0?petroleo:escuro;
   cubo(c,x,.476,-1.777,1.992,.312,.472,.029);
   cubo(ferro,x,.479,-1.526,1.832,.237,.047,.012);
   for(let j=0;j<16;j++)cubo(grafite,x-.765+.102*j,.479,-1.494,.061,.142,.036);
   rebites(x,.479,-1.497,1.701,.155,.025)
  }
 }
 // Trocador de calor em contracorrente. Os dois ramais têm trajetórias
 // separadas, de modo que a exaustão não é reinjetada na câmara.
 function recuperar(){
  const z=centro;
  // Acima da turbina o gás de escape entrega energia no canal superior e
  // segue para o fundo da máquina. O ar comprimido atravessa o canal inferior
  // no sentido oposto e regressa à entrada do aquecedor por uma linha própria.
  curva(ferro,.205,[[6.471,3.598,z],[6.471,4.973,z],[2.488,4.973,z],[2.488,4.973,-5.805]],.39);
  curva(escuro,.152,[[-2.353,3.155,z],[-2.353,4.424,z],[5.426,4.424,z],[5.426,4.103,-2.319],
   [-.65,4.103,-2.319],[-.65,3.14,-2.319]],.234);
  for(const [x,y,b,cor] of [[6.471,3.976,z,fogo],[-2.353,3.603,z,azul],[-.65,3.612,-2.319,amarelo]]){
   disco(cor,x,y,b,.26,.152,Y,28);
   disco(grafite,x,y,b,.264,.024,Y,28);
   porcas(root,x,y+.077,b,.224,Y,9,.023)
  }
  for(const [y,b,raio,xx] of [[4.973,z,.261,[3.041,5.819]],[4.424,z,.209,[-1.44,.248,1.885,2.907]],
   [4.103,-2.319,.201,[.116,1.805,3.13,4.769]]]){
   for(const x of xx){
    disco(escuro,x,y,b,raio,.122,X,24);
    disco(ferro,x,y,b,raio+.01,.017,X,28);
    porcas(root,x+.064,y,b,raio-.026,X,8,.019);
    porcas(root,x-.064,y,b,raio-.026,X,8,.019)
   }
  }
  disco(ferro,2.488,4.973,-5.771,.287,.106,Z,28);disco(grafite,2.488,4.973,-5.836,.233,.041,Z,26);
  // Bancada de placas. Fitas e setas sinalizam energia recuperada.
  const cx=4.227;
  const cxm=(...a)=>caixa(recuperador,...a);
  cxm(petroleo,cx,4.705,z,1.502,.931,.896,.061);
  cxm(escuro,cx,4.703,-2.632,1.368,.777,.052,.021);
  for(let j=0;j<13;j++){
   const x=cx-.608+j*.101;
   cxm(j%2?prata:ferro,x,4.711,-2.583,.041,.707,.096,.007)
  }
  for(const s of S){
   const x=cx+s*.762;
   cxm(mar,x,4.707,z,.143,1.075,1.129,.043);
   for(const b of S){
    cilindro(recuperador,prata,cx,4.707+b*.477,-2.57,.032,1.894,X,12);
    cilindro(recuperador,latao,x+s*.109,4.707+b*.477,-2.57,.054,.077,X,6);
    cxm(grafite,cx,4.707+b*.276,-2.539,1.363,.134,.099,.031);
    cxm(claro,cx,4.707+b*.276,-2.482,1.222,.024,.014,0,b>0?regQuente:regMorno)
   }
  }
  for(const x of [cx-.491,cx,cx+.491])for(const s of S){
   cxm(claro,x+s*.05,4.698,-2.495,.139,.033,.033,.01,regMorno).rotation.z=s*.657
  }
  for(const x of [3.12,5.688]){
   // Consoles presos à metade fixa do invólucro.
   cubo(escuro,x,3.734,-4.235,.142,2.285,.152,.021);
   cubo(ferro,x,4.651,-3.684,.149,.131,1.314,.026);
   cubo(grafite,x,4.748,z,.164,.087,.36,.024)
  }
  for(const y of [4.337,4.564])disco(escuro,6.471,y,z,.236,.062,Y,24);
  for(let j=0;j<8;j++)disco(ferro,2.14+.043*j,4.424,z,.188,.026,X,24);
  // Sinalização de fluxo sobre a pele dos dutos, sem unidades ou escalas.
  tubo(recuperador,claro,.021,[[6.471,3.915,z+.21],[6.471,4.973,z+.21],[5.042,4.973,z+.21]],.39,regQuente);
  tubo(recuperador,claro,.018,[[-2.353,3.429,z+.157],[-2.353,4.424,z+.157],[3.419,4.424,z+.157]],.209,regFrio);
  tubo(recuperador,claro,.018,[[5.021,4.424,z+.154],[5.426,4.424,z+.154],[5.426,4.103,-2.159],
   [-.65,4.103,-2.159],[-.65,3.612,-2.159]],.188,regMorno)
 }

 // Faixas semitransparentes com frente luminosa e cauda difusa. Um único
 // mapa animado percorre o anel entre o cubo e o invólucro, sem emitir luz
 // sobre o cenário ou deslocar as palhetas com uma simulação de escoamento.
 function pulsos(termico=false){
  const w=128,h=32,pix=new Uint8Array(w*h*4);
  for(let i=0;i<w;i++)for(let j=0;j<h;j++){
   const u=i/(w-1),v=2*j/(h-1)-1,k=(j*w+i)*4;
   const brilho=termico?sin(PI*u)**1.27*sin(PI*(v+1)*.5)**.65*(.18+.82*sin(PI*v)**2):
    Math.exp(-9*(v*v))*min(1,10*(1-u))*u**2;
   pix[k]=pix[k+1]=pix[k+2]=255;pix[k+3]=Math.round(255*brilho)
  }
  const t=new T.DataTexture(pix,w,h);t.wrapS=T.RepeatWrapping;
  t.magFilter=t.minFilter=T.LinearFilter;t.needsUpdate=true;
  return t
 }
 const brilho=pulsos(),retorno=pulsos();
 function trilhas(p,nome,textura,linhas){
  const uv=[],pts=[],cores=[],idx=[];
  for(const [n,trajeto] of linhas){
   for(let k=0;k<=n;k++){
    const [x,y,z,a,b,u,c]=trajeto(k/n);
    const j=pts.length/3;
    pts.push(x,y-a,z-b,x,y+a,z+b);
    uv.push(u,0,u,1);cores.push(c.r,c.g,c.b,c.r,c.g,c.b);
    if(k)idx.push(j-2,j-1,j,j,j-1,j+1)
   }
  }
  const geo=new T.BufferGeometry();
  for(const [nome,buf,tam] of [['position',pts,3],['uv',uv,2],['color',cores,3]]){
   geo.setAttribute(nome,new T.Float32BufferAttribute(buf,tam))
  }
  geo.setIndex(idx);
  const m=new T.MeshBasicMaterial({map:textura,transparent:true,depthWrite:false,vertexColors:true,
   side:T.DoubleSide,blending:T.AdditiveBlending,toneMapped:false});
  m.forceSinglePass=true;
  const faixa=new T.Mesh(geo,m);faixa.renderOrder=3;faixa.name=nome;p.add(faixa);return faixa
 }
 const corAzul=new T.Color(0x3fbcff),corLaranja=new T.Color(0xff6318);
 function trajetoria(){
  const linhas=[];
  for(let k=-2;k<=2;k++)linhas.push([144,t=>{
   const x=lerp(-6.997,7.161,t),a=k*.31+.083*sin(1.37*x+k*.361);
   const r=x<-2?min(1.47,rC(x))-.012:x>2?min(1.555,rT(x))-.017:1.00;
   const h=.077+.029*cos(k+x*.311);
   const tom=corAzul.clone().lerp(corLaranja,min(1,max(0,(x+1.196)*.58)));
   return [...radial(x,r,a),h*cos(a),-h*sin(a),x*.647+.436*k,tom]
  }]);
  return trilhas(visor,'Ar da admissão ao escape',brilho,linhas)
 }
 const ar=trajetoria();
 const recuperacao=trilhas(recuperador,'Sentidos de recuperação',retorno,[
  [2,t=>[lerp(6.112,5.073,t),4.978,-2.813,.076,0,t,corLaranja]],
  [2,t=>[lerp(4.851,3.603,t),4.983,-2.457,.083,0,t,corLaranja]],
  [2,t=>[lerp(3.603,4.851,t),4.431,-2.457,.076,0,t,corAzul]],
  [2,t=>[lerp(-2.026,3.347,t),4.424,-2.846,.084,0,t*3,corAzul]],
  [2,t=>[lerp(5.157,-.393,t),4.103,-2.095,.084,0,t*3,new T.Color(0xffcd51)]]
 ]);
 const halo=new T.MeshBasicMaterial({color:0xff7821,map:pulsos(true),transparent:true,opacity:.17,side:T.DoubleSide,
  blending:T.AdditiveBlending,depthWrite:false,toneMapped:false});halo.forceSinglePass=true;
 setor(camara,claro,[[-1.666,.861],[-.872,.991],[0,1.06],[.873,.991],[1.666,.861]],-.977,.977,halo,54);
 base();compressao();aquecimento();expansao();inspecoes();recuperar();montar();
 // O armário fechado mantém o nariz do rotor e a extremidade do escape à
 // vista. No corte, saem apenas as peças da metade frontal da carenagem.
 let fase=0,curso=0;
 function animar(dt,t,nivel,ativo,corte=true,recuperando=false){
  const n=min(1,max(0,nivel));
  fase=(fase+dt*n*(1.63+.27*n))%TAU;
  curso=(curso+dt*n*1.54)%1;
  rotor.rotation.x=-fase;
  visor.visible=corte;capas.visible=!corte;
  status.color.setHex(ativo?0x39ffae:0xffb131);
  azulLuz.color.setHex(0x4bd4ff).multiplyScalar(.31+.73*n);
  quente.color.setHex(0xff9941).multiplyScalar(.25+.83*n);
  resistencia.color.setHex(0xff7222).multiplyScalar(.26+n*(1.21+.036*sin(t*4)));
  halo.opacity=.087+n*(.39+.015*sin(t*3.4));
  brilho.offset.x=-curso;ar.material.opacity=.17+.691*n;
  regFrio.color.setHex(recuperando?0x3ad2ff:0x173c4a);
  regMorno.color.setHex(recuperando?0xffd356:0x4b4031);
  regQuente.color.setHex(recuperando?0xff7725:0x683e2e);
  recuperacao.visible=recuperando;
  recuperacao.material.opacity=.48+.491*n;retorno.offset.x=-curso
 }
 animar(0,0,0,false,true,false);
 return {root,animar}
}
return {criar}
})();
