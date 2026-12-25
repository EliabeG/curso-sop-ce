'use strict';
// Ensaios independentes do placar. Dados editoriais para um único circuito frio em cada turno.
const modeloArquivo=(()=>{
 const hip='Regime permanente. Água com densidade de 1 kg/L e calor específico de 4,2 kJ/(kg·K). Trate a estação de bombeamento como uma única bomba equivalente, com vazão total indicada. Mesmo fluxo de água fria na bomba, no trocador e no evaporador. Despreze calor de bombeamento, trocas parasitas, variações de cota e de energia cinética. A carga recebida no trocador é a retirada no evaporador. COP de refrigeração com base na potência elétrica do chiller. Toda a energia que entra no chiller sai pelo condensador.';
 const postos=['Bomba de água','Trocador de placas','Chiller'];
 const turnos=[
  ['Mapas em risco','A climatização parou. Os mapas da primeira ponte ainda estão aqui. Antes de religar a central, vamos conferir os instrumentos. Comece pela bomba.',5,400,1,7,11,3],
  ['Plantão da noite','O medidor de vazão apagou. Temos a leitura da potência hidráulica e a equipe quer prever o consumo das próximas oito horas.',6,500,.75,7,12,4],
  ['O laudo impossível','O fornecedor diz que chegamos ao limite de Carnot nas condições de referência. Se a conta não fechar, o laudo volta para revisão. Confira os três equipamentos comigo.',8,300,.8,6,11,4]
 ];
 const fmt=n=>String(Math.round(n*1e6)/1e6).replace('.',',');
 const item=(pergunta,alvo,unidade,valor,dados,pista,solucao,revisao)=>{
  const inteiro=Math.round(valor);
  if(!Number.isFinite(valor)||Math.abs(inteiro-valor)>1e-9)throw Error('Verifique a precisão de '+alvo);
  return {pergunta,alvo,unidade,valor:inteiro,dados,pista,solucao,revisao}
 };
 function criar(i){
  const [nome,fala,v,dp,eta,te,ts,cop]=turnos[i];
  const ph=dp*v/1000,pb=ph/eta,q=v*4.2*(ts-te),pe=q/cop,rejeita=q+pe;
  const b=[['Vazão',fmt(v)+' L/s'],['Aumento de pressão',dp+' kPa']];
  const vT=[['Vazão de água fria',v+' L/s'],['Entrada fria',te+' °C']];
  const conversao='Converta L/s em m³/s antes de multiplicar. Cada kPa·m³/s equivale a 1 kW.';
  const bomba=i===0?
   item('Que potência a bomba transfere à água?','Potência hidráulica','kW',ph,b,
    'P hidráulica = aumento de pressão × vazão em m³/s. Há 1.000 L em 1 m³.',
    '5 L/s = 0,005 m³/s. A água recebe 400 kPa × 0,005 m³/s = 2 kW de potência hidráulica.',conversao):
   i===1?
   item('O sensor falhou. Qual é a vazão da água?','Vazão','L/s',v,[['Potência hidráulica',fmt(ph)+' kW'],b[1]],
    'Divida a potência útil pela diferença de pressão. O resultado está em m³/s.',
    '3 kW ÷ 500 kPa = 0,006 m³/s. Multiplicando por 1.000, a vazão é 6 L/s.',
    'A potência informada já é hidráulica. Converta o quociente de m³/s para L/s.'):
   item('Quanto o conjunto motor e bomba puxa da rede?','Potência elétrica','kW',pb,b.concat([['Rendimento global',fmt(eta*100)+' %']]),
    'Calcule Δp × vazão em m³/s. Divida essa potência hidráulica pelo rendimento em fração.',
    '300 kPa × 0,008 m³/s = 2,4 kW úteis. A entrada elétrica é 2,4 ÷ 0,80 = 3 kW.',
    'A potência elétrica supera a hidráulica porque há perdas no conjunto. '+conversao);
  const placas=i===1?
   item('A água fria absorve o calor cedido pela corrente quente. Com quantos graus ela sai?','Saída do lado frio','°C',ts,vT.concat([['Calor cedido por segundo',fmt(q)+' kW']]),
    'Some à temperatura de entrada o aumento Q̇ ÷ (ṁ × c). Cada litro de água tem massa de 1 kg neste modelo.',
    '6 L/s dão 6 kg/s. O aumento é 126 ÷ (6 × 4,2) = 5 K. A água entra a 7 °C e sai a 12 °C.',
    'Confira se você calculou apenas a diferença. A água fria recebe calor e sai mais quente.'):
   item('Que carga térmica a água fria absorve no trocador?','Carga térmica','kW',q,vT.concat([['Saída fria',ts+' °C']]),
    'Q̇ = ṁ × c × (T de saída − T de entrada). Use 1 kg/L e 4,2 kJ/(kg·K).',
    v+' L/s dão '+v+' kg/s. O aumento de '+(ts-te)+' °C equivale a '+(ts-te)+' K. A água recebe '+v+' × 4,2 × '+(ts-te)+' = '+fmt(q)+' kJ/s, ou '+fmt(q)+' kW.',
    'Calcule a variação de temperatura no lado frio. A diferença tem o mesmo valor numérico em °C e em K.');
  const carga=['Carga no evaporador',fmt(q)+' kW'];
  const chiller=i===0?
   item('Que potência elétrica o chiller exige para retirar essa carga?','Entrada elétrica','kW',pe,[carga,['COP de refrigeração',fmt(cop)]],
    'COP = carga retirada no evaporador ÷ potência elétrica.',
    'O chiller retira 84 kW com COP 3. A entrada elétrica é 84 ÷ 3 = 28 kW.',
    'Com COP maior que 1, o chiller retira mais calor por segundo do que consome em potência elétrica.'):
   i===1?
   item('Qual é o coeficiente de desempenho de refrigeração?','COP','sem unidade',cop,[carga,['Entrada elétrica',fmt(pe)+' kW']],
    'Divida a taxa de calor retirada pela potência elétrica do chiller.',
    '126 kW ÷ 31,5 kW = 4. O COP é adimensional e pode superar a unidade.',
    'Use a carga do evaporador no numerador. Apresente a razão, sem converter para porcentagem.'):
   item('O condensador rejeita calor para o ar. Qual é a entrada elétrica do chiller?','Entrada elétrica','kW',pe,[carga,['Rejeição no condensador',fmt(rejeita)+' kW']],
    'No balanço do chiller, a rejeição é a soma da carga retirada com a potência elétrica recebida.',
    'Entram 168 kW de calor e a contribuição elétrica. Saem 210 kW. A diferença é 210 − 168 = 42 kW.',
    'Isole o chiller. A potência elétrica da bomba de água é externa a esse balanço.');
  const final=[
   ()=>item('Quanto calor o condensador precisa rejeitar por segundo?','Rejeição de calor','kW',rejeita,[carga,['Chiller',fmt(pe)+' kW elétricos']],
    'Faça o balanço de energia na fronteira do chiller. A bomba está fora dessa fronteira.',
    'O condensador rejeita 84 + 28 = 112 kW. A potência hidráulica da bomba não entra no balanço do chiller.',
    'O ar recebe tanto a carga retirada da água quanto a entrada elétrica do chiller.'),
   ()=>item('Qual é a energia elétrica total da bomba e do chiller em oito horas de operação constante?','Energia em 8 h','kWh',(pb+pe)*8,[['Bomba',fmt(ph)+' kW hidráulicos'],['Rendimento global da bomba',fmt(eta*100)+' %'],['Chiller',fmt(pe)+' kW elétricos']],
    'Converta a potência útil da bomba em entrada elétrica. Some as duas entradas antes de multiplicar pelas horas.',
    'A bomba solicita 3 ÷ 0,75 = 4 kW. Em 8 h o conjunto consome (4 + 31,5) × 8 = 284 kWh.',
    'Atenção à diferença entre potência e energia. A bomba tem perdas e o período tem oito horas.'),
   ()=>item('Para comparar ciclos, adote reservatórios ideais a 275 K e 330 K. Que porcentagem do COP de Carnot o COP medido alcança?','Fração do limite','%',100*cop/5,[carga,['Chiller',fmt(pe)+' kW elétricos']],
    'Para refrigeração, COP ideal = T fria ÷ (T quente − T fria) em kelvin. Compare o COP medido com esse valor.',
    'COP medido = 168 ÷ 42 = 4. O de Carnot é 275 ÷ (330 − 275) = 5. A razão é 4/5 = 80%. Com esses reservatórios de referência, a alegação de atingir o limite não procede.',
    'Use a temperatura absoluta da fonte fria no numerador do COP ideal. Expresse a razão final em porcentagem.')
  ][i]();
  return {nome,fala,itens:[bomba,placas,chiller,final]};
 }
 const casos=turnos.map((_,i)=>criar(i));
 // Os doze alvos são inteiros exatos. Recusar truncamento, expoentes e separadores de milhar.
 function conferir(s,item){
  const v=String(s).trim();
  if(!/^\d{1,6}([.,]\d{1,6})?$/.test(v))return null;
  return Number(v.replace(',','.'))===item.valor
 }
 return {casos,hip,postos,conferir,fmt}
})();
