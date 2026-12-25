'use strict';
// Veleiros fundeados. A origem local é o eixo do mastro e a proa aponta para -Z.
const marinaOrla=(()=>{
 const creme=0xfff7e4,prata=0xb3c5ce,aco=0x516172,azul=0x113048,vidro=0x102330,madeira=0xb57846;
 const cascos=[0xbc3526,0x12877f,0x145d89,0xf19423,0x273c61,0x92304d];
 const fixo={p:[],c:[]},faixa={p:[],c:[]},ferragens={p:[],c:[]};
 const cobre=0xc58341,escuro=0x202931,salva=0xe54a1d,teca=0xbd8958;
 let perto=false;
 function tri(t,a,b,c){
  const g=perto?ferragens:t===null?faixa:fixo,q=new T.Color(t===null?0xffffff:t);
  for(const v of [a,b,c]){
   g.p.push(v.x,v.y,v.z);g.c.push(q.r,q.g,q.b);
  }
 }
 function face(t,a,b,c,d){tri(t,a,b,c);tri(t,c,d,a)}
 function tubo(t,a,b,r,n=3,tampas=false){
  const eixo=b.clone().sub(a).normalize();
  const u=V().crossVectors(eixo,Math.abs(eixo.y)>.9?V(1,0,0):V(0,1,0)).normalize();
  const v=V().crossVectors(eixo,u);
  function p(o,i){return o.clone().addScaledVector(u,r*Math.cos(i*TAU/n)).addScaledVector(v,r*Math.sin(i*TAU/n))}
  for(let j=0;j<n;j++){
   face(t,p(a,j),p(a,j+1),p(b,j+1),p(b,j));
   if(tampas&&j&&j<n-1){
    tri(t,p(a,0),p(a,j+1),p(a,j));tri(t,p(b,0),p(b,j),p(b,j+1))
   }
  }
 }
 function bloco(t,x,y,z,w,h,d){
  const p=(i,j,k)=>V(x+i*w/2,y+j*h/2,z+k*d/2);
  for(const s of [-1,1]){
   face(t,p(s,-1,-1),p(s,1,-1),p(s,1,1),p(s,-1,1));
   face(t,p(-1,s,-1),p(1,s,-1),p(1,s,1),p(-1,s,1));
   face(t,p(-1,-1,s),p(-1,1,s),p(1,1,s),p(1,-1,s))
  }
 }
 function aro(x,y,z,raio,bitola,cor,n=20){
  function ponto(i,j){
   const r=raio+bitola*Math.cos(j*TAU/6);
   return V(x+r*Math.cos(i*TAU/n),y+r*Math.sin(i*TAU/n),z+bitola*Math.sin(j*TAU/6))
  }
  for(let i=0;i<n;i++)for(let j=0;j<6;j++){
   face(typeof cor==='function'?cor(i):cor,ponto(i,j),ponto(i+1,j),ponto(i+1,j+1),ponto(i,j+1))
  }
 }
 // Balizas longitudinais com boca variável, popa de espelho e costado curvo.
 const balizas=[[-5.65,.025,.839],[-4.62,.584,.692],[-3.41,1.008,.554],[-1.98,1.391,.491],
  [-.36,1.635,.462],[1.25,1.706,.472],[2.76,1.634,.497],[4.21,1.422,.551],[4.82,1.227,.584]];
 const secoes=[balizas[0]];
 for(let i=0;i+1<balizas.length;i++){
  const a=balizas[i],b=balizas[i+1],a0=balizas[i-1]||a,b1=balizas[i+2]||b;
  secoes.push(a.map((x,j)=>(x+b[j])/2+(x+b[j]-a0[j]-b1[j])*.0625),b)
 }
 const fim=secoes.length-1;
 const niveis=[[-1.31,.34],[-.62,.82],[-.47,.883],[-.378,.921],[.184,.993],[.299,1],[.396,1]];
 function borda(j,k,lado){
  const [z,r,h]=secoes[j],[y,f]=niveis[k];
  return V(lado*r*f,y+(h-.396)*Math.max(0,(y+.61)/1.006),z);
 }
 for(let i=0;i<secoes.length-1;i++){
  face(madeira,borda(i,6,-1),borda(i,6,1),borda(i+1,6,1),borda(i+1,6,-1));
  face(azul,borda(i,0,-1),borda(i,0,1),borda(i+1,0,1),borda(i+1,0,-1));
  for(const lado of [-1,1]){
   for(let j=0;j<6;j++){
    face([azul,azul,creme,null,creme,azul][j],borda(i,j,lado),borda(i+1,j,lado),borda(i+1,j+1,lado),borda(i,j+1,lado));
   }
   const a=borda(i,6,lado),b=borda(i+1,6,lado),h=V(0,.54,0);
   tubo(creme,a,b,.039,5);
   if(!(i%2)){
    const c=borda(i+2,6,lado);
    tubo(prata,a,a.clone().add(h),.018,5);
    tubo(prata,a.clone().add(h),c.clone().add(h),.014);
    perto=true;
    tubo(aco,a,a.clone().addScaledVector(h,.155),.041,6,true);
    tubo(aco,a.clone().addScaledVector(h,.5),c.clone().addScaledVector(h,.5),.009);
    perto=false
   }
  }
 }
 for(const k of [0,fim])for(let j=0;j<6;j++){
  face([azul,azul,creme,null,creme,azul][j],borda(k,j,-1),borda(k,j,1),borda(k,j+1,1),borda(k,j+1,-1))
 }
 for(const s of [-1,1]){
  const p=borda(fim,6,s);
  tubo(prata,p,p.clone().add(V(0,.54,0)),.022,4);
  tubo(prata,p.clone().add(V(0,.54,0)),V(.31*s,1.124,4.82),.019,4);
 }
 tubo(prata,V(.025,1.379,-5.65),V(-.025,1.379,-5.65),.019,5);
 for(const s of [-1,1]){
  tubo(azul,V(0,-.79,-1.27),V(.23*s,-2.18,.65),.095);
  face(aco,V(0,-.82,-1.41),V(0,-.82,1.32),V(.12*s,-2.14,.97),V(.12*s,-2.14,-.46));
  // As faixas de vidro substituem painéis do costado. O caixilho acompanha
  // os mesmos quatro vértices da janela, mesmo onde o convés se estreita.
  const p=(x,y,z)=>V(x*s,y,z);
  const a=p(.832,.45,-2.54),b=p(1.18,.45,2.27),c=p(.981,1.36,2.06),d=p(.69,1.19,-1.84);
  const A=V(0,.45,-2.54),B=V(0,.45,2.27),C=V(0,1.43,2.06),D=V(0,1.29,-1.84);
  function paineis(p0,p1,p2,p3,v){
   const ponto=(u,h)=>p0.clone().lerp(p1,u).lerp(p3.clone().lerp(p2,u),h);
   for(let j=0;j<v.length-1;j++){
    const u=v[j],f=v[j+1];
    for(const [y,h,cor] of [[0,.438,creme],[.438,.842,j%2?vidro:creme],[.842,1,creme]]){
     const e=ponto(u,y),r=ponto(f,y),k=ponto(f,h),l=ponto(u,h);
     face(cor,e,r,k,l);
     if(cor!==vidro)continue;
     perto=true;
     for(const [m,n] of [[e,r],[r,k],[k,l],[l,e]]){
      const d=n.clone().sub(m).setLength(.012);
      tubo(escuro,m.clone().sub(d),n.clone().add(d),.021,4,true)
     }
     tubo(aco,e.clone().lerp(l,.82),r.clone().lerp(k,.82),.008);
     perto=false
    }
   }
  }
  paineis(a,b,c,d,[0,.061,.251,.283,.479,.511,.707,.739,.937,1]);
  paineis(A,a,d,D,[0,.061,.891,1]);paineis(B,b,c,C,[0,.41,.91,1]);
  face(creme,d,c,C,D);tubo(prata,d,c,.034,5);
  const trilho=(u,h=0)=>d.clone().lerp(c,u).lerp(D.clone().lerp(C,u),.2).add(V(0,h,0));
  tubo(teca,trilho(.12,.085),trilho(.957,.085),.029,5,true);
  for(const u of [.12,.417,.69,.957])tubo(aco,trilho(u,-.027),trilho(u,.085),.02,4);
  bloco(azul,1.045*s,.591,3.17,.53,.22,1.81);
  bloco(creme,1.045*s,.736,3.17,.546,.116,1.846);
  bloco(teca,1.275*s,.869,3.17,.087,.239,1.846);
  const h=p(1.229,1.79,2.56),m=p(1.169,1.79,3.59);
  tubo(aco,p(1.275,.89,3.997),m,.029,5);
  tubo(prata,p(1.275,.89,2.39),h,.029,5);
  face(null,h,m,V(0,2.06,3.59),V(0,2.06,2.56));
  tubo(prata,m,V(0,2.06,3.59),.021,4);
  tubo(prata,h,V(0,2.06,2.56),.021,4);tubo(prata,h,m,.021,4);
  // Estais e cruzetas.
  tubo(aco,p(1.547,.45,.83),p(.792,6.783,0),.018);
  tubo(aco,p(.792,6.783,0),V(0,12.07,0),.014);
  tubo(prata,p(.834,6.783,0),V(0,6.783,0),.043);
  tubo(aco,p(1.547,.45,-.29),V(0,6.783,0),.014);
  perto=true;
  for(const [z,o] of [[.83,p(.792,6.783,0)],[-.29,V(0,6.783,0)]]){
   const f=p(1.547,.45,z);
   tubo(prata,f,f.clone().lerp(o,.05),.034,6,true);
   tubo(escuro,f,f.clone().lerp(o,.017),.052,6,true)
  }
  tubo(creme,p(.085,1.34,.08),p(.081,11.56,.08),.012);
  tubo(cobre,p(.1,1.36,.13),p(.106,11.38,.13),.009);
  tubo(aco,p(1.275,.861,2.617),m,.018);
  // Guinchos, mordedores, cabos em tensão e luzes de navegação.
  for(const z of [2.847,3.991]){
   const corpo=(u,h,r,c)=>tubo(c,p(1.274,u,z),p(1.274,h,z),r,8,true);
   corpo(.977,1.031,.119,aco);corpo(1.031,1.169,.073,escuro);
   corpo(1.169,1.198,.09,prata);corpo(1.198,1.209,.031,escuro);
   for(let j=0;j<3;j++)corpo(1.059+j*.033,1.082+j*.033,.079,teca);
   if(z<3)tubo(teca,p(1.22,1.136,z),p(.047,1.44,.033),.011)
  }
  for(const z of [2.922,3.483])bloco(0xd5caba,1.018*s,.793,z,.431,.013,.014);
  tubo(escuro,p(.689,1.192,-1.837),p(.688,1.242,-1.836),.074,7,true);
  tubo(s>0?0x43cf99:0xfa4925,p(.688,1.242,-1.836),p(.688,1.308,-1.835),.061,7,true);
  for(const z of [-4.27,4.421]){
   const x=z>0?1.067:.493,y=z>0?.562:.656;
   for(const j of [-1,1])tubo(aco,p(x,y-.027,z+.069*j),p(x,y+.084,z+.069*j),.025,5);
   tubo(prata,p(x,y+.084,z-.189),p(x,y+.084,z+.189),.028,5,true)
  }
  // Balanço de popa, escada e espelho com suporte do leme.
  tubo(aco,p(.25,.628,4.543),p(.25,.628,5.03),.032,5,true);
  tubo(aco,p(.25,.531,4.543),p(.25,.628,4.543),.032,5,true);
  tubo(prata,p(.25,.539,4.543),p(.25,.589,4.543),.071,6,true);
  tubo(prata,p(.25,.628,5.03),p(.25,-.517,5.03),.032,5,true);
  tubo(aco,p(.25,-.326,4.79),p(.25,-.326,5.03),.028,5);
  tubo(prata,p(.31,1.124,4.82),p(.31,.584,4.82),.019,4);
  perto=false
 }
 tubo(aco,V(0,.451,0),V(0,12.51,0),.083,8,true);
 tubo(prata,V(0,2.603,0),V(.34,2.477,4.13),.062,6,true);
 tubo(aco,V(0,12.31,0),V(0,.82,-5.472),.021);
 tubo(aco,V(0,12.31,0),V(.427,.49,4.691),.016);
 tubo(0xffba47,V(0,12.25,0),V(0,12.518,0),.116,6,true);
 tri(null,V(0,12.37,0),V(0,11.98,0),V(.21,12.15,1.39));
 perto=true;
 for(let i=0;i<fim;i++){
  const [z,x,h]=secoes[i],[z2,x2,h2]=secoes[i+1];
  // Frisos longitudinais recortados pela borda, com o mesmo arqueamento da teca.
  for(let j=-12;j<=12;j++){
   const a=.126*j,w=Math.abs(a)+.022;
   if(w>=Math.max(x,x2))continue;
   const t=x<w?(w-x)/(x2-x):0,u=x2<w?(x-w)/(x-x2):1;
   const v=(s,k)=>V(a+.004*s,h+.005+(h2-h)*k,z+(z2-z)*k);
   face(0x51321d,v(-1,t),v(1,t),v(1,u),v(-1,u))
  }
 }
 // Escotilha, vigia de proa e âncora de roldana.
 bloco(aco,0,.597,-3.396,.812,.118,.726);
 bloco(vidro,0,.666,-3.396,.719,.033,.619);
 for(const s of [-1,1]){
  bloco(prata,s*.206,.694,-3.091,.18,.033,.058);
  bloco(aco,s*.067,.816,-5.038,.044,.11,.693);
  tubo(aco,V(s*.048,.754,-5.231),V(s*.062,.945,-5.222),.021,5);
  tubo(azul,V(s*.086,.728,-4.827),V(s*.086,.927,-4.827),.077,7,true);
  tubo(prata,V(s*.086,.927,-4.827),V(s*.086,.953,-4.827),.096,8,true)
 }
 tubo(prata,V(-.112,.915,-5.23),V(.112,.915,-5.23),.041,8,true);
 tubo(escuro,V(0,.923,-4.852),V(0,.923,-5.473),.03,5,true);
 for(let j=0;j<19;j++){
  const z=-5.453+j*.032;tubo(j%2?aco:prata,V(0,.923,z),V(0,.923,z+.014),.041,5)
 }
 for(let j=0;j<5;j++)bloco(teca,0,.493-.22*j,5.031,.485,.042,.089);
 // Roda do leme e pedestal, escada da cabine e boia presa ao púlpito de popa.
 tubo(prata,V(0,.51,3.31),V(0,1.119,3.31),.079,8,true);
 tubo(aco,V(0,1.053,3.305),V(0,1.053,3.561),.057,8,true);
 bloco(azul,0,1.175,3.29,.28,.137,.177);
 bloco(0x51a9bf,0,1.177,3.382,.197,.078,.014);
 aro(0,1.053,3.535,.293,.028,teca,24);
 for(let i=0;i<6;i++){
  const a=i*TAU/6;
  tubo(prata,V(0,1.053,3.535),V(.293*Math.cos(a),1.053+.293*Math.sin(a),3.535),.013,4)
 }
 for(let j=0;j<10;j++)bloco(j%2?teca:madeira,0,.554+j*.073,2.269-j*.0158,.643,.062,.058);
 bloco(aco,0,1.405,1.615,.73,.11,.869);
 bloco(teca,0,1.478,1.615,.698,.045,.775);
 for(let j=0;j<7;j++)bloco(0x6c492c,0,1.501,1.31+.103*j,.631,.008,.011);
 aro(-.794,.856,4.914,.241,.054,i=>i%5<1?creme:salva);
 for(const s of [-1,1])tubo(creme,V(-.794+.161*s,1.049,4.921),V(-.794+.161*s,1.125,4.815),.016,4);
 tubo(prata,V(.426,.541,4.691),V(.426,.636,4.671),.057,7,true);
 for(const [y,l,r,c] of [[1.323,.149,.137,prata],[2.527,.125,.109,escuro],[6.728,.132,.093,prata],[11.517,.164,.109,aco]]){
  tubo(c,V(0,y,0),V(0,y+l,0),r,8,true)
 }
 // Proteção de atracação. A coroa e o olhal ficam no lote próximo.
 // O cilindro e o cabo aparecem também pelas janelas nos modos internos.
 for(const s of [-1,1])for(const [z,x] of [[-.53,1.641],[1.377,1.697],[3.122,1.594]]){
  const a=V(s*(x+.126),.399,z),b=V(s*(x+.144),-.132,z+.054);
  perto=false;
  tubo(creme,a,b,.118,8,true);
  tubo(azul,V(s*(x-.032),.443,z-.171),a,.017,4);
  tubo(azul,V(s*(x-.032),.443,z+.171),a,.017,4);
  perto=true;
  for(const t of [.051,.903]){
   const p=a.clone().lerp(b,t),q=a.clone().lerp(b,t+.053);
   tubo(azul,p,q,.122,10,true)
  }
  tubo(prata,a,V(a.x,.459,a.z),.039,6,true)
 }
 // Enrolador da escota e mordedor junto à escada de popa.
 for(const s of [-1,1]){
  const x=.93*s;
  tubo(aco,V(x,.554,4.357),V(x,.748,4.357),.093,10,true);
  for(let i=0;i<4;i++)tubo(i%2?creme:teca,V(x,.604+i*.023,4.357),V(x,.623+i*.023,4.357),.106,10,true);
  tubo(prata,V(x,.752,4.357),V(x,.759,4.607),.022,6,true);
  tubo(azul,V(x,.739,4.607),V(x,.881,4.607),.038,6,true);
  tubo(creme,V(x,.62,4.446),V(s*.795,.58,4.779),.015,4)
 }
 perto=false;
 // Superfícies de tecido em dois cortes, cada painel infla no centro.
 for(const buja of [false,true]){
  const cols=7,faixas=[0,.07,.142,.239,.356,.513,.692,.86,.91,.982,1];
  function pano(i,v){
   const u=i/cols,l=1-v;
   const y=buja?1.197+9.86*v+u*l*.976:2.661+9.059*v-u*l*.093;
   const z=buja?(-5.15+u*4.659)*l-.56*v:.12+u*(3.957*l+.263*v);
   const f=Math.sin(PI*u)*Math.pow(l,.85);
   return V((buja?.897:.666)*f+.314*u*l,y-.193*f,z);
  }
  for(let j=0;j<faixas.length-1;j++)for(let i=0;i<cols;i++){
   const a=faixas[j],b=faixas[j+1];
   const t=j===0||(!buja&&(j===2||j===7))?null:(!buja&&j===1?azul:(j%2?creme:0xe8e9da));
   // A buja termina em um único punho. Duas faces ali produziriam uma
   // segunda face de área nula e uma normal indefinida sob luz rasante.
   const p=pano(i,a),q=pano(i+1,a),r=pano(i+1,b),s=pano(i,b);
   if(buja&&b===1)tri(t,p,q,r);else face(t,p,q,r,s);
   perto=true;
   if(j%2===0)tubo(j===0?aco:0xbdb7a6,p,q,j===0?.012:.008);
   if(i===0)tubo(teca,p,s,.017);
   if(i+1===cols)tubo(aco,q,r,.012);
   perto=false
  }
  if(buja){
   tubo(aco,pano(0,0),V(0,.932,-5.29),.023);
   tubo(aco,pano(0,1),V(0,12.161,0),.022);
   tubo(teca,pano(cols,0),V(1.547,.477,.83),.018)
  }else{
   tubo(aco,pano(0,1),V(0,11.76,0),.021);
   for(const n of [0,cols])tubo(aco,pano(n,0),V(n*.046,2.586-n*.014,n*.559+.123),.024)
  }
 }
 const tinta=new T.MeshPhongMaterial({vertexColors:true,side:T.DoubleSide,shininess:54,specular:0x392f21});
 tinta.name='Regata · lona de cruzeiro, teca e esmalte';
 if(typeof aeromar56!=='undefined')aeromar56.revestir(tinta,.64,.28,.34,.61);
 function montar(dados){
  const g=new T.BufferGeometry();
  g.setAttribute('position',new T.Float32BufferAttribute(dados.p,3));
  g.setAttribute('color',new T.Float32BufferAttribute(dados.c,3));
  g.computeVertexNormals();
  const o=new T.InstancedMesh(g,tinta,posVeleiros.length);
  o.name='Regata de Costa Clara';scene.add(o);return o;
 }
 const barco=montar(fixo),pintura=montar(faixa),detalhe=montar(ferragens);
 detalhe.name='Ferragens de convés';detalhe.count=0;detalhe.visible=false;
 detalhe.frustumCulled=false;detalhe.instanceMatrix.setUsage(T.DynamicDrawUsage);
 // Nos cenários fechados o veleiro inteiro usa uma única malha. As mesmas
 // geometrias são reaproveitadas nas janelas da base, galpões e estação.
 const modelos=new Map(),fosco=new T.MeshLambertMaterial({vertexColors:true,side:T.DoubleSide});
 function veleiro(pai,comprimento,altura,boca,indice,axial=false){
  const cor=cascos[indice%cascos.length];
  if(!modelos.has(cor)){
   const g=new T.BufferGeometry(),rgb=new T.Color(cor);
   const c=new Float32Array(fixo.c.length+faixa.c.length);c.set(fixo.c);
   for(let i=fixo.c.length;i<c.length;i+=3){c[i]=rgb.r;c[i+1]=rgb.g;c[i+2]=rgb.b}
   g.setAttribute('position',new T.Float32BufferAttribute(fixo.p.concat(faixa.p),3));
   g.setAttribute('color',new T.BufferAttribute(c,3));g.computeVertexNormals();
   modelos.set(cor,g)
  }
  const o=new T.Mesh(modelos.get(cor),fosco);
  o.name='Veleiro';o.rotation.y=axial?0:PI/2;
  o.scale.set(boca/3.412,altura/12.518,comprimento/10.47);pai.add(o)
 }
 const tempo={value:0};
 const espelho=new T.InstancedMesh(plane,new T.ShaderMaterial({
  uniforms:{tempo,escuro:night},transparent:true,depthWrite:false,
  vertexShader:`
   varying vec2 local,olho;
   void main(){
    vec4 p=instanceMatrix*vec4(position,1.);
    vec3 delta=cameraPosition-instanceMatrix[3].xyz;
    olho=vec2(dot(delta,instanceMatrix[0].xyz)/18.,dot(delta,instanceMatrix[1].xyz)/28.);
    local=position.xy*vec2(18.,28.);
    gl_Position=projectionMatrix*viewMatrix*p;
   }
  `,
  fragmentShader:`
   varying vec2 local,olho;
   uniform float tempo,escuro;
   void main(){
    vec2 d=normalize(olho+vec2(.001)),v=vec2(-d.y,d.x);
    float y=dot(local,d),x=dot(local,v);
    // Ondulação do reflexo. A frequência fina some antes de entrar em
    // conflito com o passo dos pixels no horizonte.
    float perto=1.-smoothstep(.035,.203,fwidth(y));
    float fase=y+.086*sin(2.73*x-.69*tempo)+.07*sin(y*2.31+3.1*x+tempo);
    float onda=.36*sin(fase*7.1+tempo*1.67)+perto*(.22*sin(fase*18.2-tempo*.86)+.13*cos(fase*37.1+3.7*x+tempo));
    float q=length((local-vec2(.0,.27))/vec2(2.48,6.15));
    float sombra=(1.-smoothstep(.33,1.26,q))* .69;
    float r=1.-smoothstep(.0,12.8,y);
    float reflexo=(1.-smoothstep(.0,.16+r*(1.1+2.1*abs(d.x)),abs(x+onda)))*r;
    reflexo*=smoothstep(1.1,3.72,y)*smoothstep(-.62,.87,onda)*(.45+.28*perto);
    reflexo*=1.-smoothstep(7.,9.,abs(local.x));
    vec3 claro=mix(vec3(.87,.72,.57),vec3(.12,.18,.264),escuro);
    gl_FragColor=vec4(mix(vec3(.011,.051,.065),claro,reflexo),max(sombra,reflexo*.53));
   }
  `}),posVeleiros.length);
 espelho.name='Sombra dos veleiros';scene.add(espelho);
 const pose=new T.Object3D();
 posVeleiros.forEach(({x,z},i)=>{
  const a=.56*Math.sin(x*.57+z*.64)+(i%3===1?PI:0);
  pose.position.set(x,0,z);pose.rotation.set(0,a,0);pose.scale.set(1,1,1);pose.updateMatrix();
  barco.setMatrixAt(i,pose.matrix);pintura.setMatrixAt(i,pose.matrix);
  pintura.setColorAt(i,new T.Color(cascos[i%cascos.length]));
  pose.position.y=-.626;pose.rotation.set(-PI/2,a,0,'YXZ');pose.scale.set(18,28,1);pose.updateMatrix();
  espelho.setMatrixAt(i,pose.matrix);
 });
 const matriz=new T.Matrix4();
 function atualizar(t){
  tempo.value=t;
  const raio=typeof eco!=='undefined'&&eco?44:76,vista=camera.position;
  detalhe.count=0;
  for(let i=0;i<posVeleiros.length;i++){
   const {x,z}=posVeleiros[i];
   if((x-vista.x)**2+(z-vista.z)**2+(4-vista.y)**2>raio**2)continue;
   barco.getMatrixAt(i,matriz);detalhe.setMatrixAt(detalhe.count++,matriz)
  }
  detalhe.visible=detalhe.count>0;
  if(detalhe.visible)detalhe.instanceMatrix.needsUpdate=true
 }
 return {atualizar,veleiro};
})();
