'use strict';
// Táxi 197 · anfitriã de campo e sinalização portátil de Costa Clara.
// Medidas internas em mm. O conjunto ocupa o acostamento em metros, de frente para +Z.
const chegada40=(()=>{
 const {PI,cos,sin,sqrt,abs,exp,min,max,pow,sign}=Math,L=[-1,1],tau=PI*2;
 const v=(...p)=>new T.Vector3(...p),entre=(a,b,k)=>a+(b-a)*k;
 const sat=x=>min(1,max(0,x)),S=x=>sat(x)**2*(3-2*sat(x));
 const gauss=(x,y=0)=>exp(-x*x-y*y);
 const aco=0x99b0b5,chumbo=0x354650,carvao=0x17262c,preto=0x0b111c,
  azul=0x21455c,indigo=0x172e42,linha=0x44748c,teal=0x11c9bc,petroleo=0x007e80,
  chama=0xfc5e16,laranja=0xff8729,ferrugem=0xaf3511,ouro=0xffbd29,
  lima=0xd5ff54,prata=0xe1f0e8,neve=0xfff9e5,pele=0xb46a46,cabelo=0x261315;
 function criar(){
  const raiz=new T.Group();raiz.name='Táxi 197 · Recepção';
  function grupo(pai,nome,x=0,y=0,z=0){
   const g=new T.Group();g.name=nome;g.position.set(x,y,z);pai.add(g);return g
  }
  const local=grupo(raiz,'Acostamento');local.scale.setScalar(.001);
  const pessoa=grupo(local,'Engenheira de campo'),posto=grupo(local,'Ponto de vistoria',-1080);
  const paleta=new Map(),lotes=new Map(),coord=v();
  function cor(c){
   if(c.isColor)return c;
   if(!paleta.has(c))paleta.set(c,new T.Color(c));
   return paleta.get(c)
  }
  const tom=(c,k)=>cor(c).clone().multiplyScalar(k);
  function dados(b){
   if(!lotes.has(b))lotes.set(b,{pontos:[],cores:[],triangulos:[]});
   return lotes.get(b)
  }
  function ponto(b,x,y,z,c){
   const {pontos,cores}=dados(b),t=cor(c);
   pontos.push(x,y,z);cores.push(t.r,t.g,t.b)
  }
  function superficie(b,c,n,k,fn,inverter=false,anel=false){
   const {pontos,triangulos}=dados(b),base=pontos.length/3,w=anel?n:n+1;
   for(let i=0;i<=k;i++)for(let j=0;j<w;j++){
    const [x,y,z,t=c]=fn(j/n,i/k);
    ponto(b,x,y,z,t);
    if(!i||j===n)continue;
    const l=base+(i-1)*w+j,r=base+(i-1)*w+(j+1)%w;
    if(inverter)triangulos.push(l,l+w,r,r,l+w,r+w);
    else triangulos.push(l,r,l+w,r,r+w,l+w)
   }
  }
  // Cada seção contém altura, semieixos, centro, tonalidade.
  function perfil(b,c,aneis,p=1,n=14){
   const f=q=>sign(q)*pow(abs(q),p);
   superficie(b,c,n,aneis.length-1,(u,t)=>{
    const [y,w,d,x=0,z=0,a=1]=aneis[Math.round(t*(aneis.length-1))];
    return [x+w*f(sin(tau*u)),y,z+d*f(cos(tau*u)),a===1?c:tom(c,a)]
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
   const {pontos,triangulos}=dados(b),base=pontos.length/3,a=g.attributes.position;rot.set(rx,ry,rz);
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

  const quadril=grupo(pessoa,'Quadril',0,928),tronco=grupo(quadril,'Colete',0,57),
   cabeca=grupo(tronco,'Cabeça',0,640,11),rosto=grupo(cabeca,'Rosto'),olhos=grupo(rosto,'Olhos');
  rosto.rotation.y=PI;
  // Técnicas de modelagem facial de Raquel, com feições próprias e sorriso aberto.
  const sec=[[-108,8,77,69],[-104,26,93,34],[-98,41,96,3],[-84,55,96,-37],
   [-64,62,98,-64],[-40,71,95,-86],[-23,77,93,-97],[-5,77,93,-103],
   [12,78,96,-106],[35,79,94,-106],[59,79,90,-104],[83,71,80,-92]];
  function face(x,y,a=amostra(sec,y)){
   const q=abs(x),orb=-6.1*gauss((q-32)/19,y/10)+3.1*gauss((q-33)/24,(y-15)/10),
    maca=8*gauss((q-45)/20,(y+22)/16)-3.2*gauss((q-53)/19,(y+48)/20),
    nariz=9*gauss(x/13,(y+16)/29)+14*gauss(x/15,(y+35)/10)+10*gauss((q-14)/8,(y+40)/6),
    boca=4*gauss(x/25,(y+62)/17)-3.1*gauss(x/21,(y+79)/6),
    l=max(0,a[3]+4);
   return -l-(a[2]+orb+maca+nariz+boca-l)*sqrt(max(0,1-(x/a[1])**2))
  }
  superficie(rosto,pele,50,44,(u,t)=>{
   const y=entre(-108,83,t),a=amostra(sec,y),x=a[1]*sin((u-.5)*PI),q=abs(x);
   const sombra=.29*gauss((q-33)/22,(y-6)/14)+.34*gauss(x/19,(y+45)/5)+.18*gauss(x/27,(y+81)/8)
      +.22*gauss((q-14)/6,(y+29)/13)+.17*gauss((q-27)/6,(y+61)/9)+.13*gauss((q-18)/3,(y+40)/4)
      +.32*S((y-9)/38)+.19*S((q-58)/20);
   const rubor=gauss((q-44)/18,(y+22)/17)+.44*gauss(x/14,(y+36)/10);
   const c=tom(pele,1.07-sombra);
   c.r*=1+.15*rubor;c.g*=1-.21*rubor;c.b*=1-.11*rubor;
   return [x,y,face(x,y,a),c]
  },true);
  superficie(rosto,pele,16,24,(u,t)=>{
   const y=entre(-108,83,t),a=amostra(sec,y),h=PI*(u-.5),l=max(0,a[3]+4);
   return [a[1]*sin(h),y,-l+(l-a[3])*cos(h)]
  });
  for(const s of L){
   const f=u=>pow(max(.001,sin(PI*u)),.78);
   function linhaOlho(u,t){
    const x=s*(15+33*u),y=-1.5+4*u+f(u)*entre(-5.7,7.7-1.3*u,t);
    return [x,y,face(x,y)-1.2-f(u)*(1+8.6*t*(1-t))]
   }
   superficie(olhos,neve,20,6,(u,t)=>{
    const a=linhaOlho(u,t);a.push(tom(0xffe9d7,1-.42*t**3-.2*(1-f(u))));return a
   },s>0);
   for(const [r,c,k] of [[6.9,0x311b20,.46],[5.7,0x955930,.78],[3.52,0x0c0912,1.11]]){
    superficie(olhos,c,16,4,(u,t)=>{
     const d=(2*u-1)*.998,a=sqrt(1-d*d)*r,j=(16.27+d*r)/33;
     const b=linhaOlho(j,0)[1],h=linhaOlho(j,1)[1],y=entre(max(b,.46-a),min(h,.46+a),t);
     const p=linhaOlho(j,(y-b)/(h-b));p[2]-=k;p.push(tom(c,1.46-.93*t));return p
    },s>0)
   }
   for(const [dx,y,r] of [[2.2,2.6,1.38],[-1.45,-1.09,.53]]){
    const x=s*31.27+dx;esfera(olhos,0xfffded,x,y,face(x,y)-5.34,r,r,.51,7,4)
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
    const x=s*(13+45*u),y=17+7.9*sin(PI*u*.99)-1.2*u+.45*s+(t-.43)*(.86+6.15*(1-u**2)*sat(7*u));
    return [x,y,face(x,y)-1.14,tom(0x30191b,.63+1.36*t+.2*sin(47*u))]
   },s>0);
   for(let j=0;j<5;j++){
    const p=linhaOlho(.69+.069*j,1);
    cordao(olhos,0x311516,.47,[[p[0],p[1],p[2]-.6],[p[0]+3.4*s,p[1]+3.6-j*.23,p[2]-2]],4)
   }
   esfera(rosto,0x562620,s*11,-42,face(11,-42)-.34,4.12,1.46,1.68);
   for(const [x,y,r] of [[44,-25,.98],[49,-24,.74],[34,-22,.59],[40,-19,.58]]){
    const z=y+s*(x%4);
    esfera(rosto,0x70372a,s*x,z,face(x,z)-.1,r,r,.53,6,3)
   }
   esfera(rosto,pele,s*76,-17,1,13,28,14)
  }
  for(let j=0;j<4;j++)superficie(rosto,pele,28,4,(u,t)=>{
   const q=2*u-1,x=29.8*q,a=1.011-q*q,b=-64+8.7*q*q+.57*q;
   const y=b+[entre(-3.9,4,t)*a,(4+t*(5+1.65*gauss((abs(x)-7)/4)))*a,-(3.9+(1-t)*7.3)*a,entre(-1.25+3*q*q,3.4,t)*a][j];
   const c=tom([0x491c23,0x953332,0xc6504c,0xffe8d4][j],1.05-.48*q*q+.18*sin(t*PI));
   return [x,y,face(x,y)-.9-a*(2.44+(j===3?.61:j?3.8*sin(PI*t):0)),c]
  },true);
  // Coque crespo com cachos assimétricos, mechas puxadas e brincos de pressão.
  esfera(rosto,cabelo,0,16,64,85,104,63,20,11);
  function raizFio(a,t){
   const b=(1-cos(a))/2,h=61+14*sin(a*2+.46)-143*b-33*gauss((abs(a)-1.16)/.35),
    ar=entre(Math.asin((h-7)/124),PI/2,t),f=(1+.012*cos(a*25+2*t))*cos(ar);
   return [-93*sin(a)*f,7+124*sin(ar),9-122*cos(a)*f]
  }
  superficie(rosto,cabelo,44,10,(u,t)=>{
   const a=tau*(u-.5);return [...raizFio(a,t),tom(cabelo,1+.28*sin(33*a-2*t)+.4*t)]
  },false,true);
  for(let i=0;i<21;i++){
   const a=(i-10)*.206;
   cordao(rosto,i%3?0x311819:0x40201a,2.8,serie(9,t=>raizFio(a+.42*t,t*.91)),5)
  }
  esfera(rosto,cabelo,0,85,112,62,59,68,14,8);
  for(let j=0;j<16;j++){
   const a=j*2.4,h=1-2*j/16,r=sqrt(1-h*h),x=57*r*sin(a),y=86+h*49,z=117+58*r*cos(a);
   esfera(rosto,[0x321719,0x3a1c18,0x281518][j%3],x,y,z,22,19,21,9,6);
   cordao(rosto,j%2?0x4f2821:0x211115,4.7,serie(9,t=>[x+17*cos(t*8),y+16*sin(t*8),z-18+33*t]),5)
  }
  for(const s of L){
   esfera(rosto,cabelo,s*77,24,7,14,41,34);
   cordao(rosto,0x351919,3.2,serie(13,t=>[s*(73+7*sin(t*12)+5*t),51-116*t,-53+14*t+9*cos(t*11)]));
   esfera(rosto,ouro,s*81,-34,-9,6,6,5);esfera(rosto,neve,s*81,-33,-12,3,3,3)
  }
  // Polo de malha turquesa sob colete de alta visibilidade.
  perfil(tronco,tom(pele,.84),[[410,73,65],[466,58,60,0,1],[518,51,53,0,4],[572,56,57,0,8,.5]]);
  perfil(tronco,petroleo,[[-43,158,114],[36,155,113],[125,139,106],[194,151,114],
   [290,180,130,0,6],[368,184,117],[408,199,96],[436,175,82],[456,99,70],[461,63,63]],1,20);
  perfil(tronco,indigo,[[431,76,77],[465,69,67],[483,71,64],[489,52,50]],1,18);
  perfil(tronco,teal,[[473,72,68],[479,72,67]],1,18);
  const colete=[[-5,173,131],[13,173,129],[49,157,120],[67,160,122],[101,151,118],[135,154,121],
   [178,164,129],[215,174,138],[261,183,147],[304,183,143],[335,184,135],[382,187,119],[414,183,101],
   [435,165,96],[455,121,86],[461,73,75]];
  function tecido(x,y,s,folga=0){
   const [,w,d]=amostra(colete,y);
   return [x,y,s*(d*sqrt(max(.001,1-(x/w)**2))+folga)]
  }
  for(const s of L){
   superficie(tronco,chama,20,colete.length-1,(u,t)=>{
    const [y,w,d]=colete[Math.round(t*(colete.length-1))],a=entre(.025+.69*pow(sat((y-232)/228),1.3),PI,u);
    return [s*w*sin(a),y,d*cos(a),tom(chama,.99-.15*cos(a*9)*sin(y*.047)**2-.1*cos(a))]
   },s<0);
   cordao(tronco,indigo,4.2,serie(21,t=>{
    const y=entre(1,455,t),[,w]=amostra(colete,y);
    return tecido(s*w*sin(.025+.69*pow(sat((y-232)/228),1.3)),y,1,4)
   }));
   for(const k of L)for(const [c,w,f] of [[lima,25,3.7],[prata,17,5.6]]){
    superficie(tronco,c,4,12,(u,t)=>tecido(s*(96+14*t)+w*(u*2-1),entre(160,438,t),k,f),k<0)
   }
   for(const [y,c,h,f] of [[43,ferrugem,42,3],[71,laranja,22,6],[76,ouro,2,8]]){
    superficie(tronco,c,7,2,(u,t)=>tecido((34+96*u)*s,y+h*t+6*u,1,f),s<0)
   }
   cordao(tronco,indigo,4,[[s*64,456,64],[s*35,372,118],[s*7,300,146]]);
   caixa(tronco,teal,s*42,407,104,31,73,9,-.3,s*.17,-s*.4)
  }
  for(const [y,h,c,u] of [[140,59,lima,3],[140,39,prata,4],[99,8,ferrugem,2],[9,14,indigo,2]]){
   perfil(tronco,c,serie(4,t=>{
    const b=y+(t-.5)*h,[,w,d]=amostra(colete,b);return [b,w+u,d+u]
   }),1,24)
  }
  // Crachá, rádio e punhos.
  caixa(tronco,indigo,-4,262,153,87,69,9);caixa(tronco,prata,-4,299,153,25,16,9);
  caixa(tronco,preto,-117,294,123,58,94,27,0,-.57,-.08);
  caixa(tronco,chumbo,-126,296,138,51,83,13,0,-.57,-.08);
  for(let i=0;i<5;i++)caixa(tronco,preto,-131,272+i*6,144,37,3,4,0,-.57,-.08);
  caixa(tronco,teal,-131,317,145,36,14,4,0,-.57,-.08);
  cordao(tronco,preto,4.3,[[-140,320,108],[-145,423,85]]);
  perfil(quadril,indigo,[[-107,57,72],[-81,151,117],[-37,180,127],[26,182,123],[67,165,116]],.87,20);
  perfil(quadril,preto,[[1,184,133],[8,188,135],[52,179,129],[59,174,125]],.88,24);
  caixa(quadril,aco,0,26,135,58,38,13);caixa(quadril,preto,0,26,143,42,22,6);caixa(quadril,ouro,0,26,148,21,6,5);
  const pernas=[];
  for(const s of L){
   const bota=grupo(pessoa,'Bota '+s,s*132,88,s*41),canela=grupo(pessoa,'Perna '+s),
    coxa=grupo(pessoa,'Coxa '+s),joelho=v();
   bota.rotation.y=PI+s*.17;
   pernas.push({s,bota,canela,coxa,joelho});
   // Um vinco em cada lado da dobra e reforço na patela.
   perfil(coxa,azul,[[-447,62,68,0,0,.74],[-424,69,78],[-391,70,84,0,-4],[-372,75,89,0,-3],
    [-353,71,81],[-329,77,93],[-249,84,103],[-148,92,119],[-55,96,123,0,6],[0,91,114,0,2],
    [42,74,86,0,0,.74]],.92);
   perfil(canela,indigo,[[-348,61,71],[-322,64,75],[-305,72,81],[-292,64,76,0,0,.68],[-267,70,76],
    [-212,68,76],[-139,70,84,0,7],[-97,66,78,0,6],[-70,72,83,0],[-53,69,81],
    [-38,77,84,0,-2],[0,71,78,0,1,.78],[39,70,82,0,-2],[63,65,72,0,-1,.75]],.9);
   perfil(canela,chumbo,[[-69,35,22,0,65],[-57,52,28,0,62],[-26,58,32,0,64],
    [33,58,29,0,63],[52,44,27,0,61],[57,36,21,0,59,.8]],.65,14);
   for(let i=-1;i<=1;i++)cordao(canela,indigo,2.6,[[-43,i*19,92],[0,i*19-4,97],[43,i*19,92]],5);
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
  }
  const bracos=L.map(s=>{
   const braco=grupo(tronco,'Braço '+s,s*188,414),
    manga=grupo(tronco,'Antebraço '+s),mao=grupo(manga,s===1?'Apoio':'Aceno',0,241);
   // A manga interna termina sob a bainha. Só a polo recobre o ombro.
   perfil(braco,indigo,[[-311,26,37],[-289,50,54],[-267,52,54],[-256,49,55],[-234,55,59],
    [-217,52,57],[-178,56,64],[-170,54,62],[-158,3,3]]);
   perfil(braco,petroleo,[[-175,54,62],[-174,62,66],[-156,65,69],[-152,63,67],[-136,64,69],
    [-67,65,70],[-34,62,71,-s*3],[-17,57,67,-s*5],[8,48,60,-s*12],[29,35,46,-s*21],[37,16,26,-s*27],[38,2,2,-s*28]]);
   for(const [y,h,c,r] of [[-115,42,lima,0],[-115,24,prata,1],[-158,6,teal,1]])
    perfil(braco,c,[[y-h/2,66+r,71+r],[y+h/2,67+r,72+r]]);
   perfil(manga,indigo,[[-41,3,3],[-33,34,33],[-17,47,49],[0,55,55],[17,54,54],[32,52,51,0,0,.82],
    [48,55,55],[64,54,53],[113,49,49],[126,46,45],[143,49,46],[183,40,44],[203,41,43],[229,34,36]]);
   perfil(manga,preto,[[201,41,41],[206,43,43],[230,39,39],[234,28,28]],.81);
   perfil(manga,teal,[[215,43,43],[221,42,42]],.83);
   return {braco,manga,mao}
  });
  const aceno=bracos[0].mao;
  perfil(aceno,pele,[[-17,31,27],[8,28,23],[43,38,21],[68,42,19],[86,40,18],[96,26,15],[100,3,4]],.81);
  esfera(aceno,tom(pele,1.1),20,50,9,22,36,15);
  for(let j=0;j<4;j++){
   const x=-31+20*j,h=[141,165,174,163][j],k=[-14,-7,3,14][j],d=8+j*.47;
   cordao(aceno,pele,d,[[x,75,0],[x+1,93,0],[x+k*.47,h-32,3],[x+k,h-13,6],[x+k,h,10]],7);
   esfera(aceno,pele,x+k,h,10,d,d,d,8,5)
  }
  cordao(aceno,pele,12,[[24,40,4],[40,55,8],[56,68,13],[71,91,19]],8);
  esfera(aceno,pele,71,91,19,12,13,12);
  // A prancheta e a mão que a segura são solidárias. A presilha prende a folha de inspeção.
  const pasta=grupo(tronco,'Prancheta');
  esfera(pasta,pele,112,-53,-22,39,48,26);
  for(let i=0;i<4;i++){
   const y=-85+i*18;
   cordao(pasta,pele,9.7,[[96,y,-21],[131,y,-14],[128,y,6],[113,y,16],[94,y,15]],7);
   esfera(pasta,pele,94,y,15,10,10,10,8,5)
  }
  cordao(pasta,pele,12,[[108,-33,-30],[117,-3,-20],[100,10,-9],[75,2,-14]]);
  caixa(pasta,carvao,0,0,0,237,310,12);caixa(pasta,teal,0,1,6,228,302,4);
  caixa(pasta,prata,0,136,15,111,31,13);caixa(pasta,chumbo,0,136,22,79,19,7);
  caixa(pasta,aco,0,136,26,70,12,3);caixa(pasta,teal,0,144,26,31,4,5);
  cordao(pasta,indigo,5.6,[[-106,91,17],[-106,-31,17]],8);
  caixa(pasta,ouro,-106,65,24,5,41,3);
  function tela(pai,nome,w,h,x,y,z,resX,resY){
   const canvas=document.createElement('canvas');canvas.width=resX;canvas.height=resY;
   const mapa=new T.CanvasTexture(canvas);mapa.colorSpace=T.SRGBColorSpace;mapa.anisotropy=4;
   const mat=new T.MeshBasicMaterial({map:mapa,toneMapped:false});
   const m=new T.Mesh(new T.PlaneGeometry(w,h),mat);m.position.set(x,y,z);m.name=nome;pai.add(m);
   return {ctx:canvas.getContext('2d'),mapa,mat}
  }
  function faixa(c,t,x,y,n,larg,cor){
   c.font='900 '+n+'px Arial, sans-serif';c.textAlign='center';c.textBaseline='middle';c.fillStyle=cor;
   c.fillText(t,x,y,larg)
  }
  const azulEscuro='#102537',amarelo='#ffbf26',branco='#fff9e7',turquesa='#47f3d8';
  const id=tela(tronco,'Credencial',79,60,-4,262,159,256,192);
  id.ctx.fillStyle=branco;id.ctx.fillRect(0,0,256,192);id.ctx.fillStyle=azulEscuro;id.ctx.fillRect(0,0,256,70);
  faixa(id.ctx,'COSTA CLARA',128,39,33,237,turquesa);
  faixa(id.ctx,'VISTORIA',128,112,46,230,azulEscuro);faixa(id.ctx,'ENGENHARIA',128,161,27,219,azulEscuro);
  const folha=tela(pasta,'Ficha de vistoria',208,267,0,-4,10,512,656);
  const f=folha.ctx;
  f.fillStyle=branco;f.fillRect(0,0,512,656);f.fillStyle=azulEscuro;f.fillRect(18,48,476,135);
  faixa(f,'COSTA CLARA',256,87,55,444,turquesa);faixa(f,'VISTORIA',256,146,43,423,branco);
  for(let i=0;i<4;i++){
   const h=214+85*i;
   f.fillStyle='#88a9ae';f.fillRect(39,h,56,56);f.fillStyle=branco;f.fillRect(44,h+5,46,46);
   f.fillStyle=azulEscuro;f.fillRect(122,h+7,341-i*27,14);
   f.fillStyle='#6e9092';f.fillRect(122,h+35,271-i*32,10);
   if(i<3){
    f.strokeStyle='#078073';f.lineWidth=12;f.beginPath();f.moveTo(47,h+24);f.lineTo(63,h+43);f.lineTo(99,h-2);f.stroke()
   }
  }
  f.fillStyle='#ff892f';f.fillRect(39,568,432,43);
  // Cavalete telescópico com travas, rodízios e caixa de luz.
  const luz=grupo(posto,'Balizas'),placa=tela(posto,'Letreiro',768,992,0,1550,111,768,992);
  function disco(p,c,x,y,z,r,h,n=16){
   const g=new T.CylinderGeometry(r,r,h,n);
   importar(p,c,g,x,y,z,1,1,1,PI/2);g.dispose()
  }
  for(const s of L){
   const x=s*257;
   caixa(posto,indigo,x,110,-31,83,57,577);
   caixa(posto,preto,x,46,216,93,92,83);
   disco(posto,preto,x,52,-328,52,72);disco(posto,aco,x,52,-288,26,20);
   caixa(posto,chumbo,x,103,-319,47,89,41);
   caixa(posto,chumbo,x,524,-15,75,813,96);
   caixa(posto,aco,x,822,-14,53,565,53);
   caixa(posto,carvao,x,914,-14,91,80,104);
   caixa(posto,ouro,x,910,44,33,47,21);
   cordao(posto,aco,16,[[x,606,-11],[x,130,-271]]);
   caixa(posto,teal,x,707,36,77,28,7);
  }
  for(const s of L){
   const x=404*s;
   caixa(posto,indigo,x,1550,-1,56,1048,174);
   caixa(posto,chumbo,x,1550,83,55,972,36);
   caixa(luz,teal,x,1550,103,12,796,9);
   for(const h of [1096,2004])disco(posto,aco,x,h,105,9,10,8)
  }
  caixa(posto,azul,0,1507,-21,824,1071,133);
  caixa(posto,preto,0,1550,76,794,1011,66);
  for(const y of [1023,2077]){
   caixa(posto,indigo,0,y,5,813,74,189);caixa(posto,aco,0,y,91,778,40,24);
   caixa(luz,ouro,0,y,105,680,14,10)
  }
  caixa(posto,indigo,0,532,-21,536,92,69);
  caixa(posto,teal,0,538,22,460,26,18);
  // Analisador de pressão de duas vias na maleta estanque, mangueiras e conexões em latão.
  const kit=grupo(posto,'Kit de aferição',-23,0,285);
  caixa(kit,preto,0,162,0,432,313,218);caixa(kit,chama,0,174,6,436,268,224);
  caixa(kit,carvao,0,173,110,361,231,29);
  caixa(kit,aco,0,121,132,224,39,22);
  cordao(kit,preto,17,[[-83,296,0],[-76,352,0],[0,359,0],[76,352,0],[83,296,0]],8);
  for(const s of L){
   const x=80*s,c=s===1?0xf04328:0x1597ea;
   caixa(kit,carvao,199*s,160,0,56,320,235);caixa(kit,aco,199*s,258,116,29,58,11);
   caixa(kit,aco,x,166,136,15,79,18);
   for(const [r,z,k] of [[67,133,preto],[61,145,c],[54,150,aco],[50,154,neve]])
    disco(kit,k,x,215,z,r,8,24);
   for(let i=-4;i<=4;i++){
    const a=.55*i;caixa(kit,azul,x+39*sin(a),215+39*cos(a),160,4,11,2,0,0,-a)
   }
   caixa(kit,chama,x-9*s,227,162,4,40,4,0,0,s*.64);
   disco(kit,preto,x,215,165,7,8);

   caixa(kit,ouro,x,99,137,21,41,20);
   disco(kit,c,46*s,121,152,22,33,10);disco(kit,aco,46*s,121,172,11,7,8);
   cordao(kit,c,8,[[x,91,136],[99*s,38,139],[153*s,38,121],[154*s,102,103]],7)
  }
  const tecidoMat=new T.MeshPhongMaterial({vertexColors:true,specular:0x171416,shininess:18}),
   metal=new T.MeshPhongMaterial({vertexColors:true,specular:0x627180,shininess:46}),
   led=new T.MeshBasicMaterial({vertexColors:true,toneMapped:false});
  // Preenchimento noturno restrito ao material da anfitriã. A contribuição depende
  // da normal e da cor de cada vértice. Preserva os olhos e os vincos do uniforme.
  const fisionomia=tecidoMat.clone(),uniforme=tecidoMat.clone();
  for(const mat of [tecidoMat,fisionomia,uniforme]){
   mat.onBeforeCompile=programa=>{
    programa.fragmentShader=programa.fragmentShader.replace('#include <emissivemap_fragment>',
     'totalEmissiveRadiance *= diffuseColor.rgb * (0.36 + 0.73 * max(0.0, dot(normal, vec3(-0.48, 0.42, 0.77))));')
   }
  }
  const superiores=new Set([tronco,pasta,...bracos.flatMap(q=>[q.braco,q.manga])]);
  function material(b){
   if(b===luz)return led;
   if(b===posto||b===kit)return metal;
   if(b===rosto||b===olhos||b===aceno)return fisionomia;
   return superiores.has(b)?uniforme:tecidoMat
  }
  for(const [b,{pontos,cores,triangulos}] of lotes){
   const g=new T.BufferGeometry();
   g.setAttribute('position',new T.Float32BufferAttribute(pontos,3));g.setAttribute('color',new T.Float32BufferAttribute(cores,3));
   g.setIndex(triangulos);g.computeVertexNormals();
   const m=new T.Mesh(g,material(b));
   m.name='Malha · '+b.name;m.castShadow=b!==luz;m.receiveShadow=true;b.add(m)
  }
  cubo.dispose();lotes.clear();
  let rotulo='';
  function configurar(indice,nome){
   const n=String(indice+1).padStart(2,'0'),nomePosto=nome.trim().toUpperCase(),chave=n+' '+nomePosto;
   if(chave===rotulo)return;
   rotulo=chave;
   const c=placa.ctx;
   c.fillStyle=azulEscuro;c.fillRect(0,0,768,992);c.fillStyle=amarelo;c.fillRect(0,0,768,224);
   for(let i=0;i<5;i++)for(let j=0;j<3;j++)for(const x of [0,628])if((i+j)%2===0){
    c.fillStyle=azulEscuro;c.fillRect(x+28*i,71+28*j,28,28)
   }
   faixa(c,'TÁXI',384,125,169,430,azulEscuro);
   faixa(c,'VISTORIA',384,301,77,580,turquesa);faixa(c,n,384,510,374,652,branco);
   c.fillStyle=turquesa;c.fillRect(59,675,650,8);
   const palavras=nomePosto.split(' '),meio=palavras.length===2?1:2;
   const linhas=nomePosto.length>11?[palavras.slice(0,meio).join(' '),palavras.slice(meio).join(' ')]:[nomePosto];
   linhas.forEach((linha,j)=>faixa(c,linha,384,linhas.length===2?775+j*116:839,99,709,branco));
   placa.mapa.needsUpdate=true
  }
  configurar(0,'Costa Clara');
  const menosY=v(0,-1,0),maisY=v(0,1,0),vetor=v(),alto=v(),punho=v(),eixo=v(),dobra=v();
  function orientar(b,a,z,comprimento,base=menosY){
   b.position.copy(a);vetor.subVectors(z,a);b.scale.y=vetor.length()/comprimento;
   b.quaternion.setFromUnitVectors(base,vetor.normalize())
  }
  let chamado=false,inicio=-10,fim=-10,ultima=0,noturno;
  function atualizar(t,acenar=false,noite=false){
   if(t<ultima){inicio=fim=t-10;chamado=false}
   ultima=t;
   if(acenar!==chamado){chamado=acenar;if(acenar)inicio=t;else fim=t}
   const d=t-inicio,soltar=chamado?1:1-S((t-fim)/.63),sinal=S(d/.57)*(1-S((d-1.93)/.74))*soltar,
    exibir=S((d-.74)/1.02)*soltar,sorriso=S(d/.43)*soltar,
    respirar=.78*sin(t*2.36)+.22*sin(t*3.17+.38),peso=sin(1.57*sin(.74*t+.34)+.27*sin(1.43*t)),
    antecipa=sin(.65*t+.3),saudar=sin(8.6*(d-.53)+.43*sin(3*d)),
    oscila=saudar*S((d-.33)/.37)*(1-S((d-1.57)/.57))*(1-.26*sat(d*.56));
   quadril.position.set(21*peso,927+2.6*peso*peso,-3+3*antecipa);
   tronco.position.y=57+2.6*respirar;
   tronco.rotation.set(.012+.008*respirar+.036*sorriso,-.047*antecipa+.031*exibir,.034*peso-.043*sinal);
   cabeca.rotation.set(.027+.016*sin(2.15*t)+.073*gauss((d-.43)/.16)+.09*gauss((d-1.7)/.28),
    .077*antecipa+.081*sin(1.11*t)*(1-sorriso),-.053*peso+.093*sinal+.014*sin(1.32*t));
   olhos.scale.y=1-.965*gauss(15*sin(.83*t+.43*sin(1.07*t)+.94));
   // Os pés ficam plantados. O quadril oscila e cada joelho acompanha o seu lado.
   for(const {s,bota,canela,coxa,joelho} of pernas){
    alto.copy(quadril.position);alto.x+=95*s;
    joelho.set(119*s+12*peso,500+2*peso*s,23+24*s-19*s*peso);
    orientar(coxa,alto,joelho,429);orientar(canela,joelho,bota.position,412)
   }
   const a=bracos[0],b=bracos[1],x=-56-190*sinal,z=10+15*sinal+3*respirar-19*sin(PI*sinal);
   alto.set(-188,414,0);a.manga.position.set(-188+x,414-sqrt(291*291-x*x-z*z),z);
   orientar(a.braco,alto,a.manga.position,291);
   // O punho atrasa um pouco em relação ao antebraço. A amplitude cai antes de recolher.
   a.manga.rotation.set(entre(2.91+.021*respirar,.2+.06*oscila,sinal),0,
    entre(-.105-.028*antecipa,-.044+.239*oscila,sinal),'ZXY');
   aceno.rotation.set(-.053*sinal,1.42*(1-sinal),sinal*.29*sin(8.6*(d-.62)+.43*sin(3*d))*S((d-.32)/.39)*(1-S((d-1.46)/.6)));
   pasta.position.set(115-64*exibir,139+179*exibir+3*respirar,229+41*exibir);
   pasta.rotation.set(-.215+.157*exibir,.23-.14*exibir,-.15+.195*exibir+.019*respirar);
   punho.set(119,-67,-32).applyQuaternion(pasta.quaternion).add(pasta.position);
   // Cinemática inversa de dois segmentos no braço que apresenta a prancheta.
   alto.set(188,414,0);eixo.subVectors(punho,alto);const alcance=eixo.length();
   const centro=(291*291-241*241+alcance*alcance)/(2*alcance);
   eixo.normalize();dobra.set(.46,-1,-.46);dobra.addScaledVector(eixo,-dobra.dot(eixo)).normalize();
   b.manga.position.copy(alto).addScaledVector(eixo,centro).addScaledVector(dobra,sqrt(max(0,291*291-centro*centro)));
   orientar(b.braco,alto,b.manga.position,291);orientar(b.manga,b.manga.position,punho,241,maisY);
   if(noite!==noturno){
    noturno=noite;
    const intensidade=noite?1:0;
    fisionomia.emissive.setRGB(.36,.30,.25).multiplyScalar(intensidade);
    uniforme.emissive.setRGB(.24,.22,.20).multiplyScalar(intensidade);
    tecidoMat.emissive.setRGB(.10,.10,.11).multiplyScalar(intensidade);
    metal.emissive.setHex(noite?0x0a1216:0x000000);
    placa.mat.color.setScalar(noite?.93:1);folha.mat.color.setScalar(noite?.55:.93)
   }
  }
  atualizar(0);
  return {raiz,configurar,atualizar}
 }
 return {criar}
})();
