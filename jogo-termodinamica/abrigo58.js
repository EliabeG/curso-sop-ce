'use strict';
// Precipitação de Costa Clara. O telhado recorta a trajetória da gota,
// independentemente de quem observa de dentro ou de fora de uma janela.
const abrigo58=(()=>{
 const {abs,sin,cos,min,max,floor,ceil,round}=Math;
 const coberturas=[];
 const lado=384,passo=.125,largura=lado*passo,meia=largura*.5;
 const dados=new Uint8Array(lado*lado*4);
 const mapa=new T.DataTexture(dados,lado,lado,T.RGBAFormat);
 mapa.name='Costa Clara · altura dos abrigos';
 mapa.minFilter=mapa.magFilter=T.NearestFilter;mapa.generateMipmaps=false;
 const origem=new T.Vector2();
 let pronto=false,ultimoX,ultimoZ;
 function telha(x,z,w,d,h,angulo=0,perfil=null){
  const a=cos(angulo),b=sin(angulo);
  // Só a textura exige a margem de meio texel projetada sobre cada
  // eixo do prédio. A lente segue o contorno físico da cobertura.
  const u=w*.5+.00001,v=d*.5+.00001,m=(abs(a)+abs(b))*passo*.5;
  const dx=abs(a)*(u+m)+abs(b)*(v+m),dz=abs(a)*(v+m)+abs(b)*(u+m);
  coberturas.push({x,z,a,b,u,v,h,perfil,m,dx,dz})
 }
 function local(q,x,z,w,d,h,perfil){
  const p=malha56.global(q,x,z);telha(p.x,p.z,w,d,h,q.ang,perfil)
 }
 // A cumeeira e a última fiada repetem as seções de patios56. A
 // interpolação linear acompanha os segmentos da malha de perto.
 const capa=Array.from({length:5},(_,i)=>.012+.047*cos(Math.PI*i/8));
 const arco=[1,Math.SQRT1_2,0];
 function secao(valores,t){
  const i=min(floor(t),valores.length-2);
  return valores[i]+(valores[i+1]-valores[i])*(t-i)
 }
 function casa({c,varanda,portico}){
  const F=c.d*.5,X=c.w*.5,H=c.cota+c.h,y=c.cota+c.andar*(c.h+.195);
  if(c.telhado>.8){
   const transversal=c.estilo===4||c.estilo===7;
   const R=transversal?F:X,L=transversal?X:F;
   const alto=y+c.telhado+.108,queda=c.telhado/R;
   // Na grade, toma-se a maior cota dentro do texel: sempre a borda
   // voltada para a cumeeira. A consulta pontual passa margem zero.
   telha(c.x,c.z,2*(R+.324),2*(L+.34),alto+capa[0],
    c.ang+(transversal?Math.PI*.5:0),(u,v,m)=>{
     const r=max(0,abs(u)-m);
     return alto-queda*r+(r<=.091?secao(capa,4*r/.091):0)
    })
  }else local(c,0,0,c.w+.354,c.d+.372,y+.142);
  const R=portico+.082;
  if(c.andar===1&&c.telhado>.8){
   const A=R+.039,prof=varanda+.082,n=ceil(2*A/.206),passoTelha=2*A/n;
   const inicio=H+.128;
   local(c,0,F+prof*.5,2*A,prof,inicio,(u,v,m)=>{
    const z=v+prof*.5;
    const h=inicio-.166*max(0,z-m)/prof;
    if(z+m<prof-.233)return h;
    // A aba tem apenas uma fiada curva. Não se estende até a fachada.
    const i=min(n-1,max(0,floor((u+A)/passoTelha)));
    const t=max(0,abs(u+A-(i+.5)*passoTelha)-m)/(.485*passoTelha);
    if(t>1)return h;
    const curva=secao(arco,2*t)*(m>0||i%4===1?.058:.051);
    return max(h,inicio-.166*max(prof-.233,z-m)/prof+curva)
   })
  }else{
   // A sacada recebe chuva a partir do bordo da laje superior. No
   // térreo, a própria laje da sacada mantém todo o alpendre seco.
   local(c,0,F+varanda*.5,2*R,varanda,c.pisos[1]?.y??H)
  }
 }
 function toldo(q,piso,t){
  const {x,z,w,h,d,r,rx}=t,y=piso+t.y;
  if(rx){
   // A seção do toldo é um retângulo girado sobre X. A face de cima
   // encontra a face traseira em pico. Para a textura, avalie o ponto
   // mais alto contido no texel. Para a lente, m é zero.
   const a=cos(rx),b=sin(rx),pico=(h*b-d*a)*.5;
   local(q,x,z,w,d*a+h*b,y+(h*a+d*b)*.5,(_u,v,m)=>{
    const k=max(v-m,min(v+m,pico));
    return y+min((h*.5-k*b)/a,(d*.5+k*a)/b)
   })
  }else if(r){
   // Cada canto de Lote.quinas tem duas arestas, com vértices a 0°, 45°
   // e 90°. As três camadas sobrepostas têm alturas e larguras próprias.
   const topo=y+h*.5;
   local(q,x,z,w,d,topo,(u,v,m)=>{
    const a=max(0,abs(u)-m-w*.5+r),b=max(0,abs(v)-m-d*.5+r);
    return max(a,b)+(Math.SQRT2-1)*min(a,b)<=r+.00001?topo:0
   })
  }else local(q,x,z,w,d,y+h*.5)
 }
 function comercio(q){
  const g=scene.getObjectByName('Comércio 56 · '+q.id);
  const y=g?.position.y??.159;
  // O cadastro traz também as coberturas abertas dos postos e das oficinas.
  for(const r of q.tetos)local(q,r.x,r.z,r.w,r.d,r.h+y);
  const toldos=g?.userData?.toldos59||[];
  for(const faixa of toldos)for(const t of faixa.planos)toldo(q,y,t);
  // O cadastro usa o pé-direito útil. A superfície externa das lajes,
  // testeiras e marquises é obtida da própria edificação, sem mobiliário.
  // As duas metades de cada plano ocupam a mesma caixa em planta.
  const geo=g?.getObjectByName('Edificação')?.geometry;
  if(!geo?.index)return;
  const p=geo.attributes.position.array,ind=geo.index.array;
  let faixa=0;
  for(let i=0;i<ind.length;i+=3){
   if(faixa<toldos.length&&i===toldos[faixa].inicio){
    i=toldos[faixa++].fim-3;continue
   }
   const a=3*ind[i],b=3*ind[i+1],c=3*ind[i+2];
   if(min(p[a+1],p[b+1],p[c+1])<2.38)continue;
   const x=min(p[a],p[b],p[c]),z=min(p[a+2],p[b+2],p[c+2]);
   const w=max(p[a],p[b],p[c])-x,d=max(p[a+2],p[b+2],p[c+2])-z;
   if(w*d<.96||min(w,d)<.26)continue;
   const area=(p[b]-p[a])*(p[c+2]-p[a+2])-(p[c]-p[a])*(p[b+2]-p[a+2]);
   if(area>=-.96*w*d)continue;
   // Um único triângulo ascendente por face retangular.
   if(i>=3&&ind[i-3]===ind[i]&&ind[i-1]===ind[i+1])continue;
   local(q,x+w*.5,z+d*.5,w,d,y+max(p[a+1],p[b+1],p[c+1]))
  }
 }
 function cadastrar(){
  if(pronto)return;
  // O clima é criado antes dos distritos. A primeira chuva ocorre com a
  // matrícula completa, inclusive quando o jogador abre um apartamento.
  for(const l of distritos56.casas)casa(l);
  for(const q of distritos56.lojas)comercio(q);
  for(const b of malha56.predios){
   telha(b.x,b.z,b.w+.38,b.d+.38,4.23+3.28*b.floors);
   telha(b.x,b.z,b.w+1.8,b.d+1.8,4.11);
   const a=torres56.apartamento(b.x,b.z);
   if(a){
    telha(a.x,a.parede+a.face*.33,5.9,.71,a.piso+3.118);
    telha(a.x,a.parede+a.face*a.profundidade*.5,a.largura,a.profundidade,a.piso)
   }
  }
  for(const r of torres56.lajes58?.values()||[]){
   // Perfil da laje em sacada() com os mesmos quatro segmentos por
   // canto. A lente conserva a área exposta ao lado da borda curva.
   const perfil=r.redonda?(u,v,m)=>{
    const x=(abs(u)-m)/r.w,z=(v-m)/r.d;
    if(x<=.39||z<=.01)return r.y;
    let a=.5,b=.01;
    for(let i=1;i<=4;i++){
     const t=i/4,c=.5-.11*t*t,e=.01+.49*t*(2-t);
     if(z<=e)return x<=a+(c-a)*(z-b)/(e-b)+.00001?r.y:0;
     a=c;b=e
    }
    return 0
   }:null;
   telha(r.x,r.z,r.w,r.d,r.y,r.ang,perfil)
  }
  // Locais de serviço, abrigos de ônibus e corpo da Central dos Ventos.
  for(const [x,z,ang] of locais)local({x,z,ang},0,.5,15.8,4,5.24);
  for(const p of paradasOrla.pontos)telha(14.365,p.z-3.45,3.039,4.243,3.08);
  telha(-423.14,-57,23,27.8,7.82);
  pronto=true
 }
 function altura(x,z){
  cadastrar();
  let h=0;
  for(const r of coberturas){
   const a=x-r.x,b=z-r.z;
   if(h>=r.h||abs(a)>r.dx||abs(b)>r.dz)continue;
   const u=a*r.a-b*r.b,v=a*r.b+b*r.a;
   if(abs(u)<=r.u&&abs(v)<=r.v)h=r.perfil?max(h,r.perfil(u,v,0)):r.h
  }
  return h
 }
 function coberto(p){
  const h=altura(p.x,p.z);
  return h>0&&p.y<=h+.012
 }
 // Janela de 48 m, alinhada à grade mundial. Os 31 m de precipitação
 // ficam inteiros na janela, mesmo com vento e deslocamento do carro.
 // A textura só muda ao cruzar uma célula ou trocar de câmera.
 function preparar(p){
  cadastrar();
  const cx=round(p.x/10)*10,cz=round(p.z/10)*10;
  if(ultimoX===cx&&ultimoZ===cz)return;
  ultimoX=cx;ultimoZ=cz;
  const x0=cx-meia,z0=cz-meia;
  origem.set(x0,z0);dados.fill(0);
  for(const r of coberturas){
   if(abs(r.x-cx)>meia+r.dx||abs(r.z-cz)>meia+r.dz)continue;
   const i0=max(0,floor((r.x-r.dx-x0)/passo)),i1=min(lado,ceil((r.x+r.dx-x0)/passo));
   const j0=max(0,floor((r.z-r.dz-z0)/passo)),j1=min(lado,ceil((r.z+r.dz-z0)/passo));
   for(let j=j0;j<j1;j++){
    const dz=z0+(j+.5)*passo-r.z;
    let k=(j*lado+i0)*4;
    for(let i=i0;i<i1;i++,k+=4){
     const dx=x0+(i+.5)*passo-r.x;
     const u=dx*r.a-dz*r.b,v=dx*r.b+dz*r.a;
     if(abs(u)>r.u+r.m||abs(v)>r.v+r.m)continue;
     const h=r.perfil?r.perfil(u,v,r.m):r.h;
     const metros=floor(h),fracao=ceil((h-metros)*255);
     if(metros>dados[k]||metros===dados[k]&&fracao>dados[k+1]){
      dados[k]=metros;dados[k+1]=fracao
     }
    }
   }
  }
  mapa.needsUpdate=true
 }
 // O descarte por fragmento também corta o meio de um risco em movimento.
 // A consulta em onBeforeRender cobre o Passeio 3D e a câmera fotográfica,
 // que podem mudar de lugar sem avançar o relógio do clima.
 function proteger(objeto,expressao){
  const mat=objeto.material;
  mat.uniforms.tetos58={value:mapa};mat.uniforms.origem58={value:origem};
  const atributo='varying vec3 localGota58;\n';
  mat.vertexShader=atributo+mat.vertexShader.replace('gl_Position=',`localGota58=${expressao};gl_Position=`);
  mat.fragmentShader=atributo+`uniform sampler2D tetos58;uniform vec2 origem58;\n`+
   mat.fragmentShader.replace('void main(){',`void main(){
    vec2 uv58=(localGota58.xz-origem58)/${largura.toFixed(1)};
    vec2 cob58=texture2D(tetos58,uv58).rg;
    float h58=dot(cob58,vec2(255.,1.));
    if(h58>0.&&localGota58.y<=h58+.012&&max(abs(uv58.x-.5),abs(uv58.y-.5))<.5)discard;
   `);
  objeto.onBeforeRender=(_gl,_scene,cam)=>preparar(cam.position)
 }
 return {coberto,altura,proteger}
})();
