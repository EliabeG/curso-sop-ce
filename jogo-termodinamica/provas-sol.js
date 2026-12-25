'use strict';
// Provas do Rali do Sol. Cenários editoriais curtos e independentes de notas, selos e chamadas.
const provasSol=(()=>{
 const nomes=['Partida na orla','Sala de máquinas','Força do vapor','Limite térmico','Oficina do cais','Reta do instituto'];
 const temas=['Propriedades e fases','Gases e trabalho','Energia e potência','Entropia e ciclos','Motores e refrigeração','Tabelas e eficiência'];
 // A primeira opção é a correta antes da permutação. Os números são exatos pela hipótese da prova.
 const banco=[
 ['A mola move a tampa de uma cápsula vedada. Nenhuma massa atravessa a parede. Que modelo usar?','Sistema fechado','Sistema aberto','A tampa pode transmitir trabalho. A fronteira continua impermeável à massa.'],
 ['A bomba marca +180 kPa no manômetro. A atmosfera local vale 95 kPa. Qual é a pressão absoluta?','275 kPa','85 kPa','A leitura é relativa à atmosfera. Some 180 + 95 = 275 kPa.'],
 ['Dois tanques têm água no mesmo estado uniforme. Um tem o dobro da massa. Que valor é igual nos dois?','Volume específico','Volume total','O volume específico é intensivo. O volume total dobra quando se duplica a massa no mesmo estado.'],
 ['Em equilíbrio, o separador contém 1 kg de vapor e 4 kg de líquido da mesma substância. Qual é o título?','20%','25%','Use toda a massa no denominador. A fração de vapor é 1 / (1 + 4) = 0,20.'],
 ['A linha contém só vapor superaquecido. O técnico quer anotar um título. O que indicar?','Fora da região de título','Título igual a um','O título se aplica à coexistência de líquido e vapor e aos limites de saturação. O valor um indica vapor saturado seco.'],
 ['Ar ideal em tanque fechado e rígido passa de 300 K para 450 K. A pressão inicial é 120 kPa absolutos. E a final?','180 kPa','80 kPa','A massa e o volume são constantes. Use p₂ = 120 × 450 / 300 = 180 kPa.'],
 ['Um gás fechado absorve 90 kJ de calor e entrega 35 kJ de trabalho. Sem variar velocidade ou altura, quanto aumenta U?','55 kJ','125 kJ','Trabalho entregue sai do gás. A primeira lei dá ΔU = 90 − 35 = 55 kJ.'],
 ['Pistão sem atrito. O gás expande quase estaticamente de 0,1 a 0,4 m³ a 300 kPa absolutos. Quanto trabalho de fronteira o gás realiza?','90 kJ','120 kJ','Use a variação de volume. W = 300 × (0,4 − 0,1) = 90 kJ.'],
 ['Um gás fechado faz um ciclo horário no gráfico p × V, com p na vertical. Só há trabalho de fronteira quase estático sem atrito. Qual o sinal do trabalho líquido feito pelo gás?','Positivo','Negativo','Avançar na pressão maior rende mais trabalho do que o necessário para voltar na pressão menor. A área orientada é positiva.'],
 ['Válvula de estrangulamento adiabática em regime permanente, sem trabalho. Ignore variações de velocidade e cota. Que propriedade específica se conserva?','Entalpia','Entropia','O balanço de energia dá h de entrada igual a h de saída. A queda de pressão por estrangulamento gera entropia.'],
 ['Turbina adiabática em regime permanente. Passam 3 kg/s, com queda de entalpia de 120 kJ/kg. Ignore variações de velocidade e cota. Qual é a potência de eixo?','360 kW','40 kW','Multiplique vazão mássica pela queda de entalpia. São 3 × 120 = 360 kJ/s, ou 360 kW.'],
 ['Água incompressível passa pela bomba a 0,01 m³/s. A pressão sobe 600 kPa sem mudanças de velocidade ou cota. Qual é a potência hidráulica?','6 kW','60 kW','Potência útil = 0,01 × 600 = 6 kW. O produto kPa·m³/s vale kW.'],
 ['Dois percursos levam a mesma massa fechada entre os mesmos estados. O que necessariamente coincide?','Variação de energia interna','Calor recebido','U é uma propriedade de estado. Calor e trabalho podem mudar com o percurso.'],
 ['O projeto prevê passar calor de um reservatório frio a um quente como único efeito de uma máquina cíclica. Qual lei impede isso?','Segunda lei','Lei zero','O enunciado de Clausius impede esse efeito isolado. Um refrigerador comum consome trabalho.'],
 ['O motor cíclico recebe 800 kJ de calor e rejeita 600 kJ por ciclo. Qual é o rendimento?','25%','75%','O saldo de trabalho é 800 − 600 = 200 kJ. Divida pela entrada de calor. São 200 / 800 = 25%.'],
 ['O único calor recebido pelo motor vem de um reservatório a 750 K. O ciclo rejeita calor só a outro a 300 K. Qual o rendimento reversível?','60%','40%','Use temperaturas absolutas. Carnot dá 1 − 300 / 750 = 0,60. A razão 0,40 é a fração do calor recebido que se rejeita no ciclo reversível.'],
 ['Uma câmara retira 24 kW do recinto com consumo total de 6 kW. Qual é o COP de refrigeração?','4','5','Divida o efeito útil pela entrada de potência. COP = 24 / 6 = 4. A rejeição seria 30 kW em regime permanente.'],
 ['Um sistema isolado passa por um processo irreversível. O que ocorre com sua entropia total?','Aumenta','Permanece constante','Não há transporte de entropia pela fronteira. A geração interna é positiva no processo irreversível.'],
 ['Vapor cruza uma turbina adiabática e internamente reversível em regime permanente. A entropia específica muda?','Permanece constante','Cai com a pressão','Sem geração interna ou troca de calor, a expansão ideal é isentrópica.'],
 ['No ciclo Rankine simples, qual equipamento eleva a pressão do líquido que sai do condensador?','Bomba','Turbina','A bomba consome trabalho para pressurizar o líquido. A turbina entrega trabalho na expansão do vapor.'],
 ['No modelo ar-padrão ideal de Otto, como ocorre a adição de calor?','A volume constante','A pressão constante','A adição isocórica caracteriza o modelo ideal de Otto. O modelo ideal de Diesel usa pressão constante nessa etapa.'],
 ['Ar ideal com calores específicos constantes. Ignore variações de velocidade e cota. Dois estágios isentrópicos com pressões fixas. Resfriar entre eles faz o trabalho específico total dos compressores…','Diminuir','Aumentar','O trabalho do segundo estágio é proporcional à temperatura absoluta na entrada dele para uma razão de pressões fixa.'],
 ['No ciclo de compressão de vapor da fábrica, onde o refrigerante retira calor da câmara?','Evaporador','Condensador','O fluido recebe calor no evaporador. O condensador rejeita calor para o exterior.'],
 ['A inspeção mostra água e vapor no interior dos tubos e gases quentes do lado de fora. Qual é a caldeira?','Aquatubular','Flamotubular','Na aquatubular a água circula nos tubos. Na flamotubular, os gases quentes circulam no interior deles.'],
 ['Um trocador opera em regime permanente com entrada fria e saída quente. Isso é possível?','Sim, há variação espacial','Não, tudo deve ser uniforme','Permanente significa que os valores locais se mantêm com o tempo. Eles podem variar entre pontos diferentes.'],
 ['Uma tabela de entalpia específica em fase única e pressão fixa indica 100 kJ/kg a 20 °C e 140 kJ/kg a 40 °C. Interpole linearmente a 30 °C.','120 kJ/kg','130 kJ/kg','O ponto é o meio do intervalo. Some 100 + (140 − 100) × (30 − 20) / (40 − 20) = 120 kJ/kg.'],
 ['Dois estágios de compressão com razões de pressão iguais e sem perdas entre eles. O ar vai de 100 a 900 kPa absolutos. Qual a pressão intermediária absoluta?','300 kPa','500 kPa','A razão total é 9, produto de duas razões iguais a 3. A pressão intermediária é 100 × 3 = 300 kPa. A média aritmética daria razões diferentes.'],
 ['Turbina adiabática em regime permanente. Queda real de entalpia de 90 kJ/kg e isentrópica de 120 kJ/kg, mesma entrada e pressão final. Despreze variações de velocidade e cota. Eficiência isentrópica?','75%','25%','Para a turbina, divida o trabalho real pelo ideal. A razão é 90 / 120 = 0,75. O restante é a fração de trabalho que se deixou de produzir.'],
 ['Trocador em regime permanente sem trocar calor com o ambiente. As duas correntes, de 2 kg/s cada, variam sua entropia específica em −0,3 e +0,5 kJ/(kg·K). Qual a taxa de geração de entropia?','0,4 kW/K','0,4 kW','Some os fluxos de entropia de saída menos os de entrada. São 2 × (−0,3 + 0,5) = 0,4 kW/K. A unidade inclui o kelvin no denominador.'],
 ['O ponto necessário está acima do máximo de temperatura da sua tabela. É interpolação usar a reta dos dois últimos pontos?','Não, é extrapolação','Sim, é interpolação','Interpolar exige dados que envolvam o ponto na região adequada. Fora da faixa, procure dados adicionais.']
 ];
 const etapas=nomes.map((nome,i)=>({nome,tema:temas[i],itens:banco.slice(5*i,5*i+5).map((texto,j)=>({id:'Q'+String(5*i+j+1).padStart(2,'0'),texto}))}));
 return etapas
})();
if(typeof module==='object'&&module.exports)module.exports=provasSol;
