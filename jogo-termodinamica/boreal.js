'use strict';
// Arraia 660 • Boreal. O kit vive em uma única instância da moto. O visor,
// o farol, os piscas, a placa e a lanterna continuam a cargo da Arraia.
function criarBoreal(bike){
 const raiz=bike.root,quadro=raiz.getObjectByName('Quadro'),mesa=raiz.getObjectByName('Mesa');
 const rodas=['Dianteira','Traseira'].map(n=>raiz.getObjectByName(n));
 const {abs,sin,cos,PI,min,exp}=Math,Tau=2*PI,V=(...a)=>new T.Vector3(...a);
 const azul=0x042239,dourado=0xffd792,turquesa=0x29ffe0,grafite=0x0b1927;
 const extras=[],substituicoes=[],ambientes=[],pulso={value:0},onda={value:0};
 let ativo=false,montado=false,piso,brilho,aneis;
 function instalar(pai,nome,g,m){
  const o=new T.Mesh(g,m);o.name='Boreal · '+nome;
  extras.push({pai,o});return o
 }
 function material(m){
  const novo=m.clone();
  novo.onBeforeCompile=m.onBeforeCompile;
  novo.customProgramCacheKey=m.customProgramCacheKey;
  if(m.envMap)ambientes.push({m,novo});
  return novo
 }
 function assinatura(){
  const cv=document.createElement('canvas');cv.width=512;cv.height=126;
  const c=cv.getContext('2d');
  c.fillStyle='#031a2d';c.fillRect(0,0,512,126);
  c.fillStyle='#f6d58e';c.fillRect(0,2,512,4);c.fillRect(0,120,512,4);
  c.fillStyle='#1ffbd6';
  for(let i=0;i<4;i++){
   const x=i*19+24;
   c.beginPath();c.moveTo(x-13,97);c.lineTo(x+8,38-i*4);
   c.lineTo(x+22,28-i*3);c.lineTo(x+1,85);c.fill();
  }
  c.fillStyle='#ffe6ac';c.font='italic 900 88px Arial';c.fillText('BOREAL',123,94,363);
  const mapa=new T.CanvasTexture(cv);mapa.colorSpace=T.SRGBColorSpace;mapa.anisotropy=4;
  return new T.MeshBasicMaterial({map:mapa,side:T.DoubleSide,toneMapped:false})
 }
 function vestir(){
  // A pintura e a liga são materiais compartilhados entre o quadro e a
  // suspensão. A pintura lisa é a única das duas com vértices todos brancos.
  const iguais=quadro.children.filter(o=>o.isMesh&&o.material.isMeshPhongMaterial&&
   mesa.children.some(a=>a.material===o.material));
  const original=iguais.find(o=>o.geometry.attributes.color.array.every(c=>c===1)).material;
  const verniz=material(original);
  verniz.color.setHex(azul);verniz.specular.setHex(0x8acfdc);
  verniz.emissive.setHex(0x032135);verniz.emissiveIntensity=.35;
  verniz.shininess=115;verniz.reflectivity=.084;
  // A camada perolada revela o tom esverdeado nas tangentes da carenagem.
  verniz.customProgramCacheKey=()=>'boreal-perola';
  verniz.onBeforeCompile=s=>{
   original.onBeforeCompile(s);
   s.fragmentShader=s.fragmentShader.replace('#include <opaque_fragment>',
    'float bordaBoreal=1.-clamp(abs(dot(normal,normalize(vViewPosition))),0.,1.);\n'+
    'vec3 azulBoreal=outgoingLight*vec3(.12,.54,.89);\n'+
    'outgoingLight=mix(azulBoreal,outgoingLight,smoothstep(.46,.98,outgoingLight.g));\n'+
    'outgoingLight+=vec3(.002,.133,.145)*bordaBoreal*bordaBoreal;\n#include <opaque_fragment>');
  };
  const liga=iguais.find(o=>o.material.reflectivity>.25).material;
  const polido=material(liga);polido.reflectivity=.117;
  // Troca reversível dos atributos de cor em lotes sólidos. Os índices,
  // posições, normais e UV originais são reutilizados sem qualquer cópia.
  const paleta=new Map([
   [0xffedc9,dourado],[0x22d6cb,turquesa],[0xc08738,0xeab96d],[0x744123,0xad7535],
   [0x242c36,0x112639],[0x1a2027,0x0c1929],[0xffb31a,0x55d7cb]
  ].map(([a,b])=>[new T.Color(a),new T.Color(b)]));
  const indice=new Map();
  for(const [a,b] of paleta)indice.set(Math.fround(a.g),[a,b]);
  for(const pai of [quadro,mesa,...rodas])for(const o of pai.children){
   if(!o.isMesh)continue;
   const m=o.material,g=o.geometry;
   if(m===original){
    substituicoes.push({o,m,novo:verniz});
   }else if(m.map?.image.width===512&&m.map.image.height===126){
    substituicoes.push({o,m,novo:assinatura()});
   }else if(m.isMeshPhongMaterial&&!m.transparent){
    if(m===liga)substituicoes.push({o,m,novo:polido});
    const cor=g.attributes.color,arr=cor.array;
    let nova=null;
    for(let k=0;k<arr.length;k+=3){
     const par=indice.get(arr[k+1]);
     if(!par||arr[k]!==Math.fround(par[0].r)||arr[k+2]!==Math.fround(par[0].b))continue;
     if(!nova)nova=cor.clone();
     par[1].toArray(nova.array,k)
    }
    if(nova)substituicoes.push({g,cor,nova});
   }
  }
 }
 // Pequenos lotes exclusivos do kit. O suporte da rabeta e as lâminas
 // dianteiras têm duas faces, filetes metálicos e guias de luz contínuas.
 function lote(){
  const pos=[],cor=[],idx=[];
  const tons=new Map();
  function ponto(p,t){
   if(!tons.has(t))tons.set(t,new T.Color(t));
   const i=pos.length/3;
   pos.push(p.x,p.y,p.z);cor.push(...tons.get(t).toArray());return i
  }
  function perfil(a,b,c,d){
   const n=pos.length/3;
   for(let j=0;j<a.length;j++){
    ponto(a[j],c);ponto(b[j],d);
    if(j){const u=n+2*j;idx.push(u-2,u-1,u,u,u-1,u+1)}
   }
  }
  function tubo(curva,r,c){
   const g=new T.TubeGeometry(curva,16,r,6,false),a=g.attributes.position,n=pos.length/3;
   for(let k=0;k<a.count;k++)ponto(V().fromBufferAttribute(a,k),c);
   for(const i of g.index.array)idx.push(n+i)
  }
  function fechar(){
   const g=new T.BufferGeometry();
   g.setAttribute('position',new T.Float32BufferAttribute(pos,3));
   g.setAttribute('color',new T.Float32BufferAttribute(cor,3));
   g.setIndex(idx);g.computeVertexNormals();g.computeBoundingSphere();return g
  }
  return {perfil,tubo,fechar}
 }
 function aletas(){
  const casco=lote(),fios=lote();
  for(const s of [-1,1]){
   const curva=a=>new T.CatmullRomCurve3(a.map(([x,y,z])=>V(s*x,y,z)));
   function lamina(entrada,borda){
    const a=curva(entrada),b=curva(borda);
    const topo=a.getPoints(20),ext=b.getPoints(20);
    const saia=ext.map((p,i)=>p.clone().add(V(-s*.006,-.003-.026*sin(PI*i/20),0)));
    const baixo=topo.map((p,i)=>p.clone().add(V(0,-.004-.036*sin(PI*i/20),0)));
    casco.perfil(topo,ext,azul,0x176576);casco.perfil(ext,saia,0x074653,grafite);
    casco.perfil(saia,baixo,grafite,0x041725);casco.perfil(baixo,topo,grafite,azul);
    casco.tubo(b,.0057,dourado);
    fios.tubo(new T.CatmullRomCurve3(saia),.0044,turquesa)
   }
   lamina([[.118,.855,.527],[.133,.881,.63],[.119,.904,.772],[.096,.923,.847]],
    [[.139,.852,.527],[.179,.882,.631],[.192,.911,.777],[.118,.928,.883]]);
   lamina([[.173,.767,-.852],[.206,.723,-.731],[.19,.693,-.57],[.186,.567,-.404]],
    [[.193,.771,-.849],[.282,.741,-.727],[.298,.717,-.567],[.19,.576,-.402]]);
   // Linha inferior e segunda nervura inclinada. Não avançam sobre as pedaleiras.
   const q=[[.169,.298,-.337],[.195,.247,-.242],[.196,.209,-.116],[.155,.19,.102],[.088,.199,.232]];
   casco.tubo(curva(q),.0091,dourado);
   fios.tubo(curva(q.map(([x,y,z])=>[x+.004,y+.006,z])),.0056,turquesa);
   fios.tubo(curva([[.069,.808,-.967],[.138,.831,-.939],[.193,.879,-.89],[.208,.927,-.83]]),.0036,turquesa);
   // Aro fino em torno do visor e detalhes de cabine.
   casco.tubo(curva([[.087,1.045,-.526],[.112,1.054,-.536],[.114,1.131,-.591],[.091,1.148,-.603]]),.0026,dourado);
   fios.tubo(curva([[.147,.861,-.794],[.17,1.001,-.656],[.15,1.128,-.475]]),.0022,turquesa);
   casco.tubo(curva([[.031,.974,-.367],[.059,1.011,-.289],[.064,1.008,-.203],[.039,.969,-.118]]),.0029,dourado);
   fios.tubo(curva([[.033,.974,-.367],[.055,1.011,-.289],[.059,1.009,-.203],[.036,.968,-.118]]),.0018,turquesa)
  }
  const liga=quadro.children.find(o=>o.material?.reflectivity>.25&&!o.material.transparent).material;
  const ouro=material(liga);ouro.reflectivity=.183;ouro.shininess=93;ouro.specular.setHex(0xffe6bc);
  instalar(quadro,'Asas',casco.fechar(),ouro);
  brilho=new T.MeshBasicMaterial({vertexColors:true,side:T.DoubleSide,toneMapped:false});
  brilho.customProgramCacheKey=()=>'boreal-filetes';
  brilho.onBeforeCompile=shader=>{
   Object.assign(shader.uniforms,{tempoBoreal:onda,pulsoBoreal:pulso});
   shader.vertexShader='uniform float tempoBoreal;\nuniform float pulsoBoreal;\n'+shader.vertexShader.replace(
    '#include <color_vertex>','#include <color_vertex>\n'+
    'float faixaBoreal=.5+.5*cos(3.8*position.z-tempoBoreal);\n'+
    'vColor.rgb=mix(vColor.rgb,vec3(.76,1.,.94),pulsoBoreal*pow(faixaBoreal,4.));')
  };
  instalar(quadro,'Fios de luz',fios.fechar(),brilho)
 }
 function rodasDeLuz(){
  aneis=new T.MeshBasicMaterial({vertexColors:true,side:T.DoubleSide,toneMapped:false,depthWrite:false,
   transparent:true,blending:T.AdditiveBlending});
  aneis.forceSinglePass=true;
  for(const [j,roda] of rodas.entries()){
   const a=lote(),w=j?.098:.063;
   for(const s of [-1,1]){
    const voltas=[[.18,0],[.197,0x033629],[.201,0x1effc9],[.204,0x68ffea],[.208,0x026c56],
     [.214,0x009676],[.219,0xffcd82],[.221,0xfccb79],[.225,0x034137],[.242,0]];
    let prev=null,cor;
    for(const [r,c] of voltas){
     const atual=Array.from({length:65},(_,i)=>V(s*w*1.048,r*cos(Tau*i/64),r*sin(Tau*i/64)));
     if(prev)a.perfil(prev,atual,cor,c);
     prev=atual;cor=c
    }
   }
   instalar(roda,'Aro '+roda.name,a.fechar(),aneis)
  }
 }
 function reflexo(){
  // Luz projetada de baixo custo por textura de atenuação. As manchas sob
  // cada aro ficam separadas da luz da quilha e do filete de ouro central.
  const w=96,h=160,dados=new Uint8Array(w*h*4);
  for(let j=0;j<h;j++)for(let i=0;i<w;i++){
   const x=(i/(w-1)-.5)*2.16,z=(j/(h-1)-.5)*3.34,k=4*(j*w+i);
   const roda=exp(-11*x*x-12*(abs(z)-.72)**2);
   const caixa=exp(-4.8*x*x-2.65*z*z),filete=exp(-72*(abs(x)-.224)**2-5*z*z);
   const brilho=min(1,.82*roda+.76*caixa+.31*filete);
   dados[k]=5+54*filete;dados[k+1]=250;dados[k+2]=214-36*filete;dados[k+3]=255*brilho
  }
  const t=new T.DataTexture(dados,w,h);
  t.magFilter=t.minFilter=T.LinearFilter;t.needsUpdate=true;
  const m=new T.MeshBasicMaterial({map:t,toneMapped:false,transparent:true,depthWrite:false,
   blending:T.AdditiveBlending,polygonOffset:true,polygonOffsetFactor:-1,polygonOffsetUnits:-1});
  piso=instalar(raiz,'Reflexo no asfalto',new T.PlaneGeometry(2.16,3.34),m);
  piso.renderOrder=2
 }
 function ativar(ligado){
  if(ativo===!!ligado)return;
  if(ligado&&!montado){
   vestir();aletas();rodasDeLuz();reflexo();montado=true
  }
  ativo=!!ligado;
  for(const t of substituicoes){
   if(t.o)t.o.material=ativo?t.novo:t.m;
   else t.g.setAttribute('color',ativo?t.nova:t.cor)
  }
  for(const {pai,o} of extras){
   if(ativo)pai.add(o);else pai.remove(o)
  }
  if(ativo)atualizar(0,0,false,true)
 }
 function atualizar(tempoEmSegundos,velocidadeMS,noite,reduzirMovimento=false){
  if(!ativo)return;
  for(const t of ambientes)t.novo.envMap=t.m.envMap;
  const energia=reduzirMovimento?0:min(1,abs(velocidadeMS)/34);
  onda.value=reduzirMovimento?0:tempoEmSegundos*1.27;
  pulso.value=reduzirMovimento?0:.53+.28*energia;
  aneis.opacity=(noite?.78:.61)+energia*.115;
  piso.material.opacity=(noite?.42:.18)+energia*.075;
  // O corpo inclina em torno de Z. Desfazemos a inclinação apenas no piso
  // para que o reflexo acompanhe a moto mesmo no limite da curva.
  const corpo=raiz.parent,rolagem=raiz.rotation.z+(corpo?.rotation.z||0);
  const y=.038-(corpo?.position.y||0);
  piso.rotation.set(-PI/2,0,-rolagem,'ZXY');
  piso.position.set(y*sin(rolagem),y*cos(rolagem),0)
 }
 return {ativar,atualizar}
}
