'use strict';
// Jardim das águas na baía. A primeira estação abre a rosácea central.
// Cada etapa seguinte acende um par de estações, uma em cada direção da praia.
// O movimento é cenográfico e não entra nos balanços de energia das missões.
const aguasOrla=(()=>{
 const jardim=new T.Group();
 jardim.name='Costa Clara · jardim das águas';
 jardim.position.set(73,-.65,22);
 scene.add(jardim);
 const reduz=matchMedia('(prefers-reduced-motion: reduce)');
 let estado=2819457;
 function sorte(){
  estado=(Math.imul(estado,1664525)+1013904223)>>>0;
  return estado/4294967296;
 }
 // Ruído periódico próprio. A textura é compartilhada pelos veios de água e pela marola.
 const n=128,amostras=new Uint8Array(n*n*4);
 for(let k=0;k<amostras.length;k+=4){
  amostras[k]=sorte()*256;amostras[k+1]=sorte()*256;amostras[k+2]=sorte()*256;amostras[k+3]=255;
 }
 const granulo=new T.DataTexture(amostras,n,n);
 granulo.magFilter=T.LinearFilter;granulo.minFilter=T.LinearMipmapLinearFilter;
 granulo.generateMipmaps=true;granulo.wrapS=granulo.wrapT=T.RepeatWrapping;
 granulo.needsUpdate=true;
 const u={
  relogio:{value:0},nivel:{value:0},escuro:night,tormenta:temporalCosta,
  linearizado:reflexoCosta,grao:{value:granulo},focal:{value:1},trechos:{value:40},
  densidade:{value:1},visita:{value:0},alcance:{value:1},suavizar:{value:0}
 };
 // Abertura e direção são dadas no instante em que uma gota sai do bocal.
 // O arco lançado continua em voo enquanto os bicos mudam de inclinação.
 const bocais=[],lampadas=[],limites=[0],ativos=[0];
 function criarEstacao(z,etapa){
  const rei=etapa===1,x=rei?0:.56*Math.sin(z*.241);
  const sentido=z<0?-1:1;
  const altura=rei?20.6:8.8+3.91*(.5+.5*Math.cos(z*.52))+(etapa===10?1.9:0);
  function base(a,b,raio){
   lampadas.push([a,b,raio,etapa]);
  }
  // Destino horizontal efetivo no mar, altura de referência e raio do jato.
  function boca(a,b,dx,dz,h,r,tipo,fase){
   bocais.push([a,b,etapa,tipo,dx,dz,h,r,fase,sorte()*6.283,rei?1:0,sentido]);
  }
  base(x,z,rei?1.23:.648);
  boca(x,z,.263,.268,altura,rei?.286:.158,0,z*.166);
  if(rei){
   // Duas fileiras de pétalas com rotações opostas e ápices desencontrados.
   for(let k=0;k<12;k++){
    const a=k*TAU/12,b=k%2===0;
    const c=Math.cos(a),s=Math.sin(a);
    boca(.766*c,.766*s,6.55*c,6.55*s,b?10.1:6.1,b?.112:.086,b?1:2,a);
   }
  }else{
   for(const s of [-1,1]){
    boca(x+.321*s,z,s*5.711,1.743*sentido,altura*.642,.091,3,z*.168+s*.74);
   }
  }
  for(const s of [-1,1]){
   const a=x+(rei?3.827:3.48)*s;
   base(a,z,rei?.635:.401);
   // Arcos cruzados ao longo e através do eixo do parque.
   boca(a,z,-s*(rei?7.45:6.96),rei?3.79*s:1.379*s,rei?8.88:altura*.491,rei?.136:.078,4,z*.139+s);
   boca(a,z,s*1.832,rei?-6.964*s:-sentido*2.289,rei?6.491:altura*.343,rei?.121:.071,5,z*.192+s*1.23);
   if(rei){
    boca(a,z,s*1.566,6.716*s,5.94,.113,5,s*.472);
    boca(a,z,s*.818,.488,11.31,.172,0,s*1.78);
   }
  }
 }
 for(let etapa=1;etapa<=10;etapa++){
  if(etapa===1)criarEstacao(0,etapa);
  else for(const s of [-1,1])criarEstacao(s*(etapa-1)*4,etapa);
  limites.push(bocais.length);ativos.push(lampadas.length);
 }
 // Balsas baixas com anéis de bronze fosco, nicho central e lábio de aço.
 // Um só lote opaco permanece com a instalação em repouso.
 const perfil=[[.001,-.148],[.973,-.148],[1,.012],[.957,.078],[.905,.084],[.869,.101],
  [.855,.124],[.743,.126],[.717,.089],[.411,.091],[.36,.159],[.309,.167],[.263,.138],[.001,.137]];
 function disco(indices,lados){
  const g=new T.LatheGeometry(indices.map(j=>new T.Vector2(...perfil[j])),lados);
  const cores=[];
  for(let j=0;j<g.attributes.position.count;j++){
   const k=indices[j%indices.length];
   const c=new T.Color(k===6||k===7||k===11?0xab7652:k===4||k===10?0x84939a:k===12?0x3b5b6b:0x172a34);
   cores.push(c.r,c.g,c.b);
  }
  g.setAttribute('color',new T.Float32BufferAttribute(cores,3));return g;
 }
 const geoBase=disco(perfil.map((_,k)=>k),24),baseLeve=disco([1,2,4,6,9,13],12);
 const doca=new T.InstancedMesh(geoBase,new T.MeshPhongMaterial({vertexColors:true,shininess:39,specular:0x4c6468}),lampadas.length);
 const pose=new T.Object3D();
 lampadas.forEach(([x,z,r],k)=>{
  pose.position.set(x,0,z);pose.scale.set(r,1,r);pose.updateMatrix();
  doca.setMatrixAt(k,pose.matrix);
 });
 doca.name='Bocais e difusores';jardim.add(doca);
 const cabeca=`
  uniform float relogio,nivel,escuro,tormenta,linearizado,focal,trechos,densidade,visita,alcance,suavizar;
  const float circulo=6.28318531;
  const float ritmo=circulo/40.;
  float finalDaSuite(float tempo){
   float a=fract(tempo/40.);
   return step(9.5,nivel)*smoothstep(.695,.821,a)*(1.-smoothstep(.93,.999,a));
  }
  float apogeu(float tempo){
   float a=fract(tempo/40.);
   return step(9.5,nivel)*smoothstep(.794,.849,a)*(1.-smoothstep(.906,.959,a));
  }
  // A luz acompanha o tempo presente. A altura e a direção seguem a hora do lançamento.
  vec3 luz(float z,float estilo){
   float k=relogio*ritmo;
   float b=.5+.5*sin(k*2.+z*.056+.16*estilo);
   float f=.5+.5*cos(k*3.-z*.12+.35*estilo);
   vec3 oceano=mix(vec3(.072,.85,1.),vec3(.16,.31,1.),smoothstep(.1,.88,f));
   vec3 poente=mix(vec3(1.,.267,.438),vec3(1.,.7,.218),smoothstep(.23,.92,f));
   vec3 matiz=mix(oceano,poente,smoothstep(.32,.69,b));
   vec3 joia=mix(vec3(.191,.934,1.),vec3(1.,.69,.254),smoothstep(.2,.84,f));
   matiz=mix(matiz,joia,finalDaSuite(relogio)*.84);
   return mix(matiz,vec3(1.19,.831,.418),apogeu(relogio)*(.596+.295*cos(z*.393)));
  }
  float intensidade(float z,float fase,float t){
   float k=t*ritmo;
   float onda=.5+.5*sin(k*4.-z*.229+fase*.43);
   float pulso=.5+.5*cos(k*7.+z*.383-fase);
   float batida=.5+.5*cos(k*10.-abs(z)*.41);
   float grito=finalDaSuite(t);
   float sequencia=.64+.282*onda+.092*pulso;
   float coral=mix(.824+.308*batida+.115*smoothstep(.74,.99,onda),1.174,apogeu(t));
   return mix(mix(sequencia,coral,grito),.84,suavizar*.7);
  }
  vec3 corTela(vec3 c){
   return mix(c,c*c,linearizado);
  }
 `;
 const escoamento=`
  attribute vec4 bocal,curso,gesto;
  // Colunas centrais, arcos radiais, pétalas contra-rotativas, leques e arcos transversais.
  void lancar(float idade,vec3 desvio,out vec3 pos,out vec3 vel,out float progresso){
   float s=relogio-idade;
   float tipo=bocal.w;
   float z=bocal.y;
   float k=ritmo*s;
   float h=curso.z*intensidade(z,gesto.x,s);
   if(tipo<.5)h*=1.+finalDaSuite(s)*.116;
   h*=1.+desvio.z;
   float vy=sqrt(19.62*h);
   float vida=2.*vy/9.81;
   vec2 percurso=curso.xy;
   float amplitude=1.-suavizar*.78;
   if(tipo<.5){
    percurso+=amplitude*vec2(.971*sin(k*5.+gesto.x),.89*cos(k*4.+gesto.x));
   }else if(tipo<2.5){
    // Com movimento reduzido, a oscilação curta também fecha a volta sem saltos.
    float ang=mix(k*2.,.21*sin(k*2.),suavizar)*(tipo<1.5?1.:-1.);
    float c=cos(ang),d=sin(ang);
    percurso=mat2(c,d,-d,c)*percurso;
   }else{
    percurso.y+=amplitude*.617*sin(k*4.+gesto.x);
    percurso.x*=.94+amplitude*.135*sin(k*3.-gesto.x);
   }
   percurso+=desvio.xy;
   progresso=idade/vida;
   pos=vec3(bocal.x,.144,bocal.y)+vec3(percurso.x*progresso,idade*(vy-4.905*idade),percurso.y*progresso);
   vel=vec3(percurso.x/vida,vy-9.81*idade,percurso.y/vida);
  }
 `;
 const parametros={
  transparent:true,depthWrite:false,depthTest:true,uniforms:u,
  blending:T.CustomBlending,blendSrc:T.OneFactor,blendDst:T.OneMinusSrcAlphaFactor,blendEquation:T.AddEquation
 };
 function geometria(valores,tamanho){
  const g=new T.InstancedBufferGeometry();
  g.setAttribute('position',new T.Float32BufferAttribute(valores,tamanho));
  // O volume de recorte engloba a subida e a queda dos jatos deslocados pelo shader.
  g.boundingSphere=new T.Sphere(V(0,14,0),47.5);
  g.instanceCount=0;return g;
 }
 const dados=new T.InstancedInterleavedBuffer(new Float32Array(bocais.flat()),12,1);
 function fluxo(g){
  for(const [i,chave] of ['bocal','curso','gesto'].entries()){
   g.setAttribute(chave,new T.InterleavedBufferAttribute(dados,4,i*4,false));
  }
  return g;
 }
 const perfilJato=[],faces=[];
 for(let j=0;j<=52;j++){
  perfilJato.push(j,-1,0,j,1,0);
  if(j)faces.push(j*2-2,j*2-1,j*2,j*2,j*2-1,j*2+1);
 }
 const fita=fluxo(geometria(perfilJato,3));fita.setIndex(faces);
 const fioAgua=new T.ShaderMaterial({...parametros,side:T.DoubleSide,
  vertexShader:cabeca+escoamento+`
   varying vec3 cor,tex;
   varying float vapor;
   void main(){
    float idade=position.x/trechos*sqrt(curso.z)*1.112;
    float p;
    vec3 q,v;
    lancar(idade,vec3(.0),q,v,p);
    // A faixa acompanha a tangente local da parábola em perspectiva.
    vec4 mv=modelViewMatrix*vec4(q,1.);
    vec3 delta=mat3(modelViewMatrix)*v;
    vec2 tangente=delta.xy+delta.z*mv.xy/max(.2,-mv.z);
    vec2 lado=normalize(vec2(-tangente.y,tangente.x)+vec2(.00001,.00001));
    float coluna=1.-step(.5,bocal.w);
    if(coluna>.5)lado=normalize(vec2(1.,clamp(delta.x*.065,-.37,.37)));
    float aberto=1.+p*(coluna*.9+.45)+.079*sin(idade*36.+gesto.y);
    float raio=max(curso.w*aberto,.94*abs(mv.z)/focal);
    mv.xy+=raio*lado*position.y;
    gl_Position=projectionMatrix*mv;
    cor=luz(bocal.y,gesto.y);
    tex=vec3(position.y,p,(relogio-idade)*1.5+gesto.y);
    vapor=coluna;
   }
  `,
  fragmentShader:cabeca+`
   varying vec3 cor,tex;
   varying float vapor;
   uniform sampler2D grao;
   void main(){
    float u=tex.x,p=tex.y;
    vec3 ruido=texture2D(grao,vec2(u*.042,tex.z*.15)).rgb;
    float f=abs(u+.139*(ruido.x-.5));
    float nervura=1.-smoothstep(.13,.94,f);
    float rompido=1.-smoothstep(mix(.522,.308,vapor),mix(1.021,.7,vapor),p);
    float a=(1.-smoothstep(.62,1.,f))*(.315+.42*nervura+.236*ruido.r)*rompido;
    float brilho=smoothstep(.59,.93,ruido.g)*.384+.163*pow(nervura,3.);
    vec3 dia=mix(vec3(.613,.871,.936),cor,.176)+vec3(.22,.18,.132)*nervura;
    vec3 noite=mix(cor*1.18,vec3(.906,.989,1.07),(.14+.47*nervura)*(.66+.34*p));
    vec3 c=mix(dia,noite,escuro)+brilho;
    a*=alcance*(.89+visita*.063);
    gl_FragColor=vec4(corTela(c)*a,a*(.81-.247*escuro));
   }
  `
 });
 fioAgua.forceSinglePass=true;
 const filamentos=new T.Mesh(fita,fioAgua);filamentos.name='Leques e arcos';
 filamentos.renderOrder=2;jardim.add(filamentos);
 // Amostras em ordem de baixa discrepância. Encurtar o buffer no modo leve
 // mantém gotas no jato inteiro em vez de cortar a parte mais alta.
 const sementes=[];
 for(let j=0;j<300;j++)sementes.push((j*.618034)%1,sorte(),sorte());
 const spray=fluxo(geometria(sementes,3));
 const gotas=new T.Points(spray,new T.ShaderMaterial({...parametros,
  vertexShader:cabeca+escoamento+`
   varying vec4 tinta;
   varying vec3 forma;
   void main(){
    float v=position.z;
    float c=position.x==0.?2.:step(.905,v);
    float ang=(position.y+gesto.y)*circulo;
    float onda=sin(gesto.y*11.3+position.x*142.);
    float vidaMax=40./floor(40./(1.21*sqrt(curso.z)));
    float idade=fract(relogio/vidaMax+position.x+gesto.y)*vidaMax;
    float r=(.14+position.y*.86)*mix(.79,1.54,c);
    vec3 erro=vec3(vec2(cos(ang),sin(ang))*r,onda*(.091+.051*c));
    float p;vec3 q,vel;
    lancar(idade,erro,q,vel,p);
    float nevoa=step(.5,c);
    float coluna=1.-step(.5,bocal.w);
    float crista=1.-smoothstep(.047,.29,abs(p-.5));
    float espuma=smoothstep(.847,1.,p);
    q.xz+=.22*vec2(.99,.58)*p*p*(1.+tormenta);
    vec3 cor=luz(bocal.y,gesto.y);
    float tamanho,alfa;
    if(c>1.5){
     // A lente vê o projetor dentro da água. A amplitude varia com a coreografia.
     q=vec3(bocal.x,.281,bocal.y);
     tamanho=1.55+curso.w*4.;
     alfa=(.24+.38*escuro)*intensidade(bocal.y,gesto.x,relogio);
     cor*=1.45;
    }else{
     float porte=clamp(curso.w*6.41,.47,1.36);
     tamanho=mix(.023+.057*position.y,.379+.287*position.y,nevoa);
     tamanho*=porte*(1.+.49*crista+.32*espuma);
     float luzDia=.16+.48*escuro;
     cor=mix(vec3(.77,.942,1.),cor,luzDia)+.127*(1.+onda);
     alfa=mix(.37+.316*v,.044+.086*crista,nevoa);
     alfa*=mix(.43,1.,smoothstep(.0,.339,p))*(.951+coluna*.182);
     alfa*=1.-smoothstep(.947,1.012,p);
     alfa*=1.-smoothstep(9.41,9.83,abs(q.x));
     alfa*=1.-smoothstep(40.81,41.54,abs(q.z));
    }
    vec4 mv=modelViewMatrix*vec4(q,1.);
    float d=max(.1,-mv.z);
    gl_Position=projectionMatrix*mv;
    vec3 vs=mat3(modelViewMatrix)*vel;
    vec2 v2=vs.xy+mv.xy*(vs.z/d);
    v2.y=-v2.y;
    vec2 axis=normalize(v2+vec2(.0001));
    float alongar=1.+(1.-nevoa)*min(2.39,length(v2)*.127);
    float diam=tamanho*focal/d*alongar;
    float teto=c>1.5?117.:mix(18.,43.,nevoa);
    gl_PointSize=clamp(diam,1.,teto);
    alfa*=smoothstep(.022,.96,diam)*alcance*smoothstep(.46,1.942,d);
    if(c<1.5)alfa*=densidade;
    forma=vec3(axis,c>1.5?-2.:nevoa>.5?-1.:alongar);
    tinta=vec4(corTela(cor),alfa);
   }
  `,
  fragmentShader:`
   varying vec4 tinta;
   varying vec3 forma;
   void main(){
    vec2 uv=2.*gl_PointCoord-1.;
    float r=dot(uv,uv);
    float a=0.;
    if(forma.z>0.){
     vec2 p=vec2(dot(uv,forma.xy),dot(uv,vec2(-forma.y,forma.x))*forma.z);
     a=1.-smoothstep(.075,.88,dot(p,p));
    }else if(forma.z< -1.5){
     a=.24*exp(-r*5.)+.711*exp(-r*36.);
    }else{
     a=max(0.,1.-r);
     a*=a*a;
    }
    a*=tinta.a;
    gl_FragColor=vec4(tinta.rgb*a,a*(forma.z< -1.5?.07:.687));
   }
  `
 }));
 gotas.name='Névoa e gotas';gotas.renderOrder=3;jardim.add(gotas);
 function retangulo(){
  const g=geometria([-1,0,0,1,0,0,-1,1,0,1,1,0],3);g.setIndex([0,1,2,2,1,3]);return g;
 }
 // A câmera determina a direção e o comprimento aparente de cada reflexo.
 // As faixas são confinadas ao mar e dissolvem-se nos limites do jardim.
 const agua=retangulo();
 agua.setAttribute('origem',new T.InstancedBufferAttribute(new Float32Array(lampadas.flat()),4));
 const reflexos=new T.Mesh(agua,new T.ShaderMaterial({...parametros,side:T.DoubleSide,
  vertexShader:cabeca+`
   attribute vec4 origem;
   varying vec4 lugar;
   varying vec4 dadosLuz;
   varying float raio;
   void main(){
    vec2 olho=cameraPosition.xz-modelMatrix[3].xz-origem.xy;
    vec2 dir=normalize(olho+vec2(.001));
    float chefe=step(.58,origem.z);
    float d=length(olho);
    float altura=(chefe>.5?13.:6.)*intensidade(origem.y,origem.z,relogio);
    float comp=min(chefe>.5?16.:7.,d*altura/(altura+abs(cameraPosition.y+.65)));
    raio=origem.z;
    float largo=(chefe>.5?2.96:1.789)*position.x;
    float eixo=mix(-2.043,comp+1.5,position.y);
    vec2 pt=origem.xy+eixo*dir+largo*vec2(-dir.y,dir.x);
    vec4 mv=modelViewMatrix*vec4(pt.x,.019,pt.y,1.);
    gl_Position=projectionMatrix*mv;
    lugar=vec4(largo,eixo,pt);
    dadosLuz=vec4(luz(origem.y,origem.x*.51)*(.68+chefe*.31),comp);
   }
  `,
  fragmentShader:cabeca+`
   uniform sampler2D grao;
   varying vec4 lugar;
   varying vec4 dadosLuz;
   varying float raio;
   void main(){
    vec2 p=lugar.xy;
    float mascara=(1.-smoothstep(8.39,9.98,abs(lugar.z)))*(1.-smoothstep(39.,41.87,abs(lugar.w)));
    float radial=length(p);
    vec2 r=texture2D(grao,p*vec2(.009,.157)+vec2(.025*relogio,-.05*relogio)).rg;
    float z=p.y+(.23+.16*tormenta)*(r.y-.5);
    float distancia=max(.34,dadosLuz.w);
    float borda=clamp(z/distancia,0.,1.);
    float faixa=abs(p.x+(r.x-.5)*(.473+1.73*borda)+.116*sin(z*18.+relogio*13.*ritmo));
    float miolo=1.-smoothstep(.0,.338+raio*.286,faixa);
    float asa=1.-smoothstep(.147,.733+raio*.9+borda*.41,faixa);
    float quebra=smoothstep(.16,.943,r.x*.48+.66*r.y+.14*sin(24.*z-relogio*11.*ritmo));
    float reflexo=(miolo*.49+asa*.354)*(.28+quebra)*(1.-borda*borda);
    reflexo*=smoothstep(-.326,.45,z);
    float anel=sin(radial*16.73-relogio*34.*ritmo+.67*r.x);
    float bordas=(.4+.6*anel*anel)*(1.-smoothstep(raio*.54,raio+1.02,radial))*.436;
    vec3 color=mix(dadosLuz.rgb,vec3(.25,.94,1.),.272*(1.-escuro));
    float forte=alcance*mascara*(.64+.72*escuro);
    float a=forte*(reflexo+bordas);
    gl_FragColor=vec4(corTela(color)*a,min(.43,a*.354));
   }
  `
 }));
 reflexos.name='Luzes refratadas no mar';reflexos.material.forceSinglePass=true;
 reflexos.renderOrder=1;jardim.add(reflexos);
 // As pequenas coroas de espuma seguem o ponto de queda de cada arco.
 // Refinamos o instante da partida antes de localizar o impacto no plano do mar.
 const salpicos=fluxo(retangulo());
 const espuma=new T.Mesh(salpicos,new T.ShaderMaterial({...parametros,side:T.DoubleSide,
  vertexShader:cabeca+escoamento+`
   varying vec4 detalhe;
   varying vec3 matiz;
   void main(){
    float duracao=.856*sqrt(curso.z),p;
    vec3 q,vel;
    lancar(duracao,vec3(0.),q,vel,p);
    duracao/=max(.1,p);
    lancar(duracao,vec3(0.),q,vel,p);
    vec2 uv=vec2(position.x,position.y*2.-1.);
    vec2 pt=q.xz+uv*(.95+.214*curso.w);
    gl_Position=projectionMatrix*modelViewMatrix*vec4(pt.x,.029,pt.y,1.);
    detalhe=vec4(uv,gesto.y,curso.w);
    matiz=luz(bocal.y,gesto.y);
   }
  `,
  fragmentShader:cabeca+`
   varying vec4 detalhe;
   varying vec3 matiz;
   uniform sampler2D grao;
   void main(){
    vec2 q=detalhe.xy;
    vec3 r=texture2D(grao,q*.067+vec2(detalhe.z*.158,relogio*.025)).rgb;
    float d=length(q)+.218*(r.x-.5);
    float anel=smoothstep(.24,.944,sin(27.*d-relogio*45.*ritmo+detalhe.z));
    float a=(.173+.73*r.g)*(1.-smoothstep(.07,.73,d));
    a+=anel*.27*(1.-smoothstep(.292,.91,d));
    a*=alcance*min(.811,.284+detalhe.w*2.);
    vec3 cor=mix(vec3(.849,.97,1.),matiz,.187+escuro*.5);
    gl_FragColor=vec4(corTela(cor)*a,a*.63);
   }
  `
 }));
 espuma.material.forceSinglePass=true;espuma.renderOrder=2;
 espuma.name='Coroas de espuma';jardim.add(espuma);
 function atualizar(t,n,show){
  const completados=Math.min(10,Math.max(0,n|0));
  const c=camera.position;
  const d=Math.sqrt((c.x-73)**2+(c.z-22)**2+(c.y-6)**2);
  jardim.visible=d<(eco?224:312)||!!show;
  if(!jardim.visible)return;
  const aberto=completados>0;
  filamentos.visible=aberto;
  gotas.visible=aberto&&(d<(eco?89:163)||!!show);
  reflexos.visible=aberto&&(d<(eco?122:206)||!!show)&&c.y>-.51;
  espuma.visible=reflexos.visible&&d<(eco?57:112);
  doca.geometry=!eco&&d<75&&(show||aberto)?geoBase:baseLeve;
  u.nivel.value=completados;
  fita.instanceCount=spray.instanceCount=salpicos.instanceCount=limites[completados];
  agua.instanceCount=ativos[completados];
  if(!aberto)return;
  const perto=(d<69||show)&&!eco,medio=d<118||show;
  const divisoes=perto?52:medio?31:18;
  const particulas=perto?(show?300:217):eco?52:medio?118:61;
  fita.setDrawRange(0,divisoes*6);spray.setDrawRange(0,particulas);
  u.relogio.value=(t*(reduz.matches?.54:1))%40;
  u.trechos.value=divisoes;
  u.suavizar.value=reduz.matches?1:0;
  u.visita.value=show?1:0;
  u.alcance.value=show?1:1-clamp((d-(eco?114:160))/(eco?109:151),0,1);
  u.focal.value=Math.max(1,renderer.domElement.height*camera.projectionMatrix.elements[5]*.5);
  u.densidade.value=particulas<100?1.21:particulas<200?1.08:particulas>260?.84:1;
 }
 atualizar(0,0,false);
 return {atualizar};
})();

