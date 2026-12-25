'use strict';
// Curadoria editorial de E1. Os IDs levam a estudos afins no Plantão.
// Cada aventura preserva sua própria abertura, sequência de tarefas e pontuação.
const guia49={
 goArraia48:{
  nome:'Arraia 48',chave:'Exergia e entropia',
  frase:'Salte de moto aquática pela baía. Escolha a rampa de menor geração de entropia para ganhar impulso.',
  acao:'Ir à largada',ids:['AV37','CR37','Q18']
 },
 goRua51:{
  nome:'Traço de Rua',chave:'Calor, gases e ciclos',
  frase:'Siga o GPS e fotografe quatro murais. Resolva os desafios de cada cena para levar a arte na lataria do carro.',
  acao:'Abrir o álbum',ids:['AV68','AV76','Q06','AV39']
 },
 goAsa52:{
  nome:'Asa Livre',chave:'Cálculo de bordo',
  frase:'Sobrevoe a cidade com o traje planador. Atravesse sete arcos e calcule o valor que libera o impulso na bifurcação.',
  acao:'Preparar salto',ids:['AV08','AV29','AV50','AV61']
 },
 goSkate53:{
  nome:'Skate de Rua',chave:'Freios e energia',
  frase:'Deslize de longboard pelas avenidas, combine três manobras e resolva quatro casos sobre energia e frenagem.',
  acao:'Escolher trecho',ids:['AV02','AV35','AV26','AV12']
 },
 goTorra54:{
  nome:'Torra de Ouro',chave:'Combustão e reações',
  frase:'Abra o Café Brisa. Calcule a energia de cada lote, acerte a torra e desenhe na espuma para colecionar quatro xícaras.',
  acao:'Entrar no café',ids:['AV31','CR31','AV32','CR32']
 },
 goTurbo55:{
  nome:'Garagem Turbo',chave:'Compressores de ar',
  frase:'Monte o compressor, acerte as trocas de marcha e conquiste quatro peças para personalizar o Ícaro GT.',
  acao:'Entrar na oficina',ids:['AV54','CR47','AV60','Q22']
 },
 goPolar50:{
  nome:'Terraço Polar',chave:'Válvula de expansão e COP',
  frase:'Suba ao terraço e gire os três volantes da bancada. Faça o compressor partir e devolva o frio ao mercado.',
  acao:'Subir ao terraço',ids:['Q10','Q23','Q30','AV77']
 },
 goRota46:{
  nome:'Rota Fria',chave:'Refrigeração e COP',
  frase:'Escolte o furgão, ligue o compressor na hora certa e use o COP para calcular o calor retirado da carga.',
  acao:'Escolher contrato',ids:['Q17','AV77','Q07']
 },
 goCosta44:{
  nome:'Costa Viva',chave:'Revisão por posto',
  frase:'Explore o mapa e acenda as velas com acertos no Plantão. Comece pela umidade do ar no Armazém do cais.',
  acao:'Explorar o mapa',ids:['AV16','AV17','CR16','CR17']
 },
 goDrone43:{
  nome:'Drone Gavião',chave:'Balanço de energia',
  frase:'Sobrevoe os telhados e leia as sondas. Calcule a temperatura final para descobrir qual delas está certa.',
  acao:'Planejar vistoria',ids:['AV26','AV06','AV34','Q15']
 },
 goForro41:{
  nome:'Forró da Orla',chave:'Vazão e potência',
  frase:'Ajuste a vazão da bomba para ligar o som. Toque com o trio e regule o gerador para o baião final.',
  acao:'Ir ao palco',ids:['Q12','AV74','AV42']
 },
 goNeve39:{
  nome:'Ponto de Neve',chave:'Título e saturação',
  frase:'Monte a casquinha e acerte a fração mássica de vapor no cilindro de refrigerante. Mire a cereja no topo!',
  acao:'Escolher pedido',ids:['Q04','Q26','AV41','Q05']
 },
 goJato38:{
  nome:'Jato de Cobre',chave:'Trocadores de calor',
  frase:'Remova a crosta dos tubos com o jato e calcule quanto calor a mais o trocador vai transferir após a limpeza.',
  acao:'Escolher serviço',ids:['AV74','CR74','AV69']
 },
 goAereo36:{
  nome:'Céu de Sal',chave:'Primeira lei',
  frase:'Controle o freio do teleférico. Descubra quanta energia chega à bateria e quanto o freio aquece.',
  acao:'Ir ao teleférico',ids:['Q07','AV28','AV35']
 },
 goElevatoria35:{
  nome:'Nível Crítico',chave:'Entalpia e vazão',
  frase:'Atravesse a elevatória alagada a pé. Confira a entalpia na válvula e ajuste a potência da bomba para baixar a água.',
  acao:'Entrar na elevatória',ids:['Q10','Q12','AV40','Q25']
 },
 goBrigada33:{
  nome:'Brigada 03',chave:'Calor e energia interna',
  frase:'Dirija até a emergência. Calcule a energia a retirar de cada tanque de ar e mire o canhão no alvo.',
  acao:'Escolher chamado',ids:['AV13','AV77','AV74']
 },
 go142:{
  nome:'Arrancada 142',chave:'Capacidade térmica',
  frase:'Dispare pela reta e troque o turbo pela ventilação antes que o fluido acumule energia demais.',
  acao:'Preparar arrancada',ids:['AV28','AV09','Q07']
 },
 goRace:{
  nome:'Duelo da Orla',chave:'Convecção forçada',
  frase:'Desafie um rival nas ruas. Use o ventilador para resfriar o fluido e vença dentro do limite térmico.',
  acao:'Escolher rival',ids:['AV71','CR71','AV80']
 },
 goTrace:{
  nome:'Rastro de calor',chave:'Regime permanente',
  frase:'Investigue o píer com a câmera térmica. Compare a potência elétrica com a potência dissipada por convecção.',
  acao:'Abrir investigação',ids:['AV80','Q25','AV71']
 },
 goPower:{
  nome:'Operação Blecaute',chave:'Frenagem regenerativa',
  frase:'Freie para carregar a bateria e reacender as torres. Vigie a energia que aquece o conversor durante o resgate.',
  acao:'Ver plano de resgate',ids:['Q07','AV28','AV71']
 },
 goAir:{
  nome:'Voo sobre a baía',chave:'Gás ideal e densidade',
  frase:'Aqueça o ar do balão para subir, atravesse os portais e pouse no cais. Confira como a massa de ar varia no voo.',
  acao:'Ir ao cais',ids:['AV10','AV19','AV21']
 },
 goCold:{
  nome:'Festival das Luzes',chave:'Transporte refrigerado',
  frase:'Leve tinta até o festival. Dose o uso do compressor para manter a maleta na faixa de temperatura sem esgotar a bateria.',
  acao:'Escolher entrega',ids:['Q17','Q23','CR77']
 },
 goSol:{
  nome:'Rali do Sol',chave:'Entropia e ciclos',
  frase:'Escolha a faixa com a resposta certa para ganhar impulso. Na etapa Limite térmico, encare Carnot e Rankine.',
  acao:'Escolher etapa',ids:['Q16','Q18','Q19','Q20']
 },
 goAratu:{
  nome:'Altitude',chave:'Fusão e entropia',
  frase:'Leve gelo de helicóptero até os telhados e controle a refrigeração. Calcule a variação de entropia na fusão.',
  acao:'Ver contratos',ids:['AV43','CR43','Q18','Q17']
 },
 goHidro28:{
  nome:'Hidrovoo',chave:'Potência de bombas',
  frase:'Atravesse os arcos de prancha a jato e calcule a potência da bomba para alcançar o próximo alvo.',
  acao:'Escolher percurso',ids:['Q12','Q25','AV40']
 },
 goLuz:{
  nome:'Maré de Luz',chave:'Turbinas e rendimento',
  frase:'Calibre os postos para liberar o show de drones. Calcule a potência da turbina e confira o limite de Carnot na usina.',
  acao:'Abrir campanha',ids:['AV65','AV38','AV69','Q27']
 }
};
if(typeof module!=='undefined')module.exports=guia49;
