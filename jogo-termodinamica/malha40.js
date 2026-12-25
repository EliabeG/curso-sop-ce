'use strict';
// Táxi 197. Malha de Costa Clara em metros. Frente de cada carro em −Z.
// A reserva de faixa é exclusiva desta viagem de passageiro, sem mudar o GPS manual.
const malha40=(()=>{
 const faixa=7.13,cruzar=17.65,lim=(x,a,b)=>Math.max(a,Math.min(b,x)),l=Math.hypot;
 const D=(a,b)=>l(b.x-a.x,b.z-a.z);
 const viz=(a,m,n)=>lim(Math.round(a/100)*100,m,n);
 const dir=(a,b)=>({x:Math.sign(b.x-a.x),z:Math.sign(b.z-a.z)});
 const lado=(p,u,k)=>({x:p.x+u.x*k-u.z*faixa,z:p.z+u.z*k+u.x*faixa});
 // Embarque no trecho mais próximo, fora da área de giro e das faixas de pedestres.
 function projecao(a,min,max,alvo){
  const k=lim(a,min,max),meio=viz(k,min,max);
  if(Math.abs(k-meio)>=24)return k;
  if(meio===min)return min+24;
  if(meio===max)return max-24;
  return meio+24*(Math.abs(k-meio)>.05?Math.sign(k-meio):Math.sign(alvo-meio)||1)
 }
 function vertices(p,m){
  const ex=viz(p.x,-400,0),ez=viz(p.z,-300,300),tx=viz(m.x,-400,0);
  const ev={x:ex,z:projecao(p.z,-300,300,m.z)};
  const eh={x:projecao(p.x,-400,0,tx),z:ez};
  const fim={x:tx,z:m.z};
  let melhor=Infinity,escolha;
  function tentar(ps){
   let custo=3*D(p,ps[0])+12*(ps.length-2);
   for(let i=1;i<ps.length;i++)custo+=D(ps[i-1],ps[i]);
   if(custo>=melhor)return;
   melhor=custo;escolha=ps
  }
  if(ex===tx)tentar([ev,fim]);
  else for(let z=-300;z<=300;z+=100)tentar([ev,{x:ex,z},{x:tx,z},fim]);
  tentar([eh,{x:tx,z:ez},fim]);
  // Inserir até os semáforos dos trechos retilíneos.
  const pts=[escolha[0]];
  for(let i=1;i<escolha.length;i++){
   const a=escolha[i-1],b=escolha[i],e=a.x===b.x?'z':'x',s=Math.sign(b[e]-a[e]);
   if(!s)continue;
   for(let k=(Math.floor(s*a[e]/100)+1)*100;k<s*b[e];k+=100)pts.push({...a,[e]:s*k});
   pts.push(b)
  }
  return pts
 }
 function planejar(p,m){
  const pts=vertices(p,m);
  const partes=[],cruzes=[],faixas=[];
  let u=pts.length>1?dir(pts[0],pts[1]):{x:0,z:m.x<viz(m.x,-400,0)?1:-1};
  const ini=lado(pts[0],u,0);let antes=ini,dist=0;
  function reta(ate){
   const d=D(antes,ate);
   if(d>.00001){
    partes.push({inicio:dist,fim:dist+d,a:antes,u});
    dist+=d
   }
   antes=ate
  }
  for(let k=1;k<pts.length;k++){
   const c=pts[k];faixas.push({u,a:lado(c,u,0)});
   if(k===pts.length-1){reta(lado(c,u,0));break}
   const w=dir(c,pts[k+1]),g=u.x*w.z-u.z*w.x;
   const recuo=g>0?13.7:g<0?8.8:13;
   reta(lado(c,u,-recuo));
   const sinal={x:c.x,z:c.z,eixo:+!!u.x,pare:dist-(cruzar-recuo),inicio:dist,g,raio:0};
   if(g){
    const raio=recuo-g*faixa,d=raio*Math.PI/2;
    partes.push({inicio:dist,fim:dist+d,u,g,raio,centro:{x:antes.x-g*u.z*raio,z:antes.z+g*u.x*raio}});
    sinal.raio=raio;dist+=d;antes=lado(c,w,recuo)
   }else reta(lado(c,w,recuo));
   sinal.fim=dist;sinal.livre=dist+15-recuo;
   cruzes.push(sinal);u=w
  }
  return {partes,cruzes,faixas,ini,dist,final:antes,ultimo:u}
 }
 function ponto(v,s){
  const a=v.partes.find(p=>s<p.fim);
  if(!a)return {...v.final,dx:v.ultimo.x,dz:v.ultimo.z,curva:0};
  const k=Math.max(0,s-a.inicio);
  if(!a.g)return {x:a.a.x+a.u.x*k,z:a.a.z+a.u.z*k,dx:a.u.x,dz:a.u.z,curva:0};
  const ang=a.g*k/a.raio,c=Math.cos(ang),b=Math.sin(ang);
  const dx=c*a.u.x-b*a.u.z,dz=b*a.u.x+c*a.u.z;
  return {x:a.centro.x+dz*a.raio*a.g,z:a.centro.z-dx*a.raio*a.g,dx,dz,curva:-a.g*6.57/a.raio}
 }
 function criar(p,m){
  const v=planejar(p,m),pt=ponto(v,0);
  return {v,...pt,vel:0,s:0,t:0,livre:false,ix:0,freio:true,espera:0,fase:'',pisca:0,fim:v.dist<.001}
 }
 function corredor(d,x,z,fx,fz){
  return d.v.faixas.some(f=>f.u.x===fx&&f.u.z===fz&&Math.abs((x-f.a.x)*fz-(z-f.a.z)*fx)<2.34)
 }
 function reserva(d,sinal){
  const c=d.v.cruzes[d.ix];
  return !!c&&c.x===sinal.x&&c.z===sinal.z&&c.pare-d.s<29
 }
 // Pista reservada no trecho externo. O controlador local continua alternando os sinais.
 // O motorista espera o miolo ficar livre. No amarelo conclui apenas se já comprometido.
 function avancar(d,dt,consultar){
  if(d.fim||!(dt>0))return;
  d.t+=dt;
  const v=d.v,c=v.cruzes[d.ix];
  const b=5.5,anterior=d.vel;
  let limite=v.dist,causa='chegada',teto=16.6;
  d.pisca=0;
  if(c){
   const falta=c.pare-d.s;
   if(c.g){
    const segura=Math.sqrt(c.raio*3.35);
    if(d.s<c.fim)teto=Math.min(teto,Math.sqrt(segura**2+2*b*Math.max(0,c.inicio-d.s)));
    if(falta<32&&d.s<c.fim)d.pisca=-c.g
   }
   if(!d.livre){
    const {fase,ocupado}=consultar(c);
    const verde=fase===2*c.eixo,amarelo=fase===2*c.eixo+1;
    if((verde||amarelo&&d.vel>1.5&&falta<d.vel*d.vel/(2*b)+.3)&&!ocupado){
     if(falta<=d.vel*dt+.003||amarelo)d.livre=true
    }else{
     limite=c.pare;
     causa=ocupado?'tráfego':'semáforo'
    }
   }
  }
  const restante=Math.max(0,limite-d.s);
  const max=Math.min(teto,Math.sqrt(2*b*restante));
  d.vel=Math.min(d.vel+3.85*dt,max);
  const delta=Math.min(restante,(anterior+d.vel)*.5*dt);
  d.s+=delta;
  if(limite-d.s<.0001){d.s=limite;d.vel=0}
  d.freio=d.vel<.2||d.vel<anterior-.001;
  d.espera=d.vel<.2?d.espera+dt:0;
  d.fase=restante<1&&d.vel<1.6?causa:'';
  if(c&&d.s>=c.livre){d.ix++;d.livre=false}
  if(v.dist-d.s<.0001){d.fim=true;d.pisca=0;d.vel=0;d.fase='chegada'}
  const pt=ponto(v,d.s);
  Object.assign(d,pt)
 }
 return {criar,planejar,ponto,corredor,reserva,avancar}
})();
