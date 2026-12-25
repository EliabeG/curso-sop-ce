'use strict';
// As peças só ilustram o ensaio. Unidades, resultados e critérios estão em engenharia.js.
function montarBalcao(i,raiz){
 const atualizacoes=[],fixos=[],formas=new Map(),pontos=[];
 const [base,acento,legenda,sigla]=[
  [0x551a28,0xd69c57,'CASA DO CACAU','CC'],
  [0x0f5564,0xfab13b,'AR COMPRIMIDO','AC'],
  [0x103d35,0xe5a45e,'CAFÉ BRISA','CB'],
  [0x158196,0xf57789,'NEVE TROPICAL','NT']
 ][i];
 function pbr(color,metalness=.23,roughness=.34,extra={}){
  return new T.MeshStandardMaterial({color,metalness,roughness,...extra});
 }
 const esmalte=pbr(base,.33,.26),tinta=pbr(acento,.38,.32);
 const inox=pbr(0xe0e4eb,.85,.26),cromo=pbr(0xf8fcff,.94,.126),aluminio=pbr(0xb6b6b1,.78,.4);
 const escuro=pbr(0x2a3340,.69,.34),borracha=pbr(0x101519,.079,.62),marfim=pbr(0xf1e3ca,.19,.3);
 const latao=pbr(0xe6a55d,.78,.24),cobre=pbr(0xc47653,.79,.26),vermelho=pbr(0xd5422e,.4,.265);
 const led=pbr(0xedd685,.11,.27,{emissive:0xffae35,emissiveIntensity:.7});
 const cristal=pbr(0xc4edfa,.21,.11,{transparent:true,opacity:.19,depthWrite:false,side:T.DoubleSide});
 function forma(id,criar){
  if(!formas.has(id))formas.set(id,criar());
  return formas.get(id);
 }
 function parte(g,m,x,y,z,padre=raiz,movel=false){
  const obj=new T.Mesh(g,m);obj.position.set(x,y,z);
  obj.castShadow=!m.transparent;obj.receiveShadow=!m.transparent;
  padre.add(obj);
  if(padre===raiz&&!movel&&!m.transparent)fixos.push(obj);
  return obj;
 }
 function conjunto(x,y,z){
  const p=new T.Group();p.position.set(x,y,z);raiz.add(p);return p;
 }
 // Bevel pela projeção de cada vértice no núcleo retangular mais o raio externo.
 function caixa(m,x,y,z,w,h,d,r=0,padre=raiz){
  const g=forma([w,h,d,r].join('/'),()=>{
   if(!r)return new T.BoxGeometry(w,h,d);
   const n=5,b=new T.BoxGeometry(w,h,d,n,n,n),p=b.attributes.position,q=b.attributes.normal;
   const v=V(),u=V(),s=V(w*.5,h*.5,d*.5),lim=V();
   r=Math.min(r,s.x*.99,s.y*.99,s.z*.99);
   const mi=s.clone().addScalar(-r),menos=mi.clone().negate();
   for(let j=0;j<p.count;j++){
    v.fromBufferAttribute(p,j);
    for(const e of ['x','y','z']){
     const k=v[e]/s[e],f=Math.min(1,(1-Math.abs(k))*n*.25);
     u[e]=Math.sign(k)*(s[e]-r*f);
    }
    lim.copy(u).clamp(menos,mi);u.sub(lim).normalize();
    q.setXYZ(j,u.x,u.y,u.z);lim.addScaledVector(u,r);p.setXYZ(j,lim.x,lim.y,lim.z);
   }
   return b;
  });
  return parte(g,m,x,y,z,padre);
 }
 function cil(m,x,y,z,r,h,e='y',n=40,padre=raiz,rt=r){
  const g=forma('c'+[r,h,n,rt].join('/'),()=>new T.CylinderGeometry(rt,r,h,n));
  const o=parte(g,m,x,y,z,padre);if(e==='x')o.rotation.z=-PI/2;if(e==='z')o.rotation.x=PI/2;return o;
 }
 function aro(m,x,y,z,r,f,e='y',padre=raiz){
  const g=forma('a'+[r,f].join('/'),()=>new T.TorusGeometry(r,f,10,56));
  const o=parte(g,m,x,y,z,padre);if(e==='y')o.rotation.x=PI/2;if(e==='x')o.rotation.y=PI/2;return o;
 }
 function volta(m,x,y,z,pares,e='y',padre=raiz){
  const o=parte(new T.LatheGeometry(pares.map(([r,h])=>new T.Vector2(r,h)),64),m,x,y,z,padre);
  if(e==='x')o.rotation.z=-PI/2;
  return o;
 }
 function fio(m,r,lista,padre=raiz){
  const guia=new T.CatmullRomCurve3(lista.map(a=>V(...a)));
  return parte(new T.TubeGeometry(guia,lista.length*6,r,12,false),m,0,0,0,padre);
 }
 function grao(m,x,y,z,w,h,d,padre=raiz){
  const o=parte(forma('g',()=>new T.SphereGeometry(1,16,10)),m,x,y,z,padre);
  o.scale.set(w,h,d);return o;
 }
 function parafuso(x,y,z,t=.027){
  cil(inox,x,y,z,t,.021,'z',8);
  caixa(escuro,x,y,z+.011,t*1.27,.006,.004).rotation.z=.52+x*.77;
 }
 function desenho(w,h,desenhar){
  const c=document.createElement('canvas');c.width=w;c.height=h;
  const a=c.getContext('2d');desenhar(a,w,h);
  const tex=new T.CanvasTexture(c);tex.colorSpace=T.SRGBColorSpace;tex.anisotropy=2;
  return pbr(0xffffff,.08,.48,{map:tex,emissiveMap:tex,emissive:0x343434});
 }
 function placa(texto,x,y,z,w,h,cor='#e9d7ac',fundo='#13252c'){
  const m=desenho(512,96,(c,w,h)=>{
   c.fillStyle=fundo;c.fillRect(0,0,w,h);
   c.strokeStyle=cor;c.lineWidth=3;c.strokeRect(5,5,w-10,h-10);
   c.textAlign='center';c.textBaseline='middle';c.fillStyle=cor;
   c.font=i===0||i===2?'bold 58px Georgia':'900 54px Arial';c.letterSpacing='4px';
   c.fillText(texto,w/2,52,w-44);
  });
  parte(new T.PlaneGeometry(w,h),m,x,y,z);
 }
 // Rim metálico, vidro protetor, marcações sem escala quantitativa e agulha com pivô.
 function mostrador(x,y,z,r,titulo,inverter=false){
  const m=desenho(384,384,c=>{
   c.translate(192,192);c.fillStyle='#f5edda';c.fillRect(-192,-192,384,384);
   c.fillStyle='#142433';c.textAlign='center';c.textBaseline='middle';
   c.font='900 36px Arial';c.fillText(sigla,0,-78);
   c.font='bold 23px Arial';c.letterSpacing='2px';c.fillText(titulo,0,93,205);
   for(let n=0;n<=48;n++){
    c.save();c.rotate((n/48-.5)*4.72);
    c.fillStyle=n>=43?'#bd3d20':'#172735';
    c.fillRect(n%4?-1:-3,-170,n%4?3:6,n%4?14:30);c.restore();
   }
   c.strokeStyle='#324444';c.lineWidth=3;c.beginPath();c.arc(0,0,181,0,TAU);c.stroke();
  });
  cil(escuro,x,y,z-.096,r+.019,.185,'z',64);
  cil(inox,x,y,z-.014,r,.085,'z',64);
  parte(new T.CircleGeometry(r*.942,64),m,x,y,z+.032);
  aro(cromo,x,y,z+.052,r*.931,r*.071,'z');
  aro(escuro,x,y,z+.042,r*.877,.009,'z');
  const eixo=conjunto(x,y,z+.048);
  caixa(vermelho,0,r*.268,0,r*.045,r*.983,.016,0,eixo);
  cil(latao,x,y,z+.058,r*.113,.035,'z');
  cil(escuro,x,y,z+.081,r*.057,.022,'z');
  parte(new T.CircleGeometry(r*.86,56),cristal,x,y,z+.092);
  atualizacoes.push((t,a,p)=>{eixo.rotation.z=(.5-a)*(inverter?-3.85:4.22)+p*.032*Math.sin(37*t)});
 }
 function piloto(x,y,z,r=.046){
  cil(escuro,x,y,z,r+.019,.026,'z');aro(cromo,x,y,z+.015,r+.007,.009,'z');
  grao(led,x,y,z+.022,r,r,r*.55);
 }
 function regulador(x,y,z,r){
  cil(escuro,x,y,z,r*1.15,.053,'z');aro(inox,x,y,z+.039,r*1.08,.015,'z');
  cil(borracha,x,y,z+.113,r,.182,'z');
  for(let j=0;j<22;j++){
   const a=j*TAU/22;
   cil(escuro,x+r*Math.sin(a),y+r*Math.cos(a),z+.121,r*.06,.143,'z',6);
  }
  cil(inox,x,y,z+.205,r*.86,.025,'z');
  const grupo=conjunto(x,y,z+.224);
  caixa(tinta,0,r*.562,0,r*.122,r*.5,.018,0,grupo);
  atualizacoes.push((t,a)=>{grupo.rotation.z=4.22*(.5-a)});
 }
 function pedestal(w,d,h,tema=esmalte){
  for(const a of [-1,1])for(const b of [-1,1]){
   const x=a*(w/2-.227),z=b*(d/2-.223);
   cil(borracha,x,.049,z,.147,.098);cil(inox,x,.101,z,.127,.079);
  }
  caixa(escuro,0,.156,0,w-.09,.097,d-.076,.046);
  caixa(tema,0,(h+.18)/2,0,w,h-.18,d,.078);
  caixa(inox,0,h-.006,0,w+.023,.066,d+.02,.032);
  for(const a of [-1,1])parafuso(a*(w/2-.139),(h+.18)/2,d/2);
 }
 function painel(x,z,y,w,h,prof,texto){
  caixa(esmalte,x,y,z,w,h,prof,.108);
  const f=z+prof/2;
  caixa(inox,x,y,f,w-.105,h-.123,.069,.031);
  caixa(escuro,x,y,f+.037,w-.17,h-.196,.023,.01);
  for(const a of [-1,1])for(const b of [-1,1])parafuso(x+a*(w/2-.146),y+b*(h/2-.154),f+.047);
  const dy=y+h/2-.564;
  mostrador(x,dy,f+.161,Math.min(.353,w*.355),texto);
  regulador(x,y-.245,f+.061,.167);
  piloto(x,y-.589,f+.071,.055);
  for(const a of [-1,1])for(let k=0;k<4;k++)caixa(borracha,x+a*w/2,y-.523+.066*k,z,.012,.029,prof*.583);
 }
 function chocolates(){
  pedestal(3.14,1.79,.419);
  placa(legenda,-.38,.295,.9,1.18,.201,'#ffdb99','#441626');
  const x=-.389,z=.013,choco=pbr(0x581e0b,.013,.436),banho=pbr(0x6e2a17,.04,.289);
  painel(1.066,-.244,1.372,.897,1.96,1.037,'ALARME');
  cil(escuro,x,.481,z,.796,.135);
  volta(cobre,x,0,z,[[.01,.508],[.677,.508],[.788,.539],[.849,.61],[.88,.714],[.91,1.172],[.933,1.198],[.925,1.236],[.877,1.25],[.861,1.22],[.827,.709],[.695,.601],[.01,.601]]);
  for(const y of [.643,1.129,1.23])aro(y>1.2?cromo:latao,x,y,z,y<1?.855:.909,y>1.2?.039:.018);
  for(let k=-7;k<=7;k++){
   const a=k*.184;
   grao(latao,x+.888*Math.sin(a),.854,z+.888*Math.cos(a),.027,.027,.027);
  }
  cil(choco,x,1.078,z,.863,.15);
  const redemoinho=conjunto(x,1.154,z);
  for(let k=0;k<3;k++){
   const p=[];
   for(let j=0;j<15;j++){
    const a=2.095*k+j*.186,r=.163+.043*j;
    p.push([r*Math.cos(a),-.015+.006*Math.cos(j*.49),r*Math.sin(a)]);
   }
   fio(k===0?banho:choco,.028,p,redemoinho);
  }
  // Agitador suspenso e sonda independente presos à travessa.
  caixa(esmalte,.194,2.082,-.446,1.524,.276,.388,.073);
  caixa(esmalte,x,2.082,-.226,.423,.276,.949,.077);
  cil(latao,x,1.921,z,.151,.101);
  cil(inox,x,1.44,z,.051,.919);
  cil(cromo,x,1.369,z,.086,.175);
  for(const lado of [-1,1]){
   caixa(inox,.284*lado,.196,0,.535,.063,.064,.015,redemoinho);
   caixa(inox,.515*lado,.087,0,.065,.278,.088,.02,redemoinho);
  }
  const px=-1.028,pz=.283;
  fio(borracha,.027,[[px,1.838,pz],[px-.1,2.137,.15],[px,2.287,-.281],[-.614,2.149,-.462],[-.5,2.041,-.463]]);
  cil(inox,px,1.341,pz,.026,.574);cil(escuro,px,1.68,pz,.092,.417);
  cil(tinta,px,1.692,pz,.096,.216);cil(cromo,px,1.481,pz,.071,.063);
  for(const y of [1.607,1.777])aro(escuro,px,y,pz,.096,.009);
  for(const y of [1.818,1.851])aro(cromo,px,y,pz,.09,.008);
  fio(inox,.033,[[-1.278,1.229,pz],[-1.273,1.483,pz],[px,1.497,pz]]);
  pontos.push(V(-.245,1.168,.637),V(px,1.686,.382),V(1.066,1.788,.532));
  atualizacoes.push((t,a,p)=>{redemoinho.rotation.y=-.811*t-.07*p});
 }
 function tanque(){
  pedestal(3.1,1.54,.286,escuro);
  const y=1.026;
  for(const s of [-1,1]){
   caixa(esmalte,s*.923,.454,0,.26,.486,1.088,.075);
   caixa(inox,s*.923,.346,0,.496,.097,1.321,.035);
   for(const a of [-1,1])cil(escuro,s*.923,.414,a*.583,.055,.071,'y',6);
  }
  const geratriz=[];
  for(const s of [-1,1])for(let j=0;j<=12;j++){
   const a=PI*.5*(s>0?j:12-j)/12;
   geratriz.push([.695*Math.cos(a),s*(1.086+.453*Math.sin(a))]);
  }
  volta(esmalte,0,y,0,geratriz,'x');
  for(const s of [-1,1]){
   aro(inox,s*1.101,y,0,.693,.025,'x');
   cil(inox,s*.918,y,0,.711,.125,'x',64);
   for(const a of [-1,1])aro(cromo,s*.918+a*.061,y,0,.71,.013,'x');
   for(const a of [-1,1])cil(tinta,s*.793+a*.038,y,0,.698,.019,'x',64);
   cil(escuro,s*1.532,y,0,.139,.065,'x');
   cil(latao,s*1.597,y,0,.084,.073,'x',6);
  }
  caixa(inox,0,y,.687,1.307,.346,.051,.024);
  placa(legenda,0,y,.716,1.22,.254,'#182a33','#fad494');
  for(const a of [-1,1])parafuso(a*.621,y,.719,.021);
  // As conexões são seladas. O ajuste move apenas o instrumento de indicação.
  for(const a of [-.764,.711]){
   cil(escuro,a,1.723,0,.137,.122);cil(latao,a,1.811,0,.096,.105,'y',6);
   cil(cromo,a,1.944,0,.062,.195);cil(inox,a,1.944,0,.087,.068,'y',6);
   for(const h of [1.887,1.908])aro(escuro,a,h,0,.065,.009);
  }
  const u=-.764,v=2.077;
  cil(latao,u,v,.121,.128,.417,'z',8);cil(cromo,u,v,.368,.071,.214,'z');
  aro(vermelho,u,v,.525,.306,.045,'z');
  for(let j=0;j<3;j++)caixa(vermelho,u,v,.524,.604,.04,.051,.014).rotation.z=PI*j/3;
  cil(vermelho,u,v,.528,.109,.109,'z');cil(inox,u,v,.61,.067,.066,'z',6);
  cil(escuro,u,v,.648,.037,.014,'z');
  fio(cobre,.037,[[u,v,0],[u,v,-.269],[-.979,2.04,-.488],[-1.183,1.81,-.427],[-1.176,1.542,-.21]]);
  cil(latao,.711,2.081,.038,.119,.2,'z');
  mostrador(.711,2.113,.265,.39,'ABSOLUTA');
  caixa(escuro,.092,.438,.674,.729,.219,.14,.043);
  for(let j=0;j<9;j++){
   const m=pbr(0x172d32,.17,.27,{emissive:0x53dcd2});
   caixa(m,-.15+.061*j,.441,.75,.04,.105,.016);
   atualizacoes.push((t,a,p)=>{m.emissiveIntensity=a*9>j?.8+p*.46:.021});
  }
  piloto(.534,.411,.695,.049);
  pontos.push(V(0,y,.732),V(.711,2.113,.36),V(u,v,.651));
 }
 function cafeteria(){
  pedestal(2.966,1.815,.327);
  const x=-.352,z=.438;
  const cafe=pbr(0x451b0c,.035,.283),crema=pbr(0xbe7738,.039,.421);
  const leite=pbr(0xfff3db,.018,.295,{emissive:0x493820});
  const baseCafe=new T.Color(0x421e0c),pingado=new T.Color(0xb7753f);
  // Caldeira, ranhuras de ventilação do gabinete e chapa coletora.
  caixa(esmalte,0,1.176,-.398,2.835,1.873,.886,.141);
  caixa(inox,0,.973,.024,2.685,1.225,.124,.052);
  for(const s of [-1,1]){
   caixa(cromo,s*1.38,1.034,-.208,.139,1.403,1.148,.058);
   for(let j=0;j<8;j++)caixa(escuro,s*1.453,.606+.073*j,-.257,.013,.029,.64);
  }
  for(let j=0;j<27;j++)caixa(escuro,-1.16+j*.089,.355,.474,.027,.014,.66);
  {
   caixa(esmalte,0,1.865,-.049,3.003,.824,1.65,.125);
   caixa(latao,0,1.573,.753,2.91,.037,.11,.018);
   caixa(inox,0,1.464,.254,2.775,.111,1.095,.046);
   caixa(inox,0,2.268,-.061,2.856,.063,1.491,.028);
   for(const s of [-1,1]){
    fio(cromo,.022,[[-1.324,2.26,s*.558],[-1.3,2.443,s*.558],[-1.127,2.457,s*.558],[1.12,2.457,s*.558],[1.298,2.444,s*.558],[1.311,2.26,s*.558]]);
    for(const h of [1.642,2.104])parafuso(1.341*s,h,.776);
   }
   // Xícaras de porcelana invertidas no aquecedor superior.
   for(let j=0;j<4;j++){
    const px=-1.01+j*.581;
    volta(marfim,px,2.301,-.087,[[.187,0],[.183,.05],[.169,.139],[.128,.207],[.095,.212],[.091,.226],[0,.226]]);
    aro(marfim,px+.176,2.411,-.087,.071,.023,'z');
    aro(latao,px,2.322,-.087,.186,.005);
   }
   placa(legenda,-.153,2.097,.786,1.256,.214,'#ffdc9c','#143a35');
   caixa(escuro,-.149,1.793,.785,1.287,.241,.051,.022);
   for(let j=0;j<5;j++){
    const a=-.611+.23*j;
    cil(cromo,a,1.794,.825,.083,.046,'z');
    cil(j===1?led:borracha,a,1.794,.857,.061,.026,'z');
    aro(marfim,a,1.794,.872,.028,.006,'z');
   }
   mostrador(.952,1.882,.858,.277,'TEMPERATURA',true);
   regulador(-1.067,1.871,.763,.189);
  }
  // Grupo de extração e porta-filtro com punho torneado.
  cil(cromo,x,1.338,z,.331,.166);
  for(const h of [1.39,1.303])aro(escuro,x,h,z,.332,.015);
  cil(escuro,x,1.221,z,.247,.088);cil(cromo,x,1.17,z,.232,.091,'y',48,raiz,.289);
  cil(inox,x,1.102,z,.112,.059);
  cil(cromo,x+.344,1.236,z,.061,.253,'x');
  volta(escuro,x+.44,1.236,z,[[0,0],[.098,0],[.105,.031],[.103,.107],[.082,.134],[.095,.617],[.109,.68],[.104,.731],[0,.749]],'x');
  aro(latao,x+.532,1.236,z,.102,.012,'x');
  // Bico frio separado do porta-filtro.
  const jatoX=x-.158,jatoZ=z+.149;
  cil(cromo,-1.132,1.364,.222,.119,.195);
  fio(cromo,.038,[[-1.132,1.361,.222],[-1.163,1.183,.257],[-1.023,1.087,.504],[-.826,1.079,.598],[jatoX,1.079,jatoZ],[jatoX,1.008,jatoZ]]);
  cil(escuro,-.931,1.088,.56,.083,.334,'x').rotation.y=-.309;
  cil(latao,-.754,1.079,.605,.085,.037,'x');
  cil(escuro,jatoX,1.009,jatoZ,.062,.112);
  aro(latao,jatoX,.976,jatoZ,.062,.012);
  fio(cromo,.038,[[1.176,1.44,.369],[1.211,1.189,.443],[1.168,.992,.598],[1.058,.652,.609]]);
  cil(escuro,1.168,.945,.592,.059,.207,'y').rotation.z=-.265;
  cil(inox,1.058,.649,.609,.054,.081);
  // Copo de parede dupla, fundo espesso e asa moldada.
  volta(cristal,x,0,z,[[0,.367],[.243,.367],[.27,.393],[.329,.901],[.321,.917],[.302,.899],[.245,.438],[0,.433]]);
  aro(cristal,x,.901,z,.315,.021);aro(cristal,x,.401,z,.243,.034);
  fio(cristal,.049,[[x+.299,.798,z],[x+.447,.809,z],[x+.514,.73,z],[x+.49,.584,z],[x+.287,.496,z]]);
  const copo=conjunto(x,.419,z);
  cil(cafe,0,.157,0,.239,.314,'y',64,copo,.292);
  cil(crema,0,.321,0,.292,.024,'y',64,copo,.294);
  aro(crema,0,.333,0,.279,.015,'y',copo);
  const espuma=conjunto(x,.751,z);
  for(const s of [-1,1])for(let j=0;j<5;j++){
   const a=s*(.052+j*.013),b=-.098+.047*j;
   grao(leite,a,0,b,.084-.007*j,.009,.03,espuma).rotation.y=s*.28;
  }
  grao(leite,0,0,.026,.012,.012,.19,espuma);
  const jato=conjunto(jatoX,.989,jatoZ);
  cil(leite,0,-.5,0,.022,1,'y',13,jato,.028);
  grao(leite,0,-.993,0,.058,.079,.063,jato);
  pontos.push(V(x,.674,z+.302),V(-.964,1.094,.648),V(.952,1.882,.956));
  atualizacoes.push((t,a,p)=>{
   const h=.241+.178*a,s=.419+h;
   copo.scale.set(.89+.093*a,h/.333,.89+.093*a);
   cafe.color.copy(baseCafe).lerp(pingado,a*.82);
   espuma.visible=a>.01;espuma.position.y=s+.002;
   espuma.scale.setScalar(.52+.42*a);espuma.rotation.y=.34+.041*p*Math.sin(14*t);
   jato.visible=p>.012&&a>.001;
   const r=Math.sqrt(p)*(.54+.69*a);
   jato.scale.set(r,.989-s,r);jato.rotation.z=.062*Math.sin(t*37);
  });
 }
 function banhoFrio(){
  pedestal(3.229,1.793,.511,marfim);
  const cx=-.49;
  placa(legenda,cx,.331,.907,1.257,.226,'#fff5d9','#005673');
  painel(1.09,-.146,1.381,.944,1.845,1.208,'ENERGIA');
  const agua=pbr(0x278ab8,.083,.191,{transparent:true,opacity:.36,depthWrite:false});
  const frente=pbr(0xc6f7ff,.088,.12,{transparent:true,opacity:.16,depthWrite:false,side:T.DoubleSide});
  const gelo=pbr(0xb6eaf2,.146,.16,{transparent:true,opacity:.716,depthWrite:false});
  const leitoso=pbr(0xe7fbff,.23,.24,{transparent:true,opacity:.54,depthWrite:false});
  const neve=pbr(0xc5effa,.183,.33,{emissive:0x145372});
  caixa(inox,cx,.569,0,2.088,.132,1.499,.047);
  caixa(esmalte,cx,.631,0,2.042,.052,1.491,.021);
  caixa(marfim,cx,.667,0,1.93,.068,1.381,.02);
  caixa(esmalte,cx,.961,-.719,1.991,.688,.058,.023);
  caixa(agua,cx,.953,.0,1.943,.555,1.35,.017).renderOrder=3;
  for(const s of [-1,1]){
   const x=cx+s*.996;
   caixa(frente,x,1.057,0,.035,.839,1.383,.016).renderOrder=4;
   caixa(inox,x,1.502,0,.066,.077,1.41,.027);
   for(const a of [-1,1])caixa(inox,x,1.063,a*.697,.063,.87,.057,.021);
  }
  caixa(frente,cx,1.06,.711,2.006,.836,.035,.016).renderOrder=5;
  for(const s of [-1,1]){
   caixa(inox,cx,1.501,s*.708,2.06,.079,.072,.027);
   caixa(escuro,cx,1.455,s*.708,1.99,.019,.039);
  }
  // Circuito externo de extração de calor. Nenhuma serpentina entra na água.
  caixa(escuro,cx,1.518,-.788,2.087,1.715,.139,.065);
  caixa(esmalte,cx,1.856,-.71,1.922,.939,.057,.026);
  for(let j=0;j<28;j++)caixa(aluminio,cx-.813+j*.06,1.882,-.661,.019,.738,.042);
  for(let j=0;j<4;j++){
   const y=1.555+.205*j;
   cil(cromo,cx,y,-.576,.06,1.57,'x');
   if(j===3)break;
   const s=j%2===0?-1:1;
   const ps=[];
   for(let k=0;k<=6;k++){
    const a=k*PI/6;
    ps.push([cx+s*(.779+.1025*Math.sin(a)),y+.1025*(1.-Math.cos(a)),-.576]);
   }
   fio(cobre,.06,ps);
  }
  for(const y of [1.555,2.17]){
   cil(latao,cx+.806,y,-.576,.094,.141,'x',6);
   cil(cobre,cx+.965,y,-.576,.053,.238,'x');
  }
  for(const s of [-1,1])for(const y of [1.427,2.29])parafuso(cx+s*.929,y,-.673);
  // Pequenas bolhas presas e arestas claras funcionam como pistas de transparência.
  const blocos=[];
  for(let j=0;j<12;j++){
   const col=j%4,lin=Math.floor(j/4);
   const x=cx-.661+col*.441+.022*Math.sin(j*31),z=-.423+lin*.406+.032*Math.cos(j);
   const b=conjunto(x,1.15,z);
   const l=.349+.026*Math.sin(j*8);
   caixa(gelo,0,0,0,l,.342,.327,.058,b).renderOrder=2;
   caixa(leitoso,-.032,.012,.021,l*.57,.174,.175,.049,b).rotation.z=.491;
   const corte=grao(neve,.042,.132,.014,.009,.011,.112,b);
   corte.rotation.y=.63;
   for(let a=-1;a<=1;a++)grao(neve,.064*a,.086-.021*a,.11,.009,.018,.012,b);
   for(let k=0;k<2;k++)grao(neve,-.083+.073*k,.156,.08,.068,.008,.016,b).rotation.y=.18;
   b.rotation.set(Math.cos(j*.73)*.133,j*.793,Math.sin(j*11)*.097);
   blocos.push(b);
  }
  pontos.push(V(-.64,1.076,.729),V(-.563,1.96,-.511),V(1.09,1.739,.716));
  atualizacoes.push((t,a,p)=>{
   // Representação qualitativa. A energia que excede o congelamento completo
   // já é tratada no mostrador da missão, sem criar gelo adicional.
   const fracao=Math.min(a*400/334,1);
   for(let j=0;j<blocos.length;j++){
    const b=blocos[j],u=(j*7+2)%12;
    const tamanho=Math.min(1,Math.max(0,12*fracao-u));
    b.visible=tamanho>.017;
    b.scale.setScalar(Math.cbrt(tamanho));
    b.position.y=1.239-b.scale.x*.106+.012*Math.sin(1.58*t+j)*(.34+.66*p);
   }
  });
 }
 [chocolates,tanque,cafeteria,banhoFrio][i]();
 // Agrupa a parte fixa por material. Não há texturas, objetos ou estado
 // compartilhados com a cena externa. Os materiais continuam descartáveis.
 function compactar(grupo,pecas){
 const lotes=new Map(),v=V(),normal=new T.Matrix3();
 for(const o of pecas){
  const mat=o.material;
  if(!lotes.has(mat))lotes.set(mat,{pos:[],norm:[],uv:[],idx:[]});
  const {pos,norm,uv,idx}=lotes.get(mat),g=o.geometry;
  const ini=pos.length/3,{position:p,normal:n,uv:a}=g.attributes;
  o.updateMatrix();normal.getNormalMatrix(o.matrix);
  for(let j=0;j<p.count;j++){
   v.fromBufferAttribute(p,j).applyMatrix4(o.matrix);pos.push(v.x,v.y,v.z);
   v.fromBufferAttribute(n,j).applyNormalMatrix(normal);norm.push(v.x,v.y,v.z);
   uv.push(a.getX(j),a.getY(j));
  }
  if(g.index)for(const k of g.index.array)idx.push(ini+k);
  else for(let j=0;j<p.count;j++)idx.push(ini+j);
  grupo.remove(o);
 }
 for(const [mat,{pos,norm,uv,idx}] of lotes){
  const g=new T.BufferGeometry();
  g.setAttribute('position',new T.Float32BufferAttribute(pos,3));
  g.setAttribute('normal',new T.Float32BufferAttribute(norm,3));
  g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));
  g.setIndex(idx);parte(g,mat,0,0,0,grupo,true);
 }
 }
 compactar(raiz,fixos);
 for(const p of raiz.children)if(p.isGroup){
  const opacas=p.children.filter(o=>o.isMesh&&!o.material.transparent);
  if(opacas.length>2)compactar(p,opacas);
 }
 formas.clear();fixos.length=0;
 function animar(t,ajuste,pulso,ok){
  led.emissive.setHex(ok?0x5ce9a1:0xff9f24);
  led.color.setHex(ok?0x588e72:0xdcb866);
  led.emissiveIntensity=(ok?.98:.64)+pulso*1.38;
  for(const fn of atualizacoes)fn(t,ajuste,pulso);
 }
 animar(0,0,0,false);
 return {animar,pontos};
}

