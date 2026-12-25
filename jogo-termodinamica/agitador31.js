'use strict';
// Café Brisa · réplica didática original para AV26, vista frontal por +Z.
// Geometria em escala visual. Tamanho, cores e velocidade não são dados de cálculo.
// O corte é um recurso de inspeção. A parede continua fechada no balanço de energia.
const agitador31=(()=>{
 const {PI,sin,cos}=Math,volta=PI*2,vetor=(...a)=>new T.Vector3(...a);
 const inox=0xe1ebf3,cromo=0xc1cfd8,titanio=0x889cab,pedra=0x485461,borracha=0x101824,
       petroleo=0x0a3545,esmalte=0x075973,azul=0x10ccce,ouro=0xe99146,preto=0x061123;
 function criar(){
  const raiz=new T.Group();raiz.name='Café Brisa · tanque agitado';
  function grupo(nome,pai=raiz){
   const g=new T.Group();g.name=nome;pai.add(g);return g
  }
  const casco=grupo('Parede frontal'),corte=grupo('Câmara em corte'),eixo=grupo('Rotor',corte),
        fluido=grupo('Mistura',corte),trabalho=grupo('Trabalho pelo eixo',corte),
        calor=grupo('Calor para o exterior',corte);
  const aco=new T.MeshStandardMaterial({vertexColors:true,metalness:.88,roughness:.245}),
        polido=new T.MeshStandardMaterial({vertexColors:true,metalness:.94,roughness:.135}),
        tinta=new T.MeshStandardMaterial({vertexColors:true,metalness:.38,roughness:.39}),
        seco=new T.MeshStandardMaterial({vertexColors:true,metalness:.14,roughness:.67}),
        luz=new T.MeshBasicMaterial({vertexColors:true,toneMapped:false}),
        lote=new Map(),m=new T.Matrix4(),mn=new T.Matrix3(),quat=new T.Quaternion(),
        p=vetor(),n=vetor(),cor=new T.Color(),yAlto=vetor(0,1,0);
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
    obj.name=pai.name+' · '+(mat===aco?'inox':mat===tinta?'acabamento':mat===polido?'polido':mat===seco?'juntas':'detalhes');
    obj.castShadow=obj.receiveShadow=mat!==luz;pai.add(obj)
   }
   lote.clear();cubo.dispose();for(const g of circular.values())g.dispose();circular.clear()
  }
  const caixa=(...arg)=>somar(cubo,...arg);
  function cilindro(c,x,y,z,r,h,mat=aco,N=24,ang=null,pai=raiz){
   if(!circular.has(N))circular.set(N,new T.CylinderGeometry(1,1,1,N));
   somar(circular.get(N),c,x,y,z,r,h,r,ang,mat,pai)
  }
  function barra(c,a,b,r,mat,N=10,pai){
   const ini=vetor(...a),dir=vetor(...b).sub(ini),tam=dir.length(),meio=ini.addScaledVector(dir,.5);
   cilindro(c,...meio.toArray(),r,tam,mat,N,quat.setFromUnitVectors(yAlto,dir.normalize()),pai)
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
  function face(c,pts,fora,mat,pai){
   const g=new T.BufferGeometry(),ix=[];
   g.setAttribute('position',new T.Float32BufferAttribute(pts.flat(),3));
   const a=vetor(...pts[1]).sub(vetor(...pts[0])),b=vetor(...pts[2]).sub(vetor(...pts[0]));
   const rev=a.cross(b).dot(vetor(...fora))<0;
   for(let i=1;i<pts.length-1;i++)ix.push(0,i+Number(rev),i+Number(!rev));
   g.setIndex(ix);g.computeVertexNormals();somar(g,c,0,0,0,1,1,1,null,mat,pai);g.dispose()
  }
  function anel(c,y,r,larg,h,mat,x=0,z=0,N=72){
   const a=y-h/2,b=y+h/2,d=Math.min(larg*.25,h*.25);
   voltaPerfil(c,[[r-larg,a],[r-d,a],[r,a+d],[r,b-d],[r-d,b],[r-larg,b]],mat,raiz,0,volta,N,x,z)
  }
  // Flange de ancoragem, isoladores e nervuras de reforço.
  cilindro(borracha,0,.021,0,1.173,.042,seco,72);
  cilindro(pedra,0,.065,0,1.18,.062,aco,72);
  anel(inox,.068,1.207,.044,.04,polido);
  cilindro(petroleo,0,.114,0,1.176,.045,tinta,72);
  anel(azul,.111,1.179,.012,.011,luz);
  cilindro(titanio,0,.147,0,1.164,.025,aco,72);
  anel(inox,.148,1.165,.045,.028,polido);
  cilindro(pedra,0,.211,0,.889,.107,aco,72);
  for(let k=0;k<12;k++){
   const a=(k+.5)*volta/12,s=sin(a),c=cos(a);
   const pt=(r,y,e)=>[r*s+e*c,y,r*c-e*s];
   for(const lado of [-1,1])face(cromo,[pt(.876,.158,lado*.013),pt(1.049,.158,lado*.013),pt(.876,.292,lado*.013)],[c*lado,0,-s*lado],aco);
   face(inox,[pt(1.049,.158,-.013),pt(1.049,.158,.013),pt(.876,.292,.013),pt(.876,.292,-.013)],[s,1,c],polido);
   cilindro(pedra,1.088*s,.169,1.088*c,.045,.019,aco,12);
   cilindro(inox,1.088*s,.19,1.088*c,.029,.025,polido,6)
  }
  cilindro(titanio,0,.286,0,.897,.078,aco,72);
  anel(inox,.287,.911,.032,.04,polido);
  anel(borracha,.316,.902,.017,.009,seco);
  // O mesmo perfil completa o vaso no modo externo ou contorna a janela de corte.
  const limite=PI/3,recipiente=[[.899,.318],[.9,.335],[.9,1.833],[.897,1.849]];
  voltaPerfil(inox,recipiente,aco,casco,-limite,2*limite,36);
  voltaPerfil(inox,recipiente,aco,raiz,limite,volta-2*limite,72);
  voltaPerfil(0x7c96a4,[[.854,1.852],[.854,.324]],aco,corte,limite,volta-2*limite,72);
  voltaPerfil(ouro,[[.854,.326],[.902,.326]],tinta,corte,-limite,2*limite,36);
  for(const s of [-1,1]){
   const a=s*limite;
   caixa(ouro,.877*sin(a),1.087,.877*cos(a),.012,1.526,.05,[0,a,0],tinta,corte);
   caixa(0xffcb80,.9*sin(a),1.087,.9*cos(a),.016,1.526,.007,[0,a,0],luz,corte)
  }
  anel(borracha,1.848,.902,.031,.021,seco);
  anel(titanio,1.872,.934,.064,.039,aco);
  anel(inox,1.895,.944,.062,.027,polido);
  cilindro(titanio,0,1.858,0,.899,.022,aco,72);
  voltaPerfil(inox,[[.907,1.879],[.906,1.913],[.898,1.938],[.879,1.957],[.77,1.994],[.61,2.032],[.42,2.07],[.21,2.091],[.08,2.095]],polido);
  for(let j=0;j<20;j++){
   const a=j*volta/20,x=.921*sin(a),z=.921*cos(a);
   cilindro(titanio,x,1.854,z,.015,.086,aco,8);
   cilindro(inox,x,1.917,z,.022,.025,aco,6)
  }
  // Coluna do acionamento. O motor fica fora da fronteira tanque–fluido.
  for(const [r,y,h,c,mat] of [
   [.212,2.11,.056,titanio,aco],[.224,2.14,.019,inox,polido],[.159,2.172,.061,petroleo,tinta],
   [.125,2.21,.031,inox,polido],[.078,2.249,.045,cromo,aco],[.054,2.348,.187,inox,polido],
   [.124,2.414,.059,petroleo,tinta],[.214,2.463,.048,inox,aco],[.194,2.519,.086,pedra,aco],
   [.234,2.573,.039,cromo,polido],[.207,2.623,.07,petroleo,tinta],[.218,2.759,.231,petroleo,tinta],
   [.246,2.891,.037,esmalte,tinta],[.235,2.933,.045,petroleo,tinta],[.218,2.966,.035,pedra,aco],
   [.17,2.994,.027,petroleo,tinta],[.066,3.022,.036,esmalte,tinta]
  ])cilindro(c,0,y,0,r,h,mat,36);
  anel(azul,2.604,.216,.02,.016,luz,0,0,40);
  for(let j=0;j<32;j++){
   const a=j*volta/32,x=sin(a),z=cos(a);
   caixa(j%4===0?0x418893:0x247382,x*.231,2.761,z*.231,.016,.221,.036,[0,a,0],tinta);
   if(j%4===0){
    cilindro(inox,x*.187,2.161,z*.187,.017,.026,aco,6);
    cilindro(cromo,x*.212,2.601,z*.212,.014,.025,aco,6);
    cilindro(j%8===0?inox:pedra,x*.205,2.969,z*.205,.012,.026,aco,6)
   }
  }
  for(const s of [-1,1]){
   caixa(titanio,s*.173,2.296,0,.045,.298,.128,[0,0,-.119*s],aco);
   caixa(inox,s*.173,2.296,.064,.032,.298,.008,[0,0,-.119*s],polido)
  }
  caixa(petroleo,.246,2.751,.013,.134,.239,.212,null,tinta);
  caixa(esmalte,.324,2.751,.013,.027,.209,.194,null,tinta);
  for(const y of [2.67,2.835])for(const z of [-.059,.088])cilindro(cromo,.341,y,z,.013,.014,aco,6,[0,0,PI/2]);
  cilindro(pedra,.258,2.72,-.109,.034,.097,aco,8,[PI/2,0,0]);
  tubo(borracha,[[.258,2.72,-.142],[.25,2.67,-.34],[.21,2.421,-.532],[.2,2.291,-.755],[.211,2.235,-.943],[.238,1.839,-1.017],[.243,1.46,-1.03],[.243,.61,-1.03],[.243,.163,-1.03]],.021,seco,28);
  cilindro(titanio,.243,.507,-1.03,.043,.709,aco,16);
  cilindro(inox,.243,.88,-1.03,.053,.047,polido,16);
  // Escotilha, alça, braçadeiras e travas.
  const hatch=[[.242,2.014,.144,titanio,aco],[.267,2.086,.03,cromo,polido],[.256,2.11,.024,borracha,seco],
    [.27,2.131,.026,inox,polido],[.224,2.159,.044,titanio,aco],[.202,2.181,.012,petroleo,tinta]];
  for(const [r,y,h,c,mat] of hatch)cilindro(c,.084,y,.565,r,h,mat,40);
  for(const s of [-1,1])caixa(inox,.084+s*.106,2.225,.565,.022,.09,.034,null,polido);
  caixa(pedra,.084,2.271,.565,.236,.033,.043,null,tinta);
  for(let j=0;j<6;j++){
   const a=j*volta/6,x=.084+.268*sin(a),z=.565+.268*cos(a);
   caixa(cromo,x,2.116,z,.039,.111,.061,[0,a,0],aco);
   cilindro(inox,x,2.177,z,.019,.026,polido,6)
  }
  // Tomada de pressão fechada. O visor é cênico e não tem escala numérica.
  function estampa(x,y,z,w,h,desenhar,pai=raiz){
   const canvas=document.createElement('canvas');canvas.width=512;canvas.height=Math.round(512*h/w);
   desenhar(canvas.getContext('2d'),canvas.width,canvas.height);
   const map=new T.CanvasTexture(canvas);map.colorSpace=T.SRGBColorSpace;map.anisotropy=4;
   const o=new T.Mesh(new T.PlaneGeometry(w,h),new T.MeshStandardMaterial({map,emissiveMap:map,emissive:0xffffff,emissiveIntensity:.19,alphaTest:.57,roughness:.46}));
   o.name='Serigrafia';o.position.set(x,y,z);pai.add(o);return o
  }
  const P=-.56;
  cilindro(pedra,P,2.041,.14,.069,.103,tinta,12);
  cilindro(inox,P,2.15,.14,.031,.135,polido,16);
  cilindro(cromo,P,2.189,.14,.054,.052,aco,6);
  cilindro(titanio,P,2.373,.14,.166,.086,aco,40,[PI/2,0,0]);
  cilindro(pedra,P,2.373,.182,.157,.025,seco,40,[PI/2,0,0]);
  estampa(P,2.373,.196,.296,.296,c=>{
   c.translate(256,256);
   c.fillStyle='#fff7dc';c.beginPath();c.arc(0,0,255,0,volta);c.fill();
   for(let j=-12;j<=12;j++){
    c.save();c.rotate(j*.18);c.fillStyle=j>8?'#de6120':'#143448';
    c.fillRect(-5,-218,10,j%4?24:56);c.restore()
   }
   c.fillStyle='#e25a16';c.rotate(-.72);c.fillRect(-9,-180,18,226);
   c.fillStyle='#163448';c.beginPath();c.arc(0,0,29,0,volta);c.fill()
  });
  // Tubos de retorno contínuos e selados no tampo.
  for(const [x,z,a] of [[.424,-.422,2.752],[.676,-.144,2.616]]){
   tubo(inox,[[x-.107,1.979,z],[x-.107,2.241,z],[x-.107,a-.15,z],[x-.083,a-.041,z],[x,a,z],[x+.083,a-.041,z],[x+.107,a-.15,z],[x+.107,2.241,z],[x+.107,1.966,z]],.033,polido,26);
   for(const s of [-1,1]){
    cilindro(cromo,x+s*.107,2.061,z,.062,.164,aco,16);
    cilindro(inox,x+s*.107,2.135,z,.075,.029,polido,20);
    cilindro(pedra,x+s*.107,2.163,z,.061,.032,aco,6)
   }
  }
  // Plaqueta de identificação na chapa frontal.
  caixa(pedra,0,1.225,.906,.609,.224,.031,null,aco,casco);
  estampa(0,1.225,.923,.588,.207,(c,w,h)=>{
   c.fillStyle='#05263b';c.fillRect(0,0,w,h);c.fillStyle='#7affdf';
   for(let j=0;j<3;j++){
    c.beginPath();c.moveTo(33+j*32,138);c.lineTo(83+j*32,43);c.lineTo(109+j*32,43);c.lineTo(59+j*32,138);c.fill()
   }
   c.fillStyle='#e7faff';c.font='italic 900 86px Arial';c.fillText('BRISA',191,122,274)
  },casco);
  for(const s of [-1,1])for(const y of [1.15,1.296]){
   cilindro(pedra,s*.283,y,.879,.014,.074,aco,8,[PI/2,0,0],casco);
   cilindro(cromo,s*.283,y,.925,.009,.016,polido,6,[PI/2,0,0],casco)
  }
  // Duas hélices solidárias ao eixo. Cada pá tem inclinação e bordo chanfrado.
  cilindro(pedra,0,1.838,0,.125,.033,aco,28,null,corte);
  cilindro(inox,0,1.796,0,.095,.055,polido,24,null,corte);
  cilindro(inox,0,1.16,0,.054,1.361,polido,24,null,eixo);
  for(const [y,inicio] of [[.648,0],[1.072,PI/3]]){
   cilindro(titanio,0,y,0,.139,.172,aco,24,null,eixo);
   for(const s of [-1,1])cilindro(ouro,0,y+.089*s,0,.11,.036,tinta,24,null,eixo);
   for(let i=0;i<3;i++){
    const a=inicio+i*volta/3,c=cos(a),s=sin(a);
    const pt=(x,z,al)=>[x*c+z*s,y+.61*z+al,z*c-x*s];
    const borda=[[.107,-.071],[.525,-.137],[.589,-.112],[.62,.079],[.56,.141],[.107,.074]];
    const chapa=al=>borda.map(([x,z])=>pt(x,z,al));
    const topo=chapa(.022),fundo=chapa(-.022);
    face(0xffcd88,topo,[0,1,0],tinta,eixo);face(0xb96932,fundo,[0,-1,0],tinta,eixo);
    for(let j=0;j<borda.length;j++){
     const k=(j+1)%borda.length,dx=borda[k][0]-borda[j][0],dz=borda[k][1]-borda[j][1];
     face(ouro,[topo[j],topo[k],fundo[k],fundo[j]],[dz*c-dx*s,0,-dz*s-dx*c],tinta,eixo)
    }
    barra(inox,pt(.18,.053,.022),pt(.541,.097,.022),.009,polido,6,eixo)
   }
  }
  cilindro(cromo,0,.508,0,.072,.086,aco,6,null,eixo);
  // Representação qualitativa de agitação. O espelho abaixa junto ao eixo.
  const relogio={value:0},giro={value:1};
  const agua=new T.ShaderMaterial({
   uniforms:{tempo:relogio,giro},transparent:true,depthWrite:false,side:T.DoubleSide,
   vertexShader:`varying vec3 ponto;
    void main(){ponto=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
   fragmentShader:`varying vec3 ponto;uniform float tempo,giro;
    void main(){
     float r=length(ponto.xz);
     float a=atan(ponto.z,ponto.x)+tempo*1.41;
     float onda=.5+.5*sin(a*6.+r*20.+.75*sin(a*3.-r*14.));
     float espuma=pow(onda,8.)*(.66+.3*cos(r*36.+8.*tempo))*giro;
     float brilho=smoothstep(.795,.838,r)+1.-smoothstep(.075,.16,r);
     vec3 azul=mix(vec3(.004,.25,.555),vec3(.026,.85,1.),mix(.48,onda,.46*giro)+.12);
     gl_FragColor=vec4(azul+vec3(.6,.95,1.)*(espuma*.72+brilho),.58+.37*(espuma+brilho));
     #include <tonemapping_fragment>
     #include <colorspace_fragment>
    }`
  });
  const perfil=Array.from({length:24},(_,i)=>{
   const r=.842-.79*i/23;
   return new T.Vector2(r,1.399+.115*(1-Math.exp(-r*r/.042))+.054*r*r)
  });
  // No cenário sem agitação, a superfície fica plana na altura média ponderada
  // pela área dos anéis. O volume representado é o mesmo nos dois cenários.
  let integral=0;
  for(let k=1;k<perfil.length;k++){
   const {x:r,y:h}=perfil[k],{x:R,y:H}=perfil[k-1];
   integral+=(R-r)*((R+2*r)*h+(2*R+r)*H)/3
  }
  const nivel=integral/(perfil[0].x**2-perfil[perfil.length-1].x**2);
  const lamina=new T.Mesh(new T.LatheGeometry(perfil,80),agua);
  lamina.geometry.normalizeNormals();
  lamina.name='Espelho em rotação';lamina.renderOrder=2;fluido.add(lamina);
  const volume=new T.Mesh(new T.CylinderGeometry(.842,.842,1.227,80,1,true),new T.ShaderMaterial({
   uniforms:{tempo:relogio,giro},transparent:true,depthWrite:false,side:T.DoubleSide,
   vertexShader:`varying vec2 p;
    void main(){p=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
   fragmentShader:`varying vec2 p;uniform float tempo,giro;
    void main(){
     float a=(p.x-.5)*6.2831853-tempo*.84;
     float fio=sin(p.y*41.+sin(a*3.)*2.+.55*sin(a*9.-p.y*9.));
     float faixa=pow(.5+.5*fio,18.)*giro;
     float margem=smoothstep(.966,1.,p.y);
     vec3 cor=mix(vec3(.008,.157,.33),vec3(.01,.45,.72),p.y);
     float alfa=gl_FrontFacing?.185:.7;
     gl_FragColor=vec4(cor+vec3(.04,.43,.57)*faixa+vec3(.18,.66,.7)*margem,alfa+.07*faixa+.3*margem);
     #include <tonemapping_fragment>
     #include <colorspace_fragment>
    }`
  }));
  volume.name='Volume de líquido';volume.position.y=.9375;volume.renderOrder=1;fluido.add(volume);
  const trilhas=grupo('Traçadores',fluido);
  for(let k=0;k<15;k++){
   const a=2.39996*k,r=.67+.119*(k%4)/4,y=.41+.069*k;
   const pontos=Array.from({length:5},(_,i)=>[r*sin(a+.18*i),y+.021*sin(i+k),r*cos(a+.18*i)]);
   tubo(k%2?0x4aaacc:0x8edcea,pontos,.0035,luz,9,trilhas)
  }
  // Setas de energia. As cores distinguem as interações e não indicam magnitude.
  const verde=0x58ffd0,laranja=0xff9645;
  function seta(pai,tom,borda,comprimento,largura,altura,y=0){
   const forma=new T.Shape(),c=largura/2,f=largura*.215,k=comprimento*.58;
   forma.moveTo(0,-f);forma.lineTo(k,-f);forma.lineTo(k,-c);forma.lineTo(comprimento,0);
   forma.lineTo(k,c);forma.lineTo(k,f);forma.lineTo(0,f);forma.closePath();
   const g=new T.ExtrudeGeometry(forma,{depth:altura,bevelSize:.007,bevelThickness:.006,bevelSegments:1});
   somar(g,borda,0,y,-altura/2,1,1,1,null,luz,pai);
   const h=new T.ShapeGeometry(forma);
   somar(h,tom,0,y,altura/2+.007,1,1,1,null,luz,pai);
   somar(h,tom,0,y,-altura/2-.007,1,1,1,[PI,0,0],luz,pai);h.dispose();g.dispose()
  }
  const saidas=[];
  for(const lado of [-1,1]){
   const g=grupo(lado<0?'Parede esquerda':'Parede direita',calor);
   g.rotation.y=lado<0?PI+.235:-.235;
   for(const y of [.72,1.04,1.36])seta(g,laranja,0xa83615,.586,.215,.036,y)
   saidas.push([g,lado])
  }
  const fluxo=grupo('Entrada',trabalho);
  fluxo.rotation.z=-PI/2;seta(fluxo,verde,0x008469,.399,.203,.033);
  const torque=grupo('Sentido de giro',trabalho);
  for(let j=0;j<2;j++){
   const a=j*PI,pontos=Array.from({length:15},(_,i)=>[.332*sin(a+.145*i),0,.332*cos(a+.145*i)]);
   tubo(verde,pontos,.023,luz,18,torque);
   const ponta=a+2.19;
   const g=new T.CylinderGeometry(.001,.069,.137,16);
   somar(g,verde,.332*sin(ponta),0,.332*cos(ponta),1,1,1,quat.setFromUnitVectors(yAlto,vetor(cos(ponta),0,-sin(ponta))),luz,torque);g.dispose()
  }
  torque.position.y=2.355;
  unir();
  function atualizar(t,modo,reduzido=false,ligado=true){
   const s=reduzido?0:t,tempoRotor=ligado?s:0;
   casco.visible=modo==='fechado';corte.visible=!casco.visible;
   trabalho.visible=ligado&&(modo==='eixo'||modo==='balanco');
   calor.visible=modo==='calor'||modo==='balanco';
   eixo.rotation.y=tempoRotor*2.29-.12;trilhas.rotation.y=tempoRotor*.84;
   torque.rotation.y=tempoRotor*2.29+.61;relogio.value=tempoRotor;giro.value=Number(ligado);
   trilhas.visible=ligado;
   lamina.scale.y=ligado?1:.0001;lamina.position.y=nivel*(1-lamina.scale.y);
   const altura=lamina.position.y+perfil[0].y*lamina.scale.y-.325;
   volume.scale.y=altura/1.227;volume.position.y=.325+altura*.5;
   const onda=reduzido?.48:.5+.5*sin(4*s);
   fluxo.position.set(0,1.78-onda*.10,.423);
   for(const [g,lado] of saidas)g.position.set(lado*(.843+.095*onda),0,.252+.022*onda)
  }
  atualizar(0,'fechado');
  return {raiz,atualizar}
 }
 return {criar}
})();
