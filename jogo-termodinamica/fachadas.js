'use strict';
// Fachadas de Costa Clara. Os materiais continuam nos lotes de mundo.js, inclusive
// nas passagens de reflexo. A posição das construções vem das próprias instâncias.
const arquiteturaOrla=(()=>{
 const torres=[],m=new T.Matrix4();
 for(const lote of scene.children){
  if(!lote.isInstancedMesh)continue;
  const tipo=facades.indexOf(lote.material);
  if(tipo<0)continue;
  for(let i=0;i<lote.count;i++){
   lote.getMatrixAt(i,m);
   const e=m.elements,x=e[12],z=e[14];
   if(x< -410||x>0||Math.abs(z)>310)continue;
   torres.push({x,z,w:e[0],h:e[5],d:e[10],tipo,pisos:Math.round(e[5]/3.28),lote,indice:i});
  }
 }
 // Cada letreiro gerado em mundo.js pertence ao mesmo quadrante de 50 m
 // que sua loja. As duas faces de cada lado compartilham o nome escolhido.
 const ocupacao=new Uint8Array(8*12*4);
 if(typeof torres56!=='undefined')for(const {x,z} of torres){
  const i=Math.floor((x+400)/50),j=Math.floor((z+300)/50);
  ocupacao[4*(i+8*j)+3]=255;
 }
 for(const lote of scene.children){
  if(!lote.isInstancedMesh)continue;
  const indice=signs.indexOf(lote.material);
  if(indice<0)continue;
  for(let i=0;i<lote.count;i++){
   lote.getMatrixAt(i,m);
   const e=m.elements;
   if(Math.abs(e[13]-3.26)>.01||e[0]>.5)continue;
   const x=Math.floor((e[12]+400)/50),z=Math.floor((e[14]+300)/50);
   const lado=e[12]>x*50-375?1:0;
   ocupacao[4*(x+8*z)+lado]=x===7&&z===9&&lado===1?4:indice+1;
  }
 }
 const lojas=new T.DataTexture(ocupacao,8,12,T.RGBAFormat);
 lojas.needsUpdate=true;
 let estado=7619921;
 function sorte(){estado=(Math.imul(estado,1664525)+1013904223)>>>0;return estado/4294967296}
 const cor=a=>a[Math.floor(sorte()*a.length)];
 const areia='#e7c995',nogueira='#76452e',aco='#202535',sombra='#0d1926';
 const tecidos=['#cd7442','#917357','#bb9554','#273947','#7d9983','#695f64','#e5cab0','#161e2c','#dcd0a2'];
 function ret(c,t,x,y,w,h){c.fillStyle=t;c.fillRect(x,y,w,h)}
 // Os quatro corredores comerciais compartilham um painel leve de letreiros.
 // Os três endereços de destaque aparecem uma só vez, sempre na fachada leste.
 const catalogo=[
  ['CAFÉ BRISA','CAFÉS ESPECIAIS','#113b37','#fff0ce','#eab572','Georgia'],
  ['NEVE TROPICAL','SORVETES DE FRUTA','#006378','#fff7dc','#ff94a3','Trebuchet MS'],
  ['CASA DO CACAU','CHOCOLATES FINOS','#3b1622','#ffde9f','#e3a55b','Georgia'],
  ['SAL DO MAR',1,'#124e68','#f6da98'],['JANGADA',6,'#983a27','#fff6d2'],['FLORESTA',0,'#36533a','#ffeac7'],
  ['CORAL',1,'#b54446','#fff5e8'],['Azulejo',2,'#215087','#f3e0c2'],['LITORAL',1,'#eacb95','#163544'],
  ['S E D A',1,'#252c36','#eac59c'],['Ofício',2,'#70322c','#ffe6b2'],['VÉRTICE',4,'#2e453e','#fad3a2'],
  ['LÍRIO',1,'#876174','#fff0e3'],['MIOLO',6,'#f0dab1','#662717'],['DOMO',2,'#203757','#d0dcec'],
  ['PALMEIRA',0,'#214934','#ffddae'],['Cais',4,'#2c4050','#cff6e8'],['FIO DE OURO',1,'#452c26','#ffdb97'],
  ['Alvorada',6,'#a74126','#ffebc0'],['JATOBÁ',4,'#584225','#e4dcad'],['Ateliê Sul',1,'#285662','#fff1ce'],
  ['OLARIA',4,'#9e452f','#ffdfb7'],['Manacá',1,'#603655','#f4d2dc'],['CANTO',0,'#3f2b24','#ffdb9b'],
  ['Ipê',6,'#e3b054','#392417'],['FAÍSCA',2,'#243342','#ff9558'],['PONTO SUL',1,'#32626b','#dee8ae']
 ];
 function rubrica(c,i,x,y,k){
  const [, ,base,letra,fita]=catalogo[i],t=fita||letra;
  c.save();c.translate(x,y);c.scale(k,k);c.lineCap='round';c.lineJoin='round';
  function risco(cor,w,...p){
   c.strokeStyle=cor;c.lineWidth=w;c.beginPath();
   for(let n=0;n<p.length;n+=2)c.lineTo(p[n],p[n+1]);c.stroke();
  }
  if(i<3){
   c.lineWidth=2;c.strokeStyle=t;c.beginPath();c.arc(0,0,40,0,TAU);c.stroke();
   if(i===0){
    elipse(c,letra,17,8,11,9);elipse(c,base,18,8,6,5);
    pol(c,letra,-23,0,19,0,13,17,7,21,-12,21,-17,17);
    risco(t,3,-22,25,21,25);
    for(const a of [-11,0,11]){
     c.beginPath();c.moveTo(a-1,-6);c.bezierCurveTo(a+11,-12,a-11,-17,a,-26);c.stroke();
    }
   }else if(i===1){
    pol(c,'#ffbf72',-16,-4,17,-4,0,31);
    for(let j=0;j<2;j++)risco('#a76443',1.5,-12+j*4,2+j*11,9-j*5,12+j*11);
    for(const [a,b,f] of [[0,-16,letra],[-11,-5,t],[11,-5,'#8eedcf']])elipse(c,f,a,b,11,11);
    elipse(c,'#fff8ed',-15,-8,4,2,-.8);
   }else{
    c.rotate(.44);
    elipse(c,t,0,3,15,26);elipse(c,base,0,3,9,23);elipse(c,letra,0,3,6,23);elipse(c,base,0,3,2,23);
    elipse(c,letra,-11,-22,11,4,-.25);risco(t,3,0,-17,4,-29);
   }
  }else if(i%4===0){
   elipse(c,letra,0,-13,21,21);
   for(let a=0;a<3;a++)risco(letra,6,-35,13+a*10,-12,6+a*10,13,13+a*10,35,6+a*10);
  }else if(i%4===1){
   for(let a=0;a<6;a++){elipse(c,letra,0,-22,6,17);c.rotate(PI/3)}
  }else if(i%4===2){
   for(let j=0;j<3;j++)risco(letra,6,-35,25-j*13,0,1-j*13,35,25-j*13);
  }else{
   for(let j=0;j<5;j++)ret(c,letra,-35+j*15,14-Math.sin(PI*j/4)*33,9,16+Math.sin(PI*j/4)*33);
  }
  c.restore();
 }
 function recorteLoja(i){
  return i<3?[0,i*112,768,112]:[(i-3)%2*384,336+Math.floor((i-3)/2)*64,384,64];
 }
 const letreiros=texture(768,1104,c=>{
  catalogo.forEach(([nome,linha,base,letra,fita,fonte],i)=>{
   const [x,y,w,h]=recorteLoja(i),principal=i<3;
   c.save();c.translate(x,y);c.beginPath();c.rect(0,0,w,h);c.clip();
   ret(c,base,0,0,w,h);ret(c,grad(c,h,['#00071269','#fff8d416','#00051328']),0,0,w,h);
   const tinta=fita||letra;
   if(principal||i%3===0)for(const a of [6,h-8])ret(c,tinta,9,a,w-18,1.6);
   rubrica(c,i,principal?68:39,h/2,principal?1.04:.53);
   c.textBaseline='middle';c.textAlign='center';
   c.shadowColor='#160b1077';c.shadowOffsetY=principal?4:2;c.shadowBlur=3;
   if(principal){
    c.font=(i===1?'900 68px ':'bold 63px ')+fonte;
    c.letterSpacing=i===0?'7px':'2px';
    c.fillStyle=letra;c.fillText(nome,426,46,597);
    c.shadowOffsetY=0;c.letterSpacing='5px';c.font='bold 17px Arial';c.fillStyle=fita;c.fillText(linha,426,87);
    for(const b of [151,597])ret(c,fita,b,86,100,1.5);
   }else{
    c.font=['900 40px Arial','italic bold 44px Georgia','bold 38px Trebuchet MS','bold 40px Georgia'][i%4];
    c.letterSpacing='2px';c.fillStyle=letra;c.fillText(nome,218,34,282);
   }
   c.restore();
  });
 });
 letreiros.anisotropy=2;
 const fitas=[],uvFitas=[];
 function faixa(i,x,y,z,s,eixo,w,h,simbolo=false){
  const [u,v,l,a]=recorteLoja(i);
  for(const j of [0,1,2,2,1,3]){
   const dx=(j%2-.5)*w*s;
   fitas.push(x+(eixo?0:dx),y+(Math.floor(j/2)-.5)*h,z-(eixo?dx:0));
   uvFitas.push((u+(simbolo?15:3)+(j%2)*(simbolo?106:l-6))/768,1-(v+3+(j<2?a-6:0))/1104);
  }
 }
 for(const loja of comercioOrla){
  const {x,z,w,d,side:s,especial,escolha}=loja;
  const iz=Math.floor((z+300)/50),ix=Math.floor((x+400)/50);
  const i=loja.marca=3+6*(3-Math.floor(ix/2))+(iz*5+ix*3+(s===1?2:0)+Math.floor(escolha/3))%6;
  const indice=4*(ix+iz*8);
  ocupacao[indice+(s>0?1:0)]=catalogo[i][1]+9;
  if(especial)ocupacao[indice+2]=especial;
  if(!especial)faixa(i,x+s*(w*.5+.551),3.15,z,s,true,6.49,1.04);
  faixa(i,x,3.15,z+s*(d*.5+.551),s,false,6.49,1.04);
  if(!especial)continue;
  const f=x+w*.5,j=especial-1;
  faixa(j,f+1.163,3.205,z,1,true,8.7,1.083);
  for(const l of [-1,1])faixa(j,f+1.78,3.53,z-5.46+l*.103,l,false,1.45,1.45,true);
 }
 const letreiroGeo=new T.BufferGeometry();
 letreiroGeo.setAttribute('position',new T.Float32BufferAttribute(fitas,3));
 letreiroGeo.setAttribute('uv',new T.Float32BufferAttribute(uvFitas,2));
 const paineis=mesh(letreiroGeo,flat(0xffffff,{map:letreiros}),0,0,0,scene,false);
 paineis.name='Costa Clara · comércio local';paineis.receiveShadow=false;
 function elipse(c,t,x,y,a,b,rot=0){
  c.beginPath();c.ellipse(x,y,a,b,rot,0,TAU);c.fillStyle=t;c.fill();
 }
 function pol(c,t,...p){
  c.beginPath();for(let i=0;i<p.length;i+=2)c.lineTo(p[i],p[i+1]);
  c.closePath();c.fillStyle=t;c.fill();
 }
 function difusa(c,x,y,r,t){
  const g=c.createRadialGradient(x,y,0,x,y,r);
  g.addColorStop(0,t);g.addColorStop(1,t.slice(0,7)+'00');ret(c,g,x-r,y-r,2*r,2*r);
 }
 function vaso(c,x,y,r){
  elipse(c,'#130d15a9',x,y,r*.56,r*.074);
  for(let i=0;i<19;i++){
   const a=(sorte()-.5)*2.44,k=r*(.2+.23*sorte());
   elipse(c,cor(['#203319','#29412b','#486539','#74853e','#688346']),
    x+Math.sin(a)*k,y-.24*r-Math.cos(a)*k,r*.067,k,a);
  }
  pol(c,cor([areia,nogueira,aco]),x-.22*r,y-.31*r,x+.22*r,y-.31*r,x+.15*r,y,x-.15*r,y);
  ret(c,'#ffefbc94',x-.23*r,y-.33*r,r*.46,r*.045);
 }
 function pendente(c,x,y,r){
  ret(c,sombra,x-1,0,2,y);
  difusa(c,x,y+7,r*3,'#ffbb6989');
  pol(c,aco,x-5,y-r*.65,x+5,y-r*.65,x+r,y+4,x-r,y+4);
  elipse(c,'#ffdfa2',x,y+4,r,r*.18);
  elipse(c,'#fff9d5',x,y+4,r*.53,r*.13);
 }
 function tela(c,x,y,w,h){
  ret(c,'#15131b9b',x+5,y+5,w,h);ret(c,aco,x-3,y-3,w+6,h+6);ret(c,'#eee0c9',x,y,w,h);
  c.save();c.beginPath();c.rect(x+6,y+6,w-12,h-12);c.clip();
  ret(c,cor(['#597b84','#ad6458','#38616b','#193145']),x,y,w,h);
  const u=y+.57*h;
  elipse(c,'#ffd280',x+.66*w,u-.13*h,.18*w,.18*w);
  for(let i=0;i<3;i++){
   const v=u+i*h*.123;
   pol(c,['#ce8051','#43696d','#283844'][i],x,v-3,x+w*.47,v-11,x+w*.72,v+2,x+w,v-11,x+w,y+h,x,y+h);
  }
  c.restore();
 }
 function livros(c,x,y,w,n,garrafas){
  ret(c,'#1c1922',x,y,w,n*33+6);
  for(let j=0;j<n;j++){
   const a=y+33*j;
   ret(c,nogueira,x,a+27,w,6);ret(c,'#f7bb72',x+3,a+2,w-6,2);
   for(let v=x+5;v<x+w-13;){
    const h=10+sorte()*12,b=garrafas?8:4+sorte()*7,y=a+27-h;
    const t=garrafas?cor(['#c17a2e','#456239','#516945','#ccbea4']):cor(tecidos);
    ret(c,t,v,y,b,h);
    if(garrafas){ret(c,t,v+2,y-6,4,7);ret(c,'#fff1cead',v,y+6,b,7)}
    ret(c,'#ffdda194',v,y,b,2);v+=b+(garrafas?4:1);
   }
  }
 }
 function sofa(c,x,y,w,t){
  elipse(c,'#1c1521b9',x+w/2,y,w*.61,7);
  for(const v of [x+10,x+w-16])ret(c,sombra,v,y-17,6,17);
  ret(c,t,x+3,y-59,w-6,40);
  for(let i=0;i<3;i++){
   const u=x+7+i*(w-13)/3;
   ret(c,'#ffffff38',u,y-56,(w-17)/3,32);
  }
  ret(c,t,x,y-24,w,15);ret(c,'#fff8c56e',x,y-25,w,4);
  for(const v of [x,x+w-14])ret(c,t,v,y-36,14,27);
  ret(c,'#140e1a3f',x,y-17,w,9);
 }
 function ambiente(c,i){
  c.save();c.translate(i%5*512,Math.floor(i/5)*256);
  c.beginPath();c.rect(0,0,512,256);c.clip();
  const t=i%8,loja=i<8;
  ret(c,grad(c,256,[sombra,'#604833',cor(['#b88f67','#9c8168','#606567','#867160']),'#473435','#ad8b65']),0,0,512,256);
  ret(c,aco,0,0,512,32);
  for(let k=0;k<64;k++)ret(c,'#29141931',k*8,28,2,174);
  for(const x of [64,200,302,446]){
   difusa(c,x,55,112,loja?'#fff3c17e':'#ffe4bc4e');
   ret(c,'#fff9d9',x-15,27,30,5);
  }
  ret(c,'#15102070',0,190,512,7);
  for(let x=-110;x<660;x+=50){
   const a=(x-256)*.43;
   pol(c,'#e7dabc26',x,256,x-a,197,x+7-a,197,x+8,256);
  }
  if(loja&&t===6){
   // Balcão de padaria, com bandejas iluminadas e luminárias de cobre.
   for(let j=0;j<3;j++){
    const x=87+j*143;
    tela(c,x-42,43,90,67);
    pendente(c,x+46,47,22);
   }
   ret(c,'#55321f',25,177,460,36);ret(c,'#261c1b',25,112,460,67);
   for(let j=0;j<3;j++){
    const y=124+j*22;
    ret(c,'#dda272',26,y+9,458,3);
    for(let k=0;k<14;k++)elipse(c,cor(['#d09850','#f7c276','#9b512c']),46+k*32,y+2,12,6);
   }
   ret(c,'#adc4ce4f',25,110,460,69);
   for(let k=0;k<4;k++)ret(c,sombra,24+k*153,112,5,69);
   ret(c,'#ffdeae',21,110,469,4);ret(c,'#ffc977',25,179,460,4);
   vaso(c,478,219,89);
  }else if(loja&&(t===0||t===3)){
   // Café e bar de madeira, com prateleiras, luminárias e banquetas.
   livros(c,23,54,134,3,true);livros(c,337,54,151,3,true);
   tela(c,199,48,96,72);
   ret(c,aco,102,129,76,40);ret(c,'#d3c8b8',106,133,65,10);
   for(let j=0;j<5;j++)ret(c,'#fff6db',107+j*14,120,11,8);
   ret(c,t===3?'#326261':'#8a5835',28,154,445,53);
   for(let j=0;j<50;j++)ret(c,'#190d115e',31+j*9,159,3,49);
   ret(c,areia,25,153,449,5);ret(c,nogueira,20,145,459,10);
   for(let j=0;j<6;j++){
    const x=61+j*76;
    elipse(c,'#1511208d',x,223,27,6);
    for(const k of [-1,1])ret(c,sombra,x+10*k,181,4,42);
    ret(c,sombra,x-12,206,25,4);elipse(c,aco,x,180,22,6);elipse(c,'#c6814b',x,177,21,4);
   }
   for(const x of [91,215,339,463])pendente(c,x,63,26);
   vaso(c,309,145,45);vaso(c,25,211,117);
  }else if(loja&&(t===1||t===5)){
   // Pranchas, cabides e araras com cores diferentes em cada boutique.
   ret(c,sombra,40,70,230,5);
   for(const x of [40,266])ret(c,sombra,x,60,5,137);
   for(let j=0;j<11;j++){
    const x=50+j*19;
    pol(c,cor(tecidos),x,74,x+19,92,x+14,110,x+11,105,x+13,171,x-7,171,x-4,110,x-12,114,x-12,93);
    ret(c,'#38233357',x+4,90,3,80);
   }
   ret(c,aco,35,182,240,10);ret(c,areia,35,182,240,3);
   for(let j=0;j<3;j++){
    const x=319+j*55;
    elipse(c,['#e7683f','#ebbe75','#428e8d'][j],x,120,24,83,.09);
    pol(c,'#fff5cc',x-21,121,x+23,101,x+22,115,x-21,136);
    ret(c,'#15131b60',x-1,53,2,140);
   }
   vaso(c,469,217,112);pendente(c,240,49,16);
  }else{
   const claro=t%2===0;
   if(claro||loja)tela(c,163,48,159,77);
   else livros(c,135,41,186,3,false);
   if(t===2||t===7){
    ret(c,'#252630',89,143,292,67);ret(c,'#bf9771',84,139,301,7);
    ret(c,'#ffeace',108,148,250,4);ret(c,'#171526',166,106,66,31);
    ret(c,'#8e9da9',169,109,60,24);ret(c,aco,194,137,9,5);
    vaso(c,318,138,36);
   }else{
    sofa(c,113,209,247,cor(['#2d5960','#a65c31','#c1aa86','#b0bbc1']));
    ret(c,sombra,326,195,127,6);
    for(const x of [333,444])ret(c,sombra,x,201,6,20);
    vaso(c,388,195,55);
   }
   if(!loja&&t%3===0){
    for(let j=0;j<2;j++)for(let k=0;k<7;k++){
     ret(c,k%2?'#865e4f':'#c5a382',j*437+11*k,30,11,166);
    }
   }
   vaso(c,62,209,124);vaso(c,466,208,83);
   pendente(c,361,62,24);
   if(loja)pendente(c,116,75,29);
  }
  const foco=c.createLinearGradient(0,0,0,256);
  for(const [u,t] of [[0,'#0a1023b8'],[.25,'#10040e06'],[.67,'#0a102309'],[1,'#0a1322a4']])foco.addColorStop(u,t);
  ret(c,foco,0,0,512,256);
  c.restore();
 }
 // O mesmo mapa de interiores reserva quatro células para as vitrines especiais.
 // Pintura em camadas dentro da vitrine mantém livres as calçadas.
 function confeitaria(c,i){
  c.save();c.translate(i%5*512,Math.floor(i/5)*256);c.beginPath();c.rect(0,0,512,256);c.clip();
  const tipo=i===19?0:i-16,[, ,base,letra,metal]=catalogo[tipo];
  const sorvete=i===17,cacau=i===18;
  ret(c,grad(c,256,[sombra,base,base,'#573a31','#bda079']),0,0,512,256);
  for(let x=0;x<512;x+=11)ret(c,'#00081233',x,0,3,199);
  for(let j=0;j<2;j++){
   const x=21+j*309;
   ret(c,'#121722',x,30,164,113);
   for(let k=0;k<3;k++){
    const y=37+k*37;
    for(let n=0;n<7;n++){
     const a=x+9+n*21;
     if(sorvete){
      pol(c,n%2?letra:metal,a,y+10,a+18,y+10,a+15,y+29,a+3,y+29);
      ret(c,'#fdca89',a-1,y+8,20,3);
     }else{
      ret(c,[base,metal,'#995e47',letra][(k+j+n)%4],a,y+3,16,27);
      ret(c,'#5a2f28',a,y+10,16,9);elipse(c,'#f5ca8d',a+8,y+14,4,3);
     }
    }
    ret(c,'#a86c44',x,y+28,164,5);ret(c,'#fff3ba',x,y-3,164,2);
   }
   difusa(c,x+85,74,95,'#ffa05454');
  }
  rubrica(c,tipo,256,74,1.17);
  for(const x of [47,172,340,465])pendente(c,x,35,18);
  ret(c,base,12,137,488,78);
  for(let j=0;j<40;j++)ret(c,'#08131657',13+12*j,177,3,37);
  ret(c,metal,12,179,488,3);ret(c,'#c17e4d',12,210,488,3);
  if(i===16){
   ret(c,aco,28,113,128,55);ret(c,'#c4b59c',25,104,134,21);
   for(let j=0;j<4;j++){
    const x=32+31*j;
    ret(c,'#f8e3ce',x,93,23,11);ret(c,'#6d665d',x,126,19,8);
    ret(c,'#af9682',x+8,131,4,14);ret(c,letra,x,146,21,14);
   }
   ret(c,metal,25,161,134,7);
   for(const x of [222,301,383]){
    ret(c,aco,x-4,144,8,28);elipse(c,metal,x,141,35,6);
    for(let p=-2;p<=2;p++)elipse(c,p%2?'#fbd37c':'#b46729',x+p*13,136-Math.cos(p*.82)*12,11,6,.24*p);
    elipse(c,'#ddfbff39',x,126,36,26);
   }
   vaso(c,467,172,85);
  }else{
   ret(c,'#181426',24,112,464,62);
   const paleta=sorvete?['#e79b3c','#a5e8bd','#da7967','#ffebbf','#784026','#c0a1cf']:['#c68c67','#e5af7e','#753c2e','#b9693f','#83392b','#ffd295'];
   for(let j=0;j<2;j++){
    const y=122+28*j;
    for(let k=0;k<10;k++){
     const x=34+45*k;
     const tom=i===19?'#f5b952':paleta[(k+3*j)%6];
     ret(c,aco,x,y,42,20);ret(c,'#998272',x+1,y+3,40,16);
     if(sorvete){
      elipse(c,tom,x+21,y+7,19,10);
      for(let n=0;n<3;n++)elipse(c,'#fff3bc82',x+10+9*n,y+7,2,6,.53);
     }else for(let n=0;n<3;n++){
      elipse(c,tom,x+7+13*n,y+11,6,cacau?6:10,.28);
      elipse(c,'#ffe395',x+5+13*n,y+8,3,1,-.53);
     }
    }
    ret(c,letra,24,y+19,464,2);
   }
   ret(c,'#c9effe29',22,109,466,66);
   for(const x of [19,174,334,487])ret(c,metal,x,108,4,68);
   ret(c,'#ffe4a0',18,108,474,4);
  }
  ret(c,'#ffeac5',7,171,496,5);
  for(let j=0;j<3;j++)difusa(c,96+158*j,170,103,'#ffb56843');
  for(let j=0;j<2;j++)elipse(c,'#00091255',256,219,246,6+j*4);
  c.restore();
 }
 // A quinta fileira do atlas é exclusiva das portarias. Uma vista interna
 // conserva a moldura de vidro em primeiro plano e o elevador ao fundo.
 function portaria(c,i){
  c.save();c.translate(i*512,1024);c.beginPath();c.rect(0,0,512,256);c.clip();
  const parede=['#8b6d5b','#54696f','#7c5849','#2f5958','#765659'][i];
  const ouro=i%2===0,claro=ouro?'#e4bb85':'#bdcacc',escuro=ouro?'#746457':'#435054';
  ret(c,parede,0,0,512,256);ret(c,'#252832',0,0,512,22);
  for(let j=0;j<47;j++)ret(c,'#10051544',j*11,24,2,177);
  for(const x of [44,163,349,468]){
   difusa(c,x,52,92,'#ffd9946b');ret(c,'#ffefca',x-14,22,28,3);
  }
  ret(c,'#332830',0,191,512,11);
  ret(c,grad(c,56,['#987b67','#554945']),0,202,512,56);
  for(let j=-6;j<=6;j++)pol(c,'#edce9d4d',255+j*53,202,257+j*53,202,257+j*78,256,255+j*78,256);
  for(const y of [211,228,250])ret(c,'#edd4af59',0,y,512,1);
  const centro=[259,178,312,255,223][i];
  ret(c,'#362c2e',centro-95,24,190,177);ret(c,claro,centro-91,25,182,174);
  ret(c,aco,centro-80,47,160,154);
  for(const j of [-1,1]){
   const x=centro+(j>0?2:-78);
   ret(c,grad(c,202,[escuro,claro,escuro,claro,escuro]),x,49,76,150);
   ret(c,'#fafafa44',x,48,3,150);
   for(let k=0;k<37;k++)ret(c,k%5===0?'#17111924':'#fff7eb11',x+k*2,48,.85,152);
   ret(c,escuro,centro+j*86,53,2,144);
  }
  ret(c,'#161725',centro-27,28,54,16);
  pol(c,'#ff8455',centro-14,32,centro-7,40,centro-21,40);
  ret(c,'#ff8455',centro+5,31,2,10);ret(c,'#ff8455',centro+11,31,2,10);
  ret(c,claro,centro+98,109,13,32);elipse(c,'#bc3932',centro+104,118,3,3);
  for(let k=0;k<9;k++){
   const x=(centro>250?38:373)+31*(k%3),y=68+24*Math.floor(k/3);
   ret(c,escuro,x,y,29,22);ret(c,claro,x+3,y+4,21,3);ret(c,aco,x+8,y+12,10,3);
  }
  vaso(c,centro>250?443:54,212,108);vaso(c,centro>250?86:430,220,66);
  c.restore()
 }
 const quadros=texture(2048,1280,c=>{
  c.scale(.8,1);
  for(let i=0;i<16;i++)ambiente(c,i);
  for(let i=16;i<20;i++)confeitaria(c,i);
  const antes=estado;
  for(let i=0;i<5;i++)portaria(c,i);
  estado=antes;
 });
 quadros.anisotropy=2;

 // Dois planos virtuais no vidro. Os prédios ficam na quadra do outro lado.
 // Palmeiras e postes estão mais perto, com deslocamento relativo maior.
 const paisagem=texture(1536,1024,(c,w,h)=>{
  let x=181;
  while(x<1338){
   const l=120+Math.floor(sorte()*130),a=Math.min(l,1360-x),alt=142+Math.floor(sorte()*545),y=768-alt;
   ret(c,cor(['#bd9b85','#b18665','#7c858c','#6f797c']),x,y,a,alt);
   ret(c,'#34394b',x+a*.7,y,a*.3,alt);ret(c,'#444a52',x+13,y-14,a*.45,14);
   ret(c,'#635348',x+.18*a,y-45,2,37);
   for(let j=y+7;j<746;j+=29)for(let i=x+3;i<x+a-15;i+=18){
    ret(c,sorte()>.9?'#fac782':'#385268',i,j,14,18);
   }
   ret(c,'#ffe8c4',x,y,a,3);x+=a+4;
  }
  c.save();c.beginPath();c.rect(0,768,w,256);c.clip();
  for(const u of [196,547,883,1230]){
   c.save();c.translate(u,h);c.rotate((sorte()-.5)*.14);
   const y=-117-sorte()*86;
   pol(c,'#4e4337',-6,0,6,0,3,y,-2,y);
   for(let j=0;j<13;j++){
    c.save();c.translate(0,y);c.rotate((j%2?1:-1)*(.08+sorte()*1.9));
    const a=35+sorte()*40;
    c.beginPath();c.moveTo(0,0);c.quadraticCurveTo(15,-a*.6,-6,-a);c.lineTo(-6,-a);
    c.quadraticCurveTo(-7,-a*.42,0,0);c.fillStyle='#23332f';c.fill();
    for(let k=0;k<17;k++){
     const b=k/18;
     pol(c,k%2?'#23332f':'#3e4b35',0,-b*a,10,-b*a-4,15,-b*a+2,6,-b*a-1);
    }
    c.restore();
   }
   c.restore();
  }
  for(const u of [375,1100]){
   ret(c,'#172632',u,884,4,140);ret(c,'#172632',u,882,42,5);
   ret(c,'#fff1bc',u+23,887,19,3);
  }
  c.restore();
 });paisagem.anisotropy=1;
 const tempo={value:0},leve={value:0};
 const vertex=`
  varying vec3 ponto,normalRua;
  varying vec4 modulo;
  varying float bloco;
 `;
 const dimensoes=`
    vec3 tam=vec3(instanceMatrix[0].x,instanceMatrix[1].y,instanceMatrix[2].z);
    ponto=(modelMatrix*instanceMatrix*vec4(position,1.)).xyz;
    normalRua=normal;
    vec3 lado=vec3(normal.z,0.,-normal.x);
    float comprimento=abs(dot(lado,tam));
    modulo=vec4((dot(position,lado)+.5)*comprimento,(position.y+.5)*tam.y,comprimento,tam.y);
    bloco=fract(dot(instanceMatrix[3].xz,vec2(.03917,.18123))+.001*tam.y);
 `;
 const optica=`
  uniform sampler2D interiores,costa,letreiro;
  uniform float escuro,temporal,segundos,economico;
  uniform vec3 poente;
  float hashRua(vec2 a){
   vec3 p=fract(vec3(a.xyx)*vec3(.1031,.1030,.0973));
   p+=dot(p,p.yzx+33.33);
   return fract((p.x+p.y)*p.z);
  }
  vec3 reflexoVidro(vec3 raio,vec3 lado,float incidencia,float variacao){
   float altura=raio.y,az=dot(lado,raio);
   vec2 frente=vec2(dot(ponto,lado),ponto.y);
   vec2 dir=vec2(az,altura)/max(.18,incidencia);
   // O poente é alinhado com o céu do jogo. As nuvens variam devagar.
   float s=smoothstep(.018,.53,altura);
   vec3 sol=mix(vec3(1.,.479,.265),vec3(.045,.23,.49),s);
   sol=mix(sol,vec3(.29,.39,.53),temporal);
   vec3 noite=mix(vec3(.158,.041,.14),vec3(.016,.039,.112),s);
   vec3 horizonte=mix(sol,noite,escuro);
   float nuvem=sin(altura*49.+az*8.+sin(az*22.)+segundos*.032);
   horizonte*=.92+.08*nuvem;
   vec3 chao=mix(vec3(.098,.134,.177),vec3(.007,.016,.046),escuro);
   bool mar=normalRua.x>.5&&ponto.x> -29.;
   if(mar)chao=mix(vec3(.035,.247,.314),vec3(.015,.042,.1),escuro);
   vec3 fundo=mix(chao,horizonte,smoothstep(-.034,.014,altura));
   vec2 longe=frente+dir*37.;
   // Recorte dos prédios e da vegetação em diferentes alturas do espelho.
   vec4 frenteLoja=texture2D(costa,vec2(longe.x*.01,.25+clamp(longe.y*.0113,.001,.749)));
   float torre=step(.0,longe.y)*step(longe.y,65.)*(mar?0.:1.);
   vec3 cidade=frenteLoja.rgb*mix(vec3(.83,.87,.93),vec3(.085,.14,.29),escuro);
   cidade+=escuro*vec3(.68,.27,.075)*smoothstep(.68,.88,frenteLoja.r);
   fundo=mix(fundo,cidade,frenteLoja.a*torre*.89);
   if(economico<.5){
    vec2 perto=frente+dir*6.3;
    vec4 arvore=texture2D(costa,vec2(perto.x*.01,clamp(perto.y/64.,.001,.249)));
    fundo=mix(fundo,arvore.rgb*(1.-.82*escuro),arvore.a*step(0.,perto.y)*.91);
   }
   float brilho=max(0.,dot(raio,poente));
   brilho=brilho*brilho;brilho*=brilho;brilho*=brilho;brilho*=brilho;brilho*=brilho;
   fundo+=vec3(1.,.635,.366)*brilho*brilho*(.87+brilho*brilho*3.)*(1.-.98*temporal)*(1.-.92*escuro);
   return fundo*(.81+.25*variacao);
  }
  // Reconstrói a vista interna cortando um raio contra os cinco planos da sala.
  // Os recortes são procedurais; nenhum espaço de jogo é criado atrás do vidro.
  vec3 sala(vec2 uv,vec2 raio,float id,float setor,float detalhar){
   float indice=floor(setor*7.999)+(loja?0.:8.);
   if(loja&&indice>=8.)indice+=8.;
   vec2 passo=mix(uv,1.-uv,step(vec2(0.),raio))/max(vec2(.00001),abs(raio));
   float t=max(0.,min(1.,min(passo.x,passo.y)));
   vec2 parede=uv+raio*t;
   bool lado=passo.x<passo.y;
   float sombra=1.;
   if(t<1.){
    if(lado){
     parede.x=mix(.08,.92,raio.x<0.?1.-t:t);
     sombra=.48+.29*t;
    }else{
     parede=vec2(parede.x,raio.y<0.?.017+.16*t:.974-.096*t);
     sombra=raio.y<0.?.43:.78;
    }
   }
   if(id<.5)parede.x=1.-parede.x;
   vec2 pos=vec2(mod(indice,5.),4.-floor(indice*.2));
   vec2 coord=(pos+clamp(parede,.016,.984))*.2;
   vec3 decor=texture2D(interiores,coord).rgb;
   // Nas paredes laterais o mobiliário dá lugar a painéis verticais de madeira.
   if(t<1.&&lado){
    float ripas=step(.84,fract(parede.x*18.));
    vec3 lateral=mix(vec3(.245,.154,.108),vec3(.1,.133,.157),min(setor,1.));
    lateral*=1.-.38*ripas;
    lateral*=.66+.34*smoothstep(.04,.41,parede.y);
    if(parede.y<.17)lateral*=.29;
    decor=mix(lateral,decor,.107);
   }
   vec3 corLuz=fract(id*9.33)>.74?vec3(.88,.98,1.33):vec3(1.51,.911,.57);
   float acesa=step(.845-.269*escuro,id);
   if(loja)acesa=.65+.35*step(.22,id);
   float brilho=loja?(.8+1.31*escuro):(.62+1.12*escuro);
   vec3 escura=vec3(.031,.044,.061)*(1.-.63*escuro)+decor*vec3(.118,.16,.184);
   if(!loja)escura+=(1.-escuro)*decor*vec3(.316,.263,.219);
   vec3 luz=mix(escura,decor*brilho*corLuz,acesa);
   if(t<1.&&!lado&&raio.y>0.){
    vec2 u=vec2(uv.x+raio.x*t,t);
    float faixa=smoothstep(.38,.43,abs(u.y-.5))*step(.17,u.x)*step(u.x,.83);
    luz+=faixa*corLuz*acesa*.71;
   }
   vec3 plano=mix(vec3(.013,.027,.055),corLuz*.32,acesa);
   return mix(plano,luz*sombra,detalhar);
  }
 `;

 const acabamento=`
  if(abs(normalRua.y)<.3){
   vec3 lado=vec3(normalRua.z,0.,-normalRua.x);
   vec3 rumo=cameraPosition-ponto;
   float dist=length(rumo);
   vec3 olho=rumo/max(.001,dist);
   float normalV=max(.001,dot(normalRua,olho));
   float vies=1.-normalV;
   float largo=modulo.z;
   float altura=loja?modulo.w:3.28;
   float passos=loja?max(1.,floor(largo/6.6+.5)):max(1.,floor(largo/(tipo==1?2.46:3.26)+.5));
   vec4 signos=vec4(0.);
   if(loja)signos=texture2D(letreiro,(floor((ponto.xz+vec2(400.,300.))*.02)+.5)/vec2(8.,12.));
   bool terreo56=loja&&signos.a>.5&&altura>3.9&&largo>23.9;
   if(terreo56)passos=4.;
   bool urbana56=planta56.x>.01;
   bool endereco57=urbana56&&sign(planta56.w)*normalRua.z>.99;
   if(urbana56){
    passos=2.*max(1.,floor(largo/(2.*planta56.x)+.5));
    if(endereco57)passos=min(passos,2.*floor(largo/6.));
   }
   float largura=largo/passos;
   vec2 escala=vec2(largura,altura);
   vec2 coord=modulo.xy/escala;
   vec2 f=fract(coord),celula=floor(coord);
   float id=hashRua(celula+floor(bloco*317.)+normalRua.xz*vec2(17.,31.));
   float setor=fract(id*37.+bloco);
   float especial=0.;
   bool hall56=false;
   if(loja){
    float vit=mod(floor(bloco*7.)+celula.x+abs(normalRua.x),4.);
    especial=normalRua.x>.99?floor(signos.b*255.+.5):0.;
    float marca=floor((normalRua.x+normalRua.z>0.?signos.g:signos.r)*255.+.5);
    float interior;
    if(especial>0.){
     // A porta enquadra o balcão. Nas laterais alternam-se sala, mesas e vitrines.
     if(largo>5.)interior=celula.x==0.||celula.x==passos-1.?4.:(especial==1.?0.:especial==2.?3.:6.);
     else interior=especial==1.&&largo>4.?11.:especial+7.;
    }
    else if(marca>=9.)interior=largo>5.&&vit==3.?4.:marca-9.;
    else if(marca==8.)interior=largo<5.?6.:(vit<1.?0.:(vit<2.?6.:(vit<3.?3.:4.)));
    else if(marca==3.||marca==5.||marca==7.)interior=largo<5.?5.:(vit<1.?5.:(vit<2.?2.:(vit<3.?1.:4.)));
    else if(marca==4.)interior=largo<5.?4.:(vit<1.?7.:(vit<2.?6.:(vit<3.?2.:4.)));
    else interior=largo<5.?2.:(vit<1.?7.:(vit<2.?4.:(vit<3.?0.:4.)));
    // Porta de acesso e caixilhos da portaria no vão junto à esquina.
    // A modulação de quatro vãos coincide com os pilares das lojas.
    vec2 rua56=100.*floor(ponto.xz*.01+.5)-ponto.xz;
    if(terreo56&&normalRua.z*rua56.y>0.){
     float lateral=normalRua.z*sign(rua56.x);
     hall56=abs(modulo.x-largo*(.5+.375*lateral))<largura*.5;
     if(hall56){
      interior=12.+floor(bloco*4.999);
      escala=vec2(3.38,2.337);
      f=vec2(.5+(modulo.x-largo*(.5+.375*lateral))/escala.x,(ponto.y-.229)/escala.y);
     }
    }
    setor=(interior+.5)*.125;
   }
   float col=hashRua(vec2(celula.x,bloco*292.));
   float detalhe=1.-smoothstep(58.,economico>.5?91.:174.,dist);
   float borda=max(.009,min(.135,dist*.00079/max(.2,normalV)));
   float beta=bloco<.32?.14:.08;
   vec2 limite=vec2(0.);
   if(loja)limite=hall56?vec2(0.):vec2(.023,.066);
   else if(tipo==0)limite=vec2(beta,.162);
   else if(tipo==1)limite=vec2(.014,.047);
   else limite=vec2(.038,.078);
   vec2 verga57=limite;
   bool porta56=false;
   if(urbana56){
    vec2 rua57=100.*floor(ponto.xz*.01+.5)-ponto.xz;
    bool frente57=normalRua.x*rua57.x>0.||endereco57;
    bool lateral57=!frente57||celula.x<.5||celula.x>passos-1.5;
    float apoio57=lateral57?max(.746,3.28*planta56.z):min(.124,3.28*planta56.z);
    limite=vec2(planta56.y,(apoio57+(celula.y<.5?.115:0.))/3.28);
    verga57=vec2(planta56.y,folha57.x);
    // As duas colunas centrais formam uma só porta de correr. Quando o
    // apartamento está ocupado, a sala 3D substitui somente este vão.
    float a56=modulo.x-largo*.5;
    float h56=ponto.y-abs(planta56.w);
    porta56=endereco57&&h56>=0.&&h56<3.28&&abs(a56)<largura;
    if(porta56){
     if(abs(portaAtiva56.w)>.5&&normalRua.z*portaAtiva56.w>.5&&abs(ponto.z-portaAtiva56.z)<.01
      &&abs(ponto.x-portaAtiva56.x)<2.30&&abs(abs(planta56.w)-portaAtiva56.y)<.01&&h56<2.72)discard;
     escala=vec2(4.6,2.72);f=vec2(.5+a56/4.6,h56/2.72);
     limite=vec2(0.);verga57=vec2(0.);id=.78;setor=fract(.16+bloco*.7);
    }
   }
   vec2 furos=(f-limite)/(1.-limite-verga57);
   vec2 vidro57=escala*(1.-limite-verga57);
   vec2 vao=min(furos,1.-furos)*vidro57;
   float canto=min(vao.x,vao.y);
   vec3 pedra=outgoingLight;
   if(!loja){
    // Revestimento mineral, placas de alumínio e peitoris em relevo.
    vec3 tom=bloco<.22?vec3(.64,.53,.51):bloco<.58?vec3(.92,.94,.93):vec3(.97,.87,.78);
    if(tipo==1)tom=bloco>.53?vec3(.12,.16,.2):vec3(.43,.48,.53);
    if(tipo==0&&mod(celula.x,3.)==floor(bloco*3.))tom*=vec3(.57,.52,.49);
    if(urbana56)tom=mix(vec3(.96,.962,.938),tom,.264);
    pedra*=tom*(.79+.14*col+.051*id);
    float juncoes=min(min(f.x,1.-f.x)*largura,min(f.y,1.-f.y)*altura);
    pedra*=.63+.37*smoothstep(.014,.014+borda,juncoes);
    pedra*=.56+.44*smoothstep(.0,.22,1.-f.y);
    pedra+=vec3(.067,.061,.055)*step(0.,-vao.y)*smoothstep(.92,.97,f.y)*(1.-escuro);
    pedra*=.59+.41*smoothstep(0.,.122,abs(canto));
   }else{
    pedra=vec3(.063,.073,.084)*(.56+.29*setor)*(1.-.67*escuro);
    if(f.y<.1)pedra*=.45;
   }
   if(canto< -borda||largo<1.14)outgoingLight=pedra;
   else{
    // Deslocamentos angulares discretos reproduzem a montagem de cada pano de vidro.
    vec3 espelho=reflect(-olho,normalRua);
    espelho+=vec3(0.,.012*id-.006,0.)+lado*(id-.5)*.013;
    vec3 reflexo=mix(vec3(.24,.28,.34),vec3(.036,.029,.106),escuro)*(.32+.65*col);
    if(dist<195.)reflexo=mix(reflexo,reflexoVidro(espelho,lado,normalV,id),1.-smoothstep(134.,195.,dist));
    vec3 fundo;
    if(detalhe>.01){
     vec2 raio=-vec2(dot(olho,lado),olho.y)/max(.28,normalV)/vidro57;
     raio*=loja?2.4:1.67;
     fundo=sala(furos,raio,id,setor,detalhe);
    }else{
     vec3 cor=id>.78?vec3(.26,.32,.39):vec3(.42,.27,.17);
     fundo=mix(vec3(.013,.027,.055),cor,loja?.9:step(.845-.269*escuro,id));
    }
    float fresco=vies*vies;
    float vidro=loja?.145+.39*fresco:(tipo==1?.41:.263)+.37*fresco;
    vidro*=1.-.19*escuro;
    vec3 filtro=bloco<.32?vec3(.75,.87,1.):(bloco<.67?vec3(.69,1.,.96):vec3(1.,.95,.87));
    if(loja)filtro=vec3(.89,.96,1.);
    vec3 cor=mix(fundo,reflexo*filtro,vidro);
    // A cortina ocupa outro plano, 14 cm atrás dos caixilhos.
    // A frequência das lâminas cai com a distância para evitar cintilação.
    if(!loja&&!porta56&&id<.74&&detalhe>.06){
     vec2 tecido=furos*vidro57-.14*vec2(dot(olho,lado),olho.y)/max(.26,normalV);
     float perto=1.-smoothstep(.009,.041,borda);
     vec3 linho=mix(vec3(.86,.638,.402),vec3(.38,.49,.532),col);
     linho*=.48+.32*id-escuro*.29;
     if(id<.36){
      float altura57=(.16+id*2.06)*vidro57.y;
      if(tecido.y>altura57){
       float friso=cos((tecido.y-altura57)*119.);
       float fita=step(.009,abs(fract(tecido.x*.92+.51)-.5));
       linho*=1.+perto*(.225*friso-.41*(1.-fita));
       if(tecido.y-altura57<.049)linho*=.58;
       cor=mix(cor,linho,.68*detalhe*(1.-.72*vidro));
      }
     }else{
      float ondula=cos(tecido.x*27.+.47*tecido.y);
      float faixa=min(tecido.x,vidro57.x-tecido.x);
      float bainha=vidro57.x*(id-.254)*.794+.047*tecido.y;
      linho*=.91+.32*ondula-.19*ondula*ondula;
      cor=mix(cor,linho,(1.-smoothstep(bainha,bainha+borda,faixa))*detalhe*(.83-.57*vidro));
     }
    }
    vec2 q=abs(furos-.5)*vidro57;
    vec3 perfil=mix(vec3(.022,.027,.037),pedra*.19,loja?.0:.19);
    float barra=min(canto,q.x);
    if(loja){
     if(!hall56)barra=min(barra,min(abs(q.x-vidro57.x*.25),abs(furos.y-.773)*vidro57.y));
     // As vitrines são fixas. As portas das lojas e da portaria recebem
     // puxadores em volume nas folhas móveis, fora deste material.
     if(signos.a<.5&&especial==0.&&abs(q.x-.094)<.021&&abs(furos.y-.38)<.114)cor=vec3(.57,.354,.123);
     if(abs(furos.y-.46)<.009&&q.x>.137)cor=mix(cor,vec3(.65,.76,.76),.34);
     if(furos.y>.76)cor*=.64;
    }else if(urbana56&&!porta56){
     if(abs(folha57.y-2.)<.1)barra=min(canto,abs(q.x-vidro57.x/6.));
     if(abs(folha57.y-1.)<.1)barra=min(barra,abs(furos.y-.763)*vidro57.y);
     if(folha57.y>2.5)barra=min(barra,abs(furos.y-.296)*vidro57.y);
     // Sombra oscilante do caixilho de alumínio no plano de vidro.
     float rebaixo=max(.025,.081*abs(dot(olho,lado))/max(.25,normalV));
     cor*=.68+.32*smoothstep(.016,.021+rebaixo,canto);
    }else if(tipo==1&&!porta56){
     barra=min(canto,abs(furos.y-.216)*altura);
     if(furos.y<.21)cor*=.54;
    }
    float larguraBarra=loja?.038:.027;
    cor=mix(perfil,cor,smoothstep(larguraBarra,larguraBarra+borda,barra));
    cor+=vec3(.12,.103,.075)*(1.-smoothstep(.0,borda,abs(barra-larguraBarra)))*detalhe*.65;
    cor*=.51+.49*smoothstep(.0,.128,canto);
    outgoingLight=mix(pedra,cor,smoothstep(-borda,borda,canto));
   }
   float oclusao=.61+.39*smoothstep(3.,12.,ponto.y);
   if(loja)oclusao=(.74+.26*smoothstep(.08,.51,ponto.y))*(1.-.68*smoothstep(.76,1.,f.y));
   outgoingLight*=oclusao;
  }
 `;
 function instalar(mat,tipo){
  mat.customProgramCacheKey=()=> 'orlaArquitetura'+tipo;
  mat.onBeforeCompile=s=>{
   Object.assign(s.uniforms,{interiores:{value:quadros},costa:{value:paisagem},letreiro:{value:lojas},
    escuro:night,temporal:temporalCosta,poente:{value:solar},segundos:tempo,economico:leve});
   const estilo='const int tipo='+tipo+'; const bool loja='+(tipo===3)+';\n';
   const andar=tipo!==3&&typeof torres56!=='undefined';
   s.uniforms.portaAtiva56=andar?torres56.recorte:{value:new T.Vector4(0,0,0,0)};
   const dados='varying vec4 planta56; varying vec2 folha57;\n';
   const definicao=andar?dados:'const vec4 planta56=vec4(0.); const vec2 folha57=vec2(0.);\n';
   s.vertexShader=vertex+(andar?'attribute vec4 projeto56; attribute vec2 janela57;\n'+dados:'')+
    s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\n'+dimensoes+(andar?'planta56=projeto56;folha57=janela57;\n':''));
   s.fragmentShader=vertex+estilo+definicao+'uniform vec4 portaAtiva56;\n'+optica+
    s.fragmentShader.replace('#include <opaque_fragment>',acabamento+'\n#include <opaque_fragment>');
  };
  mat.needsUpdate=true;
 }
 facades.forEach(instalar);
 vitrine.map=null;instalar(vitrine,3);


 // Arremates de telhado, quebra-sóis, jardineiras e casas de máquinas. São
 // elementos do primeiro andar para cima, sem alterar acessos, placas ou piso.
 const instalacoes=texture(768,512,(c,w,h)=>{
  ret(c,'#989397',0,0,w,h);
  for(let y=0;y<h;y+=64)for(let x=0;x<w;x+=64){
   ret(c,cor(['#9b9795','#a19994','#a69991','#9b9291']),x,y,63,63);
  }
  for(let j=0;j<2;j++){
   ret(c,'#40383a88',47+349*j,86,324,369);
   ret(c,'#eae9dd',36+349*j,69,324,369);
   for(let y=0;y<6;y++)for(let x=0;x<4;x++){
    const a=40+349*j+x*79,b=73+60*y;
    ret(c,'#243c54',a,b,77,58);
    for(let l=0;l<6;l++)ret(c,'#536882',a,b+10*l,77,1.3);
    for(let l=0;l<4;l++)ret(c,'#536882',a+l*19,b,1.3,58);
   }
  }
 });
 const grelha=texture(256,256,(c,w,h)=>{
  ret(c,'#958f84',0,0,w,h);
  ret(c,'#484955',9,9,238,238);
  elipse(c,'#192435',128,128,103,103);
  c.translate(128,128);
  for(let j=0;j<7;j++){
   c.rotate(TAU/7);
   pol(c,'#7d8794',-2,-8,12,-69,42,-85,47,-62,20,-10);
  }
  elipse(c,'#b3a29c',0,0,18,18);
  for(let j=-108;j<111;j+=8)ret(c,'#181820',j,-118,3,236);
 });
 const lotes=[];
 function lote(geo,mat){
  const pecas=[],pose=new T.Object3D();
  let obj;
  function add(b,tom,x,y,z,w,h,d,ry=0,rx=0,teto=false,curto=false){
   pose.position.set(x,y,z);pose.scale.set(w,h,d);pose.rotation.set(rx,ry,0,'YXZ');pose.updateMatrix();
   pecas.push({b,cor:new T.Color(tom),matriz:pose.matrix.clone(),teto,curto});
  }
  lotes.push(()=>{
   if(!obj){
    obj=new T.InstancedMesh(geo,mat,pecas.length);obj.name='Acabamento das quadras';
    obj.frustumCulled=false;obj.receiveShadow=!mat.isMeshBasicMaterial;
    obj.instanceMatrix.setUsage(T.DynamicDrawUsage);
    obj.setColorAt(0,new T.Color());obj.instanceColor.setUsage(T.DynamicDrawUsage);
    scene.add(obj);
   }
   let i=0;
   for(const p of pecas){
    if(!p.b.visivel||p.curto&&!p.b.proxima||p.teto&&!p.b.alta)continue;
    obj.setMatrixAt(i,p.matriz);obj.setColorAt(i,p.cor);i++;
   }
   obj.count=i;obj.visible=i>0;
   for(const a of [obj.instanceMatrix,obj.instanceColor]){
    a.clearUpdateRanges();a.addUpdateRange(0,i*a.itemSize);a.needsUpdate=i>0;
   }
  });
  return add;
 }
 const caixa=lote(cube,matte(0xffffff));
 const brilho=lote(cube,flat(0xffffff));
 // Caixilhos de metal, portas e coberturas. Reutilizam os lotes de metal e luz
 // já presentes nas torres. Acima do vão livre o emblema fica visível da rua.
 for(const {x,z,w,d,side:s,especial,marca:i} of comercioOrla){
  const b=torres.find(t=>t.x===x&&t.z===z);
  if(!b)continue;
  const tinta=catalogo[i][2];
  if(!especial)caixa(b,tinta,x+s*(w*.5+.41),3.15,z,.258,1.096,6.61);
  caixa(b,tinta,x,3.15,z+s*(d*.5+.41),6.61,1.096,.258);
  const [, ,base,letra,metal]=catalogo[especial?especial-1:i];
  const face=x+w*.5*s;
  function parte(c,u,y,f,l,a,p,luz=false){
   (luz?brilho:caixa)(b,c,face+s*f,y,z+u,p,a,l,0,0,false,!especial);
  }
  // Bordas da vitrine e tecido em duas cores na parte superior.
  for(const lado of [-1,1]){
   const u=d*.32*lado;
   for(const k of [-1,1])parte(base,u+2.087*k,1.44,.952,.1,2.47,.075);
   parte(base,u,.365,.966,4.28,.325,.078);
   parte(metal||letra,u,.526,.979,4.26,.029,.074,true);
   parte(base,u,2.79,1.033,4.38,.17,.79);
   if(especial||i%3===2){
    for(let k=-5;k<=5;k++)parte(k%2?base:letra,u+.39*k,2.68,1.393,.394,.244,.079);
   }else parte(letra,u,2.69,1.406,4.24,.056,.03,true);
  }
  if(!especial)continue;
  parte(base,0,3.191,.661,8.86,1.194,.964);
  parte(metal,0,2.646,1.151,8.76,.027,.083,true);
  parte(base,0,2.592,.943,8.92,.088,.571);
  parte(letra,0,2.55,1.183,8.7,.033,.082,true);
  parte(base,-5.46,3.53,1.78,.18,1.514,1.518);
  for(const y of [2.98,4.1])parte(metal,-5.46,y,.587,.123,.092,1.16);
  for(const k of [-1,1]){
   parte(base,k*1.818,1.405,.224,.193,2.604,.201);
   parte(metal,k*1.76,1.398,.346,.034,2.529,.05,true);
   parte(base,k*.061,1.405,.236,.081,2.58,.09);
   parte(metal,k*.139,1.286,.317,.043,.544,.069,true);
   for(const y of [1.01,1.557])parte(metal,k*.14,y,.264,.037,.039,.143);
   for(const j of [0,1,2])parte(base,k*(4.54+.23*j),1.433,.145,.113,2.581,.245);
   parte(metal,k*4.43,1.433,.226,.022,2.581,.115,true);
  }
 }
 const painel=lote(plane,matte(0xffffff,{map:instalacoes}));
 const exaustor=lote(plane,matte(0xffffff,{map:grelha}));
 const folha=lote(new T.IcosahedronGeometry(1,0),matte(0xffffff,{flatShading:true}));
 const concreto=0xd9cec3,cinza=0x4e5357,escuro=0x283640,bronze=0x986549;
 function cobrir(b){
  const {x,z,w,d,h}=b,topo=4+h;
  const volume=(c,u,v,t,l,a,p)=>caixa(b,c,x+u,topo+v,z+t,l,a,p,0,0,true);
  // A cobertura usa a caixa estrutural existente. Os volumes acrescentados
  // ficam abaixo da altura reservada para cada torre em tetosOrla.
  for(const k of [-1,1]){
   volume(0xb7a79f,0,.467,k*(d*.5-.23),w-.18,.49,.32);
   volume(0xb7a79f,k*(w*.5-.23),.467,0,.32,.49,d-.42);
  }
  const sentido=Math.cos(x*.39-z*.071)>0?1:-1;
  const livre43=(x!==-33||z!==133)&&(typeof plano43==='undefined'||!plano43.reservada(x,z));
  if(livre43||!atualizarTorres)volume(0x6f777a,0,2.04,0,w*.59,.11,d*.64);
  if(sorte()>.44){
   const deitado=(x+z)%100===0||sentido===1;
   if(livre43)painel(b,0xffffff,x,topo+2.14,z,deitado?w*.563:d*.616,deitado?d*.616:w*.563,1,deitado?0:PI/2,-PI/2,true);
  }else if(livre43){
   for(const j of [-1,1]){
    const a=w*.16*j;
    volume(0xbcc0bc,a,2.46,-d*.101,4.7,.79,4.75);
    volume(0x4e5356,a,2.78,-d*.101,4.78,.086,4.79);
    exaustor(b,0xffffff,x+a,topo+2.87,z-d*.101,4.62,4.66,1,0,-PI/2,true);
    volume(0x807873,a,2.219,d*.11,.53,.31,d*.29);
   }
   volume(0x807873,0,2.219,d*.244,w*.34,.31,.55);
  }
  if(x> -212&&sorte()>.28&&livre43){
   const dx=.389*w*sentido;
   volume(0x875b46,dx,.35,0,w*.17,.23,d*.67);
   for(const sx of [-1,1])for(const sz of [-1,1])
    volume(escuro,dx+sx*w*.069,1.53,sz*d*.241,.15,2.32,.15);
   for(const k of [-1,1])volume(escuro,dx+k*w*.069,2.62,0,.17,.15,d*.55);
   for(let k=-5;k<=5;k++)volume(0xc28961,dx,2.73,k*d*.054,w*.16,.115,.69);
   // Terraços com vegetação no lado livre, afastada dos painéis e das antenas.
   for(const k of [-1,1]){
    volume(0x805235,-dx,.522,k*d*.198,1.48,.55,5.77);
    for(let j=-2;j<=2;j++){
     const alt=.7+.27*Math.cos(j*.731+x);
     folha(b,j%2?0x688849:0x36633c,x-dx,topo+.844,z+k*d*.198+j*1.06,.81,alt,.913,0,0,true);
    }
   }
  }
 }
 function frente(b,eixo){
  const {x,z,tipo,h,pisos}=b;
  const sinal=(eixo?x:z)%100,direcao=Math.round(sinal/100)*100>sinal?1:-1;
  const largura=eixo?b.d:b.w,fundo=(eixo?b.w:b.d)*.5;
  const beira=x===-33,hotel=beira&&eixo&&(z===133||z===-33);
  const tom=cor([cinza,escuro,0x314954,bronze,0x8b745b]);
  const claro=cor([concreto,0xe0ccb7,0xb5bab6,0xceaf91]);
  function p(m,c,u,y,f,w,a,d,perto=false){
   const v=(fundo+f)*direcao;
   m(b,c,x+(eixo?v:u),y,z+(eixo?u:v),eixo?d:w,a,eixo?w:d,0,0,false,perto);
  }
  const fachada=(...args)=>p(caixa,...args);
  const aba=4+h-.26;
  if(!hotel){
   fachada(tom,0,aba,.18,largura+.21,.441,.541);
   if(b.pisos>7&&sorte()<.38)p(brilho,cor([0xffd187,0xff9264,0x7ad7dc]),0,aba+.067,.459,largura-.5,.07,.037);
  }
  if(tipo===1){
   // Brises profundos com variações na orientação da grelha.
   const q=Math.round(largura/2.46);
   const intervalo=sorte()>.35?2:1;
   for(let k=1;k<q;k+=intervalo){
    const u=(k/q-.5)*largura;
    fachada(tom,u,4+h*.5,.219,.12,h-.38,.529);
    if(k%3===1)fachada(claro,u,4+h*.5,.489,.135,h-.38,.053,true);
   }
   if(pisos>8)for(let j=3;j<pisos;j+=4)fachada(tom,0,4+j*3.28,.23,largura,.267,.562);
  }else if(tipo===0){
   // Cornijas de concreto e persianas verticais em alas, sem tapar o vidro inteiro.
   const lado=sorte()>.5?1:-1;
   const n=Math.round(largura/3.26);
   if(pisos>2){
    const base=lado*largura*(.5-1.5/n);
    for(let i=-3;i<=3;i++)fachada(tom,base+i*.43,h*.5+4,.275,.18,h-.32,.62);
   }
   for(let j=1;j<pisos;j++){
    fachada(claro,0,3.88+j*3.28,.30,largura,.176,.728);
    if(j%2===1)fachada(tom,0,3.76+j*3.28,.305,largura,.079,.59,true);
   }
  }else if(eixo){
   // Os guarda-corpos já são parte dos hotéis. Vãos entre apartamentos e plantas
   // ficam atrás do parapeito. Mantém-se a área reservada aos letreiros.
   for(const k of [-1,1])fachada(claro,k*largura*.258,4+h*.5,.624,.171,h-.31,1.33);
   for(let j=0;j<pisos;j++){
    const base=4+3.28*j;
    if(j>0)fachada(tom,0,base-.147,.733,largura*.9,.088,1.364,true);
    for(let k=-1;k<=1;k++){
     if(sorte()>.48)continue;
     const u=largura*(k*.27+(sorte()-.5)*.216);
     fachada(0x986556,u,base+.534,1.01,1.66,.674,.52,true);
     for(let i=-1;i<=1;i++){
      const a=.337+sorte()*.28;
      p(folha,cor([0x48703c,0x60844a,0x365638]),u+i*.538,base+1.012,1.04,.452,a,.311,true);
     }
    }
   }
  }else{
   const l=largura*(sorte()>.5?.58:.81);
   for(let j=1;j<pisos;j++){
    const u=(largura-l)*(j%4<2?.375:-.375);
    fachada(claro,u,4+j*3.28,.484,l,.186,1.213);
    fachada(tom,u,4.431+j*3.28,.976,l,.779,.127);
    fachada(concreto,u,4.868+j*3.28,.976,l,.087,.151,true);
   }
  }
 }
 const atualizarTorres=typeof torres56==='undefined'?null:torres56.construir(torres);
 for(const b of torres){
  cobrir(b);
  if(!atualizarTorres){frente(b,true);frente(b,false)}
 }
 const ultima=V(1e5,0,0);
 let economia;
 function atualizar(t){
  tempo.value=t;leve.value=eco?1:0;
  const pos=camera.position;
  if(atualizarTorres)atualizarTorres(pos);
  if(pos.distanceToSquared(ultima)<49&&eco===economia)return;
  ultima.copy(pos);economia=eco;
  for(const b of torres){
   const d=(b.x-pos.x)**2+(b.z-pos.z)**2;
   b.visivel=d<(eco?23104:62500);
   b.proxima=d<(eco?5476:19044);
   b.alta=pos.y>b.h-5;
  }
  for(const carregar of lotes)carregar();
 }
 atualizar(0);
 return {atualizar};
})();
