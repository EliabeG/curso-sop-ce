'use strict';
// Arraia 48 · moto aquática da baía de Costa Clara. Linha d'água em Y=0,
// proa em −Z. A onda, a trajetória e a esteira pertencem à cena da corrida.
const arraia48=(()=>{
 const {sin,cos,abs,sqrt,min,max,PI}=Math,tau=PI*2,U=PI/2;
 const V=(...a)=>new T.Vector3(...a),lim=(v,a=0,b=1)=>min(b,max(a,v)),mix=(a,b,k)=>a+(b-a)*k;
 const peixes=[
  [0xff4b24,0xffaa26,0x04deea,'48'],
  [0x008489,0x16dfbc,0xffe146,'07'],
  [0x593299,0xe63c86,0xa3ed44,'32']
 ];
 const gelo=0xfff9ef,carvao=0x212834,borracha=0x0b111b,carbono=0x111c2f,aluminio=0xa5bac6,
  cinza=0x52677b,azul=0x25405a;
 const decalques=new Map(),acabamentos=new Map();
 function acabamento(nome,brilho,ref=0){
  if(!acabamentos.has(nome)){
   const p={vertexColors:true,shininess:brilho,specular:brilho>50?0x808896:0x333846};
   if(ref&&typeof envMap!=='undefined')Object.assign(p,{envMap,reflectivity:ref,combine:T.MixOperation});
   const m=new T.MeshPhongMaterial(p);m.name=nome;acabamentos.set(nome,m)
  }
  return acabamentos.get(nome)
 }
 function estampas(i){
  if(decalques.has(i))return decalques.get(i);
  const [cor,clara,acento,n]=peixes[i],hex=x=>'#'+x.toString(16).padStart(6,'0');
  const pintar=c=>{
   function poligono(t,...v){
    c.fillStyle=t;c.beginPath();c.moveTo(...v[0]);
    for(let j=1;j<v.length;j++)c.lineTo(...v[j]);
    c.closePath();c.fill()
   }
   function nome(s,x,y,h,w,t){
    c.fillStyle=t;c.font='italic 900 '+h+'px Barlow,Arial,sans-serif';
    c.textAlign='center';c.fillText(s,x,y,w)
   }
   c.fillStyle='#0b1724';c.fillRect(0,0,1024,512);
   for(let j=-1;j<37;j++){
    const x=j*32;poligono('#162838',[x,0],[x+18,0],[x-112,172],[x-130,172])
   }
   poligono(hex(cor),[0,0],[212,0],[78,170],[0,170]);
   poligono(hex(clara),[0,0],[135,0],[0,163]);
   poligono(hex(acento),[228,0],[258,0],[123,170],[93,170]);
   poligono(hex(cor),[781,0],[1024,0],[1024,171],[646,171]);
   nome('ARRAIA',446,133,156,493,'#fff9ef');nome(n,860,139,175,193,'#fff9ef');
   // Número dorsal y=192..510, emblema da tampa traseira y=200..344.
   poligono(hex(cor),[0,192],[126,192],[0,321]);
   poligono(hex(clara),[198,512],[338,350],[338,512]);
   nome(n,167,417,241,279,'#fff9ef');nome('COSTA CLARA',159,470,42,248,hex(acento));
   nome('ARRAIA',689,319,151,577,'#fff9ef');
   for(let j=0;j<6;j++){
    c.fillStyle=j<4?hex(acento):hex(cor);c.fillRect(408+92*j,368,76,16)
   }
   nome('P I L O T O',698,478,65,457,'#fff9ef')
  };
  let map;
  if(typeof texture==='function')map=texture(1024,512,pintar);
  else if(typeof document!=='undefined'){
   const a=document.createElement('canvas');a.width=1024;a.height=512;pintar(a.getContext('2d'));
   map=new T.CanvasTexture(a);map.colorSpace=T.SRGBColorSpace
  }
  const m=new T.MeshPhongMaterial({map:map||null,shininess:32,specular:0x333c4a});
  m.name='Grafismos '+n;decalques.set(i,m);return m
 }
 function criar(indice=0){
  const i=peixes[indice]?indice:0,[cor,clara,acento,num]=peixes[i],perto=i===0;
  const verniz=acabamento('Gelcoat',100,.09),fosco=acabamento('Neoprene',22),
   lente=acabamento('Viseira',128,.55),logo=estampas(i);
  const lanterna=new T.MeshBasicMaterial({vertexColors:true}),pulso=new T.MeshBasicMaterial({vertexColors:true});
  lanterna.name='Luzes de navegação';pulso.name='Indicador de arrancada';
  function grupo(p,n){
   const g=new T.Group();g.name=n;if(p)p.add(g);return g
  }
  const raiz=grupo(null,'Arraia '+num),casco=grupo(raiz,'Casco'),direcao=grupo(raiz,'Guidão'),
   bico=grupo(raiz,'Bocal'),bacia=grupo(raiz,'Quadril'),colete=grupo(raiz,'Colete'),cabeca=grupo(raiz,'Capacete');
  // Consolidar em um lote por acabamento de cada corpo rígido.
  const lotes=new Map(),mat=new T.Matrix4(),normal=new T.Matrix3(),es=V(),aux=V(),rgb=new T.Color(),
    q=new T.Quaternion(),eul=new T.Euler(),caixa=new T.BoxGeometry(),esfera=new T.SphereGeometry(1,perto?11:8,perto?8:5),
    cilindro=new T.CylinderGeometry(1,1,1,perto?11:7),up=V(0,1,0);
  function juntar(p,m,c,g,x=0,y=0,z=0,l=1,h=1,d=1,rx=0,ry=0,rz=0){
   if(!lotes.has(p))lotes.set(p,new Map());
   const lote=lotes.get(p);
   if(!lote.has(m))lote.set(m,{xyz:[],n:[],cor:[],i:[],uv:[]});
   const b=lote.get(m),a=g.attributes,o=b.xyz.length/3;
   if(rx!==null)q.setFromEuler(eul.set(rx,ry,rz,'YXZ'));
   mat.compose(aux.set(x,y,z),q,es.set(l,h,d));normal.getNormalMatrix(mat);rgb.setHex(c);
   for(let j=0;j<a.position.count;j++){
    aux.fromBufferAttribute(a.position,j).applyMatrix4(mat);b.xyz.push(aux.x,aux.y,aux.z);
    aux.fromBufferAttribute(a.normal,j).applyNormalMatrix(normal);b.n.push(aux.x,aux.y,aux.z);
    if(m.vertexColors)b.cor.push(rgb.r,rgb.g,rgb.b);
    if(m.map)b.uv.push(a.uv.getX(j),a.uv.getY(j))
   }
   for(const ix of g.index.array)b.i.push(o+ix)
  }
  function concluir(){
   for(const [p,lista] of lotes)for(const [m,b] of lista){
    const g=new T.BufferGeometry();
    g.setAttribute('position',new T.Float32BufferAttribute(b.xyz,3));
    g.setAttribute('normal',new T.Float32BufferAttribute(b.n,3));
    if(b.cor.length)g.setAttribute('color',new T.Float32BufferAttribute(b.cor,3));
    if(b.uv.length)g.setAttribute('uv',new T.Float32BufferAttribute(b.uv,2));
    g.setIndex(b.i);g.computeBoundingSphere();
    const a=new T.Mesh(g,m);a.name=p.name+' · '+m.name;
    a.castShadow=perto&&!m.isMeshBasicMaterial&&!m.map;a.receiveShadow=!m.isMeshBasicMaterial;p.add(a)
   }
   lotes.clear()
  }
  const bloco=(p,m,k,...a)=>juntar(p,m,k,caixa,...a),oval=(p,m,k,...a)=>juntar(p,m,k,esfera,...a);
  const porca=new T.CylinderGeometry(1,1,1,6),dedo=new T.SphereGeometry(1,6,5);
  const pino=(p,m,k,x,y,z,r,h,rx=0,rz=0)=>juntar(p,m,k,r<.017?porca:cilindro,x,y,z,r,h,r,rx,0,rz);
  function tubo(p,m,k,pt,r){
   const a=V(...pt[0]),b=V(...pt[1]);
   if(pt.length===2){
    const v=b.clone().sub(a),h=v.length();q.setFromUnitVectors(up,v.normalize());a.lerp(b,.5);
    juntar(p,m,k,cilindro,a.x,a.y,a.z,r,h,r,null)
   }else{
    const curva=new T.CatmullRomCurve3(pt.map(t=>V(...t)));
    const n=r<=.014?4:perto?7:5,tramos=(perto?3:2)*(pt.length-1);
    const g=new T.TubeGeometry(curva,tramos,r,n,false),fim=tramos*(n+1),ix=Array.from(g.index.array);
    for(let j=1;j<n-1;j++)ix.push(0,j,j+1,fim,fim+j+1,fim+j);
    g.setIndex(ix);juntar(p,m,k,g)
   }
  }
  function trama(p,m,k,w,h,pos,inverte=false,foto){
   const a=[],idx=[],uv=[];
   for(let j=0;j<=h;j++)for(let t=0;t<=w;t++){
    const u=t/w,v=j/h;a.push(...pos(u,v,t,j));
    if(foto)uv.push((foto[0]+u*foto[2])/1024,1-(foto[1]+(1-v)*foto[3])/512);
    if(j<h&&t<w){
     const r=j*(w+1)+t,s=r+w+1;
     if(inverte)idx.push(r,s,r+1,s,s+1,r+1);else idx.push(r,r+1,s,s,r+1,s+1)
    }
   }
   const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(a,3));
   if(foto)g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));
   g.setIndex(idx);g.computeVertexNormals();juntar(p,m,k,g)
  }
  // Seções transversais da quilha ao eixo superior. Uma aresta viva
  // separa as tiras de cores ou materiais diferentes.
  function longitudinal(estacoes,perfil,cores){
   for(const s of [-1,1]){
    const cortes=estacoes.map(e=>perfil(...e).map(([x,y])=>[s*x,y,e[0]]));
    let j=0;
    while(j<cores.length){
     let fim=j+1;while(fim<cores.length&&cores[fim]===cores[j])fim++;
     const [m,k]=cores[j];
     trama(casco,m,k,fim-j,cortes.length-1,(u,v,a,b)=>cortes[b][j+a],s<0);j=fim
    }
    for(const extremo of [0,cortes.length-1]){
     const sec=cortes[extremo],cy=(sec[0][1]+sec.at(-1)[1])*.5;
     for(let j=0;j<cores.length;j++){
      const [m,k]=cores[j],g=new T.BufferGeometry(),a=[0,cy,sec[0][2],...sec[j],...sec[j+1]];
      g.setAttribute('position',new T.Float32BufferAttribute(a,3));
      g.setIndex((extremo?1:-1)*s>0?[0,1,2]:[0,2,1]);g.computeVertexNormals();juntar(casco,m,k,g)
     }
    }
   }
  }
  const negro=[fosco,borracha],chumbo=[fosco,carvao],preto=[verniz,carbono],
   vivo=[verniz,cor],branco=[verniz,gelo],extra=[verniz,clara],mar=[verniz,acento];
  // Fundo em V com duas quinas e cinta de atracação.
  const fundo=[[-1.675,.027,.353,.37,.432],[-1.633,.159,.239,.337,.429],
   [-1.54,.297,.101,.303,.406],[-1.4,.421,-.056,.282,.376],
   [-1.17,.519,-.15,.22,.333],[-.8,.593,-.214,.15,.287],[-.47,.617,-.238,.107,.239],
   [-.26,.620,-.248,.083,.208],[.007,.614,-.251,.082,.183],[.34,.592,-.249,.083,.165],
   [.76,.563,-.232,.083,.162],[1.16,.548,-.2,.092,.164],[1.48,.523,-.158,.095,.168],
   [1.555,.485,-.126,.103,.172],[1.61,.409,.044,.116,.174]];
  longitudinal(fundo,(z,w,k,a,t)=>[
   [0,k],[w*.4,mix(k,a,.34)],[w*.52,mix(k,a,.43)],[w*.59,mix(k,a,.42)],[w*.65,mix(k,a,.55)],
   [w*.81,mix(k,a,.8)],[w*.91,a],[w*.957,mix(a,t,.3)],[w,mix(a,t,.42)],[w,mix(a,t,.72)],
   [w*.969,mix(a,t,.81)],[w*.94,t],[w*.77,t+.007],[0,t+.006]],
   [preto,preto,negro,preto,preto,preto,vivo,negro,chumbo,negro,branco,branco,chumbo]);
  // Carenagem de proa, entradas do motor e costado.
  const proa=[[-1.642,.106,.382,.45],[-1.57,.267,.353,.501],[-1.36,.415,.313,.581],
   [-1.16,.513,.291,.636],[-.89,.552,.239,.711],[-.665,.548,.203,.727],[-.528,.497,.187,.702],
   [-.43,.372,.17,.641],[-.345,.231,.169,.534],[-.264,.161,.167,.477]];
  // O encontro da proa e do verdugo segue o mesmo perfil do fundo em V.
  // Os filetes usam as seções do molde, sem sulcos ou sobras na junção.
  function corte(lista,z){
   let i=1;while(i<lista.length-1&&lista[i][0]<z)i++;
   const a=lista[i-1],b=lista[i];
   return a.map((x,j)=>mix(x,b[j],lim((z-a[0])/(b[0]-a[0]))))
  }
  for(const q of proa){
   const f=corte(fundo,q[0]);
   q[1]=min(q[1],f[1]*.889);q[2]=f[4]-.031
  }
  longitudinal(proa,(z,w,k,t)=>[[0,k],[w*.73,k],[w,k+.023],[w*.935,mix(k,t,.4)],[w*.77,mix(k,t,.65)],
   [w*.755,mix(k,t,.675)],[w*.63,mix(k,t,.76)],[w*.58,mix(k,t,.742)],
   [w*.49,mix(k,t,.885)],[w*.36,mix(k,t,.967)],[w*.27,mix(k,t,.99)],[0,t]],
   [chumbo,branco,vivo,vivo,extra,branco,negro,preto,vivo,vivo,preto]);
  // Distância do centro em função da altura do grafismo. Espelhar só a
  // superfície, preservando o sentido de leitura dos dois decalques.
  for(const s of [-1,1]){
   trama(casco,logo,gelo,4,2,(u,v,j)=>{
    const [z,w,k,t]=proa[s>0?6-j:2+j],h=mix(.16,.64,v);
    const e=h<.4?mix(1,.935,(h-.023/(t-k))/(.4-.023/(t-k))):mix(.935,.77,(h-.4)/.25);
    return [s*(w*e+.005),mix(k,t,h),z]
   },false,[4,4,1016,163]);
   const farol=(u,v,d)=>{
    const z=-1.612+.269*u,[,w,k,t]=corte(proa,z),h=.382+.231*v;
    return [s*(w*(.935-(h-.4)*.66)+d),mix(k,t,h),z]
   };
   trama(casco,verniz,carbono,7,2,(u,v)=>farol(u,v,.009),s>0);
   trama(casco,lanterna,0xd0fdff,7,1,(u,v)=>farol(.04+.898*u,.41+v*.35,.013),s>0);
   trama(casco,verniz,clara,4,1,(u,v,j)=>{
    const [z,w,k,t]=proa[j+1];
    return [s*w*mix(.37,.404,v),mix(k,t,mix(.967,.937,v))+.004,z]
   },s<0);
   for(let j=0;j<4;j++){
    bloco(casco,fosco,borracha,s*(.305+j*.002),.611+j*.005,-.932+j*.064,.09,.028,.039,-.29,-s*.1,-s*.45);
    if(perto)bloco(casco,verniz,aluminio,s*(.309+j*.002),.626+j*.005,-.947+j*.064,.078,.006,.009,-.29,-s*.1,-s*.45)
   }
   // Lingueta da tampa dianteira e conduíte dos faróis.
   bloco(casco,fosco,carbono,s*.079,.592,-1.32,.045,.016,.134,-.269);
   bloco(casco,verniz,aluminio,s*.079,.602,-1.313,.031,.011,.061,-.269);
   bloco(casco,fosco,carvao,s*.079,.607,-1.312,.012,.006,.043,-.269);
   // Piso antiderrapante e quinas de proteção.
   tubo(casco,verniz,cor,[[s*.475,.239,-.54],[s*.547,.228,-.25],[s*.551,.199,.013],[s*.515,.184,.57],[s*.485,.19,1.08]],.031);
   tubo(casco,fosco,borracha,[[s*.505,.223,-.33],[s*.501,.19,.022],[s*.477,.175,.582],[s*.438,.184,1.28]],.024);
   if(perto)for(let j=0;j<15;j++){
    bloco(casco,fosco,cinza,s*.366,.201-.024*lim(j/6),-.135+j*.083,.159,.009,.015,0,s*.27,0)
   }
   // Laterais do assento vistas pela câmera traseira.
   tubo(casco,verniz,cor,[[s*.195,.216,.264],[s*.297,.266,.81],[s*.347,.259,1.22],[s*.328,.179,1.391]],.044);
   tubo(casco,verniz,gelo,[[s*.21,.273,.387],[s*.294,.308,.844],[s*.347,.294,1.194],[s*.335,.252,1.329]],.017);
   tubo(casco,fosco,carbono,[[s*.201,.602,.579],[s*.252,.635,.832],[s*.254,.633,1.053],[s*.201,.567,1.224]],.031);
   tubo(casco,verniz,gelo,[[s*.214,.635,.69],[s*.25,.65,.864],[s*.252,.65,1.028]],.009);
   // Arremate da almofada, nervuras de apoio e grelha lateral do motor.
   const lateral=(u,v,d=0)=>{
    const z=.649+.451*u,w=.288+.047*u;
    return [s*(w*(.921-.043*v)+.013+d),.332+.102*v+.019*u,z]
   };
   trama(casco,fosco,borracha,4,2,(u,v)=>lateral(u,v),s>0);
   for(let k=0;k<6;k++)trama(casco,verniz,k===0?acento:cinza,1,1,
    (u,v)=>lateral(.025+k*.15+u*.052+.082*v,.155+v*.687,.006),s>0);
   if(perto)for(const u of [.018,.966])pino(casco,verniz,aluminio,...lateral(u,.5,.006),.009,.012,0,U);
   tubo(casco,verniz,acento,[[.171*s,.643,.737],[.19*s,.653,1.02],[.155*s,.609,1.163]],.006)
  }
  const sela=[[-.41,.165,.154,.617],[-.322,.18,.145,.573],[-.13,.162,.138,.553],
   [.055,.175,.137,.548],[.289,.215,.135,.55],[.487,.26,.134,.585],[.613,.281,.137,.639],
   [.763,.304,.143,.654],[1.044,.336,.149,.663],[1.18,.315,.159,.626],[1.338,.263,.162,.498],[1.406,.207,.167,.387]];
  longitudinal(sela,(z,w,k,t)=>[[0,k],[w*.98,k],[w,mix(k,t,.24)],[w*.94,mix(k,t,.36)],
   [w*.877,mix(k,t,.59)],[w*.814,mix(k,t,.674)],[w*.76,mix(k,t,.69)],[w*.677,t-.056],
   [w*.592,t-.019],[w*.495,t-.006],[0,t]],
   [negro,negro,vivo,branco,preto,mar,chumbo,negro,chumbo,chumbo]);
  // Cobertura do painel, suporte do guidão e retrovisores.
  longitudinal([[-1.09,.049,.591,.672],[-.917,.216,.598,.783],[-.721,.265,.611,.879],[-.604,.237,.605,.87],[-.511,.134,.584,.746]],
   (z,w,k,t)=>[[0,k],[w,k],[w*.986,mix(k,t,.48)],[w*.945,mix(k,t,.59)],[w*.862,mix(k,t,.8)],[w*.616,t],[0,t+.022]],
   [chumbo,preto,vivo,preto,preto,preto]);
  bloco(casco,fosco,borracha,0,.776,-.556,.27,.128,.056,-.661);
  bloco(casco,lanterna,0x53eae4,0,.782,-.536,.183,.078,.028,-.66);
  bloco(casco,fosco,carvao,0,.801,-.513,.155,.052,.013,-.661);
  for(let j=0;j<5;j++)bloco(casco,lanterna,j===4?acento:0x4aedef,-.055+.027*j,.805,-.508,.017,.015+j*.004,.008,-.66);
  for(let j=0;j<4;j++){
   const h=.862-j*.027;
   bloco(casco,fosco,borracha,0,h,-.788-j*.051,.192-j*.027,.026,.028,-.525);
   if(perto)bloco(casco,verniz,cinza,0,h+.011,-.801-j*.051,.188-j*.027,.01,.009,-.525)
  }
  for(const s of [-1,1]){
   tubo(casco,fosco,carbono,[[s*.305,.568,-.798],[s*.361,.646,-.768],[s*.414,.694,-.73]],.036);
   oval(casco,verniz,cor,s*.446,.718,-.727,.126,.067,.052,-.23,s*.21,-s*.1);
   oval(casco,verniz,carbono,s*.444,.722,-.709,.122,.063,.044,-.23,s*.21,-s*.1);
   oval(casco,lente,azul,s*.444,.725,-.695,.107,.049,.031,-.23,s*.21,-s*.1)
   bloco(casco,lanterna,0xffca49,s*.449,.715,-.778,.123,.011,.007,-.23,s*.21,-s*.1);
   // Recorte lateral do corta-vento. O friso termina sob os espelhos.
   tubo(casco,verniz,aluminio,[[s*.118,.782,-.927],[s*.168,.879,-.721],[s*.144,.873,-.604],[s*.102,.763,-.515]],.007)
  }
  // Popa. Escada retrátil, descanso, bocais e sinalização.
  bloco(casco,fosco,carbono,0,.171,1.487,.837,.034,.226);
  for(let a=0;a<(perto?5:2);a++)bloco(casco,fosco,cinza,0,.189,1.403+a*.041,.807,.008,.012);
  tubo(casco,verniz,aluminio,[[-.246,.079,1.568],[-.196,.059,1.617],[.196,.059,1.617],[.246,.079,1.568]],.021);
  pino(casco,fosco,borracha,0,.059,1.642,.033,.293,0,U);
  bloco(casco,verniz,carbono,0,.302,1.402,.413,.19,.06,-.01);
  trama(casco,logo,gelo,1,1,(u,v)=>[mix(-.16,.16,u),mix(.268,.338,v),1.435],false,[370,206,636,138]);
  for(const s of [-1,1]){
   tubo(casco,fosco,borracha,[[s*.047,.391,1.426],[s*.19,.393,1.428],[s*.308,.355,1.286],[s*.308,.336,1.188]],.037);
   tubo(casco,lanterna,0xff3322,[[s*.052,.395,1.461],[s*.202,.394,1.462],[s*.31,.357,1.316]],.014);
   tubo(casco,pulso,0x3dfaff,[[s*.032,.232,1.433],[s*.182,.23,1.435],[s*.263,.258,1.353]],.011);
   tubo(casco,verniz,aluminio,[[s*.25,.42,1.174],[s*.274,.54,1.127],[s*.282,.568,1.037]],.018);
   bloco(casco,fosco,borracha,s*.21,.203,1.545,.123,.034,.091);
   bloco(casco,verniz,aluminio,s*.21,.222,1.546,.071,.014,.081);
   if(perto)pino(casco,verniz,carbono,s*.21,.232,1.541,.014,.008);
   if(perto)for(let a=0;a<3;a++)pino(casco,verniz,aluminio,s*.368,.191,1.414+a*.08,.008,.017)
  }
  bico.position.set(0,.004,1.492);
  pino(bico,fosco,cinza,0,0,.067,.119,.167,U);
  pino(bico,fosco,borracha,0,0,.137,.092,.035,U);
  pino(bico,pulso,0x45f2ff,0,0,.155,.07,.005,U);
  if(perto)for(let j=0;j<7;j++)bloco(bico,fosco,carvao,0,0,.164,.161,.006,.01,0,0,j*tau/14);
  // O centro de cada luva integra o lote que gira com o guidão.
  direcao.position.set(0,.91,-.527);
  const maos=[],pernas=[];
  pino(direcao,fosco,borracha,0,-.081,0,.056,.222,-.26);
  bloco(direcao,verniz,cor,0,.013,0,.217,.081,.092,.31);
  bloco(direcao,verniz,carbono,0,.022,.034,.157,.066,.066,.31);
  for(const s of [-1,1]){
   tubo(direcao,fosco,carvao,[[0,0,0],[s*.141,.013,.026],[s*.226,.038,.059],[s*.405,.04,.09]],.021);
   pino(direcao,fosco,borracha,s*.326,.042,.083,.029,.158,0,U);
   pino(direcao,verniz,acento,s*.395,.042,.083,.031,.026,0,U);
   pino(direcao,verniz,cor,s*.254,.042,.083,.049,.045,0,U);
   oval(direcao,fosco,borracha,s*.326,.042,.077,.058,.047,.053);
   oval(direcao,fosco,clara,s*.326,.067,.066,.047,.029,.044);
   oval(direcao,fosco,carvao,s*.288,.018,.1,.026,.024,.047);
   if(perto)for(let j=0;j<4;j++)juntar(direcao,fosco,carbono,dedo,s*(.293+j*.022),.044,.039,.011,.034,.023);
   bloco(direcao,verniz,aluminio,s*.251,.038,.013,.022,.024,.083);
   bloco(direcao,verniz,carbono,s*.321,.029,-.017,.154,.014,.018,0,-s*.118);
   tubo(direcao,fosco,borracha,[[s*.214,.037,.055],[s*.148,-.019,.022],[s*.055,-.103,.044]],.009);
   if(perto){
    pino(direcao,verniz,aluminio,s*.254,.093,.083,.009,.008);
    pino(direcao,verniz,carbono,s*.394,.042,.083,.012,.031,0,U)
   }
   maos.push(V(s*.322,.043,.113))
  }
  // Corpos articulados. Os perfis das peças de roupa são elipses por altura.
  function perfil(p,m,k,r,seg=perto?22:12){
   const ponto=(angulo,h,afasta=0)=>{
    let j=1;while(j<r.length-1&&r[j][0]<h)j++;
    const a=r[j-1],b=r[j],t=lim((h-a[0])/(b[0]-a[0]));
    return [(mix(a[1],b[1],t)+afasta)*sin(angulo),h,
     mix(a[3]||0,b[3]||0,t)-(mix(a[2],b[2],t)+afasta)*cos(angulo)]
   };
   trama(p,m,k,seg,r.length-1,(u,v,j,b)=>ponto(tau*u,r[b][0]),true);
   return ponto
  }
  function faixa(p,m,k,f,a,b,h0,h1,r=.003,n=perto?14:8,g=perto?6:4,ret){
   const ang=(t,v)=>typeof t==='function'?t(v):t;
   trama(p,m,k,n,g,(u,v)=>f(mix(ang(a,v),ang(b,v),u),mix(h0,h1,v),r),true,ret)
  }
  // As almofadas laterais da cintura acomodam a passagem da perna.
  oval(bacia,fosco,carbono,0,-.008,.012,.18,.125,.145);
  oval(bacia,fosco,carvao,0,.035,0,.165,.102,.139);
  const blusa=perfil(colete,fosco,carvao,[[-.054,.106,.091,0],[-.021,.153,.11],
   [.075,.169,.119],[.116,.145,.109],[.174,.14,.11],[.271,.16,.124],
   [.354,.19,.131],[.414,.192,.115],[.468,.17,.104],[.504,.12,.084],[.53,.073,.065]]);
  const faixaB=perfil(colete,fosco,cor,[[.099,.142,.116],[.106,.17,.138],[.174,.161,.133],
   [.251,.175,.149],[.36,.204,.15,-.01],[.407,.202,.144,-.009],[.477,.166,.111],[.5,.115,.096],[.514,.09,.084]]);
  faixa(colete,fosco,borracha,faixaB,0,tau,.13,.18,.003,perto?24:14,2);
  faixa(colete,fosco,carbono,faixaB,0,tau,.226,.25,.003,perto?24:14,2);
  faixa(colete,fosco,cinza,blusa,0,tau,.044,.07,.003,perto?24:14,2);
  faixa(colete,fosco,carbono,faixaB,-.098,.098,.1,.501,.006,2,12);
  // Colete acolchoado, tiras, fechos e número de competição.
  for(const s of [-1,1]){
   const a=v=>s*(.46+.26*v),b=v=>a(v)+.14;
   faixa(colete,fosco,borracha,faixaB,a,b,.116,.46,.007,3);
   faixa(colete,fosco,gelo,faixaB,v=>a(v)+.02,v=>b(v)-.02,.28,.449,.009,3);
   faixa(colete,fosco,gelo,faixaB,v=>PI+s*(.703+.247*v)-.11,v=>PI+s*(.703+.247*v)+.11,.254,.46,.006,4);
   faixa(colete,fosco,carbono,faixaB,v=>s*(1.24-.212*v)-.185,v=>s*(1.24-.212*v)+.185,.145,.4,.007,3);
   if(perto){
    for(let j=0;j<4;j++)faixa(colete,fosco,clara,faixaB,s*1.79-.25,s*1.79+.25,.272+j*.031,.287+j*.031,.006,4,2);
    bloco(colete,fosco,cinza,s*.086,.154,-.123,.037,.053,.033,0,-s*.49)
   }
  }
  faixa(colete,logo,gelo,faixaB,PI-.678,PI+.678,.201,.432,.011,perto?11:6,7,[332,198,-327,307]);
  faixa(colete,fosco,acento,faixaB,PI-.8,PI+.8,.446,.463,.005,10,2);
  pino(colete,fosco,borracha,0,.542,-.008,.069,.148,-.096);
  // Casco de proteção com defletor traseiro e viseira envolvente.
  const cascoH=perfil(cabeca,verniz,gelo,[[-.136,.012,.023,-.067],[-.121,.096,.127,-.029],
   [-.085,.123,.154,-.02],[-.042,.133,.162,-.006],[.031,.139,.164,.003],
   [.071,.131,.149,.007],[.107,.115,.133,.009],[.135,.085,.098,.016],
   [.15,.052,.064,.017],[.16,.001,.001,.012]],perto?28:17);
  faixa(cabeca,verniz,carbono,cascoH,0,tau,-.126,-.105,.003,perto?28:17,3);
  faixa(cabeca,verniz,cor,cascoH,1.22,tau-1.22,-.068,.065,.005,perto?21:13,perto?7:5);
  faixa(cabeca,verniz,clara,cascoH,1.18,tau-1.18,-.042,-.027,.009,perto?19:13,2);
  faixa(cabeca,verniz,carbono,cascoH,PI-.25,PI+.25,-.072,.142,.009,6,11);
  faixa(cabeca,verniz,acento,cascoH,PI-.09,PI+.09,-.070,.139,.012,3,10);
  faixa(cabeca,verniz,carbono,cascoH,-1.501,1.501,-.058,.068,.006,perto?26:15,5);
  faixa(cabeca,lente,0x014f70,cascoH,-1.296,1.296,-.044,.056,.013,perto?24:15,6);
  faixa(cabeca,verniz,acento,cascoH,-.89,.89,.067,.079,.004,perto?16:10,2);
  faixa(cabeca,verniz,cor,cascoH,-.272,.272,.08,.15,.004,5,7);
  faixa(cabeca,verniz,carbono,cascoH,-.43,.43,-.1,-.064,.005,8,3);
  for(const s of [-1,1]){
   pino(cabeca,verniz,borracha,s*.139,.008,-.019,.029,.014,0,U);
   pino(cabeca,verniz,aluminio,s*.147,.008,-.019,.014,.004,0,U);
   if(perto)for(let j=0;j<3;j++){
    faixa(cabeca,verniz,carbono,cascoH,PI+s*.68-.21,PI+s*.68+.21,-.007+.022*j,.002+.022*j,.01,4,1);
    faixa(cabeca,verniz,carbono,cascoH,s*(.624+.212*j)-.065,s*(.624+.212*j)+.065,.08,.11,.004,3,2)
   }
  }
  oval(cabeca,verniz,carbono,0,.073,.136,.108,.016,.052,.118);
  oval(cabeca,verniz,cor,0,.078,.14,.102,.012,.052,.118);
  // O eixo local +Y de cada segmento vai da articulação proximal à distal.
  const braco=.298,antebraco=.275,coxa=.419,perna=.411;
  for(const s of [-1,1]){
   const a=grupo(raiz,'Braço '+s),b=grupo(raiz,'Antebraço '+s),
    c=grupo(raiz,'Coxa '+s),d=grupo(raiz,'Perna '+s);
   const manga=perfil(a,fosco,carbono,[[-.066,.005,.005],[-.045,.061,.062],[.002,.077,.079],
    [.068,.066,.063],[.138,.055,.063],[.216,.05,.057],[.26,.046,.046],[braco,.039,.038]],perto?15:10);
   faixa(a,fosco,cor,manga,0,tau,-.042,.074,.003,perto?16:10,5);
   faixa(a,fosco,gelo,manga,0,tau,.074,.115,.002,perto?16:10,3);
   if(perto)faixa(a,fosco,acento,manga,0,tau,.127,.139,.002,16,2);
   const punho=perfil(b,fosco,carvao,[[0,.043,.043],[.065,.048,.055],[.152,.043,.041],
    [.206,.034,.034],[.226,.03,.031],[antebraco+.017,.03,.032]],perto?14:9);
   oval(b,fosco,carbono,0,0,0,.047,.048,.05);
   faixa(b,fosco,clara,punho,0,tau,.184,.212,.002,perto?14:9,2);
   faixa(b,fosco,borracha,punho,0,tau,.221,antebraco,.005,perto?14:9,2);
   const short=perfil(c,fosco,carbono,[[0,.093,.099],[.061,.098,.106],[.144,.084,.094],
    [.259,.065,.081],[.34,.058,.066],[coxa,.055,.055]],perto?16:10);
   faixa(c,fosco,cinza,short,1.57*s-.37,1.57*s+.37,.045,.369,.002,5,7);
   faixa(c,fosco,acento,short,1.57*s-.166,1.57*s+.018,.048,.312,.004,4,6);
   oval(c,fosco,carbono,0,.018,0,.092,.094,.098);
   const calca=perfil(d,fosco,carvao,[[0,.054,.057],[.057,.053,.056],[.143,.052,.063],
    [.251,.042,.046],[.329,.033,.041],[perna+.009,.034,.042]],perto?16:10);
   oval(d,fosco,carbono,0,0,0,.061,.068,.069);
   faixa(d,fosco,cor,calca,0,tau,.263,.299,.002,perto?16:10,2);
   faixa(d,fosco,borracha,calca,0,tau,.312,.411,.005,perto?16:10,3);
   const x=s*.329;
   oval(casco,fosco,borracha,x,.227,.153,.064,.044,.146,.049);
   oval(casco,fosco,carbono,x,.265,.218,.056,.077,.076);
   bloco(casco,fosco,cinza,x,.216,.15,.113,.019,.226);
   bloco(casco,fosco,clara,x,.255,.091,.098,.01,.035,.081);
   pernas.push({s,a,b,c,d,pe:V(x,.272,.218)})
  }
  concluir();
  if(typeof aeromar56!=='undefined')aeromar56.acabamento(raiz,1,.58,'arraia',{casco,bico});
  // Cinemática de duas barras por membro. Os pés e as mãos são os alvos,
  // sem alongamento das coxas, braços ou antebraços. A interseção das duas
  // esferas determina o raio permitido ao cotovelo ou joelho.
  const diretriz=V(),polo=V(),junta=V(),x=V(),y=V(),z=V(),base=new T.Matrix4();
  const ombro=V(),quadril=V(),alvo=V();
  function orientar(no,a,b){
   y.subVectors(b,a).normalize();
   z.set(0,0,-1);x.crossVectors(y,z);
   if(x.lengthSq()<.00001)x.set(1,0,0);
   x.normalize();z.crossVectors(x,y);
   no.position.copy(a);no.quaternion.setFromRotationMatrix(base.makeBasis(x,y,z))
  }
  function resolver(a,b,A,B,L,M){
   diretriz.subVectors(b,a);
   const d=diretriz.length(),h=(d*d+L*L-M*M)/(2*d),raio=sqrt(max(0,L*L-h*h));
   diretriz.multiplyScalar(1/d);
   polo.addScaledVector(diretriz,-diretriz.dot(polo)).normalize();
   junta.copy(a).addScaledVector(diretriz,h).addScaledVector(polo,raio);
   orientar(A,a,junta);orientar(B,junta,b)
  }
  let impulso=0,rapida=0,antes;
  function animar(dt,tempo,velocidade,leme,salto,boost,noite){
   const v=lim(abs(velocidade)/28),l=lim(leme,-1,1),ar=lim(salto),turbo=lim(+boost||0),t=tempo+i*1.43;
   // Resposta curta à aceleração seguida de retorno à postura de cruzeiro.
   if(dt>0){
    const k=1-Math.exp(-dt*8),dv=antes!=null?lim((v-antes)/dt,-1,1):0;
    impulso+=(dv-impulso)*k;rapida+=(turbo-rapida)*k
   }else{impulso=0;rapida=turbo}
   antes=v;
   if(verniz.envMap&&typeof envNoite!=='undefined'){
    verniz.envMap=lente.envMap=noite?envNoite:envMap
   }
   pulso.color.setScalar(.084+(noite?.33:.13)+rapida*(1.3+.22*sin(t*29)));
   lanterna.color.setScalar(noite?1.46:.79);
   direcao.rotation.y=-.243*l;
   bico.rotation.y=-.321*l;
   const afundo=.006*sin(t*2.91)+v*(.008*sin(t*11)+.004*sin(t*18));
   const tronco=.453+.187*v+.077*ar+.056*rapida+.047*impulso;
   bacia.position.set(.046*l,.671+.041*v+.097*ar+afundo,.154+.035*v-.024*ar);
   bacia.rotation.set(-.12*ar,-.08*l,-.045*l,'YXZ');
   colete.position.copy(bacia.position);
   colete.rotation.set(-tronco,-.18*l,-.125*l,'YXZ');
   cabeca.position.set(0,.674,-.009).applyQuaternion(colete.quaternion).add(colete.position);
   cabeca.rotation.set(-.074-.062*v-.05*ar+.016*sin(t*3.37),-.333*l+.014*sin(t*1.12),-.094*l,'YXZ');
   for(let j=0;j<2;j++){
    const {s,a,b,c,d,pe}=pernas[j];
    ombro.set(s*.185,.416,0).applyQuaternion(colete.quaternion).add(colete.position);
    alvo.copy(maos[j]).applyQuaternion(direcao.quaternion).add(direcao.position);
    polo.set(s*.651,-1,.4);
    resolver(ombro,alvo,a,b,braco,antebraco);
    quadril.set(s*.117,-.013,.003).applyQuaternion(bacia.quaternion).add(bacia.position);
    polo.set(s*.238,0,-1);
    resolver(quadril,pe,c,d,coxa,perna)
   }
  }
  animar(0,0,0,0,0,false,false);
  return {raiz,animar}
 }
 return {criar}
})();
