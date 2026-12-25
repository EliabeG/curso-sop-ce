'use strict';
// Jandaíra, cargueiro de cabotagem de Costa Clara. O referencial é o piso do porão
// aberto. Quem opera o guindaste posiciona a raiz, inclusive o balanço no cais.
const navio32=(()=>{
 function criar(){
  const raiz=new T.Group(), V=T.Vector3, pi=Math.PI;
  raiz.name='Jandaíra';
  // Uma malha por acabamento. Os componentes de ferragem não viram objetos de cena.
  const grupos=[],caixa=new T.BoxGeometry(),cilindro=new T.CylinderGeometry(1,1,1,8);
  const matriz=new T.Matrix4(),inversa=new T.Matrix3(),eixo=new V(0,1,0);
  const q=new T.Quaternion(),tom=new T.Color(),vertice=new V(),normal=new V();
  function lote(nome,material){
   const l={nome,material,p:[],n:[],c:[],uv:[],i:[]};
   grupos.push(l);return l;
  }
  const aco=lote('Estrutura',new T.MeshPhongMaterial({vertexColors:true,side:T.DoubleSide,specular:0x303538,shininess:36})),
   vidro=lote('Passadiço',new T.MeshPhongMaterial({vertexColors:true,specular:0x87bfff,shininess:75})),
   lampadas=lote('Luzes',new T.MeshBasicMaterial({vertexColors:true})),
   radar=lote('Radar',new T.MeshPhongMaterial({vertexColors:true})),
   tecido=lote('Flâmulas',new T.MeshLambertMaterial({vertexColors:true,side:T.DoubleSide}));
  function ponto(l,v,n,u=0,w=0){
   l.p.push(v.x,v.y,v.z);l.n.push(n.x,n.y,n.z);l.c.push(tom.r,tom.g,tom.b);
   if(l.material.map)l.uv.push(u,w);
  }
  function incluir(g,cor,x,y,z,sx,sy,sz,l=aco){
   tom.set(cor);
   const ini=l.p.length/3,{position:p,normal:n}=g.attributes;
   matriz.compose(new V(x,y,z),q,new V(sx,sy,sz));inversa.getNormalMatrix(matriz);
   for(let j=0;j<p.count;j++)ponto(l,vertice.fromBufferAttribute(p,j).applyMatrix4(matriz),
      normal.fromBufferAttribute(n,j).applyNormalMatrix(inversa));
   for(const k of g.index.array)l.i.push(ini+k);
  }
  function bloco(c,x,y,z,w,h,d,l=aco,rx=0,ry=0,rz=0){
   q.setFromEuler(new T.Euler(rx,ry,rz));incluir(caixa,c,x,y,z,w,h,d,l);
  }
  function tubo(c,a,b,r,l=aco){
   const v=new V().subVectors(b,a),m=new V().lerpVectors(a,b,.5),h=v.length();
   q.setFromUnitVectors(eixo,v.normalize());incluir(cilindro,c,m.x,m.y,m.z,r,h,r,l);
  }
  function poste(c,x,y,z,r,h,l=aco){tubo(c,new V(x,y,z),new V(x,y+h,z),r,l)}
  const aros=new Map();
  function aro(c,x,y,z,r,s,ry=0,rx=0){
   // Chaves de amarração e elos têm seção menor que as defensas. Conservar
   // os gomos do pneu e reduzir os elos deixa margem para o passadiço.
   const segmentos=r<.106?12:r<.301?16:20,perfil=r<.106?4:s<.026?4:6;
   const chave=[s/r,perfil,segmentos].join('/');
   if(!aros.has(chave))aros.set(chave,new T.TorusGeometry(1,s/r,perfil,segmentos));
   q.setFromEuler(new T.Euler(rx,ry,0));incluir(aros.get(chave),c,x,y,z,r,r,r);
  }
  function face(l,c,a,b,d,e,uv){
   tom.set(c);
   const ini=l.p.length/3;
   normal.crossVectors(new V().subVectors(b,a),new V().subVectors(d,a)).normalize();
   for(const p of e?[a,b,d,e]:[a,b,d])ponto(l,p,normal,...(uv?uv(p):[]));
   l.i.push(ini,ini+1,ini+2);
   if(e)l.i.push(ini,ini+2,ini+3);
  }
  function pintura(w,h,desenhar){
   const tela=document.createElement('canvas');tela.width=w;tela.height=h;
   desenhar(tela.getContext('2d'),w,h);
   const mapa=new T.CanvasTexture(tela);mapa.colorSpace=T.SRGBColorSpace;mapa.anisotropy=4;return mapa;
  }
  const leite=0xefe8d5,nuvem=0xb4c9c8,azul=0x114363,mar=0x0c7887,sol=0xffb434,
   coral=0xe75529,ferrugem=0x9f3e28,metal=0x718792,ferro=0x334757,borracha=0x121c25;
  // Chapas desenhadas em coordenadas métricas, com soldas fora da tinta.
  const mapa=pintura(2048,1024,(ctx,w,h)=>{
   let estado=327;
   function ruido(){estado=Math.imul(estado,1664525)+1013904223>>>0;return estado/4294967296}
   ctx.fillStyle='#536975';ctx.fillRect(0,0,w,h);
   ctx.scale(w/25.5,h/8.4);ctx.translate(12,4.2);
   function faixa(c,x,z,a,b){ctx.fillStyle=c;ctx.fillRect(x,z,a,b)}
   for(let z=-4.2;z<4.19;z+=1.4){
    for(let x=-12;x<13.5;x+=3){
     faixa(ruido()<.5?'#0418220c':'#d1dbde09',x,z,3,1.4);
     faixa('#192f3999',x,z,3,.017);faixa('#9eb6be66',x,z+.018,3,.01);
     faixa('#20313b99',x,z,.018,1.4);faixa('#9eb6be66',x+.018,z,.012,1.4);
     for(const a of [.08,2.92])for(const b of [.08,1.32])faixa('#253c49',x+a,z+b,.027,.027);
    }
   }
   for(const s of [-1,1]){
    faixa('#233945',-12,3.96*s-.13,25.5,.26);
    faixa('#e8d8ac',-8.5,s*3.12-.035,17,.07);
    for(let x=-8;x<=8;x+=2){
     faixa('#253843',x-.21,s*3.6-.13,.42,.26);
     faixa('#9baeb3',x-.13,s*3.6-.035,.26,.07);
     faixa('#f4be52',x-.2,s*2.96-.026,.4,.052);
    }
    ctx.save();ctx.translate(8.74*s,0);faixa('#243944',-.21,-3.92,.42,7.84);
    ctx.transform(1,.6,0,1,0,0);
    for(let k=-3.7;k<=3.7;k+=.42)faixa('#e3ae3d',-.21,k,.42,.19);
    ctx.restore();
   }
   faixa('#0c212a55',9.1,-3.38,4,6.74);faixa('#0c212a55',-10.8,-1.22,1.6,2.44);
   // Marcas de arraste curtas, juntas remendadas e patina da maresia junto
   // às amuras. A zona reservada à carga permanece no nível exato do piso.
   for(let j=0;j<90;j++){
    const x=-11.5+ruido()*24,z=-4+ruido()*8;
    for(let k=0;k<9;k++)faixa(k%2?'#e5cbab22':'#211a151c',x-.25+ruido()*.32,z-.07+ruido()*.12,.06+ruido()*.59,.004+ruido()*.009)
   }
   for(const s of [-1,1])for(const x of [-7.22,-4.36,-2.93,2.93,4.36,7.22,10.7]){
    for(let j=0;j<45;j++)faixa(j%3?'#672d1a20':'#ca764531',x+ruido()*.64-.32,s*(3.93+ruido()*.28),.009+ruido()*.038,.008+ruido()*.21)
   }
   for(let i=0;i<19000;i++)faixa(i%3?'#17283631':'#bfbbaa29',25.5*ruido()-12,8.4*ruido()-4.2,.01+.055*ruido(),.006+.016*ruido());
  });
  const piso=lote('Convés',new T.MeshPhongMaterial({map:mapa,specular:0x1e242b,side:T.DoubleSide}));
  const bordas=[[-12,.12],[-11.72,1.42],[-11.02,2.67],[-9.94,3.64],[-8.6,4.2],
    [8.6,4.2],[11.88,4.2],[12.94,3.84],[13.5,3.1]];
  const casco=[[0,1,0],[-.14,1,0],[-.23,1,0],[-1.34,.975,.12],[-1.51,.96,.19],[-2.18,.83,.61],[-2.54,.63,1.06]];
  const tintas=[mar,sol,azul,ferrugem,0xb63e2a,0x752b29],perimetro=[...bordas,...bordas.slice().reverse().map(([x,z])=>[x,-z])];
  function nivel([x,z],[y,f,d]){return new V(x+(x<-8?d:x>10?-1.7*d:0),y,z*f)}
  function p([x,z],y=0){return new V(x,y,z)}
  for(let i=1;i<bordas.length;i++){
   const [x,z]=bordas[i-1],[u,w]=bordas[i];
   face(piso,0xffffff,new V(x,0,z),new V(u,0,w),new V(u,0,-w),new V(x,0,-z),
     v=>[(v.x+12)/25.5,.5-v.z/8.4]);
   const fundo=casco[casco.length-1];
   face(aco,0x752b29,nivel([x,-z],fundo),nivel([u,-w],fundo),nivel([u,w],fundo),nivel([x,z],fundo));
  }
  for(let j=0;j<perimetro.length;j++){
   const a=perimetro[j],b=perimetro[(j+1)%perimetro.length];
   for(let i=0;i<tintas.length;i++){
    const h=casco[i],k=casco[i+1];
    face(aco,tintas[i],nivel(a,h),nivel(a,k),nivel(b,k),nivel(b,h));
   }
   // Soleira baixa no vão de embarque e balaustradas nos extremos.
   const aberto=a[0]===-8.6&&b[0]===8.6;
   const altura=aberto ? .125 : .34;
   face(aco,mar,p(a),p(b),p(b,altura),p(a,altura));
   tubo(aberto?sol:leite,p(a,altura),p(b,altura),.038);
   tubo(ferro,p(a,-.205),p(b,-.205),.06);
   if(aberto)continue;
   const n=Math.ceil(p(a).distanceTo(p(b))/1.45);
   for(let i=0;i<=n;i++){
    const v=p(a,altura).lerp(p(b,altura),i/n);
    poste(nuvem,v.x,altura,v.z,.026,.67);
   }
   for(const y of [.665,1.01])tubo(leite,p(a,y),p(b,y),.024);
  }
  // Sem hélice girando enquanto o navio estiver atracado.
  tubo(ferro,new V(11.45,-2.1,0),new V(12.85,-2.1,0),.12);
  for(let n=0;n<4;n++)bloco(0xb08043,12.68,-2.1+.34*Math.cos(n*pi/2),.34*Math.sin(n*pi/2),.11,.57,.21,aco,n*pi/2,.35);
  bloco(ferro,13.14,-2.23,0,.41,.98,.12);
  // Marca da embarcação e calado no costado.
  const nome=lote('Inscrição',new T.MeshBasicMaterial({transparent:true,depthWrite:false,
   map:pintura(1024,256,ctx=>{
    ctx.textAlign='center';ctx.fillStyle='#fff5dd';ctx.font='900 140px Arial';ctx.fillText('JANDAÍRA',512,154);
    ctx.fillStyle='#ffe09c';ctx.font='bold 43px Arial';ctx.fillText('C O S T A   C L A R A    •    C E',512,218);
   })}));
  face(nome,0xffffff,new V(-2.15,-1.3,4.14),new V(2.15,-1.3,4.14),new V(2.15,-.26,4.218),new V(-2.15,-.26,4.218),
    v=>[.5+v.x/4.3,(v.y+1.3)/1.04]);
  for(const x of [-8.1,8.1])for(let n=0;n<9;n++)bloco(leite,x,-.42-n*.114,4.19-.011*n,n%2?.115:.23,.025,.034);
  for(const s of [-1,1]){
   for(const x of [-7.22,-4.36,-2.93,2.93,4.36,7.22,10.7]){
    const z=4.23*s;
    for(const d of [-1,1]){
     tubo(0xb79869,new V(x+d*.27,.075,4.145*s),new V(x+d*.16,-.43,4.35*s),.029);
     aro(metal,x+d*.27,.06,4.145*s,.065,.02);
    }
    aro(borracha,x,-.77,z,.354,.151);
    aro(ferro,x,-.77,z+.138*s,.326,.017);
    for(const d of [-1,1]){
     bloco(ferro,x+.27*d,.047,4.164*s,.183,.091,.109);
     bloco(metal,x+.27*d,.087,4.176*s,.071,.037,.133)
    }
   }
   for(const x of [-9.24,11.82]){
    const z=3.34*s;
    bloco(ferro,x,.06,z,.92,.12,.45);
    for(const dx of [-.23,.23]){
     poste(metal,x+dx,.12,z,.123,.37);poste(ferro,x+dx,.49,z,.174,.062);
    }
   }
  }
  // Faixas de chapa soldada, pingos de oxidação e marcas d'água em
  // coordenadas do costado. Não há geometria acima do convés no porão.
  for(const s of [-1,1]){
   const cascoLocal=(x,y,e=0)=>new V(x,y,s*(4.2+.105*(y+.23)/1.11+.008+e));
   for(let j=-4;j<=5;j++){
    const x=2.175*j;
    if(s>0&&Math.abs(x)<2.2)continue;
    face(aco,0x0c2f46,cascoLocal(x,-.24),cascoLocal(x+.031,-.24),cascoLocal(x+.031,-1.337),cascoLocal(x,-1.337))
   }
   for(const x of [-7.22,-4.36,-2.93,2.93,4.36,7.22,10.7]){
    for(const q of [-1,1])for(let j=0;j<4;j++){
     const h=.19+.28*(.5+.5*Math.cos(x+j*8.11)),u=x+q*(.216+j*.047);
     face(aco,j%2?0x50413a:0x713c2a,cascoLocal(u,-.252,.005),cascoLocal(u+.039,-.252,.005),cascoLocal(u+.019,-.252-h,.005))
    }
   }
   for(let j=-8;j<12;j++){
    if(s>0&&Math.abs(j)<2)continue;
    const p=(t,y)=>cascoLocal(j+t,y,.006);
    const y=-1.143+.011*Math.cos(j*7.28);
    face(aco,0x183947,p(0,y),p(1,y),p(1,-1.336),p(0,-1.336));
    face(aco,0x234558,p(.068,y+.014),p(.377,y+.009),p(.9,y+.029),p(.611,y+.037))
   }
  }
  // Molinete de proa, corrente em elos alternados e âncora no escovém.
  bloco(ferro,-9.92,.13,0,1.4,.26,1.8);
  tubo(metal,new V(-9.94,.58,-1.18),new V(-9.94,.58,1.18),.19);
  for(const z of [-.82,-.3,.3,.82])tubo(mar,new V(-9.94,.58,z-.065),new V(-9.94,.58,z+.065),.45);
  for(const s of [-1,1]){
   // O eixo do tambor coincide com Z. As voltas da amarra ficam entre
   // suas flanges, sem cortar o eixo transversal.
   for(let i=0;i<5;i++)aro(i%2?0xb99465:0xcaa579,-9.94,.58,s*(.413+i*.075),.288,.038);
   bloco(metal,-9.94,.42,s*.992,.519,.469,.126);
   bloco(ferro,-9.94,.296,s*.992,.813,.132,.286);
   for(const x of [-10.278,-9.602])poste(nuvem,x,.357,s*.992,.038,.047);
   tubo(ferro,new V(-9.94,.58,s*.924),new V(-9.94,.58,s*1.071),.235);
   tubo(sol,new V(-9.94,.58,s*1.089),new V(-9.94,.58,s*1.139),.207);
   tubo(metal,new V(-9.94,.58,s*1.138),new V(-9.94,.58,s*1.198),.139);
   for(let j=0;j<6;j++){
    const a=j*pi/3,x=-9.94+.104*Math.cos(a),y=.58+.104*Math.sin(a);
    tubo(nuvem,new V(x,y,s*1.181),new V(x,y,s*1.222),.019)
   }
   for(const x of [-10.9,-11.305]){
    bloco(ferro,x,.059,s*.57,.278,.118,.291);
    bloco(metal,x,.131,s*.57,.141,.024,.163)
   }
   bloco(azul,-9.414,.474,s*.613,.234,.442,.33);
   bloco(nuvem,-9.415,.695,s*.613,.256,.044,.353);
   for(let j=0;j<4;j++)bloco(ferro,-9.296,.352+j*.061,s*.613,.018,.03,.271);
   poste(coral,-9.418,.709,s*.613,.039,.127);
   poste(sol,-9.418,.836,s*.613,.067,.036);
   for(let i=0;i<10;i++)aro(ferro,-10.28-i*.114,.45-.028*i,s*.57,.095,.027,0,i%2*pi/2);
  }
  poste(ferro,-11.24,0,0,.086,2.91);poste(sol,-11.24,2.89,0,.129,.09);
  poste(0xffeece,-11.24,2.98,0,.101,.184,lampadas);
  poste(ferro,-11.24,3.164,0,.128,.042);
  tubo(nuvem,new V(-11.24,2.58,-.46),new V(-11.24,2.58,.46),.052);
  for(const s of [-1,1])tubo(ferro,new V(-11.24,1.36,0),new V(-10.72,.07,1.52*s),.032);
  for(let i=0;i<4;i++)aro(0xc7995e,-9.81,.054,2.25,.21+.092*i,.048,0,pi/2);
  for(const [x,z,u,w] of [[-9.81,2.738,-9.448,2.857],[-9.448,2.857,-9.021,2.951],[-9.021,2.951,-9.036,3.328]])
   tubo(0xc7995e,new V(x,.067,z),new V(u,.067,w),.046);
  aro(0xb38a59,-9.012,.193,3.353,.17,.036,0,pi/2);
  aro(ferro,-10.12,-.35,3.56,.204,.083,-.72);
  tubo(ferro,new V(-10.14,-.31,3.6),new V(-10.14,-1.08,3.6),.085);
  for(const s of [-1,1])tubo(ferro,new V(-10.14,-1.08,3.6),new V(-10.14+s*.32,-.82,3.6+s*.27),.091);
  // Casario e passadiço, com vidros inclinados protegidos por beiral.
  bloco(leite,10.96,1.23,0,3.49,2.46,5.18);
  bloco(mar,10.96,.23,0,3.57,.46,5.25);
  bloco(azul,10.96,2.32,0,3.78,.23,5.62);
  bloco(nuvem,10.96,2.49,0,4.06,.12,6.15);
  bloco(leite,10.85,2.87,0,3.37,.68,4.92);
  bloco(coral,10.85,2.91,0,3.42,.16,4.97);
  bloco(leite,10.85,4.29,0,3.85,.18,5.5);
  bloco(mar,10.85,4.45,0,3.98,.19,5.63);
  for(const s of [-1,1]){
   bloco(ferro,10.26,1.1,2.602*s,1.12,2.07,.098);
   bloco(coral,10.26,1.09,2.67*s,.94,1.96,.084);
   tubo(azul,new V(10.26,1.54,2.707*s),new V(10.26,1.54,2.736*s),.303,vidro);
   aro(leite,10.26,1.54,2.756*s,.3,.034);
   bloco(leite,10.59,.89,2.75*s,.21,.043,.072);
   for(const y of [.356,.899,1.904]){
    bloco(metal,9.832,y,2.721*s,.194,.085,.056);
    poste(nuvem,9.789,y-.078,2.765*s,.038,.156)
   }
   bloco(ferro,10.26,2.191,s*2.65,.798,.049,.175);
   bloco(0xffd79c,10.26,2.162,s*2.69,.416,.031,.069,lampadas);
   bloco(ferro,10.24,.312,s*2.721,.68,.204,.028);
   for(let j=0;j<6;j++)bloco(nuvem,9.991+j*.1,.316,s*2.747,.031,.12,.019,aco,0,0,-.32);
   for(const x of [9.51,11.109]){
    poste(ferro,x,.214,s*2.657,.039,2.021);
    for(const y of [.4,.982,1.774,2.204])bloco(metal,x,y,s*2.667,.126,.079,.098)
   }
   tubo(coral,new V(9.51,.613,s*2.687),new V(9.51,1.397,s*2.687),.031);
   bloco(ferro,11.93,1.27,2.617*s,.89,1.09,.047);
   for(let j=0;j<8;j++)bloco(nuvem,11.93,.8+j*.138,2.67*s,.82,.055,.079,aco,.21*s);
   for(let j=-1;j<=1;j++){
    const x=10.87+1.092*j;
    bloco(0x184759,x,3.7,2.53*s,1.076,1.09,.09,vidro,.137*s);
    bloco(0x6cabb7,x,3.91,2.609*s,1.076,.032,.017,aco,.137*s);
    bloco(0x102a3c,x,4.148,2.643*s,1.028,.075,.025,aco,.137*s);
    bloco(0x1b3442,x,3.223,2.537*s,1.072,.071,.064,aco,.137*s);
   }
   for(let j=0;j<4;j++)bloco(leite,9.223+j*1.092,3.7,2.53*s,.097,1.09,.14,aco,.137*s);
   for(let j=-2;j<=2;j++)janelaLateral(s,j);
   for(let j=0;j<=5;j++)bloco(leite,10.85+s*1.75,3.7,-2.52+j*1.008,.15,1.1,.088,aco,0,0,-s*.126);
   poste(ferro,9.32,4.55,2.49*s,.125,.119);
   poste(s===1?0xff3226:0x5af7b4,9.32,4.669,2.49*s,.11,.18,lampadas);
   // Faroletes junto ao embarque.
   for(const x of [-8.65,8.65]){
    poste(ferro,x,0,4.03*s,.058,1.1);poste(sol,x,1.065,4.03*s,.091,.064);
    poste(0xffc469,x,1.129,4.03*s,.078,.124,lampadas);
   }
  }
  function janelaLateral(s,j){
   bloco(0x164257,10.85+s*1.75,3.7,j*1.008,.098,1.09,.97,vidro,0,0,-s*.126);
   bloco(0x66a4b2,10.85+s*1.832,3.91,j*1.008,.024,.032,.97,aco,0,0,-s*.126);
   if(s<0&&Math.abs(j)<2){
    const meio=new V(8.952,3.62,j*1.008-.08);
    tubo(ferro,new V(8.925,4.22,j*1.008+.2),meio,.017);
    tubo(borracha,meio.clone().add(new V(0,0,-.31)),meio.clone().add(new V(0,0,.31)),.02);
   }
  }
  // Escada de marinheiro e guarda-corpo.
  for(const x of [11.28,11.85])poste(nuvem,x,.03,3.18,.043,3.36);
  for(let n=0;n<9;n++)tubo(metal,new V(11.28,.25+.28*n,3.18),new V(11.85,.25+.28*n,3.18),.038);
  for(const x of [11.28,11.85]){
   for(const y of [.319,2.465])tubo(metal,new V(x,y,3.18),new V(x,y,2.672),.025);
   poste(sol,x,2.567,3.18,.047,.721)
  }
  for(const s of [-1,1]){
   for(const x of [9.06,10.06,11.08,12.12,12.88])poste(nuvem,x,2.53,3*s,.026,.91);
   for(const h of [2.99,3.44]){
    tubo(leite,new V(9.06,h,3*s),new V(11.11,h,3*s),.024);
    tubo(leite,new V(12.11,h,3*s),new V(12.88,h,3*s),.024);
    for(const x of [9.06,12.88])tubo(leite,new V(x,h,s*3),new V(x,h,0),.026);
    if(s<0)tubo(leite,new V(11.11,h,3*s),new V(12.11,h,3*s),.024)
   }
   for(const x of [9.06,12.88])for(const z of [.51,1.54,2.49])poste(nuvem,x,2.53,s*z,.026,.91);
   for(const z of [.56,1.68]){
    for(let k=0;k<6;k++){
     const a=k*pi/3,y=1.38+.23*Math.cos(a),p=s*z+.23*Math.sin(a);
     tubo(nuvem,new V(9.115,y,p),new V(9.155,y,p),.021)
    }
    bloco(ferro,9.167,1.75,s*z,.113,.049,.692);
    bloco(metal,9.19,1.024,s*z,.097,.035,.652)
   }
   poste(ferro,9.151,.24,s*2.191,.05,1.962);
   for(const y of [.698,1.339,1.978])bloco(metal,9.154,y,s*2.191,.134,.064,.184);
   bloco(mar,9.189,.669,s*1.174,.087,.073,1.62);
   // Barra de proteção da vigia e dois indicadores na antepara.
   bloco(ferro,9.146,2.166,s*1.193,.129,.116,.408);
   bloco(0xffdbb0,9.074,2.166,s*1.193,.024,.077,.326,lampadas);
   // Linhas do teto e duas balsas infláveis dentro de cápsulas cintadas.
   const z=s*.711;
   bloco(ferro,10.91,4.603,z,1.299,.117,.441);
   tubo(leite,new V(10.252,4.813,z),new V(11.533,4.813,z),.182);
   for(const x of [10.51,11.231]){
    tubo(metal,new V(x-.046,4.813,z),new V(x+.046,4.813,z),.192);
    bloco(ferro,x,4.687,z,.091,.15,.418);
    bloco(sol,x,4.988,z,.047,.046,.19)
   }
   bloco(coral,10.886,4.83,s*.895,.38,.069,.028);
   bloco(0xe2d9c4,10.91,4.595,s*2.127,1.717,.128,.648);
   bloco(ferro,10.91,4.673,s*2.127,1.612,.044,.525);
   for(let k=0;k<11;k++)bloco(nuvem,10.224+k*.138,4.706,s*2.127,.067,.041,.489);
   // Golas das chaminés e anteparos térmicos.
   poste(metal,12.25,4.554,s*1.38,.317,.131);
   poste(ferro,12.25,4.695,s*1.38,.267,.091);
   poste(nuvem,12.25,5.248,s*1.38,.239,.029);
   poste(0x090e13,12.25,5.505,s*1.38,.181,.012);
   bloco(ferro,11.69,4.633,s*2.542,.089,.123,.173);
   tubo(nuvem,new V(11.69,4.679,s*2.542),new V(11.69,5.916,s*2.542),.029);
   tubo(coral,new V(11.69,5.916,s*2.542),new V(11.69,6.064,s*2.542),.031)
  }
  for(const z of [-1.68,-.56,.56,1.68])aro(metal,9.179,1.38,z,.23,.044,pi/2);
  for(const z of [-1.68,-.56,.56,1.68])tubo(azul,new V(9.16,1.38,z),new V(9.26,1.38,z),.208,vidro);
  function boia(x,y,z){
   aro(coral,x,y,z,.344,.1);aro(leite,x,y,z,.482,.016);
   for(let i=0;i<4;i++)bloco(leite,x+.342*Math.sin(i*pi/2),y+.342*Math.cos(i*pi/2),z,.139,.21,.2,aco,0,0,-i*pi/2);
  }
  boia(9.71,2.95,3.1);boia(-9.17,.69,4.01);
  // Chaminés, mastro de luz e antenas. O radar gira em torno da origem local.
  for(const z of [-1.38,1.38]){
   poste(ferro,12.25,4.54,z,.233,.85);
   poste(coral,12.25,4.87,z,.241,.221);poste(borracha,12.25,5.39,z,.262,.12);
   poste(ferro,9.62,4.54,z,.045,1.12);poste(leite,9.62,5.66,z,.023,.61);
  }
  poste(leite,10.78,4.54,0,.175,1.18);poste(ferro,10.78,5.72,0,.105,.19);
  bloco(azul,0,0,0,1.78,.14,.26,radar);bloco(leite,0,.072,0,1.84,.16,.27,radar);
  poste(ferro,11.74,4.54,0,.062,2.91);
  bloco(ferro,11.74,6.485,0,.088,.087,1.233);
  for(const z of [-.52,.52]){
   poste(ferro,11.74,6.491,z,.055,.169);
   poste(z<0?0x3dfab3:0xff5328,11.74,6.667,z,.067,.114,lampadas);
   poste(ferro,11.74,6.778,z,.072,.029)
  }
  for(const x of [-.68,-.558,.558,.68])bloco(mar,x,.074,.137,.05,.163,.019,radar);
  for(const z of [-.96,.96])tubo(nuvem,new V(11.75,4.55,z),new V(11.74,6.39,0),.039);
  poste(0xff6845,11.74,7.45,0,.087,.138,lampadas);
  const cores=[coral,sol,mar,leite,0x2e7d99];
  const proa=u=>new V(-11.24+2.64*u,2.58-1.57*u-.42*Math.sin(pi*u),-.44-3.76*u);
  for(let i=0;i<10;i++){
   const u=i/10;
   tubo(ferro,proa(u),proa(u+.1),.014);
   if(i>0&&i<9)face(tecido,cores[(i+2)%5],proa(u),proa(u+.08),proa(u+.04).add(new V(.11,-.54,.04)));
  }
  const cabo=u=>new V(11.74+1.35*u,7.28-6.19*u-.55*Math.sin(pi*u),2.9*u);
  for(let i=0;i<12;i++){
   const u=i/12,a=cabo(u),b=cabo(u+1/12);
   tubo(ferro,a,b,.013);
   if(i>0&&i<11)face(tecido,cores[i%5],a,cabo(u+.063),cabo(u+.035).add(new V(.62,-.11,.065)));
  }
  for(const g of grupos){
   const geo=new T.BufferGeometry();
   for(const [tipo,d,n] of [['position',g.p,3],['normal',g.n,3],['color',g.c,3],['uv',g.uv,2]])
    if(d.length)geo.setAttribute(tipo,new T.Float32BufferAttribute(d,n));
   geo.setIndex(g.i);geo.computeBoundingSphere();
   g.malha=new T.Mesh(geo,g.material);g.malha.name=g.nome;
   g.malha.castShadow=g===aco;g.malha.receiveShadow=g===aco||g===piso;
   raiz.add(g.malha);
  }
  radar.malha.position.set(10.78,5.97,0);
  veicular57.montar(raiz,'Passadiço, apitos e defensas de popa',47,l=>{
   const {aro,disco,caixa}=veicular57;
   for(const s of [-1,1]){
    const z=s*1.38;
    disco(l,borracha,12.25,5.511,z,.197,.014,'y',24);
    aro(l,metal,12.25,5.517,z,.224,.018,'y',20);
    for(let j=-2;j<=2;j++){
     const b=.078*j;
     l.bloco(ferro,12.25+b,5.534,z,.016,.019,.392*Math.sqrt(1-b*b/.04))
    }
    // Duas cornetas voltadas para a proa, fixadas ao beiral da ponte.
    const q=s*2.054;
    caixa(l,ferro,9.468,4.591,q,.431,.104,.29,.045);
    l.bloco(metal,9.496,4.683,q,.101,.193,.203);
    l.torno(leite,1,9.468,4.801,q,[[.239,.057],[-.067,.062],[-.248,.092],[-.376,.149]],18);
    disco(l,ferro,9.098,4.801,q,.133,.012,'x',18);
    aro(l,metal,9.092,4.801,q,.143,.012,'x',18);
    disco(l,ferro,9.698,4.801,q,.088,.153,'x',16);
    l.fio(ferro,[[9.72,4.751,q],[9.769,4.706,q],[9.778,4.584,q],[9.493,4.574,q]],.023,6);
    for(let j=-1;j<=1;j++){
     const x=10.87+j*1.092;
     const garra=(a,y,d)=>[x+a,y,s*(2.574+(y-3.7)*.137+d)];
     disco(l,metal,x+.167,3.214,s*2.556,.041,.099,'z',12);
     l.fio(ferro,[garra(.167,3.216,.022),garra(-.079,3.773,.042),garra(-.18,3.794,.052)],.017,5);
     l.fio(borracha,[garra(-.231,3.443,.052),garra(-.103,4.093,.052)],.021,6);
     l.fio(metal,[garra(-.196,3.647,.073),garra(-.123,3.941,.073)],.009)
    }
    for(const x of [9.373,11.23]){
     const z=s*4.306;
     disco(l,borracha,x,-.609,z,.181,.876,'y',16);
     for(let j=0;j<4;j++)aro(l,j===0?sol:ferro,x,-.302-.205*j,z,.184,.015,'y',16);
     for(const t of [-1,1])l.fio(metal,[[x+t*.262,.337,s*4.201],[x+t*.163,.214,z],[x+t*.061,-.195,z]],.019,5)
    }
   }
  },'jandaira');
  veicular57.montar(radar.malha,'Calotas e esticadores da antena',37,l=>{
   for(const s of [-1,1]){
    l.bloco(mar,.921*s,.062,0,.024,.19,.288);
    l.fio(ferro,[[0,-.076,0],[s*.422,-.156,0],[s*.762,-.147,0],[s*.871,-.044,0]],.015,5);
    for(const a of [-1,1])veicular57.disco(l,metal,s*.941,.062,.074*a,.021,.025,'x',6)
   }
  },'jandaira-radar');
  if(typeof aeromar56!=='undefined'){
   aeromar56.revestir(aco.material,.426,.12,.61,1.14);
   aeromar56.revestir(vidro.material,.73,.03,1.4,.28);
   aeromar56.revestir(piso.material,.41,.01,.29,.92)
  }
  const pano=tecido.malha.geometry.attributes.position,pontas=pano.array.slice();
  let ultimaNoite,ultimoTempo;
  function atualizar(t,noite=false,reduzido=false){
   if(ultimaNoite!==noite){
    ultimaNoite=noite;
    vidro.material.emissive.set(noite?0x9e5c24:0x07131c);
    if(typeof envMap!=='undefined'){
     if(!vidro.material.envMap)vidro.material.needsUpdate=true;
     vidro.material.envMap=noite&&typeof envNoite!=='undefined'?envNoite:envMap;
     vidro.material.combine=T.MixOperation;vidro.material.reflectivity=noite?.137:.348
    }
    lampadas.material.color.setScalar(noite?1.45:.91);
   }
   const tempo=reduzido?0:t;
   if(ultimoTempo===tempo)return;
   ultimoTempo=tempo;
   radar.malha.rotation.y=tempo*1.24;
   for(let i=2;i<pano.count;i+=3)pano.setZ(i,pontas[3*i+2]+.142*Math.sin(3.75*tempo+i*.56));
   pano.needsUpdate=true;
  }
  atualizar(0);
  return {raiz,atualizar};
 }
 return {criar};
})();
