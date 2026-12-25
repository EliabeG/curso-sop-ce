'use strict';
// O trecho fechado é montado sobre o asfalto de Costa Clara. O passeio usa a mesma malha viária.
const cena53=(()=>{
 const v=volta53,rosa=0xff286c,lima=0xd3fb39,turq=0x36f8d0;
 let raiz,curso,pessoa,artista,contato,faixas=[],rampas=[],bandeiras,brilhos,cauda,luz;
 function painel(txt,bg,fg,larg=1024,alt=128){
  const mapa=texture(larg,alt,(c,w,h)=>{
   c.fillStyle=bg;c.fillRect(0,0,w,h);c.fillStyle=fg;
   c.font='italic 1000 '+h*.76+'px Arial';c.textBaseline='middle';c.textAlign='center';
   c.fillText(txt,w/2,h*.54,w*.96)
  });
  mapa.wrapT=mapa.wrapS=T.ClampToEdgeWrapping;
  return flat(0xffffff,{map:mapa})
 }
 function placa(g,m,x,y,z,w,h,ang=0){
  const obj=mesh(plane,m,x,y,z,g,false);obj.scale.set(w,h,1);obj.rotation.y=ang;return obj
 }
 function texturaRampa(){
  return texture(768,768,(c,w,h)=>{
   c.fillStyle='#101c34';c.fillRect(0,0,w,h);
   for(let x=0;x<w;x+=48){
    c.fillStyle=x%96?'#1d2745':'#202e4a';c.fillRect(x,0,47,h);
    for(const y of [68,311,552,720]){c.fillStyle='#a7a9a6';c.beginPath();c.arc(x+23,y,3,0,TAU);c.fill()}
   }
   for(let i of [0,1]){
    const x=i?w-100:0;
    c.fillStyle='#ff3779';c.fillRect(x,0,100,h);
    c.fillStyle='#153044';c.fillRect(x+12,0,76,h);
    for(let j=-1;j<13;j++){
     const y=j*64;
     c.fillStyle=j%2?'#ff5486':'#ff2570';
     c.beginPath();c.moveTo(x+12,y);c.lineTo(x+88,y+20);c.lineTo(x+88,y+62);c.lineTo(x+12,y+42);c.fill()
    }
   }
   for(let i=0;i<3;i++){
    const y=128+i*139;
    c.fillStyle=i===0?'#fffce4':'#d2fb37';
    c.beginPath();c.moveTo(137,y+117);c.lineTo(w/2,y);c.lineTo(w-137,y+117);
    c.lineTo(w-137,y+196);c.lineTo(w/2,y+79);c.lineTo(137,y+196);c.fill()
   }
   c.font='italic 1000 66px Arial';c.fillStyle='#f5f1ec';c.textAlign='center';c.fillText('COSTA   /   85',w/2,713);
   c.fillStyle='#f0ff62';c.fillRect(0,0,w,23)
  })
 }
 function instalar(){
  if(raiz){raiz.visible=true;return}
  raiz=group();raiz.name='Skate de Rua';curso=group(raiz);artista=group(raiz);
  pessoa=atleta53.criar();artista.add(pessoa.raiz);
  contato=shadow(raiz,0,0,.87,2,.049);contato.material=shade.clone();
  luz=new T.HemisphereLight(0xfff3ce,0xf4c6fc,.52);raiz.add(luz);
  const rosaVivo=flat(rosa),limaVivo=flat(lima),carvao=matte(0x141b2d),metal=paint(0x919fb0);
  const chao=flat(0xffffff,{map:texturaRampa(),side:T.DoubleSide});
  const piso=new T.PlaneGeometry(4.6,5,1,20),a=piso.attributes.position;
  for(let i=0;i<a.count;i++){
   const z=2.5-a.getY(i);a.setXYZ(i,a.getX(i),.043+.39*(1-z/5)**2,z)
  }
  a.needsUpdate=true;piso.computeVertexNormals();
  const faces=new T.Shape();faces.moveTo(0,0);faces.lineTo(0,.43);
  for(let i=0;i<=20;i++)faces.lineTo(i/4,.04+.39*(1-i/20)**2);
  const lado=new T.ShapeGeometry(faces);carvao.side=T.DoubleSide;
  const estadio=group(curso);
  const marca=painel('ORLA    /    SKATE','#0b1428','#f7f3ea');
  const meta=painel('▰   CHEGADA   ▰','#dbff39','#0c1730');
  const faixa=painel('SKATE 85','#ff3575','#ffffff',512,144);
  for(let j=0;j<4;j++){
   const g=group(curso),m=group(g),h=group(g);
   mesh(piso,chao,0,0,0,g,false);
   box(m,carvao,0,.206,0,4.6,.411,.08);
   box(m,metal,0,.434,0,4.7,.04,.082);
   for(const s of [-1,1]){
    mesh(lado,carvao,2.3*s,0,0,g).rotation.y=-PI/2;
    box(m,carvao,2.58*s,.071,0,.48,.14,.7);
    box(m,carvao,2.58*s,.85,0,.124,1.62,.124);
    box(m,limaVivo,2.58*s,1.55,0,.15,.75,.15);
    box(m,rosaVivo,2.58*s,.67,0,.145,.82,.145);
    for(let k=0;k<5;k++)box(h,limaVivo,s*2.23,.034,6+1.77*k,.11,.01,1.12);
   }
   soldar(m,true);soldar(h,true);rampas.push({g,h,m});
   for(const s of [-1,1]){
    const x=8.93*s,z=-[33,69,131,167][j];
    box(estadio,carvao,x,.13,z,.74,.26,.85);box(estadio,metal,x,2.48,z,.091,4.96,.091);
    box(estadio,rosaVivo,x,4.87,z,.138,.33,.138);
    box(estadio,carvao,x,.75,z-5,.4,1.5,9.93);
    placa(curso,marca,x-.213*s,.79,z-5,9.89,1.32,-PI/2*s);
    for(const angulo of [0,PI]){
     const bandeira=placa(curso,j%2?marca:faixa,x-s*.61,3.26,z,2.91,1.11,angulo);
     bandeira.rotation.z=PI/2
    }
   }
  }
  bandeiras=group(curso,0,0,-199.5);
  const final=group(bandeiras);
  for(const s of [-1,1]){
   box(final,carvao,s*8.83,2.4,0,.76,4.8,.94);
   box(final,rosaVivo,s*8.83,2.45,.5,.31,4.83,.114);
   for(let k=0;k<19;k++)box(final,k%2===0?carvao:limaVivo,s*(k+.5)*.45,.036,0,.444,.018,.76);
  }
  box(final,carvao,0,5.17,0,18.44,1.37,.96);
  placa(bandeiras,meta,0,5.17,.5,13.4,1.2);
  soldar(final,true);soldar(estadio,true);
  const cor=new T.Color(),peca=new T.BoxGeometry(.048,.021,.245),p=new T.InstancedMesh(peca,flat(0xffffff),72);
  p.frustumCulled=false;raiz.add(p);
  for(let i=0;i<72;i++)p.setColorAt(i,cor.set([rosa,lima,0xffffff,turq][i%4]));
  brilhos=p;
  for(const s of [-1,1]){
   const geom=new T.BufferGeometry(),n=24,attr=new T.BufferAttribute(new Float32Array(n*6),3),ix=[];
   for(let k=0;k<n-1;k++){let a=2*k;ix.push(a,a+1,a+2,a+1,a+2,a+3)}
   geom.setAttribute('position',attr);geom.setIndex(ix);
   const m=mesh(geom,flat(s>0?turq:rosa,{transparent:true,opacity:.79,side:T.DoubleSide,depthWrite:false}),0,0,0,raiz,false);
   m.frustumCulled=false;faixas.push({m,s,attr,n,p:[]})
  }
 }
 function preparar(i,d){
  instalar();curso.visible=!d.livre;
  pessoa.estilo(i);cauda=null;for(const f of faixas)f.p.length=0;
  if(d.livre)return;
  const p=v.pos(d.i,0);curso.position.set(p.x,0,p.z);curso.rotation.y=p.yaw;
  d.rampas.forEach((a,j)=>rampas[j].g.position.set(a.l,0,-a.s))
 }
 function festa(d,t){
  cauda={x:d.x,y:d.h,z:d.z,t}
 }
 const obj=new T.Object3D();
 function efeito(f,p,dir,voando,suave){
  const d=f.d,t=f.t,delta=cauda?t-cauda.t:2;
  brilhos.visible=!suave&&delta<.97&&!eco;
  if(brilhos.visible){
   for(let i=0;i<72;i++){
    const a=i*2.4,r=delta*(2+4.3*Math.sin(i*2.12)),k=(i%9)/8;
    obj.position.set(cauda.x+Math.cos(a)*r,Math.max(.065,cauda.y+.19+delta*(2+5*k-6*delta)),cauda.z+Math.sin(a)*r);
    obj.rotation.set(i+delta*12,i*2,delta*7);obj.scale.setScalar(Math.min(1,4*(.97-delta)));
    obj.updateMatrix();brilhos.setMatrixAt(i,obj.matrix)
   }
   brilhos.instanceMatrix.needsUpdate=true
  }
  for(const a of faixas){
   a.m.visible=voando&&!suave&&!eco&&!f.pausa;
   if(!a.m.visible){a.p.length=0;continue}
   const centro=V(p.x+dir.x*a.s*.14,p.y+.11,p.z+dir.z*a.s*.14);
   if(!a.p.length||a.p[0].distanceToSquared(centro)>.027)a.p.unshift(centro);
   if(a.p.length>a.n)a.p.pop();
   for(let i=0;i<a.n;i++){
    const o=a.p[Math.min(i,a.p.length-1)],y=.026*(1-i/a.n);
    a.attr.setXYZ(i*2,o.x,o.y-y,o.z);a.attr.setXYZ(i*2+1,o.x,o.y+y,o.z)
   }
   a.attr.needsUpdate=true
  }
 }
 function render(f,dt){
  const d=f.d,t=f.t,m=f.modo,ar=d.ar>=0,reduz=movimentoSuave.matches;
  const vitrine=!['pista','livre','chegou','replay'].includes(m);
  const largura=innerWidth,altura=innerHeight,est=largura/altura<1.04;
  const pos=V(d.x,.049+d.h,d.z),olho=V(),mira=V(),lat=V(Math.cos(d.yaw),0,-Math.sin(d.yaw));
  let cx=largura/2,cy=altura*.49;
  curso.visible=!d.livre&&m!=='capa';
  luz.intensity=noite?1.47:.34;
  camera.zoom=1;camera.near=.059;
  if(vitrine){
   const inicio=m==='capa';
   const ang=reduz?0:Math.sin(t*.48)*.15;
   if(inicio){pos.set(3.6,1.16,154.6);artista.rotation.set(.075,3.93+ang,.11,'YXZ')}
   else{
    const v2=v.pos(d.i,205,1.3);
    pos.set(v2.x,.048,v2.z);artista.rotation.set(0,d.yaw+3.66+ang,0,'YXZ')
   }
   pessoa.atualizar(t,inicio?11:0,inicio?.24:0,inicio?.51:-1,inicio?3:0,false,0,reduz);
   const painel=$('sk53Vista').getBoundingClientRect(),a=(inicio?-.28:d.yaw+.17)+ang;
   cx=painel.left+painel.width*.52;cy=painel.top+painel.height*.51;
   olho.copy(pos).add(V(Math.sin(a)*3.3,inicio?-.36:.84,Math.cos(a)*3.3));
   mira.copy(pos);mira.y+=inicio?.535:.92;
   const px=Math.min(painel.width/(inicio?2.28:2.29),painel.height/(inicio?1.92:2.3))*olho.distanceTo(mira);
   camera.fov=360/PI*Math.atan(altura/(2*Math.max(1,px)))
  }else{
   artista.rotation.set(d.tilt,d.yaw+(d.livre?0:-d.lat*.034),0,'YXZ');
   pessoa.atualizar(t,d.v,d.dir,d.ar,d.truque,d.freio,d.pouso,reduz);
   const angulo=d.yaw+f.az;
   const base=est?5.55:4.6;
   const raio=f.cam===1?base*1.4:f.cam===2?base*.94:base;
   const lateral=f.cam===2?1.11:0;
   const h=f.cam===1?4.3:f.cam===2?1.18:2.04;
   let az=angulo+lateral;
   if(!reduz&&f.cam!==1)az+=f.orbita*.72;
   olho.set(pos.x+Math.sin(az)*raio,h+d.h*.33,pos.z+Math.cos(az)*raio);
   // Limita a câmera do passeio ao corredor, inclusive nas esquinas.
   if(d.livre)for(let a=.98;a>.05&&!v.pista(olho.x,olho.z);a-=.06){
    olho.x=pos.x+Math.sin(az)*raio*a;olho.z=pos.z+Math.cos(az)*raio*a;olho.y=h+(1-a)*2.6+d.h*.33
   }
   mira.copy(pos);mira.y=1.39+.48*d.h-(f.cam===1?.34:0);
   if(f.cam!==2){
    const ver=(2.15-f.orbita*1.3)*(d.livre?clamp(3*Math.hypot(olho.x-pos.x,olho.z-pos.z)/raio-2,0,1):1);
    mira.x-=Math.sin(angulo)*ver;mira.z-=Math.cos(angulo)*ver
   }
   cy=altura*(est?.457:.465);
   camera.fov=(est?66:52)+(reduz?0:Math.abs(d.v)*.32-f.orbita*6);
   if(est&&d.livre&&f.cam===2)camera.fov+=10;
   if(m==='replay'){
    const a=f.replay,ang=d.yaw+2.48+a.angulo+(reduz?0:(a.cursor-.5)*2.18);
    const dist=(est?3.84:3.11)*a.distancia;
    olho.set(pos.x+Math.sin(ang)*dist,.79+pos.y*.23+a.alto,pos.z+Math.cos(ang)*dist);
    olho.y=Math.max(.15,olho.y);
    mira.copy(pos);mira.y+=ar?.69:.87;
    cy=altura*(est?.43:.403);camera.fov=est?55:46
   }
  }
  artista.position.copy(pos);
  contato.position.set(pos.x,.048,pos.z);contato.rotation.set(-PI/2,d.yaw,0,'YXZ');
  contato.material.opacity=.82-.41*d.h;
  camera.setViewOffset(largura,altura,largura*.5-cx,altura*.5-cy,largura,altura);
  camera.position.copy(olho);camera.lookAt(mira);if(!reduz&&!vitrine)camera.rotateZ(-d.dir*.031);
  camera.updateProjectionMatrix();camera.updateMatrixWorld();
  if(!d.livre){
   rampas.forEach(({h,m:estrutura,g},j)=>{
    h.visible=d.alvo===j&&d.s<d.rampas[j].s-3;
    const o=v.pos(d.i,-g.position.z,g.position.x);
    const dl=(olho.x-o.x)*lat.x+(olho.z-o.z)*lat.z;
    const ds=(olho.x-o.x)*lat.z-(olho.z-o.z)*lat.x;
    estrutura.visible=!(Math.abs(ds)<1.9&&Math.abs(Math.abs(dl)-2.58)<.92)
   });
   const prox=d.rampas[d.alvo];
   if(prox){
    const o=v.pos(d.i,prox.s,prox.l),a=V(o.x,1.45,o.z).project(camera);
    f.proj={x:a.x*.5+.5,y:.5-a.y*.5}
   }
  }
  efeito(f,pos,lat,ar&&!vitrine&&m!=='replay',reduz);
  atualizarMundo(elapsed);opticaOrla.render()
 }
 function fechar(){raiz.visible=false}
 return {preparar,render,festa,fechar,estilo:i=>pessoa.estilo(i)}
})();
