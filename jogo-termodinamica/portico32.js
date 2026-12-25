'use strict';
// Convés do Jandaíra. Câmera própria sobre o mar de Costa Clara.
const portico32=(()=>{
 let vista;
 function construir(){
  const cam=new T.PerspectiveCamera(45,1,.12,1400),base=group(scene,157,.85,-148);
  base.visible=false;base.rotation.y=PI/2;
  const barco=navio32.criar();base.add(barco.raiz);
  const azul=0x183344,laranja=0xff9121,aço=0x628092,claro=0xffdc84;
  function lote(p,formas){
   const m=new T.InstancedMesh(cube,matte(0xffffff),formas.length),o=new T.Object3D();
   formas.forEach(([cor,x,y,z,w,h,l,r=0],i)=>{
    o.position.set(x,y,z);o.scale.set(w,h,l);o.rotation.z=r;o.updateMatrix();
    m.setMatrixAt(i,o.matrix);m.setColorAt(i,new T.Color(cor))
   });
   p.add(m);m.receiveShadow=m.castShadow=true;return m
  }
  function letreiro(p,leg,w,h,x,y,z,fundo,cor,fonte,larg=512){
   const alto=Math.max(96,Math.round(larg*h/w));
   const map=texture(larg,alto,(c,u,v)=>{
    c.fillStyle=fundo;c.fillRect(0,0,u,v);
    c.strokeStyle=cor;c.lineWidth=v*.02;c.strokeRect(v*.055,v*.055,u-v*.11,v*.89);
    c.fillStyle=cor;c.font='900 '+Math.floor(v*fonte)+'px Arial';c.textAlign='center';c.textBaseline='middle';c.fillText(leg,u/2,v*.55,u*.88)
   });
   const m=mesh(plane,flat(0xffffff,{map}),x,y,z,p,false);m.scale.set(w,h,1);return m
  }
  const torres=[],ponte=group(base),trilho=[],carro=group(ponte),cabos=[],ima=group(base);
  for(const s of [-1,1]){
   const x=s*8.01;
   for(const z of [-2.13,2.24]){
    torres.push([azul,x,.3,z,.76,.6,.73],[laranja,x,3.05,z,.45,5.25,.46],[aço,x,1,z,.49,.12,.5],
     [azul,x,5.56,z,.69,.58,.71],[laranja,x-s*.61,5.1,z,.17,1.82,.23,s*-.76]);
    for(let i=0;i<4;i++)torres.push([azul,x,1.2+i*.31,z,.47,.15,.48])
   }
   torres.push([azul,x,5.96,0,.53,.34,5.32],[aço,x,6.16,0,.22,.14,5.32]);
   trilho.push([azul,x,6.32,0,.86,.54,1.44],[claro,x,6.7,0,.7,.16,1.24]);
   for(let i=0;i<14;i++)torres.push([claro,x,1.8+i*.26,2.53,.61,.038,.09]);
   for(let j of [-.28,.28])torres.push([aço,x+j,3.55,2.53,.045,3.94,.09])
  }
  trilho.push([laranja,0,6.25,0,16,.61,.7],[azul,0,5.93,0,16,.09,.82],[claro,0,6.59,0,16,.11,.8]);
  for(let i=-15;i<=15;i++)trilho.push([i%2?0xc75919:claro,i*.48,6.15,.356,.24,.2,.01,-.47]);
  lote(base,torres);lote(ponte,trilho);
  for(const s of [-1,1])letreiro(ponte,s===1?'SOP  /  E1':'PORTO  06',2.3,.47,s*5.57,6.3,.379,'#183143','#fff5cc',.62);
  lote(carro,[[azul,0,6.27,0,1.7,.94,1.11],[aço,0,6.86,0,1.1,.33,.94],[laranja,0,5.72,0,1.45,.24,.7],[0xe95623,0,6.26,.564,1.49,.69,.032]]);
  letreiro(carro,'▼',1.1,.58,0,6.27,.59,'#ff8127','#152e3b',.89);
  const teto=flat(0xe4ffff);
  for(const s of [-1,1]){
   box(carro,teto,s*.67,6.22,.62,.074,.62,.09);
   for(const z of [-.37,.37]){
    const c=box(base,matte(azul),0,0,z,.037,1,.037);cabos.push([c,s*.56,z])
   }
  }
  const barras=[[azul,0,.09,0,1.77,.16,1.34],[laranja,0,.245,0,1.89,.19,1.42],[azul,0,.41,0,1.3,.2,.93]];
  for(let i=-4;i<=4;i++)barras.push([azul,i*.186,.24,.718,.092,.19,.015,-.42]);
  lote(ima,barras);box(ima,teto,0,.073,.68,1.51,.04,.045);
  const cores=[0x107782,0x3368a0,0xb44336,0x286d53,0x965078];
  const cargas=Array.from('ABCDE',(l,i)=>{
   const c=group(base),cor=cores[i],f=[[cor,0,.816,0,2.15,1.51,1.65],[azul,0,.057,0,2.27,.1,1.72]];
   for(let j=-7;j<=7;j++)f.push([cor,j*.14,.865,0,.07,1.34,1.74],[cor,j*.14,1.58,0,.07,.055,1.46]);
   for(let s of [-1,1]){
    f.push([azul,0,.81+s*.73,0,2.26,.119,1.798],[aço,s*1.066,.818,0,.092,1.41,1.77],[azul,s*.752,.84,.903,.054,1.45,.055]);
    for(let j of [.19,1.452])f.push([claro,s*1.06,j,.907,.093,.092,.046])
   }
   lote(c,f);letreiro(c,l,1.12,1.06,0,.849,.911,'#102632','#f9ffff',.9,256);return c
  });
  function moldura(cor,w,h){
   const g=group(base),mat=flat(cor);
   for(const j of [-1,1]){
    box(g,mat,j*w/2,0,0,.075,.036,h);box(g,mat,0,0,j*h/2,w,.036,.075)
   }
   return g
  }
  const foco=moldura(0x53ffdf,2.45,2),alvo=moldura(0xffc343,2.86,2.2);
  const listras=[[azul,0,-.033,0,2.84,.062,2.2]];
  for(let s of [-1,1])for(let i=-1;i<=1;i++)listras.push([0xffb730,i*.52,.011,s*.24,.14,.014,.95]);
  lote(alvo,listras);
  const seta=letreiro(foco,'▼',.64,.45,0,2.15,.99,'#082c31','#58ffde',.8,144);
  const contacto=texture(128,128,c=>{const g=c.createRadialGradient(64,64,14,64,64,64);g.addColorStop(0,'#000b');g.addColorStop(1,'#0000');c.fillStyle=g;c.fillRect(0,0,128,128)});
  const sombras=cargas.map(()=>{const o=mesh(plane,flat(0x061b29,{map:contacto,transparent:true,depthWrite:false}),0,.025,0,base,false);o.rotation.x=-PI/2;o.scale.set(3.73,2.69,1);return o});
  const luz=new T.DirectionalLight(0xc7f3ff,1.22);base.add(luz);luz.position.set(-5,9,6);luz.target=base;
  function desenhar(m,suave){
   const {d,pos,letras}=m;
   base.visible=true;barco.atualizar(d.t,noite,suave);
   luz.intensity=noite?2.18:.72;
   const t=suave?0:d.t;
   base.position.y=.85+Math.sin(t*1.2)*.057;base.rotation.z=Math.sin(t*.85)*.006;
   const braço=(5.64-d.y)*Math.sin(d.ang),x=d.x+braço;
   ponte.position.z=d.z;carro.position.x=d.x;
   ima.position.set(x,d.y,d.z);ima.rotation.z=d.ang*.4;
   for(const [c,dx,dz] of cabos){
    const h=5.7-d.y-.37;
    c.position.set(d.x+dx+braço/2,5.7-h/2,d.z+dz);c.scale.y=Math.hypot(h,braço);c.rotation.z=Math.atan2(braço,h)
   }
   const preso=['içar','levar','baixar'].includes(d.fase),fim=d.fase==='pronto';
   for(let i=0;i<cargas.length;i++){
    const c=cargas[i],j=letras.indexOf('ABCDE'[i]);
    c.visible=sombras[i].visible=j>=0;
    if(j<0)continue;
    if(j===d.i&&preso)c.position.set(x,d.y-1.61,d.z);
    else if(j===d.i&&fim)c.position.set(d.alvo,.03,1.59);
    else c.position.set(pos[j],0,-.99);
    c.rotation.z=j===d.i&&preso?d.ang*.4:0;
    sombras[i].position.set(c.position.x,.073,c.position.z)
   }
   foco.position.set(pos[d.i],.07,-.99);foco.visible=d.fase==='escolha';
   seta.position.y=2.12+Math.sin(t*3)*.07;
   alvo.visible=!!d.alvo;if(alvo.visible)alvo.position.set(d.alvo,.054,1.59);
   cam.aspect=innerWidth/innerHeight;
   const met=cam.aspect<1;
   const altura=met?7:6.45;
   const avanço=met?15.8:16.3;
   const largura=Math.max(1,1.51/cam.aspect);
   cam.fov=360/PI*Math.atan(.453*largura);cam.updateProjectionMatrix();
   cam.position.set(base.position.x+avanço,.85+altura,base.position.z);
   cam.lookAt(base.position.x,3.17,base.position.z);
   const ant=skyTime.value;skyTime.value+=t;
   // Recentrar a sombra no pórtico, preservando a direção solar da cidade.
   const alvoAnt=sun.target.position.clone(),solAnt=sun.position.clone();
   sun.target.position.copy(base.position);sun.position.copy(base.position).add(V(95,55,-125));
   try{renderer.render(scene,cam)}finally{
    skyTime.value=ant;sun.target.position.copy(alvoAnt);sun.position.copy(solAnt)
   }
  }
  return {base,desenhar}
 }
 function quadro(m,suave){
  if(!vista){const salvo=seed;try{vista=construir()}finally{seed=salvo}}
  vista.desenhar(m,suave)
 }
 function sair(){if(vista){vista.base.visible=false;renderer.render(scene,camera)}}
 return {quadro,sair}
})();
