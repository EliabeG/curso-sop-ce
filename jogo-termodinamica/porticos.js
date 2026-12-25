'use strict';
// Rali do Sol. Toda a cenografia pertence ao grupo do evento. O jogo
// determina as respostas. A cena lê apenas as escolhas já registradas.
const porticosSol=(()=>{
 let evento;
 function montar(){
  const raiz=group(scene),vistas=[],trechos=[],angulos=[-1,1],{sin,cos,PI}=Math;
  raiz.name='Rali do Sol';
  const suave=typeof matchMedia==='function'&&matchMedia('(prefers-reduced-motion: reduce)').matches;
  let seq=77029;
  const sorte=()=>((seq=(Math.imul(seq,1664525)+1013904223)>>>0)/4294967296);
  const azul=0x102337,escuro=0x091521,prata=0x94a5ac,gelo=0xfff4df,sol=0xffdc68;
  const tons=[0x0de0bf,0xff7926],paleta=['#00dfbf','#ff7b25'],terra=['#046b6e','#ac3915'];
  const mar='#0a1b30',quaseBranco='#fff6e5';
  const tecidos=new Map(),lampadas=new Map();
  const mat=(cor,luz=false)=>{
   const cache=luz?lampadas:tecidos;
   if(!cache.has(cor))cache.set(cor,luz?flat(cor,{fog:false}):matte(cor));
   return cache.get(cor);
  };
  const parte=(p,c,x,y,z,w,h,d,rx=0,ry=0,rz=0)=>box(p,mat(c),x,y,z,w,h,d,rx,ry,rz);
  const led=(p,c,...a)=>box(p,mat(c,true),...a);
  const tuboGeo=new T.CylinderGeometry(1,1,1,9);
  const placa=(p,m,x,y,z,w,h,ry=0,rx=0)=>{
   const o=mesh(plane,m,x,y,z,p,false);o.receiveShadow=false;
   o.scale.set(w,h,1);o.rotation.set(rx,ry,0,'YXZ');return o;
  };
  function faixa(p,m,x,z,w,h,y=.034){return placa(p,m,x,y,z,w,h,0,-PI*.5)}
  function arte(w,h,pintar,opts={}){
   return flat(0xffffff,{map:texture(w,h,pintar),toneMapped:false,fog:false,...opts});
  }
  const haste=(p,c,a,b,r)=>{
   const d=b.clone().sub(a),m=a.clone().lerp(b,.5);
   const o=mesh(tuboGeo,mat(c),m.x,m.y,m.z,p);
   o.scale.set(r,d.length(),r);o.quaternion.setFromUnitVectors(V(0,1,0),d.normalize());
  };
  function contorno(c,cor,pts,d=0){
   c.beginPath();for(const [x,y] of pts)c.lineTo(x,y);
   if(d){c.lineWidth=d;c.lineCap='round';c.lineJoin='round';c.strokeStyle=cor;c.stroke()}
   else{c.closePath();c.fillStyle=cor;c.fill()}
  }
  function xadrez(c,x,y,n,w,h,fg,bg){
   for(let j=0;j<h;j++)for(let k=0;k<w;k++){
    c.fillStyle=(j+k)%2?fg:bg;c.fillRect(x+n*k,y+n*j,n+.33,n+.33);
   }
  }
  // Insígnia original de sol e ondulação usada nos estandartes da avenida.
  function brasao(c,x,y,r){
   c.fillStyle='#ffce4d';c.beginPath();c.arc(x,y,r,0,2*PI);c.fill();
   for(let j=0;j<3;j++){
    const f=y+r*(.05+.36*j);
    c.fillStyle=j%2?'#08c9b2':mar;c.beginPath();c.moveTo(x-1.14*r,f);
    c.bezierCurveTo(x-.45*r,f-.42*r,x+.5*r,f+.35*r,x+1.14*r,f-.21*r);
    c.lineTo(x+r,f+.29*r);c.lineTo(x-r,f+.36*r);c.fill();
   }
  }
  function nome(c,x,y,tam,w){
   c.fillStyle=quaseBranco;c.font='900 italic '+tam+'px Arial';c.textAlign='center';c.textBaseline='middle';
   c.fillText('Rali do Sol',x,y,w);
  }
  const marca=arte(1536,224,(c,w,h)=>{
   c.fillStyle=mar;c.fillRect(0,0,w,h);
   for(const s of angulos){
    c.save();if(s>0){c.translate(w,0);c.scale(-1,1)}
    xadrez(c,0,0,37.34,9,6,quaseBranco,mar);
    for(let j=0;j<3;j++){
     const x=210+j*64;
     contorno(c,[paleta[0],'#ffcc52',paleta[1]][j],[[x,h],[x+80,0],[x+137,0],[x+57,h]]);
    }
    c.restore();
   }
   nome(c,768,118,134,632);
  });
  const sinal=paleta.map((cor,l)=>arte(768,256,(c,w,h)=>{
   const a=c.createLinearGradient(0,0,0,h);
   a.addColorStop(0,cor);a.addColorStop(.74,cor);a.addColorStop(1,terra[l]);
   c.fillStyle=mar;c.fillRect(0,0,w,h);c.fillStyle=a;c.fillRect(9,9,w-18,h-18);
   c.lineWidth=5;c.strokeStyle=quaseBranco;c.strokeRect(13,13,w-26,h-26);
   for(const s of angulos){
    const x=384+221*s;
    for(const y of [62,127])contorno(c,mar,[[x-63,y],[x,y+47],[x+63,y]],23);
    for(let k=0;k<3;k++)contorno(c,terra[l],[[384+s*(324+k*9),43],[384+s*(309+k*9),211]],4);
   }
   c.textAlign='center';c.textBaseline='middle';c.font='900 249px Arial';
   c.fillStyle=mar;c.fillText(l?'B':'A',384,145,278);
  }));
  const vital=paleta.map((cor,l)=>arte(256,768,(c,w,h)=>{
   const a=c.createLinearGradient(0,0,0,h);
   a.addColorStop(0,cor);a.addColorStop(.32,terra[l]);a.addColorStop(.73,mar);a.addColorStop(1,mar);
   c.fillStyle=a;c.fillRect(0,0,w,h);
   for(let j=0;j<9;j++){
    const y=127+j*22;
    contorno(c,j%2?mar:terra[l],[[0,y],[w,y-106],[w,y-92],[0,y+16]]);
   }
   brasao(c,125,152,84);
   c.save();c.translate(130,476);c.rotate(-PI*.5);nome(c,0,0,71,355);c.restore();
   xadrez(c,0,672,32,8,3,quaseBranco,mar);
  },{side:T.DoubleSide}));
  const pista=paleta.map(cor=>arte(256,1536,(c,w,h)=>{
   c.clearRect(0,0,w,h);
   const a=c.createLinearGradient(0,0,0,h);
   a.addColorStop(0,cor+'c6');a.addColorStop(.107,cor+'72');a.addColorStop(.42,cor+'32');a.addColorStop(1,cor+'00');
   c.fillStyle=a;c.fillRect(0,0,w,h);
   for(const x of [5,245]){
    c.fillStyle=cor;c.fillRect(x,9,6,897);
    for(let j=0;j<6;j++)c.fillRect(x,959+j*94,6,61);
   }
   for(const y of [121,525,948,1346])for(let j=0;j<(y===121?2:1);j++){
    contorno(c,cor,[[58,y+53+55*j],[128,y+55*j],[198,y+53+55*j]],17);
   }
   c.fillStyle=quaseBranco;c.fillRect(7,3,242,9);
  },{transparent:true,depthWrite:false}));
  const bandeirada=arte(1024,128,(c,w,h)=>xadrez(c,0,0,32,32,4,mar,quaseBranco));
  const acao=['#ff5262','#7eff89'].map((tom,k)=>arte(256,256,(c,w,h)=>{
   c.fillStyle=mar;c.fillRect(0,0,w,h);
   c.strokeStyle=tom;c.lineWidth=13;c.strokeRect(8,8,w-16,h-16);
   if(k)contorno(c,tom,[[47,128],[109,184],[209,69]],32);
   else for(const s of angulos)contorno(c,tom,[[128-63*s,65],[128+63*s,191]],31);
  }));
  const solPista=arte(256,256,c=>{c.fillStyle=mar;c.fillRect(0,0,256,256);brasao(c,128,108,87)});
  const status=[0xff3751,0x54ff94];
  const borda=arte(1024,128,(c,w,h)=>{
   c.fillStyle=mar;c.fillRect(0,0,w,h);
   for(const x of [114,652]){brasao(c,x,54,41);nome(c,x+199,67,58,261)}
   for(let i=0;i<4;i++)contorno(c,i%2?paleta[1]:paleta[0],[[452+i*30,126],[506+i*30,0],[529+i*30,0],[475+i*30,126]]);
  });
  function torre(g,x,z,y,l,final){
   const a=final?sol:tons[l];
   parte(g,escuro,x,.448,z,.968,.884,1.152);
   for(const s of angulos)for(const q of angulos)parte(g,prata,x+s*.277,y*.5,z+q*.346,.076,y,.076);
   for(let k=0;k<6;k++){
    const h=y/6;
    for(const s of angulos){
     haste(g,prata,V(x+s*.277,h*k,z-.31),V(x+s*.277,h*(k+1),z+.31),.028);
    }
    parte(g,azul,x,h*k+.032,z,.688,.072,.792);
   }
   parte(g,azul,x,y*.5,z+.398,.639,y,.116);
   for(const s of angulos)led(g,a,x+s*.295,y*.5,z+.483,.064,y-.19,.066);
   for(let k=0;k<3;k++)led(g,k%2?gelo:a,x,.292+k*.244,z+.589,.852,.071,.034);
   for(let k=0;k<4;k++)for(const s of angulos)led(g,a,x+s*.09,1.294+k*.59,z+.48,.266,.08,.061,0,0,.65*s);
   // Projetores na travessa superior.
   parte(g,escuro,x,y+.256,z,1.026,.545,.526);
   for(let j=0;j<4;j++)led(g,gelo,x+(j-1.5)*.222,y+.26,z+.291,.152,.323,.063);
  }
  function arco(p,final){
   const g=group(p),y=final?4.23:4.67;
   for(const s of angulos)torre(g,s*6.25,0,y,+(s>0),final);
   for(const q of angulos)for(const s of angulos)parte(g,prata,0,y+q*.262,.214*s,12.18,.078,.072);
   for(let j=-10;j<10;j++)parte(g,prata,(j+.5)*.612,y,0,.792,.068,.057,0,0,j%2?.693:-.693);
   if(final){
    for(const s of angulos)led(g,sol,0,y+1.02*s,.152,12.126,.071,.066);
    parte(g,azul,0,y,0,12.179,2.074,.597);
    placa(g,marca,0,y,.318,12.085,1.942).name='Painel da chegada';
    faixa(g,bandeirada,0,0,11.53,1.39);
   }else{
    for(const s of angulos){
     const l=+(s>0),x=s*2.55;
     parte(g,escuro,x,3.616,.028,4.59,1.546,.301);
     for(const q of angulos)parte(g,prata,x+q*1.61,4.498,0,.087,.53,.126);
     led(g,tons[l],x,2.868,.14,4.59,.052,.102);
     placa(g,sinal[l],x,3.616,.202,4.49,1.463).name=l?'B':'A';
     faixa(g,pista[l],x,14.962,4.486,29.91);
     for(const q of angulos)led(g,tons[l],x+q*2.247,.029,4.53,.068,.018,9.02);
    }
    parte(g,azul,0,5.124,.087,6.842,1.123,.292);
    placa(g,marca,0,5.124,.263,6.724,1.027);
   }
   soldar(g,true);
   return g;
  }
  // Proteção lateral modular. Os mastros ficam no lado de fora da faixa
  // de rolamento. O mesmo trecho serve aos dois sentidos de leitura da rua.
  const bandeira=new T.PlaneGeometry(1.17,3.82,7,12);
  {
   const p=bandeira.attributes.position;
   for(let j=0;j<p.count;j++){
    const u=bandeira.attributes.uv.getX(j),v=bandeira.attributes.uv.getY(j);
    p.setXYZ(j,p.getX(j)-.46*v**5,p.getY(j)-u*u*v**6*.791,.136*sin(5.79*u+3*v)*u);
   }
   bandeira.computeVertexNormals();
  }
  const esquerda=bandeira.clone();
  for(let j=0;j<esquerda.attributes.uv.count;j++){
   esquerda.attributes.uv.setX(j,1-esquerda.attributes.uv.getX(j));
  }
  function corredor(){
   const p=group(raiz);
   for(const s of angulos){
    const x=s*6.091,l=+(s>0);
    for(let k=0;k<10;k++){
     const z=(k-4.5)*5;
     parte(p,k%2?gelo:azul,x,.356,z,.554,.706,4.971);
     parte(p,escuro,x,.104,z,.637,.206,4.971);
     parte(p,tons[l],x,.667,z,.566,.116,4.976);
     parte(p,prata,x,.786,z,.093,.153,4.944);
     for(const q of angulos)led(p,tons[l],x-s*.309,.538,z+q*1.279,.084,.102,1.25);
     if(k===1||k===6){
      placa(p,borda,x-s*.329,.417,z+.151,5.436,.529,-s*PI*.5);
     }
    }
    for(const z of [-15.61,7.39]){
     const a=s*6.61;
     parte(p,escuro,a,.471,z,.587,.942,.58);
     parte(p,prata,a,2.787,z,.093,5.61,.094);
     const fl=mesh(s>0?bandeira:esquerda,vital[l],a+s*.573,3.68,z,p,false);
     fl.scale.x=s;fl.rotation.y=-s*.479;
    }
   }
   soldar(p,true);
   for(const m of p.children){m.castShadow=false;m.receiveShadow=false}
   return p;
  }
  // A torcida ocupa a faixa de serviço, além do guarda-corpo de corrida.
  // As cores e os gestos são determinados uma única vez ao montar o evento.
  const rosto=new T.SphereGeometry(1,8,6),oval=new T.SphereGeometry(1,6,4);
  const detalhe=new T.IcosahedronGeometry(1);
  detalhe.setAttribute('normal',detalhe.attributes.position.clone());
  const membro=new T.CylinderGeometry(.82,1,1,7,1,true);
  const camisa=new T.LatheGeometry([[.82,.49],[.93,.511],[.88,.59],[1,.716],[.923,.793],[.36,.832]]
   .map(([x,y])=>new T.Vector2(x,y)),9);
  const vertical=V(0,1,0);
  function publico(g,s,z,n){
   function forma(geo,cor,p,w,h,d,rot=0){
    const o=mesh(geo,mat(cor),p.x,p.y,p.z,g);
    o.scale.set(w,h,d);o.rotation.y=rot;return o;
   }
   function ligar(a,b,r,cor){
    const d=b.clone().sub(a);
    const o=forma(membro,cor,a.clone().lerp(b,.5),r,d.length(),r);
    o.quaternion.setFromUnitVectors(vertical,d.normalize());
   }
   for(let j=0;j<n;j++){
    const x=s*(7.11+sorte()*.942),q=z+(j-(n-1)*.5)*.839;
    const h=1.61+.293*sorte();
    const pele=[0xce845b,0x924b32,0xedba83,0x613225][j%4];
    const blusa=[gelo,0x1f697f,sol,0xf65c41,0xf4ca91,0x47336c][(sorte()*6)|0];
    const rot=-s*(.746+sorte()*.626),u=cos(rot),v=sin(rot);
    const ponto=(l,y,f=0)=>V(x+l*u+f*v,h*y,q-l*v+f*u);
    const cabelo=[0x38201a,0x221c1b,0x864320,0x171215,0xe8ac66][j%5];
    const bone=j%3===0,tecido=[0x132839,0x2e4560,0x241b28][j%3];
    const ombro=.186+sorte()*.041;
    forma(camisa,blusa,ponto(0,0),ombro,h,.137,rot);
    forma(detalhe,pele,ponto(0,.833),.077,.127,.077);
    forma(rosto,pele,ponto(0,.916,.025),.106,.146,.119,rot);
    forma(oval,bone?azul:cabelo,ponto(0,.97,.009),.128,.087,.142,rot);
    if(bone)forma(oval,azul,ponto(0,.958,.136),.119,.016,.094,rot);
    else forma(oval,cabelo,ponto(0,.916,-.04),.124,j%2?.124:.211,.105,rot);
    // Nariz e óculos ou olhos vistos de três quartos pela câmera.
    forma(detalhe,pele,ponto(0,.908,.14),.026,.029,.03,rot);
    for(const lado of angulos){
     const a=ponto(lado*.045,.926,.133);
     parte(g,escuro,a.x,a.y,a.z,j%2?.08:.024,j%2?.047:.018,.017,0,rot+.26*lado);
    }
    for(const l of angulos){
     const tornozelo=ponto(l*.139,.047,.056*l);
     ligar(ponto(l*.089,.534),tornozelo,.104,tecido);
     forma(detalhe,escuro,ponto(l*.139,.036,.062+.056*l),.096,.077,.162,rot);
     const mao=ponto(l*(.188+sorte()*.211),.766+.449*sorte(),.268+sorte()*.234);
     const inicio=ponto(l*(ombro-.036),.767);
     const cot=ponto(l*.372,.657,.16).lerp(mao,.491);
     ligar(inicio,cot,.078,blusa);
     forma(detalhe,blusa,inicio,.101,.093,.102);
     forma(detalhe,pele,cot,.071,.075,.071);
     ligar(cot,mao,.062,pele);
     forma(detalhe,pele,mao,.059,.098,.063,rot);
     if(j%4===1&&l===1){
      haste(g,prata,mao,mao.clone().add(V(0,.703,0)),.022);
      parte(g,tons[+(s>0)],mao.x-.179*s,mao.y+.559,mao.z-.138,.451,.259,.019,0,-s*.658);
     }
    }
   }
  }
  function palco(p,s){
   const x=8.112*s;
   for(let j=0;j<3;j++){
    const z=-10.62+j*9.71;
    parte(p,azul,x,.23,z,2.951,.471,7.55);
    for(const q of angulos)for(const l of angulos)parte(p,prata,x+q*1.29,1.947,z+l*3.27,.079,3.88,.077);
    for(const q of angulos)parte(p,tons[+(s>0)],x+q*.841,4.063,z,1.99,.131,7.424,0,0,-q*.447);
    parte(p,azul,x-1.67*s,3.51,z,.127,.458,7.483);
    placa(p,borda,x-1.749*s,3.51,z,7.474,.437,-s*PI/2);
    for(let k=-3;k<=3;k++)led(p,gelo,x-1.78*s,3.195,z+k*.886,.143,.095,.263);
    const torcida=group(p,0,.481,0);publico(torcida,s,z,8);soldar(torcida,true);
   }
  }
  const modulo=corredor();
  for(let k=0;k<12;k++){
   const p=k===0?modulo:modulo.clone();
   if(k)raiz.add(p);
   p.name='Corredor costeiro';p.position.z=266-50*k;trechos.push(p);
  }
  // Portais idênticos compartilham materiais e malhas. O sinal lateral é
  // revelado depois da decisão, à frente do carro e fora da sua trajetória.
  let molde;
  for(const z of [185,85,-15,-115,-215]){
   const p=group(raiz,0,0,z);
   p.name='Portal de decisão';
   let ponte;
   if(!molde){molde=arco(p,false);ponte=molde}
   else{ponte=molde.clone();p.add(ponte)}
   ponte.name='Pórtico de resposta';
   const apoio=group(p);
   for(const s of angulos){
    parte(apoio,azul,s*6.456,1.566,-16.13,.26,3.131,.257);
    parte(apoio,escuro,s*6.456,2.562,-16.13,1.678,1.688,.286,0,-s*.339);
    if(z===185||z===-15||z===-215)publico(apoio,s,13.49,8);
   }
   soldar(apoio,true);
   const telas=angulos.map(s=>placa(p,solPista,s*6.395,2.562,-15.934,1.539,1.539,-s*.339));
   const retorno=group(p);retorno.name='Confirmação';
   const selo=faixa(retorno,acao[0],0,-15.144,3.129,4.79,.041);
   const banho=flat(0xffffff,{map:gaussian,transparent:true,opacity:.69,depthWrite:false,blending:T.AdditiveBlending});
   faixa(retorno,banho,0,-5.49,5.99,17.79,.042);
   for(const s of angulos)faixa(retorno,banho,s*1.83,-8.9,.571,18.3,.043);
   vistas.push({p,z,ponte,telas,selo,banho,retorno});
  }
  const chegada=group(raiz,0,0,-275);
  chegada.name='Palco da chegada';
  const meta=arco(chegada,true);
  for(const s of angulos)palco(chegada,s);
  soldar(chegada,true);
  const largada=group(raiz,0,0,275);
  largada.name='Largada na Beira-Mar';
  faixa(largada,bandeirada,0,3.36,11.19,1.132);
  for(const s of angulos){
   publico(largada,s,-9.98,15);
   parte(largada,escuro,s*6.39,1.902,-3.52,1.076,3.805,.882);
   placa(largada,vital[+(s>0)],s*6.39,2.15,-3.041,1.048,3.211);
   for(const y of [.106,.511,3.778])led(largada,sol,s*6.39,y,-3.039,1.087,.064,.056);
  }
  soldar(largada,true);
  // Papel metalizado em três dimensões com desaceleração no ar. Um lote
  // permanece disponível tanto para a resposta certa quanto para a chegada.
  const total=typeof eco!=='undefined'&&eco?94:216;
  const papeis=new T.InstancedMesh(plane,flat(0xffffff,{side:T.DoubleSide,fog:false}),total);
  papeis.instanceMatrix.setUsage(T.DynamicDrawUsage);papeis.frustumCulled=false;papeis.name='Chuva de papel';raiz.add(papeis);
  const dados=[],pose=new T.Object3D();
  for(let k=0;k<total;k++){
   dados.push([sorte()*.52,.41+sorte()*.59,sorte()*14,sorte()*4.39,sorte()*5.51]);
   papeis.setColorAt(k,new T.Color([gelo,sol,tons[1],tons[0],0xff4171][k%5]));
  }
  function festa(idade,z,final,x){
   papeis.visible=!suave&&idade>=0&&idade<3.34;
   if(!papeis.visible)return;
   papeis.count=final?total:Math.floor(total*.46);
   for(let k=0;k<papeis.count;k++){
    const [atraso,forca,spin,d,ar]=dados[k],s=k%2?1:-1,u=idade-atraso;
    if(u<=0){pose.scale.setScalar(0)}
    else{
     const afastar=(1-Math.exp(-2.58*u))*(2.11+d);
     pose.position.set(s*(5.749-afastar)+x*.34,.79+(5+forca*6.55)*u-4.35*u*u,z-5.1-ar+u*1.09);
     pose.rotation.set(spin*u,d+ar*u,spin+6.05*u);
     if(pose.position.y<.11)pose.scale.setScalar(0);
     else pose.scale.set(.121,.221,1);
    }
    pose.updateMatrix();papeis.setMatrixAt(k,pose.matrix);
   }
   papeis.instanceMatrix.needsUpdate=true;
  }
  let tempoMeta=0,emFesta=false;
  function animar(s,dt=0){
   const {z,i,escolhas,acertos,tempo:t,fim}=s;
   for(const p of trechos)p.visible=z-p.position.z<153&&z-p.position.z> -34;
   largada.visible=z>246;chegada.visible=z< -135;meta.visible=z> -282.1;
   let premio=false;
   for(let k=0;k<vistas.length;k++){
    const {p,z:q,ponte,telas,selo,banho,retorno}=vistas[k],d=z-q;
    p.visible=d<131&&d> -41;
    ponte.visible=d> -7.1;
    const pronto=p.visible&&i>k&&(escolhas[k]===0||escolhas[k]===1)&&typeof acertos[k]==='boolean';
    retorno.visible=pronto;
    for(let l=0;l<2;l++)telas[l].material=pronto&&escolhas[k]===l?acao[+acertos[k]]:solPista;
    if(!pronto){selo.material=acao[0];continue}
    const x=escolhas[k]?2.55:-2.55,ok=+acertos[k];
    retorno.position.x=x;selo.material=acao[ok];banho.color.setHex(status[ok]);
    banho.opacity=suave?.62:.651+.115*sin(t*4.5);
    if(ok&&!fim&&d<=0&&d> -34){
     festa(-d/14,q-4.72,false,x);premio=true;
    }
   }
   if(fim||z<=-275){
    // A posição do carro pode permanecer fixa após a chegada.
    tempoMeta=emFesta?tempoMeta+Math.max(0,dt):.395;
    emFesta=true;festa(tempoMeta,-282,true,0);premio=true;
   }else emFesta=false;
   if(!premio)papeis.visible=false;
  }
  return {raiz,animar};
 }
 function mostrar(ativo){
  if(!evento&&ativo)evento=montar();
  else if(evento?.raiz.visible===!!ativo)return;
  if(evento){
   evento.raiz.visible=!!ativo;
   if(ativo)evento.animar({z:275,i:0,tempo:0,escolhas:[],acertos:[],fim:false});
  }
 }
 function animar(dt,s){
  if(evento?.raiz.visible)evento.animar(s,dt);
 }
 return {mostrar,animar};
})();
