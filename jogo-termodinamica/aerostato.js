'use strict';
// Modelo cenográfico do aeróstato de Costa Clara. +Y sobe, a proa olha para -Z.
// Nem a pintura nem a chama alteram o modelo térmico ou o sorteio da cidade.
const aerostato=(()=>{
 const boca=4.05,altura=18.93,panos=24;
 const perfil=[[0,1.33],[.66,1.58],[1.84,2.48],[3.14,3.62],[5,5.16],[7,6.53],
  [9.3,7.77],[11.63,8.26],[13.19,8.14],[14.61,7.55],[15.92,6.52],[17.18,5.09],
  [18.25,3.29],[18.77,1.94],[18.92,.47],[18.93,0]];
 const marinho=0x102231,couro=0x47261f,metal=0x879daa,ouro=0xd99038,preto=0x12151e;
 const cores=[
  ['#0b3550','#0c5f77','#eb392a','#ff7542','#ffc55a','#fff1cb'],
  ['#241443','#6736a8','#05a792','#31edd1','#f7ca62','#fff8ed'],
  ['#672020','#9f2729','#ff8d20','#ffd452','#ffe5b2','#fff9e2'],
  ['#123469','#1677b2','#c72864','#fd5273','#f7d47a','#fcf7f2'],
  ['#0b1027','#222849','#8b49b3','#ed6e55','#ffc451','#fff7c1']
 ];
 const tema=i=>cores[Math.abs(Math.trunc(i))%cores.length]||cores[0];
 const tecidos=new Map(),figuras=new Map();
 let casco,leve,cestoLonge;
 const cilindrico=(r,y,a)=>V(r*Math.sin(a),y,r*Math.cos(a));
 function geometria(coords,uv,indices){
  const geo=new T.BufferGeometry();
  geo.setAttribute('position',new T.Float32BufferAttribute(coords,3));
  geo.setAttribute('uv',new T.Float32BufferAttribute(uv,2));
  geo.setIndex(indices);geo.computeVertexNormals();return geo;
 }
 // A área de cada corte é a soma dos triângulos entre os gomos. Para o volume
 // nominal, integra-se por troncos de cone semelhantes até o disco da boca.
 function balao(simples){
  const n=panos*(simples?2:8),m=simples?17:60;
  const linha=new T.CatmullRomCurve3(perfil.map(([y,r])=>V(r,y,0)));
  const aros=linha.getPoints(m);
  const raio=i=>1-.039*(1-Math.pow(Math.abs(Math.sin(PI*i*panos/n)),.76));
  let area=0,vol=0;
  for(let i=0;i<n;i++)area+=.5*raio(i)*raio(i+1)*Math.sin(TAU/n);
  for(let j=1;j<=m;j++){
   const a=aros[j-1],b=aros[j];
   vol+=area*(b.y-a.y)*(a.x*a.x+a.x*b.x+b.x*b.x)/3;
  }
  const fator=Math.sqrt(2200/vol),coords=[],uv=[],indices=[];
  let maximo=0;
  for(let j=0;j<=m;j++)for(let i=0;i<=n;i++){
   const r=aros[j].x*raio(i)*fator,y=aros[j].y,k=j*(n+1)+i;
   maximo=Math.max(maximo,r);
   coords.push(...cilindrico(r,boca+y,TAU*i/n).toArray());
   uv.push(i/n+.125,y/altura);
   if(i<n&&j<m)indices.push(k,k+1,k+n+1,k+1,k+n+2,k+n+1);
  }
  const geo=geometria(coords,uv,indices),normal=geo.attributes.normal;
  // Os dois bordos que compartilham a costura traseira têm UV diferentes.
  for(let j=0;j<m;j++){
   const k=j*(n+1);
   const q=V().fromBufferAttribute(normal,k).add(V().fromBufferAttribute(normal,k+n)).normalize();
   for(const l of [k,k+n])normal.setXYZ(l,q.x,q.y,q.z);
  }
  for(let i=0;i<=n;i++)normal.setXYZ(m*(n+1)+i,0,1,0);
  geo.userData={raio:maximo,garganta:aros[0].x*fator*raio(0)};
  return geo;
 }
 function disco(c,x,y,r,cor){
  c.beginPath();c.arc(x,y,r,0,TAU);c.fillStyle=cor;c.fill();
 }
 function pol(c,cor,...xy){
  c.fillStyle=cor;c.beginPath();
  for(let i=0;i<xy.length;i+=2)c.lineTo(xy[i],xy[i+1]);
  c.closePath();c.fill();
 }
 // Insígnia desenhada em curvas e recortes. O horizonte e as ondas unem as letras.
 function medalhao(c,p){
  const [noite,mar,quente,luz,sol,branco]=p;
  const grad=c.createLinearGradient(0,-240,0,240);
  grad.addColorStop(0,mar);grad.addColorStop(.47,noite);grad.addColorStop(1,noite);
  for(const [r,cor] of [[247,noite],[237,sol],[218,branco],[210,grad]])disco(c,0,0,r,cor);
  for(let i=0;i<4;i++){
   c.save();c.rotate(i*PI/2);pol(c,branco,0,-268,10,-228,0,-200,-10,-228);c.restore();
  }
  disco(c,0,-100,65,sol);
  for(let j=0;j<7;j++){
   c.save();c.translate(0,-100);c.rotate(j*PI/6);
   pol(c,sol,-82,-5,-99,0,-82,5);c.restore();
  }
  c.fillStyle=noite;c.fillRect(-111,-99,222,112);
  c.fillStyle=quente;c.fillRect(-143,-90,286,7);
  c.save();c.transform(1,0,-.15,1,0,0);
  pol(c,branco,-10,-65,-102,-65,-145,-23,-145,34,-114,66,-9,66,-9,31,-87,31,-102,19,-102,-13,-86,-30,-10,-30);
  pol(c,branco,9,-65,141,-65,141,-32,51,-32,51,-15,123,-15,123,14,51,14,51,32,141,32,141,66,9,66);
  c.restore();
  for(let j=0;j<3;j++){
   const l=153-24*j,y=94+j*25;
   c.fillStyle=[luz,sol,branco][j];c.beginPath();c.moveTo(-l,y);
   c.bezierCurveTo(-.34*l,y-47,.28*l,y+43,l,y-7);
   c.bezierCurveTo(.39*l,y+68,-.42*l,y-27,-l,y);c.fill();
  }
 }
 function padrao(indice,simples){
  const p=tema(indice),chave=(simples?'s':'a')+cores.indexOf(p);
  if(tecidos.has(chave))return tecidos.get(chave);
  const [navy,mar,fogo,coral,sol,marfim]=p;
  const t=texture(simples?768:3072,simples?288:1152,(c,w,h)=>{
   c.scale(w/3072,h/1152);
   const largura=3072,passo=largura/panos;
   // Gomos, faixas em onda, ombros escalonados e reforços de carga.
   c.fillStyle=navy;c.fillRect(0,0,largura,1152);
   for(let i=0;i<panos;i++){
    const x=i*passo;
    c.fillStyle=i%3===1?mar:navy;c.fillRect(x,0,passo,1134);
    c.fillStyle=[coral,fogo,sol,fogo,fogo,coral][i%6];c.fillRect(x,0,passo,237);
    c.fillStyle=[marfim,sol,coral][i%3];c.fillRect(x,176,passo,25);
   }
   function onda(y,amp,larg,cor,fase=0){
    c.beginPath();
    for(let x=0;x<=largura;x+=4)c.lineTo(x,y+amp*Math.sin(TAU*x/768+fase));
    for(let x=largura;x>=0;x-=4)c.lineTo(x,y+larg+amp*Math.sin(TAU*x/768+fase));
    c.closePath();c.fillStyle=cor;c.fill();
   }
   onda(185,59,88,sol,1.57);onda(203,59,59,fogo,1.57);
   onda(244,59,14,marfim,1.57);
   onda(499,102,483,fogo,.94);onda(492,102,36,sol,.94);
   onda(540,102,24,marfim,.94);onda(617,102,108,coral,.94);
   onda(773,42,72,sol,-.63);onda(796,42,35,marfim,-.63);
   for(let i=0;i<panos;i++){
    const x=i*passo;
    c.fillStyle=i%2?mar:navy;c.fillRect(x,913,passo,170);
    c.fillStyle=i%2?fogo:sol;c.fillRect(x,913,passo,33);
    pol(c,i%2?fogo:sol,x,933,x+passo,933,x+64,1011);
   }
   for(let j=0;j<4;j++){
    c.save();c.translate(384+768*j,460);
    if(j%2){
     // As insígnias laterais mais baixas abrem espaço para as asas de três faixas.
     for(const lado of [-1,1]){
      c.save();c.scale(lado,1);
      for(let k=0;k<3;k++){
       const y=k*49-67;
       const x=326-k*33;
       pol(c,[marfim,sol,coral][k],122,y,x,y-34,x-27,y+8,122,y+42);
      }
      c.restore();
     }
     c.scale(.68,.66);
    }else c.scale(1.016,1);
    medalhao(c,p);c.restore();
   }
   c.fillStyle='#192130';c.fillRect(0,1041,3072,111);
   c.fillStyle=sol;c.fillRect(0,1050,3072,8);c.fillRect(0,1127,3072,11);
   c.fillStyle=navy;c.fillRect(0,0,3072,35);
   c.fillStyle=sol;c.fillRect(0,17,3072,5);
   c.fillStyle=marfim;c.fillRect(0,37,3072,3);
   for(let j=0;j<panos;j++){
    const x=j*passo,g=c.createLinearGradient(x,0,x+128,0);
    pol(c,j%2?sol:marfim,x+18,40,x+110,40,x+64,89);
    g.addColorStop(0,'#200d1a72');g.addColorStop(.16,'#130d1e15');g.addColorStop(.5,'#ffffff0c');
    g.addColorStop(.84,'#1a0c1518');g.addColorStop(1,'#11041664');
    c.fillStyle=g;c.fillRect(x,0,passo,1152);
    c.fillStyle='#04061255';c.fillRect(x,0,3,1152);
    c.fillStyle='#fff4dd66';c.fillRect(x+3,0,1.6,1152);
    if(!simples)for(let k=0;k<1152;k+=6)c.fillRect(x+6,k,1,3);
   }
   for(let y=28;y<1145;y+=92){
    c.fillStyle='#12052342';c.fillRect(0,y,3072,2);
    c.fillStyle='#fffefa31';c.fillRect(0,y+2,3072,1);
   }
   if(!simples){
    c.fillStyle='#fffce310';
    for(let i=0;i<1152;i+=3)c.fillRect(0,i,3072,1);
    c.fillStyle='#12051610';
    for(let i=1;i<3072;i+=3)c.fillRect(i,0,1,1152);
   }
  });
  tecidos.set(chave,t);
  return t;
 }

 // A ferragem e os tirantes são grupos estáticos. Reunir por material evita
 // desenhar cada porca, anel de cobre e cabo como um objeto separado.
 function solda(){
  const coords=[],normais=[],cores=[],indices=[];
  const pose=new T.Object3D(),v=V(),up=V(0,1,0),normal=new T.Matrix3();
  const haste=new T.CylinderGeometry(1,1,1,8),junta=new T.IcosahedronGeometry(1,0);
  function unir(geo,cor,p=V(),s=V(1,1,1),q){
   const tom=new T.Color(cor),off=coords.length/3;
   const pos=geo.attributes.position,norm=geo.attributes.normal;
   pose.position.copy(p);pose.scale.copy(s);pose.quaternion.identity();
   if(q)pose.quaternion.copy(q);
   pose.updateMatrix();normal.getNormalMatrix(pose.matrix);
   for(let i=0;i<pos.count;i++){
    v.fromBufferAttribute(pos,i).applyMatrix4(pose.matrix);
    coords.push(v.x,v.y,v.z);
    v.fromBufferAttribute(norm,i).applyNormalMatrix(normal);
    normais.push(v.x,v.y,v.z);cores.push(tom.r,tom.g,tom.b);
   }
   if(geo.index)for(let i=0;i<geo.index.count;i++)indices.push(off+geo.index.getX(i));
   else for(let i=0;i<pos.count;i++)indices.push(off+i);
  }
  function tubo(a,b,r,c){
   const d=b.clone().sub(a);
   unir(haste,c,a.clone().lerp(b,.5),V(r,d.length(),r),new T.Quaternion().setFromUnitVectors(up,d.normalize()));
  }
  function argola(p,r,esp,cor,n=24){
   const g=new T.TorusGeometry(r,esp,6,n);
   g.rotateX(PI/2);unir(g,cor,p);g.dispose();
  }
  function corda(pts,r,cor,fechar=false,passos=20){
   const g=new T.TubeGeometry(new T.CatmullRomCurve3(pts,fechar),passos,r,6,fechar);
   unir(g,cor);g.dispose();
  }
  function caixa(p,w,h,d,c){unir(cube,c,p,V(w,h,d))}
  function rebite(p,r,c){unir(junta,c,p,V(r,r,r))}
  function pronto(){
   const g=new T.BufferGeometry();
   g.setAttribute('position',new T.Float32BufferAttribute(coords,3));
   g.setAttribute('normal',new T.Float32BufferAttribute(normais,3));
   g.setAttribute('color',new T.Float32BufferAttribute(cores,3));
   g.setIndex(indices);haste.dispose();junta.dispose();return g;
  }
  return {tubo,argola,corda,caixa,rebite,pronto};
 }
 // Percurso anti-horário do guarda-corpo, arredondado nos quatro cantos.
 function volta(y,f){
  const pts=[];
  for(let i=0;i<4;i++){
   const x=i<2?.64:-.64,z=i===0||i===3?.47:-.47;
   for(let j=0;j<=5;j++){
    const a=(i+j/5)*PI/2;
    pts.push(V((x+.176*Math.sin(a))*f,y,(z+.176*Math.cos(a))*f));
   }
  }
  return pts;
 }
 function cesta(g){
  const coords=[],uv=[],indices=[];
  for(let k=0;k<2;k++){
   const aros=[[.055,.86],[.21,.91],[.895,1],[.974,1]];
   aros.forEach(([y,f],j)=>{
    const pts=volta(y,f-k*.068);let u=0;
    for(let i=0;i<=pts.length;i++){
     const p=pts[i%pts.length],a=coords.length/3;
     if(i)u+=p.distanceTo(pts[i-1]);
     coords.push(p.x,p.y,p.z);uv.push(u*.47,y);
     if(i<pts.length&&j<3){
      const b=a+pts.length+1;
      // A parede de dentro tem a face voltada para a tripulação.
      if(k)indices.push(a+1,a,b,b+1,a+1,b);
      else indices.push(a,a+1,b,a+1,b+1,b);
     }
    }
   });
  }
  const tranca=texture(1024,512,(c,w,h)=>{
   c.fillStyle='#371909';c.fillRect(0,0,w,h);
   for(let j=0;j<32;j++)for(let i=-1;i<16;i++){
    const x=64*i+32*(j%2),y=16*j;
    let g=c.createLinearGradient(x,y,x+64,y);
    g.addColorStop(0,'#67330f');g.addColorStop(.26,'#c48543');g.addColorStop(.5,'#ffc476');
    g.addColorStop(.82,'#cc8d51');g.addColorStop(1,'#5f320f');
    c.fillStyle=g;c.fillRect(x,y,64,14);
    c.fillStyle='#fff2c263';c.fillRect(x+4,y+2,56,2);c.fillRect(x+7,y+7,49,1);
    c.fillStyle='#38100760';c.fillRect(x+2,y+12,60,2);
   }
  });
  tranca.wrapT=T.RepeatWrapping;
  const canastra=mesh(geometria(coords,uv,indices),matte(0xffffff,{map:tranca,side:T.DoubleSide}),0,0,0,g);
  canastra.name='Vime trançado';
  canastra.material.emissiveMap=tranca;
  const selo=texture(256,256,c=>{
   c.translate(128,128);c.scale(.464,.464);medalhao(c,tema(0));
  });
  const emblema=mesh(plane,matte(0xffffff,{map:selo,emissiveMap:selo,emissive:0x927059,alphaTest:.4}),0,.486,.621,g,false);
  emblema.scale.set(.347,.347,1);emblema.rotation.x=.09;
  return canastra;
 }
 function acessorios(b,r){
  const {caixa,tubo,argola,corda,rebite}=b;
  const simples=typeof eco!=='undefined'&&eco,prata=0xdbe6db,linho=0xeac986,coral=0xdf4917;
  caixa(V(0,.058,0),1.305,.084,1.045,0x916342);
  for(let i=-4;i<5;i++)caixa(V(i*.138,.100,0),.131,.001,1.03,0xbe8e63);
  // O aro grosso protege o vime. Os cantos recebem presilhas e apoios.
  for(const [y,f,esp,cor] of [[.054,.866,.047,couro],[.224,.923,.021,0x734523],
   [.86,1,.016,0xc08035],[.97,1,.073,couro],[1.009,1.019,.009,0xe8b965]]){
   corda(volta(y,f),esp,cor,true,60);
  }
  for(const x of [-1,1])for(const z of [-1,1]){
   const pe=V(.578*x,.108,.44*z),base=V(.702*x,.964,.534*z),topo=V(.404*x,2.332,.363*z);
   tubo(pe,base,.059,marinho);tubo(base,topo,.043,couro);
   for(let j=0;j<3;j++){
    const t=.12+j*.345;
    tubo(base.clone().lerp(topo,t),base.clone().lerp(topo,t+.034),.049,ouro);
   }
   tubo(base.clone().lerp(topo,.915),topo,.047,metal);
   for(const p of [base,topo])rebite(p,.074,metal);
   // Colares, fecho roscado e manilha de união do feixe de suspensão.
   for(const [u,cor] of [[.036,preto],[.087,metal],[.157,couro],[.451,marinho],[.851,marinho]]){
    tubo(base.clone().lerp(topo,u),base.clone().lerp(topo,u+.024),.051,cor)
   }
   const manilha=(u,y)=>V(x*(.404+u),2.36+y,z*(.363+u));
   corda([manilha(-.016,0),manilha(-.045,.094),manilha(.016,.156),manilha(.081,.106),manilha(.045,.017)],.014,ouro,false,10);
   tubo(manilha(-.041,.008),manilha(.079,.008),.019,prata);
   tubo(manilha(.081,.079),manilha(.063,.043),.022,coral);
   if(!simples){
    for(let j=0;j<8;j++){
     const p=base.clone().lerp(topo,.189+j*.032);
     p.x+=x*.028;p.z+=z*.032;
     caixa(p,.009,.016,.009,linho)
    }
   }
   if(z===-1)tubo(topo,V(.404*x,2.332,.363),.026,metal);
   if(x===-1)tubo(topo,V(.404,2.332,.363*z),.026,metal);
   // Presilhas externas com tachas de latão.
   corda([V(.578*x,.08,.565*z),V(.62*x,.57,.61*z),V(.65*x,.947,.671*z),
    V(.65*x,1.047,.627*z),V(.65*x,.967,.551*z)],.042,couro);
   for(let j=0;j<3;j++)rebite(V(.648*x,.745+j*.084,(.654+j*.012)*z),.019,ouro);
   // Os cabos abrem em leque entre a armação do queimador e a saia resistente ao calor.
   for(let j=0;j<6;j++){
    const a=(j+.5)*PI/12,bocal=V(x*r*Math.sin(a),boca,z*r*Math.cos(a));
    tubo(topo,bocal,.0095,0xd0d7d5);
    tubo(bocal,bocal.clone().lerp(topo,.065),.017,marinho);
    rebite(bocal,.035,ouro);
   }
  }
  argola(V(0,boca,0),r,.042,preto,48);
  argola(V(0,boca+.085,0),r+.009,.025,ouro,48);
  for(const lado of [-1,1]){
   const x=lado*.571;
   // Reservatórios e correias na popa. Corredor livre no eixo central.
   tubo(V(x,.105,.328),V(x,.773,.328),.133,0x547683);
   for(const y of [.28,.613,.766])argola(V(x,y,.328),.131,.021,y===.766?metal:couro,16);
   tubo(V(x,.761,.328),V(x,.849,.328),.071,ouro);
   tubo(V(x-.062,.854,.328),V(x+.062,.854,.328),.019,0xbd2c18);
   argola(V(x,.867,.328),.071,.009,coral,14);
   tubo(V(x,.817,.328),V(x-.119*lado,.817,.328),.025,metal);
   tubo(V(x-.127*lado,.817,.33),V(x-.127*lado,.817,.29),.06,ouro);
   tubo(V(x-.127*lado,.817,.291),V(x-.127*lado,.817,.285),.049,preto);
   tubo(V(x-.127*lado,.817,.284),V(x-.14*lado,.852,.284),.005,prata);
   corda([V(x,.823,.328),V(.619*lado,1.06,.446),V(.475*lado,1.77,.383),
    V(.349*lado,2.221,.304),V(.179*lado,2.263,.18),V(.179*lado,2.293,0)],.019,preto);
   // Pegas externas e reforços de pouso.
   for(const j of [0,1]){
    const z=lado*(j?.584:.633);
    corda([V(-.174,.79-j*.51,z),V(-.18,.708-j*.51,z*1.081),
     V(.18,.708-j*.51,z*1.081),V(.174,.79-j*.51,z)],.023,0xd2af77);
   }
   tubo(V(.489*lado,.029,-.409),V(.489*lado,.029,.409),.029,preto);
   // Bolso de lona e cabo de amarração enrolado nas laterais do cesto.
   // A linha central em frente ao painel e o selo traseiro ficam livres.
   const face=(u,y,v)=>V(lado*u,y,v);
   if(lado>0){
    caixa(face(.807,.551,.008),.113,.441,.528,couro);
    caixa(face(.861,.521,.008),.05,.39,.489,0xb86233);
    caixa(face(.866,.693,.008),.08,.184,.509,0x803c25);
    for(const j of [-1,1]){
     const z=.158*j;
     caixa(face(.898,.575,z),.034,.521,.062,couro);
     caixa(face(.918,.552,z),.028,.093,.082,ouro);
     caixa(face(.933,.552,z),.008,.069,.058,preto);
     caixa(face(.938,.552,z),.009,.08,.028,0xb6602d);
     for(let i=0;i<3;i++)rebite(face(.916,.656+.049*i,z),.011,ouro);
     corda([face(.882,.757,z),face(.857,.946,z),face(.834,1.059,z),face(.738,1.02,z),face(.736,.941,z)],.029,couro,false,10)
    }
    caixa(face(.92,.706,0),.018,.058,.146,marinho);
    for(let j=-1;j<=1;j++)caixa(face(.93,.707,j*.033),.006,.017,.021,j===0?ouro:prata)
   }else{
    const voltas=simples?3:7;
    const espiras=Array.from({length:voltas*14+1},(_,j)=>{
     const a=j*PI/7,t=j/(voltas*14);
     return face(.853+.024*Math.sin(a),.539+(.293-.117*t)*Math.cos(a),(.245-.119*t)*Math.sin(a))
    });
    corda(espiras,.015,linho,false,voltas*18);
    for(const j of [-1,1]){
     corda([face(.721,.934,j*.094),face(.794,1.044,j*.094),face(.853,.931,j*.094),
       face(.888,.676,j*.094),face(.812,.649,j*.094)],.021,marinho,false,10);
     rebite(face(.891,.741,j*.094),.018,ouro)
    }
    corda([face(.86,.711,0),face(.901,.521,-.029),face(.895,.314,-.117),face(.789,.267,-.241)],.014,linho,false,10)
   }
   for(const j of [-1,1]){
    const tira=(u,w)=>V(lado*u,w,j*(.57+.09*w));
    corda([tira(.365,.086),tira(.381,.547),tira(.395,.879),V(lado*.395,1.036,j*.705),V(lado*.395,.995,j*.571)],.032,marinho,false,12);
    for(const y of [.274,.671,.811]){
     const p=tira(.385,y);p.z+=.029*j;
     caixa(p,.082,.046,.025,couro);p.z+=.019*j;
     rebite(p,.015,ouro)
    }
    if(!simples)for(let m=0;m<5;m++)caixa(V(lado*(.22+.069*m),.994,j*.715),.044,.008,.009,linho)
   }
   // Queimadores duplos, manche vermelho, serpentinas de cobre e apoio central.
   const eixo=.187*lado;
   tubo(V(eixo,2.258,0),V(eixo,2.395,0),.118,metal);
   tubo(V(eixo,2.365,0),V(eixo,2.689,0),.161,preto);
   for(let j=0;j<6;j++)argola(V(eixo,2.399+.047*j,0),.165,.019,0xba6330);
   for(let j=0;j<8;j++){
    const v=cilindrico(.175,2.342,j*PI/4);v.x+=eixo;
    tubo(v,V(v.x,2.694,v.z),.012,metal);
   }
   for(const y of [2.366,2.694])argola(V(eixo,y,0),.174,.021,metal);
   tubo(V(eixo,2.322,0),V(eixo,2.246,-.209),.019,ouro);
   tubo(V(eixo-.091,2.246,-.209),V(eixo+.091,2.246,-.209),.024,0xf23916);
   for(const j of [-1,1]){
    const z=j*.296;
    tubo(V(eixo,2.319,z),V(eixo,2.319,z-j*.17),.029,metal);
    tubo(V(eixo,2.319,z),V(eixo,2.319,z+j*.062),.039,ouro);
    tubo(V(eixo,2.319,z+j*.062),V(eixo,2.319,z+j*.081),.031,preto);
    tubo(V(eixo+j*.052,2.246,-.209),V(eixo+j*.075,2.246,-.209),.026,preto)
   }
   argola(V(eixo,2.272,0),.118,.014,ouro,18);
   if(!simples){
    corda([V(eixo,2.283,.085),V(eixo+.091*lado,2.249,.181),V(eixo+.151*lado,2.299,.215),
      V(eixo+.172*lado,2.514,.147),V(eixo+.156*lado,2.651,.053)],.011,0xb05e34,false,13);
    for(let m=0;m<8;m++){
     const p=cilindrico(.174,2.694,m*PI/4);p.x+=eixo;
     rebite(p,.022,ouro)
    }
   }
  }
  tubo(V(0,2.335,-.355),V(0,2.335,.355),.033,metal);
  tubo(V(-.403,2.335,0),V(.403,2.335,0),.036,metal);
 }

 function painel(g,b){
  const fundo=texture(1024,384,(c,w,h)=>{
   c.fillStyle='#071322';c.fillRect(0,0,w,h);
   c.lineWidth=6;c.strokeStyle='#8c9ba4';c.strokeRect(6,6,w-12,h-12);
   for(const x of [32,w-32])for(const y of [32,h-32]){
    disco(c,x,y,13,'#cfcbbe');c.fillStyle='#544b45';c.fillRect(x-7,y-2,14,4);
   }
   const tons=tema(0);
   c.save();c.translate(209,180);c.scale(.45,.45);medalhao(c,tons);c.restore();
   c.fillStyle=tons[5];c.textAlign='center';c.font='bold 27px Arial';c.fillText('C O S T A   C L A R A',208,346);
   c.fillStyle='#3d5c70';c.fillRect(399,38,3,308);
   for(let j=0;j<4;j++){
    const y=77+76*j;
    disco(c,481,y,23,'#29333c');disco(c,481,y,17,['#72efd0','#72efd0','#669a89','#d79135'][j]);
    disco(c,476,y-5,6,'#fff8c0');
   }
   c.translate(775,192);
   for(const [r,cor] of [[177,'#b08643'],[169,'#ffe1a8'],[157,'#405165'],[147,'#091826']])disco(c,0,0,r,cor);
   for(let i=0;i<=30;i++){
    c.save();c.rotate((i/30-.5)*4.5);c.fillStyle=i<22?'#f9ebd3':'#ff7150';
    c.fillRect(-3,-135,6,i%5?13:29);c.restore();
   }
   // Símbolo do queimador, sem escala numérica.
   pol(c,'#ffbd60',-26,55,-14,72,-9,49,-3,70,12,41,25,68,18,94,-9,97,-25,86);
  });
  const cx=group(g,0,1.224,-.619);cx.rotation.x=-.577;cx.scale.setScalar(.847);
  for(const i of [-1,1])b.tubo(V(.165*i,.883,-.609),V(.165*i,1.20,-.638),.023,marinho);
  box(cx,paint(marinho),0,0,-.041,.588,.229,.078);
  const mostrador=mesh(plane,flat(0xffffff,{map:fundo}),0,0,.001,cx,false);mostrador.scale.set(.576,.216,1);
  const agulha=group(cx,.148,0,.003);
  box(agulha,flat(0xff451a),0,.028,0,.005,.079,.003);
  const eixo=mesh(new T.CircleGeometry(.011,16),flat(0xf0c98a),.148,0,.008,cx,false);
  eixo.name='Comando do queimador';return agulha;
 }
 function chama(g){
  const coords=[],indices=[],uv=[];
  const n=16,m=19;
  for(const lado of [-1,1]){
   const inicio=coords.length/3;
   for(let j=0;j<=m;j++)for(let i=0;i<=n;i++){
    const k=inicio+(n+1)*j+i,q=cilindrico(1,j/m,TAU*i/n);
    coords.push(...q.toArray());uv.push(lado,i/n);
    if(i<n&&j<m)indices.push(k,k+1,k+n+1,k+1,k+n+2,k+n+1);
   }
  }
  const uniforms={agora:{value:0},forca:{value:0}};
  const material=new T.ShaderMaterial({uniforms,transparent:true,blending:T.AdditiveBlending,depthWrite:false,
   vertexShader:`
    uniform float agora,forca;
    varying float altura,quente,borda;
    void main(){
     altura=position.y;
     float vento=agora*12.-altura*11.+uv.x*1.7;
     float onda=sin(vento+position.x*1.9)+.43*sin(2.1*vento+position.z*5.);
     quente=.57+.24*onda;
     float r=(.063+forca*.083+.065*sin(altura*4.1))*(1.-altura*altura)*(.91+.186*onda);
     borda=abs((normalMatrix*vec3(position.x,0.,position.z)).z);
     vec3 p=vec3(uv.x*.187+r*position.x,.0,r*position.z);
     p.x+=altura*(.063*sin(vento*.58)-uv.x*.09);
     p.z+=.078*altura*cos(vento*.67);
     p.y=altura*(.35+forca*2.17+.21*onda);
     gl_Position=projectionMatrix*modelViewMatrix*vec4(p,1.);
    }
   `,
   fragmentShader:`
    uniform float forca;
    varying float altura,quente,borda;
    void main(){
     float lingua=altura+.14*(quente-.5);
     vec3 cor=mix(vec3(.012,.29,1.),vec3(1.,.66,.089),smoothstep(.06,.24,lingua));
     cor=mix(cor,vec3(.97,.038,.001),smoothstep(.28,.77,lingua));
     float a=(.28+.69*forca)*(.28+.72*borda)*(1.-smoothstep(.53,.98,lingua));
     gl_FragColor=vec4(cor*(.65+.81*quente),a);
    }
   `});
  const fogo=mesh(geometria(coords,uv,indices),material,0,2.687,0,g,false);
  fogo.frustumCulled=false;
  const halo=glow(g,0,3.314,0,0xff922c,1.8,2.95,0);
  const nucleo=glow(g,0,2.798,0,0xfff5bd,.91,.57,0);
  return (t,f)=>{
   uniforms.agora.value=t;uniforms.forca.value=f;
   fogo.visible=halo.visible=nucleo.visible=f>.004;
   halo.material.opacity=f*.32;nucleo.material.opacity=f*.29;
  };
 }
 function criar(){
  const root=new T.Group();root.name='Aeróstato de Costa Clara';
  if(!casco)casco=balao(false);
  // As fitas de carga leem vértices do invólucro calibrado. O cálculo do
  // volume e o raio útil da boca continuam pertencendo somente ao molde.
  veicular57.montar(root,'Fitas de carga, manilhas e saia do envelope',39,l=>{
   const p=casco.attributes.position,t=panos*8+1,n=p.count/t-1;
   function canto(i,j,d=0){
    const a=j*t+i;
    return [p.getX(a)*(1+d),p.getY(a),p.getZ(a)*(1+d)]
   }
   const pontos=Array.from({length:panos+1},(_,i)=>canto(i*8,0));
   l.fio(0x804535,pontos,.044,7);
   for(let i=0;i<panos;i++){
    const k=i*8,a=TAU*i/panos;
    const fita=(u,lado)=>{
     const [x,y,z]=canto(k,Math.round(u*n*.89),.0018),b=.037*(2*lado-1);
     return [x+Math.cos(a)*b,y,z-Math.sin(a)*b]
    };
    l.pele(0x7a4236,Math.round(n*.89),1,fita);
    if(!(i%2)){
     const [x,y,z]=pontos[i];
     l.fio(0xc6aa7c,[[x*.981,y+.15,z*.981],[x*.929,y-.229,z*.929],
      [x*.904,y-.261,z*.904],[x*.868,y-.258,z*.868],[x*.844,y-.19,z*.844],[x*.861,y+.083,z*.861]],.023,6);
     l.bloco(ouro,x*.934,y-.203,z*.934,.116,.075,.047,0,a)
    }
   }
   for(const s of [-1,1]){
    const x=s*.483;
    l.fio(couro,[[x,.206,.552],[x,.173,.639],[x,.39,.698],[x,.513,.683],[x,.603,.581]],.029,6);
    veicular57.disco(l,metal,x,.483,.665,.083,.052,'z',18);
    veicular57.aro(l,ouro,x,.483,.7,.076,.011,'z',16);
    l.oval(0xda8f3d,x,.483,.714,.057,.057,.023,10,6);
    for(let i=-1;i<=1;i++)l.bloco(preto,x+.035*i,.483,.732,.007,.102,.01)
   }
  },'aerostato');
  const ardor={value:0},lua={value:0};
  const seda=paint(0xffffff,{map:padrao(0,false),specular:0x18130f,shininess:9,side:T.DoubleSide});
  // A luz se propaga do bocal à coroa. Na noite o próprio tecido transmite mais
  // luz aparente que os cabos e as faixas de carga, inclusive quando visto por baixo.
  seda.onBeforeCompile=s=>{
   Object.assign(s.uniforms,{ardor,lua});
   s.fragmentShader='uniform float ardor,lua;\n'+s.fragmentShader.replace(
    '#include <emissivemap_fragment>',`
     #include <emissivemap_fragment>
     float y=vMapUv.y;
     float fenda=abs(sin(75.39822369*vMapUv.x));
     float transmis=.51+.49*smoothstep(.01,.42,fenda);
     float luz=ardor*transmis*(.29+lua*.85)*(.47+1.97*exp(-3.31*y));
     vec3 radiancia=diffuseColor.rgb*vec3(1.27,.71,.29)+vec3(.152,.029,.004);
     totalEmissiveRadiance+=diffuseColor.rgb*lua*.174+radiancia*luz;
    `);
  };
  const env=mesh(casco,seda,0,0,0,root,false);
  env.name='Envelope em gomos';env.receiveShadow=false;
  const b=solda();acessorios(b,casco.userData.garganta);
  const vime=cesta(root);
  const indicador=painel(root,b),fogo=chama(root);
  const estrutura=paint(0xffffff,{vertexColors:true,shininess:31,specular:0x513e31});
  // Iluminação local da armação calculada por vértice. Assim a chama não força
  // uma troca de shaders nem introduz outra fonte de luz na cena inteira.
  estrutura.onBeforeCompile=s=>{
   s.uniforms.ardor=ardor;
   s.vertexShader='varying float calor;\n'+s.vertexShader.replace(
    '#include <begin_vertex>',`
     #include <begin_vertex>
     vec3 baliza=vec3(0.,3.11,0.)-position;
     calor=(.12+max(0.,dot(normal,normalize(baliza))))/(.49+dot(baliza,baliza));
    `);
   s.fragmentShader='uniform float ardor; varying float calor;\n'+s.fragmentShader.replace(
    '#include <emissivemap_fragment>',`
     #include <emissivemap_fragment>
     totalEmissiveRadiance+=ardor*vec3(1.,.426,.081)*(.014+3.3*calor*(.14+diffuseColor.rgb));
    `);
  };
  const corpo=mesh(b.pronto(),estrutura,0,0,0,root);
  if(typeof aeromar56!=='undefined')aeromar56.revestir(estrutura,.91,.62,.62,.45);
  corpo.name='Cesto, cabos e queimadores';
  function pintar(indice){seda.map=padrao(indice,false)}
  function animar(dt,t,potencia,noite){
   const nivel=clamp(potencia,0,1),f=nivel*(.93+.039*Math.sin(t*17.9)+.029*Math.sin(t*32.3));
   indicador.rotation.z=2.25-nivel*4.5;
   ardor.value=f;lua.value=noite?1:0;
   vime.material.emissive.setRGB(.17*f,.074*f,.023*f);
   fogo(t,f);
  }
  animar(0,0,0,false);
  return {root,animar,pintar};
 }
 // Silhuetas compartilham duas geometrias e uma paleta reduzida de materiais.
 function distante(indice=0){
  const g=new T.Group();
  if(!leve)leve=balao(true);
  if(!cestoLonge){
   const b=solda();b.caixa(V(0,.52,0),1.62,1.01,1.28,0xb57232);
   b.caixa(V(0,1,0),1.7,.18,1.38,couro);
   b.caixa(V(0,2.439,0),.58,.37,.52,metal);
   for(const i of [-1,1])for(const j of [-1,1]){
    const a=V(.296*i,2.39,.296*j);
    b.tubo(V(.734*i,.92,.563*j),a,.057,couro);
    b.tubo(a,V(.91*i,boca,.91*j),.042,preto);
    b.caixa(V(.563*i,.58,.655*j),.089,.89,.061,marinho);
    b.caixa(V(.563*i,.708,.701*j),.113,.11,.032,ouro)
   }
   b.caixa(V(0,.052,0),1.55,.108,1.24,couro);
   const garganta=leve.userData.garganta;
   for(let i=0;i<16;i++){
    const a=TAU*i/16,r=garganta*.982,t=TAU*(i+1)/16;
    b.tubo(cilindrico(r,boca,a),cilindrico(r,boca,t),.042,marinho);
    if(i%2===0)b.tubo(cilindrico(.39,2.54,a),cilindrico(r,boca,a),.018,ouro)
   }
   for(const s of [-1,1]){
    b.caixa(V(.188*s,2.526,0),.313,.351,.354,0xc56c34);
    b.caixa(V(.188*s,2.65,0),.349,.057,.387,marinho);
    b.caixa(V(.785*s,.493,0),.115,.473,.545,0x68361e);
    b.caixa(V(.859*s,.565,0),.039,.09,.544,ouro)
   }
   cestoLonge={geo:b.pronto(),mat:matte(0xffffff,{vertexColors:true})};
  }
  const p=tema(indice);
  if(!figuras.has(p)){
   const mapa=padrao(indice,true);
   figuras.set(p,matte(0xffffff,{map:mapa,emissive:0x7b4827,emissiveMap:mapa}));
  }
  mesh(leve,figuras.get(p),0,0,0,g,false);
  mesh(cestoLonge.geo,cestoLonge.mat,0,0,0,g,false);
  return g;
 }
 return {criar,distante};
})();
