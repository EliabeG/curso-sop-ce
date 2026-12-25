'use strict';
// Ruas internas de Costa Clara. O perfil das bocas de rua é o mesmo usado
// por abrir() em vias56.js. A faixa de 4 m entre a avenida e a quadra já
// tem malha própria ali. Da tangência em diante, a pista acompanha as casas.
const passagens56=(()=>{
 const {abs,sqrt,PI,sin,cos,min,max,hypot}=Math;
 const {acessos,passagens,curva,global,local}=malha56;
 const alta=.159,flanco=1.5,lados=[-1,1];
 const suave=t=>(t=max(0,min(1,t)),t*t*(3-2*t));
 let montado=null;
 function piso(x,z){
  for(const a of acessos){
   const d=a.s*((a.eixo?z:x)-a.rua)-10;
   if(d<0||d>(a.id[0]==='c'?7:4))continue;
   const u=abs((a.eixo?x:z)-a.v);
   const boca=d<flanco?flanco-sqrt(max(0,d*(2*flanco-d))):0;
   if(u<=a.largura*.5+boca+1e-6)return alta*suave(d*.25)
  }
  for(const p of passagens){
   if(abs(x-p.x)>36||abs(z-p.z)>36)continue;
   const h=local(p,x,z);
   if(abs(h.z)<=36&&abs(h.x-curva(p,h.z))<=p.raio+1e-6)return alta
  }
  return null
 }
 function montar(){
  if(montado)return montado;
  const raiz=group(),lotes=[],cor=new T.Color();
  raiz.name='Costa Clara · ruas de bairro';
  let gerador=83717,setor;
  const sorte=()=>((gerador=(Math.imul(1664525,gerador)+1013904223)>>>0)/4294967296);
  const pbr=typeof materiais56!=='undefined';
  // Um lote por material, independente do número de trechos. Cada setor
  // reúne uma rua ou soleira comercial e uma faixa de distância.
  function lote(nome,mat,atlas=false){
   const l={nome,mat,atlas,pos:[],tons:[],uv:[],ind:[],perfil:[],partes:new Map()};
   lotes.push(l);
   return (a,b,c,d,tom,indice=0,uv=null,alcance=0,livre=false)=>{
    const n=l.pos.length/3;
    const k=setor*4+alcance;
    if(!l.partes.has(k))l.partes.set(k,{alcance,ix:[]});
    const {ix}=l.partes.get(k);
    cor.setHex(tom);
    for(const p of [a,b,c,d]){
     l.pos.push(p[0],p[1],p[2]);l.tons.push(cor.r,cor.g,cor.b);
     if(mat.userData.piso58)l.perfil.push(p[3],p[4],p[5]);
     if(atlas)l.ind.push(indice);
     if(!uv)l.uv.push(p[0]/5,-p[2]/5)
    }
    if(uv)l.uv.push(...uv);
    if(livre||(c[2]-a[2])*(d[0]-b[0])-(c[0]-a[0])*(d[2]-b[2])>=0)
     ix.push(n,n+1,n+2,n,n+2,n+3);
    else ix.push(n,n+2,n+1,n,n+3,n+2)
   }
  }
  function fechar(){
   const blocos=[],caixa=new T.Box3(),ponto=V();
   for(const l of lotes){
    const g=new T.BufferGeometry();
    const Index=l.pos.length/3>=65535?Uint32Array:Uint16Array;
    if(!l.pos.length)continue;
    g.setAttribute('position',new T.Float32BufferAttribute(l.pos,3));
    g.setAttribute('color',new T.Float32BufferAttribute(l.tons,3));
    g.setAttribute('uv',new T.Float32BufferAttribute(l.uv,2));
    if(l.perfil.length)g.setAttribute('perfil58',new T.Float32BufferAttribute(l.perfil,3));
    if(l.atlas)g.setAttribute('indice56',new T.Float32BufferAttribute(l.ind,1));
    const partes=Array.from(l.partes.values());
    const ix=new Index(partes.reduce((n,b)=>n+b.ix.length,0));
    let inicio=0;
    for(const b of partes){
     caixa.makeEmpty();b.ix=new Index(b.ix);
     for(const i of b.ix)caixa.expandByPoint(ponto.fromArray(l.pos,3*i));
     b.esfera=caixa.getBoundingSphere(new T.Sphere());
     ix.set(b.ix,inicio);inicio+=b.ix.length
    }
    g.setIndex(new T.BufferAttribute(ix,1).setUsage(T.DynamicDrawUsage));
    g.computeVertexNormals();g.computeBoundingSphere();
    const m=mesh(g,l.mat,0,0,0,raiz,false);m.name='Bairros 56 · '+l.nome;
    blocos.push({g,m,ix,partes})
   }
   lotes.length=0;
   const antigo=scene.onBeforeRender,volume=new T.Frustum(),matriz=new T.Matrix4();
   const normal=[296,119,76],leve=[153,62,34];
   scene.onBeforeRender=function(gl,cena,cam,...args){
    antigo.call(this,gl,cena,cam,...args);
    volume.setFromProjectionMatrix(matriz.multiplyMatrices(cam.projectionMatrix,cam.matrixWorldInverse));
    const cortes=eco?leve:normal;
    for(const {g,m,ix,partes} of blocos){
     let mudou=false,n=0;
     for(const b of partes){
      const visivel=volume.intersectsSphere(b.esfera)&&b.esfera.distanceToPoint(cam.position)<cortes[b.alcance];
      if(visivel!==b.visivel){mudou=true;b.visivel=visivel}
      if(visivel){
       if(mudou)ix.set(b.ix,n);
       n+=b.ix.length
      }
     }
     if(mudou){
      m.visible=n>0;g.setDrawRange(0,n);
      if(n){g.index.clearUpdateRanges();g.index.addUpdateRange(0,n);g.index.needsUpdate=true}
     }
    }
   }
  }
  const asfalto=pbr?new T.MeshStandardMaterial({...materiais56.repetir('asfalto'),vertexColors:true,
   normalScale:new T.Vector2(.42,.42),roughness:1,aoMapIntensity:.48}):matte(0x665e59,{vertexColors:true});
  const pedra=pbr?materiais56.padrao({side:T.DoubleSide,normalScale:new T.Vector2(.45,.45)}):
   matte(0xbba998,{vertexColors:true,side:T.DoubleSide});
  // Espinha de peixe em peças de 22 × 11 cm. As duas orientações se
  // alternam a cada quarta diagonal. As bordas se repetem sem emenda.
  function blocos(relevo){
   const cenario=gerador;
   const mapa=texture(512,512,(c,w,h)=>{
    c.fillStyle=relevo?'#393939':'#5d5952';c.fillRect(0,0,w,h);
    for(let y=-1;y<16;y++)for(let x=-1;x<16;x++){
     const f=(x-y+16)%4;
     if(f!==0&&f!==3)continue;
     const a=x*32+1.44,b=y*32+1.44,l=f?29.12:61.12,p=f?61.12:29.12;
     const t=169+Math.round(21*sin((x+16)%16*27.43+(y+16)%16*31.812));
     c.fillStyle=relevo?'#e3e3e3':'rgb('+t+','+(t-5)+','+(t-12)+')';
     c.fillRect(a,b,l,p);
     c.fillStyle=relevo?'#aaa':'#fdf3db66';c.fillRect(a,b,l,1.4);c.fillRect(a,b,1.4,p);
     c.fillStyle=relevo?'#999':'#392c303c';c.fillRect(a,b+p-1.62,l,1.62);c.fillRect(a+l-1.62,b,1.62,p);
    }
    const imagem=c.getImageData(0,0,w,h),d=imagem.data;
    for(let i=0;i<d.length;i+=4){
     const t=(sorte()-.5)*(relevo?19:42);
     d[i]+=t;d[i+1]+=t;d[i+2]+=t
    }
    c.putImageData(imagem,0,0)
   });
   gerador=cenario;
   if(relevo)mapa.colorSpace=T.NoColorSpace;
   return mapa
  }
  const paver=new T.MeshStandardMaterial({map:blocos(false),bumpMap:blocos(true),
   bumpScale:.0034,roughness:.961,vertexColors:true});
  // Cantaria da Travessa do Cajueiro. A altura usa a mesma divisão de pedras
  // da cor. As fiadas desencontradas atravessam a borda da amostra.
  function paralelepipedos(relevo){
   const antes=gerador;gerador=127791;
   const mapa=texture(512,512,(c,w,h)=>{
    c.fillStyle=relevo?'#282828':'#494239';c.fillRect(0,0,w,h);
    for(let y=0;y<16;y++){
     const n=8+(y%3),l=512/n;
     const juntas=Array.from({length:n},()=>sorte()*11-5);
     for(let i=0;i<n;i++){
      const x=l*(i+(y%2)*.5)+juntas[i],d=l+juntas[(i+1)%n]-juntas[i]-3;
      const a=32*y+1+2*sorte(),b=a+26+2*sorte(),r=2+6*sorte();
      const tom=88+Math.round(66*sorte()),frio=Math.round(16*sorte());
      for(const t of [x+1.5,x-510.5,x+513.5]){
       if(t>w||t+d<0)continue;
       c.beginPath();c.moveTo(t+r,a);c.lineTo(t+d-3,a+.5);
       c.quadraticCurveTo(t+d,a+.8,t+d,a+7);
       c.lineTo(t+d-.5,b-r);c.quadraticCurveTo(t+d,b+.2,t+d-r,b);
       c.lineTo(t+4,b-.5);c.lineTo(t+.8,b-5);c.lineTo(t,a+r);c.closePath();
       c.fillStyle=relevo?'#dddddd':'rgb('+tom+','+(tom-5)+','+(tom-14+frio)+')';c.fill();
       c.strokeStyle=relevo?'#868686':'#b1ad976c';c.lineWidth=2.24;c.stroke();
       c.beginPath();c.moveTo(t+3,a+6);c.lineTo(t+r+1,a+2);c.lineTo(t+d-4,a+2.5);
       c.strokeStyle=relevo?'#fcfcfc':'#f7e5c763';c.lineWidth=1.26;c.stroke()
      }
     }
    }
    const imagem=c.getImageData(0,0,w,h),dados=imagem.data;
    for(let i=0;i<dados.length;i+=4){
     const k=(sorte()-.5)*(relevo?27:48);
     dados[i]+=k;dados[i+1]+=k;dados[i+2]+=k
    }
    c.putImageData(imagem,0,0)
   });
   gerador=antes;if(relevo)mapa.colorSpace=T.NoColorSpace;
   return mapa
  }
  const granito=new T.MeshStandardMaterial({map:paralelepipedos(false),bumpMap:paralelepipedos(true),
   bumpScale:.0062,roughness:.907,vertexColors:true,polygonOffset:true,polygonOffsetUnits:-.3});
  for(const mat of [asfalto,paver,granito,pedra]){
   mat.userData.piso58=true;
   viasOrla.superficie(mat,mat===pedra?'passeio interno':'travessa')
  }
  const pista=lote('asfalto',asfalto);
  const calcar=lote('blocos de concreto',paver);
  const assentar=lote('blocos de concreto e cantaria',granito);
  const pisoPbr=lote('passeios, guias e calçamento',pedra,true);
  const acabamento=lote('sinalização e drenagem',matte(0xffffff,{vertexColors:true,side:T.DoubleSide}));
  const paineis=texture(1024,512,c=>{
   for(const [i,q] of passagens.entries()){
    const y=96*i;
    c.fillStyle='#082338';c.fillRect(0,y,697,92);
    c.lineWidth=4;c.strokeStyle='#e6eeee';c.strokeRect(6,y+5,685,81);
    c.fillStyle=i%2?'#12857e':'#b47137';c.fillRect(15,y+13,34,65);
    c.fillStyle='#fffbe9';c.font='bold 52px Arial';c.textBaseline='middle';
    c.textAlign='center';c.fillText(q.nome,364,y+48,585)
   }
   for(const [r,tom] of [[121,'#f7f2e9'],[115,'#a03127'],[106,'#fff7e6'],[100,'#b73122']]){
    c.beginPath();
    for(let i=0;i<8;i++){
     const a=PI*(i+.5)/4;
     c.lineTo(893+cos(a)*r,127+sin(a)*r)
    }
    c.closePath();c.fillStyle=tom;c.fill()
   }
   c.fillStyle='#fffce7';c.font='bold 61px Arial';c.fillText('PARE',893,132,169);
   c.font='bold 144px Arial';c.fillText('PARE',893,336,237);
   // Falhas pequenas na impressão da faixa horizontal.
   for(let i=0;i<281;i++)c.clearRect(773+240*sorte(),261+141*sorte(),1+sorte()*5,1+sorte()*3)
  });
  const placas=lote('placas de rua',flat(0xffffff,{map:paineis,vertexColors:true,alphaTest:.46}));
  // Um único lote para folhas acumuladas na sarjeta, tampa e pequenos
  // emendos do pavimento. Fica restrito à vista de aproximação.
  const miudezas=texture(512,512,c=>{
   const antes=gerador;gerador=984533;
   for(const [r,tom] of [[121,'#41372f'],[113,'#7b796e'],[107,'#222126'],[99,'#57524e']]){
    c.beginPath();c.arc(128,128,r,0,2*PI);c.fillStyle=tom;c.fill()
   }
   c.save();c.clip();c.translate(128,128);c.rotate(.49);
   for(let x=-96;x<=96;x+=16)for(let y=-96;y<=96;y+=16){
    c.fillStyle='#38332e';c.fillRect(x+2,y+2,12,12);
    c.fillStyle='#7c7364';c.fillRect(x,y,11,11)
   }
   c.restore();
   for(const x of [58,198]){c.fillStyle='#251e1a';c.fillRect(x-7,115,14,26)}
   c.fillStyle='#494748';c.beginPath();c.moveTo(297,19);
   c.lineTo(485,24);c.lineTo(479,231);c.lineTo(274,228);c.lineTo(278,71);c.lineTo(297,67);c.closePath();c.fill();
   c.strokeStyle='#29272a';c.lineWidth=5;c.stroke();
   for(let j=0;j<2;j++)for(let i=0;i<22;i++){
    const x=128+256*j+(sorte()-.5)*145,y=384+(sorte()-.5)*176;
    c.save();c.translate(x,y);c.rotate(sorte()*6.28);c.scale(.5+.92*sorte(),.69+.66*sorte());
    c.beginPath();c.moveTo(0,17);c.bezierCurveTo(-9,1,-11,-8,0,-19);
    c.bezierCurveTo(8,-5,12,4,0,17);c.fillStyle=['#ad7a39','#967438','#bc9249','#818232','#605335'][i%5];c.fill();
    c.strokeStyle='#654632';c.lineWidth=1.7;c.beginPath();c.moveTo(0,-16);c.lineTo(1,20);c.stroke();c.restore()
   }
   const im=c.getImageData(0,0,512,512);
   for(let i=0;i<im.data.length;i+=4){
    const k=(sorte()-.5)*42;
    im.data[i]+=k;im.data[i+1]+=k;im.data[i+2]+=k
   }
   c.putImageData(im,0,0);gerador=antes
  });
  const marcas=lote('detalhes do calçamento',matte(0xffffff,{map:miudezas,vertexColors:true,alphaTest:.42}));
  const amostra=(x,y,w,h)=>uv(x/1024,1-(y+h)/512,w/1024,h/512);
  // A separação de 9 mm do piso-base mantém a passagem nivelada à rampa.
  for(const m of [asfalto,paver,pedra]){m.polygonOffset=true;m.polygonOffsetUnits=-.3}
  const branco=0xf8f1df,ferro=0x5b615f,miolo=0x333937;
  const uv=(u,v,w,d)=>[u,v,u+w,v,u+w,v+d,u,v+d];
  function fita(fn,p,u0,u1,v0,v1,h0,h1,tom,ind=0,textura=null,nivel=0){
   fn(p(u0,v0,h0),p(u1,v0,h1),p(u1,v1,h1),p(u0,v1,h0),tom,ind,textura,nivel)
  }
  function tinta(p,u,v,w,d,h,tom,nivel=1){
   fita(acabamento,p,u-w/2,u+w/2,v-d/2,v+d/2,h,h,tom,0,null,nivel)
  }
  function perfil(p,l,a,b,v0,v1,h0,h1,tom,ind=1,nivel=0){
   const t=pbr?materiais56.metros[ind]:2;
   fita(pisoPbr,p,l*a,l*b,v0,v1,h0,h1,tom,ind,uv(a/t,v0/t,hypot(b-a,h1-h0)/t,(v1-v0)/t),nivel)
  }
  function grelha(p,u,v){
   tinta(p,u,v,.357,.827,.168,ferro,2);
   for(let i=-4;i<=4;i++)tinta(p,u,v+.087*i,.301,.047,.171,miolo,2)
  }
  function sinalizar(p,r,i,s){
   const u=-s*(r+.54),v=s*33.248;
   function haste(rad,y,topo,tom,n){
    const ponto=(a,h)=>p(u+cos(a)*rad,v+sin(a)*rad,h);
    for(let j=0;j<n;j++){
     const a=PI*2*j/n,b=PI*2*(j+1)/n;
     acabamento(ponto(a,y),ponto(b,y),ponto(b,topo),ponto(a,topo),tom,0,null,1,true)
    }
   }
   function painel(lado,y,w,h,img){
    const pt=(k,j)=>p(u+lado*k*w*.5,v+lado*.051,y+j*h*.5);
    placas(pt(-1,-1),pt(1,-1),pt(1,1),pt(-1,1),0xffffff,0,img,1,true)
   }
   haste(.047,.168,3.09,0x657172,7);haste(.079,.168,.43,0x41464b,8);
   // Verso galvanizado da placa octogonal, chapa e abraçadeiras.
   const centro=p(u,v-s*.038,2.392);
   function borda(j){
    const a=PI*(j+.5)*.25;
    return p(u+cos(a)*.407,v-s*.038,2.392+sin(a)*.407)
   }
   for(let j=0;j<8;j+=2)acabamento(centro,borda(j),borda(j+1),borda(j+2),0x727777,0,null,1,true);
   for(const y of [2.233,2.549])acabamento(p(u-.242,v+s*.064,y),p(u+.242,v+s*.064,y),
    p(u+.242,v+s*.064,y+.041),p(u-.242,v+s*.064,y+.041),0x4d5256,0,null,2,true);
   painel(-s,2.392,.898,.898,amostra(766,0,254,254));
   for(const l of lados)painel(l,3.029,2.22,.31,amostra(1,i*96,695,92));
   // O texto da pista é lido pelo condutor que sai da vila, pela direita.
   const x=-s*r*.465,a=s*1.153,b=s*30.991;
   placas(p(x+a,b-s*.841,.171),p(x-a,b-s*.841,.171),
    p(x-a,b+s*.841,.171),p(x+a,b+s*.841,.171),branco,0,amostra(767,263,253,145),1);
   tinta(p,-s*r*.466,33.058*s,r*.877,.287,.169,branco);
   const n=i===1||i===3?9:10;
   for(let j=0;j<n;j++){
    const largura=(r-.343)*2/n;
    tinta(p,(j-(n-1)*.5)*largura,s*34.747,largura*.454,1.73,.168,
     j%4===0?0xe3dcc2:branco)
   }
   for(let j=0;j<3;j++)tinta(p,0,(27.1+2.43*j)*s,.109,1.23,.166,0xeab84d)
  }
  function construirRua(q,p,i){
   const r=q.raio,blocos=i===1||i===3;
   const tom=[0xf8efdf,0xe6ded7,0xdadada,0xf6b998,0xe3e8e9][i];
   const calcada=[0xe1ded6,0xf1dcb8,0xdfd7c9,0xe9d3bb,0xe1e2de][i];
   const friso=[0x99948b,0x935341,0x716c68,0x855748,0x525756][i];
   const bandeira=blocos?6:1;
   function alturas(v){
    const f=suave((36-abs(v))/2),g=suave((34-abs(v))/2.75);
    return [alta+.072*g,.15+.025*f]
   }
   // A seção é transversal ao traçado das casas. Assim a sarjeta nunca
   // invade o espaço reservado aos lotes nas inflexões mais apertadas.
   for(let j=0;j<72;j++){
    const a=j-36,b=a+1;
    if(abs(a+.5)>33)fita(pista,p,-r,r,a,b,alta,alta,abs(a+.5)>34?0xf2eeea:tom);
    else{
     // No interior da travessa as fiadas acompanham as duas inflexões.
     // Uma bordadura de serviço corre dos dois lados da faixa de rodagem.
     const m=blocos?1.76:2.16;
     const tinteiro=blocos?calcar:i===2?assentar:pista;
     const idade=i===4?-.27:.14;
     const faixas=[-r,-r+.53,-r+.72,-.19,.19,r-.72,r-.53,r];
     for(let k=1;k<faixas.length;k++){
      const u=faixas[k-1],v=faixas[k],l=min(k,faixas.length-k);
      const uvLocal=blocos||i===2?uv(u/m,a/m,(v-u)/m,1/m):null;
      const t=l===1?0xbfb4a4:l===2&&blocos?(i===1?0xb06b52:0xf6dfb5):tom;
      const luz=1+mancha(a,i,u,v)*idade;
      const tintaRua=cor.setHex(t).multiplyScalar(luz).getHex();
      fita(tinteiro,p,u,v,a,b,alta,alta,tintaRua,0,uvLocal)
     }
    }
    const [h0,y0]=alturas(a),[h1,y1]=alturas(b);
    for(const l of lados){
     function lancil(u0,u1,c0,c1,d0,d1,cor,ind,nivel=0){
      const m=pbr?materiais56.metros[ind]:2;
      pisoPbr(p((r+u0)*l,a,c0),p((r+u1)*l,a,d0),p((r+u1)*l,b,d1),p((r+u0)*l,b,c1),
       cor,ind,uv(u0/m,a/m,(u1-u0)/m,1/m),nivel)
     }
     // Valeta, espelho e topo da guia. Uma fileira de pedra escura separa
     // a faixa de serviço da circulação livre diante das casas.
     perfil(p,l,r-.275,r-.026,a,b,.162,.161,0xa5a49e,1);
     lancil(-.026,0,.161,.161,h0,h1,0xb9af9d,1);
     lancil(0,.19,h0,h1,h0,h1,j%7?0xf6eee0:0xe4d7c6,1);
     lancil(.19,.653,h0,h1,y0,y1,calcada,bandeira);
     lancil(.653,.742,y0,y1,y0,y1,friso,1);
     lancil(.742,2.22,y0,y1,y0,y1,calcada,1);
     lancil(2.22,2.236,y0,y1,.15,.15,friso,1);
     if(j%3===1)tinta(p,l*(r+.097),a,.17,.019,h0+.002,0x9a9081,2)
    }
   }
   for(const s of lados){
    sinalizar(p,r,i,s);
    for(const v of [-25.3,-6.7,14.75,29])grelha(p,s*(r-.182),v+s*1.7*sorte())
   }
   function mancha(a,i,u,v){
    return .45*cos(.23*a+.68*u+1.53*i)+.53*sin(.11*a+1.72*v+.67*i)
   }
   const antes=gerador;gerador=761517+i*713;
   function marca(u,v,w,l,k,h,cor){
    const q=uv((k%2)*.5+.008,k<2?.508:.008,.484,.484);
    fita(marcas,p,u-w*.5,u+w*.5,v-l*.5,v+l*.5,h,h,cor,0,q,2)
   }
   for(let j=0;j<3;j++){
    const v=-20+j*17+5*sorte(),u=(j%2?1:-1)*(.71+sorte()*1.68);
    if(!blocos&&i!==2&&j!==1)marca(u,v,1.46+sorte(),1.51+1.36*sorte(),1,.162,0xd5d2d2);
    if(j!==2)marca(u,v,.728,.728,0,.166,0xe6dfd7)
   }
   for(const s of lados)for(let j=0;j<9;j++){
    if(sorte()<.25)continue;
    const v=-26+j*6.26+4.2*sorte();
    marca((r-.42)*s,v,.47+sorte()*.34,.84+sorte()*.57,j%2+2,.165,0xf9e5c1)
   }
   gerador=antes
  }
  // Um acesso de comércio vai de v=23 até v=16 no lote. Vias56 já
  // cobre os primeiros quatro metros. O estacionamento cobre v<16.
  let comerciais=0;
  setor=passagens.length;
  for(const a of acessos)if(a.id[0]==='c'){
   const r=a.largura*.5;
   const p=(u,v,y)=>a.eixo?[a.x+u,y,a.z+v*a.s,u,v,r]:[a.x+v*a.s,y,a.z+u,u,v,r];
   fita(pista,p,-r,r,4,7,alta,alta,0xf2eeea);
   // Fecho da junta de oito milímetros até a soleira de comercios56.
   acabamento(p(-r,7,alta),p(r,7,alta),p(r,7,.167),p(-r,7,.167),0x494947,0,null,1,true);
   for(const l of lados){
    perfil(p,l,r,r+.179,4,7,alta,.183,0xf9ecdc);
    perfil(p,l,r+.179,r+.264,4,7,.183,.155,0xccc5b8);
    for(let j=0;j<3;j++)tinta(p,l*(r-.238),4.52+j,.097,.541,.165,0xffc971);
    grelha(p,l*(r-.55),5.141)
   }
   setor++;comerciais++
  }
  // A descrição das ruas usa u a partir do eixo e v no sentido de
  // implantação dos lotes, com as duas tangentes em v=−36 e v=+36.
  for(const [i,q] of passagens.entries()){
   setor=i;
   const p=(u,v,y)=>{
    const a=global(q,curva(q,v)+u,v);return [a.x,y,a.z,u,v,q.raio]
   };
   construirRua(q,p,i)
  }
  fechar();
  return montado={raiz,ruas:passagens.length,comerciais}
 }
 return {piso,montar}
})();
