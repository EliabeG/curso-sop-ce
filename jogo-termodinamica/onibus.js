'use strict';
// Linha 085 • Maré de Sol, ônibus urbano de Costa Clara. Origem ao nível do
// asfalto. Eixo longitudinal em Z, cabine na frente (−Z), embarque por +X.
const onibusOrla=(()=>{
 function criar(){
  const {sin,cos,min,max,abs,PI}=Math,TAU=2*PI,V=(...v)=>new T.Vector3(...v);
  const X=V(1,0,0),Y=V(0,1,0),Z=V(0,0,1),lados=[-1,1],eixos=[-1.85,3.12];
  const azul=0x073745,mar=0x076575,claro=0x34c7c0,branco=0xf6edd2,tangerina=0xff681d;
  const borracha=0x131a20,preto=0x081015,cinza=0x3b515b,preta=0x1d2c32,prata=0xc8d3d3;
  const ambar=0xffb630,vermelho=0xfe171d;
  const root=new T.Group();root.name='Linha 085 • Maré de Sol';
  const reflexos=[],lotes=new Map(),formas=new Map(),rodas=[],folhas=[];
  function grupo(p,n,x=0,y=0,z=0){
   const g=new T.Group();g.name=n;g.position.set(x,y,z);p.add(g);return g
  }
  function verniz(k,b,params={}){
   const m=new T.MeshPhongMaterial({vertexColors:true,side:T.DoubleSide,envMap,reflectivity:k,
    combine:T.MixOperation,shininess:b,specular:0x9cafbb,...params});
   m.forceSinglePass=true;
   m.customProgramCacheKey=()=>'mare-de-sol';
   m.onBeforeCompile=s=>{
    const f='(reflectivity+.34*pow(1.-clamp(abs(dot(normal,normalize(vViewPosition))),0.,1.),3.5))';
    s.fragmentShader=s.fragmentShader.replace('#include <envmap_fragment>',T.ShaderChunk.envmap_fragment.replaceAll('reflectivity',f));
   };
   reflexos.push(m);return m
  }
  const casco=verniz(.122,103),vidro=verniz(.325,120,{opacity:.402,transparent:true,depthWrite:false});
  const tecido=new T.MeshLambertMaterial({vertexColors:true,side:T.DoubleSide});
  const liga=new T.MeshPhongMaterial({vertexColors:true,specular:0xc7d7db,shininess:74});
  const fixas=new T.MeshBasicMaterial({vertexColors:true,side:T.DoubleSide});
  const freios=fixas.clone(),farois=fixas.clone(),sala=fixas.clone();
  const parabrisas=grupo(root,'Para-brisa'),motorista=grupo(root,'Condutor'),ocupantes=grupo(root,'Passageiros');
  const assentos=grupo(root,'Salão'),cockpit=grupo(root,'Cabine'),teto=grupo(root,'Climatização');
  const acabamento=grupo(root,'Carroceria'),faixas=grupo(root,'Sinalização');
  const limites=[0];
  function textura(w,h,f){
   const cv=document.createElement('canvas');cv.width=w;cv.height=h;
   f(cv.getContext('2d'),w,h);
   const t=new T.CanvasTexture(cv);t.colorSpace=T.SRGBColorSpace;t.anisotropy=4;return t
  }
  function geometria(k,f){
   if(!formas.has(k))formas.set(k,f());
   return formas.get(k);
  }
  // Um lote por material e conjunto articulado. Preserva UVs das pinturas e
  // a ordem dos passageiros para controlar a ocupação por faixa de índices.
  function adicionar(p,g,c,x,y,z,m=tecido){
   if(!lotes.has(p))lotes.set(p,new Map());
   const l=lotes.get(p);
   if(!l.has(m))l.set(m,[]);
   const o=new T.Object3D();o.position.set(x,y,z);l.get(m).push({g,o,tom:new T.Color(c)});return o
  }
  function fechar(){
   const normal=new T.Matrix3(),v=V();
   for(const [pai,materiais] of lotes)for(const [m,lista] of materiais){
    let nv=0,ni=0;
    for(const {g} of lista){nv+=g.attributes.position.count;ni+=(g.index||g.attributes.position).count}
    const xyz=new Float32Array(nv*3),n=new Float32Array(nv*3),cores=new Float32Array(nv*3);
    const uv=m.map?new Float32Array(nv*2):null,ix=nv>65535?new Uint32Array(ni):new Uint16Array(ni);
    let k=0,j=0;
    for(const {g,o,tom} of lista){
     const a=g.attributes,d=k;o.updateMatrix();normal.getNormalMatrix(o.matrix);
     for(let i=0;i<a.position.count;i++,k++){
      v.fromBufferAttribute(a.position,i).applyMatrix4(o.matrix).toArray(xyz,k*3);
      v.fromBufferAttribute(a.normal,i).applyNormalMatrix(normal).toArray(n,k*3);
      tom.toArray(cores,k*3);
      if(uv){uv[k*2]=a.uv.getX(i);uv[k*2+1]=a.uv.getY(i)}
     }
     if(g.index)for(const u of g.index.array)ix[j++]=u+d;
     else for(let i=d;i<k;i++)ix[j++]=i;
    }
    const g=new T.BufferGeometry();
    for(const [nome,arr] of [['position',xyz],['normal',n],['color',cores]])g.setAttribute(nome,new T.BufferAttribute(arr,3));
    if(uv)g.setAttribute('uv',new T.BufferAttribute(uv,2));
    g.setIndex(new T.BufferAttribute(ix,1));g.computeBoundingSphere();
    const mesh=new T.Mesh(g,m);pai.add(mesh);
    mesh.castShadow=!m.isMeshBasicMaterial&&!m.transparent&&(pai===acabamento||pai===teto||rodas.includes(pai));
    mesh.receiveShadow=!m.isMeshBasicMaterial&&!m.transparent;
   }
   lotes.clear();formas.clear();
  }
  function pele(p,m,c,nu,nv,f,mapa=(u,v)=>[u,v]){
   const xyz=[],uv=[],idx=[],g=new T.BufferGeometry();
   for(let a=0;a<=nu;a++)for(let b=0;b<=nv;b++){
    const u=a/nu,v=b/nv;xyz.push(...f(u,v));uv.push(...mapa(u,v));
    if(a&&b){const i=a*(nv+1)+b,j=i-nv-1;idx.push(j-1,i-1,i,j-1,i,j)}
   }
   g.setAttribute('position',new T.Float32BufferAttribute(xyz,3));
   g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));g.setIndex(idx);g.computeVertexNormals();
   return adicionar(p,g,c,0,0,0,m);
  }
  function caixa(p,c,x,y,z,w,h,d,r=0,m=tecido){
   if(!r){
    const o=adicionar(p,geometria('c',()=>new T.BoxGeometry()),c,x,y,z,m);o.scale.set(w,h,d);return o
   }
   const g=geometria(['ar',w,h,d,r].join(),()=>{
    const t=min(r,w*.45,h*.45,d*.45),g=new T.BoxGeometry(w,h,d,3,3,3);
    const b=V(w/2-t,h/2-t,d/2-t),lim=b.clone().negate(),v=V(),j=V(),a=g.attributes;
    for(let i=0;i<a.position.count;i++){
     v.fromBufferAttribute(a.position,i);
     for(const k of ['x','y','z'])if(abs(v[k])<b[k]+t*.5)v[k]=Math.sign(v[k])*b[k];
     j.copy(v).clamp(lim,b);v.sub(j).normalize();a.normal.setXYZ(i,v.x,v.y,v.z);
     j.addScaledVector(v,t);a.position.setXYZ(i,j.x,j.y,j.z);
    }return g
   });return adicionar(p,g,c,x,y,z,m)
  }
  function tubo(p,c,x,y,z,r,d,eixo=Y,m=tecido,seg=16){
   const o=adicionar(p,geometria('cy'+seg,()=>new T.CylinderGeometry(1,1,1,seg)),c,x,y,z,m);
   o.scale.set(r,d,r);o.quaternion.setFromUnitVectors(Y,eixo);return o
  }
  function haste(p,c,a,b,r,m=tecido,seg=8){
   const ant=V(...a),d=V(...b).sub(ant),t=ant.lerp(V(...b),.5);
   return tubo(p,c,t.x,t.y,t.z,r,d.length(),d.normalize(),m,seg)
  }
  function linha(p,c,pts,r,m=tecido){
   const f=new T.CatmullRomCurve3(pts.map(v=>V(...v)));
   adicionar(p,new T.TubeGeometry(f,pts.length*3,r,6,false),c,0,0,0,m)
  }
  function oval(p,c,x,y,z,w,h,d,m=tecido,n=10){
   const o=adicionar(p,geometria('o'+n,()=>new T.SphereGeometry(1,n,max(4,Math.round(n*.68)))),c,x,y,z,m);
   o.scale.set(w,h,d);return o
  }
  function aro(p,c,x,y,z,r,b,eixo=Z,m=tecido,n=36){
   const g=geometria(['r',r,b,n].join(),()=>new T.TorusGeometry(r,b,7,n));
   const o=adicionar(p,g,c,x,y,z,m);o.quaternion.setFromUnitVectors(Z,eixo);return o
  }
  function adesivo(p,m,x,y,z,w,h,ry=0,rx=0){
   const o=adicionar(p,geometria('face',()=>new T.PlaneGeometry()),0xffffff,x,y,z,m);
   o.scale.set(w,h,1);o.rotation.set(rx,ry,0,'YXZ');return o
  }
  const aceso=map=>new T.MeshBasicMaterial({map,vertexColors:true,side:T.DoubleSide,toneMapped:false});
  const led=aceso(textura(1024,168,(c,w,h)=>{
   c.fillStyle='#050b0f';c.fillRect(0,0,w,h);c.textBaseline='middle';
   c.font='900 120px Arial';c.fillStyle='#ffb82e';c.fillText('085',24,92,226);
   c.fillStyle='#33d7ca';c.fillRect(266,25,6,117);
   c.fillStyle='#ffcd61';c.font='bold 116px Arial';c.fillText('BEIRA-MAR',303,93,702);
   c.fillStyle='rgba(1,14,18,.425)';
   for(let x=0;x<w;x+=6)c.fillRect(x,0,1,w);
   for(let y=0;y<h;y+=6)c.fillRect(0,y,w,1);
  }));
  function pintura(c,w,h,fim){
   c.scale(w/2048,h/224);
   c.fillStyle='#063949';c.fillRect(0,0,2048,224);
   const x=fim?1647:1256;
   c.fillStyle='#ff7a29';c.beginPath();c.arc(x,101,fim?106:96,0,TAU);c.fill();
   c.fillStyle='#ffd066';c.beginPath();c.arc(x,101,fim?72:64,0,TAU);c.fill();
   for(const [j,cor] of ['#efe7cd','#21c6be','#007a87','#ff7625','#042b38'].entries()){
    c.beginPath();c.moveTo(0,224);
    for(let k=0;k<=2048;k+=8){
     const y=128+j*19+24*sin(k*.006+j*.284)+21*cos(k*.009+j*.761)-33*max(0,sin(k*.003-2.49));
     c.lineTo(k,y);
    }
    c.lineTo(2048,224);c.closePath();c.fillStyle=cor;c.fill()
   }
   c.fillStyle='#fff1d6';c.textBaseline='middle';c.font=fim?'italic 900 88px Arial':'italic 900 56px Arial';
   c.fillText(fim?'COSTA CLARA':'ORLA ELÉTRICA',fim?98:781,fim?67:54,fim?1160:399);
  }
  const lateral=verniz(.084,78,{map:textura(2048,224,(...a)=>pintura(...a,false))});
  const traseira=verniz(.093,77,{map:textura(1024,256,(...a)=>pintura(...a,true))});
  const placa=aceso(textura(512,144,(c,w,h)=>{
   c.fillStyle='#f3f7f0';c.fillRect(0,0,w,h);c.fillStyle='#114064';c.fillRect(0,0,w,32);
   c.textAlign='center';c.font='bold 23px Arial';c.fillStyle='white';c.fillText('COSTA CLARA',256,24);
   c.font='bold 105px Arial';c.fillStyle='#132024';c.fillText('ORLA 085',256,128,483)
  }));
  const lerp=(a,b,t)=>a+(b-a)*t;
  const altura=y=>1.227+.009*sin(y*PI/2.94)-.036*max(0,(y-2.29)/.61)**2;
  const arco=z=>min(...eixos.map(e=>abs(z-e)));
  const recorte=z=>{
   const d=arco(z);
   return d<.52?.467+Math.sqrt(.52*.52-d*d):d<.576?lerp(.467,.231,(d-.52)/.056):.231
  };
  const portas=[-4.047,-2.853],ext=4.838;
  const trechos=[[-ext,-2.445],[-2.445,-1.253],[-1.253,2.525],[2.525,3.716],[3.716,ext]];
  for(const s of lados){
   const lado=s===1?[[ -ext,portas[0] ],[portas[1],-2.445],...trechos.slice(1)]:trechos;
   for(const [ini,fim] of lado){
    const roda=eixos.some(z=>ini<z&&z<fim);
    const inferior=(a,b)=>{
     const z=lerp(ini,fim,a),y=lerp(recorte(z),1.181,b);
     return [s*altura(y),y,z]
    };
    pele(acabamento,lateral,0xffffff,roda?64:6,3,inferior,(a,b)=>{
     const [,y,z]=inferior(a,b);return [.5-z*s/(2*ext),(y-.231)/.95]
    });
    const parede=(p,m,c,y0,y1,dx=0)=>pele(p,m,c,2,3,(a,b)=>{
     const z=lerp(ini,fim,a),y=lerp(y0,y1,b);return [s*(altura(y)+dx),y,z]
    });
    parede(acabamento,casco,preto,1.18,1.247);
    parede(acabamento,vidro,0x1d4351,1.244,2.485,-.013);
    parede(acabamento,casco,preto,2.475,2.553);
    parede(acabamento,casco,tangerina,1.163,1.182,.006);
    if(!roda){
     caixa(acabamento,azul,s*1.212,.244,(ini+fim)/2,.052,.078,fim-ini,.012,casco);
     caixa(acabamento,prata,s*1.239,.362,(ini+fim)/2,.009,.018,fim-ini,0,casco);
    }
   }
   // Filete superior e capota abaulada acima das janelas.
   pele(acabamento,casco,branco,6,6,(a,b)=>{
    const y=lerp(2.55,2.806,b);return [s*altura(y),y,lerp(-ext,ext,a)]
   });
   pele(acabamento,casco,tangerina,6,2,(a,b)=>[s*(1.226-.006*b),2.554+.06*b,lerp(-ext,ext,a)]);
   pele(acabamento,casco,branco,6,9,(a,b)=>{
    const ang=b*PI/2;return [s*(1.018+.194*cos(ang)),2.806+.182*sin(ang),lerp(-ext,ext,a)]
   });
   for(const [a,b] of lado){
    caixa(assentos,preta,s*1.108,2.476,(a+b)/2,.166,.212,b-a,.038);
    caixa(assentos,borracha,s*1.121,2.283,(a+b)/2,.074,.051,b-a);
    caixa(assentos,preta,s*1.158,1.158,(a+b)/2,.111,.127,b-a);
    caixa(assentos,azul,s*1.156,.701,(a+b)/2,.063,.773,b-a);
   }
   for(const z of [-ext,-2.79,-1.19,.397,1.98,3.567,ext]){
    const m=z===-ext||z===ext?.13:.097;
    caixa(acabamento,preto,s*1.172,1.883,z,.135,1.344,m,.029,casco);
    caixa(assentos,cinza,s*1.094,1.867,z,.045,1.266,m*.52);
   }
   for(const z of eixos){
    // A quina do arco recebe a moldura e o poço fecha o interior sobre o eixo.
    pele(acabamento,casco,azul,36,2,(a,b)=>{
     const t=PI*(a-.5),r=.494+b*.078;
     return [s*(1.241-.014*b),.466+r*cos(t),z+r*sin(t)]
    });
    for(const f of lados)caixa(acabamento,azul,s*1.227,.344,z+.545*f,.026,.238,.073,.009,casco);
    caixa(assentos,borracha,s*.965,.639,z,.438,.713,1.073,.087);
    caixa(assentos,cinza,s*.961,1.018,z,.437,.064,1.081,.029);
   }
   for(const z of [-4.525,-1.036,1.965,4.296]){
    caixa(acabamento,preto,s*1.232,.494,z,.019,.081,.169,.009);
    caixa(faixas,ambar,s*1.244,.493,z,.011,.039,.108,.004,fixas)
   }
   // Emendas dos paineis, respiros e tomadas de serviço.
   for(const z of [-1.15,.39,1.953,3.773]){
    caixa(acabamento,azul,s*1.238,.77,z,.009,.748,.009);
    caixa(acabamento,prata,s*1.241,1.059,z+.081,.011,.021,.084,.004,casco);
   }
   for(let j=0;j<9;j++)caixa(acabamento,preto,s*1.236,.585+j*.047,4.324,.017,.023,.764);
   caixa(faixas,0xffaa20,s*1.235,2.438,-4.236,.01,.021,.185,0,fixas);
  }
  // Piso baixo contínuo no corredor. O recorte deixa os pneus fora do piso.
  caixa(assentos,borracha,0,.263,0,1.602,.114,9.844);
  for(const s of lados){
   for(const [a,b] of [[-4.909,-2.381],[-1.319,2.59],[3.651,4.91]]){
    caixa(assentos,borracha,s*.978,.263,(a+b)/2,.417,.114,b-a);
   }
   caixa(assentos,ambar,s*.454,.322,.765,.026,.004,7.492);
  }
  caixa(assentos,prata,1.204,.278,-3.45,.088,.084,1.181);
  caixa(assentos,ambar,1.182,.314,-3.45,.13,.012,1.177);
  caixa(teto,branco,0,2.923,0,2.064,.134,9.906,.065,casco);
  caixa(assentos,0xd7d6cc,0,2.661,0,2.202,.272,9.827,.055);
  for(const s of lados){
   caixa(assentos,branco,s*.668,2.517,.141,.077,.018,9.25,0,sala);
   caixa(assentos,preta,s*.805,2.51,.139,.089,.03,9.105);
   for(let j=0;j<47;j++)caixa(assentos,cinza,s*.805,2.492,-4.21+j*.184,.063,.021,.057);
  }
  // Equipamento de climatização e módulos elétricos sob a cobertura aerodinâmica.
  caixa(teto,borracha,0,2.997,.791,1.954,.081,6.771,.04,casco);
  caixa(teto,branco,0,3.087,.791,1.94,.185,6.726,.083,casco);
  for(const s of lados){
   for(let j=0;j<16;j++)caixa(teto,cinza,s*.971,3.094,2.235+j*.102,.007,.047,.059);
   caixa(teto,prata,s*.867,3.182,.627,.027,.01,6.22);
  }
  for(const z of [-1.785,3.291]){
   caixa(teto,cinza,0,3.181,z,1.563,.029,1.202,.014,casco);
   for(const s of lados){
    tubo(teto,borracha,s*.376,3.197,z,.332,.017,Y,tecido,28);
    for(let j=1;j<6;j++)aro(teto,cinza,s*.376,3.208,z,j*.054,.009,Y,tecido,24);
    for(let j=0;j<3;j++)caixa(teto,cinza,s*.376,3.208,z,.634,.019,.018).rotation.y=j*PI/3;
   }
  }
  for(let j=0;j<4;j++)caixa(teto,prata,0,3.183,-.839+j*1.071,1.702,.01,.021);
  // Cabeceiras com ombros arredondados e vitragem de canto contínua.
  for(const s of lados){
   const frente=s<0;
   const profundidade=(x,y)=>5.154-.034*x*x-(frente?.105*max(0,y-1.11):.011*max(0,y-1.8));
   function cabeceira(p,m,c,y0,y1,xmax=.944){
    pele(p,m,c,18,5,(a,b)=>{
     const x=xmax*(2*a-1),y=lerp(y0,y1,b);return [x,y,s*profundidade(x,y)]
    },(u,v)=>[s>0?u:1-u,v]);
   }
   const base=frente?.954:1.123;
   cabeceira(acabamento,casco,azul,.229,.45);
   cabeceira(acabamento,frente?casco:traseira,frente?azul:0xffffff,.448,base);
   cabeceira(acabamento,casco,preto,base,base+.092);
   cabeceira(frente?parabrisas:acabamento,vidro,0x1f4a58,base+.09,2.457);
   cabeceira(acabamento,casco,preto,2.454,2.804);
   cabeceira(acabamento,casco,branco,2.794,2.896);
   for(const f of lados){
    for(const [y0,y1,cor,m] of [[.231,.454,azul,casco],[.449,base,azul,casco],[base,base+.092,preto,casco],
     [base+.092,2.472,0x1c3442,vidro],[2.467,2.803,preto,casco],[2.8,2.886,branco,casco]]){
     pele(frente&&m===vidro?parabrisas:acabamento,m,cor,10,6,(a,b)=>{
      const ang=a*PI/2,y=lerp(y0,y1,b),x=.944+(altura(y)-.944)*cos(ang);
      return [f*x,y,s*lerp(ext,profundidade(.944,y),sin(ang))]
     })
    }
    caixa(acabamento,preto,f*.927,1.761,s*(frente?5.035:5.103),.064,1.492,.088,.028,casco).rotation.x=frente?.095:0;
    for(let j=0;j<2;j++){
     const y=.55+j*.17;
     caixa(acabamento,borracha,f*.817,y,s*5.124,.274,.14,.046,.022);
    }
   }
   caixa(acabamento,azul,0,.295,s*5.111,2.043,.173,.148,.072,casco);
   caixa(acabamento,preto,0,.375,s*5.163,.739,.208,.044,.021);
   adesivo(faixas,placa,0,.372,s*5.189,.561,.153,frente?PI:0);
   const zl=frente?4.997:5.163;
   caixa(acabamento,preto,0,2.622,s*zl,1.944,.387,.045,.02);
   adesivo(faixas,led,0,2.622,s*(zl+.028),1.867,.306,frente?PI:0);
   caixa(acabamento,tangerina,0,2.827,s*(frente?4.968:5.148),1.929,.042,.045,.019,casco);
   caixa(teto,branco,0,2.862,s*4.873,2.303,.231,frente?.215:.464,.101,casco);
   for(const f of lados)caixa(faixas,frente?0xffedce:vermelho,f*.92,2.84,s*(frente?4.999:5.123),.127,.039,.016,.008,fixas);
  }
  // Assinatura luminosa traseira em arco com lentes verticais caneladas.
  for(const s of lados){
   caixa(acabamento,preto,s*.895,.963,5.111,.157,1.093,.079,.039,casco);
   for(let j=0;j<11;j++)caixa(faixas,vermelho,s*.891,.732+j*.062,5.158,.097,.046,.021,.01,freios);
   for(let j=0;j<3;j++)caixa(faixas,j?ambar:0xf5f1cd,s*.892,.515+j*.07,5.158,.096,.043,.02,.009,fixas);
   linha(faixas,vermelho,[[s*.917,1.35,5.156],[s*.894,1.42,5.157],[s*.854,1.409,5.151],[s*.781,1.194,5.169],[s*.52,1.17,5.177]],.018,freios);
   caixa(acabamento,borracha,s*.661,.667,-5.125,.556,.225,.088,.043,casco);
   linha(faixas,0xe5fcff,[[s*.386,.709,-5.183],[s*.641,.726,-5.175],[s*.851,.704,-5.161],[s*.934,.555,-5.159]],.018,farois);
   for(const x of [.548,.694,.821]){
    tubo(acabamento,prata,s*x,.627,-5.167,.054,.031,Z,casco);
    tubo(faixas,0xcef0ff,s*x,.627,-5.187,.04,.014,Z,farois);
   }
   haste(acabamento,borracha,[s*.359,1.03,-5.154],[s*.178,1.322,-5.135],.012);
   haste(acabamento,preto,[s*.023,1.283,-5.156],[s*.735,1.119,-5.142],.014);
  }
  caixa(faixas,vermelho,0,1.17,5.173,1.079,.026,.02,.009,freios);
  caixa(faixas,vermelho,0,2.425,5.164,.676,.034,.019,.008,freios);
  caixa(acabamento,preto,0,.801,-5.146,1.443,.094,.069,.031,casco);
  for(let j=0;j<13;j++)caixa(acabamento,claro,(j-6)*.079,.799,-5.183,.027,.06,.014,.006,casco).rotation.z=-.388;
  // Quatro folhas telescópicas em duas guias internas. Abertura útil livre
  // de 1,15 m. O degrau não avança sobre a calçada.
  for(const sentido of lados){
   const limite=-3.45+sentido*.626;
   caixa(acabamento,preto,1.204,1.399,limite,.076,2.174,.059,.019,casco);
   tubo(assentos,ambar,.891,1.398,limite+sentido*.077,.026,2.148);
   for(const y of [.432,2.291])haste(assentos,cinza,[.884,y,limite+.071*sentido],[1.155,y,limite+.1*sentido],.018);
   for(let j=0;j<2;j++){
    const x=1.184-j*.068,z=-3.45+sentido*(.1495+.299*j);
    const g=grupo(root,'Folha de embarque',x,0,z);folhas.push({g,z,sentido,j});
    for(const l of lados)caixa(g,preto,0,1.406,l*.136,.051,2.143,.027,.012);
    for(const y of [.382,2.427])caixa(g,azul,0,y,0,.051,.101,.297,.018);
    caixa(g,azul,0,.651,0,.049,.443,.284,.021);
    caixa(g,tangerina,.026,.876,0,.012,.064,.286,.005);
    caixa(g,azul,0,1.21,0,.047,.084,.284);
    for(const y of [.996,1.527])caixa(g,ambar,.007,y,0,.019,.023,.286);
    pele(g,vidro,0x224653,1,1,(a,b)=>[0,.887+b*1.497,(a-.5)*.258]);
   }
  }
  caixa(acabamento,tangerina,1.183,2.515,-3.45,.104,.07,1.237,.023,casco);
  const acesso=aceso(textura(512,128,(c,w,h)=>{
   c.fillStyle='#11343f';c.fillRect(0,0,w,h);
   c.fillStyle='#9cfbf1';c.font='900 76px Arial';c.textAlign='center';c.fillText('ENTRADA',256,91,438);
  }));
  adesivo(faixas,acesso,1.245,2.683,-3.45,.683,.151,PI/2);
  // Pneus com seção curva, banda sulcada, aro fresado e porcas sextavadas.
  for(const z of eixos)for(const s of lados){
   const g=grupo(root,'Roda',s*1.073,.47,z);rodas.push(g);
   const perfil=[[-.151,.26],[-.153,.326],[-.146,.391],[-.132,.441],[-.109,.466],
    [-.067,.47],[-.061,.462],[-.052,.47],[-.011,.47],[0,.461],[.011,.47],[.052,.47],[.062,.462],[.072,.47],
    [.103,.466],[.13,.451],[.146,.412],[.156,.362],[.15,.278],[.144,.26]];
   const pneu=geometria('pneu',()=>new T.LatheGeometry(perfil.map(([x,r])=>new T.Vector2(r,x)),36));
   adicionar(g,pneu,borracha,0,0,0).rotation.z=-s*PI/2;
   aro(g,0x252b31,s*.153,0,0,.331,.007,X);
   tubo(g,cinza,0,0,0,.279,.234,X,tecido,32);
   const l=z<0?.134:.089;
   tubo(g,0x92a4ab,s*l,0,0,.248,.033,X,liga,32);
   aro(g,prata,s*.15,0,0,.269,.016,X,liga);
   tubo(g,prata,s*.142,0,0,.103,.048,X,liga,24);
   for(let j=0;j<10;j++){
    const a=j*TAU/10;
    tubo(g,preto,s*(l+.019),.196*cos(a),.196*sin(a),.031,.011,X,tecido,10);
    tubo(g,prata,s*(l+.028),.121*cos(a+.16),.121*sin(a+.16),.017,.026,X,liga,6);
   }
   tubo(g,azul,s*.168,0,0,.054,.008,X,liga);
   caixa(g,ambar,s*.173,0,0,.006,.072,.016).rotation.x=-.39;
  }
  // Corredor de piso baixo, assentos de tecido e alças amarelas.
  const lugares=[];
  function cadeira(p,x,y,z,c,grande=false){
   const r=grande?.313:.238;
   caixa(p,preta,x,y-.079,z,r*2,.105,.512,.044);
   caixa(p,c,x,y-.019,z-.041,r*1.93,.091,.452,.043);
   caixa(p,cinza,x,y+.318,z+.216,r*2,.723,.108,.05).rotation.x=.102;
   caixa(p,c,x,y+.323,z+.159,r*1.911,.632,.093,.045).rotation.x=.106;
   for(const l of lados){
    caixa(p,preta,x+r*.924*l,y+.063,z,.033,.183,.35,.015);
    caixa(p,cinza,x+r*.924*l,y+.153,z,.058,.033,.35,.015);
   }
   if(grande)caixa(p,borracha,x,y+.738,z+.245,.412,.182,.137,.058);
   else{
    haste(p,cinza,[x,y-.094,z],[x,.337,z],.043);
    alca(p,x,y,z);
   }
  }
  function alca(p,x,y,z){
   linha(p,ambar,[[x-.175,y+.562,z+.26],[x-.141,y+.71,z+.272],[x+.141,y+.71,z+.272],[x+.175,y+.562,z+.26]],.018);
  }
  for(let j=0;j<6;j++)for(const s of lados){
   const z=-.812+j*.896,x=.813*s,y=j>=4?1.139:.757;
   if(j===4)caixa(assentos,borracha,.798*s,.642,3.146,.693,.642,1.835,.077);
   cadeira(assentos,x,y,z,j%3===1?tangerina:mar);
   lugares.push({x,y,z});
  }
  for(const s of lados){
   tubo(assentos,ambar,s*.461,2.222,1.103,.022,6.677,Z);
   for(let k=0;k<4;k++){
    const z=-2.277+k*1.789;
    tubo(assentos,ambar,s*.461,1.411,z,.024,2.198);
    for(const y of [.389,2.438])tubo(assentos,cinza,s*.461,y,z,.039,.116);
   }
   for(let k=0;k<9;k++){
    const z=-1.917+.746*k;
    caixa(assentos,borracha,.461*s,2.118,z,.022,.225,.047);
    aro(assentos,ambar,.461*s,1.959,z,.074,.013,X,tecido,12);
   }
  }
  // Cabine e console. A tela de bordo atualiza apenas ao trocar uma indicação.
  cadeira(motorista,-.63,.971,-3.702,preta,true);
  caixa(cockpit,preta,-.628,.627,-3.653,.44,.548,.506,.066);
  caixa(cockpit,preta,0,.716,-4.87,2.163,.734,.382,.072);
  caixa(cockpit,0x25333b,-.401,1.041,-4.773,1.448,.217,.52,.082);
  caixa(cockpit,borracha,-.634,1.239,-4.738,.836,.308,.319,.1);
  caixa(cockpit,preto,-.634,1.237,-4.571,.759,.254,.049,.023);
  const monitor=textura(640,216,()=>{}),mostrador=aceso(monitor);
  adesivo(cockpit,mostrador,-.634,1.239,-4.544,.706,.222);
  caixa(cockpit,cinza,-.095,1.119,-4.708,.237,.231,.31,.051);
  for(let j=0;j<5;j++){
   caixa(cockpit,preto,-.095,1.026+.045*j,-4.545,.201,.014,.018);
   caixa(cockpit,prata,-.987+j*.171,1.146,-4.885,.012,.014,.168);
  }
  caixa(cockpit,preta,-.146,.997,-4.444,.28,.166,.421,.056).rotation.x=-.254;
  for(let k=0;k<3;k++)for(let j=0;j<3;j++){
   const x=-.236+.084*k,z=-4.548+.108*j;
   caixa(cockpit,preto,x,1.065+.026*j,z,.061,.036,.07,.016).rotation.x=-.248;
   caixa(cockpit,j===1?ambar:claro,x,1.089+.026*j,z,.032,.006,.012,0,fixas).rotation.x=-.248;
  }
  caixa(cockpit,borracha,-1.049,.987,-4.139,.182,.172,.586,.044);
  for(let k=0;k<5;k++)caixa(cockpit,k===0?tangerina:cinza,-1.045,1.085,-4.326+k*.081,.063,.034,.057,.011);
  haste(cockpit,borracha,[-.624,.614,-4.69],[-.625,1.057,-4.234],.074);
  const baseVolante=grupo(root,'Coluna',-.625,1.057,-4.234);baseVolante.rotation.x=-.999;
  const volante=grupo(baseVolante,'Volante');
  aro(volante,0x111c22,0,0,0,.226,.024,Z,tecido,44);
  for(const s of lados){
   linha(volante,cinza,[[s*.056,-.017,0],[s*.131,.036,.003],[s*.212,.043,.012]],.028);
   caixa(volante,borracha,s*.143,.026,.017,.082,.064,.026,.012);
   for(let k=0;k<3;k++)caixa(volante,prata,s*.144,.012+k*.016,.031,.041,.005,.008);
  }
  caixa(volante,cinza,0,-.137,0,.065,.157,.045,.018);
  caixa(volante,preta,0,0,.025,.199,.164,.067,.032);
  aro(volante,prata,0,0,.066,.046,.004,Z,tecido,22);
  for(let j=0;j<3;j++)caixa(volante,j===0?tangerina:claro,(j-1)*.02,0,.064,.011,.048,.006).rotation.z=-.439;
  caixa(volante,tangerina,0,.226,0,.026,.051,.05,.012);
  linha(cockpit,preta,[[-.75,1.08,-4.34],[-.852,1.138,-4.301],[-.91,1.173,-4.256]],.018);
  caixa(cockpit,cinza,-.921,1.184,-4.244,.11,.047,.045,.02);
  // Separador baixo da cabine, validador e apoio de embarque.
  tubo(cockpit,ambar,-.186,1.396,-3.017,.024,2.093);
  caixa(cockpit,azul,-.189,.852,-3.496,.051,1.05,.977,.023);
  caixa(cockpit,preta,.159,1.271,-2.698,.244,.317,.161,.041);
  caixa(cockpit,claro,.279,1.318,-2.702,.017,.106,.121,.007,fixas);
  tubo(cockpit,ambar,.159,.746,-2.698,.033,.859);
  caixa(cockpit,borracha,.651,2.337,-4.712,.443,.183,.108,.051);
  caixa(cockpit,0x69828d,.651,2.337,-4.651,.387,.144,.017,.008,casco);
  // Pessoas adultas em pose sentada. A primeira fila ocupa os lugares de
  // ambos os lados, sem atravessar o corredor ou a faixa de embarque.
  const coresPele=[0xc88761,0x854933,0xe0aa83,0x97573b,0xb66d44,0x63362a];
  const camisas=[0xff7354,0x44b9ad,0x2582bd,0xf6c849,0xad778e,0xbfc9ae,0x80af76];
  function pessoa(p,x,y,z,k,guia=false){
   const pele=coresPele[k%coresPele.length],cabelo=[0x251a19,0x1f1920,0x522a1f,0x37232a][k%4];
   const camisa=guia?mar:camisas[k%camisas.length],jeans=k%2?0x34435e:0x1f353f;
   const altura=y+(guia?.754:.706+.044*sin(9*k)),pz=z-(guia?.091:.042);
   const n=guia?14:9;
   oval(p,jeans,x,y+.084,z,.19,.089,.162,tecido,n);
   oval(p,camisa,x,y+.328,z-.024,.207,.275,.126,tecido,n);
   oval(p,camisa,x,y+.479,z-.044,.232,.103,.134,tecido,n);
   tubo(p,pele,x,altura-.14,pz,.069,.187,Y,tecido,10);
   oval(p,pele,x,altura,pz,.11,.144,.115,tecido,n);
   oval(p,pele,x,altura-.064,pz-.034,.092,.083,.086,tecido,n);
   oval(p,pele,x,altura-.013,pz-.115,.017,.03,.02,tecido,7);
   oval(p,0x633330,x,altura-.063,pz-.114,.031,.005,.007,tecido,7);
   oval(p,cabelo,x,altura+.102,pz+.009,.126,.081,.124,tecido,n);
   oval(p,cabelo,x,altura+.046,pz+.066,.112,.128,.079,tecido,n);
   if(!guia&&k%3===1)oval(p,cabelo,x,altura-.056,pz+.074,.129,.179,.081,tecido,9);
   if(!guia&&k%3===0)for(let j=0;j<6;j++){
    oval(p,cabelo,x+.092*sin(j*2.4),altura+.107+.03*sin(j),pz+.091*cos(j*2.4),.061,.078,.056,tecido,7)
   }
   if(guia){
    oval(p,azul,x,altura+.137,pz,.139,.079,.136);
    oval(p,azul,x,altura+.092,pz-.139,.133,.014,.112);
    caixa(p,tangerina,x,altura+.129,pz-.124,.068,.029,.016);
    caixa(p,branco,x-.097,y+.467,z-.163,.091,.043,.009);
    haste(p,preta,[x-.196,y+.564,z-.093],[x+.181,y+.143,z-.136],.019);
   }
   for(const s of lados){
    oval(p,pele,x+s*.107,altura-.006,pz,.022,.036,.024,tecido,7);
    oval(p,branco,x+s*.043,altura+.008,pz-.105,.021,.01,.009,tecido,7);
    oval(p,preto,x+s*.044,altura+.007,pz-.112,.009,.01,.006,tecido,7);
    oval(p,cabelo,x+s*.044,altura+.044,pz-.108,.031,.007,.007,tecido,7);
    const ombro=[x+s*.201,y+.463,z-.047],cot=[x+s*.245,y+.229,z-.186];
    const mao=guia?[-.625+s*.216,1.084,-4.277]:[x+s*.114,y+.189,z-.355];
    const joelho=[x+s*.117,y+.066,z-.348],pe=[x+s*.111,y-.368,z-.322];
    haste(p,camisa,ombro,cot,.065);
    oval(p,camisa,...ombro,.065,.068,.07,tecido,8);
    oval(p,pele,...cot,.057,.055,.059,tecido,8);
    haste(p,pele,cot,mao,.047);oval(p,pele,...mao,.054,.048,.07,tecido,8);
    haste(p,jeans,[x+s*.097,y+.078,z],joelho,.078);
    oval(p,jeans,...joelho,.081,.08,.082,tecido,8);
    haste(p,jeans,joelho,pe,.062);
    oval(p,borracha,pe[0],pe[1],pe[2]-.069,.074,.071,.131,tecido,8);
   }
  }
  pessoa(motorista,-.63,.971,-3.702,4,true);
  // Intercala a ocupação da frente para o fundo e cria uma única faixa desenhável.
  for(const [k,{x,y,z}] of lugares.entries()){
   pessoa(ocupantes,x,y,z,k);
   const itens=lotes.get(ocupantes).get(tecido);
   let fim=0;for(const {g} of itens)fim+=(g.index||g.attributes.position).count;
   limites.push(fim);
  }
  fechar();
  const fila=ocupantes.children[0].geometry;
  // Instrumentos digitais voltados ao condutor. Os dígitos espelham a velocidade do jogo.
  let ultimaTela='',hora=null;
  function instrumentos(vel,ar,aberta,freio,noite){
   const km=Math.round(vel*3.6),chave=[km,ar,aberta,freio,noite].join('/');
   if(chave===ultimaTela)return;
   ultimaTela=chave;
   const c=monitor.image.getContext('2d');
   c.fillStyle='#04151d';c.fillRect(0,0,640,216);
   c.lineCap='round';
   for(const [r,cor,fim] of [[114,'#193c4c',1],[114,'#46ecca',min(1,km/72)]]){
    c.beginPath();c.lineWidth=13;c.arc(319,154,r,PI*.94,PI*(.94+1.12*fim));c.strokeStyle=cor;c.stroke()
   }
   c.fillStyle='#f8f9ef';c.font='bold 113px Arial';c.textAlign='center';c.fillText(String(km),319,151);
   c.fillStyle='#94e5e5';c.font='bold 26px Arial';c.fillText('km/h',319,188);
   c.fillStyle='#ffb450';c.font='bold 49px Arial';c.fillText('085',101,83);
   c.fillStyle='#fff9e2';c.font='bold 27px Arial';c.fillText('BEIRA-MAR',101,126);
   c.fillStyle=freio?'#ff784b':'#55e9ca';c.fillText(freio?'FREIO':'ELÉTRICO',101,176);
   c.fillStyle='#a8cfd3';c.fillText('AR',539,55);
   for(let j=0;j<3;j++){
    c.fillStyle=j<ar?'#6fffe5':'#1f3949';c.fillRect(489+j*35,106-j*10,27,18+j*10);
   }
   c.fillStyle=aberta?'#ffad46':'#44ecd0';c.fillText(aberta?'ABERTA':'FECHADA',538,175);
   monitor.needsUpdate=true;
  }
  function atualizar(t,e){
   const ocupacao=max(0,min(12,Math.floor(e.pessoas||0))),porta=max(0,min(1,e.porta||0));
   const avanco=porta*porta*(3-2*porta);
   for(const f of folhas){
    // A folha interna se recolhe atrás da externa, sem ultrapassar a guia.
    f.g.position.z=f.z+f.sentido*(f.j===0?.611:.313)*avanco;
   }
   for(const roda of rodas)roda.rotation.x=-e.distancia/.47;
   motorista.visible=parabrisas.visible=!e.cabine;
   ocupantes.visible=ocupacao>0;fila.setDrawRange(0,limites[ocupacao]);
   const escuro=!!e.noite;
   if(escuro!==hora){
    hora=escuro;
    for(const m of reflexos)m.envMap=escuro?envNoite:envMap;
    vidro.opacity=escuro?.272:.397;
    farois.color.setScalar(escuro?1.72:.96);sala.color.setScalar(escuro?1.24:.669);
   }
   freios.color.setScalar(e.freio?1.765:escuro?.697:.386);
   instrumentos(e.vel,e.ar,porta>.023,e.freio,escuro);
   volante.rotation.z=.019*sin(t*2.73)*min(1,e.vel/9);
  }
  atualizar(0,{vel:0,distancia:0,porta:0,pessoas:0,ar:0});
  if(typeof especiais56!=='undefined')especiais56.onibus(root,casco,vidro);
  return {root,atualizar};
 }
 return {criar};
})();
