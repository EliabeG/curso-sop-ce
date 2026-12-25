'use strict';
// ARATU 07 · utilitário civil de Costa Clara. Origem entre os esquis, sob o
// mastro. A ponta do nariz fica em −Z e o eixo do rotor principal fica em Y.
const aratu23=(()=>{
function criar(parent){
 const {PI,sin,cos,abs,min,max,sqrt}=Math,TAU=2*PI,V=(...p)=>new T.Vector3(...p);
 const X=V(1,0,0),Y=V(0,1,0),Z=V(0,0,1),S=[-1,1];
 const leve=typeof eco!=='undefined'&&eco,l=(a,b,t)=>a+(b-a)*t;
 const geometrias=new Map(),grupos=new Map(),gancho=V(0,.335,0);
 const root=grupo(parent,'ARATU 07'),cabine=grupo(root,'Tripulação e cabine');
 const rotor=grupo(root,'Rotor principal',0,3.74,0),leque=grupo(root,'Rotor de cauda',0,2.38,7.747);
 const aco=0xabb9c4,prata=0xe1e8ed,titanio=0x647886,cobre=0xe4ac65,bronze=0xb86c36;
 const preto=0x0a131d,grafite=0x243544,goma=0x171c23,branco=0xf2f3eb;
 const laranja=0xfa5927,azul=0x067895,amarelo=0xf2b42a,vermelho=0xd93230;
 const metalicas=new Set([aco,prata,titanio,cobre,bronze]),reflexos=[];
 const panorama=()=>typeof noite!=='undefined'&&noite&&typeof envNoite!=='undefined'?envNoite:
   typeof envMap!=='undefined'?envMap:null;
 function verniz(name,color,reflexo,brilho,opts={}){
  const m=new T.MeshPhongMaterial({name,color,specular:0x9ba9b2,shininess:brilho,envMap:panorama(),
   combine:T.MixOperation,reflectivity:reflexo,side:T.DoubleSide,...opts});
  reflexos.push(m);return m
 }
 const basico=(name,color,opts={})=>new T.MeshBasicMaterial({name,color,side:T.DoubleSide,toneMapped:false,...opts});
 const tinta=verniz('Pintura',0xff5217,.099,118),mar=verniz('Faixa',0x05394a,.086,92),
  filete=verniz('Detalhes',branco,.061,103),pintura=verniz('Componentes',0xffffff,.037,54,{vertexColors:true}),
  inox=verniz('Metais',0xffffff,.323,109,{vertexColors:true}),
  vidro=verniz('Para-brisa',0x133751,.349,134,{transparent:true,opacity:.425,depthWrite:false}),
  lente=verniz('Visor',0x041525,.248,102),
  led=basico('Identificação',0x69faff),farol=basico('Farol',0xfff6d9),
  bombordo=basico('Bombordo',0xff1537),boreste=basico('Boreste',0x29ff91),
  alerta=basico('Baliza',0xff1733),painel=basico('Painel de bordo',0x5ce5e7);
 vidro.forceSinglePass=true;
 const cores=[[0xff5518,0x043749,0xfff9ec],[0x143ddb,0x0bbbb2,0xe3fcff],[0x202738,0xe6a349,0xff6a26]];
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
  const m=material||(tom.isMaterial?tom:metalicas.has(tom)?inox:pintura);
  if(!grupos.has(p))grupos.set(p,new Map());
  const lotes=grupos.get(p);
  if(!lotes.has(m))lotes.set(m,[]);
  const o=new T.Object3D();o.position.set(x,y,z);
  o.userData.ge=ge;lotes.get(m).push({ge,o,cor:m.vertexColors?new T.Color(tom):null});return o
 }
 // Integra ferragens rígidas à malha do conjunto em torno do qual giram.
 // Apenas a superfície flexível de cada pá tem transformação própria.
 function soldar(g){
  const p=g.parent,lotes=grupos.get(p)||new Map();
  for(const [m,lista] of grupos.get(g)){
   if(!lotes.has(m))lotes.set(m,[]);
   for(const parte of lista){
    const o=parte.o;
    o.position.applyQuaternion(g.quaternion).add(g.position);
    o.quaternion.premultiply(g.quaternion);
    lotes.get(m).push(parte)
   }
  }
  grupos.set(p,lotes);grupos.delete(g);p.remove(g)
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
   const m=new T.Mesh(g,material);m.receiveShadow=material.isMeshPhongMaterial;
   m.renderOrder=material.transparent?(material===vidro?2:3):0;
   m.name=pai.name+' · '+material.name;
   m.castShadow=material.isMeshPhongMaterial&&!material.transparent&&pai!==cabine;
   pai.add(m);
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
 function cilindro(p,c,x,y,z,r,h,eixo=Y,n=18,m){
  const g=forma('c'+n,()=>new T.CylinderGeometry(1,1,1,n));
  const o=peca(p,g,c,x,y,z,m);o.scale.set(r,h,r);
  o.quaternion.setFromUnitVectors(Y,eixo);return o
 }
 function aro(p,c,x,y,z,r,b,eixo=Z,n=32,m){
  if(leve)n=Math.min(n,18);
  const g=forma(['a',r,b,n].join(),()=>new T.TorusGeometry(r,b,6,n));
  const o=peca(p,g,c,x,y,z,m);o.quaternion.setFromUnitVectors(Z,eixo);return o
 }
 function porcas(p,x,y,z,r,eixo,n,b){
  for(let k=0;k<n;k++){
   const a=TAU*(k+.5)/n,u=cos(a)*r,v=sin(a)*r;
   const px=x+(eixo===X?0:u),py=y+(eixo===Y?0:eixo===X?u:v),pz=z+(eixo===Z?0:v);
   cilindro(p,prata,px,py,pz,b,b*1.703,eixo,6);
  }
 }
 const cubo=(...a)=>caixa(root,...a),disco=(...a)=>cilindro(root,...a);
 const anel=(...a)=>aro(root,...a);
 function perfil(p,c,x,y,z,pares,eixo=Y,n=32){
  if(leve)n=Math.ceil(n*.72);
  const g=forma(['perfil',n,...pares.flat()].join(),()=>new T.LatheGeometry(pares.map(([r,h])=>new T.Vector2(r,h)),n));
  const o=peca(p,g,c,x,y,z);o.quaternion.setFromUnitVectors(Y,eixo);return o
 }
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

 const seq=(n,a,b,fn)=>Array.from({length:n+1},(_,j)=>fn(l(a,b,j/n)));
 function linha(p,c,r,pts,n=max(4,pts.length*2)){
  if(pts.length===2){
   const u=V(...pts[0]),v=V(...pts[1]),d=v.clone().sub(u);
   const m=u.lerp(v,.5);
   return cilindro(p,c,m.x,m.y,m.z,r,d.length(),d.normalize(),r>.044?10:7)
  }
  const caminho=new T.CatmullRomCurve3(pts.map(a=>V(...a)));
  const ng=leve?max(4,Math.ceil(n*.71)):n;
  return peca(p,new T.TubeGeometry(caminho,ng,r,r>.043?9:6,false),c,0,0,0)
 }
 const cordao=(...p)=>linha(root,...p);
 function oval(p,c,x,y,z,a,b,d,n=14){
  n=leve?max(7,Math.floor(n*.77)):n;
  const g=forma('o'+n,()=>new T.SphereGeometry(1,n,max(5,Math.round(n*.658))));
  const o=peca(p,g,c,x,y,z);o.scale.set(a,b,d);return o
 }
 const bola=(...p)=>oval(root,...p);
 // Seções transversais interpoladas. Tangentes limitadas nas mudanças de
 // inclinação conservam os ombros da fuselagem sem quinas nas janelas.
 function secoes(tabela){
  const incl=(i,j)=>(tabela[i+1][j]-tabela[i][j])/(tabela[i+1][0]-tabela[i][0]);
  const tangente=(i,j)=>{
   if(i===0)return incl(i,j);
   if(i===tabela.length-1)return incl(i-1,j);
   const a=incl(i-1,j),b=incl(i,j);return a*b>0?2*a*b/(a+b):0
  };
  return z=>{
   let i=0;
   while(i+2<tabela.length&&tabela[i+1][0]<z)i++;
   const a=tabela[i],b=tabela[i+1],h=b[0]-a[0],t=min(1,max(0,(z-a[0])/h));
   return a.slice(1).map((x,j)=>l(x,b[j+1],t*t*(3-2*t))+t*(1-t)*h*((1-t)*tangente(i,j+1)-t*tangente(i+1,j+1)))
  }
 }
 // Z, meia largura, fundo, cumeeira, peitoril e teto do vidro, expoente.
 const casco=secoes([
  [-3.326,.001,1.281,1.283,-.21,1,.986],[-3.296,.221,1.134,1.443,-.201,1,.982],
  [-3.183,.492,.936,1.696,-.185,1,.94],[-2.986,.735,.784,1.936,-.182,1,.9],
  [-2.706,.88,.695,2.156,-.159,1,.886],[-2.318,1.013,.635,2.391,-.122,1,.812],
  [-1.993,1.08,.596,2.547,-.087,.921,.772],[-1.696,1.122,.561,2.618,-.052,.645,.712],
  [-1.23,1.146,.541,2.657,-.032,.51,.67],[-.741,1.156,.526,2.681,-.021,.474,.634],
  [-.253,1.162,.523,2.688,-.036,.472,.623],[.621,1.152,.536,2.676,-.013,.469,.63],
  [1.22,1.082,.634,2.607,.09,.453,.68],[1.62,.946,.815,2.538,.131,.392,.77],
  [2.03,.739,1.034,2.408,.186,.315,.89],[2.356,.51,1.293,2.266,.198,.298,.94],
  [2.782,.289,1.53,2.144,.204,.278,1],[2.906,.24,1.6,2.098,.207,.262,1]
 ]);
 function fuselagem(s,z,a,d=0){
  const [w,f,h,,,expo]=casco(z),r=.5*(h-f),k=a*PI/2;
  return [s*(w+d)*max(0,cos(k))**expo,(h+f)*.5+(r+d)*Math.sign(k)*abs(sin(k))**expo,z]
 }
 const janela=(s,z,u,d=.012)=>{
  const [,,,pe,top]=casco(z);
  return fuselagem(s,z,l(pe,top,u),d)
 };
 // Atlas de letreiros e insígnias gerado sem arquivos ou fontes externas.
 function grafismos(){
  const cv=document.createElement('canvas');cv.width=1024;cv.height=1024;
  const c=cv.getContext('2d');
  c.textAlign='center';c.textBaseline='middle';c.fillStyle='#fbf7e8';
  c.font='italic 900 166px Arial';c.fillText('ARATU 07',512,128,987);
  c.font='bold 139px Arial';c.fillText('R E S G A T E',512,385,966);
  c.font='italic 900 237px Arial';c.fillText('07',251,647,445);
  // Símbolo alado da divisão de resgate de Costa Clara.
  for(const s of S)for(let j=0;j<3;j++){
   c.beginPath();const x=768+s*41,y=551+j*59;
   c.moveTo(x,y+40);c.lineTo(768+s*(231-j*37),y);
   c.lineTo(768+s*(187-j*35),y+49);c.lineTo(x,y+85);c.closePath();c.fill()
  }
  c.fillRect(750,567,36,174);
  c.font='bold 131px Arial';c.fillText('COSTA CLARA',512,892,975);
  const mapa=new T.CanvasTexture(cv);mapa.colorSpace=T.SRGBColorSpace;mapa.anisotropy=4;
  const mat=basico('Inscrições',branco,{map:mapa,alphaTest:.35});
  return (p,uv,fn,n=12,k=5)=>{
   const o=pele(p,mat,n,k,fn),a=o.userData.ge.attributes.uv,[x,y,w,h]=uv;
   for(let j=0;j<a.count;j++)a.setXY(j,x+w*a.getX(j),1-y-h*(1-a.getY(j)))
  }
 }
 const decal=grafismos(),nome=[0,0,1,.25],servico=[0,.25,1,.25],numero=[0,.5,.5,.25],
  brasao=[.5,.5,.5,.25],cidade=[0,.75,1,.25];
 function corpo(){
  for(const s of S){
   const f=(z,a,d)=>fuselagem(s,z,a,d),j=(z,u,d)=>janela(s,z,u,d);
   for(const [a,b,n] of [[-3.326,-3.14,10],[-3.14,-1.696,21],[-1.696,1.273,26],[1.273,2.906,24]]){
    const pano=(m,k,fun)=>pele(root,m,leve?Math.ceil(n*.76):n,leve?Math.ceil(k*.82):k,(u,v)=>fun(l(a,b,u),v));
    pano(tinta,13,(z,v)=>f(z,l(-1,casco(z)[3],v)));
    pano(a<1.273?vidro:tinta,17,(z,v)=>j(z,v,0));
    if(b>-2.318)pano(tinta,9,(z,v)=>f(z,l(casco(z)[4],1,v)));
    // Faixas de pintura que atravessam as emendas dos painéis.
    const ond=z=>-.491+.043*cos(1.78*z)+.059*max(0,z)+.173*max(0,z-1.13);
    for(const [d,e,m] of [[-.418,.292,mar],[.314,.384,filete],[.408,.432,mar]]){
     pano(m,6,(z,v)=>f(z,max(-1,ond(z)+l(d,e,v)-.304),.008))
    }
   }
   // Moldura contínua do vidro e montantes das portas.
   cordao(goma,.034,seq(44,-3.319,1.274,z=>j(z,0,.005)),54);
   cordao(mar,.04,seq(32,-2.12,1.264,z=>j(z,1,.011)),43);
   cordao(preto,.012,seq(30,-2.12,1.264,z=>j(z,.974,.025)),33);
   const montantes=[[-2.381,-1.845,.083,mar],[-.819,-.803,.062,tinta],[-.702,-.636,.052,mar],
    [.313,.357,.038,grafite],[1.195,1.286,.113,mar]];
   for(const [a,b,d,m] of montantes){
    const pil=(u,v)=>j(l(a,b,u)+v*d,u,.013);
    pele(root,m,14,4,(u,v)=>pil(u,v*2-1));
    for(const h of S)cordao(goma,.017,seq(12,0,1,u=>pil(u,h)),15)
   }
   // Perfis das portas, trilhos e puxadores.
   for(const [a,b] of [[-2.424,-.812],[-.683,1.248]]){
    const t=seq(11,a+.122,b-.08,z=>f(z,-.584,.017));
    cordao(grafite,.009,[...seq(9,0,1,u=>f(a+.072*u,l(casco(a)[3],-.562,u),.017)),...t,
     ...seq(9,0,1,u=>f(b,l(-.553,casco(b)[3],u),.018))],40);
    const z=b-.236;
    cordao(goma,.027,[f(z-.106,-.125,.012),f(z-.083,-.124,.055),f(z+.098,-.124,.053),f(z+.114,-.123,.012)],8);
    cordao(aco,.012,[f(z-.073,-.111,.058),f(z+.087,-.111,.058)]);
    for(const u of [.16,.8]){
     const [x,y,q]=f(a+.047,-.188-.262*u,.021);
     cubo(mar,x,y,q,.042,.099,.091,.015);
     disco(titanio,x+s*.016,y,q-.016,.019,.105,Y,8);
     for(const h of S)disco(prata,x+s*.023,y+h*.027,q+.021,.009,.019,X,6)
    }
    // Trilho de escoamento e presilhas externas dos vidros laterais.
    for(let h=0;h<(leve?3:7);h++){
     const p=j(l(a+.147,b-.126,h/(leve?2:6)),0,.035);
     disco(aco,...p,.011,.026,X,6)
    }
    const u=(x,y,d)=>f(l(a+.18,b-.19,x),y,d);
    pele(root,mar,12,1,(x,y)=>u(x,-.515+y*.013,.022));
    if(!leve)for(let k=0;k<7;k++)disco(aco,...u(k/6,-.507,.024),.009,.016,X,6)
   }
   for(const a of [-.557,.59]){
    cordao(aco,.024,seq(20,-.692,1.756,z=>f(z,a,.033)),24);
    for(const z of [-.616,.873,1.685])cordao(grafite,.037,[f(z,a),f(z,a,.055)])
   }
   // Número e identificação nos dois lados, leitura da esquerda para a direita.
   const lado=(a,b,u)=>s>0?l(b,a,u):l(a,b,u);
   decal(root,servico,(u,v)=>f(lado(-.546,.751,u),l(-.309,-.117,v),.021));
   decal(root,numero,(u,v)=>f(lado(1.341,1.945,u),l(-.017,.361,v),.022),12,10);
   decal(root,brasao,(u,v)=>f(lado(-1.989,-1.345,u),l(-.437,-.153,v),.023),9,8);
   if(!leve)for(let k=0;k<17;k++){
    const z=-2.022+.223*k;
    for(const a of [-.443,.648]){
     const [x,y,q]=f(z,a,.014);
     bola(aco,x,y,q,.01,.01,.01,6)
    }
   }
   for(const a of [1.987,2.329])cordao(grafite,.009,seq(21,-.716,.895,u=>f(a,u,.015)),23);
   // Juntas traseiras e sinal de identificação azul.
   cordao(mar,.036,seq(13,1.218,2.706,z=>f(z,-.207,.019)),16);
   cordao(led,.013,seq(12,1.584,2.496,z=>f(z,-.197,.053)),15);
   for(let k=0;k<5;k++){
    const z=1.622+.076*k;
    cordao(goma,.018,[f(z,.469,.019),f(z+.081,.603,.022)])
   }
   // Tampa de serviço atrás do registro. Os prisioneiros acompanham o
   // afilamento do costado e não entram no campo de visão da cabine.
   const tampa=(u,v,d)=>f(2.018+u*.257,-.127+v*.44,d);
   pele(root,preto,6,9,(u,v)=>tampa(u,v,.018));
   pele(root,tinta,6,9,(u,v)=>tampa(.05+.9*u,.031+.938*v,.024));
   for(const u of [.16,.84])for(const v of [.12,.86])disco(aco,...tampa(u,v,.027),.012,.017,X,6);
   for(let j=0;j<3;j++)pele(root,grafite,4,1,(u,v)=>tampa(.19+.62*u,.33+j*.128+v*.069,.029))
   // Painel de inspeção superior, alinhado à coroa da cabine.
   const painel=(u,v,d)=>f(-1.695+.611*u,.835+.169*v,d);
   pele(root,mar,6,4,(u,v)=>painel(u,v,.011));
   pele(root,tinta,6,4,(u,v)=>painel(.019+.96*u,.031+.969*v,.017));
   for(const u of [.08,.92])disco(aco,...painel(u,.14,.024),.012,.018,Y,6);
   for(let k=0;k<4;k++)pele(root,grafite,1,3,(u,v)=>painel(.205+.164*k+u*.074,.277+v*.723,.022));
   for(const u of [-1.318,-1.227])disco(grafite,s*.561,casco(u)[2]-.112,u,.057,.027,Y,12)
  }
  cordao(mar,.042,seq(22,-3.321,-2.001,z=>fuselagem(1,z,1,.013)),30);
  // Acabamento do nariz e conjunto óptico sob o para-brisa.
  bola(mar,0,1.206,-3.237,.436,.193,.132,22);
  for(const s of S){
   cordao(led,.018,[[0,1.223,-3.367],[.21*s,1.259,-3.349],[.339*s,1.3,-3.302]],9);
   // Os braços e as borrachas acompanham o abaulamento do para-brisa.
   const limp=u=>janela(s,l(-3.205,-2.677,u),l(.192,.662,u),.044);
   const ponta=limp(.48);
   cordao(grafite,.012,[[s*.145,1.288,-3.364],[s*.432,1.428,-3.254],ponta],11);
   bola(titanio,...ponta,.022,.022,.022,8);
   cordao(goma,.016,seq(12,0,1,limp),13)
  }
  bola(mar,0,.827,-2.873,.346,.179,.317);
  disco(grafite,0,.681,-2.867,.219,.138,Y,22);
  bola(filete,0,.497,-2.879,.221,.213,.216,20);
  disco(grafite,0,.499,-3.03,.138,.087,Z,24);
  disco(lente,0,.499,-3.079,.11,.037,Z,24);
  anel(aco,0,.499,-3.1,.113,.009,Z,24);
  anel(grafite,0,.499,-3.104,.077,.008,Z,18);
  disco(lente,0,.499,-3.104,.061,.012,Z,18);
  disco(led,.027,.527,-3.113,.014,.008,Z,12);
  porcas(root,0,.499,-3.103,.102,Z,6,.007);
  for(const s of S){
   disco(goma,s*.202,.51,-2.879,.084,.04,X,18);
   disco(titanio,s*.226,.51,-2.879,.058,.015,X,18);
   disco(grafite,s*.239,.51,-2.879,.039,.015,X,8);
   cordao(grafite,.027,[[s*.064,.723,-2.814],[s*.224,.663,-2.889],[s*.218,.524,-2.879]],7)
  }
 }

 function tripulacao(){
  const c=(...a)=>caixa(cabine,...a),o=(...a)=>oval(cabine,...a),b=(...a)=>linha(cabine,...a);
  c(grafite,0,.799,-.49,1.609,.124,3.526,.06);
  c(grafite,0,1.603,1.312,1.66,1.683,.102,.04);
  c(preto,0,1.408,-2.371,1.597,.284,.422,.104);
  c(grafite,0,1.176,-1.73,.285,.298,1.218,.052);
  c(goma,0,1.142,.898,1.619,.23,.554,.11);
  // Forro acústico sob as admissões e console superior com iluminação de leitura.
  c(grafite,0,2.301,.105,1.826,.132,2.276,.064);
  c(goma,0,2.268,-.991,.592,.163,.55,.058);
  for(let k=-2;k<=2;k++)c(k?aco:laranja,k*.077,2.242,-1.261,.03,.042,.021);
  for(const s of S){
   pele(cabine,grafite,40,9,(u,v)=>{
    const z=l(-3.253,1.323,u);
    return fuselagem(s,z,l(-.703,casco(z)[3],v),-.046)
   });
   c(grafite,s*.898,2.303,.14,.085,.136,2.104,.039);
   c(painel,s*.771,2.234,.46,.064,.031,.561,.014);
   const x=s*.458;
   c(preto,x,1.657,.995,.619,.899,.267,.11).rotation.x=.16;
   c(grafite,x,2.124,1.017,.362,.254,.178,.076);
   b(0xefa638,.027,[[x-.147,1.234,.793],[x+.198,2.021,.863]]);
   for(const z of [-1.359,.859])b(aco,.021,[[x,1.145,z],[x,.849,z]]);
   c(goma,x,1.142,-1.393,.541,.141,.632,.064);
   c(grafite,x,1.567,-1.089,.579,.887,.21,.096).rotation.x=.118;
   c(preto,x,2.005,-1.044,.364,.298,.153,.07);
   // Tripulação, visores abaixados e cintos cruzados.
   const rosto=s<0?0xae6943:0x7f4932,roupa=s<0?laranja:azul;
   o(roupa,x,1.489,-1.394,.251,.336,.196);
   o(grafite,x,1.719,-1.381,.214,.109,.161);
   for(const a of S){
    b(roupa,.077,[[x+.186*a,1.644,-1.371],[x+.293*a,1.454,-1.49],[x+.22*a,1.449,-1.803]],8);
    o(goma,x+.212*a,1.456,-1.843,.066,.066,.088,10);
    b(goma,.022,[[x+.212*a,1.457,-1.843],[x+.212*a,1.32,-1.82],[x+.212*a,1.112,-1.801]]);
    b(goma,.027,[[x+.186*a,1.676,-1.28],[x+.147*a,1.724,-1.501],[x+.061*a,1.381,-1.593]]);
    b(grafite,.097,[[x+.119*a,1.266,-1.372],[x+.124*a,1.201,-1.776],[x+.128*a,.948,-1.974]],7);
    c(painel,x+.137*a,1.456,-2.157,.191,.108,.012);
    c(goma,x+.137*a,1.456,-2.147,.181,.073,.011);
    for(let j=0;j<3;j++)c(j===1?laranja:painel,x+.137*a+(j-1)*.042,1.458,-2.136,.018,.028,.011)
   }
   o(rosto,x,1.918,-1.448,.144,.189,.174);
   o(branco,x,1.99,-1.42,.19,.217,.213,18);
   // Faixa de alta visibilidade, guarnição da viseira e fones do intercomunicador.
   pele(cabine,laranja,16,4,(u,v)=>{
    const a=l(-1.134,1.003,u);
    return [x+l(-.031,.031,v),1.99+.219*cos(a),-1.42+.216*sin(a)]
   });
   o(goma,x,1.969,-1.523,.193,.126,.138,18);
   o(lente,x,1.966,-1.535,.19,.109,.143,20);
   for(const a of S){
    o(goma,x+.173*a,1.94,-1.388,.051,.101,.09,12);
    o(titanio,x+.194*a,1.942,-1.396,.043,.082,.072,12);
    o(roupa,x+.217*a,1.941,-1.396,.025,.051,.045,10)
   }
   b(goma,.015,[[x-.137,1.934,-1.433],[x-.11,1.843,-1.498],[x,1.751,-1.527],
    [x+.11,1.843,-1.498],[x+.137,1.934,-1.433]],12);
   b(preto,.012,[[x+.191*s,1.929,-1.411],[x+.191*s,1.812,-1.539],[x+.05*s,1.808,-1.627]],9);
   o(goma,x+.04*s,1.809,-1.629,.042,.02,.019,8);
   c(grafite,x,1.408,-2.683,.496,.108,.214,.047);
   b(branco,.019,[[s*.928,2.271,-.201],[s*.928,2.263,.717]]);
  }
 }
 function trem(){
  for(const s of S){
   const x=s*1.106;
   disco(mar,x,.068,.043,.068,4.032,Z,24);
   cordao(mar,.068,[[x,.068,-1.973],[x,.084,-2.098],[x,.158,-2.292],[x,.297,-2.429]],14);
   bola(aco,x,.294,-2.427,.066,.066,.066,10);
   disco(goma,x,.068,2.06,.067,.062,Z,16);
   for(const z of [-1.307,1.194]){
    cordao(aco,.07,[[s*.389,.776,z],[s*.819,.554,z],[s*1.048,.394,z],[x,.11,z]],12);
    disco(grafite,x,.089,z,.084,.239,Z,20);
    for(const a of S)disco(titanio,x,.09,z+.084*a,.086,.029,Z,20);
    cubo(goma,s*.68,.666,z,.224,.179,.271,.052);
    cordao(goma,.018,[[s*.684,.724,z],[s*.887,.608,z],[s*1.055,.446,z],[s*1.3,.44,z]])
    disco(prata,x+s*.076,.091,z,.034,.025,X,12);
    disco(grafite,x+s*.095,.091,z,.02,.016,X,6);
    if(!leve){
     cordao(bronze,.009,[[s*.69,.56,z+.078],[s*.856,.512,z+.081],[s*1.014,.406,z+.07],[x,.149,z+.061]],8);
     for(const a of S)disco(aco,x,.08,z+.157*a,.072,.027,Z,16)
    }
   }
   cordao(titanio,.036,[[s*1.022,.415,-1.316],[s*1.276,.424,-1.272],[s*1.311,.422,-1.068],
    [s*1.309,.422,.987],[s*1.276,.424,1.147],[s*1.024,.41,1.19]],22);
   cubo(grafite,s*1.239,.453,-.032,.193,.056,2.113,.019);
   for(let j=0;j<12;j++)cubo(aco,s*1.254,.484,j*.168-.938,.133,.009,.038);
   cubo(led,s*1.338,.452,-.04,.012,.02,.702);
   for(const a of S){
    disco(filete,x,.069,.043+a*1.862,.069,.152,Z,22);
    disco(tinta,x,.071,.043+a*1.862,.07,.06,Z,22)
   }
   for(let k=0;k<4;k++)cubo(k%2?amarelo:goma,s*1.338,.454,.73+.055*k,.008,.043,.041).rotation.x=.23;
   cubo(goma,s*.46,.643,-1.984,.231,.152,.261,.067);
   disco(aco,s*.46,.622,-2.112,.09,.04,Z,16);
   disco(farol,s*.46,.622,-2.139,.069,.018,Z,16);
  }
  disco(titanio,0,.525,0,.241,.088,Y,32);
  disco(grafite,0,.458,0,.159,.073,Y,24);
  anel(cobre,0,.398,0,.067,.022,Z,24);
  porcas(root,0,.475,0,.195,Y,8,.021);
 }
 function motorizacao(){
  // Carenagens simétricas e saídas de escape com proteção térmica.
  for(const s of S){
   const x=s*.548,y=2.656;
   perfil(root,tinta,x,y,0,[[.137,-.879],[.234,-.879],[.292,-.795],[.331,-.597],[.343,.19],[.395,.798],
    [.387,1.199],[.314,1.744],[.24,1.974],[.218,2.021]],Z,36);
   perfil(root,mar,x,y,0,[[.253,-.903],[.291,-.853],[.317,-.744],[.325,-.651],[.332,-.446]],Z,36);
   disco(preto,x,y,-.87,.251,.036,Z,26);
   anel(aco,x,y,-.914,.25,.017,Z,33);
   // Estator de admissão atrás da grade. A hélice principal permanece o
   // único elemento animado no alto da aeronave.
   for(let k=0;k<12;k++){
    const a=k*TAU/12;
    pele(root,k%2?aco:titanio,3,2,(u,v)=>{
     const h=.071+.169*u,t=a+.39*u+.24*v;
     return [x+h*cos(t),y+h*sin(t),-.909+.019*v]
    })
   }
   perfil(root,grafite,x,y,0,[[.079,-.889],[.069,-.91],[.034,-.919],[0,-.919]],Z,14);
   for(let j=-3;j<=3;j++){
    const h=j*.057;
    cubo(grafite,x,y+h,-.924,sqrt(.239**2-h*h)*2,.016,.015)
   }
   porcas(root,x,y,-.928,.252,Z,8,.011);
   for(const [r,z] of [[.347,.167],[.394,1.211],[.321,1.744],[.251,1.976]])anel(grafite,x,y,z,r,.009,Z,33);
   for(let j=0;j<6;j++){
    const z=.425+j*.127;
    cordao(goma,.023,seq(10,-.427,.929,a=>[x+.398*s*cos(a),y+.398*sin(a),z+.052*sin(a)]),10)
   }
   perfil(root,titanio,x,y,0,[[.238,1.937],[.239,2.078],[.203,2.155],[.203,2.432],[.164,2.432]],Z,32);
   perfil(root,goma,x,y,0,[[.164,2.432],[.151,2.384],[.16,2.19]],Z,32);
   anel(prata,x,y,2.425,.198,.012,Z,34);
   disco(preto,x,y,2.16,.175,.031,Z,26);
   anel(bronze,x,y,2.204,.205,.013,Z,29);
   porcas(root,x,y,2.066,.232,Z,12,.012);
   // Bocais escurecidos, difusor cônico e aletas. Dois colares de proteção
   // térmica dão uma leitura do diâmetro mesmo na câmera de perseguição.
   perfil(root,0x815740,x,y,0,[[.204,2.244],[.211,2.299],[.211,2.329]],Z,26);
   perfil(root,0x40414d,x,y,0,[[.211,2.329],[.211,2.388],[.204,2.423]],Z,26);
   perfil(root,grafite,x,y,0,[[.074,2.182],[.076,2.271],[.057,2.366],[.021,2.409],[0,2.412]],Z,20);
   disco(bronze,x,y,2.287,.078,.013,Z,18);
   for(let k=0;k<12;k++){
    const a=k*TAU/12;
    pele(root,k%2?titanio:0x454d54,3,2,(u,v)=>{
     const r=.068+u*.099,t=a+u*.455+v*.191;
     return [x+r*cos(t),y+r*sin(t),2.274+v*.055]
    })
   }
   for(const [r,z] of [[.344,.137],[.387,1.257],[.316,1.705]]){
    const passos=leve?5:11;
    for(let k=0;k<passos;k++){
     const t=-.51+2.14*k/(passos-1);
     disco(aco,x+s*r*cos(t),y+r*sin(t),z,.009,.018,V(s*cos(t),sin(t),0),6)
    }
   }
   const motor=(z,a,r)=>[x+s*r*cos(a),y+r*sin(a),z];
   const janela=(u,v,d)=>{
    const z=1.311+.279*u;
    return motor(z,.12+.592*v,.388-.134*(z-1.199)+d)
   };
   pele(root,goma,4,6,(u,v)=>janela(u,v,.002));
   pele(root,tinta,4,6,(u,v)=>janela(.038+.924*u,.049+.902*v,.006));
   for(let k=0;k<3;k++)pele(root,grafite,3,1,(u,v)=>janela(.17+.66*u,.248+.19*k+.062*v,.011));
   for(const u of [.117,.883])for(const v of [.165,.835])disco(aco,...janela(u,v,.01),.01,.018,X,6);
   // Faixa de alerta, tubulações e grampos sobre a carenagem da turbina.
   cordao(goma,.017,[[x+s*.164,2.894,-.773],[x+s*.194,2.961,-.367],[x+s*.179,2.979,.198],
    [x+s*.162,3.03,.872],[x+s*.155,3.017,1.239],[x+s*.1,2.918,1.881]],17);
   if(!leve){
    cordao(aco,.009,[[x+s*.193,2.885,-.735],[x+s*.226,2.923,-.281],[x+s*.214,2.935,.177],
     [x+s*.208,3.002,.875],[x+s*.22,2.979,1.264],[x+s*.15,2.894,1.838]],17);
    for(const z of [-.347,.157,.653,1.139,1.557]){
     const r=z<.201?.344:z<1.16?.395:.339;
     cordao(grafite,.015,seq(10,.808,1.324,a=>motor(z,a,r+.024-.049*(abs(a-1.066)/.258)**5)),10)
    }
    for(let k=0;k<6;k++){
     const z=-.363+.067*k;
     pele(root,k%2?amarelo:grafite,1,4,(u,v)=>motor(z+u*.069+v*.033,.255+.251*v,.34+.014*(z+.363)))
    }
   }
   cordao(grafite,.022,[[s*.56,2.482,-1.469],[s*.56,2.723,-1.347],[s*.56,2.77,-1.013]]);
   cordao(titanio,.015,[[s*.649,2.453,1.965],[s*.668,2.53,2.203],[s*.649,2.453,2.387]])
  }
  perfil(root,mar,0,0,.151,[[.57,2.526],[.606,2.769],[.502,2.91],[.372,3.05],[.304,3.066],[.164,3.066]],Y,39);
  disco(grafite,0,3.083,0,.258,.145,Y,36);
  perfil(root,aco,0,0,0,[[.241,3.101],[.237,3.19],[.144,3.28],[.107,3.371],[.107,3.703]],Y,32);
  for(const [y,r,m] of [[3.146,.279,aco],[3.245,.197,grafite],[3.399,.27,titanio],[3.45,.293,aco],[3.628,.169,bronze]]){
   disco(m,0,y,0,r,.049,Y,32)
  }
  porcas(root,0,3.171,0,.247,Y,12,.016);
  for(let i=0;i<4;i++){
   const a=i*PI/2+.57;
   cordao(titanio,.029,[[.367*sin(a),2.988,.367*cos(a)],[.24*sin(a),3.392,.24*cos(a)]]);
   cordao(goma,.019,[[.302*sin(a),3.072,.302*cos(a)],[.209*sin(a),3.384,.209*cos(a)]])
  }
 }

 function cauda(){
  const sec=secoes([[1.781,.68,1.809,.563],[2.886,.425,1.893,.39],[4.083,.331,2.005,.313],
   [5.627,.239,2.164,.22],[6.681,.217,2.328,.21],[6.949,.189,2.401,.2]]);
  // Deriva protegida, empenagem e feixe de transmissão na longarina.
  for(const s of S){
   const f=(z,a,d=0)=>{
    const [r,h,b]=sec(z);
    return [s*(r+d)*cos(a*PI*.5),h+(b+d)*sin(a*PI*.5),z]
   };
   pele(root,tinta,42,19,(u,v)=>f(l(1.781,6.949,u),2*v-1));
   for(const [a,b,m] of [[-.911,.323,mar],[.343,.432,filete],[.448,.498,mar]]){
    pele(root,m,32,9,(u,v)=>f(l(2.42,6.923,u),l(a,b,v),.008))
   }
   for(const z of [2.811,3.073,5.509,6.471]){
    cordao(grafite,.01,seq(22,-1,1,a=>f(z,a,.014)),23);
    if(!leve)for(let k=-4;k<=4;k++)bola(aco,...f(z-.033,k/5,.018),.012,.012,.012,6)
   }
   decal(root,nome,(u,v)=>f(l(3.205,5.312,s>0?1-u:u),l(-.459,.301,v),.019),18,8);
   const estabilizador=(p,c,w,z,y)=>{
    const g=grupo(root,p,s*w,y,z);
    // Aerofólio de seção fechada, com bordo de ataque redondo.
    const asa=(u,v,d=0)=>{
     const a=v*TAU;
     return [s*1.89*u,.123*u+(.109-.06*u+d)*sin(a),.23*u-(.591-.292*u+d)*cos(a)]
    };
    pele(g,c,7,20,(u,v)=>asa(u,v));
    pele(g,mar,5,10,(u,v)=>asa(u,v*.366,.006));
    pele(g,filete,2,23,(u,v)=>asa(l(.841,.905,u),v,.009));
    oval(g,mar,s*1.891,.134,.246,.063,.116,.351,16);
    oval(g,s===-1?bombordo:boreste,s*1.935,.16,.225,.04,.063,.138,10);
    aleta(g);soldar(g);
    function aleta(p){
     const es=(u,v,d=0)=>[s*(1.878+d+.034*sin(TAU*v)),l(-.113,.478,u),.197+.262*u-(.361-.149*u)*cos(TAU*v)];
     pele(p,tinta,7,14,(u,v)=>es(u,v));
     pele(p,filete,2,14,(u,v)=>es(l(.78,.901,u),v,.005));
     oval(p,mar,s*1.879,.478,.459,.036,.025,.207,10);
     oval(p,tinta,s*1.879,-.117,.197,.034,.021,.361,10)
    }
   };
   estabilizador('Estabilizador',tinta,.162,5.671,2.211);
   // Proteção traseira da deriva e lampejadores de identificação.
   cordao(aco,.024,[[s*.166,2.027,6.148],[s*.143,1.934,6.682],[s*.127,1.811,6.981]]);
   const deriva=(u,v,d=0)=>[s*((.163-.083*u)*sin(PI*v)+d),l(2.792,4.024,u),
     l(6.761+1.249*u,7.691+.979*u,v)];
   pele(root,tinta,12,12,(u,v)=>deriva(u,v));
   pele(root,mar,3,12,(u,v)=>deriva(l(.797,1,u),v,.008));
   pele(root,filete,2,12,(u,v)=>deriva(l(.727,.781,u),v,.009));
   decal(root,numero,(u,v)=>deriva(l(.432,.727,v),l(.156,.838,s>0?1-u:u),.013),9,7);
   pele(root,mar,11,10,(u,v)=>[s*.13*sin(PI*v)*(1-.668*u),l(1.633,.845,u),l(7.265+.795*u,8.116+.439*u,v)]);
   cordao(filete,.021,[[s*.064,1.021,8.015],[s*.061,1.021,8.465]]);
   for(const [a,b,m] of [[.033,.512,filete],[.522,.589,mar],[2.78,3.519,filete],[3.552,3.672,mar],[5.18,5.365,mar]]){
    pele(root,m,8,6,(u,v)=>{
     const theta=l(a,b,u),r=.862+.118*v;
     return [s*(.169-.047*v),2.38+r*cos(theta),7.747+r*sin(theta)]
    })
   }
  }
  cordao(mar,.053,seq(19,2.179,6.913,z=>{const [r,h,b]=sec(z);return [0,h+b-.016,z]}),20);
  bola(mar,0,4.021,8.341,.094,.043,.334,16);
  bola(alerta,0,4.079,8.459,.065,.054,.089,12);
  bola(mar,0,.853,8.318,.045,.032,.252,12);
  cordao(titanio,.021,[[0,.967,8.19],[0,.604,8.449],[0,.599,8.574]],8);
  const y=2.38,z=7.747;
  perfil(root,tinta,0,y,z,[[.777,-.181],[.837,-.179],[.994,-.111],[1.029,-.069],[1.038,0],
   [1.029,.069],[.994,.111],[.837,.179],[.777,.181],[.759,.147],[.759,-.147],[.777,-.181]],X,68);
  perfil(root,grafite,0,y,z,[[.758,-.173],[.748,-.122],[.748,.096],[.758,.159]],X,62);
  for(const s of S){
   anel(mar,s*.175,y,z,.796,.029,X,56);
   anel(aco,s*.176,y,z,.767,.012,X,56);
   if(!leve)porcas(root,s*.177,y,z,.817,X,20,.013)
  }
  // Três nervuras imóveis suportam a caixa do rotor carenado.
  for(let j=0;j<3;j++){
   const a=j*TAU/3+.209;
   cordao(titanio,.029,[[.134,y,z],[.154,y+.823*cos(a),z+.823*sin(a)]])
  }
  disco(grafite,0,y,z,.16,.304,X,26);
  for(const s of S)bola(filete,s*.134,y,z,.153,.165,.165,16);
  for(let j=0;j<10;j++){
   const a=TAU*j/10+.019*cos(j*PI);
   const pa=(r,v)=>{
    const u=(r-.097)/.635,h=a+.284*u*u+(v-.5)*(.102+.05*u)/r;
    return [-.027+(.5-v)*.061+.009*sin(v*PI),r*cos(h),r*sin(h)]
   };
   pele(leque,grafite,9,4,(u,v)=>pa(l(.097,.688,u),v));
   pele(leque,filete,2,4,(u,v)=>pa(l(.688,.732,u),v))
  }
 }

 // O borrão não grava profundidade nem cobre a fuselagem por inteiro. A
 // densidade das trilhas varia em função do raio e da defasagem entre pás.
 function esteira(){
  const w=128,h=64,a=new Uint8Array(w*h*4);
  for(let j=0;j<h;j++)for(let i=0;i<w;i++){
   const f=i/(w-1),r=j/(h-1),k=(i+w*j)*4,ponta=r>.947||r>.8&&r<.838;
   a[k]=ponta?229:48;a[k+1]=ponta?222:65;a[k+2]=ponta?209:76;
   a[k+3]=min(1,r*8)*(ponta?1:.78)*(28+191*(1-f)**6)
  }
  const mapa=new T.DataTexture(a,w,h);mapa.colorSpace=T.SRGBColorSpace;
  mapa.minFilter=mapa.magFilter=T.LinearFilter;mapa.needsUpdate=true;
  const rastro=basico('Deslocamento das pás',0xffffff,{map:mapa,transparent:true,opacity:0,depthWrite:false});
  rastro.forceSinglePass=true;
  for(let k=0;k<4;k++)pele(rotor,rastro,22,4,(u,v)=>{
   const r=.68+5.56*v,a=(u-k)*PI*.5;
   return [r*cos(a),.017*r-.013,r*sin(a)]
  });
  return rastro
 }
 // Halos locais sem iluminar cenários externos nem pedir outra passada de luz.
 function sinais(){
  if(leve)return null;
  const a=new Uint8Array(32*32*4);
  for(let i=0;i<32;i++)for(let j=0;j<32;j++){
   const f=max(0,1-Math.hypot(i-15.5,j-15.5)/15.5),k=(i+32*j)*4;
   a[k]=a[k+1]=a[k+2]=255;a[k+3]=255*f*f
  }
  const mapa=new T.DataTexture(a,32,32);mapa.magFilter=T.LinearFilter;mapa.needsUpdate=true;
  const halo=basico('Luzes de posição',branco,{map:mapa,transparent:true,vertexColors:true,
    blending:T.AdditiveBlending,depthWrite:false});
  halo.forceSinglePass=true;
  const plano=new T.PlaneGeometry(1,1);
  const luz=(x,y,z,r,cor)=>{
   for(const eixo of [X,Y,Z]){
    const o=peca(root,plano,cor,x,y,z,halo);
    o.scale.setScalar(2*r);o.quaternion.setFromUnitVectors(Z,eixo)
   }
  };
  for(const s of S){
   luz(s*2.133,2.371,5.896,.368,s<0?0xff1d2e:0x2dffb5);
   luz(s*.46,.622,-2.153,.377,0xfff7e2);
   luz(s*.227,1.25,-3.377,.234,0x3cfbff)
  }
  return halo
 }
 const pas=[],rastro=esteira(),halo=sinais();
 const borracha=verniz('Pás',0xffffff,.032,65,{vertexColors:true,transparent:true,opacity:1,depthWrite:false});
 borracha.forceSinglePass=true;
 function helices(){
  perfil(rotor,titanio,0,0,0,[[.13,-.145],[.177,-.116],[.204,-.032],[.203,.089],[.149,.145],[0,.145]],Y,26);
  porcas(rotor,0,.117,0,.157,Y,12,.021);
  oval(rotor,mar,0,.161,0,.214,.082,.214,22);
  for(let k=0;k<4;k++){
   const a=k*PI/2;
   const p=grupo(rotor,'Dobradiça');p.rotation.y=a;
   cilindro(p,titanio,.328,0,0,.096,.479,X,16);
   for(const x of [.239,.413,.573])cilindro(p,aco,x,0,0,.108,.051,X,16);
   caixa(p,grafite,.628,0,0,.368,.113,.238,.035);
   caixa(p,aco,.663,.012,0,.142,.117,.281,.027);
   for(const x of [.62,.703])cilindro(p,titanio,x,.066,0,.027,.046,Y,6);
   linha(p,prata,.021,[[.161,-.281,.189],[.416,.002,.139]]);
   cilindro(p,bronze,.412,.012,.094,.041,.147,Z,10);
   linha(p,titanio,.024,[[.162,-.051,-.081],[.52,-.062,-.172],[.684,-.027,-.124]],8);
   soldar(p);
   const folha=grupo(rotor,'Pá '+k);folha.rotation.order='YXZ';folha.rotation.y=a;pas.push(folha);
   // Corda, curvatura e ponta enflechada. O cume suaviza o reflexo ao girar.
   const asa=(r,v)=>{
    const e=max(0,r-5.476)**2,c=.324-.125*e;
    return [r,.048*(v-.5)+.024*sin(PI*v)-.043*e,(v-.5)*c+.369*e]
   };
   for(const [a,b,m,n] of [[.683,.914,grafite,2],[.914,5.139,0x18212e,9],[5.139,5.304,branco,2],
    [5.304,5.942,0x18212e,6],[5.942,6.219,laranja,4]]){
    pele(folha,m,n,5,(u,v)=>asa(l(a,b,u),v),borracha)
   }
  }
 }
 corpo();tripulacao();trem();motorizacao();cauda();helices();montar();
  if(typeof aeromar56!=='undefined')aeromar56.acabamento(root,1,.42,'aratu');
 const faixas=[tinta,mar,filete];
 let esquema=-1,ambiente=panorama(),fase=0;
 function animar(dt,t,rpm,cor=0){
  const r=min(1,max(0,rpm));
  if(cor!==esquema){
   const paleta=cores[cor]||cores[0];
   for(let j=0;j<3;j++)faixas[j].color.setHex(paleta[j]);
   esquema=cor
  }
  const mapa=panorama();
  if(mapa!==ambiente){
   for(const m of reflexos){
    if(!!m.envMap!==!!mapa)m.needsUpdate=true;
    m.envMap=mapa
   }
   ambiente=mapa
  }
  fase=(fase+dt*r*17.38)%(5*TAU);
  rotor.rotation.y=fase+.34;
  leque.rotation.x=-fase*4.2;
  const flexao=-.014+.037*r*r;
  for(const pa of pas)pa.rotation.z=flexao;
  rastro.opacity=.55*r*r;
  borracha.opacity=1-.611*r*r;
  if(halo)halo.opacity=(typeof noite!=='undefined'&&noite) ? .64 : .184;
  alerta.color.setRGB(.219+.781*max(0,sin(t*4.32))**6,.014,.017)
 }
 animar(0,0,0,0);
 return {root,animar,gancho}
}
return {criar}
})();
