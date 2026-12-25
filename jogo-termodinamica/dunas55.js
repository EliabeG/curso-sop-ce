'use strict';
// Acessórios do Ícaro. Nada é aplicado ao modelo dos adversários ou ao piloto fantasma.
function kitDunas55(base,juntas){
 // Mesmos pontos de apoio no chassi e na cópia de exposição. Medidas em metros.
 let envMap=null;
 base.traverse(o=>{if(!envMap&&o.material?.envMap)envMap=o.material.envMap});
 const liga=(color,metalness,roughness)=>new T.MeshStandardMaterial({color,metalness,roughness,envMap,side:T.DoubleSide});
 const grafite=liga(0x233143,.41,.335),titanio=liga(0x91a5b8,.69,.28);
 const luz=flat(0x56fff1,{toneMapped:false,side:T.DoubleSide});
 const grupos=[[],[],[],[]];
 function bloco(i,nome,p=base){
  const b=group(p);b.name=nome;grupos[i].push(b);return b
 }
 const faixa=(n,f)=>Array.from({length:n+1},(_,i)=>f(i/n,i));
 // Uma malha por acabamento em cada peça. Normais contínuas ao longo de cada
 // curva, separadas no vinco. Perfis fechados, com tampas nas pontas livres.
 function molde(p){
  const lotes=new Map();
  function perfil(mat,linhas,anel=false){
   if(!lotes.has(mat))lotes.set(mat,{v:[],f:[]});
   const {v,f}=lotes.get(mat),n=linhas[0].length;
   for(let k=0;k<n;k++){
    let a=v.length/3;
    for(let j=0;j<linhas.length;j++,a+=2){
     const l=linhas[j];v.push(...l[k],...l[(k+1)%n]);
     if(j)f.push(a-2,a-1,a+1,a-2,a+1,a)
    }
   }
   if(!anel)for(const l of [linhas[0],linhas[linhas.length-1]]){
    // Projeta no plano em que a tampa tem maior área.
    let pontos,area=0;
    for(let i=0;i<3;i++){
     const q=l.map(x=>new T.Vector2(x[i],x[(i+1)%3])),s=Math.abs(T.ShapeUtils.area(q));
     if(s>area){area=s;pontos=q}
    }
    if(!pontos)continue;
    const a=v.length/3;
    for(const x of l)v.push(...x);
    for(const [i,j,k] of T.ShapeUtils.triangulateShape(pontos,[]))f.push(a+i,a+j,a+k)
   }
  }
  function fechar(){
   for(const [m,{v,f}] of lotes){
    const g=new T.BufferGeometry();
    g.setAttribute('position',new T.Float32BufferAttribute(v,3));g.setIndex(f);g.computeVertexNormals();
    const o=mesh(g,m,0,0,0,p,false);
    o.name=p.name+(m===luz?' · traço luminoso':m===titanio?' · titânio':' · carbono')
   }
  }
  return {perfil,fechar}
 }
 // O plano da roda muda entre os eixos. Os anéis herdam o esterçamento do
 // munhão. A canaleta central passa por cima das dez pontas dos raios em Y.
 for(const j of juntas){
  const s=Math.sign(j.position.x),face=(j.position.z<0?1.039:1.068)-Math.abs(j.position.x);
  const p=bloco(0,'Anéis de roda',j),m=molde(p);
  // O primeiro quadro pode anteceder a carga da matriz. O LOD reposiciona
  // o munhão e compensa a diferença em relação a esta âncora local.
  p.userData.ancora55=j.position.x;
  m.perfil(grafite,faixa(64,u=>{
   const a=TAU*u;
   return [[.248,.0148],[.248,.011],[.251,.0067],[.253,.0067],[.256,.011],[.256,.0148]]
    .map(([r,x])=>[s*(face+x),r*Math.cos(a),r*Math.sin(a)])
  }),true);m.fechar();
  for(const [r,t,x,n] of [[.267,.0047,.0219,72],[.252,.0031,.0171,64],[.046,.0027,.0059,36]]){
   const o=mesh(new T.TorusGeometry(r,t,6,n),luz,s*(face+x),0,0,p,false);
   o.name='Anel '+Math.round(r*1000)+' mm';o.rotation.y=PI/2
  }
 }
 const saia=molde(bloco(1,'Saias laterais')),dif=molde(bloco(2,'Difusor traseiro')),asa=molde(bloco(3,'Asa dupla'));
 // Borda da soleira em décimos de milímetro, nas 22 divisões de pista de
 // flancos2.py. O encaixe envolve a aba exterior sem alcançar a cava do pneu.
 const borda=[10878,10597,10401,10375,10376,10399,10425,10453,10487,10531,10569,
  10587,10583,10557,10526,10521,10536,10563,10596,10641,10725,10969,11265];
 for(const s of [-1,1]){
  const lateral=faixa(22,(t,i)=>{
   const z=-1.036+2.031*t,h=.13+.018*(2*t-1)**4;
   const x=.0001*borda[i],w=.067+.062*Math.sin(PI*t)**2;
   const aba=.009+.024*Math.sin(PI*t)**.7+.032*Math.sin(PI*t**6)**2;
   return {p:(a,b)=>[s*(x+a),h+b,z],w,aba}
  });
  saia.perfil(grafite,lateral.map(({p,w,aba})=>[
   p(-.78*w,.034),p(-.76*w,.039),p(-.17*w,.018),p(-.021*w,.014),
   p(aba-.004,.008),p(aba,.004),p(aba,-.012),p(aba-.006,-.018),
   p(-.102*w,-.021),p(-.11*w,-.014),p(-.016*w-.0038,-.011),p(-.0036,.004),
   p(-.155*w,.012),p(-.68*w,.030)
  ]));
  saia.perfil(luz,lateral.slice(1,-1).map(({p,aba:a})=>[
   p(a-.0006,.001),p(a+.0015,.0001),p(a+.0015,-.008),p(a-.0006,-.009)
  ]));
  // O terminal é inclinado 9 mm em Z. A cinta une-se ao seu lado externo,
  // preservando o duto aberto, a parede interna e o chanfro da boca original.
  for(const x of [.538,.711]){
   function cinta(mat,pontos){
    dif.perfil(mat,faixa(32,u=>{
     const a=TAU*u,c=Math.cos(a),d=Math.sin(a);
     return pontos.map(([r,z])=>[s*(x+r*d),.322+r*c,z+.009*c])
    }),true)
   }
   cinta(titanio,[[.0723,2.334],[.076,2.334],[.079,2.34],[.079,2.356],
    [.0775,2.36],[.074,2.362],[.0723,2.358]]);
   cinta(luz,[[.0745,2.361],[.0774,2.3594],[.0776,2.3614],[.0747,2.363]])
  }
  // Seis extensões em cunha na borda de fuga das aletas existentes. A linha
  // de centro inclui os 9 mm de meia espessura e a abertura lateral de 1,6%.
  for(const x of [.064,.172,.280]){
   const extrator=[[.092,2.3956,.013],[.104,2.3947,.039],[.148,2.3914,.033],
    [.154,2.391,.032],[.209,2.3501,.014],[.231,2.3337,.005]];
   const secao=([y,z,d])=>(a,b)=>[s*(x+.009+.016*(z+b-2)+a),y,z+b];
   dif.perfil(grafite,extrator.map(l=>{
    const p=secao(l),d=l[2];
    return [p(-.011,-.003),p(-.012,.002),p(-.009,d-.002),p(-.006,d),
     p(.006,d),p(.009,d-.002),p(.012,.002),p(.011,-.003)]
   }));
   dif.perfil(luz,extrator.slice(1,-1).map(l=>{
    const p=secao(l),d=l[2];
    return [p(-.005,d-.0006),p(-.004,d+.0016),p(.004,d+.0016),p(.005,d-.0006)]
   }))
  }
  // As sapatas acompanham a inclinação da chapa pintada. Os montantes sobem
  // à frente do perfil móvel e só o ultrapassam acima da sua excursão máxima.
  const apoio=[[1.652,.9593,.028],[1.661,.9591,.043],[1.689,.9585,.046],
   [1.75,.9571,.046],[1.81,.9549,.046],[1.837,.9535,.042],[1.845,.9531,.026]];
  asa.perfil(grafite,apoio.map(([z,y,w])=>{
   const p=(x,h)=>[s*(.795+x),h,z];
   return [p(-w,y-.14*w-.0008),p(-w,.971),p(-w+.006,.976),
    p(w-.006,.976),p(w,.971),p(w,y+.14*w-.0008)]
  }));
  const pilares=[[.975,1.738,.066],[.995,1.744,.061],[1.032,1.765,.053],
   [1.092,1.795,.041],[1.142,1.820,.036],[1.173,1.845,.037],[1.198,1.882,.049],
   [1.217,1.930,.057],[1.226,1.975,.066],[1.241,2.010,.069]];
  asa.perfil(grafite,pilares.map(([y,z,w])=>{
   const p=(x,d)=>[s*(.795+x),y,z+d];
   return [p(-.013,-w),p(.013,-w),p(.019,-w+.006),p(.019,w-.006),
    p(.013,w),p(-.013,w),p(-.019,w-.006),p(-.019,-w+.006)]
  }));
  asa.perfil(titanio,pilares.slice(1,-1).map(([y,z,w])=>{
   const p=(x,d)=>[s*(.795+x),y,z+d];
   return [p(.0185,-.58*w),p(.0205,-.52*w),p(.0205,.58*w),p(.0185,.64*w)]
  }));
  // Berço superior. A face de contato repete a curvatura do intradorso.
  asa.perfil(grafite,faixa(10,u=>{
   const z=1.928+.165*u;
   function p(x,altura){
    const t=(.795+x)/1.082,v=(z-1.908+.077*t*t)/.297;
    const y=lamina((t+1)*.5,v,-.0117-.021*Math.sin(PI*v))[1];
    return [s*(.795+x),altura||y,z]
   }
   return [p(-.026,1.24),p(.026,1.24),p(.030,1.244),p(.030),p(-.030),p(-.030,1.244)]
  }));
  for(const z of [1.698,1.781])for(const x of [.765,.825]){
   asa.perfil(titanio,faixa(8,u=>{
    const a=TAU*u;
    return [[.006,.9755],[.006,.978],[.005,.979],[.002,.979],[.002,.9755]]
     .map(([r,y])=>[s*(x+r*Math.sin(a)),y,z+r*Math.cos(a)])
   }),true)
  }
  // Defletores terminais recortados. O plano interno prende a seção inteira.
  const ponta=[[1.797,1.298,1.316],[1.808,1.267,1.335],[1.844,1.255,1.351],
   [2.079,1.294,1.389],[2.137,1.322,1.401],[2.154,1.368,1.391]];
  asa.perfil(grafite,ponta.map(([z,inf,sup])=>{
   const p=(x,y)=>[s*x,y,z];
   return [p(1.081,inf),p(1.096,inf),p(1.101,inf+.006),
    p(1.101,sup-.004),p(1.097,sup),p(1.081,sup)]
  }));
  asa.perfil(luz,ponta.slice(1,-1).map(([z,inf,sup])=>{
   const p=(x,y)=>[s*x,y,z];
   return [p(1.10,sup-.009),p(1.102,sup-.009),p(1.102,sup-.019),p(1.10,sup-.019)]
  }));
  // Dois parafusos por defletor na linha média do perfil da asa.
  for(const v of [.18,.77]){
   const [,h,z]=lamina(1,v,-.0065-.0105*Math.sin(PI*v));
   asa.perfil(titanio,faixa(8,u=>{
    const a=TAU*u;
    return [[.007,1.1005],[.007,1.1025],[.005,1.104],[.002,1.104],[.002,1.1005]]
     .map(([r,x])=>[s*x,h+r*Math.sin(a),z+r*Math.cos(a)])
   }),true)
  }
 }
 function lamina(u,v,d){
  const t=2*u-1;
  return [1.082*t,1.257+.047*t*t+.053*v*v-.008*Math.sin(PI*v)+d,1.908-.077*t*t+.297*v]
 }
 asa.perfil(grafite,faixa(24,u=>[
  ...faixa(10,v=>lamina(u,v,0)),
  ...faixa(10,v=>lamina(u,1-v,-.013-.021*Math.sin(PI*v)))
 ]));
 asa.perfil(luz,faixa(24,u=>{
  const p=(y,z)=>{const q=lamina(u,1,y);q[2]+=z;return q};
  return [p(-.002,-.0006),p(-.0025,.0017),p(-.0105,.0017),p(-.011,-.0006)]
 }));
 saia.fechar();dif.fechar();asa.fechar();
 for(const p of grupos.flat())p.traverse(o=>{o.userData.kit55=true;o.castShadow=false});
 return (itens,cor)=>{luz.color.setHex(cor);grupos.forEach((ps,i)=>ps.forEach(p=>p.visible=!!itens[i]))}
}

