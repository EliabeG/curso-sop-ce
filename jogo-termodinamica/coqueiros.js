'use strict';
// Coqueiros de Costa Clara. Reaproveita todas as posições, escalas e inclinações
// que mundo.js já sorteou, sem acrescentar uma única chamada ao gerador da cidade.
const coqueirosOrla=(()=>{
 let estado=816025;
 const sorte=()=>{estado=(Math.imul(1664525,estado)+1013904223)>>>0;return estado/4294967296};
 const t={value:0},copa=[],instancias=[],matriz=new T.Matrix4();
 const mapa=texture(1536,1024,(c,w,h)=>{
  // A nervura e os dois conjuntos de folíolos ocupam a parte superior do atlas.
  const eixo=356;
  for(const s of [-1,1])for(let j=0;j<82;j++){
   const f=j/82,x=5+f*1400,a=15+sorte()*15;
   const tamanho=Math.pow(Math.sin(PI*(f*.91+.055)),.71);
   const y=s*tamanho*(222+sorte()*116),l=(132+99*sorte())*(1.-f*.59);
   const g=c.createLinearGradient(x,eixo,x+l,eixo+y);
   const v=sorte();
   g.addColorStop(0,'#426227');g.addColorStop(.32,v<.5?'#639439':'#719c37');
   g.addColorStop(.8,v>.88?'#99a840':v>.45?'#6e9839':'#43804c');
   g.addColorStop(1,v>.94?'#ad8136':'#8da543');
   if(sorte()<.065)continue;
   c.beginPath();c.moveTo(x,eixo);
   c.bezierCurveTo(x+l*.28,eixo+y*.27,x+l*.43,eixo+y*.84,x+l,eixo+y);
   c.bezierCurveTo(x+l*.51+a*.42,eixo+y*.87,x+l*.39+a,eixo+y*.27,x+a,eixo);
   c.fillStyle=g;c.fill();
   c.beginPath();c.moveTo(x+a*.55,eixo);
   c.bezierCurveTo(x+l*.37+a*.51,eixo+y*.27,x+l*.52,eixo+y*.86,x+l,eixo+y);
   c.strokeStyle='#cdcf7766';c.lineWidth=1.9;c.stroke();
  }
  c.fillStyle='#9c9d46';c.beginPath();c.moveTo(1,eixo-17);c.lineTo(w-2,eixo);c.lineTo(1,eixo+18);c.fill();
  c.fillStyle='#e8c073';c.fillRect(0,eixo-3,935,4);
  // Anéis de crescimento e fibras na casca do tronco.
  c.fillStyle='#906f55';c.fillRect(0,728,w,296);
  for(let j=0;j<29;j++){
   const y=738+j*9.5,g=c.createLinearGradient(0,y,0,y+10);
   g.addColorStop(0,'#453b32');g.addColorStop(.16,'#856749');g.addColorStop(.77,'#99816b');g.addColorStop(1,'#b59c7e');
   c.fillStyle=g;c.beginPath();c.moveTo(0,y);
   for(let i=0;i<=96;i++)c.lineTo(i*16,y+1.2*Math.sin(i*.327+j)+sorte()*1.4);
   c.lineTo(w,y+13);c.lineTo(0,y+13);c.fill();
  }
  for(let i=0;i<9500;i++){
   c.fillStyle=i%2?'#37262236':'#f1dab124';
   c.fillRect(w*sorte(),737+277*sorte(),1+sorte()*9,1+sorte()*3);
  }
 });mapa.anisotropy=2;
 for(let j=0;j<22;j++){
  const k=j/21;
  copa.push({a:j*2.4+.21*sorte(),r:3.87-1.61*k+.54*(sorte()-.5),
   alto:1.38+3.54*k+.58*sorte(),caida:4.16-k*1.81+.91*(sorte()-.5),
   lado:.53+sorte()*.18,cor:new T.Color(j<3?0xb89a58:0xb2c68c).multiplyScalar(.62+k*.66+sorte()*.46)});
 }
 function malha(nivel){
  const pos=[],cores=[],uv=[],indices=[];
  function vert(x,y,z,u,v,cor){
   pos.push(x,y,z);uv.push(u,v);cores.push(cor.r,cor.g,cor.b);return pos.length/3-1;
  }
  const n=[22,14,9][nivel],aneis=[14,7,3][nivel],lados=[10,8,6][nivel];
  for(let j=0;j<=aneis;j++){
   const f=j/aneis,y=8.77*f,r=.158+.058*(1.-f)+.129*Math.exp(-18*f)+.034*f**9;
   const tom=new T.Color(0xffffff).multiplyScalar(.79+.33*f-.53*f**8);
   for(let i=0;i<=lados;i++){
    const a=TAU*i/lados;
    const k=vert(.86*f*f+r*Math.sin(a),y,r*Math.cos(a),i/lados,.014+.262*f,tom);
    if(i<lados&&j<aneis)indices.push(k,k+1,k+lados+1,k+1,k+lados+2,k+lados+1);
   }
  }
  for(let j=0;j<n;j++){
   const {a,r,alto,caida,lado,cor}=copa[Math.floor(j*22/n)];
   const seg=[11,6,3][nivel],largura=nivel===0?4:2;
   for(let k=0;k<=seg;k++)for(let i=0;i<=largura;i++){
    const f=k/seg,b=i*2/largura-1;
    const w=b*lado*(.82+.23*f-.33*f**6)*(1.+.16*nivel),l=f*r+.23*Math.sin(PI*f)*Math.cos(a*3);
    const y=8.72+alto*f-caida*f*f-Math.abs(b)*(.118+.323*f)+Math.sin(a)*b*f*.23;
    const p=vert(.86+Math.sin(a)*l+Math.cos(a)*w,y,Math.cos(a)*l-Math.sin(a)*w,
     .004+.973*f,1.-(356+346*b)/1024,cor);
    if(k<seg&&i<largura)indices.push(p,p+largura+1,p+1,p+1,p+largura+1,p+largura+2);
   }
  }
  const g=new T.BufferGeometry();
  g.setAttribute('position',new T.Float32BufferAttribute(pos,3));g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));
  g.setAttribute('color',new T.Float32BufferAttribute(cores,3));g.setIndex(indices);
  g.computeVertexNormals();g.computeBoundingSphere();return g;
 }
 function material(i){
  const mat=matte(0xffffff,{map:mapa,vertexColors:true,side:T.DoubleSide,alphaTest:[.34,.28,.205][i]});
  mat.onBeforeCompile=s=>{
   Object.assign(s.uniforms,{relogio:t,vento:temporalCosta,noitePalma:night});
   s.vertexShader='uniform float relogio,vento;\n'+s.vertexShader.replace('#include <begin_vertex>',`
    #include <begin_vertex>
    #ifdef USE_INSTANCING
     float fase=instanceMatrix[3].x*.61+instanceMatrix[3].z*.31;
    #else
     float fase=modelMatrix[3].x;
    #endif
    float folha=step(.298,uv.y);
    float onda=relogio*1.94+fase+position.z*.68+uv.x*2.45;
    float k=(.064+vento*.16)*folha*uv.x;
    transformed.x+=k*(.85+.53*sin(onda*.72));
    transformed.y+=k*(sin(onda)+.33*sin(3.*onda+position.x))+.31*folha*uv.x*uv.x*sin(fase+position.x*.94);
   `);
   s.fragmentShader='uniform float noitePalma;\n'+s.fragmentShader
    .replace('#include <clipping_planes_fragment>',`
      #include <clipping_planes_fragment>
      float d=1./max(.0001,gl_FragCoord.w);
      if(d<3.5&&smoothstep(1.9,3.5,d)<fract(dot(floor(gl_FragCoord.xy),vec2(.75488,.56984))))discard;
    `)
    .replace('#include <emissivemap_fragment>',`
      #include <emissivemap_fragment>
      float translucida=step(.298,vMapUv.y);
      totalEmissiveRadiance+=diffuseColor.rgb*mix(.064,.31,translucida)*(1.-.81*noitePalma);
    `);
  };
  return mat;
 }
 for(const o of palmeirasPorQuadra){
  for(let i=0;i<o.count;i++){
   o.getMatrixAt(i,matriz);
   instancias.push({matriz:matriz.clone(),p:V(.78,6.5,0).applyMatrix4(matriz),
    escala:matriz.elements[5],tom:new T.Color().setRGB(.81+sorte()*.32,.82+sorte()*.31,.78+sorte()*.4)});
  }
  o.removeFromParent();
 }
 palmeirasPorQuadra.length=0;
 const grupos=[0,1,2].map(i=>{
  const g=new T.InstancedMesh(malha(i),material(i),instancias.length);
  g.name='Coqueiros · detalhe '+i;g.frustumCulled=false;g.castShadow=i===0;g.receiveShadow=i===0;
  g.instanceMatrix.setUsage(T.DynamicDrawUsage);
  g.setColorAt(0,new T.Color());g.instanceColor.setUsage(T.DynamicDrawUsage);
  scene.add(g);return g;
 });
 // Os exemplares do jardim do píer usam a mesma lâmina recortada.
 scene.traverse(o=>{
  if(o.isMesh&&o.material===leaves&&o.geometry===palmeiraLeve){
   o.material=grupos[0].material;o.geometry=grupos[0].geometry;
  }
 });
 // Os modelos do píer e do teleférico ainda reutilizam estas três malhas.
 // Com o paisagismo da cidade instalado, só o gerenciador novo desenha as
 // quadras. O módulo de coqueiros isolado também funciona em cenas menores.
 if(typeof flora56!=='undefined'){
  const flora=flora56.instalar(instancias,grupos);
  for(const g of grupos){g.visible=false;g.count=0}
  flora.atualizar(0);
  return {atualizar(segundos){t.value=segundos;flora.atualizar(segundos)},reflexo:flora.reflexo}
 }
 const frustum=new T.Frustum(),esfera=new T.Sphere();
 const ultima=V(1e5,0,0),anterior=new T.Quaternion();
 let fov=0,aspecto=0,economia;
 function atualizar(segundos){
  t.value=segundos;
  if(economia===eco&&fov===camera.fov&&aspecto===camera.aspect&&
     ultima.distanceToSquared(camera.position)<.8&&anterior.angleTo(camera.quaternion)<.024)return;
  ultima.copy(camera.position);anterior.copy(camera.quaternion);fov=camera.fov;aspecto=camera.aspect;economia=eco;
  camera.updateMatrixWorld();
  frustum.setFromProjectionMatrix(matriz.multiplyMatrices(camera.projectionMatrix,camera.matrixWorldInverse));
  for(const o of grupos)o.count=0;
  const foc=1/Math.tan(fov*PI/360);
  for(const {matriz,p,escala,tom} of instancias){
   const d=p.distanceTo(ultima);
   if(d>447)continue;
   esfera.center.copy(p);esfera.radius=escala*8+d*.035;
   if(d>59&&!frustum.intersectsSphere(esfera))continue;
   const tamanho=foc*escala/d;
   const o=grupos[tamanho>(eco?.086:.054)?0:tamanho>(eco?.028:.016)?1:2];
   o.setMatrixAt(o.count,matriz);o.setColorAt(o.count,tom);o.count++;
  }
  for(const o of grupos){
   o.visible=o.count>0;
   for(const a of [o.instanceMatrix,o.instanceColor]){
    a.clearUpdateRanges();a.addUpdateRange(0,o.count*a.itemSize);a.needsUpdate=o.visible;
   }
  }
 }
 atualizar(0);
 const originais=grupos.map(g=>g.geometry);
 function reflexo(molhado){
  for(let j=0;j<2;j++)grupos[j].geometry=originais[molhado?2:j];
 }
 return {atualizar,reflexo};
})();
