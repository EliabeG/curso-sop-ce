'use strict';
// Maré GT • Táxi 197. As peças estáticas compartilham lotes por acabamento.
// O modelo não se registra no trânsito nem sorteia variantes da pintura.
const taxi40=(()=>{
 function criar(){
  const V=T.Vector3,pi=Math.PI,raiz=new T.Group(),lotes=[],rodas=[];
  raiz.name='Táxi 197';
  function grupo(p,nome,x=0,y=0,z=0){
   const o=new T.Group();o.name=nome;o.position.set(x,y,z);p.add(o);return o;
  }
  function lote(p,nome,m){
   const l={p,nome,m,v:[],n:[],c:[],uv:[],i:[]};lotes.push(l);return l;
  }
  const dia=typeof envMap==='undefined'?null:envMap,escuro=typeof envNoite==='undefined'?dia:envNoite;
  const laca=(f,s=0xc7dfe7)=>new T.MeshPhongMaterial({vertexColors:true,specular:s,shininess:82,
   envMap:dia,combine:T.MixOperation,reflectivity:f});
  const fosco=()=>new T.MeshPhongMaterial({vertexColors:true,specular:0x323030,shininess:22});
  const luz=()=>new T.MeshBasicMaterial({vertexColors:true});
  const casca=lote(raiz,'Manga',laca(.13)),metal=lote(raiz,'Cromados',laca(.47)),
   base=lote(raiz,'Chassi',fosco()),salon=lote(raiz,'Cabine',fosco()),gente=lote(raiz,'Ocupantes',fosco()),
   vidro=lote(raiz,'Vidros',Object.assign(laca(.40),{transparent:true,opacity:.36,depthWrite:false})),
   freios=lote(raiz,'Freios',luz()),leque=lote(raiz,'Lanternas',luz()),
   farois=lote(raiz,'Faróis',luz()),aroLed=lote(raiz,'Luz diurna',luz()),
   seta=[lote(raiz,'Seta esquerda',luz()),lote(raiz,'Seta direita',luz())];
  const manga=0xffb400,mel=0xff920c,lima=0xffce45,preto=0x101116,vinil=0x172033,
   pneu=0x13151b,chumbo=0x303643,zinco=0x738497,inox=0xbac3d0,prata=0xecebee,
   ambar=0xffa004,fogo=0xff1726,branco=0xffffff,janela=0x286078;
  const matriz=new T.Matrix4(),inversa=new T.Matrix3(),q=new T.Quaternion(),eixo=new V(0,1,0),
   cor=new T.Color(),v=new V(),n=new V(),cubo=new T.BoxGeometry(),plano=new T.PlaneGeometry(),formas=new Map();
  function forma(k,criar){
   if(!formas.has(k))formas.set(k,criar());
   return formas.get(k);
  }
  function incluir(l,g,c,x,y,z,a,b,d,rx=0,ry=0,rz=0,linhas){
   if(rx!==null)q.setFromEuler(new T.Euler(rx,ry,rz));
   matriz.compose(new V(x,y,z),q,new V(a,b,d));inversa.getNormalMatrix(matriz);
   const ini=l.v.length/3,{position:P,normal:N,uv:UV}=g.attributes;
   cor.set(c);
   for(let j=0;j<P.count;j++){
    v.fromBufferAttribute(P,j).applyMatrix4(matriz);n.fromBufferAttribute(N,j).applyNormalMatrix(inversa);
    l.v.push(v.x,v.y,v.z);l.n.push(n.x,n.y,n.z);l.c.push(cor.r,cor.g,cor.b);
    if(linhas)l.uv.push((linhas[2]||0)+UV.getX(j)*(linhas[3]||1),1-(linhas[0]+(1-UV.getY(j))*linhas[1])/1024);
   }
   for(const k of g.index.array)l.i.push(ini+k);
  }
  function bloco(l,c,x,y,z,a,b,d,rx=0,ry=0,rz=0){
   incluir(l,cubo,c,x,y,z,a,b,d,rx,ry,rz);
  }
  // Vértices intermediários marcam as duas tangências do raio de dobra.
  function painel(l,c,x,y,z,a,b,d,r){
   const g=forma(['p',a,b,d,r].join(),()=>{
    const o=new T.BoxGeometry(a,b,d,3,3,3),{position:P,normal:N}=o.attributes;
    for(let j=0;j<P.count;j++){
     v.fromBufferAttribute(P,j);n.set(0,0,0);
     for(const [k,t] of [['x',a],['y',b],['z',d]]){
      const s=Math.sign(v[k]);
      if(Math.abs(v[k])>t*.34)n[k]=s;
      v[k]=s*(t*.5-r);
     }
     n.normalize();v.addScaledVector(n,r);P.setXYZ(j,v.x,v.y,v.z);N.setXYZ(j,n.x,n.y,n.z);
    }
    return o;
   });
   incluir(l,g,c,x,y,z,1,1,1);
  }
  function tubo(l,c,x,y,z,r,h,e='y',k=12){
   const g=forma('c'+k,()=>new T.CylinderGeometry(1,1,1,k));
   incluir(l,g,c,x,y,z,r,h,r,e==='z'?pi/2:0,0,e==='x'?pi/2:0);
  }
  function tirante(l,c,a,b,r){
   const d=b.clone().sub(a),h=d.length(),m=a.clone().lerp(b,.5);
   q.setFromUnitVectors(eixo,d.normalize());
   incluir(l,forma('c8',()=>new T.CylinderGeometry(1,1,1,8)),c,m.x,m.y,m.z,r,h,r,null);
  }
  function aro(l,c,x,y,z,r,s,e='z',k=24){
   const g=forma(['a',s/r,k].join(),()=>new T.TorusGeometry(1,s/r,6,k));
   incluir(l,g,c,x,y,z,r,r,r,e==='y'?pi/2:0,e==='x'?pi/2:0);
  }
  function ovo(l,c,x,y,z,a,b,d){
   incluir(l,forma('o',()=>new T.SphereGeometry(1,12,8)),c,x,y,z,a,b,d);
  }
  const tela=document.createElement('canvas');tela.width=tela.height=1024;
  const ctx=tela.getContext('2d');
  function texto(y,h,fundo,frente,str){
   ctx.fillStyle=fundo;ctx.fillRect(0,y,1024,h);ctx.fillStyle=frente;
   ctx.textAlign='center';ctx.textBaseline='middle';ctx.font='900 '+Math.round(h*.84)+'px Arial';
   ctx.fillText(str,512,y+h*.55,976);
   return [y+2,h-4];
  }

  function face(l,c,fora,...p){
   const ini=l.v.length/3;
   n.crossVectors(v.subVectors(p[1],p[0]),new V().subVectors(p[2],p[0])).normalize();
   const inverter=n.dot(fora)<0;
   if(inverter)n.negate();
   cor.set(c);
   for(const a of p){l.v.push(a.x,a.y,a.z);l.n.push(n.x,n.y,n.z);l.c.push(cor.r,cor.g,cor.b)}
   for(let k=1;k<p.length-1;k++)l.i.push(ini,ini+k+(inverter?1:0),ini+k+(inverter?0:1));
  }
  const rotulo=texto(0,211,'#ffefab','#161c2d','TÁXI 197'),
   placa=texto(211,233,'#e8efe9','#101929','CCL1A97'),
   marca=texto(444,122,'#101318','#ffcd5f','C O S T A   C L A R A'),
   porta=texto(566,211,'#131820','#ffcb3d','TÁXI  •  197'),
   nome=texto(777,247,'#121822','#e3edf0','MARÉ  GT');
  const mapa=new T.CanvasTexture(tela);mapa.colorSpace=T.SRGBColorSpace;mapa.anisotropy=4;
  const letras=lote(raiz,'Identificação',new T.MeshBasicMaterial({map:mapa}));
  function etiqueta(s,x,y,z,a,b,ry=0,rx=0){incluir(letras,plano,branco,x,y,z,a,b,1,rx,ry,0,s)}
  const topo=new V(0,1,0),proa=new V(0,0,-1),traseira=new V(0,0,1);
  // A secção dos para-lamas segue o corte circular. A linha de cintura
  // sobe para a popa e o capô é fechado só até a base do para-brisa.
  const eixos=[-1.442,1.386];
  const seccoes=[-2.256,-2.227,-2.18,-2.12,-2.05,-1.987,-1.86,-1.025,-1.016,-.995,-.96,-.922,
   -.52,-.27,.16,.64,.95,1.52,1.61,1.84,2.02,2.102,2.174,2.203,2.231,2.26];
  for(const z of eixos)for(let k=0;k<=24;k++)seccoes.push(z-.379*Math.cos(pi*k/24));
  seccoes.sort((a,b)=>a-b);
  function perfil(z,s){
   const f=Math.max(0,(-z-2.04)/.216),r=Math.max(0,(z-2.06)/.20);
   const d=Math.min(...eixos.map(e=>Math.abs(z-e))),ombro=Math.max(0,1-d*d/.52);
   const w=.908+.029*ombro-.115*f*f-.092*r*r;
   const h=.841+.032*z+.026*ombro-.06*f-.017*r;
   const fundo=d<=.379001?.35+Math.sqrt(Math.max(0,.379**2-d*d)):.237;
   return [new V(s*(w-.027),fundo,z),new V(s*w,h-.047,z),new V(s*(w-.006),h-.017,z),
    new V(s*(w-.025),h,z),new V(s*(w-.086),h+.01,z),new V(s*.604,h+.023,z),new V(0,h+.031,z)];
  }
  for(const s of [-1,1]){
   const lado=new V(s,0,0),p=(x,y,z)=>new V(x*s,y,z);
   for(let i=1;i<seccoes.length;i++){
    const a=perfil(seccoes[i-1],s),b=perfil(seccoes[i],s);
    for(let j=0;j<6;j++){
     if(j>4&&seccoes[i]>-1.025&&seccoes[i-1]<1.61)continue;
     face(casca,[manga,mel,lima,manga,manga,manga][j],j<3?lado:topo,a[j],b[j],b[j+1],a[j+1]);
    }
   }
   for(const z of eixos){
    const ponto=(k,r,x)=>p(x,.35+r*Math.sin(pi*k/24),z-r*Math.cos(pi*k/24));
    for(let k=0;k<24;k++){
     face(casca,manga,lado,ponto(k,.37,.944),ponto(k,.399,.949),ponto(k+1,.399,.949),ponto(k+1,.37,.944));
     face(metal,inox,lado,ponto(k,.38,.95),ponto(k,.388,.95),ponto(k+1,.388,.95),ponto(k+1,.38,.95));
     const normal=new V(0,Math.sin(pi*(k+.5)/24),-Math.cos(pi*(k+.5)/24));
     face(casca,manga,normal,ponto(k,.399,.949),ponto(k+1,.399,.949),ponto(k+1,.399,.876),ponto(k,.399,.876));
     face(base,preto,normal.negate(),ponto(k,.37,.944),ponto(k+1,.37,.944),ponto(k+1,.37,.54),ponto(k,.37,.54));
    }
    for(const t of [-1,1]){
     bloco(casca,manga,s*.913,.296,z+t*.386,.071,.111,.034);
     bloco(base,preto,s*.721,.287,z+t*.424,.399,.13,.046);
    }
   }
   painel(base,preto,s*.865,.242,-.028,.124,.094,2.06,.026);
   bloco(metal,inox,s*.929,.268,-.028,.017,.023,2.052);
   bloco(casca,mel,s*.92,.319,-.028,.012,.04,2.049);
   // Filetes e xadrez semiplanos acompanham o vinco inferior das portas.
   bloco(base,vinil,s*.917,.413,-.026,.015,.108,2.028);
   for(let k=0;k<38;k++)bloco(casca,lima,s*.926,.413+(k%2?1:-1)*.026,-1.012+k*.0533,.006,.052,.0531);
   for(const z of [-.953,.063,.949])
    tirante(base,chumbo,p(.916,.327,z-.031),p(.929,.813+.032*z,z),.006);
   for(const z of [-.094,.79]){
    painel(base,preto,s*.92,.719,z,.022,.045,.172,.009);
    bloco(metal,prata,s*.936,.723,z,.022,.019,.155);
   }
   etiqueta(porta,s*.927,.594,-.429,.703,.145,s*pi/2);
   // Colunas e caixilhos do fastback.
   const a=p(.818,.818,-1.025),b=p(.642,1.371,-.29),c=p(.65,1.367,.59),d=p(.834,.925,1.61);
   const e=p(.654,1.374,.129),f=p(.832,.862,.113);
   face(vidro,janela,lado,a,b,e,f);
   face(vidro,janela,lado,f,e,c,d);
   face(casca,manga,lado,p(.827,.909,1.229),p(.657,1.373,.49),c,d);
   face(base,vinil,lado,p(.84,.86,.09),p(.669,1.38,.088),p(.669,1.379,.195),p(.839,.866,.199));
   tirante(metal,inox,a,d,.015);tirante(base,vinil,b,c,.033);
   tirante(casca,manga,a,b,.034);tirante(metal,inox,p(.849,.83,-.992),p(.674,1.385,-.27),.011);
   tirante(casca,manga,c,d,.047);
   tirante(base,vinil,p(.835,.916,1.207),p(.659,1.369,.506),.018);
   tirante(metal,inox,p(.845,.904,1.151),p(.668,1.374,.478),.009);
   tirante(base,preto,p(.82,.858,-.727),p(.883,.932,-.704),.022);
   painel(metal,inox,s*.875,.959,-.714,.17,.102,.121,.038);
   painel(base,vinil,s*.875,.959,-.658,.152,.091,.026,.009);
   painel(metal,prata,s*.875,.959,-.642,.137,.075,.011,.004);
   bloco(seta[s<0?0:1],ambar,s*.957,.951,-.719,.006,.013,.069);
   // Banco de couro com costuras no encosto e apoio de cabeça separado.
   painel(salon,vinil,s*.376,.651,.138,.582,.558,.188,.08);
   painel(salon,0x884c32,s*.376,.699,.067,.402,.412,.091,.036);
   for(const k of [-1,1]){
    tubo(metal,inox,s*.376+k*.093,.954,.144,.011,.109,'y',8);
    tirante(salon,0xb27846,p(.376+k*.191,.442,.037),p(.376+k*.191,.887,.037),.007);
   }
   painel(salon,chumbo,s*.376,1.042,.15,.316,.192,.16,.048);
   painel(salon,chumbo,s*.359,.831,1.073,.609,.485,.196,.055);
   painel(salon,vinil,s*.359,1.045,1.032,.298,.153,.148,.056);
  }
  // Vidros levemente arqueados e quebra-luz acima do painel.
  for(const s of [-1,1]){
   face(vidro,janela,proa,new V(0,.812,-1.088),new V(s*.818,.818,-1.025),
    new V(s*.642,1.371,-.29),new V(0,1.382,-.347));
   face(vidro,janela,traseira,new V(0,.927,1.639),new V(s*.834,.925,1.61),
    new V(s*.65,1.367,.59),new V(0,1.369,.63));
   tirante(base,vinil,new V(0,1.384,-.347),new V(s*.645,1.375,-.29),.033);
   tirante(base,vinil,new V(0,.834,-1.056),new V(s*.815,.839,-1.014),.015);
   tirante(base,vinil,new V(s*.607,.862,-.988),new V(s*.214,.854,-1.017),.008);
   for(let k=1;k<9;k++){
    const a=k/9;
    tirante(salon,0x623c2c,new V(0,1.369-.442*a,.633+1.009*a),
     new V(s*(.65+.184*a),1.367-.442*a,.593+1.02*a),.002);
   }
   const guias=[[-2.192,.762],[-2.073,.8],[-1.81,.829],[-1.442,.846],[-1.05,.849]];
   for(let j=1;j<guias.length;j++){
    const p=k=>new V(s*(.504+k*.017),guias[k][1],guias[k][0]);
    tirante(casca,lima,p(j-1),p(j),.011);
   }
   for(let k=0;k<5;k++)bloco(base,chumbo,s*.364,.85,-1.132-k*.037,.243,.012,.018);
  }
  painel(base,preto,0,.292,0,1.469,.144,2.084,.051);
  bloco(base,preto,0,.353,0,1.049,.203,4.112);
  painel(salon,vinil,0,.721,-.722,1.585,.175,.646,.068);
  painel(salon,preto,0,.783,-.637,1.553,.099,.369,.046);
  painel(salon,vinil,0,.821,1.373,1.497,.188,.522,.084);
  painel(metal,vinil,0,1.382,.14,1.341,.092,.976,.04);
  painel(base,preto,0,1.423,.128,1.217,.034,.868,.016);
  bloco(salon,preto,0,1.318,-.399,.022,.086,.026);
  painel(salon,vinil,0,1.279,-.394,.241,.079,.05,.02);
  aro(salon,preto,-.38,.858,-.467,.148,.016,'z',28);
  tubo(salon,chumbo,-.38,.842,-.487,.042,.093,'z');
  for(const s of [-1,1])
   tirante(metal,inox,new V(-.38,.858,-.461),new V(-.38+.143*s,.864,-.46),.012);
  // Motorista de óculos escuros e passageira de coque, com cintos.
  for(const s of [-1,1]){
   const condutor=s<0,pele=condutor?0x995434:0xe99c65,cabelo=condutor?0x241920:0x512416;
   const roupa=condutor?0x2799aa:0xd65849,y=condutor?1.115:1.082;
   const p=(dx,b,z)=>new V(.38*s+dx,b,z),x=.38*s;
   ovo(gente,roupa,x,.786,-.109,.221,.267,.144);
   tubo(gente,pele,x,y-.152,-.113,.066,.157);
   ovo(gente,pele,x,y,-.129,.105,.131,.114);
   ovo(gente,pele,x,y-.057,-.159,.099,.092,.091);
   ovo(gente,pele,x,y-.027,-.24,.019,.027,.026);
   ovo(gente,cabelo,x,y+.068,-.114,.115,.098,.116);
   ovo(gente,cabelo,x,y+.034,-.195,.109,.065,.061);
   ovo(gente,cabelo,x,y-.007,-.053,.107,.114,.073);
   if(!condutor)ovo(gente,cabelo,x,y+.134,-.019,.089,.091,.088);
   if(condutor)ovo(gente,cabelo,x,y-.111,-.181,.078,.046,.062);
   bloco(gente,0x722827,x,y-.075,-.251,.051,.008,.006);
   for(const k of [-1,1]){
    ovo(gente,pele,x+.104*k,y-.023,-.123,.018,.036,.024);
    if(condutor){
     painel(gente,vinil,x+.047*k,y-.003,-.242,.089,.049,.022,.009);
     bloco(gente,preto,x+.095*k,y,-.189,.011,.013,.126);
    }else{
     ovo(gente,0x271f1c,x+.042*k,y-.01,-.234,.012,.009,.009);
     aro(gente,lima,x+.111*k,y-.061,-.133,.019,.004,'x',10);
    }
    const ombro=p(.173*k,.904,-.121),cotovelo=p(.209*k,.76,-.248);
    const mao=condutor?p(.131*k,.916,-.449):p(.062*k,.718,-.393);
    tirante(gente,roupa,ombro,cotovelo,.066);
    ovo(gente,roupa,ombro.x,ombro.y,ombro.z,.068,.067,.068);
    tirante(gente,pele,cotovelo,mao,.04);ovo(gente,pele,mao.x,mao.y,mao.z,.045,.051,.042);
   }
   tirante(gente,preto,p(.178*s,1.002,-.171),p(-.045*s,.815,-.262),.019);
  }
  // Letreiro no teto com lente creme. A imagem da lona é a mesma nos dois sentidos.
  painel(base,preto,0,1.461,-.087,.775,.059,.249,.025);
  painel(aroLed,0xffdf80,0,1.563,-.087,.723,.178,.199,.034);
  for(const s of [-1,1]){
   etiqueta(rotulo,0,1.561,-.087+s*.101,.649,.147,s===1?0:pi);
   tubo(metal,inox,s*.363,1.458,-.087,.018,.059);
  }
  // Grade canelada, quatro faróis redondos e contorno cromado.
  painel(casca,manga,0,.478,-2.18,1.672,.48,.192,.071);
  painel(metal,inox,0,.561,-2.254,1.64,.304,.092,.037);
  painel(base,preto,0,.561,-2.281,1.609,.272,.081,.032);
  for(let j=0;j<7;j++)
   bloco(metal,j%2?zinco:chumbo,0,.462+.033*j,-2.325,.671,.012,.014);
  painel(base,preto,0,.316,-2.217,1.775,.129,.214,.038);
  for(const s of [-1,1])painel(metal,inox,s*.57,.352,-2.326,.588,.043,.068,.018);
  painel(base,preto,0,.301,-2.331,.553,.166,.04,.013);
  etiqueta(placa,0,.301,-2.354,.50,.123,pi);
  etiqueta(nome,0,.566,-2.337,.267,.064,pi);
  for(const s of [-1,1]){
   for(const j of [0,1]){
    const x=s*(.473+.212*j);
    tubo(metal,inox,x,.574,-2.323,.106,.027,'z',28);
    tubo(farois,0xfff5d7,x,.574,-2.338,.093,.009,'z',24);
    aro(aroLed,0xfff4c2,x,.574,-2.341,.089,.008,'z',28);
    for(const k of [-2,-1,0,1,2])bloco(metal,inox,x+k*.031,.575,-2.344,.003,.12,.002);
   }
   painel(seta[s<0?0:1],ambar,s*.617,.419,-2.319,.323,.036,.033,.009);
   painel(aroLed,0xffe39d,s*.665,.278,-2.317,.201,.032,.037,.011);
   bloco(base,preto,s*.778,.278,-2.317,.029,.044,.037);
  }
  // Popa com lâminas de LED, placa recuada, escapamento duplo e spoiler.
  painel(casca,manga,0,.578,2.174,1.723,.637,.204,.065);
  painel(metal,inox,0,.726,2.256,1.731,.247,.08,.035);
  painel(base,preto,0,.726,2.283,1.695,.224,.077,.032);
  painel(base,preto,0,.494,2.269,.584,.184,.07,.031);
  painel(base,vinil,0,.306,2.189,1.795,.185,.251,.05);
  painel(metal,inox,0,.344,2.312,1.744,.052,.083,.021);
  etiqueta(placa,0,.494,2.309,.514,.126);
  etiqueta(marca,0,.721,2.326,.621,.074);
  etiqueta(nome,-.576,.536,2.279,.293,.067);
  painel(casca,manga,0,.932,2.127,1.678,.056,.178,.025);
  painel(metal,vinil,0,.956,2.179,1.695,.03,.115,.013);
  painel(freios,fogo,0,.936,2.236,.482,.021,.019,.008);
  for(const s of [-1,1]){
   painel(base,0x530e1d,s*.581,.728,2.316,.478,.18,.033,.015);
   for(let j=0;j<8;j++){
    const a=.385+.055*j;
    bloco(freios,j%2?fogo:0xff2e16,s*a,.73,2.341,.032,.081,.011,0,0,-s*.37);
   }
   painel(leque,0xff2331,s*.574,.799,2.336,.434,.014,.017,.006);
   painel(seta[s<0?0:1],ambar,s*.581,.661,2.335,.426,.021,.019,.007);
   painel(leque,0xec1c29,s*.615,.303,2.322,.231,.018,.018,.007);
   tubo(metal,inox,s*.61,.201,2.24,.073,.239,'z',20);
   tubo(base,preto,s*.61,.201,2.355,.061,.01,'z',20);
   tubo(metal,inox,s*.266,.493,2.304,.008,.01,'z',8);
   painel(aroLed,0xffefd5,s*.167,.579,2.299,.091,.011,.014,.004);
  }
  // Aro diamantado de dezesseis raios, borracha e disco giram no mesmo
  // referencial local. A pinça acompanha só o esterço.
  for(const s of [-1,1])for(const z of eixos){
   const dir=grupo(raiz,(z<0?'Direção ':'Eixo ')+s,s*.753,.35,z),roda=grupo(dir,'Rolamento');
   const r=lote(roda,'Roda',laca(.061,0x858c93)),freio=lote(dir,'Pinça',fosco());
   rodas.push({dir,roda,frente:z<0});
   tubo(r,pneu,0,0,0,.34,.194,'x',48);
   for(let j=0;j<48;j++){
    const a=j*pi/24;
    bloco(r,0x1b1c21,0,.337*Math.cos(a),.337*Math.sin(a),.203,.004,.029,a);
   }
   aro(r,pneu,s*.074,0,0,.289,.047,'x',40);
   aro(r,chumbo,s*.116,0,0,.301,.004,'x',40);
   tubo(r,preto,s*.091,0,0,.256,.036,'x',36);
   aro(r,inox,s*.124,0,0,.249,.012,'x',36);
   aro(r,prata,s*.123,0,0,.229,.006,'x',36);
   tubo(r,zinco,s*.112,0,0,.182,.011,'x',32);
   painel(freio,0xea3820,s*.121,.033,.141,.014,.13,.063,.006);
   for(let j=0;j<16;j++){
    const a=j*pi/8;
    tirante(r,j%2?inox:0xcba173,new V(.144*s,.058*Math.cos(a),.058*Math.sin(a)),
     new V(.132*s,.234*Math.cos(a+.127),.234*Math.sin(a+.127)),.013);
    tubo(r,chumbo,s*.118,.154*Math.cos(a-.129),.154*Math.sin(a-.129),.008,.005,'x',6);
   }
   tubo(r,inox,s*.141,0,0,.081,.024,'x',16);
   tubo(r,vinil,s*.154,0,0,.045,.011,'x',16);
   tubo(r,manga,s*.162,0,0,.022,.005,'x',6);
   for(let k=0;k<5;k++){
    const a=k*2*pi/5;
    tubo(r,preto,s*.154,.062*Math.cos(a),.062*Math.sin(a),.01,.013,'x',6);
   }
  }
  // Sombra de contato na pista.
  const pixels=new Uint8Array(96*192*4);
  for(let j=0;j<96*192;j++){
   const x=Math.abs((j%96+.5)/96-.5)*1.917,z=Math.abs((Math.floor(j/96)+.5)/192-.5)*4.69;
   const r=((x-.753)/.236)**2+((z-1.414)/.34)**2;
   const a=Math.min(1,(.9585-x)*2.93)*Math.min(1,(2.345-z)*1.94);
   pixels.set([255,255,255,Math.round(255*(1-(1-.84*a)*(1-.78*Math.exp(-r*2))))],j*4);
  }
  const sombra=new T.DataTexture(pixels,96,192);
  sombra.minFilter=sombra.magFilter=T.LinearFilter;sombra.needsUpdate=true;
  const mancha=new T.Mesh(new T.PlaneGeometry(1.917,4.69),new T.MeshBasicMaterial({
   transparent:true,map:sombra,color:0x120f18,depthWrite:false
  }));
  mancha.name='Contato';mancha.rotation.x=-pi/2;mancha.position.y=.027;raiz.add(mancha);
  for(const l of lotes){
   const g=new T.BufferGeometry();
   for(const [k,d,r] of [['position',l.v,3],['normal',l.n,3],['color',l.c,3],['uv',l.uv,2]])
    if(d.length)g.setAttribute(k,new T.Float32BufferAttribute(d,r));
   g.setIndex(l.i);g.computeBoundingSphere();
   const m=new T.Mesh(g,l.m);m.name=l.nome;
   m.castShadow=m.receiveShadow=!!l.m.isMeshPhongMaterial&&!l.m.transparent;
   l.p.add(m);
  }

  function atualizar(dt=0,{v=0,freando=false,curva=0,pisca=0,noite=false,tempo=0}={}){
   const ang=Math.max(-1,Math.min(1,curva))*.259;
   for(const r of rodas){
    r.roda.rotation.x=(r.roda.rotation.x-v*dt/.35)%(2*pi);
    if(r.frente)r.dir.rotation.y=ang;
   }
   const ligado=tempo%.75<.375;
   seta[0].m.color.setScalar(pisca===1&&ligado?1.76:.064);
   seta[1].m.color.setScalar(pisca===-1&&ligado?1.76:.064);
   freios.m.color.setScalar(freando?2.8:noite?.7:.31);
   leque.m.color.setScalar(noite?1.5:.94);
   farois.m.color.setScalar(noite?1.5:.57);aroLed.m.color.setScalar(noite?1.11:.95);
   casca.m.reflectivity=noite?.072:.124;vidro.m.reflectivity=noite?.201:.383;
   casca.m.emissive.setHex(noite?0x422100:0x100600);
   gente.m.emissive.setHex(noite?0x291811:0x0f0902);
   const mapa=noite?escuro:dia;
   casca.m.envMap=metal.m.envMap=vidro.m.envMap=mapa;
   for(const r of rodas)r.roda.children[0].material.envMap=mapa;
  }
  atualizar();
  if(typeof especiais56!=='undefined')especiais56.taxi(raiz);
  return {raiz,atualizar};
 }
 return {criar};
})();
