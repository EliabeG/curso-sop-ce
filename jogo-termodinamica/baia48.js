'use strict';
const baia48=(()=>{
 const {cos,sin,abs,min,max,PI}=Math,C=circuito48,agua=-.65;
 const cores=[0x1effdf,0xffab4f];
 let root,arena,festa,cenico,motos,farol,luzes;
 const basico=(c,m={})=>new T.MeshBasicMaterial({color:c,...m});
 const plano=(raiz,mat,x,y,z,w,h,rx=0)=>{
  const q=mesh(plane,mat,x,y,z,raiz,false);q.scale.set(w,h,1);q.rotation.x=rx;return q
 };
 function sinal(txt,cor,largo=512){
  const t=texture(largo,128,(c,w,h)=>{
   c.fillStyle='#041429';c.fillRect(0,0,w,h);
   c.fillStyle=cor;c.fillRect(0,0,w,7);c.fillRect(0,h-6,w,6);
   c.font='italic 900 78px Barlow, Arial, sans-serif';c.fillStyle='#fff';
   c.textAlign='center';c.textBaseline='middle';c.fillText(txt,w/2,61,w-18)
  });
  return basico(0xffffff,{map:t,side:T.DoubleSide})
 }
 function preparar(){
  arena=group(root);arena.name='Baía do Sol · pista reservada';
  const solido=matte(0x112338),estrutura=paint(0x3b4a54);
  const iluminada=cores.map(c=>basico(c)),branco=basico(0xe0fbff);
  const pranchas=['#3fffe8','#ffb059'].map((cor,i)=>basico(0xffffff,{map:texture(512,512,(c,w,h)=>{
   c.fillStyle='#0b1d30';c.fillRect(0,0,w,h);
   c.fillStyle='#214061';for(let j=0;j<32;j++)c.fillRect(0,j*16,w,2);
   c.lineWidth=31;c.strokeStyle=cor;
   for(let j=0;j<3;j++){c.beginPath();c.moveTo(137,260+j*88);c.lineTo(256,190+j*88);c.lineTo(375,260+j*88);c.stroke()}
   c.fillStyle=cor;
   for(const a of [16,462]){
    c.fillRect(a,0,34,512);c.fillStyle='#11314c';
    for(let y=8;y<512;y+=35)c.fillRect(a,y,34,6);
    c.fillStyle=cor
   }
   c.textAlign='center';c.font='italic 900 119px Barlow, sans-serif';c.fillStyle='#fff';
   c.fillText(i?'B':'A',256,140)
  })}));
  const luz=(c,o=.72)=>basico(c,{transparent:true,opacity:o,map:gaussian,depthWrite:false,blending:T.AdditiveBlending});
  const neon=cores.map(c=>luz(c)),ref=cores.map(c=>luz(c,.35));
  const a=Math.atan(C.altura/C.comprimento),tamanho=Math.hypot(C.altura,C.comprimento);
  const eixos=[];
  for(const [i,s] of C.marcas.entries()){
   const pos=C.ponto(s),g=group(arena,pos.x,agua,pos.z);g.rotation.y=-pos.a;
   const cab=sinal('0'+(i+1),'#ff7759',224);
   for(const j of [0,1]){
    const dir=j?1:-1,u=group(g,C.centro*dir,0,0);
    box(u,solido,0,C.altura/2-.21,C.comprimento/2,C.largura,.38,tamanho,a);
    plano(u,pranchas[j],0,C.altura/2+.021,C.comprimento/2,C.largura,tamanho,-PI/2+a);
    for(const k of [-1,1]){
     box(u,iluminada[j],k*(C.largura/2-.1),C.altura/2+.015,C.comprimento/2,.11,.1,tamanho,a);
     box(u,estrutura,k*(C.largura/2-.1),.54,1.4,.24,1.04,2.68);
    }
    const x=dir*3.7;
    box(u,solido,x,1.73,0,.46,4.4,.6);
    box(u,iluminada[j],x,2.3,.316,.24,3.2,.08);
    plano(u,cab,x,4.22,.34,1.85,1.05);
    plano(u,neon[j],x,3.54,.43,2,4);plano(u,ref[j],x,.055,4,4.4,11,-PI/2);
    for(const h of [0,1,2])box(u,branco,dir*3.33,.22+h*.11,4.2-h,.24,.22,.8,a)
   }
   eixos.push(g)
  }
  const buoys=[],faixas=[],leds=[];
  function boia(s,d,cor,alta){
   const p=C.ponto(s,d),b=new T.Object3D(),y=agua;
   b.position.set(p.x,y+.045,p.z);b.scale.set(.45,.88,.45);b.updateMatrix();buoys.push([b.matrix.clone(),cor]);
   b.position.y=y+.27;b.scale.set(.465,.115,.465);b.updateMatrix();faixas.push([b.matrix.clone(),0xf1fcff]);
   if(alta){
    b.scale.set(.13,1.8,.13);b.position.y=y+1.21;b.updateMatrix();leds.push([b.matrix.clone(),cor]);
    b.scale.set(.163,.22,.163);b.position.y=y+2.23;b.updateMatrix();leds.push([b.matrix.clone(),0xf4feff])
   }
  }
  for(let i=0;i<=76;i++){
   const s=i/76*C.fim;
   for(const k of [-1,1])boia(s,k*13.25,k<0?cores[0]:cores[1],i%3===0||s>C.curva&&s<C.volta)
  }
  const lote=(geo,mat,arr)=>{
   const obj=new T.InstancedMesh(geo,mat,arr.length);
   for(const [i,[m,c]] of arr.entries()){obj.setMatrixAt(i,m);obj.setColorAt(i,new T.Color(c))}
   arena.add(obj)
  };
  lote(new T.CylinderGeometry(.88,1.13,1,10),matte(0xffffff),buoys);
  lote(cyl,basico(0xffffff),faixas.concat(leds));
  const fim=C.ponto(C.fim),alvo=group(arena,fim.x,agua,fim.z);
  plano(alvo,sinal('ARRAIA   /   CHEGADA','#ff744b',1152),0,5.12,.61,16.7,1.88);
  for(const k of [-1,1]){
   box(alvo,solido,13.45*k,2.6,0,1.2,6.4,1.2);box(alvo,iluminada[k<0?0:1],13.45*k,3,.65,.65,6.2,.1);
   box(alvo,branco,10.85*k,4.86,0,5.15,.16,.62);box(alvo,branco,10.85*k,5.35,0,5.15,.16,.62)
  }
  for(let i=0;i<6;i++){
   const s=C.curva+(i+.5)*PI*20/6,p=C.ponto(s,-13.6),q=group(arena,p.x,agua,p.z);
   q.rotation.y=-p.a+PI/2;
   plano(q,sinal('› › ›','#ff8b4f',300),0,2.37,0,3.8,1.58);
  }
  arena.userData.tramos=eixos
 }
 // Faixa de espuma ancorada na baía. As amostras antigas ficam por onde o casco passou.
 function esteira(i){
  const N=i?36:62,M=i?146:480,VV=new T.BufferGeometry(),P=new Float32Array(N*6),U=[],I=[];
  for(let k=0;k<N;k++){
   U.push(-1,k/(N-1),1,k/(N-1));const d=k*2;
   if(k)I.push(d-2,d-1,d,d,d-1,d+1)
  }
  VV.setAttribute('position',new T.BufferAttribute(P,3).setUsage(T.DynamicDrawUsage));
  VV.setAttribute('uv',new T.Float32BufferAttribute(U,2));VV.setIndex(I);
  const obj=mesh(VV,new T.ShaderMaterial({transparent:true,depthWrite:false,side:T.DoubleSide,
   uniforms:{agora:{value:0},nitro:{value:0},mostrar:{value:0},escuro:{value:0}},
   vertexShader:'varying vec2 st;varying vec2 xz;void main(){st=uv;xz=position.xz;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
   fragmentShader:`
    varying vec2 st,xz;uniform float agora,nitro,mostrar,escuro;
    float n(vec2 p){vec2 f=fract(p);f=f*f*(3.-2.*f);vec2 k=floor(p);
     vec4 a=fract(sin(dot(k,vec2(71.3,137.1))+vec4(0.,71.3,137.1,208.4))*5647.88);
     return mix(mix(a.x,a.y,f.x),mix(a.z,a.w,f.x),f.y);}
    void main(){
     float e=abs(st.x),v=st.y;
     vec2 uv=mat2(.81,.58,-.58,.81)*xz;
     vec2 fluido=uv+.33*vec2(n(uv*2.8+agora*.7),n(uv*3.2-agora*.65));
     float g=n(fluido*4.3+agora*.63)*.39+n(uv*12.-agora*.84)*.34+n(fluido*1.6-agora*.26)*.32+n(fluido*26.)*.12;
     float borde=exp(-58.*pow(abs(e-.72+.19*(g-.5)),2.));
     float espuma=smoothstep(.32,.84,g+.24*borde-.22*v);
     float cola=(1.-smoothstep(.64,1.,e))*(1.-v);
     float a=(.33*cola+espuma*cola*.93+.53*borde*espuma*(1.-v))*mostrar;
     vec3 color=mix(vec3(.38,.79,.87),vec3(1.),espuma)*(1.-escuro*.32);
     color=mix(color,vec3(.2,1.,.97),nitro*exp(-v*5.)*.65);
     gl_FragColor=vec4(color,min(.95,a));
    }`}),0,0,0,root,false);
  obj.frustumCulled=false;obj.renderOrder=3;
  const pts=new T.BufferGeometry(),q=new Float32Array(M*3),opa=new Float32Array(M);
  pts.setAttribute('position',new T.BufferAttribute(q,3));pts.setAttribute('brilho',new T.BufferAttribute(opa,1));
  const spray=new T.Points(pts,new T.ShaderMaterial({transparent:true,depthWrite:false,
   uniforms:{escala:{value:1}},
   vertexShader:`attribute float brilho;varying float a;uniform float escala;
    void main(){vec4 p=modelViewMatrix*vec4(position,1.);gl_Position=projectionMatrix*p;
     a=brilho;gl_PointSize=clamp(escala*(.016+.056*brilho)/max(.04,-p.z),1.,19.);}`,
   fragmentShader:`varying float a;void main(){float b=1.-smoothstep(.03,.5,length(gl_PointCoord-.5));gl_FragColor=vec4(.77,.96,1.,b*a*.85);}`}));
  spray.frustumCulled=false;spray.renderOrder=4;root.add(spray);
  const sombra=plano(root,basico(0x061523,{map:gaussian,depthWrite:false,transparent:true}),0,agua+.027,0,3.6,7,-PI/2);
  let serial=137+i*43,elapsed=0,emit=0,fila=[],c=0;
  function sorte(){serial=Math.imul(1664525,serial)+1013904223>>>0;return serial/4294967296}
  const gotas=Array.from({length:M},()=>({vida:0}));
  function reset(){elapsed=emit=c=0;fila.length=0;opa.fill(0);gotas.forEach(h=>h.vida=0);obj.visible=spray.visible=sombra.visible=false}
  function mover(dt,t,p){
   const {x,z,yaw,v,h}=p,sy=sin(yaw),cy=cos(yaw),vel=min(1,abs(v)/15);
   const muito=p.espuma>0?p.espuma*2:0;
   sombra.visible=true;sombra.position.set(x,agua+.032,z);sombra.rotation.set(-PI/2,yaw,0,'YXZ');sombra.material.opacity=max(.14,.9-h*.23);
   const a={x:x+sy*1.3,z:z+cy*1.3,sy,cy,forca:h>.23||v<.7?0:vel};
   if(fila.length&&Math.hypot(a.x-fila[0].x,a.z-fila[0].z)>4)reset();
   if(!fila.length)for(let k=0;k<N;k++)fila.push({...a,forca:0});
   elapsed+=dt;
   if(elapsed>.028){fila.pop();fila.unshift(a);elapsed%=.028}
   let mover=0;
   for(let k=0;k<N;k++){
    const e=k===0?a:fila[k],w=(.88+k*.114)*e.forca;
    mover=max(mover,e.forca);
    for(let j=0;j<2;j++){
     const d=(k*2+j)*3,l=j?w:-w;
     P[d]=e.x+l*e.cy;P[d+1]=agua+.045+.012*sin(k*.65);P[d+2]=e.z-l*e.sy
    }
   }
   obj.visible=mover>.03;VV.attributes.position.needsUpdate=true;
   const u=obj.material.uniforms;u.agora.value=t;u.escuro.value=+noite;u.nitro.value=+p.boost;u.mostrar.value=mover;
   emit+=h<.25?(vel+2*muito)*dt*(i?285:935):0;
   while(emit>=1){
    const g=gotas[c++%M],lado=sorte()>.5?1:-1,r=sorte(),horiz=(2+r*4+5*muito)*lado;
    const tras=.15+sorte()*1.45;
    Object.assign(g,{vida:1,x:x+sy*tras+cy*lado*.52,y:agua+.1,z:z+cy*tras-sy*lado*.52,
     vx:cy*horiz-sy*v*.45,vz:-sy*horiz-cy*v*.45,vy:(.55+sorte()*2.84)*vel+3*muito});emit--
   }
   for(let j=0;j<M;j++){
    const g=gotas[j];if(!g.vida){opa[j]=0;continue}
    g.x+=g.vx*dt;g.z+=g.vz*dt;g.y+=g.vy*dt-4.905*dt*dt;g.vy-=dt*9.81;g.vida=g.y<agua?0:max(0,g.vida-dt*1.38);
    q[3*j]=g.x;q[3*j+1]=g.y;q[3*j+2]=g.z;opa[j]=g.vida
   }
   spray.visible=true;spray.material.uniforms.escala.value=renderer.domElement.height;
   pts.attributes.position.needsUpdate=pts.attributes.brilho.needsUpdate=true
  }
  return {mover,reset}
 }
 function construir(){
  if(root){root.visible=true;return}
  root=group();root.name='Arraia 48 · corrida e marina';
  preparar();festa=festa48.criar();root.add(festa.raiz);
  motos=Array.from({length:3},(_,i)=>{
   const m=arraia48.criar(i);root.add(m.raiz);
   return {...m,esteira:esteira(i)}
  });
  farol=new T.PointLight(0xffecc8,1,15,2);root.add(farol);
  luzes=new T.PointLight(0x44e6ff,1,9,2);root.add(luzes)
 }
 function limpar(){
  for(const m of motos)m.esteira.reset();
  baiaEspelho.fim()
 }
 function ocultar(){limpar();root.visible=false}
 function casco(i,dt,t,x,z,yaw,v,leme,h,pitch,roll,boost,espuma,truque=0){
  const m=motos[i],balanco=movimentoSuave.matches?.18:1;
  const fase=t*3.1-z*.93+x*.42,mar=(.045*sin(fase)+.017*sin(1.5*t+x*.8+z*.5))*balanco;
  m.raiz.visible=true;
  m.raiz.position.set(x,agua+.018+mar+.067*min(1,abs(v)/18)+h,z);
  m.raiz.rotation.set(pitch+.038*cos(fase)*balanco+.04*min(1,abs(v)/11),
   yaw+truque*.94,roll+truque*.71+.036*sin(t*2.1+x)*balanco,'YXZ');
  m.animar(dt,t,v,leme,min(1,h),boost,noite);
  m.esteira.mover(dt,t,{x,z,yaw,v,h,boost,espuma});
  if(!i){
   farol.position.set(x+2.4,agua+3.3,z+1.1);farol.intensity=noite?53:19;
   luzes.position.set(x-1.72,agua+1.85,z-1.56);luzes.intensity=noite?19:5
  }
 }
 function ver(f,dt){
  const t=f.tempo,baixo=movimentoSuave.matches,retrato=innerWidth<720&&innerHeight>=innerWidth;
  const show=['capa','manual','festa','resultado'].includes(f.fase),livre=f.fase==='livre',p=f.p;
  const naAgua=!(show||livre);
  arena.visible=naAgua;
  if(naAgua)arena.userData.tramos.forEach((g,i)=>g.visible=C.marcas[i]-p.s<155&&C.marcas[i]-p.s> -20);
  motos[1].raiz.visible=motos[2].raiz.visible=naAgua;
  const b=baixo?0:1;
  let lente;
  if(camera.view?.enabled)camera.clearViewOffset();
  camera.up.set(0,1,0);camera.zoom=1;
  if(show){
   const a=baixo?0:sin(.29*t)*.14,conquista=f.fase==='festa';
   const x=100,z=-52;
   casco(0,dt,t,x,z,f.vista?1.8:-.08,0,0,0,0,0,false,0);
   const r=conquista?10.7:retrato?6.65:5.35;
   const ang=.91+a;
   camera.position.set(x+r*sin(ang),conquista?2.05:retrato?.82:.74,z+r*cos(ang));
   lente=conquista?65:retrato?74:59;
   camera.lookAt(x-16*sin(ang),conquista?5.8:retrato?.85:2.4,z-16*cos(ang));
   if(!conquista){
    const cx=retrato?.5:.5+min(.249,225/innerWidth),cy=retrato?.32:.54;
    camera.setViewOffset(innerWidth,innerHeight,(.5-cx)*innerWidth,(.5-cy)*innerHeight,innerWidth,innerHeight)
   }
  }else{
   let x,z,yaw,a,v,h;
   if(livre){
    const q=f.barco;({x,z,yaw,v}=q);h=0;a=-yaw;
    casco(0,dt,t,x,z,yaw,v,-q.steer,0,0,.44*q.steer,false,0)
   }else{
    const m=C.pos(p);({x,z,a}=m);yaw=m.direcao;v=p.v;h=p.altura;
    casco(0,dt,t,x,z,yaw,v,p.leme,h,p.angulo,m.rolar,p.boost>.1,p.espuma,p.truque||0);
    for(let i=0;i<2;i++){
     const s=p.rivais[i],k=C.ponto(s,(i?1:-1)*10.65);
     const curva=s>C.curva&&s<C.volta;
     casco(1+i,dt,t,k.x,k.z,-k.a,p.vel[i]*(curva?(i?.47:1.53):1),curva?.5:0,0,0,curva?-.41:0,false,0)
    }
   }
   const w=f.vista?9.8:retrato?8.3:6.25,subida=f.vista?4.95:retrato?3.37:2.34;
   const giro=livre?0:b*clamp(p.dx/22,-.26,.26);
   camera.position.set(x-w*sin(a+giro*.56),agua+subida+h*.6,z+w*cos(a+giro*.56));
   const objetivo=livre?{x:x+6*sin(a),z:z-6*cos(a)}:C.ponto(p.s+6,p.d*.57);
   camera.lookAt(objetivo.x,agua+(f.vista?.26:.76)+h*.52,objetivo.z);
   if(!livre)camera.rotateZ(b*(.028*p.leme+(p.s>C.curva&&p.s<C.volta?.045:0)));
   lente=(retrato?71:55)+(f.vista?0:min(7,abs(v)*.21))+(livre?0:b*min(4,p.boost*3))
  }
  camera.fov=lente;camera.updateProjectionMatrix();camera.updateMatrixWorld();
  festa.raiz.visible=noite&&(show||livre);
  if(festa.raiz.visible)festa.animar(dt,t,camera,baixo);
  const mundo=f.inicio+t;
  atualizarMundo(mundo);tempoOrla.atualizar(dt,mundo);
  baiaEspelho.desenhar(mundo);opticaOrla.render()
 }
 function orla(){
  const g=group(scene,19.19,.18,-57);g.rotation.y=-PI/2;g.name='Arraia 48 · inscrições do calçadão';
  const base=paint(0x152335),luz=basico(0x72ffeb);
  const t=texture(1024,632,(c,w,h)=>{
   c.fillStyle=grad(c,h,['#031627','#003653','#087d87']);c.fillRect(0,0,w,h);
   c.save();c.translate(798,245);c.fillStyle='#ff9661';c.beginPath();c.arc(0,0,212,0,Math.PI*2);c.fill();c.restore();
   for(let i=0;i<6;i++){
    c.fillStyle=i%2?'#02596b':'#10394d';c.beginPath();c.moveTo(0,444+17*i);c.lineTo(1024,210+35*i);c.lineTo(1024,632);c.lineTo(0,632);c.fill()
   }
   c.fillStyle='#e2fff9';c.font='italic 900 182px Barlow, sans-serif';c.fillText('ARRAIA',44,263,665);
   c.fillStyle='#091f39';c.font='italic 900 190px Barlow, sans-serif';c.fillText('48',698,263,245);
   c.fillStyle='#a6fff3';c.font='bold 43px Barlow, sans-serif';c.fillText('B A Í A   D O   S O L',54,86);
   c.fillStyle='#fff';c.font='bold 65px Barlow, sans-serif';c.fillText('MOTO AQUÁTICA',58,356);
   c.fillStyle='#07192a';c.fillRect(0,492,w,140);
   c.fillStyle='#ffb481';c.font='italic 900 72px Barlow, sans-serif';c.fillText('INSCRIÇÕES   AQUI',63,587);
   c.fillStyle='#66ffe8';c.fillText('›››',790,587)
  });
  box(g,base,0,2.04,0,3.58,2.26,.24);
  plano(g,basico(0xffffff,{map:t}),0,2.04,.126,3.43,2.12);
  const atras=plano(g,basico(0xffffff,{map:t}),0,2.04,-.126,3.43,2.12);atras.rotation.y=PI;
  for(const k of [-1,1]){
   box(g,base,k*1.48,.68,0,.16,1.38,.26);
   box(g,base,k*1.48,.05,0,.52,.11,.52);
   box(g,luz,k*1.75,2.04,.135,.043,2.16,.053);
   box(g,luz,k*1.48,.75,0,.19,.095,.29)
  }
  box(g,luz,0,3.2,0,3.84,.059,.28);
  plano(g,basico(0x31dcc5,{map:gaussian,transparent:true,opacity:.33,depthWrite:false,blending:T.AdditiveBlending}),0,.023,1.21,4,3.8,-PI/2);
 }
 return {orla,construir,limpar,ocultar,ver,get raiz(){return root}}
})();
