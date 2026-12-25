// Orla Térmica • R56. Acabamentos fixos pertencem ao referencial da peça
// móvel. Nenhum eixo, temporizador de missão ou gerador aleatório é usado.
const especiais56=(()=>{
 const lados=[-1,1],pi=Math.PI,preto=0x10141a,borracha=0x222b33,aco=0x566679,
  aluminio=0x9fafb7,brilho=0xe0ebea,ambar=0xff9926,cobre=0xcb7140,vermelho=0xc83324;
 const V=(x,y,z)=>new T.Vector3(x,y,z),eixo=V(0,1,0);
 const caixa=new T.BoxGeometry(),pino=new T.CylinderGeometry(1,1,1,8),
  haste=new T.CylinderGeometry(1,1,1,6,1,true),lente=new T.SphereGeometry(1,10,6);
 const metal=new T.MeshPhongMaterial({vertexColors:true,specular:0x617381,shininess:49,side:T.DoubleSide});
 // Um único lote por ponto de articulação. Os parafusos, abraçadeiras e
 // mangueiras não consomem chamadas de desenho quando vistos à distância.
 function ferragens(pai,nome,alcance){
  const pos=[],nor=[],cor=[],ind=[],m=new T.Matrix4(),n=new T.Matrix3(),
   q=new T.Quaternion(),v=V(0,0,0),c=new T.Color(),escala=V(1,1,1);
  function por(base,tom,centro,w,h,d,rotacao){
   const {position,normal}=base.attributes,ini=pos.length/3;
   m.compose(centro,rotacao,escala.set(w,h,d));n.getNormalMatrix(m);c.setHex(tom);
   for(let i=0;i<position.count;i++){
    v.fromBufferAttribute(position,i).applyMatrix4(m);pos.push(v.x,v.y,v.z);
    v.fromBufferAttribute(normal,i).applyNormalMatrix(n);nor.push(v.x,v.y,v.z);
    cor.push(c.r,c.g,c.b)
   }
   for(const i of base.index.array)ind.push(ini+i)
  }
  const bloco=(tom,x,y,z,w,h,d,rx=0,ry=0,rz=0)=>
   por(caixa,tom,V(x,y,z),w,h,d,q.setFromEuler(new T.Euler(rx,ry,rz)));
  const oval=(tom,x,y,z,w,h,d,rx=0,ry=0,rz=0)=>
   por(lente,tom,V(x,y,z),w,h,d,q.setFromEuler(new T.Euler(rx,ry,rz)));
  function barra(tom,r,a,b,tampas=true){
   const ini=V(...a),fim=V(...b),dir=fim.clone().sub(ini),h=dir.length();
   if(h<.0001)return;
   por(tampas?pino:haste,tom,ini.lerp(fim,.5),r,h,r,q.setFromUnitVectors(eixo,dir.normalize()))
  }
  function linha(tom,r,...pts){
   for(let i=1;i<pts.length;i++)barra(tom,r,pts[i-1],pts[i],false)
  }
  function cabo(tom,r,...pts){
   const curva=new T.CatmullRomCurve3(pts.map(p=>V(...p)));
   const g=new T.TubeGeometry(curva,pts.length*2,r,5,false);
   por(g,tom,V(0,0,0),1,1,1,q.identity());g.dispose()
  }
  function aro(tom,x,y,z,r,e,normal='z',n=16){
   const g=new T.TorusGeometry(r,e,4,n);
   if(normal.isVector3)q.setFromUnitVectors(V(0,0,1),normal);
   else q.setFromEuler(new T.Euler(normal==='y'?pi/2:0,normal==='x'?pi/2:0,0));
   por(g,tom,V(x,y,z),1,1,1,q);
   g.dispose()
  }
  function instalar(tipo,param){
   // Os novos subconjuntos ficam no mesmo lote, pivô e faixa de distância.
   if(tipo){
    const l=veicular57.especial(pai,tipo,param),base=pos.length/3,extra=l.geometria();
    for(const [a,b] of [[pos,extra.attributes.position],[nor,extra.attributes.normal],[cor,extra.attributes.color]])
     for(const x of b.array)a.push(x);
    for(const i of extra.index.array)ind.push(i+base);
    extra.dispose()
   }
   const g=new T.BufferGeometry();
   for(const [k,atributo] of [['position',pos],['normal',nor],['color',cor]])
    g.setAttribute(k,new T.Float32BufferAttribute(atributo,3));
   g.setIndex(ind);g.computeBoundingSphere();
   const pecas=new T.Mesh(g,metal),lod=new T.LOD();
   if(tipo)pecas.userData.veicular57=tipo;
   pecas.name=nome;pecas.receiveShadow=true;
   lod.name=nome+' • detalhes próximos';lod.userData.especial56=true;
   lod.addLevel(pecas,0);lod.addLevel(new T.Group(),alcance,.12);pai.add(lod)
  }
  return {bloco,oval,barra,linha,cabo,aro,instalar}
 }
 // Reflexo rasante conforme a normal e a câmera, sem textura ou luz nova.
 // O horizonte depende da luz incidente para não acender no escuro.
 function acabamento(pai,pintura,altura,janela){
  const usados=new Set();
  pai.traverse(o=>{
   if(!o.isMesh||!o.material.isMeshPhongMaterial||usados.has(o.material))return;
   const vidro=o.name==='Cristal'||o.name==='Vidros'||o.material===janela;
   if(!(vidro||pintura.includes(o.name)||pintura.includes(o.material)))return;
   usados.add(o.material);
   const mat=o.material,chave=mat.customProgramCacheKey(),compilar=mat.onBeforeCompile;
   mat.customProgramCacheKey=()=>chave+'-especiais56';
   mat.onBeforeCompile=function(shader,render){
    compilar.call(this,shader,render);
    shader.uniforms.superficie56={value:new T.Vector2(1/altura,vidro?1:0)};
    shader.vertexShader='varying float nivel56;\n'+shader.vertexShader.replace(
     '#include <begin_vertex>','#include <begin_vertex>\n nivel56=position.y;');
    shader.fragmentShader='varying float nivel56; uniform vec2 superficie56;\n'+shader.fragmentShader.replace(
     '#include <opaque_fragment>',`
      vec3 olhar56=normalize(vViewPosition);
      float borda56=1.-clamp(abs(dot(normal,olhar56)),0.,1.);
      vec3 refletido57=inverseTransformDirection(reflect(-olhar56,normal),viewMatrix);
      float horizonte56=refletido57.y;
      float faixa56=smoothstep(-.18,.20,horizonte56);
      float reserva56=dot(outgoingLight,vec3(.29,.58,.13));
      float luz56=sqrt(max(reserva56,0.))*(.085+superficie56.y*.27);
      float corte56=clamp(nivel56*superficie56.x,0.,1.);
      outgoingLight*=.68+.32*smoothstep(.12,.56,corte56);
      outgoingLight*=1.-.37*superficie56.y*smoothstep(.58,.91,corte56);
      float ar57=smoothstep(.07,.66,horizonte56);
      float reflexo57=1.-smoothstep(.01,.093,abs(horizonte56-.072-.028*refletido57.x));
      float verniz57=.16+.84*borda56*borda56;
      outgoingLight+=luz56*verniz57*(mix(vec3(.04,.07,.09),vec3(.41,.66,.96),ar57)+
       vec3(.91,.69,.51)*reflexo57);
      if(superficie56.y>.5)diffuseColor.a=mix(opacity,1.,.69*borda56*borda56);
      outgoingLight+=luz56*vec3(.53,.77,1.)*(faixa56*(.34+borda56*borda56)
       +.68*max(0.,1.-abs(horizonte56-.17)*6.));
      #include <opaque_fragment>`)
   }
  })
 }
 function radio(raiz){
  const {bloco,barra,cabo,linha,aro,instalar}=ferragens(raiz,'Régua coaxial e caixa de campo',32);
  acabamento(raiz,['Verniz e ligas'],2.16);
  // Chicote da parábola e descida dos dois cabos das antenas de reportagem.
  cabo(preto,.019,[-.244,2.47,1.19],[-.09,2.31,1.4],[.238,2.31,1.382],[.35,2.398,1.166]);
  cabo(borracha,.014,[.72,2.35,1.58],[.682,2.319,1.389],[.529,2.413,1.265],[.52,2.398,1.166]);
  cabo(preto,.017,[-.698,2.354,-.17],[-.5,2.29,-.063],[.137,2.30,.036],[.214,2.409,.152]);
  for(const x of [.35,.52]){
   barra(aco,.047,[x,2.398,1.125],[x,2.398,1.164]);
   barra(cobre,.031,[x,2.398,1.164],[x,2.398,1.197])
  }
  for(let j=-2;j<=2;j++)bloco(0xdc641f,.493+j*.077,2.574,.613,.027,.024,.598);
  for(const z of [.266,.958]){
   bloco(borracha,.493,2.58,z,.536,.025,.052);
   bloco(aluminio,.674,2.60,z,.095,.021,.073);
   bloco(preto,.674,2.614,z,.052,.008,.038)
  }
  for(const s of lados){
   for(const z of [-.46,.562,1.612]){
    bloco(aco,s*.854,2.325,z,.074,.071,.084);
    barra(brilho,.014,[s*.885,2.328,z],[s*.9,2.328,z])
   }
   for(const y of [.817,1.214,1.887]){
    barra(brilho,.018,[s*.764,y-.046,2.548],[s*.764,y+.046,2.548]);
    bloco(preto,s*.73,y,2.55,.018,.016,.012)
   }
   linha(aco,.011,[s*.804,1.87,2.503],[s*.804,1.989,2.503],[s*.762,2.025,2.503],[s*.375,2.025,2.503]);
   // Tomada vedada no compartimento de serviço, acima da saia.
   barra(preto,.076,[s*.96,.731,.941],[s*.984,.731,.941]);
   barra(aco,.061,[s*.979,.731,.941],[s*1.007,.731,.941]);
   aro(aluminio,s*1.007,.731,.941,.055,.006,'x',10);
   bloco(borracha,s*1.012,.767,.941,.014,.019,.087);
   for(let i=0;i<6;i++)bloco(aco,s*.973,.385,.102*i-.255,.103,.012,.032);
   for(let j=0;j<3;j++)aro(aluminio,s*(.591+j*.093),.844,-2.589,.041,.005,'z',10);
   for(const y of [.468,.539])bloco(aco,s*.857,y,-2.607,.023,.035,.022);
   barra(aco,.008,[s*.844,1.299,-1.657],[s*.774,2.035,-.871])
  }
  for(let i=-5;i<=5;i++)bloco(aco,.079*i,.336,2.613,.029,.018,.136);
  instalar('radio')
 }
 function taxi(raiz){
  const {bloco,barra,oval,aro,linha,instalar}=ferragens(raiz,'Ópticas, antena e difusor do Maré GT',30);
  acabamento(raiz,['Manga','Cromados'],1.42);
  barra(borracha,.031,[-.703,.854,1.829],[-.703,.943,1.84]);
  barra(preto,.006,[-.703,.936,1.833],[-.703,1.253,1.976]);
  oval(borracha,-.703,1.253,1.976,.009,.012,.009);
  for(const s of lados){
   // Lentes rebaixadas, anéis de retenção e pastilhas centrais.
   for(const j of [0,1]){
    const x=s*(.473+.212*j);
    aro(aco,x,.574,-2.346,.064,.007);
    aro(aluminio,x,.574,-2.352,.053,.005);
    oval(0x6591ac,x,.574,-2.348,.037,.037,.012);
    oval(brilho,x-.009,.583,-2.361,.017,.015,.005)
   }
   bloco(borracha,s*.399,.322,-2.349,.068,.139,.058,0,0,-s*.07);
   bloco(aluminio,s*.398,.332,-2.38,.044,.069,.009);
   bloco(aco,s*.366,1.483,-.09,.029,.052,.15);
   linha(preto,.014,[s*.821,.84,-1.025],[s*.638,1.37,-.296],[s*.639,1.371,.559]);
   linha(aluminio,.008,[s*.826,.84,-1.03],[s*.644,1.374,-.302],[s*.644,1.377,.551]);
   bloco(0xf3b72f,s*.784,.925,2.105,.023,.066,.216,.11);
   barra(aco,.018,[s*.729,.831,2.095],[s*.728,.923,2.133]);
   aro(brilho,s*.61,.201,2.36,.073,.006);
   aro(aco,s*.61,.201,2.362,.054,.006);
   bloco(borracha,s*.371,.208,2.212,.019,.105,.268,-.15);
   bloco(aco,s*.374,.209,2.334,.024,.087,.032,.29);
   bloco(borracha,s*.122,.208,2.212,.018,.084,.258,-.15)
  }
  bloco(preto,0,.248,2.192,.939,.067,.247);
  instalar('taxi')
 }
 function geada(raiz){
  const {bloco,barra,cabo,aro,linha,instalar}=ferragens(raiz,'Circuito de refrigeração e travas do baú',34);
  acabamento(raiz,['Verniz','Aço escovado','Pintura gráfica'],2.84);
  // Duas linhas isoladas com luvas nas passagens do condensador ao baú.
  for(const s of lados){
   const x=s*.649;
   barra(aco,.069,[x,2.864,-.585],[x,2.943,-.585]);
   cabo(s<0?preto:aco,.034,[x,2.924,-.585],[x,2.996,-.49],[x*.88,2.949,-.246],[x*.85,2.856,-.107]);
   barra(aco,.071,[x*.85,2.8,-.107],[x*.85,2.861,-.107]);
   barra(cobre,.047,[x*.85,2.859,-.107],[x*.85,2.898,-.107]);
   for(let i=0;i<4;i++)bloco(0xced6cf,s*(.09+.171*i),2.811,1.204,.044,.02,2.202);
   // Calha, pisante antideslizante e resguardo das conexões no chassi.
   linha(0x293944,.016,[s*.832,2.219,-1.562],[s*.889,1.311,-2.209],[s*.879,1.292,-2.247]);
   bloco(aco,s*.965,.481,-.817,.097,.044,.507);
   for(let i=0;i<7;i++)bloco(aluminio,s*.972,.506,-1.018+.067*i,.075,.008,.023);
   for(const z of [-.068,.553]){
    bloco(aco,s*.968,.527,z,.059,.045,.067);
    barra(brilho,.01,[s*.996,.527,z],[s*1.006,.527,z])
   }
   barra(preto,.093,[s*.925,.505,.234],[s*.971,.505,.234]);
   aro(aluminio,s*.971,.505,.234,.077,.008,'x');
   barra(aco,.053,[s*.956,.505,.234],[s*.989,.505,.234]);
   bloco(borracha,s*.992,.505,.234,.017,.075,.034,0,.54);
   // Canaletas verticais, cantoneiras e batentes de borracha para doca.
   for(const z of [-.327,2.463]){
    bloco(aluminio,s*1.03,1.822,z,.017,1.784,.026);
    for(const y of [.972,1.788,2.665])bloco(aco,s*1.043,y,z,.009,.023,.021)
   }
   for(const y of [1.075,2.451]){
    bloco(aco,s*.913,y,2.599,.125,.022,.025);
    barra(brilho,.012,[s*.892,y,2.61],[s*.892,y,2.628])
   }
   bloco(borracha,s*.544,.549,2.642,.061,.23,.094);
   for(const y of [.473,.544,.615])bloco(aco,s*.544,y,2.692,.036,.017,.01);
   for(const a of [.563,.712])aro(aluminio,s*a,.898,-2.699,.055,.006,'z',12);
   bloco(0x0f4145,s*.683,.673,-2.637,.36,.02,.025);
   bloco(aco,s*.832,.51,-2.677,.066,.092,.049)
  }
  bloco(0x184248,0,2.244,-1.617,1.708,.038,.121,-.12);
  bloco(0x779da2,0,2.25,-1.681,1.691,.015,.022,-.12);
  instalar('geada')
 }
 function onibus(raiz,casco,vidro){
  const {bloco,barra,aro,linha,cabo,instalar}=ferragens(raiz,'Linha 085 • espelhos e equipamento de teto',47);
  acabamento(raiz,[casco],2.87,vidro);
  // Lentes de manobra separadas dos espelhos principais, posicionadas
  // adiante das colunas para liberar o vão da porta e o campo do condutor.
  for(const s of lados){
   const x=s*1.388;
   bloco(borracha,s*1.191,2.621,-4.764,.105,.176,.205);
   cabo(preto,.048,[s*1.216,2.634,-4.752],[s*1.364,2.636,-4.919],[x,2.563,-5.193],[x,2.356,-5.233]);
   barra(aco,.064,[x,2.332,-5.233],[x,2.433,-5.233]);
   bloco(0x093a42,x,2.064,-5.227,.238,.644,.117,0,s*.15);
   bloco(preto,x,2.064,-5.171,.244,.646,.044,0,s*.15);
   bloco(0x658fa0,x,2.153,-5.144,.204,.419,.013,0,s*.15);
   bloco(aluminio,x,1.843,-5.142,.202,.141,.025,-.165,s*.15);
   bloco(ambar,x,2.209,-5.294,.214,.038,.018,0,s*.15);
   bloco(0x29baaf,x,1.848,-5.296,.213,.011,.017,0,s*.15);
   bloco(preto,s*1.221,2.814,-.021,.046,.023,9.509);
   for(const z of [-3.711,-1.672,.438,2.54,4.427]){
    bloco(aco,s*1.221,2.823,z,.042,.052,.089);
    bloco(aluminio,s*1.249,2.82,z,.017,.014,.045)
   }
   // Engates de reboque e refletores nas quinas do para-choque.
   for(const k of lados){
    bloco(borracha,s*.653,.331,k*5.181,.213,.122,.031);
    bloco(aco,s*.653,.332,k*5.201,.136,.054,.027);
    bloco(k<0?ambar:vermelho,s*.967,.36,k*5.177,.119,.034,.032)
   }
   for(const x of [.548,.694,.821])aro(aco,s*x,.627,-5.19,.049,.006,'z',10);
   bloco(0x239b9c,s*.865,.895,-5.133,.211,.031,.038);
   for(let i=0;i<6;i++)bloco(aluminio,s*1.254,.625+i*.057,4.327,.011,.009,.667);
   // As caixas e os cabos terminam antes das duas grelhas de ventilação.
   cabo(borracha,.026,[s*.777,3.103,-2.473],[s*.788,3.114,-2.694],[s*.639,3.05,-2.89],[s*.423,3.054,-3.066]);
   for(const z of [-.797,.306,1.346,2.394]){
    bloco(aco,s*.818,3.192,z,.075,.024,.094);
    bloco(aluminio,s*.817,3.209,z,.021,.011,.031)
   }
   for(const z of [-3.729,-3.208])bloco(aco,s*.48,3.048,z,.071,.061,.092);
   for(const z of [2.07,4.064])bloco(0xd0d8cc,s*.917,3.138,z,.038,.061,.04)
  }
  bloco(0x3b4957,0,3.007,-3.465,1.014,.061,.923);
  bloco(0xe0dfcf,0,3.063,-3.465,.916,.071,.818);
  for(let j=-2;j<=2;j++)bloco(0xb2b3a7,0,3.101,-3.47+j*.13,.763,.018,.054);
  barra(aco,.116,[.201,2.985,-4.466],[.201,3.03,-4.466]);
  barra(0xe8e9d6,.101,[.201,3.03,-4.466],[.201,3.067,-4.466]);
  bloco(borracha,0,2.384,5.161,.157,.061,.049);
  barra(aco,.026,[0,2.383,5.18],[0,2.383,5.21]);
  barra(preto,.015,[0,2.383,5.209],[0,2.383,5.217]);
  for(const z of [-4.098,-2.799]){
   bloco(preto,1.247,1.31,z,.027,.24,.093);
   barra(ambar,.031,[1.251,1.32,z],[1.279,1.32,z])
  }
  for(let i=0;i<15;i++)bloco(aco,1.214,.323,-3.964+.074*i,.079,.014,.027);
  // Moldura do limpador e linhas de ventilação sob o para-brisa.
  linha(0x198381,.019,[-.92,.902,-5.128],[-.597,.918,-5.152],[0,.919,-5.169],[.597,.918,-5.152],[.92,.902,-5.128]);
  bloco(preto,0,.608,-5.167,.701,.117,.045);
  for(let i=-4;i<=4;i++)bloco(0x377782,i*.074,.607,-5.194,.032,.091,.014,0,0,-.29);
  instalar('onibus')
 }
 function brigada(raiz,cabeca){
  const {bloco,barra,linha,cabo,aro,instalar}=ferragens(raiz,'Bomba, mangotes e degraus de segurança',36);
  acabamento(raiz,['Carroceria'],2.37);
  // Painéis laterais. Os dois bocais têm engate, tampa e cordão de retenção.
  for(const s of lados){
   bloco(borracha,s*1.141,.842,.025,.036,.421,1.421);
   bloco(aco,s*1.168,.844,.025,.019,.368,1.373);
   for(const j of lados){
    const z=j*.328;
    barra(preto,.144,[s*1.167,.843,z],[s*1.205,.843,z]);
    barra(cobre,.116,[s*1.199,.843,z],[s*1.246,.843,z]);
    barra(j<0?0x17627d:vermelho,.089,[s*1.24,.843,z],[s*1.272,.843,z]);
    bloco(aluminio,s*1.278,.843,z,.028,.125,.027,0,0,.12);
    cabo(brilho,.006,[s*1.261,.799,z],[s*1.261,.723,z+.094],[s*1.201,.74,z+.158],[s*1.183,.873,z+.183]);
    for(const y of [.708,.975])bloco(aluminio,s*1.182,y,j*.604,.021,.021,.021)
   }
   for(let j=0;j<4;j++)bloco(preto,s*1.19,.74+j*.069,.014,.019,.027,.174);
   for(const z of [-.889,.315,1.511,2.703]){
    bloco(aco,s*1.198,1.687,z,.029,.858,.019);
    for(const y of [1.342,2.025])bloco(brilho,s*1.218,y,z,.013,.031,.042)
   }
   for(const z of [-.253,.945,2.143]){
    bloco(borracha,s*1.187,2.296,z,.067,.064,.344);
    bloco(brilho,s*1.223,2.296,z,.021,.035,.291)
   }
   barra(cobre,.116,[s*.651,2.476,2.636],[s*.651,2.476,2.713]);
   barra(preto,.095,[s*.651,2.476,2.705],[s*.651,2.476,2.729]);
   aro(aluminio,s*.651,2.476,2.733,.091,.009,'z',12);
   linha(aco,.026,[s*1.107,1.57,-1.289],[s*1.172,1.614,-1.276],[s*1.172,2.133,-1.276],[s*1.107,2.173,-1.289]);
   bloco(preto,s*1.165,1.861,-1.276,.056,.284,.06);
   bloco(aco,s*.676,2.59,-2.083,.836,.034,.223);
   for(const z of [-2.188,-1.981])for(let j=0;j<3;j++)
    bloco(aco,s*(.471+.185*j),2.508,z,.012,.136,.021);
   for(const y of [.814,.982])for(let j=-1;j<=1;j++)
    bloco(aluminio,s*(.918+.067*j),y,-3.257,.007,.096,.014);
   bloco(preto,s*.938,.508,-3.338,.27,.127,.042);
   bloco(aco,s*.938,.523,-3.366,.184,.055,.023);
   barra(cobre,.019,[s*.808,.443,-3.361],[s*.962,.443,-3.361]);
   aro(0xf1ac2e,s*.884,.405,-3.363,.057,.013,'z',12)
  }
  for(let i=-8;i<=8;i++)bloco(aco,i*.131,.578,3.191,.046,.015,.249,0,i%2?.17:-.17);
  for(let i=0;i<7;i++)bloco(borracha,.798,.679+i*.267,3.204,.206,.041,.057);
  for(const x of [-.519,.218]){
   aro(cobre,x,1.662,3.259,.058,.012,'z',10);
   for(let k=0;k<6;k++){
    const a=k*.873-.614;
    bloco(aco,x+.069*Math.cos(a),1.209+.069*Math.sin(a),3.185,.018,.006,.009,0,0,a)
   }
   for(const s of lados){
    bloco(aluminio,x+.17*s,1.022,3.213,.072,.028,.022,0,0,-.32*s);
    bloco(aco,x+.17*s,1.022,3.226,.013,.019,.009)
   }
  }
  instalar('brigada');
  // O conjunto do esguicho acompanha os dois pivôs originais. A saída
  // da água e o referencial do bocal ficam livres à frente do último anel.
  const movel=ferragens(cabeca,'Fixadores e tubos do canhão',24);
  for(const s of lados){
   movel.cabo(borracha,.024,[s*.121,0,.028],[s*.165,.086,-.126],[s*.159,.063,-.527],[s*.097,.015,-.693]);
   movel.bloco(aco,s*.14,.031,-.61,.071,.099,.04);
   movel.barra(brilho,.018,[s*.167,.031,-.61],[s*.191,.031,-.61])
  }
  movel.aro(aluminio,0,0,-.921,.101,.012);
  movel.instalar()
 }
 function apoio(raiz){
  const {bloco,barra,aro,linha,cabo,instalar}=ferragens(raiz,'Proteção frontal e material de salvamento',31);
  acabamento(raiz,['Petróleo'],1.74);
  // Maleta de resgate entre a numeração e o aerofólio, ao lado da antena.
  bloco(borracha,-.064,1.758,1.339,.797,.084,.322);
  bloco(0xe17a23,-.064,1.836,1.339,.764,.124,.304);
  bloco(0x7a3a1e,-.064,1.874,1.339,.767,.016,.308);
  for(let i=-3;i<=3;i++)bloco(0xffac32,-.064+i*.08,1.903,1.339,.024,.017,.191);
  for(const s of lados){
   const x=-.064+s*.242;
   bloco(preto,x,1.846,1.339,.052,.152,.328);
   bloco(aluminio,x,1.848,1.512,.068,.069,.019);
   bloco(aco,x,1.846,1.526,.043,.033,.01);
   bloco(aco,s*.624,1.773,1.308,.092,.088,.127);
   barra(aco,.019,[x,1.773,1.296],[s*.627,1.773,1.296]);
   // Tubo oblíquo e apoio articulado nas extremidades da grade.
   cabo(borracha,.031,[s*.616,.333,-2.334],[s*.532,.411,-2.463],[s*.498,.823,-2.478],[s*.423,.926,-2.438],[s*.34,.927,-2.44]);
   barra(aco,.04,[s*.51,.491,-2.472],[s*.5,.637,-2.482]);
   barra(borracha,.028,[s*.474,.844,-2.378],[s*.476,.849,-2.477]);
   aro(ambar,s*.631,.323,-2.39,.052,.012,'z',12);
   barra(aco,.027,[s*.634,.369,-2.325],[s*.634,.369,-2.414]);
   for(const z of [-.812,-.038,.8])barra(aco,.021,[s*.962,.297,z],[s*1.038,.294,z]);
   bloco(borracha,s*1.018,.304,-.016,.073,.055,1.704);
   for(let j=0;j<12;j++)bloco(aluminio,s*1.022,.335,-.784+j*.138,.061,.012,.034);
   linha(aco,.012,[s*.743,1.661,.227],[s*.739,1.668,1.513],[s*.868,1.158,2.109]);
   bloco(aco,s*.846,.67,2.323,.031,.221,.027,0,0,.03*s);
   for(const z of [-.228,.374,1.111])bloco(aco,s*.625,1.77,z,.073,.06,.04)
  }
  barra(borracha,.031,[-.357,.927,-2.44],[.357,.927,-2.44]);
  bloco(aco,0,.923,-2.441,.244,.076,.077);
  bloco(0x19565b,0,.923,-2.484,.187,.05,.016);
  bloco(borracha,0,.608,2.343,.241,.059,.049);
  bloco(aluminio,0,.614,2.372,.178,.019,.014);
  instalar('apoio')
 }
 function moto(quadro,mesa,escape){
  const {bloco,barra,linha,cabo,aro,instalar}=ferragens(quadro,'Escapamento e proteção do motor',20);
  // Ponteira com miolo recuado e escudo térmico suspenso pelos dois aros.
  const pt=(t,k=0)=>[.175+t*.043+k,.087+t*.514,.087+t*.857];
  barra(0x05080a,.047,pt(.792),pt(.804));
  aro(aluminio,...pt(.808),.047,.006,escape);
  aro(borracha,...pt(.81),.033,.004,escape);
  for(const t of [.394,.693]){
   barra(aco,.015,pt(t,.064),pt(t,.099));
   barra(brilho,.008,pt(t,.096),pt(t,.107))
  }
  const curva=-Math.atan2(escape.y,escape.z);
  bloco(aco,...pt(.544,.086),.012,.073,.32,curva,.045);
  for(let j=-2;j<=2;j++)bloco(preto,...pt(.543+j*.045,.095),.009,.057,.019,curva-.232,.045);
  for(const s of lados){
   // Bobinas e cabos terminam em pontos fixos do quadro.
   cabo(borracha,.013,[s*.153,.415,.086],[s*.194,.492,.119],[s*.175,.612,.105],[s*.157,.657,-.038]);
   barra(cobre,.019,[s*.138,.655,-.038],[s*.178,.655,-.038]);
   for(let j=0;j<3;j++){
    linha(aco,.006,[s*.223,.694-j*.056,-.392],[s*.211,.656-j*.058,-.277],[s*.174,.63-j*.056,-.213]);
    barra(brilho,.007,[s*.21,.693-j*.056,-.394],[s*.237,.693-j*.056,-.394])
   }
   // Proteção de eixo, guia de corrente e suporte do descanso.
   aro(aco,s*.194,.317,.72,.022,.004,'x',10);
   barra(borracha,.014,[s*.169,.317,.72],[s*.198,.317,.72]);
   barra(aco,.008,[s*.195,.317,.72],[s*.201,.317,.72]);
   linha(preto,.009,[s*.158,.423,.196],[s*.166,.464,.314],[s*.146,.437,.676]);
   bloco(aco,s*.169,.438,.297,.022,.069,.05,-.33)
  }
  barra(borracha,.016,[-.142,.314,.08],[-.174,.286,.396]);
  bloco(preto,-.168,.279,.397,.054,.029,.072,.15);
  instalar('moto');
  // Protetores das manetes e flexíveis solidários à mesa de direção.
  const g=ferragens(mesa,'Manetes e circuito de freio',15);
  for(const s of lados){
   g.cabo(borracha,.008,[s*.423,1.034,-.352],[s*.444,1.032,-.376],[s*.435,1.031,-.425],[s*.397,1.032,-.439]);
   g.barra(aluminio,.011,[s*.425,1.035,-.35],[s*.44,1.035,-.35]);
   g.cabo(preto,.006,[s*.216,1.02,-.379],[s*.191,.981,-.443],[s*.112,.972,-.508],[s*.093,.878,-.492]);
   g.barra(aco,.035,[s*.112,.689,-.581],[s*.112,.714,-.572]);
   g.bloco(ambar,s*.142,.69,-.586,.011,.045,.023,.251);
   g.barra(aco,.008,[s*.108,.426,-.628],[s*.143,.426,-.628]);
   g.barra(aco,.008,[s*.108,.369,-.595],[s*.143,.369,-.595])
  }
  g.instalar()
 }
 function ciclista(raiz,i,detalhe){
  const {bloco,barra,aro,linha,cabo,instalar}=ferragens(raiz,'Para-lamas, caramanhola e bagageiro',16);
  // Lâminas curvadas ao redor dos pneus, sem interferir na rotação.
  for(const s of lados){
   const z=.55*s;
   for(let j=0;j<10;j++){
    const a=(s<0?-.497:-.604)+j*.176;
    bloco(j===9?aco:borracha,0,.336+.361*Math.cos(a),z+.361*Math.sin(a),.063,.011,.068,a)
   }
   for(const k of lados){
    const x=k*.041;
    barra(aco,.004,[k*.067,.337,z],[x,.496,z+.326]);
    barra(aco,.006,[x,.491,z+.326],[0,.491,z+.326])
   }
   bloco(aco,-.058,.406,z+.033,.037,.065,.044,-.42);
   bloco(preto,-.079,.406,z+.033,.011,.043,.036,-.42);
   barra(aluminio,.008,[-.085,.406,z+.033],[-.091,.406,z+.033])
  }
  barra(0xd8e9e4,.039,[0,.419,-.004],[0,.549,-.176]);
  barra(detalhe,.041,[0,.464,-.063],[0,.499,-.109]);
  barra(aco,.029,[0,.548,-.175],[0,.561,-.193]);
  barra(preto,.018,[0,.561,-.193],[0,.571,-.204]);
  for(const s of lados){
   linha(preto,.006,[0,.391,-.087],[s*.041,.411,-.039],[s*.041,.496,-.096],[0,.528,-.187]);
   barra(aco,.008,[s*.069,.336,.549],[s*.093,.336,.549]);
   if(i%2===0){
    bloco(0x51352c,s*.154,.807,.534,.011,.073,.166);
    bloco(detalhe,s*.162,.827,.534,.009,.017,.129);
    bloco(aluminio,s*.095,.904,.459,.052,.012,.039);
    bloco(aco,s*.095,.912,.459,.028,.007,.024)
   }else{
    barra(aco,.103,[s*.139,.834,.542],[s*.146,.834,.542]);
    barra(borracha,.092,[s*.145,.834,.542],[s*.153,.834,.542])
   }
   bloco(aco,s*.196,1.104,-.376,.034,.041,.044);
   barra(preto,.019,[s*.338,1.113,-.345],[s*.357,1.113,-.345])
  }
  // Mini-bomba no tubo do selim e cabo espiral preso à trava traseira.
  barra(aco,.018,[-.043,.481,.067],[-.043,.748,.119]);
  for(const [h,z] of [[.51,.071],[.717,.112]])bloco(preto,-.031,h,z,.068,.026,.045,.17);
  cabo(preto,.007,[-.047,.742,.37],[-.145,.746,.417],[-.151,.75,.612],[-.062,.744,.707]);
  aro(aluminio,0,.933,-.468,.045,.006,'z',12);
  instalar('ciclista',{i,detalhe})
 }
 function skate(shape,prancha,malha){
  const {bloco,barra,linha,instalar}=ferragens(shape,'Longboard • amortecedores e protetores de borda',12);
  // Grão da lixa no plano da prancha. O desbaste acompanha as duas áreas de
  // apoio dos pés. Suavização pela escala do pixel evita cintilação ao longe.
  const tampo=shape.children.find(o=>o.isMesh&&o.material===malha);
  if(tampo){
   const lixa=tampo.material.clone();tampo.material=lixa;
   lixa.customProgramCacheKey=()=>'lixa-especiais56';
   lixa.onBeforeCompile=s=>{
    s.vertexShader='varying vec3 local56;\n'+s.vertexShader.replace(
     '#include <begin_vertex>','#include <begin_vertex>\n local56=position;');
    s.fragmentShader='varying vec3 local56;\n'+s.fragmentShader.replace(
     '#include <opaque_fragment>',`
      vec2 ponto56=local56.xz*215.;
      float detalhe56=1.-smoothstep(.68,2.1,length(fwidth(ponto56)));
      vec3 ruido56=fract(floor(ponto56).xyx*vec3(.18,.31,.57));
      ruido56+=dot(ruido56,ruido56.yzx+17.23);
      float areia56=fract((ruido56.x+ruido56.y)*ruido56.z);
      float marcas56=1.-smoothstep(.13,1.,length(vec2(local56.x*8.,(abs(local56.z)-.286)*8.)));
      float topo56=step(.002,local56.y)*detalhe56;
      outgoingLight*=1.+topo56*((areia56-.5)*.35+marcas56*.18);
      outgoingLight+=vec3(.034,.029,.021)*topo56*smoothstep(.81,1.,areia56);
      #include <opaque_fragment>`)
   }
  }
  for(const s of lados){
   const z=.386*s;
   bloco(0x102538,0,-.023,z,.091,.017,.096);
   barra(cobre,.018,[0,-.029,z+.041*s],[0,-.059,z+.026*s]);
   barra(aluminio,.014,[0,-.057,z+.026*s],[0,-.066,z+.024*s]);
   for(const k of lados){
    // A prancha, os espaçadores e os trucks usam o mesmo molde de seção.
    barra(aco,.016,[k*.053,-.058,z],[k*.075,-.058,z]);
    barra(aluminio,.013,[k*.075,-.058,z],[k*.08,-.058,z]);
    linha(borracha,.007,[k*.066,-.058,z],[k*.043,-.031,z-.018*s],[0,-.026,z-.023*s]);
    for(const j of lados){
     const x=k*.029,p=z+j*.028;
     barra(aco,.007,[x,.005,p],[x,.009,p]);
     bloco(preto,x,.01,p,.008,.001,.002,0,k*.51)
    }
    const rails=[];
    for(let j=0;j<=6;j++)rails.push(prancha(.5+k*.28,.5+s*(.012+.038*j),-.021).toArray());
    linha(0x436279,.006,...rails);
    const canto=[];
    for(let j=0;j<=8;j++)canto.push(prancha(.5+k*.496,.5+s*(.37+.016*j),-.008).toArray());
    linha(0xf8d5a0,.003,...canto);
    for(let j=0;j<4;j++){
     const p=prancha(.5+k*.316,.5+s*(.228+j*.018),.0017);
     bloco(0x637b83,p.x,p.y,p.z,.017,.001,.004,0,k*s*.333)
    }
   }
  }
  instalar('skate',prancha)
 }
 return {radio,taxi,geada,onibus,brigada,apoio,moto,ciclista,skate}
})();
