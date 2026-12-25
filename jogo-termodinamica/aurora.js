'use strict';
// Aurora GT • protótipo de pista de Costa Clara. O eixo dianteiro aponta para −Z.
// Depende das primitivas de mundo.js e dos panoramas e da solda de veiculos.js.
const auroraGT=(()=>{
 let modelo;
 const lados=[-1,1],frente=-1.39,tras=1.387,raio=.354;
 const fosco=c=>matte(c,{side:T.DoubleSide}),puro=c=>flat(c,{side:T.DoubleSide});
 function verniz(c,reflexo,borda,brilho){
  const m=paint(c,{envMap,side:T.DoubleSide,combine:T.MixOperation,reflectivity:reflexo,
    specular:0xc8d4ed,shininess:brilho});
  // A camada de verniz fica progressivamente mais refletiva em ângulos rasantes.
  m.customProgramCacheKey=()=>'aurora-'+borda;
  m.onBeforeCompile=s=>{
   const f='(reflectivity+'+borda+'*pow(1.-clamp(abs(dot(normal,normalize(vViewPosition))),0.,1.),3.5))';
   s.fragmentShader=s.fragmentShader.replace('#include <envmap_fragment>',T.ShaderChunk.envmap_fragment.replaceAll('reflectivity',f));
  };
  return m;
 }
 // Superfície indexada com normais contínuas entre as seções.
 function pele(g,m,u,v,f){
  const xyz=[],idx=[];
  for(let i=0;i<=u;i++)for(let j=0;j<=v;j++){
   xyz.push(...f(i/u,j/v));
   if(i&&j){
    const a=i*(v+1)+j,b=a-v-1;
    idx.push(b-1,b,a,b-1,a,a-1);
   }
  }
  const geo=new T.BufferGeometry();
  geo.setAttribute('position',new T.Float32BufferAttribute(xyz,3));geo.setIndex(idx);
  geo.computeVertexNormals();
  return mesh(geo,m,0,0,0,g,!m.isMeshBasicMaterial);
 }
 function cordao(g,m,p,r=.009,n=p.length*2){
  const arco=new T.CatmullRomCurve3(p.map(q=>V(...q)));
  mesh(new T.TubeGeometry(arco,n,r,5),m,0,0,0,g);
 }
 // Interpolação de Hermite com inclinações limitadas nos extremos locais.
 function perfil(filas){
  const par=(i,k)=>(filas[i+1][k]-filas[i][k])/(filas[i+1][0]-filas[i][0]);
  function tang(i,k){
   if(i===0)return par(0,k);
   if(i===filas.length-1)return par(i-1,k);
   const a=par(i-1,k),b=par(i,k);
   return a*b<=0?0:2*a*b/(a+b);
  }
  return z=>{
   let i=0;
   while(i<filas.length-2&&z>filas[i+1][0])i++;
   const a=filas[i],b=filas[i+1],d=b[0]-a[0],t=clamp((z-a[0])/d,0,1);
   return a.slice(1).map((val,j)=>mix(val,b[j+1],t*t*(3-2*t))
     +t*(1-t)*d*((1-t)*tang(i,j+1)-t*tang(i+1,j+1)));
  };
 }
 // z, meia largura, altura da linha central, crista do paralama, base.
 const linhaBase=perfil([
  [-2.29,.911,.484,.586,.171],[-2.15,.971,.545,.666,.147],[-1.96,1.007,.595,.734,.143],
  [-1.75,1.027,.637,.826,.149],[-1.4,1.035,.669,.876,.151],[-1.09,1.018,.68,.848,.153],
  [-.89,.998,.692,.769,.152],[-.49,.958,.69,.695,.144],[-.06,.941,.682,.674,.141],
  [.38,.963,.696,.714,.139],[.77,1.005,.716,.785,.14],[1.04,1.038,.729,.872,.144],
  [1.34,1.059,.744,.928,.145],[1.63,1.055,.769,.927,.161],[1.88,1.042,.798,.904,.184],
  [2.13,1.019,.852,.871,.218],[2.29,.965,.861,.854,.249]
 ]);
 const curva=(x,z)=>z-Math.sign(z)*Math.pow(Math.max(0,(Math.abs(z)-1.84)/.45),2)*x*x*(z<0?.155:.135);
 const topo=(f,z)=>{
  const [w,h,l]=linhaBase(z),q=Math.abs(f),x=f*w;
  const arco=q*q*(3-2*q),vale=.046*Math.sin(PI*q)**2,ombro=Math.max(0,(q-.847)/.153);
  return [x,h+(l-h)*arco-vale-.068*ombro**2,curva(x,z)];
 };
 const perfilVidro=perfil([
  [-1.49,.662,.63,.434],[-1.32,.781,.664,.55],[-1.08,.925,.693,.667],
  [-.79,1.087,.683,.735],[-.51,1.203,.646,.787],[-.22,1.269,.63,.807],
  [.07,1.295,.625,.807],[.36,1.291,.635,.798],[.63,1.239,.663,.765],
  [.95,1.114,.67,.714],[1.34,.961,.684,.639],[1.7,.839,.702,.552],[1.98,.776,.701,.445]
 ]);
 const vidroGT=(f,z)=>{
  const [h,b,w]=perfilVidro(z),a=f*PI*.5;
  return [w*Math.sin(a),b+(h-b)*Math.pow(Math.max(0,Math.cos(a)),.69),z];
 };
 function molde(){
  const root=new T.Group(),g=group(root),aero=group(g,0,.973,2.063);
  root.name='Aurora GT';g.name='monocoque';aero.name='asa';
  const tinta=verniz(0x4851f5,.074,.54,117),cristal=verniz(0x050d1c,.106,.58,130),
    carbono=verniz(0x080d16,.046,.31,76),cobre=verniz(0xffab51,.18,.39,109),
    claro=verniz(0xe8ebe4,.069,.42,86),liga=verniz(0x727a88,.19,.44,100),
    preto=fosco(0x080911),pneu=fosco(0x191b22),sombra=fosco(0x141723),
    freioGT=puro(0xff1a32),lanterna=puro(0xff0835),led=puro(0xe5fcff),re=puro(0x374252);
  const materiais={tinta,cristal,carbono,cobre,claro,liga,freioGT,lanterna,led,re};
  for(const [nome,m] of Object.entries(materiais))m.name=nome;
  const traco=(m,q,r,n)=>cordao(g,m,q,r,n);
  function serie(a,b,n,f){return Array.from({length:n+1},(_,i)=>f(mix(a,b,i/n)))}
  // Asa dianteira, cauda longa e pontões esculpidos em seções independentes.
  pele(g,tinta,64,36,(u,v)=>topo(v*2-1,mix(-2.29,2.29,u)));
  box(g,preto,0,.182,0,1.56,.126,4.18);
  pele(g,cristal,36,28,(u,v)=>vidroGT(v*2-1,mix(-1.49,1.98,u)));
  function flanco(s,z,t){
   const [w,,y,piso]=linhaBase(z),r=Math.min(Math.abs(z-frente),Math.abs(z-tras)),
    recorte=r<=.405,base=recorte?raio+Math.sqrt(Math.max(0,.405**2-r*r)):piso,
    cavidade=Math.max(0,1-(z-.19)**2/.703),boca=clamp((r-.405)/.13,0,1),
    x=w-(1-t)**2*(.01+.066*boca)+boca*(.015-cavidade*Math.sin(t*PI)*.055)*Math.sin(t*PI);
   return [s*x,mix(base,y-.068,t),curva(x,z)];
  }
  for(const s of lados){
   const sim=p=>p.map(([x,y,z])=>[x*s,y,z]);
   for(const [a,b,n] of [[-2.29,frente-.405,9],[frente+.405,tras-.405,26],[tras+.405,2.29,10]]){
    pele(g,tinta,n,8,(u,t)=>flanco(s,mix(a+.00001,b-.00001,u),t));
   }
   for(const z0 of [frente,tras]){
    const arco=(u,t)=>flanco(s,z0-.404999*Math.cos(PI*u),t);
    pele(g,tinta,24,6,arco);
    const pontos=serie(0,1,24,u=>arco(u,0));
    traco(carbono,pontos,.021,24);
    traco(tinta,pontos.map(([x,y,z])=>[x,y+.025,z]),.013,24);
    pele(g,preto,26,1,(u,t)=>{const [x,y,z]=arco(u,0);return [mix(x,s*.66,t),y,z]});
    // Parede interior da cava, para que o céu não apareça entre pneu e paralama.
    pele(g,preto,24,1,(u,v)=>{const [,y,z]=arco(u,0);return [s*.66,mix(.133,y,v),z]});
    for(const dir of lados){
     const z=z0+dir*.405;
     const x=linhaBase(z)[0];
     pele(g,preto,1,1,(u,v)=>[s*mix(.64,x-.019,u),mix(.138,raio+.014,v),z]);
     traco(carbono,[[s*(x-.009),raio,z],[s*(x-.011),.157,z]],.014,1);
    }
   }
   // Trama bicolor contínua pelo capô, faixa da cúpula e lombo traseiro.
   for(const [f,w,m] of [[.093,.068,claro],[.19,.012,cobre]]){
    for(const [a,b,n] of [[-2.29,-1.26,16],[1.69,2.29,12]]){
     pele(g,m,n,3,(u,v)=>{
      const z=mix(a,b,u),[x,y,q]=topo(s*(f+w*(2*v-1)),z);
      return [x,y+.005,q];
     });
    }
    pele(g,m,14,3,(u,v)=>{
     const [x,y,z]=vidroGT(s*(f+w*(2*v-1))*.78,mix(-.48,.59,u));
     return [x,y+.009,z];
    });
   }
   traco(tinta,serie(-1.23,.44,18,z=>vidroGT(s*(.555+.128*Math.max(-z,0)),z)),.032,26);
   traco(carbono,serie(-.91,.93,16,z=>vidroGT(s*.964,z)),.018,16);
   traco(carbono,serie(.55,.95,6,k=>vidroGT(s*k,.308+(k-.5)*.451)),.028,9);
   // Arcos de sustentação laterais da cobertura de vidro traseira.
   pele(g,tinta,20,8,(u,v)=>{
    const z=.39+u*1.433;
    const [a,h]=vidroGT(s*(.555-.223*u),z),[b,k]=topo(s*(.675+.12*u),z);
    const t=v**(1.3-u*.29);
    return [mix(a,b,t),mix(h+.019,k-.021,t)+.026*Math.sin(t*PI),z];
   });
   // Vincos, porta e tomada de ar em lâmina atrás da soleira.
   const linhaLado=([z,t])=>{const [x,y,q]=flanco(s,z,t);return [x+s*.005,y,q]};
   traco(preto,[[-.756,.96],[-.819,.75],[-.713,.23],[-.566,.105],[.112,.117],[.317,.25],[.448,.68],[.517,.99]].map(linhaLado),.0048);
   traco(carbono,[[.146,.843],[.246,.851],[.326,.865]].map(linhaLado),.018);
   pele(g,carbono,14,7,(u,v)=>{
    const z=.235+u*.71,t=mix(.126+.055*u,.136+.742*Math.sin(u*1.46),v);
    const [x,y,q]=flanco(s,z,t);
    return [x+s*(.012+.034*v*u),y,q];
   });
   traco(tinta,[[.178,.117],[.458,.49],[.736,.81],[.956,.901]].map(linhaLado),.025);
   for(let j=0;j<3;j++){
    const z=.609+j*.103;
    traco(liga,[[z,.216],[z+.08,.459+j*.088]].map(linhaLado).map(([x,y,z])=>[x+.036*s,y,z]),.011,2);
   }
   box(g,carbono,.943*s,.138,0,.146,.078,1.947);
   traco(cobre,sim([[1.014,.144,-.961],[1.019,.142,.156],[1.018,.174,.765],[1.015,.229,.952]]),.011);
   // Grafismo das laterais sobe da soleira até a entrada de ar.
   for(const [c,m] of [[0,claro],[.081,cobre]]){
    pele(g,m,18,1,(u,v)=>linhaLado([-.653+u*.901,.153+.121*u**3+c+(c?.021:.063)*v]));
   }
   for(let i=0;i<3;i++){
    const z=-.593+i*.051;
    traco(i===2?cobre:claro,[[z,.712],[z+.042,.796]].map(linhaLado),.012,1);
   }
   // Soleiras que fecham o chassi por baixo dos para-choques.
   pele(g,carbono,9,4,(u,v)=>[s*mix(.692,.928+.051*u,v),.124+.018*v,-2.263+.448*u]);
   pele(g,preto,9,4,(u,v)=>[s*mix(.627,.922+.062*u,v),.201-.05*u,2.212-.392*u]);
   traco(carbono,sim([[.913,.141,-2.215],[.954,.159,-2.158],[.977,.167,-1.992],[.99,.198,-1.865]]),.023);
   // As pontas das lanternas acompanham os para-lamas traseiros.
   const ponta=[[.944,.709,2.183],[.974,.73,2.14],[.997,.739,2.058],[1.013,.745,1.981]];
   traco(carbono,sim(ponta),.024);
   traco(lanterna,sim(ponta.map(([x,y,z])=>[x+.019,y+.009,z])),.008);
   // Retrovisor em haste dupla e acabamento da lente.
   traco(carbono,sim([[.825,.702,-.681],[.955,.886,-.608],[1.03,.897,-.607]]),.027);
   forma(g,carbono,s*1.043,.918,-.61,.135,.058,.103).rotation.y=s*.28;
   forma(g,tinta,s*1.043,.94,-.623,.132,.047,.094).rotation.y=s*.28;
   forma(g,liga,s*1.059,.913,-.539,.107,.036,.015).rotation.y=s*.28;
   traco(led,sim([[.973,.91,-.68],[1.076,.909,-.706],[1.145,.91,-.691]]),.006);
   traco(carbono,serie(-2.15,-1.068,12,z=>topo(.621*s,z)),.006);
   for(let i=0;i<4;i++){
    const z=-1.397+i*.075;
    traco(carbono,serie(.712,.896,6,x=>topo(x*s,z+.11*(x-.8))),.014,6);
   }
  }
  traco(freioGT,serie(-.28,.28,10,u=>vidroGT(u,.604)),.011);
  for(let i=0;i<5;i++){
   const z=1.008+.158*i;
   traco(carbono,serie(-.356,.356,14,u=>vidroGT(u,z)),.016,14);
  }
  // As peças da frente e da traseira seguem a curvatura real dos para-choques.
  function fascia(dir){
   const z=dir*2.29,[w,,,piso]=linhaBase(z);
   pele(g,tinta,36,9,(u,v)=>{
    const f=u*2-1,x=f*(w-.076*(1-v)**2+.015*Math.sin(PI*v));
    return [x,mix(piso,topo(f,z)[1],v),curva(x,z)];
   });
   const proj=(x,y,d=.01)=>[x,y,curva(x,z)+dir*d];
   const face=(s,p,d)=>p.map(([x,y])=>proj(s*x,y,d));
   const fita=(m,s,coords,d,r,n)=>traco(m,face(s,coords,d),r,n);
   const faixa=(m,s,p,d)=>{
    for(let i=1;i<p.length;i++){
     const [a,b,c]=p[i-1],[x,y,h]=p[i];
     pele(g,m,4,1,(u,v)=>proj(s*mix(a,x,u),mix(mix(b,y,u),mix(c,h,u),v),d));
    }
   };
   for(const s of lados){
    if(dir>0){
     // Máscara, assinatura dupla em arco e aletas de frenagem sobre o vidro fumê.
     faixa(carbono,s,[[0,.568,.768],[.33,.552,.787],[.78,.511,.819],[.949,.63,.77]],.014);
     faixa(preto,s,[[.124,.646,.72],[.512,.602,.756],[.786,.599,.786],[.91,.666,.758]],.023);
     fita(lanterna,s,[[.087,.688],[.253,.709],[.63,.755],[.85,.769],[.916,.741],[.913,.68],[.787,.59],[.693,.575],[.58,.562]],.043,.015,36);
     fita(freioGT,s,[[.265,.673],[.479,.692],[.712,.714],[.815,.706],[.786,.675],[.718,.65],[.66,.643]],.049,.011,23);
     fita(lanterna,s,[[.191,.609],[.377,.568],[.582,.561]],.042,.007,8);
     for(let k=0;k<8;k++){
      const x=.319+.047*k;
      fita(freioGT,s,[[x,.606+x*.012],[x+.029,.626+x*.05]],.045,.008,1);
     }
     fita(re,s,[[.16,.637],[.237,.642]],.04,.012,1);
     fita(liga,s,[[0,.609],[.081,.714],[.034,.703],[0,.663]],.037,.01,5);
     // Difusor com duas saídas de titânio e aletas de carbono.
     faixa(preto,s,[[0,.138,.546],[.296,.145,.549],[.513,.163,.487],[.826,.196,.495],[.918,.234,.451]],.019);
     faixa(sombra,s,[[.336,.299,.511],[.496,.243,.456],[.832,.252,.461],[.87,.316,.439]],.026);
     fita(carbono,s,[[0,.295],[.359,.298],[.581,.215],[.819,.219],[.951,.297]],.061,.034,13);
     fita(cobre,s,[[0,.133],[.378,.141],[.649,.167],[.854,.196],[.944,.248]],.054,.012,13);
     for(let j=0;j<4;j++){
      const x=.059+.124*j;
      const o=box(g,carbono,s*x,.202,curva(x,z)-.038,.019,.171,.276,-.26,0,-s*x*.47);
      o.rotation.y=-s*x*.4;
     }
     for(const [r,m,a] of [[.127,preto,.016],[.102,liga,.051],[.089,preto,.062]]){
      const o=mesh(new T.CylinderGeometry(r,r,.106,32,1,m===liga),m,s*.617,.365,curva(.617,z)+a,g);
      o.rotation.set(PI/2,s*.168,0,'YXZ');o.scale.z=.855;
     }
     const anel=mesh(new T.TorusGeometry(.096,.008,6,32),claro,s*.636,.366,curva(.617,z)+.119,g);
     anel.scale.y=.863;anel.rotation.y=s*.168;
     for(let k=0;k<5;k++){
      const x=.761+.027*k;
      fita(carbono,s,[[x,.282],[x+.012,.415]],.047,.009,1);
     }
     // Apoios e perfil alar em arco com prolongadores nas pontas.
     traco(carbono,[[s*.529,.782,1.872],[s*.516,1.051,1.955],[s*.519,1.073,2.063],[s*.52,1.018,2.103]],.036,11);
     const x=s*1.012;
     box(aero,carbono,x,.069,.01,.029,.127,.278,-.22);
     box(aero,tinta,x+s*.016,.082,.01,.017,.074,.258,-.22);
     box(aero,cobre,x+s*.026,.083,.041,.009,.061,.041,-.22);
    }else{
     // Capô em cunha, entradas em V e projetores de duas lâminas.
     faixa(preto,s,[[0,.148,.356],[.179,.16,.334],[.543,.189,.421],[.776,.156,.393],[.864,.224,.361]],.015);
     faixa(carbono,s,[[.364,.436,.496],[.589,.399,.541],[.797,.444,.567],[.876,.48,.536]],.024);
     fita(led,s,[[.375,.462],[.594,.484],[.799,.534],[.848,.531],[.807,.485],[.713,.465]],.039,.014,12);
     fita(led,s,[[.498,.43],[.614,.436],[.686,.45]],.038,.009,6);
     fita(tinta,s,[[.481,.142],[.581,.253],[.596,.408]],.024,.031,7);
     fita(carbono,s,[[.269,.129],[.537,.141],[.816,.141],[.847,.158]],.014,.039,9);
     fita(liga,s,[[.115,.332],[.193,.325],[.433,.386]],.023,.008,5);
     fita(carbono,s,[[0,.119],[.368,.128],[.794,.118],[.936,.151]],.041,.041,11);
     fita(cobre,s,[[0,.111],[.477,.121],[.794,.111],[.948,.147]],.084,.009,9);
     for(let k=0;k<6;k++)fita(sombra,s,[[.068+.07*k,.173],[.083+.079*k,.3+.012*k]],.036,.008,1);
     for(let k=0;k<3;k++)fita(liga,s,[[.649,.215+.053*k],[.806,.231+.053*k]],.031,.008,3);
     fita(liga,s,[[0,.393],[.057,.459],[.021,.452],[0,.425]],.009,.008,4);
    }
   }
  }
  fascia(1);fascia(-1);
  const placa=frota56.placa('AUR0G27');
  frota56.frenteGT(g,placa,false);
  box(g,carbono,0,.42,2.334,.567,.186,.069);
  const lic=mesh(plane,flat(0xffffff,{map:placa}),0,.42,2.371,g,false);
  lic.scale.set(.531,.149,1);
  const asa=(u,v)=>[(u*2-1)*1.006,.029+.049*(2*u-1)**2+.033*v*v,.26*(v-.5)-.054*(2*u-1)**2];
  pele(aero,carbono,24,4,asa);
  cordao(aero,carbono,serie(0,1,24,u=>asa(u,1)),.021,24);
  cordao(aero,cobre,serie(0,1,24,u=>{const [x,y,z]=asa(u,1);return [x,y+.008,z+.018]}),.006,24);
  // A borracha e os aros são superfícies de revolução. As pinças ficam fora
  // do conjunto giratório, mas acompanham o esterço das rodas dianteiras.
  const disco=fosco(0x414456),forjado=fosco(0x858ca0),calota=fosco(0x313341);
  const aros=verniz(0xffffff,.036,.24,115);
  aros.vertexColors=true;aros.name='aros';
  pneu.userData.lataria=true;
  for(const s of lados)for(const z of [frente,tras]){
   const eixo=group(root,s*(z<0?.877:.896),raio,z),roda=group(eixo);
   eixo.name='eixo';roda.name='roda';
   function revolver(m,p,n=32){
    pele(roda,m,n,p.length-1,(u,v)=>{
     const [x,r]=p[Math.round(v*(p.length-1))];
     return [s*x,r*Math.cos(TAU*u),r*Math.sin(TAU*u)];
    });
   }
   revolver(pneu,[[-.132,.242],[-.14,.311],[-.115,.345],[-.094,raio],[.091,raio],[.115,.348],[.131,.331],[.134,.299],[.127,.269]]);
   revolver(preto,[[.133,.315],[.135,.31],[.134,.307]]);
   revolver(carbono,[[.129,.272],[.13,.24],[-.058,.238],[-.064,0]]);
   revolver(disco,[[.112,.202],[.113,.193],[.113,.068],[.119,.06]]);
   revolver(claro,[[.125,.28],[.135,.275],[.14,.262],[.127,.254]]);
   revolver(calota,[[.135,.079],[.155,.072],[.157,.033]]);
   revolver(cobre,[[.159,.047],[.166,.043],[.167,.025],[.159,0]],20);
   revolver(preto,[[.165,.025],[.166,.023],[.166,0]],16);
   frota56.rodaGT(roda,s,false,forjado,claro,preto,sombra);
   for(let j=0;j<7;j++){
    const a=j*TAU/7;
    box(roda,liga,s*.158,.061*Math.cos(a),.061*Math.sin(a),.007,.013,.013,a);
   }
   box(eixo,cobre,s*.115,.021,.159,.016,.174,.062,.16);
   soldar(roda,true);
   for(const o of roda.children)if(o.material===coresOpacas)o.material=aros;
   soldar(eixo);
  }
  soldar(aero);soldar(g);
  frota56.cockpitGT(g,cristal,false,vidroGT,curva,flanco,topo);
  // Sombra de contato com quatro pontos de apoio, inclusive no modo econômico.
  const contato=texture(256,512,(c,w,h)=>{
   c.translate(w*.5,h*.5);
   c.scale(w/3.82,h/6.9);
   for(let i=0;i<32;i++){
    const u=i/32;
    c.fillStyle='rgba(9,6,19,'+(.009+u**2*.156)+')';
    c.fillRect(-1.764+u*.885,-3.227+u*1.183,3.528-u*1.77,6.454-u*2.366);
   }
   for(const x of [-.89,.89])for(const z of [frente,tras]){
    const r=c.createRadialGradient(x,z,.05,x,z,.5);
    r.addColorStop(0,'#03040bef');r.addColorStop(1,'#03040b00');
    c.fillStyle=r;c.fillRect(x-.5,z-.5,1,1);
   }
  });
  const escurecer=mesh(plane,flat(0xffffff,{map:contato,transparent:true,depthWrite:false}),0,.03,0,root,false);
  escurecer.scale.set(3.82,6.9,1);escurecer.rotation.x=-PI/2;
  for(const s of lados){
   const luz=glow(g,s*.692,.696,2.318,0xff1436,.981,.437,.39);luz.name='rubor';
   const farol=glow(g,s*.678,.478,-2.328,0xc7f5ff,.899,.486,.36);farol.name='facho';
   const flare=glow(g,s*.637,.365,2.427,0x739aff,.583,.389,.92);flare.name='pulso';
   const reflexo=mesh(plane,flat(0xff1634,{map:gaussian,transparent:true,depthWrite:false,blending:T.AdditiveBlending}),
     .669*s,.037,2.561,root,false);
   reflexo.rotation.x=-PI/2;reflexo.scale.set(1.663,2.104,1);reflexo.name='asfalto';
  }
  return root;
 }
 function criar(){
  // Uma única malha por acabamento e por peça móvel, compartilhada entre carros.
  modelo??=molde();
  const root=modelo.clone(),materiais={},rodas=[],eixos=[],luzes=[];
  root.traverse(o=>{
   const m=o.material;
   if(m?.name){
    if(!materiais[m.name]){
     const copia=m.clone();copia.onBeforeCompile=m.onBeforeCompile;copia.customProgramCacheKey=m.customProgramCacheKey;
     materiais[m.name]=copia;
    }
    o.material=materiais[m.name];
   }
   if(o.name==='roda')rodas.push(o);
   if(o.name==='eixo'&&o.position.z<0)eixos.push(o);
   if(o.isSprite||o.name==='asfalto'){o.material=o.material.clone();luzes.push(o)}
  });
  const detalhar=frota56.nivelGT(root,rodas,raio,materiais.cristal);
  const asa=root.getObjectByName('asa'),carcaca=root.getObjectByName('monocoque');
  const reflexos=Object.values(materiais).filter(m=>m.envMap);
  const emitir=combustao56.duplo(carcaca,false);
  let t=0,escuro=false;
  function pintar(corCSS){materiais.tinta.color.set(corCSS)}
  function animar(dt,v,esterco,freando,noite,turbo){
   t+=dt;
   const velocidade=Math.abs(v),suave=1-Math.exp(-dt*8);
   if(escuro!==noite){
    escuro=noite;
    for(const m of reflexos)m.envMap=noite?envNoite:envMap;
   }
   for(const o of rodas)o.rotation.x-=v*dt/raio;
   for(const o of eixos)o.rotation.y=clamp(esterco,-1,1)*.32;
   carcaca.rotation.x=mix(carcaca.rotation.x,freando?-.021*Math.sign(v):turbo?.014:0,suave);
   carcaca.rotation.z=mix(carcaca.rotation.z,-esterco*clamp(v/28,-1,1)*.025,suave);
   const carga=clamp((velocidade-12)/21,0,1);
   asa.position.y=mix(asa.position.y,.973+.055*carga,suave);
   asa.rotation.x=mix(asa.rotation.x,freando&&velocidade>7?-.34:-.035*carga,suave);
   detalhar();
   materiais.freioGT.color.setHex(freando?0xff9471:0xea1129);
   materiais.lanterna.color.setHex(freando?0xff4322:0xff0837);
   materiais.re.color.setHex(v<-.33?0xffffff:0x374252);
   materiais.led.color.setHex(noite?0xffffff:0xd0f4ff);
   for(const luz of luzes){
    if(luz.name==='pulso')luz.visible=turbo&&!movimentoSuave.matches;
    else if(luz.name==='asfalto')luz.material.opacity=freando?.377:noite?.168:.051;
    else luz.material.opacity=luz.name==='rubor'?(freando?.94:noite?.6:.276):noite?.72:.188;
   }
   emitir(t,turbo&&!movimentoSuave.matches,clamp(velocidade/33,0,1))
  }
  animar(0,0,0,false,false,false);
  return {root,pintar,animar};
 }
 return {criar};
})();
