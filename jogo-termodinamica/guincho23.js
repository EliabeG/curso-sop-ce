'use strict';
// Operação Altitude · Carga externa do Aratu. Medidas cênicas em metros.
// A carga permanece nivelada. O pêndulo move o ponto de suspensão das quatro cintas.
const guincho23=(()=>{
 const {PI,sin,cos,sqrt,atan2,exp}=Math,meia=PI/2,lados=[-1,1];
 // Mesma sequência dos seis destinos de heliporto23.
 const paleta=[0xd88232,0x247ba0,0x259582,0xbb4c42,0x737aba,0x198b9d];
 const altura=2.70;
 function criar(parent){
  const root=group(parent),caixa=group(root),arnes=group(root),cabos=group(root);
  root.name='Aratu · Carga externa';caixa.name='Aratu · Contêiner de gelo';
  arnes.name='Aratu · Cintas e gancho';cabos.name='Aratu · Cabos';
  const grafite=matte(0x202932),breu=matte(0x0b121d),naval=matte(0x102d42),gelo=matte(0xe4efeb),
   cinza=matte(0x485663),claro=matte(0x93abb8),prata=matte(0xb8c7cc),amarelo=matte(0xffb714),
   laranja=matte(0xe64608),costura=matte(0xffd677),malha=matte(0x253740),clipe=matte(0x815121);
  const lote=paint(paleta[0],{specular:0x273243,shininess:33,emissive:0x050a0b});
  const farolete=flat(0xffac1a);
  const calmo=typeof matchMedia==='function'&&matchMedia('(prefers-reduced-motion: reduce)').matches;
  lote.userData.lataria=farolete.userData.lataria=true;
  const vertical=V(0,1,0),fino=new T.CylinderGeometry(1,1,1,6);
  function haste(g,m,a,b,r){
   const eixo=b.clone().sub(a),p=a.clone().lerp(b,.5);
   const o=mesh(r>.016?cyl:fino,m,p.x,p.y,p.z,g);
   o.scale.set(r,eixo.length(),r);o.quaternion.setFromUnitVectors(vertical,eixo.normalize());
   return o;
  }
  const aro=(g,m,x,y,z,r,h,ry=0)=>{
   const o=mesh(new T.TorusGeometry(r,h,7,20),m,x,y,z,g);
   o.rotation.y=ry;return o;
  };
  function unir(g){
   soldar(g,true);
   for(const o of g.children)if(o.material===coresOpacas){
    o.material=paint(0xffffff,{vertexColors:true,shininess:31,specular:0x222734,emissive:0x070909});
   }
  }
  const bloco=(m,...p)=>box(caixa,m,...p);
  const placa=(m,x,y,z,w,h,ry,rx=0)=>{
   const o=mesh(plane,m,x,y,z,caixa,false);
   o.scale.set(w,h,1);o.rotation.set(rx,ry,0,'YXZ');o.receiveShadow=false;
   return o;
  };
  // A inscrição é a mesma dos dois lados, independentemente da proa.
  const identificacao=texture(768,352,(c,w,h)=>{
   c.fillStyle='#e9f8f3';c.fillRect(0,0,w,h);c.fillStyle='#0d2333';c.fillRect(7,7,w-14,h-14);
   c.fillStyle='#98e8fa';c.fillRect(21,22,200,244);c.fillStyle='#f7b21b';c.fillRect(21,281,726,46);
   c.fillStyle='#c6e7f2';c.font='bold 40px Arial';c.fillText('ARATU    /    CARGA FRIA',250,79);
   c.font='bold 155px Arial';c.fillStyle='#ffffff';c.fillText('GELO',245,230);
   c.font='bold 32px Arial';c.fillStyle='#1d2529';c.fillText('PROTEGER DO SOL',49,315);
   for(let k=0;k<48;k++)c.fillRect(463+k*5.5,287,1+(k*17%4),33);
   c.translate(121,145);c.strokeStyle='#073451';c.lineWidth=12;c.lineCap='round';
   for(let i=0;i<6;i++){
    c.rotate(PI/3);c.beginPath();c.moveTo(0,0);c.lineTo(0,-91);
    c.moveTo(-28,-64);c.lineTo(0,-38);c.lineTo(28,-64);c.stroke();
   }
  });
  const etiqueta=matte(0xffffff,{map:identificacao,emissive:0x0c1214});
  const manutencao=texture(512,304,(c,w,h)=>{
   c.fillStyle='#131a22';c.fillRect(0,0,w,h);
   c.fillStyle='#ffbf38';c.fillRect(8,8,w-16,196);
   c.fillStyle='#111b25';c.textAlign='center';c.font='bold 51px Arial';
   c.fillText('ESTE LADO',332,96);c.fillText('PARA CIMA',332,153);
   for(const x of [60,149]){
    c.fillRect(x-12,79,24,94);c.beginPath();c.moveTo(x,36);
    c.lineTo(x-37,93);c.lineTo(x+37,93);c.fill();
   }
   c.fillStyle='#f4faff';c.font='bold 44px Arial';c.fillText('NÃO EMPILHAR',256,270);
  });
  const aviso=matte(0xffffff,{map:manutencao,emissive:0x0a0a08});
  // Invólucro de 1,80 × 1,25 × 1,25. Longarinas coplanares para assentamento.
  bloco(grafite,0,.077,0,1.77,.10,1.209);
  bloco(naval,0,.218,0,1.728,.211,1.16);
  bloco(lote,0,.47,0,1.706,.402,1.164);
  bloco(gelo,0,.829,0,1.704,.533,1.161);
  bloco(grafite,0,1.083,0,1.735,.053,1.18);
  bloco(lote,0,1.154,0,1.753,.109,1.194);
  bloco(prata,0,1.204,0,1.715,.035,1.145);
  bloco(gelo,0,1.219,0,1.67,.023,1.10);
  placa(etiqueta,0,1.233,0,.942,.432,0,-meia);
  for(const s of lados){
   bloco(breu,.682*s,.025,0,.315,.05,1.19);
   bloco(cinza,.686*s,.085,0,.278,.075,1.21);
   bloco(prata,0,.158,s*.588,1.73,.052,.041);
   bloco(claro,0,.983,s*.587,1.7,.049,.036);
   bloco(naval,0,.671,s*.583,1.012,.51,.042);
   placa(etiqueta,0,.675,s*.607,.97,.445,s>0?0:PI);
   placa(aviso,s*.865,.695,0,.605,.36,s*meia);
   bloco(prata,s*.848,.674,0,.023,.455,.732);
   for(let j=-4;j<=4;j++){
    const x=j*.124;
    bloco(lote,x,.324,s*.583,.069,.159,.022);
    bloco(cinza,s*.859,.338,j*.074,.024,.122,.054);
    bloco(breu,s*.873,.343,j*.074,.008,.102,.028);
   }
   for(let k=0;k<3;k++){
    bloco(claro,0,1.234,s*(.305+.084*k),.99,.008,.042);
    bloco(prata,s*.857,.917+k*.043,0,.035,.021,.445);
   }
   // Alças embutidas, parafusos e faixas retrorrefletivas nas duas portas longas.
   for(const u of lados){
    const x=.815*s,z=.545*u;
    bloco(cinza,x,.641,z,.128,1.142,.138);
    bloco(claro,.836*s,.67,.564*u,.084,.81,.086);
    for(const y of [.149,1.15]){
     bloco(grafite,.813*s,y,.531*u,.168,.191,.181);
     bloco(cinza,.816*s,y,.533*u,.155,.156,.175);
     bloco(amarelo,.811*s,y,.619*u,.115,.045,.012);
     bloco(amarelo,.895*s,y,.528*u,.01,.045,.118);
    }
    for(const y of [.327,.922]){
     haste(caixa,grafite,V(x,y,.603*u),V(x,y,.621*u),.028);
     haste(caixa,prata,V(x,y,.614*u),V(x,y,.624*u),.014);
    }
    bloco(prata,s*.307,1.081,.596*u,.151,.172,.029);
    bloco(cinza,s*.307,1.078,.611*u,.114,.109,.017);
    bloco(breu,s*.307,1.089,.624*u,.078,.04,.002);
    bloco(amarelo,s*.307,1.061,.624*u,.08,.02,.002);
    bloco(naval,s*.625,.656,u*.581,.142,1.108,.049);
    bloco(laranja,s*.625,.626,u*.608,.105,1.159,.025);
    for(const d of lados)bloco(costura,.625*s+d*.042,.63,u*.622,.007,1.151,.004);
    bloco(grafite,.625*s,.415,u*.613,.122,.177,.021);
    bloco(claro,.625*s,.412,u*.622,.107,.124,.003);
    bloco(breu,.625*s,.413,u*.624,.069,.076,.0008);
    bloco(prata,.625*s,.401,u*.6246,.085,.016,.0008);
    bloco(claro,s*.877,.744,u*.442,.034,.209,.069);
    bloco(breu,s*.895,.744,u*.442,.008,.134,.045);
   }
   bloco(laranja,s*.625,1.237,0,.111,.023,1.218);
   for(const k of lados)bloco(costura,s*.625+k*.044,1.248,0,.006,.004,1.196);
   bloco(breu,s*.625,.028,0,.148,.047,1.20);
   for(const y of [.194,.947]){
    haste(caixa,malha,V(-.83,y,.609*s),V(.83,y,.609*s),.011);
    haste(caixa,malha,V(.886*s,y,-.538),V(.886*s,y,.538),.011);
   }
   // Rede cruzada rente aos painéis. A área de leitura das etiquetas fica livre.
   for(let k=0;k<9;k++){
    const x=-.81+.18*k;
    for(const d of lados)haste(caixa,malha,V(x,.296+d*.103,.605*s),V(x+.18,.296-d*.103,.605*s),.008);
    forma(caixa,clipe,x+.09,.296,s*.608,.015,.015,.012,ovalLeve);
   }
   for(let k=0;k<5;k++){
    const z=-.535+.214*k;
    for(const d of lados)haste(caixa,malha,V(s*.888,.301+d*.103,z),V(s*.888,.301-d*.103,z+.214),.009);
    forma(caixa,clipe,s*.888,.302,z+.107,.011,.014,.014,ovalLeve);
   }
   for(const u of lados){
    const x=s*.739,z=u*.469;
    bloco(grafite,x,1.224,z,.143,.05,.132);
    bloco(farolete,s*.819,.739,u*.609,.09,.057,.023);
    bloco(farolete,s*.888,.738,u*.551,.021,.058,.087);
   }
  }
  unir(caixa);
  function fita(a,b,largura,prof,material,dx=0,dz=0){
   const rumo=b.clone().sub(a),x=V(rumo.z,0,-rumo.x).normalize();
   const y=rumo.clone().normalize(),z=V().crossVectors(x,y);
   const p=a.clone().lerp(b,.5).addScaledVector(x,dx).addScaledVector(z,dz);
   const o=box(arnes,material,p.x,p.y,p.z,largura,rumo.length(),prof);
   o.quaternion.setFromRotationMatrix(new T.Matrix4().makeBasis(x,y,z));
  }
  // Quatro pernas de fita, com bainha de proteção, costura e olhais.
  for(const s of lados)for(const u of lados){
   const x=s*.739,z=u*.469;
   const a=V(x,1.285,z),b=V(s*.053,2.326,u*.028);
   const eixo=b.clone().sub(a),tangente=V(eixo.z,0,-eixo.x).normalize();
   const angulo=atan2(-tangente.z,tangente.x);
   aro(arnes,prata,x,1.275,z,.059,.016,angulo);
   fita(a,b,.092,.023,laranja);
   for(const k of lados){
    fita(a,b,.012,.026,amarelo,k*.036);
    fita(a,b,.004,.027,costura,k*.023);
   }
   for(const h of [.051,.947]){
    const de=a.clone().lerp(b,h-.051),ate=a.clone().lerp(b,h+.051);
    fita(de,ate,.108,.041,grafite);
    const p=a.clone().lerp(b,h);
    haste(arnes,claro,p.clone().addScaledVector(tangente,-.062),p.clone().addScaledVector(tangente,.062),.022);
   }
   const p=a.clone().lerp(b,.76),q=a.clone().lerp(b,.835);
   fita(p,q,.097,.03,gelo);
   for(const h of [.771,.786,.819])fita(a.clone().lerp(b,h),a.clone().lerp(b,h+.006),.097,.034,breu);
  }
  aro(arnes,prata,0,2.405,0,.102,.025,meia);
  aro(arnes,cinza,0,2.359,0,.084,.021);
  linha(arnes,amarelo,[[0,2.684,0],[0,2.603,0],[-.074,2.562,0],[-.073,2.48,0],[-.02,2.45,0],[.061,2.463,0],[.096,2.53,0]],.032);
  haste(arnes,grafite,V(.098,2.533,0),V(.014,2.611,0),.014);
  haste(arnes,cinza,V(0,2.604,0),V(0,2.704,0),.064);
  haste(arnes,amarelo,V(0,2.622,0),V(0,2.683,0),.079);
  haste(arnes,prata,V(0,2.651,-.082),V(0,2.651,.082),.023);
  forma(arnes,grafite,0,altura,0,.071,.065,.071);
  unir(arnes);
  // A trama do cabo repete por metro, inclusive durante o recolhimento.
  const trama=texture(96,128,(c,w,h)=>{
   c.fillStyle='#344755';c.fillRect(0,0,w,h);
   for(let i=-6;i<10;i++){
    for(const [cor,dy,r] of [['#121b26',0,10],['#90a3ad',6,5],['#57677b',11,5]]){
     c.strokeStyle=cor;c.lineWidth=r;c.beginPath();
     c.moveTo(0,i*32+dy);c.lineTo(w,i*32+96+dy);c.stroke();
    }
   }
  });
  const trancado=paint(0xffffff,{map:trama,shininess:42,specular:0x363d43,emissive:0x07090f});
  const cabo=mesh(cyl,trancado,0,.5,0,cabos);
  const reserva=mesh(cyl,grafite,.061,.5,0,cabos);
  cabo.name='Aratu · Cabo principal';reserva.name='Aratu · Retenção';
  const terminais=lados.map(s=>{
   const g=group(cabos);
   box(g,grafite,.018,s*.09,0,.175,.152,.118);
   box(g,amarelo,.018,s*.078,0,.182,.094,.129);
   for(const k of lados)haste(g,cinza,V(k*.036+.018,s*.08,-.074),V(k*.036+.018,s*.08,.074),.016);
   for(let i=0;i<3;i++)haste(g,i===1?amarelo:grafite,V(0,s*(.161+i*.042),0),V(0,s*(.204+i*.042),0),.048);
   unir(g);return g;
  });
  const fundo=V(),centro=V(),anterior=V(),velAnterior=V(),velGancho=V();
  const n=V(0,-1,0),v=V(),horizontal=V(),translacao=new T.Matrix4();
  const limite=27*PI/180,abertura=sin(limite),prumo=cos(limite);
  let iniciado=false,antes=0,rumo=0,tempo=0;
  function projetar(){
   v.addScaledVector(n,-v.dot(n));
  }
  function balancar(dt,gancho,comprimento){
   // n vai do helicóptero à manilha, v é a velocidade relativa tangencial.
   // A variação da velocidade do gancho é um impulso oposto no referencial móvel.
   velGancho.subVectors(gancho,anterior).multiplyScalar(1/dt);
   v.add(velAnterior).sub(velGancho);velAnterior.copy(velGancho);
   projetar();
   const passos=Math.ceil(dt*120),h=dt/passos;
   let L=antes;
   for(let j=1;j<=passos;j++){
    const novo=mix(antes,comprimento,j/passos);
    // Variação do raio do pêndulo. O freio limita energia em manobras bruscas.
    v.multiplyScalar(L/novo);L=novo;
    v.y-=9.81*h;
    projetar();
    const omega=sqrt(9.81/L);
    v.clampLength(0,Math.min(9,1.04*omega*L)).multiplyScalar(exp(-h*(.31+.76*omega)));
    n.addScaledVector(v,h/L).normalize();projetar();
    if(n.y>-prumo){
     horizontal.set(n.x,0,n.z).normalize();
     n.copy(horizontal).multiplyScalar(abertura);n.y=-prumo;
     // No limite, o freio remove só o movimento para fora do cone.
     horizontal.multiplyScalar(prumo);horizontal.y=abertura;
     v.addScaledVector(horizontal,-Math.max(0,v.dot(horizontal)));projetar();
    }
   }
  }
  function atualizar(dt,gancho,comprimento,yaw=0,cor=0,reset=false){
   const L=clamp(comprimento,3.4,55)-altura;
   if(!iniciado||reset){
    n.set(0,-1,0);v.set(0,0,0);velAnterior.set(0,0,0);
    rumo=yaw;tempo=0;iniciado=true;
   }else if(dt>0){
    balancar(dt,gancho,L);
    const delta=yaw-rumo;
    rumo+=atan2(sin(delta),cos(delta))*(1-exp(-dt*4.1));
    tempo+=dt;
   }
   anterior.copy(gancho);antes=L;
   fundo.copy(gancho).addScaledVector(n,L);fundo.y-=altura;
   centro.copy(fundo);centro.y+=.625;
   // O referencial de entrada e os dois pontos de saída são sempre mundiais.
   parent.updateWorldMatrix(true,false);
   root.matrixAutoUpdate=false;
   root.matrix.copy(parent.matrixWorld).invert().multiply(translacao.setPosition(fundo));
   root.matrix.decompose(root.position,root.quaternion,root.scale);root.matrixWorldNeedsUpdate=true;
   root.updateWorldMatrix(false,false);
   caixa.rotation.y=arnes.rotation.y=rumo;
   lote.color.setHex(paleta[cor]??paleta[0]);
   farolete.color.setHex(0xffae13).multiplyScalar(calmo?1:.78+.22*cos(tempo*4));
   cabos.position.y=altura;
   cabos.quaternion.setFromUnitVectors(vertical,horizontal.copy(n).negate());
   cabo.position.y=reserva.position.y=L/2;
   cabo.scale.set(.036,L,.036);reserva.scale.set(.018,L,.018);
   trama.repeat.y=L*4;
   terminais[0].position.y=L;
  }
  return {root,atualizar,centro,fundo};
 }
 return {criar};
})();
