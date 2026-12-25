'use strict';
// Clima visual da cidade. As grandezas das missões e do motor pertencem à simulação.
const climaOrla=(()=>{
 let alvo=0,nivel=0,ultimaLuz=null;
 const efeitos=group(),relogio={value:0},forca=temporalCosta;
 efeitos.name='Precipitação na orla';efeitos.visible=false;
 const reduz=matchMedia('(prefers-reduced-motion: reduce)');
 let semente=16731;
 function sorte(){semente=(1664525*semente+1013904223)>>>0;return semente/4294967296}
 // Textura periódica de poças e agregado do asfalto. Não consome a semente da cidade.
 function umidade(){
  const n=256,data=new Uint8Array(n*n*4),rnd=new Float32Array(n*n);
  for(let i=0;i<rnd.length;i++)rnd[i]=sorte();
  function amostra(u,v,k){
   const x=u*k,y=v*k,i=x|0,j=y|0;
   let a=x-i,b=y-j;a*=a*(3-2*a);b*=b*(3-2*b);
   const x1=(i+1)%k,y1=(j+1)%k;
   return mix(mix(rnd[i+j*n],rnd[x1+j*n],a),mix(rnd[i+y1*n],rnd[x1+y1*n],a),b);
  }
  for(let y=0;y<n;y++)for(let x=0;x<n;x++){
   const u=x/n,v=y/n,i=4*(x+y*n);
   data[i]=255*(.43*amostra(u,v,4)+.28*amostra(u,v,11)+.17*amostra(u,v,23)+.12*amostra(u,v,75));
   data[i+1]=255*(.56*amostra(u,v,35)+.44*sorte());
   data[i+2]=255*sorte();data[i+3]=255;
  }
  const mapa=new T.DataTexture(data,n,n);
  mapa.wrapS=mapa.wrapT=T.RepeatWrapping;mapa.generateMipmaps=true;
  mapa.magFilter=T.LinearFilter;mapa.minFilter=T.LinearMipmapLinearFilter;mapa.needsUpdate=true;
  return mapa;
 }
 const reflexao={value:null},usarEspelho={value:0},matriz={value:new T.Matrix4()},molhado={value:umidade()};
 const original=roadMat.onBeforeCompile;
 roadMat.onBeforeCompile=shader=>{
  original(shader);
  Object.assign(shader.uniforms,{relogio,reflexao,usarEspelho,matriz,molhado});
  shader.fragmentShader=`
   uniform float relogio,usarEspelho;
   uniform sampler2D reflexao,molhado;
   uniform mat4 matriz;
   `+shader.fragmentShader.replace('#include <opaque_fragment>',`
   if(chuva>.001){
    vec3 piso=texture2D(molhado,world.xz*.087).rgb;
    vec3 grana=texture2D(molhado,world.zx*.294).rgb;
    float longe=distance(cameraPosition,world);
    float agua=smoothstep(.405,.59,piso.r*.79+grana.r*.21+.17*curb);
    float lamina=smoothstep(.16,.95,chuva)*agua;
    float aspereza=(1.-.84*lamina)*(.55+.45*piso.g);
    float fresnel=pow(1.-abs(view.y),3.);
    vec2 ranhura=vec2(grana.b-.5,piso.g-.5);
    float ondulacao=0.;
    if(longe<28.){
     // Cada gota forma uma onda curta, presa à superfície e não à câmera.
     vec2 ponto=world.xz*1.66;
     vec2 rd=texture2D(molhado,(floor(ponto)+.5)/256.).gb;
     vec2 d=fract(ponto)-.5-(rd-.5)*.48;
     float vida=fract(relogio*(2.+rd.y)+rd.x*7.15);
     float arco=length(d)-(.16+.135*rd.x)*vida;
     float banda=clamp(longe*.0028,.014,.052);
     ondulacao=(1.-smoothstep(.0,banda,abs(arco)))*(1.-vida)*(1.-smoothstep(6.,24.,longe));
     ranhura+=d*ondulacao*8.;
    }
    // A rugosidade alarga os reflexos das luzes. As poças preservam detalhes.
    vec3 ceu=mix(vec3(.228,.31,.391),vec3(.019,.043,.086),night);
    vec3 refletido=ceu*(.25+.65*fresnel);
    if(usarEspelho>.5){
     vec4 p=matriz*vec4(world,1.);
     vec2 uv=p.xy/max(p.w,.001)*.5+.5;
     vec2 borda=min(uv,1.-uv);
     float peso=smoothstep(0.,.04,min(borda.x,borda.y));
     vec2 distorcao=ranhura*vec2(.009,.061)*aspereza;
     uv+=distorcao;
     vec2 filtro=vec2(.0008,.012*aspereza+.0016);
     vec3 cor=texture2D(reflexao,uv).rgb*.40;
     cor+=(texture2D(reflexao,uv-filtro).rgb+texture2D(reflexao,uv+filtro).rgb)*.20;
     cor+=(texture2D(reflexao,uv-2.9*filtro).rgb+texture2D(reflexao,uv+2.9*filtro).rgb)*.10;
     refletido=mix(refletido,cor*(.84+.52*night),peso);
    }
    vec3 baseMolhada=outgoingLight*mix(.59,.32,agua);
    float espelho=(.06+.44*fresnel)*(.40+.71*agua)*(.73+.53*grana.g);
    baseMolhada+=refletido*espelho;
    baseMolhada+=ondulacao*(.018+.118*agua)*(.87-.44*night);
    outgoingLight=mix(outgoingLight,baseMolhada,chuva);
   }
   #include <opaque_fragment>`);
 };
 roadMat.needsUpdate=true;

 // Uma câmera abaixo da pista enxerga só o semiespaço acima do pavimento.
 // A projeção fica junto da imagem capturada para mantê-la ancorada entre atualizações.
 const virtual=new T.PerspectiveCamera(),norte=V(),mirar=V(),normal=V(0,1,0);
 const plano=new T.Plane(),clip=new T.Vector4(),canto=new T.Vector4();
 const ultima=V(),rotacao=new T.Quaternion();
 let buffer=null,anterior=-100,ultimaNoite=null,cabine;
 function renderEspelho(t){
  usarEspelho.value=0;
  if(eco||nivel<.022||camera.position.y<.13)return;
  const w=renderer.domElement.width,h=renderer.domElement.height;
  const escala=Math.min(.55,Math.sqrt(226000/(w*h)));
  const largura=Math.max(32,Math.round(w*escala)),altura=Math.max(32,Math.round(h*escala));
  if(!buffer){
   buffer=new T.WebGLRenderTarget(largura,altura,{depthBuffer:true,stencilBuffer:false});
   buffer.texture.name='Espelho da pista';reflexao.value=buffer.texture;
  }
  usarEspelho.value=1;
  const movimento=ultima.distanceToSquared(camera.position),giro=rotacao.angleTo(camera.quaternion);
  const intervalo=movimento>.018||giro>.003?1/25:1/12;
  if(t>=anterior&&t-anterior<intervalo&&movimento<2.7&&giro<.044&&ultimaNoite===noite&&
   buffer.width===largura&&buffer.height===altura)return;
  buffer.setSize(largura,altura);
  ultima.copy(camera.position);rotacao.copy(camera.quaternion);ultimaNoite=noite;anterior=t;
  virtual.position.copy(camera.position);virtual.position.y*=-1;
  camera.getWorldDirection(mirar);mirar.y*=-1;mirar.add(virtual.position);
  norte.set(0,1,0).applyQuaternion(camera.quaternion);norte.y*=-1;
  virtual.up.copy(norte);virtual.lookAt(mirar);virtual.updateMatrixWorld();
  virtual.projectionMatrix.copy(camera.projectionMatrix);
  // Substitui o plano de corte próximo pelo plano oblíquo da rua na câmera refletida.
  plano.set(normal,-.05).applyMatrix4(virtual.matrixWorldInverse);
  clip.set(plano.normal.x,plano.normal.y,plano.normal.z,plano.constant);
  canto.set(Math.sign(clip.x),Math.sign(clip.y),1,1).applyMatrix4(camera.projectionMatrixInverse);
  clip.multiplyScalar(2/clip.dot(canto));
  const m=virtual.projectionMatrix.elements;
  m[2]=clip.x;m[6]=clip.y;m[10]=clip.z+1;m[14]=clip.w;
  virtual.projectionMatrixInverse.copy(virtual.projectionMatrix).invert();
  matriz.value.multiplyMatrices(virtual.projectionMatrix,virtual.matrixWorldInverse);
  const alvoAnterior=renderer.getRenderTarget(),sombras=renderer.shadowMap;
  const auto=sombras.autoUpdate,precisa=sombras.needsUpdate,visivel=terrain.visible;
  const halo=focosOrla.material.uniforms.screen;
  const tamanho=halo.value;
  if(!cabine)cabine=scene.getObjectByName('Ícaro GT · interior');
  const interior=cabine&&cabine.visible;
  try{
   terrain.visible=false;efeitos.visible=false;tintaPista.visible=false;if(interior)cabine.visible=false;
   // A impressão desfocada das copas na água só precisa da geometria de longa distância.
   coqueirosOrla.reflexo(true);
   reflexoCosta.value=1;halo.value=tamanho*escala;
   sombras.autoUpdate=sombras.needsUpdate=false;
   renderer.setRenderTarget(buffer);renderer.render(scene,virtual);
  }finally{
   renderer.setRenderTarget(alvoAnterior);sombras.autoUpdate=auto;sombras.needsUpdate=precisa;
   halo.value=tamanho;reflexoCosta.value=0;
   terrain.visible=visivel;efeitos.visible=true;tintaPista.visible=true;if(interior)cabine.visible=true;
   coqueirosOrla.reflexo(false);
  }
 }

 // O volume de gotas segue o observador, mas o vento e a queda usam coordenadas da cidade.
 const velocidade={value:V()},movimentoReduzido={value:reduz.matches?.52:1};
 const gotas=(()=>{
  const n=6100,pos=new Float32Array(n*6),dados=new Float32Array(n*4);
  for(let i=0;i<n;i++){
   const x=sorte()*31,y=sorte()*19,z=sorte()*31,u=sorte();
   pos.set([x,y,z,x,y,z],i*6);dados.set([0,u,1,u],i*4);
  }
  const g=new T.BufferGeometry();
  g.setAttribute('position',new T.BufferAttribute(pos,3));g.setAttribute('fase',new T.BufferAttribute(dados,2));
  const m=new T.ShaderMaterial({
   transparent:true,depthWrite:false,uniforms:{forca,relogio,velocidade,night,movimentoReduzido},
   vertexShader:`
   attribute vec2 fase;uniform float relogio,forca,night,movimentoReduzido;
   uniform vec3 velocidade;varying vec4 tint;
   void main(){
    float k=fase.y;
    vec3 v=vec3(-1.9-1.3*k,-12.-k*6.,1.7);
    vec3 p=mod(position+v*relogio-(cameraPosition-vec3(15.5,4.,15.5)),vec3(31.,19.,31.));
    p+=cameraPosition-vec3(15.5,4.,15.5);
    p-=(v-velocidade*.72)*fase.x*(.011+.017*k)*movimentoReduzido;
    vec4 eye=viewMatrix*vec4(p,1.);
    float d=length(eye.xyz);
    float alpha=smoothstep(.92,3.8,d)*(1.-smoothstep(8.,15.4,d))*smoothstep(.015,.28,p.y);
    alpha*=forca*movimentoReduzido*(.078+.357*k)*(.96-.81*fase.x);
    tint=vec4(mix(vec3(.82,.91,1.),vec3(.52,.69,.89),night),alpha);
    gl_Position=projectionMatrix*eye;
   }`,
   fragmentShader:`varying vec4 tint;void main(){gl_FragColor=tint;}`
  });
  const o=new T.LineSegments(g,m);o.frustumCulled=false;o.renderOrder=6;efeitos.add(o);
  o.name='Precipitação · chuva exterior';
  abrigo58.proteger(o,'p');return o;
 })();
 // Aerossol e gotas levantadas pelos dois pneus traseiros. A esteira aumenta com a velocidade.
 const borrifo=(()=>{
  const g=new T.BufferGeometry(),p=new Float32Array(560*3);
  for(let i=0;i<p.length;i++)p[i]=sorte();
  g.setAttribute('position',new T.BufferAttribute(p,3));
  const m=new T.ShaderMaterial({
   transparent:true,depthWrite:false,uniforms:{forca,relogio,night,ritmo:{value:0},tela:{value:0}},
   vertexShader:`
   uniform float forca,relogio,night,ritmo,tela;varying vec4 tint;
   void main(){
    float a=fract(position.x+relogio*(1.85+position.y*1.8));
    float lado=position.z>.5?1.:-1.;
    float v=clamp(abs(ritmo)/26.,0.,1.);
    float nevoa=step(.76,position.y);
    vec3 p=vec3(lado*(.87+a*(.11+fract(position.z*2.))*1.25),
     .06+a*(1.-a)*v*3.1*position.y,
     sign(ritmo)*(1.56+a*(.54+v*(2.3+position.y*1.3))));
    vec4 eye=modelViewMatrix*vec4(p,1.);
    gl_Position=projectionMatrix*eye;
    gl_PointSize=clamp(tela*(.012+.027*position.y+nevoa*.41*a)/max(-eye.z,.1),1.,86.);
    tint=vec4(mix(vec3(.78,.86,.93),vec3(.45,.54,.69),night),
     (1.-a)*forca*v*mix(.63,.134,nevoa));
   }`,
   fragmentShader:`varying vec4 tint;void main(){
    vec2 p=gl_PointCoord-.5;gl_FragColor=vec4(tint.rgb,tint.a*exp(-dot(p,p)*15.));
   }`
  });
  const o=new T.Points(g,m);o.frustumCulled=false;o.renderOrder=5;efeitos.add(o);
  o.name='Precipitação · rodas';
  abrigo58.proteger(o,'(modelMatrix*vec4(p,1.)).xyz');return o;
 })();

 // Uma única chamada desenha os dois fachos e os dois reflexos de lanterna de cada carro próximo.
 const luzes=(()=>{
  const g=new T.PlaneGeometry(1,1);g.rotateX(-PI/2);
  const m=new T.ShaderMaterial({
   transparent:true,blending:T.AdditiveBlending,depthWrite:false,uniforms:{forca,night,molhado},
   vertexShader:`
   varying vec2 tc;varying vec3 tipo;varying vec3 wp;
   void main(){
    wp=(instanceMatrix*vec4(position,1.)).xyz;
    tc=uv;tipo=instanceColor;
    gl_Position=projectionMatrix*viewMatrix*vec4(wp,1.);
   }`,
   fragmentShader:`
   uniform float forca,night;uniform sampler2D molhado;
   varying vec2 tc;varying vec3 tipo;varying vec3 wp;
   void main(){
    float t=tc.y,x=abs(tc.x-.5);
    float mescla=texture2D(molhado,wp.xz*.22).b;
    float faixa=smoothstep(.025,.165,t)*(1.-smoothstep(.27,1.,t));
    float halo=exp(-6.*x*x/(t*.4+.03))*faixa;
    float brilho=exp(-x*(23.+mescla*34.))*faixa;
    float freio=tipo.y;
    vec3 cor=mix(vec3(.79,.87,1.),vec3(1.,.022,.007),tipo.x);
    float molhada=(halo*.16+brilho*.89)*(.27+1.42*mescla)*forca;
    float amplo=halo*night*(tipo.x>.5?.07:.22);
    gl_FragColor=vec4(cor,(molhada+amplo)*freio*tipo.z*(1.-.21*tipo.x));
   }`
  });
  const o=new T.InstancedMesh(g,m,4*(traffic.length+10));
  o.frustumCulled=false;o.renderOrder=1;o.count=0;efeitos.add(o);return o;
 })();
 const tom=new T.Color(),modelo=new T.Object3D();
 function farois(){
  let n=0;
  function projetar(obj,piloto,freando){
   const {x,z}=obj.position,a=obj.rotation.y;
   const d=Math.hypot(x-camera.position.x,z-camera.position.z);
   if(d>65)return;
   const sin=Math.sin(a),cos=Math.cos(a),fade=1-clamp((d-30)/35,0,1);
   for(let i=0;i<4;i++){
    const tras=i>=2,lado=i%2===0?.674:-.674;
    const h=tras?3.86:piloto?7.2:8.7,l=(tras?1:-1)*(1.65+h*.5);
    modelo.position.set(x+lado*cos+l*sin,.032,z-lado*sin+l*cos);
    modelo.rotation.set(0,tras?a+PI:a,0);modelo.scale.set(tras?1.74:3.28,1,h);modelo.updateMatrix();
    luzes.setMatrixAt(n,modelo.matrix);
    tom.setRGB(+tras,tras?freando?1.31:.67:piloto?.29:.64,fade);
    luzes.setColorAt(n++,tom);
   }
  }
  if(carro.visible)projetar(carro,true,typeof braking!=='undefined'&&braking);
  for(const v of traffic)if(v.car.visible)projetar(v.car,false,v.freando);
  if(typeof via46!=='undefined')via46.refletir(projetar);
  luzes.count=n;luzes.visible=n>0;
  if(n)luzes.instanceMatrix.needsUpdate=luzes.instanceColor.needsUpdate=true;
 }

 const cor=new T.Color(),mesclar=(dest,a,b,k)=>dest.set(a).lerp(cor.set(b),k);
 const serras=[scene.getObjectByName('serra0'),scene.getObjectByName('serra1')];
 function luzAmbiente(){
  const k=nivel;
  mesclar(scene.fog.color,noite?0x372d55:0xf8bda1,noite?0x263651:0xb0bfc8,k);
  scene.fog.density=.00314+k*(noite?.00242:.00339);
  mesclar(hemi.color,noite?0x819fff:0xfff8ed,noite?0x8abaff:0xcfebff,k);
  mesclar(hemi.groundColor,noite?0xac85cb:0xedc6c4,noite?0x8c75a3:0x91a4b4,k);
  hemi.intensity=noite?.62+.14*k:1.49+.53*k;
  mesclar(sun.color,noite?0x82ccff:0xffdfaa,noite?0x8db4e0:0xf6dec6,k);
  sun.intensity=noite?.85-.45*k:2.9-2.12*k;
  mesclar(serras[0].material.color,noite?0x34274d:0xce948e,noite?0x152639:0x627789,k);
  mesclar(serras[1].material.color,noite?0x473157:0xeaaf93,noite?0x273445:0x8d9ba9,k);
  pavement.color.setScalar(1-k*.38);tintaPista.color.setScalar(1-k*.25);
  focosOrla.visible=noite||k>.36;
  headlight.intensity=noite?165:88*k;
 }
 function definir(valor,imediato=false){
  alvo=valor?1:0;
  if(imediato){
   nivel=forca.value=alvo;anterior=-100;usarEspelho.value=0;
   efeitos.visible=false;luzAmbiente();ultimaLuz=noite;
  }
 }
 // Um plantão temporário pode interromper uma transição de clima da cidade.
 function recuo(){
  const destino=alvo,chuva=nivel,hora=relogio.value;
  return ()=>{
   alvo=destino;nivel=forca.value=chuva;relogio.value=hora;
   anterior=-100;usarEspelho.value=0;efeitos.visible=noite||nivel>0;
   luzAmbiente();ultimaLuz=noite
  }
 }
 function atualizar(dt,tempo,piloto=player){
  const anteriorNivel=nivel;
  nivel=forca.value=clamp(nivel+(alvo?1:-1)*dt*(alvo?.39:.32),0,1);
  if(nivel>0||anteriorNivel>0||noite!==ultimaLuz)luzAmbiente();
  ultimaLuz=noite;efeitos.visible=noite||nivel>0;
  if(!efeitos.visible){usarEspelho.value=0;return}
  relogio.value=tempo;
  gotas.visible=nivel>.005;
  const condutor=carro.visible?carro:typeof rota46!=='undefined'&&rota46.estado?.livre?via46.carroceria:null;
  borrifo.visible=nivel>.005&&!eco&&!walking&&Math.abs(player.v)>2&&!!condutor&&!abrigo58.coberto(condutor.position);
  if(gotas.visible){
   gotas.geometry.setDrawRange(0,eco?4100:12200);
   movimentoReduzido.value=reduz.matches?.52:1;
   velocidade.value.set(-Math.sin(piloto.yaw)*piloto.v,0,-Math.cos(piloto.yaw)*piloto.v);
  }
  if(borrifo.visible){
   borrifo.position.copy(condutor.position);borrifo.rotation.copy(condutor.rotation);
   borrifo.material.uniforms.ritmo.value=player.v;
   borrifo.material.uniforms.tela.value=renderer.domElement.height*camera.projectionMatrix.elements[5]*.5;
  }
  farois();
  renderEspelho(tempo);
 }
 return {definir,atualizar,recuo,get intensidade(){return nivel}};
})();
