'use strict';
// Celebração cenográfica da baía. Um único lote de trilhas em perspectiva.
const show28=(()=>{
 function criar(){
  const raiz=new T.Group(),g=new T.BufferGeometry(),pts=[],data=[];
  let seed=2813;const sorte=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)>>>0)/4294967296;
  for(let i=0;i<162;i++){
   for(let j=0;j<5;j++){
    const a=2*Math.PI*sorte(),q=sorte()*2-1,r=Math.sqrt(1-q*q),v=8+sorte()*11,b=.15+sorte()*.87;
    for(let h=0;h<8;h++){
     pts.push(Math.cos(a)*r*v,q*v,Math.sin(a)*r*v);
     data.push(j,h,b)
    }
   }
  }
  g.setAttribute('position',new T.Float32BufferAttribute(pts,3));
  g.setAttribute('festa',new T.Float32BufferAttribute(data,3));
  const u={tempo:{value:0},base:{value:0},fim:{value:0},qtd:{value:0},px:{value:1},quieto:{value:0}};
  const m=new T.ShaderMaterial({uniforms:u,transparent:true,depthWrite:false,blending:T.AdditiveBlending,
   vertexShader:`
    uniform float tempo,base,fim,qtd,px,quieto;
    attribute vec3 festa;
    varying vec3 cor;
    void main(){
     float id=festa.x;
     float t=mod(tempo+4.5-id*.68,4.5)-.033*festa.y;
     t=mix(t,.68+.07*id,quieto);
     float solta=1.-exp(-max(t,0.)*1.23);
     vec3 ponto=mix(vec3(44.+9.*id,34.+mod(id,3.)*9.,-105.+id*23.),vec3(50.-id*7.,24.+mod(id,3.)*9.,base+(-32.+id*26.)),fim);
     ponto+=position*solta;
     ponto.y-=2.85*t*t;
     vec4 mv=modelViewMatrix*vec4(ponto,1.);
     gl_Position=projectionMatrix*mv;
     float k=step(0.,t)*(1.-smoothstep(.63,1.76,t))*step(id,qtd-1.);
     float trilha=exp(-festa.y*.35);
     gl_PointSize=clamp(px*(.52+festa.z*.6)*sqrt(trilha)/max(5.,-mv.z),1.,19.);
     vec3 a=mod(id,3.)<.1?vec3(1.,.5,.12):mod(id,3.)<1.5?vec3(.04,.97,.85):vec3(1.,.17,.56);
     cor=mix(a,vec3(1.),.28*trilha)*trilha*k*(festa.z+.42);
    }`,
   fragmentShader:`
    varying vec3 cor;
    void main(){
     vec2 p=gl_PointCoord-.5;
     float q=max(0.,1.-length(p)*2.);
     gl_FragColor=vec4(cor*(.35*q+2.5*q*q*q),1.);
    }`
  });
  const pontos=new T.Points(g,m);pontos.frustumCulled=false;pontos.name='Hidrovoo · constelações da orla';
  raiz.add(pontos);
  function atualizar(t,fim,n,eco,reduzir,base=0){
   u.tempo.value=t;u.fim.value=+fim;u.base.value=base;u.qtd.value=fim?5:n+2;
   u.quieto.value=+reduzir;u.px.value=renderer.domElement.height*1.21;g.setDrawRange(0,eco?3360:6480)
  }
  return {raiz,atualizar}
 }
 return {criar}
})();
