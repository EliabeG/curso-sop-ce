'use strict';
// Veículo civil de inspeção de Costa Clara. Frente −Z, direita +X. As peças são
// desenhadas em mm num referencial interno. A raiz e seu suporte externo usam m.
const gaviao43=(()=>{
 const {PI,sin,cos,abs,sign,pow,sqrt,min,max}=Math,duas=2*PI,lados=[-1,1];
 const v=(...p)=>new T.Vector3(...p);
 const limitar=x=>min(1,max(0,x));
 function criar(){
  const raiz=new T.Group();raiz.name='GAVIÃO 01';
  function grupo(p,nome,x=0,y=0,z=0){
   const o=new T.Group();o.name=nome;o.position.set(x,y,z);p.add(o);return o
  }
  const corpo=grupo(raiz,'Estrutura');corpo.scale.setScalar(.001);
  const movel=grupo(corpo,'Gimbal',0,-194,-153);
  const branco=0xfff5db,gelo=0xf6fcff,laranja=0xff5a13,ouro=0xffb548,
   ciano=0x16f5f5,escuro=0x0a1220,carvao=0x1b2938,grafite=0x354558,borracha=0x0e1117,
   aco=0x71879a,prata=0xc8d7dd,cobre=0xc86e2f,preto=0x05060b;
  const dia=typeof envMap!=='undefined'?envMap:null,escuroCeu=typeof envNoite!=='undefined'?envNoite:dia;
  function acabamento(nome,brilho,reflexo,especular){
   const m=new T.MeshPhongMaterial({name:nome,shininess:brilho,vertexColors:true,specular:especular,
    envMap:dia,combine:T.MixOperation,reflectivity:reflexo,side:T.DoubleSide});
   // Preenchimento suave na própria carenagem para o voo noturno.
   m.onBeforeCompile=s=>{
    s.fragmentShader=s.fragmentShader.replace('#include <emissivemap_fragment>',
     'totalEmissiveRadiance *= diffuseColor.rgb * (0.5 + 0.75 * max(0.0, dot(normal, vec3(-0.23,0.54,0.81))));')
   };
   return m
  }
  const fixo=acabamento('Cerâmica',78,.056,0x797974),metal=acabamento('Usinagem',98,.29,0xafcadf),
   carbono=acabamento('Fibra',32,.022,0x484d52),vidro=acabamento('Objetivas',149,.36,0xfdfaff);
  const lampada=nome=>new T.MeshBasicMaterial({name:nome,vertexColors:true,toneMapped:false,side:T.DoubleSide});
  const marca=lampada('Navegação'),estadoLed=lampada('Sinal IR'),strobo=lampada('Balizas');
  const materiais=[fixo,metal,carbono,vidro];
  const lotes=new Map(),formas=new Map(),eixoY=v(0,1,0),eixoZ=v(0,0,1),eixoX=v(1,0,0);
  const memo=(k,f)=>{if(!formas.has(k))formas.set(k,f());return formas.get(k)};
  // Um lote por pivô e acabamento. As ferragens são incorporadas com a sua normal orientada.
  const pos=v(),norm=v(),cor=new T.Color(),mat=new T.Matrix3();
  function incluir(p,ge,c,m,x,y,z,h=1,j=1,k=1,rot){
   if(!lotes.has(p))lotes.set(p,new Map());
   const grupo=lotes.get(p);
   if(!grupo.has(m))grupo.set(m,{v:[],n:[],c:[],i:[]});
   const a=grupo.get(m),inicio=a.v.length/3,b=ge.attributes;
   const tr=new T.Matrix4().compose(v(x,y,z),rot||new T.Quaternion(),v(h,j,k));
   mat.getNormalMatrix(tr);cor.set(c);
   for(let n=0;n<b.position.count;n++){
    pos.fromBufferAttribute(b.position,n).applyMatrix4(tr);
    norm.fromBufferAttribute(b.normal,n).applyNormalMatrix(mat);
    a.v.push(pos.x,pos.y,pos.z);a.n.push(norm.x,norm.y,norm.z);a.c.push(cor.r,cor.g,cor.b)
   }
   for(const n of ge.index.array)a.i.push(inicio+n)
  }
  function fundir(){
   for(const [pai,grupo] of lotes)for(const [m,a] of grupo){
    const g=new T.BufferGeometry();
    for(const [nome,t] of [['position',a.v],['color',a.c],['normal',a.n]])g.setAttribute(nome,new T.Float32BufferAttribute(t,3));
    g.setIndex(a.i);g.computeBoundingSphere();
    const o=new T.Mesh(g,m);o.name=pai.name+' · '+m.name;
    o.castShadow=o.receiveShadow=m.isMeshPhongMaterial&&m!==vidro;pai.add(o)
   }
   lotes.clear();formas.clear()
  }
  function caixa(c,x,y,z,w,h,d,r=0,m=fixo,p=corpo,rot){
   const g=memo([w,h,d,r].join(),()=>{
    if(!r)return new T.BoxGeometry(w,h,d);
    const t=min(w*.49,h*.49,d*.49,r),a=new T.BoxGeometry(w,h,d,3,3,3),b=a.attributes;
    for(let n=0;n<b.position.count;n++){
     pos.fromBufferAttribute(b.position,n);norm.set(0,0,0);
     for(const [e,l] of [['x',w],['y',h],['z',d]]){
      const s=sign(pos[e]);
      if(abs(pos[e])>l*.34)norm[e]=s;
      pos[e]=s*(l/2-t);
     }
     norm.normalize();pos.addScaledVector(norm,t);
     b.position.setXYZ(n,pos.x,pos.y,pos.z);b.normal.setXYZ(n,norm.x,norm.y,norm.z)
    }
    return a
   });
   incluir(p,g,c,m,x,y,z,1,1,1,rot)
  }
  const alinhar=(a,b)=>new T.Quaternion().setFromUnitVectors(a,b);
  function cil(c,x,y,z,r,h,e=eixoY,m=carbono,p=corpo,n=20,topo=1){
   const g=memo('c'+n+'/'+topo,()=>new T.CylinderGeometry(topo,1,1,n));
   incluir(p,g,c,m,x,y,z,r,h,r,alinhar(eixoY,e))
  }
  function aro(c,x,y,z,r,t,e=eixoZ,m=metal,p=corpo,n=24){
   const g=memo('a'+[r,t,n].join(),()=>new T.TorusGeometry(r,t,6,n));
   incluir(p,g,c,m,x,y,z,1,1,1,alinhar(eixoZ,e))
  }
  function tirante(a,b,r,c,m=carbono,p=corpo,n=10){
   const meio=a.clone().lerp(b,.5),h=a.distanceTo(b);
   cil(c,meio.x,meio.y,meio.z,r,h,b.clone().sub(a).normalize(),m,p,n)
  }
  function cabo(c,r,coords,p=corpo){
   const linha=new T.CatmullRomCurve3(coords.map(pt=>v(...pt)));
   incluir(p,new T.TubeGeometry(linha,coords.length*3,r,6,false),c,carbono,0,0,0)
  }
  function superficie(p,c,m,secoes,n,amostra,inverter=false){
   const vs=[],ids=[],g=new T.BufferGeometry();
   for(let i=0;i<secoes.length;i++)for(let j=0;j<n;j++){
    vs.push(...amostra(secoes[i],duas*j/n));
    if(i){
     const a=(i-1)*n+j,b=(i-1)*n+(j+1)%n;
     if(inverter)ids.push(a,a+n,b,b,a+n,b+n);
     else ids.push(a,b,a+n,b,b+n,a+n)
    }
   }
   g.setAttribute('position',new T.Float32BufferAttribute(vs,3));g.setIndex(ids);g.computeVertexNormals();
   incluir(p,g,c,m,0,0,0)
  }
  function casco(c,m,secoes){
   const curvo=t=>sign(t)*pow(abs(t),.53);
   superficie(corpo,c,m,secoes,28,([z,w,y,h],a)=>[w*curvo(cos(a)),y+h*curvo(sin(a)),z])
  }
  // Letras em baixo-relevo gráfico, sem dependência da fonte do sistema.
  const tipos={
   G:[31,16,16,23,17,17,31],A:[14,17,17,31,17,17,17],V:[17,17,17,17,17,10,4],
   I:[31,4,4,4,4,4,31],O:[14,17,17,17,17,17,14],0:[14,17,19,21,25,17,14],1:[4,12,4,4,4,4,14]
  };
  function nome(topo,y,z,escala,fundo){
   const plano=memo('letra',()=>new T.PlaneGeometry()),rot=topo?new T.Quaternion().setFromAxisAngle(eixoX,-PI/2):null;
   function traço(x,linha,w,c){
    const offset=(linha-3)*escala;
    incluir(corpo,plano,c,fixo,(x+w/2-25)*escala,y-(topo?0:offset),z+(topo?offset:0),escala*(w+.05),escala*1.06,1,rot)
   }
   [...'GAVIAO 01'].forEach((l,i)=>{
    if(l===' ')return;
    tipos[l].forEach((valor,j)=>{
     for(let n=0;n<5;n++)if(valor&(16>>n)){
      const inicio=n;while(n<4&&valor&(8>>n))n++;
      traço(inicio+i*6-(i>6?3:0),j,n-inicio+1,i>6?laranja:fundo)
     }
    });
    if(i===4){traço(24,-1.8,2,fundo);traço(26,-1.2,3,fundo)}
   })
  }
  function fuselagem(){
   // Capas de contorno poligonal suavizado e junta laranja em toda a volta.
   casco(carvao,carbono,[[-292,1,-3,1],[-286,85,-6,17],[-253,133,-8,36],[-174,150,-8,64],
    [-105,158,-11,78],[0,150,-10,82],[142,153,-4,70],[215,147,-1,59],[254,121,0,48],[255,1,0,1]]);
   casco(laranja,fixo,[[-293,1,12,1],[-289,80,12,7],[-235,146,19,11],
    [-110,166,24,12],[6,158,20,12],[146,161,22,12],[235,146,23,10],[257,120,22,9],[258,1,22,1]]);
   casco(branco,fixo,[[-289,1,20,1],[-285,86,22,8],[-242,142,41,19],
    [-106,165,58,29],[8,158,58,32],[142,160,55,26],[213,151,48,19],
    [251,129,39,15],[258,114,34,9],[259,1,34,1]]);
   // Entradas de ar acompanhando a inclinação da tampa, com barras de retenção.
   const eixoAdm=new T.Quaternion().setFromAxisAngle(eixoX,-.553);
   for(const s of lados){
    caixa(escuro,62*s,44,-261,65,11,40,3,carbono,corpo,eixoAdm);
    for(let j=0;j<4;j++){
     const z=-12+j*8;
     caixa(j===0?laranja:aco,s*62,49.8+z*.53,-264+z*.85,51,3,3,0,j===0?fixo:metal,corpo,eixoAdm);
    }
    caixa(grafite,70*s,60,-213,50,12,22,3,carbono,corpo,new T.Quaternion().setFromAxisAngle(eixoX,-.20));
    for(let j=0;j<4;j++)caixa(laranja,54*s+11*j*s,67,-213,7,3,16,0,fixo,corpo,new T.Quaternion().setFromAxisAngle(eixoX,-.2));
    cil(aco,103*s,58,-215,4,14,eixoY,metal,corpo,6)
   }
   caixa(escuro,0,43,-264,24,8,47,3,carbono,corpo,eixoAdm);
   caixa(laranja,0,47,-266,12,2,44,0,fixo,corpo,eixoAdm);
   caixa(escuro,0,74,18,232,43,347,16,carbono);
   caixa(branco,0,89,17,218,40,346,16);
   caixa(grafite,0,107,0,191,8,149,3,carbono);
   caixa(branco,0,110,0,184,7,141,2);
   nome(true,114.2,17,3.26,escuro);
   // Símbolo em duas asas, duas aletas de dissipação e quatro indicadores.
   for(const s of lados){
    for(let k=0;k<3;k++)caixa(k===2?grafite:laranja,s*(17+7*k),114,-22-11*k,24+k*8,1.4,7,0,fixo,corpo,
     new T.Quaternion().setFromAxisAngle(eixoY,.27*s));
    caixa(aco,s*97,90,79,16,37,131,7,metal);
    for(let j=0;j<4;j++)cil(grafite,s*97,109,31+j*30,3,2,eixoY,carbono,corpo,6);
    // Fendas do radiador e fechos de montagem.
    for(let j=0;j<6;j++){
     caixa(escuro,s*130,81,-67+j*21,26,6,10,2,carbono);
     caixa(aco,s*130,84,-70+j*21,25,3,2,0,metal)
    }
    caixa(grafite,s*151,-8,0,23,61,142,9,carbono);
    caixa(escuro,s*163,-5,0,4,40,124,0,carbono);
    for(let j=0;j<8;j++)caixa(aco,s*166,-5,-50+j*14,4,33,5,0,metal,corpo,new T.Quaternion().setFromAxisAngle(eixoX,.29));
    for(const z of [-119,136]){
     caixa(laranja,s*159,13,z,24,82,49,8);
     caixa(grafite,s*168,17,z,10,76,32,4,carbono);
     cil(prata,s*174,32,z,7,4,eixoX,metal,corpo,6)
    }
    caixa(carvao,s*81,-8,-274,73,49,30,11,carbono);
    cil(aco,s*81,-8,-291,22,7,eixoZ,metal);
    cil(preto,s*81,-8,-296,18,7,eixoZ);
    cil(0x134769,s*81,-8,-300,14,2,eixoZ,vidro);
    cil(ciano,s*76,-3,-302,3,2,eixoZ,marca,corpo,10);
    caixa(0xfff2c3,s*56,18,-291,55,5,6,1,marca);
    // Antenas traseiras com reforço cônico e ponta fluorescente.
    const a=v(104*s,61,185),b=v(123*s,157,200);
    tirante(a,b,5,escuro);tirante(a,a.clone().lerp(b,.26),10,grafite);tirante(a.clone().lerp(b,.82),b,5.7,laranja,fixo);
    caixa(escuro,s*89,51,222,24,29,57,7,carbono);
    caixa(ciano,s*89,66,222,10,4,37,0,marca);
   }
   // Receptor superior e sua base amortecida.
   cil(escuro,0,81,-180,45,18);
   cil(laranja,0,94,-180,41,13,eixoY,fixo);
   cil(grafite,0,110,-180,22,21);
   cil(branco,0,130,-180,48,27,eixoY,fixo,corpo,32,.9);
   cil(laranja,0,144,-180,41,3,eixoY,fixo);
   cil(branco,0,148,-180,40,6,eixoY,fixo,corpo,32,.82);
   caixa(escuro,0,111,118,146,10,50,4,carbono);
   for(let j=0;j<4;j++)caixa(gelo,-44+j*29,116,118,20,3,17,0,estadoLed);
   // Vedação do módulo GNSS e ferragens da tampa estanque. As alças saem da
   // carcaça, contornam o dissipador e deixam o texto de identificação livre.
   aro(grafite,0,123,-180,47,1.9,eixoY,carbono);
   aro(prata,0,150,-180,31,1.4,eixoY,metal);
   cil(carvao,0,151,-180,17,1.4,eixoY,carbono,corpo,24);
   caixa(laranja,0,152,-180,24,1.2,4,0,fixo);
   caixa(laranja,0,152,-180,4,1.2,24,0,fixo);
   for(const s of lados){
    for(const z of [-57,56]){
     cil(escuro,s*81,113.7,z,5.2,1.9,eixoY,carbono,corpo,10);
     cil(prata,s*81,115,z,3.6,2,eixoY,metal,corpo,6);
     caixa(preto,s*81,116.1,z,4.5,.45,1.25,0,carbono)
    }
    caixa(grafite,s*75,108,-110,36,6,42,2,metal);
    for(let j=0;j<4;j++)caixa(preto,s*75,111.5,-125+j*9,28,2,4,0,carbono);
    trava(s);
    cabo(laranja,3,[[101*s,77,169],[82*s,92,181],[60*s,94,199],[46*s,71,207],[43*s,53,214]]);
    cabo(escuro,3.6,[[106*s,73,169],[87*s,85,186],[66*s,86,205],[54*s,66,210],[51*s,52,214]]);
    caixa(grafite,s*43,54,214,29,14,25,0,metal);
    caixa(aco,s*45,55,219,29,13,6,0,metal);
    for(let j=0;j<4;j++)caixa(borracha,s*(17+j*6),47,240,2,5,19,0,carbono)
   }
   function trava(s){
    caixa(grafite,s*97,93,153,22,24,37,0,metal);
    caixa(escuro,s*97,105,153,19,6,36,0,carbono);
    cil(prata,s*97,109,139,4,26,eixoX,metal,corpo,10);
    caixa(laranja,s*97,110,159,13,5,33,0,fixo);
    for(let j=0;j<3;j++)caixa(carvao,s*97,113,151+j*6,11,1.4,2.6,0,carbono)
   }
   // Traseira visível na perseguição.
   caixa(escuro,0,-1,240,253,90,53,15,carbono);
   caixa(grafite,0,19,264,196,41,11,4,metal);
   caixa(escuro,0,19,270,186,35,3,0,carbono);
   nome(false,18,272,3.28,gelo);
   caixa(gelo,0,-5,267,224,5,4,0,estadoLed);
   for(let j=0;j<16;j++)caixa(aco,-90+j*12,-25,267,5,22,3,0,metal);
   for(const s of lados){
    caixa(laranja,s*124,8,236,32,91,49,8);
    for(let j=0;j<3;j++)caixa(0xff4321,s*116,20-j*19,265,14,10,6,1,marca)
   }
  }

  function cameraIR(){
   // A suspensão é ancorada em dois mancais fixos. Toda a óptica gira em torno de X.
   caixa(escuro,0,-89,-134,224,43,122,16,carbono);
   for(const s of lados){
    caixa(grafite,s*106,-149,-153,19,114,53,8,metal);
    cil(escuro,s*108,-194,-153,35,26,eixoX);
    cil(laranja,s*123,-194,-153,28,8,eixoX,fixo);
    cil(aco,s*129,-194,-153,17,6,eixoX,metal);
    cil(grafite,s*133,-194,-153,8,3,eixoX,metal,corpo,6);
    cil(aco,s*91,0,0,20,22,eixoX,metal,movel);
    cabo(s===1?laranja:preto,3.5,[[s*79,-101,-127],[s*126,-124,-118],[s*132,-159,-133],[s*120,-190,-151]])
   }
   caixa(carvao,0,0,0,179,118,112,26,carbono,movel);
   caixa(aco,0,0,-28,177,109,62,16,metal,movel);
   caixa(preto,0,0,-44,171,105,45,15,carbono,movel);
   objetiva(-40,38,0x055475,0x37f9ff);objetiva(43,29,0x744247,0xff9333);
   caixa(0xf6cf85,0,43,-67,49,6,3,0,estadoLed,movel);
   caixa(grafite,0,0,55,134,60,8,3,carbono,movel);
   for(let n=0;n<5;n++)caixa(escuro,0,17-n*9,59,114,5,2,0,carbono,movel);
   function objetiva(x,r,c,luz){
    cil(escuro,x,-5,-70,r,27,eixoZ,carbono,movel,32);
    aro(prata,x,-5,-77,r,1.4,eixoZ,metal,movel,32);
    aro(luz,x,-5,-82,r*.89,1.6,eixoZ,marca,movel,32);
    cil(preto,x,-5,-85,r*.85,8,eixoZ,carbono,movel,32);
    cil(c,x,-5,-89,r*.76,4,eixoZ,vidro,movel,32);
    cil(preto,x,-5,-92,r*.55,4,eixoZ,vidro,movel,32);
    aro(c,x,-5,-94,r*.42,1,eixoZ,vidro,movel);
    cil(gelo,x-r*.31,-5+r*.33,-95,r*.13,2,eixoZ,marca,movel,12)
   }
  }
  function trem(){
   for(const s of lados){
    const x=s*240;
    cil(carvao,x,-334,0,13,410,eixoZ,carbono);
    for(const frente of lados){
     const a=v(s*117,-48,frente*85),b=v(x,-332,frente*157);
     tirante(a,b,13,carvao);
     tirante(a,a.clone().lerp(b,.28),20,grafite,metal);
     tirante(a.clone().lerp(b,.26),a.clone().lerp(b,.32),18,laranja,fixo);
     tirante(a.clone().lerp(b,.85),b,17,aco,metal);
     cil(grafite,x,-334,frente*159,18,45,eixoZ,metal);
     cil(laranja,x,-334,frente*186,16,14,eixoZ,fixo);
     cil(borracha,x,-334,frente*200,17,16,eixoZ);
     caixa(borracha,x,-344,frente*159,46,22,72,8,carbono);
     tirante(v(x,-334,frente*203),v(x,-315,frente*237),12,carvao)
    }
   }
  }
  const rotores=[],brilhos=[];
  const raioDisco=295,dx=435,dz=sqrt(590**2-dx**2);
  const pas=acabamento('Pás',36,.022,0x464d58);
  pas.transparent=true;pas.forceSinglePass=true;materiais.push(pas);
  const exposicao=new T.MeshBasicMaterial({name:'Exposição do rotor',transparent:true,vertexColors:true,
   opacity:0,side:T.DoubleSide,depthWrite:false,forceSinglePass:true});
  // A corda diminui para as pontas e a pá torce. Na ponta em +X, o rotor de
  // giro positivo se desloca em −Z. O bordo de ataque fica acima do de fuga.
  function perfilPa(p,sentido,indice){
   for(const s of lados){
    const secoes=[[15,11,0,4.2],[48,16,0,5],[99,24,1,4.7],[162,23,0,4],
     [215,19,3,3],[238,18,8,2.6],[247,17,10,2.4],[253,16,12,2.3],
     [260,16,15,2.2],[280,13,22,2],[290,10,27,1.7],[294,7,28,1.4],[raioDisco,1,28,.45]];
    const f=([r,w,def,esp],a)=>{
     const h=sin(a)*w,z=def+h,y=cos(a)*esp-h*(.43-.32*r/raioDisco)+r*.009;
     return [s*sqrt(r*r-z*z),y,s*sentido*z]
    };
    for(const [de,ate,c] of [[0,5,carvao],[5,6,branco],[6,7,escuro],[7,8,branco],[8,12,laranja]]){
     superficie(p,c,pas,secoes.slice(de,ate+1),10,f,sentido<0)
    }
   }
   // Rastro óptico com perfil de opacidade por raio. A faixa colorida segue
   // a mesma trajetória que as pontas das pás, nos sentidos opostos de giro.
   const g=new T.BufferGeometry(),a=[],cores=[],ids=[],n=80;
   const raios=[[29,.06,escuro],[56,.33,escuro],[117,.22,carvao],[209,.13,grafite],[235,.11,carvao],
    [242,.22,branco],[248,.11,grafite],[253,.19,branco],[260,.18,laranja],[287,.28,laranja],[294,.17,laranja],[295,0,laranja]];
   for(const [j,[r,op,c]] of raios.entries()){
    cor.set(c);
    for(let k=0;k<n;k++){
     const ang=k*duas/n,cauda=((ang+.1*r/raioDisco)%PI)/PI;
     const f=.62+.82*(1-cauda)**2+.05*cos(ang*6);
     a.push(r*cos(ang),2,sentido*r*sin(ang));cores.push(cor.r,cor.g,cor.b,op*f);
     if(j){const u=(j-1)*n+k,t=(j-1)*n+(k+1)%n;ids.push(u,t,u+n,t,t+n,u+n)}
    }
   }
   g.setAttribute('position',new T.Float32BufferAttribute(a,3));g.setAttribute('color',new T.Float32BufferAttribute(cores,4));
   g.setIndex(ids);g.computeVertexNormals();g.computeBoundingSphere();
   const o=new T.Mesh(g,exposicao);o.name='Rastro '+indice;o.renderOrder=5;p.add(o);
   return o
  }
  function braco(s,f,indice){
   const x=s*dx,z=f*dz,sentido=f*s;
   const a=v(s*111,4,f*98),b=v(x,39,z);
   const d=b.clone().sub(a),len=d.length(),q=alinhar(eixoZ,d.normalize());
   function ponto(u,lat=0,h=0){
    return v(lat,h,len*u).applyQuaternion(q).add(a)
   }
   function carenagem(c,m,secoes){
    superficie(corpo,c,m,secoes,16,([u,w,h,e=0],ang)=>
     ponto(u,w*sign(cos(ang))*pow(abs(cos(ang)),.63),h*sign(sin(ang))*pow(abs(sin(ang)),.63)+e).toArray())
   }
   carenagem(carvao,carbono,[[0,49,35],[.15,47,33],[.29,38,29],[.69,28,24],[.93,37,25],[1,47,30]]);
   carenagem(branco,fixo,[[.08,51,29,9],[.19,50,30,8],[.26,47,27,9],[.36,36,22,9],[.4,35,17,10]]);
   carenagem(laranja,fixo,[[.4,36,19,9],[.48,35,20,8]]);
   carenagem(gelo,fixo,[[.49,34,18,8],[.51,33,18,8]]);
   carenagem(prata,metal,[[.73,32,26],[.78,34,27]]);
   carenagem(laranja,fixo,[[.79,36,29],[.825,37,30]]);
   carenagem(branco,fixo,[[.83,36,29],[.91,46,30],[.99,51,29]]);
   for(const lado of lados){
    const pts=[[.21,28,-11],[.36,27,-23],[.54,21,-28],[.77,24,-22],[.9,30,-13]];
    cabo(lado===1?laranja:aco,4,pts.map(([u,lat,y])=>ponto(u,lado*lat,y).toArray()))
   }
   tirante(ponto(.06),ponto(.29),39,grafite,carbono,corpo,12);
   tirante(ponto(.52,0,27),ponto(.71,0,25),4,ciano,marca);
   // Par de cabos do barramento e presilhas do braço. O comprimento e a
   // orientação vêm do próprio suporte, inclusive nos braços espelhados.
   for(const l of lados){
    const curva=[[.328,25,18],[.455,28,21],[.641,26,18],[.777,27,15],[.862,26,12]];
    cabo(l>0?laranja:borracha,2.8,curva.map(([u,w,h])=>ponto(u,w*l,h).toArray()));
    for(const t of [.49,.736]){
     tirante(ponto(t,l*17,24),ponto(t,l*34,12),4.4,grafite,metal,corpo,6);
     const b=ponto(t,l*19,24);cil(prata,b.x,b.y,b.z,3.3,4,eixoY,metal,corpo,6)
    }
    const p=ponto(.243,l*23,33);
    cil(grafite,p.x,p.y,p.z,5,4,eixoY,metal,corpo,8);
    cil(prata,p.x,p.y+2,p.z,3.4,4,eixoY,metal,corpo,6)
   }
   const n=24;
   cil(escuro,x,29,z,54,58,eixoY,carbono,corpo,n,.96);
   cil(branco,x,42,z,54,36,eixoY,fixo,corpo,n,.96);
   cil(laranja,x,57,z,54,14,eixoY,fixo,corpo,n);
   cil(aco,x,69,z,49,11,eixoY,metal,corpo,n);
   cil(cobre,x,93,z,41,44,eixoY,metal,corpo,n);
   for(let j=0;j<14;j++){
    const u=j*duas/14;
    nervura(u)
   }
   function nervura(u){
    caixa(carvao,x+cos(u)*42,93,z+sin(u)*42,12,42,12,0,carbono,corpo,new T.Quaternion().setFromAxisAngle(eixoY,-u))
   }
   cil(grafite,x,116,z,47,11,eixoY,metal,corpo,n,.84);
   cil(escuro,x,123,z,36,8,eixoY,carbono,corpo,n,.83);
   cil(laranja,x,129,z,30,7,eixoY,fixo,corpo,n,.93);
   cil(prata,x,139,z,16,14,eixoY,metal,corpo,n);
   cil(carvao,x,152,z,29,23,eixoY,carbono,corpo,n);
   cil(branco,x,168,z,26,10,eixoY,fixo,corpo,n,.73);
   cil(grafite,x,174.5,z,10,5,eixoY,metal,corpo,6);
   // Fios das bobinas, anéis de retenção e parafusos dos mancais.
   for(let j=0;j<5;j++)cil(j%2?0xb96125:0xfb974c,x,80+j*6.3,z,41.8,3.9,eixoY,metal,corpo,16);
   for(let j=0;j<6;j++){
    const a=duas*j/6;
    cil(prata,x+cos(a)*39,119.5,z+sin(a)*39,3.5,5.5,eixoY,metal,corpo,6);
    cil(escuro,x+cos(a)*18,172,z+sin(a)*18,2.5,3.4,eixoY,carbono,corpo,6)
   }
   cil(gelo,x,177.5,z,5,1,eixoY,metal,corpo,6);
   cil(0x616d7c,x,27,z,55.2,5,eixoY,metal,corpo,n);
   const led=s<0?0xff243d:0x25ff93;
   cil(led,x,13,z,55,17,eixoY,marca,corpo,n);
   cil(escuro,x,-2,z,44,13,eixoY,carbono,corpo,n,1.16);
   cil(gelo,x,-10,z,30,6,eixoY,strobo,corpo,n);
   const luz=new T.Sprite(new T.SpriteMaterial({color:led,map:halo,depthWrite:false,transparent:true,blending:T.AdditiveBlending}));
   luz.name='Halo '+indice;luz.position.set(x,12,z);luz.scale.setScalar(238);luz.renderOrder=6;
   luz.raycast=()=>{}; // O halo óptico não é uma superfície de contato.
   corpo.add(luz);brilhos.push(luz);
   const p=grupo(corpo,'Rotor '+indice,x,152,z);
   const rastro=perfilPa(p,sentido,indice);
   rotores.push({p,rastro,sentido,angulo:[.27,1.18,.92,-.29][indice],velocidade:1+indice*.002})
  }
  // Máscara suave local. Não depende do DOM, do canvas da cidade ou de sua semente.
  const bytes=new Uint8Array(64*64*4);
  for(let i=0;i<64*64;i++){
   const x=(i%64-31.5)/31.5,y=(Math.floor(i/64)-31.5)/31.5;
   bytes.set([255,255,255,Math.round(255*max(0,1-x*x-y*y)**3)],i*4)
  }
  const halo=new T.DataTexture(bytes,64,64);halo.magFilter=halo.minFilter=T.LinearFilter;halo.needsUpdate=true;
  fuselagem();cameraIR();trem();
  for(const f of lados)for(const s of lados)braco(s,f,rotores.length);
  fundir();
  if(typeof aeromar56!=='undefined')aeromar56.acabamento(raiz,.001,.42,'gaviao',{corpo,movel});
  for(const rotor of rotores){
   rotor.pa=rotor.p.children.find(o=>o.material===pas);
   rotor.pa.castShadow=rotor.pa.receiveShadow=false;rotor.pa.renderOrder=4
  }
  let ultimo=null,fase=0,giroAnterior=0;
  function atualizar(t,estado={}){
   const {potencia=0,noite=false,scan=false,pitch=0}=estado;
   const giro=limitar(potencia),dt=ultimo===null?0:max(0,t-ultimo);
   // Integra a velocidade angular. Mudar o acelerador não salta de fase.
   fase+=dt*duas*26.35*(giro+giroAnterior)*.5;
   giroAnterior=giro;ultimo=t;
   const f=limitar((giro-.12)/.45);
   exposicao.opacity=f*f*(3-2*f);pas.opacity=1-exposicao.opacity;
   for(const r of rotores){
    r.p.rotation.y=(r.angulo+r.sentido*fase*r.velocidade)%duas;
    r.rastro.visible=exposicao.opacity>.001;
    r.pa.visible=pas.opacity>.001
   }
   movel.rotation.x=-limitar(pitch)*PI/2;
   const brilho=noite?.46:.07;
   for(const m of materiais){
    m.envMap=noite?escuroCeu:dia;
    m.emissive.setRGB(brilho*.78,brilho*.88,brilho)
   }
   for(const o of brilhos)o.material.opacity=noite?.72:.3;
   estadoLed.color.setHex(scan?0xffb528:0x39fcef);
   estadoLed.color.multiplyScalar(scan?.75+.24*sin(t*8):1);
   strobo.color.setScalar(giro&&((t%1.38)<.07||abs(t%1.38-.2)<.03)?1:.2);
  }
  atualizar(0);ultimo=null;
  return {raiz,atualizar}
 }
 return {criar}
})();
