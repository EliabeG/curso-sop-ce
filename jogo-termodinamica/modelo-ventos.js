'use strict';
// E1 • Bancada editorial de ar-padrão. Estações 1 → 2 → 2R → 3 → 4 → 4R → 1.
// Sem perda de pressão no recuperador ou nos trocadores externos. Potências em kW.
const modeloVentos=(()=>{
 const fatores=[1.2,1.5,2],topos=[900,1080,1260,1440],entrada=300,vazao=5,cp=1,k=1.4,efetividade=.75;
 const armazenamento='orla-central-ventos-1';
 const fmt=(n,d=1)=>n.toFixed(d).replace(/(\.\d*?)0+$/,'$1').replace(/\.$/,'').replace('.',',');
 const medidores={p:['Potência líquida','kW'],c:['Compressor','kW'],q:['Calor externo','kW'],r:['Calor recuperado','kW'],eta:['Rendimento','%']};
 const postos=['Compressor','Aquecedor','Recuperador'];
 const dados=[
  ['O cais desperta','A primeira balsa precisa de energia. Regule a compressão sem gastar toda a potência no próprio compressor.',0,[-1,0,0],[0,0,0],[['p','≥',700],['c','≤',900]],'t2','Temperatura na saída do compressor, antes de recuperar calor','K',
   'O módulo mostra o fator térmico a. Para o compressor isentrópico, multiplique a temperatura absoluta de entrada por esse fator.',
   'Uma razão de pressão usa pressões absolutas. Na compressão isentrópica, o ar sai mais quente. Uma compressão isotérmica manteria T constante.',['AV58','CR58','Q27']],
  ['Última travessia','A balsa está no canal. Aumente o aquecimento até alimentar a iluminação da doca e os guinchos.',1,[1,-1,0],[1,0,0],[['p','=',1350]],'t','Potência bruta da turbina','kW',
   'Some o consumo do compressor à potência líquida ou calcule a queda de entalpia por segundo na turbina.',
   'A potência da turbina também sustenta o próprio compressor. O saldo líquido é menor.',['Q11','AV50','CR50']],
  ['A conta da doca','O cais pede a mesma potência com menos calor externo. Descubra o que ainda dá para aproveitar na descarga.',2,[1,1,-1],[1,1,0],[['p','=',1050],['q','≤',2200]],'r','Taxa de calor recuperado internamente','kW',
   'Multiplique 75% da diferença positiva entre T4 e T2 pela vazão e pelo calor específico.',
   'O recuperador pré-aquece o ar comprimido. Mantendo as temperaturas extremas e as pressões, poupamos calor externo sem mudar o trabalho líquido.',['AV53','CR53','AV52','CR52']],
  ['Rádio do farol','A névoa está fechando. O rádio e o farol precisam de potência com um limite de aquecimento. O recuperador está em manutenção.',0,[-1,-1,0],[1,2,0],[['p','≥',1200],['q','≤',2600]],'t4','Temperatura na saída da turbina, antes do recuperador','K',
   'A expansão isentrópica usa a mesma razão de pressões da compressão, em sentido inverso. Divida T3 por a.',
   'No ciclo ideal, a razão T3/T4 é igual a T2/T1. Perdas reais alterariam essa relação.',['AV51','CR51','AV49','CR49']],
  ['Janela de calor','A oficina do farol trouxe o recuperador de volta. Aproveite o calor de escape para manter a sala de rádio no ar.',2,[-1,-1,1],[0,0,1],[['p','≥',700],['q','≤',1750],['r','>',0]],'t2r','Temperatura após recuperar calor, antes do aquecedor','K',
   'A corrente fria sai com T2 mais 75% da diferença positiva entre T4 e T2.',
   'Em um trocador com as mesmas taxas de capacidade térmica, a elevação de temperatura do ar frio é igual à queda do quente.',['AV53','CR53','Q29']],
  ['Fluxo invertido','O cais reduziu a demanda. Mantenha o modo automático e descubra se ainda há calor útil no escape ao baixar a potência.',1,[2,-1,1],[2,3,1],[['p','=',750],['r','=',0]],'rej','Taxa de calor rejeitado ao ambiente, em módulo','kW',
   'O ciclo volta ao estado inicial. Subtraia a potência líquida do calor externo recebido por segundo.',
   'Se T4 não supera T2, a automação contorna o recuperador. Forçar a troca nesse caso não pré-aqueceria o ar comprimido.',['AV48','CR48','AV55','CR55','AV53']],
  ['Sinal de largada','A equipe reduz a carga permitida no compressor. Faça a largada da regata caber no novo limite.',0,[-1,-1,-1],[2,1,0],[['p','≥',900],['c','≤',350],['q','≤',2300]],'frac','Parcela da potência bruta consumida pelo compressor','%',
   'Divida o consumo do compressor pela potência da turbina e multiplique por 100.',
   'Essa parcela mede quanto do trabalho bruto volta para o compressor. O rendimento térmico compara o saldo líquido com o calor externo.',['AV50','CR50','AV52','CR52']],
  ['Noite de regata','Os refletores acenderam. Escolha entre mais compressão e mais aquecimento sem ultrapassar a cota de calor.',1,[-1,-1,-1],[2,2,1],[['p','≥',1650],['q','≤',3100]],'w','Trabalho líquido específico do ciclo','kJ/kg',
   'Divida a potência líquida pela vazão mássica de ar. Um quilowatt equivale a um quilojoule por segundo.',
   'Sem recuperação, η = 1 − 1/a. Com recuperação, divida a potência líquida pela taxa de calor externo. O trabalho específico continua sendo o saldo de potência por unidade de vazão mássica.',['AV57','CR57','AV63','CR63']],
  ['Costa acesa','A frota está voltando para casa. Assuma a carga das três áreas e mantenha a potência durante os 45 minutos da chegada.',2,[-1,-1,-1],[1,3,1],[['p','≥',2100],['q','≤',3800]],'energia','Energia líquida entregue em 45 min, a potência constante','kWh',
   'Multiplique a potência líquida pelo tempo em horas. Despreze perdas entre o eixo e a rede.',
   'Energia é potência integrada no tempo. O despacho final adota conversão ideal entre o eixo e a rede da cidade.',['AV56','CR56','Q15']]
 ];
 const casos=dados.map(([nome,fala,posto,trava,inicio,metas,campo,pergunta,un,dica,comentario,ids],i)=>({i,nome,fala,posto,trava,inicio,metas,campo,pergunta,un,dica,comentario,ids}));
 const opcoes=[fatores,topos,[0,1]];
 function valido(config,c){
  return Array.isArray(config)&&config.length===3&&opcoes.every((o,i)=>Number.isInteger(config[i])&&config[i]>=0&&config[i]<o.length&&(!c||c.trava[i]===-1||config[i]===c.trava[i]))
 }
 function calcular(config){
  if(!valido(config))return null;
  const [i,j,modo]=config,a=fatores[i],rp=a**(k/(k-1)),t1=entrada,t2=a*t1,t3=topos[j],t4=t3/a;
  const capacidade=vazao*cp,ganho=modo?efetividade*Math.max(0,t4-t2):0,t2r=t2+ganho,t4r=t4-ganho;
  const c=capacidade*(t2-t1),t=capacidade*(t3-t4),r=capacidade*ganho,p=t-c,q=capacidade*(t3-t2r),rej=capacidade*(t4r-t1);
  return {a,rp,t1,t2,t3,t4,t2r,t4r,c,t,r,p,q,rej,eta:100*p/q,frac:100*c/t,w:p/vazao,energia:p*45/60}
 }
 function cumpre(valor,sinal,meta){
  return sinal==='='?valor===meta:sinal==='≥'?valor>=meta:sinal==='≤'?valor<=meta:sinal==='>'&&valor>meta
 }
 const atende=(c,config)=>!!c&&valido(config,c)&&c.metas.every(([key,sinal,meta])=>cumpre(calcular(config)[key],sinal,meta));
 function numero(v){
  const s=String(v??'').trim();if(!/^\d{1,7}(?:[.,]\d{1,3})?$/.test(s))return null;
  return Number(s.replace(',','.'))
 }
 function conferir(c,config,v){
  if(!atende(c,config))return 'ajuste';
  const n=numero(v);
  return n===null?'formato':n===calcular(config)[c.campo]?'certo':'rever'
 }
 function conta(c,d){
  const f=fmt;
  return [
   'T2 = a × T1 = '+f(d.a)+' × 300 = '+f(d.t2)+' K',
   'Pt = P + Pc = '+f(d.p)+' + '+f(d.c)+' = '+f(d.t)+' kW',
   d.r===0?'Sem troca interna, Qr = 0 kW':'Qr = 5 × 1 × 0,75 × ('+f(d.t4)+' − '+f(d.t2)+') = '+f(d.r)+' kW',
   'T4 = T3 / a = '+f(d.t3)+' / '+f(d.a)+' = '+f(d.t4)+' K',
   d.r===0?'Sem troca interna, T2R = T2 = '+f(d.t2)+' K':'T2R = '+f(d.t2)+' + 0,75 × ('+f(d.t4)+' − '+f(d.t2)+') = '+f(d.t2r)+' K',
   'Qs = Qe − P = '+f(d.q)+' − '+f(d.p)+' = '+f(d.rej)+' kW',
   '100 × Pc / Pt = 100 × '+f(d.c)+' / '+f(d.t)+' = '+f(d.frac)+'%',
   'w = P / ṁ = '+f(d.p)+' / 5 = '+f(d.w)+' kJ/kg',
   'E = P × Δt = '+f(d.p)+' × (45 / 60) = '+f(d.energia)+' kWh'
  ][c.i]
 }
 function historico(acesso=()=>localStorage){
  let itens=[],local=true;
  try{
   const salvo=JSON.parse(acesso().getItem(armazenamento)||'[]');
   if(Array.isArray(salvo))itens=casos.map((c,i)=>{
    const x=salvo[i];
    return x&&Number.isFinite(x.n)&&conferir(c,x.config,x.n)==='certo'&&typeof x.direto==='boolean'?{config:[...x.config],n:x.n,direto:x.direto}:null
   })
  }catch{local=false}
  function lista(){return casos.map((_,i)=>itens[i]?{...itens[i],config:[...itens[i].config]}:null)}
  function ler(){
   const registros=lista();
   return {registros,local,total:registros.filter(Boolean).length,diretos:registros.filter(x=>x?.direto).length}
  }
  function registrar(i,config,v,direto){
   if(!Number.isInteger(i)||conferir(casos[i],config,v)!=='certo')return false;
   if(!itens[i])itens[i]={config:[...config],n:numero(v),direto:direto===true};
   try{acesso().setItem(armazenamento,JSON.stringify(lista()));local=true}catch{local=false}
   return true
  }
  return {ler,registrar}
 }
 return {casos,fatores,topos,postos,medidores,fmt,calcular,valido,cumpre,atende,conferir,conta,historico,armazenamento}
})();
if(typeof module==='object'&&module.exports)module.exports=modeloVentos;
