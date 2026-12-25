'use strict';
// Raquel Nobre, engenheira da elevatória de Costa Clara.
// Dimensões locais de modelagem em mm. A cena usa metros, a frente é −Z.
const tecnica35=(()=>{
 const {PI,cos,sin,sqrt,abs,exp,min,max,pow,sign,acos,atan2}=Math,L=[-1,1],tau=PI*2;
 const v=(...p)=>new T.Vector3(...p),entre=(a,b,k)=>a+(b-a)*k;
 const sat=x=>min(1,max(0,x)),S=x=>sat(x)**2*(3-2*sat(x));
 const gauss=(x,y=0)=>exp(-x*x-y*y);
 const aco=0x93adba,chumbo=0x263841,carvao=0x14222c,preto=0x090f17,
  azul=0x194057,indigo=0x102f43,linha=0x376176,teal=0x15b3b6,
  chama=0xf06321,laranja=0xff8434,ferrugem=0x9f3817,ouro=0xfdb03b,
  lima=0xe1f855,prata=0xd9edee,neve=0xf8f9f1,pele=0xb46c4e,cabelo=0x25151a;
 function criar(){
  const raiz=new T.Group();raiz.name='Raquel Nobre';
  const ossos=[],origens=[],pontos=[],cores=[],ids=[],pesos=[],triangulos=[];
  const paleta=new Map(),coord=v();
  function cor(c){
   if(c.isColor)return c;
   if(!paleta.has(c))paleta.set(c,new T.Color(c));
   return paleta.get(c)
  }
  const tom=(c,k)=>cor(c).clone().multiplyScalar(k);
  function osso(pai,nome,x=0,y=0,z=0){
   const b=new T.Bone();b.name=nome;b.position.set(x/1000,y/1000,z/1000);
   b.userData.i=ossos.length;ossos.push(b);
   origens.push(v(x,y,z).add(pai?origens[pai.userData.i]:v()));
   if(pai)pai.add(b);return b
  }
  const bacia=osso(null,'Bacia',0,922),tronco=osso(bacia,'Tronco',0,58),
    rosto=osso(tronco,'Cabeça',0,614,-9),olhos=osso(rosto,'Olhos');
  const lados=L.map(s=>{
   const lado=s<0?'E':'D',coxa=osso(bacia,'Coxa '+lado,s*98),canela=osso(coxa,'Joelho '+lado,0,-430),
    bota=osso(canela,'Tornozelo '+lado,0,-414),braco=osso(tronco,'Ombro '+lado,192*s,422),
    manga=osso(braco,'Cotovelo '+lado,0,-291),luva=osso(manga,'Pulso '+lado,0,-246);
   return {s,coxa,canela,bota,braco,manga,luva}
  });
  function ponto(b,x,y,z,c,p=0){
   const j=b.userData.i,o=origens[j],t=cor(c);
   pontos.push((x+o.x)/1000,(y+o.y)/1000,(z+o.z)/1000);
   cores.push(t.r,t.g,t.b);
   ids.push(j,p?b.parent.userData.i:j,0,0);pesos.push(1-p,p,0,0)
  }
  function superficie(b,c,n,k,fn,inverter=false,anel=false){
   const base=pontos.length/3,w=anel?n:n+1;
   for(let i=0;i<=k;i++)for(let j=0;j<w;j++){
    const [x,y,z,t=c,q=0]=fn(j/n,i/k);
    ponto(b,x,y,z,t,q);
    if(!i||j===n)continue;
    const l=base+(i-1)*w+j,r=base+(i-1)*w+(j+1)%w;
    if(inverter)triangulos.push(l,l+w,r,r,l+w,r+w);
    else triangulos.push(l,r,l+w,r,r+w,l+w)
   }
  }
  // Cada seção contém altura, semieixos, centro, tonalidade e peso do osso anterior.
  function perfil(b,c,aneis,p=1,n=16){
   const f=q=>sign(q)*pow(abs(q),p);
   superficie(b,c,n,aneis.length-1,(u,t)=>{
    const [y,w,d,x=0,z=0,a=1,r=0]=aneis[Math.round(t*(aneis.length-1))];
    return [x+w*f(sin(tau*u)),y,z+d*f(cos(tau*u)),a===1?c:tom(c,a),r]
   },false,true)
  }
  function esfera(b,c,x,y,z,w,h,d,n=10,k=6){
   superficie(b,c,n,k,(u,t)=>{
    const a=(t-.5)*3.106;
    return [x+w*sin(tau*u)*cos(a),y+h*sin(a),z+d*cos(tau*u)*cos(a)]
   },false,true)
  }
  const cubo=new T.BoxGeometry(),rot=new T.Euler();
  function importar(b,c,g,x=0,y=0,z=0,w=1,h=1,d=1,rx=0,ry=0,rz=0){
   const base=pontos.length/3,a=g.attributes.position;rot.set(rx,ry,rz);
   for(let j=0;j<a.count;j++){
    coord.set(w*a.getX(j),h*a.getY(j),d*a.getZ(j)).applyEuler(rot);
    ponto(b,x+coord.x,y+coord.y,z+coord.z,c)
   }
   for(const j of g.index.array)triangulos.push(base+j)
  }
  const caixa=(b,c,...p)=>importar(b,c,cubo,...p);
  function cordao(b,c,r,lista,n=6){
   const curva=new T.CatmullRomCurve3(lista.map(a=>v(...a)));
   const g=new T.TubeGeometry(curva,lista.length+1,r,n,false);
   importar(b,c,g);g.dispose()
  }
  const serie=(n,fn)=>Array.from({length:n+1},(_,j)=>fn(j/n));
  function amostra(secoes,y){
   let i=0;while(i<secoes.length-2&&secoes[i+1][0]<y)i++;
   const a=secoes[i],b=secoes[i+1];
   return a.map((x,k)=>entre(x,b[k],(y-a[0])/(b[0]-a[0])))
  }
  // Volume facial com arcos zigomáticos, órbitas, nariz e queixo em relevo.
  const sec=[[-110,8,77,69],[-107,24,92,33],[-99,41,96,3],[-84,53,96,-37],
   [-64,62,98,-64],[-40,69,95,-86],[-23,74,93,-97],[-5,77,93,-103],
   [12,78,96,-106],[35,79,94,-106],[59,79,90,-104],[83,71,80,-92]];
  function face(x,y,a=amostra(sec,y)){
   const q=abs(x),orb=-6.1*gauss((q-32)/19,y/10)+3.1*gauss((q-33)/24,(y-15)/10),
    maca=6.9*gauss((q-45)/20,(y+22)/16)-3.2*gauss((q-53)/19,(y+48)/20),
    nariz=11*gauss(x/11,(y+16)/29)+15*gauss(x/14,(y+35)/10)+10*gauss((q-14)/8,(y+40)/6),
    boca=4*gauss(x/25,(y+62)/17)-3.1*gauss(x/21,(y+79)/6),
    l=max(0,a[3]+4);
   return -l-(a[2]+orb+maca+nariz+boca-l)*sqrt(max(0,1-(x/a[1])**2))
  }
  superficie(rosto,pele,60,56,(u,t)=>{
   const y=entre(-110,83,t),a=amostra(sec,y),x=a[1]*sin((u-.5)*PI),q=abs(x);
   const sombra=.29*gauss((q-33)/22,(y-6)/14)+.34*gauss(x/19,(y+45)/5)+.18*gauss(x/27,(y+81)/8)
      +.22*gauss((q-14)/6,(y+29)/13)+.17*gauss((q-27)/6,(y+61)/9)+.13*gauss((q-18)/3,(y+40)/4)
      +.32*S((y-9)/38)+.19*S((q-58)/20);
   const rubor=gauss((q-44)/18,(y+22)/17)+.44*gauss(x/14,(y+36)/10);
   const c=tom(pele,1.07-sombra);
   c.r*=1+.15*rubor;c.g*=1-.21*rubor;c.b*=1-.11*rubor;
   return [x,y,face(x,y,a),c]
  },true);
  superficie(rosto,pele,16,56,(u,t)=>{
   const y=entre(-110,83,t),a=amostra(sec,y),h=PI*(u-.5),l=max(0,a[3]+4);
   return [a[1]*sin(h),y,-l+(l-a[3])*cos(h)]
  });
  for(const s of L){
   const f=u=>pow(max(.001,sin(PI*u)),.78);
   function linhaOlho(u,t){
    const x=s*(16+33*u),y=-1.5+3*u+f(u)*entre(-4.7,6.4-1.3*u,t);
    return [x,y,face(x,y)-1.2-f(u)*(1+8.6*t*(1-t))]
   }
   superficie(olhos,neve,20,6,(u,t)=>{
    const a=linhaOlho(u,t);a.push(tom(0xffe9d7,1-.42*t**3-.2*(1-f(u))));return a
   },s>0);
   for(const [r,c,k] of [[6.65,0x311b20,.46],[5.7,0x814629,.78],[3.52,0x160e12,1.11]]){
    superficie(olhos,c,16,4,(u,t)=>{
     const d=(2*u-1)*.998,a=sqrt(1-d*d)*r,j=(16.27+d*r)/33;
     const b=linhaOlho(j,0)[1],h=linhaOlho(j,1)[1],y=entre(max(b,.46-a),min(h,.46+a),t);
     const p=linhaOlho(j,(y-b)/(h-b));p[2]-=k;p.push(tom(c,1.46-.93*t));return p
    },s>0)
   }
   for(const [dx,y,r] of [[2.2,2.6,1.38],[-1.45,-1.09,.53]]){
    const x=s*32.27+dx;esfera(olhos,0xfff6dc,x,y,face(x,y)-5.34,r,r,.51,7,4)
   }
   superficie(olhos,0x2b1317,20,1,(u,t)=>{
    const a=linhaOlho(u,1);a[0]+=s*3*u**7;a[1]+=(t-.21)*(.92+1.44*f(u))+1.45*u**6;a[2]-=1.12;return a
   },s>0);
   superficie(olhos,0x753829,20,1,(u,t)=>{
    const a=linhaOlho(u,0);a[1]+=(t-1)*f(u);a[2]-=.67;return a
   },s>0);
   superficie(rosto,0x793923,18,1,(u,t)=>{
    const [x,y]=linhaOlho(u,1),z=y+(.78+4.43*f(u))+t*.77;
    return [x,z,face(x,z)-.96]
   },s>0);
   superficie(rosto,cabelo,24,3,(u,t)=>{
    const x=s*(13+45*u),y=16+6.3*sin(PI*u*.99)-1.2*u+.45*s+(t-.43)*(.86+6.15*(1-u**2)*sat(7*u));
    return [x,y,face(x,y)-1.14,tom(0x30191b,.63+1.36*t+.2*sin(47*u))]
   },s>0);
   for(let j=0;j<5;j++){
    const p=linhaOlho(.69+.069*j,1);
    cordao(olhos,0x311516,.47,[[p[0],p[1],p[2]-.6],[p[0]+3.4*s,p[1]+3.6-j*.23,p[2]-2]],4)
   }
   esfera(rosto,0x562620,s*11,-42,face(11,-42)-.34,4.12,1.46,1.68);
   for(const [x,y,r] of [[44,-25,.98],[49,-24,.74],[34,-22,.59],[40,-19,.58]]){
    const z=y+s*(x%4);
    esfera(rosto,0x85452f,s*x,z,face(x,z)-.1,r,r,.53,6,3)
   }
   esfera(rosto,pele,s*76,-17,1,13,28,14)
  }
  for(let j=0;j<3;j++)superficie(rosto,pele,35,5,(u,t)=>{
   const x=(2*u-1)*27.2,q=x/27.2,a=1.011-q*q,b=-63+4.1*q*q+.59*q;
   const y=b+[entre(-.86,.55,t)*a,(.55+t*(6.3+1.6*gauss((abs(x)-7)/4)))*a,-(.86+(1-t)*7.95)*a][j];
   const c=tom([0x471922,0x933438,0xb6484b][j],1.11-.38*q*q+.21*sin(t*PI));
   return [x,y,face(x,y)-.9-a*(2.44+(j?3.8*sin(PI*t):0)),c]
  },true);
  // Cabelo preso sob o casco, com mechas torcidas e trança enrolada.
  esfera(rosto,cabelo,0,3,59,85,91,65,22,11);
  esfera(rosto,0x24151a,0,-54,128,61,53,56,18,9);
  for(let i=0;i<7;i++){
   const h=i*.44;
   cordao(rosto,i%2?0x402022:0x301719,8,serie(21,u=>{
    const a=tau*u;
    return [sin(a)*55*cos(h)+cos(a)*15*sin(h),-53+cos(a)*46,132+sin(a)*51*sin(h)+cos(a)*14*cos(h)]
   }),6)
  }
  for(const s of L){
   for(let i=0;i<6;i++)cordao(rosto,i%2?0x382025:cabelo,6.2,
    serie(9,t=>[s*(72+8*sin(t*PI)+.64*i),42-101*t,(-50+i*10)*(1-t)+91*t]),6);
   for(let i=0;i<2;i++)cordao(rosto,cabelo,1.7,
    serie(10,t=>[s*(70+7*t+sin(8*t)*4),40-89*t,-52+i*6+34*t]),5)
  }
  // Capacete ventilado, protetores auriculares e lanterna frontal com anel metálico.
  perfil(rosto,chumbo,[[39,91,112,0,3],[47,107,127,0,5],[54,103,121,0,4]],1,30);
  perfil(rosto,neve,[[44,108,127,0,5,.62],[49,112,131,0,4],[54,111,128,0,4],[61,103,119,0,6],
    [86,103,117,0,6],[111,95,108,0,7],[134,77,90,0,8],[151,58,68,0,9],[161,34,42,0,9],[165,.5,.5,0,9]],1,32);
  perfil(rosto,neve,[[41,97,112,0,-50,.55],[44,106,115,0,-53,.81],[48,106,115,0,-53],
    [53,101,112,0,-50],[58,87,65,0,-39]],.72,30);
  perfil(rosto,azul,[[62,105,121,0,6],[79,105,121,0,6]],1,32);
  perfil(rosto,teal,[[65,106,122,0,6],[70,106,122,0,6]],1,32);
  for(const s of L){
   cordao(rosto,neve,6,serie(13,t=>[34*s,79+81*sin(t*PI),5+111*cos(t*PI)]),7);
   for(let i=0;i<3;i++)caixa(rosto,carvao,s*(102-1.27*i*i),94,18*i,4,8,12,0,s*i*.17);
   cordao(rosto,carvao,5,[[98*s,55,8],[105*s,17,4],[97*s,-10,1]]);
   esfera(rosto,preto,91*s,-7,1,18,39,32,12,8);
   esfera(rosto,laranja,s*102,-6,0,15,35,28);
   esfera(rosto,chumbo,s*113,-6,0,7,27,21);
   caixa(rosto,prata,119*s,-5,0,4,6,20);
   cordao(rosto,indigo,4.6,[[82*s,18,-29],[76*s,-34,-25],[57*s,-78,-25],[27*s,-111,-41],[0,-116,-52]]);
   caixa(rosto,carvao,77*s,-34,-26,8,15,13)
  }
  caixa(rosto,azul,0,86,-117,77,49,21);
  caixa(rosto,carvao,0,87,-131,70,53,23);
  for(const [r,z,c] of [[26,-140,preto],[23.7,-145,aco],[21.8,-147,chumbo]]){
   const cilindro=new T.CylinderGeometry(r,r,7,20);
   importar(rosto,c,cilindro,0,87,z,1,1,1,PI/2);cilindro.dispose()
  }
  const lente=new T.Object3D();lente.name='Lente';lente.position.set(0,.087,-.154);rosto.add(lente);
  const led=new T.Mesh(new T.CircleGeometry(.0198,24),new T.MeshBasicMaterial({color:0x7b949f,toneMapped:false}));
  led.name='Lanterna';led.rotation.y=PI;led.position.z=.003;lente.add(led);
  // Tronco e cintura. Os anéis inferiores repartem o movimento entre bacia e coluna.
  perfil(tronco,tom(pele,.82),[[404,72,69],[461,61,58,0,-1],[495,52,55,0,-4,.73],[558,56,60,0,-7,.49]]);
  perfil(tronco,azul,[[-39,160,118,0,0,.76,.88],[29,157,115],[109,139,106],[188,151,116],
   [286,180,129,0,-6],[367,185,114],[408,199,96],[437,175,84],[455,111,74],[459,66,64]],1,22);
  perfil(tronco,indigo,[[398,92,79],[438,77,76],[464,69,66],[485,73,69],[489,55,51,0,0,.68]],1,20);
  perfil(tronco,linha,[[478,73,69],[482,74,70]],1,20);
  const colete=[[-5,173,131],[13,173,129],[49,157,120],[67,160,122],[101,151,118],[135,154,121],
   [178,164,129],[215,174,138],[261,183,147],[304,183,143],[335,184,135],[382,187,119],[414,183,101],
    [435,165,96],[455,121,86],[461,73,75]];
  function tecido(x,y,s,folga=0){
   const [,w,d]=amostra(colete,y);
   return [x,y,s*(d*sqrt(max(.001,1-(x/w)**2))+folga)]
  }
  for(const s of L){
   superficie(tronco,chama,19,colete.length-1,(u,t)=>{
    const [y,w,d]=colete[Math.round(t*(colete.length-1))],a=entre(.019+.69*pow(sat((y-232)/228),1.3),PI,u);
    const c=tom(chama,.98-.16*cos(a*9)*sin(y*.047)**2-.11*max(0,cos(a)));
    return [s*w*sin(a),y,-d*cos(a),c,.65*(1-S(y/66))]
   },s>0);
   const fecho=serie(21,t=>{
    const y=entre(1,456,t),[,w]=amostra(colete,y);
    return tecido(s*w*sin(.019+.69*pow(sat((y-232)/228),1.3)),y,-1,4)
   });
   cordao(tronco,indigo,4,fecho);
   for(const k of L)for(const [c,w,f] of [[lima,25,3.7],[prata,17,5.5]]){
    superficie(tronco,c,5,16,(u,t)=>{
     const y=entre(157,437,t),x=s*(96+12*t)+w*(u*2-1);
     return tecido(x,y,k,f)
    },k<0)
   }
   // Bolsos de utilidades, abas e pesponto.
   for(const [y,c,h,f] of [[47,ferrugem,28,3],[72,laranja,19,6],[80,ouro,2,8]]){
    superficie(tronco,c,8,2,(u,t)=>tecido((36+95*u)*s,y+h*t+7*u,-1,f),s>0)
   }
   // Recortes de alfaiataria e costuras de reforço no dorso.
   for(const j of [0,1]){
    cordao(tronco,j?laranja:ferrugem,j?1.1:1.7,serie(12,t=>
     tecido(s*t*155,390+14*t*t+j*4,1,8)),5);
    cordao(tronco,j?laranja:ferrugem,j?1.2:1.8,serie(7,t=>
     tecido(s*(31+93*t),58+17*t+j*4,1,3)),5)
   }
  }
  for(const [y,h,c,u] of [[140,59,lima,3],[140,39,prata,4],[105,7,ferrugem,2],[13,14,ferrugem,2]]){
   perfil(tronco,c,serie(5,t=>{
    const b=y+(t-.5)*h,[,w,d]=amostra(colete,b);
    return [b,w+u,d+u,0,0,1,.65*(1-S(b/66))]
   }),1,30)
  }
  caixa(tronco,indigo,0,147,-128,11,68,8);
  caixa(tronco,aco,0,227,-145,13,28,7);
  // Rádio com grade, visor, PTT, antena e cabo ligado ao fone.
  caixa(tronco,preto,87,309,-137,65,99,34,0,-.39,-.08);
  caixa(tronco,chumbo,93,311,-154,57,89,12,0,-.39,-.08);
  for(let i=0;i<5;i++)caixa(tronco,preto,94,282+i*7,-161,43,4,4,0,-.39,-.08);
  caixa(tronco,preto,99,332,-160,45,23,8,0,-.39,-.08);
  caixa(tronco,teal,101,332,-165,35,13,3,0,-.39,-.08);
  caixa(tronco,ouro,122,321,-143,9,26,7,0,-.39);
  cordao(tronco,preto,4.3,[[107,341,-146],[122,428,-133]]);
  cordao(tronco,carvao,3.25,[[67,351,-145],[63,408,-111],[72,451,-68],[74,468,-26],[66,515,4],[58,531,0]]);
  // Cinto, bolsas laterais e dois pares de ferramentas.
  perfil(bacia,indigo,[[-107,54,72],[-81,151,117],[-37,180,127],[26,182,123],[67,165,116]],.87,20);
  perfil(bacia,preto,[[1,184,133],[8,188,135],[52,179,129],[59,174,125]],.88,24);
  caixa(bacia,aco,0,26,-135,58,38,13);caixa(bacia,preto,0,26,-143,42,22,6);caixa(bacia,ouro,0,26,-148,21,6,5);
  for(const s of L){
   caixa(bacia,chumbo,s*104,-7,114,95,113,57,0,s*.4);
   caixa(bacia,azul,s*112,24,133,99,42,36,0,s*.4);
   caixa(bacia,aco,s*120,9,152,24,11,5,0,s*.4);
   caixa(bacia,carvao,40*s,29,134,17,63,14);
   for(const q of L){
    if(s===1&&q===1)continue;
    const x=s*103+19*q;
    cordao(bacia,aco,6,[[x,15,129],[x,80,137]],8);
    cordao(bacia,q===1?ouro:chama,11,[[x,66,138],[x+s*5,108,139]],8);
    esfera(bacia,preto,x+s*5,109,139,11,5,11)
   }
  }
  // Chave de boca presa ao bolso direito.
  caixa(bacia,aco,131,72,125,15,114,9,0,0,-.13);
  caixa(bacia,linha,132,85,130,6,65,1.8,0,0,-.13);
  esfera(bacia,aco,139,122,125,22,13,6);
  for(const lado of L)caixa(bacia,aco,139+lado*17,134,125,10,23,10,0,0,-lado*.13);
  caixa(bacia,aco,0,9,141,46,22,18);caixa(bacia,carvao,0,8,151,29,10,5);
  for(const {s,coxa,canela,bota,braco,manga,luva} of lados){
   // Um vinco em cada lado da dobra e influência da coxa acima da patela.
   perfil(coxa,azul,[[-447,62,68,0,0,.74],[-424,69,78],[-391,70,84,0,-4],[-372,75,89,0,-3],
    [-353,71,81],[-329,77,93],[-249,84,103],[-148,92,119],[-55,96,123,0,6],[0,91,114,0,2],
    [42,74,86,0,0,.74,.87]],.92);
   perfil(canela,indigo,[[-348,61,71],[-322,64,75],[-305,72,81],[-292,64,76,0,0,.68],[-267,70,76],
    [-212,68,76],[-139,70,84,0,7],[-97,66,78,0,6],[-70,72,83,0,1,.76],[-53,69,81],
    [-38,77,84,0,-2,1,.08],[0,71,78,0,1,.78,.51],[39,70,82,0,-2,1,.86],[63,65,72,0,-1,.75,1]],.9);
   perfil(canela,chumbo,[[-69,35,22,0,-65],[-57,52,28,0,-62],[-26,58,32,0,-64],
    [33,58,29,0,-63,1,.15],[52,44,27,0,-61,1,.26],[57,36,21,0,-59,.8,.35]],.65,14);
   for(let i=-1;i<=1;i++)cordao(canela,indigo,2.6,[[-43,i*19,-92],[0,i*19-4,-97],[43,i*19,-92]],5);
   for(const [y,h,c,r] of [[-207,49,lima,0],[-207,32,prata,1],[-241,9,chama,0]])
    perfil(canela,c,[[y-h/2,72+r,81+r],[y+h/2,72+r,84+r,0,1]],.9);
   // Bolso cargo e aba de tecido.
   caixa(coxa,indigo,s*85,-208,4,49,144,127);
   caixa(coxa,linha,s*97,-162,3,36,40,132);
   caixa(coxa,teal,s*116,-172,6,5,7,72);
   for(const j of L)caixa(coxa,carvao,s*115,-173,j*39,5,25,14);
   // Solado com pontos de contato em y = −88 mm relativamente ao tornozelo.
   perfil(bota,preto,[[-87,56,127,0,-54],[-80,61,132,0,-55],[-60,61,132,0,-55],[-52,58,129,0,-54]],.66,20);
   for(let a=0;a<9;a++){
    const z=-174+30.2*a;
    caixa(bota,carvao,0,-83,z,abs(a-4)>3?77:110,10,23)
   }
   perfil(bota,0x644336,[[-62,60,129,0,-54],[-48,60,127,0,-54],[-24,56,122,0,-51],
    [-5,55,93,0,-28],[21,53,74,0,-5],[60,57,70],[84,59,70]],.74);
   perfil(bota,carvao,[[-54,60,62,0,-121],[-33,59,57,0,-121],[-20,53,54,0,-119],[-15,44,43,0,-112]],.73);
   perfil(bota,carvao,[[37,55,72],[47,64,78],[71,66,79],[77,62,76]],.83);
   for(let i=0;i<4;i++){
    const h=3+i*11,z=-115+11*i;
    for(const k of L)cordao(bota,0xd09653,2.7,[[-29*k,h-5,z],[0,h,z-4],[29*k,h+6,z+9]],5)
   }
   caixa(bota,prata,0,57,78,48,13,4);
   // Manga, braçadeira, luvas reforçadas e indicador estendido.
   perfil(braco,azul,[[-311,41,44],[-294,54,60],[-263,52,57],[-250,57,63],[-240,53,58],
    [-222,56,61],[-152,58,64],[-84,61,65],[-52,62,69],[-22,59,68,-s*5,0,1,.08],
    [3,51,61,-s*12,0,1,.28],[19,35,46,-s*22,0,1,.51],
    [26,17,25,-s*28,0,1,.63],[28,2,2,-s*28,0,1,.74]]);
   for(const [y,h,c,r] of [[-149,54,lima,0],[-149,35,prata,1],[-212,9,teal,0]])
    perfil(braco,c,[[y-h/2,60+r,67+r],[y+h/2,62+r,69+r]]);
   caixa(braco,indigo,59*s,-76,0,11,62,76);caixa(braco,teal,66*s,-76,0,6,13,54);
   perfil(manga,azul,[[-237,35,39],[-210,41,41],[-202,40,43],[-187,45,46],[-172,41,44],
    [-126,48,53],[-76,53,58],[-47,55,59],[-28,52,55,0,0,.72,.1],[0,54,57,0,0,1,.48],
    [28,51,56,0,0,1,.92],[40,42,48,0,0,.7,1]]);
   perfil(manga,preto,[[-250,35,35],[-234,40,41],[-204,43,43],[-201,38,39]],.8);
   perfil(manga,laranja,[[-228,41,42],[-217,43,43]],.83);
   perfil(luva,carvao,[[-95,19,30,0,-6],[-86,24,42,0,-5],[-42,27,45,0,-4],[-18,27,39],[0,29,36],[15,30,33]],.8,12);
   caixa(luva,linha,24*s,-56,-2,11,47,65);
   caixa(luva,teal,30*s,-44,-2,4,8,38);
   for(let j=0;j<4;j++){
    const z=-34+j*20,h=[-151,-143,-134,-123][j],k=j===0?9:29;
    const x=-s*k;
    cordao(luva,carvao,10,[[0,-81,z],[-2*s,-103,z-1],[x*.53,h+9,z-2],[x,h,z-4]],8);
    esfera(luva,preto,x,h,z-4,10,10,10,8,5);
    esfera(luva,0x425565,s*17,-81,z,9,11,10,8,4)
   }
   cordao(luva,chumbo,13,[[-9*s,-27,-31],[-16*s,-59,-51],[-24*s,-83,-49]],8);
   esfera(luva,preto,-24*s,-83,-49,13,13,13);
  }
  cubo.dispose();
  const g=new T.BufferGeometry();
  g.setAttribute('position',new T.Float32BufferAttribute(pontos,3));
  g.setAttribute('color',new T.Float32BufferAttribute(cores,3));
  g.setAttribute('skinIndex',new T.Uint16BufferAttribute(ids,4));
  g.setAttribute('skinWeight',new T.Float32BufferAttribute(pesos,4));
  g.setIndex(triangulos);g.computeVertexNormals();
  const material=new T.MeshPhongMaterial({vertexColors:true,shininess:25,specular:0x242527});
  const pessoa=new T.SkinnedMesh(g,material);
  pessoa.name='Uniforme e anatomia';pessoa.frustumCulled=false;
  pessoa.add(bacia);pessoa.bind(new T.Skeleton(ossos));raiz.add(pessoa);
  pessoa.castShadow=pessoa.receiveShadow=true;
  // Insígnias curvas em atlas único. Frente e costas acompanham a roupa.
  const canvas=document.createElement('canvas');canvas.width=1024;canvas.height=768;
  const c=canvas.getContext('2d');c.textAlign='center';c.textBaseline='middle';
  c.fillStyle='#d8f6e7';c.fillRect(0,0,1024,768);
  c.fillStyle='#0a2837';c.fillRect(9,9,1006,397);c.fillRect(9,433,1006,325);
  function texto(nome,y,tamanho,cor,largura){
   c.fillStyle=cor;c.font='900 '+tamanho+'px "Arial Black",Arial';c.fillText(nome,512,y,largura)
  }
  texto('MANUTENÇÃO',147,151,'#ffffff',950);texto('COSTA CLARA',319,110,'#90f3e3',828);
  texto('RAQUEL NOBRE',545,139,'#ffffff',954);texto('ENGENHARIA',678,95,'#8af4df',851);
  const mapa=new T.CanvasTexture(canvas);mapa.colorSpace=T.SRGBColorSpace;mapa.anisotropy=4;
  const etiquetas=new T.BufferGeometry(),pos=[],uv=[],idx=[];
  function nome(x,y,w,h,s,a,b){
   const base=pos.length/3;
   for(let i=0;i<=5;i++)for(let j=0;j<=14;j++){
    const u=j/14,t=i/5;
    const ponto=tecido(x+s*(u-.5)*w,y+(t-.5)*h,s,9);
    pos.push(...ponto.map(k=>k/1000));uv.push(.002+.996*u,1-entre(b,a,t)/768);
    const m=base+i*15+j;
    if(j&&i)idx.push(m-16,m-15,m-1,m-15,m,m-1)
   }
  }
  nome(0,310,290,116,1,2,413);nome(-95,310,109,42,-1,426,765);
  etiquetas.setAttribute('position',new T.Float32BufferAttribute(pos,3));
  etiquetas.setAttribute('uv',new T.Float32BufferAttribute(uv,2));
  etiquetas.setIndex(idx);etiquetas.computeVertexNormals();
  const chapa=new T.Mesh(etiquetas,new T.MeshPhongMaterial({map:mapa,emissive:0x666666,emissiveMap:mapa,shininess:8}));
  chapa.name='Insígnias';tronco.add(chapa);
  // O trecho em apoio compensa o deslocamento da raiz. A ponta ou o
  // calcanhar vira pivô quando a sola rola. O joelho é resolvido por dois elos.
  let anterior=0,passos=0;
  function pe(u,peso,corrida,passada,repouso){
   const contato=min(.596-.312*corrida,(737+110*corrida)/passada);
   const alcance=passada*contato*.5;
   const a=u/contato,r=sat((u-contato)/(1-contato)),ar=sin(PI*r);
   const z=u<=contato?(2*a-1)*alcance:entre(alcance,-alcance,S(r))+(71+86*corrida)*sin(tau*r);
   const inicio=.176-.108*corrida,fim=-.385-.36*corrida;
   const ang=peso*(u<=contato?inicio*(1-S(a/.24))+fim*S((a-.63)/.37):
    entre(fim,inicio,S(r))-(.13+.43*corrida)*ar);
   const apoio=ang<0?-185.5:79.1;
   const dz=peso*z+88*sin(ang)+apoio*(1-cos(ang))+repouso;
   const y=88*cos(ang)+apoio*sin(ang)+peso*(72+157*corrida)*(1+.39*cos(PI*r))*ar;
   const limite=y+sqrt(max(0,842*842-dz*dz));
   return {dz,y,ang,limite}
  }
  function atualizar(t,{distancia=0,velocidade=0,gesto=0,lanterna=false,reduzido=false}={}){
   const tempo=reduzido?0:t,g=S(gesto),resp=(1-g)*sin(2.41*tempo);
   const corrida=S((velocidade-1.83)/1.94),peso=S(velocidade/.96)*(1-g);
   const passada=570+min(2630,velocidade*488);
   if(distancia<anterior)passos=0;
   passos=(passos+max(0,distancia-anterior)*1000/passada)%1;anterior=distancia;
   const ciclo=passos*tau,ondula=reduzido?0:1;
   const h=922+peso*(-29-29*corrida-(14+14*corrida)*cos(2*ciclo-.9*corrida))-5*g;
   const parado=(1-peso)*(1-g);
   const posicoes=[pe(passos,peso,corrida,passada,-37*parado),pe((passos+.5)%1,peso,corrida,passada,37*parado)];
   const altura=min(h,posicoes[0].limite,posicoes[1].limite);
   bacia.position.y=altura*.001;
   const balanco=peso*(1-.4*corrida)*sin(ciclo);
   tronco.rotation.set(-.028-.163*corrida*peso-.177*g+.009*resp,
    (.108*peso*cos(ciclo)+.018*(1-g)*sin(.79*tempo))*ondula-.032*g+.034*parado,
    .032*balanco*ondula+.008*resp+.015*parado);
   rosto.rotation.set(.028+.117*corrida*peso+.022*sin(tempo*1.32)-.168*g,
    -.81*tronco.rotation.y+.088*sin(tempo*.84)-.015*g,-.67*tronco.rotation.z+.017*sin(tempo*.91));
   olhos.scale.y=1-(reduzido?0:.963*gauss(((tempo+.82)%4.03-1.38)/.057));
   led.material.color.set(lanterna?0xe5ffff:0x7b949f);
   for(let i=0;i<2;i++){
    const {s,coxa,canela,bota,braco,manga,luva}=lados[i],{dz,y,ang}=posicoes[i];
    const d=Math.hypot(dz,altura-y);
    const a=atan2(-dz,altura-y)+acos(min(1,(430*430+d*d-414*414)/(860*d)));
    const b=-acos(max(-1,min(1,(d*d-430*430-414*414)/(860*414))));
    coxa.rotation.x=a;canela.rotation.x=b;bota.rotation.x=ang-a-b;
    const acao=i===0?g:0,ritmo=s*cos(ciclo-.07)*peso;
    // No fim do gesto o indicador toca o botão laranja, sobre o estrado de 8 mm.
    braco.rotation.set(entre(-.12-.31*corrida+.016*resp+ritmo*(.405+.327*corrida)-parado*(.081+s*.047),.84264,acao),
     entre(-s*.031,-.23537,acao),s*entre(.147+.026*corrida-.036*parado,.095,acao),'ZXY');
    manga.rotation.x=entre(.281+.96*corrida+.117*ritmo+parado*(.153+s*.117),.75456,acao);
    manga.rotation.z=s*(.016+.045*parado+.018*corrida)*(1-acao);
    luva.rotation.set(entre(.025,-.0372,acao),s*(.13+.24*parado)*(1-acao),-.06*s*(1-acao))
   }
  }
  atualizar(0);
  return {raiz,atualizar,lente}
 }
 return {criar}
})();
