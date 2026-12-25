'use strict';
// Campo periódico de três escalas. As amostras ao longo da direção
// da luz conservam os recortes iluminados nas bordas das massas de nuvens.
(()=>{
 const n=512,pix=new Uint8Array(n*n*4),camada=new Float32Array(n*n);
 let s=229091;
 const rnd=()=>{s=(Math.imul(1664525,s)+1013904223)>>>0;return s/4294967296};
 for(let k=4;k<=512;k*=2){
  const r=Float32Array.from({length:k*k},rnd);
  const passo=n/k,a=.46*(4/k)**.86;
  for(let y=0;y<n;y++)for(let x=0;x<n;x++){
   const u=x/passo,v=y/passo,i=u|0,j=v|0,q=(i+1)%k,h=(j+1)%k;
   let f=u-i,g=v-j;f*=f*(3-2*f);g*=g*(3-2*g);
   const valor=mix(mix(r[j*k+i],r[j*k+q],f),mix(r[h*k+i],r[h*k+q],f),g);
   const o=y*n+x;
   camada[o]+=a*(valor-.5);
   if(k===8)pix[o*4+1]=255*(.5+camada[o]);
   if(k===64)pix[o*4+2]=255*valor;
  }
 }
 for(let i=0;i<camada.length;i++){
  pix[i*4]=clamp(255*(.5+camada[i]),0,255);pix[i*4+3]=255;
 }
 const mar=new T.DataTexture(pix,n,n);
 mar.generateMipmaps=true;mar.magFilter=T.LinearFilter;mar.minFilter=T.LinearMipmapLinearFilter;
 mar.wrapS=mar.wrapT=T.RepeatWrapping;mar.needsUpdate=true;
 const m=sky.material;m.uniforms.densidade={value:mar};
 const antes=m.fragmentShader;
 m.fragmentShader='uniform sampler2D densidade;\n'+antes.slice(0,antes.indexOf(' vec3 c=mix('))+`
 vec3 horizonte=mix(vec3(1.,.681,.438),vec3(.42,.22,.32),night);
 vec3 acima=mix(vec3(.102,.373,.61),vec3(.024,.048,.119),night);
 float frente=smoothstep(-.79,.99,dot(sun,d));
 vec3 nevoa=mix(vec3(.627,.727,.863),vec3(1.,.60,.462),frente);
 nevoa=mix(nevoa,vec3(.162,.14,.303),night);
 vec3 c=mix(horizonte,nevoa,smoothstep(.01,.17,h));
 c=mix(c,acima,smoothstep(.09,.51,h));
 c=mix(c,mix(vec3(.035,.187,.372),vec3(.01,.019,.057),night),smoothstep(.38,1.,h));
 vec2 uv=d.xz/(h+.082)*vec2(.083,.121);
 uv+=time*vec2(.00047,.000061);
 vec3 arv=texture2D(densidade,uv*.91).rgb;
 vec2 p=uv*vec2(1.07,1.4)+.038*arv.gb;
 vec3 base=texture2D(densidade,p).rgb;
 float l=texture2D(densidade,p*2.81+time*.0005).r;
 float grana=texture2D(densidade,p*6.5).r;
 float v=base.r*.73+l*.22+grana*.11-.05*arv.g;
 float cl=smoothstep(.489,.635,v)*smoothstep(.025,.175,h)*smoothstep(.018,.214,s);
 vec2 lado=(sun.xz-d.xz*.49)*.04;
 float frenteSol=texture2D(densidade,p+lado*.68).r*.58+texture2D(densidade,p+lado*.18).r*.42;
 float incidencia=clamp((v-frenteSol)*4.+.39+(grana-.5)*.58,.0,1.);
 vec3 sombra=mix(vec3(.399,.415,.575),vec3(.455,.326,.435),frente);
 vec3 claro=mix(vec3(1.,.735,.579),vec3(1.,.549,.323),frente);
 vec3 corpo=mix(sombra,claro,incidencia*.74+.26*exp(-s*3.));
 float borda=exp(-abs(v-.504)*27.)*frente*exp(-abs(h-.17)*4.);
 corpo+=borda*vec3(.42,.238,.12);
 corpo=mix(corpo,mix(vec3(.069,.073,.157),vec3(.25,.184,.337),incidencia),night);
 c=mix(c,corpo,cl*.91);
 float luz=exp(-s*3.91)+1.15*exp(-s*18.5);
 c+=mix(vec3(.42,.315,.12),vec3(.119,.168,.344),night)*luz*(1.-.8*cl);
 float disco=1.-smoothstep(.019,.021,s);
 c=mix(c,vec3(1.,1.,.977),disco*(1.-.62*cl));
 c+=mix(vec3(.083,.06,.028),vec3(.033,.036,.061),night)*exp(-143.*abs(d.y-sun.y))*exp(-s*4.);
 if(night>.5){
  vec2 astro=420.*d.xz/(1.+h);
  float ponto=1.-smoothstep(.035,.285,length(fract(astro)-.5));
  c+=step(.992,hash(floor(astro)))*ponto*smoothstep(.13,.4,h)*.87*(1.-cl);
 }
 `+antes.slice(antes.indexOf(' if(chuva>.001)'));
 m.fragmentShader=m.fragmentShader.replace('if(espelho>.5)c*=c;', 'if(espelho>.5){c*=c;c+=vec3(2.1,1.6,.92)*disco*(1.-night*.79)*(1.-chuva)*(1.-cl);}');
 m.needsUpdate=true
})();

