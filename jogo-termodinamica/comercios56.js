'use strict';
// Corredores comerciais da Orla. Cada lote usa o centro da quadra como
// origem local. A rua está em +Z. Todas as dimensões estão em metros.
const comercios56=(()=>{
 const {cos,sin,abs,min,max,round,sqrt}=Math,lados=[-1,1];
 const CAL=0,CONCRETO=1,TELHA=2,TABUA=3,TIJOLO=4,PISO=5,PASTILHA=6,GRAMA=7,
  AZULEJO=8,LADRILHO=9,LINHO=10,FREIJO=11,GRANITO=12,ACO=13,PEDRA=14,COURO=15;
 const tinta=0x202c34,branco=0xfffefa,alu=0xaebdc5,cromo=0xf6fffe,borracha=0x222229,
  lampada=0xfff4cd,mostarda=0xffba33,gelo=0xcfe4eb,carvalho=0xffe6b2;
 const serie=(n,f)=>Array.from({length:n+1},(_,i)=>f(i/n));
 const tons=new Map(),lotes=[];
 function cor(c){
  if(!tons.has(c))tons.set(c,new T.Color(c));
  return tons.get(c)
 }
 let solido,letreiro,janela,sombra;
 function materiais(){
  solido=materiais56.padrao({side:T.DoubleSide,roughness:.92});
  const original=solido.onBeforeCompile;
  solido.onBeforeCompile=s=>{
   original(s);s.uniforms.noiteLoja=night;
   s.vertexShader='attribute float luz56; varying float brilhoLoja;\n'+s.vertexShader.replace(
    '#include <project_vertex>','#include <project_vertex>\n brilhoLoja=luz56;'
   );
   // Emissão baixa nas superfícies sob as luminárias, alta nos difusores.
   // A luz independe do sol. Não há PointLight por bomba ou estante.
   s.fragmentShader='uniform float noiteLoja; varying float brilhoLoja;\n'+s.fragmentShader.replace(
    '#include <emissivemap_fragment>',
    '#include <emissivemap_fragment>\n totalEmissiveRadiance+=diffuseColor.rgb*vec3(1.,.89,.75)*brilhoLoja*(.185+.94*noiteLoja);'
   )
  };
  solido.customProgramCacheKey=()=> 'materiais-orla56-comercio';
  solido.name='Comércio · revestimentos e iluminação';
  letreiro=flat(0xf8f7f4,{map:atlas(),side:T.FrontSide});
  letreiro.name='Comércio · letreiros';
  janela=paint(0x649aab,{envMap,combine:T.MixOperation,reflectivity:.61,shininess:110,
   opacity:.239,transparent:true,depthWrite:false,side:T.DoubleSide});
  janela.forceSinglePass=true;
  janela.onBeforeCompile=s=>{
   s.fragmentShader=s.fragmentShader.replace('#include <opaque_fragment>',
    'diffuseColor.a+=.41*pow(1.-abs(dot(normal,normalize(vViewPosition))),3.);\n#include <opaque_fragment>')
  };
  janela.name='Comércio · vitrines';
  sombra=flat(0xffffff,{map:gaussian,vertexColors:true,transparent:true,depthWrite:false});
  sombra.name='Comércio · contato e luz no chão';
  sombra.onBeforeCompile=s=>{
   s.uniforms.noiteLoja=night;
   s.fragmentShader='uniform float noiteLoja;\n'+s.fragmentShader.replace(
    '#include <opaque_fragment>',
    'diffuseColor.a*= diffuseColor.r>.38 ? .024+.19*noiteLoja : .64;\n#include <opaque_fragment>'
   )
  }
 }
 // As superfícies coplanares compartilham índices. UV medido em metros
 // evita alongar o tijolo nos galpões e a madeira nos balcões.
 class Lote{
  constructor(){this.p=[];this.t=[];this.c=[];this.a=[];this.e=[];this.i=[];this.luz=0}
  ponto(p,c,m,u,v,l){
   const rgb=cor(c),s=1-.215*max(0,min(1,1-p[1]/.62));
   this.p.push(...p);this.c.push(rgb.r*s,rgb.g*s,rgb.b*s);
   this.t.push(u,v);this.a.push(m);this.e.push(l)
  }
  face(c,m,a,b,d,e,l=this.luz,uv){
   const n=this.p.length/3,r=materiais56.metros[m];
   if(!uv){
    const dist=(p,q)=>Math.hypot(p[0]-q[0],p[1]-q[1],p[2]-q[2])/r;
    uv=[0,0,dist(a,b),dist(a,e)]
   }
   const [u,v,w,h]=uv;
   this.ponto(a,c,m,u,v,l);this.ponto(b,c,m,w,v,l);
   this.ponto(d,c,m,w,h,l);this.ponto(e,c,m,u,h,l);
   this.i.push(n,n+1,n+2,n,n+2,n+3)
  }
  // A face superior de pisos tem normal +Y, fachadas têm normal +Z.
  piso(c,m,x,y,z,w,d,l=this.luz,uv){
   const a=x-w/2,b=x+w/2,p=z+d/2,q=z-d/2;
   this.face(c,m,[a,y,p],[b,y,p],[b,y,q],[a,y,q],l,uv)
  }
  frente(c,m,x,y,z,w,h,ang=0,l=this.luz,uv){
   const a=w*cos(ang)/2,b=w*sin(ang)/2,p=y-h/2,q=y+h/2;
   this.face(c,m,[x-a,p,z+b],[x+a,p,z-b],[x+a,q,z-b],[x-a,q,z+b],l,uv)
  }
  caixa(c,m,x,y,z,w,h,d,rx=0,ry=0,rz=0,l=this.luz){
   const q=[],v=V(),r=rx||ry||rz?new T.Euler(rx,ry,rz):null;
   for(let i=0;i<8;i++){
    v.set((i&1?.5:-.5)*w,(i&2?.5:-.5)*h,(i&4?.5:-.5)*d);
    if(r)v.applyEuler(r);
    q.push([x+v.x,y+v.y,z+v.z])
   }
   for(const [a,b,k,j] of [[1,0,2,3],[4,5,7,6],[5,1,3,7],[0,4,6,2],[6,7,3,2],[0,1,5,4]]){
    this.face(c,m,q[a],q[b],q[k],q[j],l)
   }
  }
  quinas(c,m,x,y,z,w,h,d,r,l=this.luz){
   const a=w/2,b=d/2,baixo=y-h/2,alto=y+h/2,volta=[];
   for(let i=0;i<4;i++){
    const xx=x+(i===0||i===3?a-r:r-a),zz=z+(i<2?b-r:r-b);
    for(let j=0;j<=2;j++){
     const t=PI*(i+j/2)/2;
     volta.push([xx+r*cos(t),zz+r*sin(t)])
    }
   }
   const n=volta.length;
   for(let i=0;i<n;i++){
    const [ax,az]=volta[i],[bx,bz]=volta[(i+1)%n];
    this.face(c,m,[bx,baixo,bz],[ax,baixo,az],[ax,alto,az],[bx,alto,bz],l)
   }
   for(const k of [baixo,alto]){
    const a=this.p.length/3;
    for(const [xx,zz] of volta)this.ponto([xx,k,zz],c,m,(xx-x)/materiais56.metros[m],(zz-z)/materiais56.metros[m],l);
    for(let i=1;i<n-1;i++)if(k===alto)this.i.push(a,a+i+1,a+i);else this.i.push(a,a+i,a+i+1)
   }
  }
  pele(c,m,n,k,w,h,fn,inverter=false,l=this.luz){
   const base=this.p.length/3,r=materiais56.metros[m];
   for(let i=0;i<=n;i++)for(let j=0;j<=k;j++){
    this.ponto(fn(i/n,j/k),c,m,w*i/(n*r),h*j/(k*r),l);
    if(i&&j){
     const a=base+(i-1)*(k+1)+j-1,b=a+k+1;
     if(inverter)this.i.push(a,a+1,b+1,a,b+1,b);
     else this.i.push(a,b,b+1,a,b+1,a+1)
    }
   }
  }
  // Perfil de revolução em Y, ou Z para calotas, aros e carretéis.
  torno(c,m,x,y,z,perfil,n=12,eixoZ=false,l=this.luz){
   const raio=max(...perfil.map(p=>p[1])),h=abs(perfil[0][0]-perfil[perfil.length-1][0]);
   this.pele(c,m,n,perfil.length-1,TAU*raio,h||raio,(u,v)=>{
    const [k,r]=perfil[round(v*(perfil.length-1))];
    const a=cos(TAU*u)*r,b=sin(TAU*u)*r;
    return eixoZ?[x+a,y-b,z+k]:[x+a,y+k,z+b]
   },true,l)
  }
  cilindro(c,m,x,y,z,r,h,n=12,eixoZ=false,l=this.luz){
   this.torno(c,m,x,y,z,[[-h/2,0],[-h/2,r],[h/2,r],[h/2,0]],n,eixoZ,l)
  }
  oval(c,m,x,y,z,w,h,d,rx=0,rz=0,n=8,k=4){
   const rot=rx||rz?new T.Euler(rx,0,rz):null,v=V();
   this.pele(c,m,n,k,w*TAU,h*PI,(a,b)=>{
    const t=(b-.5)*PI;
    v.set(w*cos(TAU*a)*cos(t),h*sin(t),d*sin(TAU*a)*cos(t));
    if(rot)v.applyEuler(rot);
    return [x+v.x,y+v.y,z+v.z]
   },true)
  }
  tubo(c,m,p,r,n=6){
   const s=p.map(a=>V(...a)),u=V(),v=V(),d=V();
   this.pele(c,m,s.length-1,n,s[0].distanceTo(s[s.length-1])||r*TAU,r*TAU,(a,b)=>{
    const i=round(a*(s.length-1)),o=s[i];
    if(!b){
     d.subVectors(s[min(s.length-1,i+1)],s[max(0,i-1)]).normalize();
     if(!i)u.copy(abs(d.y)<.93?V(0,1,0):V(1,0,0));
     v.crossVectors(d,u).normalize();u.crossVectors(v,d).normalize()
    }
    const j=r*cos(TAU*b),k=r*sin(TAU*b);
    return [o.x+j*u.x+k*v.x,o.y+j*u.y+k*v.y,o.z+j*u.z+k*v.z]
   },true)
  }
  montar(g,mat,nome,cast=false){
   if(!this.p.length)return;
   const ge=new T.BufferGeometry();
   const attr=(nome,val,n)=>ge.setAttribute(nome,new T.Float32BufferAttribute(val,n));
   attr('position',this.p,3);attr('uv',this.t,2);ge.setIndex(this.i);
   // Posição e UV continuam em precisão simples. Os índices de 16
   // acabamentos, cores lineares e normais unitárias ocupam menos memória.
   if(mat===solido){
    ge.setAttribute('indice56',new T.Uint8BufferAttribute(this.a,1));
    attr('luz56',this.e,1)
   }
   if(mat===solido||mat===sombra){
    const rgb=new Uint16Array(this.c.length);
    for(let i=0;i<rgb.length;i++)rgb[i]=round(this.c[i]*65535);
    ge.setAttribute('color',new T.BufferAttribute(rgb,3,true))
   }
   if(mat===solido||mat===janela){
    ge.computeVertexNormals();
    const a=ge.attributes.normal.array,n=new Int16Array(a.length);
    for(let i=0;i<n.length;i++)n[i]=round(a[i]*32767);
    ge.setAttribute('normal',new T.BufferAttribute(n,3,true))
   }
   ge.computeBoundingSphere();
   const o=mesh(ge,mat,0,0,0,g,cast);o.name=nome;
   o.receiveShadow=mat===solido;return o
  }
 }
 // Identidades locais desenhadas em um atlas. Os preços não fazem parte
 // da simulação. Os mostradores das bombas começam zerados.
 const marcas=[
  ['Brisa','COMBUSTÍVEIS',0x0b3549,0x09dfbf,0xffffff,0],
  ['Sertão','AUTO POSTO',0x263147,0xf7b22c,0xfff5d8,1],
  ['Roda Viva','CENTRO AUTOMOTIVO',0x26333e,0xff6248,0xf8f8ef,2],
  ['Carnaúba','PNEUS • SUSPENSÃO',0x13457c,0xffcc42,0xfff7d1,3],
  ['Pão de Sol','PANIFICAÇÃO',0x7e3427,0xffc365,0xfff4d9,4],
  ['Cajuí','SUCOS & AÇAÍ',0x143e38,0xff9761,0xfff4ca,5],
  ['Maré Alta','LIVRARIA',0x143047,0x97e0db,0xfff6d7,6],
  ['Aquarela','PAPELARIA',0x442349,0xfb8ca3,0xfff4b7,7],
  ['Baturité','MERCADO',0x194d38,0xfadd67,0xffffff,8],
  ['Alfazema','FLORES & PLANTAS',0x563753,0xffaec1,0xfff7e2,9],
  ['Pedal Livre','BICICLETAS',0x132f35,0xaffb4c,0xffffff,10],
  ['Vento Sul','PRANCHAS & SURFE',0x20587b,0xffb23e,0xfff5dc,11],
  ['Brisa Café','CONVENIÊNCIA',0x174845,0xfda373,0xfff6ed,12],
  ['Umbu','CONVENIÊNCIA',0x723326,0xfcc063,0xfff2d7,13]
 ].map(([nome,linha,base,acento,cor,id])=>({nome,linha,base,acento,cor,id}));
 const enderecos=new Map();
 const css=n=>'#'+n.toString(16).padStart(6,'0');
 function atlas(){
  return texture(2048,2048,c=>{
   const ret=(cor,x,y,w,h)=>{c.fillStyle=css(cor);c.fillRect(x,y,w,h)};
   const oval=(co,x,y,w,h,r=0)=>{
    c.fillStyle=css(co);c.beginPath();c.ellipse(x,y,w,h,r,0,TAU);c.fill()
   };
   const texto=(co,t,x,y,tam,w,fonte='900 1px Arial',alinha='center')=>{
    c.font=fonte.replace('1px',tam+'px');c.fillStyle=css(co);
    c.textAlign=alinha;c.textBaseline='middle';c.fillText(t,x,y,w)
   };
   const risco=(co,p,l=6)=>{
    c.beginPath();p.forEach(([x,y],i)=>i?c.lineTo(x,y):c.moveTo(x,y));
    c.strokeStyle=css(co);c.lineWidth=l;c.lineCap='round';c.lineJoin='round';c.stroke()
   };
   function celula(id,bg,fn){
    const n=enderecos.size,x=n%4*512,y=Math.floor(n/4)*128;
    if(n>=64)throw Error('Atlas comercial excedido');
    enderecos.set(id,[(x+3)/2048,1-(y+125)/2048,(x+509)/2048,1-(y+3)/2048]);
    c.save();c.translate(x,y);ret(bg,0,0,512,128);
    c.beginPath();c.rect(2,2,508,124);c.clip();fn();c.restore()
   }
   for(const {nome,linha,base:b,acento:a,cor:f,id} of marcas){
    celula(id,b,()=>{
     c.save();c.translate(70,64);
     if(id===0||id===11){
      oval(a,6,-17,25,25);
      for(let k=0;k<3;k++){
       c.beginPath();c.moveTo(-49,2+15*k);
       c.bezierCurveTo(-8,-27+15*k,8,29+15*k,49,-7+15*k);
       c.strokeStyle=css(k===0?b:k===2?a:f);c.lineWidth=8;c.stroke()
      }
     }else if(id===1||id===4){
      for(let k=0;k<13;k++){
       risco(a,[[28,0],[42,0]],6);c.rotate(TAU/13)
      }
      oval(a,0,0,22,22);
      if(id===4){
       oval(b,0,13,45,26,-.37);oval(f,0,13,41,21,-.37);
       for(const t of [-17,0,17])oval(b,t,7-.34*t,3,11,.32)
      }
     }else if(id===2||id===3||id===10){
      oval(a,0,0,45,45);oval(b,0,0,36,36);
      for(let k=0;k<6;k++){
       risco(f,[[0,0],[25,-11],[34,-11]],5);c.rotate(TAU/6)
      }
      oval(a,0,0,10,10);oval(b,0,0,4,4)
     }else if(id===6){
      for(const s of lados){
       risco(a,[[0,-20],[s*15,-27],[s*41,-29],[s*41,23],[s*15,25],[0,32]],5);
       for(const j of [-13,-2,9])risco(f,[[s*12,j+3],[s*28,j]],3)
      }
      risco(a,[[0,-20],[0,32]],4)
     }else if(id===7||id===9){
      for(let k=0;k<8;k++){
       oval(id===9?a:[a,0x60c5cd,f,0xf48044][k%4],0,-28,10,16);c.rotate(TAU/8)
      }
      oval(f,0,0,8,8)
     }else if(id===12){
      ret(a,-34,-6,57,22);oval(a,-5,14,29,16);
      oval(f,29,6,15,16);oval(b,29,6,8,10);ret(a,-43,35,82,5);
      for(const k of [-18,-3,12])risco(f,[[k,-17],[k-4,-26],[k+2,-36],[k,-43]],4)
     }else{
      oval(a,0,6,31,35,.47);oval(f,13,-33,21,9,-.45);
      risco(f,[[-14,-3],[-19,6],[-16,15]],4);
      if(id===5)oval(f,-7,39,13,7,-.62)
     }
     c.restore();
     ret(a,133,19,3,90);
     const serifa=[4,6,9,12].includes(id);
     texto(f,nome,318,52,74,328,serifa?'bold 1px Georgia':'italic 900 1px Arial');
     texto(a,linha.split('').join(' '),318,100,20,327)
    })
   }
   for(const [id,txt,bg,fg] of [
    ['caixa','CAIXA',tinta,branco],['aberto','ABERTO',0x144c42,0xc2ff9a],
    ['ar','CALIBRADOR',0x163e58,branco],['oleo','TROCA DE ÓLEO',0x273847,mostarda],
    ['recepcao','RECEPÇÃO',0x162633,branco],['pneus','PNEUS',tinta,branco],
    ['diesel','DIESEL',0x1e4772,branco],['gasolina','GASOLINA',0xb34626,branco],
    ['etanol','ETANOL',0x186846,branco],['cafe','CAFÉ • LANCHES',0x512e25,0xffe5ad],
    ['geladas','BEBIDAS GELADAS',0x194360,branco],['forno','PÃES DO DIA',0x7e3427,0xffecc8],
    ['sucos','FRUTAS • SUCOS',0x194236,0xfde495],['livros','LEITURAS',0x173349,0xffe2b8],
    ['papeis','CADERNOS',0x442349,0xffefc3],['horta','HORTIFRUTI',0x194d38,0xfff1ae],
    ['flores','ARRANJOS',0x563753,0xffecde],['bike','CICLO OFICINA',tinta,0xd8fc84],
    ['surf','LONGBOARDS',0x20587b,0xffdf87],['rodas','ALINHAMENTO',tinta,branco],
    ['servico','SERVIÇOS',0x1c3346,branco],['bar','CAFÉ',0x51342f,0xffd99f]
   ])celula(id,bg,()=>texto(fg,txt,256,69,81,448));
   celula('painel',0x10232b,()=>{
    ret(0xc4e2cf,18,15,476,98);texto(0x1e3b3d,'000,00 L',263,67,97,448,'bold 1px Consolas')
   });
   celula('pressao',0x10232b,()=>{
    ret(0xb3edc9,17,13,478,102);texto(0x163132,'— —  PSI',254,67,95,427,'bold 1px Consolas')
   });
   celula('paes',0x83412a,()=>{
    for(const s of lados)risco(0xf6ca83,[[15,64+53*s],[497,64+53*s]],3);
    texto(0xffebc8,'Forno da casa',256,68,72,446,'italic bold 1px Georgia')
   });
   celula('limpeza',0x194147,()=>texto(branco,'LIMPA-VIDROS',256,68,69,452));
   celula('capacetes',0x182b39,()=>{
    texto(0xbcea56,'CAPACETES',259,66,75,436,'italic 900 1px Arial')
   });
   celula('tela',0x0d2135,()=>{
    ret(0x42647b,15,18,303,10);ret(0x55c9c2,15,37,177,7);
    for(let k=0;k<4;k++){
     ret(0x4e6b7d,15,56+13*k,263-k*12,5);ret(0x88abae,328,56+13*k,47,5)
    }
    for(let i=0;i<12;i++)ret(i%2?0x196489:0x4aab96,393+i%3*31,16+Math.floor(i/3)*25,26,19)
   });
   celula('graos',0x542e22,()=>{
    texto(0xffdf9a,'CAFÉ  •  AÇAÍ',254,66,77,449,'italic bold 1px Georgia')
   });
   for(let i=1;i<=4;i++)celula('box'+i,tinta,()=>texto(branco,'BOX  0'+i,255,68,93,465));
   // Cartazes de vitrine e cardápios. Uma proporção vertical gravada em
   // cada faixa aproveita o mesmo desenho dos letreiros no renderizador.
   const artigos=[
    [],[],['OFICINA','Alinhamento','Troca de óleo','Revisão'],
    ['PNEUS','Calibragem','Suspensão','Balanceamento'],
    ['CAFÉ DA MANHÃ','Café coado','Pão na chapa','Cuscuz'],
    ['SUCOS','Caju • Limão','Acerola • Manga','Açaí com frutas'],
    ['LIVROS','Arte • Poesia','Contos','Literatura'],
    ['ARTE','Aquarelas','Pincéis','Cadernos'],
    ['DA FEIRA','Verduras','Frutas','Legumes'],
    ['FLORES','Buquês','Arranjos','Mudas'],
    ['PEDAL','Peças','Acessórios','Revisão'],
    ['SURFE','Pranchas','Quilhas','Capas'],
    ['BRISA CAFÉ','Café com leite','Tapioca','Bolo de milho'],
    ['UMBU','Café expresso','Açaí na tigela','Sanduíches']
   ];
   for(const {id,acento:a,base:b,cor:f} of marcas.slice(2)){
    const [titulo,...itens]=artigos[id];
    celula('cartaz'+id,b,()=>{
     c.scale(4,1);ret(a,5,4,118,2);ret(a,5,122,118,2);
     texto(f,titulo,64,20,17,108);
     if([2,3,10].includes(id)){
      oval(f,64,49,23,19);oval(b,64,49,18,15);
      for(let i=0;i<7;i++){
       const t=TAU*i/7;
       risco(a,[[64,49],[64+18*cos(t),49+15*sin(t)]],2)
      }
     }else if([4,12,13].includes(id)){
      oval(a,64,65,29,2);oval(f,85,51,10,8);oval(b,85,51,6,5);
      oval(f,60,51,20,12);ret(f,40,43,40,10);
      for(let i=-1;i<=1;i++)risco(a,[[61+9*i,39],[59+9*i,35],[61+9*i,31]],2)
     }else if([5,8,9].includes(id)){
      for(let i=0;i<6;i++)oval(a,64+15*cos(i*PI/3),49+11*sin(i*PI/3),9,6,i*PI/3);
      oval(f,64,49,8,7)
     }else if([6,7].includes(id)){
      for(const u of lados){
       risco(a,[[64,39],[64+26*u,33],[64+26*u,58],[64,64],[64,39]],3);
       for(let j=0;j<4;j++)risco(f,[[64+6*u,42+j*5],[64+20*u,39+j*5]],1)
      }
     }else{
      oval(a,64,46,16,13);
      for(let i=0;i<2;i++)risco(f,serie(18,v=>[24+80*v,56+7*i+3*sin(v*TAU*2)]),3)
     }
     for(const [j,t] of itens.entries())texto(j===0?a:f,t,64,79+j*16,12,107,'bold 1px Georgia')
    })
   }
   celula('painelOficina',0x142333,()=>{
    texto(branco,'SERVIÇOS',93,67,28,150);
    for(const [k,txt] of ['REVISÃO','PNEUS','ÓLEO'].entries()){
     ret(0x2d4250,184+102*k,18,95,91);
     oval([0x77e89f,0xffbf53,0x9acdea][k],231+102*k,48,16,16);
     texto(branco,txt,231+102*k,87,17,85)
    }
   });
   // Gravuras costeiras para as paredes laterais. A cor do céu acompanha
   // o tipo de loja, do primeiro sol sobre a ponte até a jangada à noite.
   const gravuras=[
    [0xf7c18e,0xfaf3b4,0xd87752,0x1e6d71,0x17484b],
    [0xdce5d7,0xf0a53d,0x7eb9b3,0x337f85,0x173d5e],
    [0xefa795,0xfbeaba,0xc06068,0x545e85,0x293852],
    [0x1c4870,0xffdfa4,0x387e96,0x1d5269,0x102a41]
   ];
   for(const [j,[ceu,sol,areia,agua,sombra]] of gravuras.entries())celula('mar'+j,ceu,()=>{
    const pol=(c0,pts)=>{
     c.fillStyle=css(c0);c.beginPath();pts.forEach(([x,y],i)=>i?c.lineTo(x,y):c.moveTo(x,y));c.closePath();c.fill()
    };
    oval(sol,93+91*j,35+8*cos(j),44,26);
    if(j===3)for(let i=0;i<24;i++)oval(0xfff1ca,(i*91)%509,10+(i*211)%52,1.03,.56);
    pol(areia,[[0,81],[0,68],[80,57],[152,61],[217,49],[252,52],[274,69],[359,74],[510,64],[512,124],[0,124]]);
    ret(agua,0,74,512,54);
    for(let i=0;i<51;i++)ret(i%3?areia:sol,(i*67)%512,76+(i*17)%49,14+i%21,.84);
    if(j%2===0){
     for(let i=0;i<11;i++)ret(sombra,14+i*29,67,6,24);
     ret(sombra,0,63,314,6);
     for(let i=0;i<3;i++){
      ret(sombra,39+i*115,44,4,23);oval(sol,41+i*115,42,6,3)
     }
    }else{
     pol(sombra,[[203,94],[335,94],[315,102],[224,102]]);
     risco(sombra,[[252,94],[231,15]],3);
     pol(0xfff6d7,[[252,88],[235,18],[319,88]]);
     pol(areia,[[244,88],[232,25],[185,88]])
    }
    if(j!==1){
     const x=j===2?62:423;
     risco(sombra,[[x+33,132],[x+12,85],[x+3,56],[x,33]],8);
     for(const s of lados)for(let k=0;k<4;k++)
      pol(sombra,[[x,34],[x+s*(28+18*k),13+7*k],[x+s*(41+27*k),13+16*k],[x+s*(30+15*k),21+8*k]])
    }
    pol(sombra,[[0,129],[0,119],[120,112],[271,121],[423,107],[512,109],[512,129]])
   });
  })
 }
 class Quadra{
  constructor(l){
   this.cfg=l;
   this.g=group(scene,l.x,.159,l.z);this.g.name='Comércio 56 · '+l.id;
   this.g.rotation.y=l.ang;
   this.b=new Lote();this.d=new Lote();this.s=new Lote();this.j=new Lote();this.a=new Lote();
   this.perto=[];
   this.dados={nome:'',obstaculos:[],tetos:[],visita:{x:0,z:13,yaw:0}};
   const {w,d}=l;
   this.b.piso(0xaaaeb0,CONCRETO,0,.006,0,w,d);
   // Junta perimetral e sarjeta a nível. A soleira interna sobe só 8 mm.
   for(const s of lados){
    this.b.piso(0x989da1,CONCRETO,s*(w/2-.22),.008,0,.41,d);
    this.b.piso(0x8b9499,CONCRETO,0,.008,s*(d/2-.17),w-.84,.32)
   }
  }
  obst(x,z,w,d,h){
   this.dados.obstaculos.push({x,z,w,d,h})
  }
  teto(x,z,w,d,h){
   this.dados.tetos.push({x,z,w,d,h})
  }
  parede(c,m,x,z,w,d,h){
   this.b.caixa(c,m,x,.009+h/2,z,w,h,d);this.obst(x,z,w,d,h)
  }
  placa(id,x,y,z,w,h,ang=0){
   const uv=enderecos.get(id);
   if(!uv)throw Error('Placa sem impressão '+id);
   this.s.frente(branco,CAL,x,y,z,w,h,ang,0,uv)
  }
  cartaz(id,x,y,z,w,h,ang=0){
   this.b.caixa(0xbb9b70,FREIJO,x,y,z,w+.079,h+.079,.044,0,ang);
   this.placa('cartaz'+id,x+sin(ang)*.034,y,z+cos(ang)*.034,w,h,ang)
  }
  quadro(id,x,y,z,ang=0){
   this.b.caixa(0x926d49,FREIJO,x,y,z,2.212,1.384,.047,0,ang);
   this.b.frente(branco,CAL,x+sin(ang)*.029,y,z+cos(ang)*.029,2.146,1.313,ang,.286);
   this.placa('mar'+id,x+sin(ang)*.035,y,z+cos(ang)*.035,2.02,1.2,ang)
  }
  vidro(x,y,z,w,h,ang=0){
   this.j.frente(branco,CAL,x,y,z,w,h,ang)
  }
  // A mesma malha de quadriláteros recebe oclusão difusa e luz quente.
  contato(x,z,w,d,luz=false,y=.022){
   this.a.piso(luz?0xffd882:0x191628,CAL,x,y,z,w,d,0,[0,0,1,1])
  }
  led(x,y,z,w,d,l=3.8,c=lampada){
   this.b.caixa(c,CAL,x,y,z,w,.037,d,0,0,0,l)
  }
  estacionar(x,z,yaw,tipo,cor,h=.007){
   const g=frota56.estacionar(x,z,yaw,tipo,cor,h);
   this.g.add(g);
   const sombra=g.getObjectByName('Contato');
   if(h>.05){
    sombra.material=sombra.material.clone();sombra.material.visible=false
   }else sombra.position.y=.006;
   // Inclui retrovisores, chanfro dianteiro da picape e bagageiros.
   const a=abs(cos(yaw)),b=abs(sin(yaw));
   const d=g.userData.f56,altura=d.h+[.067,.116,.013,.251][d.tipo];
   this.obst(x,z,2.28*a+4.54*b,4.54*a+2.28*b,h+altura);
   return g
  }
  fechar(){
   const g=this.g;
   // Acrescenta ao final do mesmo buffer os detalhes pequenos. Assim,
   // aproximar-se de uma loja não cria malhas, programas ou texturas.
   const longe=this.d.i.length;
   for(const fn of this.perto)fn(this.d);
   g.userData.comercio56=this.dados;
   const base=this.b.montar(g,solido,'Edificação',true);
   const detalhe=this.d.montar(g,solido,'Mobiliário e ferragens');
   const placa=this.s.montar(g,letreiro,'Letreiros');
   const vidro=this.j.montar(g,janela,'Vitrines');
   const contato=this.a.montar(g,sombra,'Oclusão local');
   // Sombras no chão ficam atrás das vitrines translúcidas.
   if(contato)contato.renderOrder=-2;
   lotes.push({g,base,detalhe,placa,vidro,contato,longe});
   return this.dados
  }
 }
 // Um pouco de vegetação resolve a transição entre a vitrine e a calçada.
 // Os folíolos são duas faces dobradas ao longo da nervura central.
 function folhagem(b,x,y,z,h,n,seed=0,flor=false){
  const cores=[0x78b34c,0x397c52,0x409357,0x285f3a,0x94c44f];
  for(let k=0;k<n;k++){
   const a=2.39996*(k+seed),ca=cos(a),sa=sin(a),u=(k+.5)/n,
    raio=h*sqrt(u)*(.66+.08*cos(3*a)),altura=h*(1-u*.77);
   const p=(t,s)=>{
    const r=raio*t,w=h*(.08+.09*u)*sin(t*PI)*s;
    return [x+ca*r-sa*w,y+altura*t+h*(.2+.033*abs(s))*sin(t*PI),z+sa*r+ca*w]
   };
   for(const s of lados)for(let j=0;j<3;j++){
    const a=j/3,v=(j+1)/3;
    b.face(cores[(k+(s===1?1:0))%5],CAL,p(a,0),p(v,0),p(v,s),p(a,s))
   }
   if(flor&&k%4===0){
    const c=[0xff7997,0xffb351,0xd46ca1,0xffe9ae][(k/4+abs(seed))%4];
    const [xx,yy,zz]=p(.765,0),cy=yy+.121*h,r=h*.089;
    b.tubo(0x3b7938,CAL,[[x,y,z],[xx,cy,zz]],.012*h,4);
    for(let j=0;j<5;j++){
     const a=TAU*j/5;
     const pp=(t,u)=>[xx+r*(cos(a)*t-sin(a)*u),cy+.039*h*t,zz+r*(sin(a)*t+cos(a)*u)];
     b.face(c,CAL,pp(0,-.2),pp(.86,-.515),pp(1.22,0),pp(.77,.522))
    }
    b.oval(0xffd45b,CAL,xx,cy+r*.2,zz,r*.441,r*.42,r*.444,0,0,5,3)
   }
  }
 }
 function vaso(q,x,z,h=.66,flores=false,azul=false){
  const b=q.b,r=h*.58;
  b.torno(azul?0x488a96:0xd99063,AZULEJO,x,0,z,[[.01,r*.72],[h*.82,r*.932],[h*.84,r],[h,r],[h,r*.89],[h*.84,r*.892]]);
  b.cilindro(0x55392c,CONCRETO,x,h*.89,z,r*.93,.023);
  folhagem(q.d,x,h*.91,z,h*1.06,15,round(x+z),flores);
  q.obst(x,z,r*2,r*2,h*1.83);q.contato(x,z,h*2.5,h*2.5)
 }
 function banco(q,x,z,w=2.22){
  const {b,d}=q;
  for(const s of lados){
   b.caixa(tinta,ACO,x+s*w*.36,.241,z,.119,.465,.522);
   d.caixa(tinta,ACO,x+s*w*.36,.673,z-.261,.081,.632,.075,-.12);
   d.caixa(alu,ACO,x+s*w*.36,.033,z,.188,.052,.636)
  }
  for(let k=0;k<5;k++)b.caixa(carvalho,TABUA,x,.493,z-.212+.112*k,w,.067,.098);
  for(let k=0;k<3;k++)b.caixa(carvalho,TABUA,x,.679+.126*k,z-.214-.015*k,w,.106,.058,-.12);
  q.obst(x,z,w,.69,1.03);q.contato(x,z,w*1.7,1.27)
 }
 function calha(q,x,z,w){
  const {b,d}=q;
  b.piso(0x465660,ACO,x,.012,z,w,.221);
  const n=round(w/.115);
  for(let i=0;i<n;i++)d.piso(0x243037,ACO,x+w*((i+.5)/n-.5),.014,z,.037,.165)
 }
 function vaga(q,x,z,largura=3.3){
  const b=q.b;
  for(const s of lados)b.piso(0xfff7cd,CAL,x+s*(largura/2-.05),.011,z,.095,5.55);
  b.piso(branco,CAL,x,.011,z-2.722,largura-.204,.1)
 }
 function condensador(q,x,y,z,w=1.46){
  const {b,d}=q;
  b.caixa(0xe5e6db,ACO,x,y,z,w,.786,.617);
  for(const s of lados)d.caixa(alu,ACO,x+s*w*.325,y-.414,z,.083,.047,.807);
  const lado=x-.117*w;
  b.cilindro(0x42505a,ACO,lado,y,z+.323,.317,.053,16,true);
  for(let j=-4;j<=4;j++)d.caixa(0xcbd3d0,ACO,lado,y+j*.062,z+.352,.621,.015,.021);
  d.caixa(0x304452,ACO,x+w*.301,y+.201,z+.318,.312,.084,.026)
 }
 // Balcão com caixa, visor virado para o atendente, leitor e fita.
 function caixa(q,x,z,w,marca,lado=1){
  const {b,d}=q,{id,base,acento}=marca;
  const esportes=id===10||id===11,feira=id===8||id===9;
  const revestimento=esportes?ACO:feira?PASTILHA:id===4||id===5?TABUA:FREIJO;
  b.caixa(tinta,ACO,x,.145,z,w-.113,.264,.763);
  b.quinas(esportes?0x8298a7:feira?0xfffdfa:0xffe7c3,revestimento,x,.562,z,w,.834,.868,.128,.447);
  b.caixa(acento,CAL,x,.93,z+.446,w,.118,.048,0,0,0,.83);
  b.quinas(esportes?0xc2b6a2:0xf6ebdd,esportes?TABUA:GRANITO,x,1.031,z,w+.119,.103,.994,.157,.366);
  if(revestimento===FREIJO)for(let j=0;j<round((w-.323)/.149);j++)
   d.caixa(0xd1a272,FREIJO,x-w/2+.192+j*.149,.56,z+.437,.028,.62,.034);
  if(esportes)for(let j=0;j<6;j++)d.caixa(base,ACO,x,.274+.103*j,z+.442,w-.284,.022,.034);
  if(id===6||id===7){
   for(let j=0;j<4;j++){
    const a=.163*cos(2.12*j);
    d.caixa(embalagens[(id+j)%8],LINHO,x-.667,1.107+.045*j,z,.243,.044,.335,0,a);
    d.caixa(branco,CAL,x-.663,1.108+.045*j,z,.239,.031,.344,0,a)
   }
  }else if(id===9){
   d.torno(base,AZULEJO,x-.702,1.086,z,[[0,.091],[.251,.144],[.252,.119]],8);
   folhagem(d,x-.702,1.264,z,.404,12,3,true)
  }else if(id===8){
   d.caixa(alu,ACO,x-.762,1.163,z,.481,.156,.347);
   d.caixa(tinta,ACO,x-.762,1.266,z,.446,.057,.318);
   q.placa('tela',x-.762,1.163,z+.182,.36,.09)
  }
  const k=x+w*.262*lado;
  d.caixa(tinta,ACO,k,1.113,z,.381,.063,.226);
  d.caixa(tinta,ACO,k,1.237,z,.064,.253,.066);
  d.caixa(tinta,ACO,k,1.432,z,.528,.382,.054,.149);
  d.caixa(0x88b1be,ACO,k,1.426,z-.032,.49,.328,.009,.149,0,0,.64);
  d.caixa(tinta,ACO,k-.46*lado,1.165,z+.213,.182,.152,.221,.27);
  d.caixa(0x71dbc7,CAL,k-.46*lado,1.219,z+.293,.139,.061,.03,.27,0,0,1.34);
  d.caixa(0x383a3e,ACO,k+.1*lado,1.11,z-.288,.388,.047,.133);
  q.placa('caixa',x,.61,z+.473,.985,.244);q.obst(x,z,w+.119,.995,1.62);q.contato(x,z,w*1.6,1.8)
 }
 const embalagens=[0xdb5347,0x149989,0xf8bc4e,0x4a73ac,0xf1d7ae,0xec7a2e,0x895272,0x6c8a4f];
 function estante(q,x,z,w,tipo=0,h=2.025){
  const {b,d}=q,livros=tipo===1,papel=tipo===2,planta=tipo===3;
  const madeira=livros||planta,fundo=madeira?0xf4cca0:0xd3dde2;
  const m=madeira?FREIJO:ACO;
  b.caixa(fundo,m,x,h/2,z-.261,w,h,.074);
  for(const s of lados)b.caixa(fundo,m,x+s*(w/2-.041),h/2,z,.082,h,.53);
  const n=planta?3:livros?5:4;
  for(let j=0;j<=n;j++){
   const k=.19+(h-.24)*j/n;
   b.caixa(fundo,m,x,k,z,w,.055,.569);
   d.caixa(madeira?0xb47a49:0x33505e,m,x,k,z+.29,w,.038,.012);
   if(j===n)break;
   const p=round((w-.205)/(livros?.097:planta?.556:.207));
   for(let i=0;i<p;i++){
    const xx=x+(w-.187)*((i+.5)/p-.5);
    const variacao=abs(round(x*73+z*51));
    const co=embalagens[(i*31+22*j+3*tipo+variacao+Math.floor(i/3)*2)%8];
    if(planta){
     const escala=min(.99,h*.406);
     d.torno(co,AZULEJO,xx,k+.025,z,[[0,.103],[.212*escala,.15],[.212*escala,.014]],8);
     folhagem(d,xx,k+.212*escala,z,.239*escala,8,i+j,true)
    }else{
     const altura=min((h-.24)/n-.086,(livros?.29:papel?.245:.29)+.067*sin(i*17+j*1.31));
     const t=(w-.208)/p-.009;
     if(!livros&&!papel&&(j+variacao)%3===1){
      d.torno(co,CAL,xx,k+.029,z+.142,[[0,t*.486],[altura*.896,t*.486],[altura,t*.335],[altura,.002]],6);
      d.frente(0xffe1a4,CAL,xx,k+.059+altura*.416,z+.142+t*.491,t*.581,.036)
     }else{
      d.caixa(co,livros?LINHO:CAL,xx,k+.029+altura/2,z+.055,t,altura,livros?.321:.351);
      if((i+j)%3!==1)d.frente(branco,CAL,xx,k+.07+altura*(livros?.41:.23),z+(livros?.22:.235),t*.69,livros?.021:.071);
      if(i%3===1||papel)d.frente(0xffdb6a,CAL,xx,k+.015+altura*.92,z+(livros?.22:.235),t*.87,.019);
      if(papel)d.frente(0x343954,CAL,xx-t*.383,k+.029+altura/2,z+.238,.016,altura*.937)
     }
     if(!livros)d.frente(0xf5e7c4,CAL,xx,k,z+.301,.103,.03)
    }
   }
  }
  q.obst(x,z,w,.59,h);q.contato(x,z,w*1.4,1.3)
 }
 function geladeira(q,x,z,w=2.94){
  const {b,d}=q;
  b.caixa(0x374458,ACO,x,1.19,z-.34,w,2.36,.206);
  b.caixa(0x33475c,ACO,x,.136,z,w,.254,.826);
  b.caixa(0x245778,ACO,x,2.319,z,w,.33,.846);
  b.frente(0xd2edf4,AZULEJO,x,1.184,z-.219,w-.04,1.889,0,.72);
  for(let k=0;k<=3;k++){
   const xx=x+w*(k/3-.5);
   b.caixa(alu,ACO,xx,1.18,z+.384,.054,2.204,.071);
   if(k<3){
    d.caixa(cromo,ACO,xx+.074,1.168,z+.454,.031,.646,.047);
    d.caixa(0xc9fbff,CAL,xx+.028,1.183,z+.313,.019,1.819,.042,0,0,0,1.48)
   }
  }
  for(const s of lados)b.caixa(0x5e6f7b,ACO,x+s*w/2,1.169,z,.065,2.017,.824);
  for(let j=0;j<5;j++){
   const y=.324+j*.356;
   b.caixa(alu,ACO,x,y,z,w,.035,.677);
   const n=round(w/.187);
   for(let i=0;i<n;i++){
    const xx=x+(w-.13)*((i+.5)/n-.5),co=embalagens[(Math.floor(i/3)+j*3)%8];
    d.torno(co,CAL,xx,y+.021,z+.176,[[0,.068],[.154,.068],[.208,.031],[.239,.031]],6);
    d.cilindro(0xf7f5e9,CAL,xx,y+.273,z+.176,.032,.036,6);
    d.frente(0xffe3bf,CAL,xx,y+.119,z+.246,.089,.044)
   }
  }
  for(let j=0;j<5;j++)d.caixa(tinta,ACO,x,.085+j*.026,z+.431,w*.91,.014,.019);
  q.vidro(x,1.218,z+.388,w-.057,1.877);
  q.placa('geladas',x,2.324,z+.433,1.295,.316);
  q.obst(x,z,w+.067,.91,2.48);q.contato(x,z,w*1.6,1.51)
 }
 function expositor(q,x,z,w,pao=false){
  const {b,d}=q;
  b.caixa(0x905d42,TABUA,x,.433,z,w,.824,.921);
  b.caixa(carvalho,FREIJO,x,.832,z,w+.084,.132,1.08);
  for(let j=0;j<3;j++){
   const xx=x+w*(j-1)/3;
   d.caixa(0x835536,FREIJO,xx,.938,z,w/3-.061,.088,.875,.123);
   d.caixa(carvalho,FREIJO,xx,.964,z+.434,w/3-.02,.157,.071);
   const t=pao?4:5;
   for(let k=0;k<t;k++)for(let i=0;i<(pao?2:3);i++){
    const xp=xx+(w/3-.13)*((i+.5)/(pao?2:3)-.5),zp=z+(.5-(k+.5)/t)*.817;
    const altura=1.005-.117*(zp-z)+.019*cos(i*2.31+k*7);
    const c=(pao?[0xf9bf67,0xd5883d,0xf7ae48]:[0xff7435,0xabce45,0xd84734])[j];
    d.oval(c,CAL,xp,altura,zp,pao?.226:.105,pao?.069:.099,pao?.091:.102,.116,pao?.036*k:.2,7,4);
    if(pao)for(const u of [-1,0,1])
     d.oval(0xe2a05a,CAL,xp+.099*u,altura+.054+.006*u,zp,.016,.021,.059,.116,.1,5,3)
   }
   d.frente(0xf7e9ca,CAL,xx,.966,z+.473,.261,.093)
  }
  if(pao){
   for(const s of lados)b.caixa(alu,ACO,x+s*(w/2-.038),1.31,z+.491,.045,.778,.051);
   b.caixa(carvalho,FREIJO,x,1.685,z,w,.074,1.011);
   q.vidro(x,1.265,z+.495,w,.781);q.led(x,1.63,z-.243,w*.824,.037)
  }
  q.obst(x,z,w+.09,1.08,pao?1.7:1.12);q.contato(x,z,w*1.32,2.3)
 }
 function ciclo(q,x,z,c,urbana=false){
  const {b,d}=q;
  const p=(a,h,t=0)=>[x+a,.023+h,z+t];
  const tubo=(co,r,...pt)=>d.tubo(co,ACO,pt,r,5);
  for(const s of lados){
   const [xp,yp]=p(.573*s,.354);
   b.torno(0x202a2e,COURO,xp,yp,z,[[-.034,.312],[-.032,.342],[0,.353],[.032,.342],[.034,.312]],22,true);
   d.torno(alu,ACO,xp,yp,z,[[-.019,.296],[.022,.294],[.023,.322],[-.019,.322]],18,true);
   d.cilindro(cromo,ACO,xp,yp,z,.046,.138,10,true);
   for(let j=0;j<8;j++){
    const a=PI*j/8;
    tubo(alu,.004,[xp-.3*cos(a),yp-.3*sin(a),z],[xp+.3*cos(a),yp+.3*sin(a),z])
   }
   if(urbana)tubo(c,.021,...serie(10,t=>p(.573*s+.392*cos(t*2.265+.426),.354+.392*sin(t*2.265+.426))));
  }
  const a=p(-.573,.354),k=p(-.142,.883),m=p(-.016,.324),h=p(.397,.86),f=p(.573,.354);
  tubo(c,.027,a,k,m,h,urbana?p(-.096,.681):k);tubo(c,.024,h,f);
  tubo(alu,.026,k,p(-.183,1.048));tubo(tinta,.022,h,p(.33,1.037),p(.456,1.094));
  tubo(borracha,.024,p(.455,1.094,-.283),p(.455,1.094,.283));
  tubo(c,.018,p(-.573,.354,.065),p(-.016,.324,.065));
  tubo(tinta,.008,p(-.573,.392,.089),p(-.016,.441,.089));
  d.oval(borracha,COURO,x-.176,1.065,z,.156,.044,.068);
  d.cilindro(tinta,ACO,x-.016,.347,z+.084,.103,.026,12,true);
  tubo(alu,.014,p(-.015,.324,.119),p(.137,.265,.119));
  d.caixa(tinta,ACO,x+.145,.28,z+.149,.1,.032,.118);
  d.caixa(alu,ACO,x-.307,.049,z,.338,.059,.414);
  for(const s of lados)tubo(alu,.018,p(-.237,.035,s*.171),p(-.186,.28,s*.119),p(-.07,.32,s*.094));
  if(urbana){
   for(const s of lados){
    tubo(alu,.012,p(-.573,.354,s*.096),p(-.714,.783,s*.122),p(-.235,.783,s*.122),p(-.573,.354,s*.096));
    tubo(tinta,.011,p(.435,.953,s*.143),p(.748,.953,s*.143),p(.723,.818,s*.132),p(.468,.818,s*.132),p(.435,.953,s*.143));
    for(let i=0;i<5;i++)tubo(tinta,.008,p(.497+.046*i,.952,s*.142),p(.497+.046*i,.817,s*.133))
   }
   d.caixa(0x846b50,FREIJO,x+.59,.832,z,.274,.039,.261);
   for(let i=0;i<5;i++)tubo(alu,.009,p(-.706+.095*i,.783,-.114),p(-.706+.095*i,.783,.114));
   tubo(tinta,.014,p(.748,.953,-.143),p(.748,.953,.143));
   tubo(tinta,.014,p(.435,.953,-.143),p(.435,.953,.143))
  }
  q.obst(x,z,1.884,.669,1.13);q.contato(x,z,2.7,.68)
 }
 function pranchas(q,x,z,w=3.99){
  const {b,d}=q;
  b.caixa(0xb9794b,TABUA,x,.219,z,w,.409,.811);
  b.caixa(carvalho,FREIJO,x,1.378,z-.248,w,.158,.154);
  for(const s of lados)b.caixa(0xe3c292,FREIJO,x+s*w*.372,.789,z-.248,.114,1.293,.152);
  for(let i=0;i<5;i++){
   const xe=x+(i-2)*w*.19,r=.313+.034*sin(1.39*i),h=2.337+.255*cos(i*2.42);
   const faixa=(v,f)=>[xe+f*r*(.8+.2*v)*sin(PI*v)**(i%2?.438:.579),.357+v*h,z+.234-.364*v+.132*(v-.45)**2];
   const co=[0xffc054,0xece3cb,0x518ab1,0xef824a,0x76c4b0][(i+abs(round(z)))%5];
   for(const s of lados)b.pele(s===1?co:branco,CAL,4,16,.716,h,(u,v)=>{
    const [x,y,w]=faixa(v,2*u-1);
    return [x,y,w+s*.041*(1-(2*u-1)**2)*sin(PI*v)**.334]
   },s<0);
   for(const s of lados){
    d.tubo(branco,CAL,serie(16,v=>faixa(v,s)),.016,4);
    d.tubo(tinta,CAL,serie(12,v=>{
     const [x,y,z]=faixa(v,s*.27);return [x,y,z+.04*sin(v*PI)**.334]
    }),.014,4)
   }
   const [xx,k,zz]=faixa(.172,0);
   d.caixa(tinta,ACO,xx,k,zz-.122,.021,.209,.211,-.311);
   // O berço separa as pranchas e não atravessa a lâmina central.
   for(const s of i===4?[-1,1]:[-1]){
    const xx=xe+s*w*.095;
    d.caixa(carvalho,FREIJO,xx,1.355,z+.102,.053,.081,.677);
    d.caixa(borracha,COURO,xx,1.355,z+.385,.057,.086,.106)
   }
  }
  q.obst(x,z,w,.814,2.93);q.contato(x,z,w*1.4,1.63)
 }
 function mesa(q,x,z,acento,sol=false){
  const {b,d}=q;
  b.cilindro(alu,ACO,x,.426,z,.059,.828);
  b.cilindro(0x695e52,ACO,x,.052,z,.271,.089);
  b.cilindro(carvalho,TABUA,x,.842,z,.626,.065,20);
  q.obst(x,z,1.24,1.24,.89);q.contato(x,z,2.31,1.84);
  for(const s of lados){
   const xx=x+1.066*s;
   d.cilindro(tinta,ACO,xx,.237,z,.048,.426);
   d.cilindro(alu,ACO,xx,.038,z,.197,.06);
   b.cilindro(acento,COURO,xx,.502,z,.289,.104);
   d.caixa(acento,COURO,xx+.236*s,.671,z,.088,.437,.479,0,0,-.143*s);
   q.obst(xx,z,.632,.592,.93);q.contato(xx,z,.932,.872)
  }
  if(sol){
   b.cilindro(alu,ACO,x,1.853,z,.047,2.483);
   for(let j=0;j<12;j++){
    const p=(a,t)=>{
     const k=.5*PI*(j+a)/3;
     return [x+t*cos(k),3.151-.38*t-.076*sin(PI*a)*t,z+t*sin(k)]
    };
    const co=j%2?0xfff4cf:acento;
    b.face(co,LINHO,p(0,.03),p(1,.03),p(1,1.592),p(0,1.592));
    const p0=p(0,1.592),p1=p(1,1.592);
    b.face(co,LINHO,p0,p1,[p1[0],p1[1]-.129,p1[2]],[p0[0],p0[1]-.129,p0[2]]);
    d.tubo(alu,ACO,[p(0,0),p0],.016,4)
   }
   d.cilindro(tinta,ACO,x,3.174,z,.093,.079)
  }else{
   d.cilindro(branco,AZULEJO,x-.28,.932,z,.084,.142);
   d.cilindro(0x794432,AZULEJO,x-.28,1.006,z,.07,.01);
   d.caixa(branco,CAL,x+.167,.968,z-.076,.123,.177,.212)
  }
 }
 function bancadaCafe(q,x,z,w){
  const {b,d}=q;
  b.caixa(0x9b6740,FREIJO,x,.542,z,w,1.074,.915);
  b.caixa(branco,GRANITO,x,1.106,z,w+.095,.086,1);
  b.caixa(alu,ACO,x-.376,1.49,z-.143,1.074,.641,.519);
  b.caixa(tinta,ACO,x-.376,1.732,z+.139,1.081,.248,.171);
  d.caixa(tinta,ACO,x-.376,1.191,z+.19,1.064,.082,.392);
  for(const s of lados){
   const xx=x-.376+s*.249;
   d.cilindro(0x543d38,AZULEJO,xx,1.988,z-.135,.132,.271);
   d.cilindro(alu,ACO,xx,2.14,z-.135,.153,.046);
   d.cilindro(cromo,ACO,xx,1.51,z+.163,.051,.229);
   d.cilindro(branco,CAL,xx,1.293,z+.153,.076,.134);
   d.cilindro(0x99ffbc,CAL,xx,1.728,z+.234,.032,.031,8,true,1.6)
  }
  for(let k=0;k<3;k++)d.torno(branco,CAL,x+.399+k*.182,1.151,z+.139,
   [[.001,.067],[.282,.092],[.309,.094],[.328,.089],[.334,.001]],9);
  q.obst(x,z,w+.102,1.023,2.16);q.contato(x,z,w*1.43,1.81)
 }
 function pendente(q,x,z,c,h=2.61){
  const d=q.d;
  d.cilindro(tinta,ACO,x,3.432,z,.133,.103);
  d.cilindro(tinta,ACO,x,(3.39+h)/2,z,.018,3.39-h,6);
  d.torno(c,ACO,x,h,z,[[0,.333],[.03,.349],[.267,.108],[.311,.093],[.324,.001]],14);
  d.cilindro(lampada,CAL,x,h+.012,z,.301,.053,14,false,4.2);
  q.contato(x,z,3.372,3.371,true)
 }
 function mostruario(q,x,z,w,marca){
  const {b,d}=q;
  b.caixa(marca.base,ACO,x,1.309,z-.199,w,2.588,.183);
  b.caixa(0x889499,ACO,x,.174,z,w,.321,.713);
  for(let j=0;j<2;j++){
   const y=.812+j*.912;
   b.caixa(alu,ACO,x,y-.424,z,w,.074,.603);
   for(let i=0;i<3;i++)pneu(d,x+(i-1)*w*.311,y,z+.146,min(.38,w*.137))
  }
  b.caixa(marca.acento,ACO,x,2.357,z,w,.387,.457);
  q.placa('pneus',x,2.359,z+.243,1.257,.322);
  q.obst(x,z,w,.729,2.628);q.contato(x,z,w*1.551,1.341)
 }
 // Cada balcão conserva a circulação central. As medidas incluem perfis,
 // pegas e pés. O miolo das máquinas só é exibido de perto.
 function forno(q,x,z){
  const {b,d}=q;
  b.quinas(0x666465,ACO,x,1.237,z,2.713,2.431,1.151,.101);
  for(const s of lados)b.caixa(0x8c3924,TIJOLO,x+s*1.268,1.242,z+.537,.189,2.45,.24);
  q.placa('paes',x,2.227,z+.59,1.667,.392);
  for(let j=0;j<3;j++){
   const y=.511+.586*j;
   b.quinas(0x202930,ACO,x,y,z+.588,2.043,.529,.124,.05);
   b.frente(0x8d421d,TIJOLO,x,y,z+.655,1.706,.374,0,1.67);
   q.vidro(x,y,z+.728,1.706,.372);
   d.caixa(alu,ACO,x,y-.235,z+.695,1.939,.039,.097);
   d.caixa(tinta,ACO,x,y+.217,z+.741,1.696,.042,.054);
   for(const s of lados)d.caixa(cromo,ACO,x+s*.744,y+.217,z+.681,.035,.036,.153);
   d.cilindro(mostarda,CAL,x+.941,y+.091,z+.661,.039,.024,8,true,2.2);
   q.perto.push(d=>{
    d.caixa(alu,ACO,x,y-.129,z+.687,1.645,.032,.078);
    for(let i=-3;i<=3;i++)d.oval(0xffb05b,CAL,x+i*.224,y-.061,z+.683,.094,.076,.051,.08,.06,6,3)
   })
  }
  for(let j=0;j<8;j++)d.caixa(tinta,ACO,x+(j-3.5)*.209,.129,z+.59,.134,.052,.037);
  q.obst(x,z+.097,2.734,1.351,2.473);q.contato(x,z,3.6,2.3)
 }
 function sucos(q,x,z){
  const {b,d}=q;
  b.caixa(0x21634f,PASTILHA,x,.568,z,3.243,1.129,.867);
  b.quinas(0xfff6d1,GRANITO,x,1.162,z,3.354,.094,1.028,.139);
  const frutas=[0xe6982b,0xc93636,0x76b73b,0x912858];
  for(let j=0;j<4;j++){
   const u=x+(j-1.5)*.714;
   d.quinas(0x28323e,ACO,u,1.337,z,.389,.254,.393,.055);
   d.torno(frutas[j],CAL,u,1.459,z,[[0,.124],[.069,.138],[.411,.182],[.438,.177]],9);
   d.cilindro(tinta,ACO,u,1.916,z,.201,.059,9);
   d.cilindro(alu,ACO,u,1.978,z,.061,.074,8);
   d.cilindro(mostarda,CAL,u,1.348,z+.211,.042,.033,8,true,.64);
   q.perto.push(d=>{
    d.tubo(alu,ACO,[[u+.16,1.818,z],[u+.27,1.797,z],[u+.264,1.597,z],[u+.107,1.562,z]],.017);
    for(let k=0;k<5;k++)d.frente(branco,CAL,u,1.59+.051*k,z+.157+k*.006,.063,.009)
   })
  }
  b.caixa(0x8e5237,TABUA,x,2.124,z-.169,3.358,.087,.639);
  q.placa('sucos',x,.728,z+.448,1.629,.406);
  for(let j=0;j<14;j++)d.oval(frutas[Math.floor(j/4)],CAL,x+(j-6.5)*.222,2.27,z-.094,.098,.114,.112,0,.14,7,4);
  q.obst(x,z,3.365,1.039,2.393);q.contato(x,z,4.3,2.48)
 }
 function papelaria(q,x,z,livros){
  const {b,d}=q;
  if(livros){
   // Mesa de lançamentos, livros inclinados e pilhas de exemplares.
   b.quinas(0x966034,FREIJO,x,.418,z,2.819,.801,.904,.18);
   b.quinas(carvalho,TABUA,x,.851,z,3.052,.093,1.124,.18);
   b.caixa(tinta,ACO,x,1.023,z-.261,2.699,.259,.216,-.19);
   for(let i=-4;i<=4;i++){
    const u=x+i*.295;
    d.caixa(embalagens[(i+5)%8],LINHO,u,1.068,z-.111,.229,.344,.057,-.211);
    d.caixa(0xffefce,LINHO,u,1.136,z-.092,.182,.071,.011,-.211);
    q.perto.push(d=>{
     for(let j=0;j<2+abs(i%3);j++){
      d.caixa(embalagens[(i+5)%8],LINHO,u,.918+.041*j,z+.297,.247,.038,.331);
      d.caixa(0xffebc9,CAL,u,.918+.041*j,z+.305,.234,.026,.332)
     }
    })
   }
   q.obst(x,z,3.061,1.14,1.249);q.contato(x,z,4.18,1.81)
  }else{
   // Cavalete em madeira com tela pintada, godê e copos de pincéis.
   for(const s of lados){
    b.caixa(carvalho,FREIJO,x+s*.48,1.058,z,.069,2.1,.082,0,0,s*.194);
    b.caixa(0xbf8544,FREIJO,x+s*.37,.701,z-.21,.061,1.455,.074,.333)
   }
   q.quadro(1,x,1.484,z+.099);
   b.caixa(0xa06837,FREIJO,x,.755,z+.18,2.311,.091,.347);
   for(let j=-2;j<=2;j++)d.cilindro(embalagens[j+4],CAL,x+j*.199,.858,z+.258,.066,.12,8);
   for(const s of lados){
    const u=x+s*.846;
    d.cilindro(alu,ACO,u,.905,z+.252,.084,.201,8);
    q.perto.push(d=>{
     for(let i=-3;i<=3;i++){
      const a=.088*i,xx=u-.165*sin(a),y=1.073+.057*cos(i*2);
      d.caixa(carvalho,FREIJO,xx,y,z+.249,.017,.347,.019,0,0,a);
      d.caixa(embalagens[i+3],CAL,xx-.186*sin(a),y+.182,z+.249,.028,.058,.033,0,0,a)
     }
    })
   }
   q.obst(x,z-.065,2.333,.874,2.207);q.contato(x,z,3.51,1.524)
  }
 }
 function capacetes(q,x,z){
  const {b,d}=q;
  b.caixa(0x26343d,ACO,x,1.243,z-.244,3.996,2.452,.119);
  q.placa('capacetes',x,2.175,z-.151,1.482,.359);
  for(let j=0;j<3;j++){
   const y=.311+.544*j;
   b.caixa(alu,ACO,x,y,z,3.932,.068,.587);
   for(let i=0;i<8;i++){
    const u=x+(i-3.5)*.484;
    d.oval(embalagens[(j*3+i)%8],COURO,u,y+.159,z,.166,.134,.208,0,0,8,5);
    d.oval(borracha,COURO,u,y+.093,z+.119,.171,.041,.172,0,0,8,3);
    q.perto.push(d=>{
     for(let k=-1;k<=1;k++)d.oval(tinta,COURO,u+k*.078,y+.222,z+.133,.021,.017,.049,.342,0,6,3)
    })
   }
  }
  q.obst(x,z,4.01,.621,2.482);q.contato(x,z,4.92,1.29)
 }
 function remos(q,x,z){
  const {b,d}=q;
  b.caixa(0xab7043,TABUA,x,.184,z,3.827,.341,.799);
  b.caixa(0x925c3e,FREIJO,x,1.627,z-.078,3.842,.096,.116);
  for(const s of lados)b.caixa(carvalho,FREIJO,x+s*1.779,.949,z-.099,.093,1.418,.144);
  for(let i=0;i<9;i++){
   const u=x+(i-4)*.386,co=embalagens[(i+3)%8];
   d.cilindro(alu,ACO,u,1.233,z,.027,1.812,6);
   d.oval(co,ACO,u,2.298,z,.153,.374,.044,0,.067,8,5);
   d.caixa(tinta,COURO,u,.393,z,.187,.068,.059);
   d.caixa(0xeab76c,TABUA,u,2.094,z+.041,.027,.596,.018,0,0,.045)
  }
  q.obst(x,z,3.855,.806,2.694);q.contato(x,z,4.61,1.69)
 }
 function interior(q,id,x,f,w,p){
  // A largura da circulação central independe do tema de cada loja.
  const {b,d}=q,marca=marcas[id],v=w*.262;
  b.luz=.39;d.luz=.48;
  const a=x-v,k=x+v,tras=f-p,frente=f-p*.306;
  const item=['forno','sucos','livros','papeis','horta','flores','bike','surf','cafe','graos'][id-4];
  const piso=[4,9].includes(id)?LADRILHO:[6,11].includes(id)?TABUA:PISO;
  b.piso(piso===TABUA?0xf6cda3:0xfff6e7,piso,x,.0145,f-p/2,w-.374,p-.291,.68);
  if([4,9].includes(id)){
   // O ladrilho emoldura o salão. O corredor central descansa a vista.
   b.piso(0xf4dfc2,PISO,x,.016,f-p/2,w*.265,p-.842,.642);
   for(const u of lados)b.piso(marca.base,CAL,x+u*w*.1325,.017,f-p/2,.062,p-.864,.369)
  }else{
   // Paginação do piso e filete alinhado à entrada. O acabamento é rente.
   for(const s of lados){
    const u=x+s*1.277;
    d.piso(marca.base,CAL,u,.016,f-p/2,.065,p-.492,.227);
    d.piso(marca.acento,CAL,u+s*.061,.016,f-p/2,.026,p-.492,.332)
   }
  }
  b.frente(marca.base,[5,8,9,12,13].includes(id)?AZULEJO:CAL,x,1.718,tras+.234,w-.375,3.35,0,.44);
  b.frente(marca.acento,FREIJO,x,2.75,tras+.245,w-.375,.136,0,.91);
  if(item)q.placa(item,x,2.834,tras+.26,3.264,.734);
  // Sanca suspensa sobre a circulação, com remate e iluminação indireta.
  const teto=[6,9,11].includes(id)?FREIJO:ACO;
  for(const s of lados){
   const u=x+s*1.541;
   b.caixa(teto===FREIJO?0xd19968:marca.base,teto,u,3.364,f-p/2,.213,.207,p-.541);
   d.caixa(0xffe8ae,CAL,u-s*.112,3.337,f-p/2,.048,.042,p-.676,0,0,0,2.22);
   for(let j=0;j<5;j++){
    const zz=f-p*(.113+.197*j);
    d.caixa(0xd3d7d0,ACO,x+s*(w/4+.779),3.432,zz,w/2-1.992,.082,.109);
    d.caixa(marca.acento,CAL,u,3.242,zz,.213,.054,.126)
   }
  }
  const alto=3.47;
  const ambiente=[4,5,6,9,11,12,13].includes(id);
  for(const dx of [-.303,0,.303])for(const dz of [.234,.686]){
   const xx=x+w*dx,zz=f-p*dz;
   if(ambiente&&dx!==0){
    for(const s of lados)pendente(q,xx+.937*s,zz,marca.acento,2.671-.064*s);
    continue
   }
   b.caixa(tinta,ACO,xx,alto-.045,zz,2.47,.094,.347);
   q.led(xx,alto-.097,zz,2.381,.222,4.3);
   q.contato(xx,zz,5.3,5.3,true)
  }
  // Nichos laterais, rodapés e difusores.
  for(const s of lados){
   b.caixa(0x526264,ACO,x+s*(w/2-.216),.123,f-p/2,.055,.211,p-.45);
   b.caixa(marca.acento,AZULEJO,x+s*(w/2-.213),2.494,f-p/2,.053,.091,p-.441);
   if(id>=4){
    for(let i=0;i<4;i++)d.caixa(0xfff8f3,FREIJO,x+s*(w/2-.245),1.412,f-p*(.16+.199*i),.092,2.242,.131);
    q.quadro((id+(s===1?1:0))%4,x+s*(w/2-.259),1.612,f-p*.457,-s*PI/2)
   }
  }
  const y=tras+1.079,meio=f-p*.596;
  if(id<4){
   caixa(q,x+.148,meio,w*.464,marca);
   mostruario(q,k,y,min(w*.29,3.316),marca);
   banco(q,a,frente,2.388);vaso(q,k,frente,.638,false,true);
   mesa(q,a,meio+2.611,marca.base);
   q.cartaz(id,a,1.617,tras+.282,1.502,1.932);
   q.placa('recepcao',x,2.871,tras+.26,2.822,.69);
   b.caixa(tinta,ACO,x,1.883,tras+.319,2.246,.672,.158);
   q.placa('painelOficina',x,1.883,tras+.41,2.151,.561);
   bancadaCafe(q,k,meio-3.057,min(2.82,w*.28));
   for(const s of lados)pendente(q,x+s*w*.142,meio,marca.base);
   if(id===2){
    banco(q,a,meio-2.583,2.638);
    vaso(q,x+4.988,meio+.51,.893,false)
   }
  }else{
   caixa(q,k,frente,min(3.886,w*.29),marca);
   if(id===4||id===5){
    if(id===4){bancadaCafe(q,k,y,3.127);forno(q,a,y)}
    else{sucos(q,k,y);geladeira(q,a,y)}
    expositor(q,a,meio,3.483,id===4);
    mesa(q,a,frente,marca.acento);
    if(id===4)expositor(q,k,meio,3.449,false);
    else mesa(q,k,meio,marca.acento)
   }else if(id===6||id===7){
    for(const xx of [a,k])estante(q,xx,y,4.459,id-5,2.514);
    estante(q,a,meio,3.77,id-5,1.724);
    estante(q,k,meio,3.559,id-5,1.378);
    papelaria(q,a,frente,id===6)
   }else if(id===8){
    geladeira(q,k,y);estante(q,a,y,3.866);
    for(const xx of [a,k])estante(q,xx,meio,3.36,0,1.847);
    expositor(q,a,frente,3.744);
    // Carro de feira com raios metálicos e moldura em madeira aparente.
    for(const s of lados){
     const xx=a+s*1.283;
     d.torno(tinta,COURO,xx,.326,frente+.497,[[-.023,.265],[-.023,.309],[.031,.309],[.031,.265]],14,true);
     d.cilindro(alu,ACO,xx,.326,frente+.537,.051,.098,9,true);
     for(let i=0;i<6;i++)d.caixa(alu,ACO,xx,.326,frente+.521,.545,.021,.023,0,0,i*PI/6);
     b.caixa(0x736140,FREIJO,a+s*1.713,1.563,frente-.418,.089,1.473,.112)
    }
    b.caixa(marca.base,FREIJO,a,2.251,frente-.098,3.865,.143,.807);
    q.placa('horta',a,2.124,frente+.311,1.615,.364)
   }else if(id===9){
    for(const xx of [a,k])estante(q,xx,y,4.266,3,2.412);
    for(let t=-1;t<=1;t++)vaso(q,k+1.128*t,meio,.77+.111*t,true,t===1);
    b.quinas(0x966b54,TABUA,a,.459,meio,3.351,.856,.896,.151);
    b.quinas(carvalho,FREIJO,a,.928,meio,3.423,.095,.97,.124);
    for(let j=-2;j<=2;j++){
     const xx=a+j*.62,h=.337+.064*sin(j*2);
     d.torno(j%2?0xf2c498:marca.base,AZULEJO,xx,.972,meio,[[0,.135],[h,.172],[h,.123],[h*.743,.123]],10);
     q.perto.push(d=>folhagem(d,xx,.94+h,meio,.54,14,j+5,true))
    }
    q.obst(a,meio,3.433,.98,1.94);q.contato(a,meio,4.59,2.11);
    estante(q,a,frente,3.886,3,1.563)
   }else if(id===10){
    capacetes(q,k,y);
    for(let j=0;j<3;j++)for(const s of lados)ciclo(q,a+1.186*s,[frente,meio,y][j],
     [0x5db7e3,0xdf7259,0xcce449,0xdedef3,0xffb243,0x84c993][j*2+(s>0?1:0)],(s>0)===(j%2===0));
    banco(q,k,meio)
   }else if(id===11){
    pranchas(q,k,y);
    remos(q,a,y);
    pranchas(q,a,meio,4.093);banco(q,k,meio);
    mesa(q,a,frente,marca.acento)
   }else{
    if(id===12)bancadaCafe(q,x,y,3.8);else sucos(q,x,y);
    geladeira(q,a,y,3.723);
    if(id===12)forno(q,k,y);
    else estante(q,k,y,4.183,0,2.341);
    if(id===12)estante(q,k,meio,4.183,0,1.851);
    else mesa(q,k,meio,marca.acento);
    estante(q,a,meio,4.323,0,1.673);
    expositor(q,a,frente,3.927,id===12);
    // Balcão contínuo de lanche ao lado direito da loja de conveniência.
    const u=x+w*.5-.563,v=f-p*.451;
    b.quinas(carvalho,TABUA,u,1.083,v,.671,.097,4.7,.103);
    q.obst(u,v,.688,4.714,1.141);
    for(let j=-1;j<=1;j++){
     const zz=v+j*1.367;
     b.caixa(0x354454,ACO,u,.568,zz,.115,1.011,.117);
     d.cilindro(branco,CAL,u-.072,1.218,zz,.099,.174,9);
     d.cilindro(0x563532,CAL,u-.072,1.307,zz,.087,.012,9);
     b.cilindro(alu,ACO,u-.672,.351,zz,.046,.664,8);
     d.cilindro(tinta,ACO,u-.672,.046,zz,.242,.068,10);
     b.cilindro(marca.acento,COURO,u-.672,.719,zz,.259,.11);
     q.obst(u-.672,zz,.54,.54,.78);q.contato(u-.672,zz,1.03,1.03)
    }
   }
   if(id<12)q.cartaz(id,x,1.356,tras+.282,1.305,1.676);
   else for(const s of lados)q.cartaz(s===1?id:id-8,x+s*2.405,1.743,tras+.282,1.016,1.369)
  }
  b.luz=0;d.luz=0
 }
 // O salão é realmente oco. Os retângulos de colisão acompanham os
 // caixilhos fechados. O vão de 2,25 m contém só a soleira rente ao chão.
 function sala(q,id,x,f,w,p,h,tema){
  const {b,d}=q,{base,acento}=marcas[id],tras=f-p,y=3.48;
  const m=[TIJOLO,CONCRETO,CAL,TIJOLO][tema];
  const co=[0xfff0d8,0xebede9,0xffeddc,0xfff4e5][tema];
  q.parede(co,m,x,tras+.11,w,.22,h);
  for(const s of lados){
   const lado=x+s*(w/2-.1);
   // A recepção olha para a faixa de serviço por uma janela de verdade.
   if(id===2||id===3&&s===1){
    const v=p-.514,z=f-p/2-.037;
    q.obst(lado,z,.2,v,h);
    b.caixa(co,m,lado,.497,z,.2,.977,v);
    b.caixa(co,m,lado,(2.44+h)/2,z,.2,h-2.44,v);
    for(const u of lados)b.caixa(co,m,lado,1.712,z+u*v*.426,.2,1.455,v*.148);
    const len=.704*v;
    for(const y of [.997,2.423])b.caixa(alu,ACO,lado,y,z,.27,.101,len+.131);
    for(let i=0;i<7;i++)b.caixa(tinta,ACO,lado,1.71,z+(i/6-.5)*len,.198,1.431,.078);
    q.vidro(lado,1.71,z,len,1.431,s*PI/2)
   }else if(id>=12||id>=4&&(id%2?1:-1)===s){
    // Bandeira alta de vidro na empena externa. Não perfura paredes
    // geminadas e fica acima dos quadros e da faixa de revestimento.
    const z=f-p/2-.0365,v=p-.513,jan=v*.687;
    q.obst(lado,z,.2,v,h);
    b.caixa(co,m,lado,1.321,z,.2,2.624,v);
    b.caixa(co,m,lado,(3.302+h)/2,z,.2,h-3.284,v);
    for(const k of lados)b.caixa(co,m,lado,2.967,z+k*(v+jan)/4,.2,.67,(v-jan)/2);
    q.vidro(lado,2.967,z,jan,.669,s*PI/2);
    for(const y of [2.639,3.295])b.caixa(base,ACO,lado,y,z,.268,.071,jan+.128);
    for(let k=-3;k<=3;k++)b.caixa(alu,ACO,lado,2.964,z+k*jan/6,.213,.634,.054);
    for(const k of [-1,0,1])d.caixa(0xf2e1cc,ACO,lado+s*.184,2.968+k*.241,z,.194,.027,jan,0,0,-s*.36)
   }else q.parede(co,m,lado,f-p/2-.0365,.2,p-.513,h);
   q.parede(co,m,x+s*(w/2-.417),f-.082,.834,.422,h);
   b.caixa(0x27313b,ACO,x+s*(w/2-.817),1.735,f+.152,.075,3.478,.153);
   d.cilindro(alu,ACO,lado,1.789,f+.242,.054,3.569);
   for(const k of [.271,2.937])d.cilindro(tinta,ACO,lado,k,f+.242,.065,.063);
   const limite=w/2-.834,v=limite-1.125,k=x+s*(1.125+v/2);
   q.vidro(k,1.711,f,v,3.206);
   b.caixa(base,ACO,k,.196,f,v,.363,.161);
   q.obst(k,f,v,.207,3.354);
   for(let i=0;i<3;i++){
    const xx=x+s*(1.159+v*i/3);
    b.caixa(tinta,ACO,xx,1.721,f,.068,3.424,.117)
   }
   b.caixa(alu,ACO,k,2.825,f,v,.084,.103);
   d.caixa(acento,CAL,k,1.193,f+.022,v,.04,.046,0,0,0,.779);
   d.caixa(branco,CAL,k,1.236,f+.022,v,.018,.046,0,0,0,.47);
   // Folhas abertas atrás da vitrine. O puxador segue o vão de entrada.
   const xx=x+s*1.251;
   q.vidro(x+s*1.781,1.346,f-.094,1.101,2.509);
   for(const y of [.096,2.575])d.caixa(alu,ACO,x+s*1.781,y,f-.094,1.103,.066,.074);
   for(const v of [xx,x+s*2.313])d.caixa(alu,ACO,v,1.335,f-.088,.046,2.539,.064);
   d.caixa(alu,ACO,xx+.094*s,1.137,f-.201,.04,.737,.052);
   for(const u of [.801,1.468])d.caixa(alu,ACO,xx+.094*s,u,f-.157,.04,.044,.129);
   q.perto.push(d=>{
    // Escova de vedação e dobradiças do trilho superior.
    d.caixa(0x213342,COURO,x+s*1.781,.058,f-.094,1.103,.016,.062);
    for(const t of [1.321,2.236])d.cilindro(alu,ACO,x+s*t,2.623,f-.084,.041,.086,8,true)
   })
  }
  b.caixa(tinta,ACO,x,3.355,f,w-1.401,.256,.216);
  b.caixa(tinta,ACO,x,2.69,f,2.323,.141,.203);
  q.vidro(x,2.993,f,2.25,.519);
  q.placa('aberto',x,2.98,f+.061,1.251,.313);
  b.piso(base,LINHO,x,.017,f-.635,2.192,1.044,.185);
  b.piso(alu,ACO,x,.018,f,2.253,.138);
  // Teto, viga de letreiro e platibanda.
  b.caixa(0xfaf7e9,CAL,x,y+.099,f-p/2,w-.22,.198,p-.219,0,0,0,.47);
  b.caixa(co,m,x,(h+y)/2,f-.053,w,h-y,.401);
  b.caixa(base,ACO,x,y+.031,f-.015,w+.063,.144,.681);
  b.caixa(0x939697,CONCRETO,x,h-.19,f-p/2,w-.263,.18,p-.392);
  for(const s of lados){
   b.caixa(alu,ACO,x,h+.021,f-p/2+s*(p/2-.08),w+.144,.141,.313);
   b.caixa(alu,ACO,x+s*(w/2-.073),h+.019,f-p/2,.316,.138,p-.463)
  }
  q.teto(x,f-p/2,w,p,y);
  const wplaca=min(6.745,w*.566),hplaca=min(wplaca*.252,h-y-.132),k=(h+y)/2+.014;
  const face=tema===1||tema===2?base:0xf5eadb;
  b.caixa(face,tema===1?ACO:CAL,x,k,f+.294,wplaca+.249,hplaca+.145,.252,0,0,0,.22);
  q.placa(id,x,k,f+.433,wplaca,hplaca);
  // Os dois toldos de recorte especial têm contorno próprio na chuva.
  // Guarde o trecho da malha para não cobrir uma quina vazia pela caixa
  // de um triângulo. A lista de tetos usada na circulação continua igual.
  const inicioToldo=b.i.length,planos=[];
  if(id===5){
   // Cajuí. As faixas arredondadas da marquise continuam pela testeira.
   for(let j=0;j<3;j++){
    const l=w-.183-j*.527,t={x,y:3.035+.145*j,z:f+1.074,w:l,h:.161,d:2.196-.123*j,r:.792};
    b.quinas([base,acento,0xfff0ca][j],CAL,x,t.y,t.z,l,t.h,t.d,t.r);
    planos.push(t);
    for(const s of lados)d.caixa(acento,CAL,x+s*(l/2-.51),1.541,f+.167,.092,2.94,.045)
   }
   for(let j=-4;j<=4;j++)d.cilindro(lampada,CAL,x+1.424*j,2.939,f+1.481,.133,.055,10,false,3.31)
  }else if(tema===0){
   // Toldo têxtil listrado. Cada faixa tem a própria aba arredondada.
   const n=round((w-.62)/.48),passo=(w-.62)/n;
   const lona={x,y:3.174,z:f+1.076,w:w-.62,h:.071,d:1.962,rx:.215};
   const aba={x,y:2.895,z:f+2.017,w:w-.62,h:.165,d:.059};
   planos.push(lona,aba);
   for(let j=0;j<n;j++){
    const z=x-(w-.62)/2+(j+.5)*passo,c=j%2?0xfff4cd:base;
    b.caixa(c,LINHO,z,lona.y,lona.z,passo,lona.h,lona.d,lona.rx);
    b.caixa(c,LINHO,z,aba.y,aba.z,passo,aba.h,aba.d);
    d.pele(c,LINHO,6,1,passo,.173,(u,v)=>[z+passo*(u-.5),2.831-v*.113*sin(PI*u),f+2.041])
   }
   for(const s of lados)d.tubo(alu,ACO,[[x+s*w*.43,2.328,f+.081],[x+s*w*.43,2.907,f+2.016]],.027)
  }else{
   const prof=tema===3?2.538:1.765;
   b.caixa(base,ACO,x,3.222,f+prof/2,w-.21,.199,prof);
   b.caixa(acento,ACO,x,3.241,f+prof,w-.24,.073,.043,0,0,0,1.125);
   if(![7,11].includes(id))for(const s of lados)for(let j=0;j<4;j++){
    const xx=x+s*(wplaca/2+.426+j*.403);
    if(abs(xx-x)>w/2-.142)continue;
    b.caixa(tema===1?carvalho:base,tema===1?FREIJO:ACO,xx,k,f+.281,.114,h-y-.069,.457,0,.211)
   }
   for(const s of lados)d.tubo(tinta,ACO,[[x+s*w*.409,4.072,f+.086],[x+s*w*.409,3.271,f+prof-.103]],.022)
  }
  if(planos.length)(q.g.userData.toldos59??=[]).push({inicio:inicioToldo,fim:b.i.length,planos});
  for(const s of lados)q.led(x+s*w*.241,3.063,f+.821,w*.327,.09);
  for(const u of [-.286,0,.286])q.contato(x+w*u,f+1.067,5.691,4.846,true,.02);
  condensador(q,x-w*.273,h+.265,tras+2.739);
  interior(q,id,x,f,w,p)
 }
 function cavalete(q,id,x,z){
  const {b,d}=q;
  q.cartaz(id,x,.816,z+.112,.801,1.029);
  for(const s of lados){
   b.caixa(0xe9c08a,FREIJO,x+s*.459,.734,z+.092,.074,1.428,.086);
   b.caixa(0xd5a574,FREIJO,x+s*.459,.735,z-.149,.074,1.512,.086,.354);
   d.cilindro(alu,ACO,x+s*.459,1.344,z+.151,.031,.041,7,true)
  }
  b.caixa(carvalho,FREIJO,x,1.397,z+.084,1.009,.071,.152);
  b.caixa(carvalho,FREIJO,x,.241,z+.081,.918,.061,.113);
  q.obst(x,z-.127,1.031,.613,1.459);q.contato(x,z,1.62,1.243)
 }
 function varanda(q,id,x,f,w,h,tema,externo){
  const {b,d}=q,{base,acento}=marcas[id];
  const lado=x+externo*(w/2-.651);
  if(id===5){
   for(let j=0;j<3;j++){
    const l=w-j*2.353;
    b.quinas(j===1?acento:base,CAL,x,h+.11+j*.205,f-.367,l,.218,1.375,.615)
   }
   for(const s of lados){
    for(const y of [3.818,4.361,4.904])b.caixa(base,AZULEJO,x+s*5.316,y,f+.236,3.089,.171,.194);
    for(let j=0;j<3;j++)d.cilindro([0xf0914d,0xf4dd9f,0x82bc7d][j],CAL,x+s*(4.246+1.031*j),4.361,f+.213,.382,.319,12,true)
   }
   cavalete(q,id,x-externo*2.124,f+2.414)
  }else if(id===7){
   // Aquarela. A parede tem uma sequência de lombadas em alturas variadas.
   for(const s of lados)for(let j=0;j<9;j++){
    const xx=x+s*(3.721+j*.414),a=h-3.46+.25+.453*cos(.764*j+.753*s);
    b.caixa(embalagens[(j+(s>0?3:0))%8],CAL,xx,3.464+a*.5,f+.159,.384,a,.349);
    d.caixa(branco,FREIJO,xx,3.25+a,f+.342,.344,.047,.025);
    d.caixa(branco,FREIJO,xx,3.779,f+.342,.344,.112,.025);
    d.caixa(base,CAL,xx,3.661,f+.343,.351,.027,.026)
   }
   b.caixa(base,ACO,x,h+.021,f-.134,7.239,.212,1.17);
   cavalete(q,id,x-externo*2.617,f+1.432)
  }else if(id===9){
   // Alfazema. Estufa de três arcos com nervuras e cestos suspensos.
   const modulo=(w-.322)/3,z1=f+2.683;
   for(const s of [-1,0,1]){
    const u=x+s*modulo;
    const arco=(j,v)=>[u+modulo*(j-.5),h+.119+.831*sin(j*PI),f+.115-1.743*v];
    b.pele(0x57624d,ACO,16,1,modulo,.87,(j,v)=>[u+modulo*(j-.5),h+v*(.119+.831*sin(j*PI)),f-.987]);
    q.j.pele(branco,CAL,16,1,modulo,1.743,arco);
    for(const v of [0,.5,1])b.tubo(base,ACO,serie(16,j=>arco(j,v)),.058);
    for(let j=0;j<=4;j++){
     const p=arco(j/4,0),r=arco(j/4,1);
     d.tubo(alu,ACO,[p,r],.028)
    }
    if(s!==0)for(const k of lados){
     const xx=u+.884*k;
     d.torno(0x794632,TIJOLO,xx,2.329,z1,[[0,.176],[.274,.26],[.281,.201],[.23,.197]],9);
     for(const t of lados)d.tubo(tinta,ACO,[[xx+.24*t,2.583,z1],[xx,3.263,z1]],.017,4);
     folhagem(d,xx,2.579,z1,.459,12,k+4,true)
    }
   }
   b.caixa(base,FREIJO,x,3.286,z1,w-.23,.173,.263);
   for(let i=0;i<=18;i++)b.caixa(carvalho,FREIJO,x+(i-9)*(w-.54)/18,3.372,f+1.439,.091,.155,2.975);
   for(const s of lados)d.tubo(alu,ACO,[[x+s*6.64,4.137,f+.105],[x+s*6.64,3.315,z1]],.038)
  }else if(id===11){
   // Vento Sul. Cobertura arrematada por duas ondas de madeira laminada.
   const curva=u=>h+.462+.311*sin(2*PI*u)+.222*sin(4*PI*u+.33);
   for(const v of [0,1]){
    b.pele(v?carvalho:base,FREIJO,32,1,w,1.002,(u,r)=>[x+w*(u-.5),h-.233+r*(curva(u)-h+.233),f+.281-1.252*v],!!v);
    d.tubo(acento,ACO,serie(32,u=>[x+w*(u-.5),curva(u)-.076,f+.325-1.331*v]),.056)
   }
   b.pele(0xe4ad72,TABUA,32,1,w,1.336,(u,v)=>[x+w*(u-.5),curva(u),f+.331-1.332*v]);
   for(const s of lados)for(let j=0;j<5;j++){
    const u=x+s*(4.015+j*.614);
    b.oval([0xef744b,base,0xffebbc,acento,0x3197aa][j],ACO,u,4.363,f+.243,.184,.816,.118,0,s*.221,7,6);
    d.caixa(carvalho,FREIJO,u,4.363,f+.361,.029,1.316,.018,0,0,s*.221)
   }
   cavalete(q,id,x-externo*2.211,f+2.397)
  }else if(tema===0){
   // Viga de coroamento, cornija e telha curva de borda.
   b.caixa(0x884430,TIJOLO,x,h+.12,f-.052,w+.071,.237,.726);
   b.caixa(0xbd784f,CAL,x,h+.238,f-.042,w+.197,.097,.823);
   b.caixa(0xfad9ae,CAL,x,h-.126,f+.237,w,.092,.157);
   for(let j=0;j<37;j++)d.caixa(0xc99466,TIJOLO,x+w*((j+.5)/37-.5),h-.231,f+.205,.117,.13,.19);
   cavalete(q,id,x-externo*2.124,f+2.414)
  }else if(tema===1){
   // Painéis canelados de madeira entre duas lâminas metálicas.
   for(const s of lados){
    b.caixa(base,ACO,x+s*w*.46,h-.128,f+.224,.638,.118,.573);
    for(let j=0;j<4;j++)b.caixa(carvalho,FREIJO,x+s*(w*.5-.477-j*.128),1.645,f+.225,.074,3.202,.226)
   }
   b.caixa(base,ACO,x,h+.209,f-.121,w+.034,.337,1.216);
   for(let j=0;j<10;j++)d.caixa(carvalho,FREIJO,x+(j-4.5)*1.335,h+.461,f-.216,.112,.213,1.552);
   cavalete(q,id,x-externo*2.617,f+1.432)
  }else if(tema===2){
   // Pérgola independente da marquise. As trepadeiras pendem para fora
   // da cobertura sem encobrir as placas nem ocupar a porta.
   const k=f+2.464;
   b.caixa(base,ACO,x,3.189,k,w-.178,.221,.245);
   for(const s of lados){
    const xx=x+s*(w*.5-1.143);
    b.caixa(base,ACO,xx,1.607,k,.166,3.171,.166);
    q.obst(xx,k,.338,.338,3.23);
    b.caixa(0xe4cfb2,PEDRA,xx,.295,k,.338,.581,.338);
    q.contato(xx,k,.847,.743);
    for(let j=0;j<4;j++)folhagem(d,xx+s*(j*.377-1.193),3.316,k+.093,.431,11,j,true)
   }
   for(let j=0;j<24;j++)b.caixa(carvalho,FREIJO,x+w*((j+.5)/24-.5),3.395,f+1.519,.126,.157,2.858);
   b.caixa(0xc0bda3,CONCRETO,x,h+.198,f-.289,w-.227,.368,.884);
   for(let j=0;j<25;j++)folhagem(d,x+w*((j+.5)/25-.5),h+.37,f-.275,.479+.08*cos(j*1.2),10,j,id===9)
  }else{
   const topo=h+1.427,prof=1.127;
   b.pele(base,ACO,2,1,w,1.42,(u,v)=>[x+w*(u-.5),h+.039+v*1.345*(1-2*abs(u-.5)),f+.113]);
   b.pele(0x374953,ACO,2,1,w,1.42,(u,v)=>[x+w*(u-.5),h+.039+v*1.345*(1-2*abs(u-.5)),f-prof],true);
   for(const s of lados){
    b.caixa(0x536575,ACO,x+s*w*.25,h+.735,f-(prof-.212)/2,w*.517,.184,prof+.87,0,0,-s*.179);
    b.caixa(acento,CAL,x+s*w*.25,h+.735,f+.504,w*.518,.078,.056,0,0,-s*.179,.683)
   }
   for(let j=-4;j<=4;j++){
    const r=.947-abs(j)*.147;
    d.caixa(alu,ACO,x+j*.591,h+.224+r*.5,f+.169,.149,r,.07)
   }
   b.caixa(tinta,ACO,x,topo,f-.464,.323,.199,prof+.909);
   for(let j=-1;j<=1;j++){
     const xx=lado-externo*.968;
     d.tubo(alu,ACO,[[xx-.573,.026,12.368+j*.491],[xx-.583,.806,12.368+j*.491],
      [xx-.443,.938,12.368+j*.491],[xx+.432,.938,12.368+j*.491],
      [xx+.572,.803,12.368+j*.491],[xx+.572,.026,12.368+j*.491]],.031,6)
   }
   q.obst(lado-externo*.968,12.368,1.23,1.091,.996)
  }
  // Placa perpendicular para quem chega pela calçada lateral.
  if(tema!==2){
   b.caixa(tinta,ACO,lado,3.998,f+.969,.173,.123,1.932);
   b.caixa(base,CAL,lado,3.657,f+1.221,.146,.602,1.516);
   for(const u of lados)q.placa(id,lado+u*.079,3.659,f+1.221,1.488,.423,u*PI/2)
  }
 }
 function lojas(q,dupla){
  const {b,d}=q,tema=dupla%4;
  const ids=[4+2*tema,5+2*tema];
  q.dados.nome=ids.map(i=>marcas[i].nome).join(' e ');
  q.dados.visita={x:-7.44,z:13.893,yaw:0};
  const frente=[8.21,9.21,7.89,8.336][tema];
  b.piso([0xdac7b7,0xccd1d3,0xf1e6cb,0xd3dcdb][tema],tema===2?PEDRA:CONCRETO,0,.011,11.573,31.61,8.608,.053);
  for(let i=0;i<2;i++){
   const x=(i-.5)*14.88,id=ids[i],f=frente-i*(tema===2?.176:.718),p=12.842,tras=f-p;
   const h=[5.617,6.272,5.943,5.678][tema]-i*.371;
   sala(q,id,x,f,14.8,p,h,tema);
   varanda(q,id,x,f,14.8,h,tema,i===0?-1:1);
   const fundo=tras+14.734;
   q.parede(0xb7b6aa,tema===0?TIJOLO:CAL,x,tras-fundo/2,14.786,fundo,4.033);
   b.caixa(0xb4bac0,tema===0?TELHA:ACO,x,4.133,tras-fundo/2,14.882,.243,fundo+.096);
   for(let j=-4;j<=4;j++)d.caixa(0xe0e0d8,ACO,x+j*1.551,4.273,tras-fundo/2,.071,.063,fundo);
   b.caixa(0x626b74,ACO,x,1.544,-14.788,3.561,3.021,.133);
   for(let j=0;j<15;j++)d.caixa(0xaab4b2,ACO,x,.186+j*.192,-14.876,3.457,.055,.062);
   d.caixa(tinta,ACO,x,3.213,-14.829,3.876,.228,.335);
   q.led(x,3.082,-14.936,1.872,.085,.8);
   if(tema===0)mesa(q,x+(i?3.713:-3.713),12.642,marcas[id].acento,true);
   else if(tema===3&&!i)ciclo(q,x-4.467,11.325,0xa8e361);
   else banco(q,x+(i?3.713:-3.713),12.312);
   vaso(q,x+(i?-4.034:4.034),f+1.614,.784,tema!==3,i===1);
   if(tema===2&&i)for(let k=0;k<3;k++)vaso(q,13.8,10.892+k*1.524,.764,true,k===0);
   calha(q,x,15.543,4.475)
  }
  // Floreira baixa entre as duas praças. Mantém os portais à vista.
  b.caixa(0xe2e1d8,CONCRETO,0,.299,12.081,1.687,.553,4.511);
  b.piso(0x80743b,GRAMA,0,.581,12.081,1.488,4.33);
  for(let j=0;j<5;j++)folhagem(d,0,.578,10.438+j*.823,.797,13,j,tema===2);
  q.obst(0,12.081,1.687,4.511,1.036);q.contato(0,12.081,3.4,7.2)
 }
 function pino(q,x,z,co=mostarda){
  const {b,d}=q;
  b.torno(co,ACO,x,.012,z,[[0,.136],[.089,.129],[.107,.094],[.982,.094],[1.019,.068],[1.024,0]],9);
  for(const y of [.596,.776])d.cilindro(tinta,ACO,x,y,z,.101,.101,9)
 }
 function mangueira(d,x,z,s,u,corpo){
  // Lado da bomba e posição do bico na lateral. A volta da mangueira
  // fica suspensa acima da ilha de proteção.
  const p=(xx,h,zz)=>[x+xx*s,h,z+zz*u];
  const controle=[p(.12,2.01,.56),p(.382,1.747,.665),p(.452,.692,.784),
   p(.458,.343,.677),p(.46,.34,.511),p(.456,.513,.39),p(.452,.91,.392)];
  const curva=new T.CatmullRomCurve3(controle.map(t=>V(...t)));
  d.tubo(borracha,COURO,curva.getPoints(10).map(v=>v.toArray()),.024,5);
  d.tubo(corpo,ACO,[p(.452,.903,.392),p(.477,1.019,.375),p(.424,1.186,.374)],.05,6);
  d.tubo(alu,ACO,[p(.424,1.186,.374),p(.339,1.236,.369),p(.27,1.228,.328)],.017,5);
  d.tubo(tinta,ACO,[p(.426,.951,.397),p(.374,.972,.387),p(.364,1.114,.384),p(.444,1.149,.384)],.017,4)
 }
 function bomba(q,x,z,marca,tipo){
  const {b,d}=q,corpo=tipo==='etanol'?0x229465:tipo==='gasolina'?0xd96332:0x1f64ad;
  b.quinas(0x283741,ACO,x,.293,z,.717,.246,1.281,.112);
  b.quinas(marca.base,ACO,x,.681,z,.668,.622,1.218,.136,.231);
  b.quinas(branco,CAL,x,1.303,z,.637,.715,1.173,.118,.503);
  b.quinas(corpo,CAL,x,1.69,z,.77,.136,1.347,.113,.605);
  b.quinas(alu,ACO,x,2.116,z,.796,.297,1.343,.107,.295);
  if(marca.id===1)b.quinas(marca.acento,CAL,x,2.26,z,.828,.082,1.407,.119,.784);
  for(const s of lados){
   b.caixa(marca.base,ACO,x,1.567,z+.606*s,.388,1.01,.116,0,0,0,.347);
   const giro=s*PI/2;
   q.placa('painel',x+.328*s,1.397,z,.682,.201,giro);
   q.placa(marca.id,x+.344*s,.753,z,.721,.183,giro);
   q.placa(tipo,x+.408*s,2.101,z,1.027,.243,giro);
   d.caixa(cromo,ACO,x+.345*s,.481,z,.023,.038,.944);
   d.caixa(lampada,CAL,x+.365*s,1.954,z,.038,.039,.961,0,0,0,2.83);
   d.caixa(tinta,ACO,x+.347*s,1.176,z,.083,.176,.281);
   for(let j=0;j<3;j++)for(let i=0;i<4;i++)
    d.caixa(i===3?mostarda:alu,CAL,x+.397*s,1.126+j*.046,z-.084+i*.058,.021,.031,.038,0,0,0,.63);
   for(const u of lados)mangueira(d,x,z,s,u,corpo);
   // Módulo de pagamento e leitor do comprovante ao lado do teclado.
   d.caixa(tinta,ACO,x+.345*s,1.193,z+.237*s,.078,.182,.138);
   d.caixa(0x5ccb90,CAL,x+.39*s,1.224,z+.237*s,.011,.053,.109,0,0,0,1.57);
   q.perto.push(d=>{
    d.caixa(cromo,ACO,x+.389*s,1.167,z+.237*s,.016,.014,.098);
    d.caixa(tinta,ACO,x+.345*s,1.169,z-.247*s,.051,.106,.131);
    d.caixa(branco,CAL,x+.383*s,1.151,z-.247*s,.067,.009,.097,0,0,s*.37);
    for(const u of lados){
     const p=z+.383*u;
     d.caixa(borracha,COURO,x+.337*s,1.029,p,.073,.263,.117);
     d.caixa(alu,ACO,x+.362*s,1.026,p,.036,.059,.154);
     d.caixa(cromo,ACO,x+.347*s,.689,p,.035,.046,.083)
    }
   })
  }
  for(const u of lados){
   for(let j=0;j<4;j++)d.caixa(0x4d626e,ACO,x,.567+.049*j,z+u*.617,.357,.021,.037);
   d.caixa(alu,ACO,x,.974,z+u*.624,.308,.033,.048)
  }
 }
 function ilha(q,x,z,marca,h,externa){
  const {b,d}=q,cor=marca.acento;
  b.caixa(0xd1cec3,CONCRETO,x,.083,z,1.553,.141,5.724);
  for(const s of lados){
   b.caixa(mostarda,CAL,x+s*.756,.166,z,.04,.055,5.724);
   b.caixa(mostarda,CAL,x,.166,z+s*2.837,1.54,.05,.055);
   pino(q,x,z+s*2.46,cor);
   bomba(q,x,z+s*1.298,marca,externa?'diesel':s>0?'etanol':'gasolina')
  }
  b.caixa(branco,ACO,x,h/2,z,.758,h,.779);
  b.caixa(marca.base,ACO,x,.729,z,.839,1.182,.93);
  b.caixa(cor,CAL,x,1.386,z,.852,.171,.926,0,0,0,.59);
  for(const s of lados){
   d.caixa(marca.base,ACO,x+.329*s,h*.618,z+.409,.052,h*.626,.078);
   b.caixa(marca.base,ACO,x+s*.407,h-.44,z,.073,.923,.848);
   // As diagonais sustentam as longarinas aparentes do forro.
   d.caixa(alu,ACO,x,h-.557,z+s*.943,.146,.122,1.853,-s*.568)
  }
  // Extintor com presilha, manômetro e mangote, montado no montante da
  // ilha. Nenhuma peça avança sobre os 8,20 m reservados à circulação.
  const s=x<0?-1:1,u=x+s*.563;
  d.torno(0xce362d,ACO,u,.413,z,[[0,.079],[.031,.119],[.473,.119],[.511,.089],[.531,.041]],10);
  d.cilindro(branco,CAL,u,.721,z,.121,.16,10);
  for(const y of [.52,.852])d.caixa(tinta,ACO,x+s*.442,y,z,.123,.054,.246);
  q.perto.push(d=>{
   d.cilindro(tinta,ACO,u,.97,z,.037,.074,8);
   d.caixa(alu,ACO,u,1.026,z-.061,.057,.043,.221,.107);
   d.tubo(borracha,COURO,[[u,.98,z],[u,1.01,z+.14],[u,.936,z+.204],[u,.613,z+.193]],.018);
   d.cilindro(tinta,ACO,u,.553,z+.193,.036,.141,7)
  });
  // A grelha da luminária acompanha a espessura do pilar.
  for(const sinal of lados){
   b.caixa(marca.base,ACO,x+.385*sinal,h-.737,z,.145,1.414,.857);
   d.caixa(cor,CAL,x+.467*sinal,h-.762,z,.029,1.106,.661,0,0,0,.84);
   for(let j=0;j<5;j++)d.caixa(marca.base,ACO,x+.486*sinal,h-.377-.191*j,z,.028,.059,.702)
  }
  q.obst(x,z,1.576,5.752,h);q.contato(x,z,3.4,8.8)
 }
 function testeira(q,x,z,w,d,h,marca){
  const b=q.b,det=q.d,{base,acento,id}=marca;
  const c=id===0?0xecf3f2:0xe3ded2,meio=h+.493;
  b.caixa(c,ACO,x,h+.139,z,w-.131,.277,d-.113,0,0,0,.32);
  b.caixa(base,CAL,x,meio,z,w,.821,d,0,0,0,.126);
  b.caixa(acento,CAL,x,h+.891,z,w+.05,.151,d+.026,0,0,0,1.448);
  b.caixa(0xbac3c6,ACO,x,h+.996,z,w-.047,.104,d-.096);
  for(const s of lados){
   const zf=z+d/2*s,xf=x+w/2*s;
   b.caixa(acento,ACO,x,h+.136,zf,w,.075,.049,0,0,0,1.358);
   b.caixa(acento,ACO,xf,h+.136,z,.046,.075,d,0,0,0,1.358);
   b.caixa(base,CAL,x,h+.652,zf+.113*s,5.94,1.491,.223,0,0,0,.298);
   q.placa(id,x,h+.652,zf+.237*s,5.921,1.478,s>0?0:PI);
   q.placa(id,xf+s*.026,h+.507,z,2.619,.647,s*PI/2);
   for(const u of lados){
    const k=x+s*(w*.5-.995);
    det.caixa(base,ACO,k,h-.082,z+u*(d*.5-.813),1.867,.124,.242);
    q.led(k,h-.148,z+u*(d*.5-.813),1.751,.196)
   }
  }
  const n=Math.ceil(w/3.215);
  for(let j=0;j<n;j++)det.caixa(0xd0d5cf,ACO,x+w*((j+.5)/n-.5),h-.055,z,.053,.112,d-.153);
  if(id===0){
   // Posto Brisa. O remate de alumínio tem uma onda dupla em perfil,
   // contínua ao longo da marquise, e uma borda luminosa sobre o forro.
   const l=w*.5-3.363;
   for(const s of lados)for(const k of lados){
    const pos=t=>[x+s*(3.273+t*l),h+.49+.177*sin(t*TAU*2+1.4),z+k*(d/2+.058)];
    b.tubo(acento,CAL,serie(28,pos),.097,6);
    det.tubo(branco,ACO,serie(28,t=>{const [x,y,z]=pos(t);return [x,y+.141,z]}),.028,5);
    det.caixa(alu,ACO,x+s*(l*.51+3.053),h-.157,z+k*(d/2-.113),l+.25,.191,.216);
    q.led(x+s*(l*.51+3.053),h-.262,z+k*(d/2-.113),l+.217,.155,1.46,0x97fff0)
   }
   for(const u of lados){
    b.quinas(0x214957,ACO,x+u*10.667,h+1.106,z,18.62,.126,6.694,.72);
    for(let j=0;j<15;j++)det.caixa(0x879ca3,ACO,x+u*10.667+(j-7)*1.206,h+1.178,z,.032,.042,6.701);
    for(const a of [-1,0,1])det.caixa(0x819da4,ACO,x+u*10.667,h+1.176,z+a*1.676,18.624,.04,.043)
   }
  }else{
   // Posto Sertão. Duas alas independentes com cavaletes amarelos,
   // barras inclinadas e vigas aparentes no sentido da circulação.
   for(const s of lados){
    const u=x+s*(w*.5-.317);
    b.caixa(acento,ACO,u,h+.692,z,.329,1.552,d+.201);
    b.caixa(base,ACO,u,h+1.456,z,.396,.14,d+.237);
    for(const k of lados)for(let j=0;j<5;j++)
     b.caixa(j%2?branco:acento,ACO,x+s*(w/2-.997-j*.68),h+.523,z+k*(d/2+.046),.312,.629,.096,0,0,-s*.626);
    for(const v of [-1,1]){
     b.caixa(0x414b58,ACO,x+s*(5.173+v*.321),h-.163,z,.137,.299,d-.238);
     det.caixa(acento,ACO,x+s*(5.173+v*.321),h-.307,z,.197,.075,d-.233)
    }
   }
  }
  q.teto(x,z,w,d,h)
 }
 function torre(q,x,z,marca){
  const {b,d}=q,{id,base,acento}=marca;
  for(const s of lados){
   b.caixa(alu,ACO,x+s*1.881,4.763,z,.323,9.51,.649);
   b.caixa(base,ACO,x+s*1.888,1.592,z,.489,3.165,.826)
  }
  b.caixa(base,ACO,x,6.425,z,4.084,6.045,.654);
  b.caixa(acento,CAL,x,9.57,z,4.599,.189,.81,0,0,0,.932);
  b.caixa(base,CAL,x,8.75,z,4.533,1.423,.697);
  for(const s of lados){
   const a=s===1?0:PI;
   q.placa(id,x,8.67,z+s*.366,4.475,1.194,a);
   for(const [i,grade] of ['gasolina','etanol','diesel','aberto'].entries()){
    const y=7.237-i*1.053;
    q.placa(grade,x,y,z+s*.349,3.413,.828,a);
    d.caixa(alu,ACO,x,y-.467,z+s*.349,3.566,.032,.07)
   }
  }
  b.caixa(0xc6bfb2,CONCRETO,x,.315,z,4.879,.613,1.617);
  q.obst(x,z,4.879,1.619,9.724);q.contato(x,z,7.62,3.427)
 }
 function ar(q,x,z,marca){
  const {b,d}=q;
  b.caixa(marca.base,ACO,x,1.157,z,.286,2.309,.268);
  b.caixa(marca.acento,CAL,x,1.863,z,.822,.868,.546,0,0,0,.51);
  b.caixa(tinta,ACO,x,1.873,z+.296,.736,.699,.067);
  q.placa('pressao',x,2.025,z+.336,.598,.148);
  q.placa('ar',x,2.535,z+.146,1.417,.355);
  b.caixa(alu,ACO,x,2.528,z,1.54,.477,.261);
  for(const s of lados)d.cilindro(s===1?0x1eda79:0xe04b35,CAL,x+s*.129,1.766,z+.347,.054,.044,10,true,.4);
  d.caixa(alu,ACO,x+.444,1.361,z,.625,.081,.126);
  d.tubo(tinta,COURO,[[x+.216,1.474,z],[x+.693,1.372,z],[x+.728,.922,z],
    ...serie(48,t=>[x+.26*cos(t*PI*8)+.47,.922+.389*sin(t*PI*8),z+.36*t]),
    [x+.698,1.358,z+.283],[x+.441,1.39,z+.213]],.021,5);
  d.tubo(alu,ACO,[[x+.441,1.39,z+.213],[x+.303,1.401,z+.19],[x+.273,1.371,z+.103]],.031);
  b.caixa(0xcac7b9,CONCRETO,x,.139,z,1.844,.267,1.337);
  q.obst(x,z,1.85,1.36,2.782);q.contato(x,z,3.337,2.566)
 }
 function limpeza(q,x,z,marca){
  const {b,d}=q;
  b.quinas(0x8b9599,CONCRETO,x,.072,z,1.812,.132,1.12,.211);
  b.quinas(marca.base,ACO,x,.637,z,1.549,1.058,.827,.151);
  b.quinas(marca.acento,ACO,x,1.184,z,1.558,.138,.833,.139);
  for(const s of lados){
   const u=x+s*.391;
   b.quinas(tinta,COURO,u,1.254,z,.603,.032,.552,.15);
   d.caixa(alu,ACO,u,1.519,z,.036,.546,.034,0,0,.247*s);
   d.caixa(tinta,COURO,u-.079*s,1.788,z,.386,.086,.112);
   d.caixa(0xd5f2f6,COURO,u-.079*s,1.84,z,.411,.028,.128);
   d.caixa(alu,ACO,x+s*.562,1.574,z-.362,.062,1.022,.047)
  }
  b.caixa(marca.base,ACO,x,2.074,z-.333,1.721,.489,.128);
  q.placa('limpeza',x,2.075,z-.254,1.662,.406);
  q.obst(x,z,1.825,1.13,2.335);q.contato(x,z,2.973,2.146)
 }
 function posto(q,id){
  const {b,d,cfg}=q,marca=marcas[id],z=5.136,h=id===0?5.143:4.975;
  q.dados.nome='Posto '+marca.nome;
  q.dados.visita={x:0,z:12.811,yaw:0};
  const [esq,dir]=cfg.acessos;
  sala(q,12+id,0,-4.838,19.28,10.288,5.53,id===0?1:3);
  for(const s of lados){
   banco(q,s*4.22,-3.665,2.799);vaso(q,s*7.52,-3.453,.838,true,id===0);
   vaga(q,s*25.78,-10.543);vaga(q,s*29.104,-10.543);
   q.estacionar(s*25.78,-10.543,PI,s<0?2+id:id,id?(s<0?0x668490:0xfff8e0):(s<0?0x725753:0x3d6486))
  }
  if(id===0){
   testeira(q,0,z,48.823,11.416,h,marca);
   // Cobertura translúcida sobre o acesso. A luz natural atravessa o
   // policarbonato e o nome da conveniência continua visível da pista.
   const xx=2.811,yy=3.314,zz=-1.423;
   q.j.piso(branco,CAL,0,yy+.029,zz,5.716,3.594);
   q.teto(0,zz,5.872,3.732,3.213);
   for(const s of lados){
    b.caixa(marca.base,ACO,xx*s,yy,zz,.174,.188,3.782);
    b.caixa(alu,ACO,xx*s,4.222,-.179,.174,1.866,.197);
    q.led(xx*s,yy-.107,zz,.092,3.619)
   }
   for(let j=0;j<4;j++)d.caixa(alu,ACO,0,yy-.023,zz-.16+1.127*(j-1.5),5.533,.124,.087)
  }else for(const x of cfg.acessos)testeira(q,x,z,17.639,11.928,h,marca);
  for(const x of cfg.acessos){
   const s=Math.sign(x)||1;
   ilha(q,x-s*5.173,z,marca,h,false);ilha(q,x+s*5.173,z,marca,h,true);
   b.piso(0x91999e,CONCRETO,x,.011,z,8.519,12.69,.237);
   for(const dx of [-3.911,0,3.911]){
    b.piso(0xfef3ce,CAL,x+dx,.014,z,.073,11.223,.35);
    for(const k of [-1,1])d.piso(0xfef3ce,CAL,x+dx,.013,z+k*7.162,.084,1.422,.24)
   }
   for(const k of [-1,1])for(const u of [-1,1]){
    const xx=x+k*2.449,zz=z+u*2.529;
    b.caixa(0x445661,ACO,xx,h-.059,zz,2.045,.121,.673);
    q.led(xx,h-.129,zz,1.914,.569,5.25);
    q.contato(xx,zz,7.353,7.955,true)
   }
   calha(q,x,13.966,8.023)
  }
  torre(q,id===0?-26.543:26.543,11.715,marca);
  ar(q,id===0?26.751:-26.751,5.83,marca);
  limpeza(q,id===0?26.751:-26.751,1.314,marca);
  for(const s of lados)vaso(q,(id===0?26.751:-26.751)+s*1.893,5.861,.664,true,id===1)
 }
 // Conjunto mecânico. A plataforma de inspeção ocupa uma baia lateral,
 // deixando o eixo da rampa livre da calçada até a bancada do fundo.
 function pneu(b,x,y,z,r,aro=true){
  b.torno(borracha,COURO,x,y,z,[[-.142,.64*r],[-.145,.926*r],[-.102,r],
   [.112,r],[.146,.922*r],[.142,.64*r],[-.142,.64*r]],16,true);
  if(aro){
   b.torno(cromo,ACO,x,y,z,[[.112,r*.571],[.163,r*.572],[.163,r*.699],[.112,r*.723]],16,true);
   b.cilindro(0xb7c0c2,ACO,x,y,z+.13,.079,.067,10,true);
   for(let j=0;j<5;j++){
    const a=TAU*j/5;
    b.caixa(cromo,ACO,x+.13*cos(a),y+.13*sin(a),z+.139,.195,.048,.032,0,0,a)
   }
  }
 }
 function pneus(q,x,z,w=3.49){
  const {b,d}=q;
  for(const s of lados)b.caixa(alu,ACO,x+s*w*.492,1.313,z,.091,2.624,.622);
  for(let j=0;j<4;j++){
   const y=.119+j*.814;
   b.caixa(alu,ACO,x,y,z,w,.09,.612);
   b.caixa(tinta,ACO,x,y,z+.321,w,.126,.083);
   if(j<3)for(let k=-1.5;k<2;k++)pneu(d,x+.237*k*w,y+.419,z+.079,.372,j===1)
  }
  q.placa('pneus',x,2.561,z+.373,.912,.237);
  q.obst(x,z,w,.759,2.697);q.contato(x,z,w*1.39,1.719)
 }
 function ferramentas(q,x,z,marca,w=3.87){
  const {b,d}=q,{acento,base}=marca;
  b.caixa(base,ACO,x,.524,z,w,.966,.792);
  b.caixa(0x516166,ACO,x,1.746,z-.288,w,1.417,.117);
  b.caixa(0xffdec2,FREIJO,x,1.054,z,w+.143,.109,.917);
  b.caixa(tinta,ACO,x,2.463,z-.173,w+.073,.133,.514);
  q.led(x,2.38,z-.062,w*.809,.085,2.323);
  for(let i=0;i<3;i++){
   const xx=x+(i-1)*w*.321;
   for(let j=0;j<5;j++){
    const y=.194+j*.171;
    d.caixa(acento,ACO,xx,y,z+.419,w*.317,.157,.061);
    d.caixa(alu,ACO,xx,y+.033,z+.463,w*.23,.019,.036)
   }
   for(let j=0;j<6;j++){
    const xp=xx+(j-2.5)*.169,yp=2.181-.083*(j%2),t=.456-.039*j;
    d.caixa(alu,ACO,xp,yp-t/2,z-.196,.028,t,.069,0,0,.101);
    if(i===0){
     d.cilindro(cromo,ACO,xp,yp,z-.191,.057,.027,8,true);
     d.cilindro(tinta,ACO,xp,yp,z-.172,.024,.018,8,true)
    }else{
     d.cilindro(i===1?0xf49747:0x76b8b4,COURO,xp,yp-t,z-.179,.044,.126,8)
    }
   }
  }
  for(let j=0;j<3;j++){
   d.cilindro(0xb5c1c6,ACO,x-.387-.256*j,1.269,z+.053,.092,.318);
   d.cilindro(acento,CAL,x-.387-.256*j,1.27,z+.053,.097,.206)
  }
  d.caixa(0x36638a,ACO,x+.625,1.219,z+.132,.476,.218,.279);
  d.caixa(alu,ACO,x+.784,1.32,z+.132,.086,.163,.377);
  q.obst(x,z,w+.149,.942,2.543);q.contato(x,z,w*1.313,1.797)
 }
 function elevador(q,x,z,marca,alto,tipo){
  const {b,d}=q,y=alto?1.255:.214;
  for(const s of lados){
   const xx=x+s*1.619;
   b.caixa(tinta,ACO,xx,.089,z,.714,.157,.888);
   b.caixa(marca.acento,ACO,xx,1.876,z,.387,3.682,.491);
   b.caixa(0x1d2b34,ACO,xx-s*.171,1.843,z,.081,3.511,.357);
   d.cilindro(alu,ACO,xx-.212*s,1.853,z,.061,3.503);
   d.caixa(tinta,ACO,xx,1.362,z+.296,.244,.428,.131);
   for(let j=0;j<3;j++)d.cilindro([0xf58c4d,0xfc3f2a,0x56de85][j],CAL,xx,1.243+.122*j,z+.378,.043,.04,8,true,.6);
   b.caixa(0x334654,ACO,xx-s*.192,y+.233,z,.37,.688,.586);
   for(const u of lados){
    b.caixa(0x3e5366,ACO,x+s*1.115,y-.103,z+u*.573,.171,.133,1.359,0,-s*u*.524);
    b.caixa(alu,ACO,x+s*.851,y-.069,z+u*1.143,.47,.134,.387);
    const k=xx+u*.217;
    d.cilindro(alu,ACO,k,.191,z+.314,.049,.061,6)
   }
   b.caixa(tinta,ACO,x+s*.85,y-.047,z,.503,.092,4.009);
   q.obst(xx,z,.708,.886,3.71)
  }
  b.caixa(marca.acento,ACO,x,3.731,z,3.601,.221,.392);
  q.contato(x,z,5.134,7.051);
  q.estacionar(x,z,PI,tipo,alto?0xb94f36:0x3c7793,y)
 }
 function apoioOficina(q,x,z,marca){
  // Compressor, enrolador e carrinho de ferramentas nas laterais da baia.
  const {b,d}=q;
  b.caixa(tinta,ACO,x,.188,z,1.247,.126,.771);
  b.caixa(marca.acento,ACO,x,.592,z,1.182,.755,.748);
  for(const s of lados){
   for(const u of lados)d.cilindro(borracha,COURO,x+s*.462,.119,z+.282*u,.1,.112,9,true);
   d.caixa(alu,ACO,x+s*.599,.619,z,.041,.69,.741)
  }
  for(let j=0;j<4;j++){
   const y=.342+j*.156;
   d.caixa(marca.base,ACO,x,y,z+.381,1.097,.125,.052);
   d.caixa(alu,ACO,x,y+.026,z+.422,.797,.022,.047)
  }
  d.caixa(tinta,ACO,x,.986,z,1.233,.066,.797);
  d.caixa(alu,ACO,x+.277,1.068,z,.38,.094,.307);
  for(let j=0;j<6;j++)d.cilindro(cromo,ACO,x+.145+.057*j,1.145,z,.019,.081-.007*j,7);
  d.tubo(tinta,COURO,[[x-.537,1.012,z+.272],[x-.672,1.084,z+.272],[x-.672,1.084,z-.272],[x-.537,1.012,z-.272]],.025);
  q.obst(x,z,1.359,.86,1.189);q.contato(x,z,2.413,1.528);
  const o=z-5.213;
  b.torno(marca.acento,ACO,x,0,o,[[.154,.12],[.196,.304],[.305,.408],[1.462,.408],[1.593,.331],[1.683,.149],[1.69,0]],15);
  d.cilindro(alu,ACO,x,.119,o,.344,.213);
  d.cilindro(tinta,ACO,x,1.724,o,.158,.123);
  d.cilindro(cromo,ACO,x,1.919,o,.047,.334);
  d.cilindro(tinta,ACO,x,2.015,o+.096,.177,.141,12,true);
  d.cilindro(branco,CAL,x,2.015,o+.173,.145,.026,12,true);
  d.caixa(tinta,ACO,x+.028,2.057,o+.195,.011,.123,.014,0,0,-.569);
  d.tubo(0x256387,COURO,serie(48,u=>[x+.39+.092*cos(TAU*6*u),1.885-u*1.569,o+.127+.089*sin(TAU*6*u)]),.019,5);
  d.tubo(tinta,ACO,[[x,1.881,o],[x+.379,1.886,o],[x+.488,1.887,o+.136]],.03);
  q.obst(x,o,1.017,.849,2.22);q.contato(x,o,1.83,1.782)
 }
 function maquina(q,x,z,marca,rodas){
  const {b,d}=q,cor=marca.acento;
  b.quinas(tinta,ACO,x,.123,z,1.176,.202,1.297,.082);
  b.quinas(marca.base,ACO,x,.512,z,1.019,.775,1.11,.094);
  b.caixa(cor,ACO,x,.871,z,1.089,.107,1.236);
  if(rodas){
   // Desmontadora. A roda horizontal assenta nas quatro garras da mesa.
   b.cilindro(alu,ACO,x,.95,z+.082,.437,.092,16);
   b.torno(borracha,COURO,x,1.124,z+.082,[[-.118,.242],[-.118,.342],[-.081,.392],[.081,.392],[.118,.342],[.118,.242],[-.118,.242]],18);
   for(let i=0;i<4;i++){
    const a=i*PI/2;
    d.caixa(cromo,ACO,x+.191*cos(a),1.067,z+.082+.191*sin(a),.104,.157,.093)
   }
   b.caixa(cor,ACO,x,1.379,z-.499,.169,1.392,.208);
   b.caixa(marca.base,ACO,x,1.896,z-.189,.233,.178,.828);
   d.cilindro(alu,ACO,x,1.763,z+.097,.054,.946);
   d.cilindro(tinta,COURO,x,1.309,z+.097,.12,.051);
   d.tubo(tinta,COURO,[[x+.134,1.191,z-.492],[x+.357,1.558,z-.473],[x+.268,2.052,z-.472],[x,2.069,z-.482]],.022);
   d.caixa(alu,ACO,x-.416,.347,z+.576,.109,.242,.041,.207);
   for(let j=0;j<3;j++)d.caixa(borracha,COURO,x-.091+j*.164,.214,z+.591,.126,.042,.106,.171)
  }else{
   // Estação de troca de óleo, com cuba, válvula e galões graduados.
   b.cilindro(alu,ACO,x,1.334,z,.061,.852);
   b.torno(0xb4533c,ACO,x,1.739,z,[[0,.077],[.127,.461],[.226,.461],[.231,.432],[.135,.423],[.018,.069]],16);
   d.cilindro(tinta,ACO,x,1.783,z,.127,.041,9);
   for(const s of lados){
    const u=x+.328*s;
    d.quinas(s===1?0xffc643:0xcd5552,COURO,u,1.119,z,.248,.382,.355,.046);
    d.cilindro(tinta,COURO,u,1.341,z+.083,.059,.071,7);
    d.frente(0xf7eec6,CAL,u,1.117,z+.181,.182,.169);
    q.perto.push(d=>{
     for(let j=0;j<5;j++)d.frente(0x50474c,CAL,u,1.064+.026*j,z+.186,j%2?.074:.116,.009)
    })
   }
   d.tubo(tinta,COURO,[[x,1.583,z],[x+.339,1.551,z-.252],[x+.436,1.405,z-.311],[x+.446,.905,z-.347]],.041)
  }
  q.obst(x,z,1.204,1.33,rodas?2.24:1.98);q.contato(x,z,2.21,2.34)
 }
 function lateralOficina(q,bx,s,meio,p,h,m,marca){
  // Espessuras distintas da frente (0,482 m) e do fundo (0,228 m).
  const {b,d}=q,x=bx-s*.122,v=p-.469;
  meio-=.0065;
  const z0=meio-v/2,z1=meio+v/2;
  const y0=2.354,y1=4.24,y=(y0+y1)/2,altura=y1-y0;
  q.obst(x,meio,.244,v,h);
  b.caixa(0xfbede2,m,x,(y0+.009)/2,meio,.244,y0-.009,v);
  b.caixa(0xfbede2,m,x,(y1+h+.009)/2,meio,.244,h+.009-y1,v);
  let ini=z0;
  const pilar=fim=>{
   b.caixa(0xfbede2,m,x,y,(ini+fim)/2,.244,altura,fim-ini);
   b.caixa(marca.base,ACO,x+s*.154,h/2,(ini+fim)/2,.105,h,.212)
  };
  for(const k of [-.309,0,.309]){
   const zz=meio+k*p,l=4.155;
   pilar(zz-l/2);ini=zz+l/2;
   q.vidro(x,y,zz,l,altura,s*PI/2);
   for(const yp of [y0,y+.167,y1])b.caixa(0x445560,ACO,x,yp,zz,.307,.079,l+.065);
   for(let j=-2;j<=2;j++)b.caixa(alu,ACO,x,y,zz+j*l*.25,.228,altura,.072);
   for(let j=0;j<4;j++)d.caixa(0x536673,ACO,x+s*.164,y+.281+j*.187,zz,.248,.042,l,0,0,-s*.311)
  }
  pilar(z1);
  b.caixa(marca.base,ACO,bx+s*.071,1.082,meio,.155,2.137,v);
  b.caixa(marca.acento,CAL,bx+s*.079,2.188,meio,.156,.094,v)
 }
 function portaOficina(q,x,z,w,h,rotulo,marca){
  const {b,d}=q;
  const v=4.087;
  b.caixa(0x445568,ACO,x,(v+h)/2,z,w,h-v,.372);
  b.caixa(0x233542,ACO,x,v+.051,z-.316,w-.185,.497,.722);
  b.caixa(0x8c9caa,ACO,x,v+.193,z+.181,w-.035,.579,.237);
  for(let j=0;j<5;j++)d.caixa(0xbecbcc,ACO,x,v-.069+j*.116,z+.319,w-.034,.039,.056);
  for(const s of lados){
   b.caixa(0x354859,ACO,x+s*(w/2-.053),v/2,z,.102,v,.321);
   d.caixa(alu,ACO,x+s*(w/2-.108),v/2,z+.133,.034,v,.089)
  }
  b.caixa(marca.acento,CAL,x,h-.102,z+.229,w,.188,.085,0,0,0,.778);
  const co=marca.id===2?0x313840:marca.base,topo=h-.183;
  b.caixa(co,ACO,x,topo,z+.757,w,.163,1.418);
  b.caixa(marca.acento,CAL,x,topo,z+1.466,w,.092,.039,0,0,0,1.072);
  q.led(x,topo-.107,z+1.113,w*.793,.084);
  if(marca.id===2){
   for(const s of lados)for(let i=0;i<3;i++){
    const u=x+s*(w/2-.413-i*.328);
    d.caixa(marca.acento,CAL,u,(h+v)/2+.094,z+.213,.118,.608,.052,0,0,-s*.619,.69)
   }
  }else{
   for(const s of lados)for(let i=0;i<5;i++)
    d.caixa(marca.acento,CAL,x+s*(w/2-.331-i*.342),topo-.252,z+.222,.174,.138,.076)
  }
  q.placa(rotulo,x,(h+v)/2+.107,z+.221,2.349,.583)
 }
 function oficina(q,pequena){
  const {b,d,cfg}=q,marca=marcas[pequena?3:2];
  const h=pequena?5.652:6.231,f=pequena?4.827:3.347,tras=-14.335;
  const meio=(f+tras)/2,p=f-tras;
  const recep=pequena?-10.281:0;
  q.dados.nome=marca.nome+' · oficina';
  q.dados.visita={x:recep,z:13.426,yaw:0};
  const largura=pequena?9.11:14.225;
  sala(q,marca.id,recep,f+1.033,largura,p+1.033,h-.017,pequena?1:3);
  vaso(q,recep+largura*.346,f+2.39,.739,false,true);
  for(const eixo of cfg.acessos){
   const s=eixo<0?-1:1,externo=cfg.w/2-1.15;
   const interno=recep+largura/2;
   const a=eixo+s*4.783,bx=s*externo,ini=pequena?interno:s*interno;
   const w=abs(ini-bx),x=(ini+bx)/2,lift=eixo+s*10.194;
   const m=pequena?CAL:TIJOLO;
   q.parede(0xe3e4dd,m,x,tras+.114,w,.228,h);
   lateralOficina(q,bx,s,meio,p,h,m,marca);
   const esq=eixo-s*4.637,dir=a+s*1.633,fim=bx-s*1.008;
   for(const [j,k] of [[ini,esq],[a,dir],[fim,bx]]){
    const xx=(j+k)/2,ww=abs(j-k);
    q.parede(pequena?0xe2e7eb:0xf4dacc,m,xx,f,ww,.482,h);
    b.caixa(marca.base,ACO,xx,.581,f+.231,ww+.028,1.137,.139);
    b.caixa(marca.acento,CAL,xx,1.212,f+.256,ww+.028,.145,.121,0,0,0,.47)
   }
   portaOficina(q,(esq+a)/2,f,abs(esq-a),h,s>0?'rodas':'oleo',marca);
   portaOficina(q,(dir+fim)/2,f,abs(fim-dir),h,s>0?'box2':'box1',marca);
   b.piso(0xdcdee2,PISO,x,.014,meio,w-.269,p-.381,.319);
   b.frente(0x6e8893,AZULEJO,x,1.32,tras+.244,w-.398,2.526,0,.337);
   b.frente(marca.acento,CAL,x,2.563,tras+.265,w-.373,.164,0,.691);
   b.caixa(0xb9c4c7,ACO,x,h-.08,meio,w,.17,p+.365);
   // Empenas fechadas diante e atrás. Os dois planos do telhado se
   // encontram sobre uma cumeeira contínua, apoiada nas tesouras.
   const topo=h+.266+.246*w*Math.tan(.12);
   b.caixa(0x859ba7,ACO,x,topo+.054,meio,.36,.131,p+.046);
   for(const u of lados){
    const zz=meio+u*(p/2-.083);
    b.pele(marca.base,ACO,2,1,w,topo-h,(a,t)=>
     [x+(a-.5)*w,mix(h-.063,topo-(abs(a-.5)*w-.017)*Math.tan(.12),t),zz],u===-1);
    for(let j=-5;j<=5;j++){
     const vv=topo-.098-h-Math.abs(j)*.204;
     if(vv>.061)d.caixa(alu,ACO,x+j*1.652,h+vv/2,zz+.04*u,.082,vv,.075)
    }
   }
   for(const u of lados){
    const xx=x+u*w*.246;
    b.caixa(0x8ea0a5,ACO,xx,h+.266,meio,w*.509,.156,p-.338,0,0,-.12*u);
    for(let k=0;k<4;k++)d.caixa(alu,ACO,xx,h+.349,meio+p*(.335-k*.218),w*.513,.083,.08,0,0,-.12*u)
   }
   for(const u of [-.347,0,.347]){
    const zz=meio+u*p;
    b.caixa(0x394b54,ACO,x,h-.379,zz,w,.233,.194);
    for(let j=-4;j<=4;j++)d.caixa(0x5d6c74,ACO,x+w*.108*j,h-.71,zz,w*.113,.1,.116,0,0,j%2?.29:-.29);
    b.caixa(0x47575e,ACO,x,h-1.04,zz,w,.13,.159);
    for(const k of [lift,eixo]){
     b.caixa(0x233644,ACO,k,h-1.178,zz,3.471,.149,.409);
     q.led(k,h-1.279,zz,3.351,.31,4.295);
     q.contato(k,zz,8.157,7.612,true,.025)
    }
   }
   q.teto(x,meio,w,p,h-1.295);
   b.luz=.313;d.luz=.419;
   pneus(q,lift+s*1.64,tras+1.306);
   ferramentas(q,lift-s*2.61,tras+1.153,marca,4.226);
   ferramentas(q,eixo,tras+1.123,marca,4.787);
   q.placa('servico',eixo,3.623,tras+.252,3.607,.901);
   elevador(q,lift,meio+1.811,marca,pequena||s<0,pequena?1:s===1?2:0);
   apoioOficina(q,lift+s*3.208,meio+3.405,marca);
   maquina(q,lift-s*3.201,meio+2.995,marca,s>0);
   // Carretel de mangueira suspenso e tubulação do compressor na lateral.
   const u=lift+s*3.208,t=meio+3.405;
   b.caixa(0x454957,ACO,u,h-1.171,t,.263,.127,.293);
   d.tubo(alu,ACO,[[u,1.91,t-5.213],[u,h-1.275,t-5.213],[u,h-1.275,t]],.055);
   for(const k of lados)d.cilindro(marca.acento,ACO,u,h-1.537,t+.12*k,.306,.038,12,true);
   d.cilindro(borracha,COURO,u,h-1.537,t,.247,.227,14,true);
   d.tubo(0x41649a,COURO,[[u-.23,h-1.499,t],[u-.257,2.106,t],[u-.25,1.611,t],[u-.042,1.575,t],[u+.056,1.869,t]],.024);
   d.caixa(alu,ACO,u+.059,1.94,t,.106,.211,.069);
   b.caixa(0x48535d,ACO,u,h-1.095,meio+p*.1735,.102,.153,p*.347)
   // Linhas de aproximação e piso antiderrapante junto à plataforma.
   for(const t of lados){
    b.piso(mostarda,CAL,eixo+t*1.803,.017,meio,.096,p-.984,.195);
    b.piso(branco,CAL,eixo+t*1.803,.013,(f+15)/2,.081,15-f,.13);
    b.piso(mostarda,CAL,lift+t*2.282,.017,meio+1.771,.141,6.583,.22);
    pino(q,lift+t*3.056,f+.602,marca.acento);
    q.obst(lift+t*3.056,f+.602,.269,.269,1.045)
   }
   for(let j=0;j<11;j++)d.caixa(j%2?tinta:mostarda,CAL,lift-1.895+j*.379,.018,meio+5.128,.206,.005,.491,0,.513);
   b.luz=0;d.luz=0;
   calha(q,eixo,f+.774,8.41);
   if(!pequena){
    vaga(q,lift,10.639);
    if(s===1)q.estacionar(lift,10.639,0,3,0xeee8d7)
   }
  }
 }
 function montar(lista){
  if(!lotes.length)materiais();
  let dupla=0,postos=0;
  return lista.map(l=>{
   const q=new Quadra(l);
   if(l.tipo==='posto')posto(q,postos++%2);
   else if(l.tipo==='oficina')oficina(q,l.w<48);
   else lojas(q,dupla++);
   return q.fechar()
  })
 }
 function atualizar(cam){
  if(!lotes.length)return;
  janela.envMap=noite?envNoite:envMap;
  for(const {g,base,detalhe,placa,vidro,contato,longe} of lotes){
   const d=g.position.distanceToSquared(cam.position);
   g.visible=d<(eco?198:319)**2;
   if(!g.visible)continue;
   const perto=d<(eco?60:94)**2;
   base.castShadow=d<131**2;
   if(detalhe){
    detalhe.visible=perto;
    if(perto){
     const geo=detalhe.geometry;
     geo.setDrawRange(0,d<(eco?37:51)**2?geo.index.count:longe)
    }
   }
   if(placa)placa.visible=d<(eco?145:235)**2;
   if(vidro)vidro.visible=d<(eco?117:165)**2;
   if(contato)contato.visible=perto
  }
 }
 return {montar,atualizar}
})();
