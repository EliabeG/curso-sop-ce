'use strict';
// Oficina móvel. A malha compacta do Blender só ganha uma cópia em coordenadas
// locais quando a câmera chega ao cômodo. A sala inteira usa uma chamada de desenho.
const marcenaria56=(()=>{
 const {abs,min,max,cos,sin}=Math;
 const tintas=[
   [0x7fada2,0xb88058,0x347e81,0xf4dfc6],[0xd28762,0x966749,0x538777,0xf3e0b3],
   [0x8497b6,0xc1834b,0x496574,0xe9b26b],[0xead8bf,0xb28352,0x205b6a,0x56848b],
   [0x3d6f78,0xb78255,0xc46645,0xe9c997],[0x809675,0xcb9658,0x78704f,0xf5ebd5],
   [0xddd3d2,0xac7150,0x8c493e,0xcb6150],[0xc6a573,0x936745,0x65586b,0x86613e],
   [0x6d8694,0xc88755,0x4d6752,0xd8af72],[0xc6cac6,0xa16b42,0x136a71,0x529695],
   [0xbb7261,0xb87a4a,0x6f5d4c,0xd2b48c],[0x364c62,0xc4804a,0x388c98,0xcea468],
   [0x82a5a6,0xae7550,0x45647c,0xf4cb86]
 ];
 const cozinha58=[
   [0x216363,0xecdfce,0x88776d],[0x5b6b4e,0xf5eece,0xb7aba0],
   [0x884536,0xeed1a4,0x59433e],[0x24364a,0xedf1ec,0xe0dad3],
   [0xe9dec4,0x627d7e,0x584b46],[0x75533c,0xe8c375,0xb2b6ac]
 ];
 const atlas=new T.Texture();
 atlas.name='Luz de Costa Clara • 146 pavimentos';atlas.flipY=false;
 atlas.generateMipmaps=false;atlas.minFilter=atlas.magFilter=T.LinearFilter;
 const carregado={value:0};
 const pronto=new Promise(ok=>{
    const im=new Image();im.onload=()=>{
       atlas.image=im;atlas.needsUpdate=true;carregado.value=1;ok(im.width===3072&&im.height===1920)
    };im.onerror=()=>ok(false);im.src=irradiancia56
 });
 const iluminado=materiais56.padrao({normalScale:new T.Vector2(.72,.72)},true);
 iluminado.name='Costa Clara • luz de interiores';
 const anterior=iluminado.onBeforeCompile;
 iluminado.customProgramCacheKey=()=> 'morada-e1-62';
 iluminado.onBeforeCompile=s=>{
   anterior(s);
   s.uniforms.tempo58=typeof temporalCosta==='undefined'?{value:0}:temporalCosta;
   s.uniforms.camadas56={value:atlas};s.uniforms.noite56=night;s.uniforms.pronto56=carregado;
   s.vertexShader='attribute vec3 leitura56; varying vec3 luzPonto56;\n'+s.vertexShader
      .replace('#include <begin_vertex>','#include <begin_vertex>\n luzPonto56=leitura56;');
   s.fragmentShader=`
     varying vec3 luzPonto56;
     uniform sampler2D camadas56;
     uniform float noite56;
     uniform float pronto56;
     uniform float tempo58;
     vec3 medida56(vec2 centro,float andar){
        vec2 pos=vec2(mod(andar,2.),floor(andar*.5))*96.+centro;
        return texture2D(camadas56,pos/vec2(3072.,1920.)).rgb;
     }
   `+s.fragmentShader;
   s.fragmentShader=s.fragmentShader.replace('#include <opaque_fragment>',`
     if(luzPonto56.z>=0.){
       float camada=min(2.,floor(luzPonto56.z));
       vec3 luz=mix(medida56(luzPonto56.xy,camada),medida56(luzPonto56.xy,camada+1.),luzPonto56.z-camada);
       luz=mix(vec3(.27,.25,.79),luz,pronto56);
       float oclusao=.2+.8*pow(luz.b,1.24);
       float baixo=clamp(inverseTransformDirection(normal,viewMatrix).y,-1.,1.);
       vec3 natural=vec3(.78,.89,1.)*(.125+luz.r*.98)*(1.-.95*noite56);
       vec3 lampada=vec3(1.,.712,.436)*(.065+luz.g*(.69+.8*noite56));
       vec3 ambiente=(natural+lampada)*(.91+.17*baixo);
       vec3 brilho=reflectedLight.directSpecular+reflectedLight.indirectSpecular;
       vec3 novo=diffuseColor.rgb*ambiente+outgoingLight*(.21+.22*luz.r)+.22*brilho;
       // A luz do céu difusa vem do atlas. Só o feixe direto usa a
       // projeção do sol e desaparece quando o tempo fecha.
       float sol58=(1.-noite56)*(1.-clamp(tempo58,0.,1.));
       #ifdef USE_SHADOWMAP
         novo+=sol58*(.83*reflectedLight.directDiffuse+.33*reflectedLight.directSpecular);
       #endif
       outgoingLight=novo*oclusao;
     }
     #include <opaque_fragment>`);
   if(typeof revestimentos59!=='undefined')revestimentos59.reflexo(s);
   if(typeof brisa62!=='undefined')brisa62.instalar(s);
 };
 // A coordenada é linear no interior da camada, em centros de texels. Bordas de
 // dois pixels impedem a filtragem cromática de alcançar uma planta vizinha.
 function leitura(a,k,p,x,y,z){
   if(!p){a[k]=a[k+1]=0;a[k+2]=-1;return}
   a[k]=(p.l%16)*192+clamp(48+x*96/(p.w-.32),1.5,94.5);
   a[k+1]=Math.floor(p.l/16)*192+clamp(48+z*96/(p.d-.32),1.5,94.5);
   a[k+2]=y<.79?max(0,(y-.065)/.725):y<1.63?1+(y-.79)/.84:min(3,2+(y-1.63)/(p.h-1.712))
 }
 // Identificação na malha original do Blender, anterior à paleta do endereço.
 // Manter fios, ferragens, armações e bases das luminárias sem emissão.
 const difusores={abajur:[0xffeec7,0xfff3d9],ventilador:[0xffeec7],pendente:[0xffe5ab],disco:[0xfff9ed],globos:[0xfff9ed]};
 const base=new Map();
 for(const fonte of [...biblioteca56,...artesanato57]){
    const bytes=Uint8Array.from(atob(fonte.malha),c=>c.charCodeAt(0)),v=new DataView(bytes.buffer);
    for(const [id,[titulo,ini,n,count,partes]] of Object.entries(fonte.modelos)){
       const pos=new Float32Array(3*n),normal=new Float32Array(3*n),uv=new Float32Array(2*n);
       const mat=new Uint8Array(n),ordem=new Uint16Array(count);
       for(let k=0;k<n;k++){
         let i=ini+k*10;
         for(let j=0;j<3;j++){
            pos[3*k+j]=v.getInt16(i+2*j,true)/1000;
            normal[3*k+j]=v.getInt8(i+6+j)/127
         }
         const nx=abs(normal[k*3]),ny=abs(normal[k*3+1]),nz=abs(normal[k*3+2]);
         const m=mat[k]=v.getUint8(i+9),s=materiais56.metros[fonte.materiais[m][1]];
         uv[k*2]=pos[k*3+(nx>nz&&nx>ny?2:0)]/s;
         uv[k*2+1]=pos[k*3+(ny>nx&&ny>nz?2:1)]/s;
         // O esmalte da louça ocupa o miolo de uma peça de porcelana.
         // As juntas da paginação só pertencem aos pisos e às paredes.
         if(fonte.materiais[m][1]===5){
            uv[k*2]=.125+uv[k*2]*.113;
            uv[k*2+1]=.082+uv[k*2+1]*.113
         }
       }
       for(let j=0;j<count;j++)ordem[j]=v.getUint16(ini+10*n+2*j,true);
       const ao=typeof oclusao59==='undefined'?null:Uint8Array.from(atob(oclusao59[id]),c=>c.charCodeAt(0));
       if(ao&&ao.length!==n)throw Error('Oclusão incompatível com a malha de '+titulo);
       base.set(id,{titulo,n,partes,pos,normal,uv,mat,ordem,lista:fonte.materiais,ao})
    }
 }
 // Pedra e frente usam a tinta da própria pia. A coleção Alpendre
 // adota nogueira nas gavetas, inclusive a trama em escala métrica.
 function retorno61(c,b,tons,cores){
    const id=renda57.conjunto(c).pia,lista=base.get(id).lista;
    const cor={mar:0xf0ecdf,sertao:0x29303a,alpendre:0xd0c9bb}[id];
    const paleta=cores.get(lista),frente=id==='alpendre'?0x714332:0x266865;
    const amostra=(rgb,material)=>paleta[lista.findIndex(a=>a[0]===rgb&&a[1]===material)];
    const pedra=amostra(cor,12),porta=amostra(frente,id==='alpendre'?3:0);
    return b.lista.map(([rgb,mat],i)=>rgb===0xd0c9bb&&mat===12?pedra:rgb===0x266865&&mat===0?porta:tons[i])
 }
 function mobiliar(c,p){
    const modelos=renda57.mobiliario(c,p);
    let n=0,m=0;
    for(const o of modelos){
       const b=base.get(o.id);n+=b.n;m+=b.ordem.length
    }
    const pos=new Float32Array(n*3),norm=new Int8Array(n*3),uv=new Float32Array(n*2),rgb=new Uint8Array(n*3);
    const indices=new Uint8Array(n),luz=new Float32Array(n*3),ordem=n>65535?new Uint32Array(m):new Uint16Array(m);
    const paleta=tintas[(c.cor+p.i*5)%tintas.length],cores=new Map();
    let offset=0,j=0;
    for(const o of modelos){
       const difusor=difusores[o.id];
       const b=base.get(o.id),sy=sin(o.yaw),cy=cos(o.yaw);
       if(!cores.has(b.lista))cores.set(b.lista,b.lista.map(([cor,id,troca])=>{
         const tons=cozinha58[(p.tipo58??0)%6];
         const acabamento=cor===0x266865?tons[0]:cor===0xede1ca?tons[1]:cor===0xd0c9bb?tons[2]:cor;
         const cor3=new T.Color(troca?paleta[troca-1]:acabamento);
         return [cor3.r*255+.5,cor3.g*255+.5,cor3.b*255+.5,id]
       }));
       const tons=cores.get(b.lista),retorno=o.id==='retornoD'||o.id==='retornoE';
       const tinta=retorno?retorno61(c,b,tons,cores):
          typeof salas59!=='undefined'&&p.areas58?salas59.tingir(c,p,o,b.lista,tons):tons;
       uv.set(b.uv,2*offset);
       for(let k=0;k<b.n;k++){
          const h=3*k,r=3*(offset+k),t=tinta[b.mat[k]];
          if(retorno&&t[3]!==b.lista[b.mat[k]][1]){
             const i=2*(offset+k),s=materiais56.metros;
             const f=s[b.lista[b.mat[k]][1]]/s[t[3]];
             uv[i]*=f;uv[i+1]*=f
          }
          const x=pos[r]=o.x+cy*b.pos[h]+sy*b.pos[h+2], y=pos[r+1]=o.y+b.pos[h+1];
          const z=pos[r+2]=o.z-sy*b.pos[h]+cy*b.pos[h+2];
          norm[r]=Math.round(127*(cy*b.normal[h]+sy*b.normal[h+2]));
          norm[r+1]=Math.round(127*b.normal[h+1]);norm[r+2]=Math.round(127*(-sy*b.normal[h]+cy*b.normal[h+2]));
          // Oclusão local a 32 cm, integrada uma vez no Ubuntu. A luz
          // incidente e o brilho especular são avaliados em tempo real.
          const ao=b.ao?.[k]??255,f=.12+.88*(ao/255);
          indices[offset+k]=t[3];rgb[r]=t[0]*f;rgb[r+1]=t[1]*f;rgb[r+2]=t[2]*f;
          leitura(luz,r,p,x,y,z);
          if(difusor&&difusor.includes(b.lista[b.mat[k]][0])&&typeof brisa62!=='undefined')luz[r+2]+=8
       }
       for(let k=0;k<b.ordem.length;k++)ordem[j++]=offset+b.ordem[k];
       offset+=b.n
    }
    const geo=new T.BufferGeometry();
    const a=(nome,vet,tamanho,padrao=false)=>geo.setAttribute(nome,new T.BufferAttribute(vet,tamanho,padrao));
    a('position',pos,3);a('normal',norm,3,true);a('uv',uv,2);a('color',rgb,3,true);
    a('indice56',indices,1);a('leitura56',luz,3);
    geo.setIndex(new T.BufferAttribute(ordem,1));geo.computeBoundingSphere();
    const obj=new T.Mesh(geo,iluminado);obj.name='Mobiliário • '+p.id;obj.receiveShadow=true;
    obj.position.y=p.y;obj.userData.lote=c.id;obj.userData.piso=p.l;
    return obj
 }
 return {pronto,iluminado,leitura,base,mobiliar,tintas}
})();
