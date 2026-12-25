'use strict';
// Costa Clara • edifícios de uso misto. A posição dos núcleos vem de fachadas.js.
// O projeto e o acabamento são fixos por endereço e não usam a semente da cidade.
const torres56=(()=>{
 const {PI,abs,min,max,cos,sin}=Math,dupla=[-1,1],passo=3.28;
 const lajes58=new Map(),residencias=new Map(),recorte={value:new T.Vector4(0,0,0,0)};
 const chave=(x,z)=>x+','+z;
 const apartamento=(x,z)=>residencias.get(chave(x,z))||null;
 const apartamentos=()=>Array.from(residencias.values());
 function abrir(a){
  if(!a){recorte.value.set(0,0,0,0);return}
  const apto=apartamento(a.x,a.z);
  if(!apto)throw Error('Endereço sem varanda '+chave(a.x,a.z));
  recorte.value.set(apto.x,apto.piso,apto.parede,apto.face)
 }
 // Cor de laje, painel de destaque, guarda-corpo, metal e caixilho.
 const tintas=[
  [0xffedd1,0x914729,0x176466,0x845535,0x433635],
  [0xe0e4df,0x236277,0x467f8c,0x37464b,0x273941],
  [0xf7dbbc,0xc4643a,0xa95237,0x443333,0x463837],
  [0xf0eee2,0x518273,0x509885,0x56858a,0x567274],
  [0xf9e8d4,0x982a3f,0x315057,0x80434b,0x3b333e],
  [0xdedbd1,0x465366,0x395f74,0x445067,0x252f39],
  [0xffdfb2,0xc9864b,0x406865,0xa17148,0x4b4033],
  [0xdfe3da,0x164b57,0x2f7581,0x3e5a65,0x363e44],
  [0xffebdc,0xe08974,0x508b99,0x865941,0x4e3e39],
  [0xe6e3ce,0x426558,0x3a5448,0x6f523d,0x374543]
 ];
 // As cotas das torres e as três fachadas históricas vêm de mundo.js.
 // Em cada avenida, o projeto especifica nome, partido das varandas,
 // paleta, desenho dos caixilhos e distância entre eixos em metros.
 const projetos=new Map();
 function avenida(x,quadras){
  for(const [z,nome,estilo,cores,folha,modulo] of quadras){
   const rua=['Av. do Norte','Rua do Mercado','Rua do Píer','Av. da República',
    'Av. da Usina','Rua do Sol','Av. Sul'][Math.round((z+300)/100)];
   const numero=2*(400+x)+(z>Math.round(z/100)*100?1:0);
   projetos.set(chave(x,z),{nome,rua,numero,estilo,cores,folha,modulo})
  }
 }
 avenida(-367,[
  [-67,'Pitombeira',2,6,2,4.15],[-33,'Vila Verde',6,9,0,3.61],[67,'Os Girassóis',4,8,3,3.9]
 ]);
 avenida(-333,[
  [-267,'Olaria do Norte',2,2,3,3.83],[-233,'Sombra da Mata',6,3,2,3.26],
  [-67,'Sobrado das Artes',4,4,0,4.09],[-33,'Jardins do Poço',6,0,1,3.16],[133,'Jenipapo',0,6,2,3.78]
 ]);
 avenida(-267,[
  [-233,'Estação',5,5,3,2.88],[133,'Cata-vento',1,7,0,2.54],[167,'Casa das Dunas',2,0,1,3.84]
 ]);
 avenida(-233,[
  [-267,'Cajazeiras',0,9,1,3.9],[133,'Vila do Mel',4,6,3,4.05],[167,'Aroeira',6,4,0,3.65]
 ]);
 avenida(-167,[
  [-267,'Jardim das Fontes',6,7,2,3.58],[-233,'Capibaribe',3,1,1,3.41],
  [-133,'Pátio dos Arcos',4,2,0,4.24],[-67,'Colunas',1,5,1,2.58],[-33,'Praça do Carmo',2,8,2,4.01],
  [67,'Serra Clara',5,3,3,3.32],[233,'Três Irmãos',0,0,0,3.69],[267,'Alameda',1,9,2,2.71]
 ]);
 avenida(-133,[
  [-267,'Boreal',1,1,3,2.79],[-233,'Poente',0,2,0,3.63],[-133,'Avenida',5,7,1,3.06],
  [-67,'Vila do Píer',3,6,3,3.39],[-33,'Cristal',1,3,1,2.62],[133,'Vereda',6,6,2,3.84],
  [167,'Palácio das Águas',3,3,0,3.19],[233,'Cedro',5,0,3,3.09],[267,'Bosque das Aves',4,9,2,4.21]
 ]);
 avenida(-67,[
  [-233,'Boa Viagem',4,1,1,3.68],[-67,'Jangadeiros',0,3,0,3.56],[-33,'Cais do Porto',5,2,2,3.27],
  [33,'Pedra do Mar',2,5,3,4.19],[167,'Nascente',3,8,0,3.26],[233,'Morada do Sol',6,2,1,3.71],
  [267,'Jardim do Farol',1,6,1,2.76]
 ]);
 avenida(-33,[
  [-267,'Canto da Praia',3,7,0,3.57],[-167,'Vela Branca',5,1,2,3.19],
  [-133,'Enseada',0,7,3,3.82],[-33,'Céu Azul',3,1,0,3.07],[33,'Casa da Maré',2,3,1,4.17],
  [67,'Varandas da Brisa',6,8,3,3.67],[133,'Mirante',0,4,0,3.81],[167,'Cinema Luz',4,8,1,3.83]
 ]);
 function fracao(x){return x-Math.floor(x)}
 const ruido=(b,k)=>fracao(sin(b.x*8.913+b.z*11.167+k*17.769)*7193.367);
 const polar=b=>b.x===-33&&b.z===133,azul=b=>b.x===-33&&b.z===-33;
 const cinema=b=>b.x===-33&&b.z===167;
 // Os quadros de traco51.js ficam nas empenas externas destes lotes.
 const muralZ=(x,z)=>x===-33&&(z===67||z===-133)||x===-267&&z===-233;
 const muralX=(x,z)=>x===-133&&z===267;
 function portaria(b){
  const {x,z,d,w}=b;
  const sx=Math.round(x/100)*100>x?1:-1,sz=Math.round(z/100)*100>z?1:-1;
  // A porta fica no vão externo, longe da vitrine especial da face leste.
  // Se ainda houver uma quadra inteira como colisor, retorna pelo passeio.
  const px=x+sx*w*.375,parede=z+sz*d*.5;
  let pz=parede+sz*2.85;
  for(const l of borders)if(abs(px-l.x)<l.w+.82&&abs(pz-l.z)<l.d+.82)pz=l.z+sz*(l.d+.82);
  b.entrada=sz;
  return Object.freeze({x:px,z:pz,yaw:sz>0?0:PI})
 }
 function preparar(torres){
  const atributos=new Map();
  residencias.clear();
  for(const b of torres){
   const {x,z,lote,indice,pisos}=b;
   const projeto=projetos.get(chave(x,z));
   if(!projeto)throw Error('Projeto ausente em '+chave(x,z));
   const {nome,rua,numero,estilo,cores,folha,modulo}=projeto;
   const face=muralZ(x,z)?-1:Math.round(z/100)*100>z?1:-1;
   // Nos sobrados a própria marquise da loja se estende até a varanda.
   const piso=pisos===1?4.115:4+passo*min(pisos-1,ruido(b,0)<.49?1:2);
   b.apto=Object.freeze({x,z,nome,rua,numero,face,piso,parede:z+b.d*face*.5,largura:6,profundidade:1.48,
    vao:4.6,altura:2.72,porta:portaria(b)});
   residencias.set(chave(x,z),b.apto);
   // As quatro vitrines físicas de mundo.js avançam além do núcleo.
   // Registra-se só o trecho exposto, mantendo a faixa da portaria livre.
   if(typeof obstaculos56!=='undefined')for(const s of dupla)for(const lado of dupla)
    obstaculos56.incluir('vitrine',x+s*(b.w*.5+.632),z+lado*b.d*.32,.756,4.285,2.63);
   b.estilo=estilo;b.tinta=tintas[cores];b.folha=folha;b.modulo=modulo;
   lote.setColorAt(indice,new T.Color(b.tinta[0]).lerp(new T.Color(b.tinta[1]),[.04,.09,.15,.07][folha]));
   b.numero=ruido(b,21);
   b.margem=[.058,.034,.155,.043,.098,.029,.103][estilo]+.012*folha;
   // Peitoril e verga usam a mesma fração no shader e no relevo.
   b.peitoril=[.129,.208,.724,.134,.403,.17,.578][estilo]/passo;
   b.verga=[.479,.457,.595,.411,.493,.497,.569][estilo]/passo;
   if(!atributos.has(lote)){
    // O cubo é compartilhado por toda a cidade. Só a geometria do lote
    // que recebe os atributos de fachada específicos precisa de cópia.
    const a=new T.InstancedBufferAttribute(new Float32Array(4*lote.count),4);
    const v=new T.InstancedBufferAttribute(new Float32Array(2*lote.count),2);
    lote.geometry=lote.geometry.clone();lote.geometry.setAttribute('projeto56',a);
    lote.geometry.setAttribute('janela57',v);atributos.set(lote,{a,v})
   }
   const {a,v}=atributos.get(lote);
   a.setXYZW(indice,modulo,b.margem,b.peitoril,piso*face);
   v.setXY(indice,b.verga,folha)
  }
 }
 // Escala métrica independente do comprimento da peça. As placas, o aço e
 // a madeira usam a mesma folha de materiais que as casas da rua.
 function revestimento(){
  if(typeof materiais56==='undefined')return matte(0xffffff);
  const m=materiais56.padrao({vertexColors:false,normalScale:new T.Vector2(.57,.57)});
  const original=m.onBeforeCompile;
  m.customProgramCacheKey=()=>'torres56-revestimento';
  m.onBeforeCompile=function(s,r){
   original.call(this,s,r);
   const escala=materiais56.metros.map((v,i)=>'if(abs(indice56-'+i+'.)<.4)passo56='+v.toFixed(3)+';').join('\n');
   s.vertexShader=s.vertexShader.replace('#include <uv_vertex>',`
    #include <uv_vertex>
    vec3 ext56=vec3(length(instanceMatrix[0].xyz),length(instanceMatrix[1].xyz),length(instanceMatrix[2].xyz));
    vec3 p56=position*ext56;
    vec2 pt56=abs(normal.y)>.68?p56.xz:abs(normal.x)>.65?p56.zy:p56.xy;
    float passo56=1.;
    ${escala}
    pt56/=passo56;
    vMapUv=pt56; vNormalMapUv=pt56; vRoughnessMapUv=pt56; vAoMapUv=pt56;`)
  };
  return m
 }
 function guarda(){
  const m=new T.MeshPhongMaterial({color:0xffffff,transparent:true,depthWrite:false,opacity:.41,
   side:T.DoubleSide,specular:0x8ca3ae,shininess:81});
  m.forceSinglePass=true;
  m.customProgramCacheKey=()=>'torres56-vidro';
  m.onBeforeCompile=s=>{
   s.fragmentShader=s.fragmentShader.replace('#include <opaque_fragment>',`
    float rasante56=1.-abs(dot(normal,normalize(vViewPosition)));
    diffuseColor.a+=.21*rasante56*rasante56;
    outgoingLight+=vec3(.018,.038,.05)*rasante56;
    #include <opaque_fragment>`)
  };
  return m
 }
 // Uma esquadria tem dois montantes e duas travessas com retorno até a
 // alvenaria. A divisão central muda conforme o tipo de vidro do núcleo.
 function moldura(){
  const pos=[],ix=[];
  function quadro(x,y,w,h){
   const i=pos.length/3,x1=x-w/2,x2=x+w/2,y1=y-h/2,y2=y+h/2;
   for(const z of [-.5,.5])pos.push(x1,y1,z,x2,y1,z,x2,y2,z,x1,y2,z);
   ix.push(i+4,i+5,i+6,i+4,i+6,i+7);
   for(let l=0;l<4;l++){
    const a=i+l,b=i+(l+1)%4;
    ix.push(a,b,a+4,b,b+4,a+4)
   }
  }
  for(const s of dupla){
   quadro(.496*s,0,.017,.999);
   quadro(0,.494*s,.981,.019)
  }
  const g=new T.BufferGeometry();
  g.setAttribute('position',new T.Float32BufferAttribute(pos,3));g.setIndex(ix);g.computeVertexNormals();
  return g
 }
 function sacada(){
  const s=new T.Shape();
  s.moveTo(-.5,-.5);s.lineTo(.5,-.5);s.lineTo(.5,.01);
  s.quadraticCurveTo(.5,.5,.39,.5);s.lineTo(-.39,.5);
  s.quadraticCurveTo(-.5,.5,-.5,.01);s.closePath();
  const g=new T.ExtrudeGeometry(s,{depth:1,steps:1,curveSegments:4,bevelEnabled:false});
  g.translate(0,0,-.5);g.rotateX(PI/2);return g
 }
 function folhagem(){
  const p=[],cor=[],ix=[];
  for(let i=0;i<8;i++){
   const a=i*2.39996,l=.3+.238*sin(i*1.741),h=.66+.26*cos(i*1.38),ini=p.length/3;
   for(let j=0;j<=2;j++){
    const f=j/2,d=l*f,y=h*(1.6*f-.74*f*f)-(i%3===1?.64:0)*f*f*f;
    for(const s of dupla){
     const w=s*(j===2?.006:j===0?.012:.102);
     p.push(cos(a)*d+sin(a)*w,y,sin(a)*d-cos(a)*w);
     cor.push(.54+.46*f,.53+.46*f,.37+.55*f)
    }
    if(j>0){
     const n=ini+j*2;ix.push(n-2,n-1,n,n,n-1,n+1)
    }
   }
  }
  const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(p,3));
  g.setAttribute('color',new T.Float32BufferAttribute(cor,3));g.setIndex(ix);g.computeVertexNormals();return g
 }
 // Módulos cerâmicos vazados com retorno até o fundo de cada losango.
 function cobogo(){
  const p=[],cores=[],ix=[];
  function face(a,b,c,d,t){
   const i=p.length/3;
   p.push(...a,...b,...c,...d);
   for(let k=0;k<4;k++)cores.push(t,t,t);
   ix.push(i,i+1,i+3,i+1,i+2,i+3)
  }
  for(let j=0;j<5;j++)for(let i=0;i<2;i++){
   const pt=(x,y,z)=>[(i+.5+x)/2-.5,(j+.5+y)/5-.5,z];
   const beiral=[pt(-.5,-.5,.5),pt(.5,-.5,.5),pt(.5,.5,.5),pt(-.5,.5,.5)];
   const vao=z=>[pt(0,-.44,z),pt(.44,0,z),pt(0,.44,z),pt(-.44,0,z)];
   const f=vao(.5),g=vao(-.5);
   for(let l=0;l<4;l++){
    const m=(l+1)%4;
    face(beiral[l],beiral[m],f[m],f[l],.954+.044*((i+j)%2));
    face(f[l],f[m],g[m],g[l],l<2?.743:.481)
   }
  }
  const g=new T.BufferGeometry();
  g.setAttribute('position',new T.Float32BufferAttribute(p,3));
  g.setAttribute('color',new T.Float32BufferAttribute(cores,3));g.setIndex(ix);g.computeVertexNormals();return g
 }
 function construir(torres){
  preparar(torres);
  const grupo=new T.Group();grupo.name='Torres • Costa Clara';scene.add(grupo);
  const lotes=[],setores=[],pose=new T.Object3D(),tom=new T.Color();
  // As instâncias de uma mesma face são copiadas em blocos contíguos.
  // A visibilidade é calculada por face e distância, uma vez por setor.
  function lote(g,m,nome,textura=false){
   const partes=new Map();let total=0;
   function por(setor,c,x,y,z,w,h,d,ang=0,indice=0,rx=0){
    if(!partes.has(setor))partes.set(setor,{p:[],c:[],i:[]});
    const a=partes.get(setor);
    pose.position.set(x,y,z);pose.scale.set(w,h,d);pose.rotation.set(rx,ang,0,'YXZ');pose.updateMatrix();
    a.p.push(...pose.matrix.elements);tom.setHex(c);a.c.push(tom.r,tom.g,tom.b);
    if(textura)a.i.push(indice);total++
   }
   lotes.push(()=>{
    if(!total)return ()=>{};
    const o=new T.InstancedMesh(g,m,total);
    o.name='Torres 56 • '+nome;o.frustumCulled=false;o.receiveShadow=true;
    o.instanceMatrix.setUsage(T.DynamicDrawUsage);o.setColorAt(0,tom);o.instanceColor.setUsage(T.DynamicDrawUsage);
    const indice=textura?new T.InstancedBufferAttribute(new Float32Array(total),1).setUsage(T.DynamicDrawUsage):null;
    if(indice)g.setAttribute('indice56',indice);
    grupo.add(o);
    const blocos=[];
    for(const [setor,{p,c,i}] of partes)blocos.push({setor,p:new Float32Array(p),c:new Float32Array(c),
     i:indice?new Float32Array(i):null,n:c.length/3});
    partes.clear();
    return ()=>{
     let n=0,inicio=Infinity;
     for(const b of blocos){
      if(!b.setor.visivel){b.offset=-1;continue}
      if(b.offset===n){n+=b.n;continue}
      inicio=min(inicio,n);b.offset=n;
      o.instanceMatrix.array.set(b.p,n*16);o.instanceColor.array.set(b.c,n*3);
      if(indice)indice.array.set(b.i,n);n+=b.n
     }
     o.visible=n>0;o.count=n;
     if(inicio<n)for(const a of [o.instanceMatrix,o.instanceColor,indice])if(a){
      // Uma câmera auxiliar pode mudar os lotes antes do upload anterior.
      // Nesse caso a faixa atual engloba também a primeira alteração.
      const k=a.updateRanges.length?min(inicio*a.itemSize,a.updateRanges[0].start):inicio*a.itemSize;
      a.clearUpdateRanges();a.addUpdateRange(k,n*a.itemSize-k);a.needsUpdate=true
     }
    }
   });
   return por
  }
  const mineral=revestimento(),liga=paint(0xffffff,{shininess:46,specular:0x404c58});
  const bloco=lote(cube.clone(),mineral,'revestimentos',true),curva=lote(sacada(),mineral,'sacadas curvas',true);
  const barra=lote(cube,liga,'perfis'),vidro=lote(plane,guarda(),'guarda-corpos');
  const aro=lote(moldura(),liga,'esquadrias'),verde=lote(folhagem(),
   matte(0xffffff,{vertexColors:true,side:T.DoubleSide}),'jardins');
  const ceramica=lote(cobogo(),matte(0xffffff,{vertexColors:true,side:T.DoubleSide}),'cobogós');
  const luz=lote(cube,flat(0xffffff),'iluminação');
  // Uma folha de endereços, uma malha. A placa acompanha o mesmo
  // centro da porta usado na aproximação e no retorno do elevador.
  function identificar(){
   const pos=[],uv=[],colunas=5,linhas=Math.ceil(torres.length/colunas);
   if(!linhas)return;
   const atlas=texture(colunas*400,linhas*72,(c,w,h)=>{
    for(const [i,b] of torres.entries()){
     const a=b.apto,s=b.entrada,x=a.porta.x,z=b.z+s*(b.d*.5+.418);
     const u=i%colunas*400,v=Math.floor(i/colunas)*72;
     c.save();c.translate(u,v);
     c.fillStyle='#'+b.tinta[4].toString(16).padStart(6,'0');c.fillRect(0,0,400,72);
     c.fillStyle='#ffebbc';c.fillRect(310,9,1,54);
     c.strokeStyle='#fde4b4';c.lineWidth=2;c.strokeRect(13,11,48,49);
     c.beginPath();c.moveTo(37,12);c.lineTo(37,60);
     c.moveTo(18,30);c.lineTo(25,22);c.lineTo(32,30);c.moveTo(25,22);c.lineTo(25,46);
     c.moveTo(43,39);c.lineTo(50,46);c.lineTo(57,39);c.moveTo(50,46);c.lineTo(50,22);c.stroke();
     c.textBaseline='middle';c.textAlign='center';
     c.font=b.estilo%2?'bold 31px Arial':'bold 32px Georgia';c.fillText(a.nome,186,25,226);
     c.font='bold 15px Arial';c.fillText('E L E V A D O R',185,54,222);
     c.font='bold 34px Arial';c.fillText(String(a.numero),353,38,67);c.restore();
     for(const k of [0,1,2,2,1,3]){
      pos.push(x+(k%2-.5)*s*2.72,2.862+(k<2?-.239:.239),z);
      uv.push((u+3+(k%2)*394)/w,1-(v+(k<2?70:2))/h)
     }
    }
   });
   const g=new T.BufferGeometry();
   g.setAttribute('position',new T.Float32BufferAttribute(pos,3));
   g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));
   const placas=mesh(g,flat(0xffffff,{map:atlas}),0,0,0,grupo,false);
   placas.name='Portarias · Costa Clara';placas.receiveShadow=false
  }
  identificar();
  function setor(b,fx,fz,nivel,baixo,alto){
   const cx=b.x+fx*b.w*.5,cz=b.z+fz*b.d*.5;
   const margem=[11,8,5][nivel],dx=margem+(fx?1.9:b.w*.5),dz=margem+(fz?1.6:b.d*.5);
   const teto=!fx&&!fz;
   const limites=new T.Box3(V(cx-dx,(baixo??(teto?3.4+b.h:0))-margem,cz-dz),V(cx+dx,(alto??(7.3+b.h))+margem,cz+dz));
   const s={b,fx,fz,nivel,limites,teto,baixo,alto};setores.push(s);return s
  }
  function cobertura(b){
   const {x,z,w,d,h,apto,estilo}=b,topo=4+h;
   const aceitaVoo=polar(b)||typeof plano43!=='undefined'&&plano43.reservada(x,z);
   if(!aceitaVoo&&b.numero<.354)return;
   const secoes=[0,1,2].map(n=>setor(b,0,0,n));
   const [base,acento,,metal,perfil]=b.tinta;
   function por(fn,lod,c,u,y,v,l,a,p,ind=0){
    fn(secoes[lod],c,x+u,topo+y,z+v,l,a,p,0,ind)
   }
   const placa=(...args)=>por(bloco,...args),tubo=(...args)=>por(barra,...args);
   // O piso de missão conserva a cota do volume técnico original. As
   // instalações ficam fora do quadrado de 16,5 m reservado para manobras.
   if(aceitaVoo){
    placa(0,polar(b)?0xd5cfbd:0xb6b6af,0,2.04,0,w*.59,.11,d*.64,1);
    for(const s of dupla){
     tubo(1,metal,0,2.019,s*d*.32,w*.59,.131,.066);
     tubo(1,metal,s*w*.295,2.019,0,.066,.131,d*.64);
     placa(1,base,s*w*.413,.264,0,2.147,.103,d*.827,9);
    }
    // Caixa de acesso de manutenção e escada marinheiro na lateral oposta
    // ao mastro de orientação. A escada desemboca no recuo do telhado.
    const u=-w*.403;
    placa(1,base,u,1.438,1.2,2.7,2.412,3.72,1);
    placa(1,acento,u,2.655,1.2,2.87,.17,3.92,1);
    placa(1,0x95978e,u,1.347,-.677,1.119,2.112,.085,13);
    tubo(2,perfil,u+.431,1.173,-.746,.065,.282,.114);
    for(let j=0;j<6;j++)tubo(2,perfil,u,.614+.071*j,-.726,.823,.029,.034);
    for(const s of dupla)tubo(1,perfil,u+s*.364,1.575,3.454,.064,2.693,.066);
    for(let i=0;i<8;i++)tubo(1,metal,u,.541+i*.3,3.454,.764,.056,.069);
    for(const s of dupla)for(const y of [.678,2.216])tubo(2,perfil,u+s*.363,y,3.26,.068,.074,.44)
   }
   // Um ou dois módulos de refrigeração com grelhas, apoios, tubulações
   // paralelas e abraçadeiras na faixa livre entre a casa de máquinas e a borda.
   const mao=b.numero>.68?-1:1,v=d*.405*(aceitaVoo?1:-apto.face);
   const u=mao*w*.091,n=estilo%2&& !aceitaVoo?1:2,t=n*2.7+.581;
   placa(1,0xbab7ac,u,.376,v,t,.286,2.029,1);
   for(let i=0;i<n;i++){
    const a=u+(i+.5-n*.5)*2.691;
    placa(1,0xa5b2ae,a,1.133,v,2.497,1.194,1.68,13);
    tubo(1,perfil,a,1.755,v,2.541,.079,1.751);
    for(const s of dupla){
     placa(1,0xc7cec1,a+.576*s,1.79,v,1.044,.042,1.416,13);
     tubo(1,0x334148,a+.576*s,1.822,v,.959,.029,1.253);
     tubo(1,0x475251,a,1.103,v+s*.855,2.211,.834,.043);
     for(let j=-3;j<=3;j++){
      tubo(2,0x909b98,a+.576*s,1.843,v+j*.164,.959,.041,.035);
      tubo(2,0x7d8c87,a,1.1+j*.108,v+s*.882,2.272,.028,.037)
     }
    }
   }
   for(const s of dupla){
    tubo(1,metal,u+t*.5+.91,.576,v+s*.189,2.37,.136,.135);
    tubo(1,metal,u+t*.5+2.057,.439,v+s*.189,.138,.394,.135)
   }
   for(let j=0;j<3;j++)tubo(2,perfil,u+t*.5+j*.85,.651,v,.051,.044,.637);
   for(const s of dupla){
    tubo(1,0x625e5c,0,.259,s*(d*.5-.66),w-1.38,.064,.243);
    for(const i of dupla)tubo(2,perfil,i*(w*.5-.911),.305,s*(d*.5-.66),.46,.038,.33)
   }
  }
  function face(b,nx,nz){
   const {x,z,h,pisos,tipo,estilo:e,apto:a}=b;
   const [base,acento,mar,metal,perfil]=b.tinta;
   const largura=nx?b.d:b.w,fundo=(nx?b.w:b.d)*.5,ang=Math.atan2(nx,nz);
   const frente=nx?Math.round(x/100)*100*nx>x*nx:nz===a.face;
   const endereco=nz===a.face,beira=x===-33&&nx===1;
   const saliente=beira&&(polar(b)||azul(b)||cinema(b));
   // Há duas folhas centrais e um batente de cada lado no vão de 6 m.
   const passos=2*max(1,min(Math.round(largura/(2*b.modulo)),endereco?Math.floor(largura/6):Infinity)),passagem=largura/passos;
   const secoes=[0,1,2].map(n=>setor(b,nx,nz,n));
   const faixas=new Map();
   const alea=k=>ruido(b,k+31*nx+17*nz);
   const avanco=nx?1.79:1.48;
   function por(fn,lod,c,u,y,f,w,alt,d,ind=0,giro=0,rx=0){
    let parte=secoes[lod];
    if(lod===2&&pisos>5&&y>4.01){
     const n=Math.floor((y-4)/(4*passo)),baixo=4+4*n*passo;
     if(!faixas.has(n))faixas.set(n,setor(b,nx,nz,lod,baixo,baixo+4*passo));
     parte=faixas.get(n)
    }
    fn(parte,c,x+nx*(fundo+f)+nz*u,y,z+nz*(fundo+f)-nx*u,w,alt,d,ang+giro,ind,rx)
   }
   const laje=(...p)=>por(bloco,...p),tubo=(...p)=>por(barra,...p);
   const janela=(...p)=>por(aro,...p),painel=(...p)=>por(vidro,...p);
   const planta=(...p)=>por(verde,...p);
   const topo=4+h;
   const especial=nx===1&&(x===-33&&z===67||x===-133&&z===-33||x===-233&&z===167);
   // O acesso fica ao lado do comércio. A parede do hall e seus vãos têm
   // as mesmas dimensões em fachada, geometria e posição de aproximação.
   function terreo(){
    const passo=largura/4,entrada=nz===b.entrada,porta=(a.porta.x-x)*nz;
    const bronze=0xc7ab69;
    function puxadores(u,f,cor){
     for(const s of dupla){
      tubo(2,cor,u+s*.127,1.314,f,.041,.732,.044);
      for(const y of [1.013,1.615])tubo(2,cor,u+s*.127,y,f-.082,.04,.042,.177)
     }
    }
    for(let i=0;i<4;i++){
     const u=(i-1.5)*passo;
     if(entrada&&abs(u-porta)<.5||nx&&(especial||i===0||i===3))continue;
     const l=passo*.954;
     janela(2,perfil,u,1.994,.055,l,3.484,.124);
     for(const s of [-1,0,1])tubo(2,perfil,u+s*l*.25,1.608,.067,.059,2.71,.131);
     tubo(2,perfil,u,2.945,.061,l,.081,.123);
     tubo(1,metal,u,.239,.145,l,.163,.287);
     if(i===1)puxadores(u,.241,bronze)
    }
    if(!entrada)return;
    const u=porta,guia=passo*.5-.208,t=guia-1.69;
    // Folhas de correr entre dois panos fixos, soleira e tapete recuado.
    janela(1,perfil,u,1.397,.094,3.437,2.391,.211);
    for(const s of [-1,0,1])tubo(1,perfil,u+s*1.022,1.397,.129,.069,2.34,.178);
    puxadores(u,.342,bronze);
    tubo(1,metal,u,.209,.241,3.452,.097,.511);
    laje(1,0x473a31,u,.18,.921,2.154,.035,.857,10);
    for(const s of dupla){
     laje(0,base,u+s*(1.69+t*.5),1.918,.132,t,3.523,.321,12);
     laje(1,acento,u+s*(guia-.197),1.941,.301,.269,3.558,.158,11);
     tubo(2,metal,u+s*(guia-.356),1.937,.338,.042,3.553,.154);
     tubo(1,perfil,u+s*1.974,2.058,.36,.13,.643,.151);
     por(luz,1,0xffdfaa,u+s*1.974,2.058,.437,.086,.537,.037)
    }
    laje(0,base,u,3.129,.142,2*guia,1.144,.334,12);
    laje(1,metal,u,3.211,.642,2*guia,.146,1.377,13);
    tubo(1,bronze,u,3.245,1.331,2*guia,.056,.059);
    por(luz,1,0xffe3be,u,3.128,.991,2*guia-.398,.025,.077);
    tubo(0,perfil,u,2.862,.338,2.788,.531,.132);
    tubo(1,bronze,u,2.606,.406,2.785,.019,.03);
    // Painel de correspondência no lado oposto ao interfone. As juntas
    // recebem perfis estreitos e um rebaixo escuro atrás de cada tampa.
    const cx=u-(guia+1.637)*.5,l=min(.796,guia-2.078);
    if(l>.36){
     tubo(1,perfil,cx,1.357,.35,l,.758,.104);
     for(let r=0;r<4;r++){
      const y=1.08+.184*r;
      tubo(2,metal,cx,y,.409,l-.031,.168,.023);
      tubo(2,0x242528,cx-.024,y+.022,.423,l*.658,.038,.012);
      tubo(2,bronze,cx+l*.415,y-.024,.427,.029,.029,.019)
     }
    }
    for(const s of dupla){
     laje(1,perfil,u+s*(1.69+t*.5),.307,.319,t,.289,.063,12);
     for(let j=0;j<5;j++)tubo(2,b.folha%2?metal:bronze,u+s*(guia-.103-.069*j),1.965,.418,.03,3.411,.068)
    }
    // Interfone no montante à direita.
    tubo(2,perfil,u+1.919,1.372,.354,.311,.452,.131);
    tubo(2,0xa7adae,u+1.919,1.372,.421,.254,.397,.031);
    tubo(2,0x313639,u+1.919,1.461,.445,.211,.138,.022);
    por(luz,2,0x89ed89,u+1.986,1.471,.459,.028,.032,.018);
    for(const v of [-1,0,1])tubo(2,perfil,u+1.919+v*.065,1.285,.443,.032,.061,.022)
   }
   terreo();
   if(nx===1&&muralX(x,z)||nz===1&&muralZ(x,z)){
    // Limites da pintura e do suporte de traco51, no sistema local da
    // empena. A estrutura para 18 cm atrás da tela. Só as faixas laterais
    // livres recebem brises, cobogós e jardineiras voltados para a rua.
    const [u,y,l,dist]=nx?[0,14.5,18,15.48]:z===67?[4.5,10.65,15,15.55]:
     z===-133?[3,13,18,13.52]:[3,15,18,14.2];
    const recuo=dist-fundo-.18;
    laje(0,base,u,y,recuo/2,l+.438,l/1.5+.459,recuo,1);
    for(const s of dupla){
     const inicio=u+s*(l/2+.357),fim=s*(largura/2-.103),espaco=abs(fim-inicio);
     if(espaco<.381)continue;
     const painel=(fim+inicio)/2;
     laje(0,acento,fim-s*.244,4+h*.5,.291,.483,h,.625,8);
     tubo(1,metal,fim-s*.254,4+h*.5,.624,.136,h,.079);
     if(espaco<2.164)continue;
     const ripas=min(1.68,espaco*.308),p=inicio+s*ripas*.5;
     laje(0,metal,p,4+h*.5,.109,ripas,h,.236,13);
     if(z===67||z===267){
      for(let j=0;j<pisos;j++)por(ceramica,1,base,p,5.64+passo*j,.372,ripas-.031,3.193,.189)
     }else for(let j=0;j<6;j++)laje(1,base,inicio+s*(j+.5)*ripas/6,4+h*.5,.379,.078,h,.359,0,-s*.22);
     const w=espaco-ripas-.615;
     if(w<1.04)continue;
     const v=painel+s*(ripas-.615)/2;
     for(let j=0;j<pisos;j++){
      const t=4.115+j*passo;
      laje(1,base,v,t+.482,.192,w,.138,.492,12);
      if(w>2.138&&j%2===0)jardineira(v,t+.545,.182,min(w-.08,4.056),j)
     }
    }
    for(let j=0;j<=pisos;j++){
     const v=4+j*passo;
     if(abs(v-y)<l/3+.47)continue;
     laje(0,base,0,v+.026,.264,largura+.07,.218,.596);
     tubo(1,acento,0,v+.021,.598,largura,.071,.086)
    }
    return
   }
   function jardineira(u,piso,f,t,k){
    const c=k%3===0?0x7b5947:k%3===1?0x985941:0x5f6762;
    laje(1,c,u,piso+.229,f,t,.45,.33,1);
    tubo(2,0x352e2c,u,piso+.461,f,t-.07,.024,.274);
    if(f<.22)for(const s of dupla)tubo(1,perfil,u+t*.33*s,piso-.032,.176,.085,.115,.372);
    const n=Math.max(2,Math.round(t/.46));
    for(let i=0;i<n;i++){
     const a=alea(i*91+k*14),p=u+t*((i+.5)/n-.5);
     planta(1,a<.37?0x83a64b:a<.7?0x426f47:0x608d44,p,piso+.42,f,.56,.52+.41*a,.54,0,a*5)
    }
   }
   function varanda(u,y,w,d,j,redonda,livre=false){
    const borda=d-.067,r=w*.5,corpo=e===3||e===0||livre,alto=e===2?.51:.28;
    por(redonda?curva:bloco,0,base,u,y-.108,d*.5-.058,w,.216,d+.116,0);
    // A chuva encontra a laje mais alta por prumada, inclusive na face
    // de uma torre vizinha. Usar a mesma transformação da geometria.
    const eixo=fundo+d*.5-.058,px=x+nx*eixo+nz*u,pz=z+nz*eixo-nx*u;
    const key=[px,pz,ang,w,d,+redonda].join('/');
    if((lajes58.get(key)?.y??0)<y)lajes58.set(key,{x:px,z:pz,y,w,d:d+.116,ang,redonda});
    // O fundo da varanda permanece livre. O vidro é um plano transparente
    // entre dois perfis com prumo em cada união de módulos.
    const seco=w*(redonda?.78:1),t=seco*.5;
    // Testeira ventilada e canal de gotejamento no encontro com a laje.
    const cor=b.folha===1?acento:b.folha===2?mar:metal;
    laje(1,cor,u,y-.118,d+.007,seco-.022,.112,.035,b.folha===2?8:13);
    tubo(2,perfil,u,y-.215,d-.089,seco-.071,.028,.037);
    function guarda(c,f,l,giro=0){
     const lod=giro===0?0:1;
     if(!corpo)laje(lod,e===6?base:mar,c,y+alto*.5,f,l,alto,.093,e===2?4:0,giro);
     const baixo=corpo?.091:alto;
     painel(lod,corpo?0x72a69a:0x78a8b6,c,y+(1.012+baixo)*.5,f,l,1.012-baixo,1,0,giro);
     tubo(lod,metal,c,y+1.049,f,l,.072,.066,0,giro);
     tubo(lod+1,perfil,c,y+baixo,f,l,.044,.052,0,giro)
    }
    guarda(u,borda,seco);
    const n=Math.max(2,Math.round(seco/1.4));
    for(let i=0;i<=n;i++)tubo(i===0||i===n?1:2,perfil,u-t+seco*i/n,y+.535,borda,.041,1.037,.046);
    for(const s of dupla){
     const fim=redonda?d*.5:borda;
     guarda(u+s*(r-.043),fim/2,fim,PI*.5);
     if(redonda){
      // Duas tangentes por extremidade acompanham o retorno do concreto.
      const pontos=[[r-.043,fim],[r-.035-.24*(r-t),d*.835],[t,borda]];
      for(let i=1;i<pontos.length;i++){
       const [x0,f0]=pontos[i-1],[x1,f1]=pontos[i],du=s*(x1-x0);
       guarda(u+s*(x0+x1)*.5,(f0+f1)*.5,Math.hypot(du,f1-f0),-Math.atan2(f1-f0,du))
      }
     }
    }
    if(livre){
     // A laje de visita permanece sem móveis e sem degrau. As duas
     // folhas recolhidas ficam fora dos 4,60 m do vão e da circulação.
     for(const s of dupla){
      const p=2.417*s;
      tubo(2,metal,p,y+1.341,.222,.074,2.658,.047);
      tubo(2,perfil,p,y+1.069,.298,.031,.413,.034);
      for(const k of [-.194,.194])tubo(2,perfil,p,y+1.069+k,.266,.041,.039,.089);
      tubo(2,metal,s*(r-.078),y+.565,d*.464,.046,1.067,.05);
      for(let i=0;i<3;i++)tubo(2,perfil,s*2.76,y+2.627,.219+.197*i,.358,.044,.06)
     }
     return
    }
    const aleatorio=alea(j*49+u);
    if(aleatorio>.717&&aleatorio<.916&&!hotel&&w>4.8){
     // Toldo retrátil sobre um trecho da sacada. A barra acompanha
     // a inclinação do tecido até o encontro com os braços laterais.
     const p=u+(alea(21+j)<.43?1:-1)*.141*w,l=w*.533,ang=.302;
     const y0=y+2.948,y1=y0-sin(ang)*d,v0=.097,v1=v0+cos(ang)*d;
     laje(1,alea(77+j)<.4?base:mar,p,(y0+y1)*.5,(v0+v1)*.5,l,.046,d,10,0,ang);
     tubo(1,perfil,p,y0,v0,l,.128,.155);
     tubo(1,metal,p,y1,v1,l,.067,.071);
     for(const s of dupla)tubo(2,perfil,p+s*(l*.5-.034),(y0+y1)*.5-.043,(v0+v1)*.5,.051,.057,d,0,0,ang)
    }
    if(w>3.7&&aleatorio>.59)jardineira(u+(aleatorio>.84?-1:1)*(t-.99),y,d-.329,1.64,j);
    if(w>4.2&&aleatorio<.325){
     const p=u+.105*w,v=d*.521;
     laje(2,0xc79464,p,y+.733,v,.615,.046,.571,11);
     tubo(2,metal,p,y+.367,v,.063,.704,.063);
     tubo(2,perfil,p,y+.029,v,.421,.055,.425);
     for(const s of dupla){
      const xx=p+.696*s;
      laje(2,0x9a6d43,xx,y+.439,v,.467,.057,.472,11);
      laje(2,alea(j*2)>.5?acento:mar,xx,y+.499,v,.429,.074,.457,10);
      for(const l of dupla)tubo(2,metal,xx,y+.211,v+.196*l,.376,.421,.044);
      for(const h of [.563,.707,.851])laje(2,0xcc9869,xx+.242*s,y+h,v,.046,.117,.471,11)
     }
    }else if(aleatorio<.59&&w>4.22){
     // Bangalôs e hotéis recebem espreguiçadeira e mesa baixa.
     const p=u-.12*w,v=d*.554;
     laje(2,metal,p,y+.297,v,1.763,.093,.638,11);
     laje(2,base,p,y+.389,v,1.707,.124,.63,10);
     laje(2,acento,p-.816,y+.58,v,.105,.48,.634,10);
     for(const s of dupla)tubo(2,perfil,p+.71*s,y+.14,v,.066,.281,.55);
     tubo(2,metal,p+1.248,y+.18,v,.102,.36,.094);
     laje(2,0xf4ce89,p+1.248,y+.372,v,.49,.054,.482,11)
    }
    if(aleatorio>.79){
     tubo(1,perfil,u-w*.23,y+2.7,.103,.248,.163,.136);
     por(luz,1,0xffc98c,u-w*.23,y+2.689,.174,.196,.092,.038)
    }
   }
   const hotel=beira&&(polar(b)||azul(b)),letreiro=beira&&cinema(b);
   const mao=b.numero<.5?-1:1;
   const extremidade=largura*.5;
   const servico=!frente&&alea(9)<.73;
   const larguraVidro=passagem*(1-2*b.margem);
   // Travessas e perfis alinhados aos vãos paramétricos do mesmo andar.
   // No único vão habitável os caixilhos fixos ficam fora do recorte.
   for(let j=0;j<pisos;j++){
    const nivel=4+j*passo,acesso=endereco&&abs(nivel-a.piso)<.15;
    const y=acesso?a.piso:j===0?4.115:nivel;
    for(let i=0;i<passos;i++){
     const u=(i+.5)*passagem-extremidade;
     if(acesso&&abs(u)<passagem)continue;
     const lateral=!frente||i===0||i===passos-1;
     const baixo=nivel+(lateral?max(.746,passo*b.peitoril):min(.124,passo*b.peitoril))+(j===0?.115:0);
     const alto=nivel+passo*(1-b.verga),alturaVidro=alto-baixo,centro=(alto+baixo)/2;
     janela(2,perfil,u,centro,.049,larguraVidro+.024,alturaVidro+.045,.112);
     if(b.folha===2){
      for(const s of dupla)tubo(2,perfil,u+s*larguraVidro/6,centro,.077,.049,alturaVidro,.103)
     }else tubo(2,perfil,u,centro,.077,.049,alturaVidro,.103);
     if(b.folha===1||b.folha===3){
      const t=b.folha===1?.763:.296;
      tubo(2,metal,u,baixo+alturaVidro*t,.079,larguraVidro,.059,.119)
     }
     if(lateral){
      laje(1,base,u,baixo-.051,.123,larguraVidro+.184,.109,.323,12);
      if(alea(i*7+j*11)<.22&&i>1&&i<passos-1)jardineira(u,baixo,.18,min(1.67,larguraVidro-.061),i+j)
     }
     // Painel sombreiro deslizante sobre trilhos, com lâminas oblíquas.
     // Fica na lateral do vão tanto na posição aberta como na recolhida.
     if(frente&&i>0&&i<passos-1&&!hotel&&!letreiro&&(i+j+b.folha)%4===0&&!(j===0&&especial)){
      const largura=min(1.15,larguraVidro*.361),s=alea(j*8+i)>.49?1:-1;
      const v=u+s*(larguraVidro-largura)*.5;
      for(const yy of [baixo+.038,alto-.038])tubo(1,metal,v,yy,.185,largura,.064,.148);
      for(let k=0;k<7;k++)laje(2,b.folha%2?acento:0xc38b58,v+largura*((k+.5)/7-.5),centro,.193,.074,alturaVidro-.102,.127,11,s*.471)
     }
     if(servico&&i===1&&j%3!==2){
      // Condensadoras com grelha na empena de serviço.
      laje(1,0xbabeb3,u,y+.393,.275,.873,.503,.39,13);
      for(let f=0;f<6;f++)tubo(2,0x555e60,u-.097,y+.227+.062*f,.476,.547,.024,.026);
      tubo(2,metal,u+.287,y+.385,.476,.078,.326,.025);
      for(const s of dupla)tubo(2,perfil,u+.283*s,y+.122,.235,.051,.051,.491);
      tubo(2,metal,u+.467,y+.332,.108,.069,.096,.267)
     }
    }
    if(acesso){
     varanda(0,y,a.largura,a.profundidade,j,false,true);
     for(const s of dupla){
      laje(0,base,s*2.666,y+1.51,.107,.642,3.052,.27);
      tubo(0,perfil,s*2.336,y+1.374,.079,.071,2.748,.172);
      laje(1,acento,s*2.583,y+1.456,.254,.065,2.856,.114,11)
     }
     tubo(0,perfil,0,y+2.763,.079,4.738,.074,.172);
     laje(0,base,0,y+2.956,.33,5.9,.323,.71);
     tubo(1,metal,0,y+2.826,.654,5.87,.054,.086);
     for(const s of dupla){
      tubo(1,metal,s*2.725,y+1.862,.284,.152,.393,.118);
      por(luz,1,0xffc885,s*2.725,y+1.862,.349,.108,.28,.024)
     }
    }
    // Subsolos técnicos e recuos comerciais não recebem sacadas.
    if(!frente||j===0&&letreiro){
     if(j>0&&j%2===1)laje(1,base,0,y-.107,.157,largura,.239,.377);
     continue
    }
    if(j===0&&especial)continue;
    const lado=mao*extremidade,grupo=Math.floor(j/2)%2;
    if(hotel){
     const l=polar(b)?10.11:9.86;
     for(const s of dupla)varanda(s*5.31,y,l,avanco,j,azul(b));
    }else if(letreiro){
     // Sacadas menores no pavimento sobre a marquise do cinema.
     varanda(2.121,y,10.678,1.442,j,true)
    }else if(e===0||e===3){
     const raio=largura*.267,comprimento=largura*(e===0?.25:.242);
     for(const s of dupla)varanda(s*raio,y,comprimento,avanco*(s===mao?.97:.8),j,e===3);
     if(!acesso&&e===0)varanda(0,y,5.27,avanco*.79,j,false)
    }else if(e===1){
     if(j%3===1&&!acesso)varanda(-lado*.49,y,largura*.272,avanco*.833,j,false);
     laje(0,metal,0,y-.095,.239,largura,.201,.54,13);
    }else if(e===2){
     const s=grupo===1?-1:1;
     const r=max(largura*.27,a.largura*.5+.129+largura*.155);
     varanda(mao*s*r,y,largura*.31,avanco*.884,j,false)
    }else if(e===4){
     varanda(-lado*.561,y,.287*largura,avanco,j,true);
     if(!acesso&&j%2===0)varanda(lado*.331,y,.371*largura,avanco*.732,j,false)
    }else if(e===5){
     const d=avanco*(.82+.18*grupo),w=.594*largura;
     if(!acesso)varanda(0,y,w,d,j,false);
     else for(const s of dupla)varanda(s*(w+a.largura)*.25,y,(w-a.largura)*.5-.121,d,j,false)
    }else{
     for(const s of dupla)varanda(s*extremidade*.59,y,.253*largura,avanco*.91,j,false);
     if(!acesso)jardineira(0,y,.181,5.23,j)
    }
   }
   // Empenas, brises e núcleos de circulação. Cada família tem uma
   // distribuição de cheios e vazios distinta, inclusive na lateral.
   if(!frente){
    const u=mao*(extremidade-passagem*.5);
    laje(0,base,u,4+h*.5,.177,passagem*.93,h,.421);
    laje(0,acento,u,4+h*.5,.42,passagem*.61,h,.136,e===2?4:1);
    for(let j=0;j<pisos;j++)for(let k=0;k<4;k++)
     tubo(1,perfil,u,4+j*passo+.971+k*.282,.523,passagem*.56,.104,.072)
   }else if(hotel||letreiro){
    if(hotel)for(const s of dupla){
     laje(0,base,s*.128,4+h*.5,.66,.178,h,1.48);
     laje(0,acento,s*10.677,4+h*.5,.251,.287,h,.59,8);
     for(let k=0;k<3;k++)tubo(1,metal,s*(10.97+k*.248),4+h*.5,.496,.069,h,.68)
    }
    if(letreiro){
     for(let k=0;k<7;k++)laje(0,k%3?base:acento,-6.827+k*.45,4.55+h*.5,.316,.167,h-1.376,.776,1);
     for(const s of dupla)laje(0,base,s*(extremidade-.41),4+h*.5,.344,.573,h,.77)
    }
   }else if(e===1||e===5){
    for(let i=0;i<=passos;i++){
     const u=i*passagem-extremidade;
     if(abs(u)<3.24&&endereco)continue;
     const largo=e===5&&abs(u)>extremidade*.67;
     laje(0,largo?base:metal,u,4+h*.5,.237,largo?.387:.145,h,.556,largo?0:13);
     if(largo||i%3===0)tubo(1,acento,u,4+h*.5,.547,.129,h,.119)
    }
    if(e===1&&b.numero>.33){
     const u=mao*(extremidade-passagem*.5);
     for(let j=0;j<pisos;j++)por(ceramica,1,base,u,5.638+j*passo,.334,passagem*.662,3.064,.216)
    }
   }else if(e===0||e===3||e===6){
    for(const s of dupla){
     const u=s*(extremidade-.685),h1=h+.523;
     laje(0,base,u,4+h1*.5,.286,1.089,h1,.672);
     laje(0,acento,u,4+h1*.5,.645,.71,h1,.168,e===6?11:8);
     for(let k=-1;k<=1;k++)tubo(1,metal,u+.276*k,4+h1*.5,.782,.061,h1,.176);
     if(e===0||e===3)laje(0,base,s*largura*.132,4+h*.5,.431,.184,h,.965)
    }
   }else{
    const u=mao*(extremidade-1.076);
    laje(0,acento,u,4+h*.5,.164,1.738,h,.44,e===2?4:0);
    if(e===2||b.numero<.51){
     for(let j=0;j<pisos;j++)por(ceramica,1,base,u,5.628+j*passo,.547,1.632,3.071,.276)
    }else for(let j=-2;j<=2;j++)laje(1,base,u+j*.364,4+h*.5,.529,.079,h,.47,1,-mao*.167);
    for(let j=1;j<pisos;j++)laje(0,base,0,4+j*passo-.122,.143,largura,.218,.346)
   }
   // Platibanda contínua e cornijas que identificam cada volume no horizonte.
   const reservado=polar(b)||typeof plano43!=='undefined'&&plano43.reservada(x,z);
   const cota=saliente?.18:reservado?.48:.754+e*.039;
   if(!saliente){
    laje(0,base,0,topo+cota*.5,.021,largura+.16,cota,.429);
    laje(0,acento,0,topo+cota,.094,largura+.278,.098,.55,1);
    if(e===4||e===3)tubo(1,metal,0,topo+cota*.536,.251,largura,.059,.038);
   }
   if(!reservado&&frente&&!saliente){
    const op=e%4;
    if(op===0||op===2){
     const centro=.228*largura*mao;
     for(let j=0;j<3;j++){
      const w=largura*(.444-j*.059);
      laje(0,j===1?acento:base,centro,topo+cota+.256+j*.464,-.44,w,.493,1.449,j===1?8:0)
     }
    }else{
     const cor=op===1?metal:base;
     for(let k=-2;k<=2;k++)laje(0,cor,k*largura*.202,topo+1.45,-.381,.217,2.454,.25);
     laje(0,cor,0,topo+2.654,-.539,largura*.849,.21,1.702,1);
     for(let i=0;i<4;i++)tubo(1,acento,0,topo+1.667+i*.243,-.374,largura*.804,.096,.215)
    }
   }
  }
  for(const b of torres){
   cobertura(b);
   for(const s of dupla){face(b,s,0);face(b,0,s)}
  }
  const carregar=lotes.map(f=>f());
  const ultima=V(1e4,1e4,1e4),orientacao=new T.Quaternion(),volume=new T.Frustum(),proj=new T.Matrix4();
  let leve,aspecto,fov,acesso;
  return pos=>{
   const ativo=recorte.value;
   if(ultima.distanceToSquared(pos)<8&&abs(orientacao.dot(camera.quaternion))>.9999&&
      leve===eco&&aspecto===camera.aspect&&abs(fov-camera.fov)<1&&acesso===ativo.w)return;
   leve=eco;aspecto=camera.aspect;fov=camera.fov;acesso=ativo.w;
   ultima.copy(pos);orientacao.copy(camera.quaternion);
   volume.setFromProjectionMatrix(proj.multiplyMatrices(camera.projectionMatrix,camera.matrixWorldInverse));
   const limites=eco?[149,56,32]:[263,94,47];
   let mudou=false;
   for(const s of setores){
    const {b,fx,fz,nivel}=s,dx=pos.x-b.x,dz=pos.z-b.z;
    const d=limites[nivel],dy=max(0,(s.baixo??0)-pos.y,pos.y-(s.alto??b.h+7));
    const interior=ativo.w!==0&&ativo.x===b.x&&abs(ativo.z-b.apto.parede)<.01&&ativo.w===fz;
    const v=interior||dx*dx+dz*dz+dy*dy<d*d&&
     (s.teto?pos.y>b.h-3:dx*fx+dz*fz>(fx?b.w:b.d)*.5-6)&&volume.intersectsBox(s.limites);
    if(v!==s.visivel){s.visivel=v;mudou=true}
   }
   if(mudou)for(const f of carregar)f()
  }
 }
 return {apartamentos,apartamento,abrir,construir,recorte,lajes58}
})();
