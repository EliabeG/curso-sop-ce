'use strict';
// Utensílios da feira. As superfícies são ilustrações e o mostrador repete o ajuste do jogador.
function bancadaFeira(pai,i){
 const raiz=group(pai,0,1.004,-.743),base=group(raiz),marfim=paint(0xffeed0),aco=paint(0xacb8bf,{envMap,reflectivity:.3}),preto=matte(0x16212e);
 const tom=[0xc95529,0x00b8bd,0xb93859][i],tinta=paint(tom),dourado=paint(0xefbb72,{envMap,reflectivity:.29});
 const red=(g,m,x,y,z,r,h,r2=r)=>mesh(new T.CylinderGeometry(r,r2,h,48),m,x,y,z,g);
 const aroF=(g,m,x,y,z,r,t)=>{const o=mesh(new T.TorusGeometry(r,t,8,56),m,x,y,z,g);o.rotation.x=PI/2;return o};
 const ovalF=(g,m,x,y,z,w,h,d)=>forma(g,m,x,y,z,w,h,d);
 const desenhar=(m,txt)=>{const c=m.map.image.getContext('2d');c.fillStyle='#081c1f';c.fillRect(0,0,300,92);c.textAlign='center';c.fillStyle='#99ffdf';c.font='bold 66px monospace';c.fillText(txt,150,71,284);m.map.needsUpdate=true};
 const visor=flat(0xffffff,{map:texture(300,92,()=>{})});
 const tela=mesh(plane,visor,0,.039,-.196,raiz,false);tela.scale.set(.153,.046,1);tela.rotation.set(.15,PI,0);
 box(base,preto,0,.033,0,.42,.064,.387);
 box(base,tinta,0,.068,0,.422,.008,.388);
 box(base,aco,0,.074,0,.408,.008,.378);
 for(const s of [-1,1]){
  for(const t of [-1,1])red(base,preto,.176*s,.005,.154*t,.017,.01);
  let btn=red(base,s>0?marfim:tinta,.133*s,.036,-.199,.013,.013);btn.rotation.x=PI/2;
  aroF(base,dourado,.133*s,.036,-.197,.016,.0025).rotation.x=0
 }
 const terrine=group(base,0,.078,0),bol=group(raiz,0,.078,0);
 let atualizar;
 if(i===0){
  red(terrine,marfim,0,.008,0,.155,.015,.13);aroF(terrine,dourado,0,.015,0,.15,.002);
  const lados=new T.LatheGeometry([[.001,.016],[.069,.016],[.075,.019],[.092,.051],[.101,.11],[.103,.15],[.1,.156],[.096,.156],[.094,.15],[.076,.027],[.001,.026]].map(([x,y])=>new T.Vector2(x,y)),48);
  mesh(lados,marfim,0,0,0,terrine);
  aroF(terrine,tinta,0,.137,0,.103,.002);
  aroF(terrine,dourado,0,.152,0,.102,.002);
  const asa=mesh(new T.TorusGeometry(.045,.011,12,34,PI*1.29),tinta,-.105,.086,0,terrine);
  asa.rotation.z=PI*.35;
  const cafe=paint(0x451710,{shininess:72,specular:0xffddb0}),leite=paint(0xffedd3),arte=group(bol);
  const liquido=red(bol,cafe,0,.07,0,.095,.068,.075);
  aroF(arte,paint(0xd79a54),0,.001,0,.087,.003);
  const desenho=group(arte);
  for(let j=0;j<8;j++){
   const a=.026-.0024*j;
   for(const s of [-1,1])ovalF(desenho,leite,.74*s*a,.0015+.00011*j,-.042+j*.012,a,.001,.005).rotation.y=-s*(.25+.039*j)
  }
  ovalF(desenho,leite,0,.002,0,.003,.0012,.064);
  const vapor=group(bol),bruma=flat(0xfff1db,{transparent:true,opacity:.19,depthWrite:false,map:gaussian});
  for(let k=0;k<10;k++){const o=mesh(plane,bruma,0,.16,0,vapor,false);o.rotation.y=PI}
  atualizar=(t,v,m)=>{
    const h=.073+.073*(m+v)/370;
    liquido.scale.y=(h-.024)/.068;liquido.position.y=(h+.024)/2;
    liquido.scale.x=liquido.scale.z=clamp(.91+h*.68,.91,1);
    cafe.color.set(0x40150a).lerp(new T.Color(0xc48649),Math.min(1,2*v/(v+m)));
    arte.position.y=h;desenho.scale.setScalar(Math.min(1,v/(m*.53)));desenho.rotation.y=.045*Math.sin(2*t);
    vapor.children.forEach((o,j)=>{
     const p=(t*.46+j*.1)%1;o.position.set(.031*Math.sin(4*p+j%2*3+t),h+p*.2,.03*Math.sin(j));o.scale.set(.054+p*.059,.076,1)
    })
   }
 }else if(i===1){
  red(terrine,aco,0,.015,0,.165,.03);aroF(terrine,preto,0,.023,0,.165,.004);
  const cristal=paint(0x86daff,{transparent:true,opacity:.18,depthWrite:false,specular:0xe2ffff});
  red(bol,cristal,0,.096,0,.167,.142,.163);aroF(terrine,aco,0,.17,0,.168,.004);
  const agua=paint(0x26a1bb,{transparent:true,opacity:.74,depthWrite:false,shininess:95});
  red(bol,agua,0,.071,0,.159,.088);
  const cubos=group(bol),gelo=paint(0xc5f6ff,{transparent:true,opacity:.89,shininess:120,specular:0xe9ffff});
  for(let j=0;j<32;j++){
   const a=j*2.39996323,r=.128*Math.sqrt((j+.42)/32);
   const o=box(cubos,gelo,Math.cos(a)*r,.109+.008*Math.sin(a),Math.sin(a)*r,.048,.048,.048,a*.06,a,a*.01);
   o.userData.alt=a
  }
  atualizar=(t,v)=>{cubos.children.forEach((o,j)=>{
   const e=clamp(32*v/334-j,0,1);o.visible=e>0;
   o.scale.setScalar(.048*Math.cbrt(e));o.position.y=.107+.004*Math.sin(1.5*t+o.userData.alt)+.005*e
  })}
 }else{
  const cuba=new T.LatheGeometry([[.001,.004],[.13,.004],[.148,.14],[.142,.14],[.126,.014],[.001,.014]].map(([x,y])=>new T.Vector2(x,y)),48);
  mesh(cuba,aco,0,0,0,terrine);aroF(terrine,dourado,0,.14,0,.149,.005);
  for(const s of [-1,1])aroF(terrine,preto,s*.15,.099,0,.043,.009);
  const cocoa=paint(0x591d0b,{specular:0xffc18d,shininess:32});
  red(terrine,cocoa,0,.11,0,.141,.03);
  const creme=group(bol,0,.126,0);
  for(let k=0;k<4;k++){
   const a=k*PI/2;
   const p=Array.from({length:11},(_,l)=>[.012*l*Math.cos(a+l*.17),0,.012*l*Math.sin(a+l*.17)]);
   linha(creme,cocoa,p,.0038)
  }
  const sonda=red(terrine,aco,-.084,.183,.035,.005,.162);sonda.rotation.z=.31;
  const seletor=group(bol,.112,.19,.029);red(seletor,aco,0,-.082,0,.006,.11);
  red(seletor,marfim,0,0,0,.05,.014).rotation.x=PI/2;
  aroF(seletor,tinta,0,0,0,.05,.0045).rotation.x=0;
  for(let j=-5;j<=5;j++)box(seletor,preto,.038*Math.sin(j*.414),.038*Math.cos(j*.414),-.008,.002,.008,.001,0,0,-j*.414);
  const seta=group(seletor);box(seta,tinta,0,.016,-.011,.004,.041,.003);
  atualizar=(t,v)=>{seta.rotation.z=(v/150-.5)*4.14;creme.rotation.y=t*.76}
 }
 soldar(base);soldar(terrine);
 let anterior='';
 return {raiz,animar(t,v,m=130,visual=v){
  const msg=v+[' g',' kJ',' °F'][i];
  if(msg!==anterior){desenhar(visor,msg);anterior=msg}
  atualizar(t,visual,m)
 }}
}
