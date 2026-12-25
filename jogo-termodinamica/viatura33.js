'use strict';
// Costa Clara 03. Modelo editorial em metros. A carroceria é fixa, o rodado,
// a torre e a articulação de elevação usam os próprios eixos mecânicos.
const viatura33=(()=>{
 function criar(){
  const V=T.Vector3,pi=Math.PI,raiz=new T.Group(),lotes=[],rodas=[];
  raiz.name='Costa Clara 03';
  function grupo(p,nome,x=0,y=0,z=0){
   const o=new T.Group();o.name=nome;o.position.set(x,y,z);p.add(o);return o;
  }
  // Mancha de contato contínua com reforço sob os quatro pneus.
  const dados=new Uint8Array(128*256*4);
  function suavizar(t){const a=Math.max(0,Math.min(t,1));return a*a*(3-2*a)}
  for(let i=0;i<128*256;i++){
   const x=Math.abs((i%128+.5)/128-.5)*2.54,z=3.34-(Math.floor(i/128)+.5)/256*6.68;
   const escuro=suavizar((1.27-x)/.56)*suavizar((3.34-Math.abs(z))/.74);
   const roda=(x-(z<0?.86:.963))/.26,h=(z-(z<0?-2.02:1.76))/.46;
   const alfa=1-(1-.76*escuro)*(1-.89*Math.exp(-2*(roda*roda+h*h)));
   dados.set([255,255,255,Math.round(255*alfa)],i*4);
  }
  const mapaSombra=new T.DataTexture(dados,128,256);
  mapaSombra.minFilter=mapaSombra.magFilter=T.LinearFilter;mapaSombra.needsUpdate=true;
  const sombra=new T.Mesh(new T.PlaneGeometry(2.54,6.68),new T.MeshBasicMaterial({
   color:0x140f1a,transparent:true,depthWrite:false,map:mapaSombra
  }));
  sombra.name='Contato';sombra.rotation.x=-pi/2;sombra.position.y=.036;raiz.add(sombra);
  const tinta=()=>new T.MeshPhongMaterial({vertexColors:true,shininess:58,specular:0x616166});
  const fosco=()=>new T.MeshPhongMaterial({vertexColors:true,shininess:18,specular:0x252833});
  const luz=()=>new T.MeshBasicMaterial({vertexColors:true});
  function lote(p,nome,m=tinta()){
   const l={p,nome,m,v:[],n:[],c:[],uv:[],i:[]};lotes.push(l);return l;
  }
  const corpo=lote(raiz,'Carroceria'),det=lote(raiz,'Mecânica',fosco()),
   vidro=lote(raiz,'Vidros',new T.MeshPhongMaterial({vertexColors:true,transparent:true,
     opacity:.52,depthWrite:false,specular:0xb2dbec,shininess:75})),
   retro=lote(raiz,'Refletivos',luz()),freios=lote(raiz,'Freios',luz()),
   farois=lote(raiz,'Faróis',luz()),ambar=lote(raiz,'Âmbar',luz()),giro=lote(raiz,'Vermelho',luz());
  const vermelho=0xb9141d,vinho=0x760f18,vivo=0xe33831,sol=0xffd446,faixa=0xf8fc68,
   inox=0xb9c8c9,zinco=0x738599,prata=0xdee3e4,chumbo=0x334357,preto=0x181f27,
   pneu=0x10151b,azul=0x144460,noz=0x79513d,bronze=0xdc9a43,branco=0xfff7e6;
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
    if(linhas)l.uv.push(UV.getX(j),1-(linhas[0]+(1-UV.getY(j))*linhas[1])/1024);
   }
   for(const k of g.index.array)l.i.push(ini+k);
  }
  function bloco(l,c,x,y,z,a,b,d,rx=0,ry=0,rz=0){
   incluir(l,cubo,c,x,y,z,a,b,d,rx,ry,rz);
  }
  // Vértices intermediários marcam as duas tangências do raio de dobra.
  function painel(l,c,x,y,z,a,b,d,r){
   const g=forma(['p',a,b,d,r].join(),()=>{
    const o=new T.BoxGeometry(a,b,d,3,3,3),{position:P,normal:N}=o.attributes;
    for(let j=0;j<P.count;j++){
     v.fromBufferAttribute(P,j);n.set(0,0,0);
     for(const [k,t] of [['x',a],['y',b],['z',d]]){
      const s=Math.sign(v[k]);
      if(Math.abs(v[k])>t*.34)n[k]=s;
      v[k]=s*(t*.5-r);
     }
     n.normalize();v.addScaledVector(n,r);P.setXYZ(j,v.x,v.y,v.z);N.setXYZ(j,n.x,n.y,n.z);
    }
    return o;
   });
   incluir(l,g,c,x,y,z,1,1,1);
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
  function ovo(l,c,x,y,z,a,b,d){
   incluir(l,forma('o',()=>new T.SphereGeometry(1,12,8)),c,x,y,z,a,b,d);
  }
  const tela=document.createElement('canvas');tela.width=tela.height=1024;
  const ctx=tela.getContext('2d');
  function texto(y,h,fundo,frente,str){
   ctx.fillStyle=fundo;ctx.fillRect(0,y,1024,h);ctx.fillStyle=frente;
   ctx.textAlign='center';ctx.textBaseline='middle';ctx.font='900 '+Math.round(h*.84)+'px Arial';
   ctx.fillText(str,512,y+h*.55,976);
   return [y+2,h-4];
  }
  const aviso=texto(0,172,'#172431','#fff7c8','APOIO TÉRMICO'),
   frota=texto(172,200,'#8b141d','#fff5e3','COSTA CLARA  03'),
   placa=texto(372,248,'#f1f1df','#151d2a','CC • 0303'),
   numero=texto(620,404,'#ab1319','#fffae8','03');
  const mapa=new T.CanvasTexture(tela);mapa.colorSpace=T.SRGBColorSpace;mapa.anisotropy=4;
  const letras=lote(raiz,'Identificação',new T.MeshBasicMaterial({map:mapa}));
  function etiqueta(s,x,y,z,a,b,ry=0){incluir(letras,plano,branco,x,y,z,a,b,1,0,ry,0,s)}
  // Longarinas, cardã, eixos, degraus e capas de roda.
  bloco(det,preto,0,.59,0,1.34,.4,6.04);
  for(const z of [-2.02,1.76])tubo(det,chumbo,0,.46,z,.122,1.94,'x');
  for(const s of [-1,1]){
   bloco(det,chumbo,s*.59,.51,0,.185,.22,6.19);
   painel(corpo,vinho,s*.896,.74,-.128,.47,.54,2.42,.064);
   bloco(det,preto,s*.98,.49,-.17,.39,.093,2.42);
   bloco(corpo,inox,s*1.155,.532,-.17,.07,.065,2.38);
   for(let j=-4;j<=4;j++)bloco(corpo,zinco,s*1.133,.557,-.17+j*.234,.08,.018,.047);
   for(const z of [-2.02,1.76]){
    const frente=z<0,x=s*(frente?.86:.963);
    const suporte=grupo(raiz,(frente?'Direção ':'Eixo ')+s,x,.46,z);
    const giroRoda=grupo(suporte,'Rolamento');
    const r=lote(giroRoda,'Roda',fosco());
    rodas.push({suporte,giroRoda,frente});
    const esp=frente?.31:.36;
    tubo(r,pneu,0,0,0,.446,esp,'x',28);
    for(let k=0;k<28;k++){
     const a=k*pi/14;
     bloco(r,preto,0,.447*Math.cos(a),.447*Math.sin(a),esp*.954,.022,.077,a,0,0);
    }
    const f=s*esp/2;
    aro(r,preto,f,0,0,.363,.054,'x');aro(r,0x44505c,f+s*.042,0,0,.323,.009,'x');
    tubo(r,zinco,f,0,0,.292,.09,'x',24);
    aro(r,inox,f+s*.048,0,0,.275,.021,'x');
    tubo(r,chumbo,f+s*.051,0,0,.215,.03,'x',24);
    tubo(r,inox,f+s*.069,0,0,.134,.052,'x');
    tubo(r,zinco,f+s*.096,0,0,.083,.044,'x');
    for(let j=0;j<8;j++){
     const a=pi*j/4,b=a+pi/8;
     tubo(r,preto,f+s*.052,.237*Math.sin(a),.237*Math.cos(a),.034,.016,'x',8);
     tubo(r,prata,f+s*.076,.172*Math.sin(b),.172*Math.cos(b),.027,.031,'x',6);
    }
    for(let k=-3;k<=3;k++){
     const a=k*.4;
     bloco(det,preto,1.067*s,.46+.554*Math.cos(a),z+.554*Math.sin(a),.246,.089,.234,a);
     bloco(corpo,vermelho,1.14*s,.46+.599*Math.cos(a),z+.599*Math.sin(a),.103,.065,.251,a);
    }
    bloco(det,pneu,s*.98,.396,z+.59,.395,.45,.055);
   }
  }
  // Cabina avançada, retrovisores, quebra-sol, interior e condutor.
  painel(corpo,vermelho,0,1.214,-2.094,2.254,.538,2.185,.079);
  painel(corpo,vermelho,0,.755,-2.894,2.236,.55,.593,.063);
  painel(corpo,vinho,0,1.86,-1.116,2.231,.897,.189,.058);
  painel(corpo,vermelho,0,2.31,-2.044,2.271,.174,2.117,.06);
  bloco(det,preto,0,1.525,-2.88,2.16,.155,.408);
  bloco(vidro,0x255574,0,1.876,-3.086,2.105,.771,.035,.113);
  bloco(corpo,vinho,0,1.886,-3.116,.059,.803,.043,.113);
  bloco(corpo,preto,0,2.264,-3.106,2.23,.061,.16);
  for(const s of [-1,1]){
   const x=s*1.079;
   bloco(corpo,vermelho,x,1.88,-3.074,.121,.84,.123,.113);
   bloco(corpo,vinho,x,1.863,-1.967,.079,.823,.067);
   bloco(vidro,0x205979,x,1.867,-2.116,.027,.79,1.781);
   bloco(corpo,zinco,x,1.495,-2.101,.099,.063,1.93);
   bloco(corpo,vinho,s*1.126,1.225,-1.317,.012,.455,.022);
   bloco(det,preto,s*1.14,1.363,-1.56,.029,.063,.236);
   bloco(retro,faixa,s*1.129,1.173,-2.11,.017,.087,2.114);
   tirante(det,preto,new V(x,2.146,-2.781),new V(s*1.196,2.091,-2.883),.021);
   painel(det,preto,s*1.185,1.931,-2.886,.163,.355,.11,.029);
   bloco(corpo,zinco,s*1.185,1.931,-2.827,.134,.296,.016);
   painel(det,chumbo,.54*s,1.827,-1.71,.586,.685,.201,.065);
   const a=new V(.54*s,1.61,-3.158),b=new V(.54*s-.286,1.774,-3.141);
   tirante(det,preto,a,b,.016);tirante(det,preto,b.clone().add(new V(-.27,0,0)),b.clone().add(new V(.27,0,0)),.012);
   etiqueta(numero,s*1.133,1.351,-2.089,.382,.164,s*pi/2);
  }
  ovo(det,azul,-.54,1.678,-2.013,.245,.304,.227);
  ovo(det,noz,-.54,2.005,-2.102,.139,.17,.152);
  ovo(det,sol,-.54,2.117,-2.1,.156,.098,.175);
  bloco(det,sol,-.54,2.099,-2.232,.294,.038,.188);
  bloco(det,preto,-.54,2.038,-2.236,.225,.047,.043);
  aro(det,preto,-.54,1.674,-2.543,.189,.023);
  tirante(det,chumbo,new V(-.54,1.674,-2.543),new V(-.54,1.523,-2.89),.056);
  for(const s of [-1,1]){
   const a=new V(-.54+.198*s,1.776,-2.088),b=new V(-.54+.158*s,1.754,-2.54);
   tirante(det,azul,a,b,.066);ovo(det,noz,b.x,b.y,b.z,.065,.063,.081);
  }
  // Para-choque, grelha, faróis e sinalizadores.
  painel(det,preto,0,.513,-3.19,2.38,.288,.264,.055);
  bloco(corpo,inox,0,.488,-3.313,1.98,.102,.052);
  bloco(det,pneu,0,.958,-3.193,1.425,.571,.052);
  for(let j=0;j<7;j++)bloco(corpo,j===6?inox:zinco,0,.711+j*.079,-3.231,1.39,.028,.038);
  etiqueta(placa,0,.503,-3.342,.496,.125,pi);
  etiqueta(aviso,0,1.361,-3.196,1.33,.2,pi);
  for(const s of [-1,1]){
   painel(det,chumbo,s*.915,.906,-3.18,.36,.446,.107,.035);
   for(const y of [.814,.982]){
    bloco(farois,branco,.917*s,y,-3.24,.279,.106,.028);
    bloco(corpo,prata,.917*s,y+.058,-3.246,.29,.016,.041);
   }
   bloco(ambar,sol,.917*s,1.124,-3.226,.278,.082,.046);
   bloco(retro,faixa,.904*s,1.328,-3.184,.302,.114,.041);
   painel(det,preto,s*.663,2.425,-2.083,.816,.057,.22,.024);
   for(let i=0;i<4;i++)bloco(i<2?giro:ambar,i<2?0xff1e0c:0xffab11,s*(.383+i*.185),2.508,-2.084,.172,.114,.193);
  }
  // Tanque protegido, armários de persiana e compartimentos externos.
  painel(corpo,vermelho,0,1.636,.984,2.322,1.36,3.791,.088);
  painel(corpo,vinho,0,.755,2.689,2.302,.662,.688,.051);
  painel(det,zinco,0,2.333,1.026,2.12,.09,3.629,.035);
  for(const s of [-1,1]){
   const x=s*1.165;
   bloco(det,chumbo,x,1.114,.945,.024,.065,3.663);
   for(let j=0;j<3;j++){
    const z=-.253+j*1.198;
    bloco(det,vinho,x,1.672,z,.029,.971,1.153);
    bloco(corpo,zinco,s*1.184,1.688,z,.024,.84,1.047);
    for(let k=0;k<9;k++)bloco(corpo,inox,s*1.202,1.336+k*.091,z,.021,.072,1.047);
    bloco(det,preto,1.224*s,1.421,z,.044,.062,.382);
    bloco(corpo,prata,1.246*s,1.423,z,.011,.037,.278);
    for(const u of [-1,1])bloco(corpo,vivo,1.196*s,1.644,z+u*.544,.027,.886,.032);
   }
   for(let i=0;i<8;i++){
    bloco(retro,faixa,1.212*s,1.208,-.637+i*.45,.024,.102,.423);
    if(i%2===0)bloco(ambar,0xff981a,s*1.206,1.044,-.615+i*.45,.027,.062,.114);
   }
   etiqueta(frota,s*1.222,1.861,.945,2.278,.335,s*pi/2);
   bloco(retro,sol,s*1.166,2.211,.946,.019,.043,3.53);
   bloco(det,chumbo,s*.94,2.396,1.483,.216,.063,2.501);
   for(const z of [.318,1.447,2.622])tubo(corpo,inox,.953*s,2.463,z,.026,.15);
   tubo(corpo,prata,.953*s,2.549,1.453,.032,2.455,'z');
   tubo(det,preto,s*.651,2.476,1.4,.098,2.518,'z',16);
   for(const z of [.217,.764,1.851,2.53])tubo(corpo,inox,.651*s,2.476,z,.107,.093,'z',16);
   for(let i=0;i<5;i++)tubo(corpo,zinco,s*.651,2.476,.335+i*.057,.101,.017,'z');
  }
  tubo(det,chumbo,0,2.408,.695,.418,.081,'y',24);
  tubo(corpo,vermelho,0,2.462,.695,.376,.074,'y',24);
  aro(corpo,inox,0,2.497,.695,.339,.024,'y');
  bloco(corpo,zinco,0,2.539,.694,.351,.067,.058);
  painel(corpo,vinho,0,2.427,1.974,.862,.128,1.023,.044);
  bloco(det,chumbo,0,2.495,1.971,.798,.014,.858);
  for(let i=-4;i<=4;i++)bloco(corpo,vivo,i*.091,2.509,1.971,.042,.022,.835);
  // Face de operação da bomba. Escada ao lado dos enroladores.
  painel(det,preto,0,.399,3.087,2.428,.272,.491,.054);
  bloco(corpo,inox,0,.544,3.142,2.338,.056,.402);
  bloco(corpo,vinho,0,.699,3.041,2.305,.24,.081);
  bloco(corpo,vinho,0,1.414,2.909,2.305,1.438,.153);
  painel(det,chumbo,-.151,1.433,2.995,1.614,1.319,.107,.046);
  bloco(det,preto,-.151,1.594,3.047,1.526,.899,.022);
  bloco(corpo,inox,-.151,.979,3.048,1.519,.284,.029);
  for(const s of [-1,1]){
   const x=s*1.056;
   painel(det,preto,x,1.286,3.025,.189,1.136,.142,.027);
   for(let j=0;j<3;j++){
    const y=.876+j*.187;
    bloco(j===0?farois:j===1?freios:ambar,[0xffe4be,0xff1511,0xffa512][j],x,y,3.103,.155,.142,.039);
    for(const a of [-1,1])bloco(corpo,prata,x,y+a*.08,3.113,.169,.016,.034);
   }
   for(let j=0;j<4;j++)bloco(j%2?giro:ambar,j%2?0xff1007:0xffa20c,x,1.424+j*.113,3.102,.148,.09,.044);
   for(let j=0;j<6;j++){
    const u=s*(.423+j*.13);
    bloco(retro,j%2?0xd42619:faixa,u,.42,3.334,.128,.233,.012,0,0,-s*.634);
   }
   bloco(retro,faixa,s*1.054,1.989,2.991,.174,.219,.017);
   bloco(corpo,preto,s*.946,2.329,2.703,.344,.088,.281);
   painel(s<0?giro:ambar,s<0?0xff150d:0xffac14,s*.946,2.445,2.703,.287,.162,.224,.039);
  }
  etiqueta(aviso,-.149,2.204,2.999,1.548,.267);
  etiqueta(placa,0,.393,3.34,.626,.171);
  etiqueta(frota,-.12,.692,3.094,1.311,.215);
  tubo(det,preto,-.778,.291,2.813,.114,.732,'z');
  aro(corpo,zinco,-.778,.291,3.181,.102,.026);
  for(const x of [-.519,.218]){
   // Enroladores de mangueira com engate e válvula de bronze.
   tubo(det,zinco,x,1.662,3.08,.353,.044,'z',24);
   for(let j=0;j<4;j++)aro(det,x<0?(j%2?0xff7123:0xcb3915):(j%2?0xffd74c:0xd98623),
    x,1.662,3.138,.12+.058*j,.0275);
   aro(corpo,prata,x,1.662,3.164,.331,.018);
   tubo(corpo,bronze,x,1.662,3.163,.105,.131,'z');
   tubo(corpo,vinho,x,1.662,3.239,.063,.039,'z',6);
   const sinal=x<0?-1:1;
   bloco(det,preto,x+.19*sinal,1.859,3.183,.077,.202,.037,0,0,-sinal*.77);
   bloco(corpo,zinco,x+.19*sinal,1.859,3.201,.047,.199,.015,0,0,-sinal*.77);
   tubo(det,x<0?0xff7623:0xffc94a,x+sinal*.293,1.457,3.136,.036,.416);
   tubo(corpo,zinco,x+sinal*.293,1.264,3.136,.052,.132);
   tubo(corpo,bronze,x+sinal*.293,1.197,3.136,.061,.061);
   for(const k of [-1,1]){
    tubo(corpo,bronze,x+.172*k,1.022,3.115,.083,.123,'z');
    aro(corpo,k<0?azul:vivo,x+.172*k,1.022,3.194,.081,.021);
    tubo(det,preto,x+.172*k,1.022,3.184,.059,.031,'z');
   }
   tubo(corpo,inox,x,1.209,3.122,.114,.084,'z',20);
   tubo(det,branco,x,1.209,3.171,.088,.018,'z',20);
   tirante(det,preto,new V(x,1.209,3.184),new V(x-.04,1.262,3.184),.009);
  }
  for(const x of [.667,.928]){
   tubo(corpo,inox,x,1.587,3.19,.029,1.953);
   for(const y of [.679,1.973,2.484])tubo(corpo,zinco,x,y,3.021,.025,.389,'z');
  }
  for(let i=0;i<8;i++)tubo(corpo,prata,.797, .679+i*.267,3.199,.027,.298,'x');
  // Canhão com articulação coaxial. O objeto bocal aponta para -Z local.
  const torre=grupo(raiz,'Torre',0,2.87,-.58),cabeca=grupo(torre,'Elevação'),bocal=grupo(cabeca,'Bocal',0,0,-1.03);
  const suporte=lote(torre,'Base giratória'),jato=lote(cabeca,'Canhão');
  tubo(det,chumbo,0,2.382,-.58,.389,.128,'y',24);
  tubo(corpo,vermelho,0,2.489,-.58,.322,.14,'y',24);
  tubo(suporte,zinco,0,-.273,0,.266,.137,'y',20);
  aro(suporte,bronze,0,-.204,0,.241,.022,'y');
  for(const s of [-1,1]){
   painel(suporte,vivo,s*.194,-.105,0,.128,.445,.298,.048);
   tubo(suporte,chumbo,s*.271,0,0,.115,.074,'x');
   tubo(suporte,inox,s*.311,0,0,.078,.04,'x',8);
   tirante(suporte,preto,new V(s*.208,-.213,.122),new V(s*.208,.033,.217),.035);
  }
  tubo(jato,bronze,0,0,0,.148,.306,'x',20);
  tubo(jato,vermelho,0,0,-.37,.115,.668,'z',20);
  tubo(jato,chumbo,0,0,-.792,.093,.333,'z',20);
  for(const z of [-.226,-.61,-.688])tubo(jato,zinco,0,0,z,.137,.056,'z',20);
  for(let i=0;i<5;i++)tubo(jato,preto,0,0,-.774-i*.037,.096,.017,'z',20);
  tubo(jato,bronze,0,0,-.961,.088,.124,'z',24);
  tubo(jato,pneu,0,0,-1.025,.069,.01,'z',24);
  aro(jato,prata,0,0,-1.014,.077,.011);
  for(const l of lotes){
   const g=new T.BufferGeometry();
   for(const [k,d,r] of [['position',l.v,3],['normal',l.n,3],['color',l.c,3],['uv',l.uv,2]])
    if(d.length)g.setAttribute(k,new T.Float32BufferAttribute(d,r));
   g.setIndex(l.i);g.computeBoundingSphere();
   const m=new T.Mesh(g,l.m);m.name=l.nome;
   m.castShadow=m.receiveShadow=!!l.m.isMeshPhongMaterial&&!l.m.transparent;
   l.p.add(m);
  }
  const limitar=(x,a,b)=>Math.max(a,Math.min(x,b));
  function atualizar(t,estado={}){
   const {distancia=0,esterco=0,az=0,alt=0,sirene=false,reduzido=false,noite=false,freio=false}=estado;
   for(const r of rodas){
    r.giroRoda.rotation.x=-distancia/.46;
    if(r.frente)r.suporte.rotation.y=limitar(esterco,-.6,.6);
   }
   torre.rotation.y=limitar(az,-1.4,1.4);cabeca.rotation.x=limitar(alt,-.22,.68);
   const pulso=reduzido?0:Math.sin(8*t);
   giro.m.color.setScalar(sirene?1+.63*pulso:.28);
   ambar.m.color.setScalar(sirene?1-.63*pulso:.34);
   freios.m.color.setScalar(freio?1.74:noite?.57:.25);
   farois.m.color.setScalar(noite?1.45:.74);retro.m.color.setScalar(noite?1.19:.85);
  }
  if(typeof especiais56!=='undefined')especiais56.brigada(raiz,cabeca);
  atualizar(0);return {raiz,atualizar,bocal};
 }
 return {criar};
})();
