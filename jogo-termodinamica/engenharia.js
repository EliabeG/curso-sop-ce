'use strict';
// A geografia, a equipe e os ensaios são ficção editorial. As respostas vêm do banco E1.
const engenhariaE1=(()=>{
 const postos=[
  ['Casa do Cacau','Medição e propriedades','thermo',-200,167,'O controlador novo veio em outra escala. Acerte o alarme da cuba.',true],
  ['Armazém do cais','Gases e misturas','piston',0,-155,'A equipe trocou o manômetro do reservatório de ar. Refaça a referência.'],
  ['Café Brisa','Primeira lei e trabalho','power',0,67,'O dosador do balcão perdeu o ajuste. Entregue a mistura a 60 °C.',true],
  ['Neve Tropical','Fases e tabelas','snow',-100,-33,'O sensor estacionou em zero. Use a energia para controlar a massa de gelo.',true],
  ['Usina do Sol','Segunda lei e entropia','sun',-300,158,'Antes de aceitar a proposta do fornecedor, determine o teto de rendimento.'],
  ['Elevatória Central','Balanços em escoamento','gauge',-200,-143,'Calibre o indicador de potência hidráulica da bomba do reservatório.'],
  ['Central dos Ventos','Turbinas e ciclos','fan',-400,-57,'A turbina voltou da revisão. Programe a potência prevista no painel de teste.'],
  ['Oficina das Dunas','Motores e compressores','tool',-100,243,'O técnico leu o manômetro de descarga. Converta a leitura antes de ajustar a razão.'],
  ['Pavilhão das Águas','Trocadores e calor','bolt',-300,-235,'O feixe de tubos voltou da limpeza. Acerte a potência transferida ao circuito de água.'],
  ['Terminal Frigorífico','Refrigeração e COP','snow',-400,55,'Na câmara de alimentos, programe a potência elétrica do compressor.']
 ].map(([nome,tema,icone,x,z,historia,loja],i)=>({i,nome,tema,icone,x:x+(loja?2.55:-2.55),z,porta:loja?x-13.2:null,historia}));
 const iniciais=[2,0,0,3,3,1,2,2,2,5,6,5,2,4,4,4,9,4,6,6,7,7,9,6,5,3,7,6,8,3];
 const nomes=['Fronteira do pistão','Pressão absoluta','Tamanho da amostra','Título da mistura','Estado de saturação','Volume do tanque','Balanço fechado','Trabalho do pistão','Área do ciclo','Trabalho de escoamento','Potência de turbina','Bomba ideal','Propriedades de estado','Direção dos processos','Eficiência do ciclo','Limite de Carnot','Refrigerador','Geração de entropia','Turbina isentrópica','Circuito Rankine','Otto e Diesel','Compressão de gases','Evaporador','Tipos de caldeira','Regime permanente','Interpolação','Razão de pressões','Turbina real','Balanço do trocador','Faixa da tabela'];
 const duplas=[
  0,0,1,0,0,0,0,0,0,0, 0,4,1,1,1,1,1,1,1,1, 1,1,1,1,1,2,2,2,2,2,
  2,2,2,2,2,2,4,4,4,5, 3,4,4,4,4,4,7,8,6,6, 6,6,6,7,6,6,6,7,7,7,
  7,7,6,7,6,8,8,8,8,8, 8,8,8,8,8,8,9,9,8,8
 ];
 const laudos=[3,3,3,0,2,2,2];
 function incluir(q){
  const n=Number(q.id.slice(-2))-1,base=q.id.slice(0,-2);
  const posto=postos[(base==='Q'?iniciais:base==='LA'?laudos:duplas)[n]];
  return {...q,posto,base,n,titulo:base==='Q'?nomes[n]:q.titulo,vale:!q.critico&&!q.aberto};
 }
 // O mostrador usa passos inteiros. 'meta' é calculada sem arredondar e deve coincidir com um passo.
 function ensaio(q){
  const k=(q.n*7+({AV:3,Q:5,CR:11,LA:2})[q.base])%13;
  function instrumento(rotulo,un,limite,dados,regra,meta,prever){
   return {rotulo,un,limite,dados,regra,meta,prever};
  }
  const fmt=n=>Number(n.toFixed(2)).toLocaleString('pt-BR');
  switch(q.posto.i){
   case 0:{
    const t=32+k;
    return instrumento('Alarme','°F',150,'Lote a '+t+' °C. Ajuste o mesmo limite na escala Fahrenheit.','F = 1,8 × C + 32. Arredonde ao grau Fahrenheit mais próximo.',Math.round(1.8*t+32),v=>'O alarme dispara a '+fmt((v-32)/1.8)+' °C.');
   }
   case 1:{
    const t=320+10*k;
    return instrumento('Pressão absoluta','kPa',400,'Tanque rígido e fechado com gás ideal a 300 K e 150 kPa absolutos. O gás chega a '+t+' K.','Em volume constante, p₂ = p₁ × T₂ / T₁. Use kelvin.',150*t/300,v=>'Essa pressão corresponderia a '+2*v+' K.');
   }
   case 2:{
    const m=90+9*k;
    return instrumento('Leite frio','g',170,m+' g de café a 85 °C. Adicione leite a 15 °C para chegar a 60 °C. Mesmo calor específico constante, sem perdas ou calor absorvido pelo copo.','m(leite) = m(café) × (85 − 60) / (60 − 15). O calor perdido pelo café é o recebido pelo leite.',m*25/45,v=>'A mistura chega a '+fmt((85*m+15*v)/(m+v))+' °C.');
   }
   case 3:{
    const g=200+50*k;
    return instrumento('Energia retirada','kJ',400,'1 kg de água pura líquida, sem gelo, no ponto de congelamento (0 °C a 1 atm). Congele '+g+' g sem resfriar o gelo. Adote L = 334 kJ/kg.','Q retirado = massa congelada em kg × L. Arredonde ao kJ mais próximo. Em caso de empate, escolha o maior.',Math.round(g*.334),v=>v<=334?'Congelam '+fmt(v/.334)+' g, a 0 °C.':'Toda a água congelaria. O excedente de '+(v-334)+' kJ ultrapassa a faixa do modelo.');
   }
   case 4:{
    const f=270+5*k;
    return instrumento('Rendimento máximo','%',100,'Ciclo motor entre reservatórios a 500 K e '+f+' K. Informe o limite reversível.','η de Carnot = 1 − T fria / T quente, com temperaturas absolutas.',100-f/5,v=>v>100-f/5?'Excede o limite da segunda lei.':'Para 100 kJ recebidos, o ciclo entregaria '+v+' kJ de trabalho líquido.');
   }
   case 5:{
    const p=300+50*k;
    return instrumento('Potência hidráulica','kW',40,'Água incompressível. Vazão de 0,020 m³/s, aumento de pressão de '+p+' kPa. Despreze variações de energia cinética e potencial.','Potência hidráulica = vazão volumétrica × Δp. 1 kPa·m³/s = 1 kW.',p*.02,v=>'À vazão indicada, isso elevaria a pressão em '+v*50+' kPa.');
   }
   case 6:{
    const h=610+10*k;
    return instrumento('Potência no eixo','kW',620,'Turbina adiabática em regime permanente. Vazão de 2 kg/s. Entalpias na entrada e na saída de 800 e '+h+' kJ/kg. Ignore variações cinética e potencial.','Potência de saída = vazão mássica × (h₁ − h₂).',2*(800-h),v=>'A entalpia de saída implícita é '+fmt(800-v/2)+' kJ/kg.');
   }
   case 7:{
    const p=100*(k+1);
    return instrumento('Razão de pressões','×',20,'Sucção a 100 kPa absolutos. Descarga a '+p+' kPa manométricos, com atmosfera local de 100 kPa.','Razão = (p manométrica de descarga + p atmosférica) / p absoluta de sucção.',1+p/100,v=>!v?'Pressão absoluta de descarga nula.':v<2?'Sem compressão.':'Descarga a '+100*(v-1)+' kPa manométricos.');
   }
   case 8:{
    const t=28+k;
    return instrumento('Calor por segundo','kW',140,'Água a 1 kg/s entra no trocador a 20 °C e sai a '+t+' °C. Regime permanente, cₚ = 4,2 kJ/(kg·K), sem mudança de fase, trabalho ou variações cinética e potencial. Adote Δh ≈ cₚ ΔT.','Taxa de calor recebida = vazão mássica × cₚ × (T₂ − T₁). Arredonde ao kW mais próximo.',Math.round(4.2*(t-20)),v=>'A saída seria a '+fmt(20+v/4.2)+' °C.');
   }
   case 9:{
    const cop=q.id==='Q17'?4:3,qf=cop*(3+k);
    return instrumento('Potência elétrica','kW',25,'Capacidade de refrigeração de '+qf+' kW e COP de refrigeração igual a '+cop+'. O compressor é o único consumo elétrico.','COP = taxa de calor retirada da câmara / potência consumida.',qf/cop,v=>'O sistema retiraria '+cop*v+' kW da câmara.');
   }
  }
 }
 return {postos,incluir,ensaio};
})();
if(typeof module!=='undefined'&&module.exports)module.exports=engenhariaE1;
