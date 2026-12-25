'use strict';
// Estúdio das vistorias. Um único contexto de WebGL para todos os postos.
// O relógio desta cena é independente da condução e dos balanços de energia.
const salaE1=(()=>{
 let gl,sala,ambiente,mesa,cam,luz,aparato,partes,raiz,ultimo=-1,posto=-1,quadroAnterior=0;
 let acao=null,gesto=null,pausa=false,desenhar=true,tempo=0,subida=0,teste=0,regulado=false,alvo=-1;
 let az=.38,alt=.245,zoom=1,azDesej=az,altDesej=alt,zDesej=1;
 const mirar=V(0,1.16,0),foco=mirar.clone(),centro=mirar.clone();
 const reduzir=matchMedia('(prefers-reduced-motion: reduce)');
 let cor,linha,contato,rotulo;
 function liberar(obj){
  if(!obj)return;
  const lista=new Set();
  obj.traverse(m=>{
   if(m.geometry)lista.add(m.geometry);
   if(m.material)for(const mat of [m.material].flat()){
    lista.add(mat);
    for(const tex of Object.values(mat))if(tex?.isTexture&&tex!==ambiente?.texture)lista.add(tex);
   }
  });
  obj.removeFromParent();lista.forEach(o=>o.dispose());
 }
 function material(tom,metalness=0,roughness=.6){return new T.MeshStandardMaterial({color:tom,roughness,metalness})}
 function puro(tom,energia=1){return new T.MeshBasicMaterial({color:new T.Color(tom).multiplyScalar(energia)})}
 function malha(g,m,x,y,z,parent){
  const obj=new T.Mesh(g,m);
  obj.position.set(x,y,z);parent.add(obj);return obj;
 }
 function bloco(host,x,y,z,w,h,d,m){return malha(new T.BoxGeometry(w,h,d),m,x,y,z,host)}
 function softboxes(){
  const e=new T.Scene();e.background=new T.Color(0x343d52);
  const card=(x,y,z,w,h,d,int,c=0xffffff)=>bloco(e,x,y,z,w,h,d,puro(c,int));
  card(0,5,0,16,.05,14,.38,0xaac8d7);
  card(-1,4.4,-2,6,.1,1.65,5);
  card(-1,4.45,1.65,6,.1,.44,4);
  card(-5,1.3,1,.08,3.8,4.5,3.8,0xd6eeff);
  for(let j=0;j<4;j++)card(-4+j*1.98,1,-5,1.68,4,.05,1.68,0x91ceff);
  card(5,1.3,.5,.06,4,1.24,5,0xffddae);
  card(5,1.3,-1.1,.06,4,.38,2.4);
  card(0,-3.8,0,10,.1,10,.26,0xbaa99e);
  card(-2,0,5,2.4,3.76,.1,.67);
  card(3,1,5,.42,2.8,.1,4);
  const pm=new T.PMREMGenerator(gl);
  const env=pm.fromScene(e,.028,.08,20);
  pm.dispose();liberar(e);return env;
 }
 function textura(l,h,fn){
  const el=document.createElement('canvas');el.width=l;el.height=h;fn(el.getContext('2d'),l,h);
  const tex=new T.CanvasTexture(el);tex.colorSpace=T.SRGBColorSpace;tex.anisotropy=Math.min(gl.capabilities.getMaxAnisotropy(),4);return tex
 }
 function preparar(){
  gl=new T.WebGLRenderer({antialias:true,alpha:false,powerPreference:'high-performance'});
  gl.setSize(2,2,false);gl.setPixelRatio(1);gl.toneMapping=T.ACESFilmicToneMapping;gl.toneMappingExposure=1.08;
  gl.shadowMap.enabled=true;gl.shadowMap.type=T.PCFSoftShadowMap;
  gl.domElement.id='ofVidro';gl.domElement.setAttribute('aria-hidden','true');
  gl.domElement.addEventListener('webglcontextlost',e=>{e.preventDefault();if($('ofCena'))$('ofCena').classList.add('semGL')});
  gl.domElement.addEventListener('webglcontextrestored',()=>{ambiente?.dispose();ambiente=softboxes();sala.environment=ambiente.texture;desenhar=true;$('ofCena')?.classList.remove('semGL')});
  sala=new T.Scene();sala.background=new T.Color(0x142936);sala.fog=new T.FogExp2(0x223750,.028);
  ambiente=softboxes();sala.environment=ambiente.texture;
  cam=new T.PerspectiveCamera(30,1,.045,55);
  const sol=new T.DirectionalLight(0xffeed9,2.24);
  sol.position.set(-3.7,5.85,3.1);sol.castShadow=true;sol.target.position.y=1;
  sol.shadow.mapSize.set(1024,1024);sol.shadow.normalBias=.009;sol.shadow.bias=-.00022;
  Object.assign(sol.shadow.camera,{left:-3.2,right:3.2,top:3.2,bottom:-3.2,near:.4,far:16});
  sol.shadow.camera.updateProjectionMatrix();
  const luzAtras=new T.DirectionalLight(0x9addff,1.92);luzAtras.position.set(2,4,-4);
  luz=new T.PointLight(0x55daff,6,6);luz.position.set(2.28,1.7,-1.44);
  sala.add(sol,sol.target,luz,luzAtras,new T.HemisphereLight(0xeeffff,0xbaa18a,1.01));
  const ferro=material(0x273847,.64,.39),metal=material(0x65717c,.87,.35),branco=puro(0xdbf4ff,3.2),preto=material(0x0d1a22,.1,.65);
  cor=material(0x8eadcd,.18,.63);linha=puro(0x62d5ff,1.8);
  mesa=new T.Group();sala.add(mesa);
  const topo=material(0xffffff,.23,.38);
  topo.map=textura(768,512,(c,w,h)=>{
   const gr=c.createLinearGradient(0,0,w,h);gr.addColorStop(0,'#85919a');gr.addColorStop(.45,'#556673');gr.addColorStop(1,'#343e48');c.fillStyle=gr;c.fillRect(0,0,w,h);
   let x=917;const r=()=>((x=Math.imul(1103515245,x)+12345>>>0)>>>8)/16777216;
   for(let k=0;k<7400;k++){
    c.fillStyle=r()>.5?'#0c11150d':'#f3e3cb12';c.fillRect(r()*w,r()*h,r()*62,.6);
   }
   c.strokeStyle='#d9ebf324';c.lineWidth=1;
   for(let j=0;j<w;j+=32){c.beginPath();c.moveTo(j,0);c.lineTo(j,h);c.stroke()}
   for(let j=0;j<h;j+=32){c.beginPath();c.moveTo(0,j);c.lineTo(w,j);c.stroke()}
   c.strokeStyle='#a4b7bd66';c.lineWidth=2;
   c.strokeRect(13,13,w-26,h-26);
   for(let j=0;j<90;j++){c.fillStyle='#f5f9ff8a';c.fillRect(31+j*7.88,h-27,1.2,j%5?6:11)}
  });
  const tampo=bloco(mesa,0,-.049,0,5.4,.098,3.55,topo);tampo.receiveShadow=true;
  bloco(mesa,0,-.133,0,5.33,.08,3.5,metal);
  bloco(mesa,0,-.21,0,5.2,.16,3.42,ferro);
  for(const s of [-1,1]){
   bloco(mesa,0,-.165,1.744*s,4.88,.018,.014,linha);
   for(const p of [-1,1])bloco(mesa,2.36*p,-.86,1.35*s,.25,1.4,.25,ferro);
  }
  const sombra=new T.MeshBasicMaterial({map:textura(128,128,(c,w,h)=>{
   const g=c.createRadialGradient(64,64,22,64,64,64);g.addColorStop(0,'#030d19');g.addColorStop(.7,'#030d1960');g.addColorStop(1,'#030d1900');c.fillStyle=g;c.fillRect(0,0,w,h)
  }),transparent:true,depthWrite:false,opacity:.76});
  contato=malha(new T.PlaneGeometry(4,2.48),sombra,.05,.002,-.01,mesa);contato.rotation.x=-PI/2;
  // Fundo tridimensional com módulos de janela, painéis, bancadas e luzes.
  bloco(sala,0,-1.6,0,38,.2,38,preto);
  bloco(sala,0,6.1,0,33,.16,33,preto);
  const paineis=new T.Group();sala.add(paineis);
  const gleam=new T.MeshBasicMaterial({map:textura(256,256,(c,w,h)=>{
   const g=c.createLinearGradient(0,0,0,h);g.addColorStop(0,'#143b5a');g.addColorStop(.72,'#c7e6e2');g.addColorStop(1,'#f5d9ab');c.fillStyle=g;c.fillRect(0,0,w,h);
   for(let j=0;j<14;j++){c.fillStyle='#103f564f';c.fillRect(0,12+j*14,w,3)}
  })});
  for(let i=0;i<4;i++){
   const lado=new T.Group();lado.rotation.y=PI*i/2;paineis.add(lado);
   bloco(lado,0,1.5,-11.5,24,9,.12,preto);
   for(let j=-3;j<=3;j++){
    const x=3.2*j;
    bloco(lado,x,2.3,-11.2,3.1,5.8,.18,ferro);
    if(j===-2||j===1||j===2){
     bloco(lado,x,2.9,-11,2.9,3.75,.12,gleam);
     bloco(lado,x,2.9,-10.87,.054,3.77,.12,metal);
     bloco(lado,x,2.9,-10.87,2.91,.055,.12,ferro);
    }else{
     bloco(lado,x,2.96,-11,2.9,3.72,.12,cor);
     for(let l=0;l<7;l++)bloco(lado,x-1.25+.4*l,2.98,-10.87,.042,3.72,.1,ferro);
    }
    bloco(lado,x,4.94,-10.72,2.37,.06,.18,branco);
    bloco(lado,x,-.54,-10,3.13,1.9,1.64,ferro);
    bloco(lado,x,.45,-10,3.15,.08,1.68,metal);
    bloco(lado,x,-.14,-9.136,1,.087,.05,metal);
    if((i+j)%2===0){
     bloco(lado,x,.81,-10,1.83,.66,1.13,preto);
     bloco(lado,x,.82,-9.42,1.1,.028,.03,linha);
    }
   }
   bloco(lado,0,.78,-10.84,22,.056,.05,linha);
   for(let j=-3;j<=3;j++)bloco(lado,3.2*j+1.6,1.96,-10.8,.096,7,.32,ferro);
  }
  for(let x=-8;x<=8;x+=4)for(let z=-6;z<7;z+=6)bloco(sala,x,5.67,z,2,.03,.42,branco);
  rotulo=malha(new T.PlaneGeometry(4.6,.75),new T.MeshBasicMaterial({transparent:true,depthWrite:false}),-1.7,2.1,-8.99,sala);
 }
 function construir(i,p){
  if(!gl)preparar();
  if(tanque){tanque.raiz.visible=false;rotulo.visible=true}
  if(gas32){gas32.raiz.visible=false;rotulo.visible=true}
  if(i===ultimo&&aparato)return;
  liberar(raiz);raiz=new T.Group();sala.add(raiz);
  const a=i<4?montarBalcao(i,raiz):montarIndustria(i,raiz);
  aparato=a;ultimo=i;partes=a.pontos;
  raiz.traverse(o=>{if(o.isMesh&&!o.material?.transparent&&o.material?.type!=='MeshBasicMaterial')o.castShadow=o.receiveShadow=true});
  const bounds=new T.Box3().setFromObject(raiz),dim=bounds.getSize(V());
  centro.set(0,clamp((bounds.min.y+bounds.max.y)*.5,.74,1.24),0);
  contato.scale.set(clamp(dim.x/3.45,.58,1.18),clamp(dim.z/1.74,.52,1.22),1);
  const tom=[0xff905a,0x8ed5ff,0xffb36d,0x69e0ff,0xff7861,0x69c9ed,0x60e2d3,0xf49e46,0xa3afff,0x84f0e8][i];
  cor.color.set(tom).multiplyScalar(.14);luz.color.set(tom);linha.color.set(tom).multiplyScalar(1.8);
  rotulo.material.map?.dispose();
  rotulo.material.map=textura(1024,164,(c,w,h)=>{
   c.fillStyle='#122433f2';c.fillRect(0,0,w,h);c.fillStyle='#'+tom.toString(16);c.fillRect(0,0,16,h);
   c.textBaseline='middle';c.font='italic 900 74px Barlow, sans-serif';c.fillText(p.nome.toLocaleUpperCase('pt-BR'),54,76,w-89);
  });
  rotulo.material.needsUpdate=true;
 }
 let w=0,h=0,taxa=0,area=null;
 function limpar(){
  gesto=null;quadroAnterior=0;
 }
 function finalizar(){
  if(!acao)return;
  limpar();acao=null;area=null;
  if(gl)gl.domElement.remove();
 }
 function botao(n){
  if(!acao)return;
  if(n===-1){
   alvo=-1;azDesej=.38;altDesej=.245;zDesej=1;foco.copy(centro);desenhar=true;
  }else if(n===-2||n===-3){
   zDesej=clamp(zDesej*(n===-2?1.22:1/1.22),.73,1.86);desenhar=true;
  }else if(n>=0&&n<3){
   if(partes&&posto===ultimo){
    foco.copy(centro).lerp(partes[n],.66);
    zDesej=1.27;azDesej=clamp(partes[n].x*.29,-.46,.46);altDesej=.226;
   }
   alvo=n;desenhar=true;acao.marcar(n)
  }
 }
 function iniciar(p,marcar){
  finalizar();
  area=$('ofCena');posto=p.i;acao={p,marcar};
  pausa=false;w=0;h=0;taxa=0;tempo=0;subida=0;teste=0;regulado=false;desenhar=true;
  centro.set(0,1.1,0);botao(-1);az=azDesej;alt=altDesej;zoom=1;
  const zona=$('ofCampo');
  zona.onpointerdown=e=>{
   if(e.target.closest('button')||gesto||e.button>0)return;
   zona.setPointerCapture(e.pointerId);
   gesto={id:e.pointerId,x:e.clientX,y:e.clientY,az:azDesej,alt:altDesej};zona.classList.add('movendo');
  };
  zona.onpointermove=e=>{
   if(!gesto||gesto.id!==e.pointerId)return;
   azDesej=clamp(gesto.az-(e.clientX-gesto.x)*.009,-PI,PI);
   altDesej=clamp(gesto.alt+(e.clientY-gesto.y)*.007,.055,1.19);desenhar=true;
  };
  zona.onlostpointercapture=zona.onpointerup=zona.onpointercancel=e=>{
   if(e.pointerId===gesto?.id)gesto=null;
   zona.classList.remove('movendo');
  };
  zona.onkeydown=e=>{
   if(!acao||e.ctrlKey||e.altKey||e.metaKey)return;
   if(['ArrowLeft','ArrowRight','ArrowUp','ArrowDown'].includes(e.key)){
    e.preventDefault();azDesej=clamp(azDesej+(e.key==='ArrowLeft'?-.175:e.key==='ArrowRight'?.175:0),-PI,PI);
    altDesej=clamp(altDesej+(e.key==='ArrowDown'?-.1:e.key==='ArrowUp'?.1:0),.055,1.19);desenhar=true;
   }
  };
  for(const el of area.querySelectorAll('[data-sonda]'))el.onclick=()=>botao(+el.dataset.sonda);
  $('ofCongelar').onclick=()=>{pausa=!pausa;$('ofCongelar').textContent=pausa?'Animar':'Pausar';$('ofCongelar').setAttribute('aria-pressed',String(pausa));desenhar=true};
  // Um lote que monta e fecha a pergunta sem exibir um quadro não aloca uma cena.
  queueMicrotask(()=>{if(acao?.marcar===marcar&&area?.isConnected&&ultimo===posto)desenhar=true});
 }
 function sinal(f,medir=false,ok=false){subida=clamp(f,0,1);if(medir){regulado=ok;teste=1}desenhar=true}
 function posicionar(){
  cam.updateMatrixWorld();
  const mx=Math.min(24,w*.12),my=Math.min(27,h*.14);
  const locais=partes.map(p=>{
   const q=p.clone().project(cam);
   return {x:clamp((1+q.x)*w/2,mx,w-mx),y:clamp((1-q.y)*h/2,my,h-my)};
  });
  const pontosOriginais=locais.map(p=>({...p})),gap=w<425?46:52;
  for(let k=0;k<6;k++)for(let i=1;i<3;i++)for(let j=0;j<i;j++){
   const a=locais[i],b=locais[j],dx=a.x-b.x,dy=a.y-b.y;
   if(Math.abs(dx)>=gap||Math.abs(dy)>=gap)continue;
   const horizontal=Math.abs(dx)>Math.abs(dy)||a.y<gap||a.y>h-gap;
   const eixo=horizontal?'x':'y',dist=horizontal?dx:dy,lim=horizontal?w:h,m=horizontal?mx:my;
   const delta=(gap-Math.abs(dist))*.5*Math.sign(dist||1);
   a[eixo]=clamp(a[eixo]+delta,m,lim-m);b[eixo]=clamp(b[eixo]-delta,m,lim-m);
  }
  // No limite do zoom, mantenha os comandos de busca clicáveis mesmo com projeções coincidentes.
  const perto=(a,b)=>Math.abs(a.x-b.x)<42&&Math.abs(a.y-b.y)<42;
  for(let n=1;n<3;n++){
   const a=locais[n],outros=locais.slice(0,n);
   if(outros.some(b=>perto(a,b))){
    let melhor=null,d=Infinity;
    for(let x=mx;x<=w-mx;x+=44)for(let y=my;y<=h-my;y+=44){
     const p={x,y},t=Math.hypot(x-a.x,y-a.y);
     if(t<d&&!outros.some(b=>perto(p,b))){melhor=p;d=t}
    }
    if(melhor)locais[n]=melhor;
   }
  }
  locais.forEach((pos,i)=>{
   const b=$('ofP'+i);
   b.style.transform='translate('+Math.round(pos.x)+'px,'+Math.round(pos.y)+'px) translate(-50%,-50%)';
   b.setAttribute('aria-pressed',String(i===alvo));
   const fio=$('ofFio'+i),ref=pontosOriginais[i];
   fio.style.left=ref.x+'px';fio.style.top=ref.y+'px';fio.style.width=Math.hypot(pos.x-ref.x,pos.y-ref.y)+'px';
   fio.style.transform='rotate('+Math.atan2(pos.y-ref.y,pos.x-ref.x)+'rad)';
  });
 }
 // O tanque da AV26 compartilha a câmera, a iluminação e o contexto da bancada.
 let tanque=null,gas32=null;
 function exibir31(d){
  if(!gl)preparar();
  if(d.gas&&!gas32){
   const valor=seed;
   try{gas32=cilindro32.criar()}finally{seed=valor}
   sala.add(gas32.raiz)
  }
  if(!d.gas&&!tanque){
   const valor=seed;
   try{tanque=agitador31.criar()}finally{seed=valor}
   sala.add(tanque.raiz)
  }
  if(!d.inicio){
   if(raiz){liberar(raiz);raiz=null;ultimo=-1;aparato=null}
   if(gas32)gas32.raiz.visible=!!d.gas;
   if(tanque)tanque.raiz.visible=!d.gas;
   rotulo.visible=false;contato.scale.set(.86,1.06,1);
   cor.color.set(0x62c7de).multiplyScalar(.13);luz.color.set(0x60dff6);linha.color.set(0x62ffe0);
   d.inicio=true
  }
  const zona=d.area;
  if(gl.domElement.parentElement!==zona)zona.prepend(gl.domElement);
  const x=zona.clientWidth,y=zona.clientHeight,ratio=Math.min(1.8,Math.max(1.3,devicePixelRatio),Math.sqrt((eco?370000:985000)/(x*y)));
  const largura=Math.round(x*ratio),alto=Math.round(y*ratio);
  if(gl.domElement.width!==largura||gl.domElement.height!==alto)gl.setSize(largura,alto,false);
  const a=d.az,h=d.alt;
  // Em retrato, ampliar o campo de visão mantém a câmera dentro da oficina.
  cam.aspect=x/y;cam.fov=360/PI*Math.atan(Math.tan(16*PI/180)*Math.max(1,(d.gas?1.05:.96)/cam.aspect)/d.zoom);cam.updateProjectionMatrix();
  cam.position.set(Math.sin(a)*Math.cos(h),Math.sin(h),Math.cos(a)*Math.cos(h)).multiplyScalar(6.86);
  cam.position.y+=1.325;cam.lookAt(0,1.325,0);
  if(d.gas)gas32.atualizar(d.t,d.gas,d.suave);
  else tanque.atualizar(d.t,d.modo,d.suave,d.ligado);
  gl.render(sala,cam);
  const ponto=(x1,y1,z1)=>{
   const p=V(x1,y1,z1).project(cam);
   return [(p.x+1)*x/2,(1-p.y)*y/2]
  };
  return [ponto(0,2.77,.232),ponto(.849,1.24,.32)]
 }
 function quadro(now){
  if(typeof tanque31!=='undefined'&&tanque31.quadro(now,exibir31))return true;
  if(!acao)return false;
  if(!area?.isConnected||!panel.open){finalizar();return false}
  if(document.hidden||acao.erro){quadroAnterior=0;return true}
  if(!desenhar&&quadroAnterior&&now>=quadroAnterior&&now-quadroAnterior<31&&w===$('ofCampo').clientWidth&&h===$('ofCampo').clientHeight)return true;
  const zona=$('ofCampo'),nw=zona.clientWidth,nh=zona.clientHeight;
  if(nw<5||nh<5)return true;
  const dt=quadroAnterior?clamp((now-quadroAnterior)*.001,0,.066):0;
  quadroAnterior=now;
  try{
   const novo=w===0;
   construir(posto,acao.p);
   if(gl.domElement.parentElement!==zona)zona.prepend(gl.domElement);
   if(novo){mirar.copy(centro);foco.copy(centro)}
   const s=Math.min(1.8,Math.max(1.26,devicePixelRatio),Math.sqrt((eco?430000:940000)/(nw*nh)));
   if(nw!==w||nh!==h||taxa!==s){w=nw;h=nh;taxa=s;gl.setSize(Math.round(w*s),Math.round(h*s),false);desenhar=true}
   if(!pausa&&!reduzir.matches){tempo+=dt;teste=Math.max(0,teste-dt*.84)}
   const k=reduzir.matches||novo?1:1-Math.exp(-dt*11);
   const mudou=Math.abs(az-azDesej)+Math.abs(alt-altDesej)+Math.abs(zoom-zDesej)+mirar.distanceTo(foco)>.0006;
   if(!mudou&&!desenhar&&(pausa||reduzir.matches))return true;
   az=mix(az,azDesej,k);alt=mix(alt,altDesej,k);zoom=mix(zoom,zDesej,k);mirar.lerp(foco,k);
   cam.aspect=w/h;
   const abertura=2*Math.atan(Math.max(.235,.297/cam.aspect)/zoom);
   cam.fov=abertura*180/PI;cam.updateProjectionMatrix();
   const dist=7.37;
   cam.position.copy(mirar).add(V(Math.sin(az)*Math.cos(alt),Math.sin(alt),Math.cos(az)*Math.cos(alt)).multiplyScalar(dist));
   cam.lookAt(mirar);
   aparato.animar(tempo,subida,teste,regulado);
   posicionar();gl.render(sala,cam);
   zona.classList.add('pronto');desenhar=false;
  }catch(e){
   acao.erro=true;area.classList.add('semGL');console.error('Visualização 3D de bancada indisponível',e.message);
  }
  return true;
 }
 addEventListener('blur',limpar);document.addEventListener('visibilitychange',limpar);
 addEventListener('keydown',e=>{
  if(e.target.id==='ofValor'||!acao||!panel.open||!area?.isConnected||e.ctrlKey||e.altKey||e.metaKey)return;
  if(e.key==='0'||['1','2','3'].includes(e.key)){e.preventDefault();botao(Number(e.key)-1)}
  else if(e.key==='+'||e.key==='-'){e.preventDefault();botao(e.key==='+'?-2:-3)}
 });
 return {quadro,iniciar,sinal,finalizar,botao};
})();
