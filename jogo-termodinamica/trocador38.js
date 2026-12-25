'use strict';
// Jato de Cobre. Casco em corte didático e feixe horizontal, em metros.
// Origem no centro do casco, face de manutenção voltada para +Z.
const trocador38=(()=>{
 const {PI:pi,sin,cos}=Math,tau=2*pi;
 const limitar=u=>Math.max(0,Math.min(1,u)),suave=u=>u*u*(3-2*u);
 function criar(){
  const raiz=new T.Group(),chapa=new T.Group(),lotes=[],formas=new Map();
  raiz.name='Trocador de Costa Clara';chapa.name='Meia camisa';raiz.add(chapa);
  let semente=91138;
  function sorte(){semente=(Math.imul(semente,1664525)+1013904223)>>>0;return semente/4294967296}
  const V=(...a)=>new T.Vector3(...a);
  // Grão local de laminação e pequenos pontos de corrosão. Dados lineares.
  function mapa(n,granulo){
   const dados=new Uint8Array(n*n*4);
   for(let i=0;i<n;i++){
    const linha=sorte();
    for(let j=0;j<n;j++){
     const k=(i*n+j)*4;
     const r=granulo?.48+.52*sorte():.80+.105*linha+.095*sorte();
     const v=sorte()<.014?.48*r:r;
     dados[k]=255*v;dados[k+1]=251*v;dados[k+2]=248*v;dados[k+3]=255;
    }
   }
   const t=new T.DataTexture(dados,n,n);
   t.wrapS=t.wrapT=T.RepeatWrapping;t.magFilter=T.LinearFilter;t.minFilter=T.LinearMipmapLinearFilter;
   t.generateMipmaps=true;t.needsUpdate=true;return t
  }
  const grano=mapa(128,true),chapaMapa=mapa(256,false);
  function metal(m,r,map=null,dupla=false){
   return new T.MeshStandardMaterial({metalness:m,roughness:r,vertexColors:true,map,
    envMapIntensity:.91,side:dupla?T.DoubleSide:T.FrontSide});
  }
  function lote(nome,m,p=raiz){
   const a={nome,m,p,pos:[],cor:[],nor:[],uv:[],ix:[]};lotes.push(a);return a
  }
  const pintura=metal(.34,.36,chapaMapa,true),liga=metal(.62,.32,chapaMapa),
   ferro=lote('Inox e fixações',liga),azul=lote('Cabeçotes',pintura),
   fundo=lote('Feixe interior',metal(.57,.55,chapaMapa)),cobre=lote('Cobre polido',metal(.61,.247,chapaMapa)),
   sinal=lote('Visores',metal(.16,.41)),casco=lote('Casco móvel',pintura,chapa),
   trilho=lote('Guias da tampa',liga,chapa),marca=lote('Identificação',sinal.m,chapa);
  const zinco=0xcad5d4,cromo=0xf3f4de,aco=0x7b939b,grafite=0x394c56,gaxeta=0x18252f,
   tinta=0x056c83,agua=0x159ba4,mar=0x103c52,noz=0x98552b,ouro=0xf4b243,
   roda=0xda4125,gelo=0xfff4d3;
  const q=new T.Quaternion(),p=V(),norm=V(),aCor=new T.Color(),eixo=V(0,1,0),
   mat=new T.Matrix4(),normal=new T.Matrix3(),cubo=new T.BoxGeometry();
  function forma(id,f){if(!formas.has(id))formas.set(id,f());return formas.get(id)}
  function por(l,g,cor,x,y,z,w,h,d,rx=0,ry=0,rz=0){
   if(rx!==null)q.setFromEuler(new T.Euler(rx,ry,rz));
   mat.compose(V(x,y,z),q,V(w,h,d));normal.getNormalMatrix(mat);aCor.set(cor);
   const {position:P,normal:N,uv:U}=g.attributes,ini=l.pos.length/3;
   for(let i=0;i<P.count;i++){
    p.fromBufferAttribute(P,i).applyMatrix4(mat);norm.fromBufferAttribute(N,i).applyNormalMatrix(normal);
    const tom=l===ferro||l===trilho?.92+.08*sorte():1;
    l.pos.push(p.x,p.y,p.z);l.nor.push(norm.x,norm.y,norm.z);l.cor.push(aCor.r*tom,aCor.g*tom,aCor.b*tom);
    l.uv.push(U.getX(i),U.getY(i))
   }
   for(const i of g.index.array)l.ix.push(i+ini)
  }
  const bloco=(l,c,...t)=>por(l,cubo,c,...t);
  function cil(l,c,x,y,z,r,h,dir='x',k=16){
   const g=forma('c'+k,()=>new T.CylinderGeometry(1,1,1,k));
   por(l,g,c,x,y,z,r,h,r,dir==='z'?pi/2:0,0,dir==='x'?pi/2:0)
  }
  function ligar(l,c,a,b,r,k=8){
   const d=b.clone().sub(a),h=d.length(),m=b.clone().lerp(a,.5);
   q.setFromUnitVectors(eixo,d.normalize());
   por(l,forma('c'+k,()=>new T.CylinderGeometry(1,1,1,k)),c,m.x,m.y,m.z,r,h,r,null)
  }
  function aro(l,c,x,y,z,r,esp,dir='x',k=48,meio=false){
   const g=forma(['a',esp/r,k,meio].join(),()=>{
    const toro=new T.TorusGeometry(1,esp/r,7,k,meio?pi:tau);
    return meio?toro.rotateZ(-pi/2):toro
   });
   por(l,g,c,x,y,z,r,r,r,dir==='y'?pi/2:0,dir==='x'?-pi/2:0)
  }
  function curvar(l,c,pts,r){
   const g=new T.TubeGeometry(new T.CatmullRomCurve3(pts.map(o=>V(...o))),24,r,16);
   por(l,g,c,0,0,0,1,1,1);g.dispose()
  }
  function semitubo(l,c,x,r,h,frente){
   const g=forma('meio',()=>new T.CylinderGeometry(1,1,1,48,1,true,-pi/2,pi));
   por(l,g,c,x,0,0,r,h,r,frente?0:pi,0,pi/2)
  }
  // Camisas concêntricas. A folha externa desliza em torno do eixo X.
  semitubo(azul,0x344f58,0,1.219,4.8,false);
  semitubo(casco,0x2a7385,0,1.26,4.792,true);
  semitubo(casco,grafite,0,1.239,4.792,true);
  for(const y of [-1,1]){
   bloco(ferro,aco,0,1.215*y,-.049,4.803,.063,.10);
   bloco(ferro,zinco,0,1.221*y,.009,4.793,.021,.02);
   bloco(trilho,zinco,0,1.254*y,.064,4.78,.039,.128);
   for(let j=0;j<=12;j++)cil(ferro,grafite,-2.31+j*.385,1.21*y,.011,.02,.028,'z',6);
   for(let j=0;j<6;j++)bloco(sinal,ouro,-2+.8*j,1.206*y,.028,.083,.023,.013);
  }
  for(const x of [-2.34,-1.57,1.57,2.34]){
   semitubo(casco,grafite,x,1.273,.104,true);
   semitubo(casco,zinco,x,1.279,.068,true);
   for(const a of [-1.13,-.62,0,.62,1.13]){
    const u=V(x,1.27*sin(a),1.27*cos(a)),v=V(x,1.307*sin(a),1.307*cos(a));
    ligar(trilho,cromo,u,v,.029,6);
   }
  }
  for(const x of [-1.89,1.89]){
   for(const y of [-.16,.16])cil(trilho,zinco,x,y,1.308,.038,.128,'z');
   cil(trilho,ouro,x,0,1.368,.036,.348,'y');
  }
  // Chapa estampada e pictograma de duas correntes em sentidos opostos.
  bloco(trilho,gaxeta,0,0,1.264,2.45,.598,.037);
  bloco(marca,mar,0,0,1.286,2.384,.538,.027);
  for(const a of [-1,1]){
   for(const b of [-1,1])cil(trilho,cromo,1.151*a,.226*b,1.305,.016,.013,'z',6);
   bloco(marca,a<0?agua:ouro,-.807,.094*a,1.307,.394,.049,.014);
   for(const b of [-1,1])bloco(marca,a<0?agua:ouro,-.807+.148*a,.094*a+.04*b,1.309,.138,.041,.014,0,0,-a*b*.718);
  }
  const letras={
   T:['111','010','010','010','010'],C:['111','100','100','100','111'],
   0:['111','101','101','101','111'],3:['111','001','111','001','111']
  };
  [...'TCX03'].forEach((l,i)=>{
   if(l==='X'){
    for(const lado of [-1,1])bloco(marca,gelo,.226,0,1.312,.062,.356,.018,0,0,lado*.473);
    return
   }
   for(let j=0;j<5;j++)for(let k=0;k<3;k++)if(letras[l][j][k]==='1')
    bloco(marca,i<3?gelo:ouro,-.425+.291*i+(i>2?.106:0)+k*.068,.135-j*.068,1.312,.069,.069,.019);
  });
  // Dois carretéis, tampos abaulados, juntas e colares usinados.
  for(const s of [-1,1]){
   cil(ferro,gaxeta,2.422*s,0,0,1.335,.044,'x',64);
   cil(azul,tinta,2.752*s,0,0,1.195,.63,'x',64);
   por(azul,forma('bojo',()=>new T.SphereGeometry(1,48,24)),agua,3.013*s,0,0,.405,1.188,1.188);
   for(const [dx,r,h,c] of [[2.47,1.353,.088,zinco],[2.528,1.342,.029,gaxeta],[2.59,1.348,.095,aco],
    [2.66,1.214,.052,mar],[2.993,1.215,.06,grafite],[3.044,1.226,.051,zinco]]){
    cil(ferro,c,s*dx,0,0,r,h,'x',64)
   }
   aro(ferro,cromo,s*2.464,0,0,1.347,.014,'x',64);
   aro(ferro,cromo,s*3.026,0,0,1.224,.011,'x',64);
   for(let i=0;i<28;i++){
    const a=i*tau/28,y=sin(a),z=cos(a);
    cil(ferro,grafite,s*2.534,y*1.267,z*1.267,.036,.304,'x',8);
    cil(ferro,zinco,s*2.659,y*1.267,z*1.267,.061,.052,'x',6);
    cil(ferro,grafite,s*2.458,y*1.349,z*1.349,.024,.011,'x',8);
   }
   // Bases de concreto, berço, chapas de solda e chumbadores.
   const x=s*2.702;
   bloco(azul,0x859196,x,-1.945,0,.961,.21,1.989);
   bloco(ferro,grafite,x,-1.799,0,.819,.088,1.826);
   bloco(azul,mar,x,-1.463,0,.311,.624,1.419);
   for(const k of [-1,1]){
    bloco(azul,tinta,x,-1.461,k*.697,.45,.823,.103,.231*k);
    for(const j of [-1,1]){
     cil(ferro,zinco,x+.313*j,-1.73,.78*k,.058,.094,'y',6);
     cil(ferro,grafite,x+.313*j,-1.69,.78*k,.029,.068,'y',8);
    }
   }
   // Curvas de entrada e retorno, uma quente e outra fria.
   const cor=s<0?0xb34922:0x0b7999;
   curvar(azul,cor,[[s*3.26,.03,0],[s*3.69,.03,0],[s*3.97,.137,0],[s*4.065,.42,0],
    [s*4.065,1.21,0],[s*4.033,1.638,-.067],[s*3.974,1.803,-.369],[s*3.974,1.803,-1.44]],.183);
   for(const [d,r,h,c] of [[3.386,.32,.095,mar],[3.45,.316,.04,gaxeta],[3.526,.323,.104,aco],[3.62,.217,.108,zinco]])
    cil(ferro,c,s*d,.03,0,r,h,'x',32);
   for(let i=0;i<10;i++)cil(ferro,cromo,s*3.609,.03+.269*sin(i*tau/10),.269*cos(i*tau/10),.034,.064,'x',6);
   for(const y of [.529,.613,1.21,1.29]){
    cil(ferro,aco,s*4.065,y,0,.256,.063,'y',24);
    for(let j=0;j<8;j++)cil(ferro,cromo,s*4.065+.216*sin(j*pi/4),y+.039,.216*cos(j*pi/4),.022,.048,'y',6);
   }
   // Válvula manual à frente do tubo vertical.
   cil(azul,mar,s*4.065,.891,.056,.214,.442,'y',24);
   volante(s*4.065,.89,.489,.24);
   // Válvulas no alto dos cabeçotes, linhas de instrumento e manômetros.
   const xx=s*2.814;
   cil(azul,tinta,xx,1.287,0,.151,.457,'y',20);
   for(const y of [1.34,1.446])cil(ferro,zinco,xx,y,0,.234,.062,'y',24);
   for(let k=0;k<10;k++)cil(ferro,aco,xx+.193*sin(k*tau/10),1.397,.193*cos(k*tau/10),.024,.191,'y',6);
   cil(ferro,noz,xx,1.62,0,.109,.294,'y');
   volante(xx,1.61,.373,.19);
   curvar(ferro,ouro,[[xx,1.147,-.33],[xx,1.53,-.33],[2.702*s,1.684,-.33],
    [2.226*s,1.669,-.31],[2.156*s,1.792,-.262]],.031);
   indicador(2.156*s,1.934,-.231,s);
  }
  function volante(x,y,z,r){
   cil(ferro,aco,x,y,z*.5,.044,z,'z');
   cil(ferro,ouro,x,y,.165,.078,.113,'z',8);
   aro(azul,roda,x,y,z,r,.029,'z',32);
   for(let j=0;j<5;j++){
    const a=j*tau/5;
    ligar(azul,roda,V(x,y,z-.051),V(x+r*cos(a),y+r*sin(a),z),.014)
   }
   cil(azul,roda,x,y,z-.016,.065,.087,'z');
   cil(ferro,cromo,x,y,z+.036,.036,.035,'z',6)
  }
  function indicador(x,y,z,s){
   cil(ferro,grafite,x,y,z,.224,.128,'z',32);
   cil(sinal,gelo,x,y,z+.069,.197,.018,'z',40);
   aro(ferro,zinco,x,y,z+.078,.205,.015,'z',40);
   for(let i=0;i<=24;i++){
    const a=-.72*pi+1.44*pi*i/24;
    bloco(sinal,i>20?roda:gaxeta,x+.15*sin(a),y+.15*cos(a),z+.082,i%4?.004:.009,i%4?.022:.045,.007,0,0,-a)
   }
   ligar(sinal,roda,V(x,y,z+.092),V(x+.071*s,y+.102,z+.092),.008);
   cil(ferro,grafite,x,y,z+.095,.021,.024,'z',12)
  }
  // Feixe de fundo e chicanas. O cobre da face usa anéis com o raio
  // nominal e uma variação angular de cor para a luz refletida na oficina.
  for(const z of [.055,-.391,-.812]){
   const fim=z===-.812?1:2;
   for(let j=-fim;j<=fim;j++)cil(fundo,z>0?0x874728:0x63321f,0,j*.42,z,.153,4.8,'x',24);
  }
  for(const y of [-.63,-.21,.21,.63])cil(fundo,0x3d2720,0,y,-.169,.137,4.8,'x',20);
  for(const x of [-1.48,-.19,1.12]){
   bloco(ferro,grafite,x,0,-.43,.074,1.92,.82);
   bloco(ferro,aco,x,0,.17,.058,1.919,.104);
  }
  const alturas=[.84,.42,0,-.42,-.84],frente=.53;
  // Encaixes dos tubos no espelho. Os ressaltos escuros e a borda em
  // bronze ajudam a ler a pequena folga de montagem com luz rasante.
  for(const s of [-1,1])for(const y of alturas){
   cil(sinal,0x0d2025,2.398*s,y,frente,.207,.012,'x',32);
   cil(fundo,0x715540,2.389*s,y,frente,.198,.012,'x',32);
   cil(sinal,0x1d252a,2.379*s,y,frente,.183,.014,'x',32);
   aro(fundo,0x987159,2.373*s,y,frente,.169,.009,'x',32);
  }
  function anel(l,x,y,r,k,i,a,c){
   const u=sin(a),v=cos(a),b=l.pos.length/3;
   l.pos.push(x,y+r*u,frente+r*v);l.cor.push(c.r,c.g,c.b);
   l.nor.push(0,u,v);l.uv.push(x*.93,a/tau);
   if(i>0&&k>0)l.ix.push(b-l.passo-1,b-1,b,b-l.passo-1,b,b-l.passo)
  }
  const brilho=new T.Color(0xffdfac);
  cobre.passo=41;
  for(const y of alturas)for(let i=0;i<=24;i++){
   const ponta=Math.min(i,24-i);
   const x=ponta<3?(i<3?-1:1)*[2.40,2.344,2.226][ponta]:-2.4+i*.2;
   for(let k=0;k<=40;k++){
    const a=tau*k/40;
    aCor.set(0xfa762f).lerp(brilho,.57*Math.pow(Math.max(0,cos(a-.63)),52));
    const contato=ponta===0?.034:ponta===1?.23:ponta===2?.76:1;
    aCor.multiplyScalar((.74+.24*sin(a+.41)+.11*cos(3*a-1))*(.94+.06*sorte())*contato);
    anel(cobre,x,y,.155,k,i,a,aCor)
   }
  }
  for(const l of lotes){
   const g=new T.BufferGeometry();
   for(const [nome,arr,tamanho] of [['position',l.pos,3],['normal',l.nor,3],['color',l.cor,3],['uv',l.uv,2]])
    g.setAttribute(nome,new T.Float32BufferAttribute(arr,tamanho));
   g.setIndex(l.ix);g.computeBoundingSphere();
   const o=new T.Mesh(g,l.m);o.name=l.nome;o.castShadow=o.receiveShadow=true;l.p.add(o)
  }
  // Depósito único em trinta trechos independentes. Uma frente irregular
  // consome o depósito radialmente até que fique sob a superfície do metal.
  const n=24,m=30,tam=(n+1)*(m+1),pontos=tam*30;
  const antes=new Float64Array(30).fill(-1),pos=new Float32Array(pontos*3),
   tom=new Float32Array(pontos*3),uv=new Float32Array(pontos*2),
   relevo=new Float32Array(pontos),ordem=new Float32Array(pontos),idx=[];
  const calcita=new T.Color(0xfff2c7),ferrugem=new T.Color(0x62351e),oxido=new T.Color(0x207e6a);
  for(let id=0;id<30;id++){
   const x=-2+(id%6)*.8,f=sorte()*tau,b=sorte()*tau;
   for(let i=0;i<=n;i++)for(let k=0;k<=m;k++){
    const j=id*tam+i*(m+1)+k,a=k*tau/m,u=i/n;
    const q=(.5+.21*sin(12*u+cos(4*a)+f)+.125*sin(29*u+5*a+b)+.108*cos(9*a-19*u+f));
    const v=limitar(q+.28*(sorte()-.5)),d=i===0||i===n;
    const ox=limitar((.254-v)*5)*(.56+.44*sin(a*3+b));
    const r=d?.154:.171+.026*v+.009*sorte();
    relevo[j]=r;
    ordem[j]=.059+.879*limitar(.79*u+.21*v+.073*sin(a*3+b)+.062*sin(19*u+4*a+b));
    pos[3*j]=x-.397+.794*u+(d?0:(sorte()-.5)*.014);
    aCor.copy(ferrugem).lerp(calcita,limitar(.36+v*.95)).lerp(oxido,ox);
    aCor.multiplyScalar((.58+.54*sorte())*(d?.45:1));
    tom.set([aCor.r,aCor.g,aCor.b],3*j);uv.set([u,k/m],2*j);
    if(i&&k)idx.push(j-m-2,j-1,j,j-m-2,j,j-m-1);
    if(k===m){
     const l=j-m;relevo[j]=relevo[l];ordem[j]=ordem[l];pos[j*3]=pos[l*3];
     tom.copyWithin(j*3,l*3,l*3+3)
    }
   }
  }
  const geo=new T.BufferGeometry(),coordenadas=new T.BufferAttribute(pos,3).setUsage(T.DynamicDrawUsage);
  geo.setAttribute('position',coordenadas);geo.setAttribute('color',new T.BufferAttribute(tom,3));
  geo.setAttribute('uv',new T.BufferAttribute(uv,2));geo.setIndex(idx);
  // Os trechos compartilham o mesmo buffer, mas somente os atingidos
  // recalculam as normais da superfície naquele quadro.
  const normais=new T.BufferAttribute(new Float32Array(pos.length),3).setUsage(T.DynamicDrawUsage);
  geo.setAttribute('normal',normais);
  const elementos=new T.Uint16BufferAttribute(idx.slice(0,n*m*6),1);
  const trechos=Array.from({length:30},(_,id)=>{
   const trecho=new T.BufferGeometry(),ini=id*tam*3,fim=ini+tam*3;
   trecho.setAttribute('position',new T.BufferAttribute(pos.subarray(ini,fim),3));
   trecho.setAttribute('normal',new T.BufferAttribute(normais.array.subarray(ini,fim),3));
   trecho.setIndex(elementos);return trecho
  });
  const sal=new T.Mesh(geo,metal(.028,.952,grano));sal.name='Crosta calcária';sal.castShadow=sal.receiveShadow=true;raiz.add(sal);
  function atualizar(t,limpeza=[],abertura=0){
   chapa.rotation.x=-pi*limitar(abertura);
   let alterado=false,mostrar=false;
   for(let id=0;id<30;id++){
    const v=limitar(limpeza[id]||0);
    if(v<1)mostrar=true;
    if(antes[id]===v)continue;
    antes[id]=v;alterado=true;
    const y=alturas[Math.floor(id/6)];
    for(let i=id*tam;i<(id+1)*tam;i++){
     const fase=suave(limitar(.5+(ordem[i]-v)*9));
     const r=.141+(relevo[i]-.141)*fase,a=(i%(m+1))*tau/m;
     pos[3*i+1]=y+r*sin(a);pos[3*i+2]=frente+r*cos(a)
    }
    trechos[id].computeVertexNormals()
   }
   sal.visible=mostrar;
   if(alterado){coordenadas.needsUpdate=normais.needsUpdate=true}
  }
  atualizar(0);geo.computeBoundingSphere();
  return {raiz,atualizar}
 }
 return {criar}
})();
