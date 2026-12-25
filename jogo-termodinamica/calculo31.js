'use strict';
// Calculadora de treino. Só recebe a expressão digitada e o último resultado.
// Operações com números reais em dupla precisão. Arredondamento só no visor.
const calculo31=(()=>{
 function falha(mensagem){throw new Error(mensagem)}
 function finito(n,naoNulo=false){
  if(!Number.isFinite(n))falha('Valor fora da faixa de cálculo.');
  if(naoNulo&&n===0)falha('Valor pequeno demais para calcular.');
  return n===0?0:n
 }
 function formatar(n){
  const [mantissa,potencia]=finito(n).toPrecision(12).split('e');
  const m=mantissa.includes('.')?mantissa.replace(/0+$/,'').replace(/\.$/,''):mantissa;
  return m.replace('.',',')+(potencia?'E'+potencia:'')
 }
 function avaliar(expressao,ans=0){
  if(typeof expressao!=='string'||!expressao.length)falha('Digite uma expressão.');
  if(expressao.length>256)falha('Use até 256 caracteres.');
  const s=expressao.toLowerCase().replace(/−/g,'-').replace(/[×·]/g,'*').replace(/÷/g,'/');
  // Cada símbolo não reconhecido também vira um token, para nunca ser descartado.
  const itens=s.match(/(?:\d+(?:[.,]\d+)?|[.,]\d+)(?:e[+-]?\d+)?|[a-z]+|[^\s]/g);
  if(!itens)falha('Digite uma expressão.');
  let i=0;
  function aceitar(t){
   if(itens[i]!==t)return false;
   i++;return true
  }
  function valor(){
   const t=itens[i++];
   if(!t||t===')')falha('Falta um valor.');
   if(t==='ans')return finito(ans);
   if(t==='π'||t==='pi')return Math.PI;
   if(/^\d|^[.,]\d/.test(t)){
    const parte=t.split('e')[0];
    return finito(Number(t.replace(',','.')),/[1-9]/.test(parte))
   }
   if(t!=='('){
    if(!['ln','log','exp','sqrt','√'].includes(t))falha('Confira os números e os sinais.');
    if(!aceitar('('))falha('Use parênteses na função.')
   }
   const x=soma();
   if(!aceitar(')'))falha('Confira os sinais e parênteses.');
   if(t==='(')return x;
   if(t==='exp')return finito(Math.exp(x),true);
   if(t==='sqrt'||t==='√'){
    if(x<0)falha('A raiz real exige valor não negativo.');
    return Math.sqrt(x)
   }
   if(x<=0)falha('O logaritmo exige valor positivo.');
   return t==='ln'?Math.log(x):Math.log10(x)
  }
  // % divide o operando por 100. A potência associa à direita e precede o sinal unário.
  function potencia(){
   const negativo=aceitar('-');
   if(!negativo)aceitar('+');
   let x=valor();
   if(aceitar('%'))x=finito(x/100,x!==0);
   if(aceitar('^')){
    const y=potencia();
    if(x===0&&y<=0)falha('Para base zero, use expoente positivo.');
    if(x<0&&!Number.isInteger(y))falha('Base negativa exige expoente inteiro.');
    x=finito(x**y,x!==0)
   }
   return negativo?-x:x
  }
  function produto(){
   let x=potencia();
   while(itens[i]==='*'||itens[i]==='/'){
    const dividir=itens[i++]==='/',y=potencia();
    if(dividir&&y===0)falha('Não é possível dividir por zero.');
    x=finito(dividir?x/y:x*y,x!==0&&y!==0)
   }
   return x
  }
  function soma(){
   let x=produto();
   while(itens[i]==='+'||itens[i]==='-'){
    const subtrair=itens[i++]==='-',y=produto();
    x=finito(subtrair?x-y:x+y)
   }
   return x
  }
  const x=soma(),resto=itens[i];
  if(resto==='e')falha('Complete o expoente de dez.');
  if(resto===')')falha('Confira os parênteses.');
  if(resto&&/^[.,]/.test(resto))falha('Use um único separador decimal.');
  if(resto)falha('Confira os sinais. Use × entre fatores.');
  return finito(x)
 }
 return Object.freeze({avaliar,formatar})
})();
