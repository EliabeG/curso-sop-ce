'use strict';
// Galpão 06 · oficina da enseada. Tudo pertence à cena de ensaio. O cenário
// não contém escalas de medição, nem altera a luz ou a câmera da máquina.
function galpaoOrla(sala){
 const {sin,cos,abs,sqrt,max,min,PI}=Math,tau=2*PI;
 let estado=1936321;
 const r=()=>((estado=(Math.imul(estado,1664525)+1013904223)>>>0)/4294967296);
 const raiz=group(sala),fixo=group(raiz);
 raiz.name='Galpão 06 · oficina da enseada';
 fixo.name='Pórticos e bancadas';
 const noiteAzul=matte(0x132333),verde=matte(0x115255),turquesa=paint(0x178489);
 const cinza=matte(0x4e626d),grafite=matte(0x232e33),preto=matte(0x10191d);
 const inox=paint(0x89989b,{shininess:48,specular:0xb2a58e}),prata=paint(0xc2c6b9);
 const ferrugem=matte(0x9f543a),bronze=paint(0xc77c3c),amarelo=paint(0xf29822);
 const coral=paint(0xd04325),loica=matte(0xe4d1a8),azul=matte(0x104468),nogueira=matte(0x785037);
 const quente=flat(0xffce87),led=flat(0xc5fffa),faisca=flat(0xff7741);
 const concreto=matte(0x877967),teto=matte(0x495465);
 const cano=new T.CylinderGeometry(1,1,1,18),prego=new T.CylinderGeometry(1,1,1,7);
 const caixa=(m,...p)=>box(fixo,m,...p);
 function tubo(m,x,y,z,d,h,eixo='y',pai=fixo){
  const o=mesh(d>.039?cano:prego,m,x,y,z,pai);
  o.scale.set(d,h,d);if(eixo==='x')o.rotation.z=PI*.5;if(eixo==='z')o.rotation.x=PI*.5;
  return o;
 }
 function arco(m,x,y,z,d,l,ry=0){
  const o=mesh(new T.TorusGeometry(d,l,6,24),m,x,y,z,fixo);o.rotation.y=ry;return o;
 }
 function linha(m,p,d,n=15){
  const f=new T.CatmullRomCurve3(p.map(pt=>V(...pt)));
  mesh(new T.TubeGeometry(f,n,d,7),m,0,0,0,fixo);
 }
 function placa(m,x,y,z,w,h,ry=0,rx=0){
  const a=mesh(plane,m,x,y,z,raiz,false);a.scale.set(w,h,1);a.rotation.set(rx,ry,0,'YXZ');return a;
 }
 function risco(c,x,y,a,b,t,cor){
  c.lineWidth=t;c.strokeStyle=cor;c.beginPath();c.moveTo(x,y);c.lineTo(a,b);c.stroke();
 }
 function disco(c,x,y,d,cor){c.fillStyle=cor;c.beginPath();c.arc(x,y,d,0,tau);c.fill()}
 function gradiente(c,h,paradas){
  const a=c.createLinearGradient(0,0,0,h);for(const [p,k] of paradas)a.addColorStop(p,k);
  return a;
 }
 function mancha(c,x,y,w,h,cor){
  c.save();c.translate(x,y);c.scale(w,h);
  const a=c.createRadialGradient(0,0,0,0,0,1);
  a.addColorStop(0,cor);a.addColorStop(1,'rgba(0,0,0,0)');
  c.fillStyle=a;c.fillRect(-1,-1,2,2);c.restore();
 }
 function grao(c,w,h,l){
  const pix=c.getImageData(0,0,w,h),b=pix.data;
  for(let j=0;j<b.length;j+=4){
   const d=(r()-.5)*l;b[j]+=d;b[j+1]+=d;b[j+2]+=d;
  }
  c.putImageData(pix,0,0);
 }
 // Piso epóxi com juntas concretadas. A luz difusa alaranjada entre as
 // travessas da caixilharia complementa as sombras móveis do pistão.
 const texturaPiso=texture(1536,1536,(c,w,h)=>{
  c.fillStyle='#667175';c.fillRect(0,0,w,h);
  for(let i=0;i<486;i++)mancha(c,r()*w,r()*h,14+r()*256,6+r()*193,i%3?'#1b2d3829':'#ad9e8535');
  for(let k=0;k<=6;k++){
   const v=k*w/6;
   for(const [d,cor] of [[0,'#1a2327cc'],[2,'#acb5ac75']]){
    risco(c,0,v+d,w,v+d,1.74,cor);risco(c,v+d,0,v+d,h,1.74,cor);
   }
   mancha(c,v,0,311,127,'#17201fe0');mancha(c,v,h,370,114,'#111718cc');
   mancha(c,0,v,119,378,'#142723c4');mancha(c,w,v,109,371,'#0e181bc3');
  }
  for(let j=0;j<52;j++){
   let x=Math.floor(r()*7)*256,y=r()*h;
   for(let k=0;k<11;k++){
    const u=x+27*r()-11,v=y+23*r()-8;
    risco(c,x,y,u,v,1.11,'#10233166');x=u;y=v;
   }
  }
  const a=w*.5,b=h*.5;
  for(const s of [-1,1]){
   for(let i=0;i<11;i++){
    c.strokeStyle='#1417180b';c.lineWidth=1+r()*2.89;c.beginPath();
    c.arc(a+s*358,b+240,417+i*2.87,s===1?3.4:4.65,s===1?5:6.11);c.stroke();
   }
   risco(c,141,a+s*323,w-141,a+s*323,7,'#ecbf6a6b');
  }
  // Parque de ensaio. Cantos pintados e faixas de atenção desgastadas.
  c.fillStyle='#19283189';c.fillRect(a-235,b-143,470,286);
  c.strokeStyle='#e9c5a58c';c.lineWidth=2;c.strokeRect(a-239,b-147,478,294);
  for(const s of [-1,1])for(const q of [-1,1]){
   c.save();c.translate(a+s*226,b+q*136);c.scale(-s,-q);
   c.fillStyle='#ffaf42';c.fillRect(0,0,80,6);c.fillRect(0,0,6,55);
   for(let k=0;k<4;k++)risco(c,86+k*14,-2,79+k*14,7,6,'#f2a74f');
   c.restore();
  }
  for(let j=0;j<15;j++){
   const x=j<5?121+325*j:66+r()*1395,y=j<5?37:25+r()*1470;
   const tam=j<5?46:7+13*r();
   mancha(c,x,y,2.4*tam,tam,'#1e281e88');
   for(let k=0;k<45;k++)disco(c,x+(r()-.5)*4*tam,y+(r()-.5)*2*tam,.3+3*r(),'#1b231b45');
  }
  for(let j=0;j<9800;j++){
   const x=w*r(),y=h*r(),d=1+17*r()**4;
   risco(c,x,y,x+d,y+d*(r()-.45),.43+r()*.96,j%3?'#b2afa478':'#1220274f');
  }
  for(let j=0;j<1480;j++){
   const x=a+471*(r()-.5),y=b+(.5<r()?1:-1)*(131+10*r());
   disco(c,x,y,.16+1.17*r(),'#34404698');
  }
  c.save();c.transform(1,0,.619,1,-156,0);
  c.shadowColor='#ffd58b8a';c.shadowBlur=17;
  for(let j=0;j<7;j++)for(let f=0;f<3;f++){
   const x=86+j*112,y=290+f*208;
   c.fillStyle=['#ffc77c5c','#ffb86b6b','#ffa55452'][f];
   c.fillRect(x,y,98,184);
  }
  c.restore();
  mancha(c,a,b,272,150,'#070e12b5');
  grao(c,w,h,26);
 });
 const chao=new T.MeshStandardMaterial({map:texturaPiso,bumpMap:texturaPiso,bumpScale:.008,
  color:0xe0e7e4,roughness:.53,metalness:.16});
 placa(chao,0,0,0,15.12,15.12,0,-PI/2).name='Piso do galpão';
 // Alvenaria rebocada em duas cores. Marcas de maresia e da antiga pintura.
 const reboco=texture(1024,512,(c,w,h)=>{
  c.fillStyle='#a59983';c.fillRect(0,0,w,h);
  for(let j=0;j<8;j++)for(let i=0;i<15;i++){
   c.fillStyle=j%2?'#31251820':'#d5d3ad24';
   c.fillRect(i*76-(j%2)*38,j*32,75,31);
  }
  c.fillStyle='#274651';c.fillRect(0,311,w,h);
  c.fillStyle='#ef753b';c.fillRect(0,302,w,8);
  c.fillStyle='#ebc795';c.fillRect(0,295,w,3);
  for(let j=0;j<186;j++){
   const x=w*r(),y=r()*h;
   mancha(c,x,y,25+r()*97,16+r()*84,j%3?'#20261e2b':'#d7ceab22');
   if(j%3)risco(c,x,0,x,.14*h*r(),1+4*r(),'#322e1c34');
  }
  for(let j=0;j<2200;j++)disco(c,w*r(),h*r(),r()*1.64,'#d7bd983e');
  for(let j=0;j<76;j++)mancha(c,r()*w,h-8,16+r()*103,17+r()*71,'#192a216b');
  grao(c,w,h,26);
 });
 const parede=matte(0xffffff,{map:reboco});
 // Panorama cilíndrico ao fundo. O traço muda de tom com a distância
 // entre dunas, edifícios, coqueiros e a margem da baía.
 const litoral=texture(3072,768,(c,w,h)=>{
  const horizonte=h*.51,sx=w*(1-(PI+.512-PI*.52)/(1.45*PI)),sy=horizonte-62;
  c.fillStyle=gradiente(c,h,[[0,'#48759c'],[.273,'#7d94b0'],[.39,'#e19684'],[.48,'#ffcf85'],[.51,'#fff4bb'],[.511,'#688693'],[.8,'#172f48'],[1,'#163951']]);
  c.fillRect(0,0,w,h);
  for(let k=0;k<120;k++)mancha(c,w*r(),h*(.18+r()*.31),43+218*r(),4+11*r(),k%3?'#ffdca33c':'#78475b39');
  mancha(c,sx,sy,351,202,'#ffcb66c3');mancha(c,sx,sy,121,119,'#ffe4a5d4');
  disco(c,sx,sy,18,'#fff8cf');
  c.fillStyle='#ffefb12e';c.fillRect(0,sy+7,w,4);
  for(let k=0;k<3;k++){
   c.beginPath();c.moveTo(0,horizonte);
   for(let x=0;x<=w;x+=4){
    const d=1-Math.exp(-(((x-sx)/285)**2));
    c.lineTo(x,horizonte-5-k-(11+23*d)*(1.32+sin(x*.014+k*14.2)*.63+.41*sin(x*.038+k*2.3)+r()*.096));
   }
   c.lineTo(w,horizonte);c.fillStyle=['#c78270','#966574','#745466'][k];c.fill();
  }
  for(let k=0;k<3;k++)for(let x=0;x<w;){
   const l=8+25*r(),dist=abs(sx-x);
   const alt=(26+93*r()**1.6)*(1-.76*Math.exp(-((dist/270)**2)));
   const y=horizonte-alt;
   if(dist>101){
    c.fillStyle=['#98707b','#695b6b','#474d5b'][k];c.fillRect(x,y,l,alt);
    c.fillRect(x+l*.21,y-4,.38*l,4);
    c.fillStyle='#ffa3659e';c.fillRect(x<sx?x+l*.8:x,y,l*.21,alt);
    for(let j=y+4;j<horizonte;j+=5){
     c.fillStyle='#253e524e';c.fillRect(x,j,l,2.81);
     for(let k=0;k<l-5;k+=4)if(r()<.27){c.fillStyle='#ffcd7f';c.fillRect(x+2+k,j,2,2)}
    }
   }
   x+=l+r()*16;
  }
  c.fillStyle='#323e4b';c.fillRect(0,horizonte-3,w,4);
  for(let j=0;j<16000;j++){
   const x=w*r(),y=horizonte+h*.32*r();
   c.fillStyle=j%2?'#28445296':'#fcb2796b';c.fillRect(x,y,r()*22,r()*1.46);
  }
  for(let j=0;j<680;j++){
   const y=r()*118;
   c.fillStyle=j%3?'#ffb767ab':'#fff5c7b5';
   c.fillRect(sx+(r()-.5)*(58+y*.72),horizonte+y,r()*17,1.6);
  }
  grao(c,w,h,6);
 });
 // Visto por dentro, o cilindro inverte a direção horizontal do mapa.
 litoral.repeat.x=-1;litoral.offset.x=1;
 const ceu=mesh(new T.CylinderGeometry(40,40,43,104,1,true,PI*.52,PI*1.45),
  flat(0xffffff,{map:litoral,side:T.BackSide,fog:false}),0,-.65,0,raiz,false);
 ceu.name='Enseada e horizonte';
 // Caixilhos profundos. O canto de vidro recua em relação à viga e dá
 // uma faixa de céu contínua nas tomadas com a câmera à direita da bancada.
 caixa(teto,0,5.76,0,15.2,.12,15.2);
 placa(parede,0,2.85,7.51,15.1,5.72,PI);
 placa(parede,7.51,2.85,0,15.1,5.72,-PI/2);
 placa(parede,3.96,2.85,-7.51,7.16,5.72);
 placa(parede,-7.51,2.85,3.32,8.44,5.72,PI/2);
 const lamina=flat(0xffb767,{transparent:true,opacity:.061,depthWrite:false});
 for(const fundoZ of [true,false]){
  const l=fundoZ?7.96:6.61,m=-7.53+l/2,div=fundoZ?7:6;
  const moldura=(mat,x,y,z,w,h,d)=>fundoZ?caixa(mat,x,y,-7.5+z,w,h,d):caixa(mat,-7.5+z,y,x,d,h,w);
  moldura(verde,m,.465,-.02,l,.93,.22);
  moldura(concreto,m,5.12,-.04,l,1.33,.21);
  moldura(grafite,m,.958,.031,l,.121,.36);
  moldura(inox,m,1.024,.041,l,.013,.361);
  moldura(grafite,m,4.432,.07,l,.18,.32);
  for(let j=0;j<=div;j++){
   const x=m+(j/div-.5)*l;
   moldura(grafite,x,2.735,.021,j%3===0?.128:.064,3.41,.134);
   moldura(cinza,x,2.735,.099,j%3===0?.059:.025,3.41,.03);
  }
  for(const y of [1.11,2.13,3.242,4.37])moldura(grafite,m,y,.07,l,.068,.153);
  placa(lamina,fundoZ?m:-7.525,2.71,fundoZ?-7.525:m,l,3.37,fundoZ?0:PI/2);
  moldura(amarelo,m,.696,.113,l,.06,.039);
 }
 for(const s of [-1,1]){
  caixa(grafite,0,.121,7.42*s,15,.242,.162);
  caixa(grafite,s*7.42,.121,0,.16,.242,15);
  for(const x of [-7.26,-3.91,.44,4.99,7.28]){
   caixa(noiteAzul,x,2.84,s*7.295,.174,5.68,.294);
   for(const q of [1,-1])caixa(cinza,x,2.84,s*7.284+q*.147,.31,5.68,.032);
   caixa(grafite,x,.384,s*7.26,.39,.763,.472);
   for(const q of [-1,1])for(const y of [.167,.61,3.86,4.24])tubo(inox,x+.097*q,y,s*(y<1?7.01:7.11),.024,.06,'z');
   if(x!==.44)caixa(grafite,x,4.59,s*6.73,.19,.16,1.653,s*.779);
  }
 }
 // Estrutura de treliças, pontes de inspeção e trilhos da talha.
 for(let j=0;j<6;j++){
  const x=-7.27+j*2.91;
  caixa(grafite,x,5.4,0,.147,.453,15);
  caixa(cinza,x,5.14,0,.312,.044,15);
  for(const s of [-1,1])for(let k=0;k<7;k++){
   caixa(noiteAzul,x+s*.083,5.397,-6+k*2,.043,.072,1.1,.437);
   caixa(noiteAzul,x+s*.083,5.397,-5+k*2,.043,.072,1.1,-.437);
  }
 }
 for(let j=0;j<23;j++)caixa(cinza,0,5.664,j*.67-7.37,15,.074,.045);
 for(const s of [-1,1]){
  const x=s*5.81;
  caixa(amarelo,x,4.86,0,.214,.286,14.4);caixa(ferrugem,x,4.71,0,.309,.066,14.44);
  for(let j=0;j<6;j++)caixa(grafite,x,5.192,-6.8+j*2.72,.09,.55,.14);
  tubo(inox,s*6.558,4.739,0,.196,14.57,'z');
  for(let j=0;j<16;j++)tubo(cinza,s*6.558,4.739,j*.929-6.99,.21,.054,'z');
 }

 for(const z of [-5.79,-4.94]){
  caixa(amarelo,0,4.645,z,11.92,.28,.129);caixa(ferrugem,0,4.48,z,11.96,.045,.24);
  for(let j=0;j<11;j++)caixa(grafite,4.28+.131*j,4.65,z+.073,.065,.244,.019,0,0,-.364);
 }
 caixa(grafite,4.65,4.392,-5.34,1.276,.194,1.35);
 caixa(coral,4.65,4.221,-5.54,.696,.234,.714);
 for(const s of [-1,1]){
  tubo(grafite,4.65+s*.12,3.382,-5.54,.016,1.677);
  tubo(cinza,4.65+s*.069,3.382,-5.55,.011,1.677);
 }
 caixa(coral,4.65,2.45,-5.542,.388,.29,.21);
 for(const x of [-.093,0,.093])caixa(amarelo,x+4.65,2.45,-5.43,.047,.261,.021,0,0,-.316);
 linha(inox,[[4.65,2.34,-5.54],[4.65,2.18,-5.54],[4.761,2.02,-5.54],[4.667,1.943,-5.54],[4.551,1.98,-5.54],[4.543,2.09,-5.54]],.034);
 // Painel esmaltado com o nome sobre o número, dentro da faixa direita
 // do enquadramento inicial. As barras laterais seguem a talha da oficina.
 const sinal=texture(768,512,(c,w,h)=>{
  c.fillStyle=gradiente(c,h,[[0,'#214455'],[.5,'#162e3a'],[1,'#11202d']]);c.fillRect(0,0,w,h);
  c.fillStyle='#ef6426';c.fillRect(24,246,720,240);
  c.strokeStyle='#d7b98a';c.lineWidth=4;c.strokeRect(12,12,w-24,h-24);
  c.textAlign='center';c.textBaseline='middle';
  c.font='900 191px Arial';c.fillStyle='#ffefcf';c.fillText('GALPÃO',384,146,690);
  c.font='900 265px Arial';c.fillStyle='#fff2d5';c.fillText('06',384,383,332);
  for(const s of [-1,1])for(let j=0;j<3;j++){
   const x=384+s*(192+j*54);
   risco(c,x+24,315,x-24,417,31,'#7b2a17');
  }
  for(let j=0;j<2350;j++)disco(c,w*r(),h*r(),r()*1.39,'#080b0d52');
  for(const x of [28,740])for(const y of [28,480])disco(c,x,y,7,'#839493');
  grao(c,w,h,12);
 });
 caixa(preto,1.581,2.971,-7.307,1.742,1.185,.21);
 placa(flat(0xffffff,{map:sinal}),1.581,2.971,-7.179,1.684,1.123).name='GALPÃO 06';
 for(const s of [-1,1]){
  caixa(grafite,1.581+s*.414,3.739,-7.177,.072,.084,.629);
 }
 caixa(noiteAzul,1.581,3.714,-6.874,1.226,.121,.202);
 caixa(quente,1.581,3.662,-6.918,1.14,.068,.183);
 glow(raiz,1.581,3.663,-6.832,0xff9b32,2.17,.36,.186);
 // Bancada de mecânica e carrinhos com gavetas, tornos e ferramentas.
 for(let k=0;k<2;k++){
  const x=k?3.77:1.622;
  caixa(verde,x,.59,-6.701,1.912,1.068,.73);
  caixa(inox,x,1.146,-6.663,2.086,.076,.871);
  caixa(nogueira,x,1.207,-6.645,2.069,.047,.85);
  caixa(grafite,x,1.746,-7.161,1.999,.921,.048);
  for(let j=0;j<6;j++){
   const y=.186+j*.158;
   caixa(k?cinza:coral,x-.288,y,-6.307,1.249,.138,.06);
   caixa(inox,x-.288,y+.036,-6.264,.734,.025,.043);
   caixa(preto,x+.154,y+.011,-6.267,.122,.049,.027);
  }
  for(const q of [-1,1]){
   caixa(azul,x+.646,.595,-6.32,.529,.951,.05);
   tubo(prata,x+.646+q*.118,.743,-6.276,.022,.228);
   tubo(inox,x+q*.88,1.599,-7.084,.026,.783);
  }
  for(let j=0;j<9;j++){
   const u=x-.75+.182*j,l=.18+j*.021;
   if(k===0){
    arco(inox,u,1.92,-7.098,.033+j*.002,.009);
    caixa(prata,u,1.883-l*.5,-7.092,.032,l,.013);
    for(const q of [-1,1])caixa(prata,u+q*.022,1.864-l,-7.083,.017,.062,.019,0,0,q*.317);
   }else{
    tubo(j%2?coral:amarelo,u,1.973,-7.083,.026,.128);
    tubo(inox,u,1.924-l*.5,-7.083,.009,l);
   }
  }
  caixa(led,x,2.138,-7.033,1.91,.027,.089);
  glow(raiz,x,2.118,-6.999,0x87e1ff,2.279,.613,.14);
  for(let j=0;j<4;j++){
   const u=x-.82+j*.133;
   tubo(j%2?inox:amarelo,u,1.362,-6.697,.057,.259);
   tubo(cinza,u,1.498,-6.697,.04,.017);
  }
  caixa(k?turquesa:cinza,x+.432,1.337,-6.631,.491,.217,.313);
  caixa(inox,x+.451,1.483,-6.624,.351,.079,.187);
  tubo(preto,x+.72,1.346,-6.613,.038,.387,'x');
  tubo(prata,x+.888,1.346,-6.613,.017,.312);
 }
 // Parede de expedição, painéis deslizantes em aço pintado e venezianas.
 caixa(preto,0,2.138,7.234,7.61,4.276,.28);
 for(let j=0;j<22;j++){
  const y=.136+j*.184;
  caixa(j%2?cinza:grafite,0,y,7.068,7.361,.179,.111);
  caixa(noiteAzul,0,y-.069,6.996,7.36,.027,.051);
  if(j===9||j===10||j===11)for(let k=-2;k<=2;k++)caixa(led,1.389*k,y,6.997,1.221,.136,.048);
 }
 for(const s of [-1,1]){
  caixa(noiteAzul,3.72*s,2.179,7.017,.206,4.35,.342);
  for(let j=0;j<7;j++)caixa(j%2?amarelo:preto,s*3.718,.148+j*.257,6.826,.237,.242,.061);
  for(let k=0;k<3;k++){
   const x=s*(4.533+k*1.026);
   caixa(cinza,x,1.081,6.933,.916,2.12,.723);
   caixa(k===0?verde:k===2?azul:turquesa,x,1.079,6.543,.823,2.041,.076);
   for(let j=0;j<8;j++)caixa(grafite,x,.246+j*.047,6.492,.436,.021,.051);
   caixa(prata,x+.244,1.098,6.456,.054,.256,.085);
   caixa(loica,x,1.844,6.49,.296,.094,.049);
  }
  for(let j=0;j<3;j++){
   const y=3.48+j*.235;
   tubo(j===1?bronze:cinza,s*7.115,y,.29,.092,13.91,'z');
   for(let q=-3;q<=3;q++)tubo(inox,s*7.115,y,.28+2.06*q,.114,.047,'z');
  }
 }
 for(let k=0;k<4;k++){
  const z=-4.61+k*2.862;
  caixa(grafite,7,1.394,z,.72,2.738,2.642);
  for(let j=0;j<4;j++){
   const y=.157+j*.676;
   caixa(inox,6.648,y,z,.667,.073,2.433);
   for(let b=0;b<4;b++){
    const a=z-.873+b*.567,alt=.239+.197*r();
    caixa([coral,cinza,verde,amarelo][(j+k+b)%4],6.655,y+alt*.5+.044,a,.474,alt,.501);
    caixa(preto,6.404,y+.227,a,.042,.066,.184);
    caixa(loica,6.409,y+.096,a,.035,.064,.104);
   }
  }
 }
 // Registros de água, cestos e aparelhos de circulação.
 for(let k=0;k<3;k++){
  const z=.428+k*2.33;
  caixa(noiteAzul,-7.063,1.28,z,.658,2.42,1.908);
  caixa(cinza,-6.705,1.27,z,.124,2.24,1.822);
  for(let j=0;j<9;j++)caixa(grafite,-6.619,.49+j*.055,z,.063,.032,1.3);
  for(let j=0;j<6;j++)tubo(j%3===0?led:faisca,-6.58,1.957,z-.62+j*.246,.037,.064,'x');
  tubo(turquesa,-6.409,1.189,z-.674,.104,2.366);
  tubo(bronze,-6.296,1.314,z-.676,.093,.244,'x');
  arco(coral,-6.111,1.314,z-.676,.153,.024,PI/2);
  caixa(coral,-6.11,1.314,z-.676,.036,.296,.028);
 }
 const ventilador=group(raiz,5.948,3.041,-6.955);
 caixa(preto,5.948,3.041,-7.26,1.68,1.666,.471);
 tubo(grafite,5.948,3.041,-7.017,.735,.086,'z');
 arco(inox,5.948,3.041,-6.913,.738,.044);
 for(let i=0;i<6;i++){
  const a=tau*i/6;
  box(ventilador,cinza,.393*cos(a),.393*sin(a),0,.541,.188,.053,.3,0,a+.224);
 }
 tubo(prata,0,0,.071,.144,.116,'z',ventilador);
 for(let k=1;k<=6;k++)arco(grafite,5.948,3.041,-6.827,k*.114,.01);
 for(let j=0;j<4;j++)caixa(grafite,5.948,3.041,-6.829,.025,1.44,.032,0,0,j*PI/4);
 for(let k=0;k<4;k++){
  const x=5.56+.36*k;
  tubo(k%2?turquesa:coral,x,.711,-6.61,.166,1.37);
  tubo(inox,x,1.441,-6.61,.072,.152);
  tubo(bronze,x,1.546,-6.61,.044,.129);
  for(let j=0;j<2;j++)tubo(cinza,x,.341+j*.804,-6.61,.168,.044);
 }
 caixa(amarelo,6.084,.479,-6.401,1.612,.073,.064);
 // Velas no canal e leves nuvens de pó ao sol.
 const barcos=[];
 for(let k=0;k<4;k++){
  const b=group(raiz,-21+k*6.113,-.239,-17-k*1.447);
  if(typeof marinaOrla!=='undefined'&&marinaOrla.veleiro){
   marinaOrla.veleiro(b,2.75,3.14,.673,k+2);barcos.push(b);continue
  }
  const vela=flat(k%2?0xffc790:0xf4e6b7,{side:T.DoubleSide});
  box(b,flat(0x47586a),0,.12,0,2.75,.227,.673);
  tubo(preto,0,1.52,0,.029,3.25,'y',b);
  const geom=new T.BufferGeometry();
  geom.setAttribute('position',new T.Float32BufferAttribute([-.07,.36,0,-1.07,.39,0,-.07,3.09,0,.063,.384,0,.063,2.72,0,1.09,.4,0],3));
  geom.computeVertexNormals();mesh(geom,vela,0,0,0,b,false);barcos.push(b);
 }
 const poeira=new T.BufferGeometry(),p=[];
 for(let j=0;j<446;j++)p.push(-6.48+5.77*r(),.316+3.76*r(),-6.944+5.51*r());
 poeira.setAttribute('position',new T.Float32BufferAttribute(p,3));
 const pontos=new T.Points(poeira,new T.PointsMaterial({color:0xffda9c,size:.028,map:gaussian,
  transparent:true,depthWrite:false,opacity:.682,blending:T.AdditiveBlending}));
 pontos.name='Poeira na luz';raiz.add(pontos);
 for(let j=0;j<3;j++){
  const x=-5.65+j*1.62;
  glow(raiz,x,2.789,-7.375,0xff9343,3.94,4.173,.119-j*.027);
 }
 for(const s of [-1,1])for(let k=0;k<4;k++){
  const x=s*3.194,z=-5.4+k*3.5;
  caixa(grafite,x,5.086,z,2.189,.195,.463);
  for(const q of [-1,1])caixa(led,x,4.968,z+q*.11,1.994,.054,.064);
 }
 soldar(fixo);soldar(ventilador);
 const reduz=typeof matchMedia==='function'&&matchMedia('(prefers-reduced-motion: reduce)').matches;
 function animar(t){
  const u=reduz?0:t;
  ventilador.rotation.z=u*1.912;
  pontos.position.set(.083*sin(u*.427),.167*sin(.344*u),.247*cos(.23*u));
  for(let j=0;j<barcos.length;j++){
   const b=barcos[j];b.position.x=-21+j*6.113+1.26*sin(.079*u+j);b.position.y=-.239+.058*sin(u*1.23+j);b.rotation.z=.035*sin(u*.917+j);
  }
 }
 animar(0);
 return {animar};
}
