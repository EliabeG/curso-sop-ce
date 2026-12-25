'use strict';
// Fogão de Costa Clara. Dados editoriais do minijogo de calor sensível.
// Não usa o banco de provas nem altera respostas ou progresso da campanha.
const balanco59=(()=>{
 const variaveis=['Tempo','Potência de entrada','Massa de água'],unidades=['s','kW','kg'];
 // A potência que chega à água é ηP.
 // A temperatura inicial e o intervalo útil dependem do endereço.
 function ficha(c,rodada=0){
   const id=c.n+(c.apto?86:0),r=((rodada%3)+3)%3,k=(id+2+r)%3;
   // 137 e 792 são coprimos. Por tipo de ajuste, cada endereço
   // seleciona um conjunto de dados diferente no espaço 11×3×4×3×2.
   const n=(id*137+k*43+37)%792;
   const inicio=20+n%11;
   const eta=[.7,.8,.9][Math.floor(n/11)%3];
   const massa=[.5,.75,1,1.25][Math.floor(n/33)%4];
   const potencia=[1.4,2.1,2.8][Math.floor(n/132)%3];
   // ΔT = 20 η ou 40 η mantém os cálculos finitos com até uma casa decimal no tempo.
   const delta=n<396?40:20, alvo=inicio+Math.round(delta*eta);
   const tempo=delta*4.2*massa/potencia;
   const certo=+([tempo,potencia,massa][k].toFixed(4));
   // Três regulagens plausíveis. Uma só chega à marca exata.
   const a=(id*7+Math.floor(id/5)+r*2)%3;
   const fatores=[[1,.8,1.2],[1,.8,.7],[1,1.4,1.2]][(Math.floor(id/3)+r)%3];
   const opcoes=fatores.map((_,i)=>+(certo*fatores[(i+a)%3]).toFixed(4));
   return {id:c.id,rodada:r,k,inicio,eta,massa,potencia,c:4.2,alvo,tempo:+tempo.toFixed(4),opcoes,variavel:variaveis[k],unidade:unidades[k]}
 }
 function medir(f,escolha,fracao=1){
   const valores=[f.tempo,f.potencia,f.massa];valores[f.k]=f.opcoes[escolha];
   const [tempo,potencia,massa]=valores;
   const t=tempo*Math.max(0,Math.min(1,fracao)),entrada=potencia*t,util=f.eta*entrada;
   const temperatura=f.inicio+util/(f.c*massa),desvio=temperatura-f.alvo;
   return {tempo:t,potencia,massa,entrada,util,temperatura,desvio,acerto:fracao>=1&&Math.abs(desvio)<.000001}
 }
 return {ficha,medir}
})();
if(typeof module!=='undefined'&&module.exports)module.exports=balanco59;
