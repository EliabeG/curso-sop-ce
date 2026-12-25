'use strict';
// Os componentes não valem pontos de prova. As perguntas de localização são autorais.
const inspecoesE1=(()=>{
 const salas=[
  ['Cuba temperadora',
   ['Cuba','Onde está o produto cuja temperatura queremos controlar?','A cuba contém o produto. Produto e parede podem ter temperaturas diferentes durante o aquecimento.'],
   ['Sonda','Qual peça percebe variações de temperatura no produto?','A sonda mede a temperatura local. Seu posicionamento importa quando há gradientes no material.'],
   ['Seletor','Qual comando define o limite do aviso térmico?','O seletor define uma referência. A indicação do sensor deve ser comparada com ela na mesma escala.']],
  ['Reservatório de gás',
   ['Tanque rígido','Qual peça fixa o volume disponível para o gás?','A parede rígida mantém o volume do tanque. Nenhum trabalho de expansão ocorre nessa parede.'],
   ['Manômetro absoluto','Onde se lê a pressão referida ao vácuo?','O manômetro desta bancada já indica pressão absoluta. Somar a pressão atmosférica de novo duplicaria a correção.'],
   ['Válvula de isolamento','O que bloqueia o fluxo de massa na conexão?','A válvula fechada e a ausência de vazamentos mantêm fixa a massa no reservatório.']],
  ['Dosador de leite',
   ['Xícara','Onde os dois líquidos chegam ao equilíbrio térmico?','O modelo despreza a capacidade térmica da xícara. Só os líquidos entram no balanço da mistura.'],
   ['Bico dosador','Por onde entra a massa fria que reduz a temperatura final?','O dosador controla a massa de leite. Quanto mais leite frio, menor a temperatura de equilíbrio para este café.'],
   ['Termômetro','Com qual instrumento você confere a temperatura da bebida?','Leia após misturar bem. Uma medição local antes do equilíbrio pode não representar a bebida inteira.']],
  ['Tanque de congelamento',
   ['Banho','Onde podem coexistir água e gelo em equilíbrio?','A parcela sólida cresce com a energia retirada enquanto as fases coexistem à pressão constante.'],
   ['Serpentina','Por onde o calor do banho passa ao fluido refrigerante?','A serpentina permite a troca de calor e mantém separados os fluidos do circuito e do banho.'],
   ['Indicador de energia','Onde você confere a energia retirada durante o ciclo?','O mostrador informa o módulo da energia retirada. A variação de energia do banho tem sinal oposto na ausência de outras trocas.']],
  ['Motor térmico',
   ['Reservatório quente','De qual fonte o motor recebe energia por calor?','O motor recebe calor da fonte quente a cada ciclo. As temperaturas que fixam o limite de rendimento são absolutas.'],
   ['Volante','Qual peça mostra a entrega de trabalho mecânico?','A rotação representa a saída mecânica. Em ciclo, o trabalho líquido é a diferença entre os módulos do calor recebido e do rejeitado.'],
   ['Reservatório frio','Para qual reservatório o motor rejeita calor?','O reservatório frio recebe a parcela de calor rejeitada. A bancada ilustra o limite reversível entre duas fontes.']],
  ['Conjunto de bombeamento',
   ['Sucção','Em qual conexão a água entra na bomba?','A sucção é a seção de entrada. O ganho de pressão usa a diferença entre descarga e sucção na mesma referência.'],
   ['Descarga','Em qual conexão a água sai pressurizada?','Na aproximação da bancada, toda a potência hidráulica útil se manifesta no ganho de pressão.'],
   ['Motor','Quem fornece trabalho ao eixo da bomba?','O motor transmite trabalho pelo eixo. As perdas podem tornar a potência elétrica consumida maior que a hidráulica.']],
  ['Turbina em corte',
   ['Entrada','Por onde chega o fluido com a maior entalpia deste ensaio?','A corrente de entrada traz energia. Ao usar a entalpia, o balanço já inclui o trabalho de escoamento.'],
   ['Rotor','Qual componente recebe torque do fluido?','No rotor, as forças nas pás transferem energia mecânica ao eixo. O modelo despreza variações cinéticas e potenciais entre as seções.'],
   ['Saída','Por onde o fluido deixa a turbina após a expansão?','A corrente de saída ainda transporta energia. Só a queda de entalpia entra na expressão simplificada de potência.']],
  ['Compressor alternativo',
   ['Admissão','Por qual conexão entra o gás de baixa pressão?','A pressão absoluta de sucção é o denominador da razão de pressões deste compressor.'],
   ['Pistão','Qual peça móvel reduz o volume do gás aprisionado?','O pistão transfere trabalho ao gás durante a compressão. O deslocamento altera o volume da câmara.'],
   ['Descarga','Onde se mede a pressão do gás entregue à linha?','A bancada dá a descarga em pressão manométrica. Converta a leitura para a referência absoluta antes de formar a razão.']],
  ['Trocador de calor',
   ['Entrada de água','Onde a corrente de água chega antes de ser aquecida?','A temperatura de entrada é a referência para medir a elevação da temperatura da água.'],
   ['Feixe de tubos','Qual peça oferece superfície para a troca sem mistura?','O calor atravessa as paredes dos tubos. Aumentar a resistência térmica pode reduzir a troca para a mesma diferença de temperatura.'],
   ['Saída de água','Onde medir a temperatura final da água aquecida?','A saída tem maior entalpia neste ensaio. A vazão mássica vezes o ganho de entalpia dá a taxa recebida nas hipóteses adotadas.']],
  ['Circuito frigorífico',
   ['Condensador','Onde o sistema rejeita calor ao exterior?','O condensador rejeita o calor retirado da câmara mais o trabalho recebido em um ciclo sem outras trocas.'],
   ['Compressor','Qual peça recebe trabalho para elevar a pressão do vapor?','Nesta aproximação, o compressor é o único consumo elétrico considerado no coeficiente de desempenho.'],
   ['Evaporador','Qual peça absorve calor do ambiente refrigerado?','O evaporador retira calor da câmara. Essa taxa é o efeito útil na refrigeração.']]
 ];
 const chave='orla-pecas-e1-1';
 let vistos=Array(10).fill(0),salvo=true;
 try{
  const d=JSON.parse(localStorage.getItem(chave));
  if(Array.isArray(d)&&d.length===10)vistos=d.map(n=>Number.isInteger(n)&&n>=0&&n<8?n:0)
 }catch{salvo=false}
 const quantos=m=>Number(!!(m&1))+Number(!!(m&2))+Number(!!(m&4));
 const total=()=>vistos.reduce((s,m)=>s+quantos(m),0);
 function modelo(q){
  const i=q.posto.i,conjunto=salas[i],ps=conjunto.slice(1);
  const inicial=(q.n+({AV:0,CR:1,Q:2,LA:0})[q.base])%3;
  let alvo=inicial,venceu=false;
  function novo(k){
   venceu=false;
   alvo=[k,(k+1)%3,(k+2)%3].find(j=>!(vistos[i]&(1<<j)))??k;
   $('ofAlvo').textContent=ps[alvo][1];
   $('ofInfo').textContent='Selecione a peça na bancada.';
   $('ofNome').textContent=conjunto[0];$('ofAviso').hidden=true;$('ofProximo').hidden=true;
   $('ofObs').className='';$('ofPecas').textContent=quantos(vistos[i])+' / 3';
   for(let j=0;j<3;j++){
    const b=$('ofP'+j);b.className='ofPino';b.setAttribute('aria-pressed','false');
    b.setAttribute('aria-label','Peça '+(j+1)+' · '+ps[j][0]);
    b.querySelector('span').textContent=ps[j][0];
   }
  }
  function marcar(j){
   const ok=j===alvo;
   $('ofObs').className=ok?'ofCerto':'ofOutra';
   $('ofNome').textContent=ps[j][0];
   $('ofAviso').textContent=ok?'Localizada':venceu?'Em detalhe':'Outra peça';$('ofAviso').hidden=false;
   $('ofInfo').textContent=ps[j][2];
   for(let k=0;k<3;k++)$('ofP'+k).classList.toggle('ofEscolha',k===j);
   if(ok&&!venceu){
    const antes=total();venceu=true;vistos[i]|=1<<j;
    try{localStorage.setItem(chave,JSON.stringify(vistos));salvo=true}catch{salvo=false;$('sopLocal').hidden=false}
    if(total()===30&&antes<30)$('ofInfo').textContent+=' Pintura Ametista liberada na garagem!';
    $('ofPecas').textContent=quantos(vistos[i])+' / 3';
    $('ofP'+j).classList.add('ofAcerto');
    $('ofProximo').hidden=false;$('ofProximo').textContent=vistos[i]===7?'Revisar':'Próxima';
    bip(true);
   }else if(!venceu)bip();
  }
  salaE1.iniciar(q.posto,marcar);novo(inicial);
  if(!salvo)$('sopLocal').hidden=false;
  $('ofProximo').onclick=()=>{salaE1.botao(-1);novo((alvo+1)%3)};
 }
 function html(){
  return '<section id="ofCena"><div class="ofAlto"><div><div class="tag">Busca de peças · sem nota</div><h2 id="ofAlvo"></h2></div><strong id="ofPecas"></strong></div>'+
   '<div id="ofCampo" tabindex="0" aria-label="Equipamento 3D. Arraste ou use as setas para girar. Selecione um componente com 1, 2 ou 3.">'+
   '<div class="ofFalha">Escolha um componente da lista.</div>'+
   [0,1,2].map(j=>'<i class="ofFio" id="ofFio'+j+'"></i><button id="ofP'+j+'" class="ofPino" data-sonda="'+j+'"><b>'+(j+1)+'</b><span></span></button>').join('')+'</div>'+
   '<div id="ofBar"><div class="ofNav"><button data-sonda="-3" aria-label="Afastar">−</button><button data-sonda="-2" aria-label="Aproximar">+</button><button data-sonda="-1" title="Voltar à posição inicial (0)">Centralizar</button><button id="ofCongelar" aria-pressed="false">Pausar</button></div><small>Arraste para girar</small></div>'+
   '<div id="ofObs" aria-live="polite"><div><b id="ofNome"></b><small id="ofAviso" hidden></small><button id="ofProximo" hidden>Próxima</button></div><p id="ofInfo"></p></div></section>';
 }
 return {modelo,html,total,salas,porPosto:i=>quantos(vistos[i])};
})();

