'use strict';
// Faixa sul. Cada par de placas lê o relógio do mesmo controlador dos carros.
// Os painéis não simulam um segundo relógio nem alteram a fase do cruzamento.
const sinaleira45=(()=>{
 // Uma geometria para os dois lados de todos os cruzamentos.
 function ferragens(){
  const xyz=[],cor=[],normal=[],ix=[],tom=new T.Color(),v=new T.Vector3();
  const caixa=new T.BoxGeometry(),tubo=new T.CylinderGeometry(1,1,1,9);
  function por(geo,c,x,y,z,w,h,d,rx=0){
   const a=xyz.length/3,m=new T.Matrix4().makeRotationX(rx);
   m.scale(new T.Vector3(w,h,d));m.setPosition(x,y,z);
   const n=new T.Matrix3().getNormalMatrix(m);
   tom.set(c);
   for(let i=0;i<geo.attributes.position.count;i++){
    v.fromBufferAttribute(geo.attributes.position,i).applyMatrix4(m);xyz.push(v.x,v.y,v.z);
    v.fromBufferAttribute(geo.attributes.normal,i).applyNormalMatrix(n);normal.push(v.x,v.y,v.z);
    cor.push(tom.r,tom.g,tom.b)
   }
   for(const i of geo.index.array)ix.push(a+i)
  }
  const bloco=(...p)=>por(caixa,...p);
  const disco=(c,y,r,h)=>por(tubo,c,0,y,0,r,h,r);
  const aco=0x8b9da0,cinza=0x354352,grafite=0x1c2731,preto=0x091118;
  const amarelo=0xf6b633,prata=0xdbd8c3;
  // Sapata, chumbadores, mastro, faixas refletivas e caixa de comando.
  disco(grafite,.038,.19,.076);disco(cinza,.15,.129,.16);disco(aco,1.08,.067,1.86);
  for(const x of [-.108,.108])for(const z of [-.108,.108])bloco(aco,x,.091,z,.033,.03,.033);
  disco(amarelo,.31,.073,.126);disco(prata,.43,.073,.066);
  disco(cinza,1.896,.094,.093);
  bloco(grafite,0,1.1,.07,.195,.342,.127);
  bloco(amarelo,0,1.1,.137,.18,.317,.026);
  por(tubo,grafite,0,1.09,.162,.069,.028,.069,Math.PI/2);
  por(tubo,prata,0,1.09,.182,.049,.02,.049,Math.PI/2);
  // Carcaça com pingadeira, tampa traseira e visor antirreflexo.
  bloco(cinza,0,2.49,0,.722,1.16,.197);
  bloco(grafite,0,2.49,-.111,.59,1.03,.029);
  bloco(prata,0,2.49,.101,.691,1.126,.012);
  bloco(preto,0,2.49,.111,.657,1.09,.013);
  bloco(grafite,0,3.056,.076,.733,.036,.282);
  for(const s of [-1,1]){
   bloco(grafite,s*.35,2.495,.127,.024,1.11,.079);
   for(const y of [2.08,2.9])bloco(aco,s*.365,y,-.01,.011,.068,.083)
  }
  const g=new T.BufferGeometry();
  g.setAttribute('position',new T.Float32BufferAttribute(xyz,3));
  g.setAttribute('normal',new T.Float32BufferAttribute(normal,3));
  g.setAttribute('color',new T.Float32BufferAttribute(cor,3));
  g.setIndex(ix);return g
 }
 // Dez dígitos de sete segmentos, três pictogramas e traços de espera.
 // A célula 15 fica vazia. A textura nasce uma vez, sem fontes externas.
 function simbolos(c){
  c.fillStyle='#000';c.fillRect(0,0,512,512);
  c.lineCap='round';c.lineJoin='round';c.strokeStyle=c.fillStyle='#fff';
  c.shadowColor='#fff';c.shadowBlur=6;
  const linha=(x,y,...p)=>{
   c.beginPath();c.moveTo(x,y);
   for(let j=0;j<p.length;j+=2)c.lineTo(p[j],p[j+1]);
   c.stroke()
  };
  const tracos=[[30,15,98,15],[106,23,106,56],[106,72,106,105],[30,113,98,113],
   [22,72,22,105],[22,23,22,56],[30,64,98,64]];
  const segmentos=[63,6,91,79,102,109,125,7,127,111];
  for(let i=0;i<15;i++){
   c.save();c.translate(128*(i%4),128*Math.floor(i/4));c.lineWidth=13;
   if(i<10){
    for(let j=0;j<7;j++)if(segmentos[i]&(1<<j))linha(...tracos[j])
   }else if(i>12)linha(...tracos[6]);
   else{
    c.beginPath();c.arc(i===10?64:i===11?74:85,20,12,0,2*Math.PI);c.fill();
    if(i===10){
     c.lineWidth=24;linha(64,44,64,72);
     c.lineWidth=13;linha(40,75,40,48,51,43,77,43,88,48,88,75);
     c.lineWidth=16;linha(52,111,52,72,76,72,76,111)
    }else if(i===11){
     c.lineWidth=24;linha(70,45,58,71);
     c.lineWidth=13;linha(25,68,38,48,65,41,83,62,104,67);
     c.lineWidth=16;linha(31,111,47,91,58,71,78,87,89,111)
    }else{
     c.lineWidth=24;linha(75,43,56,66);
     c.lineWidth=13;linha(30,51,45,34,72,41,89,57,110,42);
     c.lineWidth=16;linha(16,88,44,87,56,66,85,79,75,109);
     c.lineWidth=5;linha(9,64,36,64);linha(16,73,29,73)
    }
   }
   c.restore()
  }
 }
 // Padrão em relevo desenhado na textura, sem centenas de malhas por esquina.
 function piso(c){
  c.fillStyle='#ad681e';c.fillRect(0,0,64,256);
  for(let x=0;x<64;x+=32)for(let y=0;y<256;y+=32){
   c.fillStyle='#ecad36';c.fillRect(x+1,y+1,31,31);
   for(const i of [8,24])for(const j of [8,24]){
    for(const [k,cor] of [[2,'#995118'],[0,'#ffd265'],[-1,'#f2b949']]){
     c.fillStyle=cor;c.beginPath();c.arc(x+i,y+j+k,4,0,Math.PI*2);c.fill()
    }
   }
  }
 }
 function criar(pontos){
  const raiz=new T.Group(),n=pontos.length*2;
  raiz.name='Travessias da cidade';
  const mastros=new T.InstancedMesh(ferragens(),new T.MeshLambertMaterial({vertexColors:true}),n);
  const faixas=new T.InstancedMesh(new T.PlaneGeometry(.57,2.28),new T.MeshLambertMaterial({map:texture(64,256,piso)}),n);
  const aura=new T.InstancedMesh(new T.PlaneGeometry(1.56,1.56),new T.MeshBasicMaterial({
   transparent:true,depthWrite:false,blending:T.AdditiveBlending,map:gaussian,opacity:.19
  }),n);
  mastros.receiveShadow=faixas.receiveShadow=true;
  mastros.name='Mastros';faixas.name='Piso de alerta';aura.name='Reflexos';
  const xyz=[],ix=[],g=new T.BufferGeometry(),m=new T.Matrix4(),v=new T.Vector3();
  function janela(x,y,w,h){
   const i=xyz.length/3;
   for(const [a,b] of [[-1,-1],[1,-1],[1,1],[-1,1]]){
    v.set(x+a*w/2,y+b*h/2,.124).applyMatrix4(m);
    xyz.push(v.x,v.y,v.z)
   }
   ix.push(i,i+1,i+2,i,i+2,i+3)
  }
  pontos.forEach(({x,z},i)=>{
   for(const lado of [-1,1]){
    const k=2*i+(lado+1)/2;
    const orla=x===0&&lado===1,h=orla?.172:.15;
    // Deixar livre a ciclovia a leste e a passagem dos pedestres a oeste.
    const a=x+lado*(x===0&&lado===-1?11.46:10.64);
    m.makeRotationX(-Math.PI/2).setPosition(x+lado*10.64,h+.005,z+12.4);
    faixas.setMatrixAt(k,m);
    m.makeRotationY(-lado*1.09).setPosition(a,h,z+14.15);mastros.setMatrixAt(k,m);
    janela(0,2.69,.61,.61);janela(-.14,2.158,.232,.339);janela(.14,2.158,.232,.339);
    m.multiply(new T.Matrix4().makeTranslation(0,2.69,.137));aura.setMatrixAt(k,m)
   }
  });
  const uv=new T.BufferAttribute(new Float32Array(n*24),2).setUsage(T.DynamicDrawUsage);
  const cor=new T.BufferAttribute(new Float32Array(n*36),3).setUsage(T.DynamicDrawUsage);
  g.setAttribute('position',new T.Float32BufferAttribute(xyz,3));g.setIndex(ix);
  g.setAttribute('uv',uv);g.setAttribute('color',cor);
  const led=new T.Mesh(g,new T.MeshBasicMaterial({map:texture(512,512,simbolos),vertexColors:true,toneMapped:false}));
  led.name='Contagem';raiz.add(mastros,faixas,led,aura);scene.add(raiz);
  const tons=[0,0xff3928,0x35ffae,0xffbc29].map(c=>new T.Color(c));
  const anterior=[];
  function exibir(i,modo,segundos){
   if(!Number.isInteger(i)||i<0||i>=pontos.length)return;
   if(!Number.isInteger(modo)||modo< -1||modo>2)modo=-1;
   const t=modo>0&&Number.isFinite(segundos)?Math.max(0,Math.min(99,Math.ceil(segundos))):0;
   const chave=modo*100+t;
   if(anterior[i]===chave)return;
   anterior[i]=chave;
   const tom=tons[modo+1];
   const codigos=modo<0?[15,15,15]:modo===0?[10,13,14]:[10+modo,Math.floor(t/10),t%10];
   for(let j=2*i;j<=2*i+1;j++){
    aura.setColorAt(j,tom);
    for(let k=0;k<3;k++){
     const codigo=codigos[k],u=(codigo%4)/4,v=.75-Math.floor(codigo/4)/4;
     const a=12*j+k*4;
     uv.setXY(a,u,v);uv.setXY(a+1,u+.25,v);uv.setXY(a+2,u+.25,v+.25);uv.setXY(a+3,u,v+.25);
     for(let b=a;b<a+4;b++)cor.setXYZ(b,tom.r,tom.g,tom.b)
    }
   }
   uv.needsUpdate=cor.needsUpdate=aura.instanceColor.needsUpdate=true
  }
  pontos.forEach((_,i)=>exibir(i,-1));
  return {exibir,raiz}
 }
 return {criar}
})();
