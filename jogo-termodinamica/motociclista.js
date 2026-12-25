'use strict';
// Arraia 660 · macacão de pista e capacete integral. Metros, frente em −Z.
// Os encaixes são locais à moto. Quem conduz o conjunto aplica a inclinação externa.
function criarMotociclista(){
 const {sin,cos,abs,min,max,sqrt,PI}=Math,tau=2*PI,Q=PI/2,V=(...p)=>new T.Vector3(...p);
 const sat=v=>max(0,min(1,v)),mist=(a,b,t)=>a+(b-a)*t;
 function suave(a,b,x){const u=sat((x-a)/(b-a));return u*u*(3-2*u)}
 function no(p,nome){
  const o=new T.Group();o.name=nome;if(p)p.add(o);return o;
 }
 const root=no(null,'Piloto da Arraia'),centro=no(root,'Quadril'),torso=no(root,'Jaqueta'),cabeca=no(root,'Capacete integral');
 const grafite=0x27303a,sombra=0x10151f,coal=0x1b222c,preto=0x090d12,cinza=0x445464,claro=0x8191a1;
 const marfim=0xf1e3bf,chumbo=0x384552,turquesa=0x25e7d5,petroleo=0x187f85,coral=0xff633e,metal=0xb9c5ca;
 function tinta(b,s,extra={}){
  return new T.MeshPhongMaterial({vertexColors:true,shininess:b,specular:s,...extra});
 }
 const couro=tinta(26,0x414955),rigido=tinta(81,0x758390),verniz=tinta(106,0x99adb9);
 const filete=tinta(36,0x596e72,{emissive:0x17685f,emissiveIntensity:.17});
 // Reflexos originais da orla. O horizonte responde à câmera pelo vetor de
 // reflexão do material, sem passar a cidade por uma segunda renderização.
 function panorama(noite){
  const w=256,h=128,a=new Uint8Array(w*h*4);
  for(let y=0;y<h;y++)for(let x=0;x<w;x++){
   const k=4*(y*w+x),u=x/w,v=y/h-.5;
   const quadra=Math.floor(x/7),altura=.029+.116*(.51+.49*sin(quadra*71.214));
   const sol=sin(u*tau-1.249),brilho=Math.exp(-69*abs(v-.016))*max(0,sol);
   const janela=(x%7!==0&&y%3===1&&sin(x*73+y*13)>-.3)?1:0;
   let r,g,b;
   if(v<0){
    const brilhoPista=.5+.5*sin(28*Math.atan2(-v*18,cos(u*tau))+.7);
    g=21+17*brilhoPista+(noite?0:21);r=g*.45;b=g*1.23;
   }else if(v<altura&&cos(quadra*.157)>-.44){
    r=12+janela*(noite?187:63);g=32+janela*(noite?94:68);b=48+janela*(noite?37:66);
   }else{
    const azul=Math.exp(-5.4*v);
    r=noite?8+azul*55:14+azul*189;g=noite?20+azul*88:83+azul*157;b=noite?49+azul*110:129+azul*121;
   }
   const f=Math.exp(-158*((v-.123)**2+(cos(u*tau-1.249))**2))*(sol>0?1:0);
   a[k]=min(255,r+f*204+brilho*167);a[k+1]=min(255,g+f*208+brilho*129);a[k+2]=min(255,b+f*172+brilho*84);a[k+3]=255;
  }
  const m=new T.DataTexture(a,w,h);m.colorSpace=T.SRGBColorSpace;m.magFilter=m.minFilter=T.LinearFilter;
  m.mapping=T.EquirectangularReflectionMapping;m.needsUpdate=true;return m;
 }
 const reflexos=[panorama(false),panorama(true)];
 const espelho=tinta(147,0xb3eeff,{envMap:reflexos[0],combine:T.MixOperation,reflectivity:.865});
 // Os recortes e painéis são fundidos por articulação e acabamento.
 const lotes=new Map(),cor=new T.Color(),mat=new T.Matrix4(),normal=new T.Matrix3(),aux=V(),rot=new T.Quaternion();
 const eul=new T.Euler(),origem=V(),escala=V(),caixote=new T.BoxGeometry();
 const bola=new T.SphereGeometry(.5,11,7),miudo=new T.SphereGeometry(.5,7,5),pino=new T.CylinderGeometry(.5,.5,1,12);
 function adicionar(p,m,tom,g,x=0,y=0,z=0,l=1,h=1,d=1,rx=0,ry=0,rz=0){
  if(!lotes.has(p))lotes.set(p,new Map());
  const partes=lotes.get(p);
  if(!partes.has(m))partes.set(m,{p:[],n:[],c:[],i:[]});
  const b=partes.get(m),antes=b.p.length/3;
  rot.setFromEuler(eul.set(rx,ry,rz,'YXZ'));
  mat.compose(origem.set(x,y,z),rot,escala.set(l,h,d));normal.getNormalMatrix(mat);cor.set(tom);
  const a=g.attributes.position;
  for(let k=0;k<a.count;k++){
   aux.fromBufferAttribute(a,k).applyMatrix4(mat);b.p.push(aux.x,aux.y,aux.z);
   aux.fromBufferAttribute(g.attributes.normal,k).applyNormalMatrix(normal);b.n.push(aux.x,aux.y,aux.z);
   b.c.push(cor.r,cor.g,cor.b);
  }
  if(g.index){for(const j of g.index.array)b.i.push(j+antes)}
  else for(let j=0;j<a.count;j++)b.i.push(j+antes);
 }
 function montar(){
  for(const [p,partes] of lotes)for(const [m,b] of partes){
   const g=new T.BufferGeometry();
   g.setAttribute('position',new T.Float32BufferAttribute(b.p,3));
   g.setAttribute('normal',new T.Float32BufferAttribute(b.n,3));
   g.setAttribute('color',new T.Float32BufferAttribute(b.c,3));g.setIndex(b.i);g.computeBoundingSphere();
   const o=new T.Mesh(g,m);o.receiveShadow=o.castShadow=true;
   o.name=m===espelho?'Viseira espelhada':p.name+' · '+(m===rigido?'proteção':m===filete?'refletivo':m===verniz?'pintura':'couro');
   p.add(o);
  }
  lotes.clear();
 }
 const elipse=(p,m,c,...a)=>adicionar(p,m,c,bola,...a);
 const oval=(p,m,c,...a)=>adicionar(p,m,c,miudo,...a);
 const bloco=(p,m,c,...a)=>adicionar(p,m,c,caixote,...a);
 function cordao(p,m,c,pontos,r=.0018,n=0,faces=5){
  const curva=new T.CatmullRomCurve3(pontos.map(pt=>pt.isVector3?pt:V(...pt)));
  adicionar(p,m,c,new T.TubeGeometry(curva,n||max(4,pontos.length-1),r,faces,false));
 }
 function grade(p,m,c,n,k,fn,inverter=false){
  const a=[],i=[];
  for(let j=0;j<=k;j++)for(let l=0;l<=n;l++){
   const pt=fn(l/n,j/k);a.push(pt.x,pt.y,pt.z);
   if(l<n&&j<k){
    const h=j*(n+1)+l,v=h+n+1;
    if(inverter)i.push(h,h+1,v,h+1,v+1,v);else i.push(h,v,h+1,h+1,v,v+1);
   }
  }
  const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(a,3));g.setIndex(i);
  g.computeVertexNormals();adicionar(p,m,c,g);
 }
 // Cada anel indica altura, semilargura, profundidade e deslocamento em Z.
 // O mesmo perfil orienta as costuras em relevo e as faixas de couro tingido.
 function perfil(aneis){
  return (a,h,extra=0)=>{
   let i=1;
   while(i<aneis.length-1&&aneis[i][0]<h)i++;
   const b=aneis[i],u=aneis[i-1],f=sat((h-u[0])/(b[0]-u[0]));
   const l=mist(u[1],b[1],f),d=mist(u[2],b[2],f),z=mist(u[3]||0,b[3]||0,f);
   return V((l+extra)*sin(a),h,z-(d+extra)*cos(a));
  };
 }
 function corpo(p,m,c,aneis,seg=24){
  const f=perfil(aneis);
  grade(p,m,c,seg,aneis.length-1,(u,v)=>f(tau*u,aneis[Math.round(v*(aneis.length-1))][0]));
  return f;
 }
 function faixa(p,m,c,f,ini,fim,a,b,extra=.002,n=10,k=7){
  const ang=(x,t)=>typeof x==='function'?x(t):x;
  grade(p,m,c,n,k,(u,v)=>f(mist(ang(a,v),ang(b,v),u),mist(ini,fim,v),extra));
 }
 function costura(p,f,a,h,b,c=claro,r=.0013,ext=.004,n=12){
  const pts=Array.from({length:n+1},(_,i)=>f(typeof a==='function'?a(i/n):a,mist(h,b,i/n),ext));
  cordao(p,couro,c,pts,r,n,4);
 }
 // Cintura, pala posterior, ombreiras e protetor dorsal encaixado no macacão.
 const bacia=corpo(centro,couro,coal,[[-.118,.084,.091,.025],[-.102,.147,.131,.018],
  [-.052,.18,.151,.003],[.041,.18,.146,0],[.104,.153,.114,0],[.132,.109,.09,0]]);
 faixa(centro,couro,preto,bacia,.047,.095,0,tau,.004,28,3);
 faixa(centro,couro,chumbo,bacia,.055,.068,0,tau,.005,28,2);
 const casaco=corpo(torso,couro,grafite,[[-.042,.132,.109],[-.008,.168,.12],[.047,.171,.124],
  [.102,.154,.119],[.157,.15,.116],[.188,.162,.126],[.271,.181,.136,-.005],
  [.324,.198,.149,-.008],[.394,.211,.15,-.011],[.443,.207,.131,-.009],
  [.479,.174,.107,-.012],[.518,.108,.091,-.017],[.531,.082,.075,-.015]],36);
 faixa(torso,couro,coal,casaco,.001,.437,2.28,4.003,.002,19,16);
 for(let j=0;j<6;j++){
  const h=.064+j*.015;
  faixa(torso,couro,j%2?preto:chumbo,casaco,h,h+.009,2.417,3.866,.005,14,1);
 }
 for(const s of [-1,1]){
  const linha=u=>s*(1.42+.614*u+.137*sin(u*PI));
  const inicio=u=>linha(u)-s*.119,fim=u=>linha(u)+s*.119;
  faixa(torso,couro,sombra,casaco,.015,.481,s>0?.87:-2.277,s>0?2.277:-.87,.004,12,16);
  faixa(torso,couro,marfim,casaco,.038,.467,s>0?inicio:fim,s>0?fim:inicio,.007,5,18);
  costura(torso,casaco,inicio,.038,.467,0xbea882,.0016,.009);
  costura(torso,casaco,fim,.038,.467,0xbea882,.0016,.009);
  costura(torso,casaco,u=>fim(u)+s*.059,.038,.467,turquesa,.0049,.008,17);
  const curva=u=>s*(1.871-.906*u);
  faixa(torso,couro,marfim,casaco,.345,.48,s>0?curva:u=>curva(u)-.48,s>0?u=>curva(u)+.48:curva,.009,8,7);
  for(let j=0;j<4;j++){
   const h=.175+j*.028;
   faixa(torso,couro,j===3?coral:chumbo,casaco,h,h+.017,s>0?.815:-1.172,s>0?1.172:-.815,.0072,6,2);
  }
  const pala=Array.from({length:12},(_,j)=>{
   const u=j/11;return casaco(PI+s*(.12+1.024*u),.332+.119*u,.014);
  });
  cordao(torso,couro,marfim,pala,.0175,15,7);
  cordao(torso,filete,turquesa,pala.map(v=>v.clone().add(V(0,-.025,0))),.004,15,5);
 }
 // Fecho embutido, gola em anéis e pequenos dentes metálicos.
 costura(torso,casaco,0,.013,.487,preto,.011,.003,18);
 costura(torso,casaco,0,.029,.475,claro,.0023,.014,18);
 for(let i=0;i<15;i++){
  const pt=casaco(0,.125+i*.022,.014);
  bloco(torso,couro,cinza,pt.x,pt.y,pt.z,.012,.002,.004);
 }
 const gola=corpo(torso,couro,sombra,[[.463,.114,.098,-.018],[.501,.119,.102,-.018],
  [.539,.106,.098,-.016],[.575,.083,.069,-.014],[.673,.069,.056,-.031]]);
 faixa(torso,couro,marfim,gola,.51,.526,0,tau,.0035,26,3);
 // A concha dorsal tem um brasão autoral de sol e asas, legível também de trás.
 const dorsal=corpo(torso,couro,chumbo,[[.149,.018,.016,.101],[.201,.072,.038,.119],
  [.264,.092,.042,.121],[.363,.098,.053,.124],[.426,.084,.049,.115],
  [.475,.054,.032,.099],[.49,.022,.016,.09]],24);
 for(const s of [-1,1]){
  costura(torso,dorsal,PI+.733*s,.224,.408,cinza,.0021,.002,11);
  const pts=[[.024,.311],[.069,.331],[.101,.359],[.145,.374]].map(([x,h])=>[s*x,h,.175-sqrt(x)*.095+.012]);
  cordao(torso,couro,marfim,pts,.009,8,7);
 }
 elipse(torso,rigido,preto,0,.314,.17,.127,.147,.017);
 elipse(torso,couro,coral,0,.333,.18,.065,.067,.006);
 for(let i=0;i<3;i++)cordao(torso,filete,turquesa,[[-.052+i*.006,.312-i*.013,.183],[-.013,.316-i*.013,.184],[.019,.308-i*.013,.184],[.052-i*.006,.312-i*.013,.183]],.004,7,6);
 // Casco integral em perfil variável. A queixeira se estende além da abertura
 // da viseira e a nuca recolhe para deixar espaço à gola quando o piloto abaixa.
 const casco=corpo(cabeca,verniz,0x202833,[[-.145,.033,.066,-.112],[-.141,.082,.108,-.069],
  [-.118,.109,.147,-.036],[-.084,.129,.167,-.011],[-.042,.143,.179,.004],
  [.006,.148,.183,.012],[.056,.149,.18,.014],[.098,.139,.16,.018],[.134,.113,.139,.024],
  [.159,.082,.105,.026],[.173,.041,.064,.024],[.177,.002,.002,.017]],44);
 // A abertura curva sobe nas têmporas. Guarnição, lente e bordas têm perfis independentes.
 function tela(a,u,ext=0){
  const side=abs(a)/1.412;
  const h=mist(-.044+.032*side*side,.089-.041*side**3,u);
  const p=casco(a,h,.006+ext+.004*sin(u*PI));
  p.z-=.006*cos(a);return p;
 }
 grade(cabeca,rigido,preto,38,9,(x,y)=>tela(mist(-1.466,1.466,x),mist(-.084,1.075,y),.001));
 grade(cabeca,espelho,0x105a66,40,10,(x,y)=>tela(mist(-1.409,1.409,x),y,.004));
 for(const j of [0,1]){
  cordao(cabeca,verniz,j?chumbo:preto,Array.from({length:31},(_,i)=>tela(mist(-1.43,1.43,i/30),j,.005)),.0038,30,5);
 }
 // Duas faixas contornam a testa e unem-se atrás, interrompidas por extratores.
 for(const s of [-1,1]){
  const curva=u=>s*(.723+.932*suave(.16,.88,u));
  const larg=u=>.25+.13*sin(u*PI);
  faixa(cabeca,verniz,marfim,casco,.091,.171,s>0?curva:u=>curva(u)-larg(u),s>0?u=>curva(u)+larg(u):curva,.0038,6,11);
  costura(cabeca,casco,u=>curva(u)-s*.077,.092,.171,turquesa,.003,.004,15);
  const ala=u=>s*(1.27+1.261*u);
  faixa(cabeca,verniz,marfim,casco,-.089,.115,s>0?ala:u=>ala(u)-.461,s>0?u=>ala(u)+.461:ala,.004,6,18);
  costura(cabeca,casco,u=>ala(u)+s*.549,-.076,.128,turquesa,.0048,.004,20);
  const franja=u=>s*(.178+.981*u);
  faixa(cabeca,verniz,0xf8e9cc,casco,-.119,-.053,s>0?franja:u=>franja(u)-.41,s>0?u=>franja(u)+.41:franja,.0033,7,9);
  const giro=s*1.511,h=.011,p=casco(giro,h,.007);
  for(const [r,t,c] of [[.067,.003,sombra],[.049,.007,cinza],[.031,.011,metal],[.017,.015,preto]]){
   adicionar(cabeca,rigido,c,pino,p.x+s*t,h,p.z,r,.007,r,0,0,Q);
  }
  const aba=casco(s*2.717,.086,.004);
  oval(cabeca,rigido,preto,aba.x,aba.y,aba.z,.071,.024,.023,0,s*.321,.128*s);
  for(let j=0;j<3;j++)bloco(cabeca,rigido,chumbo,aba.x+s*.014*(j-1),aba.y,aba.z+.009-.004*j,.005,.019,.006,0,s*.321,s*.126);
  for(let k=0;k<3;k++){
   const a=casco(s*(1.699+k*.164),-.06+k*.007,.005);
   oval(cabeca,rigido,preto,a.x,a.y,a.z,.011,.042,.014,-s*.26);
  }
  const v=casco(.386*s,.122,.0025);
  oval(cabeca,rigido,sombra,v.x,v.y,v.z,.036,.052,.016,-.574,-s*.237,-s*.258);
 }
 // Extrator traseiro em arco e friso refletivo do aerofólio.
 const labio=Array.from({length:23},(_,i)=>casco(mist(2.04,4.243,i/22),.048-.016*cos(i*PI/11),.015));
 cordao(cabeca,verniz,coal,labio,.0113,23,7);
 cordao(cabeca,filete,turquesa,labio.map((v,i)=>v.clone().add(V(0,.003,.009+.002*sin(i*.15)))),.0034,23,5);
 for(let j=0;j<3;j++){
  const h=-.012-.015*j;
  faixa(cabeca,j===1?filete:verniz,j===1?turquesa:marfim,casco,h,h+.009,2.713+j*.084,3.57-j*.084,.003,13,2);
 }
 faixa(cabeca,rigido,preto,casco,-.104,-.069,-.315,.315,.006,11,5);
 for(let j=-2;j<=2;j++){
  const pt=casco(j*.113,-.086,.009);
  bloco(cabeca,rigido,cinza,pt.x,pt.y,pt.z,.005,.027,.005,-.21,-j*.113,j*.15);
 }
 faixa(cabeca,verniz,0xff5d40,casco,-.132,-.124,-.573,.573,.004,13,2);
 faixa(cabeca,rigido,preto,casco,-.143,-.134,0,tau,.003,32,2);
 elipse(cabeca,couro,preto,0,-.096,.033,.212,.047,.202);
 // Os membros apontam para −Y local. O perfil em metros preserva o
 // comprimento nominal dos ossos e a espessura das costuras.
 const membros=[],ombroAteCotovelo=.294,antebraco=.256,coxaAteJoelho=.426,canela=.428;
 function luva(mao,s){
  // O centro do grupo é o centro do punho. Os dedos envolvem a borracha.
  elipse(mao,couro,sombra,0,.031,.013,.115,.063,.114,-.06);
  elipse(mao,couro,grafite,0,.027,.059,.108,.079,.088,.164);
  bloco(mao,couro,marfim,0,.057,.042,.083,.013,.021,-.04);
  for(let j=0;j<4;j++){
   const x=s*(j-1.5)*.0234;
   const f=j<2;
   const pts=f?[[x,.034,-.021],[x,.03,-.047],[x,.022,-.07],[x,.003,-.079],[x,-.011,-.07]]:
    [[x,.034,-.011],[x,.023,-.031],[x,.001,-.037],[x,-.018,-.024],[x,-.023,.003]];
   cordao(mao,couro,j===3?chumbo:grafite,pts,.0115,8,7);
   oval(mao,rigido,preto,x,.052,-.012,.024,.023,.041,-.118);
   oval(mao,couro,j===3?turquesa:cinza,x,.06,-.014,.017,.008,.025);
   if(f)oval(mao,couro,marfim,x,.035,-.049,.022,.011,.017,-.27);
  }
  cordao(mao,couro,coal,[[-s*.043,.017,.041],[-s*.06,-.006,.021],[-s*.057,-.031,-.005],[-s*.039,-.033,-.023]],.017,8,7);
  elipse(mao,couro,preto,-s*.012,.035,.094,.124,.102,.064);
  bloco(mao,couro,turquesa,0,.079,.077,.076,.011,.012,-.081);
 }
 function manga(a,b,s){
  const f=corpo(a,couro,grafite,[[-.314,.049,.059],[-.29,.065,.069],[-.244,.068,.071],[-.19,.078,.076],
   [-.139,.089,.083],[-.062,.099,.092],[-.018,.104,.1],[.024,.093,.088],[.071,.067,.058],[.084,.022,.021]],20);
  const centro=s*Q;
  faixa(a,couro,marfim,f,-.278,.039,u=>centro-.642+.22*u,u=>centro+.273+.22*u,.004,6,15);
  costura(a,f,u=>centro+.316+.22*u,-.268,.039,turquesa,.004,.005,15);
  costura(a,f,u=>centro-.687+.22*u,-.269,.027,claro,.0018,.0055);
  for(const h of [-.182,-.155])faixa(a,couro,h===-.182?coal:petroleo,f,h,h+.016,0,tau,.006,22,2);
  elipse(a,rigido,sombra,s*.065,-.009,0,.109,.166,.191,0,0,s*.36);
  elipse(a,rigido,cinza,s*.081,.006,-.002,.083,.124,.156,0,0,s*.379);
  for(let j=-1;j<=1;j++)oval(a,rigido,preto,s*.119,.006,j*.029,.011,.053,.015,0,0,s*.36);
  const f2=corpo(b,couro,coal,[[-.296,.046,.05],[-.228,.057,.059],[-.203,.055,.056],
   [-.126,.064,.071],[-.061,.073,.078],[-.001,.071,.069],[.025,.059,.061],[.055,.038,.031]],19);
  faixa(b,couro,marfim,f2,-.191,-.05,centro-.32,centro+.32,.004,6,8);
  faixa(b,couro,turquesa,f2,-.211,-.192,0,tau,.004,20,3);
  faixa(b,couro,sombra,f2,-.271,-.217,0,tau,.008,21,3);
  for(let j=0;j<4;j++){
   const h=-.107+j*.016;
   faixa(b,couro,chumbo,f2,h,h+.008,-.87,.87,.003,8,1);
  }
  elipse(b,rigido,sombra,s*.04,-.023,.041,.106,.178,.117,-.289);
  oval(b,rigido,chumbo,s*.058,-.024,.069,.081,.124,.069,-.289);
  oval(b,couro,coral,s*.092,-.054,.052,.015,.043,.014);
 }
 function pernas(a,b,s){
  const c=s*Q;
  const f=corpo(a,couro,grafite,[[-.448,.061,.068],[-.41,.084,.078],[-.382,.089,.087],
   [-.312,.091,.104],[-.238,.105,.115],[-.16,.111,.116],[-.066,.119,.121],[0,.115,.114],
   [.029,.104,.098],[.068,.073,.067]],24);
  faixa(a,couro,coal,f,-.33,.02,c-.759,c+.819,.004,9,16);
  const limite=u=>c-.387+.26*u;
  faixa(a,couro,marfim,f,-.367,.005,limite,u=>limite(u)+.343,.006,6,17);
  costura(a,f,u=>limite(u)+.399,-.321,.005,turquesa,.004,.007);
  costura(a,f,u=>limite(u)-.061,-.329,.005,cinza,.002,.007);
  for(let j=0;j<6;j++){
   const y=-.388+j*.012;
   faixa(a,couro,j%2?sombra:chumbo,f,y,y+.009,-1.206,1.206,.0045,11,1);
  }
  elipse(a,couro,coal,s*.065,-.068,.016,.137,.21,.165,0,0,-s*.064);
  const g=corpo(b,couro,sombra,[[-.47,.044,.057],[-.398,.06,.071],[-.349,.062,.081],[-.253,.072,.085,.003],
   [-.149,.077,.086,.011],[-.076,.082,.078,.006],[.012,.081,.084],[.057,.064,.064],[.076,.034,.025]],19);
  // Painéis da bota e protetores laterais de joelho.
  faixa(b,couro,coal,g,-.367,-.139,0,tau,.009,21,8);
  faixa(b,couro,marfim,g,-.347,-.159,c-.344,c+.402,.01,7,9);
  for(const k of [-.356,-.293,-.216,-.167])faixa(b,couro,k===-.167?turquesa:cinza,g,k,k+.013,0,tau,.012,21,2);
  elipse(b,rigido,chumbo,0,-.238,-.066,.126,.218,.065,.057);
  elipse(b,rigido,preto,0,.003,-.045,.17,.191,.119);
  elipse(b,rigido,cinza,0,.009,-.073,.142,.157,.078);
  elipse(b,rigido,sombra,s*.076,-.014,-.018,.083,.142,.151,.04);
  elipse(b,rigido,marfim,s*.099,-.014,-.018,.053,.117,.129,.04);
  oval(b,couro,coral,s*.124,-.014,-.018,.012,.036,.051);
 }
 function bota(p,s){
  // A origem é a sola na pedaleira. O calcanhar recua em relação ao peito do pé.
  const g=corpo(p,couro,sombra,[[.002,.057,.131,.001],[.011,.067,.149],[.026,.069,.149],
   [.052,.071,.148],[.083,.069,.136,.009],[.109,.069,.102,.035],
   [.144,.067,.078,.06],[.189,.061,.074,.066],[.214,.057,.063,.064]],22);
  faixa(p,couro,preto,g,.002,.033,0,tau,.002,22,4);
  faixa(p,couro,claro,g,.027,.035,0,tau,.003,22,2);
  faixa(p,couro,marfim,g,.063,.082,s*Q-.618,s*Q+.917,.005,10,3);
  for(let i=0;i<5;i++)bloco(p,couro,preto,0,.007,-.101+i*.048,.085,.014,.023);
  elipse(p,rigido,chumbo,s*.045,.056,-.095,.061,.055,.098,-.084,-s*.258);
  elipse(p,rigido,cinza,s*.065,.129,.064,.019,.066,.077);
  oval(p,rigido,preto,s*.076,.129,.064,.011,.035,.041);
  bloco(p,couro,turquesa,0,.081,.143,.057,.015,.005);
 }
 for(const s of [-1,1]){
  const lado=s===1?'D':'E',a=no(root,'Braço '+lado),b=no(root,'Antebraço '+lado),m=no(root,'Luva '+lado);
  const c=no(root,'Coxa '+lado),p=no(root,'Perna '+lado),f=no(root,'Bota '+lado);
  manga(a,b,s);luva(m,s);pernas(c,p,s);bota(f,s);
  membros.push({s,a,b,m,c,p,f});
 }
 montar();
 // Solução geométrica de dois elos. O cotovelo abre para fora, o joelho
 // aponta à frente e a extremidade conserva as coordenadas da peça de apoio.
 const eixo=V(),polo=V(),baseX=V(),baseY=V(),baseZ=V(),mBase=new T.Matrix4();
 function eixoOsso(o,a,b,comprimento){
  o.position.copy(a);baseY.subVectors(a,b);
  const l=baseY.length();baseY.multiplyScalar(1/max(.00001,l));
  baseX.set(1,0,0).addScaledVector(baseY,-baseY.x).normalize();
  baseZ.crossVectors(baseX,baseY);
  o.quaternion.setFromRotationMatrix(mBase.makeBasis(baseX,baseY,baseZ));
  o.scale.y=l/comprimento;
 }
 function dobra(a,b,ponto,l,r,x,y,z){
  eixo.subVectors(b,a);
  const d=max(.0001,eixo.length());
  eixo.multiplyScalar(1/d);polo.set(x,y,z);polo.addScaledVector(eixo,-polo.dot(eixo)).normalize();
  const paralelo=(l*l-r*r+d*d)/(2*d);
  const lateral=sqrt(max(.000001,l*l-paralelo*paralelo));
  ponto.copy(a).addScaledVector(eixo,paralelo).addScaledVector(polo,lateral);
 }
 const a=V(),b=V(),junta=V(),eixoGuidao=V(0,.718,.267).normalize(),origemGuidao=V(0,1.035,-.453);
 const virada=new T.Quaternion(),pulso=new T.Quaternion(),lateral=V(1,0,0);
 let ar=0,balanco=0,apoiado=1;
 const reduz=typeof matchMedia==='function'&&matchMedia('(prefers-reduced-motion: reduce)').matches;
 function animar(dt,{v=0,guidao=0,freio=false,acelerando=false,noite=false,tempo=0,punhos,inclinacao=0,primeira=false}={}){
  const rapido=suave(3,31,abs(v)),entra=freio?1:0,solta=acelerando?1:0;
  const t=reduz?0:tempo,passo=max(0,min(.1,dt||0));
  // A flexão deixa espaço para o fecho do macacão sobre a tampa do tanque.
  const alvo=rapido*.260+.047*solta-.086*entra;
  const inclina=max(-.7,min(.7,inclinacao));
  const apoio=(1-suave(.19,2,abs(v)))*(1-suave(.074,.156,abs(inclina)));
  if(!passo){ar=alvo;balanco=inclina;apoiado=apoio}
  else{
   ar+=(alvo-ar)*(1-Math.exp(-passo*6.85));
   balanco+=(inclina-balanco)*(1-Math.exp(-passo*9.8));
   apoiado+=(apoio-apoiado)*(1-Math.exp(-passo*(apoio>apoiado?11:16)));
   if(abs(apoiado-apoio)<.001)apoiado=apoio;
  }
  const respira=.0058*sin(t*2.35),oscilacao=.0021*rapido*sin(t*14.5);
  const avancar=.545+ar+respira+oscilacao;
  centro.position.set(-.036*balanco,.928,.16+.009*entra);
  torso.position.set(centro.position.x,.965+oscilacao,centro.position.z);
  torso.rotation.set(-avancar,guidao*.208+balanco*.078,balanco*.152,'ZXY');
  cabeca.position.set(0,.676,-.051).applyQuaternion(torso.quaternion).add(torso.position);
  // O olhar permanece adiante, compensando parcialmente a inclinação do conjunto.
  cabeca.rotation.set(-.072-.066*rapido+.031*entra+.009*sin(t*2.18),guidao*.9+balanco*.294+.009*sin(t*1.37),
   -.456*balanco+.011*sin(t*.87),'ZXY');
  centro.visible=torso.visible=cabeca.visible=!primeira;
  espelho.envMap=reflexos[noite?1:0];filete.emissiveIntensity=noite?.837:.17;
  virada.setFromAxisAngle(eixoGuidao,guidao);
  for(let i=0;i<membros.length;i++){
   const lado=membros[i],s=lado.s,mao=lado.m,pe=lado.f;
   if(punhos?.[i])mao.position.copy(punhos[i]);
   else mao.position.set(.34*s,1.035,-.35).sub(origemGuidao).applyQuaternion(virada).add(origemGuidao);
   pulso.setFromAxisAngle(lateral,s>0?.043*solta-.028*entra:0);
   mao.quaternion.copy(virada).multiply(pulso);
   a.set(s*.196,.431,-.003).applyQuaternion(torso.quaternion).add(torso.position);
   b.set(0,.034,.085).applyQuaternion(mao.quaternion).add(mao.position);
   dobra(a,b,junta,ombroAteCotovelo,antebraco,s*.69,-.48,1);
   eixoOsso(lado.a,a,junta,ombroAteCotovelo);
   eixoOsso(lado.b,junta,b,antebraco);
   const solto=s<0?apoiado:0;
   const x=s*(.222+.088*solto+.032*sin(PI*solto));
   const piso=-x*Math.tan(inclina);
   pe.position.set(x,mist(.333,piso,solto)+.043*sin(PI*solto),.114-.129*solto);
   pe.rotation.set(-.082*(1-solto),-s*(.027+.184*solto),-inclina*solto,'ZXY');
   a.set(s*.134,-.013,0).add(centro.position);
   b.set(0,.111,.064).applyQuaternion(pe.quaternion).add(pe.position);
   dobra(a,b,junta,coxaAteJoelho,canela,s*(.224+.22*solto),0,-1);
   eixoOsso(lado.c,a,junta,coxaAteJoelho);eixoOsso(lado.p,junta,b,canela);
  }
 }
 animar(0);
 return {root,animar};
}
