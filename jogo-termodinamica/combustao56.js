'use strict';
// Ícaro GT · luminosidade dos gases no escape. Este efeito não entra na
// simulação térmica. O zero de cada volume fica dentro da boca da ponteira.
const combustao56=(()=>{
 // Campo periódico de baixa resolução. O ruído usa uma sequência local,
 // independente da semente da cidade. Os quatro dutos compartilham a textura.
 function turbulencia(){
  const dados=new Uint8Array(64*64*4);
  function amostra(x,y,n,k){
   const a=Math.floor(x),b=Math.floor(y);
   function nivel(i,j){
    let v=Math.imul((i%n)+17,8734973)^Math.imul((j%n)+31,1896337)^Math.imul(k+11,2618189);
    v=Math.imul(v^v>>>16,0x7feb352d);v=Math.imul(v^v>>>15,0x846ca68b);
    return (v^v>>>16)&255
   }
   const ss=t=>t*t*(3-2*t),u=ss(x-a),v=ss(y-b);
   return (1-v)*((1-u)*nivel(a,b)+u*nivel(a+1,b))+v*((1-u)*nivel(a,b+1)+u*nivel(a+1,b+1))
  }
  for(let j=0;j<64;j++)for(let i=0;i<64;i++){
   const id=4*(j*64+i);
   for(let k=0;k<3;k++){
    const x=i/64,y=j/64;
    dados[id+k]=.59*amostra(x*5,y*5,5,k)+.28*amostra(x*11,y*11,11,k+3)+.13*amostra(x*23,y*23,23,k+6)
   }
   dados[id+3]=255
  }
  const mapa=new T.DataTexture(dados,64,64,T.RGBAFormat);
  mapa.wrapS=mapa.wrapT=T.RepeatWrapping;mapa.magFilter=mapa.minFilter=T.LinearFilter;
  mapa.generateMipmaps=false;mapa.needsUpdate=true;return mapa
 }
 const vert=`
  attribute float bocal;
  varying vec3 ponto,visada;
  varying float fase;
  void main(){
   vec4 p=modelViewMatrix*vec4(position,1.);
   // Projeção da direção de vista nos eixos locais, inclusive no reflexo.
   mat3 m=mat3(modelViewMatrix);
   visada=vec3(dot(m[0],p.xyz),dot(m[1],p.xyz),dot(m[2],p.xyz)) /
          vec3(dot(m[0],m[0]),dot(m[1],m[1]),dot(m[2],m[2]));
   ponto=position;fase=bocal;
   gl_Position=projectionMatrix*p;
  }`;
 const frag=`
  uniform sampler2D fluxo;
  uniform float avanco,potencia;
  varying vec3 ponto,visada;
  varying float fase;
  void main(){
   // Só desenhamos a face de entrada. A interseção com a caixa determina o
   // percurso dentro do jato para qualquer ângulo da câmera.
   vec3 d=normalize(visada);
   vec3 ate=(vec3(1.,1.,.5)-sign(d)*(ponto-vec3(0.,0.,.5)))/max(abs(d),vec3(.00001));
   float passo=min(min(ate.x,ate.y),ate.z)*.125;
   vec3 p=ponto+.5*passo*d;
   vec3 energia=vec3(0.);
   float densidade=0.;
   for(int i=0;i<8;i++){
    float z=p.z;
    vec2 uv=vec2(fase+.19*p.x-.126*p.y+.11*z,.55*z+.081*p.y-avanco+fase);
    vec3 onda=texture2D(fluxo,uv).rgb*2.-1.;
    vec3 fio=texture2D(fluxo,vec2(.382*p.x+.619*p.y+fase,.953*z+.196*p.y-fase-avanco)).gbr*2.-1.;
    float mistura=smoothstep(.02,.78,z);
    vec2 desvio=(.037+.361*mistura)*(onda.xy+.25*fio.xy);
    desvio.y+=.177*z*z;
    float r=length(p.xy-desvio);
    float pulso=1.-2.*abs(fract(3.76*z+.15*onda.z)-.5);
    float raio=.349+.091*pulso*(1.-z)-.247*z*z+onda.z*(.065+.16*mistura)+fio.z*(.029+.18*mistura);
    float fim=(1.-smoothstep(.51,.94,z+.18*onda.y+.15*fio.x))*smoothstep(.0,.036,z);
    float chama=fim*(1.-smoothstep(raio-.09,raio+.038,r));
    float raiz=1.-smoothstep(.15,.61,z+.24*onda.x+.12*fio.y);
    float centro=chama*(1.-smoothstep(.025,.249,r))*(.41+.59*pulso);
    float ar=exp2(-7.4*r*r)*fim*(1.-smoothstep(.07,.63,z));
    float quente=smoothstep(.23,.56,z+.37*onda.z+.118*onda.x+.115*fio.z);
    float fulgor=smoothstep(.41,.98,.47+.24*onda.x+.85*fio.x)*mistura;
    chama*=max(.0,1.+mistura*(.9*fio.x-.28));
    vec3 tom=mix(vec3(.036,.185,1.),vec3(1.,.143,.008),quente);
    energia+=tom*chama+vec3(.84,.81,1.)*centro*raiz*1.93+
             vec3(1.,.408,.043)*(centro+chama*fulgor)*quente+vec3(.047,.099,.66)*ar*.239;
    densidade+=chama+.177*ar;
    p+=passo*d;
   }
   float alfa=1.-exp2(-densidade*passo*potencia*3.57);
   vec3 cor=1.-exp2(-energia*1.77/(densidade+.035));
   gl_FragColor=vec4(cor,alfa);
   #include <colorspace_fragment>
   gl_FragColor.rgb*=alfa*1.23;
  }`;
 function material(mapa,nome){
  const u={fluxo:{value:mapa},avanco:{value:0},potencia:{value:1}};
  const m=new T.ShaderMaterial({uniforms:u,vertexShader:vert,fragmentShader:frag,
   transparent:true,depthWrite:false,toneMapped:false,blending:T.CustomBlending,
   blendSrc:T.OneFactor,blendDst:T.OneMinusSrcAlphaFactor});
  m.name='Combustão · '+nome;return m
 }
 function volume(fase){
   // O cálculo é volumétrico. Os seis lados compartilham os oito cantos,
   // sem normais nem costuras de UV. Esta caixa não faz parte da carroceria.
   const g=new T.BufferGeometry();
   g.setAttribute('position',new T.Float32BufferAttribute([
    -1,-1,0,1,-1,0,1,1,0,-1,1,0,-1,-1,1,1,-1,1,1,1,1,-1,1,1
   ],3));
   g.setIndex([4,5,6,4,6,7,0,3,2,0,2,1,0,1,5,0,5,4,3,7,6,3,6,2,0,4,7,0,7,3,1,2,6,1,6,5]);
   g.setAttribute('bocal',new T.BufferAttribute(new Float32Array(g.attributes.position.count).fill(fase),1));
   return g
 }
 function montar(raiz,oficina=false){
  const mapa=turbulencia(),m=material(mapa,'Ícaro GT'),u=m.uniforms;
  m.addEventListener('dispose',()=>mapa.dispose());
  const tubos=[];
  for(const s of [-1,1])for(let i=0;i<2;i++){
   const x=oficina?.538+i*.173:.562+i*.169;
   const g=volume(.017+tubos.length*.233);
   const o=mesh(g,m,s*x,oficina?.322:.261,oficina?2.339:2.328,raiz,false);
   o.userData.jato56=true;o.name='Gases de escape '+(tubos.length+1);
   o.receiveShadow=false;o.renderOrder=3;
   o.scale.set(.117,.117,.4);tubos.push(o)
  }
  raiz.visible=false;
  return function soprar(t,ativo,alto,reduzido,carga=1){
   raiz.visible=ativo&&!reduzido;
   if(!raiz.visible)return;
   u.avanco.value=t*1.27%1;
   u.potencia.value=.61+.39*carga;
   for(let i=0;i<tubos.length;i++){
    const o=tubos[i];
    const pulso=.125*Math.sin(24*t+i*2.29)+.087*Math.sin(43*t+i*1.37);
    o.scale.z=(oficina?.39+.315*carga:.401)*(1+pulso);
    o.position.z=alto?2.339:2.328
   }
  }
 }
 // Jatos duplos dos adversários e esportivos. A potência afeta somente a
 // emissão. Os dois volumes ficam presos ao monocoque, inclusive na frenagem.
 let texturaDupla;
 const bocais=[];
 function duplo(p,rs){
  texturaDupla??=turbulencia();
  const m=material(texturaDupla,rs?'Duna RS':'Aurora GT'),o=[];
  for(let i=0;i<2;i++){
   const s=i?1:-1;
   bocais[i]??=volume(.24+i*.423);
   const tubo=mesh(bocais[i],m,(rs?.512:.633)*s,rs?.51:.365,rs?2.297:2.335,p,false);
   tubo.name='turbo';tubo.userData.jato56=true;tubo.receiveShadow=false;tubo.renderOrder=3;
   tubo.scale.set(rs?.161:.148,rs?.161:.122,.41);tubo.rotation.y=rs?0:s*.168;
   tubo.visible=false;o.push(tubo)
  }
  return function(t,ativo,carga){
   for(let i=0;i<2;i++){
    o[i].visible=ativo;
    if(ativo)o[i].scale.z=(.359+.128*carga)*(1+.14*Math.sin(t*31+i*3.61)+.072*Math.cos(t*52-i*.967))
   }
   if(ativo){
    m.uniforms.avanco.value=t*(rs?1.41:1.285)%1;
    m.uniforms.potencia.value=.64+.342*carga
   }
  }
 }
 return {montar,duplo}
})();
