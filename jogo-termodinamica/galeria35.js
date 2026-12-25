'use strict';
// Elevatória da Costa Clara. Tudo pertence à raiz local. As luzes da cena,
// os cinco terminais e a superfície refletora ficam a cargo da operação.
const galeria35=(()=>{
 function criar(){
  const V=T.Vector3,pi=Math.PI,lotes=[],rotores=[],avisos=[];
  function grupo(p,nome,x=0,y=0,z=0){
   const o=new T.Group();o.name=nome;o.position.set(x,y,z);if(p)p.add(o);return o;
  }
  const raiz=grupo(null,'Elevatória'),alto=grupo(raiz,'Cobertura'),fundo=grupo(raiz,'Poços'),
    linha=grupo(fundo,'Umidade');
  // Acabamentos em escala métrica. O ruído só pertence a este salão.
  let estado=890113;
  function rnd(){estado=(Math.imul(1664525,estado)+1013904223)>>>0;return estado/4294967296}
  function mapa(w,h,pintar){
   const c=document.createElement('canvas');c.width=w;c.height=h;pintar(c.getContext('2d'),w,h);
   const m=new T.CanvasTexture(c);m.colorSpace=T.SRGBColorSpace;m.anisotropy=4;
   m.wrapS=m.wrapT=T.RepeatWrapping;return m;
  }
  function granulo(c,w,h,n){
   for(let i=0;i<n;i++){
    c.fillStyle=i%3?'#1c21232a':'#f2ebce29';
    c.fillRect(rnd()*w,rnd()*h,1+3*rnd(),1+rnd()*3);
   }
  }
  function preencher(c,cor,x,y,w,h){c.fillStyle=cor;c.fillRect(x,y,w,h)}
  const concreto=mapa(1024,1024,(c,w,h)=>{
   preencher(c,'#aaa89c',0,0,w,h);
   for(let n=0;n<210;n++){
    const x=w*rnd(),y=h*rnd(),r=20+rnd()*187;
    const g=c.createRadialGradient(x,y,0,x,y,r);
    g.addColorStop(0,n%2?'#4e53502e':'#fff7dc24');g.addColorStop(1,'#444a4700');
    preencher(c,g,x-r,y-r,2*r,2*r);
   }
   for(let i=0;i<4;i++)for(let j=0;j<4;j++){
    const x=i*256,y=j*256;
    preencher(c,rnd()<.5?'#48504b12':'#ebe2c50f',x,y,256,256);
    preencher(c,'#404849b8',x,y,256,2);preencher(c,'#e5e3ca98',x,y+2,256,1);
    preencher(c,'#565859b1',x,y,2,256);preencher(c,'#dbd5be96',x+2,y,1,256);
    for(const u of [31,225])for(const v of [42,216]){
     preencher(c,'#e8dcca',x+u,y+v+2,5,5);
     preencher(c,'#565c58',x+u,y+v,5,5);
    }
    for(let k=0;k<11;k++){
     const a=x+rnd()*246,d=19+rnd()**2*388;
     const g=c.createLinearGradient(a,y,a,y+d);
     g.addColorStop(0,k%2?'#3f443d36':'#7056422e');g.addColorStop(1,'#4b4f4500');
     preencher(c,g,a,y+2,2+rnd()**2*21,d);
    }
   }
   granulo(c,w,h,42000);
  });
  const chapa=mapa(512,512,(c,w,h)=>{
   const g=c.createLinearGradient(0,0,w,0);
   for(const [p,cor] of [[0,'#553c18'],[.065,'#f5b735'],[.09,'#664718'],[.146,'#ce922b'],
      [.52,'#e6ac3f'],[.85,'#c68927'],[.91,'#78521b'],[.945,'#f5ad2b'],[1,'#483516']])g.addColorStop(p,cor);
   preencher(c,g,0,0,w,h);
   for(let i=0;i<16;i++)for(let j=0;j<16;j++){
    const a=i*32+16,b=j*32+16;
    c.save();c.translate(a,b);c.rotate((i+j)%2?pi/4:-pi/4);
    preencher(c,'#433d2c8f',-12,-1,24,6);preencher(c,'#ffda77c6',-12,-3,24,3);c.restore();
   }
   for(const x of [10,468]){
    preencher(c,'#212a2e',x,0,34,h);
    for(let j=0;j<8;j++){
     c.save();c.translate(x,j*64);c.transform(1,-.76,0,1,0,0);
     preencher(c,'#ffbf3e',0,0,34,32);c.restore();
    }
   }
   for(let i=0;i<420;i++)preencher(c,'#51463442',rnd()*w,rnd()*h,2+rnd()*19,1+rnd()*2);
   granulo(c,w,h,6800);
   preencher(c,'#43372b',0,0,w,3);preencher(c,'#ffe2a7',0,3,w,1);
   for(const x of [55,457])for(const y of [14,498]){
    c.beginPath();c.arc(x,y,5,0,2*pi);c.fillStyle='#463929';c.fill();
    preencher(c,'#baaa86',x-3,y-3,6,5);
   }
  });
  const metal=mapa(512,512,(c,w,h)=>{
   preencher(c,'#dedede',0,0,w,h);granulo(c,w,h,15300);
   for(let i=0;i<2400;i++){
    const x=rnd()*w,y=rnd()*h;
    preencher(c,i%2?'#443b3047':'#fff7da55',x,y,1+rnd()**3*29,1+rnd());
   }
   for(let i=0;i<36;i++)preencher(c,'#9e795642',rnd()*w,rnd()*h,1+rnd()*4,4+rnd()*36);
  });
  const placas=mapa(2048,1024,(c,w,h)=>{
   preencher(c,'#112a37',0,0,w,h);
   function faixa(y,h,txt,tamanho,fundo,letra){
    preencher(c,fundo,0,y,w,h);
    c.textAlign='center';c.textBaseline='middle';c.fillStyle=letra;c.font='900 '+tamanho+'px Arial';
    c.fillText(txt,w/2,y+h*.543,w*.944);
   }
   faixa(0,300,'ELEVATÓRIA',260,'#0c3340','#fff0c8');
   faixa(300,255,'COSTA CLARA',208,'#00747b','#e7faf4');
   faixa(555,244,'SALA DE BOMBAS',195,'#113a47','#f2eac8');
   faixa(799,225,'ACESSO TÉCNICO',169,'#e1a32a','#1d2930');
   granulo(c,w,h,18000);
  });
  const luzZenital=mapa(512,256,(c,w,h)=>{
   const g=c.createLinearGradient(0,0,0,h);
   g.addColorStop(0,'#99ccd7');g.addColorStop(.62,'#e2edf0');g.addColorStop(1,'#ffedbe');
   preencher(c,g,0,0,w,h);granulo(c,w,h,3600);
   for(let i=0;i<170;i++)preencher(c,'#23344514',rnd()*w,0,.5+rnd()*3,rnd()*h);
  });
  const contato=mapa(256,256,(c,w,h)=>{
   const g=c.createRadialGradient(128,128,0,128,128,127);
   g.addColorStop(0,'#06121be8');g.addColorStop(.45,'#081619ae');g.addColorStop(1,'#0b101200');
   preencher(c,g,0,0,w,h);
  });
  const janelaLuz=mapa(512,512,(c,w,h)=>{
   c.translate(101,0);c.transform(1,0,-.18,1,0,0);
   for(let i=0;i<6;i++)for(let j=0;j<4;j++){
    const x=8+65*i,y=16+121*j;
    const g=c.createLinearGradient(x,y,x+55,y+110);
    g.addColorStop(0,'#fff6da47');g.addColorStop(1,'#ffd89022');
    preencher(c,g,x,y,57,109);
   }
  });
  function lote(p,nome,m,escala){
   const l={p,nome,m,escala,v:[],n:[],c:[],uv:[],i:[]};lotes.push(l);return l;
  }
  function fosco(map=null,brilho=0x1b1b1b){
   return new T.MeshPhongMaterial({map,vertexColors:true,specular:brilho,shininess:34});
  }
  function simples(map=null){return new T.MeshBasicMaterial({map,vertexColors:true})}
  const parede=lote(raiz,'Concreto',fosco(concreto),6),base=lote(fundo,'Reservatórios',fosco(concreto),6),
   mancha=lote(linha,'Borda úmida',fosco(concreto),6),piso=lote(raiz,'Passarelas',fosco(chapa,0x56514a)),
   aco=lote(raiz,'Estrutura',fosco(metal,0x464644),1.6),tubos=lote(raiz,'Tubulações',fosco(metal,0x65605b),1.4),
   trilho=lote(raiz,'Guarda-corpos',fosco(metal,0x575452),1.25),nome=lote(raiz,'Sinalização',simples(placas)),
   acesa=lote(raiz,'Arandelas',simples()),vidro=lote(raiz,'Vitrais',simples(luzZenital)),
   placasEstado=lote(raiz,'Testemunhos',simples()),tesoura=lote(alto,'Treliças',fosco(metal),2.4),
   claraboia=lote(alto,'Claraboias',simples(luzZenital)),lampada=lote(alto,'Pendentes',simples());
  const oclusao=lote(raiz,'Sombras de contato',new T.MeshBasicMaterial({
   map:contato,vertexColors:true,transparent:true,depthWrite:false
  }));
  const feixes=lote(raiz,'Luz filtrada',new T.MeshBasicMaterial({
   map:janelaLuz,vertexColors:true,transparent:true,depthWrite:false,blending:T.AdditiveBlending
  }));
  const mar=0x14737c,oceano=0x0e5660,ferro=0x26404b,inox=0xb3bec0,zinco=0x708594,
    cinza=0x495b60,azul=0x225381,escuro=0x172a30,amarelo=0xffba30,mel=0xde9020,
    calor=0xc94223,bronze=0xb68345,preto=0x121b21,branco=0xffffff;
  const matriz=new T.Matrix4(),inversa=new T.Matrix3(),q=new T.Quaternion(),eixo=new V(0,1,0),
   cor=new T.Color(),v=new V(),n=new V(),cubo=new T.BoxGeometry(),plano=new T.PlaneGeometry(),formas=new Map();
  function forma(k,criar){
   if(!formas.has(k))formas.set(k,criar());
   return formas.get(k);
  }
  function incluir(l,g,c,x,y,z,a,b,d,rx=0,ry=0,rz=0,linhas){
   if(rx!==null)q.setFromEuler(new T.Euler(rx,ry,rz));
   matriz.compose(new V(x,y,z),q,new V(a,b,d));inversa.getNormalMatrix(matriz);
   const ini=l.v.length/3,{position:P,normal:N,uv:UV}=g.attributes;
   cor.set(c);
   for(let j=0;j<P.count;j++){
    v.fromBufferAttribute(P,j).applyMatrix4(matriz);n.fromBufferAttribute(N,j).applyNormalMatrix(inversa);
    l.v.push(v.x,v.y,v.z);l.n.push(n.x,n.y,n.z);l.c.push(cor.r,cor.g,cor.b);
    if(linhas)l.uv.push((linhas[3]||0)+UV.getX(j)*linhas[0],linhas[1]+UV.getY(j)*linhas[2]);
    else if(l.escala){
     const a=Math.abs(n.x),b=Math.abs(n.y),d=Math.abs(n.z);
     l.uv.push((a>Math.max(b,d)?v.z:v.x)/l.escala,(b>Math.max(a,d)?v.z:v.y)/l.escala);
    }
   }
   for(const k of g.index.array)l.i.push(ini+k);
  }
  function bloco(l,c,x,y,z,a,b,d,rx=0,ry=0,rz=0){
   incluir(l,cubo,c,x,y,z,a,b,d,rx,ry,rz);
  }
  function tubo(l,c,x,y,z,r,h,e='y',k=12,aberto=false){
   const g=forma((aberto?'o':'c')+k,()=>new T.CylinderGeometry(1,1,1,k,1,aberto));
   incluir(l,g,c,x,y,z,r,h,r,e==='z'?pi/2:0,0,e==='x'?pi/2:0);
  }
  function tirante(l,c,a,b,r){
   const d=b.clone().sub(a),h=d.length(),m=a.clone().lerp(b,.5);
   q.setFromUnitVectors(eixo,d.normalize());
   const g=l===tesoura?forma('o8',()=>new T.CylinderGeometry(1,1,1,8,1,true)):
    forma('c8',()=>new T.CylinderGeometry(1,1,1,8));
   incluir(l,g,c,m.x,m.y,m.z,r,h,r,null);
  }
  function aro(l,c,x,y,z,r,s,e='z',k=24){
   const lados=s<.025?4:6;
   const g=forma(['a',s/r,k,lados].join(),()=>new T.TorusGeometry(1,s/r,lados,k));
   incluir(l,g,c,x,y,z,r,r,r,e==='y'?pi/2:0,e==='x'?pi/2:0);
  }

  function lamina(l,c,x,y,z,a,b,ry=0,rx=0,linhas=[1,0,1]){
   incluir(l,plano,c,x,y,z,a,b,1,rx,ry,0,linhas);
  }
  function letreiro(x,y,z,w,h,ry,ini,fim){
   lamina(nome,branco,x,y,z,w,h,ry,0,[1,1-(fim-3)/1024,(fim-ini-6)/1024]);
  }
  // Piso técnico rebaixado nas margens. As quatro cavidades param exatamente
  // nos limites das passarelas, sem faces coplanares sobrepostas.
  for(const s of [-1,1]){
   bloco(parede,0xb7c3c0,s*12,-.56,0,6,.52,38);
   bloco(parede,0xa4b3b2,0,-.56,s*16,18,.52,6);
  }
  bloco(base,0x43545a,0,-4,0,30,2,38);
  for(const x of [-8,0,8])bloco(base,0x7b9796,x,-1.716,0,2,2.968,26);
  for(const x of [-4,4])for(const z of [-12,0,12])bloco(base,0x7b9796,x,-1.716,z,6,2.968,2);
  function trecho(x,z,w,h,lateral){
   bloco(aco,ferro,x,-.144,z,w,.176,h);
   bloco(aco,mel,x,-.032,z,w,.052,h);
   // Colunas do piso em folhas de aço de 2 m, sem faixa dupla nos encontros.
   if(lateral)incluir(piso,plano,branco,x,0,z,2,w,1,-pi/2,0,pi/2,[1,0,w/2]);
   else{
    for(const centro of [-6,6])lamina(piso,branco,x,0,centro,2,10,0,-pi/2,[1,0,5]);
    for(const centro of [-12,0,12])lamina(piso,branco,x,0,centro,2,2,0,-pi/2,[.736,0,1,.132]);
   }
   for(const s of [-1,1]){
    bloco(aco,escuro,x+(lateral?0:s*.915),-.19,z+(lateral?s*.915:0),lateral?w:.113,.127,lateral?.113:h);
   }
  }
  for(const x of [-8,0,8])trecho(x,0,2,26,false);
  for(const x of [-4,4])for(const z of [-12,0,12])trecho(x,z,6,2,true);
  const postes=new Set();
  function grade(x,z,fimX,fimZ){
   const a=new V(x,0,z),b=new V(fimX,0,fimZ),d=a.distanceTo(b),N=Math.ceil(d/2.18);
   const horizontal=z===fimZ;
   bloco(trilho,mel,(x+fimX)/2,.088,(z+fimZ)/2,horizontal?d:.05,.174,horizontal?.05:d);
   for(const h of [.533,1.017])tirante(trilho,amarelo,new V(x,h,z),new V(fimX,h,fimZ),h>.8?.038:.024);
   for(let i=0;i<=N;i++){
    const p=a.clone().lerp(b,i/N);
    const id=p.x.toFixed(3)+','+p.z.toFixed(3);
    if(postes.has(id))continue;postes.add(id);
    tubo(trilho,amarelo,p.x,.527,p.z,.033,1.034,'y',8,true);
    bloco(trilho,cinza,p.x,.034,p.z,.103,.068,.105);
    tubo(trilho,cinza,p.x,.964,p.z,.04,.04,'y',8);
   }
  }
  for(const x of [-4,4])for(const z of [-6,6])for(const s of [-1,1]){
   grade(x+3.062*s,z-5.062,x+3.062*s,z+5.062);
   grade(x-3.062,z+5.062*s,x+3.062,z+5.062*s);
   bloco(mancha,0x3d6461,x+2.996*s,0,z,.012,.135,10);
   bloco(mancha,0x3d6461,x,0,z+4.996*s,6,.135,.012);
   // Régua sem algarismos. Cada divisão é um decímetro acima do fundo y = -3.
   bloco(base,0x12333d,x+2.983*s,-1.59,z-3*s,.029,2.711,.33);
   for(let i=1;i<=27;i++)bloco(base,i%5?0xe1ebe1:0xffce48,x+2.96*s,-3+.1*i,z-3*s,.027,.028,i%5?.144:.306);
  }
  for(const x of [-4,4])for(const z of [-10.43,10.43]){
   tubo(base,0x536e71,x,-2.835,z,.196,.331,'y',16);
   tubo(base,0x95a5a3,x,-2.666,z,.289,.102,'y',20);
   tubo(base,0x142b32,x,-2.614,z,.174,.018,'y',16);
  }
  for(const s of [-1,1]){
   const x=s*8.935;
   for(const [u,b] of [[-12.935,-7.755],[-6.245,6.245],[7.755,12.935]])grade(x,u,x,b);
   grade(.755*s,-12.935,x,-12.935);
  }
  grade(-8.935,12.935,8.935,12.935);
  // Paredes de concreto moldado, friso cerâmico, pilares de grande seção e
  // janelas altas com brises. A altura livre para o operador é de 7,4 m.
  for(const s of [-1,1]){
   const ay=-s*pi/2,az=s<0?0:pi;
   bloco(parede,branco,s*15.2,5.75,0,.4,12.5,38.8);
   bloco(parede,0xecebe6,0,5.75,s*19.2,30,12.5,.4);
   bloco(parede,0x48605c,14.955*s,.069,0,.114,.74,38);
   bloco(parede,0x48605c,0,.069,s*18.955,30,.74,.114);
   for(const [h,c,b] of [[2.66,mar,.447],[2.976,mel,.067],[8.83,ferro,.219]]){
    bloco(aco,c,s*14.89,h,0,.05,b,38);bloco(aco,c,0,h,s*18.89,30,b,.05);
   }
   for(let j=-3;j<=3;j++){
    const z=j*6;
    lamina(oclusao,branco,13.972*s,-.289,z,2.378,4.173,0,-pi/2);
    bloco(parede,0xe5e2da,14.625*s,5.544,z,.732,11.6,.66);
    bloco(parede,0x939d98,14.53*s,.55,z,.883,1.699,.98);
    bloco(parede,0x80949c,14.366*s,8.132,z,1.24,.606,.96);
    bloco(aco,ferro,14.429*s,8.887,z,1.332,.232,.821);
    for(let i=0;i<5;i++)bloco(aco,i%2?amarelo:ferro,s*14.077,.317+i*.183,z,.079,.184,.982);
    if(j%2===0){
     bloco(aco,escuro,14.23*s,4.233,z,.186,.408,.837);
     bloco(acesa,0xffcb76,14.119*s,4.206,z,.087,.248,.667);
     for(const zz of [-.21,0,.21])bloco(aco,ferro,14.063*s,4.2,z+zz,.027,.29,.023);
    }
    if(j===3)continue;
    const janela=z+3;
    if(s>0)lamina(feixes,branco,11.947,-.282,janela,5.323,5.816,0,-pi/2);
    bloco(aco,escuro,s*14.935,6.518,janela,.091,2.761,5.291);
    lamina(vidro,0xb5dcde,s*14.872,6.518,janela,5.118,2.531,ay);
    for(let k=-3;k<=3;k++)bloco(aco,ferro,14.808*s,6.521,janela+.761*k,.136,2.596,.072);
    for(let k=-2;k<=2;k++)bloco(aco,ferro,14.811*s,6.512+.523*k,janela,.172,.044,5.228,0,0,.13*s);
    for(let k=0;k<3;k++)bloco(parede,0xcdd4d0,14.72*s,7.265+.324*k,janela,.467,.079,5.26,0,0,.26*s);
   }
   for(const x of [-12,-6,6,12]){
    bloco(parede,0xc4ccc7,x,5.595,s*18.761,.821,11.76,.51);
    bloco(parede,0x8a9e99,x,.52,s*18.672,1.057,1.64,.684);
    bloco(aco,ferro,x,8.192,s*18.49,.924,.242,.914);
   }
   // Em cada ponta, portas de manutenção com moldura laranja e luz de verga.
   for(const x of [-8.86,8.86]){
    lamina(oclusao,branco,x,-.292,17.939*s,6.13,3.68,0,-pi/2);
    bloco(aco,escuro,x,1.69,s*18.752,4.512,4.02,.35);
    bloco(aco,zinco,x,1.594,s*18.535,4.047,3.78,.11);
    for(let j=0;j<17;j++)bloco(aco,cinza,x,.04+j*.194,s*18.455,3.993,.035,.071);
    for(const u of [-1,1])bloco(aco,calor,x+2.124*u,1.69,s*18.474,.152,4.052,.308);
    bloco(aco,calor,x,3.632,s*18.445,4.433,.202,.306);
    bloco(acesa,0xffd994,x,3.862,s*18.393,2.271,.092,.239);
    letreiro(x,2.345,s*18.389,3.072,.357,az,799,1024);
    // Balizadores da área técnica e dreno no piso rebaixado.
    for(const d of [-1,1]){
     const p=x+1.891*d;
     tubo(aco,ferro,p,-.199,s*17.444,.194,.187);
     tubo(aco,mel,p,.272,s*17.444,.103,1.082);
     for(const h of [.512,.727])tubo(aco,escuro,p,h,s*17.444,.107,.096);
    }
    bloco(aco,preto,x,-.292,s*16.983,3.236,.015,.346);
    for(let i=-12;i<=12;i++)bloco(aco,zinco,x+.126*i,-.28,s*16.983,.064,.02,.335);
   }
   lamina(feixes,branco,9.03,5.629,18.855*s,5.585,3.397,az);
   // Identidade pintada sobre esmalte escuro, visível do outro lado do salão.
   bloco(aco,ferro,0,6.18,s*18.66,11.55,3.47,.419);
   bloco(aco,zinco,0,6.18,s*18.423,11.259,3.18,.076);
   bloco(aco,escuro,0,6.18,s*18.344,11.111,3.01,.094);
   letreiro(0,6.737,s*18.279,10.852,1.657,az,s<0?0:555,s<0?300:799);
   letreiro(0,5.316,s*18.279,6.14,.799,az,300,555);
   for(const a of [-1,1]){
    bloco(aco,amarelo,4.269*a,5.308,18.27*s,1.914,.064,.014);
   }
   for(const x of [-4,0,4]){
    bloco(aco,escuro,x,8.063,s*17.95,1.371,.204,.539);
    bloco(acesa,0xffedbf,x,7.937,s*17.956,1.168,.067,.313);
   }
  }
  // Linhas de recalque, retornos e montantes curvos. Os cotovelos usam
  // um arco circular real para a transição entre trechos ortogonais.
  function cotovelo(c,x,y,z,r,a,rx,ry,rz){
   const g=forma('curva'+a/r,()=>new T.TorusGeometry(1,a/r,12,12,pi/2));
   incluir(tubos,g,c,x,y,z,r,r,r,rx,ry,rz);
  }
  function uniao(x,y,z,r,e,parafusos=false){
   const lados=r<.24?12:18;
   tubo(tubos,zinco,x,y,z,r*1.303,.177,e,lados);
   tubo(tubos,ferro,x,y,z,r*1.332,.039,e,lados,true);
   if(parafusos)for(let i=0;i<8;i++){
    const a=pi*i/4,u=Math.sin(a)*r*1.138,w=Math.cos(a)*r*1.138;
    tubo(tubos,inox,x+(e==='x'?0:u),y+(e==='y'?0:w),z+(e==='z'?0:e==='x'?u:w),.036,.234,e,6);
   }
  }
  for(const s of [-1,1]){
   for(const [h,r,c] of [[3.876,.342,mar],[4.978,.209,calor],[5.568,.092,mel]]){
    const x=(c===mar?13.067:c===calor?13.828:14.175)*s;
    tubo(tubos,c,x,h,0,r,34.2,'z',18,true);
    for(const z of [-15,-9,-3,3,9,15]){
     uniao(x,h,z,r,'z',r>.3&&Math.abs(z)===9);
     tubo(tubos,c===mar?branco:zinco,x,h,z+.25,r+.009,.082,'z',18,true);
    }
    for(const u of [-1,1]){
     // Centro do arco no plano y-z, com desnível de 0,75 m.
     cotovelo(c,x,h-.75,u*17.1,.75,r,0,-u*pi/2,0);
     tubo(tubos,c,x,(h-1.05)/2,u*17.85,r,h-.45,'y',18,true);
     uniao(x,.86,u*17.85,r,'y');
    }
   }
   for(const z of [-12,0,12]){
    bloco(aco,ferro,13.62*s,3.354,z,2.059,.177,.233);
    tirante(aco,zinco,new V(12.66*s,3.276,z),new V(14.44*s,2.15,z),.085);
    bloco(aco,zinco,13.067*s,3.501,z,.692,.162,.212);
    bloco(aco,ferro,14.316*s,4.684,z,1.373,.133,.156);
    bloco(aco,ferro,14.316*s,5.421,z,.58,.114,.156);
    aro(tubos,zinco,13.067*s,3.876,z,.359,.041);
    aro(tubos,zinco,13.828*s,4.978,z,.231,.034);
   }
   const x2=s*12.416;
   tubo(tubos,azul,x2,1.298,0,.325,7.611,'z',20);
   for(const k of [-1,1]){
    uniao(x2,1.298,k*2.994,.325,'z',true);
    tubo(tubos,zinco,x2,1.817,k*2,.071,.793);
    tubo(tubos,cinza,x2,1.661,k*2,.164,.217);
    tubo(tubos,bronze,x2,1.876,k*2,.111,.216);
    aro(tubos,calor,x2,2.238,k*2,.378,.041,'y');
    tubo(tubos,zinco,x2,2.24,k*2,.082,.09,'y',8);
    for(let a=0;a<2;a++)raioDoVolante(x2,2.238,k*2,a);
   }
   // Colunas de coleta no acesso sul.
   tubo(tubos,oceano,s*4.772,1.022,17.667,.417,2.642,'y',18);
   uniao(s*4.772,1.653,17.667,.417,'y',true);
   cotovelo(oceano,s*3.772,2.343,17.667,1,.417,0,s<0?pi:0,0);
   uniao(s*2.918,3.343,17.667,.417,'x',true);
   tubo(tubos,mar,s*4.21,1.466,-17.653,.342,3.532,'y',18);
   cotovelo(mar,s*3.566,3.232,-17.653,.644,.342,0,s<0?pi:0,0);
   uniao(s*4.21,1.275,-17.653,.342,'y',true);
   uniao(s*2.46,3.876,-17.653,.342,'x',true);
   // Ramal vertical para a caixa de sucção junto aos motores laterais.
   for(const k of [-1,1]){
    tubo(tubos,cinza,s*12.416,.645,k*3.766,.307,1.859,'y',16);
    uniao(s*12.416,.536,k*3.766,.307,'y');
    bloco(aco,ferro,s*12.416,-.151,k*3.766,.894,.288,.931);
   }
  }
  tubo(tubos,oceano,0,3.343,17.667,.417,7.544,'x',18);
  tubo(tubos,mar,0,3.876,-17.653,.342,7.132,'x',18);
  function raioDoVolante(x,y,z,i){bloco(tubos,calor,x,y,z,.739,.043,.04,0,i*pi/2,0)}
  // Montagens locais transformadas em bloco no lote comum. Só as pás
  // dos cinco ventiladores são malhas móveis.
  function orientar(l,inicio,x,z,ang){
   const c=Math.cos(ang),s=Math.sin(ang);
   for(let j=inicio;j<l.v.length;j+=3){
    const ax=l.v[j],az=l.v[j+2],nx=l.n[j],nz=l.n[j+2];
    l.v[j]=x+ax*c+az*s;l.v[j+2]=z+az*c-ax*s;
    l.n[j]=nx*c+nz*s;l.n[j+2]=nz*c-nx*s;
   }
  }
  const posicoes=[[-13.109,7,pi/2],[-13.109,-7,pi/2],[0,-17.695,0],[13.109,-7,-pi/2],[13.109,7,-pi/2]];
  for(const [x,z,ang] of posicoes){
   const idx=rotores.length,inicio=tubos.v.length,indice=placasEstado.v.length;
   const tinta=idx===2?calor:idx%2?azul:mar;
   const h=1.647;
   lamina(oclusao,branco,x,-.287,z,4.824,5.294,0,-pi/2);
   bloco(tubos,cinza,0,-.094,0,3.457,.384,2.508);
   bloco(tubos,ferro,0,.164,0,3.387,.169,2.367);
   for(const s of [-1,1]){
    bloco(tubos,zinco,s*.812,.474,0,.281,.612,1.818);
    bloco(tubos,amarelo,s*1.502,.202,0,.174,.116,2.273);
    for(let j=0;j<4;j++)tubo(tubos,inox,s*1.289,.266,-.864+.556*j,.056,.11,'y',6);
   }
   tubo(tubos,tinta,0,h,-.043,1.104,1.974,'z',32,true);
   for(let k=0;k<28;k++){
    const a=k*pi/14;
    bloco(tubos,tinta,1.122*Math.sin(a),h+1.122*Math.cos(a),-.128,.059,.155,1.546,0,0,-a);
   }
   for(const zz of [-.955,.658]){
    tubo(tubos,ferro,0,h,zz,1.226,.139,'z',32);
    tubo(tubos,inox,0,h,zz+.053,1.233,.026,'z',32);
   }
   tubo(tubos,tinta,0,h,.897,1.165,.313,'z',32);
   tubo(tubos,escuro,0,h,1.058,.97,.039,'z',32);
   aro(tubos,zinco,0,h,1.108,.958,.047,'z',32);
   for(let k=0;k<16;k++){
    const a=k*pi/8;
    tubo(tubos,inox,1.062*Math.sin(a),h+1.062*Math.cos(a),1.087,.051,.086,'z',6);
   }
   const baseMotor=grupo(raiz,'Motor '+idx,x,0,z);baseMotor.rotation.y=ang;
   const rotor=grupo(baseMotor,'Rotor '+idx,0,h,1.127),pas=lote(rotor,'Ventilador '+idx,fosco());
   rotores.push(rotor);
   for(let k=0;k<8;k++){
    const a=k*pi/4;
    bloco(pas,zinco,.497*Math.sin(a),.497*Math.cos(a),0,.181,.714,.056,.14,0,-a+.29);
   }
   tubo(tubos,ferro,0,h,1.194,.246,.188,'z',20);
   tubo(tubos,bronze,0,h,1.286,.146,.081,'z',10);
   for(const r of [.355,.572,.746,.894])aro(tubos,ferro,0,h,1.216,r,.017,'z',24);
   for(let k=1;k<=4;k++)bloco(tubos,ferro,0,h,1.238,1.831,.025,.039,0,0,k*pi/4);
   tubo(tubos,zinco,0,2.981,.042,.477,.332,'y',20);
   tubo(tubos,tinta,0,3.205,.042,.389,.224,'y',20);
   uniao(0,3.282,.042,.384,'y');
   tubo(tubos,mar,0,3.594,.042,.297,.529,'y',18);
   tubo(tubos,mar,-1.472,.541,-.561,.206,1.669,'y',16);
   cotovelo(mar,-1.119,1.375,-.561,.353,.206,0,pi,0);
   tubo(tubos,mar,-1.055,1.728,-.561,.206,.378,'x');
   uniao(-1.472,.579,-.561,.206,'y');
   bloco(tubos,ferro,1.272,1.489,.103,.59,1.363,.728);
   bloco(tubos,zinco,1.272,1.489,.484,.492,1.184,.072);
   for(const yy of [1.252,1.789]){
    tubo(tubos,preto,1.272,yy,.551,.193,.067,'z',16);
    tubo(tubos,branco,1.272,yy,.596,.158,.038,'z',16);
    tirante(tubos,calor,new V(1.272,yy,.621),new V(1.193,yy+.096,.621),.016);
   }
   bloco(tubos,preto,0,2.908,.986,1.269,.279,.188);
   bloco(placasEstado,0xffbb50,0,2.908,1.093,1.148,.171,.037);
   avisos.push([indice,placasEstado.v.length]);
   orientar(tubos,inicio,x,z,ang);orientar(placasEstado,indice,x,z,ang);
  }
  // Lanternins paralelos e tesouras Warren. O conjunto suspenso sai da
  // vista aérea sem tocar nas peças de apoio ou na simulação de água.
  for(const x of [-4.6,4.6]){
   for(let j=0;j<6;j++){
    const z=-15+6*j;
    lamina(claraboia,0xfff1db,x,11.836,z,3.382,5.895,0,pi/2);
    for(let k=-2;k<=2;k++)bloco(tesoura,ferro,x,11.741,z+k,3.511,.15,.065);
    bloco(tesoura,ferro,x,11.75,z,.056,.125,5.96);
   }
   for(const s of [-1,1])bloco(tesoura,ferro,x+1.687*s,11.69,0,.198,.31,36.4);
  }
  for(const s of [-1,1]){
   bloco(tesoura,cinza,s*10.65,11.847,0,8.7,.159,38.03);
   bloco(tesoura,ferro,0,11.818,s*18.5,13,.18,1);
   for(let k=0;k<10;k++)bloco(tesoura,zinco,s*(6.7+.848*k),11.731,0,.118,.126,37.6);
  }
  bloco(tesoura,cinza,0,11.866,0,5.801,.17,38);
  for(let j=-3;j<=3;j++){
   const z=j*6;
   for(const x of [-13.814,13.814])bloco(tesoura,ferro,x,9.628,z,.45,1.75,.357);
   for(const y of [9.104,10.94])bloco(tesoura,ferro,0,y,z,28.373,.208,.284);
   for(let k=-7;k<7;k++){
    const x=2*k,y=k%2?10.93:9.09;
    tirante(tesoura,zinco,new V(x,y,z),new V(x+2,20.02-y,z),.076);
    bloco(tesoura,cinza,x,y,z,.322,.369,.326);
   }
  }
  for(const x of [-7.8,7.8]){
   bloco(tesoura,ferro,x,9.208,0,.143,.286,36.733);
   for(const z of [-6,6]){
    for(const d of [-1,1])tubo(tesoura,escuro,x+d*1.142,8.557,z,.024,1.243);
    bloco(tesoura,ferro,x,7.954,z,3.014,.23,.873);
    for(const d of [-1,0,1])bloco(lampada,0xffeac0,x,7.795,z+d*.241,2.826,.088,.157);
   }
  }
  for(const l of lotes){
   const g=new T.BufferGeometry();
   for(const [k,d,r] of [['position',l.v,3],['normal',l.n,3],['color',l.c,3],['uv',l.uv,2]])
    if(d.length)g.setAttribute(k,new T.Float32BufferAttribute(d,r));
   g.setIndex(l.i);g.computeBoundingSphere();const m=new T.Mesh(g,l.m);m.name=l.nome;
   m.receiveShadow=!!l.m.isMeshPhongMaterial;
   m.castShadow=l===trilho||l===aco||l===tubos||l===tesoura;
   l.p.add(m);l.malha=m;
  }
  const cores=placasEstado.malha.geometry.attributes.color,anteriores=[];
  function atualizar(t,{nivel=.8,ligadas=[],reduzido=false,pronta=false}={}){
   linha.position.y=Math.max(.8,Math.min(2.65,nivel))-3+.037;
   for(let j=0;j<rotores.length;j++){
    const ativa=!!ligadas[j];
    rotores[j].rotation.z=ativa&&!reduzido?t*(1.87+.12*j):0;
    const tinta=pronta?0x73ff9f:ativa?0x47f5e7:0x8c7961;
    if(anteriores[j]===tinta)continue;
    anteriores[j]=tinta;cor.set(tinta);
    const [a,b]=avisos[j];
    for(let i=a;i<b;i+=3)cores.setXYZ(i/3,cor.r,cor.g,cor.b);
    cores.needsUpdate=true;
   }
  }
  function teto(visivel){alto.visible=!!visivel}
  function pocos(visivel){fundo.visible=!!visivel}
  atualizar(0);return {raiz,atualizar,teto,pocos};
 }
 return {criar};
})();
