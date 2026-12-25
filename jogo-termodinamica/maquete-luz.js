'use strict';
// Maquete noturna. Ruas, paradas e trechos de GPS usam as coordenadas da cidade.
// As alturas dos imóveis, as luzes e as embarcações são ilustrativas.
function criarMaqueteLuz(postos){
 const c=new T.Scene(),cam=new T.OrthographicCamera(-1,1,1,-1,.1,3500);
 c.background=new T.Color(0x071a35);c.fog=new T.Fog(0x091632,1480,2150);
 let s=3611;
 const sorte=()=>{s=(Math.imul(1664525,s)+1013904223)>>>0;return s/4294967296};
 const blocos=[],claros=[],escrever=(arr,x,y,z,w,h,d,cor)=>arr.push({x,y,z,w,h,d,cor});
 const base=(x,y,z,w,h,d,cor)=>escrever(blocos,x,y,z,w,h,d,cor);
 const led=(x,y,z,w,h,d,cor)=>escrever(claros,x,y,z,w,h,d,cor);
 const sol=new T.DirectionalLight(0x86cdff,2.38);sol.position.set(210,510,-380);c.add(sol);
 const lado=new T.DirectionalLight(0xff7d8a,1.6);lado.position.set(380,65,280);c.add(lado,new T.HemisphereLight(0x808bfe,0x50266f,1.07));
 const agua=new T.ShaderMaterial({uniforms:{relogio:{value:0}},vertexShader:`
 varying vec3 pos;
 void main(){vec4 p=modelMatrix*vec4(position,1.);pos=p.xyz;gl_Position=projectionMatrix*viewMatrix*p;}`,
 fragmentShader:`
 varying vec3 pos; uniform float relogio;
 void main(){
  float u=pos.x-34.,v=pos.z;
  float ondas=sin(u*.24+sin(v*.08+relogio*.4)+relogio*.82)+.45*sin(u*1.34+v*.027-relogio);
  float brilho=.36+.28*sin(v*.07+sin(v*.165))+.18*sin(v*.019);
  vec3 cor=vec3(.002,.014,.049);
  cor+=vec3(.006,.28,.29)*exp(-abs(u)/52.)*(.8+.16*ondas);
  cor+=vec3(.38,.16,.18)*exp(-abs(u)/120.)*brilho*smoothstep(.77,1.45,ondas);
  gl_FragColor=vec4(cor,1.);
  #include <colorspace_fragment>
 }`});
 const mar=new T.Mesh(new T.PlaneGeometry(3000,3000),agua);mar.position.y=-2;mar.rotation.x=-Math.PI/2;c.add(mar);
 base(-685,-3,0,1430,6,2200,0x111b39);base(31,-1,0,10,1,2200,0xa46964);
 led(35.5,0,0,1.3,.5,2000,0xf6a878);
 const turquesa=0x48ebde,ambar=0xffac69;
 for(let x=-700;x<=0;x+=100){
  base(x,.03,0,17,.12,1420,0x26344e);
  for(let z=-700;z<=700;z+=100){
   if(x===0)base(-347,.03,z,705,.12,17,0x26344e);
   if(x<0){
    base(x+50,.44,z+50,80,.9,80,0x443457);
    const parque=sorte()<.18;
    for(let a=0;a<4;a++)for(let b=0;b<4;b++){
     const px=x+20+a*20,pz=z+20+b*20;
     if(parque||sorte()<.16){
      base(px,1.2,pz,18,.8,18,0x0e404c);
      for(let t=0;t<5;t++)base(px-7+sorte()*14,3,pz-7+sorte()*14,5,2+5*sorte(),5,0x066056);
      continue
     }
     const h=3+Math.pow(sorte(),2.35)*31,w=12+6*sorte(),d=11+7*sorte();
     base(px,h/2+1,pz,w,h,d,[0x273c69,0x4f4776,0x2b4767,0x213454][Math.floor(sorte()*4)]);
     base(px,h+1.5,pz,w*.66,1,d*.64,0x24325a);
     if(sorte()<.55){
      const cor=sorte()<.48?0x5eb2eb:0xee996a;
      led(px+w/2,h+.45,pz,.36,.79,d,cor);led(px,h+.45,pz-d/2,w,.79,.36,cor);
      for(let l=4;l<h;l+=4.5){
       led(px+w/2,l,pz+.7,.25,1,d*.6,cor);
       if(sorte()>.42)led(px,l,pz- d/2,w*.72,1,.34,cor)
      }
     }
    }
   }
   for(let i=0;i<5;i++){
    led(x+7,.7,z+10+i*20,.95,.8,1.8,ambar);
    led(x-7,.7,z+10+i*20,.95,.8,1.8,0x93bafc);
    if(x<0)led(x+10+i*20,.7,z+7,1.7,.8,1,ambar);
   }
   if(x===0)for(let j=0;j<11;j++)led(19,.65,z+j*9,2.7,1,2,turquesa)
  }
 }
 for(const [z,l] of [[-275,82],[-208,37],[147,67],[245,49]]){
  base(32+l/2,1,z,l,2,6,0x89657a);base(32+l,1,z,8,2,28,0xb36a72);
  led(33+l,2,z,4,1,27,ambar);
  for(let i=0;i<l;i+=7)led(32+i,2,z,1,2,4,0xffcf9d)
 }
 function instanciar(itens,material){
  const m=new T.InstancedMesh(cube,material,itens.length),tmp=new T.Object3D(),cor=new T.Color();
  itens.forEach((p,i)=>{tmp.position.set(p.x,p.y,p.z);tmp.scale.set(p.w,p.h,p.d);tmp.updateMatrix();m.setMatrixAt(i,tmp.matrix);m.setColorAt(i,cor.set(p.cor))});
  c.add(m);return m
 }
 instanciar(blocos,new T.MeshLambertMaterial());instanciar(claros,new T.MeshBasicMaterial());
 const trafego=Array.from({length:125},(_,i)=>({x:0,y:.45,z:0,w:1.25,h:.65,d:2.9,cor:i%3?0xffd695:0xb4f3ff}));
 const farois=instanciar(trafego,new T.MeshBasicMaterial());farois.frustumCulled=false;
 const carroTmp=new T.Object3D(),centro=V(-200,0,0);
 const caminhos=postos.map((p,i)=>rota(i?postos[i-1]:{x:2.55,z:172},p).points);
 const geo=new T.CylinderGeometry(1,1,1,32,1,true);
 const faros=postos.map(p=>{
  const coluna=new T.Mesh(geo,new T.MeshBasicMaterial({transparent:true,opacity:.33,side:T.DoubleSide,depthWrite:false,blending:T.AdditiveBlending}));
  coluna.position.set(p.x,25,p.z);coluna.scale.set(4.4,50,4.4);c.add(coluna);return coluna
 });
 const tela=$('mlArea'),nodes=Array.from(tela.querySelectorAll('[data-ml]')),svg=$('mlLinhas');
 const linhas=caminhos.map(()=>{const path=document.createElementNS('http://www.w3.org/2000/svg','path');svg.appendChild(path);return path});
 let ultimo=-1;
 function desenhar(tempo,n,selecionado,reduzido){
  const t=reduzido?0:tempo;
  agua.uniforms.relogio.value=t;
  for(let i=0;i<trafego.length;i++){
   const eixo=i%2,a=i%4<2?1:-1,z=(i*97.355+t*(8+i%7))%680-340,via=(i*17%5)*100;
   carroTmp.position.set(eixo?z*a-200:-via+3*a,.45,eixo?via-200+a*3:-z*a);
   carroTmp.scale.set(eixo?3:1.35,.58,eixo?1.35:3);carroTmp.updateMatrix();farois.setMatrixAt(i,carroTmp.matrix)
  }
  farois.instanceMatrix.needsUpdate=true;
  const rect=tela.getBoundingClientRect(),w=innerWidth,h=innerHeight;
  const cx=rect.left+rect.width/2,cy=rect.top+rect.height/2;
  const a=.17+Math.sin(t*.19)*.038;
  cam.position.set(centro.x+780*Math.cos(a),1090,centro.z+780*Math.sin(a));cam.lookAt(centro);cam.updateMatrixWorld();
  const esc=Math.max(.086,Math.min((rect.width-39)/575,(rect.height-40)/394));
  cam.left=-cx/esc;cam.right=(w-cx)/esc;cam.top=cy/esc;cam.bottom=-(h-cy)/esc;cam.updateProjectionMatrix();
  function xy(p,alt=2){const v=V(p.x,alt,p.z).project(cam);return [((1+v.x)*w/2-rect.left).toFixed(2),((1-v.y)*h/2-rect.top).toFixed(2)]}
  for(let i=0;i<postos.length;i++){
   const [x,y]=xy(postos[i],2);
   nodes[i].style.transform='translate(-50%,-50%) translate('+x+'px,'+y+'px)';
   const path=caminhos[i].map((p,k)=>(k?'L':'M')+xy(p).join(' ')).join('');
   linhas[i].setAttribute('d',path);
   if(ultimo!==n){
    const classe=i<n?'pronto':i===n?'proxima':'fila';
    nodes[i].className=classe;linhas[i].setAttribute('class',classe);
    faros[i].material.color.set(i<n?turquesa:ambar)
   }
   faros[i].visible=i<=n;faros[i].material.opacity=i===n?.5+.12*Math.sin(3*t):.32
  }
  ultimo=n;
  renderer.render(c,cam)
 }
 return {desenhar}
}
