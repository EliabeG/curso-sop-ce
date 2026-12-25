'use strict';
// Vida nas calçadas. O centro das portas e a faixa de circulação ficam livres.
// As peças repetidas usam uma instância por transformação, agrupadas por loja.
const vidaCosta=(()=>{
 const conjunto=group();conjunto.name='Vida na rua';
 const base=matte(0xffffff),aceso=flat(0xffffff);
 const sombra=flat(0x170e21,{map:gaussian,transparent:true,depthWrite:false,opacity:.77});
 const bola=new T.SphereGeometry(1,10,7),miudo=new T.SphereGeometry(1,7,4);
 const tubo=new T.CylinderGeometry(1,1,1,14),cone=new T.CylinderGeometry(.64,1,1,12);
 const aco=0x26333d,linho=0xfff3d9,mel=0xb86937,sola=0xe1d4c3,ouro=0xf3b665;
 const verde=0x217965,couro=0x713e2e;
 const perfis=[
  [-33,67,0x105c54,0xbd723e,0xffe4b4],
  [-133,-33,0x168eab,0xfc637a,0xffefa8],
  [-233,167,0x5a2a23,0x8e2548,0xffcf6f]
 ];
 const pessoas=[
  [0xb6724c,0x241622,0xf87944,0x324361],
  [0x754531,0x181421,0x5aafb8,0x26364d],
  [0xc67751,0x311b17,0xf5be55,0x51434e],
  [0xe0a479,0x672e1d,0x7b588b,0x244269],
  [0x8c4831,0x211a16,0xffa994,0x255966],
  [0xdb956b,0x3a2821,0x3d6e9f,0xab7756]
 ];
 const cima=V(0,1,0),dir=V();
 function no(g,x=0,y=0,z=0){
  const a=new T.Object3D();a.position.set(x,y,z);g.add(a);return a;
 }
 function ligar(o,a,b,r){
  dir.subVectors(b,a);
  o.position.copy(a).lerp(b,.5);o.scale.set(r,dir.length(),r);
  o.quaternion.setFromUnitVectors(cima,dir.normalize());
 }
 function montar([torre,z,marca,acento,creme],indice){
  const quadra=torre+33;
  const sala=group(conjunto,quadra-16.72,.155,z);
  const fixo=new T.Object3D(),movel=new T.Object3D();
  const lotes=new Map(),gestos=[];
  function peca(pai,geo,tom,x,y,z,w,h,d,m=base){
   const o=no(pai,x,y,z);
   o.scale.set(w,h,d);
   const id=geo.id+'-'+m.id;
   if(!lotes.has(id))lotes.set(id,{geo,m,pecas:[],animadas:[]});
   lotes.get(id).pecas.push({o,tom});return o;
  }
  const bloco=(pai,c,x,y,z,w,h,d,m)=>peca(pai,cube,c,x,y,z,w,h,d,m);
  const elipse=(pai,c,x,y,z,w,h,d)=>peca(pai,w<.044?miudo:bola,c,x,y,z,w,h,d);
  const disco=(pai,c,x,y,z,r,h)=>peca(pai,tubo,c,x,y,z,r,h,r);
  function haste(pai,c,a,b,r){
   const o=disco(pai,c,0,0,0,1,1);ligar(o,V(...a),V(...b),r);return o;
  }
  function contato(x,z,w,d){
   peca(fixo,plane,0xffffff,x,.009,z,w,d,1,sombra).rotation.x=-PI/2;
  }
  function servir(pai,x,y,z,tipo,cor){
   const a=no(pai,x,y,z);
   if(tipo===1){
    peca(a,cone,0xd89851,0,.004,0,.049,.137,.049).rotation.x=PI;
    disco(a,creme,0,.066,0,.052,.024);
    elipse(a,cor,0,.102,0,.061,.056,.061);
    elipse(a,0xffe5ce,-.017,.152,.002,.047,.042,.047);
    elipse(a,0xe4374b,-.013,.193,.004,.014,.015,.014)
   }else if(tipo===2){
    bloco(a,acento,0,0,0,.079,.104,.034);
    bloco(a,ouro,0,.045,0,.08,.012,.037);
    for(const s of [-1,1])for(let i=0;i<2;i++)bloco(a,0x562919,s*.019,.067+.034*i,0,.036,.032,.026)
   }else{
    peca(a,cone,cor,0,.018,0,.063,.139,.063).rotation.x=PI;
    disco(a,linho,0,.084,0,.066,.014);disco(a,couro,0,.092,0,.053,.006);
    disco(a,marca,0,.004,0,.057,.042);
    elipse(a,creme,0,.007,-.055,.015,.014,.003)
   }
   return a
  }
  function vaso(x,z,h){
   contato(x,z,1.25,1.25);
   peca(fixo,cone,acento,x,.216,z,.268,.432,.268).rotation.x=PI;
   disco(fixo,creme,x,.411,z,.28,.051);disco(fixo,couro,x,.443,z,.25,.017);
   for(let i=0;i<13;i++){
    const ang=i*2.4,k=.113+.094*Math.sin(i*1.7);
    const folha=elipse(fixo,[0x27795b,0x317557,0x79a33b][i%3],x+k*Math.sin(ang),.48+h*.24,z+k*Math.cos(ang),.083,h*(.31+.09*Math.cos(i)),.035);
    folha.rotation.set(.24+k*2.9,ang,.17,'YXZ');
   }
  }
  // Par de clientes sentados de frente um para o outro. A cadeira é alinhada
  // ao quadril, inclusive nas pequenas diferenças de orientação entre as mesas.
  function cadeira(x,z,rot){
   const a=no(fixo,x,0,z);a.rotation.y=rot;
   contato(x,z,1.49,1.49);
   for(const s of [-1,1]){
    for(const d of [-1,1])haste(a,aco,[s*.241,0,d*.21],[s*.201,.444,d*.168],.021);
    haste(a,aco,[s*.21,.43,.19],[s*.21,.905,.275],.019)
   }
   for(let i=-2;i<=2;i++)bloco(a,mel,i*.096,.443,0,.088,.034,.409);
   for(let i=0;i<3;i++)bloco(a,i===2?marca:mel,0,.699+i*.081,.249+i*.016,.478,.065,.043).rotation.x=.17;
  }
  const mesa=4.25;
  montarMesa();
  function montarMesa(){
   contato(0,mesa,2.17,2.17);disco(fixo,aco,0,.035,mesa,.266,.058);
   disco(fixo,aco,0,.351,mesa,.043,.689);disco(fixo,acento,0,.69,mesa,.148,.093);
   disco(fixo,couro,0,.737,mesa,.496,.072);disco(fixo,creme,0,.78,mesa,.49,.018);
   for(const s of [-1,1]){
    disco(fixo,linho,.083*s,.799,mesa+.212*s,.124,.018);
    elipse(fixo,s>0?acento:mel,.084*s,.828,mesa+.212*s,.078,.037,.06);
    bloco(fixo,aco,.241*s,.802,mesa+.198*s,.019,.006,.156).rotation.y=.14*s;
   }
   disco(fixo,marca,-.314,.872,mesa,.058,.166);
   for(let j=0;j<4;j++){
    const x=-.314+.052*Math.cos(j*2.4),h=1.056+.074*Math.sin(j);
    haste(fixo,verde,[-.314,.914,mesa],[x,h,mesa+.02*j],.006);
    elipse(fixo,j%2?creme:acento,x,h,mesa+.02*j,.028,.029,.026);
   }
  }
  // Balcão de rua, bandeja e vitrine de produtos.
  const bancada=-4.09;
  contato(-.122,bancada,3.12,1.92);
  bloco(fixo,marca,-.15,.478,bancada,1.92,.917,.62);
  bloco(fixo,aco,-.15,.072,bancada,1.964,.124,.665);
  for(let j=0;j<16;j++)bloco(fixo,j%2?mel:couro,-1.058+j*.121,.518,bancada+.324,.084,.735,.038);
  bloco(fixo,acento,-.15,.921,bancada,2.011,.115,.717);
  bloco(fixo,creme,-.15,.996,bancada,2.052,.042,.746);
  for(let j=0;j<3;j++)bloco(fixo,creme,.815,.525,bancada-.145+.128*j,.036,.218,.067).rotation.x=-.42;
  bloco(fixo,aco,-.668,1.057,bancada,.649,.071,.402);
  for(let j=0;j<3;j++)servir(fixo,-.865+j*.193,1.165,bancada,indice,j%2?creme:acento);
  disco(fixo,linho,.512,1.038,bancada,.197,.036);
  for(let i=0;i<3;i++)elipse(fixo,i===2?acento:mel,.47+i*.053,1.08,bancada+.049*Math.sin(i*4),.063,.044,.046);
  vaso(.382,-5.89,.975);vaso(-.153,6.077,.861);vaso(-.594,-2.397,.652);
  // Ombrelone radial. A haste fica no fundo da mesa, sem cruzar o corredor.
  const mastro=-.56;
  disco(fixo,aco,mastro,.05,mesa,.237,.1);disco(fixo,couro,mastro,1.19,mesa,.03,2.38);
  const vs=[],cs=[];
  for(let j=0;j<12;j++){
   const a=j*TAU/12,b=(j+1)*TAU/12,cor=new T.Color(j%2?marca:creme);
   const p=[.0,2.442,0],q=[1.222*Math.cos(a),2.151,1.222*Math.sin(a)],r=[1.222*Math.cos(b),2.151,1.222*Math.sin(b)];
   const u=[q[0],2.018,q[2]],v=[r[0],2.018,r[2]];
   for(const [tri,k] of [[[p,r,q],1],[[q,r,u],.84],[[u,r,v],.84]]){
    for(const vv of tri){vs.push(...vv);cs.push(cor.r*k,cor.g*k,cor.b*k)}
   }
   haste(fixo,couro,[mastro,2.428,mesa],[mastro+q[0],2.126,mesa+q[2]],.012)
  }
  const tela=new T.BufferGeometry();
  tela.setAttribute('position',new T.Float32BufferAttribute(vs,3));tela.setAttribute('color',new T.Float32BufferAttribute(cs,3));
  tela.computeVertexNormals();
  mesh(tela,matte(0xffffff,{side:T.DoubleSide,vertexColors:true}),mastro,0,mesa,sala);
  disco(fixo,acento,mastro,2.445,mesa,.081,.067);
  function cliente(id,x,z,yaw,sentado,atendente){
   const k=(id+indice*2)%6,[pele,cabelo,blusa,calca]=pessoas[k],camisa=atendente?linho:blusa;
   if(sentado)cadeira(x,z,yaw);
   const pessoa=pessoas58.criar({id:atendente?14+indice%2:[11,8,9,1,13,12][k],j:id+indice*4,pai:sala,
    cores:[pele,cabelo,camisa,calca,marca],sentado:sentado?.545:0});
   pessoa.root.position.set(x,0,z);pessoa.root.rotation.y=yaw;
   // As louças continuam no lote dinâmico da loja. A mão determina a
   // posição do produto e a rotação compensa o gesto de beber.
   const tempo=id*2.317+indice*.786,copo=atendente?null:servir(movel,0,0,0,indice,indice===1?acento:creme);
   const altura=indice===1?.192:indice===2?.115:.099;
   gestos.push((t,dist2)=>{
    const f=t*2.04+tempo,onda=.5+.5*Math.sin(t*1.22+(id%2)*PI+indice);
    const bebida=Math.max(0,(Math.sin(t*.76+tempo*2.3)-.59)/.41);
    const b=copo?bebida*bebida*(3-2*bebida):0,conversa=Math.sin(f*1.4)*onda*(1-b);
    pessoa.animate(0,0,{dist2,relogio:t,eco,balcao:true,bebida:b,copo:copo?altura:0,conversa});
    if(copo){
     pessoa.pegada(copo.position);
     copo.position.x-=indice===0?.061:.038;
     copo.position.applyQuaternion(pessoa.root.quaternion).add(pessoa.root.position);
     copo.rotation.set(indice===0?.328*b:0,yaw,0,'YXZ')
    }
   })
  }
  cliente(0,-.069,mesa-.797,PI+.144,true,false);
  cliente(1,.07,mesa+.797,-.067,true,false);
  cliente(2,-.244,bancada-.714,PI+.272,false,true);
  cliente(3,.128,bancada+.741,.249,false,false);
  fixo.updateMatrixWorld(true);
  for(const b of lotes.values()){
   const lote=new T.InstancedMesh(b.geo,b.m,b.pecas.length);sala.add(lote);
   b.lote=lote;lote.receiveShadow=b.m===base;lote.castShadow=b.m===base;
   lote.boundingSphere=new T.Sphere(V(0,1.2,0),7.3);
   b.pecas.forEach(({o,tom},i)=>{
    lote.setColorAt(i,new T.Color(tom));
    let an=o;while(an.parent)an=an.parent;
    if(an===movel)b.animadas.push({o,i});else lote.setMatrixAt(i,o.matrixWorld);
   });
   if(b.animadas.length)lote.instanceMatrix.setUsage(T.DynamicDrawUsage);
   b.pecas.length=0;
  }
  let ultimo=-1e5;
  function animar(t,d){
   const intervalo=eco?1/15:d<225?0:d<950?1/24:1/8;
   if(t>=ultimo&&t-ultimo<intervalo)return;
   ultimo=t;for(const atuar of gestos)atuar(t,d);
   movel.updateMatrixWorld(true);
   for(const {animadas,lote} of lotes.values())if(animadas.length){
    for(const {o,i} of animadas)lote.setMatrixAt(i,o.matrixWorld);
    lote.instanceMatrix.needsUpdate=true
   }
  }
  animar(0,1e6);
  return {sala,animar};
 }
 const enderecos=perfis.map(montar);
 function atualizar(t){
  for(const {sala,animar} of enderecos){
   const d=camera.position.distanceToSquared(sala.position);
   sala.visible=d<(eco?33*33:65*65);
   if(sala.visible)animar(t,d)
  }
 }
 return {atualizar};
})();
