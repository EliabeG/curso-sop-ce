'use strict';
// Os 30 setores correspondem a parcelas em paralelo com o mesmo ΔTm.
// A crosta em remoção continua classificada como suja até a inspeção final do setor.
const modelo38=(()=>{
 const contratos=[
  {nome:'Piscina olímpica',chamada:'O primeiro treino começa ao amanhecer. Recupere o aquecimento da piscina.',area:8,delta:25,sujo:300,limpo:600,meta:90,min:5,agua:15},
  {nome:'Lavanderia do hospital',chamada:'A lavanderia precisa de mais água quente antes da troca de turno.',area:12,delta:20,sujo:200,limpo:700,meta:128,min:3,agua:13},
  {nome:'Central de vapor',chamada:'Um lote de tubos perdeu rendimento. Prepare a central para a próxima partida.',area:15,delta:16,sujo:250,limpo:1000,meta:210,min:2,agua:11}
 ];
 const fmt=v=>Number(v.toFixed(3)).toLocaleString('pt-BR',{maximumFractionDigits:3});
 const taxa=(c,n)=>((30-n)*c.sujo+n*c.limpo)*c.area*c.delta/30000;
 const ganho=(c,n)=>(taxa(c,n)-taxa(c,0))*c.min*60;
 const setor=(x,y)=>Math.abs(x)>2.4||Math.abs(y)>1.05?-1:Math.min(5,Math.max(0,Math.floor((x+2.4)/.8)))+6*Math.min(4,Math.max(0,Math.floor((1.05-y)/.42)));
 const centro=j=>({x:-2+(j%6)*.8,y:.84-Math.floor(j/6)*.42,z:.72});
 function criar(i){
  const c=contratos[i];
  return {i,c,n:0,limpeza:Array(30).fill(0),agua:c.agua,recargas:0,espera:0,gasto:0,erros:0,dicas:0,guia:false}
 }
 function lavar(d,dt,j,ligado){
  if(!(dt>0)||d.n===30)return false;
  if(d.espera>0){
   d.espera=Math.max(0,d.espera-dt);
   if(!d.espera)d.agua=d.c.agua;
   return false
  }
  if(!ligado)return false;
  const falta=j>=0&&j<30&&Number.isInteger(j)?1-d.limpeza[j]:0;
  const uso=Math.min(dt,d.agua,falta?falta*.3:Infinity);
  d.agua-=uso;d.gasto+=uso;
  let marcou=false;
  if(falta){
   d.limpeza[j]+=uso/.3;
   if(d.limpeza[j]>1-1e-8){d.limpeza[j]=1;d.n++;marcou=true}
  }
  if(d.agua<1e-8&&d.n<30){d.agua=0;d.recargas++;d.espera=1.6}
  return marcou
 }
 function conta(d,final){
  const {c,n}=d,a=taxa(c,0),b=taxa(c,n),plena=taxa(c,30),v=ganho(c,n);
  const op=final?[
   [v,''],[b*c.min*60,'Isso inclui o calor que já se transferia antes da limpeza. Use apenas o aumento da taxa.'],
   [(b-a)*c.min,'Você usou minutos diretamente. Para obter kJ a partir de kW, passe o intervalo para segundos.'],
   [b-a,'Esta é a diferença de potência em kW. Falta multiplicar pelo intervalo em segundos.']
  ]:[
   [a,''],[plena,'Esse valor corresponde ao trocador inteiramente limpo. Use o coeficiente com depósitos.'],
   [a*1000,'Esse resultado ainda está em watts. Cada kW equivale a 1.000 W.'],
   [c.sujo*c.area/1000,'Faltou multiplicar pela diferença média de temperatura.']
  ];
  const ordem=[0,1,2,3];
  for(let k=3;k>0;k--){const j=Math.floor(Math.random()*(k+1));[ordem[k],ordem[j]]=[ordem[j],ordem[k]]}
  return {final,op:ordem.map(k=>op[k]),correta:ordem.indexOf(0),tentadas:[],dica:false,
   unidade:final?'kJ':'kW',
   pergunta:final?'Em '+c.min+' min após religar, quanto calor extra será transferido em relação à condição inicial?':'Com todos os setores sujos, qual era a taxa de transferência de calor em operação?',
   pista:final?'Energia adicional = (taxa final − taxa inicial) × tempo. Use 1 kW = 1 kJ/s e 60 s por minuto.':'Multiplique U com depósitos pela área e pela diferença média de temperatura. Divida por 1.000 para obter kW.',
   solucao:final?'('+fmt(b)+' − '+fmt(a)+') kW × '+(60*c.min)+' s = '+fmt(v)+' kJ adicionais, se as duas taxas comparadas forem constantes.':
     'Q̇ = U A ΔTₘ = '+fmt(c.sujo)+' × '+c.area+' × '+c.delta+' = '+fmt(a*1000)+' W = '+fmt(a)+' kW.'}
 }
 const estrelas=d=>Number(taxa(d.c,d.n)>=d.c.meta)*(1+Number(!d.dicas&&!d.erros)+Number(!d.recargas&&d.n===30&&!d.guia));
 return {contratos,fmt,taxa,ganho,centro,setor,criar,lavar,conta,estrelas}
})();
