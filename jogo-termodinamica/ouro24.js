'use strict';
// Operação Altitude · moldura de campeonato só na prova de precisão.
// Os toros originais continuam marcando o limite da trajetória, a 10 m.
const ouro24=(()=>{
 function criar(grupo,arcos){
  const {PI,cos,sin,exp}=Math,volta=2*PI;
  const ouro=0xffc438,mel=0xf99319,bronze=0xa25416,palha=0xffec9f,marfim=0xfff7dc,
   marinho=0x071b29,azul=0x174053,menta=0x6fffe2;
  const estados=arcos.map(({g,mat})=>({g,mat,anterior:mat.color.clone(),mudou:false,
   visto:false,quadro:null,indicador:null,brilho:null}));
  let etapa=null,pronto=false,chuva,particulas,inicio=-1,geometria;
  // A luz rasante da face e os chanfros são calculados nos vértices.
  // Cada peça sólida de cada etapa sai num único lote opaco.
  function molde(){
   const xyz=[],rgb=[],ix=[],tom=new T.Color();
   function quad(a,b,c,d,k,l=1){
    const n=xyz.length/3;
    xyz.push(...a,...b,...c,...d);
    tom.setHex(k).multiplyScalar(l);
    for(let j=0;j<4;j++)rgb.push(tom.r,tom.g,tom.b);
    ix.push(n,n+1,n+2,n,n+2,n+3);
   }
   function emitir(){
    const geo=new T.BufferGeometry();
    geo.setAttribute('position',new T.Float32BufferAttribute(xyz,3));
    geo.setAttribute('color',new T.Float32BufferAttribute(rgb,3));
    geo.setIndex(ix);geo.computeBoundingSphere();return geo;
   }
   function cinta(ini,fim,r1,r2,z1,z2,k,metal=false){
    const n=Math.max(1,Math.ceil((fim-ini)*24));
    for(let j=0;j<n;j++){
     const a=ini+(fim-ini)*j/n,b=ini+(fim-ini)*(j+1)/n;
     const x=cos(a),y=sin(a),u=cos(b),v=sin(b);
     const l=metal?.74+.2*sin(a+.52)+.38*cos(3*a-.31)**14:1;
     quad([x*r1,y*r1,z1],[x*r2,y*r2,z2],[u*r2,v*r2,z2],[u*r1,v*r1,z1],k,l);
    }
   }
   function chapa(x,y,z,w,h,s,k){
    quad([x-w/2,y-h/2,z],[x+w/2,y-h/2,z],[x+w/2+s,y+h/2,z],[x-w/2+s,y+h/2,z],k);
   }
   return {emitir,cinta,quad,chapa};
  }
  function coroa(){
   const {cinta,quad,chapa,emitir}=molde();
   // Interior livre. Até as faces planas entre vértices ficam além de 10 m.
   cinta(0,volta,10.15,10.15,-.275,.195,bronze,true);
   cinta(0,volta,10.15,10.29,.195,.31,palha,true);
   cinta(0,volta,10.29,10.93,.31,.31,marinho);
   cinta(0,volta,10.93,11.01,.31,.019,azul,true);
   cinta(0,volta,11.01,11.01,.019,-.231,marinho);
   cinta(0,volta,10.15,11.01,-.275,-.231,mel,true);
   for(let j=0;j<16;j++){
    const centro=volta*j/16,a=centro-.189,b=centro+.189;
    const alto=j===4||j===12,lateral=j===0||j===8;
    cinta(a,b,10.34,10.784,.323,.323,ouro,true);
    cinta(a,b,10.78,10.867,.323,.322,mel);
    if(alto){
     for(let k=0;k<14;k++){
      const p=a+(b-a)*k/14,q=a+(b-a)*(k+1)/14;
      for(let m=0;m<2;m++)cinta(p,q,10.335+m*.246,10.581+m*.246,.332,.332,(k+m)%2?marfim:marinho);
     }
    }else if(!lateral){
     const t=cos(centro)*sin(centro)>0?a+.035:b-.108;
     for(let k=0;k<3;k++)cinta(t+k*.027,t+k*.027+.011,10.36,10.765,.345,.345,marinho);
    }
    if(j%2){
     // Lentes e travas parafusadas nas juntas do arco.
     cinta(centro-.079,centro+.079,10.299,10.9,.351,.351,azul);
     cinta(centro-.064,centro+.064,10.46,10.749,.367,.367,marfim);
     for(let k=-1;k<=1;k+=2){
      const p=centro+k*.074;cinta(p-.004,p+.004,10.53,10.64,.361,.361,palha);
     }
    }
   }
   // Dois estabilizadores curtos ladeiam o vão. A máscara azul separa
   // o ouro do céu mesmo quando a câmera aponta para o sol.
   for(let lado=-1;lado<=1;lado+=2){
    const ponta=[[10.31,-1.81],[11.64,-1.81],[12.61,-.79],[12.61,.79],[11.64,1.81],[10.31,1.81]];
    const v=(i,z,k=1)=>[lado*(11.46+(ponta[i][0]-11.46)*k),ponta[i][1]*k,z];
    for(let j=0;j<6;j++){
     const k=(j+1)%6;
     quad(v(j,-.33),v(k,-.33),v(k,.406),v(j,.406),j<3?bronze:ouro);
     quad(v(j,.406),v(k,.406),v(k,.499,.9),v(j,.499,.9),j<3?mel:palha);
    }
    for(const z of [-.336,.503]){
     const k=z<0?1:.9;
     quad(v(0,z,k),v(1,z,k),v(4,z,k),v(5,z,k),marinho);
     quad(v(1,z,k),v(2,z,k),v(3,z,k),v(4,z,k),marinho);
    }
    for(let k=-1;k<=1;k+=2){
     chapa(11.14*lado,k*1.193,.524,.873,.126,.051*lado,menta);
     chapa(11.14*lado,k*1.429,.524,.596,.068,.014*lado,palha);
    }
    for(let k=0;k<4;k++)chapa((10.626+k*.324)*lado,0,.523,.157,1.61,.235*lado,azul);
   }
   return emitir();
  }
  function seta(){
   const {chapa,cinta,emitir}=molde();
   // A ponta mira o deslocamento lateral do portal posterior. O grupo gira
   // meia volta em Z para a indicação inversa sem trocar a face iluminada.
   // Repete a mesma direção nas duas placas para a cauda do helicóptero
   // não ocultar o aviso. O setor luminoso indica o lado de saída.
   for(let lado=-1;lado<=1;lado+=2)for(let i=0;i<2;i++){
    const x=11.45*lado-.653+i*.769;
    chapa(x,-.433,.551,.497,.866,.504,i?marfim:ouro);
    chapa(x+.504,.433,.551,.497,.866,-.504,i?marfim:ouro);
   }
   for(let k=0;k<2;k++){
    const a=k?.196:-.511,b=k?.511:-.196;
    cinta(a,b,10.388,10.743,.379,.379,palha);
    cinta(a,b,10.748,10.812,.381,.381,ouro);
   }
   return emitir();
  }
  function proximo(){
   const {cinta,emitir}=molde();
   for(let k=0;k<6;k++){
    const a=k*volta/6+.034,b=a+volta/6-.068;
    cinta(a,b,10.152,10.987,.182,.181,0x473524);
    cinta(a,b,10.244,10.721,.229,.229,0xffcc57);
   }
   return emitir();
  }
  function construir(){
   const m=new T.MeshBasicMaterial({vertexColors:true,side:T.DoubleSide,fog:false});
   const forma=coroa(),setaG=seta(),fino=proximo();
   geometria={forma,fino};
   const dados=new Uint8Array(32*32*4);
   for(let y=0;y<32;y++)for(let x=0;x<32;x++){
    const d=(x-15.5)**2+(y-15.5)**2,n=4*(y*32+x);
    dados[n]=dados[n+1]=dados[n+2]=255;
    dados[n+3]=Math.round(255*exp(-d*.021));
   }
   const lente=new T.DataTexture(dados,32,32);lente.magFilter=T.LinearFilter;lente.needsUpdate=true;
   const p=new T.BufferGeometry(),pos=[];
   for(let j=0;j<8;j++){
    const a=volta*(j+.5)/8;
    pos.push(10.617*cos(a),10.617*sin(a),.39);
   }
   p.setAttribute('position',new T.Float32BufferAttribute(pos,3));
   const reflexos=new T.PointsMaterial({color:0xffc741,size:3.18,map:lente,transparent:true,
    opacity:.719,blending:T.AdditiveBlending,depthWrite:false,fog:false});
   for(const e of estados){
    const aro=new T.Mesh(forma,m),placa=new T.Mesh(setaG,m),luz=new T.Points(p,reflexos);
    aro.name='Moldura do campeonato';placa.name='Próxima curva';luz.name='Balizas de ouro';
    aro.visible=placa.visible=luz.visible=false;
    e.g.add(aro,placa,luz);e.quadro=aro;e.indicador=placa;e.brilho=luz;
   }
   // Uma única salva reaproveitada nas travessias. As pequenas fitas
   // começam fora do raio de avaliação e seguem em direção à periferia.
   const leves=typeof eco!=='undefined'&&eco;
   const total=leves?32:76;
   const folha=new T.PlaneGeometry(.113,.371);
   const papel=new T.MeshBasicMaterial({color:0xffffff,side:T.DoubleSide,transparent:true,
    depthWrite:false,toneMapped:false,fog:false});
   chuva=new T.InstancedMesh(folha,papel,total);
   chuva.frustumCulled=false;chuva.visible=false;chuva.name='Esteira dourada';
   chuva.instanceMatrix.setUsage(T.DynamicDrawUsage);
   particulas=[];
   for(let j=0;j<total;j++){
    const a=volta*((j*.61803398875)%1),caida=(j*.37593)%1;
    particulas.push({x:cos(a),y:sin(a),r:10.42+caida*.875,v:4+3.2*((j*.8357)%1),
     z:7.93+4.24*((j*.1741)%1),giro:1.73+caida*4.53});
    chuva.setColorAt(j,new T.Color(j%4===0?marfim:j%4===1?mel:ouro));
   }
   grupo.add(chuva);pronto=true;
  }
  const pose=new T.Object3D();
  function cancelar(e){
   if(e.mudou){e.mat.color.copy(e.anterior);e.mudou=false}
   e.quadro.visible=e.brilho.visible=e.indicador.visible=false;
  }
  function festa(tempo){
   const idade=tempo-inicio;
   if(inicio<0||idade<0||idade>=.825){
    chuva.visible=false;inicio=-1;return;
   }
   chuva.visible=true;chuva.material.opacity=.956*(1-(idade/.825)**2);
   for(let j=0;j<particulas.length;j++){
    const p=particulas[j],d=p.r+idade*p.v;
    pose.position.set(d*p.x,d*p.y-1.15*idade*idade,-idade*p.z);
    pose.rotation.set(p.giro*idade,.434*j+p.x*idade*4.11,p.giro+p.y*idade*4.38);
    pose.updateMatrix();chuva.setMatrixAt(j,pose.matrix);
   }
   chuva.instanceMatrix.needsUpdate=true;
  }
  function atualizar(a,tempo,calmo=false){
   const modo=a?.precisao===true&&!a.livre&&(!a.fase||a.fase==='voo'||a.fase==='subida');
   if(!modo){
    if(etapa){
     for(let i=0;i<estados.length;i++)cancelar(estados[i]);
     chuva.visible=false;etapa=null;inicio=-1;
    }
    return;
   }
   if(!pronto)construir();
   const primeiroQuadro=etapa!==a;
   if(primeiroQuadro||calmo)inicio=-1;
   etapa=a;
   let destaque=true;
   for(let i=0;i<estados.length;i++){
    const e=estados[i],b=a.arcos[i],seguinte=a.arcos[i+1];
    if(!primeiroQuadro&&!calmo&&e.visto&&b?.cruzou&&b.passou){
     inicio=tempo;chuva.position.copy(e.g.position);chuva.rotation.y=e.g.rotation.y;
    }
    e.visto=!!b&&e.g.visible&&!b.cruzou;
    if(!e.visto){cancelar(e);continue}
    if(!e.mudou){e.anterior.copy(e.mat.color);e.mudou=true}
    e.mat.color.setHex(destaque?0xffdb5e:0xefab35);
    e.quadro.geometry=destaque?geometria.forma:geometria.fino;
    e.quadro.visible=true;e.brilho.visible=destaque;
    e.indicador.visible=false;
    if(destaque){
     e.brilho.material.opacity=calmo?.68:.677+.116*sin(tempo*2.72);
     // Em rumo fixo, o HUD orienta o piloto até o arco atual quando o
     // erro lateral supera 5 m. Só depois disso se indica a curva seguinte.
     const erro=(b.x-a.x)*cos(b.yaw)-(b.z-a.z)*sin(b.yaw);
     if(seguinte&&!seguinte.cruzou&&Math.abs(erro)<=5){
      const lateral=(seguinte.x-b.x)*cos(b.yaw)-(seguinte.z-b.z)*sin(b.yaw);
      if(Math.abs(lateral)>.1){
       e.indicador.rotation.z=lateral<0?PI:0;e.indicador.visible=true;
      }
     }
     destaque=false;
    }
   }
   festa(tempo);
  }
  return {atualizar};
 }
 return {criar};
})();
