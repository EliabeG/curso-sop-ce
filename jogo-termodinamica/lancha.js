'use strict';
// Viração • lancha de apoio de Costa Clara. A proa aponta para −Z.
// O casco navega na cena principal. Espuma e gotículas ficam no referencial do mar.
const lanchaOrla=(()=>{
 const lados=[-1,1],{sin,cos,abs,min,max,pow}=Math;
 let nautica,barco,leme,piloto,cabeca,motores,propulsores,reflexos,lentes,halos,esteira,spray,contato;
 let inicio=true,fase=0,ultimaV=0,lemeSuave=0,trim=0,rolagem=0,altura=0,xAnt=0,zAnt=0;
 const cauda=2.395,bico=-3.13;
 // Interpola largura, borda livre, quina e quilha ao longo da linha central.
 const secoes=[
  [-3.13,.029,.876,.77,.71],[-3,.224,.869,.537,.327],[-2.65,.536,.849,.277,-.094],
  [-2.18,.795,.822,.069,-.315],[-1.66,.944,.796,-.037,-.409],
  [-.94,1.046,.767,-.072,-.472],[.07,1.093,.743,-.088,-.498],
  [1.064,1.088,.717,-.101,-.48],[1.9,1.057,.667,-.119,-.44],[cauda,.998,.596,-.14,-.409]
 ];
 function perfil(z){
  let j=0;while(j<secoes.length-2&&secoes[j+1][0]<z)j++;
  const a=secoes[j],b=secoes[j+1],u=clamp((z-a[0])/(b[0]-a[0]),0,1);
  const antes=secoes[max(0,j-1)],depois=secoes[min(secoes.length-1,j+2)];
  return a.slice(1).map((v,k)=>{
   const j=k+1;
   return mix(v,b[j],u*u*(3-2*u))+u*(1-u)*(b[0]-a[0])*
    ((1-u)*(b[j]-antes[j])/(b[0]-antes[0])-u*(depois[j]-a[j])/(depois[0]-a[0]));
  });
 }
 function costado(s,z,t,extra=0){
  const [w,h,q]=perfil(z);
  return [s*(w*(.879+.121*t+.033*sin(PI*t))+extra),mix(q,h,t),z]
 }
 function malha(g,m,nu,nv,f){
  const pts=[],idx=[];
  for(let a=0;a<=nu;a++)for(let b=0;b<=nv;b++){
   pts.push(...f(a/nu,b/nv));
   if(a&&b){
    const i=a*(nv+1)+b,j=i-nv-1;
    idx.push(j-1,j,i,j-1,i,i-1)
   }
  }
  const geo=new T.BufferGeometry();
  geo.setAttribute('position',new T.Float32BufferAttribute(pts,3));geo.setIndex(idx);geo.computeVertexNormals();
  return mesh(geo,m,0,0,0,g,!m.transparent);
 }
 function curva(g,m,n,f,r){
  const pontos=[];for(let j=0;j<=n;j++)pontos.push(f(j/n));
  return linha(g,m,pontos,r);
 }
 function verniz(tom,ref,brilho=86){
  const m=paint(tom,{envMap,side:T.DoubleSide,shininess:brilho,specular:0xcadfdc,
    combine:T.MixOperation,reflectivity:ref});
  m.customProgramCacheKey=()=>'viracao-esmalte';
  m.onBeforeCompile=s=>{
   const reflexo='(reflectivity+.32*pow(1.-clamp(abs(dot(normal,normalize(vViewPosition))),0.,1.),3.))';
   s.fragmentShader=s.fragmentShader.replace('#include <envmap_fragment>',T.ShaderChunk.envmap_fragment.replaceAll('reflectivity',reflexo));
  };
  reflexos.push(m);return m
 }
 // Caixa com cantos arredondados e normais contínuas para estofados e carenagens.
 function arred(g,m,x,y,z,w,h,d,r,rx=0){
  const geo=new T.BoxGeometry(w,h,d,4,4,4),a=geo.attributes;
  const dimensoes=[w,h,d],u=['x','y','z'],raio=min(r,min(w,h,d)*.472);
  const b=dimensoes.map(t=>t*.5-raio),v=V(),p=V();
  for(let j=0;j<a.position.count;j++){
   v.fromBufferAttribute(a.position,j);
   for(let k=0;k<3;k++){
    const t=u[k],l=dimensoes[k];
    if(abs(v[t])<l*.42)v[t]=Math.sign(v[t])*b[k];
    p[t]=clamp(v[t],-b[k],b[k]);
   }
   v.sub(p).normalize();a.normal.setXYZ(j,v.x,v.y,v.z);
   p.addScaledVector(v,raio);a.position.setXYZ(j,p.x,p.y,p.z)
  }
  const o=mesh(geo,m,x,y,z,g);o.rotation.x=rx;return o
 }
 function emblema(g,x,y,z,w,h,texto,fundo,cor,rx=0){
  const m=flat(0xffffff,{map:texture(512,128,(c,w,h)=>{
   c.fillStyle=fundo;c.fillRect(0,0,w,h);
   c.fillStyle=cor;c.textBaseline='middle';c.textAlign='center';
   c.font='italic 900 91px Arial';c.fillText(texto,w*.5,h*.53,w*.9);
  })});
  const o=mesh(plane,m,x,y,z,g,false);o.scale.set(w,h,1);o.rotation.x=rx;
 }
 function construir(){
  nautica=group();nautica.name='Viração • Costa Clara';barco=group(nautica);
  reflexos=[];halos=[];motores=[];propulsores=[];
  const branco=verniz(0xe7ebe1,.078),turquesa=verniz(0x037485,.087),
   casco=verniz(0x0e2033,.082),laranja=verniz(0xff621b,.073),inox=verniz(0xaac0ca,.44,113);
  const vidro=verniz(0x103b4a,.255,118);
  vidro.transparent=true;vidro.opacity=.65;vidro.depthWrite=false;
  const detalhes=group(barco),tecido=cor=>matte(cor,{side:T.DoubleSide});
  const preto=tecido(0x101c29),borracha=tecido(0x1a2630),xadrez=tecido(0x496371),
   banco=tecido(0xe5decb),madeira=tecido(0xb87645),mel=tecido(0x986039),grafite=tecido(0x202936),
   cinza=tecido(0xa6bbc0),colete=tecido(0xff5e26),faixa=tecido(0x1ed4c8);
  lentes=flat(0xfff1da,{side:T.DoubleSide});
  const azul=flat(0x70f5ef),verde=flat(0x32ffaf),rubro=flat(0xff3339);
  const leve=typeof eco!=='undefined'&&eco;
  const porca=new T.CylinderGeometry(1,1,1,6);
  const fixar=(g,m,x,y,z,r,rx=0,rz=0)=>{
   const o=mesh(porca,m,x,y,z,g);o.scale.set(r,r*.76,r);o.rotation.set(rx,0,rz)
  };
  // Fundo em V, costado lançado à vante e frisos acompanhando a curvatura do casco.
  const marcos=t=>mix(bico,cauda,t),fimProa=marcos(22/49);
  for(const s of lados){
   malha(barco,casco,49,6,(a,b)=>{
    const z=marcos(a),[w,,q,k]=perfil(z);
    return [s*w*.879*b,mix(k,q,b)-.023*sin(b*PI),z]
   });
   malha(barco,turquesa,49,10,(a,b)=>costado(s,marcos(a),b));
   for(const [m,fa,fb] of [[casco,0,.194],[laranja,.19,.245],[branco,.79,1]]){
    malha(barco,m,49,3,(a,b)=>{
     const z=marcos(a),d=.223*pow(1-a,2)+.09*pow(a,8);
     const v=mix(fa,fb,b);
     return costado(s,z,m===branco?v-.19*pow(a,3)*(1-b):v+d*(fa===0?b:1),.004)
    });
   }
   // Filete de corrida e verdugo de inox com borracha sob a borda.
   malha(barco,branco,41,1,(a,b)=>costado(s,mix(-2.88,cauda,a),.46+.075*a+.027*b+.21*pow(1-a,4),.005));
   for(const [t,r,m] of [[.957,.037,casco],[.968,.015,inox],[.061,.023,casco]]){
    curva(barco,m,32,a=>costado(s,marcos(a),t,t===.968?.039:.002),r);
   }
   // Regala, tapetes e porta-cabos.
   malha(barco,branco,49,8,(a,b)=>{
    const z=marcos(a),[w,h]=perfil(z);
    return [s*w*(1-.191*b),h+.038*sin(b*PI)-b*.01,z]
   });
   malha(barco,casco,27,3,(a,b)=>{
    const z=mix(fimProa,cauda,a),[w,h]=perfil(z);
    return [s*w*.809,mix(h-.01,.181,b),z]
   });
   for(const z of [-1.71,.443,1.954]){
    const [w,h]=perfil(z);
    box(detalhes,borracha,s*(w-.078),h+.036,z,.068,.012,.193);
    for(const u of [-1,1])forma(barco,inox,s*(w-.078),h+.058,z+.06*u,.023,.038,.028,ovalLeve);
    arred(barco,inox,s*(w-.078),h+.094,z,.048,.034,.224,.014);
    for(const u of lados)fixar(barco,inox,s*(w-.078),h+.047,z+.079*u,.009)
   }
   curva(barco,inox,14,t=>{
    const z=mix(-2.53,-.93,t),[w,h]=perfil(z);return [s*w*.871,h+.029+.111*pow(sin(t*PI),.36),z]
   },.016);
   for(const z of [-2.333,-1.911,-1.452,-1.13]){
    const [w,h]=perfil(z),x=s*w*.871;
    linha(barco,inox,[[x,h+.029,z],[x,h+.037+.102*pow(sin((z+2.53)/1.6*PI),.36),z]],.012)
   }
   for(let j=0;j<4;j++){
    const z=1.057+j*.112;
    const x=costado(s,z,.653)[0];
    box(detalhes,preto,x,.437,z,.043,.116,.062,-.38);
    box(detalhes,cinza,x+s*.023,.439,z-.019,.009,.117,.012,-.38)
   }
   // Vigias ovais embutidas entre a marca de navegação e as entradas de ar.
   for(const z of [.078,.499]){
    const [x,y]=costado(s,z,.67);
    forma(barco,inox,x,y,z,.018,.057,.134,ovalLeve);
    forma(barco,casco,x+s*.012,y,z,.016,.046,.121,ovalLeve);
    for(const u of lados)fixar(barco,inox,x+s*.018,y,z+.102*u,.007,0,PI/2)
   }
  }
  // Fecho da roda de proa. O espelho cobre as duas metades do casco e o
  // protetor de inox une os verdugos que antes terminavam em aberto.
  malha(barco,casco,12,10,(a,b)=>{
   const [w,h,q,k]=perfil(bico),x=2*a-1;
   return [w*x*(.879+.121*b+.033*sin(PI*b)),mix(mix(k,q,abs(x))-.023*sin(PI*abs(x)),h,b),bico]
  });
  arred(barco,inox,0,.813,bico-.006,.121,.164,.079,.033);
  fixar(barco,casco,0,.816,bico-.047,.013,PI/2);
  for(const s of lados)forma(barco,inox,s*.059,.873,bico,.036,.026,.032,ovalLeve);
  // Popa e compartimento de máquinas estanco.
  malha(barco,casco,12,10,(a,b)=>{
   const t=2*a-1,[w,h,q,k]=perfil(cauda);
   return [w*t*(.879+.121*b+.033*sin(PI*b)),mix(mix(k,q,abs(t))-.023*sin(PI*abs(t)),h,b),cauda]
  });
  arred(barco,turquesa,0,.372,2.386,1.954,.403,.105,.049);
  arred(barco,branco,0,.575,2.349,1.975,.125,.198,.051);
  arred(barco,casco,0,.49,2.435,1.53,.143,.06,.026);
  for(const s of lados){
   arred(barco,branco,s*.86,.206,2.609,.347,.122,.564,.058);
   for(let j=0;j<4;j++)arred(detalhes,madeira,s*.86,.271,2.424+.12*j,.292,.017,.107,.008);
   linha(barco,inox,[[s*.951,.277,2.467],[s*.951,.361,2.501],[s*.951,.361,2.762],[s*.951,.28,2.793]],.016);
   for(const u of lados)for(let j=0;j<4;j++)fixar(barco,inox,s*.866+u*.113,.282,2.424+.12*j,.009);
   linha(barco,inox,[[s*.742,.153,2.407],[s*.842,.115,2.642],[s*.894,.153,2.82]],.028)
  }
  // Tampa da proa com abaulamento e faixas longitudinais.
  const proa=(a,b)=>{
   const z=mix(bico,fimProa,a),[w,h]=perfil(z);
   return [b*w*.809,h+.086*(1-b*b)*min(1,a*5.5)-.01*b*b,z]
  };
  malha(barco,branco,22,14,(a,b)=>proa(a,2*b-1));
  malha(barco,casco,14,2,(a,b)=>{
   const [x,h,z]=proa(1,2*a-1);return [x,mix(h,.182,b),z]
  });
  for(const s of lados){
   for(const [m,inicio,fim] of [[turquesa,.093,.25],[laranja,.275,.32]]){
    malha(barco,m,22,2,(a,b)=>{
     const p=proa(a,s*mix(inicio,fim,b));p[1]+=.006;return p
    });
   }
   const janela=(a,b)=>{
    const z=mix(-2.616,-1.881,a),[w,h]=perfil(z);
    return [s*(w*(.99+.006*b)+.016),h-.104+b*.074+.015*sin(PI*a),z]
   };
   malha(barco,casco,10,3,janela);
   malha(barco,lentes,9,1,(a,b)=>{
    const p=janela(.063+.862*a,.28+.35*b);p[0]+=s*.007;return p
   });
  }
  arred(detalhes,borracha,0,.875,-1.655,.736,.105,.713,.028,.034);
  arred(barco,casco,0,.932,-1.655,.77,.066,.748,.031,.034);
  arred(barco,turquesa,0,.972,-1.651,.711,.019,.673,.009,.034);
  for(const s of lados){
   arred(barco,inox,s*.221,.974,-1.371,.144,.028,.037,.01);
   for(const z of [-1.92,-1.398])fixar(barco,inox,s*.316,.984-(z+1.651)*.034,z,.016);
   linha(barco,inox,[[s*.128,1,-1.934],[s*.128,1.036,-1.874],[s*.128,1.029,-1.788],[s*.128,.985,-1.749]],.012);
   for(let j=0;j<5;j++){
    const p=proa(.299+j*.037,s*.644);
    box(detalhes,grafite,p[0],p[1]+.004,p[2],.126,.009,.038,.046,-.36*s,-.132*s)
   }
   if(!leve)malha(barco,casco,15,1,(u,v)=>{
    const p=proa((4+u*15)/22,s*(.761+v*.013));p[1]+=.006;return p
   })
  }
  box(barco,casco,0,.976,-1.656,.37,.019,.093,.034);
  for(let i=-3;i<=3;i++)box(barco,inox,i*.049,.991,-1.655,.019,.016,.085,.034);
  // Convés, longarinas e assento de sol na praça de popa.
  box(detalhes,preto,0,.196,.777,1.744,.096,2.968);
  for(let j=-8;j<=8;j++)box(detalhes,j%3?madeira:mel,j*.098,.246,.829,.092,.022,2.933);
  for(const s of lados){
   arred(barco,branco,s*.811,.526,.586,.182,.466,2.442,.066);
   arred(detalhes,grafite,s*.739,.616,.557,.086,.195,1.773,.032);
   arred(detalhes,banco,s*.739,.764,.639,.101,.073,1.807,.032);
   forma(barco,s===1?verde:rubro,s*1.056,.793,-.256,.056,.035,.125,ovalLeve);
   linha(barco,inox,[[s*.714,.82,.886],[s*.714,.892,.937],[s*.714,.892,1.29],[s*.714,.82,1.335]],.017);
  }
  arred(barco,branco,0,.488,1.822,1.713,.492,.985,.069);
  arred(detalhes,grafite,0,.689,1.808,1.708,.108,.924,.049);
  for(let j=-3;j<=3;j++){
   const x=j*.231;
   arred(detalhes,abs(j)===3?preto:banco,x,.77,1.785,.227,.134,.859,.062);
   if(abs(j)===3)arred(detalhes,colete,x,.834,1.837,.047,.011,.678,.005);
   if(!leve&&abs(j)<3)for(const u of lados)box(detalhes,mel,x+u*.079,.837,1.795,.004,.003,.733)
  }
  arred(barco,branco,0,.816,2.239,1.631,.182,.209,.057,-.18);
  arred(barco,casco,0,.962,2.226,1.575,.281,.175,.054,-.18);
  emblema(barco,0,.996,2.313,.778,.169,'VIRAÇÃO','#112738','#f2f5dd',-.18);
  for(const s of lados){
   arred(barco,azul,s*.567,.996,2.316,.326,.022,.013,.005);
   for(const q of [-1,1])forma(barco,inox,s*.471+q*.085,.594,2.464,.021,.021,.01,ovalLeve);
  }
  // Para-brisa curvo contínuo, com quebra-vento lateral e friso polido.
  function paraBrisa(a,b){
   const f=2*a-1,l=abs(f);
   return [f*(.934-.071*b),.788+b*(.462-.298*pow(l,5)),mix(-1.191,-.792,b)+.857*pow(l,3.56)]
  }
  malha(barco,vidro,30,6,paraBrisa);
  for(const b of [0,1])curva(barco,b?inox:casco,24,a=>paraBrisa(a,b),b?.018:.033);
  for(const a of [0,.5,1])curva(barco,casco,6,b=>paraBrisa(a,b),.016);
  for(const s of lados){
   const vidroLocal=(x,y,d)=>{
    const p=paraBrisa(.5+x*s*.5,y);p[2]-=d;return p
   };
   // Limpadores, pivôs e borracha de vedação assentados na curvatura real.
   curva(barco,casco,7,u=>vidroLocal(.353+.245*u,.031+.474*u,.014),.011);
   curva(barco,casco,6,u=>vidroLocal(.59-.196*u,.504+.178*u,.015),.012);
   curva(barco,casco,7,u=>vidroLocal(.22+.472*u,.624-.127*u,.013),.009);
   forma(barco,inox,...vidroLocal(.353,.044,.016),.024,.023,.019,ovalLeve);
   for(let k=1;k<5;k++)forma(barco,inox,...vidroLocal(k*.197,.046,.021),.011,.014,.013,ovalLeve)
  }
  arred(detalhes,grafite,0,.827,-.58,1.339,.327,.335,.07,-.205);
  arred(barco,casco,0,.902,-.394,1.328,.231,.065,.031,-.24);
  const painel=texture(768,128,(c,w,h)=>{
   c.fillStyle='#09121b';c.fillRect(0,0,w,h);c.fillStyle='#1c4952';c.fillRect(35,14,265,98);
   c.strokeStyle='#22cdc6';c.lineWidth=3;c.beginPath();c.moveTo(46,76);c.lineTo(125,55);c.lineTo(147,73);c.lineTo(281,28);c.stroke();
   c.fillStyle='#ddf6ef';c.font='bold 22px Arial';c.fillText('COSTA CLARA',46,104);
   for(let j=0;j<3;j++){
    const x=411+126*j;c.strokeStyle='#91efe9';c.lineWidth=5;c.beginPath();c.arc(x,65,46,.72*PI,2.27*PI);c.stroke();
    c.strokeStyle='#ff773a';c.lineWidth=4;c.beginPath();c.moveTo(x,65);c.lineTo(x+23-19*j,30);c.stroke();
    c.fillStyle='#a9d9df';
    for(let k=0;k<17;k++){
     c.save();c.translate(x,65);c.rotate((.72+k*1.55/16)*PI);c.fillRect(35,-1,k%4?4:8,2);c.restore()
    }
    c.fillStyle='#60ece7';c.fillRect(x-11,84,22,4)
   }
   c.fillStyle='#c7f9ea';for(let k=0;k<5;k++)c.fillRect(53+k*13,27,8,3+k*2);
   for(let k=0;k<6;k++){c.fillStyle=k<4?'#39f2cc':'#fa634f';c.fillRect(730,19+k*15,11,11)}
  });
  const tela=mesh(plane,flat(0xffffff,{map:painel}),0,.904,-.357,barco,false);tela.scale.set(1.232,.197,1);tela.rotation.x=-.24;
  // Postos de comando com costuras e encostos integrados.
  for(const s of lados){
   const x=s*.378;
   arred(barco,inox,x,.381,.433,.318,.244,.339,.062);
   arred(detalhes,preto,x,.559,.422,.634,.196,.69,.069);
   arred(detalhes,banco,x,.632,.381,.485,.115,.528,.044);
   arred(barco,casco,x,.865,.698,.575,.608,.183,.079,.16);
   arred(detalhes,banco,x,.887,.623,.532,.563,.164,.07,.16);
   for(const q of lados){
    arred(detalhes,grafite,x+.249*q,.849,.547,.104,.544,.213,.047,.218);
    arred(detalhes,colete,x+.237*q,.878,.427,.034,.441,.034,.016,.218);
    arred(detalhes,preto,x+.265*q,.727,.344,.075,.165,.5,.035);
   }
   arred(detalhes,preto,x,1.129,.72,.438,.18,.182,.077,.117);
   for(let j=0;j<4;j++)arred(detalhes,banco,x,.758+j*.082,.521+j*.014,.394,.078,.065,.032,.169);
   for(let j=0;j<3;j++)box(detalhes,faixa,x+(j-1)*.052,1.102,.821,.026,.083,.013,.17,0,-.42);
   box(detalhes,preto,x,.918,.817,.426,.135,.012,.16);
   for(let j=-2;j<=2;j++)box(detalhes,xadrez,x+j*.062,.921,.825,.016,.089,.008,.16,0,.209);
   for(const r of lados)fixar(barco,inox,x+r*.172,.925,.825,.013,PI/2);
   linha(barco,inox,[[x-.168,.724,.752],[x-.145,.686,.829],[x-.086,.672,.849],
    [x+.086,.672,.849],[x+.145,.686,.829],[x+.168,.724,.752]],.011)
  }
  const x=.378;
  arred(detalhes,preto,.017,.632,.029,.082,.329,.273,.035);
  linha(barco,inox,[[.02,.681,.016],[.02,.791,.013],[.02,.848,-.076]],.017);
  forma(detalhes,colete,.02,.852,-.077,.051,.036,.046,ovalLeve);
  linha(barco,casco,[[x,.841,-.429],[x,.872,-.278],[x,.977,-.111]],.069);
  const cubo=group(barco,x,.977,-.111);cubo.rotation.x=-.297;
  leme=group(cubo);
  mesh(new T.TorusGeometry(.172,.021,8,36),casco,0,0,0,leme);
  for(let j=0;j<3;j++){
   const a=j*TAU/3-PI/2;
   box(leme,inox,.086*cos(a),.086*sin(a),0,.157,.034,.014,0,0,a);
   fixar(leme,inox,.042*cos(a),.042*sin(a),.043,.008,PI/2)
  }
  forma(leme,casco,0,0,.012,.064,.065,.038,ovalLeve);
  forma(leme,laranja,0,.173,0,.022,.023,.023,ovalLeve);
  // Técnica da equipe com colete salva-vidas, faixas refletivas, rádio e viseira.
  const pele=tecido(0xae6245),cabelo=tecido(0x251823),uniforme=tecido(0x093647),luz=tecido(0xf6f2d4);
  piloto=group(barco,x,.686,.384);
  forma(piloto,grafite,0,.057,0,.181,.103,.146);
  for(const s of lados){
   linha(detalhes,uniforme,[[x+.088*s,.73,.409],[x+.125*s,.717,.227],[x+.145*s,.689,.008]],.085);
   linha(detalhes,grafite,[[x+.145*s,.687,.018],[x+.141*s,.533,-.068],[x+.136*s,.345,-.174]],.061);
   forma(detalhes,preto,x+.136*s,.309,-.226,.077,.065,.144);
  }
  forma(piloto,uniforme,0,.291,-.03,.204,.299,.142);
  forma(piloto,colete,0,.329,-.027,.225,.237,.167);
  for(const s of lados){
   arred(piloto,colete,s*.108,.349,-.048,.184,.412,.281,.068,-.094);
   arred(piloto,luz,s*.129,.482,.098,.132,.059,.013,.005);
   linha(piloto,preto,[[s*.112,.191,.091],[s*.122,.423,.128],[s*.127,.558,.06],[s*.127,.563,-.136],[s*.103,.218,-.203]],.019);
   forma(piloto,uniforme,s*.215,.461,-.068,.081,.087,.083);
   const cot=[s*.247,.238,-.242];
   linha(piloto,uniforme,[[s*.21,.46,-.063],[s*.239,.356,-.155],cot],.068);
   linha(piloto,pele,[cot,[s*.222,.265,-.36],[s*.174,.313,-.466]],.051);
   forma(piloto,pele,...cot,.064,.062,.066);
   forma(piloto,preto,s*.173,.319,-.469,.052,.073,.049);
   forma(piloto,pele,s*.147,.355,-.488,.026,.035,.024,ovalLeve);
   linha(piloto,luz,[[s*.165,.392,-.136],[s*.23,.393,-.142],[s*.299,.382,-.119]],.012);
  }
  arred(piloto,preto,0,.242,-.028,.438,.059,.346,.026);
  arred(piloto,preto,-.16,.432,-.185,.091,.169,.072,.018,-.086);
  linha(piloto,preto,[[-.19,.511,-.169],[-.205,.63,-.162]],.009);
  forma(piloto,pele,0,.571,-.083,.077,.131,.079);
  cabeca=group(piloto,0,.658,-.093);
  forma(cabeca,pele,0,.065,0,.108,.146,.111);
  forma(cabeca,pele,0,-.012,-.034,.088,.078,.079);
  forma(cabeca,pele,0,.014,-.104,.018,.031,.024);
  forma(cabeca,cabelo,0,-.022,-.109,.034,.005,.007,ovalLeve);
  forma(cabeca,cabelo,0,.083,.067,.119,.145,.086);
  forma(cabeca,cabelo,0,.065,.149,.083,.077,.076);
  for(let k=0;k<10;k++){
   const a=k*2.4;
   forma(cabeca,cabelo,.071*sin(a),.044+.063*cos(a),.157,.044,.051,.041,ovalLeve);
  }
  forma(cabeca,uniforme,0,.155,.002,.138,.095,.145);
  forma(cabeca,colete,0,.123,-.138,.138,.014,.114).rotation.x=-.093;
  forma(cabeca,faixa,0,.245,.002,.017,.011,.018,ovalLeve);
  for(const s of lados){
   forma(cabeca,pele,s*.106,.052,.006,.021,.033,.022);
   forma(cabeca,grafite,s*.046,.056,-.099,.055,.034,.025);
   forma(cabeca,xadrez,s*.048,.066,-.117,.027,.007,.007,ovalLeve);
   linha(cabeca,preto,[[s*.078,.057,-.095],[s*.105,.065,-.051],[s*.116,.068,-.002]],.006);
   forma(cabeca,preto,s*.122,.071,.009,.03,.052,.046);
   forma(cabeca,cinza,s*.143,.071,.009,.011,.032,.032,ovalLeve);
   linha(cabeca,preto,[[s*.121,.087,0],[s*.125,.149,0],[s*.065,.237,0],[0,.247,0]],.011);
  }
  linha(cabeca,preto,[[-.11,.045,.004],[-.118,-.007,-.087],[-.039,-.029,-.145]],.008);
  forma(cabeca,grafite,-.035,-.027,-.144,.022,.015,.014,ovalLeve);
  // Dupla de motores de popa, carenagem moldada e rabeta articulada.
  for(const s of lados){
   const x=.421*s;
   arred(barco,inox,x,.205,2.465,.351,.48,.179,.047);
   const m=group(barco,x,.186,2.486);motores.push(m);
   const g=group(m,0,-.186,0);
   const tampa=(a,b)=>{
    const u=TAU*a,r=.905+.115*sin(b*PI)-.14*pow(1-b,4)-.107*pow(b,6);
    return [.264*r*Math.sign(sin(u))*pow(abs(sin(u)),.644),.246+b*.637-.033*cos(u)*b,
     .274+.345*r*Math.sign(cos(u))*pow(abs(cos(u)),.69)-.048*b]
   };
   malha(g,casco,28,11,tampa);
   arred(g,casco,0,.812,.22,.472,.147,.579,.067);
   arred(g,turquesa,0,.881,.202,.314,.04,.491,.018);
   for(const side of lados)arred(g,inox,side*.182,.884,.211,.012,.018,.393,.005);
   for(let j=0;j<6;j++)box(g,casco,0,.902,.077+j*.049,.218,.007,.017);
   for(const a of lados){
    box(g,casco,a*.233,.672,.273,.058,.129,.302);
    for(let k=0;k<6;k++)box(g,inox,a*.264,.669,.168+k*.044,.012,.087,.014,.29);
    for(const z of [.117,.437])fixar(g,inox,a*.258,.671,z,.011,0,PI/2);
    // Tirantes articulados e mangotes de retorno na popa.
    linha(g,inox,[[a*.134,.036,.121],[a*.141,.112,.074],[a*.147,.28,.01]],.023);
    linha(g,casco,[[a*.164,.349,.046],[a*.242,.269,-.011],[a*.21,.189,-.019],[a*.105,.171,.011]],.016);
    box(g,casco,a*.154,.276,.019,.053,.112,.103);
    fixar(g,inox,a*.185,.278,.016,.028,0,PI/2)
   }
   for(const [c,y,h] of [[turquesa,.337,.166],[laranja,.266,.047]]){
    malha(g,c,28,2,(a,b)=>{
     const p=tampa(a,y+h*b-.054*cos(TAU*a));p[0]*=1.017;p[2]=.24+(p[2]-.24)*1.016;return p
    });
   }
   const exaustor=(a,b,d)=>{
    const p=tampa((a-.5)*.139,.692+b*.154);p[2]+=d;return p
   };
   malha(g,casco,7,4,(u,v)=>exaustor(u,v,.006));
   for(let j=0;j<3;j++)malha(g,inox,7,1,(u,v)=>exaustor(.075+.85*u,.139+j*.295+v*.093,.012));
   for(const side of lados)linha(g,inox,[[side*.123,.573,.597],[side*.081,.546,.604],[0,.464,.606]],.012);
   arred(g,casco,0,.111,.21,.277,.361,.413,.059);
   arred(g,casco,0,-.194,.252,.16,.469,.327,.065);
   arred(g,inox,0,-.112,.284,.344,.027,.459,.012);
   forma(g,casco,0,-.393,.268,.1,.103,.243);
   box(g,casco,0,-.507,.293,.031,.171,.208,-.327);
   const prop=group(g,0,-.392,.498);
   prop.name='Hélice da Viração';
   for(let j=0;j<3;j++){
    const a=j*TAU/3;
    malha(prop,inox,7,4,(u,v)=>{
     const l=.016+u*.155,an=a+.51*u+.381*(v-.5);
     const b=(v-.5)*(.083+.032*sin(u*PI));
     return [l*cos(an)-b*sin(an),l*sin(an)+b*cos(an),.019+.035*sin(v*PI)+b*.32]
    })
   }
   forma(prop,inox,0,0,.024,.046,.046,.086,ovalLeve);
   soldar(prop);
   propulsores.push(prop);
   soldar(g);
   veicular57.montar(g,'Tomada e suporte de trim',23,l=>{
    // Os dutos e os anodos solidários à rabeta acompanham o esterço.
    for(const s of lados){
     const entrada=(u,v)=>{
      const p=tampa(s*(.166+.127*u),.202+.109*v);
      return [p[0]+s*.009,p[1],p[2]]
     };
     l.pele(0x0c1620,9,3,entrada);
     for(let j=0;j<6;j++){
      const a=entrada(.11+j*.154,.075),b=entrada(.15+j*.154,.925);
      l.fio(0x8198a1,[a,b],.006)
     }
     l.fio(0x647781,[[s*.097,-.091,.116],[s*.097,.049,.036],[s*.101,.111,.082]],.02,6);
     veicular57.disco(l,0xb3bcbd,s*.106,.073,.123,.028,.087,'x',12)
    }
    veicular57.caixa(l,0x24313b,0,.892,.431,.172,.023,.117,.035);
    veicular57.caixa(l,0x91adbd,0,.906,.431,.112,.009,.067,.022)
   },'viracao-motor');
  }
  // Somente os grupos rígidos são soldados. Luzes sem iluminação dinâmica.
  soldar(leme);soldar(cabeca,true);soldar(piloto,true);soldar(detalhes,true);soldar(barco);
  veicular57.montar(barco,'Boia, bolsa estanque e cabos de popa',27,l=>{
   const {aro,caixa,disco}=veicular57;
   for(let i=0;i<12;i++)l.pele(i%3?0xe4551c:0xe7efe6,4,8,(u,v)=>{
    const a=TAU*(i+u)/12,b=TAU*v,k=.216+.062*cos(b);
    return [-.397+k*cos(a),.898+.061*sin(b),1.775+k*sin(a)]
   });
   aro(l,0xe6c694,-.397,.913,1.775,.298,.009,'y',26);
   for(const s of lados){
    l.bloco(0x193841,-.397+s*.172,.831,1.793,.038,.023,.59);
    l.fio(0xbcd1c4,[[-.397+s*.107,.828,1.546],[-.397+s*.107,.966,1.568],[-.397+s*.107,.966,1.961],[-.397+s*.107,.828,2.006]],.011)
   }
   caixa(l,0x254759,.372,.934,1.771,.478,.196,.487,.071,4);
   caixa(l,0x128b84,.372,1.029,1.771,.494,.063,.494,.061,4);
   for(const s of lados){
    l.bloco(0x152132,.372+s*.134,.952,1.771,.034,.23,.497);
    l.bloco(0xc9c6ad,.372+s*.134,.978,2.022,.061,.072,.023);
    disco(l,0x1e3844,.372+s*.134,.981,2.04,.012,.018,'z',6)
   }
   l.fio(0x182b36,[[.293,1.052,1.761],[.303,1.111,1.761],[.438,1.111,1.761],[.448,1.052,1.761]],.016,5)
  },'viracao');
  if(typeof aeromar56!=='undefined'){
   for(const m of reflexos)aeromar56.revestir(m,1,m===casco?.66:.04,m===inox?1.18:.76,m===vidro?.1:.63);
   const couro=new T.MeshPhongMaterial({vertexColors:true,shininess:16,specular:0x363841});
   aeromar56.revestir(couro,1,.82,.28,.46);
   for(const o of detalhes.children)if(o.isMesh&&o.material.vertexColors&&!o.material.isMeshBasicMaterial)o.material=couro
  }
  for(const s of lados){
   halos.push(glow(barco,s*.568,.996,2.336,0x59f8ff,.79,.127,.38));
   halos.push(glow(barco,s*.812,.765,-2.121,0xe0f9ff,.845,.297,.48));
  }
  esteira=criarEsteira();spray=criarSpray();contato=criarContato();
 }
 // Uma película de água escurecida junto à quilha e duas cristas que se
 // abrem atrás da proa. Fica no nível da água, sem acompanhar o balanço.
 function criarContato(){
  const tempo={value:0},vel={value:0};
  const m=new T.ShaderMaterial({uniforms:{tempo,vel,night},transparent:true,depthWrite:false,
   vertexShader:`
    varying vec2 casco;
    void main(){
     casco=position.xy*vec2(5.6,7.4);
     gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);
    }`,
   fragmentShader:`
    varying vec2 casco;uniform float tempo,vel,night;
    void main(){
     float x=abs(casco.x),y=casco.y,t=tempo*3.13;
     float curva=1.-smoothstep(.41,2.79,y);
     float sombra=(1.-smoothstep(.63,1.86,x+.64*(1.-curva)))*(1.-smoothstep(1.54,3.49,abs(y+.13)));
     float giro=sin(4.6*y+3.11*x+t)+.47*cos(14.57*y+9.3*x+t*1.62);
     float ruido=.5+.25*sin(27.*y+2.8*giro+t)+.25*cos(33.*x-1.1*giro+t*1.92);
     float espuma=1.-smoothstep(.01,.06+.24*ruido,abs(x-.12-.99*curva+.053*giro+.21*min(0.,y)));
     espuma*=smoothstep(-2.88,-1.84,y)*(1.-smoothstep(1.15,2.05,y))*vel;
     espuma*=smoothstep(.08,.92,ruido);
     vec3 mar=mix(vec3(.69,.98,1.),vec3(.26,.53,.61),night);
     gl_FragColor=vec4(mix(vec3(.025,.088,.126),mar,espuma),max(.53*sombra,.88*espuma));
    }`
  });
  const o=mesh(plane,m,0,0,0,nautica,false);o.name='Contato do casco';
  o.receiveShadow=false;o.scale.set(5.6,7.4,1);
  return (p,t,f)=>{
   o.position.set(p.x,ocean.position.y+.014,p.z);o.rotation.set(-PI/2,p.yaw,0,'YXZ');
   tempo.value=t;vel.value=f
  }
 }
 // Estações de espuma em coordenadas mundiais. Só a primeira linha acompanha
 // a embarcação. As anteriores expandem, envelhecem e preservam a trajetória.
 function criarEsteira(){
  const total=104,registros=Array.from({length:total},()=>({})),g=new T.BufferGeometry();
  const pos=new T.BufferAttribute(new Float32Array((total+1)*6),3).setUsage(T.DynamicDrawUsage);
  const dado=new T.BufferAttribute(new Float32Array((total+1)*8),4).setUsage(T.DynamicDrawUsage);
  const indices=[];
  for(let i=0;i<total;i++){
   const j=i*2;indices.push(j,j+1,j+3,j,j+3,j+2)
  }
  g.setIndex(indices);g.setAttribute('position',pos);g.setAttribute('trilha',dado);g.setDrawRange(0,0);
  const tempo={value:0};
  const mat=new T.ShaderMaterial({uniforms:{tempo,night},transparent:true,depthWrite:false,side:T.DoubleSide,
   vertexShader:`
    attribute vec4 trilha;varying vec4 dados;varying vec2 agua;
    void main(){dados=trilha;agua=position.xz;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}
   `,
   fragmentShader:`
    varying vec4 dados;varying vec2 agua;uniform float tempo,night;
    float hash(vec2 p){vec3 q=fract(vec3(p.xyx)*.1031);q+=dot(q,q.yzx+31.12);return fract((q.x+q.y)*q.z);}
    float n(vec2 p){vec2 a=floor(p),f=fract(p);f=f*f*(3.-2.*f);
     return mix(mix(hash(a),hash(a+vec2(1.,0.)),f.x),mix(hash(a+vec2(0.,1.)),hash(a+vec2(1.)),f.x),f.y);}
    void main(){
     float d=dados.y,u=abs(dados.x),vida=dados.z;
     float eddy=n(agua*1.92+vec2(tempo*.33,tempo*-.24));
     vec2 s=vec2(dados.x*(7.3+.54*d),dados.w*1.13+tempo*1.88);
     float bolha=n(s+eddy*2.5)*.45+n(agua*7.+eddy+tempo*.57)*.35+n(agua*18.-tempo*.73)*.20;
     float lado=1.-smoothstep(.046,.232,abs(u-.726+.127*(eddy-.5)));
     float espuma=1.-smoothstep(.0,.63,u);
     float jatos=1.-smoothstep(.015,.193,abs(u-.325/(1.+d*.25)));
     float onda=lado*(.34+.58*eddy)+espuma*(.44+.51*bolha)+jatos*exp(-.245*d);
     float contorno=(1.-smoothstep(.72,1.,u))*smoothstep(.0,1.36,d);
     float trama=smoothstep(.23,.71,bolha+.17*onda);
     float alfa=clamp(onda*vida*contorno*trama,0.,.91);
     vec3 cor=mix(vec3(.14,.72,.71),vec3(.95,1.,1.),trama);
     gl_FragColor=vec4(cor*mix(vec3(1.),vec3(.54,.7,.85),night),alfa);
    }`
  });
  mat.forceSinglePass=true;
  const m=mesh(g,mat,0,0,0,nautica,false);m.frustumCulled=false;m.receiveShadow=false;m.name='Esteira';
  let ponta=0,n=0,sentido=1,distancia=0;
  function zerar(){n=ponta=distancia=0;m.visible=false;g.setDrawRange(0,0)}
  function atualizar(t,p,forca){
   const sy=sin(p.yaw),cy=cos(p.yaw),v=abs(p.v),s=p.v<-.15?-1:p.v>.15?1:sentido;
   if(s!==sentido){zerar();sentido=s}
   const offset=s>0?1.48:-1.83,x=p.x+sy*offset,z=p.z+cy*offset;
   const ultimo=registros[ponta],avanco=n?Math.hypot(x-ultimo.x,z-ultimo.z):0;
   const passo=eco?.713:.421;
   if(v>.51&&(!n||avanco>passo)){
    distancia+=avanco;ponta=(ponta+1)%total;
    const q=registros[ponta];q.x=x;q.z=z;q.sy=sy;q.cy=cy;q.t=t;q.s=forca;q.d=distancia;
    n=min(total,n+1)
   }
   const topo=distancia+(n?Math.hypot(x-registros[ponta].x,z-registros[ponta].z):0);
   tempo.value=t;
   const y=ocean.position.y+.022;
   const raio=s>0?1.385:1.095;
   pos.setXYZ(0,x-cy*raio,y,z+sy*raio);pos.setXYZ(1,x+cy*raio,y,z-sy*raio);
   dado.setXYZW(0,-1,0,forca,topo);dado.setXYZW(1,1,0,forca,topo);
   for(let j=0;j<n;j++){
    const q=registros[(ponta-j+total)%total],d=topo-q.d,idade=t-q.t;
    if(idade>3.63||d>49){n=j;break}
    const largura=raio+d*.177+idade*.454;
    const a=q.s*pow(max(0,1-idade/3.63),1.39)*min(1,(49-d)/9.6);
    const k=2+2*j;
    pos.setXYZ(k,q.x-q.cy*largura,y,q.z+q.sy*largura);
    pos.setXYZ(k+1,q.x+q.cy*largura,y,q.z-q.sy*largura);
    dado.setXYZW(k,-1,d,a,q.d);dado.setXYZW(k+1,1,d,a,q.d)
   }
   pos.needsUpdate=dado.needsUpdate=true;g.setDrawRange(0,n*6);m.visible=n>1;
  }
  return {atualizar,zerar}
 }
 // Gotas com velocidade inicial e movimento balístico. A emissão segue o tempo
 // simulado e usa uma sequência privada para não deslocar a geração da cidade.
 function criarSpray(){
  const capacidade=412,g=new T.BufferGeometry(),escala={value:1};
  const xyz=new T.BufferAttribute(new Float32Array(capacidade*3),3).setUsage(T.DynamicDrawUsage);
  const tamanhos=new T.BufferAttribute(new Float32Array(capacidade*2),2).setUsage(T.DynamicDrawUsage);
  g.setAttribute('position',xyz);g.setAttribute('gota',tamanhos);
  const nivelAgua={value:ocean.position.y};
  const mat=new T.ShaderMaterial({uniforms:{escala,night,nivelAgua},transparent:true,depthWrite:false,
   vertexShader:`
    attribute vec2 gota;uniform float escala,nivelAgua;varying float alfa,altura;
    void main(){vec4 p=modelViewMatrix*vec4(position,1.);
    gl_Position=projectionMatrix*p;gl_PointSize=clamp(gota.x*escala/max(.72,-p.z),1.,52.);alfa=gota.y;
    float dy=gl_PointSize*1.754*max(.72,-p.z)/(escala*projectionMatrix[1][1]);
    altura=(position.y-nivelAgua)/max(.005,dy*viewMatrix[1][1]);}`,
   fragmentShader:`
    varying float alfa,altura;uniform float night;
    void main(){
     vec2 p=gl_PointCoord-.5;
     float a=max(0.,1.-4.*dot(p,p));
     a*=smoothstep(.002,.173,altura-p.y);
     float grao=fract(52.982*fract(12.736*p.x+31.569*p.y));
     gl_FragColor=vec4(mix(vec3(.93,1.,1.),vec3(.56,.78,1.),night),alfa*a*a*(.76+grao*.48));
    }`
  });
  const m=new T.Points(g,mat);nautica.add(m);m.name='Borrifo';m.frustumCulled=false;m.renderOrder=1;
  let id=0,frac=0;
  const gotas=Array.from({length:capacidade},()=>({vida:0}));
  let estado=7397;
  function amostra(){estado=(Math.imul(estado,1664525)+1013904223)>>>0;return estado/4294967296}
  function zerar(){
   id=0;frac=0;for(const q of gotas)q.vida=0;g.setDrawRange(0,0);m.visible=false
  }
  function atualizar(dt,p,forca){
   const nivel=ocean.position.y,sy=sin(p.yaw),cy=cos(p.yaw),s=p.v<0?-1:1;
   escala.value=renderer.domElement.height*.877;nivelAgua.value=nivel;
   if(abs(p.v)>1.11)frac+=dt*forca*(eco?319:756);
   while(frac>=1){
    frac--;const q=gotas[id];id=(id+1)%capacidade;
    const lado=amostra()<.5?-1:1,fino=amostra()<.51,frente=amostra()<.56;
    const du=(frente?1.044:.414)*lado+(amostra()-.5)*.218;
    const dz=frente?(.52-1.6*amostra())*s:2.929;
    const ant=amostra(),x=mix(p.x,xAnt,ant),z=mix(p.z,zAnt,ant);
    q.x=x+cy*du+sy*dz;q.y=nivel+.061+amostra()*.092;q.z=z-sy*du+cy*dz;
    const lateral=lado*(frente?1.3+amostra()*2.65:amostra()*2.55)*forca;
    const tras=s*(frente?-.31*abs(p.v):1.2+amostra()*5.78*forca);
    q.vx=cy*lateral+sy*tras;q.vz=-sy*lateral+cy*tras;
    q.vy=(.64+amostra()*(frente?2.257:2.958))*forca;
    q.r=fino?.024+amostra()*.048:.093+amostra()*.174;
    q.a=fino?.95:.32;q.vida=1;
   }
   let l=0;
   for(const q of gotas)if(q.vida>0){
    q.x+=dt*q.vx;q.z+=dt*q.vz;q.y+=dt*(q.vy-4.905*dt);q.vy-=dt*9.81;
    q.vida=q.y<=nivel?0:max(0,q.vida-dt*1.349);
    if(q.vida>0){
     xyz.setXYZ(l,q.x,q.y,q.z);
     tamanhos.setXY(l,q.r*(2-q.vida),q.a*q.vida);l++;
    }
   }
   m.visible=l>0;xyz.needsUpdate=tamanhos.needsUpdate=true;g.setDrawRange(0,l);
  }
  return {atualizar,zerar}
 }
 // A geometria do oceano é plana. Acompanha a mesma ondulação de cor de mundo.js
 // nos apoios imaginários do casco, sem deslocar o plano da espuma.
 function onda(x,z,t){
  return .032*(sin(x*1.26+t+sin(z*.68))+sin(z*1.86+t*.74+sin(x*2)))+
    .028*sin(x*.277-z*.337+t*1.723);
 }
 function atualizar(t,dt,p){
  if(!nautica)construir();
  nautica.visible=true;
  dt=clamp(dt,0,.118);
  if(inicio||Math.hypot(p.x-xAnt,p.z-zAnt)>6){
   spray.zerar();esteira.zerar();
   xAnt=p.x;zAnt=p.z;ultimaV=p.v;altura=lemeSuave=trim=rolagem=fase=0;inicio=false;
  }
  const v=abs(p.v),rapido=clamp(v/23,0,1),forca=Math.sqrt(clamp(v/19,0,1));
  const sy=sin(p.yaw),cy=cos(p.yaw),acel=dt>0?clamp((p.v-ultimaV)/dt,-12,10):0;
  const frente=onda(p.x-1.896*sy,p.z-1.896*cy,t);
  const tras=onda(p.x+1.713*sy,p.z+1.713*cy,t);
  const lado=onda(p.x+.916*cy,p.z-.916*sy,t)-onda(p.x-.916*cy,p.z+.916*sy,t);
  const filtro=1-Math.exp(-dt*6.83);
  fase+=dt;
  lemeSuave+=filtro*(clamp(p.steer,-1,1)-lemeSuave);
  const plano=p.v>0?.059*rapido+.035*sin(rapido*PI):-.008*forca;
  const arfar=(frente-tras)/3.59+plano+acel*.0031+.009*sin(t*7.72)*rapido;
  const rolar=lado*.41+lemeSuave*clamp(v/15,0,1)*.166+.008*sin(t*2.28);
  trim+=(arfar-trim)*filtro;rolagem+=(rolar-rolagem)*filtro;
  altura+=((frente+tras)*.38+.016*sin(t*2.43)+.105*rapido-altura)*filtro;
  barco.position.set(p.x,ocean.position.y+altura,p.z);
  barco.rotation.set(trim,p.yaw,rolagem,'YXZ');
  for(let i=0;i<motores.length;i++){
   const g=motores[i];
   g.rotation.y=lemeSuave*.222;g.rotation.x=.039*rapido;
   const prop=propulsores[i];
   if(!(typeof movimentoSuave!=='undefined'&&movimentoSuave.matches))prop.rotation.z=(prop.rotation.z+Math.sign(g.position.x)*p.v*dt*3.9)%TAU
  }
  leme.rotation.z=lemeSuave*.386;
  piloto.rotation.set(-.063*rapido,.054*lemeSuave,-.38*rolagem,'YXZ');
  cabeca.rotation.set(.027*sin(t*1.68)-trim*.37,.238*lemeSuave+.051*sin(t*.7),-.096*rolagem);
  const ambiente=noite?envNoite:envMap;
  if(reflexos[0].envMap!==ambiente)for(const m of reflexos)m.envMap=ambiente;
  lentes.color.setHex(noite?0xf2fcff:0xffefc3).multiplyScalar(noite?1.46:1);
  for(const h of halos){h.visible=!eco;h.material.opacity=noite?.667:.202}
  esteira.atualizar(fase,p,forca);spray.atualizar(dt,p,forca);contato(p,fase,forca);
  xAnt=p.x;zAnt=p.z;ultimaV=p.v;
 }
 function ocultar(){
  inicio=true;
  if(nautica){nautica.visible=false;esteira.zerar();spray.zerar()}
 }
 return {atualizar,ocultar};
})();
