'use strict';
// Apoio 07, utilitário de resposta costeira. Geometria e pinturas locais,
// sem cadastro no trânsito, sorteios ou mudanças na cena do chamador.
const escolta34=(()=>{
 function criar(){
  const V=T.Vector3,pi=Math.PI,raiz=new T.Group(),lotes=[],rodas=[];
  raiz.name='Apoio 07';
  function grupo(p,nome,x=0,y=0,z=0){
   const o=new T.Group();o.name=nome;o.position.set(x,y,z);p.add(o);return o;
  }
  // Panorama sintético contínuo. Os reflexos deslizam na lataria conforme a
  // direção do carro e da câmera. Nenhuma câmera auxiliar durante a corrida.
  const L=48,faces=[];
  for(let i=0;i<6;i++){
   const dados=new Uint8Array(L*L*4);
   for(let j=0;j<L*L;j++){
    const u=(j%L+.5)*2/L-1,w=(Math.floor(j/L)+.5)*2/L-1;
    const [x,y,z]=[[1,-w,-u],[-1,-w,u],[u,1,w],[u,-1,-w],[u,-w,1],[-u,-w,-1]][i];
    const h=y/Math.hypot(x,y,z),a=Math.atan2(z,x),mar=.035+.12*Math.max(0,Math.cos(8*a));
    const ceu=Math.max(0,1-h),nuvem=Math.max(0,Math.sin(7*a-3*h)*Math.cos(19*h));
    const c=h<-.035?[16,17,21]:h<mar?[23,36,44]:
     [24+151*ceu*ceu+44*nuvem,53+128*ceu+35*nuvem,99+95*ceu+43*nuvem];
    dados.set([...c,255],j*4);
   }
   faces.push(new T.DataTexture(dados,L,L));
  }
  const horizonte=new T.CubeTexture(faces);
  horizonte.minFilter=horizonte.magFilter=T.LinearFilter;horizonte.generateMipmaps=false;horizonte.needsUpdate=true;
  function lote(p,nome,m){
   const l={p,nome,m,v:[],n:[],c:[],uv:[],i:[]};lotes.push(l);return l;
  }
  const tinta=()=>new T.MeshPhongMaterial({vertexColors:true,specular:0x9eafb9,shininess:68,
    envMap:horizonte,combine:T.MixOperation,reflectivity:.18});
  const fosco=()=>new T.MeshPhongMaterial({vertexColors:true,specular:0x373940,shininess:26});
  const luz=()=>new T.MeshBasicMaterial({vertexColors:true});
  const corpo=lote(raiz,'Petróleo',tinta()),det=lote(raiz,'Chassi',fosco()),
   vidro=lote(raiz,'Vidros',new T.MeshPhongMaterial({vertexColors:true,transparent:true,opacity:.79,
    depthWrite:false,specular:0xb7d7e9,shininess:88,envMap:horizonte,combine:T.MixOperation,reflectivity:.34})),
   retro=lote(raiz,'Faixas',luz()),freios=lote(raiz,'Freios',luz()),farois=lote(raiz,'Faróis',luz()),
   ambar=lote(raiz,'Âmbar',luz()),giro=lote(raiz,'Turquesa',luz());
  const mar=0x05405a,oceanico=0x0c5163,azul=0x08263e,escuro=0x0c1725,preto=0x10151d,
   pneu=0x11151b,carbono=0x293543,zinco=0x697c88,inox=0xb3c1cc,prata=0xe3eeec,
   turquesa=0x17e7df,sol=0xffc113,branco=0xe5ffff,fogo=0xff2716,janela=0x09263e;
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
  const tela=document.createElement('canvas');tela.width=tela.height=1024;
  const ctx=tela.getContext('2d');
  function texto(y,h,fundo,frente,str){
   ctx.fillStyle=fundo;ctx.fillRect(0,y,1024,h);ctx.fillStyle=frente;
   ctx.textAlign='center';ctx.textBaseline='middle';ctx.font='900 '+Math.round(h*.84)+'px Arial';
   ctx.fillText(str,512,y+h*.55,976);
   return [y+2,h-4];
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
  const aviso=texto(0,158,'#071e2a','#fffce6','DEFESA TÉRMICA'),
   apoio=texto(158,213,'#073049','#f8ffff','APOIO  07'),
   placa=texto(371,227,'#dcebe7','#061e2c','CC • 0707'),
   numero=[...texto(598,426,'#072735','#ffffff','07'),.23,.54];
  const mapa=new T.CanvasTexture(tela);mapa.colorSpace=T.SRGBColorSpace;mapa.anisotropy=4;
  const letras=lote(raiz,'Identificação',new T.MeshBasicMaterial({map:mapa}));
  function etiqueta(s,x,y,z,a,b,ry=0,rx=0){incluir(letras,plano,branco,x,y,z,a,b,1,rx,ry,0,s)}
  const topo=new V(0,1,0),proa=new V(0,0,-1),traseira=new V(0,0,1);
  // Seções do capô e do costado. O recorte circular dos quatro para-lamas
  // deixa o interior das caixas de roda livre para as rodas móveis.
  const eixos=[-1.44,1.44],zs=[-2.323,-2.249,-2.108,-1.19,-.895,-.463,.16,.86,1.82,2.106,2.234,2.316];
  for(const z of eixos)for(let k=0;k<=16;k++)zs.push(z-.48*Math.cos(pi*k/16));
  zs.sort((a,b)=>a-b);
  function perfil(z,s){
   const f=Math.max(0,(-z-2.015)/.308),r=Math.max(0,(z-2.056)/.26);
   const roda=Math.abs(Math.abs(z)-1.44),bojo=Math.max(0,1-roda/.72);
   const w=.947+.031*bojo-.138*f*f-.115*r*r;
   const h=1.08+.029*z-.081*f-.023*r;
   const fundo=roda<=.480001?.385+Math.sqrt(Math.max(0,.48*.48-roda*roda)):.312;
   return [new V(s*(w-.021),fundo,z),new V(s*w,h-.122,z),new V(s*(w+.012),h-.072,z),
     new V(s*(w-.054),h,z),new V(s*(w-.198),h+.016,z),new V(s*.53,h+.048,z),new V(0,h+.061,z)];
  }
  for(const s of [-1,1]){
   const lado=new V(s,0,0);
   for(let k=1;k<zs.length;k++){
    const a=perfil(zs[k-1],s),b=perfil(zs[k],s);
    for(let j=0;j<6;j++){
     if(j>=4&&zs[k]>-1.189&&zs[k-1]<2.106)continue;
     face(corpo,[mar,oceanico,mar,azul,mar,mar][j],j<3?lado:topo,a[j],b[j],b[j+1],a[j+1]);
    }
   }
   // Extensões arqueadas e caixas internas.
   for(const z of eixos){
    function ponto(k,r,x){return new V(s*x,.385+r*Math.sin(pi*k/16),z-r*Math.cos(pi*k/16))}
    for(let k=0;k<16;k++){
     face(det,carbono,lado,ponto(k,.423,1.002),ponto(k,.497,.998),ponto(k+1,.497,.998),ponto(k+1,.423,1.002));
     const radial=new V(0,Math.sin(pi*(k+.5)/16),-Math.cos(pi*(k+.5)/16));
     face(corpo,azul,radial,ponto(k,.497,.998),ponto(k+1,.497,.998),ponto(k+1,.497,.915),ponto(k,.497,.915));
     face(det,preto,radial.negate(),ponto(k,.423,1.002),ponto(k+1,.423,1.002),ponto(k+1,.423,.61),ponto(k,.423,.61));
     if(k%4===2)tubo(corpo,zinco,s*1.005,.385+.458*Math.sin(pi*k/16),z-.458*Math.cos(pi*k/16),.013,.01,'x',6);
    }
    bloco(det,preto,s*.827,.31,z+.464,.302,.236,.038);
   }
   painel(det,carbono,s*.929,.313,0,.131,.127,1.98,.035);
   bloco(retro,turquesa,s*.995,.339,.01,.009,.024,1.746);
   for(const z of [-2.114,2.111])bloco(det,preto,s*.852,.352,z,.15,.172,.393);
   // Quebra de linha na cintura, vincos das portas e grafismo diagonal.
   for(const z of [-.89,.131,.918]){
    tirante(det,escuro,new V(s*.933,.397,z-.045),new V(s*.964,.953,z),.008);
   }
   for(const z of [-.05,.795]){
    painel(det,preto,s*.962,.944,z,.042,.059,.206,.016);
    bloco(corpo,inox,s*.986,.952,z,.009,.021,.154);
   }
   function friso(c,z,w,d,y,h){
    const p=(j,k)=>new V(s*(.952+.026*k),y+h*k,z+j*w+d*k);
    face(retro,c,lado,p(0,0),p(1,0),p(1,1),p(0,1));
   }
   friso(turquesa,-.898,.325,.494,.39,.637);
   friso(sol,-.523,.082,.494,.39,.637);
   friso(turquesa,.213,.227,.477,.39,.637);
   friso(sol,.479,.094,.477,.39,.637);
   etiqueta(apoio,s*.983,.717,.026,1.195,.235,s*pi/2);
   // Montantes inclinados, teto panorâmico, retrovisores e recorte de vidro.
   const a=new V(s*.879,1.071,-1.19),b=new V(s*.729,1.634,-.463);
   const c=new V(s*.726,1.649,1.579),d=new V(s*.864,1.156,2.106);
   const e=new V(s*.733,1.661,.254),f=new V(s*.89,1.115,.254);
   face(vidro,janela,lado,a,b,e,f);
   face(vidro,janela,lado,f,e,c,d);
   const pb=(x,y,z)=>new V(x*s,y,z);
   face(corpo,mar,lado,a,b,pb(.763,1.651,-.367),pb(.895,1.066,-1.056));
   face(det,preto,lado,pb(.896,1.099,.126),pb(.746,1.664,.139),pb(.746,1.664,.284),pb(.896,1.099,.267));
   face(corpo,mar,lado,pb(.883,1.137,1.57),pb(.747,1.653,1.466),c,d);
   tirante(det,preto,pb(.88,1.122,1.11),pb(.737,1.649,1.061),.034);
   tirante(corpo,inox,a,d,.019);tirante(det,preto,b,c,.043);
   tirante(corpo,azul,a,b,.041);tirante(corpo,mar,c,d,.065);
   tirante(det,preto,pb(.879,1.104,-.843),pb(1.013,1.177,-.801),.035);
   painel(corpo,mar,s*.997,1.193,-.782,.204,.128,.153,.044);
   painel(det,escuro,s*.997,1.198,-.709,.189,.111,.024,.01);
   bloco(corpo,zinco,s*.997,1.198,-.694,.148,.079,.014);
   bloco(farois,sol,s*1.095,1.183,-.788,.013,.027,.101);
   // Interior e arcos da bagageira.
   for(const z of [-.098,1.052]){
    painel(det,carbono,s*.429,.81,z,.546,.76,.216,.077);
    painel(det,preto,s*.429,1.277,z,.321,.227,.154,.057);
   }
   for(const z of [-.225,1.337])bloco(det,escuro,s*.625,1.716,z,.104,.066,.217);
   tubo(corpo,zinco,s*.625,1.763,.559,.032,1.825,'z');
  }
  bloco(det,escuro,0,.519,0,1.286,.543,4.35);
  bloco(det,preto,0,.579,-.006,1.816,.484,1.827);
  painel(det,carbono,0,.998,-.856,1.726,.222,.479,.065);
  bloco(det,escuro,0,1.065,1.751,1.64,.151,.735);
  face(vidro,janela,proa,new V(-.879,1.071,-1.19),new V(.879,1.071,-1.19),new V(.729,1.634,-.463),new V(-.729,1.634,-.463));
  face(vidro,janela,traseira,new V(-.864,1.156,2.106),new V(.864,1.156,2.106),new V(.726,1.649,1.579),new V(-.726,1.649,1.579));
  painel(corpo,azul,0,1.663,.561,1.506,.107,2.126,.049);
  painel(det,preto,0,1.712,.547,1.145,.025,1.829,.009);
  etiqueta(numero,0,1.731,.809,.914,.693,0,-pi/2);
  for(const s of [-1,1]){
   tirante(det,preto,new V(s*.37,1.105,-1.163),new V(s*.37+.161,1.175,-1.068),.012);
   tirante(det,preto,new V(s*.37-.133,1.175,-1.068),new V(s*.37+.328,1.175,-1.068),.012);
   tirante(retro,s<0?sol:turquesa,new V(s*.522,1.729,-.218),new V(s*.522,1.729,1.396),.016);
  }
  ovo(det,azul,-.424,1.038,-.231,.215,.259,.19);
  ovo(det,0x976344,-.424,1.346,-.249,.112,.144,.131);
  ovo(det,preto,-.424,1.437,-.248,.119,.083,.129);
  bloco(det,preto,-.424,1.43,-.374,.211,.023,.137);
  aro(det,preto,-.424,1.107,-.592,.169,.022);
  for(const s of [-1,1])tirante(det,azul,new V(-.424+.181*s,1.121,-.254),new V(-.424+.139*s,1.122,-.593),.054);
  // Escudo frontal, grade dupla, lâminas luminosas e tomadas de ar laterais.
  painel(corpo,mar,0,.606,-2.199,1.735,.602,.267,.1);
  painel(det,preto,0,.398,-2.194,1.839,.205,.311,.076);
  painel(det,escuro,0,.696,-2.342,1.152,.447,.084,.036);
  for(let i=0;i<6;i++)bloco(det,carbono,0,.532+i*.057,-2.385,1.061,.024,.013);
  for(let i=-7;i<=7;i++)bloco(det,preto,i*.067,.699,-2.39,.014,.317,.009);
  bloco(corpo,inox,0,.876,-2.388,1.144,.021,.016);
  bloco(retro,turquesa,0,.829,-2.393,1.098,.016,.008);
  bloco(det,preto,0,.467,-2.389,.51,.137,.019);
  etiqueta(placa,0,.467,-2.401,.483,.116,pi);
  painel(det,carbono,0,.326,-2.291,1.286,.079,.195,.034);
  for(const s of [-1,1]){
   const x=s*.698;
   painel(det,preto,x,.801,-2.315,.426,.171,.112,.048);
   for(let i=0;i<3;i++)bloco(farois,branco,s*(.604+i*.079),.797,-2.376,.06,.046,.021);
   bloco(farois,branco,s*.706,.853,-2.371,.378,.027,.025);
   bloco(farois,branco,s*.858,.79,-2.372,.035,.139,.027,0,0,s*.257);
   bloco(farois,sol,s*.898,.826,-2.314,.024,.029,.097);
   painel(det,preto,s*.721,.579,-2.331,.263,.215,.064,.028);
   for(let i=0;i<3;i++)bloco(det,zinco,s*.721,.528+i*.049,-2.366,.194,.013,.017);
   tirante(det,preto,new V(x,.47,-2.36),new V(x+.128*s,.47,-2.127),.033);
   tirante(retro,sol,new V(x,.453,-2.364),new V(x,.37,-2.364),.018);
   for(let i=0;i<3;i++)entradaDeAr(s,-1.812+.11*i);
   // Duas divisas seguem a inclinação do capô, visíveis na câmera alta.
   for(const [c,z,largura] of [[turquesa,-1.983,.078],[sol,-1.86,.032]]){
    const p=(x,d)=>new V(s*x,1.146+.029*d-.013*x/.53,d);
    face(retro,c,topo,p(0,z),p(.427,z+.219),p(.427,z+.219+largura),p(0,z+largura));
   }
   tirante(corpo,azul,new V(s*.476,.996,-2.25),new V(s*.586,1.104,-1.192),.016);
  }
  function entradaDeAr(s,z){
   bloco(det,escuro,.622*s,1.121+.029*z,z,.184,.019,.067,.068,.169*s);
   bloco(corpo,zinco,.622*s,1.133+.029*z,z-.014,.156,.012,.016,.068,.169*s);
  }
  // Tampa traseira, aerofólio, lanterna contínua e exaustores duplos.
  painel(corpo,mar,0,.727,2.192,1.733,.728,.263,.089);
  painel(det,preto,0,.422,2.18,1.856,.24,.347,.079);
  painel(det,carbono,0,.316,2.211,1.317,.111,.266,.054);
  painel(det,escuro,0,.944,2.311,1.821,.163,.091,.039);
  bloco(freios,fogo,0,.956,2.359,1.721,.028,.011);
  bloco(corpo,azul,0,1.064,2.219,1.602,.032,.215);
  etiqueta(aviso,0,.768,2.33,1.285,.183);
  etiqueta(placa,0,.47,2.362,.483,.116);
  painel(det,preto,0,1.661,1.697,1.606,.097,.289,.043);
  bloco(freios,fogo,0,1.657,1.847,.81,.023,.012);
  tirante(det,escuro,new V(-.027,1.182,2.108),new V(.221,1.264,2.015),.02);
  tirante(det,preto,new V(-.072,1.264,2.015),new V(.53,1.264,2.015),.011);
  for(let k=-2;k<=2;k++)bloco(det,preto,.181*k,.308,2.29,.038,.149,.181,-.17);
  for(const s of [-1,1]){
   bloco(freios,fogo,s*.697,.915,2.358,.314,.033,.012);
   for(let k=0;k<4;k++)bloco(freios,fogo,s*(.54+k*.086),.964,2.364,.042,.092,.018,0,0,s*.42);
   bloco(farois,branco,s*.552,.882,2.354,.104,.016,.015);
   painel(det,escuro,s*.744,.384,2.311,.286,.137,.13,.048);
   for(const u of [-1,1]){
    tubo(det,preto,s*.744+u*.068,.384,2.34,.054,.086,'z');
    aro(corpo,inox,s*.744+u*.068,.384,2.381,.053,.009);
   }
   for(let k=0;k<4;k++)bloco(retro,k%2?sol:turquesa,s*(.419+.114*k),.558,2.351,.074,.118,.011,0,0,s*.635);
  }
  // Barra alternada, rádio e pequena antena traseira.
  painel(det,preto,0,1.781,-.128,1.403,.051,.22,.022);
  painel(det,preto,0,1.892,-.128,1.392,.029,.2,.013);
  for(const s of [-1,1]){
   bloco(det,carbono,.464*s,1.741,-.128,.109,.039,.125);
   for(let j=0;j<5;j++)bloco(s<0?giro:ambar,s<0?turquesa:0xffad18,s*(.162+.116*j),1.839,-.128,.109,.074,.19);
   for(let j=0;j<2;j++){
    bloco(s<0?giro:ambar,s<0?turquesa:0xffad18,s*(.132+.113*j),.741,-2.398,.093,.043,.012);
    bloco(s<0?giro:ambar,s<0?turquesa:0xffad18,s*(.378+.136*j),1.145,2.147,.112,.035,.033);
   }
  }
  bloco(det,preto,0,1.842,-.128,.204,.091,.182);
  tubo(det,preto,.481,1.742,1.351,.048,.086);
  tirante(det,carbono,new V(.481,1.78,1.351),new V(.481,2.011,1.52),.012);
  // Rodado. Os discos giram com o pneu, as pinças seguem só a direção.
  for(const s of [-1,1])for(const z of eixos){
   const dir=grupo(raiz,(z<0?'Direção ':'Eixo ')+s,s*.817,.385,z),roda=grupo(dir,'Rolamento');
   const r=lote(roda,'Roda',fosco()),freio=lote(dir,'Pinça',fosco());
   rodas.push({dir,roda,frente:z<0});
   tubo(r,pneu,0,0,0,.368,.245,'x',32);
   for(let k=0;k<36;k++){
    const a=k*pi/18;
    bloco(r,preto,0,.375*Math.cos(a),.375*Math.sin(a),.23,.017,.054,a);
   }
   aro(r,pneu,s*.115,0,0,.311,.061,'x',32);
   aro(r,carbono,s*.166,0,0,.324,.008,'x',32);
   tubo(r,escuro,s*.129,0,0,.268,.035,'x',32);
   aro(r,zinco,s*.151,0,0,.259,.015,'x',32);
   tubo(r,zinco,s*.147,0,0,.204,.022,'x',24);
   painel(freio,sol,s*.158,.045,.148,.032,.17,.066,.013);
   for(let k=0;k<10;k++){
    const a=k*pi/5;
    const u=new V(.184*s,.083*Math.cos(a),.083*Math.sin(a));
    const w=new V(.172*s,.247*Math.cos(a+.111),.247*Math.sin(a+.111));
    tirante(r,k%2?inox:carbono,u,w,.023);
    tubo(r,preto,s*.159,.167*Math.cos(a-.21),.167*Math.sin(a-.21),.013,.011,'x',6);
   }
   tubo(r,carbono,s*.166,0,0,.096,.064,'x',16);
   tubo(r,mar,s*.204,0,0,.056,.026,'x',12);
   for(let k=0;k<5;k++){
    const a=k*2*pi/5;
    tubo(r,inox,s*.203,.074*Math.cos(a),.074*Math.sin(a),.011,.019,'x',6);
   }
  }
  // Sombra de contato na pista.
  const pixels=new Uint8Array(96*192*4);
  for(let j=0;j<96*192;j++){
   const x=Math.abs((j%96+.5)/96-.5)*2.16,z=Math.abs((Math.floor(j/96)+.5)/192-.5)*4.79;
   const r=((x-.817)/.236)**2+((z-1.44)/.34)**2;
   const a=Math.min(1,(1.08-x)*2.93)*Math.min(1,(2.395-z)*1.94);
   pixels.set([255,255,255,Math.round(255*(1-(1-.84*a)*(1-.78*Math.exp(-r*2))))],j*4);
  }
  const sombra=new T.DataTexture(pixels,96,192);
  sombra.minFilter=sombra.magFilter=T.LinearFilter;sombra.needsUpdate=true;
  const mancha=new T.Mesh(new T.PlaneGeometry(2.16,4.79),new T.MeshBasicMaterial({
   transparent:true,map:sombra,color:0x120f18,depthWrite:false
  }));
  mancha.name='Contato';mancha.rotation.x=-pi/2;mancha.position.y=.036;raiz.add(mancha);
  for(const l of lotes){
   const g=new T.BufferGeometry();
   for(const [k,d,r] of [['position',l.v,3],['normal',l.n,3],['color',l.c,3],['uv',l.uv,2]])
    if(d.length)g.setAttribute(k,new T.Float32BufferAttribute(d,r));
   g.setIndex(l.i);g.computeBoundingSphere();
   const m=new T.Mesh(g,l.m);m.name=l.nome;
   m.castShadow=m.receiveShadow=!!l.m.isMeshPhongMaterial&&!l.m.transparent;
   l.p.add(m);
  }

  function atualizar(t,{distancia=0,esterco=0,noite=false,reduzido=false,freio=false}={}){
   const ang=Math.max(-.54,Math.min(.54,esterco));
   for(const r of rodas){
    r.roda.rotation.x=-distancia/.385;
    if(r.frente)r.dir.rotation.y=ang;
   }
   const pulso=reduzido?0:.62*Math.sin(t*8);
   giro.m.color.setScalar(1+pulso);ambar.m.color.setScalar(1-pulso);
   freios.m.color.setScalar(freio?1.8:noite?.67:.35);
   farois.m.color.setScalar(noite?1.51:.81);retro.m.color.setScalar(noite?1.06:.87);
   corpo.m.reflectivity=noite?.072:.182;vidro.m.reflectivity=noite?.161:.34;
  }
  atualizar(0);
  if(typeof especiais56!=='undefined')especiais56.apoio(raiz);
  return {raiz,atualizar};
 }
 return {criar};
})();
