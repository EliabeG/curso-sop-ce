'use strict';
// Torra de Ouro. Casos editoriais independentes na bancada virtual do Café Brisa.
const calor54=[
 {
  titulo:'Vapor na chaminé',id:'AV31',etapas:[
   {
    pergunta:'Ao ligar o torrador virtual, você vê que toda a água formada na combustão sai como vapor. Que base usar no painel para excluir o calor de condensação na temperatura de referência?',
    op:['Poder calorífico superior (PCS).','Média entre PCS e PCI.','Poder calorífico inferior (PCI).'],
    certa:2,
    explicacoes:[
     'O PCS considera a água líquida no fim. Essa escolha daria crédito pela condensação mesmo com toda a água na forma de vapor.',
     'A média incluiria metade do calor de condensação. Toda a água sai como vapor, sem recuperação dessa parcela.',
     'O PCI considera a água como vapor na referência. Assim o painel exclui a energia que a condensação poderia liberar.'
    ]
   },
   {
    pergunta:'O lote do Café Brisa usa 250 g de combustível virtual. A ficha indica PCS de 48 MJ/kg e PCI de 44 MJ/kg. Sem condensação, que energia de referência lançar antes de descontar outras perdas?',
    op:['11 MJ','12 MJ','1 MJ'],
    certa:0,
    explicacoes:[
     'A ficha usa quilogramas. Converta 250 g em 0,25 kg e multiplique pelo PCI. O lote rende 0,25 × 44 = 11 MJ na base escolhida.',
     'A conta 0,25 × 48 = 12 MJ usa o PCS. Como a água sai na forma de vapor, use o PCI.',
     'A diferença 0,25 × (48 − 44) = 1 MJ mede apenas a parcela de condensação. O painel pede a energia do lote na base inferior.'
    ]
   }
  ]
 },
 {
  titulo:'Tambor de torra',id:'CR31',etapas:[
   {
    pergunta:'O painel mostra um poder calorífico positivo. A fonte virtual aquece o tambor. Cada medidor registra como positivo o calor que entra em seu sistema. Que sinais confirmar para essa troca?',
    op:['Positivo na fonte e no tambor.','Negativo na fonte e positivo no tambor.','Positivo na fonte e negativo no tambor.'],
    certa:1,
    explicacoes:[
     'O poder calorífico expressa a quantidade de energia liberada por unidade de combustível. Na fonte, o calor que sai recebe sinal negativo.',
     'A mesma transferência cruza duas fronteiras. O calor sai da fonte e entra no tambor. Cada medidor mostra o sinal visto do seu lado.',
     'Esses sinais indicariam que o tambor aquece a fonte. Aqui é a fonte que libera calor para o tambor.'
    ]
   },
   {
    pergunta:'A fonte virtual libera 900 kJ. O tambor recebe 80 % desse total e depois cede 60 kJ ao ar. Sem outras trocas de calor, que saldo registrar no tambor? Use sinal positivo para entrada.',
    op:['+720 kJ','+672 kJ','+660 kJ'],
    certa:2,
    explicacoes:[
     'A entrada vale 0,80 × 900 = 720 kJ. Falta descontar o calor que o tambor cede ao ar.',
     'A conta 0,80 × (900 − 60) = 672 kJ reduz também a perda. Os 60 kJ saem do tambor depois da transferência e devem ser descontados por inteiro.',
     'Entram 0,80 × 900 = 720 kJ no tambor e saem 60 kJ para o ar. O saldo de calor no tambor é 720 − 60 = +660 kJ.'
    ]
   }
  ]
 },
 {
  titulo:'Reserva térmica',id:'AV32',etapas:[
   {
    pergunta:'A reserva da bancada usa uma reação fictícia. Na descarga X → Y, a entalpia diminui. Para programar a recarga entre os mesmos estados, com as mesmas quantidades, como ajustar a ficha?',
    op:['Inverter a seta e manter o sinal de ΔH.','Inverter a seta e trocar o sinal de ΔH.','Inverter a seta e zerar ΔH.'],
    certa:1,
    explicacoes:[
     'Manter o sinal negativo faria a entalpia cair também no retorno. Para recuperar o estado inicial, a entalpia precisa subir.',
     'ΔH é a entalpia final menos a inicial. Ao voltar de Y para X, a diferença muda de sinal e conserva o valor absoluto.',
     'O saldo é nulo ao somar descarga e recarga. A ficha pede apenas a recarga, que devolve à reserva a entalpia perdida.'
    ]
   },
   {
    pergunta:'Na descarga da reserva, 2 mol de X viram 2 mol de Y com ΔH = −96 kJ. Na recarga, 5 mol de Y voltam a X, mantidos os estados de referência. Que ΔH total lançar na ficha?',
    op:['+240 kJ','−240 kJ','+96 kJ'],
    certa:0,
    explicacoes:[
     'A inversão muda o sinal. Para 2 mol de Y, ΔH = +96 kJ. Para 5 mol, ΔH = +96 × (5 ÷ 2) = +240 kJ.',
     'O valor −240 kJ corresponde à descarga de 5 mol de X. Na recarga, o sentido da reação se inverte e a entalpia aumenta.',
     'Essa variação vale para a recarga de 2 mol. A entalpia total acompanha a quantidade. Multiplique pelo fator 5 ÷ 2.'
    ]
   }
  ]
 },
 {
  titulo:'Última fornada',id:'CR32',etapas:[
   {
    pergunta:'A última fornada usa uma célula virtual. A tela pede a reação global L → N. As fichas mostram L → M e N → M com M no mesmo estado e na mesma quantidade. Como combinar as fichas?',
    op:['Inverter N → M e somar as etapas.','Somar as etapas como estão.','Inverter L → M e somar as etapas.'],
    certa:0,
    explicacoes:[
     'A segunda etapa vira M → N e seu ΔH troca de sinal. O M formado na primeira etapa é consumido na segunda. Resta L → N.',
     'As duas setas terminam em M. Para eliminar esse intermediário da soma, uma etapa precisa consumi-lo.',
     'Essa escolha combina N → M com M → L. O resultado é N → L, sentido oposto ao pedido da fornada.'
    ]
   },
   {
    pergunta:'Por lote, L → M tem ΔH = −150 kJ e N → M tem ΔH = −30 kJ. M aparece no mesmo estado e na mesma quantidade. A célula fechada e imóvel opera a pressão constante, só com trabalho pV. Que crédito dar ao tambor se ele recebe todo o calor de L → N?',
    op:['180 kJ','150 kJ','120 kJ'],
    certa:2,
    explicacoes:[
     'Somar as liberações daria 150 + 30 = 180 kJ. Para chegar a N, a etapa M → N absorve 30 kJ.',
     'Os 150 kJ correspondem a L → M. Desconte a energia necessária para transformar M em N antes de dar o crédito ao tambor.',
     'Inverta a segunda ficha. Para L → N, ΔH = −150 + 30 = −120 kJ. Nessas condições, o calor da célula é igual a ΔH. Ela libera 120 kJ e o tambor os recebe.'
    ]
   }
  ]
 }
];
if(typeof module!=='undefined')module.exports=calor54;
