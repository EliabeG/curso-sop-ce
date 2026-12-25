'use strict';
// Maquetes do Plantão. Cinemática ilustrativa, sem escalas nem leituras físicas.
// Eixos locais: y vertical, +z para o visitante. Grupos móveis não são fundidos entre si.
function montarIndustria(i,raiz){
 const azul=0x117d90,mar=0x10516a,claro=0x61cdd4,laranja=0xfa6828,amarelo=0xffb33b;
 const ferro=0x26323b,negro=0x0e1822,aco=0xbecbd2,escuro=0x586771,latão=0xe4a54c,cobre=0xd57645;
 const gelo=0x219fd0,quente=0xe4512d,prata=0xe1e7da;
 const cima=V(0,1,0),zPos=V(0,0,1),X=V(1,0,0),Z=V(0,0,1);
 const metais=new Set([aco,escuro,latão,cobre]),malhas=new Map(),geo=new Map(),animacoes=[];
 const metal=new T.MeshStandardMaterial({vertexColors:true,roughness:.285,metalness:.78,side:T.DoubleSide});
 const esmalte=new T.MeshStandardMaterial({vertexColors:true,roughness:.33,metalness:.32,side:T.DoubleSide});
 let pontos,angulo=0,anterior;
 function grupo(p,x=0,y=0,z=0){
  const g=new T.Group();p.add(g);g.position.set(x,y,z);return g;
 }
 // Acumula peças por material e nó rígido. Um conjunto de parafusos não gera chamadas extras.
 function objeto(p,ge,cor,x,y,z){
  const o=new T.Object3D();o.position.set(x,y,z);
  const tipo=metais.has(cor)?metal:esmalte;
  if(!malhas.has(p))malhas.set(p,new Map());
  const lista=malhas.get(p);
  if(!lista.has(tipo))lista.set(tipo,[]);
  lista.get(tipo).push([o,ge,new T.Color(cor)]);return o;
 }
 function fundir(){
  const pos=V(),normal=V(),matriz=new T.Matrix3();
  for(const [pai,sub] of malhas)for(const [material,lote] of sub){
   const g=new T.BufferGeometry(),p=[],n=[],c=[],indices=[];
   for(const [o,ge,cor] of lote){
    const a=ge.attributes,base=p.length/3;
    o.updateMatrix();matriz.getNormalMatrix(o.matrix);
    for(let j=0;j<a.position.count;j++){
     pos.fromBufferAttribute(a.position,j).applyMatrix4(o.matrix);
     normal.fromBufferAttribute(a.normal,j).applyNormalMatrix(matriz);
     p.push(pos.x,pos.y,pos.z);n.push(normal.x,normal.y,normal.z);c.push(cor.r,cor.g,cor.b);
    }
    if(ge.index)for(const v of ge.index.array)indices.push(base+v);
    else for(let j=0;j<a.position.count;j++)indices.push(base+j);
   }
   for(const [nome,arr] of [['position',p],['normal',n],['color',c]])g.setAttribute(nome,new T.Float32BufferAttribute(arr,3));
   g.setIndex(indices);
   const m=new T.Mesh(g,material);pai.add(m);m.castShadow=m.receiveShadow=true;
  }
  malhas.clear();geo.clear();
 }
 function forma(chave,gerar){
  if(!geo.has(chave))geo.set(chave,gerar());return geo.get(chave);
 }
 function caixa(p,c,x,y,z,w,h,d,r=0){
  const g=forma(['b',w,h,d,r].join(),()=>{
   if(!r)return new T.BoxGeometry(w,h,d);
   const t=Math.min(r,w*.4,h*.4,d*.4),b=new T.BoxGeometry(w,h,d,4,4,4);
   const max=V(w/2-t,h/2-t,d/2-t),min=max.clone().negate(),v=V(),q=V();
   const a=b.attributes;
   for(let k=0;k<a.position.count;k++){
    v.fromBufferAttribute(a.position,k);
    for(const eixo of ['x','y','z'])if(v[eixo]&&Math.abs(Math.abs(v[eixo])-max[eixo]/2)<t)v[eixo]=Math.sign(v[eixo])*max[eixo];
    q.copy(v).clamp(min,max);v.sub(q).normalize();
    a.normal.setXYZ(k,v.x,v.y,v.z);q.addScaledVector(v,t);a.position.setXYZ(k,q.x,q.y,q.z);
   }return b
  });return objeto(p,g,c,x,y,z);
 }
 function cilindro(p,c,x,y,z,r,h,eixo=cima,seg=32){
  const g=forma('c'+seg,()=>new T.CylinderGeometry(1,1,1,seg));
  const o=objeto(p,g,c,x,y,z);o.scale.set(r,h,r);
  o.quaternion.setFromUnitVectors(cima,eixo);return o
 }
 function aro(p,c,x,y,z,r,b,eixo=Z,seg=36){
  const g=forma(['a',r,b,seg].join(),()=>new T.TorusGeometry(r,b,8,seg));
  const o=objeto(p,g,c,x,y,z);o.quaternion.setFromUnitVectors(zPos,eixo);return o
 }
 function domo(p,c,x,y,z,a,b,d){
  const o=objeto(p,forma('s',()=>new T.SphereGeometry(1,28,16)),c,x,y,z);
  o.scale.set(a,b,d);return o
 }
 function linha(p,c,inicio,fim,r,seg=16){
  const a=V(...inicio),b=V(...fim),m=a.clone().lerp(b,.5),delta=b.sub(a);
  return cilindro(p,c,m.x,m.y,m.z,r,delta.length(),delta.normalize(),seg);
 }
 // Cotovelos tangentes aos trechos retos, com raio limitado pelo trecho mais curto.
 function tubo(p,c,r,pts,raio=.2){
  const v=pts.map(a=>V(...a)),curva=new T.CurvePath();let ini=v[0];
  for(let k=1;k<v.length-1;k++){
   const d1=v[k-1].clone().sub(v[k]),d2=v[k+1].clone().sub(v[k]);
   const b=Math.min(raio,.47*d1.length(),.47*d2.length());
   const a=v[k].clone().addScaledVector(d1.normalize(),b),f=v[k].clone().addScaledVector(d2.normalize(),b);
   curva.add(new T.LineCurve3(ini,a));curva.add(new T.QuadraticBezierCurve3(a,v[k],f));ini=f
  }
  curva.add(new T.LineCurve3(ini,v.at(-1)));
  return objeto(p,new T.TubeGeometry(curva,pts.length*10,r,16,false),c,0,0,0);
 }
 function parafusos(p,x,y,z,r,eixo,n=8,b=.035){
  for(let k=0;k<n;k++){
   const a=TAU*(k+.5)/n,u=Math.cos(a)*r,v=Math.sin(a)*r;
   const px=x+(eixo===X?0:u),py=y+(eixo===cima?0:eixo===X?u:v),pz=z+(eixo===Z?0:v);
   cilindro(p,aco,px,py,pz,b,b*1.38,eixo,6);
  }
 }
 function flange(p,c,x,y,z,r,eixo=cima,aberto=true){
  cilindro(p,c,x,y,z,r,.13,eixo);
  const v=V(x,y,z).addScaledVector(eixo,.072);
  if(aberto){
   cilindro(p,negro,v.x,v.y,v.z,r*.58,.017,eixo);
   aro(p,aco,v.x,v.y,v.z,r*.61,.017,eixo);
  }
  parafusos(p,v.x,v.y,v.z,r*.817,eixo,8,Math.min(.035,r*.107));
 }
 function placa(p,nome,x,y,z,w,h,fundo='#142937',tinta='#eefbfc'){
  const canvas=document.createElement('canvas');canvas.width=384;canvas.height=Math.max(52,Math.round(384*h/w));
  const ctx=canvas.getContext('2d'),b=canvas.height;
  ctx.fillStyle=fundo;ctx.fillRect(0,0,384,b);ctx.strokeStyle=tinta;ctx.lineWidth=2;
  ctx.strokeRect(5,5,374,b-10);ctx.fillStyle=tinta;ctx.textBaseline='middle';ctx.textAlign='center';
  ctx.font='bold '+Math.floor(.58*b)+'px Arial';ctx.fillText(nome,192,b*.54,342);
  const mapa=new T.CanvasTexture(canvas);mapa.colorSpace=T.SRGBColorSpace;mapa.anisotropy=4;
  const rotulo=new T.Mesh(new T.PlaneGeometry(w,h),new T.MeshBasicMaterial({map:mapa}));
  rotulo.position.set(x,y,z);p.add(rotulo);
 }
 function volante(p,x,y,z,r){
  const a=grupo(p,x,y,z);
  aro(a,ferro,0,0,0,r*.89,r*.105);aro(a,aco,0,0,.071,r*.91,.015);
  for(let j=0;j<6;j++){
   const ang=j*TAU/6;
   caixa(a,j===0?amarelo:escuro,Math.cos(ang)*r*.5,Math.sin(ang)*r*.5,0,r*.77,.075,.097,.015).rotation.z=ang;
  }
  cilindro(a,latão,0,0,0,r*.256,.198,Z);cilindro(a,escuro,0,0,.104,r*.159,.033,Z,6);
  parafusos(a,0,0,.1,r*.204,Z,6,.018);return a;
 }
 function medidor(p,x,y,z,r,referencia=false){
  cilindro(p,ferro,x,y,z,r,.129,Z);
  cilindro(p,prata,x,y,z+.069,r*.88,.015,Z);
  aro(p,aco,x,y,z+.068,r*.93,.022);
  for(let j=0;j<21;j++){
   const ang=(j-10)*.221;
   marca(ang,j%5===0?.14:.085,j===20?quente:ferro);
  }
  function marca(ang,d,c){
   caixa(p,c,x+Math.sin(ang)*r*.677,y+Math.cos(ang)*r*.677,z+.082,.009,d*r,.009).rotation.z=-ang;
  }
  const ponteiro=grupo(p,x,y,z+.091);
  caixa(ponteiro,quente,0,r*.269,0,.018,r*.78,.009);
  cilindro(ponteiro,negro,0,0,.01,.028,.023,Z,16);
  if(referencia)ponteiro.rotation.z=1.47;
  else animacoes.push((t,v,pulso)=>ponteiro.rotation.z=2.19-4.38*v+.021*pulso*Math.sin(t*36));
 }
 function carenagem(p,c,x,y,z,r,h,eixo=X,abertura=2.72){
  // Cilindro aberto para observar o mecanismo pela frente e por cima.
  const inicio=eixo===X?.21:abertura*.5;
  const g=new T.CylinderGeometry(r,r,h,36,1,true,inicio,TAU-abertura);
  const o=objeto(p,g,c,x,y,z);o.quaternion.setFromUnitVectors(cima,eixo);
  for(const a of [inicio,inicio-abertura]){
   const v=V(Math.sin(a)*r,0,Math.cos(a)*r).applyQuaternion(o.quaternion);
   cilindro(p,latão,x+v.x,y+v.y,z+v.z,.023,h,eixo,10);
  }
 }
 const R=raiz;
 // Chassi comum de bancada com isoladores, trilhos e indicador do ensaio.
 for(const s of [-1,1])for(const f of [-1,1]){
  cilindro(R,negro,1.39*s,.054,.536*f,.114,.108);
  cilindro(R,aco,1.39*s,.113,.536*f,.101,.028);
  cilindro(R,aco,1.48*s,.246,.63*f,.045,.036,cima,6);
 }
 caixa(R,ferro,0,.178,0,3.31,.14,1.485,.033);
 caixa(R,aco,0,.251,0,3.23,.027,1.407,.01);
 for(const s of [-1,1])caixa(R,escuro,0,.286,s*.39,2.976,.08,.15,.018);
 caixa(R,azul,0,.18,.748,3.206,.091,.018);
 for(const s of [-1,1])for(let j=0;j<4;j++)caixa(R,amarelo,1.3*s+j*.078,.179,.761,.042,.084,.01).rotation.z=-.388;
 const sinal=new T.Mesh(new T.BoxGeometry(.485,.057,.016),new T.MeshStandardMaterial({color:0x1bdcd0}));
 sinal.position.set(0,.18,.76);R.add(sinal);
 if(i===4){
  // Dois reservatórios e o volante do ciclo motor. Os ramais de cobre são esquemáticos.
  for(const s of [-1,1]){
   const x=s*1.12,c=s<0?quente:gelo;
   caixa(R,ferro,x,.388,0,.763,.135,.984,.035);
   cilindro(R,c,x,1.255,0,.387,1.595);
   for(let j=0;j<10;j++)cilindro(R,j%3?c:aco,x,.631+j*.138,0,.442,.041);
   for(const y of [.523,2.014]){
    cilindro(R,escuro,x,y,0,.453,.133);aro(R,aco,x,y+.028,0,.45,.019,cima);
    parafusos(R,x,y+.076,0,.393,cima,10,.031);
   }
   domo(R,c,x,2.073,0,.368,.182,.368);
   cilindro(R,aco,x,2.264,0,.134,.121);cilindro(R,latão,x,2.343,0,.094,.058,cima,6);
   identificar(x,s<0?'QUENTE':'FRIO',c);
   tubo(R,cobre,.094,[[x,1.9,-.29],[x,1.93,-.572],[s*.247,1.93,-.572],[s*.247,1.37,-.29]],.18);
   tubo(R,cobre,.065,[[x,.82,-.26],[x,.82,-.562],[s*.257,.82,-.562],[s*.257,1.137,-.273]],.14);
   cilindro(R,latão,s*.666,1.93,-.572,.142,.092,X,8);
  }
  function identificar(x,n,c){
   caixa(R,c,x,1.271,.395,.655,.309,.15,.029);placa(R,n,x,1.271,.474,.606,.208);
  }
  caixa(R,mar,0,.736,-.157,.55,.838,.522,.066);
  cilindro(R,azul,0,1.264,-.117,.511,.634,Z);
  flange(R,ferro,0,1.264,.202,.476,Z,false);
  cilindro(R,aco,0,1.264,.418,.106,.392,Z);
  const roda=volante(R,0,1.264,.607,.642);
  animacoes.push(()=>roda.rotation.z=-angulo);
  pontos=[V(-1.12,1.702,.4),V(0,1.264,.751),V(1.12,1.702,.4)];
 }else if(i===5){
  // Bomba de eixo horizontal. A tubulação frontal entra no olho do rotor.
  const x=-.643,y=1.075;
  for(const u of [x,.788]){
   caixa(R,mar,u,.421,0,.781,.2,1.068,.035);caixa(R,azul,u,.61,0,.65,.352,.713,.05);
   for(const s of [-1,1])cilindro(R,aco,u+.306*s,.531,.462,.046,.059,cima,6);
  }
  cilindro(R,aco,0,y,0,.132,1.372,X);
  cilindro(R,amarelo,.05,y,0,.267,.345,X);
  for(let j=0;j<5;j++)aro(R,negro,-.087+.067*j,y,0,.264,.013,X);
  cilindro(R,azul,.878,y,0,.487,1.093,X);
  for(let j=0;j<24;j++){
   const a=j*TAU/24;
   caixa(R,azul,.856,y+.502*Math.cos(a),.502*Math.sin(a),.852,.075,.031).rotation.x=a;
  }
  for(const u of [.349,1.339]){
   cilindro(R,mar,u,y,0,.527,.099,X);aro(R,aco,u,y,0,.523,.014,X)
  }
  domo(R,mar,1.417,y,0,.184,.485,.485);cilindro(R,negro,1.586,y,0,.318,.04,X);
  for(let j=0;j<5;j++)aro(R,escuro,1.614,y,0,.081+j*.05,.012,X);
  caixa(R,mar,.84,1.64,0,.495,.24,.537,.034);caixa(R,azul,.84,1.76,0,.534,.061,.582,.012);
  placa(R,'MOTOR',.84,1.632,.273,.396,.137);
  const eixo=grupo(R,.054,y,0);
  for(const s of [-1,1])caixa(eixo,laranja,0,s*.269,0,.261,.02,.082);
  animacoes.push(()=>eixo.rotation.x=angulo);
  cilindro(R,mar,x,y,0,.537,.608,X);
  aro(R,azul,x,y,0,.461,.199,X);aro(R,aco,x+.202,y,0,.507,.024,X);
  flange(R,azul,x+.303,y,0,.524,X,false);
  tubo(R,azul,.189,[[x,y,.455],[x,1.948,.455],[x,1.948,.062],[x,2.267,.062]],.218);
  cilindro(R,latão,x,1.908,.453,.218,.07);
  flange(R,azul,x,2.261,.062,.34);
  tubo(R,azul,.208,[[x-.192,y,0],[-1.28,y,0],[-1.28,y,.719]],.358);
  flange(R,mar,-1.28,y,.756,.357,Z);
  aro(R,aco,-1.28,y,.576,.214,.029);
  linha(R,cobre,[-.612,1.324,.43],[-.612,1.511,.631],.027);
  medidor(R,-.612,1.669,.641,.188);
  pontos=[V(-1.28,y,.843),V(x,2.234,.366),V(.91,1.104,.548)];
 }else if(i===6){
  // Rotor axial. Pás torcidas em estágios crescentes e fileiras de estatores fixos.
  const y=1.264;
  for(const s of [-1,1]){
   const x=s*1.129;
   caixa(R,ferro,x,.464,0,.47,.27,1.1,.045);
   caixa(R,mar,x,.746,0,.28,.53,.72,.047);
   for(const d of [-1,1])cilindro(R,aco,x+.14*d,.618,.44,.041,.059,cima,6);
  }
  const rotor=grupo(R,0,y,0);
  cilindro(rotor,aco,0,0,0,.131,3.273,X);
  function palhetas(g,x,r,n,fixo){
   const h=fixo?.118:.183;
   cilindro(g,fixo?escuro:aco,x,0,0,.254,h,X);
   if(!fixo)aro(g,latão,x+.096,0,0,.202,.019,X);
   const v=[],indices=[];
   for(let k=0;k<n;k++){
    const f=k*TAU/n;
    for(let j=0;j<=5;j++){
     const u=j/5,ra=.233+(r-.233)*u;
     for(let b=0;b<=4;b++){
      const t=b/4-.5,a=f+(.12*u+(1-.39*u)*t*3.1/n+.07*Math.cos(t*PI))*(fixo?-1:1);
      v.push(x+h*(t+.173*u),Math.cos(a)*ra,Math.sin(a)*ra);
      if(j&&b){
       const m=v.length/3-1;
       indices.push(m-6,m-1,m,m-6,m,m-5);
      }
     }
    }
   }
   const gP=new T.BufferGeometry();gP.setAttribute('position',new T.Float32BufferAttribute(v,3));
   gP.setIndex(indices);gP.computeVertexNormals();objeto(g,gP,fixo?latão:aco,0,0,0);
  }
  for(let j=0;j<5;j++){
   const r=.447+.063*j,x=-.766+j*.382;
   carenagem(R,j%2?mar:azul,x,y,0,r+.065,.383);
   if(j<4)palhetas(grupo(R,0,y,0),x+.186,r+.02,19,true);
   palhetas(rotor,x,r,26,false);
  }
  for(const s of [-1,1]){
   const j=s===1,r=j?.83:.575;
   cilindro(R,mar,s*1.107,y,0,r*.903,.261,X);
   flange(R,azul,s*.998,y,0,r,X,false);aro(R,latão,s*.936,y,0,r-.063,.023,X);
   domo(R,mar,s*1.204,y,0,.277,r*.861,r*.861);
   cilindro(R,escuro,s*1.43,y,0,.275,.193,X);aro(R,aco,s*1.52,y,0,.258,.028,X);
   cilindro(R,j?mar:quente,s*1.166,1.921,0,.136,.842);
   aro(R,aco,s*1.166,2.182,0,.14,.019,cima);
   flange(R,j?azul:quente,s*1.166,2.339,0,.247);
   placa(R,j?'SAÍDA':'ENTRADA',s*1.129,.46,.556,.421,.127);
  }
  animacoes.push(()=>rotor.rotation.x=angulo);
  pontos=[V(-1.166,2.253,.178),V(0,y+.067,.55),V(1.166,2.253,.178)];
 }else if(i===7){
  const y=.795,r=.227,b=.84;
  caixa(R,mar,0,.406,-.192,1.394,.16,.835,.04);
  cilindro(R,azul,0,y,-.141,.538,.662,Z);flange(R,ferro,0,y,.156,.536,Z,false);
  const roda=volante(R,0,y,.327,.473),pistao=grupo(R,0,1.5,.397),biela=grupo(R,0,0,.432);
  cilindro(roda,latão,r,0,.083,.088,.121,Z);
  linha(biela,aco,[0,0,0],[0,b,0],.05);
  for(const v of [0,b]){
   cilindro(biela,escuro,0,v,0,.093,.11,Z);cilindro(biela,latão,0,v,.064,.061,.05,Z,8);
  }
  cilindro(pistao,aco,0,0,0,.282,.298);
  for(let j=0;j<3;j++)cilindro(pistao,ferro,0,.027+.044*j,0,.291,.021);
  cilindro(pistao,latão,0,-.053,.25,.064,.093,Z);
  carenagem(R,mar,0,1.617,.397,.313,.985,cima,2.383);
  for(const s of [-1,1]){
   cilindro(R,aco,s*.378,1.65,.392,.033,1.07);
   cilindro(R,latão,s*.378,2.265,.392,.06,.118,cima,6);
  }
  domo(R,azul,0,2.197,.379,.4,.222,.375);
  cilindro(R,mar,0,2.161,.397,.469,.154);aro(R,aco,0,2.112,.397,.471,.021,cima);
  for(const s of [-1,1]){
   const c=s<0?azul:quente;
   tubo(R,c,.109,[[s*.28,2.205,.316],[s*.995,2.205,.316],[s*.995,1.488,.316],[s*1.598,1.488,.316]],.167);
   cilindro(R,latão,s*.645,2.205,.316,.16,.121,X,8);
   flange(R,c,s*1.543,1.488,.316,.214,X);
   cilindro(R,ferro,s*.993,1.064,.316,.077,1.282);
   cilindro(R,aco,s*.993,.383,.316,.151,.138);
   cilindro(R,latão,s*.993,1.075,.369,.069,.133,Z,8);
   medidor(R,s*.993,1.075,.481,.239,s<0);
   caixa(R,ferro,s*.993,.647,.356,.562,.19,.14,.02);
   placa(R,s<0?'SUCÇÃO':'DESCARGA',s*.993,.647,.429,.511,.146);
  }
  animacoes.push(()=>{
   const a=r*Math.cos(angulo),h=y+r*Math.sin(angulo);
   roda.rotation.z=angulo;biela.position.set(a,h,.432);
   biela.rotation.z=Math.asin(a/b);pistao.position.y=h+Math.sqrt(b*b-a*a);
  });
  pontos=[V(-.995,1.922,.454),V(0,1.657,.711),V(.995,1.922,.454)];
 }else if(i===8){
  // Corte do casco, chicanas alternadas e espelhos perfurados nas extremidades.
  const y=1.218;
  carenagem(R,mar,0,y,0,.673,2.156);
  for(const s of [-1,1]){
   const x=s*1.098;
   caixa(R,ferro,x,.383,0,.481,.114,1.145,.028);
   caixa(R,azul,x,.627,0,.244,.501,.767,.045);
   domo(R,azul,x,y,0,.321,.657,.657);
   flange(R,mar,x,y,0,.733,X,false);
   aro(R,aco,x+.072,y,0,.687,.026,X);
   cilindro(R,latão,s*.997,y,0,.626,.075,X);
   const c=s<0?gelo:laranja;
   cilindro(R,c,s*1.408,y,0,.169,.388,X);
   flange(R,c,s*1.588,y,0,.265,X);
   tubo(R,cobre,.102,[[s*.781,y+.319,-.144],[s*.781,2.196,-.144],[s*1.563,2.196,-.144]],.208);
   flange(R,escuro,s*1.526,2.196,-.144,.192,X);
   placa(R,s<0?'ENTRADA':'SAÍDA',x,.388,.578,.444,.117);
  }
  for(let j=-2;j<=2;j++)for(let k=-2;k<=2;k++)if(j*j+k*k<7){
   const py=y+j*.201,pz=k*.198;
   cilindro(R,cobre,0,py,pz,.067,1.994,X,18);
   for(const s of [-1,1])cilindro(R,latão,s*.918,py,pz,.082,.087,X,16);
  }
  for(let k=0;k<4;k++){
   const x=-.578+k*.389,s=k%2?1:-1;
   const g=new T.CylinderGeometry(.59,.59,.042,30,1,false,s===1?0:PI,PI);
   objeto(R,g,escuro,x,y,0).quaternion.setFromUnitVectors(cima,X);
  }
  // Faixas móveis sobre um tubo indicam o sentido da água, sem representar vazão.
  for(let j=0;j<4;j++){
   const a=grupo(R,0,y,.396);cilindro(a,claro,0,0,0,.073,.083,X,16);
   animacoes.push(()=>a.position.x=((angulo*.16+j*.44)%1.76)-.88);
  }
  pontos=[V(-1.589,y,.251),V(0,y+.117,.472),V(1.589,y,.251)];
 }else if(i===9){
  caixa(R,ferro,0,.318,-.527,3.136,.124,.227,.026);
  caixa(R,ferro,0,1.332,-.547,3.125,2.084,.105,.032);
  caixa(R,mar,0,1.335,-.48,3.016,1.979,.045,.015);
  for(const s of [-1,1]){
   const c=s<0?quente:gelo,x=s*.979;
   caixa(R,negro,x,1.383,-.365,1.043,1.355,.132,.061);
   for(let j=-10;j<=10;j++)caixa(R,escuro,x+j*.042,1.377,-.209,.015,1.216,.149);
   const trajeto=[];
   for(let j=0;j<7;j++){
    const k=j%2?-1:1,v=1.937-j*.183;
    trajeto.push([x-.426*k*s,v,-.095],[x+.426*k*s,v,-.095]);
   }
   tubo(R,c,.048,trajeto,.109);
   for(const f of [-1,1])caixa(R,c,x+.476*f,1.392,-.167,.049,1.332,.335,.014);
   const a=grupo(R,x,1.389,.082);
   for(let j=0;j<6;j++){
    const t=j*TAU/6;
    const pa=domo(a,ferro,.227*Math.cos(t),.227*Math.sin(t),0,.184,.071,.023);
    pa.rotation.set(.46,0,t+.357,'ZXY');
   }
   cilindro(a,escuro,0,0,0,.123,.118,Z);cilindro(a,aco,0,0,.07,.055,.027,Z,6);
   for(let j=0;j<5;j++)aro(R,aco,x,1.389,.199,.142+j*.073,.009);
   for(let j=0;j<4;j++)linha(R,escuro,[x,1.389,.197],[x+.442*Math.cos(j*PI/2),1.389+.442*Math.sin(j*PI/2),.193],.014);
   animacoes.push(()=>a.rotation.z=-angulo*1.344);
   placa(R,s<0?'CONDENSADOR':'EVAPORADOR',x,2.196,-.45,1.041,.177);
  }
  // Alta pressão à esquerda, dispositivo de expansão acima e compressor hermético na frente.
  cilindro(R,ferro,0,.421,.379,.387,.149);
  cilindro(R,negro,0,.894,.379,.348,.853);
  domo(R,negro,0,1.308,.379,.348,.203,.348);
  aro(R,aco,0,1.195,.379,.347,.027,cima);
  caixa(R,escuro,0,.886,.694,.541,.29,.146,.033);
  placa(R,'COMPRESSOR',0,.886,.773,.514,.16);
  tubo(R,cobre,.046,[[-.199,1.312,.399],[-.414,1.312,.399],[-.414,1.937,.399],[-.414,1.937,-.095],[-.557,1.937,-.095]],.122);
  tubo(R,azul,.063,[[.201,1.214,.399],[.408,1.214,.399],[.408,1.937,.399],[.408,1.937,-.095],[.557,1.937,-.095]],.122);
  for(const s of [-1,1]){
   tubo(R,s<0?cobre:azul,.04,[[s*1.405,.839,-.095],[s*1.405,.574,-.095],[s*.303,.574,-.095],[s*.303,1.9,-.095],[0,1.9,-.095]],.122);
   cilindro(R,latão,s*.148,1.901,-.095,.087,.123,X,6);
  }
  cilindro(R,latão,0,1.943,-.095,.119,.277,cima,8);cilindro(R,aco,0,2.107,-.095,.154,.083);
  placa(R,'EXPANSÃO',0,2.201,-.45,.588,.142);
  pontos=[V(-.979,1.389,.213),V(0,.999,.769),V(.979,1.389,.213)];
 }
 fundir();
 function animar(t,ajuste,pulso,ok){
  const dt=anterior===undefined?0:Math.max(0,Math.min(.125,t-anterior));anterior=t;
  angulo+=dt*(1.56+ajuste*2.2+pulso*4.08);
  for(const executar of animacoes)executar(t,ajuste,pulso);
  const c=ok?0x39ffad:pulso>.01?0xff9836:0x24d4e3;
  sinal.material.color.setHex(c);sinal.material.emissive.setHex(c);
  sinal.material.emissiveIntensity=.17+.79*pulso;
 }
 animar(0,0,0,false);
 return {animar,pontos};
}
