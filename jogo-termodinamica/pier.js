'use strict';
// Parque das Marés. Todos os objetos usam coordenadas do mapa, em metros.
const parqueMares=(()=>{
 const parque=group(),perto=group(parque),miudezas=group(perto);
 parque.name='Parque das Marés';
 const tempo={value:0},festa={value:0},reduzir=matchMedia('(prefers-reduced-motion: reduce)');
 const azul=0x123553,aco=0x244158,claro=0xffefc8,ouro=0xe99945,agua=0x46ffe2,sol=0xffb063;
 const tinta=matte(0xffffff,{vertexColors:true,side:T.DoubleSide});
 const aceso=flat(0xffffff,{vertexColors:true,side:T.DoubleSide});
 const piso=.8,barreiras=[],lotes=new Map(),pilas=new T.CylinderGeometry(1,1,1,32);
 let estado=341;
 function sorte(){estado=(1664525*estado+1013904223)>>>0;return estado/4294967296}
 function bloquear(x,z,w,d,margem=.24){barreiras.push([x,z,w*.5+margem,d*.5+margem])}
 function livre(x,z){
  for(const [a,b,w,d] of barreiras)if(Math.abs(x-a)<w&&Math.abs(z-b)<d)return false;
  return true;
 }
 // Unir os perfis, frisos e móveis em lotes de uma chamada por acabamento e distância.
 const pose=new T.Object3D(),v=V(),n=V(),nm=new T.Matrix3(),cor=new T.Color();
 function anotar(g,m,geo,c,x=0,y=0,z=0,w=1,h=1,d=1,rx=0,ry=0,rz=0){
  const id=g.id+':'+m.id;
  if(!lotes.has(id))lotes.set(id,{g,m,p:[],n:[],cor:[],i:[]});
  const a=lotes.get(id),offset=a.p.length/3,attr=geo.attributes;
  pose.position.set(x,y,z);pose.scale.set(w,h,d);pose.rotation.set(rx,ry,rz);
  pose.updateMatrix();nm.getNormalMatrix(pose.matrix);cor.set(c);
  for(let j=0;j<attr.position.count;j++){
   v.fromBufferAttribute(attr.position,j).applyMatrix4(pose.matrix);
   n.fromBufferAttribute(attr.normal,j).applyNormalMatrix(nm);
   a.p.push(v.x,v.y,v.z);a.n.push(n.x,n.y,n.z);a.cor.push(cor.r,cor.g,cor.b);
  }
  if(geo.index){for(const j of geo.index.array)a.i.push(offset+j)}
  else for(let j=0;j<attr.position.count;j++)a.i.push(offset+j);
 }
 function juntar(){
  for(const a of lotes.values()){
   const geo=new T.BufferGeometry();
   for(const [k,b] of [['position',a.p],['normal',a.n],['color',a.cor]])geo.setAttribute(k,new T.Float32BufferAttribute(b,3));
   geo.setIndex(a.i);mesh(geo,a.m,0,0,0,a.g,a.m===tinta);
  }
  lotes.clear();
 }
 const bloco=(g,c,x,y,z,w,h,d,m=tinta,ry=0)=>anotar(g,m,cube,c,x,y,z,w,h,d,0,ry);
 const disco=(g,c,x,y,z,r,h,m=tinta)=>anotar(g,m,pilas,c,x,y,z,r,h,r);
 function linha(g,m,c,p,r,k=32){
  const curva=new T.CatmullRomCurve3(p);
  anotar(g,m,new T.TubeGeometry(curva,k,r,6,false),c);
 }
 function tela(g,mat,x,y,z,w,h,angulo=0,rx=0){
  const o=mesh(plane,mat,x,y,z,g,false);
  o.scale.set(w,h,1);o.rotation.set(rx,angulo,0);return o;
 }
 // Tábuas de cumaru com veios, cabeças de parafuso e juntas desencontradas.
 const tabuas=texture(1024,1024,(ctx,w,h)=>{
  ctx.fillStyle='#412c25';ctx.fillRect(0,0,w,h);
  for(let j=0;j<32;j++){
   const y=j*32,desloc=128*(j%4);
   for(let x=desloc-512;x<w;x+=512){
    ctx.save();ctx.beginPath();ctx.rect(x+1,y+1,510,30.5);ctx.clip();
    const brilho=40+sorte()*13;
    ctx.fillStyle='hsl('+(20+sorte()*8)+' 42% '+brilho+'%)';ctx.fillRect(x,y,512,32);
    for(let i=0;i<51;i++){
     const x0=x+sorte()*512,y0=y+sorte()*32,b=2+sorte()*3;
     ctx.lineWidth=.4+sorte();ctx.strokeStyle=sorte()<.6?'#37282a38':'#fff8c631';
     ctx.beginPath();ctx.moveTo(x0-140,y0);
     ctx.bezierCurveTo(x0-37,y0-b,x0+14,y0+b,x0+112,y0);ctx.stroke();
    }
    ctx.fillStyle='#ffe2b273';ctx.fillRect(x,y+1,512,1.35);
    for(let dx of [9,503])for(let dy of [7,24]){
     ctx.beginPath();ctx.arc(x+dx,y+dy,1.75,0,TAU);ctx.fillStyle='#302729';ctx.fill();
    }
    ctx.restore();
   }
  }
 });
 const madeira=paint(0xf8e6ce,{map:tabuas,shininess:8,specular:0x262022,polygonOffset:true,polygonOffsetFactor:-1,polygonOffsetUnits:-2});
 madeira.onBeforeCompile=s=>{
  Object.assign(s.uniforms,{tempo,night,festa});
  s.vertexShader='varying vec3 localDeck;\n'+s.vertexShader.replace('#include <begin_vertex>',
   '#include <begin_vertex>\nlocalDeck=(modelMatrix*vec4(position,1.)).xyz;');
  s.fragmentShader='varying vec3 localDeck;uniform float tempo,night,festa;\n'+s.fragmentShader.replace('#include <opaque_fragment>',`
   vec2 centro=localDeck.xz-vec2(68.,-92.);
   float foco=exp(-dot(centro,centro)*.016);
   vec2 q=centro*.88;
   q+=vec2(sin(q.y*1.83+tempo),cos(q.x*1.24+tempo*.67))*.38;
   float r=sin(q.x*3.4+sin(q.y*2.55+tempo*.7))+cos(q.y*3.35+sin(q.x*2.31+tempo*.5));
   float reflexo=pow(max(0.,1.-abs(r)*1.22),5.);
   outgoingLight+=mix(vec3(.009,.219,.262),vec3(.45,.128,.017),festa)*(reflexo*.41+.34)*foco*(.48+.52*night);
   vec2 tanque=vec2(centro.x-6.9,abs(centro.y)-12.7);
   outgoingLight+=mix(vec3(.01,.42,.49),vec3(.51,.027,.32),step(0.,centro.y))*exp(-dot(tanque,tanque)*.128)*(.62+reflexo);
   #include <opaque_fragment>`);
 };
 function forrar(x,z,w,d){
  const geo=new T.PlaneGeometry(w,d),uv=geo.attributes.uv;
  for(let i=0;i<uv.count;i++)uv.setXY(i,(x-w/2+uv.getX(i)*w)/7,(uv.getY(i)*d-z-d/2)/7);
  const chao=mesh(geo,madeira,x,piso,z,parque,false);chao.rotation.x=-PI/2;
 }
 // O tablado já existente termina em x=55. Seu revestimento não altera a altura.
 forrar(36,-92,34,42);forrar(68.5,-92,31,78);
 bloco(parque,azul,69.5,.371,-92,29,.85,78);
 for(const z of [-122,-62])bloco(parque,azul,54,.371,z,2,.85,18);
 for(const x of [54,62,73,83])for(let z=-129;z<=-54;z+=6.5)
  anotar(perto,tinta,cyl,aco,x,-.68,z,.23,2,.23);
 // Guarda-corpos nas bordas sobre a água e balizas no caminho das três estações.
 function borda(x,z,dx,dz){
  const tam=Math.abs(dx+dz),passos=Math.ceil(tam/2.9);
  // A grade a leste fica fora do piso. O limite navegável já recua em relação à água.
  // Nas laterais do píer antigo a mesma barreira vale para quem chega pela areia.
  bloquear(x+dx*.5,z+dz*.5,Math.abs(dx)||.1,Math.abs(dz)||.1,x>84?0:.29);
  for(const [y,h,c,m] of [[.665,.24,ouro,tinta],[.924,.085,aco,tinta],[1.23,.028,claro,tinta],[1.52,.029,claro,tinta],[1.79,.055,agua,aceso],[1.865,.084,azul,tinta]]){
   bloco(perto,c,x+dx*.5,y,z+dz*.5,Math.abs(dx)||.09,h,Math.abs(dz)||.09,m);
  }
  for(let i=0;i<=passos;i++){
   const a=x+i*dx/passos,b=z+i*dz/passos;
   bloco(perto,aco,a,1.33,b,.108,1.15,.108);
   if(i%2===0)bloco(perto,sol,a,1.94,b,.13,.12,.13,aceso);
  }
 }
 borda(84.05,-130.95,0,77.9);
 for(const s of [-1,1]){
  borda(53.05,-92+s*38.95,30.9,0);
  borda(53.05,-92+s*21,0,s*17.95);
  borda(19.05,-92+s*20.95,34,0);
 }
 // O circuito de brilho acompanha as bordas, nunca ocupa a faixa de caminhada.
 function canal(x,z,w,d){
  bloco(perto,azul,x,.811,z,w,.019,d);
  bloco(perto,agua,x,.825,z,w>.3?w:.048,.012,d>.3?d:.048,aceso);
 }
 for(let s of [-1,1]){
  canal(44,-92+s*2.36,42,.168);
  canal(65.06,-92+s*16.48,.168,28.3);
  for(let z of [-119,-92,-64])canal(70.92,z+s*2.36,2.68,.168);
  for(let j=0;j<12;j++)bloco(miudezas,sol,25+j*3.35,.824,-92+s*2.62,.49,.029,.086,aceso);
 }
 // Recantos de descanso e jardins de bromélias.
 const folha=new T.SphereGeometry(1,6,4);
 function jardim(x,z,r){
  bloquear(x,z,r*1.9,r*1.9);
  disco(perto,azul,x,1.054,z,r,.51);
  disco(perto,ouro,x,1.256,z,r+.02,.073);
  disco(perto,agua,x,1.032,z,r+.004,.048,aceso);
  disco(perto,0x463931,x,1.312,z,r*.935,.063);
  for(let i=0;i<25;i++){
   const a=TAU*sorte(),u=sorte(),t=.24+u*r*.56;
   const c=[0x2c915e,0x84b945,0x146457,0x2a907b,0x6cbe68][i%5];
   anotar(miudezas,tinta,folha,c,x+Math.sin(a)*t,1.73,z+Math.cos(a)*t,.12,.67+sorte()*.33,.155,.73*Math.cos(a),0,-.76*Math.sin(a));
   if(i%4===0)anotar(miudezas,tinta,folha,i%8?0xff6f50:0xffbe29,x+Math.sin(a)*t,2.27,z+Math.cos(a)*t,.09,.28,.135,.3,0,.15);
  }
 }
 for(const z of [-124,-114,-98,-86,-70,-59]){
  jardim(55,z,1.13);
  const x=57.95;
  bloquear(x,z,2.94,.88);
  for(let j=0;j<4;j++)bloco(perto,j%2?0xaf613d:0xd48748,x,1.33,z-.25+j*.166,3,.11,.151);
  for(let s of [-1,1])bloco(perto,azul,x+s,1.06,z,.17,.49,.72);
  bloco(perto,sol,x,1.248,z,2.7,.048,.52,aceso);
 }
 for(const z of [-126,-111,-101,-84,-73,-57]){
  jardim(82.12,z,1.17);
  bloquear(80.2,z,.32,.32);
  disco(perto,azul,80.2,2.44,z,.11,3.35);
  disco(perto,claro,80.2,4.15,z,.27,.4,aceso);
  disco(perto,azul,80.2,4.42,z,.393,.15);
 }
 // Vasos com coqueiros nos dois mirantes das pontas.
 for(const z of [-128.2,-55.7])for(const x of [61.7,74]){
  jardim(x,z,1.5);
  const palmeira=mesh(palmeiraLeve,leaves,x,1.26,z,perto,true);
  palmeira.scale.setScalar(.71);palmeira.rotation.y=sorte()*TAU;
 }

 // Três costelas de concha em torno da projeção marinha. A arcada é vazada para o mar.
 for(let j=0;j<3;j++){
  const dx=3.9*j;
  const pts=[];
  for(let i=0;i<=36;i++){
   const a=i*PI/36,h=Math.sin(a);
   pts.push(V(54.9+dx+9*h,1+(13.54+.77*j)*Math.pow(h,.79),-92+Math.cos(a)*(12.05+.82*j)));
  }
  for(const p of [pts[0],pts.at(-1)]){
   bloquear(p.x,p.z,.91,.91);
   disco(perto,azul,p.x,1.19,p.z,.52,.79);
   disco(perto,agua,p.x,1.58,p.z,.54,.09,aceso);
  }
  const color=[agua,claro,0xff8757][j];
  nervura(pts,color);
 }
 function nervura(pts,color){
  linha(parque,tinta,claro,pts,.27,54);
  linha(parque,tinta,azul,pts.map(p=>V(p.x-.181,p.y-.11,p.z)),.206,54);
  linha(parque,aceso,color,pts.map(p=>V(p.x-.365,p.y-.146,p.z)),.091,54);
  for(let i=1;i<pts.length-1;i+=2){
   const p=pts[i];anotar(perto,aceso,folha,sol,p.x-.06,p.y+.281,p.z,.119,.119,.119);
  }
 }
 const logotipo=texture(1536,256,(c,w,h)=>{
  const grad=c.createLinearGradient(0,0,w,h);
  grad.addColorStop(0,'#042337');grad.addColorStop(.57,'#044452');grad.addColorStop(1,'#031d30');
  c.fillStyle=grad;c.fillRect(0,0,w,h);
  c.fillStyle='#42ead6';c.fillRect(0,6,w,4);c.fillRect(0,h-10,w,4);
  c.textBaseline='middle';c.textAlign='center';c.font='italic 900 122px Arial';
  c.fillStyle='#fff6d8';c.fillText('PARQUE DAS MARÉS',855,115,1252);
  c.fillStyle='#7cfdeb';c.font='bold 36px Arial';c.fillText('O C E A N Á R I O      /      C O S T A    C L A R A',848,202,1080);
  c.translate(134,129);
  c.lineWidth=6;c.strokeStyle='#fff0af';c.beginPath();c.arc(0,0,86,0,TAU);c.stroke();
  for(const i of [-1,1]){
   c.save();c.scale(i,1);c.fillStyle='#76ffea';
   c.beginPath();c.moveTo(-1,-24);c.bezierCurveTo(20,-53,48,-31,71,-62);
   c.bezierCurveTo(66,-18,15,-5,10,23);c.lineTo(-1,17);c.fill();c.restore();
  }
  c.strokeStyle='#feae5b';
  for(let j of [20,43]){c.beginPath();c.moveTo(-56,j);c.bezierCurveTo(-24,j-25,16,j+27,56,j);c.stroke()}
 });
 letreiro();
 function letreiro(){
  for(const s of [-1,1]){
   bloco(parque,ouro,62.87,12.82,-92+s*4.42,.114,1.99,.106);
   bloco(parque,ouro,62.54,11.55,-92+s*4.42,.88,.15,.145);
  }
  bloco(parque,azul,62.2,10.97,-92,.42,1.82,10.89);
  bloco(parque,ouro,62.2,11.89,-92,.55,.053,10.91,aceso);
  const marca=flat(0xffffff,{map:logotipo});
  tela(parque,marca,61.973,10.97,-92,10.76,1.79,-PI/2);
  tela(perto,marca,62.427,10.97,-92,10.76,1.79,PI/2);
 }
 // Bancos de luz em torno das colunas. A iluminação é aditiva, sem luzes por pixel.
 const mancha=flat(0x32e2e9,{map:gaussian,transparent:true,depthWrite:false,blending:T.AdditiveBlending});
 const vidroTanque=new T.ShaderMaterial({
  uniforms:{tempo,night},transparent:true,depthWrite:false,side:T.DoubleSide,
  vertexShader:`varying vec3 norm,olho;varying vec2 tc;
   void main(){
    vec4 p=modelViewMatrix*vec4(position,1.);
    norm=normalMatrix*normal;olho=-p.xyz;tc=uv;
    gl_Position=projectionMatrix*p;
   }`,
  fragmentShader:`uniform float tempo,night;varying vec3 norm,olho;varying vec2 tc;
   void main(){
    float fr=1.-abs(dot(normalize(norm),normalize(olho)));
    float onda=sin(tc.x*56.+tempo+sin(tc.y*11.+tempo*.8)*.55);
    float luz=pow(max(onda,0.),24.);
    vec3 c=mix(vec3(.012,.184,.32),vec3(.049,.874,.92),tc.y);
    c+=luz*.38+fr*fr*.55;
    gl_FragColor=vec4(c,gl_FrontFacing?.085+.62*pow(fr,2.)+.12*luz:.81);
   }`
 });
 const aguaViva=new T.ShaderMaterial({
  side:T.DoubleSide,vertexColors:true,uniforms:{tempo},
  vertexShader:`uniform float tempo;varying vec3 tom;varying vec3 olho,n;
   void main(){
    vec3 p=position;
    float fase=tempo*2.+modelMatrix[3].z*8.;
    float fio=max(0.,-p.y);
    p.xz*=1.+.082*sin(fase);
    p.x+=fio*.19*sin(fase+p.y*3.);
    p.z+=fio*.11*sin(fase+p.y*5.);
    tom=color;vec4 mv=modelViewMatrix*vec4(p,1.);
    olho=-mv.xyz;n=normalMatrix*normal;
    gl_Position=projectionMatrix*mv;
   }`,
  fragmentShader:`varying vec3 tom,olho,n;
   void main(){
    float luz=1.-abs(dot(normalize(olho),normalize(n)));
    gl_FragColor=vec4(sqrt(tom)*(.69+.26*luz)+.34*luz*luz,1.);
   }`
 });
 const medusas=[];
 function aquario(z,rosa){
  const x=74.9,c=rosa?0xff78b8:0x56ffe3;
  bloquear(x,z,4.43,4.43);
  for(const y of [1.15,6.05]){
   disco(perto,azul,x,y,z,2.21,.62);
   disco(perto,claro,x,y+.13,z,2.27,.17);
   disco(perto,c,x,y-.09,z,2.24,.13,aceso);
   disco(perto,ouro,x,y+.233,z,2.23,.052);
  }
  const vidro=mesh(new T.CylinderGeometry(2.08,2.08,4.39,44,1,true),vidroTanque,x,3.6,z,perto,false);
  vidro.renderOrder=2;
  for(let i=0;i<4;i++){
   const a=i*PI/2+.8;
   bloco(perto,ouro,x+2.11*Math.cos(a),3.64,z+2.11*Math.sin(a),.11,4.67,.11);
  }
  for(let i=0;i<3;i++){
   const y=i===0?4.26:i===1?2.81:3.09;
   const g=group(miudezas,x-.68+(i===1?1.4:.06),y,z+Math.sin(i*2.28));
   g.scale.setScalar(i?.57:.91);medusas.push({g,y,fase:i+z});
   const campanula=new T.SphereGeometry(.88,25,13,0,TAU,0,1.72);
   anotar(g,aguaViva,campanula,c,0,0,0,1,.86,1);
   anotar(g,aguaViva,new T.TorusGeometry(.863,.046,5,32),claro,0,-.102,0,1,1,1,PI/2);
   for(let j=0;j<12;j++){
    const a=j*TAU/12,r=.22+.4*(j%3)*.46,pts=[];
    for(let l=0;l<=8;l++){
     pts.push(V(Math.cos(a)*r+.145*Math.sin(l+a),-.085-l*(.161+sorte()*.048),Math.sin(a)*r+.093*Math.cos(l)));
    }
    tentaculo(g,pts,j%4?c:claro);
   }
  }
  for(let j=0;j<17;j++){
   const a=sorte()*TAU;
   const tx=x+Math.sin(a)*1.35,tz=z+Math.cos(a)*1.35;
   anotar(miudezas,tinta,folha,j%2?0x256470:0x458799,tx,1.58,tz,.43,.14+sorte()*.19,.32);
   const c=j%3?0xff745f:0xffbb5a,h=.1+.61*sorte();
   for(let k=-1;k<=1;k++)anotar(miudezas,tinta,folha,c,tx+k*.135,1.71+h*.31,tz,.062,h*(k?.38:.61),.057,0,0,-k*.51);
  }
  tela(perto,mancha,x,.855,z,9,9,0,-PI/2);
 }
 function tentaculo(g,p,c){linha(g,aguaViva,c,p,.021,10)}
 aquario(-104.7,false);aquario(-79.3,true);

 // Superfícies paramétricas. O dorso, as nadadeiras e a cauda se deformam juntos no shader.
 function superficie(qtdU,qtdV,ponto){
  const geo=new T.BufferGeometry(),ps=[],idx=[];
  for(let i=0;i<=qtdU;i++)for(let j=0;j<=qtdV;j++){
   const p=ponto(i/qtdU,j/qtdV);
   ps.push(p.x,p.y,p.z);
   if(i<qtdU&&j<qtdV){
    const a=i*(qtdV+1)+j,b=a+qtdV+1;
    idx.push(a,b,a+1,a+1,b,b+1);
   }
  }
  geo.setAttribute('position',new T.Float32BufferAttribute(ps,3));
  geo.setIndex(idx);geo.computeVertexNormals();return geo;
 }
 const pele=new T.ShaderMaterial({
  side:T.DoubleSide,uniforms:{tempo,night,festa},
  vertexShader:`
   uniform float tempo;varying vec3 pos,olho,normalLocal;
   void main(){
    vec3 p=position;
    float onda=tempo*1.62-p.z*.38;
    float cauda=pow(smoothstep(-1.6,9.,p.z),1.74);
    p.y+=1.38*cauda*sin(onda);
    p.x+=.41*cauda*cos(onda*.74);
    p.y+=.43*cos(onda*.52)*smoothstep(1.7,4.9,abs(p.x));
    vec4 mv=modelViewMatrix*vec4(p,1.);
    pos=position;olho=-mv.xyz;normalLocal=normalMatrix*normal;
    gl_Position=projectionMatrix*mv;
   }`,
  fragmentShader:`
   uniform float tempo,night,festa;varying vec3 pos,olho,normalLocal;
   float ruido(vec2 p){return fract(sin(dot(p,vec2(21.7,71.51)))*14358.37);}
   void main(){
    vec3 p=pos;
    float u=p.z,v=p.y;
    vec3 N=normalize(normalLocal),V=normalize(olho);
    float borda=pow(1.-abs(dot(N,V)),2.);
    float brilho=abs(dot(N,normalize(vec3(-.23,1.,.4))));
    // Pregas ventrais, manchas no dorso e malha de luz em movimento.
    float faixa=-.53+.19*sin(u*.49)+.035*sin(u*4.);
    float ventre=(1.-smoothstep(faixa-.082,faixa+.04,v))*(1.-smoothstep(.36,3.6,u));
    float estria=cos((v-.059*u+.014*u*u)*43.+abs(p.x)*4.1);
    float pulso=.5+.5*cos(tempo*1.58-p.z*1.04+p.x*.4);
    float rede=sin(u*2.3+sin(v*5.+tempo))+sin(v*4.5+.58*sin(u*3.51+tempo));
    vec2 uv=vec2(u+v*.29,v+abs(p.x)*.57)*4.6;
    vec2 id=floor(uv);float r=ruido(id);
    float pinta=step(.59,r)*(1.-smoothstep(.044,.163,length(fract(uv)-vec2(.28+r*.37,.54))));
    vec3 cor=mix(vec3(.029,.139,.33),vec3(.006,.556,.695),.35+.61*brilho);
    cor*=.75+.23*sin(.49*u+.5)+.26*pulso;
    cor+=vec3(.13,.52,.54)*pow(max(0.,1.-abs(rede)*1.98),4.)*(.15+.54*pulso);
    cor+=vec3(.35,1.,.95)*pinta*(.54+.64*pulso);
    vec3 garganta=vec3(.49,.921,.877)*(.64+.23*brilho+.108*estria);
    cor=mix(cor,garganta,ventre);
    vec3 luz=mix(vec3(.155,.949,1.),vec3(1.,.62,.18),festa);
    float trilha=1.-smoothstep(.015,.063,abs(v-faixa-.24));
    cor+=luz*(trilha*(.46+.35*pulso)+borda*(.71+.21*night));
    gl_FragColor=vec4(cor,1.);
   }`
 });
 const jubarte=group(parque,72,8.16,-92);
 jubarte.name='Jubarte de luz';
 // Cada seção fornece a meia largura, a meia altura e a posição ao longo do corpo.
 const perfil=new T.CatmullRomCurve3([
  V(.04,.04,-8.66),V(.83,.49,-8.37),V(1.57,.98,-7.26),V(1.97,1.41,-5.41),
  V(2.11,1.83,-3.12),V(2,1.88,-1.33),V(1.84,1.68,.4),V(1.23,1.18,2.65),
  V(.58,.75,4.92),V(.288,.38,6.92),V(.035,.074,8.27)
 ]);
 const eixo=z=>.051*Math.max(0,z-1)+.28*Math.max(0,-z-5)/3;
 const corpo=superficie(62,34,(u,v)=>{
  const {x,y,z}=perfil.getPoint(u),a=TAU*v;
  return V(x*Math.sin(a),y*Math.cos(a)+eixo(z),z);
 });
 anotar(jubarte,pele,corpo,0xffffff);
 for(const s of [-1,1]){
  // Nadadeiras peitorais longas, com bordo de ataque ondulado.
  anotar(jubarte,pele,superficie(22,8,(u,v)=>{
   const a=v*TAU,w=Math.pow(Math.sin(PI*u),.61);
   return V(s*(1.52+u*3.42+.25*Math.sin(PI*u*1.1)),
    -.48-1.62*Math.sin(u*1.69)+.16*w*Math.sin(a)+.32*u*u,
    -3.39+3.85*u+.69*w*Math.cos(a)+.054*Math.sin(51*u));
  }),0xffffff);
  anotar(jubarte,pele,superficie(23,9,(u,v)=>{
   const w=Math.pow(Math.sin(u*PI),.67),a=v*TAU;
   return V(s*(3.34*u),.29+u*u*1.03+.164*w*Math.sin(a),7.44+1.65*u+.96*w*Math.cos(a));
  }),0xffffff);
  const boca=[];
  for(let i=0;i<=15;i++){
   const p=perfil.getPoint(i/15*.294),y=-.051-.31*i/15;
   boca.push(V(s*(p.x*.983+.022),y+eixo(p.z),p.z-.014));
  }
  linha(jubarte,tinta,0x082947,boca,.047,19);
  anotar(jubarte,aceso,new T.SphereGeometry(1,16,10),0x002441,s*1.963,.009,-5.46,.129,.211,.29);
  anotar(jubarte,aceso,folha,0xffce57,s*2.062,.025,-5.53,.066,.13,.169);
  anotar(jubarte,aceso,folha,0x083144,s*2.116,.036,-5.53,.043,.099,.105);
  anotar(jubarte,aceso,folha,0xffffff,s*2.138,.094,-5.589,.049,.047,.046);
 }
 anotar(jubarte,pele,superficie(12,7,(u,v)=>{
  const a=TAU*v;
  return V(.18*(1.-u)*Math.sin(a),.81+1.31*u,2.15+1.38*u+(1-u)*1.11*Math.cos(a));
 }),0xffffff);
 // A arraia dourada surge na última ativação e ondula as asas independentemente.
 const arraia=group(parque,64,5.15,-92);
 const asa=new T.ShaderMaterial({
  side:T.DoubleSide,uniforms:{tempo},
  vertexShader:`uniform float tempo;varying vec3 pos;
   void main(){
    vec3 p=position;pos=p;
    p.y+=1.45*sin(tempo*2.62-abs(p.z)*.77-p.x*.37)*pow(min(1.,abs(p.z)*.235),1.27);
    p.z+=.26*sin(tempo*1.73+p.x)*smoothstep(1.3,4.,p.x);
    gl_Position=projectionMatrix*modelViewMatrix*vec4(p,1.);
   }`,
  fragmentShader:`varying vec3 pos;uniform float tempo;
   void main(){
    float fase=cos(3.*pos.x+sin(tempo+pos.z*2.)+abs(pos.z)*2.);
    vec3 c=mix(vec3(.94,.29,.015),vec3(1.,.85,.24),.52+.45*fase);
    float pontos=length(fract(pos.xz*5.43)-.5);
    c+=.49*(1.-smoothstep(.06,.177,pontos))+.46*smoothstep(2.78,4.2,abs(pos.z));
    gl_FragColor=vec4(c,1.);
   }`
 });
 anotar(arraia,asa,superficie(46,12,(u,v)=>{
  const k=2*u-1,a=TAU*v,r=Math.pow(1.-Math.abs(k),.78);
  return V(-.38+1.77*r*Math.sin(a)+1.3*k*k,.36*r*r*Math.cos(a),k*4.14);
 }),0xffffff);
 linha(arraia,asa,0xffffff,[V(.43,.03,0),V(2.34,.14,.07),V(4.3,.5,.19)],.057);
 for(const s of [-1,1]){
  linha(arraia,asa,0xffffff,[V(-1.5,0,s*.41),V(-2.28,-.04,s*.45),V(-2.38,.21,s*.76)],.141);
  anotar(arraia,aceso,folha,azul,-1.51,.159,s*.598,.139,.117,.129);
 }
 juntar();

 // Um único cardume instanciado. Cada eixo longo fica tangente à órbita do peixe.
 const peixe=superficie(18,7,(u,v)=>{
  const a=v*TAU,k=Math.sin(PI*Math.min(1.,u*1.3)),cauda=Math.max(0,(u-.72)/.28);
  return V((1.-cauda)*k*.121*Math.cos(a),(.276*k+.236*cauda)*Math.sin(a),u*1.17-.55-cauda*.108*Math.cos(a)**2);
 });
 const escamas=new T.ShaderMaterial({
  side:T.DoubleSide,
  vertexShader:`varying vec3 pos,tom;
   void main(){
    pos=position;tom=sqrt(instanceColor);
    gl_Position=projectionMatrix*modelViewMatrix*instanceMatrix*vec4(position,1.);
   }`,
  fragmentShader:`varying vec3 pos,tom;
   void main(){
    float listras=smoothstep(.46,.56,sin(pos.z*32.+pos.y*2.))*step(-.29,pos.z)*step(pos.z,.21);
    vec3 c=mix(tom,vec3(.96,.959,.85),listras*.64)*(.96+.56*pos.y);
    float olho=length(pos.yz-vec2(.047,-.362));
    gl_FragColor=vec4(mix(vec3(.031,.074,.14),c,smoothstep(.047,.059,olho)),1.);
   }`
 });
 const cardume=new T.InstancedMesh(peixe,escamas,49);
 cardume.frustumCulled=false;perto.add(cardume);
 const peixinhos=[];
 for(let i=0;i<cardume.count;i++){
  const a=sorte()*TAU;
  peixinhos.push([a,4.52+sorte()*3.8,sorte()*1.1,.27+sorte()*.49]);
  cardume.setColorAt(i,new T.Color(i%6?i%4?0xffbd45:0xff746a:agua));
 }
 const brilhoPontual=(()=>{
  const geo=new T.BufferGeometry(),ps=[],cores=[],tamanhos=[];
  function por(x,y,z,c,r){
   ps.push(x,y,z);cor.set(c);cores.push(cor.r,cor.g,cor.b);tamanhos.push(r);
  }
  for(let j=0;j<38;j++){
   const a=PI*j/37;
   por(54.44+9*Math.sin(a),.904+13.54*Math.pow(Math.sin(a),.79),-92+12.05*Math.cos(a),agua,.84);
  }
  for(const p of [-104.7,-79.3]){
   for(let r=0;r<2;r++)por(74.9,2.4+r*1.6,p,p< -90?agua:0xfe81c7,5.42);
  }
  for(const z of [-126,-111,-101,-84,-73,-57])por(80.2,4.15,z,sol,3.84);
  for(let s of [-1,1])for(let j=0;j<12;j++)por(25+j*3.35,.86,-92+s*2.62,sol,1.13);
  const fixos=tamanhos.length;
  for(let i=0;i<475;i++){
   const a=sorte()*TAU,r=1.8+sorte()*6.5;
   por(Math.cos(a)*r,sorte()*8.16,Math.sin(a)*r*1.61,i%6?agua:sol,.05+.22*sorte());
  }
  geo.setAttribute('position',new T.Float32BufferAttribute(ps,3));
  geo.setAttribute('tint',new T.Float32BufferAttribute(cores,3));
  geo.setAttribute('size',new T.Float32BufferAttribute(tamanhos,1));
  geo.setAttribute('sobe',new T.Float32BufferAttribute(tamanhos.map((_,i)=>+(i>=fixos)),1));
  const material=new T.ShaderMaterial({
   uniforms:{tempo,night,festa,tela:{value:400}},blending:T.AdditiveBlending,transparent:true,depthWrite:false,
   vertexShader:`
    attribute float size,sobe;attribute vec3 tint;
    uniform float tempo,night,festa,tela;varying vec4 cor;
    void main(){
     vec3 p=position;float op=.32+.67*night;
     if(sobe>.5){
      p.y=mod(p.y+tempo*(.54+size*1.86),8.16);
      op=(.52+.39*sin(tempo*2.7+p.z))*sin(p.y*.385);
      p+=vec3(70.+.81*sin(tempo+p.y),2.55,-92.+.96*cos(tempo+p.x));
     }
     vec4 mv=modelViewMatrix*vec4(p,1.);
     gl_Position=projectionMatrix*mv;
     gl_PointSize=clamp(size*tela/max(.18,-mv.z),1.,158.);
     cor=vec4(mix(tint,vec3(1.,.67,.21),sobe*festa),op*(1.-smoothstep(49.,130.,-mv.z)));
    }`,
   fragmentShader:`varying vec4 cor;
    void main(){
     vec2 uv=gl_PointCoord-.5;
     float q=dot(uv,uv);
     gl_FragColor=vec4(cor.rgb,cor.a*(.42*exp(-q*19.)+.61*exp(-q*226.)));
    }`
  });
  const o=new T.Points(geo,material);o.frustumCulled=false;o.renderOrder=3;perto.add(o);return o;
 })();
 let anterior=null,ultimoCardume=-100;
 function atualizar(t,concluidos){
  const d2=(camera.position.x-67)**2+(camera.position.z+92)**2;
  parque.visible=d2<(eco?36000:100000);
  if(!parque.visible){anterior=null;return}
  const dt=anterior===null?.016:clamp(t-anterior,0,.1);anterior=t;
  perto.visible=d2<(eco?8200:18700);
  miudezas.visible=d2<(eco?3500:8100);
  const k=reduzir.matches?t*.28:t;
  tempo.value=k;
  festa.value=clamp(festa.value+dt*(concluidos>=3?.86:-1.31),0,1);
  const q=festa.value*festa.value*(3-2*festa.value);
  jubarte.position.set(72+.814*Math.sin(.315*k),8.15+.41*Math.sin(k*.83)+q*.69,-92+1.42*Math.cos(k*.4));
  jubarte.rotation.set(-.08+.054*Math.sin(.83*k),-.11+.17*Math.cos(.31*k),.142*Math.cos(.55*k));
  arraia.visible=q>.001;
  if(arraia.visible){
   arraia.scale.setScalar(q);
   arraia.position.set(65.61+2.21*Math.sin(k*.72),4.91+.51*Math.sin(k*.98),-92+2.74*Math.sin(k*.74));
   arraia.rotation.set(.18*Math.sin(.87*k),.22*Math.sin(.74*k),-.58);
  }
  mancha.opacity=noite?.68:.31;
  if(!perto.visible)return;
  brilhoPontual.material.uniforms.tela.value=renderer.domElement.height*camera.projectionMatrix.elements[5]*.5;
  if(miudezas.visible)for(const m of medusas){
   m.g.position.y=m.y+.128*Math.sin(k*1.74+m.fase);m.g.rotation.y=k*.51;
  }
  if(t>=ultimoCardume&&t-ultimoCardume<(eco?.067:.032))return;
  ultimoCardume=t;
  for(let i=0;i<peixinhos.length;i++){
   const [a,r,h,tamanho]=peixinhos[i],b=a+k*.416;
   pose.position.set(70.4+r*Math.sin(b)*.77,5.86+h+Math.sin(3*b)*.42,-92+r*Math.cos(b)*1.45);
   pose.rotation.set(-.1*Math.sin(b*3),Math.atan2(.77*Math.cos(b),-1.45*Math.sin(b))+PI+.164*Math.sin(a+8*k),0);
   pose.scale.setScalar(tamanho);pose.updateMatrix();
   cardume.setMatrixAt(i,pose.matrix);
  }
  cardume.instanceMatrix.needsUpdate=true;
 }
 parque.visible=false;
 return {atualizar,livre};
})();
