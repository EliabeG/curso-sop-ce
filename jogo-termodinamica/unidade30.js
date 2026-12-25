'use strict';
// Rádio 197 • unidade móvel de reportagem e instrumentação, frente em −Z.
// Todos os detalhes são fundidos por acabamento. A cena controla a raiz.
const unidade30=(()=>{
 const {PI,sin,cos}=Math,lados=[-1,1],v=(...a)=>new T.Vector3(...a);
 const gelo=0xf3f8f4,azul=0x073649,mar=0x006681,tur=0x04dcca,laranja=0xff6921,
       pneu=0x181e27,preto=0x0a111b,grafite=0x202d39,aco=0x57697b,liga=0xb9cad4;
 function rotulos(){
  const tela=document.createElement('canvas');tela.width=1024;tela.height=1024;
  const c=tela.getContext('2d');
  const branco='#f4fffa',sol='#ff7123',agua='#13e9d4',fundo='#052a40';
  function plano(cor,pts){
   c.fillStyle=cor;c.beginPath();pts.forEach(([x,y],i)=>i?c.lineTo(x,y):c.moveTo(x,y));
   c.closePath();c.fill()
  }
  function nome(txt,x,y,h,cor,max){
   c.fillStyle=cor;c.font='italic 900 '+h+'px "Arial Black",Arial,sans-serif';c.fillText(txt,x,y,max)
  }
  function pulso(x,y,s){
   c.save();c.translate(x,y);c.transform(s,0,-.19*s,s,0,0);
   // Farol em negativo e duas frentes de onda.
   plano(branco,[[-28,60],[-13,-4],[13,-4],[28,60],[6,60],[0,32],[-6,60]]);
   for(const lado of lados){
    c.save();c.scale(lado,1);
    for(const [r,cor] of [[37,agua],[62,branco]]){
     c.strokeStyle=cor;c.lineWidth=13;c.beginPath();c.arc(0,-11,r,-.96,.96);c.stroke()
    }
    c.restore()
   }
   c.fillStyle=sol;c.beginPath();c.arc(0,-11,17,0,2*PI);c.fill();c.restore()
  }
  c.fillStyle=fundo;c.fillRect(0,0,1024,1024);
  // Insígnia de leitura nos dois bordos e nas portas de trás.
  plano('#084c62',[[0,0],[443,0],[252,432],[0,432]]);
  plano('#093f55',[[499,0],[801,0],[610,432],[308,432]]);
  plano(agua,[[0,392],[663,392],[853,0],[904,0],[698,432],[0,432]]);
  plano(sol,[[736,432],[942,0],[1024,0],[1024,432]]);
  plano(branco,[[778,432],[984,0],[1008,0],[803,432]]);
  pulso(157,201,1.44);
  nome('RÁDIO',311,121,102,agua,395);nome('197',258,304,239,branco,462);
  nome('C O S T A   C L A R A',175,371,39,branco,460);
  // Faixas de visibilidade e pequenos painéis de frota.
  c.fillStyle=sol;c.fillRect(0,448,1024,114);
  for(let j=-2;j<=11;j++)plano(branco,[[j*97,448],[j*97+48,448],[j*97+108,562],[j*97+60,562]]);
  pulso(89,683,1);nome('RÁDIO 197',186,743,160,branco,775);
  c.fillStyle=branco;c.fillRect(0,804,1024,220);nome('ORLA 197',57,980,194,fundo,912);
  const t=new T.CanvasTexture(tela);t.colorSpace=T.SRGBColorSpace;t.anisotropy=4;t.name='Grafismos da Rádio 197';return t
 }
 function criar(){
  const raiz=new T.Group();raiz.name='Rádio 197';
  const bloco=new T.BoxGeometry(),pino=new T.CylinderGeometry(1,1,1,12),esfera=new T.SphereGeometry(1,12,8);
  const a=v(),b=v(),n=v(),q=new T.Quaternion(),mat=new T.Matrix4(),nm=new T.Matrix3(),cor=new T.Color();
  const eixoY=v(0,1,0),eixoZ=v(0,0,1);
  function lote(){
   const pos=[],norm=[],rgb=[],ix=[],uv=[];
   function ponto(p,cn){
    pos.push(p.x,p.y,p.z);norm.push(cn.x,cn.y,cn.z);rgb.push(cor.r,cor.g,cor.b)
   }
   function add(g,c,x,y,z,w,h,d,rot){
    const off=pos.length/3,A=g.attributes;
    mat.compose(v(x,y,z),rot?.isQuaternion?rot:q.setFromEuler(new T.Euler(...(rot||[0,0,0]))),v(w,h,d));
    nm.getNormalMatrix(mat);cor.set(c);
    for(let i=0;i<A.position.count;i++)ponto(a.fromBufferAttribute(A.position,i).applyMatrix4(mat),n.fromBufferAttribute(A.normal,i).applyNormalMatrix(nm));
    for(const j of g.index.array)ix.push(off+j)
   }
   function barra(c,p,r,w,h=0){
    const l=v(...p),dir=v(...r).sub(l),meio=l.clone().addScaledVector(dir,.5),len=dir.length();
    if(h)add(bloco,c,...meio.toArray(),w,h,len,q.setFromUnitVectors(eixoZ,dir.normalize()));
    else add(pino,c,...meio.toArray(),w,len,w,q.setFromUnitVectors(eixoY,dir.normalize()))
   }
   // Vértices do contorno de uma face convexa em ordem, normal orientada para fora.
   function face(c,pts,fora,tex){
    const off=pos.length/3;
    a.fromArray(pts[1]).sub(v(...pts[0]));b.fromArray(pts[2]).sub(v(...pts[0]));
    n.crossVectors(a,b).normalize();const inv=n.dot(v(...fora))<0;if(inv)n.negate();cor.set(c);
    for(const p of pts)ponto(a.fromArray(p),n);
    for(let j=1;j<pts.length-1;j++)ix.push(off,off+j+(inv?1:0),off+j+(inv?0:1));
    if(tex){
     const [y,h]=tex,u=1-y/1024,t=1-(y+h)/1024;uv.push(0,t,1,t,1,u,0,u)
    }
   }
   function fechar(nome,m,sombra=false){
    const g=new T.BufferGeometry();
    for(const [k,u] of [['position',pos],['normal',norm],['color',rgb],['uv',uv]])
     if(u.length)g.setAttribute(k,new T.Float32BufferAttribute(u,k==='uv'?2:3));
    g.setIndex(ix);g.computeBoundingSphere();
    const o=new T.Mesh(g,m);o.name=nome;o.castShadow=o.receiveShadow=sombra;raiz.add(o);return o
   }
   return {add,barra,face,fechar,box:(...t)=>add(bloco,...t),oval:(...t)=>add(esfera,...t)}
  }
  const P=lote(),M=lote(),G=lote(),L=lote(),A=lote(),D=lote(),S=lote();
  const rodaZ=[-1.576,1.611],xEixo=.881;
  // Fuselagem por seções, contorno inferior recortado acima dos quatro pneus.
  function forma(c,secoes){
   let prev;
   for(const [z,w,y,baixo,chanfro] of secoes){
    const h=chanfro,meio=(baixo+y)*.5;
    const ring=[[w-.049,baixo],[w,baixo+.046],[w,y-h],[w-h*.24,y-h*.45],[w-h*.63,y-.012],[w-h,y],[0,y+.014]];
    const pts=ring.concat(ring.slice(0,-1).reverse().map(([x,k])=>[-x,k])).map(([x,k])=>[x,k,z]);
    if(prev){
     for(let j=0;j<pts.length;j++){
      const l=(j+1)%pts.length;
      P.face(c,[prev[j],prev[l],pts[l],pts[j]],[pts[j][0]+pts[l][0],pts[j][1]+pts[l][1]-2*meio,0])
     }
    }else P.face(c,pts,[0,0,-1]);
    prev=pts
   }
   P.face(c,prev,[0,0,1])
  }
  const arcos=z=>Array.from({length:15},(_,k)=>[z-.46*cos(k*PI/14),.956,1.133,.414+.46*sin(k*PI/14),.071]);
  forma(gelo,[[-2.498,.807,1.034,.446,.094],[-2.425,.904,1.069,.431,.085],[-2.24,.942,1.112,.415,.076],
   ...arcos(rodaZ[0]),...arcos(rodaZ[1]),[2.356,.954,1.133,.418,.068],[2.467,.9,1.115,.422,.062]]);
  forma(gelo,[[-2.097,.816,1.143,1.028,.06],[-1.715,.881,1.242,1.036,.063],[-1.55,.878,1.265,1.038,.066],
   [-.783,.838,2.037,1.038,.111],[-.594,.881,2.125,1.038,.092],[-.075,.892,2.15,1.038,.12],
   [.095,.94,2.16,1.038,.121],[2.329,.941,2.16,1.038,.124],[2.462,.882,2.106,1.028,.109]]);
  M.box(preto,0,.432,0,1.445,.245,4.84);
  for(const z of rodaZ)M.barra(grafite,[-xEixo,.42,z],[xEixo,.42,z],.091);
  // Aros côncavos, ombros arredondados, gomos e freios.
  const roda=new T.CylinderGeometry(1,1,1,32),ombro=new T.TorusGeometry(.355,.056,6,32);
  const porca=new T.CylinderGeometry(1,1,1,6),friso=new T.TorusGeometry(.327,.006,4,32);
  for(const s of lados)for(const z of rodaZ){
   const x=s*xEixo,y=.42;
   const disco=(l,c,r,u,d)=>l.add(roda,c,s*u,y,z,r,d,r,[0,0,PI/2]);
   disco(M,pneu,.411,xEixo,.191);
   M.add(ombro,pneu,s*.966,y,z,1,1,1,[0,PI/2,0]);
   disco(M,pneu,.369,.986,.069);
   M.add(friso,aco,s*1.021,y,z,1,1,1,[0,PI/2,0]);
   disco(P,tur,.278,.998,.065);disco(P,liga,.266,1.031,.008);
   disco(M,preto,.237,1.037,.008);disco(P,aco,.183,1.041,.006);
   disco(M,grafite,.094,1.055,.034);disco(P,tur,.065,1.071,.01);
   disco(M,preto,.046,1.082,.013);
   P.box(laranja,s*1.047,.442,z-.17,.017,.137,.043);
   for(let j=0;j<32;j++){
    const f=2*PI*j/32,t=j%2?1:-1;
    M.box(j%4?pneu:grafite,x+.017*t,y+.408*cos(f),z+.408*sin(f),.224,.024,.049,[f,.14*t,0]);
    if(j%2===0){
     const pt=(r,k)=>[s*1.054,y+r*cos(f+k),z+r*sin(f+k)];
     for(const d of lados)P.barra(d===1?liga:aco,pt(.069,0),pt(.246,d*.144),.023,.022);
     P.add(porca,liga,s*1.075,y+.076*cos(f),z+.076*sin(f),.009,.014,.009,[0,0,PI/2])
    }
   }
   for(let j=0;j<14;j++){
    const f=PI*j/14,g=PI*(j+1)/14;
    const pt=(h,r,k)=>[s*h,.414+r*sin(k),z-r*cos(k)];
    const fora=[0,sin((f+g)/2),-cos((f+g)/2)];
    M.face(grafite,[pt(1.048,.447,f),pt(1.048,.504,f),pt(1.048,.504,g),pt(1.048,.447,g)],[s,0,0]);
    M.face(aco,[pt(1.048,.504,f),pt(.937,.534,f),pt(.937,.534,g),pt(1.048,.504,g)],fora);
    M.face(preto,[pt(.74,.447,f),pt(1.048,.447,f),pt(1.048,.447,g),pt(.74,.447,g)],fora.map(e=>-e))
   }
  }
  // Vidro envolvente, para-brisa, retrovisores e duas portas.
  const vid=0x102639;
  G.face(vid,[[-.85,1.266,-1.666],[.85,1.266,-1.666],[.772,2.048,-.84],[-.772,2.048,-.84]],[0,1,-1]);
  G.face(0x062036,[[-.788,1.951,-.948],[.788,1.951,-.948],[.77,2.044,-.849],[-.77,2.044,-.849]],[0,1,-1]);
  M.barra(preto,[-.85,1.264,-1.67],[.85,1.264,-1.67],.023);
  M.barra(preto,[-.789,2.05,-.845],[.789,2.05,-.845],.022);
  for(const s of lados){
   const lat=(l,c,x,pts)=>l.face(c,pts.map(([z,h])=>[s*x,h,z]),[s,0,0]);
   const tra=(l,c,y,z,w,h,d,x=.963)=>l.box(c,s*x,y,z,w,h,d);
   const vinco=(l,c,x,pts,w=.008)=>{
    for(let j=1;j<pts.length;j++)l.barra(c,[s*x,...pts[j-1]],[s*x,...pts[j]],w,w)
   };
   P.barra(gelo,[s*.862,1.244,-1.64],[s*.8,2.043,-.816],.053);
   P.barra(gelo,[s*.805,2.04,-.81],[s*.872,2.118,-.58],.045);
   M.barra(preto,[s*.693,1.283,-1.663],[s*.144,1.345,-1.594],.012);
   M.barra(preto,[s*.34,1.278,-1.664],[s*.227,1.34,-1.6],.009);
   lat(M,preto,.918,[[-1.592,1.14],[-1.575,1.27],[-.794,2.043],[-.026,2.066],[-.026,1.149]]);
   lat(G,0x0b2035,.923,[[-1.476,1.209],[-1.455,1.301],[-.767,1.97],[-.137,1.991],[-.137,1.201]]);
   vinco(P,gelo,.917,[[1.163,-1.59],[1.273,-1.57],[2.059,-.804],[2.077,-.03]],.05);
   vinco(P,liga,.926,[[1.188,-1.53],[1.177,-.044]],.015);
   vinco(M,preto,.928,[[1.207,-1.12],[1.637,-1.12]],.027);
   M.barra(preto,[s*.927,1.232,-1.28],[s*1.069,1.332,-1.219],.034);
   M.oval(grafite,s*1.061,1.364,-1.23,.086,.105,.105);
   G.oval(vid,s*1.065,1.362,-1.18,.079,.089,.071);
   P.oval(tur,s*1.064,1.411,-1.252,.08,.061,.088);
   L.box(0xff932c,s*1.145,1.369,-1.251,.007,.013,.062);
   tra(M,preto,.822,-2.186,.037,.084,.182,.944);
   tra(L,0xff902c,.832,-2.186,.028,.022,.156,.957);
   tra(P,aco,.794,-2.186,.028,.01,.156,.957);
   vinco(M,preto,.96,[[1.114,-1.17],[.89,-1.108],[.464,-1.015],[.464,-.031],[1.105,-.031]],.009);
   tra(M,preto,1.021,-.264,.028,.049,.187);
   tra(P,liga,1.037,-.264,.026,.024,.166,.974);
   tra(M,grafite,.466,.012,.086,.121,2.195);
   tra(P,tur,.555,.008,.024,.042,2.126);
   tra(M,preto,.331,.014,.197,.079,2.156);
   tra(P,liga,.368,.013,.038,.025,2.082,1.052);
   for(const j of [-1,0,1])tra(M,grafite,.374,.61*j,.18,.018,.331);
   lat(P,azul,.961,[[-1.033,.59],[-.746,.943],[.881,.943],[1.039,.59]]);
   for(let j=0;j<3;j++){
    const z0=-.968+.179*j;
    lat(P,j===1?laranja:tur,.97,[[z0,.59],[z0+.265,.943],[z0+.398,.943],[z0+.13,.59]])
   }
   tra(M,preto,.758,.512,.022,.179,.636,.977);
   for(let j=0;j<5;j++)tra(P,aco,.693+j*.032,.512,.03,.011,.583,.984);
   // Paredes externas do compartimento técnico e vinil lateral.
   tra(P,azul,1.528,1.221,.048,1.108,2.272,.941);
   const lado=s*1.099;
   D.face(0xffffff,[[s*.968,1.016,1.221+lado],[s*.968,1.016,1.221-lado],[s*.968,2.042,1.221-lado],[s*.968,2.042,1.221+lado]],[s,0,0],[0,432]);
   tra(P,laranja,.956,1.223,.026,.027,2.231,.96);
   tra(P,tur,2.092,1.224,.035,.023,2.18,.939);
   tra(M,preto,.62,2.251,.018,.207,.172,.955);
   tra(P,aco,.65,2.251,.014,.125,.126,.966);
   tra(L,0xffbb40,.763,2.207,.016,.046,.119,.953)
  }
  // Para-choque dianteiro, grade aletada, placa de proteção e olhais.
  M.box(preto,0,.866,-2.498,1.646,.325,.067);
  M.box(grafite,0,.531,-2.494,1.842,.247,.192);
  P.box(aco,0,.37,-2.491,1.167,.077,.204);
  P.box(tur,0,.68,-2.596,1.511,.028,.027);
  M.box(preto,0,.532,-2.586,.966,.17,.042);
  for(let j=0;j<4;j++){
   P.box(j===3?tur:aco,0,.769+j*.064,-2.534,.93,.017,.028);
   M.box(aco,0,.469+j*.035,-2.609,.834,.009,.01);
   for(const s of lados)P.box(preto,s*(.34-.084*j),.37,-2.598,.046,.027,.012)
  }
  M.box(grafite,0,.864,-2.571,.234,.223,.061);
  for(const s of lados){
   P.barra(tur,[s*.026,.818,-2.611],[s*.078,.931,-2.611],.021,.022);
   P.box(laranja,s*.056,.468,-2.621,.023,.012,.014);
   M.box(preto,s*.772,.567,-2.588,.271,.146,.049);
   L.box(gelo,s*.783,.532,-2.62,.173,.037,.018);
   M.box(grafite,s*.692,.858,-2.504,.393,.25,.079);
   P.box(aco,s*.692,.853,-2.546,.36,.203,.025);
   G.box(vid,s*.692,.853,-2.56,.351,.191,.016);
   L.box(0xd0f8ff,s*.704,.938,-2.582,.388,.027,.027);
   L.box(0xc2f4ff,s*.516,.86,-2.582,.029,.178,.027);
   for(let j=0;j<3;j++)L.box(gelo,s*(.591+j*.093),.844,-2.577,.063,.075,.027);
   L.box(0xff9b39,s*.74,.76,-2.581,.253,.019,.026);
   P.box(laranja,s*.565,.433,-2.591,.078,.115,.114);
   M.box(preto,s*.565,.429,-2.654,.037,.064,.018);
   M.barra(grafite,[s*.441,.377,-2.61],[s*.533,.713,-2.654],.033);
   P.barra(tur,[s*.447,1.067,-2.401],[s*.343,1.279,-1.697],.134,.024);
   P.barra(laranja,[s*.564,1.074,-2.391],[s*.449,1.26,-1.707],.018,.028)
  }
  L.box(0xffac3a,0,.896,-2.608,.043,.038,.023);
  D.face(gelo,[[.31,.49,-2.627],[-.31,.49,-2.627],[-.31,.625,-2.627],[.31,.625,-2.627]],[0,0,-1],[805,216]);
  // Portas traseiras, lanternas verticais, soleira e degrau.
  P.box(azul,0,1.534,2.456,1.641,1.127,.062);
  const traseira=(w,y,h,z,faixa)=>D.face(0xffffff,[[-w,y,z],[w,y,z],[w,y+h,z],[-w,y+h,z]],[0,0,1],faixa);
  traseira(.765,1.217,.72,2.492,[0,432]);
  traseira(.736,.599,.162,2.503,[450,110]);
  traseira(.326,.84,.148,2.509,[805,216]);
  traseira(.411,1.019,.167,2.493,[575,213]);
  M.box(grafite,0,.433,2.482,1.929,.227,.221);
  P.box(aco,0,.534,2.593,1.862,.025,.033);
  P.box(tur,0,.391,2.597,1.447,.015,.027);
  M.box(preto,0,.293,2.571,.993,.068,.239);
  P.box(liga,0,.319,2.687,.989,.021,.016);
  M.box(preto,.013,1.552,2.499,.01,1.063,.008);
  M.box(preto,.554,1.106,2.519,.159,.056,.061);
  L.box(0xff253a,0,2.062,2.503,.692,.034,.031);
  for(const s of lados){
   M.box(preto,s*.851,1.211,2.446,.137,1.176,.118);
   for(let j=0;j<8;j++)L.box(j===1?gelo:j===6?0xff8e2d:0xff2031,s*.855,.721+j*.138,2.513,.083,.104,.023);
   L.box(0xff162c,s*.851,.442,2.597,.134,.039,.016);
   for(const h of [.817,1.214,1.887])P.box(aco,s*.747,h,2.512,.109,.053,.065)
  }
  // Travessas, mala de instrumentos e sinalizador âmbar sem iluminação dinâmica.
  for(const z of [-.462,.562,1.612]){
   P.box(aco,0,2.247,z,1.788,.057,.086);
   for(const s of lados)M.box(preto,s*.716,2.19,z,.143,.116,.155)
  }
  for(const s of lados){
   M.barra(grafite,[s*.851,2.329,-.544],[s*.851,2.329,1.791],.027);
   for(const z of [-.46,.562,1.612])P.box(liga,s*.851,2.29,z,.051,.118,.047)
  }
  for(const x of [-.422,-.064,.362,.655])M.box(grafite,x,2.257,.794,.046,.057,1.691);
  M.box(grafite,-.699,2.25,-.344,.067,.067,.471);
  M.box(preto,0,2.275,-.521,1.627,.11,.23);
  M.box(grafite,0,2.423,-.521,1.623,.047,.241);
  P.box(tur,0,2.25,-.648,1.485,.023,.027);
  L.box(gelo,0,2.366,-.551,.363,.056,.174);
  for(const s of lados){
   P.box(laranja,s*.484,2.364,-.521,.59,.088,.17);
   for(let j=0;j<6;j++)A.box(0xffbc32,s*(.243+j*.102),2.365,-.521,.087,.073,.228)
  }
  P.box(laranja,.493,2.426,.614,.499,.287,1.064);
  M.box(grafite,.493,2.518,.614,.509,.062,1.079);
  for(const z of [.266,.958])M.box(preto,.493,2.425,z,.543,.303,.05);
  P.box(aco,.493,2.388,.069,.148,.059,.043);
  for(const [x,z,h] of [[.722,1.59,.734],[-.695,-.175,.503]]){
   M.add(pino,preto,x,2.331,z,.049,.167,.049);
   P.barra(aco,[x,2.313,z],[x,2.313+h,z+.089],.011);
   L.oval(laranja,x,2.313+h,z+.089,.018,.025,.018)
  }
  // Antena de recepção • parábola com três hastes e foco na frente do prato.
  const centro=v(-.242,2.612,1.203),eixo=v(-.442,.758,.482).normalize();
  const base=v().crossVectors(eixoY,eixo).normalize(),cima=v().crossVectors(eixo,base);
  const prato=(r,f,d=r*r*.64)=>centro.clone().addScaledVector(base,r*cos(f)).addScaledVector(cima,r*sin(f)).addScaledVector(eixo,d).toArray();
  M.box(grafite,-.242,2.286,1.203,.48,.092,.48);
  P.add(pino,liga,-.242,2.405,1.203,.104,.306,.104);
  M.oval(grafite,-.21,2.53,1.17,.092,.088,.095);
  for(let k=0;k<30;k++){
   const f=2*PI*k/30,g=2*PI*(k+1)/30;
   for(const d of [1,-1]){
    const s=(r,u)=>prato(r,u,r*r*.64+d*.009);
    for(let i=0;i<4;i++){
     const r=.094*i,R=.094*(i+1),p=[s(r,f),s(R,f),s(R,g)];
     if(i)p.push(s(r,g));
     P.face(d>0?gelo:azul,p,eixo.clone().multiplyScalar(d).toArray())
    }
   }
   P.barra(tur,prato(.376,f),prato(.376,g),.023,.024);
   if(k%10===0)M.barra(aco,prato(.349,f),prato(0,0,.373),.009)
  }
  P.barra(laranja,prato(0,0,.315),prato(0,0,.434),.047);
  // Sombras de contato com queda suave, inclusive quando o modo leve está ativo.
  const sombra=(x,z,w,d,y)=>S.face(0xffffff,[[x-w,y,z+d],[x+w,y,z+d],[x+w,y,z-d],[x-w,y,z-d]],[0,1,0],[0,1024]);
  sombra(0,0,1.146,2.69,.013);sombra(0,0,1.122,2.631,.014);
  for(const s of lados)for(const z of rodaZ)sombra(s*.872,z,.266,.474,.017);
  const cv=document.createElement('canvas');cv.width=cv.height=64;
  const c=cv.getContext('2d'),rad=c.createRadialGradient(32,32,0,32,32,32);
  rad.addColorStop(0,'#fff');rad.addColorStop(.58,'#ffffffbc');rad.addColorStop(1,'#ffffff00');
  c.fillStyle=rad;c.fillRect(0,0,64,64);
  const dia=typeof envMap==='undefined'?null:envMap,escuro=typeof envNoite==='undefined'?dia:envNoite;
  const esmalte=new T.MeshPhongMaterial({vertexColors:true,envMap:dia,combine:T.MixOperation,reflectivity:.066,specular:0x626d7d,shininess:74});
  const vidro=new T.MeshPhongMaterial({vertexColors:true,envMap:dia,combine:T.MixOperation,reflectivity:.163,specular:0xa3b5bf,shininess:99});
  const giro=new T.MeshBasicMaterial({vertexColors:true,toneMapped:false});
  const faixas=new T.MeshLambertMaterial({map:rotulos(),emissive:0xffffff});
  P.fechar('Verniz e ligas',esmalte,true);
  M.fechar('Pneus e proteções',new T.MeshLambertMaterial({vertexColors:true}),true);
  G.fechar('Cristal',vidro,true);
  L.fechar('Luzes de posição',new T.MeshBasicMaterial({vertexColors:true,toneMapped:false}));
  A.fechar('Baliza âmbar',giro);
  D.fechar('Rádio 197 • Costa Clara',faixas);
  S.fechar('Contato',new T.MeshBasicMaterial({map:new T.CanvasTexture(cv),color:0x110d1e,transparent:true,opacity:.8,depthWrite:false}));
  // A estampa mantém sua cor à sombra. O pulso desacelera suavemente nos extremos.
  faixas.emissiveMap=faixas.map;
  function atualizar(t,noite,reduzir){
   const env=noite?escuro:dia;
   if(vidro.envMap!==env)vidro.envMap=esmalte.envMap=env;
   faixas.emissiveIntensity=noite?.49:.134;
   giro.color.setScalar(reduzir?1.06:.586+1.37*(.5+.5*sin(t*4.32))**2)
  }
  atualizar(0,false,false);
  if(typeof especiais56!=='undefined')especiais56.radio(raiz);
  return {raiz,atualizar}
 }
 return {criar}
})();
