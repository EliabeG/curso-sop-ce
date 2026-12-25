'use strict';
// Réveillon da baía. Posições na cena principal, em metros. O tempo da exibição
// basta para reconstruir qualquer quadro. Nenhum estado da cidade é consumido.
const festa48=(()=>{
 const {PI,sin,cos,exp,min,max,sqrt}=Math, tau=2*PI, mar=-.65,duracao=18;
 const sat=v=>min(1,max(0,v));
 const curva=v=>{const u=sat(v);return u*u*(3-2*u)};
 const ouro=[1,.52,.105],ambar=[1,.28,.045],champanhe=[1,.8,.44],
  coral=[1,.065,.12],agua=[.032,1,.73],anil=[.11,.46,1],rosa=[1,.095,.38],lilas=[.57,.18,1];
 // Instante de abertura, posição, desenho (0 crisântemo, 1 anéis,
 // 2 cachoeira e 3 palmeira), cores e velocidade de expansão.
 const partitura=[
  [-1.24, 19,65,-99, 2,ouro,champanhe,22],
  [-.82, 28,49,-147, 0,agua,champanhe,21],
  [-.65, 17,41,-53, 1,coral,ouro,17],
  [.87, 24,45,-126, 3,ouro,coral,21],
  [1.54, 17,54,-62, 0,anil,champanhe,23],
  [2.33, 27,53,-149, 1,rosa,ouro,20],
  [3.19, 18,62,-104, 0,ouro,coral,24],
  [3.48, 23,44,-41, 3,rosa,ouro,18],
  [4.36, 26,54,-136, 2,ouro,ambar,20],
  [5.48, 19,46,-80, 1,agua,lilas,20],
  [6.38, 28,48,-150, 0,lilas,agua,20],
  [6.52, 15,51,-45, 0,agua,anil,18],
  [7.4, 21,66,-100, 3,champanhe,coral,24],
  [8.3, 29,54,-141, 0,coral,ouro,21],
  [9.36, 16,53,-64, 2,ouro,champanhe,21],
  [10.7, 26,43,-133, 3,ouro,agua,21],
  [11.3, 22,59,-93, 1,lilas,rosa,20],
  [12.3, 13,45,-48, 0,rosa,anil,18],
  [12.76, 24,58,-149, 2,ouro,rosa,21],
  [13.61, 21,56,-79, 3,agua,ouro,20],
  [14.58, 18,57,-120, 0,coral,champanhe,21],
  [15.05, 26,44,-49, 0,anil,agua,20],
  [15.56, 21,39,-145, 3,champanhe,ouro,16]
 ];
 function compor(){
  let s=4848721;
  const r=()=>{s=(Math.imul(1664525,s)+1013904223)>>>0;return s/4294967296};
  return partitura.map(([hora,x,y,z,tipo,tom,seg,v],k)=>{
   const n=[144,102,88,72][tipo],vida=[1.93,1.82,3.03,2.33][tipo];
   const subida=.86+.37*r(),fase=tau*r(),d=.18+.31*r();
   const estrelas=[];
   for(let i=0;i<n;i++){
    const fracao=i/(n-1),p=1-2*fracao,h=sqrt(1-p*p),a=i*2.39996323+fase;
    let u=cos(a)*h,b=p,w=sin(a)*h,f=1,c=tom;
    if(tipo===0){
     // Segunda cor, mais lenta, preenche o centro do crisântemo.
     if(i%5===0){f=.48;c=seg}
     else if(i%8===0)c=champanhe
    }else if(tipo===1){
     const maior=i<62,ang=maior?tau*i/62:tau*(i-62)/40+fase;
     const rot=maior?.25:-.43;
     u=cos(ang)*sin(rot);w=-cos(ang)*cos(rot);b=sin(ang);
     if(!maior){f=.63;c=seg}
    }else if(tipo===2){
     b=.65*p+.25;
     if(i%5===0)c=seg
    }else{
     // Quatro filetes de velocidades próximas por folha.
     const j=i>>2,ang=j*tau/9+fase+r()*.048;
     u=cos(ang);w=sin(ang);b=(j<9?.74:.22)+.12*sin(j*2.4);
     if(j>=9){f=.78;c=seg}
    }
    const v0=v*f*(tipo===1?.985+.03*r():.87+.16*r()),sinal=tau*r();
    estrelas.push({vx:u*v0,vy:b*v0+2.35,vz:w*v0,vida:vida*(.69+.31*r()),
     fase:sinal,l:tipo===1?1.18:.55+.72*r(),raio:.29+.19*r(),cor:c})
   }
   return {hora,x,y,z,tipo,tom,seg,vida,subida,fase,d,estrelas,
    origemX:x+3*cos(fase),origemZ:z+4*sin(fase),vento:1.3+.85*sin(k)}
  })
 }
 // Cada instância é um rastro, uma ponta acesa, uma névoa iluminada ou
 // um brilho horizontal na água. Cores em luz linear para a lente de cinema.
 const vertexShader=`
  attribute vec4 inicio, fim, luz;
  varying vec2 uvLocal;
  varying vec4 sinal;
  uniform float pixels;
  void main(){
   uvLocal=position.xy;
   sinal=luz;
   vec4 ponto=modelViewMatrix*vec4(inicio.xyz,1.);
   float pixel=2.*max(-ponto.z,.01)/max(1.,pixels*projectionMatrix[1][1]);
   if(luz.w<.5){
    vec4 alvo=modelViewMatrix*vec4(fim.xyz,1.);
    vec2 delta=ponto.xy*alvo.z-alvo.xy*ponto.z;
    vec2 lateral=vec2(-delta.y,delta.x)/max(length(delta),.0001);
    float u=.5+.5*position.x;
    float raio=mix(inicio.w,fim.w,u);
    ponto=mix(ponto,alvo,u);
    ponto.xy+=lateral*max(raio,pixel*.805)*position.y;
    sinal.rgb*=min(1.,raio/max(.0001,pixel*.58));
   }else if(luz.w<2.5){
    ponto.xy+=position.xy*max(inicio.w,pixel*1.45);
   }else{
    vec2 p=inicio.xz+inicio.w*position.x*fim.xz+fim.w*position.y*vec2(-fim.z,fim.x);
    ponto=modelViewMatrix*vec4(p.x,inicio.y,p.y,1.);
    if(cameraPosition.y<-.64)ponto.z=10.;
   }
   gl_Position=projectionMatrix*ponto;
  }
 `;
 const fragmentShader=`
  varying vec2 uvLocal;
  varying vec4 sinal;
  void main(){
   vec2 q=uvLocal;
   float r2=dot(q,q),intensidade;
   if(sinal.w<.5){
    intensidade=(.24*exp(-3.9*q.y*q.y)+.72*exp(-14.*q.y*q.y))*(.68-.32*q.x);
   }else if(sinal.w<1.5){
    intensidade=exp(-24.*r2)+.23*exp(-5.4*r2);
   }else if(sinal.w<2.5){
    float ar=.84+.12*sin(q.x*11.+2.2*sin(q.y*4.))+.09*cos(16.*q.y+q.x*6.);
    intensidade=ar*exp(-4.3*r2)*max(0.,1.-r2);
   }else{
    intensidade=exp(-q.x*q.x*2.4-q.y*q.y*7.3)*max(0.,1.-r2);
   }
   gl_FragColor=vec4(sinal.rgb*intensidade,1.);
  }
 `;
 function lote(raiz,nome,cap){
  const dados=new Float32Array(12*cap),g=new T.InstancedBufferGeometry();
  g.setAttribute('position',new T.Float32BufferAttribute([-1,-1,0,1,-1,0,-1,1,0,1,1,0],3));
  g.setIndex([0,1,2,2,1,3]);g.instanceCount=0;
  const buf=new T.InstancedInterleavedBuffer(dados,12).setUsage(T.DynamicDrawUsage);
  for(const [i,id] of ['inicio','fim','luz'].entries())
   g.setAttribute(id,new T.InterleavedBufferAttribute(buf,4,i*4));
  const pixels={value:720},area=new T.Vector4();
  const mat=new T.ShaderMaterial({uniforms:{pixels},transparent:true,depthWrite:false,
   blending:T.AdditiveBlending,side:T.DoubleSide,vertexShader,fragmentShader});
  mat.forceSinglePass=true;
  const obj=new T.Mesh(g,mat);
  obj.name=nome;obj.frustumCulled=false;obj.renderOrder=3;
  obj.onBeforeRender=renderer=>{pixels.value=renderer.getCurrentViewport(area).w};
  raiz.add(obj);
  let n=0;
  function por(x,y,z,r,u,v,w,b,c,l,tipo){
   if(l<.0004||n>=cap)return;
   let a=12*n++;
   dados[a++]=x;dados[a++]=y;dados[a++]=z;dados[a++]=r;
   dados[a++]=u;dados[a++]=v;dados[a++]=w;dados[a++]=b;
   dados[a++]=l*c[0];dados[a++]=l*c[1];dados[a++]=l*c[2];dados[a]=tipo
  }
  function concluir(){
   g.instanceCount=n;obj.visible=n>0;
   buf.clearUpdateRanges();if(n){buf.addUpdateRange(0,n*12);buf.needsUpdate=true}
   n=0
  }
  return {por,concluir}
 }
 function criar(){
  const raiz=new T.Group();raiz.name='Virada das Marés';
  const ceu=lote(raiz,'Fogos sobre o parque',6400),agua=lote(raiz,'Centelhas na baía',1200);
  const cenas=compor(),olho=new T.Vector3();
  function luz(x,y,z,r,cor,l,tipo=1){ceu.por(x,y,z,r,0,0,0,0,cor,l,tipo)}
  function subir(e,a){
   const {x,y,z,origemX,origemZ,subida,fase}=e;
   const u=1+a/subida;
   if(u<=0||a>.31)return;
   const l=curva(8*u)*(1-curva(a/.31));
   let px,py,pz;
   for(let i=0;i<11;i++){
    const b=min(1,u)-i*.032;
    if(b<=0)break;
    const xx=origemX+(x-origemX)*b+.12*sin(22*b+fase)*(1-b);
    const altura=3+(y-3)*b*(1.39-.39*b),zz=origemZ+(z-origemZ)*b;
    if(i===0){
     luz(xx,altura,zz,.76,champanhe,l*2.5);
     luz(xx,altura,zz,2.6,ouro,l*.23)
    }else{
     ceu.por(px,py,pz,.125,xx,altura,zz,.092,ouro,l*(1-i*.09),0);
     luz(xx+.19*sin(fase+i),altura,zz+.23*cos(fase+i),.35,ambar,l*(1-i*.07))
    }
    px=xx;py=altura;pz=zz
   }
  }
  // Solução paramétrica com gravidade e arrasto linear. As posições anteriores
  // são avaliadas pelo mesmo modelo, sem acumular desvios por taxa de quadros.
  function abrir(e,a){
   const {x,y,z,tipo,tom,vida,estrelas,vento,fase,d}=e;
   const idade=a/vida,l=curva(a/.14)*(1-curva(idade));
   const pulso=curva(a/.082)*exp(-a*5.6);
   luz(x,y,z,1.85,champanhe,4*pulso);
   luz(x,y,z,9,tom,1.36*pulso,2);
   // Nuvem iluminada, com componentes de deriva separadas.
   for(let j=0;j<4;j++){
    const v=fase+j*1.571;
    luz(x+a*vento+sin(v)*3*a,y+a*(1+sin(v*3)*2),z+cos(v)*4*a,
      7+9*a,tom,.047*l,2)
   }
   const longa=tipo>=2,trechos=longa?7:4,extensao=min(a*.965,longa?1.32:.52);
   for(const p of estrelas){
    if(a>=p.vida)continue;
    const fim=1-curva((a/p.vida-.48)/.52);
    const brilho=(.88+.12*sin(16*a+p.fase))*fim*p.l*curva(a/.19);
    const k=(1-exp(-a*d))/d;
    let px=x+p.vx*k+vento*(a-k),py=y+p.vy*k-9.81*(a-k)/d,pz=z+p.vz*k;
    if(py<1)continue;
    luz(px,py,pz,p.raio*1.49,p.cor,brilho*2.24);
    luz(px,py,pz,p.raio*3.69,p.cor,brilho*.25);
    let r=.158;
    for(let j=1;j<=trechos;j++){
     const u=j/trechos,t=a-extensao*u;
     const f=(1-exp(-t*d))/d;
     const xx=x+p.vx*f+vento*(t-f),yy=y+p.vy*f-9.81*(t-f)/d,zz=z+p.vz*f;
     const v=brilho*(1.065-u)*(.56+.44*curva(t/.27)),rr=r*.902;
     ceu.por(px,py,pz,r,xx,yy,zz,rr,p.cor,v*.85,0);
     if(longa&&j%2){
      const ang=p.fase*8.+j*3.;
      luz(xx+.19*cos(ang),yy-.19*(1+sin(ang)),zz+.19*sin(ang),p.raio*.88,
        champanhe,v*(.84+.71*sin(ang+17*a)))
     }
     px=xx;py=yy;pz=zz;r=rr
    }
   }
  }
  // Reflexo aproximado. A interseção da reta olho–imagem virtual com o mar
  // fixa o centro. As cristas alongam a faixa na direção da luz.
  function refletir(e,a){
   const {x,y,z,tom,vida,fase}=e;
   const dx=x-olho.x,dz=z-olho.z,dist=sqrt(dx*dx+dz*dz),h=olho.y-mar;
   if(h<=0||dist<9)return;
   const ax=dx/dist,az=dz/dist,centro=dist*h/(h+y-mar),alcance=min(68,dist*.91);
   const brilho=curva(a/.12)*(1-curva(a/vida))*(.81+.52*exp(-a*4));
   if(brilho<.001)return;
   for(let i=0;i<160;i++){
    const s=i*3.73141+fase,m=.55*sin(4.7*s);
    const distancia=5+(alcance-5)*(i+.5+m)/160;
    const glint=.5+.5*sin(s+a*3.15+sin(s*.26-a*1.25));
    const centroide=sin(s*.58)*cos(s*5.87)*(.34+.112*distancia);
    const lado=centroide+.26*sin(a*2.41+s);
    const xx=olho.x+ax*distancia+az*lado,zz=olho.z+az*distancia-ax*lado;
    if(xx<51||(xx<77&&Math.abs(zz+92)<22))continue;
    const l=brilho*(.04+.53*glint*glint)*exp(-Math.abs(distancia-centro)*.042);
    const w=(.27+.017*distancia)*(1.14+.66*sin(s*.36+1.6*a));
    const esp=.16+.025*distancia;
    agua.por(xx,mar+.025,zz,w,az,0,-ax,esp,i%7===0?e.seg:tom,l,3)
   }
  }
  function animar(dt,t,camera,reduzir=false){
   // Movimento reduzido preserva uma foto da abertura, sem clarões ou cintilação.
   const tempo=reduzir?0:Math.max(0,t)%duracao;
   camera.getWorldPosition(olho);
   for(const e of cenas){
    const a=(tempo-e.hora+duracao+2)%duracao-2;
    if(a< -e.subida||a>e.vida)continue;
    subir(e,a);
    if(a>0){abrir(e,a);refletir(e,a)}
   }
   ceu.concluir();agua.concluir()
  }
  return {raiz,animar}
 }
 return {criar}
})();
