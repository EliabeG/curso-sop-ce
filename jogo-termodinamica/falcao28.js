'use strict';
// Falcão 07 • rival cenográfico do Hidrovoo, frente −Z. A posição e a
// orientação pertencem ao controlador. Nenhuma peça altera a pontuação.
const falcao28=(()=>{
 const {sin,cos,PI}=Math,tau=2*PI,lados=[-1,1];
 const V=(x=0,y=0,z=0)=>new T.Vector3(x,y,z);
 function criar(){
  const raiz=new T.Group();raiz.name='Falcão 07';
  const ouro=0xffc309,acafrao=0xff850a,mar=0x102744,noite=0x071225,
   cinza=0x7d9bb4,branco=0xfaffff,rosa=0xff158e,gelo=0x72f9ff;
  // Fundição por acabamento. Um lote para a fuselagem, um para a iluminação.
  const caixa=new T.BoxGeometry(),bola=new T.SphereGeometry(1,20,12),pino=new T.CylinderGeometry(1,1,1,12);
  const inox=0xd4dfe2,titanio=0x546376,aluminio=0xbac8d2,cobre=0xde6932,borracha=0x060d15;
  const leve=typeof eco!=='undefined'&&eco;
  function molde(){
   const p=[],n=[],c=[],ix=[],k=new T.Color(),a=V(),mat=new T.Matrix4(),nm=new T.Matrix3(),q=new T.Quaternion();
   function add(g,r,xyz,esc,rot){
    const u=p.length/3,{position,normal}=g.attributes;
    mat.compose(V(...xyz),rot?.isQuaternion?rot:q.setFromEuler(new T.Euler(...(rot||[0,0,0]))),V(...esc));nm.getNormalMatrix(mat);k.set(r);
    for(let j=0;j<position.count;j++){
     a.fromBufferAttribute(position,j).applyMatrix4(mat);p.push(a.x,a.y,a.z);
     a.fromBufferAttribute(normal,j).applyNormalMatrix(nm);n.push(a.x,a.y,a.z);c.push(k.r,k.g,k.b)
    }
    for(const j of g.index.array)ix.push(u+j)
   }
   function barra(r,ini,fim,w,h=w){
    const b=V(...ini),dir=V(...fim).sub(b),centro=b.clone().addScaledVector(dir,.5);
    add(caixa,r,centro.toArray(),[w,h,dir.length()],q.setFromUnitVectors(V(0,0,1),dir.normalize()))
   }
   function fechar(){
    const g=new T.BufferGeometry();
    for(const [id,val] of [['position',p],['normal',n],['color',c]])g.setAttribute(id,new T.Float32BufferAttribute(val,3));
    g.setIndex(ix);g.computeBoundingSphere();return g
   }
   return {add,barra,fechar}
  }
  const casco=molde(),led=molde(),pas=molde();
  const verniz=new T.MeshPhongMaterial({vertexColors:true,shininess:83,specular:0x596574,side:T.DoubleSide});
  const claro=new T.MeshBasicMaterial({vertexColors:true,toneMapped:false});
  const caixaLed=(r,x,y,z,w,h,d,rot)=>led.add(caixa,r,[x,y,z],[w,h,d],rot);
  const bloco=(r,x,y,z,w,h,d,rot)=>casco.add(caixa,r,[x,y,z],[w,h,d],rot);
  const parafuso=new T.CylinderGeometry(1,1,1,6);
  const peca=(g,c,x,y,z,w,h,d,rot)=>casco.add(g,c,[x,y,z],[w,h,d],rot);
  const eixo=(c,x,y,z,r,h)=>peca(pino,c,x,y,z,r,h,r);
  const rebite=(x,y,z,r=.006)=>peca(parafuso,inox,x,y,z,r,.005,r);
  const fita=(c,pts,r,div=9)=>{
   const caminho=new T.CatmullRomCurve3(pts.map(p=>V(...p)));
   peca(new T.TubeGeometry(caminho,div,r,leve?4:6,false),c,0,0,0,1,1,1)
  };
  // Seções do monocoque. A pequena aresta acima da faixa escura continua
  // da tomada frontal até a cauda, sem duas esferas atravessando o capô.
  const secoes=[[-.559,.053,.018,.032],[-.542,.104,.022,.064],
   [-.475,.163,.024,.087],[-.367,.195,.027,.107],[-.255,.216,.028,.114],
   [-.105,.232,.031,.123],[.067,.235,.032,.126],[.215,.226,.037,.124],
   [.337,.199,.042,.106],[.432,.163,.051,.087]];
  function pele(perfis,inicio,fim,n,cor,folga=0,forma=.77){
   const p=[],i=[],f=t=>Math.sign(t)*Math.abs(t)**forma;
   for(const [z,w,y,h] of perfis)for(let k=0;k<=n;k++){
    const a=inicio+(fim-inicio)*k/n,j=p.length/3;
    p.push((w+folga)*f(sin(a)),y+(h+folga)*f(cos(a)),z);
    if(k&&j>n)i.push(j-n-2,j-1,j,j-n-2,j,j-n-1)
   }
   const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(p,3));
   g.setIndex(i);g.computeVertexNormals();peca(g,cor,0,0,0,1,1,1)
  }
  pele(secoes,-1.63,1.63,26,ouro);
  pele(secoes,1.63,tau-1.63,18,mar);
  const cupula=[[-.487,.033,.092,.011],[-.431,.094,.096,.035],[-.336,.131,.104,.071],
   [-.172,.153,.112,.123],[-.107,.152,.111,.128],[.024,.135,.112,.112],
   [.173,.107,.117,.074],[.262,.084,.119,.043],[.316,.037,.112,.01]];
  pele(cupula,-1.76,1.76,22,noite,0,.93);
  for(const s of lados){
   pele(secoes,s*.83,s*.897,2,mar,.0017);
   pele(secoes,s*.914,s*.937,1,branco,.0019);
   pele(secoes,s*1.55,s*1.72,2,borracha,.0021);
   pele(secoes,s*1.78,s*1.85,2,acafrao,.002);
   pele(cupula,s*.91,s*.98,1,cinza,.0017,.93);
   pele(cupula,s*.976,s*1.01,1,branco,.002,.93);
   pele(cupula,s*.062,s*.126,1,ouro,.002,.93);
   // Faróis afundados, com recorte em V, e tampa lateral da eletrônica.
   casco.barra(borracha,[s*.045,.029,-.565],[s*.129,.05,-.527],.018,.036);
   led.barra(branco,[s*.048,.03,-.573],[s*.13,.051,-.535],.008,.011);
   casco.barra(titanio,[s*.047,-.017,-.552],[s*.143,-.009,-.503],.009,.012);
   bloco(borracha,s*.205,.103,.024,.066,.023,.231,[0,0,-s*.58]);
   for(let j=0;j<7;j++){
    const z=-.059+j*.028;
    bloco(j===0?acafrao:titanio,s*.208,.114,z,.059,.009,.013,[-.27,0,-s*.57]);
    if(!leve)bloco(aluminio,s*.209,.118,z-.006,.06,.003,.003,[0,0,-s*.57])
   }
   for(const z of [-.075,.125])rebite(s*.206,.121,z);
   pele(secoes.slice(2,6),s*.97,s*.996,1,mar,.0022);
   if(!leve)for(const [z,w,y,h] of secoes.slice(2,6)){
    peca(parafuso,inox,s*(w+.002)*.814,y+(h+.002)*.715,z,.004,.008,.004,[0,0,-s*.54])
   }
  }
  for(const [z,r,c] of [[-.551,.033,mar],[-.566,.028,titanio],[-.571,.023,borracha],[-.575,.016,0x13567e]]){
   peca(pino,c,0,.018,z,r,.013,r,[PI/2,0,0])
  }
  peca(bola,0x1780a4,0,.018,-.582,.01,.01,.005);
  caixaLed(gelo,-.003,.023,-.587,.004,.003,.002);
  bloco(noite,0,.015,.369,.372,.204,.206,[-.19,0,0]);
  // Moldura em torno da placa de identificação, inclinada para a câmera de perseguição.
  bloco(ouro,0,.052,.449,.389,.211,.062,[-.19,0,0]);
  bloco(noite,0,.059,.471,.363,.182,.046,[-.19,0,0]);
  function marca(x,y,w,h,ang=0){
   caixaLed(branco,x,.063+y*cos(.19),.504-y*sin(.19),w,h,.009,[-.19,0,ang])
  }
  for(const s of lados){
   marca(-.068,s*.06,.094,.023);
   marca(-.068+s*.043,0,.023,.115)
  }
  marca(.067,.06,.108,.023);marca(.073,-.007,.025,.143,-.49);
  // Dutos carenados. Coroa, face interna escura e luzes de navegação.
  const voltas=leve?32:48;
  const anel=new T.TorusGeometry(.215,.028,9,voltas);
  const borda=new T.TorusGeometry(.202,.011,6,voltas);
  const luz=new T.TorusGeometry(.243,.0035,4,voltas);
  const faixaDuto=new T.CylinderGeometry(.244,.243,.022,voltas,1,true);
  const aroInterno=new T.CylinderGeometry(.187,.187,.059,voltas,1,true);
  const remendo=new T.TorusGeometry(.215,.029,9,4,-.34);
  const centros=[];
  for(const s of lados){
   for(const j of lados){
    const x=s*.484,z=j*.297,y=.04+j*.031;
    centros.push([x,y,z,s*j]);
    casco.barra(noite,[s*.14,-.025,j*.09],[x,y-.047,z],.104,.051);
    casco.barra(ouro,[s*.14,.025,j*.09],[x*.627,y+.004,z*.627],.063,.029);
    casco.barra(cinza,[s*.165,-.02,j*.073],[x*.78,y-.024,z*.78],.019,.017);
    if(!leve)for(const v of lados)fita(v>0?cobre:borracha,
     [[s*.207,.046,j*(.121+v*.012)],[s*.25,.038,j*(.147+v*.012)],[s*.302,y+.014,j*(.173+v*.012)]],.0054,4);
    casco.add(anel,j===1?ouro:acafrao,[x,y,z],[1,1,1.65],[PI/2,0,0]);
    casco.add(borda,mar,[x,y+.033,z],[1,1,1],[PI/2,0,0]);
    peca(faixaDuto,mar,x,y,z,1,1,1);peca(aroInterno,borracha,x,y,z,1,1,1);
    led.add(luz,j===1?rosa:branco,[x,y+.002,z],[1,1,1],[PI/2,0,0]);
    for(let i=0;i<4;i++){
     const a=i*tau/4+.43;
     casco.barra(titanio,[x,y-.03,z],[x+.209*cos(a),y-.027,z+.209*sin(a)],.011,.012);
     peca(remendo,mar,x,y,z,1,1,1.68,[PI/2,0,a+.17]);
     rebite(x+.217*cos(a),y+.048,z+.217*sin(a),.0073);
     if(!leve){
      bloco(inox,x+.216*cos(a-.24),y+.048,z+.216*sin(a-.24),.018,.002,.006,[0,.24-a,0]);
      bloco(mar,x+.216*cos(a+.24),y+.048,z+.216*sin(a+.24),.021,.002,.011,[0,-.24-a,0])
     }
    }
    eixo(borracha,x,y,z,.043,.092);
    eixo(titanio,x,y+.039,z,.046,.01);
    eixo(ouro,x,y+.048,z,.032,.008);
    eixo(mar,x,y+.055,z,.019,.008);
    rebite(x,y+.06,z,.009);
    eixo(acafrao,x,y-.043,z,.045,.01);
    for(let n=0;n<(leve?6:12);n++){
     const a=n*tau/(leve?6:12);
     bloco(cobre,x+.043*cos(a),y-.009,z+.043*sin(a),.005,.026,.013,[0,-a,0]);
     if(!leve)bloco(borracha,x+.035*cos(a),y+.044,z+.035*sin(a),.014,.002,.007,[0,-a,0])
    }
   }
   // Aletas em V, barras de luz traseiras e aletas de admissão.
   // Aletas laminadas. As faixas e as luzes compartilham as mesmas seções.
   const bordo=(u,t)=>[s*(.163+.165*u),.078+.22*u,.222+.231*u+t*(.215-.118*u)];
   function aleta(u,v,r){
    const a=bordo(u,0),b=bordo(u,1),c=bordo(v,1),d=bordo(v,0);
    const pontos=[];
    for(const e of lados)for(const [x,y,z] of [a,b,c,d])pontos.push(x+e*.014,y,z);
    const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(pontos,3));
    g.setIndex([0,1,2,0,2,3,4,6,5,4,7,6,0,4,5,0,5,1,2,6,7,2,7,3,1,5,6,1,6,2,0,3,7,0,7,4]);
    const chato=g.toNonIndexed();chato.computeVertexNormals();
    chato.setIndex(Array.from({length:36},(_,k)=>k));peca(chato,r,0,0,0,1,1,1)
   }
   for(const [u,v,r] of [[0,.42,ouro],[.42,.65,mar],[.65,.685,branco],[.685,.749,mar],[.749,.967,ouro],[.967,1,borracha]])aleta(u,v,r);
   casco.barra(mar,bordo(0,1),bordo(1,1),.034,.029);
   led.barra(rosa,[s*.17,.084,.452],[s*.322,.292,.563],.019,.014);
   casco.barra(mar,[s*.158,-.051,.404],[s*.56,.049,.531],.075,.044);
   casco.barra(acafrao,[s*.16,-.041,.419],[s*.56,.063,.538],.039,.017);
   led.barra(rosa,[s*.167,-.047,.437],[s*.56,.052,.568],.012,.018);
   bloco(titanio,s*.556,.058,.556,.057,.046,.041);
   caixaLed(branco,s*.555,.06,.578,.042,.014,.007);
   peca(bola,mar,s*.708,.061,.295,.039,.034,.067);
   led.add(bola,gelo,[s*.736,.061,.295],[.013,.014,.044]);
  }
  // Três pás para cada rotor. Geometria partilhada.
  for(let i=0;i<3;i++){
   const a=i*tau/3;
   const sec=[[.039,-.012,.009],[.071,-.022,.015],[.112,-.026,.014],[.143,-.016,.02],
    [.151,-.012,.022],[.163,-.005,.024],[.175,.005,.026],[.178,.013,.021]];
   for(let j=0;j<sec.length-1;j++){
    const g=new T.BufferGeometry(),p=[];
    for(const [x,z1,z2] of sec.slice(j,j+2)){
     const h=(.182-x)*.041;
     p.push(x,-h,z1,x,h+.003,(z1+z2)/2,x,h,z2)
    }
    g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.setIndex([0,1,3,1,4,3,1,2,4,2,5,4]);
    g.computeVertexNormals();pas.add(g,j===4?inox:j>4?acafrao:j===3?ouro:mar,[0,0,0],[1,1,1],[0,a,0])
   }
  }
  function parte(g,m,nome){
   const o=new T.Mesh(g,m);o.name=nome;raiz.add(o);return o
  }
  parte(casco.fechar(),verniz,'Falcão · fuselagem');
  parte(led.fechar(),claro,'Falcão · identificação e luzes');
  const rotor=pas.fechar(),helices=centros.map(([x,y,z])=>{
   const o=parte(rotor,verniz,'Falcão · hélice');o.position.set(x,y+.013,z);return o
  });
  // Quatro fitas estreitas de intensidade decrescente em +Z local.
  const g=new T.BufferGeometry(),seg=15,cores=[],idx=[];
  for(let b=0;b<4;b++)for(let i=0;i<=seg;i++){
   const u=i/seg,o=2*(b*(seg+1)+i);
   for(const l of lados)cores.push(1,b%2?.16:.008,b%2?.66:.34,(1-u)**1.4*(b%2?.59:.86));
   if(i<seg)idx.push(o,o+1,o+2);
   if(i<seg-1)idx.push(o+1,o+3,o+2)
  }
  const pos=new T.BufferAttribute(new Float32Array(cores.length*3/4),3).setUsage(T.DynamicDrawUsage);
  g.setIndex(idx);g.setAttribute('position',pos);g.setAttribute('color',new T.Float32BufferAttribute(cores,4));
  g.boundingSphere=new T.Sphere(V(0,.04,1.3),1.25);
  const halo=new T.MeshBasicMaterial({vertexColors:true,transparent:true,side:T.DoubleSide,depthWrite:false,blending:T.AdditiveBlending,toneMapped:false});
  halo.forceSinglePass=true;
  const fitas=parte(g,halo,'Falcão · rastro');fitas.renderOrder=3;
  function animar(t,v,escuro,reduzir){
   const k=Math.min(1,Math.max(0,v/13));
   verniz.emissive.setHex(escuro?0x171928:0x020307);
   claro.color.setScalar(escuro?1.45:1.1);
   for(let i=0;i<4;i++)helices[i].rotation.y=i*.5+(reduzir?0:centros[i][3]*t*41);
   fitas.visible=!reduzir&&v>.3;
   halo.opacity=(escuro?.84:1)*(.36+.64*k);
   if(!fitas.visible)return;
   let n=0;
   for(let b=0;b<4;b++){
    const s=b<2?-1:1;
    for(let i=0;i<=seg;i++){
     const u=i/seg,onda=sin(u*8-t*9+s),h=(1-u)*(b%2?.046:.022);
     const x=s*(.54+u*.059)+.015*u*onda;
     const y=.061-.048*u+.025*u*onda;
     const z=.568+u*(.25+1.27*k)*(b%2?.78:1);
     pos.setXYZ(n++,x-h*.6,y-h,z);pos.setXYZ(n++,x+h*.6,y+h,z)
    }
   }
   pos.needsUpdate=true
  }
  if(typeof aeromar56!=='undefined')aeromar56.revestir(verniz,1,1.28,1.1,.32);
  // Protetores vazados sobre os quatro dutos e guias dos condutores.
  // A menor altura na zona das pás é +46 mm acima do plano do anel.
  veicular57.montar(raiz,'Coroa ventilada e defensas dos dutos',19,l=>{
   for(const [x,y,z] of centros){
    veicular57.aro(l,0x496476,x,y+.05,z,.185,.004,'y',18);
    veicular57.aro(l,0xc68b43,x,y+.06,z,.082,.004,'y',16);
    for(let i=0;i<6;i++){
     const a=i*tau/6;
     l.fio(0x374d62,[[x+.041*cos(a),y+.054,z+.041*sin(a)],
      [x+.083*cos(a),y+.061,z+.083*sin(a)],[x+.184*cos(a),y+.051,z+.184*sin(a)],
      [x+.217*cos(a),y+.039,z+.217*sin(a)]],.0036,4);
     veicular57.disco(l,0xc8d6d6,x+.21*cos(a),y+.047,z+.21*sin(a),.008,.013,'y',6)
    }
    l.fio(0xde5c28,[[x*.329,.016,z*.281],[x*.556,y+.037,z*.571],[x*.688,y+.033,z*.647]],.006)
   }
  },'falcao');
  animar(0,0,false,false);
  return {raiz,animar}
 }
 return {criar}
})();
