'use strict';
// Pórtico do Jandaíra. As letras definem posições no convés. O guindaste não recebe o gabarito.
const ponte32=(()=>{
 const suave=t=>t*t*(3-2*t);
 function criar(letras,inicial,reduzido){
  const pos=letras.map((_,i)=>(i-(letras.length-1)/2)*(letras.length===2?6:3));
  const d={fase:'escolha',i:Math.max(0,letras.indexOf(inicial)),vx:0,ang:0,omega:0,z:-.99,y:3.6,t:0,etapa:0};
  d.x=d.destino=pos[d.i];
  const raio=.22;
  const firme=()=>Math.abs(d.x-d.destino)<.04&&Math.abs(d.vx)<.12&&Math.abs(d.ang)<.042;
  function mirar(i){
   if(!Number.isInteger(i)||d.fase!=='escolha'||i<0||i>=letras.length)return;
   d.i=i;d.destino=pos[i]
  }
  function mover(sentido){
   if(sentido!==1&&sentido!==-1)return;
   if(d.fase==='escolha')mirar(d.i+sentido);
   if(d.fase==='levar')d.destino=Math.max(-6,Math.min(6,d.destino+1.5*sentido))
  }
  function alinhar(){if(d.fase==='levar')d.destino=d.alvo}
  function acionar(){
   if(!firme())return;
   if(d.fase==='escolha'){
    d.fase='enganchar';d.alvo=pos[d.i]>0?-4.5:4.5;d.etapa=0
   }else if(d.fase==='levar'&&Math.abs(d.destino-d.alvo)<raio){
    d.fase='baixar';d.etapa=0
   }
  }
  function passo(dt){
   if(!Number.isFinite(dt)||dt<=0)return;
   const h=1/120;
   while(dt>1e-8){
    const k=Math.min(h,dt);dt-=k;d.t+=k;d.etapa+=k;
    const delta=d.destino-d.x;
    const a=Math.max(-39,Math.min(39,136*delta-21*d.vx));
    d.vx=Math.max(-9,Math.min(9,d.vx+k*a));d.x+=k*d.vx;
    if(reduzido){d.x=d.destino;d.vx=0}
    else{
     d.omega+=(-27*Math.sin(d.ang)-6.8*d.omega-a*.295)*k;
     d.ang=Math.max(-.215,Math.min(.215,d.ang+k*d.omega))
    }
    const t=d.etapa*(reduzido?5:1);
    if(d.fase==='enganchar'){
     d.y=3.6-1.99*suave(Math.min(1,t/.55));
     if(t>=.55){d.fase='içar';d.etapa=0}
    }else if(d.fase==='içar'){
     d.y=1.61+1.99*suave(Math.min(1,t/.57));
     d.z=-.99+2.58*suave(Math.min(1,Math.max(0,(t-.44)/.57)));
     if(t>=1.01){d.fase='levar';d.etapa=0}
    }else if(d.fase==='baixar'){
     d.y=3.6-1.96*suave(Math.min(1,t/.63));
     if(t>=.63){d.fase='pronto';d.etapa=0}
    }else if(d.fase==='pronto')d.y=1.64+1.96*suave(Math.min(1,t/.52))
   }
  }
  return {d,pos,letras,mirar,mover,alinhar,acionar,passo,firme,
   pode:()=>firme()&&(d.fase==='escolha'||d.fase==='levar'&&Math.abs(d.destino-d.alvo)<raio)}
 }
 return {criar}
})();
