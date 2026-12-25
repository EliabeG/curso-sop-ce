'use strict';
const operacao33=(()=>{
 const M=balanco33,h=1/120,lim=(v,a,b)=>Math.max(a,Math.min(b,v));
 function criar(i,rodada=null,suv=false){
  const s=rodada||M.iniciar(i),t=s.t;
  const p={x:t.inicio[0],z:t.inicio[1],v:0,yaw:0,giro:0,metros:0,freio:false};
  const d={s,p,suv:suv&&!!s.rev,indice:s.rev?-1:0,alvoX:0,alvoY:2.85,mira:M.mirar(0,2.85),tempo:0,tempoRua:0,longe:0,
   pacotes:[],borrifo:[],atingido:-1,resto:0,fase:'rua',trava:false,batida:0,choques:0,evento:null};
  function estacionar(){
   d.fase='jato';d.trava=true;d.resto=0;
   Object.assign(p,{x:t.x,z:t.z+M.distancia,yaw:0,giro:0,v:0,freio:true})
  }
  function livre(x,z){
   if(x>8.4||x< -408.4||Math.abs(z)>308.4)return false;
   return Math.abs(x-100*Math.round(x/100))<7.76||Math.abs(z-100*Math.round(z/100))<7.76
  }
  function dirigir(a){
   d.tempoRua+=h;
   const gas=a.frente,freio=a.parar||gas*p.v<0;
   p.freio=freio;
   p.giro+=(a.lado-p.giro)*.075;
   if(freio||!gas)p.v=Math.sign(p.v)*Math.max(0,Math.abs(p.v)-h*(freio?15.3:3.8));
   else p.v=lim(p.v+h*(gas>0?(d.suv?12.8:8.5)-.009*p.v*p.v:-5),-9,d.suv?34:28);
   const ang=p.yaw+p.giro*Math.sign(p.v)*h*Math.min(d.suv?1.65:1.42,Math.abs(p.v)*.166,(d.suv?26:22)/(Math.abs(p.v)+1));
   const ux=-Math.sin(ang),uz=-Math.cos(ang),passo=p.v*h;
   const x=p.x+ux*passo,z=p.z+uz*passo;
   let ok=true;
   for(const l of [-2.15,0,2.15])if(!livre(x+ux*l,z+uz*l))ok=false;
   // Auxílio em manobra apertada. Na ré lenta, experimente esterçar antes de
   // bloquear o veículo pela quina de uma calçada. Mantém o teste dos dois eixos.
   if(!ok&&gas<0&&p.v<0&&Math.abs(p.v)<4){
    for(const curva of [.35,-.35,.7,-.7,1,-1]){
     const rumo=p.yaw+curva*passo*.205;
     const a=-Math.sin(rumo),b=-Math.cos(rumo);
     if([-2.15,0,2.15].every(l=>livre(p.x+a*(l+passo),p.z+b*(l+passo)))){
      p.yaw=rumo;p.x+=a*passo;p.z+=b*passo;p.metros+=passo;d.longe-=passo;p.giro=curva;return
     }
    }
   }
   if(ok){
    p.x=x;p.z=z;p.yaw=ang;p.metros+=passo;d.longe+=Math.abs(passo)
   }else{
    if(d.batida<=d.tempo&&Math.abs(p.v)>2){d.batida=d.tempo+.86;d.choques++}
    p.v*=-.14
   }
   if(Math.abs(p.x-t.x)<=8.1&&p.z-t.z<=16&&p.z-t.z>=-9)estacionar()
  }
  function apontar(x,y){
   if(Number.isFinite(x)&&Number.isFinite(y)){
    d.alvoX=lim(x,-6.25,6.25);d.alvoY=lim(y,.35,6.1)
   }
  }
  function jato(a,evento){
   if(!a.abrir)d.trava=false;
   if(a.lado||a.frente)apontar(d.alvoX-a.lado*h*5.7,d.alvoY+a.frente*h*4.7);
   const alvo=M.mirar(d.alvoX,d.alvoY);
   if(Math.abs(d.mira.p.x-alvo.p.x)+Math.abs(d.mira.p.y-alvo.p.y)>.002){
    const novo=(x,y)=>x+lim(y-x,-h*.91,h*.91);
    d.mira=M.voo(novo(d.mira.az,alvo.az),novo(d.mira.alt,alvo.alt))
   }
   if(a.abrir&&!d.trava&&d.indice>=0)d.pacotes.push({traj:d.mira,inicio:d.tempo,dose:s.doses[d.indice],etapa:s.concluidos});
   d.atingido=-1;
   let n=0;
   for(const parte of d.pacotes){
    if(d.tempo-parte.inicio+1e-9<parte.traj.tempo){d.pacotes[n++]=parte;continue}
    const {p,k}=parte.traj;
    if(s.fim)continue;
    const r=s.rev?revanche34.aplicar(s,k,parte,h):M.aplicar(s,k,parte.dose,h);
    if(d.borrifo.length===0||d.tempo-d.borrifo.at(-1).tempo>=.022)d.borrifo.push({p,tempo:d.tempo});
    if(r==='resfriar')d.atingido=k;
    if(r==='rever'||r==='pronto'||r==='fim'){
     const anterior=d.evento;
     d.evento={k,r,dose:parte.dose,ate:d.tempo+(r==='rever'?2.7:1.5)};
     if(!anterior||anterior.k!==k||anterior.r!==r||anterior.ate<d.tempo)evento(d.evento)
    }
    if(r==='pronto'||r==='fim'){
     d.trava=true;
     if(s.rev)d.indice=-1
    }
    if(r==='fim'){d.fase='festa';d.festa=d.tempo}
   }
   d.pacotes.length=n;
   while(d.borrifo.length&&d.tempo-d.borrifo[0].tempo>.68)d.borrifo.shift()
  }
  function passo(dt,a,evento=()=>{}){
   if(!Number.isFinite(dt)||dt<=0)return;
   d.resto+=Math.min(dt,.12);
   while(d.resto>=h-1e-11){
    d.resto-=h;d.tempo+=h;
    if(d.fase==='rua')dirigir(a);
    else if(d.fase==='jato')jato(a,evento);
    else if(d.fase==='festa'){
     d.pacotes.length=0;d.atingido=-1;
     if(d.tempo-d.festa>=1.36)d.fase='fim'
    }
   }
  }
  return {d,estacionar,apontar,passo}
 }
 return {criar}
})();
