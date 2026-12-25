'use strict';
// Superfícies geradas fora do jogo, com escala em metros. Ao compartilhar
// a Source, repetições de uma mesma superfície não duplicam os pixels na placa.
const materiais56=(()=>{
 const nomes=['cal','concreto','telha','tabua','tijolo','porcelana','mosaico','grama',
  'azulejo','ladrilho','linho','freijo','granito','aco','pedra','couro'];
 const metros=[2,3.2,2,2.2,1.5,2.4,2,3,1.6,1.6,.5,1.4,1.6,.8,1.8,.65,1.52,2.38,1.09,1.62];
 const texturas=new Map(),promessas=[],falhas=[];
 function buscar(id){
   if(!texturas.has(id)){
     const url=bases56[id]||barro57[id]||(typeof mosaicos59!=='undefined'&&mosaicos59[id]);
     if(!url)throw Error('Falta superfície '+id);
     const mapa=new THREE.Texture(),img=new Image();
     mapa.name='Orla / '+id;
     mapa.wrapS=mapa.wrapT=THREE.RepeatWrapping;mapa.channel=0;
     mapa.colorSpace=id.endsWith('-cor')?THREE.SRGBColorSpace:THREE.NoColorSpace;
     mapa.anisotropy=Math.min(4,renderer.capabilities.getMaxAnisotropy());
     const item={mapa,usos:[mapa],pronto:false};
     texturas.set(id,item);
     promessas.push(new Promise(fim=>{
       img.onload=()=>{mapa.image=img;item.pronto=true;for(const m of item.usos)m.needsUpdate=true;fim(true)};
       img.onerror=()=>{falhas.push(id);fim(false)};
       img.src=url;
     }));
   }
   return texturas.get(id);
 }
 function repetir(tipo,rx=1,ry=1){
   const t=s=>{
     const item=buscar(tipo+'-'+s);
     if(rx===1&&ry===1)return item.mapa;
     const m=item.mapa.clone();m.repeat.set(rx,ry);item.usos.push(m);
     return m;
   };
   const or=t('or');
   return {map:t('cor'),normalMap:t('normal'),roughnessMap:or,aoMap:or};
 }
 function padrao(op={},artesanal=false){
   const T=THREE;
   const m=new T.MeshStandardMaterial({...repetir('superficies'),roughness:1,aoMapIntensity:.88,
     vertexColors:true,normalScale:new T.Vector2(.89,.89),...op});
   m.name='Orla / Arquitetura · 16 acabamentos';
   const apoio=artesanal?repetir('barro'):null;
   const pisos=artesanal&&typeof revestimentos59!=='undefined'&&revestimentos59.ativo?repetir('pisos59'):null;
   m.onBeforeCompile=s=>{
     s.vertexShader='attribute float indice56; varying float acabamento56;\n'+s.vertexShader
        .replace('#include <begin_vertex>','#include <begin_vertex>\n acabamento56=indice56;');
     s.fragmentShader=`
       varying float acabamento56;
       vec4 lerMaterial56(sampler2D chapa,vec2 uv){
         // A borda periódica de 16 px evita vazamento entre amostras.
         float n=floor(acabamento56+.5);
         vec2 inicio=vec2(mod(n,4.),3.-floor(n*.25))*.25;
         vec2 t=inicio+vec2(.0078125)+fract(uv)*.234375;
         #if __VERSION__ >= 300
           vec2 dx=dFdx(uv)*.234375,dy=dFdy(uv)*.234375;
           float k=min(1.,.0058/max(.000001,max(length(dx),length(dy))));
           return textureGrad(chapa,t,dx*k,dy*k);
         #else
           return texture2D(chapa,t);
         #endif
       }\n`+s.fragmentShader;
     if(artesanal){
       // Leitura por acabamento em uma segunda prancha apenas nos lotes residenciais.
       const chaves=pisos?['map','normalMap','roughnessMap']:['map','normalMap','roughnessMap','aoMap'];
       for(const k of chaves){
          s.uniforms[k+'57']={value:apoio[k]};
       }
       s.fragmentShader=chaves.map(k=>'uniform sampler2D '+k+'57;').join('\n')+'\n'+s.fragmentShader
         .replace('sampler2D chapa,vec2 uv','sampler2D chapa,sampler2D casa57,vec2 uv')
         .replace('return textureGrad(chapa,t,dx*k,dy*k);',`
          if(n>15.5){
             vec2 canto=vec2(mod(n,2.),1.-floor((n-16.)*.5))*.5;
             return textureGrad(casa57,canto+.015625+fract(uv)*.46875,dx*(2.*k),dy*(2.*k));
          }
          return textureGrad(chapa,t,dx*k,dy*k);`);
       if(pisos)revestimentos59.atlas(s,pisos,chaves);
     }
     for(const nome of ['map_fragment','normal_fragment_maps','roughnessmap_fragment','aomap_fragment']){
       const trecho=T.ShaderChunk[nome].replace(/texture2D\( (map|normalMap|roughnessMap|aoMap),/g,(_,mapa)=>{
         if(!artesanal)return 'lerMaterial56( '+mapa+',';
         // Rugosidade e oclusão compartilham a prancha. Não ocupar duas
         // unidades do fragment shader para ler a mesma imagem.
         const k=pisos&&mapa==='aoMap'?'roughnessMap':mapa;
         return 'lerMaterial56( '+k+','+k+'57,'+(pisos?k+'59,':'');
       });
       s.fragmentShader=s.fragmentShader.replace('#include <'+nome+'>',()=>trecho);
     }
     // O aço escovado é uma liga metálica. Os demais acabamentos são dielétricos.
     s.fragmentShader=s.fragmentShader.replace('#include <metalnessmap_fragment>',
       '#include <metalnessmap_fragment>\n if(abs(acabamento56-13.)<.4)metalnessFactor=.46;');
   };
   m.customProgramCacheKey=()=> pisos?'acabamentos59':artesanal?'acabamentos57':'materiais-orla56';
   return m;
 }
 return {repetir,padrao,nomes,metros,pronto:()=>Promise.all(promessas),
  estado:()=>({falhas:falhas.slice(),imagens:Array.from(texturas,([nome,{mapa,pronto}])=>
   [nome,pronto,mapa.image?.width,mapa.image?.height])})};
})();
