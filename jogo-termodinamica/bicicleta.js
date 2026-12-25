'use strict';
// Ciclovia da feira. Um lote articulado por bicicleta e outro para as duas luzes.
// O deslocamento na ciclovia e a distância de exibição pertencem à cena.
const montarCiclista=(pai,i)=>{
 const {PI,sin,cos,sqrt,min,abs}=Math,TAU=2*PI,V=(...v)=>new T.Vector3(...v);
 const X=V(1,0,0),Y=V(0,1,0),Z=V(0,0,1),S=[-1,1],raio=.336;
 const [quadro,camisa,pele,cabelo,calca,detalhe,extra]=[
  [0x24c6bc,0xee5a32,0x995337,0x2b1a15,0x243147,0xffdb73,.018],
  [0xf3b536,0x115672,0x61372a,0x1f1924,0x312933,0x64e3cc,0],
  [0xff614a,0xf6e9c0,0xd6956c,0x572d22,0x1c494b,0x3fbf9d,.042],
  [0x92cf72,0x903452,0xb56a45,0x211a1c,0x21304d,0xffc055,-.016]
 ][i];
 const creme=0xfff3d5,aco=0x8b999f,claro=0xced9d9,preto=0x111a22,grafite=0x2c3842,couro=0x85482d;
 const root=new T.Group();root.name='Ciclista da orla';
 let pessoa70=false,tevy70=null;const indicesBici70=[];
 const ossos=[],formas=new Map();
 function osso(nome){
  const b=new T.Bone();b.name=nome;ossos.push(b);return b
 }
 const fixo=osso('Quadro'),rodas=[osso('Dianteira'),osso('Traseira')],pedivela=osso('Pedivela');
 const cabeca=osso('Capacete'),pernas=[];
 const novo=()=>({pos:[],normal:[],cor:[],art:[],pesos:[],idx:[]}),conjunto=novo(),luzes=novo();
 function geometria(k,f){if(!formas.has(k))formas.set(k,f());return formas.get(k)}
 const mat=new T.Matrix4(),nm=new T.Matrix3(),q=new T.Quaternion(),v=V();
 function adicionar(b,g,c,p,escala,direcao,base=Y){
  const a=g.attributes,l=b?conjunto:luzes,t=new T.Color(c),j=ossos.indexOf(b),ini=l.pos.length/3;
  q.identity();if(direcao)q.setFromUnitVectors(base,direcao);
  mat.compose(p,q,escala);nm.getNormalMatrix(mat);
  for(let k=0;k<a.position.count;k++){
   v.fromBufferAttribute(a.position,k).applyMatrix4(mat);l.pos.push(v.x,v.y,v.z);
   v.fromBufferAttribute(a.normal,k).applyNormalMatrix(nm);l.normal.push(v.x,v.y,v.z);
   l.cor.push(t.r,t.g,t.b);
   if(b){l.art.push(j,0,0,0);l.pesos.push(1,0,0,0)}
  }
  for(const u of g.index.array){l.idx.push(ini+u);if(b&&!pessoa70)indicesBici70.push(ini+u)}
 }
 function bola(b,c,x,y,z,w,h,d,n=8,ang=0){
  const g=geometria('e'+n,()=>new T.SphereGeometry(1,n,Math.max(4,Math.round(n*.62))));
  adicionar(b,g,c,V(x,y,z),V(w,h,d),ang?V(0,cos(ang),sin(ang)):null)
 }
 function bloco(b,c,x,y,z,w,h,d){
  adicionar(b,geometria('b',()=>new T.BoxGeometry()),c,V(x,y,z),V(w,h,d))
 }
 function tubo(b,c,a,f,r,n=7,fim=1){
  const g=geometria('h'+n+'/'+fim,()=>new T.CylinderGeometry(fim,1,1,n)),d=f.clone().sub(a);
  adicionar(b,g,c,a.clone().lerp(f,.5),V(r,d.length(),r),d.normalize())
 }
 function disco(b,c,p,r,h,dir=X,n=12){
  tubo(b,c,p.clone().addScaledVector(dir,-h/2),p.clone().addScaledVector(dir,h/2),r,n)
 }
 function aro(b,c,x,y,z,r,d,n=24){
  const g=geometria(['a',n,r,d].join(),()=>new T.TorusGeometry(r,d,6,n));
  adicionar(b,g,c,V(x,y,z),V(1,1,1),X,Z)
 }
 function fechar(l,art){
  const g=new T.BufferGeometry();
  g.setAttribute('position',new T.Float32BufferAttribute(l.pos,3));
  g.setAttribute('normal',new T.Float32BufferAttribute(l.normal,3));
  g.setAttribute('color',new T.Float32BufferAttribute(l.cor,3));g.setIndex(l.idx);
  if(art){
   g.setAttribute('skinIndex',new T.Uint16BufferAttribute(l.art,4));
   g.setAttribute('skinWeight',new T.Float32BufferAttribute(l.pesos,4))
  }
  return g
 }
 // Aros com filete refletivo, raios cruzados, cubos largos e freios a disco.
 for(const [j,b] of rodas.entries()){
  const z=j?.55:-.55;b.userData.z=z;
  aro(b,preto,0,0,0,.313,.023,32);
  aro(b,claro,0,0,0,.292,.011,32);
  disco(b,aco,V(),.032,.125);
  disco(b,preto,V(),.013,.165);
  aro(b,aco,-.046,0,0,.068,.01,16);
  for(const s of S){
   aro(b,detalhe,.019*s,0,0,.301,.0038,30);
   for(let k=0;k<8;k++){
    const a=(k*2+(s>0?1:0))*PI/8;
    tubo(b,aco,V(.038*s,.024*cos(a+.47),.024*sin(a+.47)),V(0,.29*cos(a),.29*sin(a)),.0021,4)
   }
  }
  bloco(b,0xffaa32,0,.199,0,.018,.064,.023);
  bloco(fixo,grafite,-.059,.393,z+.044,.028,.063,.032)
 }
 const centro=V(0,.314,.032),selim=V(0,.866,.137),pescoco=V(0,.817,-.389),base=V(0,.661,-.448);
 tubo(fixo,quadro,centro,base,.031,10);
 tubo(fixo,quadro,centro,selim,.024,10);
 tubo(fixo,quadro,selim.clone().add(V(0,-.091,-.026)),pescoco,.021,9);
 tubo(fixo,quadro,base,pescoco,.028,10);
 tubo(fixo,aco,selim,V(0,.952,.153),.017);
 bola(fixo,preto,0,.965,.142,.108,.04,.136);
 bola(fixo,couro,0,.985,.134,.104,.027,.139);
 for(const s of S){
  const eixo=V(s*.068,raio,.55);
  tubo(fixo,quadro,selim.clone().add(V(0,-.066,0)),eixo,.013);
  tubo(fixo,quadro,centro,eixo,.014);
  tubo(fixo,aco,V(.062*s,raio,-.55),V(.048*s,.54,-.483),.014);
  tubo(fixo,grafite,V(.048*s,.54,-.483),V(.043*s,.677,-.447),.021);
  tubo(fixo,quadro,V(.04*s,.662,-.443),base,.021);
  // Pedivelas e corrente
  tubo(fixo,preto,V(.077,.314+s*.089,.032),V(.077,.336+s*.045,.55),.005)
 }
 disco(pedivela,aco,V(),.035,.185);
 aro(pedivela,grafite,.079,0,0,.085,.009,20);
 disco(rodas[1],grafite,V(.075,0,0),.046,.012);
 for(let k=0;k<5;k++){
  const a=TAU*k/5;
  tubo(pedivela,aco,V(.079,0,0),V(.079,.084*cos(a),.084*sin(a)),.009)
 }
 tubo(fixo,aco,pescoco,V(0,1.057,-.36),.019);
 tubo(fixo,preto,V(0,1.057,-.36),V(0,1.086,-.426),.018);
 for(const s of S){
  tubo(fixo,aco,V(0,1.086,-.426),V(.202*s,1.113,-.368),.013);
  tubo(fixo,preto,V(.202*s,1.113,-.368),V(.342*s,1.113,-.345),.018);
  tubo(fixo,claro,V(.193*s,1.096,-.38),V(.329*s,1.079,-.398),.005);
  tubo(fixo,preto,V(.193*s,1.102,-.38),V(.131*s,.814,-.469),.004);
  tubo(fixo,preto,V(.131*s,.814,-.469),V(0,.706,-.433),.004)
 }
 // Farol, refletores e bagageiro traseiro.
 disco(fixo,grafite,V(0,.933,-.416),.052,.076,Z);
 disco(fixo,claro,V(0,.933,-.451),.049,.019,Z);
 disco(null,0xfff4ce,V(0,.933,-.463),.041,.009,Z);
 bloco(fixo,preto,0,.732,.755,.111,.059,.047);
 bloco(null,0xff2626,0,.734,.783,.091,.04,.012);
 for(const s of S){
  tubo(fixo,aco,V(.077*s,.351,.55),V(.087*s,.724,.726),.008);
  tubo(fixo,aco,V(.08*s,.35,.55),V(.088*s,.724,.365),.008);
  tubo(fixo,preto,V(.086*s,.724,.338),V(.086*s,.724,.758),.013);
  tubo(fixo,aco,V(0,.757,.145),V(.086*s,.724,.338),.008)
 }
 for(let k=0;k<5;k++)tubo(fixo,aco,V(-.094,.721,.355+k*.094),V(.094,.721,.355+k*.094),.008);
 if(i%2===0){
  // Alforje de lona, com duas fivelas e faixa de alta visibilidade.
  bloco(fixo,camisa,0,.807,.535,.298,.145,.291);
  bloco(fixo,couro,0,.873,.539,.31,.038,.303);
  for(const s of S){
   bloco(fixo,preto,.095*s,.821,.541,.031,.17,.309);
   bloco(fixo,creme,.095*s,.856,.7,.04,.024,.011);
  }
  bloco(null,detalhe,0,.788,.689,.263,.022,.009)
 }else{
  disco(fixo,camisa,V(0,.834,.542),.094,.345,X,14);
  for(const s of S)disco(fixo,preto,V(s*.104,.834,.542),.098,.023);
 }
 // Postura de passeio. Ombros e braços acompanham as duas manoplas.
 const ombro=1.487+extra,quadril=1.072+extra*.25;
 pessoa70=true;
 bola(fixo,calca,0,quadril,.114,.177,.112,.139,10);
 tubo(fixo,camisa,V(0,quadril+.022,.104),V(0,ombro,-.097),.138,11,1.22);
 bola(fixo,camisa,0,ombro-.018,-.096,.207,.096,.14,10,-.37);
 tubo(fixo,detalhe,V(0,quadril+.031,.1),V(0,quadril+.059,.087),.146,10);
 tubo(fixo,pele,V(0,ombro,-.098),V(0,ombro+.141,-.151),.063,9);
 tubo(fixo,detalhe,V(0,ombro+.055,-.12),V(0,ombro+.074,-.132),.081,9);
 for(const s of S){
  const o=V(.183*s,ombro-.012,-.096),cot=V(.258*s,1.248,-.187),mao=V(.277*s,1.127,-.35);
  const braco=o.clone().lerp(cot,.53);
  bola(fixo,camisa,...o.toArray(),.081,.077,.081);
  tubo(fixo,camisa,o,braco,.08,9,.86);
  tubo(fixo,detalhe,braco,braco.clone().lerp(cot,.13),.07);
  tubo(fixo,pele,braco,cot,.052,8,.83);
  bola(fixo,pele,...cot.toArray(),.046,.049,.045);
  tubo(fixo,pele,cot,mao,.045,8,.64);
  bola(fixo,preto,...mao.toArray(),.048,.033,.046);
  bola(fixo,detalhe,mao.x,mao.y+.024,mao.z,.03,.015,.028);
  tubo(fixo,preto,V(.127*s,ombro+.025,-.128),V(.093*s,1.179,.114),.016);
 }
 // Mochila acolchoada e fecho transversal.
 bola(fixo,grafite,0,ombro-.143,.125,.161,.205,.095,9,-.475);
 bola(fixo,quadro,0,ombro-.157,.159,.147,.18,.085,9,-.475);
 tubo(fixo,creme,V(-.114,ombro-.164,.231),V(.114,ombro-.164,.231),.014);
 // Capacete com forro escuro e frisos contrastantes.
 bola(cabeca,pele,0,0,0,.101,.14,.117,10);
 bola(cabeca,pele,0,-.049,-.035,.088,.092,.09,9);
 bola(cabeca,cabelo,0,.023,.048,.114,.13,.113,10);
 bola(cabeca,pele,0,-.017,-.118,.016,.023,.021,7);
 bola(cabeca,0x812f2a,0,-.068,-.118,.031,.006,.005,6);
 for(const s of S){
  bola(cabeca,pele,.103*s,-.01,.003,.022,.031,.021,6);
  bola(cabeca,preto,.048*s,.013,-.11,.06,.033,.027);
  bola(cabeca,0x427380,.049*s,.017,-.119,.054,.026,.025,7);
  tubo(cabeca,preto,V(.1*s,.012,-.097),V(.108*s,.015,0),.005);
  tubo(cabeca,preto,V(.11*s,.077,.04),V(.085*s,-.105,-.017),.007)
 }
 bola(cabeca,preto,0,.068,.006,.14,.046,.164,10);
 bola(cabeca,i%2?creme:quadro,0,.104,.002,.142,.089,.173,12);
 bola(cabeca,quadro,0,.076,-.125,.123,.018,.094,9);
 for(let j=-2;j<=2;j++)bola(cabeca,j===0?detalhe:preto,j*.042,.19-.017*j*j,-.006,.011,.009,.081,7);
 if(i===1||i===3){
  bola(cabeca,cabelo,0,-.036,.152,.067,.073,.077);
  bola(cabeca,cabelo,0,-.116,.184,.055,.105,.049,8,-.24)
 }
 // Cada lado usa dois segmentos rígidos e um pé horizontal centrado no pedal.
 pessoa70=false;
 const coxa=.449,canela=.432,braco=.166;
 for(const s of S){
  const x=s*.122;
  const a=osso('Coxa '+s),b=osso('Perna '+s),p=osso('Pedal '+s);
  pernas.push({s,x,a,b,p});
  tubo(pedivela,aco,V(s*.092,0,0),V(s*.092,s*braco,0),.014);
  tubo(pedivela,aco,V(s*.092,s*braco,0),V(s*.156,s*braco,0),.012);
  pessoa70=true;
 tubo(a,calca,V(),V(0,coxa*.713,0),.094,9,.81);
  tubo(a,detalhe,V(0,coxa*.699,0),V(0,coxa*.746,0),.077,9);
  tubo(a,pele,V(0,coxa*.72,0),V(0,coxa,0),.069,8,.86);
  bola(b,pele,0,0,0,.061,.061,.063);
  tubo(b,pele,V(),V(0,.394,0),.058,8,.59);
  bola(b,pele,0,.135,.019,.054,.107,.048);
  tubo(b,creme,V(0,.337,0),V(0,canela,0),.044);
  tubo(b,camisa,V(0,.34,0),V(0,.357,0),.045);
  pessoa70=false;
 bloco(p,preto,0,0,0,.103,.024,.078);
  bloco(p,detalhe,0,0,.041,.078,.015,.007);
  pessoa70=true;
 bola(p,creme,0,.03,.002,.061,.021,.135,10);
  bola(p,calca,0,.059,.009,.059,.047,.129,10);
  bola(p,calca,0,.082,.077,.055,.055,.059);
  for(let j=0;j<3;j++)bloco(p,creme,0,.103,-.011+j*.019,.062,.006,.008);
  pessoa70=false
 }
 // Uma influência por vértice mantém os segmentos rígidos. A matriz de
 // cada osso posiciona a geometria local de sua peça diretamente no quadro.
 const material=new T.MeshPhongMaterial({vertexColors:true,specular:0x434951,shininess:31});
 const corpo=new T.SkinnedMesh(fechar(conjunto,true),material);
 const luz=new T.MeshBasicMaterial({vertexColors:true,toneMapped:false});
 const sinais=new T.Mesh(fechar(luzes,false),luz);sinais.name='Refletores';
 corpo.name='Ciclista articulado';corpo.receiveShadow=corpo.castShadow=true;
 corpo.add(...ossos);corpo.bind(new T.Skeleton(ossos));
 corpo.boundingSphere=new T.Sphere(V(0,.953,0),1.37);
 root.add(corpo,sinais);pai.add(root);formas.clear();
 pedivela.position.copy(centro);
 for(const b of rodas)b.position.set(0,raio,b.userData.z);
 const dir=V();
 function alinhar(b,inicio,fim){
  b.position.copy(inicio);b.quaternion.setFromUnitVectors(Y,dir.subVectors(fim,inicio).normalize())
 }
 const inicio=V(),joelho=V(),fim=V();
 function montarTevy70(){
 if(typeof uniformes64==='undefined'||!uniformes64.ativo(16))return null;
 const roupa=uniformes64.obter(16,true,.185);
 if(!roupa?.geometry?.attributes?.skinWeight||!roupa.material)return null;
 const atleta=new T.SkinnedMesh(roupa.geometry,roupa.material),juntas=[];
 function junta(p,nome,x=0,y=0,z=0){
   const b=new T.Bone();p.add(b);b.name=nome;b.position.set(x,y,z);juntas.push(b);return b
 }
 // Mesmo repouso do pedestre em pessoas58.criar. modelo67 arredonda
 // a distância ao ombro para centímetro antes de projetar os pesos.
 const B=Math.round(.185*100)/100,quadril=junta(atleta,'Quadril',0,.929),torax=junta(quadril,'Tronco');
 const rosto=junta(torax,'Pescoço',0,.584);
 junta(rosto,'Pálpebras',0,.086);
 const lados=pernas.map(({s,p})=>{
   const lado=s===1?' D':' E',coxa=junta(quadril,'Coxa'+lado,s*.09);
   const joelho=junta(coxa,'Joelho'+lado,0,-.429),pe=junta(joelho,'Tornozelo'+lado,0,-.424);
   const ombro=junta(torax,'Ombro'+lado,s*B,.432);
   const cot=junta(ombro,'Cotovelo'+lado,0,-.296),mao=junta(cot,'Mão'+lado,0,-.25);
   return {s,p,coxa,joelho,pe,ombro,cot,mao}
 });
 atleta.name='Tevy • ciclista da orla';atleta.castShadow=atleta.receiveShadow=true;
 atleta.boundingSphere=new T.Sphere(V(0,1.016,-.112),1.12);
 // O mesmo programa, geometrias e atlas para toda a equipe.
 const banco=montarCiclista.cache70??=new WeakMap();
 let kit=banco.get(roupa.material);
 if(!kit){kit={tons:[]};banco.set(roupa.material,kit)}
 if(!kit.tons[i]){
   const [blusa,capacete,pele]=[
     [0x147677,0xd3efed,[.89,.85,.84]],[0x1d4fc4,0xfffdfa,[1,1,1]],
     [0xc44435,0xffe9ba,[1.12,1.075,1.04]],[0x773f9c,0xdcd6ff,[.96,.99,1.01]]
   ][i];
   const m=roupa.material.clone(),antes=roupa.material.onBeforeCompile;
   const chave=roupa.material.customProgramCacheKey();
   m.customProgramCacheKey=()=>chave+'-equipe70';
   m.onBeforeCompile=(s,r)=>{
      antes.call(m,s,r);
      s.uniforms.camisa70={value:new T.Color(blusa)};
      s.uniforms.casco70={value:new T.Color(capacete)};
      s.uniforms.tom70={value:V(...pele)};
      s.vertexShader='varying float altura70;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\naltura70=position.y;');
      s.fragmentShader='varying float altura70;uniform vec3 camisa70,casco70,tom70;\n'+s.fragmentShader.replace('#include <map_fragment>',`
         #include <map_fragment>
         vec3 a70=diffuseColor.rgb;
         float azul70=smoothstep(.033,.135,a70.b-max(a70.r,a70.g))*smoothstep(.8,1.,altura70)*(1.-smoothstep(1.42,1.51,altura70));
         float capacete70=smoothstep(1.576,1.598,altura70)*smoothstep(.11,.42,min(min(a70.r,a70.g),a70.b));
         float pele70=smoothstep(.032,.14,a70.r-a70.b)*(1.-smoothstep(1.576,1.60,altura70));
         vec3 malha70=camisa70*(a70.b*1.46)+vec3(.11*a70.r);
         diffuseColor.rgb=mix(a70,malha70,azul70)*mix(vec3(1.),casco70,capacete70)*mix(vec3(1.),tom70,pele70);
      `)
   };
   kit.tons[i]=m
 }
 atleta.material=kit.tons[i];
 // Viseira escura em mm locais. Olhos em x ±28, y 33.
 if(!kit.oculos){
   const geo=new T.BufferGeometry(),pos=[],cor=[],ix=[];
   function ponto(p,c){pos.push(p.x*.001,p.y*.001,p.z*.001);cor.push(c.r,c.g,c.b)}
   const borda=new T.Color(0x18222c),grampo=new T.Color(0x89969c);
   function fio(lista,raio,c,passos){
      const g=new T.TubeGeometry(new T.CatmullRomCurve3(lista),passos,raio,6,false);
      const a=g.attributes.position,k=pos.length/3;
      for(let j=0;j<a.count;j++)ponto(v.fromBufferAttribute(a,j),c);
      for(const j of g.index.array)ix.push(k+j);
      g.dispose()
   }
   const sup=[],inf=[],n=36,l=6,alto=new T.Color(0x22465a),baixo70=new T.Color(0x09151c);
   for(let j=0;j<=n;j++){
      const t=(j/n-.5)*2,x=69*sin(t*1.405)/sin(1.405),u=Math.abs(x/69);
      const y0=11.2+25.8*Math.exp(-((x*x)/103))+14*u**5,y1=57.9-3.5*u-7.1*u**7;
      for(let h=0;h<=l;h++){
         const f=h/l,p=V(x,y0+(y1-y0)*f,-110+24*u*u+32*u**5+1.5*(2*f-1)**2);
         if(!h)inf.push(p);
         if(h===l)sup.push(p);
         ponto(p,baixo70.clone().lerp(alto,.18+.75*f*f));
         if(j<n&&h<l){const a=j*(l+1)+h;ix.push(a,a+1,a+l+2,a,a+l+2,a+l+1)}
      }
   }
   fio(sup,2.25,borda,42);fio(inf,1.21,borda,44);
   for(const s of S){
      const j=s<0?0:n;
      fio([inf[j],V(s*69,36,-54.4),sup[j]],1.8,borda,7);
      fio([V(s*68.4,43.8,-55.1),V(s*69.7,44.2,-44),V(s*70.1,46,-22),V(s*69.3,51,-6),V(s*68.5,51,5),V(s*67.8,42,14)],2.69,borda,18);
      fio([V(s*69.2,44.3,-49),V(s*69.6,44.5,-45.5)],2.89,grampo,3);
      fio([V(s*7,27,-108.9),V(s*7.4,28,-105.1),V(s*7.4,29,-101.2)],1.8,borda,6)
   }
   geo.setAttribute('position',new T.Float32BufferAttribute(pos,3));
   geo.setAttribute('color',new T.Float32BufferAttribute(cor,3));
   geo.setIndex(ix);geo.computeVertexNormals();
   kit.oculos=new T.Mesh(geo,new T.MeshPhongMaterial({vertexColors:true,side:T.DoubleSide,specular:0x526371,shininess:73}));
   kit.oculos.name='Óculos de ciclismo'
 }
 rosto.add(kit.oculos.clone());

 atleta.bind(new T.Skeleton(juntas));
 if(atleta.morphTargetInfluences)atleta.morphTargetInfluences[0]=1;
 // Recortar o lote original pelas suas faces de bicicleta, conservando
 // quadro, pedivelas, plataformas, rodas e luzes. Sem outra pessoa sob a malha.
 const reduzido=novo(),ids=new Map();
 for(const id of indicesBici70){
   if(!ids.has(id)){
     ids.set(id,reduzido.pos.length/3);
     for(const [k,l] of [['pos',3],['normal',3],['cor',3],['art',4],['pesos',4]]){
       for(let r=0;r<l;r++)reduzido[k].push(conjunto[k][l*id+r])
     }
   }
   reduzido.idx.push(ids.get(id))
 }
 const anterior=corpo.geometry;corpo.geometry=fechar(reduzido,true);anterior.dispose();
 root.add(atleta);
 const baixo=V(0,-1,0),alvo=V(),eixo=V(),polo=V(),meio=V(),direcao=V(),rot=new T.Quaternion(),inv=new T.Quaternion();
 function dobrar(a,b,f,l1,l2,x,y,z){
   const d=Math.max(abs(l1-l2)+1e-6,min(l1+l2-1e-6,alvo.length()));
   const h=(l1*l1-l2*l2+d*d)/(2*d);
   eixo.copy(alvo).normalize();
   polo.set(x,y,z).addScaledVector(eixo,-polo.dot(eixo)).normalize();
   meio.copy(eixo).multiplyScalar(h).addScaledVector(polo,sqrt(Math.max(0,l1*l1-h*h)));
   direcao.copy(eixo).multiplyScalar(d).sub(meio).normalize();
   a.quaternion.setFromUnitVectors(baixo,meio.normalize());
   rot.setFromUnitVectors(baixo,direcao);
   b.quaternion.copy(inv.copy(a.quaternion).invert()).multiply(rot);
   if(f)f.quaternion.copy(rot).invert()
 }
 quadril.position.set(0,1.067,.132);
 function atualizar(pedal,ritmo,tempo){
   torax.rotation.set(-.472-.026*ritmo+.006*ritmo*cos(2*pedal),0,.01*ritmo*sin(pedal));
   rosto.rotation.set(-torax.rotation.x-.085,.073*sin(tempo*.84+1.36),-.64*torax.rotation.z);
   for(const {s,p,coxa,joelho,pe,ombro,cot,mao} of lados){
     // Sola no topo da plataforma. O tornozelo recua 82 mm em relação
     // ao eixo de apoio no antepé. O pé não gira junto à pedivela.
     alvo.copy(p.position);alvo.y+=.012+.076;alvo.z+=.082;
     alvo.sub(quadril.position).sub(coxa.position);
     dobrar(coxa,joelho,pe,.429,.424,s*.106,0,-1);
     // O ponto a 72 mm do punho cai acima do cilindro. A pele fechada
     // contorna a manopla pela frente, sem alcançar a alavanca de freio.
     alvo.set(s*.277,1.1408,-.368+.023*(.277-.202)/.14+.012).sub(quadril.position);
     alvo.applyQuaternion(inv.copy(torax.quaternion).invert()).sub(ombro.position);
     dobrar(ombro,cot,null,.296,.322,s*.31,-1,.64);
     mao.rotation.set(0,s*1.53,0)
   }
 }
 function escolher70(d2,reduzido){
  const n=atleta.geometry.userData.nivel68,perto=reduzido?25:64,fundo=reduzido?196:484;
  const proximo=d2<perto*(n===2?1.28:1)?2:d2<fundo*(n>0?1.2:1)?1:0;
  if(proximo===n)return;
  const g=uniformes64.obter(16,proximo===2,.185,0,0,proximo===0)?.geometry;
  if(g&&g.userData.nivel68===proximo){
    atleta.geometry=g;atleta.updateMorphTargets();
    if(atleta.morphTargetInfluences)atleta.morphTargetInfluences[0]=1
  }
 }
 return {atleta,atualizar,escolher70}
}
 function animar(distancia,velocidade,tempo,noite,distancia70,modo70){
  const ang=-distancia/raio,pedal=(ang/2.72)%TAU;
  for(const b of rodas)b.rotation.x=ang%TAU;
  pedivela.rotation.x=pedal;
  for(const {s,x,a,b,p} of pernas){
   p.position.set(x,centro.y+s*braco*cos(pedal),centro.z+s*braco*sin(pedal));
   inicio.set(x,quadril,.114);fim.set(x,p.position.y+.095,p.position.z+.071);
   const y=fim.y-inicio.y,z=fim.z-inicio.z,L=sqrt(y*y+z*z);
   const d=(coxa*coxa-canela*canela+L*L)/(2*L),h=sqrt(Math.max(0,coxa*coxa-d*d));
   joelho.set(x,inicio.y+(d*y-h*z)/L,inicio.z+(d*z+h*y)/L);
   alinhar(a,inicio,joelho);alinhar(b,joelho,fim)
  }
  const ritmo=min(1,abs(velocidade)/5);
  cabeca.position.set(0,ombro+.184+.005*ritmo*cos(2*pedal),-.177);
  cabeca.rotation.set(-.06-.042*ritmo,.087*sin(tempo*.84+1.36*i),.019*sin(pedal));
  if(!tevy70)tevy70=montarTevy70();
  if(tevy70){
     // O estúdio tem sua própria câmera e usa o detalhe próximo.
     if(Number.isFinite(distancia70))tevy70.escolher70(distancia70,modo70);
     else if(root.parent===scene&&camera.isPerspectiveCamera){
       const lente=Math.min(1,Math.tan(camera.fov*Math.PI/360)/(.56*camera.zoom));
       tevy70.escolher70(camera.position.distanceToSquared(root.position)*lente*lente,typeof eco!=='undefined'&&eco)
     }
     tevy70.atualizar(pedal,ritmo,tempo)
  }
 luz.color.setScalar(noite?1.7:.79);
 }
 animar(0,0,0,false);
 if(typeof especiais56!=='undefined')especiais56.ciclista(root,i,detalhe);
 return {root,animar,get ciclista70(){return tevy70?.atleta||null}}
};
