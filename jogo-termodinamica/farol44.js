'use strict';
// Velas de Costa Clara. Os números seguem os índices dos postos do Plantão.
// Modelo de cenário em metros de jogo, sem física própria nem luzes adicionais.
const farol44=(()=>{
 const tau=2*Math.PI,vetor=(x,y,z)=>new T.Vector3(x,y,z);
 const ponta=vetor(.52,7.5,-.28);
 function bases(postos){
  // Evitar palmeiras e braços das luminárias. Na Beira-Mar a base fica
  // entre o meio-fio (10,26) e a linha da ciclovia (11,06).
  const recuo=[-3,0,-5,-3,0,0,0,0,-2,0];
  return postos.map(p=>{
   const eixo=100*Math.round(p.x/100);
   return vetor(eixo+(eixo===0?10.65:13.05),eixo===0?.172:.15,p.z+recuo[p.i])
  })
 }
 // Uma só geometria por acabamento para os dez marcos. Os painéis da vela
 // compartilham vértices internos e conservam o vinco junto às barras.
 function molde(){
  const xyz=[],normais=[],cores=[],faces=[],tom=new T.Color();
  function incluir(geo,cor,origem,escala,rotacao){
   const p=geo.attributes.position,n=geo.attributes.normal;
   const a=xyz.length/3;
   const m=new T.Matrix4().compose(origem,rotacao||new T.Quaternion(),escala);
   const mn=new T.Matrix3().getNormalMatrix(m),v=new T.Vector3();
   tom.set(cor);
   for(let i=0;i<p.count;i++){
    v.fromBufferAttribute(p,i).applyMatrix4(m);xyz.push(v.x,v.y,v.z);
    v.fromBufferAttribute(n,i).applyNormalMatrix(mn);normais.push(v.x,v.y,v.z);
    cores.push(tom.r,tom.g,tom.b)
   }
   for(let i=0;i<geo.index.count;i++)faces.push(a+geo.index.getX(i))
  }
  function malha(){
   const geo=new T.BufferGeometry();
   geo.setAttribute('position',new T.Float32BufferAttribute(xyz,3));
   geo.setAttribute('normal',new T.Float32BufferAttribute(normais,3));
   geo.setAttribute('color',new T.Float32BufferAttribute(cores,3));
   geo.setIndex(faces);
   return geo
  }
  return {incluir,malha}
 }
 function desenho(){
  const estrutura=molde(),fita=molde(),caixa=new T.BoxGeometry(),cil=new T.CylinderGeometry(1,1,1,12);
  const cima=vetor(0,1,0),grafite=0x173043,azul=0x184e5f,escuro=0x081a29,aco=0x96a7a8;
  const perola=0xfff3d3,cobre=0xc47f4e,branco=0xffffff;
  function bloco(c,x,y,z,w,h,d,destino=estrutura){
   destino.incluir(caixa,c,vetor(x,y,z),vetor(w,h,d))
  }
  function vara(c,a,b,r,destino=estrutura){
   const eixo=b.clone().sub(a),escala=vetor(r,eixo.length(),r);
   destino.incluir(cil,c,a.clone().lerp(b,.5),escala,new T.Quaternion().setFromUnitVectors(cima,eixo.normalize()))
  }
  function disco(c,y,r,h,destino=estrutura,x=0,z=0){
   destino.incluir(cil,c,vetor(x,y,z),vetor(r,h,r))
  }
  // Sapata em aço, parafusos, perfis e união do mastro com o visor.
  disco(escuro,.045,.334,.09);disco(aco,.112,.311,.046);
  disco(grafite,.275,.256,.28);disco(cobre,.263,.26,.056);
  disco(branco,.397,.259,.046,fita);
  for(let i=0;i<6;i++){
   const a=i*tau/6;
   disco(aco,.149,.022,.035,estrutura,.282*Math.cos(a),.282*Math.sin(a))
  }
  bloco(grafite,0,1.49,0,.335,2.24,.36);
  for(const lado of [-1,1]){
   bloco(aco,lado*.171,1.476,0,.025,2.086,.392);
   bloco(branco,lado*.19,1.564,0,.016,1.77,.059,fita);
   bloco(azul,0,1.47,lado*.193,.25,2.11,.036);
   bloco(branco,0,1.721,lado*.217,.057,1.411,.021,fita);
   vara(aco,vetor(lado*.126,2.076,0),vetor(lado*.76,2.63,0),.052);
   vara(aco,vetor(0,2.076,lado*.166),vetor(0,2.63,lado*.648),.052);
  }
  // Cruzeta e caixa das quatro placas, acima da passagem dos ciclistas.
  disco(azul,2.55,.43,.112);
  bloco(escuro,0,3.41,0,2.04,1.63,1.658);
  for(const s of [-1,1]){
   bloco(aco,0,3.41+s*.809,0,2.086,.061,1.705);
   bloco(branco,0,3.41+s*.728,0,2.063,.082,1.68,fita);
   bloco(azul,0,3.41+s*.645,0,2.067,.075,1.684);
   for(const v of [-1,1]){
    bloco(grafite,s*.977,3.41,v*.784,.118,1.424,.126);
    for(const y of [2.883,3.937])bloco(aco,s*.979,y,v*.787,.125,.056,.13)
   }
  }
  bloco(grafite,0,4.277,0,1.725,.059,1.386);disco(aco,4.353,.458,.139);
  disco(branco,4.397,.465,.046,fita);
  // O pano enche entre a verga inclinada e a retranca. O segundo pano,
  // menor e em outro plano, mantém a silhueta reconhecível de lado.
  const pe=vetor(-.977,4.55,.419),pontaB=vetor(1.14,4.942,.181),pontaC=vetor(-.04,4.578,-.977);
  const topo=ponta.clone().addScaledVector(cima,-.14);
  vara(azul,vetor(-.22,4.346,0),vetor(.302,4.735,.119),.114);
  vara(grafite,pe,pontaB,.098);vara(cobre,pe,pontaC,.07);
  vara(grafite,pe,ponta,.068);vara(aco,pontaC,topo,.042);
  vara(branco,pe.clone().addScaledVector(cima,-.104),pontaB.clone().addScaledVector(cima,-.104),.032,fita);
  function pano(a,b,c,bojo,faixas){
   const ponto=(u,v)=>a.clone().lerp(b,u).lerp(c,v)
    .addScaledVector(bojo,Math.sin(Math.PI*u)*Math.cos(v*Math.PI/2)*(1-v));
   for(const [v0,v1,tom,destino] of faixas){
    const paineis=new T.PlaneGeometry(1,1,9,3),pos=paineis.attributes.position;
    for(let i=0;i<pos.count;i++){
     const q=ponto(pos.getX(i)+.5,v0+(v1-v0)*(pos.getY(i)+.5));
     pos.setXYZ(i,q.x,q.y,q.z)
    }
    paineis.computeVertexNormals();
    (destino||estrutura).incluir(paineis,tom,vetor(0,0,0),vetor(1,1,1))
   }
   // Bainha contrastante sobre a borda de fuga.
   vara(aco,b,c,.022)
  }
  pano(pe,pontaB,topo,vetor(.06,.05,.56),[
   [.017,.103,perola],[.103,.164,cobre],[.164,.233,azul],
   [.233,.29,perola],[.29,.689,branco,fita],[.689,.72,grafite],
   [.72,.859,perola],[.859,.98,branco,fita]
  ]);
  pano(pontaC,pe,topo,vetor(-.39,.01,-.24),[
   [.042,.18,azul],[.18,.52,branco,fita],[.52,.606,perola],
   [.606,.735,azul],[.735,.96,perola]
  ]);
  for(let i=1;i<6;i++){
   const o=pe.clone().lerp(topo,i/6);
   vara(cobre,o,pe.clone().lerp(topo,i/6+.021),.078)
  }
  disco(escuro,ponta.y-.115,.121,.097,estrutura,ponta.x,ponta.z);
  fita.incluir(new T.SphereGeometry(1,14,10),branco,ponta,vetor(.118,.119,.118));
  return [estrutura.malha(),fita.malha()]
 }
 // Atlas com dez inscrições. Cada face tem a própria orientação de leitura.
 function placas(locais){
  const tela=document.createElement('canvas');tela.width=tela.height=1024;
  const c=tela.getContext('2d'),xyz=[],uv=[],indices=[];
  c.fillStyle='#061827';c.fillRect(0,0,1024,1024);
  c.textAlign='center';c.textBaseline='middle';c.font='900 212px Arial, sans-serif';
  for(const [i,p] of locais.entries()){
   const u=256+i%2*512,v=108+202*Math.floor(i/2);
   c.fillStyle='#f7f9e9';c.fillText(String(i+1).padStart(2,'0'),u,v+7,258);
   // Avista-se o mesmo número ao longo da avenida, do mar e do outro passeio.
   function lado(dx,dz,w){
    const n=xyz.length/3;
    for(const [a,b] of [[-1,-1],[1,-1],[1,1],[-1,1]]){
     xyz.push(p.x+dx+Math.sign(dz)*a*w,p.y+3.407+b*.594,p.z+dz-Math.sign(dx)*a*w);
     uv.push((u+147*a)/1024,1-(v-96*b)/1024)
    }
    indices.push(n,n+1,n+2,n,n+2,n+3)
   }
   lado(0,.834,.901);lado(0,-.834,.901);
   lado(1.026,0,.705);lado(-1.026,0,.705)
  }
  const geo=new T.BufferGeometry();
  geo.setAttribute('position',new T.Float32BufferAttribute(xyz,3));
  geo.setAttribute('uv',new T.Float32BufferAttribute(uv,2));geo.setIndex(indices);
  const map=new T.CanvasTexture(tela);map.colorSpace=T.SRGBColorSpace;map.anisotropy=4;
  const painel=new T.Mesh(geo,new T.MeshBasicMaterial({map}));
  painel.name='Postos • 01 a 10';return painel
 }
 // Cada farol guarda um halo na ponta. Nos acesos há também uma cauda
 // que percorre a borda da vela e se desfaz acima da verga.
 function cometas(pontos){
  const n=18,geo=new T.BufferGeometry();
  const p=new T.BufferAttribute(new Float32Array(n*pontos.length*3),3).setUsage(T.DynamicDrawUsage);
  const c=new T.BufferAttribute(new Float32Array(n*pontos.length*4),4).setUsage(T.DynamicDrawUsage);
  geo.setAttribute('position',p);geo.setAttribute('color',c);
  const pix=new Uint8Array(64*64*4);
  for(let i=0;i<64*64;i++){
   const x=(i%64-31.5)/32,y=(Math.floor(i/64)-31.5)/32,r=x*x+y*y;
   pix[4*i]=pix[4*i+1]=pix[4*i+2]=255;
   pix[4*i+3]=Math.min(255,Math.round(255*(.23*Math.exp(-r*6)+.77*Math.exp(-r*134))))
  }
  const map=new T.DataTexture(pix,64,64);map.magFilter=T.LinearFilter;map.needsUpdate=true;
  const mat=new T.PointsMaterial({map,vertexColors:true,size:3.66,transparent:true,depthWrite:false,blending:T.AdditiveBlending});
  const malha=new T.Points(geo,mat);
  malha.name='Cometas';malha.frustumCulled=false;
  function atualizar(t,noite,estatico,mascara){
   const instante=estatico?0:t,k=noite?1:.65;
   let indice=0;
   for(let i=0;i<pontos.length;i++){
    const q=pontos[i],aceso=!!(mascara&(1<<i));
    const fase=estatico?.71:(instante*.37+i*.319)%1;
    const brilho=aceso?.84+.13*Math.sin(fase*tau):.52;
    p.setXYZ(indice,q.x,q.y,q.z);
    c.setXYZW(indice++,aceso?.13:1,aceso?1:.58,aceso?.87:.165,k*brilho);
    if(!aceso)continue;
    for(let j=1;j<n;j++){
     const a=fase-.014*j;
     if(a<0)break;
     const r=.76+.188*Math.sin(a*Math.PI),ang=tau*(a*.74-.086);
     p.setXYZ(indice,q.x+r*Math.cos(ang),q.y-2.08+3.31*a,q.z+r*Math.sin(ang));
     const peso=Math.pow(1-(j-1)/(n-1),2)*Math.min(1,6*a,6-6*a);
     c.setXYZW(indice++,j===1?.91:.04,1,.84,k*peso*(j===1?.95:.42))
    }
   }
   geo.setDrawRange(0,indice);p.needsUpdate=true;c.needsUpdate=true
  }
  return {malha,atualizar}
 }
 function criar(postos){
  const raiz=new T.Group(),locais=bases(postos);
  raiz.name='Velas de Costa Clara';
  const pontos=locais.map(o=>o.clone().add(ponta));
  const [metal,led]=desenho(),material=new T.MeshPhongMaterial({
   side:T.DoubleSide,vertexColors:true,shininess:39,specular:0x475667
  });
  const corpo=new T.InstancedMesh(metal,material,locais.length);
  const faixas=new T.InstancedMesh(led,new T.MeshBasicMaterial({side:T.DoubleSide,vertexColors:true}),locais.length);
  const atlas=placas(locais),halo=cometas(pontos);
  corpo.name='Mastros';faixas.name='Sinais';corpo.receiveShadow=true;
  const m=new T.Matrix4();
  locais.forEach((p,i)=>{
   m.makeTranslation(p.x,p.y,p.z);corpo.setMatrixAt(i,m);faixas.setMatrixAt(i,m)
  });
  raiz.add(corpo,faixas,atlas,halo.malha);
  const turquesa=new T.Color(0x25f7dc),ambar=new T.Color(0xffac35);
  let anterior=-1,eraNoite=null,fixo=false;
  function atualizar(t,noite,estatico,mascara){
   const bits=mascara&1023;
   if(bits===anterior&&eraNoite===noite&&fixo&&estatico)return;
   if(bits!==anterior){
    for(let i=0;i<locais.length;i++)faixas.setColorAt(i,bits&(1<<i)?turquesa:ambar);
    faixas.instanceColor.needsUpdate=true
   }
   if(noite!==eraNoite)atlas.material.color.setScalar(noite?.85:1);
   halo.atualizar(t,noite,estatico,bits);
   anterior=bits;eraNoite=noite;fixo=estatico
  }
  atualizar(0,false,true,0);return {raiz,pontos,atualizar}
 }
 return {criar}
})();
