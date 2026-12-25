'use strict';
// Ícaro GT. Um único conjunto de cubos recebe o giro e o esterço.
// Os dois níveis de detalhe não podem ser desenhados simultaneamente.
const matrizGT56=(()=>{
 const leves=[],perto=[],eixos=[],ultimo=V(),luzes=[],vidros=[];
 let modelo,alto=false,falha='',suportes,vidroModelo;
 // A normal do plano do aro aponta para o condutor. Ângulo positivo
 // em radianos eleva a mão direita. O chamador fornece o valor já filtrado.
 const eixoAro74=V(0,.045,.148).normalize();
 let anguloAro74=0;
 function girarAro74(rad){
    if(!Number.isFinite(rad))return false;
    anguloAro74=rad;
    const a=modelo?.aro74;
    if(!a)return false;
    a.quaternion.setFromAxisAngle(eixoAro74,rad);
    return true
 }
 const orig=(o)=>o&&o.isMesh&&!o.userData.kit55&&o!==icaro56.condutor;
 for(const o of [...chassi.children,...asa.children])if(orig(o))leves.push(o);
 for(const roda of rodas){
    const eixo=roda.parent;
    eixos.push({eixo,roda,pos:eixo.position.clone(),centro:null});
    for(const o of [...roda.children,...eixo.children])if(orig(o))leves.push(o)
 }
 function lote(p,o){
    o.userData.blender56=true;
    p.add(o);perto.push(o);
 }
 function trocar(q){
    if(!modelo||alto===q)return;
    alto=q;
    for(const o of leves)o.visible=!alto;
    for(const o of perto)o.visible=alto;
    for(const {eixo,pos,centro} of eixos){
      eixo.position.copy(alto?centro:pos);
      for(const filho of eixo.children)if(filho.userData.ancora55)filho.position.x=alto?filho.userData.ancora55-eixo.position.x:0;
    }
    asa.position.y=alto?1.024:.998;
    asa.rotation.x=alto?clamp(asa.rotation.x,-.146,0):0;
    suportes.visible=alto&&asa.visible;
    for(let i=0;i<luzes.length;i++){
      const {o,original}=luzes[i];
      if(!alto){o.position.copy(original);continue}
      const x=Math.abs(original.x)<.65?.538:.711;
      o.position.x=Math.sign(original.x)*x;
      o.position.y=.322;
    }
    carro.updateMatrixWorld(true)
 }
 function atualizar(cam){
    if(!modelo||!carro.visible||!chassi.visible)return;
    let f=clamp((cam.zoom||1)*.7/Math.tan(cam.fov*PI/360),.7,2.2);
    const lim=(eco?18:33)*f*(alto?1.09:1);
    trocar(cam.position.distanceToSquared(ultimo.setFromMatrixPosition(carro.matrixWorld))<lim*lim);
    if(alto){
      suportes.visible=asa.visible;
      for(const v of vidros)if(v.material!==icaro56.vidroGT.material)v.material=icaro56.vidroGT.material
    }
 }
 async function instalar(){
    const gt=await moldeGT56.montar(dadosPista56,envMap,true);
    if(gt.rodas.length!==4||gt.direcao.length!==2||!gt.suportes||gt.faces<80000)throw Error('Distribuição incorreta de peças');
    const mapa=new Map();
    for(const grupo of [gt.mats.vidro,gt.mats.lentes])grupo.forceSinglePass=true;
    const multi=(opcoes={})=>paint(0xffffff,{vertexColors:true,side:T.DoubleSide,shininess:34,...opcoes});
    const ferro=multi({shininess:82,specular:0xc2cdda,envMap,reflectivity:.27});
    const fibra=multi({shininess:65,specular:0xb8bdca,envMap,reflectivity:.16});
    const fosco=multi({shininess:13,specular:0x28252b});
    const lanterna=flat(0xffffff,{side:T.DoubleSide,vertexColors:true});
    const lente=multi({transparent:true,opacity:.136,depthWrite:false,shininess:91,envMap,reflectivity:.14});
    lente.forceSinglePass=true;
    const materiais={pintura:corCarro,aro,vidro:icaro56.vidroGT.material,lentes:lente,
      metal:ferro,freio,farol:lanterna,pneu:fosco,carbono:fibra,cabine:fosco,re:luzRe};
    for(const [k,m] of Object.entries(gt.mats)){
       const mat=materiais[k];if(!mat)throw Error('Material sem correspondência '+k);
       if(mat.side!==T.DoubleSide){mat.side=T.DoubleSide;mat.needsUpdate=true}
       mapa.set(m,[k,mat])
    }
    for(const o of eixos){
       const roda=gt.rodas.find(r=>Math.sign(r.parent.position.x)===Math.sign(o.pos.x)&&Math.sign(r.parent.position.z)===Math.sign(o.pos.z));
       if(!roda)throw Error('Eixo ausente');
       o.centro=roda.parent.position.clone();o.origem=roda;
    }
    gt.raiz.traverse(o=>{
       if(!o.isMesh)return;
       const [k,mat]=mapa.get(o.material);
       o.material=mat;o.receiveShadow=true;o.castShadow=k==='pintura'||k==='pneu'||k==='carbono';
       if(k==='vidro'){vidros.push(o);if(o.parent===gt.raiz)vidroModelo=o}
       if(k==='pintura'&&o.parent===gt.raiz)o.name='Ícaro GT · painéis';
       o.userData.blender56=true;o.userData.metal56=k;
    });
    if(!vidroModelo||!gt.raiz.getObjectByName('Ícaro GT · painéis'))throw Error('Cabine incompleta');
    for(const o of leves){
       o.userData.distante56=true;
       if(o.name==='Ícaro GT · painéis')o.name='Ícaro GT · painéis distantes'
    }
    // A pose zero, o material de pintura e as rodas são os mesmos em toda a cidade.
    for(const o of eixos){
       const cubo=o.origem.parent;
       for(const filho of [...o.origem.children])lote(o.roda,filho);
       for(const filho of [...cubo.children])if(filho!==o.origem){filho.name='Pinça';lote(o.eixo,filho)}
    }
    for(const o of [...gt.asa.children])lote(asa,o);
    for(const o of [...gt.raiz.children])if(o.isMesh||o.userData.porta56||o===gt.aro74)lote(chassi,o);
    suportes=gt.suportes;lote(chassi,suportes);
    for(const o of jatos.children)luzes.push({o,original:o.position.clone()});
    for(const m of Object.values(gt.mats))m.dispose();
    modelo=gt;girarAro74(anguloAro74);trocar(true);
    return true
 }
 const pronto=instalar().catch(e=>{
    falha=e.message;console.warn('Ícaro em detalhe reduzido',e.message);return false
 });
 return {pronto,atualizar,girarAro74,get aro74(){return modelo?.aro74||null},porta:lado=>modelo?.porta(lado),
  abrirPorta(lado,t){if(!modelo)return false;if(t>0)trocar(true);return modelo.abrirPorta(lado,t)},
  get alto(){return alto},get vidro(){return vidroModelo},
  estado:()=>({ativo:!!modelo,alto,falha,faces:modelo?.faces,visiveis:perto.filter(o=>o.visible).length,
    leves:leves.filter(o=>o.visible).length,ancoras:eixos.map(o=>o.eixo.position.toArray())})};
})();
