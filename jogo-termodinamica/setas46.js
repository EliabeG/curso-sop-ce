'use strict';
// Rota Fria · manobras dos veículos civis. Distâncias de jogo em m e tempo em s.
// fx e fz formam a tangente da avenida, preservada até durante uma mudança.
// Um aumento da coordenada lateral significa direita em qualquer das quatro mãos.
const setas46=(()=>{
 const sinal=0.7,interno=2.60,externo=7.28,abs=Math.abs;
 const avante=(o,p)=>o.fx*p.x+o.fz*p.z;
 const lateral=(o,p)=>o.fx*p.z-o.fz*p.x;
 const base=p=>100*Math.round(p/100);
 const quadra=p=>p-100*Math.floor(p/100);
 const lado=(o,p,w)=>{if(o.fx)p.z=o.fx*w;else p.x=-o.fz*w};
 const angulo=(o,y)=>{o.ang=o.car.rotation.y=y};
 const mesmo=(o,b)=>o.fx===b.fx&&o.fz===b.fz;
 function luzAdiante(o,p,q){
  if(typeof malhaUrbana==='undefined')return null;
  const x=o.fx?p.x+(100-q)*o.fx:base(p.x),z=o.fz?p.z+(100-q)*o.fz:base(p.z);
  return malhaUrbana.sinal(x,z)
 }
 // O vão livre inclui a projeção do corpo na diagonal. A reserva se estende
 // do centro atual ao centro de destino. A faixa de origem é solta aos poucos.
 function alcance(o){
  const m=o.mudanca46;
  if(!m)return 1.15;
  const a=abs(o.ang-m.ang);
  return 1.15*Math.cos(a)+2.35*Math.sin(a)
 }
 function margem(o,b){
  if(!mesmo(o,b)||b.retorno)return Infinity;
  const p=o.car.position,a=b.car.position,d=avante(o,a)-avante(o,p);
  if(d<=0)return Infinity;
  const x=lateral(o,p),y=lateral(o,a);
  const tx=o.mudanca46?.fim??x,ty=b.mudanca46?.fim??y;
  const w=alcance(o)+alcance(b)+.16;
  if(Math.min(y,ty)>Math.max(x,tx)+w||Math.min(x,tx)>Math.max(y,ty)+w)return Infinity;
  return d-5.93
 }
 // Retângulo do usuário sobre os eixos da rua. u é o componente de
 // velocidade na direção do tráfego e l o componente para a direita.
 function projetar(o,p,ape){
  const a=p.yaw||0,u=-Math.sin(a)*o.fx-Math.cos(a)*o.fz;
  const l=Math.sin(a)*o.fz-Math.cos(a)*o.fx;
  return {u:u*(p.v||0),l:l*(p.v||0),x:lateral(o,p),s:avante(o,p),
   w:ape?.62:1.12*abs(u)+2.35*abs(l),r:ape?.62:2.35*abs(u)+1.12*abs(l)}
 }
 function vao(o,p,ape){
  const m=o.mudanca46,v=o.car.position,h=projetar(o,p,ape);
  const d=h.s-avante(o,v);
  if(d<=0||d>75)return Infinity;
  const w=lateral(o,v),raio=alcance(o)+h.w+.28;
  if(h.x>Math.max(w,m.fim)+raio||h.x<Math.min(w,m.fim)-raio)return Infinity;
  return d-h.r-3.25
 }
 function limite(o,player,walking,parked){
  if(!o.mudanca46)return Infinity;
  if(o.mudanca46.bloqueado)return 0;
  return Math.min(vao(o,player,walking),walking&&parked?vao(o,parked,false):Infinity)
 }
 // Distância mínima na frente e atrás. Para quem vem por trás, considerar
 // também a diferença de velocidade até o fim da manobra.
 function risco(d,v,b,seg){
  if(d>=0)return d<10.5+Math.max(0,v-b)*seg;
  return -d<10.5+Math.max(0,b-v)*seg
 }
 function planejar(o,traffic,player,walking,parked){
  if(o.retorno||o.mudanca46||o.compromisso||o.freando||o.speed<5||
     o.speed<o.v*.78||o.v>15)return null;
  const p=o.car.position,s=avante(o,p),q=quadra(s);
  const extensao=Math.max(18,o.v*2.4),tempo=sinal+extensao/o.v;
  // Folga para uma atualização de até 75 ms e para centrar a carroceria
  // antes da aproximação do próximo semáforo.
  if(q<19||q+o.v*(sinal+.16)+extensao>79)return null;
  const x=lateral(o,p),eixo=base(x),atual=x-eixo;
  const via=atual<4.9?interno:externo;
  if(abs(atual-via)>.29)return null;
  const fim=eixo+(via===interno?externo:interno);
  const luz=luzAdiante(o,p,q);
  if(luz&&(luz.faixa45||luz.fase!==2*o.eixo&&luz.fila?.[o.eixo]))return null;
  let alvo=null,dist=Infinity;
  for(const b of traffic){
   if(o===b||b.retorno||!mesmo(o,b))continue;
   const a=b.car.position,d=avante(o,a)-s;
   if(d>62||d< -46)continue;
   const w=lateral(o,a);
   if(abs(w-eixo)>10)continue;
   if(b.mudanca46)return null;
   // Nenhuma disputa pela linha de espera. Um carro parado no sinal
   // ou freando na metade seguinte da quadra não é um líder a ultrapassar.
   if(d>0&&q+d<88&&(b.espera>.05||b.freando||b.speed<3))return null;
   if(abs(w-fim)<2.8){
    if(risco(d,o.speed,Math.max(b.speed,b.v),tempo)||d>=0&&risco(d,o.v,b.speed,tempo))return null;
   }else if(abs(w-x)<1&&d>0&&d<dist){
    dist=d;alvo=b
   }
  }
  for(const a of walking&&parked?[player,parked]:[player]){
   const ape=walking&&a===player,h=projetar(o,a,ape),d=h.s-s;
   const w1=h.x+h.l*tempo,marg=h.w+1.8;
   const livre=Math.min(h.x,w1)>Math.max(fim,x)+marg||Math.max(h.x,w1)<Math.min(fim,x)-marg;
   if(livre||d< -Math.max(16,12+(h.u-o.speed)*tempo)||d>Math.max(43,12+(o.v-h.u)*tempo))continue;
   if(ape||abs(h.l)>.4||h.u<-.2)return null;
   if(abs(h.x-fim)<marg){
    if(risco(d,o.v,h.u,tempo)||risco(d,o.speed,h.u,tempo))return null
   }else if(d>0&&d<dist&&abs(h.x-x)<1&&abs(h.u)<.3){
    dist=d;alvo=a
   }else if(d>0&&d<dist)return null
  }
  if(!alvo||q+dist>76||dist>43||dist<9)return null;
  const civil=!!alvo.car,vel=civil?alvo.speed:0;
  // Para ultrapassar um carro em movimento, ele de fato precisa ser
  // mais lento. Para um obstáculo parado, sair totalmente da faixa
  // antes de atingir a distância de parada, mesmo sem redução inicial.
  if(civil&&(alvo.v>o.v-1.1||alvo.freando||dist>9+(o.v-vel)*6))return null;
  if(dist<6.3+(o.v-vel)*(sinal+.1+extensao/o.v*.72))return null;
  return {ang:o.ang,inicio:x,fim,alvo,extensao,seg:0,pisca:Math.sign(fim-x),
   partida:null,fase:0,bloqueado:false}
 }
 function cancelar(o){
  const m=o.mudanca46;if(!m)return;
  const p=o.retorno||o.car.position;
  lado(o,p,m.fase<.5?m.inicio:m.fim);
  angulo(o,m.ang);o.mudanca46=null
 }
 // Reavaliar o alvo durante o aviso e o espaço que será ocupado no
 // próximo passo. Uma entrada imprevista do jogador pode congelar o avanço.
 function perigo(o,h,w,largura){
  const m=o.mudanca46,p=o.car.position,d=h.s-avante(o,p),seg=m.partida===null?1.65:.42;
  const dist=d+seg*(h.u-o.speed);
  const x=h.x+h.l*seg;
  const min=Math.min(w,lateral(o,p)),max=Math.max(w,lateral(o,p));
  if(Math.min(h.x,x)>max+h.w+largura||Math.max(h.x,x)<min-h.w-largura)return false;
  return Math.min(d,dist)<h.r+2.86&&Math.max(d,dist)>-h.r-2.86
 }
 function passo(o,dt,traffic,player,walking,parked){
  const m=o.mudanca46;if(!m||!(dt>0))return;
  if(o.retorno){cancelar(o);return}
  const p=o.car.position,s=avante(o,p);
  m.seg+=dt;
  if(m.partida===null){
   if(m.alvo.retorno||o.speed<1.5){cancelar(o);return}
   if(m.seg<sinal)return;
   // O condutor ainda pode desistir no fim da sinalização.
   if(m.alvo.car&&m.alvo.freando||!m.alvo.car&&abs(m.alvo.v||0)>.5){cancelar(o);return}
   const restante=m.extensao/o.v;
   for(const b of traffic){
    if(b===o||b.retorno||!mesmo(o,b))continue;
    const a=b.car.position,d=avante(o,a)-s;
    if(abs(lateral(o,a)-m.fim)<2.8&&risco(d,o.speed,b.speed,restante)){
     cancelar(o);return
    }
   }
   for(const a of walking&&parked?[player,parked]:[player]){
    const h=projetar(o,a,walking&&a===player);
    if(abs(h.x-m.fim)<=h.w+1.85&&risco(h.s-s,o.speed,h.u,restante)){
     cancelar(o);return
    }
   }
   m.partida=s
  }
  // Curva de quinta ordem parametrizada pela distância real, não pelo
  // relógio. Em repouso não há deslocamento lateral. A posição, a tangente
  // e a curvatura coincidem com a pista reta nas duas extremidades.
  const u=Math.min(1,Math.max(0,(s-m.partida)/m.extensao));
  const dx=m.fim-m.inicio,w=m.inicio+dx*u*u*u*(10+u*(-15+6*u));
  const slope=dx*30*u*u*(1-u)*(1-u)/m.extensao,a=Math.atan(slope);
  const largura=1.21*Math.cos(a)+2.35*abs(Math.sin(a));
  m.bloqueado=perigo(o,projetar(o,player,walking),w,largura)||
    !!(walking&&parked&&perigo(o,projetar(o,parked,false),w,largura));
  if(m.bloqueado&&m.fase===0){cancelar(o);return}
  if(m.bloqueado)return;
  m.fase=u;lado(o,p,w);angulo(o,m.ang-a);
  if(u>=1){lado(o,p,m.fim);angulo(o,m.ang);o.mudanca46=null}
 }
 let leds=null,matriz=null;
 const ativos=[];
 function armar(traffic){
  if(leds)return leds;
  matriz=new T.Object3D();
  leds=new T.InstancedMesh(lente85(),new T.MeshBasicMaterial({
   color:0xffffff,vertexColors:true,toneMapped:false
  }),traffic.length*6);
  leds.name='Setas dos carros civis';leds.count=0;leds.frustumCulled=false;
  leds.instanceMatrix.setUsage(T.DynamicDrawUsage);
  // Os modos de fotografia/corrida podem esconder todos os carros
  // sem chamar moverTransito enquanto exibem outra câmera.
  leds.onBeforeRender=()=>{
   leds.count=ativos.every(o=>o.car.visible&&!o.retorno)?ativos.length*3:0
  };
  scene.add(leds);return leds
 }
 function lente85(){
  // Domo âmbar com núcleo claro e borda arredondada. Uma geometria para a frota.
  const g=new T.SphereGeometry(.5,16,10),p=g.attributes.position,c=[];
  for(let i=0;i<p.count;i++){
    const x=p.getX(i)*2,y=p.getY(i)*2,z=p.getZ(i)*2;
    const k=Math.min(1,Math.abs(z)*1.22)**2;
    c.push(.86+.14*k,.108+.52*k,.001+.059*k);
    p.setXYZ(i,Math.sign(x)*Math.pow(Math.abs(x),.61)*.5,y*.5,z*.5)
  }
  g.setAttribute('color',new T.Float32BufferAttribute(c,3));return g
 }
 const eixo85=new T.Vector3(1,0,0),dir85=new T.Vector3();
 function lampada(o,i,a,b,h,p){
  // Dois pontos da lente acompanham inclusive a torção da chapa.
  const seg=v=>frota85.sinal(o,v[0],v[1],v[2])||{x:v[0],y:v[1],z:v[2]};
  const u=seg(a),v=seg(b);
  dir85.set(v.x-u.x,v.y-u.y,v.z-u.z);
  matriz.scale.set(dir85.length()+.013,h,p);
  matriz.quaternion.setFromUnitVectors(eixo85,dir85.normalize()).premultiply(o.car.quaternion);
  matriz.position.set((u.x+v.x)*.5,(u.y+v.y)*.5,(u.z+v.z)*.5).applyQuaternion(o.car.quaternion).add(o.car.position);
  matriz.updateMatrix();leds.setMatrixAt(i,matriz.matrix)
 }
 function encaixe85(o,s,i){
  const t=o.car.userData.f56,prox=t.tipo>1;
  const f=(x,y)=>[x*s,t.farol+y,frota85.ponta(t.tipo,x,-2.201)-.064];
  const r=(x,y)=>[x*s,t.lanterna+y,frota85.ponta(t.tipo,x,2.183)+.058];
  lampada(o,i,f(.741,.024),f(.817,.009),.036,.024);
  lampada(o,i+1,r(prox?.719:.674,.014),r(.835,.008),.037,.027);
  lampada(o,i+2,[1.106*s,t.farol+.219,-.989],[1.132*s,t.farol+.216,-.91],.025,.022)
 }
 function sinalizar(traffic,dt){
  if(!leds)return;
  ativos.length=0;
  for(const o of traffic){
   const m=o.mudanca46;
   if(o.retorno||!o.car.visible)continue;
   const alerta=typeof frota85==='undefined'?null:frota85.pisca(o);
   if(alerta===null?(!m||m.seg%.65>.36):!alerta)continue;
   for(const s of alerta?[-1,1]:[m.pisca]){
   const i=ativos.length*3;
   encaixe85(o,s,i);
   ativos.push(o)
   }
  }
  leds.count=ativos.length*3;leds.visible=leds.count>0;
  if(leds.visible)leds.instanceMatrix.needsUpdate=true
 }
 return {planejar,armar,passo,limite,margem,sinalizar,cancelar}
})();
