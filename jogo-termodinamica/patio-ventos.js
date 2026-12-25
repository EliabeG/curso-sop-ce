'use strict';
// Central dos Ventos. A parede monumental e o letreiro ficam fora dos limites de circulação.
const patioVentos=(()=>{
 const cores=[0x41efdc,0xffb85d,0x82c9ff];
 let fabrica=null;
 function placa(g,map,x,y,z,w,h){
  const o=mesh(plane,flat(0xffffff,{map}),x,y,z,g,false);o.scale.set(w,h,1);return o
 }
 function marca(c,w,h){
  c.fillStyle='#101e2c';c.fillRect(0,0,w,h);
  c.translate(h*.52,h*.5);
  for(let i=0;i<9;i++){
   c.rotate(Math.PI*2/9);c.fillStyle=i<3?'#ffb446':'#63e9df';
   c.beginPath();c.moveTo(0,-h*.09);c.lineTo(h*.09,-h*.29);c.lineTo(h*.21,-h*.23);c.lineTo(h*.044,-h*.07);c.fill()
  }
  c.fillStyle='#ffffff';c.font='800 76px Barlow, Arial';c.fillText('CENTRAL DOS VENTOS',h*.51,9,w-h*1.13);
  c.fillStyle='#ffbc52';c.font='700 29px Barlow, Arial';c.letterSpacing='6px';c.fillText('COSTA CLARA    /    UNIDADE DE GERAÇÃO',h*.52,58,w-h*1.22)
 }
 function frente(){
  const g=group(scene,-411.54,0,-57);g.rotation.y=Math.PI/2;g.name='Av. Oeste · Central dos Ventos';
  const cinza=matte(0x798796),metal=matte(0x293440),azul=matte(0x0f4556),pedra=matte(0xcbd0ca),sombra=matte(0x091a28),
   cobre=matte(0xef6b31),marfim=flat(0xffdb9e),lago=flat(0x54e9df);
  box(g,cinza,0,3.77,-11.6,27.8,8.1,23);
  box(g,sombra,0,3.6,.027,27.8,7.8,.19);
  box(g,azul,0,5.63,.13,27.7,1.84,.25);
  const vidro=texture(1024,256,(c,w,h)=>{
   const gradiente=c.createLinearGradient(0,0,0,h);gradiente.addColorStop(0,'#355775');gradiente.addColorStop(.48,'#967373');gradiente.addColorStop(.71,'#fb9f69');gradiente.addColorStop(1,'#354756');c.fillStyle=gradiente;c.fillRect(0,0,w,h);
   for(let j=0;j<22;j++){
    const y=83+(j*79%124),x=47*j;
    c.fillStyle=j%3?'#304256':'#343040';c.fillRect(x,y,46,h-y);
    for(let i=0;i<3;i++)for(let l=0;l<9;l++){
     c.fillStyle=(j+i*2+l*9)%13?'#e4a96a20':'#fcc788';c.fillRect(x+3+i*14,y+6+l*16,11,10)
    }
   }
   for(let i=0;i<7;i++){c.fillStyle='#ffffff11';c.fillRect(i*160,0,77,h)}
  });
  for(const s of [-1,1]){
   box(g,pedra,s*13.74,3.97,0,.58,8.04,.72);
   box(g,metal,s*8.73,2.4,.129,9.14,4.19,.33);
   for(let i=0;i<6;i++){
    box(g,cinza,s*(5.27+1.39*i),2.45,.32,1.28,3.64,.165);
    for(let j=0;j<10;j++)box(g,metal,s*(5.27+1.39*i),.74+j*.363,.39,1.29,.204,.2,-.31)
   }
   box(g,lago,s*8.73,4.27,.45,8.39,.039,.07);
   placa(g,vidro,s*9.07,6.05,.264,8.95,2.53);
   for(let i=0;i<9;i++)box(g,metal,s*(4.62+i*1.11),6.1,.28,.096,2.56,.19);
   box(g,metal,s*9.07,6.69,.32,9.01,.12,.21);
   for(let i=0;i<5;i++){
    const x=s*(4.52+2.23*i);
    box(g,pedra,x,4,.17,.23,7.95,.72);
    box(g,cobre,x,3.3,.54,.105,6.43,.09);
    if(i<4)box(g,cinza,x+1.08*s,4.6,.25,2.14,.32,.84)
   }
   box(g,azul,s*2.42,2.42,.2,3.59,4.6,.23);
   box(g,sombra,s*.969,2.041,.365,1.918,3.41,.15);
   placa(g,vidro,s*.959,2.04,.451,1.83,3.18);
   box(g,marfim,s*.22,1.83,.536,.054,1.16,.089);
   box(g,lago,s*2.17,2.131,.44,.058,3.56,.079);
   for(let j=0;j<8;j++)box(g,metal,s*(2.48+.19*j),2.11,.425,.081,3.66,.258);
   box(g,pedra,s*4.33,2.1,.34,.24,4.57,.63);
   for(let j=0;j<3;j++){
    box(g,azul,s*(6+2.7*j),8.17,-8,2.46,.715,8);
    for(let k=0;k<3;k++)box(g,sombra,s*(6+2.7*j),8.54,-10.7+2.6*k,2.17,.076,2.15);
   }
  }
  box(g,cinza,0,7.69,-.42,28.17,.43,1.94);
  box(g,metal,0,4.42,.63,9.01,.5,1.46);
  box(g,marfim,0,4.31,1.372,8.74,.091,.06);
  box(g,metal,0,6,.52,8.83,2.14,.32);
  placa(g,texture(1024,202,marca),0,6,.694,8.55,1.75);
  const faixa=group(g,0,3.83,.521);
  const setores=[];
  for(let j=0;j<9;j++){
   const v=flat(0x30414d);box(faixa,v,(j-4)*.381,0,0,.29,.095,.082);setores.push(v)
  }
  soldar(g,true);
  return {g,setores}
 }
 function rua(){
  if(!fabrica)fabrica=frente();
  const {g,setores}=fabrica;
  g.visible=camera.position.distanceToSquared(g.position)<85000;
  if(g.visible){
   const registro=usinaVentos.progresso.registros;
   setores.forEach((m,i)=>m.color.setHex(registro[i]?0x52ffe1:0x35535e))
  }
 }
 function modulo(cena,i){
  const g=group(cena,(i-1)*4.6,0,.74),grafite=matte(0x1d2b34),aluminio=matte(0x77828a),tom=matte(cores[i]),borracha=matte(0x0c111a);
  const local=flat(cores[i]),tela=group(g,0,1.26,0);tela.rotation.x=-.144;
  box(g,borracha,0,.044,0,.887,.085,.58);box(g,aluminio,0,.095,0,.786,.064,.496);
  box(g,grafite,0,.491,0,.447,.82,.29);box(g,tom,0,.475,.15,.4,.094,.015);
  for(const s of [-1,1]){
   box(g,aluminio,s*.192,.54,.137,.027,.728,.03);
   box(tela,tom,s*.521,0,0,.041,.804,.219);
   for(const j of [-1,1])box(tela,aluminio,s*.479,j*.363,.126,.023,.023,.011)
  }
  box(tela,grafite,0,0,0,1.027,.839,.219);
  box(tela,borracha,0,0,.093,.971,.728,.076);
  const tex=texture(768,512,()=>{});
  placa(tela,tex,0,.001,.135,.935,.686);box(tela,local,0,.426,.004,.737,.018,.106);
  const banco=group(g,0,.836,.249);banco.rotation.x=-.18;
  box(banco,grafite,0,0,0,1.031,.091,.41);
  for(let j=0;j<5;j++){
   box(banco,borracha,-.352+.129*j,.049,.035,.099,.017,.098);
   box(banco,j===i?local:aluminio,-.352+.129*j,.077,.035,.082,.04,.078)
  }
  for(const x of [.23,.375]){
   const o=mesh(cyl,borracha,x,.101,0,banco);o.scale.set(.052,.082,.052);
   const p=mesh(cyl,aluminio,x,.148,0,banco);p.scale.set(.046,.014,.046)
  }
  soldar(g,true);soldar(tela,true);soldar(banco,true);
  shadow(g,0,.03,1.58,1.23);
  const aceso=mesh(new T.RingGeometry(.648,.685,56),local,0,.025,0,g,false);aceso.rotation.x=-PI/2;
  const barra=box(g,local,0,.032,.835,1.71,.01,.089);
  const rgb=['#5dfadd','#ffcc7e','#8acfff'][i];
  let anterior='';
  function atualizar(d,meta,feito,tempo){
   const emFoco=meta===i;
   aceso.visible=barra.visible=emFoco;
   const id=[d.a,d.t3,d.r,meta,feito].join('-');if(id===anterior)return;anterior=id;
   const c=tex.image.getContext('2d'),f=modeloVentos.fmt;
   c.fillStyle='#091a27';c.fillRect(0,0,768,512);
   c.fillStyle=rgb;c.fillRect(0,0,768,102);
   c.fillStyle='#081521';c.font='800 57px Barlow,Arial';c.fillText('0'+(i+1)+'   '+modeloVentos.postos[i].toUpperCase(),39,70,692);
   c.fillStyle='#dfeff3';c.font='700 39px Barlow,Arial';c.fillText(['FATOR TÉRMICO','TOPO DO CICLO','REGENERAÇÃO'][i],42,172);
   c.fillStyle=rgb;c.font='800 95px Barlow,Arial';c.fillText(['× '+f(d.a),d.t3+' K',d.r>0?'ATIVA':'INATIVA'][i],38,283);
   const n=[d.a/2,d.t3/1440,d.r/3150][i];
   for(let k=0;k<26;k++){c.fillStyle=k<Math.round(n*26)?rgb:'#355064';c.fillRect(43+k*26,334,19,56)}
   c.fillStyle='white';c.font='700 32px Barlow,Arial';c.fillText(emFoco?'●   POSTO DA MISSÃO':feito?'✓   REDE ATIVA':'CENTRAL DOS VENTOS',44,466);
   tex.needsUpdate=true
  }
  return atualizar
 }
 return {rua,montar:cena=>[0,1,2].map(i=>modulo(cena,i))}
})();
