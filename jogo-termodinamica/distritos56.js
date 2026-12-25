'use strict';
// Cadastro físico da cidade. Unidades em metros e orientação +Z no lote.
const distritos56=(()=>{
 const anterior=seed;
 const bairros=group(),casas=lotes56.casas,aptos=moradias56.aptos,ativos=new Set(),disponiveis=new Set();
 bairros.name='Bairros de Costa Clara';let dados,ruas,apartamento=null,vez=0;
 function raiz(l){
    const c=l.c;
    const g=group(bairros,c.x,0,c.z);g.rotation.y=c.ang;g.name=c.nome;
    l.obj=g;l.perto=null;l.longe=group(g);l.moveis=null;l.uso=0;
    if(!c.apto)patios56.simples(l,l.longe)
 }
 function construir(l){
    if(l.perto)return;
    const g=group(l.obj),guarda=seed;
    try{
       seed=l.c.n+596411;
       interiores56.corpo(l,g);
       if(!l.c.apto)patios56.detalhar(l,g)
    }finally{seed=guarda}
    g.updateWorldMatrix(true,true);l.perto=g;
 }
 function equipar(l){
    if(!l.moveis){
       const g=group(l.obj);
       for(const p of l.c.pisos){
          interiores56.decorar(l.c,p,g);
          const m=marcenaria56.mobiliar(l.c,p);g.add(m)
       }
       g.updateWorldMatrix(true,true);l.moveis=g;disponiveis.add(l)
    }
    l.uso=vez;l.moveis.visible=true;
    const sombra=!eco&&(l.c.apto||Math.hypot(l.c.x-camera.position.x,l.c.z-camera.position.z)<9);
    for(const o of l.moveis.children)if(o.userData?.lote===l.c.id)o.castShadow=sombra
 }
 function liberar(l){
    if(!l.moveis)return;
    l.moveis.traverse(o=>{if(o.isMesh)o.geometry.dispose()});
    l.obj.remove(l.moveis);l.moveis=null;disponiveis.delete(l)
 }
 try{
   seed=603844;
   ruas=passagens56.montar();dados=comercios56.montar(malha56.comercios);
   for(const l of casas){patios56.instalar(l);raiz(l)}
 }finally{seed=anterior}
 const lojas=dados.map((p,i)=>({...malha56.comercios[i],...p}));
 function abrir(a){
    if(apartamento){
       const l=apartamento;
       liberar(l);
       l.obj.traverse(o=>{if(o.isMesh)o.geometry.dispose()});
       bairros.remove(l.obj);apartamento=null
    }
    torres56.abrir(a);
    if(!a)return null;
    const c=aptos.find(q=>q.tx===a.x&&q.tz===a.z);
    if(!c)throw Error('Apartamento sem planta');
    if(a.nome)c.nome=a.nome+' · Apartamento '+(c.n+1);
    c.x=a.x;c.z=a.parede-a.face*(c.d/2);c.ang=a.face===1?0:PI;
    c.cota=c.pisos[0].y=a.piso;
    const l=apartamento={c,a};raiz(l);construir(l);equipar(l);l.obj.updateWorldMatrix(true,true);
    return l
 }
 const f=new T.Frustum(),m=new T.Matrix4(),esfera=new T.Sphere();
 function folhas(l){
   if(!l?.portas58)return;
   const pedestre=typeof walking!=='undefined'&&walking&&!intro&&circulacao56.estado?.l===l;
   const q=pedestre?malha56.local(l.c,player.x,player.z):null;
   for(const {m,v,p} of l.portas58){
      const dx=q&&circulacao56.andar===p.i?moradias56.correr58(v,q.x,q.z):0;
      if(dx!==m.position.x){m.position.x=dx;m.updateWorldMatrix(true,false)}
   }
 }
 function atualizar(cam){
   comercioAtualizar(cam);folhas(apartamento);
   patios56.brilho();
   const atual=cam.position;
   vez++;ativos.clear();
   const escala=eco?.66:qualidadeOrla.escala();
   f.setFromProjectionMatrix(m.multiplyMatrices(cam.projectionMatrix,cam.matrixWorldInverse));
   for(const l of casas){
      const {c}=l,dx=atual.x-c.x,dz=atual.z-c.z,dy=atual.y-c.altura*.5;
      const v2=dx*dx+dy*dy+dz*dz,lim=(l.longe.visible?63:70)*escala+(apartamento&&!eco?24:10);
      const precisa=v2<lim*lim;
      if(precisa)construir(l);
      l.longe.visible=!precisa;
      if(l.perto)l.perto.visible=precisa;
      if(l.frente57)l.frente57.visible=v2<((l.frente57.visible?44:40)*escala+9)**2;
      if(precisa){ativos.add(l);folhas(l)}
      const r=(l.moveis?.visible?18.9:17)*escala+1.6;
      if(precisa&&v2<r*r){
         esfera.center.set(c.x,c.altura*.45,c.z);esfera.radius=.5*Math.hypot(c.w,c.d,c.altura);
         if(f.intersectsSphere(esfera)){equipar(l);continue}
      }
      if(l.moveis)l.moveis.visible=false
   }
   if(disponiveis.size>8){
      const candidatos=Array.from(disponiveis).filter(q=>!q.moveis.visible).sort((a,b)=>a.uso-b.uso);
      while(disponiveis.size>8&&candidatos.length)liberar(candidatos.shift())
   }
 }
 function comercioAtualizar(cam){comercios56.atualizar(cam)}
 return {lojas,ruas,casas,aptos,ativos,disponiveis,atualizar,abrir,get apartamento(){return apartamento}};
})();
