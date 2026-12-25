'use strict';
const instalacoes=(()=>{
 const B=balancoPier,tubos=[],frentes=[],luz=[],espaco=2.38;
 const chapa=paint(0x365168),escuro=paint(0x132032),aço=paint(0xbfcbd7),bronze=paint(0xc77946);
 const aro=new T.TorusGeometry(.831,.055,8,40),circulo=new T.CylinderGeometry(1,1,1,40);
 const grade=orlaTexture(128,128,(c,w,h)=>{
  c.fillStyle='#171e2b';c.fillRect(0,0,w,h);c.fillStyle='#466173';
  for(let i=0;i<128;i+=8)for(let j=0;j<128;j+=8)c.fillRect(i,j,5,4);
 });grade.repeat.set(4,4);
 const respiro=matte(0xffffff,{map:grade});
 const fita=flat(0xffffff,{map:orlaTexture(256,32,(c,w,h)=>{
  c.fillStyle='#202838';c.fillRect(0,0,w,h);c.fillStyle='#ffb130';c.rotate(-.54);
  for(let i=-64;i<320;i+=44)c.fillRect(i,-15,22,200);
 })});fita.map.repeat.set(3,1);
 function construir(e,i){
  const g=group(scene,78,.8,e.z);g.rotation.y=-PI/2;
  const cor=flat(e.cor),led=flat(0xe9f6ff),cab=group(g),sinal=flat(0x9dfbea);
  luz.push(sinal);const b=(mat,x,y,z,w,h,d)=>box(cab,mat,x,y,z,w,h,d);
  b(escuro,0,1.77,0,7.63,3.38,1.22);
  b(chapa,0,.22,0,8.19,.38,1.86);b(fita,0,.225,.935,7.99,.132,.01);
  b(escuro,0,3.67,0,8,.48,1.63);b(cor,0,3.97,0,8.13,.062,1.82);
  b(placa(e.nome.toUpperCase(),'#112534',e.cor),0,3.7,.826,4.5,.42,.036);
  b(cor,-3.54,3.68,.826,.68,.087,.06);b(cor,3.54,3.68,.826,.68,.087,.06);
  b(led,0,3.4,.88,7,.07,.11);
  for(const k of [-1,1]){
   b(aço,k*3.8,1.96,.31,.1,3.2,1.11);b(sinal,k*3.79,2,.88,.072,2.84,.04);
   b(chapa,k*3.82,2.04,-.37,.15,3.23,.51);
   const cano=mesh(cyl,bronze,k*4.04,1.56,.19,cab);cano.scale.set(.105,3.1,.105);
   for(let j=0;j<4;j++){const anel=mesh(cyl,aço,k*4.04,.35+j*.87,.19,cab);anel.scale.set(.13,.075,.13)}
  }
  const grupo=[],rot=[];
  for(let j=0;j<3;j++){
   const x=(j-1)*espaco;
   b(chapa,x,1.9,.68,2.3,2.91,.14);b(respiro,x,.676,.79,1.99,.33,.065);
   b(placa('CANAL   '+('ABC'[j]),'#111e2f','#ebfcff'),x,3.089,.8,1.66,.296,.04);
   b(sinal,x-.92,3.087,.836,.077,.22,.06);
   for(let k of [-1,1])for(let m of [-1,1])b(aço,x+k*.962,1.925+.876*m,.785,.075,.072,.04).rotation.z=.8;
   const base=mesh(circulo,escuro,x,1.91,.816,cab);
   base.rotation.x=PI/2;base.scale.set(.91,.191,.91);
   mesh(aro,aço,x,1.91,.971,cab);
   const miolo=mesh(circulo,respiro,x,1.91,.917,cab);miolo.rotation.x=PI/2;miolo.scale.set(.787,.02,.787);
   const eixo=group(g,x,1.91,.95);rot.push(eixo);
   if(i===1){
    for(let k=0;k<7;k++){
     const ang=k*TAU/7;
     box(eixo,aço,Math.cos(ang)*.456,Math.sin(ang)*.456,.009,.58,.205,.059,.19,0,ang+.37);
    }
   }else{
    for(let k=-5;k<=5;k++){
     const len=Math.sqrt(.75**2-(k*.127)**2)*2;
     box(eixo,i===0?bronze:aço,i===0?0:k*.127,i===0?k*.127:0,.017,len,i===0?.047:.085,.082,0,0,i===0?0:PI/2);
    }
   }
   const tapa=mesh(circulo,chapa,x,1.91,1.031,cab);tapa.rotation.x=PI/2;tapa.scale.set(.238,.09,.238);
   const term=mesh(circulo,cor,x,1.91,1.085,cab);term.rotation.x=PI/2;term.scale.set(.117,.015,.117);
   grupo.push(V(78-1.093,.8+1.91,e.z+x));
  }
  const p=mesh(plane,shade,0,.024,.2,g,false);p.rotation.x=-PI/2;p.scale.set(12.5,6.5,1);
  for(const j of [-1,1]){
   const lamp=glow(g,j*3.8,2,1.05,e.cor,1.5,5,.36);
   const pont=mesh(plane,flat(e.cor,{map:gaussian,transparent:true,depthWrite:false,opacity:.29,blending:T.AdditiveBlending}),2*j,.032,1.75,g,false);
   pont.rotation.x=-PI/2;pont.scale.set(7,6,1);
  }
  // Consolida as peças idênticas das estruturas fixas em lotes locais.
  const grupos=new Map();
  for(const p of cab.children){
   const chave=p.geometry.uuid+p.material.uuid;
   if(!grupos.has(chave))grupos.set(chave,[]);
   grupos.get(chave).push(p);
  }
  for(const lista of grupos.values()){
   if(lista.length<2)continue;
   const m=new T.InstancedMesh(lista[0].geometry,lista[0].material,lista.length);
   lista.forEach((o,k)=>{o.updateMatrix();m.setMatrixAt(k,o.matrix);cab.remove(o)});
   m.castShadow=m.receiveShadow=true;cab.add(m);
  }
  tubos.push({g,rot});frentes.push(grupo);
 }
 B.dados.forEach(construir);
 function atualizar(t,ok,proximo){
  for(let i=0;i<3;i++){
   const a=tubos[i],d=player.x-78;
   a.g.visible=d*d+(player.z-B.dados[i].z)**2<(eco?69:112)**2;
   if(!a.g.visible)continue;
   luz[i].color.set(i<ok?0x54ffaf:i===proximo?0xffab48:0x89b6d3);
   if(i===1)a.rot.forEach((o,j)=>o.rotation.z=t*3+j);
  }
 }
 const trilho=group(scene);
 for(const r of [1.64,1.85]){
  const m=mesh(new T.RingGeometry(r-.068,r,70),flat(0x7cf8fa,{transparent:true,opacity:.84,side:T.DoubleSide,depthWrite:false}),0,0,0,trilho,false);
  m.rotation.x=-PI/2;
 }
 trilho.visible=false;
 const livre=(x,z)=>!B.dados.some(d=>Math.abs(z-d.z)<4.52&&Math.abs(x-78)<1.68);
 const local=i=>({x:69.5,z:B.dados[i].z});
 function mirar(i){
  camera.position.set(72,2.71,B.dados[i].z);camera.lookAt(78,2.71,B.dados[i].z);
  const distancia=frentes[i][1].x-72;
  camera.fov=360/PI*Math.atan(Math.max(2.53,4.3/camera.aspect)/distancia);
  camera.updateProjectionMatrix();camera.updateMatrixWorld();
  const pontos=frentes[i].map(p=>p.clone().project(camera));
  const raio=pontos[2].x*.5/espaco*.859;
  return {centros:pontos.map(p=>(1+p.x)/2),raio};
 }
 return {atualizar,livre,local,mirar,trilho};
})();

