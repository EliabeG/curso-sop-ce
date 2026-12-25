'use strict';
// Pavilhão das Águas, cenário interno da manutenção. O reflexo tem janelas,
// luminárias e faixas de luz próprias, sem carregar texturas externas.
const galpao38=(()=>{
 function criar(){
  const s=new T.Scene(),cam=new T.PerspectiveCamera(38,1,.03,80),mira=V(),aux=V();
  let st=3823;
  const rng=()=>((st=Math.imul(st,1664525)+1013904223>>>0)/4294967296);
  const fora=(r,g,b)=>new T.Color().setRGB(r,g,b);
  s.background=new T.Color(0xccdae4);
  s.fog=new T.FogExp2(0x627a8d,.041);
  const w=256,h=128,pix=new Uint16Array(w*h*4);
  for(let y=0;y<h;y++)for(let x=0;x<w;x++){
   const v=y/h,p=4*(y*w+x),a=x/w;
   let c=v<.41?fora(.074,.08,.12):v<.71?fora(.19,.29,.38):fora(.07,.12,.19);
   if(v>.46&&v<.69&&a% .143<.102&&y%15!==0)c= a<.48?fora(2.4,3.7,5.8):fora(4.4,2.5,1.2);
   if(v>.715&&v<.78&&x%32<13)c=fora(6.5,6.9,7.5);
   if(v>.29&&v<.34&&a<.88)c=fora(.89,.56,.32);
   for(let i=0;i<4;i++)pix[p+i]=T.DataUtils.toHalfFloat([c.r,c.g,c.b,1][i])
  }
  const env=new T.DataTexture(pix,w,h,T.RGBAFormat,T.HalfFloatType);
  env.mapping=T.EquirectangularReflectionMapping;env.needsUpdate=true;s.environment=env;
  const luz=new T.DirectionalLight(0xffddad,2.4);
  luz.position.set(7,11,3);luz.castShadow=true;luz.shadow.mapSize.set(1024,1024);
  Object.assign(luz.shadow.camera,{left:-6,right:6,top:6,bottom:-6,near:.1,far:30});
  luz.shadow.normalBias=.009;luz.shadow.bias=-.0002;
  const fria=new T.DirectionalLight(0x92dcff,1.72);fria.position.set(-5,4,-3);
  s.add(new T.HemisphereLight(0xe4faff,0xcbb3a8,1.13),luz,fria);
  const caixas=[],tubos=[],luzes=[];
  const obj=new T.Object3D(),tinta=new T.Color();
  function bloco(x,y,z,dx,dy,dz,cor,ang=0,a=caixas){
   obj.position.set(x,y,z);obj.scale.set(dx,dy,dz);obj.rotation.set(0,0,ang);obj.updateMatrix();
   a.push([obj.matrix.clone(),cor])
  }
  function lote(v,geo,mat){
   const b=new T.InstancedMesh(geo,mat,v.length);
   v.forEach(([m,c],i)=>{b.setMatrixAt(i,m);b.setColorAt(i,tinta.set(c))});
   b.receiveShadow=true;s.add(b)
  }
  function mapa(w,h,dib){
   const cn=document.createElement('canvas');cn.width=w;cn.height=h;dib(cn.getContext('2d'),w,h);
   const t=new T.CanvasTexture(cn);t.colorSpace=T.SRGBColorSpace;t.anisotropy=4;return t
  }
  function plano(t,x,y,z,w,h,piso=false,sinLuz=false){
   const m=new T.Mesh(new T.PlaneGeometry(w,h),sinLuz?new T.MeshBasicMaterial({map:t,fog:false}):new T.MeshPhongMaterial({map:t,shininess:45,specular:0x303842}));
   if(piso)m.rotation.x=-PI*.5;
   m.position.set(x,y,z);m.receiveShadow=true;s.add(m);return m
  }
  const chao=mapa(1024,1024,(g,w,h)=>{
   g.fillStyle='#4f6570';g.fillRect(0,0,w,h);
   for(let i=0;i<68000;i++){
    g.fillStyle=rng()<.5?'#a4c9c927':'#0b18273b';g.fillRect(w*rng(),h*rng(),rng()*5+.3,rng()*3+.25)
   }
   for(let i=0;i<=w;i+=128){
    g.fillStyle='#33434f';g.fillRect(i,0,2,h);g.fillRect(0,i,w,2);
    g.fillStyle='#98adae';g.fillRect(i+2,0,1,h);g.fillRect(0,i+2,w,1)
   }
   g.strokeStyle='#ffd07a';g.lineWidth=6;g.strokeRect(243,387,538,250);
   for(let j of [374,642]){
    g.fillStyle='#0e2031';g.fillRect(247,j,530,10);
    for(let x=248;x<772;x+=15){g.fillStyle='#ffad35';g.beginPath();g.moveTo(x,j);g.lineTo(x+6,j);g.lineTo(x+12,j+10);g.lineTo(x+6,j+10);g.fill()}
   }
   const grad=g.createRadialGradient(510,510,20,510,510,248);
   grad.addColorStop(0,'#031422d9');grad.addColorStop(1,'#02142700');
   g.translate(0,270);g.scale(1,.47);g.fillStyle=grad;g.fillRect(0,0,1024,1024)
  });
  plano(chao,0,-2.05,0,19,19,true);
  const orla=mapa(1536,512,(g,w,h)=>{
   const grad=g.createLinearGradient(0,0,0,h);
   grad.addColorStop(0,'#5e8ca1');grad.addColorStop(.57,'#ffe2b5');grad.addColorStop(.78,'#ffaf6d');grad.addColorStop(1,'#fcba8a');
   g.fillStyle=grad;g.fillRect(0,0,w,h);
   g.fillStyle='#fffac6';g.beginPath();g.arc(1095,289,51,0,TAU);g.fill();
   for(let j=0;j<3;j++)for(let x=0;x<w;x+=14+rng()*35){
    let hh=45+j*53+rng()*165,b=14+rng()*44;
    if(x>935&&x<1210)hh*=.34;
    g.fillStyle=['#cd9990','#a47678','#605f72'][j];g.fillRect(x,h-hh,b,hh);
    g.fillStyle=['#eeb494','#e7ab84','#8f7279'][j];g.fillRect(x,h-hh,b*.24,hh);
    for(let y=h-hh+3;y<h;y+=11){g.fillStyle=rng()<.19?'#fff4ca':'#ffffff45';g.fillRect(x+3,y,b-7,3)}
   }
  });
  plano(orla,0,2.4,-12,37,10,false,true);
  for(let z=-8;z<8;z+=4){
   bloco(0,5.9,z,18,.46,.32,0x2e4351);bloco(0,5.67,z,18,.08,.5,0x607986);
   for(let x of [-7.8,7.8]){
    bloco(x,1.95,z,.38,8.1,.4,0x314958);
    bloco(x,4,z,4.5,.18,.24,0x293747,x>0?-.89:.89)
   }
   for(let x of [-4.1,0,4.1]){
    bloco(x,4.35,z,2.94,.13,.4,0x15232b);
    bloco(x,4.28,z,2.76,.1,.32,0xfff6db,0,luzes);
    for(let i of [-1,1])bloco(x+i,5.11,z,.018,1.58,.02,0x172638)
   }
  }
  for(let h of [-1,1,3.18,5.18])bloco(0,h,-7.3,24,.14,.2,0x344355);
  for(let x=-11;x<12;x+=1.22){
   bloco(x,2.25,-7.38,.105,8.6,.12,0x344652);
   for(let j=0;j<4;j++)bloco(x,1.65+j*.41,-7.36,.018,.08,.07,0x899baa)
  }
  bloqueEntorno();
  function bloqueEntorno(){
   bloco(0,-1.18,-6.55,18,2,.78,0x284454);
   bloco(0,6.24,0,20,.24,20,0x20323b);
   for(let p of [-1,1]){
    bloco(8.25*p,1.6,0,.28,9.6,22,0x597280);
    for(let i=0;i<4;i++){
     const x=(4.8+i*.53)*p;
     bloco(x,1.92,-4,.22,8,.22,[0x286c84,0xe68032,0x667488,0x365579][i],0,tubos);
     for(let y=-1.7;y<6;y+=1.7)bloco(x,y,-4,.253,.092,.253,0x8895a2,0,tubos)
    }
    for(let i=0;i<3;i++){
     bloco(p*5.29,-.84,-1-i*1.4,1.7,2.38,1.25,0x30475a);
     for(let j=0;j<8;j++)bloco(p*5.29,-.46-j*.058,-.365-i*1.4,1.38,.023,.03,0x192432);
     for(let j=0;j<4;j++)bloco(p*5.29-.48+j*.21,.07,-.354-i*1.4,.079,.079,.064,j?0x6ffee4:0xffb754,0,luzes)
    }
   }
   for(let i=-4;i<=4;i++)bloco(i*1.62,-.18,-4.9,.047,1.65,.047,0xe3a54c);
   for(let i=0;i<2;i++)bloco(0,.11+i*.55,-4.9,15,.049,.053,0xeb9b3d);
   for(let i=0;i<3;i++){
    bloco(0,3.45+i*.36,-5, .14,16,.14,[0x264863,0x096674,0xed8046][i],PI/2,tubos);
    for(let j=-4;j<=4;j++)bloco(j*1.67,3.45+i*.36,-5,.17,.1,.17,0x9298a1,PI/2,tubos)
   }
  }
  const placa=mapa(1024,192,g=>{
   g.fillStyle='#0c2a44';g.fillRect(0,0,1024,192);g.fillStyle='#ffa957';g.fillRect(0,0,15,192);
   g.font='800 103px Barlow, sans-serif';g.fillText('08',40,130);
   g.font='800 65px Barlow, sans-serif';g.fillStyle='#f5faff';g.fillText('PAVILHÃO DAS ÁGUAS',216,105);
   g.font='700 27px Barlow, sans-serif';g.fillStyle='#7efae5';g.fillText('C O S T A    C L A R A     /     M A N U T E N Ç Ã O',217,151)
  });
  plano(placa,0,2.73,-4.9,5.9,1.1,false,true);
  lote(caixas,cube,new T.MeshPhongMaterial({shininess:36}));lote(tubos,new T.CylinderGeometry(1,1,1,24),new T.MeshPhongMaterial({shininess:44}));
  lote(luzes,cube,new T.MeshBasicMaterial());
  const troca=trocador38.criar(),arma=lanca38.criar();
  s.add(troca.raiz,arma.raiz);
  const desenho=()=>{
   const antes=renderer.autoClear;renderer.autoClear=true;
   try{renderer.setRenderTarget(null);renderer.render(s,cam)}finally{renderer.autoClear=antes}
  };
  return {s,cam,mira,arma,troca,desenho,
   ponto(x,y){
    aux.set(x,y,.72).project(cam);
    return [(aux.x+1)*innerWidth*.5,(1-aux.y)*innerHeight*.5]
   },
   ler(x,y){
    aux.set(2*x/innerWidth-1,1-2*y/innerHeight,.2).unproject(cam).sub(cam.position);
    return aux.multiplyScalar((.72-cam.position.z)/aux.z).add(cam.position)
   }}
 }
 return {criar}
})();
