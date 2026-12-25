'use strict';
// Orla Térmica • longboard. Coordenadas em metros, frente em −Z.
// O desenho das peças, a estampa de sol e onda e os quatro conjuntos são locais.
const atleta53=(()=>{
 const {sin,cos,abs,min,max,sqrt,PI}=Math,tau=PI*2;
 const sat=x=>max(0,min(x,1)),mix=(a,b,t)=>a+(b-a)*t;
 const curva=x=>{const a=sat(x);return a*a*(3-2*a)};
 const kits=[
  [0xff3275,0x1252c7,0x3ff6ff,0x142052,0xff794e], // Coral
  [0x04c9ba,0x104d72,0xffec48,0x0d2948,0x6df698], // Maré
  [0xff6424,0x7b204c,0xd7ff40,0x32172f,0xffb026], // Caju
  [0x8443f5,0x20204c,0xffc437,0x15132e,0xf344a9]  // Eclipse
 ];
 const rosa=0,azul=1,luz=2,mar=3,sol=4,branco=0xfff8ed,preto=0x121423,
  pele=0xba6742,mel=0xc9754e,cabelo=0x25151d,ouro=0xffb646,aco=0xa6c2d3;
 function criar(){
  const T=THREE,V=(...a)=>new T.Vector3(...a);
  function grupo(nome,pai,x=0,y=0,z=0){
   const g=new T.Group();g.name=nome;g.position.set(x,y,z);
   if(pai)pai.add(g);
   return g;
  }
  const raiz=grupo('Atleta • Sol de Rua'),giro=grupo('Rotação',raiz,0,.10),
    base=grupo('Voo',giro),shape=grupo('Longboard',base),bacia=grupo('Quadril',base),
    tronco=grupo('Camisa',base),cabeca=grupo('Capacete',base),cauda=grupo('Rabo de cavalo',cabeca,0,.082,.105);
  const material=(brilho,cor)=>new T.MeshPhongMaterial({vertexColors:true,shininess:brilho,specular:cor});
  const malha=material(14,0x191526),verniz=material(65,0x686377),lente=material(92,0xbfeeff);
  // Lotes por articulação e acabamento. O kit reaproveita todos os buffers.
  const lotes=[];
  let b;
  function parte(pai,mat=malha){
   b=lotes.find(q=>q.pai===pai&&q.mat===mat);
   if(!b){b={pai,mat,p:[],c:[],i:[]};lotes.push(b)}
  }
  function grade(c,n,m,fn,fechar=false,inverter=false){
   const inicio=b.c.length,w=fechar?n:n+1;
   for(let j=0;j<=m;j++)for(let i=0;i<w;i++){
    const u=i/n,v=j/m,p=fn(u,v);
    b.c.push(typeof c==='function'?c(u,v):c);
    b.p.push(p.x,p.y,p.z);
    if(i===n||j===m)continue;
    const a=inicio+j*w+i,d=inicio+j*w+(i+1)%w;
    if(inverter)b.i.push(a,a+w,d,d,a+w,d+w);
    else b.i.push(a,d,a+w,d,d+w,a+w);
   }
  }
  function peca(c,g,x=0,y=0,z=0,rx=0,ry=0,rz=0){
   const pos=g.attributes.position,base=b.c.length,q=new T.Euler(rx,ry,rz),p=V();
   for(let i=0;i<pos.count;i++){
    p.fromBufferAttribute(pos,i).applyEuler(q);
    b.p.push(p.x+x,p.y+y,p.z+z);b.c.push(c);
   }
   for(const j of g.index.array)b.i.push(j+base);
  }
  function oval(c,x,y,z,rx,ry,rz,rot=0,lados=10,ay=0){
   peca(c,new T.SphereGeometry(1,lados,Math.ceil(lados*.65)).scale(rx,ry,rz),x,y,z,rot,ay);
  }
  function tubo(c,r,p,n=7){
   const l=new T.CatmullRomCurve3(p.map(v=>v.isVector3?v:V(...v)));
   peca(c,new T.TubeGeometry(l,n,r,5));
  }
  function cilindro(c,r,h,x,y,z,eixo='x',n=16){
   peca(c,new T.CylinderGeometry(r,r,h,n),x,y,z,eixo==='z'?PI/2:0,0,eixo==='x'?PI/2:0);
  }
  // Molde de seção variável, com a costura acompanhando a mesma superfície.
  // Anéis [altura, raio lateral, raio sagital, recuo, deslocamento lateral].
  function molde(c,aneis,n=18,sub=2,pot=1){
   const k=aneis.length-1,expo=x=>Math.sign(x)*Math.pow(abs(x),pot);
   function ponto(a,v,e=0){
    const f=k*sat(v),i=min(k-1,Math.floor(f)),t=f-i;
    const val=j=>{
     const u=aneis[i][j]||0,w=aneis[i+1][j]||0;
     const m=(w-(aneis[max(i-1,0)][j]||0))*.5,h=((aneis[min(i+2,k)][j]||0)-u)*.5;
     return u+t*(m+t*(3*(w-u)-2*m-h+t*(2*(u-w)+m+h)));
    };
    return V(val(4)+(max(0,val(1))+e)*expo(sin(a)),val(0),val(3)+(max(0,val(2))+e)*expo(cos(a)));
   }
   grade(c,n,k*sub,(u,v)=>ponto(u*tau,v),true);
   return ponto;
  }
  function faixa(p,c,a,d,v=0,w=1,e=.0015,n=6,m=12){
   grade(c,n,m,(x,y)=>{
    const h=mix(v,w,y),b=typeof a==='function'?a(y):a;
    return p(b+d*x,h,e);
   });
  }
  function aro(p,c,a,d,e=.0015,n=24){faixa(p,c,0,tau,a,d,e,n,2)}
  // Símbolo de sol nascente sobre duas ondas. Aplicação curva na peça.
  function marca(p,t,u,v,esc=1){
   const pos=(x,y,e=.004)=>p(t+u*x,v+y*esc,e);
   grade(luz,20,4,(x,y)=>pos(-.59*cos(PI*x),.18+.092*y*sin(PI*x)));
   for(let i=0;i<2;i++)grade(i?luz:branco,18,2,(x,y)=>
    pos((x-.5)*(i?1.46:2),.09-.062*i+.022*sin(tau*x)+y*.034));
  }
  const rodas=[];
  parte(shape);
  function prancha(u,v,esp=0){
   const z=(.5-v)*1.1,d=abs(z),ext=sat((d-.471)/.079);
   const r=(.131-.017*Math.exp(-(((d-.394)*21)**2))+.009*cos(d*11))*sqrt(1-ext*ext);
   const x=(2*u-1)*r;
   return V(x,.005+.029*sat((d-.393)/.157)**2+.006*(x/.14)**2+esp,z);
  }
  grade(0x23213a,14,88,prancha);
  grade(azul,10,88,(u,v)=>prancha(u,v,-.016),false,true);
  for(const s of [-1,1]){
   const lateral=(c,a,h)=>grade(c,88,1,(u,v)=>prancha((1+s)/2,u,mix(a,h,v)),false,s<0);
   lateral(0xfab96a,-.016,-.009);lateral(mar,-.009,-.006);lateral(rosa,-.006,0);
   for(const lado of [-1,1]){
    const p=(u,v,h)=>prancha(.5+lado*u*.5,.5+s*v*.5,h);
    for(let i=0;i<3;i++)grade([rosa,sol,luz][i],7,4,(u,v)=>
     p(u,.01+.2*u+.063*i+v*.046,.001),false,s*lado<0);
    grade(luz,45,1,(u,v)=>p(.925+v*.055,u,.001),false,s*lado>0);
    grade(rosa,9,11,(u,v)=>p(u,.76+.135*u+v*(.24-.135*u),.0012),false,s*lado<0);
    grade(sol,10,7,(u,v)=>p(u,.865+.08*u+v*.035,.002),false,s*lado<0);
    grade(luz,12,10,(u,v)=>p(u,.02+u*.28+v*.18,-.017),false,s*lado>0);
    grade(rosa,12,10,(u,v)=>p(u,.23+u*.28+v*.31,-.017),false,s*lado>0);
    for(const a of [-1,1])cilindro(aco,.006,.008,lado*.029,.003,.382*s+.028*a,'y',8);
   }
  }
  parte(shape,verniz);
  for(const s of [-1,1]){
   const z=s*.386;
   peca(preto,new T.BoxGeometry(.073,.012,.09),0,-.016,z);
   cilindro(aco,.024,.03,0,-.031,z,'y');cilindro(rosa,.028,.014,0,-.036,z,'y');
   cilindro(0x4e6884,.013,.227,0,-.058,z);cilindro(aco,.019,.102,0,-.058,z);
   for(const lado of [-1,1]){
    const roda=grupo('Roda',shape,lado*.106,-.058,z);
    rodas.push(roda);parte(roda);
    cilindro(rosa,.042,.049,0,0,0,'x',24);
    for(const a of [-1,1]){
     cilindro(sol,.040,.006,a*.025,0,0,'x',24);
     cilindro(mar,.028,.004,a*.028,0,0);
     cilindro(luz,.022,.004,a*.03,0,0);
     cilindro(aco,.012,.007,a*.034,0,0,'x',6);
    }
    for(let i=0;i<3;i++)cilindro(branco,.004,.002,lado*.029,.033*cos(2.09*i),.033*sin(2.09*i),'x',6);
    parte(shape,verniz);
   }
  }
  // Jaqueta leve de manga curta sobre bermuda de compressão.
  parte(bacia);
  const short=molde(azul,[[-.087,.066,.056,.013],[-.055,.153,.109,.019],
    [.004,.173,.133,.014],[.055,.162,.122,.006],[.086,.153,.117],[.114,.148,.112]],28,3);
  aro(short,mar,.69,1,.002);aro(short,luz,.75,.775,.003);
  for(const s of [-1,1]){
   faixa(short,mar,y=>s*(1.53-.54*y)-.33,.66,.2,.69);
   faixa(short,rosa,y=>s*(1.23-.55*y)-.05,.1,.2,.69,.003);
  }
  parte(tronco);
  molde(pele,[[.465,.074,.066],[.545,.055,.056],[.635,.056,.057,-.007]],18);
  const blusa=molde(rosa,[[.075,.142,.11],[.093,.148,.111],[.13,.136,.102],
   [.16,.143,.101,-.004],[.193,.128,.093],[.247,.132,.097],[.306,.143,.111,-.006],
   [.368,.158,.124,-.019],[.427,.17,.115,-.012],[.475,.183,.096],[.502,.163,.084],
   [.525,.098,.07],[.536,.07,.065],[.544,.068,.063]],36,3);
  aro(blusa,mar,0,.094,.002,36);aro(blusa,luz,.051,.07,.003,36);
  aro(blusa,azul,.858,1,.002,36);aro(blusa,branco,.942,.975,.003,36);
  for(const s of [-1,1]){
   faixa(blusa,azul,y=>s*(.98+y*.88)-.397,.795,.096,.742,.002,9,26);
   faixa(blusa,luz,y=>s*(.564+y*.88)-.046,.092,.096,.742,.003,3,26);
   faixa(blusa,sol,y=>s*(.405+y*.87)-.104,.208,.096,.72,.002,5,26);
   for(let i=0;i<20;i++){
    const f=i/20;
    faixa(blusa,branco,y=>s*(.274+.86*(f+y*.028))-.007,.014,.112+.59*f,.112+.59*(f+.028),.003,1,1);
   }
   for(let j=0;j<3;j++)faixa(blusa,[branco,sol,luz][j],y=>
    s*(1.5+.18*j-.49*y)-.05,.1,.704,.855,.003,3,9);
  }
  faixa(blusa,mar,PI-.025,.05,.092,1,.003,3,34);
  faixa(blusa,branco,PI-.007,.014,.092,1,.004,1,34);
  marca(blusa,0,.87,.33,1.18);
  marca(blusa,2.61,.243,.586,.33);
  // Costura alta, refletivo e puxador do zíper.
  faixa(blusa,mar,-.73,1.46,.741,.778,.002,17,2);
  faixa(blusa,luz,-.23,.46,.749,.77,.004,8,2);
  oval(aco,0,.474,-.102,.009,.018,.007);
  parte(cabeca);
  // Alturas relativas à articulação cervical. A frente do rosto está em −Z.
  molde(mel,[[-.019,.014,.027,-.056],[-.01,.041,.051,-.035],[.014,.064,.067,-.019],
   [.045,.075,.081,-.01],[.078,.08,.086,-.003],[.125,.08,.084],[.17,.061,.062],
   [.19,.031,.046]],28,3,.88);
  oval(pele,0,.056,-.089,.013,.026,.011,.13);
  oval(mel,0,.042,-.098,.013,.01,.009);
  tubo(0x762433,.0035,[[-.023,.022,-.085],[0,.02,-.09],[.023,.023,-.085]]);
  tubo(0xa53d42,.004,[[-.014,.017,-.086],[0,.016,-.09],[.014,.017,-.086]]);
  oval(cabelo,0,.097,.043,.089,.105,.076,0,18);
  for(const s of [-1,1]){
   oval(mel,s*.078,.059,.001,.015,.029,.019,-.22);
   oval(ouro,s*.088,.036,.001,.007,.007,.007);
   tubo(cabelo,.009,[[s*.078,.131,-.055],[s*.076,.087,-.042],[s*.078,.05,-.029]]);
   tubo(preto,.0045,[[s*.085,.108,.056],[s*.087,.039,.025],[s*.06,.005,-.025],[s*.035,-.015,-.039],[0,-.021,-.041]]);
   tubo(preto,.0045,[[s*.083,.104,-.041],[s*.085,.046,-.025],[s*.058,.002,-.029]]);
   oval(rosa,s*.081,.032,-.022,.007,.011,.011);
  }
  const forro=molde(preto,[[.089,.088,.101,.014],[.103,.095,.109,.011],[.125,.096,.106]],28);
  aro(forro,azul,.22,.52,.001,28);
  parte(cabeca,verniz);
  const casco=molde(rosa,[[.101,.097,.114,.007],[.113,.104,.12,.005],[.144,.105,.118,.006],
    [.179,.097,.11,.01],[.209,.077,.084,.011],[.23,.045,.05,.013],[.237,0,0,.014]],36,3);
  aro(casco,mar,0,.113,.001,36);aro(casco,luz,.09,.126,.002,36);
  marca(casco,0,.55,.162,1.18);
  for(const s of [-1,1]){
   faixa(casco,azul,y=>s*(1.84-.68*y)-.435,.87,.127,.944,.0013,8,18);
   faixa(casco,branco,y=>s*(1.29-.68*y)-.053,.106,.127,.94,.002,3,18);
   faixa(casco,sol,y=>s*(2.41-.67*y)-.12,.24,.127,.927,.0015,3,18);
   for(let i=0;i<3;i++)faixa(casco,preto,y=>s*(1.62+i*.214-.14*y)-.049,.098,.226,.42,.0028,3,6);
   for(const a of [.31,PI-.32])faixa(casco,mar,s*a-.083,.166,.58,.833,.0016,3,7);
   oval(aco,s*.103,.122,.008,.005,.006,.006);
  }
  oval(mar,0,.108,-.078,.091,.009,.05,.055,18);
  // Óculos esportivos. O gradiente das lentes representa o horizonte costeiro.
  parte(cabeca,lente);
  function visor(u,v,e){
   const a=(u-.5)*2.47,r=.105+e;
   return V(.86*r*sin(a),.057+.027*abs(2*u-1)**4+.011*Math.exp(-((a*6)**2))+
    v*(.043-.02*abs(2*u-1)**4),-r*cos(a));
  }
  grade((u,v)=>v<.25?0x133569:v<.47?0x0776ab:v<.54?0x91f9ff:v<.82?0x1678b2:0x123279,
   28,10,(u,v)=>visor(u,v,0),false,true);
  for(const h of [0,1])tubo(h?mar:azul,h?.0042:.0026,Array.from({length:9},(_,i)=>visor(i/8,h,.001)),20);
  for(const s of [-1,1])tubo(preto,.004,[[s*.081,.09,-.04],[s*.086,.088,.002],[s*.079,.083,.029]]);
  // Mechas com seções afiladas, presas por uma faixa do conjunto.
  parte(cauda);
  oval(cabelo,0,0,.008,.052,.05,.042);
  cilindro(luz,.035,.03,0,.003,.035,'z');
  cilindro(rosa,.036,.017,0,.003,.035,'z');
  for(let j=0;j<10;j++){
   const a=j*2.4,x=.032*sin(a),z=.024*cos(a),r=.021+.004*cos(2*a);
   molde([cabelo,0x432023,0x301922,0x532921,0x2b131e][j%5],[
    [-.333+.036*sin(3*a),.001,.002,.185+z*1.9,x*1.62-.032],
    [-.273,r*.72,r*.78,.149+z*1.8,x*1.68-.009],
    [-.199,r,r,.14+z*1.56,x*1.44+.018],[-.123,r*1.12,r*1.2,.139+z*1.63,x*1.17],
    [-.061,r*1.1,r*1.2,.117+z*1.63,x*1.19],[-.018,r,r,.089+z,x],
    [.011,.014,.015,.055+z*.49,.51*x],[.019,.011,.01,.07+z,.33*x]],9,2);
  }
  const membros=[-1,1].map(s=>{
   const coxa=grupo('Coxa',base),canela=grupo('Canela',base),joelho=grupo('Joelheira',base),
    tenis=grupo('Tênis',base),braco=grupo('Braço',base),ante=grupo('Antebraço',base),mao=grupo('Luva',base);
   parte(coxa);
   molde(pele,[[-.458,.039,.05],[-.416,.058,.055],[-.375,.066,.062,.004],
    [-.32,.072,.072,.004],[-.276,.08,.081],[-.19,.086,.089]],18);
   const bermuda=molde(azul,[[-.278,.081,.081],[-.244,.084,.087],[-.182,.093,.098],
    [-.109,.098,.111,.008,-s*.005],[-.039,.099,.121,.014,-s*.008],
    [.015,.09,.109,.016,-s*.01],[.062,.056,.067,.006]],22,3);
   aro(bermuda,mar,0,.146,.002);aro(bermuda,luz,.046,.078,.003);
   faixa(bermuda,mar,y=>s*(1.97-.47*y)-.37,.74,.152,.81,.002);
   faixa(bermuda,rosa,y=>s*(1.63-.49*y)-.094,.188,.15,.837,.003);
   faixa(bermuda,sol,y=>s*(1.429-.49*y)-.039,.078,.15,.837,.003);
   faixa(bermuda,branco,s*1.75-.21,.42,.22,.28,.004,5,2);
   parte(canela);
   molde(pele,[[-.428,.033,.037,.004],[-.36,.034,.04,.006],[-.285,.039,.043,.008],
    [-.19,.051,.059,.014],[-.14,.055,.064,.012],[-.09,.053,.054,.004],[-.048,.046,.049],
    [.006,.051,.053]],16);
   const meia=molde(branco,[[-.456,.039,.042],[-.382,.04,.044,.006],
    [-.32,.041,.047,.008],[-.276,.044,.049,.009],[-.267,.045,.051,.01]],16);
   aro(meia,rosa,.533,.673);aro(meia,azul,.735,.846);
   parte(joelho);
   const cinta=molde(mar,[[-.09,.056,.059,.004],[-.077,.06,.062,.004],[-.032,.061,.063],
    [.017,.064,.065],[.069,.071,.071],[.086,.072,.072]],18);
   aro(cinta,preto,.055,.244);aro(cinta,preto,.744,.946);
   for(const a of [.21,.913])aro(cinta,rosa,a,a+.031,.003,18);
   oval(preto,0,0,-.044,.074,.099,.048,0,14);
   oval(azul,0,0,-.052,.065,.084,.049,0,14);
   oval(mar,0,0,-.058,.061,.081,.047,0,14);
   for(const i of [-1,1]){
    oval(aco,i*.05,0,-.085,.006,.006,.006);
    tubo(luz,.003,[[i*.034,.037,-.091],[i*.021,.026,-.1],[0,.017,-.105]],3);
   }
   parte(tenis);
   // A sola é assimétrica no eixo do pé. A biqueira sobe e o calcanhar é mais estreito.
   const sola=molde(branco,[[-.083,.045,.124,-.048],[-.079,.055,.132,-.053],
    [-.071,.058,.14,-.057],[-.057,.059,.142,-.057],[-.049,.056,.139,-.057]],22,2,.66);
   aro(sola,mar,.14,.49,.001);
   for(const h of [-1,1])for(let j=0;j<6;j++){
    peca(azul,new T.BoxGeometry(.009,.009,.005),h*.056,-.07,.007-j*.021);
   }
   const cabedal=molde(azul,[[-.05,.057,.138,-.056],[-.036,.058,.139,-.056],
    [-.02,.056,.135,-.052],[-.009,.052,.105,-.024],[.009,.05,.084,-.01],
    [.034,.048,.064,0],[.045,.046,.052,.003]],24,2,.76);
   aro(cabedal,mar,.82,1,.002);
   faixa(cabedal,rosa,-.89,1.78,.02,.747,.002,10);
   faixa(cabedal,branco,PI-.634,1.268,0,.32,.002,10,6);
   for(const a of [-1,1]){
    tubo(luz,.0055,[[a*.054,-.012,.012],[a*.056,-.019,-.042],[a*.053,-.033,-.092]],6);
    tubo(rosa,.004,[[a*.053,-.036,-.013],[a*.058,-.027,-.049],[a*.049,-.024,-.099]],6);
   }
   for(let j=0;j<4;j++)tubo(branco,.0038,[[-.036,-.019+.012*j,-.126+.021*j],
    [0,-.009+.012*j,-.135+.021*j],[.036,-.018+.012*j,-.125+.021*j]],5);
   oval(luz,0,.031,-.067,.019,.009,.011,.79);
   parte(braco);
   molde(mel,[[-.314,.03,.032],[-.286,.037,.038],[-.24,.04,.039],[-.187,.045,.05],
    [-.132,.052,.056],[-.067,.052,.057]],16);
   const manga=molde(rosa,[[-.153,.057,.062],[-.128,.06,.064],[-.065,.064,.071],
    [-.008,.072,.073],[.034,.061,.057],[.055,.029,.031],[.057,.005,.005]],20,2);
   aro(manga,azul,0,.18);aro(manga,branco,.06,.109,.003);
   faixa(manga,luz,s*1.63-.13,.26,.18,.807,.003);
   faixa(manga,sol,s*1.63+.15,.24,.18,.807,.003);
   parte(ante);
   molde(mel,[[-.283,.024,.024],[-.258,.026,.025],[-.221,.028,.028],
    [-.167,.032,.032],[-.1,.041,.041],[-.066,.043,.044],[-.017,.036,.038],
    [.009,.037,.039],[.034,.019,.023]],16);
   const pulso=molde(mar,[[-.279,.032,.032],[-.242,.033,.034],[-.213,.035,.035],[-.199,.034,.035]],16);
   aro(pulso,rosa,.34,.87);aro(pulso,luz,.47,.65,.003);
   if(s<0){
    oval(preto,-.03,-.226,0,.014,.026,.024);
    oval(luz,-.042,-.226,0,.005,.019,.016);
   }
   parte(mao);
   const luva=molde(mar,[[-.094,.021,.029,.005],[-.083,.024,.042],
    [-.052,.024,.044],[-.023,.023,.037],[.008,.029,.029]],14);
   faixa(luva,azul,s*1.57-.98,1.96,.11,.75,.002);
   faixa(luva,luz,s*1.57-.3,.6,.21,.43,.003,5,3);
   for(let j=0;j<4;j++){
    const z=-.028+.018*j,h=[.144,.149,.146,.14][j];
    tubo(mel,.009,[[0,-.079,z],[s*.002,-.105,z],[0,-.126,z],
     [-s*.011,-h+.002,z-.001],[-s*.034,-h,z]],8);
    oval(mel,-s*.034,-h,z,.009,.009,.009,0,6);
   }
   tubo(mel,.012,[[0,-.03,-.029],[-s*.011,-.064,-.051],[-s*.029,-.098,-.054]]);
   oval(mel,-s*.029,-.098,-.054,.012,.012,.012,0,7);
   return {s,coxa,canela,joelho,tenis,braco,ante,mao};
  });
  let atual=-1;
  for(const l of lotes){
   const g=new T.BufferGeometry();
   g.setAttribute('position',new T.Float32BufferAttribute(l.p,3));g.setIndex(l.i);
   g.computeVertexNormals();l.cor=new T.BufferAttribute(new Float32Array(l.p.length),3);
   g.setAttribute('color',l.cor);
   const m=new T.Mesh(g,l.mat);m.name=l.pai.name;m.castShadow=true;
   l.pai.add(m);delete l.p;delete l.i;
  }
  function estilo(i=0){
   const k=(i|0)&3;
   if(k===atual)return;
   atual=k;
   const paleta=kits[k],cache=new Map();
   for(const {c,cor} of lotes){
    for(let j=0;j<c.length;j++){
     const id=c[j];
     if(!cache.has(id))cache.set(id,new T.Color(paleta[id]??id));
     cache.get(id).toArray(cor.array,j*3);
    }
    cor.needsUpdate=true;
   }
  }
  // Cinemática inversa de dois segmentos. O polo escolhe o plano de flexão.
  // O eixo local −Y aponta para a próxima articulação, −Z para a patela.
  const matriz=new T.Matrix4(),x=V(),y=V(),z=V(),dir=V(),junta=V(),fim=V(),polo=V();
  function alinhar(obj,a,b,frente,comprimento){
   obj.position.copy(a);
   y.subVectors(a,b);
   obj.scale.y=y.length()/comprimento;
   y.normalize();x.crossVectors(frente,y).normalize();z.crossVectors(x,y);
   obj.quaternion.setFromRotationMatrix(matriz.makeBasis(x,y,z));
  }
  function resolver(a,b,j,origem,destino,dobra,l,h){
   dir.subVectors(destino,origem);
   const d=min(l+h-.002,dir.length());
   dir.normalize();
   fim.copy(origem).addScaledVector(dir,d);
   polo.copy(dobra).addScaledVector(dir,-dobra.dot(dir)).normalize();
   const u=(l*l-h*h+d*d)/(2*d);
   junta.copy(origem).addScaledVector(dir,u).addScaledVector(polo,sqrt(max(0,l*l-u*u)));
   if(!j)polo.negate();
   alinhar(a,origem,junta,polo,l);alinhar(b,junta,fim,polo,h);
   if(j){
    j.position.copy(junta);j.quaternion.copy(a.quaternion).slerp(b.quaternion,.5);
   }
  }
  // A cintura acompanha a coluna pela borda superior e o quadril pela inferior.
  // A cópia de repouso impede que o movimento acumule erro entre os quadros.
  const cintura=bacia.children[0].geometry,repouso=cintura.attributes.position.clone(),
   normal=cintura.attributes.normal.clone(),q=new T.Quaternion(),r=new T.Quaternion(),
   art=V(0,.095,0),ponto=V();
  cintura.attributes.position.setUsage(T.DynamicDrawUsage);
  cintura.attributes.normal.setUsage(T.DynamicDrawUsage);
  cintura.boundingSphere=new T.Sphere(V(),.3);
  function ajustarCintura(){
   tronco.position.copy(art).applyQuaternion(bacia.quaternion).add(bacia.position)
    .sub(ponto.copy(art).applyQuaternion(tronco.quaternion));
   q.copy(bacia.quaternion).invert().multiply(tronco.quaternion);
   const {position:p,normal:n}=cintura.attributes;
   for(let i=0;i<repouso.count;i++){
    ponto.fromBufferAttribute(repouso,i);
    r.identity().slerp(q,curva((ponto.y+.03)/.115));
    ponto.sub(art).applyQuaternion(r).add(art).toArray(p.array,3*i);
    ponto.fromBufferAttribute(normal,i).applyQuaternion(r).toArray(n.array,3*i);
   }
   p.needsUpdate=n.needsUpdate=true;
  }
  const origem=V(),alvo=V(),dobra=V(),pe=V(),grip=V(.154,.12,.017);
  let tempo,passo=0,rodagem=0;
  function atualizar(t=0,v=0,virar=0,salto=-1,truque=0,freio=false,pouso=0,suave=false){
   const dt=min(.09,max(0,t-(tempo??t)));
   tempo=t;
   const mov=sat(abs(v)/16),ar=salto>=0,h=ar?sin(PI*sat(salto)):0,
    saltoAlto=curva(h),grab=truque===3?saltoAlto:0,flip=truque===1?saltoAlto:0,
    aten=suave?.38:1,balanco=sin(t*2.45)*aten,resp=sin(t*3.03)*aten,
    lado=virar*curva(abs(v)*.55)*(1-grab),curvaForte=abs(lado),
    parar=freio&&!ar?curva(abs(v)*.67):0,leve=ar?1-curva(h*4):1;
   // Passada apoiada, extensão e recuperação seguidas de uma fase de deslize.
   passo=(passo+dt*(.57+.074*min(abs(v),7)))%1;
   const p=passo*(suave?1.38:1.73),busca=curva(v/.85)*curva((8-v)/3.6)*(1-.68*curvaForte)*leve*(1-parar);
   const passoAtivo=busca*curva(p/.17)*curva((1-p)/.23),forca=curva((p-.24)/.39),
    apoio=curva((p-.14)/.13)*curva((.735-p)/.13),swing=passoAtivo*(forca*2-1),
    carga=parar+passoAtivo,impacto=sat(pouso)*(ar?0:1);
   giro.rotation.y=ar&&truque===2?tau*curva(salto):0;
   base.rotation.set(.185*h*cos(PI*salto)+.19*grab,0,-.44*grab+.16*h*lado);
   const inclinacao=.081*lado*(1-h);
   shape.rotation.z=inclinacao+(ar&&truque===1?tau*curva((salto-.11)/.78):0);
   rodagem=(rodagem-v*dt/.042)%tau;
   for(const r of rodas){
    r.rotation.set(rodagem,0,-inclinacao,'ZXY');
    // As rodas acompanham a torção do eixo no solo.
    r.position.y=(-.058-sin(inclinacao)*r.position.x)/cos(inclinacao);
   }
   const flex=.104*mov+.06*curvaForte+.129*parar+.085*passoAtivo+.12*impacto+.14*saltoAlto;
   bacia.position.set(mix(-.112*lado-.007*balanco-.033*carga,-.153,grab),
     mix(.891-flex+.004*resp+.031*flip,.449,grab),
     mix(.019+.058*parar-.08*passoAtivo-.05*mov,.044,grab));
   bacia.rotation.set(0,-1.04+.35*carga-.1*lado,.07*lado+.043*swing,'ZXY');
   tronco.rotation.set(mix(-.11-.395*mov-.12*impacto-.16*passoAtivo-.16*saltoAlto+.115*parar,-.18,grab),
    mix(-.53+.13*swing-.12*lado,-1.09,grab),
    mix(-.083+lado*(.18+.17*mov)+.017*balanco-.044*carga,-1.084,grab),'ZXY');
   ajustarCintura();
   cabeca.position.set(0,.591,-.025).applyQuaternion(tronco.quaternion).add(tronco.position);
   cabeca.rotation.set(-.053-.051*mov-.084*impacto-.187*grab+.024*resp,
    -.093+lado*.29-.63*grab+.045*balanco,.129*lado-.52*grab,'ZXY');
   cauda.rotation.set(-.85*mov+.081*resp+.09*swing-.5*h,.39*lado+.086*balanco,.09*sin(6*t)*aten,'YXZ');
   for(const {s,coxa,canela,joelho,tenis,braco,ante,mao} of membros){
    const tras=s>0,soltar=tras?carga:0;
    origem.set(s*.09,0,.002).applyQuaternion(bacia.quaternion).add(bacia.position);
    pe.set(-.051,.09+.235*flip,s*(.253+.027*flip));
    pe.applyAxisAngle(eixoZ,inclinacao);
    pe.x=mix(pe.x,.245+.046*forca,soltar);
    const fora=curva((pe.x-.173)/.071),contato=parar+apoio*passoAtivo;
    pe.y=mix(pe.y+.032*sin(PI*soltar)+.146*forca*passoAtivo*(1-apoio),-.016,fora*contato);
    pe.z=mix(pe.z,parar?.335:-.278+.826*forca,soltar);
    dobra.set(1,-.05,tras?.32-.96*soltar+.8*grab:-1.51-.35*carga);
    resolver(coxa,canela,joelho,origem,pe,dobra,.432,.432);
    tenis.position.copy(fim);
    tenis.rotation.set(-.42*flip*s-.46*passoAtivo*forca*(1-apoio),tras?-1.46+1.37*soltar:-.76+.35*carga,
     inclinacao*(1-soltar)+s*.175*flip,'ZYX');
    origem.set(s*.17,.464,0).applyQuaternion(tronco.quaternion).add(tronco.position);
    const abrir=.265+.103*mov+.19*curvaForte+.188*saltoAlto+.076*parar;
    alvo.set(s*(abrir-.076*passoAtivo)+.039*balanco-.08*lado,
     -.421+.21*mov+.142*curvaForte+.285*saltoAlto+.055*parar+.036*s*resp+.058*lado*s,
     s*(.182+.17*mov-.32*swing)+.071*balanco-.023);
    alvo.add(origem);
    if(tras)alvo.lerp(grip,grab);
    else alvo.addScaledVector(livre,grab);
    dobra.set(s*.22+.54*grab,-.82,.67+s*.18-(tras?1.22*grab:0));
    resolver(braco,ante,null,origem,alvo,dobra,.293,.262);
    mao.position.copy(fim);
    mao.rotation.set(-s*(.22+.37*mov-.31*swing)*(1-grab),-.35*(1-grab),
     (s*(.25+.61*mov+.49*saltoAlto)+.13*lado)*(tras?1-grab:1),'ZXY');
   }
  }
  const eixoZ=V(0,0,1),livre=V(-.15,.31,-.06);
  estilo(0);atualizar();
  if(typeof especiais56!=='undefined')especiais56.skate(shape,prancha,malha);
  return {raiz,atualizar,estilo};
 }
 return {criar};
})();
