'use strict';
// Trio de forró original de Costa Clara. Instrumentos e intérpretes formam uma peça
// de palco em metros. As seções e os pontos de articulação são modelados em mm.
const trio41=(()=>{
 const {PI,cos,sin,sqrt,abs,exp,min,max,pow,sign}=Math,L=[-1,1],tau=PI*2;
 const v=(...p)=>new T.Vector3(...p),entre=(a,b,k)=>a+(b-a)*k;
 const sat=x=>min(1,max(0,x)),S=x=>sat(x)**2*(3-2*sat(x));
 const gauss=(x,y=0)=>exp(-x*x-y*y);
 const aco=0x9db0bb,carvao=0x171b2b,preto=0x0a0c13,indigo=0x162942,jeans=0x2a4665,
  verde=0x00a384,azul=0x1686c6,teal=0x31ebd6,ouro=0xffbe42,ambar=0xf59321,palha=0xe7b469,
  couro=0x8e421e,cafe=0x44231e,vinho=0x76142e,coral=0xf73835,rosa=0xff6462,prata=0xe3f3fa,neve=0xfff4d6;
 function criar(){
  const raiz=new T.Group();raiz.name='Trio de Costa Clara';
  function grupo(pai,nome,x=0,y=0,z=0){
   const g=new T.Group();g.name=nome;g.position.set(x,y,z);pai.add(g);return g
  }
  const local=grupo(raiz,'Palco');local.scale.setScalar(.001);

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


  const polido=new Set(),quente=new Set();
  function brilho(g){polido.add(g);return g}
  function disco(p,c,x,y,z,r,h,n=16){
   const g=new T.CylinderGeometry(r,r,h,n);
   importar(p,c,g,x,y,z,1,1,1,PI/2);g.dispose()
  }
  function estrela(p,c,x,y,z,r,n=5){
   superficie(p,c,n*2,1,(u,t)=>{
    const a=tau*u,f=t?.3:r*(Math.round(u*2*n)%2?.49:1);
    return [x+f*sin(a),y+f*cos(a),z+t*r*.2]
   },true,true)
  }
  function musico(i){
   const grave=i===0,fole=i===1,agudo=i===2,pele=[0x9e5339,0xd48b5e,0x84402d][i],
    cabelo=[0x24151b,0x512520,0x1b1016][i],camisa=[ouro,coral,azul][i],detalhe=[verde,ouro,ouro][i],
    pessoa=grupo(local,['Zabumbeiro','Sanfoneira','Triangulista'][i],(i-1)*2000,0,fole?85:0);
   pessoa.scale.set(grave?1.11:1,grave?1.05:agudo?.963:1,grave?1.05:1);
   const quadril=grupo(pessoa,'Quadril',0,928),tronco=grupo(quadril,'Tronco',0,57),
    cabeca=grupo(tronco,'Cabeça',0,640,11),rosto=grupo(cabeca,'Rosto'),olhos=grupo(rosto,'Olhos');
   rosto.rotation.y=PI;quente.add(rosto);quente.add(olhos);
   rosto.scale.set(grave?1.105:agudo?1.064:.995,agudo?1.01:1,1);
   // O contorno da face, o nariz e a expressão variam entre os músicos.
   const sec=[[-108,grave?22:8,77,69],[-104,grave?40:26,93,34],[-98,grave?52:41,96,3],[-84,grave?61:55,96,-37],
    [-64,62,98,-64],[-40,71,95,-86],[-23,77,93,-97],[-5,77,93,-103],
    [12,78,96,-106],[35,79,94,-106],[59,79,90,-104],[83,71,80,-92]];
   function face(x,y,a=amostra(sec,y)){
    const q=abs(x),orb=-6.1*gauss((q-32)/19,y/10)+3.1*gauss((q-33)/24,(y-15)/10),
     maca=8*gauss((q-45)/20,(y+22)/16)-3.2*gauss((q-53)/19,(y+48)/20),
     nariz=(grave?11:8)*gauss(x/(agudo?17:13),(y+16)/29)+(fole?13:16)*gauss(x/16,(y+35)/10)+10*gauss((q-14)/8,(y+40)/6),
     boca=4*gauss(x/25,(y+62)/17)-3.1*gauss(x/21,(y+79)/6),
     l=max(0,a[3]+4);
    return -l-(a[2]+orb+maca+nariz+boca-l)*sqrt(max(0,1-(x/a[1])**2))
   }
   superficie(rosto,pele,42,36,(u,t)=>{
    const y=entre(-108,83,t),a=amostra(sec,y),x=a[1]*sin((u-.5)*PI),q=abs(x);
    const sombra=.29*gauss((q-33)/22,(y-6)/14)+.34*gauss(x/19,(y+45)/5)+.18*gauss(x/27,(y+81)/8)
       +.22*gauss((q-14)/6,(y+29)/13)+.17*gauss((q-27)/6,(y+61)/9)+.13*gauss((q-18)/3,(y+40)/4)
       +.32*S((y-9)/38)+.19*S((q-58)/20);
    const rubor=gauss((q-44)/18,(y+22)/17)+.44*gauss(x/14,(y+36)/10);
    const c=tom(pele,1.07-sombra);
    c.r*=1+.15*rubor;c.g*=1-.21*rubor;c.b*=1-.11*rubor;
    return [x,y,face(x,y,a),c]
   },true);
   superficie(rosto,pele,16,18,(u,t)=>{
    const y=entre(-108,83,t),a=amostra(sec,y),h=PI*(u-.5),l=max(0,a[3]+4);
    return [a[1]*sin(h),y,-l+(l-a[3])*cos(h)]
   });
   for(const s of L){
    const f=u=>pow(max(.001,sin(PI*u)),.78);
    function linhaOlho(u,t){
     const x=s*(15+33*u),y=-1.5+4*u+f(u)*entre(grave?-4.9:-5.7,grave?6.5:7.7-1.3*u,t);
     return [x,y,face(x,y)-1.2-f(u)*(1+8.6*t*(1-t))]
    }
    superficie(olhos,neve,20,6,(u,t)=>{
     const a=linhaOlho(u,t);a.push(tom(0xffe9d7,1-.42*t**3-.2*(1-f(u))));return a
    },s>0);
    for(const [r,c,k] of [[6.9,0x311b20,.46],[5.7,agudo?0x6d3420:0x955930,.78],[3.52,0x0c0912,1.11]]){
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
     const x=s*(13+45*u),y=17+7.9*sin(PI*u*.99)-1.2*u+.45*s+(t-.43)*(1.43+(grave?9.15:5.26)*(1-u**2)*sat(7*u));
     return [x,y,face(x,y)-1.14,tom(0x30191b,.63+1.36*t+.2*sin(47*u))]
    },s>0);
    for(let j=0;j<(grave?0:4);j++){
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
    const q=2*u-1,x=(grave?28:agudo?32:30)*q,a=1.011-q*q,b=-64+(grave?6.4:9.1)*q*q+.57*q;
    const y=b+[entre(-3.9,4,t)*a,(4+t*(5+1.65*gauss((abs(x)-7)/4)))*a,-(3.9+(1-t)*7.3)*a,entre(-1.25+3*q*q,3.4,t)*a][j];
    const c=tom([0x491c23,grave?0x75302a:0xa32b37,grave?0x9a4739:0xcf3d47,0xffe8d4][j],1.05-.48*q*q+.18*sin(t*PI));
    return [x,y,face(x,y)-.9-a*(2.44+(j===3?.61:j?3.8*sin(PI*t):0)),c]
   },true);
 
   // Chapéu de palha trançada, chapéu de couro com aba rebatida e flores de tecido.
   esfera(rosto,cabelo,0,8,49,85,102,77,18,10);
   for(const s of L){
    esfera(rosto,cabelo,s*77,24,4,14,41,43);
    if(!grave){
     esfera(rosto,ouro,s*80,-34,-11,6,6,5);
     cordao(rosto,ouro,2.4,serie(12,t=>[s*(83+13*sin(tau*t)),-49+17*cos(tau*t),-11]),5)
    }
   }
   if(grave){
    for(const s of L){
     cordao(rosto,cabelo,4.5,[[2*s,-51,-106],[15*s,-52,-104],[31*s,-57,-94],[39*s,-69,-84]]);
     cordao(rosto,cabelo,8.5,[[73*s,14,-26],[69*s,-36,-41],[59*s,-69,-59],[41*s,-90,-74],[15*s,-103,-85]])
    }
    esfera(rosto,cabelo,0,-99,-81,33,15,13,14,6);
    perfil(cabeca,palha,[[30,91,103],[47,106,124],[94,103,119],[133,95,110],[151,78,91],[158,38,53],[149,.1,.1]],.9,26);
    perfil(cabeca,cafe,[[53,107,125],[80,106,124]],.91,26);
    perfil(cabeca,verde,[[57,108,126],[65,108,126]],.9,26);
    for(let j=0;j<5;j++)perfil(cabeca,0xd29c4f,[[86+j*9,106-j*1.6,123-j*1.6],[89+j*9,106-j*1.6,123-j*1.6]],.93,26);
    for(const s of L)superficie(cabeca,palha,34,5,(u,t)=>{
     const a=tau*u,f=sin(a);
     return [f*entre(94,173,t),46+4*s+t*(26*f*f-14)+3*sin(32*a)*t*t,cos(a)*entre(99,175,t),tom(palha,1-.16*sin(t*23)-.21*t)]
    },s===1,true);
    cordao(cabeca,couro,5,serie(35,t=>[173*sin(tau*t),32+26*sin(tau*t)**2,175*cos(tau*t)]));
    estrela(cabeca,ouro,0,69,127,12)
   }else if(fole){
    for(const s of L)for(let j=0;j<6;j++){
     const x=s*(64+3*j),z=88-j*22;
     cordao(cabeca,j%2?cabelo:0x692e1e,11,serie(11,t=>[x+7*sin(13*t+j),90-t*(228+12*j),z-34*t+7*cos(11*t)]))
    }
    esfera(cabeca,cabelo,0,-70,-86,83,127,45,14,7);
    perfil(cabeca,couro,[[25,93,108],[45,109,123],[90,106,115],[129,87,89],[144,59,64],[153,1,1]],1,30);
    for(const s of L){
     const pano=(u,t)=>{
      const q=2*u-1,f=sqrt(max(.001,1-q*q));
      return [151*q,39+5*q*q+125*t*f,s*(138+4*t-44*q*q)]
     };
     for(const lado of L)superficie(cabeca,couro,32,5,(u,t)=>{
      const a=pano(u,t);a[2]+=lado*3;return [...a,tom(couro,.68+.31*t+.2*sin(PI*t))]
     },lado<0);
     cordao(cabeca,ouro,4.2,serie(32,t=>pano(t,1)));
     cordao(cabeca,cafe,4.8,serie(30,t=>pano(t,0)))
    }
    for(let j=-2;j<=2;j++){
     const x=51*j,z=146-x*x*.00187;
     estrela(cabeca,ouro,x,92-6*abs(j),z,25-4*abs(j),6);
     disco(cabeca,neve,x,92-6*abs(j),z+4,5,5,8)
    }
    for(const s of L){
     cordao(cabeca,couro,3.2,[[144*s,43,92],[135*s,-27,74],[128*s,-72,64]]);
     esfera(cabeca,ouro,s*128,-72,64,8,9,8);
     cordao(cabeca,coral,6,[[128*s,-82,64],[127*s,-113,67]])
    }
   }else{
    esfera(cabeca,cabelo,0,58,-27,126,114,103,17,9);
    for(let j=0;j<42;j++){
     const a=j*2.4,h=1-2*j/42,r=sqrt(1-h*h),x=121*r*sin(a),y=39+h*115,z=-54+101*r*cos(a);
     if(z>0&&y<68&&abs(x)<91)continue;
     esfera(cabeca,[0x341b17,0x281314,0x231518][j%3],x,y,z,37,39,36,9,6)
    }
    perfil(cabeca,ouro,[[48,111,129,0,-16],[67,115,131,0,-17],[88,111,131,0,-19]],1,26);
    perfil(cabeca,coral,[[64,117,134,0,-17],[71,116,134,0,-17]],1,26);
    for(const [x,y,r,c] of [[94,57,23,coral],[66,102,21,ouro],[123,104,15,rosa]]){
     for(let k=0;k<7;k++)esfera(cabeca,c,x+r*cos(tau*k/7),y+r*sin(tau*k/7),84,r*.64,r*.64,10,8,4);
     esfera(cabeca,neve,x,y,94,r*.75,r*.75,13,9,5)
    }
   }
   // Modelagem em seções da camisa, faixa, lenço, cintos e bainhas.
   perfil(tronco,tom(pele,.85),[[402,73,67],[462,58,60,0,1],[518,51,53,0,4],[572,56,57,0,8,.49]]);
   perfil(tronco,camisa,[[-45,164,126],[3,172,129],[24,162,127],[39,165,126],[83,150,114],[130,grave?162:142,110],
    [166,159,123],[208,166,123],[259,184,141,0,4],[305,187,138,0,4],[348,186,128],[403,196,108],[433,183,93],
    [451,123,78],[463,71,68],[468,56,53]],1,22);
   perfil(tronco,detalhe,[[424,90,87],[445,78,78],[463,82,79],[473,59,58]],1,20);
   for(const s of L){
    caixa(tronco,neve,s*47,406,108,52,83,12,-.35,s*.21,-s*.39);
    if(!agudo){
     cordao(tronco,cafe,18,[[s*105,449,-38],[s*105,442,72],[s*118,373,122],[s*145,283,139],[s*157,217,175]]);
     cordao(tronco,couro,8,[[s*105,462,3],[s*105,447,85],[s*118,384,132],[s*145,295,151],[s*156,233,181]]);
     caixa(tronco,ouro,s*123,380,133,46,14,11,0,0,s*.32)
    }else{
     cordao(tronco,teal,5,[[s*51,437,94],[s*77,392,128],[s*113,358,116],[s*131,321,107]]);
     for(let j=0;j<3;j++)estrela(tronco,ouro,s*(42+j*33),323-10*j,153-11*j,13,5)
    }
   }
   for(let j=0;j<6;j++)disco(tronco,neve,0,380-38*j,146-(j-2)**2*3,7,8,8);
   perfil(quadril,grave?jeans:indigo,[[-113,49,67],[-84,149,118],[-40,178,125],[31,183,124],[63,166,114]],.89,20);
   perfil(quadril,cafe,[[8,186,134],[58,176,128]],.88,22);
   caixa(quadril,ouro,0,33,137,71,43,14);caixa(quadril,couro,0,33,147,45,28,8);estrela(quadril,ouro,0,33,153,11);
   const saia=agudo?grupo(quadril,'Saia'):null;
   if(saia){
    // A pala de cada camada entra sob o babado acima. As duas fitas seguem as pregas.
    function babado(y,h,w,d,c){
     function molde(u,t,fita=0){
      const a=tau*u,q=cos(12*a+.85*t),r=1.015+.049*q-.24*t+.015*fita;
      const cor=fita===1?ouro:fita===2?teal:c;
      return [w*r*sin(a),y+t*h+q*8,d*r*cos(a),tom(cor,.85+.16*q-.26*t)]
     }
     superficie(saia,c,60,5,molde,false,true);
     for(let k=1;k<=2;k++)superficie(saia,ouro,60,1,(u,t)=>molde(u,k===1?t*.083:.139+t*.046,k),false,true)
    }
    babado(-392,175,294,248,azul);babado(-270,178,268,222,0x087c95);babado(-149,187,236,195,azul);
    perfil(quadril,coral,[[3,191,138],[26,188,134],[61,177,131]],.87,22)
   }
   const pernas=[],bracos=[];
   for(const s of L){
    const bota=grupo(pessoa,'Bota '+s,s*155,88,s*(agudo?61:-48)),canela=grupo(pessoa,'Perna '+s),
     coxa=grupo(pessoa,'Coxa '+s),joelho=v();
    bota.rotation.y=PI+s*.19;
    pernas.push({s,bota,canela,coxa,joelho});
    const calca=agudo?tom(pele,.83):grave?jeans:indigo;
    perfil(coxa,calca,[[-453,44,61],[-424,65,78],[-391,69,77],[-343,75,84],[-283,80,91],[-193,87,109],
     [-91,96,125,0,6],[0,91,115,0,2],[42,71,86,0,0,.74]],.91);
    perfil(canela,calca,[[-306,41,44],[-268,49,56],[-242,55,62],[-212,63,72],[-139,69,79,0,7],[-97,63,75,0,6],
     [-66,63,75,0,1],[-36,67,82,0,-2],[0,69,79,0,1,.91],[36,67,72],[47,48,53]],.98);
    if(!agudo)cordao(coxa,0x637183,2.5,[[91*s,-35,0],[90*s,-148,2],[82*s,-232,6],[72*s,-371,0]],5);
    // Solado com pontos de contato em y = −88 mm relativamente ao tornozelo.
    perfil(bota,preto,[[-87,56,127,0,-54],[-80,61,132,0,-55],[-60,61,132,0,-55],[-52,58,129,0,-54]],.66,20);
    for(let a=0;a<9;a++){
     const z=-174+30.2*a;
     caixa(bota,carvao,0,-83,z,abs(a-4)>3?77:110,10,23)
    }
    perfil(bota,grave?couro:fole?vinho:cafe,[[-62,60,129,0,-54],[-48,60,127,0,-54],[-24,56,122,0,-51],
     [-5,55,93,0,-28],[21,53,74,0,-5],[60,57,70],[84,59,70]],.74);
    perfil(bota,carvao,[[-54,60,62,0,-121],[-33,59,57,0,-121],[-20,53,54,0,-119],[-15,44,43,0,-112]],.73);
    // O cano da bota acompanha a tíbia. O pé e o solado mantêm apoio fixo no palco.
    perfil(canela,couro,[[-382,55,65],[-365,63,74],[-327,64,76],[-262,70,81],[-249,72,82],
     [-240,66,76],[-243,48,52]],.83,20);
    perfil(canela,palha,[[-266,71,82],[-256,73,84]],.83,20);
    perfil(canela,cafe,[[-339,67,79],[-323,67,79]],.83,20);
    perfil(bota,cafe,[[21,54,70],[32,65,77],[54,66,79],[62,63,75]],.83);
    for(let i=0;i<4;i++){
     const h=3+i*11,z=-115+11*i;
     for(const k of L)cordao(bota,0xd09653,2.7,[[-29*k,h-5,z],[0,h,z-4],[29*k,h+6,z+9]],5)
    }
    caixa(bota,ouro,0,57,78,48,13,4);
   }
 
   for(const s of L){
    const braco=grupo(tronco,'Braço '+s,s*189,410),
     manga=grupo(tronco,'Antebraço '+s),mira=grupo(tronco,'Pulso '+s);
    quente.add(manga);
    perfil(braco,pele,[[-313,33,37],[-289,46,48],[-242,51,55],[-211,52,54],[-162,53,56],[-153,50,46]]);
    perfil(braco,camisa,[[-176,49,55],[-175,66,69],[-159,69,71],[-151,61,66],[-131,67,69],
     [-67,70,76],[-34,68,75,-s*3],[-17,61,72,-s*5],[8,54,64,-s*12],[29,36,48,-s*21],[42,16,26,-s*27],[43,2,2,-s*28]]);
    perfil(braco,detalhe,[[-169,69,72],[-155,70,73]]);
    perfil(braco,neve,[[-139,69,71],[-133,70,72]]);
    perfil(manga,pele,[[-41,3,3],[-33,33,32],[-15,45,48],[0,49,51],[27,52,53],[66,51,52],
     [118,45,44],[184,35,34],[222,31,28],[247,31,27],[264,3,3]]);
    perfil(manga,grave?cafe:ouro,[[183,37,36],[190,39,38],[207,37,35],[211,33,32]]);
    perfil(manga,detalhe,[[193,40,39],[201,39,38]]);
    bracos.push({s,braco,manga,mira})
   }
   // Punhos ligados às peças móveis. A cinemática inversa fecha os dois segmentos de cada braço.
   function mao(pai,s,x,y,z,aberta=false){
    const m=grupo(pai,'Mão '+s,x,y,z);
    quente.add(m);
    bracos[s<0?0:1].mao=m;
    const dedos=[];
    if(aberta){
     esfera(m,pele,s*13,1,10,47,44,24,13,8);
     for(let j=0;j<4;j++){
      const b=grupo(m,'Dedo '+s+' '+j,-s*12,30-j*19,10),l=[66,79,72,53][j];
      dedos.push(b);quente.add(b);
      cordao(b,pele,9,[[0,0,1],[-s*l*.43,2-j,3],[-s*l*.76,3-j*2,-2],[-s*l,4-j*3,-17]],7);
      esfera(b,pele,-s*l,4-j*3,-17,9,9,9,8,4);
      esfera(b,fole?vinho:neve,-s*(l-4),4-j*3,-10,6,6,3,7,4)
     }
     cordao(m,pele,12,[[11*s,-21,4],[-5*s,-40,1],[-29*s,-50,-14]]);
     esfera(m,pele,-29*s,-50,-14,12,12,12)
    }else{
     esfera(m,pele,13*s,0,0,43,45,34,12,7);
     for(let j=0;j<4;j++){
      const y=26-j*17;
      cordao(m,pele,10,[[13*s,y,-21],[-18*s,y,-19],[-26*s,y,7],[-16*s,y,24],[6*s,y,29]],7)
     }
     cordao(m,pele,12,[[21*s,25,1],[13*s,14,27],[-6*s,-8,32]]);
     esfera(m,pele,-6*s,-8,32,12,12,12)
    }
    return {m,dedos}
   }
   const inst=grupo(tronco,['Zabumba','Sanfona','Triângulo'][i]);
   let tocar;
   if(fole){
    // Caixa de agudos fixa, palhetas de metal, teclado de marfim e fole plissado.
    const caixaD=brilho(grupo(inst,'Agudos',-177)),caixaE=brilho(grupo(inst,'Baixos')),
     pregas=grupo(inst,'Fole',-88),teclas=[];
    for(const s of L){
     const lado=s<0?caixaD:caixaE,w=s<0?89:64;
     perfil(lado,vinho,[[-214,2,2],[-213,w-7,87],[-207,w,96],[207,w,96],[213,w-7,87],[214,2,2]],.18,24);
     for(const c of L){
      perfil(lado,ouro,[[c*196-3,w+1,98],[c*196+3,w+1,98]],.18,22);
      caixa(lado,aco,c*(w-7),0,85,7,392,11)
     }
     caixa(lado,coral,0,0,96,2*w-21,383,8)
    }
    caixa(caixaD,preto,-35,0,104,101,387,11);
    for(let j=0;j<23;j++){
     const y=179-j*16.27;
     caixa(caixaD,neve,-35,y,115,93,15.2,14);
     if(j<22&&![2,6].includes(j%7))caixa(caixaD,preto,-19,y-8,126,60,8.5,15)
    }
    caixa(caixaD,preto,49,0,101,52,380,5);
    for(let j=0;j<26;j++){
     const y=j*14-175;caixa(caixaD,ouro,49,y,107,49,6,7,0,0,.14*sin(j*.46))
    }
    for(const y of [-124,0,124]){
     disco(caixaD,vinho,49,y,110,21,6);estrela(caixaD,ouro,49,y,114,19,6)
    }
    for(let j=0;j<15;j++)for(let k=0;k<4;k++){
     const x=-36+23*k,y=-143+j*20+5*k;
     disco(caixaE,(j+2*k)%5?neve:preto,x,y,106,7.8,14,8)
    }
    for(let j=0;j<15;j++){
     const x=10*j;
     // Cada par de faces tem uma dobra real que acompanha a extensão do fole.
     for(const s of L){
      caixa(pregas,j%2?vinho:0x9a2938,x+5,0,80*s,11,354,14);
      caixa(pregas,preto,x+5,s*180,0,11,17,171);
      for(const a of L){
       caixa(pregas,a<0?0x421a29:0x8a2928,x+5+a*2.3,0,91*s,4.5,364,18,0,-s*a*.29);
       caixa(pregas,prata,x+5,161*a,100*s,2.1,38,3)
      }
      caixa(pregas,0xff8759,x+5,0,101*s,1.3,357,2)
     }
    }
    const direita=mao(caixaD,-1,-91,0,147,true),esquerda=mao(caixaE,1,65,0,134,true);
    for(const c of [direita,esquerda])teclas.push(...c.dedos);
    cordao(caixaE,cafe,10,[[45,144,105],[74,95,190],[84,0,201],[75,-107,191],[45,-155,105]]);
    tocar=(a,n,f,p,b)=>{
     const largura=88+a*(86+66*sin(b*PI/2+.6)+16*f+8*n);
     inst.position.set(-14-36*a,221+9*n,263);
     inst.rotation.set(-.031+.021*sin(b*PI),.04*a*cos(b*PI/2),-.044+.042*a*sin(PI*b));
     pregas.scale.x=largura/150;caixaE.position.x=largura-24;
     direita.m.position.y=25+61*a*sin(b*2.19)+19*n*cos(b*PI);
     esquerda.m.position.y=22*a*cos(PI*b*.75);
     for(let j=0;j<teclas.length;j++){
      const ataque=.5+.5*cos(PI*b*2-j*1.21);
      teclas[j].rotation.y=(j<4?-1:1)*(.013-.23*ataque*a-.036*n)
     }
    }
   }else if(grave){
    const corpo=brilho(grupo(inst,'Aros')),maceta=grupo(inst,'Maceta',-343,186,-107),
     vareta=grupo(inst,'Bacalhau',285,-133,-171);
    perfil(inst,0x924322,[[-112,248,248],[112,248,248]],1,44);
    for(let j=0;j<32;j++){
     const a=tau*j/32;
     caixa(inst,j%2?0x71331d:0xaf5732,249*sin(a),0,249*cos(a),12,210,4,0,a);
     if(j%2===0){
      const x=265*sin(a),z=265*cos(a);
      caixa(corpo,aco,x,0,z,9,220,10,0,a);
      for(const s of L){
       caixa(corpo,ouro,x,90*s,z,18,47,19,0,a);
       caixa(corpo,prata,x,113*s,z,11,13,11,0,a)
      }
     }
    }
    for(const s of L){
     perfil(corpo,indigo,[[s*100-22,261,261],[s*100+22,261,261]],1,44);
     perfil(corpo,ouro,[[s*100-5,263,263],[s*100+5,263,263]],1,44);
     perfil(inst,neve,[[s*118-3,s===1?258:1,s===1?258:1],[s*118+3,s===1?1:258,s===1?1:258]],1,44);
     perfil(inst,verde,[[s*57-8,253,253],[s*57+8,253,253]],1,42);
     for(let j=0;j<3;j++){
      const x=s*(184+14*j),z=180-18*j;
      cordao(inst,[coral,ouro,teal][j],5,[[x,100,z],[x+19*s,49,z+9],[x+24*s,-80,z+20],[x+42*s,-199+j*32,z+46]])
     }
    }
    for(let j=-1;j<=1;j++)estrela(corpo,ouro,j*96,0,255-18*abs(j),34,6);
    // A maceta atinge a pele de cima. A vareta fina responde por baixo do aro.
    cordao(maceta,palha,12,[[-53,0,0],[258,0,0]],8);
    cordao(maceta,verde,14,[[-53,0,0],[56,0,0]],8);
    for(const x of [54,168,188])cordao(maceta,ouro,14,[[x,0,0],[x+11,0,0]],8);
    esfera(maceta,neve,247,0,0,37,36,37,14,8);
    esfera(maceta,vinho,228,0,0,30,34,34,12,7);
    cordao(vareta,palha,6,[[53,0,0],[-244,0,0]],8);
    esfera(vareta,ouro,-244,0,0,7,7,7);
    mao(maceta,-1,0,0,0);mao(vareta,1,0,0,0);
    tocar=(a,n,f,p,b,show)=>{
     const intensidade=show?1:0,
      golpe=max(n,p*.89,intensidade*(.5+.5*cos(tau*b))**3),resposta=intensidade*(.5-.5*cos(tau*b))**3;
     inst.position.set(-9,27+4*p,393);inst.rotation.set(.315+.018*a*sin(PI*b),0,-.022+.019*n);
     // A energia muda a preparação do ataque, nunca a profundidade de contato.
     maceta.rotation.set(0,-.32,entre(.18+.58*a,Math.asin(-29/247),golpe),'YZX');
     vareta.rotation.set(0,.43,entre(.095+.28*a,Math.asin(-5/244),resposta),'YZX')
    }
   }else{
    const metal=brilho(grupo(inst,'Aço')),haste=brilho(grupo(inst,'Baqueta',-208,-29,75));
    // Um trecho retilíneo entre cada curva do aço, com a abertura na quina esquerda.
    const curva=(x,y,a,b)=>serie(12,t=>[x+20*cos(entre(a,b,t)),y+20*sin(entre(a,b,t)),0]),
     base=curva(141,-112,-PI/2,PI/6),topo=curva(0,128,PI/6,5*PI/6);
    for(const arco of [[[-146,-132,0],base[0]],base,[base[12],topo[0]],topo,[topo[12],[-153,-99,0]]])
     cordao(metal,prata,10,arco,12);
    for(const x of L){
     const a=x<0?[-153,-99,0]:[-146,-132,0];
     esfera(metal,prata,...a,10,10,10);
     cordao(inst,cafe,4,[[x*11,142,0],[x*16,174,0],[x*9,204,0],[0,207,0]])
    }
    cordao(haste,prata,6,[[-40,0,0],[292,0,0]],9);cordao(haste,couro,13,[[-44,0,0],[44,0,0]]);
    esfera(haste,prata,292,0,0,8,8,8);
    mao(haste,-1,0,0,0);mao(inst,1,11,186,0);
    tocar=(a,n,f,p,b,show)=>{
     const golpe=max(n,(show?1:0)*(.5+.5*cos(tau*b*2))**2);
     inst.position.set(63,217+20*a*sin(PI*b),285);inst.rotation.set(.07+.048*n,-.16+.05*cos(PI*b),.06+.073*a*sin(tau*b));
     haste.rotation.set(0,.271,entre(.01+.08*a,Math.asin(-85/292),golpe),'YZX')
    }
   }
   const alto=v(),punho=v(),eixo=v(),dobra=v(),vetor=v(),menosY=v(0,-1,0),maisY=v(0,1,0);
   function orientar(b,a,z,comprimento,base=menosY){
    b.position.copy(a);vetor.subVectors(z,a);b.scale.y=vetor.length()/comprimento;
    b.quaternion.setFromUnitVectors(base,vetor.normalize())
   }
   function ligar({s,braco,manga,mira,mao:m}){
    punho.set(s*32,0,-8);
    for(let p=m;p!==tronco;p=p.parent)punho.multiply(p.scale).applyQuaternion(p.quaternion).add(p.position);
    mira.position.copy(punho);
    alto.set(s*189,410,0);eixo.subVectors(punho,alto);
    const alcance=eixo.length(),centro=(298*298-249*249+alcance*alcance)/(2*alcance);
    eixo.normalize();dobra.set(s*.96,-.84,-.33);dobra.addScaledVector(eixo,-dobra.dot(eixo)).normalize();
    manga.position.copy(alto).addScaledVector(eixo,centro).addScaledVector(dobra,sqrt(max(0,298*298-centro*centro)));
    orientar(braco,alto,manga.position,298);orientar(manga,manga.position,punho,249,maisY)
   }
   return (t,estado)=>{
    const {energia=0,pulso=0,faixa=0,show=false,acerto=0,batida=0,notas=[]}=estado;
    const f=sat(faixa*.5),amplitude=show?.55+.45*sat(energia):.1,
     b=show?batida:.33*t,g=show?sat(acerto):0,p=show?sat(pulso):0,n=show?sat(notas[i]||0):0,
     compasso=PI*b+.27*i,balanco=amplitude*sin(compasso*.5+.2*f)+.09*sin(.71*t+i),
     apoio=amplitude*cos(compasso),salto=(.4+.6*amplitude)*p,onda=amplitude*sin(tau*b+.41*i);
    quadril.position.set(43*balanco,924-26*salto-7*amplitude*(1-cos(tau*b))+7*g,4*apoio);
    if(saia)saia.rotation.set(.014*onda,-.106*apoio,-.062*balanco);
    tronco.position.y=57+2.7*sin(t*2.53+i);
    tronco.rotation.set(.024+.031*apoio-.03*g,.078*apoio-.08*(i-1),-.074*balanco+.023*onda);
    cabeca.rotation.set(.033+.067*onda+.07*p-.167*g,.178*sin(.87*t+.9*i)-.15*(i-1),-.09*apoio+.093*balanco);
    olhos.scale.y=1-.957*gauss(14*sin(.83*t+.44*sin(1.07*t)+.94+i));
    for(const {s,bota,canela,coxa,joelho} of pernas){
     alto.copy(quadril.position);alto.x+=95*s;
     joelho.set(132*s+22*balanco,498-16*salto+6*s*apoio,30+bota.position.z*.5+45*salto-26*s*balanco);
     orientar(coxa,alto,joelho,429);orientar(canela,joelho,bota.position,412)
    }
    tocar(amplitude,n,f,p,b,show);
    for(const braco of bracos)ligar(braco)
   }
  }
  const integrantes=[0,1,2].map(musico);
  const tecido=new T.MeshPhongMaterial({vertexColors:true,specular:0x201922,shininess:16}),
   pele=tecido.clone(),metal=new T.MeshPhongMaterial({vertexColors:true,specular:0xa7adbc,shininess:45});
  // Iluminação cênica local preenchendo os músicos de frente, sem inserir luzes no mundo.
  for(const mat of [tecido,pele,metal]){
   mat.onBeforeCompile=programa=>{
    programa.fragmentShader=programa.fragmentShader.replace('#include <emissivemap_fragment>',
     'totalEmissiveRadiance *= diffuseColor.rgb * (0.49 + 0.61 * max(0.0, dot(normal, vec3(-0.37, 0.48, 0.79))));')
   }
  }
  for(const [b,{pontos,cores,triangulos}] of lotes){
   const g=new T.BufferGeometry();
   g.setAttribute('position',new T.Float32BufferAttribute(pontos,3));g.setAttribute('color',new T.Float32BufferAttribute(cores,3));
   g.setIndex(triangulos);g.computeVertexNormals();
   const m=new T.Mesh(g,polido.has(b)?metal:quente.has(b)?pele:tecido);
   m.name='Malha · '+b.name;m.castShadow=true;m.receiveShadow=true;b.add(m)
  }
  cubo.dispose();lotes.clear();quente.clear();polido.clear();
  function atualizar(t,estado={}){
   const {noite=false,acerto=0,show=false,energia=0}=estado;
   const intensidade=(noite?.48:.082)+(show?.04*sat(energia)+.073*sat(acerto):0);
   pele.emissive.setRGB(1.06,.94,.84).multiplyScalar(intensidade);
   tecido.emissive.setRGB(.77,.75,.78).multiplyScalar(intensidade);
   metal.emissive.setRGB(1,.97,.94).multiplyScalar(intensidade);
   for(const tocar of integrantes)tocar(t,estado)
  }
  atualizar(0);
  return {raiz,atualizar}
 }
 return {criar}
})();
