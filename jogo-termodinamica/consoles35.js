'use strict';
const consoles35=(()=>{
 const B=balanco35;
 function criar(sala){
  const lista=[],corpo=group(sala),vazios=group(corpo);
  const mapa=new Map(),escala=V();
  const metal=paint(0xffffff,{shininess:55,specular:0x9bb0b5});
  const redondo=new T.CylinderGeometry(1,1,1,24);
  function montar(n){
   const p=B.postos[n],base=group(corpo,p.x-1.02*Math.sin(p.yaw),0,p.z-1.02*Math.cos(p.yaw));
   base.rotation.y=p.yaw;base.updateMatrixWorld();
   function peca(g,cor,x,y,z,w,h,l,angulo=0,mat=metal){
    const chave=g.uuid+mat.uuid;
    if(!mapa.has(chave))mapa.set(chave,{g,mat,itens:[]});
    const m=new T.Matrix4().makeRotationX(angulo).scale(escala.set(w,h,l)).setPosition(x,y,z);
    mapa.get(chave).itens.push([m.premultiply(base.matrixWorld),cor])
   }
   const b=(...a)=>peca(cube,...a),c=(...a)=>peca(redondo,...a);
   b(0x172938,0,.19,-.48,2.1,.42,1.7);
   b(0x285563,0,1.15,-.46,1.65,1.95,1.24);
   b(0x18252e,0,1.33,.17,1.52,1.44,.16);
   b(0x394858,0,1.42,.26,1.37,1.18,.06);
   b(0x111d23,0,1.61,.3,1.24,.56,.05);
   for(let x of [-.84,.84]){
    b(0xf8ab26,x,1.1,.1,.086,1.94,.12);b(0x283641,x,.56,.17,.09,.56,.035);
    for(let j=0;j<6;j++)b(0x0b1a1e,x,1.07+j*.166,.17,.09,.061,.025);
    c(0xa54521,x*1.06,1,-.85,.16,2.65,.16);
    for(const y of [.12,1.85,2.25])c(0x728092,x*1.06,y,-.85,.21,.12,.21)
   }
   for(let i=0;i<7;i++)b(0x101e28,0,.37+.046*i,.19,1.19,.019,.05);
   b(0xffb128,0,2.12,-.2,1.97,.09,1.3);
   b(0x16232d,0,2.21,-.04,.95,.13,.48);
   for(let i=0;i<5;i++){
    const x=-.57+i*.115;c(i===4?0xff6335:0x8ea1a5,x,1.11,.324,.046,.07,.046,Math.PI/2);
    b(0xffd78b,x,.969,.311,.065,.02,.028)
   }
   for(const x of [-.697,.697])for(const y of [.69,1.97])c(0x9ab7b9,x,y,.267,.03,.052,.03,Math.PI/2);
   c(0x141b26,.35,1.066,.31,.137,.094,.137,Math.PI/2);
   const roda=group(base,.35,1.066,.426),mat=paint(0xfb4824);
   mesh(new T.TorusGeometry(.179,.027,9,30),mat,0,0,0,roda);
   for(const a of [0,Math.PI/2])box(roda,mat,0,0,0,.025,.34,.023,0,0,a);
   const luz=flat(0x42515c),led=mesh(cube,luz,0,2.34,-.04,base,false);led.scale.set(.81,.13,.3);
   const tela=texture(512,224,()=>{}),m=mesh(plane,flat(0xffffff,{map:tela}),0,1.61,.328,base,false);m.scale.set(1.17,.512,1);
   const toa=mesh(plane,flat(0xffffff,{map:texture(256,110,()=>{}),transparent:true,depthWrite:false}),0,2.91,-.09,base,false);toa.scale.set(2.54,1.09,1);
   const halo=new T.Sprite(new T.SpriteMaterial({map:texture(96,96,c=>{
    const g=c.createRadialGradient(48,48,0,48,48,46);g.addColorStop(0,'white');g.addColorStop(.25,'#fff6');g.addColorStop(1,'#fff0');c.fillStyle=g;c.fillRect(0,0,96,96)
   }),depthWrite:false,transparent:true,blending:T.AdditiveBlending}));base.add(halo);halo.position.set(0,2.34,.22);
   lista.push({base,roda,luz,tela,toa,halo})
  }
  for(let n=0;n<5;n++)montar(n);
  for(const {g,mat,itens} of mapa.values()){
   const m=new T.InstancedMesh(g,mat,itens.length);
   itens.forEach(([x,cor],i)=>{m.setMatrixAt(i,x);m.setColorAt(i,new T.Color(cor))});
   m.castShadow=m.receiveShadow=true;vazios.add(m)
  }
  mapa.clear();
  function atualizar(d,t,reduzido,modo){
   lista.forEach(({roda,luz,tela,toa,halo},i)=>{
    const ativo=i===d.etapa,ok=d.ligadas[i],q=d.questoes[i],cor=ok?'#58ffe0':ativo?'#ffad32':'#8195a4';
    const k=ok?q.opcoes.indexOf(q.certa):ativo?d.indice:q.inicial;
    const estado=[cor,k,d.n,q.erros,modo==='painel'].join('-');
    roda.rotation.z=k*2.13+(ok&&!reduzido?.021*Math.sin(t*4):0);
    halo.visible=ok||ativo;halo.scale.set(2.24,.93,1);halo.material.opacity=ok?.46:reduzido?.6:.52+.28*Math.sin(t*4);
    toa.visible=modo!=='painel'&&modo!=='prova';toa.position.y=2.91+(!reduzido&&ativo?.07*Math.sin(t*3):0);
    if(tela.userData.chave===estado)return;
    tela.userData.chave=estado;
    luz.color.set(cor);halo.material.color.set(cor);
    const c=tela.image.getContext('2d');
    c.fillStyle='#031923';c.fillRect(0,0,512,224);c.fillStyle=cor;c.font='bold 36px Arial';c.fillText('0'+(i+1)+' / '+q.nome.toUpperCase(),19,44);
    c.font='bold 69px Arial';c.fillStyle='#f5ffff';c.fillText(ok||ativo&&modo==='painel'?B.valor(q,k):ativo?'REGULAR':'ESPERA',17,130,480);
    for(let j=0;j<20;j++){c.fillStyle=j<1+18*k/(q.opcoes.length-1)?cor:'#143641';c.fillRect(18+24*j,165,18,33)}
    tela.needsUpdate=true;
    const mapa=toa.material.map,b=mapa.image.getContext('2d');b.clearRect(0,0,256,110);
    b.fillStyle='#06141f';b.beginPath();b.roundRect(1,2,254,92,14);b.fill();
    b.lineWidth=4;b.strokeStyle=cor;b.stroke();b.textAlign='center';b.font='bold 52px Arial';b.fillStyle=cor;b.fillText((ok?'✓ ':'0'+(i+1)+' ')+q.nome.toUpperCase(),128,64,230);
    if(ativo){b.beginPath();b.moveTo(108,93);b.lineTo(148,93);b.lineTo(128,110);b.fill()}mapa.needsUpdate=true
   })
  }
  return {atualizar,lista}
 }
 return {criar}
})();
