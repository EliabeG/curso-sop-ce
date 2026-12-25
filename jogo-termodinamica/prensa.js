'use strict';
// Bancada didática em corte. A escala vertical representa o volume, sem
// pretensão de reproduzir dimensões reais. A carga de gás permanece fechada.
function prensaOrla(sala){
 const {PI,sin,cos,min,max,abs}=Math,TAU=2*PI,V=(...v)=>new T.Vector3(...v);
 const X=V(1,0,0),Y=V(0,1,0),Z=V(0,0,1),S=[-1,1];
 const preto=0x0c1724,grafite=0x304655,borracha=0x15202b,claro=0xf1efda;
 const prata=0xe3edf2,ferro=0x9caebb,escuro=0x536470,cobre=0xe88c56,latao=0xf4c37a;
 const azul=0x105476,petroleo=0x0b3246,quente=0xea511f;
 const geometrias=new Map(),grupos=new Map(),metalicas=new Set([prata,ferro,escuro,cobre,latao]);
 const baseGas=.417,escala=.455,xGas=0,raio=.548;
 const root=grupo(sala,'Bancada de gás confinado');
 const sinal=color=>new T.MeshBasicMaterial({color,toneMapped:false});
 const luz=sinal(0xabeaff),luzFria=sinal(0x25e7cd),luzQuente=sinal(0xff8732),porcelana=sinal(0xf5f2dc);
 // Microtextura das chapas em aço escovado e da pintura epóxi.
 function rugosidade(){
  const pixels=new Uint8Array(128*128*4);
  for(let y=0;y<128;y++)for(let x=0;x<128;x++){
   const v=181+34*sin(y*37.149+x*.13)+21*sin(x*.715+y*3.112)+17*cos(x*3.429+y*1.139);
   const k=(y*128+x)*4;pixels[k]=pixels[k+1]=pixels[k+2]=v;pixels[k+3]=255;
  }
  const t=new T.DataTexture(pixels,128,128);
  t.wrapS=t.wrapT=T.RepeatWrapping;t.generateMipmaps=true;t.magFilter=T.LinearFilter;
  t.minFilter=T.LinearMipmapLinearFilter;t.needsUpdate=true;
  return t;
 }
 const escova=rugosidade();
 function acabamento(metalness,roughness){
  return new T.MeshStandardMaterial({vertexColors:true,metalness,roughness,roughnessMap:escova});
 }
 const inox=acabamento(.82,.32),pintura=acabamento(.37,.382),isolamento=acabamento(.08,.829);
 function grupo(p,nome,x=0,y=0,z=0){
  const o=new T.Group();o.name=nome;o.position.set(x,y,z);p.add(o);return o
 }
 function forma(chave,f){
  if(!geometrias.has(chave))geometrias.set(chave,f());
  return geometrias.get(chave);
 }
 // Pré-transforma posições, UVs, cores e normais por subconjunto rígido.
 // Cada acabamento ocupa uma chamada, independentemente do total de ferragens.
 function peca(p,ge,tom,x,y,z,material){
  const m=material||(metalicas.has(tom)?inox:tom===borracha?isolamento:pintura);
  if(!grupos.has(p))grupos.set(p,new Map());
  const lotes=grupos.get(p);
  if(!lotes.has(m))lotes.set(m,[]);
  const o=new T.Object3D();o.position.set(x,y,z);
  lotes.get(m).push({ge,o,cor:new T.Color(tom)});return o
 }
 function montar(){
  const q=V(),nm=new T.Matrix3();
  for(const [pai,lotes] of grupos)for(const [material,lista] of lotes){
   const g=new T.BufferGeometry(),idx=[],p=[],n=[],uv=[],cor=[];
   for(const {ge,o,cor:c} of lista){
    const a=ge.attributes,ini=p.length/3;
    o.updateMatrix();nm.getNormalMatrix(o.matrix);
    for(let k=0;k<a.position.count;k++){
     q.fromBufferAttribute(a.position,k).applyMatrix4(o.matrix);p.push(q.x,q.y,q.z);
     q.fromBufferAttribute(a.normal,k).applyNormalMatrix(nm);n.push(q.x,q.y,q.z);
     uv.push(a.uv.getX(k),a.uv.getY(k));
     if(material.vertexColors)cor.push(c.r,c.g,c.b);
    }
    if(ge.index)for(const k of ge.index.array)idx.push(ini+k);
    else for(let k=0;k<a.position.count;k++)idx.push(ini+k);
   }
   g.setAttribute('position',new T.Float32BufferAttribute(p,3));
   g.setAttribute('normal',new T.Float32BufferAttribute(n,3));
   g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));
   if(cor.length)g.setAttribute('color',new T.Float32BufferAttribute(cor,3));
   g.setIndex(idx);g.computeBoundingSphere();
   const m=new T.Mesh(g,material);m.receiveShadow=!material.transparent;
   m.castShadow=material===pintura||material===inox||material===isolamento;pai.add(m);
  }
  grupos.clear();geometrias.clear();
 }
 function caixa(p,c,x,y,z,w,h,d,r=0,m){
  const geo=forma(['b',w,h,d,r].join(),()=>{
   if(!r)return new T.BoxGeometry(w,h,d);
   const t=min(r,w*.46,h*.46,d*.46),g=new T.BoxGeometry(w,h,d,3,3,3);
   const lim=V(w/2-t,h/2-t,d/2-t),inf=lim.clone().negate(),v=V(),q=V();
   const a=g.attributes;
   for(let k=0;k<a.position.count;k++){
    v.fromBufferAttribute(a.position,k);
    for(const eixo of ['x','y','z'])if(Math.abs(v[eixo])<lim[eixo]+t*.5)v[eixo]=Math.sign(v[eixo])*lim[eixo];
    q.copy(v).clamp(inf,lim);v.sub(q).normalize();
    a.normal.setXYZ(k,v.x,v.y,v.z);q.addScaledVector(v,t);a.position.setXYZ(k,q.x,q.y,q.z);
   }
   return g;
  });
  return peca(p,geo,c,x,y,z,m)
 }
 function cilindro(p,c,x,y,z,r,h,eixo=Y,n=32,m){
  const g=forma('c'+n,()=>new T.CylinderGeometry(1,1,1,n));
  const o=peca(p,g,c,x,y,z,m);o.scale.set(r,h,r);
  o.quaternion.setFromUnitVectors(Y,eixo);return o
 }
 function aro(p,c,x,y,z,r,b,eixo=Z,n=32,m){
  const g=forma(['a',r,b,n].join(),()=>new T.TorusGeometry(r,b,6,n));
  const o=peca(p,g,c,x,y,z,m);o.quaternion.setFromUnitVectors(Z,eixo);return o
 }
 function domo(p,c,x,y,z,a,b,d,n=12,m){
  const o=peca(p,forma('o'+n,()=>new T.SphereGeometry(1,n,Math.round(n*.6))),c,x,y,z,m);
  o.scale.set(a,b,d);return o
 }
 function tubo(p,c,r,pts,raio=.229){
  const v=pts.map(a=>V(...a)),curva=new T.CurvePath();let ini=v[0];
  for(let k=1;k<v.length-1;k++){
   const d1=v[k-1].clone().sub(v[k]),d2=v[k+1].clone().sub(v[k]);
   const b=min(raio,.49*d1.length(),.49*d2.length());
   const a=v[k].clone().addScaledVector(d1.normalize(),b),f=v[k].clone().addScaledVector(d2.normalize(),b);
   curva.add(new T.LineCurve3(ini,a));curva.add(new T.QuadraticBezierCurve3(a,v[k],f));ini=f;
  }
  curva.add(new T.LineCurve3(ini,v.at(-1)));
  return peca(p,new T.TubeGeometry(curva,pts.length*7,r,r>.085?18:9,false),c,0,0,0)
 }
 function porcas(p,x,y,z,r,eixo,n,b){
  for(let k=0;k<n;k++){
   const a=TAU*(k+.5)/n,u=cos(a)*r,v=sin(a)*r;
   const px=x+(eixo===X?0:u),py=y+(eixo===Y?0:eixo===X?u:v),pz=z+(eixo===Z?0:v);
   cilindro(p,prata,px,py,pz,b,b*1.703,eixo,6);
  }
 }
 const cubo=(...a)=>caixa(root,...a),disco=(...a)=>cilindro(root,...a);
 const curva=(...a)=>tubo(root,...a),anel=(...a)=>aro(root,...a);
 function perfil(p,c,x,y,z,pares,eixo=Y,n=32){
  const g=forma(['perfil',n,...pares.flat()].join(),()=>new T.LatheGeometry(pares.map(([r,h])=>new T.Vector2(r,h)),n));
  const o=peca(p,g,c,x,y,z);o.quaternion.setFromUnitVectors(Y,eixo);return o
 }
 function rebites(x,y,z,w,h,r=.009){
  for(const a of S)for(const b of S)disco(prata,x+a*w/2,y+b*h/2,z,r,.012,Z,6)
 }

 const torre=(...a)=>perfil(root,...a);
 function arco(c,r,y,a,b,bitola){
  const pontos=[];
  for(let k=0;k<=28;k++){
   const t=a+(b-a)*k/28;pontos.push(V(r*sin(t),y,r*cos(t)))
  }
  return peca(root,new T.TubeGeometry(new T.CatmullRomCurve3(pontos),36,bitola,8,false),c,0,0,0)
 }
 function parafuso(x,y,z,r){
  disco(escuro,x,y,z,r*1.29,.011,Y,14);
  disco(prata,x,y+r*.49,z,r,r*.91,Y,6);
  disco(grafite,x,y+r+.001,z,r*.453,.004,Y,6)
 }
 // Chassi prismático sobre coxins de nivelamento e chapas dobradas.
 for(const s of S)for(const a of S){
  const x=s*1.21,z=a*.547;
  disco(borracha,x,.035,z,.128,.07,Y,32);
  disco(ferro,x,.077,z,.117,.032);
  disco(escuro,x,.107,z,.062,.046,Y,6)
 }
 cubo(grafite,0,.14,0,2.981,.057,1.45,.024);
 cubo(petroleo,0,.214,0,3.054,.134,1.516,.051);
 cubo(prata,0,.289,0,3.036,.035,1.491,.014);
 for(const s of S){
  cubo(borracha,0,.201,.756*s,2.543,.068,.014,.007);
  cubo(claro,0,.203,.765*s,1.21,.023,.009,.004,luz);
  for(const a of S){
   parafuso(a*1.405,.311,s*.644,.029);
   cubo(quente,1.344*a,.216,.753*s,.094,.085,.018,.006);
   for(let j=0;j<6;j++)cubo(ferro,a*(.737+j*.091),.203,.766*s,.044,.058,.011).rotation.z=.25*s
  }
 }
 // Flange inferior com assento da camisa e coroa de fixação.
 torre(ferro,0,.307,0,[[0,0],[.723,0],[.747,.022],[.747,.067],[.726,.092],[.593,.092],[.579,.11],[0,.11]],Y,84);
 anel(escuro,0,.345,0,.745,.009,Y,72);
 anel(cobre,0,.408,0,.607,.017,Y,72);
 for(let k=0;k<16;k++){const a=TAU*(k+.5)/16;parafuso(.681*sin(a),.401,.681*cos(a),.028)}
 // Barramento lateral com colunas polidas e batentes de proteção.
 for(const s of S){
  const x=.878*s,z=-.095;
  disco(escuro,x,.361,z,.157,.106);
  disco(azul,x,.496,z,.133,.222);
  anel(latao,x,.589,z,.132,.009,Y);
  disco(prata,x,1.343,z,.074,1.523);
  disco(escuro,x,1.34,z-.167,.043,1.499);
  for(const a of S){
   const y=a<0?.626:2.042;
   disco(ferro,x,y,z,.106,.051);
   disco(borracha,x,y+.026*(a<0?1:-1),z,.094,.013);
  }
  cubo(azul,x,2.104,z,.271,.174,.28,.035);
  disco(prata,x,2.195,z,.121,.057);
  disco(escuro,x,2.233,z,.099,.042,Y,6);
  disco(latao,x,2.258,z,.042,.025,Y,6);
  // Sensores de fim de curso nas guias.
  for(const y of [.748,1.939]){
   cubo(escuro,x,y,z,.194,.125,.214,.017);
   cubo(azul,x,y,.033,.171,.111,.063,.008);
   rebites(x,y,.067,.119,.071,.011);
   cubo(claro,x,y,.068,.052,.016,.006,.003,luz)
  }
 }
 // Camisa térmica em corte com tubulação semicircular no lado posterior.
 const shell=forma('meia camisa',()=>new T.CylinderGeometry(.632,.632,1.603,48,1,true,PI*.537,PI*.926));
 peca(root,shell,petroleo,0,1.227,0);
 const forro=forma('isolante interno',()=>new T.CylinderGeometry(.601,.601,1.605,48,1,true,PI*.537,PI*.926).scale(-1,1,1));
 forro.computeVertexNormals();
 peca(root,forro,grafite,0,1.226,0);
 for(let n=0;n<10;n++)arco(cobre,.656,.503+n*.16,PI*.537,PI*1.463,.032);
 for(const s of S){
  cubo(cobre,.635*s,1.228,-.07,.083,1.592,.116,.024);
  cubo(escuro,.635*s,1.227,-.004,.081,1.598,.039,.014);
  cubo(claro,.637*s,1.226,.019,.021,1.416,.009,.004,luz);
  for(const y of [.495,.984,1.473,1.956])disco(prata,s*.635,y,.029,.022,.019,Z,6);
  cubo(ferro,s*.323,1.227,-.601,.058,1.578,.057,.011);
  for(const y of [.503,1.143,1.943])disco(escuro,s*.323,y,-.637,.021,.022,Z,6);
 }
 // Tampa e corpo do servoatuador com trava axial.
 cubo(petroleo,0,2.113,-.095,1.778,.158,.232,.029);
 torre(azul,0,2.017,0,[[.17,0],[.619,0],[.685,.036],[.685,.137],[.65,.161],[.248,.161],[.211,.142],[.17,.142],[.17,0]],Y,80);
 anel(ferro,0,2.058,0,.685,.015,Y,80);
 anel(cobre,0,2.146,0,.68,.008,Y,80);
 disco(escuro,0,2.088,0,.171,.141,Y,48);
 for(let k=0;k<14;k++){
  const a=TAU*k/14;parafuso(.574*sin(a),2.18,.574*cos(a),.029)
 }
 disco(grafite,0,2.212,0,.342,.068,Y,60);
 disco(cobre,0,2.254,0,.299,.018,Y,60);
 disco(escuro,0,2.46,0,.266,.399,Y,56);
 for(let j=0;j<25;j++){
  const a=j*TAU/25;
  cubo(ferro,.275*sin(a),2.478,.275*cos(a),.021,.321,.041,.005).rotation.y=a
 }
 for(const y of [2.291,2.667]){
  disco(petroleo,0,y,0,.308,.057,Y,56);anel(latao,0,y+.019,0,.305,.007,Y,56)
 }
 torre(azul,0,2.693,0,[[0,0],[.264,0],[.254,.047],[.213,.091],[.153,.103],[0,.103]],Y,56);
 disco(ferro,0,2.806,0,.124,.023,Y,44);
 porcas(root,0,2.821,0,.087,Y,6,.014);
 cubo(borracha,0,2.483,.281,.269,.23,.091,.023);
 cubo(azul,0,2.486,.326,.232,.194,.025,.011);
 rebites(0,2.485,.341,.188,.145,.011);
 // Insígnia do atuador com os dois lados do curso em torno do eixo.
 disco(grafite,0,2.484,.341,.076,.012,Z,32);
 anel(latao,0,2.484,.35,.073,.0045,Z,40);
 for(const s of S)for(const a of S){
  cubo(claro,a*.023,2.484+.037*s,.35,.056,.018,.008,.003,luz).rotation.z=-a*s*.54
 }
 disco(claro,0,2.484,.35,.014,.008,Z,16,luz);
 for(const s of S){
  cubo(escuro,s*.306,2.45,-.098,.09,.16,.162,.014);
  disco(latao,s*.37,2.47,-.098,.061,.064,X,6);
  curva(borracha,.033,[[s*.378,2.47,-.098],[s*.643,2.47,-.098],[s*.738,2.365,-.289],
   [s*.738,2.32,-.39],[s*.738,.452,-.39],[s*1.214,.452,-.39],[s*1.214,.295,-.39]],.094);
  disco(prata,s*1.214,.332,-.39,.056,.048,Y,6);
  for(const y of [.592,1.297,2.04]){
   disco(ferro,s*.738,y,-.39,.042,.036);
   cubo(grafite,s*.812,y,-.383,.144,.029,.032,.007);
   cubo(grafite,s*.878,y,-.284,.032,.029,.214,.007)
  }
 }

 // Tomada selada no fundo e manômetro de Bourdon, sem números impressos.
 // A agulha acompanha p entre as duas extremidades do arco.
 const cx=-1.19,cy=1.523;
 cubo(escuro,cx,.35,-.175,.404,.086,.367,.018);
 cubo(azul,cx,.889,-.175,.171,1.042,.213,.029);
 cubo(petroleo,cx,1.233,-.175,.336,.132,.33,.011);
 for(const s of S)parafuso(cx+s*.143,.394,-.179,.027);
 disco(ferro,cx,cy,-.046,.154,.314,Z);
 disco(petroleo,cx,cy,.124,.347,.208,Z,56);
 disco(borracha,cx,cy,.233,.324,.043,Z,56);
 anel(latao,cx,cy,.259,.316,.018,Z,60);
 disco(claro,cx,cy,.262,.298,.022,Z,60,porcelana);
 for(let k=0;k<=28;k++){
  const a=-PI*.731+k*(1.462*PI)/28,b=k%4===0;
  cubo(b?petroleo:grafite,cx+.247*sin(a),cy+.247*cos(a),.275,b?.017:.007,b?.061:.027,.004).rotation.z=-a;
 }
 anel(ferro,cx,cy,.274,.285,.004,Z,56);
 const ponteiro=grupo(root,'Agulha de pressão',cx,cy,.281);
 caixa(ponteiro,quente,0,.075,0,.025,.337,.012,.005);
 cilindro(ponteiro,latao,0,-.083,0,.028,.017,Z,18);
 disco(escuro,cx,cy,.297,.049,.016,Z);
 disco(prata,cx,cy,.308,.024,.01,Z,6);
 disco(latao,cx,cy-.346,.126,.051,.084,Y,6);
 curva(cobre,.021,[[cx,1.151,.126],[cx,.946,.126],[cx,.946,.433],[cx,.498,.433],[-.612,.498,.433],[-.496,.498,.287]],.087);
 disco(latao,-.528,.498,.305,.044,.076,V(-.866,0,.5).normalize(),6);
 disco(latao,cx,.978,.126,.038,.063,Y,6);
 for(const y of [.594,.797])disco(ferro,cx,y,.432,.033,.034);
 cubo(grafite,cx,.678,.013,.283,.347,.195,.028);
 cubo(azul,cx,.675,.122,.262,.324,.043,.014);rebites(cx,.676,.15,.206,.259,.01);
 for(let j=0;j<6;j++)cubo(escuro,cx,.602+.03*j,.148,.139,.012,.018);
 curva(borracha,.016,[[cx,1.545,-.16],[cx,1.545,-.405],[cx,.51,-.405],[cx,.51,-.191]]);
 // Unidade lateral de condicionamento térmico, grade e conexões de cobre.
 const u=1.28;
 cubo(escuro,u,.376,-.058,.41,.135,.754,.027);
 cubo(azul,u,1.018,-.058,.423,1.157,.729,.044);
 for(const s of S){
  cubo(prata,u+.215*s,1.075,-.096,.018,.89,.491,.008);
  for(let j=0;j<14;j++)cubo(grafite,u+.226*s,.726+j*.052,-.096,.015,.025,.406,.006)
 }
 cubo(petroleo,u,.834,.313,.396,.724,.073,.029);
 cubo(ferro,u,.824,.358,.369,.683,.023,.011);rebites(u,.824,.376,.304,.619,.012);
 disco(borracha,u,.93,.38,.169,.036,Z,36);
 const rotor=grupo(root,'Rotor térmico',u,.93,.417);
 for(let j=0;j<7;j++){
  const a=j*TAU/7;
  domo(rotor,prata,.076*cos(a),.076*sin(a),0,.073,.027,.011).rotation.set(.416,.044,a+.238,'ZXY')
 }
 for(let j=1;j<=5;j++)anel(grafite,u,.93,.441,.032*j,.0045,Z,36);
 disco(escuro,u,.93,.444,.045,.023,Z);
 disco(latao,u,.93,.458,.023,.007,Z,6);
 for(const s of S)cubo(escuro,u,.93,.439,.319,.012,.011).rotation.z=s*.739;
 for(let j=0;j<5;j++)cubo(escuro,u,.579+.032*j,.379,.235,.013,.018,.004);
 cubo(grafite,u,1.392,.31,.407,.292,.057,.016);
 cubo(preto,u,1.391,.344,.366,.251,.021,.01);
 for(const s of S){
  const x=u+.084*s;
  disco(ferro,x,1.391,.356,.074,.013,Z,28);
  disco(grafite,x,1.391,.365,.068,.006,Z,28);
  if(s<0){
   for(let j=0;j<3;j++)cubo(claro,x,1.391,.373,.097,.012,.008,.003,luzFria).rotation.z=j*PI/3
  }else{
   disco(claro,x,1.391,.373,.031,.01,Z,22,luzQuente);
   for(let j=0;j<8;j++)cubo(claro,x+.047*sin(j*PI/4),1.391+.047*cos(j*PI/4),.373,.008,.014,.008,.002,luzQuente).rotation.z=-j*PI/4
  }
  const b=u+.103*s;
  disco(ferro,b,1.61,-.154,.071,.046,Y,6);
  disco(latao,b,1.647,-.154,.048,.034);
  const y=s>0?1.948:1.76;
  curva(cobre,.033,[[b,1.608,-.154],[b,y,-.154],[b,y,-.534],[.591,y,-.534],[.496,y,-.407]],.089);
  disco(latao,.809,y,-.534,.059,.083,X,6);
  disco(ferro,.882,y,-.534,.048,.031,X);
  cubo(ferro,u+.188*s,.684,-.437,.036,.328,.068,.007);
 }
 cubo(grafite,u,.983,-.431,.381,.818,.082,.017);
 for(let j=0;j<15;j++)cubo(ferro,u,.667+j*.045,-.489,.307,.018,.067,.006);
 // Êmbolo maciço. A face inferior do perfil coincide exatamente com o gás.
 const pistao=grupo(root,'Êmbolo',xGas,0,0);
 perfil(pistao,prata,0,0,0,[[0,0],[raio,0],[raio,.036],[.533,.041],
  [.533,.061],[raio,.065],[raio,.088],[.533,.093],[.533,.112],[raio,.116],[raio,.153],
  [.529,.168],[.307,.168],[.215,.198],[.126,.198],[.126,.211],[0,.211]],Y,80);
 for(const h of [.051,.102])cilindro(pistao,borracha,0,h,0,raio,.019,Y,80);
 aro(pistao,cobre,0,.141,0,.544,.005,Y,80);
 // Rebaixo da coroa com arruelas e sextavados contrastantes, visíveis
 // mesmo sob o reflexo claro da janela do galpão.
 cilindro(pistao,grafite,0,.169,0,.456,.006,Y,80);
 cilindro(pistao,ferro,0,.173,0,.359,.004,Y,80);
 aro(pistao,cobre,0,.171,0,.465,.006,Y,80);
 aro(pistao,escuro,0,.177,0,.321,.005,Y,72);
 for(let j=0;j<12;j++){
  const a=(j+.5)*TAU/12,x=.406*sin(a),z=.406*cos(a);
  cilindro(pistao,ferro,x,.175,z,.033,.008,Y,14);
  cilindro(pistao,latao,x,.19,z,.023,.022,Y,6);
  cilindro(pistao,borracha,x,.201,z,.01,.003,Y,6)
 }
 cilindro(pistao,escuro,0,.209,0,.156,.022,Y,40);
 cilindro(pistao,latao,0,.222,0,.132,.012,Y,40);
 // Perna telescópica sempre engatada na tampa superior.
 const servo=grupo(root,'Atuador linear',0,0,0);
 cilindro(servo,prata,0,.5,0,.094,1,Y,40);
 for(let j=1;j<=3;j++){
  const y=.25*j;
  cilindro(servo,ferro,0,.5+y/2,0,.094+.014*j,1-y,Y,40);
  cilindro(servo,escuro,0,y,0,.102+.014*j,.027,Y,40)
 }
 // Visor cilíndrico em corte. Reflexos sutis delimitam a parede de vidro.
 const vidro=new T.MeshStandardMaterial({color:0xaceafe,roughness:.153,metalness:.39,
  transparent:true,opacity:.139,envMapIntensity:.98,depthWrite:false});
 const corte=[[raio,-.802],[.574,-.802],[.574,.802],[raio,.802],[raio,-.802]];
 const janela=new T.Mesh(new T.LatheGeometry(corte.map(([r,y])=>new T.Vector2(r,y)),80),vidro);
 janela.name='Camisa de vidro';janela.position.y=baseGas+.802;janela.renderOrder=5;root.add(janela);
 for(const s of S){
  const a=s===1?1.12:-.772;
  for(let j=0;j<2;j++){
   const brilho=new T.MeshBasicMaterial({color:0xd7f8ff,transparent:true,opacity:j?.11:.215,depthWrite:false});
   const faixa=new T.Mesh(new T.CylinderGeometry(.575,.575,1.6,4,1,true,a+.059*j,j?.012:.036),brilho);
   faixa.position.y=janela.position.y;faixa.renderOrder=6;root.add(faixa)
  }
 }
 for(const y of [baseGas,2.021]){
  anel(ferro,0,y,0,.579,.014,Y,72);
  anel(claro,0,y+(y<1?.017:-.017),0,.565,.009,Y,72,luz)
 }
 montar();
 // Sombreamento radial e suave nas bordas da região de gás. Volume ilustrado
 // pela altura da coluna. O tom representa o sentido atual da troca de calor.
 const img=new Uint8Array(64*128*4);
 for(let y=0;y<128;y++)for(let x=0;x<64;x++){
  const a=x*TAU/63,f=y/127,borda=1-abs(sin(f*PI)),lateral=sin(a)**4;
  const k=(64*y+x)*4;
  img[k]=img[k+1]=img[k+2]=Math.round(167+59*borda+29*lateral);
  img[k+3]=Math.round(138+68*borda+49*lateral)
 }
 const textura=new T.DataTexture(img,64,128);textura.magFilter=T.LinearFilter;textura.needsUpdate=true;
 const gasMat=new T.MeshBasicMaterial({color:0xffffff,map:textura,toneMapped:false,transparent:true,depthWrite:false});
 const gas=new T.Mesh(new T.CylinderGeometry(raio,raio,1,80).translate(0,.5,0),gasMat);
 gas.name='Gás confinado';gas.position.set(xGas,baseGas,0);gas.renderOrder=2;root.add(gas);
 // Marcadores ilustrativos em número constante, contidos no cilindro.
 const n=86,pos=new T.BufferAttribute(new Float32Array(n*3),3);
 const nuvem=new T.BufferGeometry();nuvem.setAttribute('position',pos);
 const pontos=new T.Points(nuvem,new T.PointsMaterial({size:.017,transparent:true,opacity:.82,
  color:0xfff7d4,depthWrite:false,toneMapped:false}));
 pontos.name='Marcadores de gás';pontos.renderOrder=3;pontos.frustumCulled=false;
 pontos.position.copy(gas.position);root.add(pontos);
 function animar(v,p,fluxo,t){
  const h=escala*v,y=baseGas+h;
  gas.scale.y=h;
  pistao.position.y=y;
  servo.position.y=y+.223;servo.scale.y=2.151-servo.position.y;
  ponteiro.rotation.z=.731*PI*(1-2*(p-100)/200);
  const frio=fluxo<0,calor=fluxo>0;
  rotor.rotation.z=fluxo===0?0:-t*4.1%TAU;
  gasMat.color.setHex(calor?0xff961c:frio?0x0aecce:0x58b4ef);
  luz.color.setHex(calor?0xff9137:frio?0x30ffdd:0x88caef);
  luzQuente.color.setHex(calor?0xffb630:0x9b4a2c);
  luzFria.color.setHex(frio?0x16ffdf:0x328397);
  for(let j=0;j<n;j++){
   const a=2.399963*j+.26*sin(1.04*t+j*7),r=.486*Math.sqrt((j+.5)/n);
   const f=.5+.462*sin(7.983*j+t*(.982+.34*cos(j)));
   pos.setXYZ(j,r*sin(a),h*f,r*cos(a))
  }
  pos.needsUpdate=true
 }
 animar(1,100,0,0);
 return {root,animar,baseGas,escala,xGas}
}
