'use strict';
// Armazém do cais · bancada de gases. Frente +Z. O painel recebe as unidades do exercício.
// Modelo visual, sem conversão de dimensões, contagem ou tempo de animação em medições.
const cilindro32=(()=>{
 const {PI,sin,cos}=Math,volta=PI*2,vetor=(...a)=>new T.Vector3(...a);
 const inox=0xe1ebf3,cromo=0xc1cfd8,titanio=0x889cab,pedra=0x485461,borracha=0x101824,
       petroleo=0x0a3545,esmalte=0x075973,azul=0x10ccce,ouro=0xe99146,preto=0x061123;
 function criar(){
  const raiz=new T.Group();raiz.name='Armazém do cais · cilindro de gás';
  function grupo(nome,pai=raiz){
   const g=new T.Group();g.name=nome;pai.add(g);return g
  }
  const xC=-.48,base=.42,curso=1.65,rInterno=.738,xP=.91,yP=1.92;
  const embolo=grupo('Êmbolo'),ponteiro=grupo('Agulha'),camisa=grupo('Manta térmica');
  const luzTermica=new T.MeshBasicMaterial({toneMapped:false});
  const aco=new T.MeshStandardMaterial({vertexColors:true,metalness:.88,roughness:.245}),
        polido=new T.MeshStandardMaterial({vertexColors:true,metalness:.94,roughness:.135}),
        tinta=new T.MeshStandardMaterial({vertexColors:true,metalness:.38,roughness:.39}),
        seco=new T.MeshStandardMaterial({vertexColors:true,metalness:.14,roughness:.67}),
        luz=new T.MeshBasicMaterial({vertexColors:true,toneMapped:false}),
        lote=new Map(),m=new T.Matrix4(),mn=new T.Matrix3(),quat=new T.Quaternion(),
        p=vetor(),n=vetor(),cor=new T.Color();
  const cubo=new T.BoxGeometry(),circular=new Map();
  // Fusão das peças rígidas de cada conjunto por acabamento.
  function somar(g,c,x,y,z,w,h,d,r,mat=aco,pai=raiz){
   const chave=pai.id+'_'+mat.id;
   if(!lote.has(chave))lote.set(chave,{pai,mat,pos:[],nor:[],rgb:[],ix:[]});
   const {pos,nor,rgb,ix}=lote.get(chave),base=pos.length/3,{position,normal}=g.attributes;
   m.compose(vetor(x,y,z),r?.isQuaternion?r:quat.setFromEuler(new T.Euler(...(r||[0,0,0]))),vetor(w,h,d));
   mn.getNormalMatrix(m);cor.set(c);
   for(let i=0;i<position.count;i++){
    p.fromBufferAttribute(position,i).applyMatrix4(m);n.fromBufferAttribute(normal,i).applyNormalMatrix(mn);
    pos.push(p.x,p.y,p.z);nor.push(n.x,n.y,n.z);rgb.push(cor.r,cor.g,cor.b)
   }
   if(g.index)for(const j of g.index.array)ix.push(base+j);
   else for(let i=0;i<position.count;i++)ix.push(base+i)
  }
  function unir(){
   for(const {pai,mat,pos,nor,rgb,ix} of lote.values()){
    const g=new T.BufferGeometry();
    for(const [nome,dados] of [['position',pos],['normal',nor],['color',rgb]])g.setAttribute(nome,new T.Float32BufferAttribute(dados,3));
    g.setIndex(ix);g.computeBoundingSphere();
    const obj=new T.Mesh(g,mat);
    obj.name=pai.name+' · '+(mat===aco?'inox':mat===tinta?'acabamento':mat===polido?'polido':mat===seco?'juntas':mat===luzTermica?'LED':'detalhes');
    obj.castShadow=obj.receiveShadow=mat!==luz&&mat!==luzTermica;pai.add(obj)
   }
   lote.clear();cubo.dispose();for(const g of circular.values())g.dispose();circular.clear()
  }
  const caixa=(...arg)=>somar(cubo,...arg);
  function cilindro(c,x,y,z,r,h,mat=aco,N=24,ang=null,pai=raiz){
   if(!circular.has(N))circular.set(N,new T.CylinderGeometry(1,1,1,N));
   somar(circular.get(N),c,x,y,z,r,h,r,ang,mat,pai)
  }
  function tubo(c,pontos,r,mat,N=18,pai){
   const caminho=new T.CatmullRomCurve3(pontos.map(v=>vetor(...v)));
   const g=new T.TubeGeometry(caminho,N,r,10,false);
   somar(g,c,0,0,0,1,1,1,null,mat,pai);g.dispose()
  }
  function voltaPerfil(c,pts,mat,pai=raiz,inicio=0,arc=volta,N=72,x=0,z=0){
   const g=new T.LatheGeometry(pts.map(([r,y])=>new T.Vector2(r,y)),N,inicio,arc);
   somar(g,c,x,0,z,1,1,1,null,mat,pai);g.dispose()
  }
  function arco(c,y,r,h,mat,pai=raiz,N=72){
   const k=Math.min(.007,h*.2),a=y-h/2,b=y+h/2;
   voltaPerfil(c,[[r-.031,a],[r-k,a],[r,a+k],[r,b-k],[r-k,b],[r-.031,b]],mat,pai,0,volta,N,xC)
  }
  function quadro(c,x,y,z,w,h,d,r,mat,deitado=false){
   const b=Math.min(.01,d*.18),forma=new T.Shape(),l=w/2-b,s=h/2-b;
   forma.moveTo(l-r,-s);forma.quadraticCurveTo(l,-s,l,-s+r);forma.lineTo(l,s-r);
   forma.quadraticCurveTo(l,s,l-r,s);forma.lineTo(-l+r,s);forma.quadraticCurveTo(-l,s,-l,s-r);
   forma.lineTo(-l,-s+r);forma.quadraticCurveTo(-l,-s,-l+r,-s);forma.closePath();
   const g=new T.ExtrudeGeometry(forma,{depth:d-2*b,curveSegments:5,bevelSize:b,bevelThickness:b,bevelSegments:2});
   g.translate(0,0,b-d*.5);somar(g,c,x,y,z,1,1,1,deitado?[-PI/2,0,0]:null,mat);g.dispose()
  }
  // Bancada com isoladores de vibração, juntas, grelha de ventilação e ilhós.
  for(const s of [-1,1])for(const lado of [-1,1]){
   const x=1.214*s,z=.72*lado;
   cilindro(borracha,x,.037,z,.103,.074,seco,24);
   cilindro(titanio,x,.08,z,.099,.036,polido,24);
  }
  quadro(petroleo,0,.122,0,2.865,1.816,.106,.148,tinta,true);
  quadro(azul,0,.143,0,2.871,1.821,.012,.147,luz,true);
  quadro(titanio,0,.192,0,2.88,1.83,.054,.146,aco,true);
  quadro(0x163b4d,0,.221,0,2.821,1.767,.029,.128,tinta,true);
  for(let k=0;k<9;k++)caixa(preto,.55+k*.076,.238,.701,.033,.007,.157,null,seco);
  for(const lado of [-1,1])for(const s of [-1,1]){
   const x=lado*1.304,z=.735*s;
   cilindro(cromo,x,.241,z,.044,.019,aco,16);
   cilindro(pedra,x,.257,z,.024,.02,aco,6)
  }
  // Chapa aquecedora e virola inferior.
  cilindro(pedra,xC,.251,0,.887,.054,aco,72);
  arco(inox,.276,.894,.032,polido);
  cilindro(borracha,xC,.329,0,.814,.103,seco,72);
  for(const y of [.299,.331,.363])arco(ouro,y,.821,.016,aco);
  for(const y of [.315,.347])arco(inox,y,.817,.013,luzTermica,camisa);
  cilindro(titanio,xC,.395,0,.813,.042,aco,72);
  arco(inox,.392,.829,.026,polido);
  cilindro(petroleo,xC,.4165,0,rInterno,.007,tinta,72);
  const laterais=[-1,1].flatMap(s=>[1.155*s,2.36*s]);
  for(const a of laterais){
   const x=xC+.842*sin(a),z=.842*cos(a);
   cilindro(pedra,x,.322,z,.039,.105,aco,10);
   cilindro(inox,x,.376,z,.056,.052,polido,16);
   cilindro(cromo,x,1.36,z,.024,1.986,polido,16);
   cilindro(pedra,x,2.29,z,.051,.069,aco,12);
   cilindro(titanio,x,2.391,z,.052,.061,polido,16);
   cilindro(pedra,x,2.432,z,.035,.026,aco,6)
  }
  // Graduação sem números. A escala quantitativa pertence à interface.
  const ang=-.856;
  for(let j=0;j<=40;j++){
   const x=xC+.768*sin(ang),z=.768*cos(ang);
   caixa(j%5?0x7ba2ad:0xe7fffb,x,base+curso*j/40,z,j%5?.039:.103,j%5?.006:.009,.008,[0,ang,0],luz)
  }
  // Tampa, tirantes e guia de uma haste telescópica de cinco estágios.
  cilindro(pedra,xC,2.313,0,.797,.051,aco,72);
  arco(titanio,2.329,.849,.065,aco);
  cilindro(cromo,xC,2.363,0,.818,.036,polido,72);
  cilindro(esmalte,xC,2.398,0,.621,.053,tinta,64);
  arco(inox,2.409,.625,.019,polido);
  for(let j=0;j<18;j++){
   const a=(j+.5)*volta/18;
   cilindro(inox,xC+.496*sin(a),2.427,.496*cos(a),.033,.032,aco,6)
  }
  cilindro(titanio,xC,2.456,0,.37,.079,aco,48);
  arco(ouro,2.469,.375,.017,aco,raiz,48);
  cilindro(petroleo,xC,2.627,0,.277,.296,tinta,48);
  for(let j=0;j<20;j++){
   const a=j*volta/20;
   caixa(esmalte,xC+.274*sin(a),2.626,.274*cos(a),.042,.239,.044,[0,a,0],tinta)
  }
  cilindro(inox,xC,2.798,0,.297,.053,polido,48);
  cilindro(pedra,xC,2.867,0,.166,.112,aco,24);
  cilindro(petroleo,xC,2.922,0,.196,.048,tinta,48);
  cilindro(0xfd652e,xC,2.97,0,.127,.06,tinta,36);
  const haste=[];
  for(let i=0;i<5;i++){
   const r=.056+i*.032,g=grupo('Haste '+i);haste.push(g);
   cilindro(i%2?inox:cromo,xC,.2,0,r,.4,polido,32,null,g);
   cilindro(pedra,xC,.025,0,r+.013,.026,polido,32,null,g);
   cilindro(titanio,xC,.064,0,r+.007,.019,polido,32,null,g)
  }
  // A face plana inferior do êmbolo está na cota y=0 de seu grupo.
  cilindro(inox,xC,.03,0,.735,.06,aco,72,null,embolo);
  cilindro(borracha,xC,.082,0,.737,.064,seco,72,null,embolo);
  cilindro(inox,xC,.139,0,.734,.054,polido,72,null,embolo);
  arco(azul,.083,rInterno,.019,luz,embolo);
  cilindro(titanio,xC,.174,0,.257,.028,aco,32,null,embolo);
  for(let j=0;j<8;j++){
   const a=j*volta/8;
   cilindro(pedra,xC+.589*sin(a),.177,.589*cos(a),.032,.023,aco,6,null,embolo)
  }
  // Manômetro com tomada de pressão na base. A agulha some quando p é incógnita.
  const frente=[PI/2,0,0];
  quadro(petroleo,xP,.315,.04,.872,.79,.152,.137,tinta,true);
  quadro(cromo,xP,.386,.04,.807,.661,.045,.102,aco,true);
  quadro(titanio,xP,.942,.034,.593,1.117,.287,.069,aco);
  quadro(esmalte,xP,1.341,.091,.466,1.829,.264,.071,tinta);
  tubo(ouro,[[xC+.794,.467,0],[.544,.467,0],[.609,.472,-.012],[.623,.483,-.167],[.658,.508,-.362],[.796,.515,-.394],[1.01,.53,-.393],[1.05,.741,-.392],[1.054,1.73,-.361],[1.036,1.856,-.309],[.95,1.923,-.204],[xP,yP,.084]],.037,aco,44);
  cilindro(ouro,.344,.467,0,.061,.135,aco,6,[0,0,PI/2]);
  cilindro(inox,.413,.467,0,.057,.035,polido,16,[0,0,PI/2]);
  cilindro(titanio,1.054,1.113,-.372,.054,.073,polido,10);
  cilindro(pedra,xP,yP,-.026,.092,.157,aco,6,frente);
  cilindro(cromo,xP,yP,.161,.342,.275,aco,42,frente);
  for(const [r,z,h,c,mat] of [[.453,.279,.148,pedra,aco],[.493,.336,.105,petroleo,tinta],[.481,.407,.055,inox,polido],[.454,.45,.041,cromo,aco],[.434,.477,.033,preto,seco]]){
   cilindro(c,xP,yP,z,r,h,mat,72,frente)
  }
  function painel(nome,x,y,z,w,h,W,H){
   const tela=document.createElement('canvas');tela.width=W;tela.height=H;
   const mapa=new T.CanvasTexture(tela);mapa.colorSpace=T.SRGBColorSpace;mapa.anisotropy=4;
   const obj=new T.Mesh(new T.PlaneGeometry(w,h),new T.MeshBasicMaterial({map:mapa,toneMapped:false,alphaTest:.55}));
   obj.name=nome;obj.position.set(x,y,z);raiz.add(obj);
   return {mapa,c:tela.getContext('2d')}
  }
  const aEscala=f=>(f-.5)*PI*1.5;
  const {c:dial,mapa:escala}=painel('Manômetro',xP,yP,.495,.834,.834,640,640);
  dial.translate(320,320);dial.fillStyle='#eaf5ec';dial.beginPath();dial.arc(0,0,320,0,volta);dial.fill();
  dial.beginPath();dial.strokeStyle='#12465b';dial.lineWidth=6;dial.arc(0,0,295,aEscala(0)-PI/2,aEscala(1)-PI/2);dial.stroke();
  for(let i=0;i<=60;i++){
   dial.save();dial.rotate(aEscala(i/60));
   dial.fillStyle=i%5?'#467080':'#072533';dial.fillRect(i%5?-3:-6,-285,i%5?6:12,i%5?23:51);dial.restore()
  }
  dial.font='900 63px Arial';dial.textAlign='center';
  dial.fillStyle='#12797f';dial.fillRect(-60,201,120,9);
  ponteiro.position.set(xP,yP,.511);
  caixa(0xdd3514,0,.137,0,.026,.406,.017,null,luz,ponteiro);
  caixa(0xf5431f,0,-.068,0,.053,.128,.026,null,luz,ponteiro);
  cilindro(titanio,xP,yP,.529,.061,.059,aco,24,frente);
  cilindro(preto,xP,yP,.564,.046,.013,seco,24,frente);
  cilindro(cromo,xP,yP,.577,.022,.021,polido,16,frente);
  // Leitor digital. O texto já vem formatado pelo caso selecionado.
  quadro(titanio,xP,1.011,.296,1.046,.624,.286,.087,aco);
  quadro(petroleo,xP,1.021,.427,1.01,.583,.1,.063,tinta);
  quadro(preto,xP,1.074,.471,.949,.361,.043,.037,seco);
  const {mapa,c}=painel('Leitura digital',xP,1.074,.496,.919,.319,768,266);
  c.textAlign='center';c.textBaseline='middle';
  let textoAnterior=null,grandezaAnterior=null;
  function ler(texto){
   if(textoAnterior===texto)return;
   // Fora do ensaio de pressão absoluta, o indicador repete a grandeza do visor.
   const chave=texto.replace(/\s/g,'');
   const grandeza=chave.startsWith('T₂/T₁')?'T₂/T₁':chave.startsWith('T')?'T':
    chave.startsWith('p₂/p₁')?'p₂/p₁':chave.startsWith('pV')?'pV':'p abs';
   if(grandezaAnterior!==grandeza){
    grandezaAnterior=grandeza;
    dial.fillStyle='#eaf5ec';dial.fillRect(-143,109,286,89);
    dial.fillStyle='#0c3142';dial.fillText(grandeza,0,174,268);
    escala.needsUpdate=true
   }
   textoAnterior=texto;c.fillStyle='#051523';c.fillRect(0,0,768,266);
   c.fillStyle='#75ffdb';c.font='bold '+(texto.length<8?170:133)+'px Arial';
   c.fillText(texto,384,136,740);mapa.needsUpdate=true
  }
  for(let j=0;j<5;j++)caixa(borracha,.57+j*.076,.805,.478,.044,.037,.019,null,seco);
  caixa(azul,1.125,.803,.483,.156,.028,.011,null,luz);
  for(const s of [-1,1]){
   cilindro(inox,xP+.433*s,.799,.474,.026,.021,aco,6,frente);
   cilindro(borracha,xP+.32*s,.448,.016,.046,.079,seco,18);
   cilindro(inox,xP+.32*s,.468,.016,.03,.066,polido,12)
  }
  tubo(borracha,[[.961,.934,.232],[1.271,.789,.219],[1.338,.678,-.016],[1.322,.461,-.36],[1.145,.287,-.565],[.416,.282,-.682],[-.239,.281,-.748]],.028,seco,25);
  tubo(borracha,[[xC,2.649,-.25],[xC,2.622,-.531],[xC,2.513,-.773],[xC,2.444,-.839],[xC,1.447,-.864],[xC,.53,-.849],[xC,.313,-.794]],.021,seco,26);
  // Vidro translúcido. O gradiente alongado simula os reflexos verticais da bancada.
  const materialVidro=new T.ShaderMaterial({
   transparent:true,depthWrite:false,side:T.DoubleSide,
   vertexShader:`varying vec3 normalCam,eye;
    void main(){
     vec4 mv=modelViewMatrix*vec4(position,1.);
     normalCam=normalMatrix*normal;eye=-mv.xyz;
     gl_Position=projectionMatrix*mv;
    }`,
   fragmentShader:`varying vec3 normalCam,eye;
    void main(){
     vec3 n=normalize(normalCam),v=normalize(eye);
     float borda=pow(max(0.,1.-abs(dot(n,v))),2.);
     float luz1=pow(max(0.,dot(n,normalize(vec3(-.51,.015,.851)))),84.);
     float luz2=pow(max(0.,dot(n,normalize(vec3(.78,.005,.59)))),203.);
     float luz=clamp(luz1+.9*luz2,0.,1.);
     vec3 vidro=mix(vec3(.013,.33,.46),vec3(.8,1.,1.),clamp(.84*borda+luz,0.,1.));
     gl_FragColor=vec4(vidro,gl_FrontFacing?.049+borda*.53+luz*.196:.29+borda*.36);
     #include <tonemapping_fragment>
     #include <colorspace_fragment>
    }`
  });
  const gVidro=new T.CylinderGeometry(.764,.764,1.878,80,1,true);
  const cristal=new T.Mesh(gVidro,materialVidro);cristal.name='Camisa transparente';cristal.renderOrder=2;
  cristal.position.set(xC,1.355,0);raiz.add(cristal);
  // Forro traseiro de contraste e bordas lapidadas.
  voltaPerfil(0x082639,[[.769,2.289],[.769,.419]],seco,raiz,PI*.583,PI*.834,46,xC);
  voltaPerfil(petroleo,[[.782,.419],[.782,2.289]],tinta,raiz,PI*.583,PI*.834,46,xC);
  for(const lado of [-1,1]){
   cilindro(cromo,xC+lado*.748,1.358,-.202,.013,1.862,polido,12);
   cilindro(0x78d4ea,xC+lado*.733,1.356,-.201,.007,1.869,luz,8)
  }
  unir();
  // Cada ponto representa uma amostra do gás. Trajetórias livres com reflexão
  // especular em cordas sucessivas do disco e vaivém entre fundo e êmbolo.
  // As posições são ilustrativas. A pressão é fornecida pelo modelo de equilíbrio.
  const N=72,r=.035,raio=rInterno-r-.001;
  const pontos=new T.InstancedMesh(new T.SphereGeometry(r,10,7),
   new T.MeshStandardMaterial({color:0x90eeff,emissive:0x1391dd,emissiveIntensity:.73,roughness:.22,metalness:.14}),N);
  pontos.name='Amostra de gás';pontos.instanceMatrix.setUsage(T.DynamicDrawUsage);pontos.frustumCulled=false;raiz.add(pontos);
  const fn=x=>x-Math.floor(x);
  const trajetorias=Array.from({length:N},(_,i)=>{
   const delta=(i%2?1:-1)*(.673+2.463*fn(.197+i*.41421356));
   const rapido=.755+.582*fn(.127+i*.3213127),elevacao=.249+.913*fn(.097+i*.129403);
   return {a:volta*fn(i*.618033989),delta,corda:2*raio*sin(Math.abs(delta)/2),inicio:fn(i*.754877666+.203),
    nivel:2*fn(.587+i*.56984029),horizontal:rapido*cos(elevacao),vertical:rapido*sin(elevacao)}
  });
  const frio=new T.Color(0x2299ff),meio=new T.Color(0x54e5d2),quente=new T.Color(0xff5015);
  let anterior=-1,faseH=0,faseV=0,alturaAnt=0,quantidadeAnt=0;
  function atualizar(t,estado,reduzido=false){
   const {volume,velocidade,quantidade,mostrador,ponteiro:pos,termico}=estado;
   const altura=curso*volume,livre=altura-2*r,tempo=reduzido?0:t;
   embolo.position.y=base+altura;
   const inicio=embolo.position.y+.162;
   for(let i=0;i<haste.length;i++)haste[i].position.y=inicio+(2.403-inicio)*i/4;
   ponteiro.visible=pos!=null;ponteiro.rotation.z=pos==null?0:-aEscala(pos);
   luzTermica.color.copy(meio).lerp(termico<0?frio:quente,Math.abs(termico));
   ler(mostrador);
   const count=Math.round(N*quantidade);
   if(anterior===tempo&&altura===alturaAnt&&quantidade===quantidadeAnt)return;
   alturaAnt=altura;quantidadeAnt=quantidade;
   if(anterior<0||tempo<anterior){faseH=faseV=0;anterior=0}
   // Integrar a fase normalizada evita saltos ao trocar velocidade ou altura.
   const passo=(tempo-anterior)*velocidade;
   faseH+=passo;faseV+=passo/livre;anterior=tempo;
   pontos.count=count;
   for(let i=0;i<count;i++){
    const {a,delta,corda,inicio,nivel,horizontal,vertical}=trajetorias[i];
    const s=inicio+faseH*horizontal/corda,k=Math.floor(s),fracao=s-k,phi=a+k*delta;
    const x=raio*((1-fracao)*sin(phi)+fracao*sin(phi+delta));
    const z=raio*((1-fracao)*cos(phi)+fracao*cos(phi+delta));
    const y=base+r+livre*(1-Math.abs(1-(nivel+faseV*vertical)%2));
    pontos.setMatrixAt(i,m.makeTranslation(xC+x,y,z))
   }
   pontos.instanceMatrix.needsUpdate=true
  }
  atualizar(0,{volume:1,velocidade:1,quantidade:1,mostrador:'p = ?',ponteiro:null,termico:0});
  return {raiz,atualizar}
 }
 return {criar}
})();
