'use strict';
// Rota Fria. O trecho guiado reserva a Beira-Mar. No passeio de recompensa
// a direção volta a usar a malha e os veículos reais da cidade.
const via46=(()=>{
 let van,portais,contramao;
 function construir(){
  if(van)return;
  const anterior=seed;
  try{
   van=geada46.criar();scene.add(van.raiz);van.raiz.visible=false;
   portais=comboio46.secoes.map(s=>{
    const g=group(scene,0,0,257-s),t=flat(0x61ffe4),aro=flat(0x0c3146),cor=flat(0xeafaff);
    for(const j of [-1,1]){
     box(g,t,2.13*j,.044,0,.085,.036,4.5);
     box(g,cor,2.13*j,.052,2.24,.17,.045,.22);
     for(let i=0;i<3;i++)box(g,t,j*.63,.053,-1.31+i*1.3,1.53,.034,.17,0,-j*.54);
     // Sensores fora da pista. O portal é demarcado no pavimento.
     const suporte=group(g,0,0,0);
     suporte.name='sensor'+j;
     box(suporte,aro,0,.98,0,.16,1.96,.16);
     box(suporte,aro,0,2.19,0,.61,.71,.23);
     for(let i=0;i<3;i++)box(suporte,t,0,2.05+.15*i,.13,.41,.066,.05);
    }
    return {g,t}
   });
   contramao=Array.from({length:8},(_,i)=>{
    const c=frota56.auxiliar(frota[(i*7+4)%frota.length],176+i);
    c.userData.lente46=c.children.find(k=>k.material===farolApagado);
    c.rotation.y=Math.PI;c.visible=false;scene.add(c);return c
   })
  }finally{seed=anterior}
 }
 function ocultar(){
  if(headlight.parent!==carro){carro.add(headlight,headlight.target);headlight.position.set(0,.77,-2.3)}
  van.raiz.visible=false;portais.forEach(a=>a.g.visible=false);
  contramao.forEach(a=>a.visible=false)
 }
 function porFaixa(d){
  for(const [j,a] of portais.entries()){
   const l=(1+j+(d.i===1?1:0))%2;a.g.position.x=comboio46.faixa(l);
   for(const s of [-1,1])a.g.getObjectByName('sensor'+s).position.x=10.29*s-a.g.position.x;
   const k=comboio46.secoes[j]-d.s;
   a.g.visible=k<88&&k>-13;
   a.t.color.setHex(d.marcas[j]===false?0xff674d:d.marcas[j]?0xe6ffba:0x42ffe6)
  }
 }
 function ambiente(f,dt){
  const livre=f.livre,d=f.d,emPista=f.fase==='jogo'||f.fase==='pre';
  const exibicao=!emPista&&!livre,frente=exibicao?139:246-d.s;
  if(livre){
   van.raiz.position.set(player.x,.014,player.z);van.raiz.rotation.y=player.yaw;
   van.animar(dt,player.v,0,braking,noite||chuvaNaRua()>.33,false)
  }else{
   van.raiz.position.set(exibicao?3.02:d.van,.014,frente);van.raiz.rotation.y=exibicao?0:d.angulo;
   van.animar(dt,exibicao?0:d.v,exibicao?0:d.pisca,exibicao||d.v<d.anteriorV-.01,noite||chuvaNaRua()>.33,exibicao||f.ligada);
   d.anteriorV=d.v
  }
  van.raiz.visible=true;
  if(emPista&&!livre)porFaixa(d);else portais.forEach(a=>a.g.visible=false);
  for(let j=0;j<contramao.length;j++){
   const c=contramao[j],z=308-((620+77.5*j-f.rua*(9+(j%2)*2))%620+620)%620;
   c.visible=!livre&&!exibicao&&z<298&&z>-299&&Math.abs(z-player.z)<141;
   if(c.visible){c.position.set(j%2?-2.58:-7.18,.014,z);if(c.userData.lente46)c.userData.lente46.material=noite||chuvaNaRua()>.33?farol:farolApagado}
  }
  carro.visible=emPista&&!livre;
  if(carro.visible){
   carro.position.set(player.x,.012,player.z);carro.rotation.y=player.yaw;
   chassi.rotation.z=-player.steer*.035;chassi.rotation.x=braking?-.017:.008;
   for(const r of rodas)r.rotation.x-=d.v*dt/.364;
   for(const l of brilhos)l.material.opacity=braking?.48:noite?.23:.087;
   freio.color.set(braking?0xff8577:0xff2532)
  }
  const condutor=livre?van.raiz:carro;
  if(headlight.parent!==condutor){
   condutor.add(headlight,headlight.target);
   headlight.position.set(0,livre?.92:.77,livre?-2.78:-2.3)
  }
  headlight.intensity=condutor.visible&&noite?(livre?210:165):0;
  camera.zoom=1;
  const p=player,vertical=innerWidth<720&&innerHeight>=innerWidth;
  const aspect=innerWidth/innerHeight;
  if(exibicao){
   const r=movimentoSuave.matches?0:.083*Math.sin(f.rua*.32);
   const ang=(f.vista===1?2.46:.77)+r;
   const dist=vertical?11.4:aspect<1.18?11.7:9.15;
   camera.position.set(3.02+dist*Math.sin(ang),vertical?3.06:2.05,139+dist*Math.cos(ang));
   camera.fov=vertical?63:44;
   const centro=vertical?.5:Math.min(.805,.5+.5*Math.min(.52,446/innerWidth));
   const v=vertical?.19:.503;
   camera.setViewOffset(innerWidth,innerHeight,(.5-centro)*innerWidth,(.5-v)*innerHeight,innerWidth,innerHeight);
   camera.lookAt(3.02,1.52,139)
  }else{
   if(camera.view?.enabled)camera.clearViewOffset();
   const a=livre?p.yaw:0,vista=f.vista;
   const alt=vista===1?6.45:livre?4.2:vertical?3.75:3.12;
   const largo=vista===1?10.32:livre?9.86:vertical?8.47:7.39;
   const seguir=livre?p.x:p.x*.73+d.van*.27;
   camera.position.set(seguir+largo*Math.sin(a),alt,p.z+largo*Math.cos(a));
   camera.fov=(vertical?69:54)+(vista===1?2:0);
   camera.lookAt(seguir-8*Math.sin(a),vista===1?.89:livre?1.63:1.16,p.z-8*Math.cos(a))
  }
  camera.updateProjectionMatrix();camera.updateMatrixWorld();
  for(let j=0;j<contramao.length;j++)if(contramao[j].visible)
   frota56.trajeto(contramao[j],f.rua*(9+(j%2)*2));
 }
 function rodar(dt){
  const p=player,k=keys;
  const gas=Number(k.has('KeyW')||k.has('ArrowUp'))-Number(k.has('KeyS')||k.has('ArrowDown'));
  const volante=Number(k.has('KeyA')||k.has('ArrowLeft'))-Number(k.has('KeyD')||k.has('ArrowRight'));
  p.steer=mix(p.steer,volante,1-Math.exp(-dt*6.85));
  braking=k.has('Space')||p.v*gas<0;accelerating=!!gas&&!braking;
  const anterior=p.v;
  p.v=clamp(desafioGT.acelerar(anterior,75,gas,k.has('Space'),braking,false,true,dt),-8,26);
  const {x,z}=desafioGT.mover(p,false,dt),u=-Math.sin(p.yaw),v=-Math.cos(p.yaw);
  let bateu=false;
  for(const r of [-1.58,0,1.58]){
   const a=x+u*r,b=z+v*r;
   if(a>8.76||a< -409.15||Math.abs(b)>309.27||borders.some(o=>Math.abs(a-o.x)<o.w+6.12&&Math.abs(b-o.z)<o.d+6.12))bateu=true;
   for(const o of traffic){
    if(o.retorno||!o.car.visible)continue;
    const ax=a-o.car.position.x,az=b-o.car.position.z;
    if(Math.abs(ax)>4.6||Math.abs(az)>4.6)continue;
    const c=Math.cos(o.ang),s=Math.sin(o.ang);
    if(Math.abs(c*ax-s*az)<2.04&&Math.abs(s*ax+c*az)<3.34&&(u*ax+v*az)*p.v<0)bateu=true
   }
  }
  if(!bateu){p.x=x;p.z=z}
  else{if(Math.abs(p.v)>5)efeito('impacto');p.v*=-.13;p.slip=0}
  moverTransito(dt)
 }
 function refletir(projetar){
  if(!van?.raiz.visible)return;
  projetar(van.raiz,false,braking);
  for(const c of contramao)if(c.visible)projetar(c,false,false)
 }
 return {construir,ocultar,ambiente,rodar,refletir,get carroceria(){return van?.raiz}}
})();
