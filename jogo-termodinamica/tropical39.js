'use strict';
// Sorveteria Neve Tropical. Escala cênica ampliada, refletor próprio para a bancada.
const tropical39=(()=>{
 function criar(){
  const s=new T.Scene(),cam=new T.PerspectiveCamera(38,1,.025,32),C=T.Color;
  const t=new T.Object3D(),c=new C(),a=[],b=[],m=[],brilho=[];
  let seed=93381;
  const r=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
  const inox=new T.MeshStandardMaterial({color:0xffffff,roughness:.245,metalness:.78});
  const esmalte=new T.MeshStandardMaterial({color:0xffffff,roughness:.37,metalness:.18});
  const lua=new T.MeshBasicMaterial({color:0xffffff});
  function matriz(lista,x,y,z,w,h,d,tinta,ang=0){
   t.position.set(x,y,z);t.rotation.set(0,0,ang);t.scale.set(w,h,d);t.updateMatrix();lista.push([t.matrix.clone(),tinta])
  }
  function caixa(x,y,z,w,h,d,cor,ang=0,l=a){matriz(l,x,y,z,w,h,d,cor,ang)}
  function lata(x,y,z,raio,h,cor,ang=0){matriz(b,x,y,z,raio,h,raio,cor,ang)}
  function lote(lista,geo,mat){
   const malha=new T.InstancedMesh(geo,mat,lista.length);
   lista.forEach(([q,v],i)=>{malha.setMatrixAt(i,q);malha.setColorAt(i,c.set(v))});
   malha.receiveShadow=true;s.add(malha)
  }
  function tex(w,h,draw){
   const el=document.createElement('canvas');el.width=w;el.height=h;
   draw(el.getContext('2d'),w,h);const map=new T.CanvasTexture(el);
   map.colorSpace=T.SRGBColorSpace;map.anisotropy=4;return map
  }
  function placa(mapa,x,y,z,w,h,piso=false,opaca=false){
   const mat=opaca?new T.MeshBasicMaterial({map:mapa}):new T.MeshPhongMaterial({map:mapa,shininess:46,specular:0x424242});
   const q=new T.Mesh(new T.PlaneGeometry(w,h),mat);q.receiveShadow=true;
   if(piso)q.rotation.x=-PI/2;q.position.set(x,y,z);s.add(q);return q
  }
  function sombra(x,z,w,d){
   const mat=new T.MeshBasicMaterial({map:penumbra,transparent:true,depthWrite:false,opacity:.86});
   const q=new T.Mesh(new T.PlaneGeometry(w,d),mat);
   q.position.set(x,.302,z);q.rotation.x=-PI/2;s.add(q)
  }
  const penumbra=tex(128,128,k=>{
   const g=k.createRadialGradient(64,64,1,64,64,63);
   g.addColorStop(0,'#31122cec');g.addColorStop(.4,'#21082185');g.addColorStop(1,'#34112900');
   k.fillStyle=g;k.fillRect(0,0,128,128)
  });
  const w=192,h=96,data=new Uint16Array(w*h*4);
  for(let y=0;y<h;y++)for(let x=0;x<w;x++){
   const v=y/h;let rgb=v<.45?[.28,.14,.17]:v<.64?[.24,.55,.67]:[.35,.16,.12];
   if(v>.47&&v<.69&&x%34<21)rgb=x<96?[3,4.1,5.6]:[5.2,3.2,1.9];
   if(v>.74&&v<.82&&x%48<36)rgb=[7.2,6.1,5.1];
   if(v>.23&&v<.27)rgb=[.94,.7,.36];
   for(let i=0;i<4;i++)data[(y*w+x)*4+i]=T.DataUtils.toHalfFloat(i===3?1:rgb[i])
  }
  const env=new T.DataTexture(data,w,h,T.RGBAFormat,T.HalfFloatType);
  env.mapping=T.EquirectangularReflectionMapping;env.needsUpdate=true;s.environment=env;
  s.environmentIntensity=.53;s.background=new C(0xd3e3db);s.fog=new T.FogExp2(0xffe0cc,.035);
  const luz=new T.DirectionalLight(0xffebce,1.74);luz.position.set(3.3,6.2,4.3);
  luz.castShadow=true;luz.shadow.mapSize.set(1024,1024);luz.shadow.bias=-.0002;luz.shadow.normalBias=.002;
  Object.assign(luz.shadow.camera,{left:-2.4,right:1.8,top:2.7,bottom:-1.5,near:.3,far:15});
  const contra=new T.DirectionalLight(0x83f4ff,1.5);contra.position.set(-2,2,-3.5);
  const quente=new T.DirectionalLight(0xffaf7f,.86);quente.position.set(3,1,-1);
  s.add(luz,contra,quente,new T.HemisphereLight(0xfffcfb,0xffbbab,1.04));
  const marmore=tex(1024,512,(k,W,H)=>{
   k.fillStyle='#edd7c5';k.fillRect(0,0,W,H);
   for(let i=0;i<32000;i++){
    k.fillStyle=['#ca674e49','#fff7dfab','#2f627766','#a64e3538','#efb84fa0'][i%5];
    const x=r()*W,y=r()*H,u=r()**6*3.2+1;
    k.beginPath();k.moveTo(x,y);k.lineTo(x-u,y+u);k.lineTo(x+u,y+u*.6);k.closePath();k.fill()
   }
  });
  marmore.wrapS=T.RepeatWrapping;marmore.repeat.x=3;
  placa(marmore,0,.30,-.72,10,2.92,true);
  caixa(0,-.42,-.72,10,1.43,2.93,0x22666f);
  caixa(0,.247,.756,10,.108,.028,0xd7954c,0,m);
  for(let j=-55;j<=55;j++)caixa(j*.09,-.32,.755,.066,.995,.024,0x207379);
  const azulejo=tex(768,768,(k,W,H)=>{
   k.fillStyle='#ccc7bc';k.fillRect(0,0,W,H);
   for(let j=0;j<16;j++)for(let i=0;i<8;i++){
    const x=i*96,y=j*48,g=k.createLinearGradient(x,y,x,y+47);
    g.addColorStop(0,'#7fccc6');g.addColorStop(.09,'#2a8686');g.addColorStop(.72,'#177178');g.addColorStop(1,'#175760');
    k.fillStyle=g;k.beginPath();k.roundRect(x,y,94.8,46.7,4);k.fill();
    k.fillStyle='rgba(3,27,56,'+r()*.33+')';k.fillRect(x,y,94,46)
   }
  });
  azulejo.wrapS=azulejo.wrapT=T.RepeatWrapping;azulejo.repeat.set(6,2);
  placa(azulejo,0,1.37,-3.32,16,5.33);
  for(let i=0;i<48;i++){
   const x=(i-23.5)*.34;
   caixa(x,3.45,-3.1,.342,1.15,.65,i%2?0xff8e85:0xffedc7);
   caixa(x,2.895,-2.77,.341,.073,.05,0xffdea6,0,brilho)
  }
  for(const y of [.69,1.72]){
   caixa(0,y,-2.87,12,.063,.46,0x854839);
   caixa(0,y-.018,-2.627,12,.018,.022,0xffe099,0,brilho);
   for(let j=0;j<35;j++){
    const x=(j-17)*.284;
    if(Math.abs(x+.4)<1.19&&y>1)continue;
    const dh=.17+r()*.29,tone=[0xf26677,0xffb32f,0x73ccc9,0xffd3db,0x582e21][Math.floor(r()*5)];
    lata(x,y+.032+dh/2,-2.89,.106,dh,tone);lata(x,y+.05+dh,-2.89,.11,.045,0xffbd77);
    lata(x,y+.015+dh*.58,-2.89,.107,.118,0xffe9c4);
    lata(x,y+.015+dh*.58,-2.89,.109,.033,tone)
   }
  }
  for(let i=-10;i<=10;i++){
   if(Math.abs(i)<=1)continue;
   const x=i*.74;
   lata(x,2.88,-1.71,.009,1.18,0x312139);
   lata(x,2.33,-1.71,.14,.073,0xba5940);
   lata(x,2.273,-1.71,.115,.063,0xffe8a1)
  }
  // Frente em esmalte, guias de latão e bandeja de gotejamento.
  const marca=tex(1024,256,(k,W,H)=>{
   k.fillStyle='#601b3e';k.fillRect(0,0,W,H);
   k.strokeStyle='#ffda95';k.lineWidth=7;k.beginPath();k.roundRect(10,10,W-20,H-20,52);k.stroke();
   k.fillStyle='#ffdb94';k.textAlign='center';k.font='800 32px Barlow';k.letterSpacing='10px';
   k.fillText('C O S T A    C L A R A',W/2,65);k.letterSpacing='-3px';
   k.shadowColor='#ff3974';k.shadowBlur=18;k.fillStyle='#fffbdd';k.font='italic 800 156px Barlow';k.fillText('Neve Tropical',W/2,196,930)
  });
  for(const i of [-1,1])placa(marca,i*3.31,2.36,-2.58,2.48,.62,false,true);
  caixa(0,1.35,-.645,1.04,2.1,.43,0x76243e);
  for(const sinal of [-1,1]){
   caixa(sinal*.485,1.35,-.39,.09,2.07,.085,0xdc5952);
   caixa(sinal*.414,1.35,-.41,.022,2.07,.048,0xd7a75f,0,m)
  }
  const fundo=tex(512,768,(k,W,H)=>{
   const g=k.createLinearGradient(0,0,W,H);
   for(const [i,v] of ['#d2c5ab','#283951','#1b3046','#263d4a','#642946'].entries())g.addColorStop(i*.25,v);
   k.fillStyle=g;k.fillRect(0,0,W,H);
   k.fillStyle='#13283f';for(let y=8;y<H;y+=12)k.fillRect(0,y,W,1.8)
  });
  placa(fundo,0,1.25,-.415,.84,1.89);
  caixa(0,2.27,-.15,1.075,.38,1.12,0x9a3049);
  caixa(0,2.12,-.14,1.09,.047,1.155,0xe1b378,0,m);
  caixa(0,2.447,-.14,1.08,.038,1.134,0x550e36);
  caixa(0,2.075,.3,.86,.019,.08,0xfff1c7,0,brilho);
  placa(marca,0,2.284,.413,1.019,.253,false,true);
  for(let j=0;j<15;j++)caixa(-.345+.049*j,.3105,-.004,.032,.014,.693,0x839ba6,0,m);
  sombra(0,.037,.78,.58);sombra(-.84,0,.94,.68);
  for(let j=0;j<6;j++){
   const n=Math.floor(j/2),xx=.88+n*.47,zz=-.54+(j%2)*.46;
   const cor=[0xffbc3f,0xf2587d,0x873b29][n],hh=.38+.05*(j%2);
   lata(xx,.30+hh/2,zz,.191,hh,cor);lata(xx,.30+hh*.65,zz,.193,.125,0xffebc8);
   lata(xx,.31+hh,zz,.20,.05,0x613e44);lata(xx,.34+hh,zz,.19,.013,0xf6be64);
   sombra(xx,zz,.72,.58)
  }
  for(let j=0;j<3;j++){
   const xx=-1.43-j*.29;
   for(let i=0;i<7;i++){
    lata(xx,.45+i*.062,-.23,.12,.181,j%2?0x19a9ab:0xc93657);
    lata(xx,.54+i*.062,-.23,.13,.024,0xffe3c8)
   }
   sombra(xx,-.23,.65,.53)
  }
  const cubo=new T.BoxGeometry(),cil=new T.CylinderGeometry(1,1,1,22);
  lote(a,cubo,esmalte);lote(b,cil,esmalte);lote(m,cubo,inox);lote(brilho,cubo,lua);
  const cone=casquinha39.criar(),visor=visor39.criar();visor.raiz.position.x=-.84;
  s.add(cone.raiz,visor.raiz);
  const fruta=new T.Group();
  function parte(geo,cor){
   const item=new T.Mesh(geo,new T.MeshStandardMaterial({color:cor,roughness:.25,metalness:.11}));
   item.castShadow=true;fruta.add(item);return item
  }
  const bola=parte(new T.SphereGeometry(.077,32,20),0xc40825);
  bola.scale.set(1,.92,1);
  parte(new T.TubeGeometry(new T.CatmullRomCurve3([V(0,.042,0),V(.02,.102,0),V(.058,.145,.008),V(.091,.15,.002)]),12,.0055,6,false),0x455527);
  const folha=parte(new T.SphereGeometry(1,16,10),0x48932e);folha.scale.set(.053,.021,.007);folha.position.set(.002,.125,.008);folha.rotation.z=-.45;
  const alvo=new T.Mesh(new T.TorusGeometry(.118,.008,8,52),new T.MeshBasicMaterial({color:0x62ffdc,transparent:true,opacity:.85}));
  alvo.rotation.x=Math.PI/2;alvo.scale.y=.96;s.add(fruta,alvo);
  const foco=V(),base=V();
  function desenhar(rt){
   const {tempo,dt,modo,d,jogo,tempoTela,baixa,ch,offset,pausa,visual,preview}=rt;
   const n=preview?4.75:d.n+d.giro,z=mistura39.x(d.c,n);
   cone.atualizar(tempo,n,d.i,!!d.giro);
   const bonus=ch&&ch.ativo;
   cone.torneira.visible=!preview&&!bonus;
   visor.atualizar(tempo,z,!!d.giro);
   fruta.visible=!!(preview||bonus&&!ch.pulada);
   base.copy(cone.ponta);base.x*=.75;base.z*=.75;base.y+=.026;
   if(fruta.visible){
    fruta.position.copy(base);
    if(!preview){fruta.position.x+=ch.dx;fruta.position.y+=ch.dy;fruta.rotation.z=ch.ang}
    else fruta.rotation.z=-.14
   }
   alvo.visible=!!(bonus&&ch.livre&&jogo);alvo.position.copy(base);alvo.position.y-=.014;
   alvo.material.color.set(Math.abs(ch?.dx||0)<=.108?0x70ffdc:0xffbc72);
   const {px,py,largura,altura}=offset;
   const w=innerWidth,h=innerHeight,aspect=largura/altura;
   const noAlvo=!!(bonus&&jogo);
   const focoX=noAlvo?-.045:jogo?-.31:-.32;
   const alturaM=noAlvo?Math.max(1.49,1.21/aspect):Math.max(jogo?2.27:2.55,1.98/aspect);
   const el=noAlvo?1.52:1.34;
   const teta=noAlvo?0:jogo?-.065: .205+(baixa?0:Math.sin(tempo*.48)*.074);
   const dist=noAlvo?2.5:3.87;
   const alvoP=V(focoX+dist*Math.sin(teta),el+(noAlvo?.49:.432),dist*Math.cos(teta));
   const a=baixa||!visual||!jogo?1:1-Math.exp(-dt*9.5);
   const vfov=2*Math.atan(alturaM*h/altura/(2*dist))*180/PI;
   cam.position.lerp(alvoP,a);foco.lerp(V(focoX,el,0),a);cam.lookAt(foco);cam.fov=mix(cam.fov,vfov,a);
   const ant=cam.view;
   cam.setViewOffset(w,h,mix(ant?.offsetX||0,w/2-px,a),mix(ant?.offsetY||0,h/2-py,a),w,h);
   cam.updateMatrixWorld(true);
   const antes=renderer.autoClear;renderer.autoClear=true;
   try{renderer.setRenderTarget(null);renderer.render(s,cam)}finally{renderer.autoClear=antes}
  }
  return {cone,cam,s,visor,fruta,alvo,desenhar}
 }
 return {criar}
})();
