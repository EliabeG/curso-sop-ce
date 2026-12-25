
'use strict';
// Orla r93. Dados pesados fora da página, lidos por <script> para funcionar
// tanto no site quanto ao abrir a pasta com dois cliques (file://).
const carga93=(()=>{
 const espera=new Map(),fila=[];let ativas=0;
 window.orlaPacote=(id,texto)=>{const e=espera.get(id);if(e)e.texto=texto};
 function buscar(id,tentativa=0){
  return new Promise((ok,falha)=>{
   const e={texto:null},s=document.createElement('script');espera.set(id,e);
   s.async=true;s.src='dados/'+id+'.js'+(tentativa?'?t='+tentativa:'');
   s.onload=()=>{s.remove();espera.delete(id);e.texto===null?falha(Error('Pacote vazio '+id)):ok(e.texto)};
   s.onerror=()=>{s.remove();espera.delete(id);falha(Error('Pacote ausente '+id))};
   document.head.append(s)
  }).catch(e=>{
   if(tentativa>=2||location.protocol==='file:')throw e;
   return new Promise(r=>setTimeout(r,900*(tentativa+1))).then(()=>buscar(id,tentativa+1))
  })
 }
 async function binario(t){
  if(Uint8Array.fromBase64)return Uint8Array.fromBase64(t);
  try{return new Uint8Array(await (await fetch('data:application/octet-stream;base64,'+t)).arrayBuffer())}catch{}
  const s=atob(t),b=new Uint8Array(s.length);for(let i=0;i<s.length;i++)b[i]=s.charCodeAt(i);return b
 }
 // Descompactação para navegadores sem DecompressionStream (RFC 1951).
 function inflar(d,tam){
  const o=new Uint8Array(tam);let p=2,bit=0,q=0;
  const ler=n=>{let v=0;for(let i=0;i<n;i++){v|=(d[p]>>bit&1)<<i;if(++bit===8){bit=0;p++}}return v};
  const arvore=l=>{const c=new Uint16Array(16),s=new Uint16Array(l.length),of=new Uint16Array(16);for(const x of l)c[x]++;c[0]=0;for(let i=1;i<16;i++)of[i]=of[i-1]+c[i-1];l.forEach((x,i)=>{if(x)s[of[x]++]=i});return {c,s}};
  const cod=a=>{let v=0,f=0,k=0;for(let i=1;i<16;i++){v|=d[p]>>bit&1;if(++bit===8){bit=0;p++}const n=a.c[i];if(v-n<f)return a.s[k+v-f];k+=n;f=f+n<<1;v<<=1}throw Error('Pacote inválido')};
  const LB=[3,4,5,6,7,8,9,10,11,13,15,17,19,23,27,31,35,43,51,59,67,83,99,115,131,163,195,227,258],LE=[0,0,0,0,0,0,0,0,1,1,1,1,2,2,2,2,3,3,3,3,4,4,4,4,5,5,5,5,0];
  const DB=[1,2,3,4,5,7,9,13,17,25,33,49,65,97,129,193,257,385,513,769,1025,1537,2049,3073,4097,6145,8193,12289,16385,24577],DE=[0,0,0,0,1,1,2,2,3,3,4,4,5,5,6,6,7,7,8,8,9,9,10,10,11,11,12,12,13,13];
  for(let fim=0;!fim;){
   fim=ler(1);const tipo=ler(2);
   if(tipo===0){if(bit){bit=0;p++}const n=d[p]|d[p+1]<<8;p+=4;o.set(d.subarray(p,p+n),q);q+=n;p+=n;continue}
   let L,D;
   if(tipo===1){const l=[];for(let i=0;i<288;i++)l.push(i<144?8:i<256?9:i<280?7:8);L=arvore(l);D=arvore(Array(30).fill(5))}
   else{const h=ler(5)+257,k=ler(5)+1,n=ler(4)+4,c=Array(19).fill(0);for(let i=0;i<n;i++)c[[16,17,18,0,8,7,9,6,10,5,11,4,12,3,13,2,14,1,15][i]]=ler(3);const A=arvore(c),l=[];
    while(l.length<h+k){const s=cod(A);if(s<16)l.push(s);else{const v=s===16?l[l.length-1]:0,r=s===16?3+ler(2):s===17?3+ler(3):11+ler(7);for(let i=0;i<r;i++)l.push(v)}}
    L=arvore(l.slice(0,h));D=arvore(l.slice(h))}
   for(;;){const s=cod(L);if(s===256)break;if(s<256){o[q++]=s;continue}
    const n=LB[s-257]+ler(LE[s-257]),j=cod(D),r=DB[j]+ler(DE[j]);for(let i=0;i<n;i++,q++)o[q]=o[q-r]}
  }
  return o
 }
 async function expandir(b,tam){
  if(typeof DecompressionStream==='undefined')return inflar(b,tam);
  const o=new Uint8Array(await new Response(new Blob([b]).stream().pipeThrough(new DecompressionStream('deflate'))).arrayBuffer());
  if(o.length!==tam)throw Error('Pacote incompleto');return o
 }
 // Desfaz a ordem por planos e as diferenças. O resultado tem os bytes originais.
 function recompor(b,passo,pares,simples){
  const v=new DataView(b.buffer,b.byteOffset),n=v.getUint32(0,true),k=v.getUint32(4,true),o=new Uint8Array(b.length);
  o.set(b.subarray(0,8));let p=8;
  for(const c of pares){let a=0;for(let i=0,j=8+c;i<n;i++,j+=passo){a=a+(b[p+i]|b[p+n+i]<<8)&65535;o[j]=a;o[j+1]=a>>8}p+=2*n}
  for(const c of simples){let a=0;for(let i=0,j=8+c;i<n;i++,j+=passo){a=a+b[p+i]&255;o[j]=a}p+=n}
  let a=0;for(let i=0,j=8+passo*n;i<k;i++,j+=2){a=a+(b[p+i]|b[p+k+i]<<8)&65535;o[j]=a;o[j+1]=a>>8}
  return o
 }
 const formas={corpo:[21,[0,2,4,9,11],[6,7,8,13,14,15,16,17,18,19,20]],rosto:[13,[0,2,4,9,11],[6,7,8]]};
 async function abrir(id){
  const b=await binario(await buscar(id)),h=new DataView(b.buffer,b.byteOffset).getUint32(0,true);
  const lista=JSON.parse(new TextDecoder().decode(b.subarray(4,4+h))),r={};let p=4+h;
  for(const x of lista){
   const parte=b.slice(p,p+x.c);p+=x.c;
   if(x.t==='jpg')r[x.n]=new Blob([parte],{type:'image/jpeg'});
   else r[x.n]=recompor(await expandir(parte,x.r),...formas[x.t])
  }
  return r
 }
 function andar(){while(ativas<4&&fila.length){const f=fila.shift();ativas++;abrir(f.id).then(f.ok,f.falha).finally(()=>{ativas--;andar()})}}
 const pacote=(id,urgente=false)=>new Promise((ok,falha)=>{fila[urgente?'unshift':'push']({id,ok,falha});andar()});

 // Imagem lida fora do fluxo principal. A textura vai à placa já decodificada e
 // o elemento original volta em seguida, então a memória não cresce.
 const enviada=t=>renderer.properties.get(t).__version===t.version;
 async function aquecer(t){
  const src=t.source,img=src?.data;
  if(!t.version||enviada(t)||!(img instanceof HTMLImageElement)||!img.complete||!img.naturalWidth)return false;
  if(typeof createImageBitmap!=='function')return false;
  let bmp;
  try{
   const blob=img.blob93||await (await fetch(img.src)).blob();
   bmp=await createImageBitmap(blob,{imageOrientation:t.flipY?'flipY':'none',premultiplyAlpha:'none',colorSpaceConversion:'none'})
  }catch{return false}
  if(enviada(t)||src.data!==img||bmp.width!==img.naturalWidth||bmp.height!==img.naturalHeight){bmp.close();return false}
  try{src.data=bmp;renderer.initTexture(t)}finally{src.data=img;bmp.close()}
  return true
 }
 function textura(blob){
  return new Promise((ok,falha)=>{
   const img=new Image(),url=URL.createObjectURL(blob);img.decoding='async';img.blob93=blob;
   img.onload=()=>{URL.revokeObjectURL(url);const t=new T.Texture(img);t.needsUpdate=true;ok(t)};
   img.onerror=()=>{URL.revokeObjectURL(url);falha(Error('Imagem inválida'))};img.src=url
  })
 }
 const mapas=m=>['map','normalMap','roughnessMap','metalnessMap','alphaMap','emissiveMap','aoMap','bumpMap','lightMap'].map(k=>m[k]).filter(t=>t?.isTexture);
 const mornos=new Set(),aquecendo=new Map();
 function material(m){
  if(!m||aquecendo.has(m))return aquecendo.get(m);
  const f=(async()=>{for(const t of new Set(mapas(m)))await aquecer(t)})().finally(()=>{aquecendo.delete(m);mornos.add(m)});
  aquecendo.set(m,f);return f
 }
 // Prepara, um por vez, o que está perto da câmera e ainda não foi desenhado.
 const vistos=new WeakSet(),esfera=new T.Sphere(),olho=new T.Vector3();let alvo=null,ocupado=false,preparados=0;
 function compilar(o){
  alvo||=new T.WebGLRenderTarget(4,4);
  const ant=renderer.getRenderTarget();
  try{renderer.setRenderTarget(alvo);renderer.compile(o,camera,scene)}catch{}finally{renderer.setRenderTarget(ant)}
 }
 async function rodada(){
  if(ocupado||document.hidden)return;ocupado=true;
  try{
   const f=scene.fog,lista=[];camera.getWorldPosition(olho);
   scene.traverseVisible(o=>{
    if(!(o.isMesh||o.isPoints)||vistos.has(o)||!o.geometry)return;
    if(!o.geometry.boundingSphere)return;
    const d=esfera.copy(o.geometry.boundingSphere).applyMatrix4(o.matrixWorld).distanceToPoint(olho);
    if(d<230)lista.push([d,o])
   });
   lista.sort((a,b)=>a[0]-b[0]);
   const fim=performance.now()+1500;
   for(const [,o] of lista){
    if(performance.now()>fim)break;
    vistos.add(o);
    const ms=(Array.isArray(o.material)?o.material:[o.material]).filter(m=>m&&!mornos.has(m));
    if(!ms.length)continue;
    const novos=ms.some(m=>!renderer.properties.get(m).currentProgram);
    for(const m of ms)await material(m);
    if(novos)compilar(o);
    preparados++;await new Promise(r=>setTimeout(r,novos?70:24))
   }
  }finally{ocupado=false}
 }
 let relogio=0;
 function iniciar(){if(!relogio)relogio=setInterval(rodada,650)}
 return {pacote,textura,aquecer,material,iniciar,inflar,expandir,estado:()=>({fila:fila.length,ativas,preparados}),morno:m=>{if(mornos.has(m))return true;if(!mapas(m).every(enviada))return false;mornos.add(m);return true},esfriar:m=>mornos.delete(m)}
})();
