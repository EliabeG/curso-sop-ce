'use strict';
// Só os lotes rígidos e opacos de mundo.js. As cores e transformações de
// origem continuam disponíveis, inclusive ao alternar a câmera ou o reflexo.
const recorte37=(()=>{
 const fonte=[],quadro=new T.Frustum(),m=new T.Matrix4();
 function preparar(lote){
  if(!lote.boundingSphere)lote.computeBoundingSphere();
  const matriz=lote.instanceMatrix.array.slice(),cor=lote.instanceColor.array.slice();
  const n=lote.count,quadras=new Map(),grupos=[];
  const tmp=new T.Box3();
  if(!lote.geometry.boundingBox)lote.geometry.computeBoundingBox();
  for(let j=0;j<n;j++){
   m.fromArray(matriz,j*16);
   const chave=Math.floor(m.elements[12]/24)+':'+Math.floor(m.elements[14]/24);
   if(!quadras.has(chave))quadras.set(chave,{origens:[],caixa:new T.Box3()});
   const grupo=quadras.get(chave);grupo.origens.push(j);
   grupo.caixa.union(tmp.copy(lote.geometry.boundingBox).applyMatrix4(m))
  }
  for(const g of quadras.values()){
   const area=g.caixa.getBoundingSphere(new T.Sphere());
   area.radius+=.005;
   const mat=new Float32Array(g.origens.length*16),rgb=new Float32Array(g.origens.length*3);
   for(let i=0;i<g.origens.length;i++){
    const k=g.origens[i];
    mat.set(matriz.subarray(16*k,16*k+16),16*i);
    rgb.set(cor.subarray(3*k,3*k+3),3*i)
   }
   grupos.push({area,mat,rgb,indice:-1})
  }
  lote.instanceColor.setUsage(T.DynamicDrawUsage);
  lote.instanceMatrix.setUsage(T.DynamicDrawUsage);
  fonte.push({lote,n,grupos})
 }
 function selecionar(f,visao,luz){
  const {lote,grupos}=f;
  let tamanho=0,alterou=false;
  for(const g of grupos){
   if(visao&&!visao.intersectsSphere(g.area)&&!(luz&&luz.intersectsSphere(g.area))){
    g.indice=-1;continue
   }
   if(g.indice!==tamanho){
    lote.instanceMatrix.array.set(g.mat,tamanho*16);
    lote.instanceColor.array.set(g.rgb,tamanho*3);
    g.indice=tamanho;alterou=true
   }
   tamanho+=g.rgb.length/3
  }
  lote.count=tamanho;
  if(alterou)lote.instanceMatrix.needsUpdate=lote.instanceColor.needsUpdate=true
 }
 function aplicar(cam){
  const sol=renderer.shadowMap.enabled&&sun.castShadow&&sun.visible;
  // A cena já atualizou as matrizes globais. Manter também todo objeto
  // que pode lançar sombra na região iluminada, mesmo às costas do jogador.
  if(sol)sun.shadow.updateMatrices(sun);
  quadro.setFromProjectionMatrix(m.multiplyMatrices(cam.projectionMatrix,cam.matrixWorldInverse));
  for(const f of fonte)selecionar(f,cam.isArrayCamera?null:quadro,sol&&f.lote.castShadow?sun.shadow.getFrustum():null)
 }
 function instalar(){
  if(fonte.length)return;
  for(const o of scene.children)if(o.userData?.urbano37)preparar(o);
  const antes=scene.onBeforeRender;
  scene.onBeforeRender=function(gl,cena,cam,...resto){
   antes.call(this,gl,cena,cam,...resto);
   frota56.atualizar(cam);
   matrizGT56.atualizar(cam);
   distritos56.atualizar(cam);
   aplicar(cam)
  }
 }
 return {instalar,aplicar,selecionar,preparar,get lotes(){return fonte}}
})();
