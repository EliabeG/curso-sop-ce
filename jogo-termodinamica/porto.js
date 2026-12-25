'use strict';
// Instalações flutuantes e percurso aéreo. Piso do cais em y=1, eixo da prova x=122.
const portoAereo=(()=>{
 const A=termicaAerea;
 const cor=matte(0x173347),madeira=matte(0xab6040),metal=paint(0x416476),gelo=matte(0xe4e7dc);
 const faixa=flat(0xff7052),ouro=flat(0xffcb72),agua=flat(0x59fbe3);
 const deck=matte(0xffffff,{map:texture(512,512,c=>{
  let k=237;
  const rnd=()=>{k=k*16807%2147483647;return k/2147483647};
  c.fillStyle='#382421';c.fillRect(0,0,512,512);
  for(let j=0;j<20;j++){
   const y=j*25.6;c.fillStyle='hsl('+(20+rnd()*6)+',31%,'+(38+rnd()*11)+'%)';c.fillRect(0,y,512,24.4);
   for(let i=0;i<101;i++){c.fillStyle=i%2?'#401d0d17':'#fad7bf15';c.fillRect(rnd()*512,y+rnd()*23,14+rnd()*97,rnd()*1.5)}
   for(const x of [3,508]){c.fillStyle='#4f3b2b';c.fillRect(x,y+3,1.8,1.8);c.fillRect(x,y+18,1.8,1.8)}
  }
 })});
 const sol=texture(512,512,c=>{
  c.translate(256,256);c.beginPath();c.arc(0,0,254,0,TAU);c.fillStyle='#132536';c.fill();
  for(const [r,w,v] of [[245,6,'#ffbc63'],[224,18,'#ff6448'],[195,2,'#fff3cd'],[50,5,'#74ffeb']]){
   c.beginPath();c.arc(0,0,r,0,TAU);c.strokeStyle=v;c.lineWidth=w;c.stroke()
  }
  for(let i=0;i<48;i++){c.rotate(TAU/48);c.fillStyle='#ffedce';c.fillRect(-2,172,4,i%4?6:14)}
  for(const j of [-1,1]){
   c.save();c.rotate(j===1?0:PI);c.font='italic 800 42px Arial';c.fillStyle='#fefaf1';c.textAlign='center';c.fillText('ORLA    CE',0,121);c.restore()
  }
 });
 const pouso=flat(0xffffff,{map:sol,transparent:true,depthWrite:false});
 const cargas=[];
 function placa(g,x,z,txt,ang,w=9,h=1.6,y=4.6){
  const map=texture(1024,160,c=>{
   c.fillStyle='#11273a';c.fillRect(0,0,1024,160);
   c.fillStyle='#ff805c';c.fillRect(0,0,1024,8);c.fillRect(0,152,1024,8);
   for(let i=0;i<3;i++){c.fillStyle=i===2?'#ff7752':'#ffc478';c.beginPath();c.moveTo(34+i*27,125);c.lineTo(71+i*27,35);c.lineTo(89+i*27,35);c.lineTo(52+i*27,125);c.fill()}
   c.fillStyle='#fff7e7';c.font='italic 900 72px Arial';c.textAlign='center';c.fillText(txt,558,109,826)
  });
  const o=mesh(plane,flat(0xffffff,{map,side:T.DoubleSide}),x,y,z,g,false);o.scale.set(w,h,1);o.rotation.y=ang;
 }
 function piso(g,x,z,w,d){
  box(g,cor,x,.18,z,w,1.32,d);
  const map=deck.map.clone();map.repeat.set(w/8,d/4.4);map.needsUpdate=true;
  const o=mesh(plane,matte(0xffffff,{map}),x,1,z,g,false);o.rotation.x=-PI/2;o.scale.set(w,d,1);
  box(g,madeira,x,.9,z,w,.18,d);
 }
 function guia(g,x,z,lateral){
  box(g,metal,x,1.6,z,.135,1.4,.135);
  box(g,ouro,x,2.28,z,.23,.15,.23);
  if(lateral)for(const d of [.4,.95])box(g,gelo,x,1+d,z+2,.07,.085,4.04);
  else for(const d of [.4,.95])box(g,gelo,x+2,1+d,z,4.04,.085,.07);
 }
 const bases=[],adornos=[];
 for(const sentido of [1,-1]){
  const g=group(scene,122,0,255*sentido);bases.push(g);
  piso(g,0,0,40,44);
  const selo=mesh(plane,pouso,0,1.018,0,g,false);selo.rotation.x=-PI/2;selo.scale.set(17,17,1);
  for(const l of [-1,1]){
   box(g,faixa,l*19.6,1.015,0,.13,.018,43.7);
   for(let i=-22;i<22;i+=4){
    if(!(sentido===1&&l===-1&&i>=17))guia(g,l*19.6,i,true);
   }
   for(let i=-20;i<20;i+=4){
    if((l===-1&&sentido===1||l===1&&sentido===-1)&&Math.abs(i+2)<12)continue;
    guia(g,i,l*21.6,false);
   }
   for(let j=-1;j<=1;j+=2){
    const z=j*16,x=17*l;
    box(g,metal,x,4,z,.21,6,.21);box(g,cor,x,7,z,2.38,1,.29);
    for(let k=-2;k<=2;k++)box(g,ouro,x+k*.425,7,z,.33,.67,.33);
    glow(g,x,7,z,0xffb461,4.8,3.7,.5);
    for(let k=0;k<8;k++)box(g,k%2?gelo:faixa,x,1.5+k*.4,z,.235,.39,.235);
    const h=group(g,x,5.4,z);
    for(let k=0;k<4;k++)box(h,k%2?gelo:faixa,l*(.24+k*.45),0,0,.47,.72-k*.12,.06);
    adornos.push(h);
   }
   for(let i=0;i<8;i++){
    const a=i*TAU/8;
    box(g,l>0?ouro:agua,l*10,1.04,Math.cos(a)*10,.3,.06,.35)
   }
  }
  if(sentido===1){
   piso(g,-61.25,20,82.5,4.5);
   for(let i=-102;i<-22;i+=4)for(const j of [-1,1])guia(g,i,20+j*2.17,false);
   for(let j of [-1,1]){
    box(g,j>0?faixa:ouro,-61.25,1.01,20+j*1.82,82.5,.01,.09);
    for(const i of [-94,-49,-24]){
     box(g,metal,i,3,20+2*j,.18,4,.18);box(g,faixa,i,1.47,20+2*j,.25,.6,.25)
    }
   }
   for(const [i,txt] of [[-94,'VOO SOBRE A BAÍA'],[-49,'COSTA CLARA'],[-24,'CLUBE DOS VENTOS']])placa(g,i,20,txt,-PI/2,6.3,1,4.8);
  }
  const local=sentido===1?'CLUBE DOS VENTOS':'POUSO   •   COSTA CLARA';
  for(let lado of [-1,1]){
   box(g,metal,lado*16.3,3.52,-18.9,.17,5.04,.17);
   box(g,metal,lado*10.7,3.52,-18.9,.17,5.04,.17);
   placa(g,lado*13.5,-18.9,local,0,7.55,1.2,5.7);
   for(let j=0;j<3;j++){
    const x=lado*(13+j%2*1.66),z=-17+j*.96;
    box(g,j===1?madeira:cor,x,1.69,z,1.4,1.38,1.25);
    for(let k of [-1,1])box(g,gelo,x+.45*k,1.7,z,.088,1.45,1.32);
    if(sentido===1)cargas.push({x:x+122,z:z+255})
   }
  }
  soldar(g);
 }
 const ancoradouro={x:115,z:265};
 const ehCais=(x,z)=>x>=102&&x<=142&&Math.abs(z-255)<=22||x>=19.5&&x<=102&&Math.abs(z-275)<2.25;
 function permitido(x,z){
  if(x<19.5)return true;
  const ponte=x<=103&&Math.abs(z-275)<1.83;
  if(!ponte&&!(x>=102.87&&x<=141.1&&Math.abs(z-255)<=21.08))return x<=44&&!ehCais(x,z);
  if(Math.hypot(x-115,z-265)<.96||Math.hypot(x-122,z-255)<1.74)return false;
  if(Math.abs(Math.abs(x-122)-17)<.7&&Math.abs(Math.abs(z-255)-16)<.7)return false;
  if(Math.abs(z-236.1)<.56&&(Math.abs(Math.abs(x-122)-16.3)<.53||Math.abs(Math.abs(x-122)-10.7)<.53))return false;
  return !cargas.some(q=>Math.abs(x-q.x)<1.12&&Math.abs(z-q.z)<1.03);
 }
 // Balizas virtuais. Apenas a altura da base do cesto conta na passagem.
 const balizas=A.pontos.map((d,i)=>{
  const g=group(scene,122,1,255-d),m=flat(0x62ffe3),n=flat(0xffe2a0);
  const arco=mesh(new T.TorusGeometry(1,.025,6,96),m,0,0,0,g,false);
  const alvo=mesh(plane,flat(0x27ffdb,{transparent:true,opacity:.064,depthWrite:false,side:T.DoubleSide}),0,0,0,g,false);
  for(const s of [-1,1]){
   box(g,m,s*11.55,0,0,.2,17,.2);
   for(let j=-2;j<=2;j++)box(g,n,s*11.55,j*3.65,0,.87,.3,.3);
   glow(g,11.55*s,0,0,0x5affce,2.6,16,.55);
  }
  const mapa=texture(512,128,c=>{
   c.fillStyle='#051424';c.fillRect(0,0,512,128);c.strokeStyle='#58ffe4';c.lineWidth=10;c.strokeRect(0,0,512,128);
   c.fillStyle='#fff';c.font='italic bold 79px Arial';c.textAlign='center';c.fillText('PORTAL  0'+(i+1),256,93,455)
  });
  const rotulo=mesh(plane,flat(0xffffff,{map:mapa}),0,11.8,0,g,false);rotulo.scale.set(15,3.75,1);
  g.visible=false;
  return {g,m,arco,alvo,rotulo};
 });
 const longe=Array.from({length:7},(_,i)=>{
  const b=aerostato.distante(i);scene.add(b);return b
 });
 let principal=null,lia=null,tempo=0,perto=0;
 function iniciar(){
  if(!principal){principal=aerostato.criar();scene.add(principal.root);principal.root.position.set(122,1,255)}
  if(!lia){lia=liaOrla.criar();scene.add(lia.root);lia.root.position.set(115,1,265)}
  return {lia,principal};
 }
 function atualizar(t){
  const dt=clamp(t-tempo,0,.08);tempo=t;
  const p=camera.position,ativo=vooLivre.ativo;
  const pertoA=Math.hypot(p.x-122,p.z-255);
  bases[0].visible=pertoA<(eco?185:335);bases[1].visible=Math.hypot(p.x-122,p.z+255)<(eco?165:335);
  const limite=eco?(postalOrla.ativo?160:125):184;
  if(pertoA<limite||ativo)iniciar();
  if(principal){
   const o=principal.root;
   if(!ativo){
    o.position.set(122,1,255);o.rotation.set(0,0,0);o.visible=pertoA<limite;
    if(o.visible)principal.animar(dt,t,.18+.12*Math.sin(t*2.3),noite);
    const a=lia.root;a.visible=pertoA<56;
    if(a.visible){
     const d=Math.hypot(player.x-115,player.z-265);
     perto=d<7?perto+dt:0;
     a.rotation.y=walking&&d<11?Math.atan2(115-player.x,265-player.z):-1.3;
     lia.animar(dt,t,perto>0&&perto<3?'aceno':'espera');
    }
   }
  }
  adornos.forEach((m,i)=>{m.rotation.z=.15*Math.sin(t*3.45+i);m.rotation.y=.36+.21*Math.cos(t*2.67+i)});
  longe.forEach((o,i)=>{
   o.visible=!eco||i%2===0;
   o.position.set([208,64,260,49,255,170,66][i]+Math.cos(.032*t+i)*10,51+(i*23)%63+7*Math.sin(.2*t+i),[188,80,15,-190,-68,-221,-32][i]+15*Math.sin(.021*t+i));
   o.rotation.y=t*.06+i;o.rotation.z=.025*Math.sin(t*.66+i);
  });
  const estado=vooLivre.estado;
  balizas.forEach(({g,m,arco,alvo,rotulo},i)=>{
   g.visible=estado!=null&&!estado.fim&&estado.etapa<=i&&A.pontos[i]-estado.z<246;
   if(!g.visible)return;
   g.position.y=1+estado.cfg.alvos[i];rotulo.visible=!vooLivre.cesto;
   arco.scale.set(11.5,estado.cfg.folga,8);alvo.scale.set(22,estado.cfg.folga*2,1);
   m.color.setHex(i===estado.etapa?0x61ffdb:0x91c2e3);
  });
 }
 return {ehCais,permitido,iniciar,atualizar,ancoradouro,ocultarBaloes(){for(const b of longe)b.visible=false},get balaoVisivel(){return !!principal?.root.visible}};
})();
