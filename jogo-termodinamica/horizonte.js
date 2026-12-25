'use strict';
// Continuidade da costa fora das ruas dirigíveis. Relevo e mar compartilham a mesma linha d'água.
const horizonteOrla=(()=>{
 const fundo=group(),bairro=group(fundo);
 fundo.name='Costa Clara · baía e serras';
 let local=470593;
 function sorte(){local=(Math.imul(1664525,local)+1013904223)>>>0;return local/4294967296}
 const suave=(a,b,x)=>{const q=clamp((x-a)/(b-a),0,1);return q*q*(3-2*q)};
 function costa(z){
  const a=Math.abs(z);
  return 45+suave(296,399,a)*(189+13*Math.sin(.031*z)+12*Math.cos(.047*z)+5*Math.sin(.078*z))
   +suave(480,920,a)*(95*Math.sin(.011*z)-89);
 }
 function montanha(x,z){
  const u=x+.39*z,v=z-.23*x;
  const relevo=44+24*Math.sin(.021*v+.41*Math.cos(.031*u))+19*Math.cos(u*.024)
    +10*Math.sin(.052*u+.034*v)+5*Math.cos(.12*v+.102*u)+2.8*Math.sin(.27*z);
  const serra=62+29*Math.sin(.0087*z)+36*Math.cos(.012*x-.006*z);
  const borda=Math.max(-x-524,Math.abs(z)-491);
  const vale=suave(0,182,borda)*Math.max(1,relevo+serra*suave(43,320,borda));
  const distancia=costa(z)-x;
  return -.39+vale*suave(0,137,distancia)-1.81*suave(-3,7,-distancia);
 }
 // Mapa de ruído tileável em dois comprimentos de onda. Reutilizado nas encostas e na água.
 const ruido=(()=>{
  const n=256,dados=new Uint8Array(n*n*4),valores=Float32Array.from({length:n*n},sorte);
  function tap(x,y,p){
   const i=Math.floor(x*p),j=Math.floor(y*p),a=x*p-i,b=y*p-j;
   const r=(i+1)%p,t=(j+1)%p;
   return mix(mix(valores[j*n+i],valores[j*n+r],a),mix(valores[t*n+i],valores[t*n+r],a),b);
  }
  for(let y=0;y<n;y++)for(let x=0;x<n;x++){
   const u=x/n,v=y/n,i=(y*n+x)*4;
   dados[i]=255*(.56*tap(u,v,8)+.26*tap(u,v,24)+.18*tap(u,v,63));
   dados[i+1]=255*(.5*tap(u,v,64)+.28*tap(u,v,27)+.22*sorte());
   dados[i+2]=255*sorte();dados[i+3]=255;
  }
  const mapa=new T.DataTexture(dados,n,n);
  mapa.magFilter=T.LinearFilter;mapa.minFilter=T.LinearMipmapLinearFilter;mapa.generateMipmaps=true;
  mapa.wrapS=mapa.wrapT=T.RepeatWrapping;mapa.needsUpdate=true;
  return mapa;
 })();
 const auxiliares=`
  uniform sampler2D ruido;
  uniform float night,chuva,espelho;
  vec3 profundidade(vec3 c,float dist){
   // Acima do corredor de voo, a vista cartográfica precisa distinguir as ruas do mar.
   dist*=1.-.85*smoothstep(142.,540.,cameraPosition.y);
   vec3 luz=mix(vec3(.997,.704,.543),vec3(.325,.191,.346),night);
   luz=mix(luz,mix(vec3(.685,.745,.782),vec3(.147,.213,.315),night),chuva);
   float nevoa=1.-exp(-dist*dist*(.0000066+chuva*.000014));
   vec3 longe=mix(vec3(1.,.64,.41),vec3(.449,.183,.413),night);
   longe=mix(longe,luz,chuva);
   vec3 srgb=mix(mix(c,luz,min(.81,nevoa*.86)),longe,smoothstep(670.,1120.,dist));
   return espelho>.5?srgb*srgb:srgb;
  }
 `;
 const uniforms={night,espelho:reflexoCosta,chuva:temporalCosta,ruido:{value:ruido}};
 // A malha plana anterior terminava dentro do campo de visão do drone.
 // O sombreamento da arrebentação deve desaparecer a poucos metros da costa.
 ocean.scale.set(2.3,2.3,1);
 ocean.material.uniforms.ruido=uniforms.ruido;ocean.material.uniforms.espelho=reflexoCosta;
 ocean.material.fragmentShader=auxiliares+`
  varying vec3 wp;uniform float time;uniform vec3 sun;
  float orla(float z){
   float a=abs(z);
   return 45.+smoothstep(296.,399.,a)*(189.+13.*sin(.031*z)+12.*cos(.047*z)+5.*sin(.078*z))
    +smoothstep(480.,920.,a)*(95.*sin(.011*z)-89.);
  }
  void main(){
   vec3 vista=wp-cameraPosition;
   float d=length(vista);vec3 dir=vista/max(d,.01);
   float costa=max(0.,wp.x-orla(wp.z))/(1.+1.38*smoothstep(295.,336.,abs(wp.z))*(1.-smoothstep(348.,402.,abs(wp.z))));
   vec2 p=wp.xz;
   vec3 mar=texture2D(ruido,p*vec2(.0051,.0022)+vec2(time*.003,0.)).rgb;
   vec3 vaga=texture2D(ruido,p*vec2(.032,.013)+vec2(time*.011,time*-.002)+mar.r*.04).rgb;
   float onda=(vaga.g-.5)+.56*(mar.g-.5);
   float sol=max(0.,dot(dir.xz,normalize(sun.xz)));
   float fresnel=pow(1.-abs(dir.y),6.);
   float raso=1.-smoothstep(3.,76.,costa+28.*(mar.r-.51));
   vec3 dia=mix(vec3(.034,.281,.408),vec3(.043,.661,.615),raso);
   vec3 agua=mix(dia,vec3(.017,.065,.136)+vec3(.01,.134,.146)*raso,night);
   agua+=vec3(.019,.091,.109)*(mar.r-.5)*1.36;
   agua=mix(agua,mix(vec3(.165,.29,.37),vec3(.028,.082,.15),night),chuva*.81);
   vec3 ceu=mix(vec3(.83,.553,.444),vec3(.254,.106,.211),night);
   ceu=mix(ceu,mix(vec3(.521,.631,.687),vec3(.094,.152,.235),night),chuva);
   agua=mix(agua,ceu,fresnel*(.16+smoothstep(90.,530.,d)*.72));
   float raio=pow(sol,34.)*.23+pow(sol,218.)*(.10+smoothstep(.035,.235,onda));
   agua+=raio*mix(vec3(1.,.685,.35),vec3(.386,.481,.765),night)*(1.-chuva*.88);
   agua+=onda*mix(.133,.061,night)*(1.+chuva*.84);
   // Rendas de espuma acompanham a enseada. Em mar aberto a ondulação continua sem faixas.
   float espuma=sin(costa*1.55+time*1.34+mar.g*2.6+vaga.r*3.2);
   agua+=smoothstep(.64,.998,espuma)*(1.-smoothstep(1.,13.,costa))*(.22+.39*vaga.g)*(1.-.51*night);
   agua+=night*vec3(.82,.386,.127)*exp(-costa*.058)*smoothstep(.61,.84,mar.r+.36*onda);
   gl_FragColor=vec4(profundidade(agua,d*mix(.64,1.,smoothstep(493.,1000.,d))),1.);
  }
 `;
 ocean.material.needsUpdate=true;
 // Substitui as silhuetas sem topo por uma superfície fechada até a linha d'água.
 for(let j=0;j<2;j++)scene.getObjectByName('serra'+j).visible=false;
 const terreno=new T.ShaderMaterial({
  uniforms,side:T.DoubleSide,
  vertexShader:`
   attribute vec2 dados;varying vec2 info;varying vec3 mundo,n;
   void main(){
    mundo=position;info=dados;n=normal;
    gl_Position=projectionMatrix*viewMatrix*vec4(position,1.);
   }`,
  fragmentShader:auxiliares+`
   varying vec3 mundo,n;varying vec2 info;
   void main(){
    float d=distance(mundo,cameraPosition);
    vec3 a=texture2D(ruido,mundo.xz*.00195).rgb;
    vec2 encosta=mundo.xz+vec2(.11,.19)*mundo.y;
    vec3 b=texture2D(ruido,encosta*.0198).rgb;
    vec3 copa=texture2D(ruido,encosta*.0067+b.r*.004).rgb;
    vec3 normal=normalize(n+vec3(b.g-.5,0.,copa.g-.5)*.57);
    float sol=clamp(dot(normal,normalize(vec3(.54,.66,-.77))),0.,1.);
    float areia=mundo.x>253.?min(info.x,4.1*mundo.y):info.x;
    float praia=1.-smoothstep(.5,5.8,areia+5.*(a.g-.5)+2.*copa.r);
    float pedra=smoothstep(.44,.77,1.-abs(normal.y)+.31*a.r+.21*copa.r);
    vec3 vegetacao=mix(vec3(.031,.142,.117),vec3(.405,.497,.237),smoothstep(.21,.86,.51*a.r+.49*copa.r));
    vec3 rocha=mix(vec3(.263,.257,.242),vec3(.583,.526,.411),.8*b.r+.2*copa.g);
    vegetacao=mix(vegetacao,rocha,pedra);
    vegetacao=mix(vegetacao,vec3(.83,.699,.511),praia);
    vegetacao*=.48+.72*sol+(.62*(b.g-.5)+.21*(copa.g-.5)+.23*(b.b-.5))*(1.-.58*praia);
    vec3 c=mix(vegetacao,vegetacao*vec3(.141,.212,.412)+vec3(.009,.024,.058),night);
    if(info.y>.005){
     vec2 dist=abs(mod(mundo.xz+50.,100.)-50.);
     float via=min(dist.x,dist.y),rua=min(50.-dist.x,50.-dist.y);
     float principal=1.-smoothstep(8.7,9.6,via);
     float local=1.-smoothstep(3.2,3.8,rua);
     float pista=max(principal,local);
     float passeio=max(1.-smoothstep(10.3,11.2,via),1.-smoothstep(4.8,5.4,rua));
     vec3 terra=mix(vec3(.226,.332,.208),vec3(.658,.539,.439),smoothstep(.28,.69,a.g+.17*b.g));
     terra=mix(terra,vec3(.661,.584,.522),passeio);
     terra=mix(terra,vec3(.226,.231,.271)+.095*b.g,pista);
     terra+=vec3(.7,.465,.193)*(1.-smoothstep(.085,.33,via))*.59;
     float poste=exp(-.27*pow(abs(via-8.65),2.))*exp(-.031*pow(abs(mod(max(dist.x,dist.y)+10.,20.)-10.),2.));
     vec3 noite=terra*vec3(.18,.198,.345)+vec3(.303,.164,.052)*poste;
     c=mix(c,mix(terra,noite,night),info.y*(1.-praia));
    }
    c*=mix(vec3(1.),vec3(.674,.776,.857),chuva);
    gl_FragColor=vec4(profundidade(c,d*mix(.84,1.,smoothstep(560.,870.,d))),1.);
   }`
 });

 // Amostragem mais densa nos promontórios e na praia, espaçada fora do campo do drone.
 function relevo(leve){
  const p=[],atrib=[],idx=[],zs=[],xs=[];
  const fator=leve?1.8:1;
  for(let z=-1610;z<1611;){
   zs.push(z);const a=Math.abs(z);
   z+=fator*(a>950?49:a>600?21:a>287?5.4:19);
  }
  for(let x=-1720;x<24;x+=fator*(x< -945?41:x< -510?14:38))xs.push(x);
  const colunas=leve?7:16;
  const largura=xs.length+colunas+4;
  for(let j=0;j<zs.length;j++){
   const z=zs[j],l=costa(z),pos=xs.slice();
   for(let k=0;k<colunas;k++)pos.push(mix(24,l-7,k/colunas));
   pos.push(l-7,l-2,l+1,l+6);
   for(let i=0;i<pos.length;i++){
    const x=pos[i],h=montanha(x,z),borda=Math.max(-x-524,Math.abs(z)-491);
    const curva=1+1.38*suave(295,336,Math.abs(z))*(1-suave(348,402,Math.abs(z)));
    p.push(x,h,z);atrib.push((l-x)/curva,1-suave(0,88,borda));
    if(i&&j){
     const d=j*largura+i;
     idx.push(d-largura-1,d-1,d,d-largura-1,d,d-largura);
    }
   }
  }
  // Ilhas em setores separados. Aberturas entre elas deixam o oceano visível no horizonte.
  for(const [x,z,rx,rz,h,ang] of [[412,-487,112,287,84,.29],[551,-160,69,101,41,-.51],
     [782,202,228,269,96,.45],[386,336,116,152,63,-.32],[655,663,287,102,86,.34]]){
   const inicio=p.length/3,voltas=leve?17:24,passos=leve?62:89;
   // Picos deslocados e espigões de larguras distintas. A amostra central é
   // compartilhada por todo o anel para manter a iluminação contínua na crista.
   for(let i=0;i<=voltas;i++)for(let j=0;j<(i?passos:1);j++){
    const a=TAU*j/passos,f=i/voltas;
    const r=f*(1+.097*Math.cos(a*4+ang)+.083*Math.sin(a*9+ang)+.032*Math.cos(a*16));
    const u=r*rx*Math.cos(a),v=r*rz*Math.sin(a);
    const l=u/rx+.073*Math.sin(.037*v+ang),q=v/rz+.038*Math.cos(u*.031);
    const pico=(a,b,w,d)=>Math.exp(-((l-a)**2/w+(q-b)**2/d));
    const k=.146+.52*pico(.097,-.236,.194,.289)+.472*pico(-.252,.331,.17,.153)
      +.331*pico(.476,.204,.09,.176)+.223*pico(-.47,-.11,.105,.23);
    const dobras=.098*Math.sin(.047*v+ang+.3*Math.sin(.054*u))+.074*Math.cos(.082*u-.031*v)
      +.032*Math.sin(.161*v+.108*u)+.017*Math.cos(.278*u-.245*v);
    const perfil=(k+dobras)*(.96-.26*f*f)*(1.-suave(.66,1.,f));
    p.push(x+u*Math.cos(ang)-v*Math.sin(ang),h*perfil-1.04,z+v*Math.cos(ang)+u*Math.sin(ang));
    atrib.push((1-f)*Math.min(rx,rz),0);
    if(i){
     const base=inicio+1+(i-1)*passos,atual=base+j,proximo=base+(j+1)%passos;
     if(i===1)idx.push(inicio,proximo,atual);
     else idx.push(atual-passos,proximo,atual,atual-passos,proximo-passos,proximo);
    }
   }
  }
  const geo=new T.BufferGeometry();
  geo.setAttribute('position',new T.Float32BufferAttribute(p,3));
  geo.setAttribute('dados',new T.Float32BufferAttribute(atrib,2));
  geo.setIndex(idx);geo.computeVertexNormals();return geo;
 }
 const pisoLeve=relevo(true),pisoCompleto=relevo(false);
 const montes=mesh(pisoLeve,terreno,0,0,0,fundo,false);
 montes.receiveShadow=false;
 // As torres periféricas existem em mundo.js. Preserve seus lotes e ocupe os intervalos.
 const ocupados=[],transform=new T.Matrix4();
 for(const b of scene.children)if(b.isInstancedMesh&&facades.includes(b.material)){
  for(let i=0;i<b.count;i++){
   b.getMatrixAt(i,transform);
   const e=transform.elements;
   if(e[12]< -412||Math.abs(e[14])>314)ocupados.push([e[12],e[14],Math.abs(e[0])*.5,Math.abs(e[10])*.5]);
  }
 }
 // Bairro exterior r57. Os terrenos terminam antes da mureta. Os lotes
 // das torres, a enseada e a passagem do galpão da Av. Oeste ficam livres.
 const {abs,min,max,sin,cos,floor,sqrt}=Math;
 const escolher=a=>a[floor(sorte()*a.length)];
 const paredes=[0xe1b498,0xf0dcac,0xadc8b4,0x9dc0c7,0xe6c2a5,0xe2d9c8,
  0xc4866d,0xe7b356,0xc8cb98,0x7aafb4,0xf2dbbf,0xc4b4a5];
 const tintas=[0x375d60,0x4c737e,0x82523c,0x946841,0x527353,0xa14f36];
 const azulejos=[0x47766e,0x5c7c94,0xb06e49,0x748688];
 const marfim=0xf9eccd,vidro=0x345767,barro=0xb55d3d;
 // A prancha é local e compartilhada por todos os níveis de detalhe.
 // Cada módulo de janela representa um vão, nunca uma fachada inteira.
 const atlas=texture(1024,1024,c=>{
  const inicio=local;local=817313;
  function ret(cor,x,y,w,h){c.fillStyle=cor;c.fillRect(x,y,w,h)}
  function folha(cor,x,y,a,l,w){
   c.save();c.translate(x,y);c.rotate(a);
   c.beginPath();c.moveTo(0,0);c.bezierCurveTo(-w,-.16*l,-w,-.84*l,0,-l);
   c.quadraticCurveTo(1.22*w,-.47*l,0,0);c.fillStyle=cor;c.fill();
   c.strokeStyle='#efef924d';c.lineWidth=1;c.beginPath();c.moveTo(0,0);c.lineTo(0,-l);c.stroke();
   c.restore()
  }
  function tile(i,func){
   c.save();c.translate(i%4*256,floor(i/4)*256);c.beginPath();c.rect(1,1,254,254);c.clip();func();c.restore()
  }
  function cal(){
   ret('#f6f0e5',0,0,256,256);
   for(let i=0;i<90;i++)ret(i%2?'#70433308':'#fffee81a',256*sorte(),256*sorte(),9+sorte()*23,31*sorte());
   const luz=c.createLinearGradient(0,0,0,256);
   luz.addColorStop(0,'#342e2a5a');luz.addColorStop(.18,'#44372204');luz.addColorStop(.81,'#53473908');
   luz.addColorStop(1,'#2e241d5c');ret(luz,0,0,256,256)
  }
  tile(0,cal);
  tile(1,()=>{
   ret('#643828',0,0,256,256);
   for(let y=0;y<15;y++)for(let x=0;x<30;x++){
    const px=x*256/30,py=256*y/15,k=167+floor(60*sorte());
    const luz=c.createLinearGradient(px,0,px+8.53,0);
    luz.addColorStop(0,'#8c4930');luz.addColorStop(.29,'rgb('+k+','+floor(k*.55)+','+floor(k*.36)+')');
    luz.addColorStop(.52,'#cb7650');luz.addColorStop(.98,'#71331f');
    ret(luz,px,py,8.7,16.2)
   }
  });
  tile(2,()=>{
   ret('#756c63',0,0,256,256);
   for(let i=0;i<16;i++)for(let j=0;j<8;j++)ret(escolher(['#b4a99c','#c3b6a8','#d1c5b5']),16*i+.7,32*j+.7,14.9,30.5)
  });
  tile(3,()=>{
   ret('#d2cfbe',0,0,256,256);
   for(let i=0;i<16;i++)for(let j=0;j<10;j++){
    const k=floor(196+55*sorte());ret('rgb('+k+','+k+','+k+')',16*i+.5,25.6*j+.7,15,24.4)
   }
  });
  for(let i=4;i<=7;i++)tile(i,()=>{
   cal();
   const porta=i===4||i===6,loja=i===6;
   const x=loja?13:porta?69:i===5?42:28,y=loja?48:37,w=256-2*x,h=porta?256-y:153;
   ret('#45342d42',x-7,y-8,w+15,h+16);ret('#eee2be',x-6,y-5,w+12,h+11);
   ret('#5b4132',x,y,w,h);
   const vidro=c.createLinearGradient(0,y,0,y+h);
   vidro.addColorStop(0,'#142532');vidro.addColorStop(.51,'#487182');vidro.addColorStop(1,'#234553');
   ret(vidro,x+6,y+5,w-12,h-10);
   ret('#15273199',x+8,y+6,w-14,13);
   ret('#bfd3c044',x+8,y+6,w*.19,h-14);
   for(let k=1;k<(loja?4:2);k++)ret('#4d3c2f',x+k*w/(loja?4:2)-3,y,6,h);
   ret('#674c37',x,y+42,w,5);
   if(i===4){
    for(let j=0;j<10;j++)ret(j%2?'#734429':'#926244',x+5+j*(w-10)/10,y+48,(w-10)/10+1,h-48);
    ret('#f3bc61',x+w-22,149,6,24)
   }
   if(i===5){
    for(const d of [x-32,x+w+3]){
     ret('#4c644e',d,y,29,h);
     for(let j=0;j<16;j++)ret('#314c39',d+3,y+6+j*9,23,3)
    }
   }
   if(!porta)ret('#faf2d9',x-12,y+h+4,w+24,7)
  });
  tile(8,()=>{
   for(let i=0;i<17;i++)ret('#3b4140',i*15.61,0,3.7,254);
   for(const y of [3,18,230,249])ret('#4a4640',0,y,256,7)
  });
  tile(9,()=>{
   for(let i=0;i<10;i++)for(let j=0;j<8;j++){
    const x=i*25.6,y=j*32;
    ret('#db9460',x,y,25.6,5);ret('#ae593d',x,y,4,32);
    c.strokeStyle='#bd653f';c.lineWidth=5;c.beginPath();c.moveTo(x,y+16);
    c.lineTo(x+12,y);c.lineTo(x+25,y+16);c.lineTo(x+12,y+32);c.closePath();c.stroke()
   }
  });
  tile(10,()=>{
   for(let i=0;i<38;i++){
    const a=i*2.3999,d=89*sqrt(sorte()),x=128+d*sin(a),y=117+d*cos(a);
    c.strokeStyle='#614933';c.lineWidth=2.2;c.beginPath();c.moveTo(128,251);c.quadraticCurveTo(133,161,x,y);c.stroke();
    for(let j=0;j<33;j++){
     const t=j*2.3999+.36*sorte(),r=34*sorte();
     folha(escolher(['#325f2e','#487337','#728037','#779d3c','#467535','#224821']),
       x+r*sin(t),y+r*cos(t),t,12+18*sorte(),4+5*sorte())
    }
   }
  });
  tile(11,()=>{
   for(const s of [-1,1])for(let j=1;j<44;j++){
    const a=j/44,l=sin(a*PI)**.65*(92+sorte()*32);
    folha(escolher(['#668641','#719c3a','#416836','#41643c','#adb74a']),128,252-a*234,s*1.19,l,5.4)
   }
   ret('#a2a24b',126,4,5,250)
  });
  tile(12,()=>{
   for(let j=0;j<18;j++)ret(j%2?'#ecdfb7':'#6f5540',256*j/18,0,15,256)
  });
  tile(13,()=>{
   for(let i=0;i<23;i++)folha(i%2?'#387338':'#789240',24+201*sorte(),226,.95*sorte()-.45,65+142*sorte(),14);
   for(let i=0;i<55;i++)ret(i%4?'#dd433b':'#ed972a',17+sorte()*223,26+154*sorte(),8,15);
   ret('#a2603f',9,162,238,86);ret('#e2a170',3,154,250,18)
  });
  tile(14,()=>{
   ret('#32557a',0,0,256,256);for(let j=0;j<7;j++)ret('#6087a2',0,34*j+15,256,6);
   ret('#1a3350',0,0,256,24)
  });
  tile(15,()=>{
   ret('#896957',0,0,256,256);
   for(let i=0;i<650;i++){
    const x=sorte()*256,y=sorte()*256;
    folha(i%2?'#5f8239':'#395631',x,y,sorte()*TAU,6+12*sorte(),4)
   }
  });
  const im=c.getImageData(0,0,1024,1024);
  for(let i=0;i<im.data.length;i+=4){
   const s=(sorte()-.5)*21;im.data[i]+=s;im.data[i+1]+=s;im.data[i+2]+=s
  }
  c.putImageData(im,0,0);local=inicio
 });
 atlas.colorSpace=T.NoColorSpace;atlas.anisotropy=2;
 const fachadas=new T.ShaderMaterial({
  uniforms:{...uniforms,pranchaCosta:{value:atlas}},side:T.DoubleSide,
  vertexShader:`
   attribute vec4 dadosBairro;
   varying vec3 mundo,face;varying vec4 tons;varying vec2 tc;
   void main(){
    mundo=position;face=normal;tons=dadosBairro;tc=uv;
    gl_Position=projectionMatrix*viewMatrix*vec4(position,1.);
   }`,
  fragmentShader:auxiliares+`
   varying vec3 mundo,face;varying vec4 tons;varying vec2 tc;
   uniform sampler2D pranchaCosta;
   // Aterros planos em mundo.js cobrem o relevo neste trecho. O passeio
   // continua de um setor ao outro, na mesma escala em metros da rua.
   vec3 arruamento(vec2 p){
    vec3 a=texture2D(ruido,p*.042).rgb;
    vec3 b=texture2D(ruido,p*.174).rgb;
    float oeste=1.-step(311.25,abs(p.y));
    vec2 q=mix(vec2(abs(p.y)-311.,p.x),vec2(-p.x-410.8,p.y),oeste);
    float eixo=abs(mod(q.y+25.,50.)-25.);
    float quadra=mod(floor((q.y+25.)/50.)+oeste,3.);
    float transversal=eixo-2.63-.32*quadra;
    float interna=abs(q.x-3.)-1.87;
    float externa=abs(q.x-36.7)-2.72;
    float via=min(interna,min(externa,max(transversal,2.7-q.x)));
    float predios=smoothstep(34.,41.,q.x);
    // As torres dos dois lados têm larguras e recuos diferentes.
    float fundo=abs(mod(q.x+15.,39.)-19.5)-2.21;
    float travessa=abs(mod(q.y-9.6,37.2)-18.6)-1.73;
    float fundoOeste=abs(mod(q.y+15.795,31.59)-15.795)-2.21;
    float junto=mix(min(fundo,travessa),min(abs(q.x-94.)-2.93,fundoOeste),oeste);
    via=min(via,max(junto,36.7-q.x));
    float ruela=smoothstep(1.23,1.35,via);
    float canteiro=ruela*(1.-smoothstep(8.2,10.9,eixo+1.6*(a.g-.5)));
    float mancha=.57*a.r+.26*a.g+.17*b.r;
    vec3 verde=mix(vec3(.181,.298,.157),vec3(.552,.602,.283),smoothstep(.24,.77,mancha));
    verde=mix(verde,vec3(.654,.545,.372),smoothstep(.61,.84,mancha+.15*b.g));
    vec3 passeio=mix(vec3(.64,.566,.481),vec3(.847,.765,.647),a.r);
    vec2 junta=abs(fract(p*vec2(1.94,1.12))-.5);
    passeio*=1.-.09*smoothstep(.422,.5,max(junta.x,junta.y));
    float jardim=max(canteiro,ruela*mix(.24,.93,predios));
    vec3 rua=mix(passeio,verde,jardim);
    rua*=.69+.31*smoothstep(2.,6.8,abs(q.x-12.5));
    float sarjeta=1.-smoothstep(.09,.19,abs(via-.055));
    vec3 asfalto=vec3(.304,.295,.286)+vec3(.101)*(mancha-.55);
    asfalto*=1.-.21*smoothstep(-.54,0.,via);
    float faixa=(1.-smoothstep(.05,.12,eixo))*step(.48,fract(q.x*.224));
    faixa*=smoothstep(6.,8.,q.x)*(1.-smoothstep(30.,32.,q.x))*step(1.,quadra);
    asfalto=mix(asfalto,vec3(.868,.648,.299),.83*faixa);
    rua=mix(asfalto,rua,smoothstep(-.025,.025,via));
    rua=mix(rua,vec3(.904,.807,.686),sarjeta);
    return rua*(.85+.14*b.b+.11*b.g);
   }
   void main(){
    float id=floor(tons.a*255.+.5);
    vec4 base;
    if(id>15.5)base=vec4(arruamento(mundo.xz),1.);
    else base=texture2D(pranchaCosta,tc);
    if(base.a<.41)discard;
    vec3 c=base.rgb/max(.51,base.a);
    vec3 n=normalize(face)*(gl_FrontFacing?1.:-1.);
    float corPintura=(id>3.5&&id<7.5)?smoothstep(.69,.88,c.g):1.;
    float luz=.71+.28*dot(n,vec3(.49,.79,-.69));
    float planta=step(9.5,id)*(1.-step(11.5,id));
    luz=mix(luz,.93+.15*n.y,planta);
    vec3 lampada=vec3(0.);
    if(id>3.5&&id<7.5&&c.b>c.r+.06){
     float acesa=step(.48,fract(sin(dot(floor(mundo.xz*.26),vec2(.313,2.63))+floor(mundo.y*.32)) * 57.13));
     lampada=vec3(.96,.62,.35)*acesa*(.3+c.g);
    }
    c*=mix(vec3(1.),tons.rgb,corPintura);
    c=mix(c*luz,c*vec3(.172,.204,.335)+lampada,night);
    c*=mix(vec3(1.),vec3(.69,.78,.85),chuva);
    gl_FragColor=vec4(profundidade(c,distance(mundo,cameraPosition)),1.);
   }`
 });
 // Um lote de vértices para todo o bairro. Cada setor mantém um índice
 // da silhueta e dois de acabamento, todos compartilhando o mesmo atlas.
 const pos=[],uv=[],atrib=[],lotes=new Map(),pontos=[];
 const contagem={casas:0,terreas:0,sobrados:0,lojas:0,arvores:0,canteiros:0,galerias:0};
 const vegetacao=[],edificacoes=[];
 let setor;
 function iniciar(x,z){
  const key=floor(x/42)+':'+floor(z/42);
  if(!lotes.has(key))lotes.set(key,[[],[],[]]);
  setor=lotes.get(key)
 }
 function face(n,a,b,d,e,tom,indice=0){
  const k=pos.length/3,x=indice%4*.25+.0039,y=.75-floor(indice/4)*.25+.0039;
  const r=tom>>16,g=tom>>8&255,h=tom&255;
  for(const p of [a,b,d,e]){pos.push(...p);atrib.push(r,g,h,indice)}
  uv.push(x,y,x+.242,y,x+.242,y+.242,x,y+.242);
  setor[n].push(k,k+1,k+2,k,k+2,k+3)
 }
 // Coordenadas locais, com a fachada voltada para +Z. O piso de serviço
 // respeita a cota dos aterros de mundo.js e fica fora da faixa dirigível.
 function terrenoEm(x,z){
  const oeste=x>=-520&&x<=-416&&abs(z)<363.5;
  const sul=x>=-505&&x<=5&&abs(z)>=313&&abs(z)<493;
  const areia=x>=-436.5&&x<16.5&&abs(z)<328;
  return max(montanha(x,z),oeste?-.226:sul?-.268:-10,areia?-.24:-10)
 }
 function forma(px,pz,y,angulo){
  const c=cos(angulo),s=sin(angulo);
  const p=(u,h,v)=>[px+c*u+s*v,y+h,pz+c*v-s*u];
  function frente(n,x,h,z,w,d,tom,ind=0){
   face(n,p(x-w/2,h,z),p(x+w/2,h,z),p(x+w/2,h+d,z),p(x-w/2,h+d,z),tom,ind)
  }
  function topo(n,x,h,z,w,d,tom,ind=0){
   face(n,p(x-w/2,h,z+d/2),p(x+w/2,h,z+d/2),p(x+w/2,h,z-d/2),p(x-w/2,h,z-d/2),tom,ind)
  }
  function volume(n,x,h,z,w,alt,d,tom,ind=0){
   const X=w/2,Z=d/2;
   frente(n,x,h,z+Z,w,alt,tom,ind);
   frente(n,x,h,z-Z,w,alt,tom,ind);
   for(const l of [-1,1]){
    const u=x+l*X;
    face(n,p(u,h,z-Z),p(u,h,z+Z),p(u,h+alt,z+Z),p(u,h+alt,z-Z),tom,ind)
   }
   topo(n,x,h+alt,z,w,d,tom,ind)
  }
  return {p,frente,topo,volume}
 }
 function arborizar(x,z,a,coqueiro,porte=1){
  const {p,frente}=forma(x,z,terrenoEm(x,z)-.062,a);
  const h=(coqueiro?4.15+1.86*sorte():2.36+1.44*sorte())*porte,r=coqueiro?.49:.13;
  const tom=escolher([0x9dbd9b,0xe6efa6,0xd4ebbb,0xd7e7ad,0xffd999,0x96d1c0]);
  vegetacao.push([x,z]);
  const haste=(u,v)=>face(0,p(-u,-.15,-v),p(u,-.15,v),p(r+.66*u,h,.66*v),p(r-.66*u,h,-.66*v),0x735339);
  haste(.154,0);haste(0,.143);
  if(coqueiro){
   for(let i=0;i<11;i++){
    const b=i*2.4+a,l=(2.51-i*.091)*porte,t=i*.187-.85;
    const folha=(u,v)=>p(r+l*sin(b)*v+.66*cos(b)*u,h+t*v+2.54*v*(1-v),l*cos(b)*v-.66*sin(b)*u);
    const n=i%2?1:0;
    for(const v of [0,.5])face(n,folha(-1,v),folha(1,v),folha(1,v+.5),folha(-1,v+.5),tom,11)
   }
  }else{
   const l=(2.82+1.29*sorte())*porte;
   frente(0,r,h-.86,0,l,l*.93,tom,10);
   for(let i=0;i<7;i++){
    const b=i*2.4,d=.95+.19*cos(i*3);
    const f=(u,v)=>p(r+l*u*.45*cos(b)+v*d*sin(b),h-.77+v*l*(.69+.21*sin(i)),v*d*cos(b)-l*u*.45*sin(b));
    face(i<2?0:1,f(-1,0),f(1,0),f(1,1),f(-1,1),tom,10)
   }
   const q=(u,v)=>p(l*.5*u,h+.78+.34*v,l*.5*v);
   face(0,q(-1,-1),q(1,-1),q(1,1),q(-1,1),tom,10)
  }
  contagem.arvores++
 }
 function casa(x,z,ang,w,d,tipo,pisos,borda){
  const y=terrenoEm(x,z),{p,frente,topo,volume}=forma(x,z,y,ang);
  const X=w*.5,Z=d*.5,passo=2.87+sorte()*.31,h=.18+passo*pisos;
  if(borda)edificacoes.push([x,z,abs(sin(ang))>.5?Z:X,abs(sin(ang))>.5?X:Z]);
  const pintura=escolher(paredes),acento=escolher(tintas),loja=tipo===3;
  const ceramica=tipo<2||tipo===4,acesso=sorte()<.5?-1:1;
  const vaos=w>9.2?4:3,L=w/vaos,porta=acesso<0?0:vaos-1;
  const posicao=k=>-X+(k+.5)*L;
  const recuo=1.15+.28*sorte();
  const subtom=escolher(azulejos);
  contagem.casas++;contagem[pisos===1?'terreas':'sobrados']++;
  if(loja)contagem.lojas++;
  // A base prolonga-se no terreno. A abertura de cada parede termina
  // abaixo da viga do seu próprio pavimento, inclusive sob uma empena.
  frente(0,0,-2.75,Z,w,2.93,0x857466,3);
  frente(0,0,-2.75,-Z,w,h+2.75,pintura);
  for(const s of [-1,1]){
   face(0,p(X*s,-2.75,-Z),p(X*s,-2.75,Z),p(X*s,h,Z),p(X*s,h,-Z),pintura);
   if(borda)for(let j=0;j<pisos;j++)for(const l of [-1,1]){
    const a=X*s+s*.024,b=h-(j+1)*passo+.69;
    const z=l*d*.23;
    face(1,p(a,b,z-.78),p(a,b,z+.78),p(a,b+1.41,z+.78),p(a,b+1.41,z-.78),vidro,7)
   }
  }
  for(let j=0;j<pisos;j++){
   const altura=.18+j*passo;
   for(let k=0;k<vaos;k++){
    const ind=j===0&&loja?6:k===porta&&(j===0||tipo===1)?4:(tipo===2||tipo===3)?7:5;
    frente(0,posicao(k),altura,Z,L,passo,pintura,ind);
    if(borda&&ind>=5){
     const W=L*(ind===6?.91:ind===5?.66:.8),b=altura+(ind===6?.012:.714);
     volume(2,posicao(k),b,Z+.082,W+.16,.087,.201,marfim);
     frente(2,posicao(k),altura+passo*.86,Z+.068,W+.12,.095,acento)
    }
   }
  }
  if(ceramica){
   const A=X+.42,B=Z+.438,top=h+.029,alto=.94+.52*sorte();
   const ponta=tipo===1?A:A*(.31+.25*sorte());
   for(const s of [-1,1]){
    face(0,p(-A,top,s*B),p(A,top,s*B),p(ponta,top+alto,0),p(-ponta,top+alto,0),0xffe9d8,1);
    if(tipo!==1){
     face(0,p(s*A,top,B),p(s*A,top,-B),p(s*ponta,top+alto,0),p(s*ponta,top+alto,0),0xefdac1,1)
    }else{
     face(0,p(s*X,h,-Z),p(s*X,h,Z),p(s*X,top+alto,0),p(s*X,top+alto,0),pintura)
    }
    if(borda)frente(1,0,h-.16,s*B,2*A,.197,0x874128)
   }
   if(borda){
    volume(1,0,h+alto-.038,0,2*ponta,.143,.24,barro);
    topo(1,0,h-.12,0,2*A,2*B,0x63412a)
   }
  }else{
   topo(0,0,h,0,w,d,0xc9bba5,2);
   volume(0,-.18*w,h-.021,-.226*d,.343*w,.68+.42*sorte(),d*.31,0xdad0bc);
   if(borda){
    for(const s of [-1,1]){
     volume(1,0,h-.09,s*Z,w+.22,.37,.211,marfim);
     volume(1,s*X,h-.09,0,.21,.37,d-.15,marfim)
    }
    if(tipo===2){
     volume(1,X*.34,h-.13,-.235*d,1.16,.94,1.24,0xdceaff,14);
     volume(2,0,h+.14,Z+.083,3.91,.45,.23,acento);
     for(let i=0;i<8;i++)frente(2,(i-3.5)*.359,h+.23,Z+.21,.18,.21,marfim)
    }
   }
  }
  if(!borda)return;
  // Piso do alpendre, varanda alta e calha com retorno nos dois lados.
  volume(1,0,-.154,Z+recuo*.5,w+.18,.322,recuo+.04,0xb4a287,2);
  const cobertura=tipo===2?3.03:passo+.037;
  const pt=(x,v)=>p(x,cobertura+.046-v*(loja?.438:.273),Z+v*recuo);
  face(1,pt(-X,1),pt(X,1),pt(X,0),pt(-X,0),0xf6ddbb,loja?12:ceramica?1:2);
  frente(1,0,cobertura-(loja?.67:.396),Z+recuo,w,loja?.23:.133,loja?0x87bea8:acento,loja?12:0);
  if(!loja){
   for(const s of [-1,1])volume(1,s*(X-.28),.16,Z+recuo-.13,.21,cobertura-.36,.23,marfim);
   if(tipo===1){
    frente(1,-acesso*(X-1.14),.18,Z+recuo-.095,1.63,cobertura-.46,0xfff7e4,9)
   }
  }
  if(pisos>1){
   const a=passo+.186;
   volume(1,0,a-.182,Z+.652,w,.187,1.32,marfim);
   frente(1,0,a,Z+1.309,w,.935,0xffffff,8);
   volume(1,0,a+.927,Z+1.309,w+.07,.082,.108,acento);
   for(const s of [-1,1]){
    volume(1,s*(X-.069),a,Z+1.256,.148,1,.136,acento);
    if(tipo===2||loja)frente(2,s*w*.28,a+.83,Z+1.375,1.29,.597,0xfefdee,13)
   }
  }
  if(loja){
   for(let k=0;k<vaos;k++)volume(2,-X+k*L+.062,.163,Z+.055,.145,passo-.12,.18,acento);
   frente(1,0,.182,Z+.073,w,.361,subtom,3)
  }else{
   for(const l of [-1,1]){
    const lado=l===acesso;
    const w1=lado?max(1,X-1.46):X-.072;
    const x1=l*(w1*.5+.042),v=Z+recuo+.305;
    volume(1,x1,-.047,v,w1,.57,.154,subtom,3);
    volume(2,x1,.51,v,w1+.014,.084,.172,marfim);
    frente(2,x1,.584,v,w1,.573,0xece4d8,8);
    volume(2,l*(X-.14),-.043,v,.178,1.29,.193,marfim);
    if(!lado)frente(2,x1,.153,Z+recuo-.21,1.59,.81,0xfefecd,13)
   }
  }
  const junto=p(posicao(porta),2.341,Z+.205);
  pontos.push(...junto)
 }
 function espaco(x,z,w,d){
  if(x+w>=-412&&abs(z)-d<=312)return false;
  if(x+w>-442&&x-w<-410&&abs(z+57)<22+d)return false;
  if(x+w>costa(z)-13||x+w>costa(z+d)-11||x+w>costa(z-d)-11)return false;
  if(ocupados.some(([a,b,c,e])=>abs(x-a)<w+c+.5&&abs(z-b)<d+e+.5))return false;
  return true
 }
 // A superfície termina antes da mureta, sem sobreposição nas esquinas.
 function pavimentar(x0,x1,z0,z1){
  for(let a=x0;a<x1;a+=44)for(let b=z0;b<z1;b+=44){
   const w=min(44,x1-a),d=min(44,z1-b),x=a+w*.5,z=b+d*.5;
   iniciar(x,z);
   forma(x,z,-.142,0).topo(0,0,0,0,w,d,0xffffff,16)
  }
 }
 pavimentar(-519,-411.05,-311.25,311.25);
 pavimentar(-519,5,311.25,490);
 pavimentar(-519,5,-490,-311.25);
 for(let x=-575;x<=189;x+=50)for(let z=-575;z<=575;z+=50){
  if(x> -411&&abs(z)<322)continue;
  const oeste=x===-425&&abs(z)<=325,sul=abs(z)===325&&x>=-425;
  for(const i of [-1,1])for(const j of [-1,1]){
   const px=(oeste?(i>0?-423.2:-437.47):x+i*8.46)+1.37*(sorte()-.5);
   const pz=(sul?Math.sign(z)*(j*z>0?337.47:323.2):z+j*8.46)+1.37*(sorte()-.5);
   const borda=px>-524&&abs(pz)<490&&Math.max(-px-411,abs(pz)-311)<119;
   const h=montanha(px,pz);
   if(h>5.7||!espaco(px,pz,6.722,6.722))continue;
   const frente=oeste&&i>0||sul&&j*z<0;
   iniciar(px,pz);
   if(sorte()<(frente?.047:.115)){
    arborizar(px,pz,sorte()*TAU,sorte()>.6);
    if(borda)arborizar(px-3.61,pz+2.64,sorte()*TAU,sorte()>.62);
    continue
   }
   const modo=sorte(),tipo=modo<.31?0:modo<.52?1:modo<.74?2:modo<.91?3:4;
   const baixo=px> -458&&abs(pz)<373;
   const pisos=tipo===0||tipo===4||tipo===3&&sorte()<.67?1:baixo?2:2+floor(sorte()**2*3);
   const w=7.62+sorte()*3.52,d=7.9+sorte()*2.39;
   const ang=oeste?PI/2:sul?(z>0?PI:0):sorte()<.5?(i===1?PI/2:-PI/2):(j>0?0:PI);
   casa(px,pz,ang,w,d,tipo,pisos,borda);
   if(borda&&sorte()<(frente?.81:.57)){
    const u=(sorte()<.5?-1:1)*(w*.5-.51),v=d*.5+2.529;
    const a=px+cos(ang)*u+sin(ang)*v,b=pz+cos(ang)*v-sin(ang)*u;
    if(espaco(a,b,.96,.96))arborizar(a,b,sorte()*TAU,sorte()<.46)
   }
  }
 }
 // Jardins de esquina, com árvores de portes distintos, e caminhos de
 // acesso às casas. As árvores existentes continuam na mesma posição.
 function muda(x,z,probabilidade){
  if(!espaco(x,z,1.46,1.46))return;
  if(edificacoes.some(([a,b,w,d])=>abs(x-a)<w+1.97&&abs(z-b)<d+1.97))return;
  if(vegetacao.some(([a,b])=>(x-a)**2+(z-b)**2<12.64))return;
  iniciar(x,z);
  arborizar(x,z,sorte()*TAU,sorte()<probabilidade,.96+sorte()*.26)
 }
 function moita(x,z,w,h,ang){
  const {frente}=forma(x,z,-.11,ang);
  frente(0,0,0,0,w,h,escolher([0xd9e38e,0xaac892,0x82c797,0xe6bd76,0x85ac8f]),10);
  forma(x,z,-.11,ang+1.36).frente(1,0,0,0,w*.83,h*1.1,0x9dc199,10)
 }
 function canteiro(x,z,ang,lado){
  iniciar(x,z);
  const {p,topo,frente,volume}=forma(x,z,-.131,ang);
  const w=3.74+sorte()*.74,h=.37+sorte()*.35;
  const ceramica=escolher([0xc68061,0xe6c694,0x7eada0,0xd8c1a1]);
  topo(0,0,.064,0,w,6.1,0xcfde9f,15);
  frente(0,0,0,3.05,w,h,ceramica,3);
  topo(1,0,h,3.05,w+.12,.231,marfim);
  const u=-lado*w*.5;
  face(0,p(u,0,-3.05),p(u,0,3.05),p(u,h,3.05),p(u,h,-3.05),ceramica,3);
  topo(1,u,h+.01,0,.195,6.1,marfim);
  const t=sorte();
  for(let i=0;i<6;i++){
   const a=p((sorte()-.5)*(w-1),0,2.23-i*.88);
   moita(a[0],a[2],1.51+sorte(),.88+1.12*sorte(),ang+sorte()-.5)
  }
  if(t<.4){
   frente(1,0,h-.036,2.938,w-.14,.71,0xffefcf,9);
   topo(1,0,h+.68,2.938,w+.12,.177,marfim)
  }else if(t<.84){
   frente(1,0,h-.09,3.093,1.69,.92,0xfff4e1,13)
  }
  if(t>.49){
   const v=2.75;
   volume(1,u,0,v,.13,4.83,.13,0x33434a);
   volume(1,u-.48*lado,4.8,v,1.15,.104,.121,0x29373b);
   volume(1,u-lado,4.73,v,.68,.146,.298,0x354c4a);
   topo(1,u-lado,4.718,v,.62,.26,0xffdfaa);
   pontos.push(...p(u-lado,4.69,v))
  }
  contagem.canteiros++
 }
 for(const s of [-1,0,1]){
  const ang=s>0?PI:s<0?0:PI/2;
  for(let centro=s?-400:-300;centro<=(s?0:300);centro+=50){
   const {p}=forma(s?centro:-410.8,s?311*s:centro,0,ang);
   for(const lado of [-1,1]){
    const a=p(lado*7.28,0,-(9.9+sorte()*1.4));
    if(espaco(a[0],a[2],3.19,3.19))canteiro(a[0],a[2],ang,lado);
    const palmeira=sorte()<.48?.86:.2;
    for(let d=8.5;d<32;d+=4.72+3.43*sorte()){
     const b=p(lado*(5.96+sorte()*1.78),0,-d-sorte()*1.53);
     muda(b[0],b[2],palmeira)
    }
    for(let k=0;k<2;k++){
     const b=p(lado*(6.5+2.05*sorte()),0,-18.8-10*k+3*sorte());
     if(!espaco(b[0],b[2],1.34,1.34))continue;
     iniciar(b[0],b[2]);
     moita(b[0],b[2],2.31+sorte(),1.76+sorte(),ang+sorte())
    }
   }
  }
 }
 // Galerias térreas nas torres periféricas. A soleira fecha o desnível
 // de 14 cm entre a vitrine e a calçada, inclusive sob a marquise.
 for(const [x,z,w,d] of ocupados){
  const oeste=x< -446&&abs(z)<350;
  const ang=oeste?PI/2:z<0?0:PI,A=oeste?d:w,B=oeste?w:d;
  const {p,topo,volume,frente}=forma(x,z,0,ang);
  iniciar(x,z);
  const acento=escolher(tintas),marquise=1.07+sorte()*.72;
  volume(0,0,-.237,0,2*A+.87,.39,B*2+.9,0x8e8378,2);
  volume(1,0,3.65,B+marquise*.48,2*A+.78,.327,marquise,marfim);
  frente(1,0,3.621,B+marquise,2*A+.72,.228,acento);
  const vaos=Math.round(A*.467);
  for(let i=0;i<=vaos;i++){
   const u=(i/vaos-.5)*(2*A-.407);
   volume(1,u,.12,B+.56,.27,3.58,.51,0xffefd8)
  }
  for(const lado of [-1,1]){
   const u=lado*A*.73;
   volume(1,u,-.21,B+1.226,2.96,.66,.783,acento,3);
   frente(1,u,.3,B+1.259,2.7,1.21,0xd4e899,10);
   frente(1,u,.349,B+1.613,1.146,.911,0xfcfff7,13)
  }
  contagem.galerias++;
  for(let u=-A+2;u<A;u+=4.46+3*sorte()){
   const a=p(u,0,B+2.98+2.24*sorte());
   muda(a[0],a[2],.34)
  }
 }
 // Laterais da Central dos Ventos. O letreiro, os nove indicadores e
 // toda a fachada interativa permanecem na montagem de patio-ventos.js.
 for(const s of [-1,1]){
  const z=-57+s*13.955;
  iniciar(-423.14,z);
  const {frente,volume}=forma(-423.14,z,0,s<0?PI:0);
  frente(1,0,-.21,0,22.94,7.94,0xc9dfd7);
  frente(1,0,.044,.031,22.88,1.31,0x457a7f,3);
  volume(1,0,7.42,0,23.01,.47,.68,0x274953);
  volume(1,0,4.21,.08,22.91,.295,.64,0xb95e31);
  for(let i=0;i<8;i++){
   const u=(i-3.5)*2.82;
   frente(1,u,4.5,.062,2.821,2.95,0x94c1cb,7);
   frente(1,u,1.54,.066,2.56,2.48,0x14394a);
   frente(1,u,1.56,.124,2.58,2.44,0xf9ce92,9);
   volume(1,u-1.41,.014,.108,.188,7.48,.51,0xf6dfb8);
   for(let k=0;k<3;k++)volume(2,u,5.07+k*.79,.19,2.664,.085,.41,0x355660)
  }
  for(let i=0;i<4;i++){
   const x=-414.6-i*5.4,b=z+2.58*s;
   iniciar(x,b);
   moita(x,b,3.51,1.96,.21*s);
   arborizar(x,b,sorte()*TAU,i%2===1,1.12)
  }
 }
 // Um índice dinâmico agrupa as fachadas visíveis de todas as quadras.
 const geo=new T.BufferGeometry();
 geo.setAttribute('position',new T.Float32BufferAttribute(pos,3));
 geo.setAttribute('uv',new T.Float32BufferAttribute(uv,2));
 geo.setAttribute('dadosBairro',new T.Uint8BufferAttribute(atrib,4,true));
 const Indice=pos.length/3>65535?Uint32Array:Uint16Array,partes=[];
 const caixa=new T.Box3(),v=V();
 let inicio=0;
 for(const setores of lotes.values())for(const [n,ind] of setores.entries()){
  if(!ind.length)continue;
  caixa.makeEmpty();
  for(const k of ind)caixa.expandByPoint(v.fromArray(pos,3*k));
  const esfera=caixa.getBoundingSphere(new T.Sphere());
  partes.push({esfera,n,ind:new Indice(ind),inicio});
  inicio+=ind.length
 }
 const indices=new Indice(inicio);
 for(const b of partes)indices.set(b.ind,b.inicio);
 geo.setIndex(new T.BufferAttribute(indices,1).setUsage(T.DynamicDrawUsage));
 geo.computeVertexNormals();geo.computeBoundingSphere();
 pos.length=0;uv.length=0;atrib.length=0;lotes.clear();
 const casas=mesh(geo,fachadas,0,0,0,bairro,false);
 casas.name='Bairros do anel · ruas e alpendres';casas.receiveShadow=false;
 casas.userData.costa57={...contagem,triangulos:inicio/3,setores:partes.length};
 const luzes=new T.BufferGeometry();luzes.setAttribute('position',new T.Float32BufferAttribute(pontos,3));
 const lampadas=new T.Points(luzes,new T.PointsMaterial({map:gaussian,color:0xffbb62,transparent:true,opacity:.54,
  size:1.63,depthWrite:false,blending:T.AdditiveBlending}));
 bairro.add(lampadas);
 const visao=new T.Frustum(),m=new T.Matrix4(),antigo=scene.onBeforeRender;
 const normal=[682,146,64],leve=[395,84,29];
 scene.onBeforeRender=function(gl,cena,cam,...args){
  antigo.call(this,gl,cena,cam,...args);
  if(!fundo.visible)return;
  visao.setFromProjectionMatrix(m.multiplyMatrices(cam.projectionMatrix,cam.matrixWorldInverse));
  const limites=eco?leve:normal,alto=cam.position.y>132;
  let n=0,mudou=false;
  for(const b of partes){
   const r=b.esfera.radius+limites[b.n];
   if(!cam.isArrayCamera&&(!visao.intersectsSphere(b.esfera)||
    !(alto&&b.n===0)&&b.esfera.center.distanceToSquared(cam.position)>r*r)){
    b.inicio=-1;continue
   }
   if(b.inicio!==n){indices.set(b.ind,n);b.inicio=n;mudou=true}
   n+=b.ind.length
  }
  casas.visible=n>0;geo.setDrawRange(0,n);
  if(mudou&&n){geo.index.clearUpdateRanges();geo.index.addUpdateRange(0,n);geo.index.needsUpdate=true}
 };
 let aerea=false;
 function atualizar(t){
  const a=camera.position;
  montes.geometry=!eco&&a.y>10?pisoCompleto:pisoLeve;
  lampadas.visible=noite&&!eco;
  // Em altitude, a visibilidade alcança as quadras além da névoa no nível da pista.
  if(a.y>10||aerea){
   const densidade=.00405+temporalCosta.value*(noite?.00221:.00311);
   scene.fog.density=densidade*(1-.367*suave(10,82,a.y)*(1.-temporalCosta.value));
   aerea=a.y>10;
  }
 }
 return {atualizar};
})();
