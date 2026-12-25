'use strict';
// Garagem Turbo. Ensaios editoriais independentes da maquete e dos itens de E1.
const compressao55=[
 {
  titulo:'Rotor e difusor',id:'AV54',etapas:[
   {
    pergunta:'A etiqueta sumiu. O ar entra pelo centro do rotor, recebe energia das pás e sai pela periferia em direção ao difusor. Que compressor de ar a oficina recebeu?',
    op:['De parafuso, de deslocamento positivo.','Centrífugo, da família dinâmica.','Axial, da família dinâmica.'],
    certa:1,
    explicacoes:[
     'O parafuso aprisiona gás em câmaras de volume decrescente. Aqui as pás transferem energia ao ar que escoa para a periferia.',
     'As pás fornecem energia ao escoamento. A saída radial, do centro para a periferia, identifica o centrífugo.',
     'O axial também usa pás, mas o escoamento principal segue ao longo do eixo. A saída pela periferia indica outra trajetória.'
    ]
   },
   {
    pergunta:'No difusor do centrífugo, o ar desacelera de 200 m/s para 100 m/s em regime permanente e adiabático, sem trabalho de eixo nem desnível. Quanto varia a entalpia específica do ar, saída menos entrada?',
    op:['+5 kJ/kg','−15 kJ/kg','+15 kJ/kg'],
    certa:2,
    explicacoes:[
     'Usar (200 − 100)² ÷ 2 dá 5000 J/kg. A energia cinética depende do quadrado de cada velocidade. Eleve antes de subtrair.',
     'A energia cinética cai 15 kJ/kg. Como a soma com a entalpia se conserva, a entalpia sobe na mesma medida.',
     'A queda de energia cinética eleva a entalpia. Calcule (200² − 100²) ÷ 2 = 15000 J/kg. Divida por 1000 para obter +15 kJ/kg.'
    ]
   }
  ]
 },
 {
  titulo:'Vazão na entrada',id:'CR47',etapas:[
   {
    pergunta:'O banco de testes pede grande vazão contínua de ar e razão de pressão moderada. Entre pistão e centrífugo, que recomendação levar à equipe na triagem inicial?',
    op:['Priorizar o centrífugo e conferir as curvas.','Escolher o centrífugo só pela vazão.','Exigir pistão por causa da grande vazão.'],
    certa:0,
    explicacoes:[
     'O centrífugo costuma atender bem a esse perfil. Confira a faixa de vazão e pressão e o rendimento nas curvas do fabricante.',
     'A vazão ajuda na triagem. Ainda é preciso conferir se a máquina atende à razão de pressão e à faixa de operação exigidas.',
     'O pistão costuma ser candidato para menores vazões e altas razões de pressão. Grande vazão por si só não exige pistão.'
    ]
   },
   {
    pergunta:'Na entrada do centrífugo, a vazão de ar é 240 m³/min e a densidade uniforme é 1,2 kg/m³. Na saída, a densidade é 3 kg/m³. Qual é a vazão mássica de entrada em kg/s?',
    op:['12 kg/s','4,8 kg/s','288 kg/s'],
    certa:1,
    explicacoes:[
     'A conta 240 × 3 ÷ 60 = 12 kg/s mistura o volume da entrada com a densidade da saída. Use dados da mesma seção.',
     'Converta primeiro a vazão de entrada. São 240 ÷ 60 = 4 m³/s. Multiplique pela densidade local e obtenha 4 × 1,2 = 4,8 kg/s.',
     'O produto 240 × 1,2 dá 288 kg/min. Para expressar a vazão em kg/s, divida por 60.'
    ]
   }
  ]
 },
 {
  titulo:'Pulso no tanque',id:'AV60',etapas:[
   {
    pergunta:'Na bancada de pistão, o cilindro entrega ar em pulsos. Que efeito se espera de um reservatório bem dimensionado entre o compressor e a pistola de pintura?',
    op:['Tornar contínua a descarga do cilindro.','Dispensar o trabalho de compressão.','Suavizar as oscilações na linha de pintura.'],
    certa:2,
    explicacoes:[
     'O cilindro ainda alterna admissão, compressão e descarga. A válvula de descarga só deixa passar ar em parte do ciclo.',
     'A reserva fornece ar entre pulsos, mas o compressor ainda precisa de trabalho para repor esse ar sob pressão.',
     'O tanque acumula ar nos picos e pode alimentar a pistola entre pulsos. Assim a linha sente menos a oscilação do cilindro.'
    ]
   },
   {
    pergunta:'O tanque da bancada de pistão começa com 180 g de ar. Em 5 s, recebe ao todo 120 g do compressor e fornece 16 g/s à pistola. Sem outras trocas de massa, quanto ar fica no tanque?',
    op:['220 g','40 g','300 g'],
    certa:0,
    explicacoes:[
     'A pistola consome 16 × 5 = 80 g. Some a entrada ao estoque inicial e desconte a saída. Restam 180 + 120 − 80 = 220 g.',
     'A diferença 120 − 80 = 40 g é o aumento de massa. O tanque já continha ar no início do ensaio.',
     'Somar 180 + 120 = 300 g ignora o consumo da pistola. Desconte a massa que saiu durante o ensaio.'
    ]
   }
  ]
 },
 {
  titulo:'Entre estágios',id:'Q22',etapas:[
   {
    pergunta:'Entre dois estágios centrífugos, o resfriador baixa a temperatura do ar ideal sem mudar a pressão. O que acontece com o volume por quilograma na entrada do segundo estágio?',
    op:['Aumenta com o resfriamento.','Diminui com o resfriamento.','Fica igual porque a pressão é constante.'],
    certa:1,
    explicacoes:[
     'Com pressão fixa, resfriar o ar ideal aumenta sua densidade. Cada quilograma passa a ocupar menos espaço.',
     'Pela lei do gás ideal, o volume específico é proporcional à temperatura absoluta quando a pressão é fixa. Ambos diminuem.',
     'Mesmo com pressão fixa, o volume por quilograma depende da temperatura. O ar mais frio chega mais denso.'
    ]
   },
   {
    pergunta:'No segundo estágio, com razão de pressão e eficiência isentrópica fixas, o trabalho por kg é proporcional à temperatura de entrada em kelvin neste modelo. O ar entra a 400 K e exige 120 kJ/kg. Se entrar a 300 K, quanto exigirá?',
    op:['90 kJ/kg','30 kJ/kg','160 kJ/kg'],
    certa:0,
    explicacoes:[
     'A razão entre as temperaturas é 300 ÷ 400 = 0,75. Aplique esse fator ao trabalho inicial. O novo consumo é 0,75 × 120 = 90 kJ/kg.',
     'A diferença 120 − 90 = 30 kJ/kg é a economia. O painel pede o trabalho ainda necessário para comprimir o ar.',
     'A conta 120 × 400 ÷ 300 = 160 kJ/kg inverte a razão. Neste modelo, a entrada mais fria reduz o trabalho por quilograma.'
    ]
   }
  ]
 }
];
if(typeof module!=='undefined')module.exports=compressao55;
