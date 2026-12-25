'use strict';
// Reflexo planar de resolução reduzida sobre a água da baía. Só é usado na navegação.
const baiaEspelho=(()=>{
 const agua=ocean.material,ligado={value:0},proj={value:new T.Matrix4()},map={value:null};
 const aux=new T.PerspectiveCamera(),alvo=V();
 let rt=null,ant=-1;
 Object.assign(agua.uniforms,{mareAtiva:ligado,marePV:proj,refMar:map});
 agua.fragmentShader='uniform float mareAtiva; uniform mat4 marePV; uniform sampler2D refMar;\n'+agua.fragmentShader.replace(
  'gl_FragColor=vec4(profundidade(agua',`
   if(mareAtiva>.5){
    vec4 clip=marePV*vec4(wp,1.);
    vec2 uv=.5+.5*clip.xy/max(.00001,clip.w);
    vec2 detalhe=texture2D(ruido,p*vec2(.071,.093)+vec2(.019,.013)*time).rg-.5;
    float r=sin(p.y*2.3+mar.r*11.+time*2.6)*.7+sin(p.y*4.2-p.x*1.7-time*2.3)*.31;
    vec2 uv2=uv+vec2(onda*.024+r*.002+detalhe.x*.011,onda*.049+r*.013+detalhe.y*.017);
    vec3 esp=texture2D(refMar,clamp(uv2,.002,.998)).rgb;
    float m=clamp(min(min(uv2.x,uv2.y),min(1.-uv2.x,1.-uv2.y))*14.,0.,1.)*step(.01,clip.w);
    float k=(.17+.42*pow(1.-abs(dir.y),3.))*m*(1.-.3*chuva);
    agua=mix(agua,esp,k)+m*max(esp-.43,0.)*vec3(.17,.27,.24);
    agua+=smoothstep(.5,.79,onda+.16*r)*.061;
   }
   gl_FragColor=vec4(profundidade(agua`);
 agua.needsUpdate=true;
 function fim(){ligado.value=0;ant=-1}
 function desenhar(t){
  if(eco){fim();return}
  if(ant>=0&&t>=ant&&t-ant<.081)return;
  ant=t;
  if(!rt)rt=new T.WebGLRenderTarget(512,288,{depthBuffer:true});
  aux.fov=camera.fov+8;aux.aspect=camera.aspect;aux.near=.18;aux.far=camera.far;aux.updateProjectionMatrix();
  camera.getWorldDirection(alvo);alvo.add(camera.position);alvo.y=2*ocean.position.y-alvo.y;
  aux.position.copy(camera.position);aux.position.y=2*ocean.position.y-aux.position.y;
  aux.up.set(0,1,0);aux.lookAt(alvo);aux.updateMatrixWorld();
  proj.value.multiplyMatrices(aux.projectionMatrix,aux.matrixWorldInverse);
  const antes=renderer.getRenderTarget(),sombras=renderer.shadowMap.autoUpdate;
  renderer.shadowMap.autoUpdate=false;ocean.visible=false;ligado.value=0;
  try{
   renderer.setRenderTarget(rt);renderer.render(scene,aux);map.value=rt.texture;ligado.value=1;
  }finally{renderer.setRenderTarget(antes);ocean.visible=true;renderer.shadowMap.autoUpdate=sombras}
 }
 return {desenhar,fim}
})();

// As letras estão no mundo 3D e são repetidas no painel de orientação.
const balizasOrla=(()=>{
 let g=null,bandeiras=[],lampadas=[];
 function criar(){
  g=group();g.name='Maré Alta · arcos de decisão';
  const verniz=paint(0x122e44),branco=matte(0xeee7cf);
  for(let j=0;j<2;j++){
   const b=group(g,j?9.8:-9.8,0,0),cor=j?0xffb448:0x26ffdc,letra=j?'B':'A';
   const neon=flat(cor);neon.color.multiplyScalar(1.8);
   const vertices=[V(-8.15,-.45),V(-8.15,4.6),V(-7.7,6.2),V(-5.8,7.15),V(0,7.55),V(5.8,7.15),V(7.7,6.2),V(8.15,4.6),V(8.15,-.45)];
   const linha=new T.CatmullRomCurve3(vertices);
   mesh(new T.TubeGeometry(linha,44,.28,9,false),verniz,0,0,0,b,false);
   mesh(new T.TubeGeometry(linha,44,.139,7,false),neon,0,0,.232,b,false);
   for(const s of [-1,1]){
    const x=s*8.18;
    const boia=mesh(new T.CylinderGeometry(.56,.95,1.3,16),matte(cor),x,.03,0,b,false);
    const friso=mesh(cyl,branco,x,.32,0,b,false);friso.scale.set(.677,.19,.677);
    const aro=mesh(cyl,verniz,x,-.46,0,b,false);aro.scale.set(.98,.21,.98);
    glow(b,x,.9,0,cor,2.5,3.5,.82);
    const r=mesh(plane,flat(cor,{map:gaussian,transparent:true,opacity:.65,depthWrite:false}),x,-.60,2,b,false);
    r.rotation.x=-PI/2;r.scale.set(2.7,12,1);lampadas.push(r);
   }
   const mapa=texture(512,512,(ctx,w)=>{
    ctx.fillStyle=j?'#ffbb55':'#56ffde';ctx.beginPath();ctx.arc(256,256,247,0,TAU);ctx.fill();
    ctx.strokeStyle='#0a2339';ctx.lineWidth=10;ctx.stroke();
    ctx.fillStyle='#071827';ctx.textAlign='center';ctx.font='900 384px Arial';ctx.fillText(letra,256,394);
   });
   const bandeira=mesh(plane,flat(0xffffff,{map:mapa,transparent:true,alphaTest:.3}),0,7.93,.46,b,false);
   bandeira.scale.setScalar(4.05);bandeiras.push(bandeira);
   const r=mesh(plane,flat(cor,{map:gaussian,transparent:true,depthWrite:false,opacity:.5}),0,-.604,0,b,false);
   r.rotation.x=-PI/2;r.scale.set(21,3,1)
  }
 }
 function mostrar(z,t){
  if(!g)criar();g.position.set(122,0,z);g.visible=true;
  for(const b of bandeiras)b.position.y=7.93+.13*Math.sin(t*2.6);
  lampadas.forEach((o,j)=>o.material.opacity=.47+.2*Math.sin(t*6+j))
 }
 function ocultar(){if(g)g.visible=false}
 return {mostrar,ocultar}
})();
