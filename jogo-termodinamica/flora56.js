'use strict';
// Orla Térmica · E1 · QA-09 · r56 /root/flora56, r57 /root/urbanismo57.
// Paisagismo ilustrativo. Medidas de cena em metros. Os pontos dos pátios
// podem vir antes ou depois da instalação, sem interferir no rand() de mundo.
const flora56=(()=>{
 const especies=['coqueiro','carnauba','castanhola','flamboyant','ipe','macico','bromelia'];
 const reservas=[],jardins=[];
 let versao=0,catalogo=[],lerCatalogo;
 function reservar(x,z,largura,profundidade){
  if(![x,z,largura,profundidade].every(Number.isFinite)||largura<0||profundidade<0)
   throw new RangeError('Reserva de vegetação inválida');
  reservas.push([x,z,largura*.5+.8,profundidade*.5+.8]);versao++
 }
 function plantar(x,z,tipo,porte=1,piso=.15,giro){
  if(!especies.includes(tipo)||!(porte>0)||![x,z,porte,piso,giro??0].every(Number.isFinite))
   throw new RangeError('Espécie ou posição de plantio inválida');
  jardins.push({x,z,tipo,porte,piso,giro,origem:'patio'});versao++
 }
 function reservado(x,z){return reservas.some(([cx,cz,w,d])=>Math.abs(x-cx)<=w&&Math.abs(z-cz)<=d)}
 function inventario(){return (lerCatalogo?lerCatalogo():catalogo).map(p=>({...p}))}
 function gerador(k){
  return ()=>{k=(Math.imul(k,1664525)+1013904223)>>>0;return k/4294967296}
 }
 function local(x,z){return gerador((Math.imul(Math.round(x*100),73856093)^Math.imul(Math.round(z*100),19349663))>>>0)}
 function instalar(origens,palmas){
  const {sin,cos,abs,floor,min,max,sqrt,exp}=Math,suave=matchMedia('(prefers-reduced-motion: reduce)');
  const ang=(a,r,h)=>V(r*sin(a),h,r*cos(a));
  const cor=(n,k=1)=>new T.Color(n).multiplyScalar(k);
  const padrao=origens.map(o=>{
   const m=o.matriz.elements,x=m[12],z=m[14];
   return {x,z,giro:Math.atan2(m[8],m[10]),porte:o.escala}
  });
  const jardinsOrla=[],sombreiros=[];
  for(const o of [...scene.children]){
   if(!o.isInstancedMesh)continue;
   const vasos=o.geometry.name==='Jardineiras da orla';
   if(!vasos&&o.geometry!==umbrella)continue;
   const a=o.instanceMatrix.array;
   if(vasos){
    // Cada caixa original continha 12 elipsoides dispostos sobre o solo.
    for(let j=0;j<o.count;j+=12){
     const x=Math.round((a[16*j+12]-.34*sin(2.4))*100)/100;
     const z=Math.round((a[16*j+14]+1.21)*100)/100;
     jardinsOrla.push({x,z})
    }
    o.removeFromParent();
   }else{
    for(let j=0;j<o.count;j++)sombreiros.push([a[16*j+12],a[16*j+14]])
   }
  }
  function livre(x,z){
   if(reservado(x,z)||typeof acessos56!=='undefined'&&acessos56.some(a=>Math.hypot(a.x-x,a.z-z)<a.largura*.5+4))return false;
   if(x>20){
    if(abs(z+92)<23||abs(z+162)<4||abs(z-275)<5||abs(z-225)<6||Math.hypot(x-31,z+231)<10.5)return false;
    if(sombreiros.some(([a,b])=>Math.hypot(a-x,b-z)<2.4))return false;
    if([175,125,75].some(b=>Math.abs(z-b)<4&&x<29))return false
   }else if(x>0){
    if([177.7,49.7,-78.3,-238.3].some(b=>abs(z-b)<3.2))return false;
    if(abs(z-154.64)<2||abs(z+92)<2.7||abs(z+162)<2.4||abs(z-275)<2.2)return false
   }else{
    if(locais.some(([a,b])=>abs(a-x)<9.5&&abs(b-z)<9.5))return false;
    // Portas e placas de estudo na calçada, inclusive as dos postos
    // industriais cujo ponto de chegada do automóvel fica na avenida.
    for(const [a,b,d] of [[-13,150.8,3.2],[-113,250,5],[-113,-33,6],[-13,67,6],[-213,167,6],
     [-212,-143,7],[-312,158,7],[-312,-235,7],[-13,133,5],[-13,-155,6]])
     if(abs(x-a)<4&&abs(z-b)<d)return false;
    if(jardinsOrla.some(v=>abs(x-v.x)<1.55&&abs(z-v.z)<2.25))return false
   }
   return true
  }
  // O círculo de resguardo da rua não cobre todos os cantos de uma rampa.
  // Checar também o retângulo até 6 m da guia, inclusive em pátios manuais.
  function naRampa(x,z){
   return typeof acessos56!=='undefined'&&acessos56.some(a=>{
    const dx=abs(a.x-x),dz=abs(a.z-z);
    return (a.eixo?dx:dz)<=a.largura*.5+1.4&&(a.eixo?dz:dx)<=6
   })
  }
  function distribuir(){
   const arvores=[];
   for(const {x,z,giro,porte} of padrao){
    if(!livre(x,z))continue;
    const r=local(x,z),s=r(),praia=x>20,orla=x>0;
    let tipo,escala=porte;
    if(praia)tipo='coqueiro';
    else if(orla){
     tipo=s<.17?'carnauba':s<.31?'castanhola':'coqueiro';
     if(z===150)tipo='coqueiro';
     if(z===134||z===214)tipo='castanhola';
     if(z===118||z===182)tipo='carnauba'
    }else{
     tipo=s<.16?'coqueiro':s<.29?'carnauba':s<.61?'castanhola':s<.82?'flamboyant':'ipe';
     if(x> -13&&x< -12){
      if(z===158)tipo='flamboyant';
      if(z===147){tipo='carnauba';escala=.82}
      if(z===185)tipo='castanhola';
      if(z===115)tipo='ipe'
     }
    }
    const copa=tipo!=='coqueiro'&&tipo!=='carnauba';
    if(copa)escala=clamp(porte*.82+.21,.92,orla?1.05:1.18);
    const piso=praia?-.11:orla?.172:.15;
    arvores.push({x,z,piso,tipo,porte:escala,giro,origem:praia?'praia':orla?'orla':'rua'})
   }
   // Preencher alguns intervalos longos nas transversais. O miolo dos
   // quarteirões e as passagens de pedestres permanecem livres.
   for(let x0=-350;x0<=-50;x0+=100)for(let z0=-250;z0<=250;z0+=100){
    const r=local(x0,z0);
    for(let i=0;i<3;i++){
     if(r()<.16)continue;
     const x=i===0?x0-37.92:x0-6.2+r()*9.65;
     const z=i===0?z0-5+r()*10:z0+(i===1?-37.83:37.83);
     if(!livre(x,z)||arvores.some(p=>Math.hypot(x-p.x,z-p.z)<9.5))continue;
     const tipo=['castanhola','ipe','flamboyant','castanhola','carnauba'][floor(r()*5)];
     arvores.push({x,z,piso:.15,tipo,porte:.93+.24*r(),giro:r()*TAU,origem:'rua'})
    }
   }
   for(const {x,z} of jardinsOrla){
    const r=local(x,z);
    for(let i=-1;i<=1;i++){
     const tipo=i!==0||r()<.33?'macico':'bromelia';
     arvores.push({x:x+(r()-.5)*.32,z:z+i*.93,tipo,porte:1.06+r()*.19,piso:.737,giro:r()*TAU,origem:'vaso'})
    }
   }
   return arvores.concat(jardins).filter(p=>!naRampa(p.x,p.z))
  }
  // Nove regiões de uma textura comum. Os ramos são desenhados da base
  // para a ponta, com as folhas por cima dos pecíolos e espaços entre elas.
  const atlas=texture(1536,1536,c=>{
   const r=gerador(165419),tom=a=>a[floor(r()*a.length)];
   const pincel=(x,y,l,h,a,tinta)=>{
    c.fillStyle=tinta;c.beginPath();c.ellipse(x,y,l,h,a,0,TAU);c.fill()
   };
   function quadro(i,f){
    c.save();c.translate((i%3)*512,floor(i/3)*512);
    c.beginPath();c.rect(5,5,502,502);c.clip();f();c.restore()
   }
   function galho(x,y,X,Y,d,tinta){
    c.strokeStyle=tinta;c.lineWidth=d;c.beginPath();c.moveTo(x,y);
    c.quadraticCurveTo((x+X)*.5+5*r()-2,(y+Y)*.5+7*r()-3,X,Y);c.stroke()
   }
   function folha(x,y,a,l,w,color,veia){
    c.save();c.translate(x,y);c.rotate(a);
    c.beginPath();c.moveTo(0,0);
    c.bezierCurveTo(-w*.9,-l*.16,-w*1.4,-l*.7,0,-l);
    c.bezierCurveTo(w*1.51,-l*.65,w*.85,-l*.18,0,0);
    c.fillStyle=color;c.fill();
    if(l>18){
     c.beginPath();c.moveTo(0,0);c.quadraticCurveTo(w*.18,-l*.56,0,-l);
     c.bezierCurveTo(w*1.51,-l*.65,w*.85,-l*.18,0,0);
     c.fillStyle='#f9ed952d';c.fill();
     c.beginPath();c.moveTo(0,0);c.quadraticCurveTo(w*.17,-l*.3,0,-l*.95);
     if(veia)for(let j=1;j<=5;j++){
      const y=-j*.14*l,tam=(1-(j-3)**2*.1)*.68;
      for(const s of [-1,1]){
       c.moveTo(0,y);c.lineTo(s*w*tam,y-l*.14)
      }
     }
     c.strokeStyle='#f9f39e72';c.lineWidth=.64;c.stroke()
    }
    c.restore()
   }
   function folhagem(tipo){
    const tons=[
     ['#518030','#4d8235','#40783b','#366535','#667f27','#789e30','#438546','#25522f','#3f7542','#63963b','#6e9432'],
     ['#255638','#476722','#579346','#327350','#7b9e41','#346327','#80a245','#558627'],
     ['#438135','#3b702c','#7f9225','#749939','#527b23','#657c31','#408458','#3f6934']
    ][tipo];
    const plumas=[];
    for(let j=0;j<12;j++){
     const a=j*2.39996+.26*r(),b=.5+r()*.5;
     const x=252+152*b*sin(a),y=226+142*b*cos(a);
     const u=256+(x-256)*.38,v=479+(y-479)*.42;
     galho(254,506,u,v,5.2,'#604827');galho(u,v,x,y,2.6,'#675932');
     for(let k=0;k<(tipo===1?4:6);k++){
      const t=k*2.4+j*.22+r()*.37,l=(tipo===1?88:76)*(.55+r()*.6);
      const X=x+sin(t)*l,Y=y+cos(t)*l;
      galho(x,y,X,Y,1.86,'#75692d');plumas.push([X,Y,t,j])
     }
    }
    plumas.sort((a,b)=>b[1]-a[1]);
    for(const [x,y,a] of plumas){
     if(tipo===1){
      // Folhas bipinadas em pequenos leques de folíolos opostos.
      const l=53+34*r(),base=a*.25+r()*2-1;
      c.save();c.translate(x,y);c.rotate(base);
      for(let k=-1;k<=1;k++){
       c.save();c.rotate(k*.67);
       const h=l*(.85+r()*.22-.08*abs(k)),color=tom(tons);
       galho(0,3,0,-h,1.8,'#858847');
       for(let j=0;j<9;j++)for(const s of [-1,1]){
        const f=j*.105+.08;
        folha(0,-h*f,s*(.66+r()*.67),(.57+.62*sin(f*PI))*18,3.27+j*.04,r()<.75?color:tom(tons))
       }
       c.restore()
      }
      c.restore()
     }else{
      const n=tipo===0?5:4;
      for(let k=0;k<n;k++){
       const l=tipo===0?31+r()*35:26+r()*34;
       const color=tipo===0&&r()<.041?tom(['#ab6332','#cf7c34','#9a4327']):tom(tons);
       const t=tipo===0?k*TAU/n+a*.3+r()*.38:k*.78-1.56+sin(a)*.54;
       folha(x,y,t,l,(tipo===0?.366:.301)*l,color,true)
      }
     }
    }
   }
   for(let j=0;j<3;j++)quadro(j,()=>folhagem(j));
   function flores(vermelho){
    const cores=vermelho?['#dc3e20','#e1340c','#fa531c','#ff6824','#ec4b0e','#ff4820','#b63510']:
      ['#ffbe12','#ffda20','#f9b915','#f4c30d','#fff075','#f8aa03','#ffdb4b'];
    const pontos=[];
    for(let j=0;j<15;j++){
     const a=j*2.4+r()*.29,l=sqrt(r())*165;
     const x=256+sin(a)*l,y=233+cos(a)*l;
     galho(256,500,x,y,3,'#745127');
     for(let k=0;k<8;k++){
      const a=k*2.4+r()*.4,l=22+47*r(),X=x+sin(a)*l,Y=y+cos(a)*l;
      galho(x,y,X,Y,1.66,'#7e6e29');
      if(k%2===0)folha(X,Y,a,22+33*r(),12,'#78802c',false);
      pontos.push([X,Y])
     }
    }
    for(const [x,y] of pontos)for(let j=0;j<2;j++){
     const a=r()*TAU,X=x+sin(a)*23,Y=y+cos(a)*20,b=6+7*r(),color=tom(cores);
     pincel(X,Y,b*1.36,b*1.08,0,vermelho?'#802715':'#ae6313');
     for(let i=0;i<5;i++){
      const t=i*TAU/5+a;
      pincel(X+b*.83*sin(t),Y+b*.71*cos(t),b*.68,b,t,i===0?(vermelho?'#ff8142':'#ffe777'):color)
     }
     pincel(X,Y,b*.49,b*.36,0,vermelho?'#ffbc55':'#eb7e0c');
     pincel(X-b*.076,Y-b*.21,b*.18,b*.17,0,'#f8e989')
    }
   }
   quadro(3,()=>flores(false));quadro(4,()=>flores(true));
   quadro(5,()=>{
    galho(256,511,257,382,12,'#af9258');
    for(let j=0;j<57;j++){
     const a=(j/56-.5)*3.42+r()*.019,d=abs(a)/1.71;
     const l=403*(1-.51*d**1.9)*(.87+.17*r());
     c.save();c.translate(256,408);c.rotate(a);
     const color=tom(['#549062','#4b8a57','#548849','#749959','#408366','#568f64','#699954']);
     const b=12+3*r();
     c.beginPath();c.moveTo(0,0);c.lineTo(-b,-l*.7);
     c.lineTo(-3,-l);c.lineTo(0,-l*.91);c.lineTo(4,-l*.98);c.lineTo(b,-l*.68);
     c.fillStyle=color;c.fill();
     c.beginPath();c.moveTo(0,0);c.lineTo(3,-l*.96);c.lineTo(b,-l*.7);
     c.fillStyle='#fbf8b338';c.fill();galho(0,0,0,-l*.91,1.3,'#dacf9380');c.restore()
    }
   });
   quadro(6,()=>{
    c.fillStyle='#7b6856';c.fillRect(0,0,512,512);
    for(let k=0;k<3300;k++){
     const x=r()*512,y=r()*568-25,t=2+r()**3*30;
     galho(x,y,x+5*sin(y*.048+k*.016)+r()*3,y+9+r()*63,t,
      tom(['#463a3188','#69544496','#453e384f','#98765283','#ae9f8b9e','#b0ac9e6d','#69615d90']))
    }
    for(let k=0;k<2900;k++){
     const x=r()*512,y=r()*512;
     if(k%8===0)pincel(x,y,3+r()*14,4+r()*24,r(),tom(['#6f753e55','#c8bf966f','#63703440']));
     galho(x,y,x+r()*6.2-3,y+8+r()*30,.8+r()*2.66,tom(['#231e1854','#5043336e','#eddbbd5b']))
    }
   });
   quadro(7,()=>{
    for(let f=0;f<3;f++){
     const x=86+170*f;
     const g=c.createLinearGradient(x,503,x,0);
     const a=[['#2d3823','#3c7031','#98bb43'],['#29252d','#90262d','#ee5730'],['#1a3827','#2a793e','#8cae57']][f];
     g.addColorStop(0,a[0]);g.addColorStop(.5,a[1]);g.addColorStop(1,a[2]);
     c.beginPath();c.moveTo(x-31,505);c.bezierCurveTo(x-74,303,x-103,144,x,5);c.bezierCurveTo(x+79,113,x+90,287,x+38,505);
     c.closePath();c.fillStyle=g;c.fill();c.strokeStyle=f===0?'#d4cb67':'#efdc974a';c.lineWidth=4;c.stroke();
     c.save();c.clip();
     for(let j=-76;j<77;j++){
      galho(x+j*.65,510,x+j,2,1+r()*3,j%3?'#cfe1ab22':'#0e372222');
      if(j<0)galho(x+j*.65,510,x+j,5,2,'#fcf4d829')
     }
     for(let k=0;k<300;k++)pincel(x+r()*150-75,r()*512,r()*1.7,r()*4.2,.1,'#fff2b349');
     galho(x,505,x,8,3,'#fdec998a');c.restore()
    }
   });
   quadro(8,()=>{
    c.fillStyle='#fff7eb';c.fillRect(392,376,115,136);
    c.fillStyle='#573f2d';c.fillRect(0,346,367,166);
    for(let k=0;k<2400;k++){
     const x=r()*362,y=348+r()*160;
     pincel(x,y,1+r()*7,1+r()*2.5,r()*PI,tom(['#806449','#403626','#805637','#927352','#afa38b','#412d24']))
    }
    for(let k=0;k<158;k++){
     const x=254+(r()-.5)*230,d=r()*260-130;
     c.beginPath();c.moveTo(x-5,336);
     c.quadraticCurveTo(x+d*.46,120-r()*110,x+d*.82,22+r()*168);
     c.quadraticCurveTo(x+d*.5,153,x+8,336);
     c.fillStyle=tom(['#37682f','#449247','#7b9d45','#8fa338','#5c8e3f','#acd155','#284e27']);c.fill()
    }
   })
  });
  atlas.anisotropy=min(atlas.anisotropy,4);
  // O atlas dos coqueiros é compartilhado com as palmas do píer e da baía.
  const mapaPalma=palmas[0].material.map;
  const uv=(i,x,y)=>[((i%3)*512+9+494*x)/1536,1-(floor(i/3)*512+503-y*494)/1536];
  const liso=uv(8,.89,.12);
  const branca=cor(0xffffff);
  function malha(tipo,nivel){
   const palma=tipo==='coqueiro',carnauba=tipo==='carnauba',arbusto=tipo==='macico'||tipo==='bromelia';
   const pontos=[],cores=[],mapa=[],faces=[],ventos=[];
   const perto=nivel===0,longe=nivel===2;
   const basal=gerador(1679+398*especies.indexOf(tipo));
   // O detalhamento botânico tem sorteio próprio para que as três versões
   // de cada árvore mantenham o mesmo contorno e a mesma inclinação.
   const miudo=gerador(899267+172*especies.indexOf(tipo));
   function v(p,t,c=branca,b=0,l=0){
    // A vegetação baixa não encobre a câmera de condução. Reservar um
    // intervalo do canal de translucidez para preservar os vasos de perto.
    pontos.push(p.x,p.y,p.z);cores.push(c.r,c.g,c.b);mapa.push(...t);ventos.push(b,arbusto?l+2:l);
    return pontos.length/3-1
   }
   function quad(i,n){faces.push(i,i+1,i+n,i+n,i+1,i+n+1)}
   function grade(n,m,fn){
    const base=pontos.length/3;
    for(let i=0;i<=m;i++)for(let j=0;j<=n;j++){
     fn(j/n,i/m);
     if(i<m&&j<n)quad(base+i*(n+1)+j,n+1)
    }
   }
   function tubo(caminho,raios,n,tinta,caule=false,torcao=0){
    let lat=V(1,0,0);
    const fim=caminho.length-1;
    for(let i=0;i<=fim;i++){
     const p=caminho[i],f=i/fim;
     const eixo=caminho[min(fim,i+1)].clone().sub(caminho[max(0,i-1)]).normalize();
     if(abs(eixo.dot(lat))>.97)lat.set(0,0,1);
     lat.addScaledVector(eixo,-eixo.dot(lat)).normalize();
     const fundo=V().crossVectors(eixo,lat).normalize();
     for(let j=0;j<=n;j++){
      const a=j*TAU/n+f*torcao;
      const rad=raios[i]*(caule&&!palma?1+.084*sin(5*a+.34*i)+.032*cos(7*a-i):1);
      const ponto=p.clone().addScaledVector(lat,cos(a)*rad).addScaledVector(fundo,sin(a)*rad);
      const t=palma?[.275+j/n*.079,.015+f*.26]:uv(6,j/n,f);
      const luz=caule?(.7+.44*sin(PI*f)-.22*f**5):.76+.46*f;
      const k=v(ponto,t,tinta.clone().multiplyScalar(luz));
      if(j<n&&i<fim)quad(k,n+1)
     }
    }
   }
   function miolo(p,r,tinta,uva,n=6){
    grade(n,n===6?4:3,(u,f)=>{
     const a=u*TAU,q=sin(PI*f);
     v(p.clone().add(ang(a,r*q,1.25*r*cos(PI*f))),uva,tinta.clone().multiplyScalar(1.14-.5*f))
    })
   }
   // Nervura em relevo, com lâmina recurvada e duas faces de inclinação
   // diferente. A base continua unida ao ramo mesmo quando venta.
   function lamina(p,a,l,w,subida,queda,torcao,tinta,brisa=.042,uvBase=liso){
    const flanco=ang(a+PI*.5,w,torcao*w),frente=ang(a,l,subida);
    grade(2,3,(u,f)=>{
     const b=u*2-1,larg=(.052+.99*sin(PI*f)**.81)*(1-.23*f);
     const q=p.clone().addScaledVector(frente,f).addScaledVector(flanco,b*larg);
     q.y+=sin(PI*f)*l*.095-queda*f*f-abs(b)*w*.24*larg;
     const k=(.59+f*.46+.26*(1-abs(b)))*(b>0?1.14:.95);
     v(q,uvBase,tinta.clone().multiplyScalar(k),f*brisa,.74)
    })
   }
   // A frutificação ocupa a parte inferior da copa. Os cachos ficam
   // presos às axilas das folhas por hastes visíveis a curta distância.
   function cachos(topo){
    const tex=palma?[.041,1-356/1024]:liso;
    for(let j=0;j<3;j++){
     const a=j*2.37+.32,base=topo.clone().add(ang(a,palma?.28:.51,palma?-.17:.08));
     const ponta=base.clone().add(ang(a+.12,palma?.15:.23,palma?-.43:-.82));
     tubo([topo,base,ponta],palma?[.067,.041,.019]:[.039,.024,.008],4,cor(0xf2c775));
     for(let k=0;k<(palma?5:8);k++){
      const angulo=a+2.4*k,t=k/(palma?5:8);
      const q=base.clone().lerp(ponta,t);
      const ramo=q.clone().add(ang(angulo,(palma?.14:.098)*(1-.42*t),-.074));
      const tom=palma?cor(j===1?0xb99752:0x9bd259,.83+.38*miudo()):cor(k%2?0x282639:0x64422c);
      miolo(ramo,(palma?.129:.039)*(.84+.23*miudo()),tom,tex,palma?6:4);
      if(!palma)tubo([q,ramo],[.009,.004],3,cor(0xe5c275))
     }
    }
   }
   // Folhas com eixo arqueado e uma dobra transversal. Cada leque de
   // carnaúba tem um pecíolo lenhoso, pregas e pontas fendidas.
   function palmeira(){
    const n=[13,7,4][nivel],m=[23,6,3][nivel],h=palma?8.43:6.72;
    const caminho=[],raios=[],eixo=f=>V((palma?.94:.18)*f*f,h*f,.24*sin(f*PI)*f);
    for(let i=0;i<=m;i++){
     const f=i/m;
     caminho.push(eixo(f));
     const friso=perto?.009*sin(i*2.22)+.003*cos(i*3.8):0;
     raios.push((palma?.151:.133)+.057*(1-f)+.15*exp(-19*f)+.081*f**14+friso)
    }
    tubo(caminho,raios,n,palma?cor(0xeddfc8):cor(0xdedbd4),true,.57);
    const topo=eixo(1);
    if(perto){
     cachos(topo);
     // Raízes radiais curtas e cicatrizes salientes abaixo das folhas.
     for(let j=0;j<11;j++){
      const a=j*2.4+.28*miudo(),r=.32+.142*miudo();
      tubo([ang(a,.149,.381),ang(a+.1,r*.76,.121),ang(a,r,.011)],
       [.056,.061,.012],4,cor(0xc8ab85))
     }
     if(palma)for(let j=0;j<31;j++){
      const a=2.4*j,p=eixo(.867+j*.00425),r=.17+.031*miudo();
      const flanco=ang(a+PI*.5,.109,0);
      const meio=p.clone().add(ang(a,r,.008));
      const fim=p.clone().add(ang(a+.07,r+.078+.091*miudo(),.18+miudo()*.13));
      const t=cor(j%2?0xac8661:0xdfc696);
      const k=v(meio.clone().sub(flanco),[.121,.03],t);
      v(meio.clone().add(flanco),[.243,.04],t);
      v(fim.clone().addScaledVector(flanco,-.46),[.147,.138],t);
      v(fim.clone().addScaledVector(flanco,.58),[.185,.137],t);
      quad(k,2)
     }
    }
    if(carnauba&&!longe){
     for(let i=0;i<(perto?72:29);i++){
      const a=i*2.39996,t=1-i*.0073,z=eixo(t);
      const w=ang(a+PI*.5,.089,0);
      const p=z.clone().add(ang(a,.154,0));
      const c=cor(i%3?0xd2b789:0x8c6238,.85+basal()*.46);
      const k=v(p.clone().sub(w),uv(6,.12,.13),c);
      v(p.clone().add(w),uv(6,.83,.14),c);
      v(z.clone().add(ang(a,.24+basal()*.113,.215)),uv(6,.51,.92),c);
      faces.push(k,k+1,k+2)
     }
    }
    const nfolhas=palma?23:33;
    const visiveis=palma?[23,23,12][nivel]:[33,24,13][nivel];
    for(let j=0;j<nfolhas;j++){
     const r=gerador(3521+41837*j),f=j/(nfolhas-1);
     if(j&&floor(j*visiveis/nfolhas)===floor((j-1)*visiveis/nfolhas))continue;
     const a=j*2.4+.42*r(),frente=ang(a,1,0),lado=ang(a+PI/2,1,0);
     if(palma){
      const r0=4.24-1.96*f+(r()-.45)*.96;
      const subida=.56+4.62*f+.79*r(),queda=4.06-f*1.92+.89*(r()-.47);
      const largura=(.54+r()*.23)*(longe?1.21:1),vento=(r()-.5)*1.34;
      const c=cor(j===0?0xc89c5b:j<4?0xc2b878:j%4?0xcfdea2:0xb2d89c,.51+.59*f+r()*.54);
      const div=[10,6,3][nivel],abas=perto?4:2;
      function palmaEm(t,b){
       const l=t*r0+.38*sin(PI*t)*cos(a)*cos(a);
       const d=b*largura*(.82+.26*t-.34*t**6)+vento*t*t;
       const h=subida*t-queda*t*t-abs(b)**1.37*(.14+.49*t)+sin(a)*b*t*.37;
       const q=topo.clone().addScaledVector(frente,l).addScaledVector(lado,d);
       q.y+=h;return q
      }
      grade(abas,div,(u,t)=>{
       const b=2*u-1,q=palmaEm(t,b);
       const tinta=c.clone().multiplyScalar(.53+.38*t+.27*sin(PI*t)+.12*cos(a+b*1.91));
       v(q,[.004+.978*t,1-(356+345*b)/1024],tinta,t*(.12+.07*abs(b)),.81)
      });
      if(perto){
       // O eixo e os folíolos soltos têm volume próprio. A textura
       // continua responsável pelo restante da folhagem à distância.
       const faixa=[.023,1-356/1024],osso=cor(j<4?0xb58542:0x8cb264,.84);
       grade(2,div,(u,t)=>{
        const b=2*u-1,q=palmaEm(t,b*(.074-.065*t));
        q.y+=(.013+.029*(1-abs(b)))*(1-.91*t);
        v(q,faixa,osso,t*.12,.67)
       });
       for(let k=0;k<13;k++){
        const t=.12+.056*k+.04*miudo(),s=k%2?1:-1;
        const ext=(.51+.63*miudo())*sin(t*PI)**.47;
        const tom=cor(j<3?0x996f42:0x4d9d6b,.7+.59*miudo());
        const ponto=(u,f)=>{
         const q=palmaEm(t+f*.095,s*f*ext),w=(u-.5)*(.057-.053*f);
         q.addScaledVector(frente,w);q.y+=w*.52-(.081+.19*t)*f*f;
         v(q,faixa,tom,t*.12+f*.07,.86)
        };
        grade(1,3,ponto)
       }
      }
     }else{
      const angulo=-.97+2.51*f+.42*(r()-.5);
      const l=.67+r()*.63,altura=(j<4?-.38:0)-.08+r()*.22;
      const p=topo.clone().add(ang(a,l*cos(angulo),altura+l*sin(angulo)));
      tubo([topo,p],[.048,.023],longe?3:4,cor(0xf3d39d));
      const c=cor(j<3?0xd99b46:0xcde7cb,.74+.57*r());
      const alturaFolha=1.53+.41*r(),w=.94+.23*r(),e=[26,7,4][nivel];
      // Coordenadas radiais comuns à superfície e à textura. As nervuras
      // convergem exatamente sobre o pecíolo, mesmo nas duas pontas laterais.
      grade(e,perto?3:1,(u,f)=>{
       const b=2*u-1,abertura=1.665*b,raio=f*(.832-.418*abs(b)**1.59);
       const y=cos(abertura)*raio,x=sin(abertura)*raio;
       const d=y*alturaFolha,ladoFolha=x*alturaFolha*w;
       const q=p.clone().addScaledVector(frente,d*cos(angulo)).addScaledVector(lado,ladoFolha);
       const prega=cos(u*e*PI);
       q.y+=d*sin(angulo)-.166*d*d-.17*f*b*b+.059*f*prega+.29*ladoFolha*cos(a*2.6);
       v(q,uv(5,clamp(.5+.924*x,.003,.997),min(.997,.19+y)),c.clone().multiplyScalar(.58+.67*f+.092*f*prega),f*.122,.79)
      })
     }
    }
   }
   function roseta(p,a,k){
    // Pétalas e folhas exteriores recortam as bordas que mais denunciam
    // a repetição dos planos de folhas quando vistas de baixo.
    if(tipo==='castanhola'){
     for(let i=0;i<6;i++){
      const d=a+i*2.4,corFolha=[0x5d912f,0x6da437,0x35692a,0x7d9c2e,0x407d38];
      const tom=miudo()<.13?cor(k%2?0xc5732b:0xad4934):cor(corFolha[(k+i)%5]);
      lamina(p,d,.24+miudo()*.26,.069+miudo()*.061,.23*miudo(),.084+.13*miudo(),.61*sin(d),tom)
     }
     if(k%3===0)miolo(p.clone().add(ang(a,.009,-.032)),.053,cor(0xe8b243),liso,4);
     return
    }
    const ipe=tipo==='ipe';
    const tom=ipe?[0xffc024,0xffd931,0xffac14]:[0xde3615,0xfe5222,0xf66725];
    for(let j=0;j<3;j++){
     const angulo=a+2.4*j,flor=p.clone().add(ang(angulo,.122,.07+miudo()*.101));
     tubo([p,flor],[.011,.008],3,cor(0x96ab64));
     const eixo=ang(angulo,.63,.78),u=ang(angulo+PI/2,1,0);
     const v1=V().crossVectors(eixo,u).normalize(),ext=ipe?.105:.117;
     for(let i=0;i<5;i++){
      const d=i*TAU/5;
      const petala=cor(i===0&&!ipe?0xffd78c:tom[(k+i)%3]);
      const f=(t,l)=>{
       const b=t*2-1,fi=d+b*(.53+.23*l);
       const tam=ext*(.058+l*(1-.21*abs(b)));
       const q=flor.clone().addScaledVector(u,cos(fi)*tam).addScaledVector(v1,sin(fi)*tam);
       q.addScaledVector(eixo,l*(ipe?.104:.031)+l*l*.033);
       v(q,liso,petala.clone().multiplyScalar(.62+.62*l+.18*(1-b*b)),.012*l,.88)
      };
      grade(2,1,f)
     }
    }
   }
   function frondosa(){
    const castanha=tipo==='castanhola',ipe=tipo==='ipe';
    const foliar=castanha?0:ipe?2:1;
    const tronco=castanha?0xb7c1ae:ipe?0x98928c:0xcaa887;
    const altura=castanha?6.96:ipe?5.74:4.8;
    // A curvatura se acentua acima da faixa dos ombros.
    const eixo=y=>{
     const livre=.37+.63*clamp((y-1.86)/1.58,0,1);
     return V((.19*sin(y*.98)+.29*y/altura)*livre,y,.1*(cos(y*1.52)-1)*livre)
    };
    const niveis=[0,.13,.47,1.22,2.17,2.78,3.6,4.08,altura];
    const raios=[.397,.302,.225,.193,.198,.214,.157,.115,.047];
    const ids=perto?[0,1,2,3,4,5,6,7,8]:longe?[0,2,5,8]:[0,2,5,7,8];
    tubo(ids.map(i=>eixo(niveis[i])),ids.map(i=>raios[i]),[11,6,4][nivel],cor(tronco),true,.7);
    if(perto)for(let i=0;i<6;i++){
     const a=i*2.4+.51*basal();
     tubo([eixo(.62),ang(a,.32,.082),ang(a+.18,.534,.012)],[.098,.107,.018],5,cor(tronco));
     const h=1.68+.99*miudo(),raio=.21+.041*miudo();
     const tronco1=eixo(h);
     const corte=tronco1.clone().add(ang(a,raio,.121));
     tubo([tronco1,corte],[.091,.058],5,cor(tronco));
     miolo(corte,.049,cor(0x966745),liso,4)
    }
    // Uma copa é um conjunto de forquilhas, cada qual terminando em ramos
    // folhados. Inclinações oblíquas e quase horizontais resistem à vista aérea.
    function tufo(p,az,tamanho,j,r){
     const flor=!castanha&&r()<(ipe?.79:.73),verde=cor(j%5?0xd0e1b0:0xa6d4ad);
     const faixa=clamp((p.y-3)/4,0,1);
     const brilho=castanha?.65+.42*faixa:ipe?.72+.48*faixa:.78+.39*faixa;
     const n=perto?6:longe?2:4;
     const desvio=r()*1.55;
     for(let k=0;k<n;k++){
      const a=az+k*2.4+desvio;
      const t=longe?k?.32:1.12:k===0?.72+.26*r():k===1?-.36+r()*.21:r()*1.03-.117;
      const folha=flor&&(k===0||k===3||ipe&&k===4);
      const l=tamanho*(longe?1.59:perto?1:1.23)*(.86+r()*.34)*(folha?.87:1.13);
      const w=l*(perto?.56:.635);
      const d=folha?.22:.47;
      const base=p.clone().add(ang(a,-d*l,folha?.08:-.16));
      const eixo=ang(a,l*cos(t),l*sin(t)),lado=ang(a+PI/2,1,0);
      const tinta=folha?cor(ipe?0xffec98:0xffefcf,.91+faixa*.32):verde.clone().multiplyScalar(brilho*(.82+.51*r()));
      const tex=folha?ipe?3:4:foliar;
      grade(longe?1:2,perto?2:1,(u,f)=>{
       const b=u*2-1,dobra=.091*(1-b*b)-.061*b*b+.13*sin(f*PI);
       const q=base.clone().addScaledVector(eixo,f).addScaledVector(lado,b*w);
       q.y+=dobra*l+.33*sin(a*2.61)*b+.08*cos(az+b*1.38);
       const luz=.45+.49*f+.156*(1-b*b)+.105*b*cos(a);
       v(q,uv(tex,u,f),tinta.clone().multiplyScalar(luz),.021+f*.056,.72)
      })
     }
    }
    const n=castanha?14:10;
    for(let k=0;k<n;k++){
     const r=gerador(3963897+k*81907+(castanha?88197:ipe?16047:10980));
     const nivelCopa=k/(n-1),a=k*2.4+r()*.56;
     const alturaBase=castanha?2.95+3.46*nivelCopa:2.44+r()*.68+1.43*nivelCopa;
     const origem=eixo(alturaBase);
     const largura=(castanha?2.56-1.31*nivelCopa:ipe?2.18-1.51*nivelCopa:2.98-1.77*nivelCopa);
     const l=largura*(.8+.32*r());
     const subir=castanha?1.02+.45*r():ipe?1.77+1.23*nivelCopa+.22*r():1.42+1.28*nivelCopa+.44*r();
     const p1=origem.clone().add(ang(a-.14+.17*sin(k),l*.33,subir*(ipe?.48:.64)));
     const p2=origem.clone().add(ang(a+.124*cos(k*5),l*.75,subir*(castanha?.76:.82)));
     const p3=origem.clone().add(ang(a,l,subir));
     const raios=castanha?.096-.049*nivelCopa:.135-.054*nivelCopa;
     if(!longe)tubo(perto?[origem,p1,p2,p3]:[origem,p2,p3],perto?[raios,raios*.87,raios*.46,.023]:[raios,.06,.026],perto?5:3,cor(tronco));
     else if(k%2===0)tubo([origem,p3],[raios,.04],3,cor(tronco));
     const nRamos=longe?1:castanha?2:3;
     for(let j=0;j<nRamos;j++){
      const d=j-1,angulo=a+(castanha?j-.5:d)*(1.11+.33*r());
      const ramal=j===0?p3:castanha?p2:j===1?p2:p1;
      const ponta=ramal.clone().add(ang(angulo,.55+r()*.44,.28+r()*(ipe?.74:.51)));
      const meio=ramal.clone().lerp(ponta,.55);
      meio.y-=.11;meio.z+=.12*sin(k+j);
      if(perto)tubo([ramal,meio,ponta],[.047,.024,.011],3,cor(tronco));
      const escala=castanha?1.52:ipe?1.4:1.56;
      tufo(ponta,angulo,escala*(.83+r()*.3),k+j,gerador(56291+491*k+239*j));
      if(perto){
       const t=angulo+1.11;
       const p=meio.clone().add(ang(t,.41,.18));
       tubo([meio,p],[.023,.008],3,cor(tronco));
       const baixo=p.clone().add(ang(t,.43,-.19-.16*miudo()));
       tubo([p,baixo],[.016,.007],3,cor(tronco));
       if(castanha||j!==1)roseta(baixo,t,k+j);
       if(!castanha)for(let i=0;i<3;i++){
        const a=t+2.39*i;
        lamina(baixo,a,.183+.14*miudo(),ipe?.052:.032,.079,.113,.33*cos(a),
         cor(ipe?0x749831:0x477632))
       }
       const lado=ang(t+PI/2,.47,0);
       grade(2,1,(u,f)=>{
        const q=p.clone().addScaledVector(lado,2*u-1).add(ang(t,.93*f,-.33*f*f+.17*f));
        v(q,uv(foliar,u,f),cor(0x98b589,.9),f*.054,.64)
       })
      }
     }
    }
   }
   function forracao(){
    const macico=tipo==='macico',n=macico?4:1;
    for(let j=0;j<n;j++){
     const p=ang(2.4*j,n>1?.232:0,0);
     const folhas=perto?macico?14:29:macico?8:12;
     for(let i=0;i<folhas;i++){
      const f=i/folhas,a=i*2.39996+j+basal()*.24;
      const h=(macico?.52:.69)*(.42+.79*f)*(.69+.53*basal());
      const raio=(macico?.49:.63)*(1-.68*f)*(.71+basal()*.43);
      const w=(macico?.095:.125)*(.74+basal()*.57);
      const tex=!macico&&f>.63||j===1&&f>.82?1:(j+1)%2?0:2;
      const lado=ang(a+PI*.5,w,0);
      const c=cor(i%3?0xd7ebc3:0xcfee9c,.49+.39*basal()+f*.38);
      grade(perto?3:1,perto?5:2,(u,t)=>{
       const b=u*2-1,h1=h*(t*(1.68-f*.32)-t*t*(1.35-.97*f));
       const dobra=abs(b)*.042+.028*b*sin(a+t*2.2);
       const q=p.clone().add(ang(a,raio*t**1.3,h1+dobra*t)).addScaledVector(lado,b);
       v(q,uv(7,(.96*u+.02+tex)/3,t),c.clone().multiplyScalar(.47+.64*t),.024*t,.79)
      })
     }
     if(macico&&perto){
      for(let i=0;i<4;i++){
       const a=j*1.87+i*2.4;
       lamina(p,a,.21+.23*miudo(),.06+.045*miudo(),.46+.24*miudo(),.26+.04*miudo(),
        .2*cos(a),cor(i===1?0x8cac39:0x42812c))
      }
     }
     if(j%2===0){
      const topo=p.clone().add(ang(1.15*j,macico?.074:.015,(macico?(j?.313:.417):.534)+.17*basal()));
      const n=macico?(j?5:7):8;
      const inclinacao=macico?(j?-.34:.23):.12;
      const haste=h=>topo.clone().add(ang(.83+j,inclinacao*h,h));
      tubo([p,haste(-.04),haste((n-1)*.033-.05)],[.018,.013,.007],4,cor(0x89ae54));
      if(perto)for(let k=0;k<n;k++){
       const a=macico?k*PI+.52*j+.21*sin(k*1.6):k*2.4,h=.033*k-.062;
       const q=haste(h);
       const l=(macico?(j?.124:.155):.098)*(.53+.46*sin(.55+PI*k/n))*(.88+.24*miudo());
       grade(2,3,(u,t)=>{
        const b=2*u-1;
        const folha=q.clone().add(ang(a,l*t,t*t*l*(.55+.43*k/n)+b*b*.022*(1-t)))
         .add(ang(a+PI/2,.041*b*(1-.96*t),0));
        const tom=t>.72?0xf3b233:macico?(j?0xcb4332:0xdb511c):0xcb294b;
        v(folha,liso,cor(tom,.63+.45*t),.012*t,macico?.94:.82)
       });
       if(k>3&&k<n-1)miolo(q.clone().add(ang(a,l*.38,.044)),.012,cor(macico?0xfbc742:0x8975cf),liso,4)
      }
     }
    }
   }
   if(palma||carnauba)palmeira();
   else if(arbusto)forracao();
   else frondosa();
   const g=new T.BufferGeometry();
   for(const [nome,arr,n] of [['position',pontos,3],['color',cores,3],['uv',mapa,2],['brisa',ventos,2]])
    g.setAttribute(nome,new T.Float32BufferAttribute(arr,n));
   g.setIndex(faces);g.computeVertexNormals();g.computeBoundingSphere();
   return g
  }
  function cova(){
   const pos=[],uvs=[],cores=[],faces=[],ventos=[];
   function add(x,y,z,t,c,k=0){
    pos.push(x,y,z);uvs.push(...t);cores.push(c.r,c.g,c.b);ventos.push(k,k?.55:0);return pos.length/3-1
   }
   function anel(d,d2,h,h2,tinta,terra){
    const n=16;
    for(let j=0;j<=n;j++){
     const a=TAU*j/n,x=cos(a),z=sin(a);
     const k=add(x*d,h,z*d,terra?uv(8,.35,.16):liso,tinta);
     add(x*d2,h2,z*d2,terra?uv(8,.35+.33*x,.16+.14*z):liso,tinta);
     if(j<n)faces.push(k,k+2,k+1,k+1,k+2,k+3)
    }
   }
   anel(0,.546,.029,.029,cor(0x99806a),true);
   anel(.545,.558,.025,.059,cor(0x7c6753),false);
   anel(.558,.635,.059,.057,cor(0xb7a48f),false);
   anel(.635,.64,.057,.001,cor(0xa48b74),false);
   const r=gerador(3574933);
   for(let i=0;i<18;i++){
    const a=i*2.4+.19*r(),s=sin(a),c=cos(a);
    const d=.326+.12*r(),w=.127+.172*r(),l=.184+.21*r();
    const tinta=cor(i%3?0xc4cd90:0xf8e192,.84+.52*r());
    const b=add(s*d+w*c,.026,c*d-w*s,uv(8,.1,.354),tinta);
    add(s*d-w*c,.026,c*d+w*s,uv(8,.9,.354),tinta);
    add(s*(d+.16)+w*c,l,c*(d+.16)-w*s,uv(8,.1,.99),tinta,.021);
    add(s*(d+.16)-w*c,l,c*(d+.16)+w*s,uv(8,.9,.99),tinta,.021);
    faces.push(b,b+1,b+2,b+2,b+1,b+3)
   }
   // Lâminas novas e folhas caídas acompanham o diâmetro da cova, sem
   // aumentar a área física ocupada na calçada.
   for(let i=0;i<32;i++){
    const a=2.4*i+.42*r(),s=sin(a),c=cos(a),d=.28+.16*r();
    const seco=i%3===0,w=seco?.051:.019,h=seco?.051:.139+.24*r(),t=.54-d;
    const tinta=cor(seco?0xc67e38:i%2?0x5d9c38:0x91aa36);
    const ponto=(f,y,l,k)=>add(s*f+l*c,y,c*f-l*s,liso,tinta.clone().multiplyScalar(k),seco?0:.023*k);
    const b=ponto(d,.031,0,.52);
    ponto(d+.48*t,h*.83,-w,.86);ponto(d+.52*t,h,0,1.09);
    ponto(d+.48*t,h*.86,w,.81);ponto(d+t,h*.61,0,1.21);
    faces.push(b,b+1,b+2,b,b+2,b+3,b+1,b+4,b+2,b+2,b+4,b+3)
   }
   const g=new T.BufferGeometry();
   for(const [nome,arr,n] of [['position',pos,3],['color',cores,3],['uv',uvs,2],['brisa',ventos,2]])
    g.setAttribute(nome,new T.Float32BufferAttribute(arr,n));
   g.setIndex(faces);g.computeVertexNormals();g.computeBoundingSphere();
   return g
  }
  const t={value:0},forca={value:1};
  function material(mapa,i){
   const mat=matte(0xffffff,{map:mapa,vertexColors:true,side:T.DoubleSide,alphaTest:[.36,.29,.22][i]});
   if(mapa===mapaPalma)mat.defines={PALMA56:1};
   mat.onBeforeCompile=s=>{
    Object.assign(s.uniforms,{relogioFlora:t,brisaOrla56:forca,noiteFlora:night,chuvaFlora:temporalCosta});
    s.vertexShader='uniform float relogioFlora,brisaOrla56;attribute vec2 brisa;varying float tecidoFlora;\n'+s.vertexShader.replace('#include <begin_vertex>',`
     #include <begin_vertex>
     tecidoFlora=brisa.y;
     if(tecidoFlora>2.9){
      float faseFlor=sin(dot(instanceMatrix[3].xz,vec2(6.171,3.421)));
      vColor.rgb*=vec3(.96+.12*faseFlor,.98+.72*faseFlor,1.-.64*faseFlor);
     }
     if(brisa.x>0.){
      float fase=instanceMatrix[3].x*.43+instanceMatrix[3].z*.26;
      float onda=relogioFlora*1.37+fase+position.x*.73+position.z*.52;
      float lufada57=sin(relogioFlora*.76+fase);
      float ganho=brisa.x*brisaOrla56*(.79+.26*lufada57);
      transformed.x+=ganho*(.24+.76*sin(onda));
      transformed.y+=ganho*(.51*sin(onda*.84)+.24*sin(onda*2.84+position.y));
      transformed.z+=ganho*.39*cos(1.25*onda);
      // Gradiente de luz entre a saia e o topo com variação por exemplar.
      float local57=.35*position.y+.47*position.x-.53*position.z;
      float flor57=sin(fase+local57)*.12;
      vColor.rgb*=vec3(1.06+flor57,1.08+flor57*.28,.95-flor57*.8);
     }
    `);
    s.fragmentShader='uniform float noiteFlora,chuvaFlora;varying float tecidoFlora;\n'+s.fragmentShader
     .replace('#include <clipping_planes_fragment>',`
       #include <clipping_planes_fragment>
       float d=1./max(.0001,gl_FragCoord.w);
       // Somente o tronco precisa ceder à câmera antes de 3,5 m. Aplicar
       // esse recorte às pontas finas provocava cintilação contra o céu.
       float limiteFolha=tecidoFlora>.48?.93:3.5;
       if(tecidoFlora<1.5&&d<limiteFolha&&smoothstep(.46*limiteFolha,limiteFolha,d)<fract(dot(floor(gl_FragCoord.xy),vec2(.75488,.56984))))discard;
     `)
     .replace('#include <map_fragment>',`
       #include <map_fragment>
       diffuseColor.rgb/=max(.47,diffuseColor.a);
       #ifdef PALMA56
        if(vMapUv.y<.29&&d<25.){
         vec2 fibras=vec2(fract(2.71*vMapUv.x),.021+.24*fract(vMapUv.y*17.12));
         float anel=texture2D(map,fibras).r;
         float grao=fract(52.982*fract(dot(floor(vMapUv*vec2(4771.,6391.)),vec2(.06711,.005837))));
         diffuseColor.rgb*=1.+(.61*(anel-.28)+.11*(grao-.5))*(1.-smoothstep(6.,25.,d));
        }
       #endif
     `)
     .replace('#include <emissivemap_fragment>',`
       #include <emissivemap_fragment>
       float diaFlora=1.-.85*noiteFlora;
       float franja=1.-abs(dot(normal,normalize(vViewPosition)));
        float luzFlora=mix(.063,.31+.21*franja*franja,tecidoFlora-2.*step(1.5,tecidoFlora));
       float tecido57=tecidoFlora-2.*step(1.5,tecidoFlora);
       vec3 borda57=vec3(.12,.092,.035)*tecido57*franja*franja;
       totalEmissiveRadiance+=diffuseColor.rgb*(luzFlora+borda57)*diaFlora*(1.-.33*chuvaFlora);
     `)
   };
   return mat
  }
  const materiais=[atlas,mapaPalma].map(m=>[0,1,2].map(i=>material(m,i)));
  const contato=flat(0x251b1f,{map:gaussian,transparent:true,opacity:.52,depthWrite:false});
  const grupos=[],modelos=new Map();
  function modelo(tipo){
   if(modelos.has(tipo))return modelos.get(tipo);
   const pequeno=tipo==='macico'||tipo==='bromelia';
   const solar=tipo==='coqueiro'||tipo==='carnauba';
   const n=pequeno?2:3,lotes=[];
   for(let i=0;i<n;i++){
    const g=malha(tipo,i);
    const lote=criar(tipo+' · '+i,g,materiais[+(tipo==='coqueiro')][i],!pequeno&&i<=1||pequeno&&i===0);
    lotes.push(lote)
   }
   const m={lotes,pequeno,solar,esfera:lotes[0].original.boundingSphere.clone()};
   modelos.set(tipo,m);return m
  }
  function criar(nome,original,mat,sombra){
   const g={nome,original,mat,sombra,total:0,obj:null};
   grupos.push(g);return g
  }
  const covas=criar('canteiros',cova(),materiais[0][0],false),sombras=criar('contato',plane,contato,false);
  const pose=new T.Object3D();
  function configurar(g){
   if(g.obj&&g.obj.instanceMatrix.count>=g.total)return;
   if(g.obj){g.obj.removeFromParent();g.obj.dispose()}
   const n=max(1,g.total);
   const o=new T.InstancedMesh(g.original,g.mat,n);
   o.count=0;o.frustumCulled=false;o.castShadow=g.sombra;o.receiveShadow=g.sombra||g===covas;
   o.name='Flora · '+g.nome;o.userData.flora56=true;
   o.instanceMatrix.setUsage(T.DynamicDrawUsage);o.setColorAt(0,branca);
   o.instanceColor.setUsage(T.DynamicDrawUsage);
   g.obj=o;scene.add(o)
  }
  function matriz(x,y,z,giro,w,h,d,rx=0){
   pose.position.set(x,y,z);pose.rotation.set(rx,giro,0);pose.scale.set(w,h,d);pose.updateMatrix();
   return pose.matrix.clone()
  }
  // Projeções externas de sacadas e beirais. Os exemplares de rua são
  // conduzidos em direção à pista livre, como na poda de uma calçada.
  function fachadas(){
   if(typeof malha56==='undefined')return [];
   const faces=[];
   function fora(p,sobra,a){
    faces.push({x:p.x,z:p.z,hw:p.w*.5+sobra,hd:p.d*.5+sobra,c:cos(a),s:sin(a)})
   }
   for(const b of malha56.predios)fora(b,1.74,0);
   for(const c of malha56.casas)fora(c,.61,c.ang);
   return faces
  }
  function resguardar(m,mat,x,z,faces){
   // Projetar os três níveis de detalhe na direção da parede mais próxima,
   // já com a oscilação máxima. A altura e o ponto de plantio permanecem.
   const e=mat.elements;
   let escala=1,nx=0,nz=0,n=0;
   for(const {x:cx,z:cz,hw,hd,c,s} of faces){
    const dx=x-cx,dz=z-cz;
    if(abs(dx)>hw+hd+9||abs(dz)>hw+hd+9)continue;
    const u=c*dx-s*dz,w=s*dx+c*dz;
    const tx=clamp(u,-hw,hw)-u,tz=clamp(w,-hd,hd)-w;
    const d=sqrt(tx*tx+tz*tz);
    if(d>8.6||d<.12)continue;
    const a=(tx*c+tz*s)/d,b=(tz*c-tx*s)/d;
    const i=a*e[0]+b*e[2],j=a*e[4]+b*e[6],k=a*e[8]+b*e[10];
    const limite=l=>abs(a*e[l])+abs(b*e[l+2]);
    const vento=(m.solar?.19:.077)*2.037*(limite(0)+.75*limite(4)+.39*limite(8));
    let maior=0;
    for(const lote of m.lotes){
     const A=lote.original.attributes.position.array;
     for(let q=0;q<A.length;q+=3){
      const v=A[q]*i+A[q+1]*j+A[q+2]*k;
      if(v>maior)maior=v
     }
    }
    if(maior+vento>d-.055){
     escala=min(escala,(d-.055)/(maior+vento));nx=a;nz=b;n++
    }
   }
   if(n===1){
    // A extensão paralela à fachada não muda.
    for(let j=0;j<=8;j+=4){
     const v=(nx*e[j]+nz*e[j+2])*(1-escala);
     e[j]-=v*nx;e[j+2]-=v*nz
    }
   }else if(n>1)for(const j of [0,2,4,6,8,10])e[j]*=escala
  }
  const lista=[];
  let gravada=-1;
  // As reservas e o plantio podem entrar depois de coqueiros.js e antes
  // do primeiro quadro. O cadastro físico precisa enxergar os novos pés.
  lerCatalogo=()=>gravada===versao?catalogo:distribuir();
  function preparar(){
   lista.length=0;
   const faces=fachadas();
   catalogo=distribuir();gravada=versao;
   for(const g of grupos)g.total=0;
   for(const item of catalogo){
    const {x,z,piso,porte,tipo,origem}=item,r=local(x,z),giro=item.giro??r()*TAU;
    const m=modelo(tipo);
    const w=porte*(.86+.24*r()),d=porte*(.89+.22*r());
    const mat=matriz(x,piso,z,giro,w,porte,d);
    if(m.pequeno&&origem==='vaso'){
     // Variações independentes por muda. A raiz permanece no substrato
     // e a inclinação é limitada pelo comprimento da jardineira.
     mat.elements[5]*=.77+.36*r();
     mat.elements[4]=porte*(r()-.5)*.176;
     mat.elements[6]=porte*(r()-.5)*.367
    }
    if(!m.pequeno){
     mat.elements[4]=porte*(r()-.5)*(m.solar?.15:.081);
     mat.elements[6]=porte*(r()-.5)*(m.solar?.15:.081);
     // A copa ao lado do cinema cresce para fora da marquise e do
     // letreiro que avança sobre o passeio. O tronco permanece na cova.
     if(origem==='rua'&&x> -13&&z===158){
      mat.elements[0]*=.83;mat.elements[8]*=.83;mat.elements[4]=.095
     }
     if(origem==='rua')resguardar(m,mat,x,z,faces)
    }
    const area=m.esfera.clone().applyMatrix4(mat);area.radius+=.42;
    const tinta=new T.Color().setRGB(.77+.4*r(),.83+.3*r(),.72+.45*r());
    const cova=!m.pequeno&&origem!=='praia'&&origem!=='patio'?matriz(x,piso,z,giro,1,1,1):null;
    const l=m.pequeno?1.24*porte:m.solar?3.61:3.88;
    const sombra=matriz(x,piso+.011,z,0,l,l,1,-PI*.5);
    lista.push({mat,tinta,area,m,cova,sombra,porte});
    for(const g of m.lotes)g.total++;
    if(cova)covas.total++;
    sombras.total++
   }
   for(const g of grupos)configurar(g)
  }
  function incluir(g,mat,c){
   const o=g.obj;
   o.setMatrixAt(o.count,mat);o.setColorAt(o.count,c);o.count++
  }
  const frustum=new T.Frustum(),cam=new T.Matrix4(),esfera=new T.Sphere();
  const anterior=V(1e5,0,0),rotacao=new T.Quaternion();
  let fov=0,aspecto=0,zoom=0,economia,resolucao;
  function atualizar(segundos){
   t.value=segundos;
   forca.value=suave.matches?0:.61+1.33*temporalCosta.value;
   contato.opacity=noite?.39:.56;
   const esc=eco?.64:qualidadeOrla.escala();
   if(gravada===versao&&economia===eco&&resolucao===esc&&fov===camera.fov&&aspecto===camera.aspect&&zoom===camera.zoom&&
      anterior.distanceToSquared(camera.position)<.46&&rotacao.angleTo(camera.quaternion)<.016)return;
   if(gravada!==versao)preparar();
   anterior.copy(camera.position);rotacao.copy(camera.quaternion);
   fov=camera.fov;aspecto=camera.aspect;zoom=camera.zoom;economia=eco;resolucao=esc;
   camera.updateMatrixWorld();
   frustum.setFromProjectionMatrix(cam.multiplyMatrices(camera.projectionMatrix,camera.matrixWorldInverse));
   for(const g of grupos)g.obj.count=0;
   const foc=esc*zoom/Math.tan(fov*PI/360);
   for(const item of lista){
    const {mat,tinta,area,m,cova,sombra,porte}=item;
    const d=area.center.distanceTo(anterior);
    if(d>(m.pequeno?83*esc:eco?318:444))continue;
    esfera.copy(area);esfera.radius+=d*.026+.73;
    const visivel=frustum.intersectsSphere(esfera);
    if(!visivel&&(eco||d>42||!renderer.shadowMap.enabled))continue;
    const tamanho=foc*porte/max(.2,d);
    // A histerese evita que o balanço da câmera fique alternando entre
    // duas copas. O nível de aproximação fica restrito a plantas visíveis.
    const perto=(m.pequeno?.113:.085)*(item.nivel===0?.87:1);
    const medio=item.nivel<=1?.0198:.0228;
    const nivel=tamanho>perto&&visivel?0:m.pequeno||tamanho>medio?1:2;
    item.nivel=nivel;
    incluir(m.lotes[nivel],mat,tinta);
    if(cova&&visivel&&d<68*esc)incluir(covas,cova,tinta);
    if(visivel&&d<81*esc)incluir(sombras,sombra,branca)
   }
   for(const g of grupos){
    const o=g.obj;
    o.visible=o.count>0;
    if(o.visible)for(const a of [o.instanceMatrix,o.instanceColor]){
     a.clearUpdateRanges();a.addUpdateRange(0,o.count*a.itemSize);a.needsUpdate=true
    }
   }
  }
  function reflexo(molhado){
   for(const {lotes} of modelos.values()){
    for(const g of lotes)g.obj.geometry=molhado?lotes.at(-1).original:g.original
   }
  }
  return {atualizar,reflexo}
 }
 return {reservar,plantar,reservado,inventario,instalar}
})();
