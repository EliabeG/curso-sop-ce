'use strict';
// Lança do lavador. Os efeitos são apenas visuais. A determinação da área
// limpa e o cálculo do trocador ficam fora da ferramenta.
const lanca38=(()=>{
 const {PI,cos,sin,sqrt,max,min}=Math,volta=2*PI;
 const V=(...v)=>new T.Vector3(...v),lim=(v,a,b)=>max(a,min(b,v));
 // O centro da saída do bico é a origem local. O jato segue −Z.
 function ferramenta(){
  const r=new T.Group();r.name='Lança de hidrojateamento';
  const inox=new T.MeshStandardMaterial({vertexColors:true,metalness:.86,roughness:.225}),
   esmalte=new T.MeshStandardMaterial({vertexColors:true,metalness:.46,roughness:.31}),
   borracha=new T.MeshStandardMaterial({vertexColors:true,metalness:.04,roughness:.63}),
   luz=new T.MeshBasicMaterial({vertexColors:true,toneMapped:false});
  const aco=0xc5d6df,brilho=0xe5f2fb,escuro=0x476072,latao=0xf6b96c,anel=0x09141e,
   preto=0x192632,mar=0x04676c,marinho=0x103344,manga=0xff9927,coral=0xec5e24;
  const formas=new Map(),m=new T.Matrix4(),n=new T.Matrix3(),tinta=new T.Color(),p=V();
  function somar(mat,c,g,x,y,z,rx=0,rz=0){
   let b=formas.get(mat);
   if(!b){b={pos:[],nor:[],cores:[],ix:[]};formas.set(mat,b)}
   const base=b.pos.length/3,A=g.attributes;
   m.makeRotationFromEuler(new T.Euler(rx,0,rz,'ZXY'));m.setPosition(x,y,z);
   n.getNormalMatrix(m);tinta.set(c);
   for(let j=0;j<A.position.count;j++){
    p.fromBufferAttribute(A.position,j).applyMatrix4(m);b.pos.push(p.x,p.y,p.z);
    p.fromBufferAttribute(A.normal,j).applyNormalMatrix(n);b.nor.push(p.x,p.y,p.z);
    b.cores.push(tinta.r,tinta.g,tinta.b)
   }
   for(const i of g.index.array)b.ix.push(base+i);
   g.dispose()
  }
  const cil=(mat,c,z0,z1,r0,r1=r0,k=32)=>
   somar(mat,c,new T.CylinderGeometry(r1,r0,z1-z0,k),0,0,(z0+z1)/2,PI/2);
  function faixa(mat,c,z,raio,altura,l,d,ang=0){
   somar(mat,c,new T.BoxGeometry(l,altura,d),-sin(ang)*raio,cos(ang)*raio,z,0,ang)
  }
  function junta(mat,c,z,raio,esp){
   somar(mat,c,new T.TorusGeometry(raio,esp,6,32),0,0,z)
  }
  // Ponteira de latão, sede usinada e porca sextavada.
  cil(inox,latao,0,.014,.014,.018);
  cil(inox,aco,.013,.042,.022,.039);
  cil(inox,brilho,.042,.052,.039);
  cil(borracha,anel,.052,.061,.037);
  cil(inox,escuro,.061,.08,.043,.043,12);
  cil(inox,latao,.08,.091,.034);
  cil(inox,latao,.091,.123,.047,.047,6);
  cil(inox,brilho,.123,.128,.037,.032);
  cil(inox,aco,.128,.301,.025);
  junta(inox,escuro,.144,.025,.0024);
  junta(inox,brilho,.15,.025,.0022);
  // Capa curta de proteção com nervuras longitudinais.
  cil(borracha,preto,.168,.19,.031,.049);
  cil(esmalte,manga,.19,.235,.05,.054);
  cil(borracha,anel,.235,.255,.052,.038);
  cil(inox,escuro,.255,.274,.033);
  for(let j=0;j<14;j++)faixa(borracha,preto,.219,.052,.007,.011,.034,j*volta/14);
  junta(inox,brilho,.182,.044,.0022);
  junta(esmalte,coral,.195,.05,.0025);
  // Engate rápido, isolamento e proteção da empunhadura.
  cil(inox,aco,.285,.321,.032,.058);
  cil(inox,brilho,.321,.339,.058);
  cil(borracha,anel,.339,.359,.054);
  cil(esmalte,marinho,.359,.386,.064,.074);
  cil(esmalte,mar,.386,.644,.074,.083);
  cil(borracha,preto,.644,.707,.083,.088);
  for(let j=0;j<4;j++)junta(borracha,anel,.656+j*.013,.085,.0036);
  for(let j=0;j<10;j++){
   const a=volta*j/10;
   faixa(borracha,anel,.402,.073,.009,.025,.052,a);
   faixa(inox,escuro,.402,.078,.004,.012,.033,a);
   faixa(borracha,preto,.579,.081,.012,.023,.108,a);
   faixa(inox,aco,.518,.081,.006,.012,.011,a)
  }
  junta(inox,aco,.374,.071,.004);
  junta(esmalte,manga,.449,.076,.005);
  junta(esmalte,manga,.461,.077,.0025);
  cil(esmalte,manga,.707,.768,.089,.096);
  cil(borracha,preto,.768,1.48,.096,.104);
  for(let j=0;j<11;j++)junta(borracha,anel,.785+.028*j,.098,.005);
  // Diodos na face voltada ao operador. Só indicam o acionamento.
  faixa(inox,escuro,.511,.078,.022,.064,.132);
  faixa(borracha,anel,.511,.09,.007,.057,.125);
  for(let j=0;j<4;j++)faixa(luz,0xbffcf6,.481+j*.019,.095,.003,.039,.011);
  for(const [mat,b] of formas){
   const g=new T.BufferGeometry();
   for(const [id,d] of [['position',b.pos],['normal',b.nor],['color',b.cores]])
    g.setAttribute(id,new T.Float32BufferAttribute(d,3));
   g.setIndex(b.ix);g.computeBoundingSphere();
   const o=new T.Mesh(g,mat);
   o.name=mat===inox?'Aço e latão':mat===esmalte?'Esmalte':mat===luz?'Indicador':'Proteção';
   r.add(o)
  }
  return {r,luz}
 }
 // Cone com filamentos contínuos ao redor do eixo. O perfil do jato é
 // estreito no início e as bordas se dispersam em direção ao impacto.
 function agua(){
  const geometria=new T.CylinderGeometry(.071,.009,1,20,28,true);
  geometria.translate(0,.5,0);geometria.rotateX(-PI/2);
  const mat=new T.ShaderMaterial({
   uniforms:{tempo:{value:0}},transparent:true,depthWrite:false,
   vertexShader:`
    varying vec2 v;
    varying float frente;
    uniform float tempo;
    void main(){
     v=uv;
     vec3 p=position;
     float a=uv.x*6.2831853;
     p.xy*=1.+uv.y*(.077*sin(13.*a+uv.y*31.-tempo*20.)+.044*sin(21.*a-43.*uv.y+tempo*42.));
     vec4 mv=modelViewMatrix*vec4(p,1.);
     frente=dot(normalize(-mv.xyz),normalize(normalMatrix*normal));
     gl_Position=projectionMatrix*mv;
    }`,
   fragmentShader:`
    varying vec2 v;
    varying float frente;
    uniform float tempo;
    void main(){
     float a=v.x*6.2831853;
     float onda=v.y*39.-tempo*57.;
     float ruga=sin(4.*a+.76*onda)+.48*sin(7.*a-onda)+.35*sin(onda*.34-a);
     float fio=.5+.5*sin(7.*a+v.y*11.+2.*ruga);
     float f=.5+.5*sin(11.*a+onda+1.7*ruga);
     float k=clamp(frente*3.9,0.,1.);
     float brilho=.31+.38*fio+.19*f+.15*k;
     vec3 cor=mix(vec3(.045,.33,.67),vec3(.94,1.,1.),brilho);
     gl_FragColor=vec4(cor,(.19+.47*k+.23*f+.1*fio)*(1.-.47*v.y));
     #include <tonemapping_fragment>
     #include <colorspace_fragment>
    }`
  });
  const o=new T.Mesh(geometria,mat);o.name='Jato';o.renderOrder=3;o.visible=false;
  return o
 }
 function fumaca(){
  const n=64,b=new Uint8Array(4*n*n);
  for(let y=0;y<n;y++)for(let x=0;x<n;x++){
   const dx=(x+.5)/32-1,dy=(y+.5)/32-1,k=4*(n*y+x),q=max(0,1-dx*dx-dy*dy);
   b[k]=b[k+1]=b[k+2]=255;
   b[k+3]=Math.round(255*q*q*(.8+.1*sin(19*dx+10*dy)+.1*cos(9*dx-16*dy)))
  }
  const tex=new T.DataTexture(b,n,n);
  tex.magFilter=tex.minFilter=T.LinearFilter;tex.needsUpdate=true;return tex
 }
 function criar(){
  const raiz=new T.Group(),{r,luz}=ferramenta(),jato=agua();
  raiz.name='Hidrojato';raiz.add(r,jato);
  let sorte=23887;
  function aleatorio(){
   sorte=(Math.imul(1664525,sorte)+1013904223)>>>0;return sorte/4294967296
  }
  const p=V(),s=V(),d=V(),u=V(),v=V(),mat=new T.Matrix4(),q=new T.Quaternion(),cor=new T.Color();
  const eixo=V(0,1,0),anterior=V();
  const reduz=typeof matchMedia==='function'?matchMedia('(prefers-reduced-motion: reduce)'):null;
  function lote(nome,geo,material,n,ordem){
   const o=new T.InstancedMesh(geo,material,n);
   o.instanceMatrix.setUsage(T.DynamicDrawUsage);
   o.setColorAt(0,cor);o.instanceColor.setUsage(T.DynamicDrawUsage);
   o.name=nome;o.count=0;o.renderOrder=ordem;o.visible=false;
   // As matrizes são renovadas a cada quadro em coordenadas do mundo.
   o.frustumCulled=false;raiz.add(o);
   return o
  }
  function desenhar(o){
   mat.compose(p,q,s);o.setMatrixAt(o.count,mat);o.setColorAt(o.count,cor);o.count++
  }
  function publicar(o){
   o.visible=o.count>0;
   if(!o.visible)return;
   for(const a of [o.instanceMatrix,o.instanceColor]){
    a.clearUpdateRanges();a.addUpdateRange(0,a.itemSize*o.count);a.needsUpdate=true
   }
  }
  const gotas=lote('Respingos',new T.SphereGeometry(1,5,3),
   new T.MeshBasicMaterial({transparent:true,opacity:.8,depthWrite:false,toneMapped:false}),156,4);
  const crostas=lote('Fragmentos',new T.IcosahedronGeometry(1,0),
   new T.MeshStandardMaterial({roughness:.86,metalness:.13}),36,0);
  const nevoa=lote('Névoa',new T.PlaneGeometry(),
   new T.MeshBasicMaterial({map:fumaca(),transparent:true,opacity:.24,depthWrite:false,toneMapped:false}),32,5);
  // Partículas próprias do jato. A distribuição não muda ao variar a taxa de quadros.
  const fitas=Array.from({length:62},()=>({
   ang:volta*aleatorio(),r:.44+1.27*aleatorio(),fase:aleatorio(),
   freq:2.64+2.46*aleatorio(),esp:.0014+.0032*aleatorio(),tam:.014+.067*aleatorio()
  }));
  function filamentos(t){
   u.setFromMatrixColumn(mat.makeRotationFromQuaternion(r.quaternion),0);
   v.setFromMatrixColumn(mat,1);
   d.setFromMatrixColumn(mat,2).negate();
   q.setFromUnitVectors(eixo,d);
   const n=reduz?.matches?18:fitas.length;
   for(let j=0;j<n;j++){
    const f=fitas[j],a=(f.fase+f.freq*t)%1,raio=f.r*(.006+.088*a*a),k=.48+.65*a;
    p.copy(r.position).addScaledVector(d,a*jato.scale.z);
    p.addScaledVector(u,raio*cos(f.ang)).addScaledVector(v,raio*sin(f.ang));
    s.set(f.esp*k,f.tam*k,f.esp*k);
    cor.setRGB(.47+.39*a,.83+.16*a,1);
    desenhar(gotas)
   }
  }
  // A água, os flocos de óxido e a névoa já lançados conservam a própria
  // posição quando a mira se desloca. Emissão e trajetória em segundos.
  function emissor(obj,n,taxa){
   return {obj,n,taxa,cursor:0,fracao:0,partes:Array.from({length:n},()=>({
    pos:V(),vel:V(),tempo:0,duracao:0,raio:0,angulo:0,tom:0
   }))}
  }
  const efeitos=[emissor(gotas,94,190),emissor(crostas,36,52),emissor(nevoa,32,54)];
  const oxidos=[0x874523,0xc27637,0x6c3925,0xe0a65a];
  function espalhar(g,alvo,passo,ligado,inicio,arrasto,cam){
   const vapor=g.obj===nevoa,floco=g.obj===crostas;
   const taxa=g.taxa*(reduz?.matches ? .36 : 1);
   if(ligado){
    if(inicio)g.fracao=1;
    g.fracao+=passo*taxa;
    while(g.fracao>=1){
     g.fracao--;
     const a=g.partes[g.cursor];g.cursor=(g.cursor+1)%g.n;
     const idade=min(passo,g.fracao/taxa),ang=volta*aleatorio();
     const raio=(vapor?.09:.045)*sqrt(aleatorio());
     a.pos.copy(alvo);
     if(arrasto&&passo)a.pos.lerp(anterior,idade/passo);
     a.pos.x+=cos(ang)*raio;a.pos.y+=sin(ang)*raio;a.pos.z+=.018;
     const w=(vapor?.45:floco?.77:1.43)*(.26+aleatorio());
     a.vel.set(w*cos(ang),w*sin(ang)+(vapor?.37:floco?.53:.68),
      (vapor?.54:floco?1.13:1.81)*(.34+.7*aleatorio()));
     a.raio=vapor?.105+.21*aleatorio():floco?.008+.023*aleatorio():.004+.009*aleatorio();
     a.tom=vapor?0xe3f7ff:floco?oxidos[Math.floor(aleatorio()*4)]:
      aleatorio()<.28?0x7dd9ff:0xf4ffff;
     a.angulo=aleatorio()*volta;a.tempo=idade-passo;
     a.duracao=(vapor?.398:floco?.52:.39)*(.57+.55*aleatorio())
    }
   }else g.fracao=0;
   for(const a of g.partes){
    if(a.tempo>=a.duracao)continue;
    a.tempo+=passo;if(a.tempo>=a.duracao)continue;
    const h=a.tempo,f=h/a.duracao,r=a.raio*min(1,(1-f)*3.55);
    p.copy(a.pos).addScaledVector(a.vel,h);cor.set(a.tom);
    if(vapor){
     q.copy(cam.quaternion);s.setScalar(r*(.41+1.38*f))
    }else{
     p.y-=4.905*h*h;
     if(floco){
      q.setFromAxisAngle(eixo,a.angulo+h*11);
      s.set(r,.76*r,.41*r)
     }else{
      d.copy(a.vel);d.y-=9.81*h;
      s.set(r,r*(1.3+1.44*d.length()),r);
      q.setFromUnitVectors(eixo,d.normalize())
     }
    }
    desenhar(g.obj)
   }
  }
  let ligada=false,arrastouSujo=false;
  function atualizar(t,dt,cam,alvo,acionada=false,sujo=false){
   cam.updateWorldMatrix(true,false);
   p.copy(alvo).project(cam);
   const a=cam.projectionMatrix.elements,tempo=reduz?.matches?0:t;
   // A âncora no visor acompanha a mira sem ocupar a faixa útil dos tubos.
   const x=lim(.526+.348*p.x,.28,.835);
   const y=lim(-.685+.138*p.y,-.802,-.602);
   const recuo=acionada?.018+.0025*sin(tempo*75):0,prof=1.85-recuo;
   r.position.set((x+a[8])*prof/a[0],(y+a[9])*prof/a[5],-prof).applyMatrix4(cam.matrixWorld);
   u.setFromMatrixColumn(cam.matrixWorld,1);
   mat.lookAt(r.position,alvo,u);r.quaternion.setFromRotationMatrix(mat);
   const largura=lim((2.9042/a[5])**.64,.75,1.8);
   r.scale.set(largura,largura,1);
   luz.color.set(acionada?0x61ffea:0x295255);
   jato.visible=!!acionada;
   gotas.count=nevoa.count=crostas.count=0;
   if(acionada){
    jato.position.copy(r.position);jato.quaternion.copy(r.quaternion);
    jato.scale.z=r.position.distanceTo(alvo);
    jato.material.uniforms.tempo.value=tempo;
    filamentos(tempo)
   }
   // 0,6 s excede a vida máxima de qualquer partícula residual.
   const passo=lim(dt,0,.6),arrasto=ligada&&anterior.distanceToSquared(alvo)<.16;
   for(const g of efeitos){
    const ativo=acionada&&(g.obj!==crostas||sujo);
    espalhar(g,alvo,passo,ativo,!ligada||g.obj===crostas&&!arrastouSujo,arrasto,cam);
    publicar(g.obj)
   }
   anterior.copy(alvo);ligada=!!acionada;arrastouSujo=!!(acionada&&sujo)
  }
  return {raiz,atualizar}
 }
 return {criar}
})();
