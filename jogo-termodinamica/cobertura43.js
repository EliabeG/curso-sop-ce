'use strict';
// Plataforma de inspeção do Gavião. Eixo +Z para o visitante, norte em −Z.
// A distribuição de cor é ilustrativa. As leituras são as do painel do drone.
const cobertura43=(()=>{
 const pi=Math.PI,tau=2*pi;
 const placas='ABC',lados=[-1,1];
 function criar(){
  const raiz=new T.Group(),v=(...p)=>new T.Vector3(...p);
  raiz.name='Cobertura técnica';
  const dia=typeof envMap==='undefined'?null:envMap,escuro=typeof envNoite==='undefined'?dia:envNoite;
  const esmalte=(brilho,reflexo=0)=>new T.MeshPhongMaterial({
   vertexColors:true,shininess:brilho,specular:brilho>=40?0x6b808c:0x202733,
   envMap:reflexo?dia:null,reflectivity:reflexo,combine:T.MixOperation});
  const deck=esmalte(20),estrutura=esmalte(40,.16),lataria=esmalte(52,.09),helices=esmalte(70,.16);
  const balizas=new T.MeshBasicMaterial({vertexColors:true});
  const preto=0x111924,carvao=0x192835,chumbo=0x354654,ardosia=0x526471,aco=0x96acb4,
   gelo=0xe7eeeb,porcelana=0xd1dbd8,amarelo=0xffb12c,manga=0xf68821,
   bronzita=0xaa4d29,cobre=0xed8750,azul=0x107494,mar=0x064e68,agua=0x49eadb;
  const cubo=new T.BoxGeometry(),plano=new T.PlaneGeometry(),geos=new Map();
  const m4=new T.Matrix4(),m3=new T.Matrix3(),q=new T.Quaternion(),e=new T.Euler(),cor=new T.Color();
  const escala=v(),centro=v(),pto=v(),norm=v();
  const lote=()=>({pos:[],normais:[],cores:[],ind:[],uv:[]});
  function geometria(b){
   const g=new T.BufferGeometry();
   for(const [nome,valores,tam] of [['position',b.pos,3],['normal',b.normais,3],['color',b.cores,3],['uv',b.uv,2]])
    if(valores.length)g.setAttribute(nome,new T.Float32BufferAttribute(valores,tam));
   g.setIndex(b.ind);g.computeBoundingSphere();return g
  }
  function malha(nome,g,m,p=raiz,sombra=false){
   const obj=new T.Mesh(g,m);
   obj.name=nome;obj.castShadow=obj.receiveShadow=sombra;p.add(obj);return obj
  }
  // As peças rígidas compartilham vértices indexados por conjunto e material.
  function peca(b,g,c,x,y,z,w,h,d,rx=0,ry=0,rz=0,recorte){
   q.setFromEuler(e.set(rx,ry,rz));cor.set(c);
   m4.compose(centro.set(x,y,z),q,escala.set(w,h,d));m3.getNormalMatrix(m4);
   const base=b.pos.length/3,{position:P,normal:N,uv}=g.attributes;
   for(let i=0;i<P.count;i++){
    pto.fromBufferAttribute(P,i).applyMatrix4(m4);
    norm.fromBufferAttribute(N,i).applyNormalMatrix(m3);
    b.pos.push(pto.x,pto.y,pto.z);b.normais.push(norm.x,norm.y,norm.z);
    b.cores.push(cor.r,cor.g,cor.b);
    if(recorte)b.uv.push(recorte[0]+uv.getX(i)*recorte[2],recorte[1]+uv.getY(i)*recorte[3])
   }
   for(const k of g.index.array)b.ind.push(base+k)
  }
  function bloco(b,c,x,y,z,w,h,d,rx=0,ry=0,rz=0){
   peca(b,cubo,c,x,y,z,w,h,d,rx,ry,rz)
  }
  function forma(id,gerar){
   if(!geos.has(id))geos.set(id,gerar());
   return geos.get(id)
  }
  function cilindro(b,c,x,y,z,r,h,eixo='y',n=12){
   peca(b,forma('c'+n,()=>new T.CylinderGeometry(1,1,1,n)),c,x,y,z,r,h,r,eixo==='z'?pi/2:0,0,eixo==='x'?pi/2:0)
  }
  function anel(b,c,x,y,z,r,esp,n=36,l=5){
   peca(b,forma([r,esp,n,l].join(),()=>new T.TorusGeometry(r,esp,l,n)),c,x,y,z,1,1,1,pi/2)
  }
  function tubo(b,c,r,pontos,n=8){
   const curva=new T.CatmullRomCurve3(pontos.map(p=>v(...p)));
   peca(b,new T.TubeGeometry(curva,(pontos.length-1)*4,r,n),c,0,0,0,1,1,1)
  }
  function tela(w,h){
   const cv=document.createElement('canvas');cv.width=w;cv.height=h;
   const mapa=new T.CanvasTexture(cv);mapa.anisotropy=4;mapa.colorSpace=T.SRGBColorSpace;
   return [cv.getContext('2d'),mapa]
  }
  const corpo=lote(),andaime=lote(),luzes=lote(),placa=lote(),maquina=lote(),pas=lote(),mira=lote();
  // Piso antiderrapante, juntas, grelhas e pintura de baia. O ruído usa semente privativa.
  function pavimento(){
   const [c,mapa]=tela(1536,1024);
   const px=1536/16;
   c.scale(px,1024/11);c.translate(8,5.5);
   let local=9137;
   const rand=()=>((local=(Math.imul(local,1664525)+1013904223)>>>0)/4294967296);
   const pintar=(tom,x,z,w,d)=>{c.fillStyle=tom;c.fillRect(x,z,w,d)};
   pintar('#243342',-8,-5.5,16,11);
   for(let j=0;j<11;j++)for(let k=0;k<16;k++){
    const x=k-8,z=j-5.5,cinza=Math.floor(81+rand()*11);
    pintar('rgb('+cinza+','+(cinza+16)+','+(cinza+26)+')',x+.01,z+.01,.98,.98);
    pintar('#889399',x+.01,z+.01,.98,.012);
    pintar('#394650',x+.01,z+.962,.98,.025)
   }
   function grelha(x,z,w,d){
    pintar('#1e2930',x,z,w,d);
    for(let a=.055;a<w-.04;a+=.084)pintar('#75868d',x+a,z,.034,d);
    for(let a=.045;a<d;a+=.25)pintar('#425461',x,z+a,w,.039);
    for(let a of [0,d-.046])pintar('#aebaba',x,z+a,w,.046)
   }
   function faixas(z){
    pintar('#282f33',-7.8,z,15.6,.19);
    for(let j=0;j<39;j++){
     const x=-7.8+j*.4;
     c.fillStyle='#ffb422';c.beginPath();c.moveTo(x,z);c.lineTo(x+.2,z);
     c.lineTo(x+.38,z+.19);c.lineTo(x+.18,z+.19);c.closePath();c.fill()
    }
   }
   faixas(-5.21);faixas(4.99);
   for(let s of lados){
    grelha(-7.72,s*2.985-.24,15.44,.48);
    for(let j=0;j<6;j++)pintar('#354753',-6.29+j*2.5,s*2.985-.25,.08,.5);
    grelha(s*2.5-.285,-2.62,.57,5.24);
    pintar('#f4ba44',s*7.49-.04,-4.9,.08,9.8)
   }
   for(let j=0;j<3;j++){
    const x=(j-1)*5;
    for(let s of lados){
     pintar('#d2e9db',x+s*2.048-.038,-2.475,.076,4.95);
     for(let k of lados)pintar('#d2e9db',x+s*1.59-.495,k*2.475-.038,.99,.076)
    }
    pintar('#29333c',x-1.83,-2.14,3.66,4.28);
    pintar('#304853',x-1.98,3.45,3.96,1.23);
    for(let k=0;k<=j;k++)pintar('#f6cf69',x+(k-j/2)*.35-.09,3.717,.18,.7);
    for(let s of lados)for(let k of [0,1]){
     c.save();c.translate(x+s*(1.05+.476*k),4.075);c.scale(s,1);
     c.fillStyle='#79d8ce';c.beginPath();c.moveTo(0,-.36);c.lineTo(-.294,0);c.lineTo(0,.36);
     c.lineTo(.187,.36);c.lineTo(-.106,0);c.lineTo(.187,-.36);c.closePath();c.fill();c.restore()
    }
    const g=c.createRadialGradient(x,0,1.56,x,0,2.92);
    g.addColorStop(0,'#060f18c0');g.addColorStop(1,'#0b1f2b00');pintar(g,x-3.04,-3.04,6.08,6.08)
   }
   for(let i=0;i<16000;i++){
    pintar(i%2?'#0e172834':'#c9d8dc34',16*rand()-8,11*rand()-5.5,.01+rand()*.038,.02)
   }
   const solo=new T.MeshPhongMaterial({map:mapa,shininess:18,specular:0x1f2735});
   const p=malha('Piso',new T.PlaneGeometry(16,11),solo);p.rotation.x=-pi/2;p.receiveShadow=true;
   return solo
  }
  const piso=pavimento();
  function plataforma(){
   bloco(corpo,carvao,0,-.194,0,16,.304,11);
   bloco(corpo,ardosia,0,-.029,0,15.998,.054,10.998);
   // Guarda-corpo tubular, rodapés, suportes e refletores de borda.
   for(const s of lados){
    bloco(corpo,aco,0,-.124,s*5.478,15.976,.115,.04);
    bloco(corpo,aco,s*7.979,-.124,0,.04,.115,10.99);
    bloco(corpo,chumbo,0,.084,s*5.332,15.69,.168,.079);
    bloco(corpo,chumbo,s*7.8,.084,0,.081,.168,10.71);
    for(const y of [.585,1.068]){
     const cor=y>1?amarelo:aco;
     cilindro(andaime,cor,0,y,s*5.332,.039,15.7,'x');
     cilindro(andaime,cor,s*7.8,y,0,.039,10.67,'z')
    }
    for(let j=0;j<=10;j++)poste(-7.8+j*1.56,s*5.332,j%5===0);
    for(let j=-2;j<=2;j++)poste(s*7.8,j*1.777,false);
    for(let j=-3;j<=3;j++)bloco(luzes,0xffd082,j*2.15,.147,s*5.38,.633,.063,.051)
   }
   function poste(x,z,farol){
    bloco(andaime,aco,x,.039,z,.221,.078,.221);
    cilindro(andaime,aco,x,.57,z,.055,1.054);
    cilindro(andaime,amarelo,x,1.033,z,.065,.157);
    if(!farol)return;
    cilindro(andaime,carvao,x,1.162,z,.114,.18);
    cilindro(luzes,0xff5222,x,1.31,z,.092,.133);
    cilindro(andaime,aco,x,1.39,z,.099,.027)
   }
  }
  plataforma();
  function distribuicao(){
   // Par de coletores independentes e bandeja dos circuitos elétricos.
   for(const s of lados){
    const z=s<0?-4.47:-3.61,cor=s<0?bronzita:mar;
    cilindro(andaime,cor,0,.514,z,.205,14.87,'x',18);
    for(let j=-3;j<=3;j++){
     const x=j*2.25;
     bloco(corpo,chumbo,x,.158,z,.176,.315,.497);
     cilindro(andaime,aco,x,.514,z,.222,.123,'x')
    }
    for(const p of lados){
     cilindro(andaime,aco,p*7.325,.514,z,.265,.148,'x');
     cilindro(andaime,chumbo,p*7.454,.514,z,.179,.075,'x')
    }
    for(const x of [-5,0,5]){
     const a=x+s*1.08;
     tubo(andaime,s<0?cobre:azul,.12,[[a,.515,z],[a,.813,z],[a,1.038,z+.046],[a,1.17,z+.183],
      [a,1.182,z+.52],[a,1.182,-1.94]],12);
     const zz=z+.752;
     cilindro(andaime,aco,a,1.18,zz,.162,.26,'z');
     for(const k of lados)cilindro(andaime,chumbo,a,1.18,zz+k*.16,.174,.064,'z');
     cilindro(andaime,aco,a,1.383,zz,.05,.28);
     anel(andaime,manga,a,1.52,zz,.185,.024,16);
     for(const eixo of ['x','z'])cilindro(andaime,manga,a,1.52,zz,.015,.362,eixo,6)
    }
   }
   for(const x of [-5,0,5]){
    bloco(corpo,preto,x,.048,-3.33,.41,.092,2.56);
    for(let j=-1;j<=1;j++)
     tubo(andaime,[chumbo,amarelo,carvao][j+1],.038,[[x+j*.107,.131,-4.57],[x+j*.107,.131,-2.98],
      [x+j*.107,.236,-2.694],[x+j*.107,.465,-2.459],[x+j*.107,.506,-1.965]],6);
    for(let k=0;k<4;k++)bloco(andaime,aco,x,.187,-3.1-k*.401,.415,.043,.048)
   }
  }
  distribuicao();
  function gabinete(){
   // Chassi e pés de isolamento. Dois painéis de aletas por face.
   for(const s of lados){
    bloco(maquina,chumbo,s*1.445,.168,0,.197,.185,4.03);
    for(const z of [-1.798,1.798]){
     cilindro(maquina,preto,s*1.445,.047,z,.185,.094);
     cilindro(maquina,aco,s*1.445,.114,z,.149,.073);
     bloco(maquina,porcelana,s*1.699,1.197,z*1.087,.161,1.748,.192)
    }
    for(let j=-1;j<=1;j++)bloco(maquina,gelo,s*1.715,1.162,j*1.874,.123,1.624,.153);
    for(let j=0;j<28;j++){
     const z=(j-13.5)*.132;
     bloco(maquina,j%2?ardosia:aco,s*1.651,1.172,z,.161,1.37,.046,0,s*.28)
    }
    for(let j=0;j<13;j++)bloco(maquina,ardosia,0,.572+j*.1,s*1.966,3.241,.048,.104,-s*.308);
   }
   bloco(maquina,mar,0,.309,0,3.592,.204,4.19);
   bloco(maquina,carvao,0,1.185,0,3.271,1.552,3.87);
   bloco(maquina,gelo,0,1.935,0,3.552,.171,4.124);
   bloco(maquina,mar,0,2.029,0,3.583,.043,4.177);
   for(const s of lados){
    bloco(maquina,porcelana,s*1.752,2.086,0,.092,.091,4.138);
    bloco(maquina,porcelana,0,2.086,s*2.048,3.534,.091,.082);
    bloco(maquina,gelo,s*1.072,1.162,2.01,.079,1.48,.076);
    bloco(maquina,manga,s*1.394,1.92,2.074,.504,.102,.042);
    bloco(maquina,preto,s*1.43,2.061,-.132,.439,.044,2.366);
    for(let j=-7;j<=7;j++)bloco(maquina,aco,s*1.43,2.097,-.132+.149*j,.427,.068,.051,-.378);
    for(const z of [-1.955,-1.312,1.19,1.953]){
     cilindro(maquina,aco,s*1.666,2.086,z,.055,.089,'y',6);
     cilindro(maquina,preto,s*1.666,2.133,z,.024,.007,'y',6)
    }
   }
   // É possível distinguir de cima os retornos de cobre e o espaçamento das aletas.
   bloco(maquina,preto,0,2.065,-1.667,3.142,.03,.608);
   for(let k=0;k<=38;k++)bloco(maquina,k%2?ardosia:chumbo,(k-19)*.066,2.12,-1.658,.026,.08,.535);
   const cobreCurvo=[[-1.28,1.34,-2.029],[-1.28,1.761,-2.041],[-1.28,2.031,-1.989],[-1.28,2.111,-1.93],
    [-1.24,2.152,-1.895],[-1.13,2.152,-1.895],[1.293,2.152,-1.895],[1.369,2.152,-1.88],[1.402,2.152,-1.821],
    [1.369,2.152,-1.767],[1.293,2.152,-1.75],[-1.303,2.152,-1.75],[-1.373,2.152,-1.734],
    [-1.412,2.152,-1.675],[-1.373,2.152,-1.62],[-1.303,2.152,-1.599],[1.294,2.152,-1.599],
    [1.369,2.152,-1.58],[1.402,2.152,-1.525],[1.369,2.152,-1.47],[1.294,2.152,-1.45],[-1.294,2.152,-1.45],[-1.429,2.152,-1.45],
    [-1.497,2.112,-1.5],[-1.497,2.09,-1.946],[-1.497,1.931,-2.029],[-1.497,1.29,-2.029]];
   tubo(maquina,cobre,.033,cobreCurvo,7);
   // Rebaixo, boca, grade circular e cubo do ventilador.
   cilindro(maquina,preto,0,2.069,-.14,1.181,.035,'y',48);
   anel(maquina,gelo,0,2.126,-.14,1.147,.062,48,8);
   anel(maquina,ardosia,0,2.121,-.14,1.076,.025,48);
   for(let j=0;j<5;j++)anel(maquina,aco,0,2.181,-.14,.321+.17*j,.011,44,4);
   for(let j=0;j<4;j++)bloco(maquina,aco,0,2.17,-.14,.019,.017,2.225,0,j*pi/4);
   cilindro(maquina,aco,0,2.155,-.14,.244,.082,'y',22);
   cilindro(maquina,mar,0,2.199,-.14,.192,.002,'y',22);
   for(const s of lados){
    bloco(maquina,porcelana,s*1.213,2.079,1.534,.89,.056,.80);
    for(let j=0;j<4;j++)bloco(maquina,carvao,s*1.214,2.114,1.31+j*.151,.697,.017,.073);
    bloco(maquina,amarelo,s*1.227,2.115,1.899,.877,.033,.085)
   }
   bloco(maquina,preto,0,2.096,1.571,1.455,.089,1.045);
   bloco(maquina,mar,0,1.178,2.032,1.052,1.397,.079);
   // Painel de comando frontal. A única identificação está voltada para o drone.
   bloco(maquina,porcelana,0,1.098,2.081,.859,.97,.021);
   bloco(maquina,carvao,0,1.326,2.095,.652,.31,.009);
   for(let j=0;j<3;j++){
    cilindro(maquina,j===0?amarelo:aco,.197*(j-1),1.326,2.101,.06,.018,'z',10);
    bloco(maquina,chumbo,0,.758+j*.104,2.099,.575,.042,.011)
   }
   for(const s of lados){
    bloco(maquina,gelo,s*.532,1.175,2.061,.064,1.415,.037);
    bloco(maquina,manga,s*.733,1.184,2.056,.15,.472,.062)
   }
  }
  gabinete();
  // Pás curvas de passo variável. O movimento é apenas uma animação da inspeção.
  function rotor(){
   const g=new T.PlaneGeometry(1,1,8,3),P=g.attributes.position;
   for(let j=0;j<P.count;j++){
    const u=P.getX(j)+.5,v=P.getY(j),a=.436*u*u+v*(.762-.35*u);
    const r=.177+.866*u-.175*v*v;
    P.setXYZ(j,r*Math.cos(a),v*(.065-.036*u),r*Math.sin(a))
   }
   // Em Three, a ordem das linhas do plano segue de +Y para −Y.
   for(let j=0;j<g.index.count;j+=3){
    const I=g.index.array;[I[j+1],I[j+2]]=[I[j+2],I[j+1]]
   }
   g.computeVertexNormals();
   for(let j=0;j<7;j++)peca(pas,g,j%2?0x6c8ca2:0x66889f,0,0,0,1,1,1,0,tau*j/7)
  }
  rotor();
  // A moldura de mira acompanha a escolha do usuário. Jamais identifica a resposta esperada.
  for(const s of lados)for(const k of lados){
   bloco(mira,0xffffff,s*1.489,2.174,k*2.147,.783,.046,.106);
   bloco(mira,0xffffff,s*1.869,2.174,k*1.77,.106,.046,.86)
  }
  const [rotulo,atlas]=tela(1152,288);
  rotulo.textBaseline='middle';rotulo.textAlign='center';rotulo.font='900 268px Arial, sans-serif';
  for(let i=0;i<3;i++){
   const x=(i-1)*5,u=i*384;
   rotulo.fillStyle='#032332';rotulo.fillRect(u,0,384,288);
   rotulo.strokeStyle='#56f7e2';rotulo.lineWidth=12;rotulo.strokeRect(u+9,9,366,270);
   rotulo.fillStyle='#ffffff';rotulo.fillText(placas[i],u+192,161,315);
   const rec=[(u+1)/1152,1/288,382/1152,286/288];
   peca(placa,plano,0xffffff,x,2.143,1.571,1.358,.973,1,-pi/2,0,0,rec);
   bloco(luzes,agua,x,1.326,2.112,.089,.065,.009);
   bloco(luzes,agua,x,1.723,2.084,.803,.068,.032)
  }
  // A imagem infravermelha colore somente o equipamento. As regiões de
  // brilho, o traçado da serpentina e a textura das pás são ilustrativos.
  function termograma(){
   return new T.ShaderMaterial({
    vertexColors:true,uniforms:{nivel:{value:.5}},
    vertexShader:`
     varying vec3 p;
     varying float borda;
     void main(){
      p=position;
      borda=(.44+.86*dot(color,vec3(.3,.54,.16)))*(.78+.22*abs(normal.y));
      gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);
     }`,
    fragmentShader:`
     varying vec3 p;
     varying float borda;
     uniform float nivel;
     vec3 paleta(float v){
      vec3 c=mix(vec3(.013,.33,1.),vec3(.169,.007,.86),smoothstep(0.,.285,v));
      c=mix(c,vec3(.923,.009,.306),smoothstep(.26,.56,v));
      c=mix(c,vec3(1.,.207,.011),smoothstep(.53,.761,v));
      return mix(c,vec3(1.5,1.27,.261),smoothstep(.755,1.,v));
     }
     void main(){
      float r=length(p.xz);
      float centro=exp(-1.22*r*r);
      float serpentina=.78*exp(-16.*(p.z+1.67)*(p.z+1.67));
      float detalhe=.14*centro+.11*serpentina-.03*r+.03*(borda-.7);
      float v=clamp(.055+.83*nivel+(.5+.5*nivel)*detalhe,0.,1.);
      gl_FragColor=vec4(paleta(v)*borda*(.95+.37*centro),1.);
      #include <colorspace_fragment>
     }`
   })
  }
  malha('Tablado',geometria(corpo),deck);
  malha('Rede',geometria(andaime),estrutura,raiz,true);
  malha('Balizas',geometria(luzes),balizas);
  malha('Placas',geometria(placa),new T.MeshBasicMaterial({map:atlas}));
  const geom=geometria(maquina),gRotor=geometria(pas);
  const unidades=Array.from(placas,(letra,i)=>{
   const x=(i-1)*5,visor=termograma();
   const bloco=malha('Módulo '+letra,geom,lataria,raiz,true);
   const rotor=malha('Rotor '+letra,gRotor,helices);
   bloco.position.x=x;rotor.position.set(x,2.122,-.14);
   return {bloco,rotor,visor}
  });
  const marco=malha('Foco',geometria(mira),new T.MeshBasicMaterial());
  function atualizar(t,{termico=false,noite=false,foco=-1,niveis=[],feito=false}={}){
   estrutura.envMap=lataria.envMap=helices.envMap=noite?escuro:dia;
   const luz=termico?.36:1;
   estrutura.color.setScalar(luz);piso.color.setScalar(luz);deck.color.setScalar(luz);
   balizas.color.setScalar(termico?.28:noite?1.69:.87);
   const fill=noite&&!termico;
   lataria.emissive.setHex(fill?0x19262e:0);
   helices.emissive.setHex(fill?0x1a2f38:0);
   piso.emissive.setHex(fill?0x101824:0);
   for(let i=0;i<3;i++){
    const {bloco,rotor,visor}=unidades[i];
    visor.uniforms.nivel.value=Math.max(0,Math.min(1,niveis[i]??.5));
    bloco.material=termico?visor:lataria;
    rotor.material=termico?visor:helices;
    rotor.rotation.y=-t*4.7+i*.816
   }
   marco.visible=Number.isInteger(foco)&&foco>=0&&foco<=2;
   if(marco.visible){
    marco.position.x=(foco-1)*5;
    marco.material.color.setHex(feito?0x27ff9b:termico?0xffffff:0x55fff2).multiplyScalar(1.72)
   }
  }
  atualizar(0);
  return {raiz,atualizar}
 }
 return {criar}
})();
