'use strict';
// Arquivo da Orla. O relógio, as cores e a cenografia são independentes dos ensaios E1.
const estacaoOrla=(()=>{
 function criar(){
  const cena=new T.Scene();
  cena.name='Arquivo da Orla · central de água gelada';
  cena.background=new T.Color(0xf5cbaa);
  let chave=18273145;
  const rnd=()=>((chave=(Math.imul(chave,1664525)+1013904223)>>>0)>>>8)/16777216;
  const leve=typeof eco!=='undefined'&&eco,calmo=typeof matchMedia==='function'&&matchMedia('(prefers-reduced-motion: reduce)').matches;
  const {cos,sin,abs,sqrt}=Math,volta=Math.PI*2,q=Math.PI/2;
  const v=(x=0,y=0,z=0)=>new T.Vector3(x,y,z);
  const azul=0x19333f,ferro=0x344f58,escuro=0x14212a,zinco=0x899598,bronze=0xb47842,
   ocre=0xd3994a,latão=0xe5bb78,areia=0xd8c8a8,gesso=0xe6d9be,ipe=0x75402a,imbuia=0x412726;
  const caixas=[-5.7,0,5.7],vitrines=[-4.8,-1.6,1.6,4.8];
  const criarMapa=(w,h,fn)=>{
   const el=document.createElement('canvas');el.width=w;el.height=h;
   const c=el.getContext('2d');fn(c,w,h);
   const tx=new T.CanvasTexture(el);tx.colorSpace=T.SRGBColorSpace;
   tx.anisotropy=leve?2:4;return tx;
  };
  function faixa(c,w,h,a,b){
   const g=c.createLinearGradient(0,0,0,h);g.addColorStop(0,a);g.addColorStop(1,b);
   c.fillStyle=g;c.fillRect(0,0,w,h);
  }
  function ret(c,t,x,y,w,h){c.fillStyle=t;c.fillRect(x,y,w,h)}
  function vinheta(c,x,y,w,h,t){
   c.save();c.translate(x,y);c.scale(w,h);
   const g=c.createRadialGradient(0,0,.016,0,0,1);
   g.addColorStop(0,t);g.addColorStop(1,'transparent');c.fillStyle=g;c.fillRect(-1,-1,2,2);c.restore();
  }
  function grao(c,w,h,n){
   for(let i=0;i<n;i++)ret(c,rnd()<.53?'#fff9dd1e':'#060e181e',rnd()*w,rnd()*h,rnd()*2.4+.2,.6+rnd());
  }
  // O Three prepara uma PMREM deste panorama sintético para metais das três unidades.
  const entorno=criarMapa(512,256,(c,w,h)=>{
   faixa(c,w,h,'#627681','#252932');ret(c,'#37454e',0,141,512,115);
   ret(c,'#474b4c',0,51,512,98);
   for(let i=0;i<4;i++){
    ret(c,'#ffefd3',201+i*29,81,26,55);ret(c,'#ffd095',201+i*29,122,26,13);
    ret(c,'#b1f1ff',100+i*35,49,24,6);ret(c,'#e1c3a1',i*15,88,13,42);
   }
   for(let i=0;i<8;i++)ret(c,'#eafbff',i*68,19,42,9);
   vinheta(c,260,115,83,58,'#fff4c2');
  });
  entorno.mapping=T.EquirectangularReflectionMapping;cena.environment=entorno;
  const sol=new T.DirectionalLight(0xffd29b,2.58);
  sol.position.set(19,10.4,8.8);sol.target.position.set(0,1,0);sol.castShadow=!leve;
  sol.shadow.mapSize.set(1536,1536);sol.shadow.normalBias=.018;sol.shadow.bias=-.00023;
  Object.assign(sol.shadow.camera,{left:-11.7,right:11.7,top:8,bottom:-7,near:2,far:43});
  sol.shadow.camera.updateProjectionMatrix();
  const ceu=new T.HemisphereLight(0xd4ebff,0xb8967e,1.03);
  const frente=new T.DirectionalLight(0xc8e6ff,1.07);frente.position.set(-3,6,7);
  const acervo=new T.PointLight(0xffca82,3.5,9);acervo.position.set(-11.5,3,1.6);
  cena.add(sol,sol.target,ceu,frente,acervo);
  // Os componentes estáticos compartilham vértices já transformados e cores por lote.
  // Não há criação de malhas, materiais ou vetores a cada quadro.
  const lotes=[],cubo=new T.BoxGeometry(),tubo=new T.CylinderGeometry(.5,.5,1,12),plano=new T.PlaneGeometry();
  const bola=new T.SphereGeometry(.5,12,7),aro=new T.TorusGeometry(1,.034,6,32);
  const malha=(g,m,pai=cena)=>{
   const o=new T.Mesh(g,m);pai.add(o);return o;
  };
  function lote(nome,mat,sombra=false,pai=cena){
   const b={nome,mat,sombra,pai,p:[],n:[],c:[],i:[]};lotes.push(b);return b;
  }
  const matriz=new T.Matrix4(),escala=v(),centro=v(),giro=new T.Quaternion(),eul=new T.Euler();
  const normal=new T.Matrix3(),tmp=v(),cor=new T.Color(),y=v(0,1,0);
  function peca(b,g,tom,x,h,z,l,a,p,rx=0,ry=0,rz=0){
   if(rx?.isQuaternion)giro.copy(rx);
   else giro.setFromEuler(eul.set(rx,ry,rz,'YXZ'));
   matriz.compose(centro.set(x,h,z),giro,escala.set(l,a,p));normal.getNormalMatrix(matriz);
   const ini=b.p.length/3,{position,normal:n}=g.attributes;
   cor.set(tom);
   for(let i=0;i<position.count;i++){
    tmp.fromBufferAttribute(position,i).applyMatrix4(matriz);b.p.push(tmp.x,tmp.y,tmp.z);
    tmp.fromBufferAttribute(n,i).applyNormalMatrix(normal);b.n.push(tmp.x,tmp.y,tmp.z);
    b.c.push(cor.r,cor.g,cor.b);
   }
   if(g.index){for(const k of g.index.array)b.i.push(ini+k)}
   else for(let k=0;k<position.count;k++)b.i.push(ini+k);
  }
  const caixa=(b,...a)=>peca(b,cubo,...a);
  function barra(b,tom,u,w,d,redondo=true){
   const dir=v().subVectors(w,u),meio=v().addVectors(u,w).multiplyScalar(.5),h=dir.length();
   if(h<.0001)return;
   const rot=new T.Quaternion().setFromUnitVectors(y,dir.normalize());
   peca(b,redondo?tubo:cubo,tom,meio.x,meio.y,meio.z,d,h,d,rot);
  }
  function montar(){
   for(const b of lotes){
    if(!b.i.length)continue;
    const g=new T.BufferGeometry();
    g.setAttribute('position',new T.Float32BufferAttribute(b.p,3));g.setAttribute('normal',new T.Float32BufferAttribute(b.n,3));
    g.setAttribute('color',new T.Float32BufferAttribute(b.c,3));g.setIndex(b.i);g.computeBoundingSphere();
    const o=malha(g,b.mat,b.pai);o.name=b.nome;o.castShadow=b.sombra;o.receiveShadow=!b.mat.isMeshBasicMaterial;
   }
   lotes.length=0;
  }
  const pintado=new T.MeshLambertMaterial({vertexColors:true});
  const inox=new T.MeshStandardMaterial({metalness:.57,roughness:.315,vertexColors:true});
  const forte=new T.MeshBasicMaterial({vertexColors:true});
  const estrutura=lote('Tesouras, caixilhos e brises',pintado,true);
  const fundo=lote('Alvenaria e lambris',pintado),acabamento=lote('Latão e aço',inox);
  const canos=lote('Tubulação aérea',inox,true),salão=lote('Salão de consulta',pintado);
  const brilho=lote('Luminárias de serviço',forte),fora=lote('Píer e enseada',pintado);
  const luzArquivo=new T.MeshBasicMaterial({vertexColors:true}),luzes=lote('Lâmpadas de leitura',luzArquivo);
  function painel(m,x,h,z,w,a,ry=0,rx=0){
   const o=malha(plano,m);o.position.set(x,h,z);o.scale.set(w,a,1);o.rotation.set(rx,ry,0,'YXZ');
   o.receiveShadow=!m.isMeshBasicMaterial&&!m.isShaderMaterial;return o;
  }
  function placa(txt,sub,w=1024){
   const map=criarMapa(w,192,(c,W,H)=>{
    faixa(c,W,H,'#225064','#102736');c.strokeStyle='#e6b86f';c.lineWidth=3;
    c.strokeRect(7,7,W-14,H-14);c.strokeRect(15,15,W-30,H-30);
    c.translate(W/2,0);c.textAlign='center';c.fillStyle='#ffe3ac';
    c.font='bold 73px Georgia,serif';c.fillText(txt,0,101,W-95);
    c.font='bold 32px Arial,sans-serif';c.fillStyle='#caedf0';c.fillText(sub,0,151,W*.81);
    for(const s of [-1,1])for(const h of [28,164]){
     c.beginPath();c.arc(s*(W/2-28),h,4,0,volta);c.fill();
    }
   });
   return new T.MeshBasicMaterial({map});
  }
  // Piso de resina com juntas, recortes de drenagem, marcas de manutenção e sombra de contato.
  const piso=criarMapa(1440,1040,(c,w,h)=>{
   faixa(c,w,h,'#576571','#829298');
   for(let i=0;i<18;i++)for(let j=0;j<13;j++){
    const a=i*80,b=j*80;
    ret(c,rnd()>.55?'#282f3610':'#eeffff0d',a,b,80,80);
    ret(c,'#282b31b3',a,b,80,1.2);ret(c,'#222d35b3',a,b,1.2,80);
    ret(c,'#e8e9de57',a+1.2,b+1.2,78,.9);ret(c,'#e8e9de57',a+1.2,b+1.2,.8,78);
   }
   for(let i=0;i<200;i++)vinheta(c,w*rnd(),h*rnd(),10+rnd()*97,10+rnd()*85,'#1a1e270f');
   for(let i=0;i<1200;i++)ret(c,'#dcf1ff28',rnd()*w,rnd()*h,rnd()*25+.8,.75);
   c.save();c.translate(w/2,h/2);c.scale(80,80);
   for(const xc of caixas){
    c.save();c.translate(xc,-2.7);
    c.strokeStyle='#d5dabc';c.lineWidth=.044;c.strokeRect(-2.39,-1.55,4.78,3.1);
    c.strokeStyle='#f4bb58';c.lineWidth=.078;c.strokeRect(-2.31,-1.47,4.62,2.94);
    c.shadowColor='#020914';c.shadowBlur=26;ret(c,'#182530',-2.15,-1.22,4.3,2.44);c.shadowBlur=0;
    for(const s of [-1,1])for(let k=0;k<4;k++){
     c.save();c.translate(s*(1.55+k*.172),1.62);c.transform(1,0,s*.42,1,0,0);
     ret(c,'#ffc568',-.05,0,.095,.21);c.restore();
    }
    c.restore();
   }
   for(const z of [-5.35,.23]){
    ret(c,'#86969b',-8.3,z-.144,16.6,.288);ret(c,'#18252e',-8.28,z-.123,16.56,.246);
    for(let i=0;i<300;i++)ret(c,i%18?'#677679':'#a9b7b5',-8.26+i*.055,z-.109,.025,.218);
    ret(c,'#3f5158',-8.28,z-.013,16.56,.026);
   }
   for(const z of [1.12,4.79]){
    ret(c,'#d8c684',-8.1,z,16.2,.047);
    for(let k=-8;k<8;k++)ret(c,'#ebe8c4',k+.16,z+.12,.52,.026);
   }
   for(const s of [-1,1]){
    ret(c,'#d2c699',s*8.08,1.13,.047,3.7);ret(c,'#adbec078',s*1.19,4.84,.045,1.62);
   }
   c.restore();
   c.strokeStyle='#091722c0';c.shadowColor='#020711';c.shadowBlur=53;c.lineWidth=12;c.strokeRect(0,0,w,h);
   c.shadowBlur=0;grao(c,w,h,59000);
  });
  const solado=new T.MeshStandardMaterial({map:piso,roughness:.385,metalness:.165,envMapIntensity:.52});
  painel(solado,0,0,0,18.07,13.07,0,-q).name='Piso livre';
  // Azulejo antigo na faixa inferior das paredes. O ladrilho e a argamassa foram pintados no local.
  const ladrilho=criarMapa(384,256,(c,w,h)=>{
   ret(c,'#747977',0,0,w,h);
   for(let j=0;j<4;j++)for(let i=0;i<6;i++){
    const x=64*i,y=64*j;
    ret(c,['#2b575c','#316064','#386366','#2a575e'][Math.floor(4*rnd())],x+1,y+1,62,62);
    ret(c,'#acd4c455',x+2,y+2,60,2);ret(c,'#132531a1',x+2,y+60,60,2);
    ret(c,'#10303580',x+60,y+3,2,57);vinheta(c,x+18,y+16,44,33,'#ebffef12');
   }
   grao(c,w,h,1000);
  });
  ladrilho.wrapS=ladrilho.wrapT=T.RepeatWrapping;ladrilho.repeat.set(12,1);
  const azulejo=new T.MeshStandardMaterial({map:ladrilho,roughness:.3,metalness:.15});
  const tijolo=criarMapa(768,512,(c,w,h)=>{
   ret(c,'#aea08c',0,0,w,h);
   for(let j=0;j<16;j++)for(let i=-1;i<8;i++){
    const x=i*96+(j%2)*48,y=j*32;
    ret(c,['#a26045','#915139','#a86a49','#9b5c43','#ab7557'][Math.floor(5*rnd())],x+1,y+1,93,29);
    ret(c,'#693923b0',x+2,y+27,91,3);ret(c,'#f1b98868',x+2,y+2,91,2);
   }
   grao(c,w,h,28000);
  });
  tijolo.wrapS=tijolo.wrapT=T.RepeatWrapping;tijolo.repeat.set(6,2.65);
  const barro=new T.MeshLambertMaterial({map:tijolo});
  for(const s of [-1,1]){
   caixa(fundo,azul,0,.54,s*6.62,18.32,1.08,.24);
   painel(azulejo,0,.57,s*6.498,18,1.025,s<0?0:Math.PI);
   painel(barro,0,3.94,s*6.52,18.1,5.75,s<0?0:Math.PI);
   for(const [h,a,tom] of [[.075,.15,escuro],[1.09,.097,latão],[1.18,.091,azul],[6.38,.26,areia]]){
    caixa(fundo,tom,0,h,s*6.506,18.1,a,.068);
   }
   caixa(fundo,azul,9.12*s,.442,0,.24,.885,13.22);
   for(const [h,a,tom] of [[.08,.16,escuro],[.761,.063,ocre],[.875,.091,areia]]){
    caixa(fundo,tom,s*9.003,h,0,.07,a,13.08);
   }
  }
  // Quatro grandes vãos de arco abatido em cada lado. Nada invade a planta na altura dos olhos.
  const capitel=new T.Shape();
  capitel.moveTo(-1.6,4.32);capitel.lineTo(-1.6,6.85);capitel.lineTo(1.6,6.85);capitel.lineTo(1.6,4.32);
  for(let j=0;j<=20;j++)capitel.lineTo(cos(j*Math.PI/20)*1.46,4.32+1.43*sin(j*Math.PI/20));
  capitel.closePath();
  const arco=new T.ShapeGeometry(capitel);
  const vidro=new T.MeshPhongMaterial({vertexColors:true,transparent:true,depthWrite:false,opacity:.108,
    color:0xa3deed,shininess:95,specular:0xd2dce8,side:T.DoubleSide});
  vidro.forceSinglePass=true;
  const vidros=lote('Divisórias de vidro',vidro);
  for(const s of [-1,1]){
   for(let i=0;i<=4;i++){
    const z=-6.4+i*3.2;
    caixa(estrutura,areia,s*9.145,3.4,z,.295,6.8,.349);
    caixa(estrutura,gesso,s*9.055,2.61,z,.132,3.33,.168);
    for(const h of [1.03,4.246,4.356])caixa(estrutura,h===4.246?bronze:gesso,9.07*s,h,z,.18,.099,.445);
   }
   for(const z of vitrines){
    peca(fundo,arco,gesso,s*9.061,0,z,1,1,1,0,-q*s);
    caixa(estrutura,ferro,s*9.084,6.245,z,.111,.644,3.21);
    for(let j=0;j<20;j++){
     const p=k=>v(9.054*s,4.32+1.43*sin(k*Math.PI/20),z+1.46*cos(k*Math.PI/20));
     barra(estrutura,azul,p(j),p(j+1),.089,false);
     if(j%4===2)barra(estrutura,ferro,v(9.054*s,4.32,z),p(j),.035,false);
    }
    for(const h of [2.93,4.32,5.96])caixa(estrutura,h>5?bronze:azul,9.074*s,h,z,.12,h>4?.103:.055,2.96);
    for(const dz of [-1.42,-.473,.473,1.42])caixa(estrutura,ferro,9.069*s,2.61,z+dz,.087,3.45,.049);
    peca(vidros,plano,0xd4edff,9.113*s,2.61,z,2.94,3.42,1,0,-q*s);
   }
  }
  // A ala de leitura fica do lado de fora da divisória oeste, sobre dois pisos.
  caixa(salão,ipe,-12.7,-.11,0,7.4,.22,13.2);
  caixa(salão,areia,-16.29,3.4,0,.16,6.8,13.2);
  caixa(salão,areia,-12.7,6.74,0,7.4,.16,13.2);
  for(const s of [-1,1])caixa(salão,areia,-12.7,3.4,s*6.54,7.4,6.8,.14);
  caixa(salão,imbuia,-14.99,3.19,0,2.55,.25,13.04);
  caixa(salão,latão,-13.68,3.124,0,.072,.068,13);
  for(const h of [3.47,4.13])caixa(salão,bronze,-13.675,h,0,.049,.061,13);
  for(let i=0;i<43;i++)caixa(salão,imbuia,-13.677,3.694,-6.3+i*.30,.033,.866,.033);
  // Lombadas e etiquetas em uma única textura. As colunas e prateleiras são tridimensionais.
  const lombadas=criarMapa(1024,512,(c,w,h)=>{
   ret(c,'#281916',0,0,w,h);
   for(let j=0;j<6;j++){
    let x=1;
    while(x<w-3){
     const l=6+16*rnd(),a=54+rnd()*26,z=(j+1)*h/6-a;
     const tom=['#884032','#74452c','#536357','#b59161','#1b474a','#ded0aa','#3c3a44'][Math.floor(rnd()*7)];
     ret(c,tom,x,z,l-1,a);ret(c,'#ffebc048',x,z,1.8,a);
     ret(c,'#241c1586',x+l-3,z,2,a);
     for(let k=0;k<2;k++)ret(c,'#e7c97b',x+1,z+4+3*k,l-3,1.3);
     if(rnd()>.44)ret(c,'#eee1bf',x+2,z+a-19,l-5,12);
     else for(let k=0;k<4;k++)ret(c,'#e9c779b3',x+2,z+19+3*k,l-5,1.2);
     x+=l;
    }
   }
  });
  lombadas.wrapS=T.RepeatWrapping;lombadas.repeat.set(2.6,1);
  const livros=new T.MeshLambertMaterial({map:lombadas,emissiveMap:lombadas,emissive:0xffffff,emissiveIntensity:.12});
  for(const h of [.17,3.45]){
   painel(livros,-15.762,h+1.35,0,12.7,2.7,q);
   for(let i=0;i<=6;i++)caixa(salão,ipe,-15.924,h+i*.45,0,.537,.053,12.87);
   for(let j=-4;j<=4;j++)caixa(salão,imbuia,-15.92,h+1.365,j*1.59,.61,2.83,.074);
   caixa(luzes,0xffd696,-15.677,h+2.633,0,.033,.04,12.67);
  }
  // A escada de correr alcança a galeria. Luminárias verdes e mapas abertos nas mesas.
  for(const z of [-2.85,-2.26])barra(salão,ipe,v(-12.72,0,z),v(-13.87,4.24,z),.073,false);
  for(let k=0;k<13;k++)caixa(salão,bronze,-12.72-.079*k,.29*k,-2.55,.088,.06,.59);
  for(const z of [-4.55,-.09,4.15]){
   caixa(salão,ipe,-11.62,.856,z,1.59,.131,2.89);
   caixa(salão,latão,-10.827,.849,z,.032,.038,2.86);
   for(const s of [-1,1]){
    for(const j of [-1,1])caixa(salão,imbuia,-11.62+s*.684,.403,z+j*1.29,.099,.807,.099);
    const zz=z+.769*s;
    cadeira(-12.69,zz);
    cadeira(-10.455,zz);
    peca(salão,tubo,bronze,-11.6,1.16,zz,.026,.47,.026);
    peca(salão,tubo,latão,-11.6,.94,zz,.181,.048,.181);
    peca(salão,bola,0x106558,-11.59,1.422,zz,.32,.216,.527);
    peca(luzes,bola,0xffde8e,-11.574,1.376,zz,.31,.132,.45);
    for(let k=0;k<3;k++)caixa(salão,k===2?0xf0ddb8:0x9a6f48,-11.154,.934+.018*k,zz,.489,.018,.341,0,rnd()*.21);
   }
   for(let j=0;j<4;j++)caixa(salão,j%2?0x996448:0x4a7255,-11.833,.966+.08*j,z,.317,.067,.436,0,.125*j);
   peca(salão,tubo,bronze,-11.88,4.87,z,.026,3.65,.026);
   peca(luzes,bola,0xffedca,-11.88,3.02,z,.45,.62,.45);
   peca(salão,tubo,bronze,-11.88,3.184,z,.431,.082,.431);
   peca(salão,tubo,bronze,-11.88,2.79,z,.271,.072,.271);
  }
  function cadeira(x,z){
   const s=x< -11?-1:1;
   parte(0,.49,.49,.074,.49);parte(s*.211,.807,.071,.586,.46);
   for(const a of [-1,1])for(const b of [-1,1])caixa(salão,imbuia,x+a*.192,.239,z+b*.192,.046,.478,.046);
   function parte(dx,h,w,a,d){caixa(salão,ipe,x+dx,h,z,w,a,d)}
  }
  const nomeArquivo=placa('ARQUIVO  DA  ORLA','S A L Ã O   D E   L E I T U R A');
  painel(nomeArquivo,-8.973,3.478,0,5.71,1.07,q);
  for(const z of [-2.7,2.7])caixa(acabamento,bronze,-8.994,4.021,z,.024,.197,.023);
  // Galeria técnica sobre o corredor dos fundos. Um exaustor por módulo e passarela em gradil.
  caixa(estrutura,ferro,0,3.484,-5.68,17.95,.142,1.57);
  caixa(estrutura,azul,0,3.421,-4.874,17.966,.242,.115);
  caixa(acabamento,ocre,0,3.473,-4.805,17.956,.049,.02);
  for(let i=-8;i<=8;i++){
   const x=i*1.064;
   caixa(estrutura,azul,x,3.999,-4.852,.037,.975,.037);
   if(i%2===0)barra(estrutura,ferro,v(x,2.694,-6.424),v(x,3.407,-4.991),.085,false);
  }
  for(const h of [3.927,4.46])caixa(acabamento,ocre,0,h,-4.852,17.96,.044,.043);
  const respiros=[],status=[];
  for(const [i,x] of caixas.entries()){
   caixa(fundo,azul,x,5.044,-6.394,5.151,2.476,.241);
   for(const s of [-1,1]){
    const a=x+s*1.81;
    caixa(salão,0x517278,a,5.043,-6.254,1.273,2.147,.078);
    for(let j=0;j<4;j++)caixa(fundo,ferro,a,4.112+j*.603,-6.192,1.34,.044,.054);
    caixa(fundo,ferro,a,5.04,-6.19,.05,2.184,.056);
    caixa(brilho,0xffd9a1,a,5.84,-6.208,1.19,.044,.017);
   }
   peca(fundo,tubo,escuro,x,5.111,-6.161,2.151,.155,2.151,q);
   peca(acabamento,aro,zinco,x,5.111,-6.052,1.082,1.082,.8);
   const rotor=new T.Group();rotor.position.set(x,5.111,-6.01);cena.add(rotor);
   const helices=lote('Hélices',inox,false,rotor);
   for(let k=0;k<7;k++){
    const a=k*volta/7;
    caixa(helices,0x98a4a4,.571*cos(a),.571*sin(a),0,.823,.27,.046,0,.111,a+.161);
   }
   peca(acabamento,tubo,ferro,x,5.111,-5.942,.425,.24,.425,q);
   for(let k=0;k<4;k++){
    const a=k*Math.PI/4;
    caixa(fundo,escuro,x,5.111,-5.811,2.112,.022,.032,0,0,a);
   }
   const aceso=new T.MeshBasicMaterial({color:0xffaa56,vertexColors:true});
   const fita=lote('Luz da unidade',aceso);
   peca(fita,tubo,0xffffff,x,5.111,-5.809,.189,.035,.189,q);
   peca(fita,aro,0xffffff,x,5.111,-5.971,1.013,1.013,.56);
   caixa(fita,0xffffff,x,3.372,-4.798,4.847,.042,.027);
   respiros.push(rotor);status.push(aceso);
  }
  // Pórticos e tesouras metálicas. Os feixes têm alma e abas contínuas.
  caixa(fundo,0x4c5b62,0,6.92,0,18.29,.24,13.42);
  for(let x=-8.85;x<9;x+=.314)caixa(fundo,ferro,x,6.747,0,.064,.111,13.11);
  for(const z of [-6.31,-3.21,0,3.21,6.31]){
   for(const h of [5.848,6.589]){
    caixa(estrutura,azul,0,h,z,18,.14,.061);
    for(const j of [-1,1])caixa(estrutura,ferro,0,h+.074*j,z,18,.028,.225);
   }
   for(let i=0;i<18;i++){
    const x=i-9;
    barra(estrutura,azul,v(x,6.505,z),v(x+.5,5.917,z),.052,false);
    barra(estrutura,azul,v(x+.5,5.917,z),v(x+1,6.505,z),.052,false);
   }
   for(const s of [-1,1]){
    barra(estrutura,azul,v(8.978*s,4.675,z),v(7.747*s,5.79,z),.141,false);
    caixa(estrutura,ferro,8.91*s,5.749,z,.157,1.828,.247);
   }
  }
  for(const z of [-.284,3.04]){
   for(const x of caixas){
    for(const s of [-1,1])caixa(fundo,ferro,x+s*.985,5.576,z,.022,.65,.022);
    caixa(fundo,azul,x,5.231,z,2.807,.157,.395);
    for(const s of [-1,1])caixa(brilho,0xe0f4ff,x,5.138,z+.091*s,2.684,.05,.121);
   }
  }
  // Os seis engates das unidades permanecem abaixo dos dois coletores independentes.
  const conexao=(tom,x,h,z,d,l,rz=0)=>peca(canos,tubo,tom,x,h,z,d,l,d,0,0,rz);
  for(const s of [-1,1]){
   const h=s<0?3.912:4.382,z=s<0?-3.56:-3.114;
   conexao(0xb8c2be,0,h,z,.292,18.17,q);
   for(let i=-8;i<=8;i+=2){
    conexao(ferro,i,h,z,.341,.088,q);
    conexao(zinco,i+.071,h,z,.312,.046,q);
    caixa(estrutura,azul,i,h+.12+(5.812-h)/2,z,.023,5.812-h,.037);
   }
   for(const x of caixas){
    const a=x+s*1.62;
    conexao(0xc0c6c1,a,s>0?3.413:3.622,-3.56,.242,s>0?.256:.679);
    if(s>0){
     // A curva passa entre os dois níveis sem cruzar a tubulação inferior.
     // O ramo lateral é deslocado antes de subir.
     barra(canos,zinco,v(a,3.511,-3.56),v(a,3.695,z),.242);
     for(const [b,c] of [[3.511,-3.56],[3.695,z]])peca(canos,bola,zinco,a,b,c,.25,.25,.25);
     conexao(zinco,a,4.029,z,.242,.735);
    }
    conexao(ferro,a,3.341,-3.56,.368,.081);
    conexao(zinco,a,3.407,-3.56,.339,.036);
    for(let j=0;j<8;j++)conexao(escuro,a+.152*cos(j*q/2),3.38,-3.56+.152*sin(j*q/2),.026,.112);
    conexao(ferro,a,h,z,.325,.321,q);
   }
  }
  // Duto isolado de ar e bandeja do cabeamento, acima da circulação.
  for(const x of [-7.36,7.36]){
   caixa(estrutura,0x78878a,x,5.21,1.508,.84,.51,9.915);
   for(let j=-3;j<=6;j++){
    caixa(acabamento,zinco,x,5.21,j,.878,.543,.053);
    for(const s of [-1,1])caixa(estrutura,ferro,x+.447*s,5.482,j,.024,1.08,.022);
   }
   for(const z of [1.38,4.85]){
    caixa(fundo,escuro,x,4.95,z,.68,.041,.906);
    for(let k=-5;k<=5;k++)caixa(acabamento,zinco,x,4.917,z+k*.074,.643,.049,.037,.262);
   }
  }
  for(const x of [-5.969,-5.74,-5.523]){
   peca(canos,tubo,x< -5.89?0x8d4934:zinco,x,5.59,0,.107,12.987,.107,q);
   for(const z of [-5,-2,1,4])peca(canos,tubo,escuro,x,5.59,z,.141,.099,.141,q);
  }
  // Entrada de chapa esmaltada com puxadores, venezianas e cartazes da restauração.
  for(const s of [-1,1]){
   caixa(fundo,azul,s*.635,1.397,6.484,1.253,2.794,.064);
   caixa(fundo,0x375761,s*.635,1.379,6.448,1.172,2.667,.032);
   caixa(fundo,ferro,s*.635,.278,6.421,1.086,.433,.034);
   caixa(acabamento,latão,s*.18,1.144,6.394,.051,.658,.062);
   caixa(fundo,escuro,s*.635,1.954,6.415,.697,.722,.027);
   for(let k=0;k<9;k++)caixa(acabamento,ferro,s*.635,1.618+k*.081,6.408,.628,.038,.059,-.422);
   for(const h of [.62,2.242])caixa(acabamento,bronze,s*1.243,h,6.402,.086,.226,.076);
   caixa(fundo,areia,1.371*s,1.46,6.474,.195,2.92,.129);
   for(const a of [3.412,7.74])caixa(fundo,gesso,s*a,3.699,6.469,.322,5.195,.132);
  }
  caixa(fundo,gesso,0,2.908,6.435,2.951,.163,.153);
  const entrada=placa('CENTRAL   DE   ÁGUA   GELADA','A R Q U I V O   D A   O R L A');
  painel(entrada,0,3.633,6.329,5.926,1.111,Math.PI);
  const gravura=criarMapa(704,402,(c,w,h)=>{
   faixa(c,w,h,'#cdb28a','#f6deab');
   vinheta(c,340,184,306,295,'#ffefbbbc');
   for(let i=0;i<21;i++){
    c.strokeStyle=i%4?'#40575749':'#4057577d';c.lineWidth=1;
    c.beginPath();c.moveTo(i*38,0);c.lineTo(i*38,h);c.moveTo(0,i*38);c.lineTo(w,i*38);c.stroke();
   }
   for(const x of [54,310,548]){
    const largura=x===310?145:105,b=x===310?122:158;
    ret(c,'#82725a',x,b,largura,158);ret(c,'#fff0cb',x+4,b+5,largura-8,148);
    for(const s of [5,11,18])ret(c,'#664e39',x-7,b+s,largura+14,2);
   }
   ret(c,'#ece2c3',49,203,612,100);
   for(let j=0;j<21;j++){
    const x=68+j*28;
    c.strokeStyle='#654e39';c.lineWidth=3;c.beginPath();c.moveTo(x-10,294);c.lineTo(x-10,233);
    c.arc(x,233,10,Math.PI,volta);c.lineTo(x+10,294);c.stroke();
    ret(c,'#504137',x-.5,224,1,66);ret(c,'#504137',x-9,236,18,1);
   }
   for(const h of [202,208,300,306,316])ret(c,'#5f523e',38,h,632,2);
   c.font='bold 33px Georgia,serif';c.fillStyle='#493b2b';c.fillText('Arquivo da Orla',37,55);
   c.font='18px Georgia,serif';c.fillText('Restauro da fachada marítima',39,83);
   c.strokeStyle='#524335';c.strokeRect(12,12,680,378);c.strokeRect(16,16,672,370);
   grao(c,w,h,4100);
  });
  const quadro=new T.MeshLambertMaterial({map:gravura});
  caixa(fundo,imbuia,5.59,2.237,6.439,3.74,2.236,.094);
  caixa(acabamento,bronze,5.59,2.237,6.384,3.662,2.16,.023);
  painel(quadro,5.59,2.237,6.364,3.54,2.02,Math.PI);
  for(let i=0;i<4;i++){
   const x=-7.073+i*1.01;
   caixa(fundo,areia,x,2.1,6.466,.981,1.802,.137);
   caixa(fundo,zinco,x,2.112,6.383,.899,1.698,.042);
   caixa(fundo,azul,x+.323,2.019,6.343,.055,.24,.052);
   for(let k=0;k<6;k++)caixa(fundo,ferro,x,1.455+k*.056,6.35,.63,.022,.023);
   for(const s of [-1,1])peca(brilho,bola,s===1?0xffc254:0x91ffff,x+s*.064,2.736,6.34,.052,.052,.023);
  }
  // Vista litorânea. A silhueta das serras fica atrás da ilha e dos barcos.
  const fundoCeu=criarMapa(1536,512,(c,w,h)=>{
   const g=c.createLinearGradient(0,0,0,h);
   g.addColorStop(0,'#5895ba');g.addColorStop(.55,'#9dc5d6');g.addColorStop(.804,'#ffb987');g.addColorStop(.974,'#ffdda5');
   c.fillStyle=g;c.fillRect(0,0,w,h);
   for(let k=0;k<158;k++){
    const x=w*rnd(),y=220+225*rnd();
    vinheta(c,x,y,38+141*rnd(),5+16*rnd(),k%3===0?'#fff7d43b':'#84698922');
   }
   vinheta(c,825,443,246,176,'#ffda7a');
   vinheta(c,825,443,72,64,'#fff4b3');
   c.fillStyle='#fff9dd';c.beginPath();c.ellipse(825,443,9.8,17,0,0,volta);c.fill();
   for(let j=0;j<2;j++){
    c.beginPath();c.moveTo(0,h);
    for(let k=0;k<=w;k++){
     const perto=Math.min(1,abs(k-824)*.012);
     c.lineTo(k,h-4-(1-j*.45)*perto*(31+21*sin(k*.03+j)+12*sin(k*.069)+6*cos(k*.106)+5*rnd()));
    }
    c.lineTo(w,h);c.fillStyle=j?'#7e7280':'#ab9096';c.fill();
   }
  });
  painel(new T.MeshBasicMaterial({map:fundoCeu}),74,24.5,0,246,54,-q);
  // A cor do céu continua livre das luzes da sala. O caminho do sol se fragmenta em pequenas ondas.
  const tempo={value:0};
  const mar=new T.ShaderMaterial({uniforms:{tempo},
   vertexShader:`varying vec3 mundo;void main(){
    vec4 p=modelMatrix*vec4(position,1.);mundo=p.xyz;gl_Position=projectionMatrix*viewMatrix*p;
   }`,
   fragmentShader:`uniform float tempo;varying vec3 mundo;
    void main(){
     vec2 p=mundo.xz;
     float a=sin(p.x*4.2+.46*p.y+tempo*1.55);
     float b=sin(p.x*6.37-p.y*1.62+tempo*.86+.9*sin(p.y*1.49+tempo));
     float c=sin(p.x*12.+b+2.*sin(p.y*.73+tempo*.73)+tempo);
     float onda=a*.41+.31*b+.28*c;
     float f=smoothstep(13.,66.,p.x);
     vec3 cor=mix(vec3(.103,.317,.387),vec3(.659,.63,.646),f)+onda*vec3(.076,.12,.127);
     float raio=abs(p.y-.128*p.x+.92*b+.52*c);
     float sol=1.-smoothstep(.06,1.6+p.x*.083,raio);
     cor+=vec3(1.,.655,.373)*sol*(.21+smoothstep(.209,.79,onda));
     gl_FragColor=vec4(cor,1.);
    }`});
  painel(mar,41.4,-2.361,0,65.7,240,0,-q);
  caixa(fora,0xb6a17f,10.166,-.321,0,2.235,.492,15.87);
  for(const h of [.275,.752])caixa(fora,ferro,11.186,h,0,.063,.052,15.82);
  for(let j=-6;j<=6;j++)caixa(fora,ferro,11.19,.324,j*1.302,.062,.911,.062);
  const vela=new T.Group();cena.add(vela);
  if(typeof marinaOrla!=='undefined'&&marinaOrla.veleiro){
   marinaOrla.veleiro(vela,6.73,9,1.58,3,true)
  }else{
   const barco=lote('Veleiro',new T.MeshLambertMaterial({vertexColors:true,side:T.DoubleSide}),false,vela);
   peca(barco,bola,0xe8e2ce,0,.155,0,1.58,1.064,6.73);
   caixa(barco,azul,0,4.48,0,.087,9,.079);
   caixa(barco,areia,0,.774,-.51,1.069,.504,2.315);
   for(const s of [-1,1]){
    const shape=new T.Shape();shape.moveTo(.096,1.25);shape.lineTo(s<0?2.84:2.39,1.41);
    shape.quadraticCurveTo(1.47,3.712,.139,s<0?8.702:6.786);shape.closePath();
    peca(barco,new T.ShapeGeometry(shape,9),s<0?0xf2dcb6:0xd3855c,0,0,0,1,1,1,0,s*q);
   }
  }
  const aves=new T.Group();cena.add(aves);
  const bando=lote('Gaivotas',forte,false,aves);
  for(let j=0;j<8;j++){
   const x=4*rnd(),z=23*rnd(),h=rnd()*1.68;
   for(const s of [-1,1]){
    barra(bando,0x414348,v(x,h,z),v(x,h+.24,z+s*.342),.061,false);
    barra(bando,0x414348,v(x,h+.24,z+s*.342),v(x,h+.132,z+s*.704),.044,false);
   }
  }
  montar();
  const amber=new T.Color(0xf19c49),turquesa=new T.Color(0x73ffe5);
  let anterior=-1;
  function atualizar(t,n){
   const k=Math.min(3,Math.max(0,n|0));
   if(k!==anterior){
    for(let i=0;i<3;i++)status[i].color.copy(i<k?turquesa:amber).multiplyScalar(i<k?1.29:.79);
    livros.emissiveIntensity=k===3?.763:.107;
    luzArquivo.color.setScalar(k===3?1.236:.153);
    acervo.intensity=k===3?25:3.5;
    frente.intensity=1.07+k*.09;ceu.intensity=1.03+k*.052;
    anterior=k;
   }
   const fase=calmo?0:t;
   for(let i=0;i<3;i++)respiros[i].rotation.z=(i+1)*.427-(i<k?fase*(1.264+i*.116):0);
   vela.position.set(29,-2.343+.059*sin(fase*1.471),-1.31+14*sin(fase*.049+.673));
   vela.rotation.z=.034*sin(fase*.962);
   aves.position.set(31,5.16+.533*cos(fase*.605),-8.5+24*sin(fase*.062));
   tempo.value=fase;
  }
  atualizar(0,0);
  return {cena,atualizar};
 }
 return {criar};
})();
