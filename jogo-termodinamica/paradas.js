'use strict';
// Linha 085. A referência z de cada parada é o centro do ônibus, não a porta.
const paradasOrla=(()=>{
 const pontos=[
  {nome:'Cinema Luz',z:181.15},
  {nome:'Praia do Sol',z:53.15},
  {nome:'Píer das Marés',z:-74.85},
  {nome:'Terminal das Dunas',z:-234.85}
 ];
 const portas=pontos.map(p=>p.z-3.45);
 // Apenas a zona de assentos, o apoio traseiro e o totem. A largura adicional é
 // o raio do pedestre. As quadras de borders têm regras próprias para a câmera.
 function livre(x,z){
  if(x<13.08||x>15.969)return true;
  for(const p of portas){
   const r=z-p;
   if(x>=14.322&&Math.abs(r)<2.26||x>=13.11&&x<14.33&&Math.abs(r-1.818)<.412)return false;
  }
  return true;
 }
 function criar(){
  const {PI,sin,cos,abs,sqrt,min,max}=Math,q=PI/2;
  const lim=v=>max(0,min(1,v));
  const reduz=typeof matchMedia==='function'&&matchMedia('(prefers-reduced-motion: reduce)').matches;
  const normal=(a,b,x)=>{const u=lim((x-a)/(b-a));return u*u*(3-2*u)};
  const raiz=new T.Group();raiz.name='Linha 085 · abrigos';scene.add(raiz);
  const petroleo=0x123d4c,aco=0x234454,ferro=0x526a75,madeira=0xb47342,mel=0xd4995a,
   tangerina=0xff7138,marfim=0xf2e4c9,sombra=0x182937,neon=0xffdea1;
  const tons=[0xfd8666,0xffbf43,0x4fdfd6,0xb796fb];
  const seco=[],lamp=[],vidro=[],aux=new T.Object3D(),cor=new T.Color(),bloco=new T.BoxGeometry();
  function construir(lote,nome,mat,projeta){
   const o=new T.InstancedMesh(bloco,mat,lote.length);
   o.name=nome;o.castShadow=projeta;o.receiveShadow=projeta;
   lote.forEach(([c,x,h,z,l,a,p,rx,ry,rz],i)=>{
    aux.position.set(x,h,z);aux.scale.set(l,a,p);aux.rotation.set(rx,ry,rz);aux.updateMatrix();
    o.setMatrixAt(i,aux.matrix);o.setColorAt(i,cor.set(c));
   });
   raiz.add(o);
  }
  // Atlas único. Cada faixa tem identificação, ilustração local, totem e ação da cidade.
  const tela=document.createElement('canvas');tela.width=tela.height=1024;
  const ctx=tela.getContext('2d');
  function ret(c,x,y,l,a){ctx.fillStyle=c;ctx.fillRect(x,y,l,a)}
  function disco(c,x,y,r){
   ctx.fillStyle=c;ctx.beginPath();ctx.arc(x,y,r,0,2*PI);ctx.fill();
  }
  function texto(txt,f,x,y,l,c='#fff3dc',alinhar='left'){
   ctx.textBaseline='middle';ctx.textAlign=alinhar;ctx.font=f;ctx.fillStyle=c;ctx.fillText(txt,x,y,l);
  }
  function arte(i){
   const tom='#'+tons[i].toString(16),tinta='#082c3b',leite='#fff6dc';
   ctx.save();ctx.translate(0,i*256);
   ret(tinta,0,0,1024,256);
   // Frente, placa de acesso e placa de leitura longitudinal, elevada sobre a fila.
   ret(tom,0,0,152,96);texto('085','900 68px Arial',76,53,136,tinta,'center');
   texto(pontos[i].nome,'bold 53px Arial',172,52,460);
   ret(tom,158,88,471,4);
   ret('#103e49',0,106,444,144);
   ret(leite,10,116,117,124);ret(tinta,15,121,107,114);
   texto('8','900 89px Arial',68,183,84,leite,'center');
   texto('PILOTAR','bold 52px Arial',151,157,262);
   texto('LINHA 085','bold 40px Arial',151,212,252,tom);
   ret(tom,450,106,186,144);
   texto('085','900 86px Arial',543,165,165,tinta,'center');
   texto('BEIRA-MAR','bold 24px Arial',543,218,143,tinta,'center');
   // Cartaz com o recorte da paisagem correspondente à parada.
   ctx.save();ctx.translate(650,4);ctx.beginPath();ctx.rect(0,0,177,248);ctx.clip();
   const g=ctx.createLinearGradient(0,0,0,206);
   g.addColorStop(0,'#172f55');g.addColorStop(.73,tom);g.addColorStop(1,'#ffcd81');
   ret(g,0,0,177,248);disco('#fff0bb',103,87,43);
   if(i===0){
    for(let k=0;k<8;k++){
     const h=48+27*sin(k*2.6);
     ret('#193b4c',k*23,168-h,24,h);
     for(let j=0;j<h/12-1;j++)ret('#ffb170',k*23+5,174-h+j*12,11,5);
    }
    ret(tinta,0,98,44,79);texto('LUZ','bold 21px Arial',21,127,40,tom,'center');
   }else if(i===1){
    ctx.strokeStyle=tinta;ctx.lineWidth=7;ctx.beginPath();ctx.moveTo(53,56);
    ctx.quadraticCurveTo(25,107,36,182);ctx.stroke();
    for(let j=0;j<8;j++){
     ctx.beginPath();ctx.moveTo(52,56);
     ctx.quadraticCurveTo(42+j*10,5+j*6,52+72*cos(j*PI*.26),72+29*sin(j*PI*.26));ctx.stroke();
    }
   }else if(i===2){
    ctx.strokeStyle='#112e4b';ctx.lineWidth=4;ctx.beginPath();ctx.arc(70,99,51,0,2*PI);ctx.stroke();
    for(let k=0;k<12;k++){
     const a=k*PI/6,x=70+51*cos(a),y=99+51*sin(a);
     ctx.beginPath();ctx.moveTo(70,99);ctx.lineTo(x,y);ctx.stroke();disco('#163958',x,y,6);
    }
    for(const s of [-1,1]){
     ctx.beginPath();ctx.moveTo(70,99);ctx.lineTo(70+34*s,179);ctx.stroke();
    }
   }
   for(let j=0;j<5;j++){
    ctx.fillStyle=['#f6cf9d','#e69871','#ac6a64','#28576a','#103a4a'][j];
    ctx.beginPath();ctx.moveTo(-4,248);
    for(let x=-4;x<=184;x+=3)ctx.lineTo(x,146+j*11+(i===3?28*cos(.025*x+j):6*sin(.056*x+j)));
    ctx.lineTo(184,248);ctx.fill();
   }
   texto(pontos[i].nome.toUpperCase(),'bold 17px Arial',88,217,158,leite,'center');
   ctx.restore();
   // Itinerário abreviado, lido do alto para baixo.
   ret('#f3ebd6',835,5,184,246);
   texto('BEIRA-MAR','bold 23px Arial',849,31,150,tinta);ret('#fc793d',857,61,5,151);
   pontos.forEach(({nome},j)=>{
    disco(i===j?tinta:'#ef8e4a',860,67+47*j,i===j?9:6);
    texto(nome,'bold 15px Arial',874,67+47*j,137,tinta);
   });
   ctx.restore();
  }
  const imagens=[[],[]];
  function placa(i,x,h,z,w,a,angulo,uv,atalho=false){
   const [u,v,l,d]=uv;
   const c=cos(angulo),s=sin(angulo);
   for(const [k,j] of [[0,0],[1,0],[0,1],[0,1],[1,0],[1,1]]){
    const r=(k-.5)*w;
    imagens[+atalho].push(x+r*c,h+(j-.5)*a,portas[i]+z-r*s,(u+1+k*(l-2))/1024,1-(i*256+v+1+(1-j)*(d-2))/1024);
   }
  }
  for(const [i,z] of portas.entries()){
   arte(i);
   const cor=tons[i],add=(c,x,h,d,l,a,p,rz=0,b=seco)=>b.push([c,x,h,z+d,l,a,p,0,0,rz]);
   const luz=(...a)=>add(...a,0,lamp);
   // Longarinas, encosto, banco ripado e montantes ficam na faixa de serviço.
   for(const s of [-1,1]){
    add(petroleo,15.378,1.489,s*1.882,.184,2.63,.132);
    add(ferro,15.378,.279,s*1.882,.281,.213,.277);
    add(aco,14.696,2.502,s*1.881,1.544,.116,.113,-.341);
    add(aco,15.062,.449,s*1.168,.267,.553,.112);
    add(petroleo,14.971,.656,s*1.168,.767,.112,.114);
    luz(cor,15.27,1.576,s*1.882,.041,1.746,.043);
   }
   add(0xabf5f6,15.455,1.544,0,.041,2.369,3.66,0,vidro);
   add(aco,15.328,.429,0,.064,.086,3.85);
   for(let j=0;j<5;j++){
    add(j%2?mel:madeira,14.682+j*.132,.743,0,.119,.074,3.167);
    add(j%2?mel:madeira,15.256+j*.019,.896+j*.109,0,.077,.095,3.167,-.117);
   }
   for(const d of [-1.4,0,1.4]){
    add(ferro,14.787,.876,d,.061,.226,.046);
    add(aco,14.965,1.006,d,.481,.056,.061);
   }
   // Duas águas assimétricas com testeira metálica e iluminação indireta.
   add(petroleo,14.345,2.804,0,2.987,.129,4.232,-.063);
   add(marfim,14.365,2.907,0,3.039,.083,4.243,-.063);
   for(let j=0;j<13;j++)add(j%2?mel:madeira,13.02+j*.22,2.818-j*.014,0,.17,.056,4.084,-.063);
   for(const s of [-1,1]){
    add(aco,14.358,2.829,2.065*s,3.095,.234,.122,-.063);
    luz(cor,14.348,2.874,2.132*s,2.846,.069,.023);
    luz(neon,13.876,2.672,1.332*s,1.684,.042,.063);
   }
   for(let k=0;k<6;k++)add(0x223f55,14.74,2.949,-1.625+k*.65,1.674,.026,.617,-.063);
   add(petroleo,12.988,2.864,0,.173,.764,4.296);
   placa(i,12.894,2.864,0,4.172,.627,-q,[0,0,640,96]);
   // O totem fica ao lado da fila. A orientação +Z recebe quem vem da largada.
   add(petroleo,13.975,1.668,1.82,1.139,3.001,.108);
   add(aco,13.956,3.637,1.82,.101,1.632,.093);
   add(aco,13.839,3.828,1.82,1.688,1.303,.133);
   placa(i,13.839,3.826,1.899,1.594,1.214,0,[450,106,186,144]);
   placa(i,13.97,1.532,1.887,1.022,1.509,0,[650,4,177,248]);
   placa(i,13.97,1.532,1.755,1.022,1.509,PI,[835,5,184,246]);
   placa(i,13.97,2.521,1.885,1.025,.328,0,[0,106,444,144],true);
   placa(i,13.97,2.521,1.754,1.025,.328,PI,[0,106,444,144],true);
   add(cor,13.411,1.521,1.82,.044,2.49,.118);
   // Piso tátil na espera, sem peças sobre a ciclovia nem sobre o leito da via.
   add(0xda9d3e,13.276,.181,0,.342,.015,3.193);
   for(let j=-14;j<=14;j++)add(0xffce68,13.276,.194,j*.108,.283,.012,.029);
   add(0xeaa84c,10.668,.181,0,.589,.016,1.236);
   for(let j=-4;j<=4;j++)add(0xfde0a5,10.67,.195,j*.121,.481,.013,.041);
  }
  construir(seco,'Abrigos · estrutura e bancos',new T.MeshPhongMaterial({shininess:26,specular:0x465760}),true);
  construir(lamp,'Luzes dos abrigos',new T.MeshBasicMaterial(),false);
  construir(vidro,'Vidros de proteção',new T.MeshPhongMaterial({transparent:true,depthWrite:false,opacity:.259,shininess:64}),false);
  const atlas=new T.CanvasTexture(tela);atlas.colorSpace=T.SRGBColorSpace;atlas.anisotropy=4;
  const sinal=new T.MeshBasicMaterial({map:atlas});
  const faixas=imagens.map((arr,i)=>{
   const g=new T.BufferGeometry(),b=new T.InterleavedBuffer(new Float32Array(arr),5);
   g.setAttribute('position',new T.InterleavedBufferAttribute(b,3,0));
   g.setAttribute('uv',new T.InterleavedBufferAttribute(b,2,3));
   const obj=new T.Mesh(g,sinal);obj.name=i?'Atalho 8':'Itinerário 085';raiz.add(obj);return obj;
  });
  // Ponte retrátil da soleira ao meio-fio. O piso do ônibus está em 0,32.
  const rampa=new T.InstancedMesh(bloco,new T.MeshPhongMaterial({shininess:33}),5);
  rampa.name='Ponte de embarque';rampa.frustumCulled=false;raiz.add(rampa);
  function trecho(k,c,h,d,l,a,p){
   aux.position.set(.5,h,d);aux.scale.set(l,a,p);aux.rotation.set(0,0,0);aux.updateMatrix();
   rampa.setColorAt(k,cor.set(c));rampa.setMatrixAt(k,aux.matrix);
  }
  trecho(0,ferro,-.026,0,1,.052,1.02);
  for(const s of [-1,1]){
   trecho(s+2,0xffbd38,.003,s*.465,1,.009,.072);
   trecho(s+3,aco,.004,s*.312,1,.01,.056);
  }
  const fim=10.205,inicio=8.698;
  const altura=x=>x<=fim?.32-.076*lim((x-inicio)/(fim-inicio)):.244-.072*normal(fim,fim+.22,x);
  const angulo=Math.atan2(-.076,fim-inicio);
  rampa.position.set(inicio,.32,0);rampa.rotation.z=angulo;
  // Articulações locais, depois compactadas em instâncias dos mesmos moldes.
  // Variação de estatura adulta, pele, uniforme, penteado, óculos, malas e bonés.
  const moldes=[
   new T.SphereGeometry(.5,9,6),bloco,new T.CylinderGeometry(.5,.396,1,9),
   new T.LatheGeometry([[.15,0],[.176,.042],[.152,.164],[.186,.363],[.212,.433],[.181,.493],[.073,.532]].map(p=>new T.Vector2(...p)),14)
  ];
  const grupos=moldes.map(()=>[]),viajantes=[];
  const pele=[0x995433,0xeeac79,0x723c2a,0xae7251,0xdeb08b,0x613425];
  const cabelo=[0x281d21,0x17161b,0x462e27,0x271c19,0x916349,0x3c3035];
  const roupas=[0xf47848,0x46aba5,0x2f5383,0xffbe57,0x855ea4,0xd65269,0xf1e7c3,0x208185,0x5267a4,0xbd5039,0xcccc68,0x2770a5];
  const calcas=[0x263342,0x404b60,0x95765a,0x22232b,0x355679];
  const opaco=new T.MeshLambertMaterial(),multidao=new T.Group();
  multidao.name='Passageiros da linha';raiz.add(multidao);
  function no(p,x,y,z){
   const obj=new T.Object3D();obj.position.set(x,y,z);if(p)p.add(obj);return obj;
  }
  function criarPessoa(id){
   const corpo=no(null,0,0,0);
   corpo.name='Pessoa '+id;
   const escala=.91+((id*17)%13)*.01;
   corpo.scale.setScalar(escala);
   const cintura=no(corpo,0,.91,0),tronco=no(cintura,0,0,0),rosto=no(tronco,0,.626,-.021);
   const c=roupas[id],p=pele[(id+Math.floor(id/4))%6],a=calcas[id%5],f=cabelo[(id*5+1)%6];
   const membros=[];
   function item(g,m,tom,x,y,z,l,h,d,rx=0,ry=0,rz=0){
    aux.position.set(x,y,z);aux.scale.set(l,h,d);aux.rotation.set(rx,ry,rz);aux.updateMatrix();
    grupos[g].push({corpo,m,tom:new T.Color(tom),mat:aux.matrix.clone()});
   }
   const oval=(...args)=>item(0,...args),caixa=(...args)=>item(1,...args),cone=(...args)=>item(2,...args);
   // Cabeça e pescoço em profundidades distintas, com o eixo do olhar em -Z.
   oval(cintura,a,0,.016,0,.349,.213,.257);
   item(3,tronco,c,0,.003,0,1,1,.729);
   cone(tronco,p,0,.551,0,.142,.162,.134);
   oval(rosto,p,0,.082,-.018,.219,.277,.226);
   oval(rosto,p,0,.049,-.129,.036,.063,.046);
   oval(rosto,0x733432,0,.004,-.103,.072,.017,.013);
   oval(rosto,f,0,.17,.01,.245,.159,.253);
   oval(rosto,f,0,.097,.056,.233,.209,.139);
   if(id%4===1){
    oval(rosto,f,0,.221,.087,.155,.138,.189);
    oval(rosto,f,0,.017,.163,.149,.244,.117,-.37);
   }else if(id%4===2){
    oval(rosto,a,0,.194,.004,.259,.163,.268);
    oval(rosto,tangerina,0,.148,-.139,.233,.026,.199,-.127);
   }else if(id%4===3){
    for(let j=0;j<7;j++)oval(rosto,f,.098*sin(j*.899),.164+.029*cos(3*j),.103*cos(j*.899),.134,.161,.13);
   }else oval(rosto,0x4c322c,0,-.014,-.038,.173,.083,.155);
   if(id%3===0)caixa(rosto,aco,0,.079,-.139,.048,.014,.011);
   if(id%3!==2){
    caixa(tronco,id%2?0x98482e:aco,0,.251,.159,.29,.344,.157,-.087);
    caixa(tronco,marfim,0,.237,.246,.194,.019,.021);
   }else{
    caixa(tronco,marfim,0,.315,-.124,.23,.028,.016);
    caixa(tronco,marfim,0,.373,-.132,.24,.016,.016);
   }
   for(const s of [-1,1]){
    oval(rosto,p,s*.108,.059,-.008,.041,.071,.042);
    if(id%3===0){
     oval(rosto,0x142332,s*.051,.079,-.131,.096,.065,.034,0,-s*.258);
     caixa(rosto,aco,s*.098,.087,-.063,.012,.013,.129);
    }else{
     oval(rosto,0x382725,s*.048,.073,-.122,.022,.019,.013);
     oval(rosto,f,s*.048,.103,-.117,.053,.012,.015);
    }
    if(id%3!==2)caixa(tronco,aco,.114*s,.313,-.098,.035,.346,.032,-.056,0,s*.115);
    const muslo=no(cintura,.092*s,0,0),joelho=no(muslo,0,-.409,0),pe=no(joelho,0,-.409,0);
    const braco=no(tronco,s*.218,.412,0),cotovelo=no(braco,0,-.281,0);
    cone(muslo,a,0,-.184,0,.178,.473,.184);
    oval(joelho,a,0,.016,.002,.142,.164,.153);
    cone(joelho,id%5===3?p:a,0,-.185,0,.133,.413,.139);
    oval(pe,0x243340,0,-.013,-.05,.148,.123,.261);
    oval(pe,marfim,0,-.064,-.046,.152,.044,.269);
    cone(braco,p,0,-.196,0,.12,.222,.119);
    oval(braco,c,0,-.048,0,.167,.266,.192);
    oval(cotovelo,p,0,-.097,0,.108,.324,.113);
    oval(cotovelo,p,0,-.271,-.008,.081,.149,.087);
    if(s>0&&id%3===0)cone(cotovelo,aco,0,-.202,0,.112,.03,.116);
    membros.push({s,muslo,joelho,pe,braco,cotovelo});
   }
   return {id,corpo,cintura,tronco,rosto,membros,escala};
  }
  for(let i=0;i<12;i++)viajantes.push(criarPessoa(i));
  const conjuntos=grupos.map((partes,i)=>{
   const o=new T.InstancedMesh(moldes[i],opaco,partes.length);
   o.name='Passageiros · lote '+i;o.frustumCulled=false;o.receiveShadow=true;
   o.castShadow=i===2||i===3;o.instanceMatrix.setUsage(T.DynamicDrawUsage);
   o.setColorAt(0,cor.set(0xffffff));o.instanceColor.setUsage(T.DynamicDrawUsage);
   multidao.add(o);return o;
  });
  // Nós de referência sem malha. O desenho efetivo usa quatro lotes de instâncias.
  for(const m of viajantes)multidao.add(m.corpo);
  const mtx=new T.Matrix4();
  function desenhar(){
   for(let k=0;k<grupos.length;k++){
    const o=conjuntos[k];let n=0;
    for(const p of grupos[k]){
     if(!p.corpo.visible)continue;
     mtx.multiplyMatrices(p.m.matrixWorld,p.mat);
     o.setMatrixAt(n,mtx);o.setColorAt(n++,p.tom);
    }
    o.count=n;o.visible=n>0;
    if(n){o.instanceMatrix.needsUpdate=true;o.instanceColor.needsUpdate=true}
   }
  }
  // A pose depende da distância percorrida. Cada pé de apoio percorre meia
  // passada no sentido contrário ao corpo e o joelho absorve a diferença.
  function andar(m,t,x,z,yaw,d,acao,feliz){
   const {id,corpo,cintura,tronco,rosto,membros,escala}=m;
   corpo.visible=true;corpo.position.set(x,altura(x),z);corpo.rotation.y=yaw;
   const fase=2*PI*d/(1.276*escala)+id*PI;
   const respira=reduz?0:sin(t*2.32+id*1.57);
   const aceno=reduz?0:feliz*(.5+.5*sin(t*2.9+id*.91));
   const avanco=.299*cos(fase)*acao;
   const perna=sqrt(.805*.805-avanco*avanco);
   cintura.position.y=.092+perna+.003*respira;
   tronco.rotation.set(-.061*acao+.009*respira,.104*acao*cos(fase),.022*respira*(1-acao));
   rosto.rotation.set(.026*respira-.073*aceno,(reduz?0:.143*sin(t*1.45+.7*id))*(1-acao),.033*aceno);
   for(const a of membros){
    const {s,muslo,joelho,pe,braco,cotovelo}=a;
    const frente=s*avanco;
    const base=perna-.109*max(0,s*sin(fase))*acao;
    const dobra=Math.acos(min(1,sqrt(frente*frente+base*base)/.818));
    muslo.rotation.x=Math.atan2(-frente,base)+dobra;
    joelho.rotation.x=-2*dobra;pe.rotation.x=-muslo.rotation.x-joelho.rotation.x;
    const acenar=s>0?aceno:0;
    braco.rotation.set(1.29*frente+.617*acenar,0,s*(.092+acenar*.697));
    cotovelo.rotation.set(.143+.121*acao+1.58*acenar,0,.292*acenar);
   }
   corpo.updateMatrixWorld(true);
  }
  function embarcar(m,t,i,progresso){
   const j=m.id%4,lado=(j-1.5)*.842;
   const u=lim((progresso*5-j*.648)/3.056);
   if(u>=1)return;
   // A fila converge até o eixo da rampa antes de cruzar a soleira.
   const f=u*(.94+.06*normal(0,.24,u));
   const d=5.544*f,x=13.514-d,z=portas[i]+lado*(1-normal(0,.577,f));
   const tang=lim(f/.577);
   const rot=q+Math.atan(-lado*6*tang*(1-tang)/(.577*5.544));
   const mover=normal(.0,.091,u);
   andar(m,t,x,z,rot,d,mover,j===1?(1-mover)*.83:0);
  }
  function sair(m,t,progresso){
   const decorrido=8*progresso-m.id*.553;
   if(decorrido<=0)return;
   const d=decorrido*1.604,s=m.id%2?1:-1;
   // Dois sentidos de saída. A trajetória em arco evita mudanças instantâneas
   // de orientação e conserva a faixa dos demais pedestres no calçadão.
   const raio=1.488,reto=3.012,curva=min(q,max(0,(d-reto)/raio));
   const longitudinal=raio*(1-cos(curva))+max(0,d-reto-q*raio);
   const desvio=lim((longitudinal-2.15)/2.75);
   const x=7.97+min(reto,d)+raio*sin(curva)+.96*normal(0,1,desvio);
   const z=portas[3]+s*longitudinal;
   const fim=normal(.97,1,progresso);
   const olhar=-q-s*curva+s*Math.atan(6*.96*desvio*(1-desvio)/2.75);
   andar(m,t,x,z,olhar,d,1-fim,d>5&&m.id%3!==0?normal(5,6.5,d):0);
  }
  function atualizar(t,estado){
   faixas[1].visible=!estado;multidao.visible=!!estado;rampa.visible=false;
   if(!estado)return;
   const i=estado.i,p=i===4?1:lim(estado.progresso||0);
   if(i>=0&&i<4&&estado.parado&&estado.porta>.61&&abs(estado.z-pontos[i].z)<.12){
    rampa.visible=true;rampa.position.z=portas[i];
    rampa.scale.x=Math.hypot(fim-inicio,.076)*normal(.61,1,estado.porta);
   }
   for(const m of viajantes){
    m.corpo.visible=false;
    if(i>=3){sair(m,t,p);continue}
    const origem=Math.floor(m.id/4);
    if(origem<i||abs(estado.z-pontos[origem].z)>(typeof eco!=='undefined'&&eco?92:145))continue;
    embarcar(m,t,origem,i===origem?p:0);
   }
   desenhar();
  }
  atualizar(0,null);
  return {atualizar};
 }
 return {pontos,criar,livre};
})();
