'use strict';
// Luz e câmera de Costa Clara. Os passes trabalham com a imagem da cidade
// antes da interface. Nenhum efeito participa da termografia ou da simulação.
const opticaOrla=(()=>{
 const gl2=renderer.capabilities.isWebGL2;
 const hdr=gl2&&renderer.extensions.has('EXT_color_buffer_float');
 const grande=hdr?T.HalfFloatType:T.UnsignedByteType;
 const reduzir=matchMedia('(prefers-reduced-motion: reduce)');
 const alvo=(tipo=grande)=>new T.WebGLRenderTarget(2,2,{type:tipo,depthBuffer:false,stencilBuffer:false});
 const mundo=new T.WebGLRenderTarget(2,2,{type:grande,depthBuffer:true,stencilBuffer:false});
 if(hdr&&renderer.capabilities.maxSamples>=2)mundo.samples=2;
 if(gl2)mundo.depthTexture=new T.DepthTexture(2,2,T.UnsignedIntType);
 const focos=alvo(),suave=alvo(),largo=alvo(),tela=new T.Scene(),cam=new T.OrthographicCamera(-1,1,1,-1,0,2);
 const geo=new T.BufferGeometry();
 geo.setAttribute('position',new T.Float32BufferAttribute([-1,-1,0,3,-1,0,-1,3,0],3));
 const uni={cor:{value:null},pixel:{value:new T.Vector2()},centro:{value:new T.Vector2()},bokeh:{value:0},
  profundidade:{value:mundo.depthTexture},perto:{value:.09},longe:{value:1400},chuva:temporalCosta,night,
  halo:{value:suave.texture},fundo:{value:largo.texture},exposicao:{value:1},forca:{value:0},
  estilo:{value:0},foco:{value:8},abertura:{value:0},tempo:skyTime,altura:{value:1}};
 function material(f){
  return new T.ShaderMaterial({depthTest:false,depthWrite:false,uniforms:uni,
   vertexShader:'varying vec2 u;void main(){gl_Position=vec4(position.xy,0.,1.);u=.5+.5*position.xy;}',
   fragmentShader:`varying vec2 u;
    uniform sampler2D cor;uniform vec2 pixel;
    uniform float night,chuva;
    float brilho(vec3 c){return dot(c,vec3(.249,.656,.095));}
    `+f});
 }
 // Extração e espalhamento das fontes luminosas em duas escalas.
 const extrair=material(`
  vec3 luz(vec2 p){
   vec3 c=clamp(texture2D(cor,p).rgb,0.,3.6);
   float l=max(brilho(c),max(c.r,c.b)*.69);
   return c*smoothstep(mix(.64,.32,night),mix(1.15,.81,night),l);
  }
  void main(){
   vec2 d=pixel*1.07;
   gl_FragColor=vec4((luz(u+d)+luz(u-d)+luz(u+vec2(d.x,-d.y))+luz(u+vec2(-d.x,d.y)))*.25,1.);
  }`);
 const espalhar=material(`
  void main(){
   vec3 c=texture2D(cor,u).rgb*.22;
   for(int i=0;i<8;i++){
    float a=float(i)*.7853982+.169;
    vec2 d=vec2(cos(a),sin(a));
    c+=texture2D(cor,u+pixel*d*1.65).rgb*.063;
    c+=texture2D(cor,u+pixel*d*3.55).rgb*.0345;
   }
   gl_FragColor=vec4(c,1.);
  }`);
 const lente=material(`
  uniform sampler2D profundidade,halo,fundo;
  uniform float perto,longe,altura,exposicao,forca,estilo,foco,abertura,tempo;
  uniform vec2 centro;
  float z(vec2 p){
   return perto*longe/max(.00001,longe-texture2D(profundidade,p).x*(longe-perto));
  }
  // Profundidade linear. Em pares opostos, uma superfície inclinada compensa a si própria.
  float sombra(vec2 p,float base,vec2 r,float raio){
   vec2 dif=vec2(base-z(p+r),base-z(p-r));
   vec2 v=dif/(abs(dif)+raio*.27);
   v*=1.-smoothstep(vec2(raio*1.03),vec2(raio*3.3),abs(dif));
   return clamp(v.x+v.y-.057,0.,1.);
  }
  float oclusao(float d){
   if(d>88.||d<.21)return 1.;
   // Em tela próxima, uma amostra fixa a 45 px copiava a silhueta de
   // cada perna, maçaneta e luminária sobre a superfície vizinha.
   float interiorProximo=1.-smoothstep(8.,28.,d);
   float raio=mix(clamp(d*.064,.16,.91),clamp(d*.038,.068,.40),interiorProximo);
   vec2 r=pixel*clamp(altura*raio/d,2.6,mix(21.,8.1,interiorProximo));
   vec2 dir=vec2(.38268,.92388);
   float g=fract(52.982*fract(dot(gl_FragCoord.xy,vec2(.06711056,.00583715))));
   r*=.74+.37*g;
   float fase=1.9*g;
   dir=vec2(cos(fase),sin(fase));
   float s=0.;
   for(int i=0;i<6;i++){
    s+=sombra(u,d,dir*r*(.15+.156*float(i)),raio);
    dir=mat2(-.737,.676,-.676,-.737)*dir;
   }
   return 1.-min(.36,mix(.154,.088,interiorProximo)*s)*(1.-smoothstep(42.,88.,d));
  }
  // Alisa as bordas em torno do centro preservando o detalhe dos materiais.
  vec3 borda(vec3 c){
   vec2 h=pixel*.65;
   vec3 a=texture2D(cor,u+h).rgb;
   vec3 b=texture2D(cor,u-h).rgb;
   vec3 e=texture2D(cor,u+vec2(-h.x,h.y)).rgb;
   vec3 f=texture2D(cor,u+vec2(h.x,-h.y)).rgb;
   vec4 l=sqrt(max(vec4(0.),vec4(brilho(a),brilho(b),brilho(e),brilho(f))));
   float dif=max(max(l.x,l.y),max(l.z,l.w))-min(min(l.x,l.y),min(l.z,l.w));
   if(dif<.075)return c;
   vec2 grad=vec2(l.x-l.y+l.w-l.z,l.x-l.y+l.z-l.w);
   vec2 linha=vec2(grad.y,-grad.x)/max(.21,length(grad))*pixel;
   vec3 alisado=.5*(texture2D(cor,u+linha*.64).rgb+texture2D(cor,u-linha*.64).rgb);
   return mix(c,alisado*.82+(a+b+e+f)*.045,smoothstep(.075,.29,dif)*.74);
  }
  vec3 retrato(float d,vec3 c){
   float cro=clamp(1.-foco/d,-1.,1.);
   float r=abs(cro)*abertura;
   if(r<.44)return c;
   vec3 soma=c;float pesos=1.;
   vec2 dir=vec2(1.,0.);
   for(int i=0;i<24;i++){
    dir=mat2(-.73737,.67549,-.67549,-.73737)*dir;
    vec2 q=u+dir*pixel*r*sqrt((float(i)+.5)/24.);
    float a=z(q);
    float w=d<foco?1.:smoothstep(.0,.23,(a-foco)/foco)+.045;
    soma+=texture2D(cor,q).rgb*w;pesos+=w;
   }
   return soma/pesos;
  }
  vec3 revelar(vec3 c){
   // Curva de revelação com compressão gradual dos realces em luz linear.
   c=max(c,vec3(.0))*exposicao;
   float l=max(.00001,brilho(c));
   float a=(l*(2.00*l+.39))/(l*(1.76*l+.92)+.48);
   c*=mix(1.,a/l,.925);
   c=mix(c,vec3(brilho(c)),.31*smoothstep(.73,2.1,l));
   c=pow(clamp(c,0.,1.),vec3(.455));
   vec3 sombra=mix(vec3(.014,.034,.050),vec3(.016,.022,.049),night);
   float luz=brilho(c);
   c+=sombra*(1.-smoothstep(.03,.36,luz));
   c=mix(vec3(luz),c,1.035-.05*chuva);
   c=(c-.42)*1.065+.42;
   if(estilo==1.)c=vec3(brilho(c))*vec3(1.,.985,.965)*1.075-.03;
   if(estilo==2.)c=c*vec3(1.13,1.,.86)+vec3(.032,.012,.046);
   if(estilo==3.)c=c*vec3(.88,1.01,1.07)+vec3(.07,.015,.056)*(1.-luz);
   return c;
  }
  void main(){
   float d=z(u);
   vec3 c=borda(texture2D(cor,u).rgb);
   if(abertura>.0)c=retrato(d,c);
   if(forca>.01&&d>4.){
    vec2 dir=u-centro;
    float bord=smoothstep(.19,.72,length(dir));
    vec3 arrasto=vec3(0.);
    vec2 k=dir*forca*bord*.003;
    for(int j=1;j<=6;j++)arrasto+=texture2D(cor,u-float(j)*k).rgb;
    c=mix(c,arrasto/6.,bord*forca*smoothstep(4.,9.,d)*.73);
   }
   c*=oclusao(d);
   vec3 vaz=texture2D(halo,u).rgb*.69+texture2D(fundo,u).rgb*.53;
   c+=vaz*mix(.048,.162,night);
   vec3 finalCor=revelar(c);
   vec2 a=u-.5;
   finalCor*=1.-.38*dot(a,a);
   float grana=fract(52.982*fract(dot(gl_FragCoord.xy,vec2(.0671,.005837))));
   finalCor+=(grana-.5)*.011;
   gl_FragColor=vec4(finalCor,1.);
  }`);
 const quad=new T.Mesh(geo,lente);quad.frustumCulled=false;tela.add(quad);
 function passo(mat,src,out){
  uni.cor.value=src.texture;uni.pixel.value.set(1/src.width,1/src.height);quad.material=mat;
  renderer.setRenderTarget(out);renderer.render(tela,cam);
 }
 const zero={value:0};
 let desligado=false;
 try{desligado=localStorage.getItem('orla-lente')==='direto'}catch{}
 function trocar(){
  desligado=!desligado;
  try{localStorage.setItem('orla-lente',desligado?'direto':'cinema')}catch{}
 }
 // Composição opcional de primeiro plano. Compartilha profundidade e pós-processamento.
 function compor(cena,cam,frente){
  renderer.render(cena,cam);
  if(frente){
   const auto=renderer.autoClear;
   try{renderer.autoClear=false;renderer.render(frente,cam)}finally{renderer.autoClear=auto}
  }
 }
 function render(foto=null,cena=scene,cameraLocal=camera,frente=null){
  const interior=cena!==scene;
  uni.night=interior?zero:night;uni.chuva=interior?zero:temporalCosta;
  if(!gl2||desligado||eco){
   compor(cena,cameraLocal,frente);return
  }
  const w=renderer.domElement.width,h=renderer.domElement.height;
  mundo.setSize(w,h);focos.setSize(Math.max(1,w>>2),Math.max(1,h>>2));suave.setSize(focos.width,focos.height);largo.setSize(Math.max(1,w>>4),Math.max(1,h>>4));
  const info=renderer.info,ant=info.autoReset;
  info.autoReset=false;info.reset();
  try{
   uni.altura.value=h*cameraLocal.projectionMatrix.elements[5]*.5;
   uni.perto.value=cameraLocal.near;uni.longe.value=cameraLocal.far;
   uni.centro.value.set(.5,.535);
   uni.exposicao.value=(foto?2**foto.ev:1)*(interior?1:noite?1.03:.946);
   uni.estilo.value=foto?foto.estilo:0;
   uni.abertura.value=foto?foto.desfoque*h/900:0;
   uni.foco.value=foto?foto.foco:8;
   uni.forca.value=interior||foto||walking||intro||showroom||paused||reduzir.matches||mode===3?0:clamp((Math.abs(player.v)-17)/38,0,1);
   reflexoCosta.value=1;
   renderer.setRenderTarget(mundo);compor(cena,cameraLocal,frente);
   reflexoCosta.value=0;
   passo(extrair,mundo,focos);
   passo(espalhar,focos,suave);
   passo(espalhar,suave,largo);
   passo(lente,mundo,null)
  }finally{reflexoCosta.value=0;info.autoReset=ant;renderer.setRenderTarget(null)}
 }
 return {render,trocar,get suporta(){return gl2},get disponivel(){return gl2&&!desligado&&!eco},get hdr(){return hdr},set desligado(x){desligado=!!x}};
})();

