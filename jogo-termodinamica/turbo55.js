'use strict';
// Garagem Turbo • ilustração da Orla sem escala ou instrumentação. Admissão em +Z.
function criarTurbo55(){
 const T=THREE,{sin,cos,PI,min,max}=Math,tau=2*PI;
 const V=(...v)=>new T.Vector3(...v),O=V(),Z=V(0,0,1),Y=V(0,1,0);
 const polar=(a,r,h=0)=>V(r*cos(a),r*sin(a),h);
 const direcao=(de,para)=>new T.Quaternion().setFromUnitVectors(de,para);
 const raiz=new T.Group(),rotor=new T.Group(),anel=new T.Group();
 raiz.name='Garagem Turbo • compressor centrífugo';
 rotor.name='Impulsor';anel.name='Bocal de admissão';raiz.add(rotor,anel);

 // A granulação da fundição é local e repetível. Não altera a semente da cidade.
 const dados=new Uint8Array(128*128);
 for(let i=0,s=55;i<dados.length;i++){
  s=(Math.imul(1664525,s)+1013904223)>>>0;dados[i]=s>>>24;
 }
 const grao=new T.DataTexture(dados,128,128,T.RedFormat);
 grao.wrapS=grao.wrapT=T.RepeatWrapping;
 grao.generateMipmaps=true;grao.magFilter=T.LinearFilter;
 grao.minFilter=T.LinearMipmapLinearFilter;grao.needsUpdate=true;
 const metal=(color,metalness,roughness,op)=>new T.MeshStandardMaterial({color,metalness,roughness,vertexColors:true,...op});
 const aluminio=metal(0xdce4ec,.74,.285,{bumpMap:grao,bumpScale:.046});
 const polido=metal(0xeff8ff,.85,.17),aco=metal(0x758294,.79,.245);
 const ferro=metal(0x293445,.62,.31),escuro=metal(0x0a111a,.24,.49);
 const cobre=metal(0xe79447,.78,.245),ouro=metal(0xffb842,.73,.225,{side:T.DoubleSide});
 const corBase=0x098ce4,tinta=metal(corBase,.47,.235),mangote=metal(corBase,.18,.43);

 // Agrupa as peças por material e movimento, mantendo sombras de contato nos vértices.
 const lotes=new Map();
 function lote(pai,m){
  if(!lotes.has(pai))lotes.set(pai,new Map());
  const grupo=lotes.get(pai);
  if(!grupo.has(m))grupo.set(m,{p:[],n:[],uv:[],c:[],i:[]});
  return grupo.get(m);
 }
 function malha(pai,m,g,f=1){
  const l=lote(pai,m),base=l.p.length/3,{position,normal,uv}=g.attributes;
  for(const x of position.array)l.p.push(x);
  for(const x of normal.array)l.n.push(x);
  for(const x of uv.array)l.uv.push(x);
  for(let i=0;i<position.count;i++)l.c.push(f,f,f);
  if(g.index)for(const i of g.index.array)l.i.push(i+base);
  else for(let i=0;i<position.count;i++)l.i.push(i+base);
  g.dispose();
 }
 // Superfície paramétrica. As derivadas atravessam a emenda nas curvas fechadas.
 function grade(pai,m,nu,nv,amostra,ciclica=true){
  const l=lote(pai,m),base=l.p.length/3,p=[],passo=nu+1;
  for(let j=0;j<=nv;j++)for(let i=0;i<=nu;i++){
   const [v,f=1,u=i/nu,w=j/nv]=amostra(i,j);
   p.push(v);l.p.push(v.x,v.y,v.z);l.uv.push(u,w);l.c.push(f,f,f);
  }
  const a=V(),b=V(),n=V();
  for(let j=0;j<=nv;j++)for(let i=0;i<=nu;i++){
   const k=j*passo+i,h=k+base;
   const e=i?k-1:ciclica?k+nu-1:k,d=i<nu?k+1:ciclica?k-nu+1:k;
   a.subVectors(p[d],p[e]);
   b.subVectors(p[j<nv?k+passo:k],p[j?k-passo:k]);
   n.crossVectors(a,b).normalize();l.n.push(n.x,n.y,n.z);
   if(i<nu&&j<nv)l.i.push(h,h+1,h+passo,h+1,h+passo+1,h+passo);
  }
 }
 function perfil(m,pontos,centro=O,eixo=Z,n=80,pai=raiz){
  const q=direcao(Z,eixo);
  grade(pai,m,n,pontos.length-1,(i,j)=>{
   const [r,z,f]=pontos[j];
   return [polar(i*tau/n,r,z).applyQuaternion(q).add(centro),f];
  });
 }
 function cilindro(m,p,r,h,eixo=Z,n=24,pai=raiz){
  const g=new T.CylinderGeometry(r,r,h,n);
  g.applyQuaternion(direcao(Y,eixo));g.translate(p.x,p.y,p.z);malha(pai,m,g);
 }
 function friso(m,r,f,centro,eixo=Z,n=80,pai=raiz){
  const g=new T.TorusGeometry(r,f,7,n);
  g.applyQuaternion(direcao(Z,eixo));g.translate(centro.x,centro.y,centro.z);malha(pai,m,g);
 }
 function tubo(m,r,pontos,n=26){
  const caminho=new T.CatmullRomCurve3(pontos);
  malha(raiz,m,new T.TubeGeometry(caminho,n,r,12));return caminho;
 }
 function parafuso(p,r,eixo=Z,pai=raiz){
  const em=t=>p.clone().addScaledVector(eixo,t*r);
  cilindro(escuro,em(.04),1.26*r,.17*r,eixo,12,pai);
  cilindro(aco,em(.18),1.14*r,.19*r,eixo,12,pai);
  cilindro(polido,em(.58),r,.64*r,eixo,6,pai);
  cilindro(ferro,em(.901),.57*r,.012*r,eixo,6,pai);
  cilindro(escuro,em(.912),.42*r,.016*r,eixo,6,pai);
 }

 // Caracol. A seção cresce ao longo da espiral e segue pela tangente até a saída.
 const curva=[];
 for(let i=0;i<=114;i++){
  const t=i/114;
  curva.push([polar(1.63-6.16*t,.602+.185*t,-.028),.151+.133*t,.164+.109*t]);
 }
 const uniao=curva.at(-1)[0];
 for(let i=1;i<=26;i++){
  const s=i/26;
  curva.push([uniao.clone().add(V(1.19*s,.257*s,.28*s**3)),.284-.074*s,.273-.063*s]);
 }
 const secoes=curva.map(([p,w,h],i)=>{
  const t=curva[min(i+1,curva.length-1)][0].clone().sub(curva[max(i-1,0)][0]).normalize();
  const a=V(-t.y,t.x,0).normalize(),b=t.clone().cross(a);
  return {p,t,ponto:(ang,folga=0)=>p.clone().addScaledVector(a,(w+folga)*cos(ang)).addScaledVector(b,(h+folga)*sin(ang))};
 });
 grade(raiz,aluminio,48,secoes.length-1,(i,j)=>{
  const ang=tau*i/48,p=secoes[j].ponto(ang),r=Math.hypot(p.x,p.y);
  const contato=min(1,max(0,(r-.566)*6));
  const f=(.34+.63*contato)*(1-.47*max(0,-cos(ang))**2);
  return [p,f,4*i/48,j*.09];
 });
 // Linha de partição do molde e meia-cana no perímetro da carcaça.
 tubo(aco,.007,secoes.slice(4,134).map(s=>s.ponto(.24,-.004)),100);
 tubo(aluminio,.012,secoes.slice(4,134).map(s=>s.ponto(.286,-.005)),100);
 const {p:saida,t:vetor}=secoes.at(-1),boca=h=>saida.clone().addScaledVector(vetor,h);
 perfil(mangote,[[.195,-.075],[.216,-.064],[.227,-.055],[.228,-.042],
  [.228,.151],[.227,.167],[.219,.178],[.194,.182]],saida,vetor,56);
 for(const h of [-.026,.142]){
  perfil(polido,[[.224,-.018],[.234,-.017],[.237,-.013],[.237,.013],[.234,.017],[.224,.018]],boca(h),vetor,52);
  friso(aco,.237,.002,boca(h),vetor,52);
  const eixo=V(-vetor.y,vetor.x,0).normalize(),alto=vetor.clone().cross(eixo);
  const p=boca(h).addScaledVector(alto,.24);
  cilindro(aco,p,.027,.115,eixo,12);
  cilindro(polido,p.clone().addScaledVector(eixo,.067),.022,.026,eixo,6);
  cilindro(ferro,p.clone().addScaledVector(eixo,.081),.012,.003,eixo,6);
 }
 perfil(polido,[[.19,.151],[.205,.174],[.212,.191],[.212,.212],[.221,.221],
  [.221,.232],[.217,.24],[.208,.244],[.182,.244],[.17,.239],[.165,.23,.72]],saida,vetor,60);
 perfil(ferro,[[.165,.23,.78],[.165,.195,.39],[.165,.104,.06],[.165,0,.01]],saida,vetor,60);
 cilindro(metal(0x030408,0,.99),boca(-.003),.167,.008,vetor,60);

 // Parede interna, flange e caixa do mancal. A passagem para retirar o rotor fica livre.
 perfil(ferro,[[.734,-.301],[.734,-.244],[.695,-.217],[.575,-.181],[.498,.078],
  [.455,.118],[.443,.119],[.441,.101,.6],[.441,-.081,.19],[.434,-.1,.08],
  [.359,-.106,.16],[.211,-.106,.28],[.113,-.099,.53],[.101,-.086,.74],[.06,-.086,.81]]);
 perfil(aluminio,[[.525,-.184],[.556,-.123],[.554,.11],[.566,.159],
  [.572,.18,.67],[.572,.201,.75],[.568,.216],[.552,.227],[.536,.231],
  [.473,.231],[.458,.226],[.45,.216,.64],[.447,.195,.46],[.447,.106,.49],[.441,.1,.55]]);
 friso(escuro,.503,.008,V(0,0,.232));
 friso(polido,.458,.005,V(0,0,.221));
 friso(aco,.296,.009,V(0,0,-.106));
 friso(cobre,.156,.015,V(0,0,-.101));
 cilindro(aco,V(0,0,-.085),.103,.025,Z,48);
 cilindro(polido,V(0,0,.067),.043,.261,Z,48);
 for(let i=0;i<10;i++){
  const a=(i+.5)*tau/10,p=polar(a,.633);
  perfil(aluminio,[[.078,.017],[.078,.186],[.075,.224],[.071,.243],
   [.063,.249],[.046,.249,.77],[.028,.249,.44]],p,Z,22);
  parafuso(p.clone().add(V(0,0,.249)),.041);
  cilindro(ferro,polar(a,.494,.232),.021,.003,Z,14);
  parafuso(polar(a,.229,-.105),.023);
 }

 // Impulsor. Pás principais intercaladas com pás curtas no trecho radial.
 // A curva inferior coincide com a superfície torneada do cubo.
 const cubo=u=>[.086+.335*u**1.48,-.045+.34*(1-u)**2.58];
 const fundo=[[.043,-.069],[.184,-.069],[.412,-.069],[.422,-.062],[.422,-.047]];
 for(let i=28;i>=0;i--)fundo.push([...cubo(i/28),.054+.33*(1-i/28)**2]);
 fundo.push([.077,.3],[.05,.3],[.042,.29]);
 perfil(cobre,fundo,O,Z,84,rotor);
 const secaoPa=[
  [0,-1,.05],[.24,-.96,.09],[.46,-.86,.18],[.63,-.77,.34],
  [.79,-.72,.56],[.93,-.69,.8],[.97,-.67,.94],[.996,-.54,1.34],[1,0,1.58],
  [.996,.54,1.34],[.97,.67,.94],[.93,.69,.8],[.79,.72,.56],[.63,.77,.34],
  [.46,.86,.18],[.24,.96,.09],[0,1,.05]
 ];
 for(let k=0;k<14;k++){
  const inicio=k%2?.39:0,n=k%2?16:23;
  const pa=(i,[v,lado,f])=>{
   const u=inicio+(1-inicio)*i/n;
   const [r0,z0]=cubo(u),r=r0+(.291+.13*u**.77-r0)*v;
   const z=z0+(.269-.23*u**.74-z0)*v-.002*(1-v);
   const ang=tau*k/14-.78*u+(.57-.34*u)*v;
   const esp=.011*(i===0?.72:1);
   return [polar(ang+lado*esp/r,r,z),i===0?1.24:f];
  };
  grade(rotor,ouro,n,secaoPa.length-1,(i,j)=>pa(i,secaoPa[j]),false);
  for(const i of [0,n])grade(rotor,ouro,1,7,(l,j)=>{
   const [v,s]=secaoPa[j];return pa(i,[v,l?s:-s,1.35]);
  },false);
 }
 // Porca sextavada e arruela do eixo.
 cilindro(aco,V(0,0,.3),.083,.017,Z,48,rotor);
 friso(polido,.077,.006,V(0,0,.307),Z,48,rotor);
 cilindro(polido,V(0,0,.326),.067,.042,Z,6,rotor);
 cilindro(ferro,V(0,0,.348),.046,.004,Z,36,rotor);
 cilindro(aco,V(0,0,.354),.038,.014,Z,36,rotor);
 cilindro(escuro,V(0,0,.362),.022,.004,Z,6,rotor);
 cilindro(ferro,V(0,.049,.351),.012,.009,Z,16,rotor);
 cilindro(ouro,V(0,.049,.356),.009,.004,Z,16,rotor);

 // Campânula removível. O contorno arredondado do lábio deixa visíveis as pás.
 perfil(tinta,[[.46,.229],[.54,.229],[.546,.237],[.549,.25],[.549,.263],[.543,.275],
  [.531,.28],[.521,.284],[.49,.293],[.475,.311],[.47,.327],[.47,.37],
  [.48,.387],[.481,.402],[.473,.413],[.456,.414],[.405,.414],[.39,.405],
  [.385,.38],[.385,.281],[.411,.249],[.436,.229],[.46,.229]],O,Z,88,anel);
 perfil(polido,[[.414,.401],[.415,.413],[.412,.419],[.406,.422],[.397,.422],[.387,.418],
  [.373,.406],[.364,.391,.88],[.355,.365,.75],[.351,.335,.56],[.353,.304,.4],
  [.362,.277,.32],[.382,.253,.22],[.431,.229,.18]],O,Z,88,anel);
 friso(polido,.472,.006,V(0,0,.411),Z,88,anel);
 friso(ferro,.47,.004,V(0,0,.349),Z,88,anel);
 friso(aco,.547,.005,V(0,0,.257),Z,88,anel);
 for(let i=0;i<10;i++){
  const p=polar((i+.5)*tau/10,.498,.29);
  parafuso(p,.02,Z,anel);
 }
 // Placa traseira, mancal e tampa aletada.
 const tras=V(0,0,-1);
 perfil(aco,[[.464,.129],[.678,.19],[.73,.228],[.744,.26],[.744,.288],[.733,.299],
  [.662,.306],[.579,.314,.73],[.425,.34,.52],[.368,.34,.35],[.003,.34,.25]],O,tras);
 friso(polido,.727,.012,V(0,0,-.298));
 friso(escuro,.71,.013,V(0,0,-.298));
 friso(polido,.533,.01,V(0,0,-.328));
 perfil(ferro,[[.473,.303],[.473,.352],[.461,.367],[.402,.374],[.395,.395],
  [.395,.637],[.383,.65],[.332,.663],[.326,.721],[.296,.751],[.205,.76],
  [.172,.751],[.156,.737],[.123,.737],[.11,.747],[.001,.747]],O,tras,64);
 for(let i=0;i<12;i++){
  const a=tau*(i+.5)/12;
  parafuso(polar(a,.624,-.312),.036,tras);
  if(i%2)parafuso(polar(a,.23,-.754),.033,tras);
 }
 for(let i=0;i<5;i++){
  perfil(i===3?tinta:aco,[[.393,-.021],[.446,-.014],[.45,-.01],
   [.45,.009],[.444,.013],[.393,.013]],V(0,0,-.412-.052*i),tras,54);
 }
 friso(polido,.318,.015,V(0,0,-.718));
 friso(tinta,.281,.012,V(0,0,-.755));
 friso(cobre,.13,.019,V(0,0,-.741));
 cilindro(aco,V(0,0,-.763),.1,.038,tras,48);
 cilindro(polido,V(0,0,-.796),.073,.031,tras,6);
 cilindro(escuro,V(0,0,-.813),.045,.004,tras,6);

 // Cavalete de bancada com sapatas de borracha e travessas chanfradas.
 function chapa(m,pontos,z,d,b){
  const forma=new T.Shape(pontos.map(([x,y])=>new T.Vector2(x,y)));
  const g=new T.ExtrudeGeometry(forma,{depth:d-2*b,bevelSegments:3,bevelSize:b,bevelThickness:b});
  g.translate(0,0,z-d/2+b);
  malha(raiz,m,g);
 }
 function barra(m,x,y,z,w,h,d,b){
  const a=w*.5-b,l=h*.5-b;
  chapa(m,[[x-a,y-l],[x+a,y-l],[x+a,y+l],[x-a,y+l]],z,d,b);
 }
 for(const lado of [-1,1]){
  const x=.429*lado;
  barra(escuro,x,-1.008,-.19,.295,.044,.889,.009);
  barra(ferro,x,-.952,-.19,.308,.078,.903,.015);
  barra(tinta,x,-.948,-.19,.31,.013,.905,.004);
  chapa(aco,[[.314,-.919],[.563,-.919],[.563,-.794],[.5,-.542],
   [.412,-.466],[.284,-.527],[.353,-.749]].map(([x,y])=>[x*lado,y]),-.322,.174,.024);
  parafuso(V(x,-.529,-.416),.049,tras);
  for(const z of [-.519,.136])parafuso(V(x,-.911,z),.041,Y);
 }
 barra(ferro,0,-.829,-.312,.736,.117,.134,.019);

 // Ligações externas e uniões sextavadas.
 function conexao(p,e){
  const em=h=>p.clone().addScaledVector(e,h);
  cilindro(aco,em(-.052),.073,.104,e,24);
  cilindro(escuro,em(.004),.067,.014,e,20);
  cilindro(cobre,em(.032),.06,.045,e,6);
  cilindro(ferro,em(.067),.043,.029,e,20);
  cilindro(polido,em(.092),.047,.031,e,6);
  cilindro(tinta,em(.116),.037,.019,e,16);
  return em(.122);
 }
 const sensor=conexao(V(.569,.926,.286),Z);
 const lateral=V(1,.14,.18).normalize(),apoio=V(.864,.196,.029);
 cilindro(ferro,apoio.clone().addScaledVector(lateral,-.062),.098,.145,lateral,24);
 friso(polido,.09,.012,apoio,lateral,28);
 const tomada=conexao(apoio,lateral);
 const flexivel=tubo(escuro,.026,[sensor,V(.586,.918,.466),V(.711,.857,.485),V(.961,.713,.36),
  V(1.084,.463,.201),V(1.082,.26,.088),tomada],40);
 for(const t of [.264,.293,.322]){
  cilindro(t===.293?tinta:polido,flexivel.getPointAt(t),.031,.032,flexivel.getTangentAt(t),14);
 }
 const a=conexao(V(-.486,.297,-.346),tras),b=conexao(V(-.486,-.321,-.346),tras);
 tubo(cobre,.028,[a,V(-.514,.307,-.609),V(-.628,.257,-.658),
  V(-.705,.003,-.663),V(-.628,-.256,-.658),V(-.516,-.311,-.609),b]);
 cilindro(ferro,V(-.701,.001,-.663),.044,.113,Y,18);
 for(const y of [-.061,.061])cilindro(polido,V(-.701,y,-.663),.045,.019,Y,18);

 // Marcas de acabamento na admissão e emblema de ondas fundido na saída.
 const prata=metal(0xf5ffff,.28,.23);
 for(let j=0;j<4;j++){
  const inicio=j*PI/2;
  for(let k=-1;k<=1;k++){
   grade(anel,prata,1,1,(u,v)=>[polar(inicio+.09*k+.052*u+.035*v,.456-.03*v,.4155)],false);
  }
  for(const r of [.439,.448])grade(anel,prata,15,1,(u,v)=>[
   polar(inicio+.249+u*.0713,r-v*.0038,.4155)
  ],false);
 }
 const placa=secoes[122],e=placa.t,normal=V(-e.y,e.x,0).normalize(),frente=e.clone().cross(normal);
 const ponto=(x,y,z)=>placa.p.clone().addScaledVector(e,x).addScaledVector(normal,y).addScaledVector(frente,z);
 function placaCurva(m,w,h,z){
  grade(raiz,m,8,8,(i,j)=>{
   const x=(i/4-1)*(w-(j===0||j===8?.012:0)),y=(j/4-1)*h;
   return [ponto(x,y,z-x*.049-y*y*1.59)];
  },false);
 }
 placaCurva(aco,.218,.071,.27);
 placaCurva(ferro,.211,.065,.273);
 for(const lado of [-1,1])parafuso(ponto(lado*.177,0,.271-lado*.009),.014,frente);
 for(let j=0;j<3;j++){
  grade(raiz,j===0?tinta:prata,19,1,(i,k)=>{
   const x=(i/19-.5)*(.247-j*.031),y=.027-j*.029+.013*sin(x*34)+k*.015;
   return [ponto(x,y,.276-x*.049-y*y*1.59)];
  },false);
 }
 for(const [pai,materiais] of lotes)for(const [m,l] of materiais){
  const g=new T.BufferGeometry();
  for(const [nome,valores,d] of [['position',l.p,3],['normal',l.n,3],['uv',l.uv,2],['color',l.c,3]]){
   g.setAttribute(nome,new T.Float32BufferAttribute(valores,d));
  }
  g.setIndex(l.i);pai.add(new T.Mesh(g,m));
 }
 lotes.clear();
 function atualizar(abertura=0,giro=0,cor=corBase){
  const t=max(0,min(1,abertura));
  rotor.rotation.z=giro;rotor.position.z=.68*t;anel.position.z=1.025*t;
  tinta.color.setHex(cor);mangote.color.copy(tinta.color);
 }
 return {raiz,atualizar};
}
