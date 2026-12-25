'use strict';
// Feira da Orla. As peças abaixo usam milímetros, convertidos uma vez no
// grupo interno. O movimento dos olhos, do tronco e dos braços usa tempo absoluto.
const criarFeirante=(pai,i)=>{
 const {PI,sin,cos,exp,abs,max,min,sqrt}=Math,tau=PI*2,S=[-1,1];
 const V=(...p)=>new T.Vector3(...p),C=k=>new T.Color(k),mist=(a,b,t)=>a+(b-a)*t;
 const g=(x,y=0)=>exp(-x*x-y*y),sat=x=>min(1,max(0,x)),suave=x=>sat(x)**2*(3-2*sat(x));
 const bar=i===0,gel=i===1,doce=i===2,altura=[1590,1640,1570][i];
 const pele=[0x9f593a,0xd29268,0xe6a17d][i],meio=[0x75372a,0xa45b40,0xbf635a][i];
 const cabelo=[0x22151a,0x302322,0x542525][i],mecha=[0x4a2621,0x87776b,0x9b4d32][i];
 const camisa=[0x127675,0xf6eddd,0x99344b][i],avental=[0xba6840,0x198da9,0x45262f][i];
 const vivo=[0xff7950,0x62dbd9,0xff8d9f][i],pano=[0x692f25,0x10546a,0x781e40][i];
 const osso=0xffedcf,ouro=0xf2b64b,aco=0x9eaeb4,preto=0x160e11;
 function grupo(p,n,x=0,y=0,z=0){
  const o=new T.Group();o.name=n;o.position.set(x,y,z);p.add(o);return o;
 }
 const root=grupo(pai,['Iara · café','Beto · sorvetes','Nina · chocolate'][i]);
 const corpo=grupo(root,'Figura'),tronco=grupo(corpo,'Avental',0,940),h=altura-940;
 corpo.scale.setScalar(.001);
 const face=grupo(tronco,'Rosto',0,h,-26),sobrancelhas=grupo(face,'Sobrancelhas');
 const matte=new T.MeshPhongMaterial({vertexColors:true,emissive:0x120c0b,specular:0x211818,shininess:25,side:T.DoubleSide});
 const tez=matte.clone();tez.emissive.setHex(bar?0x28140e:0x31180f);tez.specular.setHex(0x241610);
 const grade=(n,k,f)=>{
  const p=[],idx=[];
  for(let y=0;y<=k;y++)for(let x=0;x<=n;x++){
   const v=f(x/n,y/k);p.push(v[0],v[1],v[2]);
   if(y<k&&x<n){
    const a=y*(n+1)+x,b=a+n+1;idx.push(a,b,a+1,a+1,b,b+1);
   }
  }
  const geo=new T.BufferGeometry();
  geo.setAttribute('position',new T.Float32BufferAttribute(p,3));geo.setIndex(idx);geo.computeVertexNormals();
  return geo;
 };
 const cache=new Map(),aux=V(),M=new T.Matrix4(),R=new T.Matrix3(),rot=new T.Quaternion(),e=new T.Euler();
 const ov=new T.SphereGeometry(1,12,8),dot=new T.SphereGeometry(1,7,5),box=new T.BoxGeometry();
 function juntar(p,c,geo,x=0,y=0,z=0,w=1,l=1,d=1,rx=0,ry=0,rz=0,m=matte){
  if(!cache.has(p))cache.set(p,new Map());
  const lotes=cache.get(p);
  if(!lotes.has(m))lotes.set(m,{p:[],n:[],c:[],i:[]});
  const b=lotes.get(m),inicio=b.p.length/3;
  M.compose(V(x,y,z),rot.setFromEuler(e.set(rx,ry,rz,'ZXY')),V(w,l,d));R.getNormalMatrix(M);
  const fixo=typeof c==='function'?null:C(c);
  for(let j=0;j<geo.attributes.position.count;j++){
   aux.fromBufferAttribute(geo.attributes.position,j).applyMatrix4(M);
   b.p.push(aux.x,aux.y,aux.z);
   const cor=fixo||c(aux.x,aux.y,aux.z);
   b.c.push(cor.r,cor.g,cor.b);
   aux.fromBufferAttribute(geo.attributes.normal,j).applyNormalMatrix(R);b.n.push(aux.x,aux.y,aux.z);
  }
  for(const j of geo.index.array)b.i.push(inicio+j);
 }
 const bola=(p,c,...r)=>juntar(p,c,ov,...r),pingo=(p,c,...r)=>juntar(p,c,dot,...r);
 const placa=(p,c,...r)=>juntar(p,c,box,...r);
 function fio(p,c,f,r,n=9,k=5){
  const pts=typeof f==='function'?Array.from({length:n+1},(_,j)=>V(...f(j/n))):f.map(v=>V(...v));
  juntar(p,c,new T.TubeGeometry(new T.CatmullRomCurve3(pts),n,r,k));
 }
 function anel(p,c,x,y,z,r,d,rx=0,ry=0){
  juntar(p,c,new T.TorusGeometry(r,d,6,24),x,y,z,1,1,1,rx,ry);
 }
 function soldar(){
  for(const [pai,lotes] of cache)for(const [m,b] of lotes){
   const geo=new T.BufferGeometry();
   for(const [chave,a] of [['position',b.p],['normal',b.n],['color',b.c]])geo.setAttribute(chave,new T.Float32BufferAttribute(a,3));
   geo.setIndex(b.i);geo.computeBoundingSphere();
   const o=new T.Mesh(geo,m);o.castShadow=true;o.receiveShadow=false;
   if(pai===face&&m===tez){
    const a=geo.attributes.position;
    const morfo=new T.BufferAttribute(new Float32Array(a.count*3),3);
    for(let j=0;j<a.count;j++){
     const d=suave((-a.getY(j)-67)/36);
     morfo.setXYZ(j,0,-d*5.6,d*.71);
    }
    geo.morphAttributes.position=[morfo];geo.morphTargetsRelative=true;
    o.name='Mandíbula';o.updateMorphTargets();
   }
   pai.add(o);
  }
  cache.clear();
 }
 // Perfis interpolados com tangentes contínuas. A metade anterior recebe
 // órbitas, ponte nasal, asas do nariz, bochechas, filtro e sulco do queixo.
 function perfil(aneis){
  return y=>{
   let k=0;
   while(k<aneis.length-2&&aneis[k+1][0]<y)k++;
   const a=aneis[k],b=aneis[k+1],p=aneis[max(0,k-1)],q=aneis[min(k+2,aneis.length-1)];
   const d=b[0]-a[0],u=sat((y-a[0])/d);
   const ler=j=>mist(a[j],b[j],suave(u))+d*u*(1-u)*((1-u)*(b[j]-p[j])/(b[0]-p[0])-u*(q[j]-a[j])/(q[0]-a[0]));
   return [ler(1),ler(2),ler(3)];
  };
 }
 const largura=gel?1.067:bar?1.014:.966,olho=gel?33.9:bar?34.5:32.1,boca=gel?28:bar?26:25;
 const contorno=perfil([[-115,1,-65,-62],[-111,24,-83,-42],[-103,gel?44:35,-91,-11],
  [-85,gel?63:54,-92,31],[-66,gel?71:64,-96,59],[-42,73,-92,76],[-21,79,-92,93],
  [0,79,-91,102],[22,80,-96,106],[55,81,-92,106],[85,76,-80,92],[105,62,-53,81],[124,30,-10,51],[130,2,17,22]]);
 function plano(x,y,c=contorno(y)){
  const d=abs(x),prof=sqrt(max(0,1-(x/(largura*c[0]))**2)),a=bar?1.12:doce?.89:1;
  const relevo=6.8*g((d-41)/23,(y+24)/19)-5.3*g((d-olho)/23,(y-1)/11)
   +(gel?5.2:3.4)*g((d-31)/23,(y-16)/9)-3.1*g((d-57)/17,(y+54)/22)
   +2.4*g(d/21,(y+64)/14)-2.6*g(d/19,(y+86)/6);
  const nariz=(bar?7:gel?13:9)*g(x/11,(y+14)/28)+(gel?19:16)*g(x/(11*a),(y+35)/10)
   +10.8*g((d-11.4*a)/(6.4*a),(y+39)/6)+3.1*g(x/4,(y+43)/5)+1.36*g((d-3.9)/2,(y+51)/7);
  return prof*(c[1]-relevo-nariz);
 }
 const peleBase=C(pele),rubor=C(bar?0xcc5540:0xdd705c),barba=C(0x342526);
 function pintar(x,y,z){
  const d=abs(x),bochecha=g((d-43)/17,(y+24)/13)+.57*g(x/14,(y+35)/12);
  const sombra=.32*g((d-olho)/21,(y-4)/8)+.103*g((d-olho)/17,(y+8)/6)+.23*g(x/16,(y+43)/4)
   +.21*g(x/20,(y+80)/6)+.14*g((d-boca)/5,(y+60)/6)+.115*g((d-13)/4,(y+22)/18)
   +.14*g((d-(20-.5*(y+41)))/3.4,(y+55)/12)+.22*g((d-69)/13,y/52)+.32*g(x/56,(y-76)/21);
  const matiz=peleBase.clone().lerp(rubor,.36*bochecha).multiplyScalar(1-sombra+.124*g(x/7,(y+22)/17));
  if(gel){
   const barbaFace=suave((-y-48+max(0,d-26)*.64)/15)*suave((d-21)/14)+suave((-y-80)/11);
   matiz.lerp(barba,sat(barbaFace)*.88);
  }
  return matiz;
 }
 const cranio=grade(76,74,(u,v)=>{
  const y=mist(-115,130,v),c=contorno(y),x=c[0]*largura*sin((u-.5)*PI);
  return [x,y,plano(x,y,c)];
 });
 juntar(face,pintar,cranio,0,0,0,1,1,1,0,0,0,tez);
 juntar(face,pele,grade(24,21,(u,v)=>{
  const y=mist(-115,130,v),c=contorno(y),a=(1.5-u)*PI;
  return [c[0]*largura*sin(a),y,-c[2]*cos(a)];
 }));
 const gestos={fechar:0,vogal:0,alegria:0,hx:0,hy:0};
 // Relevo em passos de 1 mm, para posicionar pálpebras e lábios durante a fala.
 const mapa=new Float32Array(72*125);
 for(let y=0;y<125;y++){
  const c=contorno(y-92);
  for(let x=0;x<72;x++)mapa[x+72*y]=plano(x,y-92,c);
 }
 function zface(x,y){
  const u=abs(x),v=y+92,j=Math.floor(v),k=Math.floor(u),n=j*72+k;
  return mist(mist(mapa[n],mapa[n+1],u-k),mist(mapa[n+72],mapa[n+73],u-k),v-j);
 }
 // Um atlas pequeno para os dois olhos. Íris radial, transição de sombra
 // no limbo, reflexo amplo da claridade da praia e ponto de luz no canto.
 const pixels=new Uint8Array(256*128*4),iris=C([0x895330,0x567162,0x824835][i]),noz=C(0x180e10);
 for(let y=0;y<128;y++)for(let x=0;x<256;x++){
  const k=(y*256+x)*4,u=(x-128)/44,v=(y-64)/44,r=Math.hypot(u,v),a=Math.atan2(v,u);
  const c=C(0xffecde).multiplyScalar(.71-.37*sat(v)-.1*abs(u));
  if(r<1.02){
   c.copy(iris).multiplyScalar((.87+.19*sin(a*36+r*6)+.116*sin(61*a-3*r))*(1-.31*v));
   c.lerp(noz,max(suave((r-.71)/.18),1-suave((r-.52)/.056)));
  }
  c.lerp(C(0xfff8f2),max(suave((.215-Math.hypot(u+.3,v-.344))/.083),.74*suave((.098-Math.hypot(u-.32,v+.19))/.05)));
  c.convertLinearToSRGB();
  pixels[k]=min(255,c.r*255);pixels[k+1]=min(255,c.g*255);pixels[k+2]=min(255,c.b*255);pixels[k+3]=255;
 }
 const lente=new T.DataTexture(pixels,256,128);
 lente.colorSpace=T.SRGBColorSpace;lente.magFilter=T.LinearFilter;lente.minFilter=T.LinearMipmapLinearFilter;lente.generateMipmaps=true;lente.needsUpdate=true;
 const olhos=new T.MeshBasicMaterial({map:lente,side:T.DoubleSide}),labios=new T.MeshBasicMaterial({vertexColors:true,side:T.DoubleSide});
 const paineis=[[],[]];
 function painel(lente,n,k,c,f){paineis[+lente].push({n,k,c,f})}
 for(const s of S){
  const e=largura*78*s;
  bola(face,pele,e,-14,3,14,30,15,.23,0,-s*.16);
  bola(face,meio,e+s*5,-12,-6,7,17,6,.26,0,-s*.19);
  fio(face,pele,u=>[e+s*(6+5*sin(u*PI)),8-u*31,-9+4*u],2.82,8);
  if(!gel){
   bola(face,ouro,e,-35,-4,4.5,4.5,4.5);
   if(bar)anel(face,ouro,e,-48,-4,13,1.75,0,s*.5);
   else bola(face,osso,e,-43,-6,4.3,6.4,4.3);
  }
  const nar=(bar?9.7:8.6)*s;
  bola(face,0x411e1e,nar,-41.9,plano(nar,-41.9)-.76,3.28,1.34,1.11,0,.2*s,.18*s);
  if(doce||bar)for(let j=0;j<(doce?18:7);j++){
   const x=s*(12+45*(.5+.5*cos(2.37*j+s))),y=-16-12*(.5+.5*sin(4.11*j)),r=.39+.39*abs(sin(j*4.22));
   pingo(face,meio,x,y,plano(x,y)-.24,r,r,.43);
  }
  const larguraOlho=gel?15.5:16.61;
  function margem(u,v){
   const a=sin(PI*u)**.768,x=s*(olho+larguraOlho*(2*u-1)),p=gestos.fechar;
   const y=-1.11+(doce?3.6:gel?1.2:2.46)*u+a*(mist(-5.04+gestos.alegria,gel?6.41:7.07,v)*(1-p)-p*2.4);
   return [x,y,zface(x,y)-.88-a*(1.16+v*(1-v)*7.12)];
  }
  painel(true,26,6,0,(u,v)=>{
   const [x,y,z]=margem(u,v);
   return [x,y,z,.5-(x-s*olho-gestos.hx)/42,.5+(y-.64-gestos.hy)/21];
  });
  painel(false,24,1,0x201419,(u,v)=>{
   const [x,y,z]=margem(u,1);
   return [x+s*(gel?.7:3.4)*u**7,y+(v-.16)*(.48+(gel?1.26:2.17)*sin(PI*u)**.51)+u**8,z-.45];
  });
  for(const k of [0,1])painel(false,22,1,meio,(u,v)=>{
   const [x,y]=margem(u,k),h=y+(k?3.88+1.08*v:-.41-.94*v)*sin(PI*u)**.68;
   return [x,h,zface(x,h)-1.14];
  });
  juntar(sobrancelhas,cabelo,grade(24,3,(u,v)=>{
   const x=s*(14+46*u),arco=sin(PI*u*.947),y=17.33+(gel?4.4:8.4)*arco-2.59*u
    +(v-.5)*(gel?8:5.6)*(1-.78*u*u)*suave(u*9);
   return [x,y,plano(x,y)-1.84];
  }));
 }
 for(let k=0;k<4;k++)painel(false,28,k===1||k===2?4:2,[0x39151c,bar?0x71332f:doce?0x982e45:0x994b40,bar?0xab534c:doce?0xd54d62:0xbf635c,0xf1d7c5][k],(u,v)=>{
  const a=u*2-1,f=(1-a*a)**.819,m=gestos.alegria,q=gestos.vogal,x=a*(boca+2.67*m-2.32*q);
  const linha=-64.58+(4.21+m*3.84)*a*a+.548*a,abertura=f*(1.11+q*11.32+m*2.61);
  const sup=linha+.23*abertura,inf=linha-.77*abertura;
  const y=[mist(inf,sup,v),sup+v*(4.2+2.55*g((abs(a)-.274)/.207))*f,inf-v*(bar?8.22:6.23)*f,sup-.454*abertura*v*suave(q*3+m*1.29)][k];
  return [x,y,zface(x,y)-1.32-f*(k===0?.32:k===3?1.19:2.16+1.85*sin(v*PI)-1.89*v)];
 });
 // Pálpebras, contornos e lábios são atualizados em duas malhas de tamanho fixo.
 const animarFace=paineis.map((partes,j)=>{
  const indices=[],cores=[];
  let n=0;
  for(const parte of partes){
   const cor=C(parte.c),w=parte.n+1;
   for(let y=0;y<=parte.k;y++)for(let x=0;x<w;x++){
    const a=n++,b=a+w;
    if(y<parte.k&&x<parte.n)indices.push(a,b,a+1,a+1,b,b+1);
    cores.push(cor.r,cor.g,cor.b);
   }
  }
  const geo=new T.BufferGeometry(),pos=new T.BufferAttribute(new Float32Array(3*n),3),uv=new T.BufferAttribute(new Float32Array(2*n),2);
  geo.setIndex(indices);geo.setAttribute('position',pos.setUsage(T.DynamicDrawUsage));
  if(j)geo.setAttribute('uv',uv.setUsage(T.DynamicDrawUsage));
  else geo.setAttribute('color',new T.Float32BufferAttribute(cores,3));
  geo.boundingSphere=new T.Sphere(V(0,-27,-84),86);
  const o=new T.Mesh(geo,j?olhos:labios);o.name=j?'Olhos':'Expressão';face.add(o);
  return ()=>{
   let k=0;
   for(const a of partes)for(let y=0;y<=a.k;y++)for(let x=0;x<=a.n;x++){
    const v=a.f(x/a.n,y/a.k);pos.setXYZ(k,v[0],v[1],v[2]);if(j)uv.setXY(k,v[3],v[4]);k++;
   }
   pos.needsUpdate=true;if(j)uv.needsUpdate=true;
  };
 });
 // Cabelo e adornos. Os cachos da barista envolvem uma faixa de tecido.
 bola(face,cabelo,0,47,28,94,97,101);
 bola(face,cabelo,0,13,56,87,86,67);
 for(const s of S)bola(face,cabelo,s*75,34,-11,16,49,47,0,.16*s);
 if(bar){
  bola(face,cabelo,1,111,61,112,106,102);
  for(let j=0;j<81;j++){
   const a=j*2.399963,f=(j+.5)/81,v=sqrt(1-f*f),r=14+6*sin(j*1.5)**2;
   const x=101*v*cos(a),y=112+f*96,z=49+93*v*sin(a);
   bola(face,j%3?0x301b1d:0x211419,x,y,z,r,r*1.13,r);
   if(z<46)fio(face,mecha,u=>[x+9*sin(tau*u),y+9*cos(tau*u),z-r*.87-2*cos(PI*u)],1.5,11);
  }
  for(let j=0;j<23;j++){
   const a=(j-11)*.13;
   bola(face,j%3?cabelo:0x351c1c,85*sin(a),28+42*cos(a),9-94*cos(a),16,21,15);
  }
  const tira=(u,v)=>{const a=tau*u;return [(97+v*9)*sin(a),46+23*cos(a)+v*39,8-(113-1.3*v)*cos(a)]};
  juntar(face,vivo,grade(49,6,tira));
  for(const v of [.107,.83])fio(face,osso,u=>tira(u,v),1.77,56);
  for(let j=0;j<17;j++){
   const [x,y,z]=tira((j-8)*.026,.49);
   pingo(face,ouro,x,y,z-1,3.56,4.23,3.75);
  }
  for(const s of S)bola(face,0xdf3e32,-36+17*s,101,-98,25,12,12,0,.29*s,s*.64-.31);
  bola(face,vivo,-36,98,-109,12,12,10);
 }else if(gel){
  // Viseira curta bicolor e barba grisalha com contorno solto.
  bola(face,0x14728f,0,85,5,102,74,117);
  for(const s of S){
   bola(face,0x176681,48*s,101,5,53,55,98);
   fio(face,0x6dc3c6,u=>[s*(50-47*u),61+94*sin(u*1.54),8-105*cos(u*1.32)],1.52,14);
   for(let j=0;j<8;j++)fio(face,j%2?mecha:0x4b3832,[[s*(69+j),35,-54+j],[s*(80+j),13,-48+j*2],[s*82,-25,-12+j]],2.16,6);
  }
  bola(face,pano,0,155,3,10,7,9);
  juntar(face,pano,grade(40,6,(u,v)=>[101*sin(u*tau),48+31*v,5-114*cos(u*tau)]));
  const aba=(u,v)=>[(u-.5)*176,58-8*v-17*(2*u-1)**2,-66-27*sin(PI*u)-v*(32+43*sin(PI*u))];
  juntar(face,0x29b4c4,grade(32,6,aba));
  fio(face,osso,u=>aba(u,1),2.61,33);
  for(let j=-1;j<=1;j++)fio(face,osso,u=>[25*u-12.5,78+6*j+2*sin(tau*u),-111],1.37,10);
  for(let j=0;j<206;j++){
   const k=sin(17.45*j),y=-36-74*((j*.618)%1),x=(contorno(y)[0]*largura-3)*k;
   if(abs(x)<29&&y> -84||abs(x)<55&&y> -55)continue;
   const z=plano(x,y);
   pingo(face,j%7===1?mecha:0x473537,x,y,z-.65,1.18,2.72,.85,0,0,-.31*k);
  }
  for(const s of S)for(let j=0;j<8;j++){
   fio(face,j===2?mecha:0x46322b,u=>{
    const x=s*(1.9+(24+.55*j)*u),y=-47-j*1.56-u*4.21-7.18*u**3;
    return [x,y,plano(x,y)-3.12-2.63*sin(PI*u)];
   },1.5,14);
  }
 }else{
  // Bob assimétrico, presilha em folha e armação de acetato.
  bola(face,cabelo,0,-9,70,103,110,70);
  for(const s of S){
   bola(face,cabelo,s*83,-27,30,24,90,60,-.16,.11*s,.04*s);
   for(let j=0;j<10;j++)fio(face,j%3?0x692a24:mecha,[[s*42,107,-8],[s*(78+1.39*j),52,-38-j],
    [s*(84+1.82*j),-32,-14+4*j],[s*(73+1.4*j),-94,5+3*j]],3.9,12);
  }
  const franja=(u,v)=>{
   const a=mist(-.54,1.32,u),x=91*sin(a),b=cos(a);
   const y=101-64*sin(PI*u*.62)+13*u+v*(22+54*u)-22*u**4;
   return [x,y,5-(111+7*sin(PI*v)-22*v**3)*b];
  };
  juntar(face,cabelo,grade(27,14,franja));
  for(let j=0;j<13;j++)fio(face,j%5===1?mecha:j%3?0x692b22:cabelo,u=>franja(u,(j+.5)/13),3.95,19);
  for(let j=0;j<17;j++)fio(face,j%5?cabelo:mecha,[[-34+j,107,-86],[-54-j,88,-81+j],[-71-j,43,-57+j],[-78-j,4,-27+j]],4.61,13);
  bola(face,pano,1,106,17,96,31,109,.065,0,.098);
  bola(face,0x9f2d49,12,141,28,108,45,102,.14,0,.109);
  for(let j=0;j<7;j++){
   const a=j*tau/7;
   bola(face,0xb64259,11+61*sin(a),141+9*sin(a),21+49*cos(a),47,36,54,.12,.35*a);
  }
  for(const s of S){
   const aro=u=>{const a=tau*u;return [s*(35+26*cos(a)),1+21*sin(a)+4*cos(a)**3,-108+8.63*cos(a)]};
   fio(face,0x421721,aro,2.08,26,6);
   fio(face,ouro,u=>aro(.54+.38*u),.733,12);
   fio(face,pano,[[s*60,6,-99],[s*72,3,-75],[s*85,7,-18],[s*82,1,9]],2.12,9);
   bola(face,ouro,s*60,8,-101,2.86,2.58,2.6);
   bola(face,ouro,-63+5*s,48,-73,5.61,15,3.62,0,.34,.61*s);
  }
  fio(face,ouro,[[-11,3,-117],[0,6,-119],[11,3,-117]],2.05,7);
 }
 // Peças de roupa cortadas sobre o mesmo perfil. Alças, debruns, bolso
 // com pregas e emblema próprio para cada ofício.
 function roupa(p,c,r,n=23){
  const a=perfil(r),f=(ang,y,d=0)=>{
   const [w,l,z]=a(y);return [(w+d)*sin(ang),y,z-(l+d)*cos(ang)];
  };
  juntar(p,c,grade(n,21,(u,v)=>f(u*tau,mist(r[0][0],r[r.length-1][0],v))));
  return f;
 }
 bola(tronco,pele,0,h-135,3,gel?61:54,111,61,.04);
 const l=gel?1.107:1;
 const tecido=roupa(tronco,camisa,[[-113,156,120,19],[-47,180,124,9],[62,153*l,116,4],
  [129,151*l,119,2],[h-348,181*l,147,-6],[h-279,185*l,141,-2],[h-216,191*l,119,1],
  [h-170,126,86,4],[h-147,68,72,3]],36);
 const peitilho=(u,v,d=6)=>{
  const a=(2*u-1)*(.724+.345*suave((.44-v)*2.71)),y=mist(-36,h-253,v);
  return tecido(a,y,d+1.75*sin(a*21)*max(0,.59-v));
 };
 juntar(tronco,avental,grade(26,23,peitilho));
 for(const x of [.012,.988])fio(tronco,osso,u=>peitilho(x,u,8.17),1.73,28);
 for(const y of [.957,.989])fio(tronco,osso,u=>peitilho(u,y,8.34),1.41,26);
 const saia=roupa(corpo,avental,[[645,222,172,4],[698,223,170,3],[826,222,168,5],[919,212,166,6],[969,166,123,4]],32);
 for(const y of [663,672,932])fio(corpo,pano,u=>saia(u*tau,y,3),3,37);
 for(const s of S){
  const alca=u=>{
   const a=u*PI;
   return [s*(90+11*sin(a)),h-279+118*sin(a),-115*cos(a)+3];
  };
  fio(tronco,pano,alca,16,21,8);fio(tronco,vivo,u=>{const [x,y,z]=alca(u);return [x,y+14*sin(u*PI),z-14*cos(u*PI)]},2.2,18);
  const [x,y,z]=peitilho(.5+s*.412,.935,13);
  bola(tronco,ouro,x,y,z,7.99,7.99,4.26);
  bola(tronco,pano,x,y,z-4.1,2.94,2.94,1.02);
  const gola=(u,v)=>{
   const a=mist(.05,1.42,u);
   return [s*(68+v*(25-11*u))*sin(a),h-147+11*u-v*(70-42*u),-73*cos(a)-v*(43+8*cos(a))];
  };
  juntar(tronco,gel?osso:vivo,grade(16,6,gola));
  fio(tronco,gel?pano:osso,u=>gola(u,.948),1.67,16);
  fio(tronco,gel?pano:osso,u=>gola(.026,u),1.16,8);
  if(gel)for(let j=0;j<3;j++)fio(tronco,j%2?vivo:pano,u=>tecido(s*(.693+.88*u),h-248-j*17,3),4.45,11);
 }
 if(!gel){
  bola(tronco,vivo,0,h-194,-111,21,21,16);
  for(const s of S)bola(tronco,pano,s*21,h-218,-106,15,39,7,-.37,0,.464*s);
 }
 const bolso=(u,v)=>peitilho(.159+.682*u,.243+.241*v,12+6.09*sin(u*PI));
 juntar(tronco,pano,grade(17,9,bolso));
 for(const u of [0,.5,1])fio(tronco,osso,v=>bolso(u,v),1.42);
 fio(tronco,vivo,u=>bolso(u,.961),2.72);
 for(let j=0;j<2;j++){
  const [x,y,z]=bolso(.734+j*.061,1);
  fio(tronco,j?ouro:aco,[[x,y,z],[x+3,y+41,z+3]],3.4,4);
 }
 const logo=grupo(tronco,'Bordado',0,h-347,-168);
 anel(logo,osso,0,0,0,46,2);
 anel(logo,ouro,0,0,0,41,1.1);
 if(bar){
  anel(logo,osso,20,-6,-1,8,2.5);
  bola(logo,osso,-2,-9,-2,20,14,3);placa(logo,osso,-2,-3,-2,41,8,4);
  fio(logo,osso,[[-24,-23,-2],[0,-25,-2],[24,-23,-2]],2,8);
  for(let j=-1;j<=1;j++)fio(logo,osso,u=>[j*11+2.6*sin(tau*u),5+19*u,-3],1.87,9);
 }else if(gel){
  juntar(logo,ouro,new T.ConeGeometry(16,30,13),0,-14,0,1,1,1,0,0,PI);
  for(const s of S)bola(logo,s===1?osso:0xff8c91,s*9,7,-3,11,11,3);
  bola(logo,vivo,0,19,-3,11,11,3);
 }else{
  for(const s of [-1,0,1])fio(logo,s?ouro:osso,u=>[s*15*sin(PI*u)+7*u-4,28-56*u,-1],2.39,13);
  bola(logo,vivo,9,21,-2,11,5,2,0,0,.56);
 }
 // Sapatos fechados e barra da calça.
 const membros=[];
 for(const s of S){
  const perna=grupo(corpo,'Calça',s*104,0);
  roupa(perna,0x27323e,[[80,71,79,6],[242,78,81,14],[482,72,83,-9],[738,90,108,12],[913,99,118,15]]);
  bola(perna,0x20232b,0,68,-46,73,61,149,-.094,-s*.115);
  bola(perna,0x161423,0,24,-46,79,24,151,0,-s*.115);
  for(let j=0;j<4;j++)placa(perna,aco,0,98-4*j,-100-14*j,76,6,7,0,-s*.115);
  const lado=s<0?' E':' D';
  const a=grupo(tronco,'Manga'+lado),b=grupo(tronco,'Antebraço'+lado),m=grupo(tronco,'Mão'+lado);
  membros.push({s,a,b,m});
  roupa(a,pele,[[-326,43,44,2],[-291,48,52,0],[-199,53,52,3],[-112,50,57,0]],18);
  const manga=roupa(a,camisa,[[-225,59,61,0],[-203,63,66,0],[-166,61,65,0],[-87,71,73,3],[-9,71,73,0],[35,48,49,0],[47,4,6,0]],21);
  for(const y of [-215,-205,-187])fio(a,y===-187?vivo:pano,u=>manga(u*tau,y,3.3),4.13,24);
  bola(b,pele,0,-2,0,49,49,49);
  roupa(b,pele,[[-266,29,27,0],[-235,30,29,0],[-152,37,38,1],[-76,47,46,0],[-33,47,47,0],[3,43,41,0]],18);
  if(s===1){
   anel(b,pano,0,-218,0,35,8,PI*.5);
   anel(b,ouro,0,-229,0,33,3.5,PI*.5);
  }
  bola(m,pele,0,31,1,42,57,25);
  bola(m,pele,0,0,1,31,34,29);
  for(let j=0;j<4;j++){
   const x=s*(j-1.5)*18.4,d=[72,82,77,59][j],k=(j-1.5)*.153;
   const xx=x+s*k*d;
   const pontos=[[x*.89,58,1],[x,78,0],[x+s*k*34,68+.55*d,-3],[xx,68+d,-11]];
   fio(m,pele,pontos,9.37,10,7);
   bola(m,pele,xx,68+d,-11,9.43,10,9.67);
   pingo(m,gel?0xe4b49e:bar?0xf39078:0x9b3d4a,xx,68+d,-2.5,6.14,7.5,1.77,-.21);
   if(j===2&&!gel)anel(m,ouro,x,86,0,9.31,1.78,PI*.5);
  }
  fio(m,pele,[[-s*26,19,-4],[-s*45,38,-9],[-s*59,63,-17],[-s*61,77,-22]],12.63,10,7);
  bola(m,pele,-s*61,77,-22,12.61,13,12.71);
 }
 soldar();
 const mand=face.getObjectByName('Mandíbula'),v0=V(0,-1,0),direcao=V(),cotovelo=V(),polo=V(),tmp=V();
 const reduz=typeof matchMedia==='function'&&matchMedia('(prefers-reduced-motion: reduce)').matches;
 // Serviço de Iara. A mão fechada compartilha o referencial da alça.
 // A leiteira só é criada no primeiro pedido e fica oculta fora do preparo.
 let servico=null;
 function montarLeiteira(){
  const conjunto=grupo(corpo,'Serviço do café'),jarra=grupo(conjunto,'Leiteira');
  const pega=grupo(jarra,'Mão na alça'),bico=grupo(jarra,'Bico',-83,72,0),pulso=grupo(jarra,'Punho da alça',147,1,47);
  const dia=typeof envMap==='undefined'?null:envMap,escuro=typeof envNoite==='undefined'?dia:envNoite;
  const inox=new T.MeshPhongMaterial({envMap:dia,combine:T.MixOperation,reflectivity:.41,
   vertexColors:true,side:T.DoubleSide,shininess:89,specular:0xadb8c0});
  // Acabamento escovado. As bandas amplas de cor continuam legíveis com o
  // reflexo do céu, da madeira e do toldo mesmo nos planos pouco iluminados.
  const banda=(x,y,z)=>{
   const a=Math.atan2(z,x);
   const k=.51+.21*cos(2*a+.35)+.13*sin(6*a-.9)+.16*cos(11*a+.3);
   return C(0xe8f1ff).lerp(C(0xb59070),.29*suave((-y+18)/52)).multiplyScalar(k*(.89+.09*sin(.099*y)));
  };
  const metal=(c,g,x=0,y=0,z=0,w=1,h=1,l=1,rx=0,ry=0,rz=0)=>juntar(jarra,c,g,x,y,z,w,h,l,rx,ry,rz,inox);
  const polir=(c,f,r,n,k=6)=>metal(c,new T.TubeGeometry(new T.CatmullRomCurve3(
   Array.from({length:n+1},(_,j)=>V(...f(j/n)))),n,r,k,false));
  const raio=y=>55+11*sat((62-y)/122);
  const borda=(a,y)=>raio(y)+28*suave((y-21)/51)**2*exp(-21*(1+cos(a)));
  const folha=(u,v,d=0)=>{
   const a=tau*u,y=mist(-67,72,v),r=borda(a,y)-d;
   return [r*cos(a),y,r*sin(a)];
  };
  metal(banda,grade(48,13,folha));
  metal(0x66777d,grade(48,9,(u,v)=>folha(1-u,v,2.1)));
  polir(0xdfe9ec,u=>folha(u,1,1.06),1.88,64);
  polir(0x59616a,u=>folha(u,.029),2.14,40);
  metal(0x566367,new T.CylinderGeometry(66,62,6,40),0,-69,0);
  for(const y of [-58,-54,50]){
   metal(y===50?0xf6dbc0:0x647889,new T.TorusGeometry(raio(y),.98,4,44),0,y,0,1,1,1,PI/2);
  }
  // Emblema da banca gravado no flanco, do lado da câmera.
  anel(jarra,ouro,-6,-7,-61,15.8,1.11,-.096,.09);
  for(const s of [-1,1])fio(jarra,pano,u=>[-6+s*6.5*sin(PI*u)+4-8*u,4-22*u,-63+1.8*u],1.64,8);
  for(const s of S){
   metal(0xabbbbd,ov,s===1?56:65,s*52,0,5,13,12);
   metal(0x353d41,ov,s===1?60:69,s*52,0,4,7.5,8);
  }
  const curvaAsa=new T.CatmullRomCurve3([[56,52,0],[103,53,0],[115,47,0],[116,34,0],[116,-35,0],
   [111,-46,0],[98,-51,0],[65,-52,0]].map(v=>V(...v)));
  metal(0xc8d5d8,new T.TubeGeometry(curvaAsa,31,6.72,8,false));
  // Região do polegar e das falanges. A alça passa no vão dos quatro dedos.
  bola(pega,pele,147,1,47,32,29,34,.14,.231);
  bola(pega,pele,137,0,20,25,44,28,0,.41,.042);
  bola(pega,pele,126,21,14,22,23,22);
  for(let j=0;j<4;j++){
   const y=29.6-j*19.34,z=7-j*.83;
   const fim=103+j*.31;
   const pontos=[[138,y*.84,z+11],[138,y,-5],[130,y,-19],[111,y,-21],[99,y,-12],[fim,y,5]];
   fio(pega,pele,pontos,j===3?8.46:9.39,15,7);
   bola(pega,pele,fim,y,5,9.53,8.7,9.77);
   pingo(pega,0xe79782,fim-7.76,y,5.35,2.22,6.41,7.32,0,.26);
   if(j===2)anel(pega,ouro,137,y,3,10.19,1.44,.19,.211);
  }
  fio(pega,pele,[[143,18,34],[127,34,21],[117,47,15],[104,54,8],[92,61,2]],11.97,12,7);
  bola(pega,pele,91,61,2,12.29,11.82,11.17);
  pingo(pega,0xe69676,92,70.85,1.4,8.16,2.78,6.5,0,0,-.32);
  soldar();
  // A película acompanha a horizontal. A altura local diminui no lado
  // oposto ao bico, com o bordo recortado pela parede interna do recipiente.
  const nata=new T.MeshPhongMaterial({color:0xfff5dc,emissive:0x392e22,shininess:47,specular:0xf8e8ca,side:T.DoubleSide});
  function movel(p,nome,an,alt,material){
   const geo=grade(an,alt,(u,v)=>[u,v,0]),o=new T.Mesh(geo,material);
   const a=geo.attributes.position;a.setUsage(T.DynamicDrawUsage);
   geo.attributes.normal.setUsage(T.DynamicDrawUsage);
   o.name=nome;o.frustumCulled=false;p.add(o);
   return {o,a,pronto(){a.needsUpdate=true;geo.computeVertexNormals()}};
  }
  const pelicula=movel(jarra,'Leite no recipiente',44,6,nata);
  const fluxo=movel(conjunto,'Fio de leite',10,16,nata);
  const gota=new T.Mesh(ov,nata);
  gota.name='Contato com o café';conjunto.add(gota);
  function nivel(angulo,v,inclinar){
   const plano=mist(14-v*.154,72-83*Math.tan(angulo),inclinar);
   const declive=Math.tan(angulo);
   for(let j=0;j<=44;j++){
    const a=tau*j/44,c=cos(a),s=sin(a);
    let r=54;
    for(let k=0;k<5;k++)r=borda(a,plano-c*r*declive)-1.38;
    for(let k=0;k<=6;k++){
     const d=k/6,x=r*c*d;
     pelicula.a.setXYZ(j+k*45,x,max(-65.8,plano-declive*x)+suave((d-.78)/.22)*.41,r*s*d);
    }
   }
   pelicula.pronto();
  }
  const pos=V(),fim=V(),inversa=new T.Quaternion(),local=V(),ancora=V();
  let inicio=0,termino=0,inclinou=0,ultimo=-10,de=0,alvo=0,ultimoT=-1,massa=0,servindo=false;
  let girou=-10,soltar=-10;
  const chegar=t=>suave((t-inclinou)/.412)*(1-suave((t-ultimo-1.5)/.49));
  const virar=t=>suave((t-girou)/.194)*(1-suave((t-soltar)/.282));
  function bebida(t){
   if(t>=termino)return alvo;
   const f=sat((t-inicio)/max(1e-5,termino-inicio));
   return mist(de,alvo,f*(2-f));
  }
  function parar(){
   conjunto.visible=false;ultimoT=-1;servindo=false;
  }
  function atualizar(t,preparo){
   conjunto.visible=true;
   inox.envMap=typeof noite!=='undefined'&&noite?escuro:dia;
   const v=min(170,max(0,preparo.v)),m=preparo.m;
   if(ultimoT<0||t<ultimoT||massa!==m){
    inicio=termino=inclinou=0;ultimo=girou=soltar=-10;alvo=de=0;massa=m;servindo=false;
   }
   ultimoT=t;
   if(v<alvo||reduz){
    // Ao corrigir o seletor, a mão parte do ângulo atual, mesmo se o
    // jogador voltar a servir antes de a leiteira chegar ao repouso.
    const andamento=chegar(t),atual=virar(t);
    girou=t-.194;soltar=t-.282*inverso(1-atual);
    if(!v||reduz){
     inclinou=t-.412;ultimo=t-1.5-.49*inverso(1-andamento);
    }
    de=alvo=v;inicio=termino=t;servindo=false;
   }else if(v>alvo){
    const antes=bebida(t),avancou=chegar(t),atual=virar(t);
    inclinou=t-.412*inverso(avancou);
    girou=max(t-.194*inverso(atual),inclinou+.218);
    ultimo=t;
    de=antes;alvo=v;inicio=max(t,girou+.194);
    termino=inicio+.168+.582*((alvo-de)/170)**.72;
    soltar=termino;
    servindo=true;
   }
   const visual=bebida(t),avanco=chegar(t),despejo=virar(t);
   const pronto=servindo&&t>=girou+.1939&&t<termino+.062;
   const pulsoTempo=reduz?0:t;
   const angulo=.032+.18*avanco+(.48+.075*visual/170)*despejo;
   jarra.rotation.set(0,-.706+.017*sin(3.16*pulsoTempo)*despejo,angulo,'YXZ');
   // A extremidade do bico guia o punho. Avançar o corpo deixa o braço
   // alcançar a xícara sem aumentar o comprimento dos ossos.
   pos.set(mist(213,56,avanco)+despejo*(6.46*sin(7.24*pulsoTempo)-8),
    mist(1291,1344,avanco)-19*despejo+44*sin(PI*avanco)+3.6*sin(2.7*pulsoTempo),
    mist(-507,-684,avanco)+despejo*(9.65*cos(4.23*pulsoTempo)-10));
   jarra.position.copy(pos).sub(local.copy(bico.position).applyQuaternion(jarra.quaternion));
   ancora.copy(pulso.position).applyQuaternion(jarra.quaternion).add(jarra.position);
   nivel(angulo,visual,despejo);
   fluxo.o.visible=gota.visible=pronto;
   if(pronto){
    // Origem e nível seguem a xícara da bancada em balcao.js. A escala e
    // a vazão cênicas não interferem na massa selecionada nem no ensaio.
    fim.set(12+9*sin(t*7.24),1155+73*(m+visual)/370,-738+14*cos(3.8*t));
    const fator=(1-suave((t-termino+.014)/.077))*(.42+.58*suave((t-girou-.189)/.084));
    for(let k=0;k<=16;k++){
     const u=k/16,x=mist(pos.x,fim.x,u),y=mist(pos.y,fim.y,.18*u+.82*u*u),z=mist(pos.z,fim.z,u);
     const r=(6.16-3.29*u)*fator*(1+.04*sin(25*u-21*t));
     for(let j=0;j<=10;j++){
      const a=tau*j/10;
      fluxo.a.setXYZ(k*11+j,x+r*cos(a),y,z+r*sin(a));
     }
    }
    fluxo.pronto();
    gota.position.copy(fim);gota.scale.set(8.09*fator,3.21*fator,7.22*fator);
   }
   return {avanco,visual:visual===v?undefined:visual};
  }
  function inverso(x){return .5-sin(Math.asin(1-2*sat(x))/3)}
  return {parar,atualizar,punho(alvo){
   return alvo.copy(ancora).sub(tronco.position).applyQuaternion(inversa.copy(tronco.quaternion).invert());
  }};
 }
 function elo(obj,ini,fim,comprimento){
  obj.position.copy(ini);direcao.subVectors(fim,ini);
  obj.scale.y=direcao.length()/comprimento;
  obj.quaternion.setFromUnitVectors(v0,direcao.normalize());
 }
 function animar(t,fala=0,saudacao=0,preparo=null){
  const preparar=bar&&preparo&&Number.isFinite(preparo.v)&&Number.isFinite(preparo.m)&&preparo.m>0;
  if(preparar&&!servico)servico=montarLeiteira();
  const dose=preparar?servico.atualizar(t,preparo):null;
  if(!preparar&&servico)servico.parar();
  const passo=reduz?i+1:t+i*1.329,voz=sat(fala),oi=sat(saudacao);
  const respirar=sin(2.014*passo),ritmo=sin(passo*1.36),sinal=sin(8.39*passo);
  const animo=.26+.32*voz+.36*oi+.053*ritmo;
  const dente=suave(.48+.31*sin(passo*20.9)+.24*sin(passo*27.7+i));
  gestos.vogal=voz*(.075+.917*dente);
  gestos.alegria=animo;
  const ciclo=(passo+.23)%(4.53+i*.171);
  gestos.fechar=reduz?0:max(g((ciclo-1.62)/.069),g((ciclo-4.17)/.061));
  gestos.hx=(1-.83*max(voz,oi))*(1.94*Math.tanh(4*sin(.81*passo))+.69*sin(passo*2.63));
  gestos.hy=(.68*sin(1.46*passo)-2.66*g((ciclo-2.34)/.41))*(1-.74*voz);
  for(const f of animarFace)f();
  mand.morphTargetInfluences[0]=gestos.vogal;
  sobrancelhas.position.y=animo*2.77+gestos.vogal*1.57-1.51*gestos.fechar;
  sobrancelhas.rotation.z=.018*ritmo+.018*oi;
  tronco.position.set(6.66*ritmo,940+2.9*respirar+4.42*oi,0);
  tronco.rotation.set(-.017-.038*voz-.009*respirar,.035*ritmo,.018*sin(.88*passo)+.017*oi);
  face.rotation.set(-.023+.023*respirar+voz*.054*sin(5.24*passo)+.036*oi,-tronco.rotation.y+.096*cos(.88*passo)*(1-.76*voz),
   .04*sin(.83*passo)+.077*oi*(bar?1:-1));
  if(dose){
   tronco.rotation.x-=.146*dose.avanco;
   face.rotation.x-=.169+.086*dose.avanco;
   face.rotation.y-=.123*(1-dose.avanco);
  }
  for(const {a,b,m,s} of membros){
   const alto=oi*(s===(gel?-1:1)?1:0);
   const gesto=voz*(.5+.5*sin(passo*2.81+s*1.59))*(1-alto);
   const origem=a.position.set(s*(gel?188:166),h-229,3);
   const destino=m.position.set(s*(142+176*alto+25*gesto+17*alto*sinal+7*ritmo),
    190+alto*(h-337+15*ritmo)+113*gesto+6*respirar,-228-26*gesto+9*alto*sinal+11*s);
   if(bar&&s===1){
    m.visible=!dose;
    if(dose)servico.punho(destino);
   }
   // Solução de dois elos para o braço. O cotovelo fica do lado externo
   // da silhueta e o punho conserva distância dos utensílios no balcão.
   direcao.subVectors(destino,origem);
   const d=direcao.length(),u=(300**2-253**2+d*d)/(2*d);
   direcao.normalize();polo.set(s*.614,-.88,.266);
   polo.addScaledVector(direcao,-direcao.dot(polo)).normalize();
   cotovelo.copy(origem).addScaledVector(direcao,u).addScaledVector(polo,sqrt(max(0,90000-u*u)));
   tmp.copy(origem);elo(a,tmp,cotovelo,300);elo(b,cotovelo,destino,253);
   m.rotation.set(-1.63+1.61*alto+.218*gesto,-s*(.674-.611*alto),s*.03+alto*(.236*sinal-.051*s)+.12*gesto*s,'ZXY');
  }
  return dose?.visual;
 }
 animar(0);
 return {root,animar};
};
