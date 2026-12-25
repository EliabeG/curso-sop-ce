'use strict';
// Exercícios autorais de aquecimento. A ordem da lista é a do banco E1.
// As únicas entradas são o identificador, o índice do posto e a lista de chamados.
const bordo40=(()=>{
 const n=v=>Number(v.toFixed(2)).toLocaleString('pt-BR',{maximumFractionDigits:2,useGrouping:false});
 function criar(q,lista){
  const i=q.posto.i,k=lista.filter(a=>a.posto.i===i).findIndex(a=>a.id===q.id)+1;
  if(!k)throw Error('Chamado sem posto');
  const b=k%2===0,j=Math.ceil(k/2);
  function caso(titulo,pergunta,un,valor,e1,e2,conta,regra){
   const mostrar=v=>n(v)+(un?' '+un:'');
   // Cada bloco completo de três vistorias de um tipo usa cada botão e
   // cada posição em ordem numérica uma vez. Os pares variam por bloco.
   function sorteio(inicio){
    let s=inicio;
    return limite=>{
     s=(Math.imul(s,1664525)+1013904223)>>>0;
     return Math.floor(s*limite/4294967296)
    }
   }
   const familia=2*i+Number(b),bloco=Math.floor((j-1)/3),ordem=(j-1)%3;
   const sortear=sorteio(25193+familia*6173+Math.floor(bloco/3)*14657);
   function permutar(v){
    for(let m=v.length-1;m>0;m--){
     const r=sortear(m+1);[v[m],v[r]]=[v[r],v[m]]
    }
    return v
   }
   const botoes=permutar([0,1,2]),ordens=permutar([0,1,2]);
   const giro=permutar([0,1,2])[bloco%3];
   let sequencia;
   for(let m=0;m<=bloco%3;m++)sequencia=permutar([0,1,2]);
   const indice=sequencia[ordem],certa=botoes[indice],menores=ordens[(indice+giro)%3];
   // Misture erros de operação e valores próximos na unidade pedida.
   const passo=i===1||i===6?5:i===2?2:1;
   let chave=3611;
   for(const c of q.id)chave=(Math.imul(chave,37)+c.charCodeAt(0))>>>0;
   const escolher=sorteio((Math.imul(chave,40159)+j*47963)>>>0);
   function lado(sinal,quantos){
    const grupo=[];
    function incluir(v){
     if(sinal*(v-valor)>0&&v>0&&(un!=='%'||v<=100)&&!grupo.some(outro=>n(outro)===n(v)))grupo.push(v)
    }
    for(const d of [1,2,3,5])incluir(valor+sinal*d*passo);
    for(const x of [e1,e2])incluir(x);
    if(grupo.length<quantos)incluir(valor+sinal*.5);
    if(grupo.length<quantos)throw Error('Opções insuficientes em '+q.id);
    const saida=[];
    while(saida.length<quantos)saida.push(grupo.splice(escolher(grupo.length),1)[0]);
    return saida
   }
   const op=[...lado(-1,menores),...lado(1,2-menores)];
   if(escolher(2))op.reverse();
   op.splice(certa,0,valor);
   return {titulo,pergunta,op:op.map(mostrar),certa,conta:conta+' = '+mostrar(valor),regra}
  }
  switch(i){
   case 0:{
    const t=21+j,h=t+273.15;
    return b?caso('Sensor da cuba','O painel indica '+n(h)+' K. Qual a leitura em graus Celsius?','°C',t,t+.15,h+273.15,n(h)+' − 273,15','Para converter kelvin em graus Celsius, subtraia 273,15.'):
     caso('Alarme do lote','O limite é '+t+' °C. Qual valor programar em kelvin?','K',h,t+273,1.8*t+32,t+' + 273,15','Para uma temperatura em kelvin, some 273,15 ao valor em °C.')
   }
   case 1:{
    const a=95+j%5,p=115+10*j;
    return b?caso('Manômetro','Tanque a '+(p+a)+' kPa absolutos. A atmosfera está a '+a+' kPa. Qual a pressão manométrica?','kPa',p,p+a,p+2*a,(p+a)+' − '+a,'O manômetro mede a diferença em relação à atmosfera.'):
     caso('Tanque de ar','O manômetro indica '+p+' kPa acima da atmosfera de '+a+' kPa. Qual a pressão absoluta?','kPa',p+a,p,p-a,p+' + '+a,'Pressão absoluta é a manométrica somada à atmosférica.')
   }
   case 2:{
    const w=35+3*j,h=7+j;
    return b?caso('Expansão','Gás fechado recebe '+w+' kJ de calor e realiza '+h+' kJ de trabalho. Sem variar energia cinética ou potencial, quanto aumenta a energia interna?','kJ',w-h,w,w+h,w+' − '+h,'O trabalho realizado pelo gás retira energia. Use ΔU = Q − W.'):
     caso('Misturador','Em tanque fechado e rígido, o eixo fornece '+w+' kJ ao líquido. Saem '+h+' kJ de calor. Sem variações cinética ou potencial, qual o aumento de U?','kJ',w-h,w,w+h,w+' − '+h,'O trabalho recebido entra no balanço com sinal positivo. Desconte a perda de calor.')
   }
   case 3:{
    const v=18+j;
    return b?caso('Separador','Na mistura líquido–vapor saturada, o título é '+v+'% e a massa total é 50 kg. Quanta massa está em vapor?','kg',v/2,v,50-v/2,n(v/100)+' × 50','Título é a fração da massa total que está na fase vapor.'):
     caso('Vapor úmido','O vaso contém '+v+' kg de vapor e '+(100-v)+' kg de líquido em equilíbrio. Qual o título em porcentagem?','%',v,100-v,v/2,'100 × '+v+' ÷ ('+v+' + '+(100-v)+')','Divida a massa de vapor pela massa total e converta em porcentagem.')
   }
   case 4:{
    const f=265+5*j,l=54+j;
    return b?caso('Calor rejeitado','Por ciclo, a máquina térmica recebe 100 kJ de calor e rejeita '+l+' kJ. Qual o rendimento térmico?','%',100-l,l,100+l,'100 × (100 − '+l+') ÷ 100','O trabalho líquido é o calor recebido menos o rejeitado. Divida pelo calor recebido.'):
     caso('Limite reversível','Entre reservatórios a 500 K e '+f+' K, qual o rendimento máximo de um motor?','%',100-f/5,f/5,100+f/5,'100 × (1 − '+f+' ÷ 500)','Carnot fornece o teto. Use temperaturas absolutas, com a fonte fria no numerador.')
   }
   case 5:{
    const h=6+j,m=[3,5,2][j-1];
    return b?caso('Potência da bomba','Bomba adiabática em regime permanente, com 2 kg/s e aumento de entalpia de '+h+' kJ/kg. Sem variações cinética ou potencial, qual a potência de entrada?','kW',2*h,h,h/2,'2 × '+h,'Multiplique a vazão mássica pelo aumento de entalpia específica.'):
     caso('Vazão de recalque','Uma bomba adiabática recebe '+(m*h)+' kW no eixo e eleva a entalpia em '+h+' kJ/kg. Em regime permanente e sem variações cinética ou potencial, qual a vazão mássica?','kg/s',m,h,m*h,(m*h)+' ÷ '+h,'Divida a potência recebida pelo aumento de entalpia específica.')
   }
   case 6:{
    const h=130+5*j;
    return b?caso('Saída da turbina','Turbina adiabática em regime permanente fornece '+(2*h)+' kW com 2 kg/s. Sem variações cinética ou potencial, qual a queda de entalpia específica?','kJ/kg',h,2*h,4*h,(2*h)+' ÷ 2','Divida a potência pelo fluxo de massa. É a queda de entalpia, em módulo.'):
     caso('Gerador','Turbina adiabática em regime permanente, 2 kg/s. A entalpia cai de 800 para '+(800-h)+' kJ/kg. Sem variações cinética ou potencial, qual a potência no eixo?','kW',2*h,h,4*h,'2 × (800 − '+(800-h)+')','Multiplique a vazão mássica pela queda de entalpia específica.')
   }
   case 7:{
    const p=110+10*j;
    return b?caso('Compressão lenta','Sob pressão externa constante de '+p+' kPa, o volume cai de 0,4 para 0,2 m³. Qual o trabalho de fronteira feito SOBRE o gás?','kJ',p*.2,-p*.2,p*.4,p+' × (0,4 − 0,2)','Na compressão, o gás recebe trabalho. Cada kPa·m³ equivale a 1 kJ.'):
     caso('Curso do pistão','O gás se expande de 0,1 para 0,4 m³ contra '+p+' kPa constantes. Qual o trabalho de fronteira feito PELO gás?','kJ',p*.3,-p*.3,p*.4,p+' × (0,4 − 0,1)','Use a variação de volume, não o volume final. Cada kPa·m³ equivale a 1 kJ.')
   }
   case 8:{
    const t=12+j,a=3+j*5%14,qdot=a*t/2;
    return b?caso('Área de troca','No trocador em regime permanente, a taxa de calor é '+n(qdot)+' kW. Adote U = 0,5 kW/(m²·K), média logarítmica de '+t+' K e fator de correção 1. Qual a área?','m²',a,a/2,a*2,n(qdot)+' ÷ (0,5 × '+t+')','Isole a área em Q̇ = U A ΔTₘₗ. O fator de correção vale 1.'):
     caso('Feixe de tubos','Trocador em regime permanente. U = 0,5 kW/(m²·K), área de 6 m², diferença média logarítmica de '+t+' K e fator de correção 1. Qual a taxa de calor?','kW',3*t,6*t,t/2,'0,5 × 6 × '+t,'Use Q̇ = U A ΔTₘₗ. Com U em kW/(m²·K), o resultado sai em kW.')
   }
   case 9:{
    const w=4+j,h=w*(2+j%3);
    return b?caso('Condensador','O refrigerador em ciclo retira '+h+' kW da câmara e recebe '+w+' kW de potência. Qual a taxa de calor rejeitada ao ambiente?','kW',h+w,h,h-w,h+' + '+w,'Ao longo de ciclos completos, o calor rejeitado inclui o trabalho fornecido.'):
     caso('Câmara fria','O refrigerador retira '+h+' kW da câmara consumindo '+w+' kW. Qual o COP de refrigeração?','',h/w,h/w+1,w/h,h+' ÷ '+w,'Divida a taxa de calor retirada da fonte fria pela potência consumida. O COP é adimensional.')
   }
  }
 }
 return {criar}
})();
