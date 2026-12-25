'use strict';
// Atlas de Costa Clara. Metros em planta, volumes de maquete em altura.
// As vias e os lotes vêm de mundo.js. Nenhum recurso é emprestado da cena de jogo.
const costa25=(()=>{
 const {PI,cos,sin,abs,min,max,sqrt}=Math,volta=2*PI;
 function suave(a,b,x){
  const t=max(0,min(1,(x-a)/(b-a)));return t*t*(3-2*t)
 }
 // Mesma curva de horizonte.js, inclusive nos dois braços que fecham a baía.
 function praia(z){
  const a=abs(z);
  return 45+suave(296,399,a)*(189+13*sin(.031*z)+12*cos(.047*z)+5*sin(.078*z))
    +suave(480,920,a)*(95*sin(.011*z)-89)
 }
 function serra(x,z){
  const a=max(abs(z)-493,-x-523),u=x+.39*z,v=z-.23*x;
  const crista=51+22*sin(.021*v+.41*cos(.031*u))+19*cos(u*.024)
   +10*sin(.052*u+.034*v)+5*cos(.12*v+.102*u)+36*cos(.012*x-.006*z)*suave(43,320,a);
  return -.35+suave(0,180,a)*max(0,crista)*suave(0,119,praia(z)-x)
 }
 const ilhas=[[412,-487,112,287,84,.29],[551,-160,69,101,41,-.51],
              [782,202,228,269,96,.45],[386,336,116,152,63,-.32],[655,663,287,102,86,.34]];
 // Um só chão, com borda submersa. As ilhas têm um vértice central compartilhado.
 function relevo(){
  const p=[],dist=[],f=[];
  const ponto=(x,y,z,d)=>{p.push(x,y,z);dist.push(d)};
  const xs=[-4200,-2450,-1660];
  for(let x=-1390;x< -10;x+=x< -950?43:x< -515?18:38)xs.push(x);
  let anterior=0;
  for(let z=-4200;z<=4200;){
   const l=praia(z),k=dist.length;
   for(const x of xs)ponto(x,serra(x,z),z,l-x);
   for(let j=0;j<10;j++){
    const x=(l-9)*j/10;ponto(x,serra(x,z),z,l-x)
   }
   for(const d of [9,4,1,-3])ponto(l-d,-.35-1.8*suave(-3,3,-d),z,d);
   if(k){
    const n=k-anterior;
    for(let a=k+1;a<dist.length;a++)f.push(a-n-1,a-1,a,a-n-1,a,a-n)
   }
   anterior=k;
   const b=abs(z);
   z+=b>1500?268:b>970?47:b>491?18:b>268?4:18
  }
  for(const [x,z,w,d,h,ang] of ilhas){
   const o=dist.length,passos=62,aneis=14;
   for(let i=0;i<=aneis;i++)for(let j=0;j<(i?passos:1);j++){
    const a=volta*j/passos,t=i/aneis,r=t*(1+.097*cos(a*4+ang)+.083*sin(a*9+ang)+.032*cos(a*16));
    const u=w*r*cos(a),v=d*r*sin(a);
    const pico=(cx,cz,rx,rz)=>Math.exp(-((u/w-cx)**2/rx+(v/d-cz)**2/rz));
    const y=.12+.56*pico(.097,-.236,.194,.289)+.56*pico(-.252,.331,.17,.153)
     +.31*pico(.46,.2,.09,.176)+.095*sin(.047*v+ang)+.048*cos(.082*u-.031*v);
    ponto(x+u*cos(ang)-v*sin(ang),-1.6+h*max(.12,y)*(1-suave(.56,1,t)),z+v*cos(ang)+u*sin(ang),(1-t)*min(w,d));
    if(i){
     const base=o+1+(i-1)*passos,b=base+j,c=base+(j+1)%passos;
     if(i===1)f.push(o,c,b);else f.push(b-passos,c,b,b-passos,c-passos,c)
    }
   }
  }
  const g=new T.BufferGeometry();
  g.setAttribute('position',new T.Float32BufferAttribute(p,3));
  g.setAttribute('distancia',new T.Float32BufferAttribute(dist,1));
  g.setIndex(f);g.computeVertexNormals();return g
 }
 // Projeção paralela de telhados e copas sobre o chão. Os canais guardam
 // altura no raio do sol, oclusão de contato e luz difusa das luminárias.
 function luzFixa(){
  const n=1024,p=new Uint8Array(n*n*4),mapa=new T.DataTexture(p,n,n);
  mapa.magFilter=mapa.minFilter=T.LinearFilter;mapa.needsUpdate=true;
  function halo(x,z,w,d,intensidade,canal=1){
   const a=x+650,b=z+512,x1=min(n,Math.ceil(a+w)),z1=min(n,Math.ceil(b+d));
   for(let i=max(0,Math.floor(b-d));i<z1;i++){
    const v=1-((i+.5-b)/d)**2;
    for(let j=max(0,Math.floor(a-w));j<x1;j++){
     const t=v-((j+.5-a)/w)**2;
     if(t>0){
      const k=4*(n*i+j)+canal;p[k]=max(p[k],255*intensidade*t*t)
     }
    }
   }
  }
  function sombra(x,z,w,d,h){
   const a=x+650,b=z+512,l=a-w/2,r=a+w/2,m=b-d/2,s=b+d/2;
   for(let i=max(0,Math.floor(m));i<min(n,s+.37*h);i++){
    const t=min(h,(i+.5-m)/.37),f=max(0,(i+.5-s)/.37);
    for(let j=max(0,Math.floor(l-.58*t));j<min(n,r-.58*f);j++){
     const altura=min(t,(r-j-.5)/.58),k=4*(n*i+j);
     if(altura>=f&&j+.5>=l-.58*altura)p[k]=max(p[k],min(255,altura*4))
    }
   }
   halo(x,z,w*1.12,d*1.12,.94)
  }
  return {mapa,sombra,halo}
 }
 const comum=`
  uniform float noite,tempo;
  uniform sampler2D luz,ruido;
  varying vec3 p;
  vec3 mapa(vec2 a){
   return texture2D(luz,(a+vec2(650.,512.))/1024.).rgb;
  }
  vec3 sombra(){
   vec3 solo=mapa(p.xz);
   float topo=mapa(p.xz+vec2(-.58,.37)*p.y).r*63.75;
   return vec3(smoothstep(.55,2.3,topo-p.y),solo.gb*(1.-smoothstep(.8,6.,p.y)));
  }
  vec3 afastar(vec3 c){
   float d=max(max(abs(p.z)-310.,-p.x-410.),p.x-270.);
   return mix(c,mix(vec3(.47,.69,.76),vec3(.065,.144,.25),noite),.16*smoothstep(0.,150.,d)+.52*smoothstep(155.,920.,d));
  }
  vec3 iluminar(vec3 c,vec3 n,vec3 s){
   float dia=max(0.,dot(n,vec3(.478,.824,-.305)));
   vec3 rebote=vec3(.17,.115,.065)*max(0.,n.z);
   vec3 sol=c*(vec3(.485,.568,.68)+rebote+dia*vec3(.70,.55,.33)*(1.-s.x))*(1.-s.y*.52);
   vec3 lua=c*vec3(.20,.285,.525)*(.8+.28*n.y+.18*n.z)+vec3(.013,.03,.093);
   lua+=vec3(.548,.28,.086)*s.z;
   return mix(sol,lua,noite);
  }
 `;
 function materiais(uniforms){
  const solo=new T.ShaderMaterial({uniforms,vertexShader:`
   attribute float distancia;
   varying vec3 p,n;varying float margem;
   void main(){
    p=position;n=normal;margem=distancia;
    gl_Position=projectionMatrix*viewMatrix*vec4(p,1.);
   }`,fragmentShader:comum+`
   varying vec3 n;varying float margem;
   void main(){
    vec3 a=texture2D(ruido,p.xz*.00039).rgb;
    vec3 b=texture2D(ruido,p.xz*.0058).rgb;
    vec3 normal=normalize(n+vec3(a.g-.5,0.,b.r-.5)*.13);
    float altura=mix(margem,min(margem,p.y*3.),step(265.,p.x));
    float borda=p.x>20.&&abs(p.z)<311.?26.:13.;
    float areia=1.-smoothstep(borda-4.,borda+1.,altura+(a.g-.5)*4.);
    vec3 mata=mix(vec3(.21,.447,.32),vec3(.555,.716,.408),smoothstep(.06,.94,.74*a.r+.26*b.r));
    float rocha=smoothstep(.22,.57,1.-normal.y+.14*b.g);
    vec3 pedra=mix(vec3(.38,.43,.43),vec3(.71,.61,.49),a.g);
    vec3 c=mix(mata,pedra,rocha);
    vec3 praia=mix(vec3(.80,.61,.42),vec3(1.,.87,.68),smoothstep(1.,6.,altura+3.*a.g));
    c=mix(c,praia,areia)+(.035*b.b-.017);
    gl_FragColor=vec4(afastar(iluminar(c,normal,sombra())),1.);
   }`});
  const agua=new T.ShaderMaterial({uniforms,vertexShader:`
   varying vec3 p;
   void main(){p=(modelMatrix*vec4(position,1.)).xyz;gl_Position=projectionMatrix*viewMatrix*vec4(p,1.);}
   `,fragmentShader:comum+`
   float costa(float z){
    return 45.+smoothstep(296.,399.,abs(z))*(189.+13.*sin(.031*z)+12.*cos(.047*z)+5.*sin(.078*z))
     +smoothstep(480.,920.,abs(z))*(95.*sin(.011*z)-89.);
   }
   float recife(vec2 centro,vec2 eixo,float angulo){
    vec2 q=p.xz-centro;
    float c=cos(angulo),s=sin(angulo);
    q=mat2(c,-s,s,c)*q/eixo;
    float f=length(q);
    if(f>1.27+241./min(eixo.x,eixo.y))return 300.;
    float a=atan(q.y,q.x+.00001);
    float r=1.+.097*cos(4.*a+angulo)+.083*sin(9.*a+angulo)+.032*cos(16.*a);
    return max(0.,(f/r-.952)*min(eixo.x,eixo.y));
   }
   void main(){
    float z=abs(p.z);
    float d=max(0.,p.x-costa(p.z))/(1.+1.85*smoothstep(294.,327.,z)*(1.-smoothstep(360.,400.,z)));
    if(p.x>122.){
     float fundo=d;
     ${ilhas.map(([x,z,w,d,a,g])=>'d=min(d,recife(vec2('+x+'.,'+z+'.),vec2('+w+'.,'+d+'.),'+g+'));').join('\n')}
     d=mix(fundo,d,smoothstep(122.,228.,p.x));
    }
    vec2 t=vec2(tempo*.0026,0.);
    vec3 a=texture2D(ruido,p.xz*vec2(.00059,.00041)+t*.064).rgb;
    vec3 b=texture2D(ruido,p.xz*vec2(.0038,.0019)+t+a.r*.027).rgb;
    vec3 c=texture2D(ruido,p.xz*vec2(.005,.022)-t*1.8+b.r*.021).rgb;
    float marea=d+32.*(a.r-.5)+9.*(b.r-.5);
    float canal=1.-smoothstep(8.,145.,marea);
    vec3 mar=mix(vec3(.048,.39,.58),vec3(.046,.742,.754),canal);
    mar=mix(mar,vec3(.48,.886,.786),1.-smoothstep(0.,40.,marea));
    vec3 cor=mix(mar,vec3(.021,.087,.194)+vec3(.02,.234,.23)*canal,noite);
    float crista=sin(d*.66+tempo*1.42+4.*a.g+2.3*b.r+.98*c.r);
    float surf=(1.-smoothstep(1.,31.,d))*smoothstep(.34,1.,crista)*(.48+.48*b.g);
    float ondulacao=.088*(a.g-.5)+.063*(b.g-.5)+.034*(c.b-.5);
    float sol=smoothstep(.69,.91,c.g+.13*(b.g-.5));
    float faixa=1.-smoothstep(0.,135.,abs(p.x-158.+p.z*.29+55.*(a.r-.5)));
    cor+=ondulacao+mix(vec3(1.,.98,.82),vec3(.32,.69,.84),noite)*sol*(.17+.61*faixa);
    cor=mix(cor,mix(vec3(.968,1.,.97),vec3(.202,.55,.615),noite),max(surf,.82*(1.-smoothstep(.1,2.4,d))));
    vec3 sombraMar=mapa(p.xz);
    cor*=1.-.49*sombraMar.g;
    cor+=noite*vec3(.86,.4,.107)*sombraMar.b*b.g;
    gl_FragColor=vec4(afastar(cor),1.);
   }`});
  // Parede clara, vidro contínuo, janelas de apartamentos e iluminação própria
  // compartilham os mesmos lotes instanciados. Cor final no espaço de exibição.
  const cidade=new T.ShaderMaterial({uniforms,vertexShader:`
   attribute float uso;
   varying float tipo;
   varying vec3 p,n,cor,local;
   void main(){
    mat4 modelo=modelMatrix*instanceMatrix;
    p=(modelo*vec4(position,1.)).xyz;
    mat3 m=mat3(modelo);
    n=normalize(m*(normal/vec3(dot(m[0],m[0]),dot(m[1],m[1]),dot(m[2],m[2]))));
    local=position;tipo=uso;cor=instanceColor;
    gl_Position=projectionMatrix*viewMatrix*vec4(p,1.);
   }`,fragmentShader:comum+`
   varying float tipo;varying vec3 n,cor,local;
   float hash(vec2 q){vec3 v=fract(q.xyx*vec3(.1031,.103,.0973));v+=dot(v,v.yzx+33.33);return fract((v.x+v.y)*v.z);}
   void main(){
    vec3 s=sombra(),c=cor,led=vec3(0.);
    if(tipo>.5&&tipo<3.5&&n.y<.5){
     vec2 u=vec2(abs(n.x)>.5?p.z:p.x,p.y);
     u/=vec2(tipo>1.5?3.3:4.4,2.86);
     vec2 f=abs(fract(u)-.5);
     float r=hash(floor(u)+floor(p.xz/42.));
     float esquadria=tipo>2.5?.454:tipo>1.5?.393:.284;
     float a=(1.-smoothstep(esquadria-.047,esquadria,f.x))*(1.-smoothstep(.25,.32,f.y));
     float brilho=clamp(.48+local.y*.68+(r-.5)*.43,0.,1.);
     vec3 vidro=mix(vec3(.068,.237,.34),vec3(.52,.753,.808),brilho);
     c=mix(c,vidro,a);
     c*=.85+.25*(local.y+.5);
     led=mix(vec3(.996,.671,.278),vec3(.631,.915,1.),step(.86,r))*a*step(.43,r)*(.41+.34*r);
    }
    if(tipo>4.5&&tipo<5.5){
     vec2 a=abs(mod(p.xz+50.,100.)-50.);
     float via=min(a.x,a.y);
     float trilha=smoothstep(.45,1.8,abs(mod(via,4.9)-2.45));
     c+=.035*trilha+.038*(texture2D(ruido,p.xz*.017).g-.5);
     c*=1.-.29*smoothstep(8.,10.,via);
     c+=noite*vec3(.041,.113,.19);
    }
    if(tipo>6.5){
     float linha=abs(fract(p.y*1.38)-.5);
     c*=.91+.23*n.x+.21*max(n.z,0.)-.10*(1.-smoothstep(.04,.17,linha));
    }
    vec3 saida=iluminar(c,n,s)+led*noite;
    if(tipo>3.5&&tipo<4.5)saida=mix(c*.94,c*1.12,noite);
    if(tipo>5.5&&tipo<6.5)saida=mix(saida,c*.76,noite);
    gl_FragColor=vec4(afastar(saida),1.);
   }`});
  return {solo,agua,cidade}
 }
 function criar(tetos,ruasX,ruasZ){
  const cena=new T.Scene(),{mapa,sombra,halo}=luzFixa();
  cena.name='Atlas · Costa Clara';cena.background=new T.Color(0x296e93);
  let estado=819733;
  const sorte=()=>{estado=(Math.imul(estado,1664525)+1013904223)>>>0;return estado/4294967296};
  const um=a=>a[Math.floor(sorte()*a.length)];
  const r=128,ruido=new T.DataTexture(Uint8Array.from({length:r*r*4},()=>Math.floor(sorte()*256)),r,r);
  ruido.wrapS=ruido.wrapT=T.RepeatWrapping;ruido.generateMipmaps=true;
  ruido.magFilter=T.LinearFilter;ruido.minFilter=T.LinearMipmapLinearFilter;ruido.needsUpdate=true;
  const noite={value:0},tempo={value:0};
  const mat=materiais({luz:{value:mapa},ruido:{value:ruido},noite,tempo});
  const terra=new T.Mesh(relevo(),mat.solo),mar=new T.Mesh(new T.PlaneGeometry(9000,9000),mat.agua);
  terra.name='Costa e ilhas';mar.name='Baía';mar.rotation.x=-PI/2;mar.position.y=-1.2;
  cena.add(terra,mar);
  const branco=0xfff4da,marfim=0xffefd0,azul=0x174862,vidro=0x237c93,
   coral=0xf25c40,ambar=0xffba4d,oceano=0x21b7af,creme=0xfffbe8;
  const tintas=[coral,ambar,oceano,0xef7865,0x1b83ad];
  const pedra=[0x677879,0x637072,0x9b9483,0xada796,0x46595d];
  const verdes=[0x77b646,0x329c6e,0x97c855,0x3c8e64,0x58a953];
  const cubo=new T.BoxGeometry(),placa=new T.PlaneGeometry().rotateX(-PI/2);
  const copa=new T.IcosahedronGeometry(1),cil=new T.CylinderGeometry(1,1,1,12);
  const cone=new T.ConeGeometry(1,1,12);
  // Quatro águas, com cumeeira curta.
  const telha=new T.CylinderGeometry(.22,1,1,4,1,false,PI/4).scale(Math.SQRT1_2,1,Math.SQRT1_2);
  const lotes=new Map(),pose=new T.Object3D(),cor=new T.Color();
  let grupo=cena;
  function lote(g){
   if(!lotes.has(grupo))lotes.set(grupo,new Map());
   const l=lotes.get(grupo);
   if(!l.has(g))l.set(g,[]);
   return l.get(g)
  }
  function por(g,c,x,y,z,w,h,d,t=0,ry=0,rz=0,rx=0){
   lote(g).push({c,x,y,z,w,h,d,t,ry,rz,rx})
  }
  function unir(){
   for(const [pai,conjunto] of lotes)for(const [geo,itens] of conjunto){
    const g=geo.clone(),m=new T.InstancedMesh(g,mat.cidade,itens.length),uso=[];
    itens.forEach(({c,x,y,z,w,h,d,t,ry,rz,rx},i)=>{
     pose.position.set(x,y,z);pose.scale.set(w,h,d);pose.rotation.set(rx,ry,rz,'YXZ');pose.updateMatrix();
     m.setMatrixAt(i,pose.matrix);m.setColorAt(i,cor.set(c).convertLinearToSRGB());uso.push(t)
    });
    g.setAttribute('uso',new T.InstancedBufferAttribute(new Float32Array(uso),1));
    m.name=pai===cena?'Costa · '+geo.type:pai.name+' · '+geo.type;pai.add(m)
   }
   lotes.clear()
  }
  const bloco=(...p)=>por(cubo,...p),disco=(c,x,y,z,r,h,t=0)=>por(cil,c,x,y,z,r,h,r,t);
  const piso=(c,x,y,z,w,d,t=0,a=0)=>por(placa,c,x,y,z,w,1,d,t,a);
  function luz(x,z,r=9,forca=.89){halo(x,z,r,r,forca,2)}
  function arvore(x,z,r=3,y=.13){
   const h=r*1.41;
   bloco(0x835536,x,y+.5*h,z,r*.31,h,r*.31);
   por(copa,um(verdes),x,y+h,z,r,r*1.18,r,0,sorte()*volta);
   halo(x-r*.77,z+r*.43,r*1.94,r*1.62,.94)
  }
  // Folhas de perfil quebrado, cada fronde tem uma nervura central.
  const folhas=(()=>{
   const p=[];
   for(let j=0;j<9;j++){
    const a=volta*j/9,h=j%2?.55:.31,b=j%2?.17:-.32;
    const v=(r,y,w=0)=>[r*cos(a)-w*sin(a),y,r*sin(a)+w*cos(a)];
    const o=v(0,0),q=v(.48,h),l=v(.51,h-.14,.19),m=v(.51,h-.14,-.19),f=v(1,b);
    p.push(...o,...l,...q,...o,...q,...m,...l,...f,...q,...q,...f,...m)
   }
   const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.computeVertexNormals();
   return g
  })();
  function palma(x,z,r=4.7,y=.1){
   const h=r*2.23;
   bloco(0x99653e,x-.37,y+h/2,z,.64,h,.64,0,0,.066);
   por(folhas,um([0x498d39,0x6fba33,0x3a9048]),x-.74,h+y-.08,z,r,r,r,0,sorte()*volta);
   halo(x-h*.58,z+h*.37,r*1.22,r*1.22,.63)
  }
  // Extensão dirigível e marcações em ambos os sentidos, sem faces sobrepostas.
  const oeste=ruasX[0],leste=ruasX.at(-1),norte=ruasZ[0],sul=ruasZ.at(-1);
  const cx=(oeste+leste)/2,cz=(norte+sul)/2,w=leste-oeste+20,d=sul-norte+20;
  bloco(0x91ba68,cx,-.32,cz,w+18,.48,d+18);
  piso(0x354555,cx,0,cz,w,d,5);
  function arvoreDeRua(x,z,r){
   if(typeof plantas56!=='undefined'&&plantas56.abertura(x,z,r*.42)){
    // Consome a mesma cor e o mesmo giro previstos para a copa, de modo
    // que a abertura de uma passagem não mude o restante da miniatura.
    sorte();sorte();return
   }
   arvore(x,z,r)
  }
  for(let i=1;i<ruasX.length;i++)for(let j=1;j<ruasZ.length;j++){
   const x=(ruasX[i-1]+ruasX[i])/2,z=(ruasZ[j-1]+ruasZ[j])/2;
   bloco(0xe0cfad,x,.07,z,80,.23,80);
   piso(0xb2c578,x,.196,z,73.8,73.8);
   for(const s of [-1,1]){
    piso(marfim,x+.1+s*39.45,.202,z,.56,79);
    piso(marfim,x,.202,z+s*39.45,78,.56);
    for(let j=-2;j<=2;j++){
     arvoreDeRua(x+s*35.8,z+j*16.8,2.5+sorte()*1.65);
     if(abs(j)<2)arvoreDeRua(x+j*16.8,z+s*35.8,2.8+sorte()*1.34)
    }
   }
  }
  for(const [horizontal,linhas,cruza] of [[false,ruasX,ruasZ],[true,ruasZ,ruasX]]){
   for(const a of linhas)for(let i=1;i<cruza.length;i++){
    const b=(cruza[i-1]+cruza[i])/2;
    function risca(c,u,v,w,d,t=0,y=.035){
     if(horizontal)piso(c,b+v,y,a+u,d,w,t);else piso(c,a+u,y,b+v,w,d,t)
    }
    risca(0xffc66b,0,0,.56,70,6);
    for(const s of [-1,1]){
     risca(0xe3e0d3,s*9.28,0,.32,79,6);
     for(let j=-30;j<=30;j+=10)risca(0xdddeda,s*4.8,j,.28,4.2,6);
     for(let j=-8;j<=8;j+=2)risca(0xd9ded8,j,s*37.1,.99,3.2,6);
     const x=horizontal?b+s*25:a+s*10.65,z=horizontal?a+s*10.65:b+s*25;
     bloco(0x2d5364,x,2.5,z,.3,5,.3);bloco(0xffd689,x,5.1,z,1.36,.64,1.36,4);
     luz(x,z,14)
    }
   }
  }
  bloco(0xe9d9b9,15,.02,0,10,.32,624);
  piso(0xd77250,12,.21,0,2.24,624);
  for(let z=-306;z<=306;z+=9){
   piso(branco,12,.246,z,.18,3,6);
   if(z< -114||z> -70)palma(17.7,z,3.72+sorte()*1.85,.12);
   if(z%18===0)luz(16,z,12)
  }
  // Torres do núcleo, skyline exterior e telhados. As alturas do jogo incluem
  // folga para antenas. A escala menor no atlas mantém visíveis as travessas.
  const paredes=[0xfff1d6,0x74b9bd,0xb6dcda,0xddd9c7,0xf0b870,0x609bb5,0xdaedf2,0xffe1bc];
  const lajes=[0xefdbb6,0xf7e9d5,0xb2c7c3,0x6899a8,0xa3c9c9,0xffdfb2];
  const telhados=[0xd46140,0xc05737,0xf09561,0x228892,0x457390,0x47a4a0];
  function predio({x,z,w,d,h}){
   const dentro=x>oeste&&x<leste&&z>norte&&z<sul;
   const solar=x===-133&&z===233;
   const H=solar?16:max(4,(h-3)*.58),W=w*2-4.24,D=d*2-3.3;
   const estilo=1+Math.floor(sorte()*3),parede=um(paredes),teto=um(lajes);
   const baixo=H<11.7,alto=H>25;
   const cor=estilo===3?um([0x5c95b1,0x4a95a1,0x296d8e]):parede;
   if(!dentro)bloco(0xb9bea5,x,-.2,z,W+3,.48,D+3);
   bloco(azul,x,1.19,z,W+.9,2.45,D+.9,2);
   bloco(cor,x,(H+2.3)/2,z,W,H-2.3,D,estilo);
   bloco(branco,x,H,z,W+1.1,.81,D+1.1);
   piso(teto,x,H+.43,z,W-1.34,D-1.34);
   sombra(x,z,W,D,H+.44);
   if(solar)return;
   if(dentro){
    bloco(um([0xfff6de,0xfd8457,0x43b4b1,0xf2ba54]),x,2.58,z,W+2,.76,D+2);
    if(alto||estilo===2){
     for(let y=5.71;y<H-1.4;y+=5.72)bloco(branco,x,y,z,W+1.3,.56,D+1.3);
     for(const lado of [-1,1])bloco(0xf9ead2,x+lado*(W/2-1),H/2,z,1.66,H,D+.65)
    }
   }
   if((baixo||x< -300)&&sorte()<.74){
    por(telha,um(telhados),x,H+2.91,z,W+2.4,5.28,D+2.4,7);
    bloco(um([azul,branco,0x924435]),x,H+5.52,z,W*.226,.46,D*.226);
    return
   }
   if(x===-167&&z===267){
    disco(azul,x,H+.53,z,11,.13);disco(ambar,x,H+.62,z,10,.13,6);
    disco(0x315d72,x,H+.71,z,9.1,.13);
    for(const i of [-1,1])piso(creme,x+i*2.96,H+.81,z,1.8,11,6);
    piso(creme,x,H+.81,z,4.38,1.88,6);return
   }
   const modo=Math.floor(sorte()*5),lado=sorte()<.5?-1:1;
   const a=x-W*.21*lado,b=z-D*.185;
   blocoTecnico(a,b,H,W,D);
   if(!dentro)return;
   if(modo===0||x> -70&&modo<3){
    const px=x+W*.22*lado,pz=z+D*.094;
    bloco(0xc18552,px,H+.57,pz,W*.411,.33,D*.60);
    piso(0x8de4e0,px,H+.77,pz,W*.354,D*.53,6);
    piso(0x1ab9c6,px,H+.81,pz,W*.29,D*.47);
    for(let i=0;i<3;i++)piso(branco,x-W*(.072+.111*i)*lado,H+.61,z+D*.253,W*.063,D*.18);
    arvore(x+W*.26*lado,z-D*.32,1.87,H+.43)
   }else if(modo===1){
    // Terraço ajardinado, bancos e pérgola.
    piso(0x84bb6c,x,H+.47,z+D*.22,W*.75,D*.31);
    for(let j=0;j<3;j++){
     arvore(x+(j-1)*W*.24,z+D*.24,1.74+sorte()*.52,H+.46);
     bloco(0xbd7442,x+W*.24*lado,H+1.24,z-D*(.281-.1*j),W*.34,1.68,.95)
    }
   }else if(modo===2){
    // Lanternim de vidro e parapeito.
    bloco(branco,x+W*.183*lado,H+1.1,z,W*.33,1.31,D*.78);
    for(let j=0;j<4;j++)bloco(0x4d8ba8,x+W*.183*lado,H+1.92,z+D*(.266-.178*j),W*.273,.57,D*.153);
    bloco(teto,x-W*.24*lado,H+.64,z+D*.242,W*.28,.38,D*.21)
   }else{
    for(let j=0;j<3;j++)for(let k=0;k<2;k++){
     const X=x+W*(j*.27-.28),Z=z+D*(k*.136+.16);
     bloco(0x226389,X,H+.91,Z,W*.249,.43,D*.111,0,0,0,-.18)
    }
   }
   if(alto&&sorte()<.55){
    antena(a,b,H+3.44,5.9)
   }
  }
  function blocoTecnico(x,z,h,w,d){
   bloco(0x819499,x,h+.49,z,w*.43,.16,d*.397);
   bloco(0x93a5aa,x,h+1.83,z,w*.34,2.68,d*.335);
   bloco(0xfff1d7,x,h+3.24,z,w*.37,.43,d*.36);
   for(const s of [-1,1])disco(0x437082,x+s*w*.083,h+3.54,z,w*.069,.28)
  }
  function antena(x,z,y,h){
   bloco(azul,x,y+h/2,z,.49,h,.49);
   bloco(0xff4936,x,y+h,z,.84,.94,.84,4)
  }
  if(typeof plantas56!=='undefined')plantas56.atlas({por,bloco,piso,luz,sombra,copa});
  for(const teto of tetos)if(!(teto.x===-346&&teto.z===-47||teto.x===-132&&teto.z===226||
     teto.x===38&&teto.z===-92||teto.x===31&&teto.z===-231))predio(teto);
  // Cinturão verde e pequenos caminhos de serviço, além das avenidas.
  for(const s of [-1,1]){
   piso(0xbfbc99,-197,-.17,s*345,595,5.1);
   for(let i=0;i<105;i++)arvore(-485+sorte()*554,s*(323+sorte()*18),2.9+sorte()*5.5,-.4);
   for(let i=0;i<83;i++)arvore(-454+sorte()*612,s*(469+sorte()*19),3.7+sorte()*7.2,-.4)
  }
  for(let i=0;i<135;i++)arvore(-444+sorte()*29,sorte()*633-316,3.4+sorte()*6.4,-.4);
  // Alamedas no limite do atlas e maciços irregulares de mata nas encostas.
  piso(0xb9ba97,-439,-.17,0,4.8,685);
  for(const s of [-1,1])for(let i=0;i<6;i++){
   const x=-413+i*93;
   piso(0xc5c49c,x,-.18,s*364,2.7,72);
   for(let j=0;j<7;j++)arvore(x+sorte()*14+6,s*(351+22*sorte()),2.8+sorte()*4.35,-.41)
  }
  for(let i=0;i<56;i++){
   const zona=i%3,s=i%2?1:-1;
   const x=zona?-512+sorte()*624:-486-sorte()*78,z=zona?s*(406+sorte()*116):sorte()*859-430;
   for(let j=0;j<9;j++){
    const a=x+sorte()*34-17,b=z+sorte()*44-22,y=serra(a,b);
    if(y>16||a>praia(b)-24||tetos.some(t=>abs(t.x-a)<t.w+4&&abs(t.z-b)<t.d+4))continue;
    arvore(a,b,3.6+sorte()*7.6,y-1.46)
   }
  }
  // Torre do hangar, chaminés e cúpula do Instituto Solar.
  bloco(branco,-346,10,-47,7,20,7);
  disco(azul,-346,20,-47,7.8,3.5);disco(0x86e7f5,-346,21,-47,8,1,6);
  disco(branco,-346,22,-47,8.6,1.1);antena(-346,-47,22,6);
  for(let x=-270;x<=-236;x+=17){
   disco(0x6b8997,x,12,145,3.44,24);
   for(let k=0;k<3;k++)disco(k%2?branco:coral,x,21+k*1.5,145,3.54,1.53);
   disco(0x2c455b,x,24.89,145,2.53,.27);
   bloco(azul,x,14,138,.84,12,.84)
  }
  bloco(0xdf8855,-253,19.8,138,37,1,1);
  disco(azul,-132,14,226,11.4,28);
  por(new T.SphereGeometry(1,15,7,0,volta,0,PI/2),0x52bed1,-132,28,226,11.51,10,11.51);
  for(let y=20;y<29;y+=3)disco(0x80ece4,-132,y,226,11.63,.61,6);
  const arco=new T.TorusGeometry(11.56,.24,4,21,PI);
  for(let i=0;i<8;i++)por(arco,creme,-132,28,226,1,.873,1,0,i*PI/8);
  sombra(-132,226,20,20,32);
  // Cais, plataformas dos balões e ancoradouro.
  function tablado(x,z,w,d){
   bloco(0x79523b,x,-.35,z,w,2.5,d);
   const num=Math.round(w/1.5);
   for(let i=0;i<num;i++)piso(um([0xc28454,0xe29d63,0xd49663]),x+((i+.5)/num-.5)*w,.94,z,w/num*.95,d);
   for(const s of [-1,1]){
    for(let i=-w/2+1.5;i<w/2;i+=5.2){
     const a=x+i,b=z+s*(d/2-.46);
     bloco(azul,a,.51,b,.57,3.9,.57);
     bloco(0xffd088,a,2.55,b,.69,.48,.69,4);luz(a,b,7,.8)
    }
    bloco(marfim,x,1.81,z+s*(d/2-.46),w,.26,.26)
   }
   halo(x,z,w*.86,d*1.1,.9)
  }
  tablado(48.6,-162,54,5.3);tablado(61,275,82.4,5.28);
  for(const s of [-1,1]){
   const z=255*s,x=122;
   tablado(x,z,40,44);
   for(const k of [-1,1]){
    for(let i=-1;i<=1;i+=2){
     bloco(azul,x+k*17,3.27,z+i*17,.68,6,.68);
     bloco(0xffd76c,x+k*17,6.93,z+i*17,2.54,1,.9,4)
    }
   }
   for(let j=0;j<3;j++)disco([azul,ambar,0x166785][j],x,1.12+j*.24,z,10.1-j,.33,j===1?6:0);
   for(let j=0;j<8;j++){
    const a=volta*j/8;
    bloco(0xffd591,x+6.6*sin(a),1.81,z+6.6*cos(a),.68,.29,2.2,6,a)
   }
   disco(coral,x,1.86,z,3.22,.34,6);
   for(let j=0;j<3;j++)bloco([ambar,azul,coral][j],x+13.3,2.67,z+j*3.6-4,4.9,3,3.26)
  }
  // Farol nas pedras e faixa iluminada do canal.
  for(let j=0;j<31;j++){
   const a=2.4*j,d=sqrt(j)*1.49;
   por(copa,um(pedra),31+d*cos(a),.14,-231+d*sin(a),3.3,2.61+sorte(),2.9,0,a)
  }
  disco(azul,31,2.7,-231,5.38,2);
  for(let i=0;i<6;i++){
   const y=5.7+i*4.04;
   disco(i%2?coral:creme,31,y,-231,4.56-i*.34,4.07);
   for(const s of [-1,1])bloco(azul,31+(4.55-i*.34)*s,y,-231,.32,1.94,.92)
  }
  disco(azul,31,28.2,-231,4.34,1.03);disco(0xffe58e,31,30.48,-231,2.51,4.14,4);
  for(let i=0;i<8;i++)bloco(azul,31+2.6*cos(i*PI/4),30.5,-231+2.6*sin(i*PI/4),.47,4.1,.47);
  disco(azul,31,33,-231,3.69,.84);
  por(cone,coral,31,35,-231,3.93,3.45,3.93);antena(31,-231,36,2.3);
  sombra(31,-231,7,7,31);luz(31,-231,19);
  const feixe=new T.Mesh(new T.ConeGeometry(10,83,12,1,true).rotateZ(PI/2).translate(41.5,0,0),
   new T.ShaderMaterial({transparent:true,depthWrite:false,blending:T.AdditiveBlending,
    vertexShader:`varying float queda;void main(){
     queda=1.-position.x/83.;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
    fragmentShader:`varying float queda;void main(){gl_FragColor=vec4(1.,.87,.58,.41*queda*queda);}`}));
  feixe.name='Feixe do farol';feixe.position.set(31,30.5,-231);cena.add(feixe);
  // Guarda-sóis, toalhas e barracas.
  for(let z=-299;z<305;z+=12.3){
   if(abs(z+231)<16||abs(z+162)<9||abs(z-275)<9||abs(z+92)<28)continue;
   for(let x of [27,38]){
    if(sorte()<.28)continue;
    const c=um(tintas),b=z+sorte()*3;
    bloco(0xbc8652,x,1,b,.33,2.7,.33);
    por(cone,c,x,2.8,b,3.25,1.25,3.25);disco(branco,x,3.25,b,.76,.4);
    piso(branco,x+2.4,-.25,b+3.1,3.94,1.46);
    halo(x-1.4,b+.61,4.8,4.8,.63)
   }
  }
  for(const z of [-277,-196,-45,77,183,232]){
   bloco(marfim,24,1.72,z,7,4,9);
   por(telha,um(tintas),24,5.02,z,9,2.7,11);sombra(24,z,8,10,5)
  }
  // A roda gira em torno do próprio eixo. A animação não altera o jogo.
  tablado(38,-92,36,42);
  for(const s of [-1,1])for(const r of [-1,1])bloco(vidro,38+6*s,14,-92+5*r,2,29,1.8,0,-.32,.42*s);
  const parque=new T.Group(),roda=new T.Group();
  parque.name='Parque das Marés';parque.position.set(38,26.8,-92);parque.rotation.y=-.32;
  roda.name='Roda-gigante';parque.add(roda);cena.add(parque);grupo=roda;
  const aro=new T.TorusGeometry(19,.59,5,56);
  for(const s of [-1,1]){
   por(aro,creme,0,0,1.92*s,1,1,1,6);
   por(aro,ambar,0,0,1.93*s,.863,.863,.84,4)
  }
  for(let j=0;j<24;j++){
   const a=j*PI/12,x=19*cos(a),y=19*sin(a);
   if(j<12)bloco(branco,0,0,0,37,.39,.39,6,0,a);
   // Cápsulas envidraçadas com anéis de apoio e luzes nas duas faces.
   por(cil,vidro,x,y,0,1.72,3.65,1.72,6,0,0,PI/2);
   for(const s of [-1,1]){
    por(cil,tintas[j%tintas.length],x,y,s*1.31,1.79,.65,1.79,6,0,0,PI/2);
    por(cil,creme,x,y,s*1.91,1.13,.43,1.13,6,0,0,PI/2)
   }
   por(cil,0xffec8d,x,y,0,.63,5.17,.63,4,0,0,PI/2)
  }
  por(cil,coral,0,0,0,3.52,10.5,3.52,6,0,0,PI/2);
  // Veleiros. A seção curva afina na proa e as velas têm cores alternadas.
  const frota=new T.Group();frota.name='Veleiros';cena.add(frota);grupo=frota;
  const vela=new T.BufferGeometry(),p=[];
  function face(a,b,c){p.push(...a,...b,...c,...c,...b,...a)}
  for(const s of [-1,1]){
   function pano(i,j){
    const u=i/4,v=j/3,r=u*(1-v);
    return [s*(.17+6.16*r),v*(s>0?13.8:15.3)+(1-v)*(1.79-.48*u),1.39*sin(u*PI)*(1-v)+.52*r]
   }
   for(let i=0;i<4;i++)for(let j=0;j<3;j++){
    face(pano(i,j),pano(i+1,j),pano(i,j+1));
    if(j<2)face(pano(i+1,j),pano(i+1,j+1),pano(i,j+1))
   }
  }
  vela.setAttribute('position',new T.Float32BufferAttribute(p,3));vela.computeVertexNormals();
  // Casco de maquete independente, com uma cor por instância e a proa afilada.
  const cascoAtlas=new T.BufferGeometry();p.length=0;
  const perfilBarco=[[-8.49,.08],[-6.72,1.01],[-3.14,1.99],[.43,2.14],[4.89,2.03],[7.16,1.54]];
  const quina=(i,s,k=1)=>[perfilBarco[i][0],k-.5,perfilBarco[i][1]*s*(.57+.43*k)];
  for(let j=0;j<perfilBarco.length-1;j++){
   face(quina(j,-1),quina(j,1),quina(j+1,1));face(quina(j,-1),quina(j+1,1),quina(j+1,-1));
   for(const s of [-1,1]){
    face(quina(j,s),quina(j+1,s),quina(j+1,s,0));face(quina(j,s),quina(j+1,s,0),quina(j,s,0))
   }
  }
  for(const j of [0,5]){
   face(quina(j,1),quina(j,-1),quina(j,-1,0));face(quina(j,-1,0),quina(j,1,0),quina(j,1))
  }
  cascoAtlas.setAttribute('position',new T.Float32BufferAttribute(p,3));cascoAtlas.computeVertexNormals();
  for(let j=0;j<19;j++){
   const x=155+sorte()*126,z=-283+j*31.8+sorte()*9,a=sorte()*2.4-.9,k=.64+.59*sorte();
   const c=um(tintas);
   por(cascoAtlas,c,x,-.29*k,z,k,2.1*k,k,6,a);
   bloco(creme,x,.979*k,z,8.3*k,.48*k,3.28*k,6,a);
   bloco(vidro,x,1.472*k,z,7.71*k,.547*k,2.68*k,6,a);
   bloco(creme,x,1.84*k,z,7.88*k,.23*k,2.92*k,6,a);
   bloco(marfim,x,8*k,z,.32*k,16.2*k,.32*k);
   por(vela,j%4?creme:c,x,1*k,z,k,k,k,6,a);
   bloco(ambar,x,16.35*k,z,.67*k,.67*k,.67*k,4);
   // Caixilhos, retranca e amuradas usam o lote de maquetes. Os pontos
   // são locais ao casco; nenhuma peça consome a sequência do atlas.
   function bordo(x0,y0,z0,w,h,d,cor){
    bloco(cor,x+(x0*cos(a)+z0*sin(a))*k,y0*k,z+(z0*cos(a)-x0*sin(a))*k,w*k,h*k,d*k,6,a)
   }
   bordo(3.114,2.313,0,6.272,.142,.142,creme);
   for(const s of [-1,1]){
    for(let j=-3;j<=3;j++)bordo(j*1.042,1.482,s*1.34,.129,.618,.102,creme);
    bordo(.174,.913,s*1.892,7.723,.198,.144,marfim);
    for(const u of [-1,1])bordo(u*2.18,.547,s*2.053,.314,.74,.219,creme);
    bordo(5.922,1.011,s*1.171,1.476,.573,.337,marfim)
   }
   for(const s of [-1,1])bloco(s>0?0xff7251:0x51e4bb,x+sin(a)*s*1.32*k,2.102*k,z+cos(a)*s*1.32*k,.43*k,.35*k,.37*k,4,a);
   halo(x-.99,z+.77,11*k,9*k,.75)
  }
  unir();
  // Estado local do Atlas antes de gerar as faixas da r55b. Separar esta
  // sequência da decoração evita mover ou repintar o trânsito em miniatura
  // quando um prédio é substituído por outro lote.
  estado=998541170;
  // As três matrizes de cada miniatura conservam o centro, a fase e a
  // orientação das faixas. As peças compartilham um único lote dinâmico.
  const faixas=[];
  for(const [longitudinal,linhas] of [[true,ruasX],[false,ruasZ]])for(const a of linhas){
   const l=longitudinal?sul-norte:leste-oeste;
   // Cruzamentos espaçados em 100 m. A meia quadra de diferença entre
   // os dois fluxos mantém livre a faixa transversal quando os carros passam.
   for(let i=0;i<l/74;i++){
    const fase=100*Math.floor(i/2)+(longitudinal?11:61)+20*sorte();
    faixas.push({longitudinal,a,l,direcao:i%2?1:-1,fase,cor:um([creme,...tintas])})
   }
  }
  const partes=faixas.length*3,geo=new T.BufferGeometry(),carena=[],pneus=[];
  function triangulo(a,b,c,r=0){carena.push(...a,...b,...c);pneus.push(r,r,r)}
  function perfil(x,y,z){
   return [[x,y,z-.066],[x-.09,y,z],[-x+.09,y,z],[-x,y,z-.066],
    [-x,y,-z+.066],[-x+.09,y,-z],[x-.09,y,-z],[x,y,-z+.066]]
  }
  const aros=[perfil(.472,-.416,.473),perfil(.494,-.247,.499),
   perfil(.5,.219,.5),perfil(.476,.428,.474),perfil(.413,.5,.421)];
  for(let j=0;j<8;j++){
   const k=(j+1)%8;
   for(let i=0;i<aros.length-1;i++){
    const a=aros[i],b=aros[i+1];
    triangulo(a[j],b[j],a[k]);triangulo(a[k],b[j],b[k])
   }
   triangulo([0,.516,0],aros[4][k],aros[4][j]);
   for(const s of [-1,1])for(const z of [-.304,.304]){
    const borda=i=>[s*.507,-.239+.333*cos(i*PI/4),z+.069*sin(i*PI/4)];
    triangulo([s*.514,-.239,z],borda(s*j),borda(s*k),1)
   }
  }
  geo.setAttribute('position',new T.Float32BufferAttribute(carena,3));
  geo.setAttribute('roda',new T.Float32BufferAttribute(pneus,1));geo.computeVertexNormals();
  const miniaturas=new T.ShaderMaterial({uniforms:mat.cidade.uniforms,vertexShader:`
   attribute float uso,roda;
   attribute vec3 direcao;
   attribute vec3 tinta;
   varying float tipo,pneu;
   varying vec3 p,n,q,cor,verniz;
   void main(){
    mat2 giro=mat2(direcao.y,-direcao.x,direcao.x,direcao.y);
    mat4 modelo=modelMatrix*instanceMatrix;
    vec3 ponto=position;
    if(uso>.5&&roda>.5)ponto=vec3(0.);
    if(uso>.5&&uso<1.5){
     float a=clamp(ponto.y+.45,0.,1.);
     // Compacto, sedã e perua, sem alterar as dimensões da base.
     ponto.xz*=vec2(1.-.12*a,1.-.39*a+direcao.z*.098);
     ponto.z-=.06*a+.056*direcao.z;
     ponto.y+=a*direcao.z*.14;
    }
    q=ponto;
    ponto.xz=giro*ponto.xz;
    p=(modelo*vec4(ponto,1.)).xyz;
    n=normal;n.xz=giro*normal.xz;
    tipo=uso;pneu=roda;cor=instanceColor;verniz=tinta;
    gl_Position=projectionMatrix*viewMatrix*vec4(p,1.);
   }`,fragmentShader:comum+`
   varying float tipo,pneu;
   varying vec3 n,q,cor,verniz;
   void main(){
    vec3 c=cor;float lampada=0.;
    if(pneu>.5){
     vec2 r=vec2((q.y+.239)*3.,(abs(q.z)-.304)*14.5);
     float raio=length(r);
     float raios=abs(cos(atan(r.y,r.x+.0001)*3.));
     float aro57=(1.-smoothstep(.55,.66,raio))*max(1.-smoothstep(.12,.24,raio),
        max(smoothstep(.43,.53,raio),smoothstep(.52,.74,raios)));
     c=mix(vec3(.072,.089,.128),vec3(.69,.74,.77),aro57);
    }else if(tipo>1.5){
     lampada=smoothstep(.242,.268,abs(q.x));
     c=mix(vec3(.08,.16,.18),c,lampada);
     if(abs(q.y-.19)<.043)c+=vec3(.34,.43,.47)*(1.-lampada);
    }else if(tipo>.5){
     c+=vec3(.079,.166,.243)*(q.y+.42);
     if(n.y>.91||abs(q.z+.061)<.017)c=verniz;
     if(q.y<-.278)c=mix(c,vec3(.64,.72,.76),.58);
     if(abs(q.x)>.399&&abs(q.z-.147)<.008)c*=.46;
    }else{
     c*=.89+.20*q.y;
     if(q.y<-.19)c*=.49;
     if(abs(q.x)>.479&&abs(q.y+.112)<.019)c*=.46;
     if(q.z>.435&&abs(q.x)<.215&&q.y>.075&&q.y<.286)c*=.32;
     if(q.y>.431&&abs(abs(q.x)-.291)<.014)c*=.62;
     if(abs(q.x)>.48&&q.y>-.17){
      if(abs(q.z+.039)<.004)c*=.54;
      if(abs(q.y-.222)<.024&&abs(abs(q.z)-.14)<.029)c=vec3(.73,.79,.86);
     }
     if(q.z<-.431&&abs(q.x)>.183&&q.y>.023&&q.y<.326){
      c=vec3(1.,.154,.084);lampada=1.;
     }
     if(q.z<-.472&&abs(q.x)<.122&&abs(q.y+.055)<.082)c=vec3(.85,.85,.79);
    }
    gl_FragColor=vec4(afastar(mix(iluminar(c,n,sombra()),c*(.92+.29*noite),lampada)),1.);
   }`});
  const carros=new T.InstancedMesh(geo,miniaturas,partes),frentes=[],pinturas=[];
  carros.name='Fluxo das vias';carros.frustumCulled=false;
  carros.instanceMatrix.setUsage(T.DynamicDrawUsage);
  geo.setAttribute('uso',new T.InstancedBufferAttribute(Float32Array.from({length:partes},(_,i)=>i%3),1));
  faixas.forEach((f,i)=>{
   [f.cor,azul,0xffe29b].forEach((c,j)=>{
    carros.setColorAt(3*i+j,cor.set(c).convertLinearToSRGB());
    frentes.push(f.longitudinal?0:f.direcao,f.longitudinal?f.direcao:0,(i%3)-1);
    pinturas.push(...cor.set(f.cor).convertLinearToSRGB().toArray())
   })
  });
  geo.setAttribute('direcao',new T.InstancedBufferAttribute(Float32Array.from(frentes),3));
  geo.setAttribute('tinta',new T.InstancedBufferAttribute(Float32Array.from(pinturas),3));
  cena.add(carros);
  function transito(t){
   let i=0;
   for(const {longitudinal,a,l,direcao,fase} of faixas){
    const u=a+(longitudinal?-1:1)*direcao*5.9;
    const v=(longitudinal?cz:cx)+direcao*((fase+t*8.4)%l-l/2);
    function parte(h,dist,w,b,d){
     const q=v+dist*direcao;
     pose.position.set(longitudinal?u:q,h,longitudinal?q:u);
     pose.scale.set(longitudinal?w:d,b,longitudinal?d:w);
     pose.updateMatrix();carros.setMatrixAt(i++,pose.matrix)
    }
    parte(.68,0,2.49,1.14,5.61);parte(1.39,-.22,2.07,.57,3.26);parte(.79,2.84,1.97,.37,.28)
   }
   carros.instanceMatrix.needsUpdate=true
  }
  pose.rotation.set(0,0,0);
  function quadro(segundos,calmo,escuro){
   const t=calmo?0:segundos;
   noite.value=escuro?1:0;tempo.value=t;
   roda.rotation.z=t*.093;feixe.visible=!!escuro;feixe.rotation.y=.64*t;
   frota.position.y=.21*sin(1.52*t);frota.position.x=1.21*sin(.36*t);
   transito(t)
  }
  quadro(0,true,false);
  return {cena,quadro}
 }
 return {criar}
})();
