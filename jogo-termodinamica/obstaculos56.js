'use strict';
// Orla Térmica · E1 · QA-09 · r56 · Contornos de circulação em metros.
// w e d são dimensões integrais alinhadas a X e Z globais. h mede a peça.
// O registro não acrescenta o raio da pessoa nem altera a física do veículo.
const obstaculos56=(()=>{
 const fixos=[];
 function incluir(tipo,x,z,w,d,h){
  fixos.push({x,z,w,d,h,tipo})
 }
 // As hastes octogonais ficam um pouco além do passeio das avenidas.
 for(const p of malha56.passagens)for(const s of [-1,1]){
  const v=s*33.248,u=malha56.curva(p,v)-s*(p.raio+.54);
  const a=malha56.global(p,u,v);
  incluir('placa',a.x,a.z,.158,.158,3.02)
 }
 // Mesas, cadeiras, vasos e balcões dos três terraços de rua.js.
 // O ombrelone é livre por baixo. Seu mastro tem uma sapata própria.
 for(const [x,z] of [[-16.72,67],[-116.72,-33],[-216.72,167]]){
  incluir('mesa',x,z+4.25,.992,.992,.79);
  incluir('mastro',x-.56,z+4.25,.474,.474,2.45);
  incluir('cadeira',x-.069,z+3.453,.57,.62,.92);
  incluir('cadeira',x+.07,z+5.047,.54,.58,.92);
  incluir('balcao',x-.15,z-4.09,2.052,.746,1.04);
  for(const [u,v,h] of [[.382,-5.89,.975],[-.153,6.077,.861],[-.594,-2.397,.652]])
   incluir('vaso',x+u,z+v,.56,.56,.48+.62*h)
 }
 // O colisor acompanha o trecho do fuste ao alcance de quem passa.
 // Os vasos plantados sobre o concreto já estão incluídos na jardineira.
 // O canteiro de uma planta baixa acompanha somente o miolo das folhas.
 const porte={
  coqueiro:[.48,8.43],carnauba:[.42,6.72],castanhola:[.69,6.96],
  flamboyant:[.69,4.8],ipe:[.69,5.74],macico:[.72,.57],bromelia:[.52,.68]
 };
 function inventario(){
  const dados=fixos.map(o=>({...o}));
  for(const o of flora56.inventario()){
   if(o.origem==='vaso')continue;
   const [l,h]=porte[o.tipo],d=l*o.porte;
   dados.push({x:o.x,z:o.z,w:d,d,h:h*o.porte,tipo:o.tipo==='macico'||o.tipo==='bromelia'?'arbusto':'arvore'})
  }
  return dados
 }
 // Um pedestre espera na borda próxima. Quem já entrou na faixa segue
 // até a outra borda. Passar pela avenida em paralelo não fecha a rampa.
 function ceder(x,z,sentido,eixo,carro){
  const lateral=eixo?z:x,frente=eixo?x:z;
  for(const a of malha56.acessos){
   if(a.eixo!==eixo)continue;
   const recuo=(lateral-a.rua)*a.s-10;
   if(recuo<0||recuo>5.2)continue;
   const falta=sentido*(a.v-frente)-a.largura*.5;
   if(falta<.42||falta>1.44)continue;
   const u=(eixo?carro.x:carro.z)-a.v;
   if(Math.abs(u)>a.largura*.5+1.08)continue;
   const d=((eixo?carro.z:carro.x)-a.rua)*a.s-10;
   if(d< -2.8||d>10.7)continue;
   if(d<.04&&Math.abs(eixo?Math.cos(carro.yaw):Math.sin(carro.yaw))<.42)continue;
   if(Math.abs(carro.v)>.045||Math.abs(d-recuo)<2.77)return true
  }
  return false
 }
 return {incluir,inventario,ceder}
})();
