'use strict';
// Suplemento do Q23 · dados nominais de exercício. kJ/kg, kW, kg/s.
// A escolha calibra a bancada de treino. Não atuamos na válvula real.
const ciclo50=(()=>{
 const fichas=[
  ['Mercado do cais','Uma nova carga de pescado chegou. Confira a linha de frio antes de liberar a câmara.',400,450,250,18,'Q10'],
  ['Arquivo municipal','Os servidores do arquivo voltaram a operar. A sala precisa da capacidade total de refrigeração.',420,460,260,24,'Q23'],
  ['Ginásio da orla','A final de vôlei começa ao anoitecer. Ligue a climatização dos vestiários e recupere o calor.',390,450,270,24,'Q17']
 ];
 const num=n=>Number(n.toFixed(4)).toString().replace('.',',');
 function perfil(i){
  const [nome,caso,h1,h2,h3,carga,estudo]=fichas[i];
  const h4=h3,frio=h1-h4,eixo=h2-h1,fluxo=carga/frio,pot=fluxo*eixo,cop=frio/eixo,quente=fluxo*(h2-h3);
  return {i,nome,caso,h1,h2,h3,carga,estudo,h4,frio,eixo,fluxo,pot,cop,quente}
 }
 const hip='Modelo didático em regime permanente. Uma vazão, sem perdas nas linhas e com variações cinética e potencial desprezíveis. Válvula e compressor adiabáticos. Só há trabalho além do de escoamento no eixo do compressor. Só há calor no evaporador e no condensador. Potências em módulo. Os volantes calibram o simulador. Os estados indicados são dados do problema.';
 function etapas(p){
  const {h1,h2,h3,h4,frio,eixo,fluxo,carga,pot}=p;
  return [
   {nome:'Expansão',codigo:'h₄',un:'kJ/kg',min:180,max:340,pulo:10,valor:h4,ini:[210,310,200][p.i],
    meta:'Calibre a entalpia na saída da válvula.',
    dados:['Entrada h₃',h3+' kJ/kg','Válvula','Adiabática'],
    pista:'Uma entrada e uma saída, sem calor nem trabalho. Despreze as variações cinética e potencial. O que se conserva?',
    erro:'A queda de pressão não fixa uma queda de entalpia. Confira o balanço da válvula sem trabalho nem calor.',
    conta:'h₄ = h₃ = '+h4+' kJ/kg. A pressão cai. A temperatura pode mudar e a entropia pode aumentar.'},
   {nome:'Evaporador',codigo:'ṁ',un:'kg/s',min:5,max:26,pulo:1,escala:100,valor:fluxo,ini:[8,21,12][p.i],
    meta:'Ajuste a vazão para atender à carga.',
    dados:['Carga de frio',carga+' kW','h₄ → h₁',h4+' → '+h1+' kJ/kg'],
    pista:'Cada kg retira h₁ − h₄ do ambiente frio. Divida a carga em kJ/s por essa diferença em kJ/kg.',
    erro:'No evaporador, use a diferença de entalpia da saída para a entrada. A carga de frio está em kJ/s.',
    conta:'Cada kg retira '+h1+' − '+h4+' = '+frio+' kJ. Vazão = '+carga+' ÷ '+frio+' = '+num(fluxo)+' kg/s.'},
   {nome:'Compressor',codigo:'P',un:'kW',min:1,max:17,pulo:1,valor:pot,ini:[10,3,7][p.i],
    meta:'Selecione a potência de eixo necessária.',
    dados:['Vazão',num(fluxo)+' kg/s','h₁ → h₂',h1+' → '+h2+' kJ/kg'],
    pista:'O eixo fornece energia. Multiplique a vazão por h₂ − h₁. O produto de kg/s por kJ/kg dá kW.',
    erro:'Use o ganho de entalpia no compressor. A potência pedida é a de eixo, sem incluir perdas elétricas.',
    conta:'O eixo fornece '+h2+' − '+h1+' = '+eixo+' kJ/kg. Potência = '+num(fluxo)+' × '+eixo+' = '+num(pot)+' kW.'}
  ]
 }
 function retorno(p,k,n){
  const s=etapas(p)[k],v=n/(s.escala||1),ok=Math.abs(s.valor-v)<1e-8;
  if(ok)return {ok,texto:s.conta};
  const motivo=k===0?'Erro de leitura de '+num(Math.abs(v-p.h4))+' kJ/kg.':
    k===1?'Com essa vazão, a capacidade seria '+num(v*p.frio)+' kW.':
    (v>p.pot?'Excesso':'Déficit')+' de '+num(Math.abs(v-p.pot))+' kW em relação ao eixo exigido.';
  return {ok,texto:motivo+' '+s.erro}
 }
 function prova(p){
  const {carga,pot,cop,quente}=p;
  const resumo='COP de refrigeração = '+carga+' ÷ '+num(pot)+' = '+num(cop)+'. O condensador cede '+carga+' + '+num(pot)+' = '+num(quente)+' kW.';
  return [
   {texto:'A carga de frio sobe de 18 para 27 kW. O eixo está limitado a 8 kW. Mantido o COP do ensaio, qual potência de refrigeração vai faltar?',
    opcoes:['1 kW','2 kW','3 kW','6 kW','9 kW'],resposta:2,
    conta:resumo+' Com 8 kW no eixo, o limite de frio é 3 × 8 = 24 kW. Faltam 27 − 24 = 3 kW de refrigeração. No eixo faltaria 1 kW.'},
   {texto:'O arquivo quer aproveitar todo o calor do condensador para aquecimento. Mantidas as condições do ensaio, qual o COP para esse serviço?',
    opcoes:['5','0,25','4','6','30'],resposta:0,
    conta:resumo+' Para aquecimento o efeito útil é o calor cedido. COP = 30 ÷ 6 = 5. O COP de refrigeração é 4.'},
   {texto:'O ginásio aproveita 75% da potência térmica cedida pelo condensador. Qual potência chega ao circuito de aquecimento?',
    opcoes:['9 kW','12 kW','18 kW','24 kW','27 kW'],resposta:4,
    conta:resumo+' A parcela útil é 0,75 × 36 = 27 kW. Os 9 kW restantes não chegam ao circuito.'}
  ][p.i]
 }
 return {perfil,etapas,retorno,prova,num,hip}
})();
if(typeof module!=='undefined')module.exports=ciclo50;
