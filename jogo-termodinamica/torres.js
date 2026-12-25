'use strict';
// Postos móveis de iluminação de emergência. Cada grupo acende separadamente.
const faroisDaOrla=(()=>{
 let torres=[],decoracao=null;
 function montar(l,i){
  const g=group(scene,11.32,.152,l.z);g.rotation.y=-PI/2;
  const metal=paint(0x526379),preto=matte(0x151d2c),faixa=flat(0xf4b948),
    tinta=paint(0xd66a19),vidro=flat(0x273f49),acento=flat(l.cor),claro=flat(0xd4e4fa);
  const b=(m,x,y,z,w,h,d)=>box(g,m,x,y,z,w,h,d);
  b(preto,0,.25,0,3.2,.36,1.69);b(tinta,0,1.04,0,3,1.34,1.53);
  for(let k of [-1,1]){
   b(metal,k*1.49,.95,0,.12,1.64,1.65);
   b(preto,k*1.07,.65,.8,.56,.79,.11);
   for(let j=0;j<6;j++)b(metal,k*1.07,.46+j*.084,.882,.43,.033,.041);
   b(acento,k*1.5,1.56,.89,.12,.25,.14);
   b(metal,k*.37,4.54,0,.103,5.6,.115);
  }
  for(let j=0;j<9;j++){
   const o=b(metal,0,2.13+.56*j,0,.89,.064,.064);o.rotation.z=j%2?.63:-.63;
  }
  b(preto,0,1.72,0,3.23,.1,1.7);
  for(let j=0;j<17;j++)b(j%2?preto:faixa,(j-8)*.17,.26,.89,.174,.15,.023).rotation.z=-.35;
  b(placa('REDE    /    0'+(i+1),'#152930',l.cor),0,1.35,.815,2.51,.55,.045);
  const iluminacao=group(g,0,0,0);
  const frente=group(g,0,6,0);frente.rotation.y=.37;frente.rotation.x=.27;
  const led=flat(0x253853),acender=[];
  for(let d of [-1,1])for(let j=-1;j<=1;j++){
   const x=j*.93,y=d*.465;
   box(frente,preto,x,y,0,.91,.91,.51);
   box(frente,metal,x,y,.23,.883,.88,.079);
   box(frente,led,x,y,.29,.75,.75,.035);
   const luz=glow(frente,x,y,.347,l.cor,3.2,2.1,0);acender.push(luz);
  }
  b(acento,0,7.24,0,3,.104,.15);
  const beacon=glow(g,0,7.51,0,0xff6721,3,3,.52);
  const lamp=b(vidro,0,.77,.79,1.15,.33,.12);
  b(faixa,0,7.47,0,.17,.34,.18);
  for(let k of [-1,1]){
   const cone=mesh(new T.ConeGeometry(.23,.73,12),tinta,2.28*k,.36,0,g);
   box(g,preto,2.28*k,.05,0,.6,.09,.6);
   box(g,claro,2.28*k,.31,0,.31,.09,.3);
  }
  const pool=orlaTexture(128,128,(c,w,h)=>{
   const gr=c.createRadialGradient(64,64,0,64,64,64);
   gr.addColorStop(0,'#ffffff');gr.addColorStop(.42,'#ffffff5e');gr.addColorStop(1,'#ffffff00');c.fillStyle=gr;c.fillRect(0,0,w,h);
  });
  const iluminado=flat(l.cor,{map:pool,transparent:true,opacity:.52,depthWrite:false,blending:T.AdditiveBlending});
  const light=mesh(plane,iluminado,0,-.09,7.8,iluminacao,false);light.scale.set(24,24,1);light.rotation.x=-PI/2;
  const spot=glow(iluminacao,0,5.9,.6,l.cor,12,6,.55);
  // Atenua as bordas do facho na direção da lente e junto ao asfalto.
  const volume=new T.ShaderMaterial({
   transparent:true,depthWrite:false,side:T.DoubleSide,blending:T.AdditiveBlending,
   uniforms:{cor:{value:new T.Color(l.cor)}},
   vertexShader:`varying vec3 angulo,observador;
    varying float altura;
    void main(){
     vec4 pos=modelViewMatrix*vec4(position,1.);
     angulo=normalMatrix*normal; observador=-pos.xyz; altura=uv.y;
     gl_Position=projectionMatrix*pos;
    }`,
   fragmentShader:`varying vec3 angulo,observador;
    varying float altura;
    uniform vec3 cor;
    void main(){
     float luz=abs(dot(normalize(angulo),normalize(observador)));
     luz*=smoothstep(0.,.72,altura)*smoothstep(.35,3.,length(observador));
     gl_FragColor=vec4(cor,.16*luz);
     #include <colorspace_fragment>
    }`
  });
  const capa=mesh(new T.CylinderGeometry(.76,4.8,10.75,48,1,true),volume,1.6,3.18,4.52,iluminacao,false);
  capa.quaternion.setFromUnitVectors(V(0,-1,0),V(.32,-.54,.78).normalize());
  return {g,iluminacao,led,beacon,acender,lamp,spot};
 }
 function chamar(){
  if(!torres.length)torres=regeneracao.torres.map(montar);
  atualizar(0,0);
 }
 function atualizar(n,t){
  for(const [i,a] of torres.entries()){
   const on=i<n,alvo=n===i;
   a.g.visible=true;a.iluminacao.visible=on;
   a.led.color.set(on?0xe9faff:0x1e2937);a.lamp.material.color.set(on?0x2cefc7:alvo?0xff4a18:0x344554);
   a.acender.forEach(g=>g.material.opacity=on?.74:0);
   a.beacon.material.opacity=on?0:alvo?.52+.47*Math.cos(t*7):.09;
   a.spot.material.opacity=.48+Math.sin(t*3)*.036;
  }
 }
 function apagar(){torres.forEach(a=>a.g.visible=false)}
 function neon(){
  if(!decoracao&&pilot.neon&&pilot.rede){
   const tex=orlaTexture(128,256,(c,w,h)=>{
    c.translate(w/2,h/2);c.scale(.5,1);const g=c.createRadialGradient(0,0,29,0,0,126);
    g.addColorStop(0,'#ffffff80');g.addColorStop(.58,'#ffffffde');g.addColorStop(.81,'#ffffff4a');g.addColorStop(1,'#ffffff00');
    c.fillStyle=g;c.fillRect(-128,-128,256,256);
   });
   const m=flat(0x39dfed,{map:tex,transparent:true,depthWrite:false,blending:T.AdditiveBlending});
   decoracao=mesh(plane,m,0,.033,0,carro,false);decoracao.rotation.x=-PI/2;decoracao.scale.set(4.13,7.2,1);
  }
  if(decoracao){
   decoracao.visible=!!pilot.neon&&!!pilot.rede;
   decoracao.material.opacity=noite?.8:.45;
  }
 }
 return {chamar,atualizar,apagar,neon};
})();
