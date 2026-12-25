'use strict';
// Hidrovoo · balizas suspensas e apoio náutico. A abertura de cada anel
// corresponde ao raio interno enviado pelo controle. O cenário não calcula a nota.
const arena28=(()=>{
 const mar=-.65,tau=Math.PI*2,dois=[-1,1],{sin,cos}=Math;
 const bordo=0x11253b,carvao=0x091621,metal=0x758da6,perola=0xf5efdb,
       agua=0x13ffe3,frio=0x9cffff,sol=0xffb538,coral=0xff5926;
 const v=(x,y,z)=>new T.Vector3(x,y,z);

 // Uma só malha por baliza. O mesmo molde serve aos oito tamanhos e números.
 function oficina(){
  const p=[],n=[],c=[],indices=[],acao=[],cor=new T.Color(),matriz=new T.Matrix4(),normais=new T.Matrix3();
  const cubo=new T.BoxGeometry(),cano=new T.CylinderGeometry(1,1,1,10),bola=new T.SphereGeometry(1,10,7);
  const rebite=new T.SphereGeometry(1,7,5),fio=new T.CylinderGeometry(1,1,1,6);
  const Y=v(0,1,0),q=new T.Quaternion(),aux=v(0,0,0);
  function ponto(a,b,d,h,i,j,modo){
   p.push(a,b,d);n.push(h,i,j);c.push(cor.r,cor.g,cor.b);acao.push(modo)
  }
  function parte(geo,col,loc,s,rot,modo){
   const k=p.length/3,{position,normal}=geo.attributes;
   matriz.compose(loc,rot,s);normais.getNormalMatrix(matriz);cor.set(col);
   for(let i=0;i<position.count;i++){
    aux.fromBufferAttribute(position,i).applyMatrix4(matriz);
    const {x,y,z}=aux;
    aux.fromBufferAttribute(normal,i).applyNormalMatrix(normais);
    ponto(x,y,z,aux.x,aux.y,aux.z,modo)
   }
   for(const a of geo.index.array)indices.push(a+k)
  }
  function bloco(col,x,y,z,w,h,d,modo=0,rz=0,ry=0,rx=0){
   parte(cubo,col,v(x,y,z),v(w,h,d),q.setFromEuler(new T.Euler(rx,ry,rz,'YXZ')),modo)
  }
  function esfera(col,x,y,z,w,h,d,modo=0){
   parte(Math.max(w,h,d)<.077?rebite:bola,col,v(x,y,z),v(w,h,d),q.identity(),modo)
  }
  function barra(col,a,b,r,modo=0){
   const ini=v(...a),dir=v(...b).sub(ini);
   parte(r<.025?fio:cano,col,ini.addScaledVector(dir,.5),v(r,dir.length(),r),q.setFromUnitVectors(Y,dir.normalize()),modo)
  }
  function face(col,a,b,d,e,modo=0){
   const j=p.length/3,normal=v(...b).sub(v(...a)).cross(v(...d).sub(v(...a))).normalize();
   cor.set(col);
   for(const pt of e?[a,b,d,e]:[a,b,d])ponto(...pt,normal.x,normal.y,normal.z,modo);
   indices.push(j,j+1,j+2);if(e)indices.push(j,j+2,j+3)
  }
  // Coroa no plano XY ou XZ. Os pequenos perfis cônicos dão relevo ao aro.
  function aro(col,r1,z1,r2,z2,modo=0,ini=0,fim=tau,nav=null){
   const segmentos=Math.ceil((fim-ini)*18),[x,y,z]=nav||[0,0,0];
   const pt=(r,a,h)=>nav?[x+r*cos(a),y+h,z+r*sin(a)]:[r*cos(a),r*sin(a),h];
   for(let i=0;i<segmentos;i++){
    const a=ini+(fim-ini)*i/segmentos,b=ini+(fim-ini)*(i+1)/segmentos;
    face(col,pt(r1,a,z1),pt(r2,a,z2),pt(r2,b,z2),pt(r1,b,z1),modo)
   }
  }
  function montar(){
   const g=new T.BufferGeometry();
   for(const [nome,val,tam] of [['position',p,3],['normal',n,3],['tinta',c,3],['acao',acao,1]])
    g.setAttribute(nome,new T.Float32BufferAttribute(val,tam));
   g.setIndex(indices);g.computeBoundingSphere();return g
  }
  return {bloco,esfera,barra,face,aro,montar}
 }

 function molde(){
  const {bloco,barra,esfera,aro,face,montar}=oficina();
  // Para 114 lados, a apótema de raio 1,0004 permanece maior do que 1.
  aro(carvao,1.0004,-.055,1.0004,.055);
  aro(frio,1.0004,.055,1.015,.072,2);
  aro(agua,1.015,.072,1.066,.072,2);
  aro(bordo,1.066,.072,1.11,.06);
  aro(metal,1.11,.06,1.132,.037);
  aro(carvao,1.132,.037,1.132,-.044);
  aro(metal,1.132,-.044,1.10,-.066);
  aro(agua,1.10,-.066,1.03,-.066,2);
  aro(bordo,1.03,-.066,1.0004,-.055);
  for(let i=0;i<24;i++){
   const a=i*tau/24;
   aro(i%3?perola:sol,1.097,.07,1.115,.066,i%3?0:1,a-.1,a+.1);
   aro(agua,1.073,.074,1.09,.074,3,a-.097,a+.097);
   rebite(a)
  }
  function rebite(a){
   const x=cos(a),y=sin(a);
   bloco(bordo,x*1.102,y*1.102,0,.083,.027,.146,0,a);
   bloco(metal,x*1.104,y*1.104,.075,.018,.018,.008,0,a)
  }
  for(const s of dois){
   // Dois propulsores carenados. A hélice é animada no espaço local.
   const x=1.31*s,y=.57;
   for(const j of dois){
    barra(metal,[.956*s,.48,j*.036],[x,.53,j*.098],.018);
    barra(carvao,[.829*s,.67,j*.036],[x,.53,j*.098],.014)
   }
   esfera(bordo,x,y-.066,0,.09,.065,.087);
   const centro=[x,y,0];
   aro(bordo,.211,-.053,.215,.034,0,0,tau,centro);
   aro(perola,.215,.034,.192,.042,0,0,tau,centro);
   aro(agua,.215,-.03,.216,-.005,2,0,tau,centro);
   aro(carvao,.192,.042,.188,-.053,0,0,tau,centro);
   aro(sol,.188,-.053,.211,-.053,1,0,tau,centro);
   barra(metal,[x,y-.08,0],[x,y+.05,0],.038);
   // Núcleo e presilhas dos propulsores, fora do raio de passagem da prova.
   barra(coral,[x,y-.043,0],[x,y-.024,0],.045);
   barra(bordo,[x,y+.028,0],[x,y+.049,0],.046);
   barra(perola,[x,y+.049,0],[x,y+.056,0],.022);
   for(let k=0;k<6;k++){
    const a=k*tau/6;
    bloco(bordo,x+.204*cos(a),y+.04,.204*sin(a),.025,.013,.034,0,0,-a);
    bloco(metal,x+.204*cos(a),y+.049,.204*sin(a),.012,.006,.012,0,0,-a)
   }
   barra(coral,[.964*s,.505,.054],[1.116*s,.564,.092],.008);
   barra(metal,[.951*s,.527,.055],[1.131*s,.579,.108],.011);
   for(let k=0;k<3;k++){
    const a=k*tau/3;
    barra(bordo,[x,y-.034,0],[x+.191*cos(a),y-.034,.191*sin(a)],.011);
    bloco(metal,x+.094*cos(a),y+.009,.094*sin(a),.169,.009,.049,4,0,-a);
    bloco(sol,x+.164*cos(a),y+.009,.164*sin(a),.022,.011,.051,4,0,-a)
   }
   esfera(s>0?0x87ff87:0xff4930,x+.215*s,y,0,.024,.022,.022,1);
   // Duas divisas de aproximação por lado, fora do volume útil.
   for(let j=0;j<2;j++){
    const h=1.13+j*.177;
    for(const k of dois){
     bloco(bordo,(h+.079)*s,k*.116,.005,.097,.335,.082,0,-s*k*.57);
     bloco(j?sol:frio,(h+.079)*s,k*.116,.051,.069,.291,.014,j?1:2,-s*k*.57)
    }
   }
  }
  // Placa do posto e dígitos de segmentos chanfrados, sem textura ou fonte.
  for(const s of dois){
   barra(carvao,[s*.269,1.076,0],[s*.269,1.32,0],.032);
   bloco(sol,s*.397,1.354,0,.038,.359,.091,1);
   bloco(perola,0,1.354+s*.233,0,.71,.019,.082)
  }
  bloco(bordo,0,1.354,0,.776,.464,.11);
  bloco(carvao,0,1.354,.057,.728,.429,.008);
  for(let j=0;j<2;j++){
   const centro=j?.154:-.154;
   const segmentos=[[0,.175,0], [.107,.0875,1],[.107,-.0875,1],[0,-.175,0],
                    [-.107,-.0875,1],[-.107,.0875,1],[0,0,0]];
   segmentos.forEach(([a,b,d],k)=>{
    const modo=j?10+k:k===6?17:1;
    const pt=(x,y)=>[centro+a+(d?y:x)+.078*(b+(d?x:y)),1.354+b+(d?x:y),.065];
    const l=d?.085:.103;
    face(0xfff8d9,pt(-l,0),pt(-l+.03,-.028),pt(l-.03,-.028),pt(l,0),modo);
    face(0xfff8d9,pt(l,0),pt(l-.03,.028),pt(-l+.03,.028),pt(-l,0),modo)
   })
  }
  return montar()
 }
 function catamara(){
  const {bloco,barra,esfera,face,montar}=oficina();
  const casco=0x086b88,vidro=0x15344a;
  // Casco estreito à vante com roda de proa inclinada e costado em três tons.
  const cortes=[[-6.51,.042],[-6.1,.24],[-5,.57],[-3.5,.699],[-1,.764],[3.8,.717],[5.23,.663],[5.49,.55]];
  const linhas=[[-.86,.41],[.07,.79],[.247,.87],[.575,.959],[.67,.98],[.87,1.03],[1,1.0]];
  const cores=[bordo,coral,casco,perola,casco,bordo];
  for(const s of dois){
   const eixo=1.746*s;
   function pt(i,j,l){
    const [z,w]=cortes[i],[y,k]=linhas[j];
    return [eixo+w*k*l,y,z+Math.max(0,-4-z)*(1-y)*.165]
   }
   for(let i=1;i<cortes.length;i++){
    for(let j=1;j<linhas.length;j++)for(const l of dois)
     face(cores[j-1],pt(i-1,j-1,l),pt(i,j-1,l),pt(i,j,l),pt(i-1,j,l));
    face(perola,pt(i-1,6,1),pt(i,6,1),pt(i,6,-1),pt(i-1,6,-1))
   }
   for(const i of [0,7])for(let j=1;j<linhas.length;j++)
    face(cores[j-1],pt(i,j-1,1),pt(i,j-1,-1),pt(i,j,-1),pt(i,j,1));
   // Defensas pendentes, vigias e luzes de bombordo e boreste.
   for(const z of [-3.7,-2.2,1.8,3.1,4.33]){
    barra(metal,[2.34*s,1.38,z],[2.52*s,.43,z],.018);
    esfera(carvao,s*2.512,.612,z,.164,.406,.151);
    for(const y of [.363,.836])barra(bordo,[s*2.512,y,z],[s*2.512,y+.028,z],.141);
    bloco(metal,s*2.313,1.378,z,.079,.068,.064)
   }
   for(let j=0;j<4;j++)esfera(vidro,s*2.486,.757,-1.6+j*.75,.044,.078,.139);
   bloco(perola,s*2.27,1.001,.1,.075,.064,10.31);
   for(const z of [-4.99,-3.31,-2.1,-.7,.7,2.1,3.31,4.99])
    barra(metal,[2.296*s,1,z],[2.296*s,1.815,z],.024);
   for(const h of [1.38,1.815])barra(perola,[2.296*s,h,-5],[2.296*s,h,5],.019);
   bloco(bordo,1.7*s,.838,5.58,.678,1.146,.737,0,0,0,-.1);
   bloco(metal,1.7*s,1.21,5.587,.694,.107,.761);
   // Motores de popa com frisos, telas de captação e suportes articulados.
   bloco(coral,1.7*s,.89,5.944,.617,.081,.047);
   bloco(perola,1.7*s,.975,5.946,.621,.023,.036);
   for(let j=0;j<4;j++)bloco(carvao,1.7*s,.678+j*.049,5.972,.45,.023,.041);
   for(const u of dois){
    bloco(metal,1.7*s+.212*u,.307,5.626,.087,.481,.124);
    barra(bordo,[1.7*s+.212*u,.588,5.594],[1.7*s+.212*u,.197,5.749],.039)
   }
   // Defensas de proa e guia de amarração.
   bloco(metal,eixo,1.023,-5.361,.302,.051,.486);
   for(const z of [-5.522,-5.221]){
    barra(bordo,[eixo,1.039,z],[eixo,1.207,z],.058);
    barra(metal,[eixo,1.183,z],[eixo,1.228,z],.082)
   }
   barra(perola,[eixo,1.064,-5.57],[1.79*s,1.108,-5.998],.021);
   barra(metal,[1.79*s,1.097,-6.12],[1.79*s,1.098,-5.912],.04);
   for(const h of [1.381,1.814]){
    barra(perola,[2.296*s,h,-5],[1.266*s,h,-5],.021);
    barra(perola,[2.296*s,h,5],[1.266*s,h,5],.021)
   }
   for(const z of [-5,5])barra(metal,[1.266*s,1,z],[1.266*s,1.812,z],.023);
   bloco(0xffdbb5,2.218*s,1.081,.23,.048,.045,9.98,1);
   // Cabine com para-brisa inclinado e cobertura.
   bloco(vidro,1.212*s,2.196,.378,.07,1.124,4.114,7);
   for(let z=-1.669;z<2.5;z+=1.023)bloco(perola,s*1.25,2.216,z,.078,1.247,.077);
   for(const y of [1.79,2.701])bloco(bordo,s*1.261,y,.392,.04,.051,4.124);
   for(let j=0;j<4;j++)bloco(0x668996,s*1.253,2.494,j*1.022-1.153,.015,.034,.94);
   bloco(metal,s*1.213,1.087,.142,.102,.069,4.401);
   bloco(0x163b50,s*1.26,1.708,.24,.032,.046,4.497);
   bloco(bordo,s*.536,2.213,-1.933,.059,1.171,.068,0,0,0,.425);
   barra(metal,[s*.472,2.76,-1.738],[s*.601,2.163,-2.003],.018);
   barra(carvao,[s*.317,2.151,-2.008],[s*.846,2.151,-2.008],.022);
   bloco(bordo,s*.482,2.151,2.482,.057,1.273,.062);
   // Escotilhas com venezianas e soleira.
   bloco(bordo,s*.622,1.368,-2.135,.783,.301,.044);
   for(let k=0;k<4;k++)bloco(metal,s*.622,1.264+k*.063,-2.166,.702,.021,.029);
   bloco(metal,s*.788,1.193,2.576,.454,.183,.037);
   for(let k=0;k<4;k++)bloco(carvao,s*.788,1.137+k*.039,2.599,.412,.017,.026);
   // Capas de proteção das balsas e respirador do convés superior.
   bloco(metal,.803*s,3.098,.459,.492,.101,1.64);
   barra(perola,[s*.803,3.295,-.342],[s*.803,3.295,1.247],.217);
   for(const z of [-.091,.922]){
    barra(metal,[s*.803,3.295,z-.046],[s*.803,3.295,z+.046],.233);
    bloco(coral,s*.803,3.517,z,.206,.029,.058)
   }
   bloco(perola,s*.769,3.15,-1.423,.659,.227,.812);
   bloco(bordo,s*.769,3.27,-1.423,.617,.039,.773);
   for(let j=-2;j<=2;j++)bloco(metal,s*.769,3.296,-1.423+j*.139,.571,.031,.065);
   bloco(perola,s*.679,3.084,1.926,.682,.087,.921);
   bloco(vidro,s*.679,3.139,1.926,.62,.025,.842,7);
   barra(bordo,[s*1.19,3.018,1.876],[s*1.19,3.341,1.876],.062);
   barra(metal,[s*1.19,3.325,1.876],[s*1.19,4.328,1.876],.018);
   bloco(coral,s*1.192,4.354,1.876,.045,.103,.044);
   for(const z of [-1.765,2.193]){
    barra(metal,[s*1.376,3.071,z],[s*1.37,3.213,z],.021);
    barra(metal,[s*1.37,3.193,z],[s*.982,3.193,z],.021)
   }
   barra(metal,[s*1.37,3.19,-1.765],[s*1.37,3.19,2.193],.025);
   barra(perola,[1.205*s,1.71,-2.133],[1.205*s,2.82,-1.64],.074);
   bloco(agua,1.51*s,2.86,.16,.034,.076,4.819,1);
   esfera(s<0?0xff3d38:0x25ff8b,s*1.485,3.03,-2.207,.092,.07,.109,1);
   // Boias com quatro fitas retrorrefletivas e retinida presa à balaustrada.
   // A seção nasce no mesmo lote do barco e fica fora do corredor da equipe.
   for(const z of [-3.048,2.475]){
    const anel=(a,b)=>[s*(2.415+.073*sin(b)),1.497+(.293+.079*cos(b))*cos(a),z+(.293+.079*cos(b))*sin(a)];
    const cabo=a=>[s*2.419,1.497+.402*cos(a),z+.402*sin(a)];
    for(let i=0;i<24;i++){
     const a=i*tau/24,b=(i+1)*tau/24,col=i%6<2?perola:coral;
     for(let j=0;j<6;j++){
      const u=j*tau/6,v=(j+1)*tau/6;
      face(col,anel(a,u),anel(b,u),anel(b,v),anel(a,v))
     }
     if(i%2===0)barra(perola,cabo(a),cabo(a+tau/12),.009);
     if(i%6===0)barra(metal,cabo(a),[s*2.46,1.497+.318*cos(a),z+.318*sin(a)],.015)
    }
    for(const u of dois){
     barra(bordo,[s*2.289,1.81,z+.145*u],[s*2.358,1.69,z+.145*u],.024);
     barra(bordo,[s*2.344,1.69,z+.145*u],[s*2.48,1.694,z+.145*u],.021)
    }
   }
   // Grelha da capota, conduíte e ligação do comando aos dois motores.
   bloco(carvao,s*1.7,1.419,5.522,.489,.044,.372,0,0,0,-.1);
   for(let i=-2;i<=2;i++)bloco(metal,s*1.7,1.443+i*.006,5.522+i*.063,.425,.016,.021,0,0,0,-.1);
   const comando=[[s*1.467,1.113,5.274],[s*1.344,1.217,5.083],[s*1.093,1.17,4.961],[s*1.016,1.03,4.939]];
   for(let i=1;i<comando.length;i++)barra(carvao,comando[i-1],comando[i],.033);
   bloco(metal,s*1.017,1.077,4.94,.115,.083,.126);
   // Buzinas com cornetas cônicas de comprimentos diferentes no convés alto.
   const x=s*.253,z=s<0?-1.798:-1.616;
   bloco(metal,x,3.097,-1.137,.109,.129,.288);
   barra(perola,[x,3.21,-.961],[x,3.21,z+.173],.071);
   for(let j=0;j<12;j++){
    const a=j*tau/12,b=(j+1)*tau/12,p=(t,r,h)=>[x+r*cos(t),3.21+r*sin(t),z+h];
    face(metal,p(a,.068,.2),p(a,.135,0),p(b,.135,0),p(b,.068,.2));
    face(carvao,p(a,.12,.005),p(b,.12,.005),[x,3.21,z+.094])
   }
  }
  bloco(bordo,0,.817,.1,4.25,.343,10.13);
  bloco(0xcc915d,0,.998,.1,4.28,.089,10.057);
  for(let i=-10;i<=10;i++)bloco(0x7f5842,i*.2,1.046,.1,.012,.007,10.03);
  bloco(perola,0,1.396,.223,2.513,.745,4.693);
  bloco(coral,0,1.501,.223,2.539,.201,4.713);
  bloco(vidro,0,2.225,-1.89,2.423,1.214,.092,7,0,0,.425);
  bloco(vidro,0,2.225,2.419,2.406,1.134,.09,7);
  bloco(bordo,0,1.893,2.572,.914,1.733,.059);
  bloco(coral,0,1.888,2.61,.849,1.658,.047);
  bloco(bordo,0,2.154,2.635,.688,.85,.033);
  bloco(vidro,0,2.154,2.657,.59,.76,.024,7);
  bloco(perola,.29,1.653,2.653,.19,.041,.052);
  for(let k=0;k<4;k++)bloco(bordo,0,1.253+k*.076,2.642,.613,.039,.046);
  for(const y of [1.37,1.92,2.48])bloco(metal,-.399,y,2.646,.082,.108,.029);
  bloco(metal,0,1.1,2.646,.855,.089,.193);
  for(let k=0;k<10;k++)bloco(bordo,-.356+k*.08,1.153,2.649,.025,.019,.156);
  // Alçapão, barras antiderrapantes e escada entre os dois flutuadores.
  bloco(metal,0,1.055,-3.442,1.34,.025,.846);
  bloco(bordo,0,1.073,-3.442,1.26,.017,.775);
  for(let k=0;k<5;k++)bloco(metal,0,1.092,-3.715+k*.137,1.184,.022,.052);
  for(const s of dois){
   barra(metal,[.4*s,1.78,4.857],[.4*s,1.59,5.31],.03);
   barra(metal,[.4*s,1.59,5.31],[.4*s,.032,5.31],.03);
   barra(metal,[.4*s,1.788,4.858],[.4*s,1.06,4.858],.03)
  }
  for(let j=0;j<4;j++)barra(perola,[-.4,.202+j*.236,5.311],[.4,.202+j*.236,5.311],.029);
  bloco(perola,0,2.856,.16,3.021,.168,4.859);
  bloco(bordo,0,2.994,.16,3.072,.111,4.903);
  barra(metal,[0,3,0],[0,6.402,0],.052);
  barra(metal,[-.99,4.885,0],[.99,4.885,0],.033);
  esfera(perola,0,4.05,0,.409,.155,.409);
  barra(bordo,[0,4.017,0],[0,4.062,0],.405);
  for(const s of dois){
   barra(metal,[.766*s,4.874,0],[.766*s,5.019,0],.049);
   barra(perola,[.766*s,5.012,0],[.766*s,5.176,0],.064,1);
   barra(coral,[.766*s,5.174,0],[.766*s,5.212,0],.067)
  }
  esfera(sol,0,6.45,0,.104,.136,.104,1);
  // Guirlanda em dois cabos. O vento atua na ponta solta.
  for(const s of dois){
   const cabo=p=>[0,6.157-4.31*p,s*4.75*p];
   barra(metal,cabo(0),cabo(1),.015);
   barra(metal,[0,1,4.75*s],cabo(1),.034);
   for(let j=0;j<8;j++){
    const u=.054+j*.117,[x,y,z]=cabo(u);
    face([coral,perola,agua,sol][j%4],cabo(u),cabo(u+.084),[x+.289,y-.706,z+.165*s],null,5)
   }
  }
  function fiscal(x,z,pele,camisa,j){
   const bot=1.047,cinto=0x162a3e,azul=0x174458;
   // Pessoal de apoio. Componentes das mãos usam o mesmo canal do antebraço,
   // sem alterar sua trajetória nem acrescentar ossos ao cenário.
   for(const s of dois){
    const a=[x,bot+.13,z+s*.182],joelho=[x+.088,bot+.451,z+s*.16];
    esfera(bordo,x+.059,1.12,z+s*.182,.184,.074,.093);
    bloco(carvao,x+.058,1.066,z+s*.182,.282,.032,.155);
    for(let k=0;k<3;k++)bloco(metal,x+.084+k*.026,1.18,z+s*.182,.011,.009,.112,0,0,0,-.119);
    barra(bordo,a,joelho,.081);barra(bordo,joelho,[x,bot+.815,z+s*.116],.101);
    esfera(bordo,...joelho,.081,.092,.086);
    barra(0x1e3647,[x+.08,bot+.547,z+s*.167],[x+.054,bot+.634,z+s*.154],.103);
    const ombro=[x,bot+1.304,z+s*.246],cotovelo=[x+.16,bot+1.047,z+s*.341];
    const acena=s*j>0,mao=[x+.328,bot+1.211,z+s*.196];
    if(acena){cotovelo[1]=bot+1.581;cotovelo[2]=z+s*.49;mao[1]=bot+1.892;mao[2]=z+s*.484}
    const interp=(u,v,t)=>u.map((r,i)=>r+(v[i]-r)*t);
    esfera(perola,...ombro,.082,.083,.079);
    barra(perola,ombro,interp(ombro,cotovelo,.808),.081);
    barra(bordo,interp(ombro,cotovelo,.793),interp(ombro,cotovelo,.887),.08);
    barra(pele,interp(ombro,cotovelo,.87),cotovelo,.064);
    esfera(pele,...cotovelo,.063,.065,.063,6);
    barra(pele,cotovelo,mao,.057,6);
    barra(cinto,interp(cotovelo,mao,.759),interp(cotovelo,mao,.914),.061,6);
    esfera(pele,...mao,.045,.073,.053,6);
    const [a1,b1,c1]=mao;
    for(let k=0;k<4;k++){
     const u=.024*(k-1.5),h=acena?[.105,.127,.121,.1][k]:.063;
     barra(pele,[a1,b1+.035,c1+u],[a1+(acena?.007:.031),b1+h,c1+u*(acena?1.343:.91)],.013,6)
    }
    barra(pele,[a1,b1,c1-s*.021],[a1+.034,b1+.048,c1-s*.073],.019,6);
    bloco(metal,x+.167,bot+1.078,z+s*.126,.057,.054,.069);
    bloco(cinto,x+.196,bot+1.078,z+s*.126,.012,.026,.047);
    esfera(pele,x+.011,bot+1.559,z+s*.131,.033,.05,.023)
   }
   esfera(bordo,x,bot+.861,z,.166,.146,.219);
   barra(cinto,[x,bot+1.365,z],[x,bot+1.438,z],.113);
   barra(pele,[x,bot+1.394,z],[x,bot+1.511,z],.079);
   const cortes=[[.797,.14,.197,bordo],[.912,.176,.215,camisa],[1.055,.177,.239,camisa],
    [1.167,.185,.254,perola],[1.229,.188,.256,camisa],[1.304,.177,.235,camisa],
    [1.373,.144,.175,camisa],[1.4,.103,.128,cinto]];
   for(let i=1;i<cortes.length;i++){
    const p=(k,a,d=0)=>[x+(cortes[k][1]+d)*cos(a),bot+cortes[k][0],z+(cortes[k][2]+d)*sin(a)];
    const fita=(cor,a,b,e)=>face(cor,p(i-1,a,e),p(i-1,b,e),p(i,b,e),p(i,a,e));
    for(let k=0;k<16;k++)fita(cortes[i-1][3],k*tau/16,(k+1)*tau/16,0);
    fita(cinto,-.06,.06,.003);
    for(const u of dois)fita(cinto,u*.482,u*.662,.004)
   }
   bloco(metal,x+.179,bot+.87,z,.041,.059,.083);
   bloco(cinto,x+.2,bot+.87,z,.016,.026,.046);
   bloco(cinto,x+.178,bot+1.27,z-.102,.053,.108,.079);
   barra(cinto,[x+.183,bot+1.324,z-.126],[x+.183,bot+1.409,z-.126],.007);
   for(let k=0;k<3;k++)bloco(metal,x+.207,bot+1.244+k*.017,z-.102,.009,.006,.057);
   esfera(carvao,x-.041,bot+1.606,z,.119,.171,.14);
   esfera(pele,x+.012,bot+1.571,z,.136,.197,.141);
   esfera(pele,x+.137,bot+1.557,z,.035,.042,.024);
   for(const s of dois){
    esfera(bordo,x+.138,bot+1.598,z+s*.052,.031,.041,.058);
    esfera(azul,x+.156,bot+1.602,z+s*.052,.018,.024,.043);
    barra(bordo,[x+.131,bot+1.609,z+s*.083],[x+.011,bot+1.61,z+s*.14],.01);
    barra(0x5f312b,[x+.145,bot+1.51,z],[x+.127,bot+1.519,z+s*.036],.006)
   }
   esfera(perola,x,bot+1.725,z,.158,.103,.153);
   barra(bordo,[x,bot+1.674,z],[x,bot+1.701,z],.161);
   esfera(perola,x+.127,bot+1.681,z,.126,.016,.139);
   bloco(sol,x+.153,bot+1.74,z,.017,.039,.041)
  }
  fiscal(1.754,1.11,0x935639,coral,1);fiscal(1.18,3.85,0xdd956c,sol,-1);
  fiscal(1.81,-2.79,0xa26543,coral,-1);fiscal(-1.73,2.74,0xf3ab7e,sol,0);
  return montar()
 }
 function flutuador(){
  const {esfera,barra,montar}=oficina();
  esfera(coral,0,.101,0,.576,.479,.576);
  barra(perola,[0,.193,0],[0,.312,0],.569);
  barra(bordo,[0,.408,0],[0,1.49,0],.204);
  barra(sol,[0,.758,0],[0,1.251,0],.226,1);
  esfera(agua,0,1.507,0,.189,.167,.189,1);
  return montar()
 }
 function acabamento(comum,pos){
  // Segmentos horizontais e verticais do último algarismo. O oitavo canal
  // mantém apagado o centro do zero à esquerda.
  const partes=['12','01346','01236','1256','02356','023456','012','0123456'][pos]||'';
  const lampadas=Float32Array.from({length:8},(_,k)=>+partes.includes(String(k)));
  return new T.ShaderMaterial({side:T.DoubleSide,uniforms:{...comum,alvo:{value:0},lampadas:{value:lampadas}},
   vertexShader:`
    uniform float tempo,noite28,alvo,lampadas[8];
    attribute vec3 tinta;
    attribute float acao;
    varying vec3 cor;
    void main(){
     vec3 p=position,n=normal;
     if(acao==4.){
      vec2 e=vec2(sign(p.x)*1.31,0.);
      float a=sign(p.x)*tempo*32.;
      mat2 rot=mat2(cos(a),-sin(a),sin(a),cos(a));
      p.xz=e+rot*(p.xz-e); n.xz=rot*n.xz;
     }
     if(acao==5.)p.x+=p.x*.48*sin(p.z*4.+tempo*4.2);
     if(acao==6.)p.z+=max(0.,p.y-2.63)*.426*sin(p.x*5.+tempo*4.);
     vec4 local28=vec4(p,1.);
     #ifdef USE_INSTANCING
      local28=instanceMatrix*local28;
      n=mat3(instanceMatrix)*n;
     #endif
     vec4 mundo=modelMatrix*local28;
     gl_Position=projectionMatrix*viewMatrix*mundo;
     vec3 olho=cameraPosition-mundo.xyz;
     vec3 ver=olho/max(length(olho),.001);
     vec3 ns=normalize(mat3(modelMatrix)*n);
     vec3 sol=normalize(vec3(.33,.34,-1.));
     vec3 luz=mix(vec3(.52,.57,.63),vec3(.163,.245,.45),noite28);
     luz+=abs(dot(ns,sol))*mix(vec3(.72,.475,.21),vec3(.183,.273,.415),noite28);
     float brilho=pow(abs(dot(ns,normalize(ver+sol+vec3(.001)))),28.);
     cor=tinta*luz+.283*brilho*vec3(.99,.83,.72);
     if(acao==7.){
      float fr=1.-abs(dot(ver,ns));
      float h=reflect(-ver,ns).y;
      vec3 ceu=mix(vec3(.073,.33,.42),vec3(.53,.82,1.),smoothstep(-.21,.18,h));
      ceu+=vec3(.49,.38,.22)*(1.-smoothstep(.026,.21,abs(h)));
      cor=mix(cor,ceu,.157+.33*fr*fr);
      cor=mix(cor,vec3(.211,.138,.066),noite28*.708);
     }
     if(acao==1.)cor=tinta;
     if(acao==2.)cor=mix(vec3(.76,.335,.061),tinta,alvo);
     if(acao==3.){
      float onda=pow(.5+.5*cos(atan(p.y,p.x)*4.-tempo*3.65),3.);
      cor=tinta*alvo*(.27+1.38*onda);
     }
     if(acao>=10.)cor=mix(vec3(.011,.024,.034),tinta,lampadas[int(acao-10.)]);
     float nevoa=1.-exp(-dot(olho,olho)*.0000098);
     cor=mix(cor,mix(vec3(.928,.51,.351),vec3(.041,.025,.091),noite28),nevoa);
    }`,
   fragmentShader:`
    varying vec3 cor;
    void main(){
     gl_FragColor=vec4(cor,1.);
     #include <colorspace_fragment>
    }`})
 }

 function aura(comum){
  const g=new T.RingGeometry(1.0004,1.355,114);
  return new T.Mesh(g,new T.ShaderMaterial({
   uniforms:comum,transparent:true,depthWrite:false,blending:T.AdditiveBlending,
   vertexShader:`
    varying vec2 pt;
    void main(){
     pt=position.xy;
     gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);
    }`,
   fragmentShader:`
    varying vec2 pt;
    uniform float tempo,noite28;
    void main(){
     float r=length(pt);
     float halo=exp(-12.*abs(r-1.055));
     float onda=pow(.5+.5*cos(atan(pt.y,pt.x)*4.-tempo*3.65),3.);
     float a=(.26+.43*noite28)*(.61+.53*onda)*halo;
     gl_FragColor=vec4(.12,.98,.92,a);
     #include <colorspace_fragment>
    }`
  }))
 }
 // Reflexos quebrados na superfície e sombra do casco, inclusive em modo leve.
 function espelho(comum,barco){
  const g=new T.PlaneGeometry(barco?9:7,barco?16:11);
  const o=new T.Mesh(g,new T.ShaderMaterial({
   uniforms:{...comum,barco:{value:+barco}},transparent:true,depthWrite:false,
   vertexShader:`
    varying vec2 pt;
    void main(){
     pt=uv*2.-1.;
     gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);
    }`,
   fragmentShader:`
    varying vec2 pt;
    uniform float tempo,noite28,barco;
    void main(){
     float d=length(pt);
     float onda=sin(tempo*2.1+pt.y*68.+sin(31.*pt.x+9.*pt.y))+.43*sin(137.*pt.y+tempo*3.);
     float r=d+.075*onda;
     float a=barco>.5 ? .65*(1.-smoothstep(.51,1.,r)):
       (.12+.31*noite28)*smoothstep(-.83,.85,onda)*(1.-smoothstep(.09,.89,r));
     gl_FragColor=vec4(mix(vec3(.06,.87,.83),vec3(.004,.021,.054),barco),a);
     #include <colorspace_fragment>
    }`
  }));
  o.rotation.x=-Math.PI/2;return o
 }

 function festa(){
  const total=104,geo=new T.BufferGeometry();
  const pos=new T.BufferAttribute(new Float32Array(total*9),3).setUsage(T.DynamicDrawUsage);
  const cores=[],luz=new T.Color();
  for(let i=0;i<total;i++){
   luz.set([agua,sol,perola,coral][i%4]);
   for(let k=0;k<3;k++)cores.push(luz.r,luz.g,luz.b)
  }
  geo.setAttribute('position',pos);
  geo.setAttribute('color',new T.Float32BufferAttribute(cores,3));
  const papel=new T.Mesh(geo,new T.MeshBasicMaterial({side:T.DoubleSide,vertexColors:true,transparent:true,depthWrite:false}));
  papel.material.forceSinglePass=true;papel.frustumCulled=false;papel.visible=false;
  let idade=2,r=1;
  function abrir(p){
   papel.position.set(p.x,p.y,p.z);r=p.r;idade=0
  }
  function animar(dt,eco,reduzir){
   if(reduzir)idade=2;
   idade+=dt;papel.visible=idade<1.1;
   if(!papel.visible)return;
   const n=eco?40:total,t=idade;
   geo.setDrawRange(0,n*3);papel.material.opacity=Math.min(1,(1.1-t)*3);
   for(let i=0;i<n;i++){
    const a=2.399963*i,d=r+(1.5+1.1*sin(i))*t;
    const x=d*cos(a),y=Math.max(mar+.06-papel.position.y,d*sin(a)+(1+cos(7*i))*2.48*t-4.9*t*t);
    const z=-t*(9+5.6*cos(9*i)),b=t*11+i,h=.156*cos(b),k=.156*sin(b);
    pos.setXYZ(i*3,x+h,y+k,z);pos.setXYZ(i*3+1,x-h,y-k,z);
    pos.setXYZ(i*3+2,x+k*.69,y-h*.69,z+.097)
   }
   pos.needsUpdate=true
  }
  return {papel,animar,abrir,limpar(){papel.visible=false;idade=2}}
 }

 function criar(){
  const raiz=new T.Group(),apoio=new T.Group(),comum={tempo:{value:0},noite28:{value:0}};
  raiz.name='Balizas do Hidrovoo';apoio.name='Apoio do Hidrovoo';
  const g=molde(),balizas=[],luz=aura(comum),reflexo=espelho(comum,false),efeito=festa();
  for(let i=0;i<8;i++){
   const arco=new T.Mesh(g,acabamento(comum,i));
   arco.name='Portal 0'+(i+1);arco.visible=false;raiz.add(arco);balizas.push(arco)
  }
  luz.name='Pulso';reflexo.name='Reflexo do alvo';efeito.papel.name='Celebração';
  luz.visible=reflexo.visible=false;
  raiz.add(luz,reflexo,efeito.papel);
  const pintura=acabamento(comum,-1),barco=new T.Mesh(catamara(),pintura);
  barco.name='Catamarã Farol';barco.rotation.y=.08;
  const sombra=espelho(comum,true),boias=flutuador(),pares=[];
  apoio.add(barco,sombra);apoio.visible=false;
  const conjunto=new T.InstancedMesh(boias,pintura,6);
  conjunto.name='Boia de largada';conjunto.instanceMatrix.setUsage(T.DynamicDrawUsage);
  conjunto.boundingSphere=new T.Sphere(v(0,0,-23),23);
  apoio.add(conjunto);
  for(const s of dois)for(const d of [12,25,34]){
   const b=new T.Object3D();
   b.position.set(s*17.5,0,-d);pares.push(b)
  }
  let alvos=[];
  function preparar(lista){
   alvos=lista.slice(0,8).map(({x,y,z,r})=>({x,y,z,r}));
   balizas.forEach((aro,i)=>{
    aro.visible=false;
    const p=alvos[i];if(!p)return;
    aro.position.set(p.x,p.y,p.z);aro.scale.setScalar(p.r)
   });
   efeito.limpar();
   if(alvos.length){
    apoio.position.set(alvos[0].x,mar,alvos[0].z+35);
    barco.position.set(-21,0,-23);sombra.position.set(-21,.025,-23)
   }
   apoio.visible=!!alvos.length;
   atualizar(0,0,0,false,false,true)
  }
  function lembranca(t,noite,reduzir){
   t=reduzir?0:t;
   comum.tempo.value=t;comum.noite28.value=+!!noite;
   barco.position.y=.056*sin(1.27*t);
   barco.rotation.x=.012*sin(t*1.65);barco.rotation.z=.02*sin(t*1.73);
   pares.forEach((b,i)=>{
    b.position.y=.099*sin(1.91*t+i);b.rotation.z=.082*sin(2.63*t+i);
    b.updateMatrix();conjunto.setMatrixAt(i,b.matrix)
   });
   conjunto.instanceMatrix.needsUpdate=true
  }
  function atualizar(t,dt,indice,noite,eco,reduzir){
   lembranca(t,noite,reduzir);
   const p=alvos[indice];
   for(let i=0;i<8;i++){
    const aro=balizas[i];
    aro.visible=i>=indice&&i<=indice+(eco?1:2)&&i<alvos.length;
    aro.material.uniforms.alvo.value=+(i===indice)
   }
   luz.visible=reflexo.visible=!!p;
   if(p){
    luz.position.set(p.x,p.y,p.z+p.r*.082);luz.scale.setScalar(p.r);
    reflexo.position.set(p.x,mar+.027,p.z)
   }
   efeito.animar(dt,eco,reduzir)
  }
  function acerto(i){if(alvos[i])efeito.abrir(alvos[i])}
  return {raiz,apoio,preparar,atualizar,acerto,lembranca}
 }
 return {criar}
})();