function dunas55(){
 const s=new T.Scene(),cam=new T.PerspectiveCamera(31,1,.035,100);
 const antigos=new Set([plane,cube,cyl,gaussian]),recursos=new Set(),old=seed;
 seed=540193;
 try{
 const inox=(color,roughness=.34,metalness=.6)=>new T.MeshStandardMaterial({color,roughness,metalness});
 const env=texture(1024,512,(c,w,h)=>{
  c.fillStyle=grad(c,h,['#e2efff','#a5adc9','#27356a','#1c1436','#415770']);c.fillRect(0,0,w,h);
  for(let i=0;i<14;i++){
   c.fillStyle=['#efffff','#170f30','#fff5f0','#a9fcff','#251444','#ff5478','#491d59'][i%7];
   c.fillRect(i*74,119+i%3*12,45,132)
  }
  for(let i=0;i<10;i++){c.fillStyle='#ffffff';c.fillRect(i*107+5,40,81,41)}
  for(let i=0;i<4;i++){c.fillStyle=['#bdf6ff','#fbf3e1','#ffdbdb','#82d6fc'][i];c.fillRect(i*256,211,233,19)}
 });
 env.mapping=T.EquirectangularReflectionMapping;s.environment=env;s.background=new T.Color(0x190f29);
 s.fog=new T.FogExp2(0x221436,.034);
 s.add(new T.HemisphereLight(0xfff6ff,0xf5adac,1.51));
 function sol(c,i,x,y,z){const l=new T.DirectionalLight(c,i);l.position.set(x,y,z);s.add(l)}
 sol(0xe5f5ff,2.32,3,6,4);sol(0xff568b,3.04,-4,3,-4);sol(0x63dbff,2.14,4,2,-3);
 const cinza=inox(0x444965),escuro=inox(0x151729),aco=inox(0xa2a9b8,.23,.85),rosa=flat(0xff497d),gelo=flat(0xb3faff);
 function painel(m,x,y,z,w,h,p=s){
  const o=mesh(plane,m,x,y,z,p,false);o.scale.set(w,h,1);return o
 }
 const brilho55=(color,x,y,z,w,h,op,p=s)=>{
  const m=flat(color,{map:gaussian,transparent:true,opacity:op,depthWrite:false,blending:T.AdditiveBlending});
  const o=painel(m,x,y,z,w,h,p);o.renderOrder=3;return o
 };
 const piso=texture(1024,1024,(c,w,h)=>{
  c.fillStyle='#24273d';c.fillRect(0,0,w,h);noise(c,w,h,21);
  for(let i=0;i<w;i+=128){
   c.fillStyle='#070e21';c.fillRect(i,0,2,h);c.fillRect(0,i,w,2);
   c.fillStyle='#5b5975';c.fillRect(i+2,0,1,h);c.fillRect(0,i+2,w,1)
  }
 });
 piso.repeat.set(3,3);
 const solo=painel(flat(0xffffff,{map:piso,transparent:true,opacity:.76,depthWrite:false}),0,-.014,0,31,31);
 solo.rotation.x=-PI/2;solo.renderOrder=1;
 box(s,escuro,0,4,-6,29,11,.28);
 const lona=texture(2048,1024,(c,w,h)=>{
  c.fillStyle=grad(c,h,['#251228','#131723','#27122e']);c.fillRect(0,0,w,h);noise(c,w,h,8);
  for(let i=0;i<h;i+=20){c.fillStyle='#0004';c.fillRect(0,i,w,4);c.fillStyle='#aaa1';c.fillRect(0,i+4,w,2)}
  c.translate(1024,528);c.transform(1,0,-.26,1,0,0);c.textAlign='center';c.font='900 314px Barlow, Arial';
  c.shadowColor='#fa174c';c.shadowBlur=58;c.fillStyle='#ff7795';c.fillText('DUNAS',0,47);
  c.shadowBlur=12;c.fillStyle='#fff0df';c.fillText('DUNAS',0,47);
  c.shadowColor='#1ddaf9';c.shadowBlur=15;c.fillStyle='#c4fcff';c.font='800 53px Barlow, Arial';
  c.fillText('O F I C I N A    /    F O R T A L E Z A',0,138);
  for(let k of [-1,1]){c.fillStyle='#f74a75';c.fillRect(k<0?-950:513,-67,437,24);c.fillRect(k<0?-950:547,-21,403,11)}
 });
 painel(flat(0xffffff,{map:lona}),0,2.61,-5.83,10,5);
 for(let l of [-1,1]){
  for(let i=0;i<3;i++){
   const z=-5.2+i*2.36,x=l*(5.64+i*.61);
   box(s,cinza,x,2.78,z,.42,5.61,.38);
   box(s,escuro,x-.2*l,2.5,z,.05,5,.46);
   box(s,i%2?rosa:gelo,x,2.65,z+.21,.098,4.96,.05);
   brilho55(i%2?0xff2253:0x00caff,x,2.64,z+.26,1.7,9,.51);
   box(s,cinza,0,5.44,z,15,.31,.26);
   box(s,gelo,0,5.243,z,8.9,.082,.16);
   for(let k=0;k<3;k++)box(s,aco,x+l*(.32+k*.11),2.72,z,.052,5.48,.057)
  }
  box(s,escuro,l*4.72,.78,-4.19,1.61,1.53,1.05);
  for(let k=0;k<6;k++){
   box(s,cinza,l*4.72,.193+.235*k,-3.635,1.5,.214,.055);
   box(s,aco,l*4.72,.25+.235*k,-3.6,1.24,.036,.039)
  }
  for(let j=0;j<4;j++){
   const x=l*(4.36+j*.202);box(s,j%2?rosa:cinza,x,1.767,-4.11,.14,.44,.16);box(s,aco,x,2.01,-4.11,.07,.085,.08)
  }
  for(let i=0;i<2;i++){
   const x=l*(3.52+i*.198);box(s,i?gelo:rosa,x,.002,0,.047,.004,11);
   brilho55(i?0x28ceff:0xff1347,x,.018,0,.81,18,.71).rotation.x=-PI/2
  }
  box(s,l<0?rosa:gelo,l*3.68,2.65,-4.53,.066,5.1,.072);
  brilho55(l<0?0xff2854:0x17d7ff,l*3.68,2.65,-4.44,1.4,8,.96);
  brilho55(l<0?0xf82485:0x2686ff,l*3,.011,-1,5.5,17,.78).rotation.x=-PI/2
 }
 for(const z of [-2.8,2.8])for(let k=-13;k<14;k++)box(s,k%4===0?rosa:cinza,k*.24,.009,z,.124,.01,.251,0,-.52);
 const halo=brilho55(0xff1849,0,1.17,-5.44,12,5,.37);
 const motor=group(s),turbo=criarTurbo55();motor.add(turbo.raiz);turbo.raiz.position.y=1.69;
 box(motor,escuro,0,.28,0,3.42,.56,2.01);box(motor,aco,0,.582,0,3.48,.103,2.13);
 box(motor,cinza,0,.644,0,3.36,.023,2.02);box(motor,gelo,0,.429,1.016,3.24,.038,.012);
 for(let j=-8;j<=8;j++)box(motor,cinza,.179*j,.204,1.022,.075,.267,.02,0,0,-.38);
 for(let k=0;k<4;k++)for(const l of [-1,1]){
  const q=mesh(new T.CylinderGeometry(.057,.064,.061,6),aco,1.5*l,.686,k*.572-.86,motor,false);
  q.rotation.y=k*.725
 }
 const mancha=(p,w,h,y=0)=>{
  const o=painel(flat(0x000010,{map:gaussian,transparent:true,opacity:1,depthWrite:false}),0,y,0,w,h,p);
  o.rotation.x=-PI/2;o.renderOrder=2;return o
 };
 mancha(motor,7,5);mancha(motor,4.21,3.13,.659);
 const auto=group(s),copia=group(auto),mat=new Map(),pneus=[];
 function duplicar(o,p){
  if(o.userData.kit55||o.userData.distante56||!o.visible&&o!==chassi&&o!==asa&&!o.userData.blender56||o.isSprite||o===jatos||o===icaro56.condutor)return;
  const eVidro=o===icaro56.vidroGT||o===matrizGT56.vidro||o.userData.metal56==='vidro';
  if(o.isMesh&&o.material.transparent&&!eVidro&&o.userData.metal56!=='lentes')return;
  const m=o.material;
  let n;
  if(m){
   antigos.add(o.geometry);
   if(m.map===license){antigos.add(license);mat.set(m,flat(0xffffff,{map:license}))}
   if(!mat.has(m)){
    const a=m===corCarro?inox(m.color,.193,.54):eVidro?inox(0x121d37,.122,.76):
     m===aro||m===metal?inox(m.color,.218,.84):m===borracha?inox(0x10111a,.89,0):
     m.isMeshBasicMaterial?flat(m.color):inox(m.color,m.vertexColors?.433:.351,m.vertexColors?.23:.37);
    // A projeção herda a malha do carro. O estúdio mantém a própria luz.
    a.side=m.side;a.vertexColors=m.vertexColors;
    if(eVidro){frota56.fumê(a,.652);a.vertexColors=false}
    if(o.userData.metal56==='lentes')frota56.fumê(a,.173);
    mat.set(m,a)
   }
   n=mesh(o.geometry,mat.get(m),0,0,0,p,false)
  }else n=group(p);
  n.position.copy(o.position);n.scale.copy(o.scale);n.rotation.copy(o.rotation);
  // A maquete usa o perfil detalhado mesmo se o carro ficou longe da oficina.
  if(o.userData.porta56)n.rotation.y=0;
  if(o===asa&&matrizGT56.vidro)n.position.set(0,1.024,2.058);
  if(o===asa||o.name==='Apoios fixos')n.visible=asa.visible;
  for(const k of o.children)duplicar(k,n);
  return n
 }
 const casco=duplicar(chassi,copia);casco.rotation.set(0,0,0);casco.position.set(0,0,0);
 const js=rodas.map(r=>{
  const p=group(copia);p.position.copy(r.parent.position);if(matrizGT56.vidro)p.position.x=.921*Math.sign(p.position.x);pneus.push(duplicar(r,p));
  for(const o of r.parent.children)if(o.name==='Pinça')duplicar(o,p);
  return p
 });
 const kit=kitDunas55(casco,js);
 const escape=combustao56.montar(group(casco),true);
 const reflexo=copia.clone(true);auto.add(reflexo);reflexo.scale.y=-1;reflexo.position.y=-.026;
 const pares=[];reflexo.traverse(o=>{if(o.userData.jato56)o.renderOrder=0;pares.push(o)});
 const orig=[];copia.traverse(o=>orig.push(o));
 mancha(auto,6.35,9.05,.016);mancha(auto,4.41,7.74,.019);
 for(let l of [-1,1]){
  const far=brilho55(0xff1126,l*.721,.779,2.36,1.64,.65,.62,auto);
  const o=brilho55(0xff0c29,l*.72,.012,2.29,2.73,4.55,.81,auto);o.rotation.x=-PI/2;
  const luz=brilho55(0xd8ffff,l*.67,.599,-2.461,1.544,.618,.78,auto);luz.rotation.y=PI;
 }
 return {
  atualizar(f,r,dt){
   const quieto=movimentoSuave.matches,t=quieto?0:f.t;
   const bancada=['prova','explica','rotor'].includes(f.modo),rot=f.modo==='rotor',pux=f.modo==='puxada';
   auto.visible=!bancada;motor.visible=bancada;
   const x=r.x,y=r.y,vw=innerWidth,vh=innerHeight;
   const dist=Math.max((bancada?3.91:5.94)/r.w,(bancada?3.55:3.77)/r.h)*vh/(2*Math.tan(29*PI/360));
   const ang=bancada?.183:pux?.138:.185;
   cam.position.set(0,Math.sin(ang)*dist+(bancada?1.78:.98),Math.cos(ang)*dist);
   cam.lookAt(0,bancada?1.78:.98,0);cam.fov=29;cam.clearViewOffset();cam.setViewOffset(vw,vh,vw/2-x,vh/2-y,vw,vh);
   if(bancada){
    const a=rot?1-f.passos/3:f.etapa?.21:.77;
    f.aberto=mix(f.aberto,a,quieto?1:1-Math.exp(-9*dt));
    motor.rotation.y=-(.31+.555*f.aberto)+f.giro;
    turbo.atualizar(f.aberto,rot?-f.indice*PI/6:t*.741,f.cor)
   }else{
    auto.rotation.y=(pux?-.47:-.86)+f.giro+Math.sin(t*.488)*.103;
    kit(f.ver,f.cor);
    const v=pux?f.rpm/100:0;
    for(const p of pneus)p.rotation.x=quieto?0:-f.roda;
    casco.position.y=quieto?0:v*.008*Math.sin(t*44);
    escape(t,pux&&(v>.66||f.flash>0),true,quieto,v);
    for(let i=1;i<orig.length;i++){
     const o=orig[i],espelho=pares[i];
     espelho.visible=o.visible;espelho.quaternion.copy(o.quaternion);
     if(o===casco)espelho.position.y=o.position.y;
     if(o.userData.jato56)espelho.scale.z=o.scale.z
    }
   }
   halo.material.opacity=.36+.04*Math.sin(t);
   opticaOrla.render(null,s,cam)
  },
  destruir(){
   recursos.add(env);
   s.traverse(o=>{
    if(o.geometry&&!antigos.has(o.geometry)&&!o.isSprite)recursos.add(o.geometry);
    if(o.isInstancedMesh)recursos.add(o);
    if(o.material)for(const m of [].concat(o.material)){
     recursos.add(m);for(const a of Object.values(m))if(a?.isTexture&&!antigos.has(a))recursos.add(a)
    }
   });
   recursos.forEach(a=>a.dispose())
  }
 }
 }finally{seed=old}
}
