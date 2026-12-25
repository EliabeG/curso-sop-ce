'use strict';
// A água é desenhada a partir das mesmas parcelas que atravessam o plano de medição.
const nevoa33=(()=>{
 function criar(){
  const raiz=new T.Group();
  const N=100,n=10,geo=new T.BufferGeometry(),p=new T.BufferAttribute(new Float32Array(N*n*3),3),idx=[];
  for(let i=0;i<N-1;i++)for(let j=0;j<n;j++){
   const a=i*n+j,b=i*n+(j+1)%n;
   idx.push(a,b,a+n,b,b+n,a+n)
  }
  geo.setAttribute('position',p);geo.setIndex(idx);
  const tubo=new T.Mesh(geo,new T.ShaderMaterial({
   transparent:true,depthWrite:false,side:T.DoubleSide,
   vertexShader:`varying vec3 N;varying vec3 V;void main(){vec4 m=modelViewMatrix*vec4(position,1.);N=normalMatrix*normal;V=-m.xyz;gl_Position=projectionMatrix*m;}`,
   fragmentShader:`varying vec3 N;varying vec3 V;void main(){float f=abs(dot(normalize(N),normalize(V)));gl_FragColor=vec4(mix(vec3(.96,1.,1.),vec3(.18,.72,.94),f),.96-.22*f);}`
  }));
  tubo.frustumCulled=false;tubo.renderOrder=4;raiz.add(tubo);
  // Névoa em voo e respingos na grelha.
  const buf=new T.BufferGeometry(),pontos=new T.BufferAttribute(new Float32Array(2700*3),3);
  buf.setAttribute('position',pontos);
  const gota=new T.Points(buf,new T.PointsMaterial({color:0xe0ffff,size:.038,transparent:true,opacity:.81,depthWrite:false}));
  gota.frustumCulled=false;gota.renderOrder=5;raiz.add(gota);
  const map=texture(128,128,c=>{
   const g=c.createRadialGradient(64,64,0,64,64,64);
   g.addColorStop(0,'rgba(255,255,255,1)');g.addColorStop(.39,'rgba(232,243,255,.52)');g.addColorStop(1,'rgba(220,221,255,0)');c.fillStyle=g;c.fillRect(0,0,128,128);
   const a=c.getImageData(0,0,128,128);
   for(let y=0;y<128;y++)for(let x=0;x<128;x++){
    const q=.79+.14*Math.sin(x*.26+Math.cos(y*.2))+.069*Math.cos(y*.57+x*.3);
    a.data[(128*y+x)*4+3]*=q
   }
   c.putImageData(a,0,0)
  });
  const vapor=Array.from({length:42},(_,i)=>{
   const o=new T.Sprite(new T.SpriteMaterial({map:map,transparent:true,depthWrite:false}));
   o.renderOrder=1;raiz.add(o);return o
  });
  const cerca=paint(0xf58038),branco=flat(0xfff7c9),fita=matte(0x263843);
  for(const x of [-6.9,6.9])for(const z of [1.64,5.3,9]){
   mesh(new T.ConeGeometry(.24,.73,14),cerca,x,.42,z,raiz,false);
   mesh(new T.CylinderGeometry(.078,.118,.126,14),branco,x,.49,z,raiz,false);
   box(raiz,fita,x,.052,z,.52,.1,.52)
  }
  const aro=mesh(new T.RingGeometry(4.75,4.99,56),flat(0x70ffda,{side:T.DoubleSide,transparent:true,opacity:.86}),0,.044,14,raiz,false);aro.rotation.x=-PI/2;
  const sinal=group(raiz,0,8,0);
  const luz=flat(0xffac43);
  for(let i=0;i<2;i++)for(let s of [-1,1])box(sinal,luz,s*.56,i*.93,0,1.54,.29,.42,0,0,.57*s);
  const brasas=[-4,0,4].map(x=>{
   const a=mesh(plane,flat(0xff8336,{map:map,depthWrite:false,blending:T.AdditiveBlending,transparent:true}),x,2.79,.39,raiz,false);
   a.scale.set(5.6,5.6,1);return a
  });
  const ale=i=>{const v=Math.sin(i*145.527+8.352)*1387.51;return v-Math.floor(v)};
  function atualizar(d,t,calor,rua,suave){
   let count=0,k=0,fim=0;
   const indices=geo.index.array;
   aro.visible=sinal.visible=rua;
   sinal.position.y=8.55+(suave?0:Math.sin(t*3)*.46);
   for(let i=0;i<3;i++)brasas[i].material.opacity=calor[i]*(noite?.58:.32);
   vapor.forEach((o,i)=>{
    const j=i%3,h=calor[j],bate=d.atingido===j;
    const f=((suave?0:t)*(.29+.075*ale(i+27))+ale(i+70))%1;
    const u=rua?24:7,a=(rua?3.2:1.73)+f*(rua?9:3.8);
    o.position.set((j-1)*4+1.7*(ale(i)-.5)+f*f*(rua?7:1.4)+.49*Math.sin(4*f+i),3.99+u*f,ale(i+86)*2-1-f*.8);
    o.scale.set(a,a*.93,1);o.material.rotation=f*2.1+i*.99;
    o.material.color.set(bate?0xbcfbff:noite?0xffcea2:0xfff7ed);
    o.material.opacity=Math.min(.64,(bate?.89:h*.48)*(1-f)*Math.min(1,f*9));
    o.visible=o.material.opacity>.006
   });
   for(let i=0;i<d.pacotes.length&&k<N;i++){
    const a=d.pacotes[i],tempo=d.tempo-a.inicio,f=tempo/a.traj.tempo;
    const q=a.traj.ponto(tempo),r=.065+.074*f+.021*Math.sin(tempo*147);
    for(let j=0;j<n;j++){
     const theta=TAU*j/n,rr=r*(.91+.26*ale(i*3+j));
     p.setXYZ(k*n+j,q.x+Math.cos(theta)*rr,q.y+Math.sin(theta)*rr,q.z)
    }
    // Uma pausa entre disparos interrompe também a malha, sem ponte de água.
    if(i>0&&a.inicio-d.pacotes[i-1].inicio<1/120+1e-6){
     const ini=(k-1)*n*6;
     for(let r=0;r<n*6;r++)indices[fim++]=idx[ini+r]
    }
    k++;
    for(let j=0;j<7;j++){
     const theta=ale(j+246*a.inicio)*TAU,w=(.047+f*.28)*ale(a.inicio+j*1.47);
     pontos.setXYZ(count++,q.x+Math.cos(theta)*w,q.y+Math.sin(theta)*w-.14*f*f,q.z+.13*ale(j))
    }
   }
   for(const q of d.borrifo){
    const v=d.tempo-q.tempo;if(v>.66)continue;
    for(let j=0;j<(suave?6:38);j++){
     const a=ale(q.tempo*9+j),b=ale(q.tempo*8+j),w=TAU*a;
     const r=(.075+v*(.8+3*b));
     pontos.setXYZ(count++,q.p.x+Math.cos(w)*r,Math.max(.04,q.p.y+Math.sin(w)*r+v*(1-6.35*v)),.09+v*(.37+3.7*ale(q.tempo*46+j)))
    }
   }
   tubo.visible=fim>0;
   if(tubo.visible){
    for(let i=k*n;i<N*n;i++)p.copyAt(i,p,(k-1)*n);
    indices.fill(0,fim);geo.index.needsUpdate=true;
    geo.setDrawRange(0,fim);p.needsUpdate=true;geo.computeVertexNormals()
   }
   gota.visible=count>0;pontos.needsUpdate=true;buf.setDrawRange(0,count)
  }
  return {raiz,atualizar}
 }
 return {criar}
})();
