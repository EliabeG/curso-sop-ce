'use strict';
// Central de resfriamento da orla. A face externa das grelhas está em z=0.
// A animação recebe o estado térmico da missão. Não há leitura quantitativa por cor.
const central33=(()=>{
 const {PI,sin,cos}=Math,volta=2*PI,vetor=(...a)=>new T.Vector3(...a),lados=[-1,1];
 const inox=0xe4e8e1,zinco=0xb4c6cb,titanio=0x7c93a1,ardosia=0x43525e,carvao=0x213344,
       grafite=0x17232e,borracha=0x0a1019,azul=0x16435d,turquesa=0x087f88,ouro=0xffb737,
       cobre=0xb36037,branco=0xffffff;
 function textura(w,h,fn){
  const canvas=document.createElement('canvas');canvas.width=w;canvas.height=h;
  fn(canvas.getContext('2d'),w,h);
  const t=new T.CanvasTexture(canvas);t.colorSpace=T.SRGBColorSpace;t.anisotropy=4;return t
 }
 function escovado(c,w,h){
  let s=137;
  function valor(){s=(Math.imul(1664525,s)+1013904223)>>>0;return s/4294967296}
  c.fillStyle='#e4e9eb';c.fillRect(0,0,w,h);
  for(let i=0;i<3000;i++){
   c.fillStyle=valor()<.6?'#303e4e18':'#ffffff78';
   c.fillRect(w*valor(),h*valor(),4+valor()*88,.25+.85*valor())
  }
 }
 function arte(c,w){
  c.fillStyle='#071c2a';c.fillRect(0,0,w,1024);
  c.textAlign='center';c.textBaseline='middle';
  for(let k=0;k<3;k++){
   c.save();c.translate(0,245*k);
   c.fillStyle='#163a4d';c.fillRect(8,8,w-16,229);
   c.fillStyle='#091d2f';c.fillRect(14,14,w-28,217);
   c.fillStyle='#ffc054';c.fillRect(19,19,241,207);
   c.fillStyle='#041927';c.font='900 219px "Arial Black",Arial';c.fillText('ABC'[k],140,135,215);
   c.fillStyle='#f2f8f7';c.font='900 204px "Arial Black",Arial';c.fillText('0'+(k+1),849,135,281);
   c.fillStyle='#8ffaea';c.font='900 77px Arial';c.fillText('CENTRAL',478,90,350);
   c.fillStyle='#f0f3ef';c.font='900 66px Arial';c.fillText('TÉRMICA',478,163,334);
   c.fillStyle='#48707a';c.fillRect(689,52,7,138);
   c.restore()
  }
  c.save();c.translate(0,746);c.fillStyle='#ffb327';c.fillRect(0,0,w,125);c.fillStyle='#101823';
  c.transform(1,0,-.57,1,0,0);for(let j=0;j<9;j++)c.fillRect(128*j,0,67,125);
  c.restore();c.translate(0,891);c.fillStyle='#294250';c.fillRect(0,0,w,128);
  c.fillStyle='#d2dfe0';c.font='bold 94px Arial';c.fillText('COSTA CLARA',512,70,845);
  for(const x of [42,982]){c.fillStyle='#5ee5ce';c.fillRect(x-12,24,24,80)}
 }
 function apoio(){
  // Oclusão sob os três chassis, com contato mais escuro nas doze sapatas.
  const w=256,h=128,dados=new Uint8Array(w*h*4);
  function borda(v){const q=Math.min(1,Math.max(0,v));return q*q*(3-2*q)}
  for(let i=0;i<w*h;i++){
   const x=Math.abs(((i%w+.5)/w-.5)*13);
   const z=.145-5.14*(Math.floor(i/w)+.5)/h;
   const bordas=borda((6.5-x)/.965)*borda((.145-z)/.484)*borda((z+4.995)/.81);
   const dx=(Math.abs(x-(x<2?0:4))-1.656)/.405;
   const dz=(z+(z< -2.4?4.223:.562))/.393;
   const pe=Math.exp(-1.23*(dx*dx+dz*dz));
   const alfa=1-(1-.74*bordas)*(1-.96*pe);
   dados.set([255,255,255,Math.round(alfa*255)],4*i)
  }
  const map=new T.DataTexture(dados,w,h);
  map.magFilter=map.minFilter=T.LinearFilter;map.needsUpdate=true;
  return new T.MeshBasicMaterial({name:'Contato',color:0x140f1a,map,transparent:true,depthWrite:false})
 }
 function criar(){
  const raiz=new T.Group();raiz.name='Central de resfriamento';
  const dia=typeof envMap==='undefined'?null:envMap,escuro=typeof envNoite==='undefined'?dia:envNoite;
  const aco=new T.MeshPhongMaterial({name:'Aço escovado',vertexColors:true,map:textura(256,256,escovado),envMap:dia,
    combine:T.MixOperation,reflectivity:.17,shininess:58,specular:0x91a8b7}),
   tinta=new T.MeshPhongMaterial({name:'Esmalte',vertexColors:true,shininess:28,specular:0x354247}),
   luz=new T.MeshBasicMaterial({name:'Balizas',vertexColors:true,toneMapped:false}),
   placa=new T.MeshBasicMaterial({name:'Sinalização',map:textura(1024,1024,arte),toneMapped:false}),
   ventoinha=new T.MeshPhongMaterial({name:'Ventoinha',vertexColors:true,shininess:46,specular:0x7b8083,side:T.DoubleSide}),
   lote=new Map(),m=new T.Matrix4(),mn=new T.Matrix3(),quat=new T.Quaternion(),
   p=vetor(),n=vetor(),cor=new T.Color(),yAlto=vetor(0,1,0),frente=[PI/2,0,0];
  const cubo=new T.BoxGeometry(),circular=new Map();
  // Reúnem-se as ferragens fixas dos três módulos por acabamento, preservando
  // apenas os conjuntos de movimento e resposta térmica independentes.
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
  function painel(x,y,z,w,h,topo,altura,angulo=0){
   const {pos,nor,rgb,ix,uv}=banco(placa,raiz),base=pos.length/3;
   for(const [s,k] of [[-1,-1],[1,-1],[1,1],[-1,1]]){
    pos.push(x+s*w*.5*cos(angulo),y+k*h*.5,z-s*w*.5*sin(angulo));nor.push(sin(angulo),0,cos(angulo));
    rgb.push(1,1,1);uv.push(s<0?.003:.997,1-(topo+(k<0?altura:0))/1024)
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
    obj.name=mat.name;obj.castShadow=obj.receiveShadow=mat===aco||mat===tinta;pai.add(obj)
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
  const modulos=[];
  const aro=new T.TorusGeometry(1.18,.035,6,48);
  const pa=new T.Shape();
  pa.moveTo(-.09,.17);pa.quadraticCurveTo(-.24,.75,.16,1.08);
  pa.lineTo(.43,1.01);pa.quadraticCurveTo(.08,.6,.14,.15);pa.lineTo(-.09,.17);
  const lamina=new T.ShapeGeometry(pa,6);
  function radiador(x,k){
   const nome='ABC'[k],rotor=new T.Group();
   rotor.name='Rotor '+nome;rotor.position.set(x,2.85,-.146);raiz.add(rotor);
   const emissor=nome=>new T.MeshBasicMaterial({name:nome,vertexColors:true,toneMapped:false});
   const grade=emissor('Grelha '+nome),marca=emissor('Sinal '+nome);
   modulos.push({rotor,grade,marca});
   // Núcleo, hélice, tubo coletor e quinze aletas. O giro fica atrás do plano de impacto.
   caixa(0x595959,x,2.85,-.32,2.6,2.6,.18,null,grade);
   cilindro(0x777777,x,2.85,-.222,1.18,.022,grade,48,frente);
   somar(aro,zinco,x,2.85,-.092,1,1,1);
   for(let i=0;i<8;i++){
    const r=[0,0,i*volta/8];
    somar(lamina,carvao,0,0,0,1,1,1,r,ventoinha,rotor);
    somar(lamina,titanio,0,0,.007,.85,.94,1,r,ventoinha,rotor)
   }
   cilindro(ardosia,x,2.85,-.121,.27,.133,tinta,20,frente);
   cilindro(inox,x,2.85,-.089,.166,.084,aco,16,frente);
   for(let j=-7;j<=7;j++){
    const y=2.85+j*2.6/15;
    caixa(branco,x,y,-.022,2.6,.078,.044,null,grade);
    caixa(0xb6b6b6,x,y-.048,-.025,2.6,.018,.04,null,grade)
   }
   for(const s of lados){
    const y=2.85+1.389*s,u=x+s*1.389;
    caixa(zinco,u,2.85,-.164,.178,2.60,.38);
    caixa(inox,x,y,-.166,2.956,.178,.39);
    caixa(grafite,x+s*1.32,2.85,.038,.036,2.6,.038,null,tinta);
    caixa(grafite,x,2.85+s*1.32,.04,2.674,.036,.039,null,tinta);
    for(const b of lados){
     const j=x+b*1.406;
     caixa(branco,j,2.85+s*1.157,.076,.109,.614,.077,null,marca);
     caixa(branco,x+b*1.102,2.85+s*1.409,.076,.497,.109,.077,null,marca);
     for(const v of [.36,.72]){
      cilindro(ardosia,x+b*1.403,2.85+v*s,.044,.036,.036,aco,6,frente);
      cilindro(ardosia,x+b*v,y,.045,.036,.036,aco,6,frente)
     }
    }
   }
  }
  function estrutura(x,k){
   // Longarinas, quatro sapatas de nivelamento e tampa com abas de chuva.
   caixa(grafite,x,.455,-2.31,3.81,.325,4.52,null,tinta);
   caixa(azul,x,2.79,-2.37,3.56,4.35,3.93,null,tinta);
   caixa(ardosia,x,4.966,-2.27,3.82,.191,4.467);
   caixa(zinco,x,5.074,-2.27,3.84,.068,4.5);
   caixa(carvao,x,2.79,-.32,3.66,4.331,.19,null,tinta);
   for(const s of lados){
    const j=x+s*1.656;
    for(const z of [-.562,-4.223]){
     cilindro(borracha,j,0.043,z,.229,.086,tinta,12);
     cilindro(zinco,j,.115,z,.196,.063,aco,12);
     cilindro(ardosia,j,.243,z,.131,.203);
     caixa(zinco,x+s*1.754,2.79,z,.24,4.387,.251);
     caixa(titanio,x+s*1.754,.781,z,.29,.406,.35)
    }
    caixa(zinco,x+s*1.838,2.79,-2.335,.108,4.39,.164);
    caixa(turquesa,j,2.84,-.115,.305,4.446,.23,null,tinta);
    caixa(ardosia,j,2.85,.017,.205,2.834,.042);
    for(const v of lados){
     caixa(grafite,j,2.85+v*1.335,.045,.195,.343,.062,null,tinta);
     caixa(0xffbf4d,j,2.85+v*1.335,.083,.107,.243,.048,null,luz)
    }
    // Ramal da válvula e abraçadeiras na frente do equipamento.
    cilindro(cobre,j,2.85,.067,.055,2.401,aco,10);
    for(const v of [-1,-.5,.5,1])cilindro(zinco,j,2.85+v,.065,.078,.086);
    caixa(inox,j,4.70,.024,.19,.37,.05);
    caixa(0xfea025,j,4.70,.061,.133,.28,.051,null,luz);
    caixa(titanio,j,.875,-.045,.19,.51,.12);
    for(const y of [.725,1.03])cilindro(carvao,j,y,.033,.052,.052,tinta,6,frente)
   }
   caixa(zinco,x,4.679,-.107,2.95,.712,.298);
   painel(x,4.679,.048,2.88,.674,k*245+2,241);
   painel(x,.463,-.044,3.63,.251,749,118);
   caixa(azul,x,.978,-.134,2.983,.693,.24,null,tinta);
   for(const s of lados){
    const j=x+s*.956;
    caixa(grafite,j,.987,.001,.992,.464,.083,null,tinta);
    for(let b=-2;b<=2;b++)caixa(titanio,j,.986+.078*b,.065,.877,.032,.093,[-.216,0,0])
   }
   caixa(ardosia,x,.987,.011,.669,.487,.103);
   for(const s of lados){
    cilindro(grafite,x+.154*s,.99,.068,.125,.089,tinta,12,frente);
    cilindro(s>0?turquesa:ouro,x+.154*s,.99,.117,.092,.032,tinta,10,frente)
   }
   // Porta de manutenção e serpentinas traseiras.
   caixa(ardosia,x,2.775,-4.364,3.324,4.012,.145);
   caixa(grafite,x,2.894,-4.463,2.85,3.138,.121,null,tinta);
   for(let a=0;a<13;a++)caixa(titanio,x,1.57+a*.224,-4.55,2.694,.085,.175,[.26,0,0]);
   for(const b of lados){
    const j=x+b*1.412;
    cilindro(cobre,j,2.846,-4.631,.098,3.55);
    for(let r=0;r<4;r++)cilindro(zinco,j,1.28+r*1.05,-4.63,.126,.13);
    tubo(cobre,[[j,1.11,-4.63],[j,.919,-4.585],[j,.844,-4.4],[j,.839,-4.24]],.097,aco,7);
    tubo(cobre,[[j,4.578,-4.63],[j,4.745,-4.59],[j,4.811,-4.41],[j,4.81,-4.23]],.097,aco,7)
   }
   painel(x,.466,-4.583,3.63,.25,749,118,PI);
   painel(x,4.672,-4.444,2.22,.251,894,119,PI)
  }
  function lateral(s){
   const x=s*5.84;
   for(const z of [-1.43,-3.224]){
    caixa(ardosia,x,2.799,z,.103,3.962,1.533);
    caixa(zinco,x+s*.058,2.816,z,.035,3.801,1.413);
    for(let i=0;i<10;i++)caixa(carvao,x+s*.087,1.132+i*.108,z,.044,.051,1.115);
    painel(x+s*.079,4.109,z,1.25,.17,749,118,s*PI/2)
   }
   for(const z of [-1.76,-1.027]){
    const j=s*6.228;
    for(const y of [.77,2.874,4.814])barra(ardosia,[x,y,z],[j,y,z],.05);
    barra(ouro,[j,.263,z],[j,5.747,z],.046,tinta);
    tubo(ouro,[[j,5.727,z],[j-.04*s,5.865,z],[j-.201*s,5.948,z],[j-.39*s,5.943,z],[j-.52*s,5.722,z],[j-.52*s,5.061,z]],.046,tinta,13)
   }
   for(let i=0;i<16;i++)barra(zinco,[s*6.225,.381+i*.321,-1.765],[s*6.225,.381+i*.321,-1.023],.039);
   tubo(cobre,[[x,2.719,-3.327],[x+s*.392,2.719,-3.327],[x+s*.528,2.956,-3.327],
    [x+s*.53,4.905,-3.327],[x+s*.465,5.281,-3.327],[x+s*.203,5.506,-3.327],[s*4.536,5.505,-3.327]],.13,aco,26);
   for(const y of [3.083,4.766]){
    cilindro(titanio,x+s*.528,y,-3.327,.184,.14);
    barra(ardosia,[x,y,-3.327],[x+s*.455,y,-3.327],.07)
   }
  }
  function cobertura(x,k){
   // Caixas de ventilação, coletores de ar, dutos e guarda-corpo.
   caixa(ardosia,x,5.21,-2.762,2.971,.272,2.564);
   caixa(zinco,x,5.464,-2.679,2.688,.581,2.165);
   caixa(grafite,x,5.507,-1.587,2.339,.369,.042,null,tinta);
   for(let j=-1;j<=1;j++)caixa(titanio,x,5.503+j*.095,-1.533,2.22,.041,.058);
   if(k===1){
    cilindro(turquesa,x,5.875,-2.542,.888,.788,tinta,24);
    for(const y of [5.858,6.225])cilindro(zinco,x,y,-2.542,.947,.098,aco,24);
    cilindro(grafite,x,6.286,-2.542,.837,.053,tinta,24);
    for(let i=-4;i<=4;i++)caixa(ardosia,x,6.343,-2.542+i*.147,2*Math.sqrt(.679-.0216*i*i),.062,.056)
   }else for(const b of lados){
    const j=x+b*.607,h=6.115-.116*b;
    cilindro(ardosia,j,5.788,-2.639,.533,.192,aco,20);
    cilindro(zinco,j,5.954-.058*b,-2.639,.424,.396-.116*b,aco,20);
    cilindro(grafite,j,h+.077,-2.639,.433,.211,tinta,20);
    cilindro(inox,j,h+.211,-2.639,.554,.084,aco,20);
    cilindro(titanio,j,h+.283,-2.639,.442,.077,aco,20)
   }
   for(const s of lados){
    const j=x+s*1.48;
    tubo(zinco,[[x+s*.883,5.182,-.892],[x+s*.897,5.475,-.892],
     [x+s*1.178,5.706,-.892],[j,5.614,-.911],[j,5.158,-.927]],.126,aco,19);
    for(const a of [-.797,-4.066]){
     const y=a===-.797?5.176:5.934;
     cilindro(carvao,j,y,a,.149,.131,tinta);
     cilindro(0xff9526,j,y+.156,a,.117,.198,luz,12);
     cilindro(0xffec9b,j,y+.163,a,.122,.065,luz,12)
    }
    cilindro(ouro,j,5.511,-4.066,.042,.831,tinta)
   }
   for(const y of [5.346,5.767])barra(ouro,[x-1.48,y,-4.066],[x+1.48,y,-4.066],.033,tinta)
  }
  for(let i=0;i<3;i++){
   const x=4*(i-1);estrutura(x,i);radiador(x,i);cobertura(x,i)
  }
  for(const s of lados)lateral(s);
  const piso=new T.PlaneGeometry(13,5.14);
  somar(piso,branco,0,.036,-2.425,1,1,1,[-PI/2,0,0],apoio());
  unir();aro.dispose();lamina.dispose();piso.dispose();
  const frio=new T.Color(0x3bb9ff),morno=new T.Color(0xffcf64),quente=new T.Color(0xff5a14);
  let ultimo=null;
  function atualizar(t,{calor=[1,1,1],ativo=-1,noite=false,reduzido=false}={}){
   const dt=ultimo==null?0:Math.max(0,Math.min(.25,t-ultimo));ultimo=t;
   aco.envMap=noite?escuro:dia;
   luz.color.setScalar(noite?1:.89);
   for(let i=0;i<3;i++){
    const {grade,marca,rotor}=modulos[i],q=Math.max(0,Math.min(1,calor[i]));
    if(q<.5)grade.color.lerpColors(frio,morno,q*2);
    else grade.color.lerpColors(morno,quente,q*2-1);
    marca.color.set(i===ativo?0x55ffce:0x294359);
    if(!reduzido)rotor.rotation.z=(rotor.rotation.z+dt*(.53+q*2.44))%volta
   }
  }
  atualizar(0);ultimo=null;
  return {raiz,atualizar}
 }
 return {criar}
})();
