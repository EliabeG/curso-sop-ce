'use strict';
// Uma só implantação para o Atlas, o radar e as vistas das provas.
// A rota, os pinos e os controles são desenhados pelos respectivos modos.
const plantas56=(()=>{
 const {abs,max,min,PI,sin,cos}=Math,lados=[-1,1];
 const {global,local,curva,acessos,casas,predios,comercios,passagens}=malha56;
 let base;
 function trecho(p){
  for(const q of passagens){
   if(abs(q.x-p.x)>40||abs(q.z-p.z)>40)continue;
   const h=local(q,p.x,p.z);
   if(abs(h.z)<=40&&abs(h.x-curva(q,h.z))<=q.raio+2.22)return {q,v:h.z}
  }
  return null
 }
 function rua(p){return trecho(p)?.q.nome||null}
 // A saída de uma vila sempre passa por uma das suas duas bocas. A partir
 // do eixo da via principal, mantemos o cálculo usado por todos os modos.
 function saida(p,m,principal){
  const inicio=trecho(p);
  if(!inicio)return null;
  const {q,v}=inicio,fim=trecho(m),direta=fim?.q===q;
  function seguir(z){
   const s=Math.sign(z-v),pts=[p];
   let dist=0;
   function juntar(a){
    const b=pts.at(-1),d=Math.hypot(a.x-b.x,a.z-b.z);
    if(d<.001)return;
    dist+=d;pts.push(a)
   }
   // Amostras fixas no mundo evitam que a sinalização deslize a cada quadro.
   if(s)for(let k=Math.ceil((s*v+1.25)/3)*3;k<min(s*z-.6,40);k+=3){
    juntar(global(q,curva(q,k*s),k*s))
   }
   juntar(direta?m:global(q,curva(q,z),z));
   const saida56=pts.length-1;
   if(!direta){
    const eixo=principal(pts.at(-1),m);
    for(let i=1;i<eixo.points.length;i++)juntar(eixo.points[i])
   }
   return {points:pts,dist,saida56}
  }
  if(direta)return seguir(fim.v);
  const a=seguir(-50),b=seguir(50);
  return a.dist<=b.dist?a:b
 }
 function cota(x,z,dx=0,dz=0){
  if(typeof passagens56==='undefined')return 0;
  // O pé da seta ocupa quase 2 m atrás da origem. Evitar que atravesse
  // o piso quando a rampa de concordância desce em direção à avenida.
  const h=passagens56.piso(x,z)||0;
  if(!dx&&!dz)return h;
  return max(h,passagens56.piso(x-dx*1.95,z-dz*1.95)||0)
 }
 function abertura(x,z,folga=0){
  for(const a of acessos){
   const d=a.s*((a.eixo?z:x)-a.rua)-10;
   if(d< -1.48||d>7.5+folga)continue;
   if(abs((a.eixo?x:z)-a.v)<a.largura*.5+1.54+folga)return true
  }
  return false
 }
 // Os próprios telhados desenhados por comercios56 informam os recuos e a
 // posição de cada cobertura. Sem o modelo 3D, usa-se o perímetro cadastral.
 function volumes(q){
  const tetos=typeof scene==='undefined'?null:scene.getObjectByName('Comércio 56 · '+q.id)?.userData.comercio56?.tetos;
  if(tetos?.length)return tetos;
  if(q.tipo==='posto'){
   const a=[{x:0,z:-10,w:19.3,d:10.3,h:5.5}];
   for(const x of q.acessos)a.push({x,z:5.1,w:17.64,d:11.8,h:5});
   return a
  }
  if(q.tipo==='oficina')return [{x:0,z:-5,w:q.w-2.3,d:18,h:5.8}];
  return lados.map(s=>({x:7.44*s,z:1.83,w:14.8,d:12.84,h:5.7}))
 }
 function ret(c,cor,x,z,w,d){c.fillStyle=cor;c.fillRect(x-w/2,z-d/2,w,d)}
 function disco(c,cor,x,z,r){
  c.fillStyle=cor;c.beginPath();c.arc(x,z,r,0,PI*2);c.fill()
 }
 function lugar(c,q){
  c.save();c.translate(q.x,q.z);c.rotate(-q.ang)
 }
 function faixa(c,q,r,v0,v1,cor){
  c.beginPath();
  for(let v=v0;v<=v1;v++)c.lineTo(curva(q,v)-r,v);
  for(let v=v1;v>=v0;v--)c.lineTo(curva(q,v)+r,v);
  c.closePath();c.fillStyle=cor;c.fill()
 }
 // A fachada fica perpendicular ao acesso da casa. Prolongar a partir da
 // porta até tocar o passeio, inclusive onde a calçada muda de direção.
 const jardins=new Map();
 function jardim(q){
  if(jardins.has(q))return jardins.get(q);
  const rua=passagens[q.grupo],eixo=abs(sin(q.ang))>.5?'x':'z';
  function dentro(v){
   const p=global(q,0,v);
   if(!rua)return abs(p[eixo]-100*Math.round(p[eixo]/100))>13.5;
   const r=local(rua,p.x,p.z);
   return abs(r.x-curva(rua,r.z))>rua.raio+1.84
  }
  let a=q.d*.5,b=24;
  for(let i=0;i<14;i++){
   const v=(a+b)*.5;
   if(dentro(v))a=v;else b=v
  }
  const w=min(q.w+3.4,max(q.w+.58,q.garden-.78));
  const espaco=rua?34.2-abs(local(rua,q.x,q.z).x):14.6;
  const fundo=max(q.d*.5+1.94,min(q.d*.5+5.52,espaco));
  const j={w,fundo,frente:b,offset:(b-fundo)*.5,prof:b+fundo};
  jardins.set(q,j);return j
 }
 const telhas=[0xe49165,0xb26247,0x2d8087,0xe9bb8c,0xab513a,0x70959c,0xdd744c,0xe6d9bc];
 function casasEmPlanta(c,n,simples){
  const passeio=n?'#62758a':'#eeddbb',borda=n?'#678496':'#fff5de',piso=n?'#37495c':'#95a9a7';
  const fundo=n?'#234448':'#78aa76',vegetal=n?'#355f57':'#5f9465';
  const folha=n?'#426f61':'#91bf75';
  const tinta=n?['#956354','#925b4e','#397784','#9b7e68','#805553','#496f79','#a26952','#8b9383']:
   telhas.map(k=>'#'+k.toString(16).padStart(6,'0'));
  for(const q of casas){
   lugar(c,q);
   const {w,fundo:tras,frente,offset,prof}=jardim(q),cor=tinta[q.modelo%8],s=q.n%2?1:-1;
   const d=frente-q.d*.5;
   ret(c,fundo,0,offset,w,prof);
   ret(c,vegetal,0,-tras+.34,w-.4,.69);
   ret(c,vegetal,w*.5-.28,offset-1.11,.46,prof-2.68);
   ret(c,passeio,0,frente-d*.5,1.46,d);
   if(tras-q.d*.5>3.7)disco(c,vegetal,-s*w*.22,-tras+2.14,1.96);
   ret(c,'#091d344d',-.78,.97,q.w+.69,q.d+.62);
   ret(c,borda,0,0,q.w+.64,q.d+.64);
   ret(c,cor,0,0,q.w-.32,q.d-.32);
   if(q.telhado>1){
    c.fillStyle='#33223338';c.beginPath();
    c.moveTo(-q.w*.48,-q.d*.47);c.lineTo(0,-q.d*.26);
    c.lineTo(0,q.d*.26);c.lineTo(-q.w*.48,q.d*.47);c.closePath();c.fill();
    ret(c,'#fff2cb77',0,0,.54,q.d*.53)
   }else{
    ret(c,'#19314955',0,0,q.w*.72,q.d*.64);
    ret(c,borda,-q.w*.19,-q.d*.15,q.w*.27,q.d*.24)
   }
   disco(c,vegetal,s*w*.29,frente-1.95,1.44);
   if(!simples){
    disco(c,folha,s*w*.29+.28,frente-2.18,.98);
    ret(c,n?'#edb368':'#f9e7bf',0,q.d*.47,q.w*.59,.56)
   }
   c.restore()
  }
  for(const q of comercios){
   lugar(c,q);
   const cor=q.tipo==='posto'?(q.id?'#ad6753':'#277f77'):q.tipo==='oficina'?'#b18542':'#43879a';
   ret(c,passeio,0,0,q.w,q.d);ret(c,piso,0,0,q.w-.67,q.d-.67);
   if(q.tipo==='lojas')ret(c,n?'#616779':'#ac9f9a',0,-9,q.w-2.1,12.21);
   for(const x of q.acessos){
    ret(c,n?'#586e7b':'#879493',x,19.76,8.2,8.24);
    for(const s of lados)ret(c,borda,x+3.72*s,13,.38,4.92)
   }
   for(const b of volumes(q)){
    const {x,z,w,d}=b;
    if(w<6)continue;
    ret(c,'#07172963',x-1,z+1.2,w+.65,d+.65);
    ret(c,borda,x,z,w,d);ret(c,cor,x,z,w-1.29,d-1.29);
    ret(c,n?'#344658':'#c9d0c9',x,z-.47,w-3,d-3.4);
    if(q.tipo==='posto'){
     for(const u of q.acessos)if(abs(u-x)<w/2&&z>0)for(const s of lados)
      ret(c,n?'#c98851':'#e4a75b',u+s*4.42,z,.84,4.35)
    }else{
     ret(c,'#1d3d595c',x-w*.15,z-d*.14,w*.35,2.36);
     ret(c,'#fdf8e980',x-w*.15,z-d*.14,w*.35,.59)
    }
   }
   if(q.tipo==='lojas')for(const s of lados)disco(c,vegetal,11.81*s,12.7,1.97);
   c.restore()
  }
  for(const [i,q] of passagens.entries()){
   lugar(c,q);
   const r=q.raio;
   faixa(c,q,r+2.22,-37,37,passeio);
   faixa(c,q,r+.37,-39,39,borda);
   faixa(c,q,r,-41,41,n?'#536b80':i%2?'#6f6661':'#576578');
   if(!simples)for(const s of lados){
    for(let j=-3;j<=3;j++)ret(c,'#e9ebe8c9',curva(q,s*34.65)+j*.868,s*34.65,.429,1.72);
    ret(c,'#e8e4d5',curva(q,s*33)-s*r*.464,s*33,r*.787,.413)
   }
   c.restore()
  }
 }
 function mini(c,opacidade=1){
  // A cartografia estática é rasterizada uma única vez. Nos quadros de
  // condução a rotação e o zoom continuam a cargo do instrumento.
  if(!base){
   base=document.createElement('canvas');base.width=848;base.height=1248;
   const b=base.getContext('2d');
   b.setTransform(2,0,0,2,824,624);
   ret(b,'#43596c',-200,0,420,620);
   for(const x of roadsX)ret(b,'#658194',x,0,15.6,616);
   for(const z of roadsZ)ret(b,'#658194',-200,z,416,15.6);
   for(const x of roadsX)ret(b,'#435d70',x,0,.72,600);
   for(const z of roadsZ)ret(b,'#435d70',-200,z,400,.72);
   for(const q of malha56.quadras){
    ret(b,'#76888d',q.x,q.z,80,80);
    ret(b,'#3f5358',q.x,q.z,76.8,76.8);
    ret(b,'#294151',q.x,q.z,71.8,71.8)
   }
   casasEmPlanta(b,true,true);
   for(const {x,z,w,d,floors} of predios){
    ret(b,'#152b3c',x-1,z+1,w,d);
    ret(b,'#708892',x,z,w,d);ret(b,'#435a6d',x,z,w-1.8,d-1.8);
    ret(b,'#273c50',x-.51,z+.72,w*.57,d*.62);
    ret(b,floors>7?'#587287':'#536b76',x,z,w*.57,d*.62);
    ret(b,'#2e4355',x+w*.127,z-d*.091,w*.157,d*.204)
   }
  }
  c.save();c.globalAlpha*=opacidade;c.drawImage(base,-412,-312,424,624);c.restore()
 }
 // Miniaturas do Atlas. As peças usam os lotes, o sombreado e as luzes
 // já existentes em costa25. As fitas curvas têm vértices nas duas bordas.
 function atlas({por,bloco,piso,luz,sombra,copa}){
  const areia=0xffefd2,calcada=0xe5ceab,vidro=0x237589;
  const paredes=[0xffefcc,0xe1d3bd,0x83bcb5,0xf1deba,0xe8c9a7,0xeed7c8,0xf3d3ad,0xb1d6d1];
  const caminhos=new Map();
  function fita(q,r,ini,fim,y,tom){
   if(!caminhos.has(tom))caminhos.set(tom,{p:[],ix:[]});
   const {p,ix}=caminhos.get(tom);
   for(let v=ini;v<=fim;v++){
    const u=curva(q,v),j=p.length/3;
    for(const s of lados){
     const a=global(q,u+s*r,v);p.push(a.x,y,a.z)
    }
    if(v>ini)ix.push(j-2,j,j-1,j-1,j,j+1)
   }
  }
  for(const [i,q] of passagens.entries()){
   fita(q,q.raio+2.22,-39,39,.226,0xebd8b5);
   fita(q,q.raio,-40,40,.267,i%2?0x8c7769:0x435463);
   for(const s of lados){
    const v=s*34.73,o=curva(q,v);
    for(let j=-3;j<=3;j++){
     const a=global(q,o+j*.866,v);
     piso(areia,a.x,.295,a.z,.443,1.72,6,q.ang)
    }
    const a=global(q,o-s*q.raio*.464,s*33);
    piso(areia,a.x,.302,a.z,q.raio*.789,.433,6,q.ang);
    const b=global(q,curva(q,s*15)+s*4.45,s*15);
    luz(b.x,b.z,12,.61)
   }
  }
  for(const [cor,{p,ix}] of caminhos){
   const g=new T.BufferGeometry();
   g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.setIndex(ix);
   g.computeVertexNormals();por(g,cor,0,0,0,1,1,1)
  }
  function lote(q){
   const a=q.ang,ca=cos(a),sa=sin(a);
   function pavimento(c,u,y,v,w,d,t=0){
    const p=global(q,u,v);piso(c,p.x,y,p.z,w,d,t,a)
   }
   function volume(c,u,y,v,w,h,d,t=0){
    const p=global(q,u,v);bloco(c,p.x,y,p.z,w,h,d,t,a)
   }
   function projetar(u,v,w,d,h){
    const p=global(q,u,v);
    sombra(p.x,p.z,abs(ca*w)+abs(sa*d),abs(sa*w)+abs(ca*d),h)
   }
   function planta(u,v,r){
    const p=global(q,u,v);por(copa,0x4c995f,p.x,r+.22,p.z,r,r*1.22,r,0,a)
   }
   return {pavimento,volume,projetar,planta}
  }
  // Quatro planos convergem na cumeeira. Uma geometria instanciada em
  // todos os sobrados e casas térreas com cobertura de telhas.
  const telha=new T.BufferGeometry();
  const a=[-.5,0,-.5],b=[-.5,0,.5],c=[.5,0,.5],d0=[.5,0,-.5];
  const e=[0,1,-.272],f=[0,1,.272];
  telha.setAttribute('position',new T.Float32BufferAttribute([
   a,b,f, a,f,e, b,c,f, c,d0,e, c,e,f, d0,a,e
  ].flat(),3));telha.computeVertexNormals();
  for(const q of casas){
   const {pavimento,volume,projetar,planta}=lote(q);
   const {x,z,w,d,ang,modelo,n}=q,cor=telhas[modelo%8];
   const h=(q.h+.21)*q.andar*.91+.24,s=n%2?1:-1;
   const {w:largura,fundo,frente,offset,prof}=jardim(q),trecho=frente-d*.5;
   pavimento([0x9eb965,0x90b96b,0x9cb05c,0x92b770][q.detalhe%4],0,.211,offset,largura,prof);
   pavimento(calcada,0,.238,frente-trecho*.5,1.55,trecho);
   volume(0x4e8d55,0,.614,-fundo+.28,largura-.27,.82,.48);
   volume(0x55814b,largura*.5-.28,.535,offset-1.11,.439,.648,prof-2.68);
   if(fundo-d*.5>3.7)planta(-s*largura*.22,-fundo+2.14,1.96);
   volume(paredes[q.cor%8],0,(h+.211)*.5,0,w,h-.211,d,1);
   volume(areia,0,h,0,w+.42,.35,d+.46);
   volume(vidro,0,1.47,d*.5+.06,1.54,2.54,.19);
   if(q.andar>1)volume(areia,0,3.067,d*.5,.576*w,.248,1.38);
   if(q.telhado>1){
    por(telha,cor,x,h+.18,z,w+.846,1.52,d+.847,7,ang);
    volume(0xe8ac80,0,h+1.695,0,.24,.19,(d+.847)*.55)
   }else{
    pavimento([0xb9c1b5,0xd3c5b7,0xadb7af,0xd7cdc0][q.modelo%4],0,h+.211,0,w-.48,d-.48);
    volume(areia,-w*.206,h+.464,-d*.137,w*.254,.476,d*.314);
    if(modelo%2===0)pavimento(0x28526e,w*.2,h+.238,0,w*.287,d*.537)
    volume(cor,0,h-.384,d*.5+.447,w*.756,.316,1.096)
   }
   planta(s*largura*.29,frente-1.95,1.28);
   projetar(0,0,w,d,h+.61);
   if(n%3===0)luz(x+sin(ang)*d*.5,z+cos(ang)*d*.5,8,.37)
  }
  for(const q of comercios){
   const {pavimento,volume,projetar,planta}=lote(q);
   const posto=q.tipo==='posto',mecanica=q.tipo==='oficina';
   const cor=[0x137e76,0xbc5537,0xef542c,0xf1b646,0x25829a,0xb3424d,0x3d9179,0xd8813f][q.id];
   pavimento(posto||mecanica?0x8e9391:0xd7c6ae,0,.246,0,q.w,q.d);
   for(const u of q.acessos){
    pavimento(0x535f69,u,.274,19.48,8.2,7.07);
    for(const s of lados)pavimento(areia,u+3.7*s,.312,11.1,.35,8.9,6);
    const p=global(q,u,8.65);luz(p.x,p.z,13,.97)
   }
   for(const {x,z,w,d,h} of volumes(q)){
    if(w<6)continue;
    const y=h*.9+.39;
    const cobertura=posto&&z>0;
    if(cobertura){
     for(const u of q.acessos)if(abs(u-x)<w*.5)for(const s of lados){
      volume(areia,u+s*5.18,1.31,z,1.8,2.22,5.6);
      volume(cor,u+s*5.18,y*.5,z,1.074,y,1.75)
     }
    }else{
     volume(0xefdfc1,x,y*.5,z,w,y,d,2);
     volume(vidro,x,1.845,z+d*.5,w*.756,3.18,.216,3);
     if(q.tipo==='lojas'){
      const fundo=z-d*.5+14.75;
      if(fundo>.55)volume(0xa9aca4,x,1.864,-14.75+fundo*.5,w,3.43,fundo)
     }
    }
    volume(cor,x,y,z,w+.372,.899,d+.272);
    volume(areia,x,y+.49,z,w+.462,.138,d+.342);
    pavimento(0xb3c6c7,x,y+.642,z,w-.504,d-.662);
    if(!cobertura){
     volume(0x728690,x-w*.21,y+.98,z-d*.11,w*.217,.62,d*.32);
     volume(0xede3c7,x+w*.216,y+.946,z-.456,w*.187,.539,d*.276)
    }
    projetar(x,z,w,d,y+.442)
   }
   if(mecanica)for(const u of q.acessos){
    volume(0x2e424c,u,2.082,q.w<48?4.95:3.456,8.65,3.687,.322)
   }
   if(q.tipo==='lojas')for(const s of lados)planta(11.816*s,12.7,1.957)
  }
 }
 return {mini,rua,saida,cota,abertura,atlas,detalhes:(c,n)=>casasEmPlanta(c,n,false)}
})();
