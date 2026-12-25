'use strict';
// Orla Térmica • traje de voo. Referencial local em metros, voo em −Z.
// Os perfis, as estampas e a marca de arraia são originais desta modalidade.
const piloto52=(()=>{
 const {sin,cos,abs,PI,pow,max,min}=Math,tau=2*PI;
 const limite=x=>max(0,min(1,x)),entre=(a,b,u)=>a+(b-a)*u;
 const cores=[
  [0xff491e,0xff962f,0x19e9fb,0x101e3a,0x264267], // Brasa
  [0x00bbc9,0x41f6e6,0xffcf25,0x101938,0x1e4581], // Lagoa
  [0xf91c73,0xff7c9d,0xcafa39,0x281634,0x63335e], // Pitaya
  [0xffb318,0xffed69,0x9356ff,0x16192b,0x3a3951]  // Solar
 ];
 const fogo=0,sol=1,agua=2,mar=3,azul=4,neve=5,preto=6,aco=7;
 function criar(){
  const T=THREE,V=(...a)=>new T.Vector3(...a);
  function grupo(nome,p,x=0,y=0,z=0){
   const o=new T.Group();o.name=nome;o.position.set(x,y,z);if(p)p.add(o);return o;
  }
  const raiz=grupo('Piloto • Arraia'),corpo=grupo('Traje de voo',raiz),
    cabeca=grupo('Capacete',corpo,0,.105,-.49),mochila=grupo('Paraquedas',corpo);
  const material=(brilho,reflexo,op={})=>new T.MeshPhongMaterial({
   vertexColors:true,shininess:brilho,specular:reflexo,...op});
  const pano=material(13,0x181421),casco=material(78,0x79819a),
    borracha=material(24,0x283144),friso=material(35,0x488da1,{emissive:0x053439});
  // Textura de nylon. Dois moldes vetoriais convertidos em dados RGBA locais.
  // A trama, a sombra das células e os pespontos passam pelos mipmaps da GPU.
  function mapa(w,h){
   const tex=new T.DataTexture(new Uint8Array(w*h*4),w,h);
   tex.colorSpace=T.SRGBColorSpace;tex.magFilter=T.LinearFilter;
   tex.generateMipmaps=true;tex.minFilter=T.LinearMipmapLinearFilter;tex.anisotropy=4;
   return tex;
  }
  const tecido=mapa(512,512),ripstop=material(17,0x272333,{map:tecido});
  function tingir(paleta){
   const px=tecido.image.data;
   for(let y=0;y<512;y++)for(let x=0;x<512;x++){
    const cauda=y>=256,u=(x+.5)/512,v=((y%256)+.5)/256;
    const q=cauda?abs(2*u-1):u,b=cauda?v-.48*q:v+.37*q-.15*q*q;
    let id;
    if(cauda){
     id=b<-.08?mar:b<.015?agua:b<.052?neve:b<.28?fogo:b<.36?sol:
      b<.45?mar:b<.5?neve:b<.74?fogo:b<.82?agua:mar;
     if(q>.8)id=mar;
    }else{
     // Raio em negativo atravessando o recorte oblíquo.
     const ponta=v-.47+.55*q,recorte=q+.62*v;
     id=b<.14?mar:b<.175?agua:b<.39?sol:b<.86?fogo:b<.89?sol:
      b<.975?mar:b<1.05?agua:mar;
     if(ponta>0&&ponta<.16+.04*q&&recorte>.53&&recorte<.94)id=mar;
     if(ponta>.02&&ponta<.05+.085*q&&recorte>.59&&recorte<1.05)id=neve;
     if(q>.84&&v>.15)id=q>.9?mar:agua;
     if(q<.08)id=mar;
    }
    if(v>.965)id=v<.98?neve:mar;
    const f=(u*10)%1,d=min(f,1-f),linha=d<.016||abs(v-.95)<.004;
    const traco=(d>.047&&d<.067&&y%6<3)||(abs(v-.955)<.004&&x%7<4);
    const k=(linha?.56:traco?1.53:.85+.16*min(1,d*8)+.045*cos((x-y)*PI/2))
      *(.76+.24*min(1,(1-q)*7))*((x%13===0||y%13===0)?.955:1);
    const c=paleta[id],i=(y*512+x)*4;
    px[i]=min(255,(c>>16)*k);px[i+1]=min(255,((c>>8)&255)*k);
    px[i+2]=min(255,(c&255)*k);px[i+3]=255;
   }
   tecido.needsUpdate=true;
  }
  // Reflexo panorâmico de céu, banco de nuvens e oceano. O vetor de reflexão
  // muda com o olhar e a câmera sem uma segunda renderização da cidade.
  const ceu=mapa(128,64);
  for(let y=0;y<64;y++)for(let x=0;x<128;x++){
   const a=x*tau/128,h=(y-32)/32,d=ceu.image.data,i=(y*128+x)*4;
   const brilho=pow(max(0,cos(a+.9)),36)*Math.exp(-140*(h-.17)**2);
   const faixa=h<0?0:Math.exp(-5*h),onda=sin(h*93+sin(6*a)*3);
   d[i]=min(255,6+211*faixa+255*brilho);
   d[i+1]=min(255,34+191*faixa+14*onda+240*brilho);
   d[i+2]=min(255,82+135*faixa+33*onda+211*brilho);
   d[i+3]=255;
  }
  ceu.mapping=T.EquirectangularReflectionMapping;ceu.needsUpdate=true;
  const visor=material(115,0xc0f6ff,{envMap:ceu,combine:T.MixOperation,reflectivity:.88});

  // Uma geometria por acabamento e articulação, inclusive para os detalhes.
  // Os deslocamentos dos membros são compartilhados pelas bainhas do tecido.
  const lotes=[],moveis=[];
  let pai=corpo,parte='fixa';
  function lote(mat){
   let b=lotes.find(b=>b.pai===pai&&b.mat===mat);
   if(!b){b={pai,mat,p:[],uv:[],i:[],cores:[],pesos:[]};lotes.push(b)}
   return b;
  }
  function vertice(b,p,c,u=0,v=0,pesos){
   b.p.push(p.x,p.y,p.z);b.cores.push(c);b.uv.push(u,v);
   if(!pesos){
    const a=parte==='braco'?limite((abs(p.x)-.18)/.68):0;
    const l=parte==='perna'?limite((p.z-.21)/.9):0;
    pesos=[a,l,0,0];
   }
   b.pesos.push(...pesos);
  }
  function grade(mat,c,n,m,fn,inverter=false,fechar=false){
   const b=lote(mat),base=b.p.length/3,w=fechar?n:n+1;
   for(let j=0;j<=m;j++)for(let i=0;i<w;i++){
    const u=i/n,v=j/m,p=fn(u,v);
    if(p.isVector3)vertice(b,p,c);
    else vertice(b,p[0],c,p[1],p[2],p[3]);
    if(j===m||i===n)continue;
    const a=base+j*w+i,d=base+j*w+(i+1)%w;
    if(inverter)b.i.push(a,d,a+w,d,d+w,a+w);
    else b.i.push(a,a+w,d,d,a+w,d+w);
   }
  }
  function tubo(c,pontos,r=.0025,mat=borracha,n=10){
   const g=new T.TubeGeometry(new T.CatmullRomCurve3(pontos.map(x=>V(...x))),n,r,6);
   const b=lote(mat),base=b.p.length/3;
   for(let i=0;i<g.attributes.position.count;i++)vertice(b,V().fromBufferAttribute(g.attributes.position,i),c);
   for(const i of g.index.array)b.i.push(base+i);
  }
  const leve=typeof eco!=='undefined'&&eco;
  // Ferragens pequenas de seção retangular. Os mesmos pesos das mangas e
  // das pernas são aplicados aos fechos para não soltá-los na curva.
  function peca(c,x,y,z,w,h,d,mat=borracha,rx=0,ry=0,rz=0){
   const b=lote(mat),o=b.p.length/3,rot=new T.Euler(rx,ry,rz);
   const indices=[0,1,3,0,3,2,0,2,6,0,6,4,1,5,7,1,7,3,0,4,5,0,5,1,2,3,7,2,7,6,4,6,7,4,7,5];
   for(let k=0;k<indices.length;k++){
    const i=indices[k];
    vertice(b,V((i&1?w:-w)/2,(i&2?h:-h)/2,(i&4?d:-d)/2).applyEuler(rot).add(V(x,y,z)),c);
    if(k%3===0)b.i.push(o+k+2,o+k+1,o+k)
   }
  }
  // Anéis normais ao eixo longo do molde. Cada fita acompanha a curvatura
  // do painel de origem. A barriga aponta para −Y e o dorso para +Y.
  function molde(c,aneis,mat=pano,s=1,n=18,expo=1){
   const lateral=parte==='braco',k=aneis.length-1;
   const pot=x=>Math.sign(x)*pow(abs(x),expo);
   function ponto(a,v,e=0){
    const i=min(k-1,Math.floor(v)),f=v-i,A=aneis[i],B=aneis[i+1];
    // Interpolação cúbica do molde nas articulações sem mover os anéis.
    const val=j=>{
     const a=A[j]||0,b=B[j]||0;
     if(!f||f===1)return f===1?b:a;
     const p=(aneis[i-1]||A)[j]||0,q=(aneis[i+2]||B)[j]||0;
     return entre(a,b,f)+f*(1-f)*.5*((1-f)*(2*a-p-b)+f*(2*b-a-q));
    };
    const l=val(0),r=val(3)+(val(1)+e)*pot(sin(a)),y=val(4)+(val(2)+e)*pot(cos(a));
    return lateral?V(s*l,y,-r):V(s*r,y,l);
   }
   function fita(cor,i,j,a=-PI,b=PI,e=.0025,acab=mat,div=n){
    const volta=b-a>=tau-.001;
    grade(acab,cor,div,2*(j-i),(u,v)=>ponto(entre(a,b,u),entre(i,j,v),e),s<0,volta);
   }
   fita(c,0,k,-PI,PI,0);
   // Fechos independentes preservam as normais da lateral até o último anel.
   for(const v of [0,k]){
    const b=lote(mat),base=b.p.length/3,inverte=(v===k)!==(s<0);
    vertice(b,ponto(0,v).lerp(ponto(PI,v),.5),c);
    for(let j=0;j<n;j++){
     vertice(b,ponto(tau*j/n,v),c);
     const i=base+1+j,d=base+1+(j+1)%n;
     b.i.push(base,inverte?d:i,inverte?i:d);
    }
   }
   fita.ponto=ponto;return fita;
  }
  function oval(c,x,y,z,rx,ry,rz,mat=borracha,n=12){
   const b=lote(mat),base=b.p.length/3,g=new T.SphereGeometry(1,n,Math.max(5,Math.floor(n*.65)));
   for(let j=0;j<g.attributes.position.count;j++)vertice(b,V().fromBufferAttribute(g.attributes.position,j).multiply(V(rx,ry,rz)).add(V(x,y,z)),c);
   for(const i of g.index.array)b.i.push(i+base);
  }
  // Ombros, região lombar e quadris.
  const macacao=molde(mar,[
   [-.372,.066,.059,0,.041],[-.335,.162,.096,0,.026],[-.28,.222,.119,0,.015],
   [-.215,.211,.128],[-.11,.176,.117],[.02,.149,.095],[.119,.145,.097],
   [.196,.178,.11],[.26,.181,.106],[.313,.143,.078],[.337,.072,.045]
  ],pano,1,26);
  macacao(fogo,1,4);macacao(azul,4,6);macacao(preto,6,7);
  oval(preto,0,.061,-.357,.106,.086,.115);
  for(const s of [-1,1]){
   const cinta=[[s*.077,.143,-.186],[s*.131,.12,-.275],[s*.14,.04,-.342],
    [s*.123,-.068,-.29],[s*.118,-.108,-.173],[s*.159,-.063,.014],[s*.117,.105,.113]];
   tubo(preto,cinta,.024,borracha,18);
   tubo(azul,cinta.map(([x,y,z])=>[x+s*.009,y,z-.005]),.017,borracha,18);
   tubo(aco,[[s*.096,.128,-.238],[s*.139,.125,-.216],[s*.152,.101,-.24],
    [s*.114,.111,-.259],[s*.096,.128,-.238]],.006,casco);
   tubo(mar,[[s*.101,.091,.137],[s*.181,.022,.207],[s*.171,-.055,.276],[s*.089,-.099,.245],[s*.027,-.066,.307]],.022);
   oval(aco,s*.166,.031,.132,.018,.032,.03,casco);
  }
  tubo(preto,[[-.142,-.084,-.188],[0,-.137,-.19],[.142,-.084,-.188]],.013);
  oval(aco,.018,-.139,-.19,.032,.01,.019,casco);

  // Contêiner dorsal com abas sobrepostas, vivo refletivo, alça e fechos.
  pai=mochila;
  const saco=molde(preto,[
   [-.301,.078,.018,0,.118],[-.268,.119,.042,0,.131],[-.169,.134,.062,0,.139],
   [-.065,.132,.067,0,.142],[.05,.124,.071,0,.126],[.147,.121,.053,0,.124],
   [.192,.101,.032,0,.116],[.202,.084,.015,0,.116]
  ],borracha,1,24,.56);
  saco(azul,1,6,-1.85,1.85,.002,borracha,22);
  saco(mar,2,4,-1.29,1.29,.005,borracha,18);
  saco(fogo,4,6,-1.12,1.12,.004,pano,18);
  saco(neve,4,5,-.21,.21,.008,pano,5);
  for(const s of [-1,1]){
   const lateral=[[.075,.14,-.296],[.117,.159,-.235],[.129,.178,-.129],[.121,.18,.007],[.113,.155,.116],[.099,.136,.184]];
   tubo(preto,lateral.map(([x,y,z])=>[s*x,y,z]),.008);
   tubo(agua,lateral.map(([x,y,z])=>[s*x,y+.006,z]),.004,friso);
   tubo(mar,[[s*.023,.211,.046],[s*.09,.19,.083],[s*.115,.158,.116]],.007);
   oval(aco,s*.052,.202,.069,.009,.006,.009,casco,8);
   tubo(preto,[[s*.032,.186,-.237],[s*.082,.177,-.208],[s*.112,.153,-.164]],.009);
   const lado=new T.CatmullRomCurve3(Array.from({length:15},(_,j)=>saco.ponto(s*.8,1+j*5/14,.009)));
   for(let i=1;i<(leve?13:26);i++){
    const u=i/(leve?13:26),p=lado.getPoint(u),t=lado.getTangent(u);
    peca(i%3?aco:neve,p.x,p.y,p.z,.008,.003,.004,borracha,-t.y,t.x,-s*.42)
   }
   tubo(preto,[[s*.09,.17,-.194],[s*.107,.193,-.157],[s*.112,.205,-.041],[s*.108,.195,.032],[s*.071,.18,.116]],.005);
   for(const [z,y,rx] of [[-.156,.198,-.14],[.029,.196,.17]]){
    peca(mar,s*.104,y,z,.037,.014,.057,borracha,rx,0,-s*.24);
    peca(aco,s*.102,y+.007,z,.037,.009,.037,borracha,rx,0,-s*.24);
    peca(preto,s*.102,y+.012,z,.025,.008,.025,borracha,rx,0,-s*.24);
    peca(fogo,s*.1,y+.017,z,.012,.006,.027,borracha,rx,0,-s*.24)
   }
   // Mosquetão, passador e reserva de fita junto ao quadril.
   tubo(aco,[[s*.131,.105,.119],[s*.16,.096,.142],[s*.169,.087,.109],[s*.14,.093,.087],[s*.131,.105,.119]],.005,casco,9);
   tubo(mar,[[s*.144,.094,.143],[s*.148,.078,.168],[s*.117,.075,.197]],.011);
   peca(aco,s*.16,.093,.126,.013,.012,.023,casco,-.21,s*.08);
   peca(mar,s*.063,.189,.127,.029,.012,.047,borracha,.38);
   peca(aco,s*.063,.197,.129,.016,.005,.016,borracha,.38)
  }
  tubo(fogo,[[.102,.141,.145],[.148,.152,.159],[.146,.139,.198],[.09,.12,.189]],.012);
  // Arraia dupla. Desenho positivo recortado sobre a aba central.
  function marca(c,y,z,t){
   for(const s of [-1,1]){
    const a=[[0,-.071],[.109,-.018],[.049,-.01],[.014,.049],[0,.092]];
    const b=lote(pano),base=b.p.length/3;
    for(const [x,d] of a)vertice(b,V(s*x*t,y-.008*(x*t/.1)**2,z+d*t),c);
    for(let i=1;i<a.length-1;i++)b.i.push(base,base+(s<0?i:i+1),base+(s<0?i+1:i));
   }
  }
  marca(neve,.222,-.066,1);marca(agua,.225,-.067,.59);
  tubo(preto,[[-.033,.164,.169],[0,.168,.192],[.033,.164,.169]],.009);
  tubo(sol,[[-.095,.149,-.253],[-.042,.185,-.25],[0,.19,-.251],[.042,.185,-.25],[.095,.149,-.253]],.006,pano,15);
  peca(preto,0,.185,-.217,.084,.017,.052,borracha,-.25);
  for(let k=-2;k<=2;k++)peca(k===0?agua:aco,k*.013,.194,-.216,.007,.004,.029,friso,-.25);
  // A cabeça é articulada separadamente, com recortes de ventilação,
  // botões laterais da viseira e gola sobre a nuca.
  pai=cabeca;
  const capacete=molde(neve,[
   [-.133,.058,.067,0,-.008],[-.114,.096,.105],[-.064,.123,.134],
   [.003,.13,.146],[.062,.122,.135,0,.003],[.107,.091,.112,0,.006],
   [.133,.054,.066,0,.015],[.144,.008,.011,0,.021]
  ],casco,1,36);
  capacete(mar,1,7,-.78,.78,.002,casco,15);
  capacete(fogo,1,7,-.51,.51,.004,casco,11);
  capacete(agua,2,7,-.095,.095,.006,friso,4);
  oval(preto,0,-.103,.004,.11,.038,.106);
  for(const s of [-1,1]){
   oval(mar,s*.12,-.015,-.012,.019,.051,.057,borracha,18);
   oval(aco,s*.135,-.014,-.013,.008,.026,.026,casco);
   oval(agua,s*.142,-.014,-.013,.004,.017,.017,friso);
   tubo(mar,[[s*.087,.092,-.063],[s*.096,.099,-.021],[s*.097,.097,.027]],.008);
   tubo(mar,[[s*.053,.072,.116],[s*.067,.052,.114],[s*.084,.025,.102]],.006);
   oval(preto,s*.146,-.014,-.013,.005,.012,.012,borracha,8);
   for(let i=0;i<6;i++){
    const a=i*tau/6;
    peca(aco,s*.137,-.014+.036*sin(a),-.012+.037*cos(a),.006,.006,.006,casco,a)
   }
   const nuca=[[s*.123,.002,-.011],[s*.121,.028,.029],[s*.094,.048,.087],[s*.048,.053,.125]];
   tubo(preto,nuca,.005,borracha,9);
   tubo(aco,nuca.map(([x,y,z])=>[x,y+.004,z]),.0018,casco,9);
   if(!leve)for(let k=0;k<4;k++){
    peca(preto,s*(.074-k*.007),.092+k*.006,.049+k*.006,.024,.009,.011,borracha,.37,s*.31,-s*.62)
   }
  }
  peca(mar,0,.049,.125,.104,.039,.019,borracha,.436);
  peca(preto,0,.051,.135,.076,.026,.01,borracha,.436);
  for(let i=-2;i<=2;i++)peca(i===0?agua:fogo,i*.014,.051,.142,.009,.011,.004,friso,.436);
  function frente(u,v,d){
   const a=entre(-1.46,1.46,u),b=entre(-.64,.69,v)*(1-.46*pow(abs(2*u-1),3));
   return V((.136+d)*sin(a)*cos(b),(.151+d)*sin(b)-.009,-(.175+d)*cos(a)*cos(b)-.012);
  }
  grade(borracha,preto,30,14,(u,v)=>frente(u,v,0));
  grade(visor,agua,30,14,(u,v)=>frente(.025+.95*u,.061+.88*v,.004));
  for(const f of [.05,.96]){
   const junta=Array.from({length:19},(_,i)=>frente(.016+.968*i/18,f,.005).toArray());
   tubo(f>.5?aco:mar,junta,.0031,casco,21)
  }
  tubo(mar,[[-.078,-.079,-.082],[0,-.108,-.119],[.078,-.079,-.082]],.013);

  pai=corpo;
  for(const s of [-1,1]){
   parte='braco';
   // A manga acompanha a extensão do antebraço. A ponta da luva é formada
   // por quatro dedos semifletidos e polegar opositor no bordo de ataque.
   const manga=molde(fogo,[
    [.147,.076,.077,.269,.018],[.22,.104,.102,.259,.012],[.293,.092,.093,.226,.006],
    [.373,.077,.079,.195,.009],[.463,.073,.067,.158,.012],[.522,.071,.066,.127,.018],
    [.559,.075,.069,.11,.021],[.62,.07,.061,.074,.023],[.725,.055,.05,.033,.02],
    [.797,.049,.041,.003,.014],[.842,.047,.038,-.011,.009]
   ],pano,s,22);
   manga(sol,1,3);manga(mar,3,4);manga(neve,4,5);manga(mar,5,7);manga(azul,8,9);manga(mar,9,10);
   manga(agua,1,9,.51,.8,.005,friso,4);
   manga(mar,1,9,-1.95,-1.39,.004,borracha,6);
   manga(neve,1,9,-1.32,-1.19,.004,pano,3);
   manga(mar,1,3,-.39,-.22,.003,borracha,3);
   manga(neve,1,3,-.313,-.281,.004,pano,2);
   for(let k=0;k<4;k++){
    const p=manga.ponto(0,1.3+.242*k,.004);
    peca(k===0?agua:mar,p.x,p.y,p.z,.009,.006,.034,pano,.07,-s*.46,-s*.23)
   }
   peca(preto,s*.692,.072,-.044,.039,.012,.073,borracha,.08,-s*.33,-s*.05);
   peca(aco,s*.692,.079,-.044,.025,.007,.053,casco,.08,-s*.33,-s*.05);
   peca(mar,s*.692,.083,-.044,.016,.003,.042,borracha,.08,-s*.33,-s*.05);
   oval(azul,s*.552,.072,-.11,.065,.025,.054);
   for(const x of [.538,.562])tubo(agua,[[s*(x-.007),.093,-.13],[s*x,.098,-.11],[s*x,.094,-.091]],.003,friso,4);
   oval(mar,s*.886,.002,.028,.082,.037,.057);
   oval(fogo,s*.875,.028,.027,.055,.016,.047,pano);
   for(let j=0;j<4;j++){
    const z=-.009+j*.025,l=[.988,1,.991,.975][j];
    tubo(preto,[[s*.91,.014,z],[s*.946,.019,z+.005],[s*l,.01,z+.022],[s*(l+.004),-.012,z+.026]],.013,borracha,6);
    oval(azul,s*.94,.028,z+.005,.018,.008,.011,borracha,8);
   }
   tubo(mar,[[s*.868,-.004,.006],[s*.89,-.011,-.037],[s*.937,-.019,-.048]],.018,borracha,6);
   if(s<0){
    oval(preto,-.788,.054,-.012,.044,.02,.042);oval(aco,-.788,.067,-.012,.04,.011,.038,casco);
    oval(mar,-.788,.074,-.012,.034,.009,.032);oval(agua,-.788,.081,-.012,.024,.004,.023,friso);
    tubo(neve,[[-.788,.085,-.012],[-.796,.085,-.03]],.003);
   }
   parte='perna';
   const perna=molde(mar,[
    [.18,.081,.08,.085],[.261,.101,.108,.097],[.377,.106,.103,.125,-.011],
    [.462,.092,.09,.143,-.019],[.582,.078,.079,.181,-.016],[.664,.073,.07,.203,-.012],
    [.75,.072,.07,.223,.007],[.811,.079,.076,.24,.022],[.919,.063,.065,.266,.049],
    [1.021,.052,.057,.291,.064],[1.11,.05,.051,.311,.076]
   ],pano,s,20);
   perna(azul,2,4);perna(fogo,4,5);perna(azul,6,7);perna(neve,7,8);perna(azul,8,9);
   perna(fogo,2,9,.16,1.35,.004,pano,8);
   perna(agua,2,10,-.66,-.34,.004,friso,4);
   perna(neve,2,7,1.23,1.36,.006,pano,3);
   perna(mar,3,7,-.858,-.741,.0035,borracha,3);
   perna(aco,3,7,-.81,-.794,.005,borracha,2);
   for(let k=0;k<4;k++){
    const p=perna.ponto(0,3.1+k*.137,.002);
    peca(preto,p.x,p.y,p.z,.046,.006,.008,borracha,.06,.11*s)
   }
   oval(preto,s*.205,-.07,.65,.071,.036,.087);
   const bota=molde(preto,[
    [1,.053,.055,.288,.064],[1.064,.061,.062,.303,.073],
    [1.123,.062,.084,.317,.074],[1.166,.058,.094,.328,.053],
    [1.239,.061,.075,.348,.016],[1.292,.055,.048,.363,-.01],[1.313,.032,.024,.37,-.019],
    [1.318,.019,.013,.371,-.021]
   ],borracha,s,18,.81);
   bota(mar,1,4);bota(fogo,2,4,-1,1,.005,pano,8);
   bota(azul,4,6,-1.62,1.62,.004,borracha,14);
   bota(agua,3,5,.92,1.26,.007,friso,4);
   for(let j=0;j<4;j++){
    const z=1.166+j*.031,x=.329+j*.008,y=.148-j*.022;
    tubo(preto,[[s*(x-.043),y-.014,z],[s*x,y+.003,z],[s*(x+.043),y-.014,z]],.008,borracha,5);
   }
  }
  // As duas faces de cada asa se fecham no bordo de fuga. O relevo de
  // cada célula acompanha as costuras. A onda perde força junto às mangas.
  parte='fixa';
  for(const s of [-1,1])for(const face of [-1,1]){
   grade(ripstop,neve,60,20,(u,v)=>{
    const x=entre(.13+.074*v,.82,u);
    const frente=-.272+.405*(x-.17),fundo=.664-.61*pow(u,.78);
    const z=entre(frente,fundo,v),fole=pow(max(0,sin(v*PI)),.65)*(1-.72*u);
    const y=entre(.014,.01-.021*(1-u),v)+fole*(.013+face*(.046-.007*cos(10*tau*u)));
    const a=limite((x-.18)/.68)*(1-v)+v*u*.86,l=v*(1-u)*.5;
    const vento=.009*pow(v,2)*sin(PI*u),fase=10*z+6*x+1.1*s;
    return [V(s*x,y,z),u,.005+.49*v,[a,l,vento*sin(fase),vento*cos(fase)]];
   },face*s<0);
  }
  for(const face of [-1,1]){
   grade(ripstop,neve,60,22,(u,v)=>{
    const r=u*2-1,z=entre(.214,1.025+.108*r*r,v),x=(.088+.246*(z-.21))*r;
    const f=pow(max(0,sin(v*PI)),.72)*(1-r*r);
    const y=.004-.017*sin(PI*v)+.077*pow(v,3)+f*(.018+face*(.044-.006*cos(10*tau*u)));
    const vento=.01*pow(v,3)*(1-r*r),fase=11*z+7*x;
    return [V(x,y,z),u,.505+.49*v,[0,limite((z-.21)/.9),vento*sin(fase),vento*cos(fase)]];
   },face<0);
  }

  for(const b of lotes){
   const g=new T.BufferGeometry(),attr=(a,n=3)=>new T.Float32BufferAttribute(a,n);
   g.setAttribute('position',attr(b.p));g.setIndex(b.i);g.computeVertexNormals();
   g.setAttribute('color',attr(new Float32Array(b.p.length)));
   if(b.mat===ripstop)g.setAttribute('uv',attr(b.uv,2));
   if(b.pesos.some(x=>x!==0)){
    const poses=Array.from({length:b.mat===ripstop?5:3},()=>[]);
    for(let i=0;i<b.cores.length;i++){
     const j=i*4,a=b.pesos[j],l=b.pesos[j+1],x=b.p[3*i];
     const s=Math.sign(x),r=s*limite(abs(x)/(.088+.246*max(0,b.p[3*i+2]-.21)));
     poses[0].push(-.011*a+.028*l,-s*.109*a+.066*r*l,.054*a*s);
     poses[1].push(-s*.035*a-.052*r*l,-.039*a+.069*l,.122*a);
     poses[2].push(0,.014*a-.013*l,.006*a);
     if(poses.length>3){
      poses[3].push(0,b.pesos[j+2],0);poses[4].push(0,b.pesos[j+3],0);
     }
    }
    g.morphTargetsRelative=true;g.morphAttributes.position=poses.map(a=>attr(a));
   }
   g.computeBoundingSphere();g.boundingSphere.radius+=.19;
   const o=new T.Mesh(g,b.mat);
   o.castShadow=o.receiveShadow=true;
   o.name=b.mat===ripstop?'Asas e estabilizador':b.mat===visor?'Viseira espelhada':b.pai.name;
   b.pai.add(o);b.cor=g.attributes.color;
   if(o.morphTargetInfluences)moveis.push(o.morphTargetInfluences);
   b.p=b.i=b.pesos=null;
   if(b.mat!==ripstop)b.uv=null;
  }
  // A aba do equipamento segue a mochila, sem influir nas quatro poses
  // da membrana ou aplicar o peso da manga à parte rígida do fecho.
  veicular57.montar(mochila,'Presilhas e fecho de extração',15,l=>{
   for(const s of [-1,1]){
    l.fio(0x242d39,[[s*.064,.172,-.224],[s*.054,.196,-.157],[s*.048,.216,-.115],
     [s*.043,.219,-.086],[s*.033,.209,-.044]],.009,6);
    l.bloco(0x94b5c9,s*.049,.213,-.131,.038,.011,.027,-.182);
    l.bloco(0x1b2532,s*.049,.219,-.13,.024,.006,.016,-.182);
    l.fio(0x99b0be,[[s*.056,.19,.072],[s*.057,.192,.098],[s*.04,.192,.106],[s*.038,.19,.086]],.004)
   }
   l.fio(0xf98636,[[-.041,.201,.056],[-.041,.227,.051],[-.03,.235,.046],[.03,.235,.046],[.041,.227,.051],[.041,.201,.056]],.009,6);
   for(let j=-3;j<=3;j++)l.bloco(0x282b34,j*.009,.236,.046,.003,.017,.019)
  },'piloto');
  let atual=-1;
  function estilo(i=0){
   const id=Number.isInteger(i)&&cores[i]?i:0;
   if(atual===id)return;
   atual=id;
   const paleta=[...cores[id],0xf6faff,0x090f1c,0x99afbe];
   const linear=paleta.map(c=>new T.Color(c));
   for(const b of lotes){
    for(let j=0;j<b.cores.length;j++){
     const c=linear[b.cores[j]];
     let luz=1;
     if(b.mat===ripstop){
      // Sombra de contato das mangas, costelas e pernas na própria vela.
      const u=b.uv[2*j],v=b.uv[2*j+1],raiz=v<.5?u:1-abs(2*u-1);
      luz=(.46+.54*limite(raiz*3.8))*(.41+.59*limite((v%.5)*8))*(.94-.06*cos(tau*10*u));
     }
     b.cor.setXYZ(j,c.r*luz,c.g*luz,c.b*luz);
    }
    b.cor.needsUpdate=true;
   }
   tingir(paleta);
  }
  function atualizar(t=0,curva=0,mergulho=0,turbo=false,reduzir=false){
   const ar=reduzir?0:sin(2.95*t),vento=reduzir?0:turbo?1:.68;
   const f=t*18.4,w=vento*cos(f),q=vento*sin(f);
   cabeca.rotation.set(-.19-.12*mergulho+.018*ar,-.32*curva,.088*curva,'YXZ');
   mochila.position.y=ar*.003;
   corpo.scale.y=1+.012*ar;
   for(const m of moveis){
    m[0]=curva;m[1]=.68*mergulho+(turbo?.48:0);m[2]=.79*ar+.21*w;
    if(m.length>3){m[3]=w;m[4]=q}
   }
  }
  if(typeof aeromar56!=='undefined'){
   aeromar56.revestir(pano,1,1.24,.14,.17);
   aeromar56.revestir(casco,1,.16,.81,.13);
   aeromar56.revestir(borracha,1,1,.31,.25)
  }
  estilo(0);atualizar();
  return {raiz,atualizar,estilo};
 }
 return {criar};
})();
