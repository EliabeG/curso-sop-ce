'use strict';
// A avenida vira recinto fechado durante o show. Os cordões ficam na rua após a vitória.
const rua41=(()=>{
 const cores=[0xffb634,0x29ffe3,0xff528d,0xffebbe,0x9894ff];
 const centro=150;
 let palco,trio,publico,show,chuva,faixaRua,borda,plaquinha,faixas=[];
 const tmp=new T.Object3D();
 function lote(g,m,n,parent){
  const a=new T.InstancedMesh(g,m,n);a.frustumCulled=false;parent.add(a);return a
 }
 function colocar(r,j,x,y,z,w,h,d,rx,ry,rz,c){
  tmp.position.set(x,y,z);tmp.scale.set(w,h,d);tmp.rotation.set(rx,ry,rz);tmp.updateMatrix();
  r.setMatrixAt(j,tmp.matrix);if(c)r.setColorAt(j,new T.Color(c))
 }
 function decorar(){
  if(faixaRua)return;
  faixaRua=group(scene,0,0,centro);
  const tecido=new T.Shape();tecido.moveTo(-.5,.5);tecido.lineTo(.5,.5);tecido.lineTo(.5,-.47);tecido.lineTo(0,-.2);tecido.lineTo(-.5,-.47);tecido.closePath();
  const g=new T.ShapeGeometry(tecido);
  const postes=lote(cyl,matte(0x303445),10,faixaRua);
  for(let l=0;l<5;l++){
   const grupo=group(faixaRua,0,0,(l-2)*9);faixas.push(grupo);
   const perna=lote(cube,matte(0x323144),34,grupo);
   const bandeira=lote(g,flat(0xffffff,{side:T.DoubleSide}),34,grupo);
   const luz=lote(new T.SphereGeometry(1,8,6),flat(0xffe7a6),34,grupo);
   const brilho=lote(plane,flat(0xffbe79,{map:gaussian,blending:T.AdditiveBlending,transparent:true,depthWrite:false,side:T.DoubleSide,opacity:.7}),34,grupo);
   for(let j=0;j<34;j++){
    const x=(j-16.5)*.64,y=6.84+.01*x*x;
    colocar(perna,j,x,y,0,.657,.027,.025,0,0,x*.02);
    colocar(bandeira,j,x,y-.33,.014,.505,.62,1,Math.sin(j+l)*.16,.12*Math.sin(j),x*.02,cores[(j+3*l)%5]);
    colocar(luz,j,x+.29,y+.068,0,.05,.06,.05,0,0,0);
    colocar(brilho,j,x+.29,y+.068,0,.48,.48,1,0,0,0)
   }
   for(let j=0;j<2;j++)colocar(postes,2*l+j,(j?1:-1)*10.82,4,9*(l-2),.064,8,.064,0,0,0)
  }
  const p=group(scene,14.25,.166,154.64);p.rotation.y=-PI*.36;plaquinha=p;
  const mapa=texture(320,480,(c,w,h)=>{
   c.fillStyle='#172439';c.fillRect(0,0,w,h);c.fillStyle='#ffa845';c.fillRect(14,14,w-28,78);
   c.textAlign='center';c.fillStyle='#141d30';c.font='800 49px Barlow,Arial';c.fillText('PALCO',160,70);
   c.fillStyle='#fff3cf';c.font='italic 800 80px Barlow,Arial';c.fillText('FORRÓ',150,192,273);c.fillText('DA ORLA',150,275,267);
   c.fillStyle='#55f6d6';c.font='800 56px Barlow,Arial';c.fillText('E  •  ENTRAR',160,411,264);
   for(let j=0;j<11;j++){c.fillStyle='#'+cores[j%5].toString(16);c.fillRect(38+j*23,318-10*Math.sin(j*1.1),13,21+20*Math.sin(j*1.1))}
  });
  box(p,matte(0x162538),0,1.08,0,1.17,1.79,.105);
  const m=mesh(plane,flat(0xffffff,{map:mapa}),0,1.08,.057,p,false);m.scale.set(1.12,1.71,1);
  box(p,paint(0x292c45),0,.11,0,1.29,.22,.48);
  borda=box(p,flat(0xffb856),0,2,0,1.2,.054,.13)
 }
 function cidade(t,n){
  if(!faixaRua)return;
  const perto=Math.abs(camera.position.z-centro)<132&&Math.abs(camera.position.x)<84;
  const ativa=!!show?.visible;
  plaquinha.visible=perto&&!ativa;
  if(plaquinha.visible)borda.material.color.set(noite?0x63ffe3:0xffb856);
  faixaRua.visible=perto&&(ativa||n>0);
  if(faixaRua.visible)faixas.forEach((g,j)=>{g.visible=ativa||Math.abs(j-2)<n;g.rotation.x=movimentoSuave.matches?0:.05*Math.sin(2.6*t+.95*j)})
 }
 function entrar(){
  if(!show){
   const original=seed;
   try{
    show=group(scene,5.65,.022,centro);show.rotation.y=-PI*.5;
    palco=palco41.criar();trio=trio41.criar();publico=plateia41.criar();
    trio.raiz.position.y=1.35;show.add(palco.raiz,trio.raiz,publico.raiz);
    chuva=lote(plane,flat(0xffffff,{side:T.DoubleSide}),300,show);chuva.instanceMatrix.setUsage(T.DynamicDrawUsage);
    for(let j=0;j<300;j++)chuva.setColorAt(j,new T.Color(cores[j%5]))
   }finally{seed=original}
  }
  show.visible=true
 }
 function sair(){show.visible=false}
 function cena(t,e,vista,el,ritmo,mini){
  palco.atualizar(t,e);trio.atualizar(t,e);publico.atualizar(t,e);
  chuva.visible=e.festa&&!movimentoSuave.matches;
  if(chuva.visible){
   for(let j=0;j<300;j++){
    const tempo=(t+j*.371)%4.2,a=j*31.28;
    colocar(chuva,j,6.2*Math.sin(a)+Math.sin(t*2+j)*.77,7.6-tempo*1.82,.86+.65*tempo+(j%6)*.71,.048,.101,1,a+4*tempo,tempo*6+a,tempo*3)
   }
   chuva.instanceMatrix.needsUpdate=true
  }
  const w=innerWidth,h=innerHeight,vertical=w<=h&&w<=900;
  const estreita=vertical&&w/h<.81;
  const r=el.getBoundingClientRect();
  const left=vertical||ritmo||mini?0:r.right+8,top=h<500?45:vista===1&&vertical&&!estreita?105:68;
  const bottom=mini?h-25:ritmo?Math.max(.59*h,r.top):vertical?r.top:h-16;
  const cx=(w+left)*.5,cy=(top+bottom)*.5;
  const giro=movimentoSuave.matches?0:Math.sin(.41*t);
  const altura=vista===1?(vertical?2.8:2.42):vista===2?4.2:3.32;
  const alvo=vista===1?2.73:2.3;
  const distancia=vista===1?(vertical?4.35:5.35):vista===2?10.95:12.8;
  const lateral=vista===2?-6.5:vista===1?.49*giro:.7+1.98*giro;
  const largura=vista===1?(estreita?4.81:vertical?5.78:3.81):vista===2?7.16:6.84;
  const y=vista===1?1.46:3.14;
  const alcance=Math.hypot(distancia,lateral);
  const fov=360/PI*Math.atan(Math.max(largura*h/Math.max(165,w-left),y*h/Math.max(124,bottom-top))/alcance);
  camera.position.set(5.65-distancia,altura,centro+lateral);
  camera.fov=Math.min(136,fov);camera.setViewOffset(w,h,w*.5-cx,h*.5-cy,w,h);
  camera.lookAt(5.65,alvo,centro+(vista===1?0:-.77));camera.updateMatrixWorld()
 }
 return {decorar,cidade,entrar,sair,cena}
})();
