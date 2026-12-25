'use strict';
const vista35=(()=>{
 let atual;
 function montar(){
  const sala=new T.Scene(),cam=new T.PerspectiveCamera(58,1,.055,115);
  sala.background=new T.Color(0x152c3a);sala.fog=new T.FogExp2(0x638795,.021);
  const est=galeria35.criar(),hero=tecnica35.criar();
  sala.add(est.raiz,hero.raiz);
  const painel=consoles35.criar(sala),agua=superficie35.criar(sala,est);
  const dia=new T.DirectionalLight(0xffdfaa,2.34);dia.position.set(-8,15,-10);
  Object.assign(dia.shadow.camera,{left:-22,right:22,top:22,bottom:-22,near:.15,far:56});
  dia.shadow.mapSize.set(1536,1536);dia.shadow.bias=-.00023;dia.shadow.normalBias=.024;dia.castShadow=true;
  const rebote=new T.DirectionalLight(0x9edbff,.68);rebote.position.set(1.7,2,4);
  sala.add(new T.HemisphereLight(0xd8ecff,0x7795ae,1.04),dia,rebote);
  const spot=new T.SpotLight(0xfff3c9,0,15,.36,.44,1.6);
  sala.add(spot,spot.target);
  const chamada=new T.PointLight(0xffae49,16,5);sala.add(chamada);
  const brilho=texture(128,128,c=>{
   const g=c.createRadialGradient(64,64,0,64,64,64);
   g.addColorStop(0,'#fff');g.addColorStop(.19,'#ffffff6e');g.addColorStop(.57,'#ffffff18');g.addColorStop(1,'#fff0');
   c.fillStyle=g;c.fillRect(0,0,128,128)
  });
  for(const x of [-7.8,7.8])for(const z of [-6,6]){
   const f=new T.Sprite(new T.SpriteMaterial({color:0xffe6b6,map:brilho,transparent:true,blending:T.AdditiveBlending,depthWrite:false,opacity:.72}));
   f.scale.set(5.2,2,1);f.position.set(x,7.59,z);sala.add(f);
   const l=new T.PointLight(0xffc684,39,12,1.8);l.position.set(x,7.47,z);sala.add(l)
  }
  const sombra=mesh(plane,flat(0x010814,{transparent:true,map:brilho,opacity:.92,depthWrite:false}),0,.028,0,sala,false);
  sombra.rotation.x=-PI/2;sombra.scale.set(1.35,1.55,1);
  const luz=mesh(new T.ConeGeometry(2.4,6.8,24,1,true),new T.ShaderMaterial({
   transparent:true,depthWrite:false,blending:T.AdditiveBlending,side:T.BackSide,
   vertexShader:'varying vec2 v;void main(){v=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
   fragmentShader:'varying vec2 v;void main(){gl_FragColor=vec4(.87,.93,.69,.18*pow(v.y,3.));}'
  }),0,0,0,sala,false);
  const setas=[];
  const textura=texture(128,128,c=>{
   c.fillStyle='white';c.beginPath();c.moveTo(0,78);c.lineTo(64,25);c.lineTo(128,78);c.lineTo(128,107);c.lineTo(64,62);c.lineTo(0,107);c.fill()
  });
  for(let i=0;i<20;i++){
   const m=mesh(plane,flat(0x60ffea,{map:textura,transparent:true,depthWrite:false,side:T.DoubleSide}),0,.048,0,sala,false);
   m.scale.set(.69,.61,1);setas.push(m)
  }
  return {sala,cam,est,hero,painel,agua,spot,luz,sombra,chamada,setas}
 }
 function enquadrar(d,m,t,c,v){
  const a=innerWidth/innerHeight,emPe=a<.97;
  c.aspect=a;
  if(c.view?.enabled)c.clearViewOffset();
  function olhar(x,y,z,xx,yy,zz,f,ox=0,oy=0){
   c.position.set(x,y,z);c.lookAt(xx,yy,zz);c.fov=f;
   if(ox||oy)c.setViewOffset(innerWidth,innerHeight,innerWidth*ox,innerHeight*oy,innerWidth,innerHeight);
   c.updateProjectionMatrix();c.updateMatrixWorld()
  }
  const x=d.x,z=(m==='inicio'||m==='fim')?9.67:d.z,an=v.angulo||0,s=Math.sin(an),k=Math.cos(an);
  if(m==='inicio'||m==='fim'){
   const r=emPe?2.43:2.16;
   olhar(x+.52,1.51,z+r,x,emPe?1.19:1.37,z,emPe?63:32,emPe?0:-.19,emPe?.237:0)
  }else if(m==='painel'||m==='retorno'){
   const p=balanco35.postos[v.posto],u=Math.sin(p.yaw),w=Math.cos(p.yaw);
   const cx=p.x-u*1.02,cz=p.z-w*1.02;
   olhar(cx-1.46*w+u*2.16,1.73,cz+1.46*u+2.16*w,cx,1.35,cz,emPe?74:53,emPe?0:.21,emPe?.237:0)
  }else if(m==='prova'||v.visao===2){
   const h=emPe?Math.max(23,14/a):24;
   olhar(0,h,4.5,0,0,0,70,0,m==='prova'&&emPe?.18:0)
  }else if(v.visao===1){
   olhar(x,1.59,z,x-s*4,1.59+v.altura*3,z-k*4,emPe?82:74)
  }else{
   let r=emPe?3.87:3.27,h=2.28;
   // Evite filmar através da carcaça de um console ou das motobombas.
   const obstaculo=balanco35.postos.some(p=>{
    const a=Math.sin(p.yaw),b=Math.cos(p.yaw);
    for(let l=.16;l<=r+.18;l+=.115){
     const u=x+s*l-p.x,w=z+k*l-p.z;
     if(Math.abs(u*b-w*a)<1.23&&u*a+w*b<-.48)return true
    }return false
   });
   if(obstaculo){r=1.8;h=4.49}
   olhar(x+s*r,h-v.altura,z+k*r,x-s*1.6,1.11+v.altura,z-k*1.6,emPe?75:63)
  }
 }
 function render(d,modo,t,v){
  if(!atual){
   const s=seed;try{atual=montar()}finally{seed=s}
  }
  const {sala,cam,est,hero,painel,agua,spot,luz,sombra,chamada,setas}=atual;
  const suave=movimentoSuave.matches,menu=modo==='inicio'||modo==='fim',guia=modo==='livre',aereo=modo==='prova'||guia&&v.visao===2;
  est.teto(!aereo);est.atualizar(t,{nivel:d.nivel,ligadas:[2,1,0,4,3].map(i=>d.ligadas[i]),reduzido:suave,pronta:d.pronta});
  hero.raiz.visible=!(guia&&v.visao===1);
  const yaw=menu?Math.PI+.42:d.yaw;
  hero.raiz.position.set(d.x,.008,menu?9.67:d.z);hero.raiz.rotation.y=yaw;
  hero.atualizar(t,{distancia:d.metros,velocidade:guia?d.vel:0,gesto:d.gesto,lanterna:v.lanterna&&!menu,reduzido:suave});
  sombra.position.set(d.x,.028,menu?9.67:d.z);sombra.rotation.set(-PI/2,yaw,0,'YXZ');
  const s=v.visao===1?v.angulo:yaw;
  hero.lente.getWorldPosition(spot.position);
  spot.target.position.set(d.x-Math.sin(s)*6,.34+v.altura*2,d.z-Math.cos(s)*6);
  luz.visible=guia&&v.lanterna&&v.visao!==1;spot.intensity=v.lanterna&&guia?82:0;
  const dir=spot.position.clone().sub(spot.target.position).normalize();
  luz.position.copy(spot.position).addScaledVector(dir,-3.4);luz.quaternion.setFromUnitVectors(V(0,1,0),dir);
  const a=d.questoes[Math.min(d.etapa,4)];
  if(menu){
   chamada.position.set(d.x-1.42,2.46,11.15);chamada.intensity=7;chamada.color.set(0xffdfbe)
  }else{
   chamada.position.set(a.x,2.46,a.z);chamada.intensity=guia?16:5;chamada.color.set(d.etapa<5?0xffae49:0x77f4ff)
  }
  painel.atualizar(d,t,suave,modo);
  const caminho=guia&&d.etapa<5&&!balanco35.perto(d)?balanco35.rota(d).ps:[];
  let l=0;
  for(let i=1;i<caminho.length&&l<20;i++){
   const p=caminho[i-1],q=caminho[i],len=Math.hypot(q.x-p.x,q.z-p.z);
   for(let j=Math.min(1.28,len*.66);j<len&&l<20&&len>.53;j+=1.58){
    const o=setas[l++];o.visible=true;o.position.set(mix(p.x,q.x,j/len),.055,mix(p.z,q.z,j/len));
    o.rotation.set(-PI/2,Math.atan2(p.x-q.x,p.z-q.z),0,'YXZ');
    o.material.opacity=suave?.71:.62+.28*Math.cos(t*4-l*.87)
   }
  }
  for(;l<20;l++)setas[l].visible=false;
  enquadrar(d,modo,t,cam,v);
  agua.atualizar(d,t,cam,suave);renderer.render(sala,cam)
 }
 return {render}
})();
