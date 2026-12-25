'use strict';
// As argolas são guias virtuais. Duas fitas de pontos amostram a trajetória das mãos.
const vista52=(()=>{
 let mundo,amigo,aneis,rastos,faixas,cristais,chuva,estouro,tempoFaixa;
 const vetor=p=>V(p.x,p.y,p.z);
 const cor=[0x35ffd3,0xffb433,0x4ce4ff,0xff7951];
 function aro(i){
  const raiz=group(mundo),tipo=i<7?(i===6?1:0):i-5;
  const frente=group(raiz),metal=paint(0x122b43),luz=flat(cor[tipo]),dente=flat(0xf2fffe);
  const toro=(r,w,m,z=0)=>mesh(new T.TorusGeometry(r,w,6,64),m,0,0,z,raiz,false);
  toro(1.047,.049,metal);toro(1.047,.028,luz,.039);
  toro(.994,.016,dente);toro(1.107,.009,luz);
  const segmento=new T.TorusGeometry(1.075,.061,6,9,.56);
  const pintura=flat(cor[tipo]);
  for(let k=0;k<4;k++){
   const tramo=mesh(segmento,pintura,0,0,0,frente,false);tramo.rotation.z=k*PI/2-.28;
   const acento=mesh(new T.TorusGeometry(1.09,.072,6,3,.055),dente,0,0,0,frente,false);acento.rotation.z=k*PI/2+.245
  }
  const brillo=new T.MeshBasicMaterial({color:cor[tipo],transparent:true,blending:T.AdditiveBlending,depthWrite:false,opacity:.18,side:T.DoubleSide});
  toro(1.035,.111,brillo);
  return {raiz,frente,luz,pintura,brillo}
 }
 function buf(n){
  const geo=new T.BufferGeometry(),vec=new Float32Array(n*3);
  const a=new T.BufferAttribute(vec,3);a.setUsage(T.DynamicDrawUsage);geo.setAttribute('position',a);return {geo,vec,a}
 }
 function fita(lado){
  const n=36,b=buf(n*2),ids=[],tinta=[];
  for(let k=0;k<n;k++){
   const c=(lado>0?new T.Color(0x3cffea):new T.Color(0xff9761)).lerp(new T.Color(0xffffff),.39);
   c.multiplyScalar((1-k/n)**1.5);
   tinta.push(c.r,c.g,c.b,c.r,c.g,c.b);
   const j=k*2;if(k)ids.push(j-2,j-1,j,j,j-1,j+1)
  }
  b.geo.setIndex(ids);b.geo.setAttribute('color',new T.Float32BufferAttribute(tinta,3));
  const m=mesh(b.geo,new T.MeshBasicMaterial({vertexColors:true,side:T.DoubleSide,blending:T.AdditiveBlending,depthWrite:false,transparent:true,opacity:.82}),0,0,0,mundo,false);m.frustumCulled=false;
  return {...b,m,lado,camino:[],n}
 }
 function preparar(){
  if(mundo)return;
  const previo=seed;
  try{
   mundo=group();mundo.visible=false;
   amigo=piloto52.criar();mundo.add(amigo.raiz);
   aneis=Array.from({length:9},(_,i)=>aro(i));
   rastos=[fita(-1),fita(1)];
   const b=buf(2*105);
   const lin=new T.LineSegments(b.geo,new T.LineBasicMaterial({color:0xd8f6ff,transparent:true,opacity:.27,depthWrite:false}));
   lin.frustumCulled=false;mundo.add(lin);faixas={...b,lin};
   const part=new T.InstancedMesh(new T.BoxGeometry(.114,.117,.58),flat(0xffffff),68);
   part.frustumCulled=false;part.visible=false;mundo.add(part);estouro=part;
   cristais=Array.from({length:68},(_,i)=>{
    part.setColorAt(i,new T.Color([0xffc12f,0xffffff,0x4dfff2,0xff6f33][i%4]));
    return {a:i*2.39996,r:.6+1.37*(i*43%67)/67,spin:(i%11-5)*1.9}
   })
  }finally{seed=previo}
 }
 function instalar(d){
  preparar();mundo.visible=true;
  const todos=[...d.arcos,...d.par];
  aneis.forEach(({raiz},i)=>{
   const a=todos[i];raiz.position.copy(a);raiz.scale.setScalar(a.r);raiz.rotation.set(-.208,Math.atan2(-d.u,-d.v),0,'YXZ')
  });
  reiniciar()
 }
 function reiniciar(){
  for(const b of rastos)b.camino.length=0;
  chuva=null;tempoFaixa=0;estouro.visible=false
 }
 function premio(d,t){
  if(!movimentoSuave.matches)chuva={x:vetor(d.pos(d.s+12,d.l,d.h)),t}
 }
 function efeitos(f,dt,voando,dir,lat){
  const {d,t}=f,baixo=movimentoSuave.matches;
  const pos=amigo.raiz.position,boost=d.booster>0;
  tempoFaixa+=dt;
  for(const b of rastos){
   b.m.visible=voando&&!baixo;
   if(!b.m.visible)continue;
   const ponto=V(b.lado*.91,.02,.19).applyQuaternion(amigo.raiz.quaternion).add(pos);
   if(tempoFaixa>=.016||!b.camino.length){b.camino.unshift(ponto);if(b.camino.length>b.n)b.camino.pop()}
   else b.camino[0]=ponto;
   for(let k=0;k<b.n;k++){
    const q=b.camino[Math.min(b.camino.length-1,k)],r=(boost?.042:.019)*(1+k*.034);
    b.a.setXYZ(k*2,q.x-lat.x*r,q.y-r*.55,q.z-lat.z*r);
    b.a.setXYZ(k*2+1,q.x+lat.x*r,q.y+r*.55,q.z+lat.z*r)
   }
   b.a.needsUpdate=true
  }
  if(tempoFaixa>=.016)tempoFaixa=0;
  faixas.lin.visible=voando&&!baixo;
  if(faixas.lin.visible){
   const fac=boost?1.95:1;
   for(let i=0;i<105;i++){
    const ang=i*6.13,radio=2.55+(i*17%43)*.24;
    const l=Math.cos(ang)*radio,y=Math.sin(ang)*radio;
    const s=((i*0.7267*26-d.s)%26+26)%26-3;
    const x=pos.x+lat.x*l+dir.x*s,z=pos.z+lat.z*l+dir.z*s,alt=pos.y+y-.214*s;
    faixas.a.setXYZ(i*2,x,alt,z);
    faixas.a.setXYZ(i*2+1,x-dir.x*.73*fac,alt+.156*fac,z-dir.z*.73*fac)
   }
   faixas.lin.material.opacity=boost?.38:.16;faixas.a.needsUpdate=true
  }
  estouro.visible=!!chuva&&!baixo&&t-chuva.t<1.05;
  if(estouro.visible){
   const u=t-chuva.t,o=new T.Object3D();
   cristais.forEach(({a,r,spin},i)=>{
    const x=Math.cos(a)*r*(3+u*10),y=Math.sin(a)*r*(3+u*10)-u*u*2;
    o.position.copy(chuva.x).addScaledVector(lat,x).addScaledVector(dir,u*spin);
    o.position.y+=y;o.rotation.set(r+u*spin,2*a+spin*u,spin+u*3);
    o.scale.setScalar(Math.min(1,2.6*(1.05-u)));o.updateMatrix();estouro.setMatrixAt(i,o.matrix)
   });estouro.instanceMatrix.needsUpdate=true
  }
 }
 function projetar(o){
  const p=vetor(o).project(camera);
  return {x:(p.x+1)*.5,y:(1-p.y)*.5,frente:p.z<=1&&p.z>=-1}
 }
 function desenhar(f,dt){
  const d=f.d,t=f.t,m=f.modo,menu=m==='base'||m==='fim',foco=m==='ler'||m==='conta',suave=movimentoSuave.matches;
  const voando=!menu&&!foco,dir=V(d.u,0,d.v),lat=V(-d.v,0,d.u),yaw=Math.atan2(-d.u,-d.v);
  const w=innerWidth,h=innerHeight,estreito=w/h<1.05,direita=$('a52Livre').getBoundingClientRect();
  const piloto=amigo.raiz;
  const curva=clamp(d.lat/16,-1,1),vento=suave?0:Math.sin(t*1.8);
  amigo.atualizar(t,menu?.25:curva,menu?.2:d.pitch,d.booster>0&&!menu,suave);
  const orig=V(),alvo=V();
  let cx=.5*w,cy=.5*h;
  camera.zoom=1;camera.near=.075;
  piloto.visible=!(voando&&f.visao===1);
  if(menu){
   // A capa usa a orla. A chegada enquadra o voo sobre o posto escolhido.
   const giro=suave?0:Math.sin(t*.45)*.12;
   if(m==='fim'){
    piloto.position.copy(vetor(d.pos(d.total)));piloto.position.y+=.22*vento
   }else piloto.position.set(-93,119+.22*vento,182);
   piloto.rotation.set(-.185+.022*vento,2.43+giro,-.285+.038*vento,'YXZ');
   const a=-.22+giro,dist=3.46;
   orig.copy(piloto.position).add(V(Math.sin(a)*dist,(m==='fim'?2.7:1.94)+.19*vento,Math.cos(a)*dist));
   alvo.copy(piloto.position);alvo.y-=.045;
   cx=direita.left+direita.width*.5;cy=direita.top+direita.height*.54;
   const px=Math.min(direita.width*.407,direita.height*.55)*orig.distanceTo(alvo);
   camera.fov=360/PI*Math.atan(h/(2*Math.max(1,px)))
  }else{
   const p=vetor(d.pos(d.s,d.l,d.h));
   if(m==='chegada'&&!suave)p.addScaledVector(dir,f.anim*6);
   const tangente=vetor(d.pos(d.s+2)).sub(vetor(d.pos(d.s)));
   const ang=Math.atan2(tangente.dot(lat),tangente.dot(dir));
   piloto.position.copy(p);piloto.position.y+=vento*.034;
   piloto.rotation.set(-.198-d.pitch*.165,yaw-ang-curva*.29,-curva*.62+.018*vento,'YXZ');
   if(foco){
    const s=d.total*percurso52.limiar;
    const meio=vetor(d.pos(s)),par=vetor(d.pos(d.par[0].s));
    orig.copy(meio).addScaledVector(dir,-5);orig.y+=3.6;
    alvo.copy(par);
    cx=direita.left+direita.width*.5;cy=direita.top+direita.height*.48;
    const px=Math.min(direita.width/48,direita.height/24)*orig.distanceTo(par);
    camera.fov=360/PI*Math.atan(h/(2*Math.max(1,px)));
    piloto.visible=false
   }else{
    const chase=dir.clone().multiplyScalar(Math.cos(ang*.62)).addScaledVector(lat,Math.sin(ang*.62));
    const boost=suave?0:Math.min(1,d.booster*2.4),dist=estreito?clamp(3.9/Math.max(w/h,.36),5,9.4):4.2;
    if(f.visao===1){
     orig.copy(p).addScaledVector(chase,.75);orig.y+=.16;alvo.copy(p).addScaledVector(chase,25);alvo.y-=7.45
    }else{
     const fundo=f.visao===2?dist*1.8:dist;
     orig.copy(p).addScaledVector(chase,-fundo).addScaledVector(lat,curva*(suave?0:.25));
     orig.y+=fundo*(f.visao===2?.74:.565);
     alvo.copy(p).addScaledVector(chase,15);alvo.y-=f.visao===2?5.6:3.19;
     cy=h*(estreito?.493:.475)
    }
    camera.fov=(estreito?74:58)+boost*5;
    if(m==='desvio')alvo.addScaledVector(lat,(d.par[d.escolheu].l-d.l)*.24)
   }
  }
  camera.setViewOffset(w,h,w/2-cx,h/2-cy,w,h);
  camera.position.copy(orig);camera.lookAt(alvo);
  if(!suave&&voando)camera.rotateZ(-curva*(f.visao===1?.105:.048));
  camera.updateProjectionMatrix();camera.updateMatrixWorld();
  const arcos=[...d.arcos,...d.par];
  aneis.forEach(({raiz,frente,luz,pintura,brillo},i)=>{
   const a=arcos[i],par=i>6;
   raiz.visible=!menu&&(par?(d.s<d.par[0].s+1||foco)&&d.alvo>=3&&m!=='volta':!foco&&a.s>d.s+.8&&i<=d.alvo+2);
   if(!raiz.visible)return;
   const atual=par||i===d.alvo;
   frente.rotation.z=suave?0:t*(i%2?-.71:.71);
   const c=par?cor[i-5]:i===6?cor[1]:cor[0];
   luz.color.set(c);pintura.color.set(c);
   if(!atual){luz.color.multiplyScalar(.65);pintura.color.multiplyScalar(.6)}
   brillo.opacity=atual?.25:.06
  });
  efeitos(f,dt,voando,dir,lat);
  if(voando){
   const ponto=m==='desvio'?d.par[d.escolheu]:d.arcos[d.alvo];
   f.ponto=ponto?projetar(ponto):null
  }
  if(foco)f.lados=d.par.map(projetar);
  atualizarMundo(elapsed);opticaOrla.render()
 }
 return {instalar,reiniciar,premio,desenhar,estilo:i=>amigo.estilo(i),fechar(){if(mundo)mundo.visible=false}}
})();
