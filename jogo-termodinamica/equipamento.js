'use strict';
// Cozinha escolar • componentes locais em metros, frente em +Z.
// Os instrumentos são ilustrativos. As leituras pertencem à interface.
function equipamentoMerenda(pai,i){
 const {PI,sin,cos,min,max,abs}=Math,TAU=2*PI,V=(...v)=>new T.Vector3(...v);
 const X=V(1,0,0),Y=V(0,1,0),Z=V(0,0,1),S=[-1,1];
 const preto=0x0f1921,grafite=0x2c414b,borracha=0x19242c,claro=0xe6e3d8;
 const prata=0xdce5e8,ferro=0x89999f,escuro=0x536470,cobre=0xc2764d,latao=0xcda15b;
 const azul=0x1976b7,petroleo=0x0c4557,agua=0x109a99,quente=0xdb581e,mel=0xf2aa39;
 const geometrias=new Map(),grupos=new Map(),pontos=[],acoes=[];
 const luzes=Array.from({length:4},()=>new T.MeshBasicMaterial({toneMapped:false}));
 const branco=new T.MeshBasicMaterial({color:0xf5f1db,toneMapped:false});
 const vidro=new T.MeshStandardMaterial({color:0x88e5fd,transparent:true,opacity:.132,depthWrite:false,
  metalness:.27,roughness:.14,side:T.DoubleSide,envMapIntensity:.85});
 vidro.forceSinglePass=true;
 const root=grupo(pai,['Câmara fria','Trocador de placas','Conjunto motobomba'][i]);
 const metalicas=new Set([prata,ferro,escuro,cobre,latao]);
 // Microtextura das chapas em aço escovado e da pintura epóxi.
 function rugosidade(){
  const pixels=new Uint8Array(128*128*4);
  for(let y=0;y<128;y++)for(let x=0;x<128;x++){
   const v=181+34*sin(y*37.149+x*.13)+21*sin(x*.715+y*3.112)+17*cos(x*3.429+y*1.139);
   const k=(y*128+x)*4;pixels[k]=pixels[k+1]=pixels[k+2]=v;pixels[k+3]=255;
  }
  const t=new T.DataTexture(pixels,128,128);
  t.wrapS=t.wrapT=T.RepeatWrapping;t.generateMipmaps=true;t.magFilter=T.LinearFilter;
  t.minFilter=T.LinearMipmapLinearFilter;t.needsUpdate=true;
  return t;
 }
 const escova=rugosidade();
 function acabamento(metalness,roughness){
  return new T.MeshStandardMaterial({vertexColors:true,metalness,roughness,roughnessMap:escova});
 }
 const inox=acabamento(.72,.43),pintura=acabamento(.283,.536),isolamento=acabamento(.09,.945);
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
  const m=material||(metalicas.has(tom)?inox:tom===borracha?isolamento:pintura);
  if(!grupos.has(p))grupos.set(p,new Map());
  const lotes=grupos.get(p);
  if(!lotes.has(m))lotes.set(m,[]);
  const o=new T.Object3D();o.position.set(x,y,z);
  lotes.get(m).push({ge,o,cor:new T.Color(tom)});return o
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
   const m=new T.Mesh(g,material);m.receiveShadow=true;
   m.castShadow=material===pintura||material===inox||material===isolamento;pai.add(m);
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
 function cilindro(p,c,x,y,z,r,h,eixo=Y,n=24,m){
  const g=forma('c'+n,()=>new T.CylinderGeometry(1,1,1,n));
  const o=peca(p,g,c,x,y,z,m);o.scale.set(r,h,r);
  o.quaternion.setFromUnitVectors(Y,eixo);return o
 }
 function aro(p,c,x,y,z,r,b,eixo=Z,n=32,m){
  const g=forma(['a',r,b,n].join(),()=>new T.TorusGeometry(r,b,6,n));
  const o=peca(p,g,c,x,y,z,m);o.quaternion.setFromUnitVectors(Z,eixo);return o
 }
 function domo(p,c,x,y,z,a,b,d,n=12,m){
  const o=peca(p,forma('o'+n,()=>new T.SphereGeometry(1,n,Math.round(n*.6))),c,x,y,z,m);
  o.scale.set(a,b,d);return o
 }
 function tubo(p,c,r,pts,raio=.229){
  const v=pts.map(a=>V(...a)),curva=new T.CurvePath();let ini=v[0];
  for(let k=1;k<v.length-1;k++){
   const d1=v[k-1].clone().sub(v[k]),d2=v[k+1].clone().sub(v[k]);
   const b=min(raio,.49*d1.length(),.49*d2.length());
   const a=v[k].clone().addScaledVector(d1.normalize(),b),f=v[k].clone().addScaledVector(d2.normalize(),b);
   curva.add(new T.LineCurve3(ini,a));curva.add(new T.QuadraticBezierCurve3(a,v[k],f));ini=f;
  }
  curva.add(new T.LineCurve3(ini,v.at(-1)));
  return peca(p,new T.TubeGeometry(curva,pts.length*7,r,r>.085?18:10,false),c,0,0,0)
 }
 function porcas(p,x,y,z,r,eixo,n,b){
  for(let k=0;k<n;k++){
   const a=TAU*(k+.5)/n,u=cos(a)*r,v=sin(a)*r;
   const px=x+(eixo===X?0:u),py=y+(eixo===Y?0:eixo===X?u:v),pz=z+(eixo===Z?0:v);
   cilindro(p,prata,px,py,pz,b,b*1.703,eixo,6);
  }
 }
 function flange(p,x,y,z,r,eixo=Y,c=ferro,n=8){
  cilindro(p,c,x,y,z,r,.077,eixo);
  cilindro(p,borracha,x,y,z,r+.002,.009,eixo);
  const a=V(x,y,z).addScaledVector(eixo,.044);
  porcas(p,a.x,a.y,a.z,r*.806,eixo,n,min(.031,r*.129));
 }

 const cubo=(...a)=>caixa(root,...a),disco=(...a)=>cilindro(root,...a),bola=(...a)=>domo(root,...a);
 const curva=(...a)=>tubo(root,...a),anel=(...a)=>aro(root,...a);
 function haste(p,c,a,b,r,n=10){
  const u=V(...a),f=V(...b),d=f.clone().sub(u),t=u.lerp(f,.5);
  return cilindro(p,c,t.x,t.y,t.z,r,d.length(),d.normalize(),n)
 }
 function perfil(p,c,x,y,z,pares,eixo=Y,n=32){
  const g=forma(['perfil',n,...pares.flat()].join(),()=>new T.LatheGeometry(pares.map(([r,h])=>new T.Vector2(r,h)),n));
  const o=peca(p,g,c,x,y,z);o.quaternion.setFromUnitVectors(Y,eixo);return o
 }
 function rebites(x,y,z,w,h,r=.009){
  for(const a of S)for(const b of S)disco(prata,x+a*w/2,y+b*h/2,z,r,.012,Z,6)
 }
 function base(tom,l=2.88,d=.91){
  for(const s of S){
   cubo(tom,0,.178,d*s/2,l,.139,.137,.018);
   cubo(ferro,0,.244,d*s/2,l-.024,.013,.146);
   cubo(tom,s*(l/2-.083),.178,0,.157,.134,d,.014);
   for(const a of S){
    const x=(l/2-.153)*a,z=d*s/2;
    disco(borracha,x,.034,z,.099,.068);
    disco(ferro,x,.074,z,.091,.021);
    disco(prata,x,.106,z,.043,.07,Y,6);
    disco(ferro,x,.26,z,.026,.027,Y,6)
   }
  }
  for(const x of [-.58,.57])cubo(tom,x,.179,0,.115,.131,d,.023);
  cubo(preto,0,.18,d/2+.069,.559,.086,.021,.01);
  cubo(claro,0,.18,d/2+.084,.476,.024,.012,.005,luzes[3])
 }
 // O rotor fica atrás de uma grade ou do vidro de inspeção e gira sobre
 // seu próprio eixo. A animação não codifica vazão, pressão ou temperatura.
 function rotor(x,y,z,r,n,cor,vel,grade=false){
  const p=grupo(root,'Rotor',x,y,z);
  for(let k=0;k<n;k++){
   const a=TAU*k/n;
   const o=domo(p,cor,.55*r*cos(a),.55*r*sin(a),0,.431*r,.193*r,.068*r,12);
   o.rotation.set(.33,.12,a+.338,'ZXY')
  }
  cilindro(p,escuro,0,0,0,.237*r,.207*r,Z);
  cilindro(p,prata,0,0,.12*r,.084*r,.042*r,Z,6);
  disco(preto,x,y,z-.158*r,r,.035*r,Z,36);
  anel(ferro,x,y,z,r,.043*r,Z,36);
  if(grade){
   for(let j=1;j<=6;j++)anel(escuro,x,y,z+.221*r,r*(j/6),r*.014,Z,42);
   for(let j=0;j<4;j++)cubo(grafite,x,y,z+.207*r,2*r,.041*r,.028*r).rotation.z=PI*j/4
  }
  acoes.push(t=>p.rotation.z=(t*vel)%TAU)
 }
 // Indicadores e mostradores sem texto ou escala numérica.
 function mostrador(k,x,y,z,tom,modo,rot){
  const r=.151;
  disco(escuro,x,y,z-.063,r+.013,.11,Z,44);
  disco(borracha,x,y,z-.013,r+.016,.026,Z,44);
  disco(prata,x,y,z+.005,r+.001,.014,Z,44);
  anel(latao,x,y,z+.019,r-.007,.008);
  disco(claro,x,y,z+.018,.133,.009,Z,48,branco);
  for(let j=0;j<25;j++){
   const a=(1.24-1.48*j/24)*PI,p=j%4===0;
   cubo(j>20?quente:grafite,x+.109*cos(a),y+.109*sin(a),z+.024,p?.026:.013,p?.006:.004,.003).rotation.z=a
  }
  const d=grupo(root,'Ponteiro',x,y,z+.035);
  caixa(d,tom,.035,0,0,.126,.011,.004,.002);
  cilindro(d,preto,0,0,.002,.021,.011,Z);
  cilindro(d,prata,0,0,.012,.009,.008,Z);
  cubo(preto,x,y-.069,z+.031,.07,.033,.009,.004);
  cubo(claro,x,y-.069,z+.039,.051,.016,.007,.003,luzes[k]);
  if(modo==='temperatura'){
   // Marca geométrica do bulbo e sua haste.
   disco(tom,x+.076,y-.046,z+.033,.013,.008,Z,14);
   cubo(tom,x+.076,y-.024,z+.033,.01,.048,.009)
  }
  anel(claro,x,y,z+.023,.138,.0038,Z,44,luzes[k]);
  disco(claro,x,y,z+.054,.132,.003,Z,48,vidro);
  pontos[k]=V(x,y,z+.057);
  acoes.push(t=>d.rotation.z=rot+.014*sin(t*1.9+k))
 }
 function medidor(x,y,z,r,c,eixo){
  const sinal=.199;
  disco(c,x,y,z,r+.041,.257,eixo,32);
  for(const s of S){
   const e=V(x,y,z).addScaledVector(eixo,.152*s);
   flange(root,...e.toArray(),r+.052,eixo,ferro)
  }
  disco(grafite,x,y,z+.127,.108,.197,Z);
  disco(c,x,y,z+.227,sinal,.121,Z,44);
  disco(prata,x,y,z+.289,.184,.017,Z,40);
  disco(preto,x,y,z+.306,.15,.021,Z,40);
  rotor(x,y,z+.341,.125,6,0xd5ede3,4.48);
  disco(claro,x,y,z+.366,.137,.008,Z,40,vidro);
  anel(claro,x,y,z+.335,.15,.007,Z,40,luzes[0]);
  porcas(root,x,y,z+.313,.168,Z,8,.009);
  pontos[0]=V(x,y,z+.372)
 }
 function termometro(k,x,y,z,tom,angulo){
  disco(ferro,x,y,z,.096,.169,X);
  disco(latao,x,y,z+.167,.037,.228,Z,8);
  anel(escuro,x,y,z+.209,.051,.011);
  mostrador(k,x,y,z+.362,tom,'temperatura',angulo)
 }
 function tomada(x,y,z,eixo,r=.082){
  flange(root,x,y,z,r+.056,eixo);
  const e=V(x,y,z).addScaledVector(eixo,Math.sign(x)*.043);
  disco(preto,...e.toArray(),r*.889,.009,eixo,28);
  aro(root,prata,...e.toArray(),r*.933,.009,eixo)
 }
 function piloto(x,y,z,c=petroleo){
  disco(c,x,y,z,.087,.055,Z,22);
  disco(preto,x,y,z+.03,.069,.024,Z);
  disco(claro,x,y,z+.048,.048,.016,Z,24,luzes[3]);
  anel(prata,x,y,z+.049,.061,.007)
 }
 function camara(){
  const x=-.541,frente=.47;
  const gelo=new T.MeshBasicMaterial({color:0xccf4fc});
  base(petroleo,2.978,.909);
  // Portas isotérmicas, forro, guarnições e evaporador da câmara.
  cubo(ferro,x,1.186,-.48,1.967,1.911,.146,.059);
  cubo(0xc6e3dd,x,1.201,-.399,1.844,1.81,.027);
  for(const s of S){
   cubo(prata,x+.931*s,1.19,0,.113,1.914,1.02,.047);
   cubo(agua,x+.986*s,1.195,.359,.016,1.79,.092,.007);
   cubo(grafite,x+.932*s,1.164,.502,.079,1.596,.024,.009);
   cubo(claro,x+.861*s,1.097,.279,.021,1.267,.034,.01,gelo);
   for(let j=0;j<7;j++)cubo(escuro,x+.989*s,.57+j*.056,-.072,.012,.016,.508);
  }
  cubo(prata,x,2.014,.007,1.975,.32,1.126,.045);
  cubo(agua,x,1.969,.571,1.962,.336,.075,.023);
  cubo(petroleo,x,2.13,.576,1.914,.033,.078,.014);
  cubo(preto,x,.386,0,1.917,.202,.994,.017);
  cubo(ferro,x,.375,.513,1.921,.226,.074,.014);
  for(let j=0;j<6;j++)cubo(grafite,-1.093,.309+.027*j,.555,.667,.013,.013);
  cubo(ferro,x,1.783,-.046,1.816,.117,.814,.012);
  for(let j=0;j<17;j++)cubo(escuro,x-.661+j*.0825,1.756,.372,.062,.037,.032,.008);
  for(const s of S){
   const u=x+s*.444;
   cubo(agua,u,1.114,-.404,.784,1.193,.036);
   for(let j=0;j<8;j++)cubo(0x69aba8,u,.567+j*.151,-.381,.681,.009,.012);
   cubo(claro,u,1.719,.243,.772,.013,.054,0,gelo);
   for(const k of S){
    cubo(borracha,u+k*.433,1.119,frente,.061,1.371,.078,.015);
    cubo(prata,u+k*.433,1.119,frente+.035,.041,1.374,.038,.012);
    cubo(grafite,u,1.119+k*.662,frente,.88,.059,.08,.016);
    cubo(ferro,u,1.119+k*.667,frente+.035,.884,.047,.038,.009);
    cubo(escuro,u+s*.433,1.094+k*.449,.534,.083,.144,.044,.017);
    disco(prata,u+s*.452,1.094+k*.449,.564,.022,.135);
   }
   cubo(claro,u,1.115,.46,.817,1.279,.015,0,vidro);
   const puxador=x+.099*s;
   curva(prata,.022,[[puxador,.873,.484],[puxador,.873,.638],[puxador,1.317,.638],[puxador,1.317,.484]],.054);
   for(const y of [.873,1.317])disco(escuro,puxador,y,.496,.04,.058,Z);
   disco(petroleo,puxador,1.095,.638,.026,.292,Y,14);
  }
  // Prateleiras vazadas, caixas retornáveis, hortaliças e laticínios.
  for(let j=0;j<4;j++){
   const y=.507+.296*j;
   cubo(prata,x,y,.019,1.77,.027,.757,.008);
   cubo(escuro,x,y+.012,.399,1.756,.047,.023,.008);
   for(let k=0;k<8;k++)cubo(ferro,x-.759+k*.217,y+.018,.028,.009,.014,.706);
   for(const s of S){
    const u=x+.437*s;
    if(j===3){
     for(let k=0;k<5;k++){
      const a=u+(k-2)*.141;
      disco(claro,a,y+.109,.213,.059,.166,Y,14);
      perfil(root,claro,a,y,.213,[[.059,.192],[.056,.207],[.028,.234],[.027,.26]],Y,16);
      disco(s<0?azul:agua,a,y+.259,.213,.033,.029,Y,16);
      disco(s<0?agua:mel,a,y+.118,.213,.061,.049,Y,16)
     }
    }else if(j===0){
     cubo(ferro,u,y+.123,.029,.739,.211,.593,.043);
     cubo(prata,u,y+.224,.029,.77,.046,.617,.02);
     cubo(petroleo,u,y+.153,.33,.18,.058,.013,.005);
     cubo(claro,u,y+.153,.338,.112,.024,.007)
    }else{
     const cx=j===1?0x177576:0x386f9e;
     cubo(cx,u,y+.061,.085,.724,.065,.55,.021);
     for(const a of S)cubo(cx,u+a*.346,y+.109,.085,.036,.106,.553,.012);
     for(let k=0;k<7;k++)cubo(cx,u+(k-3)*.111,y+.113,.345,.029,.091,.024);
     cubo(cx,u,y+.149,.084,.739,.033,.574,.015);
     for(let k=0;k<9;k++){
      const a=u+((k%5)-2)*.137+(k>4?.057:0),h=y+.187+.011*cos(k*9),z=k>4?.09:.249;
      const cor=(j===1?s>0?0xe74d36:0xf8ad3d:s<0?0x76a743:0xa6be45);
      bola(cor,a,h,z,.069,.059,.069,9);
      if(j===2)bola(0x548e38,a+.035,h+.023,z+.021,.041,.047,.038,8).rotation.z=.81;
      bola(0x3c8836,a-.021,h+.055,z,.029,.012,.012,7).rotation.z=-.28
     }
    }
   }
  }
  // Mostrador térmico. O floco distingue a leitura da outra caixa elétrica.
  cubo(petroleo,-.992,1.953,.612,.706,.242,.071,.029);
  cubo(preto,-.992,1.953,.653,.635,.189,.024,.011);
  for(let j=0;j<3;j++)cubo(claro,-1.19,1.953,.673,.106,.011,.008,0,gelo).rotation.z=j*PI/3;
  for(let j=0;j<10;j++){
   const a=-1.065+j*.037;
   cubo(claro,a,1.944,.673,.021,.061+.029*cos(j*.537),.012,.004,j<6?gelo:isolamento)
  }
  cubo(claro,-.992,1.852,.646,.453,.023,.018,.007,luzes[0]);pontos[0]=V(-.992,1.953,.681);
  piloto(.221,1.969,.619);
  for(const u of [-.43,-.128]){
   disco(petroleo,u,1.968,.614,.123,.023,Z,28);
   rotor(u,1.968,.644,.104,5,ferro,-6.83,true)
  }
  // Plaqueta metálica rebitada, sem valores impressos.
  cubo(grafite,-.089,.377,.558,.742,.19,.027,.009);
  cubo(latao,-.089,.377,.576,.714,.17,.012,.005);
  rebites(-.089,.377,.589,.66,.127,.01);
  for(let k=0;k<5;k++){
   cubo(escuro,-.05,.334+k*.021,.584,.432-.031*(k%2),.005,.004)
  }
  anel(escuro,-.345,.377,.585,.044,.005,Z,14);
  cubo(claro,-.345,.377,.586,.052,.017,.009,.003,luzes[2]);
  pontos[2]=V(-.089,.377,.586);
  // Compartimento do condensador. O compressor está sobre apoios de borracha.
  const c=.991;
  cubo(petroleo,c,1.133,-.486,1.023,1.821,.116,.039);
  for(let j=0;j<14;j++)cubo(ferro,.532+j*.07,1.097,-.557,.027,1.532,.053,.009);
  cubo(escuro,c,.296,0,1.018,.091,.961,.027);
  for(const a of S)for(const b of S)cubo(petroleo,c+.471*a,1.093,.425*b,.069,1.611,.074,.014);
  cubo(ferro,c,.965,0,1.009,.046,.957,.016);
  for(const s of S){
   disco(borracha,.868+s*.157,.37,.056,.063,.079);
   disco(ferro,.868+s*.157,.417,.056,.067,.039)
  }
  perfil(root,borracha,.868,.42,.056,[[0,0],[.157,0],[.198,.022],[.217,.073],[.217,.346],[.207,.378],[.153,.419],[0,.431]],Y,32);
  anel(escuro,.868,.719,.056,.219,.02,Y);
  cubo(preto,.791,.607,.245,.161,.192,.134,.025);
  cubo(grafite,.79,.609,.32,.114,.126,.025,.008);rebites(.79,.608,.336,.079,.084,.007);
  disco(cobre,1.289,.618,-.095,.075,.432);
  for(const y of [.416,.766])anel(ferro,1.289,y,-.095,.078,.012,Y);
  curva(cobre,.025,[[.997,.79,.125],[1.151,.796,.266],[1.306,.787,.216],[1.306,.811,-.095]],.067);
  curva(grafite,.035,[[.717,.751,.149],[.561,.753,.247],[.561,.59,.265],[.38,.59,.22]]);
  curva(cobre,.017,[[1.289,.451,-.095],[1.286,.385,.314],[1.35,.467,.351],[1.35,1.211,.321]],.075);
  for(const s of S){
   const a=.561+(.5+.5*s)*.837;
   for(let j=0;j<11;j++)cubo(prata,a+j*.002,1.024+j*.056,.254,.075,.027,.149)
  }
  cubo(escuro,c,1.342,-.022,.962,.764,.66,.051);
  disco(borracha,c,1.346,.328,.367,.068,Z,48);
  rotor(c,1.346,.409,.327,7,ferro,-5.03,true);
  cubo(agua,c,1.923,0,1.025,.437,1.036,.045);
  cubo(petroleo,c,1.929,.523,.873,.335,.051,.022);
  cubo(prata,c,1.929,.552,.814,.298,.032,.014);
  cubo(preto,c,1.942,.573,.676,.201,.028,.012);
  rebites(c,1.928,.574,.754,.238);
  for(let j=0;j<4;j++)cubo(claro,.768+j*.088,1.946,.591,.046,.087,.015,.006,j<3?gelo:isolamento);
  for(const s of S)cubo(claro,1.187+s*.031,1.945,.598,.049,.028,.008,.003,luzes[1]).rotation.z=-.92;
  cubo(claro,c,1.796,.555,.465,.018,.018,.004,luzes[1]);
  pontos[1]=V(c,1.942,.588)
 }
 // Abraçadeiras, volante de isolamento e suportes articulados dos tubos.
 function apoio(x,y,z,cor){
  cubo(ferro,x,.253,z,.16,.05,.218,.014);
  cubo(escuro,x,(y+.213)/2,z,.063,y-.213,.083,.011);
  for(const s of S){
   disco(prata,x,.285,z+s*.077,.016,.026,Y,6);
   disco(latao,x,y-.071,z+s*.096,.011,.089,Y,6)
  }
  cubo(ferro,x,y-.115,z,.087,.028,.233,.011);
  disco(cor,x,y,z,.103,.072,X);
  anel(prata,x,y,z,.104,.012,X)
 }
 function volante(x,y,z,c){
  disco(ferro,x,y,z,.112,.178,X);
  disco(latao,x,y+.113,z,.048,.121,Y,8);
  disco(escuro,x,y+.195,z,.021,.107);
  anel(c,x,y+.243,z,.122,.012,Y,32);
  for(let k=0;k<3;k++){
   const a=k*PI/3;
   haste(root,c,[x+.119*cos(a),y+.243,z+.119*sin(a)],[x-.119*cos(a),y+.243,z-.119*sin(a)],.007)
  }
  disco(prata,x,y+.255,z,.019,.027,Y,6)
 }
 function trocador(){
  base(0x284459,2.995,.985);
  const tampo=.517;
  // Duas cabeceiras e pés travam o pacote. Os tirantes permanecem
  // externos às placas. As aletas deixam as juntas finas à vista.
  for(const s of S){
   const x=s*tampo;
   cubo(grafite,x,.298,0,.297,.092,1.012,.011);
   cubo(ferro,x,.358,0,.188,.063,.758,.018);
   cubo(ferro,x,1.101,0,.127,1.496,.95,.062);
   cubo(prata,x+s*.064,1.101,0,.027,1.402,.872,.013);
   for(const a of S){
    cubo(escuro,x,1.12,.461*a,.119,1.361,.055,.016);
    cubo(latao,x,1.12,.492*a,.022,1.273,.015,.004);
    for(const k of S)disco(prata,x+.086*k,.35,a*.419,.021,.035,Y,6);
   }
   for(const y of [.627,1.106,1.585])for(const l of S){
    disco(ferro,x+s*.11,y,.327*l,.023,.09,X,6)
   }
   curva(escuro,.017,[[x,1.839,-.128],[x,1.936,-.128],[x,1.936,.128],[x,1.839,.128]],.034)
  }
  const n=26;
  for(let k=0;k<n;k++){
   const x=(k-(n-1)/2)*.034;
   cubo(k%2===0?prata:ferro,x,1.102,0,.026,1.347,.734,.012);
   cubo(grafite,x,1.1,0,.035,1.29,.694,.016);
   // Lábios estampados das placas.
   for(const s of S)cubo(prata,x,1.1,.369*s,.008,1.299,.008)
  }
  for(const s of S)for(const y of [.473,.832,1.365,1.746]){
   const z=s*.414;
   disco(ferro,0,y,z,.021,1.441,X,16);
   for(const a of S){
    disco(escuro,.599*a,y,z,.062,.028,X,20);
    disco(latao,.631*a,y,z,.047,.058,X,6);
    for(let j=0;j<5;j++)disco(prata,(.679+j*.009)*a,y,z,.023,.0035,X,10)
   }
  }
  // Circuito de serviço na face posterior, com duas conexões opostas.
  const atras=-.254;
  curva(cobre,.067,[[-.558,1.581,atras],[-.922,1.581,atras],[-.922,.742,atras],[-1.62,.742,atras]],.168);
  curva(cobre,.067,[[.558,.516,atras],[.911,.516,atras],[.911,1.788,atras],[1.616,1.788,atras]],.169);
  for(const s of S){
   const y=s<0?.742:1.788;
   tomada(s*1.612,y,atras,X,.067);
   volante(s*1.255,y,atras,petroleo);
   flange(root,.716*s,s<0?1.581:.516,atras,.119,X);
   apoio(1.427*s,y,atras,ferro)
  }
  // Água entra por baixo, atravessa o pacote e sai pelo alto.
  const frente=.172;
  curva(prata,.082,[[-1.638,1.773,frente],[-1.25,1.773,frente],[-1.25,.591,frente],[-.554,.591,frente]],.144);
  curva(prata,.082,[[.556,1.547,frente],[1.24,1.547,frente],[1.24,.529,frente],[1.623,.529,frente]],.156);
  for(const s of S){
   const y=s<0?1.773:.529,c=s<0?azul:quente;
   tomada(s*1.615,y,frente,X,.082);
   disco(c,s*1.495,y,frente,.084,.092,X);
   disco(c,s*.717,s<0?.591:1.547,frente,.084,.071,X);
   flange(root,s*.645,s<0?.591:1.547,frente,.147,X);
   apoio(1.442*s,y,frente,escuro)
  }
  medidor(-1.25,1.289,frente,.082,petroleo,Y);
  termometro(1,-.916,.591,frente,azul,2.426);
  termometro(2,.948,1.547,frente,quente,.758);
  flange(root,1.24,.823,frente,.132,Y);
  disco(quente,1.24,1.083,frente,.084,.301);
  for(const y of [.97,1.184])anel(ferro,1.24,y,frente,.086,.007,Y);
  // Visor de passagem em linha. As pás são vistas pela mesma face de leitura.
  for(const y of [.825,.879])disco(azul,-1.25,y,frente,.086,.034,Y);
  piloto(.521,1.096,.526,escuro)
 }
 function manometro(k,x,y,z,h,tom,angulo){
  disco(ferro,x,y,z,.106,.126,X);
  disco(latao,x,y+.144,z,.037,.135,Y,8);
  disco(escuro,x,y+.205,z,.043,.058,Y,8);
  curva(prata,.018,[[x,y+.197,z],[x,h,z],[x,h,.298]],.048);
  disco(latao,x,h,.233,.037,.073,Z,8);
  mostrador(k,x,h,.393,tom,'pressao',angulo)
 }
 function motobomba(){
  const motor=0x164588,tampa=0x11305b,laranja=0xe4521e;
  base(0x283e4a,3.062,1.112);
  const y=.794,z=-.068;
  // Isoladores de vibração e chapas de fixação do motor e da bomba.
  for(const x of [-.273,.51,1.05]){
   cubo(ferro,x,.273,0,.217,.047,1.155,.015);
   for(const s of S){
    disco(borracha,x,.329,s*.284,.076,.077,Y,20);
    disco(ferro,x,.371,s*.284,.079,.036);
    disco(latao,x,.397,s*.284,.026,.026,Y,6);
    haste(root,x<0?laranja:motor,[x,.363,s*.263],[x,.598,z+s*.186],.075,6)
   }
   cubo(x<0?escuro:tampa,x,.414,z,.163,.106,.704,.032)
  }
  // Motor aletado com tampa ventilada, caixa de ligação e conduíte flexível.
  perfil(root,motor,.796,y,z,[[0,-.522],[.232,-.522],[.289,-.468],[.316,-.394],[.316,.364],[.282,.441],[0,.441]],X,44);
  for(const a of S){
   const x=.796+a*.374;
   disco(tampa,x,y,z,.343,.076,X,40);
   anel(ferro,x+.033*a,y,z,.331,.011,X,42);
   porcas(root,x+a*.044,y,z,.29,X,10,.018)
  }
  for(let j=0;j<26;j++){
   const a=j*TAU/26;
   cubo(motor,.798,y+.332*cos(a),z+.332*sin(a),.647,.071,.019,.008).rotation.x=a
  }
  cubo(tampa,.825,1.128,z,.393,.18,.352,.025);
  cubo(motor,.825,1.221,z,.418,.055,.373,.021);
  cubo(ferro,.83,1.142,.111,.297,.114,.017,.008);
  rebites(.83,1.142,.126,.243,.076);
  for(let j=0;j<6;j++)cubo(tampa,.741+.034*j,1.15,.124,.014,.052,.007).rotation.z=-.395;
  disco(latao,1.062,1.127,z,.052,.107,X,8);
  curva(borracha,.021,[[1.092,1.126,z],[1.26,1.106,z],[1.338,.997,-.402],[1.285,.426,-.441],[1.12,.266,-.521]],.091);
  disco(escuro,1.286,y,z,.314,.111,X,40);
  disco(preto,1.351,y,z,.312,.068,X,40);
  const helice=grupo(root,'Ventoinha',1.384,y,z);
  for(let k=0;k<8;k++){
   const a=k*TAU/8;
   domo(helice,ferro,0,.165*cos(a),.165*sin(a),.025,.139,.057,12).rotation.set(a+.25,.163,.073,'XYZ');
  }
  cilindro(helice,latao,.038,0,0,.068,.052,X);
  acoes.push(t=>helice.rotation.x=(-t*6.31)%TAU);
  for(let j=0;j<6;j++)anel(tampa,1.473,y,z,.062+.049*j,.007,X,36);
  for(let k=0;k<8;k++){
   const a=k*TAU/8;
   haste(root,tampa,[1.484,y,z],[1.484,y+.299*cos(a),z+.299*sin(a)],.007);
   haste(root,motor,[1.281,y+.31*cos(a),z+.31*sin(a)],[1.468,y+.31*cos(a),z+.31*sin(a)],.013)
  }
  // Eixo, acoplamento elástico e proteção vazada.
  disco(ferro,.115,y,z,.061,.496,X);
  const eixo=grupo(root,'Acoplamento',.084,y,z);
  for(const s of S){
   cilindro(eixo,escuro,s*.083,0,0,.12,.118,X);
   cilindro(eixo,mel,s*.023,0,0,.104,.051,X);
   for(let j=0;j<6;j++){
    const a=j*TAU/6;
    caixa(eixo,prata,s*.086,.113*cos(a),.113*sin(a),.058,.017,.021).rotation.x=a
   }
  }
  acoes.push(t=>eixo.rotation.x=(t*6.31)%TAU);
  for(const s of S)anel(mel,.079+s*.159,y,z,.167,.012,X);
  for(let j=0;j<20;j++){
   const a=j*TAU/20;
   cubo(mel,.082,y+.166*cos(a),z+.166*sin(a),.331,.012,.016).rotation.x=a
  }
  // Voluta de bombeamento e saída tangencial.
  const cx=-.314;
  perfil(root,laranja,cx,y,z,[[0,-.279],[.125,-.279],[.15,-.23],[.273,-.176],[.306,-.152],
   [.328,-.086],[.332,.066],[.304,.122],[.18,.194],[.128,.23],[0,.23]],X,48);
  const espiral=[];
  for(let j=0;j<=22;j++){
   const a=4.59+j*.272,r=.202+j*.004;
   espiral.push([cx,y+r*cos(a),z+r*sin(a)])
  }
  curva(laranja,.08,espiral,.031);
  disco(escuro,cx-.159,y,z,.34,.067,X,40);
  disco(laranja,cx-.193,y,z,.325,.031,X,40);
  anel(latao,cx-.212,y,z,.276,.01,X,40);
  porcas(root,cx-.221,y,z,.297,X,12,.018);
  perfil(root,laranja,cx-.216,y,z,[[.133,-.162],[.137,-.106],[.158,-.071],[.21,-.024],[.254,0]],X);
  for(let k=0;k<6;k++){
   const a=TAU*k/6;
   haste(root,laranja,[cx-.225,y+.235*cos(a),z+.235*sin(a)],[cx-.323,y+.111*cos(a),z+.111*sin(a)],.013)
  }
  disco(latao,cx,y,.29,.058,.087,Z,6);
  piloto(cx,y,.347,escuro);
  // Coletor de sucção e primeira tomada de pressão.
  disco(ferro,-1.113,y,z,.116,1.066,X,40);
  tomada(-1.615,y,z,X,.115);
  flange(root,-.705,y,z,.194,X,ferro);
  for(const x of [-.834,-1.479])disco(azul,x,y,z,.118,.076,X);
  apoio(-1.397,y,z,petroleo);
  manometro(1,-1.119,y,z,1.254,azul,2.456);
  // Recalque e medidor de vazão sobre a carcaça.
  const saida=.157;
  curva(laranja,.105,[[cx,.795,saida],[cx,1.266,saida]],.114);
  curva(prata,.087,[[cx,1.246,saida],[cx,1.531,saida],[1.628,1.531,saida]],.159);
  flange(root,cx,1.249,saida,.179,Y,laranja,8);
  tomada(1.614,1.531,saida,X,.087);
  for(const x of [.294,1.433])disco(laranja,x,1.531,saida,.089,.101,X);
  volante(.579,1.531,saida,quente);
  medidor(1.047,1.531,saida,.087,motor,X);
  manometro(2,.063,1.531,saida,1.933,quente,1.082);
  // Tirante do coletor, atrás do motor.
  cubo(escuro,1.315,.823,-.491,.069,1.142,.073,.011);
  cubo(ferro,1.315,1.39,-.135,.09,.063,.819,.013);
  disco(ferro,1.315,1.531,saida,.106,.061,X);
  for(const s of S)disco(prata,1.315,1.442,saida+.087*s,.009,.111,Y,8)
 }
 if(i===0)camara();else if(i===1)trocador();else motobomba();
 montar();
 function animar(t,ativo,feito){
  for(const acao of acoes)acao(t);
  for(let j=0;j<4;j++){
   const foco=j===ativo;
   luzes[j].color.setHex(feito?(foco?0x9dffde:0x22e8ae):foco?0xffdc65:j===3?0xff991e:0xd4862f);
   if(foco)luzes[j].color.multiplyScalar(1+.071*(1+sin(2.43*t)))
  }
 }
 animar(0,-1,false);
 return {root,pontos,animar}
}
