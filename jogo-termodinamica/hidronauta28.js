'use strict';
// Hidrovoo · atleta 28. Frente em −Z, altura em metros de cena.
// A origem fica no plano de saída dos bocais. Pés e prancha formam uma
// única parte rígida. Os dois joelhos acompanham a posição da bacia por IK.
const hidronauta28=(()=>{
 function criar(){
  const {PI,sin,cos,pow,abs,max,min,sqrt,sign}=Math,TAU=2*PI;
  const v=(...p)=>new T.Vector3(...p),lados=[-1,1];
  const leve=typeof eco!=='undefined'&&eco;
  function grupo(p,nome,x=0,y=0,z=0){
   const o=new T.Group();o.name=nome;o.position.set(x,y,z);if(p)p.add(o);return o
  }
  const raiz=grupo(null,'Hidrovoo · Atleta 28'),prancha=grupo(raiz,'Prancha');
  const bacia=grupo(raiz,'Bacia'),peito=grupo(bacia,'Tronco'),cabeca=grupo(peito,'Capacete',0,.578,-.028);
  const jatos=[],pernas=[],bracos=[];
  const agua=0x15dfcf,oceano=0x028b91,esmeralda=0x075364,espuma=0xf5fff7;
  const breu=0x090f1a,preto=0x101e2b,marinho=0x193348,carbono=0x243845,cinza=0x4a6073;
  const metal=0x93abc0,prata=0xe0f1f8,ouro=0xffaa31,laranja=0xff5716,cobre=0xbb3915;
  const mapa=n=>n&&typeof envNoite!=='undefined'?envNoite:typeof envMap!=='undefined'?envMap:null;
  function phong(name,specular,shininess,op={}){
   return new T.MeshPhongMaterial({name,vertexColors:true,shininess,specular,...op})
  }
  const malha=phong('Neoprene',0x242931,27),placa=phong('Casco',0x596776,78);
  const cromado=phong('Alumínio',0x8997b2,110,{envMap:mapa(false),combine:T.MixOperation,reflectivity:.27});
  const lente=phong('Viseira polarizada',0xe9fbff,125,{envMap:mapa(false),combine:T.MixOperation,reflectivity:.54});
  const led=new T.MeshBasicMaterial({name:'Sinalização',vertexColors:true,toneMapped:false});
  // Contraluz local, sem luzes extras na cena. Avaliar a altura no
  // referencial da prancha mantém o reflexo nos pés mesmo nas curvas.
  const banho={value:new T.Vector2(.12,0)},base={value:raiz.matrixWorld};
  // A luz do céu recorta o perfil. O brilho dos jatos atinge a sola e
  // diminui com a altura. A parcela difusa conserva o tom do neoprene.
  function recorte(programa){
   programa.uniforms.hidroBase28=base;
   programa.uniforms.hidroLuz28=banho;
   const dados='uniform mat4 hidroBase28;\nvarying float hidroAltura28;\n';
   programa.vertexShader=dados+programa.vertexShader.replace('#include <project_vertex>',`#include <project_vertex>
    vec3 relativa28=(modelMatrix*vec4(transformed,1.)).xyz-hidroBase28[3].xyz;
    hidroAltura28=dot(relativa28,normalize(hidroBase28[1].xyz));`);
   programa.fragmentShader=dados+'uniform vec2 hidroLuz28;\n'+programa.fragmentShader.replace('#include <opaque_fragment>',`
    float noite28=hidroLuz28.x;
    vec3 cima28=normalize(mat3(viewMatrix)*hidroBase28[1].xyz);
    float vertical28=dot(normal,cima28);
    float perfil28=pow(1.-clamp(dot(normal,normalize(vViewPosition)),0.,1.),2.75);
    vec3 ceu28=mix(vec3(.10,.68,.90),vec3(.55,.81,1.),smoothstep(.0,.8,vertical28));
    float reflexo28=(1.-smoothstep(.08,1.16,hidroAltura28))*(.10+.90*max(0.,-vertical28));
    outgoingLight+=noite28*(.38*diffuseColor.rgb+.54*ceu28*perfil28);
    outgoingLight+=vec3(.052,.68,.91)*reflexo28*(.18+.6*noite28)*hidroLuz28.y;
    #include <opaque_fragment>`);
  }
  for(const m of [malha,placa,cromado,lente])m.onBeforeCompile=recorte;
  const met=new Set([metal,prata]);
  const lotes=new Map(),formas=new Map(),cores=new Map();
  const forma=(k,f)=>{if(!formas.has(k))formas.set(k,f());return formas.get(k)};
  const cor=k=>{if(!cores.has(k))cores.set(k,new T.Color(k));return cores.get(k)};
  // Uma chamada por acabamento e articulação. Os vértices coincidentes
  // continuam distintos nas junções de cores e arestas vivas.
  function lote(p,m){
   if(!lotes.has(p))lotes.set(p,new Map());
   const a=lotes.get(p);if(!a.has(m))a.set(m,{pos:[],nor:[],cor:[],ind:[]});
   return a.get(m)
  }
  const tr=new T.Object3D(),normal=new T.Matrix3(),aux=v();
  function peca(p,m,c,g,x,y,z,w,h,d,rx=0,ry=0,rz=0){
   const a=lote(p,m||(met.has(c)&&(p===peito||p===cabeca||p===prancha)?cromado:malha)),inicio=a.pos.length/3;
   tr.position.set(x,y,z);tr.scale.set(w,h,d);tr.rotation.set(rx,ry,rz);tr.updateMatrix();
   normal.getNormalMatrix(tr.matrix);
   const {position:P,normal:N}=g.attributes,C=cor(c);
   for(let i=0;i<P.count;i++){
    aux.fromBufferAttribute(P,i).applyMatrix4(tr.matrix);a.pos.push(aux.x,aux.y,aux.z);
    aux.fromBufferAttribute(N,i).applyMatrix3(normal).normalize();a.nor.push(aux.x,aux.y,aux.z);
    a.cor.push(C.r,C.g,C.b)
   }
   for(const i of g.index.array)a.ind.push(inicio+i)
  }
  const caixa=(p,c,...a)=>peca(p,null,c,forma('q',()=>new T.BoxGeometry()),...a);
  const oval=(p,c,...a)=>{
   const fino=a[3]<=.027;
   const g=fino?forma('d',()=>new T.SphereGeometry(1,leve?6:8,leve?4:6)):
    forma('o',()=>new T.SphereGeometry(1,leve?10:14,leve?6:10));
   peca(p,null,c,g,...a)
  };
  const pino=(p,c,x,y,z,r,h,rx=0,rz=0,n=12)=>peca(p,null,c,forma(n,()=>new T.CylinderGeometry(1,1,1,n)),x,y,z,r,h,r,rx,0,rz);
  const brilho=(p,c,...a)=>peca(p,led,c,forma('q',()=>new T.BoxGeometry()),...a);
  const curva=(q,e)=>sign(q)*pow(abs(q),e);
  // Cada linha de perfil define altura, raios nos dois eixos, deslocamento
  // sagital e cor até a próxima linha. Ângulo 0 aponta para a frente.
  function vestir(p,m,c,an,perfil,exp=1,x=0,arco=PI){
   const n=leve?max(8,Math.round(an*.75)):an,fechado=arco===PI;
   const a=lote(p,m),linhas=perfil.length,b=fechado?n:n+1,pontos=[],normais=[];
   for(const [y,rx,rz,z=0] of perfil){
    for(let i=0;i<b;i++){
     const mu=arco*(2*i/n-1);
     pontos.push(v(x+rx*curva(sin(mu),exp),y,z-rz*curva(cos(mu),exp)))
    }
   }
   // As tangentes ao meridiano e ao paralelo suavizam o contorno.
   const tang=v(),mont=v();
   for(let j=0;j<linhas;j++)for(let i=0;i<b;i++){
    const esq=i===0?(fechado?b-1:i):i-1,dir=i===b-1?(fechado?0:i):i+1;
    tang.subVectors(pontos[j*b+dir],pontos[j*b+esq]);
    mont.subVectors(pontos[min(j+1,linhas-1)*b+i],pontos[max(j-1,0)*b+i]);
    normais.push(v().crossVectors(mont,tang).normalize())
   }
   for(let j=0;j<linhas-1;j++){
    const inicio=a.pos.length/3,faixa=perfil[j][4]??c;
    for(let i=0;i<n;i++){
     const ii=(i+1)%b,base=j*b;
     const Q=cor(typeof faixa==='function'?faixa((2*i+1)/n-1):faixa);
     // Compartilhar pares verticais nas curvas lisas de uma única cor.
     const k=a.pos.length/3;
     for(const r of (typeof faixa==='function'?[i,i+b,ii,ii+b]:[i,i+b])){
      const P=pontos[base+r],N=normais[base+r];
      a.pos.push(P.x,P.y,P.z);a.nor.push(N.x,N.y,N.z);a.cor.push(Q.r,Q.g,Q.b)
     }
     const f=typeof faixa==='function'||i<n-1?k+2:fechado?inicio:k+2;
     a.ind.push(k,k+1,f,f,k+1,f+1)
    }
    if(!fechado&&typeof faixa!=='function'){
     const Q=cor(faixa);
     for(const r of [b-1,b*2-1]){
      const P=pontos[j*b+r],N=normais[j*b+r];
      a.pos.push(P.x,P.y,P.z);a.nor.push(N.x,N.y,N.z);a.cor.push(Q.r,Q.g,Q.b)
     }
    }
   }
  }
  function montar(){
   // As botas não deslizam, portanto elas compartilham os lotes da prancha.
   for(const b of prancha.children){
    b.updateMatrix();
    for(const [m,a] of lotes.get(b)){
     const d=lote(prancha,m),offset=d.pos.length/3;
     for(let i=0;i<a.pos.length;i+=3){
      aux.fromArray(a.pos,i).applyMatrix4(b.matrix);d.pos.push(aux.x,aux.y,aux.z);
      aux.fromArray(a.nor,i).transformDirection(b.matrix);d.nor.push(aux.x,aux.y,aux.z)
     }
     for(const f of a.cor)d.cor.push(f);
     for(const j of a.ind)d.ind.push(offset+j)
    }
    lotes.delete(b)
   }
   for(const [p,l] of lotes)for(const [m,a] of l){
    const g=new T.BufferGeometry();
    g.setAttribute('position',new T.Float32BufferAttribute(a.pos,3));
    g.setAttribute('normal',new T.Float32BufferAttribute(a.nor,3));
    g.setAttribute('color',new T.Float32BufferAttribute(a.cor,3));
    g.setIndex(a.ind);g.computeBoundingSphere();
    const o=new T.Mesh(g,m);o.name=p.name+' · '+m.name;p.add(o)
   }
   lotes.clear();formas.clear();cores.clear()
  }
  // Carenagem, admissão central e caixa de distribuição.
  vestir(prancha,placa,carbono,36,[
   [.088,.001,.001,0,breu],[.094,.101,.083,0,carbono],[.111,.212,.11,0,preto],
   [.143,.393,.172,0,oceano],[.158,.42,.187,0,agua],[.180,.424,.19,0,espuma],
   [.189,.419,.187,0,laranja],[.2,.387,.17,0,preto],[.202,.001,.001]
  ],.57);
  pino(prancha,preto,0,.08,0,.082,.062,0,0,24);
  pino(prancha,metal,0,.062,0,.088,.024,0,0,24);
  pino(prancha,breu,0,.044,0,.075,.014,0,0,24);
  for(let j=-3;j<=3;j++)caixa(prancha,cinza,j*.018,.036,0,.009,.006,2*sqrt(.073**2-(j*.018)**2));
  caixa(prancha,carbono,0,.161,.189,.135,.045,.016);
  brilho(prancha,0xff6728,0,.161,.198,.107,.015,.005);
  // Coletor bipartido, manômetro com ponteiro e anel de retenção. Tudo
  // solidário à base. Os bocais preservam o zero usado pelos jatos.
  caixa(prancha,breu,0,.22,0,.183,.042,.231);
  caixa(prancha,cinza,0,.239,0,.145,.013,.192);
  pino(prancha,preto,0,.248,.041,.045,.017,0,0,18);
  pino(prancha,prata,0,.257,.041,.039,.005,0,0,18);
  pino(prancha,marinho,0,.26,.041,.034,.003,0,0,18);
  caixa(prancha,laranja,0,.263,.041,.053,.003,.006,0,.66);
  for(let j=0;j<4;j++)caixa(prancha,preto,0,.247,-.076+j*.016,.097,.004,.008);
  for(const s of lados)for(const u of lados){
   pino(prancha,metal,s*.061,.248,u*.084,.007,.008,0,0,6);
   if(!leve){
    const tubo=new T.CatmullRomCurve3([v(s*.069,.226,u*.061),v(s*.111,.221,u*.112),v(s*.126,.136,u*.147),v(s*.178,.105,u*.101)]);
    peca(prancha,malha,breu,new T.TubeGeometry(tubo,8,.011,6),0,0,0,1,1,1);
    pino(prancha,cobre,s*.125,.152,u*.145,.014,.018,0,0,10)
   }
  }
  for(const s of lados){
   const dx=.254*s;
   jatos.push(grupo(raiz,'Bocal '+s,dx));
   vestir(prancha,cromado,metal,28,[
    [0,.077,.077,0,prata],[.002,.086,.086,0,metal],[.027,.092,.092,0,cinza],
    [.034,.092,.092,0,prata],[.038,.095,.095,0,metal],[.060,.101,.101,0,carbono],
    [.075,.114,.114,0,cinza],[.117,.121,.121,0,metal],[.151,.122,.122]
   ],1,dx);
   // Parede interna da boca visível por baixo.
   vestir(prancha,placa,breu,28,[
    [.048,.001,.001],[.046,.068,.068],[.018,.074,.074],[0,.077,.077]
   ],1,dx);
   vestir(prancha,led,0x64fffd,28,[[.034,.096,.096],[.045,.098,.098]],1,dx);
   vestir(prancha,placa,laranja,28,[[.075,.116,.116],[.103,.121,.121]],1,dx);
   for(let j=0;j<12;j++){
    const a=TAU*j/12;caixa(prancha,breu,dx+.121*sin(a),.114,.121*cos(a),.013,.033,.014,0,a);
    if(!leve)caixa(prancha,prata,dx+.127*sin(a),.112,.127*cos(a),.008,.018,.005,0,a)
   }
   for(let j=0;j<3;j++){
    const y=.053+.008*j,r=.102+j*.004;
    vestir(prancha,cromado,j===1?breu:prata,24,[[y,r,r],[y+.004,r+.001,r+.001]],1,dx)
   }
   for(const u of lados){
    pino(prancha,metal,dx,.092,u*.123,.024,.015,PI/2);
    pino(prancha,breu,dx,.092,u*.132,.012,.008,PI/2,0,6);
    caixa(prancha,cinza,s*.338,.205,u*.067,.027,.012,.111);
    pino(prancha,prata,s*.338,.213,u*.092,.009,.009,0,0,6);
    brilho(prancha,0x8efbf4,s*.399,.168,u*.118,.037,.015,.009,0,.51*s*u)
   }
   for(let j=0;j<6;j++)caixa(prancha,j===0?laranja:cinza,s*.33,.208,-.114+j*.045,.049,.01,.009,0,s*.22);
   caixa(prancha,preto,s*.211,.21,.129,.204,.018,.073);
   for(let j=0;j<6;j++)caixa(prancha,cinza,s*(.137+j*.029),.221,.131,.011,.005,.053,0,s*.26);
   const pe=grupo(prancha,'Bota '+s,s*.214,.202,0);
   pe.rotation.y=-s*.15;
   vestir(pe,malha,breu,20,[
    [0,.001,.001],[.004,.079,.161,-.049],[.02,.080,.167,-.048,espuma],[.031,.08,.162,-.048,laranja],
    [.048,.078,.155,-.048,preto],[.073,.075,.149,-.049],[.094,.073,.134,-.034,marinho],
    [.117,.07,.092,-.001],[.166,.076,.079,.009,cinza],[.178,.073,.079,.011],
    [.185,.060,.062,.008]
   ],.67);
   for(const [y,z,rx] of [[.083,-.115,.19],[.116,-.061,.61],[.151,-.029,.47]]){
    caixa(pe,carbono,0,y,z,.159,.023,.04,rx);
    caixa(pe,laranja,s*.077,y+.006,z,.019,.027,.035,rx);
    caixa(pe,preto,s*.089,y+.006,z,.008,.021,.029,rx);
    pino(pe,prata,s*.095,y+.006,z,.006,.005,0,PI/2,6);
    caixa(pe,cinza,0,y+.013,z,.063,.006,.039,rx);
    caixa(pe,breu,0,y+.017,z,.039,.006,.03,rx)
   }
   caixa(pe,breu,0,.109,.094,.106,.081,.031,.12);
   caixa(pe,laranja,0,.109,.11,.094,.074,.017,.12);
   caixa(pe,preto,0,.111,.122,.075,.041,.011,.12);
   brilho(pe,0xffd099,0,.115,.129,.058,.009,.004);
   for(const u of lados){
    pino(pe,prata,u*.034,.134,.125,.006,.007,PI/2,0,6);
    if(!leve)for(let j=0;j<7;j++)caixa(pe,cinza,u*.074,.016,-.148+j*.035,.012,.019,.015,0,0,u*.32)
   }
   caixa(pe,breu,0,.178,.081,.044,.080,.016,-.14)
  }

  // A coxa e a canela têm o mesmo comprimento entre pivôs. Painéis
  // externos turquesa e faixas de alta visibilidade sobre o neoprene.
  const L=.457;
  for(const s of lados){
   const coxa=grupo(raiz,'Coxa '+s),canela=grupo(raiz,'Canela '+s);
   const externo=x=>x*s>.25&&x*s<.65?agua:x*s>=.65&&x*s<.82?oceano:abs(x)>.72?marinho:preto;
   const listra=x=>x*s>.24&&x*s<.76?laranja:carbono;
   vestir(coxa,malha,preto,20,[
    [-L-.035,.048,.044],[-L,.068,.07],[-.387,.074,.074,0,carbono],[-.356,.075,.084,.003,externo],
    [-.314,.079,.087,-.004,listra],[-.293,.083,.09,-.006,externo],[-.179,.098,.107,-.01,externo],
    [-.105,.103,.122,-.001,marinho],[-.05,.100,.119,.012,preto],[.022,.088,.104,.012],
    [.073,.066,.079,.01],[.094,.006,.008]
   ]);
   oval(canela,breu,0,0,0,.069,.083,.078);
   oval(canela,cinza,0,-.009,-.049,.070,.103,.047);
   oval(canela,preto,0,-.013,-.062,.067,.090,.043);
   for(let i=-1;i<=1;i++)caixa(canela,metal,0,-.008+.021*i,-.104,.066-.009*abs(i),.005,.005,-.11*i);
   vestir(canela,malha,carbono,20,[
    [-L,.051,.045],[-.365,.061,.057,0,preto],[-.34,.066,.063,0,laranja],
    [-.318,.063,.064,0,breu],[-.293,.063,.069,.008,oceano],
    [-.242,.068,.078,.014,externo],[-.161,.074,.089,.019,externo],
    [-.111,.073,.079,.014,breu],[-.092,.070,.074,.011,carbono],[-.047,.064,.072,.007],
    [0,.061,.059]
   ]);
   for(let j=0;j<3;j++)caixa(canela,espuma,0,-.182+j*.018,.104-.001*abs(j-1),.063,.008,.006,.1,0,s*-.07);
   juntarPerna(coxa,canela,s)
  }
  function juntarPerna(coxa,canela,s){
   pernas.push({s,coxa,canela,anca:v(),joelho:v(),tornozelo:v(s*.214,.31,0)})
  }

  // Tronco, colete de flutuação, correias e reguladores.
  vestir(bacia,malha,preto,28,[
   [-.102,.055,.056,.003],[-.078,.147,.095,.006],[-.032,.189,.139,.021,marinho],
   [.032,.188,.143,.021],[.095,.172,.116,.009,breu],[.138,.142,.104,.002]
  ],.88);
  vestir(peito,malha,preto,28,[
   [.025,.158,.108],[.093,.17,.129,.006,carbono],[.145,.165,.124,0,laranja],
   [.164,.17,.123,0,oceano],[.194,.17,.124,0,preto],[.27,.164,.127],
   [.35,.188,.138],[.465,.207,.134,0,agua],[.502,.218,.115,-.002,oceano],
   [.535,.142,.096,-.002,breu],[.559,.081,.074,-.007],[.633,.079,.068,-.024]
  ]);
  const lateral=x=>abs(x)<.26||abs(x)>.77?oceano:esmeralda;
  vestir(peito,malha,breu,32,[
   [.187,.164,.116],[.202,.184,.137,0,preto],[.233,.187,.143,0,carbono],
   [.246,.185,.14,0,lateral],[.28,.191,.142,0,agua],[.311,.202,.15,-.003,lateral],
   [.333,.208,.149,-.003,breu],[.362,.214,.15,-.004,lateral],[.41,.224,.156,-.005,agua],
   [.456,.223,.15,-.003,agua],[.488,.21,.134,-.004,oceano],[.517,.177,.11],[.541,.109,.073]
  ],.8);
  for(const s of lados){
   tirantes(s);
   acabamento(s)
  }
  function tirantes(s){
   // Tiras acompanham o contorno do ombro, sem pontas rígidas.
   const contorno=[[.364,-.138],[.444,-.133],[.502,-.11],[.535,-.057],[.54,.029],[.521,.082],[.466,.112],[.397,.126]];
   for(let j=1;j<contorno.length;j++){
    const [y1,z1]=contorno[j-1],[y2,z2]=contorno[j];
    caixa(peito,breu,s*.13,(y1+y2)/2,(z1+z2)/2,.049,Math.hypot(y2-y1,z2-z1)+.007,.023,Math.atan2(z2-z1,y2-y1))
   }
   caixa(peito,laranja,s*.132,.483,-.125,.038,.064,.022,-.32,.16*s,-.04*s);
   caixa(peito,cinza,s*.134,.43,-.144,.057,.046,.023,-.175,.18*s);
   caixa(peito,preto,s*.134,.43,-.155,.036,.019,.017,0,.36*s);
   caixa(peito,preto,s*.148,.314,.104,.052,.166,.054,0,-s*.425,-.16*s);
   caixa(peito,laranja,s*.154,.326,.134,.044,.066,.018,0,-s*.42,-.16*s);
   caixa(peito,carbono,s*.165,.125,.032,.053,.099,.085,0,.12*s);
   caixa(peito,preto,s*.171,.154,.032,.052,.039,.087,0,.12*s);
   caixa(peito,laranja,s*.168,.131,.074,.027,.048,.012,0,.12*s)
   for(let k=0;k<5;k++){
    caixa(peito,cinza,s*.152,.308+k*.01,.144,.029,.004,.005,0,-s*.4);
    caixa(peito,breu,s*.139,.463+k*.009,-.141+k*.003,.026,.004,.004,-.32,s*.36)
   }
   for(const u of lados){
    pino(peito,prata,s*.134,.43+.016*u,-.16,.004,.006,PI/2,0,6);
    pino(peito,metal,s*.114,.37+.071*u,.217,.007,.01,PI/2,0,6)
   }
   if(!leve)for(let j=0;j<6;j++)caixa(peito,cinza,s*.129,.386+j*.012,.123-j*.002,.035,.005,.009,0,-s*.24)
  }
  caixa(peito,breu,0,.37,-.156,.022,.325,.014);
  if(!leve)for(let j=0;j<21;j++)caixa(peito,j%2?carbono:cinza,(j%2-.5)*.006,.231+j*.011,-.163,.011,.005,.004);
  for(const [y,z] of [[.116,-.125],[.215,-.145],[.349,-.154]]){
   caixa(peito,preto,0,y,z,.14,.033,.019);
   caixa(peito,cinza,0,y,z-.012,.066,.04,.014);
   caixa(peito,breu,0,y,z-.02,.04,.022,.011)
  }
  caixa(peito,laranja,0,.463,-.166,.014,.051,.007);
  // Mochila compacta, chanfros, placas laterais e identificação esportiva.
  vestir(peito,placa,preto,28,[
   [.168,.003,.003,.142],[.187,.103,.052,.143,cobre],[.216,.133,.072,.146,laranja],
   [.225,.14,.079,.147,breu],[.253,.145,.079,.149,carbono],[.324,.144,.081,.15,marinho],
   [.437,.136,.071,.155,breu],[.468,.132,.068,.146,laranja],[.505,.117,.056,.141,ouro],
   [.517,.086,.041,.135,preto],[.526,.002,.003,.134]
  ],.56);
  function acabamento(s){
   caixa(peito,carbono,s*.136,.373,.177,.023,.162,.049,0,-s*.28,-s*.046);
   brilho(peito,0x57ffed,s*.127,.369,.206,.015,.144,.009,0,-s*.53,s*.068);
   caixa(peito,breu,s*.102,.225,.187,.026,.068,.035,0,-s*.35,s*.53);
   caixa(peito,laranja,s*.066,.486,.195,.069,.019,.016,.24)
  }
  caixa(peito,breu,0,.366,.221,.199,.164,.023);
  for(let j=0;j<3;j++)caixa(peito,cinza,0,.245+j*.013,.229,.135-j*.011,.006,.009);
  brilho(peito,0xff6220,0,.456,.224,.123,.011,.008);
  // Dorsal 28 composto de barras de algarismos. A leitura é pelo eixo +Z.
  function numero(s){
   const x=.045*s,y=.364;
   for(let j=-1;j<=1;j++)brilho(peito,espuma,x+j*.006,y+j*.060,.235,.067,.016,.006);
   for(const u of lados)for(const d of lados){
    if(s<0&&u!==d)continue;
    brilho(peito,espuma,x+.031*u+.003*d,y+.030*d,.235,.017,.061,.006,0,0,-.104)
   }
  }
  numero(-1);numero(1);

  // Casco integral em torno do pivô cervical. Faixas longitudinais e
  // horizontais, abertura para visor curvo, queixeira e respiradores.
  const casco=x=>abs(x)<.10||abs(x)>.90?espuma:abs(x)<.16||abs(x)>.84?laranja:agua;
  const nuca=x=>abs(x)>.86?laranja:abs(x)>.7?agua:preto;
  vestir(cabeca,placa,preto,36,[
   [-.013,.075,.075,-.021],[.001,.105,.128,-.039,carbono],[.022,.124,.159,-.048,nuca],
   [.064,.14,.173,-.041,breu],[.085,.144,.16,-.032,espuma],
   [.095,.145,.155,-.028,nuca],[.139,.148,.159,-.023,preto],
   [.174,.146,.15,-.02,laranja],[.183,.143,.147,-.018,casco],
   [.208,.132,.137,-.018,casco],[.235,.113,.118,-.015,casco],
   [.255,.083,.091,-.014,casco],[.269,.05,.054,-.014,casco],
   [.275,.009,.010,-.014,espuma],[.276,.0001,.0001,-.014]
  ]);
  vestir(cabeca,lente,0x153961,36,[
   [.068,.137,.178,-.035,0x041826],[.078,.15,.184,-.033,0x183e53],
   [.106,.154,.182,-.028,0x075772],[.143,.156,.174,-.027,0x04a5bb],
   [.166,.155,.168,-.028,0x53dae7],[.182,.144,.154,-.024]
  ],1,0,1.47);
  vestir(cabeca,placa,breu,36,[
   [.17,.152,.169,-.026],[.183,.149,.169,-.025,espuma],[.194,.141,.159,-.021]
  ],1,0,1.53);
  for(const s of lados){
   pino(cabeca,breu,s*.142,.11,-.026,.048,.023,0,PI/2,20);
   pino(cabeca,metal,s*.156,.11,-.026,.039,.009,0,PI/2,16);
   pino(cabeca,preto,s*.161,.11,-.026,.032,.009,0,PI/2,16);
   pino(cabeca,laranja,s*.167,.11,-.026,.013,.006,0,PI/2,6);
   for(let j=0;j<6;j++){
    const a=j*TAU/6;
    pino(cabeca,metal,s*.166,.11+.024*sin(a),-.026+.024*cos(a),.0035,.005,0,PI/2,6)
   }
   if(!leve){
    const fio=new T.CatmullRomCurve3([v(s*.146,.087,-.019),v(s*.143,.066,.032),v(s*.111,.081,.078),v(s*.054,.101,.116)]);
    peca(cabeca,malha,breu,new T.TubeGeometry(fio,9,.005,6),0,0,0,1,1,1);
    for(let j=0;j<4;j++)caixa(cabeca,cinza,s*.053,.239+j*.005,-.077+j*.014,.025,.009,.005,.34,s*-.144,s*-.35)
   }
   caixa(cabeca,preto,s*.053,.247,-.055,.025,.010,.072,.34,s*-.144,s*-.35);
   caixa(cabeca,preto,s*.051,.117,.123,.056,.024,.017,.094,-s*.36);
   brilho(cabeca,0xff7932,s*.051,.117,.133,.047,.011,.005,.094,-s*.36);
   caixa(cabeca,espuma,s*.068,.052,-.194,.054,.023,.016,.084,-s*.64,-s*.14)
  }
  caixa(cabeca,preto,0,.038,-.201,.077,.053,.022);
  for(let j=0;j<3;j++)caixa(cabeca,cinza,0,.025+.012*j,-.214,.056,.005,.004);
  // Capa da articulação dos ombros e antebraços. As mãos flexionadas
  // acompanham o cotovelo. Os polegares olham para o interior do corpo.
  for(const s of lados){
   const braco=grupo(peito,'Ombro '+s,s*.219,.462,0),ante=grupo(braco,'Cotovelo '+s,0,-.311,0);
   bracos.push({s,braco,ante});
   const biceps=x=>s*x>.175&&s*x<.775?agua:esmeralda;
   vestir(braco,malha,preto,20,[
    [-.327,.049,.05],[-.281,.056,.056,-.003,preto],[-.253,.058,.061,-.002,laranja],
    [-.22,.065,.065,-.005,biceps],[-.158,.072,.073,-.009,biceps],
    [-.104,.071,.073,-.006,carbono],[-.077,.073,.079,0,oceano],
    [-.047,.081,.085,.001,agua],[.003,.082,.089,-.003,agua],
    [.04,.070,.081,0,laranja],[.059,.055,.063],[.076,.029,.036],[.081,.001,.001]
   ]);
   oval(braco,preto,.072*s,-.036,0,.022,.073,.072);
   for(let i=-1;i<=1;i++)caixa(braco,espuma,s*.093,-.017+.018*i,0,.005,.008,.073-abs(i)*.009,-.18);
   oval(ante,preto,0,0,0,.057,.06,.062);
   oval(ante,carbono,0,0,.045,.052,.064,.029);
   vestir(ante,malha,preto,18,[
    [-.285,.042,.045],[-.262,.051,.052,0,carbono],[-.239,.052,.054,0,laranja],
    [-.219,.05,.054,0,preto],[-.179,.047,.05,0,biceps],[-.127,.053,.06,.005,biceps],
    [-.087,.057,.067,.005,biceps],[-.045,.057,.06,0,breu],[-.005,.052,.05]
   ]);
   if(s<0){
    caixa(ante,breu,-.047,-.192,.001,.017,.065,.064);
    brilho(ante,agua,-.057,-.192,.001,.004,.044,.044);
    caixa(ante,marinho,-.06,-.192,.001,.003,.032,.029)
   }
   // Palma, proteção dorsal, quatro dedos e polegar oposto.
   oval(ante,preto,0,-.309,-.003,.037,.071,.054);
   oval(ante,carbono,.027*s,-.328,0,.015,.041,.048);
   for(let i=0;i<4;i++){
    const z=.022*(i-1.5),h=[.044,.048,.043,.033][i];
    oval(ante,breu,-.006*s,-.352-h*.32,z,.015,h,.014,0,0,-s*.24);
    oval(ante,cinza,.029*s,-.35,z,.012,.014,.011);
    oval(ante,preto,-.031*s,-.35-h*1.15,z,.012,.022,.012,0,0,-s*.85)
   }
   oval(ante,preto,-.034*s,-.315,-.04,.02,.046,.021,.17,0,-s*.72)
  }
  montar();
  if(typeof aeromar56!=='undefined')aeromar56.acabamento(raiz,1,.42,'hidro',{prancha,peito});

  const y=v(),z=v(),x=v(),dir=v(),eixo=v(),mat=new T.Matrix4();
  function entre(o,a,b,lateral){
   y.subVectors(a,b).normalize();
   z.crossVectors(lateral,y).normalize();
   x.crossVectors(y,z);
   mat.makeBasis(x,y,z);
   o.position.copy(a);o.quaternion.setFromRotationMatrix(mat)
  }
  function animar(t=0,frente=0,lado=0,forca=0,subida=0,noite=false,reduzir=false){
   const f=min(1,max(-1,frente)),a=min(1,max(-1,lado)),u=max(0,min(1,forca));
   const impulso=max(-1,min(1,subida*.125)),descer=max(0,-impulso),subir=max(0,impulso);
   const mover=reduzir?0:1,resp=mover*sin(t*2.05),pulsar=mover*sin(t*3.6+.7);
   const flexao=.053*abs(f)+.066*abs(a)+.085*descer+.029*(1-u);
   bacia.position.set(.034*a,.31+.875-flexao+resp*.005,.048+.046*f+.062*descer);
   bacia.rotation.y=-.084*a;
   for(const {s,coxa,canela,anca,joelho,tornozelo} of pernas){
    anca.set(.103*s,0,0).applyQuaternion(bacia.quaternion).add(bacia.position);
    dir.subVectors(anca,tornozelo);
    const d=dir.length();dir.multiplyScalar(1/d);
    // Dobrar a perna no plano de avanço, com leve abertura lateral.
    joelho.set(s*.179+a*.19,0,-1);
    eixo.crossVectors(joelho,dir).normalize();
    joelho.crossVectors(dir,eixo).normalize().multiplyScalar(sqrt(max(0,L*L-d*d*.25)));
    joelho.add(tornozelo).addScaledVector(dir,d*.5);
    entre(coxa,anca,joelho,eixo);entre(canela,joelho,tornozelo,eixo)
   }
   const curva=-.09-.32*f-.145*descer+.044*subir+.011*resp;
   peito.rotation.set(curva,-.133*a,-.246*a+.009*pulsar,'ZXY');
   cabeca.rotation.set(-curva*.79+.088*impulso+.009*pulsar,-.32*a+.035*resp,.155*a,'YXZ');
   for(const {s,braco,ante} of bracos){
    const vento=mover*.035*sin(4*t+s*1.35),pender=s*a;
    // O braço do lado da curva ganha altura. O oposto avança para equilibrar.
    const abrir=.43+.235*u+.336*abs(f)+.262*descer+.202*subir+.37*pender+vento;
    braco.rotation.set(-.125-.275*f-.14*pender+vento,-s*.078,s*abrir,'ZXY');
    ante.rotation.set(.4+.26*max(0,-f)+.143*descer-.162*pender+.025*resp,s*.139,s*(-.124-.121*subir),'XZY')
   }
   const reflexo=mapa(noite);
   if(lente.envMap!==reflexo){
    if(!!lente.envMap!==!!reflexo)lente.needsUpdate=cromado.needsUpdate=true;
    lente.envMap=cromado.envMap=reflexo
   }
   led.color.setScalar(.74+.25*u);
   banho.value.set(noite?1:.12,.22+.78*u)
  }
  animar();
  return {raiz,jatos,animar}
 }
 return {criar}
})();
