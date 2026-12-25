'use strict';
// Orla Térmica · E1 · QA-09 · r56 · Corretor automatizado /root/flora56.
// Artes autorais de fachada e interiores. Os índices começam no alto, à esquerda.
// Uma textura por coleção, semente privada. Não avança a sequência de mundo.js.
const jardim56=(()=>{
 const {sin,cos,PI,abs,sqrt,min,max}=Math,tau=2*PI;
 let placas,galeria,vaso;
 function sorteio(seed){
  return ()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296)
 }
 // As faces usam a convenção de UV do Three.js, v=1 no alto da imagem.
 function painel(nome,colunas,linhas,w,h,desenho){
  const tela=document.createElement('canvas');tela.width=w*colunas;tela.height=h*linhas;
  const c=tela.getContext('2d');
  for(let i=0;i<colunas*linhas;i++){
   c.save();c.translate(w*(i%colunas),h*Math.floor(i/colunas));
   c.beginPath();c.rect(0,0,w,h);c.clip();c.lineCap=c.lineJoin='round';
   desenho(c,i,w,h);c.restore()
  }
  // A fibra ou o esmalte recebem grão fino, irregular, independente das casas.
  const placa=nome==='Louça',r=sorteio(85182),p=document.createElement('canvas');
  p.width=211;p.height=193;
  const g=p.getContext('2d'),d=g.createImageData(p.width,p.height);
  for(let j=0;j<d.data.length;j+=4){
   const l=r()>.49?249:23;
   d.data[j]=l;d.data[j+1]=l;d.data[j+2]=l;d.data[j+3]=r()*(placa?15:34)
  }
  g.putImageData(d,0,0);c.fillStyle=c.createPattern(p,'repeat');c.fillRect(0,0,tela.width,tela.height);
  const mapa=new THREE.CanvasTexture(tela);
  mapa.colorSpace=THREE.SRGBColorSpace;mapa.anisotropy=4;mapa.name=nome+' · jardim56';
  return new THREE.MeshBasicMaterial({name:mapa.name,map:mapa})
 }
 // Traços em coordenadas locais. Cada pincel guarda apenas seu contexto.
 function pincel(c){
  function rect(t,x,y,w,h){c.fillStyle=t;c.fillRect(x,y,w,h)}
  function oval(t,x,y,w,h=w,a=0){
   c.beginPath();c.ellipse(x,y,w,h,a,0,tau);c.fillStyle=t;c.fill()
  }
  function risco(t,e,x,y,...p){
   c.beginPath();c.moveTo(x,y);for(let i=0;i<p.length;i+=2)c.lineTo(p[i],p[i+1]);
   c.strokeStyle=t;c.lineWidth=e;c.stroke()
  }
  function poli(t,x,y,...p){
   c.beginPath();c.moveTo(x,y);for(let i=0;i<p.length;i+=2)c.lineTo(p[i],p[i+1]);c.closePath();
   c.fillStyle=t;c.fill()
  }
  function tinta(t,path,e=0){
   c.beginPath();path(c);
   if(e){c.strokeStyle=t;c.lineWidth=e;c.stroke()}else{c.fillStyle=t;c.fill()}
  }
  function curva(t,e,x,y,...p){
   c.beginPath();c.moveTo(x,y);for(let i=0;i<p.length;i+=6)c.bezierCurveTo(...p.slice(i,i+6));
   c.strokeStyle=t;c.lineWidth=e;c.stroke()
  }
  function grad(y0,y1,...cores){
   const g=c.createLinearGradient(0,y0,0,y1);cores.forEach((t,i)=>g.addColorStop(i/(cores.length-1),t));return g
  }
  function local(x,y,sx,sy,a,fn){c.save();c.translate(x,y);c.rotate(a);c.scale(sx,sy);fn();c.restore()}
  function petala(t,x,y,a,l,d){
   local(x,y,1,1,a,()=>tinta(t,b=>{
    b.moveTo(0,0);b.quadraticCurveTo(l*.37,-d,l,0);b.quadraticCurveTo(l*.44,d,0,0)
   }))
  }
  return {rect,oval,risco,poli,tinta,curva,grad,local,petala}
 }
 // Nove barrados de louça. O nome e o número vêm da mesma ficha do lote.
 const esmaltes=[
  ['#fff6e1','#123f82','#1c7da4','#c67c2b'],
  ['#fdf6df','#155452','#2e8877','#cc6028'],
  ['#fff1d1','#762d27','#c4512e','#c28a25'],
  ['#183f5d','#ffe7ad','#5dc7bc','#ffbe65'],
  ['#f6e8cc','#273c55','#c95032','#659369'],
  ['#e0efef','#132f4b','#137189','#c78e42'],
  ['#254e44','#fff2c6','#efaa5b','#9dceb2'],
  ['#fff6e0','#4c2e4d','#97547f','#ca792d'],
  ['#fbebcf','#892e20','#267469','#e69723']
 ];
 function azulejo(c,i,w,h){
  const casa=malha56.casas[i],k=casa?.estilo??0;
  const [fundo,azul,verde,ouro]=esmaltes[k],r=sorteio(8923+i*37);
  const {rect,oval,risco,poli,curva,grad,local,petala}=pincel(c);
  c.scale(w/200,h/100);
  rect(fundo,0,0,200,100);
  rect(grad(0,100,'#ffffff42','#ffffff00','#ffffff06','#7353282a'),0,0,200,100);
  for(const [v,cor,e] of [[.9,'#44260e58',1.9],[2.1,'#ffffe891',1],[5.4,azul,2.9],[9.2,verde,1.16]]){
   c.strokeStyle=cor;c.lineWidth=e;c.beginPath();c.roundRect(v,v,200-2*v,100-2*v,6.5-v*.41);c.stroke()
  }
  function flor(x,y,l,n,a,t){
   for(let j=0;j<n;j++)petala(t,x,y,a+j*tau/n,l,l*.64);
   oval(ouro,x,y,l*.28)
  }
  for(const s of [1,-1])local(s===1?0:200,0,s,1,0,()=>{
   // O esmalte acompanha a pequena variação da pincelada nas duas laterais.
   local(25,43,1,1,(r()-.5)*.035,()=>{
    if(!k){
     curva(azul,2,11,32,-21,7,18,-6,-10,-28);
     for(const j of [-1,0,1])flor(j===0?7:-5,j*19,j===0?11:7,6,0,j?verde:azul)
    }else if(k===1){
     curva(azul,1.8,0,31,-6,5,4,-8,5,-29);
     for(let j=0;j<6;j++)petala(j%2?verde:azul,j-3,26-j*8,j%2?-.94:-2.22,17-j*.53,7.6);
     oval(ouro,5,-23,4)
    }else if(k===2){
     for(let y=-20;y<=26;y+=21){
      poli(azul,0,y-10,10,y,0,y+10,-10,y);
      poli(ouro,0,y-6,6,y,0,y+6,-6,y);oval(fundo,0,y,2.5)
     }
    }else if(k===3){
     oval(ouro,-1,-14,8.1);
     for(let j=0;j<6;j++)curva(j%2?verde:azul,2.3,-11,j*5.8-3,-5,j*5.8+4,4,j*5.8-9,11,j*5.8-3)
    }else if(k===4){
     for(let j=0;j<11;j++)petala(j%2?ouro:verde,0,0,tau*j/11,14,6);
     oval(azul,0,0,5);
     for(let j of [-1,1])for(let l of [-1,1])petala(ouro,l*2,j*17,j*(l>0?.91:2.23),13,8)
    }else if(k===5){
     for(let j=0;j<3;j++){
      const y=j*20-22;
      poli(azul,-10,y,0,y+5,-10,y+10);poli(verde,10,y,0,y+5,10,y+10);oval(ouro,0,y+12,2.1)
     }
    }else if(k===6){
     for(const s of [-1,1])for(let j=0;j<5;j++)petala(j%2?verde:azul,0,0,s*(.85+.36*j),15+8*sin(j*PI/4),6);
     oval(ouro,0,0,4)
    }else if(k===7){
     curva(verde,1.9,0,31,-26,7,25,-6,-7,-28);
     flor(-2,-10,10.4,5,1,verde);flor(3,14,10.4,5,.4,azul);
     petala(ouro,-5,2,.04,16,6)
    }else{
     curva(verde,2.2,4,27,16,-13,-4,-18,-6,-30);
     for(let j=0;j<4;j++)petala(j%2?azul:verde,j*3.5-4,j*11-17,j%2?-2.8:-.7,14,8);
     for(let j=0;j<4;j++)oval(ouro,j*3-6,j*10-12,2.6)
    }
   });
   for(const y of [13.9,86.1]){
    oval('#4e302d72',14,y+.7,2.6);oval('#d7c6a0',14,y,2);
    risco('#6c5a4c',.83,12.96,y-1,15.04,y+1)
   }
  });
  if(!casa)return;
  const nome=casa.nome.split(' · ')[0];
  c.textAlign='center';c.textBaseline='alphabetic';
  c.font=k===1||k===3||k===5?'bold 63px "Segoe UI", Arial, sans-serif':'bold 69px Cambria, "Times New Roman", serif';
  const num=String(casa.num),m=c.measureText(num);
  const topo=m.actualBoundingBoxAscent??47,base=m.actualBoundingBoxDescent??1;
  local(100,38,min(1,107/m.width),47.5/(topo+base),0,()=>{
   c.fillStyle=azul;c.fillText(num,0,(topo-base)/2)
  });
  for(const s of [-1,1]){
   risco(verde,1.1,100+s*6,68,100+s*36,68);oval(ouro,100+s*39,68,1.4)
  }
  poli(ouro,100,65.3,104,68,100,70.7,96,68);
  c.font='bold 14.4px "Segoe UI", Arial, sans-serif';c.fillStyle=azul;c.fillText(nome,100,85.1,128);
 }
 function numeros(){return placas??=painel('Louça',10,9,200,100,azulejo)}

 // Coleção para os interiores. Desenhos em tela 3:2, com luz e paleta próprias.
 function tela(c,i,w,h){
  const {rect,oval,risco,poli,tinta,curva,grad,local,petala}=pincel(c);
  const r=sorteio(5928+i*4192),cor=a=>a[Math.floor(r()*a.length)];
  const palha='#ffefc9',giz='#fff8e5',noite='#122d40',verde='#125555',ocre='#eba742',barro='#c55334';
  c.scale(w/480,h/320);
  function ceu(...a){rect(a.length===1?a[0]:grad(0,310,...a),0,0,480,320)}
  function nuvens(t,y,n){
   for(let j=0;j<n;j++){
    const x=560*r()-50,k=y*r(),s=22+r()*83;
    curva(t,1+r()*5,x,k,x+s*.2,k+4,x+.65*s,k-6,x+s,k-4)
   }
  }
  function gaivota(x,y,s,t){
   local(x,y,s,s,-.27+r()*.45,()=>{
    tinta(t,b=>{
     b.moveTo(-21,-7);b.quadraticCurveTo(-8,-11,0,-2);b.quadraticCurveTo(7,-10,21,-9);
     b.quadraticCurveTo(8,-7,0,3);b.quadraticCurveTo(-8,-8,-21,-7)
    })
   })
  }
  function mar(y,a,b,brilho,n=280){
   rect(grad(y,320,a,b),0,y,480,322-y);
   for(let j=0;j<n;j++){
    const u=r(),x=r()*525-45,l=(4+r()*36)*(.42+u),z=y+2+u*u*(320-y);
    curva(cor(brilho),.72+r()*(.81+u),x,z,x+l*.4,z+u*4,x+l*.6,z-u*4,x+l,z)
   }
  }
  function reflexo(x,y,l,cores){
   for(let j=0;j<92;j++){
    const z=y+r()*(323-y),m=l*(.62+.15*r()+.43*(z-y)/(323-y));
    const a=x+(r()-.5)*m-.08*m,b=r()*m*.61;
    risco(cor(cores),.8+2.41*r(),a,z,min(x+m*.61,a+b),z-.4+r())
   }
  }
  function jangada(x,y,s,inverso,vela,sec,corpo){
   local(x,y,s*inverso,s,0,()=>{
    risco(corpo,1.1,31,-1,-1,-102,-37,-2);
    risco(corpo,2.6,-1,-1,-1,-105);
    tinta(vela,b=>{
     b.moveTo(1,-99);b.bezierCurveTo(14,-88,32,-45,39,-17);
     b.quadraticCurveTo(28,-11,1,-8);b.closePath()
    });
    tinta(sec,b=>{
     b.moveTo(4,-91);b.quadraticCurveTo(25,-64,39,-17);
     b.lineTo(27,-14);b.quadraticCurveTo(24,-53,4,-91)
    });
    poli(vela,-4,-79,-4,-13,-29,-19);risco(sec,1,-4,-77,-14,-20);
    risco(corpo,2.5,-7,-8,41,-16);
    poli(corpo,-42,-5,47,-7,35,1,-34,1);
    risco(ocre,1.7,-32,-3,36,-5);
    oval(corpo,-14,-15,2.2);risco(corpo,4,-16,-6,-14,-12);
    for(let j=0;j<7;j++){
     const x=-29+r()*30,y=3+j*2.6;
     risco(j%3?vela:corpo,1.4,x,y,x+15+21*r(),y+.3)
    }
   })
  }
  function coqueiro(x,y,s,lado,escuro,luz){
   local(x,y,s*lado,s,0,()=>{
    tinta(escuro,b=>{
     b.moveTo(-9,3);b.bezierCurveTo(-2,-85,13,-141,44,-180);
     b.bezierCurveTo(21,-128,10,-69,9,3)
    });
    curva(luz,2.2,6,-3,7,-69,21,-128,43,-177);
    for(let j=0;j<20;j++){
     const u=j/20;
     risco(luz,1.3,5+37*u*u,-6-j*8.8,36*u*u-3,-5-j*8.8)
    }
    local(43,-176,1,1,0,()=>{
     for(const [j,a] of [-3.1,-2.54,-2.11,-1.33,-.75,-.28,.21,.65,1.45,2.42].entries()){
      const t=j%3?escuro:luz,n=58+r()*43,f=j===8?13:31;
      local(0,0,1,1,a,()=>{
       curva(t,2,0,0,n*.23,-14,n*.72,-12,n,f);
       for(let k=0;k<18;k++){
        const u=k/19,v=u*u;
        const x=n*u,y=-39*u*(1-u)+f*v*u,d=(3+15*sin(u*PI))*(.7+r()*.51);
        poli(t,x,y+1,x+n*.089,y+1,x+d*.62+6,y+d);
        if(k%3!==1)poli(t,x,y+2,x+6,y+2,x+12,y-d*.57)
       }
      })
     }
     for(let k=0;k<7;k++)oval(k%3?escuro:luz,r()*19-9,r()*13-2,5,6)
    })
   })
  }
  function onda(t,y,v,fase){
   c.beginPath();c.moveTo(-2,329);
   for(let x=-2;x<491;x+=5)c.lineTo(x,y+v*sin(x*.019+fase)+v*.52*cos(x*.034+1.75*fase)+2*r());
   c.lineTo(490,329);c.fillStyle=t;c.fill()
  }
  // Velas na enseada.
  if(i===0){
   ceu('#2c7896','#95d4d1','#ffe595');oval('#ffdd89',337,94,49);
   nuvens('#fff0d389',148,28);
   onda('#75a583',168,13,1);onda('#146769',182,11,2);
   mar(189,'#2b97a4','#123e61',['#f4ffe0a4','#115a6db4','#92ddcd99']);
   reflexo(333,189,72,['#ffde8caa','#f5e9ac81']);
   jangada(320,200,.48,-1,giz,'#e2a861',noite);
   jangada(162,256,1.97,1,giz,'#f1b347','#132339');
   onda('#178388',292,9,2.1);onda('#bae6ce',308,9,1.2);
   for(let j=0;j<6;j++)gaivota(200+j*25,34+9*sin(2*j),.25+j*.061,noite)
  }
  // Costela e estrelícia, guache sobre fundo cru.
  if(i===1){
   ceu('#f1dfc6');oval('#df7045',280,137,109);rect('#df7045',171,137,218,188);
   for(const [x,y,a,l,d,t] of [[208,364,-2.16,278,82,verde],[89,351,-1.79,183,66,'#709259'],
      [249,352,-1.16,334,75,'#183d32'],[349,351,-.89,219,69,'#4e9276'],[309,338,-1.57,236,62,'#8f9e58']]){
    local(x,y,1,1,a,()=>{
     for(let j=0;j<12;j++){
      const u=j/12,tx=l*u,raio=d*sqrt(sin(PI*u))*(.87+.18*r());
      for(let s of [-1,1])petala(t,tx,0,s*(.74-.34*u),min(raio*1.37,l-tx+12),l*.122)
     }
     risco('#bfc894',2.5,0,0,l-16,0)
    })
   }
   for(const [x,y,k] of [[162,94,1],[257,153,.68]]){
    local(x,y,k,k,.12,()=>{
     curva('#20473a',5,0,0,13,39,19,97,24,254);
     poli(noite,-12,-1,78,-25,12,5);
     for(let j=0;j<6;j++)petala(j%2?'#df512b':'#f4aa2e',j*5,0,-2.41+.27*j,67-j*5,18)
    })
   }
  }
  // Espelho do entardecer.
  if(i===2){
   ceu('#513a68','#de5260','#f99354','#ffd380');oval('#ffe48d',258,137,76);
   nuvens('#ffce7b64',155,47);
   onda('#a0474d',168,18,.63);onda('#692f4b',181,9,2);
   mar(184,'#ec8150','#45234e',['#bc4552','#69305a','#f4905b']);
   reflexo(259,184,137,['#ffce7d','#ffc05b','#fff3ac']);
   jangada(125,218,.81,1,'#5f2d4f','#402243','#2e1f43');
   jangada(347,197,.38,-1,'#593054','#251f40','#251f40');
   for(let j=0;j<7;j++)gaivota(247+j*21,46+15*cos(j*.82),.63-j*.046,'#51223d');
   onda('#2c2141',309,18,1.9)
  }
  // Hachuras de xilogravura, mandacarus e serras.
  if(i===3){
   const t='#251e1a',p='#f4dfaa';ceu(p);
   for(let j=0;j<68;j++){
    const a=tau*j/68,d=59+r()*8,m=111+163*r();
    poli(t,304+d*cos(a),105+d*sin(a),304+m*cos(a-.012),105+m*sin(a-.012),304+m*cos(a+.012),105+m*sin(a+.012))
   }
   oval('#c04b23',304,105,51);oval(t,304,105,42);oval('#c04b23',304,105,39);
   for(let j=0;j<3;j++){
    const y=202+j*39;
    onda(p,y-9,17,j*1.2);onda(t,y,17,j*1.2);
    for(let k=0;k<95;k++){
     const x=k*5,z=y+17*sin(x*.019+j*1.2)+9*cos(x*.034+2.1*j);
     risco(p,1+r(),x,z+6,x-7,z+13+r()*16)
    }
   }
   for(const [x,y,s] of [[111,288,1.1],[409,265,.54],[217,300,.37]]){
    local(x,y,s,s,0,()=>{
     for(const [ext,cor] of [[34,p],[27,t],[4,p]]){
      risco(cor,ext,0,9,0,-196);
      for(const l of [-1,1]){
       const z=-53+l*16;
       curva(cor,ext*.78,0,z,48*l,z,47*l,z-12,47*l,z-74)
      }
     }
     for(let j=0;j<17;j++)risco(p,1.64,-8,-175+10*j,-8,-169+10*j);
     for(let j=0;j<5;j++)petala('#c04b23',0,-205,-2.87+j*.62,26-j,11)
    })
   }
   for(let j=0;j<18;j++)petala(t,318,315,PI+j*.175,34+r()*57,12)
  }
  // Rua de casas baixas, portas de duas folhas e platibandas pintadas.
  if(i===4){
   ceu('#2479a5','#77c1ce','#fff0d4');nuvens('#fff7d8a8',118,30);
   coqueiro(45,248,1,1,'#21505a','#567552');
   coqueiro(450,214,.85,-1,verde,'#416748');
   rect('#d5a878',0,245,480,90);
   for(const [x,l,y,t,f] of [[-18,98,142,'#c9614e','#732d38'],[80,123,105,'#e9b557','#974535'],
      [203,101,121,'#eec6ae','#a14129'],[304,112,148,'#57a497','#286067'],[416,100,116,'#e6a27b','#953e39']]){
    const meio=x+l*.5;
    rect(t,x,y,l,256-y);rect(f,x,234,l,25);
    poli('#39262a48',x,y,x+l,y,x+l,y+20,x+12,y+12,x+12,256,x,256);
    rect(palha,x-2,y-4,l+4,7);rect(palha,x+9,y-19,l-18,12);
    for(let j=0;j<6;j++)rect(f,x+14+j*(l-24)/6,y-17,5,8);
    poli(t,x+26,y-19,meio,y-37,x+l-26,y-19);
    risco(palha,5,x+22,y-19,meio,y-39,x+l-22,y-19);
    oval(f,meio,y-27,4);
    for(let j=0;j<3;j++){
     const u=x+l*(.2+j*.3),fim=j===1?256:220;
     rect(giz,u-12,168,24,fim-168);oval(giz,u,168,12);
     rect(verde,u-9,168,18,fim-168);oval(verde,u,168,9);
     for(let k=-1;k<=1;k++)risco('#1c7874',1.44,u+k*5,168,u+k*5,fim-2);
     rect(giz,u-9,171,18,2);rect(noite,u-9,176,18,2);
     if(j!==1)rect(giz,u-14,fim,28,4)
    }
    for(let j=0;j<20;j++)rect('#4025244a',x+r()*l,273+33*r(),5+r()*10,1.5)
   }
   rect('#ebd6a4',0,259,480,9);rect('#81534c',0,268,480,4);
   curva(noite,1.8,-8,13,183,96,302,49,494,18);
   for(let j=0;j<5;j++){
    const u=.415+j*.039,v=1-u,x=-8*v**3+549*u*v*v+906*u*u*v+494*u**3,y=13*v**3+288*u*v*v+147*u*u*v+18*u**3-2;
    oval(noite,x,y,6,3.5,-.57);oval(noite,x+4,y-4,2.5);risco(noite,2,x-5,y+1,x-10,y+7)
   }
  }
  // Cardume, impressão em duas tintas com detalhes em vermelho.
  if(i===5){
   ceu('#1c3553');
   for(let j=0;j<30;j++)for(let l=-1;l<9;l++){
    const x=l*62+j%2*31,y=j*12;
    curva('#275675',2,x,y,x+14,y-8,x+42,y-8,x+62,y)
   }
   for(let j=-1;j<5;j++)for(let k=-1;k<5;k++){
    const t=j===2&&(k===1||k===2)?'#e6743f':j%2?palha:'#4caaad',s=1+.13*sin(j+k);
    local(44+133*k+j%2*54,37+j*74,s,s,j===2?-.26:.08,()=>{
     poli(t,-21,0,-53,-19,-47,0,-53,19);
     petala(t,-34,0,0,91,48);
     poli(t,-17,-12,-8,-29,21,-17);poli(t,19,16,0,29,2,15);
     oval(noite,36,-4,4);oval(giz,37,-5,1);
     curva(noite,2,26,-15,17,-6,17,6,26,15);
     for(let b=0;b<6;b++)for(let l=0;l<2;l++){
      const x=b*6-21,y=l*11-5;
      curva(noite,1.6,x,y-5,x+6,y-3,x+6,y+3,x,y+5)
     }
    })
   }
  }
  // Manhã na lagoa, garças entre juncos.
  if(i===6){
   ceu('#638c8a','#edc795','#f4dec2');oval('#f7dcad',337,90,45);
   for(let j=0;j<2;j++){
    const t=j?'#476e60':'#588479';
    for(let l=0;l<74;l++){
     const x=500*r(),y=126-32*cos(x/134)+j*25;
     oval(t,x,y,9+24*r(),7+18*r());rect(t,x-10,y,23,138)
    }
   }
   mar(168,'#91a78f','#115557',['#fff6c349','#0c4e5440','#fcd48f70']);
   reflexo(337,168,54,['#ffe5a455','#f6cd8b55']);
   for(const [x,y,s,lado] of [[148,242,.93,1],[324,212,.66,-1]]){
    local(x,y,s*lado,s,0,()=>{
     for(const l of [-1,1]){
      risco('#553736',3.1,16*l,-71,10*l,-37,6*l,0);
      risco('#d09c51',1.15,10*l,-35,6*l,0)
     }
     oval('#d9e3d4',0,-79,44,20,-.51);
     poli(giz,-55,-57,-16,-92,19,-79);
     oval(giz,2,-83,38,15,-.49);
     for(let j=0;j<6;j++)petala('#eff2de',20,-88,2.68-.05*j,76-j*4,12);
     curva(giz,12,30,-92,61,-116,8,-106,28,-144);
     oval(giz,38,-144,15,7,-.29);
     poli(ocre,49,-148,86,-146,49,-142);
     oval(noite,42,-146,2.3);oval('#c8dcd0a6',0,1,22,1.5)
    })
   }
   for(const k of [-1,1])for(let j=0;j<106;j++){
    const x=(k<0?0:480)+196*r()*-k;
    petala(cor(['#275b46','#113f35','#638548','#c19e43']),x,341,-1.94+.79*r(),r()*126+38,6+r()*11)
   }
  }
  // Painel de ladrilhos hidráulicos.
  if(i===7){
   ceu('#f6edd5');
   const azul='#20467a',agua='#4399ab';
   for(let j=0;j<4;j++)for(let k=0;k<6;k++){
    local(k*80+40,j*80+40,1,1,.5*PI*((j+k)%2),()=>{
     rect('#4e6f7e',-40,-40,80,.9);rect('#4e6f7e',-40,-40,.9,80);
     for(let l=0;l<4;l++)local(0,0,1,1,l*PI*.5,()=>{
      poli(azul,0,-37,-8,-14,0,-8,8,-14);
      petala(agua,0,-37,PI*.5,26,9);
      petala(agua,-4,-5,-2.35,42,14);
      curva(azul,3,-40,-15,-21,-7,-12,-24,-15,-40);
      poli(azul,-40,-40,-40,-25,-25,-40);
      oval(ocre,-30,-30,3.1)
     });
     oval(azul,0,0,10);oval(ocre,0,0,6.4);oval(palha,0,0,2.4)
    })
   }
  }
  // Do alto das dunas.
  if(i===8){
   ceu('#288393','#6fb5c1','#ffefc4');nuvens('#fff8e585',97,28);
   onda('#5498a5',105,3,3);onda('#b0d4c4',121,5,.5);
   onda('#f3ce85',144,29,1.2);onda('#edd89c',173,31,3);
   onda('#de9a57',183,31,3);onda('#fff0c3',211,29,6.5);
   onda('#f2c583',246,31,2.6);onda('#cc8348',252,31,2.6);onda('#fbe3ac',297,39,4.6);
   for(let k=0;k<2;k++)for(let j=0;j<14;j++){
    const u=j/14,v=1-u,x=89+217*u+115*sin(u*PI),y=300-131*u;
    oval('#b88347',x+(-.5+k)*(9+v*10),y,1.7+1.35*v,3.4+2.4*v,1.08-.87*u)
   }
   for(let j=0;j<48;j++){
    const x=18+49*r(),y=255+31*r();
    petala(cor([verde,'#628755','#7b6a3c']),x,y,-2.1+r()*.98,15+63*r(),6.72)
   }
   for(let j=0;j<5;j++)gaivota(308+24*j,48+11*sin(j),.26+r()*.37,noite)
  }
  // Caju no ramo, frutos com castanha e nervuras em tinta clara.
  if(i===9){
   ceu('#153f40','#235f4f');oval('#eeb55f',215,115,122);
   curva('#2a3a31',16,-10,307,125,158,224,5,496,76);
   for(const [x,y,a,l,t] of [[262,75,-2.5,186,'#36704c'],[237,79,-3.03,201,'#659855'],[343,53,-.5,136,'#7ea24f'],
     [329,58,.44,144,'#326444'],[111,174,-2.36,144,'#56885b'],[121,194,2.97,172,'#81a353'],
     [320,302,-.85,189,'#76a34c'],[338,307,-.25,182,'#3e7850']]){
    local(x,y,1,1,a,()=>{
     tinta(t,b=>{b.moveTo(0,0);b.bezierCurveTo(l,-.75*l,l*1.4,.12*l,l*.72,.23*l);b.quadraticCurveTo(l*.45,.32*l,0,0)});
     risco('#ccd58a',1.77,0,0,l*.91,0);
     for(let k=0;k<6;k++)for(const s of [-1,1]){
      const u=.19+.105*k;
      risco('#b6c37a',1.32,l*u,0,l*(u+.11),l*.19*s)
     }
    })
   }
   for(const [x,y,a,s,f,g] of [[322,60,-.14,1,'#e8692f','#a43224'],[227,93,.27,1.18,'#ffbd4c','#d46829']]){
    local(x,y,s,s,a,()=>{
     risco('#344635',6,0,-12,0,15);
     tinta(grad(14,137,f,f,g),b=>{
      b.moveTo(0,3);b.bezierCurveTo(-39,4,-21,32,-46,77);b.bezierCurveTo(-72,123,-33,151,0,128);
      b.bezierCurveTo(36,148,71,113,48,78);b.bezierCurveTo(27,42,40,7,0,3)
     });
     curva('#ffda78',6,-16,24,-17,47,-26,69,-36,88);
     curva('#665847',18,-3,128,-23,148,-1,166,14,151);
     curva('#b6ac82',5,-7,130,-22,145,-4,160,11,150)
    })
   }
  }
  // Farol, quebra-mar e fachos na noite.
  if(i===10){
   ceu('#101e42','#28536f','#9d6986');
   for(let j=0;j<112;j++)oval(giz,r()*480,r()*184,.33+r()*.94);
   oval('#ffe893',354,89,43);oval('#233c5d',338,77,40);
   poli('#fae9b441',136,71,494,84,494,145,136,77);
   poli('#fae9b43c',132,70,-2,31,-2,62,132,76);
   mar(199,'#134465','#081938',['#4480ac','#153252','#dfac986b']);
   reflexo(361,199,57,['#fbdeb350','#9eb3dc80']);
   for(let j=0;j<7;j++){
    const w=17+j*2.88,y=93+j*19.3;
    poli(j%2?barro:palha,136-w,y,136+w,y,139+w,y+20,133-w,y+20);
    poli('#24204663',136-w,y,132-w*.4,y,131-w*.4,y+20,133-w,y+20);
    if(!(j%2))rect(noite,136,y+5,5,10)
   }
   rect(noite,105,88,62,7);rect(noite,117,61,38,27);rect('#ffd579',121,63,30,21);
   for(let j=0;j<3;j++)rect(noite,126+j*9,63,2,24);
   for(let j=0;j<3;j++)risco(noite,1.5,106,88-4*j,166,88-4*j);
   poli(barro,111,61,136,42,161,61);risco(noite,2.5,136,31,136,47);
   oval('#fff5bf',136,72,8);onda(noite,290,16,.2);
   for(let j=0;j<92;j++){
    const x=r()*329,y=222+abs(x-136)*.39+r()*57;
    oval(cor(['#152438','#1d2b40','#254051','#293754']),x,y,7+24*r(),9+12*r(),r()*1.5)
   }
  }
  // Abstração de arcos, sol e ondulações.
  if(i===11){
   ceu('#f5e5ca');oval('#cf5136',334,96,65);
   for(let j=0;j<12;j++){
    const m=164-j*9.78;
    tinta(j<7?'#20645d':'#298779',b=>{b.arc(104,181,m,PI,2*PI);b.lineTo(104+m,320)},5.4)
   }
   rect('#995833',-4,206,193,116);oval('#edaa3e',128,206,61);rect('#edaa3e',66,206,123,125);
   rect(noite,179,229,310,100);oval(noite,298,229,119,57);
   for(let j=0;j<11;j++){
    const y=217+j*8;
    curva(palha,2.42,159,y,233,y-39,317,y+28,361,y-3,400,y-32,439,y-61,493,y-53)
   }
   for(let j=0;j<6;j++)petala('#232c36',65,321,-1.89+.27*j,128+13*r(),24)
  }
  // Quebra de onda sobre águas rasas vista de cima.
  if(i===12){
   ceu('#085478','#1b908f','#87d8b8');
   for(let j=0;j<300;j++){
    const x=r()*480,y=r()*300;
    curva('#d9f4d022',r()*7,x,y,x+13,y-8,x+21,y-8,x+30,y-5)
   }
   const praia=x=>222+39*cos(.019*x)+18*sin(.035*x)-x*.073;
   for(const [e,t] of [[-19,'#62afa5'],[-7,'#d6f1cf'],[3,'#cfa669'],[23,'#ffde9c']]){
    tinta(t,b=>{b.moveTo(-2,322);for(let x=-2;x<=486;x+=3)b.lineTo(x,praia(x)+e+5*r());b.lineTo(486,322)})
   }
   for(let j=0;j<1086;j++){
    const x=480*r(),y=praia(x)-56*r()**2;
    oval('#f3ffe6ab',x,y,1+r()*3.6,.7+r()*1.6,r()*.7)
   }
   for(const [x,y,t] of [[96,297,barro],[134,287,ocre],[252,275,verde],[298,277,barro],[370,255,ocre],[410,236,verde]]){
    oval('#774c376a',x+9,y+6,17,14);
    for(let j=0;j<12;j++)local(x,y,1,1,j*tau/12,()=>poli(j%2?giz:t,0,0,15,0,13,7.5));
    oval(palha,x,y,2.7)
   }
   local(173,75,1,1,-.64,()=>{
    oval('#136473',4,9,52,8);oval(giz,0,0,51,8);oval('#743731',0,0,38,5);
    risco('#f4af4b',2.2,-24,-4,-24,5);risco('#f4af4b',2.2,7,-4,7,5)
   })
  }
  // Coqueiral da enseada, poucas cores e recortes largos.
  if(i===13){
   ceu('#f48756','#ffba6b','#fff0bb');oval('#ffedb5',312,115,71);
   onda('#9a5a54',180,15,2);onda('#7e5451',197,7,2.73);
   mar(202,'#245759','#213f49',['#ded09185','#69a095','#336563']);
   reflexo(316,202,73,['#fff290','#ffb15a']);
   onda('#1c3833',288,32,4);
   coqueiro(55,274,1.12,1,'#102d32','#30584a');coqueiro(182,284,.85,-1,'#163331','#486b45');
   for(let j=0;j<50;j++)petala('#122b2a',185*r(),326,-2.14+r(),r()*95,10+r()*14)
  }
  // Janelas, vasos e sombra da varanda.
  if(i===14){
   ceu('#d87a53');
   for(let j=0;j<3;j++){
    const x=25+j*154;
    poli('#8d4342',x-5,58,x+118,58,x+154,102,x+154,281,x+33,281,x-5,240);
    rect('#efd1a3',x-4,41,128,201);rect(noite,x+7,51,106,179);
    for(let u=0;u<2;u++){
     const l=x+9+u*53,k=j===1?'#e0a641':'#238581';
     rect(k,l,53,49,175);rect(j===1?'#ae5b2e':'#16454c',l+4,60,42,125);
     for(let a=0;a<17;a++)rect(k,l+4,60+7*a,42,5)
    }
    rect('#fff4cc',x-9,230,138,14);rect('#efd1a3',x-9,34,138,11);
    for(let j=0;j<4;j++)if(j!==2){
     const a=x+11+j*29;
     for(let k=0;k<13;k++)petala(cor(['#386240','#a2a23c',verde]),a,214,-2.4+r()*1.7,23+26*r(),11);
     for(let k=0;k<9;k++)oval(cor([palha,'#ed563c','#ed8738']),a-15+r()*30,184+r()*20,3.2);
     poli('#8c352d',a-13,207,a+13,207,a+9,230,a-10,230);rect('#bb5637',a-14,205,28,6)
    }
   }
   for(let j=0;j<5;j++){
    const x=13+j*83;
    rect('#964640',x,288,69,4);rect('#964640',x+6,292,5,27)
   }
   rect('#f3c789',0,280,480,11)
  }
  // Mandala de renda, linha branca sobre tecido de anil.
  if(i===15){
   ceu('#183953','#224b63','#18334d');
   for(let u=-1;u<=1;u++)for(let v=-1;v<=1;v++){
    local(240+245*u,160+245*v,1,1,0,()=>{
     for(const l of [17,36,41,92,97,122]){
      tinta(palha,b=>b.arc(0,0,l,0,tau),1.7)
     }
     for(let j=0;j<24;j++)local(0,0,1,1,j*PI/12,()=>{
      petala(giz,40,0,0,52,10);
      petala('#254d64',44,0,0,43,5);
      if(j%2)petala(ocre,7,0,0,26,11);
      for(let k=0;k<3;k++){
       const y=9*k-9;
       oval(giz,103,y,3.4);oval(giz,116,y,2.3);risco(palha,1.1,105,y,114,y)
      }
     });
     oval(ocre,0,0,5.5)
    })
   }
  }
 }
 function quadros(){return galeria??=painel('Tela',4,4,480,320,tela)}

 // Seção em metros. Boca de 1,35 × 0,40 e batente a 0,33 do piso.
 // Os dois lados das folhas são modelados para aceitar material FrontSide.
 function floreira(){
  if(vaso)return vaso;
  const T=THREE,v=(x,y,z)=>new T.Vector3(x,y,z),cor=t=>new T.Color(t),r=sorteio(78412);
  const pontos=[],cores=[],urna=new T.BufferGeometry();
  function ponto(a,t,f){
   pontos.push(a.x,a.y,a.z);cores.push(t.r*f,t.g*f,t.b*f)
  }
  function tri(a,b,c,t,k=1,l=k,m=k){
   ponto(a,t,k);ponto(b,t,l);ponto(c,t,m)
  }
  function quad(a,b,c,d,t,u=1,v=1){tri(a,b,c,t,u,u,v);tri(a,c,d,t,u,v,v)}
  function aro(w,d,y){
   const b=.019;
   return [v(-w+b,y,d),v(w-b,y,d),v(w,y,d-b),v(w,y,b-d),
    v(w-b,y,-d),v(b-w,y,-d),v(-w,y,b-d),v(-w,y,d-b)]
  }
  let anterior=aro(.622,.157,0);
  const pe=v(0,0,0),solo=v(0,.298,0),terra=cor(0x4b3025);
  for(let j=0;j<8;j++)tri(pe,anterior[(j+1)%8],anterior[j],terra);
  function perfil(w,d,y,t,u=1,f=1){
   const proximo=aro(w,d,y),a=cor(t);
   for(let j=0;j<8;j++){
    const k=(j+1)%8;quad(anterior[j],anterior[k],proximo[k],proximo[j],a,u,f)
   }
   anterior=proximo
  }
  perfil(.622,.157,.024,0x785344,.49,.86);
  perfil(.647,.178,.037,0xb78869,.69,1);
  perfil(.658,.188,.234,0xe6cbad,.69,1);
  perfil(.659,.189,.25,0xb05d43,.97,.86);
  perfil(.662,.191,.277,0xefd6b6,1,.76);
  perfil(.675,.2,.284,0x93472e);
  perfil(.675,.2,.318,0xc77149,.79,1);
  perfil(.669,.194,.33,0xeba276);
  perfil(.604,.136,.33,0xe2996d);
  perfil(.597,.129,.322,0xb15b3e);
  perfil(.597,.129,.296,0x925039,1,.42);
  for(let j=0;j<8;j++)tri(solo,anterior[j],anterior[(j+1)%8],terra,1,.61,.61);

  // Caule e folha lanceolada com dobra ao longo da nervura.
  function eixo(normal){
   const u=v(1,0,0).cross(normal).normalize(),w=normal.clone().cross(u);
   return (o,a,l,h)=>o.clone().addScaledVector(u,l*cos(a)).addScaledVector(w,l*sin(a)).addScaledVector(normal,h)
  }
  function haste(a,b){
   const n=b.clone().sub(a).normalize(),p=eixo(n),t=cor(0x5b863a);
   for(let j=0;j<3;j++){
    const u=j*tau/3,f=(j+1)*tau/3;
    quad(p(a,u,.007,0),p(a,f,.007,0),p(b,f,.0047,0),p(b,u,.0047,0),t,.52,1.08)
   }
  }
  function folha(o,a,tamanho,t,levante){
   const x=max(-.663,min(.663,o.x+tamanho*cos(a)));
   const z=max(-.185,min(.185,o.z+tamanho*sin(a)));
   const ponta=v(x,o.y+levante,z),meio=o.clone().lerp(ponta,.49);
   meio.y+=.019+r()*.045;
   const n=ponta.clone().sub(o).normalize();
   const l=v(n.z,0,-n.x).normalize(),alto=n.clone().cross(l);
   const largura=tamanho*(.158+.099*r());
   const espinha=meio.clone().addScaledVector(alto,.009);
   const baixo=meio.clone().addScaledVector(alto,-.005);
   const a1=meio.clone().addScaledVector(l,largura),a2=meio.clone().addScaledVector(l,-largura);
   for(const p of [a1,a2,espinha,baixo]){
    p.z=max(-.193,min(.193,p.z));p.x=max(-.664,min(.664,p.x))
   }
   tri(o,espinha,a1,t,.58,.93,1.05);tri(espinha,ponta,a1,t,.93,1.32,1.05);
   tri(o,a2,espinha,t,.56,.73,1.12);tri(espinha,a2,ponta,t,1.12,.73,1.29);
   tri(o,a1,baixo,t,.42,.78,.89);tri(baixo,a1,ponta,t,.89,.78,1.13);
   tri(o,baixo,a2,t,.36,.79,.73);tri(baixo,ponta,a2,t,.79,1,.73)
  }
  // Corolas de cinco pétalas, miolo em relevo e verso fechado.
  function flor(o,n,t,l){
   const p=eixo(n),fase=tau*r(),borda=[],miolo=[],mel=cor(0xffc638);
   for(let j=0;j<5;j++){
    const a=fase+tau*j/5;
    borda.push(p(o,a-.62,l*.41,.009),p(o,a-.46,l*.78,.016),
     p(o,a-.23,l,.017+r()*.006),p(o,a+.22,l*.97,.014+r()*.01),p(o,a+.45,l*.71,.012));
    miolo.push(p(o,a,l*.225,.001))
   }
   const base=p(o,0,0,-.014),centro=p(o,0,0,.013);
   for(let j=0;j<borda.length;j++){
    const a=borda[j],b=borda[(j+1)%borda.length];
    tri(o,a,b,t,.49,j%5?.99:.78,1.16);
    tri(base,b,a,t,.41,.88,.81)
   }
   for(let j=0;j<5;j++)tri(centro,miolo[j],miolo[(j+1)%5],mel,1.21,.88,.92)
  }
  const folhagem=[0x254e2b,0x497a36,0x347544,0x428c53,0x779b43,0x88ad46];
  const flores=[0xf44167,0xff653e,0xffdf8b,0xe53658,0xff9150,0xf04865,0xffb83f];
  for(let j=0;j<7;j++){
   const x=(j-3)*.168,o=v(x,.289,(r()-.5)*.11);
   const a=v(x+r()*.112-.056,.69+r()*.185,.03-r()*.135);
   const b=v(x+r()*.181-.091,.553+r()*.14,.081+r()*.036);
   haste(o,a);haste(o,b);
   for(let k=0;k<10;k++){
    const u=k*.084+.053,p=o.clone().lerp(k%3?a:b,u);
    const t=cor(folhagem[min(5,Math.floor(k*.36+r()*3))]);
    folha(p,j*3.52+2.4*k+.38*r(),.135+.07*r()-.034*u,t,.018+.117*u+.02*r())
   }
   flor(a,v(r()-.5,.36+r(),j%3?.83:-.55).normalize(),cor(flores[j]),.046+.028*r());
   flor(b,v(r()-.5,.21+r(),.86).normalize(),cor(flores[(j+3)%7]),.039+.021*r())
  }
  // Forração entre as hastes, com brotos de portes diferentes.
  for(let j=0;j<9;j++){
   const o=v((j-4)*.139,.292,j%2?.069:-.057);
   for(let k=0;k<5;k++){
    const a=2.4*k+j*.81;
    const t=cor(folhagem[Math.floor(1+r()*5)]);
    folha(o,a,.105+.089*r(),t,.086+.121*r()+k*.014)
   }
  }
  urna.setAttribute('position',new T.Float32BufferAttribute(pontos,3));
  urna.setAttribute('color',new T.Float32BufferAttribute(cores,3));
  urna.computeVertexNormals();urna.computeBoundingBox();urna.computeBoundingSphere();
  urna.name='Floreira · Costa Clara';return vaso=urna
 }
 return {numeros,quadros,floreira}
})();
