'use strict';
// OR-F01..03. Modelo editorial de uma carga uniforme em recipiente rígido.
// Energia em kJ, potência em kW, tempo em segundos do jogo, G em kW/K.
const cadeiaFria=(()=>{
 const ambiente=30,capacidade=10,G=.15,potencia=3,inicial=6,tolerancia=3;
 const contratos=[
  {nome:'Maré de luz',item:'Pigmento ciano',cop:2.4,energia:45,min:2,max:8,site:1,x:2.7,z:-162,cor:'#70faff',
   historia:'O painel do píer apagou. Lia precisa do primeiro pigmento para devolver as cores à baía antes da estreia.',fim:'A equipe do píer recebeu a primeira cor. Os ensaios da noite começaram.'},
  {nome:'O mural vivo',item:'Pigmento magenta',cop:2,energia:84,min:3,max:8,site:2,x:-147,z:-200,cor:'#ff8bd9',
   historia:'Os artistas do Mercado estão sem a tinta que reage à luz. A maleta reserva retira menos calor com a mesma potência elétrica.',fim:'O Mercado já pode terminar o mural. No hangar falta só uma cor.'},
  {nome:'Noite de estreia',item:'Pigmento âmbar',cop:1.8,energia:108,min:4,max:8,site:3,x:-300,z:-55,cor:'#ffbb65',
   historia:'O último lote vai para as carenagens dos drones. A faixa de temperatura é estreita e a refrigeração é a menos eficiente da frota.',fim:'O hangar liberou a decolagem. A cidade toda está de olhos no mar.'}
 ];
 function nova(id){
  return {lote:contratos[id],t:inicial,tempo:0,energia:contratos[id].energia,amb:0,retirada:0,fora:0,ligada:false};
 }
 const faixa=(l,t)=>t>=l.min-1e-9&&t<=l.max+1e-9;
 function taxa(l,t,on){return (G*(ambiente-t)-(on?potencia*l.cop:0))/capacidade}
 // Solução de C dT/dt = G(Ta − T) − COP P. Se faltar energia, subdivida
 // o intervalo no instante de corte. Integre também o tempo fora da faixa.
 function trecho(s,dt,p){
  if(!(dt>0))return;
  const l=s.lote,a=s.t,teq=ambiente-l.cop*p/G;
  const b=a+(teq-a)*-Math.expm1(-G*dt/capacidade);
  const cruzar=T=>-capacidade/G*Math.log((T-teq)/(a-teq));
  const fora=(m,baixo)=>{
   const out=t=>baixo?t<m:t>m;
   if(out(a)===out(b))return out(a)?dt:0;
   const u=Math.max(0,Math.min(dt,cruzar(m)));
   return out(a)?u:dt-u;
  };
  s.fora+=fora(l.min,true)+fora(l.max,false);
  const q=l.cop*p*dt;
  s.retirada+=q;s.amb+=capacidade*(b-a)+q;
  s.t=b;s.tempo+=dt;s.energia=Math.max(0,s.energia-p*dt);
 }
 function avancar(s,dt){
  const ativado=s.ligada?Math.min(dt,s.energia/potencia):0;
  trecho(s,ativado,potencia);trecho(s,dt-ativado,0);
  if(s.energia<1e-9){s.energia=0;s.ligada=false}
  return s;
 }
 function prever(id,segundos,on){
  const s=nova(id);s.ligada=on;return avancar(s,segundos)
 }
 const perdeu=s=>s.fora>tolerancia+1e-9;
 const aceita=s=>!perdeu(s)&&faixa(s.lote,s.t);
 return {ambiente,capacidade,G,potencia,inicial,tolerancia,contratos,nova,faixa,taxa,avancar,prever,perdeu,aceita};
})();
if(typeof module!=='undefined'&&module.exports)module.exports=cadeiaFria;
