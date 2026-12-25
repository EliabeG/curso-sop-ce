'use strict';
// Posto frigorífico do terraço. Medidas locais em m, +Y para cima, +Z para o operador.
// Os volantes são comandos do simulador. Os aros e a rotação das pás são cenográficos.
const bancada50=(()=>{
 const titulos=['EXPANSÃO','EVAPORADOR','COMPRESSOR'];
 const esmaltes=[0xffb11a,0x04c6c6,0xff4a22],sinais=[0xffd467,0x56fff2,0xff8261];

 // Uma prancha local de serigrafia. Cada faixa tem margem para os níveis mip.
 function rotulos(){
  return texture(1024,1024,c=>{
   const faixa=(x,y,w,h,cor)=>{c.fillStyle=cor;c.fillRect(x,y,w,h)};
   function texto(t,x,y,px,cor,max){
    c.fillStyle=cor;c.font='900 '+px+'px Barlow, Arial, sans-serif';
    c.textBaseline='middle';c.textAlign='center';c.fillText(t,x,y,max)
   }
   const claro='#f5faff',escuro='#091823';
   faixa(0,0,1024,1024,escuro);
   for(let j=0;j<3;j++){
    const y=j*160,cor='#'+sinais[j].toString(16);
    faixa(0,y,1024,153,'#09141c');faixa(2,y+3,1020,145,'#344954');
    faixa(5,y+6,1014,139,escuro);faixa(9,y+10,176,131,cor);
    texto('0'+(j+1),97,y+78,106,escuro,143);
    texto(titulos[j],589,y+78,99,claro,724);
    for(let i=0;i<3;i++)faixa(980,y+41+28*i,14,12,cor)
   }
   // Identidade tampografada no casco do compressor.
   const menta='#72fae7';
   c.save();c.translate(112,591);c.strokeStyle=menta;c.lineWidth=13;c.lineCap='round';
   for(let j=0;j<6;j++){
    c.rotate(Math.PI/3);c.beginPath();c.moveTo(0,0);c.lineTo(0,-87);
    c.moveTo(-25,-72);c.lineTo(0,-48);c.lineTo(25,-72);c.stroke()
   }
   c.restore();
   texto('COSTA CLARA',402,568,58,claro,368);faixa(226,614,345,5,menta);
   texto('R E F R I G E R A Ç Ã O',400,649,25,menta,345);
   // Pictograma, identificação do trocador e faixas retrorrefletivas.
   faixa(640,484,380,208,'#f2b530');
   c.fillStyle=escuro;c.beginPath();c.moveTo(742,493);c.lineTo(838,675);c.lineTo(647,675);c.fill();
   texto('!',742,617,98,'#f2b530',90);texto('ATENÇÃO',921,552,36,escuro,161);
   texto('PÁS EM',920,604,34,escuro,144);texto('MOVIMENTO',920,641,30,escuro,165);
   texto('CONDENSADOR',310,767,71,claro,556);
   faixa(634,714,371,97,'#fcd16b');
   for(let i=0;i<4;i++){
    const x=640+88*i;c.beginPath();c.moveTo(x,714);c.lineTo(x+41,714);
    c.lineTo(x+88,811);c.lineTo(x+47,811);c.fillStyle=escuro;c.fill()
   }
   // Símbolos do circuito didático, sem escalas graduadas ou resultados.
   const fio=(x,y,u,v)=>{c.beginPath();c.moveTo(x,y);c.lineTo(u,v);c.stroke()};
   for(let j=0;j<3;j++){
    const x=170+340*j;c.lineWidth=8;c.strokeStyle='#8bafc3';
    fio(x-149,924,x-62,924);fio(x+62,924,x+149,924);
    c.strokeStyle=claro;
    if(!j){
     c.strokeRect(x-63,885,1,78);c.strokeRect(x+62,885,1,78);
     fio(x-62,885,x+62,963);fio(x-62,963,x+62,885)
    }else if(j===1){
     c.strokeRect(x-64,862,128,124);c.beginPath();c.moveTo(x-62,924);
     for(let i=0;i<4;i++)c.lineTo(x-42+28*i,924+(i%2?1:-1)*36);
     c.lineTo(x+62,924);c.stroke()
    }else{
     c.beginPath();c.arc(x,924,63,0,2*Math.PI);c.stroke();
     for(const d of [-1,1])fio(x-37,924+d*50,x+58,924+d*21)
    }
   }
  })
 }
 function granulado(){
  // Rugosidade de usinagem e da pintura. Não consome a sequência da cidade.
  const bytes=new Uint8Array(256*256);
  let s=568701;
  for(let i=0;i<bytes.length;i++){
   s=(Math.imul(1664525,s)+1013904223)>>>0;
   bytes[i]=139+(s>>>26)+(i%256%5<2?35:0)+((i>>8)%9<2?16:0)
  }
  const tex=new T.DataTexture(bytes,256,256,T.RedFormat);
  tex.wrapS=tex.wrapT=T.RepeatWrapping;
  tex.generateMipmaps=true;tex.magFilter=T.LinearFilter;tex.minFilter=T.LinearMipmapLinearFilter;
  tex.needsUpdate=true;return tex
 }
 function criar(pai){
  const V=(...v)=>new T.Vector3(...v),pi=Math.PI,tau=2*pi;
  const raiz=new T.Group(),volantes=[],luzes=[],cache=new Map(),partes=[];
  raiz.name='Posto frigorífico · Costa Clara';pai.add(raiz);
  const prata=0xd4dcdc,niquel=0x8c9ca6,ferro=0x425565,latão=0xe5a246,cobre=0xe8874b,
   negro=0x11181e,grafite=0x23313a,azul=0x103849,verde=0x07616a,branco=0xeaf1ea;
  const grao=granulado();
  function material(r,m){
   return new T.MeshStandardMaterial({vertexColors:true,metalness:m,roughness:r,bumpMap:grao,bumpScale:.00032})
  }
  const metal=material(.29,.57),tinta=material(.355,.22),fosco=material(.72,.09);
  const placa=new T.MeshBasicMaterial({map:rotulos()});
  const luminoso=new T.MeshBasicMaterial({vertexColors:true});
  function elemento(nome,x,y,z){
   const grupo=new T.Group();grupo.position.set(x,y,z);grupo.name=nome;raiz.add(grupo);return grupo
  }
  // Apenas uma malha por acabamento e peça móvel, inclusive nas grades e uniões.
  function conjunto(pai,nome,m){
   const a={pai,nome,m,partes:[],n:0,k:0};partes.push(a);return a
  }
  const inox=conjunto(raiz,'Aço, latão e cobre',metal),pintura=conjunto(raiz,'Esmalte',tinta),
   base=conjunto(raiz,'Isolamento e guarnições',fosco),nomes=conjunto(raiz,'Serigrafia',placa),
   guias=conjunto(raiz,'Referências de posição',luminoso);
  const forma=(k,f)=>{
   if(!cache.has(k))cache.set(k,f());
   return cache.get(k)
  };
  function por(a,g,c,x,y,z,w=1,h=1,d=1,uv){
   const o=new T.Object3D();o.position.set(x,y,z);o.scale.set(w,h,d);
   a.partes.push({o,g,cor:new T.Color(c),uv});a.n+=g.attributes.position.count;
   a.k+=g.index.count;return o
  }
  function fundir(a){
   const geo=new T.BufferGeometry(),xyz=new Float32Array(a.n*3),norm=new Float32Array(a.n*3),
    col=new Float32Array(a.n*3),uvs=new Float32Array(a.n*2),
    idx=a.n>65535?new Uint32Array(a.k):new Uint16Array(a.k);
   const p=V(),n=V(),m=new T.Matrix3();
   let inicio=0,k=0;
   for(const {o,g,cor,uv} of a.partes){
    o.updateMatrix();m.getNormalMatrix(o.matrix);
    const {position:P,normal:N,uv:U}=g.attributes;
    for(let j=0;j<P.count;j++){
     p.fromBufferAttribute(P,j).applyMatrix4(o.matrix);p.toArray(xyz,(inicio+j)*3);
     n.fromBufferAttribute(N,j).applyNormalMatrix(m);n.toArray(norm,(inicio+j)*3);
     const i=(inicio+j)*3,u=(inicio+j)*2;
     // Sombra ambiente suave em abas inferiores, aplicada à tinta e metais.
     const fator=a.m.isMeshStandardMaterial ? .87+.13*n.y : 1;
     col[i]=cor.r*fator;col[i+1]=cor.g*fator;col[i+2]=cor.b*fator;
     if(uv){
      uvs[u]=(uv[0]+1+(uv[2]-2)*U.getX(j))/1024;
      uvs[u+1]=1-(uv[1]+1+(uv[3]-2)*(1-U.getY(j)))/1024
     }else{
      uvs[u]=p.x*.84+p.z*.63;uvs[u+1]=p.y+p.z*.24
     }
    }
    for(const ix of g.index.array)idx[k++]=inicio+ix;
    inicio+=P.count
   }
   geo.setAttribute('position',new T.BufferAttribute(xyz,3));geo.setAttribute('normal',new T.BufferAttribute(norm,3));
   if(a.m.vertexColors)geo.setAttribute('color',new T.BufferAttribute(col,3));
   if(a.m.map||a.m.bumpMap)geo.setAttribute('uv',new T.BufferAttribute(uvs,2));
   geo.setIndex(new T.BufferAttribute(idx,1));geo.computeBoundingSphere();
   const malha=new T.Mesh(geo,a.m);malha.name=a.nome;malha.receiveShadow=!!a.m.isMeshStandardMaterial;
   a.pai.add(malha);a.partes.length=0
  }
  const cubo=new T.BoxGeometry(),plano=new T.PlaneGeometry();
  function etiqueta(x,y,z,w,h,ret){
   return por(nomes,plano,0xffffff,x,y,z,w,h,1,ret)
  }
  // Chanfro contínuo nas caixas estampadas; nervuras e perfis finos são prismas.
  function caixa(a,c,x,y,z,w,h,d,t=0){
   if(!t)return por(a,cubo,c,x,y,z,w,h,d);
   const g=forma('q'+[w,h,d,t],()=>{
    const ge=new T.BoxGeometry(1,1,1,3,3,3),{position:P,normal:N}=ge.attributes;
    const r=Math.min(t,Math.min(w,h,d)*.48),p=V(),n=V(),m=V(w/2-r,h/2-r,d/2-r);
    for(let j=0;j<P.count;j++){
     p.fromBufferAttribute(P,j);n.set(0,0,0);
     for(const eixo of ['x','y','z']){
      const s=Math.sign(p[eixo]);
      if(Math.abs(p[eixo])>.4)n[eixo]=s;
      p[eixo]=s*m[eixo]
     }
     n.normalize();p.addScaledVector(n,r);
     P.setXYZ(j,p.x,p.y,p.z);N.setXYZ(j,n.x,n.y,n.z)
    }
    return ge
   });
   return por(a,g,c,x,y,z)
  }
  function cilindro(a,c,x,y,z,r,h,e='y',s=24){
   const g=forma('c'+s,()=>new T.CylinderGeometry(1,1,1,s));
   const o=por(a,g,c,x,y,z,r,h,r);
   if(e==='z')o.rotation.x=pi/2;
   if(e==='x')o.rotation.z=pi/2;
   return o
  }
  function aro(a,c,x,y,z,r,t,e='z',s=36,k=6){
   const g=forma('a'+[r,t,s,k],()=>new T.TorusGeometry(r,t,k,s));
   const o=por(a,g,c,x,y,z);
   if(e==='y')o.rotation.x=pi/2;
   if(e==='x')o.rotation.y=pi/2;
   return o
  }
  function linha(a,c,p,q,r,s=10){
   const v=V(...p),d=V(...q).sub(v),b=v.addScaledVector(d,.5);
   const o=cilindro(a,c,b.x,b.y,b.z,r,d.length(),'y',s);
   o.quaternion.setFromUnitVectors(V(0,1,0),d.normalize())
  }
  function tubo(a,c,r,pts,raio=.095,s=12){
   // Curvas de retorno com trechos tangentes nas conexões.
   const ps=pts.map(v=>V(...v)),path=new T.CurvePath();
   let ini=ps[0];
   for(let j=1;j<ps.length-1;j++){
    const p=ps[j],v=ps[j-1].clone().sub(p),w=ps[j+1].clone().sub(p);
    const b=Math.min(raio,v.length()*.47,w.length()*.47);
    const de=p.clone().addScaledVector(v.normalize(),b),ate=p.clone().addScaledVector(w.normalize(),b);
    path.add(new T.LineCurve3(ini,de));path.add(new T.QuadraticBezierCurve3(de,p,ate));ini=ate
   }
   path.add(new T.LineCurve3(ini,ps[ps.length-1]));
   por(a,new T.TubeGeometry(path,Math.max(16,Math.ceil(path.getLength()*19)),r,s,false),c,0,0,0)
  }
  function porca(x,y,z,r=.017){
   cilindro(base,negro,x,y,z+.002,r*1.26,.006,'z',10);
   cilindro(inox,prata,x,y,z+.008,r,.009,'z',6);
   cilindro(base,ferro,x,y,z+.013,r*.43,.002,'z',6)
  }
  function placaComRebite(x,y,z,l,h,ret){
   caixa(inox,niquel,x,y,z-.023,l,h,.046,.012);
   caixa(base,negro,x,y,z-.001,l-.014,h-.014,.012,.005);
   etiqueta(x,y,z+.006,l-.077,h-.019,ret);
   for(const s of [-1,1])porca(x+s*(l/2-.024),y,z+.004,.01)
  }

  // Chassi de perfis pintados, sapatas antivibração e grelhas inferiores de retorno.
  for(const x of [-2.14,0,2.14])for(const z of [-1.14,.214]){
   cilindro(base,negro,x,.035,z,.128,.07);
   cilindro(inox,niquel,x,.084,z,.114,.028);
   cilindro(inox,ferro,x,.128,z,.061,.07,'y',6)
  }
  for(const x of [-2.22,-.67,.67,2.22])caixa(pintura,azul,x,.225,-.49,.12,.184,1.71,.013);
  for(const z of [-1.275,.307])caixa(pintura,verde,0,.219,z,4.646,.175,.132,.011);
  caixa(base,negro,0,.314,-.488,4.59,.071,1.67);
  caixa(inox,niquel,0,.357,-.488,4.64,.023,1.7);
  caixa(pintura,azul,0,.993,.179,4.16,1.256,.42,.035);
  for(const x of [-2.01,-.659,.659,2.01]){
    caixa(pintura,grafite,x,.979,.407,.072,1.248,.036,.009);
    caixa(inox,niquel,x-.021,.982,.428,.008,1.207,.008);
    for(const y of [.405,.592,1.365,1.568])porca(x,y,.427,.014)
  }
  for(let j=0;j<3;j++){
   const x=(j-1)*1.32;
   caixa(base,negro,x,.49,.396,1.132,.207,.027,.012);
   for(let h=0;h<7;h++)caixa(inox,h?ferro:niquel,x,.416+.026*h,.408,1.087,.006,.028).rotation.x=.479;
   for(const s of [-1,1])caixa(pintura,grafite,x+.315*s,.493,.428,.014,.194,.015);
   etiqueta(x,.22,.376,.526,.157,[340*j,831,340,188]);
  }
  for(const s of [-1,1]){
   const x=s*2.179;
   etiqueta(x,.217,.376,.263,.094,[634,714,371,97]);

   tubo(inox,niquel,.047,[[x-s*.132,1.497,.012],[x,1.497,.012],[x,.646,.012],[x-s*.132,.646,.012]],.071);
   for(const y of [.805,1.34])cilindro(inox,ferro,x,y,.012,.057,.039);

   caixa(inox,ferro,x,.654,-.619,.152,.579,1.256,.014);
   caixa(inox,niquel,x,.953,-.61,.18,.035,1.291)
  }
  // Os três mecanismos de comando são independentes. Um indicador branco encaixa
  // no raio de cima. A referência zero é o eixo +Y e o giro positivo é anti-horário.
  function comando(j){
   const x=(j-1)*1.32,y=1.03,z=.72,cor=esmaltes[j];
   const v=elemento(titulos[j],x,y,z);volantes.push(v);
   const roda=conjunto(v,'Volante esmaltado',tinta),cubos=conjunto(v,'Cubo e pino',metal),
    indice=conjunto(v,'Indicador',luminoso);
   const led=new T.MeshBasicMaterial({color:sinais[j]});
   const luz=conjunto(raiz,'Sinal · '+titulos[j],led);
   luzes.push(led);
   caixa(pintura,0x293e48,x,1.084,.405,1.222,.948,.038,.013);
   for(const s of [-1,1]){
    const u=x+.495*s;
    for(const y of [.675,1.326])porca(x+.556*s,y,.424,.016);
    // Guias laterais, embutidas na chapa de proteção.
    caixa(base,negro,u,1.017,.427,.104,.557,.034,.015);
    caixa(inox,ferro,u,1.017,.444,.082,.528,.009);
    for(let k=0;k<7;k++){
     caixa(base,negro,u,.81+.07*k,.451,.068,.042,.008,.003);
     caixa(inox,niquel,u,.826+.07*k,.46,.066,.006,.027).rotation.x=.27
    }
   }
   caixa(pintura,azul,x,1.492,.461,1.123,.192,.097,.018);
   placaComRebite(x,1.492,.537,1.09,.174,[0,160*j,1024,152]);
   caixa(luz,branco,x,1.395,.52,.665,.008,.027);
   cilindro(base,negro,x,y,.446,.368,.056,'z',64);
   cilindro(inox,niquel,x,y,.49,.355,.046,'z',64);
   cilindro(base,grafite,x,y,.518,.337,.02,'z',64);
   cilindro(base,negro,x,y,.532,.315,.021,'z',64);
   aro(inox,ferro,x,y,.515,.346,.012,'z',64);
   aro(luz,branco,x,y,.533,.327,.007,'z',64);
   for(let k=0;k<8;k++){
    const a=k*tau/8,u=Math.sin(a),b=Math.cos(a);
    cilindro(inox,niquel,x+.245*u,y+.245*b,.547,.021,.015,'z',6);
    cilindro(inox,ferro,x+.245*u,y+.245*b,.555,.01,.006,'z',6);
    caixa(inox,ferro,x+.189*u,y+.189*b,.547,.045,.089,.023).rotation.z=-a
   }
   for(const [r,b,d,c] of [[.154,.562,.048,niquel],[.133,.593,.016,ferro],[.105,.612,.027,latão],[.059,.651,.062,prata]]){
    cilindro(inox,c,x,y,b,r,d,'z',32)
   }
   aro(inox,prata,x,y,.584,.144,.0045);
   // Aro do volante com reentrâncias para os dedos na borda interna.
   const g=forma('jante',()=>{
    const anel=new T.TorusGeometry(.255,.035,12,108);
    const a=anel.attributes.position;
    for(let k=0;k<a.count;k++){
     const u=a.getX(k),w=a.getY(k),r=Math.hypot(u,w);
     const ganho=.009*Math.max(0,(.255-r)/.035)*(1+Math.cos(18*Math.atan2(w,u)));
     a.setXYZ(k,u*(1-ganho/r),w*(1-ganho/r),a.getZ(k))
    }
    anel.computeVertexNormals();return anel
   });
   por(roda,g,cor,0,0,0);
   for(let k=0;k<5;k++){
    const a=k*tau/5,u=Math.sin(a),b=Math.cos(a);
    const braco=caixa(roda,cor,.142*u,.142*b,-.015,.054,.207,.034,.012);
    braco.rotation.order='ZXY';braco.rotation.z=-a;braco.rotation.x=.143;
    const friso=caixa(roda,k?cor:branco,.146*u,.146*b,.004,.024,.149,.012,.005);
    friso.rotation.order='ZXY';friso.rotation.z=-a;friso.rotation.x=.143
   }
   cilindro(roda,cor,0,0,-.015,.091,.08,'z',36);
   aro(roda,cor,0,0,.019,.083,.009);
   cilindro(cubos,negro,0,0,.026,.069,.01,'z',40);
   cilindro(cubos,prata,0,0,.036,.058,.012,'z',32);
   cilindro(cubos,niquel,0,0,.056,.039,.029,'z',6);
   cilindro(cubos,ferro,0,0,.072,.019,.006,'z',6);
   cilindro(cubos,grafite,0,.254,.024,.047,.031,'z');
   cilindro(cubos,prata,0,.254,.049,.04,.025,'z');
   cilindro(indice,0xfff9dd,0,.254,.066,.032,.014,'z');
   caixa(indice,0xfff6ca,0,.159,.024,.021,.126,.008,.003);
   // Fenda no pino de referência.
   caixa(cubos,negro,0,.254,.074,.011,.035,.004)
  }
  for(let j=0;j<3;j++)comando(j);

  // Estrados das máquinas, com as tubulações passando por trás do quadro de comandos.
  for(const x of [-1.966,-.963,-.52,.52,.985,1.94]){
   for(const z of [-1.12,-.253]){
    caixa(pintura,grafite,x,.858,z,.062,1.012,.062);
    caixa(inox,ferro,x,.405,z,.115,.074,.115)
   }
   caixa(inox,ferro,x,1.318,-.69,.109,.085,1.015)
  }
  caixa(inox,niquel,-1.497,1.381,-.68,1.32,.059,1.061);
  caixa(inox,niquel,0,1.381,-.68,1.264,.059,1.062);
  for(const s of [-1,1]){
   caixa(base,negro,s*.496,1.423,-.54,.077,.058,.44);
   caixa(base,negro,-1.497+s*.495,1.412,-.54,.077,.052,.44)
  }
  caixa(inox,niquel,1.435,1.381,-.68,1.365,.059,1.061);
  // Condensador ventilado à esquerda. A grade fixa e o rotor têm profundidades distintas.
  const fx=-1.495,fy=1.965;
  const helice=elemento('Ventilador do condensador',fx,fy,-.153);
  const pas=conjunto(helice,'Rotor axial',tinta);
  function condensador(){
   caixa(pintura,branco,fx,fy-.029,-.701,1.234,1.035,.91,.034);
   caixa(inox,ferro,fx,fy,-.231,1.154,.975,.047,.019);
   caixa(base,negro,fx,fy,-.199,1.081,.914,.034);
   for(let i=-21;i<=21;i++)caixa(inox,ferro,fx+i*.024,fy,-.181,.008,.865,.011);
   for(const s of [-1,1]){
    const x=fx+s*.576;
    caixa(pintura,branco,x,fy,-.134,.099,1,.22,.018);
    caixa(inox,prata,x,fy,-.021,.066,.963,.009);
    caixa(pintura,branco,fx,fy+s*.463,-.124,1.182,.072,.247,.009);
    for(const t of [-1,1])porca(x,fy+t*.455,.004,.014);
    for(let k=0;k<12;k++)caixa(base,ferro,fx+s*.617,fy,-1.02+k*.059,.012,.739,.024)
   }
   for(const [r,t,z,c] of [[.446,.028,-.102,grafite],[.431,.012,-.051,prata],[.426,.013,-.032,ferro]]){
    aro(inox,c,fx,fy,z,r,t,'z',52)
   }
   // Pás em arco, torcidas da raiz à ponta; corpo de revolução estampado.
   const lamina=(()=>{
    const p=[],k=[],g=new T.BufferGeometry();
    for(let face=0;face<=1;face++){
     const b=p.length/3;
     for(let i=0;i<=8;i++)for(let j=0;j<=4;j++){
      const t=i/8,u=j/4-.5,a=t*t*.592+u*(.938-.238*t),r=.094+.321*t-.028*u*u;
      p.push(Math.sin(a)*r,Math.cos(a)*r,.009*face+u*(.038-.016*t)+.037*u*u);
      const l=b+5*i+j;
      if(i<8&&j<4){
       if(face)k.push(l,l+1,l+6,l,l+6,l+5);
       else k.push(l,l+6,l+1,l,l+5,l+6)
      }
     }
    }
    g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.setIndex(k);g.computeVertexNormals();return g
   })();
   for(let j=0;j<7;j++)por(pas,lamina,0x8ea6b1,0,0,0).rotation.z=j*tau/7;
   cilindro(pas,ferro,0,0,.019,.127,.091,'z',32);
   cilindro(pas,verde,0,0,.069,.116,.018,'z',32);
   for(let k=0;k<10;k++)aro(inox,niquel,fx,fy,-.026,.102+k*.034,.0053,'z',52,5);
   for(let k=0;k<10;k++){
    const a=tau*k/10,b=Math.sin(a),d=Math.cos(a);
    linha(inox,ferro,[fx+.088*b,fy+.088*d,-.011],[fx+.414*b,fy+.414*d,-.011],.007,6)
   }
   cilindro(inox,prata,fx,fy,-.02,.106,.035,'z',32);
   cilindro(pintura,azul,fx,fy,.003,.092,.022,'z',32);
   aro(inox,niquel,fx,fy,.015,.074,.006);
   for(let k=0;k<6;k++){
    const a=k*tau/6;
    caixa(guias,0x8cf1da,fx+.031*Math.sin(a),fy+.031*Math.cos(a),.016,.009,.063,.004).rotation.z=-a
   }
   etiqueta(fx,fy+.46,.002,.388,.061,[0,713,618,101]);
   caixa(pintura,branco,fx+.42,fy+.354,-.099,.247,.143,.15,.009);
   etiqueta(fx+.423,fy+.354,-.022,.177,.099,[640,484,380,208])
  }
  condensador();

  // Evaporador de aletas com curvas de retorno aparentes.
  function evaporador(){
   caixa(pintura,0x9bcecf,0,1.937,-.713,1.208,1.005,.825,.025);
   caixa(base,azul,0,1.972,-.286,1.121,.725,.045);
   for(let j=-21;j<=21;j++){
    const x=j*.0244;
    caixa(inox,j%4?niquel:prata,x,1.969,-.216,.006,.714,.105)
   }
   for(let j=0;j<7;j++){
    const y=1.659+.104*j,s=j%2?-1:1;
    cilindro(inox,cobre,0,y,-.157,.0245,1.156,'x',16);
    for(const b of [-1,1]){
     cilindro(inox,latão,.542*b,y,-.157,.032,.044,'x',12)
    }
    if(j<6){
     const g=forma('volta',()=>new T.TorusGeometry(.052,.0245,10,18,pi));
     por(inox,g,cobre,s*.578,y+.052,-.157).rotation.z=-s*pi/2
    }
   }
   for(const s of [-1,1]){
    caixa(inox,prata,s*.689,1.957,-.331,.044,.873,.553,.01);
    caixa(pintura,verde,s*.691,1.957,-.054,.046,.843,.032);
    caixa(inox,prata,0,1.969+s*.419,-.232,1.399,.088,.344,.014);
    caixa(pintura,azul,0,1.969+s*.42,-.052,1.322,.068,.028);
    for(const b of [-1,1])porca(s*.638,1.969+b*.42,-.037,.014);
    caixa(inox,prata,s*.375,1.971,-.11,.037,.806,.041);
    for(const b of [-1,1])porca(s*.375,1.969+b*.376,-.083,.012)
   }
   caixa(guias,0x8be8eb,0,2.36,-.036,.594,.007,.014)
  }
  evaporador();

  // Compressor hermético de eixo vertical com coxins, casco e costura de solda.
  const cx=1.37,cz=-.536;
  function compressor(){
   const carcaça=0x164150;
   for(const s of [-1,1]){
    for(const q of [-1,1]){
     cilindro(base,negro,cx+.268*s,1.443,cz+.251*q,.071,.072,'y',16);
     cilindro(inox,niquel,cx+.268*s,1.481,cz+.251*q,.064,.026,'y',16);
     cilindro(inox,prata,cx+.268*s,1.533,cz+.251*q,.036,.05,'y',6)
    }
    caixa(pintura,carcaça,cx,1.501,cz+s*.251,.684,.045,.122,.02)
   }
   const perfil=[[0,1.498],[.238,1.498],[.28,1.507],[.308,1.525],[.328,1.552],[.345,1.61],
    [.345,2.03],[.35,2.036],[.35,2.057],[.343,2.064],[.342,2.148],[.334,2.19],
    [.303,2.245],[.266,2.268],[.188,2.288],[.092,2.301],[0,2.302]];
   por(pintura,new T.LatheGeometry(perfil.map(p=>new T.Vector2(...p)),52),carcaça,cx,0,cz);
   aro(inox,ferro,cx,2.047,cz,.351,.009,'y',52);
   aro(inox,niquel,cx,1.601,cz,.345,.009,'y',48);
   for(let k=0;k<16;k++){
    const a=k*tau/16;
    if(Math.cos(a)>.85)continue;
    caixa(pintura,verde,cx+.35*Math.sin(a),1.831,cz+.35*Math.cos(a),.016,.346,.028).rotation.y=a
   }
   caixa(pintura,azul,cx,1.86,-.192,.414,.169,.105,.022);
   etiqueta(cx,1.86,-.137,.394,.146,[0,481,620,224]);
   for(const s of [-1,1]){
    caixa(inox,niquel,cx+s*.201,1.86,-.153,.011,.132,.038);
    porca(cx+s*.184,1.919,-.135,.009);
    cilindro(inox,latão,cx+s*.13,2.311,cz,.058,.056,'y',6);
    cilindro(inox,cobre,cx+s*.13,2.342,cz,.05,.019,'y',18)
   }
   // Caixa de terminais com prensa-cabo e chicote na face externa.
   caixa(base,grafite,1.747,1.824,cz,.166,.277,.267,.029);
   caixa(base,negro,1.762,1.824,cz+.116,.125,.23,.039);
   for(let i=0;i<4;i++)caixa(inox,ferro,1.762,1.798+i*.024,cz+.137,.095,.008,.007);
   cilindro(inox,niquel,1.777,1.681,cz,.039,.065,'y',6);
   tubo(base,negro,.021,[[1.777,1.672,cz],[1.777,1.554,cz],[1.944,1.554,cz],[1.944,.706,cz],[1.944,.706,0]],.052);
   // Visor de óleo sem indicação numérica.
   cilindro(inox,latão,cx,1.669,-.183,.049,.044,'z',18);
   cilindro(base,negro,cx,1.669,-.16,.037,.011,'z',20);
   cilindro(inox,0xdc8637,cx,1.669,-.152,.03,.009,'z',20)
  }
  compressor();

  // Descarga de cobre. A linha segue pelo fundo até o condensador.
  tubo(inox,cobre,.031,[[1.5,2.318,cz],[1.5,2.435,cz],[1.994,2.435,cz],[1.994,2.435,-1.26],
   [-1.54,2.435,-1.26],[-1.54,2.14,-1.26],[-1.54,2.14,-1.09]]);
  for(const x of [-1.215,-.565,.57,1.11,1.61]){
   cilindro(inox,latão,x,2.435,-1.26,.037,.054,'x',16);
   if(x<1){
    cilindro(inox,niquel,x,2.435,-1.26,.041,.026,'x',16);
    caixa(inox,ferro,x,2.369,-1.167,.025,.068,.195)
   }
  }
  for(const z of [-.63,-1.101])cilindro(inox,latão,1.994,2.435,z,.038,.048,'z',16);
  // Saída do condensador e filtro secador. A válvula de expansão real fica no
  // intervalo entre as caixas, ligada à alimentação do evaporador.
  tubo(inox,cobre,.026,[[-2.054,2.194,-.44],[-2.256,2.194,-.44],[-2.256,1.196,-.44],
   [-.792,1.196,-.44],[-.792,1.196,-.157],[-.792,1.659,-.157],[-.573,1.659,-.157]],.055);
  cilindro(pintura,0x386e85,-2.256,1.892,-.44,.094,.372);
  for(const s of [-1,1]){
   cilindro(inox,latão,-2.256,1.892+.184*s,-.44,.079,.035);
   cilindro(inox,latão,-2.256,1.892+.215*s,-.44,.048,.038,'y',6);
   cilindro(inox,niquel,-2.256,1.892+.116*s,-.44,.097,.023);
   caixa(inox,ferro,-2.154,1.892+.116*s,-.44,.168,.024,.078)
  }
  cilindro(inox,latão,-.792,1.667,-.157,.056,.172,'y',6);
  cilindro(inox,latão,-.792,1.667,-.122,.047,.131,'z',6);
  cilindro(inox,niquel,-.792,1.769,-.157,.071,.055);
  cilindro(inox,latão,-.792,1.802,-.157,.056,.027);
  cilindro(inox,latão,-.792,1.55,-.157,.041,.081,'y',6);
  // Retorno com isolamento térmico, terminais de latão e braçadeiras.
  tubo(base,0x1d2530,.051,[[.563,2.283,-.157],[.878,2.283,-.157],[.878,2.283,cz],
   [.878,2.43,cz],[1.24,2.43,cz],[1.24,2.316,cz]],.067,16);
  for(const z of [-.271,-.404]){
   cilindro(inox,niquel,.878,2.283,z,.056,.034,'z',20);
   aro(inox,prata,.878,2.283,z,.055,.003,'z',20,5)
  }
  cilindro(inox,latão,.741,2.283,-.157,.057,.058,'x',6);
  cilindro(inox,niquel,1.065,2.43,cz,.055,.04,'x',18);

  for(const a of partes)fundir(a);
  partes.length=0;cache.clear();
  let velocidade=0;
  function atualizar(dt,angulos,ativo,ligado){
   for(let j=0;j<3;j++){
    volantes[j].rotation.z=angulos[j];
    luzes[j].color.setHex(sinais[j]).multiplyScalar(j===ativo?1:.054)
   }
   velocidade+=((ligado?5.75:0)-velocidade)*(1-Math.exp(-dt*(ligado?2.2:1.36)));
   helice.rotation.z=(helice.rotation.z-velocidade*dt)%tau
  }
  atualizar(0,[0,0,0],-1,false);
  return {raiz,atualizar,volantes}
 }
 return {criar}
})();
