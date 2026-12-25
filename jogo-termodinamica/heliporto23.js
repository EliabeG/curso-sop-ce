'use strict';
// Operação Altitude · plataformas cenográficas da cidade de Costa Clara.
// A física do helicóptero e a decisão de entrega pertencem à missão.
const heliporto23=(()=>{
 function criar(parent,base,locais){
  const root=group(parent),postos=[],lados=[-1,1],{PI,cos,sin}=Math,tau=PI*2,q=PI/2;
  root.name='Operação Altitude · coberturas';
  const economico=typeof eco!=='undefined'&&eco;
  const calmo=typeof matchMedia==='function'&&matchMedia('(prefers-reduced-motion: reduce)').matches;
  let chave=487321;
  const r=()=>((chave=(Math.imul(chave,1664525)+1013904223)>>>0)/4294967296);
  const tinta=[0xd88232,0x247ba0,0x259582,0xbb4c42,0x737aba,0x198b9d];
  const grafite=0x1b2a35,aco=0x617989,aluminio=0xabb9b8,preto=0x0a1824,
   marfim=0xe4e1d2,ouro=0xf3ad3b,laranja=0xe45c2c,vermelho=0xb32727,
   petroleo=0x125562,verde=0x26ffc7,ambar=0xffb138;
  const cores=new Map(),luz=new Map(),up=V(0,1,0);
  function cor(c,acesa=false){
   if(typeof c!=='number')return c;
   const colecao=acesa?luz:cores;
   if(!colecao.has(c))colecao.set(c,acesa?flat(c):matte(c));
   return colecao.get(c);
  }
  const caixa=(pai,c,...v)=>box(pai,cor(c),...v);
  const cano=new T.CylinderGeometry(1,1,1,8),disco=new T.CylinderGeometry(1,1,1,20);
  const aro=new T.TorusGeometry(1,.061,5,24);
  function haste(g,c,a,b,d,perfil=cano){
   const dir=b.clone().sub(a),centro=a.clone().lerp(b,.5);
   const o=mesh(perfil,cor(c),centro.x,centro.y,centro.z,g);
   o.scale.set(d,dir.length(),d);o.quaternion.setFromUnitVectors(up,dir.normalize());return o;
  }
  function cilindro(g,c,x,y,z,d,h){
   const o=mesh(disco,cor(c),x,y,z,g);o.scale.set(d,h,d);return o;
  }
  function placa(p,m,x,y,z,w,h,ry=0,rx=0){
   const o=mesh(plane,m,x,y,z,p,false);o.scale.set(w,h,1);o.rotation.set(rx,ry,0,'YXZ');
   o.receiveShadow=!m.isMeshBasicMaterial;return o;
  }
  function unir(g,simples=true){
   soldar(g,simples);
   for(const obj of g.children)if(obj.isMesh){
    obj.castShadow=!economico&&!obj.material.isMeshBasicMaterial&&obj.castShadow;
    obj.receiveShadow=!obj.material.isMeshBasicMaterial;
   }
  }
  function faixa(c,x,y,a,b,k,d){
   c.beginPath();c.moveTo(x,y);c.lineTo(a,b);c.strokeStyle=k;c.lineWidth=d;c.stroke();
  }
  function ret(c,x,y,w,h,k){c.fillStyle=k;c.fillRect(x,y,w,h)}
  function circulo(c,x,y,raio,k,d=0){
   c.beginPath();c.arc(x,y,raio,0,tau);
   if(d){c.strokeStyle=k;c.lineWidth=d;c.stroke()}else{c.fillStyle=k;c.fill()}
  }
  function texto(c,msg,x,y,tam,limite,k='#fff2d8'){
   c.font='900 '+tam+'px Arial';c.textBaseline='middle';c.textAlign='center';c.fillStyle=k;
   c.fillText(msg,x,y,limite);
  }
  function mancha(c,x,y,w,h,k){
   c.save();c.translate(x,y);c.scale(w,h);const g=c.createRadialGradient(0,0,0,0,0,1);
   g.addColorStop(0,k);g.addColorStop(1,'transparent');ret(c,-1,-1,2,2,g);c.restore();
  }
  const nome=local=>String(local.nome||'Costa Clara').trim().toUpperCase();
  const codigo=i=>String(i+1).padStart(2,'0');
  // Um só mapa por piso. As soldas, juntas, faixas, presilhas, marcas de
  // chuva e tinta gasta estão no próprio material, sem decalques sobre a carga.
  function piso(local,i){
   const h=i===-1,tam=h?(economico?960:1536):(economico?384:640);
   const tom=h?'#ecad41':'#'+tinta[i].toString(16).padStart(6,'0');
   const mapa=texture(tam,tam,(c,w,a)=>{
    c.save();c.scale(w/1024,a/1024);
    ret(c,0,0,1024,1024,h?'#40585d':'#405365');
    ret(c,27,27,970,970,h?'#23625c':'#23394b');
    for(let j=0;j<174;j++)mancha(c,r()*1024,r()*1024,25+86*r(),11+123*r(),j%3?'#07172540':'#b5967153');
    const rb=h?404:341;
    for(const s of lados){
     c.save();c.translate(512,512);if(s<0)c.rotate(PI);
     for(let k=0;k<2;k++){
      c.rotate(k*q);
      ret(c,-512,-512,1024,22,'#17242a');
      for(let j=0;j<50;j++)faixa(c,-525+j*22,-490,-503+j*22,-512,'#de9a37',7);
      ret(c,-488,-489,975,4,'#f7eee0');
      if(h){
       for(let j=0;j<8;j++)ret(c,-414+j*112,-407,48,7,'#fff3ccdd');
      }else{
       ret(c,-464,-461,928,14,tom);
       for(let j=0;j<6;j++)ret(c,-240+j*88,-440,37,6,'#8aa2af');
      }
     }
     c.restore();
    }
    circulo(c,512,512,rb,'#18343d',17);circulo(c,512,512,rb,'#f6f2d9',9);
    circulo(c,512,512,rb-21,'#f0f5dc99',2);
    for(let j=0;j<72;j++){
     c.save();c.translate(512,512);c.rotate(j*tau/72);
     ret(c,-1.9,-rb+12,3.8,j%6===0?24:7,j%6===0?'#ffcd69':'#dae6d5');
     c.restore();
    }
    if(h){
     circulo(c,512,512,267,'#193738',41);circulo(c,512,512,267,'#ffbe3e',29);
     for(const [grossura,k] of [[71,'#192e30'],[56,'#fff9de']]){
      for(const s of lados)ret(c,512+s*91-grossura/2,363,grossura,298,k);
      ret(c,418,512-grossura/2,188,grossura,k);
     }
     texto(c,'COSTA CLARA',512,831,47,349);
     texto(c,'ALTITUDE',512,195,41,318);
     for(const s of lados)for(const f of lados){
      const x=512+s*447,y=512+f*109;ret(c,x-8,y-17,16,34,'#eef2cb');
      mancha(c,512+s*392,512+f*408,162,130,'#0b182bdf');
     }
     for(let j=0;j<27;j++)for(const s of lados){
      const x=512+s*66+r()*14-7,y=384+r()*130;
      faixa(c,x,y,x+(r()-.5)*3,y+r()*152,'#0d151028',1+3*r());
     }
    }else{
     circulo(c,512,512,246,'#0f2234');circulo(c,512,512,242,tom,31);
     circulo(c,512,512,219,'#f9edce',3);
     texto(c,codigo(i),512,516,233,329);
     for(let j=0;j<4;j++){
      c.save();c.translate(512,512);c.rotate(j*q);
      for(const y of [-301,-279]){
       faixa(c,-39,y-14,0,y+3,'#f3bd5c',11);faixa(c,0,y+3,39,y-14,'#f3bd5c',11);
      }
      c.restore();
     }
     texto(c,nome(local),512,910,46,427);
     for(const s of lados)for(const f of lados)mancha(c,512+s*403,512+f*413,142,115,'#101421e0');
    }
    for(let j=0;j<=16;j++){
     const u=j*64;
     faixa(c,0,u,1024,u,'#0a111a57',1.2);faixa(c,0,u+1.4,1024,u+1.4,'#ccd8d72f',1);
     if(j%2===0)faixa(c,u,0,u,1024,'#121d253f',1);
     for(let k=1;k<=15;k++){
      const v=k*64;
      if(j%2===0)circulo(c,u+4,v+4,1.8,'#071b23bd');
     }
    }
    for(let j=0;j<3400;j++){
     const x=r()*1024,y=r()*1024;
     faixa(c,x,y,x+r()**4*17,y+(r()-.5)*3,j%3?'#101a1c48':'#efd4aa36',.4+r()*1.88);
    }
    c.restore();
    const pix=c.getImageData(0,0,w,a),v=pix.data;
    for(let j=0;j<v.length;j+=4){const e=(r()-.5)*27;v[j]+=e;v[j+1]+=e;v[j+2]+=e}
    c.putImageData(pix,0,0);
   });
   return paint(0xffffff,{map:mapa,specular:0x30343a,shininess:31,emissiveMap:mapa,emissive:0x313131});
  }
  function aviso(local,i){
   const h=i===-1,k=h?'#ffb846':'#'+tinta[i].toString(16).padStart(6,'0');
   const tex=texture(640,112,(c,w,a)=>{
    ret(c,0,0,w,a,'#0b1d2e');ret(c,5,6,116,100,k);ret(c,125,5,510,5,k);
    texto(c,h?'H':codigo(i),63,61,81,103,h?'#122837':'#fff4db');
    texto(c,nome(local),380,60,58,480);
    for(const x of [9,631])for(const y of [11,101])circulo(c,x,y,2.8,'#b1b5af');
   });
   return flat(0xffffff,{map:tex,toneMapped:false});
  }
  // O pódio central das torres de mundo.js termina a b+2. Os pés mais
  // externos descansam na laje. A cota h já inclui a folga sobre a antena.
  function estrutura(p,s,local,central){
   const b=local.y-7;
   const antena=Math.abs((b-4)/3.28-Math.round((b-4)/3.28))<.0001;
   const recuo=antena?7:3.3,fundo=-recuo+.19;
   const apoio=central?8.64:5.57;
   caixa(p,grafite,0,-.282,0,s*2,.51,s*2);
   caixa(p,aco,0,-.112,0,s*2+.027,.17,s*2+.027);
   caixa(p,preto,0,(-.47+1.72-recuo)*.5,0,7.21,recuo-2.19,7.21);
   for(const a of lados)for(const d of lados){
    const x=a*apoio,z=d*apoio;
    caixa(p,aco,x,(fundo-.45)*.5,z,.477,-fundo-.45,.477);
    caixa(p,grafite,x,fundo+.159,z,.959,.319,.959);
    diagonais(x,z);
   }
   function diagonais(x,z){
    const u=Math.sign(x),v=Math.sign(z);
    for(const k of [0,1]){
     const ax=k?x:u*2.12,az=k?v*2.12:z;
     haste(p,aco,V(x,-.48,z),V(ax,fundo+.42,az),.121);
     haste(p,aco,V(x,fundo+.42,z),V(ax,-.48,az),.121);
    }
   }
   for(const a of lados){
    for(const j of [0,1]){
     const x=j?s*a:0,z=j?0:s*a;
     caixa(p,ouro,x,-.229,z,j?.086:2*s,.096,j?2*s:.086);
     caixa(p,aluminio,x,-.489,z,j?.066:2*s,.061,j?2*s:.066);
     caixa(p,aco,j?a*apoio:0,fundo+.34,j?0:a*apoio,j?.24:2*apoio,.295,j?2*apoio:.24);
     for(let l=-4;l<=4;l++){
      const u=l*s*.203;
      caixa(p,grafite,j?x:u,-.31,j?u:z,j?.096:.192,.405,j?.192:.096);
     }
    }
   }
  }
  // Pavimento de apoio, sala de operações, antena de varredura e biruta.
  let radar,biruta;
  function operacao(p,perto,local){
   const x=-8.995,z=-9.294;
   const vidro=texture(768,256,(c,w,h)=>{
    const g=c.createLinearGradient(0,0,0,h);
    for(const [y,t] of [[0,'#122d46'],[.34,'#587387'],[.618,'#d19a72'],[.62,'#2c4f58'],[1,'#132633']])g.addColorStop(y,t);
    ret(c,0,0,w,h,g);
    for(let j=0;j<35;j++)ret(c,3+j*23,122+r()*56,8+18*r(),112,'#12233764');
    for(let j=0;j<5;j++){
     const u=83+j*154;
     ret(c,u-41,7,87,4,'#ffd29d99');ret(c,u-74,185,47,31,'#0e1b2e');
     ret(c,u-71,190,41,21,'#72cbcd82');
     for(let k=0;k<4;k++)faixa(c,u+16+k*6,0,u-82+k*6,256,'#cad9cd14',5);
    }
   });
   caixa(p,grafite,x,1.304,z,4.548,2.61,3.616);
   caixa(p,petroleo,x,.457,z,4.58,.893,3.674);
   caixa(p,marfim,x,2.731,z,4.82,.32,3.97);
   caixa(p,grafite,x,2.96,z,4.92,.149,4.06);
   const reflexo=flat(0xffffff,{map:vidro});
   placa(p,reflexo,x,1.628,z+1.828,4.375,1.455);
   placa(p,reflexo,x+2.288,1.628,z,3.591,1.455,q);
   placa(p,aviso(local,-1),x,2.691,z+2.049,4.644,.74).name='Operações';
   for(const a of lados){
    caixa(p,ouro,x+a*2.282,1.296,z+1.866,.098,2.592,.119);
    caixa(p,aco,x+2.322,1.283,z+a*1.763,.085,2.558,.133);
   }
   for(let j=-2;j<=2;j++){
    caixa(perto,grafite,x+.876*j,1.66,z+1.862,.061,1.53,.071);
    caixa(perto,grafite,x+2.336,1.66,z+.706*j,.071,1.53,.061);
   }
   for(const y of [.894,2.342]){
    caixa(perto,aluminio,x,y,z+1.887,4.56,.074,.061);
    caixa(perto,aluminio,x+2.353,y,z,.074,.071,3.584);
   }
   for(let j=0;j<6;j++)caixa(perto,aco,x-1.724,.154+j*.087,z+1.871,.732,.042,.048);
   const a=x+.29;
   cilindro(p,aco,a,3.248,z,.41,.45);
   cilindro(p,marfim,a,3.843,z,.264,.808);
   radar=group(p,a,4.336,z);radar.name='Radar';
   caixa(radar,grafite,0,0,0,2.95,.29,.372);
   caixa(radar,marfim,0,.138,0,3.264,.22,.431);
   for(const s of lados){
    caixa(radar,laranja,s*1.414,.139,0,.381,.24,.45);
    haste(radar,aco,V(0,-.212,0),V(s*1.17,.106,0),.046);
   }
   unir(radar);
   for(let j=0;j<5;j++)cilindro(p,j%2?marfim:laranja,-10.615,3.298+j*.54,-10.51,.066,.557);
   cilindro(p,cor(0xff5130,true),-10.615,5.812,-10.51,.105,.173);
   for(const s of lados){
    const a=9.421+s*.28;
    cilindro(perto,vermelho,a,.527,-9.361,.217,.975);
    cilindro(perto,preto,a,1.036,-9.361,.132,.132);
    cilindro(perto,marfim,a,.669,-9.361,.223,.208);
    caixa(perto,grafite,a,1.182,-9.361,.278,.071,.084);
   }
   caixa(p,grafite,9.411,.112,-9.327,1.377,.223,.851);
   cilindro(p,aco,10.297,2.023,-10.239,.088,4.046);
   cilindro(p,cor(0xff5130,true),10.297,4.185,-10.239,.113,.189);
   biruta=group(p,10.297,3.73,-10.239);biruta.name='Biruta';
   for(let k=0;k<6;k++){
    const ra=.329-k*.033;
    const tecido=mesh(new T.CylinderGeometry(ra-.033,ra,.376,12,1,true),cor(k%2?marfim:laranja),
     .764+k*.373,0,0,biruta);
    tecido.rotation.z=-q;
   }
   for(const a of lados)haste(biruta,grafite,V(),V(.586,a*.318,0),.019);
   unir(biruta);
   // Guarda de borda rebaixada, sem atravessar os setores de aproximação.
   for(let k=0;k<4;k++){
    const nx=sin(k*q),nz=cos(k*q);
    for(const a of lados){
     const ext=k%2?10.64:7.6;
     for(const h of [.32,.72]){
      haste(perto,h===.72?ouro:aco,V(nx*11.399+nz*a*4.83,h,nz*11.399-nx*a*4.83),
       V(nx*11.399+nz*a*ext,h,nz*11.399-nx*a*ext),.035);
     }
     for(let j=0;j<=3;j++){
      const u=a*(4.83+(ext-4.83)*j/3);
      caixa(perto,aco,nx*11.399+nz*u,.354,nz*11.399-nx*u,.068,.732,.068);
     }
    }
   }
  }
  // Dois conjuntos de condensação e abrigos de utilidades nas quinas. As
  // grelhas, serpentinas, tubulações e suportes detalhados só aparecem perto.
  function climatizacao(p,perto,i){
   const corLocal=tinta[i],cantos=[];
   for(const s of lados)for(const a of lados){
    const x=5.911*s,z=5.928*a;
    const principal=s*a===(i%2?-1:1);
    const h=principal?1.367+.085*(i%3):.738;
    caixa(p,preto,x,.165,z,2.351,.33,2.301);
    caixa(p,principal?aluminio:grafite,x,.242+h*.5,z,2.269,h,2.14);
    caixa(p,corLocal,x,.218+h,z,2.342,.156,2.231);
    for(const d of lados){
     caixa(perto,aco,x+d*.924,.236+h*.5,z, .168,h-.072,2.181);
     caixa(perto,preto,x,.266+h*.5,z+d*1.082,1.621,h-.219,.047);
     const u=x+d*1.147;
     caixa(perto,grafite,u,.23+h*.5,z-.18,.038,h-.215,1.356);
     caixa(perto,corLocal,u,.234+h*.5,z+.729,.059,h-.159,.234);
     caixa(perto,marfim,u+d*.046,.285+h*.5,z+.729,.053,.046,.176);
     for(let j=0;j<(principal?7:3);j++){
      caixa(perto,aco,x,.471+j*.151,z+d*1.118,1.605,.045,.077,d*.28);
      caixa(perto,aco,u+d*.022,.441+j*.151,z-.18,.061,.048,1.283);
     }
    }
    if(principal){
     const y=h+.338;
     cilindro(p,preto,x,y,z,.884,.124);
     cilindro(perto,aluminio,x,y+.106,z,.182,.093);
     for(let k=0;k<4;k++)caixa(perto,aco,x,y+.069,z,1.558,.054,.142,0,k*PI/4);
     for(const d of [.447,.84]){
      const grelha=mesh(aro,cor(aluminio),x,y+.15,z,perto);
      grelha.scale.setScalar(d);grelha.rotation.x=q;
     }
     for(let k=-3;k<=3;k++){
      const a=k*.2;
      caixa(perto,aluminio,x+a,y+.16,z,.027,.039,2*Math.sqrt(.82*.82-a*a));
     }
     cantos.push(V(x,y+.244,z));
    }else{
     caixa(p,aco,x,h+.368,z,2.013,.153,1.871);
     for(let j=-3;j<=3;j++)caixa(perto,preto,x+j*.249,h+.457,z,.142,.046,1.536);
    }
    for(const j of [0,1]){
     const u=x-s*(.38+j*.37);
     cilindro(perto,j?ouro:aco,u,.462,z-a*1.226,.085,.924);
     haste(perto,j?ouro:aco,V(u,.894,z-a*1.253),V(u,.894,z),.082);
    }
   }
   return cantos;
  }
  // Pórtico baixo voltado para a frente e número de operação no piso. As
  // quinas coloridas são visíveis mesmo com a carga sobre o número central.
  function identificacao(p,local,i){
   const m=aviso(local,i);
   caixa(p,grafite,0,1.089,-6.894,7.682,1.331,.191);
   for(const s of lados){
    caixa(p,aco,3.633*s,.79,-6.913,.144,1.58,.329);
    caixa(p,tinta[i],s*3.876,1.093,-6.901,.104,1.331,.231);
   }
   placa(p,m,0,1.09,-6.783,7.587,1.243).name='Destino '+codigo(i);
   placa(p,m,0,1.09,-7.005,7.587,1.243,PI);
  }
  function balizas(p,central,i){
   const grupo=group(p),m=flat(central?verde:0x96b7d2,{fog:false});
   grupo.name='Balizamento';m.name='Estado do piso';
   const pontos=[],rad=central?9.375:5.211;
   const luzes=central?28:16;
   for(let k=0;k<luzes;k++){
    const a=(k+.5)*tau/luzes,x=rad*sin(a),z=rad*cos(a);
    cilindro(p,grafite,x,.039,z,.126,.078);
    cilindro(grupo,m,x,.101,z,.095,.067);
    pontos.push(x,.144,z);
   }
   for(const s of lados){
    for(const a of lados){
     const d=central?11.189:7.246;
     caixa(p,grafite,d*s,.157,d*a,.237,.313,.238);
     caixa(grupo,m,d*s,.402,d*a,.177,.176,.177);pontos.push(d*s,.478,d*a);
    }
    for(let k=0;k<4;k++){
     const z=(central?9.44:5.696)+k*(central?.523:.417);
     const x=s*(central?2.327:4.318);
     caixa(grupo,m,x,.024,z,.478,.044,.139);pontos.push(x,.083,z);
     if(central){caixa(grupo,m,x,.024,-z,.478,.044,.139);pontos.push(x,.083,-z)}
    }
    if(!central){
     caixa(grupo,m,s*3.311,.158,-6.674,.453,.183,.078);
     caixa(grupo,m,s*4.856,1.13,-7.122,.103,2.224,.103);
     cilindro(grupo,m,s*4.856,2.37,-7.122,.154,.254);pontos.push(s*4.856,2.47,-7.122);
    }
   }
   if(!central){
    for(let k=0;k<8;k++){
     const anel=mesh(new T.RingGeometry(5.27,5.426,12,1,k*PI/4+.065,PI/4-.13),m,0,.014,0,grupo,false);
     anel.rotation.x=-q;
    }
   }
   unir(grupo,false);
   const halo=new T.PointsMaterial({color:m.color,map:gaussian,transparent:true,opacity:.59,
    size:central?1.07:1.25,depthWrite:false,blending:T.AdditiveBlending,fog:false});
   const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(pontos,3));
   const claridade=new T.Points(g,halo);claridade.name='Luzes de aproximação';p.add(claridade);
   if(central)return;
   const ok=group(p);ok.name='Entrega confirmada';
   for(const s of lados){
    const x=s*3.144;
    caixa(ok,preto,x,.038,5.287,1.62,.069,1.524);
    caixa(ok,cor(verde,true),x-.344,.082,5.389,.676,.031,.184,0,-.774);
    caixa(ok,cor(verde,true),x+.188,.082,5.219,1.182,.031,.192,0,.814);
   }
   unir(ok);
   postos[i]={ok,m,halo,claridade,estado:-1};
  }
  // Uma nuvem de pontos suaves por par de condensadores.
  const efeitos=[];
  function vapor(g,cantos,i){
   if(calmo||economico)return;
   const geo=new T.BufferGeometry(),pos=new T.BufferAttribute(new Float32Array(2*17*3),3);
   pos.setUsage(T.DynamicDrawUsage);geo.setAttribute('position',pos);
   geo.boundingSphere=new T.Sphere(V(0,3.2,0),11);
   const material=new T.PointsMaterial({color:0xe7f2f7,map:gaussian,size:1.93,opacity:.089,transparent:true,
    depthWrite:false,blending:T.NormalBlending});
   const o=new T.Points(geo,material);o.name='Pluma de condensação';g.add(o);
   efeitos.push({cantos,pos,i});
  }
  function montar(local,i){
   const central=i===-1,s=central?11.5:7.5;
   const raiz=group(root,local.x,local.y,local.z),fixo=group(raiz);
   raiz.name=central?'Heliponto':'Receptor '+codigo(i);
   const detalhe=new T.LOD(),perto=new T.Group();
   detalhe.addLevel(perto,0);detalhe.addLevel(new T.Group(),economico?78:127,.093);
   raiz.add(detalhe);
   estrutura(fixo,s,local,central);
   const pista=placa(fixo,piso(local,i),0,0,0,s*2,s*2,0,-q);
   pista.name='Piso de operação';
   if(central)operacao(fixo,perto,local);
   else{
    identificacao(fixo,local,i);
    vapor(perto,climatizacao(fixo,perto,i),i);
   }
   balizas(fixo,central,i);
   unir(fixo);unir(perto);
  }
  montar(base,-1);
  locais.forEach(montar);
  function animar(dt,t,alvo,prontos){
   if(!calmo){
    radar.rotation.y=(1.1*t)%tau;
    biruta.rotation.set(0,PI+.083*sin(.716*t),-.178+.078*sin(2.655*t)+.048*sin(4.79*t),'YXZ');
    for(const {cantos,pos,i} of efeitos){
     for(let k=0;k<34;k++){
      const p=cantos[k%2],u=((k>>1)+4.61*t+i*2.97+(k%2)*7.51)%17/17;
      const a=k*8.65+t,espalhar=.056+.517*u;
      pos.setXYZ(k,p.x-1.45*u*u+espalhar*sin(a),p.y+2.54*u,p.z+.615*u+espalhar*cos(a));
     }
     pos.needsUpdate=true;
    }
   }else biruta.rotation.set(0,PI,-.166,'YXZ');
   const fase=calmo?0:.5+.5*sin(3.19*t);
   for(let j=0;j<postos.length;j++){
    const p=postos[j],estado=prontos[j]?2:j===alvo?1:0;
    if(estado!==p.estado){
     p.estado=estado;p.ok.visible=estado===2;
     p.m.color.setHex(estado===2?verde:estado===1?ambar:0x7893aa);
     p.halo.color.copy(p.m.color);p.claridade.visible=estado!==0;
    }
    if(estado===1){
     p.halo.opacity=.76+.21*fase;p.halo.size=2.28+.439*fase;
    }else{p.halo.opacity=.53;p.halo.size=1.19}
   }
  }
  animar(0,0,-1,[]);
  return {root,animar};
 }
 return {criar};
})();
