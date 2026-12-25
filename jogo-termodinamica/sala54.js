'use strict';
// Balcão do Café Brisa. Unidades de cenário e luz de estúdio próprias.
function sala54(){
 const s=new T.Scene(),cam=new T.PerspectiveCamera(34,1,.02,65);
 const antigo=seed;seed=856734;
 try{
 const tinta=(color,roughness=.53,metalness=0,map=null)=>new T.MeshStandardMaterial({color,map,roughness,metalness});
 const imagem=(w,h,fn)=>texture(w,h,fn),cru=cor=>flat(cor,{toneMapped:false});
 const malha=(geo,m,x,y,z,p=s)=>mesh(geo,m,x,y,z,p,false);
 function perfil(a,m,x,y,z,p=s,n=60){
  return malha(new T.LatheGeometry(a.map(v=>new T.Vector2(...v)),n),m,x,y,z,p)
 }
 function haste(m,a,b,r,p=s){
  const u=V(...a),v=V(...b),d=v.clone().sub(u),c=u.lerp(v,.5);
  const q=malha(new T.CylinderGeometry(r,r,d.length(),10),m,c.x,c.y,c.z,p);
  q.quaternion.setFromUnitVectors(V(0,1,0),d.normalize());return q
 }
 function aro(m,r,w,x,y,z,p=s){
  const o=malha(new T.TorusGeometry(r,w,10,64),m,x,y,z,p);o.rotation.x=-PI/2;return o
 }
 function face(m,x,y,z,w,h,p=s){
  const o=malha(plane,m,x,y,z,p);o.scale.set(w,h,1);return o
 }
 const oclusao=imagem(128,128,c=>{
  const d=c.createRadialGradient(64,64,0,64,64,64);
  for(const [a,b]of [[0,'#210c04ed'],[.46,'#160c08d8'],[.78,'#24100a74'],[1,'#19070200']])d.addColorStop(a,b);
  c.fillStyle=d;c.fillRect(0,0,128,128)
 });
 function sombra(x,z,w,l,k=.85,y=.004,p=s){
  const q=face(flat(0xffffff,{map:oclusao,transparent:true,opacity:k,depthWrite:false}),x,y,z,w,l,p);
  q.rotation.x=-PI/2;return q
 }
 const cobre=tinta(0xe79751,.26,.74),ouro=tinta(0xffcb76,.24,.86),ferro=tinta(0x16282a,.4,.48),vidro=tinta(0x136455,.32,.24);
 const creme=tinta(0xffe9c4,.21),preto=tinta(0x291b1a),aco=tinta(0xd7dedf,.21,.84);
 const env=imagem(512,256,(c,w,h)=>{
  c.fillStyle=grad(c,h,['#ffefdf','#ecb28b','#816853','#624335','#44362a']);c.fillRect(0,0,w,h);
  for(let i=0;i<13;i++){c.fillStyle=['#3c211c','#fbdfc0','#d1f4ff','#4c3936','#fffaf4'][i%5];c.fillRect(i*43,51,15+rand()*24,85)}
  c.fillStyle='#fff';c.fillRect(10,30,200,18);c.fillRect(311,29,164,14)
 });env.mapping=T.EquirectangularReflectionMapping;s.environment=env;
 const hemi=new T.HemisphereLight(0xfff1df,0xefbc9f,1.24);s.add(hemi);
 const luz=(x,y,z,cor,v)=>{const l=new T.DirectionalLight(cor,v);l.position.set(x,y,z);s.add(l)};
 luz(-3,6,2,0xfff1d9,2.05);luz(4,2,-5,0xffc782,2.8);luz(3,2,3,0xd7ffff,.54);
 const texturaMesa=imagem(1536,1024,(c,w,h)=>{
  c.fillStyle='#905235';c.fillRect(0,0,w,h);
  for(let j=0;j<8;j++){
   const y=128*j;
   c.fillStyle=['#ac6841','#b06d43','#a9623a','#945332','#b6653e'][j%5];c.fillRect(0,y,w,128);
   c.fillStyle='#311610';c.fillRect(0,y,w,3);c.fillStyle='#ecaf727a';c.fillRect(0,y+3,w,2);
   c.save();c.beginPath();c.rect(0,y+5,w,122);c.clip();
   const cx=w*rand(),cy=y+100*rand();
   for(let k=0;k<685;k++){
    const x0=w*rand()-w*.25,yy=y+rand()*128,dx=w*(.03+.8*rand());
    c.lineWidth=.42+rand()**5*4;c.strokeStyle=rand()>.45?'#43170927':'#ffbd7533';c.beginPath();
    for(let x=x0;x<x0+dx;x+=15)c.lineTo(x,yy+1.7*Math.sin(x*.015+j)+.65*Math.sin(x*.035+yy*.4)+.4*(yy-cy)*Math.exp(-(((x-cx)/118)**2+((yy-cy)/38)**2)));
    c.stroke()
   }
   for(let k=0;k<7;k++){c.strokeStyle='#3710094d';c.lineWidth=1+rand();c.beginPath();c.ellipse(cx,cy,12+6*k,3+1.7*k,.02,0,TAU);c.stroke()}
   c.restore()
  }
  noise(c,w,h,22)
 });
 texturaMesa.repeat.set(2,1.45);
 const mesa=face(tinta(0xe1d6b8,.66,.08,texturaMesa),0,0,1.1,14,7.6);mesa.rotation.x=-PI/2;
 const rayon=imagem(1024,512,(c,w,h)=>{
  c.fillStyle='#301614';c.fillRect(0,0,w,h);c.transform(1,0,.5,1,0,0);c.filter='blur(7px)';
  for(let j=0;j<6;j++)for(let i=0;i<3;i++){c.fillStyle='#ffdf9f';c.fillRect(j*192-160,i*180-56,164,153)}
 });
 const sol=face(flat(0xffcc7b,{map:rayon,transparent:true,opacity:.19,depthWrite:false,blending:T.AdditiveBlending}),0,.001,1.1,14,7.6);sol.rotation.x=-PI/2;
 const azulejo=imagem(768,768,(c,w,h)=>{
  c.fillStyle='#786348';c.fillRect(0,0,w,h);
  for(let j=0;j<8;j++)for(let i=0;i<8;i++){
   const x=i*96,y=j*96;
   c.fillStyle='#89a47c';c.fillRect(x+2,y+2,93,93);c.fillStyle='#133132';c.fillRect(x+2,y+5,93,91);
   c.fillStyle=['#1d544a','#25594e','#245446','#33645b'][Math.floor(rand()*4)];c.fillRect(x+4,y+5,87,86);
   c.fillStyle='#f9c87639';c.beginPath();c.moveTo(x+48,y+7);c.lineTo(x+69,y+48);c.lineTo(x+48,y+90);c.lineTo(x+27,y+48);c.fill();
  }
  noise(c,w,h,21)
 });azulejo.repeat.set(3,2);
 face(tinta(0xc5c5af,.62,0,azulejo),-5.2,2,-3.55,12,8);
 const janela=imagem(1536,896,(c,w,h)=>{
  c.fillStyle=grad(c,h,['#439fb4','#9bced2','#ffdead','#ffd492','#78b9ad','#328989']);c.fillRect(0,0,w,h);
  c.save();c.filter='blur(5px)';c.fillStyle='#fff8d4';c.beginPath();c.arc(604,325,69,0,TAU);c.fill();
  for(let j=0;j<96;j++){
   const x=rand()*w,y=510+rand()*93;
   c.fillStyle='#fff3c873';c.fillRect(x,y,15+rand()*95,2)
  }
  for(let j=0;j<14;j++){
   const x=rand()*475-64,y=141+rand()*306;
   c.fillStyle=['#af9391','#ae9b96','#e4c5a4'][j%3];c.fillRect(x,y,71,576-y);
   c.fillStyle='#72576388';for(let k=y+12;k<563;k+=21)c.fillRect(x+6,k,64,10)
  }
  c.fillStyle='#d49c6d';c.fillRect(0,595,w,h);
  for(const [x,y,r]of [[375,312,134],[727,195,235],[1038,368,143],[1344,253,186],[181,397,96]]){
   c.save();c.translate(x,y);c.strokeStyle='#664131';c.lineWidth=r*.105;c.beginPath();c.moveTo(0,0);c.quadraticCurveTo(-36,191,62,h-y);c.stroke();
   for(let k=0;k<15;k++){
    c.save();c.rotate(TAU*k/15);c.scale(.64+rand()*.45,.55+rand()*.25);
    c.fillStyle=k%3?'#405443':'#486952';c.beginPath();c.moveTo(0,0);c.quadraticCurveTo(r*.61,-r*.5,r,r*.31);
    c.quadraticCurveTo(r*.63,-r*.17,0,0);c.fill();c.restore()
   }
   c.restore()
  }
  c.restore()
 });
 face(flat(0xffefd1,{map:janela,toneMapped:false}),6,2,-6,15,9);
 const mold=tinta(0x433026,.42,.12);
 for(let i=0;i<6;i++)box(s,mold,.73+i*1.4,2,-3.4,.085,8,.16);
 for(const y of [.06,2.84,4.85])box(s,mold,4.92,y,-3.39,8.6,.08,.18);
 box(s,mold,0,-.12,-3,16,.7,.8);
 for(const x of [-3.55,-.75,2.34,4.81]){
  const q=group(s,x,x>0?2.95:3.15,-1.88);
  haste(preto,[0,.3,0],[0,6,0],.015,q);
  perfil([[.03,.58],[.06,.57],[.071,.41],[.17,.37],[.23,.25],[.444,.07],[.45,.035],[.42,.018]],ferro,0,0,0,q);
  aro(ouro,.425,.022,0,.025,0,q);
  malha(new T.SphereGeometry(.155,16,12),cru(0xffecae),0,.043,0,q);
  glow(q,0,0,.14,0xffbb48,1.5,1.22,.48)
 }
 const placa=imagem(1024,296,(c,w,h)=>{
  c.fillStyle='#0f3029';c.fillRect(0,0,w,h);
  c.strokeStyle='#ce975b';c.lineWidth=5;c.strokeRect(10,10,w-20,h-20);c.textAlign='center';
  c.fillStyle='#fff3c8';c.font='bold 153px Georgia';c.fillText('BRISA',w*.5,173);
  c.font='bold 42px Arial';c.fillStyle='#fac27d';c.fillText('C A F É S    D A    O R L A',w*.5,243)
 });
 face(flat(0xffffff,{map:placa,toneMapped:false}),-3.12,2.32,-3.36,3.33,.964);
 for(const h of [.26,1.08,3.5]){
  box(s,mold,-2.8,h,-3.09,6.84,.077,.68);box(s,cobre,-2.8,h,-2.735,6.83,.042,.028);
  for(let j=0;j<16;j++){
   const x=-5.95+.394*j,y=h+.044;
   if(j%4===0||h>3){
    perfil([[.154,.002],[.175,.2],[.149,.45],[.13,.47]],j%2?cobre:vidro,x,y,-3,s,18);
    aro(ouro,.145,.027,x,y+.473,-3)
   }else{
    box(s,[vidro,creme,preto,cobre][j%4],x,y+.282,-3.04,.322,.554,.303);
    box(s,ouro,x,y+.31,-2.879,.212,.18,.02)
   }
  }
 }
 const cafe=torrador54();s.add(cafe.grupo);
 sombra(0,.02,2.73,2.52);sombra(.21,.37,2.15,1.68);
 const folha=new T.SphereGeometry(1,12,9);
 function vaso(x,y,z,k){
  const p=group(s,x,y,z);p.scale.setScalar(k);
  perfil([[.2,0],[.28,.039],[.36,.57],[.31,.61],[.26,.55],[.19,.3]],cobre,0,0,0,p,28);
  aro(ouro,.343,.023,0,.55,0,p);
  for(let i=0;i<13;i++){
   const a=i*2.39,z=.71+rand()*.64,r=.058+rand()*.42,l=.28+rand()*.35;
   const g=group(p);g.rotation.y=a;
   haste(vidro,[0,.44,0],[0,z,r],.011,g);
   const q=group(g,0,z,r);q.rotation.x=.44+rand()*.93;
   const f=malha(folha,tinta([0x21543a,0x386435,0x608b4c][i%3],.43),0,l*.55,0,q);
   f.scale.set(l*.3,l,.041);haste(vidro,[0,-l*.27,.04],[0,l*1.48,.02],.007,q)
  }
 }
 vaso(1.65,0,-1.81,1.3);vaso(-2.49,0,.15,.97);vaso(4.69,0,-1.19,1.28);
 const rotulos=[];
 for(let i=0;i<3;i++){
  const x=-1.34-.21*i,z=.32-.69*i;
  const saco=group(s,x,0,z);saco.rotation.y=[.3,.19,.5][i];
  const papel=[preto,vidro,cobre][i];
  box(saco,papel,0,.59,0,.623,1.135,.41);box(saco,ouro,0,1.17,0,.62,.047,.38);
  box(saco,papel,0,1.2,0,.62,.06,.32);
  const rot=imagem(300,360,(c,w,h)=>{
   c.fillStyle='#f5dbaf';c.fillRect(0,0,w,h);c.textAlign='center';c.fillStyle='#14463b';
   c.font='bold 74px Georgia';c.fillText('Brisa',150,105);
   c.font='bold 18px Arial';c.fillText('C O S T A   C L A R A',150,144);
   c.fillStyle='#c06e35';c.beginPath();c.arc(150,234,53,0,TAU);c.fill();
   c.fillStyle='#14463b';c.beginPath();c.moveTo(35,262);c.lineTo(103,205);c.lineTo(178,262);c.lineTo(221,229);c.lineTo(268,266);c.fill();
   c.font='bold 26px Georgia';c.fillText(barista54.sabores[i][1],150,318)
  });
  rotulos.push(rot);face(tinta(0xffffff,.64,0,rot),0,.594,.208,.52,.624,saco);
  sombra(x,z,1.45,1.21)
 }
 const X=2.02,Y=.692,Z=1.27;
 const p=group(s,X,0,Z);
 const centro=V(X,Y,Z);
 const pano=imagem(512,512,(c,w,h)=>{
  c.fillStyle='#273934';c.fillRect(0,0,w,h);
  c.fillStyle='#d2b481';for(const x of [18,29,460,482])c.fillRect(x,0,x===460?13:5,h);
  for(let i=0;i<512;i+=4){
   c.fillStyle='#17070655';c.fillRect(i,0,2,h);c.fillStyle='#f4e6bf29';c.fillRect(0,i,w,1)
  }
  noise(c,w,h,21)
 });
 const guardanapo=face(tinta(0xfffdee,.97,0,pano),.12,.014,-.08,2.78,2.37,p);guardanapo.rotation.set(-PI/2,0,-.258);
 sombra(.1,.048,2.32,2.21,.98,.017,p);
 const esmalte=tinta(0x146055,.19,.14);
 perfil([[.001,.049],[.525,.049],[.67,.061],[.82,.088],[.896,.125],[.908,.14],[.902,.155],[.865,.164],[.725,.129],[.58,.099],[.36,.094],[.001,.094]],esmalte,0,0,0,p,100);
 aro(ouro,.892,.011,0,.155,0,p);
 aro(creme,.762,.006,0,.144,0,p);
 sombra(.013,.02,1.38,1.32,.93,.102,p);
 perfil([[.005,.105],[.288,.105],[.295,.136],[.39,.164],[.447,.221],[.531,.374],[.567,.526],[.577,.635],[.576,.699],[.574,.711],[.568,.717],[.558,.716],[.554,.712]],esmalte,0,0,0,p,108);
 perfil([[.577,.693],[.576,.718],[.57,.731],[.552,.734],[.538,.727],[.528,.71],[.519,.582],[.001,.52]],creme,0,0,0,p,108);
 aro(ouro,.576,.007,0,.68,0,p);
 const asa=new T.CatmullRomCurve3([[.53,.599,0],[.76,.647,0],[.869,.591,0],[.877,.472,0],[.744,.325,0],[.51,.273,0]].map(t=>V(...t)));
 malha(new T.TubeGeometry(asa,36,.054,12,false),esmalte,0,0,0,p);
 const crema=espuma54();
 const superficie=malha(new T.CircleGeometry(.529,108),tinta(0xb4a7aa,.78,0,crema.superficie),0,Y,0,p);superficie.rotation.x=-PI/2;
 const colher=group(p,1.046,.09,-.15);colher.rotation.y=.24;
 const pala=malha(folha,aco,0,0,-.426,colher);pala.scale.set(.123,.06,.171);
 box(colher,aco,0,-.02,.13,.065,.051,.912);
 const cabo=malha(folha,aco,0,-.018,.563,colher);cabo.scale.set(.065,.028,.19);
 sombra(0,0,.31,1.99,.74,-.068,colher);
 const granos=tinta(0x4e2111,.39);
 for(let i=0;i<29;i++){
  const a=rand()*TAU,l=1.26+rand()*.75,x=X+l*Math.cos(a),z=Z+l*Math.sin(a);
  if(z<.63&&x<1.19||x>X+.46&&x<X+1.33)continue;
  const g=group(s,x,.051,z);g.rotation.y=TAU*rand();g.scale.setScalar(.66+rand()*.46);
  for(const k of [-1,1]){
   const b=malha(folha,granos,k*.024,0,0,g);
   b.scale.set(.026,.034,.072);b.rotation.set(.04,k*.067,0)
  }
  sombra(x,z,.233,.184,.87,.019)
 }
 // Leiteira com bico e fio de leite alinhados ao ponto em que a espuma toca a bebida.
 const leiteira=group(s),leite=tinta(0xfff1ce,.54);
 const jarro=group(leiteira);jarro.rotation.z=.75;
 perfil([[.001,-.45],[.19,-.45],[.214,-.43],[.229,-.344],[.186,-.014],[.18,0],[.166,0],[.166,-.15],[.01,-.24]],aco,.29,0,0,jarro,40);
 haste(aco,[0,0,0],[.167,-.035,0],.036,jarro);haste(aco,[.461,-.08,0],[.596,-.11,0],.032,jarro);haste(aco,[.596,-.11,0],[.55,-.35,0],.032,jarro);
 const fundo=malha(new T.CircleGeometry(.16,32),leite,.29,-.035,0,jarro);fundo.rotation.x=-PI/2;
 haste(leite,[0,.002,0],[.232,-.026,0],.021,jarro);
 const fio=malha(new T.CylinderGeometry(.016,.026,1,12),leite,0,0,0);
 let onde=V(0,0,0),ate=0,ultima=0,pronto=false;
 const vapor=[];
 const fuma=imagem(128,128,(c,w,h)=>{
  const cor=c.createRadialGradient(64,64,0,64,64,62);
  cor.addColorStop(0,'#fff8ee98');cor.addColorStop(.44,'#fff3e658');cor.addColorStop(1,'#fff0d600');c.fillStyle=cor;c.fillRect(0,0,w,h)
 });
 for(let j=0;j<22;j++){
  const sp=new T.Sprite(new T.SpriteMaterial({map:fuma,transparent:true,opacity:.2,depthWrite:false,blending:T.AdditiveBlending}));
  s.add(sp);vapor.push(sp)
 }
 let centroTela=null;
 const base={s,cam,crema,centro,trocar(i){
   esmalte.color.set(barista54.sabores[i][3]);
   rotulos.forEach((rot,j)=>{
    const ctx=rot.image.getContext('2d');ctx.fillStyle='#f5dbaf';ctx.fillRect(5,277,290,78);
    ctx.fillStyle='#14463b';ctx.textAlign='center';ctx.font='bold 27px Georgia';
    ctx.fillText(barista54.sabores[(i+j)%4][1],150,318);rot.needsUpdate=true
   })
  },
  jato(x,y,t){onde.set(X+.529*x/1000,Y,Z+.529*y/1000);ate=t+.35},
  atualizar(o,alvo,dt){
   const {w,h,x,y}=alvo,t=o.t,m=o.modo,arte=m==='arte',final=m==='fim'||m==='colecao',torra=m==='torra',foto=m==='foto';
   const longe=m==='capa';
   const r=movimentoSuave.matches,alpha=(!pronto||r||arte||foto||ultima==='arte'&&final||ultima==='foto')?1:1-Math.exp(-7*dt);
   const az=o.giro||0;
   const pose=arte?[0,1,.00001]:final||foto?[.16+Math.sin(az)*.8,.87,.88*Math.cos(az)]:torra?[-.08,.38,1]:longe?[.21,.201,1]:[.37,.117,1];
   const mira=arte?centro:final||foto?V(X+.04,.395,Z):torra?V(0,.968,0):V(0,1.04,.1);
   const altura=arte?1.65:final||foto?1.89:torra?2.7:2.77;
   const largura=arte?1.94:final||foto?2.36:torra?2.69:3.18;
   const escala=Math.min(w/largura,h/altura),fov=arte?24:final||foto?31:34;
   const vx=alvo.vw||innerWidth,vy=alvo.vh||innerHeight;
   const dist=vy*.5/(escala*Math.tan(fov*PI/360));
   const pos=V(...pose).normalize().multiplyScalar(dist).add(mira);
   if(!pronto)base.at=mira.clone();
   base.at.lerp(mira,alpha);cam.position.lerp(pos,alpha);cam.lookAt(base.at);
   cam.fov=mix(cam.fov,fov,alpha);cam.clearViewOffset();cam.setViewOffset(vx,vy,vx/2-x,vy/2-y,vx,vy);
   cam.updateMatrixWorld();pronto=true;ultima=m;
   centroTela=arte?{x,y,r:.529*escala}:null;
   cafe.atualizar(r?0:t,o.nivel,o.motor);
   leiteira.visible=fio.visible=arte&&ate>t&&!r&&(!o.guiado||o.arte.passo<o.arte.nos.length);
   if(fio.visible){
    const seguinte=o.guiado?o.arte.nos[o.arte.passo]:null;
    let angulo=0;
    if(seguinte){
     const dx=X+.529*seguinte[0]/1000-onde.x,dz=Z+.529*seguinte[1]/1000-onde.z;
     if(dx>-.032)angulo=dz>0?1.41:-1.41
    }
    leiteira.rotation.y=angulo;leiteira.scale.setScalar(.74);
    leiteira.position.copy(onde);leiteira.position.y+=.315;
    fio.position.copy(onde);fio.position.y+=.159;fio.scale.y=.318
   }
   for(const [i,sp] of vapor.entries()){
    const u=(t*.51+i/22)%1;
    sp.visible=!arte&&(final||foto||o.motor>.25)&&!r;
    if(!sp.visible)continue;
    sp.position.set((final||foto?X:-.13)+Math.sin(3*u+1.2*i)*(.046+u*.11),(final||foto?Y:.46)+u*.86,(final||foto?Z:.65)+.11*Math.cos(i));
    sp.scale.set(.14+u*.28,.22+u*.26,1);sp.material.opacity=.16*Math.sin(u*PI)
   }
   opticaOrla.render(null,s,cam)
  },
  get tela(){return centroTela},
  destruir(){
   const objetos=new Set([s.environment,crema.base,crema.superficie]);
   s.traverse(q=>{
    if(q.isInstancedMesh)q.dispose();
    if(q.geometry&&![cube,plane,cyl].includes(q.geometry)&&!q.isSprite)objetos.add(q.geometry);
    if(q.material)for(const m of [].concat(q.material)){
     objetos.add(m);for(const v of Object.values(m))if(v?.isTexture&&v!==gaussian)objetos.add(v)
    }
   });
   objetos.forEach(obj=>obj.dispose())
  }};
 return base
 }finally{seed=antigo}
}
