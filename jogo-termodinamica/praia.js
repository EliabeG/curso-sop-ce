'use strict';
const praiaFeira=(()=>{
 const x=23.85,y=-.11,grupos=[],{fichas}=cadernetaFeira;
 function montar(i){
  if(grupos[i])return grupos[i];
  const pai=group(scene,x,y,fichas[i].z);pai.rotation.y=PI/2;
  const banca=criarBarraca(pai,i),pessoa=criarFeirante(pai,i),mesa=bancadaFeira(pai,i);
  return grupos[i]={pai,banca,pessoa,mesa,oi:0}
 }
 function atualizar(t,estrelas,emCena=-1,tempo=0,gesto=0,valor=0,m=130,servir=false){
  for(let i=0;i<3;i++){
   const f=fichas[i],dist=Math.hypot(camera.position.z-f.z,camera.position.x-x,camera.position.y-1);
   const perto=dist<(eco?52:89),foco=emCena===i;
   if(!perto&&!foco){if(grupos[i])grupos[i].pai.visible=false;continue}
   const g=montar(i);
   g.pai.visible=true;
   g.banca.animar(t,noite,estrelas[i]>0);
   g.pessoa.root.visible=dist<(eco?16:28)||foco;
   g.mesa.raiz.visible=dist<13||foco;
   const proximo=walking&&emCena<0&&player.x>16&&player.x<x&&Math.abs(player.z-f.z)<4;
   g.oi=mix(g.oi,proximo?.55+.45*Math.sin(t*1.7):0,.1);
   const acao=foco&&i===0&&servir?{v:valor,m}:null;
   const progresso=g.pessoa.root.visible?g.pessoa.animar(t,foco?gesto:0,foco?clamp((1.64-tempo)*1.63,0,1):g.oi,acao):undefined;
   if(g.mesa.raiz.visible)g.mesa.animar(t,foco?valor:0,m,progresso)
  }
 }
 function livre(xp,zp){return Math.abs(xp-x)>1.52||fichas.every(f=>Math.abs(zp-f.z)>2.21)}
 function ver(i,u,ajuste,dx=0,dy=0){
  const f=fichas[i],v=clamp(u,0,1),p=v*v*(3-2*v);
  camera.clearViewOffset();camera.aspect=innerWidth/innerHeight;
  const retrato=innerWidth<760&&innerHeight>innerWidth;
  const longe=retrato?1.28:1;
  const alvo=V(x+mix(0,i?-.747:-.708,ajuste),y+mix(1.445,i?1.139:1.228,ajuste),f.z);
  const d=mix(mix(5.1,2,p),i?.736:.805,ajuste)*longe;
  const ang=mix(-.24,.057,p)+.2*ajuste;
  camera.position.set(alvo.x-d*Math.cos(ang),y+mix(mix(1.55,1.475,p),1.77,ajuste),alvo.z+d*Math.sin(ang));
  camera.lookAt(alvo);
  camera.fov=mix(mix(48,34,p),i?37:41,ajuste)*(retrato?1.54:1);
  if(dx||dy)camera.setViewOffset(innerWidth,innerHeight,dx,dy,innerWidth,innerHeight);
  camera.updateProjectionMatrix();camera.updateMatrixWorld();
  return camera.position.distanceTo(alvo)
 }
 return {ver,atualizar,livre,x}
})();
