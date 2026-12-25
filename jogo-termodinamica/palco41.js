'use strict';
// Carreta Maré Alta, com tablado lateral e boca de cena de 6,30 m.
// Geometria, painéis e iluminação decorativa produzidos no próprio modelo.
const palco41=(()=>{
 function criar(){
  const V=T.Vector3,pi=Math.PI,raiz=new T.Group(),lotes=[];
  raiz.name='Forró da Orla';
  function lote(p,nome,m){
   const l={p,nome,m,v:[],n:[],c:[],uv:[],i:[]};lotes.push(l);return l;
  }
  const dia=typeof envMap==='undefined'?null:envMap,escuro=typeof envNoite==='undefined'?dia:envNoite;
  const laca=(f,s=0xc7dfe7)=>new T.MeshPhongMaterial({vertexColors:true,specular:s,shininess:82,
   envMap:dia,combine:T.MixOperation,reflectivity:f});
  const fosco=()=>new T.MeshPhongMaterial({vertexColors:true,specular:0x323030,shininess:22});
  const luz=()=>new T.MeshBasicMaterial({vertexColors:true});
  const tinta=lote(raiz,'Maré Alta',laca(.17)),metal=lote(raiz,'Ferragens',laca(.30)),
   base=lote(raiz,'Estrutura',fosco()),pano=lote(raiz,'Veludo',fosco()),
   vidro=lote(raiz,'Cabine',laca(.21)),tablado=lote(raiz,'Tablado',fosco()),
   caixas=lote(raiz,'Acústica',fosco()),latao=lote(raiz,'Frisos',laca(.19)),
   lampadas=lote(raiz,'Camarim',luz()),neon=lote(raiz,'Neon',luz()),acento=lote(raiz,'Contraluz',luz()),
   brancoFrio=lote(raiz,'Faróis',luz()),aplauso=lote(raiz,'Bis',luz());
  const mar=0x005272,noiteAzul=0x10193a,azul=0x15354a,preto=0x0e1018,grafite=0x293041,
   zinco=0x74879b,inox=0xbdd3d3,prata=0xe5e9df,ouro=0xffb645,creme=0xffe8a3,
   coral=0xe33747,vinho=0x891d44,sol=0xff9826,turquesa=0x22edc9,branco=0xffffff;
  const matriz=new T.Matrix4(),inversa=new T.Matrix3(),q=new T.Quaternion(),eixo=new V(0,1,0),
   cor=new T.Color(),v=new V(),n=new V(),cubo=new T.BoxGeometry(),plano=new T.PlaneGeometry(),formas=new Map();
  function forma(k,criar){
   if(!formas.has(k))formas.set(k,criar());
   return formas.get(k);
  }
  function incluir(l,g,c,x,y,z,a,b,d,rx=0,ry=0,rz=0,linhas){
   if(rx!==null)q.setFromEuler(new T.Euler(rx,ry,rz));
   matriz.compose(new V(x,y,z),q,new V(a,b,d));inversa.getNormalMatrix(matriz);
   const ini=l.v.length/3,{position:P,normal:N,uv:UV}=g.attributes;
   cor.set(c);
   for(let j=0;j<P.count;j++){
    v.fromBufferAttribute(P,j).applyMatrix4(matriz);n.fromBufferAttribute(N,j).applyNormalMatrix(inversa);
    l.v.push(v.x,v.y,v.z);l.n.push(n.x,n.y,n.z);l.c.push(cor.r,cor.g,cor.b);
    if(linhas)l.uv.push((linhas[2]||0)+UV.getX(j)*(linhas[3]||1),1-(linhas[0]+(1-UV.getY(j))*linhas[1])/1024);
   }
   for(const k of g.index.array)l.i.push(ini+k);
  }
  function bloco(l,c,x,y,z,a,b,d,rx=0,ry=0,rz=0){
   incluir(l,cubo,c,x,y,z,a,b,d,rx,ry,rz);
  }
  // Vértices intermediários marcam as duas tangências do raio de dobra.
  function painel(l,c,x,y,z,a,b,d,r){
   const g=forma(['p',a,b,d,r].join(),()=>{
    const o=new T.BoxGeometry(a,b,d,3,3,3),{position:P,normal:N}=o.attributes;
    for(let j=0;j<P.count;j++){
     v.fromBufferAttribute(P,j);n.set(0,0,0);
     for(const [k,t] of [['x',a],['y',b],['z',d]]){
      const s=Math.sign(v[k]);
      if(Math.abs(v[k])>t*.34)n[k]=s;
      v[k]=s*(t*.5-r);
     }
     n.normalize();v.addScaledVector(n,r);P.setXYZ(j,v.x,v.y,v.z);N.setXYZ(j,n.x,n.y,n.z);
    }
    return o;
   });
   incluir(l,g,c,x,y,z,1,1,1);
  }
  function tubo(l,c,x,y,z,r,h,e='y',k=12){
   const g=forma('c'+k,()=>new T.CylinderGeometry(1,1,1,k));
   incluir(l,g,c,x,y,z,r,h,r,e==='z'?pi/2:0,0,e==='x'?pi/2:0);
  }
  function tirante(l,c,a,b,r){
   const d=b.clone().sub(a),h=d.length(),m=a.clone().lerp(b,.5);
   q.setFromUnitVectors(eixo,d.normalize());
   incluir(l,forma('c8',()=>new T.CylinderGeometry(1,1,1,8)),c,m.x,m.y,m.z,r,h,r,null);
  }
  function aro(l,c,x,y,z,r,s,e='z',k=24){
   const g=forma(['a',s/r,k].join(),()=>new T.TorusGeometry(1,s/r,6,k));
   incluir(l,g,c,x,y,z,r,r,r,e==='y'?pi/2:0,e==='x'?pi/2:0);
  }
  function ovo(l,c,x,y,z,a,b,d){
   incluir(l,forma('o',()=>new T.SphereGeometry(1,12,8)),c,x,y,z,a,b,d);
  }
  function face(l,c,fora,...p){
   const ini=l.v.length/3;
   n.crossVectors(v.subVectors(p[1],p[0]),new V().subVectors(p[2],p[0])).normalize();
   const inverter=n.dot(fora)<0;
   if(inverter)n.negate();
   cor.set(c);
   for(const a of p){l.v.push(a.x,a.y,a.z);l.n.push(n.x,n.y,n.z);l.c.push(cor.r,cor.g,cor.b)}
   for(let k=1;k<p.length-1;k++)l.i.push(ini,ini+k+(inverter?1:0),ini+k+(inverter?0:1));
  }
  // As letreiras, o xadrez de lona e as tarjas da cabine compartilham um atlas.
  function pintura(w,h){
   const cv=document.createElement('canvas');cv.width=w;cv.height=h;
   const ctx=cv.getContext('2d'),mapa=new T.CanvasTexture(cv);
   mapa.anisotropy=4;mapa.colorSpace=T.SRGBColorSpace;
   return {ctx,mapa};
  }
  const {ctx:c,mapa}=pintura(2048,1024);
  function poligono(ctx,cor,p){
   ctx.fillStyle=cor;ctx.beginPath();ctx.moveTo(p[0],p[1]);
   for(let j=2;j<p.length;j+=2)ctx.lineTo(p[j],p[j+1]);
   ctx.closePath();ctx.fill();
  }
  function rotulo(y,h,fundo,frente,str,fonte,tamanho){
   c.fillStyle=fundo;c.fillRect(0,y,2048,h);
   c.textAlign='center';c.textBaseline='middle';c.font=fonte;
   const tx=y+h*.536;
   c.lineJoin='round';c.lineWidth=h*.075;c.strokeStyle='#091431';c.strokeText(str,1024,tx,1836);
   c.fillStyle='#d73153';c.fillText(str,1024,tx+h*.038,1836);
   c.fillStyle=frente;c.fillText(str,1024,tx,1836);
   for(const s of [-1,1]){
    const x=1024+s*1940*.5;
    poligono(c,'#e74463',[x,y+h*.22,x+39,y+h*.52,x,y+h*.82,x-39,y+h*.52]);
    poligono(c,'#ffe09b',[x,y+h*.31,x+20,y+h*.52,x,y+h*.73,x-20,y+h*.52]);
   }
   return [y+3,h-6,(1-tamanho)/2,tamanho];
  }
  const principal=rotulo(0,289,'#071c3a','#fff3b5','FORRÓ DA ORLA','900 246px Arial Black,Arial',1);
  const rodape=rotulo(289,160,'#111630','#f7da80','C O S T A   C L A R A','900 133px Arial',.9);
  const porta=rotulo(449,299,'#073750','#fef3b6','MARÉ  ALTA','italic 900 247px Georgia',.865);
  const placa=rotulo(748,276,'#161928','#fff6cb','ORL4A41','900 227px Arial',.615);
  const letras=lote(raiz,'Letreiros',new T.MeshBasicMaterial({map:mapa}));
  function etiqueta(s,x,y,z,w,h,ry=0){
   incluir(letras,plano,branco,x,y,z,w,h,1,0,ry,0,s);
  }
  // Painel modular. Um só desenho por faixa, com xilogravura de coqueiros,
  // céu em leque, sol recortado e mar. Não há upload de textura por batida.
  const paletas=[
   ['#144277','#189999','#24d6a5','#ff7052','#ffda87',0x35f9df,0xff6b49],
   ['#371365','#92185d','#de385d','#ff722d','#ffe18c',0xff4083,0x46e0ff],
   ['#622452','#bc402d','#d27718','#ffb63c','#fff9b6',0xff9c29,0x37eacc]
  ];
  function paisagem(p){
   const {ctx,mapa}=pintura(1536,576);
   const faixa=(y,h,cor)=>{ctx.fillStyle=cor;ctx.fillRect(0,y,1536,h)};
   const grad=ctx.createLinearGradient(0,0,0,396);
   grad.addColorStop(0,p[0]);grad.addColorStop(.64,p[1]);grad.addColorStop(1,p[2]);
   faixa(0,576,grad);
   for(let i=0;i<24;i++){
    const a=i*pi/24;
    poligono(ctx,'rgba(255,226,174,.11)',[768,379,768+954*Math.cos(a),379-954*Math.sin(a),
     768+954*Math.cos(a+.054),379-954*Math.sin(a+.054)]);
   }
   ctx.save();ctx.beginPath();ctx.arc(768,286,212,0,2*pi);ctx.clip();
   for(let j=0;j<17;j++)faixa(74+j*20,20-j*.61,j<5?p[4]:j<10?'#ffc759':p[3]);
   ctx.restore();
   faixa(394,182,'#081c39');
   for(let k=0;k<19;k++){
    const h=396+k*10;
    for(let i=0;i<12;i++){
     ctx.fillStyle=Math.abs(i-6)<1.5?p[3]:p[1];ctx.fillRect(135*i+39*Math.sin(k+i)-19,h,57+41*Math.cos(i*k),4);
    }
   }
   for(const s of [-1,1]){
    ctx.save();ctx.translate(768,405);ctx.scale(s,1);
    poligono(ctx,'#0b1834',[160,4,345,-56,489,-27,545,-83,785,-144,787,47,143,31]);
    for(let a=0;a<2;a++){
     ctx.save();ctx.translate(530+a*154,-39-a*13);ctx.scale(a?.71:1,a?.71:1);
     poligono(ctx,'#09172f',[-19,52,-4,-131,-23,-239,-7,-237,16,-135,31,50]);
     ctx.translate(-17,-235);
     for(let j=0;j<8;j++){
      ctx.save();ctx.rotate(-.46+j*.33);if(j>=4)ctx.scale(-1,-1);
      ctx.rotate(-.61);poligono(ctx,'#09172f',[-7,3,53,-30,110,-25,157,21,94,-6,76,4,79,-3,47,-11,21,1]);ctx.restore();
     }
     ctx.restore();
    }
    ctx.restore();
   }
   ctx.fillStyle='rgba(5,12,40,.38)';
   for(let i=0;i<1536;i+=7)ctx.fillRect(i,0,1.3,576);
   for(let j=0;j<576;j+=7)ctx.fillRect(0,j,1536,1.3);
   return mapa;
  }
  const telas=paletas.map(paisagem),led=lote(raiz,'Painel LED',new T.MeshBasicMaterial({map:telas[0]}));
  incluir(led,plano,branco,0,2.625,-1.334,6.348,2.423,1,0,0,0,[0,1024]);
  // Estrado, chassi e saias. A madeira se estende até a frente do palco.
  painel(base,preto,0,.854,0,8.684,.424,2.372,.066);
  bloco(base,grafite,0,1.145,0,8.773,.308,3.056);
  for(let j=0;j<21;j++){
   const z=(j-10)*.146;
   bloco(tablado,[0x814734,0x8e5537,0x73402d,0x844630][j%4],0,1.322,z,8.725,.056,.146);
  }
  // Reflexo âmbar dos focos no assoalho. UV compartilhado entre todas as tábuas.
  const madeira=pintura(768,256);
  for(const x of [216,384,552]){
   const foco=madeira.ctx.createRadialGradient(x,132,0,x,132,131);
   foco.addColorStop(0,'#fff5db');foco.addColorStop(.52,'#be9a82');foco.addColorStop(1,'rgba(69,34,26,0)');
   madeira.ctx.fillStyle=foco;madeira.ctx.fillRect(x-131,0,262,256);
  }
  for(let j=0;j<tablado.v.length;j+=3)tablado.uv.push(.5+tablado.v[j]/8.725,.5-tablado.v[j+2]/3.066);
  tablado.m.emissiveMap=madeira.mapa;tablado.m.emissive.setHex(0x77432b);
  bloco(base,noiteAzul,0,2.799,-1.458,8.664,3.009,.156);
  for(const s of [-1,1]){
   bloco(base,preto,0,1.174,s*1.526,8.757,.282,.088);
   bloco(latao,ouro,0,1.321,s*1.563,8.735,.031,.026);
   bloco(neon,branco,0,1.278,s*1.576,8.721,.02,.032);
   bloco(metal,inox,0,1.048,s*1.56,8.733,.034,.032);
   for(let j=-12;j<=12;j++){
    bloco(j%2?tinta:metal,j%2?coral:prata,j*.342,1.098,s*1.575,.288,.046,.011);
   }
   for(const x of [-2.34,2.006]){
    bloco(base,preto,x,.651,s*1.19,.212,.854,.191);
    tubo(metal,zinco,x,.254,s*1.189,.067,.45);
    painel(base,grafite,x,.035,s*1.189,.411,.07,.374,.024);
    for(let j=0;j<3;j++)bloco(latao,ouro,x,.506+j*.106,s*1.289,.218,.046,.014);
   }
   for(let j=0;j<4;j++){
    const x=s*(1.91+j*.655);
    for(let k=0;k<4;k++)bloco(k%2?neon:acento,branco,x+(k-1.5)*.131,1.196,1.577,.091,.081,.026);
   }
  }
  etiqueta(rodape,0,1.187,1.588,3.065,.151);
  // Treliça externa e cobertura. A boca de cena fica inteiramente livre.
  painel(tinta,mar,0,4.299,-.082,8.796,.24,3.034,.069);
  painel(base,grafite,0,4.167,-.082,8.681,.052,2.957,.024);
  for(let i=-6;i<=6;i++)bloco(metal,zinco,i*.661,4.433,-.082,.066,.044,2.891);
  for(const s of [-1,1]){
   for(const k of [-1,1]){
    const x=s*4.165,z=k*1.343;
    for(const dx of [-.114,.114])for(const dz of [-.108,.108]){
     tubo(metal,inox,x+dx,2.738,z+dz,.027,2.878,'y',8);
    }
    for(let j=0;j<9;j++){
     const a=j%2?1:-1,y=1.381+j*.303;
     tirante(metal,zinco,new V(x-.114*a,y,z+k*.108),new V(x+.114*a,y+.303,z+k*.108),.019);
     tirante(metal,zinco,new V(x+s*.114,y,z-.108*a),new V(x+s*.114,y+.303,z+.108*a),.015);
    }
    for(const h of [1.399,3.038,4.099])bloco(base,preto,x,h,z,.289,.086,.289);
   }
   for(const y of [1.45,3.981,4.093]){
    tubo(metal,inox,s*4.275,y,0,.032,2.725,'z');
   }
   // Cortina pregueada e amarração dourada entre o fundo e as caixas.
   for(let j=0;j<22;j++){
    const a=j*.056;
    const dobra=(d,y)=>new V(s*(3.174+d*.755),y,-1.202+.096*Math.sin(d*19));
    face(pano,j%3?[0xb62149,0xd52c4c][j%2]:vinho,new V(0,0,1),
     dobra(a,1.354),dobra(a+.056,1.354),dobra(a+.056,4.105),dobra(a,4.105));
   }
   bloco(latao,ouro,s*3.627,2.384,-1.09,.922,.091,.055);
   for(let j=0;j<7;j++){
    const z=-1.103+j*.304;
    bloco(base,mar,s*4.011,2.745,z,.075,2.699,.288);
    bloco(j%2?neon:acento,branco,s*4.057,2.764,z,.022,2.49,.043);
   }
  }
  // PA com dois graves, duto laminar e duas cornetas em cada lado.
  const malha=pintura(128,128);
  malha.ctx.fillStyle='rgba(25,33,45,.38)';
  for(let i=0;i<128;i+=8){
   malha.ctx.fillRect(i,0,1,128);malha.ctx.fillRect(0,i,128,1);
  }
  malha.mapa.wrapS=malha.mapa.wrapT=T.RepeatWrapping;
  malha.mapa.repeat.set(4,4);
  const grelha=lote(raiz,'Grelhas',new T.MeshBasicMaterial({map:malha.mapa,transparent:true,depthWrite:false}));
  for(const s of [-1,1]){
   const x=s*3.615;
   for(let k=0;k<2;k++){
    const y=1.787+k*.875;
    painel(caixas,preto,x,y,.962,.846,.862,.912,.038);
    painel(caixas,grafite,x,y,1.409,.786,.798,.064,.028);
    tubo(caixas,preto,x,y,1.449,.367,.021,'z',28);
    aro(metal,zinco,x,y,1.469,.347,.014,'z',28);
    aro(caixas,grafite,x,y,1.464,.292,.028,'z',28);
    tubo(caixas,0x24293a,x,y,1.463,.276,.013,'z',28);
    aro(caixas,preto,x,y,1.475,.222,.009,'z',28);
    ovo(caixas,preto,x,y,1.475,.146,.146,.036);
    aro(k?acento:neon,branco,x,y,1.486,.32,.008,'z',28);
    incluir(grelha,plano,branco,x,y,1.522,.752,.752,1,0,0,0,[0,1024]);
    for(const dx of [-.351,.351])for(const dy of [-.352,.352])
     tubo(metal,inox,x+dx,y+dy,1.453,.017,.031,'z',6);
   }
   for(let j=0;j<2;j++){
    const y=3.308+j*.404;
    painel(caixas,preto,x,y,1.07,.834,.388,.754,.021);
    painel(caixas,grafite,x,y,1.438,.709,.265,.085,.032);
    painel(caixas,preto,x,y,1.481,.518,.163,.022,.009);
    for(const k of [-1,0,1])bloco(metal,zinco,x,y+.046*k,1.496,.429,.012,.016);
    for(const k of [-1,1])bloco(j?acento:neon,branco,x+k*.372,y,1.449,.027,.26,.026);
   }
  }
  // Letreiro de estrada com lâmpadas individuais e asas de neon.
  painel(tinta,noiteAzul,0,4.681,1.246,6.839,1.096,.444,.101);
  painel(latao,ouro,0,4.676,1.459,6.757,.991,.098,.042);
  painel(base,preto,0,4.68,1.506,6.69,.94,.075,.032);
  etiqueta(principal,0,4.682,1.55,6.574,.815);
  for(const s of [-1,1]){
   for(let i=0;i<27;i++){
    const x=(i-13)*.244;
    ovo(lampadas,creme,x,4.682+s*.454,1.559,.033,.032,.031);
   }
   for(let j=0;j<4;j++){
    const a=new V(s*3.35,4.402+j*.174,1.37),b=new V(s*(4.32-j*.101),4.39+j*.228,1.37);
    tirante(metal,inox,a,b,.055);
    a.z=b.z=1.417;tirante(j%2?acento:neon,branco,a,b,.031);
   }
   for(const k of [-1,1]){
    tubo(latao,ouro,s*3.578,4.165,k*1.41,.112,.291,'y',10);
   }
  }
  for(const s of [-1,1]){
   for(let j=0;j<6;j++){
    const x=s*(3.637+.062*j);
    bloco(aplauso,creme,x,4.005,1.381,.039,.086+.051*Math.sin(j),.044);
   }
  }
  // Fachos de luz de baixa opacidade restritos ao plano ao fundo dos músicos.
  const brilho=pintura(128,128),g=brilho.ctx.createRadialGradient(64,64,0,64,64,64);
  for(const [t,a] of [[0,1],[.19,.64],[.49,.16],[1,0]])g.addColorStop(t,'rgba(255,255,255,'+a+')');
  brilho.ctx.fillStyle=g;brilho.ctx.fillRect(0,0,128,128);
  function difusor(nome){
   return lote(raiz,nome,new T.MeshBasicMaterial({map:brilho.mapa,transparent:true,depthWrite:false,blending:T.AdditiveBlending}));
  }
  const aura=difusor('Halo'),banho=difusor('Luz de fundo'),quente=difusor('Luz âmbar');
  function halo(l,x,y,z,w,h=w,rz=0){incluir(l,plano,branco,x,y,z,w,h,1,0,0,rz,[0,1024])}
  for(const s of [-1,1]){
   for(let j=0;j<4;j++){
    const x=s*(.39+j*.768),y=3.868;
    bloco(base,preto,x,4.065,1.117,.105,.199,.097);
    tubo(base,grafite,x,y,1.19,.16,.405,'z',12);
    tubo(metal,zinco,x,y,1.39,.138,.067,'z',12);
    tubo(j%2?acento:neon,branco,x,y,1.43,.112,.023,'z');
    ovo(lampadas,creme,x,y,1.444,.053,.053,.019);
    halo(j%2?quente:aura,x,y,1.49,.701);
    halo(banho,x,2.601,-1.298,.731,2.49,(j%2?.21:-.19)*s);
   }
   // Festões entre as luminárias, amarrados atrás das lentes.
   const fio=d=>new V(s*d,3.983-.063*Math.cos(2*pi*d/.768),1.388);
   for(let i=0;i<39;i++)tirante(base,preto,fio(i*.096),fio((i+1)*.096),.008);
   for(let i=0;i<11;i++){
    const d=i<8?.384+Math.floor(i/2)*.768+(i%2?.27:-.27):3.164+.193*(i-8);
    const v=(a,b)=>fio(d+a).add(new V(0,b,a*.19));
    const cor=[coral,sol,turquesa,creme,mar][(i+(s>0?1:0))%5];
    for(const k of [-1,1])face(pano,cor,new V(0,0,1),v(0,0),v(k*.087,0),v(k*.084,-.184),v(0,-.124));
   }
  }
  // Longarinas dos eixos, para-lamas, tambores de freio e pneus.
  bloco(base,preto,-5.561,.678,0,3.357,.212,1.611);
  bloco(base,preto,-3.22,.654,0,2.83,.229,1.395);
  for(const x of [-6.565,-4.965,-3.274,2.697,3.696]){
   tubo(base,grafite,x,.477,0,.09,2.17,'z');
   for(const s of [-1,1]){
    const z=1.069*s;
    tubo(base,preto,x,.475,z,.475,.326,'z',32);
    aro(base,preto,x,.475,z+s*.132,.39,.065,'z',32);
    aro(base,grafite,x,.475,z+s*.196,.38,.008,'z',28);
    tubo(metal,zinco,x,.475,z+s*.168,.325,.064,'z',28);
    aro(metal,inox,x,.475,z+s*.209,.299,.021,'z',28);
    tubo(metal,grafite,x,.475,z+s*.214,.187,.048,'z',20);
    tubo(metal,prata,x,.475,z+s*.243,.107,.045,'z',16);
    for(let k=0;k<8;k++){
     const a=k*pi/4,u=Math.cos(a),v=Math.sin(a);
     tubo(base,preto,x+.249*u,.475+.249*v,z+s*.201,.039,.011,'z',8);
     tubo(latao,ouro,x+.151*u,.475+.151*v,z+s*.241,.017,.022,'z',6);
    }
   }
  }
  // Cabine avançada e quebra-sol com frisos pintados.
  painel(tinta,mar,-6.049,1.435,0,2.783,.983,2.467,.112);
  // Fecha a cabine na divisória real, atrás dos bancos. A chapa deixa
  // livre o volume que se vê pelas janelas nas duas portas e na frente.
  painel(tinta,mar,-5.394,2.499,0,1.455,1.567,2.224,.126);
  painel(tinta,mar,-5.253,2.499,0,1.185,1.567,2.42,.079);
  painel(tinta,mar,-6.796,3.177,0,.781,.199,2.332,.066);
  painel(tinta,noiteAzul,-5.673,3.307,0,1.996,.456,2.432,.154);
  painel(tinta,mar,-5.693,3.529,0,2.067,.183,2.362,.079);
  painel(tinta,noiteAzul,-7.163,3.137,0,.658,.136,2.62,.052);
  painel(base,preto,-7.272,.787,0,.325,.562,2.304,.085);
  painel(metal,inox,-7.376,.545,0,.425,.257,2.511,.066);
  painel(base,preto,-7.421,1.469,0,.14,.79,1.714,.056);
  for(let j=0;j<9;j++)bloco(metal,inox,-7.497,1.16+j*.08,0,.024,.022,1.582);
  etiqueta(placa,-7.591,.542,0,.398,.132,-pi/2);
  etiqueta(porta,-7.517,1.519,0,.813,.205,-pi/2);
  for(let i=-3;i<=3;i++)tubo(lampadas,sol,-7.495,3.152,i*.343,.04,.03,'x',10);
  for(const s of [-1,1]){
   const p=(x,y,z)=>new V(x,y,z*s);
   const a=p(-7.375,1.926,1.158),b=p(-7.121,3.086,1.128);
   const d=p(-5.979,1.926,1.181),h=p(-5.875,3.086,1.163);
   face(vidro,0x204464,new V(0,0,s),a,b,h,d);
   face(vidro,0x204464,new V(-1,0,0),a,b,p(-7.121,3.086,0),p(-7.375,1.926,0));
   tirante(metal,inox,a,b,.051);tirante(tinta,mar,b,h,.081);tirante(metal,inox,a,d,.029);
   tirante(tinta,mar,h,d,.048);
   tirante(base,preto,p(-7.385,1.984,.97),p(-7.344,2.177,.272),.019);
   tirante(base,grafite,p(-7.215,2.56,1.136),p(-7.298,2.53,1.451),.022);
   tirante(base,grafite,p(-7.313,2.144,1.145),p(-7.294,2.148,1.451),.022);
   painel(metal,zinco,-7.304,2.354,s*1.479,.156,.474,.219,.064);
   bloco(metal,prata,-7.219,2.359,s*1.481,.021,.367,.177);
   painel(tinta,mar,-6.523,1.478,s*1.251,1.487,.767,.086,.037);
   bloco(tinta,noiteAzul,-6.512,1.531,s*1.298,1.319,.314,.022);
   etiqueta(porta,-6.513,1.527,s*1.316,1.216,.267,s<0?pi:0);
   painel(base,preto,-5.926,1.827,s*1.305,.21,.065,.022,.009);
   for(const y of [1.313,1.748])
    bloco(latao,ouro,-6.492,y,s*1.307,1.423,.031,.022);
   for(let i=0;i<4;i++){
    const x=-5.598+i*.192;
    tirante(i%2?latao:tinta,i%2?ouro:coral,p(x,1.022,1.25),p(x+.354,1.898,1.25),.045);
   }
   for(let j=0;j<6;j++)bloco(metal,zinco,-5.294,2.075+j*.134,s*1.222,.79,.056,.049);
   painel(base,preto,-7.441,.905,s*.856,.131,.306,.564,.046);
   for(const k of [-1,1])tubo(brancoFrio,creme,-7.515,.905,s*(.858+.128*k),.107,.04,'x',16);
   tubo(lampadas,sol,-7.467,1.445,s*1.013,.057,.092,'x');
   painel(latao,ouro,-5.833,.989,s*1.223,2.844,.067,.121,.025);
   tubo(metal,zinco,-4.557,2.384,s*1.084,.082,2.934,'y',14);
   tubo(base,preto,-4.557,3.853,s*1.084,.066,.011,'y',14);
   for(let i=0;i<4;i++)tubo(metal,inox,-4.557,1.841+i*.51,s*1.084,.096,.057,'y',12);
  }
  tirante(tinta,mar,new V(-7.38,1.92,0),new V(-7.124,3.104,0),.029);
  vidro.m.transparent=true;vidro.m.opacity=.54;vidro.m.depthWrite=false;
  vidro.m.side=T.DoubleSide;vidro.m.forceSinglePass=true;
  painel(base,preto,-7.069,1.947,0,.511,.219,2.224,.039);
  painel(base,grafite,-6.957,2.083,-.584,.223,.135,.606,.055);
  painel(base,azul,-6.794,2.024,0,.098,.209,.423,.024);
  bloco(metal,zinco,-6.741,2.052,0,.019,.126,.318);
  tirante(base,grafite,new V(-6.954,1.964,-.569),new V(-6.789,2.157,-.569),.04);
  aro(base,preto,-6.773,2.159,-.569,.194,.022,'x',24);
  tubo(base,preto,-6.774,2.159,-.569,.064,.052,'x',12);
  for(const s of [-1,1]){
   tirante(metal,zinco,new V(-6.774,2.159,-.569),new V(-6.774,2.169,-.569+s*.182),.019);
   painel(base,grafite,-6.205,2.125,s*.567,.213,.487,.584,.074);
   painel(base,preto,-6.219,2.491,s*.567,.181,.223,.348,.069);
   for(const j of [-1,1]){
    painel(base,azul,-6.323,2.141,s*.567+j*.217,.119,.371,.116,.041);
    tubo(metal,zinco,-6.209,2.365,s*.567+j*.095,.017,.133)
   }
   painel(base,preto,-7.043,3.012,s*.558,.059,.132,.773,.021);
   tirante(base,preto,new V(-6.23,2.349,s*.796),new V(-6.368,1.929,s*.421),.025);
   tirante(metal,zinco,new V(-7.153,2.901,s*1.17),new V(-6.906,1.933,s*1.195),.014)
  }
  aeromar56.revestir(tinta.m,.97,.18,.84,.19);
  aeromar56.revestir(vidro.m,1,0,.94,.06);
  aeromar56.revestir(metal.m,1,.07,1.01,.34);
  veicular57.montar(raiz,'Rodados, manoplas e defletores da carreta',26,l=>{
   const {aro,disco}=veicular57;
   for(const s of [-1,1]){
    for(const x of [-6.565,-4.965,-3.274,2.697,3.696]){
     aro(l,0x434c59,x,.475,s*1.266,.35,.006,'z',20);
     disco(l,0x394758,x,.475,s*1.342,.081,.02,'z',12);
     disco(l,ouro,x,.475,s*1.355,.047,.012,'z',8);
     for(let i=0;i<16;i++){
      const a=i*pi/8;
      l.bloco(0x2b3138,x+.422*Math.cos(a),.475+.422*Math.sin(a),s*1.257,.019,.063,.005,0,0,a+.27)
     }
     for(let j=-3;j<=3;j++){
      const a=j*.295;
      l.bloco(grafite,x+.482*Math.sin(a),.475+.482*Math.cos(a),s*1.184,.146,.027,.213,0,0,-a)
     }
    }
    for(const x of [-7.157,-5.933]){
     for(const y of [1.246,1.716]){
      l.bloco(grafite,x,y,s*1.314,.061,.108,.038);
      disco(l,prata,x,y,s*1.339,.016,.022,'z',6)
     }
    }
    l.fio(inox,[[-6.013,1.832,s*1.311],[-5.983,1.832,s*1.351],[-5.86,1.832,s*1.351],[-5.834,1.832,s*1.311]],.014,5);
    l.fio(grafite,[[-5.868,1.929,s*1.236],[-5.907,2.997,s*1.227],[-6.211,3.12,s*1.162]],.021,6);
    for(let i=0;i<9;i++)l.bloco(zinco,-4.558,2.227+i*.104,s*1.166,.077,.039,.011);
    for(let j=0;j<3;j++){
     const k=s*(.932+j*.12);
     disco(l,preto,-7.501,.785,k,.061,.074,'x',14);
     disco(l,0xe2e7d1,-7.546,.785,k,.044,.018,'x',12);
     aro(l,inox,-7.553,.785,k,.051,.006,'x',14)
    }
   }
  },'carreta');
  // A sombra só ocupa a projeção do conjunto na rua.
  const sombra=pintura(384,96),suave=sombra.ctx.createLinearGradient(0,0,0,96);
  for(const [p,a] of [[0,0],[.18,.79],[.5,.87],[.82,.79],[1,0]])suave.addColorStop(p,'rgba(12,9,21,'+a+')');
  sombra.ctx.fillStyle=suave;sombra.ctx.fillRect(0,0,384,96);
  const contato=lote(raiz,'Contato',new T.MeshBasicMaterial({transparent:true,depthWrite:false,map:sombra.mapa}));
  incluir(contato,plano,branco,-1.6,.027,0,11.795,3.211,1,-pi/2,0,0,[0,1024]);
  for(const l of lotes){
   const g=new T.BufferGeometry();
   for(const [k,d,r] of [['position',l.v,3],['normal',l.n,3],['color',l.c,3],['uv',l.uv,2]])
    if(d.length)g.setAttribute(k,new T.Float32BufferAttribute(d,r));
   g.setIndex(l.i);g.computeBoundingSphere();
   const m=new T.Mesh(g,l.m);m.name=l.nome;
   m.castShadow=m.receiveShadow=!!l.m.isMeshPhongMaterial&&!l.m.transparent;
   l.p.add(m);
  }

  function atualizar(t=0,{noite=false,energia=0,pulso=0,faixa=0,show=false,acerto=0}={}){
   const i=faixa===1?1:faixa===2?2:0,p=paletas[i];
   const batida=show?pulso:0,forca=show?energia:0,onda=show?.5+.5*Math.sin(t*1.24):0;
   const mapa=noite?escuro:dia;
   tinta.m.envMap=vidro.m.envMap=metal.m.envMap=latao.m.envMap=mapa;
   tinta.m.reflectivity=noite?.084:.16;
   vidro.m.reflectivity=noite?.124:.212;
   tablado.m.emissiveIntensity=(noite?.48:.21)+.047*forca+.026*batida;
   tinta.m.emissive.setHex(noite?0x091624:0x000000);
   pano.m.emissive.setHex(noite?0x2b0c13:0x0b0201);
   brancoFrio.m.color.setScalar(noite?1.37:.61);
   lampadas.m.color.setScalar((noite?1.36:.89)+.19*batida);
   led.m.map=telas[i];led.m.color.setScalar((show?.66:.47)+.115*forca+.042*batida);
   const intensidade=(noite?1.21:.82)+.29*batida+.24*forca;
   neon.m.color.setHex(p[5]).multiplyScalar(intensidade);
   acento.m.color.setHex(p[6]).multiplyScalar(intensidade+.202*onda);
   aplauso.m.color.setScalar(.21+(show?1.94*acerto:0));
   aura.m.color.setHex(p[5]);banho.m.color.setHex(p[6]);quente.m.color.setHex(0xffbc55);
   aura.m.opacity=(noite?.51:.3)+.151*batida+.084*onda;
   quente.m.opacity=aura.m.opacity;banho.m.opacity=show?.067+.08*forca+.087*batida:0;
  }
  atualizar();
  return {raiz,atualizar};
 }
 return {criar};
})();
