'use strict';
// Revanche da Brigada. A precipitação, a luz ambiente, as poças e o espelho
// projetivo pertencem a climaOrla. Só o brilho local e a água das rodas são novos.
const chuva34=(()=>{
 const lados=[-1,1],maxLuzes=36;
 const caminhao={farol:.917,frente:-3.24,lanterna:1.056,tras:3.103,eixo:1.76,dianteiro:-2.02,pneu:.963,guia:.86};
 const utilitario={farol:.69,frente:-2.323,lanterna:.684,tras:2.321,eixo:1.44,dianteiro:-1.44,pneu:.817,guia:.817};
 function rugosidade(){
  // Amostra periódica em coordenadas de rua para a difusão em pequenas ranhuras.
  let a=27934;
  const n=128,b=new Uint8Array(n*n*4);
  for(let i=0;i<b.length;i++){a=(Math.imul(a,1664525)+1013904223)>>>0;b[i]=i%4===3?255:a>>>24}
  const mapa=new T.DataTexture(b,n,n);
  mapa.wrapS=mapa.wrapT=T.RepeatWrapping;mapa.generateMipmaps=true;
  mapa.magFilter=T.LinearFilter;mapa.minFilter=T.LinearMipmapLinearFilter;mapa.needsUpdate=true;
  return mapa
 }
 function atributo(g,nome,n,k){
  const a=new T.BufferAttribute(new Float32Array(n*k),k);a.setUsage(T.DynamicDrawUsage);
  g.setAttribute(nome,a);return a
 }
 function paineis(n){
  const g=new T.BufferGeometry(),idx=[];
  for(let i=0;i<4*n;i+=4)idx.push(i,i+1,i+2,i+2,i+1,i+3);
  g.setIndex(idx);g.setDrawRange(0,0);return g
 }
 function camada(pai,nome,g,m,ordem,pontos=false){
  const o=pontos?new T.Points(g,m):new T.Mesh(g,m);
  o.name=nome;o.frustumCulled=false;o.renderOrder=ordem;pai.add(o);return o
 }
 function projetores(pai,mapa){
  const g=paineis(maxLuzes),pos=atributo(g,'position',maxLuzes*4,3),
    faixa=atributo(g,'faixa',maxLuzes*4,3),energia=atributo(g,'energia',maxLuzes*4,3);
  const mat=new T.ShaderMaterial({
   transparent:true,depthWrite:false,side:T.DoubleSide,blending:T.AdditiveBlending,
   uniforms:{textura:{value:mapa}},
   vertexShader:`
    attribute vec3 faixa,energia;varying vec3 foco,cor;varying vec2 piso;
    void main(){
     piso=position.xz;foco=faixa;cor=energia;
     gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);
    }`,
   fragmentShader:`
    uniform sampler2D textura;varying vec3 foco,cor;varying vec2 piso;
    void main(){
     vec3 grao=texture2D(textura,piso*.194).rgb;
     vec2 onda=texture2D(textura,piso*vec2(.035,.087)).rg;
     float t=foco.y,x=foco.x+.106*(grao.y-.5)+.073*(onda.g-.5);
     float borda=1.-smoothstep(.71,1.,abs(foco.x));
     float escuro=smoothstep(0.,.14,t)*(1.-smoothstep(.49,1.,t));
     float agua=.37+.95*grao.x+.29*onda.x;
     float linha=exp(-abs(x)*(10.+17.*grao.z));
     float halo=exp(-6.9*x*x);
     float bruma=halo*.28+linha*(.29+1.09*grao.y);
     if(foco.z>.5){
      float faixa=exp(-x*x/(.015+.34*t));
      bruma=faixa*(.89-.67*t)+.24*linha;
     }
     gl_FragColor=vec4(cor,clamp(bruma*escuro*borda*agua,0.,1.));
    }`
  });
  mat.forceSinglePass=true;
  camada(pai,'Reflexos da Brigada',g,mat,2);
  const tom=new T.Color(),aleta=new T.Color(),fria=new T.Color(0x3bb9ff),
   morna=new T.Color(0xffcf64),quente=new T.Color(0xff5a14);
  let num=0;
  // Faixa sobre o asfalto, orientada em direção ao observador ou no eixo do farol.
  function luz(x,z,dx,dz,l,h,cor,forca,feixe=0){
   if(forca<.007||num>=maxLuzes)return;
   tom.set(cor).multiplyScalar(forca);
   for(let i=0;i<4;i++){
    const u=i%2?1:-1,v=i<2?0:1,j=num*4+i;
    pos.setXYZ(j,x+dx*v*h+dz*l*u,.042,z+dz*v*h-dx*l*u);
    faixa.setXYZ(j,u,v,feixe);energia.setXYZ(j,tom.r,tom.g,tom.b)
   }
   num++
  }
  // O raio ao emissor virtual em y negativo cruza o piso em altura/(altura+olho).
  // Uma região rugosa espalha esse brilho em torno do ponto de interseção.
  function reflexo(x,y,z,l,cor,forca){
   let dx=camera.position.x-x,dz=camera.position.z-z;
   const d=Math.hypot(dx,dz);
   if(d<.25||d>65)return;
   dx/=d;dz/=d;
   const r=d*y/(camera.position.y+y),h=Math.max(1.8,Math.min(10,2.64*r));
   const u=r-h*.38;
   luz(x+dx*u,z+dz*u,dx,dz,l,h,cor,forca)
  }
  function veiculo(p,suv,estado,pulso,int){
   const m=suv?utilitario:caminhao,sen=Math.sin(p.yaw),cos=Math.cos(p.yaw);
   const dx=camera.position.x-p.x,dz=camera.position.z-p.z;
   const lado=(dx*cos-dz*sen)/Math.max(1,Math.hypot(dx,dz));
   const vista=(dx*sen+dz*cos)/Math.max(1,Math.hypot(dx,dz));
   const frente=Math.min(1,Math.max(0,.29-vista)),tras=Math.min(1,Math.max(0,.25+vista));
   for(const s of lados){
    const cor=s<0?suv?0x17e7df:0xff2816:0xffad18;
    const a=estado||suv?1-s*.50*pulso:0;
    const x=p.x+s*m.farol*cos+m.frente*sen,z=p.z-s*m.farol*sen+m.frente*cos;
    luz(x+sen*.36,z+cos*.36,-sen,-cos,2.82,10.8,0xc9eaff,(.126+.084*frente)*int,1);
    reflexo(x,suv?.832:.89,z,1.08,0xd8ffff,.86*frente*int);
    const u=p.x+s*m.lanterna*cos+m.tras*sen,w=p.z-s*m.lanterna*sen+m.tras*cos;
    reflexo(u,suv?.921:1.06,w,1.23,0xff2412,(p.freio?1.21:.74)*tras*int);
    const barra=suv?-.128:-2.084,e=suv?.423:.88;
    const vx=p.x+s*e*cos+barra*sen,vz=p.z-s*e*sen+barra*cos;
    reflexo(vx,suv?1.833:2.51,vz,1.84,cor,a*(.22+.67*frente+.31*Math.max(0,lado*s))*int);
    if(!suv)reflexo(p.x+s*.946*cos+2.703*sen,2.445,p.z-s*.946*sen+2.703*cos,1.52,cor,a*tras*.74*int);
    const ax=p.x+s*(suv?1.02:1.25)*cos-.45*sen,az=p.z-s*(suv?1.02:1.25)*sen-.45*cos;
    luz(ax,az,s*cos,-s*sen,2.83,2.38,cor,.264*a*int,1)
   }
  }
  return (d,t,{suv,secundario,noite,reduzido,rua,vitrine})=>{
   num=0;
   const int=noite?1:.72,pulso=reduzido?0:Math.sin(t*8);
   if(rua||vitrine){
    veiculo(d.p,suv,!d.s.fim,pulso,int);
    if(vitrine&&secundario)veiculo(secundario,!suv,!d.s.fim,pulso,int)
   }
   if(!vitrine){
    const {s}=d;
    for(let i=0;i<3;i++){
     const x=s.t.x+4*(i-1),z=s.t.z,q=s.resta[i]/s.cargas[i];
     if(q<.5)aleta.lerpColors(fria,morna,q*2);
     else aleta.lerpColors(morna,quente,q*2-1);
     reflexo(x,2.85,z,1.85,aleta,int*.37);
     for(const a of lados)reflexo(x+a*1.61,1.39,z,.72,0xffb733,int*.29)
    }
   }
   g.setDrawRange(0,num*6);pos.needsUpdate=faixa.needsUpdate=energia.needsUpdate=true
  }
 }
 function rodas(pai,mapa){
  // Os contatos com a pista ficam em coordenadas da rua. Ao virar ou frear,
  // cada par de sulcos continua onde foi aberto até a lâmina voltar a cobri-lo.
  const trechos=216,limite=864,tempo={value:0},anoitecer={value:0};
  const fita=paineis(trechos),vert=atributo(fita,'position',trechos*4,3),uv=atributo(fita,'rastro',trechos*4,3);
  const pista=new T.ShaderMaterial({
   transparent:true,depthWrite:false,side:T.DoubleSide,uniforms:{tempo,textura:{value:mapa},anoitecer},
   vertexShader:`
    attribute vec3 rastro;uniform float tempo;varying vec2 chao;varying vec3 marca;
    void main(){
     chao=position.xz;marca=vec3(rastro.x,tempo-rastro.y,rastro.z);
     gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);
    }`,
   fragmentShader:`
    uniform sampler2D textura;uniform float anoitecer;varying vec2 chao;varying vec3 marca;
    void main(){
     vec2 r=texture2D(textura,chao*.207).gb;
     float idade=marca.y,k=abs(marca.x+.061*(r.x-.5));
     float bordo=(1.-smoothstep(.01,.16,abs(k-.74)))*r.y;
     float sulco=.72+.28*cos(marca.x*17.5);
     float a=marca.z*(1.-smoothstep(.0,1.32,idade))*(1.-smoothstep(.71,.998,k));
     vec3 cor=mix(vec3(.032,.052,.077),vec3(.61,.82,.96),bordo);
     gl_FragColor=vec4(cor,a*(sulco*.55+bordo*.61)*(.91-.29*anoitecer));
    }`
  });
  pista.forceSinglePass=true;
  const trilha=camada(pai,'Sulcos molhados',fita,pista,1);
  const g=new T.BufferGeometry(),inicio=atributo(g,'position',limite,3),
   v=atributo(g,'impulso',limite,3),fase=atributo(g,'emissao',limite,3),tela={value:0};
  const spray=new T.ShaderMaterial({
   transparent:true,depthWrite:false,uniforms:{tempo,tela,anoitecer},
   vertexShader:`
    attribute vec3 impulso,emissao;uniform float tempo,tela,anoitecer;
    varying vec4 tom;
    void main(){
     float t=max(0.,tempo-emissao.x);
     vec3 p=position+t*impulso;p.y-=4.905*t*t;
     float halo=step(.06,emissao.y);
     float a=(1.-smoothstep(.018,.53,t))*smoothstep(.002,.068,p.y);
     vec4 olho=modelViewMatrix*vec4(p,1.);
     gl_Position=projectionMatrix*olho;
     gl_PointSize=clamp(tela*emissao.y*(1.+halo*t*3.6)/max(-olho.z,.1),1.,79.);
     tom=vec4(mix(vec3(.81,.91,.96),vec3(.41,.63,.81),anoitecer),a*emissao.z*(1.-.76*halo));
    }`,
   fragmentShader:`
    varying vec4 tom;
    void main(){
     vec2 r=gl_PointCoord-.5;
     gl_FragColor=vec4(tom.rgb,tom.a*exp(-dot(r,r)*14.));
    }`
  });
  const gotas=camada(pai,'Spray das rodas',g,spray,4,true);
  abrigo58.proteger(gotas,'p');
  let seq=0,n=0,anterior=null,semente=29;
  function aleatorio(){semente=(Math.imul(semente,1664525)+1013904223)>>>0;return semente/4294967296}
  function zerar(){
   seq=n=0;anterior=null;semente=29;
   trilha.visible=gotas.visible=false;g.setDrawRange(0,0);fita.setDrawRange(0,0)
  }
  function desenhar(x,z,ang,idade,peso,m,dir,vel,economico){
   const sen=Math.sin(ang),cos=Math.cos(ang),eixo=dir>0?m.eixo:m.dianteiro,bitola=dir>0?m.pneu:m.guia;
   for(const s of lados){
    const u=x+s*bitola*cos+eixo*sen,w=z-s*bitola*sen+eixo*cos;
    const j=seq%trechos*4;
    const largura=m===utilitario?.18:.21;
    const k=(seq+trechos-2)%trechos*4;
    if(seq>=2){
     for(let a=0;a<2;a++){
      vert.copyAt(j+a,vert,k+a+2);
      uv.copyAt(j+a,uv,k+a+2)
     }
    }
    for(let i=0;i<2;i++){
     const b=2*i-1;
     vert.setXYZ(j+2+i,u+b*largura*cos,.035,w-b*largura*sen);
     uv.setXYZ(j+2+i,b,idade,peso);
     if(seq<2){vert.copyAt(j+i,vert,j+2+i);uv.copyAt(j+i,uv,j+2+i)}
    }
    seq++;
    // O primeiro eixo afasta a película para os lados. Uma parcela da
    // velocidade da viatura acompanha o aerossol entre os dois eixos.
    for(let a=0;a<(economico?3:7);a++){
     const j=n++%limite,f=aleatorio(),abre=a%3===1,nevoa=a<2;
     const lado=s*(1.48+aleatorio()*(abre?5.43:4.32))*peso;
     const fundo=dir*(1.61+aleatorio()*2.84)*peso-vel*(abre?.36:.21);
     const ex=abre?(dir>0?m.dianteiro:m.eixo):eixo;
     const bx=s*((abre?(dir>0?m.guia:m.pneu):bitola)+aleatorio()*.128);
     inicio.setXYZ(j,x+bx*cos+ex*sen,.073,z-bx*sen+ex*cos);
     v.setXYZ(j,lado*cos+fundo*sen,.24+(1.53+f*2.55)*peso,fundo*cos-lado*sen);
     fase.setXYZ(j,idade,nevoa?.53:.022+.036*f,peso*(.48+aleatorio()*.4))
    }
   }
  }
  zerar();
  return {zerar,atualizar(d,t,dt,{suv,noite,reduzido,rua,vitrine}){
   if(!rua||vitrine||reduzido){if(anterior)zerar();return}
   const {p}=d;
   const dist=anterior?Math.hypot(p.x-anterior.x,p.z-anterior.z):0;
   const dir=p.v<0?-1:1;
   if(!anterior||dist>5||t<anterior.t||dir!==anterior.dir||suv!==anterior.suv||d!==anterior.d){
    zerar();anterior={d,x:p.x,z:p.z,yaw:p.yaw,t,dir,suv}
   }
   if(dt<=0)return;
   tempo.value=t;anoitecer.value=noite?1:0;
   tela.value=renderer.domElement.height*camera.projectionMatrix.elements[5]*.5;
   const peso=Math.min(1,Math.abs(p.v)/19),m=suv?utilitario:caminhao;
   const deslocamento=Math.hypot(p.x-anterior.x,p.z-anterior.z);
   if(peso<.085||t-anterior.t>1.32){
    if(t-anterior.t>1.32){zerar();return}
    return
   }
   if(deslocamento<.143)return;
   const cont=Math.ceil(deslocamento/(eco?.38:.24));
   for(let b=1;b<=cont;b++){
    const k=b/cont;
    desenhar(anterior.x+(p.x-anterior.x)*k,anterior.z+(p.z-anterior.z)*k,
     anterior.yaw+(p.yaw-anterior.yaw)*k,anterior.t+(t-anterior.t)*k,peso,m,dir,p.v,eco)
   }
   trilha.visible=true;gotas.visible=true;
   vert.needsUpdate=uv.needsUpdate=inicio.needsUpdate=v.needsUpdate=fase.needsUpdate=true;
   fita.setDrawRange(0,Math.min(trechos,seq)*6);g.setDrawRange(0,Math.min(limite,n));
   anterior.x=p.x;anterior.z=p.z;anterior.yaw=p.yaw;anterior.t=t
  }}
 }
 function criar(base){
  const grupo=new T.Group();grupo.name='Pista da Revanche';grupo.visible=false;base.add(grupo);
  const mapa=rugosidade(),luzes=projetores(grupo,mapa),agua=rodas(grupo,mapa);
  let voltar=null,hora=0;
  function ocultar(){
   if(!voltar)return;
   grupo.visible=false;agua.zerar();voltar();voltar=null
  }
  function atualizar(d,t,dt,estado){
   if(!voltar){
    voltar=climaOrla.recuo();climaOrla.definir(true,true);hora=t
   }
   if(dt>0)hora=t;
   // O espelho de climaOrla já inclui os dois veículos. Evita projetar na
   // própria água o brilho especular que será composto sobre ela.
   grupo.visible=false;
   climaOrla.atualizar(dt,hora,d.p);
   luzes(d,hora,estado);agua.atualizar(d,hora,dt,estado);
   grupo.visible=true
  }
  return {atualizar,ocultar}
 }
 return {criar}
})();
