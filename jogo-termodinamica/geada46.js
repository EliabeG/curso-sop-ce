'use strict';
// GEADA · furgão de distribuição frigorífica de Costa Clara, em metros.
// A origem fica no asfalto. Frente −Z e direita do motorista +X.
// A criação e a animação não registram objetos nem sorteios na cena da rua.
const geada46=(()=>{
 // Uma única imagem local contém as portas, o painel lateral, a marca
 // da cabine e a placa. Os frisos, fechos e refletores têm volume próprio.
 function adesivos(){
  return texture(1024,1024,c=>{
   function ret(x,y,w,h,cor){c.fillStyle=cor;c.fillRect(x,y,w,h)}
   function letra(t,x,y,tam,cor,max){
    c.font='900 '+tam+'px Barlow,Arial,sans-serif';c.textAlign='center';
    c.fillStyle=cor;c.fillText(t,x,y,max)
   }
   function floco(x,y,r,cor,l){
    c.save();c.translate(x,y);c.strokeStyle=cor;c.lineWidth=l;c.lineCap='round';
    c.beginPath();
    for(let i=0;i<6;i++){
     const a=i*PI/3;
     const p=(u,v)=>[r*(u*Math.cos(a)-v*Math.sin(a)),r*(u*Math.sin(a)+v*Math.cos(a))];
     c.moveTo(0,0);c.lineTo(...p(0,-1));
     for(const s of [-1,1]){
      c.moveTo(...p(0,-.51));c.lineTo(...p(s*.24,-.74));
      c.moveTo(...p(0,-.21));c.lineTo(...p(s*.22,-.34))
     }
    }
    c.stroke();c.restore()
   }
   function fundo(x,y,w,h){
    c.save();c.beginPath();c.rect(x,y,w,h);c.clip();c.translate(x,y);
    const g=c.createLinearGradient(0,0,w*.2,h);
    g.addColorStop(0,'#ffffff');g.addColorStop(.7,'#daedef');g.addColorStop(1,'#91c6cf');
    ret(0,0,w,h,g);
    for(let k=0;k<3;k++){
     const fase=k===2?1:k*.5;
     c.fillStyle=['#6ce8ca','#009597','#053444'][k];
     c.beginPath();c.moveTo(0,h);
     c.lineTo(0,h*(.59+.28*fase));
     c.bezierCurveTo(.31*w,h*(1.04+.07*fase),.62*w,h*(.46+.18*fase),w,h*(.56+.15*fase));
     c.lineTo(w,h);c.fill()
    }
    for(let j=0;j<5;j++)floco(w*(.83+.09*j),h*(.41+.17*j),h*(.36-.015*j),'#b9fffb59',4);
    for(let i=0;i<15;i++)ret(0,i*(h/15),w,2,'#fff2');
    const sombra=c.createLinearGradient(0,0,w,0);
    sombra.addColorStop(0,'#04172247');sombra.addColorStop(.05,'#0000');
    sombra.addColorStop(.94,'#0000');sombra.addColorStop(1,'#03172240');
    ret(0,0,w,h,sombra)
   }
   const mar='#063a49',sol='#ffd47e',agua='#6ff7e0';
   fundo(0,0,512,484);
   floco(256,109,82,mar,12);
   letra('GEADA',256,279,112,mar,358);
   ret(0,390,512,95,mar);
   letra('C O S T A   C L A R A',256,431,27,'#fcffff',310);
   ret(133,450,246,5,agua);
   c.restore();
   fundo(0,484,1024,540);
   floco(168,186,115,'#00817e',19);
   letra('GEADA',600,237,174,mar,531);
   ret(0,420,1024,107,mar);
   letra('C O S T A    C L A R A',491,469,43,'#ffffff',580);
   ret(68,453,133,8,agua);ret(776,453,170,8,sol);c.restore();
   ret(512,0,512,168,'#fafaf8');ret(512,0,512,36,'#1b4fa3');
   letra('COSTA CLARA',768,28,28,'#ffffff',303);
   letra('FRI4C46',768,144,123,'#101928',444);
   ret(512,168,512,316,mar);floco(768,265,65,agua,10);
   letra('GEADA',768,430,113,'#f0ffff',399)
  })
 }
 function criar(){
  const raiz=new T.Group(),pecas=[],rodas=[],ventoinhas=[],cache=new Map();
  raiz.name='GEADA · Rota Fria';
  const forma=(chave,f)=>{
   if(!cache.has(chave))cache.set(chave,f());
   return cache.get(chave)
  };
  const aresta=0xb8d0cf,aluminio=0x879aa0,branco=0xf1f4e8,turquesa=0x008886,
   azul=0x00405a,menta=0x65f4d2,noiteAzul=0x062333,grafite=0x212b35,
   preto=0x0d1219,pneu=0x191c23,aco=0x53616d,latão=0xffc86a;
  const ref=(r,b)=>paint(0xffffff,{vertexColors:true,envMap,combine:T.MixOperation,reflectivity:r,
   specular:0xa4b6c2,shininess:b});
  function lote(p,nome,m){
   const a={p,nome,m,xyz:[],n:[],i:[],c:[],uv:[]};pecas.push(a);return a
  }
  const pintura=lote(raiz,'Verniz',ref(.105,92)),estrutura=lote(raiz,'Chassi',matte(0xffffff,{vertexColors:true})),
   frisos=lote(raiz,'Aço escovado',ref(.31,71)),vidros=lote(raiz,'Vidros',paint(0x385362,
    {transparent:true,opacity:.44,depthWrite:false,envMap,combine:T.MixOperation,reflectivity:.37,shininess:94})),
   rotulos=lote(raiz,'Pintura gráfica',paint(0xffffff,{map:adesivos(),specular:0x323938,shininess:33}));
  const lampada=(n,c)=>lote(raiz,n,flat(c)),farol=lampada('Facho',0xf5fbff),
   guia=lampada('Posição',0xff6132),freio=lampada('Freio',0xff281c),
   pisca=[lampada('Esquerda',0xffab19),lampada('Direita',0xffab19)],
   estado=lampada('Frio',0x49ffff);
  // Após a construção fica uma única malha por conjunto rígido e acabamento.
  const cor=new T.Color(),v=V(),n=V(),mat=new T.Matrix4(),inversa=new T.Matrix3(),
   q=new T.Quaternion(),ang=new T.Euler(),cima=V(0,1,0);
  function inserir(a,g,k,x,y,z,w=1,h=1,d=1,rx=0,ry=0,rz=0,ret){
   if(rx!==null)q.setFromEuler(ang.set(rx,ry,rz));
   mat.compose(v.set(x,y,z),q,n.set(w,h,d));inversa.getNormalMatrix(mat);
   const ini=a.xyz.length/3,{position:P,normal:N,uv:U}=g.attributes;
   cor.setHex(k);
   for(let j=0;j<P.count;j++){
    v.fromBufferAttribute(P,j).applyMatrix4(mat);n.fromBufferAttribute(N,j).applyNormalMatrix(inversa);
    a.xyz.push(v.x,v.y,v.z);a.n.push(n.x,n.y,n.z);
    if(a.m.vertexColors)a.c.push(cor.r,cor.g,cor.b);
    if(ret){
     const [u,v0,l,t]=ret;
     a.uv.push((u+2+U.getX(j)*(l-4))/1024,1-(v0+2+(1-U.getY(j))*(t-4))/1024)
    }
   }
   for(const ix of g.index.array)a.i.push(ini+ix)
  }
  const bloco=(a,c,x,y,z,w,h,d,rx=0,ry=0,rz=0)=>inserir(a,cube,c,x,y,z,w,h,d,rx,ry,rz);
  const decal=(x,y,z,w,h,ry,r)=>inserir(rotulos,plane,0xffffff,x,y,z,w,h,1,0,ry,0,r);
  function cilindro(a,c,x,y,z,r,h,eixo='y',seg=12){
   const geo=forma('c'+seg,()=>new T.CylinderGeometry(1,1,1,seg));
   inserir(a,geo,c,x,y,z,r,h,r,eixo==='z'?PI/2:0,0,eixo==='x'?PI/2:0)
  }
  function barra(a,c,p0,p1,r){
   const u=V(...p0),e=V(...p1),m=u.clone().lerp(e,.5),delta=e.sub(u);
   q.setFromUnitVectors(cima,delta.clone().normalize());
   inserir(a,cyl,c,m.x,m.y,m.z,r,delta.length(),r,null)
  }
  // Seções planas com quinas arredondadas. As normais acompanham o raio.
  function canto(a,c,x,y,z,w,h,d,r){
   const geo=forma([w,h,d,r].join(),()=>{
    const b=new T.BoxGeometry(1,1,1,3,3,3),{position:P,normal:N}=b.attributes;
    for(let i=0;i<P.count;i++){
     v.fromBufferAttribute(P,i);n.set(0,0,0);
     for(const [e,l] of [['x',w],['y',h],['z',d]]){
      const s=Math.sign(v[e]);
      if(Math.abs(v[e])>.4)n[e]=s;
      v[e]=s*(l/2-r)
     }
     n.normalize();v.addScaledVector(n,r);P.setXYZ(i,v.x,v.y,v.z);N.setXYZ(i,n.x,n.y,n.z)
    }
    return b
   });
   inserir(a,geo,c,x,y,z)
  }
  function face(a,c,pts){
   const ini=a.xyz.length/3,p=V(...pts[0]);
   n.crossVectors(V(...pts[1]).sub(p),V(...pts[2]).sub(p)).normalize();
   cor.setHex(c);
   for(const xyz of pts){
    a.xyz.push(...xyz);a.n.push(n.x,n.y,n.z);
    if(a.m.vertexColors)a.c.push(cor.r,cor.g,cor.b)
   }
   for(let j=2;j<pts.length;j++)a.i.push(ini,ini+j-1,ini+j)
  }
  function aro(a,c,x,y,z,r,t,eixo,seg=28){
   const b=forma('a'+[r,t,seg].join(),()=>new T.TorusGeometry(r,t,5,seg));
   inserir(a,b,c,x,y,z,1,1,1,eixo==='y'?PI/2:0,eixo==='x'?PI/2:0)
  }
  const esferoide=(a,k,x,y,z,w,h,d)=>inserir(a,ovalLeve,k,x,y,z,w,h,d);
  // Baú isotérmico. As faixas refletivas, os encaixes das dobradiças
  // e os tubos dos fechos projetam silhuetas independentes na traseira.
  canto(pintura,branco,0,1.821,1.062,2.014,1.97,2.936,.059);
  bloco(estrutura,noiteAzul,0,1.817,2.523,1.951,1.886,.048);
  decal(0,1.815,2.553,1.876,1.813,0,[0,0,512,484]);
  bloco(estrutura,preto,0,1.814,2.556,.012,1.816,.01);
  for(const y of [.857,2.768]){
   bloco(frisos,aresta,0,y,2.551,2.036,.081,.044);
   bloco(frisos,aluminio,0,y-.027,2.575,1.993,.012,.009)
  }
  for(const s of [-1,1]){
   decal(1.009*s,1.822,1.071,2.797,1.769,s*PI/2,[0,484,1024,540]);
   for(const z of [-.375,2.5]){
    canto(frisos,aresta,.984*s,1.823,z,.074,1.966,.099,.014)
   }
   for(const y of [.881,2.766]){
    bloco(frisos,aresta,1.008*s,y,1.07,.027,.101,2.861);
    bloco(frisos,aluminio,1.023*s,y-.021,1.071,.009,.015,2.853);
    for(let j=0;j<18;j++)bloco(estrutura,aco,1.029*s,y+.02,-.29+.158*j,.005,.01,.01)
   }
   for(let j=0;j<5;j++){
    const z=-.197+.536*j;
    bloco(estrutura,0xc93832,1.024*s,.862,z,.009,.045,.252);
    bloco(estrutura,branco,1.024*s,.862,z+.198,.009,.045,.139);
    bloco(guia,0xffffff,1.028*s,.8,z+.09,.02,.028,.082)
   }
   bloco(frisos,aluminio,.977*s,1.823,2.546,.08,1.963,.072);
   bloco(frisos,branco,.954*s,1.823,2.586,.014,1.889,.01);
   for(const y of [1.098,1.786,2.501]){
    bloco(estrutura,azul,.892*s,y,2.572,.143,.102,.045);
    bloco(frisos,aresta,.89*s,y,2.598,.15,.073,.014);
    cilindro(frisos,aluminio,.964*s,y,2.602,.022,.135);
    for(const h of [-1,1]){
     cilindro(frisos,branco,.964*s,y+h*.037,2.602,.025,.03);
     cilindro(estrutura,aco,(.883+.032*h)*s,y,2.61,.009,.014,'z',6)
    }
   }
   const x=.734*s;
   cilindro(estrutura,aco,x,1.812,2.578,.02,1.85);
   cilindro(frisos,aresta,x,1.812,2.587,.014,1.822);
   for(const y of [.957,1.485,2.139,2.676]){
    bloco(estrutura,grafite,x,y,2.574,.105,.055,.043);
    cilindro(frisos,aresta,x,y,2.592,.025,.049);
    for(const j of [-1,1])cilindro(frisos,branco,x+j*.042,y,2.598,.009,.014,'z',6)
   }
   bloco(estrutura,noiteAzul,x,1.285,2.58,.119,.167,.042);
   bloco(frisos,aluminio,.63*s,1.302,2.618,.26,.048,.022);
   bloco(estrutura,preto,.542*s,1.305,2.632,.116,.039,.022);
   bloco(frisos,aresta,.724*s,1.256,2.635,.046,.084,.021);
   cilindro(estrutura,aco,.724*s,1.242,2.65,.009,.015,'z',8);
   bloco(estrutura,preto,.871*s,2.763,2.58,.197,.066,.029);
   bloco(freio,0xffffff,.871*s,2.763,2.597,.164,.045,.012);
   for(const y of [.943,2.682])bloco(guia,0xffffff,.904*s,y,2.562,.052,.086,.012);
   for(let j=0;j<4;j++){
    const z=-.084+j*.739;
    bloco(pintura,0xe1e8dc,.78*s,2.805,z,.081,.029,.596)
   }
  }
  // Barra de supervisão do frio. Os seis pontos altos ficam cianos
  // durante a refrigeração e escurecem ao desligar o compressor.
  canto(estrutura,preto,0,2.743,2.59,.603,.098,.063,.019);
  for(let i=0;i<6;i++)bloco(estado,0xffffff,(i-2.5)*.087,2.745,2.626,.075,.049,.013);
  // Travessas inferiores, tanque e estepe. A placa tem área reservada no centro.
  bloco(estrutura,preto,0,.633,.044,1.414,.274,5.03);
  bloco(estrutura,aco,0,.767,1.041,1.987,.093,2.926);
  bloco(pintura,azul,0,.722,1.041,1.999,.087,2.926);
  cilindro(estrutura,pneu,0,.37,2.043,.339,.182,'y',24);
  canto(estrutura,grafite,0,.537,2.512,1.98,.322,.212,.051);
  bloco(frisos,aco,0,.687,2.618,1.922,.021,.027);
  bloco(estrutura,preto,0,.543,2.628,.539,.209,.037);
  decal(0,.533,2.649,.483,.153,0,[512,0,512,168]);
  canto(estrutura,preto,0,.324,2.563,1.919,.145,.256,.041);
  bloco(frisos,aluminio,0,.394,2.637,1.803,.018,.122);
  for(let j=-6;j<=6;j++)bloco(estrutura,aco,j*.125,.405,2.635,.059,.006,.118);
  for(const s of [-1,1]){
   const x=.774*s;
   canto(estrutura,preto,x,.541,2.611,.395,.246,.086,.032);
   bloco(estrutura,0x7d0a11,x,.572,2.65,.339,.138,.024);
   for(const y of [.555,.605])bloco(freio,0xffffff,x,y,2.669,.307,.033,.016);
   for(let j=0;j<3;j++)bloco(pisca[+(s>0)],0xffffff,s*(.764+.069*j),.477,2.667,.059,.071,.014);
   bloco(estrutura,branco,.677*s,.475,2.667,.102,.047,.012);
   bloco(guia,0xffffff,.94*s,.565,2.662,.023,.149,.01);
   for(let i=0;i<3;i++){
    const xx=(.329+i*.089)*s;
    bloco(estrutura,latão,xx,.54,2.626,.059,.116,.012,0,0,-s*.44)
   }
   bloco(estrutura,0xba252e,.788*s,.318,2.694,.256,.039,.008);
   bloco(estrutura,preto,.843*s,.394,2.033,.296,.482,.042);
   bloco(estrutura,aco,.843*s,.215,2.053,.275,.031,.013);
   canto(estrutura,grafite,.83*s,.471,.245,.234,.337,1.029,.044);
   for(const z of [-.068,.553])bloco(frisos,aluminio,.949*s,.47,z,.013,.307,.049);
   bloco(frisos,aco,.986*s,.336,.296,.041,.074,1.173);
   bloco(estrutura,preto,.605*s,.369,.029,.125,.173,4.415)
  }
  // Cabine curta. Vidros e montantes seguem a inclinação do para-brisa.
  canto(pintura,turquesa,0,1.022,-1.389,1.871,.471,1.903,.094);
  canto(pintura,turquesa,0,.763,-2.438,1.815,.739,.416,.104);
  canto(pintura,turquesa,0,.931,-.769,1.869,.929,.652,.066);
  canto(pintura,turquesa,0,1.723,-.562,1.814,1.167,.224,.076);
  canto(pintura,turquesa,0,2.29,-1.005,1.75,.128,1.167,.054);
  bloco(estrutura,noiteAzul,0,2.211,-.985,1.645,.042,.984);
  bloco(estrutura,preto,0,1.244,-1.949,1.745,.16,.528,.151);
  bloco(estrutura,grafite,0,1.329,-1.892,1.666,.077,.333,.127);
  face(pintura,turquesa,[[.85,1.087,-2.602],[-.85,1.087,-2.602],[-.879,1.273,-2.242],[.879,1.273,-2.242]]);
  const vidroBaixo=s=>[s*.888,1.272,-2.211],vidroAlto=s=>[s*.818,2.234,-1.531];
  face(vidros,0xffffff,[vidroBaixo(1),vidroBaixo(-1),vidroAlto(-1),vidroAlto(1)]);
  barra(estrutura,preto,vidroAlto(-1),vidroAlto(1),.042);
  barra(estrutura,grafite,vidroBaixo(-1),vidroBaixo(1),.043);
  bloco(estrutura,preto,0,2.152,-1.434,.029,.148,.034);
  canto(estrutura,noiteAzul,0,2.083,-1.414,.284,.107,.06,.021);
  bloco(estrutura,preto,0,1.278,-1.728,1.585,.158,.209);
  for(const s of [-1,1]){
   barra(pintura,turquesa,vidroBaixo(s),vidroAlto(s),.056);
   const meio=[s*.911,1.273,-.663],fundo=[s*.837,2.23,-.663];
   const janela=[vidroBaixo(s),vidroAlto(s),fundo,meio];
   face(vidros,0xffffff,s>0?janela:janela.reverse());
   barra(estrutura,noiteAzul,meio,fundo,.035);
   barra(pintura,turquesa,[s*.844,2.247,-1.514],fundo,.04);
   barra(estrutura,noiteAzul,vidroBaixo(s),meio,.027);
   barra(estrutura,preto,[s*.901,1.287,-1.618],[s*.828,2.106,-1.618],.019);
   barra(pintura,turquesa,[s*.858,1.106,-2.556],[s*.895,1.242,-2.214],.058);
   barra(estrutura,preto,[s*.347,1.297,-2.226],[s*.447,1.369,-2.172],.016);
   barra(estrutura,preto,[s*.105,1.366,-2.168],[s*.794,1.392,-2.152],.013);
   porta(s);
   // Cada espelho tem dois braços, lente externa e repetidor.
   for(const y of [1.402,1.638])barra(estrutura,preto,[s*.89,y,-1.803],[s*1.116,y-.024,-1.884],.024);
   canto(estrutura,grafite,s*1.121,1.551,-1.872,.167,.387,.145,.055);
   bloco(frisos,aresta,s*1.116,1.577,-1.799,.121,.234,.014,0,s*.142);
   bloco(frisos,aluminio,s*1.116,1.416,-1.799,.119,.062,.014,-.124,s*.142);
   bloco(pisca[+(s>0)],0xffffff,s*1.118,1.567,-1.945,.125,.027,.014);
   // Banco e encosto.
   canto(estrutura,grafite,.422*s,1.447,-.811,.48,.647,.149,.064);
   canto(estrutura,preto,.422*s,1.848,-.777,.304,.218,.145,.05)
  }
  function porta(s){
   bloco(estrutura,noiteAzul,s*.939,1.039,-.684,.012,.626,.017);
   bloco(estrutura,preto,s*.946,1.166,-.856,.018,.058,.166);
   bloco(frisos,aluminio,s*.964,1.178,-.863,.026,.029,.14);
   bloco(estrutura,preto,s*.907,.54,-.816,.124,.341,.566);
   bloco(estrutura,grafite,s*.943,.324,-.841,.126,.126,.599);
   bloco(frisos,aluminio,s*.953,.392,-.835,.125,.013,.511);
   bloco(pintura,azul,s*.946,.818,-1.158,.014,.069,1.336);
   bloco(pintura,menta,s*.946,.87,-1.158,.015,.013,1.337);
   decal(.944*s,1.046,-1.312,.473,.287,s*PI/2,[512,168,512,316])
  }
  // Condutor de boné e uniforme, braços em direção ao volante.
  const pele=0xbb7644;
  esferoide(estrutura,azul,-.42,1.503,-1.081,.259,.328,.159);
  esferoide(estrutura,pele,-.42,1.908,-1.096,.116,.159,.132);
  esferoide(estrutura,noiteAzul,-.42,1.951,-1.035,.127,.135,.109);
  cilindro(estrutura,pele,-.42,1.755,-1.076,.087,.16);
  esferoide(estrutura,turquesa,-.42,2.022,-1.095,.133,.107,.149);
  esferoide(estrutura,menta,-.42,2.013,-1.229,.121,.014,.101);
  esferoide(estrutura,pele,-.42,1.895,-1.224,.029,.037,.024);
  for(const s of [-1,1]){
   esferoide(estrutura,preto,-.42+.046*s,1.94,-1.218,.054,.028,.012);
   esferoide(estrutura,pele,-.42+.108*s,1.899,-1.086,.024,.034,.019);
   const ombro=[-.42+.194*s,1.616,-1.122],cotovelo=[-.42+.238*s,1.441,-1.337],mao=[-.42+.163*s,1.537,-1.592];
   barra(estrutura,azul,ombro,cotovelo,.083);barra(estrutura,pele,cotovelo,mao,.048);
   esferoide(estrutura,pele,...mao,.055,.067,.061)
  }
  barra(estrutura,aco,[-.42,1.401,-1.779],[-.42,1.516,-1.602],.038);
  inserir(estrutura,new T.TorusGeometry(.177,.02,5,19),preto,-.42,1.512,-1.599,1,1,1,.483);
  bloco(estrutura,grafite,-.42,1.517,-1.607,.35,.041,.045);
  // Dutos de entrada, grade, defletor, projetores e luz diurna.
  canto(estrutura,grafite,0,.422,-2.571,1.905,.316,.239,.058);
  bloco(estrutura,preto,0,.351,-2.674,.995,.131,.044);
  bloco(frisos,aco,0,.287,-2.688,1.355,.024,.021);
  canto(estrutura,noiteAzul,0,.828,-2.622,.921,.457,.112,.038);
  for(let j=0;j<6;j++){
   bloco(estrutura,aco,0,.707+j*.055,-2.681,.826,.018,.013);
   for(let i=-5;i<=5;i++)bloco(estrutura,grafite,.068*i,.679+j*.055,-2.674,.016,.044,.016)
  }
  for(const s of [-1,1]){
   canto(estrutura,noiteAzul,.652*s,.894,-2.59,.441,.243,.126,.044);
   bloco(frisos,aresta,.645*s,.904,-2.651,.342,.141,.02);
   for(const x of [.563,.712]){
    cilindro(estrutura,preto,s*x,.898,-2.671,.065,.033,'z',16);
    cilindro(farol,0xffffff,s*x,.898,-2.69,.047,.016,'z',16)
   }
   bloco(farol,0xffffff,.662*s,1.009,-2.646,.344,.024,.027);
   bloco(pisca[+(s>0)],0xffffff,.832*s,.909,-2.651,.041,.137,.022);
   bloco(frisos,aco,.689*s,.43,-2.687,.282,.083,.012);
   bloco(farol,0xffffff,.689*s,.43,-2.695,.205,.035,.008)
  }
  bloco(frisos,aresta,0,.877,-2.687,.227,.123,.014,0,0,.212);
  bloco(estrutura,azul,0,.877,-2.696,.147,.063,.007,0,0,.212);
  decal(0,.544,-2.7,.462,.132,PI,[512,0,512,168]);
  // Módulo de refrigeração sobre a cabine. Duas ventoinhas dão
  // continuidade ao movimento por inércia quando o compressor desliga.
  canto(estrutura,noiteAzul,0,2.388,-1.005,1.392,.126,.983,.036);
  canto(pintura,branco,0,2.649,-1.003,1.594,.508,1.271,.11);
  canto(estrutura,azul,0,2.632,-1.615,1.321,.274,.081,.032);
  for(let i=-5;i<=5;i++)bloco(estrutura,aco,i*.101,2.637,-1.661,.019,.201,.027,0,0,.185);
  for(let i=-2;i<=2;i++)bloco(estrutura,noiteAzul,0,2.643+i*.043,-1.681,1.193,.012,.018);
  bloco(estado,0xffffff,0,2.837,-1.604,.489,.025,.035);
  for(const s of [-1,1]){
   const x=.361*s,z=-1.02;
   for(let i=0;i<7;i++)bloco(estrutura,azul,.795*s,2.634,-1.363+.084*i,.02,.17,.037,.304);
   cilindro(estrutura,preto,x,2.899,z,.305,.04,'y',32);
   aro(frisos,aluminio,x,2.921,z,.302,.014,'y',31);
   const fan=group(raiz,x,2.932,z),rotor=lote(fan,'Hélice',matte(0xffffff,{vertexColors:true}));
   fan.name='Ventoinha '+(s<0?'esquerda':'direita');ventoinhas.push(fan);
   for(let j=0;j<7;j++){
    const a=j*TAU/7;
    bloco(rotor,0x6a8990,.161*Math.sin(a),0,.161*Math.cos(a),.076,.014,.196,0,a-.198,0)
   }
   cilindro(rotor,aresta,0,0,0,.075,.024,'y',16);
   for(const r of [.11,.201,.276])aro(estrutura,aco,x,2.952,z,r,.006,'y',24);
   for(let j=0;j<4;j++)bloco(estrutura,aco,x,2.954,z,.015,.013,.582,0,j*PI/4);
   cilindro(frisos,aresta,x,2.961,z,.052,.013,'y',12)
  }
  // Pneus de perfil abaulado, aros de aço com respiradouros, cubos e
  // porcas. A banda e o aro giram juntos, mantendo as pinças no chassi.
  const raio=.366;
  const eixos=[-1.72,1.544];
  for(const z of eixos){
   cilindro(estrutura,preto,0,.37,z,.085,1.774,'x');
   for(const s of [-1,1]){
    const x=s*.847;
    // Saia protegendo a caixa da roda junto à cabine.
    if(z<0){
     const curva=a=>[s*.939,.365+.433*Math.sin(a),z+.433*Math.cos(a)];
     for(let i=0;i<12;i++){
      const a=curva(i*PI/12),b=curva((i+1)*PI/12);
      const trecho=[a,b,[b[0],.827,b[2]],[a[0],.827,a[2]]];
      face(pintura,turquesa,s>0?trecho:trecho.reverse())
     }
    }
    const borda=forma('paralama',()=>new T.TorusGeometry(.411,.037,5,21,PI+.14));
    inserir(estrutura,borda,grafite,.968*s,.365,z,1,1,1,-.07,PI/2,0);
    cilindro(estrutura,preto,s*.746,raio,z,.366,.109,'x',24);
    bloco(estrutura,0xc35634,s*.945,.381,z+.134,.031,.149,.067);
    const ponto=group(raiz,x,raio,z),roda=lote(ponto,'Pneu e cubo',paint(0xffffff,{vertexColors:true,shininess:32,specular:0x2d3342}));
    ponto.name='Roda '+(z<0?'dianteira':'traseira')+(s<0?' esquerda':' direita');rodas.push(ponto);
    const perfil=[[.208,-.119],[.269,-.124],[.327,-.117],[.354,-.103],[.361,-.091],[raio,-.072],[raio,-.035],[.358,-.028],
     [raio,-.022],[raio,.022],[.358,.028],[raio,.035],[raio,.072],[.361,.091],[.354,.103],[.327,.117],[.269,.124],[.208,.119]];
    const borracha=forma('banda',()=>new T.LatheGeometry(perfil.map(p=>new T.Vector2(...p)),36));
    inserir(roda,borracha,pneu,0,0,0,1,1,1,0,0,-PI/2);
    cilindro(roda,aco,0,0,0,.213,.25,'x',28);
    aro(roda,preto,s*.121,0,0,.281,.005,'x');
    aro(roda,aresta,s*.127,0,0,.206,.012,'x');
    cilindro(roda,grafite,.129*s,0,0,.177,.014,'x',26);
    cilindro(roda,aluminio,.139*s,0,0,.116,.021,'x',20);
    cilindro(roda,aco,.146*s,0,0,.066,.024,'x',15);
    for(let j=0;j<12;j++){
     const a=j*PI/6,Y=Math.cos(a),Z=Math.sin(a);
     bloco(roda,aresta,.138*s,.148*Y,.148*Z,.017,.077,.047,a);
     if(!(j%2))cilindro(roda,branco,.151*s,.086*Y,.086*Z,.015,.023,'x',6)
    }
    shadow(raiz,x,z,.773,1.003,.027)
   }
  }
  shadow(raiz,0,.021,4.377,8.887,.029);
  shadow(raiz,0,.031,3.48,7.533,.032);
  for(const a of pecas){
   const geo=new T.BufferGeometry();
   for(const [nome,lista,k] of [['position',a.xyz,3],['normal',a.n,3],['color',a.c,3],['uv',a.uv,2]]){
    if(lista.length)geo.setAttribute(nome,new T.Float32BufferAttribute(lista,k))
   }
   geo.setIndex(a.i);geo.computeBoundingSphere();
   const obj=mesh(geo,a.m,0,0,0,a.p,!a.m.isMeshBasicMaterial&&!a.m.transparent);
   obj.name=a.nome
  }
  let turno=0,lado=0,giro=0,escuro;
  function animar(dt,vel,direcao,parar,noite,compressor){
   if(escuro!==noite){
    escuro=noite;
    for(const l of [pintura,frisos,vidros])l.m.envMap=escuro?envNoite:envMap;
    farol.m.color.setHex(noite?0xe8ffff:0xbed4d7);
    guia.m.color.setHex(noite?0xff5729:0xae3727)
   }
   for(const r of rodas)r.rotation.x=(r.rotation.x-vel*dt/raio)%TAU;
   const alvo=compressor?19:0,tau=compressor?.19:.42,k=-Math.expm1(-dt/tau);
   const angulo=dt*alvo+(giro-alvo)*tau*k;
   giro+=(alvo-giro)*k;
   for(let j=0;j<ventoinhas.length;j++){
    const h=ventoinhas[j];h.rotation.y=(h.rotation.y+(j?1:-1)*angulo)%TAU
   }
   turno=lado===direcao?(turno+dt)%.78:0;lado=direcao;
   for(let i=0;i<2;i++){
    const ligado=direcao===(i?1:-1)&&turno<.42;
    pisca[i].m.color.setHex(ligado?0xffb51a:0x64351c)
   }
   freio.m.color.setHex(parar?0xff392d:noite?0xbd1421:0x771728);
   estado.m.color.setHex(compressor?0x60fff5:0x174657)
  }
  animar(0,0,0,false,false,false);
  if(typeof especiais56!=='undefined')especiais56.geada(raiz);
  return {raiz,animar}
 }
 return {criar}
})();
