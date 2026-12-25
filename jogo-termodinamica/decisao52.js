'use strict';
// Asa Livre · cada chamado escolhe uma situação editorial pelo ID e pelo posto.
const decisao52=(()=>{
 // Código = 2 × lado + indicador de que o valor correto é o maior.
 // Um quarteto contém todas as combinações. Sobras dos dez postos da r52.
 const sobras=[[3,1,2],[3],[0,3],[2],[1,2],[1],[0],[0,1,2],[3],[0,3]];
 function misturar(v,semente){
  for(let j=v.length-1;j>0;j--){
   semente=(Math.imul(semente,1664525)+1013904223)>>>0;
   const k=Math.floor((j+1)*semente/4294967296);
   [v[j],v[k]]=[v[k],v[j]]
  }
  return v
 }
 function criar(q,lista){
  const i=q.posto.i;
  const ids=lista.filter(x=>x.posto.i===i).map(x=>x.id).sort();
  const k=ids.indexOf(q.id);
  if(k<0||!sobras[i])throw Error('Chamado sem arco neste posto');
  const criarVetor=f=>Array.from({length:ids.length},(_,n)=>f(n));
  const resto=ids.length%4,inicio=ids.length-resto;
  const extras=sobras[i].length===resto?sobras[i]:[0,3,1];
  const codigos=criarVetor(n=>n<inicio?n%4:extras[n-inicio]);
  const codigo=misturar(codigos,515131+i*3169)[k];
  const certa=codigo>>1,maior=codigo%2===1;
  const j=misturar(criarVetor(n=>n),195209+751*i)[k];
  const fmt=x=>String(x).replace('.',',');
  function caso(titulo,pergunta,un,valor,erro,regra,explicacao,conta){
   const medida=v=>fmt(v)+' '+un;
   const op=[medida(valor),medida(erro)];
   if(certa)op.reverse();
   const solucao=explicacao+' '+conta+' = '+medida(valor)+'.';
   return {titulo,pergunta,op,certa,solucao,regra}
  }
  switch(i){
   case 0:{
    const a=6+j,g=2+j%4,b=a+16*g,[x,y]=j%3?[a,b]:[b,a];
    const r=12+(maior?1:-1)*Math.sign(y-x)*(1+j%6);
    const t=x+(r-4)*(y-x)/16;
    return caso('Sinal da cuba',
     'O sensor linear marca '+x+' °C com 4 mA e '+y+' °C com 20 mA. Que temperatura corresponde a '+r+' mA?',
     '°C',t,x+y-t,
     'Veja se a escala sobe ou desce. A fração percorrida é a mesma nas duas escalas.',
     'Parta da leitura a 4 mA. O sinal do ganho dá o sentido da correção.',
     x+' + ('+r+' − 4) × ('+y+' − '+x+') ÷ (20 − 4)')
   }
   case 1:{
    const v=1+j%5,p=92+2*j,d=3+(j*7)%13;
    const [pv,p3v]=maior?[p,p+4*d]:[p+4*d,p];
    const [u,w,x,y]=j%2?[v,3*v,pv,p3v]:[3*v,v,p3v,pv];
    return caso('Divisória do cais',
     'Gás ideal em tanque rígido fechado. Uma divisória separa '+u+' L a '+x+' kPa de '+w+' L a '+y+' kPa. Pressões absolutas e T comum constante. Sem a divisória, qual a pressão final?',
     'kPa',p+(maior?3:1)*d,p+(maior?1:3)*d,
     'A temperatura é a mesma. Some os produtos de cada pressão absoluta pelo respectivo volume.',
     'A quantidade de gás se conserva. Divida a soma dos produtos pV pelo volume total.',
     '('+x+' × '+u+' + '+y+' × '+w+') ÷ ('+u+' + '+w+')')
   }
   case 2:{
    const a=60+2*j,b=a+32+j,w=5+(7*j)%12;
    const operacao=maior?'realiza':'recebe',sinal=maior?' + ':' − ';
    return caso('Calor do lote',
     'Em cilindro fechado, a energia interna do gás vai de '+a+' a '+b+' kJ. O gás '+operacao+' '+w+' kJ de trabalho líquido. Sem variações cinética e potencial, quanto calor recebe?',
     'kJ',b-a+(maior?w:-w),b-a+(maior?-w:w),
     'Isole o calor na primeira lei. Trabalho feito pelo gás é positivo e trabalho recebido é negativo.',
     maior?'O calor repõe a energia que sai como trabalho e ainda aumenta a energia interna.':'O trabalho recebido já fornece parte do aumento de energia interna.',
     '('+b+' − '+a+')'+sinal+w)
   }
   case 3:{
    const a=105+5*j,b=a+100*(2+j%4),f=20+3*j,x=maior?100-f:f;
    return caso('Vapor no vaso',
     'Fluido puro em equilíbrio líquido–vapor, com '+x+' % da massa em vapor. Entalpias do líquido e do vapor de '+a+' e '+b+' kJ/kg, nessa ordem. Qual a entalpia específica da mistura?',
     'kJ/kg',a+x*(b-a)/100,b-x*(b-a)/100,
     'Use a fração em massa de vapor para ponderar o salto de entalpia entre as fases.',
     'Parta do líquido saturado e acrescente a fração do salto que corresponde ao vapor.',
     a+' + '+x+' ÷ 100 × ('+b+' − '+a+')')
   }
   case 4:{
    const t=284+j,a=6+j%6,b=1+(j*3)%5;
    return caso('Trabalho perdido',
     'Conjunto isolado de duas partes. A entropia de uma cresce '+a+' J/K e a da outra '+(maior?'cresce':'cai')+' '+b+' J/K. Ambiente de referência a '+t+' K constantes. Qual a exergia destruída?',
     'J',t*(a+(maior?b:-b)),t*a,
     'No conjunto isolado, some as variações de entropia com sinal. Multiplique pela temperatura ambiente.',
     'A geração de entropia é a variação do conjunto. Pela relação de Gouy–Stodola, a destruição de exergia vale',
     t+' × ('+a+(maior?' + ':' − ')+b+')')
   }
   case 5:{
    const m=80+5*j,t=5+j,l=3+j%3,h=l+1+j%2,[e,s]=maior?[h,l]:[l,h];
    return caso('Reserva de água',
     'Há '+m+' kg de água no reservatório. Por '+t+' s entram '+e+' kg/s e saem '+s+' kg/s, com vazões constantes e sem outras trocas de massa. Qual a massa final?',
     'kg',m+t*(e-s),m+t*(s-e),
     'A diferença entre as vazões de entrada e saída é a taxa de acumulação de massa.',
     'Some à massa inicial o saldo que passa pela fronteira durante o intervalo.',
     m+' + '+t+' × ('+e+' − '+s+')')
   }
   case 6:{
    const t=180+4*j,c=95+3*j,d=6+(j*5)%17;
    return caso('Eixo de Brayton',
     'A turbina entrega '+t+' kW. O compressor consumia '+c+' kW e seu consumo '+(maior?'caiu':'subiu')+' '+d+' kW. Sem outros consumos ou perdas no eixo, qual a potência líquida atual?',
     'kW',t-c+(maior?d:-d),t-c,
     'Atualize primeiro o consumo do compressor. Ele usa parte da potência bruta da turbina.',
     'A potência disponível no eixo exclui o consumo atual do compressor.',
     t+' − ('+c+(maior?' − ':' + ')+d+')')
   }
   case 7:{
    const a=68+j,b=a+5+j%5,[x,y]=maior?[a,b]:[b,a];
    return caso('Dupla admissão',
     'Dois cilindros varrem 100 e 200 cm³ por ciclo. Eficiências volumétricas de '+x+' % e '+y+' %, nessa ordem. Qual o volume total de gás fresco por ciclo na sucção comum?',
     'cm³',x+2*y,2*x+y,
     'Para cada cilindro, multiplique o deslocamento pela eficiência volumétrica em forma decimal.',
     'Na mesma condição de sucção, some os volumes que os dois cilindros realmente admitem.',
     '(100 × '+x+' + 200 × '+y+') ÷ 100')
   }
   case 8:{
    const a=2+j%3,t=41+j,f=24+j%5,h=5+j%7,r=12+2*j,c=h*a*(t-f);
    return caso('Painel ao vento',
     'Painel de '+a+' m² a '+t+' °C, ar a '+f+' °C e coeficiente convectivo de '+h+' W/(m²·K). Por radiação líquida, '+(maior?'perde':'ganha')+' '+r+' W. Qual a perda líquida pelas duas trocas?',
     'W',c+(maior?r:-r),c+(maior?-r:r),
     'Calcule a convecção por h × área × diferença de temperatura. Confira o sentido da radiação.',
     'A convecção retira calor do painel. A radiação '+(maior?'reforça':'compensa em parte')+' essa perda.',
     h+' × '+a+' × ('+t+' − '+f+')'+(maior?' + ':' − ')+r)
   }
   case 9:{
    const a=205+5*j,b=a+140+8*j,m=maior?2:0.5;
    return caso('Carga da câmara',
     'Evaporador em regime permanente a '+fmt(m)+' kg/s. Entalpia de '+a+' a '+b+' kJ/kg. Sem trabalho além do escoamento, nem variações cinética e potencial. Qual a taxa de calor recebido?',
     'kW',m*(b-a),(b-a)/m,
     'A entalpia é por quilograma. Use a vazão para obter o calor absorvido a cada segundo.',
     'Multiplique o ganho de entalpia específica pela vazão mássica. O resultado em kJ/s equivale a kW.',
     fmt(m)+' × ('+b+' − '+a+')')
   }
  }
 }
 return {criar}
})();
if(typeof module!=='undefined')module.exports=decisao52;
