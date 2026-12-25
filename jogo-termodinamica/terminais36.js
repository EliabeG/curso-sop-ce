'use strict';
// Céu de Sal. Estações no plano da plataforma. As duas adotam saída em -Z.
// Só o retorno a partir de z=0 pertence ao terminal. A linha é do percurso.
const terminais36=(()=>{
 function criar(indice=0){
  const alta=indice===1,local=alta?'Mirante':'Praia do Sol',destino=alta?'Praia do Sol':'Mirante';
  const V=T.Vector3,pi=Math.PI,lotes=[],folhas=[];
  function grupo(p,nome,x=0,y=0,z=0){
   const o=new T.Group();o.name=nome;o.position.set(x,y,z);if(p)p.add(o);return o;
  }
  const raiz=grupo(null,local),roda=grupo(raiz,'Roldana de retorno',0,5.4,6.25);
  const tinta=alta?0xc14626:0x00757b,ceu=alta?0xf06933:0x00a7a6,
   azul=0x153642,ferro=0x24353f,cinza=0x677c82,aco=0x9baeb0,preto=0x10242f,
   linho=0xe9e6d9,claro=0xfff7d9,mel=0xffb53a,lima=0x60ffce,madeira=0xab673e;
  let estado=3249+indice;
  function rnd(){estado=(Math.imul(1664525,estado)+1013904223)>>>0;return estado/4294967296}
  function textura(w,h,f){
   const cv=document.createElement('canvas');cv.width=w;cv.height=h;f(cv.getContext('2d'),w,h);
   const mapa=new T.CanvasTexture(cv);mapa.colorSpace=T.SRGBColorSpace;mapa.anisotropy=4;
   mapa.wrapS=mapa.wrapT=T.RepeatWrapping;return mapa;
  }
  function ret(c,cor,x,y,w,h){c.fillStyle=cor;c.fillRect(x,y,w,h)}
  const cimento=textura(512,512,(c,w,h)=>{
   ret(c,'#dddbca',0,0,w,h);
   for(let i=0;i<450;i++){
    const x=rnd()*w,y=rnd()*h,r=9+48*rnd();
    const g=c.createRadialGradient(x,y,0,x,y,r);
    g.addColorStop(0,i%3?'#46464214':'#fff7ee1a');g.addColorStop(1,'#7f756f00');
    ret(c,g,x-r,y-r,r*2,r*2);
   }
   for(let i=0;i<18000;i++)ret(c,i%2?'#58544937':'#fffef754',rnd()*w,rnd()*h,1+rnd()*3,1+rnd());
   for(let x=0;x<512;x+=128){
    ret(c,'#857973',x,0,2,h);ret(c,'#fffefa',x+2,0,1,h);
    ret(c,'#716961',0,x,w,2);ret(c,'#fffefa',0,x+2,w,1);
   }
  });
  const guia=textura(256,512,c=>{
   ret(c,'#edb632',0,0,256,512);ret(c,'#ffce47',0,0,256,9);
   for(let i=0;i<5;i++)for(let j=0;j<10;j++){
    const x=26+51*i,y=26+51*j;
    c.fillStyle='#9f6d1e';c.beginPath();c.arc(x,y,13,0,2*pi);c.fill();
    c.fillStyle='#ffdf74';c.beginPath();c.arc(x-3,y-5,12,0,2*pi);c.fill();
   }
  });
  const contato=textura(128,128,c=>{
   const g=c.createRadialGradient(64,64,0,64,64,64);
   g.addColorStop(0,'#091419e8');g.addColorStop(.4,'#1b2022a1');g.addColorStop(1,'#0e121500');
   ret(c,g,0,0,128,128);
  });
  const identidade=textura(2048,1024,(c,w,h)=>{
   const tema=alta?'#b34022':'#05696d',sol='#ffb443';
   ret(c,'#12303e',0,0,w,h);
   ret(c,tema,0,320,w,219);
   ret(c,tema,0,762,w,262);
   function titulo(str,x,y,tam,max,cor){
    c.textAlign='center';c.textBaseline='middle';c.fillStyle=cor;
    c.font='900 '+tam+'px Arial';c.fillText(str,x,y,max);
   }
   c.fillStyle=sol;c.beginPath();c.arc(228,146,114,pi,2*pi);c.fill();
   for(let i=0;i<3;i++){
    c.beginPath();c.lineWidth=20;c.lineCap='round';c.strokeStyle=i===0?'#eeebd1':'#49ded2';
    c.moveTo(85,177+i*34);c.bezierCurveTo(185,123+i*34,242,246+i*34,377,171+i*34);c.stroke();
   }
   titulo('CÉU DE SAL',1224,178,262,1545,'#fff8e6');
   titulo(local.toUpperCase(),1024,439,195,1919,'#fff8e6');
   titulo('EMBARQUE',1024,659,206,1873,'#fff8e6');
   titulo('DESTINO   /   '+destino.toUpperCase(),1024,903,179,1884,'#fff8e6');
  });
  function lote(p,nome,m,escala){
   const l={p,nome,m,escala,v:[],n:[],c:[],uv:[],i:[]};lotes.push(l);return l;
  }
  function esmalte(brilho=0x43545b,map=null){
   return new T.MeshPhongMaterial({vertexColors:true,map,shininess:48,specular:brilho});
  }
  function opalino(){return new T.MeshBasicMaterial({vertexColors:true})}
  const corpo=lote(raiz,'Estrutura',esmalte()),maquina=lote(raiz,'Tração',esmalte(0x777769)),
   lamelas=lote(raiz,'Beirais',esmalte(0x332a20)),rotor=lote(roda,'Raios',esmalte()),
   piso=lote(raiz,'Plataforma',esmalte(0x25282b,cimento),4),
   borda=lote(raiz,'Piso tátil',esmalte(0x483c2d,guia)),
   sinais=lote(raiz,'Sinalização',new T.MeshBasicMaterial({map:identidade,vertexColors:true})),
   sombras=lote(raiz,'Contato',new T.MeshBasicMaterial({map:contato,vertexColors:true,transparent:true,depthWrite:false})),
   cabo=lote(raiz,'Retorno do cabo',esmalte()),luz=lote(raiz,'Luminárias',opalino()),led=lote(raiz,'Acesso',opalino()),
   vidro=lote(raiz,'Vidro',new T.MeshPhongMaterial({vertexColors:true,transparent:true,opacity:.26,depthWrite:false,specular:0xa3d6da,shininess:65})),
   plantas=lote(raiz,'Jardineiras',new T.MeshLambertMaterial({vertexColors:true,side:T.DoubleSide}));
  const matriz=new T.Matrix4(),inversa=new T.Matrix3(),q=new T.Quaternion(),eixo=new V(0,1,0),
   cor=new T.Color(),v=new V(),n=new V(),cubo=new T.BoxGeometry(),plano=new T.PlaneGeometry(),formas=new Map();
  function forma(k,criar){
   if(!formas.has(k))formas.set(k,criar());
   return formas.get(k);
  }
  function incluir(l,g,c,x,y,z,a,b,d,rx=0,ry=0,rz=0,linhas){
   if(rx!==null)q.setFromEuler(new T.Euler(rx,ry,rz));
   matriz.compose(new V(x,y,z),q,new V(a,b,d));inversa.getNormalMatrix(matriz);
   const ini=l.v.length/3,{position:P,normal:N,uv:UV}=g.attributes;
   cor.set(c);
   for(let j=0;j<P.count;j++){
    v.fromBufferAttribute(P,j).applyMatrix4(matriz);n.fromBufferAttribute(N,j).applyNormalMatrix(inversa);
    l.v.push(v.x,v.y,v.z);l.n.push(n.x,n.y,n.z);l.c.push(cor.r,cor.g,cor.b);
    if(linhas)l.uv.push(UV.getX(j)*linhas[0],linhas[1]+UV.getY(j)*linhas[2]);
    else if(l.escala){
     const a=Math.abs(n.x),b=Math.abs(n.y),d=Math.abs(n.z);
     l.uv.push((a>Math.max(b,d)?v.z:v.x)/l.escala,(b>Math.max(a,d)?v.z:v.y)/l.escala);
    }
   }
   for(const k of g.index.array)l.i.push(ini+k);
  }
  function bloco(l,c,x,y,z,a,b,d,rx=0,ry=0,rz=0){
   incluir(l,cubo,c,x,y,z,a,b,d,rx,ry,rz);
  }
  function tubo(l,c,x,y,z,r,h,e='y',k=12){
   const g=forma('c'+k,()=>new T.CylinderGeometry(1,1,1,k));
   incluir(l,g,c,x,y,z,r,h,r,e==='z'?pi/2:0,0,e==='x'?pi/2:0);
  }
  function tirante(l,c,a,b,r){
   const d=b.clone().sub(a),h=d.length(),m=a.clone().lerp(b,.5);
   q.setFromUnitVectors(eixo,d.normalize());
   incluir(l,forma('c8',()=>new T.CylinderGeometry(1,1,1,8)),c,m.x,m.y,m.z,r,h,r,null);
  }
  function aro(l,c,x,y,z,r,s,e='z',k=24){
   const g=forma(['a',s/r,k].join(),()=>new T.TorusGeometry(1,s/r,6,k));
   incluir(l,g,c,x,y,z,r,r,r,e==='y'?pi/2:0,e==='x'?pi/2:0);
  }

  function lamina(l,c,x,y,z,a,b,ry=0,rx=0,linhas=[1,0,1]){
   incluir(l,plano,c,x,y,z,a,b,1,rx,ry,0,linhas);
  }

  function placa(x,y,z,w,h,ry,ini,fim){
   lamina(sinais,0xffffff,x,y,z,w,h,ry,0,[1,1-(fim-3)/1024,(fim-ini-6)/1024]);
  }
  function sombra(x,z,w,d){lamina(sombras,0xffffff,x,.009,z,w,d,0,-pi/2)}
  // A área sob as cabines fica inteiramente aberta. A plataforma posterior
  // liga as três faixas e deixa 4 m para o acesso ao centro da estação.
  const inicio=-5.46,fim=10.728,tras=2.314;
  function laje(x,z,w,d){
   bloco(piso,0xffffff,x,-.163,z,w,.326,d);
   bloco(corpo,ferro,x,-.371,z,w-.004,.106,d-.004);
  }
  laje(0,(tras+fim)/2,19.4,fim-tras);
  laje(0,(tras+inicio)/2,4.4,tras-inicio);
  function balcao(x,z,x1,z1){
   const h=z===z1,d=Math.hypot(x1-x,z1-z),k=Math.ceil(d/1.93);
   for(let i=0;i<=k;i++){
    const u=x+(x1-x)*i/k,v=z+(z1-z)*i/k;
    bloco(corpo,ferro,u,.556,v,.064,1.096,.064);
    bloco(corpo,aco,u,.049,v,.125,.09,.125);
   }
   bloco(vidro,0x82bec4,(x+x1)/2,.539,(z+z1)/2,h?d:.029,.825,h?.029:d);
   bloco(corpo,cinza,(x+x1)/2,.146,(z+z1)/2,h?d:.05,.057,h?.05:d);
   tirante(corpo,azul,new V(x,1.117,z),new V(x1,1.117,z1),.049);
   tirante(corpo,ceu,new V(x,.948,z),new V(x1,.948,z1),.023);
  }
  balcao(-2.096,-5.363,2.096,-5.363);
  for(const s of [-1,1]){
   laje(s*7.75,(tras+inicio)/2,3.9,tras-inicio);
   balcao(2*s,10.624,9.575*s,10.624);
   balcao(9.575*s,-5.363,9.575*s,10.624);
   balcao(5.904*s,-5.363,9.575*s,-5.363);
   balcao(2.078*s,2.417,5.921*s,2.417);
   bloco(corpo,tinta,s*7.752,-.189,-5.464,3.9,.302,.04);
   bloco(corpo,tinta,9.708*s,-.174,2.643,.037,.336,16.196);
   for(const a of [-1,1]){
    const x=s*4+1.928*a;
    balcao(x,-5.363,x,-1.226);balcao(x,1.226,x,2.417);
    lamina(borda,0xffffff,x+.144*a,.014,-1.592,.302,7.52,0,-pi/2,[1,0,12]);
    bloco(corpo,mel,x-.093*a,-.077,-1.566,.071,.153,7.729);
    for(const k of [-1,1]){
     bloco(corpo,azul,x,.689,k*1.227,.142,1.379,.16);
     bloco(led,0xffffff,x,1.397,k*1.227,.123,.049,.137);
    }
   }
  }
  bloco(corpo,tinta,0,-.183,-5.464,4.4,.29,.04);
  bloco(corpo,tinta,0,-.183,10.727,19.4,.29,.041);
  // Dois lotes de portas, cada um deslocado paralelamente aos trilhos.
  for(const s of [-1,1]){
   const movel=grupo(raiz,'Folha '+s);
   const porta=lote(movel,'Portas '+s,esmalte());
   folhas.push({s,movel});
   for(const x of [-6.025,-1.975,1.975,6.025]){
    for(const h of [.216,.709,1.086])bloco(porta,h>.75?tinta:ferro,x,h,s*.563,.071,.076,1.121);
    for(let i=0;i<=4;i++)bloco(porta,i?cinza:azul,x,.646,s*(.039+.262*i),.058,.863,.044);
    bloco(porta,mel,x,.848,s*.079,.081,.144,.094);
   }
  }
  // Curva do telhado e vigas inclinadas em Y. A nervura mais baixa mantém
  // folga acima da linha e do engate em toda a saída.
  const altura=x=>9.365-.0214*x*x;
  function curva(l,c,x,z,dx,d,e,dy){
   const h1=altura(x),h2=altura(x+dx);
   bloco(l,c,x+dx/2,(h1+h2)/2+dy,z,Math.hypot(dx,h2-h1)+.009,e,d,0,0,Math.atan2(h2-h1,dx));
  }
  for(let j=-20;j<20;j++){
   const x=j*.49;
   if(j< -4||j>=4){
    curva(corpo,linho,x,2.498,.49,16.566,.157,0);
    // Juntas de pé das chapas dobradas seguem o arco até a calha.
    for(let i=0;i<11;i++)curva(corpo,0xb6c2bd,x,-5.359+1.542*i,.49,.047,.052,.097);
   }else curva(vidro,0xb7dedf,x,2.498,.49,16.51,.082,0);
   for(const z of [-5.735,10.731]){
    curva(corpo,tinta,x,z,.49,.181,.472,-.107);
    curva(luz,0xffe8bb,x,z,.49,.217,.05,-.295);
   }
   for(const z of [-4.057,2.129,6.265,9.416])curva(corpo,ferro,x,z,.49,.245,.298,-.21);
   if(Math.abs(x+.245)>2)curva(lamelas,madeira,x+.054,2.506,.367,16.202,.07,-.126);
  }
  for(const s of [-1,1]){
   bloco(corpo,tinta,s*1.966,altura(1.966)+.052,2.503,.139,.138,16.488);
   bloco(corpo,tinta,s*9.794,altura(9.794)-.072,2.502,.174,.276,16.524);
   bloco(corpo,mel,s*9.887,altura(9.794)-.165,2.502,.016,.04,16.531);
   for(const u of [1.956,5.339,9.732]){
    const y=altura(u);
    bloco(corpo,azul,u*s,y-.234,2.5,.108,.352,16.61);
    bloco(luz,claro,u*s,y-.425,2.5,.087,.046,16.586);
   }
   for(const z of [-4.057,2.129,6.265,9.416]){
    const x=8.743*s;
    sombra(x,z,1.79,1.967);
    tubo(corpo,cinza,x,.282,z,.367,.562,'y',16);
    tubo(corpo,azul,x,2.814,z,.186,5.619,'y',16);
    tubo(corpo,tinta,x,1.179,z,.204,1.074,'y',16);
    for(const h of [.615,1.762,4.94])tubo(corpo,mel,x,h,z,.214,.088);
    for(let j=0;j<6;j++)tubo(maquina,aco,x+.285*Math.sin(j*pi/3),.562,z+.285*Math.cos(j*pi/3),.038,.077,'y',6);
    tirante(corpo,azul,new V(x,4.986,z),new V(5.808*s,altura(5.808)-.213,z),.148);
    tirante(corpo,cinza,new V(x,5.374,z),new V(9.619*s,altura(9.619)-.209,z),.126);
    tirante(corpo,aco,new V(x,5.259,z),new V(x,altura(x)-.157,z),.111);
   }
  }
  for(let i=0;i<11;i++)bloco(corpo,cinza,0,9.223,-5.359+1.542*i,4,.135,.122);
  // Cabo de aço tangente à garganta da roda. Em x negativo, a velocidade
  // linear positiva aponta para -Z. A velocidade angular é por isso -vel/4.
  const trechoReto=new T.CylinderGeometry(1,1,1,8,1,true);
  for(const s of [-1,1]){
   incluir(cabo,trechoReto,preto,4*s,5.4,3.125,.04,6.25,.04,pi/2);
   const z=3.39,x=4*s;
   tirante(corpo,ferro,new V(x,altura(x)-.274,z),new V(x,6.089,z),.113);
   bloco(corpo,azul,x,6.036,z,1.062,.174,.264);
   for(const k of [-1,1]){
    bloco(maquina,cinza,x+.411*k,5.516,z,.112,1.056,.148);
    tubo(maquina,ferro,x+.323*k,5.061,z,.344,.068,'x',20);
   }
   tubo(maquina,preto,x,5.061,z,.299,.612,'x',24);
   tubo(maquina,mel,x,5.061,z,.108,1.038,'x',12);
  }
  const arco=new T.TorusGeometry(4,.04,8,96,pi);
  incluir(cabo,arco,preto,0,5.4,6.25,1,1,1,pi/2);
  aro(rotor,preto,0,0,0,3.868,.09,'y',96);
  for(const y of [-.128,.128]){
   aro(rotor,mel,0,y,0,3.893,.081,'y',96);
   aro(rotor,tinta,0,y,0,3.647,.132,'y',96);
  }
  tubo(rotor,ferro,0,0,0,.894,.505,'y',32);
  for(let k=0;k<18;k++){
   const a=k*pi/9,sen=Math.sin(a),cos=Math.cos(a);
   bloco(rotor,tinta,2.244*sen,0,2.244*cos,.192,.309,3.012,0,a);
   bloco(rotor,cinza,3.745*sen,0,3.745*cos,.247,.424,.323,0,a);
   tubo(rotor,aco,.753*sen,-.281,.753*cos,.068,.11,'y',6);
   tubo(rotor,aco,3.749*sen,-.242,3.749*cos,.054,.084,'y',6);
   if(k%3===0)bloco(rotor,claro,3.181*sen,-.163,3.181*cos,.187,.025,.297,0,a);
  }
  // Berço inferior e mancal do eixo de transmissão.
  for(const s of [-1,1]){
   const x=s*7.596;
   tubo(corpo,azul,x,2.239,6.25,.233,4.475,'y',16);
   tubo(corpo,cinza,x,.28,6.25,.392,.54,'y',16);
   tirante(corpo,ferro,new V(x,2.741,6.25),new V(5.387*s,4.479,6.25),.179);
   sombra(x,6.25,1.861,2.11);
   bloco(corpo,azul,0,4.486,6.25+s*.447,15.741,.414,.31);
   bloco(corpo,aco,0,4.268,6.25+s*.447,15.813,.068,.434);
   bloco(luz,claro,0,4.218,6.25+s*.447,15.625,.032,.138);
  }
  bloco(maquina,ferro,0,4.769,6.25,2.058,.215,1.528);
  tubo(maquina,cinza,0,5.498,6.25,.476,1.277,'y',30);
  tubo(maquina,preto,0,4.954,6.25,.673,.139,'y',30);
  tubo(maquina,aco,0,5.918,6.25,.768,.215,'y',30);
  tubo(maquina,tinta,0,6.235,6.25,.677,.438,'y',24);
  tubo(maquina,ferro,0,6.531,6.25,.719,.196,'y',24);
  tubo(maquina,ceu,0,7.196,6.25,.624,1.204,'y',28);
  tubo(maquina,aco,0,7.806,6.25,.719,.127,'y',28);
  tubo(maquina,preto,0,7.914,6.25,.616,.153,'y',28);
  for(let k=0;k<24;k++){
   const a=k*pi/12;
   bloco(maquina,tinta,.633*Math.sin(a),7.192,6.25+.633*Math.cos(a),.059,1.009,.154,0,a);
   tubo(maquina,aco,.571*Math.sin(a),8.003,6.25+.571*Math.cos(a),.023,.061,'y',6);
  }
  for(let i=-5;i<=5;i++)bloco(maquina,cinza,i*.08,8.009,6.25,.025,.033,2*Math.sqrt(.25-i*i*.0064));
  bloco(maquina,cinza,.763,6.676,6.19,.486,.749,.719);
  for(let i=0;i<3;i++){
   const z=6.02+i*.164;
   tirante(maquina,preto,new V(.849,6.502,z),new V(.847,8.883,z),.043);
  }
  bloco(maquina,cinza,.847,8.914,6.206,.474,.211,.669);
  bloco(maquina,ferro,2.964,8.947,6.241,4.341,.146,.442);
  // Sinalização em ambas as aproximações e nos corredores laterais.
  for(const s of [-1,1]){
   const z=s<0?-5.713:10.721;
   bloco(corpo,preto,0,8.041,z,9.022,1.991,.274);
   bloco(corpo,mel,0,7.039,z,9.052,.081,.243);
   for(const u of [-1,1]){
    placa(0,8.351,z+.141*u,8.861,1.208,u<0?pi:0,0,320);
    placa(0,7.414,z+.145*u,6.31,.628,u<0?pi:0,320,539);
    for(const a of [-1,1])bloco(corpo,tinta,a*3.824,7.411,z+.142*u,1.238,.614,.034);
   }
   for(const x of [-2.9,2.9])tirante(corpo,ferro,new V(x,8.31,z),new V(x,altura(x),z),.119);
   // Jardineira junto à balaustrada, sem reduzir a faixa de circulação.
   for(const x of [-8.783,8.783]){
    const b=s<0?-2.594:8.211;
    sombra(x,b,1.417,1.89);
    bloco(corpo,linho,x,.261,b,.791,.521,1.28);
    bloco(corpo,azul,x,.525,b,.755,.052,1.236);
    for(let i=0;i<20;i++){
     const a=i*2.41,h=.291+.588*rnd(),r=.222+.297*rnd();
     const cor=i%3===0?0x69a552:i%3===1?0x2f785a:0x205d4e;
     const curva=new V(x+r*Math.cos(a),.568+h,b+r*Math.sin(a));
     const origem=new V(x,.51,b+.62*(rnd()-.5));
     const p=origem.clone().lerp(curva,.65);p.y+=.051;
     const d=curva.clone().sub(origem);
     q.setFromUnitVectors(eixo,d.normalize());
     incluir(plantas,forma('folha',()=>new T.SphereGeometry(1,6,4)),cor,p.x,p.y,p.z,.066,h*.58,.033,null);
    }
   }
  }
  // A faixa de embarque indica para onde as cabines partem.
  bloco(corpo,preto,0,3.638,6.25,4.438,.991,.215);
  for(const s of [-1,1]){
   const ry=s<0?pi:0;
   placa(0,3.856,6.25+s*.113,4.196,.462,ry,539,762);
   placa(0,3.409,6.25+s*.113,4.196,.418,ry,762,1024);
   painelLateral(s);
  }
  function painelLateral(s){
   const x=s*8.831;
   // Placa de destino suspensa sobre a área de espera.
   for(const k of [-1,1]){
    const z=.179+1.166*k;
    const topo=altura(x)-.044;
    tubo(corpo,cinza,x,(topo+3.421)/2,z,.038,topo-3.421);
    tubo(corpo,ferro,x,topo-.196,z,.107,.211);
   }
   bloco(corpo,azul,x,3.04,.179,.181,.855,3.416);
   placa(x-.099*s,3.252,.179,3.281,.408,-s*pi/2,320,539);
   placa(x-.099*s,2.834,.179,3.281,.402,-s*pi/2,762,1024);
   placa(x+.099*s,3.212,.179,3.281,.465,s*pi/2,0,320);
   placa(x+.099*s,2.805,.179,3.281,.341,s*pi/2,320,539);
   for(const z of [.072,4.133]){
    sombra(x,z,1.325,3.393);
    for(const a of [-1,1]){
     bloco(corpo,ferro,x,.261,z+.793*a,.598,.437,.092);
     bloco(corpo,ferro,x+.231*s,.788,z+.793*a,.068,.734,.083);
    }
    for(let j=0;j<5;j++)bloco(lamelas,madeira,x+(-.25+j*.126)*s,.491,z,.105,.079,2.151);
    for(let j=0;j<4;j++)bloco(lamelas,madeira,x+.266*s,.708+j*.118,z,.081,.099,2.151);
   }
  }
  // Luminárias lineares e moldura de acesso no pórtico do eixo.
  for(const s of [-1,1]){
   bloco(corpo,ferro,s*2.138,4.218,6.25,.086,.274,.916);
   bloco(corpo,azul,s*7.719,7.646,2.52,.285,.219,15.696);
   bloco(luz,claro,s*7.719,7.497,2.52,.158,.08,15.434);
  }
  for(const l of lotes){
   const g=new T.BufferGeometry();
   for(const [k,d,r] of [['position',l.v,3],['normal',l.n,3],['color',l.c,3],['uv',l.uv,2]])
    if(d.length)g.setAttribute(k,new T.Float32BufferAttribute(d,r));
   g.setIndex(l.i);g.computeBoundingSphere();
   const m=new T.Mesh(g,l.m);m.name=l.nome;
   m.castShadow=m.receiveShadow=!!l.m.isMeshPhongMaterial&&!l.m.transparent;
   l.p.add(m);
  }
  let anterior=null,angulo=0;
  function atualizar(t,{escuro=false,reduzido=false,vel=0,porta=0}={}){
   const dt=anterior===null?0:t-anterior;
   if(!reduzido&&dt>0&&Number.isFinite(vel))angulo=(angulo-vel*dt/4)%(pi*2);
   anterior=t;roda.rotation.y=angulo;
   const fracao=Math.max(0,Math.min(1,porta));
   for(const {s,movel} of folhas)movel.position.z=s*fracao*1.121;
   led.m.color.set(fracao>.95?lima:mel);
   luz.m.color.setScalar(escuro?1.46:.84);
  }
  return {raiz,atualizar};
 }
 return {criar};
})();
