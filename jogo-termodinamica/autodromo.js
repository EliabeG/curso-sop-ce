'use strict';
// Cenografia temporária do Duelo da Orla. Toda a transformação parte do sentido da corrida.
// O primeiro ponto não tem direção de entrada; a largada usa o vetor do segundo ponto.
const autodromo=(()=>{
 let evento=null;
 function fechar(){
  if(!evento)return;
  scene.remove(evento.raiz);
  for(const recurso of evento.recursos)recurso.dispose();
  evento=null;
 }
 function abrir(p){
  fechar();
  const caminho=p.caminho,primeiro=caminho[0],fim=caminho.at(-1);
  const largada={...primeiro,dirX:caminho[1].dirX,dirZ:caminho[1].dirZ};
  const sobreposta=Math.hypot(fim.x-largada.x,fim.z-largada.z)<54;
  const raiz=group(),inicio=group(raiz),chegada=group(raiz),recursos=new Set(),publico=[];
  raiz.name='Duelo da Orla';
  const tempo={value:0},reduz=matchMedia('(prefers-reduced-motion: reduce)').matches;
  let semente=62184;
  const sorte=()=>{semente=(Math.imul(semente,1664525)+1013904223)>>>0;return semente/4294967296};
  const usar=o=>{recursos.add(o);return o};
  const grafite=0x121d2a,coral=0xff4736,ambar=0xffb83d,branco=0xfff4db,prata=0x8194a2;
  const metal=usar(matte(0xffffff)),led=usar(flat(0xffffff));
  const mapa=(w,h,desenhar)=>usar(texture(w,h,desenhar));
  const adesivo=(map,extra)=>usar(flat(0xffffff,{map,...extra}));
  const lotes=new Map(),pose=new T.Object3D();
  const plano=plane,bola=usar(new T.IcosahedronGeometry(1,1));
  const pos=(a,l,y,s)=>V(a.x-l*a.dirZ+s*a.dirX,y,a.z+l*a.dirX+s*a.dirZ);
  const rot=a=>Math.atan2(-a.dirX,-a.dirZ);
  function colocar(g,geo,mat,tom,a,l,y,s,w,h,d,ry=0,rz=0,rx=0){
   pose.position.copy(pos(a,l,y,s));pose.scale.set(w,h,d);
   pose.rotation.set(rx,rot(a)+ry,rz,'YXZ');pose.updateMatrix();
   registrar(g,geo,mat,tom);
  }
  function registrar(g,geo,mat,tom){
   const key=g.id+':'+geo.id+':'+mat.id;
   if(!lotes.has(key))lotes.set(key,{g,geo,mat,itens:[]});
   lotes.get(key).itens.push([pose.matrix.clone(),new T.Color(tom)]);
  }
  const bloco=(g,tom,a,l,y,s,w,h,d,m=metal)=>colocar(g,cube,m,tom,a,l,y,s,w,h,d);
  const frente=(g,m,a,l,y,s,w,h,ry=0)=>colocar(g,plano,m,0xffffff,a,l,y,s,w,h,1,ry);
  const pista=(g,m,a,l,s,w,d,tom=0xffffff,y=.029)=>colocar(g,plano,m,tom,a,l,y,s,w,d,1,0,0,-PI/2);
  const azimut=V(0,1,0);
  function tubo(g,a,b,r,c,m=metal){
   const v=b.clone().sub(a);
   pose.position.copy(a).lerp(b,.5);pose.scale.set(r,v.length(),r);
   pose.quaternion.setFromUnitVectors(azimut,v.normalize());pose.updateMatrix();
   registrar(g,cube,m,c);
  }
  // Um lote por combinação de material, geometria e grupo de visibilidade.
  function agrupar(){
   for(const {g,geo,mat,itens} of lotes.values()){
    const o=usar(new T.InstancedMesh(geo,mat,itens.length));
    itens.forEach(([matrix,tom],i)=>{o.setMatrixAt(i,matrix);o.setColorAt(i,tom)});
    g.add(o);
   }
   lotes.clear();
  }
  function poligono(c,tom,...pontos){
   c.fillStyle=tom;c.beginPath();
   for(let i=0;i<pontos.length;i+=2)c.lineTo(pontos[i],pontos[i+1]);
   c.closePath();c.fill();
  }
  function xadrez(c,x,y,r,cols,rows,fg,bg){
   for(let i=0;i<cols;i++)for(let j=0;j<rows;j++){
    c.fillStyle=(i+j)%2===0?fg:bg;c.fillRect(x+r*i,y+r*j,r+.35,r+.35);
   }
  }
  const fundo='#101a28',quente='#ff4636',sol='#ffb743',gelo='#fff6e2';
  function logo(c,x,y,tam){
   c.save();c.translate(x,y);c.scale(tam/100,tam/100);
   for(let i=0;i<3;i++){
    const x=i*33;
    poligono(c,[quente,sol,gelo][i],x,-47,x+24,-47,x+51,0,x+24,47,x,47,x+26,0);
   }
   c.restore();
  }
  function placa(nome,final){
   return adesivo(mapa(2048,256,(c,w,h)=>{
    const grad=c.createLinearGradient(0,0,0,h);
    grad.addColorStop(0,'#27384c');grad.addColorStop(1,'#07101d');
    c.fillStyle=grad;c.fillRect(0,0,w,h);
    for(let k of [0,1]){
     c.save();if(k){c.translate(w,0);c.scale(-1,1)}
     xadrez(c,0,0,42.67,10,6,gelo,fundo);
     poligono(c,quente,167,256,319,0,524,0,357,256);
     poligono(c,sol,322,256,475,0,553,0,398,256);
     poligono(c,fundo,398,256,551,0,702,0,702,256);
     c.restore();
    }
    c.textAlign='center';c.textBaseline='middle';c.font='italic 900 151px Arial';
    c.fillStyle=gelo;c.fillText(nome,w*.5,112,956);
    c.fillStyle=final?sol:'#ff7059';c.font='bold 41px Arial';
    c.fillText(final?'D U E L O    D A    O R L A':'C O S T A    C L A R A',w*.5,215,850);
    c.fillStyle=quente;c.fillRect(0,0,w,8);c.fillRect(0,h-8,w,8);
   }));
  }
  const linha=adesivo(mapa(1024,128,(c,w,h)=>{
   c.fillStyle=fundo;c.fillRect(0,0,w,h);
   poligono(c,quente,0,0,224,0,149,128,0,128);
   poligono(c,sol,248,0,322,0,240,128,167,128);
   xadrez(c,23,32,16,6,4,gelo,fundo);
   xadrez(c,872,16,24,6,4,gelo,fundo);
   c.font='italic 900 78px Arial';c.fillStyle=gelo;c.textBaseline='middle';c.textAlign='center';
   c.fillText('DUELO DA ORLA',570,67,529);
  }));
  const quadriculado=adesivo(mapa(1536,192,c=>xadrez(c,0,0,48,32,4,gelo,fundo)));
  const grade=adesivo(mapa(512,512,(c,w,h)=>{
   c.fillStyle='#fbebd9';c.fillRect(0,0,w,14);c.fillRect(0,0,15,145);c.fillRect(w-15,0,15,145);
   c.fillRect(0,h-72,15,72);c.fillRect(w-15,h-72,15,72);c.fillRect(0,h-15,w,15);
   c.fillStyle=quente;c.fillRect(37,h-45,w-74,22);
  }),{alphaTest:.37});
  const brilho=usar(flat(0xffffff,{map:gaussian,depthWrite:false,blending:T.AdditiveBlending,transparent:true,opacity:.43}));
  const facho=usar(flat(0xffffff,{map:gaussian,depthWrite:false,blending:T.AdditiveBlending,transparent:true,opacity:.36,side:T.DoubleSide}));
  const luzes=[0,1,2].map(()=>usar(flat(0x381721)));
  // Bandeiras recortadas, com borda livre e deslocamento de vento no espaço local.
  const pano=usar(new T.PlaneGeometry(1,1,4,13));
  const tecido=adesivo(mapa(256,1024,(c,w,h)=>{
   c.fillStyle=quente;c.fillRect(0,0,w,h);
   poligono(c,fundo,0,0,w,0,w,547,0,867);poligono(c,sol,0,903,w,594,w,650,0,948);
   xadrez(c,0,948,38,7,2,gelo,fundo);logo(c,62,118,105);
   c.translate(w*.5,457);c.rotate(-PI/2);c.fillStyle=gelo;c.textBaseline='middle';c.textAlign='center';
   c.font='italic 900 103px Arial';c.fillText('ORLA GT',0,0,431);
  }),{side:T.DoubleSide});
  tecido.onBeforeCompile=s=>{
   s.uniforms.vento=tempo;
   s.vertexShader='uniform float vento;\n'+s.vertexShader.replace('#include <begin_vertex>',`
    #include <begin_vertex>
    float topo=smoothstep(.24,.50,position.y);
    transformed.x-=(position.x+.5)*topo*topo*.63;
    transformed.z+=sin(vento*3.4+position.y*5.82+instanceMatrix[3].x+instanceMatrix[3].z)*.17*(position.x+.5);
   `);
  };
  function bandeira(a,s,lado,alto=false){
   const l=lado>0?10.42:-11.36,h=alto?6.39:4.97;
   bloco(raiz,grafite,a,l,h*.5,s,.069,h,.069);
   bloco(raiz,prata,a,l,.366,s,.235,.732,.235);
   bloco(raiz,ambar,a,l,h,s,.087,.11,.087,led);
   const angulo=-lado*.68;
   colocar(raiz,pano,tecido,0xffffff,a,l+.55*Math.cos(angulo),h*.62,s+.55*Math.sin(angulo),1.1,h*.72,1,angulo);
  }

  // A faixa de chegada fica acima da sinalização ciano do último portal.
  function ponte(g,a,s,final){
   const mat=placa(final?'CHEGADA':'DUELO DA ORLA',final);
   bloco(g,grafite,a,0,7.34,s,21.39,2.51,1.06);
   frente(g,mat,a,0,7.34,s-.541,21.28,2.39);
   for(const lado of [-1,1]){
    const l=10.4*lado;
    bloco(g,grafite,a,l,3.12,s,.67,6.24,1.39);
    bloco(g,prata,a,l,1.19,s,.75,2.38,1.52);
    bloco(g,coral,a,l,3.67,s-.798,.12,5.13,.08,led);
    for(let i=0;i<6;i++){
     const y=.52+i*.83;
     tubo(g,pos(a,l,y,s-.61),pos(a,l,y+.8,s+.61),.081,prata);
     tubo(g,pos(a,l,y+.8,s-.61),pos(a,l,y,s+.61),.081,prata);
     bloco(g,i===5?ambar:coral,a,l,y,s,.78,.087,1.55,led);
    }
    for(const y of [6.12,8.58]){
     bloco(g,coral,a,l*.5,y,s-.57,10.62,.062,.08,led);
     colocar(g,plano,facho,coral,a,l*.5,y,s-.65,15,1.35,1);
    }
    // Refletores inclinados e piscinas de luz projetadas nas laterais.
    bloco(g,grafite,a,l*.85,8.91,s,2.16,.66,.78);
    for(let j=-2;j<=2;j++)bloco(g,branco,a,l*.85+j*.39,8.91,s-.4,.324,.453,.079,led);
    colocar(g,plano,facho,branco,a,l*.85,8.91,s-.53,5.7,3.5,1);
    pista(g,brilho, a,l*.8,s-3,6,26,coral,.037);
    if(!final){
     const m=lado*4.03;
     bloco(g,grafite,a,m,5.54,s,3.02,1.23,1.06);
     for(let j=0;j<3;j++){
      const l=m+lado*(j-1)*.9;
      colocar(g,bola,luzes[j],0xffffff,a,l,5.54,s-.55,.349,.349,.18);
      bloco(g,prata,a,l,5.98,s-.7,.81,.055,.51);
     }
    }
   }
   const faixa=final?0:3.95;
   pista(g,quadriculado,a,0,faixa,18,1.85,0xffffff,.034);
   for(const i of [-1,1])pista(g,led,a,0,faixa+1.05*i,18,.12,coral,.034);
   if(!final)for(const i of [-1,1])pista(g,grade,a,i*2.35,0,3.41,6.14);
  }
  ponte(inicio,largada,14,false);ponte(chegada,fim,0,true);

  // Jatos de faíscas com trajetórias balísticas, somente nos segundos da largada.
  const largou={value:0};
  function faiscas(){
   if(reduz||eco)return null;
   const geo=usar(new T.BufferGeometry()),p=[],tons=[],vetores=[];
   for(const lado of [-1,1])for(const s of [11,22]){
    bloco(inicio,grafite,largada,lado*10.27,1.32,s,.38,.43,.43);
    for(let j=0;j<156;j++){
     const v=pos(largada,lado*10.27,1.51,s);
     p.push(v.x,v.y,v.z);
     vetores.push(sorte()*3-1.5,6+sorte()*7,sorte()*3-1.5,sorte()*1.08);
     tons.push(...new T.Color([coral,ambar,branco,branco][j%4]).toArray());
    }
   }
   geo.setAttribute('position',new T.Float32BufferAttribute(p,3));
   geo.setAttribute('impulso',new T.Float32BufferAttribute(vetores,4));
   geo.setAttribute('color',new T.Float32BufferAttribute(tons,3));
   geo.computeBoundingSphere();geo.boundingSphere.radius+=7;
   const m=usar(new T.PointsMaterial({map:gaussian,vertexColors:true,size:.29,
    depthWrite:false,transparent:true,blending:T.AdditiveBlending}));
   m.onBeforeCompile=s=>{
    s.uniforms.inicio=largou;
    s.vertexShader='uniform float inicio; attribute vec4 impulso;\n'+s.vertexShader.replace(
     '#include <begin_vertex>',`
      #include <begin_vertex>
      float t=inicio-impulso.w;
      transformed+=impulso.xyz*t;
      transformed.y-=7.8*t*t;
      vColor.xyz*=step(0.,t)*(1.-smoothstep(.49,1.15,t));
     `);
   };
   const o=new T.Points(geo,m);inicio.add(o);return o;
  }
  const fagulhas=faiscas();

  // Cada seta é gerada em sua própria direção. A placa além da curva olha de frente
  // para quem chega. A placa de aproximação está recuada para deixar a transversal livre.
  const avisos={};
  function sinalizar(a){
   const lado=a.turn;
   if(!avisos[lado])avisos[lado]=adesivo(mapa(1024,192,(c,w,h)=>{
    if(lado<0){c.translate(w,0);c.scale(-1,1)}
    c.fillStyle=fundo;c.fillRect(0,0,w,h);
    c.fillStyle=quente;c.fillRect(0,0,w,10);c.fillRect(0,h-10,w,10);
    for(let j=0;j<8;j++){
     const x=j*125+17;
     poligono(c,j%2?sol:gelo,x,23,x+54,23,x+110,96,x+54,169,x,169,x+57,96);
    }
   }));
   const l=lado*18.3;
   bloco(raiz,grafite,a,l,2.45,10.26,11.9,2.54,.26);
   frente(raiz,avisos[lado],a,l,2.45,10.11,11.8,2.45);
   for(const desloc of [-5.32,0,5.32])bloco(raiz,grafite,a,l+desloc,1,10.26,.194,1.91,.21);
   for(const y of [1.24,3.67])colocar(raiz,plano,facho,coral,a,l,y,10.075,15,1.68,1);
   // Tachões rasos de aproximação em arco, recuados da linha ideal do piloto.
   const r=16;
   for(let j=0;j<14;j++){
    const u=PI*.5*j/13,ss=-r+(r+6.1)*Math.sin(u),ll=lado*(r-(r+6.1)*Math.cos(u));
    colocar(raiz,plano,led,j%2?ambar:branco,a,ll,.034,ss,.44,1.55,1,-lado*u,0,-PI/2);
   }
   for(const s of [-36,-28,-16]){
    const m=-lado*11.16;
    bloco(raiz,prata,a,m,1.47,s,.102,2.94,.102);
    colocar(raiz,cube,metal,grafite,a,m,2.76,s,1.98,1.97,.16,lado*.415);
    for(const i of [-1,1]){
     colocar(raiz,cube,led,ambar,a,m-lado*.043,2.76+i*.388,s-.164,1.21,.374,.109,lado*.415,-i*lado*.769);
    }
   }
  }
  const curvas=caminho.filter(n=>n.turn);
  for(const n of curvas)sinalizar(n);

  // Arquibancadas. Uma malha instanciada por setor, com pessoas coloridas e
  // movimento de torcida no shader. As mãos ficam acima do eixo dos ombros.
  const gente=usar(new T.BufferGeometry()),v=[],cores=[],normais=[];
  const caixa=cube.toNonIndexed(),face=usar(new T.IcosahedronGeometry(1,0));
  function parte(geo,x,y,w,h,d,angulo,cor){
   const p=geo.attributes.position,n=geo.attributes.normal,c=Math.cos(angulo),s=Math.sin(angulo);
   for(let i=0;i<p.count;i++){
    v.push(x+w*p.getX(i)*c-h*p.getY(i)*s,y+w*p.getX(i)*s+h*p.getY(i)*c,d*p.getZ(i));
    normais.push(n.getX(i)*c-n.getY(i)*s,n.getX(i)*s+n.getY(i)*c,n.getZ(i));
    cores.push(...cor);
   }
  }
  const pele=[.84,.41,.24],blusa=[1,1,1],escuro=[.03,.05,.08];
  parte(caixa,0,1.029,.427,.61,.219,0,blusa);
  parte(face,0,1.51,.169,.217,.193,0,pele);
  parte(face,0,1.645,.184,.111,.201,0,escuro);
  for(const i of [-1,1]){
   parte(caixa,i*.116,.368,.153,.762,.195,-i*.059,escuro);
   parte(caixa,i*.31,1.34,.124,.369,.14,-i*.756,blusa);
   parte(caixa,i*.46,1.625,.093,.423,.109,-i*.268,pele);
  }
  caixa.dispose();
  for(const [nome,dados] of [['position',v],['color',cores],['normal',normais]])
   gente.setAttribute(nome,new T.Float32BufferAttribute(dados,3));
  const torcida=usar(matte(0xffffff,{vertexColors:true,emissive:0x201117}));
  torcida.onBeforeCompile=s=>{
   s.uniforms.festa=tempo;
   s.vertexShader='uniform float festa;\n'+s.vertexShader.replace(
    'vColor.xyz *= instanceColor.xyz;', 'if(color.r>.99) vColor.xyz*=instanceColor.xyz; else if(color.r>.5) vColor.xyz*=.46+fract(instanceMatrix[3].x+instanceMatrix[3].z)*.66;'
   ).replace('#include <begin_vertex>',`
     #include <begin_vertex>
     float fase=instanceMatrix[3].x+instanceMatrix[3].z;
     float onda=sin(festa*4.5+fase*5.3);
     transformed.y+=max(position.y-.3,0.)*.042*onda;
     if(abs(position.x)>.23){
      transformed.x+=.25*sin(festa*2.5+fase*2.)*max(position.y-1.25,0.);
      transformed.y-=.26*(1.-onda)*max(position.y-1.32,0.);
     }
    `);
  };
  function setor(a,lado,s){
   const pessoas=usar(new T.InstancedMesh(gente,torcida,32));
   const paleta=[0x518bd6,0xe43839,0x3e5291,branco,branco,ambar,coral,0x3ceec5,0x312635];
   for(let j=0;j<2;j++){
    const m=lado*(11.26+j*.91),h=.58+j*.45;
    bloco(raiz,grafite,a,m,h*.5,s,1,h,11.8);
    for(let i=0;i<16;i++){
     const altura=.8+sorte()*.28;
     pose.position.copy(pos(a,m,h,s+(i-7.5)*.7+j*.29+sorte()*.192));
     pose.scale.set(.83,altura,.88);
     pose.rotation.set(0,rot(a)-lado*PI/2+sorte()*.49-.245,0);pose.updateMatrix();
     pessoas.setMatrixAt(i+j*16,pose.matrix);
     pessoas.setColorAt(i+j*16,new T.Color(paleta[Math.floor(sorte()*paleta.length)]));
    }
   }
   raiz.add(pessoas);publico.push({pessoas,centro:pos(a,lado*11.76,1,s)});
   for(const ss of [s-5.74,s+5.74]){
    bloco(raiz,prata,a,lado*12.67,2,ss,.113,4,.113);
    tubo(raiz,pos(a,lado*12.67,2.98,ss),pos(a,lado*10.58,3.88,ss),.104,prata);
   }
   bloco(raiz,grafite,a,lado*11.74,3.94,s,2.63,.169,12.01);
   bloco(raiz,coral,a,lado*10.4,3.94,s,.09,.27,12.01,led);
   bloco(raiz,branco,a,lado*11.16,3.841,s,.068,.056,11.7,led);
  }
  const zebra=adesivo(mapa(128,1024,(c,w,h)=>{
   for(let i=0;i<8;i++){
    c.fillStyle=i%2?gelo:quente;c.fillRect(0,i*128,w,128);
   }
   c.fillStyle=fundo;c.fillRect(0,0,19,h);c.fillRect(w-19,0,19,h);
  }));
  const vistos=new Set();
  function trecho(a){
   const chave=a.x+' '+a.z;
   if(vistos.has(chave))return;
   vistos.add(chave);
   // Reserve a linha de visada do piloto para as setas de aproximação e para o painel
   // situado do outro lado do cruzamento, inclusive ao olhar de uma quadra antes.
   const entrada=curvas.find(n=>n.x===a.x+50*a.dirX&&n.z===a.z+50*a.dirZ);
   const saida=curvas.find(n=>n.x===a.x-50*a.dirX&&n.z===a.z-50*a.dirZ);
   const proximo=Math.min(Math.hypot(a.x-largada.x,a.z-largada.z),Math.hypot(a.x-fim.x,a.z-fim.z))<42;
   for(const lado of [-1,1]){
    const l=lado*10.245;
    bloco(raiz,grafite,a,l,.643,0,.38,1.021,73);
    bloco(raiz,coral,a,l,1.164,0,.388,.05,73,led);
    for(let i=-4;i<=4;i++){
     const s=i*8;
     if(i%3===0||proximo)frente(raiz,linha,a,lado*10.038,.663,s,7.97,.901,-lado*PI*.5);
     else bloco(raiz,i%2?ambar:branco,a,l,.652,s,.4,.36,7.45,led);
     pista(raiz,zebra,a,lado*9.1,s,.452,8,0xffffff,.032);
    }
    const painel=saida&&lado===-saida.turn;
    for(const s of [-31,-21,21,31]){
     if((s>0&&entrada)||(s<0&&painel))continue;
     bandeira(a,s,lado,proximo);
    }
    if(proximo||vistos.size%3===0)setor(a,lado,0);
    for(const s of [-29,29]){
     if((s>0&&entrada)||(s<0&&painel))continue;
     bloco(raiz,grafite,a,l,2.81,s,.17,5.62,.17);
     bloco(raiz,grafite,a,l,5.621,s,.37,.841,1.05);
     for(let j=-1;j<=1;j++)bloco(raiz,branco,a,l,5.61+j*.25,s,.424,.143,.94,led);
     colocar(raiz,plano,facho,branco,a,l,5.63,s-.6,4.31,3.62,1);
     pista(raiz,brilho,a,lado*9.2,s,5,16,ambar,.036);
    }
   }
  }
  for(let i=1;i<caminho.length;i++){
   const a=caminho[i],b=caminho[i-1],fim=a.x*a.dirX+a.z*a.dirZ;
   const base=b.x*a.dirX+b.z*a.dirZ;
   for(let inicio=Math.floor(base/100)*100;inicio<fim;inicio+=100){
    const s=inicio+50-fim;
    trecho({...a,x:a.x+a.dirX*s,z:a.z+a.dirZ*s});
   }
  }
  agrupar();
  evento={raiz,recursos,inicio,chegada,tempo,luzes,publico,sobreposta,reduz,
   largada,largou,fagulhas,partiu:false};
  animar(0,0,3);
 }
 function animar(dt,decorrido,contagem,aposPrimeiroPortal){
  const e=evento;if(!e)return;
  if(!e.reduz)e.tempo.value+=dt;
  // Na volta completa o fim e a largada ficam no mesmo quarteirão. A troca
  // das estruturas ocorre longe da câmera, mesmo se o piloto demorar a sair.
  if(e.sobreposta&&aposPrimeiroPortal!==undefined)e.partiu=aposPrimeiroPortal;
  else if(e.sobreposta&&!e.partiu&&decorrido>0&&
    Math.hypot(camera.position.x-e.largada.x,camera.position.z-e.largada.z)>90)e.partiu=true;
  e.inicio.visible=!e.partiu;
  e.chegada.visible=!e.sobreposta||e.partiu;
  e.largou.value=decorrido;
  if(e.fagulhas)e.fagulhas.visible=contagem<=0&&decorrido<2.24&&!eco;
  for(let i=0;i<3;i++)e.luzes[i].color.set(contagem>0?(contagem<=3-i?0xff2719:0x391827):0x42ff90);
  for(const {pessoas,centro} of e.publico)pessoas.visible=camera.position.distanceToSquared(centro)<(eco?4900:22500);
 }
 return {abrir,fechar,animar};
})();
