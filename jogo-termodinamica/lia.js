'use strict';
// Lia, instrutora de balonismo da Orla. Unidade do corpo em metros.
// As medidas locais do rosto são milímetros. O nariz aponta para -Z.
const liaOrla=(()=>{
 const lados=[-1,1],{sin,cos,exp,sqrt,abs}=Math;
 const gauss=(a,b=0)=>exp(-a*a-b*b);
 const anel=(p,m,x,y,z,r,t,a=0,b=0)=>{
  const o=mesh(new T.TorusGeometry(r,t,6,24),m,x,y,z,p);o.rotation.set(a,b,0);return o;
 };
 const faixa=(a,b,n,f)=>Array.from({length:n+1},(_,j)=>f(mix(a,b,j/n)));
 function fio(g,m,p,r,n=p.length*2){
  const curva=new T.CatmullRomCurve3(p.map(q=>V(...q)));
  return mesh(new T.TubeGeometry(curva,n,r,5),m,0,0,0,g);
 }
 // Malha paramétrica que também pode ser deformada durante a fala.
 function retalho(g,m,n,k,f,uv=false,cores=false){
  const a=new T.BufferGeometry(),idx=[],q=(n+1)*(k+1);
  const pos=new T.BufferAttribute(new Float32Array(q*3),3);
  const tc=uv?new T.BufferAttribute(new Float32Array(q*2),2):null;
  const col=cores?new T.BufferAttribute(new Float32Array(q*3),3):null;
  for(let i=1;i<=n;i++)for(let j=1;j<=k;j++){
   const b=i*(k+1)+j,c=b-k-1;
   idx.push(c-1,b-1,b,c-1,b,c);
  }
  a.setIndex(idx);a.setAttribute('position',pos);
  if(tc)a.setAttribute('uv',tc);if(col)a.setAttribute('color',col);
  function definir(gerar){
   for(let i=0,h=0;i<=n;i++)for(let j=0;j<=k;j++,h++){
    const p=gerar(i/n,j/k);
    pos.setXYZ(h,p[0],p[1],p[2]);
    if(tc)tc.setXY(h,p[3],p[4]);if(col)col.setXYZ(h,p[3],p[4],p[5]);
   }
   pos.needsUpdate=true;if(tc)tc.needsUpdate=true;
   if(!m.isMeshBasicMaterial)a.computeVertexNormals();
  }
  definir(f);
  const o=mesh(a,m,0,0,0,g,false);o.receiveShadow=false;
  a.computeBoundingSphere();a.boundingSphere.radius+=13;
  return {o,definir};
 }
 function criar(cameraLocal=camera,periodo=()=>noite){
  const root=new T.Group(),base=group(root,0,.947,0),tronco=group(base);
  const cabeca=group(tronco,0,.645,-.028);cabeca.scale.set(.001,.00098,.001);
  root.name='Lia · instrutora de voo';cabeca.name='Lia · rosto';
  const pelo=matte(0x22151b),cafe=matte(0x351e21),canela=matte(0x553025),
    pele=matte(0xb96543),ouro=matte(0xe7a54d),marinho=matte(0x0e2432),verde=matte(0x17656c),
    petrol=matte(0x184351),claro=matte(0x32828b),areia=matte(0xded4b9),creme=matte(0xfff0cf),
    ocre=matte(0xad9072),coral=matte(0xed4932),escarlate=matte(0x9c2930),azul=matte(0x0b1722),
    grafite=matte(0x2b3b42),prata=matte(0xb8cbce),couro=matte(0x583831),lume=flat(0x78ffcb);
  const juntar=(g,cor=0x100b0c)=>{
   soldar(g,true);
   for(const m of g.children)if(m.isMesh&&m.material===coresOpacas){
    m.material=matte(0xffffff,{vertexColors:true,emissive:cor});
    m.receiveShadow=false;
   }
  };
  const crânio=group(cabeca),cabelo=group(cabeca),coque=group(cabeca,11,115,84);
  // Perfil anatômico de baixo para cima. A região frontal é esculpida a partir
  // da profundidade dos lábios, da ponte nasal, das maçãs e das órbitas.
  const rings=[[-110,6,-64,-58],[-107,26,-84,-37],[-101,43,-92,-7],[-88,59,-91,24],
   [-68,68,-96,56],[-48,75,-92,72],[-31,79,-91,86],[-14,81,-91,97],[3,81,-90,104],
   [22,81,-94,108],[46,83,-93,108],[72,82,-87,102],[94,71,-70,90],[113,48,-39,70],[125,6,4,23]];
  function corte(y){
   let j=0;while(j<rings.length-2&&y>rings[j+1][0])j++;
   const a=rings[j],b=rings[j+1],antes=rings[Math.max(0,j-1)],depois=rings[Math.min(j+2,rings.length-1)];
   const d=b[0]-a[0],t=clamp((y-a[0])/d,0,1);
   const h=i=>mix(a[i],b[i],t*t*(3-2*t))+t*(1-t)*d*
    ((1-t)*(b[i]-antes[i])/(b[0]-antes[0])-t*(depois[i]-a[i])/(depois[0]-a[0]));
   return [h(1),h(2),h(3)];
  }
  function plano(x,y,c=corte(y)){
   const d=abs(x),[w,z]=c;
   const face=sqrt(Math.max(0,1-(x/w)**2));
   const osso=5.3*gauss((d-39)/21,(y+20)/20)-5*gauss((d-34)/21,(y-1)/12)
     +3.3*gauss((d-33)/24,(y-18)/10)-2.3*gauss((d-58)/16,(y+48)/17)
     +1.5*gauss(x/36,(y+66)/12)-2.1*gauss(x/18,(y+86)/6);
   const nariz=9*gauss(x/11,(y+18)/26)+16.3*gauss(x/12,(y+35)/10)
     +9.4*gauss((d-11)/6.5,(y+39)/6)+3*gauss(x/5,(y+43)/5)+1.3*gauss((d-3)/2,(y+50)/7);
   return face*(z-osso-nariz);
  }
  // Os movimentos dos olhos e lábios consultam o relevo já calculado.
  const detalhe=new Float32Array(64*116);
  for(let i=0;i<116;i++){
   const c=corte(i-92);
   for(let j=0;j<64;j++)detalhe[i*64+j]=plano(j,i-92,c);
  }
  function relevo(x,y){
   const v=abs(x),w=y+92,i=Math.floor(v),j=Math.floor(w),a=j*64+i;
   return mix(mix(detalhe[a],detalhe[a+1],v-i),mix(detalhe[a+64],detalhe[a+65],v-i),w-j);
  }
  const tez=paint(0xffffff,{vertexColors:true,side:T.DoubleSide,specular:0x261612,shininess:29,emissive:0x30150e});
  const cor=new T.Color(0xbc704b);
  const peleRosto=retalho(cabeca,tez,74,74,(u,v)=>{
   const y=mix(-110,125,v),a=(u-.5)*PI,c=corte(y),x=c[0]*sin(a),d=abs(x),z=plano(x,y,c);
   const blush=gauss((d-43)/19,(y+24)/14)+.4*gauss(x/10,(y+36)/11);
   const esc=.34*gauss((d-34)/24,(y-5)/9)+.143*gauss((d-36)/20,(y+10)/7)+
    .24*gauss(x/14,(y+44)/4)+.16*gauss(x/18,(y+81)/6)+.17*gauss((d-27)/5,(y+62)/9)+
    .1*gauss((d-11)/3,(y+19)/16)+.071*gauss((d-21)/3,(y+53)/10)+.093*gauss(x/53,(y+102)/14)+
    .24*gauss((d-68)/14,(y+3)/54)+.29*gauss(x/63,(y-78)/20);
   const luz=1-esc+.09*gauss(x/8,(y+22)/16)+.056*gauss((d-41)/14,(y+16)/6);
   return [x,y,z,cor.r*luz*(1+.104*blush),cor.g*luz*(1-.19*blush),cor.b*luz*(1-.057*blush)];
  },false,true).o;
  // Mandíbula e queixo acompanham a articulação das vogais.
  const p=peleRosto.geometry.attributes.position,morfo=new T.BufferAttribute(new Float32Array(p.count*3),3);
  for(let j=0;j<p.count;j++){
   const y=p.getY(j),f=clamp((-y-68)/32,0,1);
   morfo.setXYZ(j,0,-5.1*f,.7*f);
  }
  peleRosto.geometry.morphAttributes.position=[morfo];peleRosto.geometry.morphTargetsRelative=true;peleRosto.updateMorphTargets();
  retalho(cabeca,tez,24,20,(u,v)=>{
   const y=mix(-110,125,v),c=corte(y),a=(u-.5)*PI;
   return [sin(a)*c[0],y,cos(a)*c[2],cor.r*.76,cor.g*.72,cor.b*.71];
  },false,true);
  // Íris âmbar com fibras, anel limbar, menisco e dois reflexos de luz.
  const lente=texture(512,256,(c,w,h)=>{
   const branco=c.createLinearGradient(0,0,0,h);
   branco.addColorStop(0,'#996862');branco.addColorStop(.51,'#f1dcc8');branco.addColorStop(.91,'#c18e76');
   c.fillStyle=branco;c.fillRect(0,0,w,h);c.translate(256,128);
   const grad=c.createRadialGradient(0,0,0,0,0,87);
   for(const [v,k] of [[0,'#100c0c'],[.49,'#150d0d'],[.511,'#955826'],[.714,'#724428'],[.937,'#341d17'],[1,'#1a1118']])grad.addColorStop(v,k);
   const disco=(x,y,r,c1)=>{c.fillStyle=c1;c.beginPath();c.arc(x,y,r,0,TAU);c.fill()};
   disco(0,0,88,grad);
   for(let i=0;i<104;i++){
    c.rotate(TAU/104);c.fillStyle=i%3?'#eeae5325':'#210e1438';c.fillRect(50+8*sin(i*2),-1,13+8*sin(i),2);
   }
   disco(0,0,46,'#181015');disco(-26,-33,13,'#fffff4');disco(24,18,5,'#fff6deac');
   c.resetTransform();
   const palpebra=c.createLinearGradient(0,0,0,h);
   palpebra.addColorStop(.128,'#351822af');palpebra.addColorStop(.461,'#35182200');
   c.fillStyle=palpebra;c.fillRect(0,0,w,h);
  });
  const branco=flat(0xffffff,{map:lente,side:T.DoubleSide}),cilios=flat(0x23141c,{side:T.DoubleSide});
  const dobra=matte(0x8b4436,{side:T.DoubleSide,emissive:0x200c0a});
  const sobrancelha=matte(0x371c1d,{side:T.DoubleSide,emissive:0x100609});
  const olhos=[];
  let fechar=0,moverOlho=0,alturaOlho=0,animo=0;
  for(const s of lados){
   const ponto=(u,v)=>{
    const arco=sin(u*PI)**.78,x=s*mix(16.5,50.95,u);
    const y=-1.26+3.6*u+arco*mix(-5.15+animo*.62,7.53-.7*u,v)*(1-fechar)-2.5*fechar*arco;
    const z=relevo(x,y)-.82-2.98*arco*(.29+v*(1-v)*2.84);
    return [x,y,z,.5-(x-s*33-moverOlho)/43,.5+(y-.91-alturaOlho)/21.5];
   };
   const superior=(u,v)=>{
    const a=ponto(u,1);
    return [a[0]+s*3*u**8,a[1]+(v-.23)*(.38+2.31*sin(u*PI)**.54)+1.7*u**6,a[2]-.63];
   };
   const inferior=(u,v)=>{
    const a=ponto(u,0);
    return [a[0],a[1]-.96*v*sin(u*PI),a[2]-.24];
   };
   const palpebra=(u,v)=>{
    const a=ponto(u,1),y=a[1]+(4+1.1*v)*sin(u*PI)**.56;
    return [a[0],y,relevo(a[0],y)-.8];
   };
   const olho=group(cabeca);
   for(const [n,k,m,fn,uv] of [[22,6,branco,ponto,true],[22,1,cilios,superior],[16,1,dobra,inferior],[16,1,dobra,palpebra]]){
    const parte=retalho(olho,m,n,k,fn,uv);
    olhos.push(()=>parte.definir(fn));
   }
   const arco=group(cabeca);
   retalho(arco,sobrancelha,20,3,(u,v)=>{
    const x=s*mix(14,61,u),y=16.85+7*sin(PI*u*.967)-1.26*u+(v-.5)*(1+4.8*(1-u**2))*clamp(12*u+.1,0,1);
    return [x,y,plano(x,y)-1.42];
   });
   olhos.push(()=>{arco.position.y=animo*(s===1?2.82:1.78)-fechar*1.46});
   forma(crânio,matte(0x662c24),s*8.44,-41.74,plano(8.44,-41.74)-.28,3.44,1.28,1.42).rotation.z=s*.134;
   for(let j=0;j<14;j++){
    const x=s*(14+40*(.5+.5*sin(4.25*j+s))),y=-15.7-10.4*(.54+.51*cos(j*1.667)),r=.4+.44*abs(sin(j*1.78));
    forma(crânio,matte(0x914d34),x,y,plano(x,y)-.22,r,r*.84,.36,ovalLeve);
   }
  }
  forma(crânio,cafe,25,-49.3,plano(25,-49.3)-.31,1.03,1.05,.59,ovalLeve);
  // Lábios e interior da boca em superfícies distintas. O sorriso eleva os cantos.
  let abertura=0;
  const boca=[];
  const maquiagem=[0x40191e,0x963735,0xc0534d,0xf8ded0].map((c,i)=>matte(c,{emissive:[0x150507,0x250911,0x341017,0x331b13][i],side:T.DoubleSide}));
  for(let i=0;i<4;i++){
   const contorno=(u,v)=>{
    const a=2*u-1,q=1-a*a,f=q**.82,x=a*(27.4+animo*2.19-abertura*1.37);
    const centro=-64.7+(5.5+animo*2.91)*a*a+.45*a,h=(1.15+abertura*10.3+animo*2.51)*f;
    const sup=centro+.31*h,inf=centro-.69*h;
    const y=[mix(inf,sup,v),sup+v*(4.4+2.29*gauss((abs(a)-.276)/.222))*f,
     inf-v*6.8*f,sup-h*v*.476*clamp((animo+abertura-.071)*2.4,0,1)][i];
    return [x,y,relevo(x,y)-.95-f*(i===0?.9:i===3?1.38:2.23+2.08*sin(v*PI)-2.49*v)];
   };
   const parte=retalho(cabeca,maquiagem[i],30,i===1||i===2?4:2,contorno);
   boca.push(()=>{parte.definir(contorno);if(i===3)parte.o.visible=animo+abertura>.071});
  }
  // Cabelo recolhido. Os gomos partem da linha da testa e convergem na nuca alta.
  const raiz=(a,t,extra=0)=>{
   const h=-39+110*Math.max(cos(a),0)**1.23+2*cos(a*5),y=mix(h,118,sin(t*1.51));
   const w=94*sqrt(1-((y-22)/121)**2),d=113*sqrt(1-((y-18)/127)**2);
   return [(w+extra)*sin(a),y+extra*t,(10-(d+extra)*cos(a))+t**4*49];
  };
  const madeixas=[pelo,cafe,canela,cafe];
  forma(cabelo,pelo,0,60,21,89,78,102);
  forma(cabelo,pelo,0,29,53,86,89,74);
  function contornoCabelo(u,v){
   const x=(u-.5)*145;
   const y=57-35*(x/72)**4-3*gauss(x/16)+sin(x*.32)*.88+v*28;
   return [x,y,plano(x,y)-1.09-8*sin(v*2.8)];
  }
  retalho(cabeca,matte(0x29181a,{side:T.DoubleSide}),46,6,contornoCabelo);
  for(let j=0;j<34;j++){
   const u=.008+(.96*j+.21*sin(3.9*j))/34,alt=(j%3)*.021;
   fio(cabelo,j%4?cafe:canela,faixa(0,1,5,t=>{
    const [x,y,z]=contornoCabelo(u+.037*t-.015*t*t,.037+alt+.51*t);
    return [x,y-1.25,z-.64];
   }),.68,6);
  }
  for(let j=0;j<34;j++){
   const a=TAU*j/34,p=faixa(0,1,10,t=>raiz(a+.39*t,t,1.5*cos(j)));
   p.unshift([p[0][0]*.869,p[0][1]+2,p[0][2]*.773]);
   const tranca=fio(cabelo,madeixas[j%4],p,10.41,16);
   // Reduzir o raio perto da raiz elimina as pontas serrilhadas na testa.
   const tubo=tranca.geometry,pontos=tubo.attributes.position;
   for(let i=0;i<4;i++){
    const meio=tubo.parameters.path.getPointAt(i/16);
    for(let k=0;k<6;k++){
     const id=i*6+k,q=V().fromBufferAttribute(pontos,id).lerp(meio,[.93,.61,.28,.11][i]);
     pontos.setXYZ(id,q.x,q.y,q.z);
    }
   }
   fio(cabelo,j%3?cafe:canela,faixa(.016,.789,8,t=>raiz(a+.39*t+.04,t,10.7)),1.84,9);
  }
  forma(coque,pelo,0,0,11,80,73,87);
  for(let j=0;j<18;j++){
   const a=j*2.39996,h=1-2*j/17,d=sqrt(1-h*h),x=68*d*sin(a),z=70*d*cos(a)+12,y=64*h;
   forma(coque,madeixas[j%4],x,y,z,27,26,32,ovalLeve);
   fio(coque,j%3?cafe:canela,faixa(0,TAU,9,u=>[x+23*cos(u),y+21*sin(u),z+sin(2*u)*12]),6,11);
  }
  const topo=faixa(-1.59,1.59,24,a=>[103*sin(a),149*cos(a)-1,1+13*cos(a)]);
  fio(crânio,azul,topo,11,29);
  fio(crânio,verde,topo.map(([x,y,z])=>[x*1.034,y+6,z-4]),6,29);
  fio(crânio,ouro,topo.map(([x,y,z])=>[x*1.06,y+7,z-7]),2.4,29);
  for(const s of lados){
   const m=p=>p.map(([x,y,z])=>[s*x,y,z]);
   forma(crânio,pele,82*s,-7,5,12,35,23);
   anel(crânio,ouro,89*s,-43,0,14,2.4,0,.46*s);
   // Conchas circum-aurais, dobradiças e extensão do microfone.
   forma(crânio,azul,97*s,-2,4,23,53,49);
   forma(crânio,grafite,111*s,-2,5,18,48,44);
   forma(crânio,verde,122*s,-4,4,15,38,35);
   anel(crânio,ouro,135*s,-4,4,21,2.72,0,PI/2);
   forma(crânio,marinho,136*s,-4,4,3,18,18);
   fio(crânio,prata,m([[109,39,3],[126,22,4],[136,0,5]]),4);
   forma(crânio,lume,139*s,-2,4,1.8,7,7,ovalLeve);
   box(crânio,ouro,s*115,43,3,18,17,22,0,0,s*.27);
   fio(cabelo,cafe,m([[52,62,-69],[66,40,-58],[70,16,-53],[74,-19,-43],[78,-41,-27]]),4.08);
   fio(cabelo,canela,m([[48,62,-74],[65,39,-62],[68,19,-59],[73,1,-51]]),1.73);
   fio(cabelo,cafe,m([[52,60,-72],[66,37,-62],[70,7,-56],[74,-24,-54],[72,-40,-53],[66,-53,-55]]),2.07,18);
   fio(cabelo,cafe,m([[74,26,62],[83,-17,47],[74,-65,37],[81,-79,35],[73,-95,44]]),4.2);
  }
  fio(crânio,azul,[[123,-19,-21],[106,-38,-78],[86,-64,-107],[54,-73,-118]],3.45);
  forma(crânio,azul,51,-74,-119,14,8.2,8.2).rotation.z=.09;
  forma(crânio,lume,51,-72,-126,.99,.999,.999,ovalLeve);
  juntar(crânio);juntar(cabelo);juntar(coque);
  // Jaqueta de voo, lenço, cintos, ferragens e identificação da central.
  const roupa=group(tronco),pernas=group(root),gola=group(roupa,0,-.006,0);
  const pano=(g,m,q,n=18)=>tecido(g,m,q,n);
  pano(roupa,matte(0x975139),[[.427,.07,.066],[.514,.048,.058,-.014],[.614,.05,.054,-.012],[.637,.066,.064]],24);
  pano(roupa,areia,[[.016,.161,.112],[.063,.157,.116],[.103,.148,.108],[.15,.151,.11],[.195,.158,.111],
   [.258,.171,.125,-.009],[.337,.183,.148,-.019],[.381,.188,.139,-.012],[.425,.209,.125],[.453,.192,.104],
   [.474,.152,.089],[.508,.078,.061]],28);
  pano(roupa,verde,[[.013,.168,.121],[.081,.161,.119],[.1,.148,.11]]);
  pano(roupa,petrol,[[.405,.206,.143],[.426,.213,.14],[.453,.197,.114],[.468,.174,.104],[.5,.105,.079]]);
  pano(gola,marinho,[[.46,.125,.115,-.008],[.496,.111,.104],[.515,.108,.103]]);
  pano(gola,escarlate,[[.453,.121,.114,-.016],[.473,.126,.118,-.014],[.513,.105,.104,-.019],[.529,.081,.078,-.024]],24);
  const volta=[[-.088,.514,.039],[-.106,.493,-.053],[-.055,.477,-.13],[.042,.488,-.131],[.084,.505,-.074],[.087,.52,.024]];
  fio(gola,coral,volta,.02,22);
  fio(gola,ocre,volta.map(([x,y,z])=>[x,y+.008,z-.019]),.0019,22);
  fio(gola,coral,[[.021,.484,-.135],[.051,.469,-.144],[.081,.459,-.126],[.107,.49,-.081]],.022,16);
  const lenco=group(roupa,-.061,.471,-.136);
  forma(lenco,coral,0,0,0,.029,.027,.028);
  for(const s of lados){
   const o=forma(lenco,s===1?escarlate:coral,s*.021,-.071,-.027,.023,.091,.011);
   o.rotation.x=.382;o.rotation.z=s*.23;
  }
  const zipe=[[0,.071,-.117],[0,.162,-.116],[0,.266,-.144],[0,.335,-.171],[0,.409,-.14],[0,.459,-.117]];
  fio(roupa,ocre,zipe,.012);fio(roupa,marinho,zipe.map(([x,y,z])=>[x,y,z-.01]),.004);
  box(roupa,ouro,0,.376,-.172,.013,.028,.009,-.12);
  for(const s of lados){
   const m=q=>q.map(([x,y,z])=>[s*x,y,z]);
   const cinto=m([[.124,.038,-.086],[.124,.18,-.081],[.124,.31,-.136],[.131,.391,-.13],[.15,.449,-.073],[.121,.48,.018],[.095,.391,.118],[.14,.063,.072]]);
   fio(roupa,marinho,cinto,.023);
   fio(roupa,verde,cinto.map(([x,y,z])=>[x,y,z-.009]),.019);
   fio(roupa,claro,cinto.map(([x,y,z])=>[x+.011*s,y,z-.022]),.0035);
   for(const [y,z] of [[.37,-.144],[.179,-.105]]){
    box(roupa,grafite,.125*s,y,z,.059,.048,.019);
    box(roupa,prata,.125*s,y,z-.011,.051,.036,.012);
    box(roupa,marinho,.125*s,y,z-.02,.035,.018,.007);
   }
   const bolsa=group(roupa,s*.092,.157,-.103);bolsa.rotation.y=-s*.414;
   box(bolsa,ocre,0,0,0,.104,.087,.032);
   box(bolsa,areia,0,0,-.008,.103,.083,.026);
   box(bolsa,creme,0,.026,-.024,.102,.027,.008);
   forma(bolsa,ouro,0,.018,-.031,.006,.006,.003,ovalLeve);juntar(bolsa);
   for(let j=0;j<3;j++){
    box(roupa,ouro,s*(.123+j*.01),.473-j*.003,-.039,.007,.008,.071,-.28,0,.043*s);
   }
  }
  const distintivo=texture(384,185,(c,w,h)=>{
   c.fillStyle='#082333';c.fillRect(0,0,w,h);c.strokeStyle='#b79053';c.lineWidth=8;c.strokeRect(5,5,w-10,h-10);
   c.textAlign='center';c.fillStyle='#ffdd89';c.font='bold 53px Arial';c.fillText('✦',192,57);
   for(const s of lados)for(let j=0;j<3;j++)c.fillRect(192+s*39,21+j*11,s*(99-18*j),6);
   c.fillStyle='#fff0ce';c.font='bold 78px Arial';c.fillText('L I A',192,127);
   c.fillStyle='#9bffdf';c.font='bold 28px Arial';c.fillText('V O O    /    O R L A',192,164);
  });
  const nome=mesh(plane,flat(0xffffff,{map:distintivo}),.064,.332,-.169,roupa,false);nome.rotation.y=PI-.218;nome.scale.set(.091,.044,1);
  // Bordado do balão na manga e nas costas da jaqueta.
  const simbolo=texture(320,320,(c,w,h)=>{
   c.translate(w/2,h/2);
   function disco(r,cor){c.beginPath();c.arc(0,0,r,0,TAU);c.fillStyle=cor;c.fill()}
   disco(157,'#092432');disco(148,'#ebc180');disco(139,'#0b404b');
   c.fillStyle='#b6ffed';c.font='bold 31px Arial';c.textAlign='center';c.fillText('O R L A',0,111);
   c.fillStyle='#f8da9c';c.fillRect(-20,38,40,23);
   for(const [a,tinta] of [[68,'#f7cf85'],[46,'#fb5a41'],[21,'#ffdfae']]){
    c.beginPath();c.moveTo(-a*.26,25);
    c.bezierCurveTo(-a*.3,9,-a,-22,-a,-59);
    c.bezierCurveTo(-a,-132,a,-132,a,-59);
    c.bezierCurveTo(a,-22,a*.3,9,a*.26,25);
    c.fillStyle=tinta;c.fill();
   }
   for(const s of lados)for(let j=0;j<3;j++){
    c.fillStyle='#efdbad';c.fillRect(s*(56+j*3),-12+j*13,s*(57-j*15),7);
   }
  });
  const bordado=matte(0xffffff,{map:simbolo,alphaTest:.5,emissive:0x191414});
  const costas=mesh(new T.PlaneGeometry(.148,.148,10,10),bordado,0,.298,.136,roupa,false);
  const borda=costas.geometry.attributes.position;
  for(let i=0;i<borda.count;i++){
   const x=borda.getX(i),y=borda.getY(i);
   borda.setZ(i,-1.53*x*x+.187*y-1.32*y*y);
  }
  costas.geometry.computeVertexNormals();
  // Rádio com antena flexível e cabo para o fone.
  const radio=group(roupa,-.139,.225,-.116);radio.rotation.y=.55;
  box(radio,azul,0,0,0,.06,.101,.054);box(radio,grafite,0,.016,-.024,.048,.047,.01);
  for(let j=0;j<4;j++)box(radio,marinho,0,j*.007+.005,-.033,.034,.003,.004);
  box(radio,lume,0,-.023,-.029,.026,.007,.004);
  fio(radio,azul,[[-.02,.047,0],[-.023,.091,0],[-.022,.114,0]],.005);juntar(radio);
  fio(roupa,azul,[[-.169,.235,-.112],[-.192,.31,-.123],[-.183,.44,-.092],[-.132,.493,.034],[-.122,.601,.015]],.004);
  juntar(roupa);juntar(lenco);juntar(gola);
  pano(pernas,petrol,[[.778,.094,.101],[.806,.161,.107],[.847,.188,.122],[.891,.189,.127],[.937,.161,.11],[.982,.149,.11]],24);
  pano(pernas,azul,[[.912,.185,.131],[.95,.169,.124],[.981,.166,.12]],24);
  box(pernas,grafite,0,.946,-.13,.094,.058,.014);box(pernas,prata,0,.946,-.141,.084,.046,.013);
  box(pernas,azul,0,.946,-.149,.056,.024,.006);
  const membros=[];
  for(const s of lados){
   const z=s===1?-.081:.069;
   const perna=group(pernas,s*.103,.851,0);
   perna.rotation.x=-z*.74;perna.rotation.z=s*(s===1?.072:.017);
   pano(perna,petrol,[[-.665,.058,.057],[-.591,.062,.055],[-.503,.067,.067],[-.445,.071,.071,-.012],
    [-.402,.074,.071,-.02],[-.358,.076,.075,-.009],[-.279,.077,.084],[-.17,.088,.091],[-.056,.095,.111],[.034,.088,.11],[.084,.068,.087]]);
   pano(perna,marinho,[[-.444,.072,.069,-.012],[-.419,.08,.079,-.018],[-.361,.077,.081,-.014],[-.338,.079,.079,-.008]]);
   forma(perna,verde,0,-.389,-.082,.057,.066,.021);
   fio(perna,claro,[[s*.078,-.077,-.057],[s*.075,-.2,-.046],[s*.069,-.337,-.041]],.004);
   box(perna,marinho,.078*s,-.185,0,.039,.143,.133);
   box(perna,verde,.091*s,-.18,-.007,.025,.129,.125);
   box(perna,claro,.102*s,-.135,-.006,.016,.031,.122);
   box(perna,coral,.112*s,-.142,0,.006,.03,.023);
   pano(perna,verde,[[-.656,.065,.066],[-.598,.068,.06],[-.575,.065,.061]]);
   pano(perna,ocre,[[-.572,.065,.062],[-.557,.065,.063]]);
   juntar(perna);
   const pe=group(pernas,s*(s===1?.155:.114),.078,z*.51);pe.rotation.y=-s*.135;
   pano(pe,couro,[[-.067,.073,.138,-.046],[-.029,.074,.134,-.046],[.005,.069,.11,-.03],[.052,.061,.079],[.112,.064,.072],[.148,.068,.073]]);
   pano(pe,azul,[[-.078,.071,.141,-.048],[-.055,.079,.144,-.048],[-.048,.076,.141,-.046]]);
   pano(pe,ocre,[[-.054,.078,.144,-.048],[-.045,.076,.144,-.048]]);
   forma(pe,couro,0,-.017,-.131,.067,.046,.062);
   for(let j=0;j<5;j++)box(pe,ocre,0,.009+.016*j,-.117+Math.min(3,j)*.014,.071,.007,.007,0,j%2?.26:-.26);
   pano(pe,grafite,[[.123,.069,.075],[.153,.071,.078]]);juntar(pe);
   shadow(root,s*.127,z*.5-.042,.344,.531,.009);
   const braco=group(tronco,s*.184,.394,-.003),ante=group(tronco),mao=group(tronco);
   pano(braco,areia,[[-.321,.049,.058],[-.279,.062,.066],[-.237,.067,.064],[-.217,.059,.065],[-.191,.065,.067],
    [-.151,.061,.066],[-.09,.067,.071],[-.029,.076,.084],[.015,.073,.08],[.052,.055,.066],[.069,.026,.033]]);
   pano(braco,petrol,[[-.045,.079,.086],[.011,.077,.087],[.048,.063,.074],[.068,.043,.055],[.079,.014,.019]]);
   pano(braco,marinho,[[-.108,.074,.081],[-.045,.081,.087]]);
   for(let j=0;j<3;j++){
    const y=-.061-j*.018,w=.081-j*.002;
    pano(braco,ouro,[[y,w,.088-j*.0015],[y+.01,w+.001,.089-j*.0015]]);
   }
   if(s<0){
    const patch=mesh(plane,bordado,-.049,-.158,-.051,braco,false);
    patch.rotation.y=-2.39;patch.scale.set(.081,.081,1);
   }
   pano(ante,areia,[[-.215,.039,.041],[-.187,.044,.047],[-.164,.052,.048],[-.137,.048,.053],[-.075,.064,.061],[-.026,.06,.067],[.019,.058,.057],[.044,.036,.041]]);
   pano(ante,verde,[[-.254,.039,.039],[-.233,.044,.042],[-.186,.051,.05]]);
   pano(ante,azul,[[-.243,.046,.046],[-.211,.051,.049]]);
   forma(ante,ouro,0,-.225,-.048,.027,.026,.011,ovalLeve);
   forma(ante,marinho,0,-.225,-.053,.021,.021,.009,ovalLeve);
   // Luvas curtas. As falanges acompanham o giro do punho.
   forma(mao,marinho,0,-.046,0,.043,.063,.026);
   forma(mao,verde,0,-.052,.013,.039,.045,.018);
   box(mao,ouro,0,-.028,.027,.027,.01,.006);
   for(let j=0;j<4;j++){
    const x=(1.5-j)*.019,h=[.069,.08,.074,.058][j];
    forma(mao,grafite,x*s,-.086,0,.012,.021,.015,ovalLeve);
    fio(mao,pele,[[x*s,-.089,0],[x*s*1.19,-.087-h*.47,-.004],[x*s*1.29,-.084-h,-.013]],.0087,5);
    forma(mao,pele,x*s*1.29,-.084-h,-.013,.0085,.009,.009,ovalLeve);
   }
   fio(mao,pelo,[[s*.026,-.031,0],[s*.041,-.065,-.007]],.016,4);
   fio(mao,pele,[[s*.041,-.057,-.009],[s*.057,-.078,-.019],[s*.062,-.091,-.03]],.012,5);
   forma(mao,pele,s*.062,-.091,-.03,.012,.012,.011,ovalLeve);
   for(const q of [braco,ante,mao])juntar(q);
   membros.push({s,braco,ante,mao});
  }
  juntar(pernas);shadow(root,0,0,.98,.724,.007);
  // Duas cadeias de cinemática inversa mantêm os pulsos em posições de gesto.
  const longo=.296,curto=.256,baixo=V(0,-1,0),d=V(),v=V(),e=V(),obj=V();
  function articular(m,x,y,z,abrir){
   const {s,braco,ante,mao}=m;
   obj.set(s*x,y,z);d.subVectors(obj,braco.position);
   const r=clamp(d.length(),.075,longo+curto-.0001);d.normalize();
   const proj=(r*r+longo*longo-curto*curto)/(2*r);
   e.set(s*mix(.46,.18,abrir),-.78,mix(.81,.25,abrir));
   e.addScaledVector(d,-d.dot(e)).normalize();
   ante.position.copy(braco.position).addScaledVector(d,proj).addScaledVector(e,sqrt(Math.max(0,longo*longo-proj*proj)));
   mao.position.copy(braco.position).addScaledVector(d,r);
   braco.quaternion.setFromUnitVectors(baixo,v.subVectors(ante.position,braco.position).normalize());
   ante.quaternion.setFromUnitVectors(baixo,v.subVectors(mao.position,ante.position).normalize());
  }
  const olhar=V();
  let fala=0,aceno=0,festa=0,escuro=null,virar=0,inclinar=0;
  function animar(dt,t,acao='espera'){
   const noite=periodo();
   if(escuro!==noite){
    escuro=noite;
    tez.emissive.setHex(noite?0x5b2c1c:0x30150e);
    branco.color.setHex(noite?0x9b9299:0xfffaf5);
   }
   const v=1-exp(-dt*6.45),respiro=sin(t*2.13),oscilacao=sin(t*1.32),oi=sin(t*7.14);
   // Na aproximação, os olhos antecipam o giro da cabeça. A câmera panorâmica
   // e os visitantes que passam atrás continuam fora do campo de atenção.
   let alvoX=0,alvoY=0;
   if(root.parent){
    root.worldToLocal(cameraLocal.getWorldPosition(olhar));olhar.y-=1.59;
    const distancia=olhar.length();
    if(distancia<6.8&&olhar.z<-.45*distancia){
     const peso=clamp((6.8-distancia)/2.8,0,1);
     alvoX=clamp(Math.atan2(-olhar.x,-olhar.z),-.62,.62)*peso;
     alvoY=clamp(Math.asin(olhar.y/distancia),-.22,.27)*peso;
    }
   }
   virar=mix(virar,alvoX,v);inclinar=mix(inclinar,alvoY,v);
   fala=mix(fala,+(acao==='fala'),v);aceno=mix(aceno,+(acao==='aceno'),v);festa=mix(festa,+(acao==='festa'),v);
   animo=festa+.76*aceno+fala*(.42+.18*oscilacao);
   const som=.51+.258*sin(t*14.57)+.18*sin(t*23.7)+.155*cos(t*7.25);
   abertura=fala*clamp(som,0,1)+festa*(.47+.23*oi)+aceno*.08;
   fechar=clamp(gauss(((t+.223)%3.85-2.52)/.065)*1.45+gauss(((t+.04)%7.7-5.39)/.062)*1.31,0,1);
   moverOlho=.48*oscilacao+(1-fala-aceno-festa)*1.2*Math.tanh(4*sin(t*.853))-3.58*virar;
   alturaOlho=3*inclinar;
   for(const mudar of olhos)mudar();for(const mudar of boca)mudar();
   peleRosto.morphTargetInfluences[0]=abertura;
   base.position.x=.006*sin(t*.931)-.008;
   tronco.position.y=.003*respiro+festa*.012*(1+oi);
   tronco.rotation.set(.014*respiro-.051*fala,.053*oscilacao+.071*aceno,-.018+.018*sin(t*1.5)+festa*.043*oi);
   cabeca.rotation.set(-tronco.rotation.x+.022*respiro+.034*fala*sin(t*5.13)+.072*festa+.61*inclinar,
     -tronco.rotation.y+.081*(1-fala-aceno-festa)*sin(t*.826)+.04*fala*cos(t*2.2)+.67*virar,.041+.047*sin(t*1.31)+.085*aceno-.089*festa);
   coque.rotation.z=.041*sin(t*1.4)+.047*festa*oi;
   lenco.rotation.z=.105*sin(t*2.6)+.142*festa;
   for(const m of membros){
    const {s,mao}=m,alto=festa+(s===1?aceno:0),gesto=fala*(s===1?.58+.4*oscilacao:.34-.31*oscilacao);
    const repouso=s===-1?1-festa-fala:0;
    const x=.242+.008*respiro+.181*alto+.028*gesto-.045*repouso,
     y=-.121+.005*oscilacao+alto*(.773+.052*oi)+gesto*.354+.192*repouso,
     z=-.07+.016*oscilacao-.132*alto-.282*gesto-.035*repouso;
    articular(m,x,y,z,alto);
    mao.rotation.set(.173+.09*sin(t*1.23)-gesto*.71-.28*alto,s*(1.29-1.07*alto-.95*gesto-.825*repouso),
     s*(.059+alto*(3.01+.37*oi)+gesto*.524-.839*repouso),'ZXY');
   }
  }
  animar(0,0);
  return {root,animar};
 }
 return {criar};
})();
