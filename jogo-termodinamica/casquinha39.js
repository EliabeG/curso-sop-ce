'use strict';
// Ponto de Neve · o número de voltas é fornecido pela máquina.
// A forma e as cores do creme são apenas uma representação culinária.
const casquinha39=(()=>{
 const {PI,cos,sin,min,max}=Math,tau=2*PI,V=(...a)=>new T.Vector3(...a);
 const limitar=(n,a,b)=>min(b,max(a,n)),suave=(a,b,x)=>{
  const u=limitar((x-a)/(b-a),0,1);return u*u*(3-2*u)
 };
 function malha(pai,nome,geo,mat){
  const o=new T.Mesh(geo,mat);o.name=nome;o.castShadow=o.receiveShadow=true;pai.add(o);return o
 }
 // Perfis de revolução e peças fixas em um lote por acabamento.
 function lote(pai,nome,mat){
  const pos=[],nor=[],rgb=[],ix=[],cor=new T.Color(),v=V();
  function incluir(g,tom,x=0,y=0,z=0,ang=0){
   const base=pos.length/3,c=cos(ang),s=sin(ang);
   const {position:p,normal:n}=g.attributes;
   cor.set(tom);
   for(let i=0;i<p.count;i++){
    v.fromBufferAttribute(p,i);pos.push(x+v.x*c+v.z*s,y+v.y,z+v.z*c-v.x*s);
    v.fromBufferAttribute(n,i).normalize();nor.push(v.x*c+v.z*s,v.y,v.z*c-v.x*s);
    rgb.push(cor.r,cor.g,cor.b)
   }
   for(const j of g.index.array)ix.push(base+j);
   g.dispose()
  }
  function perfil(tom,pontos,k=48){
   incluir(new T.LatheGeometry(pontos.map(([r,y])=>new T.Vector2(r,y)),k),tom)
  }
  function aro(c,y,r,h){
   incluir(new T.TorusGeometry(r,h,8,56).rotateX(PI/2),c,0,y,0)
  }
  function fechar(){
   const g=new T.BufferGeometry();
   for(const [id,arr] of [['position',pos],['normal',nor],['color',rgb]])g.setAttribute(id,new T.Float32BufferAttribute(arr,3));
   g.setIndex(ix);g.computeBoundingSphere();return malha(pai,nome,g,mat)
  }
  return {incluir,perfil,aro,fechar}
 }
 function metal(pai,nome){
  return lote(pai,nome,new T.MeshStandardMaterial({metalness:.82,roughness:.237,vertexColors:true}))
 }
 function suporte(raiz){
  const inox=metal(raiz,'Suporte de inox'),aco=0xd9e6eb,base=0x47626c,latao=0xffc06c;
  inox.perfil(base,[[.009,.301],[.162,.301],[.172,.307],[.172,.315],[.159,.322],[.003,.322]]);
  inox.perfil(aco,[[.17,.314],[.177,.317],[.177,.329],[.169,.336],[.097,.339],[.088,.344],[.001,.344]]);
  inox.aro(latao,.334,.17,.0025);
  inox.aro(base,.341,.083,.003);
  for(const a of [-1.41,1.41,PI]){
   const curvo=new T.CatmullRomCurve3([V(0,.334,.142),V(0,.369,.135),V(0,.436,.084),V(0,.497,.073)]);
   inox.incluir(new T.TubeGeometry(curvo,15,.009,10,false),aco,0,0,0,a);
   inox.incluir(new T.CylinderGeometry(.016,.019,.011,16),base,.142*sin(a),.34,.142*cos(a))
  }
  inox.perfil(aco,[[.052,.482],[.068,.482],[.076,.487],[.077,.504],[.073,.509],[.06,.509],[.052,.482]]);
  inox.aro(latao,.499,.077,.0025);inox.fechar()
 }
 function cartucho(){
  const cv=document.createElement('canvas');cv.width=1024;cv.height=256;
  const c=cv.getContext('2d');
  c.fillStyle='#065457';c.fillRect(0,0,1024,256);
  c.fillStyle='#007c7e';
  for(let j=0;j<36;j++){
   c.beginPath();c.moveTo(512,115);c.arc(512,115,610,tau*j/36,tau*(j+.5)/36);c.fill()
  }
  c.fillStyle='#0a3746';c.fillRect(0,218,1024,38);
  c.fillStyle='#ffd480';c.fillRect(0,9,1024,6);c.fillRect(0,217,1024,7);
  c.fillStyle='#fef4da';c.fillRect(0,20,1024,2);c.fillRect(0,229,1024,2);
  for(let j=0;j<16;j++){
   const x=j*64+32;if(x>320&&x<704)continue;
   c.fillStyle=j%2?'#fec75e':'#f7e4c6';c.beginPath();
   c.moveTo(x,70);c.lineTo(x+5,109);c.lineTo(x+22,115);c.lineTo(x+5,121);c.lineTo(x,160);
   c.lineTo(x-5,121);c.lineTo(x-22,115);c.lineTo(x-5,109);c.fill()
  }
  c.textAlign='center';c.font='bold 38px Arial';c.fillStyle='#ffcf68';c.fillText('P O N T O   D E',512,80,276);
  c.font='italic 900 120px "Arial Black", Arial';c.fillStyle='#0b3c42';c.fillText('NEVE',516,185,328);
  c.fillStyle='#fff2c9';c.fillText('NEVE',512,177,328);
  const tex=new T.CanvasTexture(cv);tex.colorSpace=T.SRGBColorSpace;tex.anisotropy=4;
  return tex
 }
 function biscoito(raiz){
  const tons=new T.MeshStandardMaterial({vertexColors:true,roughness:.82,side:T.DoubleSide});
  const casca=lote(raiz,'Casquinha assada',tons);
  casca.perfil(0xb85d20,[[.001,.36],[.003,.37],[.211,.959],[.22,.979]]);
  casca.perfil(0x914515,[[.222,.982],[.21,.944],[.001,.369]]);
  casca.perfil(0xe79837,[[.223,.947],[.239,.952],[.242,.963],[.242,.978],[.245,.983],[.24,.99],[.228,.99],[.221,.981]]);
  casca.aro(0xf5b95c,.981,.241,.004);
  casca.aro(0xbd6521,.958,.239,.003);
  casca.fechar();
  // Arestas compartilhadas entre losangos vizinhos. O fundo tostado, a
  // inclinação interna e o sulco alto são superfícies tridimensionais.
  const pos=[],rgb=[],ix=[],tom=new T.Color(),N=22,L=20;
  const pal=[0xc7732c,0xd98229,0xb35a1e,0xed9e3e,0xf7bb61].map(c=>new T.Color(c));
  for(let i=1;i<L;i++)for(let j=0;j<N;j++){
   const a=(j+(i%2)*.5)*tau/N;
   const brilho=.93+.068*cos(i*14.1+j*67)+.057*sin(i*7.47+j*12.3);
   function ponto(k,ang,h,prof){
    const u=(h+i)/L,r=.004+.231*u+prof*min(1,u*1.65);
    pos.push(sin(a+ang)*r,.365+.619*u,cos(a+ang)*r);
    tom.copy(pal[k]).multiplyScalar(brilho*(.79+.21*u));
    rgb.push(tom.r,tom.g,tom.b)
   }
   const meio=pos.length/3;
   ponto(0,0,0,-.003);
   for(let k=1;k<=4;k++){
    const w=[0,.53,.744,.905,1][k],z=[0,-.003,-.002,.006,.007][k],base=pos.length/3;
    for(let m=0;m<4;m++)ponto(k,PI/N*w*cos(m*PI/2),w*sin(m*PI/2),z);
    for(let m=0;m<4;m++){
     const a=base+m,b=base+(m+1)%4;
     if(k===1)ix.push(meio,a,b);else ix.push(a-4,a,b,a-4,b,b-4)
    }
   }
  }
  const g=new T.BufferGeometry();
  g.setAttribute('position',new T.Float32BufferAttribute(pos,3));g.setAttribute('color',new T.Float32BufferAttribute(rgb,3));
  g.setIndex(ix);g.computeVertexNormals();malha(raiz,'Waffle · relevo',g,tons);
  const papel=new T.CylinderGeometry(.143,.088,.142,72,1,true,PI);
  const cinta=malha(raiz,'Cinta',papel,new T.MeshStandardMaterial({map:cartucho(),roughness:.63,side:T.DoubleSide}));
  cinta.position.y=.639
 }
 function valvula(raiz){
  const g=new T.Group();g.name='Torneira';raiz.add(g);
  const inox=metal(g,'Bocal de estrela'),prata=0xcbdbe2,chumbo=0x405864,dourado=0xf7be70;
  inox.perfil(prata,[[.036,0],[.044,0],[.048,.008],[.059,.063],[.077,.092],[.079,.111],[.075,.118]]);
  inox.aro(0x19343f,.01,.048,.0024);
  inox.aro(dourado,.022,.051,.0027);
  for(let j=0;j<14;j++){
   const a=tau*j/14;
   inox.incluir(new T.BoxGeometry(.006,.029,.0024).rotateX(.197),chumbo,.056*sin(a),.047,.056*cos(a),a)
  }
  inox.aro(chumbo,.099,.079,.0025);
  inox.perfil(chumbo,[[.062,.108],[.072,.108],[.072,.164],[.067,.169]]);
  inox.perfil(prata,[[.07,.126],[.08,.129],[.08,.16],[.071,.164],[.067,.173],[.048,.184]]);
  inox.perfil(prata,[[.054,.173],[.055,.19],[.055,.209],[.049,.213],[.047,.213]]);
  inox.aro(dourado,.166,.069,.003);
  for(let j=0;j<24;j++){
   const a=tau*j/24;
   inox.incluir(new T.BoxGeometry(.006,.026,.004),prata,.08*sin(a),.145,.08*cos(a),a)
  }
  inox.fechar();
  const junta=malha(g,'Vedação',new T.CylinderGeometry(.073,.073,.012,48),
   new T.MeshStandardMaterial({color:0x047878,roughness:.56}));
  junta.position.y=.121;
  const saida=malha(g,'Matriz',new T.CylinderGeometry(.042,.037,.008,32),
   new T.MeshStandardMaterial({color:0x281d16,roughness:.37}));
  saida.position.y=.005;
  const pescoco=malha(g,'Tubo',new T.CylinderGeometry(.048,.048,1,40),
   new T.MeshStandardMaterial({color:prata,metalness:.82,roughness:.25}));
  return {g,pescoco}
 }
 // Extrusão por anéis. Cada anel tem oito cristas com flancos arredondados.
 // Reserva-se o comprimento máximo uma só vez. Durante o enchimento basta
 // reescrever o trecho que inclui a dobra final e a sombra da volta seguinte.
 function sorvete(raiz,ponta){
  const passos=60,lados=48,total=passos*5,cap=(total+1)*lados;
  const g=new T.BufferGeometry(),tam=(cap+2)*3;
  const pontos=new Float32Array(tam),cores=new Float32Array(tam),normais=new Float32Array(tam);
  for(let i=1;i<tam;i+=3){pontos[i]=.98;normais[i]=1}
  const ix=new Uint16Array((total+1)*lados*6);
  for(let j=0;j<lados;j++){
   const k=(j+1)%lados;
   ix.set([cap,j,k],3*j);
   for(let i=0;i<total;i++){
    const a=i*lados+j,b=i*lados+k;
    ix.set([a,a+lados,b,a+lados,b+lados,b],6*((i+1)*lados+j))
   }
  }
  const pos=new T.BufferAttribute(pontos,3),nor=new T.BufferAttribute(normais,3),rgb=new T.BufferAttribute(cores,3);
  const ind=new T.BufferAttribute(ix,1);
  for(const a of [pos,nor,rgb,ind])a.setUsage(T.DynamicDrawUsage);
  g.setAttribute('position',pos);g.setAttribute('normal',nor);g.setAttribute('color',rgb);g.setIndex(ind);
  g.boundingSphere=new T.Sphere(V(0,1.31,0),.58);
  const mat=new T.MeshStandardMaterial({vertexColors:true,roughness:.405,envMapIntensity:.39,side:T.DoubleSide});
  const fita=malha(raiz,'Espiral',g,mat);
  const miolo=malha(raiz,'Recheio',new T.SphereGeometry(1,32,16),
    new T.MeshStandardMaterial({roughness:.49,envMapIntensity:.34}));
  const sabores=[[0xff9822,0xffedc9],[0xe93557,0xffc3ce],[0x79361a,0xffe7bd]].map(par=>par.map(c=>new T.Color(c)));
  const cor=new T.Color(),x=V(),y=V(),z=V(),w=V(),tampa=V();
  const perfil=Array.from({length:lados},(_,j)=>{
   const phi=j*tau/lados,e=sin(phi);
   return {phi,e,f:cos(phi),base:.67+.29*suave(-.93,.11,e),sombra:.215*suave(.47,.97,e)}
  });
  const corPlena=new Float32Array(tam);
  let antes=0,gosto=-1,saindo=false;
  function vertice(i,v,q,aberto,par){
   const inicio=suave(0,.235,q),largura=min(.277,v),u=max(0,1-(v-q)/largura);
   const curva=u*u,subida=aberto?.171:.095*suave(0,.12,v);
   const t=tau*q+1.56-.17*curva+.025*sin(q*3.2);
   const raio=(.023+.118*inicio+.021*suave(.26,1.1,q)-.132*suave(1.85,5,q))*
    (1-.48*suave(1.6,3.1,q)*curva)+.014*curva;
   const h=.98+.111*q-.028*(1-inicio)+subida*curva;
   const s=sin(t),c=cos(t),l=aberto?.035:.0015;
   const a=(.063+.053*suave(.02,.48,q)-.045*suave(2.1,5,q))*(1-curva)+l*curva;
   const b=(.059+.024*suave(.02,.6,q)-.018*suave(3.67,5,q))*(1-curva)+l*curva;
   // A seção se ergue gradualmente na saída. O último anel é horizontal.
   const passo=raio*tau,dy=.111+2*u*subida/largura;
   const incl=passo/Math.hypot(passo,dy)*(1-curva*curva),avanco=Math.sqrt(max(0,1-incl*incl));
   const junta=.11*sin(3.2*q)+.07*cos(q*5.35),mistura=.209*sin(q*2.38+.37);
   for(let j=0;j<lados;j++){
    const {phi,e,f,base}=perfil[j];
    const ranhura=cos(8*(phi+junta));
    const k=(1+.103*ranhura+.022*(2*ranhura*ranhura-1))*(1+.016*sin(5*t+3*phi));
    const dr=k*f*a;
    const r=raio+(dr<0?.96*raio*Math.tanh(dr/(.96*raio)):dr),d=k*e*b;
    const p=i*lados+j;
    pos.setXYZ(p,r*s-d*avanco*c,h+d*incl,r*c+d*avanco*s);
    const faixa=suave(-.134,.134,sin(phi+mistura+.09*sin(4*phi+t)));
    const luz=base+.046*ranhura+.02*cos(t+3*phi)+.013*sin(17*q+3*phi);
    cor.copy(par[0]).lerp(par[1],faixa).multiplyScalar(luz);
    cor.toArray(corPlena,p*3)
   }
   if(i===0||q===v){
    const k=i===0?cap:cap+1;
    pos.setXYZ(k,raio*s,h,raio*c);
    rgb.setXYZ(k,par[0].r,par[0].g,par[0].b);
    if(i===0)nor.setXYZ(k,0,-1,0);
    else{nor.setXYZ(k,0,1,0);ponta.set(raio*s,h,raio*c)}
   }
  }
  function definir(a,offset,n){
   a.clearUpdateRanges();a.addUpdateRange(offset,n);a.needsUpdate=true
  }
  return function crescer(v,sabor,aberto){
   if(v===antes&&sabor===gosto&&aberto===saindo)return;
   fita.visible=miolo.visible=v>0;
   if(!v){
    g.setDrawRange(0,0);ponta.set(0,.99,0);antes=0;gosto=sabor;saindo=aberto;return
   }
   const par=sabores[sabor],n=max(2,Math.ceil(v*passos));
   const primeiro=sabor!==gosto?0:min(v,antes);
   const ini=max(0,Math.floor((primeiro-.30)*passos));
   const luz=max(0,Math.floor((primeiro-1.14)*passos));
   for(let i=luz;i<=n;i++){
    const q=i===n?v:i===n-1?((n-2)/passos+v)*.5:i/passos;
    if(i>=ini)vertice(i,v,q,aberto,par);
    const sombra=suave(.53,1.12,v-q);
    for(let j=0;j<lados;j++){
     const p=i*lados+j,k=p*3,s=1-sombra*perfil[j].sombra;
     rgb.setXYZ(p,corPlena[k]*s,corPlena[k+1]*s,corPlena[k+2]*s)
    }
   }
   // As diferenças centrais respeitam a costura. Não há contribuição de
   // anéis invisíveis quando uma nova casquinha começa.
   for(let i=max(ini-1,0);i<=n;i++)for(let j=0;j<lados;j++){
    const a=min(n,i+1)*lados+j,b=max(0,i-1)*lados+j;
    const c=i*lados+(j+1)%lados,d=i*lados+(j+lados-1)%lados;
    x.fromBufferAttribute(pos,a).sub(y.fromBufferAttribute(pos,b));
    z.fromBufferAttribute(pos,c).sub(w.fromBufferAttribute(pos,d));
    tampa.crossVectors(x,z).normalize();
    if(tampa.lengthSq()<.1)tampa.set(0,1,0);
    nor.setXYZ(i*lados+j,tampa.x,tampa.y,tampa.z)
   }
   for(let j=0;j<lados;j++){
    const base=(j+lados)*3;
    ix[base]=cap+1;ix[base+1]=n*lados+(j+1)%lados;ix[base+2]=n*lados+j
   }
   definir(ind,3*lados,3*lados);
   const base=max(0,ini-1)*lados*3;
   for(const a of [pos,rgb,nor]){
    const inicio=a===rgb?luz*3*lados:base;
    definir(a,inicio,(n+1)*3*lados-inicio);a.addUpdateRange(cap*3,6)
   }
   g.setDrawRange(0,(n+1)*lados*6);
   const topo=.953+.111*v,r=.134*suave(-.015,.54,v);
   miolo.scale.set(r,(topo-.88)/2,r);miolo.position.y=(topo+.88)/2;
   miolo.material.color.copy(par[0]).lerp(par[1],.37).multiplyScalar(.68);
   antes=v;gosto=sabor;saindo=aberto
  }
 }
 function criar(){
  const raiz=new T.Group(),bico=V(),ponta=V();
  raiz.name='Ponto de Neve';
  suporte(raiz);biscoito(raiz);
  const {g:torneira,pescoco}=valvula(raiz),crescer=sorvete(raiz,ponta);
  let ultimo=0,folga=.17;
  function atualizar(tempo,voltas,sabor=0,aberto=false){
   const v=limitar(voltas,0,5),ligado=!!aberto&&torneira.visible;
   crescer(v,sabor,ligado);
   const dt=limitar(tempo-ultimo,0,.25);ultimo=tempo;
   folga=ligado?0:v?min(.17,max(folga,.078)+.77*dt):.32;
   bico.copy(ponta);bico.y+=v?folga:ligado?.14:.32;
   torneira.position.copy(bico);
   const h=2.24-bico.y-.205;
   pescoco.scale.y=h;pescoco.position.y=.205+h/2
  }
  atualizar(0,0,0,false);
  return {raiz,atualizar,bico,ponta,torneira}
 }
 return {criar}
})();
