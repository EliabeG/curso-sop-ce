'use strict';
// Costa Clara em planta. As coordenadas do mundo são (x,z), com norte em -z.
const radar27=(()=>{
 const volta=Math.PI*2,preto='#061728',ouro='#ffbd46',espuma='#edfffa';
 const ppm=2.5,esquerda=-600,topo=-490;
 let base,escuro,aro,instante=-1,zoom,avanco;
 // Após mundo.js e antes de coqueiros.js, que desmonta os lotes originais
 // para o controle de detalhe. Guardar só a planta, sem reter as malhas.
 const palmas=[],sombreiros=[];
 for(const lote of scene.children){
  if(!lote.isInstancedMesh)continue;
  const pontos=lote.geometry===umbrella?sombreiros:palmeirasPorQuadra.includes(lote)?palmas:null;
  if(!pontos)continue;
  const m=lote.instanceMatrix.array;
  for(let i=0;i<lote.count;i++){
   const j=i*16;pontos.push(m[j+12],m[j+14],m[j+5])
  }
 }
 function disco(c,x,y,r,cor){
  c.fillStyle=cor;c.beginPath();c.arc(x,y,r,0,volta);c.fill()
 }
 function traco(c,cor,l){c.lineWidth=l;c.strokeStyle=cor;c.stroke()}
 function placa(c,x,y,w,d,cor){
  c.fillStyle=cor;c.fillRect(x-w/2,y-d/2,w,d)
 }
 // Um único bitmap reutilizado também ao mudar a iluminação. Nenhum sorteio
 // participa da semente de construção da cidade ou da simulação de veículos.
 function cartografia(n){
  if(!base){
   base=document.createElement('canvas');base.width=880*ppm;base.height=980*ppm
  }
  escuro=n;
  const c=base.getContext('2d',{alpha:false});
  c.setTransform(ppm,0,0,ppm,-esquerda*ppm,-topo*ppm);
  const mar=c.createLinearGradient(42,0,155,0);
  mar.addColorStop(0,n?'#228099':'#5edacf');
  mar.addColorStop(.35,n?'#125079':'#19aab9');
  mar.addColorStop(1,n?'#0e2646':'#247ba6');
  placa(c,-160,0,880,980,mar);
  // Bordas da ilha, faixa de areia e arrebentação.
  placa(c,-278,0,644,980,n?'#14283a':'#7baf99');
  placa(c,-211,0,450,657,n?'#28505b':'#8fc2a4');
  placa(c,29,0,34,646,n?'#927460':'#f3ce8d');
  for(let i=0;i<4;i++){
   c.beginPath();
   for(let z=-323;z<=323;z+=1){
    const x=46+i*4.7+Math.sin(z*.18+i)*1.27+.6*Math.cos(z*.34-i);
    if(z===-323||i&&Math.sin(z*.08+i*5)<-.28)c.moveTo(x,z);else c.lineTo(x,z)
   }
   traco(c,i?'#bafff883':n?'#8ecfcb':'#fff3ce',i?.89:2.3)
  }
  for(let i=0;i<188;i++){
   const x=67+i*53%180,z=i*97%659-330;
   c.beginPath();c.moveTo(x,z);c.quadraticCurveTo(x+2,z+2,x,z+4);
   c.quadraticCurveTo(x+2,z+6,x,z+8);traco(c,'#cbf9f86b',.78)
  }
  const piso=n?'#627a8d':'#f1e5ca',borda=n?'#9ab1ba':'#fffae5',azul=n?'#28678b':'#4493a8';
  function cais(x,z,w,d){
   placa(c,x+1,z+1,w+1,d+1,'#15375988');placa(c,x,z,w,d,borda);
   placa(c,x,z,w-1.5,d-1.5,n?'#905d57':'#d89161');
   for(let a=x-w/2+2;a<x+w/2-1;a+=3)placa(c,a,z,.53,d-1.5,'#6f454870')
  }
  cais(49,-162,53,4.2);cais(36,-92,34,42);cais(68.5,-92,31,78);
  placa(c,67,-92,19,67,azul);placa(c,46,-92,53,4,piso);
  for(const z of [-119,-92,-64])disco(c,72,z,3.8,piso);
  cais(60.75,275,82.5,4.5);
  for(const z of [-255,255]){
   cais(122,z,40,44);disco(c,122,z,10,borda);disco(c,122,z,8,azul);disco(c,122,z,3,ouro)
  }
  disco(c,31,-231,8,'#55556a');disco(c,31,-231,5,'#ff8362');disco(c,31,-231,3,'#fff6ae');
  placa(c,15,0,10,624,piso);placa(c,12,0,2,624,n?'#aa6177':'#d87563');
  for(const f of cadernetaFeira.fichas){
   placa(c,praiaFeira.x,f.z,4,6,borda);placa(c,praiaFeira.x,f.z,3,4,'#ff7847')
  }
  // Mundo.js desenha as quadras de 80 m entre vias de 20 m.
  const oeste=roadsX[0],leste=roadsX.at(-1),norte=roadsZ[0],sul=roadsZ.at(-1);
  placa(c,(oeste+leste)/2,(norte+sul)/2,leste-oeste+20,sul-norte+20,n?'#111e36':'#41546a');
  for(let i=1;i<roadsX.length;i++)for(let j=1;j<roadsZ.length;j++){
   const x=(roadsX[i]+roadsX[i-1])/2,z=(roadsZ[j]+roadsZ[j-1])/2;
   placa(c,x,z,80,80,borda);placa(c,x,z,78,78,piso);placa(c,x,z,70,70,n?'#26334c':'#99aea1')
  }
  for(const [linhas,cruzes,giro] of [[roadsX,roadsZ,0],[roadsZ,roadsX,Math.PI/2]]){
   for(const a of linhas)for(let i=1;i<cruzes.length;i++){
    const b=(cruzes[i-1]+cruzes[i])/2;
    c.save();c.translate(giro?b:a,giro?a:b);c.rotate(giro);
    placa(c,0,0,.63,70,n?'#d59457':'#ecbd77');
    for(const s of [-1,1]){
     placa(c,9.24*s,0,.45,80,'#defff7bd');
     for(let v=-32;v<=32;v+=8)placa(c,4.93*s,v,.42,3.2,'#edf8ffb0');
     for(let u=-8.75;u<9;u+=1.25)placa(c,u,37.6*s,.55,2.95,'#e7f6ffad')
    }
    c.restore()
   }
  }
  if(typeof plantas56!=='undefined')plantas56.detalhes(c,n);
  // Somente os quatro pontos especiais não representam lajes. A folga de
  // colisão usada por tower() deve sair de ambos os lados, como no Atlas.
  const cores=n?['#404973','#305173','#385c7e','#3d536b']:['#c7d7d4','#b7cfcc','#a7c3c6','#d9cdb6'];
  for(const t of tetosOrla){
   const {x,z,h}=t;
   if(x===-346&&z===-47||x===-132&&z===226||x===38&&z===-92||x===31&&z===-231)continue;
   const w=2*t.w-4.24,d=2*t.d-3.3,r=Math.min(4.6,h*.105);
   placa(c,x-r*.7,z+r,w,d,'#08163461');
   placa(c,x,z,w,d,borda);placa(c,x,z,w-2,d-2,cores[Math.floor(h)%4]);
   placa(c,x-.74,z+.91,w*.57,d*.62,'#142a4538');placa(c,x,z,w*.57,d*.62,n?'#536891':'#dce7de');
   if(n)placa(c,x+w*.5-.8,z,.95,d*.65,'#ffba68');
   if(h>27)placa(c,x-w*.12,z+d*.08,w*.18,d*.27,n?'#334770':'#93aeb7')
  }
  for(const [x,z,ang] of locais){
   c.save();c.translate(x,z);c.rotate(-ang);placa(c,0,.5,15.8,4,azul);placa(c,0,2,15.8,1,borda);c.restore()
  }
  for(const [x,z,r] of [[-346,-47,8],[-132,226,11.6],[-270,145,3.58],[-253,145,3.58],[-236,145,3.58]]){
   disco(c,x,z,r,borda);disco(c,x,z,r-1.5,azul)
  }
  for(let j=0;j<sombreiros.length;j+=3){
   const x=sombreiros[j],z=sombreiros[j+1];
   disco(c,x-.69,z+.95,1.72,'#8e594883');disco(c,x,z,1.72,j%2?'#e47358':'#249da3');
   disco(c,x,z,.72,borda)
  }
  for(let j=0;j<palmas.length;j+=3){
   const x=palmas[j],z=palmas[j+1],r=palmas[j+2]*3.05;
   if(typeof plantas56!=='undefined'&&plantas56.abertura(x,z,r*.55))continue;
   disco(c,x-1,z+1,r,'#0b354e70');disco(c,x,z,r,n?'#17645e':'#27866c');
   disco(c,x+.52,z-.62,r*.71,n?'#32a08c':'#67bb7d')
  }
 }
 function caminho(c,pts,k){
  if(pts.length<2)return;
  c.beginPath();c.moveTo(pts[0].x,pts[0].z);
  for(let i=1;i<pts.length;i++)c.lineTo(pts[i].x,pts[i].z);
  traco(c,preto,25/k);traco(c,'#23f7d6',16/k);
  // As setas seguem a ordem dos trechos, inclusive numa volta para trás.
  // Uma seta perto de cada saída de curva antecipa o próximo sentido.
  for(let i=1;i<pts.length;i++){
   const a=pts[i-1],b=pts[i],dx=b.x-a.x,dz=b.z-a.z,d=Math.hypot(dx,dz)*k;
   if(d<38)continue;
   c.save();c.translate(a.x,a.z);c.rotate(Math.atan2(dz,dx));c.scale(1/k,1/k);
   c.beginPath();
   for(let x=i===1?57:25;x<d-14;x+=65){
    c.moveTo(x-6,-6);c.lineTo(x+1,0);c.lineTo(x-6,6)
   }
   traco(c,'#054f60',5.5);c.restore()
  }
 }
 function carro(c,k,p,ang,cor){
  const w=Math.max(11/k,2.35),d=Math.max(18/k,4.5);
  c.save();c.translate(p.x,p.z);c.rotate(-ang);
  placa(c,0,0,w+4/k,d+4/k,preto);placa(c,0,0,w,d,cor);
  placa(c,0,-d*.13,w*.82,d*.24,'#284761');c.restore()
 }
 function numero(c,i,x,z,anel){
  if(anel)disco(c,x,z,16,preto);
  else{
   disco(c,x,z,23,preto);
   disco(c,x,z,18,done.includes(i)?'#a1d6ac':'#e9f1f5')
  }
  c.fillStyle=anel?espuma:preto;c.font='900 28px Arial, sans-serif';
  c.textAlign='center';c.textBaseline='middle';c.fillText(String(i+1),x,z+1.5)
 }
 function livreNaRota(x,z,pts,k){
  for(let i=1;i<pts.length;i++){
   const a=pts[i-1],b=pts[i],u=b.x-a.x,v=b.z-a.z;
   const t=Math.max(0,Math.min(1,((x-a.x)*u+(z-a.z)*v)/(u*u+v*v||1)));
   if(Math.hypot(x-a.x-u*t,z-a.z-v*t)*k<38)return false
  }
  return true
 }
 function desenhar(canvas,track,destino){
  if(!base||escuro!==noite)cartografia(noite);
  const c=canvas.getContext('2d'),v=walking?0:Math.min(1,Math.abs(player.v)/36);
  const dt=elapsed-instante,s=instante<0||dt<0||dt>.65||movimentoSuave.matches?1:1-Math.exp(-dt*5);
  instante=elapsed;
  const alvo=walking?4.9:2.8-v,frente=walking?14:player.v<0?40-115*v:40+43*v;
  zoom=zoom===undefined?alvo:zoom+(alvo-zoom)*s;
  avanco=avanco===undefined?frente:avanco+(frente-avanco)*s;
  const k=zoom,y=230+avanco,g=player.yaw,sen=Math.sin(g),cos=Math.cos(g);
  c.save();c.scale(canvas.width/460,canvas.height/460);c.clearRect(0,0,460,460);
  c.lineJoin='round';c.lineCap='round';c.beginPath();c.arc(230,230,230,0,volta);c.clip();
  c.save();c.translate(230,y);c.rotate(g);c.scale(k,k);c.translate(-player.x,-player.z);
  c.drawImage(base,esquerda,topo,base.width/ppm,base.height/ppm);
  // A própria Feira decide se as bancas aparecem e quais têm pedidos atendidos.
  feiraOrla.marcar((x,z,r,cor)=>disco(c,x,z,r*2.6/k,cor),false);
  if(destino)caminho(c,track.points,k);
  for(let i=0;i<traffic.length;i++){
   const a=traffic[i],p=a.car.position;
   if(a.retorno||Math.abs(p.x-player.x)*k>330||Math.abs(p.z-player.z)*k>330)continue;
   carro(c,k,p,a.ang,a.freando?'#ff8a72':'#f2f9ff')
  }
  if(walking&&parked)carro(c,k,parked,parked.yaw,ouro);
  c.restore();
  if(!aro){
   aro=c.createRadialGradient(230,230,174,230,230,230);
   aro.addColorStop(0,'#06142a00');aro.addColorStop(.94,'#06142a55');aro.addColorStop(1,'#06142abb')
  }
  placa(c,230,230,460,460,aro);
  // Uma mira de chegada abre um anel ao redor da seta quando os dois coincidem.
  const estacao=missões.indexOf(destino);
  let rotulo=g,numerada=false;
  if(destino){
   const dx=(destino.x-player.x)*k,dz=(destino.z-player.z)*k;
   const x=230+cos*dx-sen*dz,z=y+sen*dx+cos*dz;
   const r=Math.hypot(x-230,z-230);
   if(r<=212){
    const junto=Math.hypot(dx,dz)<39;
    c.beginPath();c.arc(x,z,junto?35:19,0,volta);traco(c,preto,18);traco(c,ouro,10);
    if(estacao>=0&&r<=202&&Math.hypot(dx,dz)>68){
     numero(c,estacao,x,z,true);numerada=true
    }else if(!junto)disco(c,x,z,10,preto);
    // A letra pode sair do caminho do destino. A agulha conserva o rumo.
    if(Math.hypot(x-230-191*sen,z-230+191*cos)<61){
     rotulo+=((x-230)*cos+(z-230)*sen>=0?-.35:.35);
     c.beginPath();c.arc(230,230,216,g-volta/4,rotulo-volta/4,rotulo<g);
     traco(c,preto,8);traco(c,espuma,3)
    }
   }
  }
  const nx=230+191*Math.sin(rotulo),ny=230-191*Math.cos(rotulo);
  // No Circuito, os números acompanham a fachada. Se necessário recuam
  // sobre o próprio edifício para deixar a pista e a seta de direção livres.
  if(estacao>=0)for(let i=0;i<locais.length;i++){
   if(numerada&&i===estacao)continue;
   const p=locais[i];
   if(Math.hypot(p[0]-player.x,p[1]-player.z)*k>335)continue;
   for(let recuo=0;recuo<=24;recuo+=6){
    const px=p[0]-Math.sin(p[2])*recuo,pz=p[1]-Math.cos(p[2])*recuo;
    const dx=(px-player.x)*k,dz=(pz-player.z)*k;
    const x=230+cos*dx-sen*dz,z=y+sen*dx+cos*dz;
    if(Math.hypot(x-230,z-230)>204||Math.hypot(x-nx,z-ny)<53||Math.hypot(dx,dz)<65||
       Math.hypot(px-destino.x,pz-destino.z)*k<69||!livreNaRota(px,pz,track.points,k))continue;
    numero(c,i,x,z,false);break
   }
  }
  // A frente do jogador é (-sen,-cos). A rotação +g aponta essa direção
  // para o topo e leva o norte geográfico a (sen,-cos).
  c.save();c.translate(230,y);
  c.beginPath();c.moveTo(0,-34);c.lineTo(24,23);c.lineTo(0,14);c.lineTo(-24,23);c.closePath();
  traco(c,preto,11);c.fillStyle='#ffffff';c.fill();
  c.beginPath();c.moveTo(0,-22);c.lineTo(0,12);c.lineTo(-17,18);c.closePath();c.fillStyle='#a8ddff';c.fill();
  c.restore();
  disco(c,nx,ny,27,espuma);disco(c,nx,ny,24,preto);
  c.fillStyle=espuma;c.font='900 33px Arial, sans-serif';c.textAlign='center';c.textBaseline='middle';c.fillText('N',nx,ny+2);
  c.translate(230,230);c.rotate(g);
  c.beginPath();c.moveTo(0,-229);c.lineTo(11,-212);c.lineTo(-11,-212);c.closePath();
  traco(c,preto,4);c.fillStyle='#ff6e55';c.fill();
  c.restore()
 }
 return {desenhar}
})();
