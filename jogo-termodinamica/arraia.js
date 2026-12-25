'use strict';
// Arraia 660 • superesportiva da Orla. Metros, frente −Z. Os conjuntos de
// direção e rodagem têm referenciais próprios, sem dependência da cena.
function criarArraia(){
 const {sin,cos,min,max,abs,PI}=Math,TAU=PI*2,S=[-1,1],V=(...a)=>new T.Vector3(...a);
 const X=V(1,0,0),Y=V(0,1,0),Z=V(0,0,1),raio=.317;
 const branco=0xffffff,creme=0xffedc9,agua=0x22d6cb,coral=0xff3826;
 const preto=0x090e14,grafite=0x242c36,aco=0x87919b,prata=0xd4dce1,ouro=0xc08738,cobre=0x744123;
 const root=new T.Group();root.name='Arraia 660';
 const reflexos=[],lotes=new Map(),formas=new Map();
 const dia=typeof envMap==='undefined'?null:envMap,escuro=typeof envNoite==='undefined'?dia:envNoite;
 function grupo(p,n,x=0,y=0,z=0){
  const g=new T.Group();g.name=n;g.position.set(x,y,z);p.add(g);return g
 }
 function verniz(k,b,params={}){
  const m=new T.MeshPhongMaterial({vertexColors:true,side:T.DoubleSide,envMap:dia,reflectivity:k,
   combine:T.MixOperation,shininess:b,specular:0x9cafbb,...params});
  m.forceSinglePass=true;
  m.customProgramCacheKey=()=>'mare-de-sol';
  m.onBeforeCompile=s=>{
   const f='(reflectivity+.34*pow(1.-clamp(abs(dot(normal,normalize(vViewPosition))),0.,1.),3.5))';
   s.fragmentShader=s.fragmentShader.replace('#include <envmap_fragment>',T.ShaderChunk.envmap_fragment.replaceAll('reflectivity',f));
  };
  reflexos.push(m);return m
 }

 const tinta=verniz(.105,138,{color:coral}),metal=verniz(.293,95);
 const tecido=new T.MeshPhongMaterial({vertexColors:true,side:T.DoubleSide,shininess:22,specular:0x303338});
 const vidro=verniz(.25,116,{transparent:true,opacity:.46,depthWrite:false});
 const luz=new T.MeshBasicMaterial({vertexColors:true,side:T.DoubleSide,toneMapped:false});
 const farol=luz.clone(),freios=luz.clone(),setas=[luz.clone(),luz.clone()];
 const chassis=grupo(root,'Quadro'),frente=grupo(root,'Direção',0,raio,-.72);
 const garfo=grupo(frente,'Mesa',0,-raio,.72),dianteira=grupo(frente,'Dianteira'),traseira=grupo(root,'Traseira',0,raio,.72);
 const eixo=V(0,1,.267/.718).normalize();
 const punhos=[V(),V()],origens=S.map(s=>V(.34*s,1.035,-.35));
 const definirCor=hex=>tinta.color.setHex(hex);
 function textura(w,h,f){
  const cv=document.createElement('canvas');cv.width=w;cv.height=h;
  f(cv.getContext('2d'),w,h);
  const t=new T.CanvasTexture(cv);t.colorSpace=T.SRGBColorSpace;t.anisotropy=4;return t
 }
 function geometria(k,f){
  if(!formas.has(k))formas.set(k,f());
  return formas.get(k);
 }
 // Um lote por material e conjunto articulado. Conserva as coordenadas
 // das estampas e mantém o material da pintura separado das ferragens.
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
   mesh.castShadow=!m.isMeshBasicMaterial&&!m.transparent;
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
  const g=geometria(['r',r,b,n].join(),()=>new T.TorusGeometry(r,b,6,n));
  const o=adicionar(p,g,c,x,y,z,m);o.quaternion.setFromUnitVectors(Z,eixo);return o
 }
 function adesivo(p,m,x,y,z,w,h,ry=0,rx=0){
  const o=adicionar(p,geometria('face',()=>new T.PlaneGeometry()),0xffffff,x,y,z,m);
  o.scale.set(w,h,1);o.rotation.set(rx,ry,0,'YXZ');return o
 }
 const aceso=map=>new T.MeshBasicMaterial({map,vertexColors:true,side:T.DoubleSide,toneMapped:false});

 // Seções transversais [z, piso, cume, meia largura, deslocamento lateral].
 // A parametrização da seção também ancora os grafismos no verniz.
 const curvar=(v,b)=>Math.sign(v)*Math.pow(abs(v),b);
 function casulo(p,m,c,perfil,potencia=.77,segmentos=32){
  const n=perfil.length-1;
  const forma=(u,angulo,esp=0)=>{
   const a=u*n,j=min(n-1,Math.floor(a)),t=a-j;
   function cubica(i){
    const b=perfil[j][i]||0,c=perfil[j+1][i]||0,A=perfil[max(0,j-1)][i]||0,D=perfil[min(n,j+2)][i]||0;
    return b+.5*t*(c-A+t*(2*A-5*b+4*c-D+t*(3*(b-c)+D-A)))
   }
   const baixo=cubica(1),alto=cubica(2);
   return [cubica(4)+(cubica(3)+esp)*curvar(sin(angulo),potencia),
    (baixo+alto)*.5+((alto-baixo)*.5+esp)*curvar(cos(angulo),potencia),cubica(0)]
  };
  pele(p,m,c,n*4,segmentos,(u,v)=>forma(u,(v-.5)*TAU));
  for(const u of [0,1])pele(p,m,c,segmentos,1,(v,k)=>{
   const a=forma(u,(v-.5)*TAU),b=forma(u,(v-1)*TAU);
   return k?a:a.map((x,i)=>(x+b[i])*.5)
  });
  return (c,u0,u1,a,b,largura,lados=S)=>{
   for(const s of lados)pele(p,metal,c,20,2,(u,v)=>
    forma(u0+(u1-u0)*u,s*(a+(b-a)*u+largura*v*(.09+.91*sin(PI*u)**.63)),.0023))
  }
 }
 // Rodagem com seção abaulada, sulcos em V, rodas em Y e discos flutuantes.
 for(const [roda,f] of [[dianteira,true],[traseira,false]]){
  const w=f?.063:.098,disco=f?.154:.116;
  const pneu=(a,t,r=0)=>{
   const R=.217+(.1+r)*curvar(cos(t),f?.84:.717);
   return [w*curvar(sin(t),.94),R*cos(a),R*sin(a)]
  };
  // Cada sulco é rebaixado no perfil, com paredes e fundo próprios.
  // As faixas da banda que tocam o asfalto conservam o raio nominal.
  const borracha=0x191e25;
  pele(roda,tecido,borracha,96,2,(a,t)=>pneu(a*TAU,(t-.5)*.132));
  for(const s of S){
   for(let k=0;k<24;k++){
    const setor=TAU/24;
    const sulco=(u,t,parte)=>{
     const a=k*setor-.193*t+.024*sin(t*PI),d=.014*(1-.61*t),b=.004*min(1,t*10,(1-t)*10);
     const fase=[0,.12*d,.88*d,d,setor];
     const r=parte===3?0:parte===0?u:parte===1?1:1-u;
     return pneu(a+fase[parte]+u*(fase[parte+1]-fase[parte]),s*(.066+.982*t),-b*r)
    };
    for(let j=0;j<4;j++)pele(roda,tecido,j===3?borracha:0x06090c,j===3?4:1,10,(u,t)=>sulco(u,t,j));
    pele(roda,tecido,borracha,4,5,(u,v)=>pneu((k+u)*setor-.193,s*(1.048+(PI/2-1.048)*v)));
   }
   aro(roda,0x292e33,s*w*.948,0,0,.247,.0015,X,tecido,44);
   aro(roda,grafite,s*w*.91,0,0,.213,.011,X,metal,44);
   aro(roda,agua,s*w*1.016,0,0,.21,.0027,X,luz,44);
  }
  pele(roda,metal,preto,48,2,(u,v)=>[(v-.5)*1.84*w,.214*cos(TAU*u),.214*sin(TAU*u)]);
  tubo(roda,grafite,0,0,0,.046,f?.159:.225,X,metal,22);
  for(let j=0;j<6;j++){
   const a=j*TAU/6,pt=(r,b)=>[0,r*cos(b),r*sin(b)];
   haste(roda,aco,pt(.032,a),pt(.127,a+.149),.015,metal);
   for(const s of S)haste(roda,grafite,pt(.115,a+.13),pt(.214,a+.18+s*.134),.0103,metal);
  }
  for(const s of f?S:[1]){
   const x=s*(f?.082:.111);
   const cara=(t,u)=>[x,(disco-u*.038)*cos(t),(disco-u*.038)*sin(t)];
   pele(roda,metal,prata,56,1,(u,t)=>cara(u*TAU,t));
   aro(roda,aco,x,0,0,disco-.002,.0029,X,metal,44);
   for(let j=0;j<8;j++){
    const a=j*TAU/8;
    haste(roda,grafite,[x,.032*cos(a),.032*sin(a)],cara(a+.19,.83),.0103,metal);
    tubo(roda,ouro,...cara(a+.19,.88),.008,.009,X,metal,7);
    for(let i=0;i<6;i++){
     const [_,y,z]=cara(a+i*TAU/48,.21+(i%3)*.203);
     pele(roda,tecido,preto,6,1,(u,v)=>[x+s*.0009,y+.0034*v*cos(u*TAU),z+.0034*v*sin(u*TAU)]);
    }
   }
   const p=f?garfo:chassis,y=.391,z=f?-.614:.798;
   caixa(p,ouro,s*(abs(x)+.019),y,z,.057,.136,.056,.021,metal).rotation.x=f?-.59:-.75;
   for(const i of S)tubo(p,cobre,s*(abs(x)+.042),y+.027*i,z-.018*i,.015,.012,X,metal);
   linha(p,preto,[[x,y,z],[x,y+.086,z+.016],f?[x,.61,-.585]:[x,.488,.629],f?[x,.88,-.481]:[x,.58,.31]],.005);
  }
 }
 // Garfo invertido e para-lama. As pernas, as pinças e o eixo acompanham o guidão.
 for(const s of S){
  const x=s*.112;
  for(const [y,h,r,c] of [[.369,.093,.032,grafite],[.543,.278,.022,prata],[.812,.359,.03,ouro],
     [.634,.028,.034,preto],[.916,.049,.034,grafite],[1.003,.047,.037,grafite],[1.032,.012,.027,ouro]]){
   tubo(garfo,c,x,y,-.72+(y-raio)*.267/.718,r,h,eixo,metal,20)
  }
  tubo(garfo,aco,x,.317,-.72,.041,.069,X,metal);
  tubo(garfo,preto,x+s*.036,.317,-.72,.024,.007,X,metal,6);
  haste(garfo,preto,[x,.374,-.705],[x*.88,.645,-.681],.018);
 }
 for(const y of [.912,1.008])caixa(garfo,grafite,0,y,-.72+(y-raio)*.267/.718,.276,.033,.078,.014,metal);
 function paralama(p,z,r,w,ini,fim,m,c){
  const ponto=(u,v,d=0)=>{
   const a=ini+(fim-ini)*u,b=(v-.5)*2.55,R=r-w*.65*(1-cos(b))+d;
   return [w*sin(b),.317+R*cos(a),z+R*sin(a)]
  };
  pele(p,m,c,20,12,ponto);
  for(const l of [0,1])pele(p,tecido,preto,20,1,(u,v)=>ponto(u,l,-v*.013));
  pele(p,metal,agua,20,1,(u,v)=>ponto(u,.46+.08*v,.0017))
 }
 paralama(garfo,-.72,.354,.092,-.792,1.089,tinta,branco);
 paralama(chassis,.72,.358,.127,-1.094,-.09,tecido,grafite);
 // Balança, articulações, mola e transmissão final.
 for(const s of S){
  const x=s*.139;
  haste(chassis,grafite,[x,.431,.134],[x,.326,.725],.045,metal);
  haste(chassis,aco,[x,.492,.148],[x,.356,.606],.023,metal);
  caixa(chassis,grafite,x,.316,.713,.061,.077,.128,.028,metal);
  tubo(chassis,prata,s*.175,.317,.72,.026,.018,X,metal,6);
  tubo(chassis,preto,s*.185,.317,.72,.014,.008,X);
 }
 const molaA=V(0,.439,.328),molaB=V(0,.756,.129),un=molaB.clone().sub(molaA).normalize();
 haste(chassis,prata,molaA.toArray(),molaB.toArray(),.025,metal);
 const mola=[];
 for(let j=0;j<=88;j++){
  const t=j/88,a=15*PI*t;
  mola.push(molaA.clone().lerp(molaB,t).addScaledVector(X,.048*cos(a)).addScaledVector(V(0,-un.z,un.y),.048*sin(a)).toArray())
 }
 linha(chassis,0xffb31a,mola,.0088,metal);
 for(const [x,y,z,r,p] of [[-.115,0,0,.113,traseira],[-.115,.392,.104,.055,chassis]]){
  tubo(p,aco,x,y,z,r-.006,.01,X,metal,32);
  aro(p,ouro,x,y,z,r-.006,.007,X,metal,32);
  for(let j=0;j<8;j++)tubo(p,preto,x-.006,y+.69*r*cos(j*PI/4),z+.69*r*sin(j*PI/4),r*.119,.004,X,tecido,8);
 }
 for(const s of S){
  const a=[-.115,.392+s*.055,.104],b=[-.115,.317+s*.113,.72];
  haste(chassis,preto,a,b,.009);
  for(let j=0;j<=32;j++){
   const t=j/32;
   elo(a[1]*(1-t)+b[1]*t,a[2]*(1-t)+b[2]*t)
  }
 }
 function elo(y,z){tubo(chassis,ouro,-.121,y,z,.0058,.013,X,metal,6)}
 for(let j=0;j<18;j++){
  const a=PI*j/18;elo(.317+.113*cos(a),.72+.113*sin(a))
 }
 // Bloco motor, carcaças, nervuras e coletores em titânio.
 caixa(chassis,grafite,0,.474,-.032,.291,.338,.367,.064,metal);
 caixa(chassis,preto,0,.67,-.159,.301,.231,.21,.049,metal).rotation.x=-.297;
 for(const s of S){
  const x=.151*s;
  for(const [y,z,r,c,d] of [[.463,-.01,.124,preto,.04],[.463,-.01,.11,cobre,.054],
    [.463,-.01,.068,grafite,.064],[.522,.103,.059,grafite,.046],[.392,.103,.057,cobre,.038]]){
   tubo(chassis,c,x,y,z,r,d,X,metal,26)
  }
  aro(chassis,aco,s*.186,.463,-.01,.062,.004,X,metal,26);
  for(let j=0;j<10;j++)tubo(chassis,prata,s*.183,.463+.097*cos(j*PI/5),-.01+.097*sin(j*PI/5),.006,.01,X,metal,6);
  for(let j=0;j<6;j++)caixa(chassis,aco,x,.591+j*.024,-.124-j*.01,.02,.011,.133,.004,metal);
  // Quadro treliçado e suportes recuados.
  const a=[s*.122,.88,-.398],b=[s*.159,.491,.141],c=[s*.106,.742,.138];
  haste(chassis,grafite,a,b,.032,metal);
  haste(chassis,grafite,a,c,.027,metal);
  haste(chassis,cobre,b,c,.024,metal);
  haste(chassis,aco,[s*.169,.494,.137],[s*.194,.335,.114],.021,metal);
  haste(chassis,aco,[s*.19,.34,.114],[s*.143,.431,.208],.013,metal);
  tubo(chassis,grafite,s*.223,.333,.114,.017,.086,X,metal);
  for(let j=0;j<6;j++)tubo(chassis,prata,s*(.195+.012*j),.333,.114,.018,.004,X,metal,10);
  tubo(chassis,aco,s*.182,.491,.143,.026,.016,X,metal,6);
  haste(chassis,aco,[s*.194,.334,.114],[s*.196,.303,-.053],.008,metal);
  tubo(chassis,preto,s*.221,.306,-.053,.011,.066,X);
  haste(chassis,preto,[s*.119,.585,.141],[s*.076,.847,.611],.019,metal);
  haste(chassis,preto,[s*.084,.735,.206],[s*.063,.825,.542],.014,metal);
 }
 for(const x of [-.09,0,.09]){
  linha(chassis,0xcaa983,[[x,.59,-.262],[x,.484,-.325],[x,.254,-.245],[x*.66,.201,.117],[.131,.235,.306]],.028,metal)
 }
 const escape=V(.043,.514,.857).normalize();
 for(const [t,r,h,c] of [[.326,.058,.17,aco],[.553,.083,.376,grafite],[.394,.085,.034,prata],[.693,.087,.026,prata],[.745,.072,.051,aco],[.776,.055,.034,preto],[.794,.046,.002,0x020304]]){
  tubo(chassis,c,.175+t*.043,.087+t*.514,.087+t*.857,r,h,escape,metal,22)
 }
 haste(chassis,aco,[.188,.381,.493],[.155,.599,.253],.012,metal);
 // Cárter aerodinâmico, radiador, tanque com reentrância para os joelhos.
 const quilha=casulo(chassis,tinta,branco,[
  [-.378,.217,.341,.081],[-.318,.167,.48,.166],[-.106,.15,.33,.195],[.114,.158,.278,.157],[.254,.194,.228,.086]
 ]);
 quilha(creme,.05,.97,1.429,.704,.422);
 quilha(agua,.074,.813,1.84,1.25,.28);
 caixa(chassis,preto,0,.541,-.333,.332,.293,.042,.019,metal).rotation.x=-.231;
 for(let j=0;j<13;j++)caixa(chassis,aco,0,.43+.018*j,-.33-j*.0043,.315,.005,.009);
 const tanque=casulo(chassis,tinta,branco,[
  [-.458,.803,.851,.049],[-.386,.753,.954,.132],[-.286,.739,1.011,.169],[-.199,.729,1.014,.17],
  [-.106,.72,.961,.151],[-.028,.725,.857,.12],[.049,.759,.802,.088]
 ],.804);
 tanque(creme,.087,.949,.571,1.906,.294);
 tanque(agua,.132,.842,.904,2.014,.142);
 tubo(chassis,grafite,0,1.014,-.24,.056,.011,Y,metal,28);
 tubo(chassis,prata,0,1.021,-.24,.048,.006,Y,metal,28);
 tubo(chassis,grafite,0,1.026,-.24,.033,.005,Y,metal,20);
 caixa(chassis,prata,0,1.03,-.24,.019,.004,.033);
 for(let j=0;j<6;j++)tubo(chassis,preto,.04*sin(j*PI/3),1.026,-.24+.04*cos(j*PI/3),.0038,.004,Y,metal,6);
 const faixa=aceso(textura(512,126,(c,w,h)=>{
  c.fillStyle='#07151b';c.fillRect(0,0,w,h);c.font='italic 900 87px Arial';c.fillStyle='#ffefcf';
  c.fillText('ARRAIA',20,95,288);c.fillStyle='#30efdc';c.fillText('660',331,95,162)
 }));
 // Painéis laterais se abrem atrás da roda e deixam as janelas de ventilação visíveis.
 for(const s of S){
  const costado=casulo(chassis,tinta,branco,[
   [-.71,.747,.846,.032,s*.174],[-.595,.659,.904,.052,s*.188],[-.432,.574,.901,.059,s*.193],
   [-.267,.601,.841,.064,s*.162],[-.094,.732,.792,.025,s*.136]
  ],.719,20);
  costado(creme,.017,.98,1.123,1.851,.324,[s]);
  costado(agua,.02,.91,1.553,2.103,.302,[s]);
  casulo(chassis,tinta,branco,[
   [-.459,.535,.721,.022,s*.18],[-.383,.342,.682,.047,s*.181],[-.314,.273,.651,.044,s*.162],
   [-.201,.23,.459,.032,s*.152],[-.068,.246,.31,.015,s*.164]
  ],.68,18)(agua,.066,.939,.71,1.512,.497,[s]);
  for(let j=0;j<3;j++)linha(chassis,grafite,[[s*.201,.718-j*.069,-.387],[s*.206,.657-j*.069,-.292],
    [s*.162,.634-j*.062,-.193]],.019,metal);
  caixa(chassis,preto,.244*s,.74,-.436,.023,.067,.226,.011).rotation.z=.104*s;
  adesivo(chassis,faixa,.256*s,.74,-.436,.221,.056,PI/2*s,.104);
  linha(chassis,preto,[[s*.21,.665,-.439],[s*.27,.69,-.572],[s*.306,.712,-.686],[s*.266,.733,-.717]],.012,metal);
  linha(chassis,agua,[[s*.23,.681,-.571],[s*.29,.703,-.629],[s*.306,.712,-.686]],.006,metal);
 }
 // Nariz, entradas de ar e faróis em arco.
 const bico=casulo(chassis,tinta,branco,[
  [-.971,.793,.818,.034],[-.925,.755,.876,.139],[-.852,.731,.955,.206],
  [-.742,.728,1.005,.23],[-.62,.789,1.012,.205],[-.536,.846,.922,.137]
 ],.736,28);
 bico(creme,.008,.917,.348,.977,.215);
 bico(agua,.029,.68,.592,1.112,.134);
 caixa(chassis,preto,0,.801,-.946,.136,.066,.04,.019,metal);
 for(const s of S){
  const olho=[[.05,.811,-.958],[.112,.826,-.943],[.166,.855,-.911],[.202,.898,-.842]];
  linha(chassis,preto,olho.map(([x,y,z])=>[s*x,y,z]),.027,metal);
  linha(chassis,0xcafaff,olho.map(([x,y,z])=>[s*x,y+.006,z-.022]),.0086,farol);
  tubo(chassis,aco,s*.13,.809,-.943,.021,.021,Z,metal);
  tubo(chassis,0xdaeeff,s*.13,.809,-.955,.015,.004,Z,farol);
  linha(chassis,preto,[[s*.04,.771,-.954],[s*.11,.741,-.915],[s*.196,.748,-.838],[s*.251,.795,-.738]],.016);
  linha(chassis,creme,[[s*.04,.765,-.969],[s*.11,.739,-.931],[s*.196,.746,-.853],[s*.251,.794,-.749]],.005,metal)
 }
 // Bolha fumê, aros e retrovisores nas carenagens fixas.
 function bolha(u,v){
  const l=2*u-1,w=.15+.048*sin(PI*v);
  return [l*w,.912+.287*v-.071*l*l,-.907+.317*v+.115*l*l-.033*sin(PI*v)]
 }
 pele(chassis,vidro,0x193446,26,12,bolha);
 for(const u of [0,1])linha(chassis,preto,[0,.3,.6,1].map(v=>bolha(u,v)),.008,metal);
 linha(chassis,grafite,[0,.25,.5,.75,1].map(u=>bolha(u,1)),.004);
 for(const s of S){
  linha(chassis,grafite,[[s*.155,.931,-.741],[s*.239,1.039,-.685],[s*.348,1.087,-.664]],.016,metal);
  const x=s*.387;
  oval(chassis,preto,x,1.105,-.665,.098,.057,.045,metal,18).rotation.z=s*.184;
  oval(chassis,0x97bfca,x,1.105,-.644,.086,.048,.03,metal,18).rotation.z=s*.184;
  linha(chassis,0xffa226,[[s*.337,1.099,-.701],[s*.399,1.111,-.709],[s*.46,1.126,-.687]],.0057,setas[s<0?0:1])
 }
 // Banco bipartido com debrum, rabeta vazada e assinatura luminosa traseira.
 const cauda=casulo(chassis,tinta,branco,[
  [-.019,.728,.785,.092],[.145,.708,.785,.13],[.31,.727,.805,.145],[.42,.762,.891,.152],
  [.565,.807,.922,.161],[.701,.854,.928,.139],[.834,.891,.955,.112],[.922,.927,.956,.048]
 ],.714);
 cauda(creme,.033,.997,1.661,.933,.32);
 cauda(agua,.151,.956,2.011,1.324,.549);
 casulo(chassis,tecido,0x1a2027,[
  [.001,.764,.792,.085],[.08,.762,.809,.119],[.16,.762,.81,.127],[.26,.769,.818,.132],[.35,.778,.853,.136],[.42,.788,.897,.105]
 ],.619,22);
 casulo(chassis,tecido,grafite,[
  [.411,.865,.899,.099],[.506,.897,.949,.139],[.662,.912,.958,.118],[.791,.94,.952,.054]
 ],.631,20);
 for(const s of S){
  linha(chassis,agua,[[s*.094,.795,.053],[s*.118,.792,.154],[s*.124,.803,.26],[s*.125,.836,.353]],.0026,metal);
  const luzCauda=[[s*.011,.913,.941],[s*.076,.919,.917],[s*.13,.941,.831],[s*.143,.924,.717]];
  linha(chassis,preto,luzCauda,.021,metal);
  linha(chassis,0xff1e11,luzCauda.map(([x,y,z])=>[x*1.031,y+.009,z+.016]),.011,freios);
  linha(chassis,0xff7562,luzCauda.map(([x,y,z])=>[x*1.04,y+.018,z+.017]),.0037,freios);
  linha(chassis,grafite,[[s*.056,.847,.721],[s*.076,.824,.806],[s*.017,.753,.927]],.011);
  haste(chassis,preto,[s*.019,.779,.899],[s*.144,.788,.919],.011);
  oval(chassis,0xff9314,s*.138,.791,.921,.043,.012,.014,setas[s<0?0:1],12);
  linha(chassis,0xff241e,[[s*.016,.929,.96],[s*.059,.945,.941],[s*.107,.965,.854]],.0055,freios);
 }
 const placa=aceso(textura(384,232,(c,w,h)=>{
  c.fillStyle='#ebe8d6';c.fillRect(0,0,w,h);c.fillStyle='#124366';c.fillRect(0,0,w,49);
  c.textAlign='center';c.font='bold 36px Arial';c.fillStyle='white';c.fillText('COSTA CLARA',192,38,339);
  c.font='900 89px Arial';c.fillStyle='#151821';c.fillText('ORA',192,131);c.fillText('660',192,217)
 }));
 caixa(chassis,preto,0,.739,.941,.173,.116,.013,.006).rotation.x=-.372;
 adesivo(chassis,placa,0,.743,.95,.158,.096,0,-.372);
 caixa(chassis,preto,0,.792,.93,.083,.017,.034,.005);
 caixa(chassis,creme,0,.785,.947,.062,.006,.012,0,luz);
 // Semiguidões, comandos, cabos e reservatório do freio.
 for(const s of S){
  const x=s*.34;
  linha(garfo,grafite,[[s*.119,.989,-.464],[s*.19,1.011,-.402],[s*.261,1.035,-.35],[s*.408,1.035,-.35]],.014,metal);
  tubo(garfo,preto,x,1.035,-.35,.019,.143,X);
  for(let j=0;j<=12;j++)tubo(garfo,grafite,s*(.284+.01*j),1.035,-.35,.02,.0034,X,tecido,10);
  tubo(garfo,aco,s*.418,1.035,-.35,.021,.02,X,metal);
  tubo(garfo,preto,s*.429,1.035,-.35,.013,.004,X,metal);
  caixa(garfo,grafite,s*.248,1.036,-.358,.055,.078,.069,.018,metal).rotation.y=s*.184;
  caixa(garfo,s<0?agua:coral,s*.245,1.058,-.329,.027,.02,.019,.006);
  caixa(garfo,preto,s*.246,1.025,-.322,.03,.017,.009,.004);
  tubo(garfo,prata,s*.249,1.062,-.392,.01,.012,Y,metal,6);
  linha(garfo,prata,[[s*.247,1.039,-.383],[s*.277,1.04,-.41],[x,1.039,-.417],[s*.418,1.034,-.414]],.007,metal);
  oval(garfo,aco,s*.418,1.034,-.414,.012,.012,.012,metal);
  linha(garfo,preto,[[s*.216,1.03,-.365],[s*.186,1.042,-.389],[s*.074,1.029,-.477],[s*.072,.944,-.535]],.005)
 }
 tubo(garfo,0xdcba8e,.177,1.067,-.417,.022,.031);
 tubo(garfo,grafite,.177,1.088,-.417,.025,.009,Y,metal);
 haste(garfo,aco,[.17,1.055,-.418],[.225,1.037,-.384],.006,metal);
 // TFT fixo acima da mesa. Os dígitos usam o módulo da velocidade em m/s.
 const monitor=textura(512,256,()=>{}),painel=aceso(monitor);
 const console=grupo(chassis,'Instrumentos',0,1.096,-.563);
 console.rotation.x=-.616;
 caixa(console,grafite,0,0,-.02,.236,.13,.052,.024,metal);
 caixa(console,preto,0,0,.006,.224,.119,.013,.005);
 adesivo(console,painel,0,0,.013,.207,.103);
 for(const s of S)haste(chassis,preto,[s*.093,.93,-.643],[s*.082,1.07,-.571],.009);
 fechar();
 const c=monitor.image.getContext('2d');
 let tela='',ambiente,angulo=0;
 function atualizarTela(km,freio,acel,re){
  const chave=[km,freio,acel,re].join('/');
  if(chave===tela)return;
  tela=chave;
  c.fillStyle='#071720';c.fillRect(0,0,512,256);
  c.textAlign='left';c.fillStyle='#dbfbff';c.font='italic 900 31px Arial';c.fillText('ARRAIA',18,39);
  c.fillStyle='#35e6d2';c.fillText('660',148,39);
  c.fillStyle=freio?'#ff703a':re?'#ffc855':'#4de8cf';
  c.textAlign='right';c.font='bold 27px Arial';c.fillText(freio?'FREIO':re?'RÉ':acel?'POTÊNCIA':'ORLA',486,39);
  c.fillStyle='#fff8e7';c.font='bold 137px Arial';c.fillText(String(km),341,189,265);
  c.fillStyle='#66f9e5';c.font='bold 38px Arial';c.fillText('km/h',463,180);
  for(let j=0;j<24;j++){
   c.fillStyle=j<min(24,km/6)?j>=18?'#ff7253':'#49ead6':'#274453';
   c.fillRect(18+j*20,213,15,19)
  }
  monitor.needsUpdate=true
 }
 function animar(dt,{v,guidao,freio,acelerando,noite,tempo}){
  angulo=(angulo-dt*v/raio)%TAU;
  dianteira.rotation.x=traseira.rotation.x=angulo;
  frente.quaternion.setFromAxisAngle(eixo,guidao);
  for(let i=0;i<2;i++)punhos[i].copy(origens[i]).sub(frente.position).applyQuaternion(frente.quaternion).add(frente.position);
  const mapa=noite?escuro:dia;
  if(mapa!==ambiente){
   ambiente=mapa;
   for(const m of reflexos)m.envMap=mapa;
  }
  farol.color.setScalar(noite?1.79:.96);
  freios.color.setScalar(freio?1.83:noite?.67:.476);
  for(let i=0;i<2;i++)setas[i].color.setScalar(-S[i]*guidao>.166&&sin(tempo*9.41)>0?1.5:.361);
  atualizarTela(Math.round(abs(v)*3.6),!!freio,!!acelerando,v<-.05);
 }
 animar(0,{v:0,guidao:0,freio:false,noite:false,tempo:0});
 if(typeof especiais56!=='undefined')especiais56.moto(chassis,garfo,escape);
 return {root,animar,punhos,definirCor}
}
