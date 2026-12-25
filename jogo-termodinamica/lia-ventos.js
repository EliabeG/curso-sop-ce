'use strict';
// Lia na Central dos Ventos. A pose de referência olha para +Z, com a sola em Y=0.
// Os milímetros da cabeça seguem o modelo da instrutora. O corpo usa metros.
const engenheiraVentos=(()=>{
 const {sin,cos,exp,abs,sqrt,atan2,hypot}=Math,lados=[-1,1];
 function criar(cena){
  const root=group(cena),corpo=group(root,0,.947,0),torso=group(corpo);
  root.name='Lia · Central dos Ventos';
  // O mesmo rosto de Lia, inclusive íris, sardas, pálpebras, lábios e microfone.
  // A atriz original trabalha fora de cena. Só a cabeça e sua expressão são
  // transferidas à roupa e à cinemática desta missão.
  const foco=V(0,1.59,-2),direcao=V();
  const atriz=liaOrla.criar({getWorldPosition:v=>v.copy(foco)},()=>false);
  new T.Group().add(atriz.root);
  const rosto=atriz.root.getObjectByName('Lia · rosto');
  torso.add(rosto);rosto.position.z=.028;
  const coque=rosto.children.find(p=>p.isGroup&&p.position.y>100);
  if(coque){
   coque.position.set(2,-42,105);coque.scale.setScalar(.59);
  }
  const amarelo=matte(0xffb31c),vinho=matte(0x94282a),dourado=matte(0xef941c),
   preto=matte(0x071321),pneu=matte(0x141b22),cinza=matte(0x374552),
   gelo=matte(0xe5eaea),pele=matte(0x9d5537),caramelo=matte(0xbf7849),azul=matte(0x072a35),
   fundo=matte(0x0c3a48),tecidoMar=matte(0x0e5260),prega=matte(0x1e6770),linhaClara=matte(0x389398),
   reflexo=matte(0xc5d5cf),laranja=matte(0xf95016),sombra=matte(0xb33313),aco=matte(0x8f9a9e),
   aceso=flat(0x7bffdf);
  const esfero=(g,m,x,y,z,w,h,d)=>forma(g,m,x,y,z,w,h,d,ovalLeve);
  function fio(g,m,pts,r,n=pts.length*2){
   const curva=new T.CatmullRomCurve3(pts.map(p=>V(...p)));
   return mesh(new T.TubeGeometry(curva,n,r,5),m,0,0,0,g);
  }
  const malha=matte(0xffffff,{vertexColors:true,emissive:0x080b0e});
  const plastico=paint(0xffffff,{vertexColors:true,shininess:34,specular:0x554429,emissive:0x130e06});
  function unir(g,m=malha){
   soldar(g,true);
   for(const o of g.children)if(o.isMesh&&o.material===coresOpacas){
    o.material=m;o.receiveShadow=false
   }
  }
  function etiqueta(g,map,x,y,z,w,h,ry=0){
   const o=mesh(plane,matte(0xffffff,{map,alphaTest:.46,emissive:0x070707}),x,y,z,g,false);
   o.rotation.y=ry;o.scale.set(w,h,1);o.receiveShadow=false;return o
  }
  // Insígnia da central. As três pás coincidem com o emblema do capacete e da manga.
  const ventos=texture(384,384,c=>{
   c.translate(192,192);
   const disco=(r,cor)=>{c.fillStyle=cor;c.beginPath();c.arc(0,0,r,0,TAU);c.fill()};
   disco(190,'#09222e');disco(181,'#ffd073');disco(173,'#132c3d');
   c.textAlign='center';c.fillStyle='#ffce82';c.font='bold 32px Arial';c.fillText('VENTOS',0,133);
   c.translate(0,-22);c.rotate(-1.28);
   for(let i=0;i<3;i++){
    c.rotate(TAU/3);c.fillStyle=['#19dfca','#ffeab2','#fa871b'][i];
    c.beginPath();c.moveTo(18,-21);c.bezierCurveTo(46,-63,104,-26,134,-11);
    c.bezierCurveTo(76,-15,42,27,18,14);c.fill();
   }
   disco(16,'#f5f8fc');
  });
  const id=texture(512,204,(c,w,h)=>{
   c.fillStyle='#071a27';c.fillRect(0,0,w,h);c.lineWidth=7;c.strokeStyle='#88b4b7';c.strokeRect(6,6,w-12,h-12);
   c.fillStyle='#ffbe3a';c.fillRect(23,23,17,157);c.font='bold 84px Arial';c.fillStyle='#f8fbf5';c.fillText('L I A',65,106);
   c.font='bold 37px Arial';c.fillStyle='#6bffe8';c.fillText('E N G E N H A R I A',65,162);
   for(let i=0;i<3;i++){c.fillStyle='#f8ac45';c.fillRect(314+i*41,39,26,58)}
  });
  // Casco com nervuras, testeira, suportes dos abafadores e faixa de alta visibilidade.
  const capacete=group(rosto);capacete.name='Casco com aba';
  tecido(capacete,preto,[[38,119,145,8],[55,119,144,8],[69,116,141,8]],38);
  tecido(capacete,amarelo,[[45,122,148,6],[51,126,150,6],[64,123,145,6],[76,119,141,6],[108,113,128,11],[131,101,110,14],[152,85,92,14],[167,67,71,14],[178,38,43,14],[180,20,27,14]],40);
  tecido(capacete,dourado,[[43,127,150,4],[48,129,152,4],[51,127,152,4]],40);
  tecido(capacete,preto,[[52,126.4,150.6,6],[59,125,148.2,6]],40);
  tecido(capacete,gelo,[[62,124.5,147.5,6],[71,122.3,144.3,6]],40);
  // A aba se projeta além da testa e do protetor ocular sem esconder a expressão.
  const pala=forma(capacete,amarelo,0,46,-93,127,7,103);pala.rotation.x=-.033;
  forma(capacete,azul,0,43,-95,123,5.3,100).rotation.x=-.033;
  for(const s of lados){
   const pontos=[[35,77,-121],[34,116,-102],[33,157,-63],[32,177,-13],[31,173,52],[29,144,105],[30,101,132],[29,72,142]].map(([x,y,z])=>[s*x,y,z]);
   fio(capacete,amarelo,pontos,8,17);
   fio(capacete,laranja,pontos.slice(1,-1).map(([x,y,z])=>[x,y+6,z]),2,15);
   for(let i=0;i<5;i++)box(capacete,azul,112*s,89,47-i*16,4.3,12,6,0,s*(39-i*16)*.008,-s*.24);
   box(capacete,cinza,121*s,54,6,13,27,49);
   box(capacete,preto,128*s,53,6,8,13,40);
   esfero(capacete,gelo,133*s,53,6,4,4,4);
  }
  box(capacete,azul,0,99,-128,54,53,4,.4);
  etiqueta(capacete,ventos,0,100,-131,51,51,PI).rotation.x=.40;
  unir(capacete,plastico);
  // Óculos transparentes com armação superior e ponte nasal.
  const armacao=group(rosto);
  const lente=paint(0xc9fff9,{transparent:true,opacity:.073,specular:0x20272a,shininess:50,depthWrite:false});
  for(const s of lados){
   const par=m=>m.map(([x,y,z])=>[x*s,y,z]);
   fio(armacao,azul,par([[0,10,-109],[16,19,-109],[41,19,-99],[65,13,-79],[79,10,-48],[91,8,-20]]),2.36,14);
   fio(armacao,aco,par([[4,7,-109],[14,-15,-111],[38,-21,-105],[57,-19,-92],[68,-9,-77],[72,11,-70]]),1.38,14);
   box(armacao,dourado,78*s,9,-55,7,7,19,0,s*.46);
   const protecao=forma(armacao,lente,37*s,-1,-96,39,22,10);
   protecao.rotation.y=-s*.466;protecao.castShadow=false;protecao.receiveShadow=false;
  }
  unir(armacao);
  // Macacão bicolor, gola alta, tecido retrorefletivo e bolsos.
  const uniforme=group(torso);
  tecido(uniforme,pele,[[.431,.065,.068],[.495,.05,.059,.005],[.57,.051,.058,.012],[.627,.063,.067,.015]],24);
  tecido(uniforme,tecidoMar,[[-.006,.171,.118],[.049,.165,.114],[.102,.15,.108],[.151,.153,.112],[.196,.158,.116],[.248,.168,.129,.008],[.303,.177,.144,.015],[.34,.181,.147,.016],[.387,.188,.143,.007],[.422,.203,.123],[.461,.183,.095],[.487,.136,.083],[.503,.067,.056]],32);
  {
   tecido(uniforme,azul,[[.438,.122,.114,.011],[.48,.114,.101,.014],[.517,.104,.095,.02]],24);
   tecido(uniforme,vinho,[[.477,.117,.102,.016],[.51,.103,.099,.021],[.531,.087,.083,.024]],24);
   fio(uniforme,laranja,[[-.08,.499,.089],[-.045,.483,.121],[.01,.482,.119],[.085,.508,.081]],.008);
  }
  tecido(uniforme,fundo,[[.009,.173,.127],[.05,.17,.128],[.089,.158,.113],[.103,.152,.109]],32);
  for(const a of [.164,.202]){
   const q=a===.164?0:1;
   tecido(uniforme,q?sombra:laranja,[[a-.012,.16+q*.005,.118+q*.003,.004*q],[a+.011,.161+q*.006,.119+q*.005,.006*q]],32);
  }
  tecido(uniforme,reflexo,[[.166,.162,.12,.001],[.206,.167,.125,.006]],32);
  tecido(uniforme,laranja,[[.411,.207,.14,-.001],[.431,.212,.132],[.469,.181,.099],[.495,.139,.087],[.505,.086,.069]],32);
  const ziper=[[0,.027,.127],[0,.105,.112],[0,.168,.122],[0,.212,.134],[0,.302,.161],[0,.339,.166],[0,.383,.154],[0,.429,.135],[0,.478,.125]];
  fio(uniforme,azul,ziper,.013,24);fio(uniforme,aco,ziper.map(([x,y,z])=>[x,y,z+.011]),.003,24);
  box(uniforme,aco,0,.407,.157,.012,.03,.009,-.26,0,.14);
  for(const s of lados){
   const linha=[[-.008,.106],[.099,.097],[.189,.119],[.27,.142],[.34,.148],[.391,.132],[.427,.094],[.482,.062],[.492,0],[.467,-.078],[.408,-.124],[.311,-.124],[.195,-.106],[.091,-.101],[.025,-.109]];
   fio(uniforme,fundo,linha.map(([y,z])=>[s*.067,y,z]),.004,24);
   const bolso=group(uniforme,s*.084,.29,.136);bolso.rotation.y=s*.406;bolso.rotation.x=.14;
   box(bolso,fundo,0,0,0,.104,.103,.018);box(bolso,tecidoMar,0,.009,.008,.096,.086,.014);
   box(bolso,prega,0,.028,.016,.107,.035,.011,.081);
   box(bolso,linhaClara,0,.011,.021,.103,.002,.003);
   esfero(bolso,aco,0,.023,.022,.005,.005,.003);
   unir(bolso);
   for(let j=0;j<2;j++){
    const tom=j?reflexo:sombra;
    const x=s*(j?.131:.132);
    fio(uniforme,tom,[[x,.193,.081],[x,.259,.104],[x,.338,.119],[x,.401,.108],[x,.455,.076],[x,.477,.02],[x,.469,-.064],[x,.391,-.102],[x,.286,-.101],[x,.219,-.074],[x,.191,-.074]],
       j?.018:.023,24).position.z=j?.005:0;
   }
   box(uniforme,sombra,s*.145,.448,.081,.041,.053,.037,-.32,s*.35);
   box(uniforme,cinza,s*.145,.447,.086,.035,.033,.039,-.32,s*.35);
   box(uniforme,aco,s*.153,.45,.109,.027,.015,.006,-.32,s*.35);
  }
  etiqueta(uniforme,id,-.076,.366,.162,.109,.043,-.32).rotation.x=-.26;
  const costas=texture(512,256,c=>{
   c.fillStyle='#e9f6e9';c.textAlign='center';c.font='bold 59px Arial';c.fillText('CENTRAL',256,106);c.fillText('DOS VENTOS',256,174)
  });
  etiqueta(uniforme,costas,0,.333,-.139,.191,.096,PI);
  const radio=group(uniforme,.104,.337,.17);radio.rotation.y=.38;
  box(radio,preto,0,0,0,.069,.096,.04);
  box(radio,cinza,0,.008,.021,.061,.085,.011);
  box(radio,preto,0,.024,.03,.047,.031,.008);
  for(let k=0;k<4;k++)box(radio,aco,0,.034-.007*k,.034,.039,.0018,.002);
  box(radio,aceso,0,-.006,.026,.043,.013,.003);
  for(let k=0;k<3;k++)box(radio,k?preto:laranja,.017*(k-1),-.024,.026,.012,.009,.005);
  fio(radio,preto,[[.021,.044,0],[.024,.077,0],[.03,.111,-.02]],.0045);
  unir(radio);unir(uniforme);
  // A base do cabo fica presa ao rádio. A outra ponta acompanha o fone de Lia.
  const ancora=V(.109,.615,.023),desvio=V();
  const cabo=fio(torso,preto,[[.092,.378,.154],[.119,.437,.123],[.094,.487,.111],[.117,.532,.04],ancora.toArray()],.0039,18);
  const pontosCabo=cabo.geometry.attributes.position,baseCabo=pontosCabo.clone();
  cabo.name='Cabo do rádio';
  cabo.geometry.computeBoundingSphere();cabo.geometry.boundingSphere.radius+=.16;
  function ajustarCabo(){
   desvio.set(-109,-31,5).multiply(rosto.scale).applyQuaternion(rosto.quaternion).add(rosto.position).sub(ancora);
   for(let i=0;i<pontosCabo.count;i++){
    const u=clamp((baseCabo.getY(i)-.465)/.146,0,1),f=u*u*(3-2*u);
    pontosCabo.setXYZ(i,baseCabo.getX(i)+f*desvio.x,baseCabo.getY(i)+f*desvio.y,baseCabo.getZ(i)+f*desvio.z);
   }
   pontosCabo.needsUpdate=true;
  }
  // Botinas, calça com reforço de joelho e bolsos laterais. Pés em apoio fixo.
  const pernas=group(root);
  tecido(pernas,fundo,[[.76,.104,.089],[.79,.164,.114],[.85,.199,.127],[.899,.194,.128],[.939,.175,.122],[.982,.163,.113]],28);
  tecido(pernas,preto,[[.91,.194,.137],[.952,.183,.137],[.972,.179,.135]],28);
  box(pernas,cinza,0,.94,.134,.091,.053,.024);box(pernas,aco,0,.94,.148,.079,.045,.014);box(pernas,preto,0,.94,.154,.062,.033,.011);
  for(const s of lados){
   const z=s<0?.067:-.054,perna=group(pernas,.093*s,.862,0);
   perna.rotation.set(-z*.98,0,s*(s<0?.081:.042));
   tecido(perna,fundo,[[-.711,.069,.069],[-.668,.068,.067],[-.625,.075,.072],[-.487,.073,.071],[-.438,.072,.078,.016],[-.37,.075,.081,.021],[-.321,.076,.079,.013],[-.261,.084,.082],[-.159,.089,.099],[-.055,.096,.112],[.031,.094,.117],[.073,.073,.083]],16);
   tecido(perna,azul,[[-.448,.077,.083,.015],[-.405,.081,.088,.02],[-.363,.08,.088,.019],[-.348,.079,.083,.018]],16);
   esfero(perna,tecidoMar,0,-.399,.098,.058,.071,.019);
   for(let k=0;k<3;k++)box(perna,fundo,0,-.423+.023*k,.116,.069,.006,.004);
   tecido(perna,laranja,[[-.59,.078,.076],[-.535,.077,.075]],16);
   tecido(perna,gelo,[[-.579,.079,.077],[-.546,.078,.076]],16);
   box(perna,azul,s*.087,-.19,0,.045,.137,.139);
   box(perna,tecidoMar,s*.104,-.185,.002,.023,.126,.123);
   box(perna,prega,s*.119,-.139,.002,.011,.035,.13);
   box(perna,laranja,s*.125,-.145,.021,.009,.023,.014);
   unir(perna);
   const pe=group(pernas,s*(s<0?.153:.121),0,z*.728);
   pe.rotation.y=s*.166;
   tecido(pe,pneu,[[0,.077,.145,.041],[.018,.079,.148,.043],[.034,.081,.151,.042]],16);
   tecido(pe,cinza,[[.032,.08,.149,.043],[.047,.078,.148,.043]],16);
   tecido(pe,caramelo,[[.046,.077,.146,.043],[.066,.075,.142,.043],[.081,.07,.119,.029],[.112,.069,.099,.021],[.176,.068,.075],[.202,.071,.071]],16);
   tecido(pe,pneu,[[.183,.072,.078],[.211,.075,.079],[.229,.068,.075]],16);
   esfero(pe,pneu,0,.062,.138,.068,.032,.068);
   for(let i=0;i<4;i++)box(pe,preto,0,.102+.021*i,.131-.017*i,.079,.009,.008,0,0,i%2?.14:-.14);
   unir(pe);
   shadow(root,s*.132,z*.73+.047,.36,.48,.006);
  }
  unir(pernas);shadow(root,0,0,.85,.58,.004);
  const membros=[];
  for(const s of lados){
   const ombro=group(torso,s*.184,.399,.003),cotovelo=group(torso),punho=group(torso);
   ombro.name='Ombro '+s;cotovelo.name='Cotovelo '+s;punho.name='Punho '+s;
   tecido(ombro,tecidoMar,[[-.33,.042,.043],[-.281,.059,.062],[-.244,.065,.066,.008],[-.218,.058,.062],[-.151,.066,.073],[-.088,.075,.08],[-.039,.076,.08],[.009,.071,.074],[.048,.05,.053]],16);
   tecido(ombro,laranja,[[-.073,.078,.082],[-.003,.083,.089],[.04,.073,.077],[.062,.052,.053],[.076,.019,.023]],20);
   tecido(ombro,azul,[[-.157,.07,.077],[-.071,.079,.085]],16);
   tecido(ombro,reflexo,[[-.195,.066,.075],[-.16,.071,.077]],16);
   etiqueta(ombro,ventos,.061*s,-.106,.048,.077,.077,s*.95);
   tecido(cotovelo,tecidoMar,[[-.252,.037,.04],[-.231,.05,.046],[-.198,.049,.05],[-.149,.054,.054],[-.092,.064,.063],[-.064,.06,.058],[-.023,.063,.067],[.025,.056,.057],[.041,.031,.044]],12);
   {
    tecido(cotovelo,gelo,[[-.186,.054,.054],[-.164,.055,.055]],12);
    tecido(cotovelo,laranja,[[-.204,.052,.053],[-.189,.054,.054]],12);
    tecido(cotovelo,azul,[[-.26,.047,.045],[-.218,.051,.051]],12);
    tecido(cotovelo,preto,[[-.248,.049,.05],[-.23,.052,.053]],12);
   }
   if(s===-1){
    esfero(cotovelo,cinza,0,-.238,.053,.028,.027,.013);
    esfero(cotovelo,aceso,0,-.238,.061,.019,.016,.005);
   }
   // Luvas completas, com proteção de nós e pontas, sem dedos expostos.
   tecido(punho,preto,[[-.103,.034,.017],[-.079,.047,.026],[-.043,.044,.028],[-.024,.038,.027],[.006,.036,.032]],14);
   esfero(punho,cinza,0,-.062,-.013,.043,.041,.021);
   box(punho,amarelo,0,-.042,-.033,.042,.009,.007);
   const dedos=group(punho),polegar=group(punho,s*.024,-.041,.009);
   for(let j=0;j<4;j++){
    const a=s*(1.5-j)*.021,h=[.071,.08,.074,.058][j],r=.0104;
    const pts=[[a,-.081,0],[a*1.16,-.09-h*.36,.004],[a*1.23,-.09-h*.69,.012],[a*1.23,-.088-h,.023]];
    fio(dedos,preto,pts,r,9);esfero(dedos,cinza,...pts[3],r*.93,r,r);
    esfero(dedos,cinza,a,-.088,-.016,.0098,.019,.01);
    esfero(dedos,dourado,a*1.16,-.09-h*.37,-.005,.008,.008,.004);
   }
   fio(polegar,preto,[[0,0,0],[s*.021,-.022,.009],[s*.029,-.046,.02],[s*.031,-.06,.035]],.014,7);
   esfero(polegar,cinza,s*.031,-.06,.035,.013,.014,.013);
   for(const g of [ombro,cotovelo,dedos,polegar,punho])unir(g);
   // Na confirmação, as pontas dos quatro dedos se curvam até a palma.
   // As normais acompanham a dobra, e o polegar continua independente.
   const luva=dedos.children[0],geo=luva.geometry;
   luva.name='Dedos '+s;
   for(const atributo of ['position','normal']){
    const dados=geo.attributes[atributo].clone(),pos=geo.attributes.position;
    for(let i=0;i<dados.count;i++){
     const arco=Math.max(0,-pos.getY(i)-.083)/.028;
     const c=cos(arco),a=sin(arco);
     if(atributo==='normal'){
      const y=dados.getY(i),z=dados.getZ(i);
      dados.setY(i,c*y+a*z);dados.setZ(i,c*z-a*y);
     }else if(arco>0){
      const raio=.028-pos.getZ(i)+.006*arco;
      dados.setY(i,-.083-raio*a);dados.setZ(i,.028-raio*c);
     }
    }
    geo.morphAttributes[atributo]=[dados];
   }
   luva.updateMorphTargets();
   membros.push({s,ombro,cotovelo,punho,luva,polegar});
  }
  // Cadeia de dois ossos resolvida pelo teorema dos cossenos. O plano do
  // cotovelo se abre no gesto de indicação da máquina, com o pulso livre.
  const d=V(),plano=V(),v=V(),baixo=V(0,-1,0),a=.296,b=.256;
  function articular(m,x,y,z,abrir){
   const {s,ombro,cotovelo,punho}=m;
   d.set(s*x,y,z).sub(ombro.position);
   const r=clamp(d.length(),.091,a+b-.0001);d.normalize();
   const dist=(r*r+a*a-b*b)/(2*r);
   plano.set(s*.58,-.77,-.76+.57*abrir);
   plano.addScaledVector(d,-plano.dot(d)).normalize();
   cotovelo.position.copy(ombro.position).addScaledVector(d,dist).addScaledVector(plano,sqrt(Math.max(0,a*a-dist*dist)));
   punho.position.copy(ombro.position).addScaledVector(d,r);
   ombro.quaternion.setFromUnitVectors(baixo,v.subVectors(cotovelo.position,ombro.position).normalize());
   cotovelo.quaternion.setFromUnitVectors(baixo,v.subVectors(punho.position,cotovelo.position).normalize());
  }
  const corrigir=new T.Quaternion(),neutra=new T.Quaternion();
  let virar=0,inclinar=0,fala=0,sim=0,oi=0,apontar=0,pergunta=0,antes='',decorrido=0;
  const impulso={};
  const suave=typeof matchMedia==='function'&&matchMedia('(prefers-reduced-motion: reduce)').matches;
  function animar(dt,t,x,y,z,falando=false,gesto='espera'){
   if(gesto!==antes){antes=gesto;decorrido=0}
   const tempo=clamp(dt,0,.12);decorrido+=tempo;
   const e=1-exp(-tempo*7.4),atenuar=suave?.18:1;
   const ganho=(valor,chave)=>{
    const ligado=gesto===chave&&(chave!=='boas'||decorrido<2.1);
    impulso[chave]=mix(impulso[chave]||0,+ligado,e);
    return mix(valor,impulso[chave],e);
   };
   oi=ganho(oi,'boas');sim=ganho(sim,'acerto');pergunta=ganho(pergunta,'duvida');
   apontar=ganho(apontar,'motor');fala=mix(fala,+!!falando,e);
   root.worldToLocal(direcao.set(x,y,z));direcao.y-=1.592;
   const raio=hypot(direcao.x,direcao.z),ang=atan2(direcao.x,direcao.z);
   const peso=clamp((2.15-abs(ang))/.55,0,1)*clamp((13-raio)/3.5,0,1);
   const yaw=clamp(ang,-1.04,1.04)*peso,pitch=clamp(atan2(direcao.y,raio),-.29,.27)*peso;
   virar=mix(virar,yaw,e);inclinar=mix(inclinar,pitch,e);
   // O rosto de referência olha para -Z. O alvo local move a íris antes da cabeça.
   const retina=clamp(yaw-.71*virar,-.5,.5);
   foco.set(-2*sin(retina),1.59+2*sin(pitch),-2*cos(retina));
   atriz.animar(tempo,t,falando?'fala':sim>.2||oi>.3?'aceno':'espera');
   const ciclo=sin(t*1.31),respirar=sin(t*2.05),oscilacao=sin(t*.844);
   const aceno=sin(decorrido*6.3)*atenuar,frase=sin(t*5.33)*fala*atenuar;
   corpo.position.x=.007*oscilacao*atenuar;
   torso.position.y=.003*respirar*atenuar;
   torso.rotation.set((.011*respirar+.018*frase)*atenuar,.32*virar+.33*apontar+.028*ciclo*atenuar,.015+.021*oscilacao*atenuar-.038*apontar);
   rosto.rotation.set(
    torso.rotation.x+.89*inclinar+.023*frase+sim*.11*sin(decorrido*8)*exp(-decorrido*.9)*atenuar-.021*respirar*atenuar,
    PI+.93*virar-torso.rotation.y+.019*ciclo*atenuar+.17*apontar,
    -.024+.094*pergunta+.029*oscilacao*atenuar+.034*oi,'YXZ');
   ajustarCabo();
   for(const m of membros){
    const {s,punho}=m,esquerda=s<0;
    const cumprimento=esquerda?oi:0,motor=esquerda?0:apontar,confirmar=esquerda?sim:0;
    const duvida=pergunta*(esquerda?.42:1),livre=1-cumprimento-motor-confirmar-duvida;
    const destacar=fala*livre*(.45+(esquerda?.34:-.34)*ciclo*atenuar);
    const x=.253+.01*respirar*atenuar+.14*cumprimento+.421*motor-.031*confirmar+.08*duvida+.048*destacar;
    const y=-.126+.006*ciclo*atenuar+.702*cumprimento+.018*cumprimento*aceno+.531*motor+.516*confirmar+.293*duvida+.308*destacar;
    const z=.078+.013*ciclo*atenuar+.154*cumprimento-.231*motor+.228*confirmar+.296*duvida+.325*destacar;
    articular(m,x,y,z,motor+cumprimento);
    const roll=.133+cumprimento*(2.91+.26*aceno)+motor*1.36+duvida*.71+destacar*.33+.97*confirmar;
    punho.rotation.set(-.18-duvida*1.32-destacar*1.24+.47*motor-2.46*confirmar,
      s*(1.29-1.27*cumprimento-.52*duvida-.63*destacar-1.29*confirmar),s*roll,'ZXY');
    m.luva.morphTargetInfluences[0]=confirmar+.13*livre;
    m.polegar.rotation.set(.28*confirmar,0,-.94*confirmar);
    // Limite do movimento entre a mão e o antebraço nas mudanças de gesto.
    d.copy(baixo).applyQuaternion(punho.quaternion);
    corrigir.setFromUnitVectors(d,v).rotateTowards(neutra,.71);
    punho.quaternion.premultiply(corrigir);
   }
  }
  animar(0,0,0,1.592,2);
  return {root,animar}
 }
 return {criar}
})();
