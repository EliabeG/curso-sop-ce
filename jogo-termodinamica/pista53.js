'use strict';
// Casos editoriais de longboard. Os IDs indicam leituras de E1 após a atividade.
const pista53=[
 {
  titulo:'Freada no plano',id:'AV02',etapas:[
   {
    pergunta:'O freio do longboard atua por atrito no plano. A pista exerce força sem fazer trabalho. Pessoa, prancha e freio não trocam energia com o exterior. Para onde vai a energia cinética perdida?',
    op:['Sai como calor para a pista.','Aumenta a energia interna do conjunto.','Aumenta a energia potencial gravitacional.'],
    certa:1,
    explicacoes:[
     'A pista exerce força, mas o modelo exclui a saída de calor. O atrito entre as peças do freio ocorre dentro do conjunto.',
     'O atrito no freio converte energia cinética em energia interna. O conjunto pode aquecer sem receber calor de fora.',
     'No plano, a altura do conjunto se mantém. A energia potencial gravitacional fica constante.'
    ]
   },
   {
    pergunta:'Pessoa e longboard somam 75 kg e freiam de 8 m/s para 2 m/s no plano. Sem trocas de energia com o exterior, quanto aumenta a energia interna? Despreze a energia de rotação.',
    op:['150 J','1350 J','2250 J'],
    certa:2,
    explicacoes:[
     'A conta 75 × 2² ÷ 2 = 150 J dá a energia cinética que resta. Subtraia esse valor da energia cinética inicial.',
     'Usar (8 − 2)² dá 36. Calcule o quadrado de cada velocidade antes de subtrair. A diferença é 8² − 2² = 60 em m²/s².',
     'A altura não muda. A queda de energia cinética vira aumento de energia interna. Em joules, 75 × (8² − 2²) ÷ 2 = 2250 J.'
    ]
   }
  ]
 },
 {
  titulo:'Recarga na curva',id:'AV35',etapas:[
   {
    pergunta:'Na bancada, o freio regenerativo do longboard carrega uma bateria fixa, fechada e adiabática. Só há troca elétrica. Adote trabalho positivo na saída da bateria. Como registrar a recarga?',
    op:['Trabalho negativo e aumento da energia interna.','Calor positivo e trabalho nulo.','Trabalho positivo e aumento da energia interna.'],
    certa:0,
    explicacoes:[
     'O trabalho entra pelos terminais e tem sinal negativo. Como não há calor nem mudança de movimento ou altura, a energia interna aumenta pelo valor absoluto do trabalho.',
     'A bateria adiabática não recebe calor. A corrente transfere energia por trabalho elétrico, mesmo se a bateria aquecer.',
     'Trabalho positivo indicaria energia saindo da bateria. Durante a recarga a energia entra, então inverta o sinal do trabalho.'
    ]
   },
   {
    pergunta:'Ao simular a curva, o gerador recebe 1500 J e converte 80 % em energia elétrica. Os cabos dissipam 60 J. A bateria fixa e adiabática só recebe o restante. Quanto aumenta sua energia interna?',
    op:['1200 J','1140 J','1152 J'],
    certa:1,
    explicacoes:[
     'Esse é o valor na saída do gerador. Desconte os 60 J dissipados pelos cabos antes de chegar à bateria.',
     'O gerador entrega 0,80 × 1500 = 1200 J. Depois dos cabos, entram 1200 − 60 = 1140 J por trabalho elétrico. Todo esse valor aumenta a energia interna da bateria.',
     'A conta 0,80 × (1500 − 60) desconta a perda antes da conversão. Os cabos vêm depois do gerador e retiram a perda inteira da saída elétrica.'
    ]
   }
  ]
 },
 {
  titulo:'Disco quente',id:'AV26',etapas:[
   {
    pergunta:'Na bancada do longboard, o disco gira a rotação constante. O conjunto do freio recebe trabalho pelo eixo e cede calor ao ar. Sem outras trocas nem mudança de fase, quando o conjunto aquece?',
    op:['Quando o calor cedido supera o trabalho recebido.','Quando o calor cedido iguala o trabalho recebido.','Quando o trabalho recebido supera o calor cedido.'],
    certa:2,
    explicacoes:[
     'Se sai mais energia do que entra, o freio perde energia interna. Com capacidade térmica positiva, sua temperatura cai.',
     'Com entradas e saídas iguais, a energia interna se mantém. É possível haver atrito sem aumento de temperatura.',
     'Parte do trabalho recebido compensa o calor cedido. O saldo positivo aumenta a energia interna e a temperatura do freio.'
    ]
   },
   {
    pergunta:'Com rotação constante na bancada, o freio recebe 960 J pelo eixo e cede 240 J ao ar. Sem outras trocas, com capacidade térmica constante de 120 J/K e temperatura inicial de 28 °C, qual a temperatura final?',
    op:['34 °C','36 °C','38 °C'],
    certa:0,
    explicacoes:[
     'Ficam 960 − 240 = 720 J no freio. A temperatura sobe 720 ÷ 120 = 6 K. Um intervalo de 6 K equivale a 6 °C, então o freio chega a 34 °C.',
     'Usar só os 960 J daria uma subida de 8 K. Desconte a energia que o freio cede ao ar antes de dividir pela capacidade térmica.',
     'Somar 960 e 240 J daria uma subida de 10 K. O calor sai do freio, por isso é preciso subtrair a energia cedida.'
    ]
   }
  ]
 },
 {
  titulo:'Saldo da descida',id:'AV12',etapas:[
   {
    pergunta:'O longboard ganha velocidade numa ladeira, sem propulsão nem recarga. O ar e as rodas dissipam energia. Como se reparte a queda de energia potencial gravitacional se só há esses efeitos?',
    op:['Parte vira ganho de energia cinética e o resto se dissipa.','Toda a queda vira ganho de energia cinética.','A dissipação se soma à queda para acelerar o conjunto.'],
    certa:0,
    explicacoes:[
     'A perda de altura fornece energia para acelerar e para vencer as resistências. A parcela dissipada acaba como energia interna nas rodas e no ambiente.',
     'Isso exigiria uma descida sem perdas mecânicas. O ar e as rodas desviam parte da energia disponível para outras formas.',
     'A resistência do ar e o atrito nas rodas retiram energia do movimento. Somar essa parcela como fonte contaria energia a mais.'
    ]
   },
   {
    pergunta:'Pessoa e longboard (70 kg ao todo) perdem 3 m de altitude e ganham 900 J de energia cinética. O ar dissipa 350 J. Sem propulsão nem recarga, só as rodas dissipam o restante. Com g = 10 m/s², quanto cabe às rodas?',
    op:['1200 J','550 J','850 J'],
    certa:2,
    explicacoes:[
     'A diferença de 2100 − 900 = 1200 J inclui as rodas e o ar. Retire a parcela do ar para isolar a das rodas.',
     'A conta 900 − 350 usa o ganho de energia cinética como fonte. Parta da energia potencial perdida e desconte tanto o ganho cinético quanto a parcela do ar.',
     'A energia potencial cai 70 × 10 × 3 = 2100 J. Desconte o ganho de energia cinética e a dissipação no ar. Nas rodas se dissipam 2100 − 900 − 350 = 850 J.'
    ]
   }
  ]
 }
];
if(typeof module!=='undefined')module.exports=pista53;
