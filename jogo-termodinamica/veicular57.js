'use strict';
// Orla Térmica · oficina de carrocerias e equipamentos. As peças seguem o
// referencial do fabricante e compartilham índices, normais e cor por vértice.
// Não há simulação adicional, consumo da semente da cidade ou textura remota.
const veicular57=(()=>{
 const {sin,cos,abs,min,max,sqrt}=Math,TAU=Math.PI*2,PI=Math.PI,lados=[-1,1];
 const preto=0x090e15,oleo=0x141c28,antracito=0x283441,aco=0x546574,
  aluminio=0x9eabb9,prata=0xd0dce2,ambar=0xff9829,rubi=0xb92039,agua=0x30cbcb;
 const serie=(n,f)=>Array.from({length:n+1},(_,i)=>f(i/n));
 const lote=()=>frota56.lote57();
 const malhas=new Map();
 let material;
 // Uma chamada por conjunto articulado. A malha desaparece a distância
 // com histerese. Reutiliza-se a mesma geometria em veículos repetidos.
 function montar(p,nome,alcance,producao,chave){
  let g=chave&&malhas.get(chave);
  if(!g){
   const l=lote();producao(l);g=l.geometria();
   if(chave)malhas.set(chave,g)
  }
  material??=new T.MeshPhongMaterial({vertexColors:true,shininess:54,specular:0x434e59,side:T.DoubleSide});
  const o=new T.Mesh(g,material),lod=new T.LOD();
  o.name=nome;o.receiveShadow=true;lod.name=nome+' • equipamento';lod.userData.veicular57=true;
  lod.addLevel(o,0);lod.addLevel(new T.Group(),alcance,.13);p.add(lod);
  return lod
 }
 // Contorno de retângulo com quatro arcos verdadeiros. As tampas usam
 // diagonais em leque sem vértices coincidentes no centro.
 function caixa(l,c,x,y,z,w,h,d,r,arcos=3){
  r=min(r,.48*w,.48*d);
  const junta=min(.17*h,r*.37),n=4*(arcos+1);
  function canto(i,k=0,altura=y){
   i=i%n;
   const q=Math.floor(i/(arcos+1)),a=(q+i%(arcos+1)/arcos)*PI*.5;
   return [x+(q===0||q===3?1:-1)*(w*.5-r)+(r-k)*cos(a),altura,
    z+(q<2?1:-1)*(d*.5-r)+(r-k)*sin(a)]
  }
  const perfil=[[junta,-h*.5],[0,-h*.5+junta],[0,h*.5-junta],[junta,h*.5]];
  l.pele(c,n,3,(u,v)=>{
   const [a,b]=perfil[Math.round(v*3)];
   return canto(Math.round(u*n),a,y+b)
  },true);
  for(const s of lados)for(let i=1;i<n-1;i+=2){
   const p=j=>canto(j,junta,y+s*h*.5);
   if(s<0)l.face(c,p(0),p(i),p(i+1),p(i+2));else l.face(c,p(0),p(i+2),p(i+1),p(i))
  }
 }
 const ponto=(x,y,z,r,a,eixo,k=0)=>{
  const u=r*cos(a),v=r*sin(a);
  return eixo==='x'?[x+k,y+u,z+v]:eixo==='y'?[x+u,y+k,z-v]:[x+u,y+v,z+k]
 };
 function aro(l,c,x,y,z,r,e,eixo='z',n=16){
  l.fio(c,serie(n,u=>ponto(x,y,z,r,TAU*u,eixo)),e,5)
 }
 function disco(l,c,x,y,z,r,e,eixo='z',n=12){
  const p=(i,k)=>ponto(x,y,z,r,i*TAU/n,eixo,k);
  l.pele(c,n,1,(u,v)=>p(n*u,e*(v-.5)));
  for(const s of lados)for(let i=1;i<n-1;i+=2){
   const q=j=>p(j,s*e*.5);
   if(s===1)l.face(c,q(0),q(i),q(i+1),q(i+2));else l.face(c,q(0),q(i+2),q(i+1),q(i))
  }
 }
 // Vidro de teto verdadeiro. As abas de chapa deixam o vão aberto e usam
 // exatamente a malha do vidro nas bordas, mesmo na troca de resolução.
 function teto(d,nivel,n,tinta,l,vidros,p){
  if(d.tipo>1||!nivel){tinta.pele(0,n,n,(u,v)=>p(u,2*v-1));return}
  const a=Math.round(n*.15),b=Math.round(n*(d.tipo?.79:.715)),i=Math.round(n*.176);
  const faixa=(m,h,j,k,t)=>m.pele(0,j-h,t-k,(u,v)=>p((h+u*(j-h))/n,2*(k+v*(t-k))/n-1));
  faixa(tinta,0,a,0,n);faixa(tinta,b,n,0,n);
  faixa(tinta,a,b,0,i);faixa(tinta,a,b,n-i,n);
  faixa(vidros,a,b,i,n-i);
  const borda=(u,v)=>p((a+u*(b-a))/n,(2*v-1)*(1-2*i/n));
  for(const t of [0,1]){
   l.fio(oleo,serie(n-i*2,u=>borda(t,u)),.021,5);
   l.fio(oleo,serie(b-a,u=>borda(u,t)),.019,5)
  }
  if(d.tipo)l.fio(oleo,serie(n-i*2,u=>borda(.49,u)),.038,6);
  if(nivel===2){
   for(const t of [0,1]){
    const pontos=serie(b-a,u=>borda(u,t));
    l.fio(aco,pontos.map(([x,y,z])=>[x,y+.018,z]),.0035);
    l.fio(0x3c4048,pontos.map(([x,y,z])=>[x,y-.016,z]),.016,5)
   }
  }
 }
 function freio(l,escuro,claro,s,x,r,n){
  // Pista de atrito, rebaixo para ventilação e duas séries desencontradas
  // de furos. Os furos se movem com o disco, as pinças pertencem ao chassi.
  l.torno(0x778593,s,0,0,0,[[x,r],[x+.002,r*.967],[x+.002,r*.638],[x,r*.608]],n);
  claro.torno(prata,s,0,0,0,[[x+.0024,r*.912],[x+.0024,r*.9]],n);
  for(let i=0;i<n;i++){
   const a=TAU*i/n,k=(i%2?.73:.837)*r;
   escuro.pele(preto,3,1,(u,v)=>{
    const b=a+.057*(u-.5)+.014*v,j=k+.007*(v-.5);
    return [s*(x+.0029),j*cos(b),j*sin(b)]
   })
  }
 }
 function pneu(l,tipo,s,r,h){
  const util=tipo>0;
  freio(l,l,l,s,.0895,h*.736,24);
  l.torno(preto,s,0,0,0,[[.113,h+.008],[.117,h+.018],[.117,h+.021],[.114,h+.025]],28);
  l.torno(0x434951,s,0,0,0,[[.115,r-.04],[.117,r-.044],[.115,r-.048]],28);
  for(let i=0;i<28;i++){
   const a=i*TAU/28;
   // Ombro dentado da picape e do utilitário. No sedã a banda se estreita
   // em lâminas de drenagem. O topo continua dentro do raio de rolamento.
   for(const dir of lados)l.pele(util?0x222833:preto,3,1,(u,v)=>{
    const b=a+.052*dir+.11*u+(util?.166:.022)*v;
    const k=r+.0007-.017*max(0,(u-.68)/.32);
    return [s*dir*(.01+.096*u),k*cos(b),k*sin(b)]
   });
   const k=h+.43*(r-h);
   if(tipo!==0||i%7<5)l.pele(0x414956,1,1,(u,v)=>{
    const b=a+.035*u+.061*v,j=k+.009*(u-.5);
    return [s*.1185,j*cos(b),j*sin(b)]
   })
  }
  l.bloco(0x17202a,s*.122,h*.86,-.041,.021,.02,.011,-.153);
  l.bloco(aluminio,s*.133,h*.86,-.041,.006,.012,.009,-.153)
 }
 // A moldura e os comandos assentam sobre o painel inclinado da cabine.
 function habitaculo(l,y,h,z,miolo,acento,gt){
  const k=h-y,v=z-.399;
  for(const s of lados){
   const x=miolo*s;
   for(let i=0;i<4;i++){
    const a=.082+i*.069;
    l.fio(0x343d49,serie(5,u=>{
     const f=2*u-1;
     return [x+f*.126,y+k*a+.009*f*f,z+.075+.011*f*f]
    }),.005)
   }
   // Cintos presos nos ombros e costura dupla dos encostos.
   for(const dir of gt?lados:[s]){
    const q=x+dir*.123;
    l.fio(gt?acento:0x343c48,[[q,y+k*.53,z+.177],[q,y+k*.467,z+.094],
     [x+dir*.117,y+k*.341,z+.072],[x+dir*(gt?.079:.016),y+.019,z+.039]],gt?.023:.016,5);
    l.bloco(gt?aluminio:aco,q,y+k*.414,z+.081,.046,.027,.015,.15)
   }
   // Defletores de ar individuais.
   for(const j of [.204,.618]){
    const altura=y+(j<.3?.065:.044),q=v+(j<.3?.113:.058);
    l.bloco(preto,s*j,altura,q,.106,.046,.025,-.21);
    for(let i=0;i<3;i++)l.bloco(i===1?aluminio:aco,s*j,altura+.011*(i-1),q+.014,.087,.004,.009,-.21)
   }
   if(gt){
    l.fio(aco,[[-miolo+s*.09,y+.024,v+.144],[-miolo+s*.125,y+.082,v+.121],[-miolo+s*.113,y+.177,v+.112]],.01)
   }
  }
  for(let i=0;i<6;i++)l.bloco(i<4?agua:ambar,-.077+.031*i,y+.112,v+.078,.024,.008,.005,-.16);
  for(const s of lados){
   const x=-miolo+s*.084;
   disco(l,oleo,x,y+.097,v+.084,.058,.019,'z',16);
   aro(l,aluminio,x,y+.097,v+.094,.051,.004,'z',16);
   l.fio(ambar,[[x,y+.097,v+.099],[x+.022*s,y+.122,v+.099]],.003);
   l.bloco(aco,-miolo+s*.078,y+.086,v+.177,.044,.036,.02);
   for(const t of lados)l.bloco(preto,-miolo+s*.078,y+.086+t*.009,v+.189,.032,.01,.005)
  }
  l.bloco(0x5c7992,0,y+.083,v+.078,.179,.023,.004,-.18);
  l.fio(0x83d3e9,[[-.066,y+.069,v+.082],[-.031,y+.089,v+.082],[.012,y+.085,v+.082],[.067,y+.094,v+.082]],.0028);
  if(gt){
   l.bloco(oleo,0,h-.039,z-.16,.151,.075,.23);
   l.bloco(0xdacba7,0,h-.077,z-.158,.117,.009,.102)
  }
 }
 // Unidade térmica da van. A caixa é apoiada em duas longarinas que
 // atravessam o vinco do teto. Hélices, bocas e protetores usam a mesma peça.
 function condensador(l,x,y,z,detalhe,cor=0xe2e8ed){
  for(const s of lados)l.bloco(oleo,x+s*.286,y+.02,z,.076,.092,.813);
  caixa(l,aco,x,y+.066,z,.973,.05,.876,.163,2);
  caixa(l,cor,x,y+.138,z,.968,.144,.868,.176,detalhe?4:2);
  for(const s of lados){
   const q=x+s*.227;
   disco(l,preto,q,y+.212,z+.049,.194,.007,'y',detalhe?24:10);
   if(!detalhe)continue;
   for(let i=0;i<7;i++)l.pele(aco,4,2,(u,v)=>{
    const a=TAU*i/7+.37*u*u+.509*v,k=.031+.143*u;
    return [q+k*cos(a),y+.225+.012*(v-.5),z+.049+k*sin(a)]
   });
   disco(l,aluminio,q,y+.228,z+.049,.054,.017,'y');
   for(const r of [.073,.118,.167,.196])aro(l,aco,q,y+.239,z+.049,r,.005,'y',20);
   for(const a of [0,PI/3,-PI/3])l.bloco(0x89939c,q,y+.245,z+.049,.412,.008,.009,0,a);
   for(const i of lados){
    const t=q+i*.132;
    for(const k of [-.28,.318])disco(l,aco,t,y+.212,z+k,.011,.005,'y',6)
   }
  }
  if(!detalhe)return;
  for(const s of lados){
   l.bloco(oleo,x,y+.135,z+s*.434,.553,.109,.009);
   for(let i=0;i<5;i++)l.bloco(aluminio,x,y+.101+i*.017,z+s*.441,.546,.007,.014,.27*s);
   for(let i=0;i<9;i++)l.bloco(aco,x+s*.485,y+.135,z+.202-.05*i,.005,.081,.016,.18)
  }
 }
 function bau(l,y,perto){
  // Caixa de ferramentas, duas cintas de catraca e trilho de fixação
  // assentados acima das nervuras da caçamba. Cavas das rodas livres.
  const k=y-.302;
  caixa(l,aco,0,k+.144,1.133,1.078,.282,.492,.039,perto?3:1);
  caixa(l,preto,0,k+.289,1.133,1.104,.039,.51,.037,2);
  caixa(l,aluminio,0,k+.323,1.133,1.11,.044,.512,.034,2);
  for(const s of lados){
   if(perto){
    for(let i=0;i<4;i++)l.bloco(0x7f909f,s*.299,k+.076+.033*i,1.379,.312,.012,.013);
    l.bloco(preto,s*.362,k+.239,1.39,.099,.116,.023);
    l.bloco(prata,s*.362,k+.243,1.408,.069,.08,.019);
    l.bloco(oleo,s*.362,k+.229,1.42,.038,.017,.011);
    l.fio(aco,[[s*.551,k+.163,1.046],[s*.586,k+.169,1.064],[s*.586,k+.169,1.191],[s*.551,k+.163,1.208]],.01);
    for(const z of [1.538,1.927]){
     l.bloco(aco,s*.744,y-.014,z,.061,.039,.108);
     l.fio(prata,[[s*.731,y-.009,z-.027],[s*.731,y+.041,z-.024],[s*.731,y+.041,z+.024],[s*.731,y-.009,z+.027]],.008)
    }
    for(let j=0;j<5;j++)l.bloco(0x798b9c,s*(.216+.061*j),k+.346,1.127,.011,.006,.37)
   }
   l.fio(0xcb6520,[[s*.143,k,.873],[s*.143,k+.339,.869],[s*.143,k+.352,.896],
    [s*.143,k+.352,1.372],[s*.143,k+.334,1.399],[s*.143,k,1.414]],.019,4);
   if(perto){
    l.bloco(preto,s*.143,k+.138,1.405,.064,.092,.041);
    l.bloco(aluminio,s*.143,k+.158,1.425,.053,.073,.024,.28)
   }
  }
 }
 function civil(d,nivel,l,tinta,frente,tras,lateral,topo,ponta,janelaPonto,parabrisas,tetoPonto){
  const {tipo,y,h,w,a,b,r}=d,perto=nivel===2;
  if(!nivel){
   if(tipo===3)l.bloco(0xdfe6ea,0,h+.104,.44,.93,.221,.842);
   if(tipo===2)l.bloco(aluminio,0,y-.143,1.133,1.08,.318,.492);
   return
  }
  if(tipo===2)bau(l,y,perto);
  if(tipo===3)condensador(l,0,h,.44,perto);
  if(tipo===1)for(const u of [.22,.763]){
   const [x,k,z]=tetoPonto(.106+.81*u,.799);
   const q=k+.038+.039*sin(u*PI);
   for(const s of lados)l.bloco(antracito,s*x,q+.024,z,.082,.061,.128);
   caixa(l,aco,0,q+.051,z,x*2+.151,.044,.077,.034,2);
   if(perto)l.bloco(preto,0,q+.075,z,x*2-.056,.009,.034)
  }
  if(tipo===0){
   const [x,k,z]=tetoPonto(.862,0);
   l.oval(antracito,x,k,z,.04,.027,.112,8,4);
   tinta.pele(0,6,4,(u,v)=>{
    const t=.24+1.91*v;
    return [.038*cos(t)*sin(PI*u),k-.003+.077*sin(PI*u)*sin(t),z-.087+.177*u+.019*sin(PI*u)]
   })
  }
  // Laço de arremate, placas de proteção e apoios de acesso. A seção varia
  // com o avanço do para-choque e mantém o raio original de contato.
  const p=(s,z,t,e)=>lateral(s,z,t,false,e);
  for(const s of lados){
   for(const dir of lados){
    const altura=dir<0?d.placaF:d.placaT;
    const z=dir<0?-2.201:2.183;
    const borda=(x,k,q)=>[s*x,k,ponta(x,z)+dir*q];
    if(perto)for(const t of lados)disco(l,aco,s*.19,altura+.042*t,dir<0?-2.237:2.213,.006,.005,'z',6);
    if(perto&&tipo!==0)for(const x of [.39,.776])disco(l,preto,...borda(x,.328,.012),.012,.008,'z',8);
    if(tipo===0&&dir===1){
     const bg=u=>topo(u*.862,2.067);
     const labio=(u,v,k)=>{const [x,y,z]=bg(u);return [s*x,y+.009+.031*v+k,z+.089*v]};
     tinta.pele(0,9,2,(u,v)=>labio(u,v,0));
     l.pele(preto,9,1,(u,v)=>labio(u,v,-.019));
     tinta.pele(0,9,1,(u,v)=>labio(u,1,-.019*v));
     tinta.pele(0,1,1,(u,v)=>labio(1,u,-.019*v))
    }
    if(dir<0){
     const alto=tipo===0?.209:.284;
     const b=(u,v)=>borda(.851*u,alto+.047*u**3-.051*v,.021+.009*v);
     l.pele(tipo===1?aluminio:antracito,10,1,b);
     l.pele(preto,10,1,(u,v)=>{const [x,k,z]=b(u,1);return [x,k+.009*v,z+.191*v]});
     if(perto){
      l.fio(tipo===0?aco:oleo,serie(11,u=>b(u,1)),.008);
      if(tipo>0)for(let i=0;i<4;i++)l.fio(preto,[b(.101+i*.128,.21),b(.107+i*.128,.81)],.006)
     }
    }
   }
   if(tipo===2||tipo===1){
    const z=tipo===1?.011:-.129,comprimento=tipo===1?1.733:1.446;
    caixa(l,oleo,s*(w-.042),.174,z,.177,.063,comprimento,.081,2);
    if(perto){
     l.fio(aluminio,[[s*(w+.025),.162,z-comprimento*.476],[s*(w+.049),.164,z-comprimento*.447],
      [s*(w+.049),.164,z+comprimento*.447],[s*(w+.025),.162,z+comprimento*.476]],.01,5);
     for(let i=-8;i<=8;i++)l.bloco(aco,s*w,.205,z+i*comprimento*.051,.068,.008,.016);
     for(const t of lados)l.bloco(aco,s*(w-.119),.168,z+t*.482,.238,.034,.076)
    }
   }
   if(!perto)continue;
   // Reflex de posição sobre a carcaça do retrovisor.
   frente.fio(0,[[s*1.045,d.farol+.233,-1.021],[s*1.097,d.farol+.233,-1.007],[s*1.129,d.farol+.233,-.975]],.007);
   l.fio(oleo,[[s*.986,d.farol+.2,-.887],[s*1.025,d.farol+.185,-.879],[s*1.099,d.farol+.202,-.892]],.009);
   // Canaleta e defletor acompanham o vidro, da base até a coluna A.
   const borda=t=>{const [x,k,z]=janelaPonto(s,t,.931);return [x+.014*s,k,z]};
   const fim=tipo===3?.398:tipo===2?.813:tipo===1?.47:.421;
   l.fio(oleo,serie(9,u=>borda(.048+(fim-.048)*u)),.014,5);
   l.fio(aco,serie(9,u=>borda(.048+(fim-.048)*u).map((a,i)=>i===0?a+.013*s:a)),.0035);
   if(tipo===3){
    // Chapa canelada da porta deslizante. As faixas afundam no painel
    // e se fecham junto à dobra da porta, sem prolongá-la sobre o vidro.
    for(let i=0;i<3;i++)tinta.pele(0,12,4,(u,v)=>{
     const [x,k,z]=janelaPonto(s,.481+.235*u,.284+.18*i+.096*v);
     return [x+s*(.019*sin(PI*v)*min(1,8*u,8-8*u)-.001),k,z]
    });
    for(let i=0;i<3;i++){
     const [x,k,z]=parabrisas(1,s*.842,.175+.296*i);
     l.bloco(oleo,x,k,z+.021,.104,.046,.045);
     l.bloco(aco,x,k,z+.041,.088,.029,.018)
    }
   }
   // Pinça fixa e plaqueta em contraste, visíveis entre os raios.
   for(const centro of [a,b]){
    const j=tipo===0?r*.47:r*.404;
    const cor=tipo===0?rubi:tipo===1?0xc6692f:0x768494;
    l.oval(cor,s*.956,r+.021,centro+j,.011,.082,.027,10,5,.173);
    l.bloco(oleo,s*.966,r+.025,centro+j,.004,.06,.021,.173);
    for(const t of lados)disco(l,aluminio,s*.967,r+.017+t*.049,centro+j+t*.009,.007,.004,'x',6)
   }
   if(tipo===2||tipo===3)for(const centro of [a,b]){
    const z=centro+r+.049;
    l.bloco(oleo,s*.841,.201,z,.188,.217,.013,.088);
    l.bloco(aco,s*.841,.147,z+.017,.139,.019,.005)
   }
   if(tipo===0){
    const soleira=serie(10,u=>p(s,-.841+1.69*u,.125,.013));
    l.fio(aco,soleira,.008);
    for(let i=0;i<3;i++)l.fio(0x323e4d,serie(4,u=>p(s,-.846+.041*i+.045*u,.574+.135*u,.012)),.014,5)
   }
  }
  if(perto){
   habitaculo(l,y+.009,h,-.084,.41,0x82644b,false);
   if(tipo<2)for(let i=0;i<8;i++)l.fio(0x836243,serie(11,u=>{
    const [x,k,z]=parabrisas(1,1.532*u-.766,.197+.078*i);
    return [x,k-.002,z-.002]
   }),.0016,3);
   if(tipo>0&&tipo!==3){
    const [x,k,z]=parabrisas(1,0,.849);
    l.bloco(oleo,x,k,z+.007,.394,.039,.044);
    tras.bloco(0,x,k,z+.026,.351,.023,.012)
   }
  }
 }
 function esporte(l,rs,capo,cupula,flanco,cauda){
  if(!moldesGT[+rs])moldesGT[+rs]=montarGeral(rs,capo,cupula,flanco,cauda);
  const acento=rs?0x18c2ca:0xce7b34;
  for(const s of lados){
   const face=(f,z,e=0)=>{const [x,y,q]=capo(s*f,z);return [x,y+e,q]};
   // Tomadas de ar no capô. O rebaixo, a nervura externa e a torção das
   // lâminas assentam em cada superfície de carroceria, sem painéis planos.
   const canal=(u,v,e=0)=>{
    const f=(rs?.277:.294)+v*(rs?.206:.197)+(rs?.041*u:.055*(1-u));
    const z=(rs?-1.944:-1.951)+u*(rs?.516:.531)+.06*v*v;
    return face(f,z,.007+e)
   };
   l.pele(0x070b10,9,6,canal);
   for(const i of [0,1])l.fio(antracito,serie(11,u=>canal(u,i,.003)),.009);
   const n=rs?4:5;
   for(let j=0;j<n;j++){
    const t=(j+.54)/n;
    const lamina=(u,v)=>canal(t+(v-.5)*.784/n+.037*(.5-u),u,.003+(.018+.009*sin(PI*u))*v);
    l.pele(rs?0x153947:antracito,7,2,lamina);
    l.fio(rs?0x356372:aco,serie(8,u=>lamina(u,1)),.004)
   }
   const [x,y,z]=face(.563,-1.873,.006);
   disco(l,oleo,x,y,z,.053,.013,'y',16);
   disco(l,aluminio,x,y+.008,z,.04,.011,'y',16);
   disco(l,preto,x,y+.015,z,.023,.006,'y',12);
   l.fio(prata,[[x,y+.015,z-.019],[x+s*.031,y+.038,z-.012],[x+s*.033,y+.038,z+.014],[x,y+.015,z+.021]],.005);
   l.fio(aco,serie(8,u=>face(.559+.082*u,-1.875-.104*u,.024-.019*u)),.004);
   // Bocal de refrigeração dos freios acima da roda traseira.
   const tomada=(u,v)=>{
    const a=(rs?.773:.814)+v*(rs?.119:.101)+.018*sin(PI*u);
    return face(a,.993+.594*u+.048*v,.009)
   };
   l.pele(preto,9,5,tomada);
   for(let j=0;j<5;j++){
    const aba=(u,v)=>{
     const [x,y,z]=tomada(.03+.194*j+.151*v+.026*u,.031+.934*u);
     return [x,y+.003+.038*v*sin(PI*u),z]
    };
    l.pele(antracito,7,2,aba);
    l.fio(j===0?acento:aco,serie(6,u=>aba(u,1)),.004)
   }
   // Vidro lateral dividido junto à coluna dianteira e calha superior.
   const vedacao=(f,z,d)=>{const [x,y,q]=cupula(s*f,z);return [x+s*d,y+d*.51,q]};
   l.fio(oleo,serie(13,u=>vedacao(.641+.298*u,-.552-.139*u,.008)),.011,5);
   l.fio(0x566370,serie(12,u=>vedacao(.592-.046*u,-.417+.684*u,.011)),.006);
   const pe=(u,t,k)=>{const [x,y,z]=flanco(s,u,t);return [x+s*k,y,z]};
   // Estrutura triangular dos espelhos e parafusos no prolongador de saia.
   const haste=rs?[s*1.016,1.021,-.543]:[s*1.03,.897,-.607];
   l.fio(oleo,[pe(-.49,.983,0),[s*.974,haste[1]-.064,haste[2]+.051],haste],.013,6);
   for(let i=0;i<6;i++){
    const q=pe(-.678+.237*i,.071,.014);
    disco(l,aco,...q,.01,.023,'x',8)
   }
   // Filtro e porcas sob a janela traseira. Todas as aletas são presas
   // às travessas já animadas pela inclinação do monocoque.
   for(let j=0;j<5;j++){
    const z=(rs?.858:1.008)+j*(rs?.144:.158),w=rs?.339:.348;
    const aleta=(u,v)=>{
     const f=w*u,q=z-(rs?.31*f*f:0)+.081*v;
     const [x,k,b]=cupula(s*f,q);
     return [x,k+(rs?.023:.011)+v*(.041-.009*u),b]
    };
    l.pele(0x17202b,8,2,aleta);
    l.fio(aco,serie(9,u=>aleta(u,1)),.004);
    const [x,k,b]=aleta(.9,.245);
    disco(l,aluminio,x,k+.003,b,.009,.006,'y',8)
   }
   // Filete de dutos e crivos de exaustão nos cantos da traseira.
   const traseira=(x,y,e)=>[s*x,y,cauda(x,rs?2.225:2.29)+e];
   const j=rs?.65:.756;
   for(let i=0;i<5;i++){
    const x=j+i*.026,b=rs?.46:.319;
    for(let k=0;k<3;k++)l.fio(aco,[traseira(x,b+k*.027,.057),traseira(x+.024,b+.01+k*.027,.057)],.003)
   }
  }
  if(rs){
   const [x,y,z]=cupula(-.363,.303);
   disco(l,antracito,x,y+.013,z,.041,.026,'y',14);
   disco(l,aluminio,x,y+.037,z,.023,.031,'y',10);
   l.fio(preto,[[x,y+.038,z],[x,y+.165,z+.045],[x,y+.307,z+.139]],.006,6)
  }
 }
 // Plano geral dos GTs. As seções são as mesmas dos moldes de competição,
 // com menos amostras e um único lote para borrachas, teto e vidros.
 const moldesGT=[];
 let fibra;
 function montarGeral(rs,capo,cupula,flanco,cauda){
  const tinta=frota56.lote57(false),l=lote(),frente=frota56.lote57(false),freio=frota56.lote57(false);
  const fim=rs?2.225:2.29,a=rs?-1.37:-1.39,b=rs?1.34:1.387,r=rs?.465:.405;
  tinta.pele(0,20,10,(u,v)=>capo(2*v-1,(2*u-1)*fim));
  l.pele(0x283e57,15,10,(u,v)=>cupula(2*v-1,rs?-1.254+2.97*u:-1.49+3.47*u));
  const teto=(f,z)=>{const [x,y,t]=cupula(f,z);return [x,y+.017,t]};
  tinta.pele(0,6,6,(u,v)=>teto(.571*(2*v-1),-.418+.924*u));
  for(const s of lados){
   const f=(z,t,arco)=>rs?flanco(s,z,t,0,arco):flanco(s,z,t);
   for(const [p,q] of [[-fim,a-r],[a+r,b-r],[b+r,fim]])tinta.pele(0,6,3,(u,v)=>f(p+.00001+(q-p-.00002)*u,v,false));
   for(const j of [a,b]){
    const arco=(u,t)=>f(j-(r-.00001)*cos(PI*u),t,true);
    tinta.pele(0,9,2,arco);
    l.fio(oleo,serie(9,u=>arco(u,0)),rs?.044:.02,4)
   }
   for(const dir of lados){
    const z=dir*fim;
    tinta.pele(0,5,1,(u,v)=>{
     const [x,y,t]=capo(u*s,z);return [x,v?y:rs?.266:.179,t]
    });
    const p=(x,y)=>[s*x,y,cauda(s*x,z)+dir*.047];
    l.pele(preto,4,1,(u,v)=>p(.819*u,(rs?.318:.21)+(rs?.259:.171)*v));
    if(dir<0)frente.fio(0,[p(.459,rs?.602:.453),p(.643,rs?.622:.49),p(.809,rs?.631:.53)],.038);
    else freio.fio(0,[p(.208,rs?.787:.689),p(.61,rs?.807:.711),p(.833,rs?.824:.752)],.042)
   }
   l.fio(rs?0x00506a:0xefb566,serie(7,u=>{const [x,y,z]=f(-.881+1.741*u,.199+.183*u,false);return [x+s*.028,y,z]}),.03);
   const x=rs?.586:.519,k=rs?1.136:1.022;
   l.fio(oleo,[[s*x,rs?.916:.791,1.836],[s*x,k,2.04]],.044);
   l.bloco(antracito,s*.99,k+.043,2.046,.03,.121,.29,-.135);
   l.fio(oleo,[f(-.578,1,false),[s*1.042,rs?1.023:.916,-.53]],.026);
   l.oval(aco,s*1.048,rs?1.032:.924,-.543,.122,.061,.089,6,4)
  }
  l.bloco(0x101822,0,rs?1.156:1.031,2.044,1.996,.051,.235,-.123);
  return {tinta:tinta.geometria(),outros:l.geometria(),led:frente.geometria(),freioGT:freio.geometria()}
 }
 function grausGT(root){
  const corpo=root.getObjectByName('monocoque'),m=moldesGT[+!!root.userData.dunaRS],materiais={};
  corpo.traverse(o=>{if(o.material?.name)materiais[o.material.name]=o.material});
  fibra??=new T.MeshLambertMaterial({vertexColors:true,side:T.DoubleSide});
  const g=new T.Group();g.name='GT • plano geral';g.visible=false;root.add(g);
  for(const [k,geo] of Object.entries(m)){
   const o=new T.Mesh(geo,materiais[k]||fibra);o.name='Distante • '+k;
   o.userData.distante56=true;o.receiveShadow=true;g.add(o)
  }
  return dist2=>{
   const longe=dist2>(g.visible?45:52)**2;
   if(longe!==g.visible){g.visible=longe;corpo.visible=!longe}
   if(longe){g.position.copy(corpo.position);g.quaternion.copy(corpo.quaternion)}
  }
 }
 // Freios e pneus dos serviços especiais. A orientação e o avanço lateral
 // saem do pivô de cada roda. No caminhão os eixos têm bitolas diferentes.
 function rodasDeServico(p,tipo){
  const medidas={
   taxi:[.118,.262,.292,.106,.35],geada:[.127,.219,.267,.116,.366],
   apoio:[.176,.283,.311,.159,.385],onibus:[.157,.302,.375,.135,.47],
   brigada:[.207,.321,.359,.185,.46]
  }[tipo];
  if(!medidas)return;
  const rodas=[];
  p.traverse(o=>{
   if(!o.isGroup)return;
   if(tipo==='geada'?/^Roda (dianteira|traseira)/.test(o.name):o.name===(tipo==='onibus'?'Roda':'Rolamento'))rodas.push(o)
  });
  for(const o of rodas){
   const q=o.name==='Rolamento'?o.parent:o,s=Math.sign(q.position.x),tras=q.position.z>0;
   const [x0,r0,r1,x1,r2]=medidas,x=x0+(tipo==='brigada'&&tras?.025:0);
   montar(o,'Banda e indicação do aro',19,l=>{
    if(tipo==='taxi')l.torno(0x141820,s,0,0,0,[[-.099,.33],[-.077,.347],[-.052,.35],[.053,.35],[.077,.347],[.099,.33]],32);
    l.torno(0x353d48,s,0,0,0,[[x-.006,r0],[x+.003,r0+.003],[x+.004,r0+.009],[x-.005,r0+.012]],24);
    const face=tipo==='brigada'?x-.007:x;
    for(let j=0;j<24;j++){
     const a=j*TAU/24;
     if(j%6!==5)l.pele(0x464e57,2,1,(u,v)=>{
      const b=a+.019*u+.104*v,k=r1+.016*(u-.5);
      return [s*(face+.003),k*cos(b),k*sin(b)]
     });
     for(const d of lados)l.pele(0x242934,2,1,(u,v)=>{
      const b=a+.036*d+.062*u+.062*v;
      const r=r2+.0008-(tipo==='onibus'||tipo==='apoio'?.021:.013)*u*u;
      return [s*d*(.041+(x1-.041)*u),r*cos(b),r*sin(b)]
     })
    }
    const a=.419;
    l.bloco(oleo,s*(x+.011),r0*.948*cos(a),r0*.948*sin(a),.034,.023,.014,a);
    l.bloco(aco,s*(x+.027),r0*.948*cos(a),r0*.948*sin(a),.013,.016,.013,a)
   },'rodado '+tipo+' '+s+' '+x)
  }
 }
 function projetor(l,x,y,z,r,dir=-1){
  disco(l,preto,x,y,z,r,.036,'z',16);
  aro(l,aluminio,x,y,z+dir*.021,r*.915,r*.073,'z',16);
  disco(l,0x34546a,x,y,z+dir*.023,r*.79,.008,'z',14);
  l.oval(0xc2e6f2,x,y,z+dir*.028,r*.658,r*.679,.014,10,5);
  for(let i=-2;i<=2;i++)l.bloco(0x809ca6,x+.228*i*r,y,z+dir*.042,.003,r*1.01,.004)
 }
 function radio(l){
  // Escada sanfonada recolhida no bagageiro, livre da identificação
  // traseira, da haste de transmissão e do percurso da parabólica.
  for(const z of [.037,.51]){
   l.bloco(aco,-.583,2.291,z,.495,.03,.066);
   l.bloco(oleo,-.807,2.349,z,.025,.144,.057);
   l.bloco(oleo,-.362,2.349,z,.025,.144,.057)
  }
  for(let i=0;i<3;i++){
   const y=2.323+i*.041;
   for(const x of [-.771,-.395]){
    l.bloco(aluminio,x,y,.277,.038,.034,.661);
    disco(l,aco,x,y,i%2?-.031:.585,.021,.047,'x',10)
   }
   for(const z of [.109,.404])l.bloco(0x8da7af,-.583,y,z,.361,.026,.041)
  }
  for(const z of [.037,.51])l.bloco(0xd56328,-.583,2.427,z,.471,.014,.048);
  for(const s of lados){
   for(const z of [-1.576,1.611]){
    l.torno(0x39434c,s,0,.42,z,[[1.017,.297],[1.023,.301],[1.023,.308],[1.017,.315]],24);
    for(let i=0;i<16;i++){
     const a=i*PI/8;
     l.bloco(0x475058,s*1.022,.42+.352*cos(a),z+.352*sin(a),.006,.014,.032,a+.165)
    }
   }
   for(let i=0;i<3;i++){
    const x=s*(.591+.093*i);
    aro(l,aco,x,.844,-2.594,.043,.006,'z',14);
    disco(l,0xb1d5e5,x,.844,-2.595,.027,.01,'z',12)
   }
  }
  const z=1.927;
  caixa(l,oleo,.511,2.239,z,.53,.131,.468,.053);
  caixa(l,0x0d616d,.511,2.364,z,.557,.161,.49,.051);
  caixa(l,0x69b9b9,.511,2.445,z,.558,.047,.49,.053);
  for(const s of lados)l.bloco(antracito,.511+s*.167,2.38,z,.041,.194,.505);
  for(let j=0;j<4;j++)aro(l,j===3?0xd36129:oleo,.511,2.472+j*.021,z,.137,.011,'y',18);
  for(const s of lados)l.fio(aco,[[.511+s*.096,2.472,z-.167],[.511+s*.096,2.552,z-.113],
   [.511+s*.096,2.552,z+.111],[.511+s*.096,2.472,z+.167]],.008)
 }
 function taxi(l){
  // Quebra-sol em aço escovado, janela bipartida e soleiras cromadas.
  for(const s of lados){
   const vidro=(u,t,e)=>[s*u*(.65+.184*t),1.369-.002*u-.442*t+e,.63-.04*u+t*(1.009+.011*u)+e*.45];
   l.fio(antracito,serie(8,u=>vidro(.902,u,.018)),.018,6);
   for(let i=0;i<4;i++){
    const t=.11+i*.083;
    const aba=(u,v)=>vidro(.943*u,t+.062*v,.01+.038*v);
    l.pele(i%2?aco:antracito,8,1,aba);
    l.fio(aluminio,serie(8,u=>aba(u,1)),.004)
   }
   l.fio(aco,[[s*.836,.86,.115],[s*.679,1.372,.13]],.013);
   l.fio(oleo,[[s*.81,.86,-.694],[s*.699,1.244,-.41]],.009);
   for(const j of [0,1]){
    const x=s*(.473+.212*j);
    aro(l,0x9d794a,x,.574,-2.349,.103,.006,'z',20);
    disco(l,0x778c96,x,.574,-2.351,.039,.01,'z',16);
    l.oval(0xe9f9f3,x,.574,-2.355,.034,.034,.012,12,6)
   }
   for(let i=0;i<6;i++){
    const x=s*(.051+.046*i);
    l.fio(aco,[[x,.405,-2.316],[x,.417,-2.343],[x,.509,-2.344],[x,.518,-2.314]],.004)
   }
   for(let i=0;i<4;i++){
    const z=-1.772+.113*i;
    const k=.828+.006*i;
    l.fio(oleo,[[.551*s,k-.062,z],[.566*s,k+.006,z],[.703*s,k+.014,z+.051],[.734*s,k-.037,z+.054]],.012,5);
    l.fio(aluminio,[[.566*s,k+.017,z],[.703*s,k+.025,z+.051]],.003)
   }
  }
 }
 function geada(l){
  // O duto de inspeção possui grade, passagens de cabos, manômetro e
  // defletor de chuva. Não há números ou indicação didática simulada.
  const x=-.377,y=1.461;
  caixa(l,0x1f6570,x,y-.017,2.571,.331,.302,.111,.029);
  l.bloco(oleo,x,y-.017,2.636,.301,.261,.021);
  disco(l,aluminio,x,y,2.656,.106,.031,'z',18);
  disco(l,0xe6e5d2,x,y,2.675,.094,.009,'z',18);
  for(let k=0;k<11;k++){
   const a=-.817+.475*k;
   l.bloco(k===0?rubi:oleo,x+.072*cos(a),y+.072*sin(a),2.681,.018,.005,.004,0,0,a)
  }
  l.fio(rubi,[[x,y,2.684],[x+.044,y+.04,2.684]],.005);
  disco(l,preto,x,y,2.687,.012,.011,'z',10);
  l.fio(oleo,[[x,y-.159,2.584],[x,y-.191,2.584],[x+.067,y-.223,2.573],[x+.113,y-.207,2.512]],.013);
  for(const s of lados){
   const x=s*.598;
   caixa(l,0x20404c,x,2.85,.79,.296,.085,1.086,.064);
   for(let i=0;i<11;i++)l.bloco(0xa2bdc2,x,2.889,.311+.094*i,.264,.029,.062,-.372);
   for(const a of lados)l.bloco(0xd9e6ed,x+.149*a,2.847,.79,.021,.109,1.104);
   for(let i=0;i<4;i++){
    const x=s*(.222+.087*i);
    l.bloco(0xffead5,x,2.661,2.579,.074,.046,.012);
    l.bloco(rubi,x,2.665,2.586,.041,.027,.005,0,0,-s*.314)
   }
  }
 }
 function onibus(l){
  // Módulos sob vidro azul e barramentos no canal central do teto.
  for(let j=0;j<3;j++){
   const z=-.311+j*1.071;
   caixa(l,aco,0,3.193,z,1.578,.044,.925,.059);
   l.bloco(0x102737,0,3.218,z,1.529,.014,.875);
   for(let k=0;k<8;k++)for(let i=0;i<4;i++)l.bloco((i+k)%3?0x1b4359:0x204861,
    (k-3.5)*.188,3.229,z+(i-1.5)*.213,.177,.009,.202);
   for(let k=0;k<7;k++)l.bloco(0x617782,(k-3)*.188,3.233,z,.003,.005,.853);
   for(const s of lados){
    l.bloco(0x597180,s*.78,3.223,z,.019,.017,.852);
    for(const i of lados)l.bloco(aco,s*.786,3.231,z+i*.371,.069,.021,.058)
   }
  }
  for(const s of lados){
   l.fio(oleo,[[s*.716,3.194,-1.193],[s*.819,3.219,-1.09],[s*.819,3.214,2.482],[s*.716,3.182,2.609]],.019,6);
   for(const z of [-1.785,3.291]){
    const x=s*.376;
    disco(l,antracito,x,3.227,z,.086,.036,'y',18);
    disco(l,aluminio,x,3.248,z,.054,.014,'y',12);
    aro(l,aluminio,x,3.213,z,.32,.014,'y',24)
   }
   l.bloco(oleo,s*.869,.689,5.13,.371,.271,.059);
   for(let i=0;i<6;i++)l.bloco(aco,s*.869,.583+.042*i,5.164,.316,.015,.021,-.32)
  }
 }
 function brigada(l){
  // Duas mangueiras helicoidais com terminais e cintas de retenção
  // apoiadas na plataforma traseira, atrás do pivô do esguicho.
  for(const s of lados){
   const x=s*.204,y=2.602;
   l.bloco(oleo,x,2.532,1.968,.377,.032,.872);
   for(let j=0;j<4;j++){
    const z=1.684+j*.189;
    l.fio(j%2?0xe4c477:0xd0a85d,[[x-.136,y-.033,z-.06],[x+.091,y-.033,z-.06],
     [x+.136,y-.014,z-.038],[x+.141,y+.039,z+.034],[x+.102,y+.056,z+.067],
     [x-.111,y+.056,z+.067],[x-.141,y+.041,z+.082],[x-.138,y-.033,z+.129]],.033,7)
   }
   for(const z of [1.803,2.173]){
    l.bloco(antracito,x,2.704,z,.349,.018,.067);
    for(const t of lados)l.bloco(antracito,x+.169*t,2.611,z,.016,.184,.067);
    l.bloco(prata,x+.087,2.716,z,.082,.014,.083);
    l.bloco(oleo,x+.087,2.726,z,.043,.009,.043)
   }
   disco(l,0xc58d45,x-.131,2.566,2.4,.051,.078,'z',16);
   disco(l,oleo,x-.131,2.566,2.443,.037,.016,'z',12);
   // Indicadores de linha e volantes de manobra em cada lateral.
   for(let j=0;j<2;j++){
    const z=j===0?-.436:.438;
    disco(l,oleo,s*1.194,1.047,z,.078,.052,'x',16);
    disco(l,0xc8d5d1,s*1.223,1.047,z,.062,.014,'x',16);
    for(let i=-4;i<=4;i++){
     const a=i*.496;
     l.bloco(i===4?rubi:oleo,s*1.232,1.047+.049*cos(a),z+.049*sin(a),.005,.011,.005,a)
    }
    l.fio(rubi,[[s*1.235,1.047,z],[s*1.235,1.082,z+.016]],.004);
    disco(l,aco,s*1.238,1.047,z,.009,.009,'x',8)
   }
   for(const z of [-.253,.945,2.143]){
    l.bloco(antracito,s*1.219,1.422,z-.203,.027,.085,.039);
    disco(l,aluminio,s*1.238,1.422,z-.203,.018,.013,'x',8);
    l.bloco(oleo,s*1.245,1.422,z-.203,.008,.005,.017,.231)
   }
   for(const y of [.876,1.063,1.25]){
    aro(l,aco,s*1.056,y,3.126,.073,.005,'z',16);
    for(let j=-2;j<=2;j++)l.bloco(0x733936,s*1.056+.024*j,y,3.126,.005,.087,.004)
   }
  }
 }
 function apoio(l){
  // Carretel do guincho, roletes, olhal de reboque e faróis auxiliares.
  l.bloco(preto,0,.402,-2.377,.734,.226,.149);
  disco(l,0x627181,0,.403,-2.459,.074,.449,'x',16);
  for(let i=-8;i<=8;i++)aro(l,aco,i*.024,.403,-2.459,.077,.011,'x',12);
  for(const s of lados){
   disco(l,antracito,s*.234,.403,-2.459,.096,.032,'x',14);
   disco(l,aluminio,0,.403+s*.064,-2.537,.018,.477,'x');
   disco(l,aco,s*.218,.403,-2.537,.017,.154,'y');
   l.bloco(0x24313a,s*.313,.401,-2.45,.114,.18,.127);
   for(const y of [.343,.456])disco(l,prata,s*.313,y,-2.517,.015,.014,'z',6);
   l.bloco(oleo,s*.512,.876,-2.412,.089,.096,.119);
   projetor(l,s*.517,.872,-2.486,.097);
   for(let j=0;j<5;j++){
    const x=s*(.162+.116*j);
    l.bloco(oleo,x+.054,1.84,-.128,.009,.082,.197);
    for(let i=-1;i<=1;i++)l.bloco(0xbac6d0,x+.025*i,1.839,-.029,.004,.052,.006)
   }
   l.bloco(0x16222a,s*.621,1.79,1.304,.097,.031,.12)
  }
  l.fio(0xf48627,[[0,.421,-2.531],[0,.41,-2.593],[0,.353,-2.603],[.049,.318,-2.593],[.083,.349,-2.57],[.075,.37,-2.565]],.015,6);
  const z=1.354;
  l.fio(oleo,[[-.179,1.896,z],[-.179,1.952,z],[-.158,1.963,z], [.03,1.963,z],[.05,1.948,z],[.05,1.896,z]],.013)
 }
 function moto(l){
  for(const s of lados){
   // Aletas de pressão e suporte curvo do farol, solidários ao quadro.
   const asa=(u,v,t=0)=>[s*(.139+.164*u),.788+.031*u-.024*v+.036*u**4-t,
    -.894+.134*u+.112*v-.035*u*v];
   l.pele(0x15202b,8,3,asa);
   l.pele(0x263a4c,8,3,(u,v)=>asa(u,v,.014));
   l.pele(aco,8,1,(u,v)=>asa(u,0,.014*v));
   l.pele(oleo,8,1,(u,v)=>asa(u,1,.014*v));
   l.pele(agua,3,1,(u,v)=>asa(1,u,.014*v));
   l.fio(0xe7eee6,serie(7,u=>asa(u,0)),.0035);
   for(let j=0;j<4;j++){
    const a=.395+j*.31;
    l.fio(aco,[[s*.113,.793,-.914],[s*(.182+.052*cos(a)),.763+.048*sin(a),-.821+.057*j]],.006)
   }
   // Cordões do cárter, tampa de inspeção e parafusos sextavados.
   const x=s*.19;
   disco(l,antracito,x,.485,-.058,.105,.042,'x',24);
   disco(l,0x846040,s*.215,.485,-.058,.082,.012,'x',20);
   aro(l,aluminio,s*.221,.485,-.058,.068,.006,'x',20);
   disco(l,preto,s*.226,.485,-.058,.037,.008,'x',12);
   for(let j=0;j<7;j++){
    const a=j*TAU/7;
    disco(l,prata,s*.215,.485+.093*cos(a),-.058+.093*sin(a),.008,.011,'x',6)
   }
   for(let i=0;i<4;i++)l.fio(antracito,[[s*.192,.521+i*.032,-.214],[s*.217,.529+i*.032,-.222],[s*.221,.544+i*.032,-.347]],.007)
  }
 }
 function ciclista(l,{i,detalhe}){
  const x=.124;
  if(i%2===0){
   l.fio(0x5d3930,[[-.066,.882,.523],[-.063,.939,.523],[-.044,.952,.523],[.044,.952,.523],[.063,.939,.523],[.066,.882,.523]],.009,5);
   for(const s of lados){
    caixa(l,0x50362f,s*.093,.632,.561,.11,.203,.216,.036);
    caixa(l,0x956149,s*.093,.708,.56,.116,.058,.225,.035);
    l.bloco(detalhe,s*.15,.683,.56,.008,.027,.174);
    for(const t of lados)l.bloco(oleo,s*.151,.621,.56+.054*t,.013,.119,.02)
   }
  }else for(const s of lados){
   aro(l,aluminio,s*.154,.834,.542,.08,.005,'x',14);
   l.fio(0x7e4a31,serie(20,u=>[s*.155,.834+(.026+.052*u)*cos(TAU*2*u),.542+(.026+.052*u)*sin(TAU*2*u)]),.006)
  }
  // Campainha, manopla, cabo de freio e ótica frontal.
  l.oval(0xd99d4e,x,1.124,-.387,.031,.024,.03,10,4);
  l.bloco(oleo,x,1.101,-.387,.052,.023,.043);
  for(const s of lados){
   l.fio(preto,[[s*.212,1.102,-.382],[s*.201,1.059,-.467],[s*.119,.958,-.509],[s*.054,.879,-.488],[s*.039,.688,-.45]],.004);
   for(let j=0;j<5;j++)disco(l,aco,s*(.281+.012*j),1.112,-.351,.019,.004,'x',10)
  }
  aro(l,aluminio,0,.933,-.469,.045,.004,'z',12);
  for(let j=-2;j<=2;j++)l.bloco(0xd8c8a2,.012*j,.933,-.47,.003,.056,.003)
 }
 function skate(l,p){
  // Desenho em relevo sobre a concavidade real. As camadas do bordo
  // acompanham a elevação das extremidades, mesmo com o shape inclinado.
  for(const s of lados)for(const k of lados){
   const q=(u,v,h)=>p(.5+s*.5*u,.5+k*.5*v,h).toArray();
   l.pele(0xc5aa78,18,1,(u,v)=>q(1.004,.959*u,-.004-.004*v));
   for(let j=0;j<7;j++){
    const b=.191+.046*j;
    l.pele(j%2?0x40405a:0x575278,3,1,(u,v)=>q(.681+.179*u,b+.037*u+.012*v,.0014))
   }
   const z=.386*s;
   l.fio(0xaecedf,[[k*.069,-.058,z],[k*.054,-.043,z+.017],[k*.035,-.033,z+.016]],.005,5);
   disco(l,0x334363,k*.068,-.058,z,.018,.012,'x',10);
   aro(l,aluminio,k*.069,-.058,z,.016,.003,'x',10);
   for(const a of lados){
    const t=p(.5+.117*k,.5-(.382*s+.028*a)/1.1);
    aro(l,0xbfc7db,t.x,t.y+.001,t.z,.007,.0012,'y',8);
    l.bloco(preto,t.x,t.y+.002,t.z,.008,.001,.002,0,.769*k)
   }
  }
 }
 function especial(p,tipo,param){
  const l=lote();
  ({radio,taxi,geada,onibus,brigada,apoio,moto,ciclista,skate})[tipo](l,param);
  rodasDeServico(p,tipo);
  return l
 }
 // Lotes rígidos já soldados pela fábrica. Mantém o número de instâncias,
 // sem outra chamada nem atualização por passageiro na roda panorâmica.
 function fundir(g,fn){
  const l=lote();fn(l);const a=l.geometria(),m=new T.BufferGeometry();
  for(const k of ['position','normal','color']){
   const p=g.attributes[k],q=a.attributes[k],v=new Float32Array(p.array.length+q.array.length);
   v.set(p.array);v.set(q.array,p.array.length);m.setAttribute(k,new T.BufferAttribute(v,3))
  }
  const pos=g.attributes.position.count,ind=g.index?Array.from(g.index.array):Array.from({length:pos},(_,j)=>j);
  for(const j of a.index.array)ind.push(pos+j);
  m.setIndex(ind);m.computeBoundingSphere();a.dispose();return m
 }
 return {lote, montar, caixa, aro, disco, teto, freio, pneu, habitaculo, civil, condensador, esporte, grausGT, projetor, especial, fundir}
})();
