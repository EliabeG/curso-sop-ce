'use strict';
// Navegação em metros de cenário. O corredor de voo usa os telhados da cidade.
// Telemetria ilustrativa. As leituras do ensaio pertencem a sonda43.
const plano43=(()=>{
 const alvos=[[-233,167],[-33,-167],[-33,67],[-133,-33],[-333,133],[-167,-133],[-367,-67],[-67,267],[-333,-233],[-367,67]];
 const bases=[[-67,233],[-67,-233]];
 const teto=(x,z)=>alvos.some(a=>a[0]===x&&a[1]===z);
 const lim=(x,a,b)=>Math.min(b,Math.max(x,a)),suave=x=>{x=lim(x,0,1);return x*x*(3-2*x)};
 function criar(q,torres){
  const buscar=([x,z])=>{
   const telha=torres.find(o=>o.x===x&&o.z===z&&o.laje);
   if(!telha)throw Error('Falta cobertura '+x+', '+z);
   return {x,z,y:telha.laje+.095}
  };
  const b=buscar(alvos[q.posto.i]),a=buscar(bases[+(b.z>0)]);
  b.y+=.346;
  const dx=b.x-a.x,dz=b.z-a.z,total=Math.hypot(dx,dz),u=dx/total,v=dz/total;
  const yaw=Math.atan2(-u,-v);
  // A malha de alturas suaves antecipa os edifícios mesmo na borda do corredor.
  const limites=[];
  for(const o of torres){
   const x=o.x-a.x,z=o.z-a.z,m=x*u+z*v,l=-x*v+z*u;
   const largura=Math.abs(v)*o.w+Math.abs(u)*o.d;
   if(Math.abs(l)<=largura+25)limites.push({m,h:o.h+10,r:Math.abs(u)*o.w+Math.abs(v)*o.d+10})
  }
  function cruzeiro(s){
   let y=50;
   for(const o of limites)y=Math.max(y,o.h-.42*Math.max(0,Math.abs(o.m-s)-o.r));
   return y
  }
  const alturas=[];
  for(let s=-10;s<=Math.ceil(total)+10;s++)alturas.push(cruzeiro(s));
  function topo(s){
   const k=Math.floor(s),t=s-k;
   let m=0;
   for(let j=1;j<=19;j++)m+=(1-t)*alturas[k+j]+t*alturas[k+j+1];
   return m/19
  }
  function pos(s,l=0){return {x:a.x+s*u-l*v,y:topo(s),z:a.z+s*v+l*u}}
  const sinal=(q.n+q.posto.i)%2?1:-1;
  const aneis=[.226,.50,.775].map((frac,i)=>{
   const s=total*frac,l=[0,8,-8][i]*sinal;
   return {...pos(s,l),s,l,estado:0}
  });
  return {a,b,total,u,v,yaw,aneis,pos,s:0,l:0,vel:0,lat:0,boost:0,tempo:0,acertos:0,x:a.x,y:a.y,z:a.z,livre:null}
 }
 function mover(d,dt,acelerador,lateral){
  const ant=d.s,lat=d.l;
  d.tempo+=dt;
  d.boost=Math.max(0,d.boost-dt);
  const livre=Math.min(1,(d.total-d.s)/20);
  const v=acelerador>0?(d.boost?32:23)*(.35+.65*livre):acelerador<0?-11:0;
  d.vel+=(v-d.vel)*(1-Math.exp(-dt*(acelerador?3.2:5)));
  d.lat+=(lateral*11-d.lat)*(1-Math.exp(-dt*7));
  d.s=lim(d.s+d.vel*dt,0,d.total);
  d.l=lim(d.l+d.lat*dt,-20,20);
  if(!d.s)d.vel=Math.max(d.vel,0);
  const margem=20*suave((d.total-d.s)/47);
  d.l=lim(d.l,-margem,margem);
  for(const o of d.aneis){
   if(o.estado||ant>=o.s||d.s<o.s)continue;
   const dl=lat+(d.l-lat)*(o.s-ant)/(d.s-ant);
   o.estado=Math.abs(dl-o.l)<=4.7?1:-1;
   if(o.estado===1){d.boost=1.8;d.acertos++}
  }
  Object.assign(d,d.pos(d.s,d.l));
  return d.s>=d.total
 }
 function passeio(d){d.livre={x:d.x,y:d.y,z:d.z,ang:d.yaw,vel:0,giro:0,alvo:d.y}}
 function explorar(f,dt,acelerador,lateral,subida,torres){
  f.vel+=((acelerador>0?26*acelerador:11*acelerador)-f.vel)*(1-Math.exp(-dt*3));
  f.giro+=(-lateral*1.32-f.giro)*(1-Math.exp(-dt*4));
  f.ang+=f.giro*dt;
  f.x=lim(f.x-Math.sin(f.ang)*f.vel*dt,-417,112);
  f.z=lim(f.z-Math.cos(f.ang)*f.vel*dt,-322,322);
  f.alvo=lim(f.alvo+subida*dt*16,45,120);
  let piso=45;
  for(const o of torres){
   const dist=Math.max(0,Math.abs(f.x-o.x)-o.w-6,Math.abs(f.z-o.z)-o.d-6);
   piso=Math.max(piso,o.h+6-dist*.7)
  }
  f.y=Math.max(piso,f.y+(Math.max(piso,f.alvo)-f.y)*(1-Math.exp(-dt*2.9)))
 }
 return {teto,reservada:(x,z)=>teto(x,z)||bases.some(a=>a[0]===x&&a[1]===z),criar,mover,passeio,explorar,suave}
})();
