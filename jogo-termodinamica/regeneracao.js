'use strict';
// OR-R01..03. Banco didático separado do fluido do motor e da maleta.
// v em m/s, massa em kg, energia em kJ e grandezas térmicas em °C, K e s.
const regeneracao=(()=>{
 const massa=1500,eta=.70,maximo=600,C=5,Ta=30,limite=70;
 const torres=[
  {nome:'Calçadão',z:141,x:2.55,custo:210,cor:'#62e7ff',voz:'A praia ficou sem sinalização. Traga energia para as luzes do calçadão.'},
  {nome:'Píer da roda',z:-39,x:2.55,custo:315,cor:'#f9a3ff',voz:'Já vemos a praia! Agora precisamos acender a passagem do píer.'},
  {nome:'Farol do norte',z:-240,x:2.55,custo:420,cor:'#ffbb62',voz:'Falta a última torre. Com o conversor quente, use Q para ventilar.'}
 ];
 const criar=()=>({tempo:0,t:Ta,pico:Ta,estoque:0,entrada:0,recuperada:0,calor:0,dissipado:0,usada:0,freando:0,ventilando:0,etapa:0});
 const cinetica=v=>massa*v*v/2000;
 const G=(chuva,ventilar)=>.10+(chuva?.10:0)+(ventilar?1:0);
 const resfriar=(t,dt,chuva,ventilar)=>Ta+(t-Ta)*Math.exp(-G(chuva,ventilar)*dt/C);
 // A queda de energia cinética só é elegível com o freio elétrico.
 function partilha(vi,vf,estoque){
  const entrada=Math.max(0,cinetica(vi)-cinetica(vf));
  const eletrica=Math.min(eta*entrada,Math.max(0,maximo-estoque));
  return {entrada,eletrica,calor:entrada-eletrica};
 }
 function passo(s,dt,vi,vf,gerou,ventilar){
  const a=gerou?partilha(vi,vf,s.estoque):null;
  // Pulso de energia no meio do subpasso, com resfriamento exato em cada metade.
  const antes=resfriar(s.t,dt/2,true,ventilar),depois=antes+(gerou?a.calor/C:0);
  const fim=resfriar(depois,dt/2,true,ventilar);
  s.pico=Math.max(s.pico,depois);s.dissipado+=C*((s.t-antes)+(depois-fim));
  s.tempo+=dt;s.t=fim;
  if(ventilar)s.ventilando+=dt;
  if(gerou){
   s.entrada+=a.entrada;s.estoque+=a.eletrica;s.recuperada+=a.eletrica;
   s.calor+=a.calor;s.freando+=dt;
  }
 }
 const temEnergia=s=>!!torres[s.etapa]&&s.estoque>=torres[s.etapa].custo-1e-9;
 const frio=s=>s.t<=limite+1e-9;
 function conectar(s){
  if(!temEnergia(s)||!frio(s))return false;
  const consumo=torres[s.etapa++].custo;
  s.estoque=Math.max(0,s.estoque-consumo);s.usada+=consumo;
  return true;
 }
 const necessario=s=>torres[s.etapa]?Math.sqrt(Math.max(0,torres[s.etapa].custo-s.estoque)*2000/(massa*eta)):0;
 return {torres,criar,massa,eta,maximo,C,Ta,limite,cinetica,partilha,G,resfriar,passo,temEnergia,frio,conectar,necessario};
})();
if(typeof module!=='undefined'&&module.exports)module.exports=regeneracao;
