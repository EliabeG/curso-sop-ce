'use strict';
// Duna RS · cupê elevado de rali. Origem no piso, proa –Z e traseira +Z.
// A carroceria é parametrizada em metros. A malha só nasce no primeiro uso.
const dunaRS=(()=>{
 let modelo;
 const lados=[-1,1],frente=-1.37,tras=1.34,raio=.403,cava=.465,ponta=2.225;
 const {sin,cos,abs,sqrt,max,min}=Math;
 const fosco=c=>matte(c,{side:T.DoubleSide}),puro=c=>flat(c,{side:T.DoubleSide});
 function verniz(c,reflexo,borda,brilho){
  const m=paint(c,{envMap,side:T.DoubleSide,combine:T.MixOperation,reflectivity:reflexo,
    specular:0xc8d4ed,shininess:brilho});
  // A camada de verniz fica progressivamente mais refletiva em ângulos rasantes.
  m.customProgramCacheKey=()=>'duna-'+borda;
  m.onBeforeCompile=s=>{
   const f='(reflectivity+'+borda+'*pow(1.-clamp(abs(dot(normal,normalize(vViewPosition))),0.,1.),3.5))';
   s.fragmentShader=s.fragmentShader.replace('#include <envmap_fragment>',T.ShaderChunk.envmap_fragment.replaceAll('reflectivity',f));
  };
  return m;
 }
 // Superfície indexada com normais contínuas entre as seções.
 function pele(g,m,u,v,f){
  const xyz=[],idx=[];
  for(let i=0;i<=u;i++)for(let j=0;j<=v;j++){
   xyz.push(...f(i/u,j/v));
   if(i&&j){
    const a=i*(v+1)+j,b=a-v-1;
    idx.push(b-1,b,a,b-1,a,a-1);
   }
  }
  const geo=new T.BufferGeometry();
  geo.setAttribute('position',new T.Float32BufferAttribute(xyz,3));geo.setIndex(idx);
  geo.computeVertexNormals();
  return mesh(geo,m,0,0,0,g,!m.isMeshBasicMaterial);
 }
 function cordao(g,m,p,r=.009,n=p.length*2){
  const arco=new T.CatmullRomCurve3(p.map(q=>V(...q)));
  mesh(new T.TubeGeometry(arco,n,r,5),m,0,0,0,g);
 }
 // Interpolação de Hermite com inclinações limitadas nos extremos locais.
 function perfil(filas){
  const par=(i,k)=>(filas[i+1][k]-filas[i][k])/(filas[i+1][0]-filas[i][0]);
  function tang(i,k){
   if(i===0)return par(0,k);
   if(i===filas.length-1)return par(i-1,k);
   const a=par(i-1,k),b=par(i,k);
   return a*b<=0?0:2*a*b/(a+b);
  }
  return z=>{
   let i=0;
   while(i<filas.length-2&&z>filas[i+1][0])i++;
   const a=filas[i],b=filas[i+1],d=b[0]-a[0],t=clamp((z-a[0])/d,0,1);
   return a.slice(1).map((val,j)=>mix(val,b[j+1],t*t*(3-2*t))
     +t*(1-t)*d*((1-t)*tang(i,j+1)-t*tang(i+1,j+1)));
  };
 }

 const serie=(a,b,n,f)=>Array.from({length:n+1},(_,j)=>f(mix(a,b,j/n)));
 // Seções da carroceria. Z, meia largura, topo, ombro e soleira.
 const secao=perfil([
  [-2.225,.886,.663,.747,.319],[-2.112,.944,.73,.823,.274],
  [-1.955,.987,.773,.876,.247],[-1.743,1.007,.804,.966,.233],
  [-1.37,1.027,.842,1.049,.229],[-1.091,1.017,.859,1.004,.222],
  [-.859,.984,.856,.927,.224],[-.639,.965,.847,.903,.223],
  [-.251,.946,.843,.909,.221],[.226,.959,.856,.949,.216],
  [.526,.987,.879,.991,.219],[.917,1.025,.922,1.023,.227],
  [1.314,1.049,.96,1.086,.229],[1.562,1.047,.964,1.077,.238],
  [1.83,1.028,.947,1.028,.268],[2.069,.997,.963,.997,.307],
  [2.225,.913,.98,.989,.361]
 ]);
 const cauda=(x,z)=>z-Math.sign(z)*max(0,(abs(z)-1.858)/.367)**2*x*x*(z<0?.18:.153);
 function cima(f,z){
  const [w,h,l]=secao(z),a=abs(f),x=f*w,b=a*a*(3-2*a);
  const canal=.032*sin(a*PI)**2+.012*sin(2*PI*a)**2;
  const y=mix(h,l,b)-canal-.086*max(0,(a-.834)/.166)**2;
  return [x,y,cauda(x,z)]
 }
 function lado(s,z,u,d=0,arco=false){
  const [w,,l,h]=secao(z),r=min(abs(z-frente),abs(z-tras));
  const bordo=arco?raio+sqrt(max(0,cava*cava-r*r)):h;
  const corte=clamp((r-cava)/.161,0,1),a=(1-u)**2;
  const x=w-.083*a*corte+.021*sin(PI*u)*clamp(abs(r-cava)/.142,0,1)-.06*sin(PI*u)**2*max(0,1-(z+.087)**2/.59);
  return [s*(x+d),mix(bordo,l-.086,u),cauda(x,z)]
 }
 const cela=perfil([
  [-1.254,.821,.758,.487],[-1.036,.952,.786,.647],[-.738,1.217,.809,.741],
  [-.484,1.392,.831,.772],[-.31,1.459,.844,.783],[-.048,1.486,.854,.788],
  [.327,1.471,.882,.786],[.571,1.412,.904,.768],[.864,1.301,.89,.74],
  [1.31,1.078,.888,.69],[1.716,.926,.854,.62]
 ]);
 function cupula(f,z,d=0){
  const [alto,pe,w]=cela(z),a=f*PI/2;
  return [(w+d)*sin(a),pe+(alto-pe+d)*max(0,cos(a))**.545,z]
 }
 function molde(){
  const root=new T.Group(),g=group(root),asa=group(g,0,1.136,2.037);
  root.name='Duna RS';root.userData.dunaRS=true;g.name='monocoque';asa.name='asa';
  const tinta=verniz(0xffc21a,.077,.48,114),cristal=verniz(0x071521,.114,.59,123),
   carbono=verniz(0x10151c,.047,.32,74),claro=verniz(0xfff8dc,.058,.49,97),
   mar=verniz(0x00506a,.03,.286,88),liga=verniz(0xb9c0bd,.15,.39,94),
   cobre=verniz(0xeaa14e,.138,.34,104),acento=verniz(0x13b1b4,.061,.45,82),
   preto=fosco(0x090b12),grafite=fosco(0x272f37),pneu=fosco(0x14171b),
   vermelho=fosco(0xb21b19),freioGT=puro(0xff402a),lanterna=puro(0xff1128),
   re=puro(0x27343f),led=puro(0xe4f7ff),ambar=puro(0xff8c17);
  for(const [k,m] of Object.entries({tinta,cristal,carbono,claro,mar,liga,cobre,acento,freioGT,lanterna,re,led}))m.name=k;
  const traco=(m,p,r,n)=>cordao(g,m,p,r,n);
  function cilindro(p,m,x,y,z,r,h,eixo='x',n=12){
   const o=mesh(new T.CylinderGeometry(r,r,h,n),m,x,y,z,p);
   if(eixo==='x')o.rotation.z=PI/2;else if(eixo==='z')o.rotation.x=PI/2;
   return o
  }
  function anel(p,m,x,y,z,r,t,eixo='z',n=24){
   const o=mesh(new T.TorusGeometry(r,t,6,n),m,x,y,z,p);
   if(eixo==='x')o.rotation.y=PI/2;else if(eixo==='y')o.rotation.x=PI/2;
   return o
  }
  const lombo=(f,z,d=.005)=>{const [x,y,q]=cima(f,z);return [x,y+d,q]};
  pele(g,tinta,63,36,(a,b)=>cima(b*2-1,mix(-ponta,ponta,a)));
  pele(g,cristal,46,36,(a,b)=>cupula(b*2-1,mix(-1.254,1.716,a)));
  // O túnel estreito deixa folga para os pneus no esterço completo.
  box(g,preto,0,.297,0,1.17,.149,4.19);
  box(g,grafite,0,.237,0,1.114,.044,4.243);
  for(const z of [frente,tras])cilindro(g,grafite,0,.407,z,.065,1.537);
  // Capota curva, coifa central e tomada do teto, com malha na boca.
  pele(g,tinta,21,28,(a,b)=>{
   const f=b*2-1;return cupula(f*.586,mix(-.423+.12*f*f,.493+.092*f*f,a),.012)
  });
  function entrada(a,b){
   const z=mix(-.125,.528,a),f=(b*2-1)*(.189-.073*a);
   const [x,y]=cupula(f,z,.013);
   return [x,y+.094*(1-a*a)*(1-(2*b-1)**6),z]
  }
  pele(g,carbono,10,20,entrada);
  pele(g,preto,20,1,(a,b)=>{
   const [x,y,z]=entrada(0,a);return [x,mix(y,cupula((2*a-1)*.189,z,.009)[1],b),z]
  });
  traco(mar,serie(0,1,18,a=>entrada(0,a)),.011,18);
  for(let k=-3;k<=3;k++)box(g,grafite,.047*k,1.531,-.131,.007,.079,.015);
  // Franjas do capô e da tampa. As linhas acompanham o rebaixo da chapa.
  function faixaTopo(a,b,m,f,l){
   pele(g,m,18,4,(u,v)=>lombo(f+v*l,mix(a,b,u),.007))
  }
  for(const [m,f,l] of [[mar,-.443,.201],[claro,-.516,.045],[acento,-.226,.017],[claro,.309,.035]]){
   faixaTopo(-ponta,-1.052,m,f,l);faixaTopo(1.514,ponta,m,f,l);
   pele(g,m,12,4,(u,v)=>{
    const k=(f+l*v)*.84;
    return cupula(k,mix(-.419+.347*k*k,.487+.253*k*k,u),.022)
   })
  }
  // Venezianas do motor e extrator central em fibra.
  for(let k=0;k<4;k++){
   const z=-1.831+k*.079;
   traco(carbono,serie(-.207,.192,12,x=>lombo(x,z+.38*x*x,.011)),.022,12)
  }
  for(let k=0;k<5;k++){
   const z=.858+k*.144;
   traco(carbono,serie(-.349,.349,16,f=>cupula(f,z-.31*f*f,.021)),.022,16);
   traco(mar,serie(-.336,.336,16,f=>cupula(f,z+.014-.31*f*f,.033)),.007,16)
  }
  traco(freioGT,serie(-.178,.178,12,f=>cupula(f,.593,.012)),.012,12);
  for(const s of lados){
   const esp=p=>p.map(([x,y,z])=>[x*s,y,z]);
   // Aberturas das rodas separadas dos flancos para preservar o vinco da porta.
   for(const [a,b,n] of [[-ponta,frente-cava,9],[frente+cava,tras-cava,28],[tras+cava,ponta,10]]){
    pele(g,tinta,n,11,(u,v)=>lado(s,mix(a,b,u),v));
    pele(g,carbono,n,2,(u,v)=>{
     const z=mix(a,b,u),[x,y,q]=lado(s,z,0);return [mix(x,.58*s,v),y-.018*v,q]
    })
   }
   for(const c of [frente,tras]){
    const contorno=(u,t)=>lado(s,c-cava*cos(u*PI),t,0,true);
    pele(g,tinta,26,5,contorno);
    pele(g,preto,26,1,(a,b)=>{
     const [x,y,z]=contorno(a,0);
     return [mix(x,.58*s,b),y,z]
    });
    pele(g,preto,26,1,(a,b)=>{
     const [,y,z]=contorno(a,0);return [.58*s,mix(.215,y,b),z]
    });
    // Arco saliente com retorno, aba de fibra e filete recortado.
    const aba=(u,t)=>{
     const a=PI*u,r=cava+t*.079,z=c-r*cos(a);
     const x=secao(z)[0]+.07-.069*t*t+.006*sin(a);
     return [s*x,raio+r*sin(a),z]
    };
    pele(g,carbono,32,5,aba);
    pele(g,grafite,30,1,(a,b)=>{
     const [x,y,z]=aba(a,0);return [mix(x,s*.834,b),y+.003*b,z]
    });
    traco(carbono,serie(0,1,32,a=>aba(a,0)),.014,32);
    traco(mar,serie(.092,.907,29,a=>aba(a,.758)),.0085,29);
    for(let j=0;j<9;j++){
     const [x,y,z]=aba((j+.5)/9,.483);
     cilindro(g,liga,x+.003*s,y,z,.011,.01,'x',6)
    }
    for(const dir of lados){
     const z=c+dir*cava,w=secao(z)[0];
     pele(g,carbono,6,4,(a,b)=>[s*(w+.071-.071*b*b-.048*a),mix(raio,secao(z)[3]-.01,a),z+dir*(.078*b+.01*a)]);
     pele(g,preto,1,1,(a,b)=>[s*mix(.58,w+.051,b),mix(.194,raio,a),z]);
    }
    // Para-barro e duas tiras contrastantes junto aos pneus.
    const z=c+cava+.035;
    box(g,mar,.93*s,.235,z,.288,.286,.032,.087);
    for(const y of [.126,.162])box(g,claro,.933*s,y,z+.025,.275,.015,.011,.058);
    for(const x of [.858,.972,1.035])cilindro(g,liga,s*x,.289,z+.022,.011,.012,'z',6)
   }
   // Montantes, vigas do teto e vidro lateral.
   traco(tinta,serie(-1.093,.587,26,z=>cupula(s*(.555+.157*max(-z,0)),z,.011)),.033,26);
   traco(carbono,serie(-.844,.877,24,z=>cupula(s*.975,z,.008)),.017,24);
   traco(carbono,serie(.53,.99,8,f=>cupula(s*f,.224+.143*f,.008)),.039,8);
   pele(g,tinta,22,9,(a,b)=>{
    const z=.477+1.195*a;
    const [x,y]=cupula(s*(.565-.206*a),z,.018);
    const [u,v]=cima(s*(.786+.098*a),z);
    return [mix(x,u,b),mix(y,v,b)+.041*sin(PI*b),z]
   });
   traco(mar,serie(.497,1.635,16,z=>cupula(s*(.566-.172*(z-.477)),z,.026)),.013,18);
   for(let j=0;j<3;j++){
    const z=.976+j*.119;
    traco(carbono,serie(.577,.735,5,f=>lombo(s*f,z+.21*f,.025)),.014,6)
   }
   const fl=([z,t])=>lado(s,z,t,.008);
   traco(preto,[[-.718,1],[-.79,.748],[-.732,.255],[-.566,.151],[.275,.131],[.437,.222],[.526,.551],[.543,.976]].map(fl),.0055,19);
   traco(carbono,[[.19,.824],[.327,.851],[.377,.848]].map(fl),.016,6);
   // Vinil ondulado e inscrição da equipe. Curvas desenhadas sobre a lataria.
   const borda=(u,t)=>.077+.279*u**2+.059*sin(TAU*u+.6)+t*(.167+.051*sin(u*PI));
   for(const [m,y,h] of [[mar,0,1],[acento,1.027,.108],[claro,1.206,.224]]){
    pele(g,m,25,5,(a,b)=>lado(s,mix(-.834,.792,a),borda(a,y+h*b),.009))
   }
   for(let j=0;j<3;j++){
    const z=-.566+.073*j;
    traco(j===0?mar:claro,[[z,.461],[z+.094,.633]].map(fl),.022,1)
   }
   // Aletas da tomada de ar junto à caixa de roda.
   pele(g,carbono,8,5,(a,b)=>lado(s,.557+.263*a,.367+.446*a-b*(.238+.236*a),.015+.052*a*b));
   for(let j=0;j<3;j++){
    const z=.647+.049*j;
    traco(grafite,serie(.258,.435+j*.088,4,k=>lado(s,z+.025*k,k,.051)),.012,4)
   }
   traco(carbono,esp([[.913,.231,-.887],[.972,.221,-.734],[.991,.213,.52],[1.028,.254,.809]]),.047,14);
   traco(liga,esp([[.931,.208,-.865],[.98,.202,-.673],[.989,.199,.396],[1.015,.232,.782]]),.018,12);
   // Lente lateral, luz de direção e espelho montado na porta.
   traco(carbono,esp([[.795,.92,-.637],[.936,1.029,-.558],[1.021,1.021,-.543]]),.028,9);
   forma(g,carbono,1.053*s,1.045,-.57,.129,.065,.098).rotation.y=s*.344;
   forma(g,tinta,1.053*s,1.068,-.583,.128,.049,.087).rotation.y=s*.344;
   forma(g,liga,1.063*s,1.041,-.498,.104,.039,.017).rotation.y=s*.344;
   traco(ambar,esp([[.977,1.04,-.64],[1.072,1.041,-.669],[1.163,1.041,-.627]]),.007,6);
   traco(carbono,serie(-2.118,-1.041,18,z=>lombo(.611*s,z,.002)),.005,18);
   for(let j=0;j<3;j++){
    const z=-1.547+j*.104;
    traco(mar,serie(.698,.871,7,f=>lombo(s*f,z+.142*(f-.699),.005)),.017,7)
   }
   traco(carbono,esp([[.897,.835,2.104],[.96,.854,2.074],[.994,.864,2.028],[1.015,.868,1.937]]),.037,12);
   traco(lanterna,esp([[.904,.841,2.144],[.951,.85,2.128],[1.002,.858,2.093],
    [1.04,.868,2.039],[1.057,.871,1.945]]),.013,15);
  }

  // As máscaras dos para-choques são projetadas sobre a curvatura da carroceria.
  function face(dir){
   const z=dir*ponta,[w,,,chao]=secao(z);
   const proj=(x,y,d)=>[x,y,cauda(x,z)+dir*d];
   pele(g,tinta,32,9,(a,b)=>{
    const f=2*a-1,x=f*(w-.083*(1-b)**2+.02*sin(PI*b));
    return proj(x,mix(chao,cima(f,z)[1],b),0)
   });
   for(const s of lados){
    function faixa(m,p,d){
     for(let j=1;j<p.length;j++){
      const [a,b,c]=p[j-1],[x,y,k]=p[j];
      pele(g,m,5,1,(u,t)=>proj(s*mix(a,x,u),mix(mix(b,y,u),mix(c,k,u),t),d))
     }
    }
    const fita=(m,p,d,r=.012,n)=>traco(m,p.map(([x,y])=>proj(s*x,y,d)),r,n);
    if(dir>0){
     // Lanternas contínuas escalonadas em dois níveis e setas em negativo.
     faixa(carbono,[[0,.737,.91],[.337,.707,.924],[.732,.666,.933],[.897,.718,.909],[.937,.795,.889]],.013);
     faixa(preto,[[.232,.763,.856],[.438,.723,.879],[.84,.701,.908],[.91,.801,.869]],.023);
     fita(lanterna,[[0,.861],[.253,.862],[.628,.876],[.798,.886],[.903,.841],[.897,.811],[.836,.764],[.744,.732],[.503,.744]],.044,.0165,32);
     fita(freioGT,[[.354,.799],[.622,.811],[.813,.838]],.051,.023,12);
     fita(re,[[.51,.7],[.634,.692]],.042,.012,4);
     for(let k=0;k<5;k++){
      const x=.209+.05*k;
      fita(freioGT,[[x,.754-.008*k],[x+.039,.811-.004*k]],.049,.009,1)
     }
     // Canal inferior, telas de saída de ar e alojamento dos escapes.
     faixa(mar,[[0,.327,.713],[.285,.293,.688],[.562,.302,.632],[.824,.324,.65],[.899,.355,.494]],.015);
     faixa(preto,[[0,.383,.674],[.314,.362,.672],[.547,.354,.63],[.791,.394,.637],[.842,.497,.58]],.031);
     for(let k=0;k<6;k++){
      const x=.654+.029*k;
      fita(grafite,[[x,.397+.014*k],[x+.014,.589-.003*k]],.042,.009,1)
     }
     // Protetor de cárter com nervuras e tirantes externos.
     faixa(carbono,[[0,.223,.403],[.322,.227,.379],[.537,.262,.355],[.883,.296,.432]],.045);
     faixa(liga,[[0,.244,.352],[.3,.238,.338],[.462,.268,.36],[.557,.309,.355]],.061);
     for(let k=0;k<3;k++){
      const x=.056+.129*k;
      fita(grafite,[[x,.274],[x+.038,.325]],.069,.012,1)
     }
     fita(carbono,[[0,.381],[.316,.376],[.584,.345],[.812,.39],[.879,.448]],.079,.03,18);
     fita(claro,[[.274,.699],[.475,.664],[.696,.651],[.853,.653]],.034,.013,9);
     fita(acento,[[.53,.329],[.694,.34],[.844,.383]],.086,.009,8);
     fita(mar,[[.832,.692],[.866,.595],[.867,.471],[.91,.361]],.041,.039,10);
     // Dupla de ponteiras de titânio com parede interna escurecida.
     const ex=s*.512,ez=2.268;
     cilindro(g,carbono,ex,.51,ez-.081,.127,.098,'z',32);
     // A luz lateral revela o ressalto e o interior recuado da ponteira.
     const tubo=(m,r1,r2,z1,z2)=>pele(g,m,32,1,(a,b)=>{
      const r=mix(r1,r2,b),t=TAU*a;
      return [ex+r*cos(t),.51+r*sin(t),ez+mix(z1,z2,b)]
     });
     tubo(liga,.099,.105,-.064,.047);
     tubo(grafite,.069,.087,-.026,.047);
     tubo(liga,.087,.105,.047,.047);
     cilindro(g,preto,ex,.51,ez-.023,.085,.006,'z',32);
     anel(g,cobre,ex,.51,ez+.047,.101,.005,'z',32);
     anel(g,carbono,ex,.51,ez-.003,.073,.004,'z',24);
     // Suportes de seção triangular e aletas verticais da asa de cauda curta.
     const escora=[[.594,.913,1.742],[.572,1.071,1.832],[.586,1.137,2.073],[.597,.941,2.119]];
     traco(carbono,escora.map(([x,y,q])=>[s*x,y,q]),.034,14);
     traco(mar,[[s*.595,1.002,1.78],[s*.594,1.054,1.952],[s*.604,1.116,2.077]],.016,6);
     const placa=(u,t)=>{
      const x=.984+.039*t;
      return [s*x,-.035+.156*t+.023*u,-.177+.298*u+.054*t]
     };
     pele(asa,carbono,5,3,placa);
     cordao(asa,mar,serie(0,1,6,u=>placa(u,.888)),.018,6);
     cordao(asa,claro,serie(0,1,5,u=>placa(u,.627)),.006,5);
    }else{
     // Óptica retangular de canto e barra auxiliar de rali protegida.
     faixa(carbono,[[0,.339,.577],[.218,.316,.598],[.42,.326,.642],[.6,.35,.519],[.82,.374,.51]],.012);
     faixa(preto,[[0,.363,.544],[.213,.358,.558],[.409,.396,.58],[.469,.449,.527]],.023);
     faixa(carbono,[[.344,.589,.64],[.565,.551,.683],[.771,.551,.693],[.857,.591,.656]],.029);
     fita(led,[[.381,.613],[.62,.656],[.795,.656],[.84,.623],[.805,.589],[.729,.576]],.044,.015,15);
     fita(led,[[.551,.592],[.632,.607],[.716,.614]],.053,.011,7);
     for(const x of [.61,.713,.762])cilindro(g,led,s*x,.616,cauda(x,z)-.048,.027,.015,'z',12);
     for(let k=0;k<4;k++)fita(grafite,[[.067,.378+k*.048],[.388,.395+k*.046]],.029,.008,4);
     for(const x of [.096,.288]){
      const q=cauda(x,z);
      cilindro(g,carbono,s*x,.55,q-.061,.093,.13,'z',24);
      cilindro(g,liga,s*x,.55,q-.128,.082,.014,'z',24);
      cilindro(g,led,s*x,.55,q-.137,.072,.011,'z',24);
      anel(g,carbono,s*x,.55,q-.147,.078,.008);
      for(const k of [-1,0,1])box(g,carbono,s*x,.55+.032*k,q-.151,.133,.005,.009)
     }
     fita(mar,[[.421,.572],[.513,.437],[.59,.323],[.747,.318]],.046,.029,12);
     fita(carbono,[[.681,.372],[.74,.398],[.807,.453]],.031,.043,6);
     fita(ambar,[[.699,.409],[.761,.438]],.078,.013,4);
     faixa(liga,[[0,.217,.318],[.232,.219,.304],[.405,.242,.326],[.559,.277,.314]],.034);
     for(const x of [.059,.141,.223,.305])fita(grafite,[[x,.242],[x+.017,.298]],.042,.011,1);
     fita(carbono,[[0,.333],[.415,.343],[.706,.318],[.861,.343],[.936,.406]],.054,.038,16);
     fita(acento,[[.425,.317],[.716,.291],[.863,.312]],.083,.008,9)
    }
   }
  }
  face(1);face(-1);
  // Emblema vazado, engate e luz baixa central.
  traco(claro,[[-.119,.797,2.274],[-.047,.838,2.276],[.016,.807,2.276],[.059,.828,2.275],[.116,.795,2.274]],.01,12);
  traco(acento,[[-.08,.784,2.274],[.003,.779,2.276],[.086,.783,2.274]],.007,5);
  box(g,carbono,0,.319,2.304,.175,.062,.032);
  for(let j=-2;j<=2;j++)box(g,freioGT,j*.03,.319,2.322,.023,.035,.011);
  for(const s of lados){
   const z=2.278*s;
   cilindro(g,vermelho,-.329*s,.418,z,.019,.126,'z',16);
   anel(g,vermelho,-.329*s,.418,z+s*.069,.043,.012)
  }
  const aero=(u,t)=>{
   const a=u*2-1;
   return [.995*a,.011+.044*a*a+.049*t*t-.012*sin(PI*t),-.152+.301*t-.061*a*a]
  };
  pele(asa,mar,30,7,aero);
  cordao(asa,carbono,serie(0,1,28,u=>aero(u,0)),.016,28);
  cordao(asa,carbono,serie(0,1,28,u=>aero(u,1)),.023,28);
  cordao(asa,claro,serie(0,1,28,u=>{const [x,y,z]=aero(u,1);return [x,y+.008,z+.02]}),.008,28);
  for(const s of lados)cordao(asa,tinta,serie(.11,.91,12,u=>{const [x,y,z]=aero(.5+s*.393,u);return [x,y+.009,z]}),.023,11);
  // Placa autoral e identidade lateral, geradas somente ao montar a carroceria.
  const placa=frota56.placa('DUN4R55');
  frota56.frenteGT(g,placa,true);
  box(g,carbono,0,.541,2.275,.556,.197,.067);
  const lic=mesh(plane,flat(0xffffff,{map:placa}),0,.541,2.31,g,false);
  lic.scale.set(.51,.143,1);lic.name='Placa Duna';
  const numero=texture(256,256,(c,w,h)=>{
   c.fillStyle='#003047';c.beginPath();c.arc(128,128,125,0,TAU);c.fill();
   c.strokeStyle='#27b2b3';c.lineWidth=11;c.stroke();
   c.fillStyle='#fff7e3';c.textAlign='center';c.font='italic 900 118px Arial';c.fillText('RS',124,163);
   c.fillStyle='#ffc728';c.fillRect(62,181,128,10)
  });
  const vernizPorta=flat(0xffffff,{map:numero,alphaTest:.42,side:T.DoubleSide});
  for(const s of lados){
   const o=pele(g,vernizPorta,9,8,(a,b)=>lado(s,-.194+.384*(s>0?1-a:a),.379+b*.556,.016));
   const uv=[];for(let j=0;j<=9;j++)for(let k=0;k<=8;k++)uv.push(j/9,k/8);
   o.geometry.setAttribute('uv',new T.Float32BufferAttribute(uv,2));o.name='Insígnia';
  }

  // Perfil fechado do talão à banda. Três sulcos circunferenciais e blocos
  // diagonais de borracha mantêm o relevo legível na visão traseira.
  const aros=verniz(0xffffff,.036,.38,91),banda=fosco(0x292c34),lona=fosco(0x21222a);
  aros.vertexColors=true;aros.name='aros';pneu.userData.lataria=true;
  for(const s of lados)for(const z of [frente,tras]){
   const eixo=group(root,s*(z<0?.872:.891),raio,z),roda=group(eixo);
   eixo.name='eixo';roda.name='roda';
   function revolver(m,p,n=36){
    pele(roda,m,n,p.length-1,(u,v)=>{
     const [x,r]=p[Math.round(v*(p.length-1))];
     return [s*x,r*cos(TAU*u),r*sin(TAU*u)]
    })
   }
   revolver(pneu,[[-.145,.219],[-.166,.299],[-.159,.352],[-.137,.381],[-.109,.393],
    [-.077,.397],[-.072,.386],[-.066,.397],[-.009,.398],[-.005,.389],[.005,.389],[.009,.398],
    [.066,.397],[.072,.386],[.077,.397],[.11,.393],[.137,.381],[.157,.353],[.165,.314],[.147,.224]],40);
   for(let j=0;j<30;j++){
    for(const v of lados){
     const a=j*TAU/30+.015*v;
     // Os blocos alternam os dois ombros e preservam o raio de rolamento.
     const cravo=(u,t)=>{
      const x=.011+.137*u,b=a-.123*u+.166*t;
      const r=raio-.005*u-.028*u**5-.009*max(0,1-abs(x-.072)/.01);
      return [s*v*x,r*cos(b),r*sin(b)]
     };
     pele(roda,lona,4,1,cravo);
     pele(roda,banda,3,1,(u,t)=>{
      const [x,y,q]=cravo(u,0);return [x,(1-.023*t)*y,(1-.023*t)*q]
     })
    }
   }
   revolver(grafite,[[.159,.347],[.162,.342],[.163,.336]]);
   revolver(pneu,[[.161,.296],[.16,.281],[.156,.264]]);
   revolver(preto,[[.152,.25],[.15,.218],[-.057,.208],[-.058,0]]);
   revolver(liga,[[.151,.25],[.157,.246],[.158,.233],[.138,.221]]);
   revolver(mar,[[.156,.23],[.151,.213],[.047,.208]]);
   revolver(grafite,[[.117,.195],[.121,.184],[.122,.072],[.128,.057]]);
   revolver(liga,[[.145,.083],[.166,.072],[.168,.033]]);
   revolver(cobre,[[.167,.053],[.176,.041],[.176,.014],[.168,0]],18);
   for(let j=0;j<18;j++){
    const a=TAU*j/18;
    box(roda,preto,s*.126,.166*cos(a),.166*sin(a),.005,.011,.013,a);
    box(roda,liga,s*.161,.226*cos(a),.226*sin(a),.007,.011,.011,a)
   }
   frota56.rodaGT(roda,s,true,claro,mar,preto,banda);
   for(let j=0;j<6;j++){
    const a=TAU*j/6;
    box(roda,preto,s*.169,.066*cos(a),.066*sin(a),.007,.014,.014,a);
    for(let k=0;k<4;k++){
     const b=a+.087*k;
     box(roda,j%3===1?claro:banda,s*.166,.311*cos(b),.311*sin(b),.005,.023,.018,b-.18)
    }
   }
   box(eixo,vermelho,s*.124,.039,.147,.032,.153,.063,-.19);
   soldar(roda,true);
   for(const o of roda.children)if(o.material===coresOpacas)o.material=aros;
   soldar(eixo)
  }
  soldar(asa);soldar(g);
  frota56.cockpitGT(g,cristal,true,cupula,cauda,lado,cima);
  // Sombra de contato com quatro pontos de apoio, inclusive no modo econômico.
  const contato=texture(256,512,(c,w,h)=>{
   c.translate(w*.5,h*.5);
   c.scale(w/3.82,h/6.9);
   for(let i=0;i<32;i++){
    const u=i/32;
    c.fillStyle='rgba(9,6,19,'+(.009+u**2*.156)+')';
    c.fillRect(-1.764+u*.885,-3.227+u*1.183,3.528-u*1.77,6.454-u*2.366);
   }
   for(const x of [-.89,.89])for(const z of [frente,tras]){
    const r=c.createRadialGradient(x,z,.05,x,z,.5);
    r.addColorStop(0,'#03040bef');r.addColorStop(1,'#03040b00');
    c.fillStyle=r;c.fillRect(x-.5,z-.5,1,1);
   }
  });
  const escurecer=mesh(plane,flat(0xffffff,{map:contato,transparent:true,depthWrite:false}),0,.03,0,root,false);
  escurecer.scale.set(3.82,6.9,1);escurecer.rotation.x=-PI/2;
  for(const s of lados){
   const rubor=glow(g,s*.653,.81,2.23,0xff112a,.958,.376,.37);rubor.name='rubor';
   const facho=glow(g,s*.699,.646,-2.238,0xc2f6ff,.807,.384,.31);facho.name='facho';
   const pulso=glow(g,s*.512,.51,2.401,0x619fff,.587,.416,.83);pulso.name='pulso';
   const reflexo=mesh(plane,flat(0xff1634,{map:gaussian,transparent:true,depthWrite:false,blending:T.AdditiveBlending}),
    .648*s,.036,2.491,root,false);
   reflexo.rotation.x=-PI/2;reflexo.scale.set(1.649,2.231,1);reflexo.name='asfalto'
  }
  return root;
 }
 function criar(){
  // Uma única malha por acabamento e por peça móvel, compartilhada entre carros.
  modelo??=molde();
  const root=modelo.clone(),materiais={},rodas=[],eixos=[],luzes=[];
  root.traverse(o=>{
   const m=o.material;
   if(m?.name){
    if(!materiais[m.name]){
     const copia=m.clone();copia.onBeforeCompile=m.onBeforeCompile;copia.customProgramCacheKey=m.customProgramCacheKey;
     materiais[m.name]=copia;
    }
    o.material=materiais[m.name];
   }
   if(o.name==='roda')rodas.push(o);
   if(o.name==='eixo'&&o.position.z<0)eixos.push(o);
   if(o.isSprite||o.name==='asfalto'){o.material=o.material.clone();luzes.push(o)}
  });
  const detalhar=frota56.nivelGT(root,rodas,raio,materiais.cristal);
  const asa=root.getObjectByName('asa'),carcaca=root.getObjectByName('monocoque');
  const reflexos=Object.values(materiais).filter(m=>m.envMap);
  const emitir=combustao56.duplo(carcaca,true);
  let t=0,escuro=false,anterior=0;
  function pintar(cor){materiais.tinta.color.set(cor)}
  function animar(dt,v,steer,braking,noite,boost){
   t+=dt;
   const suave=1-Math.exp(-dt*8.83),velocidade=abs(v),virar=clamp(steer,-1,1);
   if(escuro!==noite){
    escuro=noite;
    for(const m of reflexos)m.envMap=noite?envNoite:envMap
   }
   for(const o of rodas)o.rotation.x=(o.rotation.x-v*dt/raio)%TAU;
   for(const o of eixos)o.rotation.y=virar*.295;
   // A inclinação atua sobre a massa suspensa, sem mover o contato dos pneus.
   const carga=clamp(velocidade/26,0,1),acel=dt>0?clamp((v-anterior)/dt,-13,13):0;
   anterior=v;
   const alvo=braking?-.018*Math.sign(v):boost?.012:.0008*acel;
   carcaca.rotation.x=mix(carcaca.rotation.x,alvo,suave);
   carcaca.rotation.z=mix(carcaca.rotation.z,-virar*clamp(v/22,-1,1)*.018,suave);
   carcaca.position.y=mix(carcaca.position.y,carga*(.004*sin(13*t)+.002*cos(21*t)),suave);
   asa.rotation.x=mix(asa.rotation.x,braking&&velocidade>7?-.216:-.042*carga,suave);
   detalhar();
   materiais.freioGT.color.setHex(braking?0xff9a68:0xd71529);
   materiais.lanterna.color.setHex(braking?0xff3822:0xff0629);
   materiais.re.color.setHex(v<-.34?0xffffff:0x3e484f);
   materiais.led.color.setHex(noite?0xffffff:0xe3faff);
   for(const luz of luzes){
    if(luz.name==='pulso')luz.visible=boost&&!movimentoSuave.matches;
    else if(luz.name==='asfalto')luz.material.opacity=braking?.392:noite?.195:.053;
    else luz.material.opacity=luz.name==='rubor'?(braking?.89:noite?.618:.253):noite?.69:.154
   }
   emitir(t,boost&&!movimentoSuave.matches,clamp(velocidade/33,0,1))
  }
  animar(0,0,0,false,false,false);
  return {root,pintar,animar}
 }
 return {criar}
})();
