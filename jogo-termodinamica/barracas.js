'use strict';
// Feira da praia. O balcão abre para −Z, o centro fica livre para o atendimento.
const criarBarraca=(pai,i)=>{
 const {sin,cos,PI,min,max,abs,sqrt}=Math,TAU=2*PI,S=[-1,1];
 const V=(...v)=>new T.Vector3(...v),X=V(1,0,0),Y=V(0,1,0),Z=V(0,0,1);
 const [marca,sub,fundo,friso,cor,cor2,fonte,menu,aroma]=[
  ['Café Brisa','CAFÉS ESPECIAIS','#103934','#efbb7e',0x126354,0xca7642,'Georgia',['Espresso','Cappuccino','Café gelado'],'Cafeteria'],
  ['Neve Tropical','SORVETES DE FRUTA','#00566b','#ff9ea7',0x20c4bf,0xfa708c,'Trebuchet MS',['Manga','Morango','Pistache'],'Sorveteria'],
  ['Casa do Cacau','CHOCOLATES FINOS','#391924','#e7b266',0x81243e,0xb97232,'Georgia',['Trufas','Bombons','Chocolate quente'],'Chocolateria']
 ][i];
 const creme=0xffefce,escuro=new T.Color(fundo),ouro=0xecc488,prata=0xc9d3ce,cobre=0xb2683d;
 const preto=0x182029,ferro=0x303535,bordo=0x583426,castanho=0x99552e;
 const cafe=0x432115,amargo=0x3b1e1a,morango=0xea3647,verde=0x378557,branco=0xfffcf1;
 const root=new T.Group();root.name=marca;pai.add(root);
 const lotes=new Map(),formas=new Map();
 const tecido=new T.MeshPhongMaterial({vertexColors:true,shininess:13,specular:0x262625,side:T.DoubleSide});
 const dia=typeof envMap==='undefined'?null:envMap,noct=typeof envNoite==='undefined'?dia:envNoite;
 const metal=new T.MeshPhongMaterial({vertexColors:true,shininess:94,specular:0xded1a3,side:T.DoubleSide,
  envMap:dia,combine:T.MixOperation,reflectivity:.12});
 const vidro=new T.MeshPhongMaterial({vertexColors:true,shininess:95,specular:0xcedeeb,side:T.DoubleSide,
  envMap:dia,combine:T.MixOperation,reflectivity:.32,transparent:true,opacity:.21,depthWrite:false});
 vidro.forceSinglePass=true;
 const luz=new T.MeshBasicMaterial({vertexColors:true,toneMapped:false,side:T.DoubleSide});
 function textura(w,h,f){
  const cv=document.createElement('canvas');cv.width=w;cv.height=h;
  f(cv.getContext('2d'),w,h);
  const t=new T.CanvasTexture(cv);t.colorSpace=T.SRGBColorSpace;t.anisotropy=4;return t
 }
 function geometria(k,f){
  if(!formas.has(k))formas.set(k,f());
  return formas.get(k);
 }
 // Consolida o cenário em um lote indexado para cada acabamento.
 function adicionar(p,g,c,x,y,z,m=tecido){
  if(!lotes.has(p))lotes.set(p,new Map());
  const l=lotes.get(p);
  if(!l.has(m))l.set(m,[]);
  const o=new T.Object3D();o.position.set(x,y,z);l.get(m).push({g,o,tom:new T.Color(c)});return o
 }
 function fechar(){
  const normal=new T.Matrix3(),v=V();
  for(const [pai,materiais] of lotes)for(const [m,lista] of materiais){
   let nv=0,ni=0;
   for(const {g} of lista){nv+=g.attributes.position.count;ni+=(g.index||g.attributes.position).count}
   const xyz=new Float32Array(nv*3),n=new Float32Array(nv*3),cores=new Float32Array(nv*3);
   const uv=m.map?new Float32Array(nv*2):null,ix=nv>65535?new Uint32Array(ni):new Uint16Array(ni);
   let k=0,j=0;
   for(const {g,o,tom} of lista){
    const a=g.attributes,d=k;o.updateMatrix();normal.getNormalMatrix(o.matrix);
    for(let i=0;i<a.position.count;i++,k++){
     v.fromBufferAttribute(a.position,i).applyMatrix4(o.matrix).toArray(xyz,k*3);
     v.fromBufferAttribute(a.normal,i).applyNormalMatrix(normal).toArray(n,k*3);
     tom.toArray(cores,k*3);
     if(uv){uv[k*2]=a.uv.getX(i);uv[k*2+1]=a.uv.getY(i)}
    }
    if(g.index)for(const u of g.index.array)ix[j++]=u+d;
    else for(let i=d;i<k;i++)ix[j++]=i;
   }
   const g=new T.BufferGeometry();
   for(const [nome,arr] of [['position',xyz],['normal',n],['color',cores]])g.setAttribute(nome,new T.BufferAttribute(arr,3));
   if(uv)g.setAttribute('uv',new T.BufferAttribute(uv,2));
   g.setIndex(new T.BufferAttribute(ix,1));g.computeBoundingSphere();
   const mesh=new T.Mesh(g,m);pai.add(mesh);
   mesh.castShadow=!m.isMeshBasicMaterial&&!m.transparent&&pai===root;
   mesh.receiveShadow=!m.isMeshBasicMaterial&&!m.transparent;
  }
  lotes.clear();formas.clear();
 }
 function pele(p,m,c,nu,nv,f,mapa=(u,v)=>[u,v]){
  const xyz=[],uv=[],idx=[],g=new T.BufferGeometry();
  for(let a=0;a<=nu;a++)for(let b=0;b<=nv;b++){
   const u=a/nu,v=b/nv;xyz.push(...f(u,v));uv.push(...mapa(u,v));
   if(a&&b){const i=a*(nv+1)+b,j=i-nv-1;idx.push(j-1,i-1,i,j-1,i,j)}
  }
  g.setAttribute('position',new T.Float32BufferAttribute(xyz,3));
  g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));g.setIndex(idx);g.computeVertexNormals();
  return adicionar(p,g,c,0,0,0,m);
 }
 function caixa(p,c,x,y,z,w,h,d,r=0,m=tecido){
  if(!r){
   const o=adicionar(p,geometria('c',()=>new T.BoxGeometry()),c,x,y,z,m);o.scale.set(w,h,d);return o
  }
  const g=geometria(['ar',w,h,d,r].join(),()=>{
   const t=min(r,w*.45,h*.45,d*.45),g=new T.BoxGeometry(w,h,d,3,3,3);
   const b=V(w/2-t,h/2-t,d/2-t),lim=b.clone().negate(),v=V(),j=V(),a=g.attributes;
   for(let i=0;i<a.position.count;i++){
    v.fromBufferAttribute(a.position,i);
    for(const k of ['x','y','z'])if(abs(v[k])<b[k]+t*.5)v[k]=Math.sign(v[k])*b[k];
    j.copy(v).clamp(lim,b);v.sub(j).normalize();a.normal.setXYZ(i,v.x,v.y,v.z);
    j.addScaledVector(v,t);a.position.setXYZ(i,j.x,j.y,j.z);
   }return g
  });return adicionar(p,g,c,x,y,z,m)
 }
 function tubo(p,c,x,y,z,r,d,eixo=Y,m=tecido,seg=16){
  const o=adicionar(p,geometria('cy'+seg,()=>new T.CylinderGeometry(1,1,1,seg)),c,x,y,z,m);
  o.scale.set(r,d,r);o.quaternion.setFromUnitVectors(Y,eixo);return o
 }
 function haste(p,c,a,b,r,m=tecido,seg=8){
  const ant=V(...a),d=V(...b).sub(ant),t=ant.lerp(V(...b),.5);
  return tubo(p,c,t.x,t.y,t.z,r,d.length(),d.normalize(),m,seg)
 }
 function linha(p,c,pts,r,m=tecido){
  const f=new T.CatmullRomCurve3(pts.map(v=>V(...v)));
  adicionar(p,new T.TubeGeometry(f,pts.length*2,r,6,false),c,0,0,0,m)
 }
 function oval(p,c,x,y,z,w,h,d,m=tecido,n=10){
  const o=adicionar(p,geometria('o'+n,()=>new T.SphereGeometry(1,n,max(4,Math.round(n*.68)))),c,x,y,z,m);
  o.scale.set(w,h,d);return o
 }
 function aro(p,c,x,y,z,r,b,eixo=Z,m=tecido,n=36){
  const g=geometria(['r',r,b,n].join(),()=>new T.TorusGeometry(r,b,5,n));
  const o=adicionar(p,g,c,x,y,z,m);o.quaternion.setFromUnitVectors(Z,eixo);return o
 }

 function forma(c,x,y,z,r0,r1,h,m=tecido,n=14){
  return adicionar(root,geometria(['tr',r0,r1,h,n].join(),()=>new T.CylinderGeometry(r1,r0,h,n)),c,x,y,z,m)
 }
 function disco(c,x,y,z,r,h,m=tecido,n=16){return tubo(root,c,x,y,z,r,h,Y,m,n)}
 function anel(c,x,y,z,r,b,m=tecido,n=22){return aro(root,c,x,y,z,r,b,Y,m,n)}
 function volume(c,x,y,z,w,h,d,r=0,m=tecido){return caixa(root,c,x,y,z,w,h,d,r,m)}
 function curva(c,p,r,m=tecido){linha(root,c,p,r,m)}
 function bolha(c,x,y,z,w,h,d,m=tecido,n=9){return oval(root,c,x,y,z,w,h,d,m,n)}
 // Uma prancha de desenho para os letreiros, o menu de lousa e os selos.
 // O tamanho dos glifos não depende da resolução em que a cidade é vista.
 const identidade=textura(1536,1024,(c,w,h)=>{
  const tom='#fff2d1';
  c.fillStyle=fundo;c.fillRect(0,0,w,h);
  const escrever=(s,x,y,t,f,limite)=>{c.fillStyle=t;c.font=f;c.fillText(s,x,y,limite)};
  const linha=(t,pts,l=7)=>{
   c.strokeStyle=t;c.lineWidth=l;c.beginPath();
   for(let j=0;j<pts.length;j++){const [x,y]=pts[j];if(j)c.lineTo(x,y);else c.moveTo(x,y)}
   c.stroke()
  };
  const bola=(x,y,r,t)=>{c.beginPath();c.arc(x,y,r,0,TAU);c.fillStyle=t;c.fill()};
  function selo(x,y,k){
   c.save();c.translate(x,y);c.scale(k,k);c.lineCap='round';c.lineJoin='round';
   bola(0,0,111,friso);bola(0,0,104,fundo);
   if(i===0){
    bola(43,12,29,friso);bola(43,12,18,fundo);
    bola(-5,11,43,tom);c.fillStyle=fundo;c.fillRect(-54,-36,90,37);
    linha(tom,[[-56,58],[49,58]],8);
    linha(friso,[[-17,-16],[-24,-36],[-16,-53]],8);
    linha(friso,[[10,-19],[17,-38],[10,-64]],8);
   }else if(i===1){
    c.beginPath();c.moveTo(-39,4);c.lineTo(0,75);c.lineTo(39,4);c.closePath();c.fillStyle=tom;c.fill();
    bola(-23,-11,28,'#42dbcb');bola(23,-11,28,friso);bola(0,-46,27,tom)
   }else{
    c.beginPath();c.moveTo(0,72);c.bezierCurveTo(-50,32,-49,-20,0,-41);
    c.bezierCurveTo(49,-20,50,32,0,72);c.closePath();c.strokeStyle=friso;c.lineWidth=9;c.stroke();
    c.beginPath();c.moveTo(0,67);c.quadraticCurveTo(12,8,0,-41);c.strokeStyle=tom;c.lineWidth=5;c.stroke();
    for(const s of S){
     c.beginPath();c.moveTo(0,-43);c.quadraticCurveTo(11*s,-75,45*s,-69);
     c.quadraticCurveTo(39*s,-42,0,-43);c.fillStyle=s>0?friso:tom;c.fill()
    }
   }
   c.restore()
  }
  c.textAlign='center';c.textBaseline='middle';
  c.lineWidth=5;c.strokeStyle=friso;c.strokeRect(12,12,w-24,296);
  selo(164,160,1);
  escrever(marca,876,125,tom,(i===1?'italic ':'')+'bold 159px "'+fonte+'", serif',1160);
  escrever(sub,876,249,friso,'bold 51px Arial',870);
  for(const s of S){
   linha(friso,[[876+s*423,249],[876+s*539,249]],4);
   bola(876+s*551,249,6,friso)
  }
  c.fillStyle='#10242a';c.fillRect(0,320,768,704);
  c.lineWidth=5;c.strokeStyle=friso;c.strokeRect(19,341,730,660);
  escrever(aroma,384,453,friso,'italic bold 93px Georgia',619);
  linha(friso,[[99,537],[669,537]],3);
  for(let j=0;j<3;j++)escrever(menu[j],384,633+118*j,tom,'bold 74px "'+fonte+'", serif',636);
  linha(friso,[[303,942],[461,942]],4);
  selo(1152,672,2.95)
 });
 const marcaGrafica=new T.MeshBasicMaterial({map:identidade,vertexColors:true,toneMapped:false});
 function placa(x,y,z,w,h,zona=0,giro=PI){
  const geo=geometria('placa'+zona,()=>{
   const g=new T.PlaneGeometry(),uv=g.attributes.uv;
   for(let j=0;j<uv.count;j++){
    const u=uv.getX(j),v=uv.getY(j);
    uv.setXY(j,zona?(zona===1?0:.5)+u*.5:u,zona?v*.6875:.6875+v*.3125)
   }
   return g
  });
  const p=adicionar(root,geo,0xffffff,x,y,z,marcaGrafica);p.rotation.y=giro;p.scale.set(w,h,1);return p
 }
 const madeira=new T.MeshPhongMaterial({vertexColors:true,shininess:29,specular:0x655341,
  map:textura(512,128,(c,w,h)=>{
   c.fillStyle='#e4a769';c.fillRect(0,0,w,h);
   for(let k=0;k<104;k++){
    c.strokeStyle=k%4?'rgba(88,27,1,.12)':'rgba(255,239,173,.27)';
    c.lineWidth=.9+.57*sin(41*k);c.beginPath();
    for(let a=0;a<=64;a++){
     const x=a*8,y=k*1.28+2*sin(.012*x+.116*k)+sin(.045*x+.14*k)+1.26*cos(k*81);
     if(a)c.lineTo(x,y);else c.moveTo(x,y)
    }c.stroke()
   }
  })
 });
 // Oclusão de contato e luz difusa das lâmpadas sobre o pano e a areia.
 const mapaSuave=textura(96,96,c=>{
  const a=c.createRadialGradient(48,48,0,48,48,47);
  a.addColorStop(0,'#fff');a.addColorStop(.24,'rgba(255,255,255,.75)');a.addColorStop(.68,'rgba(255,255,255,.21)');a.addColorStop(1,'rgba(255,255,255,0)');
  c.fillStyle=a;c.fillRect(0,0,96,96)
 });
 const sombra=new T.MeshBasicMaterial({vertexColors:true,map:mapaSuave,transparent:true,opacity:.68,depthWrite:false});
 const halo=new T.MeshBasicMaterial({vertexColors:true,map:mapaSuave,transparent:true,blending:T.AdditiveBlending,depthWrite:false,toneMapped:false,side:T.DoubleSide});
 halo.forceSinglePass=true;
 function mancha(x,y,z,w,d,c=0x3b231a){
  const p=adicionar(root,geometria('face',()=>new T.PlaneGeometry()),c,x,y,z,sombra);
  p.scale.set(w,d,1);p.rotation.x=-PI/2
 }
 function brilho(x,y,z,r){
  const p=adicionar(root,geometria('face',()=>new T.PlaneGeometry()),0xffba55,x,y,z,halo);
  p.scale.set(r,r,1)
 }
 mancha(0,.005,.031,3.98,2.335);
 for(const s of S){
  mancha(s*.764,.007,-.59,2.36,1.09);mancha(s*1.19,.009,-.898,.69,.43);
  mancha(s*1.162,.006,.873,1.31,.718)
 }
 // Estrutura de freijó, moldura boleada, ripas verticais e parafusos.
 volume(cor,0,.574,-.662,3.08,.694,.517,.052);
 volume(escuro,0,.266,-.671,3.115,.092,.539,.026);
 for(let k=-16;k<=16;k++){
  const tom=k%2?cor:escuro;
  volume(tom,k*.091,.607,-.926,.088,.592,.032,.007)
 }
 for(const y of [.31,.882]){
  volume(ouro,0,y,-.942,3.016,.021,.015,0,metal);
  for(let k=-7;k<=7;k++)tubo(root,cobre,.2*k,y,-.954,.008,.015,Z,metal,6)
 }
 volume(creme,0,.91,-.68,3.202,.047,.565,.022);
 volume(branco,0,.961,-.68,3.24,.078,.60,.028,madeira);
 volume(ouro,0,.938,-.981,3.162,.017,.012,0,metal);
 volume(ouro,0,.59,-.956,1.624,.398,.037,.018,metal);
 placa(0,.59,-.977,1.588,.357);
 // Rodas raiadas com cubos de latão e pneus de borracha.
 for(const s of S){
  const x=s*1.215;
  tubo(root,ferro,x,.281,-.668,.038,.75,Z,metal);
  for(const z of [-.977,-.349]){
   aro(root,preto,x,.281,z,.249,.032,Z,tecido,32);
   aro(root,ouro,x,.281,z,.226,.015,Z,metal,32);
   aro(root,prata,x,.281,z,.215,.006,Z,metal,32);
   tubo(root,cobre,x,.281,z,.07,.079,Z,metal);
   tubo(root,ouro,x,.281,z,.046,.097,Z,metal,8);
   for(let k=0;k<8;k++){
    const t=k*TAU/8;
    haste(root,ouro,[x,.281,z],[x+.218*cos(t),.281+.218*sin(t),z],.008,metal,6)
   }
  }
  // Prateleiras recuadas deixam a silhueta de quem atende contra o horizonte.
  for(const z of [-.538,1.037]){
   if(z>0)volume(escuro,s*1.462,.493,z,.068,.985,.068);
   volume(0xbdb2a8,s*1.462,1.82,z,.078,1.75,.081,.009,madeira);
   for(const y of [1.09,2.169,2.386])volume(ouro,s*1.462,y,z,.088,.092,.088,.013,metal)
  }
  for(const y of [.169,.632,1.058,1.345]){
   volume(branco,s*1.105,y,.931,.932,.049,.438,.012,madeira);
   volume(ouro,s*1.105,y,.709,.93,.019,.014,0,metal)
  }
  for(const a of [.708,1.49]){
   volume(escuro,s*a,.695,1.085,.057,1.39,.057);
   volume(escuro,s*a,.68,.765,.048,1.357,.049)
  }
  volume(cor,s*1.105,.844,.894,.838,.38,.335,.022);
  volume(ouro,s*1.105,.939,.716,.223,.027,.022,0,metal);
  for(let k=0;k<4;k++){
   const u=s*(.82+.18*k),h=.223+.048*sin(k*5);
   volume(k%2?escuro:cor2,u,.656+h/2,.91,.153,h,.196,.021);
   volume(ouro,u,.656+h,.91,.133,.021,.189,0,metal)
  }
  if(s>0){
   volume(0xc3ae9e,s*1.105,1.868,.961,.808,.821,.07,.025,madeira);
   placa(s*1.105,1.868,.923,.761,.773,1)
  }else{
   volume(0xdfd0af,s*1.101,1.807,1.019,.89,.826,.041,0,madeira);
   volume(branco,s*1.105,1.799,.925,.897,.045,.412,.012,madeira);
   for(let k=0;k<4;k++){
    const u=s*(.816+k*.192);
    forma(k%2?creme:cor,u,1.559,.87,.076,.065,.377);
    disco(ouro,u,1.76,.87,.068,.039,metal);placa(u,1.573,.797,.11,.122,2)
   }
  }
  // Escoras e teto canelado.
  for(const z of [-.538,1.037]){
   haste(root,ouro,[s*1.465,2.192,z],[s*1.467,2.574,.246],.016,metal)
  }
  const z=-.68;
  curva(ouro,[[s*1.534,.771,z-.19],[s*1.727,.806,z-.186],[s*1.734,.808,z+.172],[s*1.533,.772,z+.175]],.019,metal)
 }
 // Lona listrada sobre longarinas, com gomos e acabamento recortado nas pontas.
 const topo=(u,v)=>3.026-.494*abs(v)+.023*sin(PI*u)*sin(PI*abs(v))-.028*sin(PI*abs(v));
 for(let k=0;k<15;k++){
  const x0=-1.80+.24*k,tom=k%2?creme:cor;
  for(const s of S){
   pele(root,tecido,tom,4,7,(u,v)=>[x0+.24*u,topo(u,v),.014+s*1.099*v]);
   const limite=.014+s*1.099;
   pele(root,tecido,tom,8,3,(u,v)=>[x0+.24*u,2.532-v*(.142+.076*sqrt(max(0,1-(2*u-1)**2))),
    limite+s*.022*v*sin(PI*u)]);
   pele(root,tecido,i===1?cor2:ouro,8,1,(u,v)=>[x0+.24*u,2.553-.012*v-.142-.076*sqrt(max(0,1-(2*u-1)**2)),
    limite+s*(.022*sin(PI*u)+.002)])
  }
 }
 for(const z of [-1.073,.014,1.106]){
  tubo(root,castanho,0,z===.014?2.988:2.497,z,.032,3.629,X)
 }
 for(const s of S)for(const z of [-1.073,1.099]){
  haste(root,castanho,[1.772*s,2.487,z],[1.772*s,2.986,.014],.03);
  haste(root,castanho,[1.466*s,2.487,z],[1.466*s,2.986,.014],.026)
 }
 volume(escuro,0,2.659,-1.073,2.307,.512,.077,.038);
 placa(0,2.659,-1.114,2.27,.48);
 // Catenária das lâmpadas. Todos os elementos baixos começam acima da cabeça.
 const nivel=x=>2.362-.194*(1-(x/1.681)**2);
 const fio=[];
 for(let j=-8;j<=8;j++)fio.push([j*.21,nivel(j*.21),-.958]);
 curva(preto,fio,.0065);
 for(let k=-6;k<=6;k++){
  const x=k*.262,y=nivel(x);
  disco(cobre,x,y-.023,-.958,.018,.052,metal,10);
  bolha(branco,x,y-.077,-.958,.038,.049,.038,luz,10);
  brilho(x,y-.08,-1.001,.271)
 }
 for(const s of S){
  haste(root,preto,[s*1.68,nivel(1.68),-.958],[s*1.68,2.496,-1.073],.007);
  haste(root,preto,[s*1.68,2.405,.934],[s*1.68,2.497,1.106],.007);
  curva(preto,[[s*1.68,nivel(1.68),-.958],[s*1.68,2.268,0],[s*1.68,2.405,.934]],.006);
  for(let k=0;k<4;k++){
   const z=-.682+k*.454,y=2.27+.134*z*z;
   disco(cobre,s*1.68,y-.018,z,.019,.055,metal,9);
   bolha(creme,s*1.68,y-.071,z,.036,.048,.036,luz)
  }
 }
 // Embalagens, bebidas, frutas e ingredientes de cada loja.
 function vaso(x,y,z,r,h,tom,leite=false){
  forma(tom,x,y+h/2,z,.735*r,r,h);
  anel(creme,x,y+h,z,r,.004);
  disco(leite?0xe1b17c:cafe,x,y+h-.005,z,r*.935,.004);
  if(leite){
   for(const s of S)bolha(creme,x+s*r*.141,y+h-.002,z,r*.204,.0016,r*.405).rotation.y=-s*.566
  }else placa(x,y+h*.451,z-r*.934,r*1.03,r*.965,2)
 }
 function garrafa(x,y,z,c,r=.046){
  disco(c,x,y+.069,z,r,.138);
  forma(c,x,y+.157,z,r,.019,.038);
  disco(c,x,y+.195,z,.019,.041);
  disco(ouro,x,y+.224,z,.021,.019,metal);
  disco(creme,x,y+.073,z,r+.0025,.067);
  disco(cor,x,y+.046,z,r+.003,.012)
 }
 for(const s of S)for(let j=0;j<6;j++){
  const x=s*(.778+j*.13);
  if(s>0){
   const c=[cor2,verde,cor,creme,verde,cor2][j];garrafa(x,1.083,.854,c,.041)
  }else{
   const r=.057;
   disco(j%2?cor:creme,x,1.19,.883,r,.216);
   disco(ouro,x,1.305,.883,r+.002,.024,metal,10);
   placa(x,1.204,.824,.084,.088,2)
  }
 }
 function fruta(x,y,z,c){
  bolha(c,x,y,z,.055,.058,.052);
  bolha(verde,x+.017,y+.055,z,.025,.007,.013).rotation.z=.35
 }
 for(let k=0;k<3;k++){
  const x=-.811-k*.295,z=.911;
  if(i===0){
   // Pacotes de café com a dobra superior presa por uma tira de cobre.
   const h=k===1?.302:.251;
   volume(k===1?escuro:0xddad75,x,1.822+h/2,z,.241,h,.168,.027);
   volume(ouro,x,1.819+h,z,.247,.023,.132,.01,metal);
   placa(x,1.807+h/2,.823,.142,.139,2)
  }else if(i===1){
   for(const s of S){
    const u=x+.076*s;
    disco(k===0?creme:cor2,u,1.885,z,.074,.127);
    for(let a=0;a<3;a++)fruta(u+.045*sin(TAU*a/3),1.96+.02*(a%2),z+.03*cos(TAU*a/3),[0xf8a119,morango,0x8cc44e][k])
   }
  }else{
   // Caixas de bombons com fita e laço de cetim.
   for(let j=0;j<(k===1?3:2);j++){
    const y=1.871+j*.098;
    volume(j===1?creme:cor,x,y,z,.267,.094,.173,.009);
    volume(ouro,x,y,z,.033,.097,.18,0,metal);
    volume(ouro,x,y,z,.268,.018,.18,0,metal)
   }
   for(const s of S)aro(root,ouro,x+s*.037,k===1?2.139:2.041,z,.037,.008,Z,metal,14)
  }
 }
 function prato(x,z,tam,y=1.013){
  disco(creme,x,y,z,tam,.017);anel(ouro,x,y+.002,z,tam,.004,metal);
  mancha(x,1.002,z,tam*2.47,tam*2.47)
 }
 function folha(x,y,z,tom,a,d){
  bolha(tom,x,y,z,.017,.097,.036).rotation.set(a,d,.73*sin(d));
 }
 for(const s of S){
  const x=1.383*s,z=-.478;
  forma(i===1?cor2:creme,x,1.073,z,.063,.082,.146);
  anel(ouro,x,1.145,z,.081,.006,metal);
  for(let k=0;k<9;k++){
   const a=k*TAU/9;
   folha(x+.051*cos(a),1.202+.026*sin(7*k),z+.039*sin(a),k%2?0x40855b:0x92bb62,.765*cos(a),a)
  }
 }
 let vapor;
 if(i===0){
  // Grupo duplo de espresso, torneira de vapor, moagem e serviço.
  const x=.972,z=-.652;
  volume(preto,x,1.024,z,.556,.047,.394,.018);
  volume(prata,x,1.068,z,.565,.057,.398,.027,metal);
  for(let k=-7;k<=7;k++)volume(ferro,x+k*.031,1.099,z-.073,.012,.007,.189);
  volume(escuro,x,1.281,-.542,.554,.396,.146,.043);
  volume(cor,x,1.438,z,.591,.222,.395,.054,metal);
  volume(cobre,x,1.364,z-.193,.534,.021,.028,.007,metal);
  volume(prata,x,1.551,z,.539,.024,.339,.011,metal);
  for(const s of S){
   const u=x+s*.135;
   disco(prata,u,1.301,-.744,.061,.061,metal);
   disco(preto,u,1.272,-.744,.049,.023);
   tubo(root,prata,u,1.417,-.852,.043,.022,Z,metal);
   tubo(root,creme,u,1.417,-.866,.035,.007,Z);
   haste(root,preto,[u,1.417,-.871],[u+.013*s,1.441,-.871],.0027);
   disco(cobre,u,1.237,-.744,.009,.042,metal);
   vaso(u,1.104,-.744,.056,.087,creme,true);
   disco(creme,u,1.594,-.691,.051,.063);
   aro(root,creme,u+.053,1.595,-.69,.025,.006,Z,tecido,14)
  }
  for(const s of S)tubo(root,preto,x+s*.041,1.445,-.852,.017,.031,Z);
  placa(x,1.413,-.874,.055,.056,2);
  curva(ouro,[[1.226,1.348,-.738],[1.277,1.276,-.828],[1.297,1.223,-.828],[1.295,1.139,-.789]],.008,metal);
  // Moedor e copos de viagem.
  volume(preto,1.435,1.038,-.794,.182,.069,.191,.026);
  disco(cor,1.435,1.215,-.776,.075,.297,metal);
  forma(0xbadbe1,1.435,1.452,-.776,.054,.111,.193,vidro);
  forma(cafe,1.435,1.413,-.776,.05,.082,.094);
  for(let k=0;k<17;k++)bolha(bordo,1.435+.061*cos(k*2.4),1.463+.019*sin(k*11),-.776+.037*sin(k*2.4),.014,.011,.021);
  disco(ouro,1.435,1.552,-.776,.113,.022,metal);
  for(let k=0;k<3;k++){
   const u=-1.198+k*.182;
   vaso(u,1,-.522,.071,.163,k===1?cor:creme);
   disco(escuro,u,1.173,-.522,.075,.022);
  }
  function folhado(u,v,g){
   const pts=Array.from({length:7},(_,k)=>{
    const a=(k-3)*.424;return [u+.098*sin(a),g,v+.075*cos(a)]
   });
   curva(0xb46024,pts,.035);
   for(let k=0;k<7;k++){
    const p=pts[k],r=.054-.006*abs(3-k);
    bolha(k%2?0xe18b35:0xf5b25e,p[0],g+.008,p[2],.028,r*.815,r).rotation.y=(k-3)*.424
   }
  }
  for(const x of [-1.35,-1.063,-.788]){
   prato(x,-.805,.125);
   if(x<-1)folhado(x,-.849,1.06);
   else{
    vaso(x,1.019,-.805,.082,.095,creme,true);
    aro(root,creme,x+.081,1.062,-.805,.029,.007,Z,tecido,16)
   }
  }
  vapor=new T.Group();vapor.name='Aroma do café';vapor.position.set(-.788,1.118,-.805);root.add(vapor);
  const nevoa=new T.MeshBasicMaterial({map:mapaSuave,vertexColors:true,transparent:true,depthWrite:false,opacity:.19,side:T.DoubleSide});
  nevoa.forceSinglePass=true;
  for(let j=-1;j<=1;j++){
   const p=adicionar(vapor,geometria('face',()=>new T.PlaneGeometry()),0xffebcf,.027*j,.097-.021*abs(j),0,nevoa);
   p.scale.set(.042,.187-.042*abs(j),1);p.rotation.z=-.11*j
  }
 }
 if(i===1){
  // Cuba refrigerada com vitrine inclinada e sorvetes em seis sabores.
  const x=1.102;
  volume(escuro,x,1.089,-.701,.861,.164,.476,.038);
  volume(ouro,x,1.138,-.936,.832,.024,.023,.009,metal);
  volume(prata,x,1.168,-.703,.847,.044,.463,.018,metal);
  for(let j=0;j<6;j++){
   const u=x+(j%3-1)*.267,z=-.806+.204*(j>2);
   const c=[0xff8d9e,0xb6de88,0xf9c764,creme,0xb77651,0xfe5d78][j];
   volume(ferro,u,1.193,z,.247,.052,.18,.024,metal);
   for(let k=-1;k<=1;k++)bolha(c,u+.068*k,1.231+.008*cos(j+k),z,.052,.053,.086);
   for(let k=-1;k<=1;k++)bolha(j%2?cafe:creme,u+.04*k,1.278,z+.03*cos(j+k),.007,.008,.01)
  }
  for(const s of S){
   const u=x+s*.419;
   curva(prata,[[u,1.16,-.925],[u,1.34,-.894],[u,1.435,-.798],[u,1.452,-.534]],.011,metal);
   volume(0xb5f7ff,u,1.309,-.707,.007,.218,.355,0,vidro);
  }
  volume(0xd2f9ff,x,1.311,-.877,.835,.251,.006,0,vidro).rotation.x=.369;
  volume(0xdbf9fa,x,1.441,-.665,.829,.007,.283,0,vidro).rotation.x=-.073;
  for(const z of [-.817,-.538])tubo(root,prata,x,z<-.7?1.427:1.45,z,.009,.844,X,metal);
  // Barra de casquinhas e milk-shakes com canudos listrados.
  volume(cor2,-1.097,1.034,-.774,.811,.064,.295,.021);
  for(const s of S)disco(ouro,-1.095+.343*s,1.113,-.774,.013,.149,metal);
  volume(ouro,-1.097,1.182,-.774,.817,.019,.146,.009,metal);
  for(let j=0;j<4;j++){
   const u=-1.39+j*.201,z=-.774;
   forma(0xe1a149,u,1.212,z,.006,.079,.271);
   anel(0xffcb7f,u,1.345,z,.076,.006);
   for(let k=0;k<10;k++){
    const a=TAU*k/10;
    for(const s of S)curva(0xb87242,Array.from({length:5},(_,n)=>{
     const t=n/4,r=.006+.074*t;
     return [u+r*cos(a+s*t*2),1.078+.265*t,z+r*sin(a+s*t*2)]
    }),.0018)
   }
   bolha([0xff9394,creme,0x93d9a8,0xf8b444][j],u,1.384,z,.079,.078,.079,tecido,12);
   for(let k=0;k<6;k++)bolha([cor2,cor,creme][k%3],u+.045*cos(k*2.38),1.446,z+.039*sin(k*2.38),.009,.006,.005);
   bolha(morango,u,1.466,z,.021,.021,.021)
  }
  for(let k=0;k<3;k++){
   const u=-1.197+k*.187,z=-.514;
   forma(k===1?cor2:creme,u,1.136,z,.053,.084,.267);
   anel(prata,u,1.268,z,.081,.004,metal);
   for(let j=0;j<5;j++)bolha(creme,u,1.278+j*.017,z,.073-.009*j,.023,.071-.009*j);
   tubo(root,cor2,u+.02,1.372,z,.009,.227,Y).rotation.z=-.086;
   for(let j=0;j<4;j++)disco(creme,u+.02+j*.003,1.393+j*.024,z,.01,.008)
  }
 }
 if(i===2){
  // Cascata de chocolate com taça coletora, três coroas e filetes.
  const x=1.302,z=-.727;
  disco(cobre,x,1.076,z,.189,.152,metal,24);
  anel(ouro,x,1.027,z,.19,.011,metal);
  placa(x,1.083,z-.191,.107,.103,2);
  forma(ouro,x,1.164,z,.162,.235,.047,metal,30);
  anel(ouro,x,1.184,z,.231,.011,metal,32);
  disco(bordo,x,1.188,z,.211,.023,tecido,24);
  disco(ouro,x,1.338,z,.041,.353,metal);
  for(let j=0;j<3;j++){
   const y=1.271+.105*j,r=.151-.036*j;
   forma(cafe,x,y,z,r,r*.58,.06);
   anel(bordo,x,y-.029,z,r-.005,.011,tecido);
   for(let k=0;k<12;k++){
    const a=TAU*k/12+j;
    const l=j===0?.047:.054;
    forma(amargo,x+(r-.005)*cos(a),y-.028-l/2,z+(r-.005)*sin(a),.011,.021,l)
   }
  }
  bolha(bordo,x,1.512,z,.066,.041,.066);
  // Bombons artesanais em bandeja de madeira e tabletes dourados ao fundo.
  volume(branco,-1.098,1.047,-.787,.829,.084,.331,.033,madeira);
  volume(escuro,-1.098,1.092,-.787,.802,.023,.302,.009);
  for(let k=0;k<15;k++){
   const u=-1.391+.146*(k%5),v=-.887+.098*Math.floor(k/5);
   forma(ouro,u,1.118,v,.036,.043,.039,tecido,10);
   bolha([amargo,cobre,creme,bordo,cafe][k%5],u,1.149,v,.044,.041,.044);
   if(k%2)anel(creme,u,1.183,v,.019,.003,tecido,12);
   else for(let a=-1;a<2;a++)bolha(cobre,u+.018*a,1.187,v,.007,.005,.006)
  }
  for(let j=0;j<3;j++){
   const u=-1.201+j*.19,v=-.517;
   volume(cafe,u,1.188,v,.17,.362,.055,.012);
   for(let l=0;l<3;l++)for(let a=0;a<3;a++)volume(bordo,u+(a-1)*.054,1.219+l*.056,v-.029,.049,.051,.019,.008);
   volume([cor,escuro,ouro][j],u,1.107,v,.19,.208,.09,.012);
   placa(u,1.105,v-.049,.132,.133,2)
  }
  for(let j=0;j<2;j++){
   const u=.8,z=-.768+j*.214;
   prato(u,z,.098);vaso(u,1.022,z,.068,.11,creme,true);
   for(let k=0;k<5;k++)bolha(amargo,u+.034*sin(k*2),1.139,z+.031*cos(k*2),.008,.007,.009)
  }
 }
 fechar();
 const vencedor=new T.Color(0x92ffe0),comum=new T.Color(0xffe6ad);
 let anterior=null;
 function animar(t,noite,ganhou){
  if(anterior!==!!noite){
   anterior=!!noite;
   metal.envMap=vidro.envMap=noite?noct:dia;
   for(const m of [metal,tecido,madeira])m.color.setRGB(noite?1.58:1,noite?1.317:1,noite?1.075:1);
   marcaGrafica.color.setScalar(noite?.918:1);sombra.opacity=noite?.511:.624
  }
  const ondulacao=.5+.5*sin(t*1.86+i);
  if(vapor)vapor.rotation.z=.13*sin(t*1.42);
  luz.color.copy(ganhou?vencedor:comum).multiplyScalar((noite?1.22:1)+ondulacao*.072);
  halo.color.setHex(ganhou?0x73ffed:0xffedd9);
  halo.opacity=(noite?.555:.204)+ondulacao*.073;
 }
 animar(0,false,false);
 return {root,animar}
};
