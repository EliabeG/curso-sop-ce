'use strict';
// A paleta indica a temperatura calculada apenas nas três janelas circulares.
// Contraste do restante da cena e linhas de varredura são ilustração do aparelho.
const visorIR=(()=>{
 let rt=null;
 const tela=new T.Scene(),lente=new T.OrthographicCamera(-1,1,1,-1,0,2);
 const vars={base:{value:null},forma:{value:1},raio:{value:0},centros:{value:new T.Vector3()},temp:{value:new T.Vector3()},foco:{value:0},t:{value:0}};
 const mat=new T.ShaderMaterial({uniforms:vars,depthWrite:false,depthTest:false,
 vertexShader:`varying vec2 u;void main(){u=uv;gl_Position=vec4(position.xy,0.,1.);}`,
 fragmentShader:`varying vec2 u;
 uniform sampler2D base;
 uniform float forma,raio,foco,t;
 uniform vec3 centros,temp;
 vec3 escala(float v){
  vec3 a=mix(vec3(.06,.06,.24),vec3(.33,.17,.73),smoothstep(.0,.30,v));
  a=mix(a,vec3(.94,.15,.43),smoothstep(.22,.59,v));
  a=mix(a,vec3(1.,.59,.11),smoothstep(.53,.78,v));
  return mix(a,vec3(1.,1.,.68),smoothstep(.72,1.,v));
 }
 void main(){
  vec2 q=(u-.5)*vec2(1.,1./forma);
  vec3 rgb=texture2D(base,u).rgb;
  float y=pow(max(.002,dot(rgb,vec3(.299,.587,.114))),.4);
  vec3 fundo=mix(vec3(.011,.02,.097),vec3(.23,.40,.64),y*.96);
  vec3 valor=fundo;
  for(int k=0;k<3;k++){
    float d=length((u-vec2(centros[k],.5))*vec2(1.,1./forma))/raio;
    float e=clamp((temp[k]-30.)/60.,0.,1.);
    vec3 c=escala(e);
    valor+=.52*c*exp(-abs(d-.64)*2.7);
    valor=mix(valor,c*(.92+.15*y),1.-smoothstep(.93,1.04,d));
    valor+=vec3(.078,.15,.19)*(1.-smoothstep(.0,.022,abs(d-1.083)));
  }
  float l=length((u-vec2(foco,.5))*vec2(1.,1./forma))/raio;
  valor+=vec3(.22,.86,.84)*(1.-smoothstep(.0,.022,abs(l-1.22)));
  valor+=vec3(.05,.22,.23)*exp(-abs(u.y-fract(t*.32))*62.);
  valor*=1.-.42*length(u-.5);
  valor+=.016*sin(gl_FragCoord.y*2.13);
  gl_FragColor=vec4(valor,1.);
 }`});
 tela.add(new T.Mesh(new T.PlaneGeometry(2,2),mat));
 function render(t,geom,lista,alvo){
  const tamanho=renderer.getDrawingBufferSize(new T.Vector2());
  if(!rt)rt=new T.WebGLRenderTarget(tamanho.x,tamanho.y);
  rt.setSize(tamanho.x,tamanho.y);
  vars.base.value=rt.texture;vars.forma.value=camera.aspect;vars.t.value=t;
  vars.centros.value.fromArray(geom.centros);vars.raio.value=geom.raio;vars.temp.value.fromArray(lista);
  vars.foco.value=geom.centros[alvo];
  renderer.setRenderTarget(rt);renderer.render(scene,camera);renderer.setRenderTarget(null);
  renderer.render(tela,lente);
 }
 function soltar(){if(rt){rt.dispose();rt=null;vars.base.value=null}}
 return {render,soltar};
})();
