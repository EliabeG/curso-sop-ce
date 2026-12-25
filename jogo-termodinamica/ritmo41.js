'use strict';
// Forró da Orla. Modelos e partituras autorais, independentes do banco.
const ritmo41=(()=>{
 const faixas=[
  {nome:'Xote da maré',instrumento:'Bomba do palco',id:'Q12',cor:'#67ffdf',bpm:96,
   frase:'A água leva o calor dos amplificadores. Ajuste a vazão para ligar o som.',
   compassos:['0.1.2.1.','0.1.2.1.','0.0.1.2.','0.1.2.1.','0.2.1.2.','0.1.2.0.']},
  {nome:'Brisa de renda',instrumento:'Trocador de calor',id:'AV74',cor:'#ff8cd5',bpm:108,
   frase:'A cabine esquentou. Monte a área de troca exata para resfriar a mesa de luz.',
   compassos:['0.1.2.1.','0.12..1.','0.1.21..','0.2.1.20','..1.2.1.','0.12..0.']},
  {nome:'Baião do farol',instrumento:'Motor térmico',id:'AV42',cor:'#ffbd57',bpm:120,
   frase:'Falta energia para o encerramento. Regule a potência do gerador de apoio.',
   compassos:['0.12..10','..1.2.1.','02..1.20','..1.201.','0.2.10.2','..12..0.']}
 ];
 const n=x=>String(+x.toFixed(3)).replace('.',',');
 function tarefa(i,volta=0){
  const k=volta%6;
  if(i===0){
   const h=[4,3,6,5,2,7][k],m=[3,7,4,9,6,5][k],w=m*h;
   return {dados:'A bomba adiabática recebe '+w+' kW no eixo. A entalpia da água aumenta '+h+' kJ/kg. Qual é a vazão mássica?',
    cond:'Regime permanente. Despreze variações de energia cinética e potencial.',
    dica:'Cada kg ganha Δh. Divida a potência no eixo por Δh. Um kW equivale a um kJ/s.',
    conta:'ṁ = '+w+' ÷ '+h+' = '+m+' kg/s',alvo:m,un:'kg/s',max:12,
    ler:x=>'Para '+x+' kg/s seriam necessários '+x*h+' kW no eixo.'}
  }
  if(i===1){
   const a=[8,6,10,5,12,7][k],u=[.5,.4,.25,.5,.25,.4][k],t=[12,15,8,16,20,10][k],w=Math.round(a*u*t);
   return {dados:'O trocador deve retirar '+w+' kW. U = '+n(u)+' kW/(m²·K) e a diferença média logarítmica é '+t+' K. Qual a área?',
    cond:'Regime permanente. U uniforme e fator de correção igual a 1.',
    dica:'Use Q̇ = U A ΔTₘₗ. A taxa por metro quadrado é U vezes a diferença de temperatura.',
    conta:'A = '+w+' ÷ ('+n(u)+' × '+t+') = '+a+' m²',alvo:a,un:'m²',max:16,
    ler:x=>'Com '+x+' m², a taxa seria '+n(x*u*t)+' kW.'}
  }
  const q=[80,120,60,90,100,160][k],p=[20,36,18,27,25,40][k],r=q-p;
  return {dados:'O motor recebe '+q+' kW de calor e rejeita '+r+' kW. Qual a potência elétrica entregue pelo gerador ideal?',
   cond:'Motor cíclico em operação periódica. Valores médios, só essas duas trocas de calor. Toda a potência líquida aciona o gerador.',
   dica:'Em cada ciclo completo, a energia do motor volta ao valor inicial. Subtraia o calor rejeitado do recebido e use a mesma base de tempo.',
   conta:'P = '+q+' − '+r+' = '+p+' kW',alvo:p,un:'kW',max:45,
   ler:x=>'Com essa saída, o motor teria de rejeitar '+(q-x)+' kW.'}
 }
 function iniciar(i,lento=false){
  const f=faixas[i],passo=60/(f.bpm*(lento?.75:1));
  const notas=[];
  [...f.compassos.join('')].forEach((s,j)=>{if(s!=='.')notas.push({pista:+s,quando:(4+j/2)*passo,estado:0})});
  return {i,lento,passo,notas,t:0,janela:lento?.254:.183,perfeita:lento?.123:.092,
   tempo:30*passo,combo:0,maior:0,pontos:0,cheias:0,boas:0,extras:0,fim:false}
 }
 function mover(d,tempo){
  if(d.fim)return 0;
  d.t=Math.min(Math.max(d.t,tempo),d.tempo);
  let perdeu=0;
  for(const o of d.notas)if(!o.estado&&o.quando+d.janela<d.t-1e-8){o.estado=-1;d.combo=0;perdeu++}
  d.fim=d.t>=d.tempo-1e-8;
  return perdeu
 }
 function tocar(d,p){
  if(d.fim||d.t<d.notas[0].quando-d.janela-1e-8||d.t>d.notas.at(-1).quando+d.janela+1e-8)return null;
  const o=d.notas.find(a=>a.pista===p&&!a.estado&&Math.abs(a.quando-d.t)<=d.janela+1e-8);
  if(!o){d.combo=0;d.extras++;return 'fora'}
  const exato=Math.abs(o.quando-d.t)<=d.perfeita+1e-8;
  o.estado=exato?2:1;
  d.combo++;d.maior=Math.max(d.combo,d.maior);d.boas++;if(exato)d.cheias++;
  d.pontos+=(exato?100:65)+5*Math.min(10,d.combo-1);
  return exato?'perfeito':d.t<o.quando?'cedo':'tarde'
 }
 function resumo(d,limpo){
  const total=d.notas.length,acertos=d.boas,aproveitamento=acertos/(total+d.extras);
  const estrelas=!d.fim||aproveitamento<.6?0:aproveitamento<.8?1:aproveitamento>=.9&&d.cheias*2>=total&&limpo?3:2;
  return {total,acertos,estrelas,precisao:Math.floor(100*aproveitamento+1e-8),pontos:Math.max(0,d.pontos-50*d.extras)}
 }
 return {faixas,tarefa,iniciar,mover,tocar,resumo}
})();
