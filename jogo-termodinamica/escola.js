'use strict';
// Cozinha industrial. O visor usa o contexto WebGL já aberto pelo jogo.
const escola3D=(()=>{
 let mapaPMREM;
 const ambiente=()=>mapaPMREM||(mapaPMREM=softbox());
 let sala,cam,tempo=0,anterior=0,maquina=-1,modelo,volume=1,vao=1,alvo=.13,altura=.13,az=.13,alt=.13;
 const centro=V(0,1,0),foco=centro.clone(),fim=centro.clone(),vet=V();
 const grupos=[],cores=['#4ddbc7','#ffb674','#a3b8ff'];
 let alvoAtivo=-1,arrasto=null,faixa,tempoAtivo=0,realce;
 const reducao=matchMedia('(prefers-reduced-motion: reduce)');
 function softbox(){
  const est=new T.Scene();est.background=new T.Color(0x687885);
  const card=(x,y,z,w,h,d,cor,n)=>box(est,flat(new T.Color(cor).multiplyScalar(n)),x,y,z,w,h,d);
  card(0,5,0,15,.1,16,0xe9f7ff,.68);card(0,-3,0,16,.1,15,0x737478,.4);
  for(const s of [-1,1]){
   card(s*4,1,0,.2,4,5,s<0?0xaddbff:0xffdfb0,2.9);
   card(0,3.5,s*2,6,.2,.54,0xffffff,5);
   for(let j=-2;j<=2;j++)card(1.38*j,.75,s*4.6,j===1?.44:1,3.6,.12,j===1?0xffedd2:0xf1ffff,j===1?5:1.45)
  }
  const e=new T.PMREMGenerator(renderer),rt=e.fromScene(est,.025,.02,12);
  est.children.forEach(b=>b.material.dispose());e.dispose();return rt.texture
 }
 function montar(){
  sala=new T.Scene();sala.background=new T.Color(0x92b7c3);sala.environment=ambiente();
  sala.fog=new T.FogExp2(0x8dd0fc,.024);cam=new T.PerspectiveCamera(34,1,.05,55);
  const luz=new T.DirectionalLight(0xfff3db,2.3);luz.position.set(3.1,4.1,3.78);luz.castShadow=true;
  Object.assign(luz.shadow.camera,{left:-3,right:3,top:3,bottom:-3,near:.1,far:14});luz.shadow.camera.updateProjectionMatrix();
  luz.shadow.mapSize.set(eco?512:1536,eco?512:1536);luz.shadow.bias=-.00018;luz.shadow.normalBias=.003;
  const lateral=new T.DirectionalLight(0xc7edff,1.45);lateral.position.set(-3,2,-2);
  sala.add(luz,lateral,new T.HemisphereLight(0xfffcf4,0x99afc1,1.1));
  const inox=new T.MeshStandardMaterial({color:0xc3ccd2,roughness:.36,metalness:.91}),teto=matte(0x3c5160);
  const cobalto=matte(0x0e3a4c),azulejo=matte(0x155d68),claro=matte(0xcddad6),tubo=paint(0xd36931);
  const sinal=flat(0xf7ffff),grafite=paint(0x203246);
  const rig=group(sala),cx=(...args)=>box(rig,...args);
  // Rejunte fino e peças com variação de cor determinada localmente.
  function mosaico(piso){
   const tex=texture(1024,1024,(c,w,h)=>{
    let seed=1;const r=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
    c.fillStyle=piso?'#314152':'#868c8e';c.fillRect(0,0,w,h);
    const d=piso?256:128;
    for(let x=0;x<w;x+=d)for(let y=0;y<h;y+=d){
     const n=~~(r()*12);
     c.fillStyle=piso?'rgb('+(91+n)+','+(109+n)+','+(119+n)+')':'rgb('+(192+n)+','+(211+n)+','+(210+n)+')';c.fillRect(x+1,y+1,d-2,d-2);
     c.strokeStyle='#ffffff70';c.lineWidth=1;c.strokeRect(x+2,y+2,d-4,d-4)
    }
    if(piso)for(let k=0;k<44000;k++){c.fillStyle=r()<.5?'#f8efdb30':'#04152028';c.fillRect(r()*w,r()*h,r()*5,r()*3)}
   });tex.repeat.set(7,piso?7:2);
   return new T.MeshStandardMaterial({map:tex,metalness:piso?.22:.12,roughness:piso?.48:.35})
  }
  const piso=mesh(plane,mosaico(true),0,-.007,0,sala,false);piso.scale.set(14,14,1);piso.rotation.x=-PI/2;
  const parede=mosaico(false),vista=flat(0xffffff,{map:texture(768,512,(c,w,h)=>{
   c.fillStyle=grad(c,h,['#78bdf0','#fff7d2','#ffb37a']);c.fillRect(0,0,w,h);
   for(let j=0;j<3;j++){
    c.fillStyle=['#c4c7c4','#a3bac2','#6894a8'][j];
    for(let x=0;x<32;x++)c.fillRect(x*26,304+26*j-44*Math.sin(x*3.59*j+7*x)-39*Math.cos(x*4+j),27,320)
   }
   for(const x of [158,559]){
    c.strokeStyle='#566f73';c.lineWidth=12;c.beginPath();c.moveTo(x,550);c.quadraticCurveTo(x+65,265,x+36,178);c.stroke();
    for(let k=-6;k<7;k++){
     c.beginPath();c.moveTo(x+36,178);c.quadraticCurveTo(x+36+k*28,45+3*k*k,x+36+k*33,120+4.1*k*k);
     c.quadraticCurveTo(x+31+k*28,90+3*k*k,x+36,178);c.fillStyle='#588883';c.fill()
    }
   }
  })});
  for(let i=0;i<4;i++){
   const lado=group(sala);lado.rotation.y=i*PI/2;
   const b=(...q)=>box(lado,...q);
   const w=mesh(plane,parede,0,1.95,-5.85,lado,false);w.scale.set(13.8,4.1,1);
   b(azulejo,0,.65,-5.79,12,1.3,.06);b(cobalto,0,.13,-5.74,12,.26,.08);
   b(azulejo,0,1.34,-5.79,12,.04,.08);b(tubo,0,3.64,-5.6,12,.08,.08);
   for(let j=-2;j<=2;j++){
    const x=2.32*j;
    if(j!==0||i%2){
     b(cobalto,x,2.38,-5.77,2.25,1.99,.09);
     const win=mesh(plane,vista,x,2.38,-5.66,lado,false);win.scale.set(2.16,1.92,1);
     b(inox,x,2.38,-5.62,.043,1.96,.038);b(inox,x,2.9,-5.62,2.22,.045,.038);
     b(claro,x,1.39,-5.57,2.32,.08,.36)
    }
    b(inox,x,.95,-5.07,2.31,.09,.872);b(grafite,x,.49,-5.12,2.29,.88,.68);
    for(const dx of [-.75,0,.75]){
     b(inox,x+dx,.51,-4.73,.729,.74,.035);b(cobalto,x+dx,.789,-4.692,.32,.042,.058)
    }
    if(j!==0&&j!==1)for(let k=0;k<4;k++)b(k===3?grafite:inox,x+.6,1.03+k*.072,-5.07,.58,.063,.4);
    if((j+i)%2===0){
     b(azulejo,x-.5,1.11,-5.1,.56,.22,.432);
     for(let k=0;k<7;k++)forma(lado,k%2?claro:tubo,x-.5+.15*Math.sin(k*1.72),1.232,-5.1+Math.cos(k*2.744)*.107,.084,.084,.084)
    }
   }
   soldar(lado)
  }
  const placa=flat(0xffffff,{map:texture(1024,420,(c,w,h)=>{
   c.fillStyle='#0b3445';c.fillRect(0,0,w,h);c.fillStyle='#ffb566';c.fillRect(0,0,16,h);c.fillRect(0,0,w,10);
   c.textAlign='center';c.fillStyle='#85ebd7';c.font='800 54px Barlow';c.fillText('C O S T A   C L A R A',w/2,120);
   c.fillStyle='white';c.font='italic 900 103px Barlow';c.fillText('COZINHA ESCOLAR',w/2,282,944)
  })});
  mesh(plane,placa,0,2.59,-5.7,sala,false).scale.set(2.16,.889,1);
  for(const x of [-4,-2,0,2,4]){
   cx(teto,x,3.99,0,1.98,.105,12);
   for(const z of [-3,0,3]){
    cx(grafite,x,3.787,z,.512,.135,2.63);cx(sinal,x,3.71,z,.44,.022,2.5)
   }
  }
  for(const z of [-2.25,2.25]){
   cx(tubo,0,3.7,z,12,.09,.09);
   for(const x of [-4,-2,0,2,4])cx(inox,x,3.83,z,.04,.38,.16);
   if(z<0)for(const s of [-1,1]){
    cx(grafite,2.09*s,.001,0,.12,.004,3);
    for(let j=-8;j<=8;j++)cx(tubo,2.09*s,.005,.16*j,.115,.005,.075,0,.49,0)
   }
  }
  for(const x of [-1,1])cx(tubo,x*1.9,.002,0,.038,.004,2.89);
  soldar(rig);
  rig.traverse(o=>{if(o.isMesh)o.castShadow=false});
  shadow(sala,0,0,4.8,2.55,.01);
  realce=flat(0x50ffe3,{transparent:true,opacity:.25,depthWrite:false,blending:T.AdditiveBlending});
  faixa=mesh(plane,realce,0,0,.85,sala,false);faixa.scale.set(3.55,.026,1)
 }
 function usar(i,manter=false){
  if(!sala)montar();
  if(i!==maquina&&modelo)modelo.root.visible=false;
  modelo=grupos[i]||(grupos[i]=equipamentoMerenda(sala,i));
  modelo.root.visible=true;
  if(!manter||maquina!==i){tempo=0;az=.2;alt=.13;foco.copy(centro);volume=1;reset()}
  maquina=i;arrasto=null;anterior=performance.now();
  const campo=$('emGirar');
  campo.onpointerdown=e=>{
   if(e.button!==0)return;
   arrasto={x:e.clientX,y:e.clientY,a:alvo,b:altura,id:e.pointerId};campo.setPointerCapture(e.pointerId)
  };
  campo.onpointermove=e=>{
   if(!arrasto||e.pointerId!==arrasto.id)return;
   alvo=arrasto.a-(e.clientX-arrasto.x)*.008;altura=clamp(arrasto.b+(e.clientY-arrasto.y)*.006,-.096,.89);
  };
  campo.onpointercancel=campo.onpointerup=campo.onlostpointercapture=()=>arrasto=null;
  campo.onwheel=e=>{e.preventDefault();zoom(e.deltaY>0?-.16:.16)};
  campo.onkeydown=e=>{
   if(!['ArrowRight','ArrowLeft','ArrowDown','ArrowUp','0','+','-'].includes(e.key))return;
   e.preventDefault();
   if(e.key==='0')reset();else if(e.key==='+'||e.key==='-')zoom(e.key==='+'?.18:-.18);
   else{alvo+=e.key==='ArrowLeft'?.13:e.key==='ArrowRight'?-.13:0;altura=clamp(altura+(e.key==='ArrowDown'?-.11:e.key==='ArrowUp'?.11:0),-.096,.89)}
  };
 }
 function zoom(delta){vao=clamp(vao+delta,.84,2.35)}
 function reset(){fim.copy(centro);vao=1;alvo=.128;altura=.132;alvoAtivo=-1}
 function parar(){arrasto=null;maquina=-1;if(modelo)modelo.root.visible=false}
 function ler(k){
  tempoAtivo=tempo;alvoAtivo=k;
  fim.copy(centro).lerp(modelo.pontos[k],.73);vao=1.64;alvo=.08;altura=.112;
 }
 function quadro(now,ok){
  if(maquina<0||!$('emGirar')||!panel.open)return false;
  const dt=clamp((now-anterior)/1000,0,.08);anterior=now;tempo+=dt;
  if(alvoAtivo!==-1&&tempo-tempoAtivo>1.24&&!arrasto)reset();
  const a=reducao.matches?1:1-Math.exp(-dt*8.3);
  az=mix(az,alvo,a);alt=mix(alt,altura,a);volume=mix(volume,vao,a);foco.lerp(fim,a);
  const r=$('emGirar').getBoundingClientRect(),w=Math.max(1,r.width),h=Math.max(1,r.height);
  // Afastar o observador até a parede atrás dele obstruiria a lente.
  // Em visores estreitos ampliamos o campo, mantendo o olho dentro da cozinha.
  const optico=5*Math.max(1,1.36*h/w)/volume;
  const d=Math.min(4.36,5/volume,alt>.01?(3.5-foco.y)/Math.sin(alt):5);
  cam.clearViewOffset();cam.aspect=w/h;
  cam.fov=360/PI*Math.atan(Math.tan(17*PI/180)*optico/d);
  cam.position.copy(foco).add(vet.set(d*Math.cos(alt)*Math.sin(az),d*Math.sin(alt),d*Math.cos(alt)*Math.cos(az)));
  cam.lookAt(foco);cam.updateProjectionMatrix();cam.updateMatrixWorld();
  // A projeção dos marcadores usa a área livre ao lado da ficha de campo.
  const x0=r.left,y0=r.top;
  for(let j=0;j<3;j++){
   const b=$('emP'+j);if(!b)continue;
   vet.copy(modelo.pontos[j]).project(cam);
   b.style.left=clamp((vet.x+1)*w/2,24,w-24)+'px';b.style.top=clamp((1-vet.y)*h/2,24,h-58)+'px';
   b.style.visibility=Math.abs(vet.x)>1.02||Math.abs(vet.y)>1.02||Math.abs(az%(2*PI))>1.42&&Math.cos(az)<.15?'hidden':'visible'
  }
  const p=tempo-tempoAtivo;
  faixa.visible=alvoAtivo>=0&&p<.89&&!reducao.matches;
  if(faixa.visible){faixa.position.y=2.32-p*2.6;realce.opacity=.48*Math.sin(PI*p/.89)}
  modelo.animar(reducao.matches?0:tempo,alvoAtivo,ok);
  const tone=renderer.toneMapping,ev=renderer.toneMappingExposure;
  renderer.toneMapping=T.ACESFilmicToneMapping;renderer.toneMappingExposure=1.05;
  renderer.setViewport(x0,innerHeight-y0-h,w,h);
  try{renderer.render(sala,cam)}finally{
   renderer.setViewport(0,0,innerWidth,innerHeight);renderer.toneMapping=tone;renderer.toneMappingExposure=ev
  }
  return true
 }
 return {usar,parar,reset,ler,zoom,quadro,cores,ambiente}
})();
