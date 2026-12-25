'use strict';
// Gaivotas da orla. Os voos são cenográficos, sem vínculo com a física das missões.
const aves44=(()=>{
 const {PI,sin,cos}=Math;
 // Centro, raios, ângulo de partida, velocidade angular e número de indivíduos.
 // Nos dois circuitos urbanos altos as aves pairam acima do gabarito da quadra.
 const rotas=[
  [-22,56.8,-152,16.8,20,1.18,.328,5],
  [14,18.2,106,16.5,31,2.39,.251,5],
  [83,8.1,-147,16,33,1.6,-.263,4],
  [3,19,-39,10,24,-.42,-.323,3],
  [54,45,-256,20,21,1.4,.346,3],
  [-62,58.2,155,27,41,-1.5,-.235,5],
  [72,14,115,17,27,1.5,.288,4]
 ];
 // Uma malha por parte rígida. Modelo em metros, bico voltado para -Z.
 function modelo(){
  const neve=0xfffcf2,prata=0xb5c2ce,cinza=0x8696a7,tinta=0x1b2639,ouro=0xffb62f;
  let xyz=[],rgb=[],indices=[];
  function anel(pontos,ligar){
   const n=pontos.length,origem=xyz.length/3;
   for(let i=0;i<n;i++){
    const [x,y,z,cor]=pontos[i],c=new T.Color(cor);
    xyz.push(x,y,z);rgb.push(c.r,c.g,c.b);
    if(ligar){
     const a=origem+i,b=origem+(i+1)%n;
     indices.push(a-n,b-n,a,b-n,b,a)
    }
   }
  }
  function terminar(){
   const g=new T.BufferGeometry();
   g.setAttribute('position',new T.Float32BufferAttribute(xyz,3));
   g.setAttribute('color',new T.Float32BufferAttribute(rgb,3));
   g.setIndex(indices);g.computeVertexNormals();g.computeBoundingSphere();
   xyz=[];rgb=[];indices=[];return g
  }
  function espelhar(g){
   const copia=g.clone().scale(-1,1,1),f=copia.index.array;
   for(let i=0;i<f.length;i+=3){const a=f[i+1];f[i+1]=f[i+2];f[i+2]=a}
   return copia
  }
  function perfil(secoes,n=10){
   secoes.forEach(([z,x,y,w,h,cor,dorso=cor],i)=>{
    anel(Array.from({length:n},(_,j)=>{
     const a=2*PI*j/n;
     return [x+w*cos(a),y+h*sin(a),z,sin(a)>.34?dorso:cor]
    }),i>0)
   })
  }
  // Cabeça, peito arredondado, dorso perolado e uropígio.
  perfil([
   [-.278,0,.052,.007,.009,neve],[-.26,0,.055,.043,.042,neve],
   [-.222,0,.055,.057,.057,neve],[-.185,0,.041,.054,.057,neve],
   [-.15,0,.019,.048,.053,neve],[-.108,0,.004,.069,.067,neve,prata],
   [-.046,0,0,.088,.079,neve,cinza],[.029,0,0,.084,.069,neve,cinza],
   [.11,0,.004,.067,.054,neve,prata],[.20,0,.008,.04,.036,neve],
   [.256,0,.013,.002,.003,neve]
  ]);
  perfil([[-.354,0,.033,.001,.002,ouro],[-.346,0,.046,.008,.011,0xf58026],
   [-.333,0,.048,.013,.016,ouro],[-.304,0,.05,.015,.014,ouro],[-.257,0,.052,.022,.021,ouro]],7);
  for(const s of [-1,1]){
   const x=.055*s;
   perfil([[-.24,x,.066,.001,.001,tinta],[-.231,x,.066,.007,.008,tinta],[-.222,x,.066,.001,.001,tinta]],6);
   perfil([[.12,s*.023,-.025,.01,.009,0xcc742e],[.20,s*.032,-.026,.009,.007,ouro],
    [.246,s*.04,-.023,.02,.004,0xe89c50],[.253,s*.04,-.023,.002,.002,0xe89c50]],5)
  }
  for(let i=-3;i<=3;i++){
   const z=.362-.002*i*i,y=.017-.0012*i*i;
   perfil([[.131,.008*i,.008,.02,.012,neve],[z-.026,.033*i,y,.019,.004,0xe5edf3],
    [z-.006,.036*i,y+.003,.016,.003,neve],[z,.036*i,y+.004,.003,.001,neve]],6)
  }
  const corpo=terminar();
  // Nervuras com bordo de ataque arredondado e bordo de fuga fino.
  function asa(secoes){
   secoes.forEach(([x,frente,tras,h,cor,borda=cor],i)=>{
    const d=tras-frente,baixo=cor===tinta?0x354256:neve;
    anel([[x,0,frente,cor],[x,h*.75,frente+.12*d,cor],[x,h,frente+.33*d,cor],
     [x,.5*h,frente+.76*d,cor],[x,-.05*h,tras,borda],
     [x,-.46*h,frente+.7*d,baixo],[x,-.5*h,frente+.13*d,baixo]],i>0)
   })
  }
  asa([[-.02,-.074,.078,.036,prata],[.08,-.095,.114,.036,cinza,neve],
   [.215,-.08,.136,.025,cinza,neve],[.334,-.119,.092,.021,prata,neve],
   [.367,-.11,.073,.018,cinza,neve]]);
  const braco=terminar();
  asa([[-.023,-.112,.067,.018,cinza,neve],[.013,-.12,.076,.023,prata,neve],
   [.112,-.091,.104,.018,cinza,neve],[.204,-.041,.122,.013,cinza],
   [.26,-.004,.135,.011,tinta],[.337,.06,.142,.009,tinta],
   [.393,.117,.145,.006,tinta],[.405,.132,.139,.002,neve]]);
  for(let i=0;i<5;i++){
   const x=.414-.035*i,z=.153+.013*i-.002*i*i;
   asa([[.182,.009+i*.019,.05+i*.019,.007,cinza],
    [x-.052,z-.065,z-.001,.007,tinta],[x-.015,z-.022,z+.006,.004,tinta],
    [x,z-.003,z+.002,.002,i===0||i===2?neve:tinta]])
  }
  const mao=terminar();
  return [corpo,braco,espelhar(braco),mao,espelhar(mao)]
 }
 function criar(){
  const raiz=new T.Group(),mat=new T.MeshLambertMaterial({vertexColors:true,side:T.FrontSide});
  raiz.name='Gaivotas de Costa Clara';
  const total=rotas.reduce((a,r)=>a+r[7],0);
  const partes=modelo().map((g,i)=>{
   const m=new T.InstancedMesh(g,mat,total);
   m.name=['Corpo','Asa direita','Asa esquerda','Ponta direita','Ponta esquerda'][i];
   m.instanceMatrix.setUsage(T.DynamicDrawUsage);
   m.frustumCulled=false;raiz.add(m);return m
  });
  const pose=new T.Object3D(),ombro=new T.Matrix4(),pulso=new T.Matrix4(),giro=new T.Matrix4();
  // Os dois segmentos de cada asa giram ao redor do ombro e do carpo.
  // O carpo atrasa a batida e fecha para trás durante a recuperação.
  function articular(s,k,batida,flexao,recuo){
   ombro.makeRotationZ(s*batida).setPosition(.042*s,.023,-.012).premultiply(pose.matrix);
   pulso.makeRotationZ(s*flexao).multiply(giro.makeRotationY(-s*recuo))
    .setPosition(.351*s,0,0).premultiply(ombro);
   partes[s>0?1:2].setMatrixAt(k,ombro);
   partes[s>0?3:4].setMatrixAt(k,pulso)
  }
  let anterior;
  function atualizar(t,noite=false,estatico=false){
   raiz.visible=!noite;
   if(noite)return;
   if(estatico)t=0;
   if(t===anterior)return;
   anterior=t;
   let k=0;
   for(const [x,y,z,rx,rz,a,w,n] of rotas)for(let j=0;j<n;j++,k++){
    // O escalonamento dos raios e o atraso formam pares atrás da ave guia.
    const fila=(j+1)>>1,lado=j%2?-1:1;
    const u=rx+fila*lado*2.7,v=rz+fila*lado*2.7;
    const ang=a+w*(t-fila*.47-.09*lado)+.04*sin(.37*t+k);
    const c=cos(ang),s=sin(ang),omega=w+.0148*cos(.37*t+k);
    const vx=-u*s*omega,vz=v*c*omega;
    const fase=.57*t+k*1.9,onda=.24*t+k*.35;
    const vy=.34*cos(fase)+.25*cos(onda);
    const altura=y+.6*sin(fase)+1.04*sin(onda)+.43*lado*fila;
    const rumo=Math.atan2(-vx,-vz);
    const curva=omega*omega*(v*s*sin(rumo)-u*c*cos(rumo));
    const impulso=Math.max(0,sin(1.41*t+k*.87));
    const bater=impulso*impulso*(3-2*impulso);
    const ciclo=t*(18.5+(k%5)*.51)+k*2.37;
    const batida=.194+.046*sin(fase)+.49*bater*sin(ciclo);
    const flexao=-.411+.47*bater*sin(ciclo-.91)+.034*sin(fase+.86);
    const recuo=.03+.136*bater*(1+cos(ciclo));
    pose.position.set(x+u*c,altura-.028*bater*sin(ciclo),z+v*s);
    pose.scale.setScalar(1+.074*sin(31*k));
    pose.rotation.set(Math.atan2(vy,Math.hypot(vx,vz))+.03+.018*bater*cos(ciclo),rumo,
     -Math.atan2(curva,9.81)+.053*sin(fase),'YXZ');
    pose.updateMatrix();
    partes[0].setMatrixAt(k,pose.matrix);
    articular(1,k,batida,flexao,recuo);articular(-1,k,batida,flexao,recuo)
   }
   for(const m of partes)m.instanceMatrix.needsUpdate=true
  }
  atualizar(0);
  return {raiz,atualizar}
 }
 return {criar}
})();
