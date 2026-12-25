'use strict';
// Reflexos locais para a malha ortogonal de Costa Clara. Uma fachada por torre,
// projetada na face da quadra, em vez de renderizar seis câmeras a cada quadro.
const arteRua51=new T.TextureLoader().load(tinta51);
arteRua51.colorSpace=T.SRGBColorSpace;
arteRua51.anisotropy=Math.min(4,renderer.capabilities.getMaxAnisotropy());
const vernizOrla={value:0};
const pinturaOrla=(()=>{
 const vento={value:0};
 function amostras(){
  let estado=74011;
  return ()=>{estado=Math.imul(estado,16807)>>>0;return estado/4294967296};
 }
 // Atlas de dados. R guarda a resposta à luz do dia, G as fontes luminosas,
 // B distingue os tons quentes dos frios. O alfa recorta as silhuetas.
 function cidade(){
  const rnd=amostras(),cv=document.createElement('canvas');
  cv.width=1280;cv.height=1920;
  const c=cv.getContext('2d');
  function bloco(x,y,w,h,r,g=0,b=0){
   c.fillStyle='rgb('+r+','+g+','+b+')';c.fillRect(x,y,w,h)
  }
  function palmeira(x,y,h){
   const k=rnd()*2-1;
   c.strokeStyle='#0d0000';c.lineWidth=1.15;
   c.beginPath();c.moveTo(x,y);c.quadraticCurveTo(x+k,y-h*.48,x+2*k,y-h);c.stroke();
   for(let i=-6;i<=6;i++){
    c.lineWidth=.85+rnd()*.6;
    c.beginPath();c.moveTo(x+2*k,y-h);
    c.quadraticCurveTo(x+2*k+i*1.55,y-h-10+rnd()*8,x+2*k+i*2.52,y-h+rnd()*13-5);c.stroke();
   }
  }
  function poste(x,y){
   bloco(x,y-19,.87,19,24);bloco(x-4,y-19,4.6,.7,80);
   bloco(x-4.25,y-19,2.8,1.2,240,255,57);
  }
  function iniciar(i){
   c.save();c.translate((i%10)*128,Math.floor(i/10)*192);
   c.beginPath();c.rect(0,0,128,192);c.clip();
  }
  for(const {x,z,w,d,h} of tetosOrla){
   if(x<=-400||x>=0||Math.abs(z)>=300||Math.abs((x+400)%100-50)!==17)continue;
   const quadra=6*Math.floor((x+400)/100)+Math.floor((z+300)/100);
   const lado=2*Number((x+400)%100>50)+Number((z+300)%100>50);
   iniciar(4*quadra+lado);
   const altura=Math.min(166,Math.round((h-4.5)*2)),y=184-altura;
   const largura=Math.round((w+d-3.77)*3.45),a=64-largura*.5;
   const calor=Math.floor(255*rnd()),faixa=50+Math.floor(98*rnd());
   bloco(40,y-4,48,5,100);bloco(64,y-11,1,9,88);
   bloco(63.7,y-11,1.8,1.7,175,128);
   bloco(a,y,largura,altura,faixa,0,calor);
   const comercial=rnd()>.43;
   const n=comercial?12:9;
   for(let andar=0;andar<=altura-16;andar+=6.56){
    const t=y+andar;
    const l=largura/n;
    bloco(a,t,largura,1.2,191,0,165);
    for(let j=0;j<n;j++){
     const p=a+l*j,acesa=rnd()>.72,cor=rnd()>.74?241:18;
     bloco(p+.52,t+1,l-.97,comercial?5.1:4.34,16+Math.floor(rnd()*24),acesa?Math.floor(58+161*rnd()):0,acesa?cor:207);
     bloco(p+.52,t+1.25,l-.95,.7,83,acesa?239:0,cor);
     bloco(p+l*.53,t+1,.45,4.95,37,0,74);
    }
   }
   bloco(a,175,largura,9,30,2,173);
   for(let j=0;j<9;j++){
    const p=a+j*largura/9;
    bloco(p,175,1.34,9,124,0,35);bloco(p+2,178,8,5,84,Math.floor(155*rnd()),calor);
   }
   bloco(a-1,174,largura+2,1.52,240,214,21);
   bloco(52,175,24,2.7,200,240,calor);
   if(x===-33&&[167,133,-33].includes(z)){
    const tint=z===133?235:14;
    bloco(19,143,9,31,18,3,6);
    for(let n=0;n<6;n++)bloco(20,144+5*n,6,3.3,183,248,tint);
   }
   c.restore()
  }
  // Bordas dos passeios e a linha livre da praia.
  for(let i=96;i<100;i++){
   iniciar(i);
   for(let j=0;j<2;j++)palmeira(29+64*j,184,22+11*rnd());
   poste(i%2?67:45,184);
   c.restore();
  }
  const mapa=new T.CanvasTexture(cv);
  mapa.flipY=false;
  return mapa;
 }

 // Pequenas ondulações das nuvens e da película de chuva. As gotículas se
 // prendem à superfície em coordenadas locais, inclusive durante a curva.
 function camada(){
  const rnd=amostras(),n=256,dados=new Uint8Array(n*n*4);
  const indice=(x,y)=>4*((x&255)+256*(y&255));
  const nuvens=new Float32Array(n*n);
  let intensidade=117;
  for(let m=8;m<=128;m*=2){
   const campo=Float32Array.from({length:m*m},rnd),passo=n/m;
   const curva=Float32Array.from({length:passo},(_,i)=>{const v=i/passo;return v*v*(3-2*v)});
   for(let y=0;y<n;y++)for(let i=0;i<m;i++){
    const j=Math.floor(y/passo),k=(j+1)%m,q=(i+1)%m,v=curva[y%passo];
    const a=mix(campo[j*m+i],campo[k*m+i],v),b=mix(campo[j*m+q],campo[k*m+q],v);
    const inicio=y*n+i*passo;
    for(let l=0;l<passo;l++)nuvens[inicio+l]+=intensidade*mix(a,b,curva[l]);
   }
   intensidade*=.58;
  }
  for(let j=0;j<dados.length;j+=4){
   dados[j]=dados[j+1]=128;dados[j+2]=Math.floor(255*rnd());
   dados[j+3]=Math.min(255,nuvens[j/4]);
  }
  for(let j=0;j<830;j++){
   const x=256*rnd(),y=256*rnd(),r=.9+2.9*Math.pow(rnd(),3);
   for(let a=Math.floor(x-r);a<=x+r;a++)for(let b=Math.floor(y-r);b<=y+r;b++){
    const u=(a-x)/r,v=(b-y)/r;
    if(u*u+v*v>=1)continue;
    const i=indice(a,b);dados[i]=128+u*126;dados[i+1]=128+v*126;
   }
  }
  const t=new T.DataTexture(dados,n,n);
  t.wrapS=t.wrapT=T.RepeatWrapping;t.magFilter=T.LinearFilter;
  t.generateMipmaps=true;t.minFilter=T.LinearMipmapLinearFilter;t.needsUpdate=true;return t;
 }

 const atlas={value:cidade()},filme={value:camada()};
 const declaracoes=`
  varying vec2 vernizUV;
  uniform sampler2D fachadasGT, vernizGT;
  uniform float noiteGT, chuvaGT, ventoGT;
  uniform vec3 solGT, tipoGT;

  vec4 amostraGT(float idx,vec2 uv){
   vec2 o=vec2(mod(idx,10.),floor(idx*.1));
   vec2 q=vec2(.5+uv.x*.0265,(184.-uv.y*2.)/192.);
   return texture2D(fachadasGT,(o+clamp(q,vec2(.023),vec2(.977)))*.1,.09);
  }
  // Interseção com a altura das luminárias das avenidas. O realce desliza
  // sobre o capô quando o carro de fato passa pelo poste.
  float postesGT(vec3 p,vec3 r){
   float t=(7.3-p.y)/max(r.y,.08);
   vec2 q=p.xz+t*r.xz;
   vec2 a=abs(mod(q+vec2(59.04,0.),100.)-50.)-vec2(0.,26.);
   vec2 b=vec2(q.x-8.67,abs(mod(q.y,100.)-50.)-18.);
   float d=min(dot(a,a),dot(b,b));
   float brilho=exp(-d*2.6)+.068*exp(-d*.079);
   return brilho*step(-411.,q.x)*step(q.x,11.)*step(abs(q.y),300.)*(1.-smoothstep(18.,47.,t));
  }
  vec3 ambienteGT(vec3 p,vec3 r){
   float h=max(.0,r.y);
   float oeste=clamp(.5-.5*r.x,0.,1.);
   vec2 nuvem=r.xz/max(.12,h+.13)*vec2(.26,.51);
   float ruido=texture2D(vernizGT,nuvem+vec2(ventoGT,.0)).a;
   float nuvens=smoothstep(.487,.741,ruido)*smoothstep(.002,.20,h);
   vec3 horizonte=mix(vec3(1.26,.612,.287),vec3(.207,.40,.76),smoothstep(.0,.46,h));
   horizonte=mix(horizonte,vec3(.032,.126,.347),smoothstep(.41,1.,h));
   horizonte=mix(horizonte,vec3(1.04,.827,.774),nuvens*.87);
   horizonte+=vec3(.42,.26,.14)*exp(-abs(h-.079)*21.);
   horizonte=mix(horizonte,mix(vec3(.53,.67,.78),vec3(.091,.135,.24),ruido),chuvaGT);
   vec3 ceu=mix(horizonte,vec3(.014,.029,.076)+vec3(.14,.047,.194)*exp(-h*6.)+.055*nuvens,noiteGT);
   float solar=max(0.,dot(r,solGT));
   ceu+=vec3(1.,.692,.335)*(1.-noiteGT)*(1.-.94*chuvaGT)
          *(.46*pow(solar,14.)+2.75*pow(solar,240.)+16.*pow(solar,3100.));
   vec3 pista=mix(vec3(.136,.101,.112),vec3(.021,.018,.043),noiteGT);
   pista*=mix(.95,.124,smoothstep(.016,.56,-r.y));
   pista+=ceu*(.34*chuvaGT);
   vec2 rua=p.xz+p.y*r.xz/max(.014,-r.y);
   vec2 faixa=abs(mod(rua+50.,100.)-50.);
   float linha=min(faixa.x,faixa.y);
   pista+=vec3(.73,.415,.111)*(1.-smoothstep(.08,.22,abs(linha-.135)))
          *smoothstep(.028,.23,-r.y)*(1.-smoothstep(.26,.82,-r.y));
   vec3 fundo=mix(pista,ceu,smoothstep(-.016,.007,r.y));

   // Interseção do raio refletido com as duas fachadas candidatas.
   vec2 sinal=step(vec2(0.),r.xz)*2.-1.;
   vec2 dist=mod(17.-p.xz*sinal,100.)/max(abs(r.xz),vec2(.0001));
   vec3 px=p+dist.x*r,pz=p+dist.y*r;
   float praia=step(.0,px.x)*step(px.x,25.);
   float xval=step(-399.,px.x)*step(px.x,25.)*step(abs(px.z),299.)*
              max(praia,step(abs(mod(px.z,100.)-50.),33.3));
   float zval=step(-399.,pz.x)*step(pz.x,-1.)*step(abs(pz.z),299.)*
              step(abs(mod(pz.x,100.)-50.),33.3);
   float eixo=step(dist.x+5000.*(1.-xval),dist.y+5000.*(1.-zval));
   vec3 ponto=mix(pz,px,eixo);
   vec2 plano=ponto.xz+vec2(400.,300.);
   vec2 quadra=floor(plano*.01);
   vec2 local=plano-quadra*100.;
   vec2 lado=step(vec2(50.),local);
   float n=dot(quadra,vec2(24.,4.))+dot(lado,vec2(2.,1.));
   float lateral=mix(local.x,local.y,eixo);
   float centro=lateral<50.?33.:67.;
   vec4 parede=amostraGT(clamp(n,0.,95.),vec2(lateral-centro,ponto.y));
   parede.a*=1.-eixo*praia;
   vec4 folhas=amostraGT(96.+mod(floor(mix(ponto.x,ponto.z,eixo)/32.),4.),vec2(mod(mix(ponto.x,ponto.z,eixo),32.)-16.,ponto.y));
   vec4 f=mix(parede,folhas,folhas.a);
   float vis=max(xval,zval)*smoothstep(-.27,.22,ponto.y)*(1.-smoothstep(42.,118.,mix(dist.y,dist.x,eixo)));
   vec3 cor=mix(vec3(1.,.667,.445),vec3(.345,.644,1.),f.b);
   vec3 paredeGT=f.r*cor*(1.-.89*noiteGT)*(.68+.32*oeste-.18*chuvaGT);
   vec3 lampada=mix(vec3(1.,.371,.102),vec3(.095,.617,1.),smoothstep(.21,.87,f.b));
   paredeGT+=lampada*f.g*f.g*(.55+3.23*noiteGT+.64*chuvaGT);
   vec3 reflexao=mix(fundo,paredeGT,clamp(vis*max(parede.a,folhas.a),0.,1.));
   return reflexao+vec3(1.,.67,.34)*postesGT(p,r)*(.23+2.91*noiteGT+.72*chuvaGT);
  }
 `;
 const reflexos=`
  vec3 vistaGT=normalize(vViewPosition);
  float incidencia=clamp(abs(dot(vistaGT,normal)),0.,1.);
  vec3 raio=inverseTransformDirection(reflect(-vistaGT,normal),viewMatrix);
  vec3 pontoGT=cameraPosition-(vec4(vViewPosition,0.)*viewMatrix).xyz;
  vec3 verniz=texture2D(vernizGT,vernizUV).rgb;
  vec2 relevo=(verniz.rg-vec2(.502))*chuvaGT;
  float gotas=length(relevo);
  vec3 rGT=normalize(raio+vec3(relevo.x,relevo.y,.33*relevo.x)*.35);
  vec3 reflexo=ambienteGT(pontoGT,rGT);
  float rasante=pow(1.-incidencia,3.4);
  float brilho=tipoGT.x+tipoGT.y*rasante+chuvaGT*.048;
  vec3 tintaGT=reflectedLight.indirectDiffuse+reflectedLight.directDiffuse;
  vec3 flocos=diffuseColor.rgb*(.034+.038*noiteGT+.059*rasante);
  float sombraGT=(.32+.68*smoothstep(.07,.66,pontoGT.y))*
                (.60+.46*smoothstep(-.39,.35,raio.y));
  float metalico=(verniz.b-.5)*.062*(1.-tipoGT.z);
  vec3 corGT=(tintaGT+flocos)*sombraGT*(1.+metalico);
  vec3 focoGT=reflectedLight.directSpecular+reflectedLight.indirectSpecular;
  corGT+=focoGT*(.48+.31*chuvaGT);
  outgoingLight=mix(corGT,reflexo,clamp(brilho,.0,.95));
  outgoingLight+=reflexo*diffuseColor.rgb*(.202+.052*chuvaGT)*(1.-tipoGT.z);
  outgoingLight*=1.-.58*gotas;
  outgoingLight+=vec3(.49,.66,.84)*max(0.,relevo.y-.14)*(.37+.36*noiteGT);
 `;
 // No Cobre naval, as reflexões nas curvas da lataria puxam para o tom do
 // metal. A faixa de esmalte azul mantém reflexos mais frios.
 const reflexoEspecial=`
  if(vernizOrla>11.5){
   outgoingLight+=(reflexo*(.088+.16*rasante)+focoGT*.33)*vec3(.77,1.,.96);
   outgoingLight+=diffuseColor.rgb*(.085+.38*noiteGT);
  }else if(vernizOrla>10.5){
   outgoingLight+=(reflexo*(.115+.12*rasante)+focoGT*.36)*vec3(.62,.74,1.);
   outgoingLight+=diffuseColor.rgb*(.11+.36*noiteGT);
  }else if(vernizOrla>9.5){
   outgoingLight+=(reflexo*(.07+.19*rasante)+focoGT*.25)*vec3(1.,.54,.82);
   outgoingLight+=diffuseColor.rgb*(.073+.35*noiteGT);
  }else if(vernizOrla>8.5){
   outgoingLight+=(reflexo*(.065+.21*rasante)+focoGT*.32)*vec3(.33,.97,1.);
   outgoingLight+=diffuseColor.rgb*(.063+.27*noiteGT);
  }else if(vernizOrla>7.5){
   float dourado=smoothstep(.26,.38,diffuseColor.g);
   outgoingLight+=dourado*vec3(1.,.73,.23)*(.099+.22*noiteGT+.15*rasante);
   outgoingLight+=reflexo*vec3(1.,.68,.21)*(.035+.25*dourado);
  }else if(vernizOrla>6.5){
   float metal= smoothstep(.1,.35,diffuseColor.r);
   vec3 reflexoNaval=mix(vec3(.37,.76,.95),vec3(1.,.58,.34),metal);
   outgoingLight+=(reflexo*(.07+.16*rasante)+focoGT*.33)*reflexoNaval;
  }
 `;
 // Fração especular de frente, reforço de Fresnel, supressão dos flocos.
 const tinta=new T.Vector3(.152,.66,0),cristal=new T.Vector3(.273,.655,1);
 const fibra=new T.Vector3(.072,.46,.54),rua=new T.Vector3(.11,.56,.09);
 function aplicar(m,tipo,premiado=m===corCarro){
  const anterior=m.onBeforeCompile;
  m.customProgramCacheKey=()=>'orla-pintura-2-'+m.name+'-'+premiado;
  m.onBeforeCompile=s=>{
  if(premiado){
   s.uniforms.vernizOrla=vernizOrla;
   s.uniforms.atlas51={value:arteRua51};
   s.vertexShader='varying vec3 orlaPos;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\norlaPos=position;');
   s.fragmentShader='varying vec3 orlaPos;\nuniform float vernizOrla;\nuniform sampler2D atlas51;\n'+s.fragmentShader.replace('#include <color_fragment>',
   '#include <color_fragment>\n'+
   `if(vernizOrla>17.5){
     float obra=vernizOrla-18.;
     vec2 origem=vec2(mod(obra,2.),1.-floor(obra*.5));
     vec2 tampa=vec2(orlaPos.x*.54+.5,(orlaPos.z+2.32)/1.25);
     if(orlaPos.z>-.7)tampa.y=(orlaPos.z+.39)/1.23;
     if(orlaPos.z>1.3)tampa.y=(orlaPos.z-1.32)/1.06;
     vec2 porta=vec2(.5-sign(orlaPos.x)*orlaPos.z*.32,(orlaPos.y-.17)*1.32);
     float lado=smoothstep(.69,.9,abs(orlaPos.x))*(1.-smoothstep(.89,1.2,orlaPos.y));
     vec3 cap=texture2D(atlas51,.5*(origem+clamp(tampa,.01,.99))).rgb;
     vec3 lat=texture2D(atlas51,.5*(origem+clamp(porta,.01,.99))).rgb;
     // Moldura pintada e filete no para-choque, sem esticar os pixels das bordas.
     float painel=1.-smoothstep(1.28,1.68,abs(orlaPos.z));
     vec3 base=mix(vec3(.006,.017,.028),diffuseColor.rgb,smoothstep(.19,.72,orlaPos.y));
     vec3 tinta=mix(cap,mix(base,lat,painel),lado);
     float saia=(1.-smoothstep(.54,.78,orlaPos.y))*smoothstep(1.2,1.82,abs(orlaPos.z));
     float grade=smoothstep(2.12,2.29,abs(orlaPos.z))*(1.-smoothstep(.73,.85,orlaPos.y));
     tinta=mix(tinta,base,max(saia,grade));
     tinta=mix(tinta,vec3(1.,.8,.42),saia*(1.-smoothstep(.012,.023,abs(orlaPos.y-.41))));
     float borda=abs(abs(orlaPos.x)-.77);
     float fita=(1.-smoothstep(.009,.022,borda))*smoothstep(.76,.89,orlaPos.y);
     diffuseColor.rgb=mix(tinta*1.16,vec3(.98,.84,.53),fita);
    }else if(vernizOrla>16.5){
     float rumo=abs(orlaPos.x)+.105*sin(2.35*orlaPos.z+1.1*orlaPos.y);
     float onda=abs(fract(2.4*rumo-.62*orlaPos.z)-.5);
     float friso=1.-smoothstep(.014,.025,abs(rumo-.48));
     float sol=1.-smoothstep(.105,.12,abs(rumo-.69));
     vec3 fundo=mix(vec3(.004,.018,.071),vec3(.003,.70,.70),smoothstep(.08,.425,rumo));
     vec3 agua=mix(fundo,vec3(.89,.98,1.),.68*(1.-smoothstep(.02,.05,onda))*smoothstep(.21,.3,rumo));
     diffuseColor.rgb=mix(mix(agua,vec3(1.,.87,.48),friso),vec3(1.,.255,.016),sol);
    }else if(vernizOrla>15.5){
     float asa=abs(orlaPos.x)+.085*orlaPos.z;
     float angulo=orlaPos.z-.72*abs(orlaPos.x);
     float recorte=step(.40,asa)*step(asa,.77)*smoothstep(.04,.09,fract(angulo*2.1));
     float filete=1.-smoothstep(.008,.021,abs(asa-.35));
     vec3 esmalte=mix(vec3(.82,.87,.95),vec3(.012,.037,.065),smoothstep(.28,.30,asa));
     vec3 faixa=mix(vec3(.99,.155,.015),vec3(.001,.82,.85),step(.15,angulo));
     diffuseColor.rgb=mix(esmalte,faixa,max(filete,recorte));
    }else if(vernizOrla>14.5){
     float ond=abs(orlaPos.x)+.073*cos(3.1*orlaPos.z);
     float xadrez=abs(fract(4.*ond+1.84*orlaPos.z)-.5)+abs(fract(4.*ond-1.84*orlaPos.z)-.5);
     float listra=1.-smoothstep(.13,.15,abs(ond-.54));
     float ouro=1.-smoothstep(.01,.023,abs(abs(ond-.54)-.18));
     vec3 fogo=mix(vec3(.55,.002,.093),vec3(1.,.135,.016),smoothstep(0.,.84,ond));
     vec3 noite=mix(vec3(.012,.007,.058),vec3(.011,.76,.65),smoothstep(.55,.63,xadrez));
     diffuseColor.rgb=mix(mix(fogo,noite,listra),vec3(1.,.57,.048),ouro);
    }else if(vernizOrla>13.5){
     float curva=1.-clamp(abs(dot(normalize(vNormal),normalize(vViewPosition))),0.,1.);
     float risca=abs(abs(orlaPos.x)-.48);
     float fita=1.-smoothstep(.128,.14,risca);
     float filete=1.-smoothstep(.009,.019,abs(risca-.174));
     float quadrado=mod(floor(orlaPos.z*8.)+floor((abs(orlaPos.x)-.48)*8.),2.);
     vec3 ouro=mix(vec3(1.,.409,.004),vec3(1.,.823,.124),smoothstep(.09,.8,curva));
     vec3 preto=vec3(.006,.01,.021);
     diffuseColor.rgb=mix(mix(ouro,mix(preto,vec3(.96,.94,.85),quadrado),fita),preto,filete);
    }else if(vernizOrla>12.5){
     float k=abs(orlaPos.x+.14*sin(orlaPos.z*1.8+orlaPos.y*3.));
     float luz39=1.-clamp(abs(dot(normalize(vNormal),normalize(vViewPosition))),0.,1.);
     vec3 faixa39=mix(vec3(.76,.013,.074),vec3(1.,.22,.26),luz39);
     faixa39=mix(faixa39,vec3(1.,.74,.46),1.-smoothstep(.028,.038,abs(k-.54)));
     faixa39=mix(faixa39,vec3(.07,.003,.026),1.-smoothstep(.058,.071,abs(k-.395)));
     diffuseColor.rgb=mix(faixa39,vec3(1.,.42,.11),1.-smoothstep(.008,.017,abs(k-.285)));
    }else if(vernizOrla>11.5){
     float ang=1.-clamp(abs(dot(normalize(vNormal),normalize(vViewPosition))),0.,1.);
     vec3 verde=mix(vec3(.005,.38,.39),vec3(.019,.94,.66),ang);
     float linha=abs(orlaPos.x)+.23*orlaPos.z+.086*sin(orlaPos.z*3.3);
     float d=abs(linha-.55);
     vec3 fundo=mix(vec3(.008,.028,.052),verde,smoothstep(.03,.18,linha));
     fundo=mix(fundo,vec3(.006,.035,.053),1.-smoothstep(.11,.125,d));
     fundo=mix(fundo,vec3(.84,.24,.042),1.-smoothstep(.048,.062,d));
     diffuseColor.rgb=mix(fundo,vec3(1.,.78,.48),1.-smoothstep(.009,.018,abs(d-.085)));
    }else if(vernizOrla>10.5){
     vec2 uv=vec2(abs(orlaPos.x),orlaPos.z+.08);
     float fita=uv.x+.115*sin(uv.y*3.2)+uv.y*.04;
     float curva=1.-clamp(abs(dot(normalize(vNormal),normalize(vViewPosition))),0.,1.);
     vec3 azul=mix(vec3(.005,.029,.39),vec3(.009,.40,.95),curva);
     float dente=abs(fract(uv.y*3.4)-.5);
     float faixa=smoothstep(.49,.51,fita-.14*dente);
     vec3 base=mix(azul,vec3(.003,.011,.061),faixa);
     float ouro=abs(fita-.12*dente-.52);
     base=mix(base,vec3(1.,.51,.029),1.-smoothstep(.042,.052,ouro));
     float renda=abs(fita-.155*dente-.66);
     diffuseColor.rgb=mix(base,vec3(1.,.88,.47),1.-smoothstep(.012,.022,renda));
    }else if(vernizOrla>9.5){
     float ca=1.-clamp(abs(dot(normalize(vNormal),normalize(vViewPosition))),0.,1.);
     float porDoSol=orlaPos.z*.48-abs(orlaPos.x)*1.65;
     float linha=1.-smoothstep(.055,.069,abs(abs(porDoSol+.7)-.14));
     vec3 coral=mix(vec3(.88,.099,.056),vec3(1.,.483,.025),smoothstep(-.64,.53,porDoSol));
     vec3 violeta=mix(vec3(.066,.009,.19),vec3(.89,.021,.217),.4*ca+.58*smoothstep(-2.76,-.72,porDoSol));
     diffuseColor.rgb=mix(mix(violeta,coral,smoothstep(-.76,-.64,porDoSol)),vec3(1.,.88,.54),linha);
    }else if(vernizOrla>8.5){
     float curva=1.-clamp(abs(dot(normalize(vNormal),normalize(vViewPosition))),0.,1.);
     float onda=abs(orlaPos.x)-.43+.128*sin(orlaPos.z*3.55)+.03*sin(orlaPos.z*7.);
     float crista=1.-smoothstep(.016,.027,abs(onda+.088));
     float linha=1.-smoothstep(.015,.023,abs(onda-.17));
     vec3 oceano=mix(vec3(.001,.012,.085),vec3(.005,.23,.39),curva);
     vec3 lagoa=mix(vec3(.002,.33,.39),vec3(.014,.96,.81),curva);
     vec3 mar=mix(oceano,lagoa,smoothstep(-.065,-.048,onda));
     diffuseColor.rgb=mix(mar,vec3(1.,.66,.135),max(crista,linha));
    }else if(vernizOrla>7.5){
     float curva=1.-clamp(abs(dot(normalize(vNormal),normalize(vViewPosition))),0.,1.);
     float lateral=abs(orlaPos.x);
     float vBrasa=abs(fract(2.03*(orlaPos.z-.77*lateral))-.5);
     float divisa=(1.-smoothstep(.103,.135,vBrasa))*(1.-smoothstep(.58,.61,lateral));
     float faixa=1.-smoothstep(.014,.025,abs(lateral-.643));
     vec3 fogo=mix(vec3(.568,.004,.012),vec3(1.,.114,.014),smoothstep(.09,.86,curva));
     vec3 ouro=mix(vec3(1.,.46,.009),vec3(1.,.88,.241),max(curva,faixa));
     diffuseColor.rgb=mix(fogo,ouro,max(divisa,faixa));
    }else if(vernizOrla>6.5){
     float curva=1.-clamp(abs(dot(normalize(vNormal),normalize(vViewPosition))),0.,1.);
     float borda=abs(orlaPos.x)-.39-.055*orlaPos.z-.046*sin(2.1*orlaPos.z);
     float listra=1.-smoothstep(.092,.105,abs(borda));
     float filete=1.-smoothstep(.011,.022,abs(abs(borda)-.144));
     vec3 cobre=mix(vec3(.59,.119,.035),vec3(1.,.545,.244),smoothstep(.07,.88,curva));
     vec3 esmalte=mix(vec3(.005,.042,.068),vec3(.016,.275,.32),curva);
     diffuseColor.rgb=mix(mix(cobre,esmalte,listra),vec3(1.,.817,.55),filete);
    }else if(vernizOrla>.5){`+
   'float b=clamp(1.-abs(dot(normalize(vNormal),normalize(vViewPosition))),0.,1.);'+
   'float w=abs(orlaPos.x)+.095*sin(orlaPos.z*3.1+1.6);'+
   'float faixa=1.-smoothstep(.014,.026,abs(w-.466));'+
   'float fita=1.-smoothstep(.027,.036,abs(w-.37));'+
   'vec3 a=vernizOrla<1.5?vec3(.90,.012,.132):vec3(.22,.058,.025);'+
   'vec3 topo=vernizOrla<1.5?vec3(.188,.008,.64):vec3(.96,.39,.072);'+
   'vec3 filete=vernizOrla<1.5?vec3(1.,.63,.19):vec3(1.,.789,.412);'+
   'if(vernizOrla>2.5){'+
   'float crista=abs(orlaPos.x)-.062*cos(3.5*orlaPos.z);'+
   'float corte=.5+.5*cos(19.*orlaPos.z+crista*12.);'+
   'faixa=1.-smoothstep(.036,.048,abs(crista-.534));fita=(1.-smoothstep(.025,.038,abs(crista-.678)))*smoothstep(.16,.26,corte);'+
   'a=mix(vec3(.004,.055,.49),vec3(.004,.48,.93),smoothstep(.25,.50,crista));'+
   'topo=vec3(.03,.97,.87);filete=mix(vec3(1.,.35,.014),vec3(1.,.88,.29),smoothstep(.49,.57,crista));}'+
   'if(vernizOrla>3.5){'+
   'float lado=abs(orlaPos.x+.16);float d=lado+.057*cos(orlaPos.z*4.);'+
   'faixa=1.-smoothstep(.012,.021,abs(d-.202));fita=(1.-smoothstep(.012,.024,abs(d-.316)))*smoothstep(-.4,.25,sin(orlaPos.z*18.+lado*14.));'+
   'a=mix(vec3(.005,.024,.042),vec3(.95,.042,.002),smoothstep(.172,.19,d));'+
   'topo=vec3(1.,.43,.013);filete=mix(vec3(.06,1.,.83),vec3(1.,.86,.26),smoothstep(.22,.29,d));}'+
   'if(vernizOrla>4.5){'+
   'float nivel=orlaPos.x+.097*sin(orlaPos.z*3.7)+.048*cos(orlaPos.z*6.+orlaPos.x*5.);'+
   'float iso=abs(fract(nivel*5.4)-.5);faixa=(1.-smoothstep(.012,.023,abs(nivel-.225)));'+
   'fita=(1.-smoothstep(.02,.06,iso))*.56;'+
   'a=mix(vec3(.006,.037,.089),vec3(.002,.48,.35),smoothstep(.13,.16,abs(nivel)));'+
   'topo=vec3(.16,.98,.87);filete=mix(vec3(.18,1.,.87),vec3(1.,.62,.065),faixa);}'+
   'if(vernizOrla>5.5){'+
   'float raio=abs(orlaPos.x)-.28+.085*orlaPos.z;float linha=abs(fract(raio*9.+orlaPos.z*.29)-.5);'+
   'float passo=abs(raio-.24);faixa=1.-smoothstep(.018,.026,passo);fita=(1.-smoothstep(.08,.16,linha))*.89*smoothstep(.085,.14,raio)*(1.-smoothstep(.17,.23,raio));'+
   'a=mix(vec3(.017,.005,.092),vec3(.50,.008,.86),smoothstep(-.44,.17,raio));topo=mix(vec3(.022,.45,.98),vec3(.99,.009,.196),smoothstep(-.2,.13,raio));'+
   'filete=mix(vec3(.14,1.,.9),vec3(1.,.54,.033),faixa);}'+
   'diffuseColor.rgb=mix(mix(a,topo,smoothstep(.03,.94,b)),filete,max(faixa,fita*.87));}'); 
  }
   Object.assign(s.uniforms,{fachadasGT:atlas,vernizGT:filme,noiteGT:night,chuvaGT:temporalCosta,
     solGT:{value:solar},tipoGT:{value:tipo},ventoGT:vento});
   s.vertexShader='varying vec2 vernizUV;\n'+s.vertexShader.replace('#include <begin_vertex>',
    '#include <begin_vertex>\n vernizUV=(position.xz+position.y*vec2(.64,.85))*1.34;');
   // O estúdio isolado da liga conserva a iluminação própria.
   const original={fragmentShader:'#include <envmap_fragment>'};
   anterior.call(m,original);
   s.fragmentShader=declaracoes+s.fragmentShader.replace('#include <envmap_fragment>',
    '\n#ifdef USE_FOG\n'+reflexos+(premiado?reflexoEspecial:'')+'\n#else\n'+original.fragmentShader+'\n#endif\n');
  };
  m.needsUpdate=true;
 }
 const janela=vidro.clone();
 aplicar(janela,cristal);aplicar(corCarro,tinta);aplicar(acabamento,fibra);
 function janelas(o){if(o.material===vidro)o.material=janela}
 chassi.traverse(janelas);
 for(const m of frota)for(const o of m.children)if(o.material?.userData.lataria)aplicar(o.material,rua);
 for(const {car} of traffic)car.traverse(janelas);
 const conhecidas=new WeakSet();
 function prepararGT(root){
  if(!root||conhecidas.has(root))return;
  conhecidas.add(root);
  const tipos={tinta,cristal,carbono:fibra,claro:tinta};
  const vistoriados=new Set();
  root.traverse(o=>{
   const m=o.material,tipo=tipos[m?.name];
   if(tipo&&!vistoriados.has(m)){aplicar(m,tipo,root===heroi&&m.name==='tinta');vistoriados.add(m)}
  });
 }
 let heroi,rival;
 function atualizar(t){
  vento.value=t*.00075;
  if(!chassi.visible&&(!heroi||!heroi.visible)){
   heroi=carro.children.find(o=>o.visible&&(o.userData.auroraGT||o.userData.dunaRS));
   prepararGT(heroi);
  }
  if(!rival&&race?.rival){
   rival=scene.children.find(o=>o.name==='Aurora GT');
   prepararGT(rival);
  }
 }
 return {atualizar};
})();
