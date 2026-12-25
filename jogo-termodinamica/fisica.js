/* Orla Térmica · E1. Missões autorais e dados nominais editoriais, v1. */
const missões = [
  {
    id:'OR-01', correct:0, x:2.7,z:30, name:'Motor no limite', site:'Oficina da orla', icon:'tool',
    goal:'Vá até a oficina na Beira-Mar.', subject:'Calor sensível', ref:'capacidade-termica',
    story:'O carro de teste voltou quente. Programe o resfriador para levar 5 kg de fluido de 95 °C a 75 °C.',
    model:'Líquido em uma fase, c constante de 4 kJ/(kg·K). Sem trabalho, efeitos de pressão ou variações de energia cinética e potencial. Só há troca de calor com o resfriador.',
    question:'Quanta energia o resfriador deve retirar?', unit:'kJ', action:'Ajustar resfriador',
    hint:'A energia retirada é o módulo de Q = m c (T₂ − T₁). Subtraia as temperaturas antes de multiplicar.',
    result:()=>5*4*(95-75),
    solution:'Q do fluido = 5 × 4 × (75 − 95) = −400 kJ. O sinal indica saída. O resfriador retira 400 kJ.',
    low:'O líquido ainda ficará quente demais. Inclua toda a massa na conta.', high:'A retirada supera a necessária. Use a diferença de temperaturas.',negative:'O calor do fluido é negativo. O painel pede o módulo da energia retirada.',
    check:'Se a massa dobrar e as temperaturas forem mantidas, o que muda?',
    options:[['A energia retirada dobra.','Cada quilograma perde a mesma energia. O dobro da massa exige o dobro da retirada.'],['A energia retirada cai pela metade.','É a variação de temperatura que cairia pela metade se a energia fosse fixa.'],['A energia retirada fica igual.','A diferença de temperaturas não mudou, mas há mais líquido.']],
    effect:'Resfriador ajustado. A oficina instalou um radiador extra no seu carro.'
  },
  {
    id:'OR-02', correct:1, x:-2.7,z:-162, name:'Gelo na marina', site:'Marina Azul', icon:'snow',
    goal:'Abasteça a câmara fria da marina.', subject:'Refrigeração', ref:'cop-refrigerador',
    story:'O gelo dos barcos está derretendo. A câmara precisa retirar 900 kJ do compartimento frio durante um ciclo com COP de refrigeração igual a 3.',
    model:'Refrigerador cíclico. O COP informado vale para o ciclo completo. Calor retirado e trabalho consumido são magnitudes na mesma fronteira.',
    question:'Quanto trabalho você deve fornecer nesse ciclo?', unit:'kJ',action:'Ligar compressor',
    hint:'COP = calor retirado da fonte fria dividido pelo trabalho consumido. Isole o denominador.',
    result:()=>900/3,
    solution:'W de entrada = 900 ÷ 3 = 300 kJ. O COP compara o calor transportado com a energia gasta para transportá-lo.',
    low:'O trabalho não basta para retirar todo o calor.', high:'Para o mesmo calor retirado, um COP maior exige menos trabalho.',
    check:'Por que o COP de refrigeração pode ser maior que um?',
    options:[['O compressor cria energia.','A energia se conserva. O compressor fornece trabalho.'],['O calor é transportado entre ambientes.','O lado quente recebe tanto o calor retirado do lado frio quanto o trabalho fornecido.'],['O COP é uma eficiência térmica em porcentagem.','O efeito útil aqui é calor retirado, não trabalho produzido a partir de calor.']],
    effect:'Compressor ligado. A carga de gelo da marina está protegida.'
  },
  {
    id:'OR-03', correct:2,x:-147,z:-197.3,name:'Força do vapor',site:'Mercado Central',icon:'piston',
    goal:'Acione a prensa do mercado.',subject:'Trabalho de fronteira',ref:'isobarico',
    story:'O vapor move o pistão de uma prensa. Durante a expansão, o volume passa de 0,20 m³ para 0,50 m³ a 200 kPa de pressão absoluta constante.',
    model:'Massa fechada, expansão quase estática. Considere o trabalho de fronteira total realizado pelo vapor, positivo na expansão.',
    question:'Quanto trabalho o vapor realiza na expansão?',unit:'kJ',action:'Mover pistão',
    hint:'W = p (V₂ − V₁). O produto de kPa por m³ já está em kJ.',
    result:()=>200*(0.50-0.20),
    solution:'W = 200 × (0,50 − 0,20) = 60 kJ. O volume cresce, então o vapor entrega trabalho ao exterior.',
    low:'Verifique a variação do volume e a unidade de pressão.', high:'Use a variação do volume, sem incluir o volume inicial na expansão.',
    check:'E se o pistão voltar pelo mesmo caminho em uma compressão?',
    options:[['O trabalho do vapor continua positivo.','Na volta, o volume diminui.'],['O trabalho de fronteira é nulo.','Pressão constante não significa volume constante.'],['O trabalho do vapor troca de sinal.','Ao inverter o caminho, o volume diminui e o vapor recebe trabalho.']],
    effect:'Prensa acionada. A equipe do mercado retomou o turno.'
  },
  {
    id:'OR-04', correct:0,x:-297.3,z:-55,name:'Sob pressão',site:'Hangar Oeste',icon:'gauge',
    goal:'Calibre o sensor no hangar.',subject:'Gás ideal',ref:'dois-estados',
    story:'O tanque de ensaio do hangar aqueceu de 300 K para 360 K. O sensor indicava inicialmente 250 kPa de pressão absoluta.',
    model:'Tanque rígido e vedado, mesma quantidade e composição de gás ideal. Estados inicial e final uniformes e em equilíbrio.',
    question:'Qual pressão absoluta deve aparecer no sensor ao final?',unit:'kPa',action:'Calibrar sensor',
    hint:'Com volume e massa fixos, p/T é constante. Use temperaturas absolutas.',
    result:()=>250*360/300,
    solution:'p₂ = 250 × 360 ÷ 300 = 300 kPa. As moléculas aquecidas transferem mais quantidade de movimento às paredes por unidade de tempo.',
    low:'A pressão cresce na mesma proporção que a temperatura em kelvin.',high:'Multiplique a pressão inicial pela razão entre as temperaturas absolutas.',
    check:'Por que a conta mudaria se o tanque tivesse um vazamento?',
    options:[['A quantidade de gás deixaria de ser constante.','Com perda de massa, a relação p/T depende também da quantidade de gás restante.'],['A temperatura passaria a ser medida em Celsius.','A equação do gás ideal sempre usa temperatura absoluta.'],['Um vazamento sempre aumenta o volume do tanque.','O recipiente continua rígido. O que muda é a quantidade de gás.']],
    effect:'Sensor calibrado. O hangar voltou a receber leituras de pressão.'
  },
  {
    id:'OR-05', correct:1,x:-242,z:102.7,name:'Cidade acesa',site:'Usina do Vale',icon:'bolt',
    goal:'Recupere a geração na usina.',subject:'Turbina adiabática',ref:'turbina',
    story:'A turbina recebe 2 kg/s de vapor com entalpia específica de 3 200 kJ/kg. Na saída, o vapor está a 2 800 kJ/kg.',
    model:'Regime permanente, uma entrada e uma saída. Turbina adiabática. O único trabalho além do de escoamento é o de eixo. Variações cinética e potencial desprezíveis.',
    question:'Qual a potência mecânica entregue pelo eixo?',unit:'kW',action:'Sincronizar turbina',
    hint:'Multiplique a vazão mássica pela queda de entalpia específica. kJ/s equivale a kW.',
    result:()=>2*(3200-2800),
    solution:'Potência = 2 × (3 200 − 2 800) = 800 kW. A queda de entalpia de cada quilograma fornece o trabalho de eixo.',
    low:'A queda de entalpia é por quilograma. Inclua a vazão total.',high:'A energia que sai no vapor não foi entregue ao eixo. Subtraia a entalpia de saída.',
    check:'Mantendo vazão e entalpias, o que ocorre se a turbina perder calor para o ambiente?',
    options:[['A potência aumenta.','O calor perdido também consome parte da queda de entalpia.'],['A potência diminui.','Parte da energia disponível sai como calor em vez de trabalho de eixo.'],['A potência não muda.','A relação simplificada supunha uma turbina adiabática.']],
    effect:'Turbina sincronizada. O gerador da usina voltou à rede.'
  },
  {
    id:'OR-06', correct:2,x:-97.3,z:237,name:'Limite de Carnot',site:'Instituto Solar',icon:'sun',
    goal:'Avalie o protótipo do instituto.',subject:'Segunda lei',ref:'carnot',
    story:'O instituto está testando um motor térmico entre um reservatório quente a 750 K e um frio a 300 K. Defina o teto teórico de rendimento no simulador.',
    model:'Máquina cíclica que só troca calor com esses dois reservatórios. O limite corresponde à operação reversível.',
    question:'Qual é o rendimento máximo em porcentagem?',unit:'%',action:'Configurar limite',
    hint:'η máximo = 1 − T fria / T quente. Multiplique a fração por 100 para expressar em porcentagem.',
    result:()=>100*(1-300/750),
    solution:'η máximo = (1 − 300 ÷ 750) × 100% = 60%. Até o motor reversível precisa rejeitar calor para a fonte fria.',
    low:'Confira se converteu a fração em porcentagem e se descontou a parcela rejeitada.',high:'Esse ajuste ultrapassa o limite da segunda lei para as duas fontes.',
    check:'Um motor com atrito interno pode atingir esse teto nas mesmas condições?',
    options:[['Sim, se receber mais calor.','Aumentar a escala não elimina as irreversibilidades.'],['Sim, se operar mais rápido.','O rendimento é uma razão de energias, não uma velocidade.'],['Não, o atrito gera entropia.','As irreversibilidades tornam o rendimento inferior ao limite reversível entre essas fontes.']],
    effect:'Limite registrado. O instituto já pode comparar o protótipo com o modelo reversível.'
  }
];

// Modelo separado do fluido em circulação no carro do jogador.
// Capacidade térmica 20 kJ/K. Temperatura em °C, passo em s, taxas em kW.
// A aproximação de Euler é usada em subpassos de no máximo 1/60 s.
function simularFluido(t, dt, acelerando, velocidade, radiador) {
  const entrada = 7 + (acelerando ? 82 : 0);
  const saida = (0.36 + 0.019 * Math.abs(velocidade) + (radiador ? 0.38 : 0)) * (t - 30);
  return t + (entrada - saida) * dt / 20;
}
function conferir(m, raw) {
  const s=String(raw).trim().replace(',','.');
  if(!/^[+-]?(?:\d+(?:\.\d*)?|\.\d+)$/.test(s)) return 'invalid';
  const n=Number(s);
  if(n===m.result()) return 'ok';
  if(n<0 && m.negative) return 'negative';
  return n<m.result() ? 'low' : 'high';
}
if(typeof module!=='undefined') module.exports={missões,simularFluido,conferir};
