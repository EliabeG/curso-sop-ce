'use strict';
// QA-09 • Costa Clara. Os eixos vêm de mundo.js. u é o afastamento transversal
// assinado e v cresce para sul ou leste. As medidas são metros de cenário.
// O traçado é cenográfico. Controle do trânsito, GPS e colisões permanecem fora daqui.
// r57. O perfil lateral retorna à tangente antes de cada travessia. A mesma
// amostra conduz a marcação, a sarjeta e o desgaste de pneus em vias.js.
const ruasCosta57=(()=>{
 const perfis=new Map(),pixels=new Uint8Array(101*58*4);
 const suave=t=>(t=clamp(t,0,1),t*t*(3-2*t));
 for(const eixo of [false,true]){
  const ruas=eixo?roadsZ:roadsX,outras=eixo?roadsX:roadsZ;
  for(const [i,rua] of ruas.entries())for(let j=0;j<outras.length-1;j++){
   const centro=outras[j]+50,id=eixo?30+4*i+j:6*i+j;
   const mar=!eixo&&rua===0,anel=eixo?Math.abs(rua)===300:rua===-400;
   const vila=eixo&&[-200,-100,200].includes(rua);
   const central=eixo?rua===0||rua===100:rua===-200;
   const lado=Math.sign(Math.sin(1.32+id*3.74));
   const largo=central||mar;
   const curva=lado*(largo?.32:anel?.64:vila?.72:.51);
   const a=Math.sin(id*1.009)*7.4;
   const duplo=(id*11+3)%7<3;
   function desvio(v){
    const t=(v-a)/(v<a?34+a:34-a);
    const arco=duplo?Math.sin(Math.PI*t):1-.24*Math.abs(t);
    return curva*arco*suave((34-Math.abs(v))/(duplo?13:21))
   }
   // Alargamento da ilha pintada. O retorno ao eixo ocorre antes da
   // aproximação do semáforo mesmo no trecho mais largo do calçadão.
   const ilha=v=>largo?suave((29-Math.abs(v-.5*a))/(11+3*Math.cos(id))):0;
   const faixa=v=>.158+ilha(v)*(mar?.538:.477);
   const perfil={id,mar,anel,vila,central,desvio,ilha,faixa};
   perfis.set([eixo,rua,centro].join('/'),perfil);
   for(let v=-50;v<=50;v++){
    const k=(id*101+v+50)*4;
    pixels[k]=Math.round(128+160*desvio(v));
    pixels[k+1]=Math.round(255*(mar?.98:anel?.04:vila?.26:.64));
    pixels[k+2]=Math.round(255*(.49+.32*Math.sin(id*31.71)+.12*Math.cos(v*.093+id)));
    pixels[k+3]=Math.round(255*ilha(v))
   }
  }
 }
 const tabela=new T.DataTexture(pixels,101,58,T.RGBAFormat);
 tabela.minFilter=tabela.magFilter=T.LinearFilter;tabela.needsUpdate=true;
 return {tabela,perfil:(eixo,rua,centro)=>perfis.get([eixo,rua,centro].join('/'))}
})();
function montarVias56(){
 const raiz=group(),materiais=new Map(),lotes=[],c=new T.Color();
 raiz.name='Costa Clara · sistema viário';
 let semente=192833;
 const sorte=()=>((semente=Math.imul(1664525,semente)+1013904223>>>0)/4294967296);
 const suave=t=>(t=clamp(t,0,1),t*t*(3-2*t));
 const lados=[-1,1],branco=0xf9f0d8,ouro=0xffba36;
 const acessos=typeof acessos56==='undefined'?[]:acessos56;
 const metrosPorAmostra=typeof materiais56==='undefined'?10:4;
 // O corte da pedra pertence à quadra toda. A escala é a mesma no
 // passeio, nas esquinas, no rebaixo e no fundo junto às moradias.
 const cortes=[[.982,.982],[1.36,.878],[.813,1.244],[1.067,1.48],[.864,.863],[1.51,.941]];
 const quadras=[[2,0,5,4,3,1],[1,4,0,2,5,3],[5,2,3,0,1,4],[3,5,1,4,2,0]];
 function assentar(uv,x,z){
  const i=Math.floor((400+x)/100),j=Math.floor((300+z)/100);
  const [a,b]=cortes[quadras[i][j]];
  uv.push((x+.34*i)/(metrosPorAmostra*a),-(z-.19*j)/(metrosPorAmostra*b))
 }
 const estatistica={esquinas:0,oficinas:0,acessos:0,garagens:0,travessias:0,anel:0,orla:0,avenidas:0,ruas:0};
 // Um desenho por material. Os vértices e os índices por setor são fixos.
 // A atualização seleciona apenas os trechos no campo de visão de cada câmera.
 function lote(nome,mat,alcance=0,repetir=4){
  if(!materiais.has(mat))materiais.set(mat,{nome,p:[],cor:[],uv:[],setores:new Map()});
  const g=materiais.get(mat);
  function face(a,b,d,e,tom,uv){
   const key=alcance*10000+Math.floor((a[0]+24)/48)*100+Math.floor((a[2]+24)/48);
   if(!g.setores.has(key))g.setores.set(key,{alcance,ix:[],inicio:-1});
   const {ix}=g.setores.get(key),i=g.p.length/3;
   c.setHex(tom);
   for(const p of [a,b,d,e]){
    g.p.push(...p);g.cor.push(c.r,c.g,c.b);
    if(!uv){
     if(mat===pavement)assentar(g.uv,p[0],p[2]);
     else g.uv.push(p[0]/repetir,-p[2]/repetir)
    }
   }
   if(uv)g.uv.push(...uv);
   if((d[2]-a[2])*(e[0]-b[0])-(d[0]-a[0])*(e[2]-b[2])>=0)
    ix.push(i,i+1,i+2,i,i+2,i+3);
   else ix.push(i,i+2,i+1,i,i+3,i+2)
  }
  return face
 }
 function finalizar(){
  const ponto=V(),caixa=new T.Box3();
  for(const [mat,{nome,p,cor,uv,setores}] of materiais){
   if(!p.length)continue;
   const g=new T.BufferGeometry(),Indice=p.length/3>=65535?Uint32Array:Uint16Array;
   g.setAttribute('position',new T.Float32BufferAttribute(p,3));
   g.setAttribute('color',new T.Float32BufferAttribute(cor,3));
   g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));
   const grupos=[...setores.values()],indices=new Indice(grupos.reduce((n,b)=>n+b.ix.length,0));
   let base=0;
   for(const b of grupos){
    caixa.makeEmpty();b.ix=new Indice(b.ix);
    for(const i of b.ix)caixa.expandByPoint(ponto.fromArray(p,3*i));
    b.esfera=caixa.getBoundingSphere(new T.Sphere());b.esfera.radius+=.02;
    indices.set(b.ix,base);base+=b.ix.length
   }
   g.setIndex(new T.BufferAttribute(indices,1).setUsage(T.DynamicDrawUsage));
   g.computeVertexNormals();g.computeBoundingSphere();
   const m=mesh(g,mat,0,0,0,raiz,false);m.name=nome;
   lotes.push({g,m,grupos,indices})
  }
  materiais.clear();
  const antigo=scene.onBeforeRender,visao=new T.Frustum(),matriz=new T.Matrix4();
  scene.onBeforeRender=function(gl,cena,cam,...args){
   antigo.call(this,gl,cena,cam,...args);
   visao.setFromProjectionMatrix(matriz.multiplyMatrices(cam.projectionMatrix,cam.matrixWorldInverse));
   for(const {g,m,grupos,indices} of lotes){
    if(!m.material.visible)continue;
    let n=0,mudou=false;
    for(const b of grupos){
     const d=b.esfera.radius+b.alcance*(eco?.54:1);
     if(!cam.isArrayCamera&&(!visao.intersectsSphere(b.esfera)||
       b.alcance&&cam.position.distanceToSquared(b.esfera.center)>d*d)){
      b.inicio=-1;continue
     }
     if(b.inicio!==n){indices.set(b.ix,n);b.inicio=n;mudou=true}
     n+=b.ix.length
    }
    m.visible=n>0;g.setDrawRange(0,n);
    if(mudou&&n){g.index.clearUpdateRanges();g.index.addUpdateRange(0,n);g.index.needsUpdate=true}
   }
  }
 }
 function granular(ctx,w,h,intensidade){
  const img=ctx.getImageData(0,0,w,h),d=img.data;
  for(let i=0;i<d.length;i+=4){
   const n=(sorte()-.5)*intensidade;
   d[i]+=n;d[i+1]+=n;d[i+2]+=n
  }
  ctx.putImageData(img,0,0)
 }
 const cimento=texture(512,128,(ctx,w,h)=>{
  ctx.fillStyle='#edebe6';ctx.fillRect(0,0,w,h);
  for(let i=0;i<4;i++){
   ctx.fillStyle=['#f6f5f3','#e8e7e5','#f1f0ee','#f3f3f0'][i];
   ctx.fillRect(i*128,0,128,h);
   ctx.fillStyle='#54555b';ctx.fillRect(i*128,0,1.6,h);
   ctx.fillStyle='#ada69c';ctx.fillRect(i*128+1.6,0,1,h)
  }
  for(let j=0;j<150;j++){
   ctx.fillStyle=sorte()<.5?'#39333213':'#55453b17';
   ctx.beginPath();ctx.ellipse(w*sorte(),h*sorte(),.6+sorte()**3*16,.6+sorte()**3*7,0,0,TAU);ctx.fill()
  }
  granular(ctx,w,h,28)
 });
 const pedra=matte(0xffffff,{map:cimento,vertexColors:true,side:T.DoubleSide});
 function pisoDosAcessos(){
  if(typeof materiais56!=='undefined')return new T.MeshStandardMaterial({
   ...materiais56.repetir('asfalto'),vertexColors:true,roughness:1,
   normalScale:new T.Vector2(.42,.42),aoMapIntensity:.48});
  const pisoLocal=asphalt.clone();pisoLocal.repeat.set(1,1);
  return matte(0xffffff,{map:pisoLocal,vertexColors:true})
 }
 const concreto=lote('Guias chanfradas e sarjetas',viasOrla.superficie(pedra,'guia'));
 const lajota=lote('Passeios',viasOrla.superficie(pavement,'lajota'),0,metrosPorAmostra);
 const rampa=lote('Acessos',pisoDosAcessos(),0,5);
 const sinal=lote('Pintura de pista',tintaPista);
 const detalhe=lote('Juntas e drenagem',pedra,55);
 const tinta=lote('Pintura local',tintaPista,94);
 const olho=flat(0xffbb48,{vertexColors:true}),lente=lote('Olhos de gato',olho,65);
 const chapa=matte(0xffffff,{vertexColors:true,side:T.DoubleSide});
 const ferragem=lote('Serviços urbanos',chapa,56);
 const suporte=lote('Suportes de placas',chapa,108);
 const banda=(a=0,b=1,j=0,k=1)=>[a,j,b,j,b,k,a,k];
 // Pedra portuguesa assentada em escamas na ilha rasa da Beira-Mar.
 // A junta acompanha a curva. A superfície é transponível, sem ressalto.
 const mosaico=texture(256,512,(ctx,w,h)=>{
  const antes=semente;semente=317851;
  ctx.fillStyle='#706551';ctx.fillRect(0,0,w,h);
  for(let j=0;j<32;j++)for(let i=0;i<16;i++){
   const x=i*16,y=j*16;
   const a=Math.abs(i-7.5-3.6*Math.sin(j*TAU/32));
   ctx.fillStyle=a<1.3||i===0||i===15?'#344347':a<2.1?'#b48057':sorte()<.28?'#ecd6b6':'#dbc7a7';
   ctx.beginPath();ctx.moveTo(x+.48,y+1);
   ctx.lineTo(x+15.6,y+.18+sorte()*1.72);ctx.lineTo(x+15.66-sorte(),y+15.47);
   ctx.lineTo(x+sorte()*1.17,y+15.67);ctx.closePath();ctx.fill()
  }
  granular(ctx,w,h,48);semente=antes
 });
 const calcetaria=lote('Ilhas rasas · pedra portuguesa',matte(0xffffff,{map:mosaico,vertexColors:true}));
 function placa(f,p,u,v,w,l,y,tom,uv){
  f(p(u-w/2,v-l/2,y),p(u+w/2,v-l/2,y),p(u+w/2,v+l/2,y),p(u-w/2,v+l/2,y),tom,uv)
 }
 function tira(f,p,u,v,x,z,w,y,tom){
  const r=w*.5/Math.hypot(x-u,z-v),a=r*(z-v),b=r*(x-u);
  f(p(u+a,v-b,y),p(u-a,v+b,y),p(x-a,z+b,y),p(x+a,z-b,y),tom)
 }
 const plano=(x,z,h)=>[x,h,z];
 const dados=[];
 // Os seis centros de serviço recebem soleiras diferentes das entradas de rua.
 for(const [x,z,giro] of locais){
  const eixo=giro!==PI/2,t=eixo?z:x;
  dados.push({eixo,rua:Math.round(t/100)*100,lado:Math.sign(t-Math.round(t/100)*100),
   v:eixo?x:z,largura:7.42,oficina:true})
 }
 for(const {x,z,largura} of acessos){
  const eixo=Math.abs(Math.abs(z-Math.round(z/100)*100)-10)<.01;
  const u=eixo?z:x,rua=Math.round(u/100)*100;
  dados.push({eixo,rua,lado:Math.sign(u-rua),v:eixo?x:z,largura})
 }
 // Uma guia baixa e dois rodados de concreto marcam os pátios que dão
 // para o passeio livre. A vaga continua pertencendo ao lote residencial.
 if(typeof lotes56!=='undefined'&&typeof obstaculos56!=='undefined'){
  const obstaculos=obstaculos56.inventario();
  for(const {c,autos,rua:travessa} of lotes56.casas)if(!travessa)for(const vaga of autos){
   const f=malha56.global(c,vaga.x,vaga.fim);
   const eixo=Math.abs(Math.cos(c.ang))>.5,u=eixo?f.z:f.x,v=eixo?f.x:f.z;
   const rua=Math.round(u/100)*100,lado=Math.sign(u-rua),largura=vaga.w;
   const distancia=o=>Math.abs((eixo?o.z:o.x)-rua-lado*12.5);
   if(obstaculos.some(o=>distancia(o)<=2.51+.5*(eixo?o.d:o.w)&&
    Math.abs((eixo?o.x:o.z)-v)<.5*(largura+(eixo?o.w:o.d))+.36))continue;
   if(dados.some(o=>o.eixo===eixo&&o.rua===rua&&o.lado===lado&&
    Math.abs(o.v-v)<(largura+o.largura)*.5+(o.garagem?.41:2.67)))continue;
   dados.push({eixo,rua,lado,v,largura,garagem:true})
  }
 }
 function corredor(eixo,rua,centro){
  return eixo?(u,v,y)=>[centro+v,y,rua+u]:(u,v,y)=>[rua+u,y,centro+v]
 }
 // Ponto de tangência, rampa de garagem e raio no cruzamento. As duas
 // metades de uma esquina são calculadas com o mesmo centro de círculo.
 function raio(x,z){
  const q=Math.abs((x*419+z*347)%37)/37;
  if(x===-400||Math.abs(z)===300)return 3.47+.87*q;
  return 1.94+.43*q
 }
 for(const a of roadsX.slice(1))for(const b of roadsZ.slice(1)){
  const x=a-50,z=b-50;
  const cor=x===-50?0xfffcf4:(x+z)%300?0xf6f5f1:0xf9eae0;
  placa(lajota,plano,x,z,70,70,.15,cor)
 }
 function calcada(eixo,rua,centro,l,p,entradas,via){
  const x=eixo?centro:rua,z=eixo?rua:centro;
  const r=lados.map(h=>raio(x+(eixo?50*h:0),z+(eixo?0:50*h)));
  const nivel=eixo?rua<0?0xe4dbcf:0xeee9e2:rua===0?0xfffcf5:0xeae5df;
  const barra=[0x977061,0x9a958b,0x997959,0x68777a,0x867c71,0x827669][(via.id+(l>0?3:1))%6];
  const acesso=entradas.filter(o=>!o.oficina&&!o.garagem),soleiras=entradas.filter(o=>o.oficina||o.garagem);
  const amplo=eixo?Math.abs(rua)===200||rua===-100:rua===-300;
  const centroRecuo=(sorte()-.5)*18,largRecuo=4+sorte()*8;
  const recuo=amplo?.48+sorte()*.51:.09+sorte()*.21;
  const pontos=new Set([-35,35,-24,-14,0,14,24]);
  function agregar(v){if(v> -35&&v<35)pontos.add(v)}
  function afastar(v){
   const meio=1-suave((Math.abs(v-centroRecuo)-largRecuo)/6);
   const esquina=1-suave((Math.abs(v)-27)/6);
   let livre=1;
   for(const o of entradas)livre=Math.min(livre,suave((Math.abs(v-o.v)-o.largura/2-1.8)/4));
   // O lado côncavo recebe um recuo maior. O convexo fica fora da
   // trajetória de rodas. Em v=±26 a guia se afasta da base do poste.
   const margem=via.desvio(v)*l;
   const limite=eixo?1.075:.55+.49*suave((Math.abs(Math.abs(v)-26)-1)/5);
   return clamp(recuo*meio+.84*margem,-.285,limite)*esquina*livre
  }
  for(let v=-33;v<=33;v+=3)agregar(v);
  for(const s of lados)for(const d of [0,2,4,6])agregar(centroRecuo+s*(largRecuo+d));
  for(const o of entradas)for(const s of lados){
   const b=o.v+s*o.largura/2;
   for(const d of o.oficina||o.garagem?[-.3,1.12,3]:[1.5,3.8,6])agregar(b+s*d)
  }
  // Encaixe no mesmo piso de alerta que a Faixa Térmica posiciona a +12,40 m.
  for(const [i,h] of lados.entries()){
   const R=r[i];
   for(const a of [0,.25,.5,.75,1])pontos.add(h*(40-R+R*Math.sin(PI*.25*a)));
   for(const d of [1.2,1.59,2.15,2.88,3.33,4.04])if(d>R*(1-Math.SQRT1_2))pontos.add(h*(40-d))
  }
  function perfil(v){
   const q=40-Math.abs(v),s=Math.sign(v),R=r[+(s>0)];
   const seno=Math.max(0,(R-q)/R),co=Math.sqrt(Math.max(0,1-seno*seno));
   const pisoAlerta=!eixo&&v<0&&rua!==-400&&Math.abs(centro-50)<300;
   const avanco=pisoAlerta?.36*suave((q-.71)/1.34)*(1-suave((q-3.18)/4.42)):0;
   const base=R*(1-co)+afastar(v)-avanco;
   const faixa=suave((q-1.06)/.76)*(1-suave((q-3.14)/1.08));
   const guia=soleiras.reduce((a,o)=>Math.max(a,1-suave((Math.abs(v-o.v)-o.largura/2+.3)/1.42)),0);
   const g=Math.max(faixa,guia);
   const h=.166-.144*g;
   const pt=(d,y)=>p(l*(10+base+d*co),v-s*d*seno,y);
   const final=p(l*15,clamp(v,-35,35),.15);
   const ombro=pt(pisoAlerta&&q<5?.293+avanco:Math.min(1.36,R*.65),.15);
   const altura=mix(.15,h,.94),inicio=pt(.235,altura);
   // Largura menor no piso de alerta e nas travessias. Os pontos da
   // faixa de serviço ficam no segmento inclinado da própria calçada.
   const f=(via.vila?.373:via.mar?.522:.454)*(1-.73*g);
   const borda=t=>inicio.map((a,i)=>mix(a,ombro[i],t));
   return {pt,h,guia,faixa,final,dist:v/4.3,altura,ombro,inicio,friso:borda(f),filete:borda(f+.068)}
  }
  function ligar(a,b){
   const u=a.dist,v=b.dist;
   function faixa(ini,y1,y2,fim,z1,z2,tom,j,k){
    concreto(a.pt(ini,y1),b.pt(ini,y2),b.pt(fim,z2),a.pt(fim,z1),tom,banda(u,v,j,k))
   }
   faixa(-.48,.003,.003,-.062,.004,.004,0x908c85,.68,.98);
   faixa(-.062,.004,.004,0,.004,.004,0x5f5d59,.18,.35);
   faixa(0,.004,.004,.018,a.h-.016,b.h-.016,0xb3a797,.36,.68);
   const tom=a.guia+b.guia>1.1?0xe4c687:0xe8dcca;
   faixa(.018,a.h-.016,b.h-.016,.048,a.h,b.h,0xf9eee0,.68,.77);
   faixa(.048,a.h,b.h,.235,a.altura,b.altura,tom,.77,.98);
   const trans=a.faixa+b.faixa+a.guia+b.guia>.1;
   // Diábase, arenito ou cerâmica em peças curtas dispostas a cutelo.
   const tomFaixa=trans?0xc9bca9:barra;
   concreto(a.inicio,b.inicio,b.friso,a.friso,tomFaixa,banda(u*4,v*4,.039,.454));
   concreto(a.friso,b.friso,b.filete,a.filete,trans?0x9a9082:0x625c53,banda(u*2,v*2,.584,.657));
   lajota(a.filete,b.filete,b.ombro,a.ombro,trans?0xdddbd4:nivel);
   lajota(a.ombro,b.ombro,b.final,a.final,nivel)
  }
  const lista=[...pontos].sort((a,b)=>a-b);
  let anterior=perfil(lista[0]);
  for(let i=1;i<lista.length;i++){
   const v=lista[i],meio=(v+lista[i-1])/2;
   const atual=perfil(v);
   if(!acesso.some(o=>Math.abs(meio-o.v)<o.largura/2+1.5))ligar(anterior,atual);
   anterior=atual
  }
  for(const o of soleiras){
   if(o.garagem){
    estatistica.garagens++;
    for(const s of lados){
     const v=o.v+s*.815;
     placa(concreto,p,l*13.198,v,3.58,.546,.153,0xbcb2a4,banda(.095,.905,.07,.94));
     placa(detalhe,p,l*14.59,v,.052,.536,.155,0x827971)
    }
    continue
   }
   estatistica.oficinas++;
   // Junta de acesso, com cabeceiras amarelas na soleira das oficinas.
   for(const s of lados){
    const v=o.v+s*(o.largura/2-.4);
    placa(detalhe,p,l*13.06,v,3.22,.061,.155,0x77736a);
    for(let i=0;i<4;i++)placa(tinta,p,l*(11.79+i*.73),v-s*.16,.42,.11,.158,ouro)
   }
   placa(detalhe,p,l*14.49,o.v,.13,o.largura-.73,.154,0x46474b)
  }
  for(const o of acesso)abrir(p,l,o.v,o.largura);
  estatistica.esquinas++;
  return afastar
 }
 // Em cada boca o raio de 1,50 m é tangente tanto à rua quanto à avenida.
 // A rampa de 4 m sobe de y=0 a 0,159 sem quina na direção de marcha.
 function abrir(p,l,v,w){
  estatistica.acessos++;
  const R=1.5,A=w/2;
  const chao=(d,t,h)=>p(l*(10+d),v+t,h);
  function secao(d){
   const seno=Math.min(1,Math.sqrt(Math.max(0,R*R-(R-d)**2))/R);
   const b=d<R?A+R*(1-seno):A;
   return {d,b,h:.159*suave(d/4)}
  }
  let a=secao(0);
  const curva=[.15,.33,.5,.67,.85,1].map(k=>R*(1-Math.cos(k*PI/2)));
  for(const d of [...curva,2,2.5,3,3.5,4]){
   const b=secao(d);
   rampa(chao(a.d,-a.b,a.h),chao(a.d,a.b,a.h),chao(b.d,b.b,b.h),chao(b.d,-b.b,b.h),0xf2eeea);
   for(const s of lados){
    const borda=(q,h)=>chao(q.d,s*q.b,h);
    const topo=(q,n)=>chao(q.d,s*(q.b+n),.15);
    concreto(borda(a,a.h),borda(b,b.h),topo(b,0),topo(a,0),0xbfb5a8,banda(a.d/4,b.d/4,.31,.6));
    const fora=q=>chao(q.d,s*(A+R),.15);
    const canto=q=>topo(q,Math.min(.21,A+R-q.b));
    concreto(topo(a,0),topo(b,0),canto(b),canto(a),0xe9ddc6,banda(a.d/4,b.d/4,.67,.94));
    lajota(canto(a),canto(b),fora(b),fora(a),0xebe9e4)
   }
   a=b
  }
  lajota(chao(4,-A-R,.15),chao(4,A+R,.15),chao(5,A+R,.15),chao(5,-A-R,.15),0xfaf6f0)
 }
 // Calçadão. As travessias de pedestres e as portas da Linha 085 abrem a guia.
 const pedraOrla=texture(512,128,(ctx,w,h)=>{
  ctx.fillStyle='#f3ece3';ctx.fillRect(0,0,w,h);
  for(let i=0;i<260;i++){
   ctx.fillStyle=sorte()>.5?'#25160f0f':'#fffbf616';
   ctx.fillRect(w*sorte(),h*sorte(),4+sorte()*120,1+sorte()*14)
  }
  granular(ctx,w,h,68)
 });
 const ciclo=lote('Ciclovia e rebaixos',matte(0xffffff,{map:pedraOrla,vertexColors:true}));
 function orla(paradas){
  const sul=roadsZ.slice(1,-1).flatMap(z=>[z-12.4,z+12.4]);
  const passagens=[...sul,...paradas.map(o=>o.z-3.45)].sort((a,b)=>a-b);
  const pontos=[-312,312];
  for(const v of passagens)for(const d of [-1.92,-1.24,1.24,1.92])pontos.push(v+d);
  pontos.sort((a,b)=>a-b);
  for(let i=1;i<pontos.length;i++){
   const a=pontos[i-1],b=pontos[i],altura=t=>passagens.some(v=>Math.abs(t-v)<1.3)?.176:.219;
   const m=altura(a),n=altura(b),u=a/4.4,v=b/4.4;
   concreto([9.53,.003,a],[9.53,.003,b],[9.94,.004,b],[9.94,.004,a],0x8c8780,banda(u,v,.4,.98));
   concreto([9.94,.004,a],[9.94,.004,b],[10,n-.018,b],[10,m-.018,a],0xb3a799,banda(u,v,.16,.53));
   concreto([10,m-.018,a],[10,n-.018,b],[10.044,n,b],[10.044,m,a],0xf9efdf,banda(u,v,.53,.6));
   concreto([10.044,m,a],[10.044,n,b],[10.25,n,b],[10.25,m,a],0xeee1cb,banda(u,v,.6,.93));
   concreto([10.25,m,a],[10.25,n,b],[10.31,.172,b],[10.31,.172,a],0xd6cfc2,banda(u,v,.93,.99))
  }
  placa(ciclo,plano,12,0,1.8,624,.176,0xc75d4c,[0,0,0,1,104,1,104,0]);
  for(const u of [11.095,12.905])placa(ciclo,plano,u,0,.086,624,.179,0xfffbee,[0,0,0,1,77,1,77,0]);
  for(const v of passagens)for(let i=-2;i<=2;i++)
   placa(tinta,plano,12,v+i*.437,1.66,.22,.182,0xfff9e6)
 }
 // Capeamento saliente sobre a mureta externa. Nos dois extremos a oeste
 // as peças descrevem um quarto de círculo, preservando o envelope útil.
 function mureta(){
  const pontos=[];
  const pos=(x,z,u,v)=>pontos.push((d,y)=>[x+u*d,y,z+v*d]);
  pos(11,-310.78,0,1);
  for(const s of lados){
   for(let j=0;j<=9;j++){
    const ang=(s<0?j:9-j)*PI/18,u=Math.sin(ang),v=-s*Math.cos(ang);
    pos(-407.28-3.5*u,307.28*s-3.5*v,u,v)
   }
  }
  pos(11,310.78,0,-1);
  let t=0;
  for(let i=1;i<pontos.length;i++){
   const a=pontos[i-1],b=pontos[i],u=t;
   t+=V(...a(0,0)).distanceTo(V(...b(0,0)))/10.75;
   function faixa(d,y,e,z,tom,j,k){concreto(a(d,y),b(d,y),b(e,z),a(e,z),tom,banda(u,t,j,k))}
   faixa(-.49,-.25,-.49,.68,0xb4a69b,.06,.73);
   faixa(-.49,.68,.036,.68,0xeee5d9,.75,.98);
   faixa(.036,.68,.036,.59,0xf3ebdc,.66,.74);
   faixa(.036,.59,0,.59,0x786b5f,.53,.58);
   faixa(0,.59,0,.115,0xd2bb9d,.17,.51);
   faixa(0,.115,0,0,0x746661,.03,.18);
   faixa(0,.004,.69,.003,0x938777,.53,.95)
  }
  // A linha externa continua nas interseções em T e contorna as quatro
  // curvas de fim de avenida. As demais bocas ficam desobstruídas.
  for(const s of lados){
   for(const x of roadsX.slice(1,-1))placa(sinal,plano,x,309.24*s,30.4,.124,.011,branco);
   const x=s<0?-400:0;
   for(const z of roadsZ.slice(1,-1))placa(sinal,plano,x+9.24*s,z,.124,30.4,.011,branco);
   for(const h of lados){
    const raio=7.64;
    const p=(a,d)=>[x+s*(1.6+d*Math.sin(a)),.011,h*(301.6+d*Math.cos(a))];
    for(let i=0;i<14;i++){
     const a=PI*i/28,b=PI*(i+1)/28;
     sinal(p(a,raio-.062),p(b,raio-.062),p(b,raio+.062),p(a,raio+.062),branco)
    }
    placa(sinal,plano,x-6.8*s,h*309.24,16.8,.124,.011,branco);
    placa(sinal,plano,x+s*9.24,h*293.2,.124,16.8,.011,branco);
    // Arco duplo nos quatro encontros do anel. A curva do lado do mar
    // termina antes da travessia que serve a ciclovia.
    const R=s>0?9.87:15;
    const arco=(t,r)=>[x+s*(r*Math.sin(t)-R),.012,h*(300-R+r*Math.cos(t))];
    for(const desloc of s>0?[-.158,.158]:[-4.91,-.158,.158,4.91]){
     const linha=Math.abs(desloc)<1,w=linha?.058:.072;
     for(let j=0;j<22;j++){
      if(!linha&&j%6>2)continue;
      const a=j*PI/44,b=(j+1)*PI/44,r=R+desloc;
      sinal(arco(a,r-w),arco(b,r-w),arco(b,r+w),arco(a,r+w),linha?ouro:branco)
     }
     if(s>0){
      placa(sinal,plano,x-(R+15)*.5,h*(300+desloc),15-R,2*w,.012,ouro);
      placa(sinal,plano,x+desloc,h*(300-R-.41),2*w,.82,.012,ouro)
     }
    }
    // Balizadores refletivos pregados à alvenaria, fora das faixas úteis.
    for(let i=0;i<5;i++){
     const v=x-s*(i*2.08+1.23);
     const q=(u,y,d)=>[v+s*u,y,h*(310.78-d)];
     suporte(q(-.44,.135,.012),q(.44,.135,.012),q(.44,.56,.012),q(-.44,.56,.012),0x333234);
     for(const j of lados)suporte(q(-.23,.336,.016),q(.06,.336,.016),
      q(.32,.336+j*.185,.016),q(.03,.336+j*.185,.016),0xffc243)
    }
   }
  }
 }
 // Um atlas local reúne as placas dos doze logradouros, letras da parada,
 // símbolo de bicicleta, ferro fundido e a grelha de captação pluvial.
 const ruas=['Av. Oeste','Av. dos Ventos','Av. Central','Av. das Dunas','Av. Beira-Mar',
  'Av. do Norte','Rua do Mercado','Rua do Píer','Av. da República','Av. da Usina','Rua do Sol','Av. Sul'];
 const mapa=texture(1024,1024,(ctx,w,h)=>{
  ctx.clearRect(0,0,w,h);
  for(const [i,nome] of ruas.entries()){
   ctx.save();ctx.translate(i%2*512,Math.floor(i/2)*128);
   ctx.fillStyle='#084262';ctx.fillRect(2,3,508,122);
   ctx.strokeStyle='#d7eae7';ctx.lineWidth=4;ctx.strokeRect(9,10,494,108);
   ctx.fillStyle=i<5?'#27bcaa':'#f4bc45';ctx.fillRect(18,19,11,90);
   ctx.fillStyle='#eaffff';ctx.font='bold 65px Arial';ctx.textAlign='center';
   ctx.fillText(nome,264,86,448);
   for(const j of [39,490])for(const k of [22,106]){
    ctx.fillStyle='#9ca8ae';ctx.beginPath();ctx.arc(j,k,3.6,0,TAU);ctx.fill()
   }
   ctx.restore()
  }
  ctx.save();ctx.translate(0,768);
  ctx.fillStyle='#fff5df';ctx.font='900 124px Arial';ctx.textAlign='center';ctx.fillText('ÔNIBUS',248,124,480);
  ctx.translate(128,198);ctx.scale(.83,.82);
  ctx.lineWidth=8;ctx.strokeStyle='#fff3de';
  function roda(x,y,r){ctx.beginPath();ctx.arc(x,y,r,0,TAU);ctx.stroke()}
  roda(-62,16,33);roda(61,16,33);roda(-5,15,7);
  ctx.beginPath();ctx.moveTo(-62,16);ctx.lineTo(-5,16);ctx.lineTo(40,-25);ctx.lineTo(-25,-25);
  ctx.closePath();ctx.moveTo(-5,16);ctx.lineTo(-31,-44);ctx.moveTo(-47,-44);ctx.lineTo(-15,-44);
  ctx.moveTo(61,16);ctx.lineTo(28,-49);ctx.lineTo(57,-51);ctx.stroke();ctx.restore();
  // Folhas e sementes no vão livre da mesma prancha de sinalização.
  // O canal permanece recortado e nunca pinta um retângulo na sarjeta.
  {
   const original=semente;semente=47253;
   for(let i=0;i<4;i++){
    ctx.save();ctx.translate(288+i*64,966);
    ctx.beginPath();ctx.rect(-30,-51,60,102);ctx.clip();
    for(let k=0;k<6+i*3;k++){
     ctx.save();ctx.translate((sorte()-.5)*47,(sorte()-.5)*86);
     ctx.rotate(.247+6*sorte());
     const d=5+sorte()**2*13;
     ctx.beginPath();ctx.moveTo(0,-d*.5);
     ctx.quadraticCurveTo(d*.52,d*.051,0,d*.5);ctx.quadraticCurveTo(-d*.39,0,0,-d*.5);
     ctx.fillStyle=['#7d592e','#9c7b3a','#b78748','#757542','#b7975c','#796142'][Math.floor(sorte()*6)];
     ctx.fill();ctx.strokeStyle='#493822';ctx.lineWidth=.67;ctx.stroke();
     ctx.beginPath();ctx.moveTo(0,-d*.41);ctx.lineTo(0,d*.66);ctx.strokeStyle='#584627';ctx.stroke();
     ctx.restore()
    }
    ctx.restore()
   }
   semente=original
  }
  ctx.save();ctx.translate(640,896);
  for(const [r,cor] of [[124,'#615851'],[118,'#312e31'],[113,'#938981'],[107,'#1e1f22'],[101,'#494646']]){
   ctx.fillStyle=cor;ctx.beginPath();ctx.arc(0,0,r,0,TAU);ctx.fill()
  }
  ctx.save();ctx.clip();ctx.rotate(.7);
  for(let i=-13;i<=13;i++)for(let j=-13;j<=13;j++){
   const a=i*12,b=j*12;ctx.fillStyle='#201f21';ctx.fillRect(a+2,b+2,9,9);
   ctx.fillStyle='#867b70';ctx.fillRect(a,b,8,8)
  }
  ctx.restore();
  ctx.fillStyle='#3c3835';ctx.fillRect(-83,-19,166,38);
  ctx.font='bold 23px Arial';ctx.textAlign='center';ctx.fillStyle='#ada290';ctx.fillText('DRENAGEM',0,8,153);
  ctx.fillStyle='#211c1e';for(const s of lados)ctx.fillRect(-13,84*s-4,26,8);
  ctx.restore();
  ctx.save();ctx.translate(768,768);
  ctx.fillStyle='#353239';ctx.fillRect(0,0,256,256);
  ctx.fillStyle='#9a968c';ctx.fillRect(5,3,246,250);
  ctx.fillStyle='#22242a';ctx.fillRect(12,9,232,238);
  for(let j=0;j<14;j++){
   ctx.fillStyle='#645e58';ctx.fillRect(13,12+j*17,230,7);
   ctx.fillStyle='#afa49a';ctx.fillRect(13,12+j*17,230,3)
  }
  ctx.fillStyle='#8e8176';ctx.fillRect(118,4,20,243);
  ctx.restore();granular(ctx,w,h,31)
 });
 const mAtlas=matte(0xffffff,{map:mapa,vertexColors:true,alphaTest:.38,side:T.DoubleSide});
 mAtlas.onBeforeCompile=s=>{
  s.uniforms.noiteVias56=night;
  s.fragmentShader='uniform float noiteVias56;\n'+s.fragmentShader.replace('#include <opaque_fragment>',`
    if(vMapUv.y>.25)outgoingLight+=diffuseColor.rgb*(.11+.23*noiteVias56);
    #include <opaque_fragment>`)
 };
 const atlas=lote('Placas de rua e pintura especial',mAtlas,108);
 const metal=lote('Tampas e bocas de lobo',mAtlas,42);
 const recorte=(a,b,w,h)=>banda((a+1)/1024,(a+w-1)/1024,1-(b+1)/1024,1-(b+h-1)/1024);
 function nomes(){
  // As placas usam os próprios braços dos semáforos, sem novos postes.
  for(const {x,z} of cruzamentosOrla)for(const leste of [false,true])for(const s of lados){
   const id=leste?roadsX.indexOf(x):5+roadsZ.indexOf(z);
   const p=(t,d,y)=>leste?[x+s*(10.9-d),y,z+s*(9.36+t)]:[x+s*(9.36+t),y,z-s*(10.9-d)];
   function painel(f,d,w,h,tom,uv){
    const y=5.026;
    f(p(-w/2,d,y+h/2),p(w/2,d,y+h/2),p(w/2,d,y-h/2),p(-w/2,d,y-h/2),tom,uv)
   }
   for(const k of [-.72,.72])suporte(p(k-.028,0,5.78),p(k+.028,0,5.78),p(k+.028,0,5.18),p(k-.028,0,5.18),0x536060);
   painel(suporte,-.006,2.47,.661,0x626970);
   painel(atlas,.021,2.39,.62,0xffffff,recorte(id%2*512,Math.floor(id/2)*128,512,128))
  }
 }
 function pontosOnibus(paradas){
  for(const {z} of paradas){
   const a=z-5.7,b=Math.min(z+5.7,Math.ceil(z/100)*100-15.8);
   // Baia de concreto pigmentado com emendas e duas placas de transição.
   for(let i=0;i<5;i++){
    const u=mix(a,b,i/5),v=mix(a,b,(i+1)/5);
    concreto([5.96,.006,u],[9.28,.006,u],[9.28,.006,v],[5.96,.006,v],
     i%2?0xa36754:0x986050,banda(.011,.989,u/3,v/3))
   }
   // Posição e sentido da linha 085. A marcação termina antes da faixa de retenção.
   placa(tinta,plano,9.28,(a+b)/2,.17,b-a,.013,ouro);
   for(const v of [a,b])placa(tinta,plano,7.67,v,3.38,.17,.013,ouro);
   for(let i=0;i<5;i++)placa(tinta,plano,5.96,mix(a,b,(i+.5)/5),.135,(b-a)*.095,.013,ouro);
   placa(atlas,plano,7.53,(a+b)/2,2.76,1.87,.013,0xfff3cf,recorte(0,768,504,143))
  }
  for(let i=-276;i<307;i+=62){
   const q=recorte(0,914,256,110);
   atlas([11.42,.183,i+.9],[11.42,.183,i-.9],[12.58,.183,i-.9],[12.58,.183,i+.9],0xffffff,q);
   for(const s of lados)tira(tinta,plano,12,i-2,12+s*.39,i-1.63,.117,.182,branco)
  }
 }
 // O remendo deixa ver o agregado do asfalto. A película escura da emenda é
 // mais nítida junto aos cortes e perde contraste quando coberta pela chuva.
 const reparos=texture(512,512,(ctx,w,h)=>{
  ctx.fillStyle='#fff';ctx.fillRect(0,0,w,h);
  for(let i=0;i<3;i++){
   ctx.save();ctx.translate((i%2)*256,Math.floor(i/2)*256);
   const perfil=i===0?[[19,14],[236,14],[236,226],[181,226],[181,242],[21,242]]:
    i===1?[[9,25],[179,25],[179,11],[241,11],[241,237],[9,237]]:[[21,9],[237,9],[237,249],[21,249]];
   ctx.beginPath();
   for(let k=0;k<perfil.length;k++){
    const [x,y]=perfil[k],[a,b]=perfil[(k+1)%perfil.length];
    const n=Math.ceil(Math.hypot(a-x,b-y)/4);
    for(let v=0;v<n;v++)ctx.lineTo(mix(x,a,v/n)+3*sorte(),mix(y,b,v/n)+3*sorte())
   }
   ctx.closePath();ctx.fillStyle=i===0?'#dddfe5':i===1?'#e8e6e8':'#d4d6d8';ctx.fill();
   ctx.strokeStyle='#85878acd';ctx.lineWidth=i===2?7:2.8;ctx.stroke();
   ctx.restore()
  }
  const sombra=ctx.createRadialGradient(384,384,56,384,384,118);
  sombra.addColorStop(0,'#797970');sombra.addColorStop(.38,'#b2b0ae');
  sombra.addColorStop(.71,'#e3e2e2');sombra.addColorStop(1,'#fff');
  ctx.fillStyle=sombra;ctx.fillRect(256,256,256,256);granular(ctx,w,h,8)
 });
 const remendo=flat(0xffffff,{map:reparos,transparent:true,depthWrite:false,blending:T.MultiplyBlending,
    vertexColors:true,fog:false});
 remendo.onBeforeCompile=s=>{
  s.uniforms.aguaVias56=temporalCosta;
  s.fragmentShader='uniform float aguaVias56;\n'+s.fragmentShader.replace('#include <opaque_fragment>',`
   outgoingLight=mix(outgoingLight,vec3(1.),aguaVias56*.79+.11);
   #include <opaque_fragment>`)
 };
 const recape=lote('Reparos e juntas de serviço',remendo,69);
 const parte=i=>banda((i%2)*.5+.006,(i%2)*.5+.494,Math.floor(i/2)*.5+.006,Math.floor(i/2)*.5+.494);
 function mobiliario(){
  if(typeof obstaculos56==='undefined')return;
  // A sombra usa a base real de cada peça. Os elementos dos pátios já
  // têm sombra própria e ficam fora deste lote.
  const tipos=['poste','semaforo','jardineira','banco','lixeira','bandeira'];
  for(const {tipo,x,z,w,d} of obstaculos56.inventario()){
   if(!tipos.includes(tipo)||x< -410.6)continue;
   const beira=x>10,y=beira?.172:.15,haste=tipo==='poste'||tipo==='semaforo';
   const base=y+(haste&&!beira?.018:.004);
   if(tipo==='banco'){
    for(const s of lados)placa(recape,plano,x,z+s*.836,1.34,.89,base,0xffffff,parte(3))
   }else placa(recape,plano,x,z,w*1.31+.83,d*1.29+.85,base,0xffffff,parte(3));
   if(!haste)continue;
   const u=tipo==='poste'?.386:.331,t=base+.031;
   placa(ferragem,plano,x,z,u,u,t,0x42474b);
   for(const a of lados){
    const f=z+a*u*.5,j=x+a*u*.5;
    ferragem([x-u*.5,y-.086,f],[x+u*.5,y-.086,f],[x+u*.5,t,f],[x-u*.5,t,f],0x36383a);
    ferragem([j,y-.086,z-u*.5],[j,y-.086,z+u*.5],[j,t,z+u*.5],[j,t,z-u*.5],0x444449);
    for(const b of lados){
     const i=x+a*(u*.5-.045),k=z+b*(u*.5-.045);
     placa(ferragem,plano,i,k,.053,.053,t+.002,0x242328);
     placa(ferragem,plano,i,k,.032,.032,t+.005,0xb6ad99)
    }
   }
  }
 }
 function servicos(p,afastar,entradas,eixo){
  for(const l of lados){
   const original=semente;
   for(let j=0;j<4;j++){
    const v=(sorte()-.5)*62;
    if(entradas[l].some(o=>Math.abs(o.v-v)<o.largura/2+1.7)||Math.abs(Math.abs(v)-22)<1.17)continue;
    const a=v-.41-sorte()*.31,b=v+.41+sorte()*.29;
    const ponto=(z,d)=>p(l*(10+afastar[l](z)-d),z,.014);
    const k=Math.floor(sorte()*4);
    metal(ponto(a,.453),ponto(a,.024),ponto(b,.024),ponto(b,.453),
      j%2?0xd6c9b0:0xffe9c8,recorte(256+k*64,914,64,108))
   }
   semente=original;
   // O eixo norte-sul já possui grelhas e tampas em mundo.js.
   for(const v of eixo?[-29+sorte()*6,13+sorte()*17]:[-22,22]){
    if(entradas[l].some(o=>Math.abs(o.v-v)<o.largura/2+1.6))continue;
    const d=afastar[l](v)+10;
    if(eixo||d>10.27)placa(metal,p,l*(d-.283),v,.49,.91,.016,0xede6dd,recorte(768,768,256,256));
    const a=p(l*(d-.004),v-.59,.047),b=p(l*(d-.004),v+.59,.047);
    ferragem(a,b,p(l*(d-.004),v+.59,.123),p(l*(d-.004),v-.59,.123),0x302c29);
    for(const s of lados)placa(detalhe,p,l*(d+.12),v+s*.586,.19,.046,.17,0x554d46)
   }
  }
  const u=eixo?(sorte()<.5?-1:1)*(2.42+sorte()*1.61):6.8,v=eixo?(sorte()-.5)*46:-3;
  if(eixo)placa(metal,p,u,v,.856,.856,.017,0xf2eade,recorte(512,768,256,256));
  placa(recape,p,u,v,1.79,1.79,.005,0xffffff,parte(3));
  if(sorte()<.44)placa(recape,p,u,v,1.76+sorte(),1.62+sorte(),.006,0xffffff,parte(1));
  if(sorte()<.71){
   const a=(sorte()<.5?-1:1)*(2.41+5.08*sorte());
   const b=(sorte()<.5?-1:1)*(9+13*sorte());
   placa(recape,p,a,b,.93+2.15*sorte(),2.45+6.41*sorte(),.005,0xffffff,parte(sorte()<.5?0:1))
  }
  if(sorte()<.31)placa(recape,p,0,5+(sorte()-.5)*36,18.96,.36+sorte()*.65,.006,0xffffff,parte(2))
 }
 // As setas ficam nas faixas laterais e deixam a guia luminosa do GPS livre.
 function seta(p,l,f,v,direita){
  const q=(u,z,y)=>p(l*(7.12+u),v+f*z,y);
  placa(tinta,q,0,-.31,.25,3.38,.012,branco);
  tinta(q(-.66,1.15,.012),q(0,2.43,.012),q(.66,1.15,.012),q(0,1.32,.012),branco);
  if(direita){
   tira(tinta,q,.08,-.74,.88,.08,.205,.012,branco);
   tinta(q(.55,.28,.012),q(1.37,.28,.012),q(1.04,-.46,.012),q(.92,-.03,.012),branco)
  }
 }
 function zebrados(p,eixo,rua,centro,paradas,via,entradas){
  const {mar,anel,central,vila,faixa,ilha,desvio,id}=via;
  estatistica[mar?'orla':anel?'anel':vila?'ruas':'avenidas']++;
  const q=(u,v,y)=>p(desvio(v)+u,v,y);
  const largura=v=>Math.max(.02,faixa(v)-.105);
  // O eixo das vias principais abre aos poucos para receber a ilha baixa.
  // O desvio e a pintura voltam à tangente antes das travessias.
  const n=mar||central?36:22;
  for(let j=0;j<n;j++){
   const a=70*j/n-35,b=70*(j+1)/n-35;
   for(const lado of lados){
    const u=lado*faixa(a),v=lado*faixa(b),w=anel?.066:.058;
    sinal(q(u-w,a,.012),q(u+w,a,.012),q(v+w,b,.012),q(v-w,b,.012),ouro)
   }
   if(mar&&ilha((a+b)/2)>.02){
    calcetaria(q(-largura(a),a,.007),q(largura(a),a,.007),
     q(largura(b),b,.007),q(-largura(b),b,.007),0xd2c4ab,banda(0,1,a/2.36,b/2.36))
   }
  }
  if(central)for(let i=-27;i<28;i+=2.15){
   const w=largura(i);
   if(w>.19)tira(sinal,q,-w+.04,i-w,w-.04,i+w,.138,.011,ouro)
  }
  const olhos=anel?6:mar?7.5:10;
  for(let i=-30;i<31;i+=olhos){
   const u=faixa(i)>.41?faixa(i)-.073:0;
   for(const lado of u?[1,-1]:[1]){
    placa(ferragem,q,lado*u,i,.178,.195,.026,0xa29279);
    placa(lente,q,lado*u,i,.123,.098,.034,0xfff6e9)
   }
  }
  for(const l of lados){
   const d=eixo?l:-l;
   const remate=eixo?centro+50*d===0||centro+50*d===-400:Math.abs(centro+50*d)===300;
   const aberta=eixo?Math.abs(rua)===300:rua===0||rua===-400;
   const pertoOnibus=!eixo&&rua===0&&l===1&&paradas.some(q=>Math.abs(q.z-centro-d*24)<8);
   const lateral=eixo?(l>0?rua<300:rua> -300):(l>0?rua<0:rua> -400);
   const vSeta=d*(23.7+Math.sin(id*.83)*2.7);
   if(!remate&&!pertoOnibus&&(!aberta||lateral||centro===150)&&!entradas[l].some(o=>Math.abs(o.v-vSeta)<6))
    seta((u,v,y)=>p(.46*desvio(v)+u,v,y),l,d,vSeta,lateral);
   const passo=anel?10.4:vila?6.21:mar?8.34:7.39;
   const comprimento=anel?3.69:vila?2.08:2.98;
   const lateralFaixa=v=>desvio(v)*.81+l*(4.91+ilha(v)*.16);
   for(let i=-31.5+(id%5)*.48;i<=32;i+=passo){
    const a=i-comprimento/2,b=i+comprimento/2;
    tira(sinal,p,lateralFaixa(a),a,lateralFaixa(b),b,.143,.011,branco)
   }
   // Sem passeio atrás da mureta, a via periférica recebe uma aproximação
   // com acostamento e balizadores em vez de faixas para pedestres.
   if(anel){
    if(!remate&&lateral){
     placa(sinal,p,l*4.716,d*34.94,8.941,.35,.012,branco);
     for(let i=0;i<3;i++)placa(tinta,p,l*7.08,d*(28.9+i*1.38),3.12,.116,.012,branco)
    }
    continue
   }
   // A Faixa Térmica conserva a travessia centrada a 12,40 m.
   const h=37.6*d;
   const n=mar?15:vila?14:17;
   if(mar&&!remate){
    placa(concreto,p,0,h,18.79,3.51,.006,0xad6a50,banda(0,5,.03,.97));
    for(const j of lados)placa(tinta,p,0,h+j*1.71,18.79,.083,.012,branco)
   }
   for(let i=0;i<n;i++){
    const u=(i-(n-1)/2)*(18.86/n);
    const cor=sorte()<.25?0xe9e1cc:branco;
    placa(sinal,p,u,h,(vila?.59:mar?.557:.5),(vila?2.48:2.89)+(sorte()-.5)*.086,.012,cor)
   }
   placa(sinal,p,l*4.716,d*34.94,8.941,.35,.012,branco);
   estatistica.travessias++
  }
 }
 function borda(p,l,afastar,entradas,paradas){
  const cortes=entradas.map(o=>{
   const meia=o.largura/2+(o.garagem?.47:1.7);
   return [o.v-meia,o.v+meia]
  });
  for(const v of paradas)cortes.push([v-5.83,v+5.83]);
  const vs=[-34.8,34.8,...cortes.flat()].filter(v=>Math.abs(v)<=34.8);
  for(let i=-31.5;i<=31.5;i+=1.5)vs.push(i);
  vs.sort((a,b)=>a-b);
  for(let i=1;i<vs.length;i++){
   const a=vs[i-1],b=vs[i];
   if(b-a<.001||cortes.some(([u,v])=>(a+b)/2>u&&(a+b)/2<v))continue;
   tira(sinal,p,l*(9.24+afastar(a)*.78),a,l*(9.24+afastar(b)*.78),b,.124,.011,branco)
  }
 }
 const paradas=paradasOrla.pontos;
 for(const eixo of [false,true]){
  const vias=eixo?roadsZ:roadsX,transversais=eixo?roadsX:roadsZ;
  for(const rua of vias)for(let j=1;j<transversais.length;j++){
   const centro=transversais[j]-50,p=corredor(eixo,rua,centro);
   const entradas={},afastar={},via=ruasCosta57.perfil(eixo,rua,centro);
   for(const l of lados){
    const serve=!eixo&&rua===0&&l===1;
    const temQuadra=rua!==(l<0?vias[0]:vias.at(-1));
    entradas[l]=dados.filter(o=>o.eixo===eixo&&o.rua===rua&&o.lado===l&&Math.abs(o.v-centro)<40)
     .map(o=>({...o,v:o.v-centro}));
    afastar[l]=temQuadra?calcada(eixo,rua,centro,l,p,entradas[l],via):()=>0;
    borda(p,l,afastar[l],entradas[l],serve?paradas.map(o=>o.z-centro):[])
   }
   servicos(p,afastar,entradas,eixo);
   zebrados(p,eixo,rua,centro,paradas,via,entradas)
  }
 }
 orla(paradas);mureta();nomes();pontosOnibus(paradas);mobiliario();
 finalizar();
 raiz.userData.vias56=estatistica;
 function atualizar(){
  olho.color.setHex(noite?0xffbb47:0xf9b75a);
 }
 return {atualizar}
}
