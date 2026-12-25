'use strict';
// Nível físico em metros a partir do fundo y = −3. Reflexo projetivo comum aos quatro poços.
const superficie35=(()=>{
 function criar(sala,estrutura){
  const alvo=new T.WebGLRenderTarget(640,384,{minFilter:T.LinearFilter,magFilter:T.LinearFilter});
  const clone=new T.PerspectiveCamera(),matriz=new T.Matrix4(),grupo=group(sala);
  const uniforme={tempo:{value:0},imagem:{value:alvo.texture},vp:{value:matriz},dreno:{value:0}};
  const material=new T.ShaderMaterial({
   uniforms:uniforme,side:T.DoubleSide,
   vertexShader:`
    varying vec3 q;varying vec4 r;uniform mat4 vp;
    void main(){
     vec4 p=modelMatrix*vec4(position,1.);
     q=p.xyz;r=vp*p;gl_Position=projectionMatrix*viewMatrix*p;
    }`,
   fragmentShader:`
    varying vec3 q;varying vec4 r;uniform float tempo,dreno;uniform sampler2D imagem;
    float hash(vec2 p){vec3 n=fract(vec3(p.xyx)*.1031);n+=dot(n,n.zyx+31.32);return fract((n.x+n.y)*n.z);}
    float ruido(vec2 p){
     vec2 i=floor(p),u=fract(p);u=u*u*(3.-2.*u);
     return mix(mix(hash(i),hash(i+vec2(1.,0.)),u.x),mix(hash(i+vec2(0.,1.)),hash(i+1.),u.x),u.y);
    }
    void main(){
     float t=tempo;
     vec2 p=q.xz;
     float a=ruido(p*3.1+vec2(.2*t,-.48*t))-.5;
     float b=ruido(p*8.2+vec2(-.68*t,a))-.5;
     float c=ruido(p*15.+vec2(b*1.4,.67*t))-.5;
     vec2 m=vec2(abs(q.x)-4.,abs(q.z)-6.);
     float borda=min(3.-abs(m.x),5.-abs(m.y));
     float dist=length(m-vec2(0.,4.45));
     float ond=sin(dist*26.-9.*t+a*4.);
     vec2 d=vec2(a+.36*b,b+.47*c)+.45*vec2(sin(5.*p.y+t),sin(6.*p.x-.9*t))*.34;
     d+=.64*ond*exp(-dist*.9)*(m-vec2(0.,4.45))/(dist+.01);
     float brilho=0.;
     vec3 dir=normalize(cameraPosition-q);
     vec3 normal=normalize(vec3(-.12*d.x,1.,-.16*d.y));
     float f=pow(1.-clamp(dot(dir,normal),0.,1.),2.8);
     vec2 uv=clamp(r.xy/r.w*.5+.5+d*vec2(.017,.032),vec2(.003),vec2(.997));
     vec3 reflexo=texture2D(imagem,uv).rgb;
     vec3 fundo=mix(vec3(.005,.033,.051),vec3(.018,.244,.25),clamp(.7+.33*a+.34*b-.20*abs(m.x),0.,1.));
     vec3 agua=mix(fundo,reflexo*1.23,.38+.55*f);
     vec3 l=normalize(vec3(m.x*.26,3.7,m.y*.18));
     brilho=pow(max(dot(normal,normalize(l+dir)),0.),141.);
     float espuma=smoothstep(.05,.48,a+c+.38*b)*exp(-max(borda,0.)*8.);
     float chorro=(.68+.35*ond+.7*c)*exp(-dist*2.)*(1.+dreno*.35);
     agua+=vec3(.37,.72,.86)*(espuma*.54+max(0.,chorro));
     agua+=brilho*vec3(.19,.38,.42);
     agua*=.61+.39*smoothstep(0.,.55,borda);
     gl_FragColor=vec4(agua,1.);
     #include <colorspace_fragment>
    }`
  });
  const espuma=[];
  for(const x of [-4,4])for(const z of [-6,6]){
   const nivel=mesh(plane,material,x,0,z,grupo,false);nivel.rotation.x=-PI/2;nivel.scale.set(6.015,10.015,1);
   const sentido=Math.sign(z);
   for(let j=0;j<3;j++){
    const onda=mesh(new T.RingGeometry(.94,1,44),flat(0xadf9ff,{transparent:true,depthWrite:false,side:T.DoubleSide}),x,.016,z+4.42*sentido,grupo,false);
    onda.rotation.x=-PI/2;espuma.push({onda,j})
   }
  }
  const fluxo=new T.BufferGeometry(),n=1700,dados=new T.BufferAttribute(new Float32Array(n*3),3);
  fluxo.setAttribute('position',dados);
  const blanco=new T.PointsMaterial({color:0xa5faff,transparent:true,opacity:.45,depthWrite:false,size:.043,map:texture(32,32,ctx=>{
   const g=ctx.createRadialGradient(16,16,1,16,16,16);g.addColorStop(0,'white');g.addColorStop(1,'#ffffff00');ctx.fillStyle=g;ctx.fillRect(0,0,32,32)
  })});
  const spray=new T.Points(fluxo,blanco);grupo.add(spray);spray.frustumCulled=false;
  function atualizar(d,t,cam,reducido,reflejar=true){
   const h=d.nivel-3,rapido=d.etapa>=3&&!d.estavel;
   grupo.position.y=h;uniforme.tempo.value=reducido?0:t;uniforme.dreno.value=rapido?1:0;
   for(const {onda,j} of espuma){
    const a=(t*.73+j/3)%1;
    onda.visible=!reducido;onda.scale.set(.15+.51*a,.12+.405*a,1);
    onda.material.opacity=(1-a)*.34
   }
   spray.visible=!reducido;
   if(spray.visible){
    for(let i=0;i<n;i++){
     const a=(i*.61803398875+t*(1.36+.42*(i%5)/4))%1,v=((i*141)%227)/227,f=1.4+.97*v;
     const x=i%2?4:-4,z=(i%4>=2?1:-1)*10.43;
     const rad=.11+.47*a*(i%11)/10;
     dados.setXYZ(i,x+rad*Math.cos(i*25.777),a*f*(1-a)*.64,z+rad*Math.sin(i*25.777))
    }
    dados.needsUpdate=true
   }
   if(!reflejar)return;
   const w=eco?432:Math.min(960,renderer.domElement.width),alto=clamp(Math.round(w/cam.aspect),256,920);
   if(alvo.width!==w||alvo.height!==alto)alvo.setSize(w,alto);
   const p=cam.position,u=V(),direcao=cam.getWorldDirection(u);
   clone.position.set(p.x,2*h-p.y,p.z);
   direcao.y*=-1;clone.up.set(0,1,0).applyQuaternion(cam.quaternion);clone.up.y*=-1;
   clone.lookAt(clone.position.clone().add(direcao));
   clone.projectionMatrix.copy(cam.projectionMatrix);clone.projectionMatrixInverse.copy(cam.projectionMatrixInverse);
   clone.updateMatrixWorld();
   matriz.multiplyMatrices(clone.projectionMatrix,clone.matrixWorldInverse);
   const destino=renderer.getRenderTarget(),auto=renderer.shadowMap.autoUpdate;
   try{
    grupo.visible=false;estrutura.pocos?.(false);
    renderer.shadowMap.autoUpdate=false;
    renderer.setRenderTarget(alvo);renderer.render(sala,clone)
   }finally{
    renderer.setRenderTarget(destino);grupo.visible=true;estrutura.pocos?.(true);renderer.shadowMap.autoUpdate=auto
   }
  }
  return {atualizar}
 }
 return {criar}
})();
