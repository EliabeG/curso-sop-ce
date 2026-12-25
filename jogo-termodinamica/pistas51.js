'use strict';
// E1 · QA-09 · Orla Térmica r51 · 20/12/2026 · Corretor automatizado /root/pistas51.
// Treino autoral sem nota. Dados, distratores e cenários são editoriais.
// Âncoras de modulos/e1-termodinamica.html e formulas/termodinamica.html.
// A matriz r12 em orla-r51 liga os IDs aos artigos do Plantão. Ensaios em pistas51.cjs.
const pistas51=[
 // C03 e C09 · #base-radiacao-vacuo · #formula-radiacao e #formula-razao-radiativa.
 {
  nome:'Vela de sol',tema:'Radiação térmica',ids:['AV68','AV79'],
  desafios:[
   {
    texto:'O Sol ilumina a vela da jangada. Por qual mecanismo a energia solar atravessa o vácuo até a Terra?',
    opcoes:['Condução','Radiação','Convecção'],certa:1,
    solucao:'A radiação viaja em ondas eletromagnéticas. Pode atravessar o vácuo e aquecer a vela quando absorvida. A condução e a convecção exigem matéria.'
   },
   {
    texto:'Uma chapa cinza pequena perde 90 W líquidos por radiação num grande recinto negro. Com área, geometria e temperaturas fixas, a emissividade cai de 0,60 para 0,20. Quanto a perda cai?',
    opcoes:['18 W','30 W','36 W','60 W','54 W'],certa:3,
    solucao:'Nesse modelo a perda líquida é proporcional à emissividade. A nova perda é 90 × 0,20 ÷ 0,60 = 30 W. A redução pedida é 90 − 30 = 60 W.'
   }
  ]
 },
 // C03 · #base-transferencia · #formula-newton.
 {
  nome:'Asas da brisa',tema:'Convecção',ids:['AV76','AV71'],
  desafios:[
   {
    texto:'A arara voa entre os coqueiros. O vento impõe a passagem de ar sobre um muro quente. Se o efeito do empuxo térmico é desprezível, que tipo de convecção ocorre?',
    opcoes:['Forçada','Natural','Mista'],certa:0,
    solucao:'O vento impõe o escoamento sobre o muro. Na convecção natural o empuxo é que move o ar. Na mista, os dois efeitos são relevantes.'
   },
   {
    texto:'O vento eleva o coeficiente convectivo médio de 12 para 20 W/(m²·K). Uma face de 1,5 m² continua a 48 °C e o ar distante a 28 °C. Quanto aumenta a perda por convecção?',
    opcoes:['160 W','360 W','240 W','600 W','960 W'],certa:2,
    solucao:'O salto térmico é 48 − 28 = 20 K. Pela lei de Newton, a perda passa de 12 × 1,5 × 20 = 360 W para 20 × 1,5 × 20 = 600 W. O aumento é 240 W.'
   }
  ]
 },
 // C02 e C08 · #base-absolutas e #base-gas-modelo · #formula-pressao e #formula-dois-estados.
 {
  nome:'Fôlego azul',tema:'Gás ideal',ids:['Q06','Q02'],
  desafios:[
   {
    texto:'Uma bolha de ar sobe junto à baleia. Se a pressão absoluta interna diminui, o que acontece ao volume da bolha, admitindo gás ideal em quantidade e temperatura constantes?',
    opcoes:['Diminui','Aumenta','Fica constante'],certa:1,
    solucao:'Para a mesma quantidade de gás ideal à mesma temperatura, o produto da pressão absoluta pelo volume é constante. Com menor pressão, a bolha se expande.'
   },
   {
    texto:'Uma bolha de gás ideal ocupa 8 cm³. Sua pressão manométrica cai de +200 para +20 kPa. A pressão atmosférica é 100 kPa. Com quantidade e temperatura fixas, qual o volume final?',
    opcoes:['3,2 cm³','8 cm³','80 cm³','12 cm³','20 cm³'],certa:4,
    solucao:'Some a pressão atmosférica às leituras. As pressões absolutas são 300 e 120 kPa. Como p₁V₁ = p₂V₂, o volume final é 8 × 300 ÷ 120 = 20 cm³.'
   }
  ]
 },
 // C03, C04, C06 e C09 · #base-segunda-lei e #base-carnot-prova · #formula-limites-carnot.
 {
  nome:'Ferro e fogo',tema:'Ciclos térmicos',ids:['AV39','AV45'],
  desafios:[
   {
    texto:'Na estação da locomotiva, alguém propõe um motor cíclico cujo único efeito seria converter todo o calor de uma só fonte em trabalho. Que lei impede isso?',
    opcoes:['Primeira lei','Lei zero','Segunda lei'],certa:2,
    solucao:'Pelo enunciado de Kelvin–Planck, a segunda lei proíbe esse único efeito. A primeira lei, sozinha, admitiria a igualdade entre calor recebido e trabalho produzido.'
   },
   {
    texto:'Um motor cíclico só troca calor com duas fontes a 750 K e 300 K. Por ciclo, recebe 500 kJ da quente e promete 350 kJ de trabalho líquido. Em quanto excede o limite de Carnot?',
    opcoes:['50 kJ','150 kJ','200 kJ','300 kJ','100 kJ'],certa:0,
    solucao:'O rendimento máximo é 1 − 300 ÷ 750 = 0,60. O trabalho líquido máximo é 500 × 0,60 = 300 kJ por ciclo. A promessa excede o limite em 350 − 300 = 50 kJ por ciclo.'
   }
  ]
 }
];
if(typeof module!=='undefined')module.exports=pistas51;
