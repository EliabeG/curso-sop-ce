'use strict';
const cena33=(()=>{
 let recursos=null;
 function construir(){
  if(recursos)return recursos;
  const antes=seed;
  try{
   const carro=viatura33.criar(),central=central33.criar(),agua=nevoa33.criar();
   const base=group(),usina=group(base);base.add(carro.raiz);usina.add(central.raiz,agua.raiz);
   const rastro=[];
   const seta=texture(128,128,c=>{
    c.fillStyle='#fff';c.beginPath();c.moveTo(4,82);c.lineTo(64,24);c.lineTo(124,82);c.lineTo(124,116);c.lineTo(64,64);c.lineTo(4,116);c.closePath();c.fill()
   });
   const guia=flat(0x67ffe3,{map:seta,transparent:true,depthWrite:false,side:T.DoubleSide,opacity:.81});
   for(let i=0;i<28;i++){
    const v=mesh(plane,guia,0,.059,0,base,false);v.scale.set(1.68,2.18,1);rastro.push(v)
   }
   const halos=[0xff4424,0xffb737].map((cor,i)=>{
    const f=new T.Sprite(new T.SpriteMaterial({color:cor,transparent:true,blending:T.AdditiveBlending,depthWrite:false,map:texture(128,128,c=>{
     const g=c.createRadialGradient(64,64,0,64,64,63);g.addColorStop(0,'white');g.addColorStop(.22,'#ffdccc79');g.addColorStop(1,'#ffbe6900');
     c.fillStyle=g;c.fillRect(0,0,128,128)
    })}));f.position.set((i?1:-1)*.88,2.74,-2.16);carro.raiz.add(f);return f
   });
   base.visible=false;return recursos={base,usina,carro,central,agua,rastro,halos}
  }finally{seed=antes}
 }
 function guia(rota,visivel){
  const {rastro}=recursos;
  let j=0;
  if(visivel)for(let i=1;i<rota.points.length;i++){
   const a=rota.points[i-1],b=rota.points[i],tam=D(a,b);
   const x=(b.x-a.x)/tam,z=(b.z-a.z)/tam;
   if(tam<3.8)continue;
   for(let d=Math.min(5,tam*.64);d<tam&&j<rastro.length;d+=6){
    const o=rastro[j++];o.visible=true;o.position.set(a.x+x*d,.059,a.z+z*d);o.rotation.set(-Math.PI/2,Math.atan2(-x,-z),0,'YXZ')
   }
  }
  for(;j<rastro.length;j++)rastro[j].visible=false
 }
 function camera33(x,y,z,u,v,w,fov){
  if(camera.view?.enabled)camera.clearViewOffset();
  camera.position.set(x,y,z);camera.lookAt(u,v,w);
  camera.fov=fov;camera.zoom=1;camera.updateProjectionMatrix();camera.updateMatrixWorld()
 }
 function enquadrar(d,modo,t,curta,alto){
  const {p,s}=d,a=camera.aspect,vertical=a<.96,partida=modo==='menu'||modo==='resultado';
  if(partida){
   if(s.rev){
    const sinal=modo==='menu'?1:-1;
    const ang=(modo==='menu'?-.56:2.6)+(movimentoSuave.matches?0:.13*Math.sin(t*.37));
    const r=vertical?Math.max(11,8.38/a):Math.max(12.2,18.3/a);
    const x=p.x-sinal*1.9,z=p.z+sinal*.53;
    camera33(x+r*Math.sin(ang),vertical?3:2.93,z-r*Math.cos(ang),x,1.36,z,vertical?69:42);
    camera.setViewOffset(innerWidth,innerHeight,vertical?0:-Math.min(innerWidth*.214,244),vertical?innerHeight*.219:0,innerWidth,innerHeight);
    camera.updateProjectionMatrix();camera.updateMatrixWorld();
    return
   }
   const ang=(modo==='menu'?-.72:2.5)+(movimentoSuave.matches?0:.18*Math.sin(t*.44));
   const r=vertical?Math.min(17.1,Math.max(12.3,6.62/a)):a<1.38?13.6:11.5;
   camera33(p.x+r*Math.sin(ang),3.35,p.z-r*Math.cos(ang),p.x,vertical?.92:1.47,p.z,vertical?61:42);
   const ww=innerWidth,hh=innerHeight;
   const dx=vertical?0:-Math.min(.215*ww,243),dy=vertical?hh*.195:0;
   camera.setViewOffset(ww,hh,dx,dy,ww,hh);camera.updateProjectionMatrix();camera.updateMatrixWorld();
   return
  }
  if(d.fase==='rua'){
   const c=Math.cos(p.yaw),l=Math.sin(p.yaw),k=d.suv?(curta?5.56:vertical?10.36:8.16):curta?6.35:vertical?12.5:10.22;
   let h=d.suv?(curta?2.67:vertical?5.21:3.92):curta?3.75:vertical?6.52:5.43;
   const x=p.x+l*k,z=p.z+c*k;
   const pared=borders.some(b=>Math.abs(b.x-x)<42.2&&Math.abs(b.z-z)<42.2);
   if(pared||alto){
    h=alto?25:13;
    camera33(p.x+l*6.8,h,p.z+c*6.8,p.x-l*5,0,p.z-c*5,vertical?75:64)
   }else camera33(x,h,z,p.x-l*5,(d.suv?(curta?1.45:1.82):curta?2.12:2.69)-(s.rev&&!vertical?.83:0),p.z-c*5,vertical?73:curta?68:59);
  }else{
   const fov=360/PI*Math.atan(Math.max(.38,.476/a));
   camera33(p.x,curta?4.04:4.83,p.z+(curta?.3:1.94),p.x,2.43,s.t.z,fov);
  }
 }
  // O Aratu acompanha a aproximação pelo corredor marítimo. O foco percorre o
 // asfalto para indicar a pista da operação, sempre fora da zona do operador.
 function escolta(d,dt,t,mostrar){
  const {base}=recursos;
  if(mostrar&&!recursos.aereo){
   const s=seed;
   try{
    const a=aratu23.criar(base),mat=new T.ShaderMaterial({
     transparent:true,blending:T.AdditiveBlending,side:T.DoubleSide,depthWrite:false,
     uniforms:{brilho:{value:0}},
     vertexShader:`varying vec2 coord;void main(){coord=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
     fragmentShader:`varying vec2 coord;uniform float brilho;void main(){float u=coord.y;gl_FragColor=vec4(.81,.94,1.,(.048+.335*u*u)*brilho);}`
    });
    const cone=mesh(new T.CylinderGeometry(.16,3.3,1,30,1,true),mat,0,0,0,base,false);
    const mancha=mesh(plane,flat(0xdefaff,{transparent:true,blending:T.AdditiveBlending,depthWrite:false,map:texture(96,96,c=>{
     const g=c.createRadialGradient(48,48,1,48,48,48);g.addColorStop(0,'white');g.addColorStop(.71,'#edffff91');g.addColorStop(1,'#fff0');c.fillStyle=g;c.fillRect(0,0,96,96)
    })}),0,.069,0,base,false);
    mancha.rotation.x=-PI/2;mancha.scale.set(9,8,1);
    recursos.aereo={a,cone,mancha}
   }finally{seed=s}
  }
  if(!recursos.aereo)return;
  const {a,cone,mancha}=recursos.aereo;
  a.root.visible=cone.visible=mancha.visible=mostrar;
  if(!mostrar)return;
  const suave=movimentoSuave.matches,k=suave?0:t;
  const z=clamp(d.p.z-48-4*Math.sin(.4*k),-243,247);
  // O centro do píer fica em (38, −92). No trecho da roda, o Aratu
  // acompanha o eixo da avenida com margem para as pás e as gôndolas.
  const desvio=clamp((Math.abs(z+92)-24)/61,0,1);
  const x=6+(15+2.6*Math.sin(.31*k))*desvio*desvio*(3-2*desvio);
  const altura=15.5+.7*Math.cos(.44*k);
  a.root.position.set(x,altura,z);a.root.rotation.set(-.048,.59+.12*Math.sin(k*.6),-.07*Math.cos(.32*k),'YXZ');
  a.animar(suave?0:dt,k,.94);
  const origem=V(x-.63,altura+.15,z-.93);
  mancha.position.set(2.5+.49*Math.cos(k),.069,z-3);
  const eixo=origem.clone().sub(mancha.position);
  cone.position.copy(mancha.position).addScaledVector(eixo,.5);
  cone.scale.y=eixo.length();cone.quaternion.setFromUnitVectors(V(0,1,0),eixo.normalize());
  cone.material.uniforms.brilho.value=noite?.96:.35;mancha.material.opacity=noite?.74:.33
 }
 function render(d,modo,t,dt,cameraPerto,alto,rota){
  const {base,usina,carro,central,agua,halos}=construir();
  const {p,s}=d,rua=d.fase==='rua',reduzido=movimentoSuave.matches;
  const vitrine=modo==='menu'||modo==='resultado',movendo=modo==='rua',operando=modo==='jato';
  base.visible=true;usina.position.set(s.t.x,0,s.t.z);usina.visible=!vitrine;
  const sinal=modo==='menu'?1:-1;
  const secundario=s.rev&&vitrine?{x:p.x-4.4*sinal,z:p.z+1.5*sinal,yaw:0}:null;
  const suv=d.suv&&(vitrine||rua);
  if(s.rev&&!recursos.apoio){
   const a=seed;
   try{
    recursos.apoio=escolta34.criar();base.add(recursos.apoio.raiz);
    recursos.chuva=chuva34.criar(base)
   }finally{seed=a}
  }
  const apoio=recursos.apoio;
  if(apoio){
   apoio.raiz.visible=!!(suv||secundario);
   if(apoio.raiz.visible){
    const q=suv?p:secundario;
    apoio.raiz.position.set(q.x,.001,q.z);apoio.raiz.rotation.y=q.yaw;
    apoio.atualizar(t,{distancia:suv?p.metros:0,esterco:suv?p.giro*.5:0,freio:suv&&p.freio,noite,reduzido})
   }
  }
  const condutor=suv&&secundario?secundario:p;
  carro.raiz.visible=!suv||vitrine;
  carro.raiz.position.set(condutor.x,.001,condutor.z);carro.raiz.rotation.y=condutor.yaw;
  const calor=s.resta.map((q,i)=>q/s.cargas[i]),sirene=!s.fim;
  carro.atualizar(t,{distancia:p.metros,esterco:p.giro*.48,az:rua||vitrine?0:d.mira.az,alt:rua||vitrine?.036:d.mira.alt,sirene,reduzido,noite,freio:p.freio});
  halos.forEach((o,i)=>{
   const a=reduzido?.53:.5+.43*Math.sin(8*t+PI*i);
   o.visible=sirene;o.material.opacity=(noite?.9:.65)*a;o.scale.setScalar(.68+a*1.56)
  });
  escolta(d,dt,t,rua&&!vitrine&&s.i===0&&d.p.x>-85);
  central.atualizar(t,{calor,ativo:rua||s.fim?-1:s.rev?revanche34.atual(s).k:d.mira.k,noite,reduzido});
  agua.atualizar(d,t,calor,rua,reduzido);guia(rota,rua&&!vitrine);
  enquadrar(d,modo,t,cameraPerto,alto);
  atualizarMundo(t);
  if(s.rev)recursos.chuva.atualizar(d,t,dt,{noite,reduzido,rua,vitrine,suv,secundario});
  else climaOrla.atualizar(dt,t);
  calcada(dt,t);
  for(const ped of pedestres){
   const r=ped.person.root,pt=r.position;
   if(pt.x<10&&Math.abs(pt.z-Math.round(pt.z/100)*100)<11)r.visible=false
  }
  opticaOrla.render()
 }
 function seco(){recursos?.chuva?.ocultar()}
 function sair(){
  seco();
  if(recursos)recursos.base.visible=false;
  if(camera.view?.enabled)camera.clearViewOffset()
 }
 function projetar(p){
  const u=V(p.x,p.y,p.z).project(camera);
  return [(u.x+1)*innerWidth/2,(1-u.y)*innerHeight/2]
 }
 function alvo(x,y,t){
  const v=V(x/innerWidth*2-1,1-y/innerHeight*2,.6).unproject(camera).sub(camera.position);
  const p=camera.position.clone().addScaledVector(v,(t.z-camera.position.z)/v.z);
  return [p.x-t.x,p.y]
 }
 return {render,sair,seco,projetar,alvo}
})();
