'use strict';
// Céu de Sal · teleférico de Costa Clara. Medidas em metros com origem no cabo.
// A direção longitudinal de referência é −Z. A translação pertence ao trajeto.
const gondola36=(()=>{
 const {PI,cos,sin}=Math,tau=2*PI,lados=[-1,1],vetor=(...a)=>new T.Vector3(...a);
 const perola=0xfff5dd,nuvem=0xe4edf0,azul=0x0d293c,escuro=0x071927,mar=0x1a5263,
  couro=0x1e4053,menta=0x5eead8,cobre=0xe9ac61,zinco=0xa5bec9,acoite=0x658497,
  chumbo=0x334958,preto=0x09141d,ambar=0xffb544,branco=0xf9ffff;
 function pintura(cor,numero){
  const a=document.createElement('canvas');a.width=1024;a.height=1024;
  const c=a.getContext('2d');
  c.fillStyle='#071c2c';c.fillRect(0,0,1024,1024);
  c.textBaseline='middle';c.textAlign='center';
  function escrita(s,x,y,h,l,tom){
   c.fillStyle=tom;c.font='900 '+h+'px "Arial Black", Arial';c.fillText(s,x,y,l)
  }
  // A marca é uma crista de onda sob o sol poente.
  function sol(x,y,r){
   c.fillStyle='#ffc75a';c.beginPath();c.arc(x,y,r,PI,2*PI);c.closePath();c.fill();
   for(let i=0;i<2;i++){
    const k=y+r*(.28+i*.37);
    c.lineWidth=.2*r;c.lineCap='round';c.strokeStyle=i?'#54f4df':'#fbf5da';c.beginPath();
    c.moveTo(x-r,k);c.bezierCurveTo(x-.37*r,k-r*.54,x+.37*r,k+r*.54,x+r,k);c.stroke()
   }
  }
  sol(98,97,71);
  escrita('COSTA CLARA',502,104,105,586,'#fff9e7');
  c.fillStyle=cor;c.fillRect(820,9,195,183);
  escrita(numero,917,108,148,168,'#fffdf1');
  c.fillStyle='#ffeecf';c.fillRect(0,212,1024,170);
  escrita('CÉU DE SAL',400,306,141,731,'#092539');
  c.fillStyle='#103449';c.fillRect(788,219,226,156);
  escrita(numero,899,306,145,177,'#fff3d7');
  sol(131,533,97);escrita('CÉU DE SAL',633,537,142,713,'#fffaf4');
  escrita('C O S T A   C L A R A',638,627,45,653,'#60e5db');
  c.fillStyle='#ffbf41';c.fillRect(0,682,1024,112);
  c.save();c.translate(0,682);c.transform(1,0,-.58,1,0,0);c.fillStyle='#132939';
  for(let i=0;i<9;i++)c.fillRect(128*i,0,63,112);
  c.restore();
  c.fillStyle=cor;c.fillRect(0,812,1024,212);
  escrita(numero,518,928,226,296,'#fff4dd');
  for(const x of [0,703]){c.fillStyle='#fff1d8';c.fillRect(x,904,321,20)}
  const tex=new T.CanvasTexture(a);tex.colorSpace=T.SRGBColorSpace;tex.anisotropy=4;
  return tex
 }
 function criar(indice=0){
  const numero=indice?'02':'01',corpo=indice?0x009e9c:0xf14934,detalhe=indice?0x006468:0xa42722;
  const raiz=new T.Group();raiz.name='Céu de Sal '+numero;
  const dia=typeof envMap==='undefined'?null:envMap,noturna=typeof envNoite==='undefined'?dia:envNoite;
  const aco=new T.MeshPhongMaterial({name:'Alumínio',specular:0x9db6c6,shininess:61,
     vertexColors:true,envMap:dia,reflectivity:.16,combine:T.MixOperation}),
    tinta=new T.MeshPhongMaterial({name:'Casco',specular:0x514c48,shininess:47,
     vertexColors:true,side:T.DoubleSide}),
    forro=new T.MeshPhongMaterial({name:'Salão',vertexColors:true,shininess:17,specular:0x29303a}),
    vidro=new T.MeshPhongMaterial({name:'Vidro',color:0x65b7dd,specular:0xceefff,shininess:96,
     transparent:true,opacity:.34,side:T.DoubleSide,depthWrite:false,envMap:dia,
     combine:T.MixOperation,reflectivity:.48}),
    luz=new T.MeshBasicMaterial({name:'Iluminação',vertexColors:true,toneMapped:false}),
    placa=new T.MeshBasicMaterial({name:'Identidade',map:pintura(indice?'#008280':'#d93b2b',numero),toneMapped:false}),
   lote=new Map(),m=new T.Matrix4(),mn=new T.Matrix3(),quat=new T.Quaternion(),
   p=vetor(),n=vetor(),cor=new T.Color(),yAlto=vetor(0,1,0),frente=[PI/2,0,0];
  const cubo=new T.BoxGeometry(),circular=new Map();
  // Cada acabamento de uma peça móvel ou fixa compartilha a mesma malha.
  function banco(mat,pai){
   const chave=pai.id+'_'+mat.id;
   if(!lote.has(chave))lote.set(chave,{pai,mat,pos:[],nor:[],rgb:[],ix:[],uv:[]});
   return lote.get(chave)
  }
  function somar(g,c,x,y,z,w,h,d,r,mat=aco,pai=raiz){
   const {pos,nor,rgb,ix,uv}=banco(mat,pai),base=pos.length/3,{position,normal,uv:tex}=g.attributes;
   m.compose(vetor(x,y,z),r?.isQuaternion?r:quat.setFromEuler(new T.Euler(...(r||[0,0,0]))),vetor(w,h,d));
   mn.getNormalMatrix(m);cor.set(c);
   for(let i=0;i<position.count;i++){
    p.fromBufferAttribute(position,i).applyMatrix4(m);n.fromBufferAttribute(normal,i).applyNormalMatrix(mn);
    pos.push(p.x,p.y,p.z);nor.push(n.x,n.y,n.z);rgb.push(cor.r,cor.g,cor.b);
    if(mat.map)uv.push(tex.getX(i),tex.getY(i))
   }
   if(g.index)for(const j of g.index.array)ix.push(base+j);
   else for(let i=0;i<position.count;i++)ix.push(base+i)
  }
  function painel(x,y,z,w,h,topo,altura,angulo=0,corte=.003){
   const {pos,nor,rgb,ix,uv}=banco(placa,raiz),base=pos.length/3;
   for(const [s,k] of [[-1,-1],[1,-1],[1,1],[-1,1]]){
    pos.push(x+s*w*.5*cos(angulo),y+k*h*.5,z-s*w*.5*sin(angulo));nor.push(sin(angulo),0,cos(angulo));
    rgb.push(1,1,1);uv.push(s<0?corte:1-corte,1-(topo+(k<0?altura:0))/1024)
   }
   ix.push(base,base+1,base+2,base,base+2,base+3)
  }
  function soleira(s){
   const {pos,nor,rgb,ix,uv}=banco(placa,raiz),base=pos.length/3;
   for(const [u,w] of [[-1,-1],[1,-1],[1,1],[-1,1]]){
    pos.push(s*(1.399-.053*w),-5.395,-s*.743*u);nor.push(0,1,0);
    rgb.push(1,1,1);uv.push(u<0?.003:.997,1-(w<0?789:687)/1024)
   }
   ix.push(base,base+1,base+2,base,base+2,base+3)
  }
  function unir(){
   for(const {pai,mat,pos,nor,rgb,ix,uv} of lote.values()){
    const g=new T.BufferGeometry();
    for(const [nome,dados] of [['position',pos],['normal',nor],['color',rgb],['uv',uv]])if(dados.length)
     g.setAttribute(nome,new T.Float32BufferAttribute(dados,nome==='uv'?2:3));
    g.setIndex(ix);g.computeBoundingSphere();
    const obj=new T.Mesh(g,mat);
    obj.name=mat.name;obj.castShadow=obj.receiveShadow=mat===aco||mat===tinta;
    if(mat===vidro)obj.renderOrder=2;
    pai.add(obj)
   }
   lote.clear();cubo.dispose();for(const g of circular.values())g.dispose();circular.clear()
  }
  const caixa=(...arg)=>somar(cubo,...arg);
  function cilindro(c,x,y,z,r,h,mat=aco,N=10,ang=null,pai=raiz){
   if(!circular.has(N))circular.set(N,new T.CylinderGeometry(1,1,1,N));
   somar(circular.get(N),c,x,y,z,r,h,r,ang,mat,pai)
  }
  function barra(c,a,b,r,mat,N=8,pai){
   const ini=vetor(...a),dir=vetor(...b).sub(ini),tam=dir.length(),meio=ini.addScaledVector(dir,.5);
   cilindro(c,...meio.toArray(),r,tam,mat,N,quat.setFromUnitVectors(yAlto,dir.normalize()),pai)
  }
  function tubo(c,pontos,r,mat,N=12,pai){
   const caminho=new T.CatmullRomCurve3(pontos.map(v=>vetor(...v)));
   const g=new T.TubeGeometry(caminho,N,r,8,false);
   somar(g,c,0,0,0,1,1,1,null,mat,pai);g.dispose()
  }

  vidro.forceSinglePass=true;
  const faixaLivre=.752,folhas=[],polias=[],eixo=[0,0,PI/2];
  const passo=.243,raio=.187,apoio=raio+.04;
  function grupo(nome,x,y,z){
   const o=new T.Group();o.name=nome;o.position.set(x,y,z);raiz.add(o);return o
  }
  function pele(c,linhas,fechada,mat=tinta,rot=0){
   const g=new T.BufferGeometry(),k=linhas[0].length,idx=[],xyz=[];
   for(let i=0;i<linhas.length;i++)for(let j=0;j<k;j++){
    xyz.push(...linhas[i][j]);
    if(!i||!fechada&&j===k-1)continue;
    const a=(i-1)*k+j,b=(i-1)*k+(j+1)%k;
    idx.push(a,b,a+k,b,b+k,a+k)
   }
   g.setAttribute('position',new T.Float32BufferAttribute(xyz,3));
   g.setIndex(idx);g.computeVertexNormals();
   somar(g,c,0,0,0,1,1,1,[0,rot,0],mat);g.dispose()
  }
  // Quatro arcos de mesmo raio unidos pelas tangentes das faces planas.
  function contorno(w,d,r,y=0){
   const a=[];
   for(let j=0;j<4;j++)for(let i=0;i<=8;i++){
    const u=(j+i/8)*PI/2;
    a.push([(j<2?1:-1)*(w-r)+r*sin(u),y,(j===0||j===3?1:-1)*(d-r)+r*cos(u)])
   }
   return a
  }
  function casca(c,linhas,mat=tinta){
   pele(c,linhas.map(([y,w,d,r])=>contorno(w,d,r,y)),true,mat)
  }
  function tampa(c,y,w,d,r,inverter,mat=tinta){
   const linha=contorno(w,d,r,y),idx=[],xyz=[0,y,0],g=new T.BufferGeometry();
   for(let i=0;i<linha.length;i++){
    xyz.push(...linha[i]);
    const j=1+(i+1)%linha.length;if(inverter)idx.push(0,j,i+1);else idx.push(0,i+1,j)
   }
   g.setAttribute('position',new T.Float32BufferAttribute(xyz,3));g.setIndex(idx);g.computeVertexNormals();
   somar(g,c,0,0,0,1,1,1,null,mat);g.dispose()
  }
  // Os extremos da cabine se prolongam pelas duas laterais, deixando o centro livre.
  function envolvente(c,a,b,dist=0,mat=tinta,distTopo=dist){
   const borda=(y,offset)=>{
    const lista=[[-1.493-offset,y,faixaLivre]];
    for(const s of lados)for(let j=0;j<=12;j++){
     const ang=(s<0?j-12:j)*PI/24;
     lista.push([s*1.01+(.483+offset)*sin(ang),y,1.552+(.483+offset)*cos(ang)])
    }
    lista.push([1.493+offset,y,faixaLivre]);return lista
   };
   const arcos=[borda(a,dist),borda(b,distTopo)];
   if(mat===forro)arcos.reverse();
   pele(c,arcos,false,mat);pele(c,arcos,false,mat,PI)
  }
  // Barriga, rodapé e soleira. O piso e o forro delimitam 2,45 m úteis.
  tampa(azul,-5.747,1.147,1.655,.42,true);
  casca(azul,[[-5.747,1.147,1.655,.42],[-5.714,1.326,1.793,.45],[-5.644,1.506,1.983,.498]]);
  casca(corpo,[[-5.644,1.506,1.983,.498],[-5.599,1.575,2.065,.52],[-5.541,1.6,2.10,.54],[-5.454,1.6,2.10,.54]]);
  casca(azul,[[-5.454,1.6,2.1,.54],[-5.423,1.6,2.1,.54],[-5.4,1.563,2.067,.537]]);
  tampa(chumbo,-5.4,1.563,2.067,.537,false,forro);
  casca(perola,[[-2.95,1.535,2.055,.527],[-2.926,1.6,2.1,.551],[-2.858,1.592,2.092,.551]]);
  casca(corpo,[[-2.858,1.592,2.092,.551],[-2.731,1.592,2.092,.551],[-2.644,1.565,2.063,.54],
   [-2.564,1.442,1.935,.506],[-2.514,1.279,1.782,.477]]);
  tampa(perola,-2.514,1.279,1.782,.477,false);
  tampa(perola,-2.95,1.535,2.055,.527,true,forro);
  envolvente(corpo,-5.403,-4.775);
  envolvente(perola,-4.914,-4.804,.006);
  envolvente(azul,-4.811,-4.72,.008);
  envolvente(branco,-4.746,-3.09,0,vidro);
  envolvente(azul,-3.125,-3.063,.011);
  envolvente(corpo,-3.071,-2.939,.012);
  envolvente(perola,-5.401,-4.803,-.045,forro);
  envolvente(azul,-4.808,-4.718,-.049,forro);
  envolvente(azul,-4.718,-4.727,-.049,tinta,.006);
  envolvente(azul,-4.816,-4.718,-.005);
  for(const s of lados){
   const voltado=s>0?0:PI;
   // Nome de linha no alto e faixa de identificação sob o para-brisa.
   caixa(azul,0,-5.141,s*2.046,1.984,.405,.052,null,tinta);
   painel(0,-5.142,s*2.076,1.942,.365,2,196,voltado);
   painel(0,-2.756,s*2.099,1.209,.185,215,161,voltado);
   for(const a of lados){
    const x=s*1.499,z=a*1.176;
    caixa(azul,x,-5.13,z,.018,.407,.612,null,tinta);
    painel(s*1.514,-5.128,z,.585,.371,814,204,s*PI/2,.325);
    cilindro(azul,a*1.023,-3.932,s*2.033,.054,1.76,tinta,12);
    cilindro(corpo,a*1.325,-3.928,s*1.925,.092,1.921,tinta,12);
    for(const y of [-4.785,-3.104]){
     cilindro(azul,a*1.325,y,s*1.925,.099,.081,tinta,12);
     cilindro(zinco,a*1.325,y+.028,s*1.925,.102,.012,aco,12)
    }
    for(let k=0;k<5;k++)cilindro(acoite,a*1.023,-4.596+.34*k,s*2.086,.013,.018,aco,6,frente);
    caixa(azul,a*.937,-2.753,s*2.093,.484,.079,.007,null,tinta);
    for(let k=-2;k<=2;k++)caixa(zinco,a*.937+k*.079,-2.754,s*2.098,.027,.061,.003,[0,0,.33]);
    caixa(azul,s*1.594,-2.761,a*1.068,.006,.093,.562,null,tinta);
    caixa(ambar,s*1.598,-2.761,a*1.065,.003,.031,.383,null,luz);
    cilindro(azul,a*1.467,-3.928,s*1.557,.042,1.797,tinta,12);
    caixa(azul,s*1.462,-4.17,a*.784,.096,2.431,.068,null,tinta);
    caixa(zinco,s*1.415,-4.17,a*.788,.024,2.345,.032);
    // Luzes de posição em molduras inclinadas, fora da área das inscrições.
    for(const y of [-5.194,-5.074]){
     caixa(azul,a*1.242,y,s*1.987,.25,.092,.061,[0,a*s*.469,0],tinta);
     caixa(y< -5.1?ambar:branco,a*1.26,y,s*2.016,.184,.047,.024,[0,a*s*.469,0],luz)
    }
   }
   // Guias de alumínio alojadas sob a cobertura, sem avançar sobre a plataforma.
   caixa(azul,s*1.466,-3.035,0,.09,.17,1.589,null,tinta);
   caixa(acoite,s*1.552,-2.996,0,.088,.081,3.094);
   caixa(zinco,s*1.518,-5.4,0,.137,.016,2.884);
   soleira(s);
   for(const a of lados)caixa(chumbo,s*(1.517+a*.044),-5.39,0,.015,.009,2.895);
   painel(s*1.599,-2.772,0,1.304,.194,215,162,s*PI/2);
   painel(s*1.428,-3.039,0,1.075,.133,216,158,-s*PI/2);
  }
  // As folhas se deslocam aos pares em trilhos paralelos ao eixo Z.
  for(const lado of lados){
   const pai=grupo('Portas '+lado,0,0,0);folhas.push({pai,lado});
   for(const s of lados){
    const x=s*1.557,z=.39*lado;
    for(const q of [.0245,.748]){
     caixa(azul,x,-4.239,lado*q,.081,2.282,.049,null,tinta,pai);
     caixa(zinco,s*1.594,-4.239,lado*q,.010,2.274,.013,null,aco,pai);
     caixa(acoite,s*1.552,-3.073,lado*q,.026,.082,.067,null,aco,pai)
    }
    caixa(corpo,x,-5.075,z,.07,.605,.712,null,tinta,pai);
    caixa(azul,x,-4.776,z,.074,.093,.75,null,tinta,pai);
    caixa(perola,x,-4.864,z,.071,.086,.72,null,tinta,pai);
    caixa(azul,x,-3.139,z,.073,.093,.716,null,tinta,pai);
    caixa(perola,x,-5.306,z,.073,.03,.647,null,tinta,pai);
    caixa(azul,x,-5.174,z,.074,.133,.465,null,tinta,pai);
    for(const q of lados){
     caixa(menta,x,-5.174+q*.022,z,.078,.019,.222,[q*lado*.237,0,0],luz,pai);
     // Puxador aparafusado no montante, sem invadir o trilho adjacente.
     caixa(zinco,s*1.553,-4.427+q*.162,lado*.066,.082,.034,.122,null,aco,pai)
    }
    caixa(zinco,s*1.56,-4.427,lado*.117,.044,.358,.028,null,aco,pai);
    // Punhos estriados e intertravamento solidários às folhas. A abertura
    // conserva o vão e todo o curso original do trilho.
    caixa(azul,s*1.56,-4.427,lado*.117,.049,.241,.034,null,tinta,pai);
    for(let k=-3;k<=3;k++)caixa(acoite,s*1.56,-4.427+k*.028,lado*.117,.051,.008,.035,null,aco,pai);
    for(const a of lados){
     cilindro(azul,s*1.598,-4.427+a*.162,lado*.066,.013,.003,aco,6,eixo,pai);
     cilindro(zinco,s*1.594,-5.045,lado*.39+a*.241,.016,.007,aco,6,eixo,pai)
    }
    caixa(zinco,s*1.594,-4.859,z,.005,.058,.164,null,aco,pai);
    caixa(chumbo,s*1.596,-4.859,z,.004,.036,.11,null,aco,pai);
    caixa(menta,s*1.599,-4.859,z,.001,.011,.056,null,luz,pai);
    const g=new T.PlaneGeometry(.716,1.598);
    somar(g,branco,x,-3.957,z,1,1,1,[0,s*PI/2,0],vidro,pai);g.dispose()
   }
  }
  function bloco(c,x,y,z,w,h,d,r,mat=forro){
   // Perfil acolchoado com cantos arredondados para bancos e encostos.
   const raio=Math.min(w,d)*.145;
   const fatias=[[.0,.68],[.064,.42],[.206,.19],[.425,.04],[.59,0],[.794,.1],[.942,.35],[1,.65]];
   const ang=r||0;
   const a=fatias.map(([u,k])=>contorno(w*.5-raio*k,d*.5-raio*k,raio*.73,(u-.5)*h));
   const girar=([px,py,pz])=>[x+px,y+py*cos(ang)-pz*sin(ang),z+pz*cos(ang)+py*sin(ang)];
   pele(c,a.map(linha=>linha.map(girar)),true,mat);
   for(const i of [0,a.length-1]){
    const pos=[...girar([0,i?h/2:-h/2,0])],idx=[],b=a[i];
    for(let j=0;j<b.length;j++){
     const k=1+(j+1)%b.length;pos.push(...girar(b[j]));
     if(i)idx.push(0,j+1,k);else idx.push(0,k,j+1)
    }
    const g=new T.BufferGeometry();
    g.setAttribute('position',new T.Float32BufferAttribute(pos,3));g.setIndex(idx);g.computeVertexNormals();
    somar(g,c,0,0,0,1,1,1,null,mat);g.dispose()
   }
  }
  const interno=(...p)=>caixa(...p,null,forro);
  // Duas dobras de raio constante e o restante retilíneo, tangente às dobras.
  function pegaMao(x,s){
   function anel(y,z,u){
    const pontos=[];
    for(let j=0;j<12;j++){
     const v=j*tau/12,r=.024*cos(v);
     pontos.push([x+.024*sin(v),y+s*r*sin(u),s*z+r*cos(u)])
    }
    return pontos
   }
   const perfil=[anel(-5.35,1.693,0)];
   for(let k=0;k<=9;k++){
    const u=k*PI/18;perfil.push(anel(-4.701+.13*sin(u),1.563+.13*cos(u),u))
   }
   for(let k=9;k>=0;k--){
    const u=k*PI/18;perfil.push(anel(-4.441-.13*sin(u),1.282-.13*cos(u),u))
   }
   perfil.push(anel(-2.95,1.152,0));pele(zinco,perfil,true,aco);
   cilindro(chumbo,x,-2.97,s*1.152,.053,.042)
  }
  // Bancos opostos com almofadas individuais, debrum e encosto de inclinação suave.
  for(const s of lados){
   const z=s*1.636;
   interno(azul,0,-5.197,s*1.719,2.311,.346,.299);
   interno(cobre,0,-5.021,z,2.546,.054,.559);
   caixa(0xffda9b,0,-5.058,s*1.462,2.358,.023,.042,null,luz);
   for(let j=0;j<5;j++){
    const x=(j-2)*.493;
    bloco(couro,x,-4.944,z,.484,.137,.54);
    bloco(mar,x,-4.725,s*1.887,.487,.412,.125,s*.128);
    caixa(cobre,x,-4.532,s*1.877,.409,.021,.087,[s*.128,0,0],forro);
    for(const q of lados)caixa(acoite,x+q*.179,-4.732,s*1.815,.012,.278,.015,[s*.128,0,0],forro)
    for(let k=0;k<3;k++)caixa(azul,x,-4.672-k*.058,s*(1.824-k*.008),.287,.011,.013,[s*.128,0,0],forro);
    interno(azul,x,-4.961,s*1.365,.451,.017,.008);
    for(const a of lados)interno(acoite,x+a*.161,-4.876,s*1.606,.009,.005,.373)
   }
   // Alças verticais e corrimãos horizontais acompanham a curva do para-brisa.
   for(const q of lados){
    const x=q*1.27;
    pegaMao(x,s);
    cilindro(cobre,x,-3.858,s*1.152,.031,.579);
    for(const y of [-4.164,-3.55])cilindro(azul,x,y,s*1.153,.034,.035,forro);
    caixa(zinco,x,-4.408,s*1.804,.042,.056,.243);
    cilindro(zinco,x,-5.361,s*1.694,.074,.079)
   }
   barra(zinco,[-1.29,-4.408,s*1.783],[1.29,-4.408,s*1.783],.025,aco,12);
   barra(zinco,[-1.269,-3.174,s*1.152],[1.269,-3.174,s*1.152],.024,aco,12);
   for(const x of [-.608,.608]){
    cilindro(zinco,x,-3.065,s*1.152,.022,.239);
    cilindro(chumbo,x,-2.978,s*1.152,.069,.049)
   }
   // Alças suspensas pelos aros do corrimão, afastadas do mostrador central.
   for(const q of lados){
    const x=q*.912,z=s*1.152;
    cilindro(chumbo,x,-3.174,z,.047,.081,aco,12,eixo);
    barra(azul,[x,-3.178,z],[x,-3.315,z],.021,forro);
    for(const a of lados)barra(cobre,[x,-3.283,z],[x+.103*a,-3.438,z],.018,forro);
    barra(cobre,[x-.108,-3.437,z],[x+.108,-3.437,z],.02,forro);
    barra(azul,[x-.075,-3.437,z],[x+.075,-3.437,z],.023,forro);
    cilindro(zinco,x,-3.294,z,.021,.047,aco,8,frente);
    // Cantoneira aparafusada do banco.
    interno(chumbo,q*.766,-5.185,s*1.56,.114,.328,.061);
    for(const y of [-5.301,-5.089])cilindro(zinco,q*.766,y,s*1.526,.016,.011,aco,6,frente)
   }
   // Painel de linha visível de dentro, acima do campo de visão principal.
   for(const q of lados)interno(zinco,q*.421,-3.067,s*1.953,.035,.245,.039);
   interno(azul,0,-3.261,s*1.958,1.113,.213,.087);
   painel(0,-3.26,s*1.91,.906,.196,398,262,s>0?PI:0);
   // Saídas de ventilação e iluminação quente indireta.
   interno(zinco,s*.943,-2.974,0,.176,.053,3.153);
   caixa(0xffecc2,s*.943,-3.004,0,.114,.017,3.05,null,luz);
   for(const z of [-1.344,1.344]){
    interno(chumbo,s*.379,-2.96,z,.409,.024,.499);
    for(let j=-3;j<=3;j++)interno(zinco,s*.379,-2.981,z+j*.058,.364,.02,.024)
   }
   interno(acoite,0,-5.398,s*1.226,2.785,.006,.018);
   interno(cobre,s*1.337,-5.398,0,.036,.006,1.536)
  }
  for(let j=-7;j<7;j++)interno(azul,(j+.5)*.173,-5.399,0,.009,.003,2.422);
  for(const s of lados)interno(acoite,s*.241,-2.956,0,.022,.014,1.237);
  for(const z of [-.368,.368]){
   cilindro(chumbo,0,-2.958,z,.099,.02,forro,16);
   cilindro(0xffe7bd,0,-2.974,z,.078,.015,luz,18)
  }
  // Longarinas de carga, pivô de suspensão e engate compacto em torno do cabo.
  for(const s of lados){
   caixa(acoite,s*.644,-2.465,0,.139,.124,3.091);
   for(const z of [-1.324,-.829,.829,1.324]){
    caixa(azul,s*.644,-2.414,z,.235,.125,.22,null,tinta);
    cilindro(zinco,s*.644,-2.338,z,.055,.044,aco,6)
   }
   caixa(azul,0,-2.396,s*.344,1.554,.146,.176,null,tinta);
   caixa(zinco,0,-2.323,s*.344,1.58,.043,.182);
   // Carenagem do sistema de ventilação.
   caixa(nuvem,0,-2.458,s*1.192,.859,.16,.66,null,tinta);
   caixa(chumbo,0,-2.371,s*1.192,.687,.023,.539);
   for(let j=-3;j<=3;j++)caixa(zinco,0,-2.345,s*1.192+j*.066,.669,.032,.035);
   for(const q of lados){
    caixa(azul,q*.429,-2.427,s*1.193,.013,.069,.461,null,tinta);
    for(let j=0;j<5;j++)caixa(acoite,q*.44,-2.428,s*(.996+.096*j),.013,.051,.031,[.29,0,0]);
    for(const z of [.91,1.46])cilindro(zinco,q*.381,-2.379,s*z,.016,.018,aco,6);
    // Conduíte preso à travessa e terminais de potência da ventilação.
    tubo(q>0?chumbo:cobre,[[q*.327,-2.422,s*.878],[q*.327,-2.376,s*.692],[q*.429,-2.34,s*.521],
     [q*.383,-2.264,s*.352],[q*.231,-2.214,s*.225]],.018,aco,8);
    caixa(chumbo,q*.342,-2.427,s*.851,.113,.102,.097);
    cilindro(zinco,q*.342,-2.427,s*.806,.036,.026,aco,8,frente)
   }
   barra(chumbo,[s*.671,-2.349,.01],[s*.15,-1.995,.01],.057);
   caixa(acoite,s*.221,-2.222,0,.102,.29,.588);
   cilindro(azul,s*.259,-2.097,0,.185,.176,tinta,16,eixo);
   cilindro(zinco,s*.359,-2.097,0,.121,.067,aco,16,eixo);
   cilindro(chumbo,s*.404,-2.097,0,.071,.047,aco,6,eixo);
   for(let k=0;k<6;k++){
    const a=k*tau/6;
    cilindro(azul,s*.365,-2.097+.136*sin(a),.136*cos(a),.019,.059,aco,6,eixo);
    cilindro(zinco,s*.393,-2.097+.136*sin(a),.136*cos(a),.011,.014,aco,6,eixo)
   }
   // Dois tirantes do braço principal e cabo auxiliar revestido.
   barra(acoite,[.078,-1.604,s*.043],[.271,-.445,s*.278],.061);
   caixa(chumbo,s*.133,-.115,0,.084,.184,.922);
   caixa(acoite,s*.174,.102,0,.071,.355,.893);
   caixa(zinco,s*.185,.272,0,.091,.13,.901);
   for(const z of [-.338,.338])cilindro(zinco,s*.186,-.122,z,.053,.054,aco,6,eixo)
  }
  caixa(azul,0,-2.206,0,.432,.261,.694,null,tinta);
  cilindro(zinco,0,-2.098,0,.14,.505,aco,16,eixo);
  tubo(zinco,[[0,-2.1,0],[0,-1.84,0],[.058,-1.496,0],[.238,-.818,0],[.267,-.469,0],[.234,-.216,0],[.154,-.117,0]],.111,aco,30);
  tubo(chumbo,[[-.144,-2.095,0],[-.146,-1.751,0],[-.035,-1.139,0],[.055,-.621,0],[.056,-.389,0],[0,-.217,0]],.023,aco,24);
  caixa(azul,.178,-.474,0,.24,.209,.638,null,tinta);
  caixa(corpo,.285,-.464,0,.055,.126,.51,null,tinta);
  caixa(chumbo,0,-.204,0,.375,.126,.786);
  cilindro(azul,0,-.11,0,.058,.072,tinta,14,frente);
  for(const s of lados){
   const z=s*passo,pai=grupo('Roldana '+s,0,apoio,z);polias.push(pai);
   cilindro(chumbo,0,0,0,raio,.103,aco,96,eixo,pai);
   cilindro(zinco,0,0,0,.046,.546,aco,12,eixo,pai);
   for(const a of lados){
    cilindro(acoite,a*.069,0,0,.211,.037,aco,24,eixo,pai);
    cilindro(zinco,a*.087,0,0,.164,.026,aco,20,eixo,pai);
    cilindro(chumbo,a*.272,0,0,.09,.065,aco,14,eixo,pai);
    cilindro(cobre,a*.309,0,0,.048,.034,aco,6,eixo,pai);
    for(let j=0;j<4;j++){
     const b=j*PI/2;
     cilindro(azul,a*.102,.11*sin(b),.11*cos(b),.029,.008,aco,8,eixo,pai);
     cilindro(zinco,a*.306,.066*sin(b),.066*cos(b),.011,.009,aco,6,eixo,pai)
    }
   }
  }
  unir();
  if(typeof aeromar56!=='undefined'){
   aeromar56.acabamento(raiz,1,.39,'gondola')
  }
  let ultima=null,dentro=false;
  function interior(sim){
   dentro=!!sim;
   vidro.opacity=dentro?.094:.34;vidro.reflectivity=dentro?.071:.47;
   vidro.specular.set(dentro?0x293b47:0xceefff)
  }
  // As duas secantes locais podem diferir na transição entre estação e ramal.
  // A normal ao cabo é (0,cos(a),sen(a)). Sua projeção do centro da polia
  // até a reta do cabo deve somar os dois raios. Só os mancais se deslocam.
  function arco(d){
   return Math.abs(d)>apoio?-Infinity:Math.sqrt(apoio*apoio-d*d)
  }
  function posicionar(o,s,a,dz,base,distancia){
   const z=s*passo+dz,y=(apoio-z*sin(a))/cos(a);
   if(distancia>=0&&distancia<=passo+1.25*apoio){
    // A emenda tem duas semirretas. Na referência horizontal, projeta-se
    // o centro sobre cada uma, limitando a projeção ao respectivo trecho.
    // A maior das duas cotas de apoio admite inclusive contato na quina.
    const giro=raiz.rotation.x,c=cos(giro),v=sin(giro),u=base+giro;
    const zc=z*c+y*v,e=s*distancia,declive=Math.tan(u);
    const plano=s*Math.max(distancia,s*zc);
    const rampa=s*Math.min(distancia,s*(zc-apoio*sin(u)));
    const yc=Math.max(-e*declive+arco(zc-plano),-rampa*declive+arco(zc-rampa));
    o.position.set(0,yc*c+zc*v,zc*c-yc*v)
   }else o.position.set(0,y,z)
  }
  const angulo=a=>Math.max(-.21,Math.min(.21,a));
  function atualizar(t,{porta=0,vel=0,escuro=false,reduzido=false,
   inclinacao=0,inclinacaoFrente=inclinacao,inclinacaoTras=inclinacao,
   distanciaBaixa=Infinity,distanciaAlta=Infinity}={}){
   const dt=ultima===null?0:Math.max(0,t-ultima);ultima=t;
   const abertura=Math.max(0,Math.min(1,porta));
   for(const {pai,lado} of folhas)pai.position.z=lado*abertura*.768;
   const a=angulo(inclinacaoFrente),b=angulo(inclinacaoTras),df=apoio*sin(a),dtz=apoio*sin(b);
   // Em rampas opostas extremas, reserva 9 mm entre os aros, ainda na tangente.
   const folga=Math.max(0,(df-dtz-.055)*.5);
   posicionar(polias[0],-1,a,df-folga,angulo(inclinacao),distanciaAlta);
   posicionar(polias[1],1,b,dtz+folga,angulo(inclinacao),distanciaBaixa);
   if(!reduzido&&dt&&vel)for(const o of polias)o.rotation.x=(o.rotation.x-dt*vel/raio)%tau;
   aco.envMap=vidro.envMap=escuro?noturna:dia;
   forro.emissive.set(escuro?0x1f2d33:0x0b1116);
   tinta.emissive.set(escuro?0x101318:0x050708);
   luz.color.setScalar(escuro?1.24:.91)
  }
  interior(false);
  return {raiz,atualizar,interior}
 }
 return {criar}
})();
