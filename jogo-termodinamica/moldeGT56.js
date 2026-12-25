'use strict';
// Malha produzida no Blender. As peças cinemáticas mantêm pivôs separados.
const moldeGT56=(()=>{
 const T=THREE;
 async function abrir(meta){
   const str=atob(meta.malha);
   const byte=new Uint8Array(str.length);
   for(let i=0;i<str.length;i++)byte[i]=str.charCodeAt(i);
   const fluxo=new Blob([byte]).stream().pipeThrough(new DecompressionStream('deflate'));
   return new DataView(await new Response(fluxo).arrayBuffer());
 }
 function grupo(nome){
   if(nome.startsWith('Caju'))return 'pintura';
   if(nome.startsWith('Liga'))return 'aro';
   if(nome.startsWith('Vidro'))return 'vidro';
   if(nome.startsWith('Policarbonato'))return 'lentes';
   if(/Cromo|Titânio|Latão|Aço|Inox|Discos/.test(nome))return 'metal';
   if(/LED •/.test(nome))return 'freio';
   if(/DRL|Lente de descarga|Marcador/.test(nome))return 'farol';
   if(/Borracha|vulcanizada/.test(nome))return 'pneu';
   if(/Carbono|Laca|Rubi/.test(nome))return 'carbono';
   return 'cabine';
 }
 function acabamentos(envMap){
   const p=(opt)=>new T.MeshPhysicalMaterial({envMap,side:T.DoubleSide,vertexColors:true,...opt});
   const mat={
    pintura:p({vertexColors:false,color:0xffa20a,metalness:.51,roughness:.225,clearcoat:.86,clearcoatRoughness:.13,envMapIntensity:1.03}),
    aro:p({vertexColors:false,color:0xd6d9df,metalness:.79,roughness:.29,clearcoat:.15}),
    vidro:p({metalness:.23,roughness:.11,transparent:true,opacity:.788,depthWrite:false,envMapIntensity:1.34,clearcoat:.38,clearcoatRoughness:.099}),
    lentes:p({metalness:.1,roughness:.17,transparent:true,opacity:.195,depthWrite:false}),
    metal:p({metalness:.732,roughness:.3}),
    freio:new T.MeshBasicMaterial({side:T.DoubleSide,vertexColors:false,color:0xff1b28,toneMapped:false}),
    farol:new T.MeshBasicMaterial({side:T.DoubleSide,vertexColors:true,color:0xffffff,toneMapped:false}),
    pneu:p({roughness:.67,metalness:0}),
    carbono:p({roughness:.38,metalness:.32,clearcoat:.34}),
    cabine:p({roughness:.52,metalness:.14})
   };
   for(const [k,m] of Object.entries(mat)){m.name='Ícaro · '+k;m.forceSinglePass=true}
   return mat;
 }
 async function montar(meta,envMap,pista=false){
   const dados=await abrir(meta),mats=acabamentos(envMap);
   const paleta=meta.materiais.map(([rgb,t,canal,nome])=>({grupo:grupo(nome),cor:new T.Color(rgb)}));
   const raiz=new T.Group(),asa=new T.Group(),rodas=[],direcao=[],mangas=new Map();
   raiz.name='Ícaro GT · Matriz 3D';asa.name='Perfil móvel';raiz.add(asa);asa.position.set(0,meta.modelos.suportes?1.024:.998,2.058);
   const folhas=new Map(),porta=lado=>folhas.get(lado);
   function abrirPorta(lado,t){
      const p=porta(lado);
      if(!p||!Number.isFinite(t))return false;
      p.rotation.y=lado*meta.portas.giro*T.MathUtils.clamp(t,0,1);
      p.updateWorldMatrix(true,true);
      return true
   }
   let suportes,aro74=null;
   // O jogo guarda as peças em lotes por acabamento. Confirmar os índices e
   // materiais locais do volante antes de destacar os triângulos do Ícaro.
   function temAro74(base,nv,n,nb){
     if(nv!==16490||n!==56730||nb!==2)return false;
     let h=2166136261;
     for(let j=17594*3;j<18704*3;j++){
       const k=dados.getUint16(base+2*j,true);
       h=Math.imul(h^k,16777619);
       h=Math.imul(h^dados.getUint8(base-10*nv+10*k+9),16777619)
     }
     return (h>>>0)===2028622893
   }
   if(pista){
     mats.re=new T.MeshBasicMaterial({color:0x443845,side:T.DoubleSide});
     suportes=new T.Group();suportes.name='Apoios fixos';raiz.add(suportes);
   }
   const acum=new Map();
   function acumular(pai,destino,id){
     const chave=pai.id+':'+destino;
     let lote=acum.get(chave);
     if(!lote){lote={pai,destino,tri:[],vertices:new Map()};acum.set(chave,lote)}
     let indice=lote.vertices.get(id);
     if(indice===undefined){indice=lote.vertices.size;lote.vertices.set(id,indice)}
     lote.tri.push(indice)
   }
   for(const [nome,[titulo,ini,nv,n,partes,nb]] of Object.entries(meta.modelos)){
      let pai=raiz;
      if(nome.startsWith('roda')||nome.startsWith('base')){
        const id=nome.slice(4),s=nome.endsWith('-1')?-1:1;
        let pivo=mangas.get(id);
        if(!pivo){
          pivo=new T.Group();pivo.name='Munhão '+id;
          pivo.position.set(s*.921,.364,id[0]==='1'?-1.455:1.414);
          mangas.set(id,pivo);raiz.add(pivo);
          if(id[0]==='1')direcao.push(pivo)
        }
        pai=pivo;
        if(nome.startsWith('roda')){
          pai=new T.Group();pai.name=titulo;pivo.add(pai);rodas.push(pai)
        }
      }else if(nome==='portaE'||nome==='portaD'){
        const s=nome==='portaE'?-1:1;
        pai=new T.Group();pai.name=titulo;pai.userData.porta56=s;
        pai.position.set(meta.portas.x*s,0,meta.portas.z);
        folhas.set(s,pai);raiz.add(pai)
      }else if(nome==='perfil')pai=asa;
      else if(pista&&nome==='suportes')pai=suportes;
      let base=ini+nv*10;
      const destacar74=pista&&nome==='habitaculo'&&temAro74(base,nv,n,nb);
      if(destacar74){
        aro74=new T.Group();aro74.name='Ícaro GT · volante';
        aro74.position.set(-.383,.826,-.433);
        raiz.add(aro74)
      }
      for(let j=0;j<n;j++){
        const indice=nb===4?dados.getUint32(base+4*j,true):dados.getUint16(base+2*j,true);
        const id=ini+indice*10;
        let destino=paleta[dados.getUint8(id+9)].grupo;
        if(pista&&destino==='aro'&&!nome.startsWith('roda'))destino='metal';
        if(pista&&destino==='farol'&&nome==='traseira')destino='re';
        // Aro e três raios. As 44 faces da coluna entre os dois
        // intervalos ficam fixas. Em seguida vêm cubo, emblema e botões.
        const movel74=destacar74&&j>=17594*3&&j<18704*3&&(j<18078*3||j>=18122*3);
        acumular(movel74?aro74:pai,destino,id)
      }
   }
   let vertices=0,faces=0;
   for(const {pai,destino,tri,vertices:ids} of acum.values()){
      const centro=pai.parent&&pai.parent!==raiz?pai.parent.position:pai.position;
      const n=ids.size;vertices+=n;faces+=tri.length/3;
      const pos=new Float32Array(n*3),norm=new Int8Array(n*3),rgb=new Uint8Array(n*3);
      for(const [id,j] of ids){
        const {cor}=paleta[dados.getUint8(id+9)];
        for(let k=0;k<3;k++){
          pos[3*j+k]=dados.getInt16(id+k*2,true)*.0001-centro.getComponent(k);
          norm[3*j+k]=dados.getInt8(id+6+k);
          rgb[3*j+k]=Math.round(255*(k===0?cor.r:k===1?cor.g:cor.b));
        }
      }
      const geo=new T.BufferGeometry();
      geo.setAttribute('position',new T.BufferAttribute(pos,3));
      geo.setAttribute('normal',new T.BufferAttribute(norm,3,true));
      geo.setAttribute('color',new T.BufferAttribute(rgb,3,true));
      geo.setIndex(tri);geo.computeBoundingSphere();
      const m=new T.Mesh(geo,mats[destino]);
      m.name=m.material.name;m.castShadow=!m.material.transparent;m.receiveShadow=true;
      if(m.material.transparent)m.renderOrder=destino==='lentes'?2:1;
      pai.add(m);
   }
   function articular(volante=0,perfil=0,giro=0){
      for(const pivo of direcao)pivo.rotation.y=T.MathUtils.clamp(volante,-.36,.36);
      asa.rotation.x=T.MathUtils.clamp(perfil,-.146,0);
      for(const p of rodas)p.rotation.x=giro;
   }
   return {raiz,mats,asa,rodas,direcao,vertices,faces,articular,suportes,porta,abrirPorta,aro74};
 }
 return {montar};
})();
