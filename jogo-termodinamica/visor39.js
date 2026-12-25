'use strict';
// Ponto de Neve. As alturas ilustram os volumes das fases, com vg/vf = 5.
// O título é a fração de massa de vapor. O visor não tem uma régua de título.
const visor39=(()=>{
 const pi=Math.PI,tau=2*pi,{cos,sin}=Math;
 function criar(){
  const raiz=new T.Group(),embolo=new T.Group(),base=.53,R=.177;
  raiz.name='Visor de fases';embolo.name='Êmbolo';raiz.add(embolo);
  const gelo=0xd9eff2,aco=0x788b96,prata=0xe9ecdf,azul=0x0c5060,coral=0xe45432,
   escuro=0x0b2531,preto=0x111b26,latao=0xd99235,ouro=0xf4bf54,creme=0xfff0ca;
  const V=(...a)=>new T.Vector3(...a);
  const lotes=[],formas=new Map(),mat=new T.Matrix4(),nm=new T.Matrix3(),q=new T.Quaternion(),
   ponto=V(),normal=V(),tom=new T.Color(),eixo=V(0,1,0),cubo=new T.BoxGeometry();
  function malha(g,m,nome,pai=raiz,ordem=0){
   const o=new T.Mesh(g,m);pai.add(o);o.name=nome;o.renderOrder=ordem;
   if(!m.transparent)o.castShadow=o.receiveShadow=true;
   return o
  }
  function material(m,r){return new T.MeshStandardMaterial({
   vertexColors:true,metalness:m,roughness:r,envMapIntensity:1.12
  })}
  function lote(nome,m,pai=raiz){
   const b={nome,m,pai,p:[],c:[],n:[],i:[]};lotes.push(b);return b
  }
  const cromo=material(.66,.212),esmalte=material(.29,.31);
  const metal=lote('Aço e latão',cromo),pintura=lote('Fundição esmaltada',esmalte),
   disco=lote('Sapatas do pistão',cromo,embolo),guia=lote('Cursor',esmalte,embolo),
   lampada=lote('Aquecimento',new T.MeshBasicMaterial({vertexColors:true}));
  function forma(id,f){if(!formas.has(id))formas.set(id,f());return formas.get(id)}
  function incluir(l,g,c,x,y,z,w,h,d,rx=0,ry=0,rz=0){
   if(rx!==null)q.setFromEuler(new T.Euler(rx,ry,rz));
   mat.compose(V(x,y,z),q,V(w,h,d));nm.getNormalMatrix(mat);tom.set(c);
   const ini=l.p.length/3,{position:P,normal:N}=g.attributes;
   for(let i=0;i<P.count;i++){
    ponto.fromBufferAttribute(P,i).applyMatrix4(mat);normal.fromBufferAttribute(N,i).applyNormalMatrix(nm);
    // Dois reflexos verticais sugerem as luminárias da bancada no cromado.
    const a=normal.x,b=normal.y;
    const f=l.m===cromo?.65+.19*b+.36*Math.exp(-((a+.46)**2)*55)+.49*Math.exp(-((a-.69)**2)*91):1;
    l.p.push(ponto.x,ponto.y,ponto.z);l.n.push(a,b,normal.z);l.c.push(f*tom.r,f*tom.g,f*tom.b);
   }
   for(const i of g.index.array)l.i.push(ini+i)
  }
  const bloco=(l,c,...args)=>incluir(l,cubo,c,...args);
  function cilindro(l,c,x,y,z,r,h,d='y',k=16){
   const g=forma('c'+k,()=>new T.CylinderGeometry(1,1,1,k));
   incluir(l,g,c,x,y,z,r,h,r,d==='z'?pi/2:0,0,d==='x'?pi/2:0)
  }
  function aro(l,c,x,y,z,r,e,d='y',k=48){
   const g=forma('a'+e/r+':'+k,()=>new T.TorusGeometry(1,e/r,6,k));
   incluir(l,g,c,x,y,z,r,r,r,d==='y'?pi/2:0,d==='x'?pi/2:0)
  }
  function barra(l,c,a,b,r,k=8){
   const v=b.clone().sub(a),d=v.length(),centro=a.clone().lerp(b,.5);
   q.setFromUnitVectors(eixo,v.normalize());
   incluir(l,forma('c'+k,()=>new T.CylinderGeometry(1,1,1,k)),c,centro.x,centro.y,centro.z,r,d,r,null)
  }
  function curva(l,c,p,r,k=18){
   const g=new T.TubeGeometry(new T.CatmullRomCurve3(p.map(a=>V(...a))),k,r,10);
   incluir(l,g,c,0,0,0,1,1,1);g.dispose()
  }
  function perfil(l,c,p){
   const g=new T.LatheGeometry(p.map(([r,h])=>new T.Vector2(r,h)),64);
   incluir(l,g,c,0,0,0,1,1,1);g.dispose()
  }
  function porca(l,x,y,z,r){
   cilindro(l,aco,x,y,z,r*1.24,.004,'y',12);
   cilindro(l,prata,x,y+.007,z,r,.012,'y',6);
   cilindro(l,escuro,x,y+.014,z,r*.54,.003,'y',8)
  }
  // Sapata apoiada no balcão, isolador e anel de aquecimento.
  cilindro(pintura,preto,0,.309,0,.217,.018,'y',48);
  cilindro(metal,prata,0,.328,0,.235,.021,'y',48);
  aro(metal,aco,0,.333,0,.233,.005);
  perfil(pintura,azul,[[.229,.338],[.229,.356],[.223,.364],[.209,.372],[.203,.389],[.203,.428],[.213,.449]]);
  aro(metal,latao,0,.366,0,.218,.005);
  cilindro(pintura,escuro,0,.455,0,.218,.032,'y',48);
  cilindro(metal,gelo,0,.479,0,.237,.021,'y',48);
  cilindro(metal,aco,0,.497,0,.212,.018,'y',48);
  cilindro(metal,latao,0,.513,0,.201,.022,'y',48);
  cilindro(pintura,preto,0,.526,0,.188,.008,'y',64);
  aro(metal,ouro,0,.52,0,.196,.005);
  for(let i=0;i<18;i++){
   const a=tau*(i+.5)/18;
   bloco(pintura,escuro,.204*sin(a),.408,.204*cos(a),.044,.042,.006,0,a);
   bloco(lampada,0xffffff,.208*sin(a),.408,.208*cos(a),.033,.013,.003,0,a);
  }
  for(let i=0;i<12;i++){
   const a=(i+.5)*tau/12;
   for(const y of [.49,2.232])porca(metal,.221*sin(a),y,.221*cos(a),.011);
  }
  for(const s of [-1,1]){
   // Tirantes laterais e pernas traseiras. Frente sem barras nem escala.
   for(const z of [-.089,.038]){
    const x=(z>0?.222:.202)*s;
    cilindro(metal,prata,x,1.328,z,.009,1.728);
    for(const y of [.516,2.161]){
     cilindro(metal,aco,x,y,z,.017,.069);
     cilindro(metal,ouro,x,y,z,.019,.025,'y',6);
    }
   }
   bloco(pintura,azul,s*.226,.456,-.029,.079,.059,.199);
   bloco(metal,gelo,s*.222,2.203,-.029,.076,.036,.196);
   for(const y of [.459,2.203])cilindro(metal,prata,s*.227,y,.079,.011,.018,'z',6);
   // Conexões externas do aquecedor embutido no pedestal.
   const cor=s<0?0xc96b36:0x2d95a6;
   curva(metal,cor,[[s*.19,.403,-.061],[s*.251,.403,-.061],[s*.273,.386,-.068],
    [s*.274,.367,-.105],[s*.274,.364,-.162],[s*.274,.386,-.211],[s*.274,.474,-.212]],.016);
   cilindro(metal,latao,s*.237,.403,-.061,.03,.036,'x',6);
   cilindro(metal,prata,s*.274,.446,-.212,.023,.029,'y',6);
   cilindro(pintura,preto,s*.274,.476,-.212,.018,.012);
  }
  // Cabeçote superior e bucha central de guia da haste.
  cilindro(pintura,preto,0,2.185,0,.192,.016,'y',64);
  cilindro(metal,latao,0,2.198,0,.207,.013,'y',48);
  cilindro(metal,prata,0,2.218,0,.237,.028,'y',48);
  cilindro(pintura,azul,0,2.246,0,.193,.029,'y',48);
  perfil(metal,prata,[[.197,2.246],[.196,2.253],[.181,2.27],[.146,2.283],[.115,2.289],[.077,2.289]]);
  cilindro(metal,latao,0,2.288,0,.084,.028,'y',24);
  cilindro(metal,aco,0,2.331,0,.051,.083,'y',28);
  aro(metal,prata,0,2.367,0,.05,.005,'y',28);
  cilindro(metal,latao,0,2.381,0,.047,.018,'y',8);
  // Volante de isolamento travado por lingueta e lacre de latão.
  cilindro(metal,aco,0,2.232,.212,.02,.093,'z');
  cilindro(metal,latao,0,2.232,.234,.024,.025,'z',6);
  aro(pintura,coral,0,2.232,.269,.053,.007,'z',32);
  for(let i=0;i<5;i++){
   const a=tau*i/5;
   barra(pintura,coral,V(0,2.232,.259),V(.053*sin(a),2.232+.053*cos(a),.269),.005)
  }
  cilindro(pintura,coral,0,2.232,.268,.017,.028,'z');
  cilindro(metal,prata,0,2.232,.286,.011,.009,'z',6);
  curva(metal,ouro,[[.043,2.263,.263],[.057,2.261,.281],[.07,2.239,.269],[.084,2.227,.224],[.083,2.218,.193]],.0025,9);
  bloco(metal,latao,.068,2.238,.261,.024,.035,.011,0,-.16,-.23);
  cilindro(metal,creme,.068,2.243,.267,.005,.005,'z',8);
  // A face inferior do pistão coincide com o teto do sistema.
  cilindro(disco,prata,0,.006,0,R,.012,'y',64);
  cilindro(guia,preto,0,.016,0,.176,.008,'y',64);
  cilindro(disco,latao,0,.032,0,.174,.024,'y',64);
  aro(disco,ouro,0,.038,0,.174,.003);
  cilindro(guia,escuro,0,.048,0,.1765,.008,'y',64);
  cilindro(disco,prata,0,.056,0,.172,.008,'y',64);
  cilindro(disco,aco,0,.061,0,.058,.011,'y',24);
  for(let i=0;i<10;i++)cilindro(disco,gelo,.119*sin(tau*i/10),.06,.119*cos(tau*i/10),.008,.007,'y',6);
  // Marcador externo magnético acompanha o êmbolo pela guia lateral.
  cilindro(guia,azul,.222,.006,.038,.021,.057);
  cilindro(guia,ouro,.222,.006,.038,.023,.021);
  bloco(guia,coral,.231,0,.072,.076,.021,.028);
  for(const s of [-1,1])bloco(guia,creme,.193,.006*s,.077,.027,.007,.022,0,0,s*.494);
  for(const l of lotes){
   const g=new T.BufferGeometry();
   for(const [k,d] of [['position',l.p],['normal',l.n],['color',l.c]])g.setAttribute(k,new T.Float32BufferAttribute(d,3));
   g.setIndex(l.i);g.computeBoundingSphere();
   malha(g,l.m,l.nome,l.pai)
  }
  // A haste visível termina na bucha do cabeçote.
  const haste=malha(new T.CylinderGeometry(.026,.026,1,24),
   new T.MeshStandardMaterial({color:0xdce7e9,metalness:.58,roughness:.19}),'Haste');
  // Perfis de transparência independentes para o vidro e as duas fases.
  // Nenhum mapa externo. As duas faces do vidro têm ordem explícita.
  function textura(f,w=256,h=64){
   const arr=new Uint8Array(w*h*4);
   for(let i=0;i<h;i++)for(let j=0;j<w;j++){
    const k=4*(w*i+j),u=j/(w-1),v=i/(h-1),[r,g,b,a]=f(u,v);
    arr[k]=Math.min(255,r);arr[k+1]=Math.min(255,g);arr[k+2]=Math.min(255,b);arr[k+3]=Math.min(255,a*255)
   }
   const m=new T.DataTexture(arr,w,h);
   m.colorSpace=T.SRGBColorSpace;m.wrapS=T.RepeatWrapping;
   m.minFilter=m.magFilter=T.LinearFilter;m.needsUpdate=true;return m
  }
  function transparente(t,op=1,lado=T.FrontSide){
   return new T.MeshBasicMaterial({map:t,transparent:true,opacity:op,side:lado,depthWrite:false})
  }
  const faixa=(x,c,r)=>Math.exp(-(((x-c)/r)**2));
  const reflexo=textura((u,v)=>{
   const ang=tau*(u-.5),x=sin(ang),margem=Math.abs(x)**9;
   const brilho=faixa(x,-.78,.057)*.53+faixa(x,-.64,.013)*.50+faixa(x,.84,.023)*.49+
    faixa(x,.922,.07)*.29+faixa(x,.232,.214)*.076;
   const luz=.76+.22*sin(5*v+u)+.17*faixa(v,.79+.32*x,.011);
   return [119+233*brilho,206+94*brilho,249,.027+margem*.43+brilho*luz]
  });
  const vidroGeo=new T.CylinderGeometry(.185,.185,1,80,1,true,-pi).translate(0,.5,0);
  for(const atras of [true,false]){
   const m=transparente(reflexo,atras?.34:1,atras?T.BackSide:T.FrontSide);
   const o=malha(vidroGeo,m,atras?'Vidro posterior':'Vidro frontal',raiz,atras?1:10);
   o.position.y=base;o.scale.y=2.181-base
  }
  const fluidoGeo=new T.CylinderGeometry(R,R,1,80,1,true,-pi).translate(0,.5,0);
  const turquesa=textura((u,v)=>{
   const a=sin(tau*(u-.5)),k=.28+.66*v+.09*cos(a*3),l=faixa(v,.967,.025);
   return [2+120*l,68+165*k+49*l,94+139*k+60*l,.76+.2*Math.abs(a)**3]
  });
  const dourado=textura((u,v)=>{
   const a=tau*u,b=.5+.25*sin(3*a+9*v+.62*sin(6*a+5*v))+.15*sin(7*a-11*v);
   return [255,167+57*b,61+80*b,.46+.19*b+.16*Math.abs(sin(a))**4]
  });
  function fase(nome,tex){
   const costas=malha(fluidoGeo,transparente(tex,.80,T.BackSide),nome+' ao fundo',raiz,2);
   const frente=malha(fluidoGeo,transparente(tex),nome,raiz,5);
   return (y,h)=>{
    costas.position.y=frente.position.y=y;costas.scale.y=frente.scale.y=h;
    costas.visible=frente.visible=h>0
   }
  }
  const liquido=fase('Líquido',turquesa),vapor=fase('Vapor',dourado);
  const topo=malha(new T.CircleGeometry(R,64).rotateX(-pi/2),
   new T.MeshPhongMaterial({color:0x42ddc7,emissive:0x115b54,specular:0xecfff9,shininess:88,
    transparent:true,opacity:.91,depthWrite:false,side:T.DoubleSide}),'Interface',raiz,6);
  topo.material.forceSinglePass=true;
  // Somente a borda de brilho ondula. O plano de separação é exato.
  const friso=new T.CylinderGeometry(.1774,.1774,.008,64,1,true);
  const borda=malha(friso,new T.MeshBasicMaterial({color:0xc3fff1,transparent:true,opacity:.9,depthWrite:false}),'Menisco',raiz,7);
  const linha=friso.attributes.position;linha.setUsage(T.DynamicDrawUsage);
  friso.boundingSphere=new T.Sphere(V(),.18);
  const qtd=29,bolhas=new T.InstancedMesh(new T.SphereGeometry(1,8,5),
   new T.MeshPhongMaterial({color:0xa5fff4,emissive:0x4ab9b0,specular:0xffffff,shininess:82,
    transparent:true,opacity:.90,depthWrite:false}),qtd);
  bolhas.name='Bolhas';bolhas.instanceMatrix.setUsage(T.DynamicDrawUsage);
  bolhas.renderOrder=8;bolhas.boundingSphere=new T.Sphere(V(0,.71,0),.281);raiz.add(bolhas);
  const contato=textura((u,v)=>[9,22,31,.69*Math.max(0,1-4*((u-.5)**2+(v-.5)**2))**.64],64,64);
  const sombra=malha(new T.PlaneGeometry(.592,.592).rotateX(-pi/2),transparente(contato),'Contato na bancada',raiz,1);
  sombra.position.y=.301;
  function atualizar(tempo,x,aquecendo){
   const t=Number.isFinite(tempo)?tempo:0,f=Number.isFinite(x)?Math.max(0,Math.min(.85,x)):0;
   const hl=.36*(1-f),hv=1.8*f,h=base+hl,y=h+hv;
   liquido(base,hl);vapor(h,hv);
   embolo.position.y=y;
   const curso=2.228-y-.063;haste.scale.y=curso;haste.position.y=y+.063+curso*.5;
   topo.position.y=borda.position.y=h;
   topo.visible=borda.visible=hv>0;
   lampada.m.color.set(aquecendo?0xff9a36:0x5aebde);
   if(hv>0){
    const a=aquecendo?.00155:.0006;
    for(let i=0;i<=64;i++){
     const u=tau*i/64;
     const onda=a*(.65*cos(u*4+t*2.3)+.35*sin(7*u-t*4.29));
     linha.setY(i,-.00165+onda);linha.setY(i+65,-.0084+onda)
    }
    linha.needsUpdate=true;
    dourado.offset.x=.018*sin(.68*t);
   }
   bolhas.visible=!!aquecendo&&hv>0;
   if(bolhas.visible){
    for(let i=0;i<qtd;i++){
     const fase=t*(.36+(i%7)*.046)+i*.618034,u=fase-Math.floor(fase);
     const a=i*2.4+.053*sin(i+t*2.3),r=.04+.113*((i*13)%29)/29;
     const d=(.003+.00166*(i%5))*Math.sqrt(sin(pi*u));
     mat.makeScale(d,d*(.92+.13*cos(t*4+i)),d);
     mat.setPosition(r*sin(a),base+.011+(hl-.022)*u,r*cos(a));
     bolhas.setMatrixAt(i,mat)
    }
    bolhas.instanceMatrix.needsUpdate=true
   }
  }
  atualizar(0,0,false);
  return {raiz,atualizar}
 }
 return {criar}
})();
