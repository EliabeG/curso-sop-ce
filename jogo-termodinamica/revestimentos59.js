'use strict';
// Costa Clara • revestimentos das moradias e apartamentos. As faces do mesmo
// piso compartilham uma origem métrica, mesmo em torno da caixa da escada.
const revestimentos59=(()=>{
 const nomes=['Calcário','Barro sextavado','Octógono e cabochão','Espinha de cumaru',
              'Granilite','Ardósia','Tauari','Ladrilho de quatro pétalas'];
 // Os dois últimos índices usam cal em outra escala, com ou sem pigmento.
 const metros=[1.8,1.4,1.56,1.45664,1.6,1.2,1.6,1.6,1.83,1.47];
 const cal=[0xe1eceb,0xf9e5cb,0xe4e6cb,0xefe1d4,0xd1e5e5,0xf5ded2,0xe1e6d9,0xf4e7d4];
 const leito=[0x8bacae,0xce9670,0x90a487,0xac7463,0x7bb0b7,0xdca495,0x789384,0x7391aa];
 const lotes=[7,6,4,2,0,1,5,3],tons=[0xfffcf5,0xefebe4,0xf5f4f0,0xf7f6ff,0xfef4e5,0xfffdf8];
 // A prancha avançada é opcional em aparelhos sem WebGL2. O renderizador
 // é criado em mundo.js, por isso a capacidade só é lida na montagem da casa.
 function compativel(){
    if(typeof mosaicos59==='undefined'||typeof renderer==='undefined')return false;
    const c=renderer.capabilities;
    return !!(c&&c.isWebGL2&&c.maxTextures>=12&&c.maxTextureSize>=2048)
 }
 function perfil(c,p){
    const sala=salas59.perfil(c,p),{n,e}=sala;
    // Uma coleção de cada tipo por grupo de oito. Os passos ímpares
    // invertem ou permutam a sequência, sem repetir no fim de um grupo.
    // No sobrado o patamar recebe o piso da coleção complementar.
    const grupo=Math.floor(c.n/8),passo=[1,7,3][grupo%3];
    const k=lotes[(c.n*passo+grupo*3+p.i*4+(c.apto?2:0))%8];
    const amostra=Math.floor(n/8);
    const madeira=[26,23,17,26,23,20][amostra%6];
    return {salao:20+k,nome:nomes[k],taco:madeira,matiz:tons[Math.floor(n/17)%tons.length],
       parede:cal[e],realce:sala.parede,casal:leito[e],solteiro:leito[(e+3)%8],
       giro:(amostra>>2)&1,u:((amostra>>4)%11)*.067,v:((amostra>>9)%9)*.071}
 }
 function coordenadas(p,k,x0,x1,z0,z1){
    const s=metros[k-20],pontos=[];
    for(const [x,z] of [[x0,z1],[x1,z1],[x1,z0],[x0,z0]]){
       if(p.giro)pontos.push(z/s+p.u,x/s+p.v);
       else pontos.push(x/s+p.u,-z/s+p.v);
    }
    return pontos
 }
 function atlas(s,prancha,chaves){
    for(const k of chaves)s.uniforms[k+'59']={value:prancha[k]};
    // 2 x 4 blocos de 512 px. Borda periódica de 16 px. Derivadas
    // calculadas antes de fract e limitadas à faixa sem vazamento.
    s.fragmentShader=chaves.map(k=>'uniform sampler2D '+k+'59;').join('\n')+'\n'+s.fragmentShader
       .replace('sampler2D casa57,vec2 uv','sampler2D casa57,sampler2D piso59,vec2 uv')
       .replace('float n=floor(acabamento56+.5);','float n=floor(acabamento56+.5); if(n>27.5)n=0.;')
       .replace('if(n>15.5){',`
          if(n>19.5){
             vec2 canto=vec2(mod(n,2.)*.5,(3.-floor((n-20.)*.5))*.25);
             vec2 escala=vec2(2.,1.);
             return textureGrad(piso59,canto+escala*(.0078125+fract(uv)*.234375),
                               dx*escala*k,dy*escala*k);
          }
          if(n>15.5){`);
 }
 function reflexo(s){
    if(!compativel())return;
    // A tinta cobre o emboço em duas demãos com passos diferentes. A segunda
    // leitura usa o mesmo albedo da cal em escala maior para variar a saturação.
    s.fragmentShader=s.fragmentShader.replace('#include <color_fragment>',`
       #include <color_fragment>
       if(acabamento56>27.5){
          vec2 t=mat2(.38,.09,-.12,.42)*vMapUv;
          vec2 dx=dFdx(t)*.234375,dy=dFdy(t)*.234375;
          float f=min(1.,.0058/max(.000001,max(length(dx),length(dy))));
          vec3 tinta=textureGrad(map,vec2(.0078125,.7578125)+fract(t)*.234375,dx*f,dy*f).rgb;
          float massa=clamp(1.03+(tinta.g-.827)*1.12,.77,1.19);
          diffuseColor.rgb*=mix(massa,1.,.25);
       }`)
     .replace('mapN.xy *= normalScale;',`
        mapN.xy *= normalScale;
        if(acabamento56>19.5)mapN.xy*=acabamento56>27.5?1.42:1.23;`)
     .replace('#include <lights_fragment_end>',`
        #include <lights_fragment_end>
        // Espalhamento angular aproximado. Para o brilho na face polida,
        // consultar o campo de luz das janelas no plano de 1,63 m da mesma
        // moradia. A margem evita qualquer amostra de outra casa no atlas.
        if(acabamento56>19.5 && acabamento56<27.5 && pronto56>.5){
           vec3 olho=normalize(vViewPosition);
           vec3 r=reflect(-olho,normal);
           float cosV=clamp(dot(normal,olho),0.,1.);
           vec2 origem=floor(luzPonto56.xy/192.)*192.;
           // Derivadas no atlas de luz recuperam os dois eixos do lote,
           // independentemente do sentido de assentamento das réguas.
           vec2 dx=dFdx(luzPonto56.xy),dy=dFdy(luzPonto56.xy);
           vec3 posX=dFdx(-vViewPosition),posY=dFdy(-vViewPosition);
           float det=dx.x*dy.y-dx.y*dy.x;
           vec3 ex=(posX*dy.y-posY*dx.y)*sign(det),ez=(posY*dx.x-posX*dy.x)*sign(det);
           vec2 mov=abs(det)*vec2(dot(r,ex),dot(r,ez))/max(vec2(1.e-19),vec2(dot(ex,ex),dot(ez,ez)));
           vec2 alvo=clamp(luzPonto56.xy-origem+mov*(1.63/max(dot(r,nonPerturbedNormal),.16)),vec2(2.),vec2(94.));
           vec3 luz=medida56(origem+alvo,2.);
           float fresnel=.04+.96*pow(1.-cosV,5.);
           float verniz=1.-clamp(roughnessFactor,0.,1.);
           vec3 janela=vec3(.77,.88,1.)*luz.r*(1.-.95*noite56)*(1.-.43*tempo58);
           vec3 quente=vec3(1.,.68,.41)*luz.g*(.61+noite56);
           reflectedLight.indirectSpecular+=(janela+quente)*luz.b*(3.84*verniz*verniz*fresnel);
        }`);
 }
 return {nomes,metros,perfil,coordenadas,atlas,reflexo,get ativo(){return compativel()}}
})();
if(typeof module!=='undefined'&&module.exports)module.exports=revestimentos59;
