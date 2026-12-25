'use strict';
// Arrancada 142. Toda a cenografia é visual. O cronômetro e o registro ficam no controlador.
const pistaSprint=(()=>{
 const azul=0x08192d,verde=0x40ffe0,laranja=0xff641f,gelo=0xfff7e4,aco=0x455876;
 const mar='#091a31',menta='#48ffe0',fogo='#ff6723',luz='#fff8ec';
 const reduzir=matchMedia('(prefers-reduced-motion: reduce)');
 let pista=null,ligada=false;
 // Uma segunda camada de tinta sob o verniz original. O programa anterior
 // continua responsável pelos reflexos, pela chuva e pela iluminação.
 const pulsoLigado={value:0},tratadas=new WeakMap();
 let gt=null,ultimaRaiz;
 function decorar(m){
  if(!m||tratadas.get(m)===m.onBeforeCompile)return;
  const antes=m.onBeforeCompile,chave=m.customProgramCacheKey();
  m.customProgramCacheKey=()=>chave+'-pulso';
  m.onBeforeCompile=function(shader,gl){
   antes.call(this,shader,gl);
   shader.uniforms.pulso142=pulsoLigado;
   shader.vertexShader='varying vec3 p142;\n'+shader.vertexShader.replace('#include <begin_vertex>',
    '#include <begin_vertex>\n p142=position;');
   shader.fragmentShader='varying vec3 p142;uniform float pulso142;\n'+shader.fragmentShader.replace('#include <color_fragment>',`
    #include <color_fragment>
    if(pulso142>.5){
     vec3 mar=vec3(.004,.017,.057),verde=vec3(.068,1.,.78),laranja=vec3(1.,.142,.011);
     float z=p142.z,x=abs(p142.x),h=p142.y;
     // Duas faixas assimétricas longitudinais e a corrente lateral.
     float eixo=p142.x+.315+.084*smoothstep(-1.6,1.7,z);
     float fx=abs(eixo);
     if(fx<.181)diffuseColor.rgb=fx>.155?verde:mar;
     if(eixo>.045&&eixo<.098)diffuseColor.rgb=laranja;
     if(eixo<-.206&&eixo>-.238)diffuseColor.rgb=mar;
     if(x>.725){
      float baixo=h-.364-.094*z-.185*smoothstep(.2,.94,z);
      if(baixo<.093)diffuseColor.rgb=mar;
      if(baixo>-.033&&baixo<.052)diffuseColor.rgb=verde;
      if(baixo<-.065&&baixo>-.089)diffuseColor.rgb=laranja;
      float corte=z-1.23*h;
      if(corte>-.973&&corte<-.089&&h<.78&&h>.192){
       float k=fract((corte+.973)*3.41);
       if(k<.59)diffuseColor.rgb=corte<-.68?laranja:corte<-.38?mar:verde;
      }
     }
    }`);
  };
  tratadas.set(m,m.onBeforeCompile);m.needsUpdate=true;
 }
 function pulso(ativo){
  pulsoLigado.value=ativo?1:0;
  if(!ativo)return;
  decorar(corCarro);
  if(!chassi.visible&&(!ultimaRaiz||!ultimaRaiz.visible)){
   const raiz=carro.children.find(o=>o.visible&&(o.userData.auroraGT||o.userData.dunaRS));
   ultimaRaiz=raiz;gt=null;
   raiz?.traverse(o=>{if(o.material?.name==='tinta')gt=o.material});
  }
  if(gt?.customProgramCacheKey().startsWith('orla-pintura-'))decorar(gt);
 }
 // Fotograma rígido do Ícaro. Os lotes de todas as peças são reutilizados
 // para formar uma malha própria. A passagem de profundidade elimina
 // a sobreposição das faces internas do vidro e das rodas translúcidas.
 function criarFantasma(g){
  const f=group(g,-2.55,.012,172),pos=[],normais=[],indices=[],cores=[];
  const origem=new T.Matrix4(),transformar=new T.Matrix4(),nm=new T.Matrix3(),v=V();
  carro.updateWorldMatrix(true,true);origem.copy(carro.matrixWorld).invert();
  const tinta=new T.Color();
  function ler(o){
   if(o.userData.kit55||o.userData.distante56||!o.isMesh||o.material.transparent||o.material.map||!o.geometry.attributes.normal)return;
   const m=o.material,geo=o.geometry,attrs=geo.attributes,off=pos.length/3;
   transformar.multiplyMatrices(origem,o.matrixWorld);nm.getNormalMatrix(transformar);
   const cor=m===corCarro?0x3bc6b9:m===metal||m===aro?0xb9fff8:m.isMeshBasicMaterial?0xf8fffd:0x103452;
   tinta.setHex(cor);
   for(let i=0;i<attrs.position.count;i++){
    v.fromBufferAttribute(attrs.position,i).applyMatrix4(transformar);
    pos.push(v.x,v.y,v.z);
    v.fromBufferAttribute(attrs.normal,i).applyNormalMatrix(nm);
    normais.push(v.x,v.y,v.z);cores.push(tinta.r,tinta.g,tinta.b);
   }
   const ix=geo.index?.array;
   for(let i=0;i<(ix?.length||attrs.position.count);i++)indices.push(off+(ix?ix[i]:i));
  }
  chassi.traverse(ler);for(const roda of rodas)roda.parent.traverse(ler);
  const geo=new T.BufferGeometry();
  geo.setIndex(indices);
  for(const [nome,lista] of [['position',pos],['normal',normais],['color',cores]])
   geo.setAttribute(nome,new T.Float32BufferAttribute(lista,3));
  const cobertura=flat(0xffffff,{colorWrite:false,transparent:true,depthWrite:true});
  const imagem=new T.ShaderMaterial({
   transparent:true,depthWrite:false,vertexColors:true,
   vertexShader:`varying vec3 tom;varying float y,f;
    void main(){
     vec4 p=modelViewMatrix*vec4(position,1.);
     f=pow(1.-clamp(abs(dot(normalize(normalMatrix*normal),normalize(p.xyz))),0.,1.),2.1);
     y=position.y;tom=color*(.82+.41*normal.y);
     gl_Position=projectionMatrix*p;
    }`,
   fragmentShader:`varying vec3 tom;varying float y,f;
    void main(){
     float varredura=.5+.5*cos(y*145.);
     gl_FragColor=vec4(tom+vec3(.15,1.,.84)*(f+.065*varredura),.45+.31*f+.085*varredura);
     #include <colorspace_fragment>
    }`
  });
  const parede=mesh(geo,cobertura,0,0,0,f,false),silhueta=mesh(geo,imagem,0,0,0,f,false);
  parede.renderOrder=1;silhueta.renderOrder=2;
  const m=flat(verde,{map:gaussian,transparent:true,opacity:.53,depthWrite:false,blending:T.AdditiveBlending});
  const reflexo=mesh(plane,m,0,.044,.57,f,false);
  reflexo.rotation.x=-PI/2;reflexo.scale.set(4.31,6.33,1);f.visible=false;
  return f;
 }
 function desenho(w,h,desenhar){
  const t=texture(w,h,c=>{
   c.fillStyle=mar;c.fillRect(0,0,w,h);
   c.textAlign='center';c.textBaseline='middle';
   desenhar(c,w,h);
  });
  return flat(0xffffff,{map:t,side:T.DoubleSide});
 }
 function setas(c,x,y,h,cor){
  c.save();c.translate(x,y);c.scale(h,h);
  for(let j=0;j<3;j++){
   c.fillStyle=j===2?cor:menta;
   c.beginPath();c.moveTo(.40*j,0);c.lineTo(.40*j+.285,0);c.lineTo(.40*j+.672,-1);c.lineTo(.40*j+.38,-1);c.fill();
  }
  c.restore();
 }
 function painel(rotulo,destaque){
  return desenho(1536,192,(c,w,h)=>{
   const g=c.createLinearGradient(0,0,w,h);
   g.addColorStop(0,'#105776');g.addColorStop(.38,mar);g.addColorStop(.69,mar);g.addColorStop(1,'#71342c');
   c.fillStyle=g;c.fillRect(0,0,w,h);
   for(let i=0;i<5;i++)for(let j=0;j<6;j++){
    c.fillStyle=(i+j)%2?luz:mar;
    for(const x of [0,w-160])c.fillRect(x+i*32,j*32,32,32);
   }
   setas(c,201,149,104,destaque);
   c.fillStyle=luz;c.font='italic 900 117px Arial';
   if(rotulo==='ARRANCADA'){
    c.fillText(rotulo,751,106,705);
    c.fillStyle=destaque;c.font='italic 900 120px Arial';c.fillText('142',1241,105,204);
   }else{
    c.fillText(rotulo,768,106,733);
    setas(c,1186,149,104,destaque);
   }
   c.fillStyle=menta;c.fillRect(166,4,1204,6);
   c.fillStyle=fogo;c.fillRect(166,h-10,1204,6);
  })
 }
 function construir(){
  const g=group();g.name='Arrancada 142';
  const bancos=new Map(),mover=new T.Object3D();
  const metal=matte(0xffffff),placa=flat(0xffffff);
  const semaforo=flat(laranja),coroa=flat(verde);
  const fita=flat(0xffffff),avanco={value:172};
  fita.onBeforeCompile=s=>{
   s.uniforms.zPista=avanco;
   s.vertexShader='varying float posicaoZ;\n'+s.vertexShader.replace('#include <begin_vertex>',`
    #include <begin_vertex>
    posicaoZ=(instanceMatrix*vec4(position,1.)).z;`);
   s.fragmentShader='uniform float zPista;varying float posicaoZ;\n'+s.fragmentShader.replace('#include <opaque_fragment>',`
    float distancia=posicaoZ-zPista;
    outgoingLight=mix(outgoingLight*.39,vec3(.042,1.45,1.09),smoothstep(-4.,0.,distancia));
    outgoingLight+=vec3(1.86,.9,.32)*exp(-abs(distancia+2.25)*1.58);
    #include <opaque_fragment>`);
  };
  function item(forma,m,cor,x,y,z,w,h,d,ry=0,rz=0,rx=0){
   mover.position.set(x,y,z);mover.rotation.set(rx,ry,rz,'YXZ');mover.scale.set(w,h,d);mover.updateMatrix();
   const chave=m.id+' '+forma.id;
   if(!bancos.has(chave))bancos.set(chave,{forma,m,itens:[]});
   bancos.get(chave).itens.push([mover.matrix.clone(),new T.Color(cor)]);
  }
  function cubo(c,x,y,z,w,h,d,m=metal,rz=0){item(cube,m,c,x,y,z,w,h,d,0,rz)}
  function piso(c,x,z,w,h,m=placa){item(plane,m,c,x,.041,z,w,h,1,0,0,-PI/2)}
  const bandeira=desenho(128,512,(c,w,h)=>{
   c.fillStyle=fogo;c.fillRect(0,0,w,76);
   c.fillStyle=menta;c.fillRect(0,76,w,9);
   setas(c,19,407,62,fogo);
   c.fillStyle=luz;c.font='italic 900 53px Arial';c.fillText('142',63,41);
   c.translate(68,213);c.rotate(-PI/2);c.font='italic 900 42px Arial';c.fillText('ARRANCADA',0,0,223)
  });
  const relogio={value:0},tecido=new T.PlaneGeometry(1,1,5,14);
  bandeira.onBeforeCompile=s=>{
   s.uniforms.tSprint=relogio;
   s.vertexShader='uniform float tSprint;\n'+s.vertexShader.replace('#include <begin_vertex>',`
    #include <begin_vertex>
    float u=position.x+.5;
    transformed.z+=u*(.14*sin(position.y*9.+tSprint*4.3+instanceMatrix[3].z)+.08*cos(u*4.+tSprint*2.2));`);
  };
  const faixa=desenho(1024,128,(c,w,h)=>{
   c.fillStyle=menta;c.fillRect(0,0,w,9);c.fillStyle=fogo;c.fillRect(0,h-6,w,6);
   setas(c,31,98,68,fogo);
   c.font='italic 900 70px Arial';c.fillStyle=luz;c.fillText('COSTA CLARA',413,68,477);
   c.fillStyle=menta;c.fillText('142',784,68);
   for(let i=0;i<4;i++)for(let j=0;j<4;j++){c.fillStyle=(i+j)%2?mar:luz;c.fillRect(896+i*32,j*32,32,32)}
  });
  const flechas=desenho(512,64,(c,w,h)=>{
   for(let i=0;i<12;i++){
    c.save();c.translate(i*42+13,32);
    c.strokeStyle=i%6<2?fogo:i%6===2?luz:menta;
    c.lineWidth=7;c.beginPath();c.moveTo(-9,-22);c.lineTo(10,0);c.lineTo(-9,22);c.stroke();c.restore();
   }
  });
  const emblema=desenho(512,128,(c,w,h)=>{
   setas(c,15,108,88,fogo);c.fillStyle=menta;c.font='italic 900 112px Arial';c.fillText('142',316,73);
  });
  const pilar=desenho(128,512,(c,w,h)=>{
   c.fillStyle=fogo;c.fillRect(0,391,w,121);setas(c,15,470,63,luz);
   c.save();c.translate(65,197);c.rotate(-PI/2);c.fillStyle=luz;c.font='italic 900 59px Arial';c.fillText('ORLA GT',0,0,345);c.restore();
  });
  const cheque=desenho(1024,64,(c,w,h)=>{
   c.fillStyle=luz;
   for(let i=0;i<32;i++)c.fillRect(32*i,i%2*32,32,32)
  });
  const fim=painel('CHEGADA',fogo),vitoria=painel('VITÓRIA',menta);
  const placaFim=mesh(plane,fim,0,5.44,30.47,g,false);placaFim.scale.set(12.94,1.6175,1);
  item(plane,painel('ARRANCADA',fogo),0xffffff,0,5.44,160.47,12.94,1.6175,1);
  piso(0xffffff,0,30,13.5,.844,cheque);
  piso(verde,0,33.1,11.46,.145);
  piso(verde,0,33.45,11.46,.063);
  for(const z of [160,30]){
   const largada=z===160;
   cubo(azul,0,5.44,z,14.45,1.91,.83);
   cubo(gelo,0,6.41,z,14.46,.062,.93,placa);
   cubo(verde,0,4.47,z,14.46,.089,.93,placa);
   for(const s of [-1,1]){
    const x=6.91*s;
    cubo(azul,x,2.41,z,.84,4.75,.92);
    cubo(aco,x,.26,z,1.55,.52,1.85);
    cubo(verde,x-s*.423,2.51,z,.092,4.1,1.01,placa);
    item(plane,pilar,0xffffff,x,2.575,z+.469,.78,3.78,1);
    cubo(azul,x-.86*s,4.01,z,.38,2.16,.75,metal,-s*.86);
    cubo(laranja,x-.96*s,4.02,z+.38,.087,1.41,.076,placa,-s*.86);
    cubo(azul,x,5.44,z+.23,.79,1.77,.61);
    for(let i=0;i<3;i++)item(cyl,largada?semaforo:coroa,0xffffff,x,4.9+i*.536,z+.56,.195,.097,.195,0,0,PI/2);
    for(let i=0;i<4;i++){
     const y=6.74,a=s*(3.86+.723*i);
     cubo(azul,a,y,z,.588,.51,.42);
     cubo(gelo,a,y,z+.23,.444,.327,.064,placa);
    }
   }
  }
  for(const s of [-1,1]){
   const x=s*8.22;
   for(let i=0;i<26;i++){
    const z=177-i*6;
    cubo(azul,x,.466,z,.29,.923,5.96);
    cubo(aco,x,.112,z,.74,.224,5.98);
    cubo(i%3===0?laranja:verde,x,.952,z,.34,.073,5.88,fita);
    const seta=i%3===1;
    item(plane,seta?flechas:faixa,0xffffff,x-s*.157,.523,z,5.87,.74,1,-s*PI/2,seta&&s===1?PI:0);
    if(i%2===0){
     cubo(aco,x,.86,z-2.91,.36,1.68,.22);
     cubo(verde,x,1.7,z-2.91,.43,.13,.33,placa);
     cubo(laranja,x-s*.205,1.32,z-2.91,.061,.39,.15,placa)
    }
   }
   for(const z of [176,166,154,141,127,113,90,76,62,48,38,24]){
    const p=x+s*.31;
    cubo(aco,p,2.71,z,.082,5.42,.082);
    item(tecido,bandeira,0xffffff,p+.48,3.34,z+s*.242,1.08,4.22,1,-.47*s);
   }
   piso(verde,5.73*s,101, .108,148);
   for(let i=0;i<46;i++){
    const z=173-i*3;
    piso(i%4?gelo:laranja,5.99*s,z,.214,1.65);
   }
   for(const z of [172,30]){
    for(const l of [-1,1])piso(gelo,s*2.55+l*1.64,z,.119,4.72);
   }
   for(const z of [166,147,121,93,68,51]){
    for(let i=0;i<3;i++)for(const l of [-1,1]){
     item(plane,placa,i===2?laranja:verde,s*5.04+l*.157,.045,z+i*.83,.106,.636,1,l*.62,0,-PI/2)
    }
   }
   piso(0xffffff,2.55*s,163,3.24,1.08,emblema);
  }
  piso(0xffffff,0,172,12,.75,cheque);
  for(const {forma,m,itens} of bancos.values()){
   const lote=new T.InstancedMesh(forma,m,itens.length);
   itens.forEach(([mat,cor],i)=>{lote.setMatrixAt(i,mat);lote.setColorAt(i,cor)});
   lote.receiveShadow=m===metal;lote.castShadow=m===metal;g.add(lote);
  }
  const fantasma=criarFantasma(g);
  const papel=flat(0xffffff,{side:T.DoubleSide}),estouro={value:0};
  papel.onBeforeCompile=s=>{
   s.uniforms.queda=estouro;
   s.vertexShader='uniform float queda;\n'+s.vertexShader.replace('#include <project_vertex>',`
    float giro=queda*(2.+abs(instanceMatrix[3].x))+.7*instanceMatrix[3].z;
    transformed.xy=mat2(cos(giro),sin(giro),-sin(giro),cos(giro))*transformed.xy;
    vec4 local=instanceMatrix*vec4(transformed,1.);
    local.y-=min(local.y-.09,queda*(1.98+.35*sin(giro)));
    local.x+=.28*sin(giro);
    vec4 mvPosition=modelViewMatrix*local;
    gl_Position=projectionMatrix*mvPosition;`);
  };
  const festa=new T.InstancedMesh(plane,papel,280);
  let estado=1739;
  const rnd=()=>{estado=Math.imul(estado,48271)>>>0;return estado/4294967296};
  for(let i=0;i<festa.count;i++){
   const s=i%2?1:-1;
   mover.position.set(s*(2.11+5*rnd()),.85+6.51*rnd(),28.32+7*rnd());
   mover.scale.set(.055+rnd()*.066,.148+rnd()*.15,1);
   mover.rotation.set(rnd()*PI,rnd()*PI,rnd()*PI);mover.updateMatrix();
   festa.setMatrixAt(i,mover.matrix);festa.setColorAt(i,new T.Color([verde,laranja,gelo][i%3]));
  }
  festa.visible=false;g.add(festa);
  return {g,fantasma,relogio,semaforo,coroa,placaFim,fim,vitoria,festa,estouro,avanco,inicio:null};
 }
 function mostrar(ativo){
  ligada=!!ativo;
  if(ligada&&!pista)pista=construir();
  if(pista){
   pista.g.visible=ligada;
   if(ligada)atualizar(0,0,null,'pronto',false);
  }
 }
 function atualizar(tempo,progresso,zFantasma,estado,vitoria){
  if(!ligada||!pista)return;
  const p=pista,ganhou=estado==='fim'&&vitoria;
  p.relogio.value=reduzir.matches?0:tempo;
  p.avanco.value=172-(172-33.1)*progresso;
  p.fantasma.visible=Number.isFinite(zFantasma);
  if(p.fantasma.visible)p.fantasma.position.z=zFantasma;
  p.semaforo.color.setHex(estado==='pronto'?laranja:verde);
  p.coroa.color.setHex((estado==='fim'?ganhou:progresso>.72)?verde:laranja);
  p.placaFim.material=ganhou?p.vitoria:p.fim;
  p.festa.visible=!!ganhou;
  if(!ganhou)p.inicio=null;
  else{
   p.inicio??=skyTime.value;
   p.estouro.value=reduzir.matches?0:clamp(skyTime.value-p.inicio,0,4);
  }
 }
 return {mostrar,atualizar,pulso};
})();
