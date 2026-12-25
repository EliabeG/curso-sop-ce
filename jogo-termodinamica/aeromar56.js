'use strict';
// E1 · QA-09 · Orla Térmica r56 · Corretor automatizado /root/flora56.
// Detalhes mecânicos da frota de Costa Clara em coordenadas locais.
const aeromar56=(()=>{
 const acabados=new WeakSet();
 let superficie;
 // Uma só amostra de referência para toda a frota. Os quatro canais contêm
 // verniz escovado, manchas salinas, sarja de carbono e grão do alumínio.
 // Só é gerada quando o primeiro veículo a usa. Não avança a semente da cidade.
 function textura(){
  if(superficie)return superficie;
  const n=512,dados=new Uint8Array(n*n*4),{sin,cos,PI}=Math,arco=2*PI/n;
  let estado=556021;
  const sortear=()=>((estado=Math.imul(1664525,estado)+1013904223>>>0)>>>8)/16777216;
  const faixa=Array.from({length:n},()=>sortear()-.5);
  for(let y=0;y<n;y++)for(let x=0;x<n;x++){
   const k=4*(x+y*n),u=x*arco,v=y*arco;
   const a=x+y,b=x-y,abaixo=((a>>3)-(b>>3))&3;
   const feixe=abaixo<2?a:b,cross=abaixo<2?b:a;
   const grao=sortear()-.5;
   dados[k]=128+grao*121+faixa[y]*53;
   dados[k+1]=132+29*sin(3*v+3*sin(u))+19*sin(7*u+v)+19*cos(11*u+3*v)
      +8*sin(21*v+6*u)+9*sin(48*u+sin(v))+grao*49;
   dados[k+2]=113+(abaixo<2?29:-24)+55*sin(((feixe&7)+.5)*PI/8)
      -34*cos((cross&15)*PI/8)+grao*27;
   dados[k+3]=118+69*faixa[x]+31*grao+15*sin(v+15*u);
  }
  for(let i=0;i<260;i++){
   const x=sortear()*n|0,y=sortear()*n|0,m=2+sortear()**3*37,d=sortear()*.74-.37;
   for(let j=0;j<m;j++){
    const k=4*(((x+j)&511)+n*((y+Math.round(j*d))&511));
    dados[k]=236;dados[(k+4*n)%dados.length]=81
   }
  }
  superficie=new T.DataTexture(dados,n,n);
  superficie.name='Costa Clara · verniz, sal, sarja e metal';
  superficie.wrapS=superficie.wrapT=T.RepeatWrapping;
  superficie.generateMipmaps=true;superficie.magFilter=T.LinearFilter;
  superficie.minFilter=T.LinearMipmapLinearFilter;superficie.needsUpdate=true;
  return superficie
 }
 // Projeção nas superfícies locais, sem depender de UVs de caixas, tubos ou
 // decalques. A sarja fica só nas peças escuras. Os mipmaps atenuam os fios
 // na distância, e a luz rasante acompanha a exposição inicial do veículo.
 function revestir(m,unidade=1,sarja=.28,verniz=.55,sal=.42){
  if(!m||!m.isMeshPhongMaterial||acabados.has(m))return;
  acabados.add(m);
  const preparar=m.onBeforeCompile,chave=m.customProgramCacheKey();
  m.customProgramCacheKey=()=>chave+'-costa-56';
  m.onBeforeCompile=function(s,renderer){
   preparar.call(this,s,renderer);
   s.uniforms.trama56={value:textura()};
   s.uniforms.fibra56={value:new T.Vector4(unidade*3.25,sarja,verniz,sal)};
   const dados='varying vec3 local56,eixo56;\nuniform vec4 fibra56;\n';
   s.vertexShader=dados+s.vertexShader.replace('#include <begin_vertex>',`
    #include <begin_vertex>
    local56=position*fibra56.x;
    eixo56=normal;
   `);
   s.fragmentShader=dados+'uniform sampler2D trama56;\n'+s.fragmentShader
   .replace('#include <color_fragment>',`
    #include <color_fragment>
    vec3 peso56=eixo56*eixo56;
    peso56*=peso56;
    peso56/=max(.0001,peso56.x+peso56.y+peso56.z);
    vec4 tramaLocal56=texture2D(trama56,local56.zy)*peso56.x+
     texture2D(trama56,local56.xz)*peso56.y+texture2D(trama56,local56.xy)*peso56.z;
    tramaLocal56-=vec4(.50,.515,.527,.466);
    float escuro56=1.-smoothstep(.075,.48,max(max(diffuseColor.r,diffuseColor.g),diffuseColor.b));
    float carbono56=fibra56.y*escuro56;
    diffuseColor.rgb*=1.+.16*tramaLocal56.r+.44*fibra56.w*tramaLocal56.g+
     carbono56*tramaLocal56.b*1.36+.32*tramaLocal56.a*fibra56.z;
   `)
   .replace('#include <opaque_fragment>',`
    vec3 olho56=normalize(vViewPosition);
    float vis56=1.-clamp(abs(dot(normal,olho56)),0.,1.);
    vec3 raio56=inverseTransformDirection(reflect(-olho56,normal),viewMatrix);
    vec3 ceu56=mix(vec3(.19,.42,.43),vec3(.48,.72,.94),smoothstep(-.18,.27,raio56.y));
    ceu56+=vec3(.49,.42,.37)*(1.-smoothstep(.02,.19,abs(raio56.y-.065)));
    float intensidade56=clamp(.05+dot(outgoingLight,vec3(.21,.72,.07))*.82,.04,.58);
    float fr56=vis56*vis56*(.52+.48*vis56);
    float brilho56=.56*fr56+.022+.055*escuro56;
    brilho56*=fibra56.z*(1.+tramaLocal56.r*.52+carbono56*tramaLocal56.b);
    outgoingLight+=ceu56*brilho56*(intensidade56+.058);
    #include <opaque_fragment>
   `)
  };
  m.needsUpdate=true
 }
 function acabamento(raiz,escala=1,sal=.42,tipo,apoios){
  raiz.traverse(o=>{
   const m=o.material;if(!m||!m.isMeshPhongMaterial||m.map)return;
   const nome=m.name;
   if(/Vidro|Objetiva|Viseira|Para-brisa|Visor/i.test(nome))revestir(m,escala,0,1,.08);
   else if(/Alumínio|Metal|Usinagem|Metais|Inox/i.test(nome))revestir(m,escala,.07,1.18,sal);
   else if(/Fibra|Neoprene|Estofado|Lona|Borracha/i.test(nome))revestir(m,escala,1.15,.28,.24);
   else revestir(m,escala,.47,.79,sal)
  });
  if(tipo)equipar(raiz,tipo,apoios)
 }
 function equipar(p,tipo,apoios){
  const {montar,caixa,aro,disco,projetor}=veicular57;
  const {cos,sin,PI}=Math,dupla=[-1,1],grafite=0x273644,borracha=0x0b111a,aco=0x728393,
   aluminio=0xc4d1d7,colete=0xf57023,ciano=0x20bebc,creme=0xe7e6d5;
  if(tipo==='aratu')montar(p,'Flutuadores de salvamento e fixações dos esquis',52,l=>{
   for(const s of dupla){
    // Embalagem recolhida sobre os patins. A faixa inferior fica livre
    // para contato, com amarras em cada extremo e garrafas nas travessas.
    const x=s*1.217;
    l.pele(0xe79a28,20,8,(u,v)=>{
     const a=PI*2*u,r=Math.sqrt(Math.max(0,1-Math.abs(2*v-1)**8));
     return [x+.128*r*cos(a),.213+.104*r*sin(a),-1.64+3.206*v]
    });
    l.fio(0xffd275,[[x+s*.088,.252,-1.48],[x+s*.117,.251,-.982],[x+s*.117,.251,.976],[x+s*.088,.252,1.426]],.009);
    for(const z of [-1.178,-.697,-.226,.256,.722,1.088]){
     aro(l,grafite,x,.213,z,.123,.014,'z',18);
     l.bloco(borracha,x-s*.079,.126,z,.125,.079,.057);
     l.bloco(aluminio,x+s*.119,.203,z,.027,.064,.058);
     l.bloco(grafite,x+s*.133,.207,z,.008,.026,.039)
    }
    for(const z of [-1.31,1.193]){
     disco(l,grafite,s*.941,.402,z+.042,.081,.387,'z',16);
     for(const d of dupla)aro(l,aluminio,s*.941,.402,z+.042+d*.139,.082,.011,'z',14);
     disco(l,0xba8543,s*.941,.402,z+.257,.039,.065,'z');
     l.fio(borracha,[[s*.941,.402,z+.282],[s*1.024,.352,z+.312],[s*1.148,.272,z+.328]],.019,5)
    }
    for(let j=0;j<3;j++)l.bloco(0xdfd6ae,s*1.344,.211,-.538+.073*j,.011,.103,.041,.289)
   }
  },'aratu');
  if(tipo==='arraia'){
   montar(apoios.casco,'Estropos, defensas e argolas de popa',25,l=>{
    for(const s of dupla){
     const x=.321*s;
     l.fio(aco,[[x,.192,1.545],[x,.283,1.55],[x,.336,1.483],[x,.325,1.364],[x,.266,1.329]],.016,6);
     aro(l,aluminio,x,.212,1.579,.043,.009,'x',14);
     disco(l,grafite,x,.237,1.447,.04,.17,'z',14);
     for(let i=0;i<5;i++)aro(l,i===2?colete:aco,x,.237,1.394+.024*i,.042,.005,'z',12);
     for(let i=0;i<5;i++)l.bloco(0x3a434e,.132*s,.195,1.429+i*.032,.101,.005,.01,0,.19*s);
     l.fio(grafite,[[s*.273,.539,1.097],[s*.286,.594,1.062],[s*.307,.595,.967],[s*.303,.519,.876]],.023,6);
     for(let i=0;i<4;i++)aro(l,aco,s*(.29+.004*i),.594,.989+.017*i,.024,.004,'z',10)
    }
   },'arraia');
   montar(apoios.bico,'Anel do direcionador e pinos de retenção',18,l=>{
    aro(l,aluminio,0,0,.132,.117,.008,'z',20);
    for(let j=0;j<8;j++){
     const a=PI*j/4;
     disco(l,aco,.108*cos(a),.108*sin(a),.146,.011,.025,'z',6)
    }
   },'arraia-bocal')
  }
  if(tipo==='gondola')montar(p,'Molduras de inspeção e ventilação da cabine',36,l=>{
   for(const s of dupla){
    const z=s*1.193;
    aro(l,aco,0,-2.308,z,.249,.016,'y',24);
    disco(l,grafite,0,-2.31,z,.072,.068,'y',16);
    for(let j=0;j<8;j++){
     const a=PI*j/4;
     l.bloco(aco,.151*cos(a),-2.318,z+.151*sin(a),.211,.018,.017,0,-a);
     disco(l,aluminio,.245*cos(a),-2.293,z+.245*sin(a),.016,.016,'y',6)
    }
    for(const d of dupla){
     const x=d*1.324;
     for(const y of [-4.697,-3.214]){
      disco(l,grafite,x,y,s*1.925,.102,.112,'y',14);
      disco(l,aluminio,x,y+.013,s*1.925,.105,.02,'y',14)
     }
     l.fio(aco,[[x,-4.661,s*1.925],[d*1.394,-4.415,s*1.995],[d*1.394,-3.54,s*1.995],[x,-3.262,s*1.925]],.02,6)
    }
    caixa(l,grafite,0,-5.757,s*.95,1.254,.061,.676,.144,3);
    caixa(l,aco,0,-5.794,s*.95,1.162,.023,.592,.111,3);
    for(let j=-4;j<=4;j++)l.bloco(borracha,j*.109,-5.812,s*.95,.042,.018,.44);
    for(const d of dupla)projetor(l,d*.928,-5.489,2.082*s,.079,s)
   }
  },'gondola');
  if(tipo==='gaviao'){
   // A estrutura e o gimbal estão em milímetros, com escala de cena .001.
   montar(apoios.corpo,'Barramento traseiro, proteção e engates',16,l=>{
    for(const s of dupla){
     const x=s*114;
     l.fio(aco,[[x,38,237],[x,49,275],[s*94,46,288],[s*69,25,288],[s*69,-12,272],[s*69,-17,247]],4,6);
     l.fio(borracha,[[x,-41,242],[x,-57,273],[s*82,-62,281],[s*42,-58,272],[s*39,-43,248]],5,6);
     for(let i=0;i<3;i++)disco(l,i===1?colete:aco,s*(41+i*17),-54,271+i*4,7,12,'x',10);
     disco(l,aco,s*82,-44,252,13,27,'z');
     disco(l,borracha,s*82,-44,269,9,7,'z')
    }
   },'gaviao');
   montar(apoios.movel,'Para-sóis da câmera infravermelha',16,l=>{
    for(const [x,r] of [[-40,38],[43,29]]){
     l.pele(grafite,22,3,(u,v)=>{
      const a=(u-.5)*PI*1.14,k=r+2.5*v;
      return [x+k*sin(a),-5+k*cos(a),-78-v*(16+12*cos(a))]
     });
     aro(l,aluminio,x,-5,-87,r*.836,1.1,'z',22);
     for(const s of dupla)disco(l,aco,x+s*r*.9,-3,-79,2.5,6,'z',8)
    }
   },'gaviao-gimbal')
  }
  if(tipo==='hidro'){
   montar(apoios.prancha,'Distribuidor de água e presilhas dos bocais',19,l=>{
    for(const s of dupla){
     const x=.254*s;
     for(const d of dupla){
      const z=d*.1;
      l.fio(aco,[[s*.039,.174,z],[s*.082,.148,z],[s*.163,.117,z],[s*.206,.1,z]],.021,6);
      disco(l,0xc98c44,s*.127,.128,z,.027,.026,'x',10)
     }
     aro(l,aluminio,x,.054,0,.104,.005,'y',20);
     for(let j=0;j<8;j++){
      const a=PI*j/4;
      l.bloco(grafite,x+.109*cos(a),.069,.109*sin(a),.012,.034,.014,0,-a)
     }
     l.fio(borracha,[[s*.269,.204,.098],[s*.259,.269,.098],[s*.262,.318,.049],[s*.278,.333,.012]],.009);
     l.bloco(colete,s*.261,.271,.091,.039,.022,.019,.32)
    }
   },'hidro');
   montar(apoios.peito,'Resgate • sinalizador e fixação dorsal',18,l=>{
    caixa(l,grafite,0,.338,.124,.143,.19,.079,.029);
    caixa(l,colete,0,.343,.161,.119,.166,.043,.017);
    l.bloco(borracha,0,.373,.186,.091,.048,.012);
    for(const s of dupla){
     l.bloco(s<0?ciano:aluminio,s*.02,.374,.193,.032,.026,.007);
     l.fio(borracha,[[s*.055,.286,.161],[s*.091,.256,.142],[s*.138,.272,.122]],.01)
    }
    for(let i=0;i<4;i++)l.bloco(grafite,0,.293+.013*i,.184,.081,.006,.006)
   },'hidro-costas')
  }
 }
 return {revestir,acabamento}
})();
