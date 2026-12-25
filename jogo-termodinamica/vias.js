'use strict';
// Materiais e vestígios do tráfego. Texturas locais sem alterar a semente da cidade.
const viasOrla=(()=>{
 let s=827949;
 const rnd=()=>{s=(Math.imul(48271,s)>>>0)+1;return s/4294967296};
 const piso=texture(1024,1024,(c,w,h)=>{
  c.fillStyle='#808080';c.fillRect(0,0,w,h);
  for(let k=0;k<900;k++){
   const x=rnd()*w,y=rnd()*h,r=2+rnd()**3*117;
   const g=c.createRadialGradient(x,y,r*.04,x,y,r);
   g.addColorStop(0,rnd()<.5?'#10101038':'#ffffff30');g.addColorStop(1,'#80808000');
   c.fillStyle=g;c.fillRect(x-r,y-r,2*r,2*r);
  }
  for(let i=0;i<90;i++){
   const x=rnd()*w,y=rnd()*h,l=rnd()**3*231,ang=rnd()*TAU;
   c.strokeStyle='#26262632';c.lineWidth=2.4;c.beginPath();c.moveTo(x,y);
   for(let j=0;j<l;j+=3.1)c.lineTo(x+j*Math.cos(ang)+5*Math.sin(.034*j)+rnd()*2,y+j*Math.sin(ang)+2*Math.cos(.082*j)+rnd()*3);
   c.stroke();c.lineWidth=.8;c.strokeStyle='#16161667';c.stroke();
  }
  const im=c.getImageData(0,0,w,h),a=im.data;
  for(let i=0;i<a.length;i+=4){
   a[i+1]=rnd()*255;a[i+2]=clamp(a[i]+(rnd()-.5)*116,0,255);
  }
  // O canal livre guarda uma rede de fissuras. As linhas mais estreitas
  // nascem nas juntas abertas. A emenda selada conserva o bordo irregular.
  c.clearRect(0,0,w,h);c.lineJoin='round';c.lineCap='round';
  function fissura(x,y,ang,passos,largura){
   const pontos=[[x,y]];
   let rumo=ang;
   for(let i=0;i<passos;i++){
    rumo+=(rnd()-.5)*.83+(ang-rumo)*.31;
    const f=2+rnd()*7;
    x+=f*Math.cos(rumo);y+=f*Math.sin(rumo);
    if(x<6||y<6||x>w-6||y>h-6)break;
    pontos.push([x,y]);
    if(largura>1.3&&i>3&&rnd()<.076)fissura(x,y,rumo+(rnd()<.5?-1:1)*(.53+rnd()),6+12*rnd(),.79)
   }
   c.beginPath();c.moveTo(...pontos[0]);
   for(let i=1;i<pontos.length;i++)c.lineTo(...pontos[i]);
   c.strokeStyle='#00000036';c.lineWidth=largura*3.6;c.stroke();
   c.strokeStyle='#000000f2';c.lineWidth=largura;c.stroke()
  }
  for(let i=0;i<26;i++)fissura(15+(w-30)*rnd(),15+(h-30)*rnd(),rnd()*TAU,9+rnd()**2*57,.78+1.87*rnd());
  const tinta=c.getImageData(0,0,w,h).data;
  for(let i=3;i<a.length;i+=4)a[i]=255-tinta[i]*.68;
  c.putImageData(im,0,0);
 });
 piso.colorSpace=T.NoColorSpace;piso.anisotropy=Math.min(4,piso.anisotropy);
 const base=roadMat.onBeforeCompile;
 roadMat.onBeforeCompile=shader=>{
  base(shader);shader.uniforms.faixa={value:piso};
  shader.uniforms.tracadoCosta={value:ruasCosta57.tabela};
  // Uma segunda orientação do agregado disfarça o período do mapa de 5 m
  // sem duplicar a leitura das normais ou a textura residente.
  if(roadMat.isMeshStandardMaterial)shader.fragmentShader=shader.fragmentShader
   .replace('#include <map_fragment>',`
    #include <map_fragment>
    vec2 trama56=mat2(.161,.099,-.099,.161)*world.xz;
    diffuseColor.rgb=mix(diffuseColor.rgb,texture2D(map,trama56).rgb,.36);`);
  shader.fragmentShader='uniform sampler2D faixa,tracadoCosta;\n'+shader.fragmentShader.replace('vec3 view=normalize(world-cameraPosition);',`
   vec2 rumo=mod(world.xz+50.,100.)-50.;
   vec2 rua=t.x<t.y?rumo:rumo.yx;
   // A tabela tem 30 trechos norte-sul e 28 leste-oeste. Lê-se o eixo
   // local por metro, com as extremidades neutras no cruzamento.
   vec2 quadra57=(world.xz+vec2(400.,300.))*.01;
   float trecho57=t.x<t.y?6.*floor(quadra57.x+.5)+floor(quadra57.y)
     :30.+4.*floor(quadra57.y+.5)+floor(quadra57.x);
   vec2 uv57=vec2((.5+mod(rua.y,100.))/101.,(.5+trecho57)/58.);
   vec4 perfil57=texture2D(tracadoCosta,uv57);
   float meio57=smoothstep(11.,17.,abs(rua.y));
   float eixo57=(255.*perfil57.r-128.)*.00625*meio57;
   float faixa57=rua.x-.78*eixo57-sign(rua.x)*.17*perfil57.a*meio57;
   vec3 tex=texture2D(faixa,world.xz*vec2(.096,.046)).rgb;
   vec3 ped=texture2D(faixa,world.zx*.267).rgb;
   vec3 setor=texture2D(faixa,world.xz*.021).rgb;
   float graoPista=clamp((tex.r-.5)*1.85+(ped.b-.5)*.82+(setor.r-.5)*1.53,-.49,.43);
   // Dois rastros de pneus em cada faixa. A curva coincide com o raio de
   // conversão do Táxi 197. O ombro das pistas escurece na aproximação da guia.
   float desvio=(setor.r-.5)*1.3+(tex.b-.5)*.21;
   float sulco=abs(mod(faixa57+desvio,4.9)-2.45);
   float arco=abs(length(max(vec2(13.7)-t,vec2(0.)))-6.57);
   float reto=smoothstep(8.,14.,abs(rua.y));
   float marca=mix(.6*exp(-abs(arco-.84)*2.76),exp(-abs(sulco-.83)*3.47),reto);
   float junta=abs(mod(faixa57+.16+desvio*.17,4.9)-.16);
   float fenda=1.-smoothstep(.006,.032+min(.12,distance(cameraPosition,world)*.0018),junta);
   float faixaPneu=(.12+.31*tex.b)*marca;
   float desgaste=clamp(.14+setor.r*.72,.3,.82);
   vec3 base57=vec3(.902,.949,1.049);
   vec3 lote57=mix(vec3(1.144,1.03,.94),vec3(.79,.894,1.03),perfil57.g);
   float idade57=.80+.37*perfil57.b;
   float areia57=smoothstep(7.95,9.76,abs(rua.x-.4*eixo57)+1.55*(tex.r-.5)+.65*(ped.b-.5));
   vec3 borda57=vec3(.66,.43,.21)*areia57*(1.-chuva*.83)*(.48+setor.r);
   // O pavimento refaz-se por panos de pista. O recorte do betume acompanha
   // a linha das rodas e se dissolve antes das faixas e dos cruzamentos.
   vec2 obra58=vec2(floor((faixa57+.028)/4.9),trecho57);
   vec3 idade58=texture2D(faixa,(obra58+.5)*.051).rgb;
   float faixa58=1.-smoothstep(29.,35.,abs(50.-abs(rua.y)));
   float compr58=abs(abs(rua.y)-26.-(idade58.b-.5)*20.);
   float obraNova58=(1.-smoothstep(8.1,8.55,compr58+tex.g*.38))*
     (1.-smoothstep(2.12,2.39,sulco+.08*ped.b))*smoothstep(.46,.57,idade58.r)*faixa58;
   float carga58=clamp(.37+.65*perfil57.b-.73*obraNova58,0.,1.);
   float trinca58=(1.-texture2D(faixa,world.xz*.091+setor.rb*.036).a)*carga58;
   float freio58=marca*(1.-smoothstep(1.6,9.3,abs(abs(rua.y)-17.)))*(.4+.57*tex.b);
   outgoingLight*=mix(base57,lote57*idade57+borda57,meio57)
     *max(.16,1.+graoPista*.72-faixaPneu-reto*.23*fenda*desgaste-.32*curb);
   outgoingLight*=max(.26,1.-.24*obraNova58-.79*trinca58-.26*freio58);
   outgoingLight+=.008*pow(ped.g,5.)*vec3(1.,.82,.63)*(1.-night);
   vec3 view=normalize(world-cameraPosition);`);
 };
 roadMat.needsUpdate=true;
 tintaPista.onBeforeCompile=s=>{
  s.uniforms.faixa={value:piso};s.uniforms.tempoChuva=temporalCosta;s.uniforms.noiteVias56=night;
  s.vertexShader='varying vec3 ruaP;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\n ruaP=(modelMatrix*vec4(position,1.)).xyz;');
  s.fragmentShader='uniform sampler2D faixa;uniform float tempoChuva,noiteVias56;varying vec3 ruaP;\n'+s.fragmentShader.replace('#include <opaque_fragment>',`
   vec3 r=texture2D(faixa,ruaP.xz*.098).rgb;
   float sulco=texture2D(faixa,ruaP.zx*.34).g;
   vec2 t57=abs(mod(ruaP.xz+50.,100.)-50.);
   float trilho57=abs(mod(min(t57.x,t57.y),4.9)-2.45);
   float atrito57=(1.-smoothstep(.12,.47,abs(trilho57-.84)))*smoothstep(9.,13.,max(t57.x,t57.y));
   float peso=smoothstep(.348,.491,r.r*.54+r.b*.31+sulco*.15-.078*atrito57);
   float risco58=texture2D(faixa,ruaP.xz*.091+texture2D(faixa,ruaP.xz*.021).rb*.036).a;
   float perto58=1.-smoothstep(23.,64.,distance(cameraPosition,ruaP));
   // Perdas de película em blocos, isoladas na marca de borracha.
   float quebra58=smoothstep(.48,.68,.43*r.b+.35*sulco+.23*atrito57)*perto58;
   peso=mix(.936,peso,perto58);
   outgoingLight*=mix(.123,1.,peso)*(.77+r.b*.36)*(1.-.31*quebra58)*mix(1.,risco58,perto58);
   outgoingLight+=diffuseColor.rgb*peso*.062*noiteVias56;
   outgoingLight+=vec3(.018,.029,.041)*tempoChuva;
   #include <opaque_fragment>`);
 };
 tintaPista.needsUpdate=true;
 // Os planos de cada quadra usam juntas em escala métrica. A coordenada
 // de uma travessa acompanha o eixo da curva inclusive nos rebaixos.
 function superficie(mat,tipo){
  const anterior=mat.onBeforeCompile,programa=mat.customProgramCacheKey();
  const interna=tipo==='travessa'||tipo==='passeio interno';
  mat.customProgramCacheKey=()=>programa+'/rua58/'+tipo;
  mat.onBeforeCompile=function(shader,renderer){
   anterior.call(this,shader,renderer);
   shader.uniforms.solo58={value:piso};shader.uniforms.agua58=temporalCosta;
   const decl='varying vec3 mundo58;\n'+(interna?'varying vec3 local58;\n':'');
   shader.vertexShader=decl+(interna?'attribute vec3 perfil58;\n':'')+shader.vertexShader.replace(
    '#include <begin_vertex>','#include <begin_vertex>\n mundo58=position;'+(interna?'local58=perfil58;':''));
   const corpo=tipo==='lajota'?`
    vec2 placa58=floor(vMapUv*8.);
    vec3 p58=fract(vec3(placa58.xyx)*vec3(.1031,.103,.0973));
    p58+=dot(p58,p58.yzx+33.33);
    float peca58=fract((p58.x+p58.y)*p58.z);
    float remendo58=smoothstep(.63,.78,peca58)*smoothstep(.46,.63,mancha58.r);
    vec2 juntas58=abs(fract(vMapUv*8.)-.5);
    float junta58=smoothstep(.395,.49,max(juntas58.x,juntas58.y));
    float lodo58=smoothstep(.48,.61,canal58.r+.28*(mancha58.b-.5));
    float f58=(1.-canal58.a)*(.31+.79*peca58)*lodo58;
    cor58*=vec3(1.067,1.024,.969)+vec3(-.201,-.107,-.013)*remendo58;
    cor58*=1.+perto58*((peca58-.5)*.155-.29*junta58*lodo58-.66*f58);
    cor58*=1.-.161*lodo58;
   `:tipo==='guia'?`
    float cota58=mundo58.y;
    float base58=1.-smoothstep(.009,.133,cota58);
    float sombra58=(1.-smoothstep(.035,.23,cota58))*(.32+.68*canal58.g);
    float umida58=smoothstep(.41,.63,mancha58.r+.11*(canal58.b-.5));
    float sarjeta58=(1.-step(.0045,cota58))*smoothstep(.68,.96,vMapUv.y);
    float aresta58=abs(fract(4.*vMapUv.x)-.5);
    float cavidade58=smoothstep(.39,.50,aresta58+(canal58.b-.52)*.314);
    float junta58=cavidade58*(.24+.76*umida58);
    cor58*=1.-.26*sombra58-.29*sarjeta58-.16*junta58*perto58;
    cor58*=mix(vec3(1.),vec3(.84,.793,.638),umida58*(.38+base58*.62));
    cor58*=1.-.31*(1.-canal58.a)*perto58;
   `:tipo==='travessa'?`
    float u58=abs(local58.x),borda58=local58.z-u58;
    float rastro58=abs(abs(u58-.47*local58.z)-.788);
    float trilha58=1.-smoothstep(.07,.42,rastro58+.18*(canal58.b-.5));
    float meio58=1.-smoothstep(-.13,.79,borda58);
    float areia58=meio58*(.25+.73*smoothstep(.39,.63,mancha58.r));
    cor58*=mix(vec3(1.),vec3(1.24,1.065,.866),areia58);
    cor58*=1.-.143*trilha58-.22*meio58-.28*(1.-canal58.a)*perto58;
   `:`
    float borda58=abs(local58.x)-local58.z;
    float friso58=1.-smoothstep(.015,.088,abs(borda58-.685));
    float base58=1.-smoothstep(.015,.274,borda58);
    float umida58=smoothstep(.41,.66,mancha58.r+.16*(canal58.b-.5));
    float emenda58=1.-smoothstep(.004,.022,abs(fract(local58.y*.695+.5)-.5));
    cor58*=1.-.19*friso58-.27*base58-.29*emenda58*perto58;
    cor58*=mix(vec3(1.),vec3(.892,.839,.724),umida58);
   `;
   shader.fragmentShader=decl+'uniform sampler2D solo58;uniform float agua58;\n'+
    shader.fragmentShader.replace('#include <opaque_fragment>',`
    vec2 pSolo58=mundo58.xz+vec2(.34,.87)*mundo58.y;
    vec4 mancha58=texture2D(solo58,pSolo58*.049);
    vec4 canal58=texture2D(solo58,pSolo58*.196+mancha58.rb*.053);
    float perto58=1.-smoothstep(11.,36.,distance(cameraPosition,mundo58));
    vec3 cor58=vec3(1.04+.39*(mancha58.r-.51)+.28*(canal58.b-.5)*perto58);
    ${corpo}
    outgoingLight*=cor58*(1.-agua58*(.132+.264*mancha58.r));
    #include <opaque_fragment>`)
  };
  mat.needsUpdate=true;return mat
 }
 let cidade;
 // Duas marcas independentes, limitadas por comprimento e por tempo de vida.
 const n=352,vertices=new Float32Array(n*18),instantes=new Float32Array(n*6);
 const marcas=new T.BufferGeometry(),pos=new T.BufferAttribute(vertices,3).setUsage(T.DynamicDrawUsage);
 const nascido=new T.BufferAttribute(instantes,1).setUsage(T.DynamicDrawUsage);
 marcas.setAttribute('position',pos);marcas.setAttribute('hora',nascido);
 const tinta=new T.ShaderMaterial({uniforms:{tempo:skyTime,chuva:temporalCosta},transparent:true,depthWrite:false,
  side:T.DoubleSide,vertexShader:`
   attribute float hora;
   varying float idade,larg;
   uniform float tempo;
   void main(){
    idade=tempo-hora;larg=position.y;
    gl_Position=projectionMatrix*viewMatrix*vec4(position.x,.024,position.z,1.);
   }`,fragmentShader:`
   varying float idade,larg;uniform float chuva;
   void main(){
    float a=(1.-smoothstep(.59,1.,abs(larg)))*(.78+.22*cos(larg*26.));
    gl_FragColor=vec4(.009,.011,.015,a*.53*(1.-.64*chuva)*(1.-smoothstep(14.,23.,idade)));
   }`});
 const trilha=new T.Mesh(marcas,tinta);trilha.name='Marcas de frenagem';trilha.frustumCulled=false;scene.add(trilha);
 trilha.visible=false;
 let ultimo=null,seq=0,ultimaMarca=-100;
 function faixaRoda(a,b,k){
  let j=seq*6;
  function vert(p,l){
   const r=k*.866+.142*l;
   pos.setXYZ(j,p.x+r*p.c,l,p.z-r*p.s);nascido.setX(j++,elapsed)
  }
  vert(a,-1);vert(a,1);vert(b,1);vert(b,1);vert(b,-1);vert(a,-1);
  seq=(seq+1)%n;
 }
 function atualizar(){
  if(!cidade)cidade=montarVias56();
  cidade.atualizar();
  if(paused){trilha.visible=false;ultimo=null;return}
  const p=player;
  if(eco||walking||intro||showroom||Math.abs(p.v)<6||!(keys.has('Space')||Math.abs(p.slip)>.14)){
   ultimo=null;trilha.visible=elapsed-ultimaMarca<23&&!eco;return
  }
  const c=Math.cos(p.yaw),s=Math.sin(p.yaw),atual={x:p.x+s*1.37,z:p.z+c*1.37,c,s};
  if(ultimo){
   const d=Math.hypot(atual.x-ultimo.x,atual.z-ultimo.z);
   if(d<.18)return;
   if(d<5){
    faixaRoda(ultimo,atual,-1);faixaRoda(ultimo,atual,1);ultimaMarca=elapsed;
    trilha.visible=true;pos.needsUpdate=nascido.needsUpdate=true;
   }
  }
  ultimo=atual
 }
 return {atualizar,superficie};
})();

