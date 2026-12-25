'use strict';
// Maré de Luz. O espetáculo é cenográfico e não faz parte dos cálculos das missões.
// Quatro quadros de nove segundos. Os seis primeiros sustentam a figura e os
// três seguintes conduzem cada ponto até a figura seguinte. O eixo +Z é o público.
function criarConstelacao(){
 const root=new T.Group();
 root.name='Maré de Luz · frota de Costa Clara';
 const N=1440,duracao=36,PI=Math.PI,tau=2*PI,{sin,cos,abs,min,max}=Math;
 const azul=0x3284ff,agua=0x28edff,gelo=0xb4faff,menta=0x25ffac,violeta=0x967aff;
 const ouro=0xffb927,sol=0xffea83,coral=0xff563b,rosa=0xff4792,lilas=0xf299ff;
 const mix=(a,b,f)=>a+(b-a)*f;
 const suave=v=>{const x=max(0,min(1,v));return x*x*(3-2*x)};
 const tracos=[],quadros=[];
 // O número de luzes de cada traço é proporcional ao seu peso. Os pontos do
 // contorno seguem o comprimento de arco, inclusive nas pontas mais curvas.
 function linha(peso,cor,f,brilho=1,mov=0,param=0,outra=cor){
  tracos.push({peso,f,brilho,mov,param,a:new T.Color(cor),b:new T.Color(outra)});
 }
 function curva(peso,cor,z,lista,...resto){
  const c=new T.CatmullRomCurve3(lista.map(([x,y,h=z])=>new T.Vector3(x,y,h)));
  c.arcLengthDivisions=max(30,lista.length*11);
  linha(peso,cor,u=>c.getPointAt(u).toArray(),...resto);
 }
 function arco(peso,cor,x,y,z,rx,ry,a,b,...resto){
  linha(peso,cor,u=>[x+rx*cos(mix(a,b,u)),y+ry*sin(mix(a,b,u)),z],...resto);
 }
 // Partição espacial em pares de regiões. Cada drone mantém seu índice e
 // troca de posição com deslocamento curto ao longo de toda a sequência.
 function ordenar(pontos,passo=0){
  if(pontos.length<2)return pontos;
  const chave=passo%2?'y':'x',meio=pontos.length>>1;
  pontos.sort((a,b)=>a[chave]-b[chave]);
  return ordenar(pontos.slice(0,meio),passo+1).concat(ordenar(pontos.slice(meio),passo+1));
 }
 function fechar(){
  const pontos=[],total=tracos.reduce((n,t)=>n+t.peso,0);
  let soma=0;
  for(const {peso,f,brilho,mov,param,a,b} of tracos){
   soma+=peso;
   const n=Math.round(N*soma/total)-pontos.length;
   for(let i=0;i<n;i++){
    const u=(i+.5)/n,[x,y,z]=f(u);
    pontos.push({x,y,z,u,mov,param,brilho,r:mix(a.r,b.r,u),g:mix(a.g,b.g,u),b:mix(a.b,b.b,u)});
   }
  }
  quadros.push(ordenar(pontos));
  tracos.length=0;
 }
 // Arraia vista do dorso. Chifres cefálicos, ocelos, nervuras das asas,
 // manchas claras e cauda em fita se deslocam com a mesma onda de nado.
 for(const s of [-1,1]){
  function asa(peso,cor,pts,brilho=1,outra=cor){
   curva(peso,cor,0,pts.map(([x,y,z=0])=>[s*x,y,z]),brilho,1,s,outra);
  }
  asa(91,gelo,[[0,16,4],[4,16,4],[6,19,3],[6.6,22,2],[8.4,19,2],[8,14,3],[12,11,2],
   [21,9],[32,7,-1],[45.7,9,-1],[41,5,-1],[32,-1,-1],[24,-4,0],[14,-6,2],[8,-11,3],[3,-13,3],[0,-13,3]],1.19,agua);
  asa(46,agua,[[8,12,3],[14,9,3],[25,6,1],[41.4,7,-.74],[34,3,-.77],[18,-2,2],[9,-7,3],[4,-12,4]],1.06,azul);
  for(let i=0;i<5;i++){
   const k=i/4,d=36-k*23;
   asa(32-3*i,i===0?gelo:agua,[[4+2*k,12-k*16,5],[9+3*k,9-k*15,4],
    [d*.68+2,6-k*11,2],[d,5-k*10,2-4*(1-k)]],.79,azul);
  }
  asa(29,menta,[[3,14,5],[5.6,10,5],[6,3,6],[4,-5,6],[1.4,-11,5]],.95,agua);
  asa(22,gelo,[[5.5,20,2],[3.1,14,4],[.8,11,5],[1,0,7]],.79,azul);
  arco(12,sol,s*8.54,11.55,5,1.2,1.03,0,tau,1.44,1,s);
  for(let j=0;j<4;j++){
   const x=9.8+j*3.64,y=5.73-j*.87;
   arco(7+(j%2)*2,j===0||j===3?ouro:gelo,s*x,y,4.6-j*.63,.8,.7,0,tau,1.17,1,s);
  }
  for(let i=0;i<4;i++){
   const y=6.64-2.51*i;
   asa(7,i%2?sol:ouro,[[1.15,y,7.1],[2.43,y-.67,7],[3.93,y-1.85,6.6]],.88);
  }
  for(let j=0;j<3;j++){
   arco(7+j*3,j===2?gelo:azul,s*(31+j*4.32),-11-j*3,-5+j*2,.7+j*.46,.7+j*.46,0,tau,.67,2,s);
  }
 }
 curva(46,agua,6,[[0,11],[0,-4],[0,-11,4],[1,-17,1],[4,-22,-2],[5,-26,-4]],1.16,1,0,violeta);
 for(const s of [-1,1])curva(16,azul,3,[[s*2.6,-12],[s*1.03,-14.5],[s*.69+1,-17,2],[s*.32+4,-22,-2]],.82,1,s);
 // Os cardumes atrás das asas acompanham o nado em contracorrente.
 for(const s of [-1,1])for(let i=0;i<3;i++){
  const x=s*(21+8.91*i),y=20+2.42*sin(i*3.9+s),z=-7.3-i;
  curva(23,i===0?menta:sol,z,[[x+2.8,y],[x,y+1.03],[x-2,y],[x-3.44,y-1],[x-3.44,y+1],[x-2,y],[x,y-1.03],[x+2.8,y]],.78,2,s);
 }
 fechar();
 // Baía em camadas. Aves e sol ao fundo, canoa de vela no plano médio,
 // coqueiros, bancos de areia e pequenas ondas em primeiro plano.
 arco(76,ouro,4,-3,-7,16.5,16.5,-.23,PI+.23,1.11,3,0,coral);
 for(let j=0;j<8;j++){
  const y=-5.6+2.28*j,r=Math.sqrt(15.5*15.5-(y+3)**2);
  linha(1.15*r,j<2?rosa:j<5?coral:ouro,u=>[4+(2*u-1)*r,y,-7.3+1.9*sin(PI*u)],.95,3,0,j>4?sol:coral);
 }
 for(let i=0;i<15;i++){
  const a=(i+.5)*PI/15;
  linha(i%2?5:8,i%2?ouro:sol,u=>{
   const r=18.5+u*(i%2||i<3?2.65:6.21);
   return [4+r*cos(a),-3+r*sin(a),-7.6];
  },.98,3,0,ouro);
 }
 for(const [x,y,f] of [[23,20.3,.95],[33,23.1,.74],[39,16,.62]]){
  curva(15,gelo,-9,[[-5,1],[-2,1.4],[0,0],[2.3,1.7],[5,1.5]].map(([a,b])=>[x+f*a,y+f*b]),.86,4);
 }
 function palma(x,y,k,lado,z){
  for(const d of [-.63,.63]){
   curva(24,ouro,z,[[x-k*6*lado+d*1.52,-10],[x-k*3*lado+d*1.3,y*.22],[x-k*1.3*lado+d,y*.79],[x+d*.71,y]],.96,5,y,coral);
  }
  for(const s of [-1,1])for(let j=0;j<3;j++){
   const l=(j===2?5:j===1?11:9)*k,h=(-5.4+j*6.3)*k;
   const f=u=>[x+s*l*u,y+h*u+(3.1+j*.28)*k*4*u*(1-u),z+(1.2-j)*u];
   linha(15,menta,f,1.13,5,y,agua);
   for(let i=1;i<5;i++){
    const [xx,yy,zz]=f(i/5);
    linha(3,menta,u=>[xx+s*k*u*1.19,yy-k*u*2.1,zz+.61*u],.86,5,y);
   }
  }
  arco(9,sol,x,y-.66,z+.7,1,.84,0,tau,1.2,5,y);
 }
 palma(-31.65,11.75,1.11,1,5.4);
 palma(-22.81,4.53,.71,-1,7.9);
 curva(42,sol,5,[[-46,-11],[-38,-9.45],[-32,-8.3],[-25,-8.96],[-16,-11.5]],1.06,0,0,ouro);
 for(const [peso,c,pts] of [
  [37,gelo,[[33.5,-5],[33.5,10],[26,-4],[33.5,-4]]],[34,coral,[[35.1,8],[43.5,-4],[35.1,-4],[35.1,8]]],
  [29,sol,[[24.18,-6],[44.21,-6],[41.04,-9],[26.5,-9],[24.18,-6]]]
 ])curva(peso,c,-.4,pts,1.12,6);
 for(let i=0;i<4;i++){
  linha(67-i*7,[gelo,agua,azul,violeta][i],u=>[(u-.5)*(91-8*i),-11.95-3.58*i+1.25*sin(16*u+i*1.449),1+3.049*i],1.05,7,i,agua);
  linha(12-i,sol,u=>[3.58+(u-.5)*(14-i),-10.84-3.6*i,2.61+3*i],.99,7,i,ouro);
 }
 fechar();
 // Turbina. As faces das pás têm torção real em Z, bordas mais claras
 // e duas coroas dentadas. Os feixes laterais seguem sentidos contrários.
 const pas=9;
 for(let j=0;j<pas;j++){
  const a=tau*j/pas;
  function pa(u,v){
   const r=5.54+15.6*u,ang=a+.61*u+(v-.5)*(.405+.106*sin(u*PI));
   return [r*cos(ang),r*sin(ang),3.69*(2*v-1)*(.57+.43*u)+1.22*sin(PI*u)];
  }
  for(let i=0;i<4;i++)linha(18,i===0?sol:i===1?coral:i===2?azul:agua,u=>pa(u,i/3),i===0||i===3?1.05:.62,8,i,i<2?coral:gelo);
  for(const q of [0,1])linha(q?9:4,ouro,u=>pa(q,u),.98,8,q,agua);
  arco(12,j%3===1?sol:agua,0,0,-3.8,23.49,23.49,a+.107,a+.585,1.12,9,j);
 }
 arco(38,sol,0,0,4.38,4.15,4.15,0,tau,1.21,8);
 arco(27,coral,0,0,5.4,2.9,2.9,0,tau,.9,8);
 for(let j=0;j<18;j++){
  const a=j*tau/18;
  linha(5,j%3===0?ouro:agua,u=>[(24.22+u*2.12)*cos(a),(24.22+u*2.12)*sin(a),.72],.927,9,j);
 }
 for(const s of [-1,1])for(let j=0;j<5;j++){
  linha(28,j%2?menta:violeta,u=>[s*(27.33+19*u),s*(j-2)*(1.26+4.7*u)+2.5*sin(6*u+j*.45),5.6*cos(5*u+j*.7)],.92,10,s,gelo);
 }
 fechar();
 // Final de luz. Cada rosácea tem sua própria frente de onda, arcos externos
 // e miolo com profundidade, sem reiniciar as partículas no auge da explosão.
 for(const [x,y,z,r,lado,cor,centro] of [[0,6,1,20.31,0,ouro,sol],[-30,1,-3,15.34,-1,rosa,lilas],[30,1,-3,15.34,1,agua,menta]]){
  const n=lado?19:25;
  for(let i=0;i<n;i++){
   const a=i*tau/n+.14*lado,q=.905+.089*cos(1.29*i),arcoZ=.47*sin(2.02*i);
   linha(lado?14:18,centro,u=>{
    const t=.161+.839*u,b=a+.16*t*t*(lado||1);
    return [x+r*q*t*cos(b),y+r*q*t*sin(b)-3.17*t*t,z+r*arcoZ*t];
   },.99,11,lado,cor);
   if(i%2===0)linha(lado?7:9,cor,u=>{
    const t=.161+.41*u,b=a+PI/n;
    return [x+r*t*cos(b),y+r*t*sin(b),z+7.6*(1-u)];
   },.88,11,lado,gelo);
  }
  arco(18,gelo,x,y,z+5,2,2,0,tau,1.06,11,lado,centro);
  for(const s of [-1,1]){
   curva(21,cor,z,[[x+s*2,y-6],[x+s*1.64,y-11],[x*.85+s*1.76,-16],[x*.58+s*.91,-24]],.73,12,lado,sol);
  }
 }
 for(const s of [-1,1])for(let j=0;j<3;j++){
  linha(22,j%2?ouro:agua,u=>[s*(3+u*(24+6*j)),-26+1.33*j+5.7*sin(u*PI),7.4+2.11*j],.88,12,s,sol);
 }
 fechar();
 // Uma chamada de desenho. O segundo conjunto só é usado na dissolução
 // entre dois quadros imóveis se o usuário escolher movimento reduzido.
 const geometria=new T.BufferGeometry();
 const pos=new T.BufferAttribute(new Float32Array(6*N),3).setUsage(T.DynamicDrawUsage);
 const luz=new T.BufferAttribute(new Float32Array(8*N),4).setUsage(T.DynamicDrawUsage);
 geometria.setAttribute('position',pos);geometria.setAttribute('lampada',luz);
 geometria.boundingSphere=new T.Sphere(new T.Vector3(),62);
 const material=new T.ShaderMaterial({
  uniforms:{focal:{value:740}},transparent:true,blending:T.AdditiveBlending,premultipliedAlpha:true,
  depthWrite:false,depthTest:true,toneMapped:false,
  vertexShader:`
   attribute vec4 lampada;
   uniform float focal;
   varying vec4 brilho;
   void main(){
    vec4 mv=modelViewMatrix*vec4(position,1.0);
    float d=max(1.,-mv.z);
    float tam=3.21*focal/d;
    float dia=clamp(tam,8.3,52.);
    gl_Position=projectionMatrix*mv;
    gl_PointSize=dia;
    brilho=vec4(lampada.rgb,lampada.a*clamp(tam/8.3,.24,1.));
   }`,
  fragmentShader:`
   varying vec4 brilho;
   void main(){
    vec2 p=gl_PointCoord*2.-1.;
    float r=dot(p,p);
    float nucleo=exp(-65.*r);
    float nevoa=.305*exp(-18.*r)+.103*exp(-5.3*r);
    float raio=.149*exp(-11.1*p.x*p.x-360.*p.y*p.y);
    float energia=(1.81*nucleo+nevoa+raio)*brilho.a;
    gl_FragColor=vec4(brilho.rgb+.296*nucleo*nucleo,1.);
    #include <colorspace_fragment>
    gl_FragColor=vec4(gl_FragColor.rgb*energia,0.);
   }`
 });
 const pontos=new T.Points(geometria,material);
 pontos.name='Maré de Luz · constelação da orla';
 pontos.renderOrder=12;
 const viewport=new T.Vector4();
 pontos.onBeforeRender=(renderer,cena,camera)=>{
  const h=renderer.getCurrentViewport(viewport).w;
  material.uniforms.focal.value=max(1,h*camera.projectionMatrix.elements[5]*.5);
 };
 root.add(pontos);
 // Movimento analítico a partir do tempo absoluto. Permite pausar ou buscar
 // um instante da música sem reconstruir trajetórias ou consumir a semente da cidade.
 function avaliar(p,t,d,giro){
  const {mov,param:k,u}=p;
  let x=p.x,y=p.y,z=p.z;
  let e=p.brilho;
  if(mov===1){
   const s=abs(x)/45.7,dobra=t*1.66-2.16*s+.077*y;
   z+=s*s*8.54*sin(dobra)+2.08*sin(t*1.48+.069*y);
   y+=1.21*sin(t*1.52)+s*s*3.9*cos(dobra);
   if(p.y< -11)x+=sin(t*1.64+.16*p.y)*.29*(-11-p.y);
   e*=.91+.21*cos(6*s-2.33*t);
  }else if(mov===2){
   x+=1.85*cos(.91*t+.135*y);y+=1.52*sin(1.07*t+.11*x);z+=1.95*sin(.846*t+.24*y);
  }else if(mov===3){
   e*=.948+.144*cos(.42*y-1.43*t);
  }else if(mov===4){
   x+=2.33*sin(.76*t+.16*y);y+=.91*cos(.96*t+.41*x);
  }else if(mov===5){
   x+=.045*(y+10)*sin(.984*t+.11*k);
   z+=.83*cos(.79*t+.29*k);
  }else if(mov===6){
   x+=.91*cos(.76*t);y+=.445*sin(1.74*t)+.045*(x-33.5)*cos(t*1.06);
  }else if(mov===7){
   y+=.829*sin(1.86*t+.178*x+.41*k);
   e*=.961+.164*cos(.36*x-1.76*t);
  }else if(mov===8||mov===9){
   const a=mov===8?.424*giro:-.266*giro,x0=x;
   x=x0*cos(a)-y*sin(a);y=x0*sin(a)+y*cos(a);
   z+=1.77*sin(.712*t+.063*y);e*=.98+.209*cos(.145*x-1.68*t);
  }else if(mov===10){
   y+=1.08*sin(1.91*t+k*5*u);z+=1.42*cos(.96*t+k*4*u);
   e*=.82+.36*cos(2.17*t+k*5.4*u);
  }else if(mov===11){
   const h=t-(k===0?0:k<0?1.23:2.24),f=suave((h+.6)/3.08);
   const ext=.543+.457*f-.063*suave((h-4.1)/2.6);
   x=30*k+(x-30*k)*ext;
   const cy=k?1:6;
   y=cy+(y-cy)*ext-(1-f)*5.5-4.04*suave((h-3.32)/4.23);
   z*=ext;
   e*=(.81+.39*f)*(.87+.236*cos(2.67*u-1.574*h));
  }else if(mov===12){
   x+=.94*sin(1.76*t+.18*y);z+=1.55*sin(.98*t+.13*x);
   e*=.93+.23*sin(t*2.19-y*.381);
  }
  d.x=x;d.y=y;d.z=z;d.e=e;
 }
 const a={},b={};
 let ultimo=-1,modo=false;
 function atualizar(segundos,reduzirMovimento=false){
  const t=Number.isFinite(segundos)?((segundos%duracao)+duracao)%duracao:0;
  const etapa=Math.floor(t/9)%4,local=t-9*etapa;
  const fase=reduzirMovimento?etapa*9+max(6,local):t;
  if(fase===ultimo&&reduzirMovimento===modo)return;
  ultimo=fase;modo=reduzirMovimento;
  const origem=quadros[etapa],alvo=quadros[(etapa+1)%4];
  const transicao=local>6,dupla=reduzirMovimento&&transicao;
  const fusao=suave((local-6)/3);
  // A turbina desacelera ao sair de cena para preservar a abertura da
  // rosácea durante a passagem para os fogos.
  const t0=reduzirMovimento?3.99:local,t1=reduzirMovimento?3.99:local-9;
  const giro0=3.46*Math.tanh((t0-3)*.369),giro1=3.46*Math.tanh((t1-3)*.369);
  for(let i=0;i<N;i++){
   const p=origem[i],q=alvo[i];
   avaliar(p,t0,a,giro0);
   if(!transicao||dupla){
    pos.setXYZ(i,a.x,a.y,a.z);
    luz.setXYZW(i,p.r,p.g,p.b,a.e*(1-fusao));
    if(dupla){
     avaliar(q,t1,b,giro1);
     pos.setXYZ(i+N,b.x,b.y,b.z);luz.setXYZW(i+N,q.r,q.g,q.b,b.e*fusao);
    }
   }else{
    avaliar(q,t1,b,giro1);
    const h=suave((local-6-.24*(1+p.x/48))/2.51),voo=4*h*(1-h);
    const arco=sin(i*1.612);
    pos.setXYZ(i,mix(a.x,b.x,h),mix(a.y,b.y,h)+voo*(1.28+.89*arco),mix(a.z,b.z,h)+voo*3.34*arco);
    luz.setXYZW(i,mix(p.r,q.r,h),mix(p.g,q.g,h),mix(p.b,q.b,h),mix(a.e,b.e,h)*(1-.18*voo));
   }
  }
  geometria.setDrawRange(0,dupla?2*N:N);
  pos.needsUpdate=luz.needsUpdate=true;
 }
 atualizar(0);
 return {root,atualizar,duracao};
}
