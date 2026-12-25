'use strict';
// GPS do carro. A malha de navegação e as distâncias do HUD continuam em rota().
const balizas27=(()=>{
 const faixa=2.55,passo=6.4,limite=11;
 const valido=p=>p&&Number.isFinite(p.x)&&Number.isFinite(p.z);
 const perto=(v,ruas)=>ruas.reduce((a,b)=>Math.abs(a-v)<=Math.abs(b-v)?a:b);
 const dist=(a,b)=>Math.hypot(b.x-a.x,b.z-a.z);
 const mover=(p,d,l)=>({x:p.x+d.x*l,z:p.z+d.z*l});
 const entre=(a,b,t)=>({x:a.x+(b.x-a.x)*t,z:a.z+(b.z-a.z)*t});

 // Os acessos do carro e da vaga aos eixos não são conversões. Na mesma
 // rua, rota() pode ligar diretamente dois pontos de faixas diferentes.
 function caminho(pontos,fim,vertical){
  const ruas=[];
  function rua(v,a,b){
   const sinal=Math.sign(v?b.z-a.z:b.x-a.x);
   if(!sinal)return;
   const eixo=v?perto(b.x,roadsX):perto(b.z,roadsZ);
   const linha=eixo+(v?-1:1)*faixa*sinal;
   const anterior=ruas.at(-1);
   if(anterior&&anterior.v===v&&anterior.linha===linha)return;
   ruas.push({v,linha,x:v?0:sinal,z:v?sinal:0});
  }
  if(pontos.length===2)rua(vertical,pontos[0],fim);
  else for(let i=1;i<pontos.length;i++){
   const a=pontos[i-1],b=pontos[i];
   if(dist(a,b)<.05)continue;
   if(Math.abs(a.x-b.x)<.05&&Math.abs(perto(b.x,roadsX)-b.x)<.05)rua(true,a,b);
   else if(Math.abs(a.z-b.z)<.05&&Math.abs(perto(b.z,roadsZ)-b.z)<.05)rua(false,a,b);
  }
  if(!ruas.length)return [];
  const proj=(p,r)=>r.v?{x:r.linha,z:p.z}:{x:p.x,z:r.linha};
  const nos=[proj(pontos[0],ruas[0])];
  for(let i=1;i<ruas.length;i++){
   const a=ruas[i-1],b=ruas[i];
   if(a.v===b.v)return [];
   nos.push({x:a.v?a.linha:b.linha,z:a.v?b.linha:a.linha});
  }
  const ultima=ruas.at(-1),alvo=proj(fim,ultima);
  nos.push(alvo);
  // Encurtar a tangente em quarteirões incompletos mantém cada arco
  // dentro da interseção e evita retornar na direção do motorista.
  const caminho=[nos[0]];
  for(let i=1;i<nos.length-1;i++){
   const c=nos[i],a=ruas[i-1],b=ruas[i],p=nos[i-1];
   const antes=(c.x-p.x)*a.x+(c.z-p.z)*a.z;
   if(antes<=0){caminho.pop();caminho.push(c);continue}
   const raio=Math.min(7,antes*.72,dist(c,nos[i+1])*.45);
   const ini=mover(c,a,-raio),fim=mover(c,b,raio);
   caminho.push(ini);
   for(let j=1;j<=10;j++){
    const t=j/10;
    caminho.push(entre(entre(ini,c,t),entre(c,fim,t),t));
   }
  }
  const l=Math.min(21,dist(caminho.at(-1),alvo));
  if(l>.1){
   const inicio=mover(alvo,ultima,-l);
   caminho.push(inicio);
   for(let j=1;j<=12;j++){
    const t=j/12;
    caminho.push(mover(entre(alvo,fim,t*t*(3-2*t)),ultima,(t-1)*l));
   }
  }
  return caminho;
 }
 // O trecho até a boca da travessa já foi amostrado em planta. Só a
 // continuação usa a projeção nas faixas das avenidas e seus cruzamentos.
 function daVila(pontos,saida,destino,vertical){
  if(saida>=pontos.length-1)return pontos;
  const via=caminho(pontos.slice(saida),destino,vertical);
  if(via.length<2)return pontos;
  const guia=pontos.slice(0,saida),a=guia.at(-1),b=via[0],c=via[1];
  const d=dist(a,b),e=dist(b,c),r=Math.min(5.7,d*.68,e*.53);
  if(r<.2)return guia.concat(via);
  const antes=entre(a,b,1-r/d),depois=entre(b,c,r/e);
  guia.push(antes);
  for(let i=1;i<=9;i++){
   const t=i/9;
   guia.push(entre(entre(antes,b,t),entre(b,depois,t),t))
  }
  return guia.concat(via.slice(1))
 }

 // Três desenhos. As cores são lineares, com a mesma conversão do jogo.
 const vert=`
  varying vec2 coord;
  varying float fase,distancia,espaco86;
  uniform float via86[11];
  void main(){
   vec4 p=vec4(position,1.);
   coord=uv;espaco86=1.;
   #ifdef USE_INSTANCING
    p=instanceMatrix*p;
    fase=instanceColor.r;espaco86=via86[int(instanceColor.g+.5)];
   #else
    fase=0.;
   #endif
   vec4 vista=modelViewMatrix*p;
   distancia=length(vista.xyz);
   gl_Position=projectionMatrix*vista;
  }`;
 const frag=`
  varying vec2 coord;
  varying float fase,distancia,espaco86;
  uniform float tempo,movimento,escuro,loja;
  float luz(float x){
   float onda=.5+.5*cos(6.2831853*(x-tempo*.57));
   return mix(.36,onda*onda*onda,movimento);
  }
  float tinta(float d,float r){
   float a=clamp(fwidth(d)*.6,.004,.17);
   return 1.-smoothstep(r-a,r+a,d);
  }
  void main(){
   vec3 menta=vec3(.025,1.,.704),sol=vec3(1.,.51,.066),gelo=vec3(.79,1.,.926);
   vec3 mar=vec3(.003,.035,.046);
   vec3 cor;
   float op;
   #if CAMADA==0
    vec2 p=(coord-.5)*vec2(3.2,3.9);
    float x=abs(p.x),pulso=luz(fase);
    float asa=abs(p.y+x*1.05-.9);
    float d=max(asa*.69,x-1.);
    float friso=max(.69*abs(p.y+x*1.05+.12),x-.67);
    float centro=tinta(d,.215),borda=tinta(d,.29),rastro=tinta(friso,.087);
    float halo=exp(-5.*max(0.,d-.18))*(1.-smoothstep(1.24,1.595,x));
    cor=mix(menta,mar,borda);
    cor=mix(cor,mix(menta,gelo,.14+.7*pulso+.12*(1.-x)),centro);
    cor=mix(cor,mix(menta,sol,pulso*.76),rastro);
    op=max(max(.88*borda,rastro*(.42+.49*pulso)),halo*(.29+.23*pulso));
    op*=espaco86*(1.-.59*smoothstep(34.,76.,distancia));
   #elif CAMADA==1
    // Bolsão aberto nas duas pontas, com cantos chanfrados e três
    // refletores laterais. O centro livre mantém o asfalto legível.
    vec2 p=abs((coord-.5)*vec2(5.8,8.6));
    vec2 q=p-vec2(2.13,3.65);
    float d=abs(max(max(q.x,q.y),(q.x+q.y+.43)*.7071));
    float pulso=luz(-p.y*.17);
    float raio=exp(-6.*d)*smoothstep(.6,1.7,p.x);
    float linha=tinta(d,.065)*smoothstep(.95,1.37,p.x);
    float marca=tinta(max(abs(p.x-1.81),abs(mod(p.y+.43,.86)-.43)*.49),.074)
                *(1.-smoothstep(2.,2.3,p.y));
    vec2 pe=vec2(q.x,p.y*.71);
    float foco=exp(-7.6*dot(pe,pe))*(.65+.35*pulso);
    cor=mix(menta,sol,max(max(marca,foco),smoothstep(2.94,3.16,p.y)*(.52+.48*loja)));
    cor=mix(cor,gelo,linha*pulso*.65);
    op=max(max(marca*.84,linha*.98),max(foco*.71,raio*(.4+.26*pulso)));
   #else
    // Fita contínua: os pulsos sobem pelas duas hastes até o fecho.
    float x=coord.x,y=coord.y;
    float pulso=luz(y*.23),haste=1.-smoothstep(1.42,1.53,y);
    float base=1.-smoothstep(.01,.62,y);
    float aplique=smoothstep(.93,.99,y)*(1.-smoothstep(1.26,1.31,y));
    float fecho=smoothstep(4.55,4.61,y);
    float faixa=tinta(abs(x),.054+haste*.061+base*.064+fecho*.026);
    float vinco=tinta(abs(x-.177),.025)*smoothstep(1.66,1.8,y)*
                (1.-smoothstep(.74,.85,fract((y-1.84)*2.8)));
    float halo=exp(-7.5*abs(x))*(1.-smoothstep(.22,.455,abs(x)));
    float ouro=max(max(aplique,fecho),max(vinco,base));
    cor=mix(menta,sol,ouro*(1.-smoothstep(.145,.32,abs(x))));
    cor=mix(cor,gelo,(.19+.67*pulso)*tinta(abs(x),.032));
    cor=mix(cor,mar,haste*(1.-aplique)*smoothstep(.067,.092,abs(x))*faixa*.88);
    op=max(max(faixa*.95,vinco*.89),halo*(.59+.36*pulso));
   #endif
   gl_FragColor=vec4(cor*(1.-.22*escuro),op*(1.-.1*escuro));
   #include <colorspace_fragment>
  }`;
 function arco(){
  const pos=[],uv=[],idx=[];
  for(const s of [-1,1]){
   for(let i=-1;i<=32;i++){
    const a=Math.max(0,i)*Math.PI/64,j=pos.length/3;
    for(const r of [-.47,.47]){
     pos.push(s*(2.13+r)*Math.cos(a),i<0?0:1.48+(2.13+r)*Math.sin(a),0);
     uv.push(r,i<0?0:1.48+2.13*a);
    }
    if(i<32)idx.push(j,j+1,j+2,j+1,j+3,j+2);
   }
  }
  const g=new T.BufferGeometry();
  g.setAttribute('position',new T.Float32BufferAttribute(pos,3));
  g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));
  g.setIndex(idx);return g;
 }
 function criar(scene){
  const grupo=new T.Group();
  grupo.name='Balizas da orla';grupo.visible=false;grupo.renderOrder=17;scene.add(grupo);
  const livres=new Float32Array(limite).fill(1);
  const u={via86:{value:livres},tempo:{value:0},movimento:{value:0},escuro:{value:0},loja:{value:0}};
  function material(camada){
   const m=new T.ShaderMaterial({vertexShader:vert,fragmentShader:frag,uniforms:u,
    defines:{CAMADA:camada},side:T.DoubleSide,transparent:true,depthWrite:false,toneMapped:false});
   m.extensions.derivatives=true;
   m.forceSinglePass=true;
   return m;
  }
  // Projeção rente à via. A frente elevada atravessava os pneus.
  const plano=new T.PlaneGeometry(3.2,3.9);
  const {position,uv}=plano.attributes;
  for(let i=0;i<position.count;i++)position.setZ(i,.005*uv.getY(i));
  const setas=new T.InstancedMesh(plano,material(0),limite);
  const vaga=new T.Mesh(new T.PlaneGeometry(5.8,8.6).rotateX(-Math.PI/2),material(1));
  const portal=new T.Mesh(arco(),material(2));
  setas.name='Rumo';vaga.name='Vaga';portal.name='Arco de chegada';
  grupo.add(setas,vaga,portal);
  setas.count=0;setas.instanceMatrix.setUsage(T.DynamicDrawUsage);
  const matriz=new T.Matrix4(),cor=new T.Color();
  // Uma medida por instância, mesmo com a câmera fotográfica e GPS parado.
  setas.onBeforeRender=()=>{
   const a=setas.instanceMatrix.array;
   for(let i=0;i<setas.count;i++){
    const x=a[i*16+12],z=a[i*16+14];
    let d=3.3;
    function medir(g){
      if(!g.visible)return;
      const dx=x-g.position.x,dz=z-g.position.z;
      if(dx*dx+dz*dz>42)return;
      const c=Math.cos(g.rotation.y),s=Math.sin(g.rotation.y);
      d=Math.min(d,Math.max(Math.abs(dx*c-dz*s)-1.1,Math.abs(dx*s+dz*c)-2.39))
    }
    medir(carro);for(const o of traffic)if(!o.retorno&&d>1.72)medir(o.car);
    const k=Math.min(1,Math.max(0,(d-1.72)/1.58));
    livres[i]=k*k*(3-2*k)
   }
   setas.material.uniformsNeedUpdate=true
  };
  function ocultar(){grupo.visible=false}
  function traçar(track,destino,loja){
   if(!valido(destino))return ocultar();
   const {x,z}=destino,pontos=track?.points;
   const vertical=Math.abs(x-perto(x,roadsX))<Math.abs(z-perto(z,roadsZ));
   grupo.visible=true;u.loja.value=loja?1:0;
   portal.position.set(x,.055,z);vaga.position.copy(portal.position);
   portal.rotation.y=vaga.rotation.y=vertical?0:Math.PI/2;
   setas.count=0;setas.visible=false;
   if(!Array.isArray(pontos)||!pontos.length||!pontos.every(valido))return ocultar();
   const l=dist(pontos[0],destino);
   portal.visible=vaga.visible=l<155;
   if(pontos.length<2||l<9)return;
   const curva=track.saida56?daVila(pontos,track.saida56,destino,vertical):caminho(pontos,destino,vertical);
   // As marcas são ancoradas na vaga. O recálculo do GPS durante o
   // deslocamento não arrasta a pintura junto com o carro.
   const max=typeof eco!=='undefined'&&eco?7:limite;
   let total=0;
   for(let i=1;i<curva.length;i++)total+=dist(curva[i-1],curva[i]);
   let resto=(total-7)%passo,indice=Math.floor((total-7)/passo);
   for(let i=1;i<curva.length&&setas.count<max;i++){
    const a=curva[i-1],b=curva[i],d=dist(a,b);
    if(d<.0001)continue;
    const dx=(b.x-a.x)/d,dz=(b.z-a.z)/d;
    while(resto<=d&&indice>=0&&setas.count<max){
     const px=a.x+dx*resto,pz=a.z+dz*resto;
     if(Math.hypot(px-pontos[0].x,pz-pontos[0].z)>4.7){
      const piso=track.saida56?plantas56.cota(px,pz,dx,dz):0;
      matriz.set(-dz,dx,0,px, 0,0,1,.032+piso, dx,dz,0,pz, 0,0,0,1);
      setas.setMatrixAt(setas.count,matriz);
      setas.setColorAt(setas.count,cor.setRGB(-(indice%6)/6,setas.count,0));setas.count++;
     }
     resto+=passo;indice--;
    }
    resto-=d;
   }
   if(setas.count){
    setas.visible=true;setas.instanceMatrix.needsUpdate=setas.instanceColor.needsUpdate=true;
    setas.computeBoundingSphere();
   }
  }
  function quadro(t,noite,calmo){
   u.tempo.value=calmo?0:t;
   u.movimento.value=calmo?0:1;
   u.escuro.value=noite?1:0;
  }
  return {traçar,quadro,ocultar};
 }
 return {criar};
})();
