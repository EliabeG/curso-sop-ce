'use strict';
// Arquivo da Orla • Central de água gelada. Eixo vertical Y, atendimento em +Z.
// Os movimentos são ilustrativos. As únicas leituras são as texturas fornecidas pela missão.
const maquinasOrla=(()=>{
 function criar(cena,telas){
  const {PI,sin,cos,min,max}=Math,TAU=2*PI,V=(...v)=>new T.Vector3(...v);
  const X=V(1,0,0),Y=V(0,1,0),Z=V(0,0,1),lados=[-1,1];
  const tinta=0x176778,petroleo=0x123b4d,esmalte=0x158994,azul=0x2083ba,espuma=0x9ec9ca;
  const preto=0x131f26,grafite=0x2c414b,borracha=0x202b31,claro=0xe6e3d8;
  const prata=0xc6d2d5,ferro=0x89979b,escuro=0x54636b,cobre=0xcd7140,latao=0xd7ac59;
  const frio=0x0e9da6,quente=0xc4542b,mel=0xf3aa35;
  const movimentos=[],estados=[],geometrias=new Map(),grupos=new Map();
  const metalicas=new Set([prata,ferro,escuro,cobre,latao]);
  // Microtextura das chapas em aço escovado e da pintura epóxi.
  function rugosidade(){
   const pixels=new Uint8Array(128*128*4);
   for(let y=0;y<128;y++)for(let x=0;x<128;x++){
    const v=181+34*sin(y*37.149+x*.13)+21*sin(x*.715+y*3.112)+17*cos(x*3.429+y*1.139);
    const k=(y*128+x)*4;pixels[k]=pixels[k+1]=pixels[k+2]=v;pixels[k+3]=255;
   }
   const t=new T.DataTexture(pixels,128,128);
   t.wrapS=t.wrapT=T.RepeatWrapping;t.generateMipmaps=true;t.magFilter=T.LinearFilter;
   t.minFilter=T.LinearMipmapLinearFilter;t.needsUpdate=true;
   return t;
  }
  const escova=rugosidade();
  function acabamento(metalness,roughness){
   return new T.MeshStandardMaterial({vertexColors:true,metalness,roughness,roughnessMap:escova});
  }
  const inox=acabamento(.761,.414),pintura=acabamento(.283,.536),isolamento=acabamento(.09,.945);
  function textura(w,h,desenhar){
   const cv=document.createElement('canvas');cv.width=w;cv.height=h;
   desenhar(cv.getContext('2d'),w,h);
   const mapa=new T.CanvasTexture(cv);mapa.colorSpace=T.SRGBColorSpace;mapa.anisotropy=4;return mapa;
  }
  const perfurado=textura(128,128,(c,w,h)=>{
   c.fillStyle='#56717c';c.fillRect(0,0,w,h);
   for(let j=-1;j<9;j++)for(let k=-1;k<9;k++){
    const x=k*16+(j%2)*8,y=j*16;
    c.globalCompositeOperation='source-over';
    c.beginPath();c.arc(x,y+1,5.9,0,TAU);c.fillStyle='#a3b0b4';c.fill();
    c.globalCompositeOperation='destination-out';
    c.beginPath();c.arc(x,y,5.45,0,TAU);c.fill();
   }
  });
  perfurado.wrapS=perfurado.wrapT=T.RepeatWrapping;perfurado.repeat.set(4,4);
  const crivo=new T.MeshStandardMaterial({map:perfurado,alphaTest:.48,metalness:.62,roughness:.44,side:T.DoubleSide});
  const barra=textura(256,64,(c,w,h)=>{
   c.fillStyle='#e7a73c';c.fillRect(0,0,w,h);
   c.strokeStyle='#19303c';c.lineWidth=24;
   for(let j=-1;j<5;j++){c.beginPath();c.moveTo(j*64-16,h);c.lineTo(j*64+21,0);c.stroke()}
  });
  const listras=new T.MeshStandardMaterial({map:barra,roughness:.6});
  const luzLeve=textura(128,128,c=>{
   const g=c.createRadialGradient(64,64,0,64,64,64);
   g.addColorStop(0,'rgba(255,255,255,1)');g.addColorStop(.44,'rgba(255,255,255,.32)');g.addColorStop(1,'rgba(255,255,255,0)');
   c.fillStyle=g;c.fillRect(0,0,128,128);
  });
  function grupo(p,nome,x=0,y=0,z=0){
   const o=new T.Group();o.name=nome;o.position.set(x,y,z);p.add(o);return o
  }
  function forma(chave,f){
   if(!geometrias.has(chave))geometrias.set(chave,f());
   return geometrias.get(chave);
  }
  // Pré-transforma posições, UVs, cores e normais por subconjunto rígido.
  // Cada acabamento ocupa uma chamada, independentemente do total de ferragens.
  function peca(p,ge,tom,x,y,z,material){
   const m=material||(metalicas.has(tom)?inox:tom===borracha?isolamento:pintura);
   if(!grupos.has(p))grupos.set(p,new Map());
   const lotes=grupos.get(p);
   if(!lotes.has(m))lotes.set(m,[]);
   const o=new T.Object3D();o.position.set(x,y,z);
   lotes.get(m).push({ge,o,cor:new T.Color(tom)});return o
  }
  function montar(){
   const q=V(),nm=new T.Matrix3();
   for(const [pai,lotes] of grupos)for(const [material,lista] of lotes){
    const g=new T.BufferGeometry(),idx=[],p=[],n=[],uv=[],cor=[];
    for(const {ge,o,cor:c} of lista){
     const a=ge.attributes,ini=p.length/3;
     o.updateMatrix();nm.getNormalMatrix(o.matrix);
     for(let k=0;k<a.position.count;k++){
      q.fromBufferAttribute(a.position,k).applyMatrix4(o.matrix);p.push(q.x,q.y,q.z);
      q.fromBufferAttribute(a.normal,k).applyNormalMatrix(nm);n.push(q.x,q.y,q.z);
      uv.push(a.uv.getX(k),a.uv.getY(k));
      if(material.vertexColors)cor.push(c.r,c.g,c.b);
     }
     if(ge.index)for(const k of ge.index.array)idx.push(ini+k);
     else for(let k=0;k<a.position.count;k++)idx.push(ini+k);
    }
    g.setAttribute('position',new T.Float32BufferAttribute(p,3));
    g.setAttribute('normal',new T.Float32BufferAttribute(n,3));
    g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));
    if(cor.length)g.setAttribute('color',new T.Float32BufferAttribute(cor,3));
    g.setIndex(idx);g.computeBoundingSphere();
    const m=new T.Mesh(g,material);m.receiveShadow=true;
    m.castShadow=material===pintura||material===inox||material===isolamento;pai.add(m);
   }
   grupos.clear();geometrias.clear();
  }
  function caixa(p,c,x,y,z,w,h,d,r=0,m){
   const geo=forma(['b',w,h,d,r].join(),()=>{
    if(!r)return new T.BoxGeometry(w,h,d);
    const t=min(r,w*.46,h*.46,d*.46),g=new T.BoxGeometry(w,h,d,4,4,4);
    const lim=V(w/2-t,h/2-t,d/2-t),inf=lim.clone().negate(),v=V(),q=V();
    const a=g.attributes;
    for(let k=0;k<a.position.count;k++){
     v.fromBufferAttribute(a.position,k);
     for(const eixo of ['x','y','z'])if(Math.abs(v[eixo])<lim[eixo]+t*.5)v[eixo]=Math.sign(v[eixo])*lim[eixo];
     q.copy(v).clamp(inf,lim);v.sub(q).normalize();
     a.normal.setXYZ(k,v.x,v.y,v.z);q.addScaledVector(v,t);a.position.setXYZ(k,q.x,q.y,q.z);
    }
    return g;
   });
   return peca(p,geo,c,x,y,z,m)
  }
  function cilindro(p,c,x,y,z,r,h,eixo=Y,n=24,m){
   const g=forma('c'+n,()=>new T.CylinderGeometry(1,1,1,n));
   const o=peca(p,g,c,x,y,z,m);o.scale.set(r,h,r);
   o.quaternion.setFromUnitVectors(Y,eixo);return o
  }
  function aro(p,c,x,y,z,r,b,eixo=Z,n=32){
   const g=forma(['a',r,b,n].join(),()=>new T.TorusGeometry(r,b,6,n));
   const o=peca(p,g,c,x,y,z);o.quaternion.setFromUnitVectors(Z,eixo);return o
  }
  function domo(p,c,x,y,z,a,b,d){
   const o=peca(p,forma('o',()=>new T.SphereGeometry(1,20,10)),c,x,y,z);
   o.scale.set(a,b,d);return o
  }
  function tubo(p,c,r,pts,raio=.229){
   const v=pts.map(a=>V(...a)),curva=new T.CurvePath();let ini=v[0];
   for(let k=1;k<v.length-1;k++){
    const d1=v[k-1].clone().sub(v[k]),d2=v[k+1].clone().sub(v[k]);
    const b=min(raio,.49*d1.length(),.49*d2.length());
    const a=v[k].clone().addScaledVector(d1.normalize(),b),f=v[k].clone().addScaledVector(d2.normalize(),b);
    curva.add(new T.LineCurve3(ini,a));curva.add(new T.QuadraticBezierCurve3(a,v[k],f));ini=f;
   }
   curva.add(new T.LineCurve3(ini,v.at(-1)));
   return peca(p,new T.TubeGeometry(curva,pts.length*7,r,r>.085?18:10,false),c,0,0,0)
  }
  function porcas(p,x,y,z,r,eixo,n,b){
   for(let k=0;k<n;k++){
    const a=TAU*(k+.5)/n,u=cos(a)*r,v=sin(a)*r;
    const px=x+(eixo===X?0:u),py=y+(eixo===Y?0:eixo===X?u:v),pz=z+(eixo===Z?0:v);
    cilindro(p,prata,px,py,pz,b,b*1.572,eixo,6);
   }
  }
  function flange(p,x,y,z,r,eixo=Y,c=ferro,n=8){
   cilindro(p,c,x,y,z,r,.106,eixo);
   cilindro(p,borracha,x,y,z,r+.003,.012,eixo);
   const a=V(x,y,z).addScaledVector(eixo,.058);
   porcas(p,a.x,a.y,a.z,r*.806,eixo,n,min(.031,r*.129));
  }
  function face(p,m,x,y,z,w,h,nome){
   const o=new T.Mesh(new T.PlaneGeometry(w,h),m);o.position.set(x,y,z);
   o.name=nome;p.add(o);return o
  }
  function duto(p,x,y,z,w,h){
   return peca(p,forma(['p',w,h].join(),()=>new T.PlaneGeometry(w,h)),claro,x,y,z,crivo);
  }
  function placa(p,texto,x,y,z,w,h,cor='#e2fbf6',fundo='#102731'){
   const mapa=textura(512,112,(c,w,h)=>{
    c.fillStyle=fundo;c.fillRect(0,0,w,h);c.fillStyle=cor;
    c.fillRect(0,0,13,h);c.font='bold 74px Arial';c.textBaseline='middle';c.textAlign='center';
    c.fillText(texto,w*.518,h*.53,w*.888);
   });
   face(p,new T.MeshBasicMaterial({map:mapa,toneMapped:false}),x,y,z,w,h,texto);
  }
  // Longarinas, isoladores e drenos. O plano da leitura fica livre à frente
  // da moldura, sem vidro sobreposto ou segunda cópia da textura do chamador.
  function base(p,i){
   const luz=new T.MeshStandardMaterial({color:0xffac38,emissive:0xe67518,roughness:.29});
   const halo=new T.SpriteMaterial({map:luzLeve,transparent:true,depthWrite:false,blending:T.AdditiveBlending,opacity:.46});
   const estado={luz,halo,rotacao:0,ativo:false,tempo:0,anterior:null};
   estados.push(estado);
   for(const s of lados){
    caixa(p,petroleo,0,.191,.908*s,4.061,.194,.213,.032);
    caixa(p,ferro,0,.284,.908*s,4.078,.038,.235);
    caixa(p,petroleo,s*1.952,.195,0,.163,.197,1.8);
    for(const x of [-1.789,-.657,.657,1.789]){
     cilindro(p,borracha,x,.044,.908*s,.119,.088,Y,14);
     cilindro(p,ferro,x,.091,.908*s,.129,.016,Y,14);
     cilindro(p,prata,x,.306,.908*s,.042,.056,Y,6);
    }
    for(const x of [1.14,.447])caixa(p,grafite,x*s,.301,0,.208,.141,1.953,.019);
    for(let k=0;k<3;k++){
     const x=s*(.771+.524*k);
     peca(p,forma('banda',()=>new T.PlaneGeometry(.337,.093)),claro,x,.193,1.017,listras);
    }
   }
   caixa(p,escuro,0,.274,0,3.732,.043,1.573);
   caixa(p,ferro,0,.355,.881,.849,.092,.49,.021);
   caixa(p,petroleo,0,.829,.935,.283,.97,.225,.026);
   caixa(p,prata,0,.819,1.053,.182,.828,.03);
   for(let j=0;j<5;j++)caixa(p,escuro,0,.532+.068*j,1.072,.119,.017,.012);
   tubo(p,borracha,.035,[[.31,1.272,.954],[.31,.572,.936],[.36,.422,.891],[.742,.422,.77],[.86,.422,.467]],.155);
   caixa(p,escuro,.863,.363,.459,.196,.145,.192,.026);
   cilindro(p,ferro,.863,.441,.459,.061,.045,Y,8);
   for(const s of lados){
    cilindro(p,prata,s*.328,.416,.955,.033,.044,Y,6);
    cilindro(p,escuro,s*.168,1.105,.989,.053,.208,Y,8);
   }
   caixa(p,petroleo,0,1.48,1.063,1.468,.954,.35,.061);
   caixa(p,ferro,0,1.48,1.205,1.432,.893,.061,.026);
   caixa(p,preto,0,1.48,1.239,1.39,.839,.049,.023);
   for(const s of lados){
    for(const k of lados)cilindro(p,prata,.642*s,1.48+.351*k,1.268,.018,.011,Z,6);
    caixa(p,claro,.638*s,1.48,1.268,.018,.387,.009,.004,luz);
   }
   const mostrador=new T.MeshBasicMaterial({map:telas[i],toneMapped:false});
   face(p,mostrador,0,1.48,1.27,1.14,.6,'Mostrador');
   caixa(p,claro,0,1.112,1.266,.429,.017,.011,.004,luz);
   caixa(p,claro,0,1.847,1.266,.931,.015,.011,.004,luz);
   // Torre de sinalização baixa, fora da projeção do mostrador.
   const x=.624;
   cilindro(p,escuro,x,1.989,1.048,.064,.122);
   cilindro(p,preto,x,2.069,1.048,.087,.05);
   cilindro(p,claro,x,2.183,1.048,.078,.186,Y,24,luz);
   for(let j=0;j<3;j++)cilindro(p,prata,x,2.119+j*.066,1.048,.079,.006,Y,20);
   cilindro(p,preto,x,2.298,1.048,.085,.046);
   const brilho=new T.Sprite(halo);brilho.position.set(x,2.188,1.15);brilho.scale.set(.563,.618,1);p.add(brilho);
   return estado;
  }
  // As extensões da passarela se ligam à seção terminal de cada conjunto.
  function terminal(p,s,cor,y){
   const x=s*1.62;
   cilindro(p,cor,x,(y+3.30)*.5,-.86,.121,3.30-y);
   flange(p,x,3.114,-.86,.213,Y,ferro,6);
   for(const u of [3.231,3.271])cilindro(p,prata,x,u,-.86,.125,.023);
  }
  // Indicadores mecânicos protegidos em linha, sem graduação ou leitura simulada.
  function visor(p,estado,x,y,z,cor,sentido,r=.184){
   const a=grupo(p,'Indicador de circulação',x,y,z+.09);
   cilindro(p,grafite,x,y,z,r*1.15,.161,Z);
   cilindro(p,preto,x,y,z+.082,r,.016,Z);
   aro(p,latao,x,y,z+.112,r,.014);
   porcas(p,x,y,z+.093,r*1.067,Z,8,.012);
   for(let j=0;j<5;j++){
    const f=j*TAU/5;
    caixa(a,j===0?claro:cor,r*.536*cos(f),r*.536*sin(f),.018,r*.632,r*.196,.019).rotation.z=f+.323;
   }
   cilindro(a,petroleo,0,0,.023,.043,.03,Z,14);
   cilindro(p,prata,x,y,z+.147,.022,.019,Z,6);
   movimentos.push(()=>{a.rotation.z=sentido*estado.rotacao*.67});
  }
  // Hélices axiais atrás de uma grade fixa.
  function ventilador(p,estado,x,y,z,r,cor,sentido){
   cilindro(p,grafite,x,y,z-.115,r+.027,.132,Z,36);
   cilindro(p,preto,x,y,z-.043,r,.019,Z,36);
   const vent=grupo(p,'Ventilação',x,y,z);
   const modelo=forma('pa',()=>{
    const forma=new T.Shape();
    forma.moveTo(.12,-.05);forma.bezierCurveTo(.36,-.23,.65,-.16,.9,.071);
    forma.quadraticCurveTo(.904,.3,.784,.376);
    forma.bezierCurveTo(.441,.182,.386,.153,.12,.051);
    forma.lineTo(.12,-.05);
    return new T.ExtrudeGeometry(forma,{steps:1,depth:.035,curveSegments:6,bevelEnabled:false});
   });
   for(let j=0;j<7;j++){
    const pa=peca(vent,modelo,j===0?espuma:cor,0,0,0);
    pa.scale.set(r,r,r);pa.rotation.set(.102,0,j*TAU/7,'ZXY');
   }
   cilindro(vent,petroleo,0,0,.019,r*.261,.078,Z,24);
   cilindro(vent,claro,0,0,.061,r*.141,.022,Z,6);
   aro(p,ferro,x,y,z+.061,r+.011,.04);
   for(let j=1;j<=5;j++)aro(p,escuro,x,y,z+.085,r*(.144+.138*j),.009);
   for(const s of lados)caixa(p,ferro,x,y,z+.098,r*2,.026,.021).rotation.z=s*PI*.25;
   cilindro(p,ferro,x,y,z+.1,.062,.038,Z,6);
   movimentos.push(()=>{vent.rotation.z=sentido*estado.rotacao*1.58});
  }
  function bombas(p,estado){
   // Bombas centrífugas paralelas. O eixo é longitudinal e a sucção entra
   // por trás. As descargas superiores convergem para um único coletor.
   terminal(p,-1,frio,1.243);
   terminal(p,1,frio,2.661);
   tubo(p,frio,.121,[[-1.62,1.243,-.86],[-1.62,.937,-.86],[1.24,.937,-.86]]);
   tubo(p,frio,.121,[[-1.211,2.34,-.282],[1.62,2.34,-.282],[1.62,2.34,-.86],[1.62,2.661,-.86]]);
   cilindro(p,ferro,1.246,.937,-.86,.141,.03,X);
   for(const s of lados){
    const x=1.183*s,y=.937;
    caixa(p,petroleo,x,.436,.061,.84,.141,1.46,.028);
    caixa(p,tinta,x,.573,-.28,.62,.219,.694,.032);
    caixa(p,tinta,x,.601,.483,.616,.288,.518,.032);
    cilindro(p,frio,x,y,-.698,.118,.446,Z);flange(p,x,y,-.631,.198,Z);
    cilindro(p,tinta,x,y,-.273,.44,.367,Z,36);
    aro(p,esmalte,x,y,-.275,.346,.15,Z,42);
    flange(p,x,y,-.086,.386,Z,petroleo);
    cilindro(p,escuro,x,y,.029,.09,.287,Z);
    cilindro(p,mel,x,y,.042,.171,.266,Z,24);
    for(let j=0;j<6;j++)aro(p,preto,x,y,-.051+.034*j,.169,.009,Z,18);
    cilindro(p,tinta,x,y,.471,.316,.647,Z,36);
    for(let j=0;j<24;j++){
     const a=j*TAU/24;
     caixa(p,esmalte,x+.338*cos(a),y+.338*sin(a),.466,.078,.024,.49).rotation.z=a;
    }
    for(const k of lados)cilindro(p,petroleo,x,y,.466+.296*k,.361,.058,Z);
    caixa(p,petroleo,x,1.358,.393,.388,.195,.303,.022);
    caixa(p,ferro,x,1.459,.393,.411,.027,.342,.009);
    tubo(p,borracha,.026,[[x,1.383,.3],[x+.417*s,1.383,.3],[x+.442*s,.458,.3],[x+.442*s,.421,-.471]],.131);
    caixa(p,grafite,s*1.625,.361,-.47,.164,.139,.189,.024);
    ventilador(p,estado,x,y,.905,.315,esmalte,-1);
    cilindro(p,frio,x,1.789,-.282,.117,1.124);
    flange(p,x,1.49,-.282,.211);flange(p,x,2.113,-.282,.211);
    cilindro(p,cobre,x,1.807,-.277,.149,.386,Y,16);
    visor(p,estado,x,1.807,-.105,frio,1);
    cilindro(p,grafite,x,2.357,-.282,.145,.101);
    for(const b of lados)cilindro(p,prata,x+b*.334,.521,.666,.034,.042,Y,6);
    flange(p,.754*s,2.34,-.282,.191,X);
    flange(p,.773*s,.937,-.86,.189,X);
   }
   caixa(p,petroleo,0,2.656,-.296,1.282,.342,.077,.029);
   for(const s of lados)caixa(p,ferro,s*.409,2.49,-.298,.048,.287,.052);
   placa(p,'BOMBEAMENTO',0,2.655,-.254,1.203,.252);
  }
  function placas(p,estado){
   // Placas prensadas com juntas alternadas, tirantes e barras de sustentação.
   // Um par de bocais por corrente, sem comunicação entre os dois lados.
   caixa(p,preto,0,1.508,-.136,1.967,2.07,.949,.047);
   for(let j=0;j<35;j++){
    const x=(j-17)*.055;
    caixa(p,j%2?prata:ferro,x,1.514,-.127,.039,2.083,1.01);
    caixa(p,escuro,x,1.514,.384,.026,1.964,.026);
    for(const s of lados)caixa(p,prata,x,1.53+s*.524,.406,.029,.897,.012);
   }
   for(const s of lados){
    const x=1.073*s,c=s<0?quente:frio;
    caixa(p,petroleo,x,.394,-.147,.517,.135,1.55,.035);
    caixa(p,tinta,x,1.539,-.144,.212,2.229,1.351,.054);
    caixa(p,petroleo,x,1.544,.482,.243,2.023,.193,.028);
    caixa(p,c,x,1.551,.587,.159,1.941,.023,.009);
    for(const f of lados){
     for(const y of [.641,1.497,2.438]){
      const z=-.131+.698*f;
      if(s===1)cilindro(p,prata,0,y,z,.032,2.925,X,14);
      cilindro(p,escuro,x,y,z,.083,.359,X,12);
      cilindro(p,ferro,s*1.269,y,z,.091,.041,X,16);
      cilindro(p,prata,s*1.346,y,z,.07,.124,X,6);
     }
     for(const a of lados)cilindro(p,prata,x+a*.19,.474,-.147+f*.623,.046,.072,Y,6);
    }
    // Bocal superior ligado ao coletor, inferior voltado ao retorno traseiro.
    terminal(p,s,c,3.004);
    tubo(p,c,.121,[[s*1.11,2.097,.152],[s*1.62,2.097,.152],[s*1.62,2.857,.152],
     [s*1.62,2.857,-.86],[s*1.62,3.004,-.86]],.192);
    tubo(p,c,.121,[[s*1.11,.934,.152],[s*1.835,.934,.152],[s*1.835,.934,-1.219]],.288);
    for(const y of [.934,2.097]){
     flange(p,s*1.321,y,.152,.219,X);
     cilindro(p,ferro,s*1.197,y,.152,.212,.054,X);
    }
    flange(p,s*1.835,.934,-1.118,.203,Z);
    cilindro(p,ferro,s*1.835,.934,-1.219,.173,.047,Z);
    indicadorLateral(s,c);
   }
   function indicadorLateral(s,c){
    const x=s*1.62;
    cilindro(p,ferro,x,2.454,.152,.156,.319,Y,16);
    visor(p,estado,x,2.454,.31,c,s);
    for(const f of lados)cilindro(p,petroleo,x,2.454+f*.183,.152,.161,.04);
    caixa(p,c,x,1.677,.193,.743,.262,.103,.026);
    caixa(p,ferro,x,1.911,.147,.065,.353,.064);
    placa(p,s<0?'QUENTE':'FRIA',x,1.677,.249,.693,.176,'#ffffff',s<0?'#9d3d20':'#006575');
   }
   caixa(p,petroleo,0,2.655,-.194,2.789,.183,.297,.029);
   caixa(p,prata,0,2.751,-.194,2.82,.036,.321);
   caixa(p,tinta,0,2.787,.084,1.468,.295,.11,.023);
   placa(p,'TROCA POR PLACAS',0,2.787,.143,1.409,.224);
   for(const s of lados){
    caixa(p,ferro,.479*s,2.707,-.054,.06,.121,.331);
    caixa(p,petroleo,.906*s,2.803,-.218,.143,.154,.143,.022);
    aro(p,ferro,.906*s,2.938,-.218,.078,.024);
    caixa(p,escuro,s*.791,1.531,.467,.102,2.058,.078,.011);
   }
  }
  function chiller(p,estado){
   // Evaporador horizontal isolado. As conexões azuis levam água e os tubos
   // de menor diâmetro formam o circuito separado de refrigerante.
   const y=.811,z=-.063;
   cilindro(p,borracha,0,y,z,.415,2.598,X,40);
   for(const s of lados){
    const x=1.193*s;
    caixa(p,petroleo,s*.877,.475,z,.234,.256,.689,.037);
    cilindro(p,azul,x,y,z,.463,.244,X,36);
    flange(p,s*1.193,y,z,.48,X,petroleo,10);
    domo(p,tinta,s*1.309,y,z,.207,.429,.429);
    for(let j=0;j<2;j++)cilindro(p,ferro,s*(.404+j*.486),y,z,.424,.058,X,32);
    tubo(p,frio,.121,[[s*1.385,y,z],[s*1.62,y,z],[s*1.62,y,-.86],[s*1.62,1.193,-.86]],.225);
    terminal(p,s,frio,1.193);
    flange(p,s*1.62,1.318,-.86,.186);
    // Montantes duplos do condensador e pés travados no chassi.
    for(const d of lados){
     caixa(p,petroleo,s*1.798,1.228,-.166+d*.443,.087,1.772,.104,.015);
     caixa(p,ferro,s*1.798,.326,-.166+d*.443,.226,.069,.274);
    }
   }
   caixa(p,petroleo,0,1.911,-.105,3.766,.129,1.074,.025);
   caixa(p,grafite,0,2.541,-.136,3.624,1.206,.795,.059);
   caixa(p,espuma,0,3.163,-.136,3.721,.077,.91,.029);
   for(let j=-31;j<=31;j++)caixa(p,ferro,j*.055,2.547,.267,.011,1.043,.044);
   // Serpentina do condensador e ventiladores com proteção nos dois lados.
   const percurso=[];
   for(let j=0;j<10;j++){
    const s=j%2?-1:1;
    percurso.push([-1.681*s,3.043-.11*j,.321],[1.681*s,3.043-.11*j,.321]);
   }
   tubo(p,cobre,.029,percurso,.081);
   for(const s of lados){
    const x=.921*s;
    caixa(p,tinta,s*1.784,2.54,.307,.112,1.21,.209,.027);
    ventilador(p,estado,x,2.555,.513,.506,grafite,1);
    for(const f of lados){
     const xf=x+.674*f;
     caixa(p,preto,xf,2.54,.393,.198,1.033,.066);
     duto(p,xf,2.541,.429,.196,1.019);
     for(const k of lados)cilindro(p,prata,xf,2.54+k*.489,.443,.019,.019,Z,6);
    }
    duto(p,x,2.545,-.542,1.758,1.119).rotation.y=PI;
   }
   for(const s of lados)caixa(p,ferro,.235*s,3.097,.369,.04,.144,.235);
   caixa(p,grafite,0,2.954,.484,1.037,.253,.084,.017);
   placa(p,'CONDENSADOR',0,2.954,.533,.987,.178);
   // Compressor hermético e interligação das linhas de vapor e de líquido.
   const xc=-1.196;
   caixa(p,escuro,xc,1.272,.358,.77,.079,.738,.024);
   for(const x of [-1.426,-.966]){
    caixa(p,petroleo,x,.825,.624,.059,.884,.055);
    cilindro(p,prata,x,1.33,.634,.038,.042,Y,6);
   }
   cilindro(p,tinta,xc,1.539,.363,.309,.407,Y,36);
   domo(p,tinta,xc,1.728,.363,.311,.133,.311);
   aro(p,petroleo,xc,1.698,.363,.314,.021,Y);
   aro(p,prata,xc,1.376,.363,.314,.014,Y);
   caixa(p,preto,xc,1.537,.674,.579,.199,.061,.021);
   placa(p,'COMPRESSOR',xc,1.537,.709,.555,.117);
   tubo(p,borracha,.084,[[-.632,1.044,.127],[-.632,1.499,.127],[-1.022,1.499,.282]],.156);
   tubo(p,cobre,.043,[[-1.363,1.664,.365],[-1.959,1.664,.365],[-1.959,3.043,.321],[-1.681,3.043,.321]],.156);
   tubo(p,cobre,.039,[[-1.681,2.053,.321],[-1.829,2.053,.567],[-1.829,1.977,.79],
    [1.555,1.977,.79],[1.555,1.534,.489],[1.247,1.534,.489]],.135);
   cilindro(p,latao,1.187,1.539,.484,.103,.311,X,8);
   cilindro(p,latao,1.186,1.606,.484,.115,.175,Y,8);
   cilindro(p,preto,1.186,1.739,.484,.128,.122);
   cilindro(p,ferro,1.186,1.803,.484,.135,.025);
   tubo(p,cobre,.042,[[1.09,1.541,.484],[.786,1.541,.484],[.786,.957,.484],[.786,.957,.18]],.13);
   caixa(p,escuro,1.186,1.416,.508,.075,.218,.16);
   caixa(p,tinta,1.227,1.305,.595,.628,.181,.044,.013);
   placa(p,'EXPANSÃO',1.227,1.305,.621,.598,.114);
   caixa(p,tinta,.807,.776,.378,.634,.19,.065,.013);
   placa(p,'EVAPORADOR',.807,.776,.415,.601,.117);
  }
  const nomes=['Bombeamento de água','Trocador de placas','Resfriadora de água'];
  const montagem=[bombas,placas,chiller];
  for(let i=0;i<3;i++){
   const p=grupo(cena,nomes[i],(i-1)*5.7,0,-2.7);
   montagem[i](p,base(p,i));
  }
  montar();
  function atualizar(t,n){
   for(const [i,e] of estados.entries()){
    const dt=e.anterior===null?0:max(0,min(.15,t-e.anterior));
    e.anterior=t;
    const ok=i<n;
    if(ok!==e.ativo){e.tempo=ok?1:0;e.ativo=ok}
    e.tempo=max(0,e.tempo-dt*.813);
    const cor=ok?0x25f1a3:0xffa432;
    e.luz.color.setHex(cor);e.luz.emissive.setHex(cor);
    e.luz.emissiveIntensity=(ok?.669:.518)+e.tempo*1.03+.086*sin(t*2+i);
    e.halo.color.setHex(cor);e.halo.opacity=(ok?.394:.339)+.064*sin(t*3+i)+.437*e.tempo;
    e.rotacao+=dt*((ok?2.04:1.273)+4.11*e.tempo);
   }
   for(const aplicar of movimentos)aplicar();
  }
  atualizar(0,0);
  return {atualizar};
 }
 return {criar};
})();
