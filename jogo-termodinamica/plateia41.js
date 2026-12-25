'use strict';
// Forró da Orla · público em dois blocos. O palco fica em −Z.
// Um esqueleto move tanto a geometria opaca quanto as telas e pulseiras.
const plateia41=(()=>{
 const {PI,sin,cos,max,min,sqrt,abs,atan2}=Math,volta=PI*2;
 const v=(x,y,z)=>new T.Vector3(x,y,z),Y=v(0,1,0);
 const marfim=0xffecd2,carvao=0x181627,ouro=0xffb72e,prata=0xb3d3db;
 const tons=[0x713b2b,0xd28859,0xb8734d,0xe4a078,0x914c32,0x643525,0xba6945,0xf0b994];
 const tecidos=[0xe95031,0x007f86,0xfdac1c,0x294fc4,0xf55188,0x217967,0xffdd96,0xad3076,
  0x5d56a8,0xeae5cc,0xbb3c24,0x44c1ba,0x234361,0x56a84d,0xec8134,0x1e2440];
 const calcas=[0x152d49,0x426288,0x253439,0xead4a2,0x24213b,0x32547b,0x744332];
 const madeixas=[0x1d1320,0x281818,0x422522,0x110e17,0x663620,0x261925,0xb7763b,0x251827];
 const fitas=[0x62fff2,0xffce52,0xff80ba,0x96fd66];
 function criar(){
  const raiz=new T.Group();raiz.name='Plateia · Forró da Orla';
  const pessoas=[],ossos=[],cores=new Map();
  let sequencia=14692;
  function sorte(){sequencia=(Math.imul(sequencia,1664525)+1013904223)>>>0;return sequencia/4294967296}
  const sortear=a=>a[Math.floor(sorte()*a.length)];
  const lote=()=>({p:[],cor:[],id:[],peso:[],ind:[]});
  const roupas=lote(),brilhos=lote(),sombra=lote();
  function osso(nome){
   const b=new T.Bone();b.name=nome;b.userData.indice=ossos.length;ossos.push(b);return b
  }
  function tinta(c){
   if(c.isColor)return c;
   if(!cores.has(c))cores.set(c,new T.Color(c));return cores.get(c)
  }
  const tom=(c,k)=>tinta(c).clone().multiplyScalar(k);
  function ponto(g,b,c,x,y,z,l=1){
   const t=tinta(c);g.p.push(x,y,z);g.cor.push(t.r*l,t.g*l,t.b*l);
   g.id.push(b.userData.indice,0,0,0);g.peso.push(1,0,0,0)
  }
  // Cada anel traz a altura, os dois raios, o centro no plano XZ e a variação de luz.
  function perfil(b,c,n,aneis,g=roupas){
   for(let i=0;i<aneis.length;i++){
    const [y,w,d,x=0,z=0,l=1]=aneis[i],start=g.p.length/3;
    for(let j=0;j<n;j++){
     const a=volta*j/n;
     ponto(g,b,c,x+w*sin(a),y,z+d*cos(a),l);
     if(!i)continue;
     const k=start+j,u=start+(j+1)%n;
     g.ind.push(k-n,u-n,k,u-n,u,k)
    }
   }
  }
  function ovo(b,c,x,y,z,w,h,d,n=7,k=4){
   const a=[];
   for(let i=0;i<=k;i++){
    const t=(i/k-.5)*PI,r=cos(t);a.push([y+h*sin(t),r*w,r*d,x,z,.94+.10*sin(t)])
   }
   perfil(b,c,n,a)
  }
  const cubo=new T.BoxGeometry(),local=v(),euler=new T.Euler();
  function caixa(b,c,x,y,z,w,h,d,rx=0,ry=0,rz=0,g=roupas){
   const base=g.p.length/3,pos=cubo.attributes.position;euler.set(rx,ry,rz);
   for(let j=0;j<pos.count;j++){
    local.set(w*pos.getX(j),h*pos.getY(j),d*pos.getZ(j)).applyEuler(euler);
    ponto(g,b,c,local.x+x,local.y+y,local.z+z)
   }
   for(const idx of cubo.index.array)g.ind.push(idx+base)
  }
  function sombraPe(x,z,r,prof){
   const base=sombra.p.length/3;
   sombra.p.push(x,.018,z);sombra.cor.push(.007,.004,.018,.51);
   for(let i=0;i<16;i++){
    sombra.p.push(x+r*sin(volta*i/16),.018,z+prof*cos(volta*i/16));sombra.cor.push(.007,.004,.018,0);
    sombra.ind.push(base,base+1+i,base+1+(i+1)%16)
   }
  }
  function rosto(b,p){
   const {pele,cabelo,blusa,detalhe,penteado,brincos}=p;
   perfil(b,pele,11,[[-.113,.031,.046,0,-.029,.63],[-.092,.063,.074,0,-.024],
    [-.049,.084,.095,0,-.012],[.004,.093,.107,0,-.002],[.054,.091,.107,0,0,.78],
    [.098,.075,.087],[.13,0,0]]);
   for(const s of [-1,1]){
    ovo(b,pele,s*.086,-.012,.003,.016,.029,.02,5,3);
    if(brincos)ovo(b,ouro,s*.095,-.051,.004,.011,.017,.009,5,3);
    caixa(b,cabelo,.036*s,.02,-.1,.04,.008,.008,0,-s*.39,s*.075);
    ovo(b,carvao,.035*s,.002,-.102,.012,.0065,.006,5,3)
   }
   if(penteado===4||p.indicador%7===2){
    for(const s of [-1,1]){
     ovo(b,0x16263c,.041*s,.004,-.107,.038,.021,.009,7,4);
     caixa(b,prata,.088*s,.01,-.044,.006,.007,.124,0,-s*.195);
     caixa(b,prata,.052*s,.011,-.116,.017,.004,.002,0,0,.11)
    }
    caixa(b,ouro,0,.008,-.111,.025,.006,.006)
   }
   ovo(b,tom(pele,.93),0,-.022,-.107,.016,.023,.022,6,3);
   caixa(b,0x672126,0,-.062,-.107,.056,.015,.009,-.26);
   caixa(b,marfim,0,-.06,-.112,.043,.007,.005,-.26);
   perfil(b,cabelo,11,[[-.083,.055,.033,0,.051,.72],[-.046,.09,.057,0,.05],
    [.035,.101,.105,0,.009],[.055,.098,.12,0,.001],[.104,.081,.094],[.137,.024,.033],[.14,0,0]]);
   if(penteado===0||penteado===5){
    // Chapéu de palha, com coroa amassada e fita da cor da roupa.
    const palha=penteado===0?0xe8af62:0xf8d997;
    perfil(b,palha,13,[[.042,.096,.115,0,0,.55],[.044,.184,.192,0,0,.72],[.055,.19,.198],
     [.064,.11,.133],[.139,.103,.119],[.166,.086,.107],[.143,.055,.083,0,0,.66],[.143,0,0]]);
    perfil(b,blusa,13,[[.067,.112,.134],[.099,.109,.13]])
   }else if(penteado===1){
    // Coque com faixa de tecido e mechas laterais.
    ovo(b,cabelo,0,.117,.064,.078,.079,.08,9,5);
    perfil(b,detalhe,11,[[.029,.103,.111,0,.009],[.052,.101,.123,0,.002]]);
    for(const s of [-1,1])ovo(b,cabelo,.089*s,-.038,-.03,.013,.075,.025,6,3)
   }else if(penteado===2||penteado===6){
    const comprimento=penteado===2?.086:.141;
    ovo(b,cabelo,0,.001,.106,.05,.047,.056);
    ovo(b,detalhe,0,-.021,.131,.051,.026,.052);
    ovo(b,cabelo,.017,-.025-comprimento,.132,.066,comprimento+.025,.066,9,5)
   }else if(penteado===3){
    ovo(b,cabelo,0,.067,.013,.137,.115,.138,10,5);
    for(let i=0;i<9;i++){
     const a=volta*i/9;
     ovo(b,cabelo,.105*sin(a),.035+.037*cos(a*3),.08*cos(a)+.017,.046,.058,.051,5,3)
    }
   }else if(penteado===4){
    perfil(b,blusa,11,[[.034,.102,.124],[.053,.106,.127],[.109,.089,.11],[.152,0,0]]);
    ovo(b,blusa,0,.045,-.106,.097,.012,.091,9,3);
    caixa(b,detalhe,0,.052,.125,.084,.019,.006);
    ovo(b,detalhe,0,.151,0,.013,.007,.013,5,2)
   }
  }
  function roupa(p){
   const {tronco:b,pele,blusa,detalhe,calca,largura:w,estampa}=p;
   const a=p.brincos?.136:.158;
   perfil(b,calca,10,[[-.109,.081,.065,0,.006,.62],[-.062,.16,.123,0,.007],[.022,.153,.112]]);
   perfil(b,carvao,10,[[-.012,.161,.124],[.028,.157,.12]]);
   caixa(b,ouro,0,.004,-.116,.062,.028,.012);
   perfil(b,pele,8,[[.475,.081,.076],[.558,.052,.058],[.631,.054,.056,0,-.008,.65]]);
   perfil(b,blusa,12,[[.006,.161,.11,0,0,.51],[.017,.174,.127],[.064,.162,.121,0,0,.88],
    [.145,a,.103,0,0,.92],[.218,a+.004,.109],[.315,w-.016,.125,0,-.006],
    [.402,w-.008,.134,0,-.02],[.458,w,.118,0,-.009],[.499,w-.013,.095],[.544,.077,.065],[.541,.046,.051]]);
   perfil(b,detalhe,11,[[.524,.116,.083],[.55,.073,.073],[.55,.051,.056]]);
   // Painéis nas costas das camisas. A câmera no corredor vê o verso do público.
   if(estampa===0){
    for(const s of [-1,1])for(const y of [.309,.379])
     caixa(b,detalhe,s*.054,y,.118,.118,.024,.008,0,s*.25,.49*s)
   }else if(estampa===1){
    caixa(b,detalhe,0,.357,.123,.134,.135,.01,0,0,PI/4);
    caixa(b,blusa,0,.357,.13,.098,.098,.007,0,0,PI/4);
    caixa(b,marfim,0,.357,.135,.042,.042,.006,0,0,PI/4)
   }else if(estampa===2){
    for(const y of [.063,.127])perfil(b,detalhe,12,[[y-.009,a+.026,.124],[y+.014,a+.023,.124]])
   }else if(estampa===3){
    for(let i=0;i<5;i++)caixa(b,detalhe,(i-2)*.022,.35,.125,.012,.065+.082*abs(sin(i*2)),.006)
   }
   if(p.saia){
    // Babado em duas camadas, barra e faixa na cintura.
    perfil(b,blusa,16,[[-.399,.282,.251,0,-.04,.63],[-.381,.329,.292,0,-.039],
     [-.287,.282,.249,0,-.032,.81],[-.283,.299,.261,0,-.031],[-.191,.25,.216,0,-.025],
     [-.061,.209,.169,0,-.01],[.033,.155,.13]]);
    perfil(b,marfim,16,[[-.38,.331,.293,0,-.039],[-.366,.325,.289,0,-.038]]);
    perfil(b,ouro,16,[[-.283,.30,.263,0,-.031],[-.268,.294,.258,0,-.031]]);
    perfil(b,detalhe,12,[[.007,.181,.145],[.041,.176,.134]]);
    for(const s of [-1,1])ovo(b,marfim,.099*s,-.196,.174,.018,.018,.018,6,4)
   }
   if(p.indicador%5===3&&!p.central){
    // Bolsa transversal, com fecho e alça passando pelas costas.
    caixa(b,carvao,0,.281,.129,.031,.559,.013,0,0,-.55);
    caixa(b,0x673422,-.127,.12,.101,.151,.127,.071,0,-.46,.123);
    caixa(b,0x985135,-.146,.143,.135,.153,.064,.016,0,-.46,.123);
    caixa(b,ouro,-.149,.113,.144,.031,.025,.007,0,-.46,.123)
   }
   if(p.bermuda){
    for(const s of [-1,1])caixa(b,tom(calca,.68),s*.088,-.062,.108,.096,.081,.013,0,s*.45)
   }
  }
  function perna(p,l){
   const {coxa:a,canela:b,sapato:c}=l,{calca,pele,bermuda,detalhe}=p;
   perfil(a,calca,8,[[bermuda?.114:-.044,.058,.061,0,0,.55],
    [bermuda?.114:.005,.074,.078],[.184,.087,.096],[.298,.094,.108],[.39,.095,.113],[.469,.051,.059,0,0,.68]]);
   if(bermuda){
    perfil(a,pele,7,[[-.049,.036,.039],[.01,.06,.067],[.142,.071,.082,0,0,.56]]);
    perfil(a,tom(calca,.78),8,[[.108,.076,.08],[.141,.08,.085]])
   }
   perfil(b,bermuda?pele:calca,8,[[-.018,.039,.041],[.038,.05,.051],[.175,.057,.059,0,.009],
    [.27,.068,.074,0,.01],[.371,.06,.065],[.422,.062,.069,0,0,.89],[.461,.029,.035]]);
   perfil(c,marfim,8,[[-.079,.055,.122,0,-.052,.61],[-.064,.059,.127,0,-.052],[-.048,.059,.127,0,-.052]]);
   perfil(c,carvao,8,[[-.049,.059,.128,0,-.052],[-.018,.057,.126,0,-.052],[.028,.052,.069],[.048,.034,.037]]);
   caixa(c,detalhe,0,-.011,.068,.063,.023,.009);
   for(let j=0;j<2;j++)caixa(c,marfim,0,.003-j*.011,-.071-j*.022,.068,.006,.012,.4)
  }
  function braco(p,l){
   const {braco:a,antebraco:b,mao:c,s}=l,{pele,blusa,detalhe,fita}=p;
   perfil(a,pele,7,[[-.043,.013,.012],[0,.046,.046],[.095,.052,.052],[.187,.058,.061,0,0,.7]]);
   perfil(a,blusa,8,[[.119,.052,.052,0,0,.6],[.126,.071,.068],[.234,.078,.083],[.308,.074,.077],[.353,.046,.051],[.368,0,0]]);
   perfil(a,detalhe,8,[[.124,.073,.07],[.148,.075,.073]]);
   perfil(b,pele,7,[[-.018,.024,.024],[.039,.032,.035],[.142,.046,.048],[.195,.049,.05],[.252,.046,.045],[.284,0,0]]);
   perfil(b,fita,7,[[.034,.036,.037],[.055,.037,.039]],brilhos);
   if(l.celular){
    ovo(c,pele,0,.05,0,.052,.069,.027);
    caixa(c,carvao,0,.126,.017,.09,.168,.016);
    caixa(c,0x427acc,0,.126,.026,.078,.146,.002,0,0,0,brilhos);
    caixa(c,0xd6feff,0,.14,.028,.076,.081,.002,0,0,0,brilhos);
    for(let i=-1;i<=1;i++)caixa(c,i?0x584386:0xf9a32a,.023*i,.122,.029,.014,.043,.002,0,0,0,brilhos);
    caixa(c,0xff4334,0,.077,.029,.012,.012,.002,0,0,0,brilhos);
    ovo(c,pele,s*.044,.083,.017,.014,.038,.017,5,3);
    ovo(c,pele,-s*.03,.065,.028,.013,.034,.012,5,3)
   }else{
    perfil(c,pele,7,[[-.02,.022,.023],[.028,.026,.039],[.081,.02,.043],[.097,.014,.039],[.101,0,0]]);
    for(let k=0;k<4;k++){
     const z=.02*(k-1.5),h=[.157,.171,.163,.142][k],solto=p.gesto==='bracos'?z*1.65:z*1.11;
     perfil(c,pele,5,[[.08,.011,.011,0,z],[.112,.012,.01,0,z],[h-.008,.009,.009,-s*.012,solto],[h,0,0,-s*.013,solto]])
    }
    ovo(c,pele,-s*.006,.055,-.048,.014,.044,.015,5,3)
   }
  }
  const sentidos=[-1,1];
  const gestos=[
   ['palmas','palmas','passos','palmas','palmas','passos','palmas','palmas'],
   ['passos','dupla','dupla','celular','celular','bracos','passos','bracos'],
   ['celular','bracos','passos','bracos','passos','dupla','dupla','celular'],
   ['bracos','dupla','dupla','passos','bracos','dupla','dupla','passos']
  ];
  // Uma dupla dança diante do palco, antes da câmera do corredor central.
  for(let i=0;i<34;i++){
   const central=i>=32,fila=Math.floor(i/8),lado=central?(i===32?-1:1):i%8<4?-1:1,col=i%4;
   const gesto=central?'xote':gestos[fila][i%8],dupla=gesto==='dupla'||central;
   const x=central?lado*.436:lado*(2.15+1.30*col+(sorte()-.5)*(dupla?.055:.21));
   const z=central?4.42:4.54+fila*1.399+(sorte()-.5)*(dupla?.18:.32);
   const direcao=central?lado*PI/2:dupla?lado*(col===1?-1.09:1.09):atan2(x,z)*.84+(sorte()-.5)*.23;
   const p={x,z,direcao,gesto,dupla,central,indicador:i,
    escala:.915+.172*sorte(),ombro:.158+.048*sorte(),fase:sorte()*volta,
    atraso:dupla?fila*.036:.011+sorte()*.084,passo:dupla?fila:sorte()>.5?0:1,
    lado:sorte()>.5?1:-1,brincos:sorte()>.5,bermuda:sorte()>.47,
    pele:sortear(tons),cabelo:sortear(madeixas),blusa:tecidos[(i*7+fila*5+3)%tecidos.length],
    calca:sortear(calcas),detalhe:sortear([marfim,ouro,carvao,0xe04465,0x1ab2af]),
    fita:fitas[(i+fila)%fitas.length],estampa:Math.floor(sorte()*5),penteado:(3*i+fila*7)%9,
    base:new T.Group(),tronco:osso('Cintura '+i),cabeca:osso('Rosto '+i),membros:[]};
   if(central){
    Object.assign(p,{lado,passo:lado<0?0:1,detalhe:ouro,atraso:.037,fase:lado<0?.6:2.7});
    if(lado<0)Object.assign(p,{escala:1.023,ombro:.191,brincos:false,bermuda:false,penteado:5,
     pele:0x9d5938,cabelo:0x28171c,blusa:0x0dadac,calca:0x202f50,estampa:3});
    else Object.assign(p,{escala:.976,ombro:.168,brincos:true,bermuda:true,saia:true,penteado:1,
     pele:0xc07a52,cabelo:0x271326,blusa:0xf34348,calca:0xb32231,estampa:0})
   }
   p.largura=p.ombro+.012;
   p.base.name='Pessoa '+i+' · '+gesto;p.base.add(p.tronco,p.cabeca);
   pessoas.push(p);
   sombraPe(x,z,.53,.39);roupa(p);rosto(p.cabeca,p);
   for(const s of sentidos){
    const sufixo=' '+i+' '+s;
    const l={s,celular:gesto==='celular'&&p.lado===s,
     coxa:osso('Coxa'+sufixo),canela:osso('Canela'+sufixo),sapato:osso('Tênis'+sufixo),
     braco:osso('Braço'+sufixo),antebraco:osso('Antebraço'+sufixo),mao:osso('Mão'+sufixo)};
    p.base.add(l.coxa,l.canela,l.sapato,l.braco,l.antebraco,l.mao);
    p.membros.push(l);perna(p,l);braco(p,l)
   }
  }
  cubo.dispose();
  function geometria(l){
   const g=new T.BufferGeometry();
   g.setAttribute('position',new T.Float32BufferAttribute(l.p,3));
   g.setAttribute('color',new T.Float32BufferAttribute(l.cor,l===sombra?4:3));
   if(l.id.length){
    g.setAttribute('skinIndex',new T.Uint16BufferAttribute(l.id,4));
    g.setAttribute('skinWeight',new T.Float32BufferAttribute(l.peso,4))
   }
   g.setIndex(l.ind);g.computeVertexNormals();
   return g
  }
  const tecido=new T.MeshPhongMaterial({vertexColors:true,shininess:19,specular:0x201f27});
  // A luz de palco segue a cor das peças. As fontes da cidade permanecem intactas.
  tecido.onBeforeCompile=programa=>{
   programa.fragmentShader=programa.fragmentShader.replace('#include <emissivemap_fragment>',
    'totalEmissiveRadiance *= diffuseColor.rgb * (0.53 + 0.64 * max(0.0, dot(normal,vec3(0.15,0.83,0.53))));')
  };
  const leds=new T.MeshBasicMaterial({vertexColors:true,toneMapped:false});
  const publico=new T.SkinnedMesh(geometria(roupas),tecido),luzes=new T.SkinnedMesh(geometria(brilhos),leds);
  const contato=new T.Mesh(geometria(sombra),new T.MeshBasicMaterial({vertexColors:true,transparent:true,depthWrite:false}));
  contato.name='Público · Contato';publico.name='Público · Dança';luzes.name='Público · Telas e pulseiras';
  raiz.add(contato,publico,luzes);
  for(const p of pessoas)publico.add(p.base);
  const esqueleto=new T.Skeleton(ossos);
  // As matrizes de repouso são identidades. As peças foram modeladas no espaço de cada osso.
  publico.bind(esqueleto);luzes.bind(esqueleto,new T.Matrix4());
  publico.boundingSphere=new T.Sphere(v(0,1.1,6.65),7.82);
  luzes.boundingSphere=publico.boundingSphere.clone();
  publico.receiveShadow=true;
  for(const p of pessoas){
   p.base.position.set(p.x,0,p.z);p.base.scale.setScalar(p.escala);
   p.base.rotation.y=p.direcao
  }
  const eixo=v(),dobra=v(),articulacao=v(),uniao=v(),dir=v();
  function segmento(b,a,f,comprimento){
   b.position.copy(a);
   dir.subVectors(f,a);b.scale.y=dir.length()/comprimento;
   b.quaternion.setFromUnitVectors(Y,dir.normalize())
  }
  // O pé ou punho é o alvo da cadeia. Uma projeção no plano da dobra orienta o joelho ou cotovelo.
  function dobrar(proximal,distal,inicio,fim,a,b,x,y,z){
   eixo.subVectors(fim,inicio);
   const longo=eixo.length(),d=(a*a-b*b+longo*longo)/(2*longo);
   eixo.normalize();dobra.set(x,y,z);dobra.addScaledVector(eixo,-dobra.dot(eixo)).normalize();
   articulacao.copy(inicio).addScaledVector(eixo,d).addScaledVector(dobra,sqrt(max(0,a*a-d*d)));
   segmento(proximal,articulacao,inicio,a);segmento(distal,fim,articulacao,b)
  }
  const refletores=[v(.97,.44,.23),v(.18,.72,.94),v(.97,.24,.60)];
  function atualizar(t=0,estado={}){
   const {noite=false,show=false,energia=0,pulso=0,faixa=0,acerto=0,batida=t*2,notas=[]}=estado;
   const intensidade=show?.63+.37*energia:.17;
   const realce=refletores[faixa]||refletores[0],luz=(noite?.165:.043)*intensidade*(.35+pulso+acerto+.21*(notas[2]||0));
   tecido.emissive.setRGB((noite?.31:.04)+luz*realce.x,(noite?.26:.04)+luz*realce.y,(noite?.23:.04)+luz*realce.z);
   leds.color.setScalar((noite?1.23:.86)+.30*acerto+.16*pulso);
   contato.material.opacity=noite?.72:.96;
   for(const p of pessoas){
    const {base,tronco,cabeca,membros,fase,gesto,dupla}=p;
    const ritmo=PI*(batida-p.atraso+p.passo),respira=sin(t*2.41+fase);
    const balanco=sin(ritmo),passo=cos(ritmo),salto=.5+.5*cos(2*ritmo);
    const batucar=sin(ritmo+.3),giro=.092*intensidade*batucar;
    const bal=balanco*intensidade,braco=.5+.5*sin(ritmo+fase);
    const pulsoPe=.71*salto+.29*(notas[0]||0);
    base.rotation.y=p.direcao+(p.central?0:.041*intensidade*sin(.45*t+fase));
    tronco.position.set(bal*(dupla?.112:.079),.893-.048*pulsoPe*intensidade+.005*respira,-.019*passo*intensidade);
    tronco.rotation.set(-.039-.026*intensidade*passo,giro,-.069*bal+.014*respira);
    cabeca.position.set(0,.685,-.021).applyQuaternion(tronco.quaternion).add(tronco.position);
    cabeca.rotation.set(.048+.077*intensidade*sin(ritmo*2+.4),
     giro+.125*sin(.93*t+fase),-.071*bal);
    for(const l of membros){
     const {s,sapato,mao}=l;
     // As passadas alternam a sustentação. A sola fica apoiada durante a outra metade do ciclo.
     const levantar=max(0,s*passo)**2*intensidade;
     const altura=.079+levantar*(dupla?.065:.042);
     sapato.position.set(s*(.129+.036*levantar),altura,.055*s-.093*levantar);
     sapato.rotation.set(.126*levantar,-.094*s,.027*levantar*s);
     uniao.set(s*.092,0,0).applyQuaternion(tronco.quaternion).add(tronco.position);
     dobrar(l.coxa,l.canela,uniao,sapato.position,.424,.418,s*.23,0,-1);
     uniao.set(s*p.ombro,.462,-.004).applyQuaternion(tronco.quaternion).add(tronco.position);
     if(p.central){
      // Palmas dos parceiros frente a frente. Os punhos seguem dois alvos
      // compartilhados no espaço do palco, mesmo com estaturas diferentes.
      const frente=-s*p.lado,peso=-bal*p.lado;
      const lateral=.234*frente+.103*peso+.012*p.lado;
      const h=1.308+frente*(.072+.068*peso)+.052*intensidade*salto;
      const avanco=p.lado*.135+.029*peso;
      mao.position.set(-p.lado*lateral,h,p.lado*avanco-abs(p.x)).divideScalar(p.escala);
      mao.rotation.set(-1.34,0,0);
      dobrar(l.braco,l.antebraco,uniao,mao.position,.298,.247,s*.49,-1,.31);
      continue
     }
     let x,y,z,rx,rz;
     if(gesto==='palmas'){
      const abrir=1-(.5+.5*cos(ritmo*2))**1.6;
      x=.025+.204*abrir;y=.352+.10*intensidade+.037*batucar;z=-.371-.03*intensidade;
      rx=-.36;rz=-s*.13*abrir
     }else if(l.celular){
      x=.19+.038*bal;y=.66+.106*intensidade+.014*respira;z=-.324;
      rx=-.087;rz=.078*sin(t*1.44+fase)
     }else if(gesto==='bracos'&&s===p.lado){
      x=.282+.124*bal;y=.423+intensidade*(.394+.076*braco);z=-.154;
      rx=-.29;rz=-s*.26+.32*bal
     }else if(dupla){
      x=.171+.044*batucar;y=.237+.14*intensidade+.11*bal*s;z=-.364-.06*intensidade;
      rx=-.91;rz=.32*s
     }else{
      x=p.ombro+.092+.044*braco;y=.129+intensidade*(.122+.107*s*batucar);z=-.237-.13*intensidade;
      rx=-.61;rz=-s*.086
     }
     mao.position.set(s*x,y,z).applyQuaternion(tronco.quaternion).add(tronco.position);
     mao.rotation.set(rx,giro,rz);
     dobrar(l.braco,l.antebraco,uniao,mao.position,.298,.247,s*.48,-1,.25)
    }
   }
  }
  atualizar();return {raiz,atualizar}
 }
 return {criar}
})();
