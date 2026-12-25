'use strict';
// Interior do Ícaro GT. Só é construído na primeira entrada na cabine.
// A cena tem origem na posição dos olhos. Frente = −Z, altura = +Y.
const cabineOrla=(()=>{
 let interior=null,volante,visor,consoleGT,espelho,telaRe,cameraRe,camadaRe,
     ativa=false,ultimoEspelho=-1,ultimaTela=-1,estadoAnterior='',estadoConsole='',reAnterior=false,
     lado=0,mergulho=0,tempo=0,visibilidades=[];
 const reduzMovimento=matchMedia('(prefers-reduced-motion: reduce)');
 const claro='#70ffe2',cinza='#9cbbca';
 const tinta=flat(0x65ffe0),aço=paint(0x818992,{shininess:65,specular:0x544f49,emissive:0x12151d}),
     piche=paint(0x090d12,{shininess:14,specular:0x15191e,emissive:0x020408}),
     friso=paint(0x262f3c,{shininess:21,specular:0x4f5963,emissive:0x060911}),
     fosco=paint(0x232a34,{shininess:5,specular:0x111421,emissive:0x030408}),
     linhaAcesa=flat(0x45b7b6),corCostura=flat(0xe19937);
 function rect(g,m,x,y,z,w,h,d,r=.01){
  const a=w/2,b=h/2;
  r=Math.min(a,b,r);
  const f=new T.Shape();f.moveTo(-a+r,b);f.lineTo(a-r,b);f.quadraticCurveTo(a,b,a,b-r);
  f.lineTo(a,-b+r);f.quadraticCurveTo(a,-b,a-r,-b);f.lineTo(-a+r,-b);f.quadraticCurveTo(-a,-b,-a,-b+r);
  f.lineTo(-a,b-r);f.quadraticCurveTo(-a,b,-a+r,b);
  return mesh(new T.ExtrudeGeometry(f,{depth:d,bevelThickness:.0013,bevelSize:.0013,bevelSegments:2,curveSegments:4}),m,x,y,z-d/2,g,false);
 }
 function superficie(g,m,x,y,z,w,h){
  const el=mesh(plane,m,x,y,z,g,false);el.scale.set(w,h,1);return el;
 }
 function disco(g,m,x,y,z,r,d){
  const el=mesh(new T.CylinderGeometry(r,r,d,32),m,x,y,z,g,false);el.rotation.x=PI/2;return el;
 }
 function aroCurvo(g,m,x,y,z,r,t){
  return mesh(new T.TorusGeometry(r,t,8,48),m,x,y,z,g,false);
 }
 function texturaTecido(fibra){
  const tex=texture(256,256,(c,w,h)=>{
   c.fillStyle=fibra?'#1d252e':'#24272e';c.fillRect(0,0,w,h);
   if(fibra){
    c.save();c.translate(128,128);c.rotate(-PI/4);
    for(let x=-190;x<195;x+=8)for(let y=-191;y<198;y+=8){
     c.fillStyle=(x+y)%16===-5?'#0e1319':'#131922';c.fillRect(x,y,7,4);
     c.fillStyle='#313741';c.fillRect(x,y,7,1);
    }
    c.restore();
   }else{
    // Grão de couro e perfurações. Aleatoriedade isolada do mundo.
    let n=7437;
    const pixels=c.getImageData(0,0,w,h);
    for(let i=0;i<pixels.data.length;i+=4){
     n=(Math.imul(n,1664525)+1013904223)>>>0;
     const a=(n/4294967296-.5)*23;
     for(let j=0;j<3;j++)pixels.data[i+j]+=a;
    }
    c.putImageData(pixels,0,0);
    for(let x=0;x<w;x+=16)for(let y=0;y<h;y+=16){
      c.fillStyle='#090d10';c.beginPath();c.arc(x+(y%32?4:12),y+8,2.8,0,TAU);c.fill();
      c.fillStyle='#474f57';c.fillRect(x+(y%32?3:11),y+11,2,1);
    }
   }
  });
  tex.repeat.set(fibra?8:6,fibra?1:.74);return tex;
 }
 function tela(g,w,h,x,y,z,largura,altura){
  const map=texture(w,h,()=>{});map.wrapS=map.wrapT=T.ClampToEdgeWrapping;map.generateMipmaps=false;map.minFilter=T.LinearFilter;
  superficie(g,flat(0xffffff,{map}),x,y,z,largura,altura);
  return {map,c:map.image.getContext('2d')};
 }
 function escrita(c,text,x,y,size,color='#f1faff',peso='700'){
  c.fillStyle=color;c.font=peso+' '+size+'px Barlow, Arial, sans-serif';c.textAlign='center';c.textBaseline='middle';c.fillText(text,x,y);
 }
 function faixa(c,x,y,w,h,cor){
  c.fillStyle=cor;c.fillRect(x,y,w,h);
 }
 function curva(c,x,y,r,ini,fim,cor,peso){
  c.lineWidth=peso;c.strokeStyle=cor;c.beginPath();c.arc(x,y,r,ini,fim);c.stroke();
 }
 function mostradores(){
  // Mesmos valores e arredondamentos dos instrumentos externos.
  const v=Math.abs(Math.round(player.v*3.6)),marcha=v<1?'N':player.v<0?'R':String(1+Math.floor(v/26));
  const t=Math.round(player.t),action=boost?'TURBO':cooling?'VENTILAR':braking?'FREIO':player.v<0?'RÉ':'NORMAL';
  const tempTexto=race?.rival?player.t.toFixed(2).replace('.',','):String(t);
  const estado=[v,marcha,tempTexto,action,duelo.nome(),camera.aspect<.65].join('|');
  if(estado===estadoAnterior)return;
  estadoAnterior=estado;
  const cor=t>108?'#ff6b52':t>=95?'#ffba69':claro;
  const c=visor.c,w=1024,h=352;
  const bg=c.createLinearGradient(0,0,0,h);
  bg.addColorStop(0,'#131e2b');bg.addColorStop(.7,'#090f18');bg.addColorStop(1,'#07131a');faixa(c,0,0,w,h,bg);
  // Régua de velocidade, com o último segmento reservado à faixa máxima.
  for(let j=0;j<49;j++){
   const on=j<Math.round(v*49/184);
   faixa(c,65+j*18.4,22,14,22,on?(j>40?'#ff7956':claro):j>40?'#693534':'#284053');
  }
  escrita(c,String(v),512,171,188);
  escrita(c,'KM/H',512,283,46,cinza);
  const a=PI*.784,b=PI*2.216;
  curva(c,258,190,101,a,b,'#233441',10);
  curva(c,258,190,101,a,a+(b-a)*clamp(v/184,0,1),claro,10);
  curva(c,766,190,101,a,b,'#233441',10);
  curva(c,766,190,101,a,a+(b-a)*clamp((player.t-30)/91,0,1),cor,10);
  escrita(c,marcha,258,191,107,boost?'#ffc07b':claro);
  if(camera.aspect>=.65)escrita(c,'MARCHA',258,287,31,cinza);
  escrita(c,tempTexto,766,184,race?.rival?49:78,cor);
  escrita(c,'°C',766,271,41,cinza);
  visor.map.needsUpdate=true;
  const dadosConsole=tempTexto+'|'+action+'|'+duelo.nome();
  if(estadoConsole===dadosConsole)return;
  estadoConsole=dadosConsole;
  const ctx=consoleGT.c;
  faixa(ctx,0,0,720,360,'#06101a');
  faixa(ctx,26,76,668,3,'#334754');
  escrita(ctx,duelo.nome().toUpperCase(),122,42,37);
  escrita(ctx,'TERMODINÂMICA',529,44,31,cinza);
  const color=boost?'#ffaf59':cooling?'#7acafc':cor;
  for(let j=0;j<24;j++){
   faixa(ctx,35+j*27.3,282,21,26,j<Math.round(clamp((player.t-30)/91,0,1)*24)?cor:'#2e4450');
  }
  // Indicador de ventilação e fluxo de calor.
  curva(ctx,117,180,62,0,TAU,'#253f51',6);
  for(let j=0;j<5;j++){
   ctx.save();ctx.translate(117,180);ctx.rotate(j*TAU/5);
   ctx.fillStyle=color;ctx.beginPath();ctx.moveTo(3,10);ctx.quadraticCurveTo(6,39,38,30);ctx.quadraticCurveTo(16,0,4,3);ctx.fill();ctx.restore();
  }
  escrita(ctx,action,446,155,62,color);escrita(ctx,'MOTOR    '+tempTexto+' °C',446,222,38);
  consoleGT.map.needsUpdate=true;
 }
 function construirVolante(couro){
  // Coluna inclinada, aro anatômico com base chata e duas borboletas fixas.
  const haste=group(interior,-.033,-.328,-.505);haste.rotation.x=-.128;
  volante=group(haste);
  const pts=[];
  for(let i=0;i<116;i++){
   const a=i*TAU/116;
   pts.push(V(.179*Math.sin(a),Math.max(-.142,.174*Math.cos(a)),.006*Math.cos(2*a)));
  }
  const path=new T.CatmullRomCurve3(pts,true);
  mesh(new T.TubeGeometry(path,128,.0195,14,true),couro,0,0,0,volante,false);
  for(let s of [-1,1]){
   forma(volante,couro,.17*s,.022,.003,.024,.072,.02).rotation.z=-.164*s;
   rect(haste,aço,.121*s,.039,-.038,.032,.102,.016,.009).rotation.z=-s*.251;
   box(haste,piche,.122*s,.068,-.028,.014,.003,.003);
   if(s>0)box(haste,piche,.122*s,.068,-.028,.003,.014,.003);
   // Armação em Y com aplique acetinado.
   const pts=[[.035*s,.018],[.16*s,.014],[.169*s,-.012],[.092*s,-.044],[.043*s,-.073]];
   vinco(volante,aço,pts,-.007,.016,.003);
   vinco(volante,piche,[[.043*s,.023],[.157*s,.019],[.156*s,-.004],[.079*s,-.036],[.048*s,-.056]],.01,.008,.003);
   for(let i=0;i<3;i++)rect(volante,friso,(.078+i*.021)*s,-.003,.023,.015,.019,.008,.002);
   rect(volante,linhaAcesa,.097*s,.01,.026,.058,.002,.002,.001);
   linha(volante,aço,[[s*.041,-.046,0],[s*.026,-.081,0],[s*.029,-.137,.001]],.011);
  }
  disco(volante,aço,0,-.007,.015,.065,.024);
  disco(volante,piche,0,-.007,.024,.063,.035);
  aroCurvo(volante,friso,0,-.007,.043,.052,.002);
  disco(volante,friso,0,-.007,.042,.041,.005);
  for(let j=-1;j<=1;j++)box(volante,j===1?corCostura:aço,j*.014,-.006,.046,.009,.031,.002,0,0,-.449);
  for(let j=-1;j<=1;j++){
   const banda=mesh(new T.CylinderGeometry(.0205,.0205,j===0?.014:.003,20),corCostura,.012*j,.173,.006,volante,false);
   banda.rotation.z=PI/2-j*.067;
  }
  // Pesponto contínuo sob a dobra interna.
  const costura=[];
  for(let i=-14;i<=14;i++)costura.push([.166*Math.sin(i*.09),.162*Math.cos(i*.09),.015+.006*Math.cos(i*.18)]);
  linha(volante,corCostura,costura,.00091);
  soldar(volante);
 }
 function difusor(x,y,z,a){
  const g=group(interior,x,y,z);g.rotation.y=a;
  disco(g,aço,0,0,0,.066,.027);
  disco(g,piche,0,0,.013,.062,.018);
  aroCurvo(g,linhaAcesa,0,0,.023,.056,.0015);
  for(let j=-2;j<=2;j++)box(g,friso,0,j*.018,.025,Math.sqrt(.054**2-(j*.018)**2)*2,.006,.008,-.19);
  rect(g,aço,0,0,.032,.031,.01,.006,.003);
  soldar(g);
 }
 function painel(){
  const tecido=texturaTecido(false),fibra=texturaTecido(true);
  const couro=paint(0xffffff,{map:tecido,shininess:11,specular:0x33333a,emissive:0x0b0d11});
  const trama=paint(0xffffff,{map:fibra,shininess:39,specular:0x383e44,emissive:0x030508});
  // Capa moldada do painel e moldura dos indicadores.
  rect(interior,fosco,.29,-.478,-.988,1.983,.464,.462,.092);
  rect(interior,piche,.29,-.386,-.784,1.933,.193,.056,.044);
  rect(interior,trama,.29,-.35,-.744,1.937,.098,.011,.031);
  rect(interior,piche,.29,-.23,-.918,1.959,.056,.271,.024);
  box(interior,linhaAcesa,.288,-.298,-.739,1.915,.003,.011);
  box(interior,aço,.288,-.407,-.738,1.915,.006,.012);
  for(let j=0;j<4;j++)box(interior,piche,.255,-.195,-.868-j*.014,1.2,.018,.009,-.26);
  const cluster=group(interior,-.039,-.268,-.664);cluster.rotation.x=-.31;cluster.scale.set(.83,.815,1);
  rect(cluster,piche,0,.001,0,.495,.202,.088,.039);
  rect(cluster,aço,0,0,.043,.466,.17,.009,.026);
  rect(cluster,piche,0,0,.05,.459,.16,.009,.023);
  visor=tela(cluster,1024,352,0,0,.057,.424,.146);
  rect(cluster,fosco,0,.092,.028,.492,.027,.146,.012);
  rect(cluster,piche,0,.084,.083,.472,.011,.05,.005);
  // Console orientado para o motorista.
  const g=group(interior,.355,-.277,-.645);g.rotation.order='YXZ';g.rotation.set(-.279,-.449,0);
  rect(g,piche,0,-.079,0,.326,.378,.069,.026);
  rect(g,aço,0,0,.033,.32,.172,.014,.018);
  rect(g,piche,0,0,.042,.312,.165,.012,.016);
  consoleGT=tela(g,720,360,0,.001,.05,.288,.144);
  for(let j=-2;j<=2;j++){
   disco(g,aço,j*.059,-.127,.044,.019,.015);
   disco(g,piche,j*.059,-.127,.054,.017,.014);
   box(g,j===0?corCostura:tinta,j*.059,-.117,.063,.004,.006,.003);
  }
  soldar(g);soldar(cluster);
  difusor(-.381,-.31,-.527,.53);difusor(.711,-.307,-.568,-.47);
  construirVolante(couro);soldar(interior);
 }
 function estrutura(){
  // Base do para-brisa, teto e montantes A. O capô conserva a cor escolhida.
  const fixo=group(interior);
  casco(fixo,corCarro,[[-2.486,.763,-.467,-.485,-.558],[-2.196,1.019,-.362,-.429,-.58],[-1.563,1.04,-.293,-.348,-.58],[-1.09,.966,-.309,-.302,-.551]]);
  fixo.children[0].position.x=.288;
  for(let s of [-1,1]){
   const x=.288+s*.901;
   const p=[[x,-.274,-1.099],[x-.076*s,-.069,-.711],[x-.155*s,.174,-.32]];
   linha(fixo,piche,p,.064);
   linha(fixo,friso,p.map(([a,b,c])=>[a,b,c+.043]),.046);
   linha(fixo,corCarro,p.map(([a,b,c])=>[a+.052*s,b,c-.025]),.025);
   box(fixo,piche,x,-.389,-.634,.248,.329,1.287);
   box(fixo,linhaAcesa,x-.125*s,-.247,-.61,.004,.005,1.17);
   const w=[[x-.08*s,-.225,-1.043],[.288+s*.55,-.223,-1.119],[.288+.052*s,-.214,-1.121]];
   linha(fixo,piche,w,.011);
  }
  box(fixo,piche,.19,.242,-.273,1.941,.102,.321,-.211);
  box(fixo,fosco,.19,.22,-.326,1.938,.055,.132,-.211);
  soldar(fixo);
 }
 function retrovisor(){
  // Câmera dedicada. A imagem espelhada preserva a esquerda do piloto.
  camadaRe=new T.WebGLRenderTarget(512,144,{depthBuffer:true,stencilBuffer:false});
  camadaRe.texture.colorSpace=T.SRGBColorSpace;
  cameraRe=new T.PerspectiveCamera(26,512/144,.16,1400);
  const vidroRe=flat(0xffffff,{map:camadaRe.texture,fog:false});
  espelho=group(interior);
  rect(espelho,piche,0,0,0,.272,.087,.019,.014);
  rect(espelho,friso,0,0,.01,.263,.08,.006,.009);
  const retro=superficie(espelho,vidroRe,0,0,.018,.25,.07);
  retro.scale.x*=-1;
  box(espelho,piche,0,.092,-.013,.029,.147,.022);
  box(espelho,linhaAcesa,0,-.039,.016,.023,.0015,.001);
  soldar(espelho);
  // Em marcha ré, a mesma câmera cobre o campo de visão abaixo do horizonte.
  telaRe=group(interior);
  rect(telaRe,piche,0,0,0,.331,.103,.005,.009);
  const t=superficie(telaRe,vidroRe,0,0,.006,.317,.089);t.scale.x*=-1;
  for(let s of [-1,1]){
   box(telaRe,corCostura,.086*s,-.029,.008,.045,.002,.001);
   box(telaRe,corCostura,.107*s,-.017,.008,.002,.021,.001,0,0,s*.42);
  }
  soldar(telaRe);
 }
 function inicializar(){
  interior=group();interior.name='Ícaro GT · interior';interior.visible=false;
  estrutura();painel();retrovisor();
  // A cabine não altera as sombras da pista nem recebe sombras através do teto.
  interior.traverse(n=>{if(n.isMesh)n.castShadow=n.receiveShadow=false});
 }
 function refletir(re){
  const px=player.x+Math.sin(player.yaw)*2.23,pz=player.z+Math.cos(player.yaw)*2.23;
  cameraRe.position.set(px,carro.position.y-.008+(re?.941:1.195),pz);
  cameraRe.rotation.set(re?-.147:-.041,player.yaw+PI,0,'YXZ');
  cameraRe.updateMatrixWorld();
  const old=renderer.getRenderTarget(),auto=renderer.shadowMap.autoUpdate,atualizar=renderer.shadowMap.needsUpdate;
  try{
   interior.visible=false;
   renderer.shadowMap.autoUpdate=false;renderer.shadowMap.needsUpdate=false;
   renderer.setRenderTarget(camadaRe);renderer.render(scene,cameraRe);
  }finally{
   renderer.setRenderTarget(old);renderer.shadowMap.autoUpdate=auto;renderer.shadowMap.needsUpdate=atualizar;
   interior.visible=true;
  }
  ultimoEspelho=tempo;
 }
 function sair(){
  interior.visible=false;
  // Uma troca na garagem pode chegar antes do primeiro quadro fora da cabine.
  // Nesse caso o seletor já tornou visível a carroceria escolhida e seus eixos.
  const carroceria=o=>o===chassi||o.userData.auroraGT||o.userData.dunaRS;
  const trocou=carro.children.some(o=>o.visible&&carroceria(o));
  for(const [obj,prev] of visibilidades){
   if(trocou&&(carroceria(obj)||rodas.some(r=>r.parent===obj)))continue;
   obj.visible=prev
  }
  visibilidades.length=0;
  camera.fov=(camera.aspect<1?72:57)+(walking?0:Math.min(9,Math.abs(player.v)*.22)+(boost?6:0));camera.updateProjectionMatrix();
  document.body.classList.remove('cockpit');ativa=false;
 }
 function atualizar(usar,dt){
  if(!usar||walking||intro||showroom||photoTime>0){
   if(ativa)sair();
   return;
  }
  if(!ativa){
   if(!interior)inicializar();
   ativa=true;interior.visible=true;
   document.body.classList.add('cockpit');
   // Preserva os faróis da cena. Não apaga as escolhas de personalização.
   for(const el of carro.children){
    if(el===headlight||el===headlight.target)continue;
    visibilidades.push([el,el.visible]);el.visible=false;
   }
   lado=mergulho=0;volante.rotation.z=0;
   ultimoEspelho=ultimaTela=-1;estadoAnterior='';
  }
  vidro87.cabine(interior,duelo.nome()==='Ícaro GT');
  tempo+=dt;
  const p=player,estreita=camera.aspect<.95,pequena=camera.aspect<.65;
  const re=p.v<-.38,andando=Math.abs(p.v),desvio=reduzMovimento.matches||comandos90.leve?0:1;
  const sintonia=1-Math.exp(-dt*10);
  lado=mix(lado,p.steer*Math.min(1,andando/18),sintonia);
  mergulho=mix(mergulho,braking?-.008:boost?.009:accelerating?.004:0,sintonia);
  const deslocamento=pequena?-.249:-.289,altura=1.136+carro.position.y-.008;
  const x=p.x+Math.cos(p.yaw)*deslocamento+Math.sin(p.yaw)*.178,
      z=p.z-Math.sin(p.yaw)*deslocamento+Math.cos(p.yaw)*.178;
  interior.position.set(x,altura,z);interior.rotation.y=p.yaw;
  volante.rotation.z=mix(volante.rotation.z,p.steer*.534,1-Math.exp(-dt*17));
  corCostura.color.copy(corCarro.color).lerp(badge.color,.095);
  const vibra=desvio*(shake*.085*Math.sin(tempo*98)+Math.min(andando/33,1)*.0018*Math.sin(tempo*39));
  const assento=pequena?.033:0;
  camera.position.set(x-Math.cos(p.yaw)*assento,altura+vibra,z+Math.sin(p.yaw)*assento);
  camera.rotation.set(-.155+desvio*mergulho-lift,p.yaw+desvio*lado*.031+orbit,-desvio*lado*.015,'YXZ');
  camera.fov=(estreita?72:62)+desvio*(Math.min(4,andando*.083)+(boost?2:0));camera.updateProjectionMatrix();camera.updateMatrixWorld();
  if(tempo-ultimaTela>.048){mostradores();ultimaTela=tempo}
  espelho.position.set(.205,.11,-.512);espelho.scale.setScalar(.81);espelho.rotation.set(.052,-.161,-.019,'YXZ');
  espelho.visible=camera.aspect>=1.34&&!re;
  telaRe.visible=re;telaRe.position.set(-assento,estreita?.132:.126,estreita?-.467:-.513);
  telaRe.scale.setScalar(pequena?Math.min(1,camera.aspect*1.68):1);
  if((re||espelho.visible)&&(re!==reAnterior||tempo-ultimoEspelho>(re?.067:eco?.33:.143)))refletir(re);
  reAnterior=re;
 }
 return {atualizar,get interior74(){return ativa?interior:null},get angulo74(){return volante?.rotation.z||0}};
})();
