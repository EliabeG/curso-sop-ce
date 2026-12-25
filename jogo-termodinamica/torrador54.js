'use strict';
// Oficina Brisa • ilustração da Orla, frente em +Z. Sem escala de medição.
const torrador54=()=>{
 const T=THREE,{cos,sin,PI,min,max,sqrt,abs}=Math,tau=2*PI;
 const V=(...a)=>new T.Vector3(...a),Y=V(0,1,0),C=c=>new T.Color(c);
 let semente=54;
 const acaso=()=>((semente=Math.imul(1664525,semente)+1013904223>>>0)/4294967296);
 const grupo=new T.Group();
 grupo.name='Brisa • torrador de bancada';
 function eixo(nome,x,y,z){
  const g=new T.Group();g.position.set(x,y,z);g.name=nome;grupo.add(g);return g;
 }
 function pintura(w,h,desenhar){
  const c=document.createElement('canvas');c.width=w;c.height=h;
  desenhar(c.getContext('2d'),w,h);
  const t=new T.CanvasTexture(c);
  t.colorSpace=T.SRGBColorSpace;t.anisotropy=4;return t;
 }
 const acabamento=(color,metalness,roughness,op={})=>new T.MeshStandardMaterial({color,metalness,roughness,...op});
 const escovado=pintura(512,256,(c,w,h)=>{
  c.fillStyle='#faf8f6';c.fillRect(0,0,w,h);
  for(let y=0;y<h;y++)for(let i=0;i<9;i++){
   c.fillStyle='rgba(45,35,29,'+acaso()*.059+')';c.fillRect(acaso()*610-98,y,20+acaso()*150,1);
  }
 });
 const esmalte=acabamento(0x05605f,.32,.23),verde=acabamento(0x13887d,.28,.25),
  escuro=acabamento(0x08363d,.35,.29),ferro=acabamento(0x293137,.53,.29),
  borracha=acabamento(0x101518,.04,.71),breu=acabamento(0x090706,0,.94),
  metal=acabamento(0xc2d3d8,.78,.19,{map:escovado}),
  aco=acabamento(0x687780,.69,.28,{map:escovado}),
  latao=acabamento(0xf3b650,.70,.24,{map:escovado}),
  cobre=acabamento(0xe67b44,.68,.27,{map:escovado}),
  bronze=acabamento(0x974521,.53,.33,{map:escovado}),
  coral=acabamento(0xcd3421,.23,.25);
 const madeira=acabamento(0xffffff,.05,.26,{map:pintura(256,256,(c,w,h)=>{
  c.fillStyle='#76280e';c.fillRect(0,0,w,h);
  for(let i=0;i<380;i++){
   const x=acaso()*w;
   c.lineWidth=.5+acaso()*3;c.strokeStyle=acaso()>.4?'#ffad5223':'#310d0c4d';
   c.beginPath();c.moveTo(x,0);c.bezierCurveTo(x-12,80,x+10,120,x+acaso()*4,h);c.stroke();
  }
 })});

 // Um lote por material e eixo móvel. Preserva as normais nos chanfros e o UV das estampas.
 const lotes=new Map();
 function peca(g,m,x,y,z,rot,pai=grupo){
  if(rot){
   if(rot.isQuaternion)g.applyQuaternion(rot);
   else if(rot==='z')g.rotateX(PI/2);
   else if(rot==='x')g.rotateZ(-PI/2);
   else g.applyQuaternion(new T.Quaternion().setFromEuler(new T.Euler(...rot)));
  }
  g.translate(x,y,z);
  if(!lotes.has(pai))lotes.set(pai,new Map());
  const materiais=lotes.get(pai);
  if(!materiais.has(m))materiais.set(m,{p:[],n:[],uv:[],i:[]});
  const b=materiais.get(m),a=g.attributes,base=b.p.length/3;
  for(const v of a.position.array)b.p.push(v);
  for(const v of a.normal.array)b.n.push(v);
  for(const v of a.uv.array)b.uv.push(v);
  if(g.index)for(const v of g.index.array)b.i.push(v+base);
  else for(let i=0;i<a.position.count;i++)b.i.push(base+i);
  g.dispose();
 }
 function fecharLotes(){
  for(const [pai,materiais] of lotes)for(const [m,b] of materiais){
   const g=new T.BufferGeometry();
   g.setAttribute('position',new T.Float32BufferAttribute(b.p,3));
   g.setAttribute('normal',new T.Float32BufferAttribute(b.n,3));
   g.setAttribute('uv',new T.Float32BufferAttribute(b.uv,2));
   g.setIndex(b.i);pai.add(new T.Mesh(g,m));
  }
  lotes.clear();
 }
 function bloco(m,x,y,z,w,h,d,r=0,rot,pai){
  const n=r?5:1,g=new T.BoxGeometry(2,2,2,n,n,n),a=g.attributes;
  if(r){
   const v=V(),q=V(),k=V(w/2-r,h/2-r,d/2-r);
   for(let i=0;i<a.position.count;i++){
    v.fromBufferAttribute(a.position,i);
    q.copy(v).multiplyScalar(5).round().sub(V(Math.sign(v.x),Math.sign(v.y),Math.sign(v.z))).normalize();
    a.normal.setXYZ(i,q.x,q.y,q.z);
    a.position.setXYZ(i,Math.sign(v.x)*k.x+q.x*r,Math.sign(v.y)*k.y+q.y*r,Math.sign(v.z)*k.z+q.z*r);
   }
  }else g.scale(w/2,h/2,d/2);
  peca(g,m,x,y,z,rot,pai);
 }
 function perfil(m,x,y,z,p,rot,n=48,pai){
  peca(new T.LatheGeometry(p.map(([raio,h])=>new T.Vector2(raio,h)),n),m,x,y,z,rot,pai);
 }
 function disco(m,x,y,z,r,h,rot,n=32,pai){
  peca(new T.CylinderGeometry(r,r,h,n),m,x,y,z,rot,pai);
 }
 function anel(m,x,y,z,r,d,rot,n=48,pai){
  peca(new T.TorusGeometry(r,d,7,n),m,x,y,z,rot,pai);
 }
 function tubo(m,r,p,n=22){
  peca(new T.TubeGeometry(new T.CatmullRomCurve3(p.map(v=>V(...v))),n,r,14),m,0,0,0);
 }
 function haste(m,r,a,b,n=16,pai){
  const v=V(...b).sub(V(...a)),c=V(...a).addScaledVector(v,.5);
  disco(m,c.x,c.y,c.z,r,v.length(),new T.Quaternion().setFromUnitVectors(Y,v.normalize()),n,pai);
 }
 function parafuso(x,y,z,r){
  disco(ferro,x,y,z,r*1.32,r*.38,'z',12);
  disco(metal,x,y,z+r*.45,r,r*.78,'z',6);
 }
 const horizontal=[PI/2,0,0],lateral=[0,PI/2,0];
 // Sapatas, nervuras do pedestal e admissão de ar.
 for(const i of [-1,1])for(const j of [-.575,.48]){
  disco(borracha,i*.412,.03125,j,.078,.0625);
  disco(aco,i*.412,.06,j,.08,.026);
 }
 bloco(ferro,0,.09,-.032,1.174,.065,1.41,.031);
 bloco(latao,0,.126,-.032,1.172,.019,1.409,.009);
 bloco(escuro,0,.158,-.032,1.184,.062,1.418,.03);
 bloco(esmalte,0,.491,-.408,1.006,.634,.631,.083);
 bloco(escuro,0,.204,-.408,1.046,.067,.652,.031);
 const contato=new T.MeshBasicMaterial({transparent:true,depthWrite:false,map:pintura(512,640,(c,w,h)=>{
  c.fillStyle='#190e07';c.shadowColor='#190e07';c.shadowBlur=34;
  c.beginPath();c.arc(w/2,529,182,0,tau);c.fill();
  c.fillRect(25,12,463,293);
  const v=c.createLinearGradient(0,0,0,h);
  for(const [p,a] of [[0,0],[.05,.57],[.56,.87],[.88,.72],[1,0]])v.addColorStop(p,'rgba(0,0,0,'+a+')');
  c.globalCompositeOperation='destination-in';c.fillStyle=v;c.fillRect(0,0,w,h);
 })});
 peca(new T.PlaneGeometry(1.118,1.346),contato,0,.1901,-.032,[-PI/2,0,0]);
 for(const i of [-1,1]){
  bloco(ferro,i*.507,.412,-.404,.024,.296,.445,.011);
  for(let j=-2;j<=2;j++){
   const y=.406+j*.053;
   bloco(borracha,i*.52,y,-.404,.012,.033,.371);
   bloco(verde,i*.531,y+.018,-.404,.038,.023,.374,0,[0,0,-i*.34]);
  }
  bloco(latao,i*.432,.392,-.096,.021,.285,.016);
 }

 // Tambor horizontal com duas cintas de aço e tampa aparafusada.
 const cy=1.054,mx=-.414,my=1.368,sx=.426,sy=1.224;
 perfil(esmalte,0,cy,0,[[0,-.75],[.465,-.75],[.515,-.735],[.542,-.708],[.551,-.67],[.551,.041],[.535,.082],[0,.082]],'z',72);
 for(const z of [-.625,-.005]){
  disco(escuro,0,cy,z,.558,.083,'z',72);
  disco(latao,0,cy,z,.562,.05,'z',72);
  for(const j of [-1,1])anel(cobre,0,cy,z+j*.021,.562,.006,null,72);
 }
 disco(ferro,0,cy,-.748,.334,.09,'z',48);
 disco(escuro,0,cy,-.8,.272,.036,'z',48);
 anel(latao,0,cy,-.821,.222,.013);
 for(let i=-3;i<=3;i++)bloco(borracha,0,cy+i*.046,-.821,.32-.02*abs(i),.024,.012);
 disco(ferro,0,cy,.077,.575,.074,'z',80);
 // Oclusão local pintada sobre a tampa. Projeção frontal, inclusive nos chanfros.
 const tampa=esmalte.clone();
 tampa.map=pintura(1024,1024,(c,w,h)=>{
  c.fillStyle='#fff';c.fillRect(0,0,w,h);
  c.translate(w/2,h/2);c.scale(w/1.176,-h/1.176);
  function sombra(x,y,r,p=.69){
   const v=c.createRadialGradient(x,y,0,x,y,r);
   v.addColorStop(p,'#060606bb');v.addColorStop((p+1)/2,'#02020237');v.addColorStop(1,'#0000');
   c.fillStyle=v;c.fillRect(x-r,y-r,2*r,2*r);
  }
  sombra(.008,-.009,.473,.84);sombra(mx+.012,my-cy-.022,.205,.7);
  sombra(sx+.009,sy-cy-.012,.124);sombra(-.44,.858-cy,.114);
  c.fillStyle='#0d0d0d';c.shadowColor='#000c';c.shadowBlur=25;
  c.fillRect(-.227,-.536,.455,.132);c.shadowColor='#0000';
  for(let i=0;i<16;i++){
   const a=(i+.5)*tau/16;
   sombra(.513*cos(a)+.002,.513*sin(a)-.004,.041,.46);
  }
 });
 const perfilTampa=[[.561,.08],[.583,.085],[.588,.105],[.585,.124],[.572,.14],[.46,.143],[.43,.155],[.36,.155],[0,.153]];
 const tampaGeo=new T.LatheGeometry(perfilTampa.map(a=>new T.Vector2(...a)),80);
 const {position:pv,uv}=tampaGeo.attributes;
 for(let i=0;i<pv.count;i++)uv.setXY(i,.5+pv.getX(i)/1.176,.5-pv.getZ(i)/1.176);
 peca(tampaGeo,tampa,0,cy,0,'z');
 anel(latao,0,cy,.137,.567,.011,null,80);
 anel(verde,0,cy,.148,.45,.008,null,72);
 for(let i=0;i<16;i++){
  const a=(i+.5)*tau/16;
  parafuso(.513*cos(a),cy+.513*sin(a),.145,.018);
 }
 // Gargalo de carga, registro deslizante e funil de cobre com borda enrolada.
 const fz=-.23;
 disco(ferro,0,1.574,fz,.196,.078,null,48);
 disco(latao,0,1.613,fz,.172,.024,null,48);
 disco(aco,0,1.67,fz,.115,.107);
 bloco(ferro,0,1.655,fz,.314,.04,.31,.018);
 haste(metal,.023,[.124,1.656,fz],[.4,1.656,fz]);
 disco(latao,.346,1.656,fz,.039,.047,'x');
 perfil(madeira,.361,1.656,fz,[[.032,0],[.042,.028],[.047,.117],[.04,.134],[0,.138]],'x',24);
 perfil(cobre,0,0,fz,[[.113,1.685],[.13,1.709],[.158,1.725],[.396,2.012],[.41,2.046],[.412,2.175]],null,64);
 perfil(bronze,0,0,fz,[[.412,2.174],[.393,2.174],[.392,2.048],[.151,1.75],[0,1.74]],null,64);
 for(const [r,y,d] of [[.132,1.712,.013],[.408,2.045,.009],[.408,2.179,.02]])anel(latao,0,y,fz,r,d,horizontal,64);
 const faixa=escuro.clone();
 faixa.map=pintura(2048,72,(c,w,h)=>{
  c.fillStyle='#08363d';c.fillRect(0,0,w,h);
  c.fillStyle='#f9c060';c.strokeStyle='#f9c060';c.lineWidth=2.5;
  for(let i=0;i<=8;i++){
   c.save();c.translate(i*256,36);
   for(const q of [-1,1]){
    c.save();c.scale(q,1);c.beginPath();c.moveTo(0,0);
    c.bezierCurveTo(28,-30,70,-8,100,1);c.bezierCurveTo(54,-4,36,-13,0,0);c.fill();
    c.beginPath();c.moveTo(15,7);c.quadraticCurveTo(46,14,74,4);c.stroke();c.restore();
   }
   c.translate(128,0);c.rotate(PI/4);c.fillRect(-6,-6,12,12);c.restore();
  }
 });
 faixa.color.set(0xffffff);
 peca(new T.CylinderGeometry(.416,.416,.088,64,1,true),faixa,0,2.113,fz);
 for(const y of [2.07,2.156])anel(latao,0,y,fz,.416,.006,horizontal,64);

 // Coifa com respiro, cotovelo de exaustão e abraçadeiras.
 const cx=-.706,cz=-.467;
 tubo(aco,.094,[[-.43,1.21,cz],[-.562,1.21,cz],[-.667,1.25,cz],[cx,1.33,cz],[cx,1.49,cz]]);
 disco(latao,-.542,1.21,cz,.123,.054,'x');
 for(const y of [1.412,1.473,1.721])disco(latao,cx,y,cz,.128,.035);
 disco(escuro,cx,1.59,cz,.116,.325);
 disco(ferro,cx,1.793,cz,.104,.127);
 for(let i=0;i<10;i++){
  const a=tau*i/10;
  disco(metal,cx+.112*sin(a),1.805,cz+.112*cos(a),.011,.144,null,8);
 }
 perfil(cobre,cx,0,cz,[[0,1.844],[.183,1.844],[.195,1.853],[.185,1.871],[.065,1.944],[.036,1.95],[0,1.95]]);
 anel(latao,cx,1.852,cz,.188,.009,horizontal);
 disco(latao,cx,1.953,cz,.034,.027);
 // Tubulação de retorno dobrada, flange superior e carcaça da turbina.
 const tx=.685,tz=-.402;
 tubo(cobre,.064,[[.386,1.38,tz],[.474,1.474,tz],[.544,1.513,tz],[.622,1.51,tz],[.675,1.451,tz],[tx,1.36,tz],[tx,.683,tz]],36);
 haste(latao,.093,[.38,1.378,tz],[.433,1.43,tz],24);
 for(const y of [.753,1.281,1.351])disco(latao,tx,y,tz,.076,.036);
 bloco(escuro,tx-.04,.217,tz,.37,.116,.44,.043);
 disco(borracha,tx+.019,.0795,tz,.093,.159);
 disco(latao,tx+.019,.079,tz,.094,.026);
 haste(ferro,.104,[.45,.51,tz],[tx,.51,tz]);
 perfil(verde,tx,.508,0,[[0,-.682],[.198,-.682],[.224,-.649],[.241,-.559],[.241,-.222],[.222,-.19],[0,-.19]],'z');
 disco(latao,tx,.508,-.207,.25,.048,'z',48);
 disco(breu,tx,.508,-.179,.225,.024,'z',48);
 const helice=eixo('Turbina',tx,.508,-.166);
 for(let i=0;i<7;i++){
  const pa=new T.Shape();
  pa.moveTo(.027,.006);pa.quadraticCurveTo(.104,-.066,.2,-.026);
  pa.quadraticCurveTo(.21,.005,.187,.057);pa.quadraticCurveTo(.11,.007,.035,.028);pa.closePath();
  peca(new T.ShapeGeometry(pa,6),bronze,0,0,0,[0,0,tau*i/7],helice);
 }
 for(let i=0;i<5;i++){
  const a=i*PI/5;
  bloco(aco,tx,.508,-.157,.421,.016,.013,0,[0,0,a]);
 }
 for(const r of [.075,.112,.149,.189,.217])anel(metal,tx,.508,-.154,r,.006);
 disco(latao,tx,.508,-.149,.064,.028,'z');
 disco(escuro,tx,.508,-.13,.047,.011,'z');

 // Visor de inspeção com junta interna escura e aro escalonado.
 disco(ferro,0,cy,.163,.408,.032,'z',72);
 disco(breu,0,cy,.181,.331,.014,'z',72);
 perfil(latao,0,cy,0,[[.394,.169],[.395,.193],[.387,.21],[.347,.213],[.314,.265],[.296,.272],[.285,.27],[.285,.244]],'z',80);
 perfil(bronze,0,cy,0,[[.286,.253],[.277,.255],[.275,.184]],'z',72);
 anel(cobre,0,cy,.214,.355,.008,null,72);
 anel(metal,0,cy,.258,.289,.009,null,80);
 for(let i=0;i<10;i++){
  const a=i*tau/10;
  parafuso(.373*cos(a),cy+.373*sin(a),.214,.012);
 }
 const rotor=eixo('Rotor do tambor',0,cy,.19);
 for(let j=0;j<6;j++){
  const a=j*tau/6;
  bloco(bronze,.26*cos(a),.26*sin(a),.015,.036,.022,.052,0,[0,0,a+.36],rotor);
 }
 disco(bronze,0,0,0,.047,.014,'z',24,rotor);
 disco(ferro,0,0,.01,.026,.019,'z',6,rotor);
 const reflexo=()=>new T.MeshBasicMaterial({transparent:true,depthWrite:false,map:pintura(512,512,c=>{
  c.translate(256,256);
  const v=c.createRadialGradient(0,0,53,0,0,257);
  v.addColorStop(0,'rgba(121,206,241,.015)');v.addColorStop(.8,'rgba(136,212,230,.05)');
  v.addColorStop(.96,'rgba(24,10,6,.37)');v.addColorStop(1,'rgba(17,11,9,.84)');
  c.fillStyle=v;c.fillRect(-256,-256,512,512);
  c.rotate(.49);c.lineCap='round';
  for(const [x,val] of [[-146,.17],[-105,.1],[131,.048]]){
   const g=c.createLinearGradient(0,-231,0,128);
   g.addColorStop(0,'rgba(214,242,255,'+val+')');g.addColorStop(1,'rgba(214,242,255,0)');
   c.fillStyle=g;c.fillRect(x,-252,x===-105?14:34,387);
  }
  for(const [a,b,w] of [[3.04,3.75,10],[3.83,4.01,7],[.06,.63,4]]){
   c.beginPath();c.arc(0,0,228,a,b);c.strokeStyle='rgba(251,254,255,.55)';c.lineWidth=w;c.stroke();
  }
 })});
 const vidro=reflexo();
 peca(new T.CircleGeometry(.281,80),vidro,0,cy,.262);

 // Manômetro cenográfico. As marcas não codificam grandezas da atividade.
 disco(ferro,mx,my,.157,.159,.121,'z',48);
 disco(latao,mx,my,.229,.162,.052,'z',48);
 disco(ferro,mx,my,.256,.147,.016,'z',48);
 anel(metal,mx,my,.251,.152,.009,null,60);
 const mostrador=acabamento(0xffffff,.025,.56,{map:pintura(384,384,c=>{
  c.translate(192,192);
  const cor=c.createRadialGradient(0,-31,22,0,0,193);
  cor.addColorStop(0,'#fffbe3');cor.addColorStop(.84,'#f9ebc8');cor.addColorStop(1,'#946538');
  c.fillStyle=cor;c.fillRect(-192,-192,384,384);
  for(const [a,b,estilo] of [[-.8,.24,'#087570'],[.27,.52,'#ffad3d'],[.55,.8,'#cf3424']]){
   c.beginPath();c.arc(0,0,155,(a-.5)*PI,(b-.5)*PI);c.lineWidth=17;c.strokeStyle=estilo;c.stroke();
  }
  for(let i=-20;i<=20;i++){
   c.save();c.rotate(i*.04*PI);c.fillStyle='#173036';
   c.fillRect(i%4?-1.8:-4,-142,i%4?3.6:8,i%4?18:36);c.restore();
  }
  c.fillStyle='#1c4244';c.beginPath();c.arc(0,83,27,PI,2*PI);c.fill();
  for(let i=-1;i<=1;i++)c.fillRect(-40,90+i*9,80,4);
 })});
 peca(new T.CircleGeometry(.137,64),mostrador,mx,my,.265);
 const ponteiro=eixo('Ponteiro decorativo',mx,my,.267);
 const agulha=new T.Shape();
 agulha.moveTo(-.009,-.03);agulha.lineTo(.009,-.03);agulha.lineTo(0,.113);agulha.closePath();
 peca(new T.ShapeGeometry(agulha),coral,0,0,0,null,ponteiro);
 disco(ferro,mx,my,.269,.017,.006,'z',18);
 disco(latao,mx,my,.273,.009,.007,'z',18);
 peca(new T.CircleGeometry(.136,56),vidro,mx,my,.279);

 // Amostrador com cabo torneado e alavanca da portinhola.
 disco(ferro,sx,sy,.169,.093,.059,'z');
 disco(metal,sx,sy,.202,.075,.027,'z');
 disco(latao,sx,sy,.228,.057,.036,'z',8);
 const direcao=V(.701,.18,.692).normalize(),ang=new T.Quaternion().setFromUnitVectors(Y,direcao);
 haste(metal,.023,[sx,sy,.234],[sx+.119*direcao.x,sy+.119*direcao.y,.234+.119*direcao.z]);
 perfil(latao,sx,sy,.234,[[0,.088],[.04,.088],[.043,.101],[.043,.137],[.037,.147],[0,.147]],ang,24);
 perfil(madeira,sx,sy,.234,[[.038,.132],[.051,.145],[.052,.159],[.046,.177],[.043,.219],[.058,.299],[.062,.327],[.061,.34],[.052,.357],[.032,.365],[0,.365]],ang,32);
 perfil(latao,sx,sy,.234,[[.061,.316],[.064,.318],[.064,.329],[.061,.331]],ang,32);
 perfil(latao,sx,sy,.234,[[.029,.361],[.028,.369],[0,.371]],ang,24);
 disco(ferro,-.446,.863,.162,.082,.058,'z');
 disco(latao,-.446,.863,.204,.057,.049,'z',8);
 haste(aco,.023,[-.446,.863,.224],[-.446,.863,.297]);
 haste(metal,.024,[-.446,.863,.289],[-.668,.748,.289]);
 disco(cobre,-.446,.863,.293,.041,.041,'z');
 parafuso(-.446,.863,.316,.017);
 disco(latao,-.669,.749,.305,.042,.086,'z');
 perfil(madeira,-.669,.749,0,[[.035,.329],[.054,.354],[.052,.38],[.046,.406],[.063,.474],[.067,.505],[.06,.527],[.045,.543],[0,.546]],'z',28);
 anel(latao,-.669,.749,.368,.052,.005);
 disco(latao,-.669,.749,.544,.029,.009,'z',24);
 bloco(ferro,0,.594,.169,.46,.133,.101,.043);
 bloco(breu,0,.588,.22,.37,.085,.009);
 bloco(aco,0,.541,.286,.399,.025,.219,0,[.38,0,0]);
 for(const i of [-1,1]){
  bloco(latao,.196*i,.574,.287,.018,.082,.223,0,[.38,0,0]);
  parafuso(.207*i,.616,.221,.011);
 }

 // Cuba de resfriamento, friso e assinatura frontal em chapa curva.
 const bz=.406;
 disco(ferro,0,.208,bz,.304,.065,null,56);
 perfil(esmalte,0,0,bz,[[.299,.209],[.323,.215],[.429,.234],[.466,.243],[.482,.264],[.482,.393],[.474,.415],[.452,.415]],null,80);
 perfil(aco,0,0,bz,[[.466,.414],[.455,.408],[.452,.327],[0,.327]],null,80);
 for(const y of [.261,.397])anel(latao,0,y,bz,.482,.007,horizontal,80);
 anel(metal,0,.411,bz,.467,.016,horizontal,80);
 disco(breu,0,.349,bz,.452,.033,null,72);
 const placa=acabamento(0xffffff,.24,.29,{map:pintura(1024,216,(c,w,h)=>{
  const degradado=c.createLinearGradient(0,0,0,h);
  degradado.addColorStop(0,'#16433e');degradado.addColorStop(1,'#042126');
  c.fillStyle=degradado;c.fillRect(0,0,w,h);
  c.strokeStyle='#e7ae5e';c.lineWidth=6;c.strokeRect(9,9,w-18,h-18);
  c.strokeStyle='#b98c46';c.lineWidth=2;c.strokeRect(20,20,w-40,h-40);
  c.fillStyle='#ffedba';c.font='bold 164px Georgia, serif';c.textAlign='center';
  for(let i=0;i<5;i++)c.fillText('BRISA'[i],w/2+(i-2)*126,165);
  for(const i of [-1,1]){
   c.save();c.translate(w/2+394*i,109);
   c.fillStyle='#efae50';c.beginPath();c.arc(0,2,36,PI,2*PI);c.fill();
   c.strokeStyle='#f7cf88';c.lineWidth=5;
   for(let j=0;j<3;j++){
    const y=j*14+14;
    c.beginPath();c.moveTo(-49,y);c.bezierCurveTo(-24,y-17,24,y+17,49,y);c.stroke();
   }
   for(let j=-3;j<=3;j++){
    c.save();c.rotate(j*.42);c.fillRect(-2.5,-63,5,17);c.restore();
   }
   c.restore();
  }
 })});
 peca(new T.CylinderGeometry(.488,.488,.13,44,1,true,-.685,1.37),placa,0,.329,bz);
 for(const i of [-1,1]){
  const a=i*.784;
  haste(latao,.017,[.472*sin(a),.33,bz+.472*cos(a)],[.495*sin(a),.33,bz+.495*cos(a)],12);
 }
 const braco=eixo('Pás de resfriamento',0,0,bz);
 disco(aco,0,.391,0,.041,.093,null,24,braco);
 disco(metal,0,.431,0,.064,.053,null,24,braco);
 disco(latao,0,.465,0,.038,.021,null,8,braco);
 for(let j=0;j<3;j++){
  const a=j*tau/3,rx=sin(a),rz=cos(a);
  haste(metal,.014,[.049*rx,.427,.049*rz],[.413*rx,.427,.413*rz],10,braco);
  for(const r of [.142,.321]){
   const giro=a+(r<.25?.24:-.24),x=rx*r,z=rz*r;
   bloco(aco,x,.4,z,.014,.062,.138,0,[0,giro,0],braco);
   bloco(latao,x,.433,z,.027,.021,.05,0,[0,giro,0],braco);
   disco(metal,x,.45,z,.009,.017,null,6,braco);
  }
 }

 // Um único grão em baixo relevo com a fenda ondulada na face plana.
 function grao(){
  const g=new T.BufferGeometry(),p=[],cores=[],idx=[];
  const secao=[[.24,0,.14],[.75,.19,1],[.8,.59,.97],[.18,1,.84],[-.63,.79,.62],
   [-1,0,.46],[-.63,-.79,.62],[.18,-1,.84],[.8,-.59,.97],[.75,-.19,1]];
  for(let j=0;j<=6;j++){
   const f=-cos(j*PI/6),r=sin(j*PI/6);
   for(let i=0;i<10;i++){
    const [y,z,c]=secao[i],k=c*(.57+.43*r);
    p.push(.026*f,.014*y*r,.0187*r*(z+.145*sin(3.7*f)));
    cores.push(k,k,k);
    const a=j*10+i,b=j*10+(i+1)%10;
    if(j>0&&j<6)idx.push(a,b,a+10);
    if(j<5)idx.push(b,b+10,a+10);
   }
  }
  g.setAttribute('position',new T.Float32BufferAttribute(p,3));
  g.setAttribute('color',new T.Float32BufferAttribute(cores,3));
  g.setIndex(idx);g.computeVertexNormals();return g;
 }
 const forma=grao(),pose=new T.Object3D();
 function cafe(nome,cor,n){
  const m=acabamento(cor,.045,.4,{vertexColors:true});
  const instancia=new T.InstancedMesh(forma,m,n);
  instancia.name=nome;grupo.add(instancia);
  for(let i=0;i<n;i++)instancia.setColorAt(i,C(0xffede3).multiplyScalar(.62+.55*acaso()));
  return instancia;
 }
 function camada(nome,cor,n,r,y,z){
  const lote=cafe(nome,cor,n);lote.position.set(0,y,z);
  for(let i=0;i<n;i++){
   const a=i*2.39996,d=r*sqrt((i+.5)/n);
   pose.position.set(d*sin(a),.008*acaso(),d*cos(a));
   pose.rotation.set(.7*acaso()-.35,acaso()*tau,.82*acaso()-.41);
   pose.scale.setScalar(1+acaso()*.22);
   pose.updateMatrix();lote.setMatrixAt(i,pose.matrix);
  }
  return lote;
 }
 const frios=camada('Café na cuba',0x71341e,254,.423,.371,bz);
 disco(ferro,0,1.988,fz,.344,.009,null,48);
 camada('Grãos no funil',0xa3ad60,145,.317,1.997,fz);

 // O leito sobe à direita e desce pela face inclinada. O eixo do motor acumula a fase.
 const trajetos=[];
 for(let k=0;k<2;k++)for(let j=1;j<=5;j++){
  const n=j*4+2;
  for(let i=0;i<n;i++)trajetos.push({
   inicio:tau*(i+acaso()*.29+.53*k)/n,vel:1.28-.072*j+.12*k,
   r:j/5,prof:.202+.026*k+.003*acaso(),tamanho:1.01+acaso()*.15,
   ordem:acaso()*tau,salto:j===5&&i%3===0?.061+.072*acaso():.015*acaso()
  });
 }
 const quentes=cafe('Grãos em cascata',0xffffff,trajetos.length);
 quentes.position.set(0,cy,0);quentes.rotation.z=.452;
 quentes.instanceMatrix.setUsage(T.DynamicDrawUsage);
 quentes.boundingSphere=new T.Sphere(V(0,0,.218),.31);
 const cru=C(0x9cc56e),dourado=C(0xffaa46),torrado=C(0x73331b);
 fecharLotes();
 let anterior=0,fase=0;
 function atualizar(t,nivel,giro){
  nivel=max(0,min(1,nivel));giro=max(0,min(1,giro));
  fase=t<anterior?0:fase+(t-anterior)*giro;anterior=t;
  ponteiro.rotation.z=1.91-3.78*nivel;
  const cor=quentes.material.color;
  if(nivel<.5)cor.lerpColors(cru,dourado,2*nivel);
  else cor.lerpColors(dourado,torrado,2*nivel-1);
  braco.rotation.y=fase*1.61;
  frios.rotation.y=fase*.515;
  rotor.rotation.z=fase*2.28;
  helice.rotation.z=-fase*5.13;
  for(let i=0;i<trajetos.length;i++){
   const q=trajetos[i],a=q.inicio+fase*2.5*q.vel,h=sin(a);
   const x=.216*q.r*cos(a),y=-.089+.147*q.r*h+max(0,h)*q.salto;
   pose.position.set(x,y,q.prof);
   pose.rotation.set(PI/2+.62*sin(a*2+q.ordem),q.ordem+2*a,.72*cos(3*a+q.ordem),'XYZ');
   pose.scale.setScalar(q.tamanho);
   pose.updateMatrix();quentes.setMatrixAt(i,pose.matrix);
  }
  quentes.instanceMatrix.needsUpdate=true;
 }
 atualizar(0,0,0);
 return {grupo,atualizar};
};
